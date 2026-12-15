import React, { useState } from 'react';
import { ArrowLeft, BookOpen, X, Shield, Sparkles } from 'lucide-react';

/**
 * Unified AAA Studio Top HUD Bar with telemetry pills, mission objective strip,
 * and an expandable transparent Rules & Formulas panel.
 */
export function GameTopBar({
  badge = 'GAME MODE',
  badgeCls = 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
  title = '',
  subtitle = '',
  objective = '',
  accentGrad = 'from-indigo-950 via-slate-900 to-purple-950',
  stats = [], // [{ label, value, tone }]
  rules = [], // [{ title, detail }]
  shortcuts = [], // [{ key, label }]
  onClose,
  rightExtra = null
}) {
  const [showRules, setShowRules] = useState(false);

  return (
    <div className={`arena-panel arena-reticle rounded-3xl overflow-hidden bg-gradient-to-r ${accentGrad} text-white`}>
      <div className="arena-scanline-header px-4 py-3.5 sm:px-5 sm:py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-start sm:items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="arena-tactile-btn shrink-0 inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-white/15 text-xs font-black text-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
            <span>Đấu Trường</span>
          </button>

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`px-2 py-0.5 rounded-md border text-[10px] font-black tracking-wider uppercase ${badgeCls}`}>
                {badge}
              </span>
              {rules.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRules((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-amber-200 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{showRules ? 'Ẩn Luật & Công Thức' : 'Luật Chơi & Logic'}</span>
                </button>
              )}
            </div>
            <h2 className="text-base sm:text-xl font-black text-white truncate mt-0.5">{title}</h2>
            {subtitle && <p className="text-[11px] sm:text-xs text-slate-300 truncate">{subtitle}</p>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {stats.map((st, idx) => (
            <div
              key={`${st.label}_${idx}`}
              className={`px-3 py-1.5 rounded-xl border bg-slate-950/75 min-w-[76px] ${
                st.tone || 'border-white/15 text-white'
              }`}
            >
              <div className="text-[9.5px] font-bold uppercase tracking-wider text-slate-400 leading-none">
                {st.label}
              </div>
              <div className="text-xs sm:text-sm font-black mt-0.5 leading-tight">{st.value}</div>
            </div>
          ))}
          {rightExtra}
        </div>
      </div>

      {/* Mission Objective Strip */}
      {objective && (
        <div className="px-4 py-1.5 sm:px-5 bg-slate-950/75 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex items-center gap-1.5 text-cyan-200 font-bold">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>{objective}</span>
          </div>
          {shortcuts.length > 0 && (
            <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-400">
              {shortcuts.map((sc) => (
                <span key={sc.key} className="inline-flex items-center gap-1">
                  <kbd className="arena-kbd">{sc.key}</kbd>
                  <span>{sc.label}</span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Expandable Rules & Math Logic Drawer */}
      {showRules && rules.length > 0 && (
        <div className="arena-pop-once px-4 py-3 sm:px-5 bg-[#080614] border-t border-amber-400/30 space-y-2">
          <div className="flex items-center justify-between">
            <div className="text-xs font-black text-amber-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>CƠ CHẾ LOGIC, CÔNG THỨC TÍNH ĐIỂM & CHIẾN THUẬT</span>
            </div>
            <button type="button" onClick={() => setShowRules(false)} className="text-slate-400 hover:text-white cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {rules.map((r, i) => (
              <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-2.5">
                <div className="font-black text-cyan-200">{i + 1}. {r.title}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{r.detail}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Segmented RPG Health / Charge / Growth Bar (discrete crisp cells).
 */
export function SegmentedBar({
  value = 0,
  max = 4,
  activeCls = 'bg-gradient-to-r from-emerald-400 to-teal-400 border-emerald-200/70',
  emptyCls = 'bg-slate-950/90 border-white/10',
  heightCls = 'h-3',
  label = ''
}) {
  const safeMax = Math.max(1, Number(max) || 1);
  const safeVal = Math.max(0, Math.min(safeMax, Number(value) || 0));
  return (
    <div className="w-full space-y-1">
      {label && (
        <div className="flex items-center justify-between text-[10.5px] font-bold">
          <span className="text-slate-300">{label}</span>
          <span className="text-white font-black">{safeVal} / {safeMax}</span>
        </div>
      )}
      <div className="flex gap-1">
        {Array.from({ length: safeMax }, (_, i) => (
          <div
            key={i}
            className={`flex-1 ${heightCls} rounded-sm border transition-colors duration-200 ${
              i < safeVal ? activeCls : emptyCls
            }`}
          />
        ))}
      </div>
    </div>
  );
}

/**
 * Crisp SVG Radial Gauge Ring (for countdowns, pet stats, evolution progress).
 */
export function RadialGauge({
  value = 0,
  max = 100,
  size = 64,
  stroke = 6,
  color = '#22d3ee',
  trackColor = 'rgba(255,255,255,0.12)',
  centerText = '',
  subText = ''
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(1, max > 0 ? value / max : 0));
  const dashOffset = circ * (1 - pct);

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
        <svg width={size} height={size} className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={trackColor} strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOffset}
            style={{ transition: 'stroke-dashoffset 280ms ease' }}
          />
        </svg>
        <span className="absolute text-xs font-black text-white leading-none">{centerText}</span>
      </div>
      {subText && <span className="text-[10px] font-bold text-slate-300 text-center leading-tight">{subText}</span>}
    </div>
  );
}

/**
 * True Rotating Navigation Compass SVG computed via atan2(dr, dc).
 */
export function CompassDialSvg({ from, to, size = 124 }) {
  const dr = (to?.r ?? 0) - (from?.r ?? 0);
  const dc = (to?.c ?? 0) - (from?.c ?? 0);
  // 0 deg = North (up, dr = -1), 90 deg = East (right, dc = +1)
  const angleDeg = dr === 0 && dc === 0 ? 0 : Math.round(((Math.atan2(dc, -dr) * 180) / Math.PI + 360) % 360);
  const dist = Math.abs(dr) + Math.abs(dc);
  const c = size / 2;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-lg">
        <defs>
          <radialGradient id="compassBg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#070512" />
          </radialGradient>
        </defs>
        <circle cx={c} cy={c} r={c - 4} fill="url(#compassBg)" stroke="rgba(34,211,238,0.55)" strokeWidth="2" />
        <circle cx={c} cy={c} r={c - 14} fill="none" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 4" />
        <text x={c} y={16} textAnchor="middle" fontSize="10" fontWeight="900" fill="#fbbf24">N</text>
        <text x={c} y={size - 8} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">S</text>
        <text x={11} y={c + 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">W</text>
        <text x={size - 11} y={c + 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">E</text>
        <g transform={`rotate(${angleDeg} ${c} ${c})`} style={{ transition: 'transform 220ms ease-out' }}>
          <polygon points={`${c},${c - 36} ${c - 7},${c + 2} ${c},${c - 6} ${c + 7},${c + 2}`} fill="#f43f5e" />
          <polygon points={`${c},${c + 32} ${c - 5},${c + 2} ${c},${c + 8} ${c + 5},${c + 2}`} fill="#38bdf8" />
        </g>
        <circle cx={c} cy={c} r="5" fill="#f8fafc" stroke="#0f172a" strokeWidth="2" />
      </svg>
      <div className="text-center">
        <div className="text-xs font-black text-cyan-200">{angleDeg}° • Cách đích {dist} ô</div>
        <div className="text-[10px] text-slate-400">
          Vị trí: {String.fromCharCode(65 + (from?.c || 0))}{(from?.r || 0) + 1} → {String.fromCharCode(65 + (to?.c || 0))}{(to?.r || 0) + 1}
        </div>
      </div>
    </div>
  );
}

/**
 * True Pentagon Radar (Spider) SVG Chart for 5 Super Brain IQ Dimensions.
 */
export function RadarPentagonSvg({
  axes = [], // [{ label, value (0..100) }]
  size = 270
}) {
  const cx = size / 2;
  const cy = size / 2 + 4;
  const maxR = size * 0.34;
  const count = Math.max(3, axes.length);

  const pointAt = (index, ratio) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / count;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    };
  };

  const ringPolys = [0.33, 0.66, 1].map((r) =>
    axes.map((_, i) => {
      const p = pointAt(i, r);
      return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
    }).join(' ')
  );

  const dataPoly = axes.map((a, i) => {
    const p = pointAt(i, Math.max(0.12, Math.min(1, (Number(a.value) || 0) / 100)));
    return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
  }).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="mx-auto">
      <defs>
        <linearGradient id="radarFill" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(244, 114, 182, 0.55)" />
          <stop offset="100%" stopColor="rgba(34, 211, 238, 0.55)" />
        </linearGradient>
      </defs>
      {ringPolys.map((pts, i) => (
        <polygon key={i} points={pts} fill={i === 2 ? 'rgba(15,23,42,0.75)' : 'none'} stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
      ))}
      {axes.map((_, i) => {
        const p = pointAt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(148,163,184,0.25)" strokeWidth="1" />;
      })}
      <polygon points={dataPoly} fill="url(#radarFill)" stroke="#22d3ee" strokeWidth="2.5" strokeLinejoin="round" />
      {axes.map((a, i) => {
        const p = pointAt(i, Math.max(0.12, Math.min(1, (Number(a.value) || 0) / 100)));
        const lp = pointAt(i, 1.28);
        return (
          <g key={a.label}>
            <circle cx={p.x} cy={p.y} r="4" fill="#fbbf24" stroke="#0f172a" strokeWidth="1.5" />
            <text x={lp.x} y={lp.y - 2} textAnchor="middle" fontSize="10" fontWeight="900" fill="#e2e8f0">
              {a.label}
            </text>
            <text x={lp.x} y={lp.y + 10} textAnchor="middle" fontSize="10" fontWeight="900" fill="#38bdf8">
              {Math.round(a.value || 0)}%
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Custom Vector Artwork Banner Headers for the 6 Esports Game Cards (zero external image latency).
 */
export function GameBannerArt({ gameId }) {
  const artMap = {
    tower: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gTower" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#312e81" />
            <stop offset="60%" stopColor="#701a75" />
            <stop offset="100%" stopColor="#881337" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gTower)" />
        <circle cx="255" cy="40" r="34" fill="rgba(251,191,36,0.18)" />
        <circle cx="255" cy="40" r="22" fill="rgba(251,191,36,0.28)" />
        <polygon points="222,96 234,28 242,28 242,18 250,18 250,28 260,28 260,18 268,18 268,28 276,28 288,96" fill="#0f172a" opacity="0.88" />
        <rect x="249" y="42" width="12" height="16" rx="6" fill="#fbbf24" />
        <rect x="249" y="68" width="12" height="12" rx="2" fill="#22d3ee" />
        <path d="M0,78 L60,54 L120,70 L185,44 L230,96 L0,96 Z" fill="rgba(15,23,42,0.55)" />
      </svg>
    ),
    maze: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gMaze" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#083344" />
            <stop offset="100%" stopColor="#064e3b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gMaze)" />
        <g stroke="#22d3ee" strokeWidth="4" strokeLinecap="round" opacity="0.55" fill="none">
          <path d="M180,14 H300 V82 H200 V34 H276 V62 H224" />
          <path d="M240,14 V34 M276,34 H300 M200,58 H180" />
        </g>
        <circle cx="224" cy="62" r="6" fill="#f472b6" />
        <circle cx="290" cy="24" r="6" fill="#34d399" />
      </svg>
    ),
    treasure: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gTreas" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="60%" stopColor="#7c2d12" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gTreas)" />
        <circle cx="252" cy="52" r="38" fill="none" stroke="rgba(251,191,36,0.35)" strokeDasharray="4 4" />
        <circle cx="252" cy="52" r="22" fill="none" stroke="rgba(34,211,238,0.45)" />
        <line x1="210" y1="52" x2="294" y2="52" stroke="rgba(251,191,36,0.3)" />
        <line x1="252" y1="10" x2="252" y2="94" stroke="rgba(251,191,36,0.3)" />
        <path d="M244,44 L260,60 M260,44 L244,60" stroke="#fbbf24" strokeWidth="5" strokeLinecap="round" />
      </svg>
    ),
    pet: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gPet" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#831843" />
            <stop offset="60%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gPet)" />
        <ellipse cx="252" cy="78" rx="48" ry="12" fill="rgba(244,114,182,0.32)" />
        <circle cx="252" cy="48" r="28" fill="rgba(255,255,255,0.14)" stroke="rgba(251,191,36,0.5)" strokeWidth="2" />
        <circle cx="204" cy="24" r="3" fill="#fde68a" />
        <circle cx="294" cy="28" r="4" fill="#67e8f9" />
        <circle cx="284" cy="68" r="2.5" fill="#f9a8d4" />
      </svg>
    ),
    garden: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gGard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gGard)" />
        <path d="M0,74 Q160,52 320,76 L320,96 L0,96 Z" fill="#14532d" />
        <path d="M210,72 Q252,18 294,72" fill="none" stroke="rgba(251,191,36,0.45)" strokeWidth="4" />
        <path d="M220,72 Q252,30 284,72" fill="none" stroke="rgba(52,211,153,0.55)" strokeWidth="4" />
        <circle cx="252" cy="52" r="14" fill="#fbbf24" opacity="0.85" />
      </svg>
    ),
    brain_sprint: (
      <svg viewBox="0 0 320 96" className="w-full h-full">
        <defs>
          <linearGradient id="gBrain" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#4c1d95" />
            <stop offset="50%" stopColor="#86198f" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill="url(#gBrain)" />
        <polygon points="252,12 288,38 274,80 230,80 216,38" fill="rgba(34,211,238,0.22)" stroke="#38bdf8" strokeWidth="2" />
        <polygon points="252,28 272,42 264,66 240,66 232,42" fill="rgba(244,114,182,0.35)" stroke="#f472b6" strokeWidth="1.5" />
      </svg>
    )
  };
  return artMap[gameId] || artMap.tower;
}
