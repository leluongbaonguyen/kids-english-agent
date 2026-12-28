/**
 * examAudioStudio.js — Official Exam-Hall Audio Studio Controller (HSK 1–9 + IELTS + TOEIC + VSTEP)
 *
 * Root-cause guarantees:
 * 1. Accepts EITHER a raw string OR a question object `q` cleanly — permanently eliminates the
 *    `[object Object]` speech bug in HSK Exam Suite!
 * 2. Splits BOTH newline-delimited AND single-line multi-speaker dialogue transcripts
 *    (`男：... 女：... 问：...`, `A：... B：...`, `Woman: ... Man: ... Examiner: ...`) so
 *    speaker labels are never spoken aloud and voices genuinely alternate.
 * 3. Strips exam artifacts (`★`, blanks `______`, `( xuéxiào )`, Vietnamese prompt hints) before TTS.
 * 4. Synthesizes crisp official exam-hall WebAudio bell chimes (`ding`, `section`, `timer_warn`)
 *    with zero external MP3 dependencies and zero errors on suspended contexts.
 * 5. Integrates 1-click Auto-Heal (`resetAudioSubsystemsAndHeal`) whenever audio stalls or after
 *    Bluetooth/headset changes.
 */

import {
  speakChineseWord,
  speakChineseDialogue,
  speakEnglishInstant,
  speakEnglishDialogue,
  stopSpeaking,
  resetAudioSubsystemsAndHeal,
  unlockAudioOutputForGesture
} from './nativeSpeechEngine.js';

const stopAudioHooks = new Set();

export function registerExamAudioStopHook(fn) {
  if (typeof fn !== 'function') return () => {};
  stopAudioHooks.add(fn);
  return () => stopAudioHooks.delete(fn);
}

let cueAudioCtx = null;

function getCueAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!cueAudioCtx || cueAudioCtx.state === 'closed') {
    try {
      cueAudioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (cueAudioCtx.state === 'suspended') {
    cueAudioCtx.resume().catch(() => {});
  }
  return cueAudioCtx;
}

/**
 * Official exam-hall WebAudio cue chimes (zero network requests, zero broken MP3 links).
 * @param {'ding' | 'section' | 'timer_warn' | 'record_start' | 'record_stop'} type
 */
export async function playExamBellCue(type = 'ding') {
  const ctx = getCueAudioCtx();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + 0.01;
    const playTone = (freq, startOffset, duration, gainPeak = 0.14, wave = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + startOffset);
      gain.gain.setValueAtTime(0.0001, now + startOffset);
      gain.gain.exponentialRampToValueAtTime(gainPeak, now + startOffset + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + startOffset + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + startOffset);
      osc.stop(now + startOffset + duration + 0.02);
    };

    if (type === 'section') {
      // Classic 2-note exam section chime (G5 -> C6)
      playTone(784, 0, 0.24, 0.13, 'sine');
      playTone(1568, 0, 0.18, 0.04, 'triangle');
      playTone(1046.5, 0.18, 0.34, 0.14, 'sine');
      playTone(2093, 0.18, 0.22, 0.04, 'triangle');
      await new Promise((r) => setTimeout(r, 420));
    } else if (type === 'timer_warn') {
      playTone(880, 0, 0.14, 0.12, 'triangle');
      playTone(880, 0.2, 0.14, 0.12, 'triangle');
      await new Promise((r) => setTimeout(r, 320));
    } else if (type === 'record_start') {
      playTone(660, 0, 0.11, 0.1, 'sine');
      playTone(990, 0.09, 0.15, 0.11, 'sine');
      await new Promise((r) => setTimeout(r, 200));
    } else if (type === 'record_stop') {
      playTone(880, 0, 0.1, 0.09, 'sine');
      playTone(587, 0.08, 0.14, 0.09, 'sine');
      await new Promise((r) => setTimeout(r, 180));
    } else {
      // Classic CTI HSK / IELTS single bell ding (A5 + soft harmonic overtone)
      playTone(880, 0, 0.3, 0.13, 'sine');
      playTone(1760, 0, 0.2, 0.035, 'sine');
      await new Promise((r) => setTimeout(r, 270));
    }
  } catch {
    // Never block exam playback if WebAudio is restricted
  }
}

/**
 * Safely extract speech text whether passed a raw string OR a question object `q`.
 */
export function extractAudioSourceText(input, lang = 'zh') {
  if (!input) return '';
  if (typeof input === 'string') return input.trim();
  if (typeof input === 'object') {
    if (Array.isArray(input.audioTurns) && input.audioTurns.length > 0) {
      return input.audioTurns
        .map((t) => `${t.speaker ? `${t.speaker}: ` : ''}${t.text || t.zh || ''}`)
        .filter(Boolean)
        .join('\n');
    }
    const candidates = lang === 'en'
      ? [input.audioScript, input.audioText, input.transcript, input.promptEn, input.prompt]
      : [input.audioText, input.transcriptZh, input.promptZh, input.passageZh];
    for (const c of candidates) {
      if (typeof c === 'string' && c.trim()) return c.trim();
    }
  }
  return '';
}

/**
 * Clean Chinese exam text so TTS never reads blanks, Pinyin placeholders, `★` markers,
 * or Vietnamese helper instructions aloud.
 */
export function sanitizeChineseExamText(rawText = '') {
  let s = String(rawText || '').trim();
  if (!s) return '';

  // Remove Vietnamese instruction prefixes (e.g. "Câu hỏi: ", "Nghe câu số 4...")
  if (!/[\u4E00-\u9FFF]/.test(s)) return '';
  s = s.replace(/^(?:Câu hỏi|Đoạn văn|Đề bài|Ví dụ ngữ cảnh|Nghe câu[^:：]*)[：:]\s*/i, '');

  // Replace Pinyin/blank placeholders like （ xuéxiào ）, (   ), ______ with a brief natural pause
  s = s.replace(/[（(]\s*[a-zA-Zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s’'-]{1,28}\s*[）)]/g, '，');
  s = s.replace(/[（(]\s*[　\s]*[）)]/g, '，');
  s = s.replace(/[_＿]{2,}/g, '，');

  // If a legacy True/False prompt packs both passage & "★ Statement", speak both clearly with a separator
  s = s.replace(/\s*★\s*/g, '\n问：请判断，');

  // Clean stray markdown/bullets
  s = s.replace(/[*`#]/g, '').replace(/[ \t]{2,}/g, ' ').trim();
  return s;
}

const ZH_SPEAKER_INLINE_RE = /(?:^|[\n\r]|(?<=[。！？?!…\s]))\s*(男|女|问|甲|乙|A|B|主持人|专家|教授|老师|学生|医生|病人|服务员|店员|顾客|经理|员工|爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|小王|小李|小明|小美|张老师|王先生)\s*[：:]/g;

/**
 * Parse BOTH newline-separated AND inline multi-turn Chinese scripts into structured turns.
 */
export function parseChineseExamAudioTurns(rawInput = '') {
  const rawText = extractAudioSourceText(rawInput, 'zh');
  const cleaned = sanitizeChineseExamText(rawText);
  if (!cleaned) return [];

  // Normalize inline speaker tags ("男：... 女：... 问：...") onto separate lines first
  const normalized = cleaned.replace(ZH_SPEAKER_INLINE_RE, (match, speaker) => `\n${speaker}：`).trim();
  const lines = normalized.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

  const turns = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const m = line.match(/^([^：:]{1,8})[：:](.+)$/);
    if (m) {
      const speakerRaw = m[1].trim();
      const body = m[2].trim();
      if (!body || !/[\u4E00-\u9FFF]/.test(body)) continue;

      const isQuestion = /^(问|考官|旁白)$/.test(speakerRaw);
      const isFemale = /^(女|乙|B|主持人|妈妈|姐姐|妹妹|小美|服务员|店员)$/.test(speakerRaw) || /女|主持|小美|小敏|小芳|小雪|小丽/.test(speakerRaw);
      const isMale = !isFemale && (/^(男|甲|A|专家|教授|医生|爸爸|哥哥|弟弟|经理|小王|小李|小明|张老师|王先生)$/.test(speakerRaw) || /男|先生|教授|专家|经理/.test(speakerRaw));

      const labelVi = isQuestion
        ? 'Giám khảo hỏi'
        : speakerRaw === '男' || speakerRaw === 'A' || speakerRaw === '甲'
        ? 'Giọng Nam (Bắc Kinh)'
        : speakerRaw === '女' || speakerRaw === 'B' || speakerRaw === '乙'
        ? 'Giọng Nữ (Bắc Kinh)'
        : speakerRaw;

      turns.push({
        speaker: speakerRaw,
        speakerLabel: labelVi,
        zh: isQuestion && !/^请问/.test(body) && !/^请判断/.test(body) ? `请问，${body}` : body,
        gender: isQuestion ? 'female' : isMale ? 'male' : 'female',
        zhPersona: isQuestion ? 'xiaoxiao' : isMale ? 'yunxi' : 'xiaoxiao',
        zhRegion: 'zh-CN'
      });
    } else if (/[\u4E00-\u9FFF]/.test(line)) {
      turns.push({
        speaker: lines.length > 1 ? (i % 2 === 0 ? '女' : '男') : '播音员',
        speakerLabel: lines.length > 1 ? (i % 2 === 0 ? 'Giọng Nữ (Bắc Kinh)' : 'Giọng Nam (Bắc Kinh)') : 'Phát thanh viên CTI',
        zh: line,
        gender: i % 2 === 0 ? 'female' : 'male',
        zhPersona: i % 2 === 0 ? 'xiaoxiao' : 'yunxi',
        zhRegion: 'zh-CN'
      });
    }
  }
  return turns;
}

const EN_SPEAKER_INLINE_RE = /(?:^|[\n\r]|(?<=[.!?]\s))\s*(Woman|Man|Female|Male|Examiner|Lecturer|Professor|Host|Announcer|Receptionist|Student|Student A|Student B|Tutor|Interviewer|Interviewee|Manager|Colleague|Customer|Agent|Doctor|Guide|Speaker A|Speaker B|Narrator)\s*:/gi;

/**
 * Parse English listening scripts (IELTS / TOEIC / VSTEP) into multi-accent male/female turns.
 */
export function parseEnglishExamAudioTurns(rawInput = '', defaultAccent = 'UK') {
  if (rawInput && typeof rawInput === 'object' && Array.isArray(rawInput.audioTurns) && rawInput.audioTurns.length > 0) {
    return rawInput.audioTurns.map((t, i) => ({
      speaker: t.speaker || (t.gender === 'male' ? 'Man' : 'Woman'),
      speakerLabel: t.speakerLabel || `${t.speaker || (t.gender === 'male' ? 'Nam' : 'Nữ')} (${t.accent || defaultAccent})`,
      text: String(t.text || '').trim(),
      gender: t.gender === 'male' || t.gender === 'female' ? t.gender : i % 2 === 1 ? 'male' : 'female',
      accent: ['US', 'UK', 'AU', 'IE'].includes(t.accent) ? t.accent : defaultAccent
    })).filter((t) => t.text);
  }

  const rawText = extractAudioSourceText(rawInput, 'en');
  if (!rawText) return [];

  const normalized = rawText
    .replace(/_{2,}/g, ', blank, ')
    .replace(EN_SPEAKER_INLINE_RE, (m, sp) => `\n${sp}:`)
    .trim();

  const lines = normalized.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const accentCycle = defaultAccent === 'US' ? ['US', 'UK', 'AU', 'US'] : ['UK', 'AU', 'US', 'UK'];
  const speakerAccentMap = new Map();
  let accentIdx = 0;

  const turns = [];
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    const m = line.match(/^([A-Za-z][A-Za-z0-9\s.-]{0,18}):\s*(.+)$/);
    if (m) {
      const sp = m[1].trim();
      const body = m[2].trim();
      if (!body) continue;
      const lowerSp = sp.toLowerCase();
      const isMale = /\b(man|male|professor|manager|doctor|student b|speaker b|tutor|host)\b/.test(lowerSp) && !/\b(woman|female|receptionist)\b/.test(lowerSp);
      if (!speakerAccentMap.has(lowerSp)) {
        speakerAccentMap.set(lowerSp, accentCycle[accentIdx % accentCycle.length]);
        accentIdx += 1;
      }
      const acc = speakerAccentMap.get(lowerSp);
      turns.push({
        speaker: sp,
        speakerLabel: `${sp} (${acc})`,
        text: body,
        gender: isMale ? 'male' : 'female',
        accent: acc
      });
    } else {
      turns.push({
        speaker: 'Narrator',
        speakerLabel: `Giọng bản ngữ (${defaultAccent})`,
        text: line,
        gender: i % 2 === 0 ? 'female' : 'male',
        accent: defaultAccent
      });
    }
  }
  return turns;
}

/**
 * Play official exam audio (HSK Chinese or IELTS/TOEIC/VSTEP English) with chime,
 * speaker turns, progress callbacks, and automatic fallback.
 */
export async function playExamStudioAudio({
  lang = 'zh',
  input = '',
  slow = false,
  rate = null,
  accent = 'UK',
  withChime = true,
  introAnnouncement = '',
  onStateChange,
  onTurnChange
} = {}) {
  stopSpeaking();
  unlockAudioOutputForGesture();

  const isEn = String(lang).toLowerCase().startsWith('en');
  const turns = isEn
    ? parseEnglishExamAudioTurns(input, accent)
    : parseChineseExamAudioTurns(input);

  if (turns.length === 0) {
    onStateChange?.('error', 'Không tìm thấy nội dung âm thanh hợp lệ cho câu hỏi này.');
    return false;
  }

  try {
    if (withChime) {
      onStateChange?.('chime', 'Chuông hiệu phòng thi...');
      await playExamBellCue('ding');
    }

    onStateChange?.('playing', '');
    const effectiveRate = Number.isFinite(Number(rate))
      ? Number(rate)
      : slow
      ? (isEn ? 0.78 : 0.72)
      : 1.0;

    if (isEn) {
      const fullTurns = introAnnouncement
        ? [{ speaker: 'Examiner', speakerLabel: `Examiner (${accent})`, text: introAnnouncement, gender: 'female', accent }, ...turns]
        : turns;
      if (fullTurns.length > 1) {
        const ok = await speakEnglishDialogue(fullTurns, {
          accent,
          slow,
          rate: effectiveRate,
          turnDelayMs: 420,
          onTurnChange: (idx) => onTurnChange?.(introAnnouncement ? idx - 1 : idx, fullTurns[idx] || null),
          onEnd: () => {
            onTurnChange?.(-1, null);
            onStateChange?.('idle', '');
          }
        });
        return ok;
      }
      onTurnChange?.(0, fullTurns[0]);
      await speakEnglishInstant(fullTurns[0].text, {
        accent: fullTurns[0].accent || accent,
        gender: fullTurns[0].gender || 'female',
        slow,
        rate: effectiveRate,
        onEnd: () => {
          onTurnChange?.(-1, null);
          onStateChange?.('idle', '');
        }
      });
      return true;
    }

    // Chinese HSK 1–9 Studio Audio
    const fullZhTurns = introAnnouncement
      ? [{ speaker: '考官', speakerLabel: 'Giám khảo CTI', zh: introAnnouncement, gender: 'female', zhPersona: 'xiaoxiao', zhRegion: 'zh-CN' }, ...turns]
      : turns;

    if (fullZhTurns.length > 1) {
      const ok = await speakChineseDialogue(fullZhTurns, {
        slow,
        zhRate: effectiveRate,
        turnDelayMs: 380,
        onTurnChange: (idx) => onTurnChange?.(introAnnouncement ? idx - 1 : idx, fullZhTurns[idx] || null),
        onEnd: () => {
          onTurnChange?.(-1, null);
          onStateChange?.('idle', '');
        }
      });
      return ok;
    }

    onTurnChange?.(0, fullZhTurns[0]);
    await speakChineseWord(fullZhTurns[0].zh, '', {
      slow,
      zhRate: effectiveRate,
      zhMode: 'natural',
      onEnd: () => {
        onTurnChange?.(-1, null);
        onStateChange?.('idle', '');
      }
    });
    return true;
  } catch (err) {
    console.warn('[ExamAudioStudio] Playback failed:', err);
    onTurnChange?.(-1, null);
    onStateChange?.('error', 'Âm thanh gặp sự cố tạm thời — bấm "Tự Sửa Âm Thanh" để khôi phục ngay.');
    return false;
  }
}

export async function healAndReplayExamAudio(params = {}) {
  try {
    await resetAudioSubsystemsAndHeal({ reason: 'exam_audio_manual_heal', autoReplay: false });
  } catch {}
  return playExamStudioAudio({ ...params, withChime: false });
}

export function stopExamStudioAudio() {
  stopAudioHooks.forEach((fn) => {
    try { fn(); } catch {}
  });
  stopSpeaking();
}

/**
 * Split a long monologue or passage text cleanly into focused sentence-level chunks
 * so segment-by-segment playback stops at each logical exam focus point.
 */
function splitLongFocusText(text = '', isEn = false) {
  const s = String(text || '').trim();
  if (!s) return [];
  const maxLen = isEn ? 135 : 42;
  if (s.length <= maxLen) return [s];

  const regex = isEn ? /[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g : /[^。！？?!]+[。！？?!]?/g;
  const sentences = (s.match(regex) || [s]).map((x) => x.trim()).filter(Boolean);
  if (sentences.length <= 1) return [s];

  const chunks = [];
  let buf = '';
  for (const sent of sentences) {
    if (!buf) {
      buf = sent;
    } else if ((buf.length + sent.length + 1) <= maxLen * 1.15) {
      buf = isEn ? `${buf} ${sent}` : `${buf}${sent}`;
    } else {
      chunks.push(buf);
      buf = sent;
    }
  }
  if (buf) chunks.push(buf);
  return chunks.length > 0 ? chunks : [s];
}

/**
 * Build ordered, focus-scoped playback segments for ANY HSK or English exam audio item.
 * Each segment corresponds to ONE logical part (Examiner intro, speaker turn, idea chunk, or final question)
 * so learners can listen strictly to that focus point, STOP automatically, then continue to the next part!
 */
export function buildExamFocusSegments({
  lang = 'zh',
  input = '',
  accent = 'UK',
  introAnnouncement = ''
} = {}) {
  const isEn = String(lang).toLowerCase().startsWith('en');
  const rawTurns = isEn
    ? parseEnglishExamAudioTurns(input, accent)
    : parseChineseExamAudioTurns(input);

  const segments = [];

  if (introAnnouncement && String(introAnnouncement).trim()) {
    segments.push({
      segIdx: 0,
      kind: 'intro',
      shortLabel: 'Mở đầu',
      focusTitle: isEn ? 'Examiner Direction' : 'Chỉ dẫn giám khảo CTI',
      speakerLabel: isEn ? `Examiner (${accent})` : 'Giám khảo CTI',
      turn: isEn
        ? { speaker: 'Examiner', speakerLabel: `Examiner (${accent})`, text: String(introAnnouncement).trim(), gender: 'female', accent }
        : { speaker: '考官', speakerLabel: 'Giám khảo CTI', zh: String(introAnnouncement).trim(), gender: 'female', zhPersona: 'xiaoxiao', zhRegion: 'zh-CN' },
      text: String(introAnnouncement).trim()
    });
  }

  rawTurns.forEach((turn, tIdx) => {
    const body = isEn ? String(turn.text || '').trim() : String(turn.zh || '').trim();
    if (!body) return;
    const isQuestionTurn = isEn
      ? /^(examiner|question)/i.test(turn.speaker || '') || (tIdx === rawTurns.length - 1 && body.endsWith('?') && rawTurns.length > 1)
      : /^(问|考官)/.test(turn.speaker || '') || /^请问/.test(body);

    const subChunks = rawTurns.length === 1 ? splitLongFocusText(body, isEn) : [body];

    subChunks.forEach((chunkText, cIdx) => {
      const segOrder = segments.length;
      const isLastChunkQuestion = isQuestionTurn || (rawTurns.length === 1 && subChunks.length > 1 && cIdx === subChunks.length - 1 && /[？?]$/.test(chunkText));
      const shortLabel = isLastChunkQuestion
        ? 'Hỏi'
        : `P${segOrder + 1 - (introAnnouncement ? 1 : 0)}`;
      const focusTitle = isLastChunkQuestion
        ? 'Câu hỏi trọng tâm'
        : rawTurns.length > 1
        ? `Lượt thoại ${tIdx + 1}/${rawTurns.length} · ${turn.speakerLabel}`
        : subChunks.length > 1
        ? `Ý trọng tâm ${cIdx + 1}/${subChunks.length}`
        : `Trọng tâm chính`;

      segments.push({
        segIdx: segOrder,
        kind: isLastChunkQuestion ? 'question' : rawTurns.length > 1 ? 'dialogue' : 'focus',
        shortLabel,
        focusTitle,
        speakerLabel: turn.speakerLabel,
        turn: isEn
          ? { ...turn, text: chunkText }
          : { ...turn, zh: chunkText },
        text: chunkText
      });
    });
  });

  // Normalize sequential indices & total metadata
  const total = segments.length;
  return segments.map((seg, idx) => ({
    ...seg,
    segIdx: idx,
    totalSegments: total
  }));
}

/**
 * Play EXACTLY ONE focused segment cleanly and STOP automatically when it ends.
 */
export async function playExamAudioSegment({
  lang = 'zh',
  segment,
  accent = 'UK',
  slow = false,
  rate = null,
  withChime = false,
  onStateChange
} = {}) {
  if (!segment || !segment.turn) {
    onStateChange?.('error', 'Không có nội dung âm thanh cho phần này.');
    return false;
  }
  stopSpeaking();
  unlockAudioOutputForGesture();

  const isEn = String(lang).toLowerCase().startsWith('en');
  const effectiveRate = Number.isFinite(Number(rate))
    ? Number(rate)
    : slow
    ? (isEn ? 0.78 : 0.72)
    : 1.0;

  try {
    if (withChime) {
      onStateChange?.('chime', 'Chuông hiệu phần thi...');
      await playExamBellCue('ding');
    }
    onStateChange?.('playing', '');

    if (isEn) {
      await speakEnglishInstant(segment.turn.text, {
        accent: segment.turn.accent || accent,
        gender: segment.turn.gender || 'female',
        slow,
        rate: effectiveRate,
        onEnd: () => onStateChange?.('paused_segment', '')
      });
      return true;
    }

    await speakChineseWord(segment.turn.zh, '', {
      slow,
      zhRate: effectiveRate,
      zhMode: 'natural',
      onEnd: () => onStateChange?.('paused_segment', '')
    });
    return true;
  } catch (err) {
    console.warn('[ExamAudioStudio] Segment playback failed:', err);
    onStateChange?.('error', 'Âm thanh phần này gặp sự cố — bấm "Tự Sửa Âm" để khôi phục.');
    return false;
  }
}
