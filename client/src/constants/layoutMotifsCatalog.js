/**
 * layoutMotifsCatalog.js — 20 Museum-Grade Ultra-Detailed Vietnamese Heritage,
 * Lý Dynasty Dragon, Super Christmas & Mascot Layout Border Motif Themes (V27.0)
 *
 * - Strictly balanced 4 Categories × 5 Themes = 20 Even Themes
 * - 9 bespoke high-craft inline SVG ornament families (420×28 top architectural frieze + 180×96 ornate corners)
 * - Paired 1-to-1 with 20 bespoke Kawaii Vector Mascots in ThemeMascotArt.jsx
 * - 100% static SVG CSS custom properties (0% CPU, 0 animation loops, locked 60 FPS)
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
      // Ultra-detailed twin Lý Dynasty Dragons arching toward central flaming Ngọc Minh Châu pearl + bodhi-leaf clouds
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 24 H420' stroke='${a}' stroke-opacity='0.24' stroke-width='0.9' stroke-dasharray='8 4'/>
          <path d='M6 16 C28 4, 52 24, 78 13 C104 2, 128 22, 156 12 C172 6, 184 11, 194 14' stroke='${a}' stroke-opacity='0.9' stroke-width='2.1' stroke-linecap='round'/>
          <path d='M414 16 C392 4, 368 24, 342 13 C316 2, 292 22, 264 12 C248 6, 236 11, 226 14' stroke='${a}' stroke-opacity='0.9' stroke-width='2.1' stroke-linecap='round'/>
          <path d='M24 19 C42 9, 60 22, 82 14 M102 18 C122 8, 140 20, 162 12 M396 19 C378 9, 360 22, 338 14 M318 18 C298 8, 280 20, 258 12' stroke='${b}' stroke-opacity='0.72' stroke-width='1.2' stroke-linecap='round'/>
          <path d='M48 9 L53 5 L56 10 M96 8 L101 4 L104 9 M144 8 L149 4 L152 9 M372 9 L367 5 L364 10 M324 8 L319 4 L316 9 M276 8 L271 4 L268 9' stroke='${c}' stroke-opacity='0.78' stroke-width='1.1' stroke-linecap='round'/>
          <path d='M188 11 C193 6, 198 7, 200 13 M232 11 C227 6, 222 7, 220 13' stroke='${a}' stroke-opacity='0.88' stroke-width='1.6' stroke-linecap='round'/>
          <circle cx='210' cy='13' r='5.2' fill='${c}' fill-opacity='0.96'/>
          <circle cx='210' cy='13' r='8.6' stroke='${a}' stroke-opacity='0.72' stroke-width='1.2' stroke-dasharray='3 2'/>
          <path d='M210 2 L212 6 L210 7.5 L208 6 Z' fill='${b}' fill-opacity='0.92'/>
          <circle cx='120' cy='13' r='2.1' fill='${c}' fill-opacity='0.88'/>
          <circle cx='300' cy='13' r='2.1' fill='${c}' fill-opacity='0.88'/>
        </svg>`
      );

    case 'christmas':
      // Ultra-detailed Christmas pine festoon garland + golden jingle bells + 6-point crystal snowflakes + fairy lights + Bethlehem Star
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 7 Q52.5 22, 105 8 T210 8 T315 8 T420 7' stroke='${b}' stroke-opacity='0.86' stroke-width='2.6' stroke-linecap='round'/>
          <path d='M0 10 Q52.5 24, 105 11 T210 11 T315 11 T420 10' stroke='${a}' stroke-opacity='0.58' stroke-width='1.2' stroke-dasharray='5 5'/>
          <g stroke='${c}' stroke-opacity='0.92' stroke-width='1.35' stroke-linecap='round'>
            <path d='M105 4 L105 18 M98 11 L112 11 M100 6 L110 16 M110 6 L100 16'/>
            <path d='M315 4 L315 18 M308 11 L322 11 M310 6 L320 16 M320 6 L310 16'/>
          </g>
          <path d='M210 2 L212.8 8.8 L220 11 L212.8 13.2 L210 20 L207.2 13.2 L200 11 L207.2 8.8 Z' fill='${c}' fill-opacity='0.98'/>
          <circle cx='210' cy='11' r='2.6' fill='${a}'/>
          <g fill='${a}' fill-opacity='0.92'>
            <circle cx='52' cy='17' r='3.1'/><circle cx='158' cy='17' r='3.1'/><circle cx='262' cy='17' r='3.1'/><circle cx='368' cy='17' r='3.1'/>
          </g>
          <g fill='${c}' fill-opacity='0.9'>
            <circle cx='26' cy='12' r='2'/><circle cx='78' cy='12' r='2'/><circle cx='132' cy='12' r='2'/><circle cx='184' cy='12' r='2'/><circle cx='236' cy='12' r='2'/><circle cx='288' cy='12' r='2'/><circle cx='342' cy='12' r='2'/><circle cx='394' cy='12' r='2'/>
          </g>
        </svg>`
      );

    case 'dong_son':
      // Authentic Đông Sơn Bronze Drum frieze: central 14-ray sun medallion, circling Lạc birds, sawtooth & comb-tooth bands
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 22 H420' stroke='${a}' stroke-opacity='0.52' stroke-width='1.1'/>
          <path d='M0 6 L10 18 L20 6 L30 18 L40 6 L50 18 L60 6 L70 18 L80 6 L90 18 L100 6 L110 18 L120 6 L130 18 L140 6 L150 18 L160 6 L170 18 L180 6 M240 6 L250 18 L260 6 L270 18 L280 6 L290 18 L300 6 L310 18 L320 6 L330 18 L340 6 L350 18 L360 6 L370 18 L380 6 L390 18 L400 6 L410 18 L420 6' stroke='${a}' stroke-opacity='0.68' stroke-width='1.25'/>
          <circle cx='210' cy='13' r='8.5' fill='${a}' fill-opacity='0.18' stroke='${a}' stroke-opacity='0.9' stroke-width='1.4'/>
          <circle cx='210' cy='13' r='4.2' fill='${c}' fill-opacity='0.95'/>
          <path d='M210 2 L210 5 M210 21 L210 24 M199 13 L202 13 M218 13 L221 13 M202 5 L204.5 7.5 M217.5 18.5 L215 16 M218 5 L215.5 7.5 M202 21 L204.5 18.5' stroke='${c}' stroke-width='1.3'/>
          <path d='M96 12 Q108 5, 122 11 Q112 12, 106 16 Z M324 12 Q312 5, 298 11 Q308 12, 314 16 Z' fill='${b}' fill-opacity='0.84'/>
        </svg>`
      );

    case 'hue_phoenix':
      // Royal Huế Phoenix plume crest & purple imperial cloud wave
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 15 Q52 4, 105 15 T210 15 T315 15 T420 15' stroke='${a}' stroke-opacity='0.82' stroke-width='1.8'/>
          <path d='M0 20 Q52 10, 105 20 T210 20 T315 20 T420 20' stroke='${b}' stroke-opacity='0.52' stroke-width='1.1' stroke-dasharray='6 4'/>
          <path d='M184 15 Q196 4, 210 12 Q224 4, 236 15 Q222 19, 210 16 Q198 19, 184 15 Z' fill='${a}' fill-opacity='0.34' stroke='${c}' stroke-opacity='0.9' stroke-width='1.3'/>
          <circle cx='210' cy='12' r='3.5' fill='${c}'/>
          <circle cx='105' cy='13' r='3' fill='${b}' stroke='${c}' stroke-width='1'/>
          <circle cx='315' cy='13' r='3' fill='${b}' stroke='${c}' stroke-width='1'/>
        </svg>`
      );

    case 'hoi_an_lantern':
      // Hội An Silk Lantern garland with golden tassels & tiled roof wave
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 5 Q105 16, 210 5 T420 5' stroke='${c}' stroke-opacity='0.78' stroke-width='1.4'/>
          <g>
            <ellipse cx='70' cy='14' rx='6.8' ry='7.8' fill='${a}' fill-opacity='0.84' stroke='${c}' stroke-width='1.1'/>
            <ellipse cx='70' cy='14' rx='3' ry='7.8' stroke='${c}' stroke-opacity='0.7' stroke-width='0.9'/>
            <line x1='70' y1='22' x2='70' y2='26' stroke='${c}' stroke-width='1.5'/>
          </g>
          <g>
            <ellipse cx='210' cy='13' rx='8' ry='9' fill='${b}' fill-opacity='0.9' stroke='${c}' stroke-width='1.2'/>
            <ellipse cx='210' cy='13' rx='3.6' ry='9' stroke='#ffffff' stroke-opacity='0.65' stroke-width='1'/>
            <line x1='210' y1='22' x2='210' y2='27' stroke='${c}' stroke-width='1.7'/>
          </g>
          <g>
            <ellipse cx='350' cy='14' rx='6.8' ry='7.8' fill='${a}' fill-opacity='0.84' stroke='${c}' stroke-width='1.1'/>
            <ellipse cx='350' cy='14' rx='3' ry='7.8' stroke='${c}' stroke-opacity='0.7' stroke-width='0.9'/>
            <line x1='350' y1='22' x2='350' y2='26' stroke='${c}' stroke-width='1.5'/>
          </g>
          <circle cx='140' cy='11' r='2.3' fill='${c}' fill-opacity='0.86'/>
          <circle cx='280' cy='11' r='2.3' fill='${c}' fill-opacity='0.86'/>
        </svg>`
      );

    case 'bat_trang':
      // Cobalt Bát Tràng ceramic lotus-petal collar & chrysanthemum scroll
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 7 Q21 21, 42 7 T84 7 T126 7 T168 7 T210 7 T252 7 T294 7 T336 7 T378 7 T420 7' stroke='${a}' stroke-opacity='0.82' stroke-width='1.6'/>
          <path d='M0 22 H420' stroke='${c}' stroke-opacity='0.5' stroke-width='1' stroke-dasharray='4 4'/>
          <circle cx='210' cy='13' r='5' fill='${b}' fill-opacity='0.45' stroke='${c}' stroke-width='1.3'/>
          <circle cx='105' cy='13' r='3' fill='${c}' fill-opacity='0.8'/>
          <circle cx='315' cy='13' r='3' fill='${c}' fill-opacity='0.8'/>
        </svg>`
      );

    case 'bamboo_star':
      // Interlocking Jade Bamboo stalks + Vietnamese 5-point Gold Stars
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <line x1='0' y1='12' x2='420' y2='12' stroke='${a}' stroke-opacity='0.75' stroke-width='2.2' stroke-dasharray='44 4'/>
          <path d='M48 12 Q56 4, 66 7 Q58 12, 48 12 Z M144 12 Q136 4, 126 7 Q134 12, 144 12 Z M276 12 Q284 4, 294 7 Q286 12, 276 12 Z M372 12 Q364 4, 354 7 Q362 12, 372 12 Z' fill='${a}' fill-opacity='0.85'/>
          <polygon points='210,3 212.5,9.5 219.5,9.8 214,14 216,20.8 210,16.8 204,20.8 206,14 200.5,9.8 207.5,9.5' fill='${b}' fill-opacity='0.96'/>
          <circle cx='105' cy='12' r='2.4' fill='${c}'/>
          <circle cx='315' cy='12' r='2.4' fill='${c}'/>
        </svg>`
      );

    case 'lotus_vietnam':
      // Multi-petal Vietnamese Lotus crown + jade waves
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 16 Q52 6, 105 16 T210 16 T315 16 T420 16' stroke='${b}' stroke-opacity='0.72' stroke-width='1.6'/>
          <path d='M210 3 C215 8, 217 13, 210 20 C203 13, 205 8, 210 3 Z' fill='${a}' fill-opacity='0.94'/>
          <path d='M196 15 C200 8, 206 10, 210 18 C202 19, 198 18, 196 15 Z' fill='${a}' fill-opacity='0.78'/>
          <path d='M224 15 C220 8, 214 10, 210 18 C218 19, 222 18, 224 15 Z' fill='${a}' fill-opacity='0.78'/>
          <circle cx='210' cy='14' r='2.6' fill='${c}'/>
          <circle cx='105' cy='14' r='2.6' fill='${a}' stroke='${c}' stroke-width='1'/>
          <circle cx='315' cy='14' r='2.6' fill='${a}' stroke='${c}' stroke-width='1'/>
        </svg>`
      );

    case 'blossom_vn':
    default:
      // Blooming 5-petal Đào / Mai Vietnamese spring blossom branch ribbon
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='420' height='28' viewBox='0 0 420 28' fill='none'>
          <path d='M0 14 Q70 5, 140 14 T280 14 T420 14' stroke='${b}' stroke-opacity='0.74' stroke-width='1.6' stroke-linecap='round'/>
          <g transform='translate(210 13)'>
            <circle cx='0' cy='-5.5' r='3.8' fill='${a}' fill-opacity='0.92'/>
            <circle cx='5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.92'/>
            <circle cx='3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.92'/>
            <circle cx='-3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.92'/>
            <circle cx='-5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.92'/>
            <circle cx='0' cy='0' r='2.4' fill='${c}'/>
          </g>
          <g transform='translate(96 12) scale(0.74)'>
            <circle cx='0' cy='-5.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='-3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='-5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='0' cy='0' r='2.4' fill='${c}'/>
          </g>
          <g transform='translate(324 12) scale(0.74)'>
            <circle cx='0' cy='-5.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='-3.2' cy='4.5' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='-5.2' cy='-1.7' r='3.8' fill='${a}' fill-opacity='0.82'/>
            <circle cx='0' cy='0' r='2.4' fill='${c}'/>
          </g>
        </svg>`
      );
  }
}

function buildCornerCrestSvg(pattern, a, b, c, mirrored = false) {
  const tx = mirrored ? `transform='translate(180 96) scale(-1 -1)'` : '';
  switch (pattern) {
    case 'ly_dragon':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M6 76 C18 36, 46 18, 72 32 C92 44, 110 18, 136 22 C152 24, 162 14, 172 10' stroke='${a}' stroke-opacity='0.52' stroke-width='2.6' stroke-linecap='round'/>
            <path d='M16 66 C28 38, 50 28, 72 38 C90 48, 108 26, 132 30' stroke='${b}' stroke-opacity='0.44' stroke-width='1.5' stroke-linecap='round'/>
            <path d='M22 24 C30 10, 50 8, 62 18 C72 10, 92 14, 100 26 C88 33, 76 32, 64 26 C52 33, 34 32, 22 24 Z' fill='${a}' fill-opacity='0.14' stroke='${a}' stroke-opacity='0.52' stroke-width='1.3'/>
            <circle cx='148' cy='34' r='5.6' fill='${c}' fill-opacity='0.78'/>
            <circle cx='148' cy='34' r='10' stroke='${a}' stroke-opacity='0.48' stroke-width='1.1' stroke-dasharray='3 2'/>
            <path d='M8 38 Q18 30 28 36 M44 12 Q54 6 62 14 M114 14 Q124 8 134 14' stroke='${c}' stroke-opacity='0.6' stroke-width='1.2' stroke-linecap='round'/>
          </g>
        </svg>`
      );

    case 'christmas':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M6 74 C22 38, 54 18, 108 12 C134 10, 154 14, 172 20' stroke='${b}' stroke-opacity='0.64' stroke-width='2.8' stroke-linecap='round'/>
            <path d='M22 46 L14 30 M36 34 L30 18 M56 24 L54 8 M80 18 L84 4 M110 14 L118 4 M140 16 L150 6' stroke='${b}' stroke-opacity='0.52' stroke-width='1.5' stroke-linecap='round'/>
            <circle cx='34' cy='36' r='4.2' fill='${a}' fill-opacity='0.86'/>
            <circle cx='44' cy='40' r='3.6' fill='${a}' fill-opacity='0.82'/>
            <circle cx='39' cy='29' r='3.2' fill='${a}' fill-opacity='0.78'/>
            <g stroke='${c}' stroke-opacity='0.78' stroke-width='1.5' stroke-linecap='round'>
              <path d='M134 26 L134 52 M121 39 L147 39 M125 30 L143 48 M143 30 L125 48'/>
            </g>
            <path d='M86 34 L88.8 41 L96 43.5 L88.8 46 L86 53 L83.2 46 L76 43.5 L83.2 41 Z' fill='${c}' fill-opacity='0.78'/>
          </g>
        </svg>`
      );

    case 'dong_son':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <circle cx='24' cy='24' r='16' fill='${a}' fill-opacity='0.16' stroke='${a}' stroke-opacity='0.6' stroke-width='1.5'/>
            <circle cx='24' cy='24' r='8' stroke='${c}' stroke-opacity='0.55' stroke-width='1.1'/>
            <path d='M24 3 L24 8 M45 24 L40 24 M39 9 L35 13 M39 39 L35 35 M9 39 L13 35' stroke='${a}' stroke-opacity='0.72' stroke-width='1.4'/>
            <path d='M58 34 Q78 18, 102 28 Q88 28, 78 36 Z' fill='${b}' fill-opacity='0.55'/>
            <path d='M110 24 Q130 10, 154 20 Q138 20, 128 28 Z' fill='${c}' fill-opacity='0.52'/>
            <path d='M8 66 Q56 50, 114 60 T172 46' stroke='${a}' stroke-opacity='0.44' stroke-width='1.3' stroke-dasharray='6 4'/>
          </g>
        </svg>`
      );

    case 'hoi_an_lantern':
    case 'hue_phoenix':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <line x1='34' y1='2' x2='34' y2='18' stroke='${c}' stroke-opacity='0.8' stroke-width='1.6'/>
            <ellipse cx='34' cy='34' rx='14' ry='17' fill='${a}' fill-opacity='0.24' stroke='${a}' stroke-opacity='0.72' stroke-width='1.5'/>
            <ellipse cx='34' cy='34' rx='7' ry='17' stroke='${c}' stroke-opacity='0.6' stroke-width='1.1'/>
            <line x1='34' y1='51' x2='34' y2='66' stroke='${c}' stroke-opacity='0.82' stroke-width='1.8'/>
            <path d='M62 24 C78 10, 102 12, 114 24 C128 16, 148 18, 160 32' stroke='${b}' stroke-opacity='0.56' stroke-width='1.7' stroke-linecap='round'/>
            <circle cx='132' cy='14' r='2.8' fill='${c}' fill-opacity='0.82'/>
          </g>
        </svg>`
      );

    case 'bat_trang':
    case 'bamboo_star':
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M10 80 L28 14 M22 72 L46 20' stroke='${a}' stroke-opacity='0.52' stroke-width='2.2' stroke-linecap='round' stroke-dasharray='22 4'/>
            <path d='M36 28 Q52 14, 70 22 Q54 28, 36 28 Z M54 44 Q74 32, 92 42 Q74 48, 54 44 Z' fill='${a}' fill-opacity='0.34' stroke='${a}' stroke-opacity='0.58'/>
            <polygon points='124,18 127,26 136,26.5 129,31.5 131.5,40 124,35 116.5,40 119,31.5 112,26.5 121,26' fill='${b}' fill-opacity='0.64'/>
          </g>
        </svg>`
      );

    case 'lotus_vietnam':
    case 'blossom_vn':
    default:
      return encodeSvgUri(
        `<svg xmlns='http://www.w3.org/2000/svg' width='180' height='96' viewBox='0 0 180 96' fill='none'>
          <g ${tx}>
            <path d='M6 70 C28 46, 66 24, 128 18 C148 16, 164 20, 174 28' stroke='${b}' stroke-opacity='0.56' stroke-width='1.8' stroke-linecap='round'/>
            <g transform='translate(44 34)'>
              <circle cx='0' cy='-9' r='6.5' fill='${a}' fill-opacity='0.36' stroke='${a}' stroke-opacity='0.68'/>
              <circle cx='8.6' cy='-2.8' r='6.5' fill='${a}' fill-opacity='0.36' stroke='${a}' stroke-opacity='0.68'/>
              <circle cx='5.3' cy='7.3' r='6.5' fill='${a}' fill-opacity='0.36' stroke='${a}' stroke-opacity='0.68'/>
              <circle cx='-5.3' cy='7.3' r='6.5' fill='${a}' fill-opacity='0.36' stroke='${a}' stroke-opacity='0.68'/>
              <circle cx='-8.6' cy='-2.8' r='6.5' fill='${a}' fill-opacity='0.36' stroke='${a}' stroke-opacity='0.68'/>
              <circle cx='0' cy='0' r='3.8' fill='${c}' fill-opacity='0.94'/>
            </g>
            <g transform='translate(106 24) scale(0.65)'>
              <circle cx='0' cy='-9' r='6.5' fill='${a}' fill-opacity='0.32' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='8.6' cy='-2.8' r='6.5' fill='${a}' fill-opacity='0.32' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='5.3' cy='7.3' r='6.5' fill='${a}' fill-opacity='0.32' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='-5.3' cy='7.3' r='6.5' fill='${a}' fill-opacity='0.32' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='-8.6' cy='-2.8' r='6.5' fill='${a}' fill-opacity='0.32' stroke='${a}' stroke-opacity='0.62'/>
              <circle cx='0' cy='0' r='3.8' fill='${c}' fill-opacity='0.9'/>
            </g>
            <circle cx='148' cy='34' r='2.8' fill='${c}' fill-opacity='0.78'/>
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
    mascotGreeting: 'Chúc bé học giỏi vươn cao như Rồng Thăng Long!',
    badge: 'Di Sản Mặc Định',
    subtitle: 'Song Long chầu ngọc minh châu • Mây lá đề Lý • Viền vàng son',
    description: 'Họa tiết Rồng Thời Lý tinh xảo uốn lượn mềm mại như sóng nước Thăng Long, kết hợp ngọc minh châu và viền nhung vàng son.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(253, 224, 71, 0.62)',
    glowColor: 'rgba(245, 158, 11, 0.34)',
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
    mascotGreeting: 'Bay cao cùng cánh Chim Lạc 4000 năm văn hiến!',
    badge: '4000 Năm Văn Hiến',
    subtitle: 'Mặt trời 14 tia • Chim Lạc bay vòng • Viền đồng cổ ánh kim',
    description: 'Hoa văn Trống Đồng Ngọc Lũ khắc họa tinh thần Lạc Hồng với tia nắng vàng đồng và cánh chim Lạc sải bay.',
    pattern: 'dong_son',
    borderColor: 'rgba(251, 191, 36, 0.60)',
    glowColor: 'rgba(217, 119, 6, 0.32)',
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
    mascotGreeting: 'Mèo Đào chúc bé mỗi ngày học vui như mùa xuân!',
    badge: 'Xuân Hà Thành',
    subtitle: 'Cành đào phai 5 cánh • Nụ hồng chúm chím • Viền lụa hồng',
    description: 'Sắc hoa đào phai Nhật Tân thanh nhã điểm xuyết nhụy vàng và viền nhung mận dịu mắt đậm chất mùa xuân miền Bắc.',
    pattern: 'blossom_vn',
    borderColor: 'rgba(249, 168, 212, 0.62)',
    glowColor: 'rgba(236, 72, 153, 0.34)',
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
    mascotGreeting: 'Chăm chỉ rèn chữ để đỗ Trạng Nguyên song ngữ nhé!',
    badge: 'Biểu Tượng Tri Thức',
    subtitle: 'Cửa tròn sao Khuê • Ngói son trầm ấm • Mây ngọc hiếu học',
    description: 'Cảm hứng Văn Miếu – Quốc Tử Giám tôn vinh truyền thống hiếu học ngàn đời của học sinh Việt Nam.',
    pattern: 'dong_son',
    borderColor: 'rgba(248, 113, 113, 0.58)',
    glowColor: 'rgba(251, 191, 36, 0.32)',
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
    mascotGreeting: 'Cùng Rồng Ngọc khám phá biển kiến thức bao la!',
    badge: 'Kỳ Quan Thế Giới',
    subtitle: 'Sóng rồng ngọc bích • Mây biển lam • Viền phỉ thúy ánh kim',
    description: 'Đường sóng rồng thời Lý kết hợp sắc ngọc lục bảo Vịnh Hạ Long mát mắt, tạo cảm giác thư thái khi học lâu.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(52, 211, 153, 0.60)',
    glowColor: 'rgba(16, 185, 129, 0.32)',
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
    mascotGreeting: 'Giáng Sinh an lành! Cùng Tuần Lộc săn quà sao thưởng!',
    badge: 'Siêu Giáng Sinh',
    subtitle: 'Vòng lá thông xanh • Quả tầm gửi đỏ • Bông tuyết sao vàng',
    description: 'Không khí Siêu Giáng Sinh ấm áp với viền nhung đỏ-xanh thông, bông tuyết pha lê 6 cánh và ánh sao đêm thánh.',
    pattern: 'christmas',
    borderColor: 'rgba(251, 113, 133, 0.64)',
    glowColor: 'rgba(52, 211, 153, 0.34)',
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
    mascotName: 'Người Tuyết Pha Lê',
    mascotGreeting: 'Tuyết pha lê lấp lánh, học giỏi thật tươi vui!',
    badge: 'Băng Tuyết 3D',
    subtitle: 'Bông tuyết pha lê băng lam • Sao Bắc Đẩu • Viền bạc ánh trăng',
    description: 'Khung băng tuyết đêm Giáng Sinh trong trẻo với tinh thể pha lê xanh băng và ánh sao lấp lánh dịu mắt.',
    pattern: 'christmas',
    borderColor: 'rgba(125, 211, 252, 0.64)',
    glowColor: 'rgba(56, 189, 248, 0.34)',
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
    mascotName: 'Bé Bánh Gừng Noel',
    mascotGreeting: 'Ngọt ngào như kẹo gậy Noel, chinh phục 300 ải nào!',
    badge: 'Siêu Cute Noel',
    subtitle: 'Kẹo gậy bạc hà • Kem tuyết vani • Viền caramen ấm áp',
    description: 'Phong cách tiệm bánh Giáng Sinh dễ thương với sọc kẹo gậy hồng đỏ, tuyết kem ngọt ngào và nơ vàng.',
    pattern: 'christmas',
    borderColor: 'rgba(253, 186, 116, 0.62)',
    glowColor: 'rgba(244, 114, 182, 0.32)',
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
    mascotGreeting: 'Lướt trên dải cực quang Noel gom sao tri thức!',
    badge: 'Cực Quang Noel',
    subtitle: 'Dải cực quang ngọc • Chuông bạc ngân vang • Sao băng đêm Noel',
    description: 'Đêm Giáng Sinh Bắc Cực rực rỡ dải cực quang ngọc bích – tím mộng mơ và bông tuyết ánh kim.',
    pattern: 'christmas',
    borderColor: 'rgba(110, 231, 183, 0.62)',
    glowColor: 'rgba(192, 132, 252, 0.34)',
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
    mascotGreeting: 'Gấu Bông Noel mang ánh đèn ấm áp đồng hành cùng bé!',
    badge: 'Ấm Áp Đêm Đông',
    subtitle: 'Cây thông đèn sao • Quả châu vàng • Khung nhung lục bảo',
    description: 'Rừng thông Noel lung linh ánh đèn vàng mật và quả châu hồng ngọc, tạo không gian học tập lễ hội siêu cuốn.',
    pattern: 'christmas',
    borderColor: 'rgba(253, 224, 71, 0.60)',
    glowColor: 'rgba(34, 197, 94, 0.32)',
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
    mascotGreeting: 'Thanh tao Cố Đô Huế, học sâu nhớ lâu mọi bài giảng!',
    badge: 'Cố Đô Di Sản',
    subtitle: 'Mây ngũ sắc tím Huế • Đuôi phượng cung đình • Viền hoàng bào',
    description: 'Sắc tím mộng mơ Cố Đô Huế kết hợp hoa văn mây phượng cung đình và ánh vàng thanh tao.',
    pattern: 'hue_phoenix',
    borderColor: 'rgba(216, 180, 254, 0.62)',
    glowColor: 'rgba(168, 85, 247, 0.34)',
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
    mascotName: 'Thỏ Đèn Lồng Hội An',
    mascotGreeting: 'Thắp sáng đèn lồng sông Hoài, cùng nhau học thật vui!',
    badge: 'Phố Cổ Sông Hoài',
    subtitle: 'Đèn lồng lụa ngũ sắc • Hoa đăng sông Hoài • Viền hổ phách',
    description: 'Đêm rằm Phố Cổ Hội An rực rỡ ánh đèn lồng đỏ – vàng – ngọc lấp lánh trên nền sông Hoài êm đềm.',
    pattern: 'hoi_an_lantern',
    borderColor: 'rgba(251, 191, 36, 0.62)',
    glowColor: 'rgba(244, 63, 94, 0.34)',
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
    mascotGreeting: 'Năng lượng rực lửa Cầu Rồng — bứt phá mọi kỷ lục!',
    badge: 'Thành Phố Đáng Sống',
    subtitle: 'Vòm rồng vàng sông Hàn • Sóng biển Mỹ Khê • Ánh lửa năng động',
    description: 'Biểu tượng Cầu Rồng Đà Nẵng hiện đại hòa cùng sóng biển xanh cyan tươi trẻ và viền rồng vàng nổi bật.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(251, 146, 60, 0.62)',
    glowColor: 'rgba(56, 189, 248, 0.32)',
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
    mascotGreeting: 'Rực rỡ sắc Mai Vàng Sài Gòn, tỏa sáng mỗi bài học!',
    badge: 'Nắng Ấm Sài Gòn',
    subtitle: 'Nhánh mai vàng 5 cánh • Đèn hoa rực rỡ • Viền nắng phương Nam',
    description: 'Sắc hoa mai vàng tươi tắn của mùa xuân Nam Bộ trên nền nhung chàm sâu giúp mọi bài học rạng rỡ tràn năng lượng.',
    pattern: 'blossom_vn',
    borderColor: 'rgba(253, 224, 71, 0.64)',
    glowColor: 'rgba(250, 204, 21, 0.32)',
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
    mascotGreeting: 'Thanh mát hương Sen Đồng Tháp, học thật tập trung!',
    badge: 'Quốc Hoa Việt Nam',
    subtitle: 'Đài sen hồng ngọc • Lá sen xanh mát • Sóng nước Cửu Long',
    description: 'Quốc hoa sen hồng thanh khiết vùng Đồng Tháp Mười kết hợp lá ngọc dịu mát, mang vẻ đẹp thuần Việt tinh tế.',
    pattern: 'lotus_vietnam',
    borderColor: 'rgba(244, 114, 182, 0.62)',
    glowColor: 'rgba(52, 211, 153, 0.32)',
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
    mascotGreeting: 'Vươn mình thần tốc như Thánh Gióng chinh phục kiến thức!',
    badge: 'Bản Lĩnh Việt',
    subtitle: 'Khóm tre ngọc vươn cao • Lá trúc thanh tao • Sao vàng kiên cường',
    description: 'Hình tượng lũy tre làng Việt Nam xanh mướt kết hợp biểu tượng Thánh Gióng vươn mình vượt mọi thử thách.',
    pattern: 'bamboo_star',
    borderColor: 'rgba(74, 222, 128, 0.60)',
    glowColor: 'rgba(34, 197, 94, 0.32)',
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
    mascotGreeting: 'Tinh tế như men lam Bát Tràng, rèn nét chữ thật đẹp!',
    badge: 'Tinh Hoa Gốm Việt',
    subtitle: 'Men lam chàm trắng • Cúc dây cổ điển • Viền sứ thanh nhã',
    description: 'Họa tiết gốm men lam Bát Tràng trứ danh với đường nét xanh coban – trắng ngọc cực kỳ thanh lịch và chuyên nghiệp.',
    pattern: 'bat_trang',
    borderColor: 'rgba(96, 165, 250, 0.62)',
    glowColor: 'rgba(59, 130, 246, 0.32)',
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
    mascotGreeting: 'Kiên trì vượt Vũ Môn — mỗi câu đúng là một bước hóa Rồng!',
    badge: 'Vượt Vũ Môn',
    subtitle: 'Đèn cá chép trăng rằm • Sóng rồng mây vàng • Sao ước mơ',
    description: 'Biểu tượng Cá Chép Vượt Vũ Môn cổ vũ tinh thần học tập bền bỉ chinh phục 300 ải song ngữ.',
    pattern: 'ly_dragon',
    borderColor: 'rgba(251, 146, 60, 0.62)',
    glowColor: 'rgba(244, 114, 182, 0.32)',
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
    mascotGreeting: 'Cú Sao đồng hành giúp bé đạt danh hiệu Học Bá 5 Sao!',
    badge: 'Học Bá 5 Sao',
    subtitle: 'Vòng nguyệt quế vàng • Bút lông & Sao 4 cánh • Viền thiên hà',
    description: 'Khung vinh danh Trạng Nguyên với vòng nguyệt quế ánh kim và các vì sao trí tuệ lung linh.',
    pattern: 'hue_phoenix',
    borderColor: 'rgba(192, 132, 252, 0.62)',
    glowColor: 'rgba(56, 189, 248, 0.32)',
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
    mascotGreeting: 'Tự hào Áo Dài Sao Vàng — tỏa sáng song ngữ 3 miền!',
    badge: 'Bản Sắc Kawaii',
    subtitle: 'Sao vàng 5 cánh • Dải mây ngũ sắc 3 miền • Viền kẹo ngọt',
    description: 'Kết hợp nét dễ thương Kawaii hiện đại với niềm tự hào cờ đỏ sao vàng và dải lụa 3 miền Bắc – Trung – Nam.',
    pattern: 'bamboo_star',
    borderColor: 'rgba(251, 113, 133, 0.64)',
    glowColor: 'rgba(253, 224, 71, 0.34)',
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
    '--uni-celestial-rim-top': `linear-gradient(90deg, ${m.accentB} 0%, ${m.accentA} 32%, ${m.accentC} 52%, ${m.accentA} 74%, ${m.accentB} 100%)`,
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

export function getMotifPreviewRibbonUri(motifInput) {
  const m = typeof motifInput === 'string' ? resolveLayoutMotif(motifInput) : (motifInput || LAYOUT_MOTIFS_CATALOG[0]);
  return buildTopRibbonSvg(m.pattern, m.accentA, m.accentB, m.accentC);
}

export function applyLayoutMotifToDocument(motifId, isPreview = false) {
  const motif = resolveLayoutMotif(motifId);
  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    root.dataset.layoutMotif = motif.id;
    root.dataset.motifCategory = motif.category || 'dragon_north';
    root.dataset.motifPattern = motif.pattern || 'ly_dragon';
    const vars = buildMotifCssVars(motif);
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
