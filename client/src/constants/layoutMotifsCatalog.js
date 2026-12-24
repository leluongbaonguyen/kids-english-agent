/**
 * layoutMotifsCatalog.js — 20 Bespoke Ultra-Detailed Vietnamese Heritage,
 * Lý Dynasty Dragon, Super Christmas & Mascot Layout Border Motif Themes (V26.0)
 *
 * - Strictly balanced 4 Categories × 5 Themes = 20 Even Themes
 * - Pure static inline SVG data URIs + CSS custom properties (0% CPU, locked 60 FPS)
 * - Managed 100% live by Admin via systemConfig.layoutMotifId & synced in <1s to all devices
 */

export const DEFAULT_LAYOUT_MOTIF_ID = 'ly_dynasty_dragon';

export const LAYOUT_MOTIF_CATEGORIES = [
  { id: 'all', label: '✨ Tất Cả 20 Họa Tiết', shortLabel: 'Tất Cả (20)' },
  { id: 'dragon_north', label: '🐉 Rồng Thời Lý & Bắc Bộ (5)', shortLabel: 'Rồng & Bắc' },
  { id: 'christmas', label: '🎄 Siêu Giáng Sinh Noel (5)', shortLabel: 'Giáng Sinh' },
  { id: 'central_south', label: '🏮 Di Sản Trung & Nam Bộ (5)', shortLabel: 'Trung & Nam' },
  { id: 'mascots', label: '✨ Linh Vật Học Thuật Việt (5)', shortLabel: 'Linh Vật' }
];

function encodeSvgUri(svg) {
  return `url("data:image/svg+xml,${encodeURIComponent(svg.replace(/\s+/g, ' ').trim())}")`;
}

function buildTopRibbonSvg(pattern, a, b, c) {
  switch (pattern) {
    case 'ly_dragon':
      // Sinuous Lý Dynasty Dragon wave + pearl-chasing auspicious leaf-cloud scrolls
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='20' viewBox='0 0 360 20' fill='none'>
          <path d='M0 10 C22 2, 42 18, 64 10 C86 2, 106 18, 128 10 C150 2, 170 18, 192 10 C214 2, 234 18, 256 10 C278 2, 298 18, 320 10 C338 3, 350 14, 360 10' stroke='${a}' stroke-opacity='0.78' stroke-width='1.7' stroke-linecap='round'/>
          <path d='M12 13 C28 6, 44 16, 60 9 M140 13 C156 6, 172 16, 188 9 M268 13 C284 6, 300 16, 316 9' stroke='${b}' stroke-opacity='0.65' stroke-width='1.1' stroke-linecap='round'/>
          <circle cx='180' cy='9' r='3.6' fill='${c}' fill-opacity='0.92'/>
          <circle cx='180' cy='9' r='6.2' stroke='${a}' stroke-opacity='0.58' stroke-width='1'/>
          <path d='M168 9 Q172 4 176 7 M192 9 Q188 4 184 7' stroke='${a}' stroke-opacity='0.8' stroke-width='1.1'/>
          <circle cx='64' cy='9' r='1.8' fill='${c}' fill-opacity='0.82'/>
          <circle cx='296' cy='9' r='1.8' fill='${c}' fill-opacity='0.82'/>
        </svg>`
      );

    case 'christmas':
      // Festive Christmas pine garland, crystal snowflakes, holly berries & golden jingle bells
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='20' viewBox='0 0 360 20' fill='none'>
          <path d='M0 7 Q45 16, 90 7 T180 7 T270 7 T360 7' stroke='${b}' stroke-opacity='0.78' stroke-width='1.8' stroke-linecap='round'/>
          <path d='M0 10 Q45 18, 90 10 T180 10 T270 10 T360 10' stroke='${a}' stroke-opacity='0.55' stroke-width='1.1' stroke-dasharray='6 5'/>
          <path d='M90 3 L90 13 M85 8 L95 8 M86.5 4.5 L93.5 11.5 M93.5 4.5 L86.5 11.5' stroke='${c}' stroke-opacity='0.9' stroke-width='1.2' stroke-linecap='round'/>
          <path d='M270 3 L270 13 M265 8 L275 8 M266.5 4.5 L273.5 11.5 M273.5 4.5 L266.5 11.5' stroke='${c}' stroke-opacity='0.9' stroke-width='1.2' stroke-linecap='round'/>
          <path d='M180 2 L182.2 6.8 L187 8 L182.2 9.4 L180 14 L177.8 9.4 L173 8 L177.8 6.8 Z' fill='${a}' fill-opacity='0.95'/>
          <circle cx='45' cy='12' r='2.2' fill='${a}' fill-opacity='0.86'/>
          <circle cx='135' cy='12' r='2.2' fill='${a}' fill-opacity='0.86'/>
          <circle cx='225' cy='12' r='2.2' fill='${a}' fill-opacity='0.86'/>
          <circle cx='315' cy='12' r='2.2' fill='${a}' fill-opacity='0.86'/>
        </svg>`
      );

    case 'dong_son':
      // Đông Sơn Bronze Drum geometric sun-rays & Lạc bird triangles
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='20' viewBox='0 0 360 20' fill='none'>
          <path d='M0 13 L12 5 L24 13 L36 5 L48 13 L60 5 L72 13 L84 5 L96 13 L108 5 L120 13 L132 5 L144 13 L156 5 L168 13 L180 5 L192 13 L204 5 L216 13 L228 5 L240 13 L252 5 L264 13 L276 5 L288 13 L300 5 L312 13 L324 5 L336 13 L348 5 L360 13' stroke='${a}' stroke-opacity='0.64' stroke-width='1.2'/>
          <circle cx='180' cy='10' r='4.2' fill='${a}' fill-opacity='0.88'/>
          <circle cx='90' cy='10' r='2.2' fill='${b}' fill-opacity='0.82'/>
          <circle cx='270' cy='10' r='2.2' fill='${b}' fill-opacity='0.82'/>
          <line x1='0' y1='15' x2='360' y2='15' stroke='${c}' stroke-opacity='0.44' stroke-width='1' stroke-dasharray='4 4'/>
        </svg>`
      );

    case 'lantern_viet':
      // Hội An glowing silk lanterns & Huế imperial cloud wave
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='20' viewBox='0 0 360 20' fill='none'>
          <path d='M0 5 Q90 14, 180 5 T360 5' stroke='${a}' stroke-opacity='0.72' stroke-width='1.3'/>
          <ellipse cx='60' cy='11' rx='5.5' ry='6.5' fill='${a}' fill-opacity='0.82' stroke='${c}' stroke-width='0.9'/>
          <ellipse cx='180' cy='10' rx='6.2' ry='7.2' fill='${b}' fill-opacity='0.86' stroke='${c}' stroke-width='1'/>
          <ellipse cx='300' cy='11' rx='5.5' ry='6.5' fill='${a}' fill-opacity='0.82' stroke='${c}' stroke-width='0.9'/>
          <circle cx='120' cy='9' r='2' fill='${c}' fill-opacity='0.8'/>
          <circle cx='240' cy='9' r='2' fill='${c}' fill-opacity='0.8'/>
        </svg>`
      );

    case 'lotus_blossom':
    default:
      // Vietnamese Lotus / Peach / Apricot Blossom delicate ribbon
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='360' height='20' viewBox='0 0 360 20' fill='none'>
          <path d='M0 10 Q45 3, 90 10 T180 10 T270 10 T360 10' stroke='${a}' stroke-opacity='0.72' stroke-width='1.4'/>
          <path d='M0 13 Q45 7, 90 13 T180 13 T270 13 T360 13' stroke='${b}' stroke-opacity='0.48' stroke-width='1' stroke-dasharray='7 4'/>
          <path d='M180 3 C183 6, 186 9, 180 14 C174 9, 177 6, 180 3 Z' fill='${a}' fill-opacity='0.92'/>
          <path d='M172 11 C175 7, 178 9, 180 13 C175 13, 173 12, 172 11 Z' fill='${b}' fill-opacity='0.82'/>
          <path d='M188 11 C185 7, 182 9, 180 13 C185 13, 187 12, 188 11 Z' fill='${b}' fill-opacity='0.82'/>
          <circle cx='90' cy='9' r='2.3' fill='${c}' fill-opacity='0.86'/>
          <circle cx='270' cy='9' r='2.3' fill='${c}' fill-opacity='0.86'/>
        </svg>`
      );
  }
}

function buildCornerCrestSvg(pattern, a, b, c, mirrored = false) {
  const tx = mirrored ? `transform='translate(140 68) scale(-1 -1)'` : '';
  switch (pattern) {
    case 'ly_dragon':
      // Ornate Lý Dynasty Dragon Crest (sinuous golden dragon neck + auspicious bodhi-leaf clouds + pearl)
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='68' viewBox='0 0 140 68' fill='none'>
          <g ${tx}>
            <path d='M4 54 C14 26, 36 16, 54 26 C68 34, 82 14, 102 18 C114 20, 120 12, 128 8' stroke='${a}' stroke-opacity='0.58' stroke-width='2.1' stroke-linecap='round'/>
            <path d='M12 46 C22 28, 38 24, 52 32 C64 38, 78 22, 96 25' stroke='${b}' stroke-opacity='0.48' stroke-width='1.35' stroke-linecap='round'/>
            <path d='M18 18 C24 8, 40 7, 48 15 C56 9, 70 11, 76 20 C68 25, 58 24, 50 20 C42 25, 28 24, 18 18 Z' fill='${a}' fill-opacity='0.12' stroke='${a}' stroke-opacity='0.52' stroke-width='1.2'/>
            <circle cx='116' cy='26' r='4.2' fill='${c}' fill-opacity='0.82'/>
            <circle cx='116' cy='26' r='7.4' stroke='${a}' stroke-opacity='0.46' stroke-width='1'/>
            <path d='M6 26 Q14 20 22 24 M34 10 Q42 5 48 11' stroke='${c}' stroke-opacity='0.62' stroke-width='1.1' stroke-linecap='round'/>
          </g>
        </svg>`
      );

    case 'christmas':
      // Pine branch corner + crystal snowflake + red holly berries + golden sparkle star
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='68' viewBox='0 0 140 68' fill='none'>
          <g ${tx}>
            <path d='M4 52 C14 28, 38 14, 78 10 C98 8, 114 10, 128 14' stroke='${b}' stroke-opacity='0.64' stroke-width='2.2' stroke-linecap='round'/>
            <path d='M18 32 L12 20 M28 24 L24 12 M44 18 L42 6 M62 14 L64 4 M84 11 L90 3' stroke='${b}' stroke-opacity='0.52' stroke-width='1.3' stroke-linecap='round'/>
            <circle cx='26' cy='26' r='3.2' fill='${a}' fill-opacity='0.86'/>
            <circle cx='33' cy='29' r='2.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='29' cy='21' r='2.5' fill='${a}' fill-opacity='0.78'/>
            <g stroke='${c}' stroke-opacity='0.78' stroke-width='1.3' stroke-linecap='round'>
              <path d='M104 20 L104 38 M95 29 L113 29 M97.5 22.5 L110.5 35.5 M110.5 22.5 L97.5 35.5'/>
            </g>
            <path d='M66 26 L68 31 L73 33 L68 35 L66 40 L64 35 L59 33 L64 31 Z' fill='${c}' fill-opacity='0.76'/>
          </g>
        </svg>`
      );

    case 'dong_son':
      // Đông Sơn quarter sun burst + flying Lạc crane silhouette
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='68' viewBox='0 0 140 68' fill='none'>
          <g ${tx}>
            <circle cx='18' cy='18' r='12' fill='${a}' fill-opacity='0.14' stroke='${a}' stroke-opacity='0.58' stroke-width='1.3'/>
            <path d='M18 2 L18 6 M34 18 L30 18 M29 7 L26 10 M29 29 L26 26 M7 29 L10 26' stroke='${a}' stroke-opacity='0.7' stroke-width='1.2'/>
            <path d='M44 26 Q58 14, 74 22 Q64 22, 58 28 Z' fill='${b}' fill-opacity='0.52'/>
            <path d='M82 18 Q96 8, 114 16 Q102 16, 94 22 Z' fill='${c}' fill-opacity='0.48'/>
            <path d='M6 48 Q42 36, 86 44 T132 34' stroke='${a}' stroke-opacity='0.42' stroke-width='1.1' stroke-dasharray='5 4'/>
          </g>
        </svg>`
      );

    case 'lantern_viet':
      // Hanging silk Hội An lantern + imperial cloud flourish
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='68' viewBox='0 0 140 68' fill='none'>
          <g ${tx}>
            <line x1='26' y1='2' x2='26' y2='14' stroke='${c}' stroke-opacity='0.75' stroke-width='1.4'/>
            <ellipse cx='26' cy='26' rx='11' ry='13' fill='${a}' fill-opacity='0.22' stroke='${a}' stroke-opacity='0.68' stroke-width='1.3'/>
            <ellipse cx='26' cy='26' rx='5.5' ry='13' stroke='${c}' stroke-opacity='0.55' stroke-width='1'/>
            <line x1='26' y1='39' x2='26' y2='50' stroke='${c}' stroke-opacity='0.75' stroke-width='1.6'/>
            <path d='M48 18 C58 8, 76 9, 84 18 C94 12, 110 14, 118 24' stroke='${b}' stroke-opacity='0.54' stroke-width='1.4' stroke-linecap='round'/>
            <circle cx='98' cy='10' r='2' fill='${c}' fill-opacity='0.8'/>
          </g>
        </svg>`
      );

    case 'lotus_blossom':
    default:
      // Blooming 5-petal Lotus / Đào / Mai blossom corner + silk cloud sweep
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='140' height='68' viewBox='0 0 140 68' fill='none'>
          <g ${tx}>
            <path d='M4 50 C20 34, 48 18, 96 14 C112 13, 124 16, 134 22' stroke='${b}' stroke-opacity='0.52' stroke-width='1.5' stroke-linecap='round'/>
            <g transform='translate(32 24)'>
              <circle cx='0' cy='-7' r='5' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='6.6' cy='-2.2' r='5' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='4.1' cy='5.6' r='5' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='-4.1' cy='5.6' r='5' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='-6.6' cy='-2.2' r='5' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='0' cy='0' r='3' fill='${c}' fill-opacity='0.9'/>
            </g>
            <circle cx='78' cy='16' r='3.5' fill='${a}' fill-opacity='0.55'/>
            <circle cx='106' cy='24' r='2.2' fill='${c}' fill-opacity='0.78'/>
          </g>
        </svg>`
      );
  }
}

export const LAYOUT_MOTIFS_CATALOG = [
  // ===================== 1. RỒNG THỜI LÝ & BẮC BỘ (5) =====================
  {
    id: 'ly_dynasty_dragon',
    number: 1,
    name: 'Rồng Thời Lý Thăng Long',
    region: 'Bắc Bộ • Hoàng Cung',
    category: 'dragon_north',
    icon: '🐉',
    mascotEmoji: '🐲',
    mascotName: 'Bé Rồng Lý Vàng',
    badge: 'Di Sản Mặc Định',
    subtitle: 'Rồng uốn lượn chầu ngọc • Mây lá đề Lý • Viền vàng son',
    description: 'Họa tiết Rồng Thời Lý tinh xảo uốn lượn mềm mại như sóng nước Thăng Long, kết hợp ngọc minh châu và viền nhung vàng son.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(253, 224, 71, 0.56)',
    glowColor: 'rgba(245, 158, 11, 0.30)',
    velvetTop: 'rgba(66, 28, 86, 0.91)',
    velvetMid: 'rgba(30, 19, 64, 0.93)',
    velvetBot: 'rgba(22, 32, 72, 0.91)',
    accentA: '#fde047',
    accentB: '#fb7185',
    accentC: '#fef08a',
    swatches: ['#fde047', '#e11d48', '#3b1c5c']
  },
  {
    id: 'dong_son_bronze',
    number: 2,
    name: 'Trống Đồng Đông Sơn',
    region: 'Bắc Bộ • Văn Lang',
    category: 'dragon_north',
    icon: '🥁',
    mascotEmoji: '🦅',
    mascotName: 'Chim Lạc Vàng',
    badge: '4000 Năm Văn Hiến',
    subtitle: 'Mặt trời 14 tia • Chim Lạc bay vòng • Viền đồng cổ ánh kim',
    description: 'Hoa văn Trống Đồng Ngọc Lũ khắc họa tinh thần Lạc Hồng với tia nắng vàng đồng và cánh chim Lạc sải bay.',
    pattern: 'dong_son',
    borderColor: 'rgba(251, 191, 36, 0.54)',
    glowColor: 'rgba(217, 119, 6, 0.28)',
    velvetTop: 'rgba(62, 38, 28, 0.91)',
    velvetMid: 'rgba(28, 22, 48, 0.93)',
    velvetBot: 'rgba(18, 24, 52, 0.91)',
    accentA: '#fbbf24',
    accentB: '#38bdf8',
    accentC: '#fef3c7',
    swatches: ['#fbbf24', '#b45309', '#1c1834']
  },
  {
    id: 'nhat_tan_peach',
    number: 3,
    name: 'Hoa Đào Nhật Tân Hà Nội',
    region: 'Bắc Bộ • Thủ Đô',
    category: 'dragon_north',
    icon: '🌸',
    mascotEmoji: '🐱',
    mascotName: 'Mèo Đào Xuân',
    badge: 'Xuân Hà Thành',
    subtitle: 'Cành đào phai 5 cánh • Nụ hồng chúm chím • Viền lụa hồng',
    description: 'Sắc hoa đào phai Nhật Tân thanh nhã điểm xuyết nhụy vàng và viền nhung mận dịu mắt đậm chất mùa xuân miền Bắc.',
    pattern: 'lotus_blossom',
    borderColor: 'rgba(249, 168, 212, 0.56)',
    glowColor: 'rgba(236, 72, 153, 0.30)',
    velvetTop: 'rgba(72, 26, 78, 0.91)',
    velvetMid: 'rgba(32, 18, 56, 0.93)',
    velvetBot: 'rgba(24, 20, 62, 0.91)',
    accentA: '#f9a8d4',
    accentB: '#fb7185',
    accentC: '#fde047',
    swatches: ['#f9a8d4', '#fb7185', '#481a4e']
  },
  {
    id: 'khue_van_cac',
    number: 4,
    name: 'Khuê Văn Các Văn Miếu',
    region: 'Bắc Bộ • Khuyến Học',
    category: 'dragon_north',
    icon: '🏯',
    mascotEmoji: '🦉',
    mascotName: 'Cú Trạng Nguyên',
    badge: 'Biểu Tượng Tri Thức',
    subtitle: 'Cửa tròn sao Khuê • Ngói son trầm ấm • Mây ngọc hiếu học',
    description: 'Cảm hứng Văn Miếu – Quốc Tử Giám tôn vinh truyền thống hiếu học ngàn đời của học sinh Việt Nam.',
    pattern: 'dong_son',
    borderColor: 'rgba(248, 113, 113, 0.52)',
    glowColor: 'rgba(251, 191, 36, 0.28)',
    velvetTop: 'rgba(64, 24, 52, 0.91)',
    velvetMid: 'rgba(26, 19, 54, 0.93)',
    velvetBot: 'rgba(18, 28, 64, 0.91)',
    accentA: '#fde047',
    accentB: '#f87171',
    accentC: '#67e8f9',
    swatches: ['#f87171', '#fde047', '#261742']
  },
  {
    id: 'ha_long_jade_dragon',
    number: 5,
    name: 'Vịnh Hạ Long Rồng Ngọc',
    region: 'Bắc Bộ • Kỳ Quan',
    category: 'dragon_north',
    icon: '⛰️',
    mascotEmoji: '🐉',
    mascotName: 'Rồng Ngọc Hạ Long',
    badge: 'Kỳ Quan Thế Giới',
    subtitle: 'Sóng rồng ngọc bích • Mây biển lam • Viền phỉ thúy ánh kim',
    description: 'Đường sóng rồng thời Lý kết hợp sắc ngọc lục bảo Vịnh Hạ Long mát mắt, tạo cảm giác thư thái khi học lâu.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(52, 211, 153, 0.54)',
    glowColor: 'rgba(16, 185, 129, 0.28)',
    velvetTop: 'rgba(16, 56, 74, 0.91)',
    velvetMid: 'rgba(16, 30, 62, 0.93)',
    velvetBot: 'rgba(14, 24, 54, 0.91)',
    accentA: '#34d399',
    accentB: '#38bdf8',
    accentC: '#fef08a',
    swatches: ['#34d399', '#38bdf8', '#10384a']
  },

  // ===================== 2. SIÊU GIÁNG SINH NOEL (5) =====================
  {
    id: 'christmas_santa_velvet',
    number: 6,
    name: 'Siêu Giáng Sinh Ông Già Noel',
    region: 'Mùa Lễ Hội • Noel',
    category: 'christmas',
    icon: '🎄',
    mascotEmoji: '🦌',
    mascotName: 'Tuần Lộc Mũi Đỏ',
    badge: 'Siêu Giáng Sinh',
    subtitle: 'Vòng lá thông xanh • Quả tầm gửi đỏ • Bông tuyết sao vàng',
    description: 'Không khí Siêu Giáng Sinh ấm áp với viền nhung đỏ-xanh thông, bông tuyết pha lê 6 cánh và ánh sao đêm thánh.',
    pattern: 'christmas',
    borderColor: 'rgba(251, 113, 133, 0.58)',
    glowColor: 'rgba(52, 211, 153, 0.30)',
    velvetTop: 'rgba(78, 22, 48, 0.91)',
    velvetMid: 'rgba(24, 34, 52, 0.93)',
    velvetBot: 'rgba(16, 44, 48, 0.91)',
    accentA: '#fb7185',
    accentB: '#34d399',
    accentC: '#fde047',
    swatches: ['#fb7185', '#34d399', '#fde047']
  },
  {
    id: 'christmas_snow_crystal',
    number: 7,
    name: 'Pha Lê Tuyết Đêm Thánh',
    region: 'Mùa Lễ Hội • Tuyết Trắng',
    category: 'christmas',
    icon: '❄️',
    mascotEmoji: '⛄',
    mascotName: 'Người Tuyết Chibi',
    badge: 'Băng Tuyết 3D',
    subtitle: 'Bông tuyết pha lê băng lam • Sao Bắc Đẩu • Viền bạc ánh trăng',
    description: 'Khung băng tuyết đêm Giáng Sinh trong trẻo với tinh thể pha lê xanh băng và ánh sao lấp lánh dịu mắt.',
    pattern: 'christmas',
    borderColor: 'rgba(125, 211, 252, 0.58)',
    glowColor: 'rgba(56, 189, 248, 0.30)',
    velvetTop: 'rgba(22, 46, 92, 0.91)',
    velvetMid: 'rgba(17, 26, 64, 0.93)',
    velvetBot: 'rgba(20, 22, 58, 0.91)',
    accentA: '#e0f2fe',
    accentB: '#38bdf8',
    accentC: '#fde047',
    swatches: ['#e0f2fe', '#38bdf8', '#162e5c']
  },
  {
    id: 'christmas_gingerbread',
    number: 8,
    name: 'Nhà Bánh Gừng Kẹo Gậy',
    region: 'Mùa Lễ Hội • Ngọt Ngào',
    category: 'christmas',
    icon: '🍪',
    mascotEmoji: '🧸',
    mascotName: 'Bé Bánh Gừng',
    badge: 'Siêu Cute Noel',
    subtitle: 'Kẹo gậy bạc hà • Kem tuyết vani • Viền caramen ấm áp',
    description: 'Phong cách tiệm bánh Giáng Sinh dễ thương với sọc kẹo gậy hồng đỏ, tuyết kem ngọt ngào và nơ vàng.',
    pattern: 'christmas',
    borderColor: 'rgba(253, 186, 116, 0.56)',
    glowColor: 'rgba(244, 114, 182, 0.28)',
    velvetTop: 'rgba(72, 34, 48, 0.91)',
    velvetMid: 'rgba(34, 22, 52, 0.93)',
    velvetBot: 'rgba(24, 20, 48, 0.91)',
    accentA: '#f472b6',
    accentB: '#fdba74',
    accentC: '#fef9c3',
    swatches: ['#fdba74', '#f472b6', '#482230']
  },
  {
    id: 'christmas_aurora_reindeer',
    number: 9,
    name: 'Cực Quang Tuần Lộc Bay',
    region: 'Mùa Lễ Hội • Bắc Cực',
    category: 'christmas',
    icon: '🦌',
    mascotEmoji: '🛷',
    mascotName: 'Tuần Lộc Sao Băng',
    badge: 'Cực Quang Noel',
    subtitle: 'Dải cực quang ngọc • Chuông bạc ngân vang • Sao băng đêm Noel',
    description: 'Đêm Giáng Sinh Bắc Cực rực rỡ dải cực quang ngọc bích – tím mộng mơ và bông tuyết ánh kim.',
    pattern: 'christmas',
    borderColor: 'rgba(110, 231, 183, 0.56)',
    glowColor: 'rgba(192, 132, 252, 0.30)',
    velvetTop: 'rgba(24, 52, 82, 0.91)',
    velvetMid: 'rgba(22, 22, 64, 0.93)',
    velvetBot: 'rgba(34, 20, 68, 0.91)',
    accentA: '#c084fc',
    accentB: '#34d399',
    accentC: '#fef08a',
    swatches: ['#34d399', '#c084fc', '#183452']
  },
  {
    id: 'christmas_pine_lantern',
    number: 10,
    name: 'Rừng Thông Đèn Lồng Noel',
    region: 'Mùa Lễ Hội • Ấm Áp',
    category: 'christmas',
    icon: '🔔',
    mascotEmoji: '🐻',
    mascotName: 'Gấu Bông Noel',
    badge: 'Ấm Áp Đêm Đông',
    subtitle: 'Cây thông đèn sao • Quả châu vàng • Khung nhung lục bảo',
    description: 'Rừng thông Noel lung linh ánh đèn vàng mật và quả châu hồng ngọc, tạo không gian học tập lễ hội siêu cuốn.',
    pattern: 'christmas',
    borderColor: 'rgba(253, 224, 71, 0.54)',
    glowColor: 'rgba(34, 197, 94, 0.28)',
    velvetTop: 'rgba(22, 54, 56, 0.91)',
    velvetMid: 'rgba(18, 28, 52, 0.93)',
    velvetBot: 'rgba(34, 20, 48, 0.91)',
    accentA: '#fde047',
    accentB: '#4ade80',
    accentC: '#fda4af',
    swatches: ['#4ade80', '#fde047', '#163638']
  },

  // ===================== 3. DI SẢN TRUNG & NAM BỘ (5) =====================
  {
    id: 'hue_imperial_phoenix',
    number: 11,
    name: 'Phượng Hoàng Cố Đô Huế',
    region: 'Trung Bộ • Thừa Thiên Huế',
    category: 'central_south',
    icon: '🦚',
    mascotEmoji: '🕊️',
    mascotName: 'Bé Phượng Tím Huế',
    badge: 'Cố Đô Di Sản',
    subtitle: 'Mây ngũ sắc tím Huế • Đèn lồng cung đình • Viền hoàng bào',
    description: 'Sắc tím mộng mơ Cố Đô Huế kết hợp hoa văn mây phượng cung đình và ánh vàng thanh tao.',
    pattern: 'lantern_viet',
    borderColor: 'rgba(216, 180, 254, 0.56)',
    glowColor: 'rgba(168, 85, 247, 0.30)',
    velvetTop: 'rgba(62, 24, 96, 0.91)',
    velvetMid: 'rgba(30, 16, 66, 0.93)',
    velvetBot: 'rgba(24, 18, 58, 0.91)',
    accentA: '#d8b4fe',
    accentB: '#f472b6',
    accentC: '#fde047',
    swatches: ['#c084fc', '#fde047', '#3e1860']
  },
  {
    id: 'hoi_an_lantern_night',
    number: 12,
    name: 'Phố Cổ Đèn Lồng Hội An',
    region: 'Trung Bộ • Quảng Nam',
    category: 'central_south',
    icon: '🏮',
    mascotEmoji: '🐰',
    mascotName: 'Thỏ Đèn Lồng',
    badge: 'Phố Cổ Sông Hoài',
    subtitle: 'Đèn lồng lụa ngũ sắc • Hoa đăng sông Hoài • Viền hổ phách',
    description: 'Đêm rằm Phố Cổ Hội An rực rỡ ánh đèn lồng đỏ – vàng – ngọc lấp lánh trên nền sông Hoài êm đềm.',
    pattern: 'lantern_viet',
    borderColor: 'rgba(251, 191, 36, 0.56)',
    glowColor: 'rgba(244, 63, 94, 0.30)',
    velvetTop: 'rgba(68, 28, 48, 0.91)',
    velvetMid: 'rgba(30, 20, 56, 0.93)',
    velvetBot: 'rgba(18, 28, 56, 0.91)',
    accentA: '#fb7185',
    accentB: '#fbbf24',
    accentC: '#fef08a',
    swatches: ['#fb7185', '#fbbf24', '#441c30']
  },
  {
    id: 'danang_dragon_bridge',
    number: 13,
    name: 'Cầu Rồng Đà Nẵng Phun Lửa',
    region: 'Trung Bộ • Đà Nẵng',
    category: 'central_south',
    icon: '🔥',
    mascotEmoji: '🐲',
    mascotName: 'Bé Rồng Lửa Mini',
    badge: 'Thành Phố Đáng Sống',
    subtitle: 'Vòm rồng vàng sông Hàn • Sóng biển Mỹ Khê • Ánh lửa năng động',
    description: 'Biểu tượng Cầu Rồng Đà Nẵng hiện đại hòa cùng sóng biển xanh cyan tươi trẻ và viền rồng vàng nổi bật.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(251, 146, 60, 0.56)',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    velvetTop: 'rgba(62, 30, 58, 0.91)',
    velvetMid: 'rgba(20, 24, 64, 0.93)',
    velvetBot: 'rgba(14, 38, 72, 0.91)',
    accentA: '#fb923c',
    accentB: '#38bdf8',
    accentC: '#fde047',
    swatches: ['#fb923c', '#38bdf8', '#142648']
  },
  {
    id: 'saigon_apricot_gold',
    number: 14,
    name: 'Hoa Mai Vàng Phương Nam',
    region: 'Nam Bộ • TP.HCM',
    category: 'central_south',
    icon: '🌼',
    mascotEmoji: '🦄',
    mascotName: 'Kỳ Lân Mai Vàng',
    badge: 'Nắng Ấm Sài Gòn',
    subtitle: 'Nhánh mai vàng 5 cánh • Đèn hoa rực rỡ • Viền nắng phương Nam',
    description: 'Sắc hoa mai vàng tươi tắn của mùa xuân Nam Bộ trên nền nhung chàm sâu giúp mọi bài học rạng rỡ tràn năng lượng.',
    pattern: 'lotus_blossom',
    borderColor: 'rgba(253, 224, 71, 0.58)',
    glowColor: 'rgba(250, 204, 21, 0.28)',
    velvetTop: 'rgba(58, 36, 74, 0.91)',
    velvetMid: 'rgba(26, 22, 60, 0.93)',
    velvetBot: 'rgba(18, 28, 62, 0.91)',
    accentA: '#fde047',
    accentB: '#fb923c',
    accentC: '#fffbeb',
    swatches: ['#fde047', '#fb923c', '#3a244a']
  },
  {
    id: 'dong_thap_lotus_jade',
    number: 15,
    name: 'Sen Hồng Đồng Tháp Mười',
    region: 'Nam Bộ • Miền Tây',
    category: 'central_south',
    icon: '🪷',
    mascotEmoji: '🐸',
    mascotName: 'Bé Ếch Lá Sen',
    badge: 'Quốc Hoa Việt Nam',
    subtitle: 'Đài sen hồng ngọc • Lá sen xanh mát • Sóng nước Cửu Long',
    description: 'Quốc hoa sen hồng thanh khiết vùng Đồng Tháp Mười kết hợp lá ngọc dịu mát, mang vẻ đẹp thuần Việt tinh tế.',
    pattern: 'lotus_blossom',
    borderColor: 'rgba(244, 114, 182, 0.56)',
    glowColor: 'rgba(52, 211, 153, 0.28)',
    velvetTop: 'rgba(56, 24, 72, 0.91)',
    velvetMid: 'rgba(20, 30, 58, 0.93)',
    velvetBot: 'rgba(16, 42, 58, 0.91)',
    accentA: '#f472b6',
    accentB: '#34d399',
    accentC: '#fde047',
    swatches: ['#f472b6', '#34d399', '#102a3a']
  },

  // ===================== 4. LINH VẬT HỌC THUẬT VIỆT (5) =====================
  {
    id: 'lac_hong_bamboo',
    number: 16,
    name: 'Tre Xanh Thánh Gióng',
    region: 'Bản Sắc Việt • Khí Phách',
    category: 'mascots',
    icon: '🎋',
    mascotEmoji: '🐴',
    mascotName: 'Ngựa Sắt Chibi',
    badge: 'Bản Lĩnh Việt',
    subtitle: 'Khóm tre ngọc vươn cao • Lá trúc thanh tao • Sao vàng kiên cường',
    description: 'Hình tượng lũy tre làng Việt Nam xanh mướt kết hợp biểu tượng Thánh Gióng vươn mình vượt mọi thử thách.',
    pattern: 'dong_son',
    borderColor: 'rgba(74, 222, 128, 0.54)',
    glowColor: 'rgba(34, 197, 94, 0.28)',
    velvetTop: 'rgba(20, 56, 58, 0.91)',
    velvetMid: 'rgba(16, 30, 52, 0.93)',
    velvetBot: 'rgba(14, 24, 48, 0.91)',
    accentA: '#4ade80',
    accentB: '#fde047',
    accentC: '#a7f3d0',
    swatches: ['#4ade80', '#fde047', '#14383a']
  },
  {
    id: 'bat_trang_celadon',
    number: 17,
    name: 'Gốm Lam Bát Tràng',
    region: 'Bản Sắc Việt • Thủ Công',
    category: 'mascots',
    icon: '🏺',
    mascotEmoji: '🐟',
    mascotName: 'Cá Chép Men Lam',
    badge: 'Tinh Hoa Gốm Việt',
    subtitle: 'Men lam chàm trắng • Cúc dây cổ điển • Viền sứ thanh nhã',
    description: 'Họa tiết gốm men lam Bát Tràng trứ danh với đường nét xanh coban – trắng ngọc cực kỳ thanh lịch và chuyên nghiệp.',
    pattern: 'lotus_blossom',
    borderColor: 'rgba(96, 165, 250, 0.56)',
    glowColor: 'rgba(59, 130, 246, 0.28)',
    velvetTop: 'rgba(22, 38, 88, 0.91)',
    velvetMid: 'rgba(17, 24, 62, 0.93)',
    velvetBot: 'rgba(14, 22, 54, 0.91)',
    accentA: '#93c5fd',
    accentB: '#38bdf8',
    accentC: '#f8fafc',
    swatches: ['#60a5fa', '#e0f2fe', '#162658']
  },
  {
    id: 'mid_autumn_carp',
    number: 18,
    name: 'Cá Chép Vượt Vũ Môn',
    region: 'Bản Sắc Việt • Ý Chí',
    category: 'mascots',
    icon: '🎏',
    mascotEmoji: '🐠',
    mascotName: 'Cá Chép Hóa Rồng',
    badge: 'Vượt Vũ Môn',
    subtitle: 'Đèn cá chép trăng rằm • Sóng rồng mây vàng • Sao ước mơ',
    description: 'Biểu tượng Cá Chép Vượt Vũ Môn cổ vũ tinh thần học tập bền bỉ chinh phục 300 ải song ngữ.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(251, 146, 60, 0.56)',
    glowColor: 'rgba(244, 114, 182, 0.28)',
    velvetTop: 'rgba(68, 28, 66, 0.91)',
    velvetMid: 'rgba(26, 20, 62, 0.93)',
    velvetBot: 'rgba(20, 32, 68, 0.91)',
    accentA: '#fb923c',
    accentB: '#fde047',
    accentC: '#67e8f9',
    swatches: ['#fb923c', '#fde047', '#441c42']
  },
  {
    id: 'starlight_owl_scholar',
    number: 19,
    name: 'Trạng Nguyên Cú Sao',
    region: 'Học Viện • Trạng Nguyên',
    category: 'mascots',
    icon: '🦉',
    mascotEmoji: '🎓',
    mascotName: 'Cú Sao Học Bá',
    badge: 'Học Bá 5 Sao',
    subtitle: 'Vòng nguyệt quế vàng • Bút lông & Sao 4 cánh • Viền thiên hà',
    description: 'Khung vinh danh Trạng Nguyên với vòng nguyệt quế ánh kim và các vì sao trí tuệ lung linh.',
    pattern: 'lantern_viet',
    borderColor: 'rgba(192, 132, 252, 0.56)',
    glowColor: 'rgba(56, 189, 248, 0.28)',
    velvetTop: 'rgba(48, 26, 98, 0.91)',
    velvetMid: 'rgba(24, 19, 64, 0.93)',
    velvetBot: 'rgba(18, 30, 72, 0.91)',
    accentA: '#c084fc',
    accentB: '#38bdf8',
    accentC: '#fde047',
    swatches: ['#c084fc', '#38bdf8', '#301a62']
  },
  {
    id: 'kawaii_viet_unicorn',
    number: 20,
    name: 'Kỳ Lân Áo Dài Sao Vàng',
    region: 'Việt Nam 3 Miền • Kawaii',
    category: 'mascots',
    icon: '🦄',
    mascotEmoji: '🇻🇳',
    mascotName: 'Kỳ Lân Áo Dài',
    badge: 'Bản Sắc Kawaii',
    subtitle: 'Sao vàng 5 cánh • Dải mây ngũ sắc 3 miền • Viền kẹo ngọt',
    description: 'Kết hợp nét dễ thương Kawaii hiện đại với niềm tự hào cờ đỏ sao vàng và dải lụa 3 miền Bắc – Trung – Nam.',
    pattern: 'lotus_blossom',
    borderColor: 'rgba(251, 113, 133, 0.58)',
    glowColor: 'rgba(253, 224, 71, 0.30)',
    velvetTop: 'rgba(76, 22, 62, 0.91)',
    velvetMid: 'rgba(32, 18, 62, 0.93)',
    velvetBot: 'rgba(22, 26, 68, 0.91)',
    accentA: '#fb7185',
    accentB: '#fde047',
    accentC: '#67e8f9',
    swatches: ['#fb7185', '#fde047', '#4c163e']
  }
];

export const LAYOUT_MOTIF_IDS = LAYOUT_MOTIFS_CATALOG.map((m) => m.id);
const MOTIF_MAP = new Map(LAYOUT_MOTIFS_CATALOG.map((m) => [m.id, m]));

export function resolveLayoutMotif(id) {
  const key = String(id || '').trim();
  return MOTIF_MAP.get(key) || MOTIF_MAP.get(DEFAULT_LAYOUT_MOTIF_ID) || LAYOUT_MOTIFS_CATALOG[0];
}

export function buildMotifCssVars(motifInput) {
  const m = typeof motifInput === 'string' ? resolveLayoutMotif(motifInput) : (motifInput || LAYOUT_MOTIFS_CATALOG[0]);
  return {
    '--uni-top-cloud-ribbon': buildTopRibbonSvg(m.pattern, m.accentA, m.accentB, m.accentC),
    '--uni-cloud-crest-tl': buildCornerCrestSvg(m.pattern, m.accentA, m.accentB, m.accentC, false),
    '--uni-cloud-crest-br': buildCornerCrestSvg(m.pattern, m.accentA, m.accentB, m.accentC, true),
    '--kawaii-pink-rim': m.borderColor,
    '--kawaii-gold-rim': m.borderColor,
    '--kawaii-velvet-top': m.velvetTop,
    '--kawaii-velvet-mid': m.velvetMid,
    '--kawaii-velvet-bot': m.velvetBot,
    '--motif-accent-a': m.accentA,
    '--motif-accent-b': m.accentB,
    '--motif-accent-c': m.accentC,
    '--motif-glow': m.glowColor
  };
}

export function applyLayoutMotifToDocument(motifId) {
  const motif = resolveLayoutMotif(motifId);
  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    root.dataset.layoutMotif = motif.id;
    const vars = buildMotifCssVars(motif);
    for (const [k, v] of Object.entries(vars)) {
      root.style.setProperty(k, v);
    }
  }
  return motif;
}
