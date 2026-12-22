import { memo } from 'react';

/**
 * KawaiiStaticBackdrop.jsx — 100% Static Flagship Kawaii Studio Backdrop
 *
 * Pure CSS multi-layer aurora mesh + precision editorial micro-dot grid +
 * crisp static pastel Kawaii SVG corner/horizon art.
 * Strictly static layout layer with zero GPU blur filters or runtime loops.
 * Automatically adapts between Cosmic Dream (dark), Daylight Sakura Cloud (light),
 * and calm Executive Studio (admin) via CSS theme rules.
 */
export const KawaiiStaticBackdrop = memo(function KawaiiStaticBackdrop({ variant = 'studio' }) {
  const isAdmin = variant === 'admin';

  return (
    <div
      className={`no-print kawaii-static-backdrop ${
        isAdmin ? 'kawaii-static-backdrop--admin' : 'kawaii-static-backdrop--studio'
      }`}
      aria-hidden="true"
    >
      {/* Layer 1: Multi-point Pastel Velvet Mesh (Pure CSS radial-gradients, 0 blur filter) */}
      <div className="kawaii-backdrop-mesh" />

      {/* Layer 2: Precision Editorial Micro-Dot Grid (Linear/Apple Studio crispness) */}
      <div className="kawaii-backdrop-dots" />

      {/* Layer 3: Crisp Static Kawaii Studio Vector Art (Corners & Soft Cloud Horizon) */}
      {isAdmin ? (
        <svg
          className="kawaii-backdrop-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id="kaAdminArc1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="var(--kb-arc-a)" stopOpacity="0.22" />
              <stop offset="100%" stopColor="var(--kb-arc-b)" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="kaAdminHorizon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--kb-cloud-1)" stopOpacity="0.24" />
              <stop offset="50%" stopColor="var(--kb-cloud-2)" stopOpacity="0.16" />
              <stop offset="100%" stopColor="var(--kb-cloud-3)" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          {/* Precision orbital arcs for calm executive feel */}
          <circle cx="1290" cy="145" r="210" stroke="url(#kaAdminArc1)" strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="1290" cy="145" r="145" stroke="url(#kaAdminArc1)" strokeWidth="1" />
          <circle cx="140" cy="770" r="240" stroke="url(#kaAdminArc1)" strokeWidth="1.1" strokeDasharray="4 8" />
          {/* Soft geometric silk wave along bottom */}
          <path
            d="M0 825 C 280 780, 560 855, 860 812 C 1100 778, 1290 806, 1440 785 L 1440 900 L 0 900 Z"
            fill="url(#kaAdminHorizon)"
          />
        </svg>
      ) : (
        <svg
          className="kawaii-backdrop-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            {/* Soft Pastel Rainbow Ribbon */}
            <linearGradient id="kaRainbow" x1="0" y1="0" x2="1" y2="0.4">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.42" />
              <stop offset="32%" stopColor="#fbbf24" stopOpacity="0.34" />
              <stop offset="65%" stopColor="#38bdf8" stopOpacity="0.36" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0.42" />
            </linearGradient>

            {/* Cute Candy Saturn Planet */}
            <linearGradient id="kaPlanetBody" x1="0.15" y1="0.1" x2="0.85" y2="0.92">
              <stop offset="0%" stopColor="#fbcfe8" />
              <stop offset="48%" stopColor="#f472b6" />
              <stop offset="100%" stopColor="#818cf8" />
            </linearGradient>
            <linearGradient id="kaPlanetRing" x1="0" y1="0.5" x2="1" y2="0.5">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#a5f3fc" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#f9a8d4" stopOpacity="0.95" />
            </linearGradient>

            {/* Dreamy Kawaii Crescent Moon */}
            <linearGradient id="kaMoonBody" x1="0.1" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="55%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#f9a8d4" />
            </linearGradient>

            {/* Layered Pastel Cloud Gradients */}
            <linearGradient id="kaCloudBack" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--kb-cloud-1)" stopOpacity="0.55" />
              <stop offset="50%" stopColor="var(--kb-cloud-2)" stopOpacity="0.48" />
              <stop offset="100%" stopColor="var(--kb-cloud-3)" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id="kaCloudFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--kb-cloud-front-top)" stopOpacity="0.72" />
              <stop offset="100%" stopColor="var(--kb-cloud-front-bot)" stopOpacity="0.92" />
            </linearGradient>
            <linearGradient id="kaPuffGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--kb-puff-top)" stopOpacity="0.88" />
              <stop offset="100%" stopColor="var(--kb-puff-bot)" stopOpacity="0.45" />
            </linearGradient>
            <radialGradient id="kaCornerHaloPink" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#f472b6" stopOpacity="0.34" />
              <stop offset="60%" stopColor="#c084fc" stopOpacity="0.10" />
              <stop offset="100%" stopColor="#c084fc" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="kaCornerHaloGold" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.30" />
              <stop offset="55%" stopColor="#f472b6" stopOpacity="0.09" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Editorial Celestial Orbits */}
          <ellipse
            cx="720"
            cy="430"
            rx="690"
            ry="320"
            stroke="var(--kb-orbit-stroke)"
            strokeWidth="1"
            strokeDasharray="3 9"
            opacity="0.55"
          />

          {/* === UPPER-LEFT KAWAII CORNER: Candy Saturn + Fluffy Cloud + Pastel Rainbow Arc === */}
          <g className="kawaii-corner-left" opacity="var(--kb-art-opacity)">
            <circle cx="108" cy="196" r="126" fill="url(#kaCornerHaloPink)" />
            {/* Delicate Pastel Rainbow Arc */}
            <path
              d="M 14 264 A 118 118 0 0 1 206 154"
              stroke="url(#kaRainbow)"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            <path
              d="M 28 268 A 104 104 0 0 1 198 170"
              stroke="url(#kaRainbow)"
              strokeWidth="4.5"
              strokeLinecap="round"
              opacity="0.72"
            />

            {/* Cute Ringed Candy Planet */}
            <g transform="translate(96, 192) rotate(-14)">
              {/* Back half of ring */}
              <ellipse
                cx="0"
                cy="2"
                rx="54"
                ry="14"
                stroke="url(#kaPlanetRing)"
                strokeWidth="4.5"
                opacity="0.78"
              />
              {/* Planet sphere */}
              <circle cx="0" cy="0" r="30" fill="url(#kaPlanetBody)" />
              {/* Glossy highlight */}
              <ellipse cx="-10" cy="-11" rx="9" ry="5.5" transform="rotate(-24 -10 -11)" fill="#ffffff" opacity="0.58" />
              {/* Cute tiny kawaii eyes & rosy cheeks */}
              <circle cx="-8.5" cy="1.5" r="2.2" fill="#311042" opacity="0.85" />
              <circle cx="8.5" cy="1.5" r="2.2" fill="#311042" opacity="0.85" />
              <circle cx="-9.2" cy="0.7" r="0.75" fill="#ffffff" />
              <circle cx="7.8" cy="0.7" r="0.75" fill="#ffffff" />
              <ellipse cx="-13.5" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.62" />
              <ellipse cx="13.5" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.62" />
              <path d="M -3.6 5.2 Q 0 8.8 3.6 5.2" stroke="#311042" strokeWidth="1.75" strokeLinecap="round" opacity="0.82" />
              {/* Front half of ring */}
              <path
                d="M -54 2 A 54 14 0 0 0 54 2"
                stroke="url(#kaPlanetRing)"
                strokeWidth="5.2"
                strokeLinecap="round"
              />
            </g>

            {/* Fluffy Mini Kawaii Cloud Pillow */}
            <g transform="translate(26, 250)">
              <path
                d="M 24 34 H 96 A 15 15 0 0 0 98 5 A 20 20 0 0 0 62 -4 A 18 18 0 0 0 30 6 A 14 14 0 0 0 24 34 Z"
                fill="url(#kaPuffGrad)"
                stroke="var(--kb-puff-stroke)"
                strokeWidth="1.25"
              />
            </g>
            {/* Tiny pastel sparkle next to planet */}
            <path d="M 164 148 Q 165.5 154 171 155.5 Q 165.5 157 164 163 Q 162.5 157 157 155.5 Q 162.5 154 164 148 Z" fill="#fef08a" opacity="0.9" />
          </g>

          {/* === UPPER-RIGHT KAWAII CORNER: Glowing Crescent Moon + Constellation + Diamond Sparkles === */}
          <g className="kawaii-corner-right" opacity="var(--kb-art-opacity)">
            <circle cx="1338" cy="194" r="122" fill="url(#kaCornerHaloGold)" />

            {/* Delicate Constellation Lines */}
            <path
              d="M 1216 144 L 1272 184 L 1244 242 L 1312 268"
              stroke="var(--kb-constellation)"
              strokeWidth="1.1"
              strokeDasharray="3 5"
              opacity="0.78"
            />
            <circle cx="1216" cy="144" r="2.8" fill="#fbcfe8" />
            <circle cx="1272" cy="184" r="3.2" fill="#bae6fd" />
            <circle cx="1244" cy="242" r="2.6" fill="#fde68a" />
            <circle cx="1312" cy="268" r="2.8" fill="#e9d5ff" />

            {/* Cute Crescent Moon with Soft Sleepy Smile */}
            <g transform="translate(1344, 184) rotate(12)">
              <path
                d="M 16 -34 A 36 36 0 1 0 34 22 A 28 28 0 1 1 16 -34 Z"
                fill="url(#kaMoonBody)"
              />
              {/* Cute tiny closed happy eye & rosy cheek */}
              <path d="M -13 0 Q -9 -4.2 -5 0" stroke="#7c2d12" strokeWidth="1.85" strokeLinecap="round" opacity="0.75" />
              <ellipse cx="-16" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.56" />
              <path d="M -7 7.2 Q -3.5 10.4 0 7.2" stroke="#7c2d12" strokeWidth="1.65" strokeLinecap="round" opacity="0.74" />
            </g>

            {/* Mini Soft Cloud under Moon */}
            <g transform="translate(1308, 224) scale(0.76)">
              <path
                d="M 24 34 H 96 A 15 15 0 0 0 98 5 A 20 20 0 0 0 62 -4 A 18 18 0 0 0 30 6 A 14 14 0 0 0 24 34 Z"
                fill="url(#kaPuffGrad)"
                stroke="var(--kb-puff-stroke)"
                strokeWidth="1.3"
              />
            </g>

            {/* Cute 4-Point Diamond Sparkles */}
            <path d="M 1396 138 Q 1398 148 1408 150 Q 1398 152 1396 162 Q 1394 152 1384 150 Q 1394 148 1396 138 Z" fill="#fef08a" opacity="0.95" />
            <path d="M 1290 128 Q 1291.5 135 1298 136.5 Q 1291.5 138 1290 145 Q 1288.5 138 1282 136.5 Q 1288.5 135 1290 128 Z" fill="#f9a8d4" opacity="0.9" />
            <path d="M 1402 248 Q 1403.5 254 1409 255.5 Q 1403.5 257 1402 263 Q 1400.5 257 1395 255.5 Q 1400.5 254 1402 248 Z" fill="#7dd3fc" opacity="0.88" />
          </g>

          {/* === DELICATE SIDE-MARGIN KAWAII CHARMS (Sparkles, Hearts, Sakura Petals — Out of Center Text Zone) === */}
          <g opacity="var(--kb-charm-opacity)">
            {/* Left margin sparkles & heart */}
            <path d="M 52 384 Q 53.5 391 60 392.5 Q 53.5 394 52 401 Q 50.5 394 44 392.5 Q 50.5 391 52 384 Z" fill="#f9a8d4" />
            <path d="M 88 534 C 88 529.5 82.5 527.5 79.5 531 C 76.5 527.5 71 529.5 71 534 C 71 539.5 79.5 544.5 79.5 544.5 C 79.5 544.5 88 539.5 88 534 Z" fill="#f472b6" opacity="0.58" />
            <circle cx="44" cy="642" r="5" fill="#7dd3fc" opacity="0.55" />
            <circle cx="62" cy="656" r="2.8" fill="#fde68a" opacity="0.65" />

            {/* Right margin sparkles & heart */}
            <path d="M 1388 362 Q 1389.5 369 1396 370.5 Q 1389.5 372 1388 379 Q 1386.5 372 1380 370.5 Q 1386.5 369 1388 362 Z" fill="#a5f3fc" />
            <path d="M 1368 514 C 1368 509.5 1362.5 507.5 1359.5 511 C 1356.5 507.5 1351 509.5 1351 514 C 1351 519.5 1359.5 524.5 1359.5 524.5 C 1359.5 524.5 1368 519.5 1368 514 Z" fill="#c084fc" opacity="0.55" />
            <circle cx="1394" cy="632" r="4.5" fill="#fbcfe8" opacity="0.6" />
            <path d="M 1344 662 Q 1345 667 1350 668 Q 1345 669 1344 674 Q 1343 669 1338 668 Q 1343 667 1344 662 Z" fill="#fde68a" />

            {/* Top subtle twin sparkles */}
            <path d="M 278 66 Q 279 71 284 72 Q 279 73 278 78 Q 277 73 272 72 Q 277 71 278 66 Z" fill="#bae6fd" />
            <path d="M 1142 58 Q 1143 63 1148 64 Q 1143 65 1142 70 Q 1141 65 1136 64 Q 1141 63 1142 58 Z" fill="#fbcfe8" />
          </g>

          {/* === BOTTOM HORIZON: Layered Dreamy Pastel Cloud Hills (Super Cute & Serene Grounding) === */}
          <g className="kawaii-horizon-clouds" opacity="var(--kb-cloud-opacity)">
            {/* Back pastel cloud ribbon */}
            <path
              d="M -20 822
                 C 68 762, 178 766, 258 806
                 C 336 742, 472 746, 548 804
                 C 634 756, 758 758, 846 802
                 C 938 740, 1072 744, 1152 800
                 C 1244 748, 1368 752, 1460 806
                 L 1460 910 L -20 910 Z"
              fill="url(#kaCloudBack)"
            />
            {/* Front pearlescent cloud pillows */}
            <path
              d="M -20 854
                 C 54 804, 146 812, 214 846
                 C 292 794, 412 802, 484 846
                 C 576 804, 688 808, 768 848
                 C 854 796, 978 802, 1054 846
                 C 1146 798, 1268 802, 1344 844
                 C 1392 818, 1432 820, 1460 836
                 L 1460 910 L -20 910 Z"
              fill="url(#kaCloudFront)"
              stroke="var(--kb-cloud-edge)"
              strokeWidth="1.2"
            />
          </g>
        </svg>
      )}
    </div>
  );
});
