/**
 * englishExamsBlueprint.js — Official Specifications, Scoring Engines & 1,500-Exam Catalog
 * for IELTS (500), TOEIC · Topic ETS (500), and VSTEP MOET B1–C1 (500).
 *
 * Strictly aligned with latest international exam frameworks:
 *  - IELTS (Cambridge / British Council / IDP): 4 skills, 0.0–9.0 half-band scale + Overall Band rounding
 *  - TOEIC L&R (ETS 7-Part, Topic-Organized): 200-Q blueprint, 10–990 scaled score (L 5–495 + R 5–495)
 *  - VSTEP.3-5 (Vietnam MOET): 4 skills, 0.0–10.0 rounded to 0.5 -> B1 (4.0–5.5), B2 (6.0–8.0), C1 (8.5–10.0)
 */

export const ENGLISH_CBT_HISTORY_KEY = 'kids_english_cbt_history_v1';
export const ENGLISH_WRONG_BOOK_KEY = 'kids_english_wrong_book_v1';
export const ENGLISH_CBT_EVENT = 'kids-english-cbt-updated';

export const EXAMS_PER_TRACK = 500;

export const ENGLISH_TRACK_META = {
  ielts: {
    id: 'ielts',
    code: 'IELTS',
    name: 'IELTS Quốc Tế (Academic & General)',
    shortName: 'IELTS · 500 Đề',
    authority: 'Cambridge · British Council · IDP',
    totalExams: EXAMS_PER_TRACK,
    scaleLabel: 'Band 0.0 – 9.0',
    officialDurationMin: 165,
    simDurationMin: 165,
    sectionDurationsMin: { listening: 30, reading: 60, writing: 60, speaking: 15 },
    secPerQuestionTarget: 90,
    strictAudioPlays: 1,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    emoji: '🏆',
    accent: 'from-rose-500 via-pink-500 to-amber-500',
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    summary: 'Mỗi đề gồm ĐÚNG 100 CÂU KHÁC NHAU (0 trùng lặp) đủ 4 kỹ năng: 30 câu Listening đa giọng UK/US/AU, Reading TFNG/Headings/Summary + Academic Lexis C1–C2, Writing (Task 1 Biểu đồ/Thư + Task 2 Essay) & Speaking (Cue Card + AI Whisper 5 trục).'
  },
  toeic: {
    id: 'toeic',
    code: 'TOEIC · TOPIC',
    name: 'TOEIC ETS 7-Part & 25 Chủ Đề (Topic)',
    shortName: 'TOEIC / Topic · 500 Đề',
    authority: 'ETS International · 25 Real-World Topics',
    totalExams: EXAMS_PER_TRACK,
    scaleLabel: '10 – 990 Điểm',
    officialDurationMin: 120,
    simDurationMin: 120,
    sectionDurationsMin: { listening: 45, reading: 75 },
    secPerQuestionTarget: 70,
    strictAudioPlays: 1,
    skills: ['listening', 'reading'],
    emoji: '💼',
    accent: 'from-cyan-500 via-sky-500 to-indigo-500',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    summary: 'Mỗi đề gồm ĐÚNG 100 CÂU KHÁC NHAU (45 Listening Part 1–4 ảnh DSLR thực tế + 55 Reading Part 5–7 Email/Memo/Ngữ pháp ETS 900+) phân nhóm chặt chẽ theo 25 Topic thực chiến.'
  },
  vstep: {
    id: 'vstep',
    code: 'VSTEP B1–C1',
    name: 'VSTEP Chuẩn Bộ GD&ĐT (Bậc 3–5)',
    shortName: 'VSTEP · 500 Đề',
    authority: 'Bộ GD&ĐT Việt Nam (MOET · VSTEP.3-5)',
    totalExams: EXAMS_PER_TRACK,
    scaleLabel: '0.0 – 10.0 (B1/B2/C1)',
    officialDurationMin: 172,
    simDurationMin: 172,
    sectionDurationsMin: { listening: 40, reading: 60, writing: 60, speaking: 12 },
    secPerQuestionTarget: 95,
    strictAudioPlays: 1,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    emoji: '🇻🇳',
    accent: 'from-emerald-500 via-teal-500 to-cyan-500',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    summary: 'Mỗi đề gồm ĐÚNG 100 CÂU KHÁC NHAU chuẩn 3 bậc B1 (4.0–5.5) · B2 (6.0–8.0) · C1 (8.5–10.0): 35 câu Nghe, Đọc hiểu & Ngữ pháp B2–C1, Viết Thư + Luận MOET, Nói 3 phần kèm Sơ đồ tư duy Mind-Map & AI Whisper 5 trục.'
  },
  cambridge: {
    id: 'cambridge',
    code: 'CAMBRIDGE · HSG',
    name: 'Cambridge YLE · KET · PET · FCE & Học Sinh Giỏi (500 Đề Mới)',
    shortName: 'Cambridge & HSG · 500 Đề',
    authority: 'Cambridge English · Đề Học Sinh Giỏi & Chuyên Anh THPT',
    totalExams: EXAMS_PER_TRACK,
    scaleLabel: '80 – 200 (A1 → C1)',
    officialDurationMin: 120,
    simDurationMin: 120,
    sectionDurationsMin: { listening: 30, reading: 45, writing: 30, speaking: 15 },
    secPerQuestionTarget: 75,
    strictAudioPlays: 2,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    emoji: '🎓',
    accent: 'from-fuchsia-500 via-pink-500 to-violet-500',
    badge: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    summary: '500 BỘ ĐỀ MỚI NHẤT chuẩn Cambridge Starters · Movers · Flyers · KET (A2) · PET (B1) · FCE (B2) & Tuyển chọn Học Sinh Giỏi / Chuyên Anh THPT — mỗi đề 100 câu độc nhất, đủ 4 kỹ năng & thang điểm Cambridge 80–200.'
  }
};

export const ENGLISH_SKILL_META = {
  listening: { label: 'Listening (Nghe)', icon: '🎧', color: 'text-sky-300', bg: 'bg-sky-500/20 border-sky-400/40', bar: 'from-sky-400 to-cyan-400' },
  reading: { label: 'Reading (Đọc)', icon: '📖', color: 'text-emerald-300', bg: 'bg-emerald-500/20 border-emerald-400/40', bar: 'from-emerald-400 to-teal-400' },
  writing: { label: 'Writing (Viết)', icon: '✍️', color: 'text-amber-300', bg: 'bg-amber-500/20 border-amber-400/40', bar: 'from-amber-400 to-orange-400' },
  speaking: { label: 'Speaking (Nói)', icon: '🎙️', color: 'text-rose-300', bg: 'bg-rose-500/20 border-rose-400/40', bar: 'from-rose-400 to-pink-400' }
};

export const ENGLISH_TOPICS_25 = [
  { id: 'env', name: 'Environment & Climate', vi: 'Môi Trường & Khí Hậu', icon: '🌿', accent: 'UK' },
  { id: 'tech', name: 'AI & Digital Innovation', vi: 'AI & Đổi Mới Số', icon: '🤖', accent: 'US' },
  { id: 'edu', name: 'Higher Education & Study', vi: 'Giáo Dục & Đại Học', icon: '🎓', accent: 'UK' },
  { id: 'biz', name: 'Global Business & Strategy', vi: 'Kinh Doanh & Chiến Lược', icon: '💼', accent: 'US' },
  { id: 'health', name: 'Healthcare & Well-being', vi: 'Y Tế & Sức Khỏe', icon: '🩺', accent: 'AU' },
  { id: 'urban', name: 'Smart Cities & Transport', vi: 'Đô Thị & Giao Thông', icon: '🚄', accent: 'UK' },
  { id: 'finance', name: 'Banking & Personal Finance', vi: 'Tài Chính & Ngân Hàng', icon: '💳', accent: 'US' },
  { id: 'travel', name: 'Aviation, Tourism & Culture', vi: 'Hàng Không & Du Lịch', icon: '✈️', accent: 'AU' },
  { id: 'hr', name: 'Workplace, HR & Careers', vi: 'Nhân Sự & Sự Nghiệp', icon: '🤝', accent: 'US' },
  { id: 'energy', name: 'Renewable Energy & Green Tech', vi: 'Năng Lượng Tái Tạo', icon: '⚡', accent: 'UK' },
  { id: 'media', name: 'Digital Media & Journalism', vi: 'Truyền Thông & Báo Chí', icon: '📡', accent: 'UK' },
  { id: 'science', name: 'Science, Space & Research', vi: 'Khoa Học & Không Gian', icon: '🔭', accent: 'US' },
  { id: 'psych', name: 'Psychology & Learning Habits', vi: 'Tâm Lý & Thói Quen Học', icon: '🧠', accent: 'UK' },
  { id: 'logistics', name: 'Supply Chain & E-Commerce', vi: 'Chuỗi Cung Ứng & TMĐT', icon: '📦', accent: 'US' },
  { id: 'food', name: 'Nutrition, Culinary & Agriculture', vi: 'Ẩm Thực & Nông Nghiệp', icon: '🥗', accent: 'AU' },
  { id: 'law', name: 'Cybersecurity, Law & Ethics', vi: 'An Ninh Mạng & Đạo Đức', icon: '⚖️', accent: 'UK' },
  { id: 'sport', name: 'Sports, Fitness & Recreation', vi: 'Thể Thao & Lối Sống', icon: '🏅', accent: 'AU' },
  { id: 'arch', name: 'Architecture & Sustainable Housing', vi: 'Kiến Trúc & Nhà Ở Xanh', icon: '🏛️', accent: 'UK' },
  { id: 'hotel', name: 'Hospitality & Customer Experience', vi: 'Khách Sạn & Dịch Vụ KH', icon: '🏨', accent: 'US' },
  { id: 'mkt', name: 'Marketing, Branding & Retail', vi: 'Marketing & Bán Lẻ', icon: '📈', accent: 'US' },
  { id: 'art', name: 'Arts, Museums & Cultural Heritage', vi: 'Nghệ Thuật & Di Sản', icon: '🎨', accent: 'UK' },
  { id: 'comm', name: 'Community, Youth & Volunteering', vi: 'Cộng Đồng & Tình Nguyện', icon: '🌍', accent: 'AU' },
  { id: 'telecom', name: 'Remote Work & Cloud Systems', vi: 'Làm Việc Từ Xa & Cloud', icon: '☁️', accent: 'US' },
  { id: 'ocean', name: 'Marine Biology & Conservation', vi: 'Sinh Học Biển & Bảo Tồn', icon: '🐋', accent: 'AU' },
  { id: 'lang', name: 'Bilingualism & Global Literacy', vi: 'Song Ngữ & Ngôn Ngữ Học', icon: '📚', accent: 'UK' }
];

const IELTS_CONTEXTS = [
  'Cambridge Academic Series',
  'Oxford University Press Focus',
  'British Council Intensive',
  'IDP Melbourne Global Edition',
  'London Academic Seminar',
  'General Training Workplace',
  'Executive Band 8.0+ Sprint',
  'University Admission Mock',
  'Postgraduate Research Track',
  'Global Immigration GT Set',
  'Academic Writing & Chart Pro',
  'Listening Multi-Accent Lab',
  'Reading TFNG & Headings Pro',
  'Speaking Fluency Master',
  'Full 4-Skill Benchmark',
  'Distinction Band 8.5 Challenge',
  'Cambridge Past-Paper Style',
  'Commonwealth Academic Prep',
  'Critical Analysis Mock',
  'Official CBT Simulation'
];

const TOEIC_CONTEXTS = [
  'ETS Official Format Series',
  'Corporate Office Operations',
  'International Trade & Procurement',
  'Executive Boardroom Briefing',
  'Client Service & Helpdesk Pro',
  'Finance & Quarterly Audit',
  'Airport & Global Logistics',
  'Marketing Campaign Launch',
  'HR Recruitment & Onboarding',
  'Manufacturing & Quality Control',
  'Hospitality & Event Management',
  'IT Deployment & Tech Support',
  'Healthcare Clinic & Pharmacy',
  'Real Estate & Facility Leasing',
  'Retail Merchandising & Sales',
  'Conference & Travel Itinerary',
  'Media & Press Release',
  'Target 650+ Core Mastery',
  'Target 800+ Fast-Track',
  'Target 900+ Executive Gold'
];

const VSTEP_CONTEXTS = [
  'ĐHQG Hà Nội (ULIS) Chuẩn MOET',
  'ĐH Sư Phạm TP.HCM Chuẩn B1–C1',
  'ĐH Ngoại Ngữ Huế Chuẩn CBT',
  'ĐH Ngoại Ngữ Đà Nẵng Chuẩn Mới',
  'ĐH Cần Thơ Tổng Hợp 4 Kỹ Năng',
  'ĐH Hà Nội (HANU) Luyện Chuyên Sâu',
  'ĐH Bách Khoa — Khoa Học & Đời Sống',
  'ĐH Kinh Tế Quốc Dân — Hội Nhập',
  'Bộ Đề Thi Thử Cao Học & Thạc Sĩ',
  'Bộ Đề Chuẩn Đầu Ra Đại Học B1',
  'Bộ Đề Chuyên Sâu Đạt Bậc 4 (B2)',
  'Bộ Đề Bứt Phá Đạt Bậc 5 (C1)',
  'Tổ Hợp Đọc 4 Bài & Nghe 3 Phần',
  'Trọng Tâm Viết Thư & Luận MOET',
  'Trọng Tâm Nói 3 Phần & Mind-Map',
  'Đề Tổng Ôn Học Thuật Việt Nam',
  'Đề Mô Phỏng Phòng Máy Chính Thức',
  'Đề Thực Chiến Đời Sống & Xã Hội',
  'Đề Đánh Giá Năng Lực Toàn Diện',
  'Đề Chuẩn Khung 6 Bậc Việt Nam'
];

const CAMBRIDGE_CONTEXTS = [
  'Cambridge Pre-A1 Starters Official',
  'Cambridge A1 Movers Official',
  'Cambridge A2 Flyers Distinction',
  'Cambridge A2 Key (KET) for Schools',
  'Cambridge B1 Preliminary (PET) Core',
  'Cambridge B1 PET High Merit',
  'Cambridge B2 First (FCE) Academic',
  'Cambridge B2 FCE Use of English Pro',
  'Đề Tuyển Sinh Chuyên Anh Lớp 10',
  'Đề Học Sinh Giỏi Tiếng Anh Cấp Quận',
  'Đề Học Sinh Giỏi Tiếng Anh Cấp Tỉnh',
  'Đề Học Sinh Giỏi Quốc Gia Tuyển Chọn',
  'Olympic Tiếng Anh 30/4 Chuẩn Chuyên',
  'Đề THPT Quốc Gia Mục Tiêu 9.0+',
  'Đề Đánh Giá Năng Lực ĐHQG (English)',
  'Cambridge Listening & Phonetics Lab',
  'Cambridge Reading Cloze & Sentence Transform',
  'Cambridge Essay & Story Writing Pro',
  'Cambridge Interactive Speaking Mock',
  'Cambridge & HSG Super Championship'
];

const IELTS_BANDS = ['Band 5.5–6.5', 'Band 6.5–7.5', 'Band 7.0–8.0', 'Band 7.5–8.5', 'Band 8.0–9.0'];
const TOEIC_TARGETS = ['450–600+', '600–750+', '750–850+', '850–950+', '900–990'];
const VSTEP_TARGETS = ['B1 (4.0–5.5)', 'B1→B2 (5.5–7.0)', 'B2 (6.0–8.0)', 'B2→C1 (7.5–9.0)', 'C1 (8.5–10.0)'];
const CAMBRIDGE_TARGETS = ['A1–A2 (100–139)', 'KET A2 (120–140)', 'PET B1 (140–160)', 'FCE B2 (160–180)', 'HSG C1 (180–200)'];

const CATALOG_CACHE = { ielts: null, toeic: null, vstep: null, cambridge: null };

/**
 * Deterministic, zero-duplicate 500-exam catalog per track (2,000 exams total across 4 tracks).
 * 25 topics × 20 contexts = 500 distinct, unique-titled exams per track!
 */
export function getEnglishExamCatalog(track = 'ielts') {
  const key = ENGLISH_TRACK_META[track] ? track : 'ielts';
  if (CATALOG_CACHE[key]) return CATALOG_CACHE[key];

  const contexts =
    key === 'ielts' ? IELTS_CONTEXTS
    : key === 'toeic' ? TOEIC_CONTEXTS
    : key === 'cambridge' ? CAMBRIDGE_CONTEXTS
    : VSTEP_CONTEXTS;
  const targets =
    key === 'ielts' ? IELTS_BANDS
    : key === 'toeic' ? TOEIC_TARGETS
    : key === 'cambridge' ? CAMBRIDGE_TARGETS
    : VSTEP_TARGETS;
  const meta = ENGLISH_TRACK_META[key];
  const list = [];

  for (let i = 0; i < EXAMS_PER_TRACK; i += 1) {
    const num = i + 1;
    const topic = ENGLISH_TOPICS_25[i % ENGLISH_TOPICS_25.length];
    const ctx = contexts[Math.floor(i / ENGLISH_TOPICS_25.length) % contexts.length];
    const targetBand = targets[(i + Math.floor(i / 25)) % targets.length];
    const isGeneral = key === 'ielts' && (num % 10 === 3 || num % 10 === 6 || num % 10 === 9);
    const subFormat = key === 'ielts'
      ? (isGeneral ? 'General Training' : 'Academic')
      : key === 'toeic'
      ? 'ETS 7-Part L&R'
      : key === 'cambridge'
      ? (num % 3 === 0 ? 'HSG / Chuyên Anh' : 'Cambridge 4-Skill')
      : 'MOET 4-Skill B1–C1';

    const numPad = String(num).padStart(3, '0');
    const title =
      key === 'ielts'
        ? `IELTS ${isGeneral ? 'GT' : 'AC'} #${numPad}: ${topic.name} — ${ctx}`
        : key === 'toeic'
        ? `TOEIC #${numPad} · ${topic.name} (${ctx})`
        : key === 'cambridge'
        ? `CAMBRIDGE · HSG #${numPad}: ${topic.name} — ${ctx}`
        : `VSTEP #${numPad}: ${topic.vi} — ${ctx}`;

    const subtitle =
      key === 'ielts'
        ? `${subFormat} · ${topic.vi} · Mục tiêu ${targetBand} · 4 Kỹ năng & Biểu đồ`
        : key === 'toeic'
        ? `Topic: ${topic.vi} · Chuẩn ETS Part 1–7 · Mục tiêu ${targetBand} điểm`
        : key === 'cambridge'
        ? `${subFormat} · ${topic.vi} · Thang Cambridge ${targetBand} · 100 câu độc nhất`
        : `Chủ đề: ${topic.name} · Chuẩn MOET B1–C1 · Mục tiêu ${targetBand}`;

    list.push({
      id: `${key}-${numPad}`,
      track: key,
      examNumber: num,
      seed: (key === 'ielts' ? 10000 : key === 'toeic' ? 20000 : key === 'cambridge' ? 40000 : 30000) + num * 7919,
      title,
      subtitle,
      topicId: topic.id,
      topicName: topic.name,
      topicVi: topic.vi,
      topicIcon: topic.icon,
      subFormat,
      targetBand,
      accent: topic.accent,
      durationMinutes: meta.simDurationMin,
      officialDurationMinutes: meta.officialDurationMin,
      skills: meta.skills,
      strictAudioPlays: meta.strictAudioPlays
    });
  }

  CATALOG_CACHE[key] = list;
  return list;
}

export function getAllEnglishExamsSummary() {
  return {
    ielts: EXAMS_PER_TRACK,
    toeic: EXAMS_PER_TRACK,
    vstep: EXAMS_PER_TRACK,
    cambridge: EXAMS_PER_TRACK,
    total: EXAMS_PER_TRACK * 4,
    sectionSuperPerSkill: 100,
    sectionSuperTotal: (4 + 2 + 4 + 4) * 100, // 400 IELTS + 200 TOEIC + 400 VSTEP + 400 Cambridge = 1,400
    grandTotal: EXAMS_PER_TRACK * 4 + 1400,
    topicsCount: ENGLISH_TOPICS_25.length
  };
}

export const SUPER_EXAMS_PER_SECTION = 100;
const SECTION_SUPER_CACHE = new Map();

const SECTION_SERIES_4 = [
  'Cambridge / Official Core Series',
  'Intensive Speed & Trap Mastery',
  'Band 8.0+ / Executive Distinction',
  'Real CBT Simulation Benchmark'
];

/**
 * Deterministic 100-Super-Exam Catalog FOR EVERY INDIVIDUAL SECTION (Listening / Reading / Writing / Speaking)
 * across IELTS (4×100=400), TOEIC (2×100=200), and VSTEP (4×100=400) = 1,000 Section Super Exams!
 */
export function getEnglishSectionSuperCatalog(track = 'ielts', skill = 'listening') {
  const tKey = ENGLISH_TRACK_META[track] ? track : 'ielts';
  const meta = ENGLISH_TRACK_META[tKey];
  const sKey = meta.skills.includes(skill) ? skill : meta.skills[0];
  const cacheKey = `${tKey}:${sKey}`;
  if (SECTION_SUPER_CACHE.has(cacheKey)) return SECTION_SUPER_CACHE.get(cacheKey);

  const skMeta = ENGLISH_SKILL_META[sKey] || ENGLISH_SKILL_META.listening;
  const durationMin = meta.sectionDurationsMin?.[sKey] || 45;
  const list = [];

  for (let i = 0; i < SUPER_EXAMS_PER_SECTION; i += 1) {
    const num = i + 1;
    const pad = String(num).padStart(3, '0');
    const topic = ENGLISH_TOPICS_25[i % ENGLISH_TOPICS_25.length];
    const ser = SECTION_SERIES_4[Math.floor(i / ENGLISH_TOPICS_25.length) % SECTION_SERIES_4.length];
    const targetBand =
      tKey === 'ielts' ? IELTS_BANDS[i % IELTS_BANDS.length]
      : tKey === 'toeic' ? TOEIC_TARGETS[i % TOEIC_TARGETS.length]
      : tKey === 'cambridge' ? CAMBRIDGE_TARGETS[i % CAMBRIDGE_TARGETS.length]
      : VSTEP_TARGETS[i % VSTEP_TARGETS.length];

    list.push({
      id: `${tKey}-super-${sKey}-${pad}`,
      track: tKey,
      focusSkill: sKey,
      isSectionSuper: true,
      examNumber: num,
      seed: (tKey === 'ielts' ? 51000 : tKey === 'toeic' ? 61000 : tKey === 'cambridge' ? 81000 : 71000) + (sKey.charCodeAt(0) * 1009) + num * 7919,
      title: `Siêu Đề ${meta.code} · ${skMeta.label} #${pad}: ${topic.name}`,
      subtitle: `${ser} · 100 câu chuyên sâu ${skMeta.label} · ${topic.vi} · ${durationMin} phút`,
      topicId: topic.id,
      topicName: topic.name,
      topicVi: topic.vi,
      topicIcon: topic.icon,
      subFormat: `Chuyên ${skMeta.label}`,
      targetBand,
      accent: topic.accent,
      durationMinutes: durationMin,
      officialDurationMinutes: durationMin,
      skills: [sKey],
      strictAudioPlays: meta.strictAudioPlays
    });
  }

  SECTION_SUPER_CACHE.set(cacheKey, list);
  return list;
}

/**
 * Compute official real-time per-section budgets (in seconds) for IELTS (30/60/60/15),
 * TOEIC (45/75), and VSTEP (40/60/60/12).
 */
export function buildOfficialEnglishSectionTimers(track = 'ielts', questions = []) {
  const meta = ENGLISH_TRACK_META[track] || ENGLISH_TRACK_META.ielts;
  const presentSkills = [];
  for (const q of questions) {
    const sk = q?.skill || 'reading';
    if (!presentSkills.includes(sk)) presentSkills.push(sk);
  }
  const budgetSec = {};
  let totalSec = 0;
  for (const sk of presentSkills) {
    const mins = meta.sectionDurationsMin?.[sk] || 30;
    budgetSec[sk] = mins * 60;
    totalSec += mins * 60;
  }
  return {
    budgetSec,
    totalSec: totalSec || meta.officialDurationMin * 60,
    secPerQuestionTarget: meta.secPerQuestionTarget || 75
  };
}

// =========================================================================
// OFFICIAL SCORING & BAND CONVERSION ENGINES
// =========================================================================

export function roundToHalf(val) {
  return Math.round((Number(val) || 0) * 2) / 2;
}

/**
 * Official IELTS Band conversion (0.0 – 9.0 in 0.5 increments) from accuracy ratio [0..1].
 */
export function ratioToIeltsBand(ratio) {
  const r = Math.max(0, Math.min(1, Number(ratio) || 0));
  if (r <= 0.02) return 0.0;
  if (r >= 0.96) return 9.0;
  if (r >= 0.90) return 8.5;
  if (r >= 0.84) return 8.0;
  if (r >= 0.77) return 7.5;
  if (r >= 0.70) return 7.0;
  if (r >= 0.62) return 6.5;
  if (r >= 0.54) return 6.0;
  if (r >= 0.45) return 5.5;
  if (r >= 0.36) return 5.0;
  if (r >= 0.27) return 4.5;
  if (r >= 0.19) return 4.0;
  if (r >= 0.12) return 3.5;
  return 3.0;
}

export function classifyIeltsBand(band) {
  const b = Number(band) || 0;
  if (b >= 8.5) return { cefr: 'C2', label: 'Expert User (C2 · Xuất Sắc)', passed: true, color: 'text-amber-300' };
  if (b >= 7.0) return { cefr: 'C1', label: 'Good / Very Good User (C1 · Cao Cấp)', passed: true, color: 'text-emerald-300' };
  if (b >= 5.5) return { cefr: 'B2', label: 'Competent / Modest User (B2 · Khá)', passed: true, color: 'text-cyan-300' };
  if (b >= 4.0) return { cefr: 'B1', label: 'Limited User (B1 · Trung Cấp)', passed: false, color: 'text-amber-200' };
  return { cefr: 'A2', label: 'Intermittent User (Cần Rèn Thêm)', passed: false, color: 'text-rose-300' };
}

/**
 * Official ETS TOEIC L&R scaled conversion per section (5–495 in steps of 5).
 */
export function ratioToToeicSectionScore(ratio) {
  const r = Math.max(0, Math.min(1, Number(ratio) || 0));
  const raw = 5 + r * 490;
  return Math.min(495, Math.max(5, Math.round(raw / 5) * 5));
}

export function classifyToeicTotal(total) {
  const t = Number(total) || 0;
  if (t >= 905) return { cefr: 'C1', label: 'International Professional Proficiency (905–990 · Vàng)', passed: true, color: 'text-amber-300' };
  if (t >= 785) return { cefr: 'B2+', label: 'Working Proficiency Plus (785–900 · Rất Tốt)', passed: true, color: 'text-emerald-300' };
  if (t >= 605) return { cefr: 'B2', label: 'Limited Working Proficiency (605–780 · Khá Tốt)', passed: true, color: 'text-cyan-300' };
  if (t >= 405) return { cefr: 'B1', label: 'Elementary Proficiency Plus (405–600 · Đạt Cơ Bản)', passed: true, color: 'text-sky-300' };
  return { cefr: 'A2', label: 'Basic Proficiency (<405 · Cần Ôn Luyện)', passed: false, color: 'text-rose-300' };
}

/**
 * Official Vietnam MOET VSTEP B1/B2/C1 Classification (0.0–10.0 rounded to 0.5).
 */
export function classifyVstepScore(score10) {
  const s = roundToHalf(Math.max(0, Math.min(10, Number(score10) || 0)));
  if (s >= 8.5) return { level: 'C1', bậc: 'Bậc 5', label: 'Đạt Chuẩn VSTEP C1 (Bậc 5 · 8.5–10.0)', passed: true, color: 'text-amber-300' };
  if (s >= 6.0) return { level: 'B2', bậc: 'Bậc 4', label: 'Đạt Chuẩn VSTEP B2 (Bậc 4 · 6.0–8.0)', passed: true, color: 'text-emerald-300' };
  if (s >= 4.0) return { level: 'B1', bậc: 'Bậc 3', label: 'Đạt Chuẩn VSTEP B1 (Bậc 3 · 4.0–5.5)', passed: true, color: 'text-cyan-300' };
  return { level: 'A2', bậc: 'Chưa đạt', label: 'Chưa Đạt Ngưỡng B1 (< 4.0)', passed: false, color: 'text-rose-300' };
}

export function countEnglishWords(text = '') {
  const matches = String(text || '').trim().match(/[A-Za-z0-9]+(?:['’-][A-Za-z0-9]+)*/g);
  return matches ? matches.length : 0;
}

function normAnswerStr(s = '') {
  return String(s || '')
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function evaluateEnglishQuestion(q, answer) {
  const type = q?.type || 'mcq';

  if (type === 'mcq' || type === 'tfng' || type === 'ynng' || type === 'matching') {
    if (answer === undefined || answer === null || answer === '') {
      return { correct: false, ratio: 0, note: 'Chưa chọn' };
    }
    const ok = Number(answer) === Number(q.correctIndex);
    return { correct: ok, ratio: ok ? 1 : 0, note: ok ? 'Chính xác' : 'Chưa đúng' };
  }

  if (type === 'gap_fill') {
    const user = normAnswerStr(typeof answer === 'string' ? answer : answer?.text || '');
    if (!user) return { correct: false, ratio: 0, note: 'Chưa điền' };
    const accepted = (Array.isArray(q.acceptedAnswers) && q.acceptedAnswers.length
      ? q.acceptedAnswers
      : [q.correctAnswer]
    ).map(normAnswerStr);
    const ok = accepted.includes(user);
    return { correct: ok, ratio: ok ? 1 : 0, note: ok ? 'Khớp đáp án' : `Đáp án chuẩn: ${q.correctAnswer}` };
  }

  if (type === 'writing') {
    const text = String(answer?.text ?? answer ?? '').trim();
    const words = countEnglishWords(text);
    const minW = Math.max(40, Number(q.minWords) || 120);
    if (words < 15) return { correct: false, ratio: 0, note: `Mới viết ${words}/${minW} từ` };
    if (answer?.aiScoreRatio !== undefined) {
      const r = Math.max(0.25, Math.min(1, Number(answer.aiScoreRatio) || 0.65));
      return { correct: r >= 0.6, ratio: r, note: `${words} từ · AI chấm ${Math.round(r * 100)}%` };
    }
    const lengthRatio = Math.min(1, words / minW);
    const reqs = Array.isArray(q.targetVocabulary) ? q.targetVocabulary : [];
    const lower = text.toLowerCase();
    const hits = reqs.filter((w) => lower.includes(String(w).toLowerCase())).length;
    const vocabRatio = reqs.length ? hits / reqs.length : 0.7;
    const sentences = text.split(/[.!?]+/).filter((s) => s.trim().length > 10).length;
    const structureBonus = Math.min(1, sentences / Math.max(4, Math.round(minW / 24)));
    const ratio = Math.min(0.95, +(lengthRatio * 0.5 + vocabRatio * 0.25 + structureBonus * 0.25).toFixed(2));
    return {
      correct: ratio >= 0.6,
      ratio,
      note: `${words}/${minW} từ · ${hits}/${reqs.length} từ học thuật`
    };
  }

  if (type === 'speaking') {
    const obj = answer && typeof answer === 'object' ? answer : {};
    if (obj.speechReport && Number.isFinite(Number(obj.speechReport.score))) {
      const r = Math.max(0.25, Math.min(1, Number(obj.speechReport.score) / 100));
      return { correct: r >= 0.6, ratio: r, note: `AI Whisper: ${Math.round(r * 100)}/100` };
    }
    const vals = [obj.fluency, obj.lexical, obj.grammar, obj.pronunciation].map(Number).filter((v) => v > 0);
    if (vals.length === 0 && !obj.recorded) {
      return { correct: false, ratio: 0, note: 'Chưa ghi âm / tự chấm' };
    }
    const avg = vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : 3.5;
    const r = Math.max(0.2, Math.min(1, avg / 5));
    return { correct: r >= 0.6, ratio: r, note: `Rubric ${avg.toFixed(1)}/5` };
  }

  return { correct: false, ratio: 0, note: '' };
}

export function computeEnglishExamScore(exam, answers = {}) {
  const track = exam?.track || 'ielts';
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const skillBuckets = new Map();

  let totalCorrect = 0;
  questions.forEach((q, idx) => {
    const sk = q.skill || 'reading';
    if (!skillBuckets.has(sk)) {
      skillBuckets.set(sk, { skill: sk, total: 0, correct: 0, ratioSum: 0, weightedSum: 0, weightTotal: 0 });
    }
    const b = skillBuckets.get(sk);
    const ev = evaluateEnglishQuestion(q, answers[idx]);
    const w = Number(q.weight) || 1;
    b.total += 1;
    b.ratioSum += ev.ratio;
    b.weightedSum += ev.ratio * w;
    b.weightTotal += w;
    if (ev.correct) {
      b.correct += 1;
      totalCorrect += 1;
    }
  });

  const skills = [];
  for (const b of skillBuckets.values()) {
    const ratio = b.weightTotal > 0 ? b.weightedSum / b.weightTotal : 0;
    const pct = Math.round(ratio * 100);
    if (track === 'ielts') {
      const band = ratioToIeltsBand(ratio);
      skills.push({ ...b, ratio, pct, scoreDisplay: `${band.toFixed(1)}`, numericScore: band, maxSkillScore: 9.0 });
    } else if (track === 'toeic') {
      const scaled = ratioToToeicSectionScore(ratio);
      skills.push({ ...b, ratio, pct, scoreDisplay: `${scaled}/495`, numericScore: scaled, maxSkillScore: 495 });
    } else {
      const vScore = roundToHalf(ratio * 10);
      skills.push({ ...b, ratio, pct, scoreDisplay: `${vScore.toFixed(1)}/10`, numericScore: vScore, maxSkillScore: 10 });
    }
  }

  const normalized100 = questions.length
    ? Math.round((skills.reduce((s, x) => s + x.ratio, 0) / Math.max(1, skills.length)) * 100)
    : 0;

  if (track === 'ielts') {
    const avgBand = skills.length
      ? roundToHalf(skills.reduce((s, x) => s + x.numericScore, 0) / skills.length)
      : 0;
    const cls = classifyIeltsBand(avgBand);
    return {
      track,
      headlineScore: `Band ${avgBand.toFixed(1)}`,
      numericScore: avgBand,
      maxScore: 9.0,
      normalized100,
      totalCorrect,
      totalQuestions: questions.length,
      passed: cls.passed,
      cefr: cls.cefr,
      verdictLabel: cls.label,
      verdictColor: cls.color,
      skills
    };
  }

  if (track === 'toeic') {
    const listenScore = skills.find((s) => s.skill === 'listening')?.numericScore ?? 5;
    const readScore = skills.find((s) => s.skill === 'reading')?.numericScore ?? 5;
    const total = Math.min(990, Math.max(10, listenScore + readScore));
    const cls = classifyToeicTotal(total);
    return {
      track,
      headlineScore: `${total} / 990`,
      numericScore: total,
      maxScore: 990,
      normalized100,
      totalCorrect,
      totalQuestions: questions.length,
      passed: cls.passed,
      cefr: cls.cefr,
      verdictLabel: cls.label,
      verdictColor: cls.color,
      skills
    };
  }

  if (track === 'cambridge') {
    const camScore = Math.round(80 + (normalized100 / 100) * 120);
    const cefr = camScore >= 180 ? 'C1' : camScore >= 160 ? 'B2' : camScore >= 140 ? 'B1' : camScore >= 120 ? 'A2' : 'A1';
    const label =
      camScore >= 180
        ? 'Xuất Sắc Cambridge C1 / Giải Nhất HSG (180–200)'
        : camScore >= 160
        ? 'Đạt Chuẩn FCE B2 / HSG Giỏi (160–179)'
        : camScore >= 140
        ? 'Đạt Chuẩn PET B1 (140–159)'
        : camScore >= 120
        ? 'Đạt Chuẩn KET A2 (120–139)'
        : 'Đang Rèn Luyện Starters / Movers (< 120)';
    return {
      track,
      headlineScore: `${camScore} / 200 · ${cefr}`,
      numericScore: camScore,
      maxScore: 200,
      normalized100,
      totalCorrect,
      totalQuestions: questions.length,
      passed: camScore >= 140,
      cefr,
      verdictLabel: label,
      verdictColor: camScore >= 160 ? 'text-emerald-300' : camScore >= 140 ? 'text-cyan-300' : 'text-amber-300',
      skills
    };
  }

  // VSTEP (average of 4 skills rounded to 0.5)
  const avg10 = skills.length
    ? roundToHalf(skills.reduce((s, x) => s + x.numericScore, 0) / skills.length)
    : 0;
  const cls = classifyVstepScore(avg10);
  return {
    track,
    headlineScore: `${avg10.toFixed(1)}/10 · ${cls.level}`,
    numericScore: avg10,
    maxScore: 10.0,
    normalized100,
    totalCorrect,
    totalQuestions: questions.length,
    passed: cls.passed,
    cefr: cls.level,
    verdictLabel: cls.label,
    verdictColor: cls.color,
    skills
  };
}
