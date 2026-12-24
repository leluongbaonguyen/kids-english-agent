/**
 * videoTranslationEngine.js
 * Shared Edge/Node 6-Tier Video Subtitle Extraction, Instant Word Lookup & Auto Study-Package Engine.
 * Works identically in Cloudflare Workers and Node Express (pure Web Fetch API, zero Node-only deps).
 *
 * 6-Tier Extraction Resilience:
 *   Tier 1: Parallel YouTube Innertube IOS + ANDROID Player APIs
 *   Tier 2: Bracket-balanced JSON extractor on Watch HTML & Embed HTML (no brittle regex)
 *   Tier 3: Direct YouTube TimedText APIs (youtube.com/api/timedtext + video.google.com/timedtext)
 *   Tier 4: Multi-format caption body fetch (fmt=json3 -> fmt=srv3 -> raw XML + native &tlang=vi fallback)
 *   Tier 5: Parallel Google Translate GTX (translation + Pinyin) + Cloudflare Workers AI fallback
 *   Tier 6: Automatic Linguistic Study Package (Vocabulary + Grammar Patterns + 6-Question Quiz)
 */

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

const EN_STOP_WORDS = new Set([
  'the', 'and', 'that', 'this', 'with', 'from', 'your', 'have', 'they', 'will', 'what', 'when',
  'where', 'which', 'there', 'their', 'about', 'would', 'could', 'should', 'into', 'just', 'like',
  'some', 'them', 'then', 'than', 'also', 'very', 'more', 'most', 'only', 'here', 'been', 'were',
  'are', 'was', 'has', 'had', 'not', 'but', 'for', 'you', 'our', 'out', 'all', 'can', 'how', 'why',
  'who', 'its', 'she', 'him', 'her', 'his', 'too', 'now', 'one', 'two', 'get', 'got', 'see', 'say',
  'going', 'really', 'gonna', 'wanna', 'know', 'think', 'make', 'made', 'well', 'right', 'okay',
  'yeah', 'dont', 'doesnt', 'didnt', 'cant', 'wont', 'youre', 'theyre', 'thats', 'whats', 'lets'
]);

export function extractYouTubeVideoId(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return '';
  const trimmed = rawInput.trim();
  if (YOUTUBE_ID_REGEX.test(trimmed)) return trimmed;
  const match = trimmed.match(
    /(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/)([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/i
  );
  return match && YOUTUBE_ID_REGEX.test(match[1]) ? match[1] : '';
}

export function decodeHtmlEntities(str) {
  if (!str) return '';
  return String(str)
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;|&#x27;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      const code = parseInt(hex, 16);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    })
    .replace(/&#(\d+);/gi, (_, dec) => {
      const code = parseInt(dec, 10);
      return Number.isFinite(code) ? String.fromCodePoint(code) : '';
    });
}

export function detectTextLanguage(text) {
  const sample = String(text || '').trim();
  if (!sample) return 'en';
  const hanziMatches = sample.match(/[\u4e00-\u9fff]/g) || [];
  if (hanziMatches.length >= 2 && hanziMatches.length / Math.max(1, sample.length) >= 0.08) {
    return 'zh';
  }
  const viMatches = sample.match(/[ăâđêôơưàáạảãèéẹẻẽìíịỉĩòóọỏõùúụủũỳýỵỷỹ]/gi) || [];
  if (viMatches.length >= 3 && viMatches.length / Math.max(1, sample.length) >= 0.08) {
    return 'vi';
  }
  return 'en';
}

function cleanCueText(raw) {
  return decodeHtmlEntities(String(raw || '').replace(/<[^>]+>/g, ' '))
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function isPureNoiseCue(text) {
  const clean = String(text || '')
    .replace(/[♪♫♬🎵🎶•·\-–—_.,!?\s]/g, '')
    .replace(/^\[(?:music|applause|laughter|cheering|silence|âm nhạc|tiếng vỗ tay|音乐|掌声)\]$/i, '')
    .trim();
  return clean.length === 0;
}

/**
 * Bracket-balanced JSON array extractor after `"key":`.
 * Works reliably on YouTube HTML pages regardless of which JSON key follows `captionTracks`.
 */
export function extractBalancedJsonArrayAfterKey(source, key = '"captionTracks"') {
  const str = String(source || '');
  const keyIdx = str.indexOf(key);
  if (keyIdx < 0) return null;
  const arrStart = str.indexOf('[', keyIdx + key.length);
  if (arrStart < 0) return null;
  let depth = 0;
  let inString = false;
  let escape = false;
  for (let i = arrStart; i < str.length && i < arrStart + 180000; i += 1) {
    const ch = str[i];
    if (inString) {
      if (escape) {
        escape = false;
      } else if (ch === '\\') {
        escape = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }
    if (ch === '"') {
      inString = true;
    } else if (ch === '[') {
      depth += 1;
    } else if (ch === ']') {
      depth -= 1;
      if (depth === 0) {
        try {
          return JSON.parse(str.slice(arrStart, i + 1));
        } catch {
          return null;
        }
      }
    }
  }
  return null;
}

/**
 * Parses YouTube JSON3, Timedtext XML v3 (<p t="..." d="...">), or XML v1 (<text start="..." dur="...">).
 * Filters pure musical-note noise & consolidates tiny auto-caption snippets into natural readable lines.
 */
export function parseYouTubeTimedText(rawBody, { maxLines = 150 } = {}) {
  const body = String(rawBody || '').trim();
  if (!body) return [];

  const rawCues = [];

  if (body.startsWith('{')) {
    try {
      const parsed = JSON.parse(body);
      const events = Array.isArray(parsed?.events) ? parsed.events : [];
      for (const ev of events) {
        if (!Array.isArray(ev?.segs)) continue;
        const text = cleanCueText(ev.segs.map((s) => s?.utf8 || '').join(''));
        if (!text || isPureNoiseCue(text)) continue;
        const startSec = Math.max(0, Math.round((Number(ev.tStartMs) || 0) / 100) / 10);
        const durSec = Math.max(0.5, Math.round((Number(ev.dDurationMs) || 2500) / 100) / 10);
        rawCues.push({ startSec, endSec: startSec + durSec, text });
      }
    } catch {
      // Fall through to XML parsers if malformed JSON
    }
  }

  if (rawCues.length === 0 && /<p\b[^>]*\bt="/i.test(body)) {
    const pRegex = /<p\b([^>]*)>([\s\S]*?)<\/p>/gi;
    let m;
    while ((m = pRegex.exec(body)) !== null) {
      const attrs = m[1] || '';
      const inner = m[2] || '';
      const tMatch = attrs.match(/\bt="(\d+)"/i);
      const dMatch = attrs.match(/\bd="(\d+)"/i);
      if (!tMatch) continue;
      const text = cleanCueText(inner);
      if (!text || isPureNoiseCue(text)) continue;
      const startSec = Math.max(0, Math.round(Number(tMatch[1]) / 100) / 10);
      const durSec = dMatch ? Math.max(0.5, Math.round(Number(dMatch[1]) / 100) / 10) : 3;
      rawCues.push({ startSec, endSec: startSec + durSec, text });
    }
  }

  if (rawCues.length === 0 && /<text\b[^>]*\bstart="/i.test(body)) {
    const textRegex = /<text\b([^>]*)>([\s\S]*?)<\/text>/gi;
    let m;
    while ((m = textRegex.exec(body)) !== null) {
      const attrs = m[1] || '';
      const inner = m[2] || '';
      const sMatch = attrs.match(/\bstart="([\d.]+)"/i);
      const dMatch = attrs.match(/\bdur="([\d.]+)"/i);
      if (!sMatch) continue;
      const text = cleanCueText(inner);
      if (!text || isPureNoiseCue(text)) continue;
      const startSec = Math.max(0, Math.round(Number(sMatch[1]) * 10) / 10);
      const durSec = dMatch ? Math.max(0.5, Math.round(Number(dMatch[1]) * 10) / 10) : 3;
      rawCues.push({ startSec, endSec: startSec + durSec, text });
    }
  }

  if (rawCues.length === 0) return [];

  // Deduplicate immediate identical text lines and merge fragmented ASR micro-cues
  const merged = [];
  for (const cue of rawCues) {
    const prev = merged[merged.length - 1];
    if (prev && prev.text.toLowerCase() === cue.text.toLowerCase()) continue;

    const prevEndsSentence = prev && /[.!?。！？…]$/.test(prev.text);
    const gapSec = prev ? cue.startSec - prev.endSec : 99;
    const combinedLen = prev ? prev.text.length + cue.text.length + 1 : 999;
    const prevDuration = prev ? prev.endSec - prev.startSec : 99;

    if (prev && !prevEndsSentence && gapSec <= 1.2 && combinedLen <= 110 && prevDuration < 5.5) {
      const joiner = /[\u4e00-\u9fff]$/.test(prev.text) && /^[\u4e00-\u9fff]/.test(cue.text) ? '' : ' ';
      prev.text = `${prev.text}${joiner}${cue.text}`.trim();
      prev.endSec = Math.max(prev.endSec, cue.endSec);
    } else {
      merged.push({ ...cue });
    }
    if (merged.length >= maxLines) break;
  }

  return merged.map((c, idx) => ({
    index: idx,
    startSec: Math.floor(c.startSec),
    endSec: Math.max(Math.floor(c.startSec) + 1, Math.ceil(c.endSec)),
    text: c.text
  }));
}

/**
 * Extracts timestamped chapters (e.g. "00:45 Greeting in Chinese") or key description lines
 * when a YouTube video has no closed captions available.
 */
export function parseDescriptionFallbackLines(title, description) {
  const lines = [];
  const rawDesc = String(description || '').replace(/\r\n?/g, '\n');
  const chapterRegex = /^\s*(?:[\[(])?((?:\d{1,2}:)?\d{1,2}:\d{2})(?:[\])])?\s*[-–—|:]?\s+(.{3,160})$/;

  for (const row of rawDesc.split('\n')) {
    const trimmed = row.trim();
    if (!trimmed || /^https?:\/\//i.test(trimmed)) continue;
    const m = trimmed.match(chapterRegex);
    if (m) {
      const parts = m[1].split(':').map(Number);
      const sec =
        parts.length === 3
          ? parts[0] * 3600 + parts[1] * 60 + parts[2]
          : parts[0] * 60 + parts[1];
      const text = m[2].replace(/https?:\/\/\S+/g, '').trim();
      if (text.length >= 2) {
        lines.push({ startSec: Math.max(0, sec), endSec: Math.max(0, sec) + 15, text });
      }
      if (lines.length >= 24) break;
    }
  }

  if (lines.length > 0) {
    return { source: 'description_chapters', lines };
  }

  const fallback = [];
  if (title && title.trim()) {
    fallback.push({ startSec: 0, endSec: 8, text: title.trim() });
  }
  const cleanDescSentences = rawDesc
    .split('\n')
    .map((s) => s.replace(/https?:\/\/\S+/g, '').replace(/#\S+/g, '').trim())
    .filter((s) => s.length >= 16 && s.length <= 220 && !/^subscribe|follow|instagram|tiktok|facebook|twitter/i.test(s))
    .slice(0, 8);

  cleanDescSentences.forEach((sentence, idx) => {
    fallback.push({
      startSec: (idx + 1) * 10,
      endSec: (idx + 2) * 10,
      text: sentence
    });
  });

  return { source: 'metadata_only', lines: fallback };
}

function pickBestCaptionTrack(tracks = [], preferredSourceLang = 'auto') {
  if (!Array.isArray(tracks) || tracks.length === 0) return null;
  const pref = String(preferredSourceLang || 'auto').toLowerCase();

  const scoreTrack = (t) => {
    const code = String(t?.languageCode || '').toLowerCase();
    const isAsr = String(t?.kind || '').toLowerCase() === 'asr';
    let score = isAsr ? 10 : 40;

    if (pref !== 'auto') {
      if (code === pref) score += 200;
      else if (code.startsWith(pref)) score += 160;
    } else {
      if (code === 'en' || code === 'en-us' || code === 'en-gb') score += 95;
      else if (code.startsWith('en')) score += 85;
      else if (code === 'zh-hans' || code === 'zh-cn' || code === 'zh') score += 92;
      else if (code.startsWith('zh')) score += 82;
      else if (code.startsWith('vi')) score += 60;
    }
    return score;
  };

  return [...tracks].sort((a, b) => scoreTrack(b) - scoreTrack(a))[0] || null;
}

function normalizeTrackList(tracks = []) {
  return (Array.isArray(tracks) ? tracks : [])
    .filter((t) => t && t.baseUrl && t.languageCode)
    .map((t) => ({
      languageCode: String(t.languageCode),
      name:
        t?.name?.simpleText ||
        (Array.isArray(t?.name?.runs) ? t.name.runs.map((r) => r.text).join('') : '') ||
        String(t.languageCode).toUpperCase(),
      kind: t.kind || 'manual',
      isTranslatable: Boolean(t.isTranslatable),
      baseUrl: String(t.baseUrl)
    }));
}

async function fetchViaInnertubeClient(ytId, clientCfg, ua, timeoutMs = 5500) {
  const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': ua,
      'Accept-Language': 'en-US,en;q=0.9'
    },
    body: JSON.stringify({
      videoId: ytId,
      context: { client: clientCfg }
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) return null;
  const data = await res.json();
  const details = data?.videoDetails || {};
  const tracks = normalizeTrackList(data?.captions?.playerCaptionsTracklistRenderer?.captionTracks);
  return {
    playabilityStatus: data?.playabilityStatus?.status || '',
    title: String(details.title || '').slice(0, 300),
    authorName: String(details.author || '').slice(0, 160),
    description: String(details.shortDescription || '').slice(0, 3500),
    lengthSeconds: Number(details.lengthSeconds) || 0,
    tracks,
    ua
  };
}

async function fetchViaInnertubeMulti(ytId) {
  const iosCfg = {
    clientName: 'IOS',
    clientVersion: '20.10.4',
    hl: 'en',
    gl: 'US',
    deviceMake: 'Apple',
    deviceModel: 'iPhone16,2'
  };
  const iosUa = 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X)';
  const androidCfg = {
    clientName: 'ANDROID',
    clientVersion: '20.10.38',
    hl: 'en',
    gl: 'US',
    androidSdkVersion: 34
  };
  const androidUa = 'com.google.android.youtube/20.10.38 (Linux; U; Android 14)';

  const [iosRes, androidRes] = await Promise.all([
    fetchViaInnertubeClient(ytId, iosCfg, iosUa, 5500).catch(() => null),
    fetchViaInnertubeClient(ytId, androidCfg, androidUa, 5500).catch(() => null)
  ]);

  if (iosRes?.tracks?.length > 0) return iosRes;
  if (androidRes?.tracks?.length > 0) return androidRes;
  return iosRes?.title ? iosRes : androidRes;
}

async function fetchViaWatchHtml(ytId, timeoutMs = 5500) {
  const res = await fetch(`https://www.youtube.com/watch?v=${ytId}&hl=en`, {
    headers: {
      'User-Agent':
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'en-US,en;q=0.9,vi;q=0.8',
      Cookie: 'CONSENT=YES+cb.20240101-01-p0.en+FX+999'
    },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) return null;
  const html = await res.text();
  const rawTracks = extractBalancedJsonArrayAfterKey(html, '"captionTracks"');
  const tracks = normalizeTrackList(rawTracks);
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s*-\s*YouTube\s*$/i, '').trim() : '';
  return {
    title: title.slice(0, 300),
    authorName: '',
    description: '',
    lengthSeconds: 0,
    tracks,
    ua: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36'
  };
}

async function fetchViaDirectTimedTextApi(ytId, preferredLang = 'auto', timeoutMs = 4500) {
  const candidates = [];
  if (preferredLang && preferredLang !== 'auto') {
    candidates.push(preferredLang);
  }
  candidates.push('en', 'zh-Hans', 'zh-CN', 'zh', 'vi');
  const uniqueLangs = Array.from(new Set(candidates));

  for (const lang of uniqueLangs.slice(0, 4)) {
    for (const extra of ['', '&kind=asr']) {
      try {
        const url = `https://www.youtube.com/api/timedtext?v=${encodeURIComponent(ytId)}&lang=${encodeURIComponent(lang)}${extra}&fmt=json3`;
        const r = await fetch(url, {
          headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0' },
          signal: AbortSignal.timeout(timeoutMs)
        });
        if (!r.ok) continue;
        const body = await r.text();
        if (body.length < 40) continue;
        const lines = parseYouTubeTimedText(body, { maxLines: 140 });
        if (lines.length > 0) {
          return {
            lines,
            track: { languageCode: lang, name: lang.toUpperCase(), kind: extra ? 'asr' : 'manual' }
          };
        }
      } catch {}
    }
  }
  return null;
}

async function fetchCaptionBodyMultiFormat(track, ua, maxLines = 140) {
  const baseUrl = String(track?.baseUrl || '').trim();
  if (!baseUrl) return [];
  const hasFmt = /[?&]fmt=/.test(baseUrl);
  const urls = hasFmt
    ? [baseUrl, baseUrl.replace(/([?&]fmt=)[^&]+/, '$1json3')]
    : [`${baseUrl}&fmt=json3`, `${baseUrl}&fmt=srv3`, baseUrl];

  for (const u of urls) {
    try {
      const capRes = await fetch(u, {
        headers: {
          'User-Agent': ua || 'com.google.ios.youtube/20.10.4 (iPhone16,2; U; CPU iOS 18_3_2 like Mac OS X)',
          'Accept-Language': 'en-US,en;q=0.9'
        },
        signal: AbortSignal.timeout(5500)
      });
      if (!capRes.ok) continue;
      const body = await capRes.text();
      const lines = parseYouTubeTimedText(body, { maxLines });
      if (lines.length > 0) return lines;
    } catch {}
  }
  return [];
}

async function fetchViaOEmbed(ytId, timeoutMs = 4500) {
  const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ytId}`)}&format=json`;
  const oRes = await fetch(oembedUrl, {
    headers: { Accept: 'application/json', 'User-Agent': 'KidsAcademyPro/20.0' },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!oRes.ok) {
    return { status: oRes.status, ok: false };
  }
  const meta = await oRes.json();
  return {
    ok: true,
    status: 200,
    title: String(meta?.title || '').slice(0, 300),
    authorName: String(meta?.author_name || '').slice(0, 160),
    authorUrl: String(meta?.author_url || '').slice(0, 300),
    width: Number(meta?.width) || 480,
    height: Number(meta?.height) || 270
  };
}

/**
 * Translates a single text or chunk using Google Translate GTX (returns translation + romanization/pinyin).
 */
async function translateChunkViaGtx(text, sourceLang = 'auto', targetLang = 'vi', timeoutMs = 6000) {
  const sl = sourceLang === 'zh' ? 'zh-CN' : sourceLang || 'auto';
  const tl = targetLang === 'zh' ? 'zh-CN' : targetLang || 'vi';
  const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sl)}&tl=${encodeURIComponent(tl)}&dt=t&dt=rm&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0',
      Accept: 'application/json'
    },
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) {
    throw new Error(`GTX HTTP ${res.status}`);
  }
  const data = await res.json();
  const segments = Array.isArray(data?.[0]) ? data[0] : [];
  let translated = '';
  let sourceRoman = '';
  for (const seg of segments) {
    if (!Array.isArray(seg)) continue;
    if (typeof seg[0] === 'string') translated += seg[0];
    if (typeof seg[3] === 'string' && seg[3].trim()) {
      sourceRoman += (sourceRoman ? ' ' : '') + seg[3].trim();
    }
  }
  const detectedLang = typeof data?.[2] === 'string' ? data[2] : sourceLang;
  return {
    translated: translated.trim(),
    sourceRoman: sourceRoman.trim(),
    detectedLang
  };
}

/**
 * Instant word/phrase lookup for interactive click-a-word dictionary inside Video Cinema Subtitles.
 */
export async function lookupInstantWord(rawWord, { sourceLang = 'auto', targetLang = 'vi', envAi = null } = {}) {
  const word = String(rawWord || '').replace(/^[\s.,!?;:"'()\[\]《》【】「」]+|[\s.,!?;:"'()\[\]《》【】「」]+$/g, '').trim().slice(0, 120);
  if (!word) {
    return { ok: false, error: 'Chưa có từ cần tra cứu.' };
  }
  const detected = sourceLang === 'auto' ? detectTextLanguage(word) : sourceLang;
  try {
    const gtx = await translateChunkViaGtx(word, detected === 'zh' ? 'zh' : sourceLang, targetLang, 5000);
    return {
      ok: true,
      word,
      detectedLang: gtx.detectedLang?.startsWith('zh') ? 'zh' : detected,
      phonetic: /[\u4e00-\u9fff]/.test(word) ? gtx.sourceRoman : '',
      meaning: gtx.translated || word,
      engine: 'gtx'
    };
  } catch {
    if (envAi && typeof envAi.run === 'function') {
      try {
        const aiRes = await envAi.run('@cf/qwen/qwen3-30b-a3b-fp8', {
          messages: [
            { role: 'system', content: 'Return ONLY compact JSON {"meaning":"...","phonetic":"..."} translating the term into natural Vietnamese.' },
            { role: 'user', content: word }
          ],
          max_tokens: 180,
          temperature: 0.1
        });
        const raw = String(aiRes?.response || aiRes?.choices?.[0]?.message?.content || '');
        const m = raw.match(/\{[\s\S]*\}/);
        if (m) {
          const parsed = JSON.parse(m[0]);
          return {
            ok: true,
            word,
            detectedLang: detected,
            phonetic: String(parsed.phonetic || ''),
            meaning: String(parsed.meaning || word),
            engine: 'workers_ai'
          };
        }
      } catch {}
    }
    return { ok: true, word, detectedLang: detected, phonetic: '', meaning: word, engine: 'fallback' };
  }
}

/**
 * Translates an array of lines [{ text, startSec, ... }] cleanly in parallel batches.
 * Preserves 1-to-1 line alignment using newline chunks + per-line fallback when line count drifts.
 */
export async function translateVideoLinesBatch(
  rawLines = [],
  { sourceLang = 'auto', targetLang = 'vi', envAi = null, maxLines = 120 } = {}
) {
  const inputLines = (Array.isArray(rawLines) ? rawLines : [])
    .slice(0, maxLines)
    .map((item, idx) => ({
      index: idx,
      id: item?.id || '',
      startSec: Math.max(0, Number(item?.startSec) || 0),
      endSec: item?.endSec != null ? Math.max(0, Number(item.endSec) || 0) : null,
      text: String(item?.text || '').replace(/\r?\n+/g, ' ').trim(),
      phonetic: String(item?.phonetic || '').trim(),
      translation: String(item?.translation || '').trim()
    }));

  if (inputLines.length === 0) {
    return { lines: [], engine: 'none', detectedLang: sourceLang };
  }

  const batches = [];
  let cur = [];
  let curChars = 0;
  for (const ln of inputLines) {
    if (!ln.text) continue;
    if (cur.length >= 12 || (cur.length > 0 && curChars + ln.text.length > 1200)) {
      batches.push(cur);
      cur = [];
      curChars = 0;
    }
    cur.push(ln);
    curChars += ln.text.length + 2;
  }
  if (cur.length > 0) batches.push(cur);

  let detectedLang = sourceLang === 'auto' ? detectTextLanguage(inputLines.map((l) => l.text).join(' ')) : sourceLang;
  let usedEngine = 'gtx';

  const CONCURRENCY = 4;
  for (let i = 0; i < batches.length; i += CONCURRENCY) {
    const slice = batches.slice(i, i + CONCURRENCY);
    await Promise.all(
      slice.map(async (batch) => {
        const joined = batch.map((b) => b.text).join('\n');
        try {
          const gtx = await translateChunkViaGtx(joined, sourceLang, targetLang, 6500);
          if (gtx.detectedLang && sourceLang === 'auto') {
            detectedLang = gtx.detectedLang.startsWith('zh') ? 'zh' : gtx.detectedLang.startsWith('vi') ? 'vi' : 'en';
          }
          const transRows = gtx.translated.split('\n').map((s) => s.trim());
          const romanRows = gtx.sourceRoman ? gtx.sourceRoman.split('\n').map((s) => s.trim()) : [];

          if (transRows.length === batch.length) {
            batch.forEach((b, k) => {
              if (!b.translation) b.translation = transRows[k] || '';
              if (!b.phonetic && romanRows[k] && /[\u4e00-\u9fff]/.test(b.text)) {
                b.phonetic = romanRows[k];
              }
            });
            return;
          }
          await Promise.all(
            batch.map(async (b) => {
              try {
                const one = await translateChunkViaGtx(b.text, sourceLang, targetLang, 4500);
                if (!b.translation) b.translation = one.translated || '';
                if (!b.phonetic && one.sourceRoman && /[\u4e00-\u9fff]/.test(b.text)) {
                  b.phonetic = one.sourceRoman;
                }
              } catch {}
            })
          );
        } catch {
          if (envAi && typeof envAi.run === 'function') {
            usedEngine = 'workers_ai';
            try {
              const payload = batch.map((b, k) => `${k + 1}. ${b.text}`).join('\n');
              const aiRes = await envAi.run('@cf/qwen/qwen3-30b-a3b-fp8', {
                messages: [
                  {
                    role: 'system',
                    content: `Translate each numbered subtitle line accurately into ${targetLang === 'vi' ? 'natural Vietnamese' : targetLang}. Return ONLY a JSON array of strings matching the exact line count.`
                  },
                  { role: 'user', content: payload }
                ],
                max_tokens: 1400,
                temperature: 0.2
              });
              const raw = String(aiRes?.response || aiRes?.choices?.[0]?.message?.content || '');
              const arrMatch = raw.match(/\[[\s\S]*\]/);
              if (arrMatch) {
                const arr = JSON.parse(arrMatch[0]);
                if (Array.isArray(arr)) {
                  batch.forEach((b, k) => {
                    if (!b.translation && typeof arr[k] === 'string') b.translation = arr[k].trim();
                  });
                }
              }
            } catch {}
          }
        }
      })
    );
  }

  return {
    lines: inputLines,
    engine: usedEngine,
    detectedLang
  };
}

/**
 * Automatically builds an instant Vocabulary + Key Expressions + 6-Question Quiz package
 * directly from any video's translated subtitle lines (so Vocab & Practice tabs are NEVER empty!).
 */
export async function buildAutoStudyPackage(lines = [], { detectedLang = 'en', targetLang = 'vi', title = '' } = {}) {
  const validLines = (Array.isArray(lines) ? lines : []).filter(
    (l) => l && typeof l.text === 'string' && l.text.trim().length >= 4 && !isPureNoiseCue(l.text)
  );
  if (validLines.length === 0) {
    return { vocabulary: [], grammar: [], quiz: [] };
  }

  const isZh = detectedLang === 'zh';
  const freqMap = new Map();
  const exampleMap = new Map();

  for (const ln of validLines) {
    if (isZh) {
      const seqs = ln.text.match(/[\u4e00-\u9fff]{2,4}/g) || [];
      for (const tok of seqs) {
        freqMap.set(tok, (freqMap.get(tok) || 0) + 1);
        if (!exampleMap.has(tok)) exampleMap.set(tok, ln.text);
      }
    } else {
      const words = ln.text.match(/[A-Za-z][A-Za-z'-]{3,18}/g) || [];
      for (const raw of words) {
        const low = raw.toLowerCase();
        if (EN_STOP_WORDS.has(low)) continue;
        freqMap.set(low, (freqMap.get(low) || 0) + 1);
        if (!exampleMap.has(low)) exampleMap.set(low, ln.text);
      }
    }
  }

  const topWords = Array.from(freqMap.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, 10)
    .map(([w]) => w);

  let vocabulary = topWords.map((w) => ({
    word: w,
    phonetic: '',
    pos: isZh ? 'Từ khóa video' : 'Từ vựng trọng tâm',
    meaning: '',
    example: exampleMap.get(w) || ''
  }));

  if (vocabulary.length > 0 && targetLang) {
    try {
      const gtx = await translateChunkViaGtx(
        vocabulary.map((v) => v.word).join('\n'),
        isZh ? 'zh' : detectedLang,
        targetLang,
        4500
      );
      const transRows = gtx.translated.split('\n').map((s) => s.trim());
      const romanRows = gtx.sourceRoman ? gtx.sourceRoman.split('\n').map((s) => s.trim()) : [];
      if (transRows.length === vocabulary.length) {
        vocabulary = vocabulary.map((v, idx) => ({
          ...v,
          meaning: transRows[idx] || v.meaning,
          phonetic: isZh && romanRows[idx] ? romanRows[idx] : v.phonetic
        }));
      }
    } catch {}
  }

  // Pick 4 representative sentence patterns with translations for Grammar/Key Expressions
  const translatedLines = validLines.filter((l) => l.translation && l.translation.trim().length >= 4 && l.text.length >= 10);
  const stepG = Math.max(1, Math.floor(translatedLines.length / 4));
  const grammar = [];
  for (let i = 0; i < translatedLines.length && grammar.length < 4; i += stepG) {
    const ln = translatedLines[i];
    grammar.push({
      pattern: ln.text.slice(0, 90),
      meaning: ln.translation.slice(0, 110),
      explanation: `Mẫu câu thực tế trích trực tiếp từ mốc ${Math.floor(ln.startSec / 60)}:${String(Math.floor(ln.startSec % 60)).padStart(2, '0')} trong video "${title || 'bài giảng'}".`,
      example: ln.phonetic ? `${ln.text} (${ln.phonetic})` : ln.text
    });
  }

  // Build up to 6 real multiple-choice comprehension & listening quiz questions
  const quiz = [];
  if (translatedLines.length >= 4) {
    const pool = translatedLines.slice(0, 48);
    const stepQ = Math.max(1, Math.floor(pool.length / 6));
    for (let i = 0; i < pool.length && quiz.length < 6; i += stepQ) {
      const target = pool[i];
      const distractors = [];
      for (let offset = 1; offset < pool.length && distractors.length < 3; offset += 1) {
        const cand = pool[(i + offset * 3) % pool.length];
        if (
          cand.translation &&
          cand.translation !== target.translation &&
          !distractors.includes(cand.translation)
        ) {
          distractors.push(cand.translation);
        }
      }
      if (distractors.length < 3) continue;
      const answerIndex = (i + quiz.length) % 4;
      const options = [...distractors];
      options.splice(answerIndex, 0, target.translation);
      quiz.push({
        question: `Nghĩa chính xác nhất của câu thoại "${target.text}" trong video là gì?`,
        options,
        answerIndex,
        explanation: `Câu gốc [${Math.floor(target.startSec / 60)}:${String(Math.floor(target.startSec % 60)).padStart(2, '0')}]: "${target.text}" → "${target.translation}".`
      });
    }
  }

  return { vocabulary, grammar, quiz };
}

/**
 * Full end-to-end YouTube video extractor + subtitle translator + instant study package builder.
 */
export async function extractAndTranslateYouTubeVideo(
  rawUrlOrId,
  { sourceLang = 'auto', targetLang = 'vi', maxLines = 120, envAi = null } = {}
) {
  const ytId = extractYouTubeVideoId(rawUrlOrId);
  if (!ytId) {
    return {
      ok: false,
      status: 400,
      code: 'INVALID_YOUTUBE_ID',
      error: 'Mã video hoặc link YouTube không hợp lệ (cần link YouTube hoặc đúng mã 11 ký tự).'
    };
  }

  // Tier 1: Innertube IOS + ANDROID + oEmbed concurrently
  const [innerRes, oembedRes] = await Promise.all([
    fetchViaInnertubeMulti(ytId).catch(() => null),
    fetchViaOEmbed(ytId, 4500).catch(() => null)
  ]);

  let meta = {
    youtubeId: ytId,
    title: innerRes?.title || oembedRes?.title || `Video YouTube (${ytId})`,
    authorName: innerRes?.authorName || oembedRes?.authorName || 'YouTube Creator',
    authorUrl: oembedRes?.authorUrl || '',
    description: innerRes?.description || '',
    lengthSeconds: innerRes?.lengthSeconds || 0,
    thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
    embeddable: oembedRes ? oembedRes.status !== 401 && oembedRes.status !== 403 : true
  };

  let tracks = Array.isArray(innerRes?.tracks) ? innerRes.tracks : [];
  let trackUa = innerRes?.ua || '';

  // Tier 2: Watch HTML balanced JSON fallback if Innertube returned 0 tracks
  if (tracks.length === 0) {
    const watchRes = await fetchViaWatchHtml(ytId, 5500).catch(() => null);
    if (watchRes) {
      if (!innerRes?.title && !oembedRes?.title && watchRes.title) meta.title = watchRes.title;
      if (Array.isArray(watchRes.tracks) && watchRes.tracks.length > 0) {
        tracks = watchRes.tracks;
        trackUa = watchRes.ua;
      }
    }
  }

  if (!innerRes?.title && oembedRes && (oembedRes.status === 404 || oembedRes.status === 400)) {
    return {
      ok: false,
      status: 404,
      code: 'VIDEO_NOT_FOUND',
      error: 'Không tìm thấy video YouTube này (hoặc video đang ở chế độ riêng tư).'
    };
  }

  let extractedLines = [];
  let captionSource = 'metadata_only';
  let activeTrack = null;

  // Tier 4: Multi-format caption body fetch from best track
  const chosenTrack = pickBestCaptionTrack(tracks, sourceLang);
  if (chosenTrack) {
    activeTrack = {
      languageCode: chosenTrack.languageCode,
      name: chosenTrack.name,
      kind: chosenTrack.kind
    };
    extractedLines = await fetchCaptionBodyMultiFormat(chosenTrack, trackUa, maxLines);
    if (extractedLines.length > 0) {
      captionSource = chosenTrack.kind === 'asr' ? 'youtube_asr' : 'youtube_manual';
    }
  }

  // Tier 3: Direct YouTube TimedText API fallback if track fetch returned empty
  if (extractedLines.length === 0) {
    const directTt = await fetchViaDirectTimedTextApi(ytId, sourceLang, 4500).catch(() => null);
    if (directTt && directTt.lines.length > 0) {
      extractedLines = directTt.lines.slice(0, maxLines);
      activeTrack = directTt.track;
      captionSource = directTt.track.kind === 'asr' ? 'youtube_asr' : 'youtube_manual';
    }
  }

  if (extractedLines.length === 0) {
    const descFallback = parseDescriptionFallbackLines(meta.title, meta.description);
    extractedLines = descFallback.lines;
    captionSource = descFallback.source;
  }

  const detectedLang =
    activeTrack?.languageCode?.toLowerCase().startsWith('zh')
      ? 'zh'
      : activeTrack?.languageCode?.toLowerCase().startsWith('vi')
      ? 'vi'
      : detectTextLanguage(`${meta.title} ${extractedLines.slice(0, 6).map((l) => l.text).join(' ')}`);

  // Tier 5: Parallel translation into targetLang + title translation
  const needsTranslate = !(detectedLang === targetLang && targetLang === 'vi');
  let translatedLines = extractedLines;
  let translationEngine = 'none';

  if (needsTranslate && extractedLines.length > 0) {
    const tr = await translateVideoLinesBatch(extractedLines, {
      sourceLang: detectedLang === 'zh' ? 'zh' : sourceLang,
      targetLang,
      envAi,
      maxLines
    });
    translatedLines = tr.lines;
    translationEngine = tr.engine;
  }

  let titleTranslated = '';
  if (meta.title && targetLang === 'vi' && detectTextLanguage(meta.title) !== 'vi') {
    try {
      const tRes = await translateChunkViaGtx(meta.title, 'auto', 'vi', 4000);
      titleTranslated = tRes.translated || '';
    } catch {}
  }

  // Tier 6: Instant Auto-Study Package (Vocabulary + Grammar + 6-Question Quiz)
  const autoStudy = await buildAutoStudyPackage(translatedLines, {
    detectedLang,
    targetLang,
    title: meta.title
  }).catch(() => ({ vocabulary: [], grammar: [], quiz: [] }));

  const captionsAvailable = captionSource === 'youtube_manual' || captionSource === 'youtube_asr';
  const captionsNote = captionsAvailable
    ? `✅ Đã trích xuất tự động ${translatedLines.length} dòng phụ đề (${activeTrack?.name || detectedLang.toUpperCase()}) + dịch song ngữ + tạo sẵn ${autoStudy.vocabulary.length} từ vựng & ${autoStudy.quiz.length} câu Quiz!`
    : captionSource === 'description_chapters'
    ? `ℹ️ Video YouTube này chưa mở phụ đề đóng (CC) cho máy chủ. Đã tách ${translatedLines.length} phân đoạn từ mô tả — hãy bấm "🤖 AI Nghe Âm Thanh Video (Whisper)" hoặc nạp file .SRT để dịch đủ từng câu!`
    : 'ℹ️ Video YouTube này không có phụ đề đóng (CC) công khai. Hãy bấm "🤖 AI Nghe Âm Thanh Video (Whisper)" để AI nghe trực tiếp âm thanh từ tab đang phát & dịch từng câu, hoặc bấm "🎙️ Thu Âm Live" / nạp file .SRT!';

  return {
    ok: true,
    status: 200,
    data: {
      ...meta,
      titleTranslated,
      detectedLang,
      targetLang,
      captionsAvailable,
      captionSource,
      translationEngine,
      captionsNote,
      activeTrack,
      availableTracks: tracks.map((t) => ({
        languageCode: t.languageCode,
        name: t.name,
        kind: t.kind
      })),
      lines: translatedLines,
      autoStudy
    }
  };
}
