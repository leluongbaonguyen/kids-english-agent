/**
 * zhToneUtils.js — Single source of truth for Chinese tone colors, tone sandhi detection,
 * exact per-syllable tone labels, and lightweight pastel Kawaii card palettes.
 * Matches ChineseFlipCardGame.jsx's existing 5-tone color scheme.
 */

export const TONE_VOWEL_TO_NUM = {
  ā: 1, ē: 1, ī: 1, ō: 1, ū: 1, ǖ: 1,
  á: 2, é: 2, í: 2, ó: 2, ú: 2, ǘ: 2,
  ǎ: 3, ě: 3, ǐ: 3, ǒ: 3, ǔ: 3, ǚ: 3,
  à: 4, è: 4, ì: 4, ò: 4, ù: 4, ǜ: 4
};

export const TONE_COLOR_CLASSES = {
  1: 'text-sky-300',      // Thanh 1 - cao ngang (55)
  2: 'text-emerald-300',  // Thanh 2 - đi lên (35)
  3: 'text-fuchsia-300',  // Thanh 3 - trầm bổng (214)
  4: 'text-amber-300',    // Thanh 4 - rơi mạnh (51)
  0: 'text-slate-300'     // Thanh nhẹ
};

export const TONE_BADGE_CLASSES = {
  1: 'bg-sky-500/15 text-sky-200 border-sky-400/35',
  2: 'bg-emerald-500/15 text-emerald-200 border-emerald-400/35',
  3: 'bg-fuchsia-500/15 text-fuchsia-200 border-fuchsia-400/35',
  4: 'bg-amber-500/15 text-amber-200 border-amber-400/35',
  0: 'bg-slate-700/40 text-slate-300 border-slate-500/35'
};

export const TONE_HEX = {
  1: '#7dd3fc',
  2: '#6ee7b7',
  3: '#f0abfc',
  4: '#fcd34d',
  0: '#cbd5e1'
};

export const TONE_NAMES_VI = {
  1: 'Thanh 1',
  2: 'Thanh 2',
  3: 'Thanh 3',
  4: 'Thanh 4',
  0: 'Thanh nhẹ'
};

export function detectSyllableTone(syll = '') {
  const s = String(syll || '').toLowerCase();
  for (const ch of s) {
    if (TONE_VOWEL_TO_NUM[ch]) return TONE_VOWEL_TO_NUM[ch];
  }
  const m = s.match(/([1-4])$/);
  if (m) return Number(m[1]);
  return 0;
}

/**
 * Exact `一` (yī) tone sandhi when placed before a measure word / noun / verb:
 * - Before Tone 4 (个, 件, 次, 辆, 顿, 份, 道, 套, 座, 架...): `yí`
 * - Before Tone 1/2/3/0: `yì`
 */
export function getYiSandhiPinyin(nextPinyin = '') {
  const nextTone = detectSyllableTone(nextPinyin);
  return nextTone === 4 ? 'yí' : 'yì';
}

export function getBuSandhiPinyin(nextPinyin = '') {
  return detectSyllableTone(nextPinyin) === 4 ? 'bú' : 'bù';
}

/**
 * Build exact per-character tone metadata and readable tone label from hanzi + wordBreakdown/pinyin.
 */
export function buildToneProfile(hanzi = '', pinyin = '', wordBreakdown = []) {
  const clean = String(hanzi || '').split('/')[0].trim();
  const cjkChars = Array.from(clean).filter((ch) => /[\u4e00-\u9fff]/.test(ch));

  let items = [];
  if (Array.isArray(wordBreakdown) && wordBreakdown.length > 0) {
    items = wordBreakdown
      .filter((b) => /[\u4e00-\u9fff]/.test(String(b?.char || '')))
      .map((b) => ({
        char: b.char,
        pinyin: b.pinyin || '',
        tone: detectSyllableTone(b.pinyin || ''),
        sandhiTone: null
      }));
  }

  if (items.length !== cjkChars.length && cjkChars.length > 0) {
    const rawTokens = String(pinyin || '')
      .split('/')[0]
      .trim()
      .split(/[\s\-·',;!?]+/)
      .filter((t) => /[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü]/i.test(t));
    items = cjkChars.map((ch, idx) => ({
      char: ch,
      pinyin: rawTokens[idx] || '',
      tone: detectSyllableTone(rawTokens[idx] || ''),
      sandhiTone: null
    }));
  }

  // Detect common sandhi rules (3+3 -> 2+3, 一, 不)
  const sandhiNotes = [];
  const isOrdinal = clean.startsWith('第');
  for (let i = 0; i < items.length - 1; i += 1) {
    const cur = items[i];
    const nxt = items[i + 1];
    if (cur.tone === 3 && nxt.tone === 3) {
      cur.sandhiTone = 2;
      sandhiNotes.push('3+3 → 2+3');
    } else if (cur.char === '不' && nxt.tone === 4) {
      cur.sandhiTone = 2;
      sandhiNotes.push('不+4 → bú');
    } else if (cur.char === '一' && !isOrdinal && nxt.tone > 0) {
      const target = nxt.tone === 4 ? 2 : 4;
      if (cur.tone !== target) {
        cur.sandhiTone = target;
        sandhiNotes.push(`一+${nxt.tone} → ${target === 2 ? 'yí' : 'yì'}`);
      }
    }
  }

  const baseLabel = items.map((it) => TONE_NAMES_VI[it.tone] || 'Thanh nhẹ').join(' + ');
  const uniqueSandhi = [...new Set(sandhiNotes)];
  const fullLabel =
    uniqueSandhi.length > 0 && items.length <= 4
      ? `${baseLabel} (biến điệu ${uniqueSandhi.join(', ')})`
      : baseLabel;

  return {
    items,
    label: fullLabel || 'Thanh 1',
    hasSandhi: uniqueSandhi.length > 0
  };
}

/**
 * 12 lightweight, GPU-friendly Kawaii pastel-velvet palettes keyed by semantic theme.
 * Zero backdrop-blur and zero infinite animations so 30+ cards scroll smoothly at 60fps.
 */
export const KAWAII_ZH_THEMES = {
  sakura: {
    id: 'sakura',
    cardBg: 'bg-gradient-to-br from-[#231530] via-[#171226] to-[#131222]',
    cardBorder: 'border-pink-400/25 hover:border-pink-300/65',
    stageBg: 'bg-gradient-to-br from-pink-400/20 via-rose-300/12 to-fuchsia-400/20 border-pink-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(244,114,182,0.34) 0%, transparent 72%)',
    meaningText: 'text-pink-100',
    sparkle: '#f9a8d4'
  },
  peach: {
    id: 'peach',
    cardBg: 'bg-gradient-to-br from-[#281a24] via-[#191320] to-[#141220]',
    cardBorder: 'border-orange-300/25 hover:border-amber-300/65',
    stageBg: 'bg-gradient-to-br from-amber-300/22 via-orange-300/14 to-rose-300/20 border-amber-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(251,191,36,0.30) 0%, transparent 72%)',
    meaningText: 'text-amber-100',
    sparkle: '#fcd34d'
  },
  mint: {
    id: 'mint',
    cardBg: 'bg-gradient-to-br from-[#122626] via-[#111b24] to-[#101521]',
    cardBorder: 'border-emerald-400/25 hover:border-emerald-300/65',
    stageBg: 'bg-gradient-to-br from-emerald-300/20 via-teal-300/14 to-lime-300/18 border-emerald-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(52,211,153,0.30) 0%, transparent 72%)',
    meaningText: 'text-emerald-100',
    sparkle: '#6ee7b7'
  },
  sky: {
    id: 'sky',
    cardBg: 'bg-gradient-to-br from-[#132236] via-[#11192a] to-[#101423]',
    cardBorder: 'border-sky-400/25 hover:border-cyan-300/65',
    stageBg: 'bg-gradient-to-br from-sky-300/22 via-cyan-300/14 to-blue-400/20 border-sky-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(56,189,248,0.32) 0%, transparent 72%)',
    meaningText: 'text-sky-100',
    sparkle: '#7dd3fc'
  },
  lavender: {
    id: 'lavender',
    cardBg: 'bg-gradient-to-br from-[#1f1838] via-[#151329] to-[#111122]',
    cardBorder: 'border-violet-400/25 hover:border-violet-300/65',
    stageBg: 'bg-gradient-to-br from-violet-300/22 via-purple-300/14 to-indigo-400/20 border-violet-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(167,139,250,0.32) 0%, transparent 72%)',
    meaningText: 'text-violet-100',
    sparkle: '#c4b5fd'
  },
  lantern: {
    id: 'lantern',
    cardBg: 'bg-gradient-to-br from-[#2b151e] via-[#1d121c] to-[#15111c]',
    cardBorder: 'border-rose-400/30 hover:border-amber-300/70',
    stageBg: 'bg-gradient-to-br from-rose-400/24 via-amber-300/15 to-red-400/20 border-amber-300/40',
    stageGlow: 'radial-gradient(ellipse at center, rgba(251,113,133,0.34) 0%, transparent 72%)',
    meaningText: 'text-rose-100',
    sparkle: '#fda4af'
  },
  butter: {
    id: 'butter',
    cardBg: 'bg-gradient-to-br from-[#262119] via-[#19171e] to-[#13131f]',
    cardBorder: 'border-yellow-300/25 hover:border-yellow-200/65',
    stageBg: 'bg-gradient-to-br from-yellow-200/22 via-amber-200/14 to-orange-200/18 border-yellow-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(253,224,71,0.28) 0%, transparent 72%)',
    meaningText: 'text-yellow-100',
    sparkle: '#fde047'
  },
  berry: {
    id: 'berry',
    cardBg: 'bg-gradient-to-br from-[#241432] via-[#181228] to-[#121122]',
    cardBorder: 'border-fuchsia-400/25 hover:border-fuchsia-300/65',
    stageBg: 'bg-gradient-to-br from-fuchsia-300/22 via-pink-300/14 to-purple-300/20 border-fuchsia-300/35',
    stageGlow: 'radial-gradient(ellipse at center, rgba(232,121,249,0.30) 0%, transparent 72%)',
    meaningText: 'text-fuchsia-100',
    sparkle: '#f0abfc'
  }
};

export function getKawaiiThemeForEntry(entry) {
  const t = String(entry?.topic || '').toLowerCase();
  const pos = String(entry?.pos || '').toLowerCase();
  if (/thành ngữ|成语|lễ hội|du học|văn hóa/.test(t) || /thành ngữ|成语/.test(pos)) return KAWAII_ZH_THEMES.lantern;
  if (/ẩm thực|trái cây|đồ uống|ăn uống|thực phẩm/.test(t)) return KAWAII_ZH_THEMES.peach;
  if (/động vật|thực vật|thiên nhiên|sinh vật|khủng long|côn trùng|môi trường/.test(t)) return KAWAII_ZH_THEMES.mint;
  if (/thời gian|thời tiết|giao thông|du lịch|địa lý|biển/.test(t)) return KAWAII_ZH_THEMES.sky;
  if (/vũ trụ|khoa học|công nghệ|số đếm|toán học|hình học/.test(t)) return KAWAII_ZH_THEMES.lavender;
  if (/màu sắc|sắc màu|nghệ thuật|âm nhạc|thời trang|trang phục|đồ chơi/.test(t)) return KAWAII_ZH_THEMES.berry;
  if (/trường học|học tập|nghề nghiệp|công việc|tài chính|thương mại/.test(t)) return KAWAII_ZH_THEMES.butter;
  return KAWAII_ZH_THEMES.sakura;
}

/**
 * Split exampleZh so occurrences of target hanzi can be highlighted cleanly.
 */
export function splitExampleHighlight(exampleZh = '', hanzi = '') {
  const text = String(exampleZh || '');
  const variants = String(hanzi || '')
    .split('/')
    .map((s) => s.replace(/\s*\([^)]*\)/g, '').trim())
    .filter((s) => s.length > 0 && /[\u4e00-\u9fff]/.test(s))
    .sort((a, b) => b.length - a.length);

  if (!text || variants.length === 0) return [{ text, hit: false }];

  const escaped = variants.map((v) => v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const re = new RegExp(`(${escaped.join('|')})`, 'g');
  const parts = text.split(re).filter((p) => p.length > 0);
  if (parts.length <= 1) return [{ text, hit: false }];
  const variantSet = new Set(variants);
  return parts.map((p) => ({ text: p, hit: variantSet.has(p) }));
}
