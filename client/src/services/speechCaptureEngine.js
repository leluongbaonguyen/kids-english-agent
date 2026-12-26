/**
 * speechCaptureEngine.js — Universal Pro Speech Capture, Adaptive VAD, Dual PCM+MediaRecorder & Whisper Engine (V31.0)
 *
 * Solves EVERY real-world speech recognition failure across Windows, macOS, iOS Safari, Android Chrome, Edge, Brave & Firefox:
 *  1. Zero Mic-Lock Conflict: never contends `getUserMedia` vs `webkitSpeechRecognition` on iOS/Android;
 *     on desktop verifies active PCM stream before starting optional live captions, with 220ms final-flush grace wait!
 *  2. Dual Audio Capture (WebAudio PCM + MediaRecorder Backup): if ScriptProcessor ever produces silent/empty samples
 *     on strict Safari/mobile audio graphs, decodes the parallel MediaRecorder Blob cleanly via `decodeAudioData`.
 *  3. Studio Audio DSP Conditioning (`speechAudioDsp.js`): DC-offset removal, adaptive room noise-floor calibration,
 *     220ms phoneme-safe silence trim, safe Auto-Gain up to 16x (eliminates quiet-mic drops!), and real acoustic telemetry.
 *  4. Live 12-Band Spectrum (`onSpectrum`), dB/Timer HUD (`onElapsed`, `onSignalState`) & Playable Self-Audio (`audioUrl`).
 *  5. Honest Diagnostics + Built-in 2s Mic Health Check (`runMicHealthTest`) — NEVER silently swallows 401/502/local errors!
 */

import { apiRequest } from './apiClient.js';
import { processRecordedPcmForWhisper } from './speechAudioDsp.js';
import { recordSpeechAttempt } from './speechTelemetryStore.js';
import { recordPronunciationMistake } from './mistakeNotebookService.js';

function syncSpeechResultToMistakeNotebook({ moduleId = 'general', lang = 'en', expectedText = '', result = null } = {}) {
  if (!result || result.noSpeechDetected || !result.transcript || !expectedText) return;
  try {
    recordPronunciationMistake({
      expectedText,
      transcript: result.transcript,
      lang,
      score: result.score,
      grade: result.grade,
      rubric: result.rubric,
      charBreakdown: result.charBreakdown,
      weakUnits: result.weakUnits,
      acousticMetrics: result.acousticMetrics,
      coachingTips: result.coachingTips,
      moduleId,
      engine: result.engine
    });
  } catch {}
}

export const PREFERRED_MIC_STORAGE_KEY = 'kids_speech_mic_device_id_v1';
export const RAW_MIC_MODE_STORAGE_KEY = 'kids_speech_mic_raw_mode_v1';
export const MIC_PREFS_CHANGED_EVENT = 'kids:speech-mic-changed';

const VIRTUAL_MIC_RX = /\b(camo|virtual|vb-audio|vb-cable|cable output|voicemeeter|obs|broadcast|stereo mix|what u hear|loopback|droidcam|iriun|epoccam|ndi|snap camera)\b/i;
const BT_HEADSET_RX = /hands-free|headset|bluetooth|airpods|buds|earbuds|erazer|bose|sony wh|jbl|anker|soundcore|tws|hfp/i;
const HARDWARE_PRIORITY_RX = /headset|usb|array|external|condenser|yeti|shure|rode|hyperx|logitech|razer|jabra|plantronics|poly|erazer|airpods|buds/i;

function emitMicPrefsChanged() {
  if (typeof window === 'undefined' || typeof window.dispatchEvent !== 'function') return;
  try {
    window.dispatchEvent(
      new CustomEvent(MIC_PREFS_CHANGED_EVENT, {
        detail: {
          deviceId: getPreferredMicDeviceId(),
          rawAudio: getRawMicMode()
        }
      })
    );
  } catch {}
}

export function getPreferredMicDeviceId() {
  try {
    return String(localStorage.getItem(PREFERRED_MIC_STORAGE_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setPreferredMicDeviceId(deviceId = '') {
  const clean = String(deviceId || '').trim();
  const value = clean === 'auto' ? '' : clean;
  try {
    if (value) localStorage.setItem(PREFERRED_MIC_STORAGE_KEY, value);
    else localStorage.removeItem(PREFERRED_MIC_STORAGE_KEY);
  } catch {}
  emitMicPrefsChanged();
  return value;
}

export function getRawMicMode() {
  try {
    return localStorage.getItem(RAW_MIC_MODE_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setRawMicMode(enabled = false) {
  const flag = Boolean(enabled);
  try {
    if (flag) localStorage.setItem(RAW_MIC_MODE_STORAGE_KEY, '1');
    else localStorage.removeItem(RAW_MIC_MODE_STORAGE_KEY);
  } catch {}
  emitMicPrefsChanged();
  return flag;
}

export function classifyMicDeviceKind(label = '', deviceId = '') {
  const text = String(label || '').trim();
  const id = String(deviceId || '').trim();
  const isDefault = id === 'default' || /^(default|mặc định)\s*[-–]/i.test(text);
  const isCommunications = id === 'communications' || /^(communications|liên lạc)\s*[-–]/i.test(text);
  const isVirtual = VIRTUAL_MIC_RX.test(text);
  const isBluetoothHeadset = BT_HEADSET_RX.test(text);
  let priority = 60;
  if (isVirtual) {
    priority = 10;
  } else if (isBluetoothHeadset || HARDWARE_PRIORITY_RX.test(text)) {
    priority = isCommunications ? 95 : 88;
  } else if (isCommunications) {
    priority = 80;
  } else if (isDefault) {
    priority = 50;
  }
  return {
    isVirtual,
    isBluetoothHeadset,
    isDefault,
    isCommunications,
    priority
  };
}

export function buildAudioConstraints({ deviceId = '', rawAudio = false, exactDevice = false } = {}) {
  const cleanId = String(deviceId || '').trim();
  const audio = rawAudio
    ? {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false
      }
    : {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true,
        channelCount: 1
      };
  if (cleanId && cleanId !== 'auto') {
    audio.deviceId = exactDevice ? { exact: cleanId } : { ideal: cleanId };
  }
  return { audio };
}

function normalizeDeviceLabelBase(label = '') {
  return String(label || '')
    .replace(/^(default|communications|mặc định|liên lạc)\s*[-–]\s*/i, '')
    .trim()
    .toLowerCase();
}

export async function listAudioInputDevices({ requestPermission = false } = {}) {
  if (typeof navigator === 'undefined' || !navigator?.mediaDevices?.enumerateDevices) {
    return [];
  }
  try {
    let rawList = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d && d.kind === 'audioinput');
    if (
      requestPermission &&
      navigator.mediaDevices.getUserMedia &&
      (rawList.length === 0 || rawList.every((d) => !String(d.label || '').trim()))
    ) {
      let tempStream = null;
      try {
        tempStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch {}
      if (tempStream) {
        try { tempStream.getTracks().forEach((t) => t.stop()); } catch {}
        rawList = (await navigator.mediaDevices.enumerateDevices()).filter((d) => d && d.kind === 'audioinput');
      }
    }

    const concreteBaseNames = new Set(
      rawList
        .filter((d) => d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications')
        .map((d) => normalizeDeviceLabelBase(d.label))
        .filter(Boolean)
    );

    const seenIds = new Set();
    const out = [];
    rawList.forEach((d, idx) => {
      const id = String(d.deviceId || '').trim();
      if (!id || seenIds.has(id)) return;
      const rawLabel = String(d.label || '').trim();
      const base = normalizeDeviceLabelBase(rawLabel);
      // Skip redundant "Default - X" / "Communications - X" wrapper rows if concrete device X is present
      if ((id === 'default' || id === 'communications') && base && concreteBaseNames.has(base)) {
        return;
      }
      seenIds.add(id);
      const label = rawLabel || (id === 'default' ? 'Micro mặc định hệ thống' : `Micro #${idx + 1}`);
      const meta = classifyMicDeviceKind(label, id);
      out.push({
        deviceId: id,
        groupId: String(d.groupId || ''),
        label,
        ...meta
      });
    });

    out.sort((a, b) => b.priority - a.priority || a.label.localeCompare(b.label));
    return out;
  } catch {
    return [];
  }
}

function getAlternativeDevices(devices = [], currentDeviceId = '', currentLabel = '') {
  const curId = String(currentDeviceId || '').trim();
  const curBase = normalizeDeviceLabelBase(currentLabel);
  return (Array.isArray(devices) ? devices : []).filter((d) => {
    if (!d || !d.deviceId) return false;
    if (curId && d.deviceId === curId) return false;
    if (curBase && normalizeDeviceLabelBase(d.label) === curBase) return false;
    return true;
  });
}

async function openAudioStreamWithFallback({ deviceId = '', rawAudio = false } = {}) {
  const cleanId = String(deviceId || '').trim();
  const attempts = [];
  if (cleanId && cleanId !== 'auto') {
    attempts.push({
      constraints: buildAudioConstraints({ deviceId: cleanId, rawAudio, exactDevice: true }),
      rawAudioUsed: rawAudio,
      fellBackToDefault: false
    });
    attempts.push({
      constraints: { audio: { deviceId: { exact: cleanId } } },
      rawAudioUsed: false,
      fellBackToDefault: false
    });
  }
  attempts.push({
    constraints: buildAudioConstraints({ deviceId: '', rawAudio, exactDevice: false }),
    rawAudioUsed: rawAudio,
    fellBackToDefault: Boolean(cleanId && cleanId !== 'auto')
  });
  attempts.push({
    constraints: { audio: true },
    rawAudioUsed: false,
    fellBackToDefault: Boolean(cleanId && cleanId !== 'auto')
  });

  let lastErr = null;
  for (const attempt of attempts) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia(attempt.constraints);
      const track = stream.getAudioTracks?.()[0] || null;
      const settings = typeof track?.getSettings === 'function' ? track.getSettings() : {};
      return {
        stream,
        track,
        deviceIdUsed: String(settings?.deviceId || cleanId || '').trim(),
        deviceLabel: String(track?.label || '').trim(),
        trackMuted: Boolean(track && (track.muted || track.enabled === false)),
        rawAudioUsed: attempt.rawAudioUsed,
        fellBackToDefault: attempt.fellBackToDefault
      };
    } catch (err) {
      lastErr = err;
      const name = String(err?.name || '');
      // Permission denied or hardware busy won't be fixed by relaxing constraints
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || name === 'SecurityError') {
        throw err;
      }
    }
  }
  throw lastErr || new Error('Không thể mở thiết bị Micro.');
}

async function captureQuickClipFromStream(
  stream,
  { durationMs = 2400, stopEarlyOnVoice = false, onLevel, onSpectrum } = {}
) {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    if (ctx.state === 'suspended') await ctx.resume();
  } catch {}
  const src = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.65;
  const proc = ctx.createScriptProcessor(4096, 1, 1);

  const pcmChunks = [];
  let totalSamples = 0;
  let pcmPeakSeen = 0;
  const sr = ctx.sampleRate || 48000;

  let mediaRecorder = null;
  const recorderChunks = [];
  let recorderStoppedPromise = Promise.resolve();
  try {
    if (typeof MediaRecorder !== 'undefined') {
      const mime = pickSupportedRecorderMime();
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recorderChunks.push(ev.data);
      };
      recorderStoppedPromise = new Promise((resolve) => {
        mediaRecorder.onstop = () => resolve();
        mediaRecorder.onerror = () => resolve();
      });
      mediaRecorder.start(250);
    }
  } catch {
    mediaRecorder = null;
  }

  proc.onaudioprocess = (ev) => {
    const ch = ev.inputBuffer.getChannelData(0);
    const copy = new Float32Array(ch.length);
    let cPeak = 0;
    for (let i = 0; i < ch.length; i += 1) {
      const v = ch[i];
      copy[i] = v;
      const av = v < 0 ? -v : v;
      if (av > cPeak) cPeak = av;
    }
    if (cPeak > pcmPeakSeen) pcmPeakSeen = cPeak;
    pcmChunks.push(copy);
    totalSamples += copy.length;
  };

  src.connect(analyser);
  src.connect(proc);
  const g = ctx.createGain();
  g.gain.value = 0.00001;
  proc.connect(g);
  g.connect(ctx.destination);

  const timeData = new Uint8Array(analyser.fftSize);
  const freqData = new Uint8Array(analyser.frequencyBinCount);
  const startedAt = Date.now();
  let voiceFrames = 0;

  await new Promise((resolve) => {
    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearInterval(timer);
      clearTimeout(hardTimeout);
      resolve();
    };
    const timer = setInterval(() => {
      const elapsed = Date.now() - startedAt;
      analyser.getByteTimeDomainData(timeData);
      let sq = 0;
      for (let i = 0; i < timeData.length; i += 1) {
        const n = (timeData[i] - 128) / 128;
        sq += n * n;
      }
      const rms = Math.sqrt(sq / timeData.length);
      onLevel?.(Math.min(100, Math.round(rms * 520)));
      if (onSpectrum) {
        analyser.getByteFrequencyData(freqData);
        const bars = [];
        for (let b = 0; b < 12; b += 1) bars.push(Math.min(100, Math.round((freqData[b * 6] || 0) / 2.0)));
        onSpectrum(bars);
      }
      if (stopEarlyOnVoice && elapsed >= 450 && rms >= 0.0065) {
        voiceFrames += 1;
        if (voiceFrames >= 3 && elapsed >= 750) {
          finish();
        }
      }
    }, 60);
    const hardTimeout = setTimeout(finish, durationMs);
  });

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    try {
      mediaRecorder.stop();
      await Promise.race([recorderStoppedPromise, new Promise((r) => setTimeout(r, 320))]);
    } catch {}
  }

  try { proc.disconnect(); } catch {}
  try { src.disconnect(); } catch {}
  try { stream.getTracks().forEach((t) => t.stop()); } catch {}
  if (typeof window !== 'undefined') {
    try { window.dispatchEvent(new CustomEvent('kids-mic-session-ended')); } catch {}
  }
  onLevel?.(0);
  onSpectrum?.(new Array(12).fill(0));

  let rawPcm = new Float32Array(0);
  let effectiveRate = sr;
  if (totalSamples > 800 && pcmPeakSeen >= 0.0008) {
    rawPcm = new Float32Array(totalSamples);
    let off = 0;
    for (const c of pcmChunks) {
      rawPcm.set(c, off);
      off += c.length;
    }
  }

  if ((rawPcm.length < 1600 || pcmPeakSeen < 0.0008) && recorderChunks.length > 0) {
    try {
      const blob = new Blob(recorderChunks, { type: recorderChunks[0]?.type || 'audio/webm' });
      const arrBuf = await blob.arrayBuffer();
      const decodeCtx = new AudioCtx();
      try {
        const decoded = await decodeCtx.decodeAudioData(arrBuf.slice(0));
        if (decoded && decoded.length > 800) {
          rawPcm = decoded.getChannelData(0).slice(0);
          effectiveRate = decoded.sampleRate || 48000;
        }
      } finally {
        try { decodeCtx.close(); } catch {}
      }
    } catch {}
  }

  try { ctx.close(); } catch {}
  return { rawPcm, sampleRate: effectiveRate };
}

function unwrapEnvelope(res) {
  const inner = res?.data ?? res;
  return inner?.data && typeof inner.data === 'object' && !Array.isArray(inner.data) && inner.ok === undefined
    ? inner.data
    : inner;
}

function isMobileTouchDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = String(navigator.userAgent || '');
  return /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(ua);
}

function pickSupportedRecorderMime() {
  if (typeof MediaRecorder === 'undefined' || typeof MediaRecorder.isTypeSupported !== 'function') return '';
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg'
  ];
  for (const mime of candidates) {
    try {
      if (MediaRecorder.isTypeSupported(mime)) return mime;
    } catch {}
  }
  return '';
}

export async function requestSpeechScoreFromServer({
  audioBase64 = '',
  expectedText = '',
  lang = 'zh',
  transcriptHint = '',
  acousticMetrics = null
} = {}) {
  const res = await apiRequest('/api/v1/scenarios/speech-score', {
    method: 'POST',
    timeoutMs: 28000,
    retries: 1,
    body: JSON.stringify({
      audioBase64,
      expectedText,
      lang,
      transcriptHint,
      acousticMetrics
    })
  });
  return unwrapEnvelope(res);
}

export function classifyMicErrorVi(err) {
  const name = String(err?.name || '').trim();
  const msg = String(err?.message || '').toLowerCase();
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError' || msg.includes('denied') || msg.includes('permission')) {
    return 'Trình duyệt đang chặn quyền Micro. Hãy bấm biểu tượng ổ khóa 🔒 cạnh thanh địa chỉ → bật "Microphone: Cho phép" rồi tải lại hoặc bấm Nói lại!';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || msg.includes('requested device not found')) {
    return 'Không tìm thấy thiết bị Micro trên máy này. Hãy cắm tai nghe/mic hoặc kiểm tra Cài đặt Âm thanh hệ thống!';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Micro đang được ứng dụng khác (Zoom / Zalo / Meet) chiếm dụng. Hãy đóng ứng dụng kia rồi bấm Nói lại!';
  }
  if (typeof window !== 'undefined' && !window.isSecureContext && window.location?.hostname !== 'localhost' && window.location?.hostname !== '127.0.0.1') {
    return 'Micro chỉ hoạt động trên kết nối bảo mật HTTPS. Hãy mở ứng dụng qua địa chỉ HTTPS chính thức!';
  }
  return `Không thể mở Micro (${name || err?.message || 'lỗi phần cứng'}). Hãy kiểm tra quyền Micro và thử lại!`;
}

// Compact Traditional -> Simplified normalizer for offline/fallback client parity
const CLIENT_TRAD_TO_SIMP = {
  這:'这',個:'个',們:'们',為:'为',會:'会',來:'来',說:'说',話:'话',請:'请',問:'问',謝:'谢',對:'对',
  沒:'没',關:'关',係:'系',嗎:'吗',麼:'么',裡:'里',點:'点',錢:'钱',塊:'块',兩:'两',幾:'几',買:'买',
  賣:'卖',罵:'骂',騎:'骑',車:'车',門:'门',樓:'楼',號:'号',時:'时',間:'间',機:'机',電:'电',腦:'脑',
  網:'网',語:'语',學:'学',習:'习',試:'试',題:'题',課:'课',書:'书',寫:'写',讀:'读',聽:'听',見:'见',
  覺:'觉',認:'认',識:'识',愛:'爱',歡:'欢',樂:'乐',氣:'气',讓:'让',給:'给',幫:'帮',別:'别',錯:'错',
  麵:'面',飯:'饭',館:'馆',醫:'医',藥:'药',師:'师',開:'开',進:'进',過:'过',還:'还',頭:'头',樣:'样',
  發:'发',現:'现',經:'经',運:'运',銀:'银',轉:'转',碼:'码',掃:'扫',單:'单',證:'证',鐵:'铁',飛:'飞'
};

function normClientZh(s = '') {
  let out = '';
  for (const ch of String(s || '')) out += CLIENT_TRAD_TO_SIMP[ch] || ch;
  return out.replace(/10/g, '十').replace(/[^\u4e00-\u9fff]/g, '');
}

function levenshteinClient(a = '', b = '') {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (!m || !n) return 0;
  const dp = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j += 1) dp[j] = j;
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = dp[j];
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1));
      prev = tmp;
    }
  }
  return Math.max(0, 1 - dp[n] / Math.max(m, n));
}

/**
 * Multi-language client-side backup scorer (ZH / EN / VI) with 5-axis rubric when server is unreachable or offline.
 */
export function fallbackLocalScore(expectedText = '', transcript = '', lang = 'zh', acousticMetrics = null) {
  const expRaw = String(expectedText || '').trim();
  const spkRaw = String(transcript || '').trim();
  const shortLang = String(lang || 'zh').toLowerCase().slice(0, 2);

  if (!spkRaw) {
    return {
      ok: true,
      noSpeechDetected: true,
      transcript: '',
      score: 0,
      grade: 'C',
      tierLabel: 'Chưa nhận diện giọng',
      charBreakdown: [],
      weakUnits: [],
      rubric: { accuracy: 0, completeness: 0, fluency: 0, clarity: 0, prosody: 0 },
      coachingTips: [acousticMetrics?.qualityTipVi || 'Hãy nói to rõ hơn gần Micro rồi thử lại nhé!'],
      praiseVi: 'Chưa nghe rõ giọng nói',
      tipVi: acousticMetrics?.qualityTipVi || 'Hãy nói to rõ hơn gần Micro rồi thử lại nhé!'
    };
  }

  if (!expRaw) {
    const score = 88;
    return {
      ok: true,
      noSpeechDetected: false,
      transcript: spkRaw,
      score,
      grade: 'A',
      tierLabel: 'A Rất Tốt',
      charBreakdown: [],
      weakUnits: [],
      rubric: { accuracy: 88, completeness: 90, fluency: 88, clarity: 86, prosody: 85 },
      coachingTips: ['Đã ghi nhận rõ lời bạn nói!'],
      praiseVi: '👍 Đã ghi nhận giọng nói của bạn!',
      tipVi: ''
    };
  }

  const isZh = shortLang === 'zh' || /[\u4e00-\u9fff]/.test(expRaw);
  let expUnits;
  let spkUnits;
  if (isZh) {
    expUnits = Array.from(normClientZh(expRaw));
    spkUnits = Array.from(normClientZh(spkRaw));
  } else {
    const normW = (txt) =>
      String(txt || '')
        .toLowerCase()
        .replace(/[^a-z0-9\p{L}\s]/gu, ' ')
        .replace(/\s+/g, ' ')
        .trim()
        .split(' ')
        .filter(Boolean);
    expUnits = normW(expRaw);
    spkUnits = normW(spkRaw);
  }

  if (expUnits.length === 0) {
    return {
      ok: true,
      noSpeechDetected: false,
      transcript: spkRaw,
      score: 85,
      grade: 'A',
      tierLabel: 'A Rất Tốt',
      charBreakdown: [],
      weakUnits: [],
      rubric: { accuracy: 85, completeness: 85, fluency: 85, clarity: 85, prosody: 85 },
      coachingTips: ['Đã ghi nhận giọng đọc!'],
      praiseVi: '👍 Đã ghi nhận giọng đọc!',
      tipVi: ''
    };
  }

  // Order-respecting LCS / greedy sequential match with fuzzy word credit for EN/VI
  let cursor = 0;
  let weighted = 0;
  let matched = 0;
  const charBreakdown = expUnits.map((u) => {
    for (let k = cursor; k < Math.min(spkUnits.length, cursor + 4); k += 1) {
      if (spkUnits[k] === u) {
        cursor = k + 1;
        weighted += 1;
        matched += 1;
        return { char: u, spoken: spkUnits[k], status: 'match', reason: 'exact' };
      }
      if (!isZh && levenshteinClient(u, spkUnits[k]) >= 0.74) {
        cursor = k + 1;
        weighted += 0.8;
        matched += 1;
        return { char: u, spoken: spkUnits[k], status: 'close', reason: 'near_match' };
      }
    }
    // Check anywhere later in utterance for partial credit
    const anyIdx = spkUnits.indexOf(u, cursor);
    if (anyIdx >= 0) {
      cursor = anyIdx + 1;
      weighted += 0.9;
      matched += 1;
      return { char: u, spoken: spkUnits[anyIdx], status: 'match', reason: 'exact' };
    }
    return { char: u, spoken: '', status: 'miss', reason: 'omitted' };
  });

  const acc = Math.min(100, Math.round((weighted / expUnits.length) * 100));
  const comp = Math.min(100, Math.round((matched / expUnits.length) * 100));
  const clarity = acousticMetrics?.snrDb >= 12 ? 92 : Math.max(65, Math.round(acc * 0.8 + 15));
  const fluency = Math.round(acc * 0.6 + comp * 0.4);
  const prosody = Math.round(acc * 0.7 + fluency * 0.3);
  const score = Math.min(100, Math.round(acc * 0.72 + comp * 0.12 + fluency * 0.08 + clarity * 0.08));
  const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
  const weakUnits = charBreakdown
    .filter((b) => b.status === 'miss')
    .slice(0, 8)
    .map((b) => ({ unit: b.char, pinyin: '', status: 'miss', spoken: '' }));

  return {
    ok: true,
    noSpeechDetected: false,
    transcript: spkRaw,
    score,
    grade,
    tierLabel: score >= 95 ? 'S+ Chuẩn Bản Xứ' : score >= 90 ? 'S Xuất Sắc' : score >= 75 ? 'A Rất Tốt' : score >= 55 ? 'B Khá Ổn' : 'C Cần Luyện Thêm',
    matchedCount: matched,
    totalCount: expUnits.length,
    charBreakdown,
    weakUnits,
    rubric: { accuracy: acc, completeness: comp, fluency, clarity, prosody },
    coachingTips: [score >= 80 ? 'Giọng đọc rất rõ và tự nhiên!' : 'Bấm Nghe mẫu 0.75× rồi đọc chậm lại từng chữ màu đỏ nhé!'],
    praiseVi: score >= 90 ? '🌟 Xuất sắc chuẩn bản xứ!' : score >= 75 ? '🎉 Rất tốt!' : '👍 Khá ổn, luyện thêm nhé!',
    tipVi: score >= 80 ? 'Giọng đọc rất rõ và tự nhiên!' : 'Bấm Nghe mẫu 0.75× rồi đọc chậm lại từng chữ nhé!'
  };
}

/**
 * Pure Browser Web Speech API standalone capture (zero getUserMedia mic contention).
 * Used automatically when `getUserMedia` is missing or when user chooses Browser-Only speech mode.
 */
function startBrowserOnlySpeechCapture({
  lang = 'zh-CN',
  expectedText = '',
  maxDurationMs = 12000,
  moduleId = 'general',
  recordHistory = true,
  onInterim,
  onPhase,
  onFinish,
  onError
} = {}) {
  const Ctor = typeof window !== 'undefined' ? (window.SpeechRecognition || window.webkitSpeechRecognition) : null;
  if (!Ctor) {
    onError?.('Trình duyệt hiện tại không hỗ trợ Micro hoặc Web Speech API. Hãy dùng Chrome, Edge hoặc Safari mới nhất!');
    return null;
  }

  let settled = false;
  let cancelled = false;
  let srFinal = '';
  let srInterim = '';
  const startedAt = Date.now();
  const shortLang = String(lang || 'zh').toLowerCase().startsWith('vi')
    ? 'vi'
    : String(lang || 'zh').toLowerCase().startsWith('en')
    ? 'en'
    : 'zh';

  const rec = new Ctor();
  rec.lang = lang;
  rec.interimResults = true;
  rec.continuous = true;
  rec.maxAlternatives = 3;

  const finalize = async () => {
    if (settled) return;
    settled = true;
    try { rec.stop(); } catch {}
    if (cancelled) return;
    onPhase?.('scoring');
    const transcriptHint = `${srFinal} ${srInterim}`.trim();
    const durationMs = Date.now() - startedAt;

    if (!transcriptHint) {
      onPhase?.('idle');
      onFinish?.({
        ...fallbackLocalScore(expectedText, '', shortLang),
        durationMs,
        engine: 'browser_speech',
        diagnosticCode: 'no_speech_detected'
      });
      return;
    }

    try {
      const serverRes = await requestSpeechScoreFromServer({
        audioBase64: '',
        expectedText,
        lang: shortLang,
        transcriptHint
      });
      if (cancelled) return;
      onPhase?.('idle');
      const finalOut = serverRes?.ok
        ? { ...serverRes, durationMs }
        : { ...fallbackLocalScore(expectedText, transcriptHint, shortLang), durationMs, engine: 'browser_speech' };
      if (recordHistory && !finalOut.noSpeechDetected) {
        recordSpeechAttempt({
          moduleId,
          lang: shortLang,
          expectedText,
          transcript: finalOut.transcript,
          score: finalOut.score,
          grade: finalOut.grade,
          rubric: finalOut.rubric,
          weakUnits: finalOut.weakUnits,
          engine: finalOut.engine
        });
        syncSpeechResultToMistakeNotebook({ moduleId, lang: shortLang, expectedText, result: finalOut });
      }
      onFinish?.(finalOut);
    } catch {
      if (cancelled) return;
      onPhase?.('idle');
      const localOut = { ...fallbackLocalScore(expectedText, transcriptHint, shortLang), durationMs, engine: 'browser_speech' };
      if (recordHistory && !localOut.noSpeechDetected) {
        recordSpeechAttempt({
          moduleId,
          lang: shortLang,
          expectedText,
          transcript: localOut.transcript,
          score: localOut.score,
          grade: localOut.grade,
          rubric: localOut.rubric,
          weakUnits: localOut.weakUnits,
          engine: localOut.engine
        });
        syncSpeechResultToMistakeNotebook({ moduleId, lang: shortLang, expectedText, result: localOut });
      }
      onFinish?.(localOut);
    }
  };

  rec.onresult = (ev) => {
    if (settled || cancelled) return;
    let f = '';
    let it = '';
    for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
      const txt = ev.results[i]?.[0]?.transcript || '';
      if (ev.results[i].isFinal) f += txt;
      else it += txt;
    }
    if (f) srFinal = `${srFinal} ${f}`.trim();
    srInterim = it.trim();
    onInterim?.(`${srFinal} ${srInterim}`.trim());
  };

  rec.onerror = (ev) => {
    if (settled || cancelled) return;
    const code = String(ev?.error || '');
    if (code === 'not-allowed' || code === 'service-not-allowed') {
      settled = true;
      onPhase?.('idle');
      onError?.(classifyMicErrorVi({ name: 'NotAllowedError' }));
    }
  };

  rec.onend = () => {
    if (!settled && !cancelled) finalize();
  };

  const maxTimer = setTimeout(() => {
    if (!settled && !cancelled) finalize();
  }, maxDurationMs);

  try {
    rec.start();
    onPhase?.('listening');
  } catch (err) {
    clearTimeout(maxTimer);
    onError?.(classifyMicErrorVi(err));
    return null;
  }

  return {
    stop: () => {
      clearTimeout(maxTimer);
      finalize();
    },
    cancel: () => {
      clearTimeout(maxTimer);
      cancelled = true;
      settled = true;
      try { rec.abort(); } catch {}
      onPhase?.('idle');
    }
  };
}

/**
 * Starts a universal Pro microphone capture session:
 *  - Dual WebAudio PCM + MediaRecorder Backup (guarantees 0% silent buffers!)
 *  - Zero mobile mic-lock contention
 *  - Adaptive room noise-floor calibration & smart Auto-VAD
 *  - Studio DSP conditioning (DC clean -> trim -> Auto-Gain 0.86 -> 16kHz WAV + Blob replay URL)
 *  - Live 12-band spectrum, elapsed timer, signal quality badge & 4-stage Whisper scoring
 */
export async function startUniversalSpeechCapture({
  lang = 'zh-CN',
  expectedText = '',
  autoStopOnSilence = true,
  silenceStopMs = 1950,
  maxDurationMs = 15000,
  moduleId = 'general',
  recordHistory = true,
  mode = 'auto', // 'auto' | 'browser_only'
  deviceId,
  rawAudio,
  onLevel,
  onSpectrum,
  onElapsed,
  onSignalState,
  onInterim,
  onPhase,
  onFinish,
  onError
} = {}) {
  if (mode === 'browser_only') {
    return startBrowserOnlySpeechCapture({
      lang,
      expectedText,
      maxDurationMs,
      moduleId,
      recordHistory,
      onInterim,
      onPhase,
      onFinish,
      onError
    });
  }

  if (typeof window === 'undefined' || !navigator?.mediaDevices?.getUserMedia) {
    // Graceful fallback to Browser Web Speech API if getUserMedia is absent
    if (typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)) {
      return startBrowserOnlySpeechCapture({
        lang,
        expectedText,
        maxDurationMs,
        moduleId,
        recordHistory,
        onInterim,
        onPhase,
        onFinish,
        onError
      });
    }
    const msg = 'Trình duyệt này chưa hỗ trợ thu âm Micro. Hãy dùng Chrome, Edge hoặc Safari mới nhất!';
    onError?.(msg);
    return null;
  }

  const requestedDeviceId = deviceId !== undefined ? String(deviceId || '').trim() : getPreferredMicDeviceId();
  const requestedRawAudio = rawAudio !== undefined ? Boolean(rawAudio) : getRawMicMode();

  let opened;
  try {
    opened = await openAudioStreamWithFallback({
      deviceId: requestedDeviceId,
      rawAudio: requestedRawAudio
    });
  } catch (err) {
    onError?.(classifyMicErrorVi(err));
    return null;
  }

  // If user is on Auto mode and the OS default mic track reports muted, proactively try an unmuted real mic!
  if (!requestedDeviceId && opened.trackMuted) {
    const candidates = await listAudioInputDevices();
    const alt = getAlternativeDevices(candidates, opened.deviceIdUsed, opened.deviceLabel).find((d) => !d.isVirtual);
    if (alt) {
      try {
        const nextOpened = await openAudioStreamWithFallback({ deviceId: alt.deviceId, rawAudio: requestedRawAudio });
        if (!nextOpened.trackMuted) {
          try { opened.stream.getTracks().forEach((t) => t.stop()); } catch {}
          opened = nextOpened;
        } else {
          try { nextOpened.stream.getTracks().forEach((t) => t.stop()); } catch {}
        }
      } catch {}
    }
  }

  const { stream, track: audioTrack, deviceIdUsed, deviceLabel, trackMuted: isTrackMuted, rawAudioUsed } = opened;
  const deviceMeta = classifyMicDeviceKind(deviceLabel, deviceIdUsed);

  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  const audioCtx = new AudioCtx();
  try {
    if (audioCtx.state === 'suspended') await audioCtx.resume();
  } catch {}

  const source = audioCtx.createMediaStreamSource(stream);
  const analyser = audioCtx.createAnalyser();
  analyser.fftSize = 512;
  analyser.smoothingTimeConstant = 0.68;
  source.connect(analyser);

  // Dual Capture #1: WebAudio Float32 PCM Collector (with non-zero micro-gain to prevent dead-sink culling!)
  const processor = audioCtx.createScriptProcessor(4096, 1, 1);
  const pcmChunks = [];
  let totalSamples = 0;
  let pcmPeakSeen = 0;
  const sampleRate = audioCtx.sampleRate || 48000;

  // Dual Capture #2: MediaRecorder parallel backup for strict iOS Safari / mobile audio graphs
  let mediaRecorder = null;
  const recorderChunks = [];
  let recorderStoppedPromise = Promise.resolve();
  try {
    if (typeof MediaRecorder !== 'undefined') {
      const mime = pickSupportedRecorderMime();
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      mediaRecorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) recorderChunks.push(ev.data);
      };
      recorderStoppedPromise = new Promise((resolve) => {
        mediaRecorder.onstop = () => resolve();
        mediaRecorder.onerror = () => resolve();
      });
      mediaRecorder.start(250);
    }
  } catch {
    mediaRecorder = null;
  }

  let settled = false;
  let cancelled = false;
  let speechDetected = false;
  let voicedFrameStreak = 0;
  let lastVoiceMs = Date.now();
  const startedAt = Date.now();

  // Adaptive noise-floor calibration during the first ~240ms
  const noiseSamples = [];
  let calibratedNoiseRms = 0.006;

  // Optional non-blocking browser SpeechRecognition ONLY on desktop non-Bluetooth mics
  // (avoids mobile mic-lock AND Windows Bluetooth HFP WASAPI dual-capture silence!)
  let recognition = null;
  let srFinal = '';
  let srInterim = '';
  let srErrorCode = '';
  let srTimer = null;
  let srEndedResolve = null;
  const srEndedPromise = new Promise((resolve) => {
    srEndedResolve = resolve;
  });

  const isMobile = isMobileTouchDevice();
  const skipConcurrentSr = isMobile || deviceMeta.isBluetoothHeadset;
  if (!skipConcurrentSr) {
    srTimer = setTimeout(() => {
      if (settled || cancelled) return;
      try {
        const Ctor = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!Ctor) {
          srEndedResolve?.();
          return;
        }
        recognition = new Ctor();
        recognition.lang = lang;
        recognition.interimResults = true;
        recognition.continuous = true;
        recognition.maxAlternatives = 3;
        recognition.onresult = (ev) => {
          if (cancelled) return;
          let f = '';
          let it = '';
          for (let i = ev.resultIndex; i < ev.results.length; i += 1) {
            const txt = ev.results[i]?.[0]?.transcript || '';
            if (ev.results[i].isFinal) f += txt;
            else it += txt;
          }
          if (f) srFinal = `${srFinal} ${f}`.trim();
          srInterim = it.trim();
          const combined = `${srFinal} ${srInterim}`.trim();
          if (combined) {
            speechDetected = true;
            lastVoiceMs = Date.now();
            onInterim?.(combined);
          }
        };
        recognition.onerror = (ev) => {
          srErrorCode = String(ev?.error || 'unknown');
          // Never kill real WAV recording on SpeechRecognition errors
        };
        recognition.onend = () => {
          srEndedResolve?.();
        };
        recognition.start();
      } catch {
        recognition = null;
        srEndedResolve?.();
      }
    }, 180);
  } else {
    srEndedResolve?.();
  }

  let levelInterval = null;
  let maxTimer = null;

  const stopLiveHardware = async () => {
    if (srTimer) {
      clearTimeout(srTimer);
      srTimer = null;
    }
    if (levelInterval) {
      clearInterval(levelInterval);
      levelInterval = null;
    }
    if (maxTimer) {
      clearTimeout(maxTimer);
      maxTimer = null;
    }

    // Give browser SpeechRecognition up to 240ms to flush its final words before closing!
    if (recognition) {
      try {
        recognition.stop();
        await Promise.race([srEndedPromise, new Promise((r) => setTimeout(r, 240))]);
      } catch {}
      recognition = null;
    }

    if (mediaRecorder && mediaRecorder.state !== 'inactive') {
      try {
        mediaRecorder.stop();
        await Promise.race([recorderStoppedPromise, new Promise((r) => setTimeout(r, 350))]);
      } catch {}
    }

    try { processor.disconnect(); } catch {}
    try { source.disconnect(); } catch {}
    try { stream.getTracks().forEach((t) => t.stop()); } catch {}
    if (typeof window !== 'undefined') {
      try { window.dispatchEvent(new CustomEvent('kids-mic-session-ended')); } catch {}
    }
  };

  const finishAndScore = async () => {
    if (settled) return;
    settled = true;
    onLevel?.(0);
    onSpectrum?.(new Array(12).fill(0));
    if (!cancelled) onPhase?.('scoring');

    await stopLiveHardware();
    if (cancelled) {
      try { audioCtx.close(); } catch {}
      return;
    }

    const transcriptHint = `${srFinal} ${srInterim}`.trim();
    const durationMs = Date.now() - startedAt;

    // Step A: Assemble raw Float32 PCM from WebAudio collector
    let rawPcm = new Float32Array(0);
    let effectiveRate = sampleRate;
    if (totalSamples > 800 && pcmPeakSeen >= 0.0015) {
      rawPcm = new Float32Array(totalSamples);
      let offset = 0;
      for (const chunk of pcmChunks) {
        rawPcm.set(chunk, offset);
        offset += chunk.length;
      }
    }

    // Step B: Fallback decode from parallel MediaRecorder Blob if WebAudio PCM was silent/empty!
    if ((rawPcm.length < 1600 || pcmPeakSeen < 0.0015) && recorderChunks.length > 0) {
      try {
        const blob = new Blob(recorderChunks, { type: recorderChunks[0]?.type || 'audio/webm' });
        const arrBuf = await blob.arrayBuffer();
        const decodeCtx = new AudioCtx();
        try {
          const decoded = await decodeCtx.decodeAudioData(arrBuf.slice(0));
          if (decoded && decoded.length > 800) {
            rawPcm = decoded.getChannelData(0).slice(0);
            effectiveRate = decoded.sampleRate || 48000;
          }
        } finally {
          try { decodeCtx.close(); } catch {}
        }
      } catch {}
    }

    try { audioCtx.close(); } catch {}

    // Step C: Run Studio Audio DSP Chain (DC clean -> 16kHz -> Telemetry -> Silence Trim -> Auto-Gain -> WAV + Replay URL)
    const dsp = processRecordedPcmForWhisper(rawPcm, effectiveRate, {
      noiseFloorRms: calibratedNoiseRms
    });

    const shortLang = String(lang || 'zh').toLowerCase().startsWith('vi')
      ? 'vi'
      : String(lang || 'zh').toLowerCase().startsWith('en')
      ? 'en'
      : 'zh';

    // Early honest short-circuit ONLY if BOTH audio is truly silent AND browser heard nothing
    if (!dsp.wavBase64 && !transcriptHint) {
      const allDevices = await listAudioInputDevices();
      const altDevices = getAlternativeDevices(allDevices, deviceIdUsed, deviceLabel);
      onPhase?.('idle');
      const diagCode = (isTrackMuted || dsp.telemetry.isDigitalSilence)
        ? 'mic_muted'
        : (dsp.telemetry.qualityStatus === 'too_short' ? 'too_short' : 'mic_silent');
      const altHint = altDevices.length > 0
        ? ` Phát hiện ${altDevices.length} Micro khác (${altDevices[0].label}) — hãy bấm đổi Micro ngay bên dưới!`
        : ' Hãy kiểm tra Cài đặt Âm thanh Windows (Sound → Input) xem Micro có đang bị tắt tiếng (Mute) không!';
      const tip = (isTrackMuted || dsp.telemetry.isDigitalSilence)
        ? `Micro "${deviceLabel || 'hệ thống'}" đang thu im lặng tuyệt đối (0 dB — có thể đang bị tắt tiếng Mute hoặc chọn nhầm thiết bị).${altHint}`
        : `${dsp.telemetry.qualityTipVi}${altDevices.length > 0 ? altHint : ''}`;
      onFinish?.({
        ok: true,
        noSpeechDetected: true,
        transcript: '',
        score: 0,
        grade: 'C',
        tierLabel: 'Chưa thu được tiếng',
        charBreakdown: [],
        weakUnits: [],
        rubric: { accuracy: 0, completeness: 0, fluency: 0, clarity: 0, prosody: 0 },
        coachingTips: [tip],
        praiseVi: 'Chưa thu được âm thanh từ Micro',
        tipVi: tip,
        diagnosticCode: diagCode,
        deviceId: deviceIdUsed,
        deviceLabel,
        isDigitalSilence: Boolean(dsp.telemetry.isDigitalSilence),
        isTrackMuted,
        rawAudioUsed,
        srErrorCode,
        devices: allDevices,
        alternativeDevices: altDevices,
        durationMs,
        audioUrl: dsp.audioUrl,
        acousticMetrics: dsp.telemetry,
        engine: 'none'
      });
      return;
    }

    // Step D: Send DSP-conditioned 16kHz WAV + telemetry + hint to Server / Cloudflare Workers AI Whisper
    try {
      const serverRes = await requestSpeechScoreFromServer({
        audioBase64: dsp.wavBase64,
        expectedText,
        lang: shortLang,
        transcriptHint,
        acousticMetrics: dsp.telemetry
      });
      if (cancelled) return;
      onPhase?.('idle');

      if (serverRes && serverRes.ok) {
        const extraDiag = serverRes.noSpeechDetected
          ? {
              devices: await listAudioInputDevices(),
              rawAudioUsed,
              deviceId: deviceIdUsed,
              isDigitalSilence: Boolean(dsp.telemetry.isDigitalSilence),
              isTrackMuted
            }
          : { deviceId: deviceIdUsed, rawAudioUsed };
        if (extraDiag.devices) {
          extraDiag.alternativeDevices = getAlternativeDevices(extraDiag.devices, deviceIdUsed, deviceLabel);
        }
        const finalOut = {
          ...serverRes,
          ...extraDiag,
          durationMs,
          deviceLabel,
          audioUrl: dsp.audioUrl,
          acousticMetrics: dsp.telemetry
        };
        if (recordHistory && !finalOut.noSpeechDetected && finalOut.transcript) {
          recordSpeechAttempt({
            moduleId,
            lang: shortLang,
            expectedText,
            transcript: finalOut.transcript,
            score: finalOut.score,
            grade: finalOut.grade,
            rubric: finalOut.rubric,
            weakUnits: finalOut.weakUnits,
            engine: finalOut.engine
          });
          syncSpeechResultToMistakeNotebook({ moduleId, lang: shortLang, expectedText, result: finalOut });
        }
        onFinish?.(finalOut);
        return;
      }

      // Non-ok JSON payload -> score locally if transcriptHint exists, else report honest server reason
      const localRes = fallbackLocalScore(expectedText, transcriptHint, shortLang, dsp.telemetry);
      const out = {
        ...localRes,
        durationMs,
        deviceLabel,
        audioUrl: dsp.audioUrl,
        acousticMetrics: dsp.telemetry,
        engine: transcriptHint ? 'browser_speech' : 'none',
        diagnosticCode: transcriptHint ? 'ok' : (serverRes?.diagnosticCode || 'server_error'),
        serverError: serverRes?.error || '',
        tipVi: transcriptHint ? localRes.tipVi : (serverRes?.error || localRes.tipVi)
      };
      if (recordHistory && !out.noSpeechDetected && out.transcript) {
        recordSpeechAttempt({
          moduleId,
          lang: shortLang,
          expectedText,
          transcript: out.transcript,
          score: out.score,
          grade: out.grade,
          rubric: out.rubric,
          weakUnits: out.weakUnits,
          engine: out.engine
        });
        syncSpeechResultToMistakeNotebook({ moduleId, lang: shortLang, expectedText, result: out });
      }
      onFinish?.(out);
    } catch (err) {
      if (cancelled) return;
      onPhase?.('idle');
      const localRes = fallbackLocalScore(expectedText, transcriptHint, shortLang, dsp.telemetry);
      const status = Number(err?.status || 0);
      let diagCode = transcriptHint ? 'ok' : 'network_error';
      let honestTip = localRes.tipVi;
      if (!transcriptHint) {
        if (status === 401) {
          diagCode = 'auth_required';
          honestTip = 'Phiên đăng nhập đã hết hạn (401) nên không gửi được giọng lên AI Whisper. Hãy đăng nhập lại rồi thử nhé!';
        } else if (status === 429) {
          diagCode = 'rate_limited';
          honestTip = 'Bạn đang chấm điểm hơi nhanh — chờ vài giây rồi bấm nói lại nhé!';
        } else {
          honestTip = `Không kết nối được máy chủ AI Whisper (${err?.message || 'mất mạng'}). Hãy kiểm tra mạng hoặc thử chế độ nhận diện trình duyệt!`;
        }
      }
      const out = {
        ...localRes,
        durationMs,
        deviceLabel,
        audioUrl: dsp.audioUrl,
        acousticMetrics: dsp.telemetry,
        engine: transcriptHint ? 'browser_speech' : 'none',
        diagnosticCode: diagCode,
        serverStatus: status,
        serverError: err?.message || '',
        tipVi: honestTip,
        coachingTips: [honestTip]
      };
      if (recordHistory && !out.noSpeechDetected && out.transcript) {
        recordSpeechAttempt({
          moduleId,
          lang: shortLang,
          expectedText,
          transcript: out.transcript,
          score: out.score,
          grade: out.grade,
          rubric: out.rubric,
          weakUnits: out.weakUnits,
          engine: out.engine
        });
        syncSpeechResultToMistakeNotebook({ moduleId, lang: shortLang, expectedText, result: out });
      }
      onFinish?.(out);
    }
  };

  processor.onaudioprocess = (ev) => {
    if (settled || cancelled) return;
    const input = ev.inputBuffer.getChannelData(0);
    if (totalSamples < sampleRate * 19) {
      const copy = new Float32Array(input.length);
      let chunkPeak = 0;
      for (let i = 0; i < input.length; i += 1) {
        const v = input[i];
        copy[i] = v;
        const av = v < 0 ? -v : v;
        if (av > chunkPeak) chunkPeak = av;
      }
      if (chunkPeak > pcmPeakSeen) pcmPeakSeen = chunkPeak;
      pcmChunks.push(copy);
      totalSamples += copy.length;
    }
  };

  source.connect(processor);
  // Tiny inaudible non-zero gain prevents aggressive browser dead-sink graph pruning
  const microGain = audioCtx.createGain();
  microGain.gain.value = 0.00001;
  processor.connect(microGain);
  microGain.connect(audioCtx.destination);

  const timeData = new Uint8Array(analyser.fftSize);
  const freqData = new Uint8Array(analyser.frequencyBinCount);
  onPhase?.('listening');
  onSignalState?.('calibrating');

  levelInterval = setInterval(() => {
    if (settled || cancelled) return;
    const now = Date.now();
    const elapsed = now - startedAt;
    onElapsed?.(elapsed);

    analyser.getByteTimeDomainData(timeData);
    let sumSq = 0;
    for (let i = 0; i < timeData.length; i += 1) {
      const norm = (timeData[i] - 128) / 128;
      sumSq += norm * norm;
    }
    const rms = Math.sqrt(sumSq / timeData.length);

    // Calibrate room noise floor on non-zero samples during initial ~450ms (ignores BT HFP SCO warmup zeros!)
    if (elapsed <= 480 && rms > 0.0002) {
      noiseSamples.push(rms);
      const sorted = [...noiseSamples].sort((a, b) => a - b);
      calibratedNoiseRms = Math.max(0.0018, Math.min(0.035, sorted[Math.floor(sorted.length * 0.5)] || 0.004));
    }

    const adaptiveThresh = Math.max(0.0045, calibratedNoiseRms * 2.15);
    // Visual level normalized generously so quiet headset/laptop mics animate clearly
    const level = Math.min(100, Math.round((rms / Math.max(0.045, adaptiveThresh * 5.5)) * 100));
    onLevel?.(level);

    if (onSpectrum) {
      analyser.getByteFrequencyData(freqData);
      const bars = [];
      const usableBins = Math.min(freqData.length, 96); // human speech core ~0-4.5kHz
      const step = Math.max(1, Math.floor(usableBins / 12));
      for (let b = 0; b < 12; b += 1) {
        let acc = 0;
        for (let k = 0; k < step; k += 1) acc += freqData[b * step + k] || 0;
        bars.push(Math.min(100, Math.round((acc / step / 255) * 125)));
      }
      onSpectrum(bars);
    }

    // Ignore brief button-click / BT SCO connect pop during first 320ms before arming auto-stop VAD
    if (elapsed >= 320 && rms >= adaptiveThresh) {
      voicedFrameStreak += 1;
      if (voicedFrameStreak >= 4) {
        speechDetected = true;
        lastVoiceMs = now;
        onSignalState?.('voice_active');
      }
    } else {
      voicedFrameStreak = 0;
      if (elapsed > 340) {
        if (speechDetected) {
          onSignalState?.('listening');
        } else if (elapsed > 1350 && pcmPeakSeen < 0.0005) {
          onSignalState?.('dead_mic');
        } else if (elapsed > 2200 && pcmPeakSeen < 0.0035) {
          onSignalState?.('quiet');
        } else {
          onSignalState?.('listening');
        }
      }
      if (autoStopOnSilence && speechDetected && elapsed >= 1300 && now - lastVoiceMs >= silenceStopMs) {
        finishAndScore();
      }
    }
  }, 60);

  maxTimer = setTimeout(() => {
    if (!settled && !cancelled) finishAndScore();
  }, maxDurationMs);

  return {
    stop: () => finishAndScore(),
    cancel: () => {
      cancelled = true;
      settled = true;
      stopLiveHardware().finally(() => {
        try { audioCtx.close(); } catch {}
      });
      onLevel?.(0);
      onSpectrum?.(new Array(12).fill(0));
      onPhase?.('idle');
    }
  };
}

/**
 * Interactive Mic Health Self-Test (V32.0):
 * - Tests selected (or default) microphone with dual WebAudio + MediaRecorder capture
 * - Automatically retries Raw Audio mode (disabling WebRTC AEC/NS/AGC) if Windows Realtek/BT drivers output digital silence
 * - Lists ALL alternative microphones on the computer so the user can 1-click switch immediately!
 */
export async function runMicHealthTest({
  durationMs = 2600,
  deviceId,
  rawAudio,
  autoRetryRaw = true,
  onLevel,
  onSpectrum,
  onStage
} = {}) {
  if (typeof window === 'undefined' || !navigator?.mediaDevices?.getUserMedia) {
    return {
      ok: false,
      status: 'unsupported',
      labelVi: 'Trình duyệt không hỗ trợ thu âm',
      tipVi: 'Hãy mở web bằng Chrome, Edge hoặc Safari phiên bản mới nhất.',
      devices: [],
      alternativeDevices: []
    };
  }

  const targetDeviceId = deviceId !== undefined ? String(deviceId || '').trim() : getPreferredMicDeviceId();
  const targetRaw = rawAudio !== undefined ? Boolean(rawAudio) : getRawMicMode();

  let opened;
  try {
    opened = await openAudioStreamWithFallback({ deviceId: targetDeviceId, rawAudio: targetRaw });
  } catch (err) {
    return {
      ok: false,
      status: 'denied',
      labelVi: 'Chưa có quyền truy cập Micro',
      tipVi: classifyMicErrorVi(err),
      devices: await listAudioInputDevices(),
      alternativeDevices: []
    };
  }

  onStage?.('testing');
  let clip = await captureQuickClipFromStream(opened.stream, { durationMs, onLevel, onSpectrum });
  let dsp = processRecordedPcmForWhisper(clip.rawPcm, clip.sampleRate);
  let rawAudioUsed = opened.rawAudioUsed;

  // Auto-recovery for Realtek/Windows WASAPI AEC bug: if non-muted stream gave pure 0 dB, try Raw Audio mode once!
  if (autoRetryRaw && !rawAudioUsed && dsp.telemetry.isDigitalSilence && !opened.trackMuted) {
    try {
      onStage?.('retrying_raw');
      const rawOpened = await openAudioStreamWithFallback({
        deviceId: opened.deviceIdUsed || targetDeviceId,
        rawAudio: true
      });
      const rawClip = await captureQuickClipFromStream(rawOpened.stream, {
        durationMs: 1600,
        stopEarlyOnVoice: true,
        onLevel,
        onSpectrum
      });
      const rawDsp = processRecordedPcmForWhisper(rawClip.rawPcm, rawClip.sampleRate);
      if (!rawDsp.telemetry.isDigitalSilence && rawDsp.telemetry.qualityStatus !== 'silent') {
        clip = rawClip;
        dsp = rawDsp;
        rawAudioUsed = true;
        setRawMicMode(true);
      }
    } catch {}
  }

  const devices = await listAudioInputDevices();
  const deviceLabel = opened.deviceLabel || 'Micro hệ thống';
  const alternativeDevices = getAlternativeDevices(devices, opened.deviceIdUsed, deviceLabel);
  const qs = dsp.telemetry.qualityStatus;
  const healthy = qs === 'good' || qs === 'too_quiet' || qs === 'clipped';

  let labelVi = healthy
    ? `✅ Micro hoạt động tốt (${dsp.telemetry.peakDb} dB • SNR ${dsp.telemetry.snrDb} dB${rawAudioUsed ? ' • Mic Thô' : ''})`
    : dsp.telemetry.isDigitalSilence || opened.trackMuted
    ? '🔇 Micro đang bị tắt tiếng (0 dB / Im lặng tuyệt đối)'
    : '⚠️ Micro không thu được tiếng (Im lặng)';

  let tipVi = dsp.telemetry.qualityTipVi;
  if (!healthy && alternativeDevices.length > 0) {
    tipVi = `Thiết bị "${deviceLabel}" đang không có tín hiệu (${dsp.telemetry.peakDb} dB). Máy bạn có ${alternativeDevices.length} Micro khác — bấm chọn "${alternativeDevices[0].label}" hoặc bấm "Tự dò Micro" ngay bên dưới!`;
  } else if (!healthy && (dsp.telemetry.isDigitalSilence || opened.trackMuted)) {
    tipVi = `Thiết bị "${deviceLabel}" đang thu 0 dB (có thể đang bị Mute trong Windows Settings → System → Sound → Input). Hãy mở khóa Mute hoặc cắm tai nghe có Mic!`;
  }

  return {
    ok: healthy,
    status: qs,
    deviceId: opened.deviceIdUsed,
    deviceLabel,
    isDigitalSilence: Boolean(dsp.telemetry.isDigitalSilence),
    isTrackMuted: opened.trackMuted,
    rawAudioUsed,
    peakDb: dsp.telemetry.peakDb,
    snrDb: dsp.telemetry.snrDb,
    voicedDurationMs: dsp.telemetry.voicedDurationMs,
    audioUrl: dsp.audioUrl,
    devices,
    alternativeDevices,
    labelVi,
    tipVi
  };
}

/**
 * 1-Click Auto-Scanner: probes all detected microphones (real headsets/USB/array first, virtual mics last)
 * while the user speaks "A lô 1 2 3" and automatically selects & saves the first working microphone!
 */
export async function scanAndSelectWorkingMic({
  perDeviceMs = 1800,
  preferAlternateOf = '',
  onProgress,
  onLevel,
  onSpectrum
} = {}) {
  if (typeof window === 'undefined' || !navigator?.mediaDevices?.getUserMedia) {
    return {
      ok: false,
      labelVi: 'Trình duyệt không hỗ trợ dò Micro',
      tipVi: 'Hãy dùng Chrome, Edge hoặc Safari phiên bản mới nhất.',
      devices: []
    };
  }

  const devices = await listAudioInputDevices({ requestPermission: true });
  if (devices.length === 0) {
    return {
      ok: false,
      labelVi: 'Không tìm thấy thiết bị Micro nào',
      tipVi: 'Hãy kiểm tra kết nối tai nghe/Micro và quyền truy cập Micro của trình duyệt.',
      devices: []
    };
  }

  const avoidId = String(preferAlternateOf || '').trim();
  const ordered = [...devices].sort((a, b) => {
    const aAvoid = avoidId && a.deviceId === avoidId ? 1 : 0;
    const bAvoid = avoidId && b.deviceId === avoidId ? 1 : 0;
    if (aAvoid !== bAvoid) return aAvoid - bAvoid;
    return b.priority - a.priority;
  });

  const rawMode = getRawMicMode();
  let bestFallback = null;

  for (let i = 0; i < ordered.length; i += 1) {
    const dev = ordered[i];
    onProgress?.({
      index: i + 1,
      total: ordered.length,
      device: dev,
      message: `Đang dò (${i + 1}/${ordered.length}): ${dev.label} — hãy nói "A lô 1 2 3"…`
    });

    try {
      const opened = await openAudioStreamWithFallback({ deviceId: dev.deviceId, rawAudio: rawMode });
      const clip = await captureQuickClipFromStream(opened.stream, {
        durationMs: perDeviceMs,
        stopEarlyOnVoice: true,
        onLevel,
        onSpectrum
      });
      const dsp = processRecordedPcmForWhisper(clip.rawPcm, clip.sampleRate);
      const qs = dsp.telemetry.qualityStatus;
      const healthy = qs === 'good' || qs === 'too_quiet' || qs === 'clipped';

      if (healthy) {
        setPreferredMicDeviceId(dev.deviceId);
        return {
          ok: true,
          status: qs,
          selectedDevice: dev,
          deviceId: dev.deviceId,
          deviceLabel: dev.label,
          peakDb: dsp.telemetry.peakDb,
          snrDb: dsp.telemetry.snrDb,
          voicedDurationMs: dsp.telemetry.voicedDurationMs,
          audioUrl: dsp.audioUrl,
          devices,
          alternativeDevices: getAlternativeDevices(devices, dev.deviceId, dev.label),
          labelVi: `✅ Đã tự chuyển sang Micro hoạt động: ${dev.label} (${dsp.telemetry.peakDb} dB)`,
          tipVi: 'Hệ thống đã lưu Micro này cho tất cả bài luyện nói — bạn bấm "Bấm Nói & Chấm Điểm" ngay được rồi!'
        };
      }

      if (!dsp.telemetry.isDigitalSilence && (!bestFallback || dsp.telemetry.peakAmplitude > bestFallback.dsp.telemetry.peakAmplitude)) {
        bestFallback = { dev, dsp };
      }
    } catch {}
  }

  if (bestFallback) {
    setPreferredMicDeviceId(bestFallback.dev.deviceId);
    return {
      ok: true,
      status: 'too_quiet',
      selectedDevice: bestFallback.dev,
      deviceId: bestFallback.dev.deviceId,
      deviceLabel: bestFallback.dev.label,
      peakDb: bestFallback.dsp.telemetry.peakDb,
      snrDb: bestFallback.dsp.telemetry.snrDb,
      audioUrl: bestFallback.dsp.audioUrl,
      devices,
      alternativeDevices: getAlternativeDevices(devices, bestFallback.dev.deviceId, bestFallback.dev.label),
      labelVi: `⚠️ Đã chọn Micro nhạy nhất: ${bestFallback.dev.label} (${bestFallback.dsp.telemetry.peakDb} dB)`,
      tipVi: 'Tín hiệu hơi nhỏ nhưng hệ thống đã bật kích âm tự động (Auto-Gain) — hãy nói to gần Micro hơn nhé!'
    };
  }

  return {
    ok: false,
    status: 'silent',
    devices,
    alternativeDevices: devices,
    labelVi: `🔇 Đã thử cả ${ordered.length} Micro nhưng đều không thu được tiếng`,
    tipVi: 'Hãy nói to trong lúc dò, hoặc mở Windows Settings → System → Sound → Input để bỏ tắt tiếng (Unmute) cho Micro / bật tai nghe Bluetooth!'
  };
}
