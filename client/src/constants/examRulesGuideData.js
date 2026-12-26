/**
 * examRulesGuideData.js — Exhaustive, Beginner-Friendly Master Guide & Official Rulebook (v71)
 * Single source of truth covering:
 *   1. HSK 1–9 (Latest CTI HSK 3.0 Structure · 7 Tiers)
 *   2. IELTS (Cambridge / British Council / IDP — Academic & General Training)
 *   3. TOEIC L&R (ETS 7-Part + 25 Workplace Topics)
 *   4. VSTEP.3-5 (Vietnam MOET B1 / B2 / C1)
 *   5. 16 Official Question Types Encyclopedia + Real Mini-Examples & Traps
 *   6. 10 Classic Exam Traps & 3-Second Solutions
 *   7. 12 Verified Deep-Links Across the Entire Kids Academy Pro Ecosystem
 *   8. 6-Question Interactive Self-Check Quiz & 14 Beginner-Friendly FAQs
 */

export const EXAM_GUIDE_TABS = [
  { id: 'overview', icon: '🗺️', shortLabel: 'Tổng Quan', title: 'Tổng Quan & Lộ Trình Từ Số 0' },
  { id: 'hsk', icon: '🀄', shortLabel: 'HSK 1–9', title: 'Cấu Trúc HSK 1–9 (CTI 3.0)' },
  { id: 'ielts', icon: '🏆', shortLabel: 'IELTS', title: 'IELTS Quốc Tế (0.0–9.0)' },
  { id: 'toeic', icon: '💼', shortLabel: 'TOEIC', title: 'TOEIC 7-Part & 25 Topic' },
  { id: 'vstep', icon: '🇻🇳', shortLabel: 'VSTEP', title: 'VSTEP B1–C1 (MOET)' },
  { id: 'formats', icon: '🧩', shortLabel: '16 Dạng & Bẫy', title: 'Từ Điển 16 Dạng Câu & Phá Bẫy' },
  { id: 'rules', icon: '⚖️', shortLabel: 'Quy Tắc & FAQ', title: 'Luật Phòng Thi, Độ Khó & FAQ' },
  { id: 'links', icon: '🔗', shortLabel: 'Liên Kết App', title: 'Kết Nối Toàn Bộ 12 Phân Hệ' }
];

export const LIVE_SYSTEM_INVENTORY = [
  { value: '1,314', label: 'Đề Thi HSK', sub: '14 CTI + 1,200 Siêu + 100 Cũ', tone: 'rose' },
  { value: '2,500', label: 'Đề Tiếng Anh', sub: '500/kỳ + 1,000 Siêu phần', tone: 'sky' },
  { value: '1,031', label: 'Ảnh Độc Bản', sub: '31 HD JPG + 1,000 WebP', tone: 'amber' },
  { value: '16', label: 'Dạng Câu Hỏi', sub: 'Đủ mọi dạng thi thật', tone: 'emerald' },
  { value: '8 Bậc', label: 'Độ Khó Leo Thang', sub: 'Cơ Bản → Vũ Trụ', tone: 'violet' },
  { value: '100%', label: 'Đáp Án Đích', sub: 'HSK = 汉字 · Anh = EN', tone: 'cyan' }
];

export const BEGINNER_WALKTHROUGH_STEPS = [
  {
    step: 1,
    icon: '🧭',
    title: 'Chọn đúng hệ thi & mục tiêu',
    summary: 'Học tiếng Trung → chọn HSK 1–9. Học tiếng Anh → chọn IELTS (du học/định cư), TOEIC (công sở/tốt nghiệp ĐH), hoặc VSTEP (chuẩn Bộ GD&ĐT Việt Nam).',
    actionLabel: 'So sánh 4 hệ',
    targetTab: 'overview'
  },
  {
    step: 2,
    icon: '🔥',
    title: 'Chọn bậc độ khó (8 cấp độ)',
    summary: 'Người mới nên giữ Bậc 1 Cơ Bản (125% giờ, 0.85x) hoặc Bậc 2 Tiêu Chuẩn (100% giờ thật). Khi quen tay mới leo dần lên Địa Ngục → Thiên Ngân Hà → Siêu Cấp Vũ Trụ.',
    actionLabel: 'Mô phỏng tính giờ',
    targetTab: 'rules'
  },
  {
    step: 3,
    icon: '🎧',
    title: 'Nghe chuẩn "Theo Phần (Dừng)"',
    summary: 'Máy tự tách hội thoại thành từng trọng tâm (Mở đầu → Lượt thoại P1 → P2 → Câu hỏi), phát đúng 1 phần rồi tự DỪNG để bạn bắt từ khóa. Sẵn sàng mới bấm "Phát Tiếp".',
    actionLabel: 'Xem luật audio',
    targetTab: 'rules'
  },
  {
    step: 4,
    icon: '🀄',
    title: 'Đọc phương án đúng ngôn ngữ đích',
    summary: 'Chuẩn thi thật v70: 100% phương án A–D của đề HSK là chữ Hán (汉字), đề Tiếng Anh là tiếng Anh (EN). Nghĩa tiếng Việt & giải thích chi tiết chỉ hiện SAU KHI chọn/nộp bài!',
    actionLabel: 'Xem 16 dạng câu',
    targetTab: 'formats'
  },
  {
    step: 5,
    icon: '📸',
    title: 'Luyện với 1.031 Ảnh Thực Tế',
    summary: 'Mở "Xưởng Bộ Đề Thi Ảnh Thực Tế" trong phòng HSK/Tiếng Anh để làm Chuỗi 10 × 100 = 1.000 câu ảnh độc bản (0 lặp ảnh xuyên suốt cả 10 đề) phủ 32 lĩnh vực đời sống.',
    actionLabel: 'Mở Xưởng Ảnh',
    targetRoute: { tab: 'chinese_dict', zhSection: 'exams', hskPhotoMode: 'exam' }
  },
  {
    step: 6,
    icon: '📄',
    title: 'Phân tích lỗi sai & Xuất Word .docx',
    summary: 'Sau khi nộp bài: xem 9 nhóm nguyên nhân sai, bấm 1 nút Làm Lại Riêng Câu Sai, và tải file Word (.docx) thật với 3 bản in: Đề sạch, Đáp án/Script, Báo cáo cá nhân.',
    actionLabel: 'Xem quy tắc xuất file',
    targetTab: 'rules'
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
    syllables: '269 âm tiết · 300 chữ Hán nhận biết',
    duration: '40 phút',
    durationMin: 40,
    maxScore: '200 điểm',
    passScore: '≥ 120 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    audioPlays: 2,
    pinyinRule: 'Có Pinyin toàn bài (chưa thi viết tay)',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '15 phút', points: '100đ', desc: 'Nhận diện tranh/đồ vật Đúng–Sai (对/错), câu hỏi giao tiếp ngắn, hội thoại 2 lượt (tên tuổi, giờ giấc, thời tiết, mua sắm cơ bản).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '25 phút', points: '100đ', desc: 'Đọc câu kèm Pinyin, nối tranh, đối đáp A–B và chọn chữ Hán điền chỗ trống cơ bản. Nguyên tắc 认写分离: nhận biết trước, chưa bắt viết tay.' }
    ],
    tips: 'Nắm chắc 300 từ vựng cốt lõi, chữ số, thứ ngày tháng, đại từ nghi vấn (什么/谁/哪儿/几点) và tận dụng chế độ nghe 2 lần.',
    linkedTab: { label: 'Mở Từ Vựng HSK 1', tab: 'chinese_dict', zhSection: 'vocab' }
  },
  {
    level: 2,
    code: 'HSK 2',
    stage: 'Sơ Đẳng · 初等',
    cefr: 'A2',
    vocab: '500 từ tích lũy',
    syllables: '468 âm tiết · 600 chữ Hán',
    duration: '60 phút',
    durationMin: 60,
    maxScore: '200 điểm',
    passScore: '≥ 120 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    audioPlays: 2,
    pinyinRule: 'Có Pinyin hỗ trợ khi luyện',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '20 phút', points: '100đ', desc: 'Phán đoán 对/错 và hỏi đáp qua hội thoại thực tế 2–4 lượt (quán ăn, tàu xe, bệnh viện, đặt vé).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '25 phút', points: '80đ', desc: 'Đọc đối thoại ngắn, câu so sánh 比, thời gian, phương hướng và điền từ vựng.' },
      { code: 'III', name: '书写 · Viết khởi đầu', time: '15 phút', points: '20đ', desc: 'Điểm mới HSK 3.0: bắt đầu kiểm tra sắp xếp từ thành câu chuẩn ngữ pháp & gõ chữ Hán đúng.' }
    ],
    tips: 'Chú ý cấu trúc so sánh (A 比 B + tính từ), trợ từ động thái 了 / 着 / 过 và kiểm soát lỗi đổi ý ở câu cuối bài nghe.',
    linkedTab: { label: 'Mở 100 Đề HSK 2–3', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'legacy100' }
  },
  {
    level: 3,
    code: 'HSK 3',
    stage: 'Sơ Đẳng · 初等',
    cefr: 'B1-',
    vocab: '1,000 từ tích lũy',
    syllables: '608 âm tiết · 900 chữ Hán · 210 điểm ngữ pháp',
    duration: '85 phút',
    durationMin: 85,
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'Nghe tối đa 2 lần',
    audioPlays: 2,
    pinyinRule: 'ẨN PINYIN trong giờ thi thật!',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '25 phút', points: '90đ', desc: 'Hội thoại dài hơn giữa 2–3 nhân vật (phỏng vấn, mua quần áo, đổi lịch hẹn, du lịch).' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '30 phút', points: '90đ', desc: 'Không còn Pinyin! Phải đọc trực tiếp chữ Hán, nối câu hỏi–đáp, điền từ và đọc hiểu đoạn ngắn.' },
      { code: 'III', name: '书写 · Viết', time: '20 phút', points: '80đ', desc: 'Sắp xếp thành phần câu (把/被/bổ ngữ kết quả) và viết chữ Hán theo Pinyin cho sẵn.' },
      { code: 'IV', name: '口语 · HSKK Sơ cấp', time: '10 phút', points: '40đ', desc: 'Ghi âm nói đi kèm bắt buộc: nghe nhắc lại, trả lời nhanh câu hỏi ngắn bằng AI Whisper chấm 5 trục.' }
    ],
    tips: 'Tập cai Pinyin càng sớm càng tốt! Ở chế độ Luyện Tập bạn có thể bật Pinyin để tra, nhưng khi Thi Thật hệ thống tự ẩn đúng chuẩn CTI.',
    linkedTab: { label: 'Luyện Viết Hán Tự', tab: 'chinese_writing' }
  },
  {
    level: 4,
    code: 'HSK 4',
    stage: 'Trung Đẳng · 中等',
    cefr: 'B1+ / B2-',
    vocab: '2,000 từ tích lũy',
    syllables: '724 âm tiết · 1,200 chữ Hán · 286 điểm ngữ pháp',
    duration: '95 phút',
    durationMin: 95,
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    audioPlays: 1,
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '30 phút', points: '90đ', desc: 'Tốc độ tự nhiên Bắc Kinh, CHỈ NGHE 1 LƯỢT: phán đoán câu dài, hội thoại công sở & học đường.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '35 phút', points: '90đ', desc: 'Điền từ đúng ngữ cảnh, xếp thứ tự đoạn văn A–B–C và đọc hiểu suy luận.' },
      { code: 'III', name: '书写 · Viết', time: '20 phút', points: '80đ', desc: 'Xếp câu phức tạp & đặt câu hoàn chỉnh theo bức tranh + từ khóa cho sẵn.' },
      { code: 'IV', name: '口语 · HSKK Trung cấp', time: '10 phút', points: '40đ', desc: 'Nhắc lại câu dài, mô tả tranh & bày tỏ quan điểm ngắn.' }
    ],
    tips: 'Bước ngoặt quan trọng nhất: từ HSK 4 chỉ nghe 1 lượt. Hãy tập đọc trước 4 đáp án A–D và khoanh vùng từ khóa trước khi bấm phát.',
    linkedTab: { label: '1,000 Tình Huống Giao Tiếp', tab: 'daily_scenarios' }
  },
  {
    level: 5,
    code: 'HSK 5',
    stage: 'Trung Đẳng · 中等',
    cefr: 'B2',
    vocab: '3,600 từ tích lũy',
    syllables: '822 âm tiết · 1,500 chữ Hán · 357 điểm ngữ pháp',
    duration: '120 phút',
    durationMin: 120,
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    audioPlays: 1,
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '35 phút', points: '90đ', desc: 'Phóng sự ngắn, tọa đàm nghề nghiệp, câu chuyện văn hóa và quan điểm đa chiều.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '45 phút', points: '90đ', desc: 'Điền từ vào đoạn báo chí, xác định câu khuyết và đọc hiểu văn bản học thuật vừa.' },
      { code: 'III', name: '书写 · Viết đoạn', time: '30 phút', points: '80đ', desc: 'Sắp xếp câu + VIẾT ĐOẠN VĂN ~80 chữ bắt buộc dùng đủ 5 từ khóa đã cho.' },
      { code: 'IV', name: '口语 · HSKK Cao cấp', time: '10 phút', points: '40đ', desc: 'Kể lại nội dung đã nghe và trình bày quan điểm có lập luận.' }
    ],
    tips: 'Quản lý chặt 45 phút Đọc (mỗi bài đọc dài tối đa 4–5 phút) và luôn chừa 3 phút cuối kiểm tra đủ 5 từ khóa trong bài viết.',
    linkedTab: { label: 'Siêu Kho 1,200 Đề HSK', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'super1200' }
  },
  {
    level: 6,
    code: 'HSK 6',
    stage: 'Trung Đẳng · 中等',
    cefr: 'C1-',
    vocab: '5,400 từ tích lũy',
    syllables: '908 âm tiết · 1,800 chữ Hán · 424 điểm ngữ pháp',
    duration: '135 phút',
    durationMin: 135,
    maxScore: '300 điểm',
    passScore: '≥ 180 điểm',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    audioPlays: 1,
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe hiểu', time: '35 phút', points: '90đ', desc: 'Phỏng vấn chuyên gia, diễn thuyết, bài nói tốc độ cao nhiều từ đồng nghĩa.' },
      { code: 'II', name: '阅读 · Đọc hiểu', time: '50 phút', points: '90đ', desc: 'Nổi tiếng khó với dạng TÌM CÂU BỆNH LÝ 语病 (sai ngữ pháp, thừa/thiếu thành phần, sai phối từ), điền cụm từ & đọc hiểu dài.' },
      { code: 'III', name: '书写 · 缩写 (Tóm tắt ẩn bài)', time: '40 phút', points: '80đ', desc: 'ĐỌC GHI NHỚ trong thời gian giới hạn → HỆ THỐNG ẨN BÀI GỐC → viết lại bài tóm tắt khách quan không đổi ý.' },
      { code: 'IV', name: '口语 · HSKK Cao cấp', time: '10 phút', points: '40đ', desc: 'Lập luận chuyên sâu vấn đề xã hội/kinh tế.' }
    ],
    tips: 'Với bài 语病: soi lần lượt 4 lớp (chủ–vị–tân → lượng từ/đại từ → liên từ → phủ định kép). Với bài 缩写: ghi nhớ nhân vật, sự kiện, diễn biến và kết cục.',
    linkedTab: { label: 'Bách Khoa Lý Thuyết HSK', tab: 'chinese_theory' }
  },
  {
    level: 7,
    code: 'HSK 7–9',
    stage: 'Cao Đẳng · 一卷三级 (Chung 1 đề xếp 3 bậc)',
    cefr: 'C1+ → C2+',
    vocab: '11,000 từ tích lũy',
    syllables: '1,110 âm tiết · 3,000 chữ Hán · 572 điểm ngữ pháp',
    duration: '200 phút',
    durationMin: 200,
    maxScore: 'IRT 0–100',
    passScore: '≥ 55đ (Bậc 7)',
    audioRule: 'CHỈ NGHE 1 LƯỢT DUY NHẤT',
    audioPlays: 1,
    pinyinRule: 'Ẩn Pinyin toàn bài',
    parts: [
      { code: 'I', name: '听力 · Nghe học thuật', time: '33 phút', points: '20đ', desc: 'Hội thảo khoa học, tranh luận kinh tế, phỏng vấn sâu nhiều giọng vùng.' },
      { code: 'II', name: '阅读 · Đọc & Biểu đồ', time: '50 phút', points: '25đ', desc: 'Văn bản nghiên cứu, trích dẫn học thuật & đọc bảng số liệu thống kê.' },
      { code: 'III', name: '书写 · Viết nghị luận', time: '55 phút', points: '20đ', desc: 'Phân tích biểu đồ/số liệu và viết bài nghị luận học thuật sâu.' },
      { code: 'IV', name: '翻译 · Dịch Việt ↔ Trung', time: '42 phút', points: '20đ', desc: 'Biên dịch và phiên dịch chuyên đề kinh tế, công nghệ, văn hóa.' },
      { code: 'V', name: '口语 · Khẩu ngữ chuyên sâu', time: '20 phút', points: '15đ', desc: 'Trình bày báo cáo & phản biện học thuật như thí sinh sau đại học.' }
    ],
    tips: 'Một đề duy nhất phân tầng 3 bậc theo điểm IRT: HSK 7 (C1), HSK 8 (C1+), HSK 9 (C2). Bắt buộc làm đều cả 5 kỹ năng, đặc biệt phần Dịch và Biểu đồ.',
    linkedTab: { label: 'Luyện Đề HSK 7–9 CBT', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' }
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

export const QUESTION_TYPES_ENCYCLOPEDIA = [
  {
    id: 'hsk_tf', exam: 'HSK 1–4', skill: 'Listening', name: 'Phán Đoán Đúng/Sai (对 / 错)',
    example: 'Audio: 明天会下雨。 | Hình: người cầm ô → Đáp án: 对',
    timeBudget: '15–20 giây/câu',
    trap: 'Chú ý phủ định kép (不/没), đổi giờ giấc và từ trái nghĩa (冷/热, 左/右).',
    link: { label: 'Luyện Nghe HSK', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'super1200' }
  },
  {
    id: 'hsk_match', exam: 'HSK 1–3', skill: 'Listening / Reading', name: 'Ghép Tình Huống & Tranh (看图匹配)',
    example: 'Nghe đoạn hội thoại ngắn → chọn đúng ảnh 1-đối-1 từ kho 1.031 ảnh thực tế.',
    timeBudget: '20 giây/câu',
    trap: 'Đừng chỉ nhìn màu sắc quen mắt — hãy nghe động từ chính và địa điểm chốt.',
    link: { label: 'Mở Xưởng Ảnh HSK', tab: 'chinese_dict', zhSection: 'exams', hskPhotoMode: 'exam' }
  },
  {
    id: 'hsk_mcq', exam: 'HSK 1–9', skill: 'Listening / Reading', name: 'Trắc Nghiệm 4 Lựa Chọn Chữ Hán (选择题)',
    example: '4 phương án A–D 100% chữ Hán (汉字). Nghĩa tiếng Việt chỉ mở SAU KHI nộp/chọn.',
    timeBudget: '30–45 giây/câu',
    trap: 'Bẫy đọc câu 1 tưởng chốt rồi bị bẻ lái bằng 但是 / 不过 / 其实 ở câu cuối.',
    link: { label: 'Thi HSK CTI', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' }
  },
  {
    id: 'hsk_word_order', exam: 'HSK 2–5', skill: 'Writing', name: 'Sắp Xếp Từ Thành Câu (连词成句)',
    example: '[把] [我] [作业] [做完了] → 我把作业做完了。',
    timeBudget: '40–60 giây/câu',
    trap: 'Nhớ trật tự vàng: Chủ ngữ + Thời gian + Địa điểm + Cách thức + Động từ + Tân ngữ.',
    link: { label: 'Lý Thuyết Ngữ Pháp ZH', tab: 'chinese_theory' }
  },
  {
    id: 'hsk_fill_input', exam: 'HSK 3–5', skill: 'Writing', name: 'Nhìn Pinyin Gõ Chữ Hán (看拼音写汉字)',
    example: '他每天都在（túshūguǎn）看书 → 图书馆',
    timeBudget: '30 giây/câu',
    trap: 'Cẩn thận chữ đồng âm khác nghĩa (在/再, 做/作, 必须/必需, 截至/截止).',
    link: { label: 'Tập Viết & 214 Bộ', tab: 'chinese_writing' }
  },
  {
    id: 'hsk_error_spot', exam: 'HSK 6–9', skill: 'Reading', name: 'Tìm Câu Bệnh Lý (语病辨析)',
    example: 'Sai: 由于天气原因，致使航班取消。(mất chủ ngữ vì chồng 由于 + 致使)',
    timeBudget: '60 giây/câu',
    trap: 'Soi 4 lỗi kinh điển: thiếu chủ ngữ, thừa từ, 能否 đối ứng 1 mặt, phủ định kép (切忌不要).',
    link: { label: 'Thử Sức HSK 6', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' }
  },
  {
    id: 'hsk_summary', exam: 'HSK 6', skill: 'Writing', name: 'Đọc Ẩn Văn Bản Viết Tóm Tắt (缩写)',
    example: 'Đọc 10 phút → văn bản ẩn hoàn toàn → viết lại khách quan ~120–160 chữ Hán.',
    timeBudget: '40 phút trọn bài',
    trap: 'Không thêm bình luận cá nhân ("我觉得...") và không đổi ngôi nhân vật chính.',
    link: { label: 'Thi HSK 6 CBT', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' }
  },
  {
    id: 'hsk_translation', exam: 'HSK 7–9', skill: 'Translation', name: 'Biên Dịch Học Thuật Việt ↔ Trung (翻译)',
    example: 'Dịch thuật ngữ kinh tế, ngoại giao, công nghệ & thành ngữ 4 chữ sang văn phong tự nhiên.',
    timeBudget: '42 phút trọn phần',
    trap: 'Tránh dịch từng chữ máy móc — giữ đúng sắc thái học thuật và liên kết mệnh đề.',
    link: { label: 'Luyện HSK 7–9', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt' }
  },
  {
    id: 'hsk_speaking', exam: 'HSK 3–9 / HSKK', skill: 'Speaking', name: 'Khẩu Ngữ Ghi Âm Chấm AI 5 Trục (口语)',
    example: 'Nghe nhắc lại, mô tả tranh & tranh luận chủ đề → Whisper chấm Thanh điệu · Lưu loát · Độ chuẩn.',
    timeBudget: '10–20 phút',
    trap: 'Nói rõ chữ gần mic 15–20cm, giữ nhịp ngắt hơi tự nhiên, không ngập ngừng lặp từ.',
    link: { label: '1,000 Tình Huống Nói', tab: 'daily_scenarios' }
  },
  {
    id: 'ielts_tfng', exam: 'IELTS', skill: 'Reading', name: 'TRUE / FALSE / NOT GIVEN (Sự Thật)',
    example: 'Đề: "Tàu tăng tốc 20%" · Bài: "Tàu tăng tốc 10%" → FALSE (mâu thuẫn trực tiếp).',
    timeBudget: '60–75 giây/câu',
    trap: 'Không suy diễn kiến thức ngoài bài! Nếu bài không nói đủ dữ kiện → chọn NOT GIVEN.',
    link: { label: 'Mở Phòng Thi IELTS', tab: 'english_exams', enTrack: 'ielts' }
  },
  {
    id: 'ielts_ynng', exam: 'IELTS', skill: 'Reading', name: 'YES / NO / NOT GIVEN (Quan Điểm)',
    example: 'Soi động từ thái độ của tác giả: claim, warn, contend, doubt, argue.',
    timeBudget: '75 giây/câu',
    trap: 'Phân biệt quan điểm người khác được trích dẫn với quan điểm thật của chính tác giả!',
    link: { label: 'Lý Thuyết Tiếng Anh', tab: 'english_theory' }
  },
  {
    id: 'ielts_headings', exam: 'IELTS', skill: 'Reading', name: 'Matching Headings (Ghép Tiêu Đề Đoạn)',
    example: 'Tóm ý chính toàn đoạn văn, tránh bị lừa bởi 1 chi tiết phụ lặp đúng từ.',
    timeBudget: '70 giây/đoạn',
    trap: 'Đọc câu mở đầu + câu chuyển hướng (however, yet) + câu chốt cuối đoạn.',
    link: { label: 'Thi IELTS Reading', tab: 'english_exams', enTrack: 'ielts' }
  },
  {
    id: 'ielts_gap', exam: 'IELTS / TOEIC', skill: 'Listening / Reading', name: 'Summary & Gap-Fill (Điền Từ Giới Hạn)',
    example: 'Chú ý lệnh: "ONE WORD ONLY" hoặc "NO MORE THAN TWO WORDS AND/OR A NUMBER".',
    timeBudget: '30–45 giây/câu',
    trap: 'Viết thừa 1 từ hoặc sai số ít/số nhiều/chính tả = mất trọn 100% điểm câu đó!',
    link: { label: 'Luyện 44 Âm IPA', tab: 'phonetics' }
  },
  {
    id: 'toeic_p7', exam: 'TOEIC', skill: 'Reading', name: 'Part 7 Single / Double / Triple Passages',
    example: 'Đối chiếu email + hóa đơn + lịch giao hàng để phát hiện mâu thuẫn ngày/giá.',
    timeBudget: '53–55 phút (54 câu)',
    trap: 'Đọc câu hỏi trước, quét tên riêng/con số/mốc thời gian — đừng dịch cả 3 văn bản.',
    link: { label: 'Mở Phòng Thi TOEIC', tab: 'english_exams', enTrack: 'toeic' }
  },
  {
    id: 'vstep_writing', exam: 'VSTEP B1–C1', skill: 'Writing', name: 'Email (1/3) & Essay (2/3) Chuẩn MOET',
    example: 'Task 1: ≥120 từ (20p) · Task 2: ≥250 từ (40p) — chấm Task, Coherence, Lexis, Grammar.',
    timeBudget: '60 phút trọn bài',
    trap: 'Phân bổ đúng giờ! Task 2 chiếm gấp đôi trọng số nên tuyệt đối không viết quá 22 phút cho Task 1.',
    link: { label: 'Mở Phòng Thi VSTEP', tab: 'english_exams', enTrack: 'vstep' }
  },
  {
    id: 'vstep_mindmap', exam: 'VSTEP B1–C1', skill: 'Speaking', name: 'Phát Triển Chủ Đề Theo Mind-Map (Part 3)',
    example: 'Phân tích 3 nhánh gợi ý có sẵn + nêu thêm quan điểm cá nhân + trả lời câu hỏi phụ.',
    timeBudget: '12 phút trọn phần',
    trap: 'Dùng từ nối mạch lạc (Firstly, Furthermore, In contrast, To conclude) để đạt B2/C1.',
    link: { label: 'Thi VSTEP Ngay', tab: 'english_exams', enTrack: 'vstep' }
  }
];

export const TRAPS_AND_SOLUTIONS_MATRIX = [
  { id: 't1', skill: 'Listening', name: 'Bẫy đổi ý / sửa lịch ở câu cuối', example: '原定九点 → 改成九点半 (hoặc "actually, let’s move to Gate 6")', fix: 'Luôn nghe đến hết lượt thoại cuối cùng; đánh dấu ngay sau từ 但是 / 不过 / actually / instead.' },
  { id: 't2', skill: 'Listening', name: 'Bẫy lặp từ giống hệt audio', example: 'Nghe thấy chữ "library" liền chọn câu có "library" nhưng sai động từ.', fix: 'Đáp án đúng thường diễn đạt bằng từ đồng nghĩa (Paraphrase) chứ hiếm khi lặp nguyên văn.' },
  { id: 't3', skill: 'Reading', name: 'Bẫy đối lập chủ thể (Subject Swap)', example: 'Bài nói "Nam giỏi toán, Nữ giỏi lý" nhưng đáp án đảo ngược lại.', fix: 'Gạch chân chủ ngữ câu hỏi trước khi đối chiếu với câu trả lời trong đoạn văn.' },
  { id: 't4', skill: 'Reading', name: 'Bẫy tuyệt đối hóa (always / only / 全部)', example: 'Bài nói "mostly / 部分" nhưng phương án sai dùng "never / 绝对 / 完全".', fix: 'Cảnh giác cao độ với từ cực đoan — thường là đáp án gây nhiễu ở IELTS/HSK 6–9.' },
  { id: 't5', skill: 'HSK', name: 'Bẫy đồng âm & cận nghĩa chữ Hán', example: '截至 (đến mốc) vs 截止 (hạn chót) · 必须 (phó từ) vs 必需 (cần thiết).', fix: 'Nhìn từ loại đứng ngay sau (động từ hay danh từ) và bộ thủ để chốt trong 3 giây.' },
  { id: 't6', skill: 'HSK', name: 'Bẫy 语病 phủ định kép & mất chủ ngữ', example: '切忌不要… (= khuyên nên làm!) · 通过…使… (= thiếu chủ ngữ).', fix: 'Đếm số từ phủ định (切忌/避免/防止/无/不) — chẵn thường là sai nghĩa!' },
  { id: 't7', skill: 'IELTS', name: 'Bẫy nhầm FALSE với NOT GIVEN', example: 'Tưởng "không nhắc" là FALSE → sai!', fix: 'Tự hỏi: "Tôi có thể sửa câu đề thành câu NGƯỢC LẠI dựa trên bài đọc không?" Có = FALSE, Không = NOT GIVEN.' },
  { id: 't8', skill: 'TOEIC', name: 'Bẫy thì hiện tại tiếp diễn bị động (Part 1)', example: 'Ảnh trống không người nhưng đáp án đọc "Chairs are being stacked".', fix: 'Nghe thấy "being" trong Part 1 mà ảnh KHÔNG có người đang hành động → loại ngay!' },
  { id: 't9', skill: 'Time', name: 'Bẫy sa lầy 1 câu khó mất 5 phút', example: 'Cố giải 1 câu 1 điểm khiến bỏ trống 10 câu dễ cuối giờ.', fix: 'Quá 60 giây chưa chắc → chọn dự phòng + bấm F gắn cờ → đi tiếp rồi quay lại sau.' },
  { id: 't10', skill: 'Pinyin', name: 'Bẫy phụ thuộc Pinyin quá lâu', example: 'Quen nhìn Pinyin ở HSK 1–2 nên lên HSK 3–9 đọc không kịp chữ Hán.', fix: 'Chuyển sớm sang chế độ Thi Thật (ẩn Pinyin) và luyện viết nét tại mục 214 Bộ Thủ.' }
];

export const ALL_SYSTEM_ECOSYSTEM_LINKS = [
  { id: 'l_hsk_cbt', icon: '🀄', badge: '1,314 Đề', title: 'Phòng Thi HSK 1–9 CBT', desc: '14 đề chuẩn CTI + 1,200 Siêu Đề + 100 đề HSK 2–3 (100% đáp án chữ Hán).', tab: 'chinese_dict', zhSection: 'exams', hskHub: 'cbt', tone: 'rose' },
  { id: 'l_hsk_photo', icon: '📸', badge: '10 × 100', title: 'Xưởng 1,031 Ảnh HSK', desc: 'Chuỗi 10 đề × 100 câu = 1,000 ảnh WebP độc bản + luyện nhanh 32 chủ đề.', tab: 'chinese_dict', zhSection: 'exams', hskPhotoMode: 'exam', tone: 'amber' },
  { id: 'l_en_ielts', icon: '🏆', badge: '500 Đề', title: 'Trung Tâm Thi IELTS', desc: '500 đề Academic & GT + 400 Siêu đề kỹ năng + làm tròn Band 0.0–9.0.', tab: 'english_exams', enTrack: 'ielts', tone: 'rose' },
  { id: 'l_en_toeic', icon: '💼', badge: '500 Đề', title: 'Trung Tâm Thi TOEIC', desc: 'ETS 7-Part, 25 chủ đề công sở, tính điểm 10–990 & xuất Word .docx.', tab: 'english_exams', enTrack: 'toeic', tone: 'sky' },
  { id: 'l_en_vstep', icon: '🇻🇳', badge: '500 Đề', title: 'Trung Tâm Thi VSTEP', desc: 'Đủ 4 kỹ năng B1–C1 chuẩn Bộ GD&ĐT Việt Nam, thang 0.0–10.0.', tab: 'english_exams', enTrack: 'vstep', tone: 'emerald' },
  { id: 'l_en_photo', icon: '🎯', badge: '1,031 Ảnh', title: 'Xưởng Ảnh Tiếng Anh', desc: 'Tạo đề IELTS/TOEIC/VSTEP 20–100 câu gắn ảnh thực tế 1-đối-1.', tab: 'english_exams', enTrack: 'toeic', enPhotoMode: 'exam', tone: 'cyan' },
  { id: 'l_zh_theory', icon: '🏮', badge: 'HSK 1–9', title: 'Lý Thuyết Tiếng Trung', desc: 'Bách khoa ngữ pháp, thanh điệu, chiết tự, phó từ & bẫy cận nghĩa.', tab: 'chinese_theory', tone: 'amber' },
  { id: 'l_en_theory', icon: '📖', badge: 'A0 → C2', title: 'Lý Thuyết Tiếng Anh', desc: '12 thì, đảo ngữ, mệnh đề quan hệ, collocations & đề tự kiểm tra.', tab: 'english_theory', tone: 'sky' },
  { id: 'l_zh_write', icon: '✍️', badge: '214 Bộ', title: 'Tập Viết Hán Tự & Bộ Thủ', desc: 'Phân tích nét thuận, cấu trúc chữ & luyện gõ/viết đúng chuẩn CTI.', tab: 'chinese_writing', tone: 'rose' },
  { id: 'l_phonetics', icon: '🗣️', badge: 'IPA + Pinyin', title: 'Bảng 44 Âm IPA & Pinyin', desc: 'Khẩu hình chuẩn Anh–Mỹ–Trung giúp phá bẫy nghe đồng âm nhanh.', tab: 'phonetics', tone: 'violet' },
  { id: 'l_scenarios', icon: '🎭', badge: '1,000 Bài', title: '1,000 Tình Huống Giao Tiếp', desc: 'Đối thoại thực tế 20 chủ đề + thu âm Whisper AI 5 trục.', tab: 'daily_scenarios', tone: 'emerald' },
  { id: 'l_vocab_en', icon: '📚', badge: '1,500+ Từ', title: 'Kho Từ Vựng Anh 3D', desc: 'Minh họa 3D, 20 ví dụ sâu mỗi từ & phát âm bản ngữ tức thì.', tab: 'flashcards', tone: 'cyan' }
];

export const SYSTEM_RULES_REFERENCE = [
  {
    icon: '🎧',
    title: 'Phát Audio Theo Trọng Tâm (Rồi Dừng)',
    rule: 'Mặc định ở chế độ "Theo Phần (Dừng)": mỗi câu nghe tự tách thành từng đoạn ngắn (Mở đầu → Lượt thoại P1 → P2 → Hỏi). Phát xong đúng 1 phần là TỰ DỪNG để bạn suy nghĩ, rồi bấm "Phát Tiếp" khi sẵn sàng. Bạn vẫn có thể chuyển sang chế độ "Toàn Bộ" bất cứ lúc nào.'
  },
  {
    icon: '🀄',
    title: 'Chuẩn Ngôn Ngữ Đích 100% (v70)',
    rule: 'Toàn bộ phương án A–D của mọi đề HSK (14 CTI, 1,200 Siêu, 100 cũ, Tự tạo, Xưởng ảnh) là 100% Chữ Hán (汉字); đề Tiếng Anh là 100% Tiếng Anh (EN). Nghĩa tiếng Việt và giải thích chi tiết chỉ mở SAU KHI chọn đáp án (chế độ Luyện) hoặc Nộp bài (chế độ Thi Thật).'
  },
  {
    icon: '📸',
    title: 'Kho 1,031 Ảnh Thực Tế & Chuỗi 10 × 100',
    rule: 'Hệ thống tích hợp 31 ảnh HD 16:9 + 1,000 ảnh WebP bản quyền mở phủ 32 lĩnh vực, lọc sạch nhãn nhiễu. Chuỗi 10 Đề Phủ Trọn 1,000 Ảnh bảo đảm 0 ảnh lặp xuyên suốt cả 1,000 câu!'
  },
  {
    icon: '⚡',
    title: 'Tự Động Phát Âm & Tự Chuyển Câu',
    rule: 'Ngay trên buồng thi có thanh điều khiển 3 nút: Tự phát âm (khi vào câu mới), Tự chuyển câu (0.9s / 1.6s / 2.6s / 3.8s sau khi chọn đáp án), và Đọc đáp án (tự đọc đáp án đúng khi luyện tập làm sai). Luôn có nút "Dừng" và "Chuyển ngay".'
  },
  {
    icon: '🔥',
    title: 'Thang Độ Khó 8 Cấp (Từ Cơ Bản → Vũ Trụ)',
    rule: 'Dùng chung 1 nguồn chuẩn cho cả HSK & Tiếng Anh: Cơ Bản (125% giờ) → Tiêu Chuẩn (100%) → Nâng Cao (92%) → Cao Thủ (85%) → Chuyên Gia (78%) → Địa Ngục (70%) → Thiên Ngân Hà (62%) → Siêu Cấp Vũ Trụ (55%, audio nhanh 1.3x & bơm câu hỏi siêu khó).'
  },
  {
    icon: '⌨️',
    title: 'Phím Tắt & Chống Mất Dữ Liệu Tải Mới',
    rule: '1–4 hoặc A–D: Chọn đáp án · ← / →: Chuyển câu · F: Gắn cờ · R: Nghe lại. Trên mobile bấm "Phiếu X/100" mở Bottom Sheet. Dữ liệu đề thi chuẩn `cbt-exams.json` luôn nạp mới (`no-store`), không bị kẹt bản cache cũ.'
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

export const RULE_SELF_CHECK_QUIZ = [
  {
    q: 'Ở chế độ Thi Thật HSK 4–9, thí sinh được nghe audio tối đa bao nhiêu lần?',
    options: ['Không giới hạn', '2 lần', '1 lần duy nhất', '3 lần'],
    correctIndex: 2,
    explain: 'Từ HSK 4 trở lên (cùng IELTS / TOEIC / VSTEP), quy chế thi thật chỉ phát audio đúng 1 lượt duy nhất.'
  },
  {
    q: 'Từ bậc HSK nào Pinyin bắt đầu bị ẨN trong giờ thi thật?',
    options: ['HSK 1', 'HSK 2', 'HSK 3 trở lên', 'HSK 7–9 mới ẩn'],
    correctIndex: 2,
    explain: 'Theo chuẩn CTI HSK 3.0, HSK 1–2 còn hỗ trợ Pinyin, nhưng từ HSK 3 trở lên ẩn Pinyin hoàn toàn khi thi thật.'
  },
  {
    q: 'Trong IELTS Reading, "FALSE" khác "NOT GIVEN" ở điểm cốt lõi nào?',
    options: [
      'FALSE là thông tin không nhắc tới',
      'FALSE mâu thuẫn trực tiếp với bài đọc; NOT GIVEN không đủ dữ kiện kết luận',
      'Hai nhãn hoàn toàn giống nhau',
      'NOT GIVEN chỉ dùng cho phần Listening'
    ],
    correctIndex: 1,
    explain: 'Nếu có thể chứng minh câu đề SAI/NGƯỢC dựa trên bài đọc → FALSE. Nếu bài đọc không đủ thông tin xác nhận → NOT GIVEN.'
  },
  {
    q: 'Dạng bài 缩写 (HSK 6) có đặc điểm độc nhất nào?',
    options: [
      'Được mở bài gốc suốt 40 phút',
      'Đọc ghi nhớ rồi hệ thống ẨN BÀI GỐC trước khi viết tóm tắt',
      'Chỉ dịch từ tiếng Anh sang tiếng Trung',
      'Không giới hạn số lượt nghe'
    ],
    correctIndex: 1,
    explain: 'HSK 6 缩写 kiểm tra trí nhớ + diễn đạt khách quan: đọc trong thời gian quy định rồi bài gốc biến mất hoàn toàn.'
  },
  {
    q: 'Trong phòng thi Kids Academy Pro, vì sao bạn không thấy nghĩa tiếng Việt trên phương án A–D khi chưa trả lời?',
    options: [
      'Do bị lỗi hiển thị',
      'Vì hệ thống tuân thủ 100% ngôn ngữ đích (HSK = 汉字, Anh = EN) đúng chuẩn thi thật',
      'Chỉ tài khoản Admin mới xem được',
      'Phải tải file Word mới thấy đáp án'
    ],
    correctIndex: 1,
    explain: 'Chuẩn v70 giữ 100% phương án đúng ngôn ngữ thi để rèn phản xạ thật; nghĩa tiếng Việt & giải thích hiện ngay sau khi chọn/nộp bài.'
  },
  {
    q: 'Chế độ nghe mặc định "Theo Phần (Dừng)" giúp ích gì nhất?',
    options: [
      'Phát nhanh gấp đôi để khỏi suy nghĩ',
      'Tách nhỏ Mở đầu → Lượt thoại P1 → P2 → Hỏi, phát xong 1 phần tự dừng để nghe chắc ý',
      'Tắt hẳn âm thanh bài thi',
      'Xóa toàn bộ đáp án cũ'
    ],
    correctIndex: 1,
    explain: 'Nghe từng đoạn ngắn rồi tự dừng giúp người học không bị ngợp, nắm trọn từng ý trước khi bấm Phát Tiếp.'
  }
];

export const EXAM_GUIDE_FAQS = [
  {
    q: 'Chế độ "Theo Phần (Dừng)" khác gì "Toàn Bộ"?',
    a: 'Chế độ "Theo Phần (Dừng)" cắt audio đúng từng trọng tâm (Mở đầu → Lượt thoại 1 → Lượt thoại 2 → Câu hỏi chốt), phát xong 1 đoạn sẽ tự ngừng để bạn ghi chú, bắt từ khóa rồi mới bấm "Phát Tiếp". Chế độ "Toàn Bộ" phát liền một mạch giống phòng thi chính thức.'
  },
  {
    q: 'Vì sao khi thi thật HSK 3–9 tôi không bật được Pinyin?',
    a: 'Đúng theo quy chế chính thức của CTI (Hanban): từ HSK 3 trở lên, thí sinh KHÔNG được hiển thị Pinyin trong giờ thi thật để đánh giá năng lực đọc chữ Hán thực sự. Nếu muốn xem Pinyin để học, hãy chọn chế độ "Luyện Tập Tự Do".'
  },
  {
    q: 'Tại sao toàn bộ đáp án A–D đều là Chữ Hán (HSK) hoặc Tiếng Anh (IELTS/TOEIC/VSTEP)?',
    a: 'Để mô phỏng đúng 100% đề thi thật! Kể từ bản v70, mọi bộ đề (14 CTI, 1,200 Siêu Đề, 100 đề cũ, đề tự tạo, Xưởng 1,031 ảnh & 2,500 đề Anh) đều dùng 100% ngôn ngữ đích cho phương án chọn. Nghĩa tiếng Việt và giải thích chi tiết chỉ mở sau khi chọn/nộp bài.'
  },
  {
    q: 'Chuỗi 10 Đề × 100 Câu = 1,000 Ảnh nằm ở đâu?',
    a: 'Vào Phòng Thi HSK hoặc Phòng Thi Tiếng Anh → bấm "📸 Xưởng Bộ Đề Thi Ảnh Thực Tế" → cuộn xuống mục "Chuỗi 10 Đề Phủ Trọn 1.000 Ảnh". Mỗi đề gồm 100 ảnh WebP độc bản phủ 32 chủ đề, không lặp lại xuyên suốt cả 10 đề.'
  },
  {
    q: 'TRUE / FALSE / NOT GIVEN khác YES / NO / NOT GIVEN thế nào?',
    a: 'TFNG kiểm tra THÔNG TIN SỰ THẬT khách quan nêu trong bài (số liệu, năm tháng, quy trình). YNNG kiểm tra QUAN ĐIỂM / THÁI ĐỘ của tác giả. FALSE/NO là bài nói NGƯỢC LẠI hoàn toàn; NOT GIVEN là bài không đủ dữ kiện kết luận đúng hay sai.'
  },
  {
    q: 'Quy tắc làm tròn điểm Overall IELTS và VSTEP là gì?',
    a: 'IELTS cộng trung bình 4 kỹ năng rồi làm tròn về mốc 0.5 gần nhất: đuôi .25 làm tròn lên .5 (vd 6.25 → 6.5), đuôi .75 làm tròn lên số nguyên (vd 6.75 → 7.0). VSTEP cộng trung bình 4 kỹ năng (thang 10) rồi làm tròn về 0.5: 4.0–5.5 đạt B1, 6.0–8.0 đạt B2, 8.5–10.0 đạt C1.'
  },
  {
    q: 'Nếu máy tôi vẫn còn lưu giao diện hoặc đáp án cũ trước v70 thì sao?',
    a: 'Hãy tắt hẳn cửa sổ app và mở lại (hoặc nhấn Ctrl + Shift + R trên trình duyệt) để Service Worker v71 nạp dữ liệu mới nhất. Dữ liệu đề chuẩn `cbt-exams.json` hiện đã bật `no-store` và gắn mã build `?v=...` để luôn tươi mới.'
  },
  {
    q: 'Bấm "Làm Lại Chỉ Câu Sai" có làm mất điểm cao nhất của đề gốc không?',
    a: 'Không! Đề làm lại (Chỉ câu sai, Sai + bỏ trống, Gắn cờ, Kỹ năng yếu) được tạo thành bộ đề rèn riêng (`isRetryDrill`), không ghi đè hay làm tụt điểm kỷ lục của bài thi gốc.'
  },
  {
    q: 'Tôi có thể in đề thi ra giấy để làm hoặc giao cho học sinh không?',
    a: 'Hoàn toàn được! Bấm "Xuất Đề Word .docx" ngay ở Phòng Chờ trước khi thi hoặc trên Bảng Kết Quả để nhận file Word chuẩn in A4 kèm ô Họ tên/Lớp/Ngày thi và Phiếu Trả Lời Trắc Nghiệm trang cuối.'
  },
  {
    q: 'Tại sao máy tôi đang ở nền tối và giao diện tự giảm hiệu ứng?',
    a: 'Hệ thống mặc định dùng nền tối Cosmic Dark để dịu mắt ban đêm và kích hoạt chế độ Hiệu Năng AUTO tự nhận diện cấu hình/GPU thiết bị cũ để hạ tải đồ họa giúp làm bài mượt, không đơ lag trên mọi máy.'
  },
  {
    q: 'HSK 7–9 "一卷三级" nghĩa là gì?',
    a: 'Nghĩa là "1 đề thi duy nhất xếp 3 bậc": tất cả thí sinh Cao Đẳng cùng làm 1 đề tổng hợp 5 kỹ năng (Nghe, Đọc, Viết, Dịch, Nói) rồi chấm theo thang IRT 0–100 để cấp bậc HSK 7, HSK 8 hoặc HSK 9.'
  },
  {
    q: 'Mỗi đề thi trong hệ thống có bao nhiêu câu và có bị trùng lặp không?',
    a: 'Tất cả 14 đề Flagship HSK 1–9, 1,200 Siêu Đề HSK, 1,500 Đề IELTS/TOEIC/VSTEP và 1,000 Siêu Đề từng phần tiếng Anh đều chuẩn hóa ĐÚNG 100 CÂU KHÁC NHAU mỗi đề (0 câu trùng lặp).'
  },
  {
    q: 'Làm sao để luyện riêng 1 chủ đề hình ảnh (ví dụ chỉ Nhà Ga hoặc Trà Đạo)?',
    a: 'Mở Xưởng Bộ Đề Thi Ảnh Thực Tế → chọn 1 trong 32 chủ đề có ảnh xem trước → chọn "Luyện Bài Tập Nhanh" (12/20/32/48 câu) hoặc "Tạo Bộ Đề Thi CBT" (20/40/60/100 câu).'
  },
  {
    q: 'Phím tắt nào dùng nhanh nhất trong phòng thi?',
    a: 'Phím 1–4 hoặc A–D để chọn đáp án tức thì, phím mũi tên ← / → để chuyển câu, F để gắn cờ xem lại câu khó, và R để nghe lại audio câu hiện tại.'
  }
];
