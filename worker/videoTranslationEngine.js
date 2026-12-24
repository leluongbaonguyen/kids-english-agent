/**
 * videoTranslationEngine.js
 * Shared Edge/Node Video Subtitle Extraction & Bilingual Translation Engine.
 * Works identically in Cloudflare Workers and Node Express (pure Web Fetch API, zero Node-only deps).
 *
 * Capabilities:
 * 1. Strict SSRF-safe YouTube ID parser (supports watch?v=, youtu.be, shorts, live, embed, m.youtube).
 * 2. Multi-strategy YouTube metadata + real caption extraction:
 *    - Strategy A: YouTube Innertube Android Player API (fast, returns title, author, description & signed captionTracks)
 *    - Strategy B: YouTube Watch HTML captionTracks fallback + oEmbed metadata fallback
 *    - Supports JSON3, Timedtext XML v3 (<p t="ms" d="ms"><s>...</s></p>), and XML v1 (<text start="" dur="">)
 *    - Smart sentence consolidation (merges short broken ASR cues into natural readable bilingual lines)
 *    - Description chapter & summary fallback when a video genuinely has zero closed captions
 * 3. Instant batched bilingual translation via Google Translate GTX (also yields Pinyin romanization for Chinese!)
 *    with automatic Cloudflare Workers AI fallback.
 */

const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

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
    .replace(/&#(\d+);/g, (_, dec) => {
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

/**
 * Parses YouTube JSON3, Timedtext XML v3 (<p t="..." d="...">), or XML v1 (<text start="..." dur="...">).
 * Consolidates tiny auto-caption snippets into natural readable lines (up to maxLines).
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
        if (!text) continue;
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
      if (!text) continue;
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
      if (!text) continue;
      const startSec = Math.max(0, Math.round(Number(sMatch[1]) * 10) / 10);
      const durSec = dMatch ? Math.max(0.5, Math.round(Number(dMatch[1]) * 10) / 10) : 3;
      rawCues.push({ startSec, endSec: startSec + durSec, text });
    }
  }

  if (rawCues.length === 0) return [];

  // Deduplicate immediate identical text lines and merge fragmented ASR micro-cues
  const merged = [];
  for (const cue of rawCues) {
    if (/^\[(?:music|applause|laughter|♪♪♪?)\]$/i.test(cue.text)) continue;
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
    endSec: Math.ceil(c.endSec),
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

  // Build clean study lines from title + non-URL summary sentences
  const fallback = [];
  if (title && title.trim()) {
    fallback.push({ startSec: 0, endSec: 8, text: title.trim() });
  }
  const cleanDescSentences = rawDesc
    .split('\n')
    .map((s) => s.replace(/https?:\/\/\S+/g, '').replace(/#\S+/g, '').trim())
    .filter((s) => s.length >= 16 && s.length <= 220 && !/^subscribe|follow|instagram|tiktok|facebook|twitter/i.test(s))
    .slice(0, 6);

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

async function fetchViaInnertube(ytId, timeoutMs = 6000) {
  const res = await fetch('https://www.youtube.com/youtubei/v1/player?prettyPrint=false', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14)'
    },
    body: JSON.stringify({
      videoId: ytId,
      context: {
        client: {
          clientName: 'ANDROID',
          clientVersion: '20.10.38',
          hl: 'en',
          gl: 'US',
          androidSdkVersion: 34
        }
      }
    }),
    signal: AbortSignal.timeout(timeoutMs)
  });
  if (!res.ok) return null;
  const data = await res.json();
  const details = data?.videoDetails || {};
  const tracks = normalizeTrackList(data?.captions?.playerCaptionsTracklistRenderer?.captionTracks);
  return {
    title: String(details.title || '').slice(0, 300),
    authorName: String(details.author || '').slice(0, 160),
    description: String(details.shortDescription || '').slice(0, 3500),
    lengthSeconds: Number(details.lengthSeconds) || 0,
    tracks
  };
}

async function fetchViaWatchHtml(ytId, timeoutMs = 6000) {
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
  const tracksMatch = html.match(/"captionTracks"\s*:\s*(\[\{[\s\S]*?\}\])\s*,\s*"audioTracks"/);
  let tracks = [];
  if (tracksMatch) {
    try {
      tracks = normalizeTrackList(JSON.parse(tracksMatch[1]));
    } catch {}
  }
  const titleMatch = html.match(/<title>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? decodeHtmlEntities(titleMatch[1]).replace(/\s*-\s*YouTube\s*$/i, '').trim() : '';
  return {
    title: title.slice(0, 300),
    authorName: '',
    description: '',
    lengthSeconds: 0,
    tracks
  };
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

  // Group into compact batches (~12 lines / <= 1,200 chars each)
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

  // Run up to 4 batches concurrently for fast edge latency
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
          // Line count shifted — fall back to individual clean translations for this small batch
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
          // Optional Workers AI fallback if Google Translate is unreachable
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
 * Full end-to-end YouTube video extractor + subtitle translator.
 * GUARANTEED to return playable metadata + translated lines (or chapter/title study lines if 0 captions).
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

  // Run Innertube + oEmbed concurrently so we get rich metadata + caption tracks in <1.5s
  const [innerRes, oembedRes] = await Promise.all([
    fetchViaInnertube(ytId, 6500).catch(() => null),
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
  if (tracks.length === 0) {
    const watchRes = await fetchViaWatchHtml(ytId, 5500).catch(() => null);
    if (watchRes) {
      if (!innerRes?.title && !oembedRes?.title && watchRes.title) meta.title = watchRes.title;
      if (Array.isArray(watchRes.tracks) && watchRes.tracks.length > 0) {
        tracks = watchRes.tracks;
      }
    }
  }

  // If BOTH Innertube and oEmbed confirm video doesn't exist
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

  const chosenTrack = pickBestCaptionTrack(tracks, sourceLang);
  if (chosenTrack) {
    activeTrack = {
      languageCode: chosenTrack.languageCode,
      name: chosenTrack.name,
      kind: chosenTrack.kind
    };
    try {
      const capRes = await fetch(chosenTrack.baseUrl, {
        headers: { 'User-Agent': 'com.google.android.youtube/20.10.38 (Linux; U; Android 14)' },
        signal: AbortSignal.timeout(6000)
      });
      if (capRes.ok) {
        const capBody = await capRes.text();
        extractedLines = parseYouTubeTimedText(capBody, { maxLines });
        if (extractedLines.length > 0) {
          captionSource = chosenTrack.kind === 'asr' ? 'youtube_asr' : 'youtube_manual';
        }
      }
    } catch {
      // Fallback to description/metadata lines below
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

  // Translate extracted lines AND video title into targetLang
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

  const captionsAvailable = captionSource === 'youtube_manual' || captionSource === 'youtube_asr';
  const captionsNote = captionsAvailable
    ? `✅ Đã trích xuất tự động ${translatedLines.length} dòng phụ đề (${activeTrack?.name || detectedLang.toUpperCase()}) và dịch song ngữ sang Tiếng Việt!`
    : captionSource === 'description_chapters'
    ? `ℹ️ Video YouTube này chưa bật phụ đề đóng (CC). Đã tự động tách & dịch ${translatedLines.length} phân đoạn từ mục lục video — bạn có thể bấm "🎙️ Nghe & Dịch Trực Tiếp" hoặc nạp file .SRT để lấy đủ lời thoại.`
    : 'ℹ️ Video YouTube này chưa có phụ đề đóng (CC). Đã tự động nạp trình phát, dịch tiêu đề & mô tả — hãy bấm "🎙️ Nghe & Dịch Trực Tiếp" khi phát video hoặc dán/nạp file .SRT/.VTT để dịch từng câu.';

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
      lines: translatedLines
    }
  };
}
