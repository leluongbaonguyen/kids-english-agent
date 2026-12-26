/**
 * kawaiiBackdropsCatalog.js — 20 Flagship Ultra-Detailed Soft Daylight Eye-Comfort Backdrops (V40.0)
 *
 * Every single preset is scientifically calibrated to a gentle anti-glare warm pearl / pastel mist
 * daylight luminance (never harsh #ffffff glare, never tiring dark slabs — high WCAG contrast with
 * deep warm slate ink #1e2438), 100% static vector SVG + silky CSS mesh (0% CPU, 0 canvas, 60 FPS),
 * and synced live from Super Admin to every student device via systemConfig.kawaiiBackdropId.
 */

import {
  KAWAII_BACKDROPS_DARK_CATALOG,
  KAWAII_BACKDROP_DARK_MAP
} from './kawaiiBackdropsDarkCatalog.js';

export const DEFAULT_KAWAII_BACKDROP_ID = 'cosmic_velvet_dream';

export const KAWAII_BACKDROP_CATEGORIES = [
  { id: 'all', label: '✨ Tất Cả (20)', shortLabel: 'Tất Cả' },
  { id: 'cosmos', label: '🌤️ Bình Minh & Tinh Vân (5)', shortLabel: 'Bình Minh' },
  { id: 'nature', label: '🌸 Vườn Sáng Cổ Tích (5)', shortLabel: 'Thiên Nhiên' },
  { id: 'sweets', label: '🍓 Tiệm Bánh Kem Sữa (5)', shortLabel: 'Tiệm Bánh' },
  { id: 'wonder', label: '🫧 Biển Ngọc & Thư Viện (5)', shortLabel: 'Kỳ Quan' }
];

export const KAWAII_BACKDROPS_CATALOG = [
  // ===================== 1. BÌNH MINH & TINH VÂN SÁNG DỊU (5) =====================
  {
    id: 'cosmic_velvet_dream',
    number: 1,
    name: 'Ánh Mai Ngọc Trai Mây Hồng',
    subtitle: 'Bầu trời sáng dịu ngọc trai • Cầu vồng phấn • Mây lụa êm mắt',
    description: 'Tông trắng ngọc trai pha oải hương và hồng phấn chống chói chuẩn mặc định — siêu dịu mắt khi học lâu.',
    category: 'cosmos',
    icon: '🌤️',
    badge: 'Mặc Định',
    themeColor: '#f5f3ee',
    swatches: ['#f5f3ee', '#c4b5fd', '#7dd3fc'],
    baseColor: '#f5f3ee',
    meshBg:
      'radial-gradient(ellipse 62% 50% at 10% 8%, rgba(244, 114, 182, 0.14) 0%, rgba(236, 72, 153, 0.04) 48%, transparent 74%),' +
      'radial-gradient(ellipse 60% 48% at 90% 10%, rgba(167, 139, 250, 0.16) 0%, rgba(56, 189, 248, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 48% 36% at 50% 4%, rgba(253, 224, 71, 0.11) 0%, transparent 70%),' +
      'radial-gradient(ellipse 54% 46% at 14% 92%, rgba(125, 211, 252, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 56% 46% at 88% 88%, rgba(232, 121, 249, 0.11) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f8f6f2 0%, #f3f1f9 42%, #eef4fb 76%, #f6f4ef 100%)',
    dotColor: 'rgba(100, 116, 139, 0.085)',
    artScene: 'saturn_moon',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f472b6',
      haloRight: '#fbbf24',
      accentA: '#c084fc',
      accentB: '#38bdf8',
      accentC: '#f59e0b',
      orbit: 'rgba(139, 92, 246, 0.22)',
      constellation: 'rgba(99, 102, 241, 0.30)',
      puffTop: '#ffffff',
      puffBot: '#ddd6fe',
      puffStroke: 'rgba(139, 92, 246, 0.24)',
      cloud1: '#f9a8d4',
      cloud2: '#c4b5fd',
      cloud3: '#93c5fd',
      frontTop: '#e9e4f8',
      frontBot: '#f4f2f8',
      edge: 'rgba(167, 139, 250, 0.32)'
    }
  },
  {
    id: 'starlight_unicorn_nebula',
    number: 2,
    name: 'Sương Mai Kỳ Lân Cầu Vồng',
    subtitle: 'Sao băng pastel • Pha lê ngọc lam • Mây tím nhạt',
    description: 'Sắc tím oải hương phấn hòa cùng xanh bạc hà thanh khiết, mang vẻ huyền bí nhẹ nhàng không gây chói.',
    category: 'cosmos',
    icon: '🦄',
    badge: 'Siêu Cute',
    themeColor: '#f4f0fa',
    swatches: ['#f4f0fa', '#d8b4fe', '#5eead4'],
    baseColor: '#f4f0fa',
    meshBg:
      'radial-gradient(ellipse 60% 48% at 12% 10%, rgba(216, 180, 254, 0.24) 0%, rgba(192, 132, 252, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 88% 12%, rgba(94, 234, 212, 0.20) 0%, rgba(125, 211, 252, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 50% 42% at 18% 90%, rgba(249, 168, 212, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 88%, rgba(165, 180, 252, 0.18) 0%, transparent 72%),' +
      'linear-gradient(150deg, #faf7fe 0%, #f2ecfb 44%, #ebf6f8 78%, #f5f2fa 100%)',
    dotColor: 'rgba(124, 58, 237, 0.08)',
    artScene: 'unicorn_comet',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#e879f9',
      haloRight: '#2dd4bf',
      accentA: '#c084fc',
      accentB: '#14b8a6',
      accentC: '#f59e0b',
      orbit: 'rgba(168, 85, 247, 0.22)',
      constellation: 'rgba(20, 184, 166, 0.30)',
      puffTop: '#ffffff',
      puffBot: '#e9d5ff',
      puffStroke: 'rgba(168, 85, 247, 0.22)',
      cloud1: '#f0abfc',
      cloud2: '#a5b4fc',
      cloud3: '#5eead4',
      frontTop: '#ece3fa',
      frontBot: '#f5f2fb',
      edge: 'rgba(192, 132, 252, 0.34)'
    }
  },
  {
    id: 'moonlight_bunny_palace',
    number: 3,
    name: 'Vườn Trăng Sớm Thỏ Ngọc',
    subtitle: 'Trăng mật ong dịu • Hoa quế kem • Mây xanh dương phấn',
    description: 'Nền kem ấm giấy sách phối xanh trời dịu nhẹ, tôn vinh nét chữ sắc nét và giảm mỏi mắt tối đa.',
    category: 'cosmos',
    icon: '🐇',
    badge: 'Êm Mắt',
    themeColor: '#f5f5f0',
    swatches: ['#f5f5f0', '#fcd34d', '#93c5fd'],
    baseColor: '#f5f5f0',
    meshBg:
      'radial-gradient(ellipse 54% 44% at 88% 12%, rgba(251, 191, 36, 0.18) 0%, rgba(253, 224, 71, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 48% at 12% 14%, rgba(147, 197, 253, 0.22) 0%, rgba(165, 180, 252, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 44% at 16% 90%, rgba(191, 219, 254, 0.18) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 88%, rgba(254, 240, 138, 0.18) 0%, transparent 72%),' +
      'linear-gradient(160deg, #faf8f2 0%, #f1f5fc 46%, #f8f5ec 80%, #f4f4ef 100%)',
    dotColor: 'rgba(100, 116, 139, 0.085)',
    artScene: 'moon_bunny',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#60a5fa',
      haloRight: '#fbbf24',
      accentA: '#f59e0b',
      accentB: '#3b82f6',
      accentC: '#f472b6',
      orbit: 'rgba(217, 119, 6, 0.20)',
      constellation: 'rgba(59, 130, 246, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#dbeafe',
      puffStroke: 'rgba(96, 165, 250, 0.26)',
      cloud1: '#93c5fd',
      cloud2: '#a5b4fc',
      cloud3: '#fde68a',
      frontTop: '#e7eef9',
      frontBot: '#f6f5f0',
      edge: 'rgba(217, 119, 6, 0.26)'
    }
  },
  {
    id: 'aurora_polar_bear',
    number: 4,
    name: 'Bình Minh Băng Ngọc Bắc Cực',
    subtitle: 'Cực quang bạc hà • Gấu tuyết chibi • Đỉnh băng trong trẻo',
    description: 'Sắc xanh băng ngọc cực kỳ thanh mát và dịu nhẹ, tạo cảm giác tỉnh táo, thư thái suốt buổi học.',
    category: 'cosmos',
    icon: '🐻‍❄️',
    badge: 'Mát Mắt',
    themeColor: '#eef6f8',
    swatches: ['#eef6f8', '#6ee7b7', '#7dd3fc'],
    baseColor: '#eef6f8',
    meshBg:
      'radial-gradient(ellipse 64% 44% at 24% 8%, rgba(110, 231, 183, 0.20) 0%, rgba(52, 211, 153, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 58% 44% at 84% 10%, rgba(125, 211, 252, 0.22) 0%, rgba(167, 139, 250, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 42% at 15% 92%, rgba(125, 211, 252, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 90%, rgba(196, 181, 253, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f3fafb 0%, #ebf6f8 44%, #eef3fb 78%, #f0f7f8 100%)',
    dotColor: 'rgba(15, 118, 110, 0.08)',
    artScene: 'aurora_bear',
    horizon: 'snow_peaks',
    palette: {
      haloLeft: '#34d399',
      haloRight: '#38bdf8',
      accentA: '#10b981',
      accentB: '#0284c7',
      accentC: '#8b5cf6',
      orbit: 'rgba(16, 185, 129, 0.20)',
      constellation: 'rgba(14, 165, 233, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#bae6fd',
      puffStroke: 'rgba(14, 165, 233, 0.24)',
      cloud1: '#6ee7b7',
      cloud2: '#7dd3fc',
      cloud3: '#c4b5fd',
      frontTop: '#dceff6',
      frontBot: '#eff6f8',
      edge: 'rgba(16, 185, 129, 0.28)'
    }
  },
  {
    id: 'zodiac_galaxy_cat',
    number: 5,
    name: 'Mèo Thiên Văn Mây Xanh',
    subtitle: 'Bé mèo kính tròn • Đĩa bay pastel • Quỹ đạo xanh lam',
    description: 'Nền xanh thiên thanh pha tím nhạt trẻ trung, cân bằng hoàn hảo giữa sự dễ thương và chuyên nghiệp.',
    category: 'cosmos',
    icon: '🐱',
    badge: 'Đáng Yêu',
    themeColor: '#f1f3fb',
    swatches: ['#f1f3fb', '#818cf8', '#f472b6'],
    baseColor: '#f1f3fb',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(129, 140, 248, 0.18) 0%, rgba(99, 102, 241, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 44% at 88% 12%, rgba(244, 114, 182, 0.15) 0%, rgba(251, 191, 36, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(56, 189, 248, 0.14) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(192, 132, 252, 0.15) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f6f7fd 0%, #eff2fc 44%, #f4f1fb 76%, #f2f4fa 100%)',
    dotColor: 'rgba(79, 70, 229, 0.08)',
    artScene: 'astro_cat',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#818cf8',
      haloRight: '#f472b6',
      accentA: '#6366f1',
      accentB: '#ec4899',
      accentC: '#0ea5e9',
      orbit: 'rgba(99, 102, 241, 0.22)',
      constellation: 'rgba(236, 72, 153, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#c7d2fe',
      puffStroke: 'rgba(99, 102, 241, 0.24)',
      cloud1: '#a5b4fc',
      cloud2: '#f9a8d4',
      cloud3: '#7dd3fc',
      frontTop: '#e3e7fa',
      frontBot: '#f1f3fb',
      edge: 'rgba(99, 102, 241, 0.30)'
    }
  },

  // ===================== 2. VƯỜN SÁNG CỔ TÍCH & HOA XUÂN (5) =====================
  {
    id: 'sakura_midnight_garden',
    number: 6,
    name: 'Vườn Anh Đào Sương Sớm',
    subtitle: 'Cành hoa anh đào phấn • Nắng mai nhẹ • Đỉnh Phú Sĩ sương',
    description: 'Vườn xuân Nhật Bản tông hồng sữa nhạt siêu dịu nhẹ, tinh tế và dễ chịu tuyệt đối cho đôi mắt.',
    category: 'nature',
    icon: '🌸',
    badge: 'Nhật Bản',
    themeColor: '#faf2f5',
    swatches: ['#faf2f5', '#f9a8d4', '#fb7185'],
    baseColor: '#faf2f5',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 8%, rgba(244, 114, 182, 0.16) 0%, rgba(251, 113, 133, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 44% at 90% 10%, rgba(251, 207, 232, 0.24) 0%, rgba(196, 181, 253, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 50% 44% at 16% 92%, rgba(249, 168, 212, 0.14) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 90%, rgba(165, 180, 252, 0.13) 0%, transparent 72%),' +
      'linear-gradient(158deg, #fdf8fa 0%, #faf0f5 44%, #f6f2fb 78%, #faf3f6 100%)',
    dotColor: 'rgba(190, 24, 93, 0.075)',
    artScene: 'sakura_garden',
    horizon: 'snow_peaks',
    palette: {
      haloLeft: '#f472b6',
      haloRight: '#fda4af',
      accentA: '#ec4899',
      accentB: '#f43f5e',
      accentC: '#f59e0b',
      orbit: 'rgba(236, 72, 153, 0.18)',
      constellation: 'rgba(244, 114, 182, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#fbcfe8',
      puffStroke: 'rgba(236, 72, 153, 0.22)',
      cloud1: '#f9a8d4',
      cloud2: '#d8b4fe',
      cloud3: '#fda4af',
      frontTop: '#f5e1ec',
      frontBot: '#faf2f5',
      edge: 'rgba(236, 72, 153, 0.26)'
    }
  },
  {
    id: 'enchanted_firefly_forest',
    number: 7,
    name: 'Khu Rừng Ban Mai Đom Đóm',
    subtitle: 'Nấm má hồng cổ tích • Ánh nắng lọc lá • Thung lũng xanh non',
    description: 'Tông xanh lá bạc hà cực kỳ bảo vệ thị lực, gợi cảm giác khu vườn cổ tích trong lành sau cơn mưa.',
    category: 'nature',
    icon: '🍄',
    badge: 'Bảo Vệ Mắt',
    themeColor: '#eff7f2',
    swatches: ['#eff7f2', '#34d399', '#a3e635'],
    baseColor: '#eff7f2',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(52, 211, 153, 0.18) 0%, rgba(16, 185, 129, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 44% at 90% 12%, rgba(190, 242, 100, 0.20) 0%, rgba(45, 212, 191, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 14% 90%, rgba(94, 234, 212, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(253, 224, 71, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f5fbf7 0%, #ecf6f0 44%, #eff7f6 78%, #f1f7f2 100%)',
    dotColor: 'rgba(5, 150, 105, 0.08)',
    artScene: 'firefly_mushroom',
    horizon: 'forest_hills',
    palette: {
      haloLeft: '#34d399',
      haloRight: '#a3e635',
      accentA: '#059669',
      accentB: '#65a30d',
      accentC: '#f43f5e',
      orbit: 'rgba(16, 185, 129, 0.20)',
      constellation: 'rgba(101, 163, 13, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#bbf7d0',
      puffStroke: 'rgba(16, 185, 129, 0.24)',
      cloud1: '#6ee7b7',
      cloud2: '#5eead4',
      cloud3: '#bef264',
      frontTop: '#dcf2e6',
      frontBot: '#eff7f2',
      edge: 'rgba(16, 185, 129, 0.28)'
    }
  },
  {
    id: 'lotus_lantern_river',
    number: 8,
    name: 'Hồ Sen Sương Sớm Ánh Đào',
    subtitle: 'Hoa sen hồng phấn • Đèn lụa nắng sớm • Sóng ngọc dịu dàng',
    description: 'Khung cảnh hồ sen thanh tịnh với gam kem đào – xanh ngọc dịu nhẹ, truyền cảm hứng học tập sâu lắng.',
    category: 'nature',
    icon: '🪷',
    badge: 'Thơ Mộng',
    themeColor: '#f8f4f2',
    swatches: ['#f8f4f2', '#fb923c', '#f472b6'],
    baseColor: '#f8f4f2',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(251, 146, 60, 0.15) 0%, rgba(244, 114, 182, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 46% at 88% 12%, rgba(244, 114, 182, 0.15) 0%, rgba(94, 234, 212, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 44% at 18% 92%, rgba(94, 234, 212, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 84% 90%, rgba(253, 186, 116, 0.15) 0%, transparent 72%),' +
      'linear-gradient(160deg, #fcf9f6 0%, #f8f2f5 46%, #f0f7f7 80%, #f8f4f2 100%)',
    dotColor: 'rgba(180, 83, 9, 0.075)',
    artScene: 'lotus_sky_lantern',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#fb923c',
      haloRight: '#f472b6',
      accentA: '#ea580c',
      accentB: '#db2777',
      accentC: '#0d9488',
      orbit: 'rgba(234, 88, 12, 0.18)',
      constellation: 'rgba(219, 39, 119, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#fed7aa',
      puffStroke: 'rgba(251, 146, 60, 0.24)',
      cloud1: '#fdba74',
      cloud2: '#f9a8d4',
      cloud3: '#5eead4',
      frontTop: '#f3e7e8',
      frontBot: '#f8f4f2',
      edge: 'rgba(234, 88, 12, 0.25)'
    }
  },
  {
    id: 'lavender_dream_meadow',
    number: 9,
    name: 'Đồi Oải Hương Nắng Nhẹ',
    subtitle: 'Bướm pha lê tím • Sương sớm oải hương • Đồi cỏ mịn',
    description: 'Tông tím oải hương sữa dịu dàng, tinh tế và sang trọng giúp giảm căng thẳng thị giác rõ rệt.',
    category: 'nature',
    icon: '🦋',
    badge: 'Dịu Mắt',
    themeColor: '#f4f1fa',
    swatches: ['#f4f1fa', '#a78bfa', '#c084fc'],
    baseColor: '#f4f1fa',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(167, 139, 250, 0.20) 0%, rgba(139, 92, 246, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(192, 132, 252, 0.18) 0%, rgba(244, 114, 182, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 15% 92%, rgba(167, 139, 250, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 86% 88%, rgba(147, 197, 253, 0.16) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f9f7fe 0%, #f3eefb 44%, #f2f3fc 78%, #f4f1fa 100%)',
    dotColor: 'rgba(109, 40, 217, 0.08)',
    artScene: 'lavender_butterfly',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#a78bfa',
      haloRight: '#e879f9',
      accentA: '#7c3aed',
      accentB: '#c026d3',
      accentC: '#0284c7',
      orbit: 'rgba(124, 58, 237, 0.20)',
      constellation: 'rgba(139, 92, 246, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#ddd6fe',
      puffStroke: 'rgba(139, 92, 246, 0.24)',
      cloud1: '#c4b5fd',
      cloud2: '#e9d5ff',
      cloud3: '#a5b4fc',
      frontTop: '#e8e1f9',
      frontBot: '#f4f1fa',
      edge: 'rgba(124, 58, 237, 0.28)'
    }
  },
  {
    id: 'cherry_blossom_castle',
    number: 10,
    name: 'Lâu Đài Mây Trắng Công Chúa',
    subtitle: 'Tháp lâu đài pastel • Khinh khí cầu kem • Vương miện nắng',
    description: 'Lâu đài cổ tích bồng bềnh trên nền mây hồng kem nhẹ nhàng, đáng yêu mà vẫn cực kỳ gọn mắt.',
    category: 'nature',
    icon: '🏰',
    badge: 'Công Chúa',
    themeColor: '#faf2f8',
    swatches: ['#faf2f8', '#f472b6', '#fbbf24'],
    baseColor: '#faf2f8',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 12% 10%, rgba(244, 114, 182, 0.16) 0%, rgba(192, 132, 252, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 88% 12%, rgba(251, 191, 36, 0.16) 0%, rgba(244, 114, 182, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(216, 180, 254, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(125, 211, 252, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fdf8fc 0%, #f9eff7 44%, #f8f3fb 76%, #faf2f8 100%)',
    dotColor: 'rgba(190, 24, 93, 0.075)',
    artScene: 'fairy_castle',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f472b6',
      haloRight: '#fbbf24',
      accentA: '#db2777',
      accentB: '#d97706',
      accentC: '#7c3aed',
      orbit: 'rgba(219, 39, 119, 0.20)',
      constellation: 'rgba(217, 119, 6, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#fbcfe8',
      puffStroke: 'rgba(244, 114, 182, 0.26)',
      cloud1: '#f9a8d4',
      cloud2: '#d8b4fe',
      cloud3: '#fde68a',
      frontTop: '#f4e3f3',
      frontBot: '#faf2f8',
      edge: 'rgba(219, 39, 119, 0.28)'
    }
  },

  // ===================== 3. TIỆM BÁNH KEM SỮA PASTEL (5) =====================
  {
    id: 'strawberry_milk_night',
    number: 11,
    name: 'Sữa Dâu Tây Kem Vani',
    subtitle: 'Bé dâu tây má hồng • Kem vani ấm • Trái tim pastel',
    description: 'Tông sữa dâu tây hồng phấn pha kem vani dịu nhẹ, ngọt ngào ấm áp như ly sinh tố buổi sáng.',
    category: 'sweets',
    icon: '🍓',
    badge: 'Ngọt Ngào',
    themeColor: '#fbf2f3',
    swatches: ['#fbf2f3', '#fb7185', '#fbcfe8'],
    baseColor: '#fbf2f3',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(251, 113, 133, 0.16) 0%, rgba(244, 63, 94, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 207, 232, 0.22) 0%, rgba(244, 114, 182, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(249, 168, 212, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 88% 88%, rgba(253, 186, 116, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fef9fa 0%, #fbf0f2 44%, #fbf3f0 78%, #fbf2f3 100%)',
    dotColor: 'rgba(225, 29, 72, 0.075)',
    artScene: 'strawberry_cream',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#fb7185',
      haloRight: '#f9a8d4',
      accentA: '#e11d48',
      accentB: '#db2777',
      accentC: '#16a34a',
      orbit: 'rgba(225, 29, 72, 0.18)',
      constellation: 'rgba(244, 63, 94, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#fecdd3',
      puffStroke: 'rgba(251, 113, 133, 0.26)',
      cloud1: '#fda4af',
      cloud2: '#fbcfe8',
      cloud3: '#fed7aa',
      frontTop: '#f8e3e7',
      frontBot: '#fbf2f3',
      edge: 'rgba(225, 29, 72, 0.26)'
    }
  },
  {
    id: 'matcha_mochi_cafe',
    number: 12,
    name: 'Tiệm Trà Sữa Matcha & Mochi',
    subtitle: 'Xiên bánh Dango 3 màu • Trà xanh kem sữa • Lá matcha êm',
    description: 'Tông trà sữa matcha Nhật Bản dịu mát tuyệt vời cho mắt khi đọc từ vựng và luyện viết dài giờ.',
    category: 'sweets',
    icon: '🍡',
    badge: 'Chill Học',
    themeColor: '#f1f7f2',
    swatches: ['#f1f7f2', '#4ade80', '#f9a8d4'],
    baseColor: '#f1f7f2',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 12% 10%, rgba(74, 222, 128, 0.17) 0%, rgba(34, 197, 94, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 54% 46% at 88% 12%, rgba(249, 168, 212, 0.16) 0%, rgba(253, 230, 138, 0.08) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(110, 231, 183, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(190, 242, 100, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f7fbf8 0%, #eff6f0 46%, #f5f7ef 78%, #f1f7f2 100%)',
    dotColor: 'rgba(21, 128, 61, 0.08)',
    artScene: 'mochi_matcha',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#4ade80',
      haloRight: '#f9a8d4',
      accentA: '#16a34a',
      accentB: '#db2777',
      accentC: '#ca8a04',
      orbit: 'rgba(22, 163, 74, 0.18)',
      constellation: 'rgba(219, 39, 119, 0.25)',
      puffTop: '#ffffff',
      puffBot: '#bbf7d0',
      puffStroke: 'rgba(34, 197, 94, 0.24)',
      cloud1: '#86efac',
      cloud2: '#5eead4',
      cloud3: '#fbcfe8',
      frontTop: '#e0f1e5',
      frontBot: '#f1f7f2',
      edge: 'rgba(22, 163, 74, 0.26)'
    }
  },
  {
    id: 'cotton_candy_carnival',
    number: 13,
    name: 'Công Viên Kẹo Bông Nắng Sáng',
    subtitle: 'Vòng đu quay pastel • Kẹo cầu vồng • Mây xanh hồng phấn',
    description: 'Tông kẹo bông xanh trời – hồng phấn tươi sáng nhẹ nhàng, khơi gợi niềm hứng khởi học tập mỗi ngày.',
    category: 'sweets',
    icon: '🎡',
    badge: 'Vui Nhộn',
    themeColor: '#f2f5fb',
    swatches: ['#f2f5fb', '#38bdf8', '#f472b6'],
    baseColor: '#f2f5fb',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(56, 189, 248, 0.18) 0%, rgba(129, 140, 248, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(244, 114, 182, 0.17) 0%, rgba(251, 191, 36, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(249, 168, 212, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 88% 90%, rgba(125, 211, 252, 0.16) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f6f9fe 0%, #eff4fc 44%, #f9f1f9 78%, #f2f5fb 100%)',
    dotColor: 'rgba(2, 132, 199, 0.08)',
    artScene: 'candy_carnival',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#38bdf8',
      haloRight: '#f472b6',
      accentA: '#0284c7',
      accentB: '#db2777',
      accentC: '#d97706',
      orbit: 'rgba(2, 132, 199, 0.20)',
      constellation: 'rgba(219, 39, 119, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#bae6fd',
      puffStroke: 'rgba(56, 189, 248, 0.26)',
      cloud1: '#7dd3fc',
      cloud2: '#f9a8d4',
      cloud3: '#fde68a',
      frontTop: '#e3ecf9',
      frontBot: '#f2f5fb',
      edge: 'rgba(2, 132, 199, 0.28)'
    }
  },
  {
    id: 'honey_bee_sunflower',
    number: 14,
    name: 'Mật Ong Hoa Nắng Kem Ấm',
    subtitle: 'Bé ong vàng má hồng • Hướng dương sáng • Sáp mật ong dịu',
    description: 'Tông giấy kem mật ong chống ánh sáng xanh tuyệt vời, ấm áp và thân thiện với đôi mắt trẻ nhỏ.',
    category: 'sweets',
    icon: '🐝',
    badge: 'Chống Chói',
    themeColor: '#faf6ec',
    swatches: ['#faf6ec', '#fbbf24', '#fb923c'],
    baseColor: '#faf6ec',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(251, 191, 36, 0.18) 0%, rgba(245, 158, 11, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 146, 60, 0.15) 0%, rgba(253, 224, 71, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(253, 224, 71, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(253, 186, 116, 0.14) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fdfbf4 0%, #faf5e8 46%, #faf2e9 78%, #faf6ec 100%)',
    dotColor: 'rgba(180, 83, 9, 0.08)',
    artScene: 'honey_bee',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#fbbf24',
      haloRight: '#fb923c',
      accentA: '#d97706',
      accentB: '#ea580c',
      accentC: '#ca8a04',
      orbit: 'rgba(217, 119, 6, 0.20)',
      constellation: 'rgba(234, 88, 12, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#fde68a',
      puffStroke: 'rgba(245, 158, 11, 0.26)',
      cloud1: '#fde68a',
      cloud2: '#fed7aa',
      cloud3: '#fef08a',
      frontTop: '#f5ead2',
      frontBot: '#faf6ec',
      edge: 'rgba(217, 119, 6, 0.28)'
    }
  },
  {
    id: 'macaron_paris_velvet',
    number: 15,
    name: 'Tiệm Bánh Macaron Sáng Paris',
    subtitle: 'Tháp Macaron pastel • Tháp Eiffel vàng đồng • Nơ lụa hồng',
    description: 'Tông kem hạnh nhân Paris phối hồng phấn & bạc hà cực kỳ thanh lịch, sang trọng chuẩn studio.',
    category: 'sweets',
    icon: '🧁',
    badge: 'Thanh Lịch',
    themeColor: '#f8f3f7',
    swatches: ['#f8f3f7', '#f9a8d4', '#fde68a'],
    baseColor: '#f8f3f7',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(249, 168, 212, 0.18) 0%, rgba(217, 70, 239, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(253, 230, 138, 0.22) 0%, rgba(167, 139, 250, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(167, 243, 208, 0.16) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 88% 90%, rgba(249, 168, 212, 0.15) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fcf9fb 0%, #f8f1f6 46%, #f9f5ee 78%, #f8f3f7 100%)',
    dotColor: 'rgba(157, 23, 77, 0.075)',
    artScene: 'macaron_paris',
    horizon: 'pastel_clouds',
    palette: {
      haloLeft: '#f9a8d4',
      haloRight: '#fbbf24',
      accentA: '#db2777',
      accentB: '#059669',
      accentC: '#d97706',
      orbit: 'rgba(217, 119, 6, 0.18)',
      constellation: 'rgba(219, 39, 119, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#f5d0fe',
      puffStroke: 'rgba(219, 39, 119, 0.22)',
      cloud1: '#fbcfe8',
      cloud2: '#ddd6fe',
      cloud3: '#a7f3d0',
      frontTop: '#f1e4ef',
      frontBot: '#f8f3f7',
      edge: 'rgba(217, 119, 6, 0.26)'
    }
  },

  // ===================== 4. BIỂN NGỌC & THƯ VIỆN ÁNH SÁNG (5) =====================
  {
    id: 'deep_sea_jellyfish',
    number: 16,
    name: 'Thủy Cung Sứa Pha Lê Trong',
    subtitle: 'Bé sứa ánh ngọc • Bong bóng xà cừ • Sóng biển trong trẻo',
    description: 'Tông xanh biển ngọc trong vắt pha ánh hồng san hô, mang cảm giác mát rượi và nhẹ nhàng.',
    category: 'wonder',
    icon: '🪼',
    badge: 'Thủy Cung',
    themeColor: '#eef6fc',
    swatches: ['#eef6fc', '#22d3ee', '#f472b6'],
    baseColor: '#eef6fc',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(34, 211, 238, 0.18) 0%, rgba(14, 165, 233, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(244, 114, 182, 0.14) 0%, rgba(129, 140, 248, 0.07) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 15% 90%, rgba(125, 211, 252, 0.18) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(94, 234, 212, 0.15) 0%, transparent 72%),' +
      'linear-gradient(160deg, #f4fafe 0%, #ebf5fc 46%, #eef2fb 78%, #eef6fc 100%)',
    dotColor: 'rgba(3, 105, 161, 0.08)',
    artScene: 'jellyfish_ocean',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#22d3ee',
      haloRight: '#f472b6',
      accentA: '#0891b2',
      accentB: '#db2777',
      accentC: '#4f46e5',
      orbit: 'rgba(8, 145, 178, 0.20)',
      constellation: 'rgba(2, 132, 199, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#a5f3fc',
      puffStroke: 'rgba(8, 145, 178, 0.24)',
      cloud1: '#67e8f9',
      cloud2: '#93c5fd',
      cloud3: '#f9a8d4',
      frontTop: '#dceef9',
      frontBot: '#eef6fc',
      edge: 'rgba(8, 145, 178, 0.28)'
    }
  },
  {
    id: 'coral_mermaid_lagoon',
    number: 17,
    name: 'Vịnh Ngọc Trai San Hô Sáng',
    subtitle: 'Vỏ sò xà cừ • Sao biển hồng đào • Biển ngọc bích êm',
    description: 'Sắc ngọc bích pastel hòa quyện san hô phấn mềm mại, tinh tế như bãi biển buổi sớm mai.',
    category: 'wonder',
    icon: '🐚',
    badge: 'Ngọc Trai',
    themeColor: '#eff7f8',
    swatches: ['#eff7f8', '#2dd4bf', '#fb7185'],
    baseColor: '#eff7f8',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(45, 212, 191, 0.18) 0%, rgba(20, 184, 166, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 12%, rgba(251, 113, 133, 0.15) 0%, rgba(244, 114, 182, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(196, 181, 253, 0.14) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(125, 211, 252, 0.16) 0%, transparent 72%),' +
      'linear-gradient(158deg, #f4fbfb 0%, #edf7f7 46%, #f8f2f5 80%, #eff7f8 100%)',
    dotColor: 'rgba(13, 148, 136, 0.08)',
    artScene: 'mermaid_shell',
    horizon: 'silk_waves',
    palette: {
      haloLeft: '#2dd4bf',
      haloRight: '#fb7185',
      accentA: '#0d9488',
      accentB: '#e11d48',
      accentC: '#d97706',
      orbit: 'rgba(13, 148, 136, 0.20)',
      constellation: 'rgba(225, 29, 72, 0.25)',
      puffTop: '#ffffff',
      puffBot: '#99f6e4',
      puffStroke: 'rgba(13, 148, 136, 0.24)',
      cloud1: '#5eead4',
      cloud2: '#7dd3fc',
      cloud3: '#fda4af',
      frontTop: '#ddf1f2',
      frontBot: '#eff7f8',
      edge: 'rgba(13, 148, 136, 0.28)'
    }
  },
  {
    id: 'lantern_festival_china',
    number: 18,
    name: 'Lụa Đào Đèn Lồng Phương Đông',
    subtitle: 'Đèn lồng son dịu • Quạt cổ phong • Giấy tuyên HSK ấm',
    description: 'Cảm hứng giấy tuyên cổ điển ấm mắt phối sắc son hồng & vàng kim, hoàn hảo cho luyện chữ Hán HSK.',
    category: 'wonder',
    icon: '🏮',
    badge: 'HSK Pro',
    themeColor: '#faf4f0',
    swatches: ['#faf4f0', '#f43f5e', '#fbbf24'],
    baseColor: '#faf4f0',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(244, 63, 94, 0.14) 0%, rgba(225, 29, 72, 0.04) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(251, 191, 36, 0.18) 0%, rgba(245, 158, 11, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(253, 186, 116, 0.15) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(251, 113, 133, 0.13) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fdf9f5 0%, #faf2ee 46%, #faf4ea 78%, #faf4f0 100%)',
    dotColor: 'rgba(190, 18, 60, 0.075)',
    artScene: 'oriental_lantern',
    horizon: 'silky_hills',
    palette: {
      haloLeft: '#f43f5e',
      haloRight: '#fbbf24',
      accentA: '#e11d48',
      accentB: '#d97706',
      accentC: '#ea580c',
      orbit: 'rgba(217, 119, 6, 0.20)',
      constellation: 'rgba(225, 29, 72, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#fecdd3',
      puffStroke: 'rgba(217, 119, 6, 0.26)',
      cloud1: '#fda4af',
      cloud2: '#fde68a',
      cloud3: '#fed7aa',
      frontTop: '#f5e6e0',
      frontBot: '#faf4f0',
      edge: 'rgba(217, 119, 6, 0.28)'
    }
  },
  {
    id: 'cozy_rainbow_library',
    number: 19,
    name: 'Thư Viện Giấy Ngà Ấm Áp',
    subtitle: 'Sách phép ánh mai • Cacao sữa ấm • Góc tập trung chuẩn',
    description: 'Tông giấy ngà sách in cao cấp pha điểm nhấn chàm – hổ phách, thiết kế riêng cho đọc sâu không mỏi mắt.',
    category: 'wonder',
    icon: '📚',
    badge: 'Tập Trung',
    themeColor: '#f6f3ec',
    swatches: ['#f6f3ec', '#d97706', '#6366f1'],
    baseColor: '#f6f3ec',
    meshBg:
      'radial-gradient(ellipse 56% 46% at 10% 10%, rgba(245, 158, 11, 0.15) 0%, rgba(251, 146, 60, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(129, 140, 248, 0.16) 0%, rgba(167, 139, 250, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(165, 180, 252, 0.14) 0%, transparent 72%),' +
      'radial-gradient(ellipse 52% 44% at 86% 90%, rgba(253, 230, 138, 0.16) 0%, transparent 72%),' +
      'linear-gradient(155deg, #fbf9f3 0%, #f5f2ea 46%, #f2f2f9 78%, #f6f3ec 100%)',
    dotColor: 'rgba(100, 116, 139, 0.085)',
    artScene: 'magic_library',
    horizon: 'forest_hills',
    palette: {
      haloLeft: '#f59e0b',
      haloRight: '#818cf8',
      accentA: '#d97706',
      accentB: '#4f46e5',
      accentC: '#db2777',
      orbit: 'rgba(217, 119, 6, 0.18)',
      constellation: 'rgba(79, 70, 229, 0.26)',
      puffTop: '#ffffff',
      puffBot: '#e0e7ff',
      puffStroke: 'rgba(99, 102, 241, 0.24)',
      cloud1: '#fde68a',
      cloud2: '#a5b4fc',
      cloud3: '#d8b4fe',
      frontTop: '#eae6e2',
      frontBot: '#f6f3ec',
      edge: 'rgba(217, 119, 6, 0.26)'
    }
  },
  {
    id: 'crystal_prism_studio',
    number: 20,
    name: 'Studio Sứ Pha Lê Chuyên Nghiệp',
    subtitle: 'Khối pha lê sáng • Quỹ đạo tinh gọn • Thiết kế tối giản',
    description: 'Giao diện studio sáng dịu chuyên nghiệp chuẩn Apple/Notion với pha lê trong suốt và bố cục siêu thoáng.',
    category: 'wonder',
    icon: '💎',
    badge: 'Flagship',
    themeColor: '#f1f5fa',
    swatches: ['#f1f5fa', '#38bdf8', '#a78bfa'],
    baseColor: '#f1f5fa',
    meshBg:
      'radial-gradient(ellipse 58% 46% at 10% 10%, rgba(56, 189, 248, 0.16) 0%, rgba(99, 102, 241, 0.06) 48%, transparent 74%),' +
      'radial-gradient(ellipse 56% 46% at 90% 10%, rgba(167, 139, 250, 0.16) 0%, rgba(244, 114, 182, 0.05) 48%, transparent 74%),' +
      'radial-gradient(ellipse 52% 44% at 16% 90%, rgba(45, 212, 191, 0.13) 0%, transparent 72%),' +
      'radial-gradient(ellipse 54% 44% at 88% 88%, rgba(125, 211, 252, 0.15) 0%, transparent 72%),' +
      'linear-gradient(155deg, #f7fafe 0%, #eff4fb 46%, #f2f2fa 78%, #f1f5fa 100%)',
    dotColor: 'rgba(71, 85, 105, 0.085)',
    artScene: 'crystal_prism',
    horizon: 'crystal_peaks',
    palette: {
      haloLeft: '#38bdf8',
      haloRight: '#a78bfa',
      accentA: '#0284c7',
      accentB: '#6366f1',
      accentC: '#db2777',
      orbit: 'rgba(2, 132, 199, 0.20)',
      constellation: 'rgba(99, 102, 241, 0.28)',
      puffTop: '#ffffff',
      puffBot: '#c7d2fe',
      puffStroke: 'rgba(2, 132, 199, 0.24)',
      cloud1: '#7dd3fc',
      cloud2: '#a5b4fc',
      cloud3: '#f9a8d4',
      frontTop: '#dfe9f6',
      frontBot: '#f1f5fa',
      edge: 'rgba(2, 132, 199, 0.28)'
    }
  }
];

export const KAWAII_BACKDROP_MAP = Object.freeze(
  Object.fromEntries(KAWAII_BACKDROPS_CATALOG.map((item) => [item.id, item]))
);

export const KAWAII_BACKDROP_IDS = Object.freeze(KAWAII_BACKDROPS_CATALOG.map((item) => item.id));

export { KAWAII_BACKDROPS_DARK_CATALOG, KAWAII_BACKDROP_DARK_MAP };

export function getKawaiiBackdropsCatalog(uiTheme = 'daylight') {
  return uiTheme === 'cosmic' ? KAWAII_BACKDROPS_DARK_CATALOG : KAWAII_BACKDROPS_CATALOG;
}

export function resolveKawaiiBackdrop(id, uiTheme = 'daylight') {
  const key = String(id || '').trim();
  const map = uiTheme === 'cosmic' ? KAWAII_BACKDROP_DARK_MAP : KAWAII_BACKDROP_MAP;
  return map[key] || map[DEFAULT_KAWAII_BACKDROP_ID];
}
