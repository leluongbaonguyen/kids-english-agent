/**
 * kawaiiBackdropsCatalog.js — 20 Flagship Ultra-Detailed Static Kawaii Dark Backdrops
 *
 * Every single preset is carefully color-calibrated for Dark Velvet readability (>12:1 card text contrast),
 * 100% static vector SVG + multi-stop CSS velvet mesh (0% CPU, 0 canvas, 0 keyframe loops, locked 60 FPS),
 * and synced live from Super Admin to every student device via systemConfig.kawaiiBackdropId.
 */

export const DEFAULT_KAWAII_BACKDROP_ID = 'cosmic_velvet_dream';

export const KAWAII_BACKDROP_CATEGORIES = [
  { id: 'all', label: '✨ Tất Cả (20)', shortLabel: 'Tất Cả' },
  { id: 'cosmos', label: '🌌 Vũ Trụ Mộng Mơ (5)', shortLabel: 'Vũ Trụ' },
  { id: 'nature', label: '🌸 Thiên Nhiên Cổ Tích (5)', shortLabel: 'Thiên Nhiên' },
  { id: 'sweets', label: '🍓 Tiệm Bánh Kawaii (5)', shortLabel: 'Tiệm Bánh' },
  { id: 'wonder', label: '🌊 Đại Dương & Ánh Sáng (5)', shortLabel: 'Kỳ Quan' }
];

export const KAWAII_BACKDROPS_CATALOG = [
  // ===================== 1. VŨ TRỤ MỘNG MƠ (5) =====================
  {
    id: 'cosmic_velvet_dream',
    number: 1,
    name: 'Vũ Trụ Nhung Kẹo Mây',
    subtitle: 'Sao Thổ má hồng • Trăng ngủ say • Đồi mây ngọc trai',
    description: 'Tông tím nhung thiên hà đặc trưng với hành tinh kẹo ngọt, cầu vồng pastel và dải mây êm ái.',
    category: 'cosmos',
    icon: '🪐',
    badge: 'Mặc Định',
    themeColor: '#0b071c',
    swatches: ['#0b071c', '#f472b6', '#38bdf8'],
    baseColor: '#0b071c',
    meshBg:
      'radial-gradient(ellipse 58% 48% at 10% 8%, rgba(244, 114, 182, 0.25) 0%, rgba(236, 72, 153, 0.08) 44%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(167, 139, 250, 0.24) 0%, rgba(56, 189, 248, 0.10) 46%, transparent 72%),' +
      'radial-gradient(ellipse 46% 32% at 50% 4%, rgba(251, 191, 36, 0.10) 0%, transparent 68%),' +
      'radial-gradient(ellipse 52% 45% at 14% 92%, rgba(56, 189, 248, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 46% at 88% 88%, rgba(232, 121, 249, 0.19) 0%, transparent 70%),' +
      'linear-gradient(155deg, #0b071d 0%, #120c2c 38%, #0e112e 72%, #09081a 100%)',
    dotColor: 'rgba(255, 255, 255, 0.075)',
    artScene: 'saturn_moon',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f472b6',
      haloRight: '#fde68a',
      accentA: '#f472b6',
      accentB: '#38bdf8',
      accentC: '#fde68a',
      orbit: 'rgba(244, 114, 182, 0.18)',
      constellation: 'rgba(186, 230, 253, 0.36)',
      puffTop: '#f5d0fe',
      puffBot: '#818cf8',
      puffStroke: 'rgba(255, 255, 255, 0.34)',
      cloud1: '#ec4899',
      cloud2: '#8b5cf6',
      cloud3: '#38bdf8',
      frontTop: '#311d59',
      frontBot: '#0b081b',
      edge: 'rgba(249, 168, 212, 0.28)'
    }
  },
  {
    id: 'starlight_unicorn_nebula',
    number: 2,
    name: 'Tinh Vân Kỳ Lân Ánh Sao',
    subtitle: 'Sao băng cầu vồng • Pha lê tím • Dải ngân hà ngọc',
    description: 'Bầu trời tinh vân hồng-tím-ngọc bích lung linh với sao băng đôi và cụm pha lê phép thuật.',
    category: 'cosmos',
    icon: '🦄',
    badge: 'Siêu Cute',
    themeColor: '#0e0720',
    swatches: ['#0e0720', '#e879f9', '#2dd4bf'],
    baseColor: '#0e0720',
    meshBg:
      'radial-gradient(ellipse 60% 48% at 12% 10%, rgba(232, 121, 249, 0.26) 0%, rgba(168, 85, 247, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 88% 12%, rgba(45, 212, 191, 0.22) 0%, rgba(56, 189, 248, 0.09) 48%, transparent 72%),' +
      'radial-gradient(ellipse 50% 42% at 18% 90%, rgba(244, 114, 182, 0.20) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 88%, rgba(129, 140, 248, 0.22) 0%, transparent 70%),' +
      'linear-gradient(150deg, #0e0720 0%, #190d36 42%, #0c1732 76%, #09081b 100%)',
    dotColor: 'rgba(245, 208, 254, 0.085)',
    artScene: 'unicorn_comet',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#e879f9',
      haloRight: '#2dd4bf',
      accentA: '#f0abfc',
      accentB: '#5eead4',
      accentC: '#fde047',
      orbit: 'rgba(232, 121, 249, 0.20)',
      constellation: 'rgba(153, 246, 228, 0.36)',
      puffTop: '#fae8ff',
      puffBot: '#a855f7',
      puffStroke: 'rgba(255, 255, 255, 0.36)',
      cloud1: '#d946ef',
      cloud2: '#6366f1',
      cloud3: '#14b8a6',
      frontTop: '#361a5e',
      frontBot: '#0c071d',
      edge: 'rgba(240, 171, 252, 0.32)'
    }
  },
  {
    id: 'moonlight_bunny_palace',
    number: 3,
    name: 'Cung Trăng Thỏ Ngọc',
    subtitle: 'Trăng rằm thỏ ngọc • Hoa quế vàng • Mây bạc đêm thu',
    description: 'Ánh trăng vàng mật dịu êm cùng chú thỏ ngọc đáng yêu, hoa quế rơi nhẹ và biển mây xanh lam.',
    category: 'cosmos',
    icon: '🐇',
    badge: 'Trung Thu',
    themeColor: '#080c1f',
    swatches: ['#080c1f', '#fcd34d', '#60a5fa'],
    baseColor: '#080c1f',
    meshBg:
      'radial-gradient(ellipse 52% 44% at 88% 12%, rgba(251, 191, 36, 0.24) 0%, rgba(245, 158, 11, 0.07) 48%, transparent 72%),' +
      'radial-gradient(ellipse 56% 48% at 12% 14%, rgba(96, 165, 250, 0.22) 0%, rgba(129, 140, 248, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 16% 90%, rgba(99, 102, 241, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 88%, rgba(251, 191, 36, 0.14) 0%, transparent 70%),' +
      'linear-gradient(160deg, #070b1e 0%, #0f1636 44%, #131434 76%, #070a18 100%)',
    dotColor: 'rgba(254, 240, 138, 0.075)',
    artScene: 'moon_bunny',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#60a5fa',
      haloRight: '#fde047',
      accentA: '#fde68a',
      accentB: '#93c5fd',
      accentC: '#fbcfe8',
      orbit: 'rgba(253, 224, 71, 0.16)',
      constellation: 'rgba(191, 219, 254, 0.36)',
      puffTop: '#fef9c3',
      puffBot: '#60a5fa',
      puffStroke: 'rgba(254, 249, 195, 0.34)',
      cloud1: '#3b82f6',
      cloud2: '#6366f1',
      cloud3: '#eab308',
      frontTop: '#1d2759',
      frontBot: '#070b1c',
      edge: 'rgba(253, 224, 71, 0.26)'
    }
  },
  {
    id: 'aurora_polar_bear',
    number: 4,
    name: 'Cực Quang Gấu Bắc Cực',
    subtitle: 'Dải cực quang ngọc • Gấu tuyết chibi • Đỉnh băng sao',
    description: 'Bầu trời Bắc Cực huyền ảo với dải cực quang xanh lục-tím mềm mại, bé gấu trắng má hồng và tinh thể tuyết.',
    category: 'cosmos',
    icon: '🐻‍❄️',
    badge: 'Mát Mắt',
    themeColor: '#05101c',
    swatches: ['#05101c', '#34d399', '#38bdf8'],
    baseColor: '#05101c',
    meshBg:
      'radial-gradient(ellipse 64% 42% at 24% 6%, rgba(52, 211, 153, 0.24) 0%, rgba(16, 185, 129, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 58% 44% at 84% 10%, rgba(56, 189, 248, 0.24) 0%, rgba(139, 92, 246, 0.11) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 42% at 15% 92%, rgba(56, 189, 248, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 88% 90%, rgba(167, 139, 250, 0.18) 0%, transparent 70%),' +
      'linear-gradient(155deg, #05101d 0%, #091d30 42%, #0c1733 76%, #050b17 100%)',
    dotColor: 'rgba(167, 243, 208, 0.08)',
    artScene: 'aurora_bear',
    horizon: 'snow_peaks',
    palette: {
      haloLeft: '#34d399',
      haloRight: '#38bdf8',
      accentA: '#6ee7b7',
      accentB: '#7dd3fc',
      accentC: '#e9d5ff',
      orbit: 'rgba(52, 211, 153, 0.20)',
      constellation: 'rgba(167, 243, 208, 0.36)',
      puffTop: '#ecfeff',
      puffBot: '#38bdf8',
      puffStroke: 'rgba(255, 255, 255, 0.36)',
      cloud1: '#10b981',
      cloud2: '#0ea5e9',
      cloud3: '#8b5cf6',
      frontTop: '#13314a',
      frontBot: '#050d18',
      edge: 'rgba(110, 231, 183, 0.28)'
    }
  },
  {
    id: 'zodiac_galaxy_cat',
    number: 5,
    name: 'Mèo Phi Hành Gia Ngân Hà',
    subtitle: 'Bé mèo đội mũ kính • Đĩa bay mini • Quả cầu sao',
    description: 'Không gian học tập vui nhộn với chú mèo phi hành gia siêu cưng, UFO kẹo ngọt và vòng quỹ đạo xanh neon.',
    category: 'cosmos',
    icon: '🐱',
    badge: 'Đáng Yêu',
    themeColor: '#090920',
    swatches: ['#090920', '#818cf8', '#f472b6'],
    baseColor: '#090920',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(129, 140, 248, 0.26) 0%, rgba(99, 102, 241, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 12%, rgba(244, 114, 182, 0.23) 0%, rgba(251, 191, 36, 0.08) 48%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(34, 211, 238, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(192, 132, 252, 0.20) 0%, transparent 70%),' +
      'linear-gradient(155deg, #08081e 0%, #121134 42%, #141236 74%, #070718 100%)',
    dotColor: 'rgba(199, 210, 254, 0.08)',
    artScene: 'astro_cat',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#818cf8',
      haloRight: '#f472b6',
      accentA: '#a5b4fc',
      accentB: '#f9a8d4',
      accentC: '#67e8f9',
      orbit: 'rgba(129, 140, 248, 0.22)',
      constellation: 'rgba(249, 168, 212, 0.36)',
      puffTop: '#e0e7ff',
      puffBot: '#6366f1',
      puffStroke: 'rgba(255, 255, 255, 0.34)',
      cloud1: '#6366f1',
      cloud2: '#ec4899',
      cloud3: '#06b6d4',
      frontTop: '#241e58',
      frontBot: '#08081c',
      edge: 'rgba(165, 180, 252, 0.30)'
    }
  },

  // ===================== 2. THIÊN NHIÊN CỔ TÍCH & HOA ĐÊM (5) =====================
  {
    id: 'sakura_midnight_garden',
    number: 6,
    name: 'Vườn Anh Đào Đêm Trăng',
    subtitle: 'Cành hoa anh đào 5 cánh • Trăng non • Đỉnh Phú Sĩ đêm',
    description: 'Vườn đêm Nhật Bản tinh tế với cành sakura hồng phấn, cánh hoa dịu dàng và bóng núi thanh bình.',
    category: 'nature',
    icon: '🌸',
    badge: 'Nhật Bản',
    themeColor: '#13081c',
    swatches: ['#13081c', '#f9a8d4', '#fb7185'],
    baseColor: '#13081c',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 8%, rgba(244, 114, 182, 0.26) 0%, rgba(251, 113, 133, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 90% 10%, rgba(251, 207, 232, 0.18) 0%, rgba(168, 85, 247, 0.10) 46%, transparent 72%),' +
      'radial-gradient(ellipse 50% 44% at 16% 92%, rgba(244, 114, 182, 0.17) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 88% 90%, rgba(129, 140, 248, 0.18) 0%, transparent 70%),' +
      'linear-gradient(158deg, #13081c 0%, #1d0e2c 42%, #16102d 76%, #0c0716 100%)',
    dotColor: 'rgba(251, 207, 232, 0.08)',
    artScene: 'sakura_garden',
    horizon: 'snow_peaks',
    palette: {
      haloLeft: '#f9a8d4',
      haloRight: '#fda4af',
      accentA: '#fbcfe8',
      accentB: '#fb7185',
      accentC: '#fde68a',
      orbit: 'rgba(249, 168, 212, 0.16)',
      constellation: 'rgba(251, 207, 232, 0.34)',
      puffTop: '#fce7f3',
      puffBot: '#ec4899',
      puffStroke: 'rgba(255, 255, 255, 0.34)',
      cloud1: '#f472b6',
      cloud2: '#a855f7',
      cloud3: '#fb7185',
      frontTop: '#351742',
      frontBot: '#0f0718',
      edge: 'rgba(251, 207, 232, 0.30)'
    }
  },
  {
    id: 'enchanted_firefly_forest',
    number: 7,
    name: 'Rừng Đom Đóm Pha Lê',
    subtitle: 'Nấm phát sáng má hồng • Đom đóm vàng chanh • Thung lũng xanh',
    description: 'Khu rừng cổ tích xanh ngọc sâu lắng với cây nấm kawaii phát sáng và những chấm đom đóm lấp lánh.',
    category: 'nature',
    icon: '🍄',
    badge: 'Cổ Tích',
    themeColor: '#051412',
    swatches: ['#051412', '#34d399', '#bef264'],
    baseColor: '#051412',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(16, 185, 129, 0.24) 0%, rgba(5, 150, 105, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 90% 12%, rgba(190, 242, 100, 0.18) 0%, rgba(45, 212, 191, 0.08) 48%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 14% 90%, rgba(45, 212, 191, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(250, 204, 21, 0.14) 0%, transparent 70%),' +
      'linear-gradient(155deg, #051412 0%, #09211f 42%, #081b24 76%, #040e10 100%)',
    dotColor: 'rgba(190, 242, 100, 0.08)',
    artScene: 'firefly_mushroom',
    horizon: 'forest_hills',
    palette: {
      haloLeft: '#34d399',
      haloRight: '#bef264',
      accentA: '#6ee7b7',
      accentB: '#d9f99d',
      accentC: '#fb7185',
      orbit: 'rgba(110, 231, 183, 0.16)',
      constellation: 'rgba(217, 249, 157, 0.38)',
      puffTop: '#d1fae5',
      puffBot: '#10b981',
      puffStroke: 'rgba(217, 249, 157, 0.34)',
      cloud1: '#10b981',
      cloud2: '#14b8a6',
      cloud3: '#84cc16',
      frontTop: '#0f3632',
      frontBot: '#04100f',
      edge: 'rgba(110, 231, 183, 0.28)'
    }
  },
  {
    id: 'lotus_lantern_river',
    number: 8,
    name: 'Sông Hoa Đăng Liên Hoa',
    subtitle: 'Hoa sen phát sáng • Đèn trời Khổng Minh • Sóng trăng ngọc',
    description: 'Khung cảnh thơ mộng với đèn hoa đăng sen hồng, đèn trời ấm áp và mặt sông gợn ánh trăng thanh tịnh.',
    category: 'nature',
    icon: '🪷',
    badge: 'Thơ Mộng',
    themeColor: '#090e20',
    swatches: ['#090e20', '#fb923c', '#f472b6'],
    baseColor: '#090e20',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(251, 146, 60, 0.22) 0%, rgba(244, 114, 182, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 46% at 88% 12%, rgba(244, 114, 182, 0.22) 0%, rgba(56, 189, 248, 0.08) 48%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 18% 92%, rgba(45, 212, 191, 0.17) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 84% 90%, rgba(251, 191, 36, 0.16) 0%, transparent 70%),' +
      'linear-gradient(160deg, #080d1f 0%, #101936 44%, #151432 76%, #070b18 100%)',
    dotColor: 'rgba(253, 186, 116, 0.075)',
    artScene: 'lotus_sky_lantern',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#fb923c',
      haloRight: '#f472b6',
      accentA: '#fdba74',
      accentB: '#f9a8d4',
      accentC: '#5eead4',
      orbit: 'rgba(253, 186, 116, 0.18)',
      constellation: 'rgba(251, 207, 232, 0.34)',
      puffTop: '#ffedd5',
      puffBot: '#fb923c',
      puffStroke: 'rgba(254, 215, 170, 0.34)',
      cloud1: '#f97316',
      cloud2: '#ec4899',
      cloud3: '#0ea5e9',
      frontTop: '#1f264f',
      frontBot: '#070b1a',
      edge: 'rgba(253, 186, 116, 0.28)'
    }
  },
  {
    id: 'lavender_dream_meadow',
    number: 9,
    name: 'Cánh Đồng Oải Hương Sao',
    subtitle: 'Bướm pha lê tím • Khóm oải hương • Đồi tím thanh lịch',
    description: 'Tông tím oải hương dịu mắt kết hợp bươm bướm pha lê phát sáng và đồi cỏ mịn đầy thư giãn.',
    category: 'nature',
    icon: '🦋',
    badge: 'Dịu Mắt',
    themeColor: '#0f0921',
    swatches: ['#0f0921', '#a78bfa', '#c084fc'],
    baseColor: '#0f0921',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(167, 139, 250, 0.26) 0%, rgba(139, 92, 246, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(192, 132, 252, 0.24) 0%, rgba(244, 114, 182, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 15% 92%, rgba(139, 92, 246, 0.19) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 86% 88%, rgba(96, 165, 250, 0.17) 0%, transparent 70%),' +
      'linear-gradient(155deg, #0e0820 0%, #191038 42%, #150e31 75%, #0a0718 100%)',
    dotColor: 'rgba(221, 214, 254, 0.08)',
    artScene: 'lavender_butterfly',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#a78bfa',
      haloRight: '#e879f9',
      accentA: '#ddd6fe',
      accentB: '#f0abfc',
      accentC: '#bae6fd',
      orbit: 'rgba(196, 181, 253, 0.20)',
      constellation: 'rgba(221, 214, 254, 0.36)',
      puffTop: '#ede9fe',
      puffBot: '#8b5cf6',
      puffStroke: 'rgba(255, 255, 255, 0.34)',
      cloud1: '#8b5cf6',
      cloud2: '#a855f7',
      cloud3: '#6366f1',
      frontTop: '#2a1c54',
      frontBot: '#0c081c',
      edge: 'rgba(196, 181, 253, 0.30)'
    }
  },
  {
    id: 'cherry_blossom_castle',
    number: 10,
    name: 'Lâu Đài Cổ Tích Mây Hồng',
    subtitle: 'Tháp lâu đài mộng • Khinh khí cầu pastel • Vương miện sao',
    description: 'Lâu đài công chúa phát sáng giữa bầu trời nhung tím hồng cùng khinh khí cầu kẹo bông bay êm.',
    category: 'nature',
    icon: '🏰',
    badge: 'Công Chúa',
    themeColor: '#130922',
    swatches: ['#130922', '#f472b6', '#fbbf24'],
    baseColor: '#130922',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 12% 10%, rgba(244, 114, 182, 0.26) 0%, rgba(192, 132, 252, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 88% 12%, rgba(251, 191, 36, 0.20) 0%, rgba(244, 114, 182, 0.09) 48%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(192, 132, 252, 0.20) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(56, 189, 248, 0.16) 0%, transparent 70%),' +
      'linear-gradient(155deg, #130922 0%, #20103a 42%, #191034 75%, #0c0719 100%)',
    dotColor: 'rgba(253, 230, 138, 0.075)',
    artScene: 'fairy_castle',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f472b6',
      haloRight: '#fbbf24',
      accentA: '#fbcfe8',
      accentB: '#fde68a',
      accentC: '#c4b5fd',
      orbit: 'rgba(249, 168, 212, 0.18)',
      constellation: 'rgba(254, 240, 138, 0.36)',
      puffTop: '#fdf2f8',
      puffBot: '#f472b6',
      puffStroke: 'rgba(255, 255, 255, 0.38)',
      cloud1: '#ec4899',
      cloud2: '#a855f7',
      cloud3: '#f59e0b',
      frontTop: '#361955',
      frontBot: '#0f081d',
      edge: 'rgba(249, 168, 212, 0.32)'
    }
  },

  // ===================== 3. TIỆM BÁNH NGỌT & KAWAII PASTEL ĐÊM (5) =====================
  {
    id: 'strawberry_milk_night',
    number: 11,
    name: 'Đêm Dâu Tây Sữa Ngọt',
    subtitle: 'Bé dâu tây má hồng • Kem sữa vani • Trái tim kẹo mềm',
    description: 'Tông rượu dâu nhung trầm ngọt ngào với bé dâu tây chibi đáng yêu, trái tim kẹo và mây kem dâu.',
    category: 'sweets',
    icon: '🍓',
    badge: 'Ngọt Ngào',
    themeColor: '#180818',
    swatches: ['#180818', '#fb7185', '#fbcfe8'],
    baseColor: '#180818',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(251, 113, 133, 0.27) 0%, rgba(244, 63, 94, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 207, 232, 0.20) 0%, rgba(244, 114, 182, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(244, 114, 182, 0.19) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(253, 186, 116, 0.15) 0%, transparent 70%),' +
      'linear-gradient(155deg, #180818 0%, #260d24 42%, #1d0c24 76%, #110613 100%)',
    dotColor: 'rgba(255, 228, 230, 0.085)',
    artScene: 'strawberry_cream',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#fb7185',
      haloRight: '#fbcfe8',
      accentA: '#fda4af',
      accentB: '#fce7f3',
      accentC: '#86efac',
      orbit: 'rgba(251, 113, 133, 0.20)',
      constellation: 'rgba(255, 228, 230, 0.36)',
      puffTop: '#fff1f2',
      puffBot: '#fb7185',
      puffStroke: 'rgba(255, 255, 255, 0.38)',
      cloud1: '#f43f5e',
      cloud2: '#ec4899',
      cloud3: '#fb923c',
      frontTop: '#421530',
      frontBot: '#140715',
      edge: 'rgba(253, 164, 175, 0.32)'
    }
  },
  {
    id: 'matcha_mochi_cafe',
    number: 12,
    name: 'Tiệm Trà Matcha & Mochi',
    subtitle: 'Xiên bánh Dango 3 màu • Tách trà xanh • Lá matcha dịu',
    description: 'Không gian tiệm bánh Nhật trầm ấm màu trà xanh matcha kết hợp xiên mochi hồng-trắng-xanh siêu cưng.',
    category: 'sweets',
    icon: '🍡',
    badge: 'Chill Học',
    themeColor: '#081410',
    swatches: ['#081410', '#4ade80', '#f9a8d4'],
    baseColor: '#081410',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(74, 222, 128, 0.22) 0%, rgba(34, 197, 94, 0.07) 46%, transparent 72%),' +
      'radial-gradient(ellipse 54% 46% at 88% 12%, rgba(249, 168, 212, 0.20) 0%, rgba(253, 230, 138, 0.08) 48%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(52, 211, 153, 0.16) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(163, 230, 53, 0.14) 0%, transparent 70%),' +
      'linear-gradient(155deg, #07130f 0%, #0e221b 44%, #101e1c 76%, #060f0d 100%)',
    dotColor: 'rgba(187, 247, 208, 0.08)',
    artScene: 'mochi_matcha',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#4ade80',
      haloRight: '#f9a8d4',
      accentA: '#86efac',
      accentB: '#fbcfe8',
      accentC: '#fef08a',
      orbit: 'rgba(134, 239, 172, 0.18)',
      constellation: 'rgba(251, 207, 232, 0.34)',
      puffTop: '#dcfce7',
      puffBot: '#22c55e',
      puffStroke: 'rgba(255, 255, 255, 0.34)',
      cloud1: '#22c55e',
      cloud2: '#14b8a6',
      cloud3: '#f472b6',
      frontTop: '#16382b',
      frontBot: '#06100d',
      edge: 'rgba(134, 239, 172, 0.28)'
    }
  },
  {
    id: 'cotton_candy_carnival',
    number: 13,
    name: 'Lễ Hội Kẹo Bông Đêm',
    subtitle: 'Vòng đu quay ánh sáng • Kẹo mút cầu vồng • Pháo sao mềm',
    description: 'Công viên giải trí kẹo bông rực rỡ trên nền đêm tím chàm với vòng đu quay sáng và kẹo xoắn pastel.',
    category: 'sweets',
    icon: '🎡',
    badge: 'Vui Nhộn',
    themeColor: '#0e0922',
    swatches: ['#0e0922', '#38bdf8', '#f472b6'],
    baseColor: '#0e0922',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(56, 189, 248, 0.25) 0%, rgba(129, 140, 248, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(244, 114, 182, 0.26) 0%, rgba(251, 191, 36, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(244, 114, 182, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 88% 90%, rgba(56, 189, 248, 0.19) 0%, transparent 70%),' +
      'linear-gradient(155deg, #0d0821 0%, #171238 42%, #131639 76%, #09081b 100%)',
    dotColor: 'rgba(186, 230, 253, 0.085)',
    artScene: 'candy_carnival',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#38bdf8',
      haloRight: '#f472b6',
      accentA: '#7dd3fc',
      accentB: '#f9a8d4',
      accentC: '#fde047',
      orbit: 'rgba(125, 211, 252, 0.20)',
      constellation: 'rgba(253, 224, 71, 0.38)',
      puffTop: '#e0f2fe',
      puffBot: '#f472b6',
      puffStroke: 'rgba(255, 255, 255, 0.36)',
      cloud1: '#38bdf8',
      cloud2: '#ec4899',
      cloud3: '#facc15',
      frontTop: '#241e59',
      frontBot: '#09081c',
      edge: 'rgba(125, 211, 252, 0.30)'
    }
  },
  {
    id: 'honey_bee_sunflower',
    number: 14,
    name: 'Mật Ong & Ong Vàng Đêm',
    subtitle: 'Bé ong vàng má hồng • Hoa hướng dương • Tổ ong hổ phách',
    description: 'Tông nâu mật ong – hổ phách ấm áp với bé ong chăm chỉ chibi, cánh hoa rạng rỡ và lục giác tổ ong.',
    category: 'sweets',
    icon: '🐝',
    badge: 'Ấm Áp',
    themeColor: '#160f07',
    swatches: ['#160f07', '#fbbf24', '#fb923c'],
    baseColor: '#160f07',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(251, 191, 36, 0.24) 0%, rgba(245, 158, 11, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 146, 60, 0.22) 0%, rgba(234, 179, 8, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(245, 158, 11, 0.16) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(244, 114, 182, 0.14) 0%, transparent 70%),' +
      'linear-gradient(155deg, #160f07 0%, #24180b 44%, #1c1412 76%, #100b06 100%)',
    dotColor: 'rgba(253, 230, 138, 0.08)',
    artScene: 'honey_bee',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#fbbf24',
      haloRight: '#fb923c',
      accentA: '#fde047',
      accentB: '#fdba74',
      accentC: '#fef9c3',
      orbit: 'rgba(251, 191, 36, 0.18)',
      constellation: 'rgba(253, 230, 138, 0.36)',
      puffTop: '#fef3c7',
      puffBot: '#f59e0b',
      puffStroke: 'rgba(254, 243, 199, 0.34)',
      cloud1: '#f59e0b',
      cloud2: '#ea580c',
      cloud3: '#eab308',
      frontTop: '#3d2810',
      frontBot: '#120c06',
      edge: 'rgba(251, 191, 36, 0.30)'
    }
  },
  {
    id: 'macaron_paris_velvet',
    number: 15,
    name: 'Tiệm Bánh Macaron Paris',
    subtitle: 'Tháp Macaron 3 tầng • Tháp Eiffel ánh vàng • Nơ lụa kawaii',
    description: 'Phong cách Paris mộng mơ trên nền nhung tím rượu sang trọng với bánh Macaron pastel và ánh sao vàng.',
    category: 'sweets',
    icon: '🧁',
    badge: 'Thanh Lịch',
    themeColor: '#15091e',
    swatches: ['#15091e', '#f9a8d4', '#fde68a'],
    baseColor: '#15091e',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(249, 168, 212, 0.25) 0%, rgba(217, 70, 239, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(253, 230, 138, 0.22) 0%, rgba(167, 139, 250, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(110, 231, 183, 0.15) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 88% 90%, rgba(244, 114, 182, 0.18) 0%, transparent 70%),' +
      'linear-gradient(155deg, #14091e 0%, #221034 44%, #1a112d 76%, #0e0717 100%)',
    dotColor: 'rgba(253, 230, 138, 0.08)',
    artScene: 'macaron_paris',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f9a8d4',
      haloRight: '#fde68a',
      accentA: '#fbcfe8',
      accentB: '#a7f3d0',
      accentC: '#fde68a',
      orbit: 'rgba(253, 230, 138, 0.18)',
      constellation: 'rgba(251, 207, 232, 0.36)',
      puffTop: '#fdf2f8',
      puffBot: '#c084fc',
      puffStroke: 'rgba(255, 255, 255, 0.36)',
      cloud1: '#f472b6',
      cloud2: '#a855f7',
      cloud3: '#34d399',
      frontTop: '#36194e',
      frontBot: '#10071a',
      edge: 'rgba(253, 230, 138, 0.28)'
    }
  },

  // ===================== 4. ĐẠI DƯƠNG NGỌC & LỄ HỘI ÁNH SÁNG (5) =====================
  {
    id: 'deep_sea_jellyfish',
    number: 16,
    name: 'Thủy Cung Sứa Pha Lê',
    subtitle: 'Bé sứa phát sáng • Bong bóng ngọc trai • Sóng đáy biển sâu',
    description: 'Thủy cung đại dương lam ngọc sâu thẳm với chú sứa kawaii phát sáng hồng-xanh và chuỗi bong bóng ngọc.',
    category: 'wonder',
    icon: '🪼',
    badge: 'Thủy Cung',
    themeColor: '#051022',
    swatches: ['#051022', '#22d3ee', '#f472b6'],
    baseColor: '#051022',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(34, 211, 238, 0.25) 0%, rgba(14, 165, 233, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(244, 114, 182, 0.22) 0%, rgba(129, 140, 248, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 15% 90%, rgba(56, 189, 248, 0.19) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(45, 212, 191, 0.18) 0%, transparent 70%),' +
      'linear-gradient(160deg, #040f21 0%, #081c3a 44%, #091834 76%, #040a18 100%)',
    dotColor: 'rgba(165, 243, 252, 0.08)',
    artScene: 'jellyfish_ocean',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#22d3ee',
      haloRight: '#f472b6',
      accentA: '#67e8f9',
      accentB: '#f9a8d4',
      accentC: '#a5b4fc',
      orbit: 'rgba(34, 211, 238, 0.20)',
      constellation: 'rgba(165, 243, 252, 0.38)',
      puffTop: '#cffafe',
      puffBot: '#06b6d4',
      puffStroke: 'rgba(207, 250, 254, 0.36)',
      cloud1: '#06b6d4',
      cloud2: '#3b82f6',
      cloud3: '#ec4899',
      frontTop: '#0d2b52',
      frontBot: '#040c1a',
      edge: 'rgba(103, 232, 249, 0.30)'
    }
  },
  {
    id: 'coral_mermaid_lagoon',
    number: 17,
    name: 'Vịnh San Hô Ngọc Trai',
    subtitle: 'Vỏ sò ngọc trai • Sao biển má hồng • Sóng ngọc bích',
    description: 'Vịnh biển tiên cá êm dịu tông xanh ngọc – hồng san hô với vỏ sò tỏa sáng và sao biển đáng yêu.',
    category: 'wonder',
    icon: '🐚',
    badge: 'Ngọc Trai',
    themeColor: '#06141d',
    swatches: ['#06141d', '#2dd4bf', '#fb7185'],
    baseColor: '#06141d',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(45, 212, 191, 0.25) 0%, rgba(20, 184, 166, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 12%, rgba(251, 113, 133, 0.22) 0%, rgba(244, 114, 182, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(167, 139, 250, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(56, 189, 248, 0.18) 0%, transparent 70%),' +
      'linear-gradient(158deg, #06141d 0%, #0b2432 44%, #101e34 76%, #050d16 100%)',
    dotColor: 'rgba(153, 246, 228, 0.08)',
    artScene: 'mermaid_shell',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#2dd4bf',
      haloRight: '#fb7185',
      accentA: '#5eead4',
      accentB: '#fda4af',
      accentC: '#fde68a',
      orbit: 'rgba(45, 212, 191, 0.20)',
      constellation: 'rgba(253, 164, 175, 0.34)',
      puffTop: '#ccfbf1',
      puffBot: '#14b8a6',
      puffStroke: 'rgba(255, 255, 255, 0.36)',
      cloud1: '#14b8a6',
      cloud2: '#0ea5e9',
      cloud3: '#f43f5e',
      frontTop: '#103447',
      frontBot: '#050e17',
      edge: 'rgba(94, 234, 212, 0.30)'
    }
  },
  {
    id: 'lantern_festival_china',
    number: 18,
    name: 'Lễ Hội Đèn Lồng Phương Đông',
    subtitle: 'Đèn lồng đỏ vàng • Quạt cổ phong • Mây cát tường HSK',
    description: 'Đậm sắc học tập Tiếng Trung với cặp đèn lồng đỏ rực rỡ, hoa mai vàng kim và mây cát tường sang trọng.',
    category: 'wonder',
    icon: '🏮',
    badge: 'HSK Pro',
    themeColor: '#190810',
    swatches: ['#190810', '#f43f5e', '#fbbf24'],
    baseColor: '#190810',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(244, 63, 94, 0.26) 0%, rgba(225, 29, 72, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 191, 36, 0.24) 0%, rgba(245, 158, 11, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(251, 146, 60, 0.16) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(244, 63, 94, 0.18) 0%, transparent 70%),' +
      'linear-gradient(155deg, #190810 0%, #2a0d18 44%, #1f0e1c 76%, #12060c 100%)',
    dotColor: 'rgba(253, 230, 138, 0.08)',
    artScene: 'oriental_lantern',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#f43f5e',
      haloRight: '#fbbf24',
      accentA: '#fb7185',
      accentB: '#fde047',
      accentC: '#fdba74',
      orbit: 'rgba(251, 191, 36, 0.18)',
      constellation: 'rgba(253, 230, 138, 0.36)',
      puffTop: '#fef3c7',
      puffBot: '#f43f5e',
      puffStroke: 'rgba(253, 224, 71, 0.38)',
      cloud1: '#e11d48',
      cloud2: '#f59e0b',
      cloud3: '#db2777',
      frontTop: '#421423',
      frontBot: '#14060d',
      edge: 'rgba(251, 191, 36, 0.32)'
    }
  },
  {
    id: 'cozy_rainbow_library',
    number: 19,
    name: 'Thư Viện Phép Thuật Ấm Áp',
    subtitle: 'Sách phép phát sáng • Cacao nóng • Bút lông ánh sao',
    description: 'Góc học tập đêm ấm cúng màu chàm-hổ phách với cuốn sách phép mở sáng và tách cacao nóng kawaii.',
    category: 'wonder',
    icon: '📚',
    badge: 'Tập Trung',
    themeColor: '#0e0c1e',
    swatches: ['#0e0c1e', '#f59e0b', '#818cf8'],
    baseColor: '#0e0c1e',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(245, 158, 11, 0.22) 0%, rgba(251, 146, 60, 0.07) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(129, 140, 248, 0.24) 0%, rgba(167, 139, 250, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(99, 102, 241, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(251, 191, 36, 0.16) 0%, transparent 70%),' +
      'linear-gradient(155deg, #0d0b1d 0%, #181432 44%, #17122a 76%, #090815 100%)',
    dotColor: 'rgba(253, 230, 138, 0.075)',
    artScene: 'magic_library',
    horizon: 'forest_hills',
    palette: {
      haloLeft: '#f59e0b',
      haloRight: '#818cf8',
      accentA: '#fde68a',
      accentB: '#a5b4fc',
      accentC: '#f9a8d4',
      orbit: 'rgba(251, 191, 36, 0.18)',
      constellation: 'rgba(199, 210, 254, 0.36)',
      puffTop: '#fef3c7',
      puffBot: '#6366f1',
      puffStroke: 'rgba(253, 230, 138, 0.34)',
      cloud1: '#d97706',
      cloud2: '#6366f1',
      cloud3: '#a855f7',
      frontTop: '#231c47',
      frontBot: '#0a0817',
      edge: 'rgba(251, 191, 36, 0.28)'
    }
  },
  {
    id: 'crystal_prism_studio',
    number: 20,
    name: 'Phòng Pha Lê Kim Cương Pro',
    subtitle: 'Khối pha lê cầu vồng • Quỹ đạo chuẩn xác • Chuyên nghiệp',
    description: 'Giao diện studio cao cấp tối giản kết hợp pha lê đa giác lấp lánh, tia cực mảnh và đường chân trời sắc nét.',
    category: 'wonder',
    icon: '💎',
    badge: 'Flagship',
    themeColor: '#070b18',
    swatches: ['#070b18', '#38bdf8', '#c084fc'],
    baseColor: '#070b18',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(56, 189, 248, 0.24) 0%, rgba(99, 102, 241, 0.09) 46%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(192, 132, 252, 0.24) 0%, rgba(244, 114, 182, 0.08) 46%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(45, 212, 191, 0.18) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(56, 189, 248, 0.18) 0%, transparent 70%),' +
      'linear-gradient(155deg, #060a17 0%, #0d142c 44%, #10122e 76%, #050814 100%)',
    dotColor: 'rgba(186, 230, 253, 0.085)',
    artScene: 'crystal_prism',
    horizon: 'crystal_peaks',
    palette: {
      haloLeft: '#38bdf8',
      haloRight: '#c084fc',
      accentA: '#7dd3fc',
      accentB: '#e9d5ff',
      accentC: '#f9a8d4',
      orbit: 'rgba(56, 189, 248, 0.22)',
      constellation: 'rgba(233, 213, 255, 0.38)',
      puffTop: '#e0f2fe',
      puffBot: '#8b5cf6',
      puffStroke: 'rgba(255, 255, 255, 0.38)',
      cloud1: '#0ea5e9',
      cloud2: '#8b5cf6',
      cloud3: '#ec4899',
      frontTop: '#162247',
      frontBot: '#050915',
      edge: 'rgba(125, 211, 252, 0.32)'
    }
  }
];

export const KAWAII_BACKDROP_MAP = Object.freeze(
  Object.fromEntries(KAWAII_BACKDROPS_CATALOG.map((item) => [item.id, item]))
);

export const KAWAII_BACKDROP_IDS = Object.freeze(KAWAII_BACKDROPS_CATALOG.map((item) => item.id));

export function resolveKawaiiBackdrop(id) {
  const key = String(id || '').trim();
  return KAWAII_BACKDROP_MAP[key] || KAWAII_BACKDROP_MAP[DEFAULT_KAWAII_BACKDROP_ID];
}
