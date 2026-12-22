/**
 * bilingualAcademicEngine.js — Zero-Bloat Bilingual Academic Dictionary Profile Engine
 *
 * Enriches 100% of English (1,500+ words) & Chinese (2,329+ words) vocabulary entries
 * with structured academic metadata on demand:
 * - CEFR / IELTS / HSK 3.0 alignment & Register classification
 * - Latin/Greek Etymology & Affix analysis (EN) / Radical & Hán-Việt analysis (ZH)
 * - Curated Synonyms, Antonyms & Related Word Families (zero hallucinated pairings)
 * - Vietnamese-learner pronunciation, grammar & false-friend traps
 * - Active-recall self-check prompt
 */

// ---------------------------------------------------------------------------
// ENGLISH ACADEMIC TABLES
// ---------------------------------------------------------------------------
const EN_PREFIX_ROOTS = [
  { match: /^un[a-z]{3,}/, label: 'Tiền tố un-', meaning: 'phủ định / ngược lại ("không, tháo gỡ")', siblings: ['unhappy', 'unlock', 'unfair'] },
  { match: /^re[a-z]{3,}/, label: 'Tiền tố re-', meaning: 'lặp lại / quay trở lại ("làm lại")', siblings: ['recycle', 'reuse', 'reduce', 'review'] },
  { match: /^pre[a-z]{3,}/, label: 'Tiền tố pre-', meaning: 'trước về thời gian/thứ tự ("trước")', siblings: ['prepare', 'preview', 'predict'] },
  { match: /^post[a-z]{3,}/, label: 'Tiền tố post-', meaning: 'sau về thời gian/vị trí ("sau")', siblings: ['postpone', 'postcard', 'postwar'] },
  { match: /^sub[a-z]{3,}/, label: 'Tiền tố sub-', meaning: 'dưới / phụ ("ở dưới, nhánh phụ")', siblings: ['submarine', 'subway', 'subtitle'] },
  { match: /^super[a-z]{3,}/, label: 'Tiền tố super-', meaning: 'vượt trội / phía trên ("siêu, vượt bậc")', siblings: ['supernova', 'supermarket', 'superior'] },
  { match: /^inter[a-z]{3,}/, label: 'Tiền tố inter-', meaning: 'giữa / lẫn nhau ("liên, tương tác")', siblings: ['international', 'internet', 'interact'] },
  { match: /^trans[a-z]{3,}/, label: 'Tiền tố trans-', meaning: 'xuyên qua / chuyển đổi ("qua, chuyển")', siblings: ['translation', 'transport', 'transparent'] },
  { match: /^multi[a-z]{3,}/, label: 'Tiền tố multi-', meaning: 'nhiều / đa ("đa tầng, nhiều")', siblings: ['multiple', 'multimedia', 'multitask'] },
  { match: /^micro[a-z]{3,}/, label: 'Gốc Hy Lạp micro-', meaning: 'siêu nhỏ (μικρός — mikros)', siblings: ['microscope', 'microwave', 'microchip'] },
  { match: /^macro[a-z]{3,}/, label: 'Gốc Hy Lạp macro-', meaning: 'lớn / vĩ mô (μακρός — makros)', siblings: ['macroeconomic', 'macroscopic'] },
  { match: /^mono[a-z]{3,}/, label: 'Gốc Hy Lạp mono-', meaning: 'một / đơn (μόνος — monos)', siblings: ['monochrome', 'monologue', 'monopoly'] },
  { match: /^bio/, label: 'Gốc Hy Lạp bio-', meaning: 'sự sống (βίος — bios)', siblings: ['biology', 'biodiversity', 'biography'] },
  { match: /^geo/, label: 'Gốc Hy Lạp geo-', meaning: 'Trái Đất / địa lý (γῆ — gē)', siblings: ['geography', 'geology', 'geometry'] },
  { match: /^astro/, label: 'Gốc Hy Lạp astro-', meaning: 'ngôi sao / vũ trụ (ἄστρον — astron)', siblings: ['astronaut', 'asteroid', 'astronomy'] },
  { match: /^tele/, label: 'Gốc Hy Lạp tele-', meaning: 'xa (τῆλε — tēle)', siblings: ['telescope', 'telephone', 'television'] },
  { match: /^photo/, label: 'Gốc Hy Lạp photo-', meaning: 'ánh sáng (φῶς — phōs)', siblings: ['photosynthesis', 'photograph', 'photon'] },
  { match: /^hydro/, label: 'Gốc Hy Lạp hydro-', meaning: 'nước (ὕδωρ — hydōr)', siblings: ['hydrogen', 'hydroelectric', 'hydrate'] },
  { match: /^equi|equa/, label: 'Gốc Latin aequus', meaning: 'ngang bằng / cân bằng', siblings: ['equator', 'equilibrium', 'equal', 'equation'] },
  { match: /sphere$/, label: 'Hậu gốc Hy Lạp -sphere', meaning: 'hình cầu / tầng bao phủ (σφαῖρα)', siblings: ['hemisphere', 'atmosphere', 'biosphere'] },
  { match: /graph/, label: 'Gốc Hy Lạp -graph', meaning: 'viết / vẽ / ghi lại (γράφω)', siblings: ['geography', 'paragraph', 'autograph'] },
  { match: /logy$/, label: 'Hậu gốc Hy Lạp -logy', meaning: 'ngành học / nghiên cứu (λόγος)', siblings: ['biology', 'technology', 'psychology'] },
  { match: /scope$/, label: 'Hậu gốc Hy Lạp -scope', meaning: 'dụng cụ quan sát (σκοπέω)', siblings: ['telescope', 'microscope', 'periscope'] },
  { match: /meter$/, label: 'Hậu gốc Hy Lạp -meter', meaning: 'dụng cụ đo / đơn vị đo (μέτρον)', siblings: ['thermometer', 'kilometer', 'diameter'] },
  { match: /(?:tion|sion)$/, label: 'Hậu tố -(t/s)ion', meaning: 'danh từ trừu tượng / quá trình hành động', siblings: ['education', 'translation', 'cooperation'] },
  { match: /ment$/, label: 'Hậu tố -ment', meaning: 'danh từ chỉ kết quả / trạng thái', siblings: ['government', 'environment', 'achievement'] },
  { match: /ness$/, label: 'Hậu tố -ness', meaning: 'danh từ hóa tính từ ("sự / tính...")', siblings: ['fairness', 'happiness', 'mindfulness'] },
  { match: /(?:able|ible)$/, label: 'Hậu tố -able / -ible', meaning: 'tính từ nghĩa "có thể..."', siblings: ['sustainable', 'readable', 'visible'] },
  { match: /ful$/, label: 'Hậu tố -ful', meaning: 'tính từ nghĩa "đầy, tràn..."', siblings: ['helpful', 'careful', 'colorful'] },
  { match: /less$/, label: 'Hậu tố -less', meaning: 'tính từ nghĩa "không có, thiếu..."', siblings: ['endless', 'careless', 'wireless'] },
  { match: /ous$/, label: 'Hậu tố -ous', meaning: 'tính từ học thuật ("giàu tính...")', siblings: ['curious', 'generous', 'delicious'] },
  { match: /ive$/, label: 'Hậu tố -ive', meaning: 'tính từ chỉ khuynh hướng / tính chất', siblings: ['creative', 'comprehensive', 'active'] },
  { match: /ism$/, label: 'Hậu tố -ism', meaning: 'học thuyết / chủ nghĩa / hiện tượng', siblings: ['optimism', 'journalism', 'tourism'] },
  { match: /ist$/, label: 'Hậu tố -ist', meaning: 'người chuyên về / theo đuổi lĩnh vực', siblings: ['scientist', 'artist', 'journalist'] }
];

const EN_LEXICAL_RELATIONS = {
  happy: { syn: ['joyful', 'cheerful', 'glad'], ant: ['sad', 'unhappy', 'upset'] },
  sad: { syn: ['unhappy', 'gloomy', 'down'], ant: ['happy', 'joyful', 'cheerful'] },
  big: { syn: ['large', 'huge', 'giant'], ant: ['small', 'tiny', 'little'] },
  small: { syn: ['tiny', 'little', 'compact'], ant: ['big', 'large', 'huge'] },
  fast: { syn: ['quick', 'rapid', 'swift'], ant: ['slow', 'sluggish'] },
  slow: { syn: ['unhurried', 'gradual'], ant: ['fast', 'quick', 'rapid'] },
  clever: { syn: ['smart', 'bright', 'intelligent'], ant: ['foolish', 'careless'] },
  smart: { syn: ['clever', 'intelligent', 'sharp'], ant: ['unwise', 'dull'] },
  brave: { syn: ['courageous', 'bold', 'fearless'], ant: ['scared', 'timid', 'cowardly'] },
  calm: { syn: ['peaceful', 'relaxed', 'serene'], ant: ['angry', 'anxious', 'panicked'] },
  angry: { syn: ['furious', 'upset', 'mad'], ant: ['calm', 'peaceful', 'pleased'] },
  kind: { syn: ['gentle', 'caring', 'generous'], ant: ['cruel', 'unkind', 'mean'] },
  friendly: { syn: ['warm', 'welcoming', 'sociable'], ant: ['unfriendly', 'hostile', 'cold'] },
  healthy: { syn: ['fit', 'well', 'strong'], ant: ['sick', 'unwell', 'ill'] },
  sick: { syn: ['ill', 'unwell'], ant: ['healthy', 'fit', 'well'] },
  clean: { syn: ['tidy', 'neat', 'spotless'], ant: ['dirty', 'messy'] },
  hot: { syn: ['warm', 'boiling', 'heated'], ant: ['cold', 'chilly', 'freezing'] },
  cold: { syn: ['chilly', 'cool', 'freezing'], ant: ['hot', 'warm', 'heated'] },
  bright: { syn: ['shiny', 'vivid', 'brilliant'], ant: ['dark', 'dim', 'dull'] },
  safe: { syn: ['secure', 'protected'], ant: ['dangerous', 'unsafe', 'risky'] },
  protect: { syn: ['defend', 'shield', 'guard'], ant: ['harm', 'endanger', 'damage'] },
  fairness: { syn: ['justice', 'equity', 'impartiality'], ant: ['bias', 'unfairness', 'prejudice'] },
  bias: { syn: ['prejudice', 'partiality'], ant: ['fairness', 'objectivity', 'neutrality'] },
  justice: { syn: ['fairness', 'equity', 'righteousness'], ant: ['injustice', 'bias'] },
  integrity: { syn: ['honesty', 'uprightness', 'rectitude'], ant: ['dishonesty', 'corruption'] },
  resilience: { syn: ['perseverance', 'toughness', 'adaptability'], ant: ['fragility', 'weakness'] },
  comprehensive: { syn: ['thorough', 'complete', 'exhaustive'], ant: ['partial', 'incomplete', 'limited'] },
  equilibrium: { syn: ['balance', 'stability', 'harmony'], ant: ['imbalance', 'instability'] },
  balance: { syn: ['equilibrium', 'harmony', 'stability'], ant: ['imbalance'] },
  cooperation: { syn: ['collaboration', 'teamwork', 'partnership'], ant: ['conflict', 'rivalry'] },
  consensus: { syn: ['agreement', 'accord', 'unanimity'], ant: ['disagreement', 'dispute'] },
  heritage: { syn: ['legacy', 'tradition', 'inheritance'], ant: ['novelty'] },
  inspiration: { syn: ['motivation', 'creativity', 'spark'], ant: ['discouragement'] },
  fluency: { syn: ['smoothness', 'ease', 'eloquence'], ant: ['hesitation'] },
  goal: { syn: ['aim', 'objective', 'target'], ant: ['distraction'] },
  decide: { syn: ['determine', 'choose', 'resolve'], ant: ['hesitate', 'doubt'] },
  explain: { syn: ['clarify', 'illustrate', 'elaborate'], ant: ['confuse', 'obscure'] },
  suggest: { syn: ['propose', 'recommend', 'advise'], ant: ['reject', 'discourage'] },
  learn: { syn: ['study', 'acquire', 'master'], ant: ['forget', 'ignore'] },
  study: { syn: ['learn', 'review', 'examine'], ant: ['neglect', 'skip'] },
  sell: { syn: ['market', 'trade', 'retail'], ant: ['buy', 'purchase'] },
  transparent: { syn: ['clear', 'see-through', 'lucid'], ant: ['opaque', 'cloudy', 'murky'] },
  opaque: { syn: ['cloudy', 'dense', 'non-transparent'], ant: ['transparent', 'clear'] },
  single: { syn: ['sole', 'solitary', 'individual'], ant: ['double', 'multiple', 'plural'] },
  double: { syn: ['twice', 'dual', 'twofold'], ant: ['single', 'half'] },
  ancient: { syn: ['old', 'historic', 'archaic'], ant: ['modern', 'contemporary'] }
};

function mapEnglishLevelToCefr(level = 'L1') {
  const lv = String(level || 'L1').toUpperCase();
  if (lv === 'L1' || lv === 'COLOR' || lv === 'NUM') return { cefr: 'A1', ielts: '2.5–3.5', label: 'Nền Tảng Khởi Động' };
  if (lv === 'L2') return { cefr: 'A1–A2', ielts: '3.5–4.5', label: 'Sơ Cấp Giao Tiếp' };
  if (lv === 'L3') return { cefr: 'A2–B1', ielts: '4.5–5.5', label: 'Tiền Trung Cấp' };
  if (lv === 'L4') return { cefr: 'B1–B2', ielts: '5.5–6.5', label: 'Trung Cấp Học Thuật' };
  if (lv === 'L5') return { cefr: 'B2–C1', ielts: '6.5–7.5', label: 'Trung Cao Cấp & Đọc Hiểu' };
  if (lv === 'L6') return { cefr: 'C1–C2', ielts: '7.5–9.0', label: 'Học Thuật Chuyên Sâu' };
  if (lv === 'ENC') return { cefr: 'B1–C1', ielts: '5.5–8.0', label: 'Bách Khoa & Khoa Học' };
  return { cefr: 'A2–B1', ielts: '4.0–5.5', label: 'Từ Vựng Tổng Hợp' };
}

function estimateEnglishRegister(level = 'L1', role = '') {
  if (role === 'idiom') return { tag: 'Idiomatic', desc: 'Thành ngữ / diễn đạt tự nhiên — mạnh trong Speaking & văn sáng tạo.' };
  const lv = String(level || '').toUpperCase();
  if (lv === 'L6' || lv === 'L5') return { tag: 'Formal / Academic', desc: 'Từ học thuật giá trị cao — ưu tiên trong Writing Task 2 & thuyết trình.' };
  if (lv === 'ENC') return { tag: 'Scientific / Technical', desc: 'Thuật ngữ bách khoa / chuyên ngành — dùng chính xác theo định nghĩa.' };
  if (lv === 'L1' || lv === 'COLOR' || lv === 'NUM') return { tag: 'Core Everyday', desc: 'Từ cốt lõi hằng ngày — xuất hiện xuyên suốt Nghe, Nói, Đọc, Viết.' };
  return { tag: 'Neutral / Versatile', desc: 'Văn phong trung tính — dùng linh hoạt cả giao tiếp lẫn bài viết.' };
}

function buildEnglishViTraps(word, lower, role, ipa = '') {
  const traps = [];
  if (role === 'uncountable_noun') {
    traps.push(`Không thêm "-s" hoặc mạo từ "a/an" trực tiếp trước "${word}" (tránh lỗi kiểu "a ${word}" / "${word}s").`);
  }
  if (role === 'plural_noun') {
    traps.push(`"${word}" luôn ở dạng số nhiều — động từ phải chia số nhiều ("These ${word} are...").`);
  }
  if (/^(kn|wr|gn)/.test(lower)) {
    traps.push(`Chữ "${lower.slice(0, 1)}" đầu từ là âm câm (silent letter) — không đọc thành âm tiếng Việt!`);
  }
  if (/mb$/.test(lower)) {
    traps.push('Âm "-b" cuối sau "m" là âm câm — đừng bật /b/ ở cuối.');
  }
  if (/th/.test(lower)) {
    traps.push('Âm "th" (/θ/ hoặc /ð/) phải đặt đầu lưỡi chạm nhẹ răng trên — tránh đọc thành /t/ hoặc /d/ kiểu Việt.');
  }
  if (/[szx]$|sh$|ch$|ce$|ge$/.test(lower)) {
    traps.push(`Chú ý âm gió / âm xuýt cuối từ "${word}"; khi thêm "-s/-es" đọc thành /ɪz/.`);
  } else if (/[tdkpfgv]$/.test(lower)) {
    traps.push(`Giữ bật nhẹ phụ âm cuối trong "${word}" (${ipa || `/${word}/`}) để không mất nghĩa khi nghe.`);
  }
  if (traps.length === 0) {
    traps.push(`Kiểm tra trọng âm chính trong IPA ${ipa || `/${word}/`} và tránh dịch từng chữ theo trật tự tiếng Việt.`);
  }
  return traps.slice(0, 3);
}

export function buildEnglishAcademicProfile(item, role = 'countable_noun', meanClean = '') {
  const word = String(item?.word || '').trim();
  const lower = word.toLowerCase();
  const cefrInfo = mapEnglishLevelToCefr(item?.level);
  const register = estimateEnglishRegister(item?.level, role);
  const etymology = EN_PREFIX_ROOTS.find((r) => r.match.test(lower)) || null;
  const rel = EN_LEXICAL_RELATIONS[lower] || null;

  const syllables = String(item?.ipa || '')
    .split(/[ˈˌ.]/g)
    .filter((s) => s && !/^[/\[\]\s]+$/.test(s)).length;

  return {
    frameworkLabel: `CEFR ${cefrInfo.cefr} • IELTS ${cefrInfo.ielts}`,
    tierDesc: cefrInfo.label,
    registerTag: register.tag,
    registerDesc: register.desc,
    domain: item?.category || item?.unit || item?.level || 'General English',
    etymology: etymology
      ? { label: etymology.label, meaning: etymology.meaning, siblings: etymology.siblings }
      : {
          label: syllables > 2 ? 'Từ đa âm tiết học thuật' : 'Từ gốc Germanic / Core',
          meaning: syllables > 2
            ? 'Xác định trọng âm chính và gốc từ để suy đoán nghĩa của cả họ từ.'
            : 'Từ vựng nền tảng ngắn gọn — ưu tiên luyện phát âm bật phụ âm cuối chuẩn.',
          siblings: []
        },
    synonyms: rel?.syn || [],
    antonyms: rel?.ant || [],
    viTraps: buildEnglishViTraps(word, lower, role, item?.ipa || ''),
    selfCheckPrompt: `Tự đặt 1 câu hoàn chỉnh có "${word}" (${meanClean}) thể hiện rõ bối cảnh thực tế và đọc to đúng IPA ${item?.ipa || ''}.`
  };
}

// ---------------------------------------------------------------------------
// CHINESE ACADEMIC TABLES
// ---------------------------------------------------------------------------
const ZH_LEXICAL_RELATIONS = {
  好: { syn: ['棒', '不错', '优秀'], ant: ['坏', '差'] },
  坏: { syn: ['糟糕', '差劲'], ant: ['好', '棒'] },
  大: { syn: ['巨大', '宽广'], ant: ['小', '微小'] },
  小: { syn: ['微小', '袖珍'], ant: ['大', '巨大'] },
  快: { syn: ['迅速', '飞快'], ant: ['慢', '缓慢'] },
  慢: { syn: ['缓慢', '迟缓'], ant: ['快', '迅速'] },
  买: { syn: ['购买', '选购'], ant: ['卖', '出售'] },
  卖: { syn: ['出售', '销售'], ant: ['买', '购买'] },
  学习: { syn: ['读书', '研习', '进修'], ant: ['荒废'] },
  高兴: { syn: ['开心', '快乐', '愉快'], ant: ['难过', '伤心'] },
  开心: { syn: ['高兴', '快乐', '欢喜'], ant: ['难过', '伤心'] },
  难过: { syn: ['伤心', '沮丧'], ant: ['开心', '高兴'] },
  聪明: { syn: ['机灵', '智慧', '睿智'], ant: ['笨', '糊涂'] },
  容易: { syn: ['简单', '轻松'], ant: ['困难', '难'] },
  困难: { syn: ['难', '艰巨', '棘手'], ant: ['容易', '简单'] },
  重要: { syn: ['关键', '核心', '首要'], ant: ['次要', '无关紧要'] },
  喜欢: { syn: ['喜爱', '热爱', '欣赏'], ant: ['讨厌', '厌恶'] },
  保护: { syn: ['维护', '守护', '保卫'], ant: ['破坏', '伤害'] },
  开始: { syn: ['开启', '启动', '着手'], ant: ['结束', '终止'] },
  结束: { syn: ['完成', '终止', '落幕'], ant: ['开始', '启动'] },
  成功: { syn: ['顺利', '成就', '胜利'], ant: ['失败', '挫折'] },
  朋友: { syn: ['好友', '伙伴', '同伴'], ant: ['敌人', '对手'] },
  安全: { syn: ['平安', '可靠', '稳妥'], ant: ['危险', '风险'] },
  帮助: { syn: ['协助', '支援', '辅导'], ant: ['阻碍', '妨碍'] },
  明白: { syn: ['理解', '懂得', '清楚'], ant: ['糊涂', '困惑'] },
  漂亮: { syn: ['美丽', '好看', '优雅'], ant: ['丑陋', '难看'] }
};

function mapHskToCefr(hsk = 1, hsk30Band = '') {
  const lv = Number(hsk) || 1;
  const bandLabel = hsk30Band ? `HSK 3.0 ${hsk30Band}` : `HSK ${lv}`;
  if (lv <= 1) return { label: `${bandLabel} • CEFR A1`, desc: 'Nhập môn giao tiếp cơ bản' };
  if (lv === 2) return { label: `${bandLabel} • CEFR A1–A2`, desc: 'Sơ cấp đời sống hằng ngày' };
  if (lv === 3) return { label: `${bandLabel} • CEFR A2–B1`, desc: 'Tiền trung cấp chủ động' };
  if (lv === 4) return { label: `${bandLabel} • CEFR B1–B2`, desc: 'Trung cấp du học & làm việc' };
  if (lv === 5) return { label: `${bandLabel} • CEFR B2–C1`, desc: 'Trung cao cấp học thuật' };
  return { label: `${bandLabel} • CEFR C1–C2`, desc: 'Cao cấp 书面语 & HSK 7–9' };
}

function estimateChineseRegister(entry, role = '') {
  if (role === 'idiom') return { tag: '成语 • 书面语', desc: 'Thành ngữ 4 chữ điển cố — tăng mạnh điểm Writing & bài phát biểu HSK 5–9.' };
  const lv = Number(entry?.hsk) || 1;
  if (lv >= 6) return { tag: '书面语 (Văn viết)', desc: 'Thường gặp trong báo chí, luận văn, hợp đồng & đề đọc hiểu HSK 6–9.' };
  if (lv >= 4) return { tag: '通用 / 书面', desc: 'Dùng chuẩn cả trong giao tiếp lịch sự, email công việc lẫn thi HSK 4–5.' };
  return { tag: '口语 (Khẩu ngữ)', desc: 'Tần suất cao trong hội thoại hằng ngày — ưu tiên phản xạ nghe nói.' };
}

function buildChineseViTraps(entry, role, hz, py, mwInfo) {
  const traps = [];
  if (entry?.hasToneSandhi) {
    traps.push('Từ này có **biến điệu thanh điệu** (3+3 hoặc 一/不) — khi đọc liền phải đổi thanh tự nhiên!');
  }
  if (/q|x|j/.test(py) && /[uüǖǘǚǜ]/.test(py)) {
    traps.push('Âm "u" sau j / q / x luôn là âm **ü** tròn môi (bỏ hai dấu chấm trên chữ) — tránh đọc thành "u" phẳng!');
  }
  if (/zh|ch|sh/.test(py)) {
    traps.push('Phụ âm cuốn lưỡi **zh / ch / sh**: cong nhẹ đầu lưỡi lên vòm miệng (khác z / c / s thẳng lưỡi).');
  }
  if (role === 'separable_verb') {
    traps.push(`"${hz}" là **động từ ly hợp (离合词)** — tuyệt đối KHÔNG đặt tân ngữ trực tiếp sau cả cụm!`);
  }
  if (mwInfo?.explicit) {
    traps.push(`Ghi nhớ đúng lượng từ đi kèm: **${mwInfo.mw} (${mwInfo.mwPinyin})** — tránh lạm dụng "个" cho mọi danh từ.`);
  }
  if (traps.length === 0) {
    traps.push(`Chú ý tách biệt âm Hán–Việt **${entry?.hanViet || hz}** với nghĩa hiện đại tiếng Trung (tránh bẫy từ giả bạn).`);
  }
  return traps.slice(0, 3);
}

export function buildChineseAcademicProfile(entry, role = 'noun', hz = '', py = '', meanVi = '', mwInfo = null) {
  const cefrInfo = mapHskToCefr(entry?.hsk, entry?.hsk30Band);
  const register = estimateChineseRegister(entry, role);
  const rel = ZH_LEXICAL_RELATIONS[hz] || null;

  return {
    frameworkLabel: cefrInfo.label,
    tierDesc: cefrInfo.desc,
    registerTag: register.tag,
    registerDesc: register.desc,
    domain: entry?.topic || `HSK ${entry?.hsk || 1}`,
    etymology: {
      label: entry?.hanViet ? `Hán–Việt: ${entry.hanViet}` : `Bộ thủ: ${entry?.radical || 'Cơ bản'}`,
      meaning: `Bộ thủ chính: ${entry?.radical || 'đang phân tích'} • Số nét chuẩn: ${entry?.strokes || '?'} nét • ${
        entry?.traditional && entry.traditional !== hz
          ? `Phồn thể: ${entry.traditional}`
          : 'Giản thể & phồn thể đồng dạng'
      }`,
      siblings: Array.isArray(entry?.wordBreakdown)
        ? entry.wordBreakdown.map((b) => `${b.char} (${b.hanViet || b.pinyin})`).slice(0, 6)
        : []
    },
    synonyms: rel?.syn || [],
    antonyms: rel?.ant || [],
    viTraps: buildChineseViTraps(entry, role, hz, py, mwInfo),
    selfCheckPrompt: `Tự viết tay chữ "${hz}" (${entry?.strokes || '?'} nét) đúng bút thuận và nói 1 câu có "${hz}" (${meanVi}).`
  };
}
