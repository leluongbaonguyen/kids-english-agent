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

import { SCENARIO_LEXICON } from './scenarioLexiconDb.js';
import { SCENARIO_CONTENT_VERSION } from './scenarioScriptHelpers.js';
import { build20PagesForScenario, hydrateCompactPages } from './scenario20PageBuilder.js';

export { SCENARIO_LEXICON, SCENARIO_CONTENT_VERSION, hydrateCompactPages };

export const SCENARIO_PAGES_PER_STORY = 20;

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
    tagPy: 'qīngchén mángshí',
    tagVi: 'Buổi sáng vội vã',
    tagEn: 'Busy Morning Rush',
    contextZh: '早上八点半，时间非常紧张',
    contextPy: 'zǎoshang bā diǎn bàn, shíjiān fēicháng jǐnzhāng',
    contextVi: 'Tám giờ rưỡi sáng, thời gian đang rất gấp gáp',
    contextEn: 'At 8:30 AM when every minute counts',
    hskOffset: 0
  },
  {
    idx: 1,
    tagZh: '午休高峰',
    tagPy: 'wǔxiū gāofēng',
    tagVi: 'Giờ trưa đông người',
    tagEn: 'Midday Peak Crowd',
    contextZh: '中午十二点，现场人特别多',
    contextPy: 'zhōngwǔ shíèr diǎn, xiànchǎng rén tèbié duō',
    contextVi: 'Mười hai giờ trưa, xung quanh cực kỳ đông người',
    contextEn: 'At noon during the busiest crowd',
    hskOffset: 0
  },
  {
    idx: 2,
    tagZh: '雨天突发',
    tagPy: 'yǔtiān tūfā',
    tagVi: 'Trời mưa bất ngờ',
    tagEn: 'Sudden Rainy Twist',
    contextZh: '外面突然下起了大雨，情况有点棘手',
    contextPy: 'wàimiàn tūrán xià qǐ le dàyǔ, qíngkuàng yǒudiǎn jíshǒu',
    contextVi: 'Bên ngoài bất chợt đổ mưa to, tình huống hơi khó xử',
    contextEn: 'Sudden heavy rain makes the situation tricky',
    hskOffset: 1
  },
  {
    idx: 3,
    tagZh: '周末同行',
    tagPy: 'zhōumò tóngxíng',
    tagVi: 'Cuối tuần đi cùng người thân',
    tagEn: 'Weekend With Family',
    contextZh: '周末和家人一起出门，想处理得妥当些',
    contextPy: 'zhōumò hé jiārén yìqǐ chūmén, xiǎng chǔlǐ de tuǒdang xiē',
    contextVi: 'Cuối tuần đi cùng gia đình nên muốn xử lý thật khéo léo',
    contextEn: 'Out with family on the weekend wanting a smooth outcome',
    hskOffset: 0
  },
  {
    idx: 4,
    tagZh: '夜深救急',
    tagPy: 'yèshēn jiùjí',
    tagVi: 'Buổi tối cần xử lý gấp',
    tagEn: 'Late Evening Urgency',
    contextZh: '晚上快九点了，需要尽快想办法解决',
    contextPy: 'wǎnshang kuài jiǔ diǎn le, xūyào jǐnkuài xiǎng bànfǎ jiějué',
    contextVi: 'Gần chín giờ tối rồi, cần nhanh chóng tìm cách giải quyết',
    contextEn: 'Near 9 PM when a quick calm solution is needed',
    hskOffset: 1
  }
];

function hskToCefr(hsk) {
  const map = { 1: 'A1', 2: 'A2', 3: 'B1', 4: 'B2', 5: 'C1', 6: 'C1+' };
  return map[hsk] || 'B1';
}

function resolveCoordsBySeq(seq) {
  const idx = Math.max(0, Math.min(999, Number(seq) - 1));
  const themeIdx = Math.floor(idx / 50);
  const rem = idx % 50;
  const arcIdx = Math.floor(rem / 5);
  const varIdx = rem % 5;
  const theme = DAILY_SCENARIO_THEMES[themeIdx];
  const arc = THEME_ARCS[theme.id][arcIdx];
  const variation = SCENARIO_VARIATIONS[varIdx];
  return { theme, arcIdx, varIdx, arc, variation, seq: idx + 1 };
}

function buildScenarioHeader(theme, arcIdx, varIdx, seq) {
  const arc = THEME_ARCS[theme.id][arcIdx];
  const v = SCENARIO_VARIATIONS[varIdx];
  const [arcZh, arcVi, arcEn, kwZh, kwPy, kwVi, settingVi, baseHsk] = arc;
  const hsk = seq === 1 ? 4 : Math.max(1, Math.min(6, baseHsk + v.hskOffset));
  const code = `T${String(theme.seq).padStart(2, '0')}-${String(arcIdx * 5 + varIdx + 1).padStart(2, '0')}`;
  const id = `scn_${String(seq).padStart(4, '0')}`;

  if (seq === 1) {
    return {
      id,
      seq: 1,
      code,
      theme_id: theme.id,
      theme_label: theme.nameVi,
      hsk_level: 4,
      cefr_level: 'B1',
      title_zh: '顾客与骑手发生争执',
      title_vi: 'Khách hàng tranh cãi với tài xế giao hàng',
      title_en: 'Dispute Between Customer and Delivery Rider',
      setting_vi: 'Sảnh khu chung cư buổi tối — Bảo vệ không cho shipper lên lầu (20 trang thực tế)',
      image_url: theme.images[0],
      character_tag_zh: '新骑手',
      character_tag_pinyin: 'Xīn qí shǒu',
      character_tag_vi: 'tài xế mới',
      grammar_note: '20 cấu trúc giao tiếp thực chiến HSK 2–5: 千万别…, 把…说清楚, 越…越…, 一边…一边…, 既然…, 幸亏…不然…, 之所以…是因为…',
      page_count: SCENARIO_PAGES_PER_STORY,
      vocab: ['师傅', '顾客', '骂', '保安', '骑手', '外卖', '证据', '报备', '好评', '冷静', '理解', '感谢']
    };
  }

  return {
    id,
    seq,
    code,
    theme_id: theme.id,
    theme_label: theme.nameVi,
    hsk_level: hsk,
    cefr_level: hskToCefr(hsk),
    title_zh: `${arcZh}（${v.tagZh}）`,
    title_vi: `${arcVi} — ${v.tagVi}`,
    title_en: `${arcEn} (${v.tagEn})`,
    setting_vi: `${settingVi} • ${v.tagVi}`,
    image_url: theme.images[(arcIdx + varIdx) % theme.images.length],
    character_tag_zh: theme.characterTagZh,
    character_tag_pinyin: theme.characterTagPinyin,
    character_tag_vi: theme.characterTagVi,
    grammar_note: `20 trang thực tế chủ đề "${theme.nameVi}": trọng tâm từ khóa "${kwZh}" (${kwPy} — ${kwVi}) cùng 20 cấu trúc ngữ pháp HSK 1–5 xuyên suốt 4 Hồi.`,
    page_count: SCENARIO_PAGES_PER_STORY,
    vocab: Array.from(new Set([kwZh, '冷静', '礼貌', '确认', '核对', '解决', '麻烦', '沟通', '理解', '感谢']))
  };
}

/**
 * Generates ALL 1,000 lightweight scenario catalog headers (~15ms) for ultra-fast Cloudflare DO cold boot!
 */
export function generateAll1000ScenarioHeaders() {
  const rows = [];
  let seq = 1;
  for (const theme of DAILY_SCENARIO_THEMES) {
    for (let arcIdx = 0; arcIdx < 10; arcIdx += 1) {
      for (let varIdx = 0; varIdx < 5; varIdx += 1) {
        rows.push(buildScenarioHeader(theme, arcIdx, varIdx, seq));
        seq += 1;
      }
    }
  }
  return rows;
}

/**
 * Generates the compact 20-page screenplay for any scenario seq (1..1000) in <0.5ms.
 */
export function generateCompact20PagesBySeq(seq) {
  const { theme, arc, variation, seq: validSeq } = resolveCoordsBySeq(seq);
  const hsk = validSeq === 1 ? 4 : Math.max(1, Math.min(6, arc[7] + variation.hskOffset));
  return build20PagesForScenario({ theme, arc, variation, seq: validSeq, hsk });
}

/**
 * Generates ALL 1,000 complete daily-life scenarios with full 20 hydrated pages each (20,000 pages total).
 */
export function generateAll1000DailyScenarios({ hydrate = true } = {}) {
  const headers = generateAll1000ScenarioHeaders();
  return headers.map((hdr) => {
    const compact = generateCompact20PagesBySeq(hdr.seq);
    return {
      ...hdr,
      turns: hydrate ? hydrateCompactPages(compact) : compact
    };
  });
}

export function getScenarioThemeMeta(themeId) {
  return DAILY_SCENARIO_THEMES.find((t) => t.id === themeId) || null;
}
