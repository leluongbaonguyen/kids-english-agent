/**
 * vietnameseLocalTts.js
 * Zero-API-key, 100% client-side Vietnamese Neural TTS powered by Meta's open-weights
 * `Xenova/mms-tts-vie` (quantized q8 ONNX, ~36.6 MB, cached permanently in the browser).
 *
 * Key engineering invariants:
 * - Lazy-loaded from jsDelivr ONLY when Vietnamese playback needs it (0 KB added to main bundle).
 * - Uses our same-origin Cloudflare Edge proxy `/api/v1/tts-model/` first so HuggingFace CloudFront
 *   NEVER blocks `*.workers.dev` Referer/Origin with CORS 404.
 * - Strictly sanitizes input to the exact 96-token vocabulary of `Xenova/mms-tts-vie` (zero `<unk>`).
 * - Splits long sentences into short breath clauses (<= 68 chars) for fast time-to-first-audio.
 * - Never falls back to English voices like Microsoft David/Zira.
 */

const TRANSFORMERS_CDN = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.2/dist/transformers.min.js';
const MODEL_ID = 'Xenova/mms-tts-vie';
const MAX_WAV_CACHE = 40;

const DIGIT_VI = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

let ttsPipelinePromise = null;
let ttsPipelineInstance = null;
let lastProgress = { status: 'idle', percent: 0, message: '' };
const wavCache = new Map(); // sanitizedClause -> { blobUrl, samples, sampleRate, durationSec }

function emitProgress(detail) {
  lastProgress = { ...lastProgress, ...detail };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-vi-ai-progress', { detail: lastProgress }));
  }
}

export function getVietnameseLocalAiStatus() {
  return { ...lastProgress, ready: Boolean(ttsPipelineInstance), modelId: MODEL_ID };
}

export function isVietnameseLocalAiReady() {
  return Boolean(ttsPipelineInstance);
}

/**
 * Peak-normalizes a mono Float32Array waveform and encodes it into a standard 16-bit PCM WAV Blob.
 */
export function encodeFloat32ToWavBlob(samples, sampleRate = 16000) {
  const len = samples?.length || 0;
  let peak = 0;
  for (let i = 0; i < len; i += 1) {
    const abs = Math.abs(samples[i]);
    if (abs > peak) peak = abs;
  }
  const gain = peak > 0.001 ? Math.min(2.2, 0.9 / peak) : 1.0;

  const buffer = new ArrayBuffer(44 + len * 2);
  const view = new DataView(buffer);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i += 1) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + len * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, len * 2, true);

  let offset = 44;
  for (let i = 0; i < len; i += 1) {
    const clamped = Math.max(-1, Math.min(1, samples[i] * gain));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }
  return new Blob([buffer], { type: 'audio/wav' });
}

/**
 * Normalizes any Vietnamese string strictly into the exact 96-token vocabulary of `Xenova/mms-tts-vie`
 * (lowercase Vietnamese letters + space + hyphen + apostrophe; no punctuation, digits, or f/w/j/z).
 */
export function sanitizeForMmsVie(text) {
  return String(text || '')
    .normalize('NFC')
    .toLowerCase()
    .replace(/\+/g, ' cộng ')
    .replace(/=/g, ' bằng ')
    .replace(/%/g, ' phần trăm ')
    .replace(/\d/g, (d) => ` ${DIGIT_VI[Number(d)]} `)
    .replace(/f/g, 'ph')
    .replace(/w/g, 'u')
    .replace(/j/g, 'gi')
    .replace(/z/g, 'd')
    .replace(/[^a-zàáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ\s'-]/g, ' ')
    .replace(/\s*-\s*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Splits normalized Vietnamese text into short natural breath clauses (<= maxChars)
 * so WASM VITS starts speaking in ~3–8s instead of waiting 45s on a single long paragraph.
 */
export function splitVietnameseForFastLocalTts(normalizedText, maxChars = 68) {
  const raw = String(normalizedText || '').replace(/\s+/g, ' ').trim();
  if (!raw) return [];
  if (raw.length <= maxChars) return [raw];

  const sentenceParts = (raw.match(/[^.!?…\n]+[.!?…\n]*/g) || [raw])
    .map((s) => s.trim())
    .filter(Boolean);

  const pieces = [];
  for (const sent of sentenceParts) {
    if (sent.length <= maxChars) {
      pieces.push(sent);
      continue;
    }
    const subClauses = sent
      .split(/(?<=[,;:])\s+/)
      .map((c) => c.trim())
      .filter(Boolean);
    for (const clause of subClauses) {
      if (clause.length <= maxChars) {
        pieces.push(clause);
        continue;
      }
      const words = clause.split(/\s+/);
      let buf = '';
      for (const w of words) {
        const next = buf ? `${buf} ${w}` : w;
        if (next.length <= maxChars) {
          buf = next;
        } else {
          if (buf) pieces.push(buf);
          buf = w;
        }
      }
      if (buf) pieces.push(buf);
    }
  }

  // Merge tiny fragments so VITS doesn't rush isolated 1–2 word tails
  const merged = [];
  for (const p of pieces) {
    if (merged.length > 0 && p.length < 14 && (merged[merged.length - 1].length + p.length + 1) <= maxChars + 14) {
      merged[merged.length - 1] = `${merged[merged.length - 1]} ${p}`;
    } else {
      merged.push(p);
    }
  }
  return merged.filter((c) => Boolean(sanitizeForMmsVie(c)));
}

async function resolveBestRemoteHost() {
  if (typeof window !== 'undefined' && /^https?:$/i.test(window.location?.protocol || '')) {
    const proxyHost = `${window.location.origin}/api/v1/tts-model/`;
    try {
      const probe = await fetch(`${proxyHost}${MODEL_ID}/resolve/main/config.json`, {
        method: 'HEAD',
        cache: 'no-store'
      });
      if (probe.ok) return proxyHost;
    } catch {}
  }
  return 'https://huggingface.co/';
}

async function loadPipeline(onProgress) {
  if (ttsPipelineInstance) return ttsPipelineInstance;
  if (ttsPipelinePromise) return ttsPipelinePromise;

  const report = (payload) => {
    emitProgress(payload);
    if (typeof onProgress === 'function') onProgress(payload);
  };

  ttsPipelinePromise = (async () => {
    report({ status: 'loading_runtime', percent: 5, message: 'Đang nạp bộ máy AI giọng Việt (WASM)...' });
    const [transformers, remoteHost] = await Promise.all([
      import(/* @vite-ignore */ TRANSFORMERS_CDN),
      resolveBestRemoteHost()
    ]);

    if (transformers.env) {
      transformers.env.allowLocalModels = false;
      transformers.env.useBrowserCache = true;
      transformers.env.remoteHost = remoteHost;
      transformers.env.remotePathTemplate = '{model}/resolve/{revision}/';
    }

    report({ status: 'downloading', percent: 10, message: 'Đang tải AI giọng Việt MMS-TTS (36.6 MB, chỉ tải 1 lần)...' });
    const pipe = await transformers.pipeline('text-to-speech', MODEL_ID, {
      dtype: 'q8',
      progress_callback: (ev) => {
        if (!ev) return;
        if (ev.status === 'progress' && typeof ev.progress === 'number') {
          const pct = Math.max(10, Math.min(96, Math.round(ev.progress)));
          report({
            status: 'downloading',
            percent: pct,
            file: ev.file || '',
            message: `Đang tải AI giọng Việt (${pct}%) — chỉ tải 1 lần rồi dùng offline...`
          });
        } else if (ev.status === 'initiate') {
          report({
            status: 'downloading',
            percent: Math.max(lastProgress.percent, 10),
            message: 'Đang kết nối tải mô hình tiếng Việt...'
          });
        } else if (ev.status === 'done') {
          report({
            status: 'compiling',
            percent: Math.max(lastProgress.percent, 97),
            message: 'Đang khởi tạo mạng nơ-ron tiếng Việt...'
          });
        }
      }
    });

    ttsPipelineInstance = pipe;
    report({ status: 'ready', percent: 100, message: 'AI giọng Việt MMS-TTS sẵn sàng!' });
    return pipe;
  })().catch((err) => {
    ttsPipelinePromise = null;
    const msg = err?.message || 'Không thể tải mô hình AI giọng Việt';
    report({ status: 'error', percent: 0, message: msg });
    throw err;
  });

  return ttsPipelinePromise;
}

export async function preloadVietnameseLocalAi(onProgress) {
  await loadPipeline(onProgress);
  return getVietnameseLocalAiStatus();
}

export async function synthesizeVietnameseLocalWav(normalizedText, { onProgress, silentProgress = false } = {}) {
  const clean = sanitizeForMmsVie(normalizedText);
  if (!clean) throw new Error('Nội dung tiếng Việt rỗng.');

  const cached = wavCache.get(clean);
  if (cached) {
    wavCache.delete(clean);
    wavCache.set(clean, cached);
    return { ...cached, cached: true };
  }

  const pipe = await loadPipeline(onProgress);
  if (!silentProgress) {
    emitProgress({ status: 'synthesizing', percent: 100, message: 'Đang tổng hợp giọng đọc tiếng Việt...' });
  }
  const out = await pipe(clean);
  const rawSamples = out?.audio;
  const sampleRate = Number(out?.sampling_rate) || 16000;
  if (!rawSamples || !rawSamples.length) {
    throw new Error('Mô hình AI không trả về dữ liệu âm thanh.');
  }

  // Copy into a standalone normalized Float32Array for both WAV Blob and Web Audio fallback
  let peak = 0;
  for (let i = 0; i < rawSamples.length; i += 1) {
    const abs = Math.abs(rawSamples[i]);
    if (abs > peak) peak = abs;
  }
  const gain = peak > 0.001 ? Math.min(2.2, 0.9 / peak) : 1.0;
  const samples = new Float32Array(rawSamples.length);
  for (let i = 0; i < rawSamples.length; i += 1) {
    samples[i] = Math.max(-1, Math.min(1, rawSamples[i] * gain));
  }

  const blob = encodeFloat32ToWavBlob(samples, sampleRate);
  const blobUrl = URL.createObjectURL(blob);
  const durationSec = +(samples.length / sampleRate).toFixed(2);
  const entry = { blobUrl, samples, sampleRate, durationSec };

  if (wavCache.size >= MAX_WAV_CACHE) {
    const oldestKey = wavCache.keys().next().value;
    const oldest = wavCache.get(oldestKey);
    wavCache.delete(oldestKey);
    if (oldest?.blobUrl) {
      try { URL.revokeObjectURL(oldest.blobUrl); } catch {}
    }
  }
  wavCache.set(clean, entry);
  if (!silentProgress) {
    emitProgress({ status: 'ready', percent: 100, message: 'AI giọng Việt MMS-TTS sẵn sàng!' });
  }
  return { ...entry, cached: false };
}
