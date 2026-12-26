import { memo } from 'react';

/**
 * ExamEditorialSvgScenes.jsx — Ultra-Detailed Procedural Vector Illustration & Infographic Renderer (v66)
 *
 * Renders 16+ distinct publication-grade, semantically accurate SVG exhibits for EVERY exam question:
 *   - transport_board (Railway/Airport LED Gate & Route Board)
 *   - weather_card (Rain/Snow/Sun/Storm Forecast with exact temps & vector weather scene)
 *   - receipt_card (Retail/Market/Discount Receipt & Price Tag Exhibit)
 *   - menu_card (Artisan Tea House / Café / Restaurant Menu with dietary/allergy badges)
 *   - clock_scene (Time-of-day sky + precision analog clock face)
 *   - medical_card (Hospital / Dental / Pharmacy Card)
 *   - library_card (Book cover + catalog shelf & loan policy)
 *   - logistics_card (Cold-chain crate + temperature sensor gauge + manifest)
 *   - calendar_card (Schedule grid + highlighted milestone)
 *   - route_map (Transit / Hiking trail / Campus map with pinpoints)
 *   - data_infographic (Mathematically crisp comparison bars / sparkline)
 *   - grammar_blueprint (Sentence slot syntax diagram)
 *   - vocab_concept_art (100% unique seeded architectural/botanical/domain concept illustration)
 *   - writing_blueprint (Target length gauge + paragraph structure + keyword chips)
 *   - translation_bridge (Source ↔ Target translation visual deck)
 *   - speaking_cue_card (Prep/Speak timing dial + cue card layout)
 *   - scene_illustration (Multi-character dialogue architectural illustration!)
 *
 * Strictly zero-lag: pure static inline SVG, ZERO backdrop-filter, ZERO infinite animations, ZERO network requests!
 */

function seededNum(seed, idx = 0) {
  let x = (Number(seed) + idx * 2654435761) >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (x >>> 0) / 4294967296;
}

function clipText(str, maxLen = 28) {
  const s = String(str || '').trim();
  return s.length > maxLen ? `${s.slice(0, maxLen - 1)}…` : s;
}

/**
 * Rich reusable domain scene motifs drawn cleanly at `(cx, cy)` inside any editorial card.
 */
function DomainVectorEmblem({ domain, cx = 120, cy = 128, accent = '#f5d38a', warm = '#fbbf24', scale = 1 }) {
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`}>
      {domain === 'train_station' && (
        <g>
          <rect x="-56" y="-26" width="112" height="52" rx="14" fill="#e2e8f0" stroke="#0f172a" strokeWidth="2.5" />
          <path d="M-56 4 H56" stroke={accent} strokeWidth="6" />
          <rect x="-42" y="-16" width="26" height="16" rx="3" fill="#0f2342" />
          <rect x="-10" y="-16" width="26" height="16" rx="3" fill="#0f2342" />
          <rect x="22" y="-16" width="24" height="16" rx="4" fill="#0f2342" />
          <circle cx="-32" cy="18" r="5" fill={warm} />
          <circle cx="32" cy="18" r="5" fill={warm} />
          <line x1="-70" y1="34" x2="70" y2="34" stroke="#94a3b8" strokeWidth="3.5" />
          <line x1="-62" y1="40" x2="62" y2="40" stroke="#64748b" strokeWidth="2" strokeDasharray="8 6" />
        </g>
      )}
      {domain === 'airport_gate' && (
        <g>
          <path d="M-52 8 L-10 -2 L18 -34 L30 -32 L14 -4 L50 -10 L62 -2 L50 8 L10 10 L26 34 L14 36 L-12 10 L-44 18 L-52 14 Z" fill="#f8fafc" stroke={accent} strokeWidth="2" />
          <circle cx="28" cy="-4" r="3" fill="#0f2342" />
          <path d="M-68 38 Q0 28 68 38" fill="none" stroke={accent} strokeWidth="2" strokeDasharray="5 5" opacity="0.65" />
        </g>
      )}
      {domain === 'tea_house' && (
        <g>
          <ellipse cx="0" cy="36" rx="58" ry="11" fill="#4d311f" stroke="#c99b3b" strokeWidth="2" />
          <path d="M-26 -8 Q-28 28 0 28 Q28 28 26 -8 Z" fill="#f5e6cc" stroke="#7c5230" strokeWidth="2.5" />
          <ellipse cx="0" cy="-8" rx="26" ry="7" fill="#a7f3d0" opacity="0.7" />
          <path d="M26 0 Q42 -2 40 12 Q38 22 24 20" fill="none" stroke="#f5e6cc" strokeWidth="5" />
          <path d="M-10 -20 Q-14 -32 -8 -40" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.65" strokeLinecap="round" />
          <path d="M2 -22 Q-2 -34 4 -44" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" strokeLinecap="round" />
          <path d="M14 -18 Q10 -30 16 -38" fill="none" stroke="#ffffff" strokeWidth="2" opacity="0.55" strokeLinecap="round" />
          <ellipse cx="-44" cy="24" rx="11" ry="8" fill="#fef3c7" stroke="#7c5230" strokeWidth="2" />
        </g>
      )}
      {domain === 'coffee_shop' && (
        <g>
          <rect x="-34" y="-12" width="68" height="44" rx="8" fill="#fffbeb" stroke="#78350f" strokeWidth="2.5" />
          <path d="M34 -2 Q50 -2 48 12 Q46 24 34 22" fill="none" stroke="#fffbeb" strokeWidth="6" />
          <ellipse cx="0" cy="-12" rx="34" ry="8" fill="#78350f" />
          <ellipse cx="0" cy="-12" rx="26" ry="5" fill="#d97706" opacity="0.7" />
          <ellipse cx="0" cy="36" rx="48" ry="8" fill="#d6d3d1" />
          <path d="M-10 -28 Q-12 -40 -6 -48 M8 -28 Q4 -42 12 -50" fill="none" stroke="#ffffff" strokeWidth="2.5" opacity="0.7" strokeLinecap="round" />
        </g>
      )}
      {domain === 'restaurant' || domain === 'home_kitchen' ? (
        <g>
          <ellipse cx="0" cy="26" rx="54" ry="12" fill="#f8fafc" stroke={warm} strokeWidth="2.5" />
          <path d="M-38 -2 Q-38 26 0 26 Q38 26 38 -2 Z" fill={domain === 'home_kitchen' ? '#64748b' : '#b91c1c'} stroke="#f5d38a" strokeWidth="2.5" />
          <rect x="-24" y="-16" width="48" height="14" rx="7" fill="#fef3c7" opacity="0.9" />
          <line x1="-50" y1="-26" x2="18" y2="-4" stroke="#f5d38a" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="-42" y1="-34" x2="26" y2="-10" stroke="#fde68a" strokeWidth="3" strokeLinecap="round" />
          <circle cx="-12" cy="-9" r="5" fill="#22c55e" />
          <circle cx="8" cy="-10" r="6" fill="#f97316" />
        </g>
      ) : null}
      {(domain === 'hospital_clinic' || domain === 'dental_clinic' || domain === 'pharmacy') && (
        <g>
          <rect x="-42" y="-34" width="84" height="72" rx="14" fill="#f8fafc" stroke={accent} strokeWidth="3" />
          <rect x="-10" y="-18" width="20" height="44" rx="4" fill={domain === 'pharmacy' ? '#059669' : '#dc2626'} />
          <rect x="-22" y="-6" width="44" height="20" rx="4" fill={domain === 'pharmacy' ? '#059669' : '#dc2626'} />
          <rect x="-28" y="-44" width="56" height="12" rx="5" fill="#0f2733" />
        </g>
      )}
      {domain === 'fruit_market' && (
        <g>
          <circle cx="-18" cy="4" r="24" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
          <circle cx="20" cy="10" r="20" fill="#f97316" stroke="#9a3412" strokeWidth="2" />
          <circle cx="-2" cy="18" r="17" fill="#22c55e" stroke="#14532d" strokeWidth="2" />
          <path d="M-18 -20 Q-10 -34 2 -28" fill="none" stroke="#4ade80" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="-26" cy="-4" rx="6" ry="3.5" fill="#fca5a5" opacity="0.6" transform="rotate(-25 -26 -4)" />
        </g>
      )}
      {domain === 'clothing_boutique' && (
        <g>
          <path d="M0 -34 Q8 -34 8 -26 Q8 -20 0 -18 L0 -12" fill="none" stroke={warm} strokeWidth="3" />
          <path d="M-38 2 L-16 -14 L16 -14 L38 2 L28 14 L20 6 L20 40 L-20 40 L-20 6 L-28 14 Z" fill={accent} stroke="#ffffff" strokeWidth="2" />
          <rect x="-8" y="-14" width="16" height="12" rx="2" fill="#1e1b2e" opacity="0.65" />
        </g>
      )}
      {domain === 'rain_street' && (
        <g>
          <path d="M-48 2 Q0 -48 48 2 Z" fill={accent} stroke="#ffffff" strokeWidth="2" />
          <line x1="0" y1="-22" x2="0" y2="34" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
          <path d="M0 34 Q0 44 -12 42" fill="none" stroke="#f8fafc" strokeWidth="4" strokeLinecap="round" />
          <line x1="-36" y1="-34" x2="-44" y2="-16" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="34" y1="-36" x2="26" y2="-18" stroke="#bae6fd" strokeWidth="2.5" strokeLinecap="round" />
          <line x1="-22" y1="22" x2="-28" y2="38" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
          <line x1="26" y1="20" x2="20" y2="38" stroke="#7dd3fc" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}
      {domain === 'snow_winter' && (
        <g>
          <polygon points="-24,36 0,-28 24,36" fill="#0f766e" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="-32,18 0,-42 32,18" fill="#115e59" stroke="#e0f2fe" strokeWidth="2" />
          <polygon points="-14,-8 0,-42 14,-8" fill="#f0f9ff" />
          <circle cx="-42" cy="-24" r="4" fill="#ffffff" />
          <circle cx="40" cy="-16" r="5" fill="#ffffff" />
          <circle cx="-34" cy="12" r="3" fill="#e0f2fe" />
          <circle cx="32" cy="18" r="3.5" fill="#ffffff" />
        </g>
      )}
      {(domain === 'mountain_trail' || domain === 'sunny_park') && (
        <g>
          <circle cx="34" cy="-26" r="14" fill={warm} opacity="0.92" />
          <polygon points="-58,34 -12,-28 28,34" fill="#1e4d45" stroke="#86efac" strokeWidth="2" />
          <polygon points="-6,34 26,-16 60,34" fill="#286452" stroke="#6ee7b7" strokeWidth="2" />
          <polygon points="-24,-10 -12,-28 0,-10" fill="#f8fafc" />
          <path d="M-56 34 Q0 24 58 34" fill="none" stroke={warm} strokeWidth="3.5" />
        </g>
      )}
      {(domain === 'library_desk' || domain === 'school_classroom' || domain === 'language_study') && (
        <g>
          <rect x="-46" y="-26" width="44" height="58" rx="4" fill="#f8fafc" stroke={warm} strokeWidth="2.5" />
          <rect x="2" y="-26" width="44" height="58" rx="4" fill="#fef3c7" stroke={warm} strokeWidth="2.5" />
          <line x1="-36" y1="-12" x2="-12" y2="-12" stroke="#64748b" strokeWidth="2.5" />
          <line x1="-36" y1="-2" x2="-12" y2="-2" stroke="#94a3b8" strokeWidth="2" />
          <line x1="-36" y1="8" x2="-12" y2="8" stroke="#94a3b8" strokeWidth="2" />
          <line x1="12" y1="-12" x2="36" y2="-12" stroke="#8b1e24" strokeWidth="2.5" />
          <line x1="12" y1="-2" x2="36" y2="-2" stroke="#94a3b8" strokeWidth="2" />
          <line x1="12" y1="8" x2="36" y2="8" stroke="#94a3b8" strokeWidth="2" />
        </g>
      )}
      {domain === 'office_meeting' || domain === 'bank_finance' ? (
        <g>
          <rect x="-48" y="-30" width="96" height="62" rx="8" fill="#f8fafc" stroke={accent} strokeWidth="2.5" />
          <rect x="-34" y="6" width="14" height="18" rx="2" fill="#2563eb" />
          <rect x="-12" y="-6" width="14" height="30" rx="2" fill="#0ea5e9" />
          <rect x="10" y="-18" width="14" height="42" rx="2" fill="#10b981" />
          <path d="M-30 2 L-5 -12 L18 -24" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
          <circle cx="18" cy="-24" r="3.5" fill="#f59e0b" />
        </g>
      ) : null}
      {domain === 'warehouse_coldchain' && (
        <g>
          <rect x="-48" y="-12" width="42" height="38" rx="4" fill="#d97706" stroke="#fef3c7" strokeWidth="2" />
          <rect x="4" y="-22" width="44" height="48" rx="4" fill="#0284c7" stroke="#e0f2fe" strokeWidth="2" />
          <line x1="-27" y1="-12" x2="-27" y2="26" stroke="#fef3c7" strokeWidth="3" />
          <circle cx="26" cy="2" r="10" fill="#0f172a" stroke="#67e8f9" strokeWidth="2" />
          <text x="26" y="6" textAnchor="middle" fill="#67e8f9" fontSize="9" fontWeight="800">4°C</text>
          <rect x="-56" y="28" width="112" height="8" rx="2" fill="#64748b" />
        </g>
      )}
      {!['train_station', 'airport_gate', 'tea_house', 'coffee_shop', 'restaurant', 'home_kitchen', 'hospital_clinic', 'dental_clinic', 'pharmacy', 'fruit_market', 'clothing_boutique', 'rain_street', 'snow_winter', 'mountain_trail', 'sunny_park', 'library_desk', 'school_classroom', 'language_study', 'office_meeting', 'bank_finance', 'warehouse_coldchain'].includes(domain) && (
        <g>
          <circle cx="0" cy="0" r="40" fill={accent} opacity="0.16" stroke={accent} strokeWidth="2.5" />
          <polygon points="0,-30 26,-15 26,15 0,30 -26,15 -26,-15" fill="none" stroke={warm} strokeWidth="2.5" />
          <circle cx="0" cy="0" r="12" fill={warm} opacity="0.88" />
          <circle cx="0" cy="0" r="4" fill="#0f172a" />
        </g>
      )}
    </g>
  );
}

function CharacterBust({ x, y, gender = 'female', role = '', accent = '#f5d38a', flip = false }) {
  const hair = gender === 'male' ? '#1e293b' : '#3b1d2a';
  const shirt = gender === 'male' ? '#1e3a5f' : '#8b1e24';
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="0" cy="46" rx="34" ry="26" fill={shirt} stroke={accent} strokeWidth="2" />
      <rect x="-9" y="14" width="18" height="14" rx="5" fill="#f5d0b5" />
      <circle cx="0" cy="-2" r="22" fill="#fadbc3" stroke="#d9a582" strokeWidth="1.2" />
      {gender === 'male' ? (
        <path d="M-22 -4 Q-20 -28 0 -28 Q20 -28 22 -4 Q12 -16 0 -14 Q-12 -16 -22 -4 Z" fill={hair} />
      ) : (
        <path d="M-24 12 Q-26 -28 0 -30 Q26 -28 24 12 L18 4 Q12 -16 0 -14 Q-12 -16 -18 4 Z" fill={hair} />
      )}
      <circle cx={flip ? -7 : -6} cy="-2" r="2.3" fill="#0f172a" />
      <circle cx={flip ? 7 : 6} cy="-2" r="2.3" fill="#0f172a" />
      <path d="M-6 8 Q0 13 6 8" fill="none" stroke="#9f1239" strokeWidth="2" strokeLinecap="round" />
      {role && (
        <g transform="translate(0, 74)">
          <rect x="-48" y="-11" width="96" height="20" rx="6" fill="rgba(0,0,0,0.65)" stroke={accent} strokeWidth="1" />
          <text x="0" y="3" textAnchor="middle" fill="#fff8e7" fontSize="9.5" fontWeight="700" fontFamily="sans-serif">
            {clipText(role, 16)}
          </text>
        </g>
      )}
    </g>
  );
}

/**
 * Main Procedural Vector Exhibit Component
 */
export const ExamEditorialSvgScene = memo(function ExamEditorialSvgScene({ visual, isZoomed = false }) {
  if (!visual || visual.type !== 'editorial_vector') return null;

  const {
    archetype = 'vocab_concept_art',
    uniqueId = 'vis_default',
    seed = 1,
    variantIdx = 0,
    questionNumber = 1,
    semanticDomain = 'general_life',
    palette = { bg1: '#15192b', bg2: '#242c47', accent: '#93c5fd', warm: '#f5d38a', labelVi: 'Ngữ cảnh' },
    focusKeyword = '',
    bookTitle = '',
    times = [],
    prices = [],
    codes = [],
    percents = [],
    years = [],
    temps = [],
    speakers = [],
    requiredWords = [],
    wordCountTarget = 0,
    prepSec = 30,
    speakSec = 60,
    isMenuAllergy = false,
    isDiscount = false,
    isStrictHidden = false,
    sectionName = '',
    lang = 'en',
    badge = ''
  } = visual;

  const gradId = `evg_${uniqueId}`;
  const angle = 115 + (variantIdx * 23) % 120;
  const r1x = Math.round(seededNum(seed, 1) * 580 + 30);
  const r1y = Math.round(seededNum(seed, 2) * 180 + 30);
  const r2x = Math.round(seededNum(seed, 3) * 580 + 30);
  const r2y = Math.round(seededNum(seed, 4) * 180 + 40);

  return (
    <div
      data-unique-vector-scene={archetype}
      data-visual-signature={visual.signature}
      className={`rounded-xl overflow-hidden border border-[#594626] bg-[#0b0814] ${isZoomed ? 'w-full' : 'w-full max-w-[580px] mx-auto'}`}
    >
      <svg
        viewBox="0 0 640 288"
        className={`w-full block h-auto ${isZoomed ? 'max-h-[72vh]' : ''}`}
        role="img"
        aria-label={visual.headerLabel || visual.title || 'Exam visual'}
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="100%" gradientTransform={`rotate(${angle % 45} 0.5 0.5)`}>
            <stop offset="0%" stopColor={palette.bg1} />
            <stop offset="100%" stopColor={palette.bg2} />
          </linearGradient>
        </defs>

        {/* Unique Seeded Background Atmosphere */}
        <rect width="640" height="288" fill={`url(#${gradId})`} />
        <circle cx={r1x} cy={r1y} r={88 + (variantIdx % 4) * 18} fill={palette.accent} opacity="0.09" />
        <circle cx={r2x} cy={r2y} r={66 + ((variantIdx + 2) % 4) * 16} fill={palette.warm} opacity="0.08" />
        {/* Crisp outer heritage hairline */}
        <rect x="10" y="10" width="620" height="268" rx="14" fill="none" stroke="#c99b3b" strokeWidth="1.2" opacity="0.45" />

        {/* Subtle Top Header Ribbon */}
        <rect x="22" y="20" width="150" height="22" rx="6" fill="#8b1e24" stroke="#f5d38a" strokeWidth="0.8" />
        <text x="97" y="34.5" textAnchor="middle" fill="#fff8e7" fontSize="10" fontWeight="800" fontFamily="sans-serif">
          {clipText(badge || `Q#${questionNumber}`, 20)}
        </text>
        <text x="616" y="35" textAnchor="end" fill="#f5d38a" fontSize="10.5" fontWeight="700" fontFamily="sans-serif">
          {clipText(palette.labelVi, 28)}
        </text>
        <line x1="22" y1="50" x2="618" y2="50" stroke="#c99b3b" strokeWidth="0.8" opacity="0.35" />

        {/* ============ 1. TRANSPORT BOARD (TRAIN / AIRPORT) ============ */}
        {archetype === 'transport_board' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={116} cy={156} accent={palette.accent} warm={palette.warm} scale={1.08} />
            <rect x="226" y="66" width="388" height="190" rx="12" fill="#090e1c" stroke={palette.accent} strokeWidth="2" />
            <rect x="226" y="66" width="388" height="32" rx="11" fill="#172554" />
            <text x="246" y="86" fill="#f5d38a" fontSize="12" fontWeight="800" fontFamily="monospace">
              {semanticDomain === 'airport_gate' ? 'DEPARTURES · 航班信息屏' : 'TIMETABLE · 列车时刻表'}
            </text>
            <text x="596" y="86" textAnchor="end" fill="#7dd3fc" fontSize="11" fontWeight="700" fontFamily="monospace">
              #{String(questionNumber).padStart(3, '0')}
            </text>
            {/* Board Rows */}
            <g transform="translate(246, 122)">
              <text x="0" y="0" fill="#94a3b8" fontSize="10" fontWeight="700">STATUS</text>
              <text x="0" y="22" fill="#4ade80" fontSize="16" fontWeight="800" fontFamily="monospace">
                {isStrictHidden ? 'LISTEN FOR UPDATE' : 'ON SCHEDULE / 准点'}
              </text>
              <line x1="0" y1="36" x2="346" y2="36" stroke="#1e293b" strokeWidth="1.5" />
              <text x="0" y="58" fill="#94a3b8" fontSize="10" fontWeight="700">DEPARTURE TIME</text>
              <text x="0" y="84" fill="#fbbf24" fontSize="24" fontWeight="800" fontFamily="monospace">
                {times[0] || '--:--'}
              </text>
              <text x="172" y="58" fill="#94a3b8" fontSize="10" fontWeight="700">GATE / PLATFORM</text>
              <text x="172" y="84" fill="#38bdf8" fontSize="22" fontWeight="800" fontFamily="monospace">
                {isStrictHidden ? 'CHECK AUDIO' : (codes[0] || `G-${(variantIdx % 9) + 1}`)}
              </text>
              {!isStrictHidden && codes[1] && (
                <text x="0" y="114" fill="#f87171" fontSize="11.5" fontWeight="700">
                  Update: {codes[0]} → {codes[1]}
                </text>
              )}
            </g>
          </g>
        )}

        {/* ============ 2. WEATHER FORECAST CARD ============ */}
        {archetype === 'weather_card' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={142} cy={156} accent={palette.accent} warm={palette.warm} scale={1.32} />
            <rect x="268" y="68" width="346" height="186" rx="12" fill="rgba(0,0,0,0.4)" stroke={palette.accent} strokeWidth="2" />
            <text x="292" y="98" fill="#f5d38a" fontSize="12" fontWeight="800" fontFamily="sans-serif">
              {semanticDomain === 'snow_winter' ? '❄ WINTER WEATHER BULLETIN' : '🌧 WEATHER & RAINFALL ALERT'}
            </text>
            <text x="292" y="138" fill="#ffffff" fontSize="30" fontWeight="900" fontFamily="monospace">
              {temps[0] || (semanticDomain === 'snow_winter' ? '-2°C' : '21°C')}
            </text>
            <text x="292" y="164" fill="#bae6fd" fontSize="12.5" fontWeight="700">
              {semanticDomain === 'snow_winter' ? 'Tuyết nhẹ · Trời lạnh buốt' : 'Mưa lớn bất chợt · Mang theo ô'}
            </text>
            {/* 4-Slot Forecast Strip */}
            {['07:00', '11:00', '15:00', '19:00'].map((hr, i) => (
              <g key={hr} transform={`translate(${292 + i * 76}, 186)`}>
                <rect width="66" height="52" rx="8" fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.16)" />
                <text x="33" y="18" textAnchor="middle" fill="#cbd5e1" fontSize="10" fontFamily="monospace">{hr}</text>
                <text x="33" y="40" textAnchor="middle" fill="#f5d38a" fontSize="14">
                  {semanticDomain === 'snow_winter' ? '❄' : i === 0 ? '☀' : '🌧'}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* ============ 3. RECEIPT / PRICE TAG EXHIBIT ============ */}
        {archetype === 'receipt_card' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={128} cy={156} accent={palette.accent} warm={palette.warm} scale={1.18} />
            <rect x="268" y="62" width="338" height="202" rx="10" fill="#fffdf7" stroke="#c99b3b" strokeWidth="2.5" />
            <rect x="268" y="62" width="338" height="32" rx="9" fill="#8b1e24" />
            <text x="437" y="83" textAnchor="middle" fill="#fff8e7" fontSize="12" fontWeight="800" fontFamily="serif">
              {isDiscount ? 'OFFICIAL STORE RECEIPT · 优惠票据' : 'FRESH MARKET PRICE TAG · 价目单'}
            </text>
            <g transform="translate(292, 120)">
              <text x="0" y="0" fill="#5c4936" fontSize="11" fontWeight="700">MẶT HÀNG / ITEM</text>
              <text x="0" y="24" fill="#1a120b" fontSize="17" fontWeight="900">
                {clipText(focusKeyword || palette.labelVi, 22)}
              </text>
              <line x1="0" y1="38" x2="288" y2="38" stroke="#d4bc8b" strokeDasharray="4 3" />
              <text x="0" y="64" fill="#5c4936" fontSize="11" fontWeight="700">GIÁ NIÊM YẾT / UNIT</text>
              <text x="288" y="66" textAnchor="end" fill="#8b1e24" fontSize="21" fontWeight="900" fontFamily="monospace">
                {prices[0] || (isStrictHidden ? '???' : '¥—')}
              </text>
              {isDiscount && (
                <>
                  <rect x="0" y="82" width="144" height="24" rx="6" fill="#fef3c7" stroke="#d97706" />
                  <text x="72" y="98" textAnchor="middle" fill="#92400e" fontSize="11" fontWeight="800">
                    MEMBER DISCOUNT
                  </text>
                </>
              )}
              {/* Decorative barcode */}
              <g transform="translate(0, 118)">
                {Array.from({ length: 28 }).map((_, bi) => (
                  <rect
                    key={bi}
                    x={bi * 7}
                    y="0"
                    width={seededNum(seed, bi + 20) > 0.5 ? 4 : 2}
                    height="16"
                    fill="#1a120b"
                    opacity="0.82"
                  />
                ))}
              </g>
            </g>
          </g>
        )}

        {/* ============ 4. MENU & DIETARY EXHIBIT ============ */}
        {archetype === 'menu_card' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={126} cy={160} accent={palette.accent} warm={palette.warm} scale={1.18} />
            <rect x="262" y="64" width="350" height="198" rx="12" fill="#faf3e3" stroke="#c99b3b" strokeWidth="2.5" />
            <rect x="262" y="64" width="350" height="32" rx="11" fill="#1a2f23" />
            <text x="437" y="85" textAnchor="middle" fill="#f5d38a" fontSize="12" fontWeight="800" fontFamily="serif">
              {semanticDomain === 'tea_house' ? 'TEA HOUSE MENU · 茶单' : 'KITCHEN & CAFÉ ORDER · 菜单'}
            </text>
            <g transform="translate(284, 120)">
              <text x="0" y="0" fill="#1a120b" fontSize="15" fontWeight="900">
                {clipText(focusKeyword || palette.labelVi, 24)}
              </text>
              <line x1="0" y1="12" x2="306" y2="12" stroke="#d4bc8b" />
              {['Order Note', 'Temperature / Prep', 'Special Request'].map((lbl, li) => (
                <g key={lbl} transform={`translate(0, ${34 + li * 28})`}>
                  <circle cx="6" cy="-4" r="4" fill={li === 2 && isMenuAllergy ? '#dc2626' : '#8b1e24'} />
                  <text x="18" y="0" fill="#4a3b2c" fontSize="12" fontWeight="700">{lbl}</text>
                  <text x="306" y="0" textAnchor="end" fill="#166534" fontSize="11.5" fontWeight="800">
                    {li === 2 && isMenuAllergy ? '⚠ CHECK AUDIO / ĐỂ Ý' : 'CONFIRMED'}
                  </text>
                </g>
              ))}
              {isMenuAllergy && (
                <g transform="translate(0, 108)">
                  <rect width="306" height="26" rx="6" fill="#fef2f2" stroke="#dc2626" />
                  <text x="153" y="17" textAnchor="middle" fill="#991b1b" fontSize="11" fontWeight="800">
                    DIETARY / CUSTOM ORDER VERIFICATION
                  </text>
                </g>
              )}
            </g>
          </g>
        )}

        {/* ============ 5. ANALOG CLOCK SCENE ============ */}
        {archetype === 'clock_scene' && (() => {
          const tStr = times[0] || '09:30';
          const parts = tStr.match(/^(\d{1,2}):(\d{2})$/);
          const h = parts ? Number(parts[1]) : 9;
          const m = parts ? Number(parts[2]) : 30;
          const hAng = ((h % 12) + m / 60) * 30;
          const mAng = m * 6;
          return (
            <g>
              <g transform="translate(154, 162)">
                <circle r="76" fill="#0f172a" stroke="#c99b3b" strokeWidth="4" />
                <circle r="68" fill="#ffffff" />
                {Array.from({ length: 12 }).map((_, hi) => (
                  <line key={hi} x1="0" y1="-58" x2="0" y2="-49" stroke="#0f172a" strokeWidth="2.5" transform={`rotate(${hi * 30})`} />
                ))}
                <text x="0" y="-36" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">12</text>
                <text x="41" y="4" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">3</text>
                <text x="0" y="46" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">6</text>
                <text x="-41" y="4" textAnchor="middle" fill="#0f172a" fontSize="12" fontWeight="800">9</text>
                <line x1="0" y1="6" x2="0" y2="-34" stroke="#0f172a" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${hAng})`} />
                <line x1="0" y1="8" x2="0" y2="-48" stroke="#b91c1c" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${mAng})`} />
                <circle r="4.5" fill="#0f172a" />
              </g>
              <rect x="272" y="84" width="336" height="156" rx="12" fill="rgba(0,0,0,0.42)" stroke="#c99b3b" strokeWidth="1.8" />
              <text x="296" y="114" fill="#f5d38a" fontSize="11.5" fontWeight="800">SCHEDULE TIME REFERENCE</text>
              <text x="296" y="160" fill="#ffffff" fontSize="34" fontWeight="900" fontFamily="monospace">
                {isStrictHidden ? '??:??' : tStr}
              </text>
              <text x="296" y="190" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
                {clipText(palette.labelVi, 34)}
              </text>
              <text x="296" y="214" fill="#7dd3fc" fontSize="11" fontWeight="700">
                {isStrictHidden ? 'Lắng nghe kỹ giờ chính xác vs giờ gây nhiễu!' : `Khung giờ: ${h < 12 ? 'Buổi sáng' : h < 18 ? 'Buổi chiều' : 'Buổi tối'}`}
              </text>
            </g>
          );
        })()}

        {/* ============ 6. MEDICAL / DENTAL / PHARMACY CARD ============ */}
        {archetype === 'medical_card' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={126} cy={160} accent={palette.accent} warm={palette.warm} scale={1.18} />
            <rect x="262" y="66" width="350" height="192" rx="12" fill="#f8fafc" stroke="#0e7490" strokeWidth="2.5" />
            <rect x="262" y="66" width="350" height="32" rx="11" fill="#0e7490" />
            <text x="437" y="87" textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800">
              {semanticDomain === 'dental_clinic' ? 'DENTAL APPOINTMENT CARD' : 'CLINIC & MEDICAL RECORD · 门诊卡'}
            </text>
            <g transform="translate(284, 124)">
              <text x="0" y="0" fill="#475569" fontSize="10.5" fontWeight="700">KHOA / DEPARTMENT</text>
              <text x="0" y="20" fill="#0f172a" fontSize="16" fontWeight="900">{palette.labelVi}</text>
              <line x1="0" y1="34" x2="306" y2="34" stroke="#cbd5e1" />
              <text x="0" y="60" fill="#475569" fontSize="10.5" fontWeight="700">TIME SLOT</text>
              <text x="0" y="82" fill="#b91c1c" fontSize="20" fontWeight="900" fontFamily="monospace">
                {isStrictHidden ? 'LISTEN' : (times[0] || '10:00')}
              </text>
              <text x="166" y="60" fill="#475569" fontSize="10.5" fontWeight="700">PATIENT ID</text>
              <text x="166" y="82" fill="#0f172a" fontSize="18" fontWeight="900" fontFamily="monospace">
                #MD-{100 + questionNumber}
              </text>
            </g>
          </g>
        )}

        {/* ============ 7. LIBRARY CATALOG CARD ============ */}
        {archetype === 'library_card' && (
          <g>
            <DomainVectorEmblem domain="library_desk" cx={126} cy={160} accent={palette.accent} warm={palette.warm} scale={1.18} />
            <rect x="262" y="66" width="350" height="192" rx="12" fill="#fffdf8" stroke="#92400e" strokeWidth="2.5" />
            <rect x="262" y="66" width="350" height="32" rx="11" fill="#451a03" />
            <text x="437" y="87" textAnchor="middle" fill="#f5d38a" fontSize="12" fontWeight="800" fontFamily="serif">
              LIBRARY CATALOG CARD · 图书借阅卡
            </text>
            <g transform="translate(284, 126)">
              <text x="0" y="0" fill="#78350f" fontSize="10.5" fontWeight="700">BOOK / REFERENCE</text>
              <text x="0" y="24" fill="#1a120b" fontSize="17" fontWeight="900">
                {clipText(bookTitle ? `《${bookTitle}》` : (focusKeyword || 'Reference Collection'), 22)}
              </text>
              <line x1="0" y1="40" x2="306" y2="40" stroke="#e5d4b3" />
              <text x="0" y="66" fill="#5c4936" fontSize="11.5" fontWeight="700">Mã kệ: LIB-{String.fromCharCode(65 + (variantIdx % 6))}{12 + questionNumber}</text>
              <text x="0" y="92" fill="#991b1b" fontSize="11.5" fontWeight="800">Kiểm tra quy định mượn / trả tại quầy!</text>
            </g>
          </g>
        )}

        {/* ============ 8. WAREHOUSE COLD-CHAIN MANIFEST ============ */}
        {archetype === 'logistics_card' && (
          <g>
            <DomainVectorEmblem domain="warehouse_coldchain" cx={128} cy={160} accent={palette.accent} warm={palette.warm} scale={1.18} />
            <rect x="262" y="66" width="350" height="192" rx="12" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
            <text x="284" y="96" fill="#38bdf8" fontSize="12" fontWeight="800" fontFamily="monospace">
              COLD-CHAIN MANIFEST · {codes[0] || `BAY-${(variantIdx % 8) + 1}`}
            </text>
            <line x1="284" y1="108" x2="590" y2="108" stroke="#1e293b" />
            {['Sensor Calibration', 'Crate Seal Status', 'Dispatch Schedule'].map((row, ri) => (
              <g key={row} transform={`translate(284, ${136 + ri * 34})`}>
                <text x="0" y="0" fill="#cbd5e1" fontSize="12" fontWeight="700">{row}</text>
                <rect x="210" y="-13" width="96" height="20" rx="5" fill={ri === 0 ? '#0369a1' : '#166534'} />
                <text x="258" y="1" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="800">
                  {ri === 0 ? 'CHECK' : 'READY'}
                </text>
              </g>
            ))}
          </g>
        )}

        {/* ============ 9. DATA INFOGRAPHIC (PERCENTS / YEARS / TEMPS) ============ */}
        {archetype === 'data_infographic' && (() => {
          const bars = [
            { lb: years[0] || 'Base', v: Number((percents[0] || '40').replace(/[^\d.]/g, '')) || 42 },
            { lb: years[1] || 'Mid', v: Number((percents[1] || '64').replace(/[^\d.]/g, '')) || 64 },
            { lb: years[2] || 'Now', v: Number((percents[2] || '82').replace(/[^\d.]/g, '')) || 82 }
          ];
          return (
            <g>
              <text x="32" y="84" fill="#fff8e7" fontSize="15" fontWeight="900">
                {clipText(focusKeyword || palette.labelVi, 34)}
              </text>
              <text x="32" y="104" fill="#93c5fd" fontSize="11.5" fontWeight="700">
                {temps[0] ? `Nhiệt độ / Biến thiên: ${temps[0]}` : 'So sánh tỷ lệ & xu hướng dữ liệu trong đề'}
              </text>
              <g transform="translate(56, 128)">
                {bars.map((b, bi) => {
                  const bh = Math.max(18, Math.min(92, Math.round((Math.min(100, b.v) / 100) * 92)));
                  const bx = bi * 176;
                  return (
                    <g key={bi}>
                      <rect x={bx} y={96 - bh} width="96" height={bh} rx="6" fill={bi === 2 ? '#10b981' : bi === 1 ? '#38bdf8' : '#c99b3b'} opacity="0.92" />
                      <text x={bx + 48} y={90 - bh} textAnchor="middle" fill="#ffffff" fontSize="12" fontWeight="800" fontFamily="monospace">
                        {b.v}%
                      </text>
                      <text x={bx + 48} y="116" textAnchor="middle" fill="#cbd5e1" fontSize="11" fontWeight="700">
                        {b.lb}
                      </text>
                    </g>
                  );
                })}
                <line x1="-16" y1="96" x2="532" y2="96" stroke="#64748b" strokeWidth="1.5" />
              </g>
            </g>
          );
        })()}

        {/* ============ 10. ROUTE / TRAIL MAP ============ */}
        {archetype === 'route_map' && (
          <g>
            <rect x="28" y="64" width="584" height="196" rx="12" fill="#0d262b" stroke="#34d399" strokeWidth="1.8" />
            <path d="M84 218 Q186 92 318 168 T556 108" fill="none" stroke="#f5d38a" strokeWidth="4" strokeDasharray="10 7" />
            {[
              { x: 84, y: 218, lb: 'START / 出发' },
              { x: 318, y: 168, lb: codes[0] || 'CHECKPOINT' },
              { x: 556, y: 108, lb: 'DESTINATION' }
            ].map((p, i) => (
              <g key={i} transform={`translate(${p.x}, ${p.y})`}>
                <circle r="11" fill={i === 2 ? '#ef4444' : '#10b981'} stroke="#ffffff" strokeWidth="2.5" />
                <text y="28" textAnchor="middle" fill="#fff8e7" fontSize="10.5" fontWeight="800">{p.lb}</text>
              </g>
            ))}
            <DomainVectorEmblem domain={semanticDomain} cx={162} cy={120} accent={palette.accent} warm={palette.warm} scale={0.78} />
          </g>
        )}

        {/* ============ 11. CALENDAR CARD ============ */}
        {archetype === 'calendar_card' && (
          <g>
            <rect x="28" y="66" width="236" height="192" rx="12" fill="#fffdf8" stroke="#c99b3b" strokeWidth="2.5" />
            <rect x="28" y="66" width="236" height="36" rx="11" fill="#8b1e24" />
            <text x="146" y="89" textAnchor="middle" fill="#fff8e7" fontSize="13" fontWeight="900">CALENDAR · 日程</text>
            {Array.from({ length: 14 }).map((_, ci) => {
              const cx = 48 + (ci % 7) * 29;
              const cy = 122 + Math.floor(ci / 7) * 44;
              const active = ci === (questionNumber % 14);
              return (
                <g key={ci}>
                  <rect x={cx} y={cy} width="23" height="28" rx="4" fill={active ? '#8b1e24' : '#faf3e3'} stroke="#d4bc8b" />
                  <text x={cx + 11.5} y={cy + 18} textAnchor="middle" fill={active ? '#fff8e7' : '#3b2b1e'} fontSize="10.5" fontWeight="800">
                    {ci + 10}
                  </text>
                </g>
              );
            })}
            <text x="300" y="138" fill="#f5d38a" fontSize="13" fontWeight="800">MỐC THỜI GIAN TRỌNG TÂM</text>
            <text x="300" y="168" fill="#ffffff" fontSize="22" fontWeight="900">
              {clipText(palette.labelVi, 24)}
            </text>
            <text x="300" y="198" fill="#cbd5e1" fontSize="12.5" fontWeight="600">
              Đối chiếu kỹ ngày hẹn, thứ trong tuần và hạn chót!
            </text>
          </g>
        )}

        {/* ============ 12. GRAMMAR SYNTAX BLUEPRINT ============ */}
        {archetype === 'grammar_blueprint' && (
          <g>
            <text x="320" y="88" textAnchor="middle" fill="#f5d38a" fontSize="13.5" fontWeight="900">
              {lang === 'zh' ? 'SƠ ĐỒ CẤU TRÚC CÂU CHUẨN CTI HSK 3.0' : 'SYNTAX & GRAMMAR ARCHITECTURE'}
            </text>
            {(lang === 'zh'
              ? ['Chủ ngữ', 'Thời gian / Địa điểm', 'Phó từ / 把·被', 'Động từ + Tân ngữ']
              : ['Context / Trigger', 'Subject', 'Verb / Structure', 'Target Clause']
            ).map((slot, si) => {
              const bx = 26 + si * 151;
              return (
                <g key={slot} transform={`translate(${bx}, 118)`}>
                  {si < 3 && <path d="M136 40 L150 40" stroke="#f5d38a" strokeWidth="2.5" />}
                  <rect width="134" height="80" rx="10" fill="rgba(255,255,255,0.08)" stroke={si === variantIdx % 4 ? '#f5d38a' : palette.accent} strokeWidth="2" />
                  <text x="67" y="28" textAnchor="middle" fill="#f5d38a" fontSize="10" fontWeight="800" fontFamily="monospace">
                    SLOT {si + 1}
                  </text>
                  <text x="67" y="54" textAnchor="middle" fill="#ffffff" fontSize="11.5" fontWeight="800">
                    {slot}
                  </text>
                </g>
              );
            })}
            <text x="320" y="236" textAnchor="middle" fill="#cbd5e1" fontSize="12" fontWeight="600">
              {clipText(sectionName || palette.labelVi, 56)}
            </text>
          </g>
        )}

        {/* ============ 13. WRITING / TRANSLATION BLUEPRINT ============ */}
        {(archetype === 'writing_blueprint' || archetype === 'translation_bridge') && (
          <g>
            <text x="32" y="84" fill="#f5d38a" fontSize="14" fontWeight="900">
              {archetype === 'translation_bridge' ? '🌐 CẦU NỐI BIÊN DỊCH TRUNG ↔ VIỆT' : '✍ BẢN THIẾT KẾ BÀI VIẾT HỌC THUẬT'}
            </text>
            {[
              { title: archetype === 'translation_bridge' ? '1. Gốc (Source)' : '1. Mở bài (Intro)', sub: archetype === 'translation_bridge' ? 'Tách cụm ý chính' : 'Đặt vấn đề rõ' },
              { title: archetype === 'translation_bridge' ? '2. Chuyển nghĩa' : '2. Thân bài (Body)', sub: archetype === 'translation_bridge' ? 'Giữ sắc thái gốc' : 'Lý do + Ví dụ' },
              { title: archetype === 'translation_bridge' ? '3. Trau chuốt' : '3. Kết bài (End)', sub: archetype === 'translation_bridge' ? 'Tự nhiên tiếng Việt' : 'Chốt quan điểm' }
            ].map((st, si) => (
              <g key={st.title} transform={`translate(${32 + si * 198}, 106)`}>
                <rect width="180" height="84" rx="10" fill="rgba(255,255,255,0.08)" stroke={palette.accent} strokeWidth="1.8" />
                <text x="16" y="34" fill="#fff8e7" fontSize="12.5" fontWeight="900">{st.title}</text>
                <text x="16" y="58" fill="#cbd5e1" fontSize="11.5" fontWeight="600">{st.sub}</text>
              </g>
            ))}
            <rect x="32" y="210" width="576" height="44" rx="10" fill="rgba(0,0,0,0.4)" stroke="#c99b3b" strokeWidth="1.2" />
            <text x="50" y="237" fill="#f5d38a" fontSize="12" fontWeight="800">
              {wordCountTarget > 0 ? `Mục tiêu dung lượng: ≥ ${wordCountTarget} ${lang === 'zh' ? 'chữ Hán' : 'từ'}` : 'Giữ đủ ý & đúng ngữ pháp'}
              {requiredWords.length > 0 ? `  ·  Từ khóa: ${clipText(requiredWords.join(', '), 38)}` : ''}
            </text>
          </g>
        )}

        {/* ============ 14. SPEAKING CUE CARD ============ */}
        {archetype === 'speaking_cue_card' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={126} cy={156} accent={palette.accent} warm={palette.warm} scale={1.1} />
            <rect x="254" y="68" width="358" height="186" rx="12" fill="rgba(0,0,0,0.42)" stroke="#f5d38a" strokeWidth="2" />
            <text x="278" y="98" fill="#f5d38a" fontSize="12" fontWeight="900">🎙 SPEAKING CUE CARD · KHẨU NGỮ</text>
            <text x="278" y="130" fill="#ffffff" fontSize="16" fontWeight="900">
              {clipText(focusKeyword || palette.labelVi, 26)}
            </text>
            <g transform="translate(278, 152)">
              <rect width="144" height="58" rx="8" fill="#1e293b" stroke="#38bdf8" />
              <text x="72" y="24" textAnchor="middle" fill="#7dd3fc" fontSize="10" fontWeight="700">CHUẨN BỊ / PREP</text>
              <text x="72" y="46" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="900" fontFamily="monospace">{prepSec}s</text>
            </g>
            <g transform="translate(442, 152)">
              <rect width="144" height="58" rx="8" fill="#450a0a" stroke="#fb7185" />
              <text x="72" y="24" textAnchor="middle" fill="#fda4af" fontSize="10" fontWeight="700">TRẢ LỜI / SPEAK</text>
              <text x="72" y="46" textAnchor="middle" fill="#ffffff" fontSize="20" fontWeight="900" fontFamily="monospace">{speakSec}s</text>
            </g>
            <text x="278" y="236" fill="#a7f3d0" fontSize="11.5" fontWeight="700">Bố cục: Nêu ý chính → Lý do → Ví dụ cá nhân</text>
          </g>
        )}

        {/* ============ 15. MULTI-CHARACTER DIALOGUE SCENE ILLUSTRATION ============ */}
        {archetype === 'scene_illustration' && (
          <g>
            <DomainVectorEmblem domain={semanticDomain} cx={320} cy={146} accent={palette.accent} warm={palette.warm} scale={1.15} />
            <CharacterBust
              x={116}
              y={162}
              gender={speakers[0]?.gender || 'male'}
              role={speakers[0]?.label || (lang === 'zh' ? 'Nhân vật A' : 'Speaker A')}
              accent={palette.accent}
            />
            <CharacterBust
              x={524}
              y={162}
              gender={speakers[1]?.gender || 'female'}
              role={speakers[1]?.label || (lang === 'zh' ? 'Nhân vật B' : 'Speaker B')}
              accent={palette.warm}
              flip
            />
            {/* Speech wave connection lines */}
            <path d="M180 124 Q248 92 276 116" fill="none" stroke={palette.accent} strokeWidth="2" strokeDasharray="5 4" opacity="0.75" />
            <path d="M460 124 Q392 92 364 116" fill="none" stroke={palette.warm} strokeWidth="2" strokeDasharray="5 4" opacity="0.75" />
          </g>
        )}

        {/* ============ 16. UNIQUE SEMANTIC CONCEPT ART CARD (4 Distinct Layouts + Seeded Art = 0% Repeats!) ============ */}
        {archetype === 'vocab_concept_art' && (() => {
          const heroText = clipText(focusKeyword || palette.labelVi, 22);
          const heroSize = heroText.length > 14 ? 19 : 26;
          const layout = variantIdx % 4;
          const dotPositions = Array.from({ length: 6 }).map((_, di) => ({
            cx: Math.round(seededNum(seed, 50 + di) * 560 + 40),
            cy: Math.round(seededNum(seed, 70 + di) * 165 + 72),
            r: 2 + Math.round(seededNum(seed, 90 + di) * 3.5)
          }));
          return (
            <g>
              {/* Unique seeded constellation accent dots */}
              {dotPositions.map((d, i) => (
                <circle key={i} cx={d.cx} cy={d.cy} r={d.r} fill={i % 2 === 0 ? palette.accent : palette.warm} opacity="0.28" />
              ))}
              {layout === 0 && (
                <g>
                  <DomainVectorEmblem domain={semanticDomain} cx={138} cy={162} accent={palette.accent} warm={palette.warm} scale={1.22} />
                  <rect x="268" y="72" width="342" height="176" rx="14" fill="rgba(0,0,0,0.42)" stroke={palette.warm} strokeWidth="2" />
                  <text x="292" y="102" fill="#f5d38a" fontSize="11" fontWeight="800" fontFamily="monospace">
                    EXHIBIT #{String(questionNumber).padStart(3, '0')} · STYLE A{variantIdx + 1}
                  </text>
                  <text x="292" y="146" fill="#ffffff" fontSize={heroSize} fontWeight="900">{heroText}</text>
                  <line x1="292" y1="164" x2="584" y2="164" stroke={palette.accent} strokeWidth="1.5" opacity="0.6" />
                  <text x="292" y="190" fill="#e2e8f0" fontSize="12.5" fontWeight="700">Chủ đề: {palette.labelVi}</text>
                  <text x="292" y="216" fill="#7dd3fc" fontSize="11.5" fontWeight="700">Đọc kỹ ngữ cảnh câu trước khi chốt đáp án!</text>
                </g>
              )}
              {layout === 1 && (
                <g>
                  <circle cx="320" cy="140" r="68" fill="rgba(0,0,0,0.34)" stroke={palette.warm} strokeWidth="1.8" strokeDasharray="6 4" />
                  <DomainVectorEmblem domain={semanticDomain} cx={320} cy={138} accent={palette.accent} warm={palette.warm} scale={0.96} />
                  <rect x="116" y="206" width="408" height="52" rx="12" fill="rgba(0,0,0,0.52)" stroke={palette.accent} strokeWidth="1.6" />
                  <text x="320" y="229" textAnchor="middle" fill="#ffffff" fontSize={Math.min(20, heroSize)} fontWeight="900">{heroText}</text>
                  <text x="320" y="247" textAnchor="middle" fill="#f5d38a" fontSize="10.5" fontWeight="700">
                    #{String(questionNumber).padStart(3, '0')} · {palette.labelVi}
                  </text>
                </g>
              )}
              {layout === 2 && (
                <g>
                  <rect x="30" y="72" width="342" height="176" rx="14" fill="rgba(0,0,0,0.42)" stroke={palette.accent} strokeWidth="2" />
                  <text x="54" y="102" fill="#7dd3fc" fontSize="11" fontWeight="800" fontFamily="monospace">
                    MAGAZINE #{String(questionNumber).padStart(3, '0')} · STYLE C{variantIdx + 1}
                  </text>
                  <text x="54" y="146" fill="#ffffff" fontSize={heroSize} fontWeight="900">{heroText}</text>
                  <line x1="54" y1="164" x2="346" y2="164" stroke={palette.warm} strokeWidth="1.5" opacity="0.65" />
                  <text x="54" y="190" fill="#e2e8f0" fontSize="12.5" fontWeight="700">{palette.labelVi}</text>
                  <text x="54" y="216" fill="#fde68a" fontSize="11.5" fontWeight="700">Đối chiếu nghĩa gốc &amp; cặp từ gây nhiễu</text>
                  <DomainVectorEmblem domain={semanticDomain} cx={502} cy={162} accent={palette.accent} warm={palette.warm} scale={1.2} />
                </g>
              )}
              {layout === 3 && (
                <g>
                  <polygon points="0,52 252,52 204,288 0,288" fill="rgba(0,0,0,0.34)" />
                  <DomainVectorEmblem domain={semanticDomain} cx={112} cy={164} accent={palette.accent} warm={palette.warm} scale={1.12} />
                  <rect x="250" y="78" width="132" height="24" rx="12" fill={palette.accent} opacity="0.22" stroke={palette.accent} />
                  <text x="316" y="94" textAnchor="middle" fill="#e0f2fe" fontSize="10" fontWeight="800" fontFamily="monospace">
                    CARD #{String(questionNumber).padStart(3, '0')}
                  </text>
                  <text x="250" y="144" fill="#ffffff" fontSize={heroSize} fontWeight="900">{heroText}</text>
                  <rect x="250" y="166" width="352" height="72" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.16)" />
                  <text x="268" y="194" fill="#f5d38a" fontSize="12" fontWeight="800">Ngữ cảnh: {palette.labelVi}</text>
                  <text x="268" y="218" fill="#cbd5e1" fontSize="11.5" fontWeight="600">Kiểm tra từ loại, collocation &amp; sắc thái nghĩa</text>
                </g>
              )}
            </g>
          );
        })()}
      </svg>
    </div>
  );
});

export default ExamEditorialSvgScene;
