import { memo, useState, useEffect } from 'react';
import { Sparkles, Gift, CheckCircle2, Clock, Volume2, RefreshCw, ScrollText, X, ChevronUp } from 'lucide-react';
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

export const KIM_DUONG_2027_MASCOT_URL = '/mascots/tan_xuan_2027_kim_duong.webp?v=138';
export const KIM_DUONG_2027_MASCOT_SM_URL = '/mascots/tan_xuan_2027_kim_duong_sm.webp?v=138';
export const TAN_XUAN_2027_ROYAL_BG_URL = '/images/tan_xuan_2027_royal_bg.webp?v=138';

const PETAL_SLOTS = [
  { left: '4%', delay: '0s', dur: '10.8s', kind: 'mai' },
  { left: '11%', delay: '-2.4s', dur: '12.6s', kind: 'dao' },
  { left: '19%', delay: '-5.6s', dur: '11.4s', kind: 'gold' },
  { left: '26%', delay: '-1.2s', dur: '13.8s', kind: 'mai' },
  { left: '34%', delay: '-6.8s', dur: '12.0s', kind: 'lixi' },
  { left: '41%', delay: '-3.5s', dur: '11.2s', kind: 'dao' },
  { left: '49%', delay: '-8.1s', dur: '14.0s', kind: 'gold' },
  { left: '57%', delay: '-2.1s', dur: '11.6s', kind: 'mai' },
  { left: '64%', delay: '-4.9s', dur: '13.2s', kind: 'dao' },
  { left: '72%', delay: '-7.4s', dur: '12.4s', kind: 'lixi' },
  { left: '79%', delay: '-0.9s', dur: '10.9s', kind: 'mai' },
  { left: '86%', delay: '-6.1s', dur: '13.0s', kind: 'gold' },
  { left: '92%', delay: '-3.0s', dur: '11.8s', kind: 'dao' },
  { left: '96%', delay: '-5.2s', dur: '12.8s', kind: 'mai' }
];

/**
 * Bespoke New Year Đinh Mùi 2027 Official Mascot — "Bé Kim Dương Khai Xuân 2027"
 * Ultra-detailed 3D Pixar-style Golden Lamb wearing Vietnamese Crimson Áo Dài Hoa Mai & Golden Khăn Đóng,
 * holding a glowing Red-Gold Lì Xì envelope and blooming Golden Apricot Blossom twig.
 */
export const NewYear2027MascotArt = memo(function NewYear2027MascotArt({
  size = 64,
  animated = true,
  showAura = true,
  className = ''
}) {
  const numSize = Math.max(24, Number(size) || 64);
  const src = numSize <= 112 ? KIM_DUONG_2027_MASCOT_SM_URL : KIM_DUONG_2027_MASCOT_URL;
  return (
    <span
      data-newyear-2027-mascot="kim_duong_2027"
      className={`ny-kimduong-wrap inline-flex items-center justify-center shrink-0 select-none ${
        animated ? 'ny-kimduong-float' : ''
      } ${showAura ? 'ny-kimduong-aura' : ''} ${className}`}
      style={{ width: numSize, height: numSize }}
    >
      <img
        src={src}
        alt="Bé Kim Dương Khai Xuân 2027 — Linh vật Tân Xuân Đinh Mùi"
        width={numSize}
        height={numSize}
        decoding="async"
        className="w-full h-full object-contain pointer-events-none select-none"
      />
    </span>
  );
});

/**
 * Đông Sơn Lạc Việt Bronze Drum Vector Medallion (Traditional Vietnamese Heritage Watermark)
 */
function DongSonBronzeDrumSvg({ size = 280, className = '' }) {
  return (
    <svg viewBox="0 0 240 240" width={size} height={size} fill="none" className={className} aria-hidden="true">
      <circle cx="120" cy="120" r="112" stroke="#f59e0b" strokeWidth="1.6" strokeDasharray="6 4" />
      <circle cx="120" cy="120" r="102" stroke="#fde047" strokeWidth="1.2" />
      <circle cx="120" cy="120" r="84" stroke="#f59e0b" strokeWidth="1.2" strokeDasharray="3 5" />
      <circle cx="120" cy="120" r="66" stroke="#fde047" strokeWidth="1.1" />
      <circle cx="120" cy="120" r="46" stroke="#f59e0b" strokeWidth="1.2" />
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
      {Array.from({ length: 16 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 22.5} 120 120)`}>
          <path d="M114 28 L120 20 L126 28" stroke="#fde047" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="120" cy="48" r="2" fill="#f59e0b" />
        </g>
      ))}
      <circle cx="120" cy="120" r="14" fill="#b91c1c" stroke="#fef08a" strokeWidth="2" />
      <circle cx="120" cy="120" r="6" fill="#fef08a" />
    </svg>
  );
}

/**
 * Imperial Lacquer Palace Lantern (Đèn Lồng Cung Đình Khai Bút)
 */
function RoyalLanternSvg({ label = '福', sub = 'PHÚC', className = '' }) {
  return (
    <svg viewBox="0 0 88 144" width="76" height="124" fill="none" className={`ny-lantern-svg ${className}`} aria-hidden="true">
      <defs>
        <radialGradient id={`lanGlow_${label}`} cx="50%" cy="46%" r="55%">
          <stop offset="0%" stopColor="#fef08a" stopOpacity="0.95" />
          <stop offset="48%" stopColor="#ef4444" stopOpacity="0.96" />
          <stop offset="100%" stopColor="#7f1d1d" stopOpacity="1" />
        </radialGradient>
      </defs>
      <line x1="44" y1="0" x2="44" y2="21" stroke="#fde047" strokeWidth="2.6" />
      <polygon points="44,9 51,15 44,21 37,15" fill="#dc2626" stroke="#fde047" strokeWidth="1.3" />
      <rect x="24" y="21" width="40" height="8" rx="3.5" fill="#d97706" stroke="#fef08a" strokeWidth="1.4" />
      <ellipse cx="44" cy="58" rx="32" ry="31" fill={`url(#lanGlow_${label})`} stroke="#fde047" strokeWidth="2.2" />
      <ellipse cx="44" cy="58" rx="21" ry="30" fill="none" stroke="#fde047" strokeWidth="1.2" opacity="0.72" />
      <ellipse cx="44" cy="58" rx="10" ry="30" fill="none" stroke="#fef9c3" strokeWidth="0.9" opacity="0.55" />
      <polygon points="44,36 63,58 44,80 25,58" fill="#fffbeb" stroke="#f59e0b" strokeWidth="2" />
      <polygon points="44,40 59,58 44,76 29,58" fill="none" stroke="#dc2626" strokeWidth="0.9" opacity="0.7" />
      <text x="44" y="64" textAnchor="middle" fill="#991b1b" fontSize={label.length > 2 ? '11' : '21'} fontWeight="900" fontFamily="Georgia, serif">
        {label}
      </text>
      <rect x="26" y="87" width="36" height="8" rx="3" fill="#d97706" stroke="#fef08a" strokeWidth="1.3" />
      <text x="44" y="93" textAnchor="middle" fill="#450a0a" fontSize="6" fontWeight="900">{sub}</text>
      <circle cx="44" cy="100" r="4.5" fill="#fde047" stroke="#991b1b" strokeWidth="1.2" />
      <line x1="44" y1="104" x2="44" y2="140" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="37" y1="105" x2="34" y2="133" stroke="#fbbf24" strokeWidth="1.9" strokeLinecap="round" />
      <line x1="51" y1="105" x2="54" y2="133" stroke="#fbbf24" strokeWidth="1.9" strokeLinecap="round" />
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
      viewBox="0 0 260 150"
      width="240"
      height="138"
      fill="none"
      className={`ny-blossom-branch ${isLeft ? 'ny-branch-left' : 'ny-branch-right'}`}
      aria-hidden="true"
    >
      <path
        d={isLeft ? 'M-10 14 C56 18, 100 46, 172 34 C206 28, 232 18, 250 8' : 'M270 14 C204 18, 160 46, 88 34 C54 28, 28 18, 10 8'}
        stroke="#78350f"
        strokeWidth="5.2"
        strokeLinecap="round"
      />
      <path
        d={isLeft ? 'M74 30 C96 62, 130 78, 166 84' : 'M186 30 C164 62, 130 78, 94 84'}
        stroke="#92400e"
        strokeWidth="3.4"
        strokeLinecap="round"
      />
      <ellipse cx={isLeft ? 90 : 170} cy="24" rx="8" ry="3.5" transform={`rotate(${isLeft ? -25 : 25} ${isLeft ? 90 : 170} 24)`} fill="#22c55e" opacity="0.88" />
      <ellipse cx={isLeft ? 152 : 108} cy="54" rx="7.5" ry="3.2" transform={`rotate(${isLeft ? 20 : -20} ${isLeft ? 152 : 108} 54)`} fill="#16a34a" opacity="0.86" />
      {[
        { x: isLeft ? 48 : 212, y: 26, r: 10.5 },
        { x: isLeft ? 114 : 146, y: 42, r: 12.2 },
        { x: isLeft ? 182 : 78, y: 28, r: 10.0 },
        { x: isLeft ? 142 : 118, y: 78, r: 11.2 },
        { x: isLeft ? 226 : 34, y: 16, r: 8.6 },
        { x: isLeft ? 82 : 178, y: 60, r: 8.4 }
      ].map((f, idx) => (
        <g key={idx} transform={`translate(${f.x} ${f.y})`}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <circle
              key={deg}
              cx={Math.cos((deg * Math.PI) / 180) * (f.r * 0.56)}
              cy={Math.sin((deg * Math.PI) / 180) * (f.r * 0.56)}
              r={f.r * 0.46}
              fill={petalFill}
              stroke="#fffbeb"
              strokeWidth="0.8"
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
 * NewYear2027FloatingMascot — Interactive Floating "Bé Kim Dương Khai Xuân 2027" Companion
 * Sits warmly in the bottom-left corner (opposite bottom-right AI chat), never blocking inputs or mobile dock!
 * Click to claim daily Lì Xì (+88 ⭐), hear Bé Kim Dương speak bilingual New Year wishes (VI · EN · ZH), or toggle theme.
 */
export const NewYear2027FloatingMascot = memo(function NewYear2027FloatingMascot({ addToast }) {
  const [enabled, setEnabled] = useState(() => isNewYearThemeEnabled());
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [lixi, setLixi] = useState(() => getTodayLuckyEnvelopeState());
  const [cd, setCd] = useState(() => getNewYearCountdownSnapshot());
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    const unsub = subscribeNewYearTheme(setEnabled);
    const id = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      setCd(getNewYearCountdownSnapshot());
    }, 30000);
    return () => {
      unsub();
      clearInterval(id);
    };
  }, []);

  if (!enabled) return null;

  const handleClaimLixi = (ev) => {
    const res = claimTodayLuckyEnvelope();
    setLixi({ claimed: true, wish: res.wish });
    if (!res.alreadyClaimed) {
      try { awardLearningStars(res.wish.stars || 88, 'Lì Xì Bé Kim Dương 2027'); } catch {}
      try { trigger3DSparkleBurst(ev?.clientX, ev?.clientY); } catch {}
      addToast?.(`🧧 Bé Kim Dương 2027 mừng tuổi bạn +${res.wish.stars} ⭐ — ${res.wish.vi}`, 'success');
    } else {
      addToast?.(`🐑 Lời chúc xuân hôm nay: ${res.wish.vi}`, 'info');
    }
  };

  const handleSpeakWish = async (lang = 'vi') => {
    if (speaking) return;
    setSpeaking(true);
    try {
      const wish = lixi.wish || {
        vi: 'Bé Kim Dương chúc mừng năm mới Đinh Mùi 2027! Chúc bạn học giỏi song ngữ, vạn sự như ý!',
        en: 'Happy New Year 2027! Wishing you joy, wisdom, and fluent English every day!',
        zh: '2027新年快乐！祝你学业进步，万事如意！'
      };
      const mod = await import('../services/nativeSpeechEngine.js');
      if (lang === 'en') await mod.speakWord(wish.en, { lang: 'en', instant: true });
      else if (lang === 'zh') await mod.speakChineseWord(wish.zh, '', { zhMode: 'natural' });
      else await mod.speakVietnamese(wish.vi);
    } catch {} finally {
      setSpeaking(false);
    }
  };

  return (
    <div
      data-newyear-floating-mascot="true"
      className="ny-floating-mascot-anchor fixed left-3 bottom-[calc(env(safe-area-inset-bottom,0px)+82px)] md:bottom-5 z-[45] pointer-events-auto select-none"
    >
      {open && (
        <div
          data-newyear-mascot-popover="true"
          className="mb-2.5 w-[292px] sm:w-[324px] rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#4d091a]/98 via-[#6f1024]/98 to-[#370619]/98 p-3.5 text-white shadow-[0_14px_40px_rgba(127,29,29,0.7)] space-y-2.5 animate-fadeIn"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <NewYear2027MascotArt size={56} animated={false} showAura={false} />
              <div className="min-w-0">
                <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                  🐑 Linh Vật Năm Mới 2027
                </div>
                <div className="text-xs sm:text-sm font-black text-white leading-snug">
                  Bé Kim Dương Khai Xuân
                </div>
                <div className="text-[10px] text-amber-100/85 font-mono">
                  {cd.isCelebrating ? '🎆 Chúc Mừng Năm Mới 2027!' : `⏳ Còn ${cd.days} ngày tới ${cd.milestoneShort}`}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-amber-100 cursor-pointer shrink-0"
              aria-label="Đóng bảng Bé Kim Dương"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleClaimLixi}
            className={`w-full py-2 px-3 rounded-2xl text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition shadow ${
              lixi.claimed
                ? 'bg-emerald-500/25 border border-emerald-300/65 text-emerald-100'
                : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-red-950 border border-white'
            }`}
          >
            {lixi.claimed ? <CheckCircle2 className="w-4 h-4" /> : <Gift className="w-4 h-4" />}
            <span>{lixi.claimed ? '🧧 Đã Nhận Lì Xì Hôm Nay (+88 ⭐)' : '🧧 Nhận Lì Xì Bé Kim Dương (+88 ⭐)'}</span>
          </button>

          {lixi.claimed && lixi.wish && (
            <div className="rounded-xl bg-black/30 border border-amber-300/35 p-2 text-[10.5px] space-y-0.5 leading-snug">
              <div className="font-bold text-amber-200">🇻🇳 {lixi.wish.vi}</div>
              <div className="text-rose-100">🇬🇧 {lixi.wish.en}</div>
              <div className="text-amber-100">🇨🇳 {lixi.wish.zh}</div>
            </div>
          )}

          <div className="space-y-1">
            <div className="text-[10px] font-black text-amber-200 uppercase">🔊 Nghe Bé Kim Dương Chúc Tết:</div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { lang: 'vi', label: '🇻🇳 Việt' },
                { lang: 'en', label: '🇬🇧 Anh' },
                { lang: 'zh', label: '🇨🇳 Trung' }
              ].map((b) => (
                <button
                  key={b.lang}
                  type="button"
                  disabled={speaking}
                  onClick={() => handleSpeakWish(b.lang)}
                  className="py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-[10.5px] font-black text-amber-100 cursor-pointer transition disabled:opacity-50"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-white/10 text-[10px]">
            <button
              type="button"
              onClick={() => { setOpen(false); setMinimized(true); }}
              className="text-amber-200/80 hover:text-white font-bold cursor-pointer"
            >
              Thu gọn góc trái
            </button>
            <button
              type="button"
              onClick={() => {
                setNewYearThemeEnabled(false);
                setOpen(false);
                addToast?.('✨ Đã tạm tắt giao diện Tân Xuân 2027 (bật lại trong Tiện Ích).', 'info');
              }}
              className="text-rose-200/85 hover:text-white font-bold cursor-pointer"
            >
              Tắt chủ đề Xuân
            </button>
          </div>
        </div>
      )}

      {minimized ? (
        <button
          type="button"
          onClick={() => { setMinimized(false); setOpen(true); }}
          className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-[#881337] to-[#b91c1c] border-2 border-amber-300/80 text-amber-100 text-[10.5px] font-black shadow-lg inline-flex items-center gap-1.5 cursor-pointer hover:scale-105 transition"
          title="Mở Linh Vật Bé Kim Dương 2027"
        >
          <NewYear2027MascotArt size={24} animated={false} showAura={false} />
          <span>Kim Dương</span>
          <ChevronUp className="w-3 h-3 text-amber-300" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="group relative flex items-center gap-1.5 cursor-pointer focus:outline-none"
          title="Bé Kim Dương Khai Xuân 2027 — Bấm nhận Lì Xì +88⭐ & nghe chúc Tết 3 ngôn ngữ!"
        >
          <div className="relative">
            <NewYear2027MascotArt size={68} animated={true} showAura={true} className="group-hover:scale-110 transition-transform duration-300" />
            {!lixi.claimed && (
              <span className="absolute -top-1 -right-1 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-amber-300 to-yellow-400 text-red-950 text-[9px] font-black border border-white shadow animate-bounce">
                🧧 +88⭐
              </span>
            )}
          </div>
          <span className="hidden lg:inline-flex flex-col text-left px-2.5 py-1 rounded-2xl bg-[#540a1d]/95 border border-amber-300/70 shadow-lg">
            <span className="text-[10px] font-black text-amber-300 leading-tight">🐑 Kim Dương 2027</span>
            <span className="text-[9.5px] font-bold text-amber-100 leading-tight">
              {lixi.claimed ? 'Nghe chúc Tết 3 ngữ' : 'Chạm hái Lì Xì!'}
            </span>
          </span>
        </button>
      )}
    </div>
  );
});

/**
 * NewYear2027FestiveOverlay — Opulent Traditional Vietnamese Tân Xuân Frame Mounted System-Wide (v138)
 * Features: Top Imperial Gold-Crimson Garland, Đông Sơn Bronze Drum watermark, Lush Mai/Đào branches,
 * Dual Glowing Imperial Palace Lanterns (Phúc · Trí), Ultra-Wide Scholarly Câu Đối, Golden Fireworks,
 * 14 Drifting Mai/Đào/Lì-Xì/Gold Petals (0 canvas, 0 backdrop-filter, locked 60 FPS) + Floating Kim Dương 2027!
 */
export const NewYear2027FestiveOverlay = memo(function NewYear2027FestiveOverlay({ addToast }) {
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
    <>
      <div
        data-new-year-2027-overlay="true"
        data-tanxuan-scholarly-theme="v138"
        className="ny-2027-festive-overlay pointer-events-none fixed inset-0 overflow-hidden select-none"
        aria-hidden="true"
      >
        {/* Top Imperial Crimson-Gold Brocade Garland Bar */}
        <div className="ny-imperial-top-garland" />

        {/* Subtle Sacred Đông Sơn Bronze Drum Watermark */}
        <div className="ny-dongson-watermark-anchor">
          <DongSonBronzeDrumSvg size={340} className="ny-dongson-drum-svg" />
        </div>

        {/* Lush Golden Apricot (Mai Vàng) & Pink Peach (Đào Phai) Corner Branches */}
        <BlossomCornerBranch side="left" />
        <BlossomCornerBranch side="right" />

        {/* Dual Swaying Imperial Red-Gold Scholarly Lanterns */}
        <div className="ny-lantern-anchor ny-lantern-left">
          <RoyalLanternSvg label="福" sub="PHÚC" />
        </div>
        <div className="ny-lantern-anchor ny-lantern-right">
          <RoyalLanternSvg label="祿" sub="LỘC" />
        </div>

        {/* Classical Red Lacquer Calligraphy Câu Đối on Ultra-Wide Desktop Margins */}
        <ScholarlyCoupletMarginScroll
          side="left"
          seal="春"
          lines={['KHAI', 'BÚT', 'TÂN', 'XUÂN', 'TRÍ', 'TUỆ', 'SÁNG']}
        />
        <ScholarlyCoupletMarginScroll
          side="right"
          seal="福"
          lines={['ĐĂNG', 'KHOA', 'SONG', 'NGỮ', 'VẠN', 'SỰ', 'THÔNG']}
        />

        {/* Corner Golden Firework Bursts (Vector SVG, 0 Canvas) */}
        <svg className="ny-firework-burst ny-fw-left" viewBox="0 0 100 100" width="96" height="96" fill="none">
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((a) => (
            <line
              key={a}
              x1="50"
              y1="50"
              x2={50 + Math.cos((a * Math.PI) / 180) * 42}
              y2={50 + Math.sin((a * Math.PI) / 180) * 42}
              stroke={a % 60 === 0 ? '#fde047' : '#fb7185'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="6 10"
            />
          ))}
          <circle cx="50" cy="50" r="5.5" fill="#fef08a" />
        </svg>

        <svg className="ny-firework-burst ny-fw-right" viewBox="0 0 100 100" width="90" height="90" fill="none">
          {[15, 45, 75, 105, 135, 165, 195, 225, 255, 285, 315, 345].map((a) => (
            <line
              key={a}
              x1="50"
              y1="50"
              x2={50 + Math.cos((a * Math.PI) / 180) * 40}
              y2={50 + Math.sin((a * Math.PI) / 180) * 40}
              stroke={a % 30 === 15 ? '#facc15' : '#f472b6'}
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeDasharray="5 9"
            />
          ))}
          <circle cx="50" cy="50" r="5" fill="#fde047" />
        </svg>

        {/* 14 GPU-Only Drifting Hoa Mai, Hoa Đào, Lì Xì & Gold Leaf Petals */}
        {PETAL_SLOTS.map((p, idx) => (
          <span
            key={idx}
            className={`ny-petal ny-petal-${p.kind} ${idx >= 6 ? 'hidden sm:block' : ''}`}
            style={{
              left: p.left,
              animationDelay: p.delay,
              animationDuration: p.dur
            }}
          />
        ))}
      </div>

      {/* Interactive Floating Bé Kim Dương Khai Xuân 2027 Companion */}
      <NewYear2027FloatingMascot addToast={addToast} />
    </>
  );
});

/**
 * NewYear2027AuthBanner — Traditional Scholarly Khai Bút Ribbon + Bé Kim Dương 2027 for Login Gate & Hero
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
      className="ny-scholar-ribbon w-full px-3 py-2 rounded-2xl border-2 border-amber-300/75 bg-gradient-to-r from-[#5a0b1d]/95 via-[#881337]/95 to-[#4c0b24]/95 text-amber-100 flex flex-wrap items-center justify-between gap-2 shadow-[0_8px_24px_rgba(153,27,27,0.45)]"
    >
      <div className="flex items-center gap-2 text-[11px] font-black min-w-0">
        <NewYear2027MascotArt size={38} animated={true} showAura={false} />
        <div className="min-w-0">
          <div className="text-amber-200 tracking-wide truncate">🏮 TÂN XUÂN ĐINH MÙI 2027 · BÉ KIM DƯƠNG CHÀO XUÂN</div>
          <div className="text-[10px] text-amber-100/85 font-semibold truncate">Khai Bút Học Thuật Song Ngữ · Đăng nhập nhận Lì Xì +88⭐</div>
        </div>
      </div>
      <div className="flex items-center gap-1 font-mono text-[10.5px] font-black text-amber-200 shrink-0">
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
 * NewYear2027GreetingCard — Opulent Interactive Traditional Vietnamese Tết & Scholarly Khai Bút Card
 * Features: Bespoke Bé Kim Dương 2027 3D Mascot, Đông Sơn motif, Bilingual Classical Câu Đối + Working 3-Lang TTS,
 * Live 2027 Countdown & Daily Lì Xì Khai Bút (+88⭐).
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
        `🧧 Bé Kim Dương mừng tuổi Tân Xuân 2027! Nhận +${res.wish.stars} ⭐ — ${res.wish.vi}`,
        'success'
      );
    } else {
      addToast?.(`🧧 Lộc xuân tri thức hôm nay: ${res.wish.vi}`, 'info');
    }
  };

  const handleSpeakCouplet = async (lang = 'vi') => {
    if (readingCouplet) return;
    setReadingCouplet(true);
    try {
      const mod = await import('../services/nativeSpeechEngine.js');
      if (lang === 'en') {
        await mod.speakWord(couplet.en, { lang: 'en', instant: true });
      } else if (lang === 'zh') {
        await mod.speakChineseWord(couplet.zh, '', { zhMode: 'natural' });
      } else {
        await mod.speakVietnamese(`${couplet.leftLine}. ${couplet.rightLine}.`);
      }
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
      className={`relative overflow-hidden rounded-3xl border-2 border-amber-300/80 bg-gradient-to-br from-[#52081a]/95 via-[#7c1128]/95 to-[#3d061c]/95 text-white ${compact ? 'p-3' : 'p-4 sm:p-5'} space-y-3 shadow-[0_12px_36px_rgba(153,27,27,0.48)]`}
    >
      {/* Subtle corner Đông Sơn emblem + Hoa Mai shimmer inside the card */}
      <div className="pointer-events-none absolute -right-10 -top-10 opacity-20" aria-hidden="true">
        <DongSonBronzeDrumSvg size={184} />
      </div>

      {/* Top Traditional Scholarly Header + Bespoke Bé Kim Dương 2027 Mascot + Live Countdown + Khai Bút Lì Xì */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="rounded-2xl bg-gradient-to-br from-amber-300/25 via-rose-500/25 to-amber-500/25 border-2 border-amber-300/75 p-1 shadow-[0_0_18px_rgba(251,191,36,0.35)] shrink-0">
            <NewYear2027MascotArt size={compact ? 56 : 72} animated={true} showAura={false} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <div className="text-[10px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
              <Sparkles className="w-3 h-3 shrink-0" />
              <span className="truncate">TÂN XUÂN ĐINH MÙI 2027 · LINH VẬT KIM DƯƠNG KHAI XUÂN</span>
            </div>
            <div className="text-sm sm:text-base font-black text-white leading-snug">
              🏮 Chúc Mừng Năm Mới 2027 · {couplet.titleVi}
            </div>
            <div className="text-[10.5px] text-amber-100/90 font-medium truncate">
              🌸 Hoa Mai · Hoa Đào · Đèn Lồng Cung Đình · Khai Bút Nhận Lì Xì Song Ngữ!
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {!cd.isCelebrating && (
            <div className="flex items-center gap-1 font-mono text-[10.5px] font-black">
              <span className="px-2 py-1 rounded-lg bg-slate-950/75 border border-amber-300/55 text-amber-200">{cd.days}d</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/75 border border-amber-300/55 text-amber-200">{String(cd.hours).padStart(2, '0')}h</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/75 border border-amber-300/55 text-amber-200">{String(cd.minutes).padStart(2, '0')}m</span>
              <span className="px-2 py-1 rounded-lg bg-slate-950/75 border border-amber-300/55 text-rose-200">{String(cd.seconds).padStart(2, '0')}s</span>
            </div>
          )}
          <button
            type="button"
            data-new-year-lixi-btn="true"
            onClick={handleOpenLuckyEnvelope}
            className={`px-3.5 py-2 rounded-xl text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0 ${
              lixi.claimed
                ? 'bg-emerald-500/25 border border-emerald-300/65 text-emerald-100'
                : 'bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 text-red-950 border border-white shadow-lg'
            }`}
          >
            {lixi.claimed ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Gift className="w-3.5 h-3.5" />}
            <span>{lixi.claimed ? '🧧 Đã Nhận Lì Xì' : '🧧 Mở Bao Lì Xì +88⭐'}</span>
          </button>
        </div>
      </div>

      {/* Classical Bilingual Câu Đối Học Thuật Ribbon */}
      <div
        data-tanxuan-couplet-box="true"
        className="relative z-10 rounded-2xl bg-slate-950/60 border border-amber-300/40 px-3 py-2.5 space-y-2"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-[10.5px] font-black text-amber-300 uppercase tracking-wide">
            <ScrollText className="w-3.5 h-3.5 shrink-0" />
            <span>Câu Đối Khai Bút Song Ngữ Hôm Nay</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => handleSpeakCouplet('vi')}
              disabled={readingCouplet}
              className="px-2 py-0.5 rounded-lg bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/50 text-amber-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <Volume2 className="w-3 h-3" />
              <span>🇻🇳 Nghe Việt</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeakCouplet('en')}
              disabled={readingCouplet}
              className="px-2 py-0.5 rounded-lg bg-cyan-400/20 hover:bg-cyan-400/35 border border-cyan-300/50 text-cyan-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <span>🇬🇧 Anh</span>
            </button>
            <button
              type="button"
              onClick={() => handleSpeakCouplet('zh')}
              disabled={readingCouplet}
              className="px-2 py-0.5 rounded-lg bg-rose-400/20 hover:bg-rose-400/35 border border-rose-300/50 text-rose-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <span>🇨🇳 Trung</span>
            </button>
            <button
              type="button"
              onClick={() => setCoupletOffset((v) => v + 1)}
              className="px-2 py-0.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 text-amber-100 text-[10px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Đổi câu</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[12px]">
          <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#6d0d24]/90 to-[#8d142c]/90 border border-amber-300/50 font-serif font-black text-amber-100 shadow-inner">
            🎋 {couplet.leftLine}
          </div>
          <div className="px-3 py-2 rounded-xl bg-gradient-to-r from-[#6d0d24]/90 to-[#8d142c]/90 border border-amber-300/50 font-serif font-black text-amber-100 shadow-inner">
            🏮 {couplet.rightLine}
          </div>
        </div>

        {!compact && (
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 text-[10.5px] text-amber-100/90 pt-0.5">
            <span>🇨🇳 <strong>{couplet.zh}</strong> <span className="text-amber-300/80">({couplet.pinyin})</span></span>
            <span className="text-rose-100/90">🇬🇧 {couplet.en}</span>
          </div>
        )}
      </div>

      {/* Claimed Bilingual Wish Ribbon */}
      {lixi.claimed && lixi.wish && (
        <div className="relative z-10 rounded-2xl bg-emerald-950/55 border border-emerald-300/50 px-3.5 py-2.5 text-[11px] space-y-0.5">
          <div className="font-black text-amber-200">🎊 Lộc Khai Bút Bé Kim Dương: {lixi.wish.vi}</div>
          <div className="text-rose-100/95 font-semibold">🇬🇧 {lixi.wish.en}</div>
          <div className="text-amber-100/95 font-semibold">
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
      className={`inline-flex h-8 sm:h-9 px-2.5 rounded-xl sm:rounded-2xl text-[10.5px] font-black border items-center gap-1.5 cursor-pointer active:scale-95 transition shrink-0 whitespace-nowrap ${
        enabled
          ? 'bg-gradient-to-r from-[#881337] via-[#b91c1c] to-[#9f1239] border-amber-300/85 text-amber-100 shadow-[0_0_14px_rgba(251,191,36,0.38)]'
          : 'bg-[#1b1033]/80 border-pink-300/35 text-pink-200 hover:border-amber-300/70'
      } ${className}`}
      title={enabled ? 'Chủ Đề Tân Xuân Đinh Mùi 2027 & Linh Vật Kim Dương đang BẬT — bấm để tắt/bật' : 'Bấm để bật Chủ Đề Tân Xuân Đinh Mùi 2027'}
    >
      <NewYear2027MascotArt size={20} animated={false} showAura={false} />
      <span>{enabled ? 'Tân Xuân 2027' : 'Bật Tân Xuân'}</span>
    </button>
  );
}

export default NewYear2027FestiveOverlay;
