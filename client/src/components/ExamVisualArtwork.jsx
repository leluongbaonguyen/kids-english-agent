import { useState, memo } from 'react';
import { Maximize2, X, Image as ImageIcon, BarChart3, FileText, GitBranch } from 'lucide-react';

/**
 * ExamVisualArtwork — Publication-Grade Official Exam Graphics Engine
 * Designed to mirror REAL official CTI HSK, Cambridge CD-IELTS, ETS TOEIC & MOET VSTEP exam papers:
 * - Authentic hand-crafted SVG vector illustrations (NO giant emojis in boxes!)
 * - Crisp white publication-grade Line Charts, Grouped Bar Charts, Data Tables & Process Diagrams
 * - Realistic printed white-paper Business Emails, Memos, Invoices & Cue Cards
 * - Official Vietnam MOET VSTEP Speaking Part 3 Mind-Map Diagrams
 * - Zero backdrop-filter, zero infinite CSS loops, click-to-zoom lightbox inspection
 */

function DrawnClockFace({ cx = 320, cy = 148, r = 82, clockTime = '10:15' }) {
  let h = 10;
  let m = 15;
  if (/^\d{1,2}:\d{2}$/.test(clockTime)) {
    [h, m] = clockTime.split(':').map(Number);
  }
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = m * 6;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="4" r={r + 8} fill="#cbd5e1" opacity="0.45" />
      <circle cx="0" cy="0" r={r + 8} fill="#1e293b" />
      <circle cx="0" cy="0" r={r} fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
      {Array.from({ length: 60 }).map((_, idx) => {
        const isHour = idx % 5 === 0;
        return (
          <line
            key={idx}
            x1="0"
            y1={-(r - 5)}
            x2="0"
            y2={-(r - (isHour ? 15 : 9))}
            stroke={isHour ? '#0f172a' : '#94a3b8'}
            strokeWidth={isHour ? '2.4' : '1'}
            transform={`rotate(${idx * 6})`}
          />
        );
      })}
      <text x="0" y={-(r - 29)} textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="800" fontFamily="serif">12</text>
      <text x={r - 25} y="5" textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="800" fontFamily="serif">3</text>
      <text x="0" y={r - 19} textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="800" fontFamily="serif">6</text>
      <text x={-(r - 25)} y="5" textAnchor="middle" fill="#0f172a" fontSize="15" fontWeight="800" fontFamily="serif">9</text>
      <line x1="0" y1="10" x2="0" y2={-(r * 0.52)} stroke="#0f172a" strokeWidth="5.2" strokeLinecap="round" transform={`rotate(${hourAngle})`} />
      <line x1="0" y1="12" x2="0" y2={-(r * 0.74)} stroke="#b91c1c" strokeWidth="3.2" strokeLinecap="round" transform={`rotate(${minAngle})`} />
      <circle cx="0" cy="0" r="5.5" fill="#0f172a" />
      <circle cx="0" cy="0" r="2.2" fill="#f8fafc" />
    </g>
  );
}

function renderRealVectorSceneContent(sceneKey, visual) {
  if (visual.clockTime) {
    return (
      <g>
        <rect x="0" y="0" width="640" height="290" fill="#f8fafc" />
        <rect x="24" y="20" width="592" height="250" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
        <DrawnClockFace cx={210} cy={145} r={82} clockTime={visual.clockTime} />
        <g transform="translate(335, 76)">
          <rect x="0" y="0" width="248" height="34" rx="6" fill="#0f172a" />
          <text x="16" y="22" fill="#ffffff" fontSize="13" fontWeight="700" fontFamily="sans-serif">
            {visual.badge || 'OFFICIAL TIME VISUAL'}
          </text>
          <text x="0" y="64" fill="#0f172a" fontSize="18" fontWeight="800" fontFamily="sans-serif">
            {String(visual.caption || 'Time Reference').slice(0, 34)}
          </text>
          <text x="0" y="90" fill="#475569" fontSize="12.5" fontFamily="sans-serif">
            {String(visual.subCaption || 'Listen carefully to the exact time mentioned.').slice(0, 44)}
          </text>
          <rect x="0" y="112" width="160" height="44" rx="8" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
          <text x="80" y="141" textAnchor="middle" fill="#0f172a" fontSize="24" fontWeight="800" fontFamily="monospace">
            {visual.clockTime}
          </text>
        </g>
      </g>
    );
  }

  switch (sceneKey) {
    case 'hospital':
      return (
        <g>
          <rect width="640" height="290" fill="#eef6fb" />
          <rect x="0" y="226" width="640" height="64" fill="#cbd5e1" />
          {/* Hospital Building */}
          <rect x="64" y="62" width="260" height="164" rx="4" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
          <rect x="158" y="34" width="72" height="36" rx="4" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
          <rect x="188" y="42" width="12" height="20" fill="#dc2626" />
          <rect x="184" y="46" width="20" height="12" fill="#dc2626" />
          {/* Windows */}
          {[90, 146, 202, 258].map((wx) => (
            <g key={wx}>
              <rect x={wx} y="88" width="38" height="30" rx="2" fill="#bae6fd" stroke="#64748b" strokeWidth="1.2" />
              <rect x={wx} y="132" width="38" height="30" rx="2" fill="#bae6fd" stroke="#64748b" strokeWidth="1.2" />
            </g>
          ))}
          <rect x="166" y="176" width="56" height="50" fill="#0284c7" stroke="#334155" strokeWidth="1.5" />
          {/* Doctor figure on right */}
          <g transform="translate(428, 72)">
            <circle cx="48" cy="28" r="22" fill="#fde68a" stroke="#334155" strokeWidth="2" />
            <path d="M12 154 L18 62 Q48 50 78 62 L84 154 Z" fill="#ffffff" stroke="#334155" strokeWidth="2" />
            <path d="M48 60 L48 154" stroke="#94a3b8" strokeWidth="1.5" />
            <path d="M32 62 Q32 96 48 96 Q64 96 64 62" fill="none" stroke="#0f172a" strokeWidth="3" />
            <circle cx="48" cy="108" r="6" fill="#334155" />
            <rect x="74" y="88" width="36" height="48" rx="3" fill="#e2e8f0" stroke="#334155" strokeWidth="1.8" />
            <line x1="82" y1="102" x2="102" y2="102" stroke="#475569" strokeWidth="2" />
            <line x1="82" y1="112" x2="102" y2="112" stroke="#475569" strokeWidth="2" />
            <line x1="82" y1="122" x2="96" y2="122" stroke="#475569" strokeWidth="2" />
          </g>
        </g>
      );

    case 'train':
      return (
        <g>
          <rect width="640" height="290" fill="#e0f2fe" />
          <rect x="0" y="206" width="640" height="84" fill="#94a3b8" />
          <line x1="0" y1="224" x2="640" y2="224" stroke="#334155" strokeWidth="4" />
          <line x1="0" y1="234" x2="640" y2="234" stroke="#475569" strokeWidth="2" />
          {/* Station Canopy */}
          <rect x="30" y="42" width="580" height="14" rx="3" fill="#1e3a8a" />
          <rect x="84" y="56" width="12" height="150" fill="#64748b" />
          <rect x="520" y="56" width="12" height="150" fill="#64748b" />
          {/* High-Speed Bullet Train (CRH) */}
          <path d="M70 198 L70 128 Q70 112 90 112 L460 112 Q535 112 582 178 Q590 194 570 198 Z" fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />
          <path d="M70 164 L568 164" stroke="#0284c7" strokeWidth="7" />
          <path d="M70 175 L574 175" stroke="#dc2626" strokeWidth="3" />
          {[104, 168, 232, 296, 360, 424].map((wx) => (
            <rect key={wx} x={wx} y="128" width="44" height="24" rx="5" fill="#1e293b" />
          ))}
          <path d="M484 128 L534 152 L484 152 Z" fill="#0f172a" />
          <text x="120" y="96" fill="#1e3a8a" fontSize="14" fontWeight="800" fontFamily="sans-serif">
            HIGH-SPEED RAIL · PLATFORM 3
          </text>
        </g>
      );

    case 'office':
      return (
        <g>
          <rect width="640" height="290" fill="#f1f5f9" />
          {/* Glass Wall + Projection Screen */}
          <rect x="44" y="28" width="552" height="162" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="176" y="42" width="288" height="112" rx="4" fill="#f8fafc" stroke="#334155" strokeWidth="2.5" />
          {/* Mini Bar Chart on Presentation Screen */}
          <line x1="202" y1="134" x2="438" y2="134" stroke="#64748b" strokeWidth="1.5" />
          <rect x="224" y="94" width="28" height="40" fill="#1e3a8a" />
          <rect x="272" y="76" width="28" height="58" fill="#0284c7" />
          <rect x="320" y="62" width="28" height="72" fill="#0f766e" />
          <rect x="368" y="84" width="28" height="50" fill="#b45309" />
          {/* Conference Table & Seated Colleagues */}
          <ellipse cx="320" cy="226" rx="220" ry="38" fill="#cbd5e1" stroke="#475569" strokeWidth="2" />
          <ellipse cx="320" cy="220" rx="212" ry="32" fill="#e2e8f0" stroke="#64748b" strokeWidth="1.5" />
          {/* Laptops on table */}
          <rect x="194" y="206" width="44" height="22" rx="3" fill="#1e293b" />
          <rect x="302" y="210" width="46" height="22" rx="3" fill="#1e293b" />
          <rect x="410" y="204" width="42" height="22" rx="3" fill="#1e293b" />
          {/* 3 People silhouettes */}
          {[142, 320, 496].map((px, i) => (
            <g key={px} transform={`translate(${px}, 168)`}>
              <circle cx="0" cy="0" r="16" fill={i === 1 ? '#334155' : '#475569'} />
              <path d="M-24 44 Q-22 18 0 18 Q22 18 24 44 Z" fill={i === 0 ? '#1e3a8a' : i === 1 ? '#0f766e' : '#334155'} />
            </g>
          ))}
        </g>
      );

    case 'warehouse':
      return (
        <g>
          <rect width="640" height="290" fill="#f8fafc" />
          <rect x="0" y="232" width="640" height="58" fill="#cbd5e1" />
          {/* Steel Racking Shelves */}
          <rect x="48" y="40" width="330" height="192" fill="none" stroke="#334155" strokeWidth="4" />
          <line x1="48" y1="106" x2="378" y2="106" stroke="#334155" strokeWidth="4" />
          <line x1="48" y1="172" x2="378" y2="172" stroke="#334155" strokeWidth="4" />
          <line x1="212" y1="40" x2="212" y2="232" stroke="#334155" strokeWidth="4" />
          {/* Stacked Cardboard Boxes */}
          {[
            [62, 58, 62, 46], [132, 66, 66, 38], [226, 54, 64, 50], [298, 62, 66, 42],
            [64, 122, 68, 48], [140, 130, 58, 40], [224, 124, 72, 46], [304, 118, 60, 52],
            [60, 186, 70, 44], [138, 188, 64, 42], [226, 184, 74, 46], [308, 192, 56, 38]
          ].map(([x, y, w, h], idx) => (
            <g key={idx}>
              <rect x={x} y={y} width={w} height={h} fill="#d97706" fillOpacity="0.28" stroke="#92400e" strokeWidth="1.8" />
              <line x1={x} y1={y + 12} x2={x + w} y2={y + 12} stroke="#92400e" strokeWidth="1" opacity="0.6" />
            </g>
          ))}
          {/* Inspector holding Clipboard */}
          <g transform="translate(460, 74)">
            <circle cx="40" cy="24" r="20" fill="#fde68a" stroke="#1e293b" strokeWidth="2" />
            <path d="M14 22 Q40 -4 66 22 Z" fill="#f59e0b" stroke="#92400e" strokeWidth="1.8" />
            <path d="M12 158 L18 56 Q40 46 62 56 L68 158 Z" fill="#facc15" stroke="#854d0e" strokeWidth="2" />
            <rect x="26" y="76" width="28" height="8" fill="#ffffff" />
            <rect x="26" y="96" width="28" height="8" fill="#ffffff" />
            <rect x="-18" y="84" width="32" height="44" rx="3" fill="#ffffff" stroke="#1e293b" strokeWidth="2" />
            <line x1="-12" y1="98" x2="8" y2="98" stroke="#475569" strokeWidth="2" />
            <line x1="-12" y1="108" x2="8" y2="108" stroke="#475569" strokeWidth="2" />
            <line x1="-12" y1="118" x2="2" y2="118" stroke="#475569" strokeWidth="2" />
          </g>
        </g>
      );

    case 'airport':
      return (
        <g>
          <rect width="640" height="290" fill="#e2e8f0" />
          {/* Terminal Window + Sky */}
          <rect x="34" y="28" width="290" height="176" fill="#bae6fd" stroke="#475569" strokeWidth="2.5" />
          <line x1="130" y1="28" x2="130" y2="204" stroke="#475569" strokeWidth="2" />
          <line x1="226" y1="28" x2="226" y2="204" stroke="#475569" strokeWidth="2" />
          {/* Airplane outside window */}
          <path d="M88 124 L196 106 L220 96 L208 114 L256 122 L212 128 L178 148 L168 132 L92 134 Z" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
          {/* Departures Electronic Board */}
          <rect x="354" y="34" width="252" height="148" rx="6" fill="#0f172a" stroke="#334155" strokeWidth="2.5" />
          <text x="370" y="60" fill="#fbbf24" fontSize="13" fontWeight="800" fontFamily="monospace">DEPARTURES · TERMINAL 2</text>
          <line x1="366" y1="70" x2="594" y2="70" stroke="#334155" strokeWidth="1.5" />
          <text x="370" y="96" fill="#f8fafc" fontSize="12" fontFamily="monospace">BA 214  LONDON    B04  ON TIME</text>
          <text x="370" y="122" fill="#38bdf8" fontSize="12" fontFamily="monospace">SQ 308  SINGAPORE A12  BOARDING</text>
          <text x="370" y="148" fill="#f8fafc" fontSize="12" fontFamily="monospace">VN 051  HANOI     C02  14:30</text>
          {/* Rolling Suitcase */}
          <rect x="394" y="206" width="52" height="66" rx="6" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2" />
          <line x1="420" y1="184" x2="420" y2="206" stroke="#334155" strokeWidth="4" />
          <rect x="408" y="180" width="24" height="6" rx="2" fill="#334155" />
        </g>
      );

    case 'weather_rain':
      return (
        <g>
          <rect width="640" height="290" fill="#e2e8f0" />
          <rect x="0" y="236" width="640" height="54" fill="#94a3b8" />
          {/* Rain Clouds */}
          <path d="M120 92 Q120 52 166 52 Q188 26 232 34 Q276 28 294 62 Q328 66 322 98 L120 98 Z" fill="#64748b" />
          <path d="M350 96 Q350 62 392 62 Q416 38 456 46 Q494 42 512 72 Q542 74 536 102 L350 102 Z" fill="#475569" />
          {/* Raindrops */}
          {[140, 180, 220, 260, 300, 380, 420, 460, 500].map((rx, idx) => (
            <line key={rx} x1={rx} y1={112 + (idx % 2) * 18} x2={rx - 14} y2={148 + (idx % 2) * 18} stroke="#0284c7" strokeWidth="2.5" strokeLinecap="round" />
          ))}
          {/* Open Umbrella */}
          <path d="M230 198 Q320 116 410 198 Z" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2.5" />
          <path d="M288 198 Q320 124 352 198 Z" fill="#38bdf8" />
          <line x1="320" y1="198" x2="320" y2="254" stroke="#0f172a" strokeWidth="4" />
          <path d="M320 254 Q320 268 334 268 Q346 268 346 256" fill="none" stroke="#0f172a" strokeWidth="4" strokeLinecap="round" />
        </g>
      );

    case 'weather_snow':
      return (
        <g>
          <rect width="640" height="290" fill="#e0f2fe" />
          <path d="M0 220 Q180 196 360 218 T640 208 L640 290 L0 290 Z" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          {/* Pine Trees covered in snow */}
          {[130, 225, 490].map((tx, i) => (
            <g key={tx} transform={`translate(${tx}, ${i === 1 ? 112 : 96})`}>
              <rect x="-8" y="92" width="16" height="32" fill="#78350f" />
              <polygon points="0,0 -44,64 44,64" fill="#166534" stroke="#0f172a" strokeWidth="1.5" />
              <polygon points="0,32 -52,98 52,98" fill="#15803d" stroke="#0f172a" strokeWidth="1.5" />
              <polygon points="0,0 -22,30 22,30" fill="#ffffff" />
            </g>
          ))}
          {/* Falling Snowflakes */}
          {[[92, 62], [174, 46], [286, 74], [340, 42], [412, 82], [552, 54], [312, 134], [392, 148]].map(([sx, sy], i) => (
            <circle key={i} cx={sx} cy={sy} r="4.5" fill="#ffffff" stroke="#7dd3fc" strokeWidth="1.5" />
          ))}
        </g>
      );

    case 'cafe':
    case 'restaurant':
    case 'kitchen':
      return (
        <g>
          <rect width="640" height="290" fill="#fef3c7" fillOpacity="0.45" />
          <rect x="0" y="210" width="640" height="80" fill="#d6d3d1" />
          <rect x="64" y="180" width="512" height="34" rx="4" fill="#78350f" stroke="#451a03" strokeWidth="2" />
          {/* Espresso / Teapot */}
          <rect x="112" y="90" width="110" height="90" rx="6" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <rect x="128" y="106" width="78" height="28" rx="3" fill="#94a3b8" />
          <circle cx="146" cy="120" r="6" fill="#f8fafc" />
          <circle cx="188" cy="120" r="6" fill="#f8fafc" />
          {/* Steaming Cup */}
          <path d="M294 134 L356 134 L348 180 L302 180 Z" fill="#ffffff" stroke="#334155" strokeWidth="2.5" />
          <path d="M354 144 Q374 144 374 158 Q374 172 350 172" fill="none" stroke="#334155" strokeWidth="2.5" />
          <path d="M312 122 Q306 108 314 96 M332 122 Q326 108 334 96" fill="none" stroke="#94a3b8" strokeWidth="2.5" strokeLinecap="round" />
          {/* Plate + Bread/Meal */}
          <ellipse cx="468" cy="176" rx="58" ry="12" fill="#ffffff" stroke="#475569" strokeWidth="2" />
          <path d="M430 172 Q468 128 506 172 Z" fill="#d97706" stroke="#78350f" strokeWidth="2" />
        </g>
      );

    case 'market':
    case 'shopping':
      return (
        <g>
          <rect width="640" height="290" fill="#f8fafc" />
          {/* Market Stall Awning */}
          <rect x="92" y="52" width="456" height="44" rx="4" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          {[148, 260, 372, 484].map((ax) => (
            <rect key={ax} x={ax} y="52" width="56" height="44" fill="#ffffff" />
          ))}
          <rect x="116" y="96" width="12" height="148" fill="#64748b" />
          <rect x="512" y="96" width="12" height="148" fill="#64748b" />
          <rect x="96" y="180" width="448" height="64" rx="4" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
          {/* Fruit Crates / Merchandise */}
          <circle cx="192" cy="164" r="24" fill="#16a34a" stroke="#14532d" strokeWidth="2" />
          <circle cx="246" cy="168" r="18" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="290" cy="168" r="18" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          {/* Official Price Tag Placard */}
          <rect x="372" y="122" width="128" height="52" rx="6" fill="#ffffff" stroke="#b91c1c" strokeWidth="2.5" />
          <text x="436" y="155" textAnchor="middle" fill="#b91c1c" fontSize="18" fontWeight="900" fontFamily="monospace">
            {visual.priceTag || '¥ 8.00 / 斤'}
          </text>
        </g>
      );

    case 'mountain':
    case 'park':
    case 'weather_sun':
      return (
        <g>
          <rect width="640" height="290" fill="#e0f2fe" />
          <circle cx="520" cy="64" r="28" fill="#f59e0b" />
          <polygon points="40,236 184,74 328,236" fill="#475569" />
          <polygon points="210,236 376,58 544,236" fill="#334155" />
          <polygon points="184,74 150,114 218,114" fill="#ffffff" />
          <polygon points="376,58 338,104 414,104" fill="#ffffff" />
          <rect x="0" y="226" width="640" height="64" fill="#16a34a" fillOpacity="0.35" />
          <path d="M292 290 Q316 250 354 226 L382 226 Q350 254 342 290 Z" fill="#d6d3d1" />
        </g>
      );

    default:
      // Study Desk / Classroom / Library Scene
      return (
        <g>
          <rect width="640" height="290" fill="#f8fafc" />
          {/* Chalkboard / Bookshelf */}
          <rect x="64" y="34" width="320" height="122" rx="4" fill="#14532d" stroke="#78350f" strokeWidth="6" />
          <text x="224" y="88" textAnchor="middle" fill="#f8fafc" fontSize="22" fontWeight="700" fontFamily="serif">
            汉语 · HSK / ACADEMIC
          </text>
          <line x1="112" y1="114" x2="336" y2="114" stroke="#86efac" strokeWidth="2" opacity="0.7" />
          {/* Bookshelf on right */}
          <rect x="424" y="34" width="152" height="148" fill="#ffffff" stroke="#64748b" strokeWidth="2" />
          <line x1="424" y1="84" x2="576" y2="84" stroke="#64748b" strokeWidth="2" />
          <line x1="424" y1="134" x2="576" y2="134" stroke="#64748b" strokeWidth="2" />
          {[438, 458, 478, 502, 524, 546].map((bx, i) => (
            <rect key={bx} x={bx} y="46" width="16" height="36" fill={['#1e3a8a', '#b91c1c', '#0f766e', '#b45309', '#334155', '#0284c7'][i]} />
          ))}
          {/* Study Desk with Two Open Chinese Textbooks */}
          <rect x="92" y="196" width="456" height="20" rx="3" fill="#b45309" stroke="#78350f" strokeWidth="2" />
          <rect x="132" y="216" width="16" height="62" fill="#78350f" />
          <rect x="492" y="216" width="16" height="62" fill="#78350f" />
          <rect x="206" y="168" width="114" height="28" rx="3" fill="#ffffff" stroke="#1e3a8a" strokeWidth="2" />
          <rect x="218" y="148" width="114" height="22" rx="3" fill="#eff6ff" stroke="#1e3a8a" strokeWidth="2" />
          <text x="274" y="164" textAnchor="middle" fill="#1e3a8a" fontSize="11" fontWeight="800">中文书</text>
        </g>
      );
  }
}

function renderOfficialSceneSvg(visual) {
  const caption = visual.caption || 'Official Exam Illustration';
  return (
    <svg viewBox="0 0 640 290" className="w-full h-auto block rounded-lg border border-slate-300 bg-white" role="img" aria-label={caption}>
      {renderRealVectorSceneContent(visual.sceneKey || 'school', visual)}
      {/* Clean bottom figure strip like printed Cambridge/ETS/CTI exam paper */}
      <rect x="0" y="256" width="640" height="34" fill="#0f172a" fillOpacity="0.88" />
      <text x="18" y="278" fill="#ffffff" fontSize="12.5" fontWeight="700" fontFamily="sans-serif">
        {visual.badge ? `${visual.badge} — ` : ''}{caption.slice(0, 66)}
      </text>
    </svg>
  );
}

function renderPublicationBarChartSvg(visual) {
  const series = Array.isArray(visual.data) ? visual.data : [];
  const maxVal = Math.max(10, ...series.map((d) => Number(d.value) || 0), ...(series.map((d) => Number(d.value2) || 0)));
  const yMax = Math.ceil(maxVal / 10) * 10;
  const chartW = 520;
  const chartH = 160;
  const originX = 68;
  const originY = 216;
  const hasSecond = series.some((d) => d.value2 !== undefined);
  const groupW = series.length > 0 ? chartW / series.length : 80;

  return (
    <svg viewBox="0 0 640 286" className="w-full h-auto block rounded-lg border border-slate-300 bg-white" role="img" aria-label={visual.title || 'Bar Chart'}>
      <rect width="640" height="286" fill="#ffffff" />
      <text x="24" y="30" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Statistical Comparison'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
          Unit: {visual.unit}
        </text>
      )}
      <line x1="24" y1="40" x2="616" y2="40" stroke="#e2e8f0" strokeWidth="1" />

      {/* Axes & Horizontal Grid */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
        const y = originY - ratio * chartH;
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke={i === 0 ? '#334155' : '#e2e8f0'} strokeWidth={i === 0 ? '1.5' : '1'} />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="monospace">
              {Math.round(yMax * ratio)}
            </text>
          </g>
        );
      })}
      <line x1={originX} y1={originY - chartH} x2={originX} y2={originY} stroke="#334155" strokeWidth="1.5" />

      {/* Crisp Publication Bars */}
      {series.map((d, idx) => {
        const baseX = originX + idx * groupW + groupW * 0.16;
        const barW = hasSecond ? Math.min(34, groupW * 0.31) : Math.min(48, groupW * 0.58);
        const h1 = ((Number(d.value) || 0) / yMax) * chartH;
        const h2 = hasSecond ? ((Number(d.value2) || 0) / yMax) * chartH : 0;
        return (
          <g key={idx}>
            <rect x={baseX} y={originY - h1} width={barW} height={h1} rx="2" fill="#1e3a8a" />
            <text x={baseX + barW / 2} y={originY - h1 - 5} textAnchor="middle" fill="#1e3a8a" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              {d.value}
            </text>
            {hasSecond && (
              <>
                <rect x={baseX + barW + 6} y={originY - h2} width={barW} height={h2} rx="2" fill="#b45309" />
                <text x={baseX + barW + 6 + barW / 2} y={originY - h2 - 5} textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="800" fontFamily="monospace">
                  {d.value2}
                </text>
              </>
            )}
            <text x={originX + idx * groupW + groupW / 2} y={originY + 18} textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              {String(d.label || '').slice(0, 16)}
            </text>
          </g>
        );
      })}

      {/* Boxed Legend */}
      <g transform="translate(68, 250)">
        <rect width="12" height="12" rx="2" fill="#1e3a8a" />
        <text x="18" y="10" fill="#0f172a" fontSize="11.5" fontWeight="700">{visual.series1Label || 'Series 1'}</text>
        {hasSecond && (
          <g transform="translate(195, 0)">
            <rect width="12" height="12" rx="2" fill="#b45309" />
            <text x="18" y="10" fill="#0f172a" fontSize="11.5" fontWeight="700">{visual.series2Label || 'Series 2'}</text>
          </g>
        )}
      </g>
    </svg>
  );
}

function renderPublicationLineChartSvg(visual) {
  const labels = Array.isArray(visual.labels) ? visual.labels : ['2020', '2023', '2026'];
  const lines = Array.isArray(visual.series) ? visual.series : [];
  const allVals = lines.flatMap((s) => s.values || []);
  const yMax = Math.max(10, Math.ceil(Math.max(10, ...allVals) / 10) * 10);
  const colors = ['#1e3a8a', '#be123c', '#0f766e', '#b45309'];
  const originX = 64;
  const originY = 212;
  const chartW = 530;
  const chartH = 152;
  const stepX = labels.length > 1 ? chartW / (labels.length - 1) : chartW;

  return (
    <svg viewBox="0 0 640 286" className="w-full h-auto block rounded-lg border border-slate-300 bg-white" role="img" aria-label={visual.title || 'Line Graph'}>
      <rect width="640" height="286" fill="#ffffff" />
      <text x="24" y="30" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Trend Graph'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#475569" fontSize="11.5" fontWeight="700">
          {visual.unit}
        </text>
      )}
      <line x1="24" y1="40" x2="616" y2="40" stroke="#e2e8f0" strokeWidth="1" />

      {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
        const y = originY - r * chartH;
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke={i === 0 ? '#334155' : '#e2e8f0'} strokeWidth={i === 0 ? '1.5' : '1'} />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="monospace">
              {Math.round(yMax * r)}
            </text>
          </g>
        );
      })}
      <line x1={originX} y1={originY - chartH} x2={originX} y2={originY} stroke="#334155" strokeWidth="1.5" />

      {labels.map((lb, idx) => (
        <text key={idx} x={originX + idx * stepX} y={originY + 18} textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="monospace">
          {lb}
        </text>
      ))}

      {lines.map((s, sIdx) => {
        const col = colors[sIdx % colors.length];
        const pts = (s.values || []).map((v, i) => `${originX + i * stepX},${originY - ((Number(v) || 0) / yMax) * chartH}`).join(' ');
        return (
          <g key={sIdx}>
            <polyline fill="none" stroke={col} strokeWidth="2.8" strokeDasharray={sIdx === 1 ? '6 3' : 'none'} points={pts} />
            {(s.values || []).map((v, i) => {
              const cx = originX + i * stepX;
              const cy = originY - ((Number(v) || 0) / yMax) * chartH;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#ffffff" stroke={col} strokeWidth="2.5" />
                  <text x={cx} y={cy - 9} textAnchor="middle" fill={col} fontSize="10.5" fontWeight="800" fontFamily="monospace">
                    {v}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <g transform="translate(64, 250)">
        {lines.map((s, idx) => (
          <g key={idx} transform={`translate(${idx * 182}, 0)`}>
            <line x1="0" y1="6" x2="18" y2="6" stroke={colors[idx % colors.length]} strokeWidth="3" strokeDasharray={idx === 1 ? '5 2' : 'none'} />
            <text x="24" y="10" fill="#0f172a" fontSize="11" fontWeight="700">{s.name}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function renderOfficialMindMapSvg(visual) {
  const center = visual.centerTopic || 'Central Topic';
  const nodes = Array.isArray(visual.branches) ? visual.branches.slice(0, 4) : ['Point 1', 'Point 2', 'Point 3', '[Your own idea]'];
  const coords = [
    { x: 118, y: 66 },
    { x: 522, y: 66 },
    { x: 118, y: 218 },
    { x: 522, y: 218 }
  ];

  return (
    <svg viewBox="0 0 640 286" className="w-full h-auto block rounded-lg border border-slate-300 bg-white" role="img" aria-label={center}>
      <rect width="640" height="286" fill="#ffffff" />
      <text x="20" y="24" fill="#475569" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
        VSTEP SPEAKING · PART 3: TOPIC DEVELOPMENT DIAGRAM
      </text>

      {nodes.map((txt, i) => {
        const pt = coords[i];
        return (
          <g key={i}>
            <line x1="320" y1="144" x2={pt.x} y2={pt.y} stroke="#1e3a8a" strokeWidth="2" strokeDasharray={i === 3 ? '5 4' : 'none'} />
            <rect
              x={pt.x - 102}
              y={pt.y - 26}
              width="204"
              height="52"
              rx="8"
              fill={i === 3 ? '#f8fafc' : '#eff6ff'}
              stroke={i === 3 ? '#64748b' : '#1e3a8a'}
              strokeWidth="1.8"
              strokeDasharray={i === 3 ? '5 4' : 'none'}
            />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="sans-serif">
              {String(txt).slice(0, 28)}
            </text>
          </g>
        );
      })}

      <rect x="204" y="108" width="232" height="72" rx="10" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2" />
      <text x="320" y="137" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        TOPIC STATEMENT
      </text>
      <text x="320" y="158" textAnchor="middle" fill="#ffffff" fontSize="13.5" fontWeight="800" fontFamily="Georgia, serif">
        {String(center).slice(0, 30)}
      </text>
    </svg>
  );
}

function renderOfficialProcessSvg(visual) {
  const steps = Array.isArray(visual.steps) ? visual.steps.slice(0, 4) : ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];
  return (
    <svg viewBox="0 0 640 220" className="w-full h-auto block rounded-lg border border-slate-300 bg-white" role="img" aria-label={visual.title || 'Process Diagram'}>
      <rect width="640" height="220" fill="#ffffff" />
      <text x="24" y="32" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Options / Process Overview'}
      </text>
      <line x1="24" y1="42" x2="616" y2="42" stroke="#e2e8f0" strokeWidth="1" />
      {steps.map((st, idx) => {
        const x = 22 + idx * 154;
        return (
          <g key={idx}>
            {idx < steps.length - 1 && (
              <path d={`M${x + 134} 122 L${x + 150} 122 M${x + 144} 116 L${x + 150} 122 L${x + 144} 128`} stroke="#475569" strokeWidth="2" fill="none" />
            )}
            <rect x={x} y="66" width="134" height="114" rx="8" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="1.6" />
            <rect x={x} y="66" width="134" height="28" rx="7" fill="#1e3a8a" />
            <text x={x + 67} y="85" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">STEP / OPTION {idx + 1}</text>
            <text x={x + 12} y="118" fill="#0f172a" fontSize="11.5" fontWeight="800" fontFamily="sans-serif">
              {String(st.title || st).slice(0, 18)}
            </text>
            {st.detail && (
              <text x={x + 12} y="142" fill="#475569" fontSize="10.5" fontFamily="sans-serif">
                {String(st.detail).slice(0, 21)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const ExamVisualArtwork = memo(function ExamVisualArtwork({ visual, compact = false }) {
  const [zoomed, setZoomed] = useState(false);
  if (!visual || typeof visual !== 'object') return null;

  const vType = visual.type || 'scene';

  const renderBody = () => {
    if (vType === 'bar_chart') return renderPublicationBarChartSvg(visual);
    if (vType === 'line_chart') return renderPublicationLineChartSvg(visual);
    if (vType === 'mind_map') return renderOfficialMindMapSvg(visual);
    if (vType === 'process_flow') return renderOfficialProcessSvg(visual);

    if (vType === 'table_matrix') {
      const headers = visual.headers || [];
      const rows = visual.rows || [];
      return (
        <div className="rounded-lg border border-slate-300 bg-white overflow-hidden text-slate-900">
          {visual.title && (
            <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-300 text-xs font-extrabold text-slate-900 flex items-center justify-between">
              <span>{visual.title}</span>
              {visual.unit && <span className="font-mono text-[11px] text-slate-600">{visual.unit}</span>}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white">
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-bold whitespace-nowrap border-r border-slate-700 last:border-r-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-3 py-2 border-t border-slate-200 ${cIdx === 0 ? 'font-bold text-slate-900' : 'text-slate-700'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (vType === 'business_doc') {
      return (
        <div className="rounded-lg border-2 border-slate-300 bg-white overflow-hidden text-xs text-slate-900 shadow-sm">
          <div className="px-4 py-2.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[11px]">
              {visual.docKind || 'OFFICIAL EXAMINATION DOCUMENT'}
            </span>
            {visual.refCode && (
              <span className="font-mono text-[10.5px] text-slate-300">{visual.refCode}</span>
            )}
          </div>
          {Array.isArray(visual.metaRows) && visual.metaRows.length > 0 && (
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11.5px]">
              {visual.metaRows.map((mr, i) => (
                <div key={i} className="truncate">
                  <span className="text-slate-500 font-bold">{mr.k}: </span>
                  <span className="text-slate-900 font-semibold">{mr.v}</span>
                </div>
              ))}
            </div>
          )}
          <div className="p-4 text-slate-800 whitespace-pre-line leading-relaxed text-[13.5px] font-serif">
            {visual.body}
          </div>
        </div>
      );
    }

    return renderOfficialSceneSvg(visual);
  };

  const badgeIcon =
    vType === 'bar_chart' || vType === 'line_chart' || vType === 'table_matrix' ? (
      <BarChart3 className="h-3.5 w-3.5 text-slate-700" />
    ) : vType === 'mind_map' || vType === 'process_flow' ? (
      <GitBranch className="h-3.5 w-3.5 text-slate-700" />
    ) : vType === 'business_doc' ? (
      <FileText className="h-3.5 w-3.5 text-slate-700" />
    ) : (
      <ImageIcon className="h-3.5 w-3.5 text-slate-700" />
    );

  return (
    <>
      <div
        data-exam-visual-artwork="true"
        className={`rounded-xl border border-slate-300 bg-slate-50 overflow-hidden shadow-sm ${compact ? 'p-2' : 'p-2.5 sm:p-3'} space-y-2`}
      >
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="flex items-center gap-1.5 text-[11.5px] font-bold text-slate-700 min-w-0">
            {badgeIcon}
            <span className="truncate">{visual.headerLabel || visual.title || visual.caption || 'Figure / Visual Material'}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="px-2 py-0.5 rounded-md bg-white hover:bg-slate-100 border border-slate-300 text-[10.5px] font-bold text-slate-700 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Phóng to</span>
          </button>
        </div>

        {renderBody()}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[120] bg-slate-950/85 p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-4xl rounded-2xl border border-slate-300 bg-white p-4 sm:p-6 space-y-3 shadow-2xl text-slate-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200">
              <div className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                {badgeIcon}
                <span>{visual.headerLabel || visual.title || visual.caption || 'Visual Material'}</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 cursor-pointer"
                aria-label="Đóng phóng to"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderBody()}
          </div>
        </div>
      )}
    </>
  );
});

export default ExamVisualArtwork;
