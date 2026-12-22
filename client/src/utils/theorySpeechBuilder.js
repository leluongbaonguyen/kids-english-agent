/**
 * theorySpeechBuilder.js — Bộ sinh kịch bản Giảng Bài Tiếng Việt Siêu Chi Tiết (Song ngữ EN/ZH ↔ VI)
 *
 * Chuyển đổi an toàn mọi cấu trúc lý thuyết (tiêu đề, tóm tắt song ngữ, công thức, giải thích từng bước,
 * bảng so sánh, ví dụ song ngữ, mẹo nhớ, bẫy thi, tự kiểm tra) thành chuỗi lượt đọc chuẩn hóa
 * cho `speakSpeakerSequence` & `speakVietnameseDetailed` trong `nativeSpeechEngine.js`.
 */

const EMOJI_AND_SYMBOL_RE = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

/**
 * Làm sạch ký hiệu đặc biệt, markdown, mũi tên và emoji để giọng đọc Tiếng Việt
 * (Cloud Việt HD / Edge Hoài My / AI MMS-TTS Offline) đọc mượt mà, không bị khựng hay bỏ chữ.
 */
export function cleanTheoryTextForVietnameseTts(rawText = '') {
  return String(rawText || '')
    .replace(EMOJI_AND_SYMBOL_RE, ' ')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/→|=>/g, ' chuyển thành ')
    .replace(/↔/g, ' tương ứng với ')
    .replace(/≠/g, ' khác với ')
    .replace(/≥/g, ' lớn hơn hoặc bằng ')
    .replace(/≤/g, ' nhỏ hơn hoặc bằng ')
    .replace(/\s*\|\s*/g, '. ')
    .replace(/[•·]/g, ', ')
    .replace(/\/[^/\s]{1,20}\//g, ' ') // Tránh đọc vụn ký hiệu IPA thô bằng giọng Việt
    .replace(/\s*:\s*/g, ': ')
    .replace(/\s*,\s*,+/g, ', ')
    .replace(/\s*\.\s*\.+/g, '. ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tách phần Tiếng Việt trong `bilingualSummary` (VD: "EN: ... | VI: ..." hoặc "ZH: ... | VI: ...").
 */
export function extractVietnameseSummary(bilingualSummary = '') {
  const txt = String(bilingualSummary || '').trim();
  if (!txt) return '';
  const match = txt.match(/VI\s*:\s*([\s\S]+)$/i);
  return cleanTheoryTextForVietnameseTts(match ? match[1] : txt);
}

/**
 * Tạo chuỗi bài giảng song ngữ siêu chi tiết cho 1 chủ điểm lý thuyết bất kỳ (Anh hoặc Trung),
 * tương thích trực tiếp với `speakSpeakerSequence(turns, { gapMs, onStep, onEnd })`.
 */
export function buildSuperDetailedTheoryLecture(
  topic,
  domain = null,
  lang = 'en',
  { includeQuickAnswer = false, slow = false } = {}
) {
  if (!topic) return [];
  const turns = [];
  const viOpts = { lang: 'vi', slow, expressive: true };

  // 1. Tiêu đề + Tóm tắt bản chất
  const domainIntro = domain?.title ? `Chương ${domain.order || ''}: ${cleanTheoryTextForVietnameseTts(domain.title)}. ` : '';
  const titleClean = cleanTheoryTextForVietnameseTts(topic.title || '');
  const viSummary = extractVietnameseSummary(topic.bilingualSummary);
  turns.push({
    id: 'intro',
    label: 'Giới thiệu & Tóm tắt bản chất',
    text: `${domainIntro}Chủ điểm: ${titleClean}.${viSummary ? ` Tóm tắt bản chất: ${viSummary}` : ''}`,
    options: viOpts
  });

  // 2. Công thức & Quy tắc vàng
  if (Array.isArray(topic.formulas) && topic.formulas.length > 0) {
    const formulaScript = topic.formulas
      .map((f, idx) => `Quy tắc ${idx + 1}: ${cleanTheoryTextForVietnameseTts(f)}`)
      .join('. ');
    turns.push({
      id: 'formulas',
      label: `Công thức & Quy tắc vàng (${topic.formulas.length} mục)`,
      text: `Phần công thức và quy tắc vàng. ${formulaScript}`,
      options: viOpts
    });
  }

  // 3. Giải thích logic từng bước
  if (Array.isArray(topic.details) && topic.details.length > 0) {
    const detailScript = topic.details
      .map((d, idx) => `Bước ${idx + 1}: ${cleanTheoryTextForVietnameseTts(d)}`)
      .join('. ');
    turns.push({
      id: 'details',
      label: `Giải thích chuyên sâu (${topic.details.length} bước)`,
      text: `Giải thích chi tiết từng bước. ${detailScript}`,
      options: viOpts
    });
  }

  // 4. Bảng so sánh đối chiếu (đọc cô đọng tối đa 5 dòng tiêu biểu để tránh quá dài)
  if (topic.comparisonTable?.headers?.length > 0 && Array.isArray(topic.comparisonTable.rows)) {
    const headers = topic.comparisonTable.headers.map((h) => cleanTheoryTextForVietnameseTts(h));
    const rowsText = topic.comparisonTable.rows
      .slice(0, 5)
      .map((row) =>
        row
          .map((cell, idx) => `${headers[idx] ? `${headers[idx]}: ` : ''}${cleanTheoryTextForVietnameseTts(cell)}`)
          .join(', ')
      )
      .join('. ');
    if (rowsText) {
      turns.push({
        id: 'table',
        label: topic.comparisonTable.title || 'Bảng so sánh đối chiếu',
        text: `Bảng so sánh đối chiếu: ${cleanTheoryTextForVietnameseTts(topic.comparisonTable.title || '')}. ${rowsText}`,
        options: viOpts
      });
    }
  }

  // 5. Ví dụ song ngữ (Đọc giọng bản xứ EN/ZH trước → giải thích nghĩa Tiếng Việt ngay sau!)
  if (Array.isArray(topic.examples) && topic.examples.length > 0) {
    topic.examples.forEach((ex, idx) => {
      const foreignText = lang === 'zh' ? String(ex.zh || '').trim() : String(ex.en || '').trim();
      const viExplain = cleanTheoryTextForVietnameseTts(ex.vi || '');
      if (foreignText) {
        turns.push({
          id: `example_${idx}_native`,
          label: `Ví dụ ${idx + 1} (${lang === 'zh' ? 'Giọng Trung' : 'Giọng Anh'})`,
          text: foreignText,
          options: { lang: lang === 'zh' ? 'zh' : 'en', slow, expressive: true }
        });
      }
      if (viExplain) {
        turns.push({
          id: `example_${idx}_vi`,
          label: `Giải nghĩa ví dụ ${idx + 1} (Tiếng Việt)`,
          text: `Nghĩa và phân tích ví dụ ${idx + 1}: ${viExplain}`,
          options: viOpts
        });
      }
    });
  }

  // 6. Mẹo ghi nhớ siêu tốc
  if (topic.memoryTip) {
    turns.push({
      id: 'memoryTip',
      label: 'Mẹo ghi nhớ siêu tốc',
      text: `Mẹo ghi nhớ nhanh: ${cleanTheoryTextForVietnameseTts(topic.memoryTip)}`,
      options: viOpts
    });
  }

  // 7. Cảnh báo bẫy thi kinh điển
  if (topic.trap) {
    turns.push({
      id: 'trap',
      label: 'Cảnh báo bẫy hay sai',
      text: `Lưu ý bẫy hay sai cần tránh: ${cleanTheoryTextForVietnameseTts(topic.trap)}`,
      options: viOpts
    });
  }

  // 8. Tự kiểm tra nhanh
  if (topic.quickCheck?.q) {
    const qcParts = [`Câu hỏi tự kiểm tra nhanh: ${cleanTheoryTextForVietnameseTts(topic.quickCheck.q)}`];
    if (includeQuickAnswer && topic.quickCheck.a) {
      qcParts.push(`Đáp án đúng là: ${cleanTheoryTextForVietnameseTts(topic.quickCheck.a)}`);
      if (topic.quickCheck.explain) {
        qcParts.push(`Giải thích: ${cleanTheoryTextForVietnameseTts(topic.quickCheck.explain)}`);
      }
    }
    turns.push({
      id: 'quickCheck',
      label: 'Tự kiểm tra nhanh',
      text: qcParts.join('. '),
      options: viOpts
    });
  }

  return turns;
}

/**
 * Tạo đoạn giải thích tiếng Việt ngắn gọn cho 1 quy tắc ngữ âm / biến điệu.
 */
export function buildPhoneticRuleVietnameseScript(ruleBlock) {
  if (!ruleBlock) return '';
  if (Array.isArray(ruleBlock.cases)) {
    const parts = ruleBlock.cases.map((c, idx) =>
      `Trường hợp ${idx + 1}: ${cleanTheoryTextForVietnameseTts(c.badge || '')}. ${cleanTheoryTextForVietnameseTts(c.rule || '')}. ${cleanTheoryTextForVietnameseTts(c.mnemonic || '')}`
    );
    return `${cleanTheoryTextForVietnameseTts(ruleBlock.title || '')}. ${parts.join('. ')}`;
  }
  const exText = Array.isArray(ruleBlock.examples)
    ? ruleBlock.examples.map((e) => `${cleanTheoryTextForVietnameseTts(e.meaning || '')}`).filter(Boolean).join(', ')
    : '';
  return `${cleanTheoryTextForVietnameseTts(ruleBlock.title || '')}. ${cleanTheoryTextForVietnameseTts(ruleBlock.rule || '')}${exText ? `. Ví dụ: ${exText}` : ''}`;
}
