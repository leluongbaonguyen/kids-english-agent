/**
 * videoComposerService.js
 * Pure utilities & persistent storage for the Video-to-Text Study Composer
 * (English & Chinese bilingual study notebooks, SRT/VTT/YouTube transcript parsing,
 * interactive cloze masking, AI study-guide JSON parsing, and Word/MD/SRT/TXT export).
 *
 * Stored under `kids_video_study_docs_v1` so userStateVault automatically syncs
 * across all signed-in devices within ~1s. Raw binary files & blob: URLs are NEVER saved.
 */

export const VIDEO_DOCS_STORAGE_KEY = 'kids_video_study_docs_v1';
export const VIDEO_COMPOSER_HANDOFF_KEY = 'kids_video_composer_handoff_v1';
export const MAX_SAVED_VIDEO_DOCS = 60;
export const MAX_STORAGE_BYTES = 440 * 1024; // Safe headroom under userStateVault's 512 KB limit

export function extractYouTubeId(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/)([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/i
  );
  return match ? match[1] : '';
}

export function extractDirectMediaUrl(input) {
  if (!input || typeof input !== 'string') return '';
  const trimmed = input.trim();
  try {
    const u = new URL(trimmed);
    if (u.protocol !== 'https:') return '';
    const host = u.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.endsWith('.local') ||
      /^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return '';
    }
    if (/\.(mp4|webm|ogg|ogv|mov|m4v|mp3|wav|m4a)(?:$|\?)/i.test(u.pathname + u.search)) {
      return u.toString();
    }
    return '';
  } catch {
    return '';
  }
}

/**
 * Encodes a Float32Array mono PCM buffer into a compact 16-bit PCM WAV base64 string
 * for Cloudflare Workers AI Whisper transcription (zero external dependencies).
 */
export function encodePcmToWavBase64(channelData, sampleRate = 16000) {
  const len = channelData?.length || 0;
  const wavBytes = new ArrayBuffer(44 + len * 2);
  const view = new DataView(wavBytes);
  const writeStr = (offset, s) => {
    for (let i = 0; i < s.length; i += 1) view.setUint8(offset + i, s.charCodeAt(i));
  };
  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + len * 2, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, len * 2, true);
  let offset = 44;
  for (let i = 0; i < len; i += 1) {
    const s = Math.max(-1, Math.min(1, channelData[i]));
    view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
    offset += 2;
  }
  const u8 = new Uint8Array(wavBytes);
  let bin = '';
  const step = 0x8000;
  for (let i = 0; i < u8.length; i += step) {
    bin += String.fromCharCode(...u8.subarray(i, i + step));
  }
  return btoa(bin);
}

/**
 * Downsamples Float32 PCM from inputRate (e.g. 48kHz browser AudioContext) to 16kHz mono for Whisper.
 */
export function downsamplePcmTo16k(float32, inputRate = 48000) {
  if (!float32 || float32.length === 0) return new Float32Array(0);
  const targetRate = 16000;
  if (inputRate <= targetRate) return float32;
  const ratio = inputRate / targetRate;
  const newLength = Math.max(1, Math.round(float32.length / ratio));
  const out = new Float32Array(newLength);
  for (let i = 0; i < newLength; i += 1) {
    const start = Math.floor(i * ratio);
    const end = Math.min(float32.length, Math.floor((i + 1) * ratio));
    let sum = 0;
    let count = 0;
    for (let j = start; j < end; j += 1) {
      sum += float32[j];
      count += 1;
    }
    out[i] = count > 0 ? sum / count : float32[start] || 0;
  }
  return out;
}

/**
 * Splits a subtitle line into clickable word tokens while preserving whitespace and punctuation verbatim.
 */
export function tokenizeSubtitleLine(text, lang = 'en') {
  const raw = String(text || '');
  if (!raw) return [];
  const isZh = lang === 'zh' || /[\u4e00-\u9fff]/.test(raw);
  if (isZh) {
    const parts = raw.match(/[\u4e00-\u9fff]{1,2}|[A-Za-z0-9'-]+|[^\u4e00-\u9fffA-Za-z0-9'-]+/g) || [raw];
    return parts.map((val, idx) => ({
      id: idx,
      value: val,
      clickable: /[\u4e00-\u9fff]|[A-Za-z]{2,}/.test(val)
    }));
  }
  const parts = raw.match(/[A-Za-z][A-Za-z'-]*|[^A-Za-z]+/g) || [raw];
  return parts.map((val, idx) => ({
    id: idx,
    value: val,
    clickable: /^[A-Za-z][A-Za-z'-]*$/.test(val)
  }));
}

/**
 * Computes a fair 0–100% Shadowing Speech Match score between an expected subtitle and spoken text.
 */
export function scoreShadowingSpeech(expected, spoken, lang = 'en') {
  const aRaw = String(expected || '').trim();
  const bRaw = String(spoken || '').trim();
  if (!aRaw || !bRaw) return 0;
  const isZh = lang === 'zh' || /[\u4e00-\u9fff]/.test(aRaw);
  if (isZh) {
    const aChars = (aRaw.match(/[\u4e00-\u9fff]/g) || []);
    const bChars = (bRaw.match(/[\u4e00-\u9fff]/g) || []);
    if (aChars.length === 0) return 0;
    const pool = [...bChars];
    let hit = 0;
    for (const ch of aChars) {
      const idx = pool.indexOf(ch);
      if (idx >= 0) {
        hit += 1;
        pool.splice(idx, 1);
      }
    }
    return Math.min(100, Math.round((hit / aChars.length) * 100));
  }
  const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s']/g, ' ').split(/\s+/).filter(Boolean);
  const aWords = norm(aRaw);
  const bWords = norm(bRaw);
  if (aWords.length === 0) return 0;
  const pool = [...bWords];
  let hit = 0;
  for (const w of aWords) {
    const idx = pool.indexOf(w);
    if (idx >= 0) {
      hit += 1;
      pool.splice(idx, 1);
    }
  }
  return Math.min(100, Math.round((hit / aWords.length) * 100));
}

/**
 * Decodes a local video/audio File via Web Audio API and encodes compact 16kHz mono PCM WAV base64 chunks
 * for Cloudflare Workers AI Whisper transcription (15s chunks, up to 3 minutes, zero external ffmpeg).
 */
export async function extractWavChunksFromMediaFile(file, { maxDurationSec = 180, chunkSec = 15 } = {}) {
  if (typeof window === 'undefined' || !file) {
    throw new Error('Trình duyệt không hỗ trợ giải mã âm thanh.');
  }
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) throw new Error('Trình duyệt không hỗ trợ Web Audio API.');

  const arrayBuffer = await file.arrayBuffer();
  const ctx = new AudioCtx();
  let decoded;
  try {
    decoded = await ctx.decodeAudioData(arrayBuffer.slice(0));
  } finally {
    try { await ctx.close(); } catch {}
  }

  const targetRate = 16000;
  const totalSec = Math.min(decoded.duration || 0, maxDurationSec);
  if (totalSec <= 0.2) throw new Error('Tệp không có rãnh âm thanh hợp lệ.');

  const chunks = [];
  for (let start = 0; start < totalSec; start += chunkSec) {
    const dur = Math.min(chunkSec, totalSec - start);
    if (dur < 0.3) break;
    const sampleCount = Math.max(1, Math.floor(dur * targetRate));
    const offline = new OfflineAudioContext(1, sampleCount, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0, start, dur);
    const rendered = await offline.startRendering();
    const channelData = rendered.getChannelData(0);

    chunks.push({
      offsetSec: Math.floor(start),
      durationSec: Math.round(dur),
      audioBase64: encodePcmToWavBase64(channelData, targetRate)
    });
  }
  return { chunks, totalSec: Math.round(totalSec), truncated: decoded.duration > maxDurationSec };
}

export function formatTimestamp(seconds) {
  const safe = Math.max(0, Math.floor(Number(seconds) || 0));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  if (hrs > 0) {
    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatSrtTimestamp(seconds) {
  const safeMs = Math.max(0, Math.round((Number(seconds) || 0) * 1000));
  const hrs = Math.floor(safeMs / 3600000);
  const mins = Math.floor((safeMs % 3600000) / 60000);
  const secs = Math.floor((safeMs % 60000) / 1000);
  const ms = safeMs % 1000;
  return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')},${String(ms).padStart(3, '0')}`;
}

export function parseTimestamp(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.max(0, value);
  if (!value || typeof value !== 'string') return 0;
  const cleaned = value.trim().replace(/^[\[(]+|[\])]+$/g, '').replace(',', '.');
  const parts = cleaned.split(':').map((p) => Number(p));
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return 0;
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
  if (parts.length === 2) return parts[0] * 60 + parts[1];
  if (parts.length === 1) return parts[0];
  return 0;
}

function makeLineId(idx) {
  return `ln_${Date.now().toString(36)}_${idx}_${Math.random().toString(36).slice(2, 6)}`;
}

function stripSubtitleMarkup(text) {
  return String(text || '')
    .replace(/<[^>]+>/g, '')
    .replace(/\{\\an\d\}/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function createEmptyLine(startSec = 0, overrides = {}) {
  return {
    id: overrides.id || makeLineId(0),
    startSec: Math.max(0, Number(overrides.startSec ?? startSec) || 0),
    endSec: overrides.endSec != null ? Math.max(0, Number(overrides.endSec) || 0) : null,
    text: String(overrides.text || ''),
    phonetic: String(overrides.phonetic || ''),
    translation: String(overrides.translation || ''),
    note: String(overrides.note || ''),
  };
}

/**
 * Smartly parses SRT, WebVTT, YouTube copy-pasted transcript (timestamp line + text line),
 * inline timestamped notes (`[01:23] Hello`, `0:45 - 你好`), or plain text paragraphs.
 */
export function parseTranscriptText(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  const normalized = rawText.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return [];

  // 1. SRT / WebVTT cue detection
  const cueRegex = /^(\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?\s*-->\s*(\d{1,2}:)?\d{1,2}:\d{2}(?:[.,]\d{1,3})?/;
  const rawLines = normalized.split('\n');
  if (rawLines.some((l) => cueRegex.test(l.trim()))) {
    const parsed = [];
    let i = 0;
    while (i < rawLines.length) {
      const line = rawLines[i].trim();
      if (
        !line ||
        /^WEBVTT/i.test(line) ||
        /^KIND:/i.test(line) ||
        /^LANGUAGE:/i.test(line) ||
        /^NOTE\b/i.test(line) ||
        /^\d+$/.test(line)
      ) {
        if (/^NOTE\b/i.test(line)) {
          while (i < rawLines.length && rawLines[i].trim() !== '') i += 1;
        }
        i += 1;
        continue;
      }
      if (cueRegex.test(line)) {
        const [startRaw, endAndSettings] = line.split('-->');
        const endRaw = (endAndSettings || '').trim().split(/\s+/)[0];
        const startSec = parseTimestamp(startRaw);
        const endSec = parseTimestamp(endRaw);
        i += 1;
        const textParts = [];
        while (i < rawLines.length && rawLines[i].trim() !== '' && !cueRegex.test(rawLines[i].trim())) {
          textParts.push(rawLines[i].trim());
          i += 1;
        }
        const cleaned = stripSubtitleMarkup(textParts.join(' '));
        if (cleaned) {
          parsed.push(createEmptyLine(startSec, { id: makeLineId(parsed.length), endSec, text: cleaned }));
        }
      } else {
        i += 1;
      }
    }
    if (parsed.length > 0) return parsed;
  }

  // 2. YouTube copied transcript: standalone timestamp line followed by text line(s)
  const standaloneTsRegex = /^[\[(]?(\d{1,2}:)?\d{1,2}:\d{2}[\])]?$/;
  const nonEmpty = rawLines.map((l) => l.trim()).filter(Boolean);
  const standaloneTsCount = nonEmpty.filter((l) => standaloneTsRegex.test(l)).length;
  if (standaloneTsCount >= 2) {
    const parsed = [];
    let currentTs = 0;
    let buffer = [];
    let hasTs = false;
    const flush = () => {
      const joined = buffer.join(' ').trim();
      if (joined) {
        parsed.push(createEmptyLine(currentTs, { id: makeLineId(parsed.length), text: joined }));
      }
      buffer = [];
    };
    for (const line of nonEmpty) {
      if (standaloneTsRegex.test(line)) {
        if (hasTs || buffer.length > 0) flush();
        currentTs = parseTimestamp(line);
        hasTs = true;
      } else {
        buffer.push(line);
      }
    }
    flush();
    if (parsed.length > 0) return parsed;
  }

  // 3. Inline timestamps: `[01:23] text`, `(1:05) text`, `01:23 - text`, `1:23 text`
  const inlineTsRegex = /^[\[(]?((?:\d{1,2}:)?\d{1,2}:\d{2})[\])]?\s*[-–—|:]?\s+(.+)$/;
  const inlineMatches = nonEmpty.filter((l) => inlineTsRegex.test(l)).length;
  if (inlineMatches >= 1 && inlineMatches >= Math.ceil(nonEmpty.length * 0.4)) {
    const parsed = [];
    for (const line of nonEmpty) {
      const m = line.match(inlineTsRegex);
      if (m) {
        parsed.push(
          createEmptyLine(parseTimestamp(m[1]), {
            id: makeLineId(parsed.length),
            text: m[2].trim(),
          })
        );
      } else if (parsed.length > 0) {
        parsed[parsed.length - 1].text = `${parsed[parsed.length - 1].text} ${line}`.trim();
      } else {
        parsed.push(createEmptyLine(0, { id: makeLineId(0), text: line }));
      }
    }
    return parsed;
  }

  // 4. Plain text: preserve lines if multi-line; split long single paragraph into clean sentences
  let chunks = nonEmpty;
  if (nonEmpty.length === 1 && nonEmpty[0].length > 140) {
    chunks = nonEmpty[0]
      .split(/(?<=[.!?。！？])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (chunks.length === 1) {
      chunks = nonEmpty[0]
        .split(/(?<=[。！？])/)
        .map((s) => s.trim())
        .filter(Boolean);
    }
  }
  return chunks.map((chunk, idx) =>
    createEmptyLine(idx * 5, { id: makeLineId(idx), text: chunk })
  );
}

/**
 * Generates deterministic cloze (fill-in-the-blank) tokens for active recall practice.
 */
export function buildClozeTokens(text, lang = 'en', ratio = 0.28) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const safeRatio = Math.max(0.1, Math.min(0.65, Number(ratio) || 0.28));
  const isChinese = lang === 'zh' || /[\u4e00-\u9fff]/.test(raw);

  if (isChinese) {
    const chars = Array.from(raw);
    const hanziIndices = chars
      .map((ch, idx) => (/[\u4e00-\u9fff]/.test(ch) ? idx : -1))
      .filter((idx) => idx >= 0);
    const blankSet = new Set();
    if (hanziIndices.length >= 3) {
      const target = Math.max(1, Math.round(hanziIndices.length * safeRatio));
      const step = Math.max(2, Math.floor(hanziIndices.length / target));
      for (let i = 1; i < hanziIndices.length && blankSet.size < target; i += step) {
        blankSet.add(hanziIndices[i]);
      }
    }
    return chars.map((ch, idx) => ({
      index: idx,
      value: ch,
      isBlank: blankSet.has(idx),
    }));
  }

  const stopWords = new Set([
    'a', 'an', 'the', 'is', 'am', 'are', 'was', 'were', 'be', 'to', 'of', 'in',
    'on', 'at', 'for', 'and', 'or', 'but', 'it', 'i', 'you', 'he', 'she', 'we',
    'they', 'this', 'that', 'my', 'your', 'with', 'as', 'by', 'do', 'so', 'if',
  ]);
  const parts = raw.split(/(\s+)/);
  const candidateIndices = parts
    .map((part, idx) => {
      const core = part.replace(/^[^a-zA-Z0-9']+|[^a-zA-Z0-9']+$/g, '');
      if (core.length >= 4 && !stopWords.has(core.toLowerCase())) return idx;
      return -1;
    })
    .filter((idx) => idx >= 0);

  const blankSet = new Set();
  if (candidateIndices.length >= 1) {
    const target = Math.max(1, Math.round(candidateIndices.length * Math.min(0.8, safeRatio * 1.6)));
    const step = Math.max(1, Math.floor(candidateIndices.length / target));
    for (let i = 0; i < candidateIndices.length && blankSet.size < target; i += step) {
      blankSet.add(candidateIndices[i]);
    }
  }

  return parts.map((part, idx) => {
    if (!blankSet.has(idx)) {
      return { index: idx, value: part, isBlank: false };
    }
    const m = part.match(/^([^a-zA-Z0-9']*)([a-zA-Z0-9']+)([^a-zA-Z0-9']*)$/);
    if (!m) return { index: idx, value: part, isBlank: false };
    return {
      index: idx,
      value: m[2],
      prefix: m[1],
      suffix: m[3],
      isBlank: true,
    };
  });
}

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function createNewStudyDoc(overrides = {}) {
  const now = new Date().toISOString();
  return {
    id: overrides.id || `vdoc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    title: String(overrides.title || 'Bài Soạn Video Mới'),
    lang: overrides.lang || 'en', // 'en' | 'zh' | 'bilingual'
    sourceType: overrides.sourceType || 'youtube', // 'youtube' | 'local' | 'direct' | 'text'
    youtubeId: String(overrides.youtubeId || ''),
    directMediaUrl: String(overrides.directMediaUrl || ''),
    localFileName: String(overrides.localFileName || ''),
    channel: String(overrides.channel || ''),
    level: String(overrides.level || 'Tự học • A2–B2'),
    category: String(overrides.category || 'Soạn Thảo Video'),
    tags: Array.isArray(overrides.tags) ? overrides.tags : [],
    summary: String(overrides.summary || ''),
    objectives: Array.isArray(overrides.objectives) ? overrides.objectives : [],
    keyPoints: Array.isArray(overrides.keyPoints) ? overrides.keyPoints : [],
    lines: Array.isArray(overrides.lines) ? overrides.lines : [],
    vocabulary: Array.isArray(overrides.vocabulary) ? overrides.vocabulary : [],
    grammar: Array.isArray(overrides.grammar) ? overrides.grammar : [],
    quiz: Array.isArray(overrides.quiz) ? overrides.quiz : [],
    personalNotes: String(overrides.personalNotes || ''),
    createdAt: overrides.createdAt || now,
    updatedAt: overrides.updatedAt || now,
  };
}

export function createStudyDocFromLibraryVideo(video) {
  if (!video) return createNewStudyDoc();
  const lines = (video.practicePhrases || []).map((p, idx) =>
    createEmptyLine(idx * 15, {
      text: p.text || '',
      phonetic: p.phonetic || '',
      translation: p.meaning || '',
      note: 'Câu mẫu trích từ bài giảng',
    })
  );
  const vocabulary = (video.vocabulary || []).map((v) => ({
    word: v.word || '',
    phonetic: v.phonetic || '',
    pos: v.pos || '',
    meaning: v.meaning || '',
    example: v.example || '',
  }));
  const grammar = (video.grammarTips || []).map((g) => ({
    pattern: g.pattern || '',
    meaning: g.meaning || '',
    explanation: g.explanation || '',
    example: g.example || '',
  }));
  return createNewStudyDoc({
    title: video.title || 'Bài Học Video',
    lang: video.lang === 'zh' ? 'zh' : 'en',
    sourceType: 'youtube',
    youtubeId: video.youtubeId || '',
    channel: video.channel || '',
    level: video.level || 'Trung cấp',
    category: video.category || 'Học Viện Video',
    tags: [video.lang === 'zh' ? 'Tiếng Trung' : 'Tiếng Anh', video.category].filter(Boolean),
    summary: video.summary || '',
    objectives: [...(video.objectives || [])],
    keyPoints: [...(video.keyPoints || [])],
    lines,
    vocabulary,
    grammar,
    quiz: [],
  });
}

function sanitizeDocForStorage(doc) {
  const safe = createNewStudyDoc(doc);
  // Never store transient blob URLs or oversized strings
  delete safe.localBlobUrl;
  safe.youtubeId = extractYouTubeId(safe.youtubeId);
  safe.updatedAt = new Date().toISOString();
  safe.lines = (safe.lines || []).slice(0, 600).map((ln, idx) => ({
    id: ln.id || makeLineId(idx),
    startSec: Math.max(0, Number(ln.startSec) || 0),
    endSec: ln.endSec != null ? Math.max(0, Number(ln.endSec) || 0) : null,
    text: String(ln.text || '').slice(0, 1200),
    phonetic: String(ln.phonetic || '').slice(0, 1200),
    translation: String(ln.translation || '').slice(0, 1200),
    note: String(ln.note || '').slice(0, 800),
  }));
  safe.vocabulary = (safe.vocabulary || []).slice(0, 200).map((v) => ({
    word: String(v.word || '').slice(0, 180),
    phonetic: String(v.phonetic || '').slice(0, 220),
    pos: String(v.pos || '').slice(0, 60),
    meaning: String(v.meaning || '').slice(0, 400),
    example: String(v.example || '').slice(0, 500),
  }));
  safe.grammar = (safe.grammar || []).slice(0, 100).map((g) => ({
    pattern: String(g.pattern || '').slice(0, 240),
    meaning: String(g.meaning || '').slice(0, 300),
    explanation: String(g.explanation || '').slice(0, 800),
    example: String(g.example || '').slice(0, 500),
  }));
  safe.quiz = (safe.quiz || []).slice(0, 40).map((q) => ({
    question: String(q.question || '').slice(0, 400),
    options: Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => String(o || '').slice(0, 240)) : [],
    answerIndex: Math.max(0, Math.min(3, Number(q.answerIndex) || 0)),
    explanation: String(q.explanation || '').slice(0, 500),
  }));
  return safe;
}

export function getUtf8ByteLength(str) {
  try {
    return new TextEncoder().encode(String(str || '')).length;
  } catch {
    return String(str || '').length * 2;
  }
}

export function loadSavedVideoDocs() {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(VIDEO_DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveVideoDoc(doc) {
  const sanitized = sanitizeDocForStorage(doc);
  const existing = loadSavedVideoDocs().filter((d) => d.id !== sanitized.id);
  const next = [sanitized, ...existing].slice(0, MAX_SAVED_VIDEO_DOCS);
  let serialized = JSON.stringify(next);
  let trimmed = false;
  while (next.length > 1 && getUtf8ByteLength(serialized) > MAX_STORAGE_BYTES) {
    next.pop();
    serialized = JSON.stringify(next);
    trimmed = true;
  }
  if (getUtf8ByteLength(serialized) > MAX_STORAGE_BYTES) {
    return { ok: false, error: 'Bài soạn vượt quá giới hạn dung lượng đồng bộ đám mây (440 KB). Hãy tách thành 2 bài nhỏ hơn.' };
  }
  try {
    localStorage.setItem(VIDEO_DOCS_STORAGE_KEY, serialized);
  } catch (err) {
    return { ok: false, error: err?.message || 'Không thể lưu vào bộ nhớ trình duyệt.' };
  }
  return { ok: true, doc: sanitized, docs: next, trimmed, bytes: getUtf8ByteLength(serialized) };
}

export function deleteVideoDoc(docId) {
  const next = loadSavedVideoDocs().filter((d) => d.id !== docId);
  try {
    localStorage.setItem(VIDEO_DOCS_STORAGE_KEY, JSON.stringify(next));
  } catch {}
  return next;
}

export function duplicateVideoDoc(docId) {
  const source = loadSavedVideoDocs().find((d) => d.id === docId);
  if (!source) return { ok: false, error: 'Không tìm thấy bài soạn gốc.' };
  const copy = createNewStudyDoc({
    ...source,
    id: undefined,
    title: `${source.title} (Bản sao)`,
    createdAt: new Date().toISOString(),
  });
  return saveVideoDoc(copy);
}

export function setVideoComposerHandoff(video) {
  if (typeof localStorage === 'undefined' || !video) return;
  try {
    localStorage.setItem(VIDEO_COMPOSER_HANDOFF_KEY, JSON.stringify(video));
  } catch {}
}

export function consumeVideoComposerHandoff() {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(VIDEO_COMPOSER_HANDOFF_KEY);
    if (!raw) return null;
    localStorage.removeItem(VIDEO_COMPOSER_HANDOFF_KEY);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

/**
 * Resiliently extracts a JSON object returned by Workers AI (strips markdown fences / stray prose).
 */
export function parseAiStudyGuideJson(replyText) {
  if (!replyText || typeof replyText !== 'string') return null;
  const cleaned = replyText
    .replace(/<think>[\s\S]*?<\/think>/gi, '')
    .trim();

  const candidates = [];
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenceMatch && fenceMatch[1]) candidates.push(fenceMatch[1].trim());
  candidates.push(cleaned);

  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace >= 0 && lastBrace > firstBrace) {
    candidates.push(cleaned.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const obj = JSON.parse(candidate);
      if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
        return obj;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

export function buildStudyDocFilename(doc, ext) {
  const slug = String(doc?.title || 'bai-soan-video')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64) || 'bai-soan-video';
  return `${slug}.${ext}`;
}

export function exportStudyDocToMarkdown(doc) {
  const langLabel = doc.lang === 'zh' ? 'Tiếng Trung' : doc.lang === 'bilingual' ? 'Song ngữ Anh–Trung' : 'Tiếng Anh';
  const lines = [
    `# ${doc.title || 'Bài Soạn Video'}`,
    '',
    `- **Ngôn ngữ:** ${langLabel}`,
    doc.level ? `- **Trình độ:** ${doc.level}` : '',
    doc.channel ? `- **Kênh / Nguồn:** ${doc.channel}` : '',
    doc.youtubeId ? `- **Link YouTube:** https://www.youtube.com/watch?v=${doc.youtubeId}` : '',
    doc.localFileName ? `- **Tệp gốc:** ${doc.localFileName}` : '',
    `- **Cập nhật:** ${new Date(doc.updatedAt || Date.now()).toLocaleString('vi-VN')}`,
    '',
  ].filter((x) => x !== '');

  if (doc.summary) {
    lines.push('## 1. Tóm tắt bài học', '', doc.summary, '');
  }
  if (doc.objectives?.length) {
    lines.push('## 2. Mục tiêu học tập', '');
    doc.objectives.forEach((o) => lines.push(`- ${o}`));
    lines.push('');
  }
  if (doc.keyPoints?.length) {
    lines.push('## 3. Ý chính trọng tâm', '');
    doc.keyPoints.forEach((k) => lines.push(`- ${k}`));
    lines.push('');
  }
  if (doc.lines?.length) {
    lines.push('## 4. Bản chép song ngữ có mốc thời gian', '');
    doc.lines.forEach((ln) => {
      lines.push(`### [${formatTimestamp(ln.startSec)}] ${ln.text}`);
      if (ln.phonetic) lines.push(`- *Phiên âm:* \`${ln.phonetic}\``);
      if (ln.translation) lines.push(`- *Nghĩa:* ${ln.translation}`);
      if (ln.note) lines.push(`- *Ghi chú:* ${ln.note}`);
      lines.push('');
    });
  }
  if (doc.vocabulary?.length) {
    lines.push('## 5. Bảng từ vựng trọng tâm', '', '| Từ / Hán tự | Phiên âm | Từ loại / HV | Nghĩa tiếng Việt | Ví dụ |', '| --- | --- | --- | --- | --- |');
    doc.vocabulary.forEach((v) => {
      const esc = (s) => String(s || '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
      lines.push(`| **${esc(v.word)}** | ${esc(v.phonetic)} | ${esc(v.pos)} | ${esc(v.meaning)} | ${esc(v.example)} |`);
    });
    lines.push('');
  }
  if (doc.grammar?.length) {
    lines.push('## 6. Cấu trúc ngữ pháp & Cụm từ hay', '');
    doc.grammar.forEach((g, i) => {
      lines.push(`### ${i + 1}. ${g.pattern}${g.meaning ? ` — ${g.meaning}` : ''}`);
      if (g.explanation) lines.push(g.explanation);
      if (g.example) lines.push(`> Ví dụ: ${g.example}`);
      lines.push('');
    });
  }
  if (doc.quiz?.length) {
    lines.push('## 7. Câu hỏi ôn tập nhanh', '');
    doc.quiz.forEach((q, i) => {
      lines.push(`**Câu ${i + 1}:** ${q.question}`);
      (q.options || []).forEach((opt, oi) => {
        const letter = String.fromCharCode(65 + oi);
        const mark = oi === q.answerIndex ? ' ✅' : '';
        lines.push(`- ${letter}. ${opt}${mark}`);
      });
      if (q.explanation) lines.push(`  - *Giải thích:* ${q.explanation}`);
      lines.push('');
    });
  }
  if (doc.personalNotes) {
    lines.push('## 8. Ghi chú cá nhân', '', doc.personalNotes, '');
  }
  return lines.join('\n');
}

export function exportStudyDocToSrt(doc) {
  const items = doc?.lines || [];
  if (items.length === 0) return '';
  return items
    .map((ln, idx) => {
      const start = Math.max(0, Number(ln.startSec) || 0);
      const nextStart = items[idx + 1]?.startSec;
      const end =
        ln.endSec != null && Number(ln.endSec) > start
          ? Number(ln.endSec)
          : nextStart != null && Number(nextStart) > start
            ? Number(nextStart)
            : start + 4;
      const body = [ln.text, ln.phonetic, ln.translation].filter(Boolean).join('\n');
      return `${idx + 1}\n${formatSrtTimestamp(start)} --> ${formatSrtTimestamp(end)}\n${body}\n`;
    })
    .join('\n');
}

export function exportStudyDocToText(doc) {
  const out = [`${doc.title || 'Bài Soạn Video'}`, '='.repeat(48), ''];
  if (doc.youtubeId) out.push(`YouTube: https://www.youtube.com/watch?v=${doc.youtubeId}`);
  if (doc.channel) out.push(`Kênh: ${doc.channel}`);
  if (doc.level) out.push(`Trình độ: ${doc.level}`);
  out.push('');
  if (doc.summary) out.push('TÓM TẮT:', doc.summary, '');
  if (doc.lines?.length) {
    out.push('BẢN CHÉP CHI TIẾT:');
    doc.lines.forEach((ln) => {
      out.push(`[${formatTimestamp(ln.startSec)}] ${ln.text}`);
      if (ln.phonetic) out.push(`   Phiên âm: ${ln.phonetic}`);
      if (ln.translation) out.push(`   Nghĩa: ${ln.translation}`);
      if (ln.note) out.push(`   Ghi chú: ${ln.note}`);
    });
    out.push('');
  }
  if (doc.vocabulary?.length) {
    out.push('TỪ VỰNG TRỌNG TÂM:');
    doc.vocabulary.forEach((v, i) => {
      out.push(`${i + 1}. ${v.word} ${v.phonetic ? `(${v.phonetic})` : ''} - ${v.meaning}${v.example ? ` | VD: ${v.example}` : ''}`);
    });
    out.push('');
  }
  if (doc.personalNotes) out.push('GHI CHÚ CÁ NHÂN:', doc.personalNotes);
  return out.join('\n');
}

export function exportStudyDocToWordHtml(doc) {
  const langLabel = doc.lang === 'zh' ? 'Tiếng Trung' : doc.lang === 'bilingual' ? 'Song ngữ Anh–Trung' : 'Tiếng Anh';
  const rowsVocab = (doc.vocabulary || [])
    .map(
      (v) => `<tr>
        <td><b>${escapeHtml(v.word)}</b></td>
        <td>${escapeHtml(v.phonetic)}</td>
        <td>${escapeHtml(v.pos)}</td>
        <td>${escapeHtml(v.meaning)}</td>
        <td>${escapeHtml(v.example)}</td>
      </tr>`
    )
    .join('');

  const rowsLines = (doc.lines || [])
    .map(
      (ln) => `<div style="margin-bottom:10px;padding:8px 12px;border-left:4px solid #0284c7;background:#f8fafc;">
        <div style="font-size:11px;color:#0369a1;font-weight:bold;">[${escapeHtml(formatTimestamp(ln.startSec))}]</div>
        <div style="font-size:14px;font-weight:bold;color:#0f172a;">${escapeHtml(ln.text)}</div>
        ${ln.phonetic ? `<div style="font-size:12px;color:#0e7490;font-style:italic;">${escapeHtml(ln.phonetic)}</div>` : ''}
        ${ln.translation ? `<div style="font-size:13px;color:#334155;">→ ${escapeHtml(ln.translation)}</div>` : ''}
        ${ln.note ? `<div style="font-size:11px;color:#64748b;">Ghi chú: ${escapeHtml(ln.note)}</div>` : ''}
      </div>`
    )
    .join('');

  const grammarHtml = (doc.grammar || [])
    .map(
      (g, i) => `<div style="margin-bottom:8px;padding:8px 10px;border:1px solid #cbd5e1;border-radius:6px;">
        <div><b>${i + 1}. ${escapeHtml(g.pattern)}</b> ${g.meaning ? `— ${escapeHtml(g.meaning)}` : ''}</div>
        ${g.explanation ? `<div style="font-size:12px;color:#334155;">${escapeHtml(g.explanation)}</div>` : ''}
        ${g.example ? `<div style="font-size:12px;color:#0369a1;"><i>Ví dụ: ${escapeHtml(g.example)}</i></div>` : ''}
      </div>`
    )
    .join('');

  const quizHtml = (doc.quiz || [])
    .map(
      (q, i) => `<div style="margin-bottom:10px;">
        <div><b>Câu ${i + 1}:</b> ${escapeHtml(q.question)}</div>
        <ul>${(q.options || [])
          .map(
            (opt, oi) =>
              `<li>${String.fromCharCode(65 + oi)}. ${escapeHtml(opt)}${oi === q.answerIndex ? ' <b>(Đáp án đúng)</b>' : ''}</li>`
          )
          .join('')}</ul>
        ${q.explanation ? `<div style="font-size:11px;color:#475569;"><i>Giải thích: ${escapeHtml(q.explanation)}</i></div>` : ''}
      </div>`
    )
    .join('');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>${escapeHtml(doc.title || 'Bài Soạn Video')}</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; color: #0f172a; line-height: 1.5; padding: 24px; }
    h1 { color: #0c4a6e; border-bottom: 3px solid #0284c7; padding-bottom: 8px; }
    h2 { color: #1e3a8a; margin-top: 22px; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; font-size: 12px; }
    th, td { border: 1px solid #94a3b8; padding: 6px 8px; text-align: left; vertical-align: top; }
    th { background: #e0f2fe; color: #0c4a6e; }
    .meta { background: #f1f5f9; padding: 10px 14px; border-radius: 6px; font-size: 12px; margin-bottom: 16px; }
  </style>
</head>
<body>
  <h1>${escapeHtml(doc.title || 'Bài Soạn Video')}</h1>
  <div class="meta">
    <b>Ngôn ngữ:</b> ${escapeHtml(langLabel)} &nbsp;|&nbsp;
    <b>Trình độ:</b> ${escapeHtml(doc.level || 'Tự chọn')}
    ${doc.channel ? ` &nbsp;|&nbsp; <b>Kênh:</b> ${escapeHtml(doc.channel)}` : ''}
    ${doc.youtubeId ? `<br/><b>YouTube:</b> https://www.youtube.com/watch?v=${escapeHtml(doc.youtubeId)}` : ''}
    ${doc.localFileName ? `<br/><b>Tệp gốc:</b> ${escapeHtml(doc.localFileName)}` : ''}
  </div>
  ${doc.summary ? `<h2>1. Tóm tắt bài học</h2><p>${escapeHtml(doc.summary)}</p>` : ''}
  ${doc.objectives?.length ? `<h2>2. Mục tiêu học tập</h2><ul>${doc.objectives.map((o) => `<li>${escapeHtml(o)}</li>`).join('')}</ul>` : ''}
  ${doc.keyPoints?.length ? `<h2>3. Ý chính trọng tâm</h2><ul>${doc.keyPoints.map((k) => `<li>${escapeHtml(k)}</li>`).join('')}</ul>` : ''}
  ${rowsLines ? `<h2>4. Bản chép song ngữ có mốc thời gian</h2>${rowsLines}` : ''}
  ${rowsVocab ? `<h2>5. Bảng từ vựng trọng tâm</h2><table><thead><tr><th>Từ / Hán tự</th><th>Phiên âm</th><th>Từ loại / HV</th><th>Nghĩa tiếng Việt</th><th>Ví dụ</th></tr></thead><tbody>${rowsVocab}</tbody></table>` : ''}
  ${grammarHtml ? `<h2>6. Cấu trúc ngữ pháp & Cụm từ hay</h2>${grammarHtml}` : ''}
  ${quizHtml ? `<h2>7. Câu hỏi ôn tập nhanh</h2>${quizHtml}` : ''}
  ${doc.personalNotes ? `<h2>8. Ghi chú cá nhân</h2><p style="white-space:pre-wrap;">${escapeHtml(doc.personalNotes)}</p>` : ''}
</body>
</html>`;
}

export function triggerTextDownload(content, filename, mimeType = 'text/plain;charset=utf-8') {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const blob = new Blob(['\uFEFF', content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
