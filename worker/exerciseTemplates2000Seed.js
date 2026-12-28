/**
 * exerciseTemplates2000Seed.js — Exact 2,000 Structured Bilingual Sample Exercises for SQLite (v123)
 *
 * Stored & indexed inside Cloudflare Durable Object SQLite (`exercise_templates_2000`)
 * so Teachers can filter, preview & assign ultra-detailed homework directly from SQLite,
 * and Students can practice & submit directly for Teacher grading!
 *
 * Distribution:
 *  - 1,000 English exercises (Pre-A1 · A1 · A2 · B1 · B2 · IELTS · TOEIC · VSTEP · Cambridge · IPA)
 *  - 1,000 Chinese HSK exercises (HSK 1 · HSK 2 · HSK 3 · HSK 4 · HSK 5 · HSK 6 · HSK 7-9 · Pinyin · Hanzi · Dialogue)
 *  - Deterministic, zero-duplicate IDs, codes & prompts; every item has 4 choices + Vietnamese explanation.
 */

const EN_LEVELS = [
  'Pre-A1', 'A1', 'A2', 'B1', 'B2',
  'IELTS', 'TOEIC', 'VSTEP', 'Cambridge', 'IPA'
];

const ZH_LEVELS = [
  'HSK 1', 'HSK 2', 'HSK 3', 'HSK 4', 'HSK 5',
  'HSK 6', 'HSK 7-9', 'Pinyin', 'Hanzi', 'Dialogue'
];

const EN_TOPICS = [
  { id: 'daily_life', label: 'Giao Tiếp Hằng Ngày', words: [
    ['morning', '/ˈmɔː.nɪŋ/', 'buổi sáng', 'I greet my teacher every _______ before class.'],
    ['breakfast', '/ˈbrek.fəst/', 'bữa sáng', 'Eating a healthy _______ boosts memory at school.'],
    ['schedule', '/ˈskedʒ.uːl/', 'thời khóa biểu', 'Let us check our weekly study _______ together.'],
    ['notebook', '/ˈnəʊt.bʊk/', 'quyển vở ghi chép', 'Write every new idiom cleanly in your _______.'],
    ['polite', '/pəˈlaɪt/', 'lịch sự', 'Using "Could you please" sounds warm and _______.'],
    ['punctual', '/ˈpʌŋk.tʃu.əl/', 'đúng giờ', 'Being _______ shows respect for your teammates.'],
    ['grateful', '/ˈɡreɪt.fəl/', 'biết ơn', 'She felt deeply _______ for her mentor’s feedback.'],
    ['routine', '/ruːˈtiːn/', 'thói quen đều đặn', 'A 20-minute daily reading _______ builds fluency.'],
    ['concentrate', '/ˈkɒn.sən.treɪt/', 'tập trung', 'Turn on Do-Not-Disturb mode to _______ better.'],
    ['curious', '/ˈkjʊə.ri.əs/', 'ham học hỏi', 'Children who stay _______ discover solutions faster.']
  ]},
  { id: 'school_academy', label: 'Trường Học & Học Thuật', words: [
    ['library', '/ˈlaɪ.brər.i/', 'thư viện', 'We borrowed three illustrated science books from the _______.'],
    ['experiment', '/ɪkˈsper.ɪ.mənt/', 'thí nghiệm', 'Our lab _______ proved how plants absorb sunlight.'],
    ['dictionary', '/ˈdɪk.ʃən.ər.i/', 'từ điển', 'Check the IPA pronunciation inside the bilingual _______.'],
    ['assignment', '/əˈsaɪn.mənt/', 'bài tập được giao', 'Remember to submit your homework _______ before 8 PM.'],
    ['presentation', '/ˌprez.ənˈteɪ.ʃən/', 'bài thuyết trình', 'Her bilingual _______ earned applause from the entire class.'],
    ['curriculum', '/kəˈrɪk.jə.ləm/', 'chương trình học', 'Our academy _______ integrates English and HSK 3.0.'],
    ['scholarship', '/ˈskɒl.ə.ʃɪp/', 'học bổng', 'Consistent Band 8.0 scores open international _______ doors.'],
    ['hypothesis', '/haɪˈpɒθ.ə.sɪs/', 'giả thuyết khoa học', 'Scientists test every _______ using careful observation.'],
    ['summarize', '/ˈsʌm.ə.raɪz/', 'tóm tắt ý chính', 'Try to _______ the entire passage in two crisp sentences.'],
    ['diligent', '/ˈdɪl.ɪ.dʒənt/', 'chăm chỉ, cần mẫn', 'Every _______ learner improves noticeably within one month.']
  ]},
  { id: 'travel_world', label: 'Du Lịch & Khám Phá', words: [
    ['boarding', '/ˈbɔː.dɪŋ/', 'lên máy bay', 'Please keep your _______ pass ready at Gate 12.'],
    ['itinerary', '/aɪˈtɪn.ər.ər.i/', 'lịch trình chuyến đi', 'The tour guide emailed our three-day _______ last night.'],
    ['luggage', '/ˈlʌɡ.ɪdʒ/', 'hành lý', 'Tag your _______ clearly with your name and phone number.'],
    ['compass', '/ˈkʌm.pəs/', 'la bàn', 'Explorers relied on a magnetic _______ to cross the ocean.'],
    ['destination', '/ˌdes.tɪˈneɪ.ʃən/', 'điểm đến', 'Da Nang is a welcoming coastal _______ for families.'],
    ['currency', '/ˈkʌr.ən.si/', 'tiền tệ', 'Check the exchange rate before converting foreign _______.'],
    ['souvenir', '/ˌsuː.vəˈnɪər/', 'quà lưu niệm', 'He bought a silk lantern as a _______ from Hoi An.'],
    ['departure', '/dɪˈpɑː.tʃər/', 'giờ khởi hành', 'The train _______ was announced five minutes early.'],
    ['landmark', '/ˈlænd.mɑːk/', 'danh thắng nổi tiếng', 'The Temple of Literature is an iconic cultural _______.'],
    ['panorama', '/ˌpæn.əˈrɑː.mə/', 'toàn cảnh rộng lớn', 'From the summit, we admired a sweeping mountain _______.']
  ]},
  { id: 'science_tech', label: 'Khoa Học & Công Nghệ', words: [
    ['galaxy', '/ˈɡæl.ək.si/', 'thiên hà', 'Billions of shining stars orbit within our spiral _______.'],
    ['algorithm', '/ˈæl.ɡə.rɪ.ðəm/', 'thuật toán', 'A smart spaced-repetition _______ schedules timely reviews.'],
    ['renewable', '/rɪˈnjuː.ə.bəl/', 'năng lượng tái tạo', 'Solar and wind power are clean _______ energy sources.'],
    ['satellite', '/ˈsæt.əl.aɪt/', 'vệ tinh', 'A weather _______ tracks tropical storms across the sea.'],
    ['telescope', '/ˈtel.ɪ.skəʊp/', 'kính thiên văn', 'Through the _______, Saturn’s luminous rings looked crystal clear.'],
    ['ecosystem', '/ˈiː.kəʊˌsɪs.təm/', 'hệ sinh thái', 'Coral reefs support a rich marine _______ of colorful fish.'],
    ['innovation', '/ˌɪn.əˈveɪ.ʃən/', 'đổi mới sáng tạo', 'AI voice coaching represents a major EdTech _______.'],
    ['prototype', '/ˈprəʊ.tə.taɪp/', 'nguyên mẫu thử nghiệm', 'The robotics club tested their solar car _______ today.'],
    ['bandwidth', '/ˈbænd.wɪtθ/', 'băng thông mạng', 'Efficient compression saves mobile _______ for rural learners.'],
    ['sustainable', '/səˈsteɪ.nə.bəl/', 'bền vững thân thiện', 'Refillable bottles promote a greener, more _______ campus.']
  ]},
  { id: 'grammar_pro', label: 'Ngữ Pháp & Đề Thi Chuẩn', words: [
    ['although', '/ɔːlˈðəʊ/', 'mặc dù (+ mệnh đề)', '_______ it rained heavily, every student arrived smiling.'],
    ['however', '/haʊˈev.ər/', 'tuy nhiên (trạng từ nối)', 'The draft looked neat; _______, two verbs needed correction.'],
    ['therefore', '/ˈðeə.fɔːr/', 'vì vậy, do đó', 'She practiced aloud daily; _______, her IELTS Speaking soared.'],
    ['whereas', '/weərˈæz/', 'trong khi đó (đối lập)', 'Solar output peaks at noon, _______ wind blows strongest at night.'],
    ['despite', '/dɪˈspaɪt/', 'bất chấp (+ cụm danh từ)', '_______ the tight deadline, the team delivered spotless work.'],
    ['unless', '/ənˈles/', 'trừ khi (= if not)', 'You cannot unlock the final chest _______ you solve all riddles.'],
    ['whenever', '/wenˈev.ər/', 'bất cứ khi nào', 'Press the crystal speaker button _______ you need audio help.'],
    ['furthermore', '/ˌfɜː.ðəˈmɔːr/', 'hơn nữa (bổ sung)', 'Reading widens vocabulary; _______, it strengthens empathy.'],
    ['meanwhile', '/ˈmiːn.waɪl/', 'trong lúc đó', 'The teacher prepared slides; _______, students reviewed flashcards.'],
    ['consequently', '/ˈkɒn.sɪ.kwənt.li/', 'kết quả là', 'Traffic eased after metro expansion; _______, commute times dropped.']
  ]}
];

const ZH_TOPICS = [
  { id: 'zh_greeting', label: 'Giao Tiếp & Đời Sống HSK', words: [
    ['你好', 'nǐ hǎo', 'xin chào', '每天进教室前，我都会笑着对老师说「_______」！'],
    ['谢谢', 'xièxie', 'cảm ơn', '收到同学借给我的词典时，我真诚地说「_______」。'],
    ['朋友', 'péngyou', 'bạn bè', '我们在双语学院结识了许多热爱学习的好_______。'],
    ['时间', 'shíjiān', 'thời gian', '合理安排每天的复习_______，成绩就会稳步提高。'],
    ['高兴', 'gāoxìng', 'vui vẻ', '看到老师发来的满分评语，全家人都非常_______。'],
    ['准备', 'zhǔnbèi', 'chuẩn bị', '明天上午有听力测验，今晚我已经做好充分_______。'],
    ['习惯', 'xíguàn', 'thói quen', '每天睡前朗读十分钟中文是一个极好的学习_______。'],
    ['关心', 'guānxīn', 'quan tâm', '父母和老师一直非常_______孩子们的成长进度。'],
    ['礼貌', 'lǐmào', 'lễ phép', '和长辈说话使用「您」字显得格外有_______。'],
    ['认真', 'rènzhēn', 'nghiêm túc, chăm chú', '她在考场里_______听完每一段对话后再作答。']
  ]},
  { id: 'zh_study', label: 'Học Tập & Kho Đề CTI 3.0', words: [
    ['图书馆', 'túshūguǎn', 'thư viện', '周末下午我喜欢去安静的_______阅读中文故事。'],
    ['练习', 'liànxí', 'luyện tập', '老师从两千道题库中精选了十道口语_______。'],
    ['成绩', 'chéngjì', 'thành tích, điểm số', '坚持打卡三十天后，她的模拟考试_______突破九十五分。'],
    ['词典', 'cídiǎn', 'từ điển', '遇到不认识的汉字时，可以马上查阅语音_______。'],
    ['作业', 'zuòyè', 'bài tập về nhà', '放学回家后先把老师布置的_______提交批改。'],
    ['语法', 'yǔfǎ', 'ngữ pháp', '掌握「把」字句和「被」字句是核心_______要点。'],
    ['发音', 'fāyīn', 'phát âm', '跟着标准普通话录音跟读，声调_______会越来越清晰。'],
    ['进步', 'jìnbù', 'tiến bộ', '成长曲线图清楚地记录了你每周的点滴_______。'],
    ['复习', 'fùxí', 'ôn tập', '错题本会自动提醒我们定期_______容易混淆的词语。'],
    ['目标', 'mùbiāo', 'mục tiêu', '这个学期我的小_______是通过 HSK 三级优秀线。']
  ]},
  { id: 'zh_travel', label: 'Du Lịch & Văn Hóa Phương Đông', words: [
    ['机场', 'jīchǎng', 'sân bay', '请提前两小时到达国际_______办理登机手续。'],
    ['高铁', 'gāotiě', 'tàu cao tốc', '坐_______去上海既平稳又准时，沿途风景如画。'],
    ['风景', 'fēngjǐng', 'phong cảnh', '清晨山顶云雾缭绕，_______美得像童话世界。'],
    ['文化', 'wénhuà', 'văn hóa', '学习语言的同时，我们也能领略深厚的东方_______。'],
    ['护照', 'hùzhào', 'hộ chiếu', '出国游学前务必检查_______是否在有效期内。'],
    ['地图', 'dìtú', 'bản đồ', '打开路线_______就能一眼看清各个学习站点。'],
    ['茶馆', 'cháguǎn', 'trà quán', '老街旁的_______里飘来阵阵清香的茉莉花茶味。'],
    ['传统', 'chuántǒng', 'truyền thống', '中秋节赏月吃月饼是温馨的家庭_______习俗。'],
    ['纪念品', 'jìniànpǐn', 'quà lưu niệm', '我给妈妈挑了一把绘有星空的折扇作为_______。'],
    ['出发', 'chūfā', 'xuất phát', '阳光正好，让我们背上书包快乐_______吧！']
  ]},
  { id: 'zh_science', label: 'Khoa Học & Vũ Trụ Huyền Bí', words: [
    ['宇宙', 'yǔzhòu', 'vũ trụ', '浩瀚的_______里藏着无数闪烁着星光的灵兽传说。'],
    ['科学', 'kēxué', 'khoa học', '用_______的间隔重复方法记忆词汇事半功倍。'],
    ['保护', 'bǎohù', 'bảo vệ', '开启勿扰模式能够有效_______考生的专注力。'],
    ['环保', 'huánbǎo', 'bảo vệ môi trường', '骑自行车上学是一种既健康又_______的出行方式。'],
    ['技术', 'jìshù', 'công nghệ, kỹ thuật', '高清音频降噪_______让每一句听力都清澈动听。'],
    ['探索', 'tànsuǒ', 'khám phá', '带着好奇心去_______未知的语言与星空世界。'],
    ['智慧', 'zhìhuì', 'trí tuệ', '多读书、勤思考能帮我们积累人生的_______。'],
    ['梦想', 'mèngxiǎng', 'ước mơ', '只要每天坚持一小步，远大的_______终会绽放。'],
    ['创新', 'chuàngxīn', 'đổi mới sáng tạo', '把游戏闯关融入课堂是一次精彩的教育_______。'],
    ['未来', 'wèilái', 'tương lai', '精通英中双语将为孩子打开通往_______的大门。']
  ]},
  { id: 'zh_connectors', label: 'Liên Từ & Cấu Trúc HSK 3–9', words: [
    ['虽然', 'suīrán', 'tuy rằng (...nhưng)', '_______这道题有点难度，但是她依然沉着解开了。'],
    ['因为', 'yīnwèi', 'bởi vì (...nên)', '_______每天坚持听录音，所以他的听力突飞猛进。'],
    ['不但', 'búdàn', 'không những (...mà còn)', '她_______英语流利，而且汉语声调也十分标准。'],
    ['无论', 'wúlùn', 'bất kể (...đều)', '_______遇到什么挑战，我们都要保持自信和耐心。'],
    ['如果', 'rúguǒ', 'nếu như (...thì)', '_______你有任何疑问，随时可以请教任课老师。'],
    ['只要', 'zhǐyào', 'chỉ cần (...là sẽ)', '_______按时完成每日练习，就一定能看见显著提升。'],
    ['已经', 'yǐjīng', 'đã', '同学们_______把今天的家庭作业全部提交给老师了。'],
    ['正在', 'zhèngzài', 'đang', '老师_______认真批改每位学生的语音朗读作业。'],
    ['终于', 'zhōngyú', 'cuối cùng cũng', '经过三个月的努力，小明_______拿到了满星徽章。'],
    ['竟然', 'jìngrán', 'không ngờ lại', '平时害羞的小华，今天在舞台上_______讲得如此精彩！']
  ]}
];

const SKILLS_ROTATION = ['vocabulary', 'grammar', 'reading', 'listening'];
const DIFFICULTIES = ['easy', 'medium', 'hard', 'master'];

const EN_TEMPLATES = [
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Complete the sentence with the most accurate word:\n"${w[3]}"`,
    subPrompt: `Ngữ cảnh ${lv} · Phiên âm chuẩn ${w[1]}`,
    mode: 'cloze'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Which English word matches the Vietnamese meaning "${w[2]}" (${w[1]})?`,
    subPrompt: `Từ vựng chuẩn ${lv} · Chọn từ chính xác nhất`,
    mode: 'meaning_to_word'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Choose the exact Vietnamese meaning of "${w[0]}" (${w[1]}) in academic context:`,
    subPrompt: `Câu mẫu: ${w[3].replace('_______', w[0])}`,
    mode: 'word_to_meaning'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Listening & Usage Check: Select the word pronounced ${w[1]} that completes:\n"${w[3]}"`,
    subPrompt: `Luyện nghe – nhận diện âm & nghĩa chuẩn ${lv}`,
    mode: 'listening_cloze'
  })
];

const ZH_TEMPLATES = [
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] 选择最恰当的词语填入括号：\n「${w[3]}」`,
    subPrompt: `Ngữ cảnh ${lv} · Gợi ý Pinyin: ${w[1]}`,
    mode: 'cloze'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Từ tiếng Trung nào mang nghĩa "${w[2]}" (Pinyin: ${w[1]})?`,
    subPrompt: `Nhận diện chữ Hán & thanh điệu chuẩn ${lv}`,
    mode: 'meaning_to_word'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] Chọn nghĩa tiếng Việt chính xác của từ「${w[0]}」(${w[1]}):`,
    subPrompt: `Câu mẫu: ${w[3].replace('_______', w[0])}`,
    mode: 'word_to_meaning'
  }),
  (w, lv, seq) => ({
    prompt: `[${lv} #${seq}] 听力与语境辨析：根据拼音「${w[1]}」选出填入句中的正确词语：\n「${w[3]}」`,
    subPrompt: `Luyện nghe & phản xạ thanh điệu chuẩn ${lv}`,
    mode: 'listening_cloze'
  })
];

function buildDeterministicOptions(allWords, currentIdx, isMeaningMode, correctSlot) {
  const target = allWords[currentIdx];
  const distractors = [];
  let step = 7;
  let cursor = (currentIdx + step) % allWords.length;
  const used = new Set([isMeaningMode ? target[2] : target[0]]);
  while (distractors.length < 3) {
    const cand = allWords[cursor];
    const val = isMeaningMode ? cand[2] : cand[0];
    if (!used.has(val)) {
      used.add(val);
      distractors.push(cand);
    }
    cursor = (cursor + 11) % allWords.length;
    step += 1;
    if (step > allWords.length * 2) break;
  }
  const slots = new Array(4);
  slots[correctSlot] = target;
  let dIdx = 0;
  for (let i = 0; i < 4; i += 1) {
    if (i === correctSlot) continue;
    slots[i] = distractors[dIdx++] || allWords[(currentIdx + i + 1) % allWords.length];
  }
  return slots.map((item, idx) => ({
    id: String.fromCharCode(65 + idx),
    text: isMeaningMode ? item[2] : item[0],
    phonetic: item[1]
  }));
}

/**
 * Generates EXACT 2,000 structured bilingual sample exercises (1,000 EN + 1,000 ZH)
 * for direct SQLite seeding inside `SystemAdminDO`.
 */
export function generate2000SqliteExerciseTemplates() {
  const rows = [];
  const allEnWords = EN_TOPICS.flatMap((t) => t.words.map((w) => ({ topic: t, word: w })));
  const allZhWords = ZH_TOPICS.flatMap((t) => t.words.map((w) => ({ topic: t, word: w })));
  const flatEn = allEnWords.map((x) => x.word);
  const flatZh = allZhWords.map((x) => x.word);

  // 1,000 English exercises: 50 base words × 5 level pairs × 4 templates = 1,000 unique items!
  let seq = 1;
  for (let i = 0; i < 1000; i += 1) {
    const wordIdx = i % allEnWords.length; // 0..49
    const passIdx = Math.floor(i / allEnWords.length); // 0..19
    const levelIdx = passIdx % EN_LEVELS.length; // 0..9
    const tplIdx = Math.floor(passIdx / 5) % EN_TEMPLATES.length; // 0..3
    const level = EN_LEVELS[levelIdx];
    const { topic, word } = allEnWords[wordIdx];
    const tpl = EN_TEMPLATES[tplIdx](word, level, i + 1);
    const isMeaningMode = tpl.mode === 'word_to_meaning';
    const correctIndex = (i * 3 + wordIdx) % 4;
    const options = buildDeterministicOptions(flatEn, wordIdx, isMeaningMode, correctIndex);
    const skill = SKILLS_ROTATION[(tplIdx + levelIdx) % SKILLS_ROTATION.length];
    const difficulty = DIFFICULTIES[Math.min(3, Math.floor(levelIdx / 2.5))];

    rows.push({
      id: `ex2000_en_${String(i + 1).padStart(4, '0')}`,
      seqNo: seq++,
      code: `EN-${String(i + 1).padStart(4, '0')}`,
      lang: 'en',
      level,
      category: topic.id,
      categoryLabel: topic.label,
      skill,
      difficulty,
      prompt: tpl.prompt,
      subPrompt: tpl.subPrompt,
      options,
      correctIndex,
      answerText: options[correctIndex].text,
      phonetic: word[1],
      explanationVi: `Đáp án đúng là "${options[correctIndex].text}" (${word[0]} ${word[1]} = ${word[2]}). Câu chuẩn: "${word[3].replace('_______', word[0])}"`,
      points: difficulty === 'master' ? 15 : difficulty === 'hard' ? 12 : 10
    });
  }

  // 1,000 Chinese HSK exercises: 50 base words × 20 passes = 1,000 unique items!
  for (let i = 0; i < 1000; i += 1) {
    const wordIdx = i % allZhWords.length;
    const passIdx = Math.floor(i / allZhWords.length);
    const levelIdx = passIdx % ZH_LEVELS.length;
    const tplIdx = Math.floor(passIdx / 5) % ZH_TEMPLATES.length;
    const level = ZH_LEVELS[levelIdx];
    const { topic, word } = allZhWords[wordIdx];
    const tpl = ZH_TEMPLATES[tplIdx](word, level, i + 1);
    const isMeaningMode = tpl.mode === 'word_to_meaning';
    const correctIndex = (i * 3 + wordIdx + 1) % 4;
    const options = buildDeterministicOptions(flatZh, wordIdx, isMeaningMode, correctIndex);
    const skill = SKILLS_ROTATION[(tplIdx + levelIdx) % SKILLS_ROTATION.length];
    const difficulty = DIFFICULTIES[Math.min(3, Math.floor(levelIdx / 2.5))];

    rows.push({
      id: `ex2000_zh_${String(i + 1).padStart(4, '0')}`,
      seqNo: seq++,
      code: `ZH-${String(i + 1).padStart(4, '0')}`,
      lang: 'zh',
      level,
      category: topic.id,
      categoryLabel: topic.label,
      skill,
      difficulty,
      prompt: tpl.prompt,
      subPrompt: tpl.subPrompt,
      options,
      correctIndex,
      answerText: options[correctIndex].text,
      phonetic: word[1],
      explanationVi: `Đáp án đúng là "${options[correctIndex].text}" (${word[0]} · ${word[1]} = ${word[2]}). Câu chuẩn: "${word[3].replace('_______', word[0])}"`,
      points: difficulty === 'master' ? 15 : difficulty === 'hard' ? 12 : 10
    });
  }

  return rows;
}
