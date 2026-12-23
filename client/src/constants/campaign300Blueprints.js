/**
 * campaign300Blueprints.js — 300-Stage Bilingual Campaign Architecture
 * 10 Realms (T1..T10) × 3 Chapters × 10 Stages = 300 Unique Curated Stages (900 Stars)
 *
 * Every stage (#1..#300) has a deterministic bespoke mission title, chapter theme,
 * rotating exercise mode, boss guardian metadata, modifier badge, and non-repeating seed.
 */

export const CAMPAIGN_TOTAL_REALMS = 10;
export const CAMPAIGN_CHAPTERS_PER_REALM = 3;
export const CAMPAIGN_STAGES_PER_CHAPTER = 10;
export const CAMPAIGN_STAGES_PER_REALM = CAMPAIGN_CHAPTERS_PER_REALM * CAMPAIGN_STAGES_PER_CHAPTER; // 30
export const CAMPAIGN_TOTAL_STAGES = CAMPAIGN_TOTAL_REALMS * CAMPAIGN_STAGES_PER_REALM; // 300
export const CAMPAIGN_MAX_STARS = CAMPAIGN_TOTAL_STAGES * 3; // 900

export const CAMPAIGN_REALMS = [
  {
    tier: 1,
    code: 'T1',
    name: 'Khởi Nguyên',
    realmTitle: 'Thung Lũng Bình Minh',
    rankTitle: 'Tân Binh Tri Thức',
    subtitle: 'Khởi đầu • Pre-A1 • HSK 1',
    biome: 'Thảo nguyên nắng sớm',
    lore: 'Bước chân đầu tiên vào thế giới song ngữ Anh–Trung với từ vựng gần gũi, hình ảnh 3D trực quan và cấu trúc câu ngắn.',
    emoji: '🌱',
    accentHex: '#34d399',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-500',
    surfaceGlow: 'border-emerald-400/35 bg-emerald-950/20',
    badgeCls: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    questionsPerStage: 6,
    xpPerCorrect: 15,
    stageBonusXp: 65,
    mazeSize: 5,
    chapterNames: [
      'Cổng Bình Minh & Nhận Diện',
      'Khu Vườn Từ Vựng Sống Động',
      'Ngọn Đồi Phản Xạ Khởi Nguyên'
    ],
    chapterEmblems: ['🌅', '🌿', '🌻'],
    miniBosses: {
      5: { name: 'Thỏ Bông Nhanh Trí', emoji: '🐰', title: 'Thủ Vệ Cỏ Non', quote: 'Nhảy qua ải đầu cùng tớ nào!' },
      10: { name: 'Sóc Vàng Kho Hạt', emoji: '🐿️', title: 'Boss Chương I', quote: 'Đủ tinh mắt để mở cổng Chương II chưa?' },
      15: { name: 'Mèo Mây Tò Mò', emoji: '🐱', title: 'Thủ Vệ Vườn Hoa', quote: 'Meow! Kiểm tra từ vựng Anh–Trung ngay nhé!' },
      20: { name: 'Hươu Sao Rừng Sớm', emoji: '🦌', title: 'Boss Chương II', quote: 'Vững nhịp ghép câu mới bước vào Chương III!' },
      25: { name: 'Gấu Trúc Học Đường', emoji: '🐼', title: 'Hộ Vệ Đỉnh Đồi', quote: 'Chỉ còn 5 ải nữa là gặp Cú Hiền Triết rồi!' }
    },
    grandBoss: {
      name: 'Cú Hiền Triết Bình Minh',
      emoji: '🦉',
      title: 'Boss Đại Cõi I (Ải 30)',
      quote: 'Chứng minh nền tảng Khởi Nguyên vững chắc để mở cánh cổng Đảo Sao Mai!',
      rewardTitle: 'Huy Hiệu Bình Minh'
    }
  },
  {
    tier: 2,
    code: 'T2',
    name: 'Tập Sự',
    realmTitle: 'Đảo Sao Mai',
    rankTitle: 'Học Giả Tập Sự',
    subtitle: 'Sơ cấp • A1 • HSK 1–2',
    biome: 'Quần đảo pha lê xanh',
    lore: 'Mở rộng vốn từ giao tiếp hằng ngày, nối câu ngắn tự nhiên và luyện nhận mặt Hán tự căn bản.',
    emoji: '⭐',
    accentHex: '#38bdf8',
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    surfaceGlow: 'border-sky-400/35 bg-sky-950/20',
    badgeCls: 'bg-sky-500/20 text-sky-200 border-sky-400/45',
    questionsPerStage: 6,
    xpPerCorrect: 18,
    stageBonusXp: 85,
    mazeSize: 5,
    chapterNames: [
      'Bến Cảng Giao Tiếp Sơ Cấp',
      'Vịnh San Hô Ghép Câu',
      'Hải Đăng Sao Mai Tỏa Sáng'
    ],
    chapterEmblems: ['⛵', '🐚', '🗼'],
    miniBosses: {
      5: { name: 'Cá Heo Lướt Sóng', emoji: '🐬', title: 'Thủ Vệ Bến Cảng', quote: 'Bắt nhịp tốc độ sóng biển song ngữ nhé!' },
      10: { name: 'Rùa Ngọc Đại Dương', emoji: '🐢', title: 'Boss Chương I', quote: 'Chậm mà chắc — không được sai nghĩa nhé!' },
      15: { name: 'Chim Cánh Cụt Băng', emoji: '🐧', title: 'Thủ Vệ Vịnh Xanh', quote: 'Sắp xếp câu thật gọn gàng nào!' },
      20: { name: 'Bạch Tuộc Thông Thái', emoji: '🐙', title: 'Boss Chương II', quote: '8 vòi tri thức kiểm tra cả Anh lẫn Trung!' },
      25: { name: 'Hải Âu Gió Biển', emoji: '🕊️', title: 'Hộ Vệ Hải Đăng', quote: 'Vượt gió lớn để chinh phục Đỉnh Sao Mai!' }
    },
    grandBoss: {
      name: 'Cáo Bạc Ánh Sao',
      emoji: '🦊',
      title: 'Boss Đại Cõi II (Ải 60)',
      quote: 'Sự lanh lợi là chìa khóa! Đánh bại ta để tiến vào Pháo Đài Chiến Binh!',
      rewardTitle: 'La Bàn Sao Mai'
    }
  },
  {
    tier: 3,
    code: 'T3',
    name: 'Chiến Binh',
    realmTitle: 'Pháo Đài Ngôn Ngữ',
    rankTitle: 'Chiến Binh Song Ngữ',
    subtitle: 'Sơ trung • A2 • HSK 2–3',
    biome: 'Thành cổ rực lửa hoàng hôn',
    lore: 'Tăng tốc phản xạ đọc hiểu, mở khóa cụm động từ, lượng từ HSK 2–3 và kỹ năng chuyển ngữ chính xác.',
    emoji: '🔥',
    accentHex: '#fb923c',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    surfaceGlow: 'border-amber-400/35 bg-amber-950/20',
    badgeCls: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    questionsPerStage: 7,
    xpPerCorrect: 22,
    stageBonusXp: 115,
    mazeSize: 6,
    chapterNames: [
      'Cổng Thành Rèn Luyện',
      'Đấu Trường Cụm Từ & Ngữ Pháp',
      'Đài Lửa Chiến Binh Song Ngữ'
    ],
    chapterEmblems: ['🛡️', '⚔️', '🔥'],
    miniBosses: {
      5: { name: 'Hổ Con Xung Phong', emoji: '🐯', title: 'Thủ Vệ Cổng Thành', quote: 'Giữ chuỗi combo thật cao nhé chiến binh!' },
      10: { name: 'Bò Tót Kiên Định', emoji: '🦬', title: 'Boss Chương I', quote: 'Bản lĩnh thật sự được thử qua cấu trúc câu!' },
      15: { name: 'Đại Bàng Săn Chữ', emoji: '🦅', title: 'Thủ Vệ Tháp Canh', quote: 'Mắt tinh nhìn ra ngay đáp án chính xác!' },
      20: { name: 'Báo Đốm Tia Chớp', emoji: '🐆', title: 'Boss Chương II', quote: 'Phản xạ nhanh nhưng phải chuẩn từng nét!' },
      25: { name: 'Hiệp Sĩ Giáp Lửa', emoji: '🤺', title: 'Hộ Vệ Đài Lửa', quote: 'Đỉnh pháo đài ngay trước mắt rồi!' }
    },
    grandBoss: {
      name: 'Sư Tử Hoàng Kim',
      emoji: '🦁',
      title: 'Boss Đại Cõi III (Ải 90)',
      quote: 'Gầm vang pháo đài! Vượt qua bài sát hạch Hoàng Kim để vào Tháp Pha Lê!',
      rewardTitle: 'Khiên Hoàng Kim'
    }
  },
  {
    tier: 4,
    code: 'T4',
    name: 'Học Giả',
    realmTitle: 'Tháp Pha Lê Tri Thức',
    rankTitle: 'Học Giả Tinh Anh',
    subtitle: 'Trung cấp • B1 • HSK 3–4',
    biome: 'Thư viện tinh thể lam tím',
    lore: 'Chinh phục câu phức, phân biệt từ đồng nghĩa tinh tế, bộ thủ Hán tự và dịch ngữ cảnh chuẩn xác.',
    emoji: '💎',
    accentHex: '#818cf8',
    gradient: 'from-cyan-400 via-indigo-500 to-purple-600',
    surfaceGlow: 'border-indigo-400/35 bg-indigo-950/20',
    badgeCls: 'bg-indigo-500/20 text-indigo-200 border-indigo-400/45',
    questionsPerStage: 7,
    xpPerCorrect: 28,
    stageBonusXp: 150,
    mazeSize: 6,
    chapterNames: [
      'Sảnh Pha Lê Từ Loại',
      'Thư Viện Ngữ Cảnh & Dịch Thuật',
      'Đỉnh Tháp Học Giả Tinh Anh'
    ],
    chapterEmblems: ['💠', '📖', '🔮'],
    miniBosses: {
      5: { name: 'Thiên Nga Ngọc Bích', emoji: '🦢', title: 'Thủ Vệ Sảnh Lam', quote: 'Chọn đúng sắc thái nghĩa giữa các từ gần nhau!' },
      10: { name: 'Sếu Bạc Thư Pháp', emoji: '🦩', title: 'Boss Chương I', quote: 'Hán tự & đánh vần chuẩn mới qua cửa này!' },
      15: { name: 'Nhện Pha Lê Dệt Câu', emoji: '🕸️', title: 'Thủ Vệ Mạng Ngữ Pháp', quote: 'Đan các mảnh từ thành câu chuẩn xác!' },
      20: { name: 'Nhân Sư Giải Đố', emoji: '🗿', title: 'Boss Chương II', quote: 'Câu đố song ngữ đòi hỏi tư duy mạch lạc!' },
      25: { name: 'Pháp Sư Tinh Thể', emoji: '🧙', title: 'Hộ Vệ Đỉnh Tháp', quote: 'Một bước nữa để đối đầu Khổng Tước Pha Lê!' }
    },
    grandBoss: {
      name: 'Khổng Tước Pha Lê',
      emoji: '🦚',
      title: 'Boss Đại Cõi IV (Ải 120)',
      quote: 'Trí tuệ lấp lánh ngàn sắc! Hãy chứng tỏ đẳng cấp Học Giả Tinh Anh!',
      rewardTitle: 'Ngọc Pha Lê Tri Thức'
    }
  },
  {
    tier: 5,
    code: 'T5',
    name: 'Cao Thủ',
    realmTitle: 'Vương Quốc Học Thuật',
    rankTitle: 'Cao Thủ Ngôn Ngữ',
    subtitle: 'Trung cao • B2 • HSK 4–5',
    biome: 'Cung điện tử đằng hoàng gia',
    lore: 'Làm chủ từ vựng học thuật B2, thành ngữ ngắn HSK 4–5, câu điều kiện và chuyển ngữ đa tầng.',
    emoji: '👑',
    accentHex: '#e879f9',
    gradient: 'from-fuchsia-500 via-purple-600 to-pink-500',
    surfaceGlow: 'border-fuchsia-400/35 bg-fuchsia-950/20',
    badgeCls: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    questionsPerStage: 8,
    xpPerCorrect: 35,
    stageBonusXp: 200,
    mazeSize: 7,
    chapterNames: [
      'Đại Lộ Vương Triều',
      'Học Viện Thành Ngữ & Biện Luận',
      'Điện Vương Miện Cao Thủ'
    ],
    chapterEmblems: ['🏛️', '📜', '👑'],
    miniBosses: {
      5: { name: 'Hiệp Sĩ Hoa Hồng', emoji: '🌹', title: 'Thủ Vệ Đại Lộ', quote: 'Ngôn từ đẹp phải chuẩn cả ngữ pháp!' },
      10: { name: 'Voi Ngọc Hoàng Gia', emoji: '🐘', title: 'Boss Chương I', quote: 'Trí nhớ siêu phàm sẽ dẫn lối chiến thắng!' },
      15: { name: 'Hồ Ly Chín Đuôi', emoji: '🦊', title: 'Thủ Vệ Học Viện', quote: 'Cẩn thận những đáp án nhiễu cực tinh vi!' },
      20: { name: 'Chiến Mã Bạch Kim', emoji: '🐴', title: 'Boss Chương II', quote: 'Phi nước đại qua 10 câu học thuật liên tiếp!' },
      25: { name: 'Nữ Vương Bàn Cờ', emoji: '♛', title: 'Hộ Vệ Điện Chính', quote: 'Nước cờ quyết định trước Kỳ Lân Vương Miện!' }
    },
    grandBoss: {
      name: 'Kỳ Lân Vương Miện',
      emoji: '🦄',
      title: 'Boss Đại Cõi V (Ải 150)',
      quote: 'Nửa hành trình 300 ải! Vượt qua ta để bước lên Trạm Ngân Hà Đại Sư!',
      rewardTitle: 'Vương Miện Cao Thủ'
    }
  },
  {
    tier: 6,
    code: 'T6',
    name: 'Đại Sư',
    realmTitle: 'Trạm Ngân Hà Tri Thức',
    rankTitle: 'Đại Sư Trí Tuệ',
    subtitle: 'Nâng cao • C1 • HSK 5–6',
    biome: 'Trạm quỹ đạo giữa dải ngân hà',
    lore: 'Tiến vào kho từ vựng khoa học, bách khoa thế giới, Hán tự đa nét và cấu trúc diễn đạt chuẩn C1.',
    emoji: '🚀',
    accentHex: '#a78bfa',
    gradient: 'from-violet-500 via-fuchsia-600 to-rose-500',
    surfaceGlow: 'border-violet-400/35 bg-violet-950/20',
    badgeCls: 'bg-violet-500/20 text-violet-200 border-violet-400/45',
    questionsPerStage: 8,
    xpPerCorrect: 44,
    stageBonusXp: 260,
    mazeSize: 7,
    chapterNames: [
      'Quỹ Đạo Bách Khoa Quanh Ta',
      'Khoang Điều Khiển Song Ngữ',
      'Cổng Nhảy Ánh Sáng Đại Sư'
    ],
    chapterEmblems: ['🛰️', '🚀', '🪐'],
    miniBosses: {
      5: { name: 'Phi Hành Gia Sao Chổi', emoji: '👨‍🚀', title: 'Thủ Vệ Quỹ Đạo', quote: 'Khởi động động cơ tư duy C1 ngay!' },
      10: { name: 'Vệ Tinh Lượng Tử', emoji: '🛰️', title: 'Boss Chương I', quote: 'Độ chính xác phải đạt chuẩn quỹ đạo!' },
      15: { name: 'Người Máy Thư Viện', emoji: '🤖', title: 'Thủ Vệ Kho Dữ Liệu', quote: 'Quét chuẩn mọi ký tự Hán & đánh vần Anh!' },
      20: { name: 'Đô Đốc Ngân Hà', emoji: '☄️', title: 'Boss Chương II', quote: 'Bão thiên thạch bài tập tổng hợp bắt đầu!' },
      25: { name: 'Kỹ Sư Hố Đen', emoji: '🌀', title: 'Hộ Vệ Cổng Nhảy', quote: 'Giữ vững trái tim trước Siêu Trí Tuệ Orion!' }
    },
    grandBoss: {
      name: 'Siêu Trí Tuệ Orion',
      emoji: '🤖',
      title: 'Boss Đại Cõi VI (Ải 180)',
      quote: 'Mạch lượng tử đã kích hoạt! Chứng minh trí tuệ con người vượt trên mọi thuật toán!',
      rewardTitle: 'Lõi Ngân Hà Đại Sư'
    }
  },
  {
    tier: 7,
    code: 'T7',
    name: 'Huyền Thoại',
    realmTitle: 'Tinh Vân Kỳ Lân',
    rankTitle: 'Huyền Thoại Song Ngữ',
    subtitle: 'Chuyên sâu • C1+ • HSK 6–7',
    biome: 'Tinh vân hồng lam rực sáng',
    lore: 'Độ sâu học thuật vượt trội với thành ngữ bốn chữ, từ vựng học thuật hiếm và tốc độ xử lý bậc cao.',
    emoji: '🌌',
    accentHex: '#f472b6',
    gradient: 'from-pink-500 via-rose-500 to-amber-400',
    surfaceGlow: 'border-pink-400/35 bg-pink-950/20',
    badgeCls: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    questionsPerStage: 9,
    xpPerCorrect: 54,
    stageBonusXp: 340,
    mazeSize: 8,
    chapterNames: [
      'Cánh Cổng Tinh Vân Rực Rỡ',
      'Hành Lang Thành Ngữ Cổ Điển',
      'Đỉnh Lửa Phượng Hoàng'
    ],
    chapterEmblems: ['🌌', '🌠', '🔥'],
    miniBosses: {
      5: { name: 'Tinh Linh Sao Băng', emoji: '🧚', title: 'Thủ Vệ Tinh Vân', quote: 'Nhanh như sao băng, chuẩn như kim cương!' },
      10: { name: 'Sư Tử Tinh Cầu', emoji: '🦁', title: 'Boss Chương I', quote: 'Thử thách kép Anh–Trung không khoan nhượng!' },
      15: { name: 'Hạc Thần Vũ Trụ', emoji: '🦢', title: 'Thủ Vệ Thành Ngữ', quote: 'Hiểu sâu tầng nghĩa mới xứng Huyền Thoại!' },
      20: { name: 'Chiến Thần Ánh Sáng', emoji: '⚔️', title: 'Boss Chương II', quote: '20 ải Tinh Vân đã qua — hãy bứt phá!' },
      25: { name: 'Cận Vệ Lửa Hồng', emoji: '🛡️', title: 'Hộ Vệ Đỉnh Lửa', quote: 'Phượng Hoàng Tinh Vân đang chờ ngươi!' }
    },
    grandBoss: {
      name: 'Phượng Hoàng Tinh Vân',
      emoji: '🦅',
      title: 'Boss Đại Cõi VII (Ải 210)',
      quote: 'Tái sinh từ tri thức bất diệt! Đánh bại ta để bước lên Đỉnh Cực Quang!',
      rewardTitle: 'Lông Vũ Huyền Thoại'
    }
  },
  {
    tier: 8,
    code: 'T8',
    name: 'Thần Đồng',
    realmTitle: 'Đỉnh Cực Quang Bạch Dương',
    rankTitle: 'Thần Đồng Song Ngữ',
    subtitle: 'Tinh thông • C2 • HSK 7–8',
    biome: 'Đỉnh băng cực quang sấm sét',
    lore: 'Bài sát hạch phản xạ siêu tốc, độ chính xác cao và khả năng chuyển đổi linh hoạt giữa Anh ngữ C2 & HSK cao cấp.',
    emoji: '⚡',
    accentHex: '#22d3ee',
    gradient: 'from-cyan-400 via-sky-500 to-violet-500',
    surfaceGlow: 'border-cyan-400/35 bg-cyan-950/20',
    badgeCls: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    questionsPerStage: 9,
    xpPerCorrect: 66,
    stageBonusXp: 430,
    mazeSize: 8,
    chapterNames: [
      'Bậc Thang Cực Quang',
      'Đấu Trường Sấm Sét Phản Xạ',
      'Đỉnh Tuyết Thần Đồng'
    ],
    chapterEmblems: ['❄️', '⚡', '🏔️'],
    miniBosses: {
      5: { name: 'Cú Tuyết Băng Giá', emoji: '🦉', title: 'Thủ Vệ Bậc Thang', quote: 'Giữ cái đầu lạnh để chọn đúng 100%!' },
      10: { name: 'Gấu Bắc Cực Đế Vương', emoji: '🐻‍❄️', title: 'Boss Chương I', quote: 'Sức mạnh trí tuệ làm tan băng giá!' },
      15: { name: 'Linh Miêu Lôi Điện', emoji: '⚡', title: 'Thủ Vệ Sấm Sét', quote: 'Từng giây đếm ngược — tập trung tối đa!' },
      20: { name: 'Kỵ Sĩ Cực Quang', emoji: '🛡️', title: 'Boss Chương II', quote: 'Chứng tỏ bản lĩnh Thần Đồng đích thực!' },
      25: { name: 'Bạch Hổ Đỉnh Tuyết', emoji: '🐯', title: 'Hộ Vệ Đỉnh Cao', quote: 'Chỉ còn một cửa ải trước Lang Thần!' }
    },
    grandBoss: {
      name: 'Lang Thần Sấm Sét',
      emoji: '🐺',
      title: 'Boss Đại Cõi VIII (Ải 240)',
      quote: 'Sấm sét gầm vang! Vượt qua đỉnh Cực Quang để tiến vào Long Điện Cửu Thiên!',
      rewardTitle: 'Ấn Sấm Sét Thần Đồng'
    }
  },
  {
    tier: 9,
    code: 'T9',
    name: 'Chí Tôn',
    realmTitle: 'Long Điện Cửu Thiên',
    rankTitle: 'Chí Tôn Ngôn Ngữ',
    subtitle: 'Bậc thầy • C2+ • HSK 8–9',
    biome: 'Cung điện mây vàng cửu thiên',
    lore: 'Đỉnh cao học thuật song ngữ với mật độ câu hỏi lớn, xoay vòng đủ 6 kỹ năng và yêu cầu chuẩn xác gần như tuyệt đối.',
    emoji: '🐉',
    accentHex: '#f59e0b',
    gradient: 'from-amber-400 via-red-500 to-fuchsia-600',
    surfaceGlow: 'border-amber-400/40 bg-amber-950/25',
    badgeCls: 'bg-amber-500/20 text-amber-100 border-amber-400/50',
    questionsPerStage: 10,
    xpPerCorrect: 78,
    stageBonusXp: 540,
    mazeSize: 9,
    chapterNames: [
      'Cửu Trùng Mây Vàng',
      'Thư Các Hoàng Kim Chí Tôn',
      'Long Trì Cửu Thiên Quyết Đấu'
    ],
    chapterEmblems: ['☁️', '🏮', '🐉'],
    miniBosses: {
      5: { name: 'Kỳ Lân Lửa Đỏ', emoji: '🔥', title: 'Thủ Vệ Cổng Mây', quote: 'Bước lên Cửu Thiên không dành cho kẻ do dự!' },
      10: { name: 'Huyền Vũ Cổ Đại', emoji: '🐢', title: 'Boss Chương I', quote: 'Vững như bàn thạch qua 10 thử thách liên hoàn!' },
      15: { name: 'Bạch Hổ Thần Tướng', emoji: '🐅', title: 'Thủ Vệ Thư Các', quote: 'Mọi kỹ năng nghe-đọc-viết đều bị kiểm định!' },
      20: { name: 'Chu Tước Hoàng Kim', emoji: '🐦‍🔥', title: 'Boss Chương II', quote: 'Ngọn lửa Chí Tôn rực cháy!' },
      25: { name: 'Long Vệ Thiên Đình', emoji: '⚔️', title: 'Hộ Vệ Long Trì', quote: 'Thanh Long Cửu Thiên đang chờ người xứng đáng!' }
    },
    grandBoss: {
      name: 'Thanh Long Cửu Thiên',
      emoji: '🐉',
      title: 'Boss Đại Cõi IX (Ải 270)',
      quote: 'Chỉ còn 30 ải cuối cùng! Hạ gục ta để bước lên Ngai Vàng Toàn Tri!',
      rewardTitle: 'Long Châu Chí Tôn'
    }
  },
  {
    tier: 10,
    code: 'T10',
    name: 'Siêu Cấp Vũ Trụ',
    realmTitle: 'Ngai Vàng Toàn Tri',
    rankTitle: 'Bá Chủ Vũ Trụ Toàn Tri',
    subtitle: 'Cosmic Grandmaster • C2+ • HSK 9+',
    biome: 'Vũ trụ hoàng kim vô cực',
    lore: '30 thử thách tối thượng cuối cùng của hành trình 300 ải — nơi ghi danh những nhà chinh phục song ngữ Anh–Trung huyền thoại!',
    emoji: '👑✨',
    accentHex: '#fde047',
    gradient: 'from-amber-300 via-pink-500 to-cyan-400',
    surfaceGlow: 'border-amber-300/45 bg-amber-950/25',
    badgeCls: 'bg-amber-400/25 text-amber-100 border-amber-300/60',
    questionsPerStage: 10,
    xpPerCorrect: 95,
    stageBonusXp: 700,
    mazeSize: 9,
    chapterNames: [
      'Hành Lang Tinh Không Vô Cực',
      'Thử Thách Tối Thượng 6 Kỹ Năng',
      'Ngai Vàng Toàn Tri — Ải 300'
    ],
    chapterEmblems: ['✨', '🌟', '👑'],
    miniBosses: {
      5: { name: 'Thiên Sứ Thời Gian', emoji: '⏳', title: 'Thủ Vệ Tinh Không', quote: 'Vượt tốc độ ánh sáng với độ chuẩn tuyệt đối!' },
      10: { name: 'Thần Thủ Hộ Thiên Hà', emoji: '🌌', title: 'Boss Chương I', quote: 'Cửa ải 280! Huyền thoại đang thành hình!' },
      15: { name: 'Kiến Trúc Sư Vũ Trụ', emoji: '📐', title: 'Thủ Vệ Tối Thượng', quote: 'Kết cấu ngôn ngữ hoàn mỹ không tì vết!' },
      20: { name: 'Nữ Thần Tinh Tú', emoji: '🌟', title: 'Boss Chương II', quote: 'Ải 290! Chỉ còn 10 ải chạm đỉnh 300!' },
      25: { name: 'Tướng Quân Toàn Tri', emoji: '👑', title: 'Hộ Vệ Ngai Vàng', quote: 'Ải 295! Trận cuối cùng của thiên hà sắp mở ra!' }
    },
    grandBoss: {
      name: 'Hoàng Đế Tinh Không',
      emoji: '👑',
      title: 'TRÙM CUỐI VŨ TRỤ (ẢI 300)',
      quote: 'Chinh phục Ải 300 để khắc tên bất tử trên Ngai Vàng Toàn Tri Song Ngữ!',
      rewardTitle: 'Vương Miện Toàn Tri 300'
    }
  }
];

const MODE_LABELS = {
  mcq: { label: 'Trắc Nghiệm', short: 'Trắc Nghiệm', emoji: '🎯' },
  image_guess: { label: 'Nhìn Hình 3D', short: 'Hình 3D', emoji: '🖼️' },
  translate: { label: 'Dịch Câu Chuẩn', short: 'Dịch Câu', emoji: '🌐' },
  scramble: { label: 'Sắp Xếp Câu', short: 'Sắp Xếp', emoji: '🧩' },
  write_hanzi: { label: 'Viết Hán Tự & Đánh Vần', short: 'Viết Chữ', emoji: '✍️' },
  vi_to_build: { label: 'Việt → Anh/Trung', short: 'Chuyển Ngữ', emoji: '⚡' },
  mixed: { label: 'Tổng Hợp 6 Kỹ Năng', short: 'Tổng Hợp', emoji: '🧠' }
};

// Carefully curated 10-stage cadence per Chapter:
// Zero adjacent mode repeats, escalating rhythm, elite mini-boss at 5, chapter boss at 10.
const CHAPTER_STAGE_TEMPLATES = [
  // Chapter 1 (stages 1..10)
  [
    { mode: 'mcq', title: 'Khởi Động Nhận Diện', subtitle: 'Khởi đầu vững nhịp với từ vựng chuẩn ngữ cảnh', modifier: null },
    { mode: 'image_guess', title: 'Triển Lãm Hình 3D', subtitle: 'Quan sát biểu tượng 3D để bật phản xạ nghĩa tức thì', modifier: null },
    { mode: 'translate', title: 'Cầu Nối Phiên Dịch', subtitle: 'Chọn bản dịch tiếng Việt tự nhiên & chuẩn xác nhất', modifier: null },
    { mode: 'write_hanzi', title: 'Luyện Nét & Đánh Vần', subtitle: 'Ghép đúng Hán tự theo Pinyin hoặc đánh vần từ Anh', modifier: { id: 'precision', label: '✍️ Chuẩn Từng Nét', tone: 'amber' } },
    { mode: 'mixed', title: 'Thử Thách Thủ Vệ', subtitle: 'Đánh bại Thủ Vệ đầu tiên bằng chuỗi đa kỹ năng', modifier: { id: 'mini_boss', label: '🛡️ Thủ Vệ Tinh Anh', tone: 'cyan' } },
    { mode: 'scramble', title: 'Lắp Ráp Cấu Trúc', subtitle: 'Sắp xếp mảnh từ xáo trộn thành câu hoàn chỉnh', modifier: null },
    { mode: 'vi_to_build', title: 'Tia Chớp Chuyển Ngữ', subtitle: 'Từ nghĩa tiếng Việt dựng lại câu Anh–Trung mượt mà', modifier: { id: 'speed', label: '⚡ Phản Xạ Tốc Độ', tone: 'sky', timerSec: 28 } },
    { mode: 'mcq', title: 'Mật Mã Ngữ Nghĩa', subtitle: 'Phân biệt từ đồng loại & điền từ chuẩn cấu trúc', modifier: null },
    { mode: 'translate', title: 'Tiền Trạm Boss Chương', subtitle: 'Tổng duyệt dịch thuật & ngữ cảnh trước cửa Boss', modifier: { id: 'combo', label: '🔥 Săn Chuỗi Combo', tone: 'orange' } },
    { mode: 'mixed', title: 'Quyết Đấu Boss Chương I', subtitle: 'Vượt Boss Chương I với độ chính xác cao & giới hạn tim', modifier: { id: 'chapter_boss', label: '⚔️ Boss Chương', tone: 'fuchsia' } }
  ],
  // Chapter 2 (stages 11..20)
  [
    { mode: 'image_guess', title: 'Mở Màn Khám Phá 3D', subtitle: 'Mở rộng trường từ vựng mới qua hình ảnh trực quan', modifier: null },
    { mode: 'scramble', title: 'Đường Đua Trật Tự Câu', subtitle: 'Ghép câu đúng ngữ pháp Anh ngữ & trật tự Hán ngữ', modifier: null },
    { mode: 'mcq', title: 'Giải Mã Ngữ Cảnh Kép', subtitle: 'Chọn đáp án chuẩn xác giữa các phương án cùng từ loại', modifier: null },
    { mode: 'write_hanzi', title: 'Khắc Chữ Thư Pháp', subtitle: 'Ghi nhớ mặt chữ Hán & chính tả tiếng Anh không sai sót', modifier: { id: 'precision', label: '✍️ Chuẩn Từng Nét', tone: 'amber' } },
    { mode: 'mixed', title: 'Thủ Vệ Giữa Hành Trình', subtitle: 'Vượt Thủ Vệ Chương II để nhận kho XP & Xu thưởng', modifier: { id: 'mini_boss', label: '🛡️ Thủ Vệ Tinh Anh', tone: 'cyan' } },
    { mode: 'translate', title: 'Sắc Thái Dịch Chuẩn', subtitle: 'Nắm bắt ý chính tự nhiên qua câu thực tế song ngữ', modifier: null },
    { mode: 'vi_to_build', title: 'Chuyển Ngữ Siêu Tốc', subtitle: 'Hoàn thiện câu song ngữ dưới áp lực đồng hồ tốc độ', modifier: { id: 'speed', label: '⚡ Đấu Tốc Độ', tone: 'sky', timerSec: 25 } },
    { mode: 'image_guess', title: 'Kho Tàng Biểu Tượng', subtitle: 'Liên kết hình ảnh 3D với phát âm & nghĩa chuẩn', modifier: null },
    { mode: 'scramble', title: 'Luyện Công Phá Trận', subtitle: 'Tăng tốc lắp ghép câu dài trước ngưỡng Boss Chương II', modifier: { id: 'combo', label: '🔥 Song Ngữ Tổng Lực', tone: 'orange' } },
    { mode: 'mixed', title: 'Quyết Đấu Boss Chương II', subtitle: 'Đánh bại Boss Chương II để tiến vào chặng cuối của Cõi', modifier: { id: 'chapter_boss', label: '⚔️ Boss Chương', tone: 'fuchsia' } }
  ],
  // Chapter 3 (stages 21..30)
  [
    { mode: 'translate', title: 'Khởi Chặng Đột Phá', subtitle: 'Mở đầu Chương III với các mẫu câu giàu ngữ cảnh', modifier: null },
    { mode: 'mcq', title: 'Hành Lang Suy Luận', subtitle: 'Tư duy chọn từ chuẩn xác với mật độ thử thách cao hơn', modifier: null },
    { mode: 'vi_to_build', title: 'Kiến Tạo Câu Song Ngữ', subtitle: 'Tự tay dựng câu Anh–Trung từ đề bài tiếng Việt', modifier: null },
    { mode: 'write_hanzi', title: 'Thử Lửa Hán Tự & Chính Tả', subtitle: 'Vượt qua bài kiểm tra viết chữ độ chính xác cao', modifier: { id: 'precision', label: '✍️ Thư Pháp Tinh Anh', tone: 'amber' } },
    { mode: 'mixed', title: 'Hộ Vệ Cổng Boss Cõi', subtitle: 'Vượt Hộ Vệ tinh anh trước 5 ải cuối cùng của Đại Cõi', modifier: { id: 'mini_boss', label: '🛡️ Hộ Vệ Tinh Anh', tone: 'cyan' } },
    { mode: 'scramble', title: 'Bão Tố Ngữ Pháp', subtitle: 'Ghép mạch câu chuẩn xác không nhầm trật tự', modifier: null },
    { mode: 'mcq', title: 'Tăng Tốc Phản Xạ Cực Hạn', subtitle: 'Trắc nghiệm tốc độ cao rèn phản xạ bậc thầy', modifier: { id: 'speed', label: '⚡ Siêu Tốc Độ', tone: 'sky', timerSec: 22 } },
    { mode: 'image_guess', title: 'Thị Giác Siêu Trí Tuệ', subtitle: 'Nhận diện nhanh từ vựng khó qua hình minh họa 3D', modifier: null },
    { mode: 'vi_to_build', title: 'Cửa Ải Áp Chót', subtitle: 'Bài tập tổng duyệt cuối cùng ngay trước ngai Boss Cõi', modifier: { id: 'combo', label: '🔥 Tiền Đồn Boss Cõi', tone: 'orange' } },
    { mode: 'mixed', title: 'Trận Quyết Đấu Boss Đại Cõi', subtitle: 'Chiến thắng Trùm Đại Cõi để thăng cấp & mở khóa Cõi mới!', modifier: { id: 'realm_boss', label: '👑 BOSS ĐẠI CÕI', tone: 'gold' } }
  ]
];

export function getRealmBlueprint(tier = 1) {
  const safeTier = Math.max(1, Math.min(CAMPAIGN_TOTAL_REALMS, Math.floor(Number(tier) || 1)));
  return CAMPAIGN_REALMS[safeTier - 1];
}

export function getCampaignStageBlueprint(tier = 1, stage = 1) {
  const safeTier = Math.max(1, Math.min(CAMPAIGN_TOTAL_REALMS, Math.floor(Number(tier) || 1)));
  const safeStage = Math.max(1, Math.min(CAMPAIGN_STAGES_PER_REALM, Math.floor(Number(stage) || 1)));
  const realm = getRealmBlueprint(safeTier);
  const globalNumber = (safeTier - 1) * CAMPAIGN_STAGES_PER_REALM + safeStage;
  const chapter = Math.ceil(safeStage / CAMPAIGN_STAGES_PER_CHAPTER); // 1..3
  const stageInChapter = ((safeStage - 1) % CAMPAIGN_STAGES_PER_CHAPTER) + 1; // 1..10
  const tpl = CHAPTER_STAGE_TEMPLATES[chapter - 1][stageInChapter - 1];

  const isRealmBoss = safeStage === CAMPAIGN_STAGES_PER_REALM;
  const isChapterBoss = !isRealmBoss && (safeStage === 10 || safeStage === 20);
  const isMiniBoss = !isRealmBoss && !isChapterBoss && safeStage % 5 === 0;
  const stageType = isRealmBoss
    ? 'realm_boss'
    : isChapterBoss
      ? 'chapter_boss'
      : isMiniBoss
        ? 'mini_boss'
        : 'standard';

  const bossMeta = isRealmBoss
    ? realm.grandBoss
    : isChapterBoss || isMiniBoss
      ? realm.miniBosses[safeStage] || null
      : null;

  const baseQ = realm.questionsPerStage;
  const questionCount = isRealmBoss
    ? Math.min(15, baseQ + 4)
    : isChapterBoss
      ? Math.min(13, baseQ + 2)
      : isMiniBoss
        ? Math.min(12, baseQ + 1)
        : Math.min(12, baseQ + (chapter === 3 ? 1 : 0));

  const passPct = isRealmBoss ? 80 : isChapterBoss ? 78 : isMiniBoss ? 75 : 75;
  const maxHearts = isRealmBoss ? 3 : isChapterBoss ? 3 : isMiniBoss ? 4 : 0;
  const secondsPerQuestion = tpl.modifier?.timerSec
    ? Math.max(16, tpl.modifier.timerSec - Math.floor((safeTier - 1) / 3) * 2)
    : 0;

  const xpBonus = isRealmBoss
    ? Math.round(realm.stageBonusXp * 2.2)
    : isChapterBoss
      ? Math.round(realm.stageBonusXp * 1.45)
      : isMiniBoss
        ? Math.round(realm.stageBonusXp * 1.2)
        : realm.stageBonusXp;

  const coinsBonus = isRealmBoss
    ? 120 + safeTier * 25
    : isChapterBoss
      ? 65 + safeTier * 14
      : isMiniBoss
        ? 40 + safeTier * 8
        : 20 + safeTier * 4;

  const starsBonus = isRealmBoss ? 40 : isChapterBoss ? 24 : isMiniBoss ? 18 : 12;
  const modeInfo = MODE_LABELS[tpl.mode] || MODE_LABELS.mcq;

  const title = isRealmBoss
    ? `${realm.grandBoss.name}`
    : bossMeta
      ? `${bossMeta.name}`
      : tpl.title;

  return {
    globalNumber,
    key: `T${safeTier}_S${safeStage}`,
    tier: safeTier,
    stage: safeStage,
    chapter,
    stageInChapter,
    chapterName: realm.chapterNames[chapter - 1],
    chapterEmblem: realm.chapterEmblems[chapter - 1],
    realmName: realm.name,
    realmTitle: realm.realmTitle,
    realmEmoji: realm.emoji,
    stageType,
    isBoss: isRealmBoss || isChapterBoss || isMiniBoss,
    isRealmBoss,
    isChapterBoss,
    isMiniBoss,
    title,
    subtitle: bossMeta ? bossMeta.quote : tpl.subtitle,
    modeId: tpl.mode,
    modeLabel: modeInfo.label,
    modeShort: modeInfo.short,
    modeEmoji: modeInfo.emoji,
    questionCount,
    passPct,
    maxHearts,
    secondsPerQuestion,
    modifier: tpl.modifier,
    xpBonus,
    coinsBonus,
    starsBonus,
    bossMeta,
    seed: safeTier * 10007 + safeStage * 313
  };
}

let cachedAll300 = null;

export function buildAll300StageBlueprints() {
  if (cachedAll300) return cachedAll300;
  const out = [];
  for (let t = 1; t <= CAMPAIGN_TOTAL_REALMS; t += 1) {
    for (let s = 1; s <= CAMPAIGN_STAGES_PER_REALM; s += 1) {
      out.push(getCampaignStageBlueprint(t, s));
    }
  }
  cachedAll300 = out;
  return out;
}

export function getRealmMilestones(tier = 1, clearedStages = {}) {
  const safeTier = Math.max(1, Math.min(CAMPAIGN_TOTAL_REALMS, Math.floor(Number(tier) || 1)));
  let clearedCount = 0;
  let starsCount = 0;
  for (let s = 1; s <= CAMPAIGN_STAGES_PER_REALM; s += 1) {
    const rec = clearedStages?.[`T${safeTier}_S${s}`];
    if (rec?.passed) {
      clearedCount += 1;
      starsCount += Math.max(0, Math.min(3, Number(rec.stars) || 0));
    }
  }
  const milestones = [
    { target: 10, label: 'Chương I', emoji: '🎁', reward: `+${150 + safeTier * 30} XP`, reached: clearedCount >= 10 },
    { target: 20, label: 'Chương II', emoji: '💎', reward: `+${280 + safeTier * 45} XP`, reached: clearedCount >= 20 },
    { target: 30, label: 'Chinh Phục Cõi', emoji: '👑', reward: getRealmBlueprint(safeTier).grandBoss.rewardTitle, reached: clearedCount >= 30 }
  ];
  return {
    tier: safeTier,
    clearedCount,
    totalStages: CAMPAIGN_STAGES_PER_REALM,
    starsCount,
    maxStars: CAMPAIGN_STAGES_PER_REALM * 3,
    pct: Math.round((clearedCount / CAMPAIGN_STAGES_PER_REALM) * 100),
    bossDefeated: Boolean(clearedStages?.[`T${safeTier}_S${CAMPAIGN_STAGES_PER_REALM}`]?.passed),
    milestones
  };
}

export function findNextCampaignStage(clearedStages = {}, highestTier = 1) {
  for (let t = 1; t <= CAMPAIGN_TOTAL_REALMS; t += 1) {
    for (let s = 1; s <= CAMPAIGN_STAGES_PER_REALM; s += 1) {
      const k = `T${t}_S${s}`;
      if (!clearedStages?.[k]?.passed) {
        // If previous stage wasn't cleared and this is tier > highestTier, clamp to highestTier's frontier
        if (s === 1 && t > 1 && !clearedStages?.[`T${t - 1}_S${CAMPAIGN_STAGES_PER_REALM}`]?.passed && t > highestTier) {
          return getCampaignStageBlueprint(Math.max(1, Math.min(CAMPAIGN_TOTAL_REALMS, highestTier)), 1);
        }
        return getCampaignStageBlueprint(t, s);
      }
    }
  }
  return getCampaignStageBlueprint(CAMPAIGN_TOTAL_REALMS, CAMPAIGN_STAGES_PER_REALM);
}
