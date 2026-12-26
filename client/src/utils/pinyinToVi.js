/**
 * PINYIN TO VIETNAMESE PHONETIC READING ENGINE V2.0 (Phiên Âm Trung -> Việt Siêu Chi Tiết)
 *
 * Nâng cấp toàn diện:
 * 1. Chuẩn hóa ngữ âm chính xác cho 410+ âm tiết Phổ Thông (khắc phục lỗi iao->eo, uo->ua, iong->ung, ue->uê...).
 * 2. Tự động nhận diện & quy đổi Biến Điệu bản xứ (Tone Sandhi: 3+3 -> 2+3, 不 + T4 -> bú, 一 + T4 -> yí / + T1,2,3 -> yì).
 * 3. Phân tích khẩu hình miệng chi tiết từng âm tiết (Thanh mẫu bật hơi/uốn lưỡi/chạm răng, Vận mẫu tròn môi ü,
 *    đặc biệt âm -i đọc "ư", thanh điệu 5 mức giai điệu kèm công thức ghép vần dễ nhớ 1 dòng).
 * 4. Hỗ trợ nhập tự do CẢ Hán tự, Pinyin có dấu VÀ Pinyin thanh số (ví dụ: "ni3 hao3 wo3 bu4 qu4").
 */

// Tone mark extraction map
const TONE_VOWEL_MAP = {
  'ā': ['a', 1], 'á': ['a', 2], 'ǎ': ['a', 3], 'à': ['a', 4],
  'ē': ['e', 1], 'é': ['e', 2], 'ě': ['e', 3], 'è': ['e', 4],
  'ī': ['i', 1], 'í': ['i', 2], 'ǐ': ['i', 3], 'ì': ['i', 4],
  'ō': ['o', 1], 'ó': ['o', 2], 'ǒ': ['o', 3], 'ò': ['o', 4],
  'ū': ['u', 1], 'ú': ['u', 2], 'ǔ': ['u', 3], 'ù': ['u', 4],
  'ǖ': ['v', 1], 'ǘ': ['v', 2], 'ǚ': ['v', 3], 'ǜ': ['v', 4],
  'ü': ['v', 0]
};

const PINYIN_TONE_MARK_TABLE = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'],
  e: ['e', 'ē', 'é', 'ě', 'è'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
  v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ'],
  ü: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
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

export const TONE_META = {
  1: {
    tone: 1,
    code: '55',
    contour: '━━',
    shortLabel: 'T1 Ngang',
    label: 'Thanh 1 (Ngang cao 55)',
    viApprox: 'Không dấu (kéo cao đều)',
    tip: 'Giữ giọng cao và thẳng đều như đang kéo 1 nốt nhạc, không hạ giọng cuối câu.'
  },
  2: {
    tone: 2,
    code: '35',
    contour: '↗',
    shortLabel: 'T2 Sắc',
    label: 'Thanh 2 (Đi lên 35 ↗)',
    viApprox: 'Giống dấu Sắc tiếng Việt',
    tip: 'Đọc vút thẳng từ giữa lên cao giống khi hỏi ngạc nhiên "Hả? / Gì cơ?".'
  },
  3: {
    tone: 3,
    code: '214',
    contour: '↘↗',
    shortLabel: 'T3 Hỏi',
    label: 'Thanh 3 (Xuống thấp 214 ↘↗)',
    viApprox: 'Giống dấu Hỏi kéo trầm',
    tip: 'Hạ giọng xuống thấp sâu trong cổ họng rồi nhích nhẹ lên (khi đứng trước chữ khác chỉ đọc nửa thấp).'
  },
  4: {
    tone: 4,
    code: '51',
    contour: '↘',
    shortLabel: 'T4 Mạnh',
    label: 'Thanh 4 (Giáng mạnh 51 ↘)',
    viApprox: 'Giống dấu Nặng rơi nhanh, dứt khoát',
    tip: 'Đọc ngắn, mạnh và thả rơi dứt khoát từ trên cao xuống giống giọng ra lệnh.'
  },
  0: {
    tone: 0,
    code: '•',
    contour: '•',
    shortLabel: 'Thanh nhẹ',
    label: 'Thanh nhẹ (Ngắn & nhẹ •)',
    viApprox: 'Đọc lướt nhẹ, không nhấn',
    tip: 'Đọc cực ngắn và nhẹ bằng nửa âm bình thường, thả lỏng giọng.'
  }
};

export const MANDARIN_TONE_GUIDE = [
  TONE_META[1],
  TONE_META[2],
  TONE_META[3],
  TONE_META[4],
  TONE_META[0]
];

export const SANDHI_RULES_GUIDE = [
  {
    id: 'sandhi_33',
    title: 'Hai Thanh 3 đi liền nhau (3 + 3 → 2 + 3)',
    formula: 'nǐ (3) + hǎo (3)  →  đọc thật: ní (2) + hảo (3)',
    example: '你好 (nǐ hǎo → ní-hảo) • 很好 (hěn hǎo → hấn-hảo) • 水果 (shuǐguǒ → suấy-cuổ)',
    tip: 'Chữ Thanh 3 đứng trước tự động đổi lên thành dấu Sắc (Thanh 2) để đọc trôi chảy, không bị nghẹn cổ.'
  },
  {
    id: 'sandhi_bu',
    title: 'Biến điệu chữ 不 (bù - không)',
    formula: 'bù (4) + Thanh 4  →  đọc thật: bú (2) + Thanh 4',
    example: '不是 (bù shì → pú sự) • 不要 (bù yào → pú yạo) • 不对 (bù duì → pú tuậy)',
    tip: 'Khi 不 đứng ngay trước một chữ Thanh 4, đổi sang đọc thành "pú" (dấu Sắc). Đứng trước Thanh 1/2/3 vẫn đọc "pụ".'
  },
  {
    id: 'sandhi_yi',
    title: 'Biến điệu chữ 一 (yī - một)',
    formula: 'yī + Thanh 4 → yí (í)  |  yī + Thanh 1/2/3 → yì (ị)',
    example: '一个 (yī gè → í cợ) • 一定 (yī dìng → í tịnh) • 一天 (yī tiān → ị thiên) • 一起 (yī qǐ → ị chỉ)',
    tip: 'Khi đếm số (一二三) hoặc số thứ tự (第一) vẫn đọc ngang "i". Khi ghép lượng từ/từ ghép sẽ đổi thanh theo chữ đứng sau.'
  }
];

function applyViTone(syllable, tone) {
  if (!syllable) return '';
  // Tone 1 (flat) & Tone 0 (light) keep base syllable clean without Vietnamese tone diacritics
  if (tone === 0 || tone === 1) return syllable;
  const col = tone === 2 ? 1 : tone === 3 ? 2 : tone === 4 ? 3 : 0;

  // 1. Vowels with circumflex/breve/horn ALWAYS carry the Vietnamese tone mark (â ê ô ơ ư ă)
  // Covers: uô, iê, iêu, uyê, uyên, uây, uân, ân, âng, ơ(r), ư...
  const specialOrder = ['â', 'ê', 'ô', 'ơ', 'ư', 'ă'];
  for (const ch of specialOrder) {
    const idx = syllable.indexOf(ch);
    if (idx !== -1) {
      return syllable.slice(0, idx) + VI_TONE_TABLE[ch][col] + syllable.slice(idx + 1);
    }
  }

  // 2. Diphthongs / triphthongs with clear main vowel nucleus
  // - "iung" (xióng -> xiúng, qióng -> chiúng): mark on 'u'
  if (syllable.includes('iung')) {
    const idx = syllable.indexOf('iung') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['u'][col] + syllable.slice(idx + 1);
  }
  // - "...ao" or "...iao" (hǎo -> hảo, xiǎo -> xiảo, jiào -> chiạo): mark on 'a'
  if (syllable.endsWith('o') && syllable.length >= 2 && /[ae]/.test(syllable[syllable.length - 2])) {
    const idx = syllable.length - 2;
    const c = syllable[idx];
    return syllable.slice(0, idx) + VI_TONE_TABLE[c][col] + syllable.slice(idx + 1);
  }
  // - "oa" (hoa -> hóa/hỏa/họa, oan -> oán, oang -> oáng, oai -> oại): mark on 'a'
  if (syllable.includes('oa')) {
    const idx = syllable.indexOf('oa') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['a'][col] + syllable.slice(idx + 1);
  }
  // - "uy" / "uyn" (xuy -> xúy/xuỷ/xuỵ, yún -> uýn): mark on 'y'
  if (syllable.includes('uy')) {
    const idx = syllable.indexOf('uy') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['y'][col] + syllable.slice(idx + 1);
  }
  // - "ia" / "iang" (xià -> xiạ, jiǎ -> chiả, xiǎng -> xiảng): in Mandarin 'i' is glide [j], 'a' is nucleus!
  if (syllable.includes('ia')) {
    const idx = syllable.indexOf('ia') + 1;
    return syllable.slice(0, idx) + VI_TONE_TABLE['a'][col] + syllable.slice(idx + 1);
  }
  // - "ua" (non-qu, e.g. hua -> húa/hủa, shua -> sua): mark on 'a' in Mandarin [wa]
  if (syllable.includes('ua')) {
    const idx = syllable.indexOf('ua') + 1;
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

  const nuclei = ['a', 'o', 'e', 'i', 'u', 'y'];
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

const INITIAL_COACH = {
  b: { vi: 'p (không bật hơi)', tags: [], tip: 'Khép 2 môi rồi mở nhẹ như "p" nhẹ (giữa b và p tiếng Việt), KHÔNG đẩy hơi mạnh.' },
  p: { vi: 'ph (bật hơi mạnh)', tags: ['💨 Bật hơi'], tip: 'Khép 2 môi rồi bật mạnh luồng hơi gió ra ngoài như "ph/p-h" (tờ giấy trước miệng sẽ bay).' },
  m: { vi: 'm', tags: [], tip: 'Đọc tự nhiên giống chữ "m" tiếng Việt.' },
  f: { vi: 'ph', tags: [], tip: 'Răng trên chạm nhẹ môi dưới giống "ph" tiếng Việt.' },
  d: { vi: 't (không bật hơi)', tags: [], tip: 'Đầu lưỡi chạm chân răng trên giống "t" tiếng Việt, KHÔNG bật hơi gió.' },
  t: { vi: 'th (bật hơi mạnh)', tags: ['💨 Bật hơi'], tip: 'Đọc như "th" tiếng Việt nhưng đẩy luồng hơi gió mạnh rõ ràng.' },
  n: { vi: 'n', tags: [], tip: 'Đọc tự nhiên giống chữ "n" tiếng Việt.' },
  l: { vi: 'l', tags: [], tip: 'Đọc tự nhiên giống chữ "l" tiếng Việt.' },
  g: { vi: 'c / k (không bật hơi)', tags: [], tip: 'Đọc giống "c/k" tiếng Việt nhưng phát nhẹ sâu cuống họng, không bật hơi.' },
  k: { vi: 'kh (bật hơi mạnh)', tags: ['💨 Bật hơi'], tip: 'Đọc giống "kh" nhưng dứt khoát và đẩy mạnh luồng hơi từ cuống họng.' },
  h: { vi: 'h (xát nhẹ cổ họng)', tags: [], tip: 'Đọc giữa "h" và "kh" nhẹ của tiếng Việt, có ma sát nhẹ ở cuống họng.' },
  j: { vi: 'ch nhẹ (không hơi)', tags: [], tip: 'Mặt lưỡi áp sát vòm miệng, cười nhẹ môi, đọc như "ch" nhẹ KHÔNG bật hơi.' },
  q: { vi: 'ch (bật hơi mạnh)', tags: ['💨 Bật hơi'], tip: 'Khẩu hình giống "j" (mặt lưỡi chạm vòm miệng) nhưng BẬT HƠI GIÓ MẠNH "ch-h".' },
  x: { vi: 'x nhẹ', tags: [], tip: 'Cười nhẹ, mặt lưỡi nâng sát vòm miệng, thổi âm "x" thật mảnh và nhẹ.' },
  zh: { vi: 'tr (uốn lưỡi)', tags: ['👅 Uốn lưỡi'], tip: 'Cong đầu lưỡi lên chạm vòm miệng giống "tr" chuẩn, KHÔNG bật hơi.' },
  ch: { vi: 'ch (uốn lưỡi + bật hơi)', tags: ['👅 Uốn lưỡi', '💨 Bật hơi'], tip: 'Cong đầu lưỡi lên vòm miệng như "zh" nhưng BẬT MẠNH LUỒNG HƠI ra ngoài.' },
  sh: { vi: 's (uốn lưỡi)', tags: ['👅 Uốn lưỡi'], tip: 'Cong đầu lưỡi lên vòm miệng, đọc như "s" nặng tiếng Việt.' },
  r: { vi: 'r (uốn lưỡi êm)', tags: ['👅 Uốn lưỡi'], tip: 'Cong đầu lưỡi lên vòm miệng, không rung lưỡi như "r" Việt mà êm gần giữa "r" và "d".' },
  z: { vi: 'ch/d (đầu lưỡi thẳng)', tags: ['🦷 Chạm răng'], tip: 'Đầu lưỡi đặt thẳng sau răng cửa (KHÔNG uốn lưỡi), đọc giống "ch/tr" nhẹ không hơi.' },
  c: { vi: 'x/ch (chạm răng + bật hơi)', tags: ['🦷 Chạm răng', '💨 Bật hơi'], tip: 'Đầu lưỡi thẳng sau răng cửa, bật mạnh hơi gió nghe như "t-x" sắc gọn.' },
  s: { vi: 'x (đầu lưỡi thẳng)', tags: ['🦷 Chạm răng'], tip: 'Đầu lưỡi thẳng gần khe răng, thổi hơi "x" thanh gọn như tiếng Việt.' },
  y: { vi: 'âm mở i / y', tags: [], tip: 'Âm tiết mở bắt đầu bằng bán nguyên âm "i/y" nhẹ nhàng.' },
  w: { vi: 'âm mở u / oa', tags: [], tip: 'Âm tiết mở bắt đầu bằng tròn môi "u/w" nhẹ nhàng.' },
  '': { vi: 'không thanh mẫu', tags: [], tip: 'Đọc thẳng vào nguyên âm chính, rõ và gọn.' }
};

function getFinalCoach(init, fin) {
  // Special apical -i after z/c/s/zh/ch/sh/r
  if (fin === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(init)) {
    return {
      vi: 'ư (khép lưỡi)',
      tags: ['🔊 Đọc là "ư"'],
      tip: 'KHÔNG đọc là "i"! Giữ nguyên vị trí lưỡi của thanh mẫu rồi phát âm "ư" gọn.'
    };
  }
  // Rounded ü-series (ü, yu, ju, qu, xu, lü, nü)
  const isUmlautContext =
    fin === 'v' || fin === 've' || fin === 'van' || fin === 'vn' ||
    (['j', 'q', 'x', 'y'].includes(init) && ['u', 'ue', 'uan', 'un'].includes(fin));
  if (isUmlautContext) {
    const mapUmlaut = {
      u: { vi: 'uy (tròn môi ü)', tip: 'Chu môi tròn nhỏ như đang huýt sáo chữ "u", nhưng lưỡi phát âm "i/uy".' },
      v: { vi: 'uy (tròn môi ü)', tip: 'Chu môi tròn nhỏ như đang huýt sáo chữ "u", nhưng lưỡi phát âm "i/uy".' },
      ue: { vi: 'uyê (tròn môi)', tip: 'Bắt đầu bằng môi tròn chữ "uy" rồi mở nhanh sang "ê" (xué → xuyế, yuè → uyệ).' },
      ve: { vi: 'uyê (tròn môi)', tip: 'Bắt đầu bằng môi tròn chữ "uy" rồi mở nhanh sang "ê".' },
      uan: { vi: 'uyên (tròn môi)', tip: 'Chu môi "uy" rồi lướt sang "ên" (yuán → uyến, quán → chuyến).' },
      van: { vi: 'uyên (tròn môi)', tip: 'Chu môi "uy" rồi lướt sang "ên".' },
      un: { vi: 'uyn (tròn môi)', tip: 'Chu môi "uy" rồi khép mũi trước "-n" (yún → uýn, jūn → chuyn).' },
      vn: { vi: 'uyn (tròn môi)', tip: 'Chu môi "uy" rồi khép mũi trước "-n".' }
    };
    const m = mapUmlaut[fin] || { vi: 'uy (tròn môi)', tip: 'Chu môi tròn nhỏ giữ suốt âm.' };
    return { vi: m.vi, tags: ['👄 Tròn môi ü'], tip: m.tip };
  }

  const FINAL_TIPS = {
    a: ['a', 'Mở miệng rộng tự nhiên như chữ "a" tiếng Việt.'],
    o: ['uô / ô', 'Tròn môi vừa phải, lướt nhẹ từ "u" sang "ô" (bo → puô, wo → uô).'],
    e: ['ơ', 'Thả lỏng môi, kéo nhẹ khóe miệng sang hai bên đọc như "ơ/ưa" gọn.'],
    er: ['ơ (uốn lưỡi)', 'Đọc "ơ" đồng thời cuộn nhẹ đầu lưỡi lên (èr → ợ(r)).'],
    i: ['i', 'Kéo nhẹ khóe miệng như đang cười, đọc rõ chữ "i".'],
    u: ['u', 'Chu môi tròn đẩy ra trước như chữ "u" tiếng Việt.'],
    ai: ['ai', 'Đọc liền "a" lướt nhanh sang "i" giống "ai" tiếng Việt.'],
    ei: ['ây', 'Đọc như "ây" (mèi → mậy, fēi → phây).'],
    ao: ['ao', 'Mở rộng "a" rồi khép tròn môi sang "o" giống "ao".'],
    ou: ['âu', 'Đọc gọn giống vần "âu" tiếng Việt (hòu → hậu, zǒu → chẩu).'],
    an: ['an', 'Âm mũi trước: kết thúc bằng đầu lưỡi chạm chân răng trên (-n).'],
    en: ['ân', 'Âm mũi trước: đọc như "ân" tiếng Việt (hěn → hẩn, rén → rấn).'],
    ang: ['ang', 'Âm mũi sau: mở sâu họng ngân vang cuối vần "-ng".'],
    eng: ['âng', 'Âm mũi sau: đọc như "âng" ngân nhẹ ở cuống họng (péng → phấng).'],
    ong: ['ung', 'Tròn môi đọc giữa "ung" và "ông" tiếng Việt (zhōng → trung).'],
    ia: ['ia', 'Lướt nhanh "i" sang "a" rõ ràng (jiā → chia, xià → xiạ).'],
    iao: ['iao', 'Lướt nhanh "i" sang "ao" tròn gọn (xiǎo → xiảo, jiào → chiạo).'],
    ie: ['iê', 'Lướt nhanh "i" sang "ê" (xiè → xiệ, jiě → chiể).'],
    iu: ['iêu', 'Viết tắt của iou: đọc tròn như "iêu" (liú → liếu, jiǔ → chiểu).'],
    ian: ['iên', 'Đọc giống "iên" tiếng Việt (tiān → thiên, jiàn → chiện), KHÔNG đọc là "i-an".'],
    in: ['in', 'Âm mũi trước: đọc gọn như "in" (xīn → xin, jīn → chin).'],
    iang: ['iang', 'Lướt "i" sang "ang" mở rộng cuống họng (xiǎng → xiảng).'],
    ing: ['inh', 'Âm mũi sau: đọc như "inh" ngân nhẹ (míng → mính, tīng → thinh).'],
    iong: ['iung', 'Lướt "i" sang "ung" tròn môi (xióng → xiúng, qióng → chiúng).'],
    ua: ['oa / ua', 'Tròn môi "u" rồi mở rộng sang "a" (huā → hoa, guā → qua).'],
    uo: ['uô', 'Tròn môi "u" lướt sang "ô" (guó → cuố, duō → tuô, shuō → suô).'],
    uai: ['oai', 'Tròn môi "u" lướt nhanh "ai" (kuài → khoại, shuài → soại).'],
    ui: ['uây', 'Viết tắt của uei: đọc như "uây" (shuǐ → suẩy, duì → tuậy).'],
    uan: ['oan', 'Tròn môi "u" lướt sang "an" (huān → hoan, guān → quan).'],
    un: ['uân', 'Viết tắt của uen: đọc như "uân" (chūn → chuân, lún → luấn).'],
    uang: ['oang', 'Tròn môi "u" lướt sang "ang" vang sâu (huáng → hoáng, guāng → quang).'],
    ueng: ['uâng', 'Tròn môi "u" lướt sang "âng" (wēng → uâng).']
  };
  const entry = FINAL_TIPS[fin];
  if (entry) {
    const tags = [];
    if (fin.endsWith('ng')) tags.push('🔔 Mũi sau -ng');
    return { vi: entry[0], tags, tip: entry[1] };
  }
  return { vi: fin || '', tags: [], tip: 'Đọc rõ nguyên âm chính và giữ đúng trường độ thanh điệu.' };
}

// Map normalized (initial + final) to ultra-accurate Vietnamese phonetic spelling
function convertNormalizedSyllable(init, fin) {
  // 1. Special zero-initial y / w forms
  if (init === 'y') {
    if (fin === 'i' || fin === '') return 'i';
    if (fin === 'in') return 'in';
    if (fin === 'ing') return 'inh';
    if (fin === 'u' || fin === 'v') return 'uy'; // yu = ü
    if (fin === 'ue' || fin === 've') return 'uyê'; // yue = üe -> uyệ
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

  // 2. Retroflex/alveolar apical -i -> "ư" (zhi, chi, shi, ri, zi, ci, si)
  if (fin === 'i' && ['zh', 'ch', 'sh', 'r', 'z', 'c', 's'].includes(init)) {
    return INITIAL_TO_VI[init] + 'ư';
  }

  // 3. Palatal j/q/x + i-series / ü-series (accurate glides: iao->iao, iong->iung, ue->uyê)
  if (['j', 'q', 'x'].includes(init)) {
    const viInit = INITIAL_TO_VI[init];
    if (fin === 'u' || fin === 'v') return viInit + 'uy';
    if (fin === 'ue' || fin === 've') return viInit + 'uyê';
    if (fin === 'uan' || fin === 'van') return viInit + 'uyên';
    if (fin === 'un' || fin === 'vn') return viInit + 'uyn';
    if (fin === 'iang') return viInit + 'iang';
    if (fin === 'ia') return viInit + 'ia';
    if (fin === 'iao') return viInit + 'iao';
    if (fin === 'ie') return viInit + 'iê';
    if (fin === 'iu') return viInit + 'iêu';
    if (fin === 'ian') return viInit + 'iên';
    if (fin === 'iong') return viInit + 'iung';
    if (fin === 'ing') return viInit + 'inh';
    if (fin === 'in') return viInit + 'in';
    if (fin === 'i') return viInit + 'i';
  }

  // 4. n / l with v (ü)
  if (fin === 'v' || fin === 've') {
    return INITIAL_TO_VI[init] + (fin === 'v' ? 'uy' : 'uyê');
  }

  // 5. General finals (upgraded: iao -> iao, uo -> uô, iong -> iung)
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
    iao: 'iao',
    ie: 'iê',
    iu: 'iêu',
    ian: 'iên',
    in: 'in',
    iang: 'iang',
    ing: 'inh',
    iong: 'iung',
    ua: 'oa',
    uo: 'uô',
    uai: 'oai',
    ui: 'uây',
    uan: 'oan',
    un: 'uân',
    uang: 'oang',
    ueng: 'uâng'
  };

  let viInit = INITIAL_TO_VI[init] ?? '';
  let viFin = FINAL_MAP[fin] || fin;

  // Orthographic polish for Vietnamese reading naturalness
  if (init === 'b' || init === 'p' || init === 'm' || init === 'f') {
    if (fin === 'o') viFin = 'uô'; // bo -> puô, po -> phuô, mo -> muô, fo -> phuô
  }
  if (viInit === 'c') {
    // Use 'qu' for g+ua/uan/uang/uai/ui/un (qua, quan, quang, quai, quây, quân) & keep 'cuô' for guo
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
 * Convert tone-numbered Pinyin (e.g. "ni3 hao3 wo3 bu4 qu4 lv4") to proper tone-marked Pinyin ("nǐ hǎo wǒ bù qù lǜ").
 * Safe no-op on already tone-marked Pinyin or pure Hanzi strings.
 */
export function convertNumberedPinyinToToneMarks(input) {
  if (!input) return '';
  return String(input).replace(/([a-zA-ZüÜ:]+)([1-5])/g, (full, rawBase, toneDigit) => {
    // Preserve uppercase level/product codes like A1, B2, C1, F1, L1, HSK1
    if (/^[A-Z]+[1-5]$/.test(full)) return full;
    const tone = Number(toneDigit);
    const cleaned = rawBase.replace(/u:/gi, (m) => (m[0] === 'U' ? 'Ü' : 'ü'));
    const lower = cleaned.toLowerCase();
    // Avoid touching non-vowel tokens or invalid syllables
    if (lower.length < 1 || !/[aeiouvü]/.test(lower)) return full;
    if (!isValidPlainPinyinSyllable(lower.replace(/v/g, 'ü'))) {
      return full;
    }
    const isCap = rawBase[0] === rawBase[0].toUpperCase() && rawBase[0] !== rawBase[0].toLowerCase();
    const baseLower = lower.replace(/v/g, 'ü');
    if (tone === 5) {
      return isCap ? baseLower.charAt(0).toUpperCase() + baseLower.slice(1) : baseLower;
    }
    // Standard Pinyin tone placement rule: a/e > ou(o) > last vowel
    let markIdx = -1;
    if (baseLower.includes('a')) markIdx = baseLower.indexOf('a');
    else if (baseLower.includes('e')) markIdx = baseLower.indexOf('e');
    else if (baseLower.includes('ou')) markIdx = baseLower.indexOf('o');
    else {
      for (let i = baseLower.length - 1; i >= 0; i -= 1) {
        if ('iouü'.includes(baseLower[i])) {
          markIdx = i;
          break;
        }
      }
    }
    if (markIdx < 0) return full;
    const ch = baseLower[markIdx];
    const markedChar = PINYIN_TONE_MARK_TABLE[ch]?.[tone] || ch;
    const result = baseLower.slice(0, markIdx) + markedChar + baseLower.slice(markIdx + 1);
    return isCap ? result.charAt(0).toUpperCase() + result.slice(1) : result;
  });
}

function formatViWithCap(baseVi, tone, isCap) {
  const toned = applyViTone(baseVi, tone);
  return isCap && toned ? toned.charAt(0).toUpperCase() + toned.slice(1) : toned;
}

/**
 * Convert a single tone-marked Pinyin syllable (e.g. "xiǎo", "lǜ", "rén") into
 * ultra-detailed Vietnamese phonetic reading + full mouth-shape/articulation guide.
 */
export function convertPinyinSyllableToVi(rawSyllable) {
  if (!rawSyllable) return { text: '', tone: 0, base: '' };
  const orig = String(rawSyllable).trim();
  if (!orig) return { text: '', tone: 0, base: '' };

  // Detect standalone English/alphanumeric tokens inside mixed sentences (e.g. "F1", "AI", "3D", "2B", "C")
  if (/^[0-9]+$/.test(orig) || (/^[A-Z0-9-]+$/.test(orig) && orig.length <= 4)) {
    return { text: orig, tone: 0, base: orig, isLiteral: true };
  }

  const normalizedOrig = /[1-5]$/.test(orig) ? convertNumberedPinyinToToneMarks(orig) : orig;
  const isCap = /^[A-ZÁÀẢÃẠĂẮẰẲẴẶÂẤẦẨẪẬÉÈẺẼẸÊẾỀỂỄỆÍÌỈĨỊÓÒỎÕỌÔỐỒỔỖỘƠỚỜỞỠỢÚÙỦŨỤƯỨỪỬỮỰĀÁǍÀĒÉĚÈĪÍǏÌŌÓǑÒŪÚǓÙǕǗǙǛ]/.test(normalizedOrig);
  let lower = normalizedOrig.toLowerCase();

  // Handle erhua trailing 'r' like yíhuìr / hǎowánr / yìdiǎnr / xīnyǎnr (skip standalone 'er')
  let erhua = false;
  if (lower.length > 2 && lower.endsWith('r') && !['er', 'ēr', 'ér', 'ěr', 'èr'].includes(lower)) {
    const stripped = lower.slice(0, -1);
    if (isValidPlainPinyinSyllable(stripped)) {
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

  const baseVi = convertNormalizedSyllable(init, fin) + (erhua ? '(r)' : '');
  const formatted = formatViWithCap(baseVi, detectedTone, isCap);
  const initCoach = INITIAL_COACH[init] || INITIAL_COACH[''];
  const finCoach = getFinalCoach(init, fin);
  const toneMeta = TONE_META[detectedTone] || TONE_META[0];
  const tags = [...initCoach.tags, ...finCoach.tags];
  if (erhua) tags.push('👅 Uốn lưỡi -r');

  const initPart = init ? `${init} (${initCoach.vi})` : '';
  const finPart = fin ? `${fin.replace(/v/g, 'ü')} (${finCoach.vi})` : '';
  const joinParts = [initPart, finPart].filter(Boolean).join(' + ');
  const easyFormula = `${joinParts ? `${joinParts} + ` : ''}${toneMeta.shortLabel} = "${formatted}"`;

  return {
    text: formatted,
    tone: detectedTone,
    base: baseVi,
    plain,
    isCap,
    initial: init,
    final: fin.replace(/v/g, 'ü'),
    initialVi: initCoach.vi,
    initialTip: initCoach.tip,
    finalVi: finCoach.vi,
    finalTip: finCoach.tip,
    toneLabel: toneMeta.label,
    toneShortLabel: toneMeta.shortLabel,
    toneContour: toneMeta.contour,
    toneCode: toneMeta.code,
    toneTip: toneMeta.tip,
    tags,
    easyFormula
  };
}

// List of all known Pinyin finals/initials to split glued Pinyin words accurately
const PINYIN_SYLLABLE_REGEX = /((?:zh|ch|sh|[bpmfdtnlgkhjqxzcsryw])?(?:[aāáǎàeēéěèoōóǒò]+[iuo]?n?g?|[iīíǐìuūúǔùüǖǘǚǜ]+(?:ng|n|[aāáǎàeēéěèoōóǒò]+n?g?)?|r)(?:r(?![aāáǎàeēéěèiīíǐìoōóǒòuūúǔùüǖǘǚǜ]))?)/gi;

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
  let toneMarkCount = 0;
  const lower = s.toLowerCase();
  for (let idx = 0; idx < lower.length; idx += 1) {
    const ch = lower[idx];
    const mapped = TONE_VOWEL_MAP[ch];
    if (mapped) {
      plain += mapped[0];
      if (mapped[1] > 0) toneMarkCount += 1;
    } else {
      plain += ch;
    }
  }
  let valid = false;
  // A single Mandarin Pinyin syllable can NEVER carry more than 1 tone-marked vowel (fixes shíèr -> shí + èr)
  if (plain && toneMarkCount <= 1) {
    if (plain === 'er') {
      valid = true;
    } else {
      const checkErhua = (cand) => {
        for (let k = 0; k < VALID_INITIALS.length; k += 1) {
          const init = VALID_INITIALS[k];
          if (cand.startsWith(init)) {
            const fin = cand.slice(init.length);
            if (!fin && (init === 'y' || init === 'w')) return false;
            // Retroflex/alveolar sibilants NEVER combine with palatal i-glides (ie/ia/iao/ian/iang/in/ing/iong/iu)
            if (
              (init === 'zh' || init === 'ch' || init === 'sh' || init === 'r' || init === 'z' || init === 'c' || init === 's') &&
              fin.length > 1 &&
              fin[0] === 'i'
            ) {
              return false;
            }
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

  const marked = /[1-5]/.test(key) ? convertNumberedPinyinToToneMarks(key) : key;
  const apostropheParts = marked.split(/[’']/);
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

const ORDINAL_PREV_PINYIN = new Set(['dì', 'shí', 'èr', 'sān', 'sì', 'wǔ', 'liù', 'qī', 'bā', 'jiǔ', 'bǎi', 'qiān']);
const ORDINAL_PREV_HANZI = new Set(['第', '十', '二', '三', '四', '五', '六', '七', '八', '九', '百', '千']);

/**
 * Apply authentic Mandarin Tone Sandhi across an array of converted syllable items
 * belonging to the same clause (resets across punctuation).
 */
export function applyMandarinToneSandhiToItems(items = []) {
  if (!Array.isArray(items) || items.length === 0) return items;

  const out = items.map((it) => ({
    ...it,
    spokenTone: it.tone,
    spokenContour: it.toneContour || (TONE_META[it.tone]?.contour ?? '•'),
    spokenVi: it.vi ?? it.text ?? '',
    sandhiApplied: false,
    sandhiNote: '',
    isHalfThird: false,
    halfThirdNote: ''
  }));

  for (let i = 0; i < out.length - 1; i += 1) {
    const cur = out[i];
    const nxt = out[i + 1];
    if (!cur || !nxt || cur.isPunct || nxt.isPunct || cur.isLiteral || nxt.isLiteral) continue;
    if (cur.clauseBreakAfter) continue;

    const prev = i > 0 ? out[i - 1] : null;
    const curPlain = cur.plain || '';
    const curChar = cur.char || '';
    const hasExactHanzi = Boolean(curChar && /[\u4E00-\u9FFF]/.test(curChar));

    // Rule 1: 不 (bù, tone 4) before another Tone 4 -> bú (tone 2)
    if (curPlain === 'bu' && cur.tone === 4 && nxt.tone === 4 && (!hasExactHanzi || curChar === '不')) {
      const shiftedVi = formatViWithCap(cur.base, 2, cur.isCap);
      cur.spokenTone = 2;
      cur.spokenContour = TONE_META[2].contour;
      cur.spokenVi = shiftedVi;
      cur.sandhiApplied = true;
      cur.sandhiNote = `Biến điệu 不: "${cur.pinyin}" đứng trước Thanh 4 ("${nxt.pinyin}") → đọc thành Thanh 2 "${shiftedVi}" (bú)`;
      cur.tags = Array.from(new Set([...(cur.tags || []), '🔄 Biến điệu 不']));
      continue;
    }

    // Rule 2: 一 (yī, tone 1) sandhi (skip ordinals like 第一 / 十一)
    const isOrdinalContext = Boolean(
      prev && (
        (prev.char && ORDINAL_PREV_HANZI.has(prev.char)) ||
        (prev.pinyin && ORDINAL_PREV_PINYIN.has(prev.pinyin.toLowerCase()))
      )
    );
    if (curPlain === 'yi' && cur.tone === 1 && !isOrdinalContext && (!hasExactHanzi || curChar === '一')) {
      const isNeutralGe = nxt.tone === 0 && (nxt.char === '个' || nxt.plain === 'ge');
      if (nxt.tone === 4 || isNeutralGe) {
        const shiftedVi = formatViWithCap(cur.base, 2, cur.isCap);
        cur.spokenTone = 2;
        cur.spokenContour = TONE_META[2].contour;
        cur.spokenVi = shiftedVi;
        cur.sandhiApplied = true;
        cur.sandhiNote = `Biến điệu 一: "${cur.pinyin}" đứng trước Thanh 4 ("${nxt.pinyin}") → đọc thành Thanh 2 "${shiftedVi}" (yí)`;
        cur.tags = Array.from(new Set([...(cur.tags || []), '🔄 Biến điệu 一']));
        continue;
      }
      if (nxt.tone === 1 || nxt.tone === 2 || nxt.tone === 3) {
        const shiftedVi = formatViWithCap(cur.base, 4, cur.isCap);
        cur.spokenTone = 4;
        cur.spokenContour = TONE_META[4].contour;
        cur.spokenVi = shiftedVi;
        cur.sandhiApplied = true;
        cur.sandhiNote = `Biến điệu 一: "${cur.pinyin}" đứng trước Thanh ${nxt.tone} ("${nxt.pinyin}") → đọc thành Thanh 4 "${shiftedVi}" (yì)`;
        cur.tags = Array.from(new Set([...(cur.tags || []), '🔄 Biến điệu 一']));
        continue;
      }
    }

    // Rule 3: Tone 3 + Tone 3 -> Tone 2 + Tone 3 (nǐ hǎo -> ní hảo)
    if (cur.tone === 3 && nxt.tone === 3) {
      const shiftedVi = formatViWithCap(cur.base, 2, cur.isCap);
      cur.spokenTone = 2;
      cur.spokenContour = TONE_META[2].contour;
      cur.spokenVi = shiftedVi;
      cur.sandhiApplied = true;
      cur.sandhiNote = `Biến điệu 3+3: "${cur.pinyin}" đứng trước Thanh 3 ("${nxt.pinyin}") → đọc vút lên thành Thanh 2 "${shiftedVi}"`;
      cur.tags = Array.from(new Set([...(cur.tags || []), '🔄 Biến điệu 3+3']));
      continue;
    }

    // Rule 4 (Prosodic Coaching): Half-Third Tone (21) when Tone 3 precedes Tone 1, 2, 4, or Neutral
    if (cur.tone === 3 && nxt.tone !== 3) {
      cur.isHalfThird = true;
      cur.halfThirdNote = `Nửa Thanh 3 (21): "${cur.pinyin}" đứng trước "${nxt.pinyin}" nên chỉ hạ giọng trầm gọn rồi nối sang chữ sau, không hất đuôi lên.`;
    }
  }

  return out;
}

/**
 * Convert an entire Pinyin phrase or sentence into natural Vietnamese phonetic reading!
 * Automatically supports Tone Sandhi (nǐ hǎo -> ní-hảo, bù shì -> pú sự, yī gè -> í cợ)
 * and tone-numbered Pinyin ("ni3 hao3").
 */
export function convertPinyinSentenceToVi(pinyinSentence, options = {}) {
  if (!pinyinSentence) return '';
  const raw = String(pinyinSentence).trim();
  if (!raw) return '';
  const text = /[1-5]/.test(raw) ? convertNumberedPinyinToToneMarks(raw) : raw;
  const applySandhi = options?.applySandhi !== false;
  const hanziChars = options?.hanziContext
    ? Array.from(String(options.hanziContext)).filter((c) => /[\u4E00-\u9FFF]/.test(c))
    : [];

  // Tokenize keeping whitespace, punctuation, numbers, CJK, Latin tokens intact
  const tokens = text.split(/(\s+|[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+)/);

  // Build syllable stream across tokens so sandhi works across spaces (e.g. "nǐ hǎo", "bù shì", "yī gè")
  const flatSyllables = [];
  const tokenSlots = [];
  let charCursor = 0;

  for (let tIdx = 0; tIdx < tokens.length; tIdx += 1) {
    const tok = tokens[tIdx];
    if (!tok) continue;
    if (/^\s+$/.test(tok)) {
      tokenSlots.push({ kind: 'raw', text: tok });
      continue;
    }
    if (/^[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+$/.test(tok)) {
      if (flatSyllables.length > 0) flatSyllables[flatSyllables.length - 1].clauseBreakAfter = true;
      tokenSlots.push({ kind: 'raw', text: tok });
      continue;
    }
    if (/^[0-9]+$/.test(tok) || (/^[A-Z0-9-]+$/.test(tok) && tok.length <= 4)) {
      tokenSlots.push({ kind: 'raw', text: tok });
      continue;
    }

    const subWords = tok.includes('-') ? tok.split('-') : [tok];
    const wordRefGroups = [];
    for (const sub of subWords) {
      if (!sub) continue;
      if (/^[0-9]+$/.test(sub) || (/^[A-Z0-9]+$/.test(sub) && sub.length <= 3)) {
        wordRefGroups.push({ literal: sub });
        continue;
      }
      const sylls = splitPinyinWordToSyllables(sub);
      const indices = [];
      for (const syl of sylls) {
        const conv = convertPinyinSyllableToVi(syl);
        const idx = flatSyllables.length;
        flatSyllables.push({
          ...conv,
          pinyin: syl,
          vi: conv.text,
          char: hanziChars[charCursor] || ''
        });
        charCursor += 1;
        indices.push(idx);
      }
      wordRefGroups.push({ indices });
    }
    tokenSlots.push({ kind: 'word', groups: wordRefGroups, hadHyphen: tok.includes('-') });
  }

  const resolvedSyllables = applySandhi ? applyMandarinToneSandhiToItems(flatSyllables) : flatSyllables;

  return tokenSlots
    .map((slot) => {
      if (slot.kind === 'raw') return slot.text;
      const joined = slot.groups.map((g) => {
        if (g.literal) return g.literal;
        return g.indices
          .map((idx) => {
            const s = resolvedSyllables[idx];
            return (applySandhi ? s.spokenVi : s.vi) || s.text || '';
          })
          .join('-');
      });
      return joined.join(slot.hadHyphen ? ' ' : '');
    })
    .join('')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Extract rich syllable-by-syllable reading pills for a Chinese word + its Pinyin
 * Includes Tone Sandhi, mouth-shape coaching, aspiration/retroflex/rounded-lips tags, and easy formula!
 */
export function getCharacterReadingBreakdown(hanziWord = '', pinyinWord = '') {
  const primaryHanzi = String(hanziWord).split('/')[0].trim();
  const primaryPinyinRaw = String(pinyinWord).split('/')[0].trim();
  const primaryPinyin = /[1-5]/.test(primaryPinyinRaw)
    ? convertNumberedPinyinToToneMarks(primaryPinyinRaw)
    : primaryPinyinRaw;
  if (!primaryPinyin) return [];

  const chars = Array.from(primaryHanzi).filter((c) => /[\u4E00-\u9FFF]/.test(c));
  const rawTokens = primaryPinyin.replace(/[’']/g, "'").split(/[\s-]+/).filter(Boolean);
  const syllables = [];
  for (const t of rawTokens) {
    // Preserve clause breaks on punctuation attached to tokens
    const clean = t.replace(/[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+$/g, '');
    const hadBreak = clean.length < t.length;
    if (!clean) continue;
    const parts = splitPinyinWordToSyllables(clean);
    parts.forEach((p, idx) => {
      syllables.push({
        syl: p,
        clauseBreakAfter: hadBreak && idx === parts.length - 1
      });
    });
  }

  const baseItems = syllables.map((entry, idx) => {
    const conv = convertPinyinSyllableToVi(entry.syl);
    const matchedChar = chars.length === syllables.length ? chars[idx] : (chars[idx] || '·');
    return {
      char: matchedChar,
      pinyin: entry.syl,
      vi: conv.text,
      base: conv.base,
      plain: conv.plain,
      isCap: conv.isCap,
      isLiteral: conv.isLiteral,
      tone: conv.tone,
      toneLabel: conv.toneLabel || 'Thanh nhẹ',
      toneShortLabel: conv.toneShortLabel || 'Thanh nhẹ',
      toneContour: conv.toneContour || '•',
      toneCode: conv.toneCode || '•',
      toneTip: conv.toneTip || '',
      initial: conv.initial || '',
      final: conv.final || '',
      initialVi: conv.initialVi || '',
      initialTip: conv.initialTip || '',
      finalVi: conv.finalVi || '',
      finalTip: conv.finalTip || '',
      tags: conv.tags || [],
      easyFormula: conv.easyFormula || '',
      clauseBreakAfter: entry.clauseBreakAfter
    };
  });

  return applyMandarinToneSandhiToItems(baseItems);
}

/**
 * Group high-impact pronunciation pitfalls in a sentence specifically for Vietnamese learners
 * (Tone Sandhi, Aspirated stops, Retroflexes, Rounded ü, Apical -i→ư, Half-Third, Neutral tones).
 */
export function buildVietnamesePitfallRadar(items = []) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const buckets = {
    sandhi: {
      id: 'sandhi',
      icon: '🔄',
      title: 'Biến điệu bản xứ',
      badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
      advice: 'Đổi dấu thanh tự nhiên theo cụm để nói trôi chảy như người bản xứ.',
      samples: []
    },
    aspirated: {
      id: 'aspirated',
      icon: '💨',
      title: 'Nhóm bật hơi mạnh (p/t/k/q/ch/c)',
      badgeCls: 'bg-rose-500/18 border-rose-400/45 text-rose-200',
      advice: 'Đẩy luồng hơi gió rõ ràng ra trước miệng để phân biệt dứt khoát với b/d/g/j/zh/z.',
      samples: []
    },
    retroflex: {
      id: 'retroflex',
      icon: '👅',
      title: 'Nhóm uốn lưỡi (zh/ch/sh/r)',
      badgeCls: 'bg-cyan-500/18 border-cyan-400/45 text-cyan-200',
      advice: 'Cong đầu lưỡi chạm vòm miệng cứng, không đọc bẹt thẳng như z/c/s.',
      samples: []
    },
    umlaut: {
      id: 'umlaut',
      icon: '👄',
      title: 'Vần tròn môi ü (yu/ju/qu/xu/lü/nü)',
      badgeCls: 'bg-fuchsia-500/18 border-fuchsia-400/45 text-fuchsia-200',
      advice: 'Chu môi tròn nhỏ như huýt sáo chữ "u" nhưng lưỡi phát âm "uy / uyê / uyên".',
      samples: []
    },
    apical_i: {
      id: 'apical_i',
      icon: '🔊',
      title: 'Đuôi -i đọc thành "ư"',
      badgeCls: 'bg-emerald-500/18 border-emerald-400/45 text-emerald-200',
      advice: 'Sau zh/ch/sh/r/z/c/s, chữ "i" đọc gọn thành "ư" — tuyệt đối không đọc "i".',
      samples: []
    },
    half_third: {
      id: 'half_third',
      icon: '↘',
      title: 'Nửa Thanh 3 (21)',
      badgeCls: 'bg-purple-500/18 border-purple-400/45 text-purple-200',
      advice: 'Khi đứng trước chữ khác (không phải Thanh 3), chỉ hạ giọng trầm rồi nối luôn, không hất lên.',
      samples: []
    },
    neutral: {
      id: 'neutral',
      icon: '•',
      title: 'Thanh nhẹ đọc lướt',
      badgeCls: 'bg-slate-700/55 border-slate-500/45 text-slate-200',
      advice: 'Đọc ngắn bằng nửa âm thường, thả lỏng giọng nhẹ tênh để câu nói tự nhiên.',
      samples: []
    }
  };

  const seenPerBucket = {};
  const pushUnique = (bucketKey, item) => {
    const k = `${item.char || ''}:${item.pinyin || ''}`;
    if (!seenPerBucket[bucketKey]) seenPerBucket[bucketKey] = new Set();
    if (seenPerBucket[bucketKey].has(k)) return;
    seenPerBucket[bucketKey].add(k);
    buckets[bucketKey].samples.push({
      char: item.char && item.char !== '·' ? item.char : '',
      pinyin: item.pinyin,
      spokenVi: item.spokenVi || item.vi || '',
      tone: item.tone,
      spokenTone: item.spokenTone ?? item.tone
    });
  };

  for (const it of items) {
    if (!it || it.isLiteral || it.isPunct) continue;
    if (it.sandhiApplied) pushUnique('sandhi', it);
    if (it.tags?.includes('💨 Bật hơi')) pushUnique('aspirated', it);
    if (it.tags?.includes('👅 Uốn lưỡi')) pushUnique('retroflex', it);
    if (it.tags?.includes('👄 Tròn môi ü')) pushUnique('umlaut', it);
    if (it.tags?.includes('🔊 Đọc là "ư"')) pushUnique('apical_i', it);
    if (it.isHalfThird) pushUnique('half_third', it);
    if (it.tone === 0 && !it.sandhiApplied) pushUnique('neutral', it);
  }

  return Object.values(buckets).filter((b) => b.samples.length > 0);
}

/**
 * Split a Chinese + Pinyin sentence into natural speaking-rhythm clauses (paired by punctuation)
 * so learners can shadow and read each clause smoothly in Vietnamese phonetics.
 */
export function splitChineseSentenceIntoClauses(hanziText = '', pinyinText = '', precomputedItems = null) {
  const cleanHz = String(hanziText || '').trim();
  const rawPy = String(pinyinText || '').trim();
  const markedPy = /[1-5]/.test(rawPy) ? convertNumberedPinyinToToneMarks(rawPy) : rawPy;
  const items = Array.isArray(precomputedItems) ? precomputedItems : getCharacterReadingBreakdown(cleanHz, markedPy);
  if (!cleanHz && !markedPy) return [];

  const splitByClausePunct = (str) => {
    const out = [];
    const re = /[^，。！？；：,.!?;:]+[，。！？；：,.!?;:]*/g;
    let m;
    while ((m = re.exec(str)) !== null) {
      const seg = m[0].trim();
      if (seg) out.push(seg);
    }
    return out;
  };

  const hzClauses = cleanHz ? splitByClausePunct(cleanHz) : [];
  const pyClauses = markedPy ? splitByClausePunct(markedPy) : [];

  // Group precomputed syllable items by clauseBreakAfter so Tone Sandhi state stays 100% consistent
  const itemGroups = [];
  let bucket = [];
  for (const it of items) {
    bucket.push(it);
    if (it.clauseBreakAfter) {
      itemGroups.push(bucket);
      bucket = [];
    }
  }
  if (bucket.length > 0) itemGroups.push(bucket);

  const count = Math.max(hzClauses.length, pyClauses.length, itemGroups.length);
  if (count <= 1) {
    const spokenVi = convertPinyinSentenceToVi(markedPy, { applySandhi: true, hanziContext: cleanHz });
    return [{
      index: 0,
      zh: cleanHz,
      pinyin: markedPy,
      spokenVi,
      items
    }];
  }

  if (hzClauses.length === pyClauses.length && hzClauses.length > 0) {
    return hzClauses.map((zhSeg, idx) => {
      const pySeg = pyClauses[idx] || '';
      const spokenVi = convertPinyinSentenceToVi(pySeg, { applySandhi: true, hanziContext: zhSeg });
      return {
        index: idx,
        zh: zhSeg,
        pinyin: pySeg,
        spokenVi,
        items: itemGroups[idx] || []
      };
    });
  }

  // Safe fallback if Hanzi & Pinyin punctuation differ slightly: group by itemGroups
  if (itemGroups.length > 1) {
    return itemGroups.map((grp, idx) => {
      const zhSeg = hzClauses[idx] || grp.map((x) => (x.char && x.char !== '·' ? x.char : '')).join('');
      const pySeg = pyClauses[idx] || grp.map((x) => x.pinyin).join(' ');
      const spokenVi = pyClauses[idx]
        ? convertPinyinSentenceToVi(pyClauses[idx], { applySandhi: true, hanziContext: zhSeg })
        : grp.map((x) => x.spokenVi || x.vi || '').join(' ');
      return {
        index: idx,
        zh: zhSeg,
        pinyin: pySeg,
        spokenVi,
        items: grp
      };
    });
  }

  return [{
    index: 0,
    zh: cleanHz,
    pinyin: markedPy,
    spokenVi: convertPinyinSentenceToVi(markedPy, { applySandhi: true, hanziContext: cleanHz }),
    items
  }];
}

/**
 * Full Chinese -> Vietnamese phonetic analysis for any word or sentence.
 * Returns base reading, spoken reading (with Tone Sandhi), per-syllable coaching cards,
 * speaking-rhythm clauses, Vietnamese learner pitfall radar, and deduplicated priority tips.
 */
export function analyzeChineseToViReading(hanziText = '', pinyinText = '') {
  const cleanHanzi = String(hanziText || '').trim();
  const rawPinyin = String(pinyinText || '').trim();
  const markedPinyin = /[1-5]/.test(rawPinyin) ? convertNumberedPinyinToToneMarks(rawPinyin) : rawPinyin;

  const items = getCharacterReadingBreakdown(cleanHanzi, markedPinyin);
  const baseVi = convertPinyinSentenceToVi(markedPinyin, { applySandhi: false, hanziContext: cleanHanzi });
  const spokenVi = convertPinyinSentenceToVi(markedPinyin, { applySandhi: true, hanziContext: cleanHanzi });
  const sandhiNotes = items.filter((it) => it.sandhiApplied && it.sandhiNote).map((it) => it.sandhiNote);
  const pitfallRadar = buildVietnamesePitfallRadar(items);
  const clauses = splitChineseSentenceIntoClauses(cleanHanzi, markedPinyin, items);

  const tipSet = new Set();
  for (const it of items) {
    if (it.sandhiApplied && it.sandhiNote) tipSet.add(`🔄 ${it.sandhiNote}`);
    if (it.tags?.includes('💨 Bật hơi')) {
      tipSet.add(`💨 Âm "${it.initial}" trong "${it.pinyin}" (${it.char !== '·' ? it.char : it.spokenVi}): ${it.initialTip}`);
    }
    if (it.tags?.includes('👅 Uốn lưỡi')) {
      tipSet.add(`👅 Âm "${it.initial}" trong "${it.pinyin}": ${it.initialTip}`);
    }
    if (it.tags?.includes('👄 Tròn môi ü')) {
      tipSet.add(`👄 Vần tròn môi ü trong "${it.pinyin}": ${it.finalTip}`);
    }
    if (it.tags?.includes('🔊 Đọc là "ư"')) {
      tipSet.add(`🔊 "${it.pinyin}" đọc thành "${it.spokenVi}" (đuôi -i sau ${it.initial} đọc là "ư", không đọc "i").`);
    }
    if (tipSet.size >= 5) break;
  }

  return {
    hanzi: cleanHanzi,
    pinyin: markedPinyin,
    baseVi,
    spokenVi: spokenVi || baseVi,
    hasSandhi: sandhiNotes.length > 0,
    sandhiNotes,
    items,
    clauses,
    pitfallRadar,
    summaryTips: Array.from(tipSet)
  };
}

/**
 * Sentence-wide token-aligned Vietnamese phonetic engine for clickable Hanzi ruby tokens
 * (e.g. Daily Scenarios 20-page dialogues). Applies authentic cross-token Mandarin Tone Sandhi
 * (3+3, 不+T4, 一, plus Half-Third detection) across the entire turn and maps exact Vietnamese
 * readings + articulation metadata back to every individual token.
 */
export function buildTokenAlignedViPhonetics(tokens = [], fallbackZh = '', fallbackPinyin = '') {
  const safeTokens = Array.isArray(tokens) ? tokens : [];
  if (safeTokens.length === 0) {
    return {
      tokenMap: [],
      sentenceAnalysis: analyzeChineseToViReading(fallbackZh, fallbackPinyin)
    };
  }

  const PUNCT_TEST_RE = /[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]/;
  const flatSyllables = [];
  const tokenPlans = [];

  for (let tIdx = 0; tIdx < safeTokens.length; tIdx += 1) {
    const tk = safeTokens[tIdx] || {};
    const zh = String(tk.zh || '');
    const rawPy = String(tk.pinyin || '').trim();
    const isHanzi = /[\u4E00-\u9FFF]/.test(zh);

    if (!isHanzi || !rawPy) {
      if (PUNCT_TEST_RE.test(zh) && flatSyllables.length > 0) {
        flatSyllables[flatSyllables.length - 1].clauseBreakAfter = true;
      }
      tokenPlans.push({ isHanzi, wordGroups: [], hasTrailingPunct: false });
      continue;
    }

    const hanziChars = Array.from(zh).filter((c) => /[\u4E00-\u9FFF]/.test(c));
    const markedPy = /[1-5]/.test(rawPy) ? convertNumberedPinyinToToneMarks(rawPy) : rawPy;
    const rawParts = markedPy.split(/\s+/).filter(Boolean);
    const wordGroups = [];
    let charCursor = 0;

    for (let pIdx = 0; pIdx < rawParts.length; pIdx += 1) {
      const part = rawParts[pIdx];
      const stripped = part.replace(/^[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+|[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+$/g, '');
      const hasTrailBreak = /[,.!?;:()[\]“”""«»—–/·，。！？；：（）【】、]+$/.test(part);
      if (!stripped) {
        if (flatSyllables.length > 0) flatSyllables[flatSyllables.length - 1].clauseBreakAfter = true;
        continue;
      }
      if (/^[0-9]+$/.test(stripped) || (/^[A-Z0-9-]+$/.test(stripped) && stripped.length <= 4)) {
        wordGroups.push({ literal: stripped });
        continue;
      }
      const sylls = splitPinyinWordToSyllables(stripped);
      const indices = [];
      for (let sIdx = 0; sIdx < sylls.length; sIdx += 1) {
        const syl = sylls[sIdx];
        const conv = convertPinyinSyllableToVi(syl);
        const flatIdx = flatSyllables.length;
        flatSyllables.push({
          ...conv,
          char: hanziChars[charCursor] || '·',
          pinyin: syl,
          vi: conv.text,
          clauseBreakAfter: hasTrailBreak && sIdx === sylls.length - 1
        });
        charCursor += 1;
        indices.push(flatIdx);
      }
      wordGroups.push({ indices });
    }

    if (PUNCT_TEST_RE.test(zh.slice(-1)) && flatSyllables.length > 0) {
      flatSyllables[flatSyllables.length - 1].clauseBreakAfter = true;
    }

    tokenPlans.push({ isHanzi, wordGroups });
  }

  const resolved = applyMandarinToneSandhiToItems(flatSyllables);

  const tokenMap = tokenPlans.map((plan, tIdx) => {
    const tk = safeTokens[tIdx] || {};
    if (!plan.isHanzi || plan.wordGroups.length === 0) {
      return {
        isHanzi: plan.isHanzi,
        spokenVi: '',
        baseVi: '',
        hasSandhi: false,
        isHalfThird: false,
        sandhiNotes: [],
        tags: [],
        syllables: [],
        tooltip: ''
      };
    }
    const syllObjs = [];
    const spokenWords = [];
    const baseWords = [];
    for (const grp of plan.wordGroups) {
      if (grp.literal) {
        spokenWords.push(grp.literal);
        baseWords.push(grp.literal);
        continue;
      }
      const spParts = [];
      const bsParts = [];
      for (const idx of grp.indices) {
        const s = resolved[idx];
        if (!s) continue;
        syllObjs.push(s);
        spParts.push(s.spokenVi || s.vi || '');
        bsParts.push(s.vi || s.text || '');
      }
      if (spParts.length > 0) spokenWords.push(spParts.join('-'));
      if (bsParts.length > 0) baseWords.push(bsParts.join('-'));
    }

    const spokenVi = spokenWords.join(' ');
    const baseVi = baseWords.join(' ');
    const sandhiNotes = syllObjs.filter((s) => s.sandhiApplied && s.sandhiNote).map((s) => s.sandhiNote);
    const hasSandhi = sandhiNotes.length > 0;
    const isHalfThird = syllObjs.some((s) => s.isHalfThird);
    const tags = Array.from(new Set(syllObjs.flatMap((s) => s.tags || [])));
    const tipBits = [
      `Đọc Việt: "${spokenVi}"`,
      hasSandhi ? sandhiNotes[0] : '',
      tags.length > 0 ? tags.slice(0, 3).join(' • ') : '',
      'Bấm để nghe & tra từ điển + nét viết'
    ].filter(Boolean);

    return {
      isHanzi: true,
      spokenVi,
      baseVi,
      hasSandhi,
      isHalfThird,
      sandhiNotes,
      tags,
      syllables: syllObjs,
      tooltip: `${tk.zh || ''} (${tk.pinyin || ''}) — ${tipBits.join(' | ')}`
    };
  });

  const fullZh = fallbackZh || safeTokens.map((tk) => tk?.zh || '').join('');
  const reconstructedPinyin = safeTokens
    .map((tk) => {
      const py = String(tk?.pinyin || '').trim();
      if (py) return py;
      const z = String(tk?.zh || '').trim();
      if (z === '，') return ',';
      if (z === '。') return '.';
      if (z === '！') return '!';
      if (z === '？') return '?';
      if (z === '；') return ';';
      if (z === '：') return ':';
      return '';
    })
    .filter(Boolean)
    .join(' ')
    .replace(/\s+([,.!?;:])/g, '$1');
  const fullPinyin = fallbackPinyin || reconstructedPinyin;
  const sentenceAnalysis = analyzeChineseToViReading(fullZh, fullPinyin);

  return {
    tokenMap,
    sentenceAnalysis
  };
}

// Memoized Hanzi -> Pinyin lookup map built lazily from dictionary entries
let cachedHanziWordMap = null;
let cachedHanziCharMap = null;
let cachedDictSize = 0;

function ensureHanziLookupIndex(dictEntries = []) {
  if (cachedHanziWordMap && cachedDictSize === dictEntries.length) {
    return { wordMap: cachedHanziWordMap, charMap: cachedHanziCharMap };
  }
  const wordMap = new Map();
  const charMap = new Map();

  // Seed ultra-common function/grammar characters so even arbitrary sentences never miss core words
  const CORE_CHAR_PINYIN = {
    '我': 'wǒ', '你': 'nǐ', '您': 'nín', '他': 'tā', '她': 'tā', '它': 'tā', '们': 'men',
    '的': 'de', '地': 'de', '得': 'de', '了': 'le', '着': 'zhe', '过': 'guò', '吗': 'ma', '呢': 'ne', '吧': 'ba', '啊': 'a', '呀': 'ya',
    '是': 'shì', '不': 'bù', '没': 'méi', '有': 'yǒu', '在': 'zài', '也': 'yě', '都': 'dōu', '很': 'hěn', '太': 'tài', '真': 'zhēn',
    '这': 'zhè', '那': 'nà', '哪': 'nǎ', '谁': 'shéi', '什': 'shén', '么': 'me', '怎': 'zěn', '样': 'yàng', '几': 'jǐ', '多': 'duō', '少': 'shǎo',
    '一': 'yī', '二': 'èr', '两': 'liǎng', '三': 'sān', '四': 'sì', '五': 'wǔ', '六': 'liù', '七': 'qī', '八': 'bā', '九': 'jiǔ', '十': 'shí', '百': 'bǎi', '千': 'qiān', '万': 'wàn', '零': 'líng',
    '个': 'gè', '只': 'zhī', '本': 'běn', '张': 'zhāng', '条': 'tiáo', '件': 'jiàn', '杯': 'bēi', '碗': 'wǎn', '块': 'kuài', '岁': 'suì',
    '和': 'hé', '跟': 'gēn', '给': 'gěi', '对': 'duì', '把': 'bǎ', '被': 'bèi', '比': 'bǐ', '从': 'cóng', '到': 'dào', '向': 'xiàng', '往': 'wǎng', '为': 'wèi',
    '好': 'hǎo', '大': 'dà', '小': 'xiǎo', '高': 'gāo', '长': 'cháng', '新': 'xīn', '老': 'lǎo', '快': 'kuài', '慢': 'màn', '美': 'měi', '甜': 'tián',
    '去': 'qù', '来': 'lái', '回': 'huí', '走': 'zǒu', '跑': 'pǎo', '吃': 'chī', '喝': 'hē', '看': 'kàn', '听': 'tīng', '说': 'shuō', '读': 'dú', '写': 'xiě',
    '学': 'xué', '习': 'xí', '爱': 'ài', '想': 'xiǎng', '要': 'yào', '会': 'huì', '能': 'néng', '可': 'kě', '以': 'yǐ', '买': 'mǎi', '卖': 'mài',
    '做': 'zuò', '坐': 'zuò', '住': 'zhù', '叫': 'jiào', '问': 'wèn', '请': 'qǐng', '谢': 'xiè', '再': 'zài', '见': 'jiàn', '认': 'rèn', '识': 'shi',
    '兴': 'xìng', '开': 'kāi', '心': 'xīn', '中': 'zhōng', '国': 'guó', '越': 'yuè', '南': 'nán', '人': 'rén', '天': 'tiān', '年': 'nián', '月': 'yuè', '日': 'rì',
    '今': 'jīn', '明': 'míng', '昨': 'zuó', '早': 'zǎo', '晚': 'wǎn', '上': 'shàng', '下': 'xià', '里': 'lǐ', '外': 'wài', '前': 'qián', '后': 'hòu',
    '家': 'jiā', '爸': 'bà', '妈': 'mā', '哥': 'gē', '姐': 'jiě', '弟': 'dì', '妹': 'mèi', '师': 'shī', '生': 'shēng', '朋': 'péng', '友': 'you',
    '水': 'shuǐ', '果': 'guǒ', '茶': 'chá', '饭': 'fàn', '菜': 'cài', '肉': 'ròu', '鱼': 'yú', '鸡': 'jī', '蛋': 'dàn', '奶': 'nǎi', '包': 'bāo', '饺': 'jiǎo', '子': 'zi',
    '书': 'shū', '字': 'zì', '话': 'huà', '语': 'yǔ', '文': 'wén', '钱': 'qián', '车': 'chē', '猫': 'māo', '狗': 'gǒu', '鸟': 'niǎo', '花': 'huā', '山': 'shān', '雨': 'yǔ', '风': 'fēng'
  };
  for (const [ch, py] of Object.entries(CORE_CHAR_PINYIN)) {
    charMap.set(ch, py);
  }

  for (const e of dictEntries) {
    if (!e) continue;
    const hz = String(e.hanziClean || e.hanzi || '').split('/')[0].trim();
    const py = String(e.pinyin || '').split('/')[0].trim();
    if (!hz || !py) continue;
    if (!wordMap.has(hz)) wordMap.set(hz, py);

    const hzChars = Array.from(hz).filter((c) => /[\u4E00-\u9FFF]/.test(c));
    if (hzChars.length === 1 && !charMap.has(hzChars[0])) {
      charMap.set(hzChars[0], py);
    } else if (hzChars.length > 1) {
      const pyParts = [];
      for (const tok of py.split(/[\s-]+/).filter(Boolean)) {
        pyParts.push(...splitPinyinWordToSyllables(tok));
      }
      if (pyParts.length === hzChars.length) {
        for (let i = 0; i < hzChars.length; i += 1) {
          if (!charMap.has(hzChars[i])) charMap.set(hzChars[i], pyParts[i]);
        }
      }
    }
  }

  cachedHanziWordMap = wordMap;
  cachedHanziCharMap = charMap;
  cachedDictSize = dictEntries.length;
  return { wordMap, charMap };
}

/**
 * Transcribe ANY user-entered Chinese input (Hanzi sentence, tone-marked Pinyin, or tone-numbered Pinyin "ni3 hao3")
 * into super-detailed Vietnamese reading with automatic Tone Sandhi & mouth-shape guide!
 */
export function transcribeAnyChineseInput(rawInput = '', dictEntries = []) {
  const input = String(rawInput || '').trim();
  if (!input) {
    return {
      inputType: 'empty',
      hanzi: '',
      pinyin: '',
      baseVi: '',
      spokenVi: '',
      hasSandhi: false,
      sandhiNotes: [],
      items: [],
      summaryTips: [],
      unknownChars: []
    };
  }

  const hasHanzi = /[\u4E00-\u9FFF]/.test(input);
  if (!hasHanzi) {
    // Pure Pinyin input (tone-marked OR tone-numbered like "ni3 hao3")
    const marked = convertNumberedPinyinToToneMarks(input);
    const analysis = analyzeChineseToViReading('', marked);
    return {
      inputType: /[1-5]/.test(input) ? 'numbered_pinyin' : 'pinyin',
      ...analysis,
      unknownChars: []
    };
  }

  // Hanzi sentence/phrase: longest-match dictionary segmentation + single-char fallback
  const { wordMap, charMap } = ensureHanziLookupIndex(dictEntries);
  const chars = Array.from(input);
  const pinyinPieces = [];
  const unknownChars = [];

  let i = 0;
  while (i < chars.length) {
    const ch = chars[i];
    if (!/[\u4E00-\u9FFF]/.test(ch)) {
      if (/[，。！？；：,.!?;:]/.test(ch)) {
        const punct = ch === '，' ? ', ' : ch === '。' ? '. ' : ch === '！' ? '! ' : ch === '？' ? '? ' : ch === '；' ? '; ' : ch === '：' ? ': ' : `${ch} `;
        pinyinPieces.push(punct);
      } else if (/\s/.test(ch)) {
        pinyinPieces.push(' ');
      }
      i += 1;
      continue;
    }

    let matched = false;
    const maxLen = Math.min(4, chars.length - i);
    for (let len = maxLen; len >= 2; len -= 1) {
      const slice = chars.slice(i, i + len).join('');
      if (wordMap.has(slice)) {
        pinyinPieces.push(wordMap.get(slice) + ' ');
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      if (charMap.has(ch)) {
        pinyinPieces.push(charMap.get(ch) + ' ');
      } else {
        unknownChars.push(ch);
        pinyinPieces.push(ch + ' ');
      }
      i += 1;
    }
  }

  const resolvedPinyin = pinyinPieces
    .join('')
    .replace(/\s+([,.!?;:])/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();

  const analysis = analyzeChineseToViReading(input, resolvedPinyin);
  return {
    inputType: 'hanzi',
    ...analysis,
    unknownChars: Array.from(new Set(unknownChars))
  };
}

// Guide table for Vietnamese learners reading Mandarin Pinyin directly
export const PINYIN_TO_VI_RULES_GUIDE = [
  { group: 'b / p / d / t / g / k', rule: 'b→p (nhẹ, không hơi) • p→ph (bật hơi) • d→t • t→th (bật hơi) • g→c/k • k→kh (bật hơi)', sample: 'bàba → pạ-pa • tā → tha • kāfēi → kha-phây' },
  { group: 'zh / ch / sh / r', rule: 'Uốn đầu lưỡi lên vòm miệng: zh→tr • ch→ch (bật hơi) • sh→s • r→r êm', sample: 'Zhōngguó → Trung-cuố • shū → su • rén → rấn' },
  { group: 'z / c / s', rule: 'Đầu lưỡi thẳng chạm răng: z→ch nhẹ • c→x (bật hơi t-x) • s→x nhẹ', sample: 'zǎo → chảo • cài → xại • sān → xan • sì → xự' },
  { group: 'j / q / x', rule: 'Mặt lưỡi áp vòm miệng: j→ch nhẹ • q→ch (bật hơi) • x→x nhẹ', sample: 'xiǎo → xiảo • jiào → chiạo • xièxie → xiệ-xiê' },
  { group: '-i sau z/c/s/zh/ch/sh/r', rule: 'KHÔNG đọc là "i" mà giữ lưỡi đọc thành âm "ư" gọn!', sample: 'shí → sứ • sì → xự • chī → chư • rì → rự' },
  { group: 'ü (yu, ju, qu, xu, lü, nü)', rule: 'Chu môi tròn như "u" nhưng đẩy âm "uy / uyê / uyên" ra trước', sample: 'yú → uý • lǜ → luỵ • xué → xuyế • yuè → uyệ • qù → chụy' },
  { group: 'Vận mẫu ghép dễ nhầm (uo, iao, ian, ui, iu)', rule: 'uo→uô • iao→iao • ian→iên • ui→uây • iu→iêu • iong→iung', sample: 'duō → tuô • xiǎo → xiảo • tiān → thiên • xióngmāo → xiúng-mao' },
  { group: 'Biến điệu bản xứ (3+3, 不, 一)', rule: '3+3→2+3 • 不+T4→pú • 一+T4→í • 一+T1/2/3→ị', sample: 'nǐ hǎo → ní-hảo • bù shì → pú sự • yī gè → í cợ' }
];
