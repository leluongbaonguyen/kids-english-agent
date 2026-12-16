import { MONOPOLY_CARDS } from '../services/superArenaEngine.js';

/**
 * Exact 30-tile clockwise perimeter around a 9×8 board (c: 0..8, r: 0..7).
 * Center courtyard spans gridRow 2 / 8, gridColumn 2 / 9 (7×6 spacious cells).
 */
export const REALM_SIZE = 30;
export const REALM_COUNT = 10;
export const GRAND_BOARD_TOTAL = REALM_SIZE * REALM_COUNT; // 300

export const REALM_PERIMETER_COORDS = (() => {
  const coords = [];
  for (let c = 0; c <= 8; c += 1) coords.push({ r: 0, c }); // 0..8 (9)
  for (let r = 1; r <= 7; r += 1) coords.push({ r, c: 8 }); // 9..15 (7)
  for (let c = 7; c >= 0; c -= 1) coords.push({ r: 7, c }); // 16..23 (8)
  for (let r = 6; r >= 1; r -= 1) coords.push({ r, c: 0 }); // 24..29 (6)
  return coords;
})();

const DISTRICT_COLORS = [
  { bar: 'from-pink-400 to-rose-500', text: 'text-pink-200', dot: 'bg-pink-400' },
  { bar: 'from-cyan-400 to-sky-500', text: 'text-cyan-200', dot: 'bg-cyan-400' },
  { bar: 'from-emerald-400 to-teal-500', text: 'text-emerald-200', dot: 'bg-emerald-400' },
  { bar: 'from-amber-300 to-orange-500', text: 'text-amber-200', dot: 'bg-amber-400' },
  { bar: 'from-violet-400 to-purple-600', text: 'text-violet-200', dot: 'bg-violet-400' },
  { bar: 'from-orange-400 to-red-500', text: 'text-orange-200', dot: 'bg-orange-400' },
  { bar: 'from-blue-400 to-indigo-600', text: 'text-blue-200', dot: 'bg-blue-400' },
  { bar: 'from-yellow-300 via-amber-400 to-pink-500', text: 'text-yellow-200', dot: 'bg-yellow-300' }
];

// 8 district pairs (localIdx A, B) inside every 30-tile realm
const DISTRICT_LOCAL_SLOTS = [
  [1, 3],
  [5, 7],
  [10, 11],
  [13, 14],
  [17, 18],
  [20, 22],
  [25, 26],
  [28, 29]
];

const OBSTACLE_LOCAL_SLOTS = [4, 12, 19, 27];
const CHANCE_LOCAL_SLOTS = [2, 16];
const CHEST_LOCAL_SLOTS = [9, 24];
const MODE_CYCLE = ['mcq', 'write_hanzi', 'scramble', 'image_guess', 'translate', 'vi_to_build'];

/**
 * 10 Iconic Realms × 30 Unique Hand-Crafted Tiles = 300 Unique Tiles (#0..#299).
 * Each property tuple: [emoji, name, short, city, country, en, zh, pinyin, langHint, fact]
 * Each obstacle tuple: [emoji, name, short, desc, mode]
 * Each special tuple:  [emoji, name, short, desc]
 */
const REALM_BLUEPRINTS = [
  // ==========================================================================
  // VÙNG 1 (#0–#29): CHÂU ÂU CỔ ĐIỂN
  // ==========================================================================
  {
    id: 'europe',
    code: 'V1',
    emoji: '🏰',
    name: 'Châu Âu Cổ Điển',
    short: 'Châu Âu',
    tagline: 'Lâu đài, tháp chuông & kinh đô ánh sáng',
    grad: 'from-indigo-500 via-purple-500 to-pink-500',
    courtyard: 'from-[#1f164a] via-[#12163b] to-[#27143f]',
    frameBorder: 'rgba(244, 114, 182, 0.58)',
    districtNames: ['Luân Đôn', 'Paris', 'Roma', 'Tây Ban Nha', 'Đức Quốc', 'Thụy Sĩ', 'Hy Lạp', 'Hà Lan'],
    gate: ['🏁', 'Đại Cổng Xuất Phát GO', 'GO +$300', 'Điểm khởi hành Đại Hành Trình 300 Ô! Đi qua nhận +$500 Đại Vòng Tròn, dừng đúng ô +$300 & +1 🛡️ Khiên!'],
    island: ['🌀', 'Đảo Đọc Sách Oxford', 'Đảo Oxford', 'Ghé thăm miễn phí • Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Kho Báu Âu Châu', 'Quỹ Âu Châu', 'Ôm trọn Quỹ Jackpot tích lũy từ đầu ván tại trung tâm Châu Âu!'],
    portal: ['🚀', 'Cổng Sao Châu Âu', 'Cổng Âu', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Đông Á! Sai: về Đảo Oxford!'],
    shrine: ['💎', 'Hiệu Bảo Bối Paris', 'Bảo Bối FR', 'Chọn miễn phí +$180 tiền mặt, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚄', 'Ga Eurostar Xuyên Biển', 'Eurostar', 'Tàu siêu tốc đưa bạn vọt +30 ô thẳng sang Ga Shinkansen Đông Á!'],
    chances: [
      ['🃏', 'Cơ Hội Sông Thames', 'CH Thames', 'Rút 1 lá bài phép thuật Cơ Hội bên dòng sông Thames cổ kính!'],
      ['🃏', 'Cơ Hội Đại Lộ Champs', 'CH Champs', 'Rút 1 lá bài phép thuật Cơ Hội giữa đại lộ ánh sáng Paris!']
    ],
    chests: [
      ['🎁', 'Rương Hoàng Gia Anh', 'KV Anh', 'Mở rương báu vật Hoàng Gia nhận học bổng, khiên hoặc xu!'],
      ['🎁', 'Rương Nghệ Thuật Ý', 'KV Ý', 'Mở rương thời Phục Hưng nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Sương Mù Sấm Luân Đôn', 'Sấm London', 'Cơn giông bất ngờ bên tháp chuông! Đúng: thưởng & tiến +2 ô • Sai: phạt & lùi 2 ô.', 'mcq'],
      ['🕸️', 'Mê Cung Ngữ Pháp Venezia', 'Bẫy Venezia', 'Lạc giữa kênh đào cổ! Đúng: nhận thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Kỵ Sĩ Rồng Thành Roma', 'Rồng Roma', 'Thử thách đấu trường cổ! Đúng: nâng miễn phí +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Bão Tuyết Đỉnh Alps', 'Bão Alps', 'Gió tuyết chặn đèo! Đúng: nhận thưởng & +1 🛡️ Khiên • Sai: nộp phạt vào Quỹ.', 'translate']
    ],
    props: [
      ['🕰️', 'Tháp Chuông Big Ben', 'Big Ben', 'London', 'Anh', 'clock tower', '大本钟', 'Dàběnzhōng', 'en', 'Tháp đồng hồ biểu tượng cao 96m bên bờ sông Thames.'],
      ['🌉', 'Cầu Tháp Luân Đôn', 'Tower Brg', 'London', 'Anh', 'bridge', '塔桥', 'Tǎqiáo', 'en', 'Cây cầu treo có thể mở đôi cho tàu lớn đi qua.'],
      ['🗼', 'Tháp Eiffel Rực Rỡ', 'Eiffel', 'Paris', 'Pháp', 'tower', '埃菲尔铁塔', 'Āifēiěr tiětǎ', 'en', 'Tháp sắt lung linh với hơn 20.000 bóng đèn mỗi tối.'],
      ['🖼️', 'Bảo Tàng Louvre', 'Louvre', 'Paris', 'Pháp', 'museum', '卢浮宫', 'Lúfúgōng', 'en', 'Bảo tàng nghệ thuật lớn nhất thế giới trưng bày Mona Lisa.'],
      ['🏛️', 'Đấu Trường Colosseum', 'Colosseum', 'Roma', 'Ý', 'arena', '斗兽场', 'Dòushòuchǎng', 'en', 'Công trình đá vòm La Mã gần 2.000 năm tuổi.'],
      ['🗼', 'Tháp Nghiêng Pisa', 'Pisa', 'Pisa', 'Ý', 'leaning', '比萨斜塔', 'Bǐsà xiétǎ', 'en', 'Tháp chuông nổi tiếng nghiêng gần 4 độ mà vẫn đứng vững.'],
      ['⛪', 'Thánh Đường Sagrada', 'Sagrada', 'Barcelona', 'Tây Ban Nha', 'cathedral', '圣家堂', 'Shèngjiātáng', 'both', 'Kiệt tác kiến trúc rực rỡ sắc màu của kiến trúc sư Gaudí.'],
      ['🏰', 'Cung Điện Alhambra', 'Alhambra', 'Granada', 'Tây Ban Nha', 'palace', '阿尔罕布拉', 'Āěrhǎnbùlā', 'en', 'Quần thể cung điện hoa văn tinh xảo trên đồi xanh.'],
      ['🏯', 'Lâu Đài Neuschwanstein', 'Bavaria', 'Bavaria', 'Đức', 'castle', '新天鹅堡', 'Xīntiānébǎo', 'en', 'Lâu đài cổ tích trắng muốt truyền cảm hứng cho Disney.'],
      ['🚪', 'Cổng Brandenburg', 'Berlin', 'Berlin', 'Đức', 'gate', '勃兰登堡门', 'Bólándēngbǎo mén', 'en', 'Cổng khải hoàn biểu tượng hòa bình tại thủ đô Berlin.'],
      ['🏔️', 'Đỉnh Núi Matterhorn', 'Matterhorn', 'Zermatt', 'Thụy Sĩ', 'mountain', '马特洪峰', 'Mǎtèhóngfēng', 'en', 'Ngọn núi hình kim tự tháp tuyết trắng cao 4.478m.'],
      ['🌊', 'Hồ Geneva Trong Xanh', 'Geneva', 'Geneva', 'Thụy Sĩ', 'lake', '日内瓦湖', 'Rìnèiwǎ hú', 'en', 'Hồ băng tuyệt đẹp nổi tiếng với đài phun nước cao 140m.'],
      ['🏛️', 'Đền Parthenon Cổ', 'Parthenon', 'Athens', 'Hy Lạp', 'temple', '帕特农神庙', 'Pàtènóng shénmiào', 'en', 'Ngôi đền đá cẩm thạch uy nghi trên đỉnh đồi Acropolis.'],
      ['🏝️', 'Đảo Xanh Santorini', 'Santorini', 'Santorini', 'Hy Lạp', 'island', '圣托里尼', 'Shèngtuōlǐní', 'en', 'Hòn đảo mái vòm xanh trắng ngắm hoàng hôn đẹp nhất thế giới.'],
      ['🌷', 'Cánh Đồng Tulip', 'Tulip', 'Lisse', 'Hà Lan', 'tulip', '郁金香', 'Yùjīnxiāng', 'en', 'Vườn hoa Keukenhof rực rỡ hơn 7 triệu bông tulip mỗi xuân.'],
      ['🌬️', 'Làng Cối Xay Gió', 'Cối Xay', 'Kinderdijk', 'Hà Lan', 'windmill', '风车', 'Fēngchē', 'en', 'Những chiếc cối xay gió gỗ xoay đều giữa đồng cỏ xanh mướt.']
    ]
  },

  // ==========================================================================
  // VÙNG 2 (#30–#59): ĐÔNG Á PHỒN HOA
  // ==========================================================================
  {
    id: 'east_asia',
    code: 'V2',
    emoji: '🏮',
    name: 'Đông Á Phồn Hoa',
    short: 'Đông Á',
    tagline: 'Cố cung, hoa anh đào & đại lộ đèn lồng',
    grad: 'from-rose-400 via-pink-500 to-cyan-400',
    courtyard: 'from-[#2f1238] via-[#13193b] to-[#102b3d]',
    frameBorder: 'rgba(251, 113, 133, 0.58)',
    districtNames: ['Bắc Kinh', 'Thượng Hải', 'Thành Đô', 'Tây An', 'Tokyo', 'Kyoto', 'Seoul', 'Đài Bắc'],
    gate: ['⛩️', 'Cổng Hộ Chiếu Đông Á', 'Cổng V2', 'Chào mừng Vùng 2 Đông Á! Đi qua nhận +$180 Hộ Chiếu, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Kyoto', 'Đảo Kyoto', 'Vườn thiền yên tĩnh! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Lồng Đèn', 'Quỹ Đông Á', 'Nhận trọn Quỹ Jackpot rực rỡ giữa lễ hội đèn lồng Đông Á!'],
    portal: ['🚀', 'Cổng Sao Đông Á', 'Cổng Á Đông', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Đông Nam Á! Sai: về Đảo Kyoto!'],
    shrine: ['💎', 'Quán Bảo Bối Akihabara', 'Bảo Bối JP', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚅', 'Ga Shinkansen Siêu Tốc', 'Shinkansen', 'Tàu viên đạn đưa bạn vọt +30 ô thẳng sang Đông Nam Á!'],
    chances: [
      ['🃏', 'Cơ Hội Hoa Anh Đào', 'CH Anh Đào', 'Cánh hoa đào bay mang theo 1 lá bài Cơ Hội bất ngờ!'],
      ['🃏', 'Cơ Hội Bến Thượng Hải', 'CH Thượng Hải', 'Rút 1 lá bài Cơ Hội bên ánh đèn rực rỡ sông Hoàng Phố!']
    ],
    chests: [
      ['🎁', 'Rương Tơ Lụa Cố Cung', 'KV Cố Cung', 'Mở rương tơ lụa hoàng cung nhận xu, khiên hoặc học bổng!'],
      ['🎁', 'Rương Trà Đạo Nhật', 'KV Trà Đạo', 'Mở hộp trà đạo quý nhận quà may mắn!']
    ],
    obstacles: [
      ['🌩️', 'Bão Đèn Lồng Cố Cung', 'Bão Cố Cung', 'Gió lớn thổi qua mái ngói vàng! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'write_hanzi'],
      ['🕸️', 'Sương Mù Rừng Trúc', 'Sương Trúc', 'Lạc lối trong rừng trúc xanh! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Rồng Vàng Trường Thành', 'Rồng Vạn Lý', 'Rồng thiêng thử tài Hán tự! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Khói Lửa Núi Phú Sĩ', 'Bão Phú Sĩ', 'Tro sao rơi từ đỉnh núi! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'vi_to_build']
    ],
    props: [
      ['🏯', 'Tử Cấm Thành Uy Nghi', 'Tử Cấm', 'Bắc Kinh', 'Trung Quốc', 'forbidden city', '故宫', 'Gùgōng', 'zh', 'Hoàng cung gỗ cổ lớn nhất thế giới với gần 1.000 tòa nhà.'],
      ['🧱', 'Vạn Lý Trường Thành', 'Vạn Lý', 'Bắc Kinh', 'Trung Quốc', 'great wall', '长城', 'Chángchéng', 'zh', 'Bức tường thành kỳ vĩ uốn lượn dài hơn 21.000 km.'],
      ['🗼', 'Tháp Đông Phương Châu', 'Đông Phương', 'Thượng Hải', 'Trung Quốc', 'pearl tower', '东方明珠', 'Dōngfāng Míngzhū', 'zh', 'Tháp truyền hình hình chuỗi ngọc hồng nổi tiếng bên sông.'],
      ['🏮', 'Dự Viên Cổ Kính', 'Dự Viên', 'Thượng Hải', 'Trung Quốc', 'garden', '豫园', 'Yùyuán', 'zh', 'Khu vườn cổ mái cong rực rỡ đèn lồng giữa lòng Thượng Hải.'],
      ['🐼', 'Thung Lũng Gấu Trúc', 'Gấu Trúc', 'Thành Đô', 'Trung Quốc', 'panda', '熊猫', 'Xióngmāo', 'zh', 'Ngôi nhà dễ thương của hàng trăm chú gấu trúc khổng lồ.'],
      ['⛰️', 'Sông Ly Quế Lâm', 'Quế Lâm', 'Quế Lâm', 'Trung Quốc', 'river', '桂林', 'Guìlín', 'zh', 'Phong cảnh sơn thủy non nước hữu tình đẹp như tranh vẽ.'],
      ['🗿', 'Đội Quân Đất Nung', 'Đất Nung', 'Tây An', 'Trung Quốc', 'warrior', '兵马俑', 'Bīngmǎyǒng', 'zh', 'Hàng nghìn tượng chiến binh đất nung có gương mặt khác nhau.'],
      ['🔔', 'Tháp Đại Nhạn Cổ', 'Đại Nhạn', 'Tây An', 'Trung Quốc', 'pagoda', '大雁塔', 'Dàyàntǎ', 'zh', 'Ngôi bảo tháp 7 tầng nơi cất giữ kinh sách cổ Đường Tăng.'],
      ['🗼', 'Tháp Tokyo Ánh Sáng', 'Tokyo Twr', 'Tokyo', 'Nhật Bản', 'tokyo', '东京', 'Dōngjīng', 'both', 'Ngọn tháp cam trắng rực rỡ ở trung tâm thủ đô Nhật Bản.'],
      ['🗻', 'Núi Phú Sĩ Tuyết Trắng', 'Phú Sĩ', 'Shizuoka', 'Nhật Bản', 'Mount Fuji', '富士山', 'Fùshìshān', 'zh', 'Ngọn núi lửa ngủ yên cao 3.776m đội mũ tuyết tuyệt đẹp.'],
      ['⛩️', 'Chùa Vàng Kinkakuji', 'Chùa Vàng', 'Kyoto', 'Nhật Bản', 'golden temple', '金阁寺', 'Jīngésì', 'zh', 'Ngôi chùa dát vàng lấp lánh soi bóng xuống mặt hồ gương.'],
      ['🎋', 'Rừng Trúc Arashiyama', 'Arashiyama', 'Kyoto', 'Nhật Bản', 'bamboo', '竹林', 'Zhúlín', 'zh', 'Con đường rợp bóng trúc xanh cao vút rì rào tiếng gió.'],
      ['🏯', 'Cung Cảnh Phúc Cung', 'Cảnh Phúc', 'Seoul', 'Hàn Quốc', 'courtyard', '景福宫', 'Jǐngfúgōng', 'both', 'Hoàng cung cổ kính rực rỡ trang phục Hanbok truyền thống.'],
      ['📡', 'Tháp Namsan Seoul', 'Namsan', 'Seoul', 'Hàn Quốc', 'hilltop', '首尔塔', 'Shǒuěr tǎ', 'both', 'Điểm ngắm toàn cảnh Seoul rực rỡ với hàng nghìn ổ khóa tình bạn.'],
      ['🏙️', 'Tháp Đài Bắc 101', 'Taipei 101', 'Đài Bắc', 'Đài Loan', 'skyscraper', '台北', 'Táiběi', 'zh', 'Tòa tháp 101 tầng hình đốt tre vươn cao đón gió.'],
      ['🏮', 'Phố Cổ Cửu Phần', 'Cửu Phần', 'Tân Bắc', 'Đài Loan', 'lantern street', '九份', 'Jiǔfèn', 'zh', 'Ngôi làng trên sườn núi treo đầy đèn lồng đỏ huyền ảo.']
    ]
  },

  // ==========================================================================
  // VÙNG 3 (#60–#89): ĐÔNG NAM Á & VIỆT NAM
  // ==========================================================================
  {
    id: 'sea',
    code: 'V3',
    emoji: '🪷',
    name: 'Đông Nam Á & Việt Nam',
    short: 'Việt Nam+',
    tagline: 'Hạ Long, Hồ Gươm, Angkor & đảo ngọc xanh',
    grad: 'from-emerald-400 via-teal-500 to-amber-400',
    courtyard: 'from-[#0e2d2c] via-[#0e1c36] to-[#232512]',
    frameBorder: 'rgba(52, 211, 153, 0.6)',
    districtNames: ['Hà Nội', 'Miền Trung', 'Nam Bộ', 'Singapore', 'Thái Lan', 'Indonesia', 'Malaysia', 'Mê Kông'],
    gate: ['🏮', 'Cổng Hộ Chiếu Đông Nam Á', 'Cổng V3', 'Chào mừng Vùng 3 Việt Nam & Đông Nam Á! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Phú Quốc', 'Đảo Phú Quốc', 'Biển xanh cát trắng! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Hoa Sen', 'Quỹ Hoa Sen', 'Nhận trọn Quỹ Jackpot thơm ngát hương sen Đông Nam Á!'],
    portal: ['🚀', 'Cổng Sao Hoa Sen', 'Cổng ĐNA', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Bắc Mỹ! Sai: về Đảo Phú Quốc!'],
    shrine: ['💎', 'Chợ Bảo Bối Hội An', 'Bảo Bối VN', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚆', 'Ga Cao Tốc Xuyên Việt', 'Xuyên Việt', 'Chuyến tàu tốc hành đưa bạn vọt +30 ô thẳng sang Bắc Mỹ!'],
    chances: [
      ['🃏', 'Cơ Hội Đèn Lồng Hội An', 'CH Hội An', 'Thả hoa đăng và rút 1 lá bài Cơ Hội lung linh!'],
      ['🃏', 'Cơ Hội Vịnh Marina', 'CH Marina', 'Rút 1 lá bài Cơ Hội dưới màn nhạc nước Singapore!']
    ],
    chests: [
      ['🎁', 'Rương Ngọc Vịnh Hạ Long', 'KV Hạ Long', 'Mở rương ngọc trai kỳ quan nhận xu và vật phẩm quý!'],
      ['🎁', 'Rương Vàng Đền Angkor', 'KV Angkor', 'Mở rương cổ vật Angkor nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Cơn Mưa Rào Nhiệt Đới', 'Mưa Nhiệt Đới', 'Mưa lớn bất chợt! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Rừng Đước Mê Kông', 'Rừng Đước', 'Kênh rạch chằng chịt! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Rồng Thiêng Vịnh Hạ Long', 'Rồng Hạ Long', 'Rồng biển thử tài song ngữ! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'translate'],
      ['☄️', 'Gió Mùa Đỉnh Fansipan', 'Gió Fansipan', 'Mây mù trên nóc nhà Đông Dương! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'image_guess']
    ],
    props: [
      ['🐢', 'Hồ Hoàn Kiếm Hà Nội', 'Hồ Gươm', 'Hà Nội', 'Việt Nam', 'sword lake', '还剑湖', 'Huánjiànhú', 'both', 'Trái tim xanh ngàn năm của thủ đô Hà Nội với Tháp Rùa cổ kính.'],
      ['⛵', 'Vịnh Hạ Long Kỳ Quan', 'Hạ Long', 'Quảng Ninh', 'Việt Nam', 'bay', '下龙湾', 'Xiàlóngwān', 'both', 'Hơn 1.600 đảo đá vôi kỳ vĩ nổi trên làn nước ngọc bích.'],
      ['🏮', 'Phố Cổ Hội An', 'Hội An', 'Quảng Nam', 'Việt Nam', 'ancient town', '会安', 'Huìān', 'both', 'Phố cổ tường vàng mái ngói rực sáng hàng nghìn đèn lồng.'],
      ['🌉', 'Cầu Vàng Bà Nà', 'Cầu Vàng', 'Đà Nẵng', 'Việt Nam', 'golden bridge', '金桥', 'Jīnqiáo', 'en', 'Cây cầu uốn lượn được nâng đỡ bởi đôi bàn tay đá khổng lồ.'],
      ['🏙️', 'Landmark 81 Sài Gòn', 'Sài Gòn', 'TP.HCM', 'Việt Nam', 'city', '胡志明市', 'Húzhìmíngshì', 'both', 'Tòa nhà cao nhất Việt Nam lấy cảm hứng từ bó tre vươn cao.'],
      ['🌸', 'Thành Phố Hoa Đà Lạt', 'Đà Lạt', 'Lâm Đồng', 'Việt Nam', 'highland', '大叻', 'Dàlè', 'both', 'Cao nguyên sương mù ngập tràn hoa cẩm tú cầu và rừng thông.'],
      ['🦁', 'Công Viên Merlion', 'Merlion', 'Singapore', 'Singapore', 'fountain', '新加坡', 'Xīnjiāpō', 'en', 'Biểu tượng sư tử biển phun nước nổi tiếng bên vịnh Marina.'],
      ['🌳', 'Vườn Siêu Cây Marina', 'Siêu Cây', 'Singapore', 'Singapore', 'sky garden', '花园', 'Huāyuán', 'en', 'Những siêu cây khổng lồ thắp sáng lung linh năng lượng mặt trời.'],
      ['🛕', 'Hoàng Cung Bangkok', 'Bangkok', 'Bangkok', 'Thái Lan', 'royal palace', '曼谷', 'Màngǔ', 'en', 'Quần thể chùa tháp dát vàng lấp lánh bên sông Chao Phraya.'],
      ['🐘', 'Thung Lũng Chiang Mai', 'Chiang Mai', 'Chiang Mai', 'Thái Lan', 'elephant', '大象', 'Dàxiàng', 'en', 'Miền núi xanh mát nổi tiếng với lễ hội thả đèn trời Yi Peng.'],
      ['🌺', 'Đảo Thiên Đường Bali', 'Bali', 'Bali', 'Indonesia', 'paradise', '巴厘岛', 'Bālídǎo', 'en', 'Hòn đảo ruộng bậc thang xanh ngắt và bãi biển trong veo.'],
      ['🛕', 'Đền Borobudur Cổ', 'Borobudur', 'Java', 'Indonesia', 'stone temple', '古庙', 'Gǔmiào', 'en', 'Ngôi đền đá bậc thang khổng lồ hơn 1.100 năm tuổi.'],
      ['🏙️', 'Tháp Đôi Petronas', 'Petronas', 'Kuala Lumpur', 'Malaysia', 'twin towers', '双子塔', 'Shuāngzǐtǎ', 'en', 'Cặp tháp đôi cao 452m nối nhau bằng cầu kính trên không.'],
      ['🎨', 'Phố Tranh Penang', 'Penang', 'Penang', 'Malaysia', 'street art', '壁画', 'Bìhuà', 'zh', 'Khu phố di sản đầy ắp những bức tranh tường dễ thương.'],
      ['🏛️', 'Quần Thể Angkor Wat', 'Angkor Wat', 'Siem Reap', 'Campuchia', 'monument', '吴哥窟', 'Wúgēkū', 'both', 'Kỳ quan kiến trúc đá cổ lớn nhất khu vực Đông Nam Á.'],
      ['🏖️', 'Đảo San Hô Palawan', 'Palawan', 'El Nido', 'Philippines', 'lagoon', '泻湖', 'Xièhú', 'en', 'Đầm phá ngọc lục bảo ẩn mình giữa những vách đá vôi dựng đứng.']
    ]
  },

  // ==========================================================================
  // VÙNG 4 (#90–#119): BẮC MỸ SÔI ĐỘNG
  // ==========================================================================
  {
    id: 'north_america',
    code: 'V4',
    emoji: '🗽',
    name: 'Bắc Mỹ Sôi Động',
    short: 'Bắc Mỹ',
    tagline: 'New York, Hollywood, thác Niagara & Maya',
    grad: 'from-sky-400 via-blue-500 to-amber-400',
    courtyard: 'from-[#102347] via-[#0e1533] to-[#2e1e19]',
    frameBorder: 'rgba(56, 189, 248, 0.6)',
    districtNames: ['New York', 'California', 'Thiên Nhiên Mỹ', 'Khoa Học Mỹ', 'Toronto', 'Vancouver', 'Mexico', 'Caribe Bắc'],
    gate: ['🗽', 'Cổng Hộ Chiếu Bắc Mỹ', 'Cổng V4', 'Chào mừng Vùng 4 Bắc Mỹ! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Manhattan', 'Đảo NY', 'Thư viện khổng lồ! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Thời Đại', 'Quỹ Bắc Mỹ', 'Nhận trọn Quỹ Jackpot giữa màn hình khổng lồ Times Square!'],
    portal: ['🚀', 'Cổng Sao Bắc Mỹ', 'Cổng Bắc Mỹ', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Nam Mỹ! Sai: về Đảo NY!'],
    shrine: ['💎', 'Xưởng Bảo Bối Silicon', 'Bảo Bối US', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚂', 'Ga Tốc Hành Xuyên Mỹ', 'Amtrak', 'Đoàn tàu siêu tốc đưa bạn vọt +30 ô thẳng sang Nam Mỹ!'],
    chances: [
      ['🃏', 'Cơ Hội Đại Lộ Broadway', 'CH Broadway', 'Mở màn sân khấu rút 1 lá bài Cơ Hội sôi động!'],
      ['🃏', 'Cơ Hội Đỉnh Hollywood', 'CH Hollywood', 'Rút 1 lá bài Cơ Hội ngôi sao điện ảnh!']
    ],
    chests: [
      ['🎁', 'Rương Lá Phong Canada', 'KV Canada', 'Mở rương si-rô lá phong nhận xu và vật phẩm quý!'],
      ['🎁', 'Rương Vàng Cổ Maya', 'KV Maya', 'Mở rương kim tự tháp Maya nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Lốc Xoáy Thảo Nguyên', 'Lốc Xoáy', 'Cơn gió xoáy khổng lồ! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Kẹt Xe Ngữ Pháp NY', 'Kẹt Xe NY', 'Giao lộ giờ cao điểm! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Khủng Long Bảo Tàng', 'T-Rex Mỹ', 'Vua khủng long hóa thạch thức giấc! Đúng: +1 cấp nhà & thưởng • Sai: phạt.', 'image_guess'],
      ['☄️', 'Bão Cát Hẻm Canyon', 'Bão Canyon', 'Gió cát đỏ cuồn cuộn! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'translate']
    ],
    props: [
      ['🗽', 'Tượng Nữ Thần Tự Do', 'Nữ Thần TD', 'New York', 'Mỹ', 'statue', '自由女神', 'Zìyóu nǚshén', 'en', 'Bức tượng đồng xanh cao 93m cầm ngọn đuốc sáng đón tàu.'],
      ['🌳', 'Công Viên Trung Tâm', 'Central Pk', 'New York', 'Mỹ', 'park', '中央公园', 'Zhōngyāng gōngyuán', 'en', 'Khu rừng xanh rộng lớn nằm ngay giữa rừng nhà chọc trời.'],
      ['🌉', 'Cầu Cổng Vàng Đỏ', 'Golden Gate', 'San Francisco', 'Mỹ', 'suspension', '金门大桥', 'Jīnmén dàqiáo', 'en', 'Cây cầu màu đỏ cam nổi bật vượt qua màn sương vịnh biển.'],
      ['🎬', 'Kinh Đô Hollywood', 'Hollywood', 'Los Angeles', 'Mỹ', 'cinema', '好莱坞', 'Hǎoláiwù', 'en', 'Nơi sản xuất những bộ phim hoạt hình và điện ảnh kỳ diệu.'],
      ['🏜️', 'Đại Vực Grand Canyon', 'Canyon', 'Arizona', 'Mỹ', 'canyon', '大峡谷', 'Dàxiágǔ', 'en', 'Hẻm núi đá đỏ sâu hơn 1.800m hình thành qua hàng triệu năm.'],
      ['🌋', 'Suối Phun Yellowstone', 'Yellowstone', 'Wyoming', 'Mỹ', 'geyser', '黄石公园', 'Huángshí gōngyuán', 'en', 'Công viên quốc gia đầu tiên trên thế giới với suối nước nóng bảy màu.'],
      ['🚀', 'Trung Tâm Vũ Trụ NASA', 'NASA', 'Houston', 'Mỹ', 'space', '太空', 'Tàikōng', 'en', 'Nơi phóng tên lửa đưa phi hành gia bay ra ngoài Trái Đất.'],
      ['💻', 'Thung Lũng Silicon', 'Silicon', 'California', 'Mỹ', 'technology', '科技', 'Kējì', 'both', 'Cái nôi của máy tính, robot thông minh và trí tuệ nhân tạo.'],
      ['🗼', 'Tháp CN Toronto', 'CN Tower', 'Toronto', 'Canada', 'elevator', '多伦多', 'Duōlúnduō', 'en', 'Tòa tháp có sàn kính trong suốt nhìn thẳng xuống mặt đất.'],
      ['🌊', 'Thác Nước Niagara', 'Niagara', 'Ontario', 'Canada', 'waterfall', '瀑布', 'Pùbù', 'en', 'Dòng thác hùng vĩ trắng xóa thường xuyên hiện cầu vồng kép.'],
      ['🍁', 'Vườn Quốc Gia Banff', 'Banff', 'Alberta', 'Canada', 'maple', '枫叶', 'Fēngyè', 'en', 'Hồ băng màu xanh ngọc phản chiếu đỉnh núi tuyết Canada.'],
      ['🌲', 'Công Viên Stanley', 'Stanley', 'Vancouver', 'Canada', 'forest', '森林', 'Sēnlín', 'en', 'Bán đảo phủ kín những cây tuyết tùng cổ thụ hàng trăm tuổi.'],
      ['🔺', 'Kim Tự Tháp Chichen', 'Chichen', 'Yucatan', 'Mexico', 'pyramid', '金字塔', 'Jīnzìtǎ', 'en', 'Kim tự tháp bậc thang 365 bậc tương ứng số ngày trong năm.'],
      ['🌮', 'Quảng Trường Zocalo', 'Mexico City', 'Mexico City', 'Mexico', 'festival', '节日', 'Jiérì', 'en', 'Quảng trường ngập tràn âm nhạc và sắc màu rực rỡ Mexico.'],
      ['🚗', 'Phố Cổ Havana', 'Havana', 'Havana', 'Cuba', 'vintage', '哈瓦那', 'Hāwǎnà', 'en', 'Con phố đầy những chiếc xe cổ màu pastel và nhà sơn rực rỡ.'],
      ['🐬', 'Biển Xanh Cancun', 'Cancun', 'Cancun', 'Mexico', 'dolphin', '海豚', 'Hǎitún', 'en', 'Bờ cát trắng mịn với làn nước xanh biếc vùng biển Caribe.']
    ]
  },

  // ==========================================================================
  // VÙNG 5 (#120–#149): NAM MỸ & CARIBE
  // ==========================================================================
  {
    id: 'south_america',
    code: 'V5',
    emoji: '🦜',
    name: 'Nam Mỹ & Caribe',
    short: 'Nam Mỹ',
    tagline: 'Rừng Amazon, Machu Picchu & cánh đồng muối',
    grad: 'from-teal-400 via-emerald-500 to-orange-400',
    courtyard: 'from-[#0d2e28] via-[#131d33] to-[#361b17]',
    frameBorder: 'rgba(251, 146, 60, 0.58)',
    districtNames: ['Brazil', 'Peru', 'Argentina', 'Chile', 'Bolivia', 'Ecuador', 'Colombia', 'Caribe Nam'],
    gate: ['🦜', 'Cổng Hộ Chiếu Nam Mỹ', 'Cổng V5', 'Chào mừng Vùng 5 Nam Mỹ & Caribe! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Galapagos', 'Đảo Rùa', 'Đảo rùa khổng lồ! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Carnival', 'Quỹ Nam Mỹ', 'Nhận trọn Quỹ Jackpot giữa điệu nhảy Samba sôi động!'],
    portal: ['🚀', 'Cổng Sao Nam Mỹ', 'Cổng Nam Mỹ', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Nam Á! Sai: về Đảo Rùa!'],
    shrine: ['💎', 'Kho Báu Đảo Caribe', 'Bảo Bối CB', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚞', 'Cáp Treo Đỉnh Andes', 'Tàu Andes', 'Cáp treo xuyên mây đưa bạn vọt +30 ô thẳng sang Nam Á & Trung Đông!'],
    chances: [
      ['🃏', 'Cơ Hội Rừng Amazon', 'CH Amazon', 'Khám phá lá rừng rút 1 lá bài Cơ Hội bí ẩn!'],
      ['🃏', 'Cơ Hội Vịnh Rio', 'CH Rio', 'Rút 1 lá bài Cơ Hội rực rỡ nắng vàng Brazil!']
    ],
    chests: [
      ['🎁', 'Rương Vàng Đế Chế Inca', 'KV Inca', 'Mở rương mặt trời Inca nhận xu và vật phẩm!'],
      ['🎁', 'Rương Cà Phê Andes', 'KV Andes', 'Mở rương hương cà phê thơm lừng nhận quà thưởng!']
    ],
    obstacles: [
      ['🌩️', 'Sấm Rừng Mưa Amazon', 'Sấm Amazon', 'Mưa rừng đổ xuống tán cây! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Dây Leo Rừng Rậm', 'Dây Leo', 'Lưới dây leo chắn đường! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Chim Ưng Khổng Lồ Andes', 'Ưng Andes', 'Chúa tể bầu trời thử tài! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'vi_to_build'],
      ['☄️', 'Bão Muối Uyuni', 'Bão Uyuni', 'Gió trắng thổi qua gương trời! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'translate']
    ],
    props: [
      ['🎉', 'Thành Phố Rio De Janeiro', 'Rio', 'Rio', 'Brazil', 'carnival', '里约', 'Lǐyuē', 'en', 'Thành phố lễ hội rực rỡ nhất hành tinh bên bãi biển Copacabana.'],
      ['🌴', 'Rừng Mưa Amazon', 'Amazon', 'Manaus', 'Brazil', 'rainforest', '雨林', 'Yǔlín', 'both', 'Lá phổi xanh khổng lồ của Trái Đất với hàng triệu loài sinh vật.'],
      ['🏔️', 'Thành Cổ Machu Picchu', 'Machu Picchu', 'Cusco', 'Peru', 'ancient city', '马丘比丘', 'Mǎqiūbǐqiū', 'en', 'Thành phố đá bí ẩn của người Inca nằm lơ lửng trên đỉnh mây.'],
      ['🌈', 'Núi Cầu Vồng Vinicunca', 'Núi Cầu Vồng', 'Cusco', 'Peru', 'rainbow', '彩虹', 'Cǎihóng', 'en', 'Ngọn núi tự nhiên có bảy dải màu khoáng chất rực rỡ.'],
      ['🌊', 'Thác Khổng Lồ Iguazu', 'Iguazu', 'Misiones', 'Argentina', 'waterfall', '大瀑布', 'Dàpùbù', 'en', 'Hệ thống gồm 275 ngọn thác nối tiếp nhau tung bọt trắng xóa.'],
      ['💃', 'Phố Sắc Màu La Boca', 'Buenos Aires', 'Buenos Aires', 'Argentina', 'dance', '跳舞', 'Tiàowǔ', 'en', 'Khu phố những ngôi nhà sơn bảy sắc cầu vồng và điệu Tango.'],
      ['🗿', 'Đảo Tượng Đá Phục Sinh', 'Phục Sinh', 'Rapa Nui', 'Chile', 'stone head', '复活节岛', 'Fùhuójiédǎo', 'en', 'Gần 900 bức tượng đá Moai khổng lồ hướng mắt ra đại dương.'],
      ['🌌', 'Sa Mạc Sao Atacama', 'Atacama', 'Antofagasta', 'Chile', 'stargazing', '星空', 'Xīngkōng', 'zh', 'Nơi bầu trời đêm trong nhất Trái Đất để ngắm Dải Ngân Hà.'],
      ['🪞', 'Cánh Đồng Muối Uyuni', 'Uyuni', 'Potosi', 'Bolivia', 'mirror', '镜子', 'Jìngzi', 'en', 'Tấm gương khổng lồ tự nhiên phản chiếu trọn vẹn bầu trời mây.'],
      ['🦙', 'Hồ Trên Mây Titicaca', 'Titicaca', 'La Paz', 'Bolivia', 'alpaca', '羊驼', 'Yángtuó', 'zh', 'Hồ nước ngọt lớn ở độ cao hơn 3.800m nơi có những chú lạc đà Alpaca.'],
      ['🐢', 'Quần Đảo Galapagos', 'Galapagos', 'Santa Cruz', 'Ecuador', 'turtle', '海龟', 'Hǎiguī', 'en', 'Thiên đường bảo tồn rùa khổng lồ sống hơn 100 tuổi.'],
      ['🧭', 'Đường Xích Đạo Quito', 'Quito', 'Quito', 'Ecuador', 'equator', '赤道', 'Chìdào', 'en', 'Nơi bạn có thể đứng mỗi chân ở một bán cầu Trái Đất.'],
      ['☕', 'Thung Lũng Cà Phê', 'Cocora', 'Quindio', 'Colombia', 'coffee', '咖啡', 'Kāfēi', 'both', 'Nổi tiếng với những cây cọ sáp cao nhất thế giới tới 60m.'],
      ['🎨', 'Phố Hoa Cartagena', 'Cartagena', 'Bolivar', 'Colombia', 'balcony', '阳台', 'Yángtái', 'en', 'Thành phố cổ ban công gỗ tràn ngập hoa giấy sắc hồng.'],
      ['🐷', 'Đảo Biển Hồng Bahamas', 'Bahamas', 'Nassau', 'Bahamas', 'pink beach', '沙滩', 'Shātān', 'en', 'Bãi biển cát hồng phấn độc đáo giữa làn nước xanh ngọc.'],
      ['🚢', 'Kênh Đào Panama', 'Panama', 'Panama City', 'Panama', 'canal', '运河', 'Yùnhé', 'en', 'Con đường thủy kỳ diệu nối liền Đại Tây Dương và Thái Bình Dương.']
    ]
  },

  // ==========================================================================
  // VÙNG 6 (#150–#179): NAM Á & TRUNG ĐÔNG
  // ==========================================================================
  {
    id: 'south_asia_me',
    code: 'V6',
    emoji: '🕌',
    name: 'Nam Á & Trung Đông',
    short: 'Trung Đông',
    tagline: 'Taj Mahal, Dubai, khinh khí cầu & Petra',
    grad: 'from-amber-400 via-orange-500 to-rose-500',
    courtyard: 'from-[#331b0e] via-[#1c132e] to-[#2e1022]',
    frameBorder: 'rgba(251, 191, 36, 0.62)',
    districtNames: ['Ấn Độ', 'Dubai', 'Thổ Nhĩ Kỳ', 'Jordan', 'Ai Cập Cổ', 'Himalaya', 'Maldives', 'Qatar'],
    gate: ['🕌', 'Cổng Hộ Chiếu Trung Đông', 'Cổng V6', 'Chào mừng Vùng 6 Nam Á & Trung Đông! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Maldives', 'Đảo San Hô', 'Nhà gỗ trên biển! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Kho Báu Nghìn Lẻ Một Đêm', 'Quỹ Ả Rập', 'Ôm trọn Quỹ Jackpot lấp lánh đèn thần Aladdin!'],
    portal: ['🚀', 'Cổng Sao Đèn Thần', 'Cổng Ả Rập', 'Giải đúng: +$140 & bay thẳng sang Quảng Trường Châu Phi! Sai: về Đảo San Hô!'],
    shrine: ['💎', 'Chợ Gia Vị & Đèn Thần', 'Bảo Bối ME', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🐪', 'Ga Tàu Sa Mạc Vàng', 'Tàu Sa Mạc', 'Tàu tốc hành sa mạc đưa bạn vọt +30 ô thẳng sang Châu Phi!'],
    chances: [
      ['🃏', 'Cơ Hội Thảm Bay', 'CH Thảm Bay', 'Cưỡi thảm bay rút 1 lá bài Cơ Hội thần kỳ!'],
      ['🃏', 'Cơ Hội Khinh Khí Cầu', 'CH Khí Cầu', 'Bay trên bầu trời Thổ Nhĩ Kỳ rút 1 lá bài Cơ Hội!']
    ],
    chests: [
      ['🎁', 'Rương Đá Quý Agra', 'KV Agra', 'Mở rương đá quý Ấn Độ nhận xu và vật phẩm!'],
      ['🎁', 'Rương Ngọc Trai Dubai', 'KV Dubai', 'Mở rương ngọc trai vịnh Ba Tư nhận quà thưởng!']
    ],
    obstacles: [
      ['🌩️', 'Bão Cát Ả Rập', 'Bão Ả Rập', 'Cát vàng cuộn kín chân trời! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Câu Đố Nhân Sư', 'Nhân Sư', 'Tượng Nhân Sư chặn lối! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'translate'],
      ['🐉', 'Thần Đèn Thử Tài', 'Thần Đèn', 'Thần đèn ra câu đố song ngữ! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Gió Tuyết Everest', 'Gió Everest', 'Lạnh buốt đỉnh cao nhất thế giới! Đúng: thưởng & +1 🛡️ Khiên • Sai: phạt.', 'vi_to_build']
    ],
    props: [
      ['🕌', 'Đền Trắng Taj Mahal', 'Taj Mahal', 'Agra', 'Ấn Độ', 'marble', '泰姬陵', 'Tàijīlíng', 'en', 'Lăng mộ đá cẩm thạch trắng đổi màu dịu dàng theo ánh nắng.'],
      ['🏰', 'Thành Phố Hồng Jaipur', 'Jaipur', 'Rajasthan', 'Ấn Độ', 'pink city', '粉色之城', 'Fěnsè zhī chéng', 'en', 'Thành phố với hàng trăm tòa cung điện sơn màu hồng đất ấm áp.'],
      ['🏙️', 'Tháp Burj Khalifa', 'Burj Khalifa', 'Dubai', 'UAE', 'tallest', '迪拜塔', 'Díbàitǎ', 'en', 'Tòa nhà cao nhất thế giới chạm mốc 828m xuyên qua mây.'],
      ['🌴', 'Đảo Cọ Palm Jumeirah', 'Đảo Cọ', 'Dubai', 'UAE', 'palm island', '棕榈岛', 'Zōnglǚdǎo', 'en', 'Hòn đảo nhân tạo hình cây cọ khổng lồ nhìn thấy từ vũ trụ.'],
      ['🎈', 'Bầu Trời Cappadocia', 'Cappadocia', 'Nevsehir', 'Thổ Nhĩ Kỳ', 'balloon', '热气球', 'Rèqìqiú', 'en', 'Hàng trăm khinh khí cầu đủ sắc màu bay lên mỗi bình minh.'],
      ['🕌', 'Thánh Đường Istanbul', 'Istanbul', 'Istanbul', 'Thổ Nhĩ Kỳ', 'dome', '伊斯坦布尔', 'Yīsītǎnbùěr', 'en', 'Thành phố độc đáo nằm vắt ngang hai châu lục Á và Âu.'],
      ['🏜️', 'Thành Phố Đá Hồng Petra', 'Petra', 'Maan', 'Jordan', 'rose rock', '佩特拉', 'Pèitèlā', 'en', 'Kỳ quan được chạm khắc trực tiếp vào vách núi đá màu hoa hồng.'],
      ['🌊', 'Hồ Nổi Biển Chết', 'Biển Chết', 'Jordan Valley', 'Jordan', 'float', '死海', 'Sǐhǎi', 'en', 'Hồ nước siêu mặn giúp bất kỳ ai cũng dễ dàng nổi lên mặt nước.'],
      ['🔺', 'Kim Tự Tháp Giza', 'Giza', 'Cairo', 'Ai Cập', 'pharaoh', '金字塔', 'Jīnzìtǎ', 'both', 'Kỳ quan cổ đại duy nhất còn đứng vững suốt hơn 4.500 năm.'],
      ['🦁', 'Tượng Đại Nhân Sư', 'Đại Nhân Sư', 'Giza', 'Ai Cập', 'sphinx', '狮身人面', 'Shīshēn rénmiàn', 'en', 'Bức tượng đá khổng lồ thân sư tử canh giữ cao nguyên Giza.'],
      ['🏔️', 'Đỉnh Everest 8.848m', 'Everest', 'Solukhumbu', 'Nepal', 'summit', '珠穆朗玛', 'Zhūmùlǎngmǎ', 'zh', 'Ngọn núi cao nhất hành tinh trên dãy Himalaya hùng vĩ.'],
      ['🚩', 'Thung Lũng Kathmandu', 'Kathmandu', 'Kathmandu', 'Nepal', 'valley', '山谷', 'Shāngǔ', 'en', 'Thủ đô rực rỡ cờ cầu nguyện năm sắc tung bay trong gió núi.'],
      ['🏝️', 'Thiên Đường Maldives', 'Maldives', 'Male', 'Maldives', 'resort', '马尔代夫', 'Mǎěrdàifū', 'en', 'Quốc đảo hơn 1.000 hòn đảo san hô với nước biển trong như pha lê.'],
      ['✨', 'Biển Phát Sáng Vaadhoo', 'Biển Sao', 'Raa Atoll', 'Maldives', 'glowing sea', '荧光海', 'Yíngguānghǎi', 'zh', 'Bãi biển lấp lánh ánh xanh như dải ngân hà về đêm.'],
      ['🏛️', 'Bảo Tàng Hoa Hồng Doha', 'Doha', 'Doha', 'Qatar', 'desert rose', '多哈', 'Duōhā', 'en', 'Kiến trúc lấy cảm hứng từ tinh thể hoa hồng sa mạc tuyệt đẹp.'],
      ['⛺', 'Đồi Cát Đỏ Wadi Rum', 'Wadi Rum', 'Aqaba', 'Jordan', 'red desert', '沙漠', 'Shāmò', 'en', 'Thung lũng sa mạc đỏ đẹp tựa bề mặt hành tinh Sao Hỏa.']
    ]
  },

  // ==========================================================================
  // VÙNG 7 (#180–#209): CHÂU PHI HOANG DÃ
  // ==========================================================================
  {
    id: 'africa',
    code: 'V7',
    emoji: '🦒',
    name: 'Châu Phi Hoang Dã',
    short: 'Châu Phi',
    tagline: 'Safari hươu cao cổ, bao báp & thác Victoria',
    grad: 'from-orange-400 via-amber-500 to-yellow-400',
    courtyard: 'from-[#331a0c] via-[#1f1621] to-[#1f2910]',
    frameBorder: 'rgba(245, 158, 11, 0.62)',
    districtNames: ['Kenya', 'Tanzania', 'Nam Phi', 'Maroc', 'Madagascar', 'Zambia', 'Namibia', 'Sông Nile'],
    gate: ['🦒', 'Cổng Hộ Chiếu Châu Phi', 'Cổng V7', 'Chào mừng Vùng 7 Châu Phi Hoang Dã! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Zanzibar', 'Đảo Gia Vị', 'Hòn đảo gia vị xanh mát! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Mặt Trời', 'Quỹ Châu Phi', 'Nhận trọn Quỹ Jackpot rực rỡ nắng vàng thảo nguyên!'],
    portal: ['🚀', 'Cổng Sao Thảo Nguyên', 'Cổng Phi', 'Giải đúng: +$140 & bay thẳng sang Châu Đại Dương! Sai: về Đảo Gia Vị!'],
    shrine: ['💎', 'Lều Bảo Bối Safari', 'Bảo Bối AF', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚙', 'Ga Xe Safari Siêu Tốc', 'Safari Bus', 'Đoàn xe địa hình đưa bạn vọt +30 ô thẳng sang Châu Đại Dương!'],
    chances: [
      ['🃏', 'Cơ Hội Thảo Nguyên Xanh', 'CH Safari', 'Rút 1 lá bài Cơ Hội giữa bầy hươu cao cổ!'],
      ['🃏', 'Cơ Hội Ốc Đảo Sahara', 'CH Sahara', 'Gặp ốc đảo mát lành và rút 1 lá bài Cơ Hội!']
    ],
    chests: [
      ['🎁', 'Rương Kim Cương Cape', 'KV Cape', 'Mở rương khoáng sản Nam Phi nhận xu và vật phẩm!'],
      ['🎁', 'Rương Trống Rừng Châu Phi', 'KV Trống', 'Mở rương lễ hội âm nhạc nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Cơn Dông Đồng Cỏ', 'Dông Safari', 'Sấm rền trên thảo nguyên! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Bãi Cát Lún Sahara', 'Cát Lún', 'Xe mắc kẹt giữa đồi cát! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Vua Sư Tử Serengeti', 'Vua Sư Tử', 'Chúa sơn lâm thử tài từ vựng! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'image_guess'],
      ['☄️', 'Bão Bụi Kilimanjaro', 'Bão Kili', 'Gió mạnh dưới chân núi! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'translate']
    ],
    props: [
      ['🦒', 'Đồng Cỏ Maasai Mara', 'Maasai', 'Narok', 'Kenya', 'giraffe', '长颈鹿', 'Chángjǐnglù', 'en', 'Thảo nguyên nổi tiếng với những chú hươu cao cổ và ngựa vằn.'],
      ['🦓', 'Công Viên Nairobi', 'Nairobi', 'Nairobi', 'Kenya', 'zebra', '斑马', 'Bānmǎ', 'en', 'Khu bảo tồn hoang dã hiếm hoi nằm sát ngay thủ đô.'],
      ['🏔️', 'Núi Kilimanjaro', 'Kilimanjaro', 'Arusha', 'Tanzania', 'volcano', '火山', 'Huǒshān', 'en', 'Ngọn núi cao nhất Châu Phi có đỉnh tuyết ngay gần xích đạo.'],
      ['🦁', 'Thảo Nguyên Serengeti', 'Serengeti', 'Mara', 'Tanzania', 'lion', '狮子', 'Shīzi', 'both', 'Nơi diễn ra cuộc di cư vĩ đại của hàng triệu loài thú mỗi năm.'],
      ['⛰️', 'Núi Bàn Cape Town', 'Cape Town', 'Cape Town', 'Nam Phi', 'table mountain', '开普敦', 'Kāipǔdūn', 'en', 'Ngọn núi có đỉnh phẳng lì như mặt bàn phủ mây trắng.'],
      ['🐧', 'Bãi Chim Cánh Cụt Boulders', 'Boulders', 'Simon Town', 'Nam Phi', 'penguin', '企鹅', 'Qǐé', 'en', 'Bãi biển nơi những chú chim cánh cụt nhỏ dạo chơi ngay trên cát.'],
      ['💙', 'Thành Phố Xanh Chefchaouen', 'Phố Xanh', 'Tangier', 'Maroc', 'blue alley', '蓝色小镇', 'Lánsè xiǎozhèn', 'en', 'Mọi con hẻm và bậc thang đều sơn màu xanh da trời mộng mơ.'],
      ['🏮', 'Chợ Đêm Marrakech', 'Marrakech', 'Marrakech', 'Maroc', 'market', '市场', 'Shìchǎng', 'en', 'Khu chợ rực rỡ đèn đồng, thảm dệt tay và nước cam tươi.'],
      ['🌳', 'Đại Lộ Cây Bao Báp', 'Bao Báp', 'Morondava', 'Madagascar', 'baobab', '猴面包树', 'Hóumiànbāoshù', 'en', 'Hàng cây bao báp khổng lồ thân tròn hơn 800 năm tuổi.'],
      ['🐒', 'Rừng Vượn Cáo Lemur', 'Lemur', 'Andasibe', 'Madagascar', 'lemur', '狐猴', 'Húhóu', 'en', 'Ngôi nhà độc nhất trên thế giới của loài vượn cáo đuôi sọc.'],
      ['🌊', 'Thác Khói Victoria', 'Victoria', 'Livingstone', 'Zambia', 'thunder', '维多利亚', 'Wéiduōlìyà', 'en', 'Bức màn nước rộng 1,7 km tung bọt mây cao hàng trăm mét.'],
      ['🦛', 'Sông Zambezi Xanh', 'Zambezi', 'Kariba', 'Zambia', 'hippo', '河马', 'Hémǎ', 'en', 'Dòng sông lớn thứ tư Châu Phi nơi đàn hà mã thích ngâm mình.'],
      ['🏜️', 'Đồi Cát Đỏ Sossusvlei', 'Sossusvlei', 'Namib', 'Namibia', 'sand dune', '沙丘', 'Shāqiū', 'en', 'Những cồn cát màu cam rực cao nhất thế giới tới hơn 325m.'],
      ['🦩', 'Đầm Hồng Hạc Walvis', 'Hồng Hạc', 'Erongo', 'Namibia', 'flamingo', '火烈鸟', 'Huǒlièniǎo', 'zh', 'Hàng nghìn chú chim hồng hạc đậu kín mặt đầm tạo sắc hồng tươi.'],
      ['⛵', 'Du Thuyền Sông Nile', 'Sông Nile', 'Luxor', 'Ai Cập', 'sailboat', '尼罗河', 'Níluóhé', 'both', 'Một trong những dòng sông dài nhất hành tinh nuôi dưỡng Ai Cập.'],
      ['🏛️', 'Thung Lũng Đền Luxor', 'Luxor', 'Luxor', 'Ai Cập', 'pillar', '神殿', 'Shéndiàn', 'en', 'Bảo tàng ngoài trời khổng lồ với hàng cột đá chạm chữ tượng hình.']
    ]
  },

  // ==========================================================================
  // VÙNG 8 (#210–#239): CHÂU ĐẠI DƯƠNG & BIỂN SÂU
  // ==========================================================================
  {
    id: 'oceania',
    code: 'V8',
    emoji: '🐨',
    name: 'Đại Dương & Úc',
    short: 'Đại Dương',
    tagline: 'Sydney, Koala, san hô & thành phố biển sâu',
    grad: 'from-cyan-400 via-blue-500 to-teal-400',
    courtyard: 'from-[#0b2640] via-[#0b1838] to-[#0a2f36]',
    frameBorder: 'rgba(34, 211, 238, 0.62)',
    districtNames: ['Sydney', 'Melbourne', 'Rạn San Hô', 'New Zealand', 'Hawaii', 'Fiji', 'Tahiti', 'Atlantis'],
    gate: ['🐨', 'Cổng Hộ Chiếu Đại Dương', 'Cổng V8', 'Chào mừng Vùng 8 Đại Dương & Úc! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Koala', 'Đảo Koala', 'Vườn khuynh diệp thơm mát! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Kho Báu Vịnh San Hô', 'Quỹ Biển Xanh', 'Nhận trọn Quỹ Jackpot ngọc trai sáng lấp lánh đáy biển!'],
    portal: ['🚀', 'Cổng Sao Đại Dương', 'Cổng Biển', 'Giải đúng: +$140 & bay thẳng sang Vương Quốc Cổ Tích! Sai: về Đảo Koala!'],
    shrine: ['💎', 'Đền Ngọc Trai Atlantis', 'Bảo Bối OC', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['⛴️', 'Tàu Ngầm Phá Sóng', 'Tàu Ngầm', 'Tàu ngầm kính đưa bạn vọt +30 ô thẳng sang Bắc Cực & Cổ Tích!'],
    chances: [
      ['🃏', 'Cơ Hội Cảng Sydney', 'CH Sydney', 'Cánh buồm trắng mang đến 1 lá bài Cơ Hội mới!'],
      ['🃏', 'Cơ Hội Sóng Hawaii', 'CH Hawaii', 'Lướt sóng rút 1 lá bài Cơ Hội mát lạnh!']
    ],
    chests: [
      ['🎁', 'Rương Vỏ Sò San Hô', 'KV San Hô', 'Mở vỏ sò khổng lồ nhận ngọc trai, xu và khiên!'],
      ['🎁', 'Rương Thuyền Trưởng', 'KV Hải Đảo', 'Mở rương kho báu hải đảo nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Sóng Thần Ngữ Âm', 'Sóng Thần', 'Đợt sóng lớn ập tới! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Bạch Tuộc Đáy Biển', 'Bạch Tuộc', 'Xúc tu khổng lồ giữ tàu! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Cá Mập Vệ Binh San Hô', 'Cá Mập', 'Thử thách kho báu đại dương! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Xoáy Nước Thái Bình', 'Xoáy Nước', 'Vòng xoáy xanh biếc! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'vi_to_build']
    ],
    props: [
      ['🎭', 'Nhà Hát Con Sò Sydney', 'Sydney', 'Sydney', 'Úc', 'opera house', '悉尼歌剧院', 'Xīní gējùyuàn', 'en', 'Biểu tượng kiến trúc hình những cánh buồm trắng căng gió.'],
      ['🐨', 'Vịnh Gấu Túi Koala', 'Koala', 'Brisbane', 'Úc', 'koala', '考拉', 'Kǎolā', 'en', 'Những chú gấu túi dễ thương thích ngủ trên cành bạch đàn.'],
      ['🦘', 'Đường Biển Great Ocean', 'Melbourne', 'Victoria', 'Úc', 'kangaroo', '袋鼠', 'Dàishǔ', 'en', 'Cung đường ven biển tuyệt đẹp nơi chuột túi nhảy trên cỏ.'],
      ['🪨', 'Khối Đá Đỏ Uluru', 'Uluru', 'Northern', 'Úc', 'monolith', '乌鲁鲁', 'Wūlǔlǔ', 'en', 'Khối sa thạch khổng lồ tỏa sáng màu đỏ rực mỗi lúc hoàng hôn.'],
      ['🐠', 'Rạn San Hô Great Barrier', 'San Hô', 'Queensland', 'Úc', 'coral reef', '珊瑚礁', 'Shānhújiāo', 'both', 'Rạn san hô lớn nhất hành tinh với hàng nghìn loài cá sắc màu.'],
      ['🐳', 'Vịnh Cá Voi Xanh', 'Cá Voi', 'Hervey Bay', 'Úc', 'whale', '鲸鱼', 'Jīngyú', 'en', 'Điểm dừng chân vui đùa của những chú cá voi lưng gù hiền lành.'],
      ['🏡', 'Ngôi Làng Hobbiton', 'Hobbiton', 'Matamata', 'New Zealand', 'cottage', '小屋', 'Xiǎowū', 'en', 'Ngôi làng cỏ xanh với những cánh cửa tròn tí hon cực dễ thương.'],
      ['✨', 'Hang Đom Đóm Waitomo', 'Waitomo', 'Waikato', 'New Zealand', 'glowworm', '萤火虫', 'Yínghuǒchóng', 'zh', 'Trần hang đá lấp lánh hàng vạn đốm sáng xanh như bầu trời sao.'],
      ['🌺', 'Bãi Biển Waikiki', 'Hawaii', 'Honolulu', 'Mỹ', 'surfing', '夏威夷', 'Xiàwēiyí', 'en', 'Thiên đường lướt sóng với vòng hoa sứ thơm ngát.'],
      ['🌋', 'Núi Lửa Xanh Maui', 'Maui', 'Hawaii', 'Mỹ', 'sunrise', '日出', 'Rìchū', 'en', 'Đỉnh núi ngắm biển mây đón ánh mặt trời mọc tuyệt mỹ.'],
      ['🏝️', 'Đảo Nụ Cười Fiji', 'Fiji', 'Suva', 'Fiji', 'coconut', '椰子', 'Yēzi', 'en', 'Quần đảo rợp bóng dừa với bãi cát trắng trải dài vô tận.'],
      ['🤿', 'Đầm Sứa Vàng Palau', 'Palau', 'Koror', 'Palau', 'jellyfish', '水母', 'Shuǐmǔ', 'zh', 'Hồ nước kỳ diệu nơi hàng triệu chú sứa vàng bơi lội êm đềm.'],
      ['🌊', 'Vịnh Ngọc Bora Bora', 'Bora Bora', 'Tahiti', 'Polynesia', 'turquoise', '碧绿', 'Bìlǜ', 'en', 'Hòn đảo núi lửa bao quanh bởi hồ nước xanh ngọc trong vắt.'],
      ['🐚', 'Bờ Biển Ngọc Trai Đen', 'Tahiti', 'Papeete', 'Polynesia', 'pearl', '珍珠', 'Zhēnzhū', 'zh', 'Nơi nuôi cấy những viên ngọc trai lấp lánh sắc cầu vồng.'],
      ['🧜', 'Cung Điện Pha Lê Biển', 'Atlantis', 'Đáy Biển', 'Huyền Thoại', 'mermaid', '美人鱼', 'Měirényú', 'both', 'Thành phố mái vòm kính lung linh dưới ánh san hô phát sáng.'],
      ['⚓', 'Thư Viện Hải Đồ Cổ', 'Hải Đồ', 'Đáy Biển', 'Huyền Thoại', 'compass', '指南针', 'Zhǐnánzhēn', 'both', 'Kho lưu giữ bản đồ kho báu của 7 đại dương trên Trái Đất.']
    ]
  },

  // ==========================================================================
  // VÙNG 9 (#240–#269): BẮC CỰC & VƯƠNG QUỐC CỔ TÍCH
  // ==========================================================================
  {
    id: 'arctic_fairy',
    code: 'V9',
    emoji: '🦄',
    name: 'Bắc Cực & Cổ Tích',
    short: 'Cổ Tích',
    tagline: 'Cực quang, làng Santa & vương quốc kẹo ngọt',
    grad: 'from-emerald-300 via-cyan-400 to-violet-500',
    courtyard: 'from-[#102d3a] via-[#17123d] to-[#271142]',
    frameBorder: 'rgba(167, 139, 250, 0.62)',
    districtNames: ['Iceland', 'Na Uy', 'Phần Lan', 'Nam Cực', 'Kẹo Ngọt', 'Mây Trắng', 'Pha Lê', 'Thần Thoại'],
    gate: ['🦄', 'Cổng Hộ Chiếu Cổ Tích', 'Cổng V9', 'Chào mừng Vùng 9 Bắc Cực & Cổ Tích! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Tuyết', 'Đảo Tuyết', 'Nhà tuyết Igloo ấm áp! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Quảng Trường Cực Quang', 'Quỹ Cổ Tích', 'Nhận trọn Quỹ Jackpot dưới dải cực quang xanh tím!'],
    portal: ['🚀', 'Cổng Sao Cực Quang', 'Cổng Bắc Cực', 'Giải đúng: +$140 & bay thẳng lên Dải Ngân Hà! Sai: về Đảo Tuyết!'],
    shrine: ['💎', 'Tiệm Kẹo Phép Thuật', 'Bảo Bối CT', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🛸', 'Tàu Phá Băng Bắc Cực', 'Tàu Phá Băng', 'Đoàn tàu phát sáng đưa bạn vọt +30 ô lên Dải Ngân Hà!'],
    chances: [
      ['🃏', 'Cơ Hội Cực Quang', 'CH Cực Quang', 'Hứng ánh sao cực quang rút 1 lá bài Cơ Hội!'],
      ['🃏', 'Cơ Hội Tuần Lộc', 'CH Tuần Lộc', 'Ông già Noel tặng bạn 1 lá bài Cơ Hội bất ngờ!']
    ],
    chests: [
      ['🎁', 'Rương Quà Làng Santa', 'KV Santa', 'Mở hộp quà Giáng Sinh khổng lồ nhận xu và vật phẩm!'],
      ['🎁', 'Rương Kẹo Bông Gòn', 'KV Kẹo Bông', 'Mở rương kẹo ngọt nhận quà bất ngờ!']
    ],
    obstacles: [
      ['🌩️', 'Bão Tuyết Bắc Cực', 'Bão Tuyết', 'Bông tuyết bay mù mịt! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Mặt Băng Trơn Trượt', 'Băng Trơn', 'Trượt dài trên hồ băng! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Rồng Băng Pha Lê', 'Rồng Băng', 'Rồng tuyết thử tài Hán tự! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Sương Phép Rừng Thần', 'Sương Phép', 'Màn sương tím huyền bí! Đúng: thưởng & +1 🛡️ Khiên • Sai: nộp phạt.', 'translate']
    ],
    props: [
      ['♨️', 'Hồ Xanh Blue Lagoon', 'Iceland', 'Grindavik', 'Iceland', 'hot spring', '温泉', 'Wēnquán', 'en', 'Suối nước khoáng nóng màu xanh sữa nghi ngút giữa trời tuyết.'],
      ['🌌', 'Bầu Trời Cực Quang', 'Cực Quang', 'Reykjavik', 'Iceland', 'aurora', '极光', 'Jíguāng', 'both', 'Những dải lụa ánh sáng xanh tím nhảy múa trên trời đêm.'],
      ['🏔️', 'Vịnh Hẹp Geiranger', 'Na Uy', 'More', 'Na Uy', 'fjord', '峡湾', 'Xiáwān', 'en', 'Vịnh biển xanh thẳm uốn lượn giữa những vách núi thác đổ.'],
      ['🏘️', 'Đảo Nhà Đỏ Lofoten', 'Lofoten', 'Nordland', 'Na Uy', 'cabin', '木屋', 'Mùwū', 'en', 'Những ngôi nhà gỗ đỏ ấm cúng dưới đỉnh núi tuyết nhọn.'],
      ['🎅', 'Làng Ông Già Noel', 'Làng Santa', 'Rovaniemi', 'Phần Lan', 'Santa Claus', '圣诞老人', 'Shèngdàn lǎorén', 'both', 'Ngôi làng quanh năm phủ tuyết ngay trên Vòng Bắc Cực.'],
      ['🦌', 'Thảo Nguyên Tuần Lộc', 'Tuần Lộc', 'Lapland', 'Phần Lan', 'reindeer', '驯鹿', 'Xùnlù', 'en', 'Những chú tuần lộc đáng yêu kéo xe trượt tuyết dưới ánh sao.'],
      ['🧊', 'Lâu Đài Băng Nam Cực', 'Nam Cực', 'Ross Sea', 'Nam Cực', 'glacier', '冰川', 'Bīngchuān', 'en', 'Những tảng băng trôi xanh biếc lấp lánh dưới nắng cực.'],
      ['🐻‍❄️', 'Vịnh Gấu Trắng Greenland', 'Greenland', 'Ilulissat', 'Greenland', 'polar bear', '北极熊', 'Běijíxióng', 'zh', 'Hòn đảo lớn nhất thế giới phủ đầy băng tuyết trắng muốt.'],
      ['🍭', 'Rừng Kẹo Mút Cầu Vồng', 'Rừng Kẹo', 'Xứ Ngọt', 'Cổ Tích', 'lollipop', '棒棒糖', 'Bàngbàngtáng', 'both', 'Khu rừng nơi mọi tán cây đều làm từ kẹo mút dâu và bạc hà.'],
      ['🧁', 'Tháp Bánh Kem Mochi', 'Bánh Mochi', 'Xứ Ngọt', 'Cổ Tích', 'cupcake', '蛋糕', 'Dàngāo', 'zh', 'Tòa tháp bánh kem mềm mịn rắc đầy cốm sao lấp lánh.'],
      ['☁️', 'Lâu Đài Mây Bồng Bềnh', 'Lâu Đài Mây', 'Tầng Mây', 'Cổ Tích', 'cloud', '白云', 'Báiyún', 'both', 'Cung điện trắng tinh nằm êm ái trên biển mây hồng phấn.'],
      ['🌈', 'Cầu Vồng Bảy Sắc', 'Cầu Vồng', 'Tầng Mây', 'Cổ Tích', 'magic bridge', '彩虹桥', 'Cǎihóngqiáo', 'zh', 'Cây cầu ánh sáng nối liền hai hòn đảo bay trên bầu trời.'],
      ['💎', 'Động Pha Lê Ngôi Sao', 'Pha Lê', 'Xứ Ánh Sáng', 'Cổ Tích', 'crystal', '水晶', 'Shuǐjīng', 'both', 'Hang động phát ra tiếng nhạc leng keng khi gió thổi qua pha lê.'],
      ['📚', 'Thư Viện Sách Biết Bay', 'Thư Viện Bay', 'Xứ Ánh Sáng', 'Cổ Tích', 'magic book', '魔法书', 'Mófǎshū', 'both', 'Hàng nghìn cuốn sách song ngữ tự mở cánh bay kể chuyện.'],
      ['🦄', 'Thung Lũng Kỳ Lân', 'Kỳ Lân', 'Xứ Thần', 'Cổ Tích', 'unicorn', '独角兽', 'Dújiǎoshòu', 'both', 'Khu vườn hoa oải hương nơi đàn kỳ lân bé xíu vui đùa.'],
      ['🧚', 'Khu Rừng Đèn Đom Đóm', 'Rừng Tiên', 'Xứ Thần', 'Cổ Tích', 'fairy', '精灵', 'Jīnglíng', 'en', 'Ngôi làng nấm phát sáng của các tiên nhỏ yêu thích học hỏi.']
    ]
  },

  // ==========================================================================
  // VÙNG 10 (#270–#299): DẢI NGÂN HÀ VŨ TRỤ
  // ==========================================================================
  {
    id: 'galaxy',
    code: 'V10',
    emoji: '🌌',
    name: 'Dải Ngân Hà Vũ Trụ',
    short: 'Ngân Hà',
    tagline: 'Mặt Trăng, Sao Hỏa, Sao Thổ & Cung Điện Sao',
    grad: 'from-fuchsia-400 via-purple-500 to-amber-300',
    courtyard: 'from-[#281145] via-[#0e0c2e] to-[#2e1430]',
    frameBorder: 'rgba(253, 224, 71, 0.72)',
    districtNames: ['Quỹ Đạo', 'Mặt Trăng', 'Sao Hỏa', 'Sao Mộc', 'Sao Thổ', 'Hành Tinh Xanh', 'Tinh Vân', 'Hoàng Kim'],
    gate: ['🌌', 'Cổng Hộ Chiếu Ngân Hà', 'Cổng V10', 'Chào mừng Vùng 10 cuối cùng — Dải Ngân Hà! Đi qua +$180, dừng đúng ô +$260 & +1 🛡️!'],
    island: ['🌀', 'Đảo Đọc Sách Không Trọng Lực', 'Đảo ISS', 'Đọc sách lơ lửng! Bị phạt: giải 1 câu, dùng 🎫 VIP hoặc trả $100 để thoát!'],
    park: ['🎡', 'Kho Báu Đại Ngân Hà', 'Quỹ Ngân Hà', 'Nhận trọn Quỹ Jackpot kim cương vũ trụ rực rỡ nhất!'],
    portal: ['🚀', 'Cổng Thời Không GO', 'Cổng GO', 'Giải đúng: +$140 & bay thẳng về Quảng Trường Châu Âu (qua GO)! Sai: về Đảo ISS!'],
    shrine: ['💎', 'Trạm Bảo Bối Vũ Trụ', 'Bảo Bối V10', 'Chọn miễn phí +$180, +1 ⚡ Ma Thuật, +1 🛡️ Khiên hoặc +1 🎫 VIP!'],
    station: ['🚀', 'Tàu Con Thoi Xuyên Vòng', 'Tàu Con Thoi', 'Tên lửa đưa bạn vọt +30 ô hoàn thành vòng 300 ô về Châu Âu!'],
    chances: [
      ['🃏', 'Cơ Hội Sao Băng Rơi', 'CH Sao Băng', 'Ước 1 điều và rút lá bài Cơ Hội vũ trụ!'],
      ['🃏', 'Cơ Hội Hố Sâu Ánh Sáng', 'CH Ánh Sáng', 'Rút 1 lá bài Cơ Hội xuyên không gian!']
    ],
    chests: [
      ['🎁', 'Rương Thiên Thạch Vàng', 'KV Thiên Thạch', 'Mở rương quặng sao lấp lánh nhận thưởng khủng!'],
      ['🎁', 'Rương Phi Hành Gia', 'KV Phi Hành', 'Mở hộp tiếp tế vũ trụ nhận xu và khiên!']
    ],
    obstacles: [
      ['🌩️', 'Bão Từ Mặt Trời', 'Bão Mặt Trời', 'Tia sáng mặt trời bùng nổ! Đúng: thưởng & +2 ô • Sai: phạt & -2 ô.', 'mcq'],
      ['🕸️', 'Trường Trọng Lực Lạ', 'Trọng Lực', 'Tàu chậm lại trong quỹ đạo! Đúng: thưởng • Sai: phạt & nghỉ 1 lượt.', 'scramble'],
      ['🐉', 'Rồng Tinh Vân Hoàng Kim', 'Rồng Tinh Vân', 'Trùm cuối vũ trụ thử tài! Đúng: +1 cấp nhà & thưởng • Sai: nộp phạt.', 'write_hanzi'],
      ['☄️', 'Mưa Thiên Thạch Orion', 'Mưa Sao Băng', 'Hàng trăm mảnh sao bay qua! Đúng: thưởng & +1 🛡️ Khiên • Sai: phạt.', 'vi_to_build']
    ],
    props: [
      ['🛰️', 'Trạm Vũ Trụ Quốc Tế', 'Trạm ISS', 'Quỹ Đạo', 'Vũ Trụ', 'space station', '空间站', 'Kōngjiānzhàn', 'both', 'Phòng thí nghiệm bay quanh Trái Đất 16 vòng mỗi ngày.'],
      ['🔭', 'Kính Thiên Văn Webb', 'Kính Webb', 'Quỹ Đạo', 'Vũ Trụ', 'telescope', '望远镜', 'Wàngyuǎnjìng', 'both', 'Chiếc gương vàng khổng lồ chụp ảnh những ngôi sao xa xôi nhất.'],
      ['🌙', 'Thành Phố Mặt Trăng', 'Mặt Trăng', 'Luna', 'Vũ Trụ', 'moon', '月亮', 'Yuèliàng', 'both', 'Căn cứ mái vòm lấp lánh nhìn thẳng về Trái Đất xanh.'],
      ['🐇', 'Vườn Thỏ Ngọc Quảng Hàn', 'Thỏ Ngọc', 'Luna', 'Vũ Trụ', 'moon rabbit', '玉兔', 'Yùtù', 'zh', 'Khu vườn quế thơm nơi chú thỏ ngọc trồng cây tri thức.'],
      ['🔴', 'Căn Cứ Đỏ Sao Hỏa', 'Sao Hỏa', 'Mars', 'Vũ Trụ', 'Mars', '火星', 'Huǒxīng', 'both', 'Hành tinh đỏ nơi những chú robot tự hành đang khám phá.'],
      ['🌋', 'Đỉnh Olympus Sao Hỏa', 'Olympus', 'Mars', 'Vũ Trụ', 'giant peak', '奥林匹斯', 'Àolínpǐsī', 'en', 'Ngọn núi lửa lớn nhất Hệ Mặt Trời, cao gấp 2,5 lần Everest.'],
      ['🟠', 'Biển Mây Sao Mộc', 'Sao Mộc', 'Jupiter', 'Vũ Trụ', 'Jupiter', '木星', 'Mùxīng', 'both', 'Hành tinh lớn nhất Hệ Mặt Trời với những dải mây xoáy kỳ ảo.'],
      ['🧊', 'Mặt Trăng Băng Europa', 'Europa', 'Jupiter', 'Vũ Trụ', 'icy moon', '木卫二', 'Mùwèièr', 'en', 'Mặt trăng phủ băng ẩn chứa cả một đại dương ấm bên dưới.'],
      ['🪐', 'Vành Đai Sao Thổ', 'Sao Thổ', 'Saturn', 'Vũ Trụ', 'Saturn', '土星', 'Tǔxīng', 'both', 'Chiếc vòng khổng lồ tuyệt đẹp kết từ hàng tỷ viên băng sáng.'],
      ['🌕', 'Trạm Bầu Trời Titan', 'Titan', 'Saturn', 'Vũ Trụ', 'golden sky', '泰坦', 'Tàitǎn', 'en', 'Mặt trăng duy nhất có bầu khí quyển dày màu hổ phách.'],
      ['🩵', 'Sao Thiên Vương Ngọc', 'Thiên Vương', 'Uranus', 'Vũ Trụ', 'Uranus', '天王星', 'Tiānwángxīng', 'zh', 'Hành tinh băng màu xanh ngọc bích quay nghiêng độc đáo.'],
      ['🔵', 'Sao Hải Vương Xanh', 'Hải Vương', 'Neptune', 'Vũ Trụ', 'Neptune', '海王星', 'Hǎiwángxīng', 'zh', 'Hành tinh xa nhất với sắc xanh đại dương sâu thẳm.'],
      ['🌠', 'Tinh Vân Orion Rực Rỡ', 'Orion', 'Ngân Hà', 'Vũ Trụ', 'nebula', '星云', 'Xīngyún', 'both', 'Chiếc nôi rực rỡ nơi hàng nghìn ngôi sao mới chào đời.'],
      ['☄️', 'Đuôi Sao Chổi Halley', 'Sao Chổi', 'Ngân Hà', 'Vũ Trụ', 'comet', '彗星', 'Huìxīng', 'both', 'Ngôi sao băng khổng lồ kéo theo dải đuôi ánh sáng dài triệu km.'],
      ['☀️', 'Đài Năng Lượng Mặt Trời', 'Mặt Trời', 'Trung Tâm', 'Vũ Trụ', 'sunshine', '太阳', 'Tàiyáng', 'both', 'Nguồn sáng ấm áp mang lại sự sống cho cả Hệ Mặt Trời.'],
      ['👑', 'Cung Điện Đại Ngân Hà', 'Ngân Hà', 'Trung Tâm', 'Vũ Trụ', 'galaxy', '银河', 'Yínhé', 'both', 'Kỳ quan vĩ đại nhất ở ô #299 — biểu tượng đỉnh cao của Tỉ Phú Vũ Trụ!']
    ]
  }
];

function buildGrand300Data() {
  const realms = [];
  const districts = {};
  const tiles = new Array(GRAND_BOARD_TOTAL);

  REALM_BLUEPRINTS.forEach((bp, realmIdx) => {
    const startId = realmIdx * REALM_SIZE;
    const endId = startId + REALM_SIZE - 1;
    const realmDistrictIds = [];

    realms.push({
      index: realmIdx,
      id: bp.id,
      code: bp.code,
      emoji: bp.emoji,
      name: bp.name,
      short: bp.short,
      tagline: bp.tagline,
      grad: bp.grad,
      courtyard: bp.courtyard,
      frameBorder: bp.frameBorder,
      startId,
      endId,
      islandId: startId + 8,
      parkId: startId + 15,
      portalId: startId + 23,
      stationId: startId + 21,
      districtIds: realmDistrictIds
    });

    const place = (localIdx, obj) => {
      const id = startId + localIdx;
      const { r, c } = REALM_PERIMETER_COORDS[localIdx];
      tiles[id] = {
        id,
        realmIdx,
        realmId: bp.id,
        localIdx,
        r,
        c,
        ...obj
      };
    };

    // 4 Corners
    place(0, { type: idIsGrandGo(startId) ? 'go' : 'gate', emoji: bp.gate[0], name: bp.gate[1], short: bp.gate[2], desc: bp.gate[3] });
    place(8, { type: 'island', emoji: bp.island[0], name: bp.island[1], short: bp.island[2], desc: bp.island[3] });
    place(15, { type: 'park', emoji: bp.park[0], name: bp.park[1], short: bp.park[2], desc: bp.park[3] });
    place(23, { type: 'portal', emoji: bp.portal[0], name: bp.portal[1], short: bp.portal[2], desc: bp.portal[3], mode: MODE_CYCLE[(realmIdx + 5) % MODE_CYCLE.length] });

    // 1 Shrine & 1 Express Station
    place(6, { type: 'shrine', emoji: bp.shrine[0], name: bp.shrine[1], short: bp.shrine[2], desc: bp.shrine[3] });
    place(21, { type: 'station', emoji: bp.station[0], name: bp.station[1], short: bp.station[2], desc: bp.station[3], mode: MODE_CYCLE[(realmIdx + 2) % MODE_CYCLE.length] });

    // 2 Chance & 2 Chest
    bp.chances.forEach((ch, idx) => {
      place(CHANCE_LOCAL_SLOTS[idx], { type: 'chance', emoji: ch[0], name: ch[1], short: ch[2], desc: ch[3] });
    });
    bp.chests.forEach((ct, idx) => {
      place(CHEST_LOCAL_SLOTS[idx], { type: 'chest', emoji: ct[0], name: ct[1], short: ct[2], desc: ct[3] });
    });

    // 4 Obstacles
    bp.obstacles.forEach((ob, obsIdx) => {
      const reward = 75 + realmIdx * 12 + obsIdx * 20;
      const penalty = 70 + realmIdx * 10 + obsIdx * 18;
      const extra =
        obsIdx === 0 ? { moveWin: 2, moveLose: -2 } :
        obsIdx === 1 ? { skipOnLose: true } :
        obsIdx === 2 ? { freeUpgradeOnWin: true } :
        { shieldOnWin: true };
      place(OBSTACLE_LOCAL_SLOTS[obsIdx], {
        type: 'obstacle',
        emoji: ob[0],
        name: ob[1],
        short: ob[2],
        desc: `${ob[3]} (+$${reward} / -$${penalty})`,
        mode: ob[4],
        reward,
        penalty,
        ...extra
      });
    });

    // 8 Paired Districts × 2 Properties = 16 Unique Properties
    bp.districtNames.forEach((dName, dIdx) => {
      const distId = `${bp.id}_d${dIdx + 1}`;
      const [slotA, slotB] = DISTRICT_LOCAL_SLOTS[dIdx];
      const palette = DISTRICT_COLORS[dIdx];
      const pairIds = [startId + slotA, startId + slotB];
      realmDistrictIds.push(distId);
      districts[distId] = {
        id: distId,
        realmIdx,
        name: dName,
        bar: palette.bar,
        text: palette.text,
        dot: palette.dot,
        tiles: pairIds
      };

      [0, 1].forEach((sIdx) => {
        const raw = bp.props[dIdx * 2 + sIdx];
        const rawPrice = 140 + realmIdx * 18 + dIdx * 22 + sIdx * 20;
        const price = Math.round(rawPrice / 10) * 10;
        const baseRent = Math.max(35, Math.round((price * 0.28) / 5) * 5);
        const buildCost = Math.max(70, Math.round((price * 0.5) / 10) * 10);
        const mode = MODE_CYCLE[(realmIdx * 3 + dIdx + sIdx) % MODE_CYCLE.length];
        place(sIdx === 0 ? slotA : slotB, {
          type: 'property',
          district: distId,
          emoji: raw[0],
          name: raw[1],
          short: raw[2],
          city: raw[3],
          country: raw[4],
          en: raw[5],
          zh: raw[6],
          pinyin: raw[7],
          langHint: raw[8],
          fact: raw[9],
          desc: raw[9],
          price,
          baseRent,
          buildCost,
          mode
        });
      });
    });
  });

  return { realms, districts, tiles };
}

function idIsGrandGo(id) {
  return id === 0;
}

const BUILT = buildGrand300Data();

export const MONOPOLY_GRAND_REALMS = BUILT.realms;
export const MONOPOLY_GRAND_DISTRICTS = BUILT.districts;
export const MONOPOLY_GRAND_300_TILES = BUILT.tiles;

export const MONOPOLY_GRAND_RIVALS = [
  { id: 'mochi', name: 'Mèo Mochi', emoji: '🐱', level: 'Dễ', targetWealth: 4500, maxTurns: 24, buyChance: 0.64, upgradeChance: 0.42, solveChance: 0.66, grad: 'from-pink-400 to-rose-500', desc: 'Dễ thương, hiền lành • Hợp du lịch vòng quanh 300 ô' },
  { id: 'fox', name: 'Cáo Bạch Kim', emoji: '🦊', level: 'Vừa', targetWealth: 6200, maxTurns: 30, buyChance: 0.8, upgradeChance: 0.64, solveChance: 0.78, grad: 'from-cyan-400 to-indigo-500', desc: 'Nhanh trí, biết đi Ga Cao Tốc & săn quận độc quyền' },
  { id: 'dragon', name: 'Rồng Tỉ Phú', emoji: '🐉', level: 'Khó', targetWealth: 8200, maxTurns: 36, buyChance: 0.92, upgradeChance: 0.8, solveChance: 0.88, grad: 'from-amber-400 to-rose-600', desc: 'Cao thủ Đại Hành Trình • Thưởng XP & Xu siêu lớn!' }
];

export const MONOPOLY_GRAND_EXTRA_CARDS = [
  // 6 Extra Chance cards
  { id: 'gc_passport', deck: 'chance', emoji: '🛂', title: 'Hộ Chiếu Vàng Thế Giới', text: 'Nhận ngay +$200 tiền thưởng du lịch & +1 🎲 Xúc Xắc Ma Thuật!', effect: 'cash_and_dice', cash: 200 },
  { id: 'gc_warp', deck: 'chance', emoji: '✈️', title: 'Chuyến Bay Hạng Nhất', text: 'Bay vọt tiến thẳng +12 ô về phía trước & thưởng +$120!', effect: 'warp_forward', cash: 120, steps: 12 },
  { id: 'gc_jet', deck: 'chance', emoji: '🛸', title: 'Bước Nhảy Liên Vùng', text: 'Dịch chuyển thẳng tới Cổng Vùng kế tiếp & nhận +$180!', effect: 'goto_next_realm', cash: 180 },
  { id: 'gc_storm', deck: 'chance', emoji: '🌪️', title: 'Phí Bảo Hiểm Hành Lý', text: 'Đóng -$120 vào Quỹ Kho Báu Jackpot.', effect: 'tax', cash: -120 },
  { id: 'gc_aegis', deck: 'chance', emoji: '🛡️', title: 'Khiên Pha Lê Ngân Hà', text: 'Nhận 1 🛡️ Khiên Miễn Thuê & thưởng +$90!', effect: 'shield', cash: 90 },
  { id: 'gc_wind', deck: 'chance', emoji: '💨', title: 'Cơn Gió Đẩy Đối Thủ', text: 'Thổi đối thủ lùi 5 ô & thưởng +$100!', effect: 'push_rival', cash: 100, steps: 5 },
  // 6 Extra Chest cards
  { id: 'gk_unesco', deck: 'chest', emoji: '🏆', title: 'Giải Di Sản UNESCO', text: 'Nhận học bổng khám phá 300 kỳ quan: +$280!', effect: 'cash', cash: 280 },
  { id: 'gk_photo', deck: 'chest', emoji: '📸', title: 'Triển Lãm Ảnh Toàn Cầu', text: 'Mỗi ô đất bạn sở hữu mang về +$65 tiền bản quyền!', effect: 'per_property', cash: 65 },
  { id: 'gk_vip', deck: 'chest', emoji: '🎫', title: 'Vé VIP Vòng Quanh Thế Giới', text: 'Nhận 1 🎫 Thẻ Thoát Đảo & +$110!', effect: 'pass', cash: 110 },
  { id: 'gk_trade', deck: 'chest', emoji: '💎', title: 'Hợp Đồng Ngoại Thương', text: 'Đối thủ trả bạn +$150 phí giao thương quốc tế!', effect: 'steal', cash: 150 },
  { id: 'gk_build', deck: 'chest', emoji: '🏰', title: 'Quỹ Trùng Tu Kỳ Quan', text: 'Nâng cấp miễn phí +1 cấp cho 1 ô đất bất kỳ (hoặc +$180)!', effect: 'free_upgrade', cash: 180 },
  { id: 'gk_tax', deck: 'chest', emoji: '🧰', title: 'Thuế Bảo Trì Toàn Cầu', text: 'Đóng -$35 cho mỗi cấp nhà đã xây vào Quỹ Kho Báu.', effect: 'repair', cash: -35 }
];

export const MONOPOLY_GRAND_CARDS = [...MONOPOLY_CARDS, ...MONOPOLY_GRAND_EXTRA_CARDS];

export function getRealmForTile(tileId) {
  const safe = ((Number(tileId) || 0) % GRAND_BOARD_TOTAL + GRAND_BOARD_TOTAL) % GRAND_BOARD_TOTAL;
  return MONOPOLY_GRAND_REALMS[Math.floor(safe / REALM_SIZE)] || MONOPOLY_GRAND_REALMS[0];
}

export function hasBoardDistrictMonopoly(ownership, ownerId, districtId, districtsMap) {
  const dist = districtsMap?.[districtId];
  if (!dist || !ownership) return false;
  return dist.tiles.every((tId) => ownership[tId]?.owner === ownerId);
}

export function computeBoardNetWorth(cash = 0, ownership = {}, ownerId = 'player', tilesList = []) {
  let assetVal = 0;
  for (const tile of tilesList) {
    if (tile?.type !== 'property') continue;
    const own = ownership?.[tile.id];
    if (own?.owner === ownerId) {
      assetVal += (tile.price || 0) + (Number(own.level) || 0) * (tile.buildCost || 0);
    }
  }
  return Math.round((Number(cash) || 0) + assetVal);
}
