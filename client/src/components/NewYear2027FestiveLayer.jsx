import { memo, useState, useEffect } from 'react';
import { Sparkles, Gift, CheckCircle2, Clock } from 'lucide-react';
import {
  isNewYearThemeEnabled,
  setNewYearThemeEnabled,
  applyNewYearThemeToDocument,
  subscribeNewYearTheme,
  getNewYearCountdownSnapshot,
  getTodayLuckyEnvelopeState,
  claimTodayLuckyEnvelope
} from '../services/newYearThemeEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';

const PETAL_SLOTS = [
  { left: '6%', delay: '0s', dur: '11s', kind: 'mai' },
  { left: '16%', delay: '-3.2s', dur: '13s', kind: 'dao' },
  { left: '28%', delay: '-6.4s', dur: '12s', kind: 'gold' },
  { left: '42%', delay: '-1.8s', dur: '14s', kind: 'mai' },
  { left: '56%', delay: '-5.1s', dur: '11.5s', kind: 'dao' },
  { left: '70%', delay: '-2.5s', dur: '13.5s', kind: 'gold' },
  { left: '84%', delay: '-7.2s', dur: '12.5s', kind: 'mai' },
  { left: '93%', delay: '-4.3s', dur: '10.8s', kind: 'dao' }
];

function RoyalLanternSvg({ label = '福', className = '' }) {
  return (
    <svg
      viewBox="0 0 84 128"
      width="68"
      height="104"
      fill="none"
      className={`ny-lantern-svg ${className}`}
      aria-hidden="true"
    >
      {/* Hanging golden cord */}
      <line x1="42" y1="0" x2="42" y2="20" stroke="#fde047" strokeWidth="2.4" />
      <circle cx="42" cy="14" r="3.5" fill="#fbbf24" stroke="#991b1b" strokeWidth="1" />
      {/* Top golden cap */}
      <rect x="27" y="19" width="30" height="8" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
      {/* Carved Crimson Silk Lantern Body */}
      <ellipse cx="42" cy="54" rx="28" ry="29" fill="#dc2626" stroke="#fde047" strokeWidth="2" />
      <ellipse cx="42" cy="54" rx="19" ry="28" fill="none" stroke="#f59e0b" strokeWidth="1.1" opacity="0.82" />
      <ellipse cx="42" cy="54" rx="10" ry="28" fill="none" stroke="#fef08a" strokeWidth="0.9" opacity="0.58" />
      {/* Glowing golden diamond plaque */}
      <polygon points="42,35 58,54 42,73 26,54" fill="#fef3c7" stroke="#f59e0b" strokeWidth="1.6" />
      <text
        x="42"
        y="59"
        textAnchor="middle"
        fill="#b91c1c"
        fontSize={label.length > 2 ? '11.5' : '18'}
        fontWeight="900"
        fontFamily="serif"
      >
        {label}
      </text>
      {/* Bottom golden cap & swaying tassel */}
      <rect x="29" y="81" width="26" height="7" rx="3" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.2" />
      <circle cx="42" cy="93" r="4" fill="#fde047" stroke="#b91c1c" strokeWidth="1" />
      <line x1="42" y1="97" x2="42" y2="124" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="37" y1="98" x2="35" y2="120" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
      <line x1="47" y1="98" x2="49" y2="120" stroke="#fbbf24" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function BlossomCornerBranch({ side = 'left' }) {
  const isLeft = side === 'left';
  const petalFill = isLeft ? '#facc15' : '#f472b6';
  const petalCore = isLeft ? '#dc2626' : '#fde047';

  return (
    <svg
      viewBox="0 0 220 130"
      width="200"
      height="118"
      fill="none"
      className={`ny-blossom-branch ${isLeft ? 'ny-branch-left' : 'ny-branch-right'}`}
      aria-hidden="true"
    >
      <path
        d={isLeft ? 'M-8 14 C46 18, 86 40, 146 32 C176 28, 198 18, 212 10' : 'M228 14 C174 18, 134 40, 74 32 C44 28, 22 18, 8 10'}
        stroke="#78350f"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <path
        d={isLeft ? 'M66 28 C82 54, 112 68, 138 72' : 'M154 28 C138 54, 108 68, 82 72'}
        stroke="#92400e"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {[
        { x: isLeft ? 44 : 176, y: 26, r: 9 },
        { x: isLeft ? 98 : 122, y: 38, r: 10.5 },
        { x: isLeft ? 156 : 64, y: 28, r: 8.5 },
        { x: isLeft ? 124 : 96, y: 68, r: 9.5 },
        { x: isLeft ? 192 : 28, y: 17, r: 7 }
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.x} ${f.y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * (f.r * 0.55)}
              cy={Math.sin((deg * Math.PI) / 180) * (f.r * 0.55)}
              r={f.r * 0.45}
              fill={petalFill}
              stroke="#fffbeb"
              strokeWidth="0.7"
            />
          ))}
          <circle cx="0" cy="0" r={f.r * 0.25} fill={petalCore} />
        </g>
      ))}
    </svg>
  );
}

/**
 * NewYear2027FestiveOverlay — Lightweight GPU-only Festive Frame Mounted System-Wide
 * Auto-hides when Exam DND is active or festive mode is toggled off; zero canvas, zero lag!
 */
export const NewYear2027FestiveOverlay = memo(function NewYear2027FestiveOverlay() {
  const [enabled, setEnabled] = useState(() => applyNewYearThemeToDocument(isNewYearThemeEnabled()));

  useEffect(() => {
    applyNewYearThemeToDocument(isNewYearThemeEnabled());
    return subscribeNewYearTheme((next) => {
      applyNewYearThemeToDocument(next);
      setEnabled(next);
    });
  }, []);

  if (!enabled) return null;

  return (
    <div
      data-new-year-2027-overlay="true"
      className="ny-2027-festive-overlay pointer-events-none fixed inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Golden Apricot (Mai) & Pink Peach (Đào) Blossom Branches */}
      <BlossomCornerBranch side="left" />
      <BlossomCornerBranch side="right" />

      {/* Dual Swaying Imperial Red-Gold Lanterns */}
      <div className="ny-lantern-anchor ny-lantern-left">
        <RoyalLanternSvg label="福" />
      </div>
      <div className="ny-lantern-anchor ny-lantern-right">
        <RoyalLanternSvg label="2027" />
      </div>

      {/* Subtle Corner Golden Firework Bursts (Vector SVG, 0 Canvas) */}
      <svg className="ny-firework-burst ny-fw-left" viewBox="0 0 100 100" width="92" height="92" fill="none">
        {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
          <line
            key={a}
            x1="50"
            y1="50"
            x2={50 + Math.cos((a * Math.PI) / 180) * 40}
            y2={50 + Math.sin((a * Math.PI) / 180) * 40}
            stroke={a % 60 === 0 ? '#fde047' : '#fb7185'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="6 10"
          />
        ))}
        <circle cx="50" cy="50" r="5" fill="#fef08a" />
      </svg>

      <svg className="ny-firework-burst ny-fw-right" viewBox="0 0 100 100" width="84" height="84" fill="none">
        {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((a) => (
          <line
            key={a}
            x1="50"
            y1="50"
            x2={50 + Math.cos((a * Math.PI) / 180) * 38}
            y2={50 + Math.sin((a * Math.PI) / 180) * 38}
            stroke={a % 30 === 15 ? '#facc15' : '#f472b6'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeDasharray="5 9"
          />
        ))}
        <circle cx="50" cy="50" r="4.5" fill="#fde047" />
      </svg>

      {/* GPU-Only Drifting Blossom Petals & Gold Sparkles (8 lightweight nodes, 4 on mobile) */}
      {PETAL_SLOTS.map((p, idx) => (
        <span
          key={idx}
          className={`ny-petal ny-petal-${p.kind} ${idx >= 4 ? 'hidden sm:block' : ''}`}
          style={{
            left: p.left,
            animationDelay: p.delay,
            animationDuration: p.dur
          }}
        />
      ))}
    </div>
  );
});

/**
 * NewYear2027AuthBanner — Royal Countdown Ribbon for Login Gate & Landing Hero
 */
export function NewYear2027AuthBanner() {
  const [enabled, setEnabled] = useState(() => isNewYearThemeEnabled());
  const [cd, setCd] = useState(() => getNewYearCountdownSnapshot());

  useEffect(() => {
    const unsub = subscribeNewYearTheme(setEnabled);
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCd(getNewYearCountdownSnapshot());
    }, 1000);
    return () => {
      unsub();
      clearInterval(id);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      data-new-year-2027-banner="true"
      className="w-full px-3 py-2 rounded-2xl border border-amber-300/60 bg-gradient-to-r from-[#5a0b1d]/95 via-[#7c1226]/95 to-[#4c0b24]/95 text-amber-100 flex flex-wrap items-center justify-between gap-2 shadow-lg"
    >
      <div className="flex items-center gap-1.5 text-[11px] font-black">
        <span>🧧</span>
        <span className="text-amber-200">CHÀO XUÂN 2027</span>
        <span className="hidden sm:inline text-amber-100/80">• Khai Bút Song Ngữ</span>
      </div>
      <div className="flex items-center gap-1 font-mono text-[10.5px] font-black text-amber-200">
        <Clock className="w-3 h-3 text-amber-300" />
        {cd.isCelebrating ? (
          <span>🎆 Chúc Mừng Năm Mới 2027!</span>
        ) : (
          <span>
            {cd.days}n {String(cd.hours).padStart(2, '0')}:{String(cd.minutes).padStart(2, '0')}:{String(cd.seconds).padStart(2, '0')}
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * NewYear2027GreetingCard — Interactive Home & Mobile Festive Card
 * Live Countdown + 1-Tap Daily Lucky Red Envelope ("Hái Lộc Lì Xì Tri Thức 2027") + Toggle
 */
export function NewYear2027GreetingCard({ compact = false, addToast }) {
  const [enabled, setEnabled] = useState(() => isNewYearThemeEnabled());
  const [cd, setCd] = useState(() => getNewYearCountdownSnapshot());
  const [lixi, setLixi] = useState(() => getTodayLuckyEnvelopeState());

  useEffect(() => {
    const unsub = subscribeNewYearTheme(setEnabled);
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCd(getNewYearCountdownSnapshot());
    }, 1000);
    return () => {
      unsub();
      clearInterval(id);
    };
  }, []);

  if (!enabled) return null;

  const handleOpenLuckyEnvelope = (ev) => {
    const res = claimTodayLuckyEnvelope();
    setLixi({ claimed: true, wish: res.wish });
    if (!res.alreadyClaimed) {
      try {
        awardLearningStars(res.wish.stars || 88, 'Lì Xì Đầu Xuân 2027');
      } catch {}
      try {
        trigger3DSparkleBurst(ev?.clientX, ev?.clientY);
      } catch {}
      addToast?.(
        `🧧 Hái lộc Năm Mới 2027 thành công! Nhận +${res.wish.stars} ⭐ — ${res.wish.vi}`,
        'success'
      );
    } else {
      addToast?.(`🧧 Lời chúc Năm Mới 2027 hôm nay: ${res.wish.vi}`, 'info');
    }
  };

  return (
    <section
      data-new-year-2027-card="true"
      className={`rounded-2xl border-2 border-amber-300/65 bg-gradient-to-r from-[#4b0918] via-[#6b0f22] to-[#3f0921] text-white ${compact ? 'p-3' : 'p-3.5 sm:p-4'} space-y-2.5 shadow-[0_8px_28px_rgba(185,28,28,0.32)]`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-300 to-rose-500 text-slate-950 font-black text-lg flex items-center justify-center shrink-0 shadow">
            🧧
          </span>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">{cd.milestoneLabel}</span>
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate">
              🎆 Chủ Đề Năm Mới 2027 · Xuân Đinh Mùi Thịnh Vượng
            </div>
          </div>
        </div>

        {/* Live Countdown Tiles */}
        <div className="flex items-center gap-1.5 shrink-0">
          {!cd.isCelebrating && (
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-black">
              <span className="px-2 py-1 rounded-lg bg-slate-950/65 border border-amber-300/45 text-amber-200">{cd.days}d</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/65 border border-amber-300/45 text-amber-200">{String(cd.hours).padStart(2, '0')}h</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/65 border border-amber-300/45 text-amber-200">{String(cd.minutes).padStart(2, '0')}m</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/65 border border-amber-300/45 text-rose-200">{String(cd.seconds).padStart(2, '0')}s</span>
            </div>
          )}
          <button
            type="button"
            data-new-year-lixi-btn="true"
            onClick={handleOpenLuckyEnvelope}
            className={`px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1 cursor-pointer active:scale-95 transition shrink-0 ${
              lixi.claimed
                ? 'bg-emerald-500/25 border border-emerald-300/60 text-emerald-100'
                : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-red-950 border border-white shadow'
            }`}
          >
            {lixi.claimed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Gift className="w-3.5 h-3.5" />}
            <span>{lixi.claimed ? 'Đã Nhận Lì Xì' : 'Mở Lì Xì +88⭐'}</span>
          </button>
        </div>
      </div>

      {/* Claimed Bilingual Wish Ribbon */}
      {lixi.claimed && lixi.wish && (
        <div className="rounded-xl bg-slate-950/55 border border-amber-300/35 px-3 py-2 text-[11px] space-y-0.5">
          <div className="font-black text-amber-200">🎊 {lixi.wish.vi}</div>
          <div className="text-rose-100/90 font-semibold">🇬🇧 {lixi.wish.en}</div>
          <div className="text-amber-100/90 font-semibold">
            🇨🇳 {lixi.wish.zh} <span className="text-amber-300/80 font-normal">({lixi.wish.pinyin})</span>
          </div>
        </div>
      )}
    </section>
  );
}

/**
 * NewYearThemeTogglePill — Compact 1-tap toggle for Header / Admin Studio
 */
export function NewYearThemeTogglePill({ className = '', onToggle }) {
  const [enabled, setEnabled] = useState(() => isNewYearThemeEnabled());

  useEffect(() => subscribeNewYearTheme(setEnabled), []);

  return (
    <button
      type="button"
      data-festive-newyear-toggle="true"
      aria-pressed={enabled}
      onClick={() => {
        const next = setNewYearThemeEnabled(!enabled);
        setEnabled(next);
        onToggle?.(next);
      }}
      className={`inline-flex h-8 sm:h-9 px-2.5 rounded-xl sm:rounded-2xl text-[10.5px] font-black border items-center gap-1 cursor-pointer active:scale-95 transition shrink-0 whitespace-nowrap ${
        enabled
          ? 'bg-gradient-to-r from-[#881337] via-[#b91c1c] to-[#9f1239] border-amber-300/80 text-amber-100 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
          : 'bg-[#1b1033]/80 border-pink-300/35 text-pink-200 hover:border-amber-300/70'
      } ${className}`}
      title={enabled ? 'Chủ Đề Năm Mới 2027 đang BẬT toàn hệ thống — bấm để tắt/bật' : 'Bấm để bật Chủ Đề Năm Mới 2027 toàn hệ thống'}
    >
      <span>🧧</span>
      <span className="hidden lg:inline">{enabled ? 'Xuân 2027' : 'Bật Tết 2027'}</span>
    </button>
  );
}

export default NewYear2027FestiveOverlay;
