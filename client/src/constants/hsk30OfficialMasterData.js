/**
 * hsk30OfficialMasterData.js — Toàn Tập Kiến Thức Chuẩn HSK 3.0 Chính Thống Trung Quốc
 *
 * Tổng hợp đầy đủ & chính xác theo 2 văn bản chính thức của Trung Quốc:
 * 1. Tiêu chuẩn Quốc gia TQ GF0025-2021 《国际中文教育中文水平等级标准》 (Bộ Giáo Dục & Ủy ban Ngôn ngữ Quốc gia TQ)
 * 2. Đề cương thi HSK 3.0 mới nhất của Hán Khảo Quốc Tế CTI (汉考国际 / CLEC 2025–2026)
 *
 * Bao gồm:
 * - Bảng định lượng 3 Đẳng 9 Bậc (三等九级): Âm tiết · Hán tự nhận đọc · Hán tự viết tay (认写分离) · Từ vựng · Ngữ pháp
 * - Cấu trúc đề thi chi tiết từng cấp HSK 1 → HSK 6 & HSK 7–9 (一卷三级: 98 câu · 210 phút · 5 kỹ năng · IRT 0–100)
 * - 16 Chủ đề giao tiếp (话题大纲) & Nhiệm vụ thực chiến (任务大纲)
 * - Hệ thống 572/585 điểm ngữ pháp HSK 3.0 phân cấp từ Bậc 1 đến Bậc 9
 * - Danh mục Hán tự viết tay cốt lõi (手写汉字表) theo từng giai đoạn (có thể bấm tập viết ngay)
 * - Bộ giáo trình chính thống bên Trung Quốc & So sánh HSK 2.0 vs HSK 3.0 + Lộ trình du học CSC
 */

export const HSK30_STANDARD_OVERVIEW = {
  nationalCode: 'GF0025-2021',
  chineseTitle: '国际中文教育中文水平等级标准',
  viTitle: 'Tiêu Chuẩn Trình Độ Tiếng Trung Giáo Dục Quốc Tế (HSK 3.0)',
  issuer: 'Bộ Giáo Dục Trung Quốc (教育部) & Trung tâm Hợp tác Giao lưu Ngôn ngữ (CLEC / 汉考国际 CTI)',
  architecture: '三等九级 (3 Đẳng · 9 Bậc) + 四维基准 (4 Trụ Cột: Âm tiết · Hán tự · Từ vựng · Ngữ pháp) + 五项技能 (5 Kỹ năng: 听·说·读·写·译)',
  highlights: [
    {
      id: 'three_stages',
      icon: '🏛️',
      title: 'Cấu trúc 3 Đẳng 9 Bậc (三等九级)',
      desc: 'Mở rộng từ 6 cấp (HSK 2.0) lên 9 bậc chia thành Sơ đẳng (Bậc 1–3), Trung đẳng (Bậc 4–6) và Cao đẳng (Bậc 7–9 — lần đầu tiên có chuẩn học thuật & biên phiên dịch cấp cao).'
    },
    {
      id: 'read_write_split',
      icon: '✍️',
      title: 'Nguyên tắc Nhận – Viết tách biệt (认写分离)',
      desc: 'Giảm áp lực cho người mới: tổng 3,000–3,088 chữ nhận đọc nhưng chỉ yêu cầu viết tay 1,200–1,600 chữ cốt lõi. Theo đề cương thi CTI mới nhất, HSK 1 chỉ thi nghe-đọc kèm Pinyin, bắt đầu thi viết tay từ HSK 2 (100 chữ).'
    },
    {
      id: 'speaking_mandatory',
      icon: '🎙️',
      title: 'Gắn kết Khẩu ngữ bắt buộc từ HSK 3',
      desc: 'Chấm dứt tình trạng "học câm điếc" ở HSK 2.0: từ HSK 3 trở lên kết hợp chặt chẽ bài thi Khẩu ngữ (HSKK / Speaking) cùng bài thi viết để đánh giá giao tiếp thực tế.'
    },
    {
      id: 'five_skills_translation',
      icon: '🌐',
      title: 'Kỹ năng thứ 5: Dịch thuật (翻译) ở HSK 7–9',
      desc: 'HSK 7–9 thi máy IBT 1 đề duy nhất ("一卷三级" — 98 câu · 210 phút), xét cấp 7/8/9 theo mô hình trắc nghiệm IRT (0–100 điểm/kỹ năng), có hẳn phần Dịch Việt/Anh ↔ Trung.'
    }
  ]
};

export const HSK30_NINE_LEVELS_MATRIX = [
  {
    level: 1,
    code: 'HSK 1',
    stage: 'Sơ Đẳng (初等)',
    stageId: 'S1',
    cefr: 'A1',
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    gf2021: { syllables: '269', readChars: '300', writeChars: '100', words: '500', grammar: '48' },
    ctiExam: { words: '300 (mới 300)', readChars: '246', writeChars: '0 (Pinyin & nhận diện)', grammar: '66' },
    studyHours: '60 – 100 giờ',
    ability: 'Hiểu và dùng câu đơn giản nhất để chào hỏi, giới thiệu bản thân, hỏi giờ, mua đồ, đếm số, giao tiếp sinh tồn cơ bản.',
    examSummary: '40 phút · Nghe + Đọc (có Pinyin toàn bài) · 200 điểm (đạt ≥ 120)'
  },
  {
    level: 2,
    code: 'HSK 2',
    stage: 'Sơ Đẳng (初等)',
    stageId: 'S1',
    cefr: 'A2',
    badgeCls: 'bg-teal-500/20 text-teal-200 border-teal-400/45',
    gf2021: { syllables: '468 (+199)', readChars: '600 (+300)', writeChars: '200 (+100)', words: '1,272 (+772)', grammar: '129 (+81)' },
    ctiExam: { words: '500 (+200)', readChars: '371', writeChars: '100 (bắt đầu viết tay)', grammar: '141' },
    studyHours: '120 – 180 giờ',
    ability: 'Giao tiếp trực tiếp các chủ đề quen thuộc hằng ngày: mua sắm, gọi món, hỏi đường, thời tiết, lịch trình, sở thích.',
    examSummary: '55 phút · Nghe + Đọc + Viết cơ bản · 200 điểm (đạt ≥ 120)'
  },
  {
    level: 3,
    code: 'HSK 3',
    stage: 'Sơ Đẳng (初等)',
    stageId: 'S1',
    cefr: 'B1-',
    badgeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    gf2021: { syllables: '608 (+140)', readChars: '900 (+300)', writeChars: '300 (+100)', words: '2,245 (+973)', grammar: '210 (+81)' },
    ctiExam: { words: '1,000 (+500)', readChars: '655', writeChars: '250', grammar: '237' },
    studyHours: '240 – 320 giờ',
    ability: 'Tự lập sinh hoạt & du lịch tại Trung Quốc; kể chuyện, mô tả trải nghiệm, bày tỏ mong muốn. Bắt đầu gắn liền thi Khẩu ngữ.',
    examSummary: '90 phút + Khẩu ngữ · Nghe + Đọc + Viết + Nói · 300 điểm (đạt ≥ 180)'
  },
  {
    level: 4,
    code: 'HSK 4',
    stage: 'Trung Đẳng (中等)',
    stageId: 'S2',
    cefr: 'B1+/B2-',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    gf2021: { syllables: '724 (+116)', readChars: '1,200 (+300)', writeChars: '400 (mới trung đẳng)', words: '3,245 (+1,000)', grammar: '286 (+76)' },
    ctiExam: { words: '2,000 (+1,000)', readChars: '1,096', writeChars: '400', grammar: '331' },
    studyHours: '400 – 550 giờ',
    ability: 'Ngưỡng đầu vào hệ Đại học TQ & học bổng CSC; thảo luận trôi chảy chủ đề rộng, nghe hiểu bài giảng đại cương, viết đoạn văn logic.',
    examSummary: '105 phút + Khẩu ngữ · Nghe + Đọc + Viết + Nói · 300 điểm (đạt ≥ 180)'
  },
  {
    level: 5,
    code: 'HSK 5',
    stage: 'Trung Đẳng (中等)',
    stageId: 'S2',
    cefr: 'B2',
    badgeCls: 'bg-orange-500/20 text-orange-200 border-orange-400/45',
    gf2021: { syllables: '822 (+98)', readChars: '1,500 (+300)', writeChars: '700 (tích lũy)', words: '4,316 (+1,071)', grammar: '357 (+71)' },
    ctiExam: { words: '3,600 (+1,600)', readChars: '1,527', writeChars: '550', grammar: '401' },
    studyHours: '650 – 850 giờ',
    ability: 'Đọc báo chí TQ, xem phim/thời sự, thuyết trình hoàn chỉnh, viết bài nghị luận/kể chuyện mạch lạc, đủ chuẩn học Đại học top & Thạc sĩ.',
    examSummary: '125 phút + Khẩu ngữ · Nghe + Đọc + Viết đoạn văn + Nói · 300 điểm (đạt ≥ 180)'
  },
  {
    level: 6,
    code: 'HSK 6',
    stage: 'Trung Đẳng (中等)',
    stageId: 'S2',
    cefr: 'C1-',
    badgeCls: 'bg-purple-500/20 text-purple-200 border-purple-400/45',
    gf2021: { syllables: '908 (+86)', readChars: '1,800 (+300)', writeChars: '1,100 (tích lũy)', words: '5,456 (+1,140)', grammar: '424 (+67)' },
    ctiExam: { words: '5,400 (+1,800)', readChars: '1,940', writeChars: '700', grammar: '451' },
    studyHours: '950 – 1,200 giờ',
    ability: 'Nghe đọc dễ dàng văn bản học thuật/báo chí, sửa câu bệnh lý, tóm tắt văn bản dài 1,000 chữ, diễn đạt trôi chảy & chính xác quan điểm chuyên môn.',
    examSummary: '140 phút + Khẩu ngữ · Nghe + Đọc + Sửa lỗi + Tóm tắt + Nói · 300 điểm (đạt ≥ 180)'
  },
  {
    level: 7,
    code: 'HSK 7–9',
    stage: 'Cao Đẳng (高等 • 一卷三级)',
    stageId: 'S3',
    cefr: 'C1+ → C2+',
    badgeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    gf2021: { syllables: '1,110 (+202)', readChars: '3,000 (+1,200)', writeChars: '1,600 (+500)', words: '11,092 (+5,636)', grammar: '572 (+148)' },
    ctiExam: { words: '11,000 (+5,600)', readChars: '3,088', writeChars: '1,200', grammar: '585' },
    studyHours: '1,600 – 2,500+ giờ',
    ability: 'Bậc 7 (tốt nghiệp ĐH chuyên ngữ/cao học), Bậc 8 (nghiên cứu sinh Thạc/Tiến sĩ, biên phiên dịch chuyên nghiệp), Bậc 9 (đỉnh cao học thuật, ngoại giao, văn học & dịch thuật cao cấp).',
    examSummary: 'Thi máy IBT 1 đề duy nhất · 98 câu · 210 phút · 5 kỹ năng (Nghe·Đọc·Viết·Dịch·Nói) · Thang IRT 0–100'
  }
];

export const HSK30_EXAM_BLUEPRINTS = [
  {
    id: 'exam_1_2',
    title: 'HSK 1 & HSK 2 (Sơ Cấp — Nền Tảng)',
    badge: '40–55 phút • 200 điểm (Đạt ≥ 120)',
    color: 'border-emerald-400/40 bg-emerald-950/20',
    skills: [
      {
        name: '🎧 Nghe Hiểu (听力)',
        detail: 'HSK 1: 20 câu (~15p) • HSK 2: 35 câu (~25p). Gồm: Nghe từ/câu phán đoán hình Đúng–Sai, nghe hội thoại ngắn chọn tranh, nghe hỏi đáp chọn đáp án.'
      },
      {
        name: '📖 Đọc Hiểu (阅读)',
        detail: 'HSK 1: 20 câu (~17p) • HSK 2: 25 câu (~22p). Ghép tranh với từ/câu, điền từ vào chỗ trống, ghép câu hỏi – câu trả lời. HSK 1 có Pinyin đầy đủ, HSK 2 giảm dần.'
      },
      {
        name: '✍️ Chữ Hán & Viết (写字)',
        detail: 'HSK 1 chỉ cần nhận diện & Pinyin. Từ HSK 2 bắt đầu kiểm tra 100 Hán tự viết tay cơ bản & sắp xếp câu đơn.'
      }
    ]
  },
  {
    id: 'exam_3_4',
    title: 'HSK 3 & HSK 4 (Chuẩn Giao Tiếp & Du Học Đại Học)',
    badge: '90–105 phút + Khẩu Ngữ • 300 điểm (Đạt ≥ 180)',
    color: 'border-cyan-400/40 bg-cyan-950/20',
    skills: [
      {
        name: '🎧 Nghe Hiểu (听力)',
        detail: 'HSK 3: 40 câu (35p) • HSK 4: 45 câu (30p). Hội thoại dài 2–4 lượt & đoạn văn ngắn (1 lần nghe ở HSK 4), chú trọng ngữ khí, ý ngầm & quan hệ nhân quả.'
      },
      {
        name: '📖 Đọc Hiểu (阅读)',
        detail: 'HSK 3: 30 câu (30p) • HSK 4: 40 câu (40p). Chọn từ điền đoạn, sắp xếp thứ tự 3 câu A–B–C thành đoạn mạch lạc, đọc hiểu chi tiết & suy luận chủ đề.'
      },
      {
        name: '✍️ Viết (书写)',
        detail: 'HSK 3: 10 câu (15p — xếp từ thành câu + viết chữ Hán theo Pinyin). HSK 4: 15 câu (25p — xếp 10 câu phức + nhìn tranh & từ cho sẵn viết 5 câu hoàn chỉnh).'
      },
      {
        name: '🎙️ Khẩu Ngữ Bắt Buộc (HSKK Sơ / Trung Cấp)',
        detail: 'Nghe nhắc lại câu, nghe trả lời nhanh câu hỏi, nhìn tranh kể chuyện (1–2 phút) và trình bày quan điểm ngắn.'
      }
    ]
  },
  {
    id: 'exam_5_6',
    title: 'HSK 5 & HSK 6 (Trung Cao Cấp — Học Bổng & Doanh Nghiệp)',
    badge: '125–140 phút + Khẩu Ngữ Cao Cấp • 300 điểm (Đạt ≥ 180)',
    color: 'border-amber-400/40 bg-amber-950/20',
    skills: [
      {
        name: '🎧 Nghe Hiểu (听力)',
        detail: 'HSK 5: 45 câu (30p) • HSK 6: 50 câu (35p). Phỏng vấn, phóng sự, bài thuyết trình, câu chuyện triết lý (chỉ nghe 1 lần tốc độ tự nhiên bản ngữ).'
      },
      {
        name: '📖 Đọc Hiểu (阅读)',
        detail: 'HSK 5: 45 câu (45p — điền từ, chọn ý khớp, đọc bài dài). HSK 6: 50 câu (50p — 10 câu tìm câu bệnh lý 语病, điền 3–4 từ liên hoàn, điền câu vào đoạn, đọc học thuật).'
      },
      {
        name: '✍️ Viết Luận & Tóm Tắt (书写)',
        detail: 'HSK 5 (40p): 8 câu xếp từ + viết 1 đoạn 80 chữ dùng 5 từ cho sẵn + viết 1 đoạn 80 chữ theo tranh. HSK 6 (45p): Đọc bài 1,000 chữ trong 10 phút rồi viết tóm tắt ~400 chữ trong 35 phút (không nhìn lại đề).'
      },
      {
        name: '🎙️ Khẩu Ngữ Cao Cấp (HSKK 高级)',
        detail: 'Nghe kể lại câu chuyện dài, đọc thành tiếng đoạn văn báo chí chuẩn thanh điệu, trả lời 2 câu hỏi nghị luận xã hội.'
      }
    ]
  },
  {
    id: 'exam_7_9',
    title: 'HSK 7–9 Cao Đẳng ("一卷三级" — 1 Đề Xét 3 Cấp Bậc)',
    badge: 'Thi máy IBT • 98 câu • 210 phút • 5 Kỹ năng (IRT 0–100)',
    color: 'border-rose-400/50 bg-rose-950/25',
    skills: [
      {
        name: '1. 🎧 Nghe Hiểu (听力 — 40 câu · ~30 phút)',
        detail: 'Tin tức thời sự, đàm phán thương mại, tranh biện, bài giảng đại học, phim tài liệu. Gồm: 10 câu Đúng/Sai + 12 câu Chọn/Điền + 18 câu phân tích sâu.'
      },
      {
        name: '2. 📖 Đọc Hiểu (阅读 — 47 câu · 60 phút)',
        detail: 'Báo cáo khảo sát, bài báo khoa học, văn hóa Trung Hoa. Gồm: 28 câu trắc nghiệm + 5 câu sắp xếp đoạn văn học thuật + 14 câu tự luận trả lời ngắn bằng tiếng Trung.'
      },
      {
        name: '3. ✍️ Viết Học Thuật (写作 — 2 bài · 55 phút)',
        detail: 'Bài 1: Phân tích biểu đồ / số liệu / báo cáo thực tế. Bài 2: Viết bài nghị luận xã hội hoặc học thuật chuyên sâu (600+ chữ) bảo vệ quan điểm cá nhân.'
      },
      {
        name: '4. 🌐 Dịch Thuật (翻译 — 4 câu · 41 phút)',
        detail: 'Biên dịch & phiên dịch chuyển ngữ giữa Ngoại ngữ (hỗ trợ Tiếng Việt, Anh, Nhật, Hàn, Thái...) và Tiếng Trung với văn bản thuyết minh, nghị luận & chuyên ngành (đạt chuẩn Tín – Đạt – Nhã).'
      },
      {
        name: '5. 🎙️ Khẩu Ngữ Cao Cấp (口语 — 5 câu · ~24 phút)',
        detail: 'Đọc diễn cảm / thuật lại văn bản ứng dụng & học thuật, ứng biến tranh luận vấn đề nóng xã hội với lập luận sắc bén.'
      }
    ]
  }
];

export const HSK30_OFFICIAL_TOPICS_SYLLABUS = [
  { id: 't1', stage: 'S1', icon: '👋', zh: '个人信息与社交', vi: 'Thông tin cá nhân & Giao tiếp xã hội', tasks: 'Chào hỏi, giới thiệu họ tên/quốc tịch/nghề nghiệp, kết bạn, gọi điện, hẹn gặp, chúc mừng lễ tết.', sampleWords: '你好, 名字, 朋友, 介绍, 认识, 电话' },
  { id: 't2', stage: 'S1', icon: '🏡', zh: '家庭与日常生活', vi: 'Gia đình & Đời sống hằng ngày', tasks: 'Giới thiệu người thân, thời gian biểu sáng–tối, việc nhà, thói quen ăn ngủ, chăm sóc thú cưng.', sampleWords: '家庭, 爸爸, 妈妈, 起床, 休息, 照顾' },
  { id: 't3', stage: 'S1', icon: '🍜', zh: '饮食与点餐文化', vi: 'Ẩm thực & Gọi món nhà hàng', tasks: 'Gọi món, hỏi vị cay/ngọt, đặt đồ ăn qua app (外卖), thanh toán chia bill, giới thiệu đặc sản Trung–Việt.', sampleWords: '菜单, 点菜, 外卖, 好吃, 筷子, 结账' },
  { id: 't4', stage: 'S1', icon: '🛍️', zh: '购物与移动支付', vi: 'Mua sắm & Thanh toán số (3.0 Mới)', tasks: 'Hỏi giá, mặc cả, đổi trả hàng, mua sắm trực tuyến (网购/快递), quét mã QR WeChat Pay / Alipay.', sampleWords: '商店, 便宜, 扫码, 支付, 快递, 打折' },
  { id: 't5', stage: 'S1', icon: '🚄', zh: '交通出行与问路', vi: 'Giao thông, Tàu cao tốc & Hỏi đường', tasks: 'Hỏi đường, đi tàu điện ngầm (地铁), đặt vé tàu cao tốc (高铁), gọi xe công nghệ (打车), làm thủ tục sân bay.', sampleWords: '地铁, 高铁, 机场, 地图, 导航, 出发' },
  { id: 't6', stage: 'S1', icon: '🏫', zh: '学校学习与校园', vi: 'Trường học, Lớp học & Thi cử', tasks: 'Đăng ký môn học, hỏi bài thầy cô, mượn sách thư viện, chuẩn bị kỳ thi, hoạt động ngoại khóa.', sampleWords: '学校, 老师, 图书馆, 作业, 考试, 成绩' },
  { id: 't7', stage: 'S2', icon: '🏥', zh: '健康医疗与运动', vi: 'Sức khỏe, Khám bệnh & Thể thao', tasks: 'Mô tả triệu chứng bệnh, đặt lịch khám, mua thuốc, thói quen dinh dưỡng, tập gym & giữ tinh thần lạc quan.', sampleWords: '医院, 挂号, 发烧, 锻炼, 健康, 坚持' },
  { id: 't8', stage: 'S2', icon: '✈️', zh: '旅游地理与名胜', vi: 'Du lịch, Địa lý & Danh lam thắng cảnh', tasks: 'Lên kế hoạch du lịch, đặt khách sạn, giới thiệu Vạn Lý Trường Thành, Cố Cung, Tây Hồ & phong cảnh Việt Nam.', sampleWords: '旅游, 风景, 护照, 签证, 预订, 攻略' },
  { id: 't9', stage: 'S2', icon: '💼', zh: '职场求职与商务', vi: 'Nghề nghiệp, Phỏng vấn & Thương mại', tasks: 'Viết CV tiếng Trung, phỏng vấn xin việc, họp nhóm, báo cáo tiến độ, thương lượng hợp đồng & chăm sóc khách hàng.', sampleWords: '面试, 简历, 合作, 会议, 效率, 责任' },
  { id: 't10', stage: 'S2', icon: '📱', zh: '网络媒体与数字生活', vi: 'Internet, Mạng xã hội & Đời sống số', tasks: 'Thảo luận livestream, video ngắn, học trực tuyến, bảo mật thông tin cá nhân, mặt tích cực & tiêu cực của mạng xã hội.', sampleWords: '网络, 直播, 短视频, 隐私, 搜索, 分享' },
  { id: 't11', stage: 'S2', icon: '🏮', zh: '中华文化与传统节日', vi: 'Văn hóa Trung Hoa, Lễ hội & Giao lưu', tasks: 'Tết Nguyên Đán, Trung Thu, Đoan Ngọ, thư pháp, trà đạo, kinh kịch, lễ nghi tặng quà & giao tiếp liên văn hóa.', sampleWords: '春节, 中秋, 书法, 茶文化, 习俗, 传统' },
  { id: 't12', stage: 'S2', icon: '🌿', zh: '环境保护与绿色经济', vi: 'Môi trường, Khí hậu & Phát triển xanh', tasks: 'Phân loại rác (垃圾分类), năng lượng tái tạo, xe điện, chống biến đổi khí hậu & lối sống bền vững.', sampleWords: '环保, 节能, 垃圾分类, 气候, 可持续, 绿色' },
  { id: 't13', stage: 'S3', icon: '🤖', zh: '人工智能与前沿科技', vi: 'Trí tuệ nhân tạo (AI) & Khoa học công nghệ', tasks: 'Đọc báo cáo khoa học về AI, dữ liệu lớn (大数据), hàng không vũ trụ, sinh học y dược & đạo đức công nghệ.', sampleWords: '人工智能, 大数据, 算法, 创新, 芯片, 航天' },
  { id: 't14', stage: 'S3', icon: '📊', zh: '宏观经济与全球贸易', vi: 'Kinh tế vĩ mô, Tài chính & Thương mại toàn cầu', tasks: 'Phân tích biểu đồ tăng trưởng, thương mại điện tử xuyên biên giới, đầu tư, chuỗi cung ứng & hợp tác khu vực.', sampleWords: '经济, 贸易, 供应链, 投资, 消费, 转型' },
  { id: 't15', stage: 'S3', icon: '⚖️', zh: '社会治理、法律与教育', vi: 'Xã hội học, Pháp luật & Cải cách giáo dục', tasks: 'Tranh luận bình đẳng giáo dục, già hóa dân số, quyền sở hữu trí tuệ, văn minh đô thị & thiện nguyện cộng đồng.', sampleWords: '法律, 公平, 知识产权, 政策, 舆论, 治理' },
  { id: 't16', stage: 'S3', icon: '📜', zh: '文学哲学、历史与高端翻译', vi: 'Văn học, Triết học, Lịch sử & Biên phiên dịch', tasks: 'Phân tích thành ngữ điển cố (成语), tư tưởng Nho–Đạo, dịch thuật học thuật & diễn văn ngoại giao chuẩn Tín–Đạt–Nhã.', sampleWords: '成语, 哲学, 典故, 翻译, 阐述, 弘扬' }
];

export const HSK30_GRAMMAR_SYSTEM_572 = [
  {
    group: 'Phần 1 • Ngữ Pháp Sơ Đẳng (Bậc 1–3 · 210–237 điểm)',
    stageId: 'S1',
    accent: 'border-cyan-400/40 bg-cyan-950/15',
    items: [
      {
        band: 'Bậc 1',
        code: 'G1-01',
        title: 'Trật tự câu cơ bản Tiếng Trung (SVO + Thời gian/Nơi chốn)',
        formula: 'Chủ ngữ + [Thời gian] + [Tại Nơi Chốn] + [Cách thức] + Động từ + Tân ngữ',
        exampleZh: '我每天晚上八点在图书馆认真学习中文。',
        examplePy: 'Wǒ měitiān wǎnshang bā diǎn zài túshūguǎn rènzhēn xuéxí Zhōngwén.',
        exampleVi: 'Mỗi tối 8 giờ tôi học tiếng Trung chăm chỉ ở thư viện.',
        trap: 'Khác tiếng Việt: Trạng ngữ thời gian và nơi chốn (在 + địa điểm) PHẢI đặt TRƯỚC động từ!'
      },
      {
        band: 'Bậc 1',
        code: 'G1-02',
        title: 'Hệ thống 3 chữ "Đích/Đắc/Địa" (的 · 地 · 得)',
        formula: 'Định ngữ + 的 + Danh từ | Trạng ngữ + 地 + Động từ | Động từ + 得 + Bổ ngữ trình độ',
        exampleZh: '聪明的妹妹认真地写字，写得非常漂亮！',
        examplePy: 'Cōngming de mèimei rènzhēn de xiězì, xiě de fēicháng piàoliang!',
        exampleVi: 'Em gái thông minh viết chữ chăm chỉ, viết vô cùng đẹp!',
        trap: 'Lỗi kinh điển thi HSK 3–4: dùng nhầm 的 thay cho 得 sau động từ khi đánh giá mức độ.'
      },
      {
        band: 'Bậc 1–2',
        code: 'G1-03',
        title: '3 Trợ từ động thái cốt lõi: 了 (hoàn thành/đổi trạng thái) · 着 (duy trì) · 过 (từng trải)',
        formula: 'V + 了 + O (đã làm) | V + 着 + O (đang giữ trạng thái) | V + 过 + O (đã từng, phủ định 没V过)',
        exampleZh: '我去过北京，买了很多书，现在正穿着新衣服看书呢。',
        examplePy: 'Wǒ qùguo Běijīng, mǎile hěn duō shū, xiànzài zhèng chuānzhe xīn yīfu kànshū ne.',
        exampleVi: 'Tôi từng đi Bắc Kinh, đã mua rất nhiều sách, giờ đang mặc áo mới đọc sách.',
        trap: 'Khi phủ định bằng 没 (没有) tuyệt đối KHÔNG giữ 了 ở sau động từ (sai: 没吃了 → đúng: 没吃).'
      },
      {
        band: 'Bậc 2',
        code: 'G1-04',
        title: 'Cấu trúc nhấn mạnh 是……的 (Thời gian · Địa điểm · Phương thức đã xảy ra)',
        formula: 'Chủ ngữ + 是 + [Thời gian / Nơi chốn / Phương tiện / Người] + Động từ + 的',
        exampleZh: '我们是去年坐高铁去上海旅游的。',
        examplePy: 'Wǒmen shì qùnián zuò gāotiě qù Shànghǎi lǚyóu de.',
        exampleVi: 'Chúng tôi đi du lịch Thượng Hải bằng tàu cao tốc vào năm ngoái đấy.',
        trap: 'Chỉ dùng cho sự việc ĐÃ XẢY RA và mục đích là nhấn mạnh hoàn cảnh diễn ra.'
      },
      {
        band: 'Bậc 2–3',
        code: 'G1-05',
        title: 'Hệ thống Câu so sánh: 比 · 没有 · 跟……一样 · 越来越',
        formula: 'A + 比 + B + Tính từ + (一点儿/得多/数量) | A + 没有 + B + (那么) + Tính từ',
        exampleZh: '今天的天气比昨天暖和得多，中文也越学越有趣。',
        examplePy: 'Jīntiān de tiānqì bǐ zuótiān nuǎnhuo de duō, Zhōngwén yě yuè xué yuè yǒuqù.',
        exampleVi: 'Thời tiết hôm nay ấm hơn hôm qua nhiều, tiếng Trung càng học càng thú vị.',
        trap: 'Tuyệt đối KHÔNG dùng 很/非常 trước tính từ trong câu chữ 比 (sai: 比他很高 → đúng: 比他高得多).'
      },
      {
        band: 'Bậc 3',
        code: 'G1-06',
        title: 'Bổ ngữ Kết quả (结果补语) & Bổ ngữ Xu hướng (趋向补语)',
        formula: 'V + 完/好/懂/见/错/清楚 | V + 来/去/上/下/进/出/回/过/起 + 来/去',
        exampleZh: '我听懂了老师的话，赶紧把笔记本拿出来记下来。',
        examplePy: 'Wǒ tīngdǒng le lǎoshī de huà, gǎnjǐn bǎ bǐjìběn ná chūlái jì xiàlái.',
        exampleVi: 'Tôi nghe hiểu lời thầy nói, vội lấy sổ tay ra ghi chép lại.',
        trap: 'Nếu tân ngữ là ĐỊA ĐIỂM thì phải chen vào giữa bổ ngữ xu hướng kép: 走进教室来 (KHÔNG nói 走进来教室).'
      }
    ]
  },
  {
    group: 'Phần 2 • Ngữ Pháp Trung Đẳng (Bậc 4–6 · 424–451 điểm)',
    stageId: 'S2',
    accent: 'border-amber-400/40 bg-amber-950/15',
    items: [
      {
        band: 'Bậc 3–4',
        code: 'G2-01',
        title: 'Câu chữ 把 (Xử lý & dịch chuyển đối tượng xác định)',
        formula: 'Chủ ngữ + [Phó từ/Động từ năng nguyện] + 把 + Tân ngữ xác định + Động từ + Thành phần khác (了/着/bổ ngữ)',
        exampleZh: '请把手机调成静音，然后把这份报告发给我。',
        examplePy: 'Qǐng bǎ shǒujī tiáochéng jìngyīn, ránhòu bǎ zhè fèn bàogào fā gěi wǒ.',
        exampleVi: 'Hãy chỉnh điện thoại sang chế độ im lặng, rồi gửi bản báo cáo này cho tôi.',
        trap: 'Động từ trong câu chữ 把 KHÔNG được đứng trơ trọi một mình và KHÔNG dùng với động từ tâm lý/tồn tại (知道, 喜欢, 有, 在).'
      },
      {
        band: 'Bậc 4',
        code: 'G2-02',
        title: 'Câu bị động chữ 被 / 叫 / 让 & Ý nghĩa bị động ngầm',
        formula: 'Đối tượng chịu tác động + 被/叫/让 + (Tác nhân) + Động từ + Bổ ngữ / 了',
        exampleZh: '那本珍贵的词典被同学借走了，明天才能还回来。',
        examplePy: 'Nà běn zhēnguì de cídiǎn bèi tóngxué jièzǒu le, míngtiān cái néng huán huílái.',
        exampleVi: 'Cuốn từ điển quý đó đã bị bạn học mượn mất rồi, ngày mai mới trả lại được.',
        trap: 'Phó từ phủ định (没/不) và động từ năng nguyện (能/会) phải đứng TRƯỚC chữ 被 (没被发现).'
      },
      {
        band: 'Bậc 4',
        code: 'G2-03',
        title: 'Bổ ngữ Khả năng (可能补语): V + 得/不 + Kết quả/Xu hướng',
        formula: 'Khẳng định: V + 得 + 完/懂/起/了(liǎo) | Phủ định: V + 不 + 完/懂/起/了(liǎo)',
        exampleZh: '这么多生词一天背不完，但每天坚持一定学得好。',
        examplePy: 'Zhème duō shēngcí yì tiān bèi bù wán, dàn měitiān jiānchí yídìng xué de hǎo.',
        exampleVi: 'Nhiều từ mới thế này một ngày không thuộc nổi, nhưng kiên trì mỗi ngày nhất định học tốt.',
        trap: 'Phân biệt 能/可以 (năng lực/cho phép) với V得/不 + Bổ ngữ (điều kiện khách quan có thực hiện nổi không).'
      },
      {
        band: 'Bậc 4–5',
        code: 'G2-04',
        title: 'Bộ Câu Phức Cốt Lõi: Điều kiện · Nhượng bộ · Nhân quả · Lựa chọn',
        formula: '既然…就… | 只要…就… vs 只有…才… | 无论…都… | 即使…也… | 宁可…也不… | 与其…不如…',
        exampleZh: '只要每天练习书写，无论多难的汉字都能掌握；与其死记硬背，不如拆解部首。',
        examplePy: 'Zhǐyào měitiān liànxí shūxiě, wúlùn duō nán de Hànzì dōu néng zhǎngwò; yǔqí sǐjì-yìngbèi, bùrú chāijiě bùshǒu.',
        exampleVi: 'Chỉ cần luyện viết mỗi ngày, bất kể Hán tự khó đến đâu đều nắm vững; thà chiết tự bộ thủ còn hơn học vẹt.',
        trap: '只要…就 (điều kiện đủ) khác hoàn toàn 只有…才 (điều kiện duy nhất cần thiết).'
      },
      {
        band: 'Bậc 5–6',
        code: 'G2-05',
        title: 'Nhận diện 6 nhóm Câu Bệnh Lý kinh điển HSK 6 (语病辨析)',
        formula: '1. Thiếu chủ ngữ (通过…使…) · 2. Phối hợp sai (搭配不当) · 3. Trùng lặp nghĩa · 4. Sai trật tự · 5. Lẫn lộn phủ định kép · 6. Lẫn cấu trúc (句式杂糅)',
        exampleZh: '错误：通过这次学习，使我提高了水平。→ 正确：通过这次学习，我提高了水平。',
        examplePy: 'Tōngguò zhè cì xuéxí, wǒ tígāo le shuǐpíng.',
        exampleVi: 'Bỏ một trong hai chữ 通过 hoặc 使 để tránh câu bị mất chủ ngữ!',
        trap: 'Cặp "通过…使…", "由于…导致…", "大约…左右", "切忌不要…" xuất hiện liên tục trong đề HSK 6.'
      },
      {
        band: 'Bậc 5–6',
        code: 'G2-06',
        title: 'Nghĩa mở rộng của Bổ ngữ Xu hướng (趋向补语引申义)',
        formula: 'V + 起来 (bắt đầu/nhớ ra/nhận xét) | V + 下去 (tiếp tục) | V + 出来 (nhận ra/tạo ra) | V + 过来 (tỉnh lại/kịp xử lý)',
        exampleZh: '看起来很复杂的问题，只要冷静下来坚持做下去，总能找出办法来。',
        examplePy: 'Kàn qǐlái hěn fùzá de wèntí, zhǐyào lěngjìng xiàlái jiānchí zuò xiàqù, zǒng néng zhǎochū bànfǎ lái.',
        exampleVi: 'Vấn đề nhìn qua tưởng phức tạp, chỉ cần bình tĩnh lại kiên trì làm tiếp thì luôn tìm ra cách.',
        trap: 'Chú ý phân biệt 想起来 (nhớ ra chuyện cũ) với 想出来 (nghĩ ra ý tưởng mới).'
      }
    ]
  },
  {
    group: 'Phần 3 • Ngữ Pháp Cao Đẳng, Diễn Ngôn & Dịch Thuật (Bậc 7–9 · 572–585 điểm)',
    stageId: 'S3',
    accent: 'border-rose-400/45 bg-rose-950/15',
    items: [
      {
        band: 'Bậc 7',
        code: 'G3-01',
        title: 'Cấu trúc Văn viết Học thuật & Cổ Hán ngữ thông dụng (书面语框架)',
        formula: '以……为…… | 为……所…… (bị động trang trọng) | 无不…… | 非……莫属 | 岂不…… | 鉴于……特此……',
        exampleZh: '鉴于人工智能技术日新月异，跨学科人才无不为各大企业所青睐。',
        examplePy: 'Jiànyú réngōng zhìnéng jìshù rìxīn-yuèyì, kuà xuékē réncái wúbù wéi gè dà qǐyè suǒ qīnglài.',
        exampleVi: 'Xét thấy công nghệ AI đổi mới từng ngày, nhân tài liên ngành không ai là không được các doanh nghiệp lớn trọng dụng.',
        trap: '为 A 所 B là dạng bị động trang trọng (= 被 A + B), chỉ dùng trong báo cáo, nghị luận, học thuật.'
      },
      {
        band: 'Bậc 7–8',
        code: 'G3-02',
        title: 'Hư từ Nghị luận & Liên kết Diễn ngôn Báo chí (篇章衔接)',
        formula: '诚然…然而… | 固然…但… | 换言之 / 简而言之 | 综上所述 | 由此可见 | 殊不知 | 毋庸置疑',
        exampleZh: '诚然，线上学习极具便利性；然而，面对面交流的情感共鸣亦毋庸置疑。',
        examplePy: 'Chéngrán, xiànshàng xuéxí jí jù biànlìxìng; rán’ér, miànduìmiàn jiāoliú de qínggǎn gòngmíng yì wúyōng-zhìyí.',
        exampleVi: 'Quả thực học trực tuyến vô cùng tiện lợi; tuy nhiên sự đồng cảm khi giao tiếp trực tiếp cũng là điều không thể nghi ngờ.',
        trap: 'Dùng đúng cặp nhượng bộ 固然/诚然…但/然而 giúp bài viết HSK 7–9 tăng điểm mạch lạc (连贯性) cực mạnh.'
      },
      {
        band: 'Bậc 8–9',
        code: 'G3-03',
        title: 'Ngữ pháp Thành Ngữ Tứ Tự (成语) & Biện pháp Tu từ Cao cấp',
        formula: 'Phân rõ chức năng thành ngữ: Làm vị ngữ (实事求是) · Định ngữ (前所未有的) · Trạng ngữ (潜移默化地) · Bổ ngữ (佩服得五体投地)',
        exampleZh: '文化交流总是在潜移默化中增进各国人民的相互理解，功不可没。',
        examplePy: 'Wénhuà jiāoliú zǒngshì zài qiányí-mòhuà zhōng zēngjìn gè guó rénmín de xiānghù lǐjiě, gōngbùkěmò.',
        exampleVi: 'Giao lưu văn hóa luôn âm thầm bồi đắp sự thấu hiểu lẫn nhau giữa nhân dân các nước, công lao không thể phủ nhận.',
        trap: 'Sai sắc thái biểu cảm (褒贬误用): VD 处心积虑 (nghĩa xấu: mưu mô thâm độc) ≠ 呕心沥血 (nghĩa tốt: dốc hết tâm huyết).'
      },
      {
        band: 'Bậc 7–9',
        code: 'G3-04',
        title: '4 Kỹ thuật Vàng Dịch Thuật HSK 7–9 (翻译技巧: 增译 · 省译 · 转换 · 重组)',
        formula: 'Tiếng Việt/Anh thiên về cấu trúc Chính-Phụ (danh từ trước, bổ nghĩa sau) ↔ Tiếng Trung thiên về Phụ-Chính (định ngữ/trạng ngữ trước, trung tâm sau)',
        exampleZh: 'EN/VI: "A report published yesterday shows rapid growth." → ZH: "昨天发布的一份报告显示，增长十分迅速。"',
        examplePy: 'Zuótiān fābù de yí fèn bàogào xiǎnshì, zēngzhǎng shífēn xùnsù.',
        exampleVi: 'Đảo mệnh đề quan hệ về trước danh từ + tách câu dài thành các vế ngắn lưu thủy (流水句) tự nhiên như người bản ngữ TQ.',
        trap: 'Tránh dịch word-by-word kiểu "dịch cứng" (翻译腔); dùng động từ thay cho cụm danh từ hóa kiểu Tây.'
      }
    ]
  }
];

/**
 * Danh mục Hán tự viết tay cốt lõi theo chuẩn HSK 3.0 (认写分离 — 手写汉字表)
 * Người học có thể bấm trực tiếp từng chữ để mở Studio Tập Viết Từng Nét ngay lập tức!
 */
export const HSK30_HANDWRITING_CORE_TIERS = [
  {
    id: 'hw_s1',
    stage: 'Sơ Đẳng (HSK 1–3)',
    badge: 'Bắt đầu từ HSK 2 • 100 → 300 chữ cốt lõi',
    color: 'border-emerald-400/40 bg-emerald-950/20',
    desc: 'Các chữ tượng hình, chỉ sự, hội ý và chữ ghép nền tảng bắt buộc viết chuẩn bút thuận trước khi lên Trung cấp.',
    chars: '一二三四五六七八九十百千万大小多少上下左右中前后内外人人口手目耳心日月的明水火木林森土山石田力男女父子妈爸好学写读听说看听见来去回走跑坐站吃喝买卖钱书本字汉语中文中国天空气雨雪风花草树猫狗鸟鱼车船飞机家校师生友爱喜乐高兴快慢长短新旧冷热早晚年年月星期时分今天明昨现这那谁什么哪怎么为什么因为所以但是如果'
  },
  {
    id: 'hw_s2',
    stage: 'Trung Đẳng (HSK 4–6)',
    badge: 'HSK 4–6 • 400 → 1,100 chữ thực chiến & du học',
    color: 'border-amber-400/40 bg-amber-950/20',
    desc: 'Hán tự tần suất cao trong bài viết luận, email, học đại học tại Trung Quốc, câu chữ 把/被 và đời sống số 3.0.',
    chars: '把被让给向往从离经过根据关于对于按照通过为了由于既然只要只有无论即使虽然然而而且并且或者否则影响决定选择比较联系交流经验环境健康锻炼保护节约发展变化提高增加减少解决完成继续坚持努力成功失败相信怀疑担心满意感动抱歉原谅感谢礼貌尊重负责认真仔细耐心勇敢自信诚实善良聪明活泼习惯文化传统历史科学信息技术网络数据安全隐私效率质量标准条件机会挑战目标计划准备申请签证护照经济贸易社会法律教育研究'
  },
  {
    id: 'hw_s3',
    stage: 'Cao Đẳng (HSK 7–9)',
    badge: 'HSK 7–9 • 1,200 → 1,600 chữ học thuật & dịch thuật',
    color: 'border-rose-400/45 bg-rose-950/20',
    desc: 'Hán tự chuyên sâu dùng cho viết báo cáo biểu đồ, nghị luận xã hội, thành ngữ tứ tự và biên phiên dịch cao cấp.',
    chars: '阐释阐述论证剖析归纳演绎逻辑辩证统筹兼顾举措趋势格局转型升级赋能协同创新突破瓶颈跨越凸显彰显蕴含弘扬传承振兴繁荣鼎盛蓬勃璀璨谦逊谨慎笃定坚韧执着卓绝渊博精辟严谨缜密契合融洽和谐包容公正廉洁敬业奉献担当使命愿景战略宏观微观体系机制模式架构范式维度阈值指标效能效益潜力态势脉络渊源典故修辞隐喻象征悖论歧义语境语篇衔接连贯信达雅译'
  }
];

export const HSK30_OFFICIAL_TEXTBOOKS_CHINA = [
  {
    title: '《国际中文教育中文水平等级标准》(GF0025-2021)',
    publisher: 'Nhà xuất bản Đại học Ngôn ngữ Bắc Kinh (北京语言大学出版社)',
    scope: 'Văn bản gốc chuẩn Quốc gia TQ Bậc 1–9',
    note: 'Chứa trọn vẹn danh mục gốc 1,110 âm tiết, 3,000 chữ nhận đọc, 11,092 từ vựng, 572 điểm ngữ pháp & bảng chữ viết tay.'
  },
  {
    title: '《HSK标准教程》(Bộ Tiêu Chuẩn HSK 1–6 / Bản cập nhật 3.0)',
    publisher: 'NXB Đại học Ngôn ngữ Bắc Kinh & Hán Khảo Quốc Tế (CTI)',
    scope: 'Giáo trình kinh điển nhất tại TQ & toàn cầu',
    note: 'Thiết kế theo triết lý "考教结合 — Lấy thi thúc học", kết hợp bài khóa thực tế, phân tích ngữ pháp, luyện tập chữ Hán & văn hóa.'
  },
  {
    title: '《贯通中文·综合教程》(Quán Thông Trung Văn)',
    publisher: 'NXB Đại học Ngôn ngữ Bắc Kinh (BLCU Press)',
    scope: 'Giáo trình thế hệ mới bám sát 100% HSK 3.0 Bậc 1–9',
    note: 'Cập nhật toàn bộ từ vựng đời sống số hiện đại TQ (扫码, 高铁, 外卖, 人工智能...) và rèn đồng đều 5 kỹ năng 听·说·读·写·译.'
  },
  {
    title: '《国际中文教育中文水平等级标准·语法学习手册》 & 《HSK 7–9级考试大纲》',
    publisher: 'NXB Giáo dục Nhân dân / Hán Khảo Quốc Tế (CTI)',
    scope: 'Sổ tay 572 điểm ngữ pháp & Đề cương thi mẫu HSK 7–9',
    note: 'Tài liệu gối đầu giường cho người luyện thi HSK 4–6 học bổng CSC và thí sinh chinh phục HSK 7–9 (98 câu / 210 phút).'
  }
];

export const HSK30_VS_HSK20_COMPARISON = [
  { metric: 'Hệ thống cấp độ', hsk20: '6 cấp (HSK 1 → HSK 6)', hsk30: '3 Đẳng 9 Bậc (Sơ 1–3 · Trung 4–6 · Cao 7–9)' },
  { metric: 'Tổng vốn từ vựng', hsk20: '5,000 từ (HSK 6)', hsk30: '11,000 – 11,092 từ (tăng hơn 2.2 lần, mở rộng mạnh đời sống số & học thuật)' },
  { metric: 'Số chữ Hán', hsk20: '2,663 chữ (không tách nhận/viết)', hsk30: '3,000–3,088 chữ nhận đọc · 1,200–1,600 chữ viết tay (认写分离)' },
  { metric: 'Hệ thống ngữ pháp', hsk20: 'Chưa có bảng định lượng chuẩn hóa', hsk30: 'Chuẩn hóa chi tiết 572 – 585 điểm ngữ pháp phân bậc rõ ràng' },
  { metric: 'Kỹ năng Khẩu ngữ (说)', hsk20: 'Tách riêng (HSKK tự chọn)', hsk30: 'Gắn kết bắt buộc từ HSK 3 trở lên' },
  { metric: 'Kỹ năng Dịch thuật (译)', hsk20: 'Không có', hsk30: 'Bắt buộc ở HSK 7–9 (4 bài dịch Việt/Anh ↔ Trung trong 41 phút)' },
  { metric: 'Cách xét điểm cao cấp', hsk20: 'Thi riêng từng cấp 1–6', hsk30: 'HSK 7–9 thi 1 đề máy IBT duy nhất (一卷三级), xét cấp theo điểm IRT' }
];
