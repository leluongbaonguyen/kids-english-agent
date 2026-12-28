/**
 * promoVouchers20.js — Official 20 Commercial Promotional Vouchers (20%–40% OFF)
 * Managed by Super Admin for Holidays, Tet & New Students across Kids Academy Pro.
 *
 * Categories:
 *  - `holiday`     : Ngày Lễ & Tết Việt Nam / Quốc Tế (Tết Nguyên Đán, 1/6, Trung Thu, 20/11, Noel, 30/4, 2/9, Black Friday...)
 *  - `new_student` : Ưu Đãi Chào Học Viên Mới (áp dụng cho học viên chưa từng kích hoạt gói trả phí)
 *  - `all`         : Chương Trình Khuyến Mãi Mùa Thi / Gia Đình / Sinh Nhật / Học Bổng
 */

export const PROMO_CATEGORIES = Object.freeze([
  { id: 'all', label: 'Tất cả 20 mã', icon: '🎁' },
  { id: 'holiday', label: 'Ngày Lễ & Tết', icon: '🧧' },
  { id: 'new_student', label: 'Học Viên Mới', icon: '🎒' },
  { id: 'campaign', label: 'Mùa Thi & Học Bổng', icon: '🏅' }
]);

export const DEFAULT_20_PROMO_VOUCHERS = Object.freeze([
  {
    code: 'TET2026',
    title: 'Lì Xì Tết Nguyên Đán — Giảm 40%',
    campaignName: 'Tết Nguyên Đán Đại Cát',
    category: 'holiday',
    discountPercent: 40,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🧧',
    description: 'Ưu đãi lớn nhất năm mừng Xuân Mới — giảm trực tiếp 40% gói Nâng Cao & VIP Pro.'
  },
  {
    code: 'NEWSTUDENT30',
    title: 'Chào Học Viên Mới — Giảm 30%',
    campaignName: 'Ưu Đãi Học Viên Mới',
    category: 'new_student',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 1000,
    active: true,
    badgeIcon: '🎒',
    description: 'Quà chào mừng đặc biệt dành riêng cho học viên mới nâng cấp lần đầu.'
  },
  {
    code: 'WELCOME25',
    title: 'Quà Nhập Học Song Ngữ — Giảm 25%',
    campaignName: 'Ưu Đãi Học Viên Mới',
    category: 'new_student',
    discountPercent: 25,
    applicableTiers: 'all',
    maxUses: 1000,
    active: true,
    badgeIcon: '🌸',
    description: 'Áp dụng tức thì cho tài khoản học viên mới đăng ký trong 30 ngày đầu.'
  },
  {
    code: 'FIRSTVIP35',
    title: 'Lần Đầu Lên VIP Pro — Giảm 35%',
    campaignName: 'Ưu Đãi Học Viên Mới VIP',
    category: 'new_student',
    discountPercent: 35,
    applicableTiers: 'vip_pro',
    maxUses: 500,
    active: true,
    badgeIcon: '👑',
    description: 'Giảm sâu 35% cho học viên mới kích hoạt trọn năm Gói VIP Pro.'
  },
  {
    code: 'THIEUNHI16',
    title: 'Quốc Tế Thiếu Nhi 1/6 — Giảm 35%',
    campaignName: 'Lễ Quốc Tế Thiếu Nhi 1/6',
    category: 'holiday',
    discountPercent: 35,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🎈',
    description: 'Quà tặng học tập ý nghĩa nhân ngày Quốc tế Thiếu nhi 1/6 cho mọi bạn nhỏ.'
  },
  {
    code: 'TRUNGTHU30',
    title: 'Tết Trung Thu Rước Đèn — Giảm 30%',
    campaignName: 'Tết Trung Thu Đoàn Viên',
    category: 'holiday',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🏮',
    description: 'Rước đèn phá cỗ cùng Bé Bông — ưu đãi 30% toàn bộ gói học.'
  },
  {
    code: 'TRIAN2011',
    title: 'Ngày Nhà Giáo Việt Nam 20/11 — Giảm 35%',
    campaignName: 'Tri Ân 20/11',
    category: 'holiday',
    discountPercent: 35,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '💐',
    description: 'Chương trình tri ân Thầy Cô 20/11 — tặng ngay 35% học phí.'
  },
  {
    code: 'PHUNU83',
    title: 'Quốc Tế Phụ Nữ 8/3 — Giảm 25%',
    campaignName: 'Lễ Quốc Tế Phụ Nữ 8/3',
    category: 'holiday',
    discountPercent: 25,
    applicableTiers: 'all',
    maxUses: 400,
    active: true,
    badgeIcon: '🌷',
    description: 'Mừng ngày 8/3 — ưu đãi 25% dành tặng Mẹ & Bé cùng học song ngữ.'
  },
  {
    code: 'PHUNU2010',
    title: 'Phụ Nữ Việt Nam 20/10 — Giảm 25%',
    campaignName: 'Ngày Phụ Nữ VN 20/10',
    category: 'holiday',
    discountPercent: 25,
    applicableTiers: 'all',
    maxUses: 400,
    active: true,
    badgeIcon: '🌺',
    description: 'Quà tặng tri ân Phụ nữ Việt Nam 20/10 — giảm 25% gói Nâng Cao & VIP Pro.'
  },
  {
    code: 'NOEL30',
    title: 'Giáng Sinh An Lành — Giảm 30%',
    campaignName: 'Lễ Giáng Sinh Noel',
    category: 'holiday',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🎄',
    description: 'Ông già Noel tặng mã giảm 30% mở khóa 4.400+ đề & 10.896 từ vựng.'
  },
  {
    code: 'BLACKFRIDAY40',
    title: 'Siêu Sale Black Friday — Giảm 40%',
    campaignName: 'Siêu Hội Black Friday',
    category: 'holiday',
    discountPercent: 40,
    applicableTiers: 'all',
    maxUses: 300,
    active: true,
    badgeIcon: '⚡',
    description: 'Mức giảm kịch trần 40% nhân sự kiện Black Friday toàn cầu.'
  },
  {
    code: 'GIAIPHONG304',
    title: 'Đại Lễ 30/4 – 1/5 — Giảm 30%',
    campaignName: 'Kỳ Nghỉ Lễ 30/4 – 1/5',
    category: 'holiday',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🇻🇳',
    description: 'Chào mừng Đại lễ 30/4 & Quốc tế Lao động 1/5 — giảm 30% gói học.'
  },
  {
    code: 'QUOCKHANH29',
    title: 'Mừng Quốc Khánh 2/9 — Giảm 35%',
    campaignName: 'Quốc Khánh 2/9',
    category: 'holiday',
    discountPercent: 35,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '🎆',
    description: 'Mừng Tết Độc Lập 2/9 — ưu đãi đặc biệt 35% toàn Học Viện.'
  },
  {
    code: 'KHAIGIANG25',
    title: 'Mùa Tựu Trường Khai Giảng — Giảm 25%',
    campaignName: 'Back To School Khai Giảng',
    category: 'holiday',
    discountPercent: 25,
    applicableTiers: 'all',
    maxUses: 600,
    active: true,
    badgeIcon: '📚',
    description: 'Khởi đầu năm học mới bứt phá điểm 10 Anh – Trung cùng ưu đãi 25%.'
  },
  {
    code: 'HERUCRO25',
    title: 'Hè Rực Rỡ Bứt Phá — Giảm 25%',
    campaignName: 'Trại Hè Song Ngữ',
    category: 'holiday',
    discountPercent: 25,
    applicableTiers: 'all',
    maxUses: 600,
    active: true,
    badgeIcon: '☀️',
    description: 'Tận dụng 3 tháng hè làm chủ tiếng Anh 3D & HSK 3.0 với ưu đãi 25%.'
  },
  {
    code: 'HSKPRO20',
    title: 'Mùa Thi HSK 3.0 — Giảm 20%',
    campaignName: 'Luyện Thi HSK 1–9',
    category: 'campaign',
    discountPercent: 20,
    applicableTiers: 'all',
    maxUses: 800,
    active: true,
    badgeIcon: '🀄',
    description: 'Tiếp sức sĩ tử chinh phục chứng chỉ HSK 1–9 CTI 3.0 mới nhất.'
  },
  {
    code: 'IELTSPRO20',
    title: 'Chinh Phục IELTS · TOEIC · VSTEP — Giảm 20%',
    campaignName: 'Mùa Thi Chứng Chỉ Anh Ngữ',
    category: 'campaign',
    discountPercent: 20,
    applicableTiers: 'all',
    maxUses: 800,
    active: true,
    badgeIcon: '🏆',
    description: 'Ưu đãi 20% dành cho học viên luyện 2.000 đề IELTS, TOEIC, VSTEP & Cambridge.'
  },
  {
    code: 'GIAIDINH30',
    title: 'Ưu Đãi Gia Đình Anh Em Cùng Học — Giảm 30%',
    campaignName: 'Gói Gia Đình Đồng Hành',
    category: 'campaign',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 500,
    active: true,
    badgeIcon: '👨‍👩‍👧',
    description: 'Giảm 30% khi phụ huynh đăng ký cho từ 2 bé hoặc gia đình học chung.'
  },
  {
    code: 'SINHNHAT35',
    title: 'Quà Sinh Nhật Học Viên — Giảm 35%',
    campaignName: 'Chúc Mừng Sinh Nhật Bé',
    category: 'campaign',
    discountPercent: 35,
    applicableTiers: 'all',
    maxUses: 400,
    active: true,
    badgeIcon: '🎂',
    description: 'Món quà tri thức giảm 35% mừng tháng sinh nhật học viên.'
  },
  {
    code: 'HOCGIOI40',
    title: 'Học Bổng Học Sinh Giỏi — Giảm 40%',
    campaignName: 'Học Bổng Tài Năng Trẻ',
    category: 'campaign',
    discountPercent: 40,
    applicableTiers: 'vip_pro',
    maxUses: 300,
    active: true,
    badgeIcon: '🏅',
    description: 'Học bổng giảm 40% Gói VIP Pro cho học sinh giỏi, đạt chuỗi học xuất sắc.'
  }
]);

export function clampPromoDiscountPercent(raw) {
  const n = Math.round(Number(raw) || 20);
  return Math.max(20, Math.min(40, n));
}

export function evaluatePromoVoucherEligibility(promo, { targetTier = 'vip_pro', isNewStudent = false } = {}) {
  if (!promo || typeof promo !== 'object') {
    return { valid: false, reason: 'Mã ưu đãi không tồn tại.' };
  }
  if (!promo.active) {
    return { valid: false, reason: `Mã ${promo.code} hiện đang tạm đóng bởi Quản trị viên.` };
  }
  const maxUses = Math.max(1, Number(promo.maxUses) || 1);
  const usedCount = Math.max(0, Number(promo.usedCount) || 0);
  if (usedCount >= maxUses) {
    return { valid: false, reason: `Mã ${promo.code} đã hết lượt sử dụng (${usedCount}/${maxUses}).` };
  }
  if (promo.expiresAt && Date.parse(promo.expiresAt) < Date.now()) {
    return { valid: false, reason: `Mã ${promo.code} đã hết hạn chương trình.` };
  }
  if (promo.category === 'new_student' && !isNewStudent) {
    return { valid: false, reason: `Mã ${promo.code} chỉ áp dụng cho Học Viên Mới (chưa nâng cấp gói trước đó).` };
  }
  const appTier = String(promo.applicableTiers || 'all').toLowerCase();
  if (appTier !== 'all' && appTier !== String(targetTier || '').toLowerCase()) {
    const label = appTier === 'vip_pro' ? 'VIP Pro' : 'Nâng Cao';
    return { valid: false, reason: `Mã ${promo.code} chỉ áp dụng riêng cho Gói ${label}.` };
  }
  return { valid: true, reason: '' };
}

export function computePromoDiscount(basePriceVnd, promo, { targetTier = 'vip_pro', isNewStudent = false } = {}) {
  const base = Math.max(0, Math.round(Number(basePriceVnd) || 0));
  if (!promo || base <= 0) {
    return {
      applied: false,
      code: '',
      discountPercent: 0,
      discountVnd: 0,
      finalPriceVnd: base,
      reason: ''
    };
  }
  const check = evaluatePromoVoucherEligibility(promo, { targetTier, isNewStudent });
  if (!check.valid) {
    return {
      applied: false,
      code: promo.code || '',
      discountPercent: 0,
      discountVnd: 0,
      finalPriceVnd: base,
      reason: check.reason
    };
  }
  const pct = clampPromoDiscountPercent(promo.discountPercent);
  const discountVnd = Math.round((base * pct) / 100);
  const finalPriceVnd = Math.max(0, base - discountVnd);
  return {
    applied: true,
    code: promo.code,
    title: promo.title || promo.code,
    category: promo.category || 'holiday',
    discountPercent: pct,
    discountVnd,
    finalPriceVnd,
    reason: ''
  };
}
