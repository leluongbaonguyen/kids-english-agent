/**
 * examRulesGuideData.js — Exhaustive, Beginner-Friendly Master Guide & Official Rulebook
 * for ALL examination tracks in Kids Academy Pro:
 *   1. HSK 1–9 (Latest CTI HSK 3.0 Structure)
 *   2. IELTS (Cambridge / British Council / IDP — Academic & General Training)
 *   3. TOEIC L&R (ETS 7-Part + 25 Topics)
 *   4. VSTEP.3-5 (Vietnam MOET B1 / B2 / C1)
 *   5. Universal System Rules (Focused Segment Audio, 8-Tier Difficulty, Auto-Flow, .docx Export, Shortcuts)
 */

export const EXAM_GUIDE_TABS = [
  { id: 'overview', icon: '🗺️', shortLabel: 'Tổng Quan', title: 'Tổng Quan Dễ Hiểu Từ Số 0' },
  { id: 'hsk', icon: '🀄', shortLabel: 'HSK 1–9', title: 'Cấu Trúc HSK 1–9 (CTI 3.0)' },
  { id: 'ielts', icon: '🏆', shortLabel: 'IELTS', title: 'IELTS Quốc Tế (0.0–9.0)' },
  { id: 'toeic', icon: '💼', shortLabel: 'TOEIC', title: 'TOEIC 7-Part & 25 Topic' },
  { id: 'vstep', icon: '🇻🇳', shortLabel: 'VSTEP', title: 'VSTEP B1–C1 (MOET)' },
  { id: 'rules', icon: '⚖️', shortLabel: 'Quy Tắc', title: 'Luật Thi, Quy Đổi & FAQ' }
];

export const BEGINNER_WALKTHROUGH_STEPS = [
  {
    step: 1,
    icon: '🧭',
    title: 'Chọn đúng hệ thi & trình độ',
    summary: 'Nếu học tiếng Trung → chọn HSK 1–9. Nếu học tiếng Anh → chọn IELTS (du học/định cư), TOEIC (đi làm/giao tiếp công sở), hoặc VSTEP (tốt nghiệp ĐH/công chức Việt Nam).'
  },
  {
    step: 2,
    icon: '🔥',
    title: 'Chọn bậc độ khó (8 cấp)',
    summary: 'Mới bắt đầu hãy giữ mức Cơ Bản hoặc Tiêu Chuẩn (100% thời gian chuẩn). Khi quen cấu trúc mới tăng dần lên Cao Thủ → Địa Ngục → Siêu Cấp Vũ Trụ.'
  },
  {
    step: 3,
    icon: '🎧',
    title: 'Dùng chế độ Nghe "Theo Phần (Dừng)"',
    summary: 'Thay vì phát liền mạch gây ngợp, máy tự tách hội thoại thành từng trọng tâm (P1 → P2 → Hỏi), phát đúng 1 phần rồi tự DỪNG. Bạn nghe chắc xong mới bấm "Phát Tiếp"!'
  },
  {
    step: 4,
    icon: '⚡',
    title: 'Hiểu quy tắc trả lời & đồng hồ',
    summary: 'Khi thi thử có 2 chế độ: Luyện Tập (biết ngay đúng/sai, đọc đáp án, nghe thoải mái) và Thi Thật (giới hạn lượt nghe, ẩn Pinyin từ HSK 3+, đếm ngược từng phần thật).'
  },
  {
    step: 5,
    icon: '📊',
    title: 'Đọc báo cáo lỗi sai & làm lại thông minh',
    summary: 'Sau khi nộp bài, hệ thống tự phân loại bạn sai vì Nghe, Từ vựng, Ngữ pháp hay Áp lực giờ — và cho phép bấm 1 nút để làm lại RIÊNG câu sai hoặc kỹ năng yếu.'
  },
  {
    step: 6,
    icon: '📄',
    title: 'Xuất file Microsoft Word (.docx) thật',
    summary: 'Có thể tải 3 loại bản in chuẩn: Đề Thi Sạch (có phiếu trả lời trang cuối), Đáp Án & Tape Script giải thích, hoặc Báo Cáo Kết Quả Cá Nhân có tên và lớp của bạn.'
  }
];

export const SCORE_CONVERSION_MATRIX = [
  { cefr: 'A1', levelVi: 'Sơ cấp nhập môn', ielts: '2.0 – 2.5', toeic: '120 – 220', vstep: 'Bậc 1', hsk: 'HSK 1 (300 từ)' },
  { cefr: 'A2', levelVi: 'Sơ cấp giao tiếp', ielts: '3.0 – 3.5', toeic: '225 – 545', vstep: 'Bậc 2', hsk: 'HSK 2 (500 từ)' },
  { cefr: 'B1', levelVi: 'Trung cấp cơ bản', ielts: '4.0 – 5.0', toeic: '550 – 780', vstep: 'B1 (4.0–5.5)', hsk: 'HSK 3 (1,000 từ)' },
  { cefr: 'B2', levelVi: 'Trung cấp cao', ielts: '5.5 – 6.5', toeic: '785 – 940', vstep: 'B2 (6.0–8.0)', hsk: 'HSK 4–5 (2,000–3,600 từ)' },
  { cefr: 'C1', levelVi: 'Cao cấp học thuật', ielts: '7.0 – 8.0', toeic: '945 – 990', vstep: 'C1 (8.5–10.0)', hsk: 'HSK 6–7 (5,400–8,000 từ)' },
  { cefr: 'C2', levelVi: 'Thành thạo bản ngữ', ielts: '8.5 – 9.0', toeic: '990 Max', vstep: 'Bậc 6', hsk: 'HSK 8–9 (11,000 từ)' }
];

export const HSK_LEVEL_GUIDE_DETAILED = [
  {
    level: 1,
    code: 'HSK 1',
    stage: 'Sơ Đẳng · 初等',
    cefr: 'A1',
    vocab: '300 từ (chuẩn CTI 11/2025)',
    duration: '40 phút',
    maxScore: '200 điểm',
    passScore: '≥ 120 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    pinyinRule: 'Có Pinyin toàn bài (chưa thi viết tay)',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '15 phút', points: '100đ', desc: 'Nhận diện tranh/đồ vật đúng-sai, câu hỏi giao tiếp ngắn, hội thoại 2 lượt (giới thiệu tên, giờ giấc, thời tiết, mua sắm cơ bản).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '25 phút', points: '100đ', desc: 'Đọc câu kèm Pinyin, nối tranh, đối đáp A–B và chọn từ điền chỗ trống cơ bản. Nguyên tắc 认写分离: nhận biết trước, chưa bắt viết tay.' }
    ],
    tips: 'Nắm chắc 300 từ vựng cốt lõi, chữ số, thứ ngày tháng, đại từ nghi vấn (什么/谁/哪儿/几点) và tận dụng chế độ nghe 2 lần.'
  },
  {
    level: 2,
    code: 'HSK 2',
    stage: 'Sơ Đẳng · 初等',
    cefr: 'A2',
    vocab: '500 từ tích lũy',
    duration: '60 phút',
    maxScore: '200 điểm',
    passScore: '≥ 120 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    pinyinRule: 'Có Pinyin hỗ trợ',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '20 phút', points: '100đ', desc: 'Phán đoán đúng/sai qua hội thoại thực tế 2–4 lượt (quán ăn, đi taxi, bệnh viện, đặt vé).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '25 phút', points: '80đ', desc: 'Đọc đối thoại ngắn, câu so sánh 比, thời gian, phương hướng và điền từ vựng.' },
      { code: 'III', name: '书写 · Viết khởi đầu', time: '15 phút', points: '20đ', desc: 'Điểm mới HSK 3.0: bắt đầu kiểm tra sắp xếp từ thành câu chuẩn ngữ pháp & gõ chữ Hán đúng.' }
    ],
    tips: 'Chú ý cấu trúc so sánh (A 比 B + tính từ), trợ từ động thái 了 / 着 / 过 và kiểm soát lỗi đổi ý ở câu cuối bài nghe.'
  },
  {
    level: 3,
    code: 'HSK 3',
    stage: 'Sơ Đẳng · 初等',
    cefr: 'B1-',
    vocab: '1,000 từ tích lũy',
    duration: '85 phút',
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    pinyinRule: 'ẨN PINYIN trong giờ thi thật!',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '25 phút', points: '90đ', desc: 'Hội thoại dài hơn giữa 2–3 nhân vật (phỏng vấn, mua quần áo, đổi lịch hẹn, du lịch).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '30 phút', points: '90đ', desc: 'Không còn Pinyin! Phải đọc trực tiếp chữ Hán, nối câu hỏi–đáp, điền từ và đọc hiểu đoạn ngắn.' },
      { code: 'III', name: '书写 · Viết', time: '20 phút', points: '80đ', desc: 'Sắp xếp thành phần câu (把/被/bổ ngữ kết quả) và viết chữ Hán theo Pinyin cho sẵn.' },
      { code: 'IV', name: '口语 · HSKK Sơ cấp', time: '10 phút', points: '40đ', desc: 'Ghi âm nói đi kèm bắt buộc: nghe nhắc lại, trả lời nhanh câu hỏi ngắn bằng AI chấm phát âm.' }
    ],
    tips: 'Tập cai Pinyin càng sớm càng tốt! Ở chế độ Luyện Tập bạn có thể bật Pinyin để tra, nhưng khi Thi Thật hệ thống tự ẩn đúng chuẩn CTI.'
  },
  {
    level: 4,
    code: 'HSK 4',
    stage: 'Trung Đẳng · 中等',
    cefr: 'B1+ / B2-',
    vocab: '2,000 từ tích lũy',
    duration: '95 phút',
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '30 phút', points: '90đ', desc: 'Tốc độ tự nhiên Bắc Kinh, CHỈ NGHE 1 LƯỢT: phán đoán câu dài, hội thoại công sở & học đường.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '35 phút', points: '90đ', desc: 'Điền từ đúng ngữ cảnh, xếp thứ tự đoạn văn A–B–C và đọc hiểu suy luận.' },
      { code: 'III', name: '书写 · Viết', time: '20 phút', points: '80đ', desc: 'Xếp câu phức tạp & đặt câu hoàn chỉnh theo bức tranh + từ khóa cho sẵn.' },
      { code: 'IV', name: '口语 · HSKK Trung cấp', time: '10 phút', points: '40đ', desc: 'Nhắc lại câu dài, mô tả tranh & bày tỏ quan điểm ngắn.' }
    ],
    tips: 'Bước ngoặt quan trọng nhất: từ HSK 4 chỉ nghe 1 lượt. Hãy tập đọc trước 4 đáp án A–D và khoanh vùng từ khóa trước khi bấm phát.'
  },
  {
    level: 5,
    code: 'HSK 5',
    stage: 'Trung Đẳng · 中等',
    cefr: 'B2',
    vocab: '3,600 từ tích lũy',
    duration: '120 phút',
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '35 phút', points: '90đ', desc: 'Phóng sự ngắn, tọa đàm nghề nghiệp, câu chuyện văn hóa và quan điểm đa chiều.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '45 phút', points: '90đ', desc: 'Điền từ vào đoạn báo chí, xác định câu khuyết và đọc hiểu văn bản học thuật vừa.' },
      { code: 'III', name: '书写 · Viết đoạn', time: '30 phút', points: '80đ', desc: 'Sắp xếp câu + VIẾT ĐOẠN VĂN ~80 chữ bắt buộc dùng đủ 5 từ khóa đã cho.' },
      { code: 'IV', name: '口语 · HSKK Cao cấp', time: '10 phút', points: '40đ', desc: 'Kể lại nội dung đã nghe và trình bày quan điểm có lập luận.' }
    ],
    tips: 'Quản lý chặt 45 phút Đọc (mỗi bài đọc dài tối đa 4–5 phút) và luôn chừa 3 phút cuối kiểm tra đủ 5 từ khóa trong bài viết.'
  },
  {
    level: 6,
    code: 'HSK 6',
    stage: 'Trung Đẳng · 中等',
    cefr: 'C1-',
    vocab: '5,400 từ tích lũy',
    duration: '135 phút',
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '35 phút', points: '90đ', desc: 'Phỏng vấn chuyên gia, diễn thuyết, bài nói tốc độ cao nhiều từ đồng nghĩa.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '50 phút', points: '90đ', desc: 'Nổi tiếng khó với dạng TÌM CÂU BỆNH LÝ 语病 (sai ngữ pháp, thừa/thiếu thành phần, sai phối từ), điền cụm từ & đọc hiểu dài.' },
      { code: 'III', name: '书写 · 缩写 (Tóm tắt ẩn bài)', time: '40 phút', points: '80đ', desc: 'ĐỌC GHI NHỚ trong thời gian giới hạn → HỆ THỐNG ẨN BÀI GỐC → viết lại bài tóm tắt khách quan không đổi ý.' },
      { code: 'IV', name: '口语 · HSKK Cao cấp', time: '10 phút', points: '40đ', desc: 'Lập luận chuyên sâu vấn đề xã hội/kinh tế.' }
    ],
    tips: 'Với bài 语病: soi lần lượt 4 lớp (chủ–vị–tân → lượng từ/đại từ → liên từ → phủ định kép). Với bài 缩写: ghi nhớ nhân vật, sự kiện, diễn biến và kết cục.'
  },
  {
    level: 7,
    code: 'HSK 7–9',
    stage: 'Cao Đẳng · 一卷三级 (Chung 1 đề xếp 3 bậc)',
    cefr: 'C1+ → C2+',
    vocab: '11,000 từ tích lũy',
    duration: '200 phút',
    maxScore: 'IRT 0–100',
    passScore: '≥ 55đ (Bậc 7)',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe học thuật', time: '33 phút', points: '20đ', desc: 'Hội thảo khoa học, tranh luận kinh tế, phỏng vấn sâu nhiều giọng vùng.' },
      { code: 'II', name: '阅读 · Đọc & Biểu đồ', time: '50 phút', points: '25đ', desc: 'Văn bản nghiên cứu, trích dẫn học thuật & đọc bảng số liệu thống kê.' },
      { code: 'III', name: '书写 · Viết nghị luận', time: '55 phút', points: '20đ', desc: 'Phân tích biểu đồ/số liệu và viết bài nghị luận học thuật sâu.' },
      { code: 'IV', name: '翻译 · Dịch Việt ↔ Trung', time: '42 phút', points: '20đ', desc: 'Biên dịch và phiên dịch chuyên đề kinh tế, công nghệ, văn hóa.' },
      { code: 'V', name: '口语 · Khẩu ngữ chuyên sâu', time: '20 phút', points: '15đ', desc: 'Trình bày báo cáo & phản biện học thuật như thí sinh sau đại học.' }
    ],
    tips: 'Một đề duy nhất phân tầng 3 bậc theo điểm IRT: HSK 7 (C1), HSK 8 (C1+), HSK 9 (C2). Bắt buộc làm đều cả 5 kỹ năng, đặc biệt phần Dịch và Biểu đồ.'
  }
];

export const IELTS_GUIDE_SECTIONS = [
  {
    skill: 'Listening (Nghe)',
    icon: '🎧',
    duration: '30 phút',
    officialQ: '40 câu (4 Parts)',
    audioRule: 'Chỉ nghe 1 lần · Đa giọng UK / US / AU / IE',
    parts: [
      { part: 'Part 1', desc: 'Hội thoại đời sống (đặt khách sạn, đăng ký khóa học). Bẫy thường gặp: đánh vần tên, số điện thoại, giá tiền, ngày tháng đổi ý.' },
      { part: 'Part 2', desc: 'Độc thoại thông tin công cộng (bản đồ bảo tàng, hướng dẫn khu du lịch). Chú ý định vị trái/phải/đối diện.' },
      { part: 'Part 3', desc: 'Thảo luận học thuật 2–4 người (sinh viên & giảng viên). Chú ý phân biệt ai đồng ý/phản đối điều gì.' },
      { part: 'Part 4', desc: 'Bài giảng đại học chuyên sâu không ngắt nghỉ. Bắt buộc nhận diện từ đồng nghĩa (Paraphrase).' }
    ]
  },
  {
    skill: 'Reading (Đọc)',
    icon: '📖',
    duration: '60 phút',
    officialQ: '40 câu (3 Passages)',
    audioRule: 'Không có thời gian cộng thêm để chép đáp án',
    parts: [
      { part: 'TFNG vs YNNG', desc: 'TRUE/FALSE/NOT GIVEN dùng cho sự thật khách quan. YES/NO/NOT GIVEN dùng cho quan điểm tác giả. FALSE = mâu thuẫn trực tiếp; NOT GIVEN = bài không đề cập đủ để kết luận!' },
      { part: 'Matching Headings', desc: 'Đọc câu chủ đề đầu & cuối đoạn để bắt ý bao quát, tránh bị đánh lừa bởi 1 từ lặp lại.' },
      { part: 'Summary / Gap Fill', desc: 'Đọc kỹ giới hạn từ (NO MORE THAN TWO WORDS AND/OR A NUMBER) và kiểm tra đúng từ loại ngữ pháp.' }
    ]
  },
  {
    skill: 'Writing (Viết)',
    icon: '✍️',
    duration: '60 phút',
    officialQ: '2 Tasks (chiếm 1/3 + 2/3 điểm)',
    audioRule: 'Chấm 4 tiêu chí đều nhau 25% mỗi tiêu chí',
    parts: [
      { part: 'Task 1 (20 phút · ≥150 từ)', desc: 'Academic: Mô tả biểu đồ (Line/Bar/Pie/Table/Process/Map). General: Viết thư trang trọng / bán trang trọng / thân mật.' },
      { part: 'Task 2 (40 phút · ≥250 từ)', desc: 'Viết bài luận học thuật (Agree/Disagree, Discuss both views, Problem–Solution, Two-part question).' },
      { part: '4 Tiêu chí chấm', desc: 'TR/TA (Trả lời đúng trọng tâm) · CC (Mạch lạc, liên kết) · LR (Từ vựng đa dạng, chính xác) · GRA (Ngữ pháp chuẩn & linh hoạt).' }
    ]
  },
  {
    skill: 'Speaking (Nói)',
    icon: '🎙️',
    duration: '11–14 phút',
    officialQ: '3 Parts trực tiếp với giám khảo',
    audioRule: 'Chấm 4 tiêu chí: Fluency · Lexical · Grammar · Pronunciation',
    parts: [
      { part: 'Part 1 (4–5p)', desc: 'Phỏng vấn cá nhân quen thuộc (gia đình, sở thích, học tập, thời tiết).' },
      { part: 'Part 2 (3–4p)', desc: 'Cue Card: 1 phút chuẩn bị + 2 phút nói liên tục theo gợi ý.' },
      { part: 'Part 3 (4–5p)', desc: 'Thảo luận trừu tượng mở rộng từ chủ đề Part 2, cần đưa lý do + ví dụ thực tế.' }
    ]
  }
];

export const TOEIC_PARTS_7 = [
  { part: 'Part 1', skill: 'Listening', count: '6 câu (chuẩn 200Q)', type: 'Photographs (Mô tả ảnh)', tip: 'Nghe kỹ thì hiện tại tiếp diễn (is being + V3 vs is + V-ing) và loại trừ câu nói vật/người không có trong ảnh.' },
  { part: 'Part 2', skill: 'Listening', count: '25 câu', type: 'Question–Response (Hỏi–Đáp ngắn)', tip: 'Đề phòng từ đồng âm gây nhiễu & đáp án gián tiếp (ví dụ hỏi "Khi nào họp?" → "Hỏi quản lý nhé").' },
  { part: 'Part 3', skill: 'Listening', count: '39 câu (13 đoạn)', type: 'Conversations (Hội thoại 2–3 người)', tip: 'Đọc câu hỏi trước khi phát đoạn; đặc biệt chú ý câu hỏi ý định hàm ý và bảng biểu kèm theo.' },
  { part: 'Part 4', skill: 'Listening', count: '30 câu (10 bài)', type: 'Short Talks (Thông báo / Thuyết trình)', tip: 'Xác định nhanh người nói là ai, nói ở đâu (sân bay, văn phòng, đài phát thanh) và hành động tiếp theo.' },
  { part: 'Part 5', skill: 'Reading', count: '30 câu', type: 'Incomplete Sentences (Ngữ pháp & Từ vựng)', tip: 'Làm nhanh trong 10–12 phút! Nhìn trước/sau chỗ trống để xác định từ loại trước khi dịch nghĩa.' },
  { part: 'Part 6', skill: 'Reading', count: '16 câu (4 đoạn)', type: 'Text Completion (Điền câu & từ vào email/memo)', tip: 'Đọc cả câu trước và sau chỗ trống khi gặp câu hỏi chèn cả một câu hoàn chỉnh.' },
  { part: 'Part 7', skill: 'Reading', count: '54 câu', type: 'Reading Comprehension (Đọc đơn/đôi/ba)', tip: 'Chiếm nửa số câu đọc! Nên đọc lướt câu hỏi, quét số liệu/ngày tháng/email và đối chiếu chéo 2–3 văn bản.' }
];

export const VSTEP_SECTIONS_GUIDE = [
  {
    skill: 'Listening (Nghe)',
    icon: '🎧',
    time: '40 phút',
    officialCount: '35 câu · 3 Parts',
    desc: 'Part 1 (8 thông báo ngắn) · Part 2 (12 câu từ 3 hội thoại) · Part 3 (15 câu từ 3 bài nói/bài giảng dài). Chỉ nghe 1 lần duy nhất.'
  },
  {
    skill: 'Reading (Đọc)',
    icon: '📖',
    time: '60 phút',
    officialCount: '40 câu · 4 Passages',
    desc: '4 bài đọc học thuật khoảng 400–500 từ/bài, tăng dần độ khó từ B1 đến C1 (ý chính, từ đồng nghĩa, tham chiếu đại từ, suy luận).'
  },
  {
    skill: 'Writing (Viết)',
    icon: '✍️',
    time: '60 phút',
    officialCount: '2 Tasks (Task 1: 1/3 · Task 2: 2/3)',
    desc: 'Task 1 (20p, ≥120 từ): Viết thư/email thân mật hoặc trang trọng. Task 2 (40p, ≥250 từ): Viết bài luận nêu quan điểm/ưu–nhược điểm/giải pháp.'
  },
  {
    skill: 'Speaking (Nói)',
    icon: '🎙️',
    time: '12 phút',
    officialCount: '3 Parts trên máy',
    desc: 'Part 1 (Tương tác xã hội 2 chủ đề) · Part 2 (Thảo luận giải pháp chọn 1 trong 3 phương án) · Part 3 (Phát triển chủ đề theo Sơ đồ tư duy Mind-Map có sẵn!).'
  }
];

export const SYSTEM_RULES_REFERENCE = [
  {
    icon: '🎧',
    title: 'Phát Audio Theo Trọng Tâm (Rồi Dừng)',
    rule: 'Mặc định ở chế độ "Theo Phần (Dừng)": mỗi câu nghe tự tách thành từng đoạn ngắn (Mở đầu → Lượt thoại P1 → P2 → Hỏi). Phát xong đúng 1 phần là TỰ DỪNG để bạn suy nghĩ, rồi bấm "Phát Tiếp" khi sẵn sàng. Bạn vẫn có thể chuyển sang chế độ "Toàn Bộ" bất cứ lúc nào.'
  },
  {
    icon: '⚡',
    title: 'Tự Động Phát Âm & Tự Chuyển Câu',
    rule: 'Ngay trên buồng thi có thanh điều khiển 3 nút: Tự phát âm (khi vào câu mới), Tự chuyển câu (0.9s / 1.6s / 2.6s / 3.8s sau khi chọn đáp án), và Đọc đáp án (tự đọc đáp án đúng khi luyện tập làm sai). Luôn có nút "Dừng" và "Chuyển ngay" trên thanh đếm ngược.'
  },
  {
    icon: '🔥',
    title: 'Thang Độ Khó 8 Cấp (Từ Cơ Bản → Vũ Trụ)',
    rule: 'Áp dụng cho cả HSK và Tiếng Anh: Cơ Bản (130% giờ) → Tiêu Chuẩn (100% giờ) → Nâng Cao (90%) → Cao Thủ (82%) → Chuyên Gia (75%) → Địa Ngục (68%) → Thiên Ngân Hà (60%) → Siêu Cấp Vũ Trụ (52%, audio nhanh hơn & bơm câu hỏi siêu khó).'
  },
  {
    icon: '⌨️',
    title: 'Phím Tắt Phòng Thi Chuyên Nghiệp',
    rule: '1–4 hoặc A–D: Chọn đáp án tức thì · ← / →: Chuyển câu trước/sau · F: Gắn cờ xem lại · R: Nghe lại audio câu hiện tại. Trên điện thoại bấm nút "Phiếu X/100" để mở Ngăn kéo câu hỏi dạng Bottom Sheet.'
  },
  {
    icon: '💾',
    title: 'Lưu Nháp Tự Động Theo Từng Tài Khoản',
    rule: 'Đang làm dở mà tải lại trang hoặc tắt app? Bài làm, cờ đánh dấu và đồng hồ còn lại được tự động lưu riêng theo từng tài khoản — mở lại là hiện banner "Tiếp Tục Câu #X".'
  },
  {
    icon: '📄',
    title: 'Xuất File Microsoft Word (.docx) 3 Chế Độ',
    rule: 'Tải file .docx chuẩn OOXML mở trực tiếp bằng Word / Google Docs (giữ trọn dấu tiếng Việt, chữ Hán & Pinyin): (1) Đề Thi Sạch có phiếu trả lời, (2) Đáp Án & Tape Script chi tiết, (3) Báo Cáo Kết Quả Cá Nhân kèm phân tích lỗi sai & kế hoạch ôn.'
  }
];

export const EXAM_GUIDE_FAQS = [
  {
    q: 'Chế độ "Theo Phần (Dừng)" khác gì "Toàn Bộ"?',
    a: 'Chế độ "Theo Phần (Dừng)" cắt audio đúng từng trọng tâm (Mở đầu → Lượt thoại 1 → Lượt thoại 2 → Câu hỏi chốt), phát xong 1 đoạn sẽ tự ngừng để bạn ghi chú, bắt từ khóa hoặc đọc lại trong đầu rồi mới bấm "Phát Tiếp". Chế độ "Toàn Bộ" phát liền một mạch từ đầu đến cuối giống phòng thi chính thức.'
  },
  {
    q: 'Vì sao khi thi thật HSK 3–9 tôi không bật được Pinyin?',
    a: 'Đúng theo quy chế chính thức của CTI (Hanban): từ HSK 3 trở lên, thí sinh KHÔNG được hiển thị Pinyin trong giờ thi thật để đánh giá năng lực đọc chữ Hán thực sự. Nếu muốn xem Pinyin để học, hãy chọn chế độ "Luyện Tập Tự Do".'
  },
  {
    q: 'TRUE / FALSE / NOT GIVEN khác YES / NO / NOT GIVEN thế nào?',
    a: 'TFNG kiểm tra THÔNG TIN SỰ THẬT khách quan nêu trong bài (số liệu, năm tháng, quy trình). YNNG kiểm tra QUAN ĐIỂM / THÁI ĐỘ của tác giả. Cả hai đều giống nhau ở điểm: FALSE/NO là bài nói NGƯỢC LẠI hoàn toàn; NOT GIVEN là bài không đủ dữ kiện để kết luận đúng hay sai.'
  },
  {
    q: 'Quy tắc làm tròn điểm Overall IELTS và VSTEP là gì?',
    a: 'IELTS cộng trung bình 4 kỹ năng rồi làm tròn về mốc 0.5 gần nhất: đuôi .25 làm tròn lên .5 (vd 6.25 → 6.5), đuôi .75 làm tròn lên số nguyên (vd 6.75 → 7.0). VSTEP cộng trung bình 4 kỹ năng (thang 10) rồi làm tròn về 0.5: từ 4.0–5.5 đạt B1, 6.0–8.0 đạt B2, 8.5–10.0 đạt C1.'
  },
  {
    q: 'Bấm "Làm Lại Chỉ Câu Sai" có làm mất điểm cao nhất của đề gốc không?',
    a: 'Không! Đề làm lại (Chỉ câu sai, Sai + bỏ trống, Gắn cờ, Kỹ năng yếu) được tạo thành bộ đề rèn riêng (isRetryDrill), không ghi đè hay làm tụt điểm kỷ lục của bài thi gốc.'
  },
  {
    q: 'Tôi có thể in đề thi ra giấy để làm hoặc giao cho học sinh không?',
    a: 'Hoàn toàn được! Bấm "Xuất Đề Word .docx" ngay ở Phòng Chờ trước khi thi hoặc trên Bảng Kết Quả để nhận file Word chuẩn in A4 kèm ô Họ tên/Lớp/Ngày thi và Phiếu Trả Lời Trắc Nghiệm trang cuối.'
  },
  {
    q: 'Tại sao máy tôi đang ở nền tối và giao diện tự giảm hiệu ứng?',
    a: 'Hệ thống mặc định dùng nền tối Cosmic Dark để dịu mắt ban đêm và kích hoạt chế độ Hiệu Năng AUTO (v62) tự nhận diện cấu hình/GPU thiết bị cũ để hạ tải đồ họa giúp làm bài mượt, không đơ lag trên mọi máy.'
  },
  {
    q: 'Mỗi đề thi trong hệ thống có bao nhiêu câu và có bị trùng lặp không?',
    a: 'Tất cả đề Flagship HSK 1–9, 1,200 Siêu Đề HSK, 1,500 Đề IELTS/TOEIC/VSTEP và 1,000 Siêu Đề từng phần tiếng Anh đều chuẩn hóa ĐÚNG 100 CÂU KHÁC NHAU mỗi đề (0 câu trùng lặp).'
  }
];
