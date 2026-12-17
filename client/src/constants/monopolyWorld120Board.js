/**
 * monopolyWorld120Board.js — Cờ Tỉ Phú Thế Giới 4 Hàng × 30 Ô = 120 Quốc Gia
 *
 * Cấu trúc 4 hàng × 30 ô/hàng = 120 ô hoàn chỉnh:
 * - Hàng 1 (Ô #000–#029): 🌏 Châu Á & Trung Đông
 * - Hàng 2 (Ô #030–#059): 🏰 Châu Âu Cổ Kính & Hiện Đại
 * - Hàng 3 (Ô #060–#089): 🗽 Châu Mỹ & Châu Đại Dương
 * - Hàng 4 (Ô #090–#119): 🦁 Châu Phi & Kỳ Quan Toàn Cầu
 *
 * Toàn bộ 120 ô đều mang dữ liệu Quốc gia thật: Cờ, Tên nước, Thủ đô, Châu lục,
 * Ngôn ngữ chính, Đặc điểm văn hóa/ẩm thực/kỳ quan, Song ngữ Anh–Trung–Pinyin.
 */

export const WORLD_120_ROWS_COUNT = 4;
export const WORLD_120_PER_ROW = 30;
export const WORLD_120_TOTAL = WORLD_120_ROWS_COUNT * WORLD_120_PER_ROW; // 120

export const MONOPOLY_WORLD_ROWS = [
  {
    index: 0,
    id: 'asia',
    code: 'H1',
    emoji: '🌏',
    name: 'Hàng 1 • Châu Á & Đông Nam Á',
    short: 'Châu Á (30 Ô)',
    grad: 'from-rose-400 via-amber-400 to-emerald-400',
    frameBorder: 'rgba(251,191,36,0.55)',
    startId: 0,
    endId: 29
  },
  {
    index: 1,
    id: 'europe',
    code: 'H2',
    emoji: '🏰',
    name: 'Hàng 2 • Châu Âu Huyền Thoại',
    short: 'Châu Âu (30 Ô)',
    grad: 'from-sky-400 via-indigo-400 to-purple-500',
    frameBorder: 'rgba(99,102,241,0.55)',
    startId: 30,
    endId: 59
  },
  {
    index: 2,
    id: 'americas',
    code: 'H3',
    emoji: '🗽',
    name: 'Hàng 3 • Châu Mỹ & Đại Dương',
    short: 'Mỹ–Úc (30 Ô)',
    grad: 'from-emerald-400 via-teal-400 to-cyan-500',
    frameBorder: 'rgba(20,184,166,0.55)',
    startId: 60,
    endId: 89
  },
  {
    index: 3,
    id: 'africa',
    code: 'H4',
    emoji: '🦁',
    name: 'Hàng 4 • Châu Phi & Địa Trung Hải',
    short: 'Phi–Trung Đông (30 Ô)',
    grad: 'from-orange-400 via-pink-500 to-fuchsia-500',
    frameBorder: 'rgba(236,72,153,0.55)',
    startId: 90,
    endId: 119
  }
];

// Each row has 30 distinct countries [c0..c29], cleanly paired into 10 property districts + 10 global events/stations
// Order per 30-tile row:
// 0: Row Gate (GO on H1), 1-2: Dist A (Prop), 3: Chance, 4: Obstacle, 5-6: Dist B (Prop), 7: Cultural Station (Island/Airport)
// 8-9: Dist C (Prop), 10: Chest, 11-12: Dist D (Prop), 13: Shrine (Scholar Reward), 14: Obstacle, 15: Global Jackpot / Summit
// 16-17: Dist E (Prop), 18: Chance, 19-20: Dist F (Prop), 21: Station (Bullet Train), 22: Obstacle, 23: Portal Hub
// 24-25: Dist G (Prop), 26: Chest, 27: Obstacle, 28-29: Dist H (High-Value Crown Landmarks)
const ROW_SLOT_BLUEPRINT = [
  { col: 0, slotType: 'corner_start' },
  { col: 1, slotType: 'prop', distSlot: 0, tierBoost: 0, mode: 'mcq' },
  { col: 2, slotType: 'prop', distSlot: 0, tierBoost: 0, mode: 'translate' },
  { col: 3, slotType: 'chance' },
  { col: 4, slotType: 'obstacle', mode: 'mcq' },
  { col: 5, slotType: 'prop', distSlot: 1, tierBoost: 1, mode: 'write_hanzi' },
  { col: 6, slotType: 'prop', distSlot: 1, tierBoost: 1, mode: 'image_guess' },
  { col: 7, slotType: 'shrine' },
  { col: 8, slotType: 'island' },
  { col: 9, slotType: 'prop', distSlot: 2, tierBoost: 2, mode: 'scramble' },
  { col: 10, slotType: 'prop', distSlot: 2, tierBoost: 2, mode: 'vi_to_build' },
  { col: 11, slotType: 'chest' },
  { col: 12, slotType: 'prop', distSlot: 3, tierBoost: 3, mode: 'mcq' },
  { col: 13, slotType: 'prop', distSlot: 3, tierBoost: 3, mode: 'write_hanzi' },
  { col: 14, slotType: 'obstacle', mode: 'scramble' },
  { col: 15, slotType: 'park' },
  { col: 16, slotType: 'prop', distSlot: 4, tierBoost: 4, mode: 'translate' },
  { col: 17, slotType: 'prop', distSlot: 4, tierBoost: 4, mode: 'image_guess' },
  { col: 18, slotType: 'chance' },
  { col: 19, slotType: 'prop', distSlot: 5, tierBoost: 5, mode: 'vi_to_build' },
  { col: 20, slotType: 'prop', distSlot: 5, tierBoost: 5, mode: 'write_hanzi' },
  { col: 21, slotType: 'station' },
  { col: 22, slotType: 'obstacle', mode: 'write_hanzi' },
  { col: 23, slotType: 'portal' },
  { col: 24, slotType: 'prop', distSlot: 6, tierBoost: 6, mode: 'mcq' },
  { col: 25, slotType: 'prop', distSlot: 6, tierBoost: 6, mode: 'translate' },
  { col: 26, slotType: 'chest' },
  { col: 27, slotType: 'obstacle', mode: 'vi_to_build' },
  { col: 28, slotType: 'prop', distSlot: 7, tierBoost: 7, mode: 'scramble' },
  { col: 29, slotType: 'prop', distSlot: 7, tierBoost: 7, mode: 'vi_to_build' }
];

function getPerimCoords9x8(col) {
  if (col <= 8) return { r: 0, c: col };
  if (col <= 14) return { r: col - 8, c: 8 };
  if (col <= 23) return { r: 7, c: 8 - (col - 15) };
  return { r: 6 - (col - 24), c: 0 };
}

/**
 * Exact 31×31 Closed Square Perimeter Coordinates (4 edges × 30 tiles = 120 unique cells):
 * - Top    (#000–#029): sqR = 0,  sqC = 0..29  (L -> R)
 * - Right  (#030–#059): sqR = 0..29, sqC = 30  (T -> B)
 * - Bottom (#060–#089): sqR = 30, sqC = 30..1  (R -> L)
 * - Left   (#090–#119): sqR = 30..1, sqC = 0   (B -> T)
 */
export function getSquarePerimCoords31x31(id) {
  if (id < 30) return { sqR: 0, sqC: id, sqEdge: 'top' };
  if (id < 60) return { sqR: id - 30, sqC: 30, sqEdge: 'right' };
  if (id < 90) return { sqR: 30, sqC: 30 - (id - 60), sqEdge: 'bottom' };
  return { sqR: 30 - (id - 90), sqC: 0, sqEdge: 'left' };
}

const DISTRICT_COLORS = [
  'from-rose-400 to-pink-500',
  'from-cyan-400 to-sky-500',
  'from-emerald-400 to-teal-500',
  'from-amber-400 to-orange-500',
  'from-purple-400 to-indigo-500',
  'from-orange-400 to-red-500',
  'from-blue-400 to-cyan-500',
  'from-yellow-300 to-amber-500'
];

// Compact 120 unique Nations/Territories [flag, country, short, capital, continent, language, en, zh, pinyin, specialty]
const RAW_120_COUNTRIES = [
  // === ROW 1 (0..29): ASIA & OCEANIA-ASIA ===
  ['🇻🇳', 'Việt Nam', 'Việt Nam', 'Hà Nội', 'Đông Nam Á', 'Tiếng Việt', 'Ha Long Bay', '下龙湾', 'Xiàlóngwān', 'Vịnh Hạ Long, Phở bò & Áo dài truyền thống rực rỡ'],
  ['🇯🇵', 'Nhật Bản', 'Nhật Bản', 'Tokyo', 'Đông Á', 'Tiếng Nhật', 'Mount Fuji', '富士山', 'Fùshìshān', 'Núi Phú Sĩ, Hoa anh đào & Tàu siêu tốc Shinkansen'],
  ['🇰🇷', 'Hàn Quốc', 'Hàn Quốc', 'Seoul', 'Đông Á', 'Tiếng Hàn', 'Gyeongbok Palace', '景福宫', 'Jǐngfúgōng', 'Cung điện Gyeongbok, Hanbok & Công nghệ bán dẫn'],
  ['🇨🇳', 'Trung Quốc', 'Trung Quốc', 'Bắc Kinh', 'Đông Á', 'Tiếng Trung', 'Great Wall', '万里长城', 'Wànlǐ Chángchéng', 'Vạn Lý Trường Thành, Gấu trúc khổng lồ & Tử Cấm Thành'],
  ['🇹🇭', 'Thái Lan', 'Thái Lan', 'Bangkok', 'Đông Nam Á', 'Tiếng Thái', 'Golden Temple', '金佛寺', 'Jīnfósì', 'Chùa Vàng, Chợ nổi & Ẩm thực đường phố Pad Thai'],
  ['🇸🇬', 'Singapore', 'Singapore', 'Singapore', 'Đông Nam Á', 'Anh / Hoa / Mã Lai', 'Marina Bay', '滨海湾', 'Bīnhǎiwān', 'Đảo quốc Sư tử xanh sạch & Gardens by the Bay'],
  ['🇲🇾', 'Malaysia', 'Malaysia', 'Kuala Lumpur', 'Đông Nam Á', 'Tiếng Mã Lai', 'Petronas Towers', '双子塔', 'Shuāngzǐtǎ', 'Tháp đôi Petronas & Giao thoa văn hóa đa sắc tộc'],
  ['🇮🇩', 'Indonesia', 'Indonesia', 'Jakarta', 'Đông Nam Á', 'Tiếng Indonesia', 'Bali Island', '巴厘岛', 'Bālídǎo', 'Đất nước vạn đảo, Đảo Bali & Đền cổ Borobudur'],
  ['🇵🇭', 'Philippines', 'Philippines', 'Manila', 'Đông Nam Á', 'Tagalog / Anh', 'Boracay Beach', '长滩岛', 'Chángtāndǎo', 'Hơn 7,000 hòn đảo ngọc & Vịnh san hô El Nido'],
  ['🇮🇳', 'Ấn Độ', 'Ấn Độ', 'New Delhi', 'Nam Á', 'Hindi / Anh', 'Taj Mahal', '泰姬陵', 'Tàijīlíng', 'Kỳ quan đá cẩm thạch Taj Mahal & Cái nôi Yoga'],
  ['🇳🇵', 'Nepal', 'Nepal', 'Kathmandu', 'Nam Á', 'Tiếng Nepal', 'Mount Everest', '珠穆朗玛峰', 'Zhūmùlǎngmǎfēng', 'Nóc nhà thế giới Everest & Dãy Himalaya hùng vĩ'],
  ['🇱🇦', 'Lào', 'Lào', 'Viêng Chăn', 'Đông Nam Á', 'Tiếng Lào', 'Luang Prabang', '琅勃拉邦', 'Lángbólābāng', 'Đất nước Triệu Voi, Thạt Luổng & Lễ hội té nước'],
  ['🇰🇭', 'Campuchia', 'Campuchia', 'Phnom Penh', 'Đông Nam Á', 'Tiếng Khmer', 'Angkor Wat', '吴哥窟', 'Wúgēkū', 'Quần thể đền cổ Angkor Wat & Biển hồ Tonlé Sap'],
  ['🇧🇳', 'Brunei', 'Brunei', 'Bandar Seri Begawan', 'Đông Nam Á', 'Tiếng Mã Lai', 'Water Village', '水上村落', 'Shuǐshàng Cūnluò', 'Thánh đường Omar Ali & Làng nổi cổ kính trên sông'],
  ['🇲🇲', 'Myanmar', 'Myanmar', 'Naypyidaw', 'Đông Nam Á', 'Tiếng Miến Điện', 'Bagan Temples', '蒲甘佛塔', 'Púgān Fótǎ', 'Thung lũng hàng nghìn ngôi chùa Bagan & Chùa Shwedagon'],
  ['🇹🇼', 'Đài Loan', 'Đài Loan', 'Đài Bắc', 'Đông Á', 'Tiếng Hoa Phồn thể', 'Taipei 101', '台北101', 'Táiběi 101', 'Tháp Taipei 101, Trà sữa trân châu & Chợ đêm Sĩ Lâm'],
  ['🇭🇰', 'Hồng Kông', 'Hồng Kông', 'Hồng Kông', 'Đông Á', 'Quảng Đông / Anh', 'Victoria Peak', '太平山顶', 'Tàipíng Shāndǐng', 'Cảng Victoria rực rỡ, Xe điện 2 tầng & Dimsum trứ danh'],
  ['🇲🇳', 'Mông Cổ', 'Mông Cổ', 'Ulaanbaatar', 'Đông Á', 'Tiếng Mông Cổ', 'Vast Steppe', '辽阔草原', 'Liáokuò Cǎoyuán', 'Thảo nguyên bao la, Lều Ger & Văn hóa cưỡi ngựa'],
  ['🇰🇿', 'Kazakhstan', 'Kazakhstan', 'Astana', 'Trung Á', 'Kazakh / Nga', 'Big Almaty Lake', '阿拉木图湖', 'Ālāmùtú Hú', 'Quốc gia Trung Á giàu tài nguyên & Sân bay vũ trụ Baikonur'],
  ['🇺🇿', 'Uzbekistan', 'Uzbekistan', 'Tashkent', 'Trung Á', 'Tiếng Uzbek', 'Silk Road Hub', '丝绸之路', 'Sīchóu Zhīlù', 'Thành cổ Samarkand rực màu ngọc lam trên Con đường Tơ lụa'],
  ['🇱🇰', 'Sri Lanka', 'Sri Lanka', 'Sri Jayawardenepura', 'Nam Á', 'Sinhala / Tamil', 'Ceylon Tea', '锡兰红茶', 'Xīlán Hóngchá', 'Hòn ngọc Ấn Độ Dương, Trà đen Ceylon & Pháo đài đá Sigiriya'],
  ['🇲🇻', 'Maldives', 'Maldives', 'Malé', 'Nam Á', 'Dhivehi', 'Coral Atoll', '珊瑚礁岛', 'Shānhújiāo Dǎo', 'Thiên đường nghỉ dưỡng hơn 1,000 đảo san hô xanh ngọc'],
  ['🇧🇹', 'Bhutan', 'Bhutan', 'Thimphu', 'Nam Á', 'Dzongkha', 'Tiger Nest', '虎穴寺', 'Hǔxuésì', 'Vương quốc Hạnh phúc (GNH) & Tu viện treo Tiger’s Nest'],
  ['🇦🇪', 'UAE', 'UAE', 'Abu Dhabi', 'Tây Á', 'Tiếng Ả Rập', 'Burj Khalifa', '哈利法塔', 'Hālìfǎtǎ', 'Tòa tháp cao nhất thế giới Burj Khalifa & Đảo Cọ Dubai'],
  ['🇶🇦', 'Qatar', 'Qatar', 'Doha', 'Tây Á', 'Tiếng Ả Rập', 'Pearl Island', '珍珠岛', 'Zhēnzhūdǎo', 'Bảo tàng Nghệ thuật Hồi giáo & Thành phố tương lai Lusail'],
  ['🇸🇦', 'Ả Rập Xê Út', 'Ả Rập', 'Riyadh', 'Tây Á', 'Tiếng Ả Rập', 'AlUla Oasis', '埃尔奥拉', 'Āi’ěr Àolā', 'Kỳ quan đá cổ AlUla & Trung tâm năng lượng Trung Đông'],
  ['🇴🇲', 'Oman', 'Oman', 'Muscat', 'Tây Á', 'Tiếng Ả Rập', 'Desert Oasis', '沙漠绿洲', 'Shāmò Lǜzhōu', 'Ốc đảo Wadi Shab & Pháo đài sa mạc cổ kính'],
  ['🇯🇴', 'Jordan', 'Jordan', 'Amman', 'Tây Á', 'Tiếng Ả Rập', 'Petra Rose City', '佩特拉古城', 'Pèitèlā Gǔchéng', 'Thành phố hoa hồng tạc trong đá Petra & Biển Chết'],
  ['🇮🇱', 'Israel', 'Israel', 'Jerusalem', 'Tây Á', 'Hebrew / Ả Rập', 'Startup Nation', '创新之国', 'Chuàngxīn Zhīguó', 'Quốc gia khởi nghiệp công nghệ cao & Di sản cổ kính'],
  ['🇹🇷', 'Thổ Nhĩ Kỳ', 'Thổ Nhĩ Kỳ', 'Ankara', 'Á – Âu', 'Tiếng Thổ', 'Cappadocia', '卡帕多奇亚', 'Kǎpàduōqíyà', 'Khinh khí cầu Cappadocia & Cầu Bosphorus nối 2 châu lục'],

  // === ROW 2 (30..59): EUROPE ===
  ['🇬🇧', 'Vương Quốc Anh', 'Anh Quốc', 'London', 'Tây Âu', 'Tiếng Anh', 'Big Ben Clock', '大本钟', 'Dàběnzhōng', 'Tháp Big Ben, Xe buýt 2 tầng đỏ & Đại học Oxford'],
  ['🇫🇷', 'Pháp', 'Pháp', 'Paris', 'Tây Âu', 'Tiếng Pháp', 'Eiffel Tower', '埃菲尔铁塔', 'Āifēi’ěr Tiětǎ', 'Tháp Eiffel, Bảo tàng Louvre & Kinh đô thời trang – ẩm thực'],
  ['🇩🇪', 'Đức', 'Đức', 'Berlin', 'Trung Âu', 'Tiếng Đức', 'Brandenburg Gate', '勃兰登堡门', 'Bólándēngbǎo Mén', 'Lâu đài Neuschwanstein, Cao tốc Autobahn & Kỹ thuật chính xác'],
  ['🇮🇹', 'Ý', 'Italy', 'Rome', 'Nam Âu', 'Tiếng Ý', 'Colosseum', '古罗马斗兽场', 'Gǔ Luómǎ Dòushòuchǎng', 'Đấu trường La Mã, Kênh đào Venice & Ẩm thực Pizza – Pasta'],
  ['🇪🇸', 'Tây Ban Nha', 'Tây Ban Nha', 'Madrid', 'Nam Âu', 'Tiếng Tây Ban Nha', 'Sagrada Familia', '圣家族大教堂', 'Shèng Jiāzú Dàjiàotáng', 'Kiến trúc Gaudi Barcelona, Vũ điệu Flamenco & Bóng đá La Liga'],
  ['🇵🇹', 'Bồ Đào Nha', 'Bồ Đào Nha', 'Lisbon', 'Nam Âu', 'Tiếng Bồ Đào Nha', 'Yellow Tram', '金色有轨电车', 'Jīnsè Diànchē', 'Tàu điện vàng Lisbon, Gạch gốm Azulejo & Bánh trứng Pastel'],
  ['🇨🇭', 'Thụy Sĩ', 'Thụy Sĩ', 'Bern', 'Trung Âu', 'Đức / Pháp / Ý', 'Matterhorn Peak', '马特洪峰', 'Mǎtèhóngfēng', 'Dãy núi Alps tuyết phủ, Đồng hồ tinh xảo & Sô-cô-la sữa'],
  ['🇳🇱', 'Hà Lan', 'Hà Lan', 'Amsterdam', 'Tây Âu', 'Tiếng Hà Lan', 'Tulip Windmill', '郁金香风车', 'Yùjīnxiāng Fēngchē', 'Cối xay gió, Cánh đồng hoa Tulip & Kênh đào xe đạp'],
  ['🇧🇪', 'Bỉ', 'Bỉ', 'Brussels', 'Tây Âu', 'Pháp / Hà Lan', 'Grand Place', '布鲁塞尔广场', 'Bùlǔsài’ěr Guǎngchǎng', 'Thủ phủ Liên minh Châu Âu, Bánh Waffle & Sô-cô-la Bỉ'],
  ['🇦🇹', 'Áo', 'Áo', 'Vienna', 'Trung Âu', 'Tiếng Đức', 'Music Capital', '音乐之都维也纳', 'Yīnyuè Zhīdū', 'Thủ đô âm nhạc cổ điển Mozart–Beethoven & Rừng Vienna'],
  ['🇸🇪', 'Thụy Điển', 'Thụy Điển', 'Stockholm', 'Bắc Âu', 'Tiếng Thụy Điển', 'Nobel Museum', '诺贝尔博物馆', 'Nuòbèi’ěr Bówùguǎn', 'Quê hương giải thưởng Nobel & Thành phố 14 hòn đảo'],
  ['🇳🇴', 'Na Uy', 'Na Uy', 'Oslo', 'Bắc Âu', 'Tiếng Na Uy', 'Northern Lights', '北欧极光', 'Běi’ōu Jíguāng', 'Vịnh hẹp Fjord kỳ vĩ, Cá hồi Bắc Cực & Đêm trắng Bắc Âu'],
  ['🇩🇰', 'Đan Mạch', 'Đan Mạch', 'Copenhagen', 'Bắc Âu', 'Tiếng Đan Mạch', 'Colorful Harbor', '新港彩屋', 'Xīngǎng Cǎiwū', 'Quê hương truyện cổ tích Andersen & Xếp hình LEGO'],
  ['🇫🇮', 'Phần Lan', 'Phần Lan', 'Helsinki', 'Bắc Âu', 'Phần Lan / Thụy Điển', 'Santa Village', '圣诞老人村', 'Shèngdàn Lǎorén Cūn', 'Quốc gia hạnh phúc, Làng ông già Noel Lapland & Giáo dục số 1'],
  ['🇮🇸', 'Iceland', 'Iceland', 'Reykjavik', 'Bắc Âu', 'Tiếng Iceland', 'Blue Lagoon', '蓝湖温泉', 'Lánhú Wēnquán', 'Vùng đất Băng và Lửa: Suối nước nóng, Thác băng & Cực quang'],
  ['🇮🇪', 'Ireland', 'Ireland', 'Dublin', 'Tây Âu', 'Anh / Ireland', 'Emerald Isle', '翡翠绿岛', 'Fěicuì Lǜdǎo', 'Đảo Ngọc Lục Bảo xanh mướt & Vách đá Moher hùng vĩ'],
  ['🇬🇷', 'Hy Lạp', 'Hy Lạp', 'Athens', 'Nam Âu', 'Tiếng Hy Lạp', 'Acropolis Hill', '雅典卫城', 'Yǎdiǎn Wèichéng', 'Đền Parthenon, Cái nôi Thế vận hội Olympic & Đảo Santorini'],
  ['🇵🇱', 'Ba Lan', 'Ba Lan', 'Warsaw', 'Trung Âu', 'Tiếng Ba Lan', 'Royal Castle', '皇家城堡', 'Huángjiā Chéngbǎo', 'Phố cổ Krakow, Nhạc sĩ Chopin & Mỏ muối ngầm Wieliczka'],
  ['🇨🇿', 'Séc', 'Séc', 'Praha', 'Trung Âu', 'Tiếng Séc', 'Charles Bridge', '查理大桥', 'Chálǐ Dàqiáo', 'Thành phố trăm tháp Praha & Đồng hồ thiên văn cổ 600 tuổi'],
  ['🇭🇺', 'Hungary', 'Hungary', 'Budapest', 'Trung Âu', 'Tiếng Hungary', 'Danube River', '多瑙河明珠', 'Duōnǎohé Míngzhū', 'Hòn ngọc sông Danube, Tòa Quốc hội rực sáng & Khối Rubik'],
  ['🇭🇷', 'Croatia', 'Croatia', 'Zagreb', 'Nam Âu', 'Tiếng Croatia', 'Plitvice Lakes', '十六湖公园', 'Shíliùhú Gōngyuán', 'Vườn quốc gia hồ thác xanh ngọc & Phố cổ ven biển Dubrovnik'],
  ['🇷🇴', 'Romania', 'Romania', 'Bucharest', 'Đông Âu', 'Tiếng Romania', 'Carpathian Castle', '喀尔巴阡城堡', 'Kā’ěrbāqiān Chéngbǎo', 'Cung điện lâu đài Transylvania & Dãy núi Carpathian'],
  ['🇧🇬', 'Bulgaria', 'Bulgaria', 'Sofia', 'Đông Nam Âu', 'Tiếng Bulgaria', 'Rose Valley', '玫瑰谷', 'Méiguīgǔ', 'Thung lũng Hoa Hồng nổi tiếng thế giới & Bảng chữ cái Kirin'],
  ['🇲🇹', 'Malta', 'Malta', 'Valletta', 'Nam Âu', 'Maltese / Anh', 'Valletta Harbor', '瓦莱塔港', 'Wǎláitǎ Gǎng', 'Đảo pháo đài Địa Trung Hải rực nắng & Nước biển lam ngọc'],
  ['🇨🇾', 'Síp', 'Đảo Síp', 'Nicosia', 'Đông Địa Trung Hải', 'Hy Lạp / Thổ', 'Aphrodite Coast', '爱神海岸', 'Àishén Hǎi’àn', 'Hòn đảo nắng ấm quanh năm & Bờ biển Địa Trung Hải'],
  ['🇱🇺', 'Luxembourg', 'Luxembourg', 'Luxembourg', 'Tây Âu', 'Pháp / Đức', 'Grand Duchy', '大公国堡垒', 'Dàgōngguó Bǎolěi', 'Đại công quốc giao thông miễn phí toàn quốc & Pháo đài cổ'],
  ['🇲🇨', 'Monaco', 'Monaco', 'Monaco', 'Tây Âu', 'Tiếng Pháp', 'F1 Grand Prix', '摩纳哥赛道', 'Mónàgē Sàidào', 'Đường đua Công thức 1 bên bến du thuyền & Sườn đồi Địa Trung Hải'],
  ['🇪🇪', 'Estonia', 'Estonia', 'Tallinn', 'Bắc Âu', 'Tiếng Estonia', 'Digital Republic', '数字爱沙尼亚', 'Shùzì Àishāníyà', 'Quốc gia chính phủ số hàng đầu & Phố cổ Tallinn cổ tích'],
  ['🇱🇻', 'Latvia', 'Latvia', 'Riga', 'Bắc Âu', 'Tiếng Latvia', 'Art Nouveau City', '里加古城', 'Lǐjiā Gǔchéng', 'Kiến trúc Tân nghệ thuật Riga & Bờ biển thông Baltic'],
  ['🇱🇹', 'Lithuania', 'Lithuania', 'Vilnius', 'Bắc Âu', 'Tiếng Lithuania', 'Trakai Castle', '特拉凯城堡', 'Tèlākǎi Chéngbǎo', 'Lâu đài đảo gạch đỏ Trakai giữa hồ nước mùa thu'],

  // === ROW 3 (60..89): AMERICAS & OCEANIA ===
  ['🇺🇸', 'Hoa Kỳ', 'Mỹ', 'Washington, D.C.', 'Bắc Mỹ', 'Tiếng Anh', 'Statue of Liberty', '自由女神像', 'Zìyóu Nǚshénxiàng', 'Tượng Nữ thần Tự do, Thung lũng Silicon & NASA Vũ trụ'],
  ['🇨🇦', 'Canada', 'Canada', 'Ottawa', 'Bắc Mỹ', 'Anh / Pháp', 'Niagara Falls', '尼亚加拉瀑布', 'Níyàjiālā Pùbù', 'Thác Niagara, Lá phong đỏ rực & Dãy núi tuyết Banff'],
  ['🇲🇽', 'Mexico', 'Mexico', 'Mexico City', 'Bắc Mỹ', 'Tiếng Tây Ban Nha', 'Chichen Itza', '奇琴伊察', 'Qíqín Yīchá', 'Kim tự tháp Maya Chichen Itza, Tacos & Lễ hội sắc màu'],
  ['🇧🇷', 'Brazil', 'Brazil', 'Brasília', 'Nam Mỹ', 'Tiếng Bồ Đào Nha', 'Amazon Forest', '亚马孙雨林', 'Yàmǎsūn Yǔlín', 'Lá phổi xanh Amazon, Thác Iguazu & Lễ hội Carnival Samba'],
  ['🇦🇷', 'Argentina', 'Argentina', 'Buenos Aires', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Patagonia Glacier', '巴塔哥尼亚冰川', 'Bātǎgēníyà Bīngchuān', 'Sông băng Perito Moreno, Điệu nhảy Tango & Bóng đá đỉnh cao'],
  ['🇨🇱', 'Chile', 'Chile', 'Santiago', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Andes Mountains', '安第斯山脉', 'Āndìsī Shānmài', 'Đất nước dải ruy băng, Vườn quốc gia Torres del Paine & Tượng Đảo Phục Sinh'],
  ['🇵🇪', 'Peru', 'Peru', 'Lima', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Machu Picchu', '马丘比丘', 'Mǎqiū Bǐqiū', 'Thành cổ trên mây Machu Picchu của nền văn minh Inca'],
  ['🇨🇴', 'Colombia', 'Colombia', 'Bogotá', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Coffee Valley', '咖啡三角区', 'Kāfēi Sānjiǎoqū', 'Thung lũng Cà phê xanh ngút ngàn & Thành phố sắc màu Cartagena'],
  ['🇪🇨', 'Ecuador', 'Ecuador', 'Quito', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Galapagos Islands', '加拉帕戈斯', 'Jiālā Pàgēsī', 'Quần đảo Rùa khổng lồ Galapagos & Đường Xích Đạo'],
  ['🇺🇾', 'Uruguay', 'Uruguay', 'Montevideo', 'Nam Mỹ', 'Tiếng Tây Ban Nha', 'Atlantic Coast', '大西洋海岸', 'Dàxīyáng Hǎi’àn', 'Bờ biển thanh bình Punta del Este & Năng lượng tái tạo 98%'],
  ['🇧🇴', 'Bolivia', 'Bolivia', 'Sucre / La Paz', 'Nam Mỹ', 'Tây Ban Nha', 'Salt Mirror Flat', '乌尤尼盐沼', 'Wūyóuní Yánzhǎo', 'Cánh đồng muối soi gương bầu trời Salar de Uyuni huyền ảo'],
  ['🇵🇾', 'Paraguay', 'Paraguay', 'Asunción', 'Nam Mỹ', 'Tây Ban Nha / Guarani', 'Itaipu Dam', '伊泰普水电站', 'Yītàipǔ Shuǐdiànzhàn', 'Thủ công ren dệt Ñandutí & Đập thủy điện khổng lồ Itaipú'],
  ['🇨🇷', 'Costa Rica', 'Costa Rica', 'San José', 'Trung Mỹ', 'Tiếng Tây Ban Nha', 'Cloud Rainforest', '云雾森林', 'Yúnwù Sēnlín', 'Thiên đường sinh thái bảo tồn hơn 25% rừng tự nhiên'],
  ['🇵🇦', 'Panama', 'Panama', 'Panama City', 'Trung Mỹ', 'Tiếng Tây Ban Nha', 'Panama Canal', '巴拿马运河', 'Bānámǎ Yùnhé', 'Kênh đào Panama nối liền Đại Tây Dương & Thái Bình Dương'],
  ['🇨🇺', 'Cuba', 'Cuba', 'Havana', 'Caribe', 'Tiếng Tây Ban Nha', 'Classic Vintage Car', '哈瓦那老爷车', 'Hāwǎnà Lǎoyéchē', 'Phố cổ Havana sắc màu, Xe cổ thập niên 50 & Nhạc Salsa'],
  ['🇯🇲', 'Jamaica', 'Jamaica', 'Kingston', 'Caribe', 'Tiếng Anh', 'Blue Mountain', '牙买加蓝山', 'Yámǎijiā Lánshān', 'Cà phê Blue Mountain thượng hạng & Nhịp điệu Reggae'],
  ['🇩🇴', 'CH Dominica', 'Dominica', 'Santo Domingo', 'Caribe', 'Tiếng Tây Ban Nha', 'Turquoise Bay', '加勒比海湾', 'Jiālèbǐ Hǎiwān', 'Vịnh biển ngọc bích Caribe & Phố cổ châu Mỹ đầu tiên'],
  ['🇧🇸', 'Bahamas', 'Bahamas', 'Nassau', 'Caribe', 'Tiếng Anh', 'Pink Sand Beach', '粉色沙滩', 'Fěnsè Shātān', 'Bãi cát hồng Harbour Island & 700 hòn đảo nước trong vắt'],
  ['🇧🇧', 'Barbados', 'Barbados', 'Bridgetown', 'Caribe', 'Tiếng Anh', 'Coral Reef Coast', '珊瑚海岸', 'Shānhú Hǎi’àn', 'Bờ biển san hô Caribbean & Vịnh rùa biển xanh'],
  ['🇹🇹', 'Trinidad & Tobago', 'Trinidad', 'Port of Spain', 'Caribe', 'Tiếng Anh', 'Steelpan Music', '钢鼓音乐', 'Gānggǔ Yīnyuè', 'Quê hương nhạc cụ Steelpan & Chim thiên đường nhiệt đới'],
  ['🇦🇺', 'Úc', 'Australia', 'Canberra', 'Châu Đại Dương', 'Tiếng Anh', 'Sydney Opera', '悉尼歌剧院', 'Xīní Gējùyuàn', 'Nhà hát Sò Sydney, Chuột túi Kangaroo & Rạn san hô Great Barrier'],
  ['🇳🇿', 'New Zealand', 'New Zealand', 'Wellington', 'Châu Đại Dương', 'Anh / Māori', 'Milford Sound', '米尔福德峡湾', 'Mǐ’ěrfúdé Xiáwān', 'Xứ sở chim Kiwi, Vịnh Milford Sound & Núi non trong Chúa Nhẫn'],
  ['🇫🇯', 'Fiji', 'Fiji', 'Suva', 'Châu Đại Dương', 'Anh / Fiji', 'Island Smile', '斐济海岛', 'Fěijì Hǎidǎo', '333 hòn đảo thân thiện nhất Nam Thái Bình Dương'],
  ['🇼🇸', 'Samoa', 'Samoa', 'Apia', 'Châu Đại Dương', 'Samoa / Anh', 'Ocean Trench', '海洋苏阿沟', 'Sū’ā Hǎigōu', 'Hồ bơi tự nhiên To Sua trong rừng dừa nhiệt đới'],
  ['🇻🇺', 'Vanuatu', 'Vanuatu', 'Port Vila', 'Châu Đại Dương', 'Bislama / Anh / Pháp', 'Volcano Horizon', '活火山奇观', 'Huóhuǒshān Qíguān', 'Quần đảo núi lửa hùng vĩ & Văn hóa biển cổ xưa'],
  ['🇵🇬', 'Papua New Guinea', 'Papua NG', 'Port Moresby', 'Châu Đại Dương', 'Anh / Tok Pisin', 'Bird of Paradise', '天堂鸟之乡', 'Tiāntángniǎo Zhīxiāng', 'Hơn 800 ngôn ngữ bản địa & Loài chim Thiên Đường rực rỡ'],
  ['🇹🇴', 'Tonga', 'Tonga', 'Nukuʻalofa', 'Châu Đại Dương', 'Tonga / Anh', 'Whale Lagoon', '鲸鱼泻湖', 'Jīngyú Xièhú', 'Vùng biển cá voi lưng gù di cư & Bãi đá San hô cổ'],
  ['🇵🇼', 'Palau', 'Palau', 'Ngerulmud', 'Châu Đại Dương', 'Palau / Anh', 'Rock Islands', '洛克群岛', 'Luòkè Qúndǎo', 'Hồ sứa không nọc độc & Đảo đá vôi xanh ngọc'],
  ['🇬🇹', 'Guatemala', 'Guatemala', 'Guatemala City', 'Trung Mỹ', 'Tây Ban Nha / Maya', 'Tikal Pyramid', '蒂卡尔金字塔', 'Dìkǎ’ěr Jīnzìtǎ', 'Thành phố cổ Maya giữa rừng rậm Tikal & Hồ núi lửa Atitlán'],
  ['🇭🇳', 'Honduras', 'Honduras', 'Tegucigalpa', 'Trung Mỹ', 'Tiếng Tây Ban Nha', 'Copan Ruins', '科潘玛雅遗址', 'Kēpān Yízhǐ', 'Di tích điêu khắc đá Maya Copán & Rạn san hô Roatán'],

  // === ROW 4 (90..119): AFRICA & MEDITERRANEAN ===
  ['🇪🇬', 'Ai Cập', 'Ai Cập', 'Cairo', 'Bắc Phi', 'Tiếng Ả Rập', 'Great Pyramids', '埃及金字塔', 'Āijí Jīnzìtǎ', 'Kim tự tháp Giza, Tượng Nhân Sư & Sông Nile huyền thoại'],
  ['🇲🇦', 'Maroc', 'Maroc', 'Rabat', 'Bắc Phi', 'Ả Rập / Berber', 'Blue Pearl City', '蓝色小镇舍夫沙万', 'Lánsè Xiǎozhèn', 'Thành phố xanh Chefchaouen, Chợ Marrakech & Sa mạc Sahara'],
  ['🇿🇦', 'Nam Phi', 'Nam Phi', 'Pretoria / Cape Town', 'Nam Phi', 'Anh / Zulu / Xhosa', 'Table Mountain', '桌山奇景', 'Zhuōshān Qíjǐng', 'Núi Bàn Cape Town, Mũi Hảo Vọng & Công viên Safari Kruger'],
  ['🇰🇪', 'Kenya', 'Kenya', 'Nairobi', 'Đông Phi', 'Swahili / Anh', 'Safari Savanna', '肯尼亚大草原', 'Kěnníyà Dàcǎoyuán', 'Cuộc đại di cư động vật hoang dã Maasai Mara'],
  ['🇹🇿', 'Tanzania', 'Tanzania', 'Dodoma', 'Đông Phi', 'Swahili / Anh', 'Kilimanjaro Peak', '乞力马扎罗山', 'Qǐlìmǎzhāluó Shān', 'Đỉnh núi cao nhất châu Phi Kilimanjaro & Đảo Zanzibar'],
  ['🇪🇹', 'Ethiopia', 'Ethiopia', 'Addis Ababa', 'Đông Phi', 'Tiếng Amharic', 'Coffee Birthplace', '咖啡发源地', 'Kāfēi Fāyuándì', 'Cái nôi hạt cà phê Arabica & Nhà thờ đá cổ Lalibela'],
  ['🇳🇬', 'Nigeria', 'Nigeria', 'Abuja', 'Tây Phi', 'Tiếng Anh', 'Lagos Tech Hub', '拉各斯科技', 'Lāgèsī Kējì', 'Quốc gia đông dân nhất châu Phi & Nền điện ảnh Nollywood'],
  ['🇬🇭', 'Ghana', 'Ghana', 'Accra', 'Tây Phi', 'Tiếng Anh', 'Kente Weaving', '肯特织锦', 'Kěntè Zhījǐn', 'Vải dệt Kente rực rỡ sắc màu & Thung lũng Ca cao trứ danh'],
  ['🇹🇳', 'Tunisia', 'Tunisia', 'Tunis', 'Bắc Phi', 'Tiếng Ả Rập', 'Carthage Ruins', '迦太基古城', 'Jiātàijī Gǔchéng', 'Di tích thành Carthage cổ đại bên bờ Địa Trung Hải'],
  ['🇩🇿', 'Algeria', 'Algeria', 'Algiers', 'Bắc Phi', 'Ả Rập / Berber', 'Casbah White City', '白色海岸线', 'Báisè Hǎi’ànxiàn', 'Quốc gia rộng nhất châu Phi & Thành phố trắng Algiers'],
  ['🇲🇬', 'Madagascar', 'Madagascar', 'Antananarivo', 'Đông Phi', 'Malagasy / Pháp', 'Baobab Avenue', '猴面包树大道', 'Hóumiànbāoshù Dàdào', 'Đại lộ cây Bao Báp nghìn năm & Vượn cáo đuôi khoang'],
  ['🇸🇨', 'Seychelles', 'Seychelles', 'Victoria', 'Ấn Độ Dương', 'Creole / Anh / Pháp', 'Granite Cove', '塞舌尔海湾', 'Sàishé’ěr Hǎiwān', 'Những tảng đá hoa cương tuyệt mỹ & Bãi biển Anse Source d’Argent'],
  ['🇲🇺', 'Mauritius', 'Mauritius', 'Port Louis', 'Ấn Độ Dương', 'Anh / Pháp / Creole', 'Underwater Fall', '海底瀑布奇观', 'Hǎidǐ Pùbù', 'Ảo ảnh thác nước dưới đại dương Le Morne & Cánh đồng mía'],
  ['🇳🇦', 'Namibia', 'Namibia', 'Windhoek', 'Nam Phi', 'Tiếng Anh', 'Red Sand Dunes', '红色沙漠沙丘', 'Hóngsè Shāqiū', 'Đồi cát đỏ Sossusvlei cao nhất hành tinh gặp đại dương'],
  ['🇧🇼', 'Botswana', 'Botswana', 'Gaborone', 'Nam Phi', 'Anh / Tswana', 'Okavango Delta', '奥卡万戈三角洲', 'Àokǎwàngē Sānjiǎozhōu', 'Đồng bằng châu thổ nội địa Okavango xanh tươi giữa sa mạc'],
  ['🇷🇼', 'Rwanda', 'Rwanda', 'Kigali', 'Đông Phi', 'Kinyarwanda / Anh', 'Thousand Hills', '千丘之国', 'Qiānqiū Zhīguó', 'Đất nước ngàn đồi & Thành phố Kigali xanh sạch hàng đầu'],
  ['🇺🇬', 'Uganda', 'Uganda', 'Kampala', 'Đông Phi', 'Anh / Swahili', 'Nile Source', '尼罗河源头', 'Níluóhé Yuántóu', 'Hồ Victoria mênh mông & Thượng nguồn sông Nile'],
  ['🇸🇳', 'Senegal', 'Senegal', 'Dakar', 'Tây Phi', 'Tiếng Pháp', 'Pink Lake Retba', '玫瑰粉红湖', 'Méiguī Fěnhóng Hú', 'Hồ nước mặn màu hồng tự nhiên Retba & Nhạc trống Sabar'],
  ['🇨🇮', 'Bờ Biển Ngà', 'Bờ Biển Ngà', 'Yamoussoukro', 'Tây Phi', 'Tiếng Pháp', 'Cocoa Capital', '可可之都', 'Kěkě Zhīdū', 'Vương quốc Ca cao hàng đầu thế giới & Đường chân trời Abidjan'],
  ['🇲🇿', 'Mozambique', 'Mozambique', 'Maputo', 'Đông Nam Phi', 'Tiếng Bồ Đào Nha', 'Bazaruto Coral', '巴扎鲁托群岛', 'Bāzhālǔtuō Qúndǎo', 'Bờ biển Ấn Độ Dương dài 2,500 km & Đảo ngọc Bazaruto'],
  ['🇿🇲', 'Zambia', 'Zambia', 'Lusaka', 'Nam Phi', 'Tiếng Anh', 'Victoria Falls', '维多利亚瀑布', 'Wéiduōlìyà Pùbù', 'Thác khói sấm rền Victoria – một trong bảy kỳ quan thiên nhiên'],
  ['🇿🇼', 'Zimbabwe', 'Zimbabwe', 'Harare', 'Nam Phi', 'Anh / Shona', 'Great Zimbabwe', '大津巴布韦遗址', 'Dà Jīnbābùwéi', 'Thành đá cổ không vữa Great Zimbabwe & Thác Mosi-oa-Tunya'],
  ['🇨🇻', 'Cabo Verde', 'Cabo Verde', 'Praia', 'Tây Phi', 'Tiếng Bồ Đào Nha', 'Morna Island', '佛得角群岛', 'Fódéjiǎo Qúndǎo', 'Quần đảo núi lửa giữa Đại Tây Dương & Âm nhạc Morna'],
  ['🇪🇷', 'Eritrea', 'Eritrea', 'Asmara', 'Đông Bắc Phi', 'Tigrinya / Ả Rập', 'Red Sea Port', '红海明珠港口', 'Hónghǎi Míngzhū', 'Kiến trúc hiện đại thế kỷ 20 Asmara & Rạn san hô Biển Đỏ'],
  ['🇬🇪', 'Georgia', 'Georgia', 'Tbilisi', 'Caucasus', 'Tiếng Georgia', 'Caucasus Peaks', '高加索山城', 'Gāojiāsuǒ Shānchéng', 'Phố cổ Tbilisi bên sườn núi Caucasus & Bảng chữ cái cổ độc đáo'],
  ['🇦🇲', 'Armenia', 'Armenia', 'Yerevan', 'Caucasus', 'Tiếng Armenia', 'Pink Stone City', '粉红石城', 'Fěnhóng Shíchéng', 'Thành phố đá núi lửa hồng Yerevan & Tu viện đá Geghard'],
  ['🇦🇿', 'Azerbaijan', 'Azerbaijan', 'Baku', 'Caucasus', 'Tiếng Azerbaijan', 'Flame Towers', '巴库火焰塔', 'Bākù Huǒyàntǎ', 'Ba tòa tháp Ngọn Lửa bên Biển Caspi & Thành cổ Icherisheher'],
  ['🇱🇧', 'Lebanon', 'Lebanon', 'Beirut', 'Địa Trung Hải', 'Ả Rập / Pháp', 'Cedar Forest', '雪松之国', 'Xuěsōng Zhīguó', 'Rừng Tuyết Tùng cổ ngàn năm & Hang động đá vôi Jeita Grotto'],
  ['🇨🇲', 'Cameroon', 'Cameroon', 'Yaoundé', 'Trung Phi', 'Pháp / Anh', 'Mount Cameroon', '喀麦隆火山', 'Kāmàilóng Huǒshān', 'Châu Phi thu nhỏ hội tụ rừng mưa, savan và đỉnh núi lửa'],
  ['🇩🇯', 'Djibouti', 'Djibouti', 'Djibouti', 'Đông Phi', 'Pháp / Ả Rập', 'Lake Assal Salt', '阿萨勒盐湖', 'Āsàlè Yánhú', 'Hồ muối Assal lung linh dưới thung lũng tách giãn Đông Phi']
];

function buildWorldDistrictsAndTiles() {
  const districts = {};
  const tiles = [];

  for (let rowIdx = 0; rowIdx < WORLD_120_ROWS_COUNT; rowIdx += 1) {
    const rowMeta = MONOPOLY_WORLD_ROWS[rowIdx];
    const rowPriceBase = 160 + rowIdx * 90;

    // 8 districts per row = 32 global districts
    for (let d = 0; d < 8; d += 1) {
      const distId = `w4_r${rowIdx}_d${d}`;
      const matchedCols = ROW_SLOT_BLUEPRINT.filter((b) => b.slotType === 'prop' && b.distSlot === d).map((b) => rowIdx * WORLD_120_PER_ROW + b.col);
      const cA = RAW_120_COUNTRIES[matchedCols[0]];
      const cB = RAW_120_COUNTRIES[matchedCols[1]];
      districts[distId] = {
        id: distId,
        rowIdx,
        name: `${cA[1]}–${cB[1]}`,
        bar: DISTRICT_COLORS[d % DISTRICT_COLORS.length],
        tiles: matchedCols
      };
    }

    for (let col = 0; col < WORLD_120_PER_ROW; col += 1) {
      const id = rowIdx * WORLD_120_PER_ROW + col;
      const bp = ROW_SLOT_BLUEPRINT[col];
      const [flagEmoji, country, short, capital, continent, language, en, zh, pinyin, specialty] = RAW_120_COUNTRIES[id];

      const { r, c } = getPerimCoords9x8(col);
      const { sqR, sqC, sqEdge } = getSquarePerimCoords31x31(id);

      const commonCountryMeta = {
        id,
        rowIdx,
        colIdx: col,
        localIdx: col,
        r,
        c,
        sqR,
        sqC,
        sqEdge,
        flagEmoji,
        country,
        capital,
        continent,
        language,
        specialty,
        en,
        zh,
        pinyin
      };

      if (bp.slotType === 'corner_start') {
        tiles.push({
          ...commonCountryMeta,
          type: rowIdx === 0 ? 'go' : 'gate',
          emoji: rowIdx === 0 ? '🏁' : flagEmoji,
          name: rowIdx === 0 ? `Xuất Phát • ${country}` : `Cửa Ngõ ${rowMeta.code} • ${country}`,
          short: rowIdx === 0 ? 'GO +$200' : `${flagEmoji} ${short}`,
          city: `${capital}, ${continent}`,
          desc:
            rowIdx === 0
              ? `Khởi hành vòng quanh 120 Quốc gia từ ${country}! ${specialty}`
              : `Chào mừng tới ${rowMeta.name} qua ${country}! Dừng ô nhận +$180 & +1 🛡️ Khiên.`
        });
      } else if (bp.slotType === 'chance') {
        tiles.push({
          ...commonCountryMeta,
          type: 'chance',
          emoji: '🃏',
          name: `Cơ Hội • ${country}`,
          short: `${flagEmoji} Cơ Hội`,
          city: `${capital}, ${continent}`,
          desc: `Sự kiện Cơ Hội tại ${country} (${capital}): ${specialty}`
        });
      } else if (bp.slotType === 'chest') {
        tiles.push({
          ...commonCountryMeta,
          type: 'chest',
          emoji: '🎁',
          name: `Khí Vận • ${country}`,
          short: `${flagEmoji} Khí Vận`,
          city: `${capital}, ${continent}`,
          desc: `Mở Rương Báu Quốc Tế tại ${country} (${capital}): ${specialty}`
        });
      } else if (bp.slotType === 'island') {
        tiles.push({
          ...commonCountryMeta,
          type: 'island',
          emoji: '🏝️',
          name: `Đảo Tri Thức • ${country}`,
          short: `${flagEmoji} Đảo Đọc`,
          city: `${capital}, ${continent}`,
          desc: `Tham quan miễn phí tại ${country}! Nếu bị phạt: giải 1 câu song ngữ hoặc dùng 🎫 VIP để bay tiếp.`
        });
      } else if (bp.slotType === 'park') {
        tiles.push({
          ...commonCountryMeta,
          type: 'park',
          emoji: '🎡',
          name: `Quỹ Quốc Tế • ${country}`,
          short: `${flagEmoji} Jackpot`,
          city: `${capital}, ${continent}`,
          desc: `Hội nghị ${country}: nhận toàn bộ Quỹ Jackpot toàn cầu! ${specialty}`
        });
      } else if (bp.slotType === 'portal') {
        tiles.push({
          ...commonCountryMeta,
          type: 'portal',
          emoji: '🚀',
          name: `Cảng Hàng Không • ${country}`,
          short: `${flagEmoji} Bay Thẳng`,
          city: `${capital}, ${continent}`,
          mode: 'vi_to_build',
          desc: `Giải đúng câu tại ${country}: +$140 & dịch chuyển tiến 5 ô! Sai: lùi nhẹ 2 ô.`
        });
      } else if (bp.slotType === 'station') {
        tiles.push({
          ...commonCountryMeta,
          type: 'station',
          emoji: '🚄',
          name: `Ga Tốc Hành • ${country}`,
          short: `${flagEmoji} Ga Nhanh`,
          city: `${capital}, ${continent}`,
          desc: `Tuyến tàu tốc hành qua ${country}: đi thẳng tới ô Quỹ Quốc Tế hoặc nhận +$110!`
        });
      } else if (bp.slotType === 'shrine') {
        tiles.push({
          ...commonCountryMeta,
          type: 'shrine',
          emoji: '🕊️',
          name: `Học Viện • ${country}`,
          short: `${flagEmoji} Thưởng`,
          city: `${capital}, ${continent}`,
          desc: `Giao lưu học thuật tại ${country}: tặng +$130 & +1 🛡️ Khiên bảo vệ!`
        });
      } else if (bp.slotType === 'obstacle') {
        tiles.push({
          ...commonCountryMeta,
          type: 'obstacle',
          emoji: '🌋',
          name: `Thử Thách • ${country}`,
          short: `${flagEmoji} Thử Thách`,
          city: `${capital}, ${continent}`,
          mode: bp.mode || 'mcq',
          penalty: 95 + rowIdx * 20,
          reward: 110 + rowIdx * 25,
          moveWin: 2,
          moveLose: -1,
          desc: `Chướng ngại ngôn ngữ tại ${country}! Đúng: +$${110 + rowIdx * 25} & tiến +2 ô • Sai: -$${95 + rowIdx * 20}!`
        });
      } else {
        const tierBoost = Number(bp.tierBoost) || 0;
        const price = rowPriceBase + tierBoost * 45;
        const baseRent = Math.round(price * 0.28);
        const buildCost = Math.round(price * 0.55);
        tiles.push({
          ...commonCountryMeta,
          type: 'property',
          district: `w4_r${rowIdx}_d${bp.distSlot}`,
          emoji: flagEmoji,
          name: country,
          short,
          city: `${capital} • ${continent}`,
          price,
          baseRent,
          buildCost,
          mode: bp.mode || 'mcq',
          langHint: (id % 3 === 0) ? 'both' : (id % 2 === 0 ? 'zh' : 'en'),
          desc: `${specialty} (${capital} • Ngôn ngữ: ${language})`
        });
      }
    }
  }

  return { districts, tiles };
}

const built = buildWorldDistrictsAndTiles();
export const MONOPOLY_WORLD_120_DISTRICTS = built.districts;
export const MONOPOLY_WORLD_120_TILES = built.tiles;

export const MONOPOLY_WORLD_120_RIVALS = [
  {
    id: 'w_panda',
    name: 'Gấu Trúc Ngoại Giao',
    emoji: '🐼',
    level: 'Vừa',
    targetWealth: 7500,
    maxTurns: 36,
    buyChance: 0.72,
    upgradeChance: 0.48,
    solveChance: 0.72,
    grad: 'from-emerald-400 to-teal-500',
    desc: 'Khám phá 4 hàng × 30 quốc gia nhẹ nhàng, thưởng lớn mỗi châu lục!'
  },
  {
    id: 'w_phoenix',
    name: 'Phượng Hoàng Toàn Cầu',
    emoji: '🦅',
    level: 'Cao',
    targetWealth: 11000,
    maxTurns: 48,
    buyChance: 0.84,
    upgradeChance: 0.65,
    solveChance: 0.82,
    grad: 'from-cyan-400 to-indigo-500',
    desc: 'Bậc thầy gom cặp quốc gia ×2 tiền thuê qua 4 châu lục.'
  },
  {
    id: 'w_emperor',
    name: 'Nữ Hoàng Thế Giới',
    emoji: '👑',
    level: 'Siêu Cấp',
    targetWealth: 15000,
    maxTurns: 60,
    buyChance: 0.92,
    upgradeChance: 0.8,
    solveChance: 0.89,
    grad: 'from-amber-400 via-pink-500 to-fuchsia-600',
    desc: 'Đỉnh cao Cờ Tỉ Phú 120 Quốc Gia • Thưởng XP & Xu huyền thoại!'
  }
];
