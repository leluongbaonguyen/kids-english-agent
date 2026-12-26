/**
 * hskCbtBlueprints.js — Official CTI HSK 3.0 (Levels 1–9) CBT Exam Blueprints,
 * Scoring Scales (including HSK 7–9 IRT 0–100 Band Estimation), & Storage Keys.
 */

export const HSK_CBT_HISTORY_KEY = 'kids_hsk_cbt_history_v1';
export const HSK_WRONG_BOOK_KEY = 'kids_hsk_wrong_book_v1';
export const HSK_CBT_EVENT = 'kids-hsk-cbt-updated';

export const SKILL_META = {
  listening: { id: 'listening', label: 'Nghe Hiểu', zh: '听力', icon: '🎧', color: 'text-sky-300', bg: 'bg-sky-500/15 border-sky-400/40', bar: 'from-sky-400 to-cyan-400' },
  reading: { id: 'reading', label: 'Đọc Hiểu', zh: '阅读', icon: '📖', color: 'text-emerald-300', bg: 'bg-emerald-500/15 border-emerald-400/40', bar: 'from-emerald-400 to-teal-400' },
  writing: { id: 'writing', label: 'Viết', zh: '书写', icon: '✍️', color: 'text-amber-300', bg: 'bg-amber-500/15 border-amber-400/40', bar: 'from-amber-400 to-orange-400' },
  translation: { id: 'translation', label: 'Dịch Thuật', zh: '翻译', icon: '🌐', color: 'text-fuchsia-300', bg: 'bg-fuchsia-500/15 border-fuchsia-400/40', bar: 'from-fuchsia-400 to-pink-400' },
  speaking: { id: 'speaking', label: 'Khẩu Ngữ', zh: '口语', icon: '🎙️', color: 'text-rose-300', bg: 'bg-rose-500/15 border-rose-400/40', bar: 'from-rose-400 to-red-400' }
};

export const HSK_CBT_TIER_BLUEPRINTS = [
  {
    level: 1,
    code: 'HSK 1',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'A1',
    emoji: '🌱',
    vocabTarget: '300 từ (CTI 11/2025)',
    officialQuestions: 40,
    officialDurationMin: 40,
    sectionDurationsMin: { listening: 15, reading: 25 },
    secPerQuestionTarget: 24,
    maxScore: 200,
    passScore: 120,
    strictAudioPlays: 2,
    strictPinyinAllowed: true,
    skills: ['listening', 'reading'],
    skillMaxScore: { listening: 100, reading: 100 },
    officialParts: [
      'Phần I · 听力 Nghe hiểu hội thoại (15 phút · Nghe 2 lượt)',
      'Phần II · 阅读 Đọc hiểu đối thoại & tình huống có Pinyin (25 phút)'
    ],
    accent: 'from-emerald-500 to-teal-500',
    badge: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (40p): Nghe 15p (2 lượt) · Đọc 25p (có Pinyin toàn bài) · Không thi viết tay (认写分离).'
  },
  {
    level: 2,
    code: 'HSK 2',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'A2',
    emoji: '🐣',
    vocabTarget: '500 từ tích lũy',
    officialQuestions: 60,
    officialDurationMin: 60,
    sectionDurationsMin: { listening: 20, reading: 25, writing: 15 },
    secPerQuestionTarget: 36,
    maxScore: 200,
    passScore: 120,
    strictAudioPlays: 2,
    strictPinyinAllowed: true,
    skills: ['listening', 'reading', 'writing'],
    skillMaxScore: { listening: 100, reading: 80, writing: 20 },
    officialParts: [
      'Phần I · 听力 Nghe hiểu hội thoại 2–4 lượt (20 phút · Nghe 2 lượt)',
      'Phần II · 阅读 Đọc hiểu đối thoại thực tế (25 phút)',
      'Phần III · 书写 Viết khởi đầu HSK 3.0 (15 phút · Xếp câu & Gõ chữ Hán)'
    ],
    accent: 'from-teal-500 to-cyan-500',
    badge: 'bg-teal-500/20 text-teal-200 border-teal-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (60p): Nghe 20p (2 lượt) · Đọc 25p · Bắt đầu thi Viết 15p ngay từ HSK 2.'
  },
  {
    level: 3,
    code: 'HSK 3',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'B1-',
    emoji: '🚀',
    vocabTarget: '1,000 từ tích lũy',
    officialQuestions: 70,
    officialDurationMin: 85,
    sectionDurationsMin: { listening: 25, reading: 30, writing: 20, speaking: 10 },
    secPerQuestionTarget: 48,
    maxScore: 300,
    passScore: 180,
    strictAudioPlays: 2,
    strictPinyinAllowed: false,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    skillMaxScore: { listening: 90, reading: 90, writing: 80, speaking: 40 },
    officialParts: [
      'Phần I · 听力 Nghe hiểu hội thoại & phỏng vấn (25 phút · Nghe 2 lượt)',
      'Phần II · 阅读 Đọc hiểu & hoàn thành hội thoại (30 phút · Ẩn Pinyin)',
      'Phần III · 书写 Xếp câu & gõ chữ Hán chuẩn (20 phút)',
      'Phần IV · 口语 Khẩu ngữ HSKK Sơ cấp đi kèm (10 phút)'
    ],
    accent: 'from-cyan-500 to-sky-500',
    badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (85p): Nghe 25p · Đọc 30p (ẩn Pinyin) · Viết 20p · Bắt buộc kèm HSKK Sơ cấp 10p.'
  },
  {
    level: 4,
    code: 'HSK 4',
    stage: 'Trung Đẳng (中等)',
    cefr: 'B1+/B2-',
    emoji: '🔥',
    vocabTarget: '2,000 từ tích lũy',
    officialQuestions: 70,
    officialDurationMin: 95,
    sectionDurationsMin: { listening: 30, reading: 35, writing: 20, speaking: 10 },
    secPerQuestionTarget: 55,
    maxScore: 300,
    passScore: 180,
    strictAudioPlays: 1,
    strictPinyinAllowed: false,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    skillMaxScore: { listening: 90, reading: 90, writing: 80, speaking: 40 },
    officialParts: [
      'Phần I · 听力 Nghe hội thoại dài tốc độ thật (30 phút · CHỈ NGHE 1 LƯỢT)',
      'Phần II · 阅读 Đọc hiểu, xếp đoạn A–B–C & hội thoại công sở (35 phút)',
      'Phần III · 书写 Sắp xếp câu & viết theo từ khóa (20 phút)',
      'Phần IV · 口语 Khẩu ngữ HSKK Trung cấp (10 phút)'
    ],
    accent: 'from-amber-500 to-orange-500',
    badge: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (95p): Nghe 30p (1 lượt duy nhất) · Đọc 35p · Viết 20p · HSKK Trung cấp 10p.'
  },
  {
    level: 5,
    code: 'HSK 5',
    stage: 'Trung Đẳng (中等)',
    cefr: 'B2',
    emoji: '⚡',
    vocabTarget: '3,600 từ tích lũy',
    officialQuestions: 72,
    officialDurationMin: 120,
    sectionDurationsMin: { listening: 35, reading: 45, writing: 30, speaking: 10 },
    secPerQuestionTarget: 65,
    maxScore: 300,
    passScore: 180,
    strictAudioPlays: 1,
    strictPinyinAllowed: false,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    skillMaxScore: { listening: 90, reading: 90, writing: 80, speaking: 40 },
    officialParts: [
      'Phần I · 听力 Hội thoại chuyên sâu & phóng sự (35 phút · 1 lượt)',
      'Phần II · 阅读 Đọc hiểu báo chí & nghị luận (45 phút)',
      'Phần III · 书写 Viết đoạn 80 chữ dùng 5 từ khóa bắt buộc (30 phút)',
      'Phần IV · 口语 Khẩu ngữ HSKK Cao cấp (10 phút)'
    ],
    accent: 'from-orange-500 to-rose-500',
    badge: 'bg-orange-500/20 text-orange-200 border-orange-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (120p): Nghe 35p (1 lượt) · Đọc 45p · Viết 30p · HSKK Cao cấp 10p.'
  },
  {
    level: 6,
    code: 'HSK 6',
    stage: 'Trung Đẳng (中等)',
    cefr: 'C1-',
    emoji: '💎',
    vocabTarget: '5,400 từ tích lũy',
    officialQuestions: 82,
    officialDurationMin: 135,
    sectionDurationsMin: { listening: 35, reading: 50, writing: 40, speaking: 10 },
    secPerQuestionTarget: 72,
    maxScore: 300,
    passScore: 180,
    strictAudioPlays: 1,
    strictPinyinAllowed: false,
    skills: ['listening', 'reading', 'writing', 'speaking'],
    skillMaxScore: { listening: 90, reading: 90, writing: 80, speaking: 40 },
    officialParts: [
      'Phần I · 听力 Phỏng vấn học thuật & tọa đàm (35 phút · 1 lượt)',
      'Phần II · 阅读 Tìm câu bệnh lý 语病 & đọc học thuật (50 phút)',
      'Phần III · 书写 Viết tóm tắt 缩写 (40 phút · 10p đọc nhớ + 30p viết)',
      'Phần IV · 口语 Khẩu ngữ HSKK Cao cấp (10 phút)'
    ],
    accent: 'from-purple-500 to-fuchsia-500',
    badge: 'bg-purple-500/20 text-purple-200 border-purple-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (135p): Nghe 35p · Đọc 50p (tìm lỗi 语病) · Viết tóm tắt 缩写 40p · HSKK 10p.'
  },
  {
    level: 7,
    code: 'HSK 7–9',
    stage: 'Cao Đẳng (高等 · 一卷三级)',
    cefr: 'C1+→C2+',
    emoji: '👑',
    vocabTarget: '11,000 từ tích lũy',
    officialQuestions: 98,
    officialDurationMin: 200,
    sectionDurationsMin: { listening: 33, reading: 50, writing: 55, translation: 42, speaking: 20 },
    secPerQuestionTarget: 110,
    maxScore: 100,
    passScore: 55,
    strictAudioPlays: 1,
    strictPinyinAllowed: false,
    isIrtBand: true,
    skills: ['listening', 'reading', 'writing', 'translation', 'speaking'],
    skillMaxScore: { listening: 20, reading: 25, writing: 20, translation: 20, speaking: 15 },
    officialParts: [
      'Phần I · 听力 Hội thảo & phỏng vấn chuyên gia (33 phút · 1 lượt)',
      'Phần II · 阅读 Đọc học thuật & phân tích biểu đồ (50 phút)',
      'Phần III · 书写 Viết phân tích số liệu & nghị luận (55 phút)',
      'Phần IV · 翻译 Biên dịch & phiên dịch Việt ↔ Trung (42 phút)',
      'Phần V · 口语 Trình bày học thuật & phản biện (20 phút)'
    ],
    accent: 'from-rose-500 via-pink-500 to-amber-500',
    badge: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    summary: 'Chuẩn CTI 3.0 mới nhất (200p · 3h20p): 1 đề xét 3 bậc (7/8/9) — Nghe 33p · Đọc 50p · Viết 55p · Dịch 42p · Nói 20p.'
  }
];

export function getTierBlueprint(level) {
  const lv = Math.min(7, Math.max(1, Number(level) || 1));
  return HSK_CBT_TIER_BLUEPRINTS[lv - 1];
}

/**
 * Compute exact real-time per-section budgets (in seconds) for any HSK exam based on CTI 3.0 official timings.
 */
export function buildOfficialHskSectionTimers(level, questions = []) {
  const bp = getTierBlueprint(level);
  const presentSkills = [];
  for (const q of questions) {
    const sk = q?.skill || 'reading';
    if (!presentSkills.includes(sk)) presentSkills.push(sk);
  }
  const budgetSec = {};
  let totalSec = 0;
  for (const sk of presentSkills) {
    const mins = bp.sectionDurationsMin?.[sk] || (sk === 'speaking' ? 10 : sk === 'translation' ? 20 : 20);
    budgetSec[sk] = mins * 60;
    totalSec += mins * 60;
  }
  return {
    budgetSec,
    totalSec: totalSec || bp.officialDurationMin * 60,
    secPerQuestionTarget: bp.secPerQuestionTarget || 45
  };
}

export function classifyHsk79Band(score0to100) {
  const s = Number(score0to100) || 0;
  if (s >= 85) return { band: 9, label: 'HSK 9 (Bậc Cao Nhất · Ước lượng)', passed: true, color: 'text-amber-300' };
  if (s >= 70) return { band: 8, label: 'HSK 8 (Cao Đẳng Trung · Ước lượng)', passed: true, color: 'text-emerald-300' };
  if (s >= 55) return { band: 7, label: 'HSK 7 (Đạt Chuẩn Cao Đẳng · Ước lượng)', passed: true, color: 'text-cyan-300' };
  return { band: 0, label: 'Chưa đạt ngưỡng Bậc 7 (< 55/100)', passed: false, color: 'text-rose-300' };
}

export function countCjkChars(text = '') {
  return (String(text).match(/[\u4e00-\u9fff]/g) || []).length;
}

export function normalizeHanziAnswer(text = '') {
  return String(text || '')
    .trim()
    .replace(/[\s。！？，、.,!?;；:："'“”‘’（）()]/g, '')
    .toLowerCase();
}

/**
 * Evaluate a single CBT question response and return { ratio (0..1), correct (bool), autoGraded (bool), note }.
 */
export function evaluateCbtQuestion(q, response) {
  if (!q) return { ratio: 0, correct: false, autoGraded: true, note: '' };
  const type = q.type || 'mcq';

  if (type === 'mcq' || type === 'matching' || type === 'true_false' || type === 'error_spot') {
    const ok = response !== undefined && response !== null && Number(response) === Number(q.correctIndex);
    return { ratio: ok ? 1 : 0, correct: ok, autoGraded: true, note: '' };
  }

  if (type === 'word_order') {
    const tokens = Array.isArray(response) ? response : [];
    const built = normalizeHanziAnswer(tokens.join(''));
    const accepted = (Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [q.correctAnswer]).filter(Boolean);
    const ok = built.length > 0 && accepted.some((a) => normalizeHanziAnswer(a) === built);
    return { ratio: ok ? 1 : 0, correct: ok, autoGraded: true, note: '' };
  }

  if (type === 'sentence_order') {
    const chosen = Array.isArray(response) ? response.join('').toUpperCase() : String(response || '').replace(/[^A-Z]/gi, '').toUpperCase();
    const target = String(q.correctOrder || '').replace(/[^A-Z]/gi, '').toUpperCase();
    const ok = chosen.length > 0 && chosen === target;
    return { ratio: ok ? 1 : 0, correct: ok, autoGraded: true, note: '' };
  }

  if (type === 'fill_input') {
    const typed = normalizeHanziAnswer(response);
    const accepted = (Array.isArray(q.acceptedAnswers) ? q.acceptedAnswers : [q.correctAnswer]).filter(Boolean);
    const ok = typed.length > 0 && accepted.some((a) => normalizeHanziAnswer(a) === typed);
    return { ratio: ok ? 1 : 0, correct: ok, autoGraded: true, note: '' };
  }

  if (type === 'writing' || type === 'translation') {
    const text = String(response?.text ?? response ?? '').trim();
    if (!text) return { ratio: 0, correct: false, autoGraded: false, note: 'Chưa nhập bài làm' };
    // Allow explicit AI/self-override ratio if graded
    if (typeof response?.aiScoreRatio === 'number' && Number.isFinite(response.aiScoreRatio)) {
      const r = Math.max(0, Math.min(1, response.aiScoreRatio));
      return { ratio: r, correct: r >= 0.6, autoGraded: false, note: 'Đã chấm bằng AI' };
    }
    const minLen = Number(q.minChars) || 12;
    const isViTarget = q.targetLang === 'vi';
    const len = isViTarget ? text.split(/\s+/).filter(Boolean).length : countCjkChars(text);
    const lenRatio = Math.min(1, len / Math.max(1, minLen));
    const reqWords = Array.isArray(q.requiredWords) ? q.requiredWords.filter(Boolean) : [];
    const hitCount = reqWords.filter((w) => text.toLowerCase().includes(String(w).toLowerCase())).length;
    const kwRatio = reqWords.length > 0 ? hitCount / reqWords.length : 1;
    // Rubric estimate: length 45% + required keywords 45% + punctuation/structure 10% (capped at 0.85 until AI reviewed)
    const hasPunct = /[。！？.!?]/.test(text) ? 1 : 0.4;
    const raw = lenRatio * 0.45 + kwRatio * 0.45 + hasPunct * 0.1;
    const ratio = Number(Math.min(0.85, raw).toFixed(2));
    return {
      ratio,
      correct: ratio >= 0.6,
      autoGraded: false,
      note: `Ước lượng rubric (${len} ${isViTarget ? 'từ' : 'chữ'}${reqWords.length ? `, dùng ${hitCount}/${reqWords.length} từ khóa` : ''})`
    };
  }

  if (type === 'speaking') {
    const r = response && typeof response === 'object' ? response : {};
    const p = Number(r.pronunciation) || 0;
    const f = Number(r.fluency) || 0;
    const c = Number(r.content) || 0;
    if (p + f + c > 0) {
      const ratio = Number(Math.min(1, (p + f + c) / 15).toFixed(2));
      return { ratio, correct: ratio >= 0.6, autoGraded: false, note: `Tự chấm: ${p + f + c}/15` };
    }
    if (r.recorded) {
      return { ratio: 0.6, correct: true, autoGraded: false, note: 'Đã ghi âm (chưa tự chấm điểm 3 tiêu chí)' };
    }
    return { ratio: 0, correct: false, autoGraded: false, note: 'Chưa ghi âm / chưa tự chấm' };
  }

  return { ratio: 0, correct: false, autoGraded: true, note: '' };
}

/**
 * Compute official scaled score & per-skill breakdown for an exam attempt.
 */
export function computeCbtExamScore(exam, answers = {}) {
  const bp = getTierBlueprint(exam?.level || 1);
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const skillBuckets = {};

  for (let i = 0; i < questions.length; i++) {
    const q = questions[i];
    const sk = q.skill || 'reading';
    if (!skillBuckets[sk]) {
      skillBuckets[sk] = { skill: sk, total: 0, correct: 0, ratioSum: 0, answered: 0, hasSubjective: false };
    }
    const resp = answers[i];
    const ev = evaluateCbtQuestion(q, resp);
    skillBuckets[sk].total += 1;
    skillBuckets[sk].ratioSum += ev.ratio;
    if (ev.correct) skillBuckets[sk].correct += 1;
    if (!ev.autoGraded) skillBuckets[sk].hasSubjective = true;
    if (resp !== undefined && resp !== null && resp !== '' && !(Array.isArray(resp) && resp.length === 0)) {
      skillBuckets[sk].answered += 1;
    }
  }

  const activeSkills = Object.keys(skillBuckets);
  const maxScore = exam?.maxScore || exam?.totalScore || bp.maxScore;
  const passScore = exam?.passScore || bp.passScore;

  // Weight each active skill proportionally to official CTI blueprint weights (so 1-skill drills still scale to maxScore)
  const rawWeights = activeSkills.map((sk) => bp.skillMaxScore[sk] || Math.round(100 / Math.max(1, activeSkills.length)));
  const weightSum = rawWeights.reduce((a, b) => a + b, 0) || 1;

  let totalScore = 0;
  let totalCorrect = 0;
  const skills = activeSkills.map((sk, idx) => {
    const b = skillBuckets[sk];
    const skillMax = Math.round((rawWeights[idx] / weightSum) * maxScore);
    const pct = b.total > 0 ? b.ratioSum / b.total : 0;
    const earned = Math.round(pct * skillMax);
    totalScore += earned;
    totalCorrect += b.correct;
    return {
      ...b,
      pct: Math.round(pct * 100),
      earned,
      skillMax
    };
  });

  // Clamp due to rounding
  totalScore = Math.min(maxScore, Math.max(0, totalScore));
  const normalized100 = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
  const bandInfo = bp.isIrtBand && !exam?.isLegacy ? classifyHsk79Band(totalScore) : null;
  const passed = bandInfo ? bandInfo.passed : totalScore >= passScore;

  return {
    totalScore,
    maxScore,
    passScore,
    normalized100,
    totalCorrect,
    totalQuestions: questions.length,
    passed,
    bandInfo,
    skills
  };
}
