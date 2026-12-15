/**
 * hsk30MasterTaxonomy.js — Hệ Thống Mục Lục & Phân Loại Hạng Mục HSK 3.0 Từ Cơ Bản → Trung Cấp → Nâng Cao
 *
 * Phân chia 100% toàn bộ 2,310+ từ vựng tiếng Trung & 100 bài giáo trình HSK 3.0 thành:
 * - 3 Cấp Độ Rõ Ràng: PHẦN I (Cơ Bản HSK 1–3) → PHẦN II (Trung Cấp HSK 4–6) → PHẦN III (Nâng Cao HSK 7–9)
 * - 18 Chủ Đề Chuẩn Hóa (I.1 → III.6) gom gọn 255 nhãn chủ đề lẻ thành hệ thống mục lục mạch lạc, không sót từ nào.
 * - 9 Chương Giáo Trình HSK 3.0 (Chương 1.1 → Chương 3.3) gom trọn 100 bài học theo đúng tiến trình từ dễ đến khó.
 */

import { CHINESE_DICTIONARY_DATABASE } from '../constants/chineseDictionaryDatabase.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';

export const HSK30_DIFFICULTY_TIERS = [
  {
    id: 'basic',
    roman: 'PHẦN I',
    shortLabel: 'Cơ Bản (HSK 1–3)',
    title: 'CẤP 1 • CƠ BẢN (Sơ Đẳng 初等 · HSK 1 → HSK 3)',
    subtitle: 'Nền tảng phát âm tứ thanh, chào hỏi, gia đình, số đếm, thời gian, ăn uống, sinh hoạt & động/tính từ thiết yếu.',
    icon: '🌱',
    hskLevels: [1, 2, 3],
    bands: [1, 2, 3],
    accentBorder: 'border-emerald-400/45',
    accentBg: 'bg-emerald-950/20',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    pillActive: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 border-emerald-200'
  },
  {
    id: 'intermediate',
    roman: 'PHẦN II',
    shortLabel: 'Trung Cấp (HSK 4–6)',
    title: 'CẤP 2 • TRUNG CẤP (Trung Đẳng 中等 · HSK 4 → HSK 6)',
    subtitle: 'Giao thông & thanh toán số TQ, du lịch, công sở–thương mại, y tế–thể thao, cảm xúc–xã hội, thiên nhiên & du học CSC.',
    icon: '🔥',
    hskLevels: [4, 5, 6],
    bands: [4, 5, 6],
    accentBorder: 'border-amber-400/45',
    accentBg: 'bg-amber-950/20',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    pillActive: 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 border-amber-200'
  },
  {
    id: 'advanced',
    roman: 'PHẦN III',
    shortLabel: 'Nâng Cao (HSK 7–9)',
    title: 'CẤP 3 • NÂNG CAO (Cao Đẳng 高等 · HSK 7 → HSK 9)',
    subtitle: 'Công nghệ AI & vũ trụ, tư duy phản biện, thành ngữ tứ tự–văn học–nghệ thuật, lịch sử–triết học, kinh tế–pháp luật & dịch thuật.',
    icon: '👑',
    hskLevels: [5, 6],
    bands: [7, 8, 9],
    accentBorder: 'border-rose-400/45',
    accentBg: 'bg-rose-950/20',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    pillActive: 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-300'
  }
];

export const HSK30_VOCAB_THEMES = [
  // ==================== PHẦN I: CƠ BẢN (I.1 -> I.6) ====================
  {
    id: 'b1_greetings_family',
    code: 'I.1',
    tier: 'basic',
    icon: '👋',
    title: 'Chào Hỏi, Xưng Hô & Gia Đình',
    zhTitle: '问候、称呼与家庭',
    desc: 'Đại từ nhân xưng, câu hỏi nghi vấn, người thân, chào hỏi & khẩu ngữ giao tiếp hàng ngày.',
    keywords: ['giao tiếp', 'đại từ', 'nghi vấn', 'gia đình', 'xưng hô', 'con người', 'khẩu ngữ', 'nhân vật', 'bạn bè', 'lễ nghi']
  },
  {
    id: 'b2_numbers_time_dir',
    code: 'I.2',
    tier: 'basic',
    icon: '🔢',
    title: 'Số Đếm, Thời Gian, Phương Hướng & Lượng Từ',
    zhTitle: '数字、时间、方位与量词',
    desc: 'Số đếm, toán học cơ bản, ngày giờ mùa vụ, phương hướng vị trí, hình học & hệ thống lượng từ chuẩn.',
    keywords: ['số đếm', 'toán học', 'thời gian', 'phương hướng', 'lượng từ', 'hình học', 'đơn vị', 'lịch']
  },
  {
    id: 'b3_food_drink',
    code: 'I.3',
    tier: 'basic',
    icon: '🍜',
    title: 'Ẩm Thực, Trái Cây, Rau Củ & Đồ Uống',
    zhTitle: '饮食、水果与饮品',
    desc: 'Món ăn, gọi món nhà hàng, trái cây, rau củ, gia vị, trà sữa & văn hóa ẩm thực Trung–Việt.',
    keywords: ['ẩm thực', 'trái cây', 'đồ uống', 'thực phẩm', 'rau', 'món ăn', 'nhà hàng', 'bánh', 'nấu ăn']
  },
  {
    id: 'b4_home_clothes_color',
    code: 'I.4',
    tier: 'basic',
    icon: '🏡',
    title: 'Nhà Cửa, Đồ Dùng, Trang Phục & Màu Sắc',
    zhTitle: '家居、服饰与颜色',
    desc: 'Đồ dùng gia đình, nội thất, quần áo giày dép, màu sắc cơ bản & sinh hoạt thường nhật.',
    keywords: ['đồ dùng', 'nhà cửa', 'nội thất', 'trang phục', 'quần áo', 'màu sắc', 'sinh hoạt', 'phòng', 'vật dụng', 'đồ chơi']
  },
  {
    id: 'b5_core_verbs_grammar',
    code: 'I.5',
    tier: 'basic',
    icon: '⚡',
    title: 'Động Từ, Tính Từ & Hư Từ Cốt Lõi',
    zhTitle: '核心动词、形容词与虚词',
    desc: 'Hệ thống động từ hành động, tính từ miêu tả, phó từ, giới từ & liên từ nền tảng để đặt câu chuẩn.',
    keywords: ['động từ', 'tính từ', 'phó từ', 'hư từ', 'giới từ', 'liên từ', 'trợ từ', 'hành động', 'trạng thái']
  },
  {
    id: 'b6_school_places',
    code: 'I.6',
    tier: 'basic',
    icon: '🏫',
    title: 'Trường Học, Học Tập & Địa Danh Cơ Bản',
    zhTitle: '学校学习与国家城市',
    desc: 'Lớp học, dụng cụ học tập, môn học cơ bản, văn phòng, quốc gia & các thành phố lớn.',
    keywords: ['học tập', 'trường học', 'văn phòng', 'quốc gia', 'địa danh', 'thành phố', 'giáo dục']
  },

  // ==================== PHẦN II: TRUNG CẤP (II.1 -> II.6) ====================
  {
    id: 'i1_transport_china_life',
    code: 'II.1',
    tier: 'intermediate',
    icon: '🚄',
    title: 'Giao Thông, Du Lịch & Đời Sống Số TQ',
    zhTitle: '交通出行、旅游与数字生活',
    desc: 'Tàu cao tốc, tàu điện ngầm, sân bay, du lịch, thuê nhà, ký túc xá & thanh toán QR WeChat/Alipay.',
    keywords: ['giao thông', 'du lịch', 'ký túc xá', 'thanh toán', 'thuê nhà', 'di chuyển', 'khách sạn', 'phương tiện', 'hàng không', 'đường phố']
  },
  {
    id: 'i2_work_business_finance',
    code: 'II.2',
    tier: 'intermediate',
    icon: '💼',
    title: 'Nghề Nghiệp, Công Sở, Thương Mại & Tài Chính',
    zhTitle: '职业、职场、商贸与金融',
    desc: 'Nghề nghiệp, phỏng vấn xin việc, họp hành, mua sắm thương mại, ngân hàng & tài chính cá nhân.',
    keywords: ['nghề nghiệp', 'công việc', 'thương mại', 'tài chính', 'mua sắm', 'kinh doanh', 'ngân hàng', 'tiền tệ', 'doanh nghiệp', 'công sở', 'chức vụ']
  },
  {
    id: 'i3_health_body_sports',
    code: 'II.3',
    tier: 'intermediate',
    icon: '🏥',
    title: 'Cơ Thể, Y Tế, Sức Khỏe & Thể Thao',
    zhTitle: '身体、医疗健康与体育',
    desc: 'Bộ phận cơ thể, triệu chứng khám bệnh, bệnh viện, dinh dưỡng, rèn luyện thể thao & vận động.',
    keywords: ['cơ thể', 'sức khỏe', 'y tế', 'bệnh', 'thể thao', 'vận động', 'bệnh viện', 'giải phẫu', 'dinh dưỡng']
  },
  {
    id: 'i4_emotion_character_society',
    code: 'II.4',
    tier: 'intermediate',
    icon: '😊',
    title: 'Cảm Xúc, Tính Cách & Đời Sống Xã Hội',
    zhTitle: '情感、性格与社会生活',
    desc: 'Sắc thái cảm xúc, phẩm chất tính cách, quan hệ xã hội, giao tiếp ứng xử & tâm lý học đời sống.',
    keywords: ['cảm xúc', 'tính cách', 'tâm lý', 'xã hội', 'phẩm chất', 'đạo đức', 'tình cảm', 'cộng đồng', 'giải trí', 'lễ hội']
  },
  {
    id: 'i5_nature_animals_weather',
    code: 'II.5',
    tier: 'intermediate',
    icon: '🌿',
    title: 'Thiên Nhiên, Thời Tiết, Động Thực Vật & Địa Lý',
    zhTitle: '自然气候、动植物与地理',
    desc: 'Động vật, thực vật, sinh vật biển, hoang dã, thời tiết khí hậu, địa lý tự nhiên & bảo vệ môi trường.',
    keywords: ['động vật', 'thực vật', 'thời tiết', 'thiên nhiên', 'địa lý', 'sinh vật', 'biển', 'hoang dã', 'môi trường', 'sinh thái', 'côn trùng', 'chim', 'cây', 'hoa', 'nông nghiệp']
  },
  {
    id: 'i6_university_csc_lang',
    code: 'II.6',
    tier: 'intermediate',
    icon: '🎓',
    title: 'Giảng Đường Đại Học, Du Học CSC & Ngôn Ngữ',
    zhTitle: '高校学习、留学申请与语言',
    desc: 'Từ vựng giảng đường đại học TQ, thi cử HSK 3.0, hồ sơ học bổng CSC, visa & ngôn ngữ học.',
    keywords: ['giảng đường', 'du học', 'học bổng', 'csc', 'thi cử', 'ngôn ngữ', 'đại học', 'nghiên cứu', 'thư viện']
  },

  // ==================== PHẦN III: NÂNG CAO (III.1 -> III.6) ====================
  {
    id: 'a1_tech_ai_digital',
    code: 'III.1',
    tier: 'advanced',
    icon: '🤖',
    title: 'Công Nghệ AI, Kỹ Thuật, Điện Tử & Mạng Số',
    zhTitle: '人工智能、互联网与现代科技',
    desc: 'Trí tuệ nhân tạo, internet, thiết bị điện tử, năng lượng, kỹ thuật số & sáng tạo công nghệ.',
    keywords: ['công nghệ', 'kỹ thuật', 'điện tử', 'mạng', 'năng lượng', 'internet', 'ai', 'phần mềm', 'số hóa']
  },
  {
    id: 'a2_logic_thinking_discourse',
    code: 'III.2',
    tier: 'advanced',
    icon: '🧠',
    title: 'Tư Duy Logic, Khái Niệm & Diễn Ngôn Học Thuật',
    zhTitle: '逻辑思维与学术表达',
    desc: 'Động từ tư duy, phân tích, suy luận, lập luận tranh biện, khái niệm trừu tượng & văn viết cao cấp.',
    keywords: ['tư duy', 'logic', 'khái niệm', 'phân tích', 'lập luận', 'học thuật', 'trừu tượng', 'đánh giá', 'phương pháp']
  },
  {
    id: 'a3_idioms_literature_art',
    code: 'III.3',
    tier: 'advanced',
    icon: '🏮',
    title: 'Thành Ngữ Tứ Tự, Văn Học, Nghệ Thuật & Kiến Trúc',
    zhTitle: '经典成语、文学与艺术建筑',
    desc: 'Thành ngữ kinh điển (成语), tục ngữ, văn học, thư pháp, âm nhạc, hội họa, điện ảnh & kiến trúc.',
    keywords: ['thành ngữ', 'tục ngữ', 'văn học', 'nghệ thuật', 'âm nhạc', 'kiến trúc', 'hội họa', 'điện ảnh', 'sân khấu', 'thơ', 'mỹ thuật']
  },
  {
    id: 'a4_history_philosophy_culture',
    code: 'III.4',
    tier: 'advanced',
    icon: '📜',
    title: 'Lịch Sử, Triết Học, Văn Hóa & Tiền Sử',
    zhTitle: '历史、哲学、文化与自然灾害',
    desc: 'Lịch sử Trung Hoa & thế giới, triết học, văn hóa truyền thống, khảo cổ–tiền sử & thiên tai địa chất.',
    keywords: ['lịch sử', 'triết học', 'văn hóa', 'khủng long', 'tiền sử', 'thiên tai', 'tôn giáo', 'truyền thống', 'di sản', 'quân sự', 'chiến tranh']
  },
  {
    id: 'a5_macro_econ_law_policy',
    code: 'III.5',
    tier: 'advanced',
    icon: '⚖️',
    title: 'Kinh Tế Vĩ Mô, Pháp Luật, Chính Trị & Truyền Thông',
    zhTitle: '宏观经济、法律与公共治理',
    desc: 'Kinh tế vĩ mô, pháp luật, quyền sở hữu, chính sách công, ngoại giao, báo chí & quản trị hiện đại.',
    keywords: ['kinh tế', 'pháp luật', 'luật', 'chính trị', 'ngoại giao', 'truyền thông', 'báo chí', 'quản trị', 'chính sách', 'an ninh', 'quốc tế']
  },
  {
    id: 'a6_science_cosmos_optics',
    code: 'III.6',
    tier: 'advanced',
    icon: '🌌',
    title: 'Khoa Học Tự Nhiên, Sinh Học, Quang Học & Vũ Trụ',
    zhTitle: '自然科学、生物学与宇宙天文',
    desc: 'Thiên văn vũ trụ, khoa học tự nhiên, sinh học, vật lý, hóa học, đá quý–quang học & chuyên sâu đa ngành.',
    keywords: ['khoa học', 'vũ trụ', 'thiên văn', 'sinh học', 'quang học', 'đá quý', 'sắc màu', 'hóa học', 'vật lý']
  }
];

function normalizeKey(str) {
  return String(str || '').toLowerCase().trim();
}

/**
 * Deterministically assigns EVERY entry in CHINESE_DICTIONARY_DATABASE to one of the 18 Master Themes.
 */
export function classifyVocabEntryThemeId(entry) {
  const rawTopic = normalizeKey(entry?.rawTopic || entry?.topic || '');
  const studyTag = normalizeKey(entry?.studyAbroadTag || '');
  const combined = `${rawTopic} ${studyTag}`;

  // High-precision overrides for well-known large topics
  if (rawTopic.includes('sắc màu, đá quý') || rawTopic.includes('quang học')) return 'a6_science_cosmos_optics';
  if (rawTopic.includes('màu sắc')) return 'b4_home_clothes_color';
  if (rawTopic.includes('thành ngữ')) return 'a3_idioms_literature_art';
  if (rawTopic.includes('du học') || rawTopic.includes('giảng đường') || rawTopic.includes('học bổng')) {
    return 'i6_university_csc_lang';
  }
  if (rawTopic.includes('ký túc xá') || rawTopic.includes('thanh toán số') || rawTopic.includes('thuê nhà')) {
    return 'i1_transport_china_life';
  }

  for (const theme of HSK30_VOCAB_THEMES) {
    if (!theme.keywords || theme.keywords.length === 0) continue;
    for (const kw of theme.keywords) {
      if (combined.includes(kw)) return theme.id;
    }
  }

  // Fallback by HSK level so even uncommon custom topics land in the right difficulty tier
  const hsk = Number(entry?.hsk) || 1;
  const band = Number(entry?.hsk30Band) || hsk;
  if (band <= 3) return 'b5_core_verbs_grammar';
  if (band <= 5) return 'i4_emotion_character_society';
  return 'a6_science_cosmos_optics';
}

let cachedVocabDirectory = null;
let taxonomyLifecycleRegistered = false;

function ensureTaxonomyLifecycle() {
  if (taxonomyLifecycleRegistered) return;
  taxonomyLifecycleRegistered = true;
  registerSubsystem({
    id: 'hsk30_taxonomy_cache',
    name: 'Phân Loại 2,310 Từ & 100 Bài HSK 3.0',
    category: 'data',
    routeScope: ['chinese_dict'],
    estMemoryMB: 5.5,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      cachedVocabDirectory = null;
      cachedLessonSource = null;
      cachedLessonDirectory = null;
    }
  });
}

/**
 * Builds the complete Basic -> Intermediate -> Advanced Vocabulary Directory (cached).
 */
export function getChineseVocabMasterDirectory(entries = CHINESE_DICTIONARY_DATABASE) {
  ensureTaxonomyLifecycle();
  markSubsystemActive('hsk30_taxonomy_cache');
  const isDefault = entries === CHINESE_DICTIONARY_DATABASE;
  if (isDefault && cachedVocabDirectory) return cachedVocabDirectory;

  const entryToThemeMap = new Map();
  const bucketMap = new Map(HSK30_VOCAB_THEMES.map((t) => [t.id, []]));

  for (const entry of entries) {
    const themeId = classifyVocabEntryThemeId(entry);
    entryToThemeMap.set(entry.id, themeId);
    const list = bucketMap.get(themeId);
    if (list) list.push(entry);
  }

  const themesWithStats = HSK30_VOCAB_THEMES.map((theme) => {
    const list = (bucketMap.get(theme.id) || []).sort((a, b) => {
      const ba = Number(a.hsk30Band) || Number(a.hsk) || 1;
      const bb = Number(b.hsk30Band) || Number(b.hsk) || 1;
      if (ba !== bb) return ba - bb;
      return (Number(a.hsk) || 1) - (Number(b.hsk) || 1);
    });
    const hskMin = list.length > 0 ? Math.min(...list.map((w) => Number(w.hsk) || 1)) : 1;
    const hskMax = list.length > 0 ? Math.max(...list.map((w) => Number(w.hsk) || 1)) : 6;
    const sampleChars = list
      .slice(0, 6)
      .map((w) => String(w.hanzi || '').split('/')[0].trim())
      .filter(Boolean);
    return {
      ...theme,
      count: list.length,
      hskRange: hskMin === hskMax ? `HSK ${hskMin}` : `HSK ${hskMin}–${hskMax}`,
      sampleChars,
      entries: list
    };
  });

  const tiers = HSK30_DIFFICULTY_TIERS.map((tier) => {
    const tierThemes = themesWithStats.filter((t) => t.tier === tier.id);
    const totalWords = tierThemes.reduce((sum, t) => sum + t.count, 0);
    return {
      ...tier,
      totalWords,
      themes: tierThemes
    };
  });

  const result = {
    totalWords: entries.length,
    tiers,
    themesById: new Map(themesWithStats.map((t) => [t.id, t])),
    entryToThemeMap
  };

  if (isDefault) cachedVocabDirectory = result;
  return result;
}

// ==================== 100 HSK 3.0 LESSONS: 9 STRUCTURED CHAPTERS (BASIC -> ADVANCED) ====================

export const HSK30_LESSON_CHAPTERS = [
  // PHẦN I: CƠ BẢN (Bậc 1–3 · 40 Bài)
  {
    id: 'ch_1_1',
    code: 'Chương 1.1',
    tier: 'basic',
    bandLabel: 'Bậc 1 • Nền Tảng Âm & Chữ',
    icon: '🎵',
    title: 'Ngữ Âm Tứ Thanh, Biến Điệu & Chiết Tự Bộ Thủ',
    desc: 'Làm chủ 4 thanh điệu chuẩn Bắc Kinh, quy tắc biến điệu 一/不/thanh 3 và chiết tự chữ Hán cơ bản.',
    match: (l) => l.band <= 3 && /ngữ âm|thanh điệu|chiết tự|bộ thủ/i.test(l.category)
  },
  {
    id: 'ch_1_2',
    code: 'Chương 1.2',
    tier: 'basic',
    bandLabel: 'Bậc 1–2 • Giao Tiếp & Từ Loại',
    icon: '💬',
    title: 'Giao Tiếp Sinh Tồn, Số Đếm, Thời Gian & Lượng Từ',
    desc: 'Chào hỏi, đặt câu hỏi nghi vấn, số đếm, ngày giờ, phương hướng, động từ năng nguyện & lượng từ.',
    match: (l) =>
      l.band <= 3 &&
      /giao tiếp|từ vựng|thời gian|phương vị|động từ|từ loại|hội thoại/i.test(l.category)
  },
  {
    id: 'ch_1_3',
    code: 'Chương 1.3',
    tier: 'basic',
    bandLabel: 'Bậc 1–3 • Khung Ngữ Pháp Sơ Đẳng',
    icon: '📐',
    title: 'Ngữ Pháp Cốt Lõi, So Sánh, Bổ Ngữ & Phân Biệt Từ Sơ Cấp',
    desc: 'Trật tự câu chuẩn, 了/着/过, 是…的, câu so sánh 比, bổ ngữ kết quả–xu hướng & phân biệt từ dễ nhầm.',
    match: (l) => l.band <= 3
  },

  // PHẦN II: TRUNG CẤP (Bậc 4–6 · 35 Bài)
  {
    id: 'ch_2_1',
    code: 'Chương 2.1',
    tier: 'intermediate',
    bandLabel: 'Bậc 4–5 • Ngữ Pháp Trung Đẳng',
    icon: '⚙️',
    title: 'Câu Chữ 把 / 被, Bổ Ngữ Khả Năng & Liên Từ Học Thuật',
    desc: 'Chinh phục cấu trúc ngữ pháp cốt lõi để đạt HSK 4–5 du học Đại học TQ và viết đoạn văn mạch lạc.',
    match: (l) =>
      l.band >= 4 &&
      l.band <= 6 &&
      /ngữ pháp|bổ ngữ|giới từ|liên từ/i.test(l.category)
  },
  {
    id: 'ch_2_2',
    code: 'Chương 2.2',
    tier: 'intermediate',
    bandLabel: 'Bậc 4–6 • Tinh Chỉnh Từ Vựng & Thực Chiến',
    icon: '🔎',
    title: 'Phân Biệt Cặp Từ Gần Nghĩa & Hội Thoại Thực Tế',
    desc: 'Phân biệt chính xác các cặp từ hay bẫy trong đề HSK 4–6 và luyện phản xạ hội thoại tự nhiên.',
    match: (l) =>
      l.band >= 4 &&
      l.band <= 6 &&
      /phân biệt|hội thoại/i.test(l.category)
  },
  {
    id: 'ch_2_3',
    code: 'Chương 2.3',
    tier: 'intermediate',
    bandLabel: 'Bậc 6 • Đời Sống Số & Tổng Ôn Trung Cấp',
    icon: '📱',
    title: 'Đời Sống Số 3.0, Xã Hội Xanh, Văn Hóa & Tổng Ôn Bậc 6',
    desc: 'Chủ đề hiện đại Trung Quốc (扫码, 外卖, sống xanh, tự học) và tổng kết chuẩn Trung cấp HSK 6.',
    match: (l) => l.band >= 4 && l.band <= 6
  },

  // PHẦN III: NÂNG CAO (Bậc 7–9 · 25 Bài)
  {
    id: 'ch_3_1',
    code: 'Chương 3.1',
    tier: 'advanced',
    bandLabel: 'Bậc 7–8 • Học Thuật & Tu Từ',
    icon: '🏮',
    title: 'Thành Ngữ Tứ Tự (成语), Tu Từ & Ngữ Pháp Văn Viết Cao Cấp',
    desc: 'Dùng chuẩn thành ngữ 4 chữ, kết cấu văn viết trang trọng (以…为…, 为…所…) và hư từ nghị luận.',
    match: (l) => l.band >= 7 && /thành ngữ|tu từ|ngữ pháp cao cấp/i.test(l.category)
  },
  {
    id: 'ch_3_2',
    code: 'Chương 3.2',
    tier: 'advanced',
    bandLabel: 'Bậc 8 • Chuyên Đề Thời Đại',
    icon: '🚀',
    title: 'Chuyên Đề AI, Kinh Tế Xanh, Khoa Học Vũ Trụ & Văn Hóa',
    desc: 'Đọc hiểu báo cáo khoa học, thương mại toàn cầu, tâm lý sức khỏe và văn hóa truyền thống chuyên sâu.',
    match: (l) =>
      l.band >= 7 &&
      /công nghệ|kinh tế|thương mại|khoa học|văn hóa|sức khỏe/i.test(l.category)
  },
  {
    id: 'ch_3_3',
    code: 'Chương 3.3',
    tier: 'advanced',
    bandLabel: 'Bậc 9 • Đỉnh Cao HSK 7–9',
    icon: '🌐',
    title: 'Biên Phiên Dịch Trung–Việt, Hùng Biện, Ngoại Giao & Tổng Kết Bậc 9',
    desc: 'Rèn kỹ năng thứ 5 (Dịch thuật 翻译), tranh biện sắc bén, chữ đa âm, đọc hiểu tổng hợp & chinh phục HSK 9.',
    match: (l) => l.band >= 7
  }
];

let cachedLessonSource = null;
let cachedLessonDirectory = null;

export function getHsk30LessonChapterDirectory(lessons = []) {
  ensureTaxonomyLifecycle();
  markSubsystemActive('hsk30_taxonomy_cache');
  if (lessons && lessons.length > 0 && lessons === cachedLessonSource && cachedLessonDirectory) {
    return cachedLessonDirectory;
  }

  const assigned = new Set();
  const chapters = HSK30_LESSON_CHAPTERS.map((ch) => {
    const matched = (lessons || []).filter((l) => !assigned.has(l.id) && ch.match(l));
    matched.forEach((l) => assigned.add(l.id));
    return {
      ...ch,
      lessons: matched.sort((a, b) => a.lessonNumber - b.lessonNumber)
    };
  });

  const tiers = HSK30_DIFFICULTY_TIERS.map((tier) => {
    const tierChapters = chapters.filter((c) => c.tier === tier.id);
    const totalLessons = tierChapters.reduce((s, c) => s + c.lessons.length, 0);
    return {
      ...tier,
      totalLessons,
      chapters: tierChapters
    };
  });

  const result = {
    totalLessons: (lessons || []).length,
    chapters,
    tiers
  };
  if (lessons && lessons.length > 0) {
    cachedLessonSource = lessons;
    cachedLessonDirectory = result;
  }
  return result;
}
