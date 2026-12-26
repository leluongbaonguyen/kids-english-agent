/**
 * examResultAnalytics.js — Unified Exam Grading Diagnostics, Root-Cause Error Analyzer,
 * Speed/Trap Quadrant Engine & Multi-Mode Smart Retry Subset Builder
 * (HSK 1–9 + IELTS + TOEIC + VSTEP).
 *
 * Pure deterministic JS (zero DOM dependencies) so it runs identically in browser & node:test.
 */

export const ERROR_CATEGORY_META = {
  listening_detail: {
    id: 'listening_detail',
    label: 'Nghe hiểu & Bẫy hội thoại',
    shortLabel: 'Nghe hiểu',
    color: '#38bdf8',
    tipVi: 'Nghe lại Tape Script từng lượt thoại, chú ý từ phủ định, con số, giờ giấc và đổi ý ở câu cuối.'
  },
  reading_comp: {
    id: 'reading_comp',
    label: 'Đọc hiểu & Suy luận',
    shortLabel: 'Đọc hiểu',
    color: '#a78bfa',
    tipVi: 'Đọc câu hỏi trước khi quét từ khóa (scan/skim), đối chiếu từ đồng nghĩa Paraphrase thay vì trùng chữ.'
  },
  vocabulary_trap: {
    id: 'vocabulary_trap',
    label: 'Từ vựng & Cặp từ dễ nhầm',
    shortLabel: 'Từ vựng',
    color: '#f59e0b',
    tipVi: 'Gom từ sai vào Sổ Từ Vựng theo chủ đề và ôn kèm ví dụ đặt câu để tránh bẫy nghĩa gần.'
  },
  grammar_structure: {
    id: 'grammar_structure',
    label: 'Ngữ pháp & Trật tự câu',
    shortLabel: 'Ngữ pháp',
    color: '#f43f5e',
    tipVi: 'Kiểm tra chủ–vị–tân, liên từ, thì động từ và cụm cố định trước khi chốt đáp án.'
  },
  writing_expression: {
    id: 'writing_expression',
    label: 'Viết & Dung lượng học thuật',
    shortLabel: 'Viết',
    color: '#fb923c',
    tipVi: 'Đảm bảo đủ bố cục 3 phần, đạt số chữ/từ tối thiểu và soát lỗi chính tả, dấu câu trước khi nộp.'
  },
  speaking_fluency: {
    id: 'speaking_fluency',
    label: 'Nói, Phát âm & Lưu loát',
    shortLabel: 'Nói',
    color: '#2dd4bf',
    tipVi: 'Ghi âm theo mẫu tốc độ 0.85×–1.0×, luyện nối âm / thanh điệu và giữ nhịp trả lời liên tục.'
  },
  translation_accuracy: {
    id: 'translation_accuracy',
    label: 'Dịch thuật & Sắc thái nghĩa',
    shortLabel: 'Dịch thuật',
    color: '#c084fc',
    tipVi: 'Ưu tiên giữ đúng nghĩa cốt lõi và sắc thái trang trọng trước khi trau chuốt câu văn mượt.'
  },
  unanswered: {
    id: 'unanswered',
    label: 'Bỏ trống / Chưa kịp làm',
    shortLabel: 'Bỏ trống',
    color: '#94a3b8',
    tipVi: 'Không để trống câu trắc nghiệm ở 3 phút cuối; hãy đánh dấu câu khó để quay lại xử lý sau.'
  },
  time_pressure: {
    id: 'time_pressure',
    label: 'Quá giờ định mức câu',
    shortLabel: 'Áp lực giờ',
    color: '#ef4444',
    tipVi: 'Nếu một câu vượt quá 140% thời gian chuẩn, hãy khoanh tạm + gắn cờ để giữ nhịp toàn bài.'
  }
};

export const TRAP_TYPE_META = {
  rushed: {
    id: 'rushed',
    label: 'Sai Vội / Ẩu',
    shortLabel: 'Sai vội',
    descVi: 'Chọn đáp án dưới 45% thời gian chuẩn rồi bị sai — dễ do đọc lướt hoặc sập bẫy từ khóa.',
    color: '#fb923c',
    badgeCls: 'bg-orange-500/20 text-orange-200 border-orange-400/50'
  },
  hesitation: {
    id: 'hesitation',
    label: 'Do Dự / Gắn Cờ Sai',
    shortLabel: 'Do dự',
    descVi: 'Bạn đã nghi ngờ và gắn cờ xem lại nhưng vẫn chốt nhầm — nhóm điểm dễ gỡ nhất.',
    color: '#f59e0b',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/50'
  },
  overtime: {
    id: 'overtime',
    label: 'Sa Lầy Quá Giờ',
    shortLabel: 'Quá giờ',
    descVi: 'Tiêu tốn vượt 140% thời gian chuẩn nhưng vẫn sai — nên khoanh tạm và giữ nhịp bài thi.',
    color: '#ef4444',
    badgeCls: 'bg-red-500/25 text-red-200 border-red-400/55'
  },
  concept: {
    id: 'concept',
    label: 'Lỗi Kiến Thức Gốc',
    shortLabel: 'Kiến thức',
    descVi: 'Thời gian làm ổn định nhưng chưa nắm chắc quy tắc ngữ pháp, từ vựng hoặc logic câu hỏi.',
    color: '#a78bfa',
    badgeCls: 'bg-violet-500/20 text-violet-200 border-violet-400/50'
  },
  unanswered: {
    id: 'unanswered',
    label: 'Bỏ Trống / Chưa Kịp Làm',
    shortLabel: 'Bỏ trống',
    descVi: 'Chưa chọn đáp án khi nộp bài — làm mất cơ hội ăn điểm ở các câu trắc nghiệm.',
    color: '#94a3b8',
    badgeCls: 'bg-slate-600/35 text-slate-200 border-slate-400/40'
  }
};

export function isExamResponseEmpty(response) {
  if (response === undefined || response === null || response === '') return true;
  if (Array.isArray(response)) return response.length === 0;
  if (typeof response === 'object') {
    const hasText = Boolean(String(response.text || '').trim());
    const hasAudio = Boolean(response.recorded);
    const hasRubric = Boolean(
      response.pronunciation || response.fluency || response.content || response.lexical || response.grammar
    );
    return !hasText && !hasAudio && !hasRubric;
  }
  return false;
}

export function formatExamAnswerDisplay(question, response, isChinese = false) {
  if (isExamResponseEmpty(response)) return '(Chưa trả lời)';
  if (Array.isArray(question?.options) && question.options.length > 0 && typeof response === 'number') {
    const opt = question.options[response];
    if (!opt) return String(response);
    const letter = (typeof opt === 'object' && opt.id) ? opt.id : String.fromCharCode(65 + response);
    const txt = typeof opt === 'string' ? opt : (opt.text || opt.label || '');
    return `${letter}. ${txt}`.trim();
  }
  if (Array.isArray(response)) {
    return response.join(question?.type === 'sentence_order' ? ' → ' : isChinese ? '' : ' ');
  }
  if (typeof response === 'object') {
    if (response.text) return String(response.text).trim();
    if (response.transcript) return `[Ghi âm] ${String(response.transcript).trim()}`;
    if (response.recorded) return '[Đã ghi âm câu trả lời]';
    return '[Đã tự đánh giá tiêu chí]';
  }
  return String(response).trim();
}

export function formatCorrectAnswerDisplay(question) {
  if (!question) return '';
  if (Array.isArray(question.options) && question.options.length > 0 && question.correctIndex !== undefined) {
    const opt = question.options[Number(question.correctIndex)];
    if (opt) {
      const letter = (typeof opt === 'object' && opt.id) ? opt.id : String.fromCharCode(65 + Number(question.correctIndex));
      const txt = typeof opt === 'string' ? opt : (opt.text || opt.label || '');
      return `${letter}. ${txt}`.trim();
    }
  }
  return String(
    question.correctAnswer || question.correctOrder || question.sampleAnswer || ''
  ).trim();
}

function getOptionLetterAt(question, idx) {
  if (!Array.isArray(question?.options) || idx === undefined || idx === null) return '';
  const numIdx = Number(idx);
  if (!Number.isInteger(numIdx) || numIdx < 0 || numIdx >= question.options.length) return '';
  const opt = question.options[numIdx];
  if (typeof opt === 'object' && opt?.id) return String(opt.id).trim().toUpperCase().slice(0, 1);
  return String.fromCharCode(65 + numIdx);
}

function classifyErrorCategory(q, isUnanswered, isOverTime) {
  if (isUnanswered) return 'unanswered';
  const sk = String(q?.skill || 'reading').toLowerCase();
  const tp = String(q?.type || 'mcq').toLowerCase();
  const secText = `${q?.section || ''} ${q?.promptEn || ''} ${q?.promptZh || ''}`.toLowerCase();

  if (sk === 'listening') return 'listening_detail';
  if (sk === 'writing' || tp === 'writing' || tp === 'summary') return 'writing_expression';
  if (sk === 'speaking' || tp === 'speaking') return 'speaking_fluency';
  if (sk === 'translation' || tp === 'translation') return 'translation_accuracy';
  if (
    tp === 'word_order' ||
    tp === 'sentence_order' ||
    tp === 'error_spot' ||
    /grammar|语病|ngữ pháp|trật tự|sắp xếp|tìm lỗi|structure|tense/.test(secText)
  ) {
    return 'grammar_structure';
  }
  if (/vocab|synonym|meaning|definition|选词|từ vựng|đồng nghĩa|nghĩa gần|điền từ|gap_fill/.test(secText) || tp === 'gap_fill') {
    return 'vocabulary_trap';
  }
  if (isOverTime) return 'time_pressure';
  return 'reading_comp';
}

function buildWrongOptionTrapHint({ isCorrect, isEmpty, isPartial, trapType, timeSec, expectedSec, errorCategory, note }) {
  if (isCorrect) return '';
  if (isEmpty) {
    return 'Bạn chưa chọn đáp án. Với câu trắc nghiệm, luôn khoanh phương án khả dĩ nhất trước khi hết giờ thay vì để trống.';
  }
  if (isPartial) {
    return note
      ? `Bài làm đạt một phần tiêu chí: ${note}. Hãy bổ sung ý chính và kiểm tra lại dung lượng/cấu trúc.`
      : 'Bài làm mới đạt một phần yêu cầu — rà lại cấu trúc 3 phần và từ vựng học thuật để lấy trọn điểm.';
  }
  if (trapType === 'rushed') {
    return `Chỉ mất ${timeSec}s/${expectedSec}s chuẩn — rất dễ do đọc lướt phủ định hoặc từ khóa gây nhiễu. Hãy tập dừng 3 giây gạch chân chủ ngữ/từ nối trước khi chốt.`;
  }
  if (trapType === 'hesitation') {
    return 'Bạn đã gắn cờ phân vân đúng câu này! Đọc lại lý do phương án chuẩn loại trừ được phương án bạn chọn để không đổi nhầm lần sau.';
  }
  if (trapType === 'overtime') {
    return `Sa lầy ${timeSec}s (vượt định mức ${expectedSec}s) nhưng vẫn chọn nhầm. Trong phòng thi thật, khi quá 1.2× định mức nên khoanh tạm + gắn cờ để đi tiếp.`;
  }
  if (errorCategory === 'listening_detail') {
    return 'Chú ý nghe lại phần đổi ý ("but/however/但是/不过"), con số, thời gian và đối chiếu Tape Script.';
  }
  if (errorCategory === 'grammar_structure') {
    return 'Kiểm tra lại chức năng ngữ pháp (loại từ, thì, hòa hợp chủ–vị hoặc trật tự bổ ngữ) trước khi xét nghĩa.';
  }
  if (errorCategory === 'vocabulary_trap') {
    return 'Lưu ngay cặp từ dễ nhầm vào Sổ Từ Vựng và xem lại sắc thái ngữ cảnh (collocation) của đáp án chuẩn.';
  }
  return 'Đối chiếu trực tiếp câu hỏi với từ đồng nghĩa (paraphrase) trong đề thay vì chọn phương án trùng mặt chữ.';
}

export function computeRankBadge(normalized100 = 0, passed = false) {
  const pct = Number(normalized100) || 0;
  if (pct >= 92) return { grade: 'S+', label: 'Xuất Sắc Tuyệt Đối', colorCls: 'bg-amber-400 text-slate-950 border-amber-200', hex: 'B45309' };
  if (pct >= 84) return { grade: 'A', label: 'Thành Thạo Cao', colorCls: 'bg-emerald-500 text-slate-950 border-emerald-300', hex: '047857' };
  if (pct >= 72) return { grade: 'B', label: 'Khá Vững Vàng', colorCls: 'bg-sky-500 text-slate-950 border-sky-300', hex: '0369A1' };
  if (passed || pct >= 60) return { grade: 'C', label: 'Đạt Chuẩn Yêu Cầu', colorCls: 'bg-violet-500 text-white border-violet-300', hex: '6D28D9' };
  return { grade: 'D', label: 'Cần Rèn Luyện Thêm', colorCls: 'bg-rose-600 text-white border-rose-300', hex: 'BE123C' };
}

function getNextRankTarget(normalized100 = 0) {
  if (normalized100 < 60) return { threshold: 60, grade: 'C', label: 'Đạt Chuẩn Yêu Cầu' };
  if (normalized100 < 72) return { threshold: 72, grade: 'B', label: 'Khá Vững Vàng' };
  if (normalized100 < 84) return { threshold: 84, grade: 'A', label: 'Thành Thạo Cao' };
  if (normalized100 < 92) return { threshold: 92, grade: 'S+', label: 'Xuất Sắc Tuyệt Đối' };
  return { threshold: 100, grade: 'S+', label: 'Tuyệt Đối 100%' };
}

function extractVocabEntry(vh, isChinese) {
  if (!vh || typeof vh !== 'object') return null;
  const term = String(isChinese ? (vh.zh || vh.term || vh.word || '') : (vh.term || vh.word || vh.en || vh.zh || '')).trim();
  if (!term) return null;
  const reading = String(isChinese ? (vh.py || vh.pinyin || '') : (vh.ipa || vh.pinyin || vh.py || '')).trim();
  const vi = String(vh.vi || vh.meaning || '').trim();
  const itemLang = /[\u4e00-\u9fff]/.test(term) ? 'zh' : 'en';
  return { key: term.toLowerCase(), term, reading, vi, lang: itemLang };
}

/**
 * Produce full structured analytics for any completed HSK or English exam attempt.
 */
export function analyzeExamAttempt({
  exam,
  answers = {},
  flaggedMap = {},
  questionTimeMap = {},
  sectionBudgetSec = {},
  sectionElapsedSec = {},
  summary = {},
  evaluateFn,
  skillMetaMap = {},
  lang = 'en',
  totalElapsedSec = 0,
  targetSecPerQuestion = 45
} = {}) {
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const isChinese = lang === 'zh';
  const evalQuestion = typeof evaluateFn === 'function' ? evaluateFn : () => ({ correct: false, ratio: 0, note: '' });

  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;
  let partialCount = 0;
  let flaggedCount = 0;
  let flaggedWrongCount = 0;
  let overtimeCount = 0;
  let rushedWrongCount = 0;
  let overtimeWrongCount = 0;
  let hesitationWrongCount = 0;
  let conceptWrongCount = 0;

  const errorMap = new Map();
  const skillMap = new Map();
  const partMap = new Map();
  const grammarMap = new Map();
  const vocabMap = new Map();
  const optionBiasCounts = { A: 0, B: 0, C: 0, D: 0 };
  let mcqWrongTotal = 0;
  const items = [];

  const expectedSec = Math.max(15, Math.round(Number(targetSecPerQuestion) || 45));
  const rushedThresholdSec = Math.max(5, Math.round(expectedSec * 0.45));
  const overtimeThresholdSec = Math.round(expectedSec * 1.4);

  questions.forEach((q, idx) => {
    const resp = answers[idx];
    const empty = isExamResponseEmpty(resp);
    const ev = evalQuestion(q, resp) || { correct: false, ratio: 0, note: '' };
    const ratio = Number(ev.ratio) || 0;
    const isCorrect = Boolean(ev.correct);
    const isPartial = !empty && !isCorrect && ratio > 0;
    const isFlagged = Boolean(flaggedMap[idx]);
    const sk = q.skill || 'reading';
    const sectionLabel = String(q.section || skillMetaMap[sk]?.label || sk).trim();
    const secBudget = Number(sectionBudgetSec[sk]) || 0;
    const timeSec = Math.max(0, Math.round(Number(questionTimeMap[idx]) || 0));
    const isOverTime = timeSec > overtimeThresholdSec;
    const isRushedWrong = !isCorrect && !empty && timeSec > 0 && timeSec < rushedThresholdSec;
    const isOvertimeWrong = !isCorrect && !empty && isOverTime;
    const isHesitationWrong = !isCorrect && isFlagged;

    let status = 'correct';
    if (empty) {
      status = 'unanswered';
      unansweredCount += 1;
    } else if (isCorrect) {
      status = 'correct';
      correctCount += 1;
    } else if (isPartial) {
      status = 'partial';
      partialCount += 1;
      wrongCount += 1;
    } else {
      status = 'wrong';
      wrongCount += 1;
    }

    if (isFlagged) {
      flaggedCount += 1;
      if (!isCorrect) flaggedWrongCount += 1;
    }
    if (isOverTime) overtimeCount += 1;

    let trapType = null;
    if (!isCorrect) {
      if (empty) trapType = 'unanswered';
      else if (isHesitationWrong) trapType = 'hesitation';
      else if (isOvertimeWrong) trapType = 'overtime';
      else if (isRushedWrong) trapType = 'rushed';
      else trapType = 'concept';

      if (trapType === 'hesitation') hesitationWrongCount += 1;
      if (trapType === 'overtime') overtimeWrongCount += 1;
      if (trapType === 'rushed') rushedWrongCount += 1;
      if (trapType === 'concept') conceptWrongCount += 1;
    }

    let errorCategory = null;
    if (!isCorrect) {
      errorCategory = classifyErrorCategory(q, empty, isOverTime);
      errorMap.set(errorCategory, (errorMap.get(errorCategory) || 0) + 1);
    }

    const chosenOptionLetter = typeof resp === 'number' ? getOptionLetterAt(q, resp) : '';
    const correctOptionLetter = q.correctIndex !== undefined ? getOptionLetterAt(q, q.correctIndex) : '';
    if (!isCorrect && !empty && chosenOptionLetter && optionBiasCounts[chosenOptionLetter] !== undefined) {
      optionBiasCounts[chosenOptionLetter] += 1;
      mcqWrongTotal += 1;
    }

    // Track weak grammar points from missed/empty items
    if (!isCorrect && q.grammarPoint) {
      const gpKey = String(q.grammarPoint).trim();
      if (gpKey) {
        if (!grammarMap.has(gpKey)) {
          grammarMap.set(gpKey, {
            grammarPoint: gpKey,
            count: 0,
            questionNumbers: [],
            tipVi: q.trapNoteVi || q.examTipVi || 'Xem kỹ cấu trúc ngữ pháp chuẩn và làm lại các câu cùng chủ điểm.',
            sampleSection: sectionLabel
          });
        }
        const entry = grammarMap.get(gpKey);
        entry.count += 1;
        entry.questionNumbers.push(idx + 1);
      }
    }

    // Track deduplicated vocab highlights from missed/empty items
    if (!isCorrect && Array.isArray(q.vocabHighlights)) {
      q.vocabHighlights.forEach((vh) => {
        const parsed = extractVocabEntry(vh, isChinese);
        if (!parsed) return;
        if (!vocabMap.has(parsed.key)) {
          vocabMap.set(parsed.key, { ...parsed, count: 0, questionNumbers: [] });
        }
        const ve = vocabMap.get(parsed.key);
        ve.count += 1;
        if (!ve.questionNumbers.includes(idx + 1)) ve.questionNumbers.push(idx + 1);
      });
    }

    // Track Skill stats
    if (!skillMap.has(sk)) {
      const meta = skillMetaMap[sk] || {};
      skillMap.set(sk, {
        skill: sk,
        label: meta.label || sk,
        icon: meta.icon || '📘',
        total: 0,
        correct: 0,
        wrong: 0,
        unanswered: 0,
        ratioSum: 0,
        timeSec: 0,
        budgetSec: secBudget,
        elapsedSec: Number(sectionElapsedSec[sk]) || 0
      });
    }
    const sb = skillMap.get(sk);
    sb.total += 1;
    sb.ratioSum += ratio;
    sb.timeSec += timeSec;
    if (isCorrect) sb.correct += 1;
    else if (empty) sb.unanswered += 1;
    else sb.wrong += 1;

    // Track Section / Part breakdown
    if (!partMap.has(sectionLabel)) {
      partMap.set(sectionLabel, {
        section: sectionLabel,
        skill: sk,
        skillLabel: skillMetaMap[sk]?.label || sk,
        total: 0,
        correct: 0,
        wrong: 0,
        empty: 0,
        timeSec: 0,
        timedCount: 0,
        questionNumbers: [],
        wrongQuestionNumbers: []
      });
    }
    const pb = partMap.get(sectionLabel);
    pb.total += 1;
    pb.questionNumbers.push(idx + 1);
    if (timeSec > 0) {
      pb.timeSec += timeSec;
      pb.timedCount += 1;
    }
    if (isCorrect) pb.correct += 1;
    else if (empty) {
      pb.empty += 1;
      pb.wrongQuestionNumbers.push(idx + 1);
    } else {
      pb.wrong += 1;
      pb.wrongQuestionNumbers.push(idx + 1);
    }

    const trapMeta = trapType ? TRAP_TYPE_META[trapType] : null;
    items.push({
      idx,
      number: idx + 1,
      id: q.id || `q_${idx + 1}`,
      skill: sk,
      skillLabel: skillMetaMap[sk]?.label || sk,
      section: sectionLabel,
      type: q.type || 'mcq',
      status,
      isCorrect,
      isPartial,
      isEmpty: empty,
      isFlagged,
      isOverTime,
      isRushedWrong,
      isOvertimeWrong,
      isHesitationWrong,
      trapType,
      trapMeta,
      timeSec,
      expectedSec,
      speedRatio: timeSec > 0 ? Number((timeSec / expectedSec).toFixed(2)) : 0,
      timeDeltaSec: timeSec > 0 ? timeSec - expectedSec : 0,
      ratio,
      note: ev.note || '',
      errorCategory,
      errorCategoryMeta: errorCategory ? ERROR_CATEGORY_META[errorCategory] : null,
      chosenOptionLetter,
      correctOptionLetter,
      wrongOptionTrapHint: buildWrongOptionTrapHint({
        isCorrect,
        isEmpty: empty,
        isPartial,
        trapType,
        timeSec,
        expectedSec,
        errorCategory,
        note: ev.note || ''
      }),
      userAnswerDisplay: formatExamAnswerDisplay(q, resp, isChinese),
      correctAnswerDisplay: formatCorrectAnswerDisplay(q),
      question: q
    });
  });

  const totalQuestions = questions.length;
  const attemptedCount = totalQuestions - unansweredCount;
  const totalMissed = wrongCount + unansweredCount;
  const accuracyOnAttempted = attemptedCount > 0 ? Math.round((correctCount / attemptedCount) * 100) : 0;
  const completionPct = totalQuestions > 0 ? Math.round((attemptedCount / totalQuestions) * 100) : 0;
  const normalized100 = Number(summary?.normalized100 ?? (totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0));
  const avgSecPerQuestion = totalQuestions > 0 ? Math.round(Math.max(0, Number(totalElapsedSec) || 0) / totalQuestions) : 0;

  const skillStats = Array.from(skillMap.values()).map((s) => {
    const summarySkill = (summary?.skills || []).find((x) => x.skill === s.skill);
    const pct = s.total > 0 ? Math.round((s.ratioSum / s.total) * 100) : 0;
    return {
      ...s,
      pct,
      scoreDisplay: summarySkill?.scoreDisplay || (summarySkill ? `${summarySkill.earned}/${summarySkill.skillMax}` : `${pct}%`)
    };
  });

  const sortedSkills = [...skillStats].sort((a, b) => b.pct - a.pct);
  const strongestSkill = sortedSkills[0] || null;
  const weakestSkill = sortedSkills[sortedSkills.length - 1] || null;

  const errorBreakdown = Array.from(errorMap.entries())
    .map(([id, count]) => ({
      ...(ERROR_CATEGORY_META[id] || ERROR_CATEGORY_META.reading_comp),
      count,
      pctOfErrors: totalMissed > 0 ? Math.round((count / totalMissed) * 100) : 0,
      impactPct: totalQuestions > 0 ? Math.round((count / totalQuestions) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count);

  const partBreakdown = Array.from(partMap.values())
    .map((p) => {
      const pct = p.total > 0 ? Math.round((p.correct / p.total) * 100) : 0;
      const avgSec = p.timedCount > 0 ? Math.round(p.timeSec / p.timedCount) : 0;
      return {
        ...p,
        pct,
        avgSec,
        weak: pct < 65
      };
    })
    .sort((a, b) => a.pct - b.pct || (b.wrong + b.empty) - (a.wrong + a.empty));

  const grammarWeaknesses = Array.from(grammarMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const vocabToReview = Array.from(vocabMap.values())
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  // Detect MCQ distractor guessing bias (if >= 4 MCQ errors & one option >= 45%)
  let dominantLetter = '';
  let dominantPct = 0;
  if (mcqWrongTotal >= 4) {
    Object.entries(optionBiasCounts).forEach(([letter, cnt]) => {
      const pct = Math.round((cnt / mcqWrongTotal) * 100);
      if (pct > dominantPct) {
        dominantPct = pct;
        dominantLetter = letter;
      }
    });
  }
  const hasBias = mcqWrongTotal >= 4 && dominantPct >= 45;
  const distractorBias = {
    mcqWrongTotal,
    counts: optionBiasCounts,
    dominantLetter: hasBias ? dominantLetter : '',
    dominantPct: hasBias ? dominantPct : 0,
    hasBias,
    insightVi: hasBias
      ? `Phát hiện xu hướng chọn nhầm đáp án ${dominantLetter} (${optionBiasCounts[dominantLetter]}/${mcqWrongTotal} câu sai trắc nghiệm · ${dominantPct}%). Hãy kiểm tra kỹ phương án ${dominantLetter} xem có đang đoán theo thói quen hay không.`
      : ''
  };

  const trapStats = {
    rushedWrongCount,
    overtimeWrongCount,
    hesitationWrongCount,
    unansweredCount,
    conceptWrongCount
  };

  // Score Recovery Projection (Quick Wins = unanswered + hesitation + rushed)
  const quickWinItems = items.filter((it) => it.isEmpty || it.isHesitationWrong || it.isRushedWrong);
  const quickWinsCount = quickWinItems.length;
  const topErr = errorBreakdown[0] || null;
  const topErrorGainPct = topErr && totalQuestions > 0 ? Math.round((topErr.count / totalQuestions) * 100) : 0;
  const recoverableCount = Math.min(totalMissed, Math.max(quickWinsCount, topErr ? topErr.count : 0));
  const projectedGainPct = totalQuestions > 0 ? Math.round((recoverableCount / totalQuestions) * 100) : 0;
  const projectedPct = Math.min(100, normalized100 + projectedGainPct);
  const nextRankTarget = getNextRankTarget(normalized100);
  const pointsNeededForNextRank = totalQuestions > 0 && normalized100 < nextRankTarget.threshold
    ? Math.max(1, Math.ceil(((nextRankTarget.threshold - normalized100) / 100) * totalQuestions))
    : 0;

  const recoveryProjection = {
    totalMissed,
    quickWinsCount,
    quickWinNumbers: quickWinItems.map((it) => it.number).slice(0, 12),
    topErrorId: topErr?.id || '',
    topErrorLabel: topErr?.label || '',
    topErrorCount: topErr?.count || 0,
    topErrorGainPct,
    recoverableCount,
    projectedGainPct,
    projectedPct,
    nextRankGrade: nextRankTarget.grade,
    nextRankLabel: nextRankTarget.label,
    pointsNeededForNextRank
  };

  const rank = computeRankBadge(normalized100, Boolean(summary?.passed));

  // Personalized Vietnamese Action Plan (preserved for Word exporter & tests)
  const recommendations = [];
  if (weakestSkill && weakestSkill.pct < 75) {
    recommendations.push({
      priority: 'Ưu tiên 1',
      title: `Củng cố ngay kỹ năng yếu nhất: ${weakestSkill.label} (${weakestSkill.pct}%)`,
      detail: `Đúng ${weakestSkill.correct}/${weakestSkill.total} câu. Nên bấm "Luyện Kỹ Năng Yếu" bên dưới để làm lại tập trung trước khi chuyển đề mới.`
    });
  }
  if (topErr) {
    recommendations.push({
      priority: 'Ưu tiên 2',
      title: `Khắc phục nhóm lỗi chiếm tỷ trọng cao nhất: ${topErr.label} (${topErr.count} câu · ${topErr.pctOfErrors}%)`,
      detail: topErr.tipVi
    });
  }
  if (unansweredCount > 0) {
    recommendations.push({
      priority: 'Chiến thuật',
      title: `Giảm số câu bỏ trống (${unansweredCount} câu chưa làm)`,
      detail: 'Tập thói quen rà soát nút "Câu trống" trên Phiếu Trả Lời khi còn 5 phút cuối và phân bổ tối đa ' + `${expectedLabel(expectedSec)} cho mỗi câu.`
    });
  }
  if (rushedWrongCount >= 2) {
    recommendations.push({
      priority: 'Tránh bẫy ẩu',
      title: `Hạn chế chọn vội ở ${rushedWrongCount} câu làm dưới ${rushedThresholdSec}s`,
      detail: 'Dành thêm 3–5 giây đọc kỹ từ phủ định và đối chiếu từ đồng nghĩa trước khi bấm đáp án.'
    });
  }
  if (overtimeCount >= 3) {
    recommendations.push({
      priority: 'Nhịp độ',
      title: `Tăng tốc xử lý ở ${overtimeCount} câu vượt định mức thời gian`,
      detail: `Bật chế độ "Tự chuyển câu" khi luyện tập để hình thành phản xạ chốt đáp án trong ${expectedSec}s/câu.`
    });
  }
  if (flaggedWrongCount > 0) {
    recommendations.push({
      priority: 'Độ chắc chắn',
      title: `${flaggedWrongCount}/${flaggedCount} câu bạn từng gắn cờ xem lại bị sai`,
      detail: 'Những câu phân vân là điểm cộng dễ lấy lại nhất — mở bộ lọc "Gắn cờ" để đọc kỹ giải thích và làm lại.'
    });
  }
  if (recommendations.length === 0) {
    recommendations.push({
      priority: 'Duy trì',
      title: 'Phong độ rất ổn định — sẵn sàng nâng bậc độ khó tiếp theo!',
      detail: 'Bạn đã làm tốt toàn bộ các kỹ năng. Hãy thử nâng thêm 1 bậc ở Thang Độ Khó 8 Cấp để rèn phản xạ đỉnh cao.'
    });
  }

  // Interactive Step-by-Step Remediation Checklist
  const remediationChecklist = [];
  if (quickWinsCount > 0) {
    remediationChecklist.push({
      id: 'quick_wins',
      step: remediationChecklist.length + 1,
      priority: 'Lấy điểm nhanh',
      title: `Chữa ${quickWinsCount} câu bỏ trống / do dự / chọn vội`,
      detail: 'Nhóm lỗi kỹ thuật dễ sửa nhất — chỉ cần tập trung đọc kỹ và rà lại trước khi nộp.',
      targetMode: 'quick_wins',
      targetSkill: '',
      targetCategory: '',
      count: quickWinsCount,
      impactPct: totalQuestions > 0 ? Math.round((quickWinsCount / totalQuestions) * 100) : 0,
      color: '#f59e0b'
    });
  }
  if (topErr && topErr.id !== 'unanswered') {
    remediationChecklist.push({
      id: `cat_${topErr.id}`,
      step: remediationChecklist.length + 1,
      priority: 'Gốc rễ #1',
      title: `Khóa lỗi "${topErr.label}" (${topErr.count} câu)`,
      detail: topErr.tipVi,
      targetMode: 'category',
      targetSkill: '',
      targetCategory: topErr.id,
      count: topErr.count,
      impactPct: topErr.impactPct,
      color: topErr.color
    });
  }
  if (weakestSkill && weakestSkill.pct < 80) {
    const skMissed = weakestSkill.wrong + weakestSkill.unanswered;
    remediationChecklist.push({
      id: `skill_${weakestSkill.skill}`,
      step: remediationChecklist.length + 1,
      priority: 'Kỹ năng yếu',
      title: `Rèn chuyên sâu ${weakestSkill.label} (${weakestSkill.pct}%)`,
      detail: `Đúng ${weakestSkill.correct}/${weakestSkill.total} câu — làm lại tập trung giúp nâng rõ rệt điểm quy đổi.`,
      targetMode: 'skill',
      targetSkill: weakestSkill.skill,
      targetCategory: '',
      count: skMissed > 0 ? skMissed : weakestSkill.total,
      impactPct: totalQuestions > 0 ? Math.round((skMissed / totalQuestions) * 100) : 0,
      color: '#38bdf8'
    });
  }
  if (overtimeWrongCount > 0) {
    remediationChecklist.push({
      id: 'overtime',
      step: remediationChecklist.length + 1,
      priority: 'Quản lý giờ',
      title: `Tăng tốc ${overtimeWrongCount} câu sa lầy quá giờ`,
      detail: `Giữ nhịp ≤ ${expectedSec}s/câu để không bị mất bình tĩnh và thiếu giờ ở các phần sau.`,
      targetMode: 'overtime',
      targetSkill: '',
      targetCategory: '',
      count: overtimeWrongCount,
      impactPct: totalQuestions > 0 ? Math.round((overtimeWrongCount / totalQuestions) * 100) : 0,
      color: '#ef4444'
    });
  }
  if (conceptWrongCount > 0 && remediationChecklist.length < 4) {
    remediationChecklist.push({
      id: 'concept',
      step: remediationChecklist.length + 1,
      priority: 'Kiến thức',
      title: `Ôn lại ${conceptWrongCount} câu sai kiến thức gốc`,
      detail: 'Đọc kỹ phân tích chi tiết + từ vựng rút ra từ các câu này trước khi thi thử đề kế tiếp.',
      targetMode: 'concept',
      targetSkill: '',
      targetCategory: '',
      count: conceptWrongCount,
      impactPct: totalQuestions > 0 ? Math.round((conceptWrongCount / totalQuestions) * 100) : 0,
      color: '#a78bfa'
    });
  }

  const paceVerdict =
    avgSecPerQuestion === 0
      ? 'Chưa ghi nhận nhịp độ'
      : avgSecPerQuestion <= expectedSec * 0.85
      ? 'Nhanh & dứt khoát (dư giờ kiểm tra lại)'
      : avgSecPerQuestion <= expectedSec * 1.15
      ? 'Chuẩn nhịp độ phòng thi quốc tế'
      : 'Hơi chậm — nên luyện thêm bấm giờ từng phần';

  return {
    totalQuestions,
    attemptedCount,
    correctCount,
    wrongCount,
    unansweredCount,
    partialCount,
    flaggedCount,
    flaggedWrongCount,
    overtimeCount,
    accuracyOnAttempted,
    completionPct,
    normalized100,
    avgSecPerQuestion,
    targetSecPerQuestion: expectedSec,
    totalElapsedSec: Math.max(0, Math.round(Number(totalElapsedSec) || 0)),
    paceVerdict,
    rank,
    strongestSkill,
    weakestSkill,
    skillStats,
    errorBreakdown,
    trapStats,
    partBreakdown,
    grammarWeaknesses,
    vocabToReview,
    distractorBias,
    recoveryProjection,
    remediationChecklist,
    recommendations,
    items
  };
}

function expectedLabel(sec) {
  return `${Math.max(15, Math.round(Number(sec) || 45))}s`;
}

/**
 * Build a clean standalone retry subset exam from diagnostics without mutating the source exam.
 * @param {'wrong'|'wrong_and_empty'|'unanswered'|'flagged'|'skill'|'rushed'|'overtime'|'hesitation'|'concept'|'quick_wins'|'category'|'grammar'|'section'} mode
 */
export function buildRetrySubsetExam({
  sourceExam,
  diagnostics,
  mode = 'wrong',
  skill = '',
  category = '',
  customTitle = ''
} = {}) {
  if (!sourceExam || !diagnostics || !Array.isArray(diagnostics.items)) return null;

  let pickedItems = [];
  let label = 'Luyện Lại';
  if (mode === 'wrong') {
    pickedItems = diagnostics.items.filter((it) => it.status === 'wrong' || it.status === 'partial');
    label = 'Làm Lại Câu Sai';
  } else if (mode === 'wrong_and_empty') {
    pickedItems = diagnostics.items.filter((it) => !it.isCorrect);
    label = 'Làm Lại Câu Sai & Bỏ Trống';
  } else if (mode === 'unanswered') {
    pickedItems = diagnostics.items.filter((it) => it.status === 'unanswered');
    label = 'Làm Lại Câu Chưa Làm';
  } else if (mode === 'flagged') {
    pickedItems = diagnostics.items.filter((it) => it.isFlagged);
    label = 'Làm Lại Câu Gắn Cờ';
  } else if (mode === 'rushed') {
    pickedItems = diagnostics.items.filter((it) => it.isRushedWrong);
    label = 'Sửa Câu Sai Vội / Ẩu';
  } else if (mode === 'overtime') {
    pickedItems = diagnostics.items.filter((it) => it.isOvertimeWrong || it.isOverTime);
    label = 'Tăng Tốc Câu Quá Giờ';
  } else if (mode === 'hesitation') {
    pickedItems = diagnostics.items.filter((it) => it.isHesitationWrong);
    label = 'Sửa Câu Do Dự / Gắn Cờ Sai';
  } else if (mode === 'concept') {
    pickedItems = diagnostics.items.filter((it) => it.trapType === 'concept');
    label = 'Ôn Câu Sai Kiến Thức Gốc';
  } else if (mode === 'quick_wins') {
    pickedItems = diagnostics.items.filter((it) => it.isEmpty || it.isHesitationWrong || it.isRushedWrong);
    label = 'Chữa Nhanh Câu Dễ Gỡ Điểm';
  } else if (mode === 'category' && category) {
    pickedItems = diagnostics.items.filter((it) => !it.isCorrect && it.errorCategory === category);
    const meta = ERROR_CATEGORY_META[category];
    label = `Khắc Phục: ${meta?.shortLabel || category}`;
  } else if (mode === 'grammar' && category) {
    pickedItems = diagnostics.items.filter((it) => !it.isCorrect && String(it.question?.grammarPoint || '').trim() === category);
    label = `Luyện Ngữ Pháp: ${category.slice(0, 28)}`;
  } else if (mode === 'section' && category) {
    const secWrong = diagnostics.items.filter((it) => !it.isCorrect && it.section === category);
    pickedItems = secWrong.length > 0 ? secWrong : diagnostics.items.filter((it) => it.section === category);
    label = `Rèn Phần: ${category.slice(0, 28)}`;
  } else if (mode === 'skill' && skill) {
    const skillWrong = diagnostics.items.filter((it) => it.skill === skill && !it.isCorrect);
    pickedItems = skillWrong.length > 0 ? skillWrong : diagnostics.items.filter((it) => it.skill === skill);
    const skLabel = diagnostics.skillStats.find((s) => s.skill === skill)?.label || skill;
    label = `Rèn Kỹ Năng: ${skLabel}`;
  } else {
    pickedItems = diagnostics.items;
  }

  if (pickedItems.length === 0) return null;

  const clonedQuestions = pickedItems.map((it, idx) => ({
    ...it.question,
    id: `${it.question?.id || 'q'}_retry_${idx + 1}`,
    retryOriginalNumber: it.number
  }));

  const targetSec = Math.max(30, Number(diagnostics.targetSecPerQuestion) || 50);
  const budgetSec = {};
  clonedQuestions.forEach((q) => {
    const sk = q.skill || 'reading';
    budgetSec[sk] = (budgetSec[sk] || 0) + targetSec;
  });
  const totalSec = Object.values(budgetSec).reduce((acc, v) => acc + v, 0);

  return {
    ...sourceExam,
    id: `${sourceExam.id || 'exam'}_retry_${mode}_${Date.now()}`,
    title: customTitle || `[${label} · ${clonedQuestions.length} câu] ${sourceExam.title || 'Đề Thi'}`,
    subtitle: `Đề rèn tập trung trích xuất từ lần làm trước (${clonedQuestions.length} câu chọn lọc).`,
    durationMinutes: Math.max(5, Math.ceil(totalSec / 60)),
    questions: clonedQuestions,
    sectionTimers: { budgetSec, totalSec },
    isWrongBookDrill: true,
    isRetryDrill: true,
    retryMode: mode
  };
}
