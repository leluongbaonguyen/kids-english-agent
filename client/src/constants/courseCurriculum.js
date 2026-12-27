// Canonical Logical Topic Taxonomy (12 Distinct Domains) & Restructured 4-Phase / 10-Track Course Curriculum
// Covers 100% of all 140 units and 1,500 vocabulary entries cleanly.

export const LOGICAL_VOCAB_TOPICS = [
  {
    id: 'animals_wildlife',
    name: 'Động Vật, Đại Dương & Khủng Long',
    shortName: 'Động Vật',
    icon: '🐾',
    color: 'from-emerald-500 to-teal-500',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    description: 'Thú cưng, nông trại, côn trùng, thú thảo nguyên, đại dương sâu & khủng long tiền sử.',
    categories: [
      'L1-U06', 'L1-U12', 'L1-U14', 'L2-U13',
      'BIO-U01', 'BIO-U02', 'BIO-U03', 'BIO-U04', 'BIO-U05', 'BIO-U06', 'BIO-U10',
      'ENC-U01', 'ENC-U20'
    ]
  },
  {
    id: 'plants_ecology',
    name: 'Thực Vật, Hoa Lá & Sinh Thái',
    shortName: 'Thực Vật',
    icon: '🌿',
    color: 'from-lime-500 to-green-600',
    badgeClass: 'bg-lime-500/20 text-lime-300 border-lime-400/40',
    description: 'Cổ thụ, bách hoa thế giới, nấm rêu, thảo mộc, rau củ & bảo vệ Trái Đất.',
    categories: ['L3-U01', 'L3-U10', 'BIO-U07', 'BIO-U08', 'BIO-U09', 'ENC-U03']
  },
  {
    id: 'food_fruits_drinks',
    name: 'Trái Cây, Ẩm Thực & Đồ Uống',
    shortName: 'Trái Cây & Ẩm Thực',
    icon: '🍎',
    color: 'from-rose-500 to-orange-500',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    description: 'Hoa quả nhiệt đới toàn cầu, món ăn, bánh ngọt, đồ uống & giao tiếp nhà hàng.',
    categories: ['L1-U07', 'L2-U08', 'L3-U11', 'ENC-U02', 'ENC-U04', 'ENC-U05']
  },
  {
    id: 'colors_optics',
    name: 'Sắc Màu Thế Giới & Quang Học',
    shortName: 'Sắc Màu',
    icon: '🎨',
    color: 'from-fuchsia-500 to-pink-500',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    description: 'Bảng màu cơ bản đến sắc độ nghệ thuật, kim loại, đá quý & hiệu ứng quang học.',
    categories: [
      'L1-U01',
      'CLR-U01', 'CLR-U02', 'CLR-U03', 'CLR-U04', 'CLR-U05',
      'CLR-U06', 'CLR-U07', 'CLR-U08', 'CLR-U09', 'CLR-U10'
    ]
  },
  {
    id: 'numbers_math',
    name: 'Số Đếm, Thứ Tự, Hình Học & Toán',
    shortName: 'Số & Toán Học',
    icon: '🔢',
    color: 'from-amber-500 to-yellow-500',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    description: 'Số đếm, số thứ tự, phân số, bội số, La Mã, hình dạng & toán học.',
    categories: [
      'L1-U02', 'L1-U03', 'L4-U11',
      'NUM-U01', 'NUM-U02', 'NUM-U03', 'NUM-U04', 'NUM-U05',
      'NUM-U06', 'NUM-U07', 'NUM-U08', 'NUM-U09', 'NUM-U10'
    ]
  },
  {
    id: 'body_health_mind',
    name: 'Cơ Thể, Sức Khỏe, Cảm Xúc & Tâm Lý',
    shortName: 'Cơ Thể & Cảm Xúc',
    icon: '🫀',
    color: 'from-pink-500 to-purple-500',
    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    description: 'Bộ phận cơ thể, cơ quan nội tạng, sức khỏe, tính cách & cảm xúc tâm hồn.',
    categories: [
      'L1-U05', 'L1-U10', 'L3-U02', 'L3-U09', 'L3-U15',
      'L4-U06', 'L4-U12', 'L6-U10', 'ENC-U17', 'ENC-U18'
    ]
  },
  {
    id: 'home_family_fashion',
    name: 'Gia Đình, Ngôi Nhà & Thời Trang',
    shortName: 'Nhà Cửa & Thời Trang',
    icon: '🏠',
    color: 'from-cyan-500 to-blue-500',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    description: 'Người thân, đồ dùng phòng tắm, nhà bếp, thiết bị thông minh & trang phục.',
    categories: ['L1-U04', 'L1-U13', 'L2-U01', 'L2-U02', 'L2-U03', 'L2-U12', 'ENC-U12', 'ENC-U13']
  },
  {
    id: 'school_arts_sports',
    name: 'Trường Học, Đồ Chơi, Âm Nhạc & Thể Thao',
    shortName: 'Học Tập & Nghệ Thuật',
    icon: '🎓',
    color: 'from-violet-500 to-indigo-500',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
    description: 'Lớp học, môn học, đồ chơi, nhạc cụ thế giới, mỹ thuật, lễ hội & Olympic.',
    categories: [
      'L1-U08', 'L1-U11', 'L2-U10', 'L2-U11', 'L3-U06', 'L3-U08',
      'L4-U14', 'L5-U09', 'ENC-U10', 'ENC-U14', 'ENC-U15', 'ENC-U16'
    ]
  },
  {
    id: 'city_travel_careers',
    name: 'Giao Thông, Đô Thị, Du Lịch & Nghề Nghiệp',
    shortName: 'Giao Thông & Nghề Nghiệp',
    icon: '🚀',
    color: 'from-sky-500 to-cyan-600',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    description: 'Xe cộ, siêu máy móc, địa điểm thành phố, mua sắm, du lịch & nghề nghiệp tương lai.',
    categories: [
      'L2-U05', 'L2-U06', 'L2-U07', 'L3-U03', 'L3-U04',
      'L3-U12', 'L6-U05', 'ENC-U09', 'ENC-U11'
    ]
  },
  {
    id: 'earth_weather_space',
    name: 'Thời Tiết, Địa Lý, Vũ Trụ & Kỳ Quan',
    shortName: 'Vũ Trụ & Kỳ Quan',
    icon: '🌌',
    color: 'from-indigo-500 to-blue-700',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    description: '4 mùa, khí tượng, thiên tai, phương hướng, địa lý, hệ mặt trời & kỳ quan nhân loại.',
    categories: [
      'L2-U04', 'L2-U14', 'L2-U15', 'L3-U13', 'L4-U02',
      'L5-U02', 'ENC-U06', 'ENC-U07', 'ENC-U08', 'ENC-U19'
    ]
  },
  {
    id: 'science_tech_ai',
    name: 'Khoa Học, Hóa Lý, Lập Trình & AI',
    shortName: 'Khoa Học & Công Nghệ',
    icon: '🔬',
    color: 'from-teal-500 to-emerald-600',
    badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
    description: 'Thí nghiệm khoa học, hóa học, sinh học tế bào, vật lý, lập trình & trí tuệ nhân tạo.',
    categories: [
      'L3-U05', 'L3-U14', 'L4-U01', 'L4-U08', 'L4-U13',
      'L5-U05', 'L5-U07', 'L5-U08', 'L6-U04'
    ]
  },
  {
    id: 'society_academic_global',
    name: 'Xã Hội, Giao Tiếp, Ngữ Pháp & Học Thuật',
    shortName: 'Giao Tiếp & Học Thuật',
    icon: '🌎',
    color: 'from-amber-500 to-rose-600',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    description: 'Hành động, thời gian, văn hóa, lịch sử, kinh tế, lãnh đạo, thành ngữ & IELTS/TOEFL.',
    categories: [
      'L1-U09', 'L1-U15', 'L2-U09', 'L3-U07',
      'L4-U03', 'L4-U04', 'L4-U05', 'L4-U07', 'L4-U09', 'L4-U10', 'L4-U15',
      'L5-U01', 'L5-U03', 'L5-U04', 'L5-U06', 'L5-U10', 'L5-U11', 'L5-U12', 'L5-U13', 'L5-U14', 'L5-U15',
      'L6-U01', 'L6-U02', 'L6-U03', 'L6-U06', 'L6-U07', 'L6-U08', 'L6-U09', 'L6-U11', 'L6-U12', 'L6-U13', 'L6-U14', 'L6-U15'
    ]
  }
];

export const CATEGORY_TO_TOPIC_MAP = {};
for (const topic of LOGICAL_VOCAB_TOPICS) {
  for (const catId of topic.categories) {
    CATEGORY_TO_TOPIC_MAP[catId] = topic.id;
  }
}

export function getLogicalTopicForItem(item) {
  if (!item) return null;
  return CATEGORY_TO_TOPIC_MAP[item.category] || null;
}

export const COURSE_PHASES = [
  {
    id: 'phase_1',
    order: 1,
    name: 'Giai Đoạn 1: Nền Tảng Trực Quan (Pre-A1)',
    shortName: 'GĐ 1 • Nền Tảng',
    ageRange: '4–6 tuổi',
    icon: '🐣',
    color: 'from-amber-500 to-pink-500',
    description: 'Làm quen âm thanh, nhận diện màu sắc, số đếm và 143 từ vựng đơn giản đầu đời.'
  },
  {
    id: 'phase_2',
    order: 2,
    name: 'Giai Đoạn 2: Đời Sống & Sinh Vật (CEFR A1)',
    shortName: 'GĐ 2 • Đời Sống',
    ageRange: '5–8 tuổi',
    icon: '🦁',
    color: 'from-cyan-500 to-emerald-500',
    description: 'Giao tiếp sinh hoạt hằng ngày và khám phá thế giới động thực vật phong phú.'
  },
  {
    id: 'phase_3',
    order: 3,
    name: 'Giai Đoạn 3: Mở Rộng & Bách Khoa (CEFR A2)',
    shortName: 'GĐ 3 • Bách Khoa',
    ageRange: '7–10 tuổi',
    icon: '🚀',
    color: 'from-blue-500 to-purple-500',
    description: 'Chinh phục 465 từ vựng xã hội, du lịch, phương tiện giao thông thế giới, công nghệ, vũ trụ, khủng long & kỳ quan.'
  },
  {
    id: 'phase_4',
    order: 4,
    name: 'Giai Đoạn 4: Học Thuật & Quốc Tế (CEFR B1–B2)',
    shortName: 'GĐ 4 • Học Thuật',
    ageRange: '9–14+ tuổi',
    icon: '🌎',
    color: 'from-purple-500 to-rose-500',
    description: 'Tư duy phản biện, khoa học tự nhiên, lập trình AI và từ vựng học thuật IELTS.'
  }
];

export const RESTRUCTURED_COURSE_TRACKS = [
  {
    id: 'L1',
    order: 1,
    phaseId: 'phase_1',
    trackType: 'core',
    cefrCode: 'Pre-A1',
    prerequisites: [],
    minPrereqPct: 0,
    icon: '🐣',
    cefr: 'Pre-A1 Starters',
    ageRange: '4–5 tuổi',
    estimatedHours: '12 giờ',
    weeklyCadence: '15 phút/ngày • 3 bài/tuần',
    title: 'Khóa 1 (L1): Khởi Động Ngôn Ngữ Đầu Đời',
    subtitle: 'Từ đơn trực quan, phản xạ nghe-chọn & phát âm Phonics chuẩn',
    gradient: 'from-amber-500 via-orange-500 to-pink-500',
    border: 'border-amber-400/70',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    skillFocus: ['Phát âm đơn âm', 'Nhận diện hình ảnh 3D', 'Phản xạ nghe-chọn'],
    companionLinks: {
      phonetics: { label: '44 Âm IPA Nền Tảng', tab: 'phonetics' },
      theory: { label: 'Ngữ Pháp A0–A1', tab: 'english_theory' },
      practice: { label: 'Siêu Trí Tuệ Cấp 1', tab: 'super_arena' }
    },
    outcomes: [
      'Gọi tên trôi chảy 143 sự vật quen thuộc quanh bé (gia đình, đồ chơi, thú cưng, lớp học).',
      'Nắm vững cặp tính từ trái nghĩa và động từ hành động cơ bản.',
      'Phát âm rõ ràng các âm đầu và âm cuối theo chuẩn Anh–Mỹ.'
    ]
  },
  {
    id: 'COLOR',
    order: 2,
    phaseId: 'phase_1',
    trackType: 'enrichment',
    cefrCode: 'Pre-A1',
    prerequisites: [],
    minPrereqPct: 0,
    icon: '🎨',
    cefr: 'Pre-A1 Visual',
    ageRange: '4–7 tuổi',
    estimatedHours: '8 giờ',
    weeklyCadence: '10 phút/ngày • 2 bài/tuần',
    title: 'Khóa 2 (COLOR): Bách Khoa Sắc Màu & Quang Học',
    subtitle: 'Từ 10 gam màu cơ bản tới 115 sắc độ nghệ thuật, đá quý & ánh sáng',
    gradient: 'from-fuchsia-500 via-rose-500 to-amber-400',
    border: 'border-fuchsia-400/70',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    skillFocus: ['Miêu tả sắc độ', 'Từ vựng mỹ thuật', 'Liên tưởng vật thể'],
    companionLinks: {
      phonetics: { label: 'Luyện Âm Đuôi IPA', tab: 'phonetics' },
      theory: { label: 'Tính Từ Miêu Tả', tab: 'english_theory' },
      practice: { label: 'Lật Thẻ 3D Màu Sắc', tab: 'memory_game' }
    },
    outcomes: [
      'Phân biệt và gọi tên 115 sắc thái màu sắc tự nhiên, đá quý và kim loại.',
      'Biết ghép tính từ màu sắc trước danh từ để miêu tả tranh vẽ sinh động.',
      'Hiểu các khái niệm quang học thú vị: iridescent, holographic, transparent.'
    ]
  },
  {
    id: 'NUM',
    order: 3,
    phaseId: 'phase_1',
    trackType: 'enrichment',
    cefrCode: 'Pre-A1–A1',
    prerequisites: ['L1'],
    minPrereqPct: 40,
    icon: '🔢',
    cefr: 'Pre-A1–A1 Math',
    ageRange: '5–8 tuổi',
    estimatedHours: '9 giờ',
    weeklyCadence: '15 phút/ngày • 2 bài/tuần',
    title: 'Khóa 3 (NUM): Số Đếm, Thứ Tự & Tư Duy Toán Học',
    subtitle: 'Làm chủ 118 khái niệm số học, phân số, bội số, đơn vị & chữ số La Mã',
    gradient: 'from-amber-400 via-emerald-500 to-cyan-500',
    border: 'border-emerald-400/70',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    skillFocus: ['Số đếm & Số thứ tự', 'Phân số tiếng Anh', 'Tư duy định lượng'],
    companionLinks: {
      phonetics: { label: 'Phân Biệt -teen/-ty', tab: 'phonetics' },
      theory: { label: 'Số Thứ Tự & Lượng Từ', tab: 'english_theory' },
      practice: { label: 'Siêu Trí Tuệ Toán-Anh', tab: 'super_arena' }
    },
    outcomes: [
      'Đếm thành thạo từ 0 đến hàng nghìn tỷ, dùng đúng số thứ tự 1st–100th.',
      'Đọc viết tự tin phân số (half, quarter, two thirds) và bội số (double, triple).',
      'Nhận biết đơn vị tập hợp (dozen, decade, millennium) và số La Mã.'
    ]
  },
  {
    id: 'L2',
    order: 4,
    phaseId: 'phase_2',
    trackType: 'core',
    cefrCode: 'A1',
    prerequisites: ['L1'],
    minPrereqPct: 60,
    icon: '🦁',
    cefr: 'CEFR A1 Movers',
    ageRange: '5–7 tuổi',
    estimatedHours: '14 giờ',
    weeklyCadence: '20 phút/ngày • 3 bài/tuần',
    title: 'Khóa 4 (L2): Tiếng Anh Đời Sống & Sinh Hoạt',
    subtitle: 'Mẫu câu giao tiếp hằng ngày, nhà cửa, trường học, thời tiết & giao thông',
    gradient: 'from-blue-500 via-cyan-500 to-teal-500',
    border: 'border-cyan-400/70',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    skillFocus: ['Giao tiếp hằng ngày', 'Miêu tả vị trí', 'Đặt câu ngắn'],
    companionLinks: {
      phonetics: { label: 'Phát Âm & Trọng Âm', tab: 'phonetics' },
      theory: { label: 'Thì Hiện Tại & Giới Từ', tab: 'english_theory' },
      practice: { label: 'Tình Huống Đời Sống', tab: 'daily_scenarios' }
    },
    outcomes: [
      'Nói được lịch trình sinh hoạt hằng ngày, môn học và sở thích thể thao.',
      'Sử dụng thành thạo giới từ chỉ phương hướng và vị trí không gian.',
      'Mở rộng thêm 142 từ vựng thiết yếu gắn với ngữ cảnh gia đình và phố phường.'
    ]
  },
  {
    id: 'BIO',
    order: 5,
    phaseId: 'phase_2',
    trackType: 'enrichment',
    cefrCode: 'A1–A2',
    prerequisites: ['L2'],
    minPrereqPct: 40,
    icon: '🌿',
    cefr: 'CEFR A1–A2 Science',
    ageRange: '6–10 tuổi',
    estimatedHours: '10 giờ',
    weeklyCadence: '15 phút/ngày • 2 bài/tuần',
    title: 'Khóa 5 (BIO): Bách Khoa Sinh Học & Thiên Nhiên',
    subtitle: '114 loài động vật hoang dã, sinh vật biển sâu, thực vật & giải phẫu sinh thái',
    gradient: 'from-emerald-500 via-lime-500 to-teal-500',
    border: 'border-lime-400/70',
    badgeClass: 'bg-lime-500/20 text-lime-300 border-lime-400/40',
    skillFocus: ['Khoa học tự nhiên', 'Phân loại sinh vật', 'Đọc hiểu khám phá'],
    companionLinks: {
      phonetics: { label: 'Trọng Âm Từ Đa Âm Tiết', tab: 'phonetics' },
      theory: { label: 'So Sánh & Mô Tả Tự Nhiên', tab: 'english_theory' },
      practice: { label: 'Vườn 600 Loài & Game', tab: 'super_arena' }
    },
    outcomes: [
      'Nhận diện chuẩn xác động vật thảo nguyên, săn mồi, chim muông và bò sát.',
      'Hiểu tên tiếng Anh của các loài thực vật đặc biệt (baobab, mangrove, venus flytrap).',
      'Nắm vững thuật ngữ sinh thái nền tảng như camouflage, photosynthesis, habitat.'
    ]
  },
  {
    id: 'L3',
    order: 6,
    phaseId: 'phase_3',
    trackType: 'core',
    cefrCode: 'A2',
    prerequisites: ['L2'],
    minPrereqPct: 60,
    icon: '🚀',
    cefr: 'CEFR A2 Flyers',
    ageRange: '7–9 tuổi',
    estimatedHours: '16 giờ',
    weeklyCadence: '20 phút/ngày • 3 bài/tuần',
    title: 'Khóa 6 (L3): Giao Tiếp Xã Hội & Thực Tế',
    subtitle: '137 từ vựng thực tiễn: du lịch, mua sắm, sức khỏe, công nghệ & thiên tai',
    gradient: 'from-teal-500 via-emerald-500 to-green-500',
    border: 'border-emerald-400/70',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    skillFocus: ['Hội thoại tình huống', 'Diễn đạt tính cách', 'Từ vựng công nghệ'],
    companionLinks: {
      phonetics: { label: '97 Mẫu Nối & Bỏ Từ', tab: 'phonetics' },
      theory: { label: 'Quá Khứ Đơn & Hiện Tại HT', tab: 'english_theory' },
      practice: { label: '1,000 Tình Huống AI', tab: 'daily_scenarios' }
    },
    outcomes: [
      'Tự tin giao tiếp khi đi du lịch, mua sắm, khám bệnh và gọi món tại nhà hàng.',
      'Miêu tả ngoại hình, tính cách con người và các hiện tượng thiên tai.',
      'Làm chủ bộ từ vựng công nghệ và truyền thông hiện đại.'
    ]
  },
  {
    id: 'ENC',
    order: 7,
    phaseId: 'phase_3',
    trackType: 'enrichment',
    cefrCode: 'A2+',
    prerequisites: ['L3'],
    minPrereqPct: 40,
    icon: '🦕',
    cefr: 'CEFR A2+ Explorer',
    ageRange: '7–12 tuổi',
    estimatedHours: '20 giờ',
    weeklyCadence: '20 phút/ngày • 4 bài/tuần',
    title: 'Khóa 7 (ENC): Bách Khoa Toàn Thư Thế Giới',
    subtitle: '328 từ vựng chuyên sâu qua 20 chuyên đề: phương tiện giao thông thế giới, khủng long, trái cây, vũ trụ, kỳ quan',
    gradient: 'from-sky-500 via-indigo-500 to-purple-500',
    border: 'border-sky-400/70',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    skillFocus: ['Kiến thức liên môn', 'Từ vựng chuyên ngành', 'Ghi nhớ hình ảnh 3D'],
    companionLinks: {
      phonetics: { label: 'Nghe Hiểu Nối Âm', tab: 'phonetics' },
      theory: { label: 'Mệnh Đề Quan Hệ A2–B1', tab: 'english_theory' },
      practice: { label: '100 Video Bài Giảng HD', tab: 'video_academy' }
    },
    outcomes: [
      'Khám phá 20 chuyên đề bách khoa sống động từ khủng long, trái cây toàn cầu đến vũ trụ.',
      'Nắm chắc tên các nhạc cụ, máy cơ giới, kỳ quan kiến trúc và cơ quan cơ thể.',
      'Xây dựng vốn từ vựng nền tảng vững chắc cho các môn học song ngữ.'
    ]
  },
  {
    id: 'L4',
    order: 8,
    phaseId: 'phase_4',
    trackType: 'core',
    cefrCode: 'B1',
    prerequisites: ['L3'],
    minPrereqPct: 60,
    icon: '👑',
    cefr: 'CEFR B1 Preliminary',
    ageRange: '8–10 tuổi',
    estimatedHours: '18 giờ',
    weeklyCadence: '25 phút/ngày • 3 bài/tuần',
    title: 'Khóa 8 (L4): Khoa Học Nhí & Tư Duy Phản Biện',
    subtitle: '147 từ vựng học thuật: hóa học, toán học, giải phẫu, an toàn số & công dân',
    gradient: 'from-purple-500 via-pink-500 to-rose-500',
    border: 'border-purple-400/70',
    badgeClass: 'bg-purple-500/20 text-purple-300 border-purple-400/40',
    skillFocus: ['Tư duy logic', 'Giải quyết vấn đề', 'Thuyết trình ngắn'],
    companionLinks: {
      phonetics: { label: 'Nối Từ & Nuốt Âm Bản Xứ', tab: 'phonetics' },
      theory: { label: 'Câu Điều Kiện & Bị Động B1', tab: 'english_theory' },
      practice: { label: 'Thi Thử VSTEP B1 / TOEIC', tab: 'english_exams' }
    },
    outcomes: [
      'Diễn đạt ý kiến, giải quyết vấn đề và kể chuyện mạch lạc bằng tiếng Anh.',
      'Làm quen các thuật ngữ hóa học, toán học và giải phẫu cơ thể người.',
      'Nhận thức an toàn số, công dân toàn cầu và nghệ thuật thiết kế.'
    ]
  },
  {
    id: 'L5',
    order: 9,
    phaseId: 'phase_4',
    trackType: 'core',
    cefrCode: 'B1+',
    prerequisites: ['L4'],
    minPrereqPct: 60,
    icon: '🌟',
    cefr: 'CEFR B1+ Pioneer',
    ageRange: '10–12 tuổi',
    estimatedHours: '20 giờ',
    weeklyCadence: '25 phút/ngày • 3 bài/tuần',
    title: 'Khóa 9 (L5): Tiên Phong Học Thuật & Công Nghệ',
    subtitle: '131 từ vựng đọc hiểu chuyên sâu: lập trình, sinh học, vật lý, lịch sử & thành ngữ',
    gradient: 'from-rose-500 via-orange-500 to-amber-500',
    border: 'border-rose-400/70',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    skillFocus: ['Đọc hiểu học thuật', 'Lập trình & STEM', 'Thành ngữ tự nhiên'],
    companionLinks: {
      phonetics: { label: 'Ngữ Điệu & Nối Âm Nâng Cao', tab: 'phonetics' },
      theory: { label: 'Phrasal Verbs & Động Từ BQT', tab: 'english_theory' },
      practice: { label: '500 Đề TOEIC & VSTEP B2', tab: 'english_exams' }
    },
    outcomes: [
      'Đọc hiểu văn bản lịch sử, địa lý, sinh học tế bào, vật lý và lập trình cơ bản.',
      'Sử dụng thành thạo các thành ngữ tiếng Anh phổ biến trong giao tiếp.',
      'Phát triển tư duy phản biện, triết học thiếu nhi và nhận thức xã hội.'
    ]
  },
  {
    id: 'L6',
    order: 10,
    phaseId: 'phase_4',
    trackType: 'core',
    cefrCode: 'B2–C1',
    prerequisites: ['L5'],
    minPrereqPct: 60,
    icon: '🌎',
    cefr: 'CEFR B2 Global / IELTS',
    ageRange: '12+ tuổi',
    estimatedHours: '24 giờ',
    weeklyCadence: '30 phút/ngày • 4 bài/tuần',
    title: 'Khóa 10 (L6): Hội Nhập Quốc Tế & IELTS Foundation',
    subtitle: '125 từ vựng học thuật cấp cao: AI, tài chính, ngôn ngữ học, lãnh đạo & IELTS',
    gradient: 'from-teal-500 via-cyan-500 to-indigo-500',
    border: 'border-cyan-400/70',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
    skillFocus: ['IELTS Academic', 'Tư duy hệ thống', 'Hùng biện & Lãnh đạo'],
    companionLinks: {
      phonetics: { label: 'Phản Xạ Nối Từ IELTS 8.0', tab: 'phonetics' },
      theory: { label: 'Đảo Ngữ & Học Thuật C1–C2', tab: 'english_theory' },
      practice: { label: '500 Đề IELTS & 1,000 Siêu Đề', tab: 'english_exams' }
    },
    outcomes: [
      'Sử dụng từ vựng học thuật B2 cho bài viết luận và thuyết trình IELTS/TOEFL.',
      'Thảo luận tự tin về phần mềm & AI, tài chính cá nhân, đạo đức và toàn cầu hóa.',
      'Vận dụng tư duy tăng trưởng, tư duy hệ thống và kỹ năng giao tiếp ưu việt.'
    ]
  }
];
