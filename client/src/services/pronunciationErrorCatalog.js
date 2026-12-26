/**
 * pronunciationErrorCatalog.js — Expert Phonetic Error Taxonomy & Articulation Clinic
 * for Vietnamese learners of English (IPA / endings / stress / vowels) and Chinese (Pinyin / tones / initials / finals).
 *
 * Pure deterministic JS (zero DOM dependencies) so it works identically in browser & node:test.
 */

export const PRONUNCIATION_ERROR_META = Object.freeze({
  retroflex: {
    id: 'retroflex',
    lang: 'zh',
    label: 'Âm uốn lưỡi (zh / ch / sh / r)',
    shortLabel: 'Uốn lưỡi',
    emoji: '👅',
    badgeCls: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
    color: '#fb7185',
    mouthGuideVi: 'Cuộn nhẹ đầu lưỡi lên sát ngạc cứng (không chạm răng trên), tròn nhẹ môi rồi bật hơi. Phân biệt rõ với z/c/s đặt đầu lưỡi thẳng sau chân răng.',
    drillPairs: ['shì / sì', 'zhī / zī', 'chī / cī', 'rén / zén'],
    quickFixSteps: [
      'Đọc chậm "sì" (cười nhẹ, lưỡi thẳng) rồi cuộn đầu lưỡi lên ngay để đọc "shì".',
      'Ngậm một ngón tay hờ trước miệng: "chī" thổi hơi mạnh hơn "zhī".'
    ]
  },
  nasal_final: {
    id: 'nasal_final',
    lang: 'zh',
    label: 'Âm mũi cuối (-n / -ng)',
    shortLabel: 'Âm mũi',
    emoji: '👃',
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
    color: '#fbbf24',
    mouthGuideVi: 'Với vần "-n": kết thúc bằng cách chạm đầu lưỡi lên lợi trên, miệng hẹp. Với vần "-ng": hạ đầu lưỡi, nâng cuống lưỡi ra sau và mở khoang mũi ngân vang.',
    drillPairs: ['sēn / sēng', 'xīn / xīng', 'fēn / fēng', 'shēn / shēng'],
    quickFixSteps: [
      'Đặt tay lên cánh mũi khi ngân "-ng" — bạn phải thấy độ rung rõ rệt ở gốc mũi.',
      'Chặn nhẹ âm "-n" sớm và dứt khoát hơn để không kéo dài thành "-ng".'
    ]
  },
  nl_confusion: {
    id: 'nl_confusion',
    lang: 'both',
    label: 'Nhầm phụ âm (n / l / r)',
    shortLabel: 'n / l / r',
    emoji: '🔁',
    badgeCls: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200',
    color: '#22d3ee',
    mouthGuideVi: 'Âm "n": luồng hơi đi qua mũi (chạm lưỡi vào lợi trên và ngân). Âm "l": hơi thoát qua hai bên mép lưỡi. Âm "r" tiếng Anh: không chạm lưỡi vào vòm miệng, môi hơi chu.',
    drillPairs: ['lǎo / nǎo', 'light / night', 'right / light', 'lái / nái'],
    quickFixSteps: [
      'Bịt nhẹ mũi khi đọc thử: nếu âm "n" bị tắc còn "l" vẫn thoát tiếng là đặt đúng chỗ.',
      'Với "r" tiếng Anh, uốn đầu lưỡi lơ lửng giữa miệng và chu nhẹ môi trước khi mở ra nguyên âm.'
    ]
  },
  tone_contour: {
    id: 'tone_contour',
    lang: 'zh',
    label: 'Thanh điệu Hán ngữ & Biến điệu',
    shortLabel: 'Thanh điệu',
    emoji: '🎵',
    badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200',
    color: '#e879f9',
    mouthGuideVi: 'Thanh 1 (55): cao, ngang đều. Thanh 2 (35): vút lên dứt khoát. Thanh 3 (214): trầm sâu xuống rồi mới móc nhẹ lên (gặp hai thanh 3 liền nhau thì chữ trước đọc như thanh 2!). Thanh 4 (51): giáng mạnh, ngắn gọn.',
    drillPairs: ['mā / má / mǎ / mà', 'nǐ hǎo → ní hǎo', 'bú shì / bù hǎo', 'mǎi / mài'],
    quickFixSteps: [
      'Dùng ngón tay vẽ đường cao độ trong không khí khi đọc từng chữ để cơ cổ họng nhớ biên độ.',
      'Chú ý biến điệu của "一" (yī) và "不" (bù) trước thanh 4 luôn đổi lên thanh 2.'
    ]
  },
  j_q_x_umlaut: {
    id: 'j_q_x_umlaut',
    lang: 'zh',
    label: 'Âm mặt lưỡi (j / q / x) & ü',
    shortLabel: 'j/q/x & ü',
    emoji: '💋',
    badgeCls: 'bg-pink-500/20 border-pink-400/50 text-pink-200',
    color: '#f472b6',
    mouthGuideVi: 'Khi đọc j/q/x: kéo nhẹ khóe miệng sang hai bên, mặt lưỡi nâng sát ngạc cứng. Với âm "ü": giữ lưỡi ở vị trí chữ "i" nhưng chu tròn môi như đang huýt sáo.',
    drillPairs: ['qù / jù', 'xué / jué', 'yǔ / yǐ', 'lǜ / lù'],
    quickFixSteps: [
      'Đọc kéo dài chữ "i" rồi giữ nguyên vị trí lưỡi và từ từ chu môi lại → ra đúng âm "ü".',
      'Với "q" bật luồng hơi mạnh và sắc hơn "j"; âm "x" nghe mảnh hơn "sh".'
    ]
  },
  aspiration: {
    id: 'aspiration',
    lang: 'both',
    label: 'Thiếu bật hơi (p / t / k / q / ch / c)',
    shortLabel: 'Bật hơi',
    emoji: '💨',
    badgeCls: 'bg-sky-500/20 border-sky-400/50 text-sky-200',
    color: '#38bdf8',
    mouthGuideVi: 'Cầm một tờ giấy mỏng trước miệng cách 5cm: khi đọc p, t, k (Anh) hoặc p, t, k, q, ch, c (Trung), giấy phải bay bật ra rõ rệt; còn b, d, g, j, zh, z giấy đứng yên.',
    drillPairs: ['bà / pà', 'dà / tà', 'gē / kē', 'pin / bin'],
    quickFixSteps: [
      'Nén hơi nhẹ phía sau điểm khép (môi hoặc lưỡi) trong tích tắc rồi giải phóng mạnh.',
      'Thử đọc phóng đại hơi 3 lần liên tiếp trước khi quay lại nhịp nói tự nhiên.'
    ]
  },
  missing_ending: {
    id: 'missing_ending',
    lang: 'en',
    label: 'Nuốt âm đuôi tiếng Anh (-s/-ed/-t/-k/-d)',
    shortLabel: 'Âm đuôi',
    emoji: '🔚',
    badgeCls: 'bg-orange-500/20 border-orange-400/50 text-orange-200',
    color: '#fb923c',
    mouthGuideVi: 'Tiếng Việt không có phụ âm bật/xì cuối từ, nên học viên Việt rất dễ nuốt đuôi -s, -z, -ed, -t, -d, -k, -p. Hãy luôn hoàn tất động tác khép/xì của phụ âm cuối trước khi sang từ kế.',
    drillPairs: ['rice / right / ride', 'works / work', 'wanted / want', 'back / bag'],
    quickFixSteps: [
      'Gạch chân chữ cái cuối từ và cố ý đọc to/rõ âm đuôi hơn bình thường 20%.',
      'Khi từ sau bắt đầu bằng nguyên âm, nối âm đuôi sang luôn (e.g. "pick it up" → pi-ki-tup).'
    ]
  },
  th_sound: {
    id: 'th_sound',
    lang: 'en',
    label: 'Âm th (/θ/ và /ð/)',
    shortLabel: 'Âm th',
    emoji: '🦷',
    badgeCls: 'bg-violet-500/20 border-violet-400/50 text-violet-200',
    color: '#a78bfa',
    mouthGuideVi: 'Đặt nhẹ đầu lưỡi ló ra giữa hai hàm răng trên và dưới, thổi hơi liên tục qua khe răng. Với /θ/ (think) dây thanh không rung; với /ð/ (this) rung nhẹ cổ họng. Tuyệt đối không đọc thành "thờ/đờ/tờ" tiếng Việt.',
    drillPairs: ['think / sink', 'three / tree', 'this / dis', 'thank / tank'],
    quickFixSteps: [
      'Soi gương thấy rõ đầu lưỡi chạm nhẹ răng trên trước khi phát hơi.',
      'Chạm tay lên cổ họng để phân biệt /θ/ (không rung) và /ð/ (rung).'
    ]
  },
  en_fricative_pair: {
    id: 'en_fricative_pair',
    lang: 'en',
    label: 'Phụ âm xát & rung (s/ʃ, ch/j, f/v/w)',
    shortLabel: 's/ʃ & f/v',
    emoji: '🎙️',
    badgeCls: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200',
    color: '#818cf8',
    mouthGuideVi: 'Âm /ʃ/ (she): chu môi tròn như ra hiệu giữ im lặng "suỵt". Âm /s/ (see): kéo ngang khóe môi. Âm /f/ và /v/: răng trên chạm nhẹ môi dưới (không chu môi như /w/).',
    drillPairs: ['she / see', 'cheap / jeep', 'very / wary', 'fan / pan'],
    quickFixSteps: [
      'Đọc kéo dài /ʃʃʃ/ với môi chu tròn rồi chuyển sang "she / shop / should".',
      'Để răng trên cắn hờ môi dưới tạo tiếng rung rõ khi đọc /v/ trong "very / live / save".'
    ]
  },
  vowel_clarity: {
    id: 'vowel_clarity',
    lang: 'en',
    label: 'Độ dài nguyên âm & khẩu hình (iː/ɪ, æ/e)',
    shortLabel: 'Nguyên âm',
    emoji: '⭕',
    badgeCls: 'bg-teal-500/20 border-teal-400/50 text-teal-200',
    color: '#2dd4bf',
    mouthGuideVi: 'Nguyên âm dài (/iː/, /uː/, /ɑː/) kéo dài hơn và căng cơ miệng; nguyên âm ngắn (/ɪ/, /ʊ/, /e/) dứt khoát và thả lỏng hàm. Âm /æ/ (cat) mở rộng hàm hơn hẳn /e/ (bed).',
    drillPairs: ['sheep / ship', 'pool / pull', 'bad / bed', 'seat / sit'],
    quickFixSteps: [
      'Tách cặp từ đối lập và vỗ tay: 2 nhịp cho âm dài ("shee-eep"), 1 nhịp gọn cho âm ngắn ("ship").',
      'Mở rộng cằm xuống sâu hơn khi gặp chữ "a" âm /æ/ như "cat, map, black".'
    ]
  },
  word_stress: {
    id: 'word_stress',
    lang: 'both',
    label: 'Trọng âm từ & Ngữ điệu câu (Prosody)',
    shortLabel: 'Ngữ điệu',
    emoji: '📈',
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    color: '#34d399',
    mouthGuideVi: 'Âm tiết mang trọng âm phải ĐỌC TO HƠN – CAO HƠN – DÀI HƠN các âm tiết còn lại; âm tiết không nhấn giảm nhẹ về /ə/. Cuối câu hỏi Yes/No lên giọng, câu trần thuật & Wh- hạ giọng.',
    drillPairs: ['PRE-sent / pre-SENT', 'RE-cord / re-CORD', 'im-POR-tant', 'de-VE-lop'],
    quickFixSteps: [
      'Gõ bàn mạnh đúng vào âm tiết nhấn trọng âm khi đọc theo tốc độ 0.7×.',
      'Giữ ngữ điệu tự nhiên như đang kể chuyện, tránh đọc đều đều từng chữ rời rạc.'
    ]
  },
  fluency_pace: {
    id: 'fluency_pace',
    lang: 'both',
    label: 'Tốc độ nói, Ngắt nhịp & Độ rõ mic',
    shortLabel: 'Trôi chảy',
    emoji: '⚡',
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
    color: '#f59e0b',
    mouthGuideVi: 'Nói chậm hơn 10% và liền mạch theo từng cụm nghĩa (chunking) thay vì khựng giữa từng chữ đơn lẻ. Giữ mic cách miệng khoảng 15–20cm để không bị vỡ hơi hoặc lẫn ồn.',
    drillPairs: ['Cụm 3–4 từ', 'Lấy hơi đầu câu', '0.7× → 1.0×'],
    quickFixSteps: [
      'Đọc thầm cả câu 1 lượt để chia dấu "/" ngắt hơi theo cụm nghĩa trước khi thu âm.',
      'Giữ âm lượng ổn định từ chữ đầu đến chữ cuối, tránh tụt giọng cuối câu.'
    ]
  },
  missing_word: {
    id: 'missing_word',
    lang: 'both',
    label: 'Đọc thiếu từ / Sót âm tiết',
    shortLabel: 'Sót từ',
    emoji: '🔎',
    badgeCls: 'bg-rose-500/20 border-rose-400/50 text-rose-200',
    color: '#f43f5e',
    mouthGuideVi: 'Có một hoặc nhiều chữ/từ bị lướt qua hoặc máy không nghe rõ. Hãy chỉ tay theo từng từ khi luyện ở tốc độ chậm 0.7× rồi tăng dần lên nhịp chuẩn.',
    drillPairs: ['Chỉ từng chữ', 'Nghe 0.7×', 'Đọc trọn câu'],
    quickFixSteps: [
      'Bấm vào từng thẻ chữ màu đỏ bên dưới để nghe phát âm chậm riêng chữ bị sót.',
      'Hít hơi nhẹ trước khi nói để không hụt hơi bỏ mất từ cuối câu.'
    ]
  },
  vi_tone_diff: {
    id: 'vi_tone_diff',
    lang: 'both',
    label: 'Lệch dấu thanh / Âm sắc',
    shortLabel: 'Lệch dấu',
    emoji: '🎼',
    badgeCls: 'bg-purple-500/20 border-purple-400/50 text-purple-200',
    color: '#c084fc',
    mouthGuideVi: 'Cao độ hoặc dấu thanh chưa khớp với mẫu chuẩn. So sánh trực tiếp bản ghi giọng bạn với giọng mẫu để chỉnh ngay vị trí cao–thấp.',
    drillPairs: ['Nghe mẫu', 'Đọc đuổi theo', 'So sánh A/B'],
    quickFixSteps: [
      'Bật nghe chậm 0.7× và nhại lại đồng thời (shadowing) 2 lần.',
      'Đọc lại không nhìn chữ Việt phiên âm để tránh ảnh hưởng dấu tiếng Việt.'
    ]
  }
});

/**
 * Diagnose WHY a pronunciation attempt scored below target (< 85) and return structured
 * phonetic root-cause errors, weak tokens, mouth-position fix guide, minimal pairs & drill steps.
 */
export function diagnosePronunciationAttempt({
  expectedText = '',
  transcript = '',
  lang = 'en',
  score = 0,
  rubric = null,
  charBreakdown = [],
  weakUnits = [],
  coachingTips = []
} = {}) {
  const isZh = lang === 'zh' || /[\u4e00-\u9fff]/.test(expectedText);
  const expLower = String(expectedText || '').toLowerCase();
  const safeScore = Math.max(0, Math.min(100, Math.round(Number(score) || 0)));
  const codes = new Set();

  // 1. Collect explicit reason tags from Whisper / local speech breakdown engine
  if (Array.isArray(charBreakdown)) {
    for (const item of charBreakdown) {
      if (!item || item.status === 'match') continue;
      if (item.reason === 'retroflex') codes.add('retroflex');
      else if (item.reason === 'nasal_final') codes.add('nasal_final');
      else if (item.reason === 'nl_confusion') codes.add('nl_confusion');
      else if (item.reason === 'missing_ending') codes.add('missing_ending');
      else if (item.reason === 'vi_tone_diff') codes.add('vi_tone_diff');
      else if (item.status === 'miss') codes.add('missing_word');
    }
  }

  // 2. Inspect rubric axes for systemic weakness (< 72)
  if (rubric && typeof rubric === 'object') {
    if (Number(rubric.prosody) > 0 && Number(rubric.prosody) < 74) {
      codes.add(isZh ? 'tone_contour' : 'word_stress');
    }
    if (Number(rubric.fluency) > 0 && Number(rubric.fluency) < 70) {
      codes.add('fluency_pace');
    }
    if (Number(rubric.completeness) > 0 && Number(rubric.completeness) < 72) {
      codes.add('missing_word');
    }
    if (Number(rubric.clarity) > 0 && Number(rubric.clarity) < 72) {
      codes.add(isZh ? 'aspiration' : 'vowel_clarity');
    }
  }

  // 3. Phonetic pattern scan on expectedText (handles cases where offline engine didn't tag reasons)
  const weakTokenPinyins = [];
  if (Array.isArray(charBreakdown)) {
    charBreakdown.forEach((it) => {
      if (it && it.status !== 'match' && it.pinyin) weakTokenPinyins.push(String(it.pinyin).toLowerCase());
    });
  }
  const pyBlob = weakTokenPinyins.join(' ');
  if (isZh) {
    if (/(^|\s)(zh|ch|sh|r)/.test(pyBlob)) codes.add('retroflex');
    if (/(ang|eng|ing|ong|an|en|in)(\d|\s|$)/.test(pyBlob)) codes.add('nasal_final');
    if (/(^|\s)(j|q|x)|ü|v/.test(pyBlob)) codes.add('j_q_x_umlaut');
    if (/(^|\s)(p|t|k|q|ch|c)/.test(pyBlob)) codes.add('aspiration');
    if (/(^|\s)(n|l)/.test(pyBlob)) codes.add('nl_confusion');
    if (codes.size === 0 || safeScore < 72) codes.add('tone_contour');
  } else {
    const words = expLower.replace(/[^a-z'\s-]/g, ' ').split(/\s+/).filter(Boolean);
    const hasMissingTarget = Array.isArray(charBreakdown)
      ? charBreakdown.filter((it) => it && it.status !== 'match').map((it) => String(it.char || '').toLowerCase())
      : words;
    const scanPool = hasMissingTarget.length > 0 ? hasMissingTarget : words;

    if (scanPool.some((w) => /(s|ed|t|d|k|p|z)$/.test(w) && w.length >= 3)) codes.add('missing_ending');
    if (scanPool.some((w) => w.includes('th'))) codes.add('th_sound');
    if (scanPool.some((w) => /sh|ch|j|v|f/.test(w))) codes.add('en_fricative_pair');
    if (scanPool.some((w) => /[rl]/.test(w))) codes.add('nl_confusion');
    if (scanPool.some((w) => /ee|ea|oo|ai|au|i|a/.test(w))) codes.add('vowel_clarity');
    if (codes.size === 0 || words.some((w) => w.length >= 7)) codes.add('word_stress');
  }

  // Prioritize specific phoneme/articulation errors over broad rubric scores
  const PHONEME_PRIORITY = [
    'retroflex', 'nasal_final', 'j_q_x_umlaut', 'tone_contour', 'aspiration',
    'missing_ending', 'th_sound', 'en_fricative_pair', 'nl_confusion', 'vowel_clarity',
    'vi_tone_diff', 'word_stress', 'fluency_pace', 'missing_word'
  ];
  const orderedIds = Array.from(codes)
    .filter((id) => PRONUNCIATION_ERROR_META[id])
    .sort((a, b) => PHONEME_PRIORITY.indexOf(a) - PHONEME_PRIORITY.indexOf(b));
  const primaryId = orderedIds[0] || (isZh ? 'tone_contour' : 'missing_ending');
  const primaryMeta = PRONUNCIATION_ERROR_META[primaryId];

  // Collect weak tokens cleanly
  const weakTokens = [];
  const seenTok = new Set();
  if (Array.isArray(charBreakdown)) {
    charBreakdown.forEach((it) => {
      if (!it || it.status === 'match') return;
      const t = String(it.char || it.unit || '').trim();
      if (!t || seenTok.has(t.toLowerCase())) return;
      seenTok.add(t.toLowerCase());
      weakTokens.push({
        token: t,
        pinyin: String(it.pinyin || '').trim(),
        status: it.status === 'close' ? 'close' : 'miss',
        reason: it.reason || ''
      });
    });
  }
  if (weakTokens.length === 0 && Array.isArray(weakUnits)) {
    weakUnits.slice(0, 10).forEach((u) => {
      const t = String(u?.unit || u || '').trim();
      if (!t || seenTok.has(t.toLowerCase())) return;
      seenTok.add(t.toLowerCase());
      weakTokens.push({ token: t, pinyin: String(u?.pinyin || '').trim(), status: 'miss', reason: '' });
    });
  }

  const severity = safeScore < 58 ? 'critical' : safeScore < 76 ? 'moderate' : 'minor';
  const severityLabel = severity === 'critical' ? 'Cần sửa ngay' : severity === 'moderate' ? 'Cần luyện thêm' : 'Sắp chuẩn';
  const combinedTips = Array.from(new Set([...(primaryMeta.quickFixSteps || []), ...(Array.isArray(coachingTips) ? coachingTips.filter(Boolean) : [])])).slice(0, 4);

  const summaryVi = transcript
    ? `Máy nhận diện "${transcript}" (${safeScore}/100) thay vì "${expectedText}" — lỗi trọng tâm: ${primaryMeta.label}.`
    : `Chưa đạt ngưỡng chuẩn (${safeScore}/100) cho "${expectedText}" — lỗi trọng tâm: ${primaryMeta.label}.`;

  return {
    primaryErrorId: primaryId,
    primaryErrorLabel: primaryMeta.label,
    primaryErrorShort: primaryMeta.shortLabel,
    primaryErrorEmoji: primaryMeta.emoji,
    primaryErrorBadgeCls: primaryMeta.badgeCls,
    primaryColor: primaryMeta.color,
    errorCodes: orderedIds.slice(0, 6),
    weakTokens: weakTokens.slice(0, 16),
    mouthGuideVi: primaryMeta.mouthGuideVi,
    drillPairs: primaryMeta.drillPairs,
    quickFixSteps: combinedTips,
    summaryVi,
    severity,
    severityLabel
  };
}
