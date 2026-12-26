/**
 * layoutMotifsCatalog.js — 20 Mystical, Cute & Studio-Grade Mascot Layout Motifs (V40.0)
 *
 * - Strictly balanced 4 Mystical Realms × 5 Mascots = 20 Even Themes
 * - Paired 1-to-1 with 20 bespoke 512×512 WebP Mystical 3D Studio Mascots in /public/mascots/
 * - Calibrated for Soft Daylight Pearl eye-comfort surfaces (airy porcelain tint + crisp jewel filigree)
 * - 100% static SVG CSS custom properties (0% CPU, 0 animation loops, locked 60 FPS)
 */

export const DEFAULT_LAYOUT_MOTIF_ID = 'astral_moon_fox';

export const LAYOUT_MOTIF_CATEGORIES = [
  { id: 'all', label: '✨ Tất Cả 20 Linh Vật', shortLabel: 'Tất Cả (20)' },
  { id: 'celestial_spirits', label: '🌙 Tinh Linh Thiên Thể (5)', shortLabel: 'Thiên Thể' },
  { id: 'arcane_guardians', label: '🔮 Hộ Vệ Cổ Ngữ (5)', shortLabel: 'Hộ Vệ' },
  { id: 'nature_mystics', label: '🌸 Tinh Linh Thiên Nhiên (5)', shortLabel: 'Thiên Nhiên' },
  { id: 'frost_mythics', label: '❄️ Huyền Thoại Băng & Sao (5)', shortLabel: 'Huyền Thoại' }
];

function encodeSvgUri(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

function buildTopRibbonSvg(pattern, a, b, c) {
  switch (pattern) {
    case 'astral_orbit':
      // Celestial crescent moon & delicate starry astrolabe filigree ribbon
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 14 Q52 5, 105 14 T210 14 T315 14 T420 14' stroke='${a}' stroke-opacity='0.62' stroke-width='1.5' stroke-linecap='round'/>
          <path d='M0 19 Q52 10, 105 19 T210 19 T315 19 T420 19' stroke='${b}' stroke-opacity='0.44' stroke-width='1.05' stroke-dasharray='6 5'/>
          <circle cx='210' cy='13' r='7.5' fill='${c}' fill-opacity='0.24' stroke='${a}' stroke-opacity='0.78' stroke-width='1.2'/>
          <path d='M210 4 L212.2 10.6 L219 13 L212.2 15.4 L210 22 L207.8 15.4 L201 13 L207.8 10.6 Z' fill='${a}' fill-opacity='0.92'/>
          <circle cx='105' cy='13' r='2.8' fill='${b}' fill-opacity='0.82'/>
          <circle cx='315' cy='13' r='2.8' fill='${b}' fill-opacity='0.82'/>
          <circle cx='52' cy='12' r='1.8' fill='${c}' fill-opacity='0.88'/>
          <circle cx='368' cy='12' r='1.8' fill='${c}' fill-opacity='0.88'/>
        </svg>`
      );

    case 'jade_mist':
      // Flowing mystical jade cloud-scroll & luminous pearl emblem
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M4 16 C36 5, 68 23, 104 12 C136 3, 166 21, 196 13' stroke='${a}' stroke-opacity='0.68' stroke-width='1.75' stroke-linecap='round'/>
          <path d='M416 16 C384 5, 352 23, 316 12 C284 3, 254 21, 224 13' stroke='${a}' stroke-opacity='0.68' stroke-width='1.75' stroke-linecap='round'/>
          <path d='M28 20 C60 11, 92 22, 128 14 M392 20 C360 11, 328 22, 292 14' stroke='${b}' stroke-opacity='0.52' stroke-width='1.1' stroke-linecap='round'/>
          <circle cx='210' cy='13' r='5' fill='${c}' fill-opacity='0.92' stroke='${a}' stroke-width='1.3'/>
          <circle cx='210' cy='13' r='9' stroke='${b}' stroke-opacity='0.56' stroke-width='1.1' stroke-dasharray='3 3'/>
        </svg>`
      );

    case 'crystal_prism':
      // Faceted arcane diamond-crystal geometry & starlight dust
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 14 H188 M232 14 H420' stroke='${a}' stroke-opacity='0.44' stroke-width='1.1' stroke-dasharray='8 4'/>
          <polygon points='210,3 221,13 210,23 199,13' fill='${a}' fill-opacity='0.28' stroke='${a}' stroke-opacity='0.88' stroke-width='1.4'/>
          <polygon points='210,7 216,13 210,19 204,13' fill='${c}' fill-opacity='0.92'/>
          <polygon points='105,8 111,14 105,20 99,14' fill='${b}' fill-opacity='0.55' stroke='${b}' stroke-width='1'/>
          <polygon points='315,8 321,14 315,20 309,14' fill='${b}' fill-opacity='0.55' stroke='${b}' stroke-width='1'/>
          <circle cx='56' cy='14' r='2' fill='${a}' fill-opacity='0.7'/>
          <circle cx='364' cy='14' r='2' fill='${a}' fill-opacity='0.7'/>
        </svg>`
      );

    case 'sakura_bloom':
      // Botanical petal vine & 5-petal mystical blossom crown
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 15 Q70 5, 140 15 T280 15 T420 15' stroke='${b}' stroke-opacity='0.58' stroke-width='1.45' stroke-linecap='round'/>
          <g transform='translate(210 13)'>
            <circle cx='0' cy='-5' r='3.5' fill='${a}' fill-opacity='0.86'/>
            <circle cx='4.8' cy='-1.5' r='3.5' fill='${a}' fill-opacity='0.86'/>
            <circle cx='3' cy='4' r='3.5' fill='${a}' fill-opacity='0.86'/>
            <circle cx='-3' cy='4' r='3.5' fill='${a}' fill-opacity='0.86'/>
            <circle cx='-4.8' cy='-1.5' r='3.5' fill='${a}' fill-opacity='0.86'/>
            <circle cx='0' cy='0' r='2.2' fill='${c}'/>
          </g>
          <circle cx='105' cy='13' r='3.2' fill='${a}' fill-opacity='0.62' stroke='${c}' stroke-width='1'/>
          <circle cx='315' cy='13' r='3.2' fill='${a}' fill-opacity='0.62' stroke='${c}' stroke-width='1'/>
        </svg>`
      );

    case 'aurora_wave':
      // Silky northern lights ribbon + crisp 6-point ice crystal star
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 12 Q60 22, 120 10 T240 12 T360 10 T420 14' stroke='${a}' stroke-opacity='0.64' stroke-width='1.8' stroke-linecap='round'/>
          <path d='M0 18 Q60 8, 120 18 T240 18 T360 18 T420 16' stroke='${b}' stroke-opacity='0.48' stroke-width='1.2' stroke-linecap='round'/>
          <g stroke='${a}' stroke-opacity='0.88' stroke-width='1.3' stroke-linecap='round'>
            <path d='M210 4 L210 22 M201 13 L219 13 M204 7 L216 19 M216 7 L204 19'/>
          </g>
          <circle cx='210' cy='13' r='2.5' fill='${c}'/>
          <circle cx='110' cy='13' r='2.4' fill='${b}' fill-opacity='0.8'/>
          <circle cx='310' cy='13' r='2.4' fill='${b}' fill-opacity='0.8'/>
        </svg>`
      );

    case 'solar_crest':
    default:
      // Sunburst scholar astrolabe crest with refined golden ticks
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 15 H192 M228 15 H420' stroke='${a}' stroke-opacity='0.48' stroke-width='1.2'/>
          <circle cx='210' cy='14' r='7.5' fill='${c}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.86' stroke-width='1.4'/>
          <circle cx='210' cy='14' r='3.4' fill='${a}'/>
          <path d='M210 3 L210 6 M210 22 L210 25 M199 14 L202 14 M218 14 L221 14' stroke='${a}' stroke-width='1.3' stroke-linecap='round'/>
          <circle cx='104' cy='15' r='2.6' fill='${b}' fill-opacity='0.78'/>
          <circle cx='316' cy='15' r='2.6' fill='${b}' fill-opacity='0.78'/>
        </svg>`
      );
  }
}

function buildCornerCrestSvg(pattern, a, b, c, mirrored = false) {
  const tx = mirrored ? `transform='translate(180 96) scale(-1 -1)'` : '';
  switch (pattern) {
    case 'crystal_prism':
    case 'solar_crest':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <circle cx='26' cy='26' r='16' fill='${a}' fill-opacity='0.09' stroke='${a}' stroke-opacity='0.38' stroke-width='1.3'/>
            <polygon points='26,12 38,26 26,40 14,26' fill='${c}' fill-opacity='0.22' stroke='${b}' stroke-opacity='0.44' stroke-width='1.1'/>
            <path d='M52 20 Q92 12, 138 24 T172 18' stroke='${a}' stroke-opacity='0.28' stroke-width='1.2' stroke-dasharray='5 4'/>
            <circle cx='116' cy='20' r='2.4' fill='${b}' fill-opacity='0.52'/>
          </g>
        </svg>`
      );

    case 'sakura_bloom':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M8 64 C32 42, 72 22, 132 18 C152 16, 166 20, 174 26' stroke='${b}' stroke-opacity='0.34' stroke-width='1.4' stroke-linecap='round'/>
            <g transform='translate(44 34)'>
              <circle cx='0' cy='-7.5' r='5.2' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.44'/>
              <circle cx='7.2' cy='-2.4' r='5.2' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.44'/>
              <circle cx='4.4' cy='6.1' r='5.2' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.44'/>
              <circle cx='-4.4' cy='6.1' r='5.2' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.44'/>
              <circle cx='-7.2' cy='-2.4' r='5.2' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.44'/>
              <circle cx='0' cy='0' r='3' fill='${c}' fill-opacity='0.78'/>
            </g>
            <circle cx='122' cy='22' r='2.4' fill='${a}' fill-opacity='0.52'/>
          </g>
        </svg>`
      );

    case 'astral_orbit':
    case 'jade_mist':
    case 'aurora_wave':
    default:
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M6 68 C22 34, 52 18, 86 28 C110 35, 132 16, 164 20' stroke='${a}' stroke-opacity='0.34' stroke-width='1.8' stroke-linecap='round'/>
            <path d='M18 56 C34 34, 58 26, 86 34 C108 40, 128 24, 154 28' stroke='${b}' stroke-opacity='0.26' stroke-width='1.2' stroke-linecap='round'/>
            <circle cx='144' cy='26' r='4.2' fill='${c}' fill-opacity='0.64'/>
            <circle cx='144' cy='26' r='8.2' stroke='${a}' stroke-opacity='0.34' stroke-width='1' stroke-dasharray='3 3'/>
          </g>
        </svg>`
      );
  }
}

export const LAYOUT_MOTIFS_CATALOG = [
  // ===================== 1. TINH LINH THIÊN THỂ (5) =====================
  {
    id: 'astral_moon_fox',
    number: 1,
    name: 'Hồ Ly Trăng Bạc Huyền Bí',
    region: 'Thiên Thể • Ánh Trăng',
    category: 'celestial_spirits',
    icon: '🦊',
    mascotEmoji: '🦊',
    mascotName: 'Hồ Ly Trăng Bạc',
    mascotGreeting: 'Hồ Ly Trăng Bạc chúc bé tỏa sáng trí tuệ mỗi ngày!',
    badge: 'Linh Vật Mặc Định',
    subtitle: 'Vầng trăng khuyết vàng • Đuôi sao oải hương • Khung sứ ngọc trai',
    description: 'Tiểu Hồ Ly ánh trăng với năm dải đuôi tinh vân dịu nhẹ và hào quang thiên thể thanh tao, mang cảm giác sáng dịu cực kỳ dễ chịu.',
    pattern: 'astral_orbit',
    borderColor: 'rgba(139, 92, 246, 0.34)',
    glowColor: 'rgba(139, 92, 246, 0.16)',
    velvetTop: 'rgba(255, 253, 255, 0.96)',
    velvetMid: 'rgba(248, 245, 254, 0.97)',
    velvetBot: 'rgba(241, 245, 254, 0.96)',
    accentA: '#8b5cf6',
    accentB: '#3b82f6',
    accentC: '#f59e0b',
    swatches: ['#8b5cf6', '#60a5fa', '#f5f3ff']
  },
  {
    id: 'celestial_jade_dragon',
    number: 2,
    name: 'Tiểu Long Ngọc Bích Thiên Vân',
    region: 'Thiên Thể • Ngọc Bích',
    category: 'celestial_spirits',
    icon: '🐉',
    mascotEmoji: '🐲',
    mascotName: 'Tiểu Long Ngọc Bích',
    mascotGreeting: 'Ôm viên ngọc cực quang, cùng Tiểu Long chinh phục mọi bài học!',
    badge: 'Ngọc Bích 3D',
    subtitle: 'Ngọc bích thanh mát • Mây vàng cát tường • Hào quang cực quang',
    description: 'Bé Rồng Ngọc Bích dễ thương ôm quả cầu cực quang lung linh, phối nền sứ xanh bạc hà dịu mắt giúp tập trung học bền bỉ.',
    pattern: 'jade_mist',
    borderColor: 'rgba(16, 185, 129, 0.34)',
    glowColor: 'rgba(16, 185, 129, 0.16)',
    velvetTop: 'rgba(252, 255, 253, 0.96)',
    velvetMid: 'rgba(242, 251, 247, 0.97)',
    velvetBot: 'rgba(239, 247, 254, 0.96)',
    accentA: '#10b981',
    accentB: '#0ea5e9',
    accentC: '#f59e0b',
    swatches: ['#10b981', '#38bdf8', '#ecfdf5']
  },
  {
    id: 'starlight_cloud_unicorn',
    number: 3,
    name: 'Kỳ Lân Mây Tinh Vân',
    region: 'Thiên Thể • Tinh Vân',
    category: 'celestial_spirits',
    icon: '🦄',
    mascotEmoji: '🦄',
    mascotName: 'Kỳ Lân Mây Tinh Vân',
    mascotGreeting: 'Lướt trên áng mây cầu vồng, học song ngữ thật diệu kỳ!',
    badge: 'Siêu Cute',
    subtitle: 'Sừng pha lê cầu vồng • Vòng sao vàng • Mây hồng phấn dịu',
    description: 'Chú Kỳ Lân mây tinh vân với sừng pha lê lấp lánh vòng sao, kết hợp sắc sứ hồng phấn – lam nhạt nhẹ nhàng thuận mắt.',
    pattern: 'astral_orbit',
    borderColor: 'rgba(192, 132, 252, 0.36)',
    glowColor: 'rgba(236, 72, 153, 0.15)',
    velvetTop: 'rgba(255, 252, 255, 0.96)',
    velvetMid: 'rgba(252, 245, 254, 0.97)',
    velvetBot: 'rgba(241, 248, 254, 0.96)',
    accentA: '#c026d3',
    accentB: '#0ea5e9',
    accentC: '#f59e0b',
    swatches: ['#d946ef', '#38bdf8', '#fdf4ff']
  },
  {
    id: 'nebula_crystal_phoenix',
    number: 4,
    name: 'Phượng Hoàng Pha Lê Bình Minh',
    region: 'Thiên Thể • Bình Minh',
    category: 'celestial_spirits',
    icon: '🪶',
    mascotEmoji: '🐦',
    mascotName: 'Phượng Hoàng Pha Lê',
    mascotGreeting: 'Đôi cánh bình minh rực rỡ tiếp thêm cảm hứng sáng tạo cho bé!',
    badge: 'Bình Minh',
    subtitle: 'Lông vũ hồng đào • Pha lê bình minh • Hào quang ấm áp',
    description: 'Tiểu Phượng Hoàng với đôi cánh tinh vân hồng đào và ngọc ngực pha lê rạng rỡ, phối tông kem ấm dịu mắt suốt cả ngày.',
    pattern: 'crystal_prism',
    borderColor: 'rgba(244, 63, 94, 0.32)',
    glowColor: 'rgba(251, 113, 133, 0.16)',
    velvetTop: 'rgba(255, 253, 250, 0.96)',
    velvetMid: 'rgba(255, 246, 244, 0.97)',
    velvetBot: 'rgba(254, 244, 250, 0.96)',
    accentA: '#f43f5e',
    accentB: '#f59e0b',
    accentC: '#a855f7',
    swatches: ['#fb7185', '#fbbf24', '#fff7ed']
  },
  {
    id: 'aurora_sky_whale',
    number: 5,
    name: 'Cá Voi Cực Quang Bầu Trời',
    region: 'Thiên Thể • Ngân Hà',
    category: 'celestial_spirits',
    icon: '🐋',
    mascotEmoji: '🐋',
    mascotName: 'Cá Voi Cực Quang',
    mascotGreeting: 'Bơi giữa biển sao dịu mát, ghi nhớ từ vựng thật thảnh thơi!',
    badge: 'Dịu Mắt Nhất',
    subtitle: 'Vương miện sao vàng • Dải cực quang pastel • Sắc lam trong trẻo',
    description: 'Bé Cá Voi pha lê đội vương miện sao vàng lướt qua dải cực quang xanh lam – tím nhạt, siêu thư giãn và thoáng sạch.',
    pattern: 'aurora_wave',
    borderColor: 'rgba(14, 165, 233, 0.34)',
    glowColor: 'rgba(56, 189, 248, 0.16)',
    velvetTop: 'rgba(251, 254, 255, 0.96)',
    velvetMid: 'rgba(241, 248, 254, 0.97)',
    velvetBot: 'rgba(245, 244, 254, 0.96)',
    accentA: '#0284c7',
    accentB: '#6366f1',
    accentC: '#f59e0b',
    swatches: ['#0ea5e9', '#818cf8', '#f0f9ff']
  },

  // ===================== 2. HỘ VỆ CỔ NGỮ & TRI THỨC (5) =====================
  {
    id: 'chrono_star_owl',
    number: 6,
    name: 'Cú Mèo Thời Gian Học Viện',
    region: 'Hộ Vệ • Tri Thức',
    category: 'arcane_guardians',
    icon: '🦉',
    mascotEmoji: '🦉',
    mascotName: 'Cú Mèo Thời Gian',
    mascotGreeting: 'Cú Học Bá đồng hành cùng bé lập kỷ lục điểm 10 song ngữ!',
    badge: 'Học Bá Pro',
    subtitle: 'Mũ phù thủy sao • Kính tròn vàng đồng • Đồng hồ thiên văn',
    description: 'Chú Cú Mèo trí tuệ đeo kính tròn cổ điển và la bàn thời gian, phối tông kem giấy sách & chàm thanh lịch.',
    pattern: 'solar_crest',
    borderColor: 'rgba(217, 119, 6, 0.32)',
    glowColor: 'rgba(245, 158, 11, 0.15)',
    velvetTop: 'rgba(255, 254, 249, 0.96)',
    velvetMid: 'rgba(252, 248, 238, 0.97)',
    velvetBot: 'rgba(244, 245, 253, 0.96)',
    accentA: '#d97706',
    accentB: '#4f46e5',
    accentC: '#fbbf24',
    swatches: ['#d97706', '#6366f1', '#fefce8']
  },
  {
    id: 'runic_crystal_cat',
    number: 7,
    name: 'Mèo Cổ Ngữ Pha Lê Tím',
    region: 'Hộ Vệ • Cổ Ngữ',
    category: 'arcane_guardians',
    icon: '🐱',
    mascotEmoji: '🐱',
    mascotName: 'Mèo Cổ Ngữ Pha Lê',
    mascotGreeting: 'Mèo Pha Lê bật phép thuật ghi nhớ siêu tốc cho bé nè!',
    badge: 'Huyền Bí',
    subtitle: 'Tai pha lê thạch anh • Khăn cổ ngữ oải hương • Ngọc lam lấp lánh',
    description: 'Bé Mèo trắng sứ với đôi tai đính thạch anh tím và tinh thể cổ ngữ lơ lửng, cực kỳ thanh lịch và sắc nét.',
    pattern: 'crystal_prism',
    borderColor: 'rgba(147, 51, 234, 0.32)',
    glowColor: 'rgba(168, 85, 247, 0.15)',
    velvetTop: 'rgba(254, 252, 255, 0.96)',
    velvetMid: 'rgba(248, 243, 254, 0.97)',
    velvetBot: 'rgba(240, 248, 254, 0.96)',
    accentA: '#9333ea',
    accentB: '#0ea5e9',
    accentC: '#ec4899',
    swatches: ['#9333ea', '#38bdf8', '#faf5ff']
  },
  {
    id: 'ethereal_moon_bunny',
    number: 8,
    name: 'Thỏ Ngọc Minh Nguyệt',
    region: 'Hộ Vệ • Cung Trăng',
    category: 'arcane_guardians',
    icon: '🐰',
    mascotEmoji: '🐰',
    mascotName: 'Thỏ Ngọc Minh Nguyệt',
    mascotGreeting: 'Thỏ Ngọc thắp đèn trăng vàng soi sáng từng trang bài mới!',
    badge: 'Ánh Trăng Ấm',
    subtitle: 'Võng trăng vàng mật • Đèn lồng sao • Nơ lụa hồng đào',
    description: 'Chú Thỏ Ngọc tai dài ôm đèn lồng pha lê trên vầng trăng khuyết ấm áp, mang lại cảm giác êm ái như giấy lụa.',
    pattern: 'astral_orbit',
    borderColor: 'rgba(234, 179, 8, 0.34)',
    glowColor: 'rgba(251, 191, 36, 0.16)',
    velvetTop: 'rgba(255, 254, 249, 0.96)',
    velvetMid: 'rgba(253, 249, 239, 0.97)',
    velvetBot: 'rgba(250, 244, 254, 0.96)',
    accentA: '#d97706',
    accentB: '#ec4899',
    accentC: '#8b5cf6',
    swatches: ['#eab308', '#f472b6', '#fffbeb']
  },
  {
    id: 'prism_frost_deer',
    number: 9,
    name: 'Lộc Thần Pha Lê Hoa Xuân',
    region: 'Hộ Vệ • Thánh Lâm',
    category: 'arcane_guardians',
    icon: '🦌',
    mascotEmoji: '🦌',
    mascotName: 'Lộc Thần Pha Lê',
    mascotGreeting: 'Hương xuân thanh khiết cùng Lộc Thần học thật nhẹ nhàng!',
    badge: 'Thanh Nhã',
    subtitle: 'Sừng pha lê ngọc lam • Hoa đào nở trên sừng • Kem sữa dịu',
    description: 'Bé Nai Thần với cặp sừng pha lê trong suốt nở hoa anh đào, phối bảng màu ngọc lam – kem ấm tinh tế.',
    pattern: 'jade_mist',
    borderColor: 'rgba(20, 184, 166, 0.34)',
    glowColor: 'rgba(20, 184, 166, 0.15)',
    velvetTop: 'rgba(251, 255, 254, 0.96)',
    velvetMid: 'rgba(241, 251, 250, 0.97)',
    velvetBot: 'rgba(253, 245, 249, 0.96)',
    accentA: '#0d9488',
    accentB: '#ec4899',
    accentC: '#f59e0b',
    swatches: ['#14b8a6', '#f472b6', '#f0fdfa']
  },
  {
    id: 'solar_amber_griffin',
    number: 10,
    name: 'Sư Tử Cánh Hổ Phách',
    region: 'Hộ Vệ • Thái Dương',
    category: 'arcane_guardians',
    icon: '🦁',
    mascotEmoji: '🦁',
    mascotName: 'Sư Tử Cánh Hổ Phách',
    mascotGreeting: 'Tự tin bản lĩnh như Hộ Vệ Thái Dương vượt mọi thử thách!',
    badge: 'Bản Lĩnh',
    subtitle: 'Vương miện hổ phách • Cánh thiên thần sứ trắng • Đuôi lửa nắng',
    description: 'Bé Griffin sư tử có cánh oai phong nhưng siêu dễ thương, phối tông mật ong ấm dịu giúp giao diện tràn đầy năng lượng tích cực.',
    pattern: 'solar_crest',
    borderColor: 'rgba(245, 158, 11, 0.34)',
    glowColor: 'rgba(245, 158, 11, 0.16)',
    velvetTop: 'rgba(255, 254, 248, 0.96)',
    velvetMid: 'rgba(254, 248, 236, 0.97)',
    velvetBot: 'rgba(255, 244, 240, 0.96)',
    accentA: '#d97706',
    accentB: '#f43f5e',
    accentC: '#fbbf24',
    swatches: ['#f59e0b', '#fb7185', '#fffbeb']
  },

  // ===================== 3. TINH LINH THIÊN NHIÊN & MỘNG CẢNH (5) =====================
  {
    id: 'sakura_spirit_tanuki',
    number: 11,
    name: 'Tiểu Ly Hoa Anh Đào',
    region: 'Thiên Nhiên • Anh Đào',
    category: 'nature_mystics',
    icon: '🌸',
    mascotEmoji: '🦝',
    mascotName: 'Tiểu Ly Anh Đào',
    mascotGreeting: 'Lá phép anh đào biến mỗi giờ học thành chuyến phiêu lưu vui!',
    badge: 'Xuân Hồng Phấn',
    subtitle: 'Lá phép biến hóa • Đuôi bông sọc hồng • Cánh hoa anh đào',
    description: 'Chú Tanuki tinh linh mang chiếc lá phép anh đào xinh xắn trên đầu, tông hồng phấn kem sữa vô cùng ngọt ngào và êm mắt.',
    pattern: 'sakura_bloom',
    borderColor: 'rgba(236, 72, 153, 0.32)',
    glowColor: 'rgba(244, 114, 182, 0.15)',
    velvetTop: 'rgba(255, 252, 253, 0.96)',
    velvetMid: 'rgba(254, 245, 249, 0.97)',
    velvetBot: 'rgba(254, 249, 240, 0.96)',
    accentA: '#db2777',
    accentB: '#10b981',
    accentC: '#f59e0b',
    swatches: ['#ec4899', '#34d399', '#fdf2f8']
  },
  {
    id: 'lotus_dew_koi',
    number: 12,
    name: 'Cá Chép Sương Sen Ngọc',
    region: 'Thiên Nhiên • Hồ Sen',
    category: 'nature_mystics',
    icon: '🪷',
    mascotEmoji: '🐟',
    mascotName: 'Cá Chép Sương Sen',
    mascotGreeting: 'Kiên trì từng bước như Cá Chép hóa rồng trên đài sen ngọc!',
    badge: 'Thanh Khiết',
    subtitle: 'Vây lụa hoàng kim • Đài sen hồng phấn • Giọt sương pha lê',
    description: 'Chú Cá Chép sứ trắng ánh hồng bơi trên đài sen dịu dàng với giọt sương pha lê, tạo cảm giác tĩnh tại khi ôn luyện.',
    pattern: 'sakura_bloom',
    borderColor: 'rgba(244, 63, 94, 0.30)',
    glowColor: 'rgba(251, 113, 133, 0.14)',
    velvetTop: 'rgba(255, 253, 252, 0.96)',
    velvetMid: 'rgba(254, 246, 248, 0.97)',
    velvetBot: 'rgba(242, 249, 254, 0.96)',
    accentA: '#e11d48',
    accentB: '#f59e0b',
    accentC: '#0ea5e9',
    swatches: ['#fb7185', '#fbbf24', '#fff1f2']
  },
  {
    id: 'emerald_moss_spirit',
    number: 13,
    name: 'Tinh Linh Rêu Ngọc Lục Bảo',
    region: 'Thiên Nhiên • Rừng Ngọc',
    category: 'nature_mystics',
    icon: '🌿',
    mascotEmoji: '🌱',
    mascotName: 'Tinh Linh Rêu Ngọc',
    mascotGreeting: 'Mầm xanh tri thức lớn lên mỗi ngày cùng Tinh Linh Rêu Ngọc!',
    badge: 'Thư Giãn Mắt',
    subtitle: 'Vương miện pha lê lục bảo • Chồi non phát sáng • Đom đóm rừng',
    description: 'Tinh linh rừng xanh với cụm pha lê lục bảo trên đỉnh đầu và ánh đom đóm nhẹ, bảng màu xanh lá mát cực kỳ bảo vệ mắt.',
    pattern: 'jade_mist',
    borderColor: 'rgba(16, 185, 129, 0.34)',
    glowColor: 'rgba(34, 197, 94, 0.15)',
    velvetTop: 'rgba(251, 255, 252, 0.96)',
    velvetMid: 'rgba(242, 252, 245, 0.97)',
    velvetBot: 'rgba(241, 249, 254, 0.96)',
    accentA: '#059669',
    accentB: '#84cc16',
    accentC: '#0ea5e9',
    swatches: ['#10b981', '#84cc16', '#f0fdf4']
  },
  {
    id: 'velvet_moth_fairy',
    number: 14,
    name: 'Tinh Linh Bướm Nguyệt Nhung',
    region: 'Thiên Nhiên • Mộng Cảnh',
    category: 'nature_mystics',
    icon: '🦋',
    mascotEmoji: '🦋',
    mascotName: 'Bướm Nguyệt Nhung',
    mascotGreeting: 'Đôi cánh ánh trăng êm ái giúp bé bay cao trong thế giới ngôn ngữ!',
    badge: 'Mộng Mơ',
    subtitle: 'Cánh bướm nguyệt quang • Ánh sao bạc hà • Cổ lông tuyết trắng',
    description: 'Bé Bướm Nguyệt lông trắng mịn với đôi cánh đa sắc tím oải hương – bạc hà tinh xảo, siêu huyền bí và dễ thương.',
    pattern: 'astral_orbit',
    borderColor: 'rgba(124, 58, 237, 0.32)',
    glowColor: 'rgba(139, 92, 246, 0.15)',
    velvetTop: 'rgba(252, 253, 255, 0.96)',
    velvetMid: 'rgba(246, 244, 254, 0.97)',
    velvetBot: 'rgba(241, 252, 247, 0.96)',
    accentA: '#7c3aed',
    accentB: '#10b981',
    accentC: '#f59e0b',
    swatches: ['#8b5cf6', '#34d399', '#f5f3ff']
  },
  {
    id: 'pearl_shell_otter',
    number: 15,
    name: 'Rái Cá Ngọc Trai Biển Xanh',
    region: 'Thiên Nhiên • Đại Dương',
    category: 'nature_mystics',
    icon: '🦦',
    mascotEmoji: '🦦',
    mascotName: 'Rái Cá Ngọc Trai',
    mascotGreeting: 'Cùng Rái Cá sưu tầm thật nhiều viên ngọc từ vựng lấp lánh!',
    badge: 'Ngọc Trai 3D',
    subtitle: 'Ngai vỏ sò hồng • Viên ngọc trai khổng lồ • Sóng biển trong',
    description: 'Chú Rái Cá nhỏ đáng yêu ôm viên ngọc trai cầu vồng trước ngai vỏ sò pastel, phối tông cát kem & xanh biển dịu nhẹ.',
    pattern: 'aurora_wave',
    borderColor: 'rgba(2, 132, 199, 0.32)',
    glowColor: 'rgba(14, 165, 233, 0.15)',
    velvetTop: 'rgba(251, 254, 255, 0.96)',
    velvetMid: 'rgba(242, 250, 253, 0.97)',
    velvetBot: 'rgba(253, 245, 250, 0.96)',
    accentA: '#0284c7',
    accentB: '#ec4899',
    accentC: '#f59e0b',
    swatches: ['#0ea5e9', '#f472b6', '#f0f9ff']
  },

  // ===================== 4. HUYỀN THOẠI BĂNG TUYẾT & ÁNH SÁNG (5) =====================
  {
    id: 'glacier_aurora_bear',
    number: 16,
    name: 'Gấu Tuyết Cực Quang Băng Tinh',
    region: 'Huyền Thoại • Băng Tinh',
    category: 'frost_mythics',
    icon: '❄️',
    mascotEmoji: '🐻‍❄️',
    mascotName: 'Gấu Tuyết Cực Quang',
    mascotGreeting: 'Mát lành như tuyết pha lê, đầu óc luôn tỉnh táo và sáng suốt!',
    badge: 'Pha Lê Tuyết',
    subtitle: 'Vương miện bông tuyết 6 cánh • Khăn cực quang • Sương băng dịu',
    description: 'Bé Gấu Bắc Cực trắng muốt đội vương miện bông tuyết pha lê và khăn choàng cực quang, tạo nền sáng xanh băng thanh thoát.',
    pattern: 'aurora_wave',
    borderColor: 'rgba(56, 189, 248, 0.36)',
    glowColor: 'rgba(56, 189, 248, 0.16)',
    velvetTop: 'rgba(252, 254, 255, 0.96)',
    velvetMid: 'rgba(241, 248, 255, 0.97)',
    velvetBot: 'rgba(243, 245, 255, 0.96)',
    accentA: '#0284c7',
    accentB: '#10b981',
    accentC: '#6366f1',
    swatches: ['#38bdf8', '#34d399', '#f0f9ff']
  },
  {
    id: 'mirage_opal_kirin',
    number: 17,
    name: 'Kỳ Lân Bạch Ngọc Cát Tường',
    region: 'Huyền Thoại • Bạch Ngọc',
    category: 'frost_mythics',
    icon: '✨',
    mascotEmoji: '🦄',
    mascotName: 'Kỳ Lân Bạch Ngọc',
    mascotGreeting: 'Dải lụa tiên bạch ngọc mang may mắn đến từng bài kiểm tra!',
    badge: 'Bạch Ngọc Opal',
    subtitle: 'Dải lụa tiên ngũ sắc • Sừng ngọc lam • Ánh xà cừ tinh tế',
    description: 'Linh thú Kỳ Lân Bạch Ngọc ánh xà cừ với dải lụa tiên bay quanh vai, thanh cao, huyền bí và cực kỳ sang trọng.',
    pattern: 'crystal_prism',
    borderColor: 'rgba(99, 102, 241, 0.34)',
    glowColor: 'rgba(99, 102, 241, 0.15)',
    velvetTop: 'rgba(253, 253, 255, 0.96)',
    velvetMid: 'rgba(245, 248, 255, 0.97)',
    velvetBot: 'rgba(253, 246, 252, 0.96)',
    accentA: '#4f46e5',
    accentB: '#0d9488',
    accentC: '#ec4899',
    swatches: ['#6366f1', '#14b8a6', '#eef2ff']
  },
  {
    id: 'dream_lantern_panda',
    number: 18,
    name: 'Gấu Trúc Đèn Lồng Mộng Sao',
    region: 'Huyền Thoại • Mộng Sao',
    category: 'frost_mythics',
    icon: '🐼',
    mascotEmoji: '🐼',
    mascotName: 'Gấu Trúc Đèn Sao',
    mascotGreeting: 'Ánh đèn lồng mộng sao giúp bé học vui mà chẳng bao giờ mỏi!',
    badge: 'HSK & Song Ngữ',
    subtitle: 'Áo choàng ngọc bích • Trượng trăng đèn sao • Nền trà ngọc dịu',
    description: 'Bé Gấu Trúc khoác áo choàng ngọc bích cầm trượng đèn lồng sao vàng ấm áp, phối tông ngọc trà & kem vô cùng dịu mắt.',
    pattern: 'jade_mist',
    borderColor: 'rgba(13, 148, 136, 0.34)',
    glowColor: 'rgba(20, 184, 166, 0.15)',
    velvetTop: 'rgba(251, 255, 253, 0.96)',
    velvetMid: 'rgba(242, 250, 247, 0.97)',
    velvetBot: 'rgba(254, 249, 239, 0.96)',
    accentA: '#0d9488',
    accentB: '#d97706',
    accentC: '#6366f1',
    swatches: ['#0d9488', '#f59e0b', '#f0fdfa']
  },
  {
    id: 'starweaver_shiba',
    number: 19,
    name: 'Khuyển Thần Dệt Sao Vàng',
    region: 'Huyền Thoại • Tinh Tú',
    category: 'frost_mythics',
    icon: '🐕',
    mascotEmoji: '🐕',
    mascotName: 'Khuyển Thần Dệt Sao',
    mascotGreeting: 'Chăm chỉ tích sao mỗi ngày cùng Khuyển Thần siêu trung thành!',
    badge: 'Thân Thiện',
    subtitle: 'Ngọc sao lơ lửng • Khăn lụa xanh trời • Sắc mật ong dịu nhẹ',
    description: 'Chú Shiba thần hộ mệnh với viên ngọc sao phát sáng giữa đôi tai và khăn lụa xanh thiên thanh, năng động và ấm áp.',
    pattern: 'solar_crest',
    borderColor: 'rgba(245, 158, 11, 0.34)',
    glowColor: 'rgba(245, 158, 11, 0.15)',
    velvetTop: 'rgba(255, 254, 249, 0.96)',
    velvetMid: 'rgba(254, 248, 238, 0.97)',
    velvetBot: 'rgba(241, 248, 254, 0.96)',
    accentA: '#d97706',
    accentB: '#0284c7',
    accentC: '#fbbf24',
    swatches: ['#f59e0b', '#38bdf8', '#fffbeb']
  },
  {
    id: 'aether_crown_pegasus',
    number: 20,
    name: 'Thiên Mã Vương Miện Quang Minh',
    region: 'Huyền Thoại • Thiên Giới',
    category: 'frost_mythics',
    icon: '🪽',
    mascotEmoji: '🦄',
    mascotName: 'Thiên Mã Quang Minh',
    mascotGreeting: 'Sải cánh Thiên Mã chinh phục đỉnh cao tri thức song ngữ!',
    badge: 'Flagship Pro',
    subtitle: 'Vòng hào quang hoàng kim • Cánh pha lê viền vàng • Ghim ngọc lam',
    description: 'Thiên Mã trắng sứ với đôi cánh pha lê ánh vàng và vòng hào quang trí tuệ, biểu tượng tinh hoa của Học Viện Sáng Dịu.',
    pattern: 'astral_orbit',
    borderColor: 'rgba(99, 102, 241, 0.34)',
    glowColor: 'rgba(99, 102, 241, 0.16)',
    velvetTop: 'rgba(252, 253, 255, 0.96)',
    velvetMid: 'rgba(244, 246, 255, 0.97)',
    velvetBot: 'rgba(253, 245, 251, 0.96)',
    accentA: '#4f46e5',
    accentB: '#ec4899',
    accentC: '#f59e0b',
    swatches: ['#6366f1', '#f472b6', '#eef2ff']
  }
];

export const LAYOUT_MOTIF_IDS = LAYOUT_MOTIFS_CATALOG.map((m) => m.id);
const MOTIF_MAP = new Map(LAYOUT_MOTIFS_CATALOG.map((m) => [m.id, m]));

export function resolveLayoutMotif(id) {
  const key = String(id || '').trim();
  return MOTIF_MAP.get(key) || MOTIF_MAP.get(DEFAULT_LAYOUT_MOTIF_ID) || LAYOUT_MOTIFS_CATALOG[0];
}

export function buildMotifCssVars(motifInput, uiTheme) {
  const m = typeof motifInput === 'string' ? resolveLayoutMotif(motifInput) : (motifInput || LAYOUT_MOTIFS_CATALOG[0]);
  const resolvedTheme =
    uiTheme ||
    (typeof document !== 'undefined' && document.documentElement?.dataset?.theme) ||
    'daylight';
  const isDark = resolvedTheme === 'cosmic';
  return {
    '--uni-top-cloud-ribbon': buildTopRibbonSvg(m.pattern, m.accentA, m.accentB, m.accentC),
    '--uni-cloud-crest-tl': buildCornerCrestSvg(m.pattern, m.accentA, m.accentB, m.accentC, false),
    '--uni-cloud-crest-br': buildCornerCrestSvg(m.pattern, m.accentA, m.accentB, m.accentC, true),
    '--uni-celestial-rim-top': `linear-gradient(90deg, ${m.accentB} 0%, ${m.accentA} 32%, ${m.accentC} 52%, ${m.accentA} 74%, ${m.accentB} 100%)`,
    '--kawaii-pink-rim': isDark ? `color-mix(in srgb, ${m.accentA} 48%, rgba(255, 255, 255, 0.24))` : m.borderColor,
    '--kawaii-gold-rim': isDark ? `color-mix(in srgb, ${m.accentC} 52%, rgba(255, 255, 255, 0.24))` : m.borderColor,
    '--kawaii-velvet-top': isDark ? `color-mix(in srgb, ${m.accentA} 14%, rgba(28, 19, 64, 0.94))` : m.velvetTop,
    '--kawaii-velvet-mid': isDark ? `color-mix(in srgb, ${m.accentB} 10%, rgba(16, 13, 44, 0.96))` : m.velvetMid,
    '--kawaii-velvet-bot': isDark ? 'rgba(11, 14, 38, 0.97)' : m.velvetBot,
    '--motif-accent-a': m.accentA,
    '--motif-accent-b': m.accentB,
    '--motif-accent-c': m.accentC,
    '--motif-glow': isDark ? `color-mix(in srgb, ${m.accentA} 32%, transparent)` : m.glowColor
  };
}

export function getMotifPreviewRibbonUri(motifInput) {
  const m = typeof motifInput === 'string' ? resolveLayoutMotif(motifInput) : (motifInput || LAYOUT_MOTIFS_CATALOG[0]);
  return buildTopRibbonSvg(m.pattern, m.accentA, m.accentB, m.accentC);
}

export function applyLayoutMotifToDocument(motifId, isPreview = false, uiTheme) {
  const motif = resolveLayoutMotif(motifId);
  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    root.dataset.layoutMotif = motif.id;
    root.dataset.motifCategory = motif.category || 'celestial_spirits';
    root.dataset.motifPattern = motif.pattern || 'astral_orbit';
    const vars = buildMotifCssVars(motif, uiTheme);
    for (const [k, v] of Object.entries(vars)) {
      root.style.setProperty(k, v);
    }
  }
  if (typeof window !== 'undefined' && isPreview) {
    try {
      window.dispatchEvent(new CustomEvent('kids-layout-motif-preview', { detail: { motifId: motif.id } }));
    } catch {}
  }
  return motif;
}
