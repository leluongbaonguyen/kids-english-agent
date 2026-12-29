import { memo, useState, useEffect } from 'react';
import {
  DEFAULT_KAWAII_BACKDROP_ID,
  resolveKawaiiBackdrop
} from '../constants/kawaiiBackdropsCatalog.js';
import { useUiTheme } from '../services/themeEngine.js';
import { isNewYearThemeEnabled, subscribeNewYearTheme } from '../services/newYearThemeEngine.js';

/**
 * KawaiiStaticBackdrop.jsx — 100% Static Flagship 20-Theme Soft Daylight Pearl Backdrop Engine
 *
 * Pure CSS multi-layer anti-glare pastel pearl mesh + delicate editorial micro-dot grid +
 * 20 bespoke static pastel Kawaii SVG illustrations & layered horizon sceneries.
 * Zero canvas elements, zero timers, zero runtime loops — 0% CPU, locked 60 FPS.
 * Soft Daylight Pearl mode for effortless eye comfort and ultra-crisp legibility.
 */

function renderHorizonPath(horizon, p, uid) {
  switch (horizon) {
    case 'snow_peaks':
      return (
        <g className="kawaii-horizon-clouds" opacity="0.78">
          <path
            d="M -20 845 L 155 752 L 320 822 L 520 738 L 710 818 L 930 742 L 1140 820 L 1315 748 L 1460 825 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          <path
            d="M -20 870 L 115 802 L 245 858 L 430 788 L 620 854 L 835 790 L 1030 856 L 1225 796 L 1390 852 L 1460 828 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.25"
          />
          {/* Crisp snow caps */}
          <path d="M 155 752 L 188 776 L 166 774 L 155 782 L 140 772 L 124 776 Z" fill="#ffffff" opacity="0.22" />
          <path d="M 520 738 L 558 766 L 534 764 L 520 774 L 502 762 L 484 766 Z" fill="#ffffff" opacity="0.24" />
          <path d="M 930 742 L 966 768 L 944 766 L 930 776 L 912 765 L 896 768 Z" fill="#ffffff" opacity="0.22" />
        </g>
      );
    case 'silk_waves':
      return (
        <g className="kawaii-horizon-clouds" opacity="0.8">
          <path
            d="M -20 812 Q 160 760, 340 806 T 720 798 T 1100 808 T 1460 792 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          <path
            d="M -20 842 Q 210 800, 420 840 T 860 834 T 1280 842 T 1460 828 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.35"
          />
          <path
            d="M 40 856 Q 260 828, 480 856 T 940 850 T 1400 858"
            stroke={p.accentA}
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.34"
          />
        </g>
      );
    case 'forest_hills':
      return (
        <g className="kawaii-horizon-clouds" opacity="0.82">
          <path
            d="M -20 832 C 180 764, 390 778, 590 820 C 790 764, 1020 760, 1230 814 C 1320 790, 1400 794, 1460 812 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          {/* Stylized tiny pine silhouettes along the rolling hills */}
          <g fill={p.frontTop} opacity="0.85">
            <path d="M 96 818 L 108 790 L 120 818 Z M 130 822 L 140 798 L 150 822 Z" />
            <path d="M 1290 814 L 1302 786 L 1314 814 Z M 1326 818 L 1336 794 L 1346 818 Z" />
          </g>
          <path
            d="M -20 858 C 220 806, 480 822, 740 852 C 980 808, 1240 814, 1460 848 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.25"
          />
        </g>
      );
    case 'crystal_peaks':
      return (
        <g className="kawaii-horizon-clouds" opacity="0.8">
          <path
            d="M -20 850 L 140 778 L 285 836 L 470 764 L 645 832 L 860 762 L 1040 834 L 1255 770 L 1460 836 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          <path
            d="M -20 872 L 210 814 L 410 864 L 690 806 L 950 862 L 1200 810 L 1460 856 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.35"
          />
          <path
            d="M 140 778 L 210 814 M 470 764 L 410 864 M 860 762 L 950 862 M 1255 770 L 1200 810"
            stroke={p.accentA}
            strokeWidth="0.9"
            opacity="0.32"
          />
        </g>
      );
    case 'silky_hills':
      return (
        <g className="kawaii-horizon-clouds" opacity="0.78">
          <path
            d="M -20 824 C 240 752, 510 846, 780 792 C 1030 742, 1260 818, 1460 778 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          <path
            d="M -20 856 C 280 804, 590 864, 920 822 C 1150 792, 1320 834, 1460 812 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.25"
          />
        </g>
      );
    case 'pastel_clouds':
    default:
      return (
        <g className="kawaii-horizon-clouds" opacity="0.76">
          <path
            d="M -20 822 C 68 762, 178 766, 258 806 C 336 742, 472 746, 548 804 C 634 756, 758 758, 846 802 C 938 740, 1072 744, 1152 800 C 1244 748, 1368 752, 1460 806 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudBack)`}
          />
          <path
            d="M -20 854 C 54 804, 146 812, 214 846 C 292 794, 412 802, 484 846 C 576 804, 688 808, 768 848 C 854 796, 978 802, 1054 846 C 1146 798, 1268 802, 1344 844 C 1392 818, 1432 820, 1460 836 L 1460 910 L -20 910 Z"
            fill={`url(#${uid}_cloudFront)`}
            stroke={p.edge}
            strokeWidth="1.2"
          />
        </g>
      );
  }
}

function renderArtScene(artScene, p, uid) {
  const puffPath =
    'M 24 34 H 96 A 15 15 0 0 0 98 5 A 20 20 0 0 0 62 -4 A 18 18 0 0 0 30 6 A 14 14 0 0 0 24 34 Z';

  switch (artScene) {
    case 'unicorn_comet':
      return (
        <>
          {/* Left: Unicorn Crest + Rainbow Ribbon + Crystal Shard */}
          <g opacity="0.86">
            <circle cx="110" cy="196" r="126" fill={`url(#${uid}_haloL)`} />
            <path d="M 10 272 A 126 126 0 0 1 214 148" stroke={`url(#${uid}_rainbow)`} strokeWidth="10" strokeLinecap="round" />
            <g transform="translate(100, 192)">
              {/* Golden unicorn horn */}
              <polygon points="0,-54 -9,-22 9,-22" fill="#fde047" />
              <path d="M -5,-32 L 5,-36 M -3,-42 L 3,-45" stroke="#f59e0b" strokeWidth="1.6" strokeLinecap="round" />
              {/* Cute pastel unicorn cloud head */}
              <circle cx="0" cy="-2" r="28" fill="#fdf4ff" />
              <ellipse cx="-16" cy="-22" rx="7" ry="11" transform="rotate(-24 -16 -22)" fill="#f5d0fe" />
              <ellipse cx="16" cy="-22" rx="7" ry="11" transform="rotate(24 16 -22)" fill="#f5d0fe" />
              {/* Pastel mane curl */}
              <path d="M -22,-14 Q -36,-2 -24,14 Q -14,6 -16,-6 Z" fill="#e879f9" />
              <path d="M 22,-14 Q 36,-2 24,14 Q 14,6 16,-6 Z" fill="#5eead4" />
              {/* Kawaii eyes & cheeks */}
              <path d="M -11,0 Q -8,-4 -5,0" stroke="#4a044e" strokeWidth="2.1" strokeLinecap="round" />
              <path d="M 5,0 Q 8,-4 11,0" stroke="#4a044e" strokeWidth="2.1" strokeLinecap="round" />
              <ellipse cx="-14" cy="6" rx="4" ry="2.2" fill="#f472b6" opacity="0.68" />
              <ellipse cx="14" cy="6" rx="4" ry="2.2" fill="#f472b6" opacity="0.68" />
              <path d="M -3,7 Q 0,10.5 3,7" stroke="#4a044e" strokeWidth="1.7" strokeLinecap="round" />
            </g>
            <g transform="translate(26, 250)"><path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.2" /></g>
          </g>
          {/* Right: Twin Shooting Comets & Crystal Cluster */}
          <g opacity="0.86">
            <circle cx="1334" cy="192" r="124" fill={`url(#${uid}_haloR)`} />
            <path d="M 1220 124 L 1356 202" stroke={`url(#${uid}_rainbow)`} strokeWidth="5.5" strokeLinecap="round" opacity="0.72" />
            <path d="M 1258 214 L 1384 268" stroke="#5eead4" strokeWidth="3.5" strokeLinecap="round" opacity="0.65" />
            <path d="M 1356 186 L 1361 198 L 1374 202 L 1361 206 L 1356 218 L 1351 206 L 1338 202 L 1351 198 Z" fill="#fde047" />
            {/* Crystal shards */}
            <g transform="translate(1312, 166)">
              <polygon points="0,-32 14,-8 6,24 -10,24 -16,-8" fill="#5eead4" opacity="0.85" />
              <polygon points="0,-32 14,-8 0,24" fill="#ccfbf1" opacity="0.45" />
              <polygon points="22,-18 32,0 26,22 14,22 12,0" fill="#e879f9" opacity="0.8" />
            </g>
          </g>
        </>
      );

    case 'moon_bunny':
      return (
        <>
          {/* Left: Hanging Silk Cloud Lantern + Osmanthus */}
          <g opacity="0.86">
            <circle cx="102" cy="196" r="120" fill={`url(#${uid}_haloL)`} />
            <line x1="94" y1="88" x2="94" y2="148" stroke="#fde68a" strokeWidth="1.8" opacity="0.8" />
            <g transform="translate(94, 186)">
              <rect x="-14" y="-36" width="28" height="7" rx="3.5" fill="#fde047" />
              <ellipse cx="0" cy="0" rx="28" ry="33" fill={`url(#${uid}_planet)`} />
              <ellipse cx="0" cy="0" rx="14" ry="33" stroke="#fef9c3" strokeWidth="1.2" opacity="0.55" />
              <rect x="-12" y="29" width="24" height="6" rx="3" fill="#fde047" />
              <line x1="0" y1="35" x2="0" y2="56" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="0" cy="40" r="3" fill="#f9a8d4" />
            </g>
            <g transform="translate(28, 250)"><path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.2" /></g>
          </g>
          {/* Right: Radiant Harvest Full Moon + Kawaii Jade Bunny */}
          <g opacity="0.9">
            <circle cx="1332" cy="188" r="126" fill={`url(#${uid}_haloR)`} />
            <circle cx="1332" cy="188" r="48" fill={`url(#${uid}_moon)`} />
            <circle cx="1316" cy="172" r="9" fill="#ffffff" opacity="0.32" />
            {/* Cute Jade Bunny sitting inside the moon */}
            <g transform="translate(1334, 198)">
              <ellipse cx="-6" cy="-22" rx="4.2" ry="12" transform="rotate(-14 -6 -22)" fill="#fffbeb" />
              <ellipse cx="4" cy="-23" rx="4.2" ry="12" transform="rotate(10 4 -23)" fill="#fffbeb" />
              <ellipse cx="-6" cy="-22" rx="1.8" ry="7" transform="rotate(-14 -6 -22)" fill="#fda4af" opacity="0.7" />
              <circle cx="0" cy="-7" r="12" fill="#fffbeb" />
              <ellipse cx="2" cy="8" rx="14" ry="11" fill="#fffbeb" />
              <circle cx="-13" cy="11" r="4.5" fill="#fffbeb" />
              <circle cx="-4" cy="-8" r="1.7" fill="#78350f" />
              <circle cx="4" cy="-8" r="1.7" fill="#78350f" />
              <ellipse cx="-7.5" cy="-4.5" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />
              <ellipse cx="7.5" cy="-4.5" rx="2.6" ry="1.5" fill="#fb7185" opacity="0.65" />
            </g>
            <g transform="translate(1288, 224) scale(0.82)"><path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.2" /></g>
          </g>
        </>
      );

    case 'aurora_bear':
      return (
        <>
          {/* Flowing Aurora Ribbon across upper sky */}
          <path
            d="M -20 120 C 260 52, 520 165, 860 96 C 1100 46, 1290 128, 1460 88"
            stroke={`url(#${uid}_rainbow)`}
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.28"
          />
          {/* Left: Adorable Polar Bear Chibi on Ice Cloud */}
          <g opacity="0.88">
            <circle cx="104" cy="198" r="120" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(102, 198)">
              <circle cx="-20" cy="-22" r="9.5" fill="#f0fdfa" />
              <circle cx="20" cy="-22" r="9.5" fill="#f0fdfa" />
              <circle cx="-20" cy="-22" r="4.8" fill="#fbcfe8" />
              <circle cx="20" cy="-22" r="4.8" fill="#fbcfe8" />
              <circle cx="0" cy="-2" r="28" fill="#f8fafc" />
              <ellipse cx="0" cy="6" rx="11" ry="8" fill="#e0f2fe" />
              <ellipse cx="0" cy="3" rx="4" ry="2.8" fill="#0f172a" />
              <circle cx="-10" cy="-4" r="2.6" fill="#0f172a" />
              <circle cx="10" cy="-4" r="2.6" fill="#0f172a" />
              <circle cx="-10.8" cy="-4.9" r="0.9" fill="#ffffff" />
              <circle cx="9.2" cy="-4.9" r="0.9" fill="#ffffff" />
              <ellipse cx="-16" cy="3" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.6" />
              <ellipse cx="16" cy="3" rx="4.2" ry="2.2" fill="#f472b6" opacity="0.6" />
              {/* Cozy mint-pink scarf */}
              <rect x="-22" y="20" width="44" height="9" rx="4.5" fill="#34d399" />
              <rect x="8" y="24" width="9" height="16" rx="4" fill="#6ee7b7" />
            </g>
            <g transform="translate(26, 246)"><path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.2" /></g>
          </g>
          {/* Right: Crisp Hexagonal Snowflakes + Crescent */}
          <g opacity="0.86">
            <circle cx="1338" cy="190" r="118" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1344, 184)" stroke="#a5f3fc" strokeWidth="2.4" strokeLinecap="round">
              <line x1="0" y1="-34" x2="0" y2="34" />
              <line x1="-29" y1="-17" x2="29" y2="17" />
              <line x1="-29" y1="17" x2="29" y2="-17" />
              <circle cx="0" cy="0" r="9" fill="#6ee7b7" stroke="#ecfeff" strokeWidth="1.8" />
            </g>
            <g transform="translate(1274, 240) scale(0.55)" stroke="#e9d5ff" strokeWidth="2.6" strokeLinecap="round">
              <line x1="0" y1="-30" x2="0" y2="30" />
              <line x1="-26" y1="-15" x2="26" y2="15" />
              <line x1="-26" y1="15" x2="26" y2="-15" />
            </g>
          </g>
        </>
      );

    case 'astro_cat':
      return (
        <>
          {/* Left: Kawaii Astronaut Cat in Glass Helmet */}
          <g opacity="0.88">
            <circle cx="104" cy="198" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(102, 198)">
              {/* Outer glass space helmet */}
              <circle cx="0" cy="0" r="38" fill="#a5b4fc" opacity="0.22" stroke="#e0e7ff" strokeWidth="2.4" />
              <path d="M -24 -18 A 28 28 0 0 1 -6 -29" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.72" />
              {/* Cute cat ears & face */}
              <polygon points="-18,-10 -22,-28 -6,-18" fill="#fff7ed" />
              <polygon points="18,-10 22,-28 6,-18" fill="#fff7ed" />
              <polygon points="-16,-12 -19,-23 -9,-17" fill="#f9a8d4" />
              <polygon points="16,-12 19,-23 9,-17" fill="#f9a8d4" />
              <circle cx="0" cy="2" r="22" fill="#fff7ed" />
              <circle cx="-8" cy="0" r="2.6" fill="#1e1b4b" />
              <circle cx="8" cy="0" r="2.6" fill="#1e1b4b" />
              <circle cx="-8.7" cy="-0.8" r="0.9" fill="#ffffff" />
              <circle cx="7.3" cy="-0.8" r="0.9" fill="#ffffff" />
              <ellipse cx="-13" cy="5.5" rx="3.8" ry="2" fill="#f472b6" opacity="0.65" />
              <ellipse cx="13" cy="5.5" rx="3.8" ry="2" fill="#f472b6" opacity="0.65" />
              <path d="M -4 6 Q -2 9 0 6 Q 2 9 4 6" stroke="#1e1b4b" strokeWidth="1.6" strokeLinecap="round" />
              {/* Suit collar */}
              <rect x="-20" y="32" width="40" height="8" rx="4" fill="#f472b6" />
            </g>
          </g>
          {/* Right: Cute Pastel UFO Beaming Starlight */}
          <g opacity="0.88">
            <circle cx="1338" cy="190" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 184) rotate(8)">
              <polygon points="-24,14 24,14 42,68 -42,68" fill="#67e8f9" opacity="0.16" />
              <path d="M -22 0 A 22 20 0 0 1 22 0 Z" fill="#a5f3fc" opacity="0.82" />
              <ellipse cx="0" cy="4" rx="44" ry="13" fill={`url(#${uid}_planet)`} stroke="#fdf4ff" strokeWidth="1.5" />
              <circle cx="-22" cy="4" r="3.2" fill="#fde047" />
              <circle cx="0" cy="7" r="3.2" fill="#67e8f9" />
              <circle cx="22" cy="4" r="3.2" fill="#fde047" />
            </g>
          </g>
        </>
      );

    case 'sakura_garden':
      return (
        <>
          {/* Left: Weeping Sakura Blossom Branch */}
          <g opacity="0.9">
            <circle cx="108" cy="192" r="124" fill={`url(#${uid}_haloL)`} />
            <path d="M -10 118 Q 78 148, 168 206 M 78 152 Q 112 188, 118 232" stroke="#9d4edd" strokeWidth="4.2" strokeLinecap="round" opacity="0.72" />
            {[
              { x: 64, y: 146, s: 1.08 },
              { x: 122, y: 178, s: 0.94 },
              { x: 162, y: 206, s: 0.8 },
              { x: 114, y: 228, s: 0.85 }
            ].map((b, i) => (
              <g key={i} transform={`translate(${b.x}, ${b.y}) scale(${b.s})`}>
                {[0, 72, 144, 216, 288].map((deg) => (
                  <ellipse
                    key={deg}
                    cx="0"
                    cy="-11"
                    rx="6.2"
                    ry="10.5"
                    transform={`rotate(${deg})`}
                    fill="#fbcfe8"
                    stroke="#f472b6"
                    strokeWidth="0.9"
                  />
                ))}
                <circle cx="0" cy="0" r="4.5" fill="#fde047" />
              </g>
            ))}
          </g>
          {/* Right: Glowing Crescent + Falling Sakura Petals */}
          <g opacity="0.88">
            <circle cx="1338" cy="188" r="120" fill={`url(#${uid}_haloR)`} />
            <path d="M 1352 150 A 36 36 0 1 0 1370 206 A 28 28 0 1 1 1352 150 Z" fill={`url(#${uid}_moon)`} />
            {[
              { x: 1264, y: 166, r: -28 },
              { x: 1298, y: 238, r: 22 },
              { x: 1384, y: 248, r: -42 },
              { x: 1244, y: 266, r: 15 }
            ].map((pt, i) => (
              <path
                key={i}
                transform={`translate(${pt.x}, ${pt.y}) rotate(${pt.r})`}
                d="M 0 -9 C 6 -4, 6 5, 0 9 C -6 5, -6 -4, 0 -9 Z"
                fill="#fbcfe8"
                opacity="0.82"
              />
            ))}
          </g>
        </>
      );

    case 'firefly_mushroom':
      return (
        <>
          {/* Left: Kawaii Glowing Spotted Mushroom */}
          <g opacity="0.9">
            <circle cx="104" cy="204" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(102, 206)">
              <rect x="-15" y="-2" width="30" height="36" rx="14" fill="#fef3c7" />
              <path d="M -42 2 C -42 -36, 42 -36, 42 2 C 42 10, -42 10, -42 2 Z" fill="#fb7185" />
              <circle cx="-18" cy="-14" r="6.5" fill="#fff1f2" opacity="0.88" />
              <circle cx="14" cy="-18" r="7.5" fill="#fff1f2" opacity="0.88" />
              <circle cx="2" cy="-4" r="4.5" fill="#fff1f2" opacity="0.8" />
              {/* Kawaii smiling face on mushroom stem */}
              <circle cx="-6" cy="14" r="2" fill="#1e293b" />
              <circle cx="6" cy="14" r="2" fill="#1e293b" />
              <ellipse cx="-10" cy="18" rx="3" ry="1.6" fill="#fb7185" opacity="0.6" />
              <ellipse cx="10" cy="18" rx="3" ry="1.6" fill="#fb7185" opacity="0.6" />
              <path d="M -3 19 Q 0 22 3 19" stroke="#1e293b" strokeWidth="1.5" strokeLinecap="round" />
            </g>
          </g>
          {/* Right: Glowing Firefly Jar & Floating Firefly Orbs */}
          <g opacity="0.88">
            <circle cx="1336" cy="196" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 194)">
              <rect x="-20" y="-24" width="40" height="52" rx="14" fill="#ecfccb" opacity="0.16" stroke="#bef264" strokeWidth="2" />
              <rect x="-15" y="-32" width="30" height="9" rx="3.5" fill="#fde047" />
              <circle cx="-6" cy="-4" r="5" fill="#d9f99d" />
              <circle cx="8" cy="8" r="4.2" fill="#fef08a" />
              <circle cx="-4" cy="16" r="3.5" fill="#6ee7b7" />
            </g>
            <circle cx="1272" cy="156" r="5" fill="#d9f99d" opacity="0.9" />
            <circle cx="1294" cy="248" r="4" fill="#fef08a" opacity="0.85" />
            <circle cx="1394" cy="144" r="4.5" fill="#6ee7b7" opacity="0.88" />
          </g>
        </>
      );

    case 'lotus_sky_lantern':
      return (
        <>
          {/* Left: Radiant Lotus Lantern */}
          <g opacity="0.9">
            <circle cx="104" cy="204" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 212)">
              <ellipse cx="0" cy="18" rx="44" ry="11" fill="#14b8a6" opacity="0.5" />
              <path d="M 0 -32 C 16 -12, 16 10, 0 18 C -16 10, -16 -12, 0 -32 Z" fill="#fbcfe8" />
              <path d="M -4 16 C -26 6, -34 -12, -22 -24 C -10 -16, -4 0, -4 16 Z" fill="#f472b6" opacity="0.9" />
              <path d="M 4 16 C 26 6, 34 -12, 22 -24 C 10 -16, 4 0, 4 16 Z" fill="#f472b6" opacity="0.9" />
              <path d="M -8 18 C -36 16, -44 2, -36 -8 C -20 -4, -10 8, -8 18 Z" fill="#ec4899" opacity="0.82" />
              <path d="M 8 18 C 36 16, 44 2, 36 -8 C 20 -4, 10 8, 8 18 Z" fill="#ec4899" opacity="0.82" />
              <circle cx="0" cy="-2" r="7" fill="#fef08a" />
            </g>
          </g>
          {/* Right: Ascending Kongming Sky Lanterns */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="124" fill={`url(#${uid}_haloR)`} />
            {[
              { x: 1344, y: 176, s: 1.05 },
              { x: 1278, y: 222, s: 0.72 },
              { x: 1388, y: 242, s: 0.62 }
            ].map((l, i) => (
              <g key={i} transform={`translate(${l.x}, ${l.y}) scale(${l.s})`}>
                <path d="M -20 -26 C -20 -36, 20 -36, 20 -26 L 15 18 L -15 18 Z" fill="#fb923c" opacity="0.88" stroke="#fef08a" strokeWidth="1.2" />
                <ellipse cx="0" cy="18" rx="15" ry="4.5" fill="#fef08a" />
                <circle cx="0" cy="8" r="7" fill="#fef9c3" opacity="0.85" />
              </g>
            ))}
          </g>
        </>
      );

    case 'lavender_butterfly':
      return (
        <>
          {/* Left: Luminous Crystal Butterfly + Lavender */}
          <g opacity="0.88">
            <circle cx="106" cy="194" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(106, 190) rotate(-12)">
              <ellipse cx="-20" cy="-10" rx="22" ry="15" transform="rotate(-24 -20 -10)" fill="#c4b5fd" opacity="0.9" />
              <ellipse cx="20" cy="-10" rx="22" ry="15" transform="rotate(24 20 -10)" fill="#f0abfc" opacity="0.9" />
              <ellipse cx="-16" cy="14" rx="15" ry="11" transform="rotate(22 -16 14)" fill="#a78bfa" opacity="0.85" />
              <ellipse cx="16" cy="14" rx="15" ry="11" transform="rotate(-22 16 14)" fill="#e879f9" opacity="0.85" />
              <rect x="-3" y="-16" width="6" height="34" rx="3" fill="#fdf4ff" />
              <path d="M -2 -16 Q -10 -28 -16 -24 M 2 -16 Q 10 -28 16 -24" stroke="#fdf4ff" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
          {/* Right: Twin Mini Butterfly & Crescent */}
          <g opacity="0.88">
            <circle cx="1338" cy="190" r="120" fill={`url(#${uid}_haloR)`} />
            <path d="M 1352 152 A 34 34 0 1 0 1368 206 A 26 26 0 1 1 1352 152 Z" fill="#ede9fe" opacity="0.9" />
            <g transform="translate(1284, 212) scale(0.7) rotate(14)">
              <ellipse cx="-18" cy="-8" rx="20" ry="13" transform="rotate(-24 -18 -8)" fill="#bae6fd" opacity="0.9" />
              <ellipse cx="18" cy="-8" rx="20" ry="13" transform="rotate(24 18 -8)" fill="#fbcfe8" opacity="0.9" />
              <ellipse cx="-14" cy="12" rx="13" ry="9" fill="#c4b5fd" opacity="0.85" />
              <ellipse cx="14" cy="12" rx="13" ry="9" fill="#f9a8d4" opacity="0.85" />
            </g>
          </g>
        </>
      );

    case 'fairy_castle':
      return (
        <>
          {/* Left: Fairytale Pastel Castle Spire on Cloud */}
          <g opacity="0.9">
            <circle cx="106" cy="198" r="124" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(102, 204)">
              <rect x="-32" y="-14" width="64" height="42" rx="6" fill="#f5d0fe" />
              <rect x="-38" y="-34" width="16" height="62" rx="3" fill="#fbcfe8" />
              <rect x="22" y="-34" width="16" height="62" rx="3" fill="#fbcfe8" />
              <rect x="-11" y="-44" width="22" height="72" rx="3" fill="#fdf2f8" />
              <polygon points="-40,-34 -30,-56 -20,-34" fill="#c084fc" />
              <polygon points="20,-34 30,-56 40,-34" fill="#c084fc" />
              <polygon points="-14,-44 0,-70 14,-44" fill="#f472b6" />
              <path d="M -8 28 V 10 A 8 8 0 0 1 8 10 V 28 Z" fill="#6b21a8" />
              <circle cx="0" cy="-24" r="4.2" fill="#fde047" />
              <circle cx="-30" cy="-16" r="3" fill="#fde047" />
              <circle cx="30" cy="-16" r="3" fill="#fde047" />
            </g>
            <g transform="translate(26, 232)"><path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.2" /></g>
          </g>
          {/* Right: Striped Cotton-Candy Hot Air Balloon */}
          <g opacity="0.9">
            <circle cx="1338" cy="190" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 184) rotate(6)">
              <circle cx="0" cy="-10" r="34" fill={`url(#${uid}_planet)`} />
              <ellipse cx="0" cy="-10" rx="16" ry="34" fill="#fef08a" opacity="0.45" />
              <path d="M -14 20 L -9 34 H 9 L 14 20 Z" fill="#f9a8d4" opacity="0.85" />
              <line x1="-10" y1="34" x2="-8" y2="46" stroke="#fde68a" strokeWidth="1.5" />
              <line x1="10" y1="34" x2="8" y2="46" stroke="#fde68a" strokeWidth="1.5" />
              <rect x="-11" y="46" width="22" height="14" rx="4" fill="#fbbf24" />
            </g>
          </g>
        </>
      );

    case 'strawberry_cream':
      return (
        <>
          {/* Left: Chibi Smiling Strawberry */}
          <g opacity="0.92">
            <circle cx="106" cy="196" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 198) rotate(-8)">
              <path d="M 0 -28 C 28 -28, 34 0, 20 22 C 10 36, -10 36, -20 22 C -34 0, -28 -28, 0 -28 Z" fill="#fb7185" />
              {/* Leaf crown */}
              <path d="M -20 -24 Q -8 -36 0 -24 Q 8 -36 20 -24 Q 8 -18 0 -20 Q -8 -18 -20 -24 Z" fill="#4ade80" />
              <rect x="-2.2" y="-36" width="4.4" height="10" rx="2" fill="#22c55e" />
              {/* Cute seeds */}
              <circle cx="-14" cy="-6" r="2" fill="#fef08a" />
              <circle cx="14" cy="-6" r="2" fill="#fef08a" />
              <circle cx="0" cy="-12" r="2" fill="#fef08a" />
              <circle cx="-11" cy="18" r="2" fill="#fef08a" />
              <circle cx="11" cy="18" r="2" fill="#fef08a" />
              {/* Kawaii face */}
              <circle cx="-7.5" cy="4" r="2.5" fill="#4c0519" />
              <circle cx="7.5" cy="4" r="2.5" fill="#4c0519" />
              <circle cx="-8.3" cy="3.2" r="0.85" fill="#ffffff" />
              <circle cx="6.7" cy="3.2" r="0.85" fill="#ffffff" />
              <ellipse cx="-13" cy="9" rx="3.6" ry="2" fill="#ffe4e6" opacity="0.7" />
              <ellipse cx="13" cy="9" rx="3.6" ry="2" fill="#ffe4e6" opacity="0.7" />
              <path d="M -3.5 9 Q 0 12.5 3.5 9" stroke="#4c0519" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </g>
          {/* Right: Whipped Cream Parfait Cup + Candy Hearts */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 198)">
              <path d="M -24 -4 H 24 L 16 32 H -16 Z" fill="#fbcfe8" />
              <ellipse cx="0" cy="-6" rx="26" ry="12" fill="#fff1f2" />
              <ellipse cx="0" cy="-17" rx="18" ry="10" fill="#ffe4e6" />
              <circle cx="0" cy="-29" r="7.5" fill="#f43f5e" />
              <path d="M 2 -36 Q 10 -44 14 -38" stroke="#4ade80" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="-7" cy="12" r="2.2" fill="#881337" />
              <circle cx="7" cy="12" r="2.2" fill="#881337" />
              <path d="M -3 16 Q 0 19 3 16" stroke="#881337" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        </>
      );

    case 'mochi_matcha':
      return (
        <>
          {/* Left: Tricolor Hanami Dango Mochi Skewer with Kawaii Faces */}
          <g opacity="0.92">
            <circle cx="104" cy="196" r="120" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 196) rotate(-18)">
              <line x1="0" y1="-54" x2="0" y2="56" stroke="#fde68a" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="0" cy="-28" r="16" fill="#fbcfe8" />
              <circle cx="0" cy="0" r="16" fill="#f8fafc" />
              <circle cx="0" cy="28" r="16" fill="#86efac" />
              {[-28, 0, 28].map((cy, idx) => (
                <g key={idx}>
                  <circle cx="-5" cy={cy - 1} r="1.8" fill="#1e293b" />
                  <circle cx="5" cy={cy - 1} r="1.8" fill="#1e293b" />
                  <ellipse cx="-8.5" cy={cy + 3} rx="2.6" ry="1.4" fill="#f472b6" opacity="0.6" />
                  <ellipse cx="8.5" cy={cy + 3} rx="2.6" ry="1.4" fill="#f472b6" opacity="0.6" />
                  <path d={`M -2.5 ${cy + 3.5} Q 0 ${cy + 6} 2.5 ${cy + 3.5}`} stroke="#1e293b" strokeWidth="1.4" strokeLinecap="round" />
                </g>
              ))}
            </g>
          </g>
          {/* Right: Warm Matcha Tea Cup w/ Soft Steam */}
          <g opacity="0.9">
            <circle cx="1338" cy="196" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 204)">
              <path d="M -12 -36 Q -18 -46 -10 -54 M 0 -38 Q -6 -48 2 -58 M 12 -36 Q 6 -46 14 -54" stroke="#d1fae5" strokeWidth="2.2" strokeLinecap="round" opacity="0.68" />
              <path d="M -32 -18 H 32 C 32 16, 18 28, 0 28 C -18 28, -32 16, -32 -18 Z" fill="#fef3c7" />
              <ellipse cx="0" cy="-18" rx="32" ry="9" fill="#4ade80" />
              <path d="M 30 -10 C 44 -10, 44 10, 26 12" stroke="#fef3c7" strokeWidth="5.5" strokeLinecap="round" />
              <circle cx="-8" cy="4" r="2.2" fill="#14532d" />
              <circle cx="8" cy="4" r="2.2" fill="#14532d" />
              <path d="M -3 9 Q 0 12 3 9" stroke="#14532d" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </g>
        </>
      );

    case 'candy_carnival':
      return (
        <>
          {/* Left: Glowing Pastel Ferris Wheel */}
          <g opacity="0.88">
            <circle cx="106" cy="198" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 194)">
              <line x1="-24" y1="54" x2="0" y2="0" stroke="#7dd3fc" strokeWidth="3.2" strokeLinecap="round" />
              <line x1="24" y1="54" x2="0" y2="0" stroke="#7dd3fc" strokeWidth="3.2" strokeLinecap="round" />
              <circle cx="0" cy="0" r="38" stroke="#f9a8d4" strokeWidth="3" />
              <circle cx="0" cy="0" r="24" stroke="#7dd3fc" strokeWidth="1.5" strokeDasharray="4 4" />
              {[0, 45, 90, 135, 180, 225, 270, 315].map((deg, idx) => {
                const rad = (deg * Math.PI) / 180;
                const x = Math.cos(rad) * 38;
                const y = Math.sin(rad) * 38;
                return (
                  <g key={deg}>
                    <line x1="0" y1="0" x2={x} y2={y} stroke="#e0f2fe" strokeWidth="1.2" opacity="0.55" />
                    <circle cx={x} cy={y} r="6.5" fill={idx % 2 === 0 ? '#fde047' : '#f472b6'} />
                  </g>
                );
              })}
              <circle cx="0" cy="0" r="7" fill="#38bdf8" />
            </g>
          </g>
          {/* Right: Swirled Rainbow Lollipop */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 188) rotate(14)">
              <line x1="0" y1="24" x2="0" y2="66" stroke="#f8fafc" strokeWidth="5" strokeLinecap="round" />
              <circle cx="0" cy="-6" r="32" fill={`url(#${uid}_planet)`} />
              <path d="M 0 -6 m -4 0 a 4 4 0 1 0 8 0 a 10 10 0 1 0 -20 0 a 16 16 0 1 0 32 0 a 22 22 0 1 0 -44 0" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" opacity="0.82" />
            </g>
          </g>
        </>
      );

    case 'honey_bee':
      return (
        <>
          {/* Left: Adorable Chibi Honey Bee + Honeycomb */}
          <g opacity="0.92">
            <circle cx="106" cy="196" r="120" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 196) rotate(-10)">
              {/* Translucent fairy bee wings */}
              <ellipse cx="-10" cy="-24" rx="14" ry="18" transform="rotate(-22 -10 -24)" fill="#e0f2fe" opacity="0.72" />
              <ellipse cx="10" cy="-24" rx="14" ry="18" transform="rotate(22 10 -24)" fill="#e0f2fe" opacity="0.72" />
              {/* Chubby yellow bee body */}
              <ellipse cx="0" cy="4" rx="30" ry="22" fill="#fde047" />
              <rect x="-8" y="-16" width="8" height="40" rx="4" fill="#451a03" opacity="0.85" />
              <rect x="8" y="-14" width="8" height="36" rx="4" fill="#451a03" opacity="0.85" />
              {/* Smiling face */}
              <circle cx="-18" cy="2" r="2.6" fill="#451a03" />
              <circle cx="-18.7" cy="1.2" r="0.9" fill="#ffffff" />
              <ellipse cx="-15" cy="8" rx="3.8" ry="2" fill="#fb7185" opacity="0.65" />
              <path d="M -23 8 Q -20 11.5 -17 8" stroke="#451a03" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
          {/* Right: Radiant Sunflower + Hexagonal Honeycombs */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="122" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 190)">
              {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                <ellipse key={deg} cx="0" cy="-28" rx="7" ry="14" transform={`rotate(${deg})`} fill="#fbbf24" />
              ))}
              <circle cx="0" cy="0" r="18" fill="#78350f" />
              <circle cx="-5.5" cy="-1" r="2.1" fill="#fef3c7" />
              <circle cx="5.5" cy="-1" r="2.1" fill="#fef3c7" />
              <path d="M -3.5 5 Q 0 8.5 3.5 5" stroke="#fef3c7" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </g>
        </>
      );

    case 'macaron_paris':
      return (
        <>
          {/* Left: 3-Tier Pastel Macaron Tower */}
          <g opacity="0.92">
            <circle cx="104" cy="198" r="120" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 198)">
              {[
                { y: 24, w: 34, c: '#fbcfe8', fill: '#fdf2f8' },
                { y: 0, w: 28, c: '#a7f3d0', fill: '#ecfdf5' },
                { y: -22, w: 23, c: '#fde68a', fill: '#fffbeb' }
              ].map((m, i) => (
                <g key={i} transform={`translate(0, ${m.y})`}>
                  <rect x={-m.w} y="-9" width={m.w * 2} height="9" rx="6" fill={m.c} />
                  <rect x={-m.w + 2} y="-1" width={(m.w - 2) * 2} height="4.5" rx="2" fill={m.fill} />
                  <rect x={-m.w} y="3" width={m.w * 2} height="8" rx="5.5" fill={m.c} />
                </g>
              ))}
              {/* Cute tiny bow on top */}
              <circle cx="0" cy="-36" r="4" fill="#f472b6" />
              <ellipse cx="-8" cy="-36" rx="6" ry="4" fill="#f9a8d4" />
              <ellipse cx="8" cy="-36" rx="6" ry="4" fill="#f9a8d4" />
            </g>
          </g>
          {/* Right: Golden Mini Eiffel Tower Silhouette + Stars */}
          <g opacity="0.9">
            <circle cx="1338" cy="194" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 198)" stroke="#fde68a" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 0 -46 L -10 -4 L -28 38 M 0 -46 L 10 -4 L 28 38" />
              <line x1="-15" y1="8" x2="15" y2="8" />
              <line x1="-22" y1="22" x2="22" y2="22" />
              <path d="M -14 38 A 14 14 0 0 1 14 38" />
            </g>
          </g>
        </>
      );

    case 'jellyfish_ocean':
      return (
        <>
          {/* Left: Luminous Kawaii Jellyfish */}
          <g opacity="0.92">
            <circle cx="106" cy="196" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 188) rotate(-8)">
              <path d="M -34 6 C -34 -32, 34 -32, 34 6 C 24 14, 12 6, 0 12 C -12 6, -24 14, -34 6 Z" fill={`url(#${uid}_planet)`} />
              <ellipse cx="-12" cy="-12" rx="9" ry="5" transform="rotate(-24 -12 -12)" fill="#ffffff" opacity="0.45" />
              {/* Kawaii face */}
              <circle cx="-9" cy="-2" r="2.4" fill="#0f172a" />
              <circle cx="9" cy="-2" r="2.4" fill="#0f172a" />
              <ellipse cx="-14" cy="3" rx="3.8" ry="2" fill="#f472b6" opacity="0.65" />
              <ellipse cx="14" cy="3" rx="3.8" ry="2" fill="#f472b6" opacity="0.65" />
              <path d="M -3.5 3.5 Q 0 7 3.5 3.5" stroke="#0f172a" strokeWidth="1.6" strokeLinecap="round" />
              {/* Soft ribbon tentacles */}
              <path d="M -18 12 Q -24 28 -16 44 M -6 12 Q -10 30 -2 48 M 6 12 Q 12 30 4 48 M 18 12 Q 24 28 16 44" stroke="#67e8f9" strokeWidth="2.8" strokeLinecap="round" opacity="0.82" />
            </g>
          </g>
          {/* Right: Glowing Pearl Bubbles & Mini Jellyfish */}
          <g opacity="0.88">
            <circle cx="1338" cy="190" r="120" fill={`url(#${uid}_haloR)`} />
            {[
              { x: 1336, y: 162, r: 22 },
              { x: 1296, y: 214, r: 14 },
              { x: 1368, y: 228, r: 16 },
              { x: 1326, y: 254, r: 9 }
            ].map((b, i) => (
              <g key={i}>
                <circle cx={b.x} cy={b.y} r={b.r} fill="#a5f3fc" opacity="0.22" stroke="#67e8f9" strokeWidth="1.6" />
                <circle cx={b.x - b.r * 0.34} cy={b.y - b.r * 0.34} r={b.r * 0.24} fill="#ffffff" opacity="0.72" />
              </g>
            ))}
          </g>
        </>
      );

    case 'mermaid_shell':
      return (
        <>
          {/* Left: Open Scallop Seashell with Radiant Pearl */}
          <g opacity="0.92">
            <circle cx="106" cy="198" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 204)">
              <path d="M -36 10 C -42 -22, -16 -36, 0 -36 C 16 -36, 42 -22, 36 10 Z" fill="#fda4af" opacity="0.88" />
              <path d="M 0 -36 V 10 M -18 -30 L -10 10 M 18 -30 L 10 10" stroke="#fff1f2" strokeWidth="1.3" opacity="0.55" />
              <ellipse cx="0" cy="12" rx="34" ry="12" fill="#f472b6" />
              <circle cx="0" cy="2" r="13" fill="#fefce8" />
              <circle cx="-4" cy="-2" r="3.5" fill="#ffffff" opacity="0.9" />
            </g>
          </g>
          {/* Right: Cute Rosy Starfish & Pastel Fish */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 194) rotate(10)">
              <polygon
                points="0,-34 9,-11 33,-10 14,5 21,29 0,15 -21,29 -14,5 -33,-10 -9,-11"
                fill="#fb7185"
                stroke="#ffe4e6"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <circle cx="-6" cy="-1" r="2.2" fill="#4c0519" />
              <circle cx="6" cy="-1" r="2.2" fill="#4c0519" />
              <path d="M -3 4.5 Q 0 7.5 3 4.5" stroke="#4c0519" strokeWidth="1.6" strokeLinecap="round" />
            </g>
          </g>
        </>
      );

    case 'oriental_lantern':
      return (
        <>
          {/* Left: Imperial Red-Gold Chinese Lantern */}
          <g opacity="0.92">
            <circle cx="104" cy="196" r="124" fill={`url(#${uid}_haloL)`} />
            <line x1="104" y1="90" x2="104" y2="146" stroke="#fde047" strokeWidth="2.2" />
            <g transform="translate(104, 188)">
              <rect x="-18" y="-38" width="36" height="8" rx="3" fill="#fbbf24" />
              <ellipse cx="0" cy="0" rx="36" ry="34" fill="#e11d48" stroke="#fbbf24" strokeWidth="1.8" />
              <ellipse cx="0" cy="0" rx="18" ry="34" stroke="#fde047" strokeWidth="1.4" opacity="0.7" />
              <circle cx="0" cy="0" r="11" fill="#fde047" opacity="0.3" />
              <rect x="-16" y="30" width="32" height="7" rx="3" fill="#fbbf24" />
              <line x1="0" y1="37" x2="0" y2="62" stroke="#fde047" strokeWidth="2.6" strokeLinecap="round" />
              <line x1="-5" y1="44" x2="-7" y2="60" stroke="#fb7185" strokeWidth="1.8" strokeLinecap="round" />
              <line x1="5" y1="44" x2="7" y2="60" stroke="#fb7185" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          </g>
          {/* Right: Classic Oriental Folding Fan + Plum Blossoms */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="122" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 212)">
              <path d="M 0 18 L -42 -16 A 54 54 0 0 1 42 -16 Z" fill="#fb7185" opacity="0.86" stroke="#fde047" strokeWidth="2" />
              <line x1="0" y1="18" x2="-22" y2="-28" stroke="#fde047" strokeWidth="1.2" opacity="0.7" />
              <line x1="0" y1="18" x2="0" y2="-35" stroke="#fde047" strokeWidth="1.2" opacity="0.7" />
              <line x1="0" y1="18" x2="22" y2="-28" stroke="#fde047" strokeWidth="1.2" opacity="0.7" />
              <circle cx="0" cy="18" r="5" fill="#fde047" />
            </g>
          </g>
        </>
      );

    case 'magic_library':
      return (
        <>
          {/* Left: Open Glowing Spellbook */}
          <g opacity="0.92">
            <circle cx="106" cy="196" r="122" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 206)">
              <path d="M -38 14 Q -18 4 0 14 Q 18 4 38 14 L 34 -18 Q 16 -26 0 -16 Q -16 -26 -34 -18 Z" fill="#fef3c7" stroke="#f59e0b" strokeWidth="2" />
              <line x1="0" y1="-16" x2="0" y2="14" stroke="#d97706" strokeWidth="2" />
              <path d="M 0 -38 L 3 -30 L 11 -27 L 3 -24 L 0 -16 L -3 -24 L -11 -27 L -3 -30 Z" fill="#fde047" />
              <circle cx="-18" cy="-34" r="3" fill="#a5b4fc" />
              <circle cx="18" cy="-32" r="2.6" fill="#f9a8d4" />
            </g>
          </g>
          {/* Right: Cozy Hot Cocoa Mug w/ Marshmallow Smile */}
          <g opacity="0.9">
            <circle cx="1338" cy="194" r="120" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 204)">
              <path d="M -10 -34 Q -16 -44 -8 -52 M 8 -34 Q 2 -44 10 -52" stroke="#fde68a" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
              <rect x="-26" y="-18" width="52" height="44" rx="12" fill="#818cf8" />
              <path d="M 26 -8 C 40 -8, 40 12, 26 14" stroke="#a5b4fc" strokeWidth="5.5" strokeLinecap="round" />
              <ellipse cx="0" cy="-16" rx="22" ry="7" fill="#78350f" />
              <circle cx="-6" cy="-16" r="5" fill="#fffbeb" />
              <circle cx="6" cy="-15" r="4.5" fill="#fbcfe8" />
              <circle cx="-7" cy="4" r="2.3" fill="#1e1b4b" />
              <circle cx="7" cy="4" r="2.3" fill="#1e1b4b" />
              <path d="M -3 9 Q 0 12 3 9" stroke="#1e1b4b" strokeWidth="1.7" strokeLinecap="round" />
            </g>
          </g>
        </>
      );

    case 'crystal_prism':
      return (
        <>
          {/* Left: Iridescent Diamond Crystal Cluster */}
          <g opacity="0.9">
            <circle cx="106" cy="196" r="124" fill={`url(#${uid}_haloL)`} />
            <g transform="translate(104, 198)">
              <polygon points="0,-46 28,-8 0,44 -28,-8" fill={`url(#${uid}_planet)`} stroke="#e0f2fe" strokeWidth="1.6" />
              <polygon points="0,-46 28,-8 0,0" fill="#ffffff" opacity="0.34" />
              <polygon points="0,0 28,-8 0,44" fill="#38bdf8" opacity="0.28" />
              <circle cx="0" cy="0" r="44" stroke={p.orbit} strokeWidth="1.2" strokeDasharray="4 6" />
            </g>
          </g>
          {/* Right: Precision Geometric Prism Rings */}
          <g opacity="0.9">
            <circle cx="1338" cy="192" r="122" fill={`url(#${uid}_haloR)`} />
            <g transform="translate(1338, 192)">
              <circle cx="0" cy="0" r="46" stroke="#c084fc" strokeWidth="1.5" strokeDasharray="5 6" />
              <circle cx="0" cy="0" r="30" stroke="#7dd3fc" strokeWidth="1.4" />
              <polygon points="0,-24 22,0 0,24 -22,0" fill="#e9d5ff" opacity="0.24" stroke="#f0abfc" strokeWidth="1.6" />
              <circle cx="0" cy="0" r="5" fill="#7dd3fc" />
            </g>
          </g>
        </>
      );

    case 'saturn_moon':
    default:
      return (
        <>
          {/* Upper-Left: Candy Saturn + Fluffy Cloud + Pastel Rainbow Arc */}
          <g className="kawaii-corner-left" opacity="0.86">
            <circle cx="108" cy="196" r="126" fill={`url(#${uid}_haloL)`} />
            <path d="M 14 264 A 118 118 0 0 1 206 154" stroke={`url(#${uid}_rainbow)`} strokeWidth="9.5" strokeLinecap="round" />
            <path d="M 28 268 A 104 104 0 0 1 198 170" stroke={`url(#${uid}_rainbow)`} strokeWidth="4.5" strokeLinecap="round" opacity="0.72" />
            <g transform="translate(96, 192) rotate(-14)">
              <ellipse cx="0" cy="2" rx="54" ry="14" stroke={`url(#${uid}_ring)`} strokeWidth="4.5" opacity="0.78" />
              <circle cx="0" cy="0" r="30" fill={`url(#${uid}_planet)`} />
              <ellipse cx="-10" cy="-11" rx="9" ry="5.5" transform="rotate(-24 -10 -11)" fill="#ffffff" opacity="0.58" />
              <circle cx="-8.5" cy="1.5" r="2.2" fill="#311042" opacity="0.85" />
              <circle cx="8.5" cy="1.5" r="2.2" fill="#311042" opacity="0.85" />
              <circle cx="-9.2" cy="0.7" r="0.75" fill="#ffffff" />
              <circle cx="7.8" cy="0.7" r="0.75" fill="#ffffff" />
              <ellipse cx="-13.5" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.62" />
              <ellipse cx="13.5" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.62" />
              <path d="M -3.6 5.2 Q 0 8.8 3.6 5.2" stroke="#311042" strokeWidth="1.75" strokeLinecap="round" opacity="0.82" />
              <path d="M -54 2 A 54 14 0 0 0 54 2" stroke={`url(#${uid}_ring)`} strokeWidth="5.2" strokeLinecap="round" />
            </g>
            <g transform="translate(26, 250)">
              <path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.25" />
            </g>
          </g>

          {/* Upper-Right: Glowing Crescent Moon + Constellation */}
          <g className="kawaii-corner-right" opacity="0.86">
            <circle cx="1338" cy="194" r="122" fill={`url(#${uid}_haloR)`} />
            <path d="M 1216 144 L 1272 184 L 1244 242 L 1312 268" stroke={p.constellation} strokeWidth="1.1" strokeDasharray="3 5" opacity="0.78" />
            <circle cx="1216" cy="144" r="2.8" fill="#fbcfe8" />
            <circle cx="1272" cy="184" r="3.2" fill="#bae6fd" />
            <circle cx="1244" cy="242" r="2.6" fill="#fde68a" />
            <circle cx="1312" cy="268" r="2.8" fill="#e9d5ff" />
            <g transform="translate(1344, 184) rotate(12)">
              <path d="M 16 -34 A 36 36 0 1 0 34 22 A 28 28 0 1 1 16 -34 Z" fill={`url(#${uid}_moon)`} />
              <path d="M -13 0 Q -9 -4.2 -5 0" stroke="#7c2d12" strokeWidth="1.85" strokeLinecap="round" opacity="0.75" />
              <ellipse cx="-16" cy="5.6" rx="3.6" ry="2.1" fill="#fb7185" opacity="0.56" />
              <path d="M -7 7.2 Q -3.5 10.4 0 7.2" stroke="#7c2d12" strokeWidth="1.65" strokeLinecap="round" opacity="0.74" />
            </g>
            <g transform="translate(1308, 224) scale(0.76)">
              <path d={puffPath} fill={`url(#${uid}_puff)`} stroke={p.puffStroke} strokeWidth="1.3" />
            </g>
          </g>
        </>
      );
  }
}

export const KawaiiBackdropSvg = memo(function KawaiiBackdropSvg({
  preset,
  idPrefix = 'kaMain',
  className = 'kawaii-backdrop-svg'
}) {
  const p = preset.palette;
  const uid = `${idPrefix}_${preset.id}`;

  return (
    <svg
      className={className}
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`${uid}_rainbow`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor={p.accentA} stopOpacity="0.48" />
          <stop offset="35%" stopColor={p.accentC} stopOpacity="0.38" />
          <stop offset="68%" stopColor={p.accentB} stopOpacity="0.42" />
          <stop offset="100%" stopColor={p.accentA} stopOpacity="0.46" />
        </linearGradient>
        <linearGradient id={`${uid}_planet`} x1="0.15" y1="0.1" x2="0.85" y2="0.92">
          <stop offset="0%" stopColor={p.puffTop} />
          <stop offset="50%" stopColor={p.accentA} />
          <stop offset="100%" stopColor={p.cloud2} />
        </linearGradient>
        <linearGradient id={`${uid}_ring`} x1="0" y1="0.5" x2="1" y2="0.5">
          <stop offset="0%" stopColor={p.accentC} stopOpacity="0.95" />
          <stop offset="50%" stopColor={p.accentB} stopOpacity="0.88" />
          <stop offset="100%" stopColor={p.accentA} stopOpacity="0.95" />
        </linearGradient>
        <linearGradient id={`${uid}_moon`} x1="0.1" y1="0" x2="0.9" y2="1">
          <stop offset="0%" stopColor="#fef9c3" />
          <stop offset="55%" stopColor="#fcd34d" />
          <stop offset="100%" stopColor={p.accentA} />
        </linearGradient>
        <linearGradient id={`${uid}_cloudBack`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={p.cloud1} stopOpacity="0.28" />
          <stop offset="50%" stopColor={p.cloud2} stopOpacity="0.24" />
          <stop offset="100%" stopColor={p.cloud3} stopOpacity="0.28" />
        </linearGradient>
        <linearGradient id={`${uid}_cloudFront`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.frontTop} stopOpacity="0.62" />
          <stop offset="100%" stopColor={p.frontBot} stopOpacity="0.88" />
        </linearGradient>
        <linearGradient id={`${uid}_puff`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={p.puffTop} stopOpacity="0.94" />
          <stop offset="100%" stopColor={p.puffBot} stopOpacity="0.52" />
        </linearGradient>
        <radialGradient id={`${uid}_haloL`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.haloLeft} stopOpacity="0.22" />
          <stop offset="60%" stopColor={p.cloud2} stopOpacity="0.08" />
          <stop offset="100%" stopColor={p.cloud2} stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`${uid}_haloR`} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={p.haloRight} stopOpacity="0.20" />
          <stop offset="58%" stopColor={p.accentA} stopOpacity="0.07" />
          <stop offset="100%" stopColor={p.accentB} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Delicate Celestial Studio Orbit */}
      <ellipse
        cx="720"
        cy="430"
        rx="690"
        ry="320"
        stroke={p.orbit}
        strokeWidth="1"
        strokeDasharray="3 9"
        opacity="0.55"
      />

      {/* Bespoke Per-Preset Kawaii Illustrations */}
      {renderArtScene(preset.artScene, p, uid)}

      {/* Universal Crisp Side-Margin Sparkles & Charms (Always Out of Center Reading Area) */}
      <g opacity="0.72">
        <path d="M 52 384 Q 53.5 391 60 392.5 Q 53.5 394 52 401 Q 50.5 394 44 392.5 Q 50.5 391 52 384 Z" fill={p.accentA} />
        <path d="M 88 534 C 88 529.5 82.5 527.5 79.5 531 C 76.5 527.5 71 529.5 71 534 C 71 539.5 79.5 544.5 79.5 544.5 C 79.5 544.5 88 539.5 88 534 Z" fill={p.accentA} opacity="0.64" />
        <circle cx="44" cy="642" r="5" fill={p.accentB} opacity="0.62" />
        <circle cx="62" cy="656" r="2.8" fill={p.accentC} opacity="0.72" />

        <path d="M 1388 362 Q 1389.5 369 1396 370.5 Q 1389.5 372 1388 379 Q 1386.5 372 1380 370.5 Q 1386.5 369 1388 362 Z" fill={p.accentB} />
        <path d="M 1368 514 C 1368 509.5 1362.5 507.5 1359.5 511 C 1356.5 507.5 1351 509.5 1351 514 C 1351 519.5 1359.5 524.5 1359.5 524.5 C 1359.5 524.5 1368 519.5 1368 514 Z" fill={p.accentC} opacity="0.6" />
        <circle cx="1394" cy="632" r="4.5" fill={p.accentA} opacity="0.65" />
        <path d="M 1344 662 Q 1345 667 1350 668 Q 1345 669 1344 674 Q 1343 669 1338 668 Q 1343 667 1344 662 Z" fill={p.accentC} />

        <path d="M 1396 138 Q 1398 148 1408 150 Q 1398 152 1396 162 Q 1394 152 1384 150 Q 1394 148 1396 138 Z" fill={p.accentC} opacity="0.92" />
        <path d="M 164 146 Q 165.5 152 171 153.5 Q 165.5 155 164 161 Q 162.5 155 157 153.5 Q 162.5 152 164 146 Z" fill={p.accentC} opacity="0.9" />
        <path d="M 278 66 Q 279 71 284 72 Q 279 73 278 78 Q 277 73 272 72 Q 277 71 278 66 Z" fill={p.accentB} />
        <path d="M 1142 58 Q 1143 63 1148 64 Q 1143 65 1142 70 Q 1141 65 1136 64 Q 1141 63 1142 58 Z" fill={p.accentA} />
      </g>

      {/* Bespoke Layered Bottom Horizon */}
      {renderHorizonPath(preset.horizon, p, uid)}
    </svg>
  );
});

export const KawaiiBackdropMiniPreview = memo(function KawaiiBackdropMiniPreview({
  backdropId,
  themeMode,
  className = ''
}) {
  const { theme } = useUiTheme();
  const effectiveTheme = themeMode || theme;
  const preset = resolveKawaiiBackdrop(backdropId, effectiveTheme);
  return (
    <div
      className={`relative overflow-hidden select-none pointer-events-none ${className}`}
      style={{
        backgroundColor: preset.baseColor,
        backgroundImage: preset.meshBg
      }}
      aria-hidden="true"
    >
      <div
        className="absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${preset.dotColor} 1px, transparent 1px)`,
          backgroundSize: '14px 14px'
        }}
      />
      <KawaiiBackdropSvg preset={preset} idPrefix="kaPrev" className="absolute inset-0 w-full h-full block" />
    </div>
  );
});

export const KawaiiStaticBackdrop = memo(function KawaiiStaticBackdrop({
  variant = 'studio',
  backdropId = DEFAULT_KAWAII_BACKDROP_ID,
  themeMode
}) {
  const { theme } = useUiTheme();
  const effectiveTheme = themeMode || theme;
  const isDark = effectiveTheme === 'cosmic';
  const preset = resolveKawaiiBackdrop(backdropId, effectiveTheme);
  const isAdmin = variant === 'admin' && !backdropId;
  const [festiveOn, setFestiveOn] = useState(() => isNewYearThemeEnabled());

  useEffect(() => subscribeNewYearTheme(setFestiveOn), []);

  // Full-System Royal Tân Xuân Đinh Mùi 2027 Imperial Festival Backdrop (Hoa Mai, Hoa Đào, Đèn Lồng, Trống Đồng, Mái Đình)
  if (festiveOn) {
    return (
      <div
        data-kawaii-backdrop="tan_xuan_2027_royal"
        data-kawaii-theme-mode={effectiveTheme}
        data-tanxuan-royal-backdrop="true"
        className={`no-print kawaii-static-backdrop ny-royal-backdrop-root ${
          isAdmin ? 'kawaii-static-backdrop--admin' : 'kawaii-static-backdrop--studio'
        }`}
        aria-hidden="true"
      >
        <div
          className="ny-royal-bg-art"
          style={{
            backgroundImage: isDark
              ? `radial-gradient(ellipse 68% 58% at 50% 48%, rgba(42, 6, 18, 0.36) 0%, rgba(28, 4, 14, 0.56) 72%, rgba(20, 3, 11, 0.72) 100%), url('/images/tan_xuan_2027_royal_bg.webp?v=138')`
              : `linear-gradient(160deg, rgba(255, 250, 238, 0.86) 0%, rgba(255, 240, 228, 0.80) 52%, rgba(254, 244, 224, 0.86) 100%), url('/images/tan_xuan_2027_royal_bg.webp?v=138')`
          }}
        />
        <div className="ny-royal-lantern-vignette" />
      </div>
    );
  }

  return (
    <div
      data-kawaii-backdrop={preset.id}
      data-kawaii-theme-mode={effectiveTheme}
      className={`no-print kawaii-static-backdrop ${
        isAdmin ? 'kawaii-static-backdrop--admin' : 'kawaii-static-backdrop--studio'
      }`}
      aria-hidden="true"
    >
      {/* Layer 1: Multi-point Velvet / Pearl Mesh (Pure CSS radial-gradients, 0 blur filter) */}
      <div
        className="kawaii-backdrop-mesh"
        style={
          isAdmin
            ? undefined
            : {
                backgroundColor: preset.baseColor,
                backgroundImage: preset.meshBg
              }
        }
      />

      {/* Layer 2: Precision Editorial Micro-Dot Grid */}
      <div
        className="kawaii-backdrop-dots"
        style={
          isAdmin
            ? undefined
            : {
                backgroundImage: `radial-gradient(${preset.dotColor} 1px, transparent 1px)`
              }
        }
      />

      {/* Layer 2B: Sparse Ultra-Detailed Ruyi Auspicious Cloud Veil (Only 2 delicate celestial scrolls!) */}
      <svg
        className="kawaii-backdrop-svg kawaii-cloud-vein-veil"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g strokeLinecap="round" strokeLinejoin="round">
          {/* Upper-Left Detailed Ruyi Silk Cloud Scroll */}
          <path
            d="M-30 164 C28 96, 128 84, 184 128 C222 94, 294 94, 336 136 C378 118, 434 134, 448 168 C460 198, 430 222, 396 212 C372 204, 366 178, 388 166 C404 158, 418 168, 412 182"
            stroke={preset.palette?.accentA || (isDark ? '#f472b6' : '#7c3aed')}
            strokeOpacity={isDark ? '0.13' : '0.10'}
            strokeWidth="1.6"
          />
          <path
            d="M12 168 C58 114, 134 108, 178 142 C214 114, 274 114, 310 148 C340 134, 382 144, 392 168"
            stroke={preset.palette?.accentC || (isDark ? '#fde68a' : '#d97706')}
            strokeOpacity={isDark ? '0.10' : '0.08'}
            strokeWidth="1.1"
          />
          <path
            d="M-20 202 C82 184, 186 210, 292 192 C384 176, 476 202, 578 178"
            stroke={preset.palette?.accentB || (isDark ? '#38bdf8' : '#0284c7')}
            strokeOpacity={isDark ? '0.10' : '0.08'}
            strokeWidth="1.15"
          />
          {/* Mid-Right Mirrored Detailed Ruyi Silk Cloud Scroll */}
          <path
            d="M1470 364 C1414 298, 1316 286, 1262 328 C1224 296, 1154 298, 1112 338 C1070 322, 1018 338, 1006 370 C996 398, 1024 420, 1056 410 C1078 402, 1084 378, 1062 368 C1048 360, 1034 370, 1040 382"
            stroke={preset.palette?.accentB || (isDark ? '#38bdf8' : '#0284c7')}
            strokeOpacity={isDark ? '0.12' : '0.09'}
            strokeWidth="1.5"
          />
          <path
            d="M1432 368 C1386 318, 1314 312, 1268 344 C1232 318, 1174 318, 1140 350"
            stroke={preset.palette?.accentA || (isDark ? '#f472b6' : '#7c3aed')}
            strokeOpacity={isDark ? '0.09' : '0.07'}
            strokeWidth="1.05"
          />
          <path
            d="M1462 402 C1364 386, 1264 410, 1162 392 C1074 378, 984 402, 888 380"
            stroke={preset.palette?.accentC || (isDark ? '#fde68a' : '#d97706')}
            strokeOpacity={isDark ? '0.09' : '0.07'}
            strokeWidth="1.1"
          />
        </g>
      </svg>

      {/* Layer 3: Crisp Static Kawaii Studio Vector Art */}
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
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#a855f7" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="kaAdminHorizon" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ec4899" stopOpacity="0.24" />
              <stop offset="50%" stopColor="#8b5cf6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.22" />
            </linearGradient>
          </defs>
          <circle cx="1290" cy="145" r="210" stroke="url(#kaAdminArc1)" strokeWidth="1.2" strokeDasharray="5 7" />
          <circle cx="1290" cy="145" r="145" stroke="url(#kaAdminArc1)" strokeWidth="1" />
          <circle cx="140" cy="770" r="240" stroke="url(#kaAdminArc1)" strokeWidth="1.1" strokeDasharray="4 8" />
          <path
            d="M0 825 C 280 780, 560 855, 860 812 C 1100 778, 1290 806, 1440 785 L 1440 900 L 0 900 Z"
            fill="url(#kaAdminHorizon)"
          />
        </svg>
      ) : (
        <KawaiiBackdropSvg preset={preset} idPrefix="kaMain" />
      )}
    </div>
  );
});
