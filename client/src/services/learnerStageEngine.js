/**
 * client/src/services/learnerStageEngine.js — 4-Stage Learner Segmentation, Dedicated Space & Theory Access Engine (v132)
 *
 * Mirrors `worker/learnerStagePolicy.js` cleanly on the client, reacts in real time to:
 *   - User login / account switch / profile refresh (`v5_user_info`)
 *   - Admin global 4-stage policy updates (`liveSystemConfig`)
 *   - Realtime Parent/Admin theory unlock pushes (`role_sync_event: stage_permissions_updated`)
 *   - Optional Admin/Teacher/Parent stage preview switch (does NOT mutate student's real stage!)
 */

import { useState, useEffect, useMemo } from 'react';
import { getLiveSystemSnapshot, subscribeLiveSystemConfig } from './liveSystemConfig.js';
import { apiRequest } from './apiClient.js';
import { canAccessSystemOperations } from './accountSessionEngine.js';
import {
  hasVipFullSystemUnlock,
  getVipShowAllModulesPref,
  subscribeSubscriptionState
} from './subscriptionTierEngine.js';

export const LEARNER_STAGE_EVENT = 'kids-learner-stage-updated';
export const STAGE_PREVIEW_STORAGE_KEY = 'kids_staff_stage_preview_v132';

export const ALL_PLATFORM_TABS = Object.freeze([
  'home', 'phonetics', 'flashcards', 'poster', 'detailed_path',
  'english_theory', 'english_exams', 'exam_guide',
  'chinese_dict', 'chinese_theory', 'chinese_writing', 'daily_scenarios',
  'super_arena', 'memory_game', 'games', 'co_study',
  'video_academy', 'video_composer'
]);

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

export const THEORY_MODES_META = Object.freeze([
  {
    id: 'kids_alphabet_only',
    icon: '🧸',
    label: 'Chỉ Bảng Chữ Cái & Đúng Tuổi (1T–Lớp 5)',
    desc: 'Mặc định an toàn: chỉ mở Bảng chữ cái Việt–Anh–Trung, 7 Bài hát Em Bé & kiến thức siêu cơ bản A0–A1 / Pinyin.'
  },
  {
    id: 'kids_foundation_plus',
    icon: '🌱',
    label: 'Mở Thêm Nền Tảng Tiểu Học (A1–A2 & HSK 1–2)',
    desc: 'Mở thêm toàn bộ chuyên đề Sơ Cấp (basic) & Studio Tập Viết Chữ Hán cơ bản cho bé học giỏi vượt cấp.'
  },
  {
    id: 'custom_domains',
    icon: '🎛️',
    label: 'Phân Quyền Chọn Lọc Từng Chuyên Đề',
    desc: 'Phụ huynh hoặc Admin tích chọn đích danh từng chuyên đề Lý Thuyết Anh/Trung muốn mở cho bé.'
  },
  {
    id: 'full_theory',
    icon: '📚',
    label: 'Mở Toàn Bộ Kho Lý Thuyết (A0–C2 & HSK 1–9)',
    desc: 'Mở 100% 16 chuyên đề Lý Thuyết Tiếng Anh + 16 chuyên đề Lý Thuyết Tiếng Trung (mặc định cho Cấp 2, 3, 4).'
  }
]);

export const LEARNER_STAGES_CATALOG = Object.freeze([
  {
    id: 'stage_1_kids',
    order: 1,
    code: '1-11',
    icon: '🧸',
    label: 'Cấp 1: 1 Tuổi → Lớp 5',
    fullTitle: 'Cấp 1 · Mầm Non & Tiểu Học (1 Tuổi → Lớp 5)',
    shortLabel: 'Cấp 1 · 1T–Lớp 5',
    ageRangeLabel: '1 tuổi – Lớp 5 (1–11 tuổi)',
    defaultAge: 7,
    defaultAgeGroup: '1-11',
    defaultLevel: 'L1',
    defaultHsk: 1,
    workspaceName: 'Vườn Học Tuổi Thơ 3D',
    workspaceSubtitle: 'Giao diện trực quan chữ lớn · Ưu tiên Bảng chữ cái, Hình ảnh 3D, Bài hát Em Bé & Trò chơi trí tuệ — không gây nhiễu.',
    badgeCls: 'bg-pink-500/25 border-pink-300/65 text-pink-100',
    cardAccent: 'border-pink-400/55 bg-gradient-to-br from-pink-950/60 via-[#1d123b] to-fuchsia-950/45',
    pillGradient: 'from-pink-500 via-rose-500 to-amber-400',
    fullTheoryByDefault: false,
    defaultTheoryMode: 'kids_alphabet_only',
    defaultAllowedTabs: [
      'home', 'phonetics', 'flashcards', 'poster', 'chinese_dict',
      'super_arena', 'memory_game', 'games',
      'video_academy', 'english_theory', 'chinese_theory'
    ],
    hiddenNoiseTabs: ['english_exams', 'exam_guide', 'video_composer', 'daily_scenarios', 'chinese_writing', 'detailed_path', 'co_study'],
    defaultAllowedTools: ['tool_ai_copilot', 'tool_voice_studio', 'tool_vocab_book', 'tool_homework', 'tool_parent_report', 'tool_community_chat'],
    foundationCards: [
      { id: 'alphabet', tab: 'phonetics', phoneticsSubTab: 'alphabet', icon: '🔤', title: 'Bảng Chữ Cái Việt–Anh–Trung', sub: '29 Việt · 26 A–Z · Pinyin + 7 Bài Hát Em Bé', estMin: '5p', badge: 'Cơ Bản #1' },
      { id: 'vocab_3d', tab: 'flashcards', icon: '🧸', title: 'Từ Vựng Tranh 3D (L1–L2)', sub: 'Màu sắc, Con vật, Gia đình, Số đếm có giọng đọc', estMin: '8p', badge: 'Nền Tảng' },
      { id: 'poster_18', tab: 'poster', icon: '🎨', title: '18 Poster Tranh Học Nhanh', sub: 'Chạm vào hình đọc to — nhớ siêu nhanh', estMin: '6p', badge: 'Trực Quan' },
      { id: 'zh_starter', tab: 'chinese_dict', icon: '🐼', title: 'Tiếng Trung Nhập Môn HSK 1', sub: 'Thanh điệu vui nhộn & từ gần gũi cho bé', estMin: '7p', badge: 'Hoa Ngữ' }
    ],
    specializedCards: [
      { id: 'kids_arena', tab: 'super_arena', icon: '🌻', title: 'Vườn 500 Cây · PvZ · Siêu Game', sub: 'Học vui giải câu hỏi để trồng hoa & nuôi thú', estMin: '10p', badge: 'Vui Học' },
      { id: 'kids_memory', tab: 'memory_game', icon: '🃏', title: 'Game Lật Thẻ Trí Nhớ 3D', sub: 'Ghép hình – nghe âm chuẩn bản xứ', estMin: '5p', badge: 'Phản Xạ' },
      { id: 'kids_video', tab: 'video_academy', icon: '🎬', title: 'Video Thiếu Nhi Song Ngữ', sub: 'Bài giảng hình ảnh & bài hát vui nhộn', estMin: '8p', badge: 'Nghe Nhìn' },
      { id: 'kids_theory_safe', tab: 'english_theory', icon: '🛡️', title: 'Kiến Thức Nền Đúng Độ Tuổi', sub: 'Mở đúng tuổi · Lý thuyết cao do Ba Mẹ/Admin cấp', estMin: '5p', badge: 'An Toàn' }
    ]
  },
  {
    id: 'stage_2_middle',
    order: 2,
    code: '11-15',
    icon: '🚀',
    label: 'Cấp 2: Lớp 6 → Lớp 9 (THCS)',
    fullTitle: 'Cấp 2 · Trung Học Cơ Sở (Lớp 6 → Lớp 9)',
    shortLabel: 'Cấp 2 · Lớp 6–9',
    ageRangeLabel: 'Lớp 6 – Lớp 9 (11–15 tuổi)',
    defaultAge: 13,
    defaultAgeGroup: '11-15',
    defaultLevel: 'L3',
    defaultHsk: 2,
    workspaceName: 'Không Gian Học Đường THCS',
    workspaceSubtitle: 'Gọn sạch, hiện đại · Mở 100% Kho Lý Thuyết Anh–Trung · Trọng tâm điểm 10 THCS, Thi vào 10, KET/PET & HSK 1–4.',
    badgeCls: 'bg-cyan-500/25 border-cyan-300/65 text-cyan-100',
    cardAccent: 'border-cyan-400/55 bg-gradient-to-br from-cyan-950/55 via-[#131a3d] to-blue-950/50',
    pillGradient: 'from-cyan-500 via-sky-500 to-indigo-500',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home', 'english_theory', 'chinese_theory', 'flashcards', 'chinese_dict',
      'chinese_writing', 'detailed_path', 'phonetics', 'daily_scenarios',
      'english_exams', 'exam_guide', 'super_arena',
      'video_academy', 'co_study'
    ],
    hiddenNoiseTabs: ['poster', 'video_composer', 'memory_game', 'games'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_voice_studio', 'tool_vocab_book', 'tool_homework', 'tool_community_chat', 'tool_command_palette'],
    foundationCards: [
      { id: 'en_theory_full', tab: 'english_theory', icon: '📖', title: 'Full Lý Thuyết Tiếng Anh (A0→C2)', sub: 'Đã mở 100%: 12 Thì, Bị Động, Điều Kiện, Mệnh Đề', estMin: '12p', badge: 'Mở Full' },
      { id: 'zh_theory_full', tab: 'chinese_theory', icon: '🏮', title: 'Full Lý Thuyết Tiếng Trung (HSK 1–9)', sub: 'Đã mở 100%: Pinyin, 的地得, Bổ ngữ, Câu 把/被', estMin: '12p', badge: 'Mở Full' },
      { id: 'ipa_pinyin', tab: 'phonetics', phoneticsSubTab: 'en', icon: '🗣️', title: '44 Âm IPA & Bảng Pinyin Chuẩn', sub: 'Sửa phát âm gốc & quy tắc -s/-es, -ed', estMin: '8p', badge: 'Cơ Bản' },
      { id: 'vocab_thcs', tab: 'flashcards', icon: '📚', title: 'Từ Vựng Nền Tảng L2–L4 & HSK 1–3', sub: 'Mở rộng vốn từ chuẩn khung THCS A2–B1', estMin: '10p', badge: 'Cốt Lõi' }
    ],
    specializedCards: [
      { id: 'thcs_exams', tab: 'english_exams', icon: '🏛️', title: 'Luyện Đề Vào 10 · Cambridge KET/PET', sub: 'Ngữ pháp trọng tâm, đọc hiểu & chữa lỗi 6 tầng', estMin: '20p', badge: 'Chuyên THCS' },
      { id: 'thcs_writing', tab: 'chinese_writing', icon: '✍️', title: 'Tập Viết Chữ Hán & 214 Bộ Thủ', sub: 'Bút thuận chuẩn ô Mễ Tự Cách & chiết tự dễ nhớ', estMin: '10p', badge: 'Hoa Ngữ' },
      { id: 'thcs_scenarios', tab: 'daily_scenarios', icon: '🎭', title: 'Giao Tiếp Học Đường & Đời Sống', sub: 'Luyện nghe nói phản xạ theo tình huống thực tế', estMin: '10p', badge: 'Phản Xạ' },
      { id: 'thcs_arena', tab: 'super_arena', icon: '🧠', title: 'Đấu Trường 300 Ải & Bài Tập THCS', sub: 'Vượt ải rèn tốc độ & thi đấu cùng bạn bè', estMin: '15p', badge: 'Bứt Phá' }
    ]
  },
  {
    id: 'stage_3_hs_uni',
    order: 3,
    code: '16-22',
    icon: '🎓',
    label: 'Cấp 3: Lớp 10 → Đại Học',
    fullTitle: 'Cấp 3 · THPT & Đại Học (Lớp 10 → Sinh Viên)',
    shortLabel: 'Cấp 3 · Lớp 10–ĐH',
    ageRangeLabel: 'Lớp 10 – Đại Học (15–22 tuổi)',
    defaultAge: 18,
    defaultAgeGroup: '16-22',
    defaultLevel: 'L5',
    defaultHsk: 4,
    workspaceName: 'Không Gian Học Thuật & Khảo Thí',
    workspaceSubtitle: 'Tập trung cao độ · Mở 100% Lý Thuyết Học Thuật · Tối ưu luyện IELTS, TOEIC, VSTEP, THPT/HSG & HSK 3.0 Bậc 1–9.',
    badgeCls: 'bg-indigo-500/25 border-indigo-300/65 text-indigo-100',
    cardAccent: 'border-indigo-400/55 bg-gradient-to-br from-indigo-950/60 via-[#12163a] to-violet-950/50',
    pillGradient: 'from-indigo-500 via-purple-500 to-cyan-500',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home', 'english_exams', 'exam_guide', 'english_theory', 'chinese_theory',
      'chinese_dict', 'chinese_writing', 'phonetics', 'flashcards', 'detailed_path',
      'video_academy', 'video_composer'
    ],
    hiddenNoiseTabs: ['poster', 'memory_game', 'games', 'super_arena', 'daily_scenarios', 'co_study'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_google_translate', 'tool_voice_studio', 'tool_vocab_book', 'tool_zoom_classroom', 'tool_command_palette'],
    foundationCards: [
      { id: 'uni_en_theory', tab: 'english_theory', icon: '📖', title: 'Full Lý Thuyết Học Thuật A0→C2', sub: 'Đã mở 100%: Đảo ngữ, Giả định, Writing Band 8.5+', estMin: '15p', badge: 'Mở Full' },
      { id: 'uni_zh_theory', tab: 'chinese_theory', icon: '🏮', title: 'Full Lý Thuyết HSK 1–9 (CTI 3.0)', sub: 'Đã mở 100%: Câu phức, Bổ ngữ, Cú pháp luận văn', estMin: '15p', badge: 'Mở Full' },
      { id: 'uni_connected', tab: 'phonetics', phoneticsSubTab: 'connected', icon: '🎙️', title: '44 IPA & 97 Nối Âm – Bỏ Từ Bản Xứ', sub: 'Nghe hiểu tốc độ thi IELTS/TOEIC & nói tự nhiên', estMin: '10p', badge: 'Cơ Bản' },
      { id: 'uni_vocab', tab: 'flashcards', icon: '📚', title: 'Từ Vựng Học Thuật L4–L6 & HSK 3–6', sub: 'Collocations, Academic Word List & Hán tự nâng cao', estMin: '12p', badge: 'Nền Tảng' }
    ],
    specializedCards: [
      { id: 'uni_exams', tab: 'english_exams', icon: '🏛️', title: '2.000+ Đề IELTS · TOEIC · VSTEP · HSG', sub: 'Chấm điểm tức thì · Chữa lỗi 6 tầng · Xuất Word', estMin: '30p', badge: 'Trọng Tâm' },
      { id: 'uni_hsk_cbt', tab: 'chinese_dict', icon: '🀄', title: 'Thi Thử CBT HSK 1–9 & 11.000 Từ', sub: 'Phòng thi mô phỏng chuẩn CTI 3.0 & Hán–Việt', estMin: '25p', badge: 'HSK 1–9' },
      { id: 'uni_guide', tab: 'exam_guide', icon: '📘', title: 'Cẩm Nang Cấu Trúc & Chiến Thuật Đề Thi', sub: 'Thang điểm, luật nghe & mẹo né bẫy đề thi thật', estMin: '10p', badge: 'Chiến Lược' },
      { id: 'uni_vid_ai', tab: 'video_composer', icon: '✍️', title: 'Dịch Thuật Video Học Thuật AI', sub: 'Tách phụ đề song ngữ bài giảng YouTube/MP4', estMin: '15p', badge: 'AI Studio' }
    ]
  },
  {
    id: 'stage_4_pro_abroad',
    order: 4,
    code: '18+',
    icon: '💼',
    label: 'Cấp 4: Đi Làm · Thi Bằng · Du Học · Giao Tiếp',
    fullTitle: 'Cấp 4 · Người Đi Làm · Chứng Chỉ · Du Học & Giao Tiếp Hằng Ngày',
    shortLabel: 'Cấp 4 · Đi Làm & Du Học',
    ageRangeLabel: 'Đi Làm · Thi Bằng · Du Học · Giao Tiếp (18+)',
    defaultAge: 25,
    defaultAgeGroup: '18+',
    defaultLevel: 'L6',
    defaultHsk: 5,
    workspaceName: 'Studio Thực Chiến & Sự Nghiệp Toàn Cầu',
    workspaceSubtitle: 'Không gian làm việc tối giản, không nhiễu · Ưu tiên Giao tiếp thực tế, Chứng chỉ IELTS/TOEIC/VSTEP/HSK & Hồ sơ Du học.',
    badgeCls: 'bg-amber-500/25 border-amber-300/65 text-amber-100',
    cardAccent: 'border-amber-400/55 bg-gradient-to-br from-amber-950/55 via-[#1b1433] to-rose-950/45',
    pillGradient: 'from-amber-400 via-orange-500 to-rose-500',
    fullTheoryByDefault: true,
    defaultTheoryMode: 'full_theory',
    defaultAllowedTabs: [
      'home', 'daily_scenarios', 'english_exams', 'exam_guide',
      'english_theory', 'chinese_theory', 'chinese_dict', 'phonetics',
      'video_academy', 'video_composer', 'flashcards'
    ],
    hiddenNoiseTabs: ['poster', 'memory_game', 'games', 'super_arena', 'detailed_path', 'chinese_writing', 'co_study'],
    defaultAllowedTools: ['tool_mistake_notebook', 'tool_ai_copilot', 'tool_bilingual_dict', 'tool_google_translate', 'tool_voice_studio', 'tool_zoom_classroom', 'tool_community_chat', 'tool_command_palette'],
    foundationCards: [
      { id: 'pro_connected', tab: 'phonetics', phoneticsSubTab: 'connected', icon: '🗣️', title: '97 Mẫu Nối Từ – Bỏ Từ & Phát Âm Chuẩn', sub: 'Nghe kịp bản xứ trong họp công sở & đời sống', estMin: '10p', badge: 'Cơ Bản #1' },
      { id: 'pro_en_theory', tab: 'english_theory', icon: '📖', title: 'Full Lý Thuyết Tiếng Anh & Công Sở AI', sub: 'Đã mở 100%: Ngữ pháp chuẩn + 12 lỗi người Việt', estMin: '10p', badge: 'Mở Full' },
      { id: 'pro_zh_theory', tab: 'chinese_theory', icon: '🏮', title: 'Full Lý Thuyết Hoa Ngữ & Kính Ngữ', sub: 'Đã mở 100%: Giao tiếp thương mại, HSK 1–9', estMin: '10p', badge: 'Mở Full' },
      { id: 'pro_dict', tab: 'chinese_dict', icon: '🀄', title: 'Từ Điển Song Ngữ & Du Học CSC', sub: 'Tra nhanh 11.000 từ HSK 3.0 & bộ phỏng vấn du học', estMin: '8p', badge: 'Du Học' }
    ],
    specializedCards: [
      { id: 'pro_scenarios', tab: 'daily_scenarios', icon: '🎭', title: '1.000 Tình Huống Giao Tiếp Hằng Ngày', sub: 'Công sở, đàm phán, sân bay, nhà hàng, bệnh viện', estMin: '12p', badge: 'Thực Chiến' },
      { id: 'pro_exams', tab: 'english_exams', icon: '🏆', title: 'Thi Lấy Bằng IELTS · TOEIC · VSTEP', sub: 'Luyện đề sát thực tế + phân tích lỗi sai chi tiết', estMin: '25p', badge: 'Chứng Chỉ' },
      { id: 'pro_guide', tab: 'exam_guide', icon: '📘', title: 'Cẩm Nang Thi Bằng & Quy Đổi Điểm', sub: 'Lộ trình rút gọn lấy bằng cho người đi làm', estMin: '8p', badge: 'Cấp Tốc' },
      { id: 'pro_video', tab: 'video_composer', icon: '🎬', title: 'Dịch Video Chuyên Ngành & Shadowing', sub: 'Chuyển video họp/bài giảng thành phụ đề song ngữ', estMin: '15p', badge: 'Công Việc' }
    ]
  }
]);

export const LEARNER_STAGE_MAP = Object.freeze(
  Object.fromEntries(LEARNER_STAGES_CATALOG.map((s) => [s.id, s]))
);

export function sanitizeLearnerStage(rawStage, fallbackAge = 6, fallbackAgeGroup = '') {
  const s = String(rawStage || '').trim().toLowerCase();
  if (LEARNER_STAGE_MAP[s]) return s;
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

export function getStageMeta(stageId, fallbackAge = 6, fallbackAgeGroup = '') {
  const key = sanitizeLearnerStage(stageId, fallbackAge, fallbackAgeGroup);
  return LEARNER_STAGE_MAP[key] || LEARNER_STAGE_MAP.stage_1_kids;
}

export function getStoredUserSafe() {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem('v5_user_info');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function getStaffStagePreview() {
  try {
    if (typeof sessionStorage === 'undefined') return '';
    const v = sessionStorage.getItem(STAGE_PREVIEW_STORAGE_KEY) || '';
    return LEARNER_STAGE_MAP[v] ? v : '';
  } catch {
    return '';
  }
}

export function setStaffStagePreview(stageId = '') {
  try {
    if (typeof sessionStorage !== 'undefined') {
      if (stageId && LEARNER_STAGE_MAP[stageId]) {
        sessionStorage.setItem(STAGE_PREVIEW_STORAGE_KEY, stageId);
      } else {
        sessionStorage.removeItem(STAGE_PREVIEW_STORAGE_KEY);
      }
    }
  } catch {}
  notifyLearnerStageChanged({ previewStage: stageId });
}

export function notifyLearnerStageChanged(detail = {}) {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(LEARNER_STAGE_EVENT, { detail }));
  } catch {}
}

export function resolveActiveStageAccess(userObj = null, globalPoliciesOverride = null) {
  const user = userObj && typeof userObj === 'object' ? userObj : getStoredUserSafe();
  const role = String(user?.role || 'student').toLowerCase();
  const isStaff = role === 'admin' || role === 'teacher';
  const isParent = role === 'parent';
  const isVipFullUnlock = hasVipFullSystemUnlock(user);
  const vipFullAllModulesMode = isVipFullUnlock && getVipShowAllModulesPref();
  const canPreviewAllStages = isStaff || isParent || isVipFullUnlock || canAccessSystemOperations(user);
  const previewStage = canPreviewAllStages ? getStaffStagePreview() : '';
  const realStage = sanitizeLearnerStage(user?.learnerStage, user?.age, user?.ageGroup);
  const stage = previewStage || realStage;
  const meta = getStageMeta(stage);

  const liveCfg = globalPoliciesOverride || getLiveSystemSnapshot()?.systemConfig?.learnerStagePolicies || null;
  const stagePolicy = liveCfg && typeof liveCfg === 'object' ? liveCfg[stage] : null;
  const rawPerms = previewStage ? {} : (user?.stagePermissions || {});
  const isKids = stage === 'stage_1_kids';
  const parentSafeLock = Boolean(rawPerms.parentSafeLock);
  const enforceKidsRestriction = isKids && (!isStaff || Boolean(previewStage)) && !(isVipFullUnlock && !parentSafeLock && !previewStage);

  const validModes = new Set(['kids_alphabet_only', 'kids_foundation_plus', 'custom_domains', 'full_theory']);
  const rawMode = String(rawPerms.theoryMode || '').trim().toLowerCase();
  const theoryMode = validModes.has(rawMode)
    ? rawMode
    : (isKids ? (stagePolicy?.defaultTheoryMode || 'kids_alphabet_only') : 'full_theory');

  const isFullTheoryOpen =
    (!enforceKidsRestriction && stage !== 'stage_1_kids') ||
    theoryMode === 'full_theory' ||
    (isVipFullUnlock && !parentSafeLock) ||
    (isStaff && !previewStage);

  const allowedEnDomains = new Set();
  const allowedZhDomains = new Set();

  if (isFullTheoryOpen) {
    ALL_EN_THEORY_DOMAIN_CATALOG.forEach((d) => allowedEnDomains.add(d.id));
    ALL_ZH_THEORY_DOMAIN_CATALOG.forEach((d) => allowedZhDomains.add(d.id));
  } else {
    const baseEn = Array.isArray(stagePolicy?.kidsAllowedEnDomains) && stagePolicy.kidsAllowedEnDomains.length > 0
      ? stagePolicy.kidsAllowedEnDomains
      : KIDS_SAFE_EN_THEORY_DOMAINS;
    const baseZh = Array.isArray(stagePolicy?.kidsAllowedZhDomains) && stagePolicy.kidsAllowedZhDomains.length > 0
      ? stagePolicy.kidsAllowedZhDomains
      : KIDS_SAFE_ZH_THEORY_DOMAINS;
    baseEn.forEach((id) => allowedEnDomains.add(id));
    baseZh.forEach((id) => allowedZhDomains.add(id));

    if (theoryMode === 'kids_foundation_plus') {
      ALL_EN_THEORY_DOMAIN_CATALOG.forEach((d) => { if (d.tier === 'basic') allowedEnDomains.add(d.id); });
      ALL_ZH_THEORY_DOMAIN_CATALOG.forEach((d) => { if (d.tier === 'basic') allowedZhDomains.add(d.id); });
    }
    (Array.isArray(rawPerms.unlockedEnDomains) ? rawPerms.unlockedEnDomains : []).forEach((id) => allowedEnDomains.add(id));
    (Array.isArray(rawPerms.unlockedZhDomains) ? rawPerms.unlockedZhDomains : []).forEach((id) => allowedZhDomains.add(id));
  }

  const baseTabs = vipFullAllModulesMode
    ? ALL_PLATFORM_TABS
    : (Array.isArray(stagePolicy?.allowedTabs) && stagePolicy.allowedTabs.length > 0
      ? stagePolicy.allowedTabs
      : meta.defaultAllowedTabs);
  const visibleTabSet = new Set(baseTabs);
  if (rawPerms.allowWritingStudio || theoryMode === 'kids_foundation_plus' || isFullTheoryOpen) {
    if (!isKids || rawPerms.allowWritingStudio || theoryMode === 'kids_foundation_plus' || theoryMode === 'full_theory') {
      visibleTabSet.add('chinese_writing');
    }
  }
  if (rawPerms.allowExams) {
    visibleTabSet.add('english_exams');
    visibleTabSet.add('exam_guide');
  }
  if (rawPerms.allowScenarios) visibleTabSet.add('daily_scenarios');
  if (rawPerms.allowVideoComposer) visibleTabSet.add('video_composer');
  (Array.isArray(rawPerms.unlockedTabs) ? rawPerms.unlockedTabs : []).forEach((t) => visibleTabSet.add(t));
  (Array.isArray(rawPerms.lockedTabs) ? rawPerms.lockedTabs : []).forEach((t) => {
    if (t !== 'home' && t !== 'phonetics') visibleTabSet.delete(t);
  });
  visibleTabSet.add('home');
  visibleTabSet.add('phonetics');

  const allowedToolSet = vipFullAllModulesMode
    ? null
    : new Set(Array.isArray(meta.defaultAllowedTools) ? meta.defaultAllowedTools : []);

  return {
    stage,
    realStage,
    isPreviewingStage: Boolean(previewStage),
    canPreviewAllStages,
    canSwitchAllStages: canPreviewAllStages,
    isVipFullUnlock,
    vipFullAllModulesMode,
    meta,
    role,
    isStaff,
    isKidsRestrictedStage: enforceKidsRestriction,
    theoryMode,
    isFullTheoryOpen,
    allowedEnDomainSet: allowedEnDomains,
    allowedZhDomainSet: allowedZhDomains,
    allowedEnDomainIds: Array.from(allowedEnDomains),
    allowedZhDomainIds: Array.from(allowedZhDomains),
    visibleTabSet,
    visibleTabs: Array.from(visibleTabSet),
    hiddenNoiseTabs: meta.hiddenNoiseTabs.filter((t) => !visibleTabSet.has(t)),
    allowConnectedSpeech: !enforceKidsRestriction || isVipFullUnlock || Boolean(rawPerms.allowConnectedSpeech) || isFullTheoryOpen,
    allowWritingStudio: !enforceKidsRestriction || isVipFullUnlock || Boolean(rawPerms.allowWritingStudio) || theoryMode === 'kids_foundation_plus' || isFullTheoryOpen,
    allowExams: !enforceKidsRestriction || isVipFullUnlock || Boolean(rawPerms.allowExams),
    allowScenarios: !enforceKidsRestriction || isVipFullUnlock || Boolean(rawPerms.allowScenarios),
    allowStudyAbroad: (!enforceKidsRestriction && (stage === 'stage_3_hs_uni' || stage === 'stage_4_pro_abroad')) || isVipFullUnlock || Boolean(rawPerms.allowStudyAbroad),
    permissions: rawPerms,
    canViewTab(tabId) {
      if (!tabId || tabId === 'home' || tabId === 'phonetics' || tabId === 'daily_planner' || tabId === 'iphone_adblock' || tabId === 'iphone_gps') return true;
      if (vipFullAllModulesMode) return true;
      return visibleTabSet.has(tabId);
    },
    canViewTool(toolId) {
      if (!toolId) return true;
      if (vipFullAllModulesMode) return true;
      if (!allowedToolSet || allowedToolSet.size === 0) return true;
      return allowedToolSet.has(toolId);
    },
    canAccessEnTheoryDomain(domainId, domainTier = '') {
      if (isFullTheoryOpen) return true;
      if (allowedEnDomains.has(domainId)) return true;
      if (theoryMode === 'kids_foundation_plus' && domainTier === 'basic') return true;
      return false;
    },
    canAccessZhTheoryDomain(domainId, domainTier = '') {
      if (isFullTheoryOpen) return true;
      if (allowedZhDomains.has(domainId)) return true;
      if (theoryMode === 'kids_foundation_plus' && domainTier === 'basic') return true;
      return false;
    }
  };
}

export function applyLearnerStageToDocument(stageId) {
  if (typeof document === 'undefined') return;
  const clean = sanitizeLearnerStage(stageId);
  document.documentElement.setAttribute('data-learner-stage', clean);
}

export async function submitTheoryUnlockRequest({
  requestKind = 'theory_domain',
  targetKey = '',
  targetLabel = '',
  reason = ''
} = {}) {
  const { data } = await apiRequest('/api/v1/learner/theory-unlock-request', {
    method: 'POST',
    body: JSON.stringify({ requestKind, targetKey, targetLabel, reason })
  });
  return data;
}

export async function syncFreshStageAccessFromServer() {
  try {
    const { data } = await apiRequest('/api/v1/learner/stage-access', { method: 'GET', retries: 0 });
    const payload = data?.data || data;
    if (payload?.ok && payload.learnerStage) {
      const cur = getStoredUserSafe();
      if (cur) {
        const next = {
          ...cur,
          learnerStage: payload.learnerStage,
          stagePermissions: payload.stagePermissions || {}
        };
        localStorage.setItem('v5_user_info', JSON.stringify(next));
        applyLearnerStageToDocument(next.learnerStage);
        notifyLearnerStageChanged({ synced: true, learnerStage: next.learnerStage });
      }
      return payload;
    }
  } catch {}
  return null;
}

export function useLearnerStageAccess(currentUser = null) {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const bump = () => setTick((n) => n + 1);
    const unsubLive = subscribeLiveSystemConfig(bump);
    const unsubSub = subscribeSubscriptionState(bump);
    if (typeof window !== 'undefined') {
      window.addEventListener(LEARNER_STAGE_EVENT, bump);
      window.addEventListener('storage', bump);
    }
    return () => {
      unsubLive();
      unsubSub();
      if (typeof window !== 'undefined') {
        window.removeEventListener(LEARNER_STAGE_EVENT, bump);
        window.removeEventListener('storage', bump);
      }
    };
  }, []);

  const access = useMemo(
    () => resolveActiveStageAccess(currentUser),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser?.id, currentUser?.role, currentUser?.learnerStage, currentUser?.age, currentUser?.ageGroup, JSON.stringify(currentUser?.stagePermissions || {}), tick]
  );

  useEffect(() => {
    applyLearnerStageToDocument(access.stage);
  }, [access.stage]);

  return access;
}
