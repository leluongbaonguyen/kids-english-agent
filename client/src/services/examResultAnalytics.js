/**
 * examResultAnalytics.js — Unified Exam Grading Diagnostics, Root-Cause Error Analyzer
 * & Multi-Mode Smart Retry Subset Builder (HSK 1–9 + IELTS + TOEIC + VSTEP).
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

export function computeRankBadge(normalized100 = 0, passed = false) {
  const pct = Number(normalized100) || 0;
  if (pct >= 92) return { grade: 'S+', label: 'Xuất Sắc Tuyệt Đối', colorCls: 'bg-amber-400 text-slate-950 border-amber-200', hex: 'B45309' };
  if (pct >= 84) return { grade: 'A', label: 'Thành Thạo Cao', colorCls: 'bg-emerald-500 text-slate-950 border-emerald-300', hex: '047857' };
  if (pct >= 72) return { grade: 'B', label: 'Khá Vững Vàng', colorCls: 'bg-sky-500 text-slate-950 border-sky-300', hex: '0369A1' };
  if (passed || pct >= 60) return { grade: 'C', label: 'Đạt Chuẩn Yêu Cầu', colorCls: 'bg-violet-500 text-white border-violet-300', hex: '6D28D9' };
  return { grade: 'D', label: 'Cần Rèn Luyện Thêm', colorCls: 'bg-rose-600 text-white border-rose-300', hex: 'BE123C' };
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

  const errorMap = new Map();
  const skillMap = new Map();
  const items = [];

  questions.forEach((q, idx) => {
    const resp = answers[idx];
    const empty = isExamResponseEmpty(resp);
    const ev = evalQuestion(q, resp) || { correct: false, ratio: 0, note: '' };
    const ratio = Number(ev.ratio) || 0;
    const isCorrect = Boolean(ev.correct);
    const isPartial = !empty && !isCorrect && ratio > 0;
    const isFlagged = Boolean(flaggedMap[idx]);
    const sk = q.skill || 'reading';
    const secBudget = Number(sectionBudgetSec[sk]) || 0;
    const timeSec = Math.max(0, Math.round(Number(questionTimeMap[idx]) || 0));
    const expectedSec = Math.max(15, Math.round(Number(targetSecPerQuestion) || 45));
    const isOverTime = timeSec > Math.round(expectedSec * 1.4);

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

    let errorCategory = null;
    if (!isCorrect) {
      errorCategory = classifyErrorCategory(q, empty, isOverTime);
      errorMap.set(errorCategory, (errorMap.get(errorCategory) || 0) + 1);
    }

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

    items.push({
      idx,
      number: idx + 1,
      id: q.id || `q_${idx + 1}`,
      skill: sk,
      skillLabel: skillMetaMap[sk]?.label || sk,
      section: q.section || sk,
      type: q.type || 'mcq',
      status,
      isCorrect,
      isPartial,
      isEmpty: empty,
      isFlagged,
      isOverTime,
      timeSec,
      expectedSec,
      ratio,
      note: ev.note || '',
      errorCategory,
      errorCategoryMeta: errorCategory ? ERROR_CATEGORY_META[errorCategory] : null,
      userAnswerDisplay: formatExamAnswerDisplay(q, resp, isChinese),
      correctAnswerDisplay: formatCorrectAnswerDisplay(q),
      question: q
    });
  });

  const totalQuestions = questions.length;
  const attemptedCount = totalQuestions - unansweredCount;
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
      pctOfErrors: (wrongCount + unansweredCount) > 0 ? Math.round((count / (wrongCount + unansweredCount)) * 100) : 0
    }))
    .sort((a, b) => b.count - a.count);

  const rank = computeRankBadge(normalized100, Boolean(summary?.passed));

  // Personalized Vietnamese Action Plan
  const recommendations = [];
  if (weakestSkill && weakestSkill.pct < 75) {
    recommendations.push({
      priority: 'Ưu tiên 1',
      title: `Củng cố ngay kỹ năng yếu nhất: ${weakestSkill.label} (${weakestSkill.pct}%)`,
      detail: `Đúng ${weakestSkill.correct}/${weakestSkill.total} câu. Nên bấm "Luyện Kỹ Năng Yếu" bên dưới để làm lại tập trung trước khi chuyển đề mới.`
    });
  }
  if (errorBreakdown.length > 0) {
    const topErr = errorBreakdown[0];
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
      detail: 'Tập thói quen rà soát nút "Câu trống" trên Phiếu Trả Lời khi còn 5 phút cuối và phân bổ tối đa ' + `${expectedLabel(targetSecPerQuestion)} cho mỗi câu.`
    });
  }
  if (overtimeCount >= 3) {
    recommendations.push({
      priority: 'Nhịp độ',
      title: `Tăng tốc xử lý ở ${overtimeCount} câu vượt định mức thời gian`,
      detail: `Bật chế độ "Tự chuyển câu" khi luyện tập để hình thành phản xạ chốt đáp án trong ${targetSecPerQuestion}s/câu.`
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

  const paceVerdict =
    avgSecPerQuestion === 0
      ? 'Chưa ghi nhận nhịp độ'
      : avgSecPerQuestion <= targetSecPerQuestion * 0.85
      ? 'Nhanh & dứt khoát (dư giờ kiểm tra lại)'
      : avgSecPerQuestion <= targetSecPerQuestion * 1.15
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
    targetSecPerQuestion,
    totalElapsedSec: Math.max(0, Math.round(Number(totalElapsedSec) || 0)),
    paceVerdict,
    rank,
    strongestSkill,
    weakestSkill,
    skillStats,
    errorBreakdown,
    recommendations,
    items
  };
}

function expectedLabel(sec) {
  return `${Math.max(15, Math.round(Number(sec) || 45))}s`;
}

/**
 * Build a clean standalone retry subset exam from diagnostics without mutating the source exam.
 * @param {'wrong'|'wrong_and_empty'|'unanswered'|'flagged'|'skill'} mode
 */
export function buildRetrySubsetExam({ sourceExam, diagnostics, mode = 'wrong', skill = '', customTitle = '' } = {}) {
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
