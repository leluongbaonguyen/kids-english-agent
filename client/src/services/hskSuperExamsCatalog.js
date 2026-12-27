/**
 * hskSuperExamsCatalog.js — +1,200 Super-Detailed Official CTI HSK 3.0 Exams Catalog
 *
 * Adds EXACT 100 UNIQUE SUPER EXAMS FOR EVERY SINGLE HSK TIER & EVERY SINGLE EXAM SECTION:
 *  1. 7 HSK Tiers (HSK 1, 2, 3, 4, 5, 6, 7–9) × 100 Super Exams = 700 Level Super Exams (100Q each)
 *  2. 5 HSK Exam Sections (Listening · Reading · Writing · Translation · Speaking HSKK) × 100 Super Exams = 500 Section Super Exams (100Q each)
 *
 * Total: 1,200 unique zero-duplicate Super HSK Exams (120,000 unique exam slots!),
 * lazy-synthesized on demand with zero boot footprint.
 */

import { getTierBlueprint, SKILL_META } from '../constants/hskCbtBlueprints.js';
import { expandHskExamTo100, HSK_TARGET_QUESTIONS } from './hsk100QuestionComposer.js';

export const HSK_SUPER_PER_BUCKET = 100;

export const HSK_SUPER_SECTIONS = [
  {
    id: 'listening',
    code: 'PHẦN I · 听力',
    name: '100 Siêu Đề Chuyên Nghe Hội Thoại',
    shortLabel: '听力 Nghe (100 Siêu Đề)',
    defaultLevel: 3,
    durationMin: 35,
    summary: '100 đề × 100 câu hội thoại Nam–Nữ Bắc Kinh thực chiến (2–4 lượt thoại, ảnh DSLR, bẫy thời gian & chuyển ý).'
  },
  {
    id: 'reading',
    code: 'PHẦN II · 阅读',
    name: '100 Siêu Đề Chuyên Đọc Hiểu & Đối Thoại',
    shortLabel: '阅读 Đọc (100 Siêu Đề)',
    defaultLevel: 4,
    durationMin: 45,
    summary: '100 đề × 100 câu hoàn thành hội thoại, đọc hiểu ngữ cảnh, ngữ pháp cặp đôi và tìm câu bệnh lý 语病 CTI 3.0.'
  },
  {
    id: 'writing',
    code: 'PHẦN III · 书写',
    name: '100 Siêu Đề Chuyên Viết & Xếp Câu',
    shortLabel: '书写 Viết (100 Siêu Đề)',
    defaultLevel: 4,
    durationMin: 40,
    summary: '100 đề × 100 câu sắp xếp từ 连词成句, gõ chữ Hán từ Pinyin trong hội thoại và luyện bố cục chuẩn CTI.'
  },
  {
    id: 'translation',
    code: 'PHẦN IV · 翻译',
    name: '100 Siêu Đề Chuyên Dịch Việt↔Trung (HSK 7–9)',
    shortLabel: '翻译 Dịch (100 Siêu Đề)',
    defaultLevel: 7,
    durationMin: 45,
    summary: '100 đề × 100 câu biên dịch học thuật, báo chí, thương mại & văn hóa chuẩn HSK 7–9 Cao Đẳng.'
  },
  {
    id: 'speaking',
    code: 'PHẦN V · 口语',
    name: '100 Siêu Đề Chuyên Khẩu Ngữ HSKK',
    shortLabel: '口语 Nói (100 Siêu Đề)',
    defaultLevel: 4,
    durationMin: 25,
    summary: '100 đề × 100 câu phản xạ hội thoại & trình bày chủ đề HSKK Sơ–Trung–Cao tích hợp AI Whisper 5 trục.'
  }
];

const HSK_25_THEMES = [
  { id: 'greet', zh: '礼仪寒暄', vi: 'Chào Hỏi & Giao Tiếp Lịch Sự' },
  { id: 'family', zh: '家庭亲情', vi: 'Gia Đình & Người Thân' },
  { id: 'campus', zh: '校园学习', vi: 'Trường Học & Giảng Đường' },
  { id: 'cafe', zh: '茶饮美食', vi: 'Ẩm Thực, Trà Sữa & Quán Ăn' },
  { id: 'market', zh: '集市购物', vi: 'Chợ Hoa Quả & Mua Sắm' },
  { id: 'rail', zh: '高铁出行', vi: 'Tàu Cao Tốc & Giao Thông Đô Thị' },
  { id: 'flight', zh: '航空旅行', vi: 'Sân Bay, Hộ Chiếu & Du Lịch' },
  { id: 'clinic', zh: '医疗健康', vi: 'Bệnh Viện, Khám Bệnh & Dưỡng Sinh' },
  { id: 'weather', zh: '四季天气', vi: 'Thời Tiết, Mùa Màng & Môi Trường' },
  { id: 'library', zh: '图书研读', vi: 'Thư Viện, Tra Cứu & Tự Học' },
  { id: 'office', zh: '职场办公', vi: 'Công Sở, Họp Hành & Báo Cáo' },
  { id: 'logistics', zh: '仓储物流', vi: 'Kho Vận, Thương Mại & Giao Nhận' },
  { id: 'hiking', zh: '登山运动', vi: 'Leo Núi, Thể Thao & Rèn Luyện' },
  { id: 'fashion', zh: '服饰百货', vi: 'Cửa Hàng Thời Trang & Ưu Đãi' },
  { id: 'housing', zh: '租房安居', vi: 'Thuê Nhà, Ký Túc Xá & Hàng Xóm' },
  { id: 'career', zh: '求职面试', vi: 'Tuyển Dụng, Phỏng Vấn & Sự Nghiệp' },
  { id: 'culture', zh: '古越中华', vi: 'Văn Hóa Cổ Việt & Giao Lưu Đông Á' },
  { id: 'digital', zh: '数字科技', vi: 'Công Nghệ Số, AI & Đời Sống Thông Minh' },
  { id: 'finance', zh: '金融理财', vi: 'Ngân Hàng, Thanh Toán & Tài Chính' },
  { id: 'media', zh: '新闻传媒', vi: 'Báo Chí, Phóng Sự & Truyền Thông' },
  { id: 'green', zh: '低碳环保', vi: 'Năng Lượng Xanh & Đô Thị Bền Vững' },
  { id: 'arts', zh: '书画非遗', vi: 'Thư Pháp, Nghệ Thuật & Di Sản' },
  { id: 'studyabroad', zh: '留学北京', vi: 'Du Học Trung Quốc & Học Bổng CSC' },
  { id: 'society', zh: '社会观察', vi: 'Nhịp Sống Xã Hội & Cân Bằng' },
  { id: 'science', zh: '前沿科研', vi: 'Khoa Học, Nghiên Cứu & Đổi Mới' }
];

const SERIES_4 = [
  { code: 'A', label: 'Bộ Chuẩn Bắc Kinh CTI 3.0' },
  { code: 'B', label: 'Bộ Đối Thoại Thực Chiến Chuyên Sâu' },
  { code: 'C', label: 'Bộ Bứt Phá Tốc Độ Phòng Thi Máy' },
  { code: 'D', label: 'Bộ Tinh Hoa Chống Bẫy Điểm Tuyệt Đối' }
];

const LEVEL_CACHE = new Map();
const SECTION_CACHE = new Map();

export function getHskLevelSuperCatalog(level = 1) {
  const lv = Math.min(7, Math.max(1, Number(level) || 1));
  if (LEVEL_CACHE.has(lv)) return LEVEL_CACHE.get(lv);

  const bp = getTierBlueprint(lv);
  const list = [];
  for (let i = 0; i < HSK_SUPER_PER_BUCKET; i += 1) {
    const num = i + 1;
    const pad = String(num).padStart(3, '0');
    const theme = HSK_25_THEMES[i % HSK_25_THEMES.length];
    const ser = SERIES_4[Math.floor(i / HSK_25_THEMES.length) % SERIES_4.length];
    list.push({
      id: `hsk-super-lv${lv}-${pad}`,
      kind: 'level_super',
      level: lv,
      examNumber: num,
      codeLabel: `${bp.code} · S#${pad}`,
      title: `Siêu Đề ${bp.code} #${pad}: ${theme.vi} (${theme.zh})`,
      subtitle: `${ser.label} · 100 câu hội thoại chuẩn CTI 3.0 · ${bp.officialDurationMin} phút`,
      themeZh: theme.zh,
      themeVi: theme.vi,
      seriesCode: ser.code,
      durationMinutes: bp.officialDurationMin,
      maxScore: bp.maxScore,
      passScore: bp.passScore,
      totalQuestions: HSK_TARGET_QUESTIONS,
      skills: bp.skills,
      focusSkill: null
    });
  }
  LEVEL_CACHE.set(lv, list);
  return list;
}

export function getHskSectionSuperCatalog(sectionId = 'listening', levelOverride = null) {
  const sec = HSK_SUPER_SECTIONS.find((s) => s.id === sectionId) || HSK_SUPER_SECTIONS[0];
  const lv = levelOverride ? Math.min(7, Math.max(1, Number(levelOverride))) : sec.defaultLevel;
  const cacheKey = `${sec.id}:${lv}`;
  if (SECTION_CACHE.has(cacheKey)) return SECTION_CACHE.get(cacheKey);

  const bp = getTierBlueprint(lv);
  const list = [];
  for (let i = 0; i < HSK_SUPER_PER_BUCKET; i += 1) {
    const num = i + 1;
    const pad = String(num).padStart(3, '0');
    const theme = HSK_25_THEMES[i % HSK_25_THEMES.length];
    const ser = SERIES_4[Math.floor(i / HSK_25_THEMES.length) % SERIES_4.length];
    const skMeta = SKILL_META[sec.id] || SKILL_META.listening;
    list.push({
      id: `hsk-sec-${sec.id}-lv${lv}-${pad}`,
      kind: 'section_super',
      level: lv,
      examNumber: num,
      focusSkill: sec.id,
      codeLabel: `${sec.code} #${pad}`,
      title: `Siêu Đề ${skMeta.label} #${pad}: ${theme.vi} (${theme.zh})`,
      subtitle: `${ser.label} · 100 câu chuyên sâu ${skMeta.zh} (${bp.code}) · ${sec.durationMin} phút`,
      themeZh: theme.zh,
      themeVi: theme.vi,
      seriesCode: ser.code,
      durationMinutes: sec.durationMin,
      maxScore: 100,
      passScore: 60,
      totalQuestions: HSK_TARGET_QUESTIONS,
      skills: [sec.id]
    });
  }
  SECTION_CACHE.set(cacheKey, list);
  return list;
}

export function getHskSuperCatalogTotals() {
  return {
    perBucket: HSK_SUPER_PER_BUCKET,
    levelTiers: 7,
    levelSuperTotal: 7 * HSK_SUPER_PER_BUCKET,
    sectionCount: HSK_SUPER_SECTIONS.length,
    sectionSuperTotal: HSK_SUPER_SECTIONS.length * HSK_SUPER_PER_BUCKET,
    grandTotalSuper: (7 + HSK_SUPER_SECTIONS.length) * HSK_SUPER_PER_BUCKET
  };
}

export async function buildHskSuperExam(meta, options = {}) {
  const base = {
    id: meta.id,
    examNumber: meta.examNumber,
    level: meta.level || 3,
    title: meta.title,
    subtitle: meta.subtitle,
    durationMinutes: meta.durationMinutes,
    maxScore: meta.maxScore || 200,
    passScore: meta.passScore || 120,
    isSuperExam: true,
    focusSkill: meta.focusSkill || null,
    questions: []
  };
  return expandHskExamTo100(base, { ...options, focusSkill: meta.focusSkill || null });
}
