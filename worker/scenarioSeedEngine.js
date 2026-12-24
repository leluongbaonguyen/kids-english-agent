/**
 * scenarioSeedEngine.js
 * Pure database seeder for 1,000 Unique Real-Life Daily Bilingual Scenarios
 * (20 Everyday Themes × 50 Distinct Situations = 1,000 Unique Stories).
 *
 * IMPORTANT ARCHITECTURE RULE:
 * - This module runs ONLY on the Backend / SQLite CLI Seeder (worker/ + scripts/) to populate
 *   the SQLite `daily_scenarios` table.
 * - ZERO scenario data is ever imported or bundled into `client/src`.
 * - The frontend queries paginated/filtered rows exclusively via SQL-backed API endpoints.
 */

export const DAILY_SCENARIO_THEMES = [
  {
    id: 'delivery_rider',
    seq: 1,
    icon: '🛵',
    nameZh: '外卖与快递',
    nameVi: 'Giao Đồ Ăn & Shipper',
    nameEn: 'Food Delivery & Couriers',
    accent: 'amber',
    characterTagZh: '新骑手',
    characterTagPinyin: 'Xīn qí shǒu',
    characterTagVi: 'tài xế mới',
    speakerA: '阿杰',
    speakerB: '师傅',
    images: [
      'https://images.unsplash.com/photo-1526367790999-0150786686a2?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1513639776629-7b61b0ac49cb?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'cafe_boba',
    seq: 2,
    icon: '🧋',
    nameZh: '奶茶与咖啡店',
    nameVi: 'Quán Trà Sữa & Cà Phê',
    nameEn: 'Bubble Tea & Coffee Shops',
    accent: 'pink',
    characterTagZh: '店员',
    characterTagPinyin: 'Diàn yuán',
    characterTagVi: 'nhân viên quán',
    speakerA: '小琳',
    speakerB: '店员',
    images: [
      'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1558857563-b371033873b8?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'restaurant_food',
    seq: 3,
    icon: '🍜',
    nameZh: '餐厅与美食',
    nameVi: 'Nhà Hàng & Ẩm Thực',
    nameEn: 'Restaurants & Street Food',
    accent: 'rose',
    characterTagZh: '服务员',
    characterTagPinyin: 'Fú wù yuán',
    characterTagVi: 'nhân viên phục vụ',
    speakerA: '小陈',
    speakerB: '服务员',
    images: [
      'https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1563245372-f21724e3856d?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1526318896980-cf78c088247c?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'supermarket_market',
    seq: 4,
    icon: '🛒',
    nameZh: '超市与菜市场',
    nameVi: 'Siêu Thị & Chợ Truyền Thống',
    nameEn: 'Supermarket & Local Market',
    accent: 'emerald',
    characterTagZh: '收银员',
    characterTagPinyin: 'Shōu yín yuán',
    characterTagVi: 'nhân viên thu ngân',
    speakerA: '阿姨',
    speakerB: '收银员',
    images: [
      'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1506617420156-8e4536971650?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1534723452862-4c874018d66d?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'shopping_mall',
    seq: 5,
    icon: '🛍️',
    nameZh: '购物与试穿',
    nameVi: 'Mua Sắm & Trả Giá',
    nameEn: 'Shopping & Bargaining',
    accent: 'fuchsia',
    characterTagZh: '导购员',
    characterTagPinyin: 'Dǎo gòu yuán',
    characterTagVi: 'nhân viên tư vấn',
    speakerA: '小美',
    speakerB: '导购员',
    images: [
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1472851294608-062f824d29cc?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1519567241046-7f570eee3ce6?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'transport_metro',
    seq: 6,
    icon: '🚇',
    nameZh: '地铁与打车',
    nameVi: 'Tàu Điện, Xe Buýt & Taxi',
    nameEn: 'Metro, Bus & Ride-Hailing',
    accent: 'cyan',
    characterTagZh: '网约车司机',
    characterTagPinyin: 'Wǎng yuē chē sī jī',
    characterTagVi: 'tài xế xe công nghệ',
    speakerA: '小周',
    speakerB: '司机',
    images: [
      'https://images.unsplash.com/photo-1517732306149-e8f829eb588a?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1474487548417-781cb71495f3?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'travel_hotel',
    seq: 7,
    icon: '✈️',
    nameZh: '机场与酒店',
    nameVi: 'Sân Bay, Khách Sạn & Du Lịch',
    nameEn: 'Airport, Hotel & Travel',
    accent: 'sky',
    characterTagZh: '前台接待',
    characterTagPinyin: 'Qián tái jiē dài',
    characterTagVi: 'lễ tân khách sạn',
    speakerA: '明安',
    speakerB: '前台',
    images: [
      'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'school_class',
    seq: 8,
    icon: '🏫',
    nameZh: '校园与课堂',
    nameVi: 'Trường Học & Lớp Học',
    nameEn: 'School & Classroom',
    accent: 'indigo',
    characterTagZh: '班主任',
    characterTagPinyin: 'Bān zhǔ rèn',
    characterTagVi: 'giáo viên chủ nhiệm',
    speakerA: '小宇',
    speakerB: '老师',
    images: [
      'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'office_work',
    seq: 9,
    icon: '💼',
    nameZh: '职场与同事',
    nameVi: 'Công Sở & Đồng Nghiệp',
    nameEn: 'Office & Colleagues',
    accent: 'violet',
    characterTagZh: '项目经理',
    characterTagPinyin: 'Xiàng mù jīng lǐ',
    characterTagVi: 'quản lý dự án',
    speakerA: '小王',
    speakerB: '经理',
    images: [
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1497215842964-222b430dc094?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1552664730-d307ca884978?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'hospital_health',
    seq: 10,
    icon: '🏥',
    nameZh: '医院与药店',
    nameVi: 'Bệnh Viện & Hiệu Thuốc',
    nameEn: 'Hospital & Pharmacy',
    accent: 'teal',
    characterTagZh: '值班医生',
    characterTagPinyin: 'Zhí bān yī shēng',
    characterTagVi: 'bác sĩ trực',
    speakerA: '小李',
    speakerB: '医生',
    images: [
      'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1584982751601-97dcc096659c?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'bank_payment',
    seq: 11,
    icon: '🏦',
    nameZh: '银行与扫码支付',
    nameVi: 'Ngân Hàng, Thanh Toán & Bưu Điện',
    nameEn: 'Banking, QR Pay & Post Office',
    accent: 'amber',
    characterTagZh: '柜台职员',
    characterTagPinyin: 'Guì tái zhí yuán',
    characterTagVi: 'nhân viên quầy giao dịch',
    speakerA: '小郑',
    speakerB: '柜员',
    images: [
      'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1554224155-6726b3ff858f?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1579621970563-ebec7560ff3e?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1565514020179-026b92b84bb6?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'housing_neighbors',
    seq: 12,
    icon: '🏠',
    nameZh: '租房与邻里',
    nameVi: 'Thuê Nhà & Hàng Xóm',
    nameEn: 'Renting & Neighbors',
    accent: 'emerald',
    characterTagZh: '房东阿姨',
    characterTagPinyin: 'Fáng dōng ā yí',
    characterTagVi: 'cô chủ nhà',
    speakerA: '小吴',
    speakerB: '房东',
    images: [
      'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'family_home',
    seq: 13,
    icon: '👨‍👩‍👧',
    nameZh: '家庭与亲子',
    nameVi: 'Gia Đình & Chăm Sóc Con',
    nameEn: 'Family & Home Life',
    accent: 'pink',
    characterTagZh: '妈妈',
    characterTagPinyin: 'Mā ma',
    characterTagVi: 'mẹ',
    speakerA: '安安',
    speakerB: '妈妈',
    images: [
      'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1542037104857-ffbb0b9155fb?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'friends_social',
    seq: 14,
    icon: '🎉',
    nameZh: '朋友与聚会',
    nameVi: 'Bạn Bè, Hẹn Hò & Tiệc Tùng',
    nameEn: 'Friends, Hangouts & Parties',
    accent: 'fuchsia',
    characterTagZh: '好朋友',
    characterTagPinyin: 'Hǎo péng you',
    characterTagVi: 'bạn thân',
    speakerA: '小晴',
    speakerB: '阿凯',
    images: [
      'https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1511632765486-a01980e01a18?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1517457373958-b7bdd4587205?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1530103862676-de8c9debad1d?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'sports_fitness',
    seq: 15,
    icon: '🏃',
    nameZh: '运动与公园',
    nameVi: 'Thể Thao, Gym & Công Viên',
    nameEn: 'Sports, Gym & Park',
    accent: 'cyan',
    characterTagZh: '健身教练',
    characterTagPinyin: 'Jiàn shēn jiào liàn',
    characterTagVi: 'huấn luyện viên gym',
    speakerA: '阿强',
    speakerB: '教练',
    images: [
      'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'tech_internet',
    seq: 16,
    icon: '📱',
    nameZh: '手机与网络生活',
    nameVi: 'Công Nghệ, Điện Thoại & Mạng',
    nameEn: 'Tech, Phone & Digital Life',
    accent: 'indigo',
    characterTagZh: '维修师',
    characterTagPinyin: 'Wéi xiū shī',
    characterTagVi: 'kỹ thuật viên sửa máy',
    speakerA: '小峰',
    speakerB: '维修师',
    images: [
      'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'weather_nature',
    seq: 17,
    icon: '🌦️',
    nameZh: '天气与四季',
    nameVi: 'Thời Tiết, Môi Trường & Bốn Mùa',
    nameEn: 'Weather, Seasons & Outdoors',
    accent: 'sky',
    characterTagZh: '路人',
    characterTagPinyin: 'Lù rén',
    characterTagVi: 'người qua đường',
    speakerA: '小雅',
    speakerB: '同伴',
    images: [
      'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1477601263568-180e2c6d046e?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'emergency_help',
    seq: 18,
    icon: '🚨',
    nameZh: '紧急求助与安全',
    nameVi: 'Tình Huống Khẩn Cấp & An Toàn',
    nameEn: 'Emergencies & Safety Help',
    accent: 'rose',
    characterTagZh: '值班保安',
    characterTagPinyin: 'Zhí bān bǎo ān',
    characterTagVi: 'bảo vệ trực ca',
    speakerA: '小南',
    speakerB: '工作人员',
    images: [
      'https://images.unsplash.com/photo-1582139329536-e7284fece509?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1480714378408-67cf0d13bc1b?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1519501025264-65ba15a82390?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'festivals_culture',
    seq: 19,
    icon: '🏮',
    nameZh: '节日与文化礼仪',
    nameVi: 'Lễ Hội, Tết Việt–Trung & Văn Hóa',
    nameEn: 'Festivals & Cultural Etiquette',
    accent: 'amber',
    characterTagZh: '长辈',
    characterTagPinyin: 'Zhǎng bèi',
    characterTagVi: 'bậc trưởng bối',
    speakerA: '小荷',
    speakerB: '姑姑',
    images: [
      'https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1519671482749-fd09be7ccebf?auto=format&fit=crop&w=960&q=75'
    ]
  },
  {
    id: 'interview_study',
    seq: 20,
    icon: '🎓',
    nameZh: '面试与留学交流',
    nameVi: 'Phỏng Vấn, Học Bổng & Thuyết Trình',
    nameEn: 'Interviews & Study Abroad',
    accent: 'violet',
    characterTagZh: '面试官',
    characterTagPinyin: 'Miàn shì guān',
    characterTagVi: 'người phỏng vấn',
    speakerA: '明月',
    speakerB: '面试官',
    images: [
      'https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=960&q=75',
      'https://images.unsplash.com/photo-1515187029135-18ee286d815b?auto=format&fit=crop&w=960&q=75'
    ]
  }
];

/**
 * Rich lexicon dictionary backing clickable tokens in the Visual-Novel right-hand Dictionary & Stroke Drawer.
 */
export const SCENARIO_LEXICON = {
  '师傅': { trad: '師傅', py: 'shīfu', pos: 'danh từ', hsk: 3, hv: 'sư phụ', rank: 980, defs: ['anh ơi / chú ơi (xưng hô tôn trọng với thợ, tài xế, đồng nghiệp lớn tuổi)', 'thầy dạy nghề; sư phụ'], ex: { zh: '师傅，请问去火车站怎么走？', py: 'Shīfu, qǐngwèn qù huǒchēzhàn zěnme zǒu?', vi: 'Bác tài ơi, cho hỏi đi ra ga tàu đi đường nào ạ?' } },
  '顾客': { trad: '顧客', py: 'gùkè', pos: 'danh từ', hsk: 4, hv: 'cố khách', rank: 1420, defs: ['khách hàng; thực khách', 'người mua hàng'], ex: { zh: '我们一定要礼貌对待每一位顾客。', py: 'Wǒmen yídìng yào lǐmào duìdài měi yí wèi gùkè.', vi: 'Chúng ta nhất định phải lễ phép với từng vị khách hàng.' } },
  '骂': { trad: '罵', py: 'mà', pos: 'động từ', hsk: 5, hv: 'mạ', rank: 1210, defs: ['chửi; mắng; chửi rủa', 'trách; trách móc; mắng mỏ', 'nặng lời xúc phạm'], ex: { zh: '你不能在公共场合骂人。', py: 'Nǐ bù néng zài gōnggòng chǎnghé mà rén.', vi: 'Bạn không được chửi mắng người khác nơi công cộng.' } },
  '保安': { trad: '保安', py: 'bǎoān', pos: 'danh từ', hsk: 4, hv: 'bảo an', rank: 1850, defs: ['nhân viên bảo vệ', 'bảo đảm an ninh'], ex: { zh: '小区的保安晚上都在巡逻。', py: 'Xiǎoqū de bǎoān wǎnshang dōu zài xúnluó.', vi: 'Bảo vệ khu chung cư tối nào cũng đi tuần tra.' } },
  '骑手': { trad: '騎手', py: 'qíshǒu', pos: 'danh từ', hsk: 5, hv: 'kỵ thủ', rank: 2450, defs: ['tài xế giao hàng (shipper đi xe máy/xe điện)', 'người cưỡi ngựa'], ex: { zh: '下雨天外卖骑手非常辛苦。', py: 'Xiàyǔ tiān wàimài qíshǒu fēicháng xīnkǔ.', vi: 'Trời mưa tài xế giao đồ ăn vô cùng vất vả.' } },
  '外卖': { trad: '外賣', py: 'wàimài', pos: 'danh từ', hsk: 3, hv: 'ngoại mại', rank: 1620, defs: ['đồ ăn giao tận nơi; đặt ship đồ ăn', 'bán mang về'], ex: { zh: '今天太累了，我们点外卖吧。', py: 'Jīntiān tài lèi le, wǒmen diǎn wàimài ba.', vi: 'Hôm nay mệt quá, tụi mình đặt đồ ăn giao tới nhé.' } },
  '证据': { trad: '證據', py: 'zhèngjù', pos: 'danh từ', hsk: 5, hv: 'chứng cứ', rank: 1540, defs: ['bằng chứng; chứng cứ', 'chứng cớ xác thực'], ex: { zh: '请保留好聊天记录作为证据。', py: 'Qǐng bǎoliú hǎo liáotiān jìlù zuòwéi zhèngjù.', vi: 'Vui lòng giữ kỹ lịch sử tin nhắn làm bằng chứng.' } },
  '麻烦': { trad: '麻煩', py: 'máfan', pos: 'động từ / tính từ', hsk: 3, hv: 'ma phiền', rank: 890, defs: ['làm phiền; phiền anh/chị', 'rắc rối; phiền phức'], ex: { zh: '麻烦您帮我开一下门。', py: 'Máfan nín bāng wǒ kāi yíxià mén.', vi: 'Phiền anh/chị mở giúp tôi cánh cửa một chút.' } },
  '奶茶': { trad: '奶茶', py: 'nǎichá', pos: 'danh từ', hsk: 2, hv: 'nãi trà', rank: 2100, defs: ['trà sữa', 'thức uống trà pha sữa'], ex: { zh: '我要一杯少冰半糖的珍珠奶茶。', py: 'Wǒ yào yì bēi shǎo bīng bàn táng de zhēnzhū nǎichá.', vi: 'Cho mình một ly trà sữa trân châu ít đá nửa đường.' } },
  '咖啡': { trad: '咖啡', py: 'kāfēi', pos: 'danh từ', hsk: 2, hv: 'ca phê', rank: 1120, defs: ['cà phê', 'thức uống pha từ hạt cà phê'], ex: { zh: '每天早上我都会喝一杯黑咖啡。', py: 'Měitiān zǎoshang wǒ dōu huì hē yì bēi hēi kāfēi.', vi: 'Sáng nào tôi cũng uống một ly cà phê đen.' } },
  '菜单': { trad: '菜單', py: 'càidān', pos: 'danh từ', hsk: 2, hv: 'thái đơn', rank: 1740, defs: ['thực đơn (menu)', 'bảng chọn món ăn'], ex: { zh: '服务员，请给我看一下菜单。', py: 'Fúwùyuán, qǐng gěi wǒ kàn yíxià càidān.', vi: 'Phục vụ ơi, cho tôi xem thực đơn một chút.' } },
  '买单': { trad: '買單', py: 'mǎidān', pos: 'động từ', hsk: 3, hv: 'mãi đơn', rank: 2210, defs: ['tính tiền; thanh toán hóa đơn ở quán ăn'], ex: { zh: '您好，我们要买单，可以扫码吗？', py: 'Nínhǎo, wǒmen yào mǎidān, kěyǐ sǎomǎ ma?', vi: 'Chào bạn, tụi mình muốn tính tiền, quét mã QR được không?' } },
  '打折': { trad: '打折', py: 'dǎzhé', pos: 'động từ', hsk: 3, hv: 'đả chiết', rank: 1930, defs: ['giảm giá; chiết khấu'], ex: { zh: '周末这件外套打八折。', py: 'Zhōumò zhè jiàn wàitào dǎ bā zhé.', vi: 'Cuối tuần chiếc áo khoác này giảm 20% (còn 8 phần).' } },
  '地铁': { trad: '地鐵', py: 'dìtiě', pos: 'danh từ', hsk: 2, hv: 'địa thiết', rank: 1180, defs: ['tàu điện ngầm (metro)'], ex: { zh: '坐地铁去市中心最方便。', py: 'Zuò dìtiě qù shìzhōngxīn zuì fāngbiàn.', vi: 'Đi tàu điện ngầm vào trung tâm thành phố là tiện nhất.' } },
  '登机口': { trad: '登機口', py: 'dēngjīkǒu', pos: 'danh từ', hsk: 4, hv: 'đăng cơ khẩu', rank: 3120, defs: ['cửa lên máy bay (boarding gate)'], ex: { zh: '请问飞往河内的航班在几号登机口？', py: 'Qǐngwèn fēiwǎng Hénèi de hángbān zài jǐ hào dēngjīkǒu?', vi: 'Xin hỏi chuyến bay đi Hà Nội ở cửa số mấy ạ?' } },
  '护照': { trad: '護照', py: 'hùzhào', pos: 'danh từ', hsk: 3, hv: 'hộ chiếu', rank: 1840, defs: ['hộ chiếu (passport)'], ex: { zh: '办理入住需要出示您的护照。', py: 'Bànlǐ rùzhù xūyào chūshì nín de hùzhào.', vi: 'Làm thủ tục nhận phòng cần xuất trình hộ chiếu của quý khách.' } },
  '作业': { trad: '作業', py: 'zuòyè', pos: 'danh từ', hsk: 2, hv: 'tác nghiệp', rank: 1090, defs: ['bài tập về nhà'], ex: { zh: '放学后我先写完作业再玩游戏。', py: 'Fàngxué hòu wǒ xiān xiě wán zuòyè zài wán yóuxì.', vi: 'Tan học con làm xong bài tập trước rồi mới chơi game.' } },
  '会议': { trad: '會議', py: 'huìyì', pos: 'danh từ', hsk: 3, hv: 'hội nghị', rank: 920, defs: ['cuộc họp; hội nghị'], ex: { zh: '下午三点我们有一个项目会议。', py: 'Xiàwǔ sān diǎn wǒmen yǒu yí gè xiàngmù huìyì.', vi: 'Ba giờ chiều nay chúng ta có một cuộc họp dự án.' } },
  '发烧': { trad: '發燒', py: 'fāshāo', pos: 'động từ', hsk: 3, hv: 'phát thiêu', rank: 1790, defs: ['bị sốt; lên cơn sốt'], ex: { zh: '孩子昨晚发烧到三十八度五。', py: 'Háizi zuówǎn fāshāo dào sānshíbā dù wǔ.', vi: 'Bé tối qua bị sốt lên 38,5 độ.' } },
  '扫码': { trad: '掃碼', py: 'sǎomǎ', pos: 'động từ', hsk: 3, hv: 'tảo mã', rank: 2340, defs: ['quét mã QR (thanh toán/tra cứu)'], ex: { zh: '请您在这里扫码付款。', py: 'Qǐng nín zài zhèlǐ sǎomǎ fùkuǎn.', vi: 'Mời quý khách quét mã thanh toán ở đây ạ.' } },
  '房租': { trad: '房租', py: 'fángzū', pos: 'danh từ', hsk: 4, hv: 'phòng tô', rank: 2560, defs: ['tiền thuê nhà'], ex: { zh: '每个月五号前需要交房租。', py: 'Měi gè yuè wǔ hào qián xūyào jiāo fángzū.', vi: 'Trước ngày mùng 5 hằng tháng cần đóng tiền thuê nhà.' } },
  '预约': { trad: '預約', py: 'yùyuē', pos: 'động từ', hsk: 4, hv: 'dự ước', rank: 1990, defs: ['đặt lịch hẹn trước'], ex: { zh: '看牙医最好提前在网上预约。', py: 'Kàn yáyī zuìhǎo tíqián zài wǎngshàng yùyuē.', vi: 'Đi khám răng tốt nhất nên đặt lịch hẹn online trước.' } },
  '问题': { trad: '問題', py: 'wèntí', pos: 'danh từ', hsk: 2, hv: 'vấn đề', rank: 310, defs: ['vấn đề; câu hỏi; trục trặc'], ex: { zh: '别担心，这个问题我们可以马上解决。', py: 'Bié dānxīn, zhège wèntí wǒmen kěyǐ mǎshàng jiějué.', vi: 'Đừng lo, vấn đề này chúng ta có thể giải quyết ngay.' } },
  '解决': { trad: '解決', py: 'jiějué', pos: 'động từ', hsk: 3, hv: 'giải quyết', rank: 640, defs: ['giải quyết; xử lý ổn thỏa'], ex: { zh: '大家一起商量，很快解决了困难。', py: 'Dàjiā yìqǐ shāngliang, hěn kuài jiějué le kùnnan.', vi: 'Mọi người cùng bàn bạc, rất nhanh đã giải quyết xong khó khăn.' } },
  '礼貌': { trad: '禮貌', py: 'lǐmào', pos: 'danh từ / tính từ', hsk: 4, hv: 'lễ mạo', rank: 1680, defs: ['lễ phép; lịch sự'], ex: { zh: '说话有礼貌的人最受欢迎。', py: 'Shuōhuà yǒu lǐmào de rén zuì shòu huānyíng.', vi: 'Người ăn nói lịch sự luôn được mọi người yêu quý nhất.' } },
  '冷静': { trad: '冷靜', py: 'lěngjìng', pos: 'tính từ', hsk: 4, hv: 'lãnh tĩnh', rank: 1510, defs: ['bình tĩnh; điềm tĩnh'], ex: { zh: '遇到突发情况一定要保持冷静。', py: 'Yùdào tūfā qíngkuàng yídìng yào bǎochí lěngjìng.', vi: 'Gặp tình huống đột xuất nhất định phải giữ bình tĩnh.' } },
  '确认': { trad: '確認', py: 'quèrèn', pos: 'động từ', hsk: 4, hv: 'xác nhận', rank: 1190, defs: ['xác nhận; kiểm tra lại cho chắc'], ex: { zh: '出发前请再确认一下地址。', py: 'Chūfā qián qǐng zài quèrèn yíxià dìzhǐ.', vi: 'Trước khi xuất phát vui lòng xác nhận lại địa chỉ một lần nữa.' } },
  '感谢': { trad: '感謝', py: 'gǎnxiè', pos: 'động từ', hsk: 3, hv: 'cảm tạ', rank: 840, defs: ['cảm ơn; biết ơn sâu sắc'], ex: { zh: '非常感谢您今天的耐心帮助！', py: 'Fēicháng gǎnxiè nín jīntiān de nàixīn bāngzhù!', vi: 'Vô cùng cảm ơn sự giúp đỡ tận tình của anh/chị hôm nay!' } }
};

/**
 * 20 Themes × 10 Distinct Real-Life Situational Arcs × 5 Concrete Daily Variations = 1,000 Unique Scenarios!
 * Every tuple: [titleZh, titleVi, titleEn, keyWordZh, keyWordPy, keyWordVi, settingVi, baseHsk]
 */
const THEME_ARCS = {
  delivery_rider: [
    ['保安不让骑手上楼', 'Bảo vệ không cho shipper lên lầu', 'Security Blocks Rider From Elevator', '保安', 'bǎoān', 'bảo vệ', 'Cổng khu chung cư cao tầng', 4],
    ['大雨天外卖洒汤', 'Trời mưa to giao hàng bị đổ canh', 'Spilled Soup in Heavy Rain', '外卖', 'wàimài', 'đồ ăn ship', 'Sảnh tòa nhà trời mưa tầm tã', 3],
    ['送错楼栋核对地址', 'Giao nhầm tòa nhà cần đối chiếu địa chỉ', 'Wrong Building Address Verification', '确认', 'quèrèn', 'xác nhận', 'Ngã tư khu đô thị mới', 3],
    ['顾客电话一直打不通', 'Gọi điện cho khách mãi không nghe máy', 'Customer Phone Unreachable', '顾客', 'gùkè', 'khách hàng', 'Trước cổng văn phòng giờ trưa', 3],
    ['高峰期堵车怕超时', 'Giờ cao điểm kẹt xe sợ trễ đơn', 'Rush-Hour Traffic Delay Alert', '骑手', 'qíshǒu', 'tài xế giao hàng', 'Giao lộ giờ tan tầm đông đúc', 4],
    ['商家漏装餐具和酱料', 'Quán quên bỏ đũa thìa và nước chấm', 'Missing Utensils and Sauce Pack', '麻烦', 'máfan', 'làm phiền', 'Quầy nhận đơn nhà hàng', 3],
    ['电动车半路突然没电', 'Xe điện giao hàng đột ngột hết pin giữa đường', 'E-Bike Battery Dies Mid-Delivery', '解决', 'jiějué', 'giải quyết', 'Trạm đổi pin ven đường', 4],
    ['外卖放外卖柜被拿错', 'Đồ ăn để tủ giao hàng bị người khác lấy nhầm', 'Food Locker Mix-Up Resolution', '证据', 'zhèngjù', 'bằng chứng', 'Khu tủ giao hàng thông minh', 5],
    ['顾客临时修改收货地址', 'Khách bất ngờ đổi địa chỉ nhận hàng', 'Last-Minute Address Change Request', '问题', 'wèntí', 'vấn đề', 'Đường phố khu thương mại', 4],
    ['新手骑手请教接单技巧', 'Tài xế mới hỏi sư phụ kinh nghiệm chạy đơn', 'New Rider Learns Routing Tips', '师傅', 'shīfu', 'anh tài xế lâu năm', 'Điểm nghỉ chân của shipper', 3]
  ],
  cafe_boba: [
    ['点一杯少冰半糖奶茶', 'Gọi ly trà sữa ít đá nửa đường', 'Ordering Less-Ice Half-Sugar Boba', '奶茶', 'nǎichá', 'trà sữa', 'Quầy gọi món quán trà sữa', 2],
    ['要求换成燕麦奶咖啡', 'Xin đổi sang sữa yến mạch cho cà phê', 'Switching Latte to Oat Milk', '咖啡', 'kāfēi', 'cà phê', 'Quán cà phê hiện đại', 3],
    ['饮品做错甜度礼貌沟通', 'Quán pha sai độ ngọt nên góp ý lịch sự', 'Politely Fixing Wrong Sweetness Level', '礼貌', 'lǐmào', 'lịch sự', 'Quầy pha chế đồ uống', 3],
    ['询问WiFi密码和插座座位', 'Hỏi mật khẩu WiFi và chỗ ngồi có ổ cắm', 'Asking for WiFi and Power Outlet', '麻烦', 'máfan', 'làm phiền', 'Góc làm việc quán cà phê', 2],
    ['使用会员积分兑换免单券', 'Dùng điểm thành viên đổi voucher miễn phí', 'Redeeming Loyalty Points for Free Drink', '打折', 'dǎzhé', 'giảm giá', 'Quầy thu ngân tiệm trà', 3],
    ['朋友过敏确认配料表', 'Kiểm tra thành phần vì bạn bị dị ứng sữa', 'Checking Ingredients for Allergies', '确认', 'quèrèn', 'xác nhận', 'Quầy order đồ uống', 4],
    ['高峰期排队催单技巧', 'Hỏi tiến độ pha chế lúc quán đông khách', 'Checking Order Status During Rush', '冷静', 'lěngjìng', 'bình tĩnh', 'Khu chờ lấy nước', 3],
    ['打包六杯饮品给办公室', 'Mua mang về sáu ly nước cho cả văn phòng', 'Takeaway Six Drinks for the Office', '外卖', 'wàimài', 'mang đi', 'Quán trà sữa khu văn phòng', 2],
    ['咖啡撒到桌上寻求纸巾', 'Lỡ làm đổ cà phê lên bàn xin khăn giấy', 'Accidental Coffee Spill Cleanup', '解决', 'jiějué', 'giải quyết', 'Bàn gỗ cạnh cửa sổ', 2],
    ['推荐招牌季节限定饮品', 'Nhờ nhân viên giới thiệu món đặc trưng theo mùa', 'Asking for Seasonal Signature Drink', '感谢', 'gǎnxiè', 'cảm ơn', 'Quầy barista sáng sớm', 3]
  ],
  restaurant_food: [
    ['向服务员咨询招牌菜', 'Hỏi nhân viên phục vụ món đặc sản của quán', 'Asking About House Specialty Dishes', '菜单', 'càidān', 'thực đơn', 'Nhà hàng ẩm thực truyền thống', 2],
    ['点菜说明不要辣不要香菜', 'Gọi món dặn không cay và không bỏ rau mùi', 'Requesting No Spicy and No Cilantro', '确认', 'quèrèn', 'xác nhận', 'Bàn ăn gia đình', 2],
    ['周末聚餐提前预订包间', 'Đặt trước phòng riêng cho bữa tiệc cuối tuần', 'Reserving a Private Dining Room', '预约', 'yùyuē', 'đặt trước', 'Sảnh lễ tân nhà hàng', 3],
    ['上错菜后微笑沟通退换', 'Nhân viên mang nhầm món, trao đổi nhẹ nhàng', 'Politely Resolving a Wrong Dish', '礼貌', 'lǐmào', 'lịch sự', 'Khu bàn ăn đông khách', 3],
    ['饭后AA制扫码买单', 'Chia tiền sòng phẳng và quét mã thanh toán', 'Splitting the Bill With QR Code', '买单', 'mǎidān', 'tính tiền', 'Quầy thu ngân nhà hàng', 3],
    ['吃不完请服务员打包剩菜', 'Ăn không hết nhờ nhân viên gói mang về', 'Packing Leftovers to Reduce Waste', '麻烦', 'máfan', 'làm phiền', 'Quán cơm gia đình', 2],
    ['发现账单多算了一道菜', 'Phát hiện hóa đơn tính dư một món ăn', 'Spotting an Extra Item on the Bill', '问题', 'wèntí', 'vấn đề', 'Bàn thanh toán quán lẩu', 4],
    ['带小朋友借用儿童餐椅', 'Đi cùng bé nhỏ xin ghế ăn trẻ em và bát nhựa', 'Requesting a High Chair for Kids', '感谢', 'gǎnxiè', 'cảm ơn', 'Nhà hàng gia đình cuối tuần', 2],
    ['火锅加汤和换新烤盘', 'Nhờ châm thêm nước lẩu và đổi vỉ nướng mới', 'Asking for Broth Refill at Hotpot', '解决', 'jiějué', 'giải quyết', 'Quán lẩu nướng buổi tối', 3],
    ['夜市小吃摊点单尝鲜', 'Gọi món ăn vặt hấp dẫn ở khu chợ đêm', 'Ordering Street Food at Night Market', '顾客', 'gùkè', 'thực khách', 'Phố ẩm thực đêm rực rỡ', 3]
  ],
  supermarket_market: [
    ['询问新鲜水果是否打折', 'Hỏi xem trái cây tươi hôm nay có giảm giá không', 'Asking If Fresh Fruit Is on Sale', '打折', 'dǎzhé', 'giảm giá', 'Quầy nông sản siêu thị', 2],
    ['检查牛奶生产日期和保质期', 'Kiểm tra ngày sản xuất và hạn sử dụng hộp sữa', 'Checking Milk Expiration Dates', '确认', 'quèrèn', 'xác nhận', 'Tủ lạnh đồ uống siêu thị', 3],
    ['自助收银台扫码出错求助', 'Quét mã ở quầy tự thanh toán bị lỗi nhờ hỗ trợ', 'Self-Checkout Scanner Glitch Help', '扫码', 'sǎomǎ', 'quét mã', 'Khu tự thanh toán siêu thị', 3],
    ['菜市场买菜礼貌讲价', 'Đi chợ truyền thống mặc cả vui vẻ lịch sự', 'Friendly Bargaining at Wet Market', '礼貌', 'lǐmào', 'lịch sự', 'Gian hàng rau củ chợ sáng', 3],
    ['自带环保袋减少塑料袋', 'Mang theo túi vải thân thiện môi trường', 'Using Reusable Shopping Bags', '感谢', 'gǎnxiè', 'cảm ơn', 'Quầy thu ngân cửa hàng tiện lợi', 2],
    ['寻找进口调味品所在货架', 'Hỏi vị trí kệ bán gia vị nhập khẩu', 'Finding Imported Spices Aisle', '麻烦', 'máfan', 'làm phiền', 'Lối đi siêu thị lớn', 2],
    ['称重海鲜并请摊主处理', 'Cân hải sản tươi và nhờ cô bán hàng làm sạch', 'Weighing and Cleaning Fresh Seafood', '解决', 'jiějué', 'giải quyết', 'Quầy hải sản tươi sống', 4],
    ['退换买到破损包装的商品', 'Đổi trả sản phẩm bị rách bao bì có hóa đơn', 'Exchanging Damaged Package With Receipt', '证据', 'zhèngjù', 'hóa đơn chứng từ', 'Quầy chăm sóc khách hàng', 4],
    ['办理超市会员卡累积积分', 'Đăng ký thẻ thành viên siêu thị tích điểm', 'Signing Up for Supermarket Rewards', '问题', 'wèntí', 'thắc mắc', 'Bàn dịch vụ khách hàng', 3],
    ['高峰期排队礼让老人结账', 'Xếp hàng nhường người lớn tuổi thanh toán trước', 'Letting an Elder Check Out First', '顾客', 'gùkè', 'khách mua hàng', 'Hàng chờ thanh toán cuối tuần', 3]
  ],
  shopping_mall: [
    ['试穿衣服请店员换大一码', 'Thử quần áo nhờ nhân viên lấy lớn hơn một cỡ', 'Asking for a Larger Clothing Size', '麻烦', 'máfan', 'làm phiền', 'Phòng thử đồ trung tâm thương mại', 2],
    ['询问换季大促满减活动', 'Hỏi chương trình ưu đãi mua nhiều giảm sâu cuối mùa', 'Inquiring About Seasonal Sale Deals', '打折', 'dǎzhé', 'giảm giá', 'Cửa hàng thời trang lớn', 3],
    ['凭小票办理七天无理由退货', 'Mang hóa đơn làm thủ tục đổi trả trong 7 ngày', 'Seven-Day Return With Receipt', '证据', 'zhèngjù', 'biên lai', 'Quầy đổi trả cửa hàng', 4],
    ['挑选送给父母的生日礼物', 'Chọn quà sinh nhật ý nghĩa tặng bố mẹ', 'Choosing a Birthday Gift for Parents', '感谢', 'gǎnxiè', 'cảm ơn', 'Tiệm quà tặng cao cấp', 3],
    ['比较两款运动鞋的舒适度', 'So sánh độ êm ái của hai đôi giày thể thao', 'Comparing Two Pairs of Sneakers', '确认', 'quèrèn', 'kiểm tra kỹ', 'Cửa hàng đồ thể thao', 3],
    ['检查商品发现纽扣松动', 'Kiểm tra áo trước khi mua thấy lỏng cúc áo', 'Spotting a Loose Button Before Buying', '问题', 'wèntí', 'lỗi nhỏ', 'Quầy thời trang công sở', 4],
    ['要求开具公司报销发票', 'Đề nghị xuất hóa đơn đỏ thanh toán công ty', 'Requesting an Official Tax Invoice', '扫码', 'sǎomǎ', 'quét mã xuất hóa đơn', 'Quầy thu ngân trung tâm mua sắm', 4],
    ['网购到货不符联系客服退换', 'Mua hàng online giao sai mẫu liên hệ CSKH', 'Resolving Wrong Online Order', '解决', 'jiějué', 'giải quyết', 'Góc mở kiện hàng tại nhà', 4],
    ['商场迷路向服务台问路', 'Lạc đường trong trung tâm thương mại hỏi quầy thông tin', 'Asking Mall Info Desk for Directions', '礼貌', 'lǐmào', 'lịch sự', 'Sảnh chính trung tâm thương mại', 2],
    ['帮朋友代购核对颜色型号', 'Mua hộ bạn cần kiểm tra chuẩn màu sắc và mã số', 'Double-Checking Color & Model for Friend', '顾客', 'gùkè', 'khách hàng', 'Cửa hàng phụ kiện công nghệ', 3]
  ],
  transport_metro: [
    ['问路怎么换乘二号线地铁', 'Hỏi đường chuyển sang tuyến tàu điện số 2', 'Asking How to Transfer to Line 2', '地铁', 'dìtiě', 'tàu điện ngầm', 'Sảnh chuyển tuyến nhà ga', 2],
    ['网约车上车核对手机尾号', 'Lên xe công nghệ đọc 4 số cuối điện thoại xác nhận', 'Confirming Last 4 Digits With Driver', '确认', 'quèrèn', 'xác nhận', 'Điểm đón xe trước tòa nhà', 3],
    ['早高峰堵车请求司机改路线', 'Sáng kẹt xe nhờ bác tài đổi sang đường tránh', 'Asking Driver to Take Alternate Route', '师傅', 'shīfu', 'bác tài', 'Trên xe taxi giờ cao điểm', 3],
    ['手机没电无法扫码进地铁站', 'Điện thoại hết pin không quét mã qua cổng tàu được', 'Dead Phone at Metro Ticket Gate', '扫码', 'sǎomǎ', 'quét mã', 'Cổng soát vé ga tàu điện', 4],
    ['坐公交车主动给老人让座', 'Đi xe buýt chủ động nhường ghế cho cụ già', 'Offering a Bus Seat to an Elder', '礼貌', 'lǐmào', 'lễ phép', 'Trên chuyến xe buýt buổi sáng', 2],
    ['下车发现雨伞落在了后座', 'Xuống xe mới nhớ bỏ quên ô trên ghế sau', 'Recovering Forgotten Umbrella in Taxi', '解决', 'jiějué', 'giải quyết', 'Lề đường sau khi xuống xe', 4],
    ['充值交通卡并查询余额', 'Nạp tiền thẻ giao thông và kiểm tra số dư', 'Topping Up Transit Card Balance', '麻烦', 'máfan', 'làm phiền', 'Quầy vé tự động nhà ga', 2],
    ['雨天打车排队耐心等候', 'Trời mưa đặt xe công nghệ bình tĩnh chờ đợi', 'Waiting Calmly for Ride in Rain', '冷静', 'lěngjìng', 'bình tĩnh', 'Mái hiên trước ga tàu', 3],
    ['坐过站后及时反方向坐回', 'Lỡ đi quá một trạm cần sang chiều ngược lại', 'Missing a Stop and Riding Back', '问题', 'wèntí', 'sự cố nhỏ', 'Sân ga tàu điện ngầm', 3],
    ['感谢司机安全准时送到', 'Cảm ơn bác tài chở đến nơi an toàn đúng giờ', 'Thanking Driver for Safe Timely Ride', '感谢', 'gǎnxiè', 'cảm ơn', 'Cổng sân bay thành phố', 2]
  ],
  travel_hotel: [
    ['机场值机选靠窗座位', 'Làm thủ tục sân bay xin ghế ngồi gần cửa sổ', 'Requesting a Window Seat at Check-In', '护照', 'hùzhào', 'hộ chiếu', 'Quầy thủ tục sân bay quốc tế', 3],
    ['找不到登机口向地勤求助', 'Không tìm thấy cửa lên máy bay hỏi nhân viên mặt đất', 'Finding the Right Boarding Gate', '登机口', 'dēngjīkǒu', 'cửa lên máy bay', 'Nhà ga khởi hành sân bay', 4],
    ['办理酒店入住确认含早餐', 'Nhận phòng khách sạn xác nhận có kèm bữa sáng', 'Hotel Check-In & Breakfast Confirmation', '确认', 'quèrèn', 'xác nhận', 'Quầy lễ tân khách sạn', 3],
    ['房间空调不制冷联系前台', 'Điều hòa phòng khách sạn không mát báo lễ tân', 'Reporting Broken Hotel Room AC', '解决', 'jiějué', 'khắc phục', 'Hành lang khách sạn', 4],
    ['退房后免费寄存大件行李', 'Trả phòng xong gửi nhờ hành lý cỡ lớn tại lễ tân', 'Storing Luggage After Check-Out', '麻烦', 'máfan', 'nhờ vả', 'Sảnh gửi đồ khách sạn', 3],
    ['航班延误冷静改签下一班', 'Chuyến bay bị trễ bình tĩnh đổi sang chuyến kế tiếp', 'Calmly Rebooking a Delayed Flight', '冷静', 'lěngjìng', 'bình tĩnh', 'Quầy hỗ trợ hãng hàng không', 5],
    ['在景区请游客帮忙拍合影', 'Tại khu du lịch nhờ du khách chụp giúp ảnh kỷ niệm', 'Asking Fellow Traveler for a Photo', '礼貌', 'lǐmào', 'lịch sự', 'Điểm ngắm cảnh nổi tiếng', 2],
    ['预订古城一日游导览团', 'Đặt tour tham quan phố cổ trong ngày kèm hướng dẫn', 'Booking a Guided Heritage Day Tour', '预约', 'yùyuē', 'đặt trước', 'Trung tâm du lịch thành phố', 3],
    ['行李箱滑轮坏了寻找维修', 'Bánh xe vali bị gãy tìm nơi sửa gấp gần khách sạn', 'Fixing a Broken Suitcase Wheel', '问题', 'wèntí', 'trục trặc', 'Khu phố du lịch', 4],
    ['离店时感谢酒店热情服务', 'Trả phòng cảm ơn khách sạn phục vụ chu đáo', 'Thanking Hotel Staff Upon Departure', '感谢', 'gǎnxiè', 'cảm ơn', 'Cửa chính khách sạn', 2]
  ],
  school_class: [
    ['上课听不懂主动举手提问', 'Trong lớp chưa hiểu bài chủ động giơ tay hỏi thầy cô', 'Raising Hand to Ask a Class Question', '问题', 'wèntí', 'câu hỏi', 'Phòng học sáng sủa', 2],
    ['忘带课本向同桌借书共用', 'Quên mang sách giáo khoa mượn bạn cùng bàn xem chung', 'Sharing a Textbook With Desk Mate', '麻烦', 'máfan', 'làm phiền', 'Bàn học đầu giờ sáng', 2],
    ['因发烧向班主任请假一天', 'Bị sốt xin phép giáo viên chủ nhiệm nghỉ một ngày', 'Requesting Sick Leave From Teacher', '发烧', 'fāshāo', 'bị sốt', 'Văn phòng giáo viên', 3],
    ['图书馆借书并确认归还日期', 'Mượn sách thư viện trường và kiểm tra hạn trả', 'Borrowing Library Books & Due Date', '确认', 'quèrèn', 'xác nhận', 'Quầy thủ thư thư viện', 3],
    ['小组合作分工完成展示作业', 'Phân công nhóm hoàn thành bài tập thuyết trình', 'Dividing Tasks for Group Assignment', '作业', 'zuòyè', 'bài tập', 'Phòng tự học sinh viên', 3],
    ['考试前向老师请教复习重点', 'Trước kỳ thi hỏi thầy cô các trọng tâm cần ôn kỹ', 'Asking Teacher for Exam Review Tips', '感谢', 'gǎnxiè', 'cảm ơn', 'Hành lang lớp học sau tiết', 3],
    ['同学之间发生误会坦诚沟通', 'Bạn cùng lớp hiểu lầm nhau nên trò chuyện thẳng thắn', 'Clearing Up a Classmate Misunderstanding', '冷静', 'lěngjìng', 'bình tĩnh', 'Sân trường giờ ra chơi', 4],
    ['食堂排队打饭礼貌致谢', 'Xếp hàng lấy cơm ở căng tin trường và cảm ơn cô chú', 'Being Polite at School Cafeteria', '礼貌', 'lǐmào', 'lễ phép', 'Nhà ăn học sinh', 2],
    ['参加社团招新了解活动时间', 'Đăng ký câu lạc bộ tìm hiểu lịch sinh hoạt hàng tuần', 'Joining a School Club Orientation', '预约', 'yùyuē', 'đăng ký', 'Khu trưng bày câu lạc bộ', 3],
    ['互相检查英语和汉语听写', 'Cùng bạn kiểm tra chéo bài nghe chép Anh–Trung', 'Peer-Checking Bilingual Dictation', '解决', 'jiějué', 'cùng giải đáp', 'Góc học tập thư viện', 3]
  ],
  office_work: [
    ['早会简短汇报本周工作进度', 'Họp giao ban báo cáo ngắn gọn tiến độ tuần này', 'Giving a Concise Weekly Standup Update', '会议', 'huìyì', 'cuộc họp', 'Phòng họp văn phòng', 4],
    ['向同事礼貌借用会议室投影仪', 'Nhờ đồng nghiệp hỗ trợ máy chiếu phòng họp', 'Borrowing Conference Room Projector', '麻烦', 'máfan', 'nhờ hỗ trợ', 'Phòng họp tầng 8', 3],
    ['核对合同条款避免出错', 'Rà soát kỹ điều khoản hợp đồng tránh sai sót', 'Double-Checking Contract Clauses', '确认', 'quèrèn', 'xác nhận', 'Bàn làm việc nhóm dự án', 5],
    ['客户提出临时修改方案冷静应对', 'Khách hàng đột ngột đổi yêu cầu, bình tĩnh xử lý', 'Handling Last-Minute Client Revisions', '冷静', 'lěngjìng', 'bình tĩnh', 'Cuộc họp trực tuyến với khách', 5],
    ['新员工入职向导师请教流程', 'Nhân viên mới hỏi anh hướng dẫn quy trình làm việc', 'New Hire Asking Mentor About Workflow', '师傅', 'shīfu', 'người hướng dẫn', 'Khu văn phòng mở', 4],
    ['协调跨部门会议时间表', 'Sắp xếp lịch họp phù hợp giữa các phòng ban', 'Scheduling a Cross-Team Meeting', '预约', 'yùyuē', 'đặt lịch', 'Khu làm việc chung', 4],
    ['发现数据报表错误及时修正', 'Phát hiện lỗi số liệu báo cáo và sửa kịp thời', 'Catching and Fixing a Report Error', '解决', 'jiějué', 'giải quyết', 'Bàn phân tích dữ liệu', 5],
    ['请年假前做好工作交接清单', 'Lập danh sách bàn giao rõ ràng trước khi nghỉ phép', 'Writing a Clear Handover Before Leave', '问题', 'wèntí', 'đầu việc', 'Bàn trưởng nhóm', 4],
    ['午休时间邀请同事拼单咖啡', 'Giờ nghỉ trưa rủ đồng nghiệp đặt chung cà phê', 'Group Coffee Order With Coworkers', '咖啡', 'kāfēi', 'cà phê', 'Khu pantry văn phòng', 2],
    ['项目圆满上线感谢团队协作', 'Dự án hoàn thành tốt đẹp cảm ơn sự phối hợp cả nhóm', 'Thanking Team After Successful Launch', '感谢', 'gǎnxiè', 'cảm ơn', 'Tiệc trà chúc mừng tại công ty', 4]
  ],
  hospital_health: [
    ['在医院挂号台挂内科号', 'Đăng ký khám khoa nội tại quầy bệnh viện', 'Registering for Internal Medicine Visit', '预约', 'yùyuē', 'đăng ký khám', 'Sảnh đăng ký bệnh viện', 3],
    ['向医生清楚描述发烧咳嗽症状', 'Mô tả rõ triệu chứng sốt và ho với bác sĩ', 'Describing Fever & Cough to Doctor', '发烧', 'fāshāo', 'bị sốt', 'Phòng khám tổng quát', 3],
    ['在药店咨询感冒药的服用剂量', 'Hỏi dược sĩ liều lượng uống thuốc cảm cho đúng', 'Asking Pharmacist About Medicine Dosage', '确认', 'quèrèn', 'xác nhận', 'Quầy tư vấn nhà thuốc', 3],
    ['提前说明对青霉素药物过敏', 'Báo trước với bác sĩ tiền sử dị ứng thuốc kháng sinh', 'Informing Doctor About Drug Allergy', '问题', 'wèntí', 'tiền sử dị ứng', 'Phòng khám bác sĩ', 5],
    ['带长辈做年度健康体检流程', 'Đưa người thân đi khám sức khỏe tổng quát định kỳ', 'Guiding Elder Through Annual Checkup', '麻烦', 'máfan', 'nhờ hướng dẫn', 'Trung tâm kiểm tra sức khỏe', 4],
    ['看牙医预约洗牙和补牙时间', 'Đặt lịch nha sĩ lấy cao răng và kiểm tra sâu răng', 'Booking a Dental Checkup Appointment', '礼貌', 'lǐmào', 'lịch sự', 'Phòng khám nha khoa', 3],
    ['运动扭伤脚踝紧急冰敷处理', 'Chơi thể thao bị trật cổ chân xử lý chườm đá kịp thời', 'First Aid for a Sprained Ankle', '冷静', 'lěngjìng', 'bình tĩnh', 'Phòng y tế sơ cứu', 4],
    ['扫码查询化验单电子报告', 'Quét mã xem kết quả xét nghiệm điện tử trên điện thoại', 'Scanning QR Code for Lab Results', '扫码', 'sǎomǎ', 'quét mã', 'Khu lấy kết quả xét nghiệm', 4],
    ['询问饮食忌口加快康复速度', 'Hỏi bác sĩ cần kiêng ăn gì để mau khỏe lại', 'Asking About Recovery Diet Restrictions', '解决', 'jiějué', 'cách hồi phục', 'Phòng tư vấn dinh dưỡng', 4],
    ['康复复诊感谢医护人员照顾', 'Tái khám bình phục cảm ơn đội ngũ y bác sĩ tận tâm', 'Thanking Medical Staff After Recovery', '感谢', 'gǎnxiè', 'cảm ơn', 'Phòng khám bệnh viện', 3]
  ],
  bank_payment: [
    ['到银行办理新借记卡和网银', 'Ra ngân hàng mở thẻ ghi nợ mới và ngân hàng số', 'Opening a Debit Card & Mobile Banking', '护照', 'hùzhào', 'giấy tờ tùy thân', 'Sảnh giao dịch ngân hàng', 4],
    ['手机扫码付款失败检查网络', 'Quét mã thanh toán thất bại cần kiểm tra lại kết nối', 'Troubleshooting Failed QR Payment', '扫码', 'sǎomǎ', 'quét mã', 'Quầy thanh toán cửa hàng', 3],
    ['银行卡遗失第一时间致电挂失', 'Làm mất thẻ ngân hàng gọi khóa thẻ ngay lập tức', 'Freezing a Lost Bank Card Immediately', '冷静', 'lěngjìng', 'bình tĩnh', 'Quầy chăm sóc khách hàng ngân hàng', 4],
    ['在柜台核对跨境汇款汇率', 'Kiểm tra tỷ giá chuyển tiền quốc tế tại quầy', 'Confirming International Transfer Rate', '确认', 'quèrèn', 'xác nhận', 'Quầy ngoại hối ngân hàng', 5],
    ['到邮局寄送国际包裹填单', 'Ra bưu điện gửi bưu kiện quốc tế và điền phiếu', 'Mailing an International Parcel at Post', '麻烦', 'máfan', 'nhờ hướng dẫn', 'Quầy bưu điện trung tâm', 3],
    ['收到疑似诈骗短信立即核实', 'Nhận tin nhắn nghi lừa đảo cần kiểm chứng ngay', 'Verifying a Suspicious Scam Message', '证据', 'zhèngjù', 'bằng chứng', 'Điểm hỗ trợ an toàn tài chính', 5],
    ['申请调高每日转账额度', 'Đề nghị nâng hạn mức chuyển khoản mỗi ngày', 'Requesting Higher Daily Transfer Limit', '预约', 'yùyuē', 'đặt lịch giao dịch', 'Phòng giao dịch khách hàng', 5],
    ['兑换小额零钱方便日常出行', 'Đổi tiền lẻ mệnh giá nhỏ tiện đi lại hằng ngày', 'Exchanging Cash for Smaller Bills', '礼貌', 'lǐmào', 'lịch sự', 'Quầy thu ngân ngân hàng', 3],
    ['查询信用卡账单陌生扣款', 'Tra soát khoản trừ tiền lạ trong sao kê thẻ tín dụng', 'Disputing an Unfamiliar Card Charge', '问题', 'wèntí', 'giao dịch lạ', 'Tổng đài hỗ trợ ngân hàng', 5],
    ['办完业务感谢柜员耐心解答', 'Hoàn tất giao dịch cảm ơn nhân viên tư vấn tận tình', 'Thanking Bank Teller for Clear Help', '感谢', 'gǎnxiè', 'cảm ơn', 'Chi nhánh ngân hàng', 3]
  ],
  housing_neighbors: [
    ['看房时询问房租和水电费标准', 'Đi xem phòng hỏi rõ giá thuê nhà và điện nước', 'Asking About Rent and Utility Rates', '房租', 'fángzū', 'tiền thuê nhà', 'Căn hộ cho thuê sáng sủa', 3],
    ['签约前逐条确认押金退还条件', 'Trước khi ký hợp đồng kiểm tra kỹ điều kiện hoàn cọc', 'Checking Deposit Refund Terms', '确认', 'quèrèn', 'xác nhận', 'Phòng khách căn hộ mới', 4],
    ['厨房水管漏水联系物业维修', 'Ống nước bếp bị rò rỉ gọi ban quản lý sang sửa', 'Calling Property Maintenance for Leak', '解决', 'jiějué', 'sửa chữa', 'Khu bếp chung cư', 4],
    ['晚上楼上太吵礼貌上门沟通', 'Đêm khuya tầng trên ồn ào nên lên nhắc khéo lịch sự', 'Politely Talking to Noisy Neighbors', '礼貌', 'lǐmào', 'lịch sự', 'Hành lang tầng chung cư', 4],
    ['搬新家送水果向邻居打招呼', 'Mới dọn đến tặng trái cây làm quen hàng xóm', 'Greeting New Neighbors With Fruit', '感谢', 'gǎnxiè', 'cảm ơn', 'Trước cửa căn hộ tầng 6', 3],
    ['请小区保安协助核实访客登记', 'Nhờ bảo vệ chung cư hỗ trợ đăng ký khách đến chơi', 'Registering a Guest With Security', '保安', 'bǎoān', 'bảo vệ', 'Chốt bảo vệ khu dân cư', 3],
    ['门锁智能密码失灵联系开锁', 'Khóa cửa thông minh bị kẹt gọi kỹ thuật hỗ trợ', 'Fixing a Jammed Smart Door Lock', '冷静', 'lěngjìng', 'bình tĩnh', 'Cửa ra vào căn hộ', 4],
    ['合租室友商量卫生值日表', 'Bạn cùng phòng bàn nhau chia lịch dọn vệ sinh', 'Agreeing on Roommate Cleaning Roster', '问题', 'wèntí', 'thỏa thuận', 'Phòng khách căn hộ ở ghép', 3],
    ['预约搬家公司并打包易碎品', 'Đặt lịch công ty chuyển nhà và bọc kỹ đồ dễ vỡ', 'Booking Movers and Packing Fragiles', '预约', 'yùyuē', 'đặt lịch', 'Phòng khách đầy thùng carton', 4],
    ['退租前拍照留存房屋完好记录', 'Trước khi trả nhà chụp ảnh hiện trạng phòng sạch đẹp', 'Documenting Room Condition at Move-Out', '证据', 'zhèngjù', 'hình ảnh đối chứng', 'Căn hộ đã dọn gọn gàng', 4]
  ],
  family_home: [
    ['商量周末全家去公园野餐', 'Cả nhà bàn kế hoạch đi dã ngoại công viên cuối tuần', 'Planning a Weekend Family Picnic', '确认', 'quèrèn', 'thống nhất', 'Bàn ăn tối ấm cúng', 2],
    ['提醒孩子按时完成作业再看动画', 'Nhắc bé làm xong bài tập đúng giờ rồi mới xem hoạt hình', 'Homework Before Cartoons Agreement', '作业', 'zuòyè', 'bài tập', 'Góc học tập gia đình', 2],
    ['一起在厨房学做拿手家常菜', 'Cùng bố mẹ vào bếp học nấu món cơm gia đình', 'Cooking a Family Favorite Together', '感谢', 'gǎnxiè', 'cảm ơn', 'Gian bếp gia đình', 2],
    ['帮爷爷奶奶学习用手机扫码', 'Hướng dẫn ông bà cách dùng điện thoại quét mã QR', 'Teaching Grandparents QR Code Skills', '扫码', 'sǎomǎ', 'quét mã', 'Phòng khách nhà ông bà', 3],
    ['家里分工打扫客厅和阳台', 'Phân công việc nhà cùng nhau dọn phòng khách sạch sẽ', 'Sharing Weekend Household Chores', '解决', 'jiějué', 'cùng làm', 'Phòng khách tràn ngập nắng', 2],
    ['孩子考试没考好温柔鼓励', 'Con thi chưa đạt điểm cao, bố mẹ dịu dàng động viên', 'Gently Encouraging Kids After Exam', '冷静', 'lěngjìng', 'bình tĩnh', 'Phòng học buổi tối', 4],
    ['照顾家里小猫预约宠物打疫苗', 'Đưa mèo cưng đi đặt lịch tiêm phòng định kỳ', 'Booking Pet Vaccination Visit', '预约', 'yùyuē', 'đặt lịch', 'Phòng khách có thú cưng', 3],
    ['兄弟姐妹抢玩具学会轮流分享', 'Hai anh em tranh đồ chơi, học cách chia sẻ luân phiên', 'Teaching Siblings to Take Turns', '礼貌', 'lǐmào', 'lịch sự', 'Thảm chơi phòng khách', 3],
    ['父母提醒外出注意交通安全', 'Bố mẹ dặn con ra đường chú ý an toàn giao thông', 'Parents Reminding About Road Safety', '问题', 'wèntí', 'điều cần nhớ', 'Cửa nhà trước giờ đi học', 2],
    ['全家给外婆准备惊喜生日会', 'Cả nhà bí mật chuẩn bị tiệc sinh nhật bất ngờ cho bà ngoại', 'Planning a Surprise Party for Grandma', '麻烦', 'máfan', 'nhờ phối hợp', 'Phòng ăn trang trí bóng bay', 3]
  ],
  friends_social: [
    ['约好朋友周末一起喝下午茶', 'Hẹn bạn thân cuối tuần đi uống trà chiều trò chuyện', 'Inviting Best Friend for Afternoon Tea', '奶茶', 'nǎichá', 'trà sữa', 'Quán trà chiều ấm áp', 2],
    ['临时有事需要礼貌改约时间', 'Có việc đột xuất cần xin đổi lịch hẹn lịch sự', 'Politely Rescheduling a Meetup', '礼貌', 'lǐmào', 'lịch sự', 'Tin nhắn & cuộc gọi hẹn bạn', 3],
    ['商量聚餐吃火锅还是越南粉', 'Bàn với nhóm bạn nên đi ăn lẩu hay ăn phở Việt', 'Deciding Between Hotpot or Pho', '菜单', 'càidān', 'món ăn', 'Cổng khu phố ẩm thực', 2],
    ['安慰工作压力大的好朋友', 'An ủi và lắng nghe người bạn thân đang áp lực công việc', 'Comforting a Stressed Close Friend', '冷静', 'lěngjìng', 'bình tĩnh', 'Ghế đá công viên chiều mát', 4],
    ['提前预订电影票选最佳座位', 'Đặt trước vé xem phim chọn hàng ghế đẹp nhất', 'Booking Movie Tickets in Advance', '预约', 'yùyuē', 'đặt trước', 'Sảnh rạp chiếu phim', 3],
    ['聚会后大家开心地AA制买单', 'Tiệc vui kết thúc cả nhóm chia tiền vui vẻ sòng phẳng', 'Happily Splitting the Dinner Tab', '买单', 'mǎidān', 'thanh toán', 'Quán ăn tối cùng nhóm bạn', 3],
    ['向刚认识的新朋友自我介绍', 'Tự giới thiệu bản thân thân thiện với người bạn mới quen', 'Warm Self-Introduction to New Friend', '感谢', 'gǎnxiè', 'cảm ơn', 'Buổi giao lưu câu lạc bộ', 2],
    ['借给朋友的书籍温柔提醒归还', 'Khéo léo nhắc bạn trả lại cuốn sách đã mượn', 'Gently Reminding Friend to Return Book', '麻烦', 'máfan', 'làm phiền', 'Quán cà phê sách', 4],
    ['一起筹划毕业十周年同学会', 'Cùng bạn cũ lên kế hoạch buổi họp lớp đáng nhớ', 'Organizing a Class Reunion', '确认', 'quèrèn', 'chốt danh sách', 'Phòng trà gặp mặt', 4],
    ['化解两个好友之间的小矛盾', 'Đứng ra hòa giải hiểu lầm nhỏ giữa hai người bạn', 'Mediating a Small Disagreement', '解决', 'jiějué', 'hòa giải', 'Quán cà phê yên tĩnh', 5]
  ],
  sports_fitness: [
    ['在健身房咨询私教体验课程', 'Hỏi thông tin buổi tập thử cùng huấn luyện viên gym', 'Asking About a Trial Gym Session', '预约', 'yùyuē', 'đặt lịch tập thử', 'Quầy lễ tân phòng gym', 3],
    ['公园晨跑遇到同好交流热身', 'Chạy bộ sáng ở công viên trao đổi bài khởi động đúng cách', 'Morning Runners Sharing Warmup Tips', '问题', 'wèntí', 'kỹ thuật', 'Đường chạy công viên xanh mát', 3],
    ['提醒运动前一定要充分拉伸', 'Nhắc bạn giãn cơ kỹ trước khi vận động tránh chấn thương', 'Reminding to Stretch Before Workout', '确认', 'quèrèn', 'kiểm tra kỹ', 'Sân thể thao buổi chiều', 3],
    ['预约羽毛球馆双打场地', 'Đặt sân cầu lông đánh đôi cùng đồng nghiệp tối nay', 'Reserving a Badminton Court', '麻烦', 'máfan', 'nhờ đặt sân', 'Nhà thi đấu cầu lông', 3],
    ['在泳池遵守安全须知热身下水', 'Tuân thủ nội quy an toàn hồ bơi trước khi xuống nước', 'Following Swimming Pool Safety Rules', '冷静', 'lěngjìng', 'bình tĩnh', 'Bể bơi bốn mùa trong nhà', 3],
    ['请教练纠正深蹲姿势护膝盖', 'Nhờ huấn luyện viên chỉnh tư thế squat bảo vệ đầu gối', 'Correcting Squat Form With Coach', '师傅', 'shīfu', 'huấn luyện viên', 'Khu tập tạ phòng gym', 4],
    ['和队友复盘篮球赛配合战术', 'Cùng đồng đội rút kinh nghiệm chiến thuật sau trận bóng rổ', 'Reviewing Basketball Teamwork Tactics', '解决', 'jiějué', 'cải thiện', 'Sân bóng rổ ngoài trời', 4],
    ['运动后补充电解质水和水果', 'Bổ sung nước điện giải và trái cây lành mạnh sau khi tập', 'Rehydrating Properly After Exercise', '感谢', 'gǎnxiè', 'cảm ơn', 'Khu nghỉ chân phòng tập', 2],
    ['报名参加城市五公里公益跑', 'Đăng ký chạy bộ gây quỹ 5km cuối tuần tại thành phố', 'Signing Up for a 5K Charity Run', '扫码', 'sǎomǎ', 'quét mã đăng ký', 'Quảng trường xuất phát', 4],
    ['礼貌轮流使用热门健身器械', 'Lịch sự luân phiên sử dụng máy tập đông người chờ', 'Sharing Busy Gym Equipment Politely', '礼貌', 'lǐmào', 'lịch sự', 'Phòng tập giờ cao điểm', 3]
  ],
  tech_internet: [
    ['手机屏幕摔裂到维修店估价', 'Rơi vỡ màn hình điện thoại mang ra tiệm hỏi giá thay', 'Getting a Cracked Phone Screen Quote', '问题', 'wèntí', 'lỗi phần cứng', 'Cửa hàng sửa chữa điện thoại', 3],
    ['家里WiFi断网联系客服排查', 'Mạng WiFi ở nhà bị mất gọi kỹ thuật kiểm tra đường truyền', 'Calling ISP to Fix Home WiFi', '解决', 'jiějué', 'khắc phục', 'Bàn làm việc tại nhà', 4],
    ['提醒设置强密码保护账号安全', 'Nhắc người thân đặt mật khẩu mạnh bảo mật tài khoản', 'Setting Strong Account Passwords', '确认', 'quèrèn', 'kiểm tra bảo mật', 'Góc máy tính gia đình', 4],
    ['电脑卡顿请技术员清理备份', 'Máy tính chạy chậm nhờ kỹ thuật sao lưu và dọn rác', 'Backing Up and Speeding Up Slow Laptop', '师傅', 'shīfu', 'kỹ thuật viên', 'Trung tâm bảo hành laptop', 4],
    ['在咖啡馆借用充电宝扫码租借', 'Quét mã thuê pin dự phòng khi điện thoại sắp sập nguồn', 'Renting a Shared Power Bank via QR', '扫码', 'sǎomǎ', 'quét mã', 'Trạm thuê pin sạc quán cà phê', 3],
    ['视频会议麦克风没声音快速调试', 'Họp trực tuyến mic không có tiếng cần chỉnh nhanh', 'Fixing Muted Mic in Video Meeting', '会议', 'huìyì', 'cuộc họp online', 'Bàn học trực tuyến', 4],
    ['误删重要照片冷静恢复云备份', 'Lỡ tay xóa nhầm ảnh quan trọng, bình tĩnh khôi phục từ đám mây', 'Recovering Deleted Photos From Cloud', '冷静', 'lěngjìng', 'bình tĩnh', 'Phòng làm việc cá nhân', 4],
    ['网购电子产品检查防伪序列号', 'Mua đồ công nghệ kiểm tra mã số bảo hành chính hãng', 'Checking Serial Number on New Gadget', '证据', 'zhèngjù', 'phiếu bảo hành', 'Cửa hàng thiết bị số', 5],
    ['预约官方售后中心更换电池', 'Đặt lịch trung tâm bảo hành chính hãng thay pin mới', 'Booking Official Battery Replacement', '预约', 'yùyuē', 'đặt lịch hẹn', 'Trung tâm chăm sóc thiết bị', 4],
    ['感谢工程师远程修好学习软件', 'Cảm ơn kỹ sư hỗ trợ từ xa sửa xong phần mềm học tập', 'Thanking Engineer for Remote App Fix', '感谢', 'gǎnxiè', 'cảm ơn', 'Góc học trực tuyến tại nhà', 3]
  ],
  weather_nature: [
    ['出门前看预报带折叠雨伞', 'Xem dự báo thời tiết trước khi ra ngoài nhớ mang ô gấp', 'Checking Forecast & Packing Umbrella', '确认', 'quèrèn', 'kiểm tra', 'Cửa nhà buổi sáng nhiều mây', 2],
    ['突然下暴雨躲雨顺便共撑一把伞', 'Bất ngờ mưa rào to, chia sẻ ô che mưa cùng bạn đồng hành', 'Sharing an Umbrella in Sudden Downpour', '礼貌', 'lǐmào', 'lịch sự', 'Trạm xe buýt trời đổ mưa', 2],
    ['酷暑高温提醒多喝水防中暑', 'Trời nắng nóng gay gắt nhắc nhau uống đủ nước chống say nắng', 'Staying Hydrated During Heatwave', '冷静', 'lěngjìng', 'giữ sức khỏe', 'Con phố mùa hè nắng gắt', 3],
    ['寒潮降温互相提醒添衣保暖', 'Không khí lạnh về nhắc nhau mặc thêm áo ấm quàng khăn', 'Reminding Loved Ones to Bundle Up', '感谢', 'gǎnxiè', 'cảm ơn', 'Công viên đầu đông gió lạnh', 2],
    ['台风天取消海边行程改室内活动', 'Bão sắp về chủ động hủy chuyến đi biển sang hoạt động trong nhà', 'Rescheduling Beach Trip Due to Typhoon', '解决', 'jiějué', 'phương án thay thế', 'Phòng khách xem bản tin thời tiết', 4],
    ['郊游露营后把垃圾全部带走', 'Đi cắm trại dã ngoại xong thu dọn sạch rác bảo vệ thiên nhiên', 'Leave No Trace After Park Camping', '问题', 'wèntí', 'bảo vệ môi trường', 'Bãi cỏ xanh ngoại ô', 3],
    ['欣赏秋日银杏叶并拍照留念', 'Ngắm lá vàng mùa thu đẹp rực rỡ và chụp ảnh kỷ niệm', 'Admiring Autumn Ginkgo Leaves', '麻烦', 'máfan', 'nhờ chụp ảnh', 'Con đường rợp bóng cây mùa thu', 3],
    ['雾霾天佩戴防护口罩再出门', 'Hôm nay bụi mịn cao nhớ đeo khẩu trang lọc bụi khi ra đường', 'Wearing a Mask on Hazy Air Day', '预约', 'yùyuē', 'chuẩn bị trước', 'Ban công nhìn ra thành phố', 4],
    ['雨后天空出现双彩虹惊喜分享', 'Sau cơn mưa xuất hiện cầu vồng đôi rực rỡ gọi bạn ra ngắm', 'Spotting a Double Rainbow After Rain', '顾客', 'gùkè', 'mọi người quanh quán', 'Sân thượng quán trà sau mưa', 3],
    ['春天赏花注意花粉过敏防护', 'Mùa xuân đi ngắm hoa lưu ý đề phòng dị ứng phấn hoa', 'Preventing Spring Pollen Allergies', '发烧', 'fāshāo', 'triệu chứng cảm cúm', 'Vườn hoa công viên mùa xuân', 4]
  ],
  emergency_help: [
    ['在商场与家人走散找保安广播', 'Lạc người thân trong siêu thị nhờ bảo vệ phát loa tìm giúp', 'Asking Mall Security to Page Family', '保安', 'bǎoān', 'bảo vệ', 'Quầy an ninh trung tâm thương mại', 3],
    ['钱包丢在地铁站联系失物招领', 'Rơi ví ở ga tàu điện liên hệ ngay phòng đồ thất lạc', 'Reporting a Lost Wallet at Metro', '冷静', 'lěngjìng', 'bình tĩnh', 'Phòng đồ thất lạc nhà ga', 4],
    ['护照在国外遗失紧急联系使馆', 'Mất hộ chiếu khi đi du lịch nước ngoài liên hệ đại sứ quán', 'Lost Passport Abroad Embassy Help', '护照', 'hùzhào', 'hộ chiếu', 'Sảnh hỗ trợ du khách quốc tế', 5],
    ['遇到电梯突然停电按紧急呼叫键', 'Thang máy đột ngột mất điện bình tĩnh nhấn nút gọi cứu hộ', 'Using Emergency Intercom in Elevator', '解决', 'jiějué', 'xử lý an toàn', 'Bên trong thang máy tòa nhà', 4],
    ['路人晕倒第一时间拨打急救电话', 'Thấy người qua đường ngất xỉu gọi ngay cấp cứu và mô tả vị trí', 'Calling Ambulance for Fainted Passerby', '确认', 'quèrèn', 'xác nhận vị trí', 'Quảng trường công viên trung tâm', 5],
    ['家里闻到燃气味立即开窗关阀', 'Trong nhà ngửi thấy mùi gas lập tức mở cửa tắt van an toàn', 'Handling a Home Gas Leak Safely', '问题', 'wèntí', 'sự cố an toàn', 'Hành lang khu chung cư', 5],
    ['遇到轻微剐蹭拍照留证友好协商', 'Va quẹt xe nhẹ chụp ảnh hiện trường giữ bình tĩnh hòa giải', 'Calmly Documenting a Minor Fender Bender', '证据', 'zhèngjù', 'ảnh hiện trường', 'Lề đường an toàn', 5],
    ['夜间独自回家请安保护送出园', 'Đi học về khuya nhờ bảo vệ hỗ trợ đi qua đoạn đường vắng', 'Asking Campus Security for Night Escort', '麻烦', 'máfan', 'nhờ hỗ trợ', 'Cổng ký túc xá buổi tối', 4],
    ['捡到别人的手机主动交到前台', 'Nhặt được điện thoại người khác đánh rơi chủ động nộp lễ tân', 'Turning In a Found Phone to Desk', '礼貌', 'lǐmào', 'tử tế lịch sự', 'Quầy lễ tân tòa nhà', 3],
    ['化险为夷后诚挚感谢热心帮助', 'Qua cơn nguy khó chân thành cảm ơn người tốt giúp đỡ', 'Thanking Good Samaritans After Help', '感谢', 'gǎnxiè', 'cảm ơn', 'Trạm hỗ trợ cộng đồng', 3]
  ],
  festivals_culture: [
    ['春节给长辈拜年送吉祥祝福', 'Tết Nguyên Đán chúc Tết ông bà trưởng bối thật lễ phép', 'Sending Warm Lunar New Year Wishes', '礼貌', 'lǐmào', 'lễ phép', 'Phòng khách trang trí hoa đào hoa mai', 2],
    ['中秋节一起品茶吃月饼赏明月', 'Tết Trung Thu cùng nhau thưởng trà ăn bánh ngắm trăng rằm', 'Mid-Autumn Mooncake & Tea Gathering', '感谢', 'gǎnxiè', 'cảm ơn', 'Sân vườn treo đèn lồng rực rỡ', 3],
    ['介绍越南奥黛与越南春节习俗', 'Giới thiệu áo dài và phong tục Tết Bắc Trung Nam Việt Nam', 'Sharing Vietnamese Ao Dai & Tet Customs', '确认', 'quèrèn', 'tìm hiểu', 'Lễ hội giao lưu văn hóa Việt–Trung', 4],
    ['端午节和朋友一起学包粽子', 'Tết Đoan Ngọ cùng bạn bè học gói bánh chưng bánh ú', 'Learning to Wrap Rice Dumplings Together', '师傅', 'shīfu', 'nghệ nhân ẩm thực', 'Lớp trải nghiệm ẩm thực truyền thống', 3],
    ['去朋友家做客准备得体伴手礼', 'Đến nhà bạn ăn cơm chọn quà biếu tinh tế hợp văn hóa', 'Bringing a Thoughtful Host Gift', '麻烦', 'máfan', 'làm phiền', 'Phòng khách gia đình bạn thân', 3],
    ['了解中越餐桌礼仪与敬茶顺序', 'Tìm hiểu phép lịch sự bàn ăn và cách rót trà kính người lớn', 'Table Etiquette & Pouring Tea First', '冷静', 'lěngjìng', 'từ tốn điềm đạm', 'Bữa tiệc gia đình truyền thống', 4],
    ['参观博物馆预约免费语音讲解', 'Tham quan bảo tàng đặt thiết bị thuyết minh song ngữ', 'Booking Bilingual Museum Audio Guide', '预约', 'yùyuē', 'đặt trước', 'Sảnh bảo tàng lịch sử', 3],
    ['圣诞夜互赠贺卡分享暖心愿望', 'Đêm Giáng Sinh tặng nhau thiệp chúc mừng và điều ước ấm áp', 'Exchanging Christmas Cards & Wishes', '问题', 'wèntí', 'câu chuyện vui', 'Phố lễ hội rực rỡ ánh đèn', 2],
    ['体验书法写春联送福字给邻居', 'Trải nghiệm viết thư pháp câu đối đỏ tặng chữ Phúc cho hàng xóm', 'Writing Calligraphy Spring Couplets', '解决', 'jiějué', 'cách cầm bút', 'Phố ông đồ ngày xuân', 4],
    ['观摩舞龙表演介绍李朝飞龙纹', 'Xem múa rồng và kể câu chuyện họa tiết Rồng thời Lý Việt Nam', 'Sharing Ly Dynasty Dragon Heritage', '顾客', 'gùkè', 'du khách tham quan', 'Quảng trường lễ hội văn hóa', 5]
  ],
  interview_study: [
    ['用流利中英文做两分钟自我介绍', 'Tự giới thiệu bản thân lưu loát song ngữ trong 2 phút', 'Two-Minute Bilingual Self-Introduction', '礼貌', 'lǐmào', 'tác phong chuyên nghiệp', 'Phòng phỏng vấn học bổng', 4],
    ['回答面试官关于优缺点的问题', 'Trả lời khéo léo câu hỏi về điểm mạnh và điểm cần cải thiện', 'Answering Strengths & Weaknesses Question', '问题', 'wèntí', 'câu hỏi phỏng vấn', 'Phòng phỏng vấn tuyển dụng', 5],
    ['申请留学奖学金阐述学习规划', 'Trình bày kế hoạch học tập khi phỏng vấn học bổng du học', 'Presenting Study Plan for Scholarship', '确认', 'quèrèn', 'kế hoạch rõ ràng', 'Hội đồng xét duyệt học bổng', 5],
    ['课堂演讲前克服紧张深呼吸', 'Hít thở sâu vượt qua hồi hộp trước giờ thuyết trình trước lớp', 'Overcoming Nerves Before Presentation', '冷静', 'lěngjìng', 'bình tĩnh tự tin', 'Hội trường đại học', 4],
    ['向教授请教论文选题研究方向', 'Gặp giáo sư xin tư vấn chọn đề tài nghiên cứu khoa học', 'Consulting Professor on Thesis Topic', '预约', 'yùyuē', 'hẹn gặp giáo sư', 'Văn phòng giảng viên', 5],
    ['面试遇到不会的问题诚实应对', 'Gặp câu hỏi phỏng vấn chưa biết cách trả lời trung thực thông minh', 'Handling Tough Interview Questions Honestly', '解决', 'jiějué', 'tư duy giải quyết', 'Phòng phỏng vấn trực tiếp', 6],
    ['询问实习岗位的团队工作内容', 'Đặt câu hỏi ngược lại về công việc nhóm vị trí thực tập', 'Asking Smart Questions About Internship', '会议', 'huìyì', 'làm việc nhóm', 'Văn phòng công ty công nghệ', 5],
    ['准备留学签证材料逐项核对', 'Kiểm tra từng giấy tờ hồ sơ xin thị thực du học', 'Checking Student Visa Document Checklist', '护照', 'hùzhào', 'hộ chiếu & hồ sơ', 'Bàn chuẩn bị hồ sơ du học', 4],
    ['向学长学姐取经备考HSK和雅思', 'Hỏi kinh nghiệm anh chị khóa trên luyện thi HSK và IELTS', 'Getting HSK & IELTS Tips From Seniors', '作业', 'zuòyè', 'lịch ôn tập', 'Quán cà phê khuôn viên đại học', 4],
    ['面试结束后发邮件礼貌致谢', 'Sau buổi phỏng vấn gửi thư cảm ơn hội đồng tuyển chọn', 'Sending a Post-Interview Thank-You Note', '感谢', 'gǎnxiè', 'lời cảm ơn', 'Bàn học cá nhân buổi chiều', 4]
  ]
};

/**
 * 5 concrete everyday variations per arc (10 arcs × 5 variations = 50 unique scenarios per theme -> 1,000 total!)
 */
const SCENARIO_VARIATIONS = [
  {
    idx: 0,
    tagZh: '清晨忙时',
    tagVi: 'Buổi sáng vội vã',
    tagEn: 'Busy Morning Rush',
    contextZh: '早上八点半，时间非常紧张',
    contextPy: 'Zǎoshang bā diǎn bàn, shíjiān fēicháng jǐnzhāng',
    contextVi: 'Tám giờ rưỡi sáng, thời gian đang rất gấp gáp',
    contextEn: 'At 8:30 AM when every minute counts',
    hskOffset: 0
  },
  {
    idx: 1,
    tagZh: '午休高峰',
    tagVi: 'Giờ trưa đông người',
    tagEn: 'Midday Peak Crowd',
    contextZh: '中午十二点，现场人特别多',
    contextPy: 'Zhōngwǔ shíèr diǎn, xiànchǎng rén tèbié duō',
    contextVi: 'Mười hai giờ trưa, xung quanh cực kỳ đông người',
    contextEn: 'At noon during the busiest crowd',
    hskOffset: 0
  },
  {
    idx: 2,
    tagZh: '雨天突发',
    tagVi: 'Trời mưa bất ngờ',
    tagEn: 'Sudden Rainy Twist',
    contextZh: '外面突然下起了大雨，情况有点棘手',
    contextPy: 'Wàimiàn tūrán xià qǐ le dàyǔ, qíngkuàng yǒudiǎn jíshǒu',
    contextVi: 'Bên ngoài bất chợt đổ mưa to, tình huống hơi khó xử',
    contextEn: 'Sudden heavy rain makes the situation tricky',
    hskOffset: 1
  },
  {
    idx: 3,
    tagZh: '周末同行',
    tagVi: 'Cuối tuần đi cùng người thân',
    tagEn: 'Weekend With Family',
    contextZh: '周末和家人一起出门，想处理得妥当些',
    contextPy: 'Zhōumò hé jiārén yìqǐ chūmén, xiǎng chǔlǐ de tuǒdang xiē',
    contextVi: 'Cuối tuần đi cùng gia đình nên muốn xử lý thật khéo léo',
    contextEn: 'Out with family on the weekend wanting a smooth outcome',
    hskOffset: 0
  },
  {
    idx: 4,
    tagZh: '夜深救急',
    tagVi: 'Buổi tối cần xử lý gấp',
    tagEn: 'Late Evening Urgency',
    contextZh: '晚上快九点了，需要尽快想办法解决',
    contextPy: 'Wǎnshang kuài jiǔ diǎn le, xūyào jǐnkuài xiǎng bànfǎ jiějué',
    contextVi: 'Gần chín giờ tối rồi, cần nhanh chóng tìm cách giải quyết',
    contextEn: 'Near 9 PM when a quick calm solution is needed',
    hskOffset: 1
  }
];

function makeToken(zh, fallbackPy = '', fallbackVi = '', fallbackHsk = 3) {
  const lex = SCENARIO_LEXICON[zh];
  if (lex) {
    return {
      zh,
      traditional: lex.trad,
      pinyin: lex.py,
      vi: lex.defs[0],
      pos: lex.pos,
      hsk: lex.hsk,
      hanViet: lex.hv,
      freqRank: lex.rank,
      defs: lex.defs,
      extraExample: lex.ex
    };
  }
  return {
    zh,
    traditional: zh,
    pinyin: fallbackPy,
    vi: fallbackVi,
    pos: 'cụm từ',
    hsk: fallbackHsk,
    hanViet: '',
    freqRank: 0,
    defs: fallbackVi ? [fallbackVi] : [],
    extraExample: null
  };
}

/**
 * Hand-crafted Flagship Scenario #1 matching the user's exact reference screenshot!
 */
function buildFlagshipScenario0001(theme) {
  return {
    id: 'scn_0001',
    seq: 1,
    code: 'T01-01',
    theme_id: theme.id,
    theme_label: theme.nameVi,
    hsk_level: 4,
    cefr_level: 'B1',
    title_zh: '顾客与骑手发生争执',
    title_vi: 'Khách hàng tranh cãi với tài xế giao hàng',
    title_en: 'Dispute Between Customer and Delivery Rider',
    setting_vi: 'Sảnh khu chung cư buổi tối — Bảo vệ không cho shipper lên lầu',
    image_url: theme.images[0],
    character_tag_zh: '新骑手',
    character_tag_pinyin: 'Xīn qí shǒu',
    character_tag_vi: 'tài xế mới',
    grammar_note: 'Cấu trúc "千万别 + V" (tuyệt đối đừng làm gì) dùng để khuyên nhủ mạnh mẽ khi đối phương sắp nóng giận.',
    turns: [
      {
        step: 1,
        speaker: '阿杰',
        speakerRole: 'Tài xế mới',
        zh: '师傅，那个顾客一直骂我，我也想骂回去了！',
        pinyin: 'Shīfu, nàge gùkè yìzhí mà wǒ, wǒ yě xiǎng mà huíqù le!',
        vi: 'Anh ơi, khách đó cứ chửi em mãi, em cũng muốn chửi lại rồi!',
        en: 'Boss, that customer keeps yelling at me, I feel like yelling back!',
        tokens: [
          makeToken('师傅'),
          makeToken('，', '', ''),
          makeToken('那个', 'nàge', 'vị kia / người đó', 1),
          makeToken('顾客'),
          makeToken('一直', 'yìzhí', 'cứ mãi / liên tục', 3),
          makeToken('骂'),
          makeToken('我', 'wǒ', 'tôi / em', 1),
          makeToken('，', '', ''),
          makeToken('我也', 'wǒ yě', 'em cũng', 1),
          makeToken('想', 'xiǎng', 'muốn', 1),
          makeToken('骂'),
          makeToken('回去', 'huíqù', 'lại / đáp trả lại', 2),
          makeToken('了！', 'le', 'rồi!', 1)
        ],
        choices: [
          {
            key: 'A',
            zh: '你把手机打开录音，有事我们有证据。',
            pinyin: 'Nǐ bǎ shǒujī dǎkāi lùyīn, yǒushì wǒmen yǒu zhèngjù.',
            vi: 'Em bật ghi âm điện thoại, có chuyện gì mình có bằng chứng.',
            isBest: false,
            isAcceptable: true,
            feedback: 'Cách này giúp bảo vệ quyền lợi nếu tranh chấp leo thang, nhưng trước mắt vẫn cần câu trả lời hạ nhiệt ngay lập tức.'
          },
          {
            key: 'B',
            zh: '千万别骂。你就说：保安不让骑手上楼，麻烦您下来取，我等您。',
            pinyin: 'Qiānwàn bié mà. Nǐ jiù shuō: bǎoān bú ràng qíshǒu shàng lóu, máfan nín xiàlái qǔ, wǒ děng nín.',
            vi: 'Tuyệt đối đừng chửi. Em cứ nói: bảo vệ không cho tài xế lên, phiền anh xuống lấy, em đợi.',
            isBest: true,
            isAcceptable: true,
            feedback: '🌟 Chuẩn xuất sắc! Giữ bình tĩnh, giải thích rõ quy định của bảo vệ và dùng "麻烦您" (phiền anh) cực kỳ chuyên nghiệp.'
          },
          {
            key: 'C',
            zh: '我想点一杯咖啡。',
            pinyin: 'Wǒ xiǎng diǎn yì bēi kāfēi.',
            vi: 'Mình muốn gọi một ly cà phê.',
            isBest: false,
            isAcceptable: false,
            feedback: 'Câu này hoàn toàn lạc đề so với tình huống đang tranh cãi khi giao hàng.'
          }
        ]
      },
      {
        step: 2,
        speaker: '阿杰',
        speakerRole: 'Tài xế mới',
        zh: '可是顾客说外面下雨，不想下楼取外卖，还说要给我差评。',
        pinyin: 'Kěshì gùkè shuō wàimiàn xiàyǔ, bù xiǎng xiàlóu qǔ wàimài, hái shuō yào gěi wǒ chàpíng.',
        vi: 'Nhưng khách nói ngoài trời đang mưa, không muốn xuống lấy đồ ăn, còn dọa đánh giá 1 sao cho em.',
        en: 'But the customer says it is raining outside and threatens a bad review.',
        tokens: [
          makeToken('可是', 'kěshì', 'nhưng mà', 2),
          makeToken('顾客'),
          makeToken('说', 'shuō', 'nói', 1),
          makeToken('外面', 'wàimiàn', 'bên ngoài', 2),
          makeToken('下雨', 'xiàyǔ', 'trời mưa', 1),
          makeToken('，', '', ''),
          makeToken('不想', 'bù xiǎng', 'không muốn', 1),
          makeToken('下楼', 'xiàlóu', 'xuống lầu', 2),
          makeToken('取', 'qǔ', 'lấy', 3),
          makeToken('外卖'),
          makeToken('，', '', ''),
          makeToken('还说', 'hái shuō', 'còn nói', 2),
          makeToken('要给我', 'yào gěi wǒ', 'sẽ cho em', 2),
          makeToken('差评。', 'chàpíng', 'đánh giá xấu (1 sao)', 5)
        ],
        choices: [
          {
            key: 'A',
            zh: '你冷静拍照给保安岗亭做证据，同时向平台报备一下。',
            pinyin: 'Nǐ lěngjìng pāizhào gěi bǎoān gǎngtíng zuò zhèngjù, tóngshí xiàng píngtái bàobèi yíxià.',
            vi: 'Em bình tĩnh chụp ảnh chốt bảo vệ làm bằng chứng, đồng thời báo cáo lên hệ thống nhé.',
            isBest: true,
            isAcceptable: true,
            feedback: '🌟 Rất chuẩn xác! Báo cáo lên hệ thống kèm ảnh chụp giúp bảo vệ tài xế khỏi đánh giá xấu oan.'
          },
          {
            key: 'B',
            zh: '那你直接把餐放在地上就走吧。',
            pinyin: 'Nà nǐ zhíjiē bǎ cān fàng zài dìshàng jiù zǒu ba.',
            vi: 'Thế em cứ vứt đồ ăn dưới đất rồi đi luôn đi.',
            isBest: false,
            isAcceptable: false,
            feedback: 'Làm vậy sẽ mất chuyên nghiệp và chắc chắn bị khiếu nại hỏng đồ ăn.'
          },
          {
            key: 'C',
            zh: '你可以礼貌地问问保安，能不能帮忙放在一楼外卖架上。',
            pinyin: 'Nǐ kěyǐ lǐmào de wènwen bǎoān, néng bù néng bāngmáng fàng zài yīlóu wàimài jià shàng.',
            vi: 'Em có thể lễ phép hỏi bảo vệ xem có thể đặt giúp lên kệ giao hàng tầng 1 không.',
            isBest: false,
            isAcceptable: true,
            feedback: 'Ý tưởng hay để phối hợp với bảo vệ, nhưng vẫn nên báo lên nền tảng để bảo vệ tài khoản.'
          }
        ]
      },
      {
        step: 3,
        speaker: '顾客',
        speakerRole: 'Khách hàng',
        zh: '刚才我也有点急了，不好意思。麻烦你把外卖放保安室，我马上下去拿。',
        pinyin: 'Gāngcái wǒ yě yǒudiǎn jí le, bùhǎoyìsi. Máfan nǐ bǎ wàimài fàng bǎoānshì, wǒ mǎshàng xiàqù ná.',
        vi: 'Lúc nãy tôi cũng hơi nóng vội, ngại quá. Phiền cậu gửi đồ ăn ở phòng bảo vệ, tôi xuống lấy ngay.',
        en: 'I got a bit impatient earlier, sorry. Please leave it at security, I am coming right down.',
        tokens: [
          makeToken('刚才', 'gāngcái', 'lúc nãy', 3),
          makeToken('我也', 'wǒ yě', 'tôi cũng', 1),
          makeToken('有点', 'yǒudiǎn', 'hơi', 2),
          makeToken('急了', 'jí le', 'nóng vội rồi', 3),
          makeToken('，', '', ''),
          makeToken('不好意思', 'bùhǎoyìsi', 'ngại quá / xin lỗi', 3),
          makeToken('。', '', ''),
          makeToken('麻烦'),
          makeToken('你把', 'nǐ bǎ', 'cậu đem', 2),
          makeToken('外卖'),
          makeToken('放', 'fàng', 'đặt / để', 2),
          makeToken('保安'),
          makeToken('室，', 'shì', 'phòng bảo vệ', 3),
          makeToken('我马上', 'wǒ mǎshàng', 'tôi lập tức', 3),
          makeToken('下去拿。', 'xiàqù ná', 'xuống lấy.', 2)
        ],
        choices: [
          {
            key: 'A',
            zh: '没关系，餐我放好并拍照片发给您，雨天路滑您慢点下来！',
            pinyin: 'Méiguānxi, cān wǒ fànghǎo bìng pāi zhàopiàn fā gěi nín, yǔtiān lù huá nín màn diǎn xiàlái!',
            vi: 'Không sao đâu ạ, đồ ăn em đặt gọn rồi chụp ảnh gửi anh, trời mưa đường trơn anh xuống cẩn thận nhé!',
            isBest: true,
            isAcceptable: true,
            feedback: '🌟 Đỉnh cao giao tiếp! Vừa lịch sự, vừa chu đáo nhắc đường trơn, biến mâu thuẫn thành đánh giá 5 sao.'
          },
          {
            key: 'B',
            zh: '好的，我已经放好了，您早点拿以免凉了。',
            pinyin: 'Hǎo de, wǒ yǐjīng fànghǎo le, nín zǎodiǎn ná yǐmiǎn liáng le.',
            vi: 'Vâng, em đặt xong rồi, anh xuống sớm kẻo nguội nhé.',
            isBest: false,
            isAcceptable: true,
            feedback: 'Lịch sự và rõ ràng! Nếu thêm lời chụp ảnh xác nhận và chúc cẩn thận sẽ còn trọn vẹn hơn.'
          },
          {
            key: 'C',
            zh: '下次别再骂人了，不然我不送了。',
            pinyin: 'Xiàcì bié zài mà rén le, bùrán wǒ bú sòng le.',
            vi: 'Lần sau đừng chửi nữa không thì tôi không giao đâu.',
            isBest: false,
            isAcceptable: false,
            feedback: 'Khách đã chủ động xin lỗi rồi, đáp gắt lại sẽ khiến đôi bên mất hòa khí.'
          }
        ]
      },
      {
        step: 4,
        speaker: '阿杰',
        speakerRole: 'Tài xế mới',
        zh: '太感谢师傅了！冷静沟通以后，顾客还给我发了个五星好评！',
        pinyin: 'Tài gǎnxiè shīfu le! Lěngjìng gōutōng yǐhòu, gùkè hái gěi wǒ fā le gè wǔxīng hǎopíng!',
        vi: 'Cảm ơn anh nhiều lắm! Sau khi bình tĩnh trao đổi, khách còn tặng em hẳn đánh giá 5 sao luôn!',
        en: 'Thanks so much, mentor! After talking calmly, the customer even gave me a 5-star review!',
        tokens: [
          makeToken('太', 'tài', 'quá / rất', 1),
          makeToken('感谢'),
          makeToken('师傅'),
          makeToken('了！', 'le', 'rồi!', 1),
          makeToken('冷静'),
          makeToken('沟通', 'gōutōng', 'giao tiếp / trao đổi', 4),
          makeToken('以后', 'yǐhòu', 'sau khi', 2),
          makeToken('，', '', ''),
          makeToken('顾客'),
          makeToken('还给我', 'hái gěi wǒ', 'còn tặng em', 2),
          makeToken('发了个', 'fā le gè', 'gửi cho một', 2),
          makeToken('五星好评！', 'wǔxīng hǎopíng', 'đánh giá 5 sao tốt!', 4)
        ],
        choices: [
          {
            key: 'A',
            zh: '太棒了！以后遇到问题先冷静再解决，准没错。',
            pinyin: 'Tài bàng le! Yǐhòu yùdào wèntí xiān lěngjìng zài jiějué, zhǔn méicuò.',
            vi: 'Tuyệt lắm! Sau này gặp vấn đề cứ bình tĩnh trước rồi giải quyết, chắc chắn ổn thỏa.',
            isBest: true,
            isAcceptable: true,
            feedback: '🌟 Lời tổng kết vừa ấm áp vừa đúng tinh thần bài học tình huống!'
          },
          {
            key: 'B',
            zh: '继续加油，骑车一定注意安全！',
            pinyin: 'Jìxù jiāyóu, qíchē yídìng zhùyì ānquán!',
            vi: 'Tiếp tục cố gắng nhé, chạy xe nhất định chú ý an toàn!',
            isBest: false,
            isAcceptable: true,
            feedback: 'Lời động viên rất thân thiện và quan tâm đồng nghiệp.'
          },
          {
            key: 'C',
            zh: '今天的菜单非常贵。',
            pinyin: 'Jīntiān de càidān fēicháng guì.',
            vi: 'Thực đơn hôm nay rất đắt.',
            isBest: false,
            isAcceptable: false,
            feedback: 'Câu này không liên quan đến cuộc trò chuyện của hai tài xế.'
          }
        ]
      }
    ],
    vocab: ['师傅', '顾客', '骂', '保安', '骑手', '外卖', '证据', '麻烦', '冷静', '感谢']
  };
}

function hskToCefr(hsk) {
  const map = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 5: 'C1', 6: 'C1+' };
  return map[hsk] || 'B1';
}

const OFF_TOPIC_DISTRACTORS = [
  { zh: '请问今天的天气是不是很冷？', py: 'Qǐngwèn jīntiān de tiānqì shì bù shì hěn lěng?', vi: 'Xin hỏi thời tiết hôm nay có lạnh lắm không?' },
  { zh: '我明天打算去图书馆看小说。', py: 'Wǒ míngtiān dǎsuàn qù túshūguǎn kàn xiǎoshuō.', vi: 'Ngày mai mình định đi thư viện đọc tiểu thuyết.' },
  { zh: '这只小猫的颜色真可爱啊。', py: 'Zhè zhī xiǎomāo de yánsè zhēn kěài a.', vi: 'Màu lông của chú mèo con này dễ thương quá.' },
  { zh: '我们下个月一起去爬山吧。', py: 'Wǒmen xià gè yuè yìqǐ qù páshān ba.', vi: 'Tháng sau tụi mình cùng nhau đi leo núi nhé.' },
  { zh: '请问电影院在几楼？', py: 'Qǐngwèn diànyǐngyuàn zài jǐ lóu?', vi: 'Xin hỏi rạp chiếu phim ở tầng mấy vậy?' }
];

function buildScenarioRecord(theme, arcIdx, varIdx, seq) {
  if (seq === 1) return buildFlagshipScenario0001(theme);

  const arcs = THEME_ARCS[theme.id];
  const arc = arcs[arcIdx];
  const v = SCENARIO_VARIATIONS[varIdx];
  const [arcZh, arcVi, arcEn, kwZh, kwPy, kwVi, settingVi, baseHsk] = arc;

  const hsk = Math.max(1, Math.min(6, baseHsk + v.hskOffset));
  const code = `T${String(theme.seq).padStart(2, '0')}-${String(arcIdx * 5 + varIdx + 1).padStart(2, '0')}`;
  const id = `scn_${String(seq).padStart(4, '0')}`;
  const imageUrl = theme.images[(arcIdx + varIdx) % theme.images.length];
  const offA = OFF_TOPIC_DISTRACTORS[(seq + 1) % OFF_TOPIC_DISTRACTORS.length];
  const offB = OFF_TOPIC_DISTRACTORS[(seq + 3) % OFF_TOPIC_DISTRACTORS.length];

  const titleZh = `${arcZh}（${v.tagZh}）`;
  const titleVi = `${arcVi} — ${v.tagVi}`;
  const titleEn = `${arcEn} (${v.tagEn})`;

  // Rotate A/B/C correct slot deterministically so best answer isn't always the same letter!
  const rotateChoices = (best, acceptable, wrong, shift) => {
    const trio = [best, acceptable, wrong];
    const ordered = [
      trio[(0 + shift) % 3],
      trio[(1 + shift) % 3],
      trio[(2 + shift) % 3]
    ];
    const keys = ['A', 'B', 'C'];
    return ordered.map((c, i) => ({ ...c, key: keys[i] }));
  };

  // Build exact 1-to-1 segmented token streams so Ruby Pinyin aligns cleanly above EVERY word in turn.zh!
  const varContextTokens = [
    [
      makeToken('早上', 'zǎoshang', 'buổi sáng', 1),
      makeToken('八点半', 'bā diǎn bàn', 'tám giờ rưỡi', 1),
      makeToken('，', '', ''),
      makeToken('时间', 'shíjiān', 'thời gian', 2),
      makeToken('非常', 'fēicháng', 'vô cùng', 2),
      makeToken('紧张', 'jǐnzhāng', 'gấp gáp / căng thẳng', 3)
    ],
    [
      makeToken('中午', 'zhōngwǔ', 'buổi trưa', 1),
      makeToken('十二点', 'shíèr diǎn', 'mười hai giờ', 1),
      makeToken('，', '', ''),
      makeToken('现场', 'xiànchǎng', 'hiện trường / tại chỗ', 4),
      makeToken('人', 'rén', 'người', 1),
      makeToken('特别多', 'tèbié duō', 'cực kỳ đông', 2)
    ],
    [
      makeToken('外面', 'wàimiàn', 'bên ngoài', 2),
      makeToken('突然', 'tūrán', 'đột nhiên', 3),
      makeToken('下起了', 'xià qǐ le', 'đổ xuống', 2),
      makeToken('大雨', 'dàyǔ', 'mưa to', 2),
      makeToken('，', '', ''),
      makeToken('情况', 'qíngkuàng', 'tình hình', 4),
      makeToken('有点', 'yǒudiǎn', 'hơi', 2),
      makeToken('棘手', 'jíshǒu', 'khó xử / nan giải', 5)
    ],
    [
      makeToken('周末', 'zhōumò', 'cuối tuần', 2),
      makeToken('和', 'hé', 'cùng với', 1),
      makeToken('家人', 'jiārén', 'người thân', 2),
      makeToken('一起', 'yìqǐ', 'cùng nhau', 2),
      makeToken('出门', 'chūmén', 'ra ngoài', 2),
      makeToken('，', '', ''),
      makeToken('想', 'xiǎng', 'muốn', 1),
      makeToken('处理得', 'chǔlǐ de', 'xử lý cho', 4),
      makeToken('妥当些', 'tuǒdang xiē', 'ổn thỏa chút', 5)
    ],
    [
      makeToken('晚上', 'wǎnshang', 'buổi tối', 1),
      makeToken('快', 'kuài', 'sắp', 2),
      makeToken('九点了', 'jiǔ diǎn le', 'chín giờ rồi', 1),
      makeToken('，', '', ''),
      makeToken('需要', 'xūyào', 'cần', 2),
      makeToken('尽快', 'jǐnkuài', 'nhanh chóng', 4),
      makeToken('想办法', 'xiǎng bànfǎ', 'tìm cách', 3),
      makeToken('解决')
    ]
  ][varIdx];

  const t1Tokens = [
    makeToken('你好', 'nǐhǎo', 'xin chào', 1),
    makeToken('！', '', ''),
    ...varContextTokens,
    makeToken('，', '', ''),
    makeToken('关于', 'guānyú', 'về việc', 3),
    makeToken('「', '', ''),
    makeToken(arcZh, kwPy, arcVi, hsk),
    makeToken('」', '', ''),
    makeToken('这件', 'zhè jiàn', 'chuyện này', 2),
    makeToken('问题'),
    makeToken('，', '', ''),
    makeToken('我', 'wǒ', 'tôi / mình', 1),
    makeToken('需要', 'xūyào', 'cần', 2),
    makeToken('立刻', 'lìkè', 'lập tức', 4),
    makeToken('解决'),
    makeToken('一下。', 'yíxià', 'một chút.', 2)
  ];

  const t2Tokens = [
    makeToken('我', 'wǒ', 'tôi', 1),
    makeToken('明白', 'míngbai', 'hiểu rõ', 2),
    makeToken('您的', 'nín de', 'của bạn / quý khách', 2),
    makeToken('担心', 'dānxīn', 'lo lắng', 3),
    makeToken('，', '', ''),
    makeToken('不过', 'búguò', 'nhưng mà', 3),
    makeToken('涉及', 'shèjí', 'liên quan đến', 5),
    makeToken('「', '', ''),
    makeToken(kwZh, kwPy, kwVi, hsk),
    makeToken('」', '', ''),
    makeToken('时', 'shí', 'khi', 2),
    makeToken('，', '', ''),
    makeToken('我们', 'wǒmen', 'chúng ta', 1),
    makeToken('得先', 'děi xiān', 'cần trước tiên', 3),
    makeToken('礼貌'),
    makeToken('确认'),
    makeToken('相关', 'xiāngguān', 'liên quan', 4),
    makeToken('证据'),
    makeToken('和', 'hé', 'và', 1),
    makeToken('规定。', 'guīdìng', 'quy định.', 4)
  ];

  const t3Tokens = [
    makeToken('确认'),
    makeToken('清楚', 'qīngchu', 'rõ ràng', 3),
    makeToken('了！', 'le', 'rồi!', 1),
    makeToken('针对', 'zhēnduì', 'đối với', 4),
    makeToken('「', '', ''),
    makeToken(arcZh, kwPy, arcVi, hsk),
    makeToken('」', '', ''),
    makeToken('，', '', ''),
    makeToken('我', 'wǒ', 'tôi', 1),
    makeToken('可以', 'kěyǐ', 'có thể', 1),
    makeToken('立刻', 'lìkè', 'ngay lập tức', 4),
    makeToken('给您', 'gěi nín', 'cho bạn', 2),
    makeToken('安排', 'ānpái', 'sắp xếp', 4),
    makeToken('最', 'zuì', 'nhất', 2),
    makeToken('妥善的', 'tuǒshàn de', 'ổn thỏa', 5),
    makeToken('解决'),
    makeToken('方案', 'fāngàn', 'phương án', 5),
    makeToken('，', '', ''),
    makeToken('您看', 'nín kàn', 'bạn thấy', 2),
    makeToken('方便吗？', 'fāngbiàn ma?', 'có tiện không?', 3)
  ];

  const t4Tokens = [
    makeToken('今天', 'jīntiān', 'hôm nay', 1),
    makeToken('多亏', 'duōkuī', 'may nhờ', 5),
    makeToken('保持', 'bǎochí', 'giữ vững', 4),
    makeToken('冷静'),
    makeToken('和', 'hé', 'và', 1),
    makeToken('礼貌'),
    makeToken('，', '', ''),
    makeToken('在', 'zài', 'trong', 1),
    makeToken('「', '', ''),
    makeToken(theme.nameZh, kwPy, theme.nameVi, hsk),
    makeToken('」', '', ''),
    makeToken('场景里', 'chǎngjǐng lǐ', 'tình huống này', 4),
    makeToken('顺利', 'shùnlì', 'thuận lợi', 4),
    makeToken('解决'),
    makeToken('了', 'le', 'được', 1),
    makeToken('问题'),
    makeToken('，', '', ''),
    makeToken('非常', 'fēicháng', 'vô cùng', 2),
    makeToken('感谢'),
    makeToken('！', '', '')
  ];

  const turns = [
    {
      step: 1,
      speaker: theme.speakerA,
      speakerRole: 'Người trong cuộc',
      zh: t1Tokens.map((t) => t.zh).join(''),
      pinyin: `Nǐhǎo! ${v.contextPy}, guānyú "${arcZh}" zhè jiàn wèntí, wǒ xūyào lìkè jiějué yíxià.`,
      vi: `Chào bạn! ${v.contextVi}, về tình huống "${arcVi}", mình cần xử lý ngay lập tức.`,
      en: `Hello! ${v.contextEn}, regarding "${arcEn}", I need to handle this right away.`,
      tokens: t1Tokens,
      choices: rotateChoices(
        {
          zh: `别着急，我们先冷静确认「${kwZh}」的细节，再一步步解决。`,
          pinyin: `Bié zháojí, wǒmen xiān lěngjìng quèrèn "${kwPy}" de xìjié, zài yíbùbù jiějué.`,
          vi: `Đừng vội nhé, chúng ta bình tĩnh xác nhận chi tiết về "${kwVi}" trước rồi giải quyết từng bước.`,
          isBest: true,
          isAcceptable: true,
          feedback: `🌟 Quá chuẩn! Giữ bình tĩnh và kiểm tra rõ thông tin "${kwVi}" giúp xử lý tình huống "${arcVi}" nhanh gọn nhất.`
        },
        {
          zh: `麻烦您把具体情况再说一遍，我马上帮您看看。`,
          pinyin: `Máfan nín bǎ jùtǐ qíngkuàng zài shuō yíbiàn, wǒ mǎshàng bāng nín kànkan.`,
          vi: `Phiền bạn kể lại cụ thể tình hình một lần nữa, mình xem giúp ngay nhé.`,
          isBest: false,
          isAcceptable: true,
          feedback: 'Cách hỏi lại rất lịch sự; nếu chủ động nhấn vào điểm mấu chốt cần xác nhận sẽ càng hiệu quả.'
        },
        {
          zh: offA.zh,
          pinyin: offA.py,
          vi: offA.vi,
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu trả lời này không liên quan đến tình huống đang cần xử lý.'
        },
        seq % 3
      )
    },
    {
      step: 2,
      speaker: theme.speakerB,
      speakerRole: theme.characterTagVi,
      zh: t2Tokens.map((t) => t.zh).join(''),
      pinyin: `Wǒ míngbai nín de dānxīn, búguò shèjí "${kwPy}" shí, wǒmen děi xiān lǐmào quèrèn xiāngguān zhèngjù hé guīdìng.`,
      vi: `Tôi hiểu nỗi lo của bạn, nhưng khi liên quan đến "${kwVi}", chúng ta cần lịch sự xác nhận bằng chứng và quy định trước.`,
      en: `I understand your concern, but regarding "${kwVi}", let us politely verify the details and rules first.`,
      tokens: t2Tokens,
      choices: rotateChoices(
        {
          zh: `好的，完全配合！这是我的记录，麻烦您帮忙核对一下。`,
          pinyin: `Hǎo de, wánquán pèihé! Zhè shì wǒ de jìlù, máfan nín bāngmáng héduì yíxià.`,
          vi: `Vâng, mình hoàn toàn phối hợp! Đây là thông tin của mình, phiền bạn đối chiếu giúp nhé.`,
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Phản hồi hợp tác, tôn trọng quy định và dùng "麻烦您" rất tự nhiên trong giao tiếp thực tế.'
        },
        {
          zh: `可以，请问大概要等几分钟才能处理好？`,
          pinyin: `Kěyǐ, qǐngwèn dàgài yào děng jǐ fēnzhōng cáinéng chǔlǐ hǎo?`,
          vi: `Được thôi, xin hỏi khoảng mấy phút nữa thì xử lý xong ạ?`,
          isBest: false,
          isAcceptable: true,
          feedback: 'Hỏi thời gian chờ hoàn toàn hợp lý, nhưng chủ động đưa thông tin xác nhận trước sẽ rút ngắn thời gian hơn.'
        },
        {
          zh: '这太麻烦了，我什么都不想配合！',
          pinyin: 'Zhè tài máfan le, wǒ shénme dōu bù xiǎng pèihé!',
          vi: 'Phiền phức quá, tôi chẳng muốn phối hợp gì hết!',
          isBest: false,
          isAcceptable: false,
          feedback: 'Thái độ gay gắt sẽ khiến tình huống trở nên bế tắc và khó giải quyết.'
        },
        (seq + 1) % 3
      )
    },
    {
      step: 3,
      speaker: theme.speakerB,
      speakerRole: theme.characterTagVi,
      zh: t3Tokens.map((t) => t.zh).join(''),
      pinyin: `Quèrèn qīngchu le! Zhēnduì "${arcZh}", wǒ kěyǐ lìkè gěi nín ānpái zuì tuǒshàn de jiějué fāngàn, nín kàn fāngbiàn ma?`,
      vi: `Đã xác nhận rõ ràng rồi! Với trường hợp "${arcVi}", tôi có thể sắp xếp ngay phương án giải quyết ổn thỏa nhất, bạn thấy tiện không?`,
      en: `Everything checks out! For "${arcEn}", I can arrange the best solution right now—does that work for you?`,
      tokens: t3Tokens,
      choices: rotateChoices(
        {
          zh: `太方便了！非常感谢您这么快就帮我解决了问题！`,
          pinyin: `Tài fāngbiàn le! Fēicháng gǎnxiè nín zhème kuài jiù bāng wǒ jiějué le wèntí!`,
          vi: `Quá tiện luôn ạ! Vô cùng cảm ơn bạn đã nhanh chóng giúp mình giải quyết vấn đề!`,
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Lời cảm ơn chân thành và tích cực tạo thiện cảm tuyệt đối trong đời sống hàng ngày.'
        },
        {
          zh: `好的，没问题，那就按这个方案办吧。`,
          pinyin: `Hǎo de, méiwèntí, nà jiù àn zhège fāngàn bàn ba.`,
          vi: `Được rồi, không vấn đề gì, cứ làm theo phương án này nhé.`,
          isBest: false,
          isAcceptable: true,
          feedback: 'Ngắn gọn, rõ ràng; thêm lời cảm ơn "非常感谢" sẽ càng lịch sự và ấm áp hơn.'
        },
        {
          zh: offB.zh,
          pinyin: offB.py,
          vi: offB.vi,
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu nói này không khớp với ngữ cảnh đang chốt phương án giải quyết.'
        },
        (seq + 2) % 3
      )
    },
    {
      step: 4,
      speaker: theme.speakerA,
      speakerRole: 'Người trong cuộc',
      zh: t4Tokens.map((t) => t.zh).join(''),
      pinyin: `Jīntiān duōkuī bǎochí lěngjìng hé lǐmào, zài "${theme.nameZh}" chǎngjǐng lǐ shùnlì jiějué le wèntí, fēicháng gǎnxiè!`,
      vi: `Hôm nay may nhờ giữ bình tĩnh và lịch sự, trong tình huống "${theme.nameVi}" đã giải quyết suôn sẻ vấn đề, vô cùng cảm ơn!`,
      en: `Staying calm and polite today helped resolve this "${theme.nameEn}" situation smoothly—thank you so much!`,
      tokens: t4Tokens,
      choices: rotateChoices(
        {
          zh: '不客气！下次遇到类似情况，欢迎随时再来练习和交流。',
          pinyin: 'Búkèqi! Xiàcì yùdào lèisì qíngkuàng, huānyíng suíshí zàilái liànxí hé jiāoliú.',
          vi: 'Không có chi! Lần sau gặp tình huống tương tự cứ tự tin áp dụng và luyện thêm nhé.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Kết thúc hoàn hảo! Bạn đã hoàn thành trọn vẹn tình huống này.'
        },
        {
          zh: '祝你今天一切顺利，回见！',
          pinyin: 'Zhù nǐ jīntiān yíqiè shùnlì, huíjiàn!',
          vi: 'Chúc bạn hôm nay mọi việc thuận lợi, hẹn gặp lại!',
          isBest: false,
          isAcceptable: true,
          feedback: 'Lời tạm biệt thân thiện và tự nhiên.'
        },
        {
          zh: '我忘记带游泳衣了。',
          pinyin: 'Wǒ wàngjì dài yóuyǒngyī le.',
          vi: 'Mình quên mang đồ bơi mất rồi.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu này lệch hoàn toàn khỏi cuộc hội thoại kết thúc.'
        },
        (seq + 1) % 3
      )
    }
  ];

  const vocabSet = new Set([kwZh, '冷静', '礼貌', '确认', '解决', '麻烦', '感谢', '问题']);
  return {
    id,
    seq,
    code,
    theme_id: theme.id,
    theme_label: theme.nameVi,
    hsk_level: hsk,
    cefr_level: hskToCefr(hsk),
    title_zh: titleZh,
    title_vi: titleVi,
    title_en: titleEn,
    setting_vi: `${settingVi} • ${v.tagVi}`,
    image_url: imageUrl,
    character_tag_zh: theme.characterTagZh,
    character_tag_pinyin: theme.characterTagPinyin,
    character_tag_vi: theme.characterTagVi,
    grammar_note: `Trọng tâm giao tiếp "${theme.nameVi}": kết hợp từ khóa "${kwZh}" (${kwPy} — ${kwVi}) với mẫu câu lịch sự "麻烦您…" và "先…再…" để xử lý tình huống tự nhiên.`,
    turns,
    vocab: Array.from(vocabSet)
  };
}

/**
 * Generates ALL 1,000 unique daily-life scenario records (20 themes × 50 unique scenarios).
 */
export function generateAll1000DailyScenarios() {
  const records = [];
  let seq = 1;
  for (const theme of DAILY_SCENARIO_THEMES) {
    for (let arcIdx = 0; arcIdx < 10; arcIdx += 1) {
      for (let varIdx = 0; varIdx < 5; varIdx += 1) {
        records.push(buildScenarioRecord(theme, arcIdx, varIdx, seq));
        seq += 1;
      }
    }
  }
  return records;
}

export function getScenarioThemeMeta(themeId) {
  return DAILY_SCENARIO_THEMES.find((t) => t.id === themeId) || null;
}
