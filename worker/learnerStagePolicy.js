/**
 * worker/learnerStagePolicy.js — Canonical 4-Stage Learner Segmentation, Theory Governance & Auto-Ops Policy (v132)
 *
 * Single Source of Truth shared across Worker SQLite, Admin Provisioning, Parent Portal & Auto-Ops Engine:
 *   1. stage_1_kids       — 1 Tuổi → Lớp 5 (Mầm Non & Tiểu Học · 1–11 tuổi)
 *      -> Zero-noise Kids Studio; Theory LOCKED to Alphabet + Age-Appropriate Foundations ONLY unless unlocked by Admin/Parent!
 *   2. stage_2_middle     — Lớp 6 → Lớp 9 (THCS · 11–15 tuổi)
 *      -> Clean Middle-School Focus Campus; 100% Theory UNLOCKED + THCS/Exam-10/KET-PET/HSK 1–4 focus.
 *   3. stage_3_hs_uni     — Lớp 10 → Đại Học (THPT & Sinh Viên · 15–22 tuổi)
 *      -> Academic Exam Workspace; 100% Theory UNLOCKED + IELTS/TOEIC/VSTEP/HSG/HSK 1–9 + AI Video Translator.
 *   4. stage_4_pro_abroad — Đi Làm · Học Thi Lấy Bằng · Du Học · Giao Tiếp Hằng Ngày (18+ Pro)
 *      -> Executive Career & Global Studio; 100% Theory UNLOCKED + 1,000 Scenarios, Connected Speech, Cert Exams & CSC Study Abroad.
 */

export const ALL_PLATFORM_TABS = Object.freeze([
  'home', 'phonetics', 'flashcards', 'poster', 'detailed_path',
  'english_theory', 'english_exams', 'exam_guide',
  'chinese_dict', 'chinese_theory', 'chinese_writing', 'daily_scenarios',
  'super_arena', 'memory_game', 'games', 'co_study',
  'video_academy', 'video_composer'
]);

export const DEFAULT_STAGE_PRICES_VND = Object.freeze({
  stage_1_kids: { basic: 0, advanced: 149000, vip_pro: 499000 },
  stage_2_middle: { basic: 0, advanced: 199000, vip_pro: 499000 },
  stage_3_hs_uni: { basic: 0, advanced: 249000, vip_pro: 499000 },
  stage_4_pro_abroad: { basic: 0, advanced: 299000, vip_pro: 499000 }
});

export const STAGE_IDS = Object.freeze([
  'stage_1_kids',
  'stage_2_middle',
  'stage_3_hs_uni',
  'stage_4_pro_abroad'
]);

export const KIDS_SAFE_EN_THEORY_DOMAINS = Object.freeze([
  'phonetics_rules',
  'parts_of_speech',
  'sentence_types_syntax'
]);

export const KIDS_SAFE_ZH_THEORY_DOMAINS = Object.freeze([
  'zh_pinyin_tones',
  'zh_characters_radicals'
]);

export const ALL_EN_THEORY_DOMAIN_CATALOG = Object.freeze([
  { id: 'phonetics_rules', tier: 'basic', kidsSafe: true, label: 'Ngữ Âm, Bảng Chữ & Quy Tắc Đọc Cơ Bản' },
  { id: 'parts_of_speech', tier: 'basic', kidsSafe: true, label: 'Từ Loại Cơ Bản (Danh, Động, Tính, Mạo Từ)' },
  { id: 'sentence_types_syntax', tier: 'basic', kidsSafe: true, label: '5 Mẫu Câu Cốt Lõi & Câu Chào Hỏi Đơn Giản' },
  { id: 'twelve_tenses', tier: 'core', kidsSafe: false, label: 'Toàn Bộ 12 Thì Tiếng Anh & Phối Hợp Thì' },
  { id: 'subject_verb_agreement', tier: 'core', kidsSafe: false, label: '18 Quy Tắc Hòa Hợp Chủ Ngữ – Động Từ' },
  { id: 'modals_c1', tier: 'core', kidsSafe: false, label: 'Động Từ Khuyết Thiếu (Modals & Suy Luận)' },
  { id: 'passive_voice', tier: 'core', kidsSafe: false, label: 'Thể Bị Động Toàn Diện & 8 Dạng Đặc Biệt' },
  { id: 'comparisons_verbforms_linking', tier: 'core', kidsSafe: false, label: 'So Sánh, to V / V-ing & Liên Từ Mạch Lạc' },
  { id: 'conditionals_wish', tier: 'advanced', kidsSafe: false, label: 'Câu Điều Kiện (0–3, Hỗn Hợp) & Wish' },
  { id: 'relative_reported', tier: 'advanced', kidsSafe: false, label: 'Mệnh Đề Quan Hệ & Câu Gián Tiếp Chuẩn' },
  { id: 'academic_ielts_writing', tier: 'advanced', kidsSafe: false, label: 'Học Thuật IELTS 7.5–9.0 & Paraphrase' },
  { id: 'academic_punctuation_traps', tier: 'advanced', kidsSafe: false, label: 'Dấu Câu Học Thuật & Vá 12 Lỗi Người Việt' },
  { id: 'c1_c2_mastery', tier: 'master', kidsSafe: false, label: 'Siêu Nâng Cao C1–C2: 14 Đảo Ngữ & Giả Định' },
  { id: 'collocations_idioms_speaking', tier: 'master', kidsSafe: false, label: 'Collocations Vàng, Thành Ngữ & Speaking' },
  { id: 'en_master_inversion_cleft_2026', tier: 'master', kidsSafe: false, label: 'Đảo Ngữ Toàn Tập & Câu Chẻ Band 8.5–9.0' },
  { id: 'en_modern_2026_ai_workplace_vi_fixes', tier: 'master', kidsSafe: false, label: 'Tiếng Anh Công Sở AI 2026 & Sửa 12 Lỗi Việt' }
]);

export const ALL_ZH_THEORY_DOMAIN_CATALOG = Object.freeze([
  { id: 'zh_pinyin_tones', tier: 'basic', kidsSafe: true, label: 'Pinyin 4+1 Thanh Điệu & Phát Âm Cơ Bản' },
  { id: 'zh_characters_radicals', tier: 'basic', kidsSafe: true, label: 'Bút Thuận Cơ Bản & Nét Chữ Hán Nhập Môn' },
  { id: 'zh_sentence_order', tier: 'basic', kidsSafe: false, label: 'Trật Tự Câu Vàng, Số Đếm, Ngày Giờ & Tiền Tệ' },
  { id: 'zh_daily_pragmatics_hsk', tier: 'basic', kidsSafe: false, label: 'Giao Tiếp Thực Chiến, Kính Ngữ & Du Học' },
  { id: 'zh_particles_de_aspect', tier: 'core', kidsSafe: false, label: 'Trợ Từ 的·地·得 & Động Thái 了·着·过' },
  { id: 'zh_complements_7', tier: 'core', kidsSafe: false, label: 'Trọn Bộ 7 Loại Bổ Ngữ Tiếng Trung (补语)' },
  { id: 'zh_ba_bei_special', tier: 'core', kidsSafe: false, label: 'Câu Chữ 把, 被, Tồn Hiện & Liên Động' },
  { id: 'zh_comparison_time_adverbs', tier: 'core', kidsSafe: false, label: 'Hệ Thống So Sánh, Phó Từ & Năng Nguyện' },
  { id: 'zh_pronouns_special_usage', tier: 'advanced', kidsSafe: false, label: 'Đại Từ Phiếm Chỉ, Động Từ Ly Hợp & Giới Từ' },
  { id: 'zh_complex_clauses', tier: 'advanced', kidsSafe: false, label: '8 Loại Câu Phức & Liên Từ Biện Chứng' },
  { id: 'zh_academic_discourse', tier: 'advanced', kidsSafe: false, label: 'Cú Pháp Học Thuật HSK 3.0 (Bậc 7–9)' },
  { id: 'zh_vi_traps_false_friends', tier: 'advanced', kidsSafe: false, label: '24 Cặp Hán–Việt Giả Bạn & 15 Lỗi Người Việt' },
  { id: 'zh_hsk6_79_mastery', tier: 'master', kidsSafe: false, label: 'Siêu Nâng Cao HSK 6 & 7–9: Hư Từ & Câu Bệnh' },
  { id: 'zh_writing_reading_strategy', tier: 'master', kidsSafe: false, label: 'Chiến Lược Đọc Hiểu & Viết Tóm Tắt HSK 3.0' },
  { id: 'zh_7_complements_ba_bei_2026', tier: 'master', kidsSafe: false, label: 'Siêu Công Thức 7 Bổ Ngữ & 把·被·使 CTI 3.0' },
  { id: 'zh_modern_2026_synonyms_digital', tier: 'master', kidsSafe: false, label: 'Cặp Từ Dễ Nhầm HSK 4–9 & Giao Tiếp Số 2026' }
]);

export const LEARNER_STAGE_DEFINITIONS = Object.freeze({
  stage_1_kids: {
    id: 'stage_1_kids',
    order: 1,
    code: '1-11',
    icon: '🧸',
    label: 'Cấp 1: 1 Tuổi → Lớp 5 (Mầm Non & Tiểu Học)',
    shortLabel: 'Cấp 1 · 1T–Lớp 5',
    ageRangeLabel: '1 tuổi – Lớp 5 (1–11 tuổi)',
    defaultAge: 7,
    defaultAgeGroup: '1-11',
    defaultLevel: 'L1',
    defaultHsk: 1,
    workspaceName: 'Không Gian Tuổi Thơ 3D (An Toàn · Không Nhiễu)',
    workspaceTagline: 'Chữ lớn dễ chạm · Bảng chữ cái & 7 Bài hát Em Bé · Từ vựng 3D sinh động · Kiểm soát Lý thuyết bởi Ba Mẹ & Admin',
    accentTheme: 'pink_candy',
    fullTheoryByDefault: false,
    defaultTheoryMode: 'kids_alphabet_only',
    defaultAllowedTabs: [
      'home',
      'phonetics',
      'flashcards',
      'poster',
      'chinese_dict',
      'super_arena',
      'memory_game',
      'games',
      'video_academy',
      'english_theory',
      'chinese_theory'
    ],
    hiddenNoiseTabs: ['english_exams', 'exam_guide', 'video_composer', 'daily_scenarios', 'chinese_writing', 'detailed_path', 'co_study'],
    defaultAllowedTools: ['tool_ai_copilot', 'tool_voice_studio', 'tool_vocab_book', 'tool_homework', 'tool_parent_report', 'tool_community_chat'],
    defaultAllowConnectedSpeech: false,
    defaultAllowWritingStudio: false,
    defaultAllowExams: false,
    defaultAllowScenarios: false,
    defaultAllowStudyAbroad: false,
    defaultAllowVideoComposer: false,
    foundationPack: [
      'Bảng Chữ Cái Việt (29) – Anh (26 A–Z) – Trung (Pinyin) & 7 Bài Hát Giọng Em Bé',
      'Phát âm nhập môn trực quan & Từ vựng Tiếng Anh 3D L1–L2 (Màu sắc, Con vật, Gia đình)',
      '18 Poster Tranh Minh Họa 3D & Nhập môn Tiếng Trung HSK 1 siêu dễ hiểu'
    ],
    specializedPack: [
      'Game Học Tập 3D Vui Nhộn (Lật Thẻ 3D, Vườn 500 Cây, Plant vs Zombie học từ)',
      'Video Thiếu Nhi Song Ngữ HD & Bài Tập Hình Ảnh Tự Động Đọc',
      'Lý thuyết chỉ mở đúng độ tuổi — Muốn mở nâng cao cần quyền của Phụ Huynh / Admin'
    ]
  },
  stage_2_middle: {
    id: 'stage_2_middle',
    order: 2,
    code: '11-15',
    icon: '🚀',
    label: 'Cấp 2: Lớp 6 → Lớp 9 (Trung Học Cơ Sở)',
    shortLabel: 'Cấp 2 · Lớp 6–9',
    ageRangeLabel: 'Lớp 6 – Lớp 9 (11–15 tuổi)',
    defaultAge: 13,
    defaultAgeGroup: '11-15',
    defaultLevel: 'L3',
    defaultHsk: 2,
    workspaceName: 'Không Gian Học Đường THCS (Gọn Sạch · Bứt Phá Điểm 10)',
    workspaceTagline: 'Mở toàn bộ Lý Thuyết Anh–Trung · Ôn thi vào lớp 10 & Cambridge KET/PET · Tập viết 214 Bộ thủ · Chữa lỗi 6 tầng',
    accentTheme: 'cyan_campus',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home',
      'english_theory',
      'chinese_theory',
      'flashcards',
      'chinese_dict',
      'chinese_writing',
      'detailed_path',
      'phonetics',
      'daily_scenarios',
      'english_exams',
      'exam_guide',
      'super_arena',
      'video_academy',
      'co_study'
    ],
    hiddenNoiseTabs: ['poster', 'video_composer', 'memory_game', 'games'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_voice_studio', 'tool_vocab_book', 'tool_homework', 'tool_community_chat', 'tool_command_palette'],
    defaultAllowConnectedSpeech: true,
    defaultAllowWritingStudio: true,
    defaultAllowExams: true,
    defaultAllowScenarios: true,
    defaultAllowStudyAbroad: false,
    defaultAllowVideoComposer: false,
    foundationPack: [
      '44 Âm IPA Chuẩn Anh–Mỹ & Bảng Pinyin 4 Thanh Điệu + Quy Tắc Biến Điệu',
      'MỞ HẾT 100% Bách Khoa Lý Thuyết Tiếng Anh (A0→C2) & Tiếng Trung (HSK 1→9)',
      'Từ Vựng Nền Tảng L2–L4 (A2–B1) & Giáo Trình HSK 1–3 Chuẩn CTI 3.0'
    ],
    specializedPack: [
      'Luyện Ngữ Pháp Trọng Tâm THCS, Ôn Thi Vào 10 & Chứng Chỉ Cambridge Flyers/KET/PET',
      'Tập Viết Chữ Hán 214 Bộ Thủ, Sổ Chữa Lỗi AI 6 Tầng & 1.000 Tình Huống Học Đường',
      'Đấu Trường 300 Ải & Phòng Học Nhóm 2–6 Máy Thi Đua Cùng Bạn Bè'
    ]
  },
  stage_3_hs_uni: {
    id: 'stage_3_hs_uni',
    order: 3,
    code: '16-22',
    icon: '🎓',
    label: 'Cấp 3: Lớp 10 → Đại Học (THPT & Sinh Viên)',
    shortLabel: 'Cấp 3 · Lớp 10–ĐH',
    ageRangeLabel: 'Lớp 10 – Đại Học (15–22 tuổi)',
    defaultAge: 18,
    defaultAgeGroup: '16-22',
    defaultLevel: 'L5',
    defaultHsk: 4,
    workspaceName: 'Không Gian Học Thuật & Khảo Thí (THPT · Đại Học)',
    workspaceTagline: 'Mở toàn bộ Lý Thuyết Học Thuật · 2.000+ Đề IELTS/TOEIC/VSTEP/THPT/HSK 1–9 · Nối âm bản xứ · Dịch Video AI',
    accentTheme: 'indigo_academic',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home',
      'english_exams',
      'exam_guide',
      'english_theory',
      'chinese_theory',
      'chinese_dict',
      'chinese_writing',
      'phonetics',
      'flashcards',
      'detailed_path',
      'video_academy',
      'video_composer'
    ],
    hiddenNoiseTabs: ['poster', 'memory_game', 'games', 'super_arena', 'daily_scenarios', 'co_study'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_google_translate', 'tool_voice_studio', 'tool_vocab_book', 'tool_zoom_classroom', 'tool_command_palette'],
    defaultAllowConnectedSpeech: true,
    defaultAllowWritingStudio: true,
    defaultAllowExams: true,
    defaultAllowScenarios: true,
    defaultAllowStudyAbroad: true,
    defaultAllowVideoComposer: true,
    foundationPack: [
      'Hệ Thống Hóa 44 Âm IPA, Pinyin & 97 Quy Tắc Nối Từ – Bỏ Từ Giao Tiếp Tự Nhiên',
      'MỞ HẾT 100% Bách Khoa Lý Thuyết Tiếng Anh (A0→C2) & Tiếng Trung (HSK 1→9)',
      'Kho Từ Vựng Học Thuật L4–L6 (B2–C2) & HSK 3.0 Bậc 3–6'
    ],
    specializedPack: [
      'Trung Tâm Khảo Thí: IELTS 6.5–8.5+, TOEIC 750–990, VSTEP B1–C1, THPT/HSG & HSK 1–9 CBT',
      'Cẩm Nang Quy Tắc Đề Thi Toàn Tập + Chữa Lỗi Chuyên Sâu 6 Tầng + Xuất Đề Word',
      'Dịch Thuật Video Bài Giảng AI (Whisper), Học Nhóm 2–6 Máy & Lớp Học Zoom Trực Tuyến'
    ]
  },
  stage_4_pro_abroad: {
    id: 'stage_4_pro_abroad',
    order: 4,
    code: '18+',
    icon: '💼',
    label: 'Cấp 4: Đi Làm · Thi Bằng · Du Học · Giao Tiếp',
    shortLabel: 'Cấp 4 · Đi Làm & Du Học',
    ageRangeLabel: 'Người Đi Làm · Thi Chứng Chỉ · Du Học · Giao Tiếp (18+)',
    defaultAge: 25,
    defaultAgeGroup: '18+',
    defaultLevel: 'L6',
    defaultHsk: 5,
    workspaceName: 'Studio Thực Chiến Công Sở, Chứng Chỉ & Du Học',
    workspaceTagline: 'Tối giản chuyên nghiệp cho người bận rộn · 1.000 Tình huống đời sống/công sở · IELTS/TOEIC/VSTEP/HSK 1–9 · Du Học CSC',
    accentTheme: 'amber_executive',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home',
      'daily_scenarios',
      'english_exams',
      'exam_guide',
      'english_theory',
      'chinese_theory',
      'chinese_dict',
      'phonetics',
      'video_academy',
      'video_composer',
      'flashcards'
    ],
    hiddenNoiseTabs: ['poster', 'memory_game', 'games', 'super_arena', 'detailed_path', 'chinese_writing', 'co_study'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_google_translate', 'tool_voice_studio', 'tool_zoom_classroom', 'tool_community_chat', 'tool_command_palette'],
    defaultAllowConnectedSpeech: true,
    defaultAllowWritingStudio: true,
    defaultAllowExams: true,
    defaultAllowScenarios: true,
    defaultAllowStudyAbroad: true,
    defaultAllowVideoComposer: true,
    foundationPack: [
      'Chuẩn Hóa Phát Âm Thực Chiến + 97 Mẫu Nối Từ – Nuốt Âm – Bỏ Từ Giao Tiếp Bản Xứ',
      'MỞ HẾT 100% Bách Khoa Lý Thuyết Tiếng Anh (A0→C2) & Tiếng Trung (HSK 1→9)',
      'Từ Điển Chuyên Ngành Anh–Việt Longman & 11.000 Từ HSK 3.0'
    ],
    specializedPack: [
      '1.000 Tình Huống Giao Tiếp Đời Sống, Công Sở, Họp Hành, Sân Bay & Thương Mại (SQLite)',
      'Luyện Thi Chứng Chỉ Cấp Tốc IELTS · TOEIC · VSTEP · HSK 1–9 & Hồ Sơ Phỏng Vấn Du Học CSC',
      'Dịch Thuật Video Chuyên Ngành AI, Shadowing Bản Xứ & Đồng Hồ Tập Trung 15–25 Phút'
    ]
  }
});

export const DEFAULT_ADMIN_STAGE_POLICIES = Object.freeze({
  stage_1_kids: {
    defaultTheoryMode: 'kids_alphabet_only',
    allowedTabs: [...LEARNER_STAGE_DEFINITIONS.stage_1_kids.defaultAllowedTabs],
    hiddenNoiseTabs: [...LEARNER_STAGE_DEFINITIONS.stage_1_kids.hiddenNoiseTabs],
    kidsAllowedEnDomains: [...KIDS_SAFE_EN_THEORY_DOMAINS],
    kidsAllowedZhDomains: [...KIDS_SAFE_ZH_THEORY_DOMAINS],
    allowParentTheoryOverride: true,
    autoPromoteAtAge: 12,
    autoPromoteTo: 'stage_2_middle'
  },
  stage_2_middle: {
    defaultTheoryMode: 'full_theory',
    allowedTabs: [...LEARNER_STAGE_DEFINITIONS.stage_2_middle.defaultAllowedTabs],
    hiddenNoiseTabs: [...LEARNER_STAGE_DEFINITIONS.stage_2_middle.hiddenNoiseTabs],
    allowParentTheoryOverride: true,
    autoPromoteAtAge: 16,
    autoPromoteTo: 'stage_3_hs_uni'
  },
  stage_3_hs_uni: {
    defaultTheoryMode: 'full_theory',
    allowedTabs: [...LEARNER_STAGE_DEFINITIONS.stage_3_hs_uni.defaultAllowedTabs],
    hiddenNoiseTabs: [...LEARNER_STAGE_DEFINITIONS.stage_3_hs_uni.hiddenNoiseTabs],
    allowParentTheoryOverride: false,
    autoPromoteAtAge: 23,
    autoPromoteTo: 'stage_4_pro_abroad'
  },
  stage_4_pro_abroad: {
    defaultTheoryMode: 'full_theory',
    allowedTabs: [...LEARNER_STAGE_DEFINITIONS.stage_4_pro_abroad.defaultAllowedTabs],
    hiddenNoiseTabs: [...LEARNER_STAGE_DEFINITIONS.stage_4_pro_abroad.hiddenNoiseTabs],
    allowParentTheoryOverride: false,
    autoPromoteAtAge: 0,
    autoPromoteTo: ''
  }
});

export const DEFAULT_AUTO_OPS_CONFIG = Object.freeze({
  enabled: true,
  intervalMinutes: 60,
  autoNormalizeStages: true,
  autoPromoteByAge: false,
  autoPromoteCompletedLevels: true,
  autoDowngradeExpiredTiers: true,
  autoSuspendExpiredAccounts: true,
  autoNotifyInactiveDays: 3,
  autoPurge24hEphemeral: true,
  autoOptimizeSqlite: true
});

export function sanitizeLearnerStage(rawStage, fallbackAge = 6, fallbackAgeGroup = '') {
  const s = String(rawStage || '').trim().toLowerCase();
  if (LEARNER_STAGE_DEFINITIONS[s]) return s;
  if (s === '1' || s === 'kids' || s === 'primary' || s === 'tieu_hoc' || s === 'mam_non' || s === '1-11') {
    return 'stage_1_kids';
  }
  if (s === '2' || s === 'middle' || s === 'thcs' || s === '6-9' || s === '11-15') {
    return 'stage_2_middle';
  }
  if (s === '3' || s === 'high_school' || s === 'university' || s === 'thpt' || s === '10-dh' || s === '16-22') {
    return 'stage_3_hs_uni';
  }
  if (s === '4' || s === 'adult' || s === 'pro' || s === 'working' || s === 'abroad' || s === '18+' || s === '16+') {
    return 'stage_4_pro_abroad';
  }
  const ag = String(fallbackAgeGroup || '').trim().toLowerCase();
  if (ag === '11-15' || ag === '6-9') return 'stage_2_middle';
  if (ag === '16-22' || ag === '15-22') return 'stage_3_hs_uni';
  if (ag === '16+' || ag === '18+' || ag === 'adult') return 'stage_4_pro_abroad';
  if (ag === '3-6' || ag === '7-10' || ag === '1-11') return 'stage_1_kids';
  const age = Number(fallbackAge) || 0;
  if (age >= 23) return 'stage_4_pro_abroad';
  if (age >= 15) return 'stage_3_hs_uni';
  if (age >= 11) return 'stage_2_middle';
  return 'stage_1_kids';
}

export function getLearnerStageMeta(stageId, fallbackAge = 6, fallbackAgeGroup = '') {
  const key = sanitizeLearnerStage(stageId, fallbackAge, fallbackAgeGroup);
  return LEARNER_STAGE_DEFINITIONS[key] || LEARNER_STAGE_DEFINITIONS.stage_1_kids;
}

export function normalizeStagePermissions(stageId, rawPerms = {}, globalStagePolicies = null) {
  const stage = sanitizeLearnerStage(stageId);
  const def = LEARNER_STAGE_DEFINITIONS[stage];
  const policy = (globalStagePolicies && globalStagePolicies[stage]) || DEFAULT_ADMIN_STAGE_POLICIES[stage];
  const src = rawPerms && typeof rawPerms === 'object' ? rawPerms : {};

  const isKids = stage === 'stage_1_kids';
  const rawMode = String(src.theoryMode || '').trim().toLowerCase();
  const validModes = new Set(['kids_alphabet_only', 'kids_foundation_plus', 'custom_domains', 'full_theory']);
  const theoryMode = validModes.has(rawMode)
    ? rawMode
    : (isKids ? (policy?.defaultTheoryMode || 'kids_alphabet_only') : 'full_theory');

  const unlockedEnDomains = Array.isArray(src.unlockedEnDomains)
    ? Array.from(new Set(src.unlockedEnDomains.map((x) => String(x || '').trim()).filter(Boolean)))
    : [];
  const unlockedZhDomains = Array.isArray(src.unlockedZhDomains)
    ? Array.from(new Set(src.unlockedZhDomains.map((x) => String(x || '').trim()).filter(Boolean)))
    : [];
  const unlockedTabs = Array.isArray(src.unlockedTabs)
    ? Array.from(new Set(src.unlockedTabs.map((x) => String(x || '').trim()).filter(Boolean)))
    : [];
  const lockedTabs = Array.isArray(src.lockedTabs)
    ? Array.from(new Set(src.lockedTabs.map((x) => String(x || '').trim()).filter(Boolean)))
    : [];

  return {
    theoryMode,
    unlockedEnDomains,
    unlockedZhDomains,
    unlockedTabs,
    lockedTabs,
    allowConnectedSpeech: src.allowConnectedSpeech !== undefined ? Boolean(src.allowConnectedSpeech) : Boolean(def.defaultAllowConnectedSpeech),
    allowWritingStudio: src.allowWritingStudio !== undefined ? Boolean(src.allowWritingStudio) : Boolean(def.defaultAllowWritingStudio),
    allowExams: src.allowExams !== undefined ? Boolean(src.allowExams) : Boolean(def.defaultAllowExams),
    allowScenarios: src.allowScenarios !== undefined ? Boolean(src.allowScenarios) : Boolean(def.defaultAllowScenarios),
    allowStudyAbroad: src.allowStudyAbroad !== undefined ? Boolean(src.allowStudyAbroad) : Boolean(def.defaultAllowStudyAbroad),
    allowVideoComposer: src.allowVideoComposer !== undefined ? Boolean(src.allowVideoComposer) : Boolean(def.defaultAllowVideoComposer),
    parentSafeLock: Boolean(src.parentSafeLock),
    managedBy: String(src.managedBy || ''),
    managedRole: String(src.managedRole || ''),
    updatedAt: src.updatedAt || null
  };
}

export function evaluateStageAccessSnapshot({
  role = 'student',
  learnerStage = 'stage_1_kids',
  age = 6,
  ageGroup = '',
  subscriptionTier = 'basic',
  vipFullAllModules = false,
  stagePermissions = {},
  globalStagePolicies = null
} = {}) {
  const cleanRole = String(role || 'student').toLowerCase();
  const isStaff = cleanRole === 'admin' || cleanRole === 'teacher';
  const cleanTier = String(subscriptionTier || 'basic').trim().toLowerCase();
  const isVipFullUnlock = cleanRole === 'admin' || cleanTier === 'vip_pro' || cleanTier === 'vip';
  const stage = sanitizeLearnerStage(learnerStage, age, ageGroup);
  const def = LEARNER_STAGE_DEFINITIONS[stage];
  const policy = (globalStagePolicies && globalStagePolicies[stage]) || DEFAULT_ADMIN_STAGE_POLICIES[stage];
  const perms = normalizeStagePermissions(stage, stagePermissions, globalStagePolicies);

  // Full theory is ALWAYS open for Stages 2, 3, 4, Staff, OR VIP Pro Master Pass (unless parent explicitly turned on parentSafeLock!)
  const isFullTheoryOpen =
    isStaff ||
    (isVipFullUnlock && !perms.parentSafeLock) ||
    perms.theoryMode === 'full_theory' ||
    (stage !== 'stage_1_kids' && perms.theoryMode !== 'kids_alphabet_only' && perms.theoryMode !== 'custom_domains');

  const allowedEnDomains = new Set();
  const allowedZhDomains = new Set();

  if (isFullTheoryOpen) {
    for (const d of ALL_EN_THEORY_DOMAIN_CATALOG) allowedEnDomains.add(d.id);
    for (const d of ALL_ZH_THEORY_DOMAIN_CATALOG) allowedZhDomains.add(d.id);
  } else {
    const baseEn = Array.isArray(policy?.kidsAllowedEnDomains) && policy.kidsAllowedEnDomains.length > 0
      ? policy.kidsAllowedEnDomains
      : KIDS_SAFE_EN_THEORY_DOMAINS;
    const baseZh = Array.isArray(policy?.kidsAllowedZhDomains) && policy.kidsAllowedZhDomains.length > 0
      ? policy.kidsAllowedZhDomains
      : KIDS_SAFE_ZH_THEORY_DOMAINS;
    for (const id of baseEn) allowedEnDomains.add(id);
    for (const id of baseZh) allowedZhDomains.add(id);

    if (perms.theoryMode === 'kids_foundation_plus') {
      for (const d of ALL_EN_THEORY_DOMAIN_CATALOG) {
        if (d.tier === 'basic') allowedEnDomains.add(d.id);
      }
      for (const d of ALL_ZH_THEORY_DOMAIN_CATALOG) {
        if (d.tier === 'basic') allowedZhDomains.add(d.id);
      }
    }
    for (const id of perms.unlockedEnDomains) allowedEnDomains.add(id);
    for (const id of perms.unlockedZhDomains) allowedZhDomains.add(id);
  }

  const baseTabs = isVipFullUnlock && vipFullAllModules
    ? ALL_PLATFORM_TABS
    : (Array.isArray(policy?.allowedTabs) && policy.allowedTabs.length > 0
      ? policy.allowedTabs
      : def.defaultAllowedTabs);
  const visibleTabs = new Set(baseTabs);
  if (perms.allowWritingStudio) visibleTabs.add('chinese_writing');
  if (perms.allowExams) {
    visibleTabs.add('english_exams');
    visibleTabs.add('exam_guide');
  }
  if (perms.allowScenarios) visibleTabs.add('daily_scenarios');
  if (perms.allowVideoComposer) visibleTabs.add('video_composer');
  for (const t of perms.unlockedTabs) visibleTabs.add(t);
  for (const t of perms.lockedTabs) {
    if (t !== 'home' && t !== 'phonetics') visibleTabs.delete(t);
  }
  visibleTabs.add('home');
  visibleTabs.add('phonetics');

  return {
    stage,
    meta: def,
    permissions: perms,
    subscriptionTier: isVipFullUnlock ? 'vip_pro' : cleanTier,
    isVipFullUnlock,
    canSwitchAllStages: isStaff || cleanRole === 'parent' || isVipFullUnlock,
    vipFullAllModules: Boolean(isVipFullUnlock && vipFullAllModules),
    isKidsRestrictedStage: !isStaff && !(isVipFullUnlock && !perms.parentSafeLock) && stage === 'stage_1_kids',
    isFullTheoryOpen,
    allowedEnDomainIds: Array.from(allowedEnDomains),
    allowedZhDomainIds: Array.from(allowedZhDomains),
    visibleTabs: Array.from(visibleTabs),
    hiddenNoiseTabs: def.hiddenNoiseTabs.filter((t) => !visibleTabs.has(t)),
    allowedTools: isVipFullUnlock && vipFullAllModules ? null : (def.defaultAllowedTools || []),
    allowConnectedSpeech: isStaff || isVipFullUnlock || stage !== 'stage_1_kids' || Boolean(perms.allowConnectedSpeech) || isFullTheoryOpen,
    allowWritingStudio: isStaff || isVipFullUnlock || stage !== 'stage_1_kids' || Boolean(perms.allowWritingStudio) || perms.theoryMode === 'kids_foundation_plus' || isFullTheoryOpen,
    allowExams: isStaff || isVipFullUnlock || stage !== 'stage_1_kids' || Boolean(perms.allowExams),
    allowScenarios: isStaff || isVipFullUnlock || stage !== 'stage_1_kids' || Boolean(perms.allowScenarios),
    allowStudyAbroad: isStaff || isVipFullUnlock || stage === 'stage_3_hs_uni' || stage === 'stage_4_pro_abroad' || Boolean(perms.allowStudyAbroad)
  };
}
