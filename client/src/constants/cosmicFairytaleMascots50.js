/**
 * cosmicFairytaleMascots50.js — 50 Ultra-Detailed, 100% Visually Distinct 2D Animated Mascots (v124)
 *
 * Strictly 5 Realms × 10 Completely Different Creatures = 50 Animated 2D Mascots:
 *  1. fairytale   — Cổ Tích Thần Tiên (10)
 *  2. cosmic      — Sinh Vật Vũ Trụ Huyền Bí (10)
 *  3. elemental   — Tinh Linh Hiện Đại (10)
 *  4. academy     — Hộ Vệ Tri Thức Học Viện (10)
 *  5. mythic      — Thần Thú Huyền Ảo & Đêm Sao (10)
 *
 * EVERY mascot owns a mathematically unique visual fingerprint:
 *   (silhouette + headpiece + wings + relic + markings + expression + 3-stop luminous palette)
 * Zero duplicates across all 50 creatures!
 */

export const MASCOT_50_STORAGE_KEY = 'kids_selected_mascot50_v1';
export const MASCOT_50_EVENT = 'kids-mascot50-changed';
export const DEFAULT_MASCOT_50_ID = 'astral_moon_fox';

export const MASCOT_50_REALMS = [
  { id: 'all', label: '✨ Tất Cả 50 Linh Vật', shortLabel: 'Tất Cả (50)' },
  { id: 'fairytale', label: '🧚 Cổ Tích Thần Tiên (10)', shortLabel: 'Cổ Tích' },
  { id: 'cosmic', label: '🌌 Vũ Trụ Huyền Bí (10)', shortLabel: 'Vũ Trụ' },
  { id: 'elemental', label: '⚡ Tinh Linh Hiện Đại (10)', shortLabel: 'Hiện Đại' },
  { id: 'academy', label: '🎓 Hộ Vệ Học Viện (10)', shortLabel: 'Học Viện' },
  { id: 'mythic', label: '🐉 Thần Thú Đêm Sao (10)', shortLabel: 'Thần Thú' }
];

// Tuple fields:
// [0:id, 1:realm, 2:name, 3:nameEn, 4:species, 5:headpiece, 6:wings, 7:relic, 8:markings, 9:expression, 10:palette, 11:eyeColor, 12:greeting]
const RAW_MASCOT_SPECS = [
  // === 1. CỔ TÍCH THẦN TIÊN (10) ===
  ['astral_moon_fox', 'fairytale', 'Hồ Ly Trăng Bạc', 'Astral Moon Fox', 'fox', 'crescent', 'angel', 'moon_lantern', 'fox_flames', 'starry', ['#f472b6', '#c084fc', '#fef08a'], '#4c1d95', 'Hồ Ly Trăng Bạc chúc bé tỏa sáng trí tuệ mỗi ngày!'],
  ['crystal_unicorn', 'fairytale', 'Kỳ Lân Pha Lê Hồng', 'Crystal Rose Unicorn', 'unicorn', 'horn_gem', 'fairy', 'crystal_wand', 'star_freckles', 'sparkle', ['#f9a8d4', '#a78bfa', '#67e8f9'], '#581c87', 'Kỳ Lân Pha Lê mang phép màu từ vựng đến cho bé!'],
  ['moon_butterfly_fairy', 'fairytale', 'Công Chúa Bướm Trăng', 'Moon Butterfly Fairy', 'butterfly_fairy', 'tiara', 'butterfly', 'flower_scepter', 'butterfly_dots', 'dreamy', ['#ec4899', '#e879f9', '#fde047'], '#6b21a8', 'Đôi cánh bướm ánh trăng đưa bé bay xa cùng song ngữ!'],
  ['sakura_cloud_dragon', 'fairytale', 'Rồng Mây Hoa Anh Đào', 'Sakura Cloud Dragon', 'cloud_dragon', 'halo', 'dragon', 'sakura_fan', 'sakura_petals', 'joyful', ['#fb7185', '#f472b6', '#fef3c7'], '#831843', 'Rồng Mây Anh Đào đồng hành cùng bé chinh phục HSK & IELTS!'],
  ['jade_moon_rabbit', 'fairytale', 'Thỏ Ngọc Cung Trăng', 'Jade Moon Rabbit', 'bunny', 'crescent', 'none', 'jade_orb', 'heart_cheeks', 'happy_arc', ['#fde68a', '#f9a8d4', '#a7f3d0'], '#3b0764', 'Thỏ Ngọc Cung Trăng chúc bé nhớ từ vựng thật nhanh!'],
  ['dawn_phoenix', 'fairytale', 'Phượng Hoàng Bình Minh', 'Dawn Rose Phoenix', 'phoenix', 'crown', 'phoenix', 'sun_flame', 'gold_waves', 'fierce_cute', ['#fb923c', '#f43f5e', '#fde047'], '#7c2d12', 'Phượng Hoàng Bình Minh thắp sáng chuỗi ngày học không tắt!'],
  ['luminous_forest_stag', 'fairytale', 'Hươu Rừng Phát Sáng', 'Luminous Fairy Stag', 'stag', 'antler_star', 'fairy', 'leaf_harp', 'frost_runes', 'calm', ['#34d399', '#38bdf8', '#fde68a'], '#064e3b', 'Hươu Rừng Ánh Sáng dẫn lối qua mọi bài đọc hiểu!'],
  ['snow_crystal_swan', 'fairytale', 'Thiên Nga Tuyết Ngọc', 'Snow Crystal Swan', 'swan', 'tiara', 'angel', 'snow_globe', 'ice_flakes', 'dreamy', ['#e0f2fe', '#93c5fd', '#f9a8d4'], '#1e3a8a', 'Thiên Nga Tuyết Ngọc chúc giọng phát âm của bé thật trong trẻo!'],
  ['witch_cotton_cat', 'fairytale', 'Mèo Phù Thủy Kẹo Bông', 'Witch Cotton Cat', 'witch_cat', 'star_hat', 'none', 'magic_broom', 'whisker_stars', 'wink', ['#c084fc', '#f472b6', '#fde047'], '#3b0764', 'Mèo Phù Thủy pha chế phép thuật nhớ ngữ pháp siêu tốc!'],
  ['fairy_honey_bear', 'fairytale', 'Gấu Mật Ong Rừng Tiên', 'Fairy Honey Bear', 'bear', 'flower', 'fairy', 'honey_jar', 'heart_cheeks', 'happy_arc', ['#fbbf24', '#fb923c', '#fbcfe8'], '#78350f', 'Gấu Mật Ong tặng bé thật nhiều sao vàng ngọt ngào!'],

  // === 2. SINH VẬT VŨ TRỤ HUYỀN BÍ (10) ===
  ['milky_way_whale', 'cosmic', 'Cá Voi Ngân Hà', 'Milky Way Whale', 'whale', 'planet_ring', 'none', 'mini_planet', 'galaxy_swirl', 'calm', ['#38bdf8', '#818cf8', '#f472b6'], '#172554', 'Cá Voi Ngân Hà đưa bé lướt qua đại dương tri thức vũ trụ!'],
  ['nebula_jellyfish', 'cosmic', 'Sứa Tinh Vân Pha Lê', 'Nebula Crystal Jellyfish', 'jellyfish', 'halo', 'none', 'star_orb', 'star_freckles', 'dreamy', ['#e879f9', '#38bdf8', '#f9a8d4'], '#3b0764', 'Sứa Tinh Vân phát sáng dịu nhẹ giúp bé tập trung tối đa!'],
  ['astral_observatory_owl', 'cosmic', 'Cú Thiên Văn Đêm Sao', 'Astral Star Owl', 'owl', 'crescent', 'angel', 'telescope', 'moon_crest', 'starry', ['#6366f1', '#c084fc', '#fde047'], '#1e1b4b', 'Cú Thiên Văn soi sáng từng câu hỏi khó trong phòng thi!'],
  ['saturn_ring_dragon', 'cosmic', 'Rồng Vành Đai Sao Thổ', 'Saturn Ring Dragon', 'saturn_dragon', 'planet_ring', 'dragon', 'ringed_gem', 'dragon_scales', 'fierce_cute', ['#a855f7', '#38bdf8', '#fcd34d'], '#2e1065', 'Rồng Sao Thổ hộ mệnh cho bé vượt mọi ải siêu khó!'],
  ['void_jade_fox', 'cosmic', 'Cáo Tinh Tú Ngọc Bích', 'Void Jade Star Fox', 'kitsune_star', 'diamond', 'fairy', 'star_key', 'galaxy_swirl', 'mystic', ['#2dd4bf', '#6366f1', '#f9a8d4'], '#134e4a', 'Cáo Tinh Tú giữ trọn sự bình tĩnh trong mọi bài thi!'],
  ['constellation_octopus', 'cosmic', 'Bạch Tuộc Chòm Sao', 'Constellation Octo', 'octopus', 'star_crown', 'none', 'constellation_map', 'bubble_dots', 'joyful', ['#818cf8', '#ec4899', '#67e8f9'], '#312e81', 'Bạch Tuộc 8 tay giúp bé xử lý trọn vẹn Nghe · Nói · Đọc · Viết!'],
  ['cosmic_crystal_turtle', 'cosmic', 'Rùa Vũ Trụ Pha Lê', 'Cosmic Crystal Turtle', 'turtle', 'planet_ring', 'none', 'crystal_shard', 'shell_runes', 'calm', ['#34d399', '#60a5fa', '#e879f9'], '#0f766e', 'Rùa Vũ Trụ mang cả thiên hà kiến thức bền vững mỗi ngày!'],
  ['starlight_velvet_bat', 'cosmic', 'Dơi Nhung Ánh Sao', 'Starlight Velvet Bat', 'bat', 'crescent', 'bat_wing', 'music_note', 'star_freckles', 'wink', ['#a855f7', '#ec4899', '#fde047'], '#3b0764', 'Dơi Ánh Sao giúp bé luyện nghe cực nhạy từng âm cuối!'],
  ['galaxy_peacock', 'cosmic', 'Khổng Tước Tinh Hà', 'Galaxy Peacock', 'peacock', 'star_crown', 'peacock_fan', 'galaxy_feather', 'gold_waves', 'sparkle', ['#06b6d4', '#8b5cf6', '#f472b6'], '#164e63', 'Khổng Tước Tinh Hà xòe cánh chúc mừng thành tích rực rỡ của bé!'],
  ['nebula_white_tiger', 'cosmic', 'Bạch Hổ Tinh Vân', 'Nebula White Tiger', 'tiger', 'diamond', 'none', 'comet_blade', 'tiger_stripes', 'fierce_cute', ['#e2e8f0', '#60a5fa', '#f472b6'], '#1e293b', 'Bạch Hổ Tinh Vân tiếp thêm bản lĩnh thủ khoa quốc tế!'],

  // === 3. TINH LINH HIỆN ĐẠI (10) ===
  ['cyber_volt_cat', 'elemental', 'Linh Miêu Sấm Sét Neo', 'Cyber Volt Cat', 'cyber_cat', 'lightning', 'cyber_wing', 'volt_orb', 'cyber_lines', 'wink', ['#38bdf8', '#f472b6', '#fde047'], '#0c4a6e', 'Linh Miêu Neo tăng tốc phản xạ giao tiếp song ngữ siêu nhanh!'],
  ['rainbow_cloud_pup', 'elemental', 'Cún Mây Cầu Vồng', 'Rainbow Cloud Pup', 'puppy', 'halo', 'angel', 'rainbow_ribbon', 'heart_cheeks', 'joyful', ['#f472b6', '#fbbf24', '#38bdf8'], '#4c1d95', 'Cún Mây Cầu Vồng luôn vẫy đuôi cổ vũ mỗi khi bé học bài!'],
  ['frost_crystal_panda', 'elemental', 'Gấu Trúc Băng Tinh', 'Frost Crystal Panda', 'panda', 'crystal', 'none', 'jade_bamboo', 'panda_patches', 'happy_arc', ['#e0f2fe', '#38bdf8', '#f9a8d4'], '#0f172a', 'Gấu Trúc Băng Tinh giúp bé chinh phục 10.896 từ HSK 3.0!'],
  ['solar_pearl_otter', 'elemental', 'Rái Cá Ngọc Ánh Dương', 'Solar Pearl Otter', 'otter', 'sun', 'none', 'sun_pearl', 'bubble_dots', 'sparkle', ['#fb923c', '#facc15', '#f472b6'], '#7c2d12', 'Rái Cá Ánh Dương giữ ngọn lửa đam mê học tập mỗi ngày!'],
  ['emerald_acorn_squirrel', 'elemental', 'Sóc Hạt Dẻ Lục Bảo', 'Emerald Acorn Squirrel', 'squirrel', 'flower', 'none', 'golden_acorn', 'star_freckles', 'joyful', ['#34d399', '#10b981', '#fef08a'], '#064e3b', 'Sóc Lục Bảo tích lũy từng từ vựng thành kho báu khổng lồ!'],
  ['amethyst_hedgehog', 'elemental', 'Nhím Pha Lê Thạch Anh', 'Amethyst Crystal Hedgehog', 'hedgehog', 'diamond', 'none', 'crystal_gem', 'ice_flakes', 'happy_arc', ['#c084fc', '#ec4899', '#93c5fd'], '#4c1d95', 'Nhím Thạch Anh bảo vệ chuỗi học liên tục không đứt quãng!'],
  ['golden_starlight_koi', 'elemental', 'Cá Koi Tinh Quang Vàng', 'Golden Starlight Koi', 'koi', 'halo', 'koi_fin', 'lucky_coin', 'gold_waves', 'sparkle', ['#fbbf24', '#fb7185', '#fef3c7'], '#78350f', 'Cá Koi Vàng mang may mắn vượt vũ môn mọi kỳ thi!'],
  ['aurora_penguin', 'elemental', 'Chim Cánh Cụt Cực Quang', 'Aurora Crystal Penguin', 'penguin', 'crystal', 'none', 'aurora_scarf', 'frost_runes', 'joyful', ['#22d3ee', '#818cf8', '#f472b6'], '#1e3a8a', 'Cánh Cụt Cực Quang giữ đầu óc thật mát mẻ khi làm bài khó!'],
  ['prism_chameleon', 'elemental', 'Tắc Kè Lăng Kính', 'Prism Spark Chameleon', 'chameleon', 'diamond', 'none', 'prism_cube', 'butterfly_dots', 'wink', ['#4ade80', '#38bdf8', '#f472b6'], '#14532d', 'Tắc Kè Lăng Kính thích nghi linh hoạt mọi giọng Anh–Mỹ–Úc–Trung!'],
  ['prism_dove', 'elemental', 'Bồ Câu Ánh Cầu Vồng', 'Prism Star Dove', 'dove', 'halo', 'angel', 'letter_scroll', 'sakura_petals', 'calm', ['#f8fafc', '#f472b6', '#38bdf8'], '#334155', 'Bồ Câu Cầu Vồng mang tin vui điểm cao về cho gia đình!'],

  // === 4. HỘ VỆ TRI THỨC HỌC VIỆN (10) ===
  ['golden_scholar_owl', 'academy', 'Cú Học Giả Hoàng Kim', 'Golden Scholar Owl', 'scholar_owl', 'grad_cap', 'angel', 'spell_book', 'gold_waves', 'scholar', ['#fbbf24', '#f472b6', '#c084fc'], '#451a03', 'Cú Học Giả chấm chuẩn từng âm tiết IPA & thanh điệu Pinyin!'],
  ['ancient_library_dragon', 'academy', 'Rồng Thư Viện Cổ Điển', 'Library Lore Dragon', 'lore_dragon', 'glasses', 'dragon', 'ancient_scroll', 'dragon_scales', 'scholar', ['#818cf8', '#f472b6', '#fde68a'], '#1e1b4b', 'Rồng Thư Viện mở ra 3.400 bộ đề Anh và 1.314 bộ đề HSK!'],
  ['star_crown_lion', 'academy', 'Sư Tử Vương Miện Sao', 'Star Crown Lion', 'lion', 'crown', 'none', 'golden_trophy', 'gold_waves', 'fierce_cute', ['#f59e0b', '#fb7185', '#fde68a'], '#78350f', 'Sư Tử Vương Miện tiếp sức cho nhà vô địch Đấu Trường 3D!'],
  ['scholar_glasses_cat', 'academy', 'Mèo Học Giả Kính Tròn', 'Round-Glasses Scholar Cat', 'scholar_cat', 'glasses', 'none', 'notebook_pen', 'whisker_stars', 'scholar', ['#f472b6', '#a855f7', '#e0f2fe'], '#4a044e', 'Mèo Kính Tròn nhắc bé ghi chép Sổ Lỗi Sai mỗi ngày!'],
  ['magic_quill_bunny', 'academy', 'Thỏ Bút Lông Phép Thuật', 'Magic Quill Bunny', 'quill_bunny', 'star_crown', 'none', 'quill_feather', 'star_freckles', 'sparkle', ['#fbcfe8', '#c084fc', '#fde047'], '#581c87', 'Thỏ Bút Lông giúp bé luyện viết chữ Hán & luận IELTS siêu đẹp!'],
  ['chrono_compass_fox', 'academy', 'Cáo La Bàn Thời Gian', 'Chrono Compass Fox', 'chrono_fox', 'sun', 'none', 'golden_compass', 'cyber_lines', 'calm', ['#38bdf8', '#fbbf24', '#f472b6'], '#172554', 'Cáo La Bàn giúp bé căn giờ phòng thi chuẩn từng giây!'],
  ['medal_shiba_scholar', 'academy', 'Shiba Huy Chương Vàng', 'Medal Shiba Scholar', 'shiba', 'crown', 'none', 'gold_medal', 'heart_cheeks', 'joyful', ['#fb923c', '#fde047', '#f472b6'], '#7c2d12', 'Shiba Huy Chương cổ vũ bé hoàn thành bài tập về nhà 100 điểm!'],
  ['golden_memory_elephant', 'academy', 'Voi Con Ký Ức Vàng', 'Golden Memory Elephant', 'elephant', 'star_crown', 'none', 'hourglass', 'star_freckles', 'happy_arc', ['#93c5fd', '#c084fc', '#fde68a'], '#1e3a8a', 'Voi Con Ký Ức giúp bé nhớ lâu 100% từ vựng đã học!'],
  ['sage_planet_monkey', 'academy', 'Khỉ Thông Thái Tinh Cầu', 'Sage Planet Monkey', 'monkey', 'planet_ring', 'none', 'magic_peach', 'heart_cheeks', 'wink', ['#f59e0b', '#ec4899', '#38bdf8'], '#78350f', 'Khỉ Thông Thái biến mỗi câu đố thành cuộc phiêu lưu vui nhộn!'],
  ['vocab_crown_bee', 'academy', 'Ong Mật Vương Miện Chữ', 'Vocab Crown Bee', 'bee', 'crown', 'butterfly', 'abc_block', 'bee_stripes', 'joyful', ['#facc15', '#fb923c', '#f472b6'], '#713f12', 'Ong Mật Chăm Chỉ cùng bé chinh phục mục tiêu mỗi ngày!'],

  // === 5. THẦN THÚ HUYỀN ẢO & ĐÊM SAO (10) ===
  ['jade_celestial_qilin', 'mythic', 'Kỳ Lân Ngọc Bích Thần', 'Jade Celestial Qilin', 'qilin', 'horn_gem', 'dragon', 'jade_bell', 'dragon_scales', 'mystic', ['#10b981', '#38bdf8', '#fde68a'], '#064e3b', 'Kỳ Lân Ngọc Bích ban phước trí tuệ sáng ngời cho bé!'],
  ['baize_wisdom_beast', 'mythic', 'Bạch Trạch Trí Tuệ', 'Bai Ze Wisdom Spirit', 'baize', 'halo', 'fairy', 'wisdom_scroll', 'frost_runes', 'calm', ['#f8fafc', '#a78bfa', '#fde047'], '#312e81', 'Thần Thú Bạch Trạch thông hiểu vạn ngôn ngữ Anh – Trung – Việt!'],
  ['vermilion_rose_bird', 'mythic', 'Chu Tước Hồng Ngọc', 'Vermilion Rose Phoenix', 'vermilion_bird', 'sun', 'phoenix', 'ruby_lantern', 'fox_flames', 'sparkle', ['#f43f5e', '#ec4899', '#fde047'], '#881337', 'Chu Tước Hồng Ngọc tỏa ánh hào quang tự tin khi thuyết trình!'],
  ['azure_moon_dragon', 'mythic', 'Thanh Long Nhật Nguyệt', 'Azure Moon Dragon', 'azure_dragon', 'crescent', 'dragon', 'dragon_pearl', 'dragon_scales', 'fierce_cute', ['#06b6d4', '#3b82f6', '#fde68a'], '#164e63', 'Thanh Long Nhật Nguyệt dẫn đường lên đỉnh cao học thuật!'],
  ['jade_star_tortoise', 'mythic', 'Huyền Vũ Bảo Ngọc', 'Jade Star Tortoise', 'xuanwu', 'diamond', 'none', 'star_shield', 'shell_runes', 'calm', ['#14b8a6', '#8b5cf6', '#fde047'], '#115e59', 'Huyền Vũ Bảo Ngọc tạo nền tảng ngữ pháp vững chắc như kim cương!'],
  ['snow_nine_tails', 'mythic', 'Cửu Vĩ Hồ Tuyết Trắng', 'Snow Nine-Tails Fox', 'nine_tails', 'tiara', 'fairy', 'red_envelope', 'sakura_petals', 'mystic', ['#f1f5f9', '#f472b6', '#93c5fd'], '#334155', 'Cửu Vĩ Hồ Tuyết tỏa sáng dịu êm trong mọi giờ tự học!'],
  ['celestial_jade_crane', 'mythic', 'Linh Hạc Tiên Giới', 'Celestial Jade Crane', 'crane', 'halo', 'angel', 'lucky_knot', 'gold_waves', 'dreamy', ['#fef2f2', '#f472b6', '#fcd34d'], '#4c0519', 'Linh Hạc Tiên Giới chúc bé học nhẹ nhàng mà điểm luôn cao!'],
  ['starlight_pixiu', 'mythic', 'Tỳ Hưu Sao Vàng', 'Starlight Golden Pixiu', 'pixiu', 'horn_gem', 'dragon', 'gold_ingot', 'gold_waves', 'joyful', ['#fbbf24', '#c084fc', '#f472b6'], '#581c87', 'Tỳ Hưu Sao Vàng thu hút điểm 10 & vô vàn sao thưởng!'],
  ['dreamweaver_moth', 'mythic', 'Linh Điệp Dệt Mộng', 'Dreamweaver Star Moth', 'moth', 'crescent', 'moth_wing', 'dream_catcher', 'galaxy_swirl', 'dreamy', ['#a855f7', '#38bdf8', '#f9a8d4'], '#2e1065', 'Linh Điệp Dệt Mộng giữ giấc mơ du học & song ngữ luôn bay cao!'],
  ['night_lotus_spirit', 'mythic', 'Tinh Linh Hoa Sen Đêm', 'Night Lotus Spirit', 'lotus_spirit', 'flower', 'fairy', 'lotus_lamp', 'sakura_petals', 'sparkle', ['#f472b6', '#fb7185', '#fef08a'], '#500724', 'Tinh Linh Hoa Sen Đêm mang vẻ đẹp thanh khiết & sáng suốt!']
];

export const COSMIC_MASCOTS_50 = Object.freeze(
  RAW_MASCOT_SPECS.map((row, idx) => ({
    index: idx + 1,
    id: row[0],
    realm: row[1],
    name: row[2],
    nameEn: row[3],
    species: row[4],
    headpiece: row[5],
    wings: row[6],
    relic: row[7],
    markings: row[8],
    expression: row[9],
    palette: row[10], // [primary, secondary, accent]
    eyeColor: row[11],
    greeting: row[12]
  }))
);

export const COSMIC_MASCOT_50_MAP = new Map(COSMIC_MASCOTS_50.map((m) => [m.id, m]));

const LEGACY_MOTIF_TO_MASCOT50 = {
  astral_moon_fox: 'astral_moon_fox',
  celestial_unicorn: 'crystal_unicorn',
  moonlight_bunny: 'jade_moon_rabbit',
  stardust_owl: 'astral_observatory_owl',
  aurora_cat: 'witch_cotton_cat',
  jade_dragon: 'azure_moon_dragon',
  crystal_phoenix: 'dawn_phoenix',
  rune_shiba: 'medal_shiba_scholar',
  amethyst_bat: 'starlight_velvet_bat',
  golden_lion: 'star_crown_lion',
  sakura_deer: 'luminous_forest_stag',
  lotus_koi: 'golden_starlight_koi',
  cloud_panda: 'frost_crystal_panda',
  emerald_butterfly: 'moon_butterfly_fairy',
  honey_bear: 'fairy_honey_bear',
  frost_wolf: 'nebula_white_tiger',
  nebula_whale: 'milky_way_whale',
  crystal_penguin: 'aurora_penguin',
  prism_swan: 'snow_crystal_swan',
  starlight_turtle: 'cosmic_crystal_turtle'
};

export function resolveCosmicMascot50(id = '') {
  if (id && COSMIC_MASCOT_50_MAP.has(id)) return COSMIC_MASCOT_50_MAP.get(id);
  if (id && LEGACY_MOTIF_TO_MASCOT50[id]) {
    return COSMIC_MASCOT_50_MAP.get(LEGACY_MOTIF_TO_MASCOT50[id]) || COSMIC_MASCOTS_50[0];
  }
  return COSMIC_MASCOTS_50[0];
}

export function getSavedMascot50Id() {
  if (typeof window === 'undefined') return DEFAULT_MASCOT_50_ID;
  try {
    const saved = window.localStorage.getItem(MASCOT_50_STORAGE_KEY);
    if (saved && COSMIC_MASCOT_50_MAP.has(saved)) return saved;
  } catch {}
  return DEFAULT_MASCOT_50_ID;
}

export function setSavedMascot50Id(id) {
  const resolved = resolveCosmicMascot50(id);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(MASCOT_50_STORAGE_KEY, resolved.id);
    } catch {}
    try {
      window.dispatchEvent(
        new CustomEvent(MASCOT_50_EVENT, { detail: { mascotId: resolved.id, mascot: resolved } })
      );
    } catch {}
  }
  return resolved;
}

export function subscribeMascot50(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') return () => {};
  const handler = (ev) => {
    const next = ev?.detail?.mascot || resolveCosmicMascot50(getSavedMascot50Id());
    listener(next);
  };
  window.addEventListener(MASCOT_50_EVENT, handler);
  return () => window.removeEventListener(MASCOT_50_EVENT, handler);
}
