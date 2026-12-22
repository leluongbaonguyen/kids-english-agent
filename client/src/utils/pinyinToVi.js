/**
 * PINYIN TO VIETNAMESE PHONETIC READING ENGINE (Phiên Âm Bồi Tiếng Việt Chuẩn Ngữ Âm)
 * Chuyển đổi mọi từ / câu Pinyin tiếng Trung (có dấu thanh điệu) sang cách đọc bằng tiếng Việt
 * dễ đọc ngay cho người Việt mới học, hỗ trợ tách âm tiết, quy đổi thanh điệu 1–4 + thanh nhẹ,
 * và tách từng âm tiết đi kèm thanh điệu chi tiết.
 */

// Tone mark extraction map
const TONE_VOWEL_MAP = {
  'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4],
  'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4],
  'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
  'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4],
  'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4],
  'ǖ': ['v', 1], 'ǘ': ['v', 2], 'ǚ': ['v', 3], 'ǜ': ['v', 4],
  'ü': ['v', 0],
};

// Apply Vietnamese tone diacritic to a specific vowel character
const VI_TONE_TABLE = {
  // base: [tone0/1(ngang), tone2(sắc), tone3(hỏi), tone4(nặng)]
  'a': ['a', 'á', 'ả', 'ạ'],
  'ă': ['ă', 'ắ', 'ẳ', 'ặ'],
  'â': ['â', 'ấ', 'ẩ', 'ậ'],
  'e': ['e', 'é', 'ẻ', 'ẹ'],
  'ê': ['ê', 'ế', 'ể', 'ệ'],
  'i': ['i', 'í', 'ỉ', 'ị'],
  'o': ['o', 'ó', 'ỏ', 'ọ'],
  'ô': ['ô', 'ố', 'ổ', 'ộ'],
  'ơ': ['ơ', 'ớ', 'ở', 'ợ'],
  'u': ['u', 'ú', 'ủ', 'ụ'],
  'ư': ['ư', 'ứ', 'ử', 'ự'],
  'y': ['y', 'ý', 'ỷ', 'ỵ']
};

function applyViTone(syllable, tone) {
  if (!syllable) return '';
  // Tone 1 (flat) & Tone 0 (light) keep base syllable clean without Vietnamese tone diacritics
  if (tone === 0 || tone === 1) return syllable;
  const col = tone === 2 ? 1 : tone === 3 ? 2 : tone === 4 ? 3 : 0;

  // Priority vowel placement in Vietnamese orthography
  // 1. Vowels with circumflex/breve/horn first (â ê ô ơ ư ă)
  const specialOrder = ['â', 'ê', 'ô', 'ơ', 'ư', 'ă'];
  for (const ch of specialOrder) {
    const idx = syllable.indexOf(ch);
    if (idx !== -1) {
      return syllable.slice(0, idx) + VI_TONE_TABLE[ch][col] + syllable.slice(idx + 1);
    }
  }

  // 2. Standard vowels: if ends with vowel cluster or trailing consonant, pick main nucleus
  // Handle common diphthongs neatly: "ao", "ai", "au", "oa", "ua", "ia", "iu", "uy", "ui", "oi", "oo"
  const nuclei = ['a', 'o', 'e', 'i', 'u', 'y'];
  if (syllable.endsWith('o') && syllable.length >= 2 && /[ae]/.test(syllable[syllable.length - 2])) {
    // e.g. ao -> mark on a
    const idx = syllable.length - 2;
    const c = syllable[idx];
    return syllable.slice(0, idx) + VI_TONE_TABLE[c][col] + syllable.slice(idx + 1);
  }
  // If contains 'oa', mark on 'a' (hoa -> hóa/hỏa/họa)
  if (syllable.includes('oa')) {
    const idx = syllable.indexOf('oa') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['a'][col] + syllable.slice(idx + 1);
  }
  // If 'uy' -> mark on 'y' (xuy -> xúy/xuỷ/xuỵ)
  if (syllable.includes('uy')) {
    const idx = syllable.indexOf('uy') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['y'][col] + syllable.slice(idx + 1);
  }
  // If 'ua' -> mark on 'u' when no final consonant (`của`, `mủa`), wait in Vietnamese `cua` / `của`: if ending with ua (`chua`), mark on `u` (`chủa`, `của`), unless `qu...` (`quả`)!
  if (syllable.includes('ua') && !syllable.includes('qua')) {
    const idx = syllable.indexOf('ua');
    return syllable.slice(0, idx) + VI_TONE_TABLE['u'][col] + syllable.slice(idx + 1);
  }
  if (syllable.includes('ia')) {
    // Open "-ia" (chia -> chỉa/chịa, xỉa/xịa) marks on 'i' if ending in 'ia', otherwise later vowel (iang -> iảng)
    if (syllable.endsWith('ia')) {
      const idx = syllable.indexOf('ia');
      return syllable.slice(0, idx) + VI_TONE_TABLE['i'][col] + syllable.slice(idx + 1);
    }
    const idx = syllable.indexOf('ia') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['a'][col] + syllable.slice(idx + 1);
  }
  if (syllable.includes('ai') || syllable.includes('au') || syllable.includes('ay')) {
    const idx = syllable.indexOf('a');
    return syllable.slice(0, idx) + VI_TONE_TABLE['a'][col] + syllable.slice(idx + 1);
  }
  if (syllable.includes('ui')) {
    const idx = syllable.indexOf('u');
    return syllable.slice(0, idx) + VI_TONE_TABLE['u'][col] + syllable.slice(idx + 1);
  }

  for (const v of nuclei) {
    const idx = syllable.indexOf(v);
    if (idx !== -1) {
      return syllable.slice(0, idx) + VI_TONE_TABLE[v][col] + syllable.slice(idx + 1);
    }
  }
  return syllable;
}

const VALID_INITIALS = [
  'zh', 'ch', 'sh',
  'b', 'p', 'm', 'f',
  'd', 't', 'n', 'l',
  'g', 'k', 'h',
  'j', 'q', 'x',
  'z', 'c', 's', 'r',
  'y', 'w'
];

const INITIAL_TO_VI = {
  zh: 'tr',
  ch: 'ch',
  sh: 's',
  r: 'r',
  z: 'ch',
  c: 'x',
  s: 'x',
  j: 'ch',
  q: 'ch',
  x: 'x',
  b: 'p',
  p: 'ph',
  m: 'm',
  f: 'ph',
  d: 't',
  t: 'th',
  n: 'n',
  l: 'l',
  g: 'c',
  k: 'kh',
  h: 'h',
  y: '',
  w: ''
};

// Map normalized (initial + final) to Vietnamese phonetic spelling
function convertNormalizedSyllable(init, fin) {
  // Handle special zero-initial y / w forms first so endings stay crystal clear
  if (init === 'y') {
    if (fin === 'i' || fin === '') return 'i';
    if (fin === 'in') return 'in';
    if (fin === 'ing') return 'inh';
    if (fin === 'u' || fin === 'v') return 'uy'; // yu = ü
    if (fin === 'ue' || fin === 've') return 'uê';
    if (fin === 'uan' || fin === 'van') return 'uyên'; // yuan
    if (fin === 'un' || fin === 'vn') return 'uyn'; // yun
    if (fin === 'a') return 'ya';
    if (fin === 'ao') return 'yao';
    if (fin === 'an') return 'yên';
    if (fin === 'ang') return 'yang';
    if (fin === 'e') return 'yê';
    if (fin === 'o') return 'yô';
    if (fin === 'ou') return 'yâu';
    if (fin === 'ong') return 'yung';
  }
  if (init === 'w') {
    if (fin === 'u' || fin === '') return 'u';
    if (fin === 'a') return 'oa';
    if (fin === 'o') return 'uô';
    if (fin === 'ai') return 'oai';
    if (fin === 'ei') return 'uây';
    if (fin === 'an') return 'oan';
    if (fin === 'en') return 'uân';
    if (fin === 'ang') return 'oang';
    if (fin === 'eng') return 'uâng';
  }

  // Handle special retroflex/alveolar -i -> "ư" in Pinyin (zhi, chi, shi, ri, zi, ci, si)
  if (fin === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(init)) {
    return INITIAL_TO_VI[init] + 'ư';
  }

  // Handle j/q/x + i-series / ü-series cleanly
  if (['j', 'q', 'x'].includes(init)) {
    const viInit = INITIAL_TO_VI[init];
    if (fin === 'u' || fin === 'v') return viInit + 'uy';
    if (fin === 'ue' || fin === 've') return viInit + 'uê';
    if (fin === 'uan' || fin === 'van') return viInit + 'uyên';
    if (fin === 'un' || fin === 'vn') return viInit + 'uyn';
    if (fin === 'iang') return viInit + 'iang';
    if (fin === 'ia') return viInit + 'ia';
    if (fin === 'iao') return viInit + 'eo';
    if (fin === 'ie') return viInit + 'iê';
    if (fin === 'iu') return viInit + 'iêu';
    if (fin === 'ian') return viInit + 'iên';
    if (fin === 'iong') return viInit + 'ung';
    if (fin === 'ing') return viInit + 'inh';
    if (fin === 'in') return viInit + 'in';
    if (fin === 'i') return viInit + 'i';
  }

  // n / l with v (ü)
  if (fin === 'v' || fin === 've') {
    return INITIAL_TO_VI[init] + (fin === 'v' ? 'uy' : 'uê');
  }

  // Map general finals
  const FINAL_MAP = {
    a: 'a',
    o: 'ô',
    e: 'ơ',
    er: 'ơ(r)',
    i: 'i',
    u: 'u',
    ai: 'ai',
    ei: 'ây',
    ao: 'ao',
    ou: 'âu',
    an: 'an',
    en: 'ân',
    ang: 'ang',
    eng: 'âng',
    ong: 'ung',
    ia: 'ia',
    iao: 'eo',
    ie: 'iê',
    iu: 'iêu',
    ian: 'iên',
    in: 'in',
    iang: 'iang',
    ing: 'inh',
    iong: 'iung',
    ua: 'oa',
    uo: 'ua',
    uai: 'oai',
    ui: 'uây',
    uan: 'oan',
    un: 'uân',
    uang: 'oang',
    ueng: 'uâng'
  };

  let viInit = INITIAL_TO_VI[init] ?? '';
  let viFin = FINAL_MAP[fin] || fin;

  // Orthographic polish for Vietnamese reading naturalness:
  if (init === 'b' || init === 'p' || init === 'm' || init === 'f') {
    if (fin === 'o') viFin = 'ua'; // bo -> pua, po -> phua, mo -> mua, fo -> phua
  }
  if (viInit === 'c') {
    // Use 'qu' for g+uan/uang/uai/ui/un (quan, quang, quai, quây, quân) & keep 'c' + 'ua'/'oa'
    if (fin === 'uan') { viInit = 'qu'; viFin = 'an'; }
    else if (fin === 'uang') { viInit = 'qu'; viFin = 'ang'; }
    else if (fin === 'uai') { viInit = 'qu'; viFin = 'ai'; }
    else if (fin === 'ua') { viInit = 'qu'; viFin = 'a'; }
    else if (fin === 'ui') { viInit = 'qu'; viFin = 'ây'; }
    else if (fin === 'un') { viInit = 'qu'; viFin = 'ân'; }
  }
  if (viInit.endsWith('i') && viFin.startsWith('i')) {
    viFin = viFin.slice(1);
  }

  return viInit + viFin;
}

/**
 * Convert a single tone-marked Pinyin syllable (e.g. "xiǎo", "lǜ", "rén") into readable Vietnamese phonetic
 */
export function convertPinyinSyllableToVi(rawSyllable) {
  if (!rawSyllable) return { text: '', tone: 0, base: '' };
  const orig = String(rawSyllable).trim();
  if (!orig) return { text: '', tone: 0, base: '' };

  // Detect standalone English/alphanumeric tokens inside mixed sentences (e.g. "F1", "AI", "3D", "2B", "T-xùshān", "C")
  if (/^[0-9]+$/.test(orig) || (/^[A-Z0-9-]+$/.test(orig) && orig.length <= 4)) {
    return { text: orig, tone: 0, base: orig, isLiteral: true };
  }

  const isCap = /^[A-ZÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰ]/.test(orig);
  let lower = orig.toLowerCase();

  // Handle erhua trailing 'r' like yíhuìr / niǎor (skip exact 'er')
  let erhua = false;
  if (lower.length > 2 && lower.endsWith('r') && lower !== 'er' && !lower.endsWith('er') && !['ēr', 'ér', 'ěr', 'èr'].includes(lower)) {
    // Actually only trim trailing r if preceded by vowel (e.g. huìr, niǎor, diǎnr)
    const stripped = lower.slice(0, -1);
    if (!/[ng]$/.test(stripped)) {
      lower = stripped;
      erhua = true;
    }
  }

  let detectedTone = 0;
  let plain = '';
  for (const ch of lower) {
    if (TONE_VOWEL_MAP[ch]) {
      const [baseChar, t] = TONE_VOWEL_MAP[ch];
      plain += baseChar;
      if (t > 0) detectedTone = t;
    } else {
      plain += ch;
    }
  }

  // Extract initial & final
  let init = '';
  let fin = plain;
  for (const cand of VALID_INITIALS) {
    if (plain.startsWith(cand)) {
      init = cand;
      fin = plain.slice(cand.length);
      break;
    }
  }

  // Fallback if unparsed
  if (!plain || !/^[a-zv]+$/.test(plain)) {
    return { text: orig, tone: detectedTone, base: orig };
  }

  const baseVi = convertNormalizedSyllable(init, fin) + (erhua ? 'r' : '');
  const tonedVi = applyViTone(baseVi, detectedTone);
  const formatted = isCap && tonedVi ? tonedVi.charAt(0).toUpperCase() + tonedVi.slice(1) : tonedVi;

  return { text: formatted, tone: detectedTone, base: baseVi };
}

// List of all known Pinyin finals/initials to split glued Pinyin words accurately (e.g. "xióngmāo" -> ["xióng", "māo"])
const PINYIN_SYLLABLE_REGEX = /((?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?(?:[aāáǎàeēéěèoōóǒò]+[iuo]?n?g?|[iīíǐìuūúǔùüǖǘǚǜ]+(?:ng|n|[aāáǎàeēéěèoōóǒò]+n?g?)?|r)(?:r(?![aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ]))?)/gi;

// Better greedy back-off syllable splitter for glued Pinyin compounds like "zhōngguó", "lǎoshī", "tiān'ānmén", "xīnxiān"
const NORMALIZED_FINALS = new Set([
  'a', 'o', 'e', 'er', 'ai', 'ei', 'ao', 'ou', 'an', 'en', 'ang', 'eng', 'ong',
  'i', 'ia', 'iao', 'ie', 'iu', 'ian', 'in', 'iang', 'ing', 'iong',
  'u', 'ua', 'uo', 'uai', 'ui', 'uan', 'un', 'uang', 'ueng',
  'v', 've', 'ue', 'van', 'vn'
]);

const VALID_SYLLABLE_CACHE = new Map();
const SPLIT_WORD_CACHE = new Map();

function isValidPlainPinyinSyllable(s) {
  const cached = VALID_SYLLABLE_CACHE.get(s);
  if (cached !== undefined) return cached;

  let plain = '';
  const lower = s.toLowerCase();
  for (let idx = 0; idx < lower.length; idx += 1) {
    const ch = lower[idx];
    plain += TONE_VOWEL_MAP[ch] ? TONE_VOWEL_MAP[ch][0] : ch;
  }
  let valid = false;
  if (plain) {
    if (plain === 'er') {
      valid = true;
    } else {
      const checkErhua = (cand) => {
        for (let k = 0; k < VALID_INITIALS.length; k += 1) {
          const init = VALID_INITIALS[k];
          if (cand.startsWith(init)) {
            const fin = cand.slice(init.length);
            if (!fin && (init === 'y' || init === 'w')) return false;
            return NORMALIZED_FINALS.has(fin);
          }
        }
        return NORMALIZED_FINALS.has(cand);
      };
      if (checkErhua(plain) || (plain.length >= 3 && plain.endsWith('r') && checkErhua(plain.slice(0, -1)))) {
        valid = true;
      }
    }
  }
  if (VALID_SYLLABLE_CACHE.size < 6000) VALID_SYLLABLE_CACHE.set(s, valid);
  return valid;
}

function syllableHasOnset(s) {
  let ch = s[0]?.toLowerCase() || '';
  if (TONE_VOWEL_MAP[ch]) ch = TONE_VOWEL_MAP[ch][0];
  return !['a', 'e', 'i', 'o', 'u', 'v'].includes(ch);
}

/**
 * Segment a glued Pinyin word (e.g. "xīnxiān", "nánguā") using onset maximization DP
 * (memoized + zero inner-loop array cloning for instant Chinese dictionary loading).
 */
export function splitPinyinWordToSyllables(word) {
  if (!word) return [];
  const key = String(word);
  const cached = SPLIT_WORD_CACHE.get(key);
  if (cached) return cached;

  const apostropheParts = key.split(/[’']/);
  const result = [];

  for (let pIdx = 0; pIdx < apostropheParts.length; pIdx += 1) {
    const part = apostropheParts[pIdx];
    if (!part) continue;
    const n = part.length;
    const dpScore = new Int32Array(n + 1).fill(-1);
    const dpNext = new Int32Array(n + 1).fill(-1);
    dpScore[n] = 0;

    for (let i = n - 1; i >= 0; i -= 1) {
      const maxEnd = Math.min(n, i + 7);
      for (let end = i + 1; end <= maxEnd; end += 1) {
        if (dpScore[end] < 0) continue;
        const sub = part.slice(i, end);
        if (isValidPlainPinyinSyllable(sub)) {
          const hasOnset = syllableHasOnset(sub);
          const candidateScore = dpScore[end] + 100 + (i > 0 && !hasOnset ? 15 : 0);
          if (dpScore[i] < 0 || candidateScore < dpScore[i]) {
            dpScore[i] = candidateScore;
            dpNext[i] = end;
          }
        }
      }
    }
    if (dpScore[0] >= 0) {
      let cur = 0;
      while (cur < n) {
        const nxt = dpNext[cur];
        if (nxt <= cur) break;
        result.push(part.slice(cur, nxt));
        cur = nxt;
      }
    } else {
      const matches = part.match(PINYIN_SYLLABLE_REGEX);
      result.push(...(matches || [part]));
    }
  }
  if (SPLIT_WORD_CACHE.size < 8000) SPLIT_WORD_CACHE.set(key, result);
  return result;
}

/**
 * Convert an entire Pinyin phrase or sentence into natural Vietnamese phonetic reading!
 * Example: "Lǎoshī zǎo, tóngxuémen hǎo!" -> "Lảo-sư chảo, thúng-xuế-mân hảo!"
 */
export function convertPinyinSentenceToVi(pinyinSentence) {
  if (!pinyinSentence) return '';
  const text = String(pinyinSentence).trim();
  if (!text) return '';

  // Tokenize keeping whitespace, punctuation, numbers, CJK, Latin tokens intact
  const tokens = text.split(/(\s+|[,.!?;:()[\]“”""«»—–/·]+)/);
  return tokens
    .map((tok) => {
      if (!tok) return '';
      if (/^\s+$/.test(tok) || /^[,.!?;:()[\]“”""«»—–/·]+$/.test(tok)) return tok;

      // Preserve short all-caps tokens or digits (e.g. 3D, F1, 2B, I, V, X, C, T)
      if (/^[0-9]+$/.test(tok) || (/^[A-Z0-9-]+$/.test(tok) && tok.length <= 4)) {
        return tok;
      }

      // Handle hyphenated Chengyu or compound tokens like "píngpíng-ān’ān" or "T-xùshān"
      if (tok.includes('-')) {
        return tok
          .split('-')
          .map((sub) => {
            if (!sub) return '';
            if (/^[0-9]+$/.test(sub) || (/^[A-Z0-9]+$/.test(sub) && sub.length <= 3)) return sub;
            const sylls = splitPinyinWordToSyllables(sub);
            return sylls.map((s) => convertPinyinSyllableToVi(s).text).join('-');
          })
          .join(' ');
      }

      const sylls = splitPinyinWordToSyllables(tok);
      return sylls.map((s) => convertPinyinSyllableToVi(s).text).join('-');
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract syllable-by-syllable reading pills for a Chinese word + its Pinyin
 * Useful in detail modal so learners can read EVERY single Chinese character effortlessly!
 */
export function getCharacterReadingBreakdown(hanziWord = '', pinyinWord = '') {
  const primaryHanzi = String(hanziWord).split('/')[0].trim();
  const primaryPinyin = String(pinyinWord).split('/')[0].trim();
  if (!primaryHanzi || !primaryPinyin) return [];

  const chars = Array.from(primaryHanzi).filter((c) => /[\u4E00-\u9FFF]/.test(c));
  const rawTokens = primaryPinyin.replace(/[’']/g, "'").split(/[\s-]+/).filter(Boolean);
  const syllables = [];
  for (const t of rawTokens) {
    syllables.push(...splitPinyinWordToSyllables(t));
  }

  const TONE_NAMES = {
    1: 'Thanh 1 (Ngang)',
    2: 'Thanh 2 (Sắc ↗)',
    3: 'Thanh 3 (Hỏi ↘↗)',
    4: 'Thanh 4 (Nặng ↘)',
    0: 'Thanh nhẹ'
  };

  if (chars.length === syllables.length && chars.length > 0) {
    return chars.map((ch, idx) => {
      const syl = syllables[idx];
      const conv = convertPinyinSyllableToVi(syl);
      return {
        char: ch,
        pinyin: syl,
        vi: conv.text,
        tone: conv.tone,
        toneLabel: TONE_NAMES[conv.tone] || 'Thanh nhẹ'
      };
    });
  }

  return syllables.map((syl, idx) => {
    const conv = convertPinyinSyllableToVi(syl);
    return {
      char: chars[idx] || '·',
      pinyin: syl,
      vi: conv.text,
      tone: conv.tone,
      toneLabel: TONE_NAMES[conv.tone] || 'Thanh nhẹ'
    };
  });
}

// Guide table for Vietnamese learners reading Mandarin Pinyin directly
export const PINYIN_TO_VI_RULES_GUIDE = [
  { group: 'b / p / d / t / g / k', rule: 'b→p (không gió) • p→ph (bật hơi) • d→t • t→th • g→c/k • k→kh', sample: 'bàba → pa-pa • tā → tha • kāfēi → kha-phây' },
  { group: 'zh / ch / sh / r', rule: 'Uốn đầu lưỡi lên vòm miệng: zh→tr • ch→ch (bật hơi) • sh→s • r→r', sample: 'Zhōngguó → Trung-cúa • shū → su • rén → rấn' },
  { group: 'z / c / s', rule: 'Đầu lưỡi thẳng chạm răng: z→ch nhẹ • c→x (bật hơi t-x) • s→x nhẹ', sample: 'zǎo → chảo • cài → xại • sān → xan • sì → xự' },
  { group: 'j / q / x', rule: 'Mặt lưỡi áp vòm miệng: j→ch nhẹ • q→ch (bật hơi) • x→x nhẹ', sample: 'jī → chi • qī → chi (gió) • xièxie → xiê-xiê' },
  { group: '-i sau z/c/s/zh/ch/sh/r', rule: 'KHÔNG đọc là "i" mà đọc thành âm "ư" khép lưỡi!', sample: 'shí → sứ • sì → xự • chī → chư • rì → rự' },
  { group: 'ü (u tròn môi: yu, j/q/x+u)', rule: 'Chu môi tròn như "u" nhưng đẩy âm "uy/i" ra trước', sample: 'yú → úy • lǜ → lụy • xué → xuế • qù → chụy' }
];
