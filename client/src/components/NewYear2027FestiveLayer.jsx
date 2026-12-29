import { memo, useState, useEffect } from 'react';
import { Sparkles, Gift, CheckCircle2, Clock, Volume2, RefreshCw, ScrollText } from 'lucide-react';
import {
  isNewYearThemeEnabled,
  setNewYearThemeEnabled,
  applyNewYearThemeToDocument,
  subscribeNewYearTheme,
  getNewYearCountdownSnapshot,
  getTodayLuckyEnvelopeState,
  claimTodayLuckyEnvelope,
  getTodayScholarlyCouplet
} from '../services/newYearThemeEngine.js';
import { awardLearningStars } from '../services/learningProgressHub.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';

const PETAL_SLOTS = [
  { left: '6%', delay: '0s', dur: '11.5s', kind: 'mai' },
  { left: '16%', delay: '-3.2s', dur: '13.5s', kind: 'dao' },
  { left: '28%', delay: '-6.4s', dur: '12.2s', kind: 'gold' },
  { left: '42%', delay: '-1.8s', dur: '14.2s', kind: 'mai' },
  { left: '56%', delay: '-5.1s', dur: '11.8s', kind: 'dao' },
  { left: '70%', delay: '-2.5s', dur: '13.8s', kind: 'gold' },
  { left: '84%', delay: '-7.2s', dur: '12.6s', kind: 'mai' },
  { left: '93%', delay: '-4.3s', dur: '11.0s', kind: 'dao' }
];

/**
 * Đông Sơn Lạc Việt Bronze Drum Vector Medallion (Traditional Vietnamese Heritage Watermark)
 */
function DongSonBronzeDrumSvg({ size = 280, className = '' }) {
  return (
    <svg
      viewBox="0 0 240 240"
      width={size}
      height={size}
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Outer sacred bronze rings */}
      <circle cx="120" cy="120" r="112" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="6 4" />
      <circle cx="120" cy="120" r="102" stroke="#fde047" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="84" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 5" />
      <circle cx="120" cy="120" r="66" stroke="#fde047" strokeWidth="1.1" />
      <circle cx="120" cy="120" r="46" stroke="#f59e0b" strokeWidth="1.2" />
      {/* 12-point Đông Sơn Sun Star */}
      {Array.from({ length: 12 }, (_, i) => {
        const a1 = ((i * 30 - 90) * Math.PI) / 180;
        const a2 = (((i * 30 + 15) - 90) * Math.PI) / 180;
        const a3 = (((i * 30 - 15) - 90) * Math.PI) / 180;
        const tipX = 120 + Math.cos(a1) * 44;
        const tipY = 120 + Math.sin(a1) * 44;
        const b1X = 120 + Math.cos(a2) * 18;
        const b1Y = 120 + Math.sin(a2) * 18;
        const b2X = 120 + Math.cos(a3) * 18;
        const b2Y = 120 + Math.sin(a3) * 18;
        return (
          <polygon
            key={i}
            points={`${tipX.toFixed(1)},${tipY.toFixed(1)} ${b1X.toFixed(1)},${b1Y.toFixed(1)} ${b2X.toFixed(1)},${b2Y.toFixed(1)}`}
            fill="#fbbf24"
            opacity="0.72"
          />
        );
      })}
      {/* Stylized Lạc Bird orbital chevrons */}
      {Array.from({ length: 16 }, (_, i) => {
        const deg = i * 22.5;
        return (
          <g key={i} transform={`rotate(${deg} 120 120)`}>
            <path d="M114 28 L120 20 L126 28" stroke="#fde047" strokeWidth="1.2" strokeLinecap="round" />
            <circle cx="120" cy="48" r="2" fill="#f59e0b" />
          </g>
        );
      })}
      <circle cx="120" cy="120" r="14" fill="#b91c1c" stroke="#fef08a" strokeWidth="2" />
      <circle cx="120" cy="120" r="6" fill="#fef08a" />
    </svg>
  );
}

/**
 * Imperial Lacquer Palace Lantern (Đèn Lồng Cung Đình Khai Bút)
 */
function RoyalLanternSvg({ label = '福', sub = 'XUÂN', className = '' }) {
  return (
    <svg
      viewBox="0 0 88 138"
      width="68"
      height="108"
      fill="none"
      className={`ny-lantern-svg ${className}`}
      aria-hidden="true"
    >
      {/* Golden silk hanging cord & imperial knot */}
      <line x1="44" y1="0" x2="44" y2="21" stroke="#fde047" strokeWidth="2.4" />
      <polygon points="44,9 50,15 44,21 38,15" fill="#dc2626" stroke="#fde047" strokeWidth="1.2" />
      {/* Carved lotus-gold crown */}
      <rect x="26" y="21" width="36" height="8" rx="3" fill="#d97706" stroke="#fef08a" strokeWidth="1.3" />
      <line x1="32" y1="25" x2="56" y2="25" stroke="#fef08a" strokeWidth="0.9" strokeDasharray="3 2" />
      {/* Crimson silk carved ribs */}
      <ellipse cx="44" cy="57" rx="30" ry="30" fill="#b91c1c" stroke="#fde047" strokeWidth="2.1" />
      <ellipse cx="44" cy="57" rx="20" ry="29" fill="none" stroke="#f59e0b" strokeWidth="1.2" opacity="0.86" />
      <ellipse cx="44" cy="57" rx="10" ry="29" fill="none" stroke="#fef08a" strokeWidth="0.9" opacity="0.6" />
      {/* Imperial diamond calligraphy plaque */}
      <polygon points="44,36 62,57 44,78 26,57" fill="#fffbeb" stroke="#f59e0b" strokeWidth="1.8" />
      <polygon points="44,40 58,57 44,74 30,57" fill="none" stroke="#dc2626" strokeWidth="0.8" opacity="0.6" />
      <text
        x="44"
        y="62"
        textAnchor="middle"
        fill="#991b1b"
        fontSize={label.length > 2 ? '11' : '19'}
        fontWeight="900"
        fontFamily="Georgia, serif"
      >
        {label}
      </text>
      {/* Bottom lotus cap & golden fringe tassel */}
      <rect x="28" y="85" width="32" height="7" rx="3" fill="#d97706" stroke="#fef08a" strokeWidth="1.2" />
      <text x="44" y="90.5" textAnchor="middle" fill="#450a0a" fontSize="5.5" fontWeight="900">{sub}</text>
      <circle cx="44" cy="97" r="4.2" fill="#fde047" stroke="#991b1b" strokeWidth="1.1" />
      <line x1="44" y1="101" x2="44" y2="134" stroke="#ef4444" strokeWidth="3.2" strokeLinecap="round" />
      <line x1="38" y1="102" x2="35" y2="128" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" />
      <line x1="50" y1="102" x2="53" y2="128" stroke="#fbbf24" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/**
 * Southern Apricot (Hoa Mai Vàng) & Northern Peach (Hoa Đào Phai) Corner Branches
 */
function BlossomCornerBranch({ side = 'left' }) {
  const isLeft = side === 'left';
  const petalFill = isLeft ? '#facc15' : '#f472b6';
  const petalCore = isLeft ? '#b91c1c' : '#fde047';

  return (
    <svg
      viewBox="0 0 230 135"
      width="210"
      height="122"
      fill="none"
      className={`ny-blossom-branch ${isLeft ? 'ny-branch-left' : 'ny-branch-right'}`}
      aria-hidden="true"
    >
      <path
        d={isLeft ? 'M-8 14 C48 18, 88 42, 152 33 C182 29, 206 18, 222 10' : 'M238 14 C182 18, 142 42, 78 33 C48 29, 24 18, 8 10'}
        stroke="#78350f"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <path
        d={isLeft ? 'M66 28 C84 56, 114 70, 144 74' : 'M164 28 C146 56, 116 70, 86 74'}
        stroke="#92400e"
        strokeWidth="3.1"
        strokeLinecap="round"
      />
      {/* Tender spring jade leaves */}
      <ellipse cx={isLeft ? 82 : 148} cy="24" rx="7" ry="3.2" transform={`rotate(${isLeft ? -25 : 25} ${isLeft ? 82 : 148} 24)`} fill="#22c55e" opacity="0.82" />
      <ellipse cx={isLeft ? 136 : 94} cy="48" rx="6.5" ry="3" transform={`rotate(${isLeft ? 20 : -20} ${isLeft ? 136 : 94} 48)`} fill="#16a34a" opacity="0.8" />
      {[
        { x: isLeft ? 44 : 186, y: 26, r: 9.2 },
        { x: isLeft ? 102 : 128, y: 39, r: 10.8 },
        { x: isLeft ? 162 : 68, y: 28, r: 8.8 },
        { x: isLeft ? 128 : 102, y: 70, r: 9.8 },
        { x: isLeft ? 200 : 30, y: 17, r: 7.4 }
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.x} ${f.y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * (f.r * 0.56)}
              cy={Math.sin((deg * Math.PI) / 180) * (f.r * 0.56)}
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
 * Traditional Vietnamese Scholarly Red Lacquer Calligraphy Scroll (Câu Đối Đỏ Cổ Truyền)
 * Visible only on ultra-wide desktop margins (>=1536px) so workspace content is never overlapped.
 */
function ScholarlyCoupletMarginScroll({ side = 'left', lines = [], seal = '學' }) {
  return (
    <div
      data-tanxuan-couplet-scroll={side}
      className={`ny-couplet-scroll hidden 2xl:flex flex-col items-center ${side === 'left' ? 'ny-couplet-left' : 'ny-couplet-right'}`}
      aria-hidden="true"
    >
      <div className="ny-couplet-rod" />
      <div className="ny-couplet-body">
        <span className="ny-couplet-seal">{seal}</span>
        <div className="ny-couplet-words">
          {lines.map((w, i) => (
            <span key={i} className="ny-couplet-line">{w}</span>
          ))}
        </div>
        <span className="ny-couplet-lotus">❀</span>
      </div>
      <div className="ny-couplet-rod" />
      <div className="ny-couplet-tassel" />
    </div>
  );
}

/**
 * NewYear2027FestiveOverlay — Traditional Scholarly Tân Xuân Frame Mounted System-Wide (v128)
 * Features: Đông Sơn Bronze Drum watermark, Mai/Đào blossom branches, Palace Lanterns (Phúc · Trí),
 * Ultra-wide Scholarly Câu Đối Đỏ margins, golden fireworks & drifting petals (0 canvas, 0 backdrop-filter).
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
      data-tanxuan-scholarly-theme="v128"
      className="ny-2027-festive-overlay pointer-events-none fixed inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle Sacred Đông Sơn Bronze Drum Watermark */}
      <div className="ny-dongson-watermark-anchor">
        <DongSonBronzeDrumSvg size={320} className="ny-dongson-drum-svg" />
      </div>

      {/* Golden Apricot (Mai) & Pink Peach (Đào) Blossom Branches */}
      <BlossomCornerBranch side="left" />
      <BlossomCornerBranch side="right" />

      {/* Dual Swaying Imperial Red-Gold Scholarly Lanterns */}
      <div className="ny-lantern-anchor ny-lantern-left">
        <RoyalLanternSvg label="福" sub="PHÚC" />
      </div>
      <div className="ny-lantern-anchor ny-lantern-right">
        <RoyalLanternSvg label="智" sub="TRÍ" />
      </div>

      {/* Classical Red Lacquer Calligraphy Câu Đối on Ultra-Wide Desktop Margins */}
      <ScholarlyCoupletMarginScroll
        side="left"
        seal="學"
        lines={['KHAI', 'BÚT', 'TÂN', 'XUÂN', 'TRÍ', 'TUỆ', 'SÁNG']}
      />
      <ScholarlyCoupletMarginScroll
        side="right"
        seal="智"
        lines={['ĐĂNG', 'KHOA', 'SONG', 'NGỮ', 'VẠN', 'SỰ', 'THÔNG']}
      />

      {/* Corner Golden Firework Bursts (Vector SVG, 0 Canvas) */}
      <svg className="ny-firework-burst ny-fw-left" viewBox="0 0 100 100" width="88" height="88" fill="none">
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

      <svg className="ny-firework-burst ny-fw-right" viewBox="0 0 100 100" width="82" height="82" fill="none">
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

      {/* GPU-Only Drifting Mai/Đào Petals & Gold Leaf Sparkles */}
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
 * NewYear2027AuthBanner — Traditional Scholarly Khai Bút Ribbon for Login Gate & Hero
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
      className="ny-scholar-ribbon w-full px-3 py-2 rounded-2xl border border-amber-300/65 bg-gradient-to-r from-[#5a0b1d]/95 via-[#7c1226]/95 to-[#4c0b24]/95 text-amber-100 flex flex-wrap items-center justify-between gap-2 shadow-lg"
    >
      <div className="flex items-center gap-1.5 text-[11px] font-black">
        <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-amber-400/20 border border-amber-300/60 text-amber-200 font-serif text-[11px]">
          春
        </span>
        <span className="text-amber-200 tracking-wide">TÂN XUÂN ĐINH MÙI 2027</span>
        <span className="hidden sm:inline text-amber-100/80">• Khai Bút Học Thuật</span>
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
 * NewYear2027GreetingCard — Interactive Traditional Vietnamese Tết & Scholarly Khai Bút Card
 * Includes: Đông Sơn motif, Bilingual Classical Câu Đối + 1-tap TTS readout, Live 2027 Countdown & Lì Xì Khai Bút (+88⭐).
 */
export function NewYear2027GreetingCard({ compact = false, addToast }) {
  const [enabled, setEnabled] = useState(() => isNewYearThemeEnabled());
  const [cd, setCd] = useState(() => getNewYearCountdownSnapshot());
  const [lixi, setLixi] = useState(() => getTodayLuckyEnvelopeState());
  const [coupletOffset, setCoupletOffset] = useState(0);
  const [readingCouplet, setReadingCouplet] = useState(false);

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

  const couplet = getTodayScholarlyCouplet(coupletOffset);

  const handleOpenLuckyEnvelope = (ev) => {
    const res = claimTodayLuckyEnvelope();
    setLixi({ claimed: true, wish: res.wish });
    if (!res.alreadyClaimed) {
      try {
        awardLearningStars(res.wish.stars || 88, 'Lì Xì Khai Bút Tân Xuân 2027');
      } catch {}
      try {
        trigger3DSparkleBurst(ev?.clientX, ev?.clientY);
      } catch {}
      addToast?.(
        `🧧 Khai bút hái lộc Tân Xuân 2027 thành công! Nhận +${res.wish.stars} ⭐ — ${res.wish.vi}`,
        'success'
      );
    } else {
      addToast?.(`🧧 Lộc xuân tri thức hôm nay: ${res.wish.vi}`, 'info');
    }
  };

  const handleSpeakCouplet = async () => {
    if (readingCouplet) return;
    setReadingCouplet(true);
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      await mod.speakNativeText(`${couplet.leftLine}. ${couplet.rightLine}.`, { lang: 'vi-VN' });
    } catch {
      addToast?.(`📜 ${couplet.leftLine} — ${couplet.rightLine}`, 'info');
    } finally {
      setReadingCouplet(false);
    }
  };

  return (
    <section
      data-new-year-2027-card="true"
      data-tanxuan-scholar-card="true"
      className={`relative overflow-hidden rounded-2xl border-2 border-amber-300/70 bg-gradient-to-br from-[#470817] via-[#660e21] to-[#36071c] text-white ${compact ? 'p-3' : 'p-3.5 sm:p-4'} space-y-2.5 shadow-[0_10px_30px_rgba(153,27,27,0.36)]`}
    >
      {/* Subtle corner Đông Sơn emblem inside the card */}
      <div className="pointer-events-none absolute -right-10 -top-10 opacity-15" aria-hidden="true">
        <DongSonBronzeDrumSvg size={156} />
      </div>

      {/* Top Traditional Scholarly Header + Live Countdown + Khai Bút Lì Xì */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 via-yellow-400 to-rose-500 text-red-950 font-serif font-black text-lg flex flex-col items-center justify-center shrink-0 border border-amber-100 shadow">
            <span>{couplet.seal}</span>
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">TẾT CỔ TRUYỀN &amp; HỌC THUẬT • {cd.milestoneShort}</span>
            </div>
            <div className="text-xs sm:text-sm font-black text-white truncate">
              🏮 Khai Bút Tân Xuân Đinh Mùi 2027 · {couplet.titleVi}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {!cd.isCelebrating && (
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-black">
              <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-amber-300/45 text-amber-200">{cd.days}d</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-amber-300/45 text-amber-200">{String(cd.hours).padStart(2, '0')}h</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-amber-300/45 text-amber-200">{String(cd.minutes).padStart(2, '0')}m</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/70 border border-amber-300/45 text-rose-200">{String(cd.seconds).padStart(2, '0')}s</span>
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
            <span>{lixi.claimed ? '印 Đã Khai Bút' : 'Khai Bút Lì Xì +88⭐'}</span>
          </button>
        </div>
      </div>

      {/* Classical Bilingual Câu Đối Học Thuật Ribbon */}
      <div
        data-tanxuan-couplet-box="true"
        className="relative z-10 rounded-xl bg-slate-950/60 border border-amber-300/35 px-3 py-2 space-y-1.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-black text-amber-300 uppercase tracking-wide">
            <ScrollText className="w-3.5 h-3.5 shrink-0" />
            <span>Câu Đối Khai Bút Hôm Nay</span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleSpeakCouplet}
              disabled={readingCouplet}
              className="px-2 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-amber-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Đọc thành tiếng câu đối Khai Bút"
            >
              <Volume2 className="w-3 h-3" />
              <span>{readingCouplet ? 'Đang đọc...' : 'Nghe'}</span>
            </button>
            <button
              type="button"
              onClick={() => setCoupletOffset((v) => v + 1)}
              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-amber-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Đổi câu đối thư pháp học thuật"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Đổi câu</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11.5px]">
          <div className="px-2.5 py-1.5 rounded-lg bg-[#5b0d1f]/80 border border-amber-300/35 font-serif font-bold text-amber-100">
            🎋 {couplet.leftLine}
          </div>
          <div className="px-2.5 py-1.5 rounded-lg bg-[#5b0d1f]/80 border border-amber-300/35 font-serif font-bold text-amber-100">
            🏮 {couplet.rightLine}
          </div>
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5 text-[10.5px] text-amber-100/85 pt-0.5">
            <span>🇨🇳 <strong>{couplet.zh}</strong> <span className="text-amber-300/75">({couplet.pinyin})</span></span>
            <span className="text-rose-100/85">🇬🇧 {couplet.en}</span>
          </div>
        )}
      </div>

      {/* Claimed Bilingual Wish Ribbon */}
      {lixi.claimed && lixi.wish && (
        <div className="relative z-10 rounded-xl bg-emerald-950/45 border border-emerald-300/40 px-3 py-2 text-[11px] space-y-0.5">
          <div className="font-black text-amber-200">🎊 Lộc Khai Bút: {lixi.wish.vi}</div>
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
      title={enabled ? 'Chủ Đề Tân Xuân Cổ Truyền & Học Thuật 2027 đang BẬT — bấm để tắt/bật' : 'Bấm để bật Chủ Đề Tân Xuân Cổ Truyền & Học Thuật 2027'}
    >
      <span>🏮</span>
      <span className="hidden lg:inline">{enabled ? 'Tân Xuân 2027' : 'Bật Tân Xuân'}</span>
    </button>
  );
}

export default NewYear2027FestiveOverlay;
