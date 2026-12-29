/**
 * subscriptionTierEngine.js — Full-System 3-Tier Learning Plans, Strict Paid-Tier Locks & Top-Up Engine (v117)
 *
 * Covers 100% OF THE ENTIRE PLATFORM across 3 structured, transparent tiers:
 *   1. 🌸 CƠ BẢN (`basic`)      — Foundation (Free starter, strictly begins at Level 1)
 *   2. 💎 NÂNG CAO (`advanced`) — 🔒 LOCKED until payment approved / voucher redeemed / wallet purchased / Admin unlocked
 *   3. 👑 VIP PRO (`vip_pro`)   — 🔒 LOCKED until payment approved / voucher redeemed / wallet purchased / Admin unlocked
 *
 * Dual-Gate Architecture:
 *   - Gate 1 (Paid Tier Entitlement Lock): Nâng Cao & VIP Pro content across ALL 18+ modules (courses, exercises,
 *     300 stages, 10 games, 3,700+ exams, 1,000 scenarios, 100 videos, AI quota, Word export, Co-Study, Zoom,
 *     AI Video Translator) is strictly locked until unlocked via payment or Super Admin!
 *   - Gate 2 (Sequential Mastery Lock): Within unlocked tiers, Level 1 (L1 & HSK 1) starts open and subsequent
 *     levels auto-unlock cleanly upon reaching >=80% (EN) or >=75% (HSK) mastery.
 */

import { hasWindow } from '../utils/commonHelpers.js';
import { apiRequest } from './apiClient.js';
import { DEFAULT_20_PROMO_VOUCHERS } from '../constants/promoVouchers20.js';

export const SUBSCRIPTION_STATE_KEY = 'kids_subscription_state_v115';
export const SUBSCRIPTION_EVENT = 'kids-subscription-updated';
export const OPEN_SUBSCRIPTION_MODAL_EVENT = 'kids-open-subscription-modal';
export const BASIC_STARTER_PREF_KEY = 'kids_basic_starter_mode_v135';
export const VIP_FULL_MODE_PREF_KEY = 'kids_vip_full_all_modules_v135';

export const TIER_RANK = Object.freeze({
  basic: 1,
  advanced: 2,
  vip_pro: 3
});

export const EN_LEVEL_ORDER = ['L1', 'L2', 'L3', 'L4', 'L5', 'L6'];
export const EN_ENRICHMENT_TRACKS = new Set(['COLOR', 'NUM', 'BIO', 'ENC']);

export const DEFAULT_STAGE_PRICES_VND = Object.freeze({
  stage_1_kids: { basic: 0, advanced: 149000, vip_pro: 499000 },
  stage_2_middle: { basic: 0, advanced: 199000, vip_pro: 499000 },
  stage_3_hs_uni: { basic: 0, advanced: 249000, vip_pro: 499000 },
  stage_4_pro_abroad: { basic: 0, advanced: 299000, vip_pro: 499000 }
});

/**
 * 3 Lựa Chọn Gói Cơ Bản Miễn Phí (Basic Starter Modes) — cho học viên & phụ huynh chọn đúng trọng tâm ngay từ đầu
 */
export const BASIC_STARTER_OPTIONS = Object.freeze([
  {
    id: 'basic_bilingual',
    icon: '🌟',
    name: 'Cơ Bản · Song Ngữ Anh–Trung',
    badge: 'Khuyên Dùng',
    priceVnd: 0,
    tagline: 'Kết hợp hài hòa cả Tiếng Anh 3D & Tiếng Trung HSK theo đúng Cấp độ của bạn',
    highlights: [
      'Đủ Bảng Chữ Cái Việt–Anh–Trung + 44 IPA & Pinyin 4 thanh điệu',
      'Khởi động L1–L2 & HSK 1–2 + 20 đề chuẩn + Full 10/10 Siêu Game 3D',
      'Gia sư AI 30 lượt/ngày · Đọc tự động toàn hệ thống · Không mất phí'
    ]
  },
  {
    id: 'basic_en',
    icon: '🇬🇧',
    name: 'Cơ Bản · Tiếng Anh Cốt Lõi',
    badge: 'Chuyên Anh',
    priceVnd: 0,
    tagline: 'Tập trung tối đa vào Tiếng Anh 3D, IPA, Từ vựng & Đề mẫu Anh ngữ',
    highlights: [
      '26 Chữ cái A–Z, 44 Âm IPA chuẩn Anh–Mỹ & 300+ từ vựng 3D L1–L2',
      '20 bộ đề IELTS / TOEIC / VSTEP / Thi vào 10 mức Cơ Bản & Chuẩn',
      'Full 10/10 Siêu Game 3D học từ + 3 Poster 3D + Sổ chữa lỗi cơ bản'
    ]
  },
  {
    id: 'basic_zh',
    icon: '🇨🇳',
    name: 'Cơ Bản · Tiếng Trung HSK 1–2',
    badge: 'Chuyên Trung',
    priceVnd: 0,
    tagline: 'Tập trung chuyên sâu vào Pinyin, Thanh điệu, 30 bài HSK 3.0 & Từ điển',
    highlights: [
      '23 Thanh mẫu, 24 Vận mẫu, 4+1 Thanh điệu & phiên âm tiếng Việt dễ đọc',
      '30 bài giáo trình HSK 3.0 đầu tiên + Từ điển HSK 1–2 có giọng Bắc Kinh',
      'Đề thi thử HSK 1–2 CTI 3.0 + Game học Hán tự + Gia sư AI 30 lượt/ngày'
    ]
  }
]);

/**
 * Bảng Giá Siêu Chi Tiết Cho 4 Chế Độ Cấp Độ × 3 Gói (12 Lựa Chọn Rõ Ràng + VIP Pro Mở Full 100% Cả 4 Cấp)
 */
export const STAGE_PRICING_MATRIX = Object.freeze({
  stage_1_kids: {
    stageId: 'stage_1_kids',
    icon: '🧸',
    label: 'Cấp 1 · 1 Tuổi → Lớp 5',
    subtitle: 'Mầm Non & Tiểu Học · Không gian an toàn, không nhiễu, tối ưu cho bé & phụ huynh kiểm soát',
    badge: 'Tiết kiệm nhất cho Bé',
    accentCls: 'from-pink-500/25 via-rose-500/15 to-amber-500/15 border-pink-300/55',
    tiers: {
      basic: {
        priceVnd: 0,
        durationLabel: 'Miễn phí trọn đời',
        headline: 'Khởi Đầu Tuổi Thơ (3 lựa chọn Cơ Bản)',
        bullets: [
          'Bảng Chữ Cái Việt–Anh–Trung & 7 Bài Hát Em Bé giọng cực dễ thương',
          'Từ vựng 3D L1–L2 (Màu sắc, Con vật, Gia đình) & HSK 1 nhập môn',
          'Mở FULL 10/10 Siêu Game 3D (Vườn 500 Cây, PvZ, Lật Thẻ 3D)',
          'Lý thuyết khóa an toàn đúng tuổi — ẩn toàn bộ đề IELTS/Công sở gây rối'
        ]
      },
      advanced: {
        priceVnd: 149000,
        durationLabel: '90 ngày (chỉ ~1.650đ/ngày)',
        headline: 'Tiểu Học Bứt Phá (Đúng Cấp 1)',
        bullets: [
          'Trọn bộ Tiếng Anh L1–L4 + 4 Kho Bổ Trợ + Full 18 Poster Tranh 3D',
          '70 bài HSK 1–3 + Studio Tập Viết Chữ Hán ô Mễ Tự Cách cho bé',
          '50 Video Thiếu Nhi Song Ngữ HD + Chấm phát âm AI + Ải 1–180',
          'Gia sư AI 200 lượt/ngày + Cổng Phụ Huynh quản lý chuyên sâu từng bài'
        ]
      },
      vip_pro: {
        priceVnd: 499000,
        durationLabel: '365 ngày · MỞ FULL TẤT CẢ 4 CẤP',
        headline: 'VIP Pro Toàn Hệ Thống (Mở Full 100%)',
        bullets: [
          '👑 MỞ FULL TẤT CẢ 4 CẤP ĐỘ (Cấp 1 + Cấp 2 + Cấp 3 + Cấp 4) dùng chung 1 tài khoản',
          'Mở 100% 32 chuyên đề Lý thuyết Anh–Trung (có công tắc Khóa An Toàn cho Phụ Huynh)',
          'Full L1–L6, HSK 1–9 CTI 3.0, 4.400+ Đề, 1.000 Tình huống, 100 Video, 300 Ải',
          'Phòng Học Zoom Live + Dịch Video AI + Xuất Word + Gia Sư AI 24/7 Không Giới Hạn'
        ]
      }
    }
  },
  stage_2_middle: {
    stageId: 'stage_2_middle',
    icon: '🚀',
    label: 'Cấp 2 · Lớp 6 → Lớp 9',
    subtitle: 'Trung Học Cơ Sở · Mở 100% Lý thuyết, trọng tâm điểm 10 THCS, Thi vào 10 & KET/PET',
    badge: 'Phổ biến nhất THCS',
    accentCls: 'from-cyan-500/25 via-sky-500/15 to-indigo-500/15 border-cyan-300/55',
    tiers: {
      basic: {
        priceVnd: 0,
        durationLabel: 'Miễn phí trọn đời',
        headline: 'Nền Tảng THCS (3 lựa chọn Cơ Bản)',
        bullets: [
          'MỞ HẾT 100% Bách Khoa Lý Thuyết Tiếng Anh (A0→C2) & Tiếng Trung (HSK 1–9)',
          '44 Âm IPA chuẩn Anh–Mỹ, Pinyin 4 thanh điệu & Từ vựng L1–L2, HSK 1–2',
          '20 bộ đề mẫu vào 10 / Cambridge KET–PET & Full 10/10 Game 3D giải trí',
          'Ẩn các mục mầm non & công sở không dùng đến để học sinh tập trung 100%'
        ]
      },
      advanced: {
        priceVnd: 199000,
        durationLabel: '90 ngày (chỉ ~2.200đ/ngày)',
        headline: 'Chinh Phục Điểm 10 & Thi Vào 10',
        bullets: [
          'Full Tiếng Anh L1–L4 (A0→B2) + HSK 1–5 (70 bài 3.0) + 214 Bộ thủ Khang Hy',
          '500 đề vào 10 / Cambridge KET–PET / HSK 1–5 (4 mức khó) + Xuất file Word',
          'Full 97 mẫu Nối–Bỏ từ + Sổ Chữa Lỗi AI 6 tầng + 500 Tình huống học đường',
          'Phòng Học & Thi Đấu 2–6 Máy P2P + 50 Video HD + Gia sư AI 200 lượt/ngày'
        ]
      },
      vip_pro: {
        priceVnd: 499000,
        durationLabel: '365 ngày · MỞ FULL TẤT CẢ 4 CẤP',
        headline: 'VIP Pro Toàn Hệ Thống (Mở Full 100%)',
        bullets: [
          '👑 MỞ FULL TẤT CẢ 4 CẤP ĐỘ — học vượt cấp thẳng lên Cấp 3 IELTS/VSTEP & Cấp 4',
          'Full 4.400+ bộ đề (IELTS · TOEIC · VSTEP · Cambridge HSG · HSK 1–9 đủ 8 mức khó)',
          'Studio Dịch Video Bài Giảng Whisper AI + Phòng Học Zoom Live + 300/300 Ải',
          'Gia sư AI Omni Không Giới Hạn 24/7 + Xuất Word không giới hạn'
        ]
      }
    }
  },
  stage_3_hs_uni: {
    stageId: 'stage_3_hs_uni',
    icon: '🎓',
    label: 'Cấp 3 · Lớp 10 → Đại Học',
    subtitle: 'THPT & Sinh Viên · Không gian khảo thí học thuật cao độ, IELTS · TOEIC · VSTEP · HSK 1–9',
    badge: 'Tối ưu Luyện Thi',
    accentCls: 'from-indigo-500/25 via-violet-500/15 to-cyan-500/15 border-indigo-300/55',
    tiers: {
      basic: {
        priceVnd: 0,
        durationLabel: 'Miễn phí trọn đời',
        headline: 'Học Thuật Khởi Động (3 lựa chọn Cơ Bản)',
        bullets: [
          'MỞ HẾT 100% Lý Thuyết Học Thuật A0→C2 & HSK 1–9 (Đảo ngữ, Giả định, Bổ ngữ)',
          'Cẩm Nang Cấu Trúc Đề Thi Toàn Tập + 20 đề mẫu IELTS · TOEIC · VSTEP · HSK 1–2',
          'Từ điển Song Ngữ Anh–Trung + 44 IPA & Nối âm cơ bản + 15 Video HD',
          'Ẩn hoàn toàn khu vui chơi trẻ em & poster mầm non gây xao nhãng'
        ]
      },
      advanced: {
        priceVnd: 249000,
        durationLabel: '90 ngày (chỉ ~2.750đ/ngày)',
        headline: 'Lò Luyện Đề IELTS · VSTEP · HSK 5',
        bullets: [
          '500 đề/kỳ IELTS · TOEIC · VSTEP · THPT/HSG & HSK 1–5 CBT + Xuất Word .docx',
          'Sổ Phân Tích & Chữa Lỗi 6 Tầng + Chấm Phát Âm AI không giới hạn',
          '97 mẫu Nối–Bỏ từ học thuật + 214 Bộ thủ + 50 Video bài giảng chuyên sâu',
          'Phòng Ôn Thi Nhóm 2–6 Máy + Gia sư AI 200 lượt/ngày'
        ]
      },
      vip_pro: {
        priceVnd: 499000,
        durationLabel: '365 ngày · MỞ FULL TẤT CẢ 4 CẤP',
        headline: 'VIP Pro Toàn Hệ Thống (Mở Full 100%)',
        bullets: [
          '👑 MỞ FULL TẤT CẢ 4 CẤP ĐỘ — bao gồm cả Cấp 4 Du Học CSC & Giao Tiếp Đi Làm',
          'Full 4.400+ đề IELTS 8.5+ · TOEIC 990 · VSTEP C1 · HSK 1–9 (8 mức khó tới Siêu Cấp)',
          'Full 10.896 từ HSK 3.0 + Hồ sơ Du Học CSC + Dịch Video Bài Giảng Whisper AI',
          'Phòng Học Zoom Live + Xuất Word không giới hạn + Siêu AI 24/7 Không Giới Hạn'
        ]
      }
    }
  },
  stage_4_pro_abroad: {
    stageId: 'stage_4_pro_abroad',
    icon: '💼',
    label: 'Cấp 4 · Đi Làm · Thi Bằng · Du Học',
    subtitle: 'Người Đi Làm & Du Học · Tối giản cho người bận rộn, thực chiến Giao tiếp & Chứng chỉ cấp tốc',
    badge: 'Thực Chiến Sự Nghiệp',
    accentCls: 'from-amber-500/25 via-orange-500/15 to-rose-500/15 border-amber-300/55',
    tiers: {
      basic: {
        priceVnd: 0,
        durationLabel: 'Miễn phí trọn đời',
        headline: 'Giao Tiếp Khởi Đầu (3 lựa chọn Cơ Bản)',
        bullets: [
          'MỞ HẾT 100% Lý Thuyết Tiếng Anh Công Sở AI & Hoa Ngữ Thương Mại',
          '100 tình huống giao tiếp đời sống, sân bay, nhà hàng + Từ điển nhanh 3.800+ từ',
          '20 đề thi lấy bằng mẫu (IELTS · TOEIC · VSTEP · HSK 1–2) & Cẩm nang rút gọn',
          'Giao diện Executive tối giản — ẩn toàn bộ game thiếu nhi & bảng chữ mầm non'
        ]
      },
      advanced: {
        priceVnd: 299000,
        durationLabel: '90 ngày (chỉ ~3.300đ/ngày)',
        headline: 'Thực Chiến Công Sở & Bằng Cấp Tốc',
        bullets: [
          '500 Tình Huống Giao Tiếp Công Sở, Họp Hành, Đàm Phán, Du Học (SQLite chuẩn)',
          '500 đề/kỳ IELTS · TOEIC · VSTEP · HSK 1–5 cấp tốc + Chữa lỗi 6 tầng + Xuất Word',
          'Full 97 mẫu Nối từ–Nuốt âm bản xứ + Chấm khẩu hình & phát âm AI',
          '50 Video Shadowing thực chiến + Gia sư AI 200 lượt/ngày'
        ]
      },
      vip_pro: {
        priceVnd: 499000,
        durationLabel: '365 ngày · MỞ FULL TẤT CẢ 4 CẤP',
        headline: 'VIP Pro Toàn Hệ Thống (Mở Full 100%)',
        bullets: [
          '👑 MỞ FULL TẤT CẢ 4 CẤP ĐỘ — dùng được cho cả gia đình (từ Bé Cấp 1 tới Đi Làm Cấp 4)',
          'Full 1.000 Tình Huống SQLite + AI Roleplay 2 chiều + Bộ Phỏng Vấn Du Học CSC',
          'Full 4.400+ đề Chứng Chỉ Quốc Tế & HSK 1–9 + Studio Dịch Video Họp/Bài Giảng AI',
          'Lớp Học Zoom Live + Xuất Word không giới hạn + Siêu AI Omni 24/7 Không Giới Hạn'
        ]
      }
    }
  }
});

export function getStagePriceVnd(stageId = 'stage_2_middle', tierId = 'advanced', billingConfig = DEFAULT_BILLING_CONFIG) {
  const tier = sanitizeTierId(tierId);
  if (tier === 'basic') return 0;
  const stageKey = STAGE_PRICING_MATRIX[stageId] ? stageId : 'stage_2_middle';
  const stageCfg = billingConfig?.stagePricesVnd?.[stageKey];
  if (stageCfg && stageCfg[tier] !== undefined) {
    return Math.max(0, Number(stageCfg[tier]) || 0);
  }
  const defStage = DEFAULT_STAGE_PRICES_VND[stageKey];
  if (defStage && defStage[tier] !== undefined) {
    if (tier === 'vip_pro' && billingConfig?.pricesVnd?.vip_pro) {
      return Math.max(0, Number(billingConfig.pricesVnd.vip_pro) || defStage.vip_pro);
    }
    return defStage[tier];
  }
  return Math.max(0, Number(billingConfig?.pricesVnd?.[tier] ?? (tier === 'vip_pro' ? 499000 : 199000)) || 0);
}

export function getSelectedBasicStarterOption() {
  if (!hasWindow()) return 'basic_bilingual';
  try {
    const v = window.localStorage?.getItem(BASIC_STARTER_PREF_KEY) || 'basic_bilingual';
    return BASIC_STARTER_OPTIONS.some((o) => o.id === v) ? v : 'basic_bilingual';
  } catch {
    return 'basic_bilingual';
  }
}

export function setSelectedBasicStarterOption(optId = 'basic_bilingual') {
  const clean = BASIC_STARTER_OPTIONS.some((o) => o.id === optId) ? optId : 'basic_bilingual';
  if (hasWindow()) {
    try {
      window.localStorage?.setItem(BASIC_STARTER_PREF_KEY, clean);
      window.dispatchEvent(new CustomEvent(SUBSCRIPTION_EVENT, { detail: { basicStarterMode: clean } }));
    } catch {}
  }
  return clean;
}

export function getVipShowAllModulesPref() {
  if (!hasWindow()) return false;
  try {
    return window.localStorage?.getItem(VIP_FULL_MODE_PREF_KEY) === '1';
  } catch {
    return false;
  }
}

export function setVipShowAllModulesPref(enabled = false) {
  const val = Boolean(enabled);
  if (hasWindow()) {
    try {
      window.localStorage?.setItem(VIP_FULL_MODE_PREF_KEY, val ? '1' : '0');
      window.dispatchEvent(new CustomEvent(SUBSCRIPTION_EVENT, { detail: { vipFullModulesMode: val } }));
      window.dispatchEvent(new CustomEvent('kids-learner-stage-updated', { detail: { vipFullModulesMode: val } }));
    } catch {}
  }
  return val;
}

export const DEFAULT_BILLING_CONFIG = Object.freeze({
  lockPaidTiers: true,
  strictSequentialLock: true,
  enAutoUnlockThresholdPct: 80,
  hskAutoUnlockThresholdPct: 75,
  autoPurge24hEnabled: true,
  purgeMaxAgeHours: 24,
  bankName: 'Techcombank (Ngân Hàng TMCP Kỹ Thương VN)',
  bankCode: 'TCB',
  bankBin: '970407',
  bankAccountNumber: '1904200446',
  bankAccountName: 'LE LUONG BAO NGUYEN',
  supportZalo: '0999.888.666',
  qrEnabled: true,
  qrTemplate: 'compact2',
  pricesVnd: {
    basic: 0,
    advanced: 199000,
    vip_pro: 499000
  },
  stagePricesVnd: DEFAULT_STAGE_PRICES_VND,
  durationDays: {
    basic: 0,
    advanced: 90,
    vip_pro: 365
  }
});

export const SUBSCRIPTION_TIERS = Object.freeze([
  {
    id: 'basic',
    rank: 1,
    name: 'Cơ Bản',
    badge: 'Mở Sẵn · Cấp 1',
    icon: '🌸',
    lockedByDefault: false,
    tagline: 'Nền tảng Song Ngữ chuẩn học thuật — bắt đầu miễn phí từ Cấp 1',
    defaultPriceVnd: 0,
    defaultDurationLabel: 'Miễn phí trọn đời',
    accentBorder: 'border-pink-300/35',
    accentBg: 'from-pink-500/12 to-slate-900/40',
    pillCls: 'bg-pink-500/18 text-pink-200 border-pink-300/40',
    limits: {
      maxEnLevelIndex: 1, // L1..L2
      enrichmentUnlocked: false,
      maxHskLevel: 2, // HSK 1..2
      maxHsk30Lessons: 30,
      maxExerciseModes: 2,
      allowedExerciseModes: ['mcq', 'image_guess'],
      maxArenaStage: 60,
      allowedGames: ['memory', 'quiz', 'dino', 'dino_runner', 'pet', 'garden', 'pvz', 'tower', 'maze', 'treasure', 'monopoly', 'brain_sprint', 'brain_show'],
      maxExamsPerSuite: 20,
      examDifficulties: ['co_ban', 'chuan'],
      maxScenarios: 100,
      maxVideos: 15,
      aiDailyQuota: 30,
      canExportDocx: false,
      canUseZoom: false,
      canUseCoStudy: false,
      canUseConnectedSpeech: true,
      canUseTheoryEncyclopedia: true,
      canUseChineseWriting: false,
      canUseStudyAbroad: false,
      canUseVideoTranslator: false,
      canUseAiRoleplay: false
    },
    division: {
      courses: 'Tiếng Anh L1–L2 (mở từ L1) · Tiếng Trung HSK 1–2 (30 bài đầu) · 44 IPA & Pinyin nền tảng',
      exercises: 'Mở FULL 10/10 Siêu Game 3D & Lật Thẻ · 2 dạng bài cốt lõi · Ải 1–60 · 100 Tình huống',
      exams: '20 bộ đề nền tảng mỗi kỳ (IELTS · TOEIC · VSTEP) & HSK 1–2 (mức Cơ Bản & Chuẩn)',
      aiAndTools: 'Gia sư AI 30 lượt/ngày · 15 Video HD · Từ điển song ngữ · Sổ lỗi sai · Đọc tự động'
    }
  },
  {
    id: 'advanced',
    rank: 2,
    name: 'Nâng Cao',
    badge: '🔒 Phổ Biến Nhất',
    icon: '💎',
    lockedByDefault: true,
    tagline: 'Bứt tốc A0→B2 & HSK 1–5 · Mở khóa sau khi nộp tiền hoặc Admin duyệt',
    defaultPriceVnd: 199000,
    defaultDurationLabel: '90 ngày (3 tháng)',
    accentBorder: 'border-pink-400/65',
    accentBg: 'from-pink-500/20 via-fuchsia-500/14 to-slate-900/45',
    pillCls: 'bg-gradient-to-r from-pink-500/30 to-fuchsia-500/30 text-pink-100 border-pink-300/60',
    limits: {
      maxEnLevelIndex: 3, // L1..L4
      enrichmentUnlocked: true,
      maxHskLevel: 5, // HSK 1..5
      maxHsk30Lessons: 70,
      maxExerciseModes: 6,
      allowedExerciseModes: ['mcq', 'image_guess', 'scramble', 'translate', 'write_hanzi', 'vi_to_build'],
      maxArenaStage: 180,
      allowedGames: ['memory', 'quiz', 'dino', 'dino_runner', 'pet', 'garden', 'pvz', 'tower', 'maze'],
      maxExamsPerSuite: 500,
      examDifficulties: ['co_ban', 'chuan', 'kha', 'kho'],
      maxScenarios: 500,
      maxVideos: 50,
      aiDailyQuota: 200,
      canExportDocx: true,
      canUseZoom: false,
      canUseCoStudy: true,
      canUseConnectedSpeech: true,
      canUseTheoryEncyclopedia: true,
      canUseChineseWriting: true,
      canUseStudyAbroad: false,
      canUseVideoTranslator: false,
      canUseAiRoleplay: false
    },
    division: {
      courses: 'Tiếng Anh L1–L4 (A0→B2) + 4 Kho bổ trợ · HSK 1–5 (70 bài 3.0) · Tập viết 214 Bộ thủ · Full Lý thuyết & 97 Nối–Bỏ từ',
      exercises: 'Đủ 6 dạng Siêu Bài Tập · Ải 1–180 · 7 Siêu Game 3D (+ Vườn 600 loài, PvZ, Tháp, Mê Cung) · 500 Tình huống',
      exams: '500 bộ đề/kỳ IELTS · TOEIC · VSTEP & HSK 1–5 (4 mức khó) · Chữa lỗi 6 tầng · Xuất Word .docx',
      aiAndTools: 'Gia sư AI 200 lượt/ngày · 50 Video HD · Phòng Học & Chơi 2–6 Máy WebRTC · Chấm phát âm AI'
    }
  },
  {
    id: 'vip_pro',
    rank: 3,
    name: 'VIP Pro',
    badge: '🔒 Toàn Quyền VIP',
    icon: '👑',
    lockedByDefault: true,
    tagline: 'Mở 100% toàn bộ Học Viện A0→C2, HSK 1–9 CTI 3.0, Zoom & AI Không Giới Hạn',
    defaultPriceVnd: 499000,
    defaultDurationLabel: '365 ngày (Trọn năm)',
    accentBorder: 'border-rose-400/80',
    accentBg: 'from-rose-500/24 via-pink-500/18 to-fuchsia-950/50',
    pillCls: 'bg-gradient-to-r from-rose-400 to-pink-400 text-slate-950 border-white/80',
    limits: {
      maxEnLevelIndex: 5, // L1..L6
      enrichmentUnlocked: true,
      maxHskLevel: 9, // HSK 1..9
      maxHsk30Lessons: 100,
      maxExerciseModes: 6,
      allowedExerciseModes: ['mcq', 'image_guess', 'scramble', 'translate', 'write_hanzi', 'vi_to_build'],
      maxArenaStage: 300,
      allowedGames: ['memory', 'quiz', 'dino', 'dino_runner', 'pet', 'garden', 'pvz', 'tower', 'maze', 'treasure', 'monopoly', 'brain_sprint', 'brain_show'],
      maxExamsPerSuite: 9999,
      examDifficulties: ['co_ban', 'chuan', 'kha', 'kho', 'sieu_kho', 'dia_nguc', 'thien_ngan_ha', 'sieu_cap_vu_tru'],
      maxScenarios: 1000,
      maxVideos: 100,
      aiDailyQuota: 9999,
      canExportDocx: true,
      canUseZoom: true,
      canUseCoStudy: true,
      canUseConnectedSpeech: true,
      canUseTheoryEncyclopedia: true,
      canUseChineseWriting: true,
      canUseStudyAbroad: true,
      canUseVideoTranslator: true,
      canUseAiRoleplay: true
    },
    division: {
      courses: 'Full Tiếng Anh L1–L6 (A0→C2) + 4 Kho bổ trợ + 18 Poster · Full HSK 1–9 CTI 3.0 (10.896 từ & 100 bài + Du học CSC)',
      exercises: 'Toàn bộ 300 Ải Chiến Dịch · Đủ 10 Siêu Game 3D (+ Cờ Tỉ Phú, Kho Báu, Brain Show, chế độ Địa Ngục) · 1.000 Tình huống',
      exams: 'Full 3.700+ bộ đề IELTS · TOEIC · VSTEP · Siêu đề & HSK 1–9 (đủ 8 mức khó đến Siêu Cấp Vũ Trụ) · Xuất Word không giới hạn',
      aiAndTools: 'Siêu AI Omni Không Giới Hạn · Phòng Học Zoom · Dịch Phụ Đề Video AI · Roleplay AI · 100 Video HD'
    }
  }
]);

/**
 * Complete 16-Row Full-System Commercial Comparison Matrix (100% platform coverage — ZERO unmonetized loopholes!)
 */
export const SYSTEM_FEATURE_MATRIX = Object.freeze([
  { id: 'alphabet_songs', icon: '🔤', area: 'Bảng Chữ Cái Việt–Anh–Trung & 7 Bài Hát Cute', basic: '✅ Miễn phí trọn bộ (Phễu mở đầu)', advanced: '✅ Trọn bộ + Giọng Em Bé', vip_pro: '✅ Trọn bộ + Chấm phát âm AI' },
  { id: 'en_courses', icon: '🇬🇧', area: 'Khóa học Tiếng Anh 3D & 140 Units', basic: 'L1–L2 (Mở từ Cấp 1)', advanced: 'L1–L4 + 4 Kho Bổ Trợ + 4 Khóa Riêng', vip_pro: 'Full L1–L6 (A0→C2) + 8 Khóa Độc Quyền' },
  { id: 'posters_3d', icon: '🎨', area: '18 Poster Từ Vựng Minh Họa 3D', basic: '3 Poster đầu (#1–#3)', advanced: '10 Poster (#1–#10)', vip_pro: 'Full 18/18 Poster + AI Chuyển Tranh' },
  { id: 'zh_hsk', icon: '🇨🇳', area: 'Từ điển & Giáo trình HSK 3.0 (10.896 từ)', basic: 'HSK 1–2 (30 bài đầu)', advanced: 'HSK 1–5 (70 bài 3.0)', vip_pro: 'Full HSK 1–9 + Hồ Sơ Du Học CSC' },
  { id: 'theory_writing', icon: '📚', area: 'Lý thuyết Song Ngữ, Tập viết 214 Bộ & 97 Nối–Bỏ Từ', basic: '✅ Mở Full Lý Thuyết (Cấp 2–4) · Cấp 1 theo quyền PH/Admin', advanced: '✅ Full Lý thuyết + 214 Bộ thủ + 97 Nối âm', vip_pro: '✅ Full + Chấm khẩu hình AI 6 tầng' },
  { id: 'exercises_modes', icon: '📝', area: '6 Dạng Siêu Bài Tập & Sổ Chữa Lỗi AI', basic: '2 dạng bài + 10 lỗi gần nhất', advanced: 'Đủ 6/6 dạng + Sổ lỗi AI không giới hạn', vip_pro: 'Đủ 6/6 + Ngân hàng +2.000 học thuật' },
  { id: 'arena_stages', icon: '🗺️', area: 'Chiến dịch 300 Ải Vượt Cấp', basic: 'Ải 1 – 60', advanced: 'Ải 1 – 180', vip_pro: 'Full 300/300 Ải Chiến Dịch' },
  { id: 'arena_games', icon: '🎮', area: 'Hệ thống 10 Siêu Game 3D & Lật Thẻ', basic: '✅ Mở Full 10/10 Siêu Game 3D & 10 Màn Lật Thẻ', advanced: '✅ Mở Full 10/10 Siêu Game 3D + 100 Thao Tác', vip_pro: '✅ Mở Full 10/10 Siêu Game + Chế Độ Địa Ngục' },
  { id: 'exams_suite', icon: '🏛️', area: 'Đề IELTS · TOEIC · VSTEP · Cambridge HSG · HSK', basic: '20 đề/kỳ · HSK 1–2 (2 mức khó)', advanced: '250–500 đề/kỳ · HSK 1–5 (4 mức khó)', vip_pro: 'Full 4.400+ đề (+500 Cambridge HSG · 8 mức khó)' },
  { id: 'word_export', icon: '📄', area: 'Xuất Đề Thi, Đáp Án & Báo Cáo Word (.docx)', basic: '🔒 Khóa', advanced: '✅ Mở khóa', vip_pro: '✅ Không giới hạn' },
  { id: 'scenarios', icon: '🎭', area: '1.000 Tình Huống Giao Tiếp SQLite', basic: '100 tình huống đầu', advanced: '500 tình huống', vip_pro: 'Full 1.000 tình huống + AI Roleplay' },
  { id: 'videos_translator', icon: '🎬', area: 'Học Viện 100 Video HD & Dịch Video AI', basic: '15 Video HD', advanced: '50 Video HD', vip_pro: '100 Video HD + Dịch Video Whisper AI' },
  { id: 'multiplayer_zoom', icon: '🎥', area: 'Học Đôi 2–6 Máy (P2P) & Lớp Zoom Live', basic: '🔒 Khóa', advanced: '✅ Phòng Học & Chơi 2–6 Máy', vip_pro: '✅ Phòng 2–6 Máy + Lớp Học Zoom Live' },
  { id: 'ai_tutor', icon: '🤖', area: 'Gia Sư Siêu AI Song Ngữ Omni', basic: '30 lượt hỏi / ngày', advanced: '200 lượt hỏi / ngày', vip_pro: '👑 Không giới hạn lượt hỏi 24/7' },
  { id: 'study_planner', icon: '📅', area: 'Đồng Hồ 3D Pomodoro & Lịch Học Thông Minh', basic: 'Chế độ chuẩn', advanced: 'Nhạc tập trung + Báo cáo tuần', vip_pro: 'Full + Đồng bộ Phụ Huynh & Giáo Viên' },
  { id: 'portals_rbac', icon: '🏫', area: 'Cổng Giáo Viên · Cổng Phụ Huynh · VietQR', basic: 'Theo dõi cơ bản', advanced: 'Giao bài · Nhận xét · Kiểm soát giờ học', vip_pro: 'Full Báo Cáo Lớp + Xuất Word + Ưu tiên' }
]);

/**
 * Module-level route gate catalog (Whole-tab paywall for locked paid modules)
 */
export const MODULE_ROUTE_GATES = Object.freeze({
  english_theory: {
    requiredTier: 'advanced',
    title: 'Bách Khoa Lý Thuyết Tiếng Anh A0–C2',
    icon: '📚',
    highlights: [
      '14 chuyên đề ngữ pháp – học thuật song ngữ từ A0 đến C2',
      'Bảng đối chiếu thì, câu điều kiện, mệnh đề & chiến lược IELTS 8.0+',
      'Bài tập trắc nghiệm chuyên đề kèm giải thích chi tiết từng bẫy đề'
    ]
  },
  chinese_theory: {
    requiredTier: 'advanced',
    title: 'Bách Khoa Lý Thuyết Tiếng Trung HSK 1–9',
    icon: '🏮',
    highlights: [
      '14 chuyên đề ngữ pháp HSK 1–9 chuẩn CTI 3.0 mới nhất',
      '62 lượng từ cốt lõi, cấu trúc chữ 把 / 被, bổ ngữ & 60 thành ngữ',
      'Kèm đọc mẫu giọng Bắc Kinh chuẩn & bài luyện áp dụng tức thì'
    ]
  },
  chinese_writing: {
    requiredTier: 'advanced',
    title: 'Studio Tập Viết Chữ Hán & 214 Bộ Thủ',
    icon: '✍️',
    highlights: [
      'Mô phỏng bút thuận từng nét trên ô Mễ Tự Cách 米 siêu chi tiết',
      'Tra cứu & luyện trọn bộ 214 Bộ Thủ Khang Hy kèm phân tích kết cấu',
      'Chấm điểm nét viết tự động và lưu tiến độ lên đám mây'
    ]
  },
  co_study: {
    requiredTier: 'advanced',
    title: 'Phòng Học & Thi Đấu Real-Time 2–6 Máy',
    icon: '👥',
    highlights: [
      'Tạo phòng WebRTC mời 2–6 bạn bè cùng học & thi đấu điểm trực tiếp',
      'Đồng bộ bài học, chế độ chọn đáp án nhóm và bảng xếp hạng tức thì',
      'Tích hợp lời mời trực tiếp ngay trong Kênh Chat Chung'
    ]
  },
  video_composer: {
    requiredTier: 'vip_pro',
    title: 'Studio Dịch Thuật Video AI Song Ngữ (Whisper AI)',
    icon: '🎬',
    highlights: [
      'Trích xuất & dịch phụ đề song ngữ tự động từ YouTube / MP4 / SRT',
      'Tách giọng nói bằng Cloudflare Workers AI Whisper siêu chính xác',
      'Tạo thẻ học Cloze, cẩm nang từ vựng & xuất file Word / SRT tức thì'
    ]
  },
  zoom: {
    requiredTier: 'vip_pro',
    title: 'Phòng Học Zoom Trực Tuyến & Bảng Trắng',
    icon: '🎥',
    highlights: [
      'Tham gia & tương tác trực tiếp trong lớp học Zoom chuẩn Học Viện',
      'Bảng trắng tương tác thời gian thực & lưu ghi chú buổi học',
      'Hỗ trợ chế độ thu nhỏ PiP vừa nghe giảng vừa làm bài tập'
    ]
  }
});

const GAME_REQUIRED_TIER = Object.freeze({
  memory: 'basic',
  quiz: 'basic',
  dino: 'basic',
  dino_runner: 'basic',
  pet: 'basic',
  garden: 'basic',
  pvz: 'basic',
  tower: 'basic',
  maze: 'basic',
  treasure: 'basic',
  monopoly: 'basic',
  brain_sprint: 'basic',
  brain_show: 'basic'
});

const EXERCISE_MODE_REQUIRED_TIER = Object.freeze({
  mcq: 'basic',
  image_guess: 'basic',
  scramble: 'advanced',
  translate: 'advanced',
  write_hanzi: 'advanced',
  vi_to_build: 'advanced'
});

const DIFFICULTY_REQUIRED_TIER = Object.freeze({
  co_ban: 'basic',
  chuan: 'basic',
  kha: 'advanced',
  kho: 'advanced',
  sieu_kho: 'vip_pro',
  dia_nguc: 'vip_pro',
  thien_ngan_ha: 'vip_pro',
  sieu_cap_vu_tru: 'vip_pro'
});

const CAPABILITY_REQUIRED_TIER = Object.freeze({
  docx_export: { tier: 'advanced', label: 'Xuất file Word (.docx) đề thi & đáp án' },
  connected_speech: { tier: 'advanced', label: '97 mẫu Nối âm – Nuốt âm – Bỏ từ giao tiếp bản xứ' },
  co_study: { tier: 'advanced', label: 'Phòng Học & Chơi 2–6 Máy Real-Time' },
  chinese_writing: { tier: 'advanced', label: 'Studio Tập Viết Chữ Hán & 214 Bộ Thủ' },
  study_abroad_csc: { tier: 'vip_pro', label: 'Phòng Luyện Thi Du Học CSC & Học Bổng Trung Quốc' },
  video_translator: { tier: 'vip_pro', label: 'Studio Dịch Phụ Đề Video AI (Whisper)' },
  zoom_classroom: { tier: 'vip_pro', label: 'Phòng Học Zoom Trực Tuyến & Bảng Trắng' },
  ai_roleplay: { tier: 'vip_pro', label: 'Luyện Nhập Vai Hội Thoại AI 2 Chiều' },
  hell_difficulty: { tier: 'vip_pro', label: 'Chế độ Địa Ngục · Thiên Ngân Hà · Siêu Cấp Vũ Trụ' }
});

export function sanitizeTierId(tier) {
  const clean = String(tier || '').trim().toLowerCase();
  if (clean === 'vip_pro' || clean === 'vip' || clean === 'pro') return 'vip_pro';
  if (clean === 'advanced' || clean === 'nang_cao') return 'advanced';
  return 'basic';
}

export function getTierMeta(tierId) {
  const id = sanitizeTierId(tierId);
  return SUBSCRIPTION_TIERS.find((t) => t.id === id) || SUBSCRIPTION_TIERS[0];
}

export function formatVnd(amount) {
  const n = Math.max(0, Math.round(Number(amount) || 0));
  if (n === 0) return 'Miễn phí';
  return `${n.toLocaleString('vi-VN')}đ`;
}

export function getRequiredTierForEnTrack(trackId) {
  const id = String(trackId || 'L1').toUpperCase();
  if (id === 'L1' || id === 'L2') return 'basic';
  if (id === 'L3' || id === 'L4' || EN_ENRICHMENT_TRACKS.has(id)) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForHskLevel(levelNum) {
  const n = Number(levelNum) || 1;
  if (n <= 2) return 'basic';
  if (n <= 5) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForArenaStage(stageNum) {
  const n = Number(stageNum) || 1;
  if (n <= 60) return 'basic';
  if (n <= 180) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForExamIndex(examNumber, suite = 'ielts') {
  const idx = Number(examNumber) || 1;
  if (suite === 'hsk') return getRequiredTierForHskLevel(examNumber);
  if (idx <= 20) return 'basic';
  if (idx <= 500) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForGame(gameId) {
  const clean = String(gameId || '').trim().toLowerCase();
  return GAME_REQUIRED_TIER[clean] || 'basic';
}

export function getRequiredTierForExerciseMode(modeId) {
  const clean = String(modeId || '').trim().toLowerCase();
  return EXERCISE_MODE_REQUIRED_TIER[clean] || 'advanced';
}

export function getRequiredTierForDifficulty(diffId) {
  const clean = String(diffId || 'chuan').trim().toLowerCase();
  return DIFFICULTY_REQUIRED_TIER[clean] || 'basic';
}

export function getRequiredTierForScenarioIndex(indexOneBased) {
  const n = Number(indexOneBased) || 1;
  if (n <= 100) return 'basic';
  if (n <= 500) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForVideoIndex(indexOneBased) {
  const n = Number(indexOneBased) || 1;
  if (n <= 15) return 'basic';
  if (n <= 50) return 'advanced';
  return 'vip_pro';
}

export function getRequiredTierForModule(tabId) {
  return MODULE_ROUTE_GATES[String(tabId || '')]?.requiredTier || 'basic';
}

export function hasTierAccess(userTier, requiredTier, isAdmin = false) {
  if (isAdmin) return true;
  const uRank = TIER_RANK[sanitizeTierId(userTier)] || 1;
  const rRank = TIER_RANK[sanitizeTierId(requiredTier)] || 1;
  return uRank >= rRank;
}

/**
 * Evaluate full-tab/module route access (locks paid modules cleanly until paid or Admin-opened)
 */
export function evaluateModuleRouteAccess(tabId, { userTier = 'basic', isAdmin = false, lockPaidTiers = true } = {}) {
  const cleanTab = String(tabId || '');
  // V132 Policy: English & Chinese Theory Encyclopedias are ALWAYS unlocked at subscription layer
  // (Stages 2, 3, 4 get 100% Full Theory; Stage 1 Kids 1T–Lớp 5 is governed by Parent/Admin age-safe policy inside the page!)
  if (cleanTab === 'english_theory' || cleanTab === 'chinese_theory') {
    return { allowed: true, requiredTier: 'basic', tierMeta: getTierMeta('basic'), gate: null, summaryText: 'Mở theo phân cấp độ tuổi & quyền Phụ huynh/Admin' };
  }
  const gate = MODULE_ROUTE_GATES[cleanTab];
  if (!gate || !lockPaidTiers) {
    return { allowed: true, requiredTier: 'basic', tierMeta: getTierMeta('basic'), gate: null, summaryText: 'Đã mở khóa' };
  }
  const tierMeta = getTierMeta(gate.requiredTier);
  const allowed = hasTierAccess(userTier, gate.requiredTier, isAdmin);
  return {
    allowed,
    requiredTier: gate.requiredTier,
    tierMeta,
    gate,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 "${gate.title}" thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền hoặc nhờ Admin mở khóa để học ngay.`
  };
}

export function evaluateGameAccess(gameId) {
  const requiredTier = getRequiredTierForGame(gameId);
  return {
    allowed: true,
    requiredTier,
    tierMeta: getTierMeta('basic'),
    summaryText: '🔓 Đã mở khóa toàn bộ 10/10 Siêu Game 3D miễn phí cho mọi học viên!'
  };
}

export function evaluateExerciseModeAccess(modeId, { userTier = 'basic', isAdmin = false } = {}) {
  const requiredTier = getRequiredTierForExerciseMode(modeId);
  const tierMeta = getTierMeta(requiredTier);
  const allowed = hasTierAccess(userTier, requiredTier, isAdmin);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Dạng bài tập này thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nâng cấp hoặc nhờ Admin mở khóa.`
  };
}

export function evaluateArenaStageAccess(stageNum, { userTier = 'basic', isAdmin = false } = {}) {
  const requiredTier = getRequiredTierForArenaStage(stageNum);
  const tierMeta = getTierMeta(requiredTier);
  const allowed = hasTierAccess(userTier, requiredTier, isAdmin);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Ải #${stageNum} thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền mở khóa để tiếp tục vượt ải.`
  };
}

export function evaluateExamSuiteAccess({
  suite = 'ielts',
  examIndex = 1,
  difficulty = 'chuan',
  hskLevel = null,
  userTier = 'basic',
  isAdmin = false
} = {}) {
  const idxTier = hskLevel ? getRequiredTierForHskLevel(hskLevel) : getRequiredTierForExamIndex(examIndex, suite);
  const diffTier = getRequiredTierForDifficulty(difficulty);
  const requiredTier = TIER_RANK[diffTier] > TIER_RANK[idxTier] ? diffTier : idxTier;
  const tierMeta = getTierMeta(requiredTier);
  const allowed = hasTierAccess(userTier, requiredTier, isAdmin);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Đề thi này thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền hoặc nhờ Admin mở khóa.`
  };
}

export function evaluateScenarioAccess(indexOneBased, { userTier = 'basic', isAdmin = false } = {}) {
  const requiredTier = getRequiredTierForScenarioIndex(indexOneBased);
  const tierMeta = getTierMeta(requiredTier);
  const allowed = hasTierAccess(userTier, requiredTier, isAdmin);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Tình huống #${indexOneBased} thuộc ${tierMeta.icon} Gói ${tierMeta.name}.`
  };
}

export function evaluateVideoAccess(indexOneBased, { userTier = 'basic', isAdmin = false } = {}) {
  const requiredTier = getRequiredTierForVideoIndex(indexOneBased);
  const tierMeta = getTierMeta(requiredTier);
  const allowed = hasTierAccess(userTier, requiredTier, isAdmin);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Bài giảng Video #${indexOneBased} thuộc ${tierMeta.icon} Gói ${tierMeta.name}.`
  };
}

export function evaluateCapabilityAccess(capabilityKey, { userTier = 'basic', isAdmin = false } = {}) {
  const meta = CAPABILITY_REQUIRED_TIER[String(capabilityKey || '')];
  if (!meta) return { allowed: true, requiredTier: 'basic', tierMeta: getTierMeta('basic'), summaryText: 'Đã mở khóa' };
  const tierMeta = getTierMeta(meta.tier);
  const allowed = hasTierAccess(userTier, meta.tier, isAdmin);
  return {
    allowed,
    requiredTier: meta.tier,
    tierMeta,
    summaryText: allowed
      ? 'Đã mở khóa'
      : `🔒 Tính năng "${meta.label}" chỉ mở ở ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền hoặc nhờ Admin mở khóa.`
  };
}

/**
 * Smart Upgrade Proration & Wallet Calculator:
 *  - If user upgrades from active Nâng Cao -> VIP Pro, credits prorated unused value cleanly.
 *  - Shows exact payable amount and whether Wallet balance covers instant 1-tap activation.
 */
export function computeUpgradePayableVnd({
  currentTier = 'basic',
  targetTier = 'advanced',
  stageId = 'stage_2_middle',
  expiresAt = null,
  walletBalance = 0,
  billingConfig = DEFAULT_BILLING_CONFIG
} = {}) {
  const cur = sanitizeTierId(currentTier);
  const target = sanitizeTierId(targetTier);
  const durations = billingConfig?.durationDays || DEFAULT_BILLING_CONFIG.durationDays;
  const fullPriceVnd = getStagePriceVnd(stageId, target, billingConfig);

  let prorationCreditVnd = 0;
  if (cur === 'advanced' && target === 'vip_pro' && expiresAt) {
    const remainingMs = Math.max(0, Date.parse(expiresAt) - Date.now());
    const totalDays = Math.max(1, Number(durations.advanced) || 90);
    const remainingRatio = Math.min(1, remainingMs / (totalDays * 86400000));
    const advPrice = getStagePriceVnd(stageId, 'advanced', billingConfig);
    prorationCreditVnd = Math.min(Math.round(advPrice * remainingRatio * 0.85), Math.round(fullPriceVnd * 0.45));
  }

  const netPriceVnd = Math.max(0, fullPriceVnd - prorationCreditVnd);
  const wallet = Math.max(0, Number(walletBalance) || 0);
  const canPayWithWallet = target !== 'basic' && netPriceVnd > 0 && wallet >= netPriceVnd;
  const shortfallVnd = Math.max(0, netPriceVnd - wallet);

  return {
    fullPriceVnd,
    prorationCreditVnd,
    netPriceVnd,
    walletBalance: wallet,
    canPayWithWallet,
    shortfallVnd
  };
}

/**
 * Dual-Gate Evaluator for English Courses (L1..L6 + Enrichment):
 *  - Level 1 (`L1`) is ALWAYS unlocked for everyone!
 *  - Levels L2..L6 require:
 *      (a) Tier Entitlement (`basic` <= L2, `advanced` <= L4, `vip_pro` <= L6)
 *      (b) Sequential Completion of previous level >= thresholdPct (default 80%) UNLESS explicitly unlocked by Admin or autoUnlocked!
 */
export function evaluateEnglishCourseAccess({
  trackId,
  userTier = 'basic',
  isAdmin = false,
  strictSequentialLock = true,
  thresholdPct = 80,
  unlockedLevels = { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false },
  trackMetrics = {}
}) {
  const id = String(trackId || 'L1').toUpperCase();
  const requiredTier = getRequiredTierForEnTrack(id);
  const tierMeta = getTierMeta(requiredTier);

  if (isAdmin || sanitizeTierId(userTier) === 'vip_pro') {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: isAdmin ? 'Quyền Siêu Admin (Mở toàn bộ)' : '👑 VIP Pro — Mở Full toàn bộ cấp độ ngay lập tức'
    };
  }

  if (EN_ENRICHMENT_TRACKS.has(id)) {
    if (!hasTierAccess(userTier, requiredTier, false)) {
      return {
        allowed: false,
        reason: 'need_tier',
        requiredTier,
        tierMeta,
        prevLevelId: 'L1',
        prevProgressPct: trackMetrics?.L1?.pct ?? 0,
        thresholdPct,
        summaryText: `🔒 Thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền hoặc nhờ Admin mở khóa ngay`
      };
    }
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: 'Đã mở khóa'
    };
  }

  const levelIdx = EN_LEVEL_ORDER.indexOf(id);
  if (levelIdx <= 0) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier: 'basic',
      tierMeta: getTierMeta('basic'),
      prevLevelId: null,
      prevProgressPct: 100,
      thresholdPct,
      summaryText: 'Cấp đầu tiên — Luôn mở sẵn'
    };
  }

  if (!hasTierAccess(userTier, requiredTier, false)) {
    return {
      allowed: false,
      reason: 'need_tier',
      requiredTier,
      tierMeta,
      prevLevelId: EN_LEVEL_ORDER[levelIdx - 1],
      prevProgressPct: trackMetrics?.[EN_LEVEL_ORDER[levelIdx - 1]]?.pct ?? 0,
      thresholdPct,
      summaryText: `🔒 Cần ${tierMeta.icon} Gói ${tierMeta.name} (nộp tiền / Admin duyệt) để mở khóa ${id}`
    };
  }

  const prevId = EN_LEVEL_ORDER[levelIdx - 1];
  const prevMetric = trackMetrics?.[prevId] || null;
  const prevPct = Math.round(Number(prevMetric?.pct || 0));
  const prevCompleted = Boolean(prevMetric?.isCompleted) || prevPct >= thresholdPct;
  const explicitlyUnlocked = Boolean(unlockedLevels?.[id]);

  if (!strictSequentialLock || explicitlyUnlocked || prevCompleted) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevLevelId: prevId,
      prevProgressPct: prevPct,
      thresholdPct,
      autoUnlockedNow: !explicitlyUnlocked && prevCompleted,
      summaryText: prevCompleted ? `Tự động mở khóa (đã đạt ${prevPct}% ${prevId})` : 'Đã mở khóa'
    };
  }

  return {
    allowed: false,
    reason: 'need_completion',
    requiredTier,
    tierMeta,
    prevLevelId: prevId,
    prevProgressPct: prevPct,
    thresholdPct,
    summaryText: `Hoàn thành ≥ ${thresholdPct}% cấp ${prevId} để tự mở khóa ${id} (hiện tại: ${prevPct}%)`
  };
}

/**
 * Dual-Gate Evaluator for Chinese HSK 1..7-9:
 *  - HSK 1 ALWAYS starts unlocked!
 *  - HSK 2..7-9 require tier entitlement + completion of previous HSK >= thresholdPct (default 75%).
 */
export function evaluateHskLevelAccess({
  hskLevel = 1,
  userTier = 'basic',
  isAdmin = false,
  strictSequentialLock = true,
  thresholdPct = 75,
  hskLevelsMap = {}
}) {
  const lv = Math.min(7, Math.max(1, Number(hskLevel) || 1));
  const requiredTier = getRequiredTierForHskLevel(lv);
  const tierMeta = getTierMeta(requiredTier);

  if (isAdmin || sanitizeTierId(userTier) === 'vip_pro' || lv <= 1) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevHskLevel: null,
      prevReadinessPct: 100,
      thresholdPct,
      summaryText: lv <= 1
        ? 'HSK 1 — Cấp đầu tiên luôn mở sẵn'
        : isAdmin
          ? 'Quyền Siêu Admin'
          : '👑 VIP Pro — Mở Full HSK 1–9 ngay lập tức'
    };
  }

  if (!hasTierAccess(userTier, requiredTier, false)) {
    return {
      allowed: false,
      reason: 'need_tier',
      requiredTier,
      tierMeta,
      prevHskLevel: lv - 1,
      prevReadinessPct: 0,
      thresholdPct,
      summaryText: `🔒 HSK ${lv === 7 ? '7–9' : lv} thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nộp tiền hoặc nhờ Admin mở khóa`
    };
  }

  const prevKey = `HSK${lv - 1}`;
  const prevObj = hskLevelsMap?.[prevKey] || null;
  const prevPct = Math.round(Number(prevObj?.readinessPct ?? prevObj?.vocabBestPct ?? 0));
  const prevDone = Boolean(prevObj?.isCompleted) || prevPct >= thresholdPct;

  if (!strictSequentialLock || prevDone) {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier,
      tierMeta,
      prevHskLevel: lv - 1,
      prevReadinessPct: prevPct,
      thresholdPct,
      summaryText: prevDone ? `Tự mở khóa sau khi hoàn thành HSK ${lv - 1} (${prevPct}%)` : 'Đã mở khóa'
    };
  }

  return {
    allowed: false,
    reason: 'need_completion',
    requiredTier,
    tierMeta,
    prevHskLevel: lv - 1,
    prevReadinessPct: prevPct,
    thresholdPct,
    summaryText: `Hoàn thành ≥ ${thresholdPct}% HSK ${lv - 1} để tự mở khóa HSK ${lv === 7 ? '7–9' : lv} (hiện tại: ${prevPct}%)`
  };
}

// ============================================================================
// CLIENT SUBSCRIPTION STATE CACHE & CLOUDFLARE SQLITE + LIVE WS SYNC
// ============================================================================

const subscribers = new Set();

function readLocalSubscription() {
  const def = {
    tier: 'basic',
    expiresAt: null,
    daysRemaining: null,
    walletBalance: 0,
    aiUsage: { used: 0, limit: 30, remaining: 30 },
    orders: [],
    billingConfig: { ...DEFAULT_BILLING_CONFIG },
    previewTierOverride: '',
    synced: false,
    updatedAt: 0
  };
  if (!hasWindow()) return def;
  try {
    const raw = window.localStorage?.getItem(SUBSCRIPTION_STATE_KEY);
    if (!raw) return def;
    const parsed = JSON.parse(raw);
    return {
      ...def,
      ...parsed,
      tier: sanitizeTierId(parsed?.tier),
      billingConfig: {
        ...DEFAULT_BILLING_CONFIG,
        ...(parsed?.billingConfig || {}),
        pricesVnd: {
          ...DEFAULT_BILLING_CONFIG.pricesVnd,
          ...(parsed?.billingConfig?.pricesVnd || {})
        },
        durationDays: {
          ...DEFAULT_BILLING_CONFIG.durationDays,
          ...(parsed?.billingConfig?.durationDays || {})
        }
      }
    };
  } catch {
    return def;
  }
}

let cachedState = readLocalSubscription();

function emitSubscriptionUpdate() {
  const snap = { ...cachedState };
  if (hasWindow()) {
    try {
      window.localStorage?.setItem(SUBSCRIPTION_STATE_KEY, JSON.stringify(snap));
      window.dispatchEvent(new CustomEvent(SUBSCRIPTION_EVENT, { detail: snap }));
    } catch {}
  }
  for (const cb of subscribers) {
    try {
      cb(snap);
    } catch {}
  }
}

export function getLocalSubscriptionState() {
  return { ...cachedState };
}

export function getEffectiveUserTier(currentUser = null) {
  if (currentUser?.role === 'admin') {
    return cachedState.previewTierOverride ? sanitizeTierId(cachedState.previewTierOverride) : 'vip_pro';
  }
  if (cachedState.synced) {
    return sanitizeTierId(cachedState.tier);
  }
  const fromUser = currentUser?.subscriptionTier ? sanitizeTierId(currentUser.subscriptionTier) : null;
  const fromCache = sanitizeTierId(cachedState.tier);
  if (fromUser && TIER_RANK[fromUser] > TIER_RANK[fromCache]) return fromUser;
  return fromCache;
}

export function isAdminUnrestricted(currentUser = null) {
  return Boolean(currentUser?.role === 'admin' && !cachedState.previewTierOverride);
}

/**
 * VIP Pro Master All-Access Mechanism (v135):
 * True when account owns the highest VIP Pro tier (paid/approved/admin-granted) OR is Admin unrestricted.
 * Unlocks 100% of ALL 4 Stages, ALL 32 Theory Domains, ALL Courses/Exams/Videos/Scenarios/Zoom/AI.
 */
export function hasVipFullSystemUnlock(currentUser = null) {
  if (isAdminUnrestricted(currentUser)) return true;
  return getEffectiveUserTier(currentUser) === 'vip_pro';
}

export function setAdminPreviewTier(tierOrEmpty = '') {
  cachedState = {
    ...cachedState,
    previewTierOverride: tierOrEmpty ? sanitizeTierId(tierOrEmpty) : ''
  };
  emitSubscriptionUpdate();
  return cachedState;
}

export function applyLiveSubscriptionPush(payload = {}) {
  const nextTier = sanitizeTierId(payload.tier || cachedState.tier);
  const nextExpires = payload.expiresAt !== undefined ? payload.expiresAt : cachedState.expiresAt;
  const daysRemaining = nextExpires
    ? Math.max(0, Math.ceil((Date.parse(nextExpires) - Date.now()) / 86400000))
    : null;
  cachedState = {
    ...cachedState,
    tier: nextTier,
    expiresAt: nextExpires,
    daysRemaining,
    walletBalance: payload.walletBalance !== undefined ? Number(payload.walletBalance) || 0 : cachedState.walletBalance,
    synced: true,
    updatedAt: Date.now()
  };
  emitSubscriptionUpdate();
  return cachedState;
}

export function subscribeSubscriptionState(callback) {
  if (typeof callback !== 'function') return () => {};
  subscribers.add(callback);
  callback({ ...cachedState });
  return () => subscribers.delete(callback);
}

export function openSubscriptionUpgradeModal(detail = {}) {
  if (!hasWindow()) return;
  window.dispatchEvent(new CustomEvent(OPEN_SUBSCRIPTION_MODAL_EVENT, { detail }));
}

export const EXCLUSIVE_TIER_COURSES = Object.freeze([
  // 1. 🌸 KHÓA CƠ BẢN (Mở sẵn từ Cấp 1)
  {
    id: 'basic_alphabet_foundations',
    requiredTier: 'basic',
    upgradeOnly: false,
    icon: '🔤',
    lang: 'Song Ngữ',
    title: 'Bảng Chữ Cái Anh (A–Z) & Trung (Pinyin · Chú Âm)',
    subtitle: '26 chữ cái Anh, 12 tổ hợp âm, 23 Thanh mẫu, 24 Vận mẫu, 37 Chú âm Đài Loan & 8 Nét cơ bản',
    duration: '12 buổi nền tảng',
    lessonsCount: 16,
    targetTab: 'phonetics',
    targetSubTab: 'alphabet',
    badge: 'Mở Sẵn · Miễn Phí'
  },
  {
    id: 'basic_starter_vocab',
    requiredTier: 'basic',
    upgradeOnly: false,
    icon: '🐣',
    lang: 'Anh – Trung',
    title: 'Khóa Khởi Động L1 & HSK 1 (Bắt Đầu Từ Cấp 1)',
    subtitle: '150 từ Anh Pre-A1, 150 từ HSK 1 kèm audio chậm, 20 đề mẫu & 100 tình huống đầu tiên',
    duration: '4 tuần cơ bản',
    lessonsCount: 20,
    targetTab: 'flashcards',
    badge: 'Mở Sẵn · Cấp 1'
  },

  // 2. 💎 KHÓA RIÊNG BIỆT GÓI NÂNG CAO (CHỈ MỞ KHI NÂNG CẤP NÂNG CAO / VIP PRO)
  {
    id: 'adv_grammar_mastery',
    requiredTier: 'advanced',
    upgradeOnly: true,
    icon: '📘',
    lang: 'Tiếng Anh',
    title: 'Khóa Riêng Ngữ Pháp Thực Chiến A1→B2',
    subtitle: '14 chuyên đề thì, mệnh đề, câu điều kiện, bị động & bẫy đề thi kèm chấm lỗi 6 tầng',
    duration: '6 tuần chuyên sâu',
    lessonsCount: 28,
    targetTab: 'english_theory',
    badge: 'Chỉ Gói Nâng Cao'
  },
  {
    id: 'adv_connected_speech',
    requiredTier: 'advanced',
    upgradeOnly: true,
    icon: '🔗',
    lang: 'Song Ngữ',
    title: 'Khóa Riêng Nối Âm · Nuốt Âm & Bỏ Từ (97 Mẫu)',
    subtitle: 'Bí kíp nghe hiểu người bản xứ nói nhanh: Flap T, Elision, Nối 啊, Hợp âm 甭/别 & Bỏ 的',
    duration: '4 tuần luyện tai',
    lessonsCount: 24,
    targetTab: 'phonetics',
    targetSubTab: 'connected',
    badge: 'Chỉ Gói Nâng Cao'
  },
  {
    id: 'adv_hsk35_writing',
    requiredTier: 'advanced',
    upgradeOnly: true,
    icon: '✍️',
    lang: 'Tiếng Trung',
    title: 'Khóa Riêng HSK 3–5 & Tập Viết 214 Bộ Thủ',
    subtitle: 'Luyện bút thuận Mễ Tự Cách 米, chiết tự 214 bộ thủ Khang Hy & ngữ pháp trung cấp HSK 3.0',
    duration: '8 tuần bài bản',
    lessonsCount: 36,
    targetTab: 'chinese_writing',
    badge: 'Chỉ Gói Nâng Cao'
  },
  {
    id: 'adv_exams_500_docx',
    requiredTier: 'advanced',
    upgradeOnly: true,
    icon: '🏛️',
    lang: 'Quốc Tế',
    title: 'Khóa Riêng 500 Đề IELTS · TOEIC · VSTEP + Word',
    subtitle: 'Mở khóa 500 đề/kỳ, 4 mức khó chuẩn thực chiến, Ải 61–180, Phòng 2–6 máy & Xuất file Word',
    duration: 'Luyện đề 90 ngày',
    lessonsCount: 500,
    targetTab: 'english_exams',
    badge: 'Chỉ Gói Nâng Cao'
  },

  // 3. 👑 KHÓA RIÊNG BIỆT GÓI VIP PRO (CHỈ MỞ KHI NÂNG CẤP VIP PRO)
  {
    id: 'vip_ielts_85_master',
    requiredTier: 'vip_pro',
    upgradeOnly: true,
    icon: '👑',
    lang: 'Tiếng Anh',
    title: 'Khóa VIP Lò Luyện IELTS 8.0–9.0 & Siêu Cấp Vũ Trụ',
    subtitle: 'Full 3.700+ đề thi quốc tế, cấp độ L5–L6 (C1–C2) & đủ 8 mức khó đến Siêu Cấp Vũ Trụ',
    duration: '12 tháng toàn quyền',
    lessonsCount: 1500,
    targetTab: 'english_exams',
    badge: 'Độc Quyền VIP Pro'
  },
  {
    id: 'vip_hsk79_csc',
    requiredTier: 'vip_pro',
    upgradeOnly: true,
    icon: '✈️',
    lang: 'Tiếng Trung',
    title: 'Khóa VIP HSK 7–9 CTI 3.0 & Học Bổng Du Học CSC',
    subtitle: 'Full 10.896 từ vựng, 100 bài giáo trình 3.0, luyện viết luận học bổng & phỏng vấn CSC',
    duration: '12 tháng toàn quyền',
    lessonsCount: 100,
    targetTab: 'chinese_dict',
    targetSubSection: 'study_abroad_prep',
    badge: 'Độc Quyền VIP Pro'
  },
  {
    id: 'vip_ai_video_translator',
    requiredTier: 'vip_pro',
    upgradeOnly: true,
    icon: '🎬',
    lang: 'Công Nghệ AI',
    title: 'Khóa VIP Dịch Video Whisper AI & Roleplay 2 Chiều',
    subtitle: 'Tự bóc băng, dịch phụ đề song ngữ YouTube/MP4, 1.000 tình huống & Gia sư AI không giới hạn',
    duration: 'Không giới hạn',
    lessonsCount: 100,
    targetTab: 'video_composer',
    badge: 'Độc Quyền VIP Pro'
  },
  {
    id: 'vip_zoom_arena_master',
    requiredTier: 'vip_pro',
    upgradeOnly: true,
    icon: '🎥',
    lang: 'Trực Tuyến',
    title: 'Khóa VIP Lớp Học Zoom Live & Full 300 Ải / 10 Game',
    subtitle: 'Học trực tiếp trên lớp Zoom Bảng trắng, mở khóa Cờ Tỉ Phú, Kho Báu, Brain Show & 300 Ải',
    duration: '12 tháng toàn quyền',
    lessonsCount: 300,
    targetTab: 'super_arena',
    badge: 'Độc Quyền VIP Pro'
  }
]);

export function evaluatePosterPageAccess(pageNumber = 1, { userTier = 'basic', isAdmin = false, lockPaidTiers = true } = {}) {
  const page = Math.max(1, Number(pageNumber) || 1);
  if (isAdmin || !lockPaidTiers) return { allowed: true, requiredTier: 'basic', tierMeta: getTierMeta('basic'), summaryText: '' };
  const requiredTier = page <= 3 ? 'basic' : page <= 10 ? 'advanced' : 'vip_pro';
  const allowed = hasTierAccess(userTier, requiredTier, false);
  const tierMeta = getTierMeta(requiredTier);
  return {
    allowed,
    requiredTier,
    tierMeta,
    summaryText: allowed
      ? ''
      : `🔒 Poster trang #${page} thuộc ${tierMeta.icon} Gói ${tierMeta.name} — Nâng cấp gói để mở trọn 18 Poster 3D!`
  };
}

export function evaluateMemoryLevelAccess() {
  return {
    allowed: true,
    requiredTier: 'basic',
    tierMeta: getTierMeta('basic'),
    summaryText: '🔓 Đã mở khóa toàn bộ 10 màn Lật Thẻ 3D!'
  };
}

export function evaluateExclusiveCourseAccess(courseOrId, { userTier = 'basic', isAdmin = false } = {}) {
  const course =
    typeof courseOrId === 'string'
      ? EXCLUSIVE_TIER_COURSES.find((c) => c.id === courseOrId)
      : courseOrId;
  if (!course) {
    return { allowed: false, reason: 'not_found', requiredTier: 'vip_pro', tierMeta: getTierMeta('vip_pro'), summaryText: 'Khóa học không tồn tại.' };
  }
  const tierMeta = getTierMeta(course.requiredTier);
  if (isAdmin || !course.upgradeOnly || course.requiredTier === 'basic') {
    return {
      allowed: true,
      reason: 'ok',
      requiredTier: course.requiredTier,
      tierMeta,
      course,
      summaryText: isAdmin ? 'Quyền Siêu Admin (Mở toàn bộ)' : 'Khóa học đã mở sẵn'
    };
  }
  const allowed = hasTierAccess(userTier, course.requiredTier, false);
  return {
    allowed,
    reason: allowed ? 'ok' : 'upgrade_only',
    requiredTier: course.requiredTier,
    tierMeta,
    course,
    summaryText: allowed
      ? `Đã mở khóa với ${tierMeta.icon} Gói ${tierMeta.name}`
      : `🔒 Khóa học riêng biệt — Chỉ nâng cấp lên ${tierMeta.icon} Gói ${tierMeta.name} (hoặc Admin mở) mới học được!`
  };
}

export function unwrapBillingPayload(rawBody) {
  if (!rawBody || typeof rawBody !== 'object') return {};
  if (rawBody.data && typeof rawBody.data === 'object' && !Array.isArray(rawBody.data)) {
    return { ...rawBody, ...rawBody.data };
  }
  return rawBody;
}

export async function fetchMySubscriptionFromServer() {
  try {
    const { data: rawBody } = await apiRequest('/api/v1/billing/me', { method: 'GET', retries: 1 });
    const payload = unwrapBillingPayload(rawBody);
    if (payload && typeof payload === 'object') {
      const expiresAt = payload.expiresAt || null;
      const daysRemaining = expiresAt
        ? Math.max(0, Math.ceil((Date.parse(expiresAt) - Date.now()) / 86400000))
        : null;
      cachedState = {
        ...cachedState,
        tier: sanitizeTierId(payload.tier || 'basic'),
        expiresAt,
        daysRemaining,
        walletBalance: Number(payload.walletBalance) || 0,
        isNewStudent: payload.isNewStudent !== undefined ? Boolean(payload.isNewStudent) : (Array.isArray(payload.orders) ? !payload.orders.some((o) => o.status === 'approved') : true),
        promoVouchers: Array.isArray(payload.promoVouchers) && payload.promoVouchers.length > 0
          ? payload.promoVouchers
          : [...DEFAULT_20_PROMO_VOUCHERS],
        aiUsage: payload.aiUsage || cachedState.aiUsage,
        orders: Array.isArray(payload.orders) ? payload.orders : [],
        billingConfig: {
          ...DEFAULT_BILLING_CONFIG,
          ...(payload.billingConfig || {}),
          pricesVnd: {
            ...DEFAULT_BILLING_CONFIG.pricesVnd,
            ...(payload.billingConfig?.pricesVnd || {})
          },
          stagePricesVnd: {
            ...DEFAULT_STAGE_PRICES_VND,
            ...(payload.billingConfig?.stagePricesVnd || {})
          },
          durationDays: {
            ...DEFAULT_BILLING_CONFIG.durationDays,
            ...(payload.billingConfig?.durationDays || {})
          }
        },
        synced: true,
        updatedAt: Date.now()
      };
      emitSubscriptionUpdate();
    }
    return { ok: true, state: cachedState, data: payload };
  } catch (err) {
    return { ok: false, error: err?.message || 'offline', state: cachedState };
  }
}

export async function createTopUpOrder({ targetTier, stageId = 'stage_2_middle', paymentMethod = 'vietqr', transferNote = '', promoCode = '' }) {
  const { data: rawBody } = await apiRequest('/api/v1/billing/orders', {
    method: 'POST',
    body: JSON.stringify({
      targetTier: sanitizeTierId(targetTier),
      stageId: STAGE_PRICING_MATRIX[stageId] ? stageId : 'stage_2_middle',
      paymentMethod,
      promoCode: String(promoCode || '').trim().toUpperCase(),
      transferNote: String(transferNote || '').trim().slice(0, 220)
    })
  });
  const payload = unwrapBillingPayload(rawBody);
  await fetchMySubscriptionFromServer();
  return payload;
}

export async function purchaseTierWithWallet(targetTier, promoCode = '', stageId = 'stage_2_middle') {
  const { data: rawBody } = await apiRequest('/api/v1/billing/purchase-wallet', {
    method: 'POST',
    body: JSON.stringify({
      targetTier: sanitizeTierId(targetTier),
      stageId: STAGE_PRICING_MATRIX[stageId] ? stageId : 'stage_2_middle',
      promoCode: String(promoCode || '').trim().toUpperCase()
    })
  });
  const payload = unwrapBillingPayload(rawBody);
  await fetchMySubscriptionFromServer();
  return payload;
}

export async function validatePromoCodeOnServer(code, targetTier = 'vip_pro') {
  const { data: rawBody } = await apiRequest('/api/v1/billing/promos/validate', {
    method: 'POST',
    body: JSON.stringify({
      code: String(code || '').trim().toUpperCase(),
      targetTier: sanitizeTierId(targetTier)
    })
  });
  return unwrapBillingPayload(rawBody);
}

export async function redeemActivationVoucher(code) {
  const { data: rawBody } = await apiRequest('/api/v1/billing/redeem', {
    method: 'POST',
    body: JSON.stringify({ code: String(code || '').trim().toUpperCase() })
  });
  const payload = unwrapBillingPayload(rawBody);
  await fetchMySubscriptionFromServer();
  return payload;
}

export async function notifyServerAutoUnlockLevel(levelId, masteryPct) {
  try {
    const { data: rawBody } = await apiRequest('/api/v1/progression/auto-unlock', {
      method: 'POST',
      body: JSON.stringify({ levelId: String(levelId || '').toUpperCase(), masteryPct: Number(masteryPct) || 0 })
    });
    return { ok: true, data: unwrapBillingPayload(rawBody) };
  } catch {
    return { ok: false };
  }
}
