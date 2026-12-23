import React, { useId } from 'react';

/**
 * Ornate auspicious cloud-vein corner scroll medallion (Tường Vân Cát Tường).
 * Multi-layered vector curves, gold rim filigree, pastel silk inner veins & pearl starlight.
 */
function AuspiciousCloudCorner({ className = '', style = {} }) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const silkId = `dinoCloudSilk_${uid}`;
  const rimId = `dinoCloudRim_${uid}`;
  return (
    <svg viewBox="0 0 144 100" fill="none" aria-hidden="true" className={className} style={style}>
      <defs>
        <linearGradient id={silkId} x1="0" y1="0" x2="144" y2="100" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fef9c3" stopOpacity="0.96" />
          <stop offset="48%" stopColor="#6ee7b7" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#7dd3fc" stopOpacity="0.92" />
        </linearGradient>
        <linearGradient id={rimId} x1="0" y1="0" x2="136" y2="82" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fde047" />
          <stop offset="52%" stopColor="#34d399" />
          <stop offset="100%" stopColor="#f472b6" />
        </linearGradient>
      </defs>

      {/* Outer silk auspicious cloud body */}
      <path
        d="M6 38 C14 11, 44 5, 60 20 C74 7, 100 11, 110 27 C124 23, 136 31, 134 44 C132 54, 120 58, 108 54 C98 60, 80 60, 68 52 C56 60, 36 64, 20 56 C8 52, 4 46, 6 38 Z"
        fill={`url(#${silkId})`}
        fillOpacity="0.58"
        stroke={`url(#${rimId})`}
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Inner swirling Ruyi scroll vein #1 */}
      <path
        d="M16 40 C24 22, 44 20, 54 32 C58 37, 54 44, 47 43 C42 42, 41 36, 46 34"
        stroke="#fef9c3"
        strokeWidth="2.3"
        strokeLinecap="round"
      />

      {/* Inner swirling Ruyi scroll vein #2 */}
      <path
        d="M60 31 C70 18, 90 20, 98 33 C102 39, 96 46, 89 44 C84 43, 84 36, 90 35"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
      />

      {/* Secondary lower cloud scroll */}
      <path
        d="M18 60 C26 50, 42 50, 48 58 C50 63, 44 67, 38 64"
        stroke="#6ee7b7"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* Outer sweeping pearl cloud tails */}
      <path d="M8 72 Q36 56, 68 68 T128 56" stroke="#7dd3fc" strokeWidth="2.2" strokeLinecap="round" />
      <path
        d="M12 82 Q44 66, 78 76 T118 70"
        stroke="#f9a8d4"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeDasharray="6 4"
      />

      {/* Delicate 4-point celestial diamond stars & pearls */}
      <path d="M120 12 L122.5 18 L128.5 20.5 L122.5 23 L120 29 L117.5 23 L111.5 20.5 L117.5 18 Z" fill="#fef08a" />
      <path d="M76 6 L77.8 10.2 L82 12 L77.8 13.8 L76 18 L74.2 13.8 L70 12 L74.2 10.2 Z" fill="#ffffff" />
      <circle cx="98" cy="11" r="2.4" fill="#f9a8d4" />
      <circle cx="30" cy="12" r="2.2" fill="#7dd3fc" />
      <circle cx="128" cy="31" r="2" fill="#6ee7b7" />
      <circle cx="15" cy="88" r="2.5" fill="#fde047" />
    </svg>
  );
}

/**
 * Wide flowing horizontal cloud-vein silk ribbon for top/bottom celebration borders.
 */
function CloudVeinRibbon({ className = '', flip = false }) {
  return (
    <svg
      viewBox="0 0 640 44"
      fill="none"
      preserveAspectRatio="none"
      aria-hidden="true"
      className={className}
      style={flip ? { transform: 'scaleY(-1)' } : undefined}
    >
      <path
        d="M0 15 Q56 2, 112 17 T224 13 T336 19 T448 11 T560 17 T640 13"
        stroke="#fde047"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M0 23 Q64 8, 128 23 T256 21 T384 25 T512 17 T640 23"
        stroke="#6ee7b7"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeDasharray="10 5"
      />
      <path
        d="M0 31 Q48 19, 100 31 T208 27 T320 33 T432 25 T544 33 T640 27"
        stroke="#7dd3fc"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      {[72, 198, 320, 442, 568].map((cx, idx) => (
        <g key={cx}>
          <path
            d={`M${cx - 28} 19 C${cx - 18} 5, ${cx - 2} 5, ${cx + 4} 15 C${cx + 12} 8, ${cx + 26} 10, ${cx + 28} 19`}
            fill={idx % 2 === 0 ? 'rgba(254, 240, 138, 0.36)' : 'rgba(110, 231, 183, 0.34)'}
            stroke={idx % 2 === 0 ? '#fef08a' : '#f9a8d4'}
            strokeWidth="1.9"
            strokeLinecap="round"
          />
          <circle cx={cx} cy={9} r="2.4" fill="#ffffff" />
        </g>
      ))}
    </svg>
  );
}

/**
 * Flashing siren beacon emblem for Wrong Answer Alarm state.
 */
function AlarmBeaconIcon({ className = '' }) {
  return (
    <svg viewBox="0 0 44 44" fill="none" aria-hidden="true" className={className}>
      <circle cx="22" cy="22" r="20" fill="#7f1d1d" stroke="#facc15" strokeWidth="2.8" />
      <path
        d="M22 8.5 L35.5 32.5 H8.5 Z"
        fill="#ef4444"
        stroke="#fef08a"
        strokeWidth="2.3"
        strokeLinejoin="round"
      />
      <rect x="20.4" y="16.2" width="3.2" height="8.8" rx="1.6" fill="#ffffff" />
      <circle cx="22" cy="28.6" r="2" fill="#fef08a" />
    </svg>
  );
}

function TwinkleStar({ className = '', style = {}, color = '#fef08a', size = 20 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      aria-hidden="true"
      className={className}
      style={style}
    >
      <path
        d="M12 1 L14.8 9.2 L23 12 L14.8 14.8 L12 23 L9.2 14.8 L1 12 L9.2 9.2 Z"
        fill={color}
        stroke="#ffffff"
        strokeWidth="0.9"
      />
    </svg>
  );
}

/**
 * Universal ultra-detailed overlay mounted ONLY during active answer feedback bursts:
 * - kind === 'correct': Blinking multi-color celestial border + 4 ornate cloud-vein corners straddling frame + silk ribbons + sparkles
 * - kind === 'wrong': Alarm strobe border + hazard caution rails + 4 flashing corner siren beacons + red vignette
 */
export default function DinoAnswerFeedbackOverlay({ fx, compact = false, fullscreen = false }) {
  if (!fx) return null;

  const isCorrect = fx.kind === 'correct';
  const cornerW = compact ? 'w-20 sm:w-28' : 'w-24 sm:w-32';
  const cornerH = compact ? 'h-14 sm:h-20' : 'h-16 sm:h-24';
  const cornerPosTL = fullscreen ? 'top-0 left-0' : '-top-5 -left-5';
  const cornerPosTR = fullscreen ? 'top-0 right-0' : '-top-5 -right-5';
  const cornerPosBL = fullscreen ? 'bottom-0 left-0' : '-bottom-5 -left-5';
  const cornerPosBR = fullscreen ? 'bottom-0 right-0' : '-bottom-5 -right-5';
  const beaconPosTL = fullscreen ? 'top-1 left-1' : '-top-3.5 -left-3.5';
  const beaconPosTR = fullscreen ? 'top-1 right-1' : '-top-3.5 -right-3.5';
  const beaconPosBL = fullscreen ? 'bottom-1 left-1' : '-bottom-3.5 -left-3.5';
  const beaconPosBR = fullscreen ? 'bottom-1 right-1' : '-bottom-3.5 -right-3.5';
  const pillTop = fullscreen ? 'top-2' : '-top-4';

  if (isCorrect) {
    return (
      <div
        key={`ok_${fx.id}`}
        data-dino-answer-fx="correct"
        className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
        aria-live="polite"
      >
        {/* Clipped inner border & silk cloud-vein ribbons layer */}
        <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
          <div className="dino-correct-frame absolute inset-0 rounded-[inherit]" />
          <div className="dino-correct-inner-filigree absolute rounded-[inherit]" />
          <div className="dino-correct-sub-rim absolute rounded-[inherit]" />

          <div className="dino-chase-beam absolute top-0 left-[14%] right-[14%] h-[4px] rounded-full bg-gradient-to-r from-transparent via-amber-200 to-transparent" />
          <div className="dino-chase-beam absolute bottom-0 left-[14%] right-[14%] h-[4px] rounded-full bg-gradient-to-r from-transparent via-emerald-300 to-transparent" />

          <div className="dino-cloud-ribbon-top absolute top-0 inset-x-10 h-6 sm:h-7">
            <CloudVeinRibbon className="w-full h-full" />
          </div>
          <div className="dino-cloud-ribbon-bottom absolute bottom-0 inset-x-10 h-6 sm:h-7">
            <CloudVeinRibbon className="w-full h-full" flip />
          </div>
        </div>

        {/* 4 Ornate Auspicious Cloud Corner Medallions straddling border (never block text!) */}
        <AuspiciousCloudCorner className={`dino-cloud-corner absolute ${cornerPosTL} ${cornerW} ${cornerH}`} />
        <AuspiciousCloudCorner
          className={`dino-cloud-corner dino-cloud-corner-d1 absolute ${cornerPosTR} ${cornerW} ${cornerH}`}
          style={{ transformOrigin: 'center', scale: '-1 1' }}
        />
        <AuspiciousCloudCorner
          className={`dino-cloud-corner dino-cloud-corner-d2 absolute ${cornerPosBL} ${cornerW} ${cornerH}`}
          style={{ transformOrigin: 'center', scale: '1 -1' }}
        />
        <AuspiciousCloudCorner
          className={`dino-cloud-corner dino-cloud-corner-d3 absolute ${cornerPosBR} ${cornerW} ${cornerH}`}
          style={{ transformOrigin: 'center', scale: '-1 -1' }}
        />

        {/* Staggered Twinkling Celestial Star Diamonds */}
        <TwinkleStar className="dino-star-twinkle absolute -top-2.5 left-[24%]" color="#fde047" size={compact ? 18 : 22} />
        <TwinkleStar className="dino-star-twinkle absolute -top-2 right-[24%]" color="#6ee7b7" size={compact ? 16 : 20} style={{ animationDelay: '0.18s' }} />
        <TwinkleStar className="dino-star-twinkle absolute -bottom-2.5 left-[26%]" color="#7dd3fc" size={compact ? 16 : 20} style={{ animationDelay: '0.28s' }} />
        <TwinkleStar className="dino-star-twinkle absolute -bottom-2.5 right-[26%]" color="#f9a8d4" size={compact ? 18 : 22} style={{ animationDelay: '0.36s' }} />

        {/* Celebratory Banner Badge perched cleanly on top border (zero text/edge overflow on 320px+) */}
        <div
          className={`dino-fx-banner-pop absolute ${pillTop} left-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap px-3 sm:px-3.5 py-1 rounded-full bg-[#064e3b] border-2 border-[#fde047] text-[#fef9c3] font-black text-[10px] sm:text-xs shadow-2xl flex items-center gap-1.5`}
        >
          <span className="shrink-0">✨</span>
          <span className="truncate">{fx.label || 'CHÍNH XÁC • VÂN MÂY CÁT TƯỜNG!'}</span>
          <span className="shrink-0">☁️</span>
        </div>
      </div>
    );
  }

  return (
    <div
      key={`err_${fx.id}`}
      data-dino-answer-fx="wrong"
      className="pointer-events-none absolute inset-0 z-30 rounded-[inherit]"
      aria-live="assertive"
    >
      {/* Clipped crimson vignette, strobe border & diagonal hazard caution rails */}
      <div className="absolute inset-0 overflow-hidden rounded-[inherit]">
        <div className="dino-alarm-vignette absolute inset-0 rounded-[inherit]" />
        <div className="dino-wrong-alarm-frame absolute inset-0 rounded-[inherit]" />
        <div className="dino-hazard-rail absolute top-0 inset-x-0 overflow-hidden">
          <div className="dino-hazard-strip-inner dino-hazard-rail" />
        </div>
        <div className="dino-hazard-rail absolute bottom-0 inset-x-0 overflow-hidden">
          <div className="dino-hazard-strip-inner dino-hazard-rail" />
        </div>
      </div>

      {/* 4 Opposing-Phase Flashing Corner Siren Beacons straddling outer frame corners */}
      <AlarmBeaconIcon className={`dino-beacon-a absolute ${beaconPosTL} ${compact ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'}`} />
      <AlarmBeaconIcon className={`dino-beacon-b absolute ${beaconPosTR} ${compact ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'}`} />
      <AlarmBeaconIcon className={`dino-beacon-b absolute ${beaconPosBL} ${compact ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'}`} />
      <AlarmBeaconIcon className={`dino-beacon-a absolute ${beaconPosBR} ${compact ? 'w-8 h-8' : 'w-9 h-9 sm:w-10 sm:h-10'}`} />

      {/* High-contrast Alarm Warning Pill perched cleanly on top border (zero overflow on 320px+) */}
      <div
        className={`dino-fx-banner-pop absolute ${pillTop} left-1/2 max-w-[calc(100%-24px)] truncate whitespace-nowrap px-3 sm:px-3.5 py-1 rounded-full bg-[#7f1d1d] border-2 border-[#facc15] text-[#fef08a] font-black text-[10px] sm:text-xs shadow-2xl flex items-center gap-1.5`}
      >
        <span className="shrink-0">🚨</span>
        <span className="truncate">{fx.label || 'BÁO ĐỘNG • TRẢ LỜI SAI!'}</span>
        <span className="shrink-0">⚠️</span>
      </div>
    </div>
  );
}
