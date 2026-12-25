/**
 * scenarioSpeechEngine.js
 * Real-World Speech Transcription (Cloudflare Workers AI Whisper Large v3 Turbo)
 * + Per-Character Chinese / Vietnamese / English Pronunciation Scoring Engine.
 *
 * Solves browser Web Speech API failures (Edge, Brave, Firefox, Safari PWA, restricted networks)
 * by transcribing 16kHz WAV / WebM microphone recordings directly on Cloudflare Edge with
 * `language` + `initial_prompt` conditioning and producing detailed character-by-character feedback.
 */

import { SCENARIO_LEXICON } from './scenarioLexiconDb.js';

const DIGIT_TO_ZH = {
  '0': '零',
  '1': '一',
  '2': '二',
  '3': '三',
  '4': '四',
  '5': '五',
  '6': '六',
  '7': '七',
  '8': '八',
  '9': '九',
  '10': '十'
};

// Lightweight tone-stripped pinyin lookup for common characters so homophones (在/再, 他/她, 的/地)
// get fair phonetic credit instead of harsh 0%.
const COMMON_CHAR_PY = (() => {
  const map = new Map();
  const stripTones = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z]/g, '');

  for (const [word, meta] of Object.entries(SCENARIO_LEXICON || {})) {
    const chars = Array.from(word).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const syllables = String(meta?.py || '')
      .trim()
      .split(/\s+/)
      .map(stripTones)
      .filter(Boolean);
    if (chars.length === 1 && syllables.length === 1) {
      map.set(chars[0], syllables[0]);
    } else if (chars.length > 1 && chars.length === syllables.length) {
      chars.forEach((ch, idx) => {
        if (!map.has(ch)) map.set(ch, syllables[idx]);
      });
    }
  }
  const extras = {
    我: 'wo', 你: 'ni', 您: 'nin', 他: 'ta', 她: 'ta', 它: 'ta', 们: 'men',
    的: 'de', 地: 'de', 得: 'de', 了: 'le', 吗: 'ma', 呢: 'ne', 吧: 'ba', 啊: 'a', 呀: 'ya', 哦: 'o',
    是: 'shi', 事: 'shi', 十: 'shi', 时: 'shi', 在: 'zai', 再: 'zai', 有: 'you', 没: 'mei', 不: 'bu',
    一: 'yi', 二: 'er', 两: 'liang', 三: 'san', 四: 'si', 五: 'wu', 六: 'liu', 七: 'qi', 八: 'ba', 九: 'jiu',
    好: 'hao', 很: 'hen', 太: 'tai', 请: 'qing', 问: 'wen', 谢: 'xie', 对: 'dui', 起: 'qi',
    要: 'yao', 想: 'xiang', 去: 'qu', 来: 'lai', 到: 'dao', 给: 'gei', 把: 'ba', 让: 'rang',
    吃: 'chi', 喝: 'he', 买: 'mai', 卖: 'mai', 看: 'kan', 听: 'ting', 说: 'shuo', 话: 'hua',
    人: 'ren', 大: 'da', 小: 'xiao', 多: 'duo', 少: 'shao', 冰: 'bing', 糖: 'tang', 茶: 'cha', 奶: 'nai',
    钱: 'qian', 块: 'kuai', 门: 'men', 楼: 'lou', 上: 'shang', 下: 'xia', 里: 'li', 外: 'wai',
    今: 'jin', 天: 'tian', 明: 'ming', 现: 'xian', 早: 'zao', 晚: 'wan', 忙: 'mang', 帮: 'bang',
    别: 'bie', 骂: 'ma', 急: 'ji', 慢: 'man', 快: 'kuai', 等: 'deng', 拿: 'na', 取: 'qu', 送: 'song'
  };
  for (const [k, v] of Object.entries(extras)) {
    if (!map.has(k)) map.set(k, v);
  }
  return map;
})();

function normalizeZhForScoring(raw = '') {
  return String(raw || '')
    .replace(/10/g, '十')
    .replace(/[0-9]/g, (d) => DIGIT_TO_ZH[d] || d)
    .replace(/[^\u4e00-\u9fff]/g, '');
}

function normalizeLatinWords(raw = '') {
  return String(raw || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

/**
 * Computes rich, fair pronunciation accuracy score (0..100) + per-character / per-word breakdown.
 */
export function evaluatePronunciationScore(expectedText = '', spokenText = '', lang = 'zh') {
  const expRaw = String(expectedText || '').trim();
  const spkRaw = String(spokenText || '').trim();
  const cleanLang = String(lang || 'zh').toLowerCase().slice(0, 2);

  if (!spkRaw) {
    return {
      score: 0,
      grade: 'C',
      matchedCount: 0,
      totalCount: 0,
      charBreakdown: [],
      praiseVi: 'Chưa nghe rõ giọng nói',
      tipVi: 'Hãy đưa miệng gần Micro hơn, nói rõ từng chữ rồi bấm "Dừng & Chấm điểm" (hoặc chờ 1.5 giây để máy tự chấm).'
    };
  }

  // Open-ended mode (no fixed expected sentence, e.g., free live dialogue)
  if (!expRaw) {
    const zhCount = normalizeZhForScoring(spkRaw).length;
    const latinCount = normalizeLatinWords(spkRaw).length;
    const richness = Math.min(100, 74 + Math.min(24, (zhCount || latinCount * 2) * 2));
    return {
      score: richness,
      grade: richness >= 90 ? 'S' : richness >= 80 ? 'A' : 'B',
      matchedCount: zhCount || latinCount,
      totalCount: zhCount || latinCount,
      charBreakdown: [],
      praiseVi: richness >= 90 ? '🌟 Nhận diện rõ nét, nói tự nhiên!' : '👍 Máy nghe rất rõ lời bạn nói!',
      tipVi: 'Giọng thu vào rõ ràng và mạch lạc — tiếp tục duy trì tốc độ nói này nhé!'
    };
  }

  if (cleanLang === 'zh' || /[\u4e00-\u9fff]/.test(expRaw)) {
    const expChars = Array.from(normalizeZhForScoring(expRaw));
    const spkChars = Array.from(normalizeZhForScoring(spkRaw));
    if (expChars.length === 0) {
      return {
        score: spkRaw.length > 0 ? 85 : 0,
        grade: 'A',
        matchedCount: 1,
        totalCount: 1,
        charBreakdown: [],
        praiseVi: '👍 Máy đã ghi nhận giọng đọc của bạn!',
        tipVi: ''
      };
    }

    const pool = [...spkChars];
    const breakdown = [];
    let exactHits = 0;
    let phoneticHits = 0;

    for (const ch of expChars) {
      const exactIdx = pool.indexOf(ch);
      if (exactIdx >= 0) {
        pool.splice(exactIdx, 1);
        exactHits += 1;
        breakdown.push({ char: ch, status: 'match' });
        continue;
      }
      const targetPy = COMMON_CHAR_PY.get(ch);
      if (targetPy) {
        const closeIdx = pool.findIndex((c) => COMMON_CHAR_PY.get(c) === targetPy);
        if (closeIdx >= 0) {
          pool.splice(closeIdx, 1);
          phoneticHits += 1;
          breakdown.push({ char: ch, status: 'close' });
          continue;
        }
      }
      breakdown.push({ char: ch, status: 'miss' });
    }

    const weighted = exactHits + phoneticHits * 0.8;
    const rawPct = Math.round((weighted / expChars.length) * 100);
    // Gentle bonus if user spoke at least 75% of expected length cleanly without huge rambling
    const score = Math.max(0, Math.min(100, rawPct));
    const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
    const missed = breakdown.filter((b) => b.status === 'miss').map((b) => b.char);

    let praiseVi = '💪 Cố gắng thêm chút nữa nhé!';
    let tipVi = missed.length > 0
      ? `Chú ý phát âm rõ hơn các chữ: ${Array.from(new Set(missed)).slice(0, 6).join('、')}. Bấm 🔊 Nghe mẫu chậm 0.7× rồi đọc lại!`
      : 'Thử đọc chậm hơn và nhấn rõ 4 thanh điệu tiếng Trung nhé!';

    if (score >= 90) {
      praiseVi = '🌟 Xuất sắc chuẩn bản xứ!';
      tipVi = 'Phát âm tròn vành rõ chữ, nhịp điệu tự nhiên như người bản địa!';
    } else if (score >= 75) {
      praiseVi = '🎉 Rất tốt! Gần chuẩn bản xứ rồi!';
      tipVi = missed.length > 0
        ? `Rất mượt! Chỉ cần luyện thêm chút ở chữ: ${Array.from(new Set(missed)).slice(0, 5).join('、')}.`
        : 'Giọng đọc rất dễ nghe, nhấn rõ thanh điệu nữa là đạt 100 điểm!';
    } else if (score >= 55) {
      praiseVi = '👍 Khá ổn — Đã nắm được ý chính!';
    }

    return {
      score,
      grade,
      matchedCount: exactHits + phoneticHits,
      totalCount: expChars.length,
      charBreakdown: breakdown,
      praiseVi,
      tipVi
    };
  }

  // Vietnamese / English word-overlap scoring
  const expWords = normalizeLatinWords(expRaw);
  const spkWords = normalizeLatinWords(spkRaw);
  const pool = [...spkWords];
  let hits = 0;
  const breakdown = expWords.map((w) => {
    const idx = pool.indexOf(w);
    if (idx >= 0) {
      pool.splice(idx, 1);
      hits += 1;
      return { char: w, status: 'match' };
    }
    return { char: w, status: 'miss' };
  });
  const score = expWords.length > 0 ? Math.min(100, Math.round((hits / expWords.length) * 100)) : 80;
  const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
  return {
    score,
    grade,
    matchedCount: hits,
    totalCount: expWords.length,
    charBreakdown: breakdown,
    praiseVi: score >= 85 ? '🌟 Phát âm rõ ràng chính xác!' : score >= 60 ? '👍 Tốt lắm, cố gắng thêm chút!' : '💪 Hãy đọc chậm và rõ hơn từng từ nhé!',
    tipVi: score >= 85 ? 'Giữ vững phong độ nói tự nhiên này nhé!' : 'Bấm Nghe mẫu để bắt chước ngữ điệu rồi thử lại ngay!'
  };
}

/**
 * Worker / Server handler for `POST /api/v1/scenarios/speech-score`.
 * Uses Cloudflare Workers AI `@cf/openai/whisper-large-v3-turbo` when audioBase64 + env.AI are provided,
 * and gracefully scores browser `transcriptHint` if running in local dev without Cloudflare AI binding.
 */
export async function transcribeAndScoreSpeech(payload = {}, env = null) {
  const audioBase64 = String(payload.audioBase64 || '').trim();
  const expectedText = String(payload.expectedText || '').trim().slice(0, 300);
  const transcriptHint = String(payload.transcriptHint || '').trim().slice(0, 400);
  const rawLang = String(payload.lang || 'zh').trim().toLowerCase();
  const langCode = rawLang.startsWith('vi') ? 'vi' : rawLang.startsWith('en') ? 'en' : 'zh';

  if (!audioBase64 && !transcriptHint) {
    return {
      ok: false,
      status: 400,
      error: 'Không nhận được dữ liệu âm thanh hoặc lời nói. Hãy nói gần Micro hơn nhé!'
    };
  }
  if (audioBase64.length > 4_800_000) {
    return {
      ok: false,
      status: 400,
      error: 'Đoạn thu âm quá dài (tối đa ~20 giây mỗi lượt nói).'
    };
  }

  let transcript = '';
  let engine = 'browser_speech';
  let whisperError = '';

  if (audioBase64 && env?.AI && typeof env.AI.run === 'function') {
    try {
      const turboPayload = {
        audio: audioBase64,
        task: 'transcribe',
        language: langCode,
        vad_filter: true
      };
      if (expectedText) {
        turboPayload.initial_prompt = expectedText.slice(0, 160);
      }
      let res = null;
      try {
        res = await env.AI.run('@cf/openai/whisper-large-v3-turbo', turboPayload);
        engine = 'workers_ai_whisper_v3_turbo';
      } catch {
        const binaryStr = atob(audioBase64);
        const bytes = new Uint8Array(binaryStr.length);
        for (let i = 0; i < binaryStr.length; i += 1) bytes[i] = binaryStr.charCodeAt(i);
        res = await env.AI.run('@cf/openai/whisper', { audio: Array.from(bytes) });
        engine = 'workers_ai_whisper';
      }
      const txt = String(
        res?.text ||
          (Array.isArray(res?.segments) ? res.segments.map((s) => s?.text || '').join('') : '')
      ).trim();
      if (txt) {
        transcript = txt;
      }
    } catch (err) {
      whisperError = err?.message || 'whisper_failed';
    }
  }

  // Fallback to live browser SpeechRecognition hint if Whisper returned empty or unavailable locally
  if (!transcript && transcriptHint) {
    transcript = transcriptHint;
    engine = 'browser_speech';
  }

  if (!transcript) {
    return {
      ok: true,
      noSpeechDetected: true,
      transcript: '',
      engine,
      whisperError,
      ...evaluatePronunciationScore(expectedText, '', langCode)
    };
  }

  const evalRes = evaluatePronunciationScore(expectedText, transcript, langCode);
  return {
    ok: true,
    noSpeechDetected: false,
    transcript,
    engine,
    ...evalRes
  };
}
