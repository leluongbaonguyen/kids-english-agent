/**
 * fourStagesCommercialCatalog.js — Canonical 4-Stage Differentiation, Exclusive Features & Needs-Based Buyer Recommender (v137)
 *
 * Designed so parents, middle-schoolers, high-school/university students, and working adults can
 * tell in <10 seconds EXACTLY how the 4 Independent Stages differ, what is EXCLUSIVE to each stage,
 * what noise is stripped away, what outcome they get in 90 days, and which plan maximizes value!
 */

export const STAGE_DIFFERENTIATION_PROFILES = Object.freeze({
  stage_1_kids: {
    stageId: 'stage_1_kids',
    order: 1,
    icon: '🧸',
    shortName: 'Cấp 1 · 1T–Lớp 5',
    commercialTitle: 'Cấp 1: Mầm Non & Tiểu Học (1 Tuổi → Lớp 5)',
    buyerPersona: 'Phụ huynh mua cho bé từ 1–11 tuổi xây nền Song Ngữ vui, phát âm chuẩn & an toàn tuyệt đối',
    priceAdvancedVnd: 149000,
    pricePerDayLabel: '~1.650đ/ngày',
    savingsVsStage4Pct: 50,
    workspaceIdentity: 'Vườn Học Tuổi Thơ 3D — Chữ siêu to, nút chạm rộng, sắc hồng pastel dịu mắt',
    exclusivePillars: [
      '🔤 Bảng Chữ Cái Việt (29) · Anh (26 A–Z) · Trung (Pinyin) & 7 Bài Hát Giọng Em Bé Độc Quyền',
      '🎨 18 Poster Tranh 3D Chạm Là Đọc & 10/10 Siêu Game 3D (Vườn 500 Cây, PvZ, Lật Thẻ, Nuôi Thú)',
      '🛡️ Khóa An Toàn Đúng Tuổi: chỉ mở 5 chuyên đề nền tảng — Phụ Huynh & Admin duyệt mở lý thuyết cao'
    ],
    hiddenNoiseGuarantee: [
      'Ẩn hoàn toàn đề thi IELTS / TOEIC / VSTEP / HSK 6–9 nặng học thuật',
      'Ẩn giao tiếp công sở, dịch video bài giảng đại học & mục gây quá tải cho bé'
    ],
    outcome90Days: 'Bé thuộc trọn bảng chữ cái Việt–Anh–Trung, nghe-nói chuẩn 400+ từ vựng 3D & hình thành thói quen tự học vui mỗi ngày.',
    idealForTag: 'Tiết kiệm nhất · Rẻ hơn Cấp 4 tới 50%'
  },
  stage_2_middle: {
    stageId: 'stage_2_middle',
    order: 2,
    icon: '🚀',
    shortName: 'Cấp 2 · Lớp 6–9',
    commercialTitle: 'Cấp 2: Trung Học Cơ Sở (Lớp 6 → Lớp 9)',
    buyerPersona: 'Phụ huynh & Học sinh THCS muốn bứt phá điểm 9–10 trên lớp, ôn thi vào 10 & Cambridge KET/PET',
    priceAdvancedVnd: 199000,
    pricePerDayLabel: '~2.200đ/ngày',
    savingsVsStage4Pct: 33,
    workspaceIdentity: 'Học Đường THCS Cyan–Cobalt — Năng động, bảng KPI tiến độ & chuỗi tự học kỷ luật',
    exclusivePillars: [
      '📖 MỞ FULL 100% 32 Chuyên Đề Lý Thuyết Anh (A0→C2) & Trung (HSK 1–9) — nắm chắc ngữ pháp thi vào 10',
      '🏛️ 500 Đề Vào Lớp 10 · Cambridge Flyers/KET/PET · HSK 1–5 + Xuất Đề Word (.docx) + Sổ Lỗi AI 6 Tầng',
      '✍️ Tập Viết 214 Bộ Thủ Khang Hy + Đấu Trường 300 Ải & Phòng Học Thi Đấu 2–6 Máy P2P cùng bạn bè'
    ],
    hiddenNoiseGuarantee: [
      'Ẩn hoàn toàn mục mầm non (Poster thiếu nhi, game ghép hình bé nhỏ)',
      'Ẩn giao tiếp công sở/hồ sơ du học đại học giúp học sinh THCS tập trung 100% vào điểm số'
    ],
    outcome90Days: 'Làm chủ 100% 12 thì, bị động, câu điều kiện, 214 bộ thủ & tự tin đạt 9–10 điểm thi vào 10 / KET–PET / HSK 2–3.',
    idealForTag: 'Phổ biến nhất THCS · Bứt phá vào 10'
  },
  stage_3_hs_uni: {
    stageId: 'stage_3_hs_uni',
    order: 3,
    icon: '🎓',
    shortName: 'Cấp 3 · Lớp 10–ĐH',
    commercialTitle: 'Cấp 3: THPT & Đại Học (Lớp 10 → Sinh Viên)',
    buyerPersona: 'Học sinh cấp 3 & Sinh viên Đại học cần luyện thi IELTS · TOEIC · VSTEP · THPT/HSG · HSK 1–9',
    priceAdvancedVnd: 249000,
    pricePerDayLabel: '~2.750đ/ngày',
    savingsVsStage4Pct: 17,
    workspaceIdentity: 'Giảng Đường Học Thuật Indigo–Gold — Bố cục 2 cột Khảo thí & Nghiên cứu không xao nhãng',
    exclusivePillars: [
      '🏆 Lò Khảo Thí Chuyên Sâu: 500 → 4.400+ Đề IELTS · TOEIC · VSTEP · THPT/HSG & Phòng Thi CBT HSK 1–9',
      '🎙️ Full 97 Quy Tắc Nối Từ – Bỏ Từ Học Thuật + Sổ Phân Tích Lỗi 6 Tầng + Xuất Đề Word (.docx)',
      '🎬 Studio Dịch Video Bài Giảng AI (Whisper) + 11.000 Từ HSK 3.0 & Cẩm Nang Chiến Thuật Thi Thật'
    ],
    hiddenNoiseGuarantee: [
      'Ẩn hoàn toàn khu Game giải trí trẻ em, Vườn cây, Lật thẻ & Poster hoạt hình',
      'Tối giản 100% cho cường độ luyện đề cao điểm và học thuật nghiêm túc'
    ],
    outcome90Days: 'Tăng +1.0 đến +1.5 Band IELTS, vượt mốc 750+ TOEIC / VSTEP B2–C1 hoặc chinh phục HSK 4–6 chuẩn CTI 3.0.',
    idealForTag: 'Tối ưu Khảo thí · Chuẩn Band điểm cao'
  },
  stage_4_pro_abroad: {
    stageId: 'stage_4_pro_abroad',
    order: 4,
    icon: '💼',
    shortName: 'Cấp 4 · Đi Làm & Du Học',
    commercialTitle: 'Cấp 4: Đi Làm · Thi Bằng · Du Học · Giao Tiếp (18+)',
    buyerPersona: 'Người đi làm bận rộn, ứng viên thi chứng chỉ cấp tốc, phỏng vấn công sở & chuẩn bị Du học CSC',
    priceAdvancedVnd: 299000,
    pricePerDayLabel: '~3.300đ/ngày',
    savingsVsStage4Pct: 0,
    workspaceIdentity: 'Executive Studio 18+ Obsidian–Gold — Phiên học ngắn 5p/10p/25p, tối giản chuyên nghiệp',
    exclusivePillars: [
      '🎭 1.000 Tình Huống Giao Tiếp Đời Sống, Công Sở, Họp Hành, Đàm Phán & Sân Bay (SQLite + AI Roleplay)',
      '🗣️ 97 Mẫu Nối Từ – Nuốt Âm – Bỏ Từ Bản Xứ + Tiếng Anh Công Sở AI 2026 & Kính Ngữ Hoa Ngữ (敬语)',
      '✈️ Thi Lấy Bằng Cấp Tốc (IELTS · TOEIC · VSTEP · HSK 1–9) + Bộ Hồ Sơ & Phỏng Vấn Du Học CSC + Dịch Video Họp AI'
    ],
    hiddenNoiseGuarantee: [
      'Ẩn hoàn toàn game trẻ em, bảng chữ cái mầm non, đấu trường ải & hoạt hình',
      'Mỗi chức năng gắn sẵn thời lượng 5p/10p/25p để học ngay giữa giờ nghỉ trưa hoặc buổi tối'
    ],
    outcome90Days: 'Phản xạ giao tiếp công sở & đời sống tự tin, nghe hiểu tốc độ bản xứ, đủ năng lực thi chứng chỉ & phỏng vấn Du học.',
    idealForTag: 'Thực chiến 18+ · Công sở & Du học'
  }
});

/**
 * 12-Dimension Side-by-Side Comparison Matrix Across All 4 Stages (Crystal-Clear Buying Decision!)
 */
export const FOUR_STAGE_12_DIMENSIONS = Object.freeze([
  {
    id: 'target_audience',
    icon: '🎯',
    label: 'Đối tượng & Mục tiêu chính',
    stage_1_kids: { badge: 'Bé 1T–Lớp 5', tone: 'pink', text: 'Làm quen bảng chữ cái, phát âm chuẩn & yêu thích song ngữ' },
    stage_2_middle: { badge: 'HS Lớp 6–9', tone: 'cyan', text: 'Bứt phá điểm 9–10 THCS, thi vào 10 & Cambridge KET/PET' },
    stage_3_hs_uni: { badge: 'HS 10–Sinh viên', tone: 'indigo', text: 'Chinh phục IELTS · TOEIC · VSTEP · THPT/HSG & HSK 1–9' },
    stage_4_pro_abroad: { badge: '18+ Đi làm/Du học', tone: 'amber', text: 'Giao tiếp công sở/đời sống, thi bằng cấp tốc & Du học CSC' }
  },
  {
    id: 'workspace_ui',
    icon: '🎨',
    label: 'Thiết kế Giao diện Độc lập',
    stage_1_kids: { badge: 'Vườn Tuổi Thơ', tone: 'pink', text: 'Chữ to, nút rộng, màu hồng pastel + linh vật thân thiện' },
    stage_2_middle: { badge: 'Học Đường THCS', tone: 'cyan', text: 'Cyan–Cobalt hiện đại, bảng KPI điểm 10 & chuỗi tự học' },
    stage_3_hs_uni: { badge: 'Giảng Đường 2 Cột', tone: 'indigo', text: 'Indigo–Gold học thuật, tách rõ Khảo thí & Bàn Nghiên cứu' },
    stage_4_pro_abroad: { badge: 'Executive 18+', tone: 'amber', text: 'Obsidian–Gold tối giản, nút học nhanh 5p / 10p / 25p' }
  },
  {
    id: 'exclusive_flagship',
    icon: '⭐',
    label: 'Tính năng ĐỘC QUYỀN nổi bật nhất',
    stage_1_kids: { badge: 'ĐỘC QUYỀN C1', tone: 'pink', text: '7 Bài Hát Chữ Cái Giọng Em Bé + 18 Poster 3D + Vườn 500 Cây & PvZ' },
    stage_2_middle: { badge: 'ĐỘC QUYỀN C2', tone: 'cyan', text: 'Đề Vào 10 & KET/PET + 214 Bộ thủ + Đấu Trường 300 Ải + P2P 2–6 máy' },
    stage_3_hs_uni: { badge: 'ĐỘC QUYỀN C3', tone: 'indigo', text: '4.400+ Đề IELTS/TOEIC/VSTEP/HSK 1–9 + Xuất Word + Dịch Bài Giảng AI' },
    stage_4_pro_abroad: { badge: 'ĐỘC QUYỀN C4', tone: 'amber', text: '1.000 Tình Huống Công Sở + 97 Nối Âm + Phỏng Vấn Du Học CSC + Micro-Session' }
  },
  {
    id: 'theory_policy',
    icon: '📚',
    label: 'Bách Khoa Lý Thuyết (32 chuyên đề)',
    stage_1_kids: { badge: '🔒 Khóa An Toàn', tone: 'pink', text: 'Chỉ mở 5 chuyên đề nền đúng tuổi (Ba Mẹ/Admin duyệt mở thêm)' },
    stage_2_middle: { badge: '✅ Mở Full 32/32', tone: 'emerald', text: 'Mở 100% — trọng tâm 12 Thì, Bị Động, Điều Kiện, 的地得, 把/被' },
    stage_3_hs_uni: { badge: '✅ Mở Full 32/32', tone: 'emerald', text: 'Mở 100% — chuyên sâu Đảo ngữ C1–C2, Writing 8.5+, HSK 7–9' },
    stage_4_pro_abroad: { badge: '✅ Mở Full 32/32', tone: 'emerald', text: 'Mở 100% — nhấn mạnh Anh ngữ Công sở AI 2026 & Kính ngữ' }
  },
  {
    id: 'vocab_hsk_scope',
    icon: '🔤',
    label: 'Kho Từ Vựng Anh 3D & HSK 3.0',
    stage_1_kids: { badge: 'L1–L4 · HSK 1–3', tone: 'pink', text: '600+ từ trực quan có tranh 3D (Màu sắc, Con vật, Gia đình)' },
    stage_2_middle: { badge: 'L2–L4 · HSK 1–5', tone: 'cyan', text: 'Từ vựng A2–B2 chuẩn THCS + 70 bài HSK 3.0 + 214 Bộ thủ' },
    stage_3_hs_uni: { badge: 'L4–L6 · HSK 3–9', tone: 'indigo', text: 'Academic Word List, Collocations C1–C2 & 10.896 từ HSK 3.0' },
    stage_4_pro_abroad: { badge: 'Chuyên Ngành 11k', tone: 'amber', text: 'Từ điển Longman chuyên ngành + Hoa ngữ thương mại & du học' }
  },
  {
    id: 'exam_suite',
    icon: '🏛️',
    label: 'Phòng Thi & Đề Khảo Thí Chuẩn',
    stage_1_kids: { badge: '➖ Ẩn cho gọn', tone: 'slate', text: 'Ẩn đề thi nặng; thay bằng Bài tập tranh 3D & Quiz vui' },
    stage_2_middle: { badge: '✅ 500 đề THCS', tone: 'cyan', text: 'Thi vào 10 · Flyers/KET/PET · HSK 1–5 + Xuất Word (.docx)' },
    stage_3_hs_uni: { badge: '🔥 Trọng Tâm', tone: 'indigo', text: 'IELTS · TOEIC · VSTEP · THPT/HSG · CBT HSK 1–9 + Cẩm nang đề' },
    stage_4_pro_abroad: { badge: '✅ Bằng Cấp Tốc', tone: 'amber', text: 'Luyện đề cấp tốc lấy bằng IELTS · TOEIC · VSTEP · HSK 1–9' }
  },
  {
    id: 'games_arena',
    icon: '🎮',
    label: '10 Siêu Game 3D & Đấu Trường 300 Ải',
    stage_1_kids: { badge: '🔥 Trọng Tâm #1', tone: 'pink', text: 'Mở FULL 10/10 Game 3D, Lật Thẻ, Vườn 500 Cây, PvZ học từ' },
    stage_2_middle: { badge: '✅ Đấu Trường P2P', tone: 'cyan', text: 'Đấu Trường 300 Ải & Thi đấu 2–6 Máy (ẩn game mầm non)' },
    stage_3_hs_uni: { badge: '➖ Ẩn cho tập trung', tone: 'slate', text: 'Ẩn hoàn toàn khu game (chỉ mở lại nếu bật VIP Full Menu)' },
    stage_4_pro_abroad: { badge: '➖ Ẩn cho tập trung', tone: 'slate', text: 'Ẩn hoàn toàn game giải trí để tối đa hóa thời gian bận rộn' }
  },
  {
    id: 'scenarios_connected',
    icon: '🎭',
    label: '1.000 Tình Huống Giao Tiếp & 97 Nối Âm',
    stage_1_kids: { badge: '➖ Ẩn công sở', tone: 'slate', text: 'Chỉ học câu chào hỏi & giao tiếp gia đình ngắn gọn dễ nhớ' },
    stage_2_middle: { badge: '✅ 500 Học Đường', tone: 'cyan', text: '500 tình huống trường lớp + IPA & quy tắc nối âm nền tảng' },
    stage_3_hs_uni: { badge: '✅ 97 Nối–Bỏ Từ', tone: 'indigo', text: 'Full 97 quy tắc nối/nuốt âm bắt trọn bài nghe IELTS/TOEIC' },
    stage_4_pro_abroad: { badge: '🔥 Trọng Tâm #1', tone: 'amber', text: 'Full 1.000 tình huống Công sở/Sân bay/Đàm phán + AI Roleplay' }
  },
  {
    id: 'video_whisper_zoom',
    icon: '🎬',
    label: 'Video HD · Dịch Video AI Whisper & Zoom',
    stage_1_kids: { badge: '50 Video Bé', tone: 'pink', text: 'Video thiếu nhi song ngữ vui nhộn (ẩn công cụ dịch bài giảng)' },
    stage_2_middle: { badge: '50 Video + P2P', tone: 'cyan', text: 'Video bài giảng THCS + Phòng học nhóm 2–6 máy trực tuyến' },
    stage_3_hs_uni: { badge: '✅ Dịch Video AI', tone: 'indigo', text: 'Tách phụ đề song ngữ bài giảng YouTube/MP4 + Zoom (VIP)' },
    stage_4_pro_abroad: { badge: '✅ Video Họp + Zoom', tone: 'amber', text: 'Dịch video họp/chuyên ngành Whisper AI + Lớp Zoom Live (VIP)' }
  },
  {
    id: 'parent_mistake_tools',
    icon: '🩺',
    label: 'Cổng Phụ Huynh & Sổ Chữa Lỗi AI 6 Tầng',
    stage_1_kids: { badge: '👨‍👩‍👧 Phụ Huynh Quản', tone: 'pink', text: 'Cổng Phụ Huynh quản giờ học, duyệt lý thuyết & nhận báo cáo' },
    stage_2_middle: { badge: '✅ Chữa Lỗi + PH', tone: 'cyan', text: 'Sổ Chữa Lỗi AI 6 tầng + Báo cáo tuần gửi trực tiếp Phụ Huynh' },
    stage_3_hs_uni: { badge: '✅ Chữa Lỗi Band', tone: 'indigo', text: 'Phân tích lỗi sai 6 tầng + Chấm phát âm AI + Gia sư 200 lượt/ngày' },
    stage_4_pro_abroad: { badge: '✅ Focus & Note', tone: 'amber', text: 'Chấm khẩu hình AI + Note nhanh Alt+N + Focus Timer 10–25p' }
  },
  {
    id: 'study_abroad_writing',
    icon: '✈️',
    label: 'Tập Viết 214 Bộ Thủ & Du Học CSC',
    stage_1_kids: { badge: 'Ô Mễ Tự Cách Bé', tone: 'pink', text: 'Tập tô nét chữ Hán cơ bản dễ thương (ẩn hồ sơ du học)' },
    stage_2_middle: { badge: '✅ 214 Bộ Thủ', tone: 'cyan', text: 'Tập viết chuẩn bút thuận 214 bộ thủ Khang Hy & chiết tự' },
    stage_3_hs_uni: { badge: '✅ 214 Bộ + CSC', tone: 'indigo', text: 'Tập viết chữ Hán nâng cao + Luyện học bổng Du học CSC (VIP)' },
    stage_4_pro_abroad: { badge: '🔥 Du Học CSC', tone: 'amber', text: 'Bộ câu hỏi phỏng vấn Học bổng CSC & định hướng du học/việc làm' }
  },
  {
    id: 'pricing_value',
    icon: '💳',
    label: 'Chi Phí Tối Ưu Theo Đúng Nhu Cầu',
    stage_1_kids: { badge: '149.000đ / 90 ngày', tone: 'pink', text: 'Chỉ ~1.650đ/ngày · Rẻ nhất, không trả tiền thừa cho IELTS/Công sở' },
    stage_2_middle: { badge: '199.000đ / 90 ngày', tone: 'cyan', text: 'Chỉ ~2.200đ/ngày · Trọn bộ điểm 10 THCS & vào 10' },
    stage_3_hs_uni: { badge: '249.000đ / 90 ngày', tone: 'indigo', text: 'Chỉ ~2.750đ/ngày · Rẻ hơn 1 buổi học thêm IELTS/HSK' },
    stage_4_pro_abroad: { badge: '299.000đ / 90 ngày', tone: 'amber', text: 'Chỉ ~3.300đ/ngày · Hoặc 👑 VIP 499k/năm mở FULL cả 4 cấp!' }
  }
]);

/**
 * 5-Option Interactive Buyer Needs Matcher ("Chọn Nhu Cầu Trong 10 Giây")
 */
export const BUYER_NEEDS_GUIDE = Object.freeze([
  {
    id: 'need_kids_parent',
    icon: '🧸',
    questionLabel: 'Mua cho con (1 tuổi → Lớp 5)',
    shortDesc: 'Học bảng chữ cái, bài hát em bé, từ vựng 3D & game an toàn',
    recommendedStage: 'stage_1_kids',
    recommendedTier: 'advanced',
    badge: 'Tiết kiệm 50%',
    whyText: 'Chọn Cấp 1 Nâng Cao (149.000đ/90 ngày): có đủ 7 Bài Hát Em Bé, 18 Poster 3D, Vườn 500 Cây, Cổng Phụ Huynh quản lý — không tốn tiền cho phần IELTS/Công sở bé chưa dùng.'
  },
  {
    id: 'need_thcs_exam10',
    icon: '🚀',
    questionLabel: 'HS Lớp 6–9 ôn điểm 10 & vào 10',
    shortDesc: 'Mở full lý thuyết, thi vào 10, KET/PET, viết 214 bộ thủ',
    recommendedStage: 'stage_2_middle',
    recommendedTier: 'advanced',
    badge: 'Chuẩn THCS',
    whyText: 'Chọn Cấp 2 Nâng Cao (199.000đ/90 ngày): mở 100% 32 chuyên đề Lý thuyết, 500 đề vào 10/KET–PET, 214 Bộ thủ, Sổ lỗi AI 6 tầng & phòng thi đấu 2–6 máy cùng bạn bè.'
  },
  {
    id: 'need_hs_uni_certs',
    icon: '🎓',
    questionLabel: 'Lớp 10–ĐH luyện IELTS · TOEIC · VSTEP · HSK',
    shortDesc: 'Lò luyện đề khảo thí, chữa lỗi sâu, xuất Word, dịch bài giảng',
    recommendedStage: 'stage_3_hs_uni',
    recommendedTier: 'advanced',
    badge: 'Luyện Thi Pro',
    whyText: 'Chọn Cấp 3 Nâng Cao (249.000đ/90 ngày): tập trung tuyệt đối vào 500 đề/kỳ, 97 Nối âm học thuật, Xuất Word & Sổ lỗi 6 tầng. Nếu cần full 4.400+ đề & Dịch Video AI Whisper, chọn VIP Pro 499k/năm.'
  },
  {
    id: 'need_adult_career',
    icon: '💼',
    questionLabel: 'Đi làm cần giao tiếp, thi bằng hoặc du học',
    shortDesc: 'Học nhanh 10p/ngày, 1.000 tình huống công sở & phỏng vấn CSC',
    recommendedStage: 'stage_4_pro_abroad',
    recommendedTier: 'advanced',
    badge: 'Thực Chiến 18+',
    whyText: 'Chọn Cấp 4 Nâng Cao (299.000đ/90 ngày): mở 500 tình huống công sở/đời sống, 97 Nối–Nuốt âm bản xứ & đề thi lấy bằng cấp tốc. Nâng lên VIP Pro 499k/năm mở đủ 1.000 tình huống + AI Roleplay + Du học CSC + Zoom!'
  },
  {
    id: 'need_family_vip_full',
    icon: '👑',
    questionLabel: 'Mở FULL 100% cả 4 Cấp (hoặc cả nhà dùng chung)',
    shortDesc: 'Không giới hạn AI 24/7, Zoom Live, 4.400+ đề, dùng cả 4 giao diện',
    recommendedStage: 'stage_4_pro_abroad',
    recommendedTier: 'vip_pro',
    badge: 'Rẻ nhất / năm (-44%)',
    whyText: 'Chọn 👑 VIP Pro Master Pass (499.000đ/365 ngày — chỉ 1.367đ/ngày!): mở FULL 100% cả 4 giao diện độc lập, bỏ khóa tuần tự, Zoom Live, Dịch Video AI, 1.000 tình huống & Gia sư AI Không Giới Hạn!'
  }
]);

export function recommendPlanByNeed(needId = '') {
  const match = BUYER_NEEDS_GUIDE.find((n) => n.id === needId) || BUYER_NEEDS_GUIDE[0];
  const stageProfile = STAGE_DIFFERENTIATION_PROFILES[match.recommendedStage] || STAGE_DIFFERENTIATION_PROFILES.stage_2_middle;
  return {
    ...match,
    stageProfile,
    recommendedPriceVnd: match.recommendedTier === 'vip_pro' ? 499000 : stageProfile.priceAdvancedVnd
  };
}
