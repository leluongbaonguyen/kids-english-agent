import React, { useState, useEffect, useId } from 'react';
import { ArrowLeft, BookOpen, X, Shield, Sparkles, Bot, Maximize2, Minimize2 } from 'lucide-react';
import { setAiLiveContext, clearAiLiveContext, openAiCopilot, inferGameIdFromText } from '../../services/aiCoachHub.js';
import { useActiveGameFullscreen } from '../../utils/gameFullscreen.js';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';
import GameLevel100Bar from './GameLevel100Bar.jsx';
import { getGameHellState, subscribeGameHellUpdates } from '../../services/gameHellModeEngine.js';

/**
 * Unified AAA Studio Top HUD Bar — Ultra-Compact Cross-Device Layout (Portrait/Landscape/Desktop).
 * Integrates 100-Level Selector (Cơ Bản -> Địa Ngục 💀), collapses verbose guides into the 1-tap
 * Luật & Logic drawer, and keeps stats single-row so games occupy maximum viewport area!
 */
export function GameTopBar({
  badge = 'GAME MODE',
  badgeCls = 'bg-cyan-500/20 text-cyan-200 border-cyan-400/40',
  title = '',
  subtitle = '',
  objective = '',
  gameId = '',
  accentGrad = 'from-indigo-950 via-slate-900 to-purple-950',
  stats = [], // [{ label, value, tone }]
  rules = [], // [{ title, detail }]
  shortcuts = [], // [{ key, label }]
  onClose,
  rightExtra = null,
  level100 = null, // { gameId, level, onSelectLevel }
  compact = true
}) {
  const [showRules, setShowRules] = useState(false);
  const { isFullscreen, toggleFullscreen } = useActiveGameFullscreen();
  const coStudyRoom = useCoStudyRoom();
  const resolvedGameId = gameId || inferGameIdFromText(title, badge);
  const [hellState, setHellState] = useState(() => getGameHellState(resolvedGameId));

  useEffect(() => {
    setHellState(getGameHellState(resolvedGameId));
    return subscribeGameHellUpdates(() => setHellState(getGameHellState(resolvedGameId)));
  }, [resolvedGameId]);

  useEffect(() => {
    if (!title) return undefined;
    setAiLiveContext({
      sourceId: 'game_topbar',
      kind: 'game',
      gameId: resolvedGameId,
      title,
      badge,
      objective
    });
    return () => clearAiLiveContext('game_topbar');
  }, [resolvedGameId, title, badge, objective]);

  return (
    <div
      data-game-topbar="true"
      data-hell-active={hellState.isHellActive ? 'true' : 'false'}
      data-hell-tier={hellState.tierId}
      data-curse-fog={hellState.curses.includes('cursed_fog') ? 'true' : 'false'}
      className={`arena-panel arena-reticle rounded-2xl sm:rounded-3xl overflow-hidden bg-gradient-to-r ${accentGrad} text-white`}
    >
      <div className="arena-kawaii-topstripe" aria-hidden="true" />
      <div data-game-topbar-row="true" className="arena-scanline-header px-2.5 py-1.5 sm:px-4 sm:py-2 gap-2 flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={onClose}
            className="arena-tactile-btn shrink-0 inline-flex items-center justify-center gap-1 h-8 px-2.5 rounded-xl bg-slate-950/80 hover:bg-slate-800 border border-white/15 text-xs font-black text-slate-100 cursor-pointer"
            aria-label="Quay lại Đấu Trường"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Đấu Trường</span>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1 sm:gap-1.5">
              <span className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-md border text-[9.5px] font-black tracking-wider uppercase ${badgeCls}`}>
                {badge}
              </span>
              {rules.length > 0 && (
                <button
                  type="button"
                  onClick={() => setShowRules((v) => !v)}
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/10 hover:bg-white/20 border border-white/15 text-[10px] font-bold text-amber-200 cursor-pointer"
                >
                  <BookOpen className="w-3 h-3" />
                  <span>{showRules ? 'Ẩn' : 'Luật'}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setAiLiveContext({ sourceId: 'game_topbar', kind: 'game', gameId: resolvedGameId, title, badge, objective });
                  openAiCopilot({ mode: 'exercise_coach', view: 'coach' });
                }}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-fuchsia-500/25 hover:bg-fuchsia-500/35 border border-fuchsia-300/45 text-[10px] font-black text-fuchsia-100 cursor-pointer"
                title="Mở Gia Sư AI xem chiến thuật & mẹo thắng game này"
              >
                <Bot className="w-3 h-3 text-cyan-300" />
                <span className="hidden xs:inline">AI</span>
              </button>
              <button
                type="button"
                data-game-fullscreen-btn="true"
                aria-pressed={isFullscreen}
                onClick={toggleFullscreen}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-black cursor-pointer transition ${
                  isFullscreen
                    ? 'bg-emerald-400 border-emerald-200 text-slate-950'
                    : 'bg-cyan-500/25 hover:bg-cyan-500/35 border-cyan-300/45 text-cyan-100'
                }`}
                title={isFullscreen ? 'Thu nhỏ game về màn hình thường (Esc)' : 'Mở rộng game toàn màn hình trên mọi thiết bị'}
              >
                {isFullscreen ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
                <span>{isFullscreen ? 'Thu Nhỏ' : 'Full Màn'}</span>
              </button>
              {coStudyRoom?.isInRoom && (
                <span
                  data-game-topbar-online="true"
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-emerald-300/55 bg-emerald-500/20 text-[10px] font-black text-emerald-100 whitespace-nowrap"
                  title={`Phòng trực tuyến ${coStudyRoom.roomState?.roomCode || ''} (${coStudyRoom.peerCount} người)`}
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  <span className="font-mono">{coStudyRoom.roomState?.roomCode}</span>
                  <span>• {coStudyRoom.peerCount}P</span>
                </span>
              )}
              {level100 && (
                <GameLevel100Bar
                  gameId={level100.gameId}
                  level={level100.level}
                  onSelectLevel={level100.onSelectLevel}
                  compact
                />
              )}
            </div>
            <div className="flex items-baseline gap-2 min-w-0 mt-0.5">
              <h2 className="text-sm sm:text-base font-black text-white truncate leading-tight">{title}</h2>
              {subtitle && (
                <p data-game-topbar-sub="true" className="hidden xl:block text-[10.5px] text-slate-300 truncate">
                  {subtitle}
                </p>
              )}
            </div>
          </div>
        </div>

        <div data-game-topbar-stats="true" className="flex flex-nowrap items-center justify-between lg:justify-end gap-1.5 min-w-0 shrink-0">
          {stats.length > 0 && (
            <div className="dino-no-scrollbar flex flex-nowrap items-stretch gap-1 sm:gap-1.5 min-w-0 overflow-x-auto">
              {stats.map((st, idx) => (
                <div
                  key={`${st.label}_${idx}`}
                  className={`px-2 py-1 rounded-xl border bg-slate-950/75 min-w-0 flex items-center gap-1.5 sm:flex-col sm:items-start sm:gap-0 justify-center shrink-0 ${
                    st.tone || 'border-white/15 text-white'
                  }`}
                >
                  <div className="text-[9px] font-bold uppercase tracking-wider text-slate-400 leading-none whitespace-nowrap">
                    {st.label}
                  </div>
                  <div className="text-[11px] sm:text-xs font-black leading-tight whitespace-nowrap">{st.value}</div>
                </div>
              ))}
            </div>
          )}
          {rightExtra && <div className="flex items-center gap-1.5 shrink-0">{rightExtra}</div>}
        </div>
      </div>

      {/* Expandable Compact Rules, Objective & Shortcuts Drawer (ZERO vertical clutter until clicked!) */}
      {showRules && (rules.length > 0 || objective) && (
        <div className="arena-pop-once px-3 py-2.5 sm:px-4 bg-[#080614] border-t border-amber-400/30 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="text-[11px] font-black text-amber-300 flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5 shrink-0" />
              <span>MỤC TIÊU & LUẬT CHƠI</span>
            </div>
            <button type="button" onClick={() => setShowRules(false)} className="text-slate-400 hover:text-white cursor-pointer p-1" aria-label="Đóng luật chơi">
              <X className="w-4 h-4" />
            </button>
          </div>
          {objective && (
            <div data-game-topbar-obj="true" className="rounded-xl bg-cyan-950/40 border border-cyan-400/25 px-2.5 py-1.5 text-[11px] text-cyan-100 font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{objective}</span>
            </div>
          )}
          {shortcuts.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-[10px] text-slate-300">
              {shortcuts.map((sc) => (
                <span key={sc.key} className="inline-flex items-center gap-1">
                  <kbd className="arena-kbd">{sc.key}</kbd>
                  <span>{sc.label}</span>
                </span>
              ))}
            </div>
          )}
          <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            {rules.map((r, i) => (
              <div key={i} className="rounded-xl bg-white/5 border border-white/10 p-2">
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
 * One-shot GPU-composited star/confetti radial burst (never infinite).
 */
const BURST_PARTICLES = [
  { bx: '-54px', by: '-44px', br: '-40deg', sym: '✦', col: '#fbbf24', size: 14 },
  { bx: '56px', by: '-40px', br: '45deg', sym: '★', col: '#f472b6', size: 13 },
  { bx: '-16px', by: '-62px', br: '20deg', sym: '✦', col: '#22d3ee', size: 12 },
  { bx: '22px', by: '-58px', br: '-25deg', sym: '●', col: '#34d399', size: 9 },
  { bx: '-68px', by: '4px', br: '60deg', sym: '●', col: '#a78bfa', size: 9 },
  { bx: '68px', by: '8px', br: '-55deg', sym: '✦', col: '#fde047', size: 13 },
  { bx: '-42px', by: '42px', br: '90deg', sym: '★', col: '#38bdf8', size: 11 },
  { bx: '44px', by: '38px', br: '-80deg', sym: '✦', col: '#fb7185', size: 12 },
  { bx: '0px', by: '-72px', br: '15deg', sym: '★', col: '#ffffff', size: 12 },
  { bx: '-2px', by: '50px', br: '120deg', sym: '●', col: '#f9a8d4', size: 8 }
];

export function CelebrationBurst({ burstKey = 0, className = '' }) {
  if (!burstKey) return null;
  return (
    <div key={burstKey} aria-hidden="true" className={`pointer-events-none absolute inset-0 overflow-visible z-20 ${className}`}>
      {BURST_PARTICLES.map((p, i) => (
        <span
          key={i}
          className="arena-burst-dot font-black select-none"
          style={{
            '--bx': p.bx,
            '--by': p.by,
            '--br': p.br,
            color: p.col,
            fontSize: `${p.size}px`,
            animationDelay: `${(i % 4) * 28}ms`
          }}
        >
          {p.sym}
        </span>
      ))}
    </div>
  );
}

/**
 * Adorable custom SVG Kawaii Mascot for all 5 Pet Evolution Stages with
 * live mood expressions and wearable accessories (zero external image latency, unique gradient IDs).
 */
export function KawaiiPetAvatar({
  stage = 1,
  accessory = 'none',
  mood = 'happy', // 'happy' | 'excited' | 'thinking' | 'proud' | 'oops' | 'sleepy'
  size = 96,
  reactKey = 0,
  className = ''
}) {
  const uid = useId().replace(/:/g, '');
  const safeStage = Math.max(1, Math.min(5, Number(stage) || 1));

  const renderEyes = (y = 58, spread = 13) => {
    const lx = 50 - spread;
    const rx = 50 + spread;
    if (mood === 'excited' || mood === 'proud') {
      return (
        <g stroke="#1e1b4b" strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d={`M${lx - 5},${y + 1} Q${lx},${y - 6} ${lx + 5},${y + 1}`} />
          <path d={`M${rx - 5},${y + 1} Q${rx},${y - 6} ${rx + 5},${y + 1}`} />
        </g>
      );
    }
    if (mood === 'sleepy') {
      return (
        <g stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d={`M${lx - 5},${y} Q${lx},${y + 4} ${lx + 5},${y}`} />
          <path d={`M${rx - 5},${y} Q${rx},${y + 4} ${rx + 5},${y}`} />
        </g>
      );
    }
    if (mood === 'oops') {
      return (
        <g stroke="#1e1b4b" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d={`M${lx - 4},${y - 3} L${lx + 3},${y + 3} M${lx + 3},${y - 3} L${lx - 4},${y + 3}`} />
          <path d={`M${rx - 3},${y - 3} L${rx + 4},${y + 3} M${rx + 4},${y - 3} L${rx - 3},${y + 3}`} />
        </g>
      );
    }
    return (
      <g>
        <circle cx={lx} cy={y} r="5.2" fill="#1e1b4b" />
        <circle cx={lx - 1.8} cy={y - 1.9} r="1.9" fill="#ffffff" />
        <circle cx={lx + 1.6} cy={y + 1.5} r="0.9" fill="#ffffff" opacity="0.8" />
        <circle cx={rx} cy={y} r="5.2" fill="#1e1b4b" />
        <circle cx={rx - 1.8} cy={y - 1.9} r="1.9" fill="#ffffff" />
        <circle cx={rx + 1.6} cy={y + 1.5} r="0.9" fill="#ffffff" opacity="0.8" />
        {mood === 'thinking' && (
          <path d={`M${rx - 5},${y - 8} L${rx + 5},${y - 6}`} stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" />
        )}
      </g>
    );
  };

  const renderMouth = (y = 66, isBeak = false) => {
    if (isBeak) {
      return <polygon points={`46,${y - 2} 54,${y - 2} 50,${y + 4}`} fill="#f97316" stroke="#c2410c" strokeWidth="1" strokeLinejoin="round" />;
    }
    if (mood === 'excited') {
      return <path d={`M44,${y - 1} Q50,${y + 7} 56,${y - 1} Z`} fill="#fb7185" stroke="#1e1b4b" strokeWidth="1.8" strokeLinejoin="round" />;
    }
    if (mood === 'oops') {
      return <circle cx="50" cy={y + 2} r="3" fill="#fb7185" stroke="#1e1b4b" strokeWidth="1.8" />;
    }
    if (mood === 'thinking') {
      return <path d={`M46,${y + 1} Q50,${y - 1} 54,${y + 1}`} stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
    }
    return <path d={`M44.5,${y} Q47.2,${y + 4} 50,${y + 1} Q52.8,${y + 4} 55.5,${y}`} stroke="#1e1b4b" strokeWidth="2.2" strokeLinecap="round" fill="none" />;
  };

  const renderAccessory = () => {
    if (accessory === 'ribbon') {
      return (
        <g transform="translate(50 22)">
          <ellipse cx="-9" cy="0" rx="8" ry="5" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.2" transform="rotate(-18 -9 0)" />
          <ellipse cx="9" cy="0" rx="8" ry="5" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.2" transform="rotate(18 9 0)" />
          <circle cx="0" cy="0" r="3.6" fill="#ec4899" stroke="#ffffff" strokeWidth="1" />
        </g>
      );
    }
    if (accessory === 'glasses') {
      return (
        <g transform="translate(0 58)">
          <rect x="29" y="-6.5" width="16" height="12" rx="4" fill="rgba(15,23,42,0.55)" stroke="#38bdf8" strokeWidth="2" />
          <rect x="55" y="-6.5" width="16" height="12" rx="4" fill="rgba(15,23,42,0.55)" stroke="#38bdf8" strokeWidth="2" />
          <line x1="45" y1="-1" x2="55" y2="-1" stroke="#38bdf8" strokeWidth="2" />
        </g>
      );
    }
    if (accessory === 'grad') {
      return (
        <g transform="translate(50 20)">
          <polygon points="0,-12 24,-3 0,6 -24,-3" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="1.5" strokeLinejoin="round" />
          <rect x="-11" y="2" width="22" height="7" rx="3" fill="#312e81" />
          <line x1="18" y1="-1" x2="21" y2="11" stroke="#fbbf24" strokeWidth="2" strokeLinecap="round" />
          <circle cx="21" cy="12" r="2.2" fill="#fde047" />
        </g>
      );
    }
    if (accessory === 'wizard') {
      return (
        <g transform="translate(50 22)">
          <ellipse cx="0" cy="4" rx="24" ry="5.5" fill="#4c1d95" stroke="#c4b5fd" strokeWidth="1.3" />
          <polygon points="-14,3 2,-22 15,3" fill="#6d28d9" stroke="#ddd6fe" strokeWidth="1.3" strokeLinejoin="round" />
          <text x="0" y="-4" textAnchor="middle" fontSize="9" fill="#fde047">★</text>
        </g>
      );
    }
    if (accessory === 'crown') {
      return (
        <g transform="translate(50 18)">
          <polygon points="-15,6 -18,-8 -6,0 0,-11 6,0 18,-8 15,6" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" strokeLinejoin="round" />
          <circle cx="0" cy="-1" r="2.3" fill="#ec4899" />
          <circle cx="-9" cy="1.5" r="1.7" fill="#38bdf8" />
          <circle cx="9" cy="1.5" r="1.7" fill="#34d399" />
        </g>
      );
    }
    return null;
  };

  const animCls =
    mood === 'oops' ? 'arena-shake-once' : reactKey > 0 ? 'arena-hop-once' : '';

  return (
    <div
      key={reactKey > 0 ? `${reactKey}_${mood}` : `static_${safeStage}_${mood}`}
      className={`inline-flex items-center justify-center select-none ${animCls} ${className}`}
      style={{ width: size, height: size }}
    >
      <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
        <defs>
          <radialGradient id={`${uid}_egg`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#fff7ed" />
            <stop offset="55%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#f9a8d4" />
          </radialGradient>
          <radialGradient id={`${uid}_chick`} cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fef9c3" />
            <stop offset="65%" stopColor="#fde047" />
            <stop offset="100%" stopColor="#f59e0b" />
          </radialGradient>
          <radialGradient id={`${uid}_fox`} cx="38%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#fed7aa" />
            <stop offset="60%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </radialGradient>
          <radialGradient id={`${uid}_uni`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="65%" stopColor="#fae8ff" />
            <stop offset="100%" stopColor="#c4b5fd" />
          </radialGradient>
          <radialGradient id={`${uid}_drg`} cx="35%" cy="28%" r="70%">
            <stop offset="0%" stopColor="#a7f3d0" />
            <stop offset="55%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#4f46e5" />
          </radialGradient>
        </defs>

        {/* Soft ambient shadow */}
        <ellipse cx="50" cy="91" rx="28" ry="6" fill="rgba(0,0,0,0.35)" />

        {safeStage === 1 && (
          <g>
            <ellipse cx="50" cy="57" rx="28" ry="33" fill={`url(#${uid}_egg)`} stroke="#ffffff" strokeWidth="2.2" />
            <path d="M24,52 L34,46 L42,54 L50,45 L59,54 L67,46 L76,52" fill="none" stroke="#ec4899" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" opacity="0.65" />
            <circle cx="38" cy="36" r="4" fill="#ffffff" opacity="0.7" />
            <text x="64" y="38" fontSize="9" fill="#a855f7">✦</text>
            <ellipse cx="32" cy="67" rx="5" ry="3" fill="#fb7185" opacity="0.55" />
            <ellipse cx="68" cy="67" rx="5" ry="3" fill="#fb7185" opacity="0.55" />
            {renderEyes(61, 11)}
            {renderMouth(69, false)}
          </g>
        )}

        {safeStage === 2 && (
          <g>
            <ellipse cx="22" cy="60" rx="8" ry="12" fill="#facc15" stroke="#fde047" strokeWidth="1.5" transform="rotate(18 22 60)" />
            <ellipse cx="78" cy="60" rx="8" ry="12" fill="#facc15" stroke="#fde047" strokeWidth="1.5" transform="rotate(-18 78 60)" />
            <circle cx="50" cy="56" r="29" fill={`url(#${uid}_chick)`} stroke="#fef9c3" strokeWidth="2" />
            <path d="M46,27 Q50,16 54,27" fill="#fde047" stroke="#f59e0b" strokeWidth="1.5" />
            <path d="M23,66 L32,60 L41,68 L50,59 L59,68 L68,60 L77,66 C76,82 65,89 50,89 C35,89 24,82 23,66 Z" fill="#fff7ed" stroke="#fed7aa" strokeWidth="1.8" />
            <ellipse cx="31" cy="60" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.55" />
            <ellipse cx="69" cy="60" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.55" />
            {renderEyes(54, 12)}
            {renderMouth(61, true)}
          </g>
        )}

        {safeStage === 3 && (
          <g>
            <polygon points="24,42 18,16 42,29" fill="#fb923c" stroke="#fed7aa" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="25,38 22,22 36,30" fill="#fff1f2" />
            <polygon points="76,42 82,16 58,29" fill="#fb923c" stroke="#fed7aa" strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="75,38 78,22 64,30" fill="#fff1f2" />
            <ellipse cx="76" cy="76" rx="14" ry="8" fill="#fb923c" transform="rotate(-24 76 76)" />
            <ellipse cx="84" cy="72" rx="6" ry="4" fill="#fff7ed" transform="rotate(-24 84 72)" />
            <ellipse cx="50" cy="58" rx="30" ry="27" fill={`url(#${uid}_fox)`} stroke="#ffedd5" strokeWidth="2" />
            <path d="M22,62 Q50,82 78,62 C76,78 65,86 50,86 C35,86 24,78 22,62 Z" fill="#fff7ed" />
            <ellipse cx="30" cy="64" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.5" />
            <ellipse cx="70" cy="64" rx="5.5" ry="3.2" fill="#fb7185" opacity="0.5" />
            {renderEyes(56, 13)}
            <circle cx="50" cy="63" r="2.6" fill="#1e1b4b" />
            {renderMouth(68, false)}
          </g>
        )}

        {safeStage === 4 && (
          <g>
            <polygon points="26,38 22,18 40,29" fill="#f5d0fe" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="74,38 78,18 60,29" fill="#f5d0fe" stroke="#ffffff" strokeWidth="1.6" strokeLinejoin="round" />
            <polygon points="44,30 50,8 56,30" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="50" cy="57" r="29" fill={`url(#${uid}_uni)`} stroke="#ffffff" strokeWidth="2.2" />
            <path d="M32,34 Q42,20 52,32 Q62,21 70,35 Q56,42 32,34 Z" fill="#f472b6" />
            <path d="M36,36 Q48,26 60,36" stroke="#38bdf8" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <ellipse cx="30" cy="64" rx="5.8" ry="3.2" fill="#f472b6" opacity="0.55" />
            <ellipse cx="70" cy="64" rx="5.8" ry="3.2" fill="#f472b6" opacity="0.55" />
            {renderEyes(57, 13)}
            {renderMouth(66, false)}
            <text x="16" y="48" fontSize="10" fill="#38bdf8">✦</text>
            <text x="80" y="44" fontSize="10" fill="#fde047">★</text>
          </g>
        )}

        {safeStage === 5 && (
          <g>
            <path d="M22,52 C6,38 6,62 18,68 Z" fill="#818cf8" stroke="#c7d2fe" strokeWidth="1.5" />
            <path d="M78,52 C94,38 94,62 82,68 Z" fill="#818cf8" stroke="#c7d2fe" strokeWidth="1.5" />
            <polygon points="30,34 24,14 40,26" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" strokeLinejoin="round" />
            <polygon points="70,34 76,14 60,26" fill="#fbbf24" stroke="#fef08a" strokeWidth="1.5" strokeLinejoin="round" />
            <ellipse cx="50" cy="58" rx="30" ry="29" fill={`url(#${uid}_drg)`} stroke="#a7f3d0" strokeWidth="2.2" />
            <ellipse cx="50" cy="74" rx="18" ry="11" fill="#fef3c7" opacity="0.92" />
            <text x="50" y="41" textAnchor="middle" fontSize="10" fill="#fde047">✦</text>
            <ellipse cx="29" cy="63" rx="5.8" ry="3.2" fill="#fb7185" opacity="0.58" />
            <ellipse cx="71" cy="63" rx="5.8" ry="3.2" fill="#fb7185" opacity="0.58" />
            {renderEyes(56, 13)}
            {renderMouth(65, false)}
            <text x="12" y="28" fontSize="10" fill="#fde047">★</text>
            <text x="82" y="28" fontSize="10" fill="#f472b6">✦</text>
          </g>
        )}

        {renderAccessory()}
      </svg>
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
        <div className="flex items-center justify-between text-[10px] sm:text-[10.5px] font-bold gap-1">
          <span className="text-slate-300 truncate">{label}</span>
          <span className="text-white font-black shrink-0">{safeVal}/{safeMax}</span>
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
        <span className="absolute text-[11px] sm:text-xs font-black text-white leading-none">{centerText}</span>
      </div>
      {subText && <span className="text-[10px] font-bold text-slate-300 text-center leading-tight">{subText}</span>}
    </div>
  );
}

/**
 * True Rotating Navigation Compass SVG computed via atan2(dr, dc).
 */
export function CompassDialSvg({ from, to, size = 120 }) {
  const uid = useId().replace(/:/g, '');
  const dr = (to?.r ?? 0) - (from?.r ?? 0);
  const dc = (to?.c ?? 0) - (from?.c ?? 0);
  const angleDeg = dr === 0 && dc === 0 ? 0 : Math.round(((Math.atan2(dc, -dr) * 180) / Math.PI + 360) % 360);
  const dist = Math.abs(dr) + Math.abs(dc);
  const c = size / 2;

  return (
    <div className="flex flex-col items-center gap-1.5">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-lg max-w-full h-auto">
        <defs>
          <radialGradient id={`${uid}_cmp`} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="100%" stopColor="#070512" />
          </radialGradient>
        </defs>
        <circle cx={c} cy={c} r={c - 4} fill={`url(#${uid}_cmp)`} stroke="rgba(34,211,238,0.55)" strokeWidth="2" />
        <circle cx={c} cy={c} r={c - 14} fill="none" stroke="rgba(148,163,184,0.22)" strokeDasharray="3 4" />
        <text x={c} y={16} textAnchor="middle" fontSize="10" fontWeight="900" fill="#fbbf24">N</text>
        <text x={c} y={size - 8} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">S</text>
        <text x={11} y={c + 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">W</text>
        <text x={size - 11} y={c + 3} textAnchor="middle" fontSize="9" fontWeight="800" fill="#94a3b8">E</text>
        <g transform={`rotate(${angleDeg} ${c} ${c})`} style={{ transition: 'transform 220ms ease-out' }}>
          <polygon points={`${c},${c - 34} ${c - 7},${c + 2} ${c},${c - 6} ${c + 7},${c + 2}`} fill="#f43f5e" />
          <polygon points={`${c},${c + 30} ${c - 5},${c + 2} ${c},${c + 8} ${c + 5},${c + 2}`} fill="#38bdf8" />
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
  const uid = useId().replace(/:/g, '');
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
    <svg viewBox={`0 0 ${size} ${size}`} className="mx-auto w-full max-w-[270px] h-auto">
      <defs>
        <linearGradient id={`${uid}_rad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="rgba(244, 114, 182, 0.58)" />
          <stop offset="100%" stopColor="rgba(34, 211, 238, 0.58)" />
        </linearGradient>
      </defs>
      {ringPolys.map((pts, i) => (
        <polygon key={i} points={pts} fill={i === 2 ? 'rgba(15,23,42,0.75)' : 'none'} stroke="rgba(148,163,184,0.28)" strokeWidth="1" />
      ))}
      {axes.map((_, i) => {
        const p = pointAt(i, 1);
        return <line key={i} x1={cx} y1={cy} x2={p.x} y2={p.y} stroke="rgba(148,163,184,0.25)" strokeWidth="1" />;
      })}
      <polygon points={dataPoly} fill={`url(#${uid}_rad)`} stroke="#22d3ee" strokeWidth="2.5" strokeLinejoin="round" />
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
 * Custom Cute Vector Artwork Banner Headers for the 6 Super Exercise Mode Cards.
 */
export function ExerciseModeBannerArt({ modeId }) {
  const uid = useId().replace(/:/g, '');
  const map = {
    mcq: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_m`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#083344" /><stop offset="100%" stopColor="#1e3a8a" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_m)`} />
        <circle cx="268" cy="38" r="28" fill="none" stroke="rgba(34,211,238,0.45)" strokeWidth="4" />
        <circle cx="268" cy="38" r="16" fill="none" stroke="rgba(251,191,36,0.65)" strokeWidth="4" />
        <circle cx="268" cy="38" r="6" fill="#f472b6" />
        <rect x="196" y="18" width="28" height="16" rx="5" fill="rgba(255,255,255,0.12)" stroke="#38bdf8" strokeWidth="1" />
        <rect x="206" y="42" width="28" height="16" rx="5" fill="rgba(52,211,153,0.22)" stroke="#34d399" strokeWidth="1" />
      </svg>
    ),
    scramble: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_s`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4a044e" /><stop offset="100%" stopColor="#312e81" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_s)`} />
        <rect x="195" y="24" width="32" height="22" rx="7" fill="#e879f9" opacity="0.55" transform="rotate(-10 211 35)" />
        <rect x="234" y="18" width="34" height="22" rx="7" fill="#38bdf8" opacity="0.6" transform="rotate(6 251 29)" />
        <rect x="256" y="44" width="38" height="20" rx="7" fill="#fbbf24" opacity="0.65" transform="rotate(-5 275 54)" />
        <text x="220" y="64" fontSize="12" fill="#f9a8d4">✦</text>
      </svg>
    ),
    translate: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_t`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#064e3b" /><stop offset="100%" stopColor="#134e4a" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_t)`} />
        <rect x="196" y="14" width="46" height="28" rx="10" fill="rgba(52,211,153,0.3)" stroke="#6ee7b7" strokeWidth="1.5" />
        <rect x="246" y="34" width="48" height="28" rx="10" fill="rgba(56,189,248,0.3)" stroke="#7dd3fc" strokeWidth="1.5" />
        <text x="219" y="33" textAnchor="middle" fontSize="13" fontWeight="900" fill="#d1fae5">Aa</text>
        <text x="270" y="53" textAnchor="middle" fontSize="13" fontWeight="900" fill="#e0f2fe">汉字</text>
      </svg>
    ),
    write_hanzi: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_w`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#451a03" /><stop offset="100%" stopColor="#881337" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_w)`} />
        <rect x="236" y="10" width="56" height="56" rx="8" fill="rgba(15,23,42,0.55)" stroke="#fbbf24" strokeWidth="1.8" />
        <line x1="264" y1="10" x2="264" y2="66" stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
        <line x1="236" y1="38" x2="292" y2="38" stroke="rgba(251,191,36,0.35)" strokeDasharray="3 3" />
        <line x1="236" y1="10" x2="292" y2="66" stroke="rgba(251,191,36,0.2)" strokeDasharray="3 3" />
        <text x="264" y="48" textAnchor="middle" fontSize="30" fontWeight="900" fill="rgba(253,230,138,0.85)">文</text>
      </svg>
    ),
    vi_to_build: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_v`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#1e1b4b" /><stop offset="100%" stopColor="#0c4a6e" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_v)`} />
        <polygon points="256,8 238,40 254,40 246,68 278,32 260,32" fill="#fbbf24" opacity="0.82" />
        <circle cx="212" cy="30" r="10" fill="rgba(129,140,248,0.35)" />
        <circle cx="292" cy="52" r="8" fill="rgba(34,211,238,0.35)" />
      </svg>
    ),
    image_guess: (
      <svg viewBox="0 0 320 76" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs><linearGradient id={`${uid}_i`} x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#831843" /><stop offset="100%" stopColor="#78350f" /></linearGradient></defs>
        <rect width="320" height="76" fill={`url(#${uid}_i)`} />
        <rect x="228" y="12" width="66" height="52" rx="10" fill="rgba(15,23,42,0.5)" stroke="#f9a8d4" strokeWidth="2" />
        <circle cx="248" cy="28" r="6" fill="#fde047" />
        <path d="M234,58 L252,38 L266,50 L276,42 L288,58 Z" fill="#34d399" opacity="0.8" />
        <text x="206" y="28" fontSize="11" fill="#fde68a">★</text>
      </svg>
    )
  };
  return map[modeId] || map.mcq;
}

/**
 * Custom Vector Artwork Banner Headers for the 6 Esports Game Cards (zero external image latency).
 */
export function GameBannerArt({ gameId }) {
  const uid = useId().replace(/:/g, '');
  const artMap = {
    tower: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_tw`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#1e1b4b" />
            <stop offset="52%" stopColor="#6b21a8" />
            <stop offset="100%" stopColor="#9f1239" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_tw)`} />
        <circle cx="255" cy="36" r="42" fill="rgba(251,191,36,0.16)" />
        <circle cx="255" cy="36" r="24" fill="rgba(253,224,71,0.34)" />
        <path d="M0,76 L58,52 L114,68 L178,42 L226,96 L0,96 Z" fill="rgba(15,23,42,0.58)" />
        {/* Layered Fortress Spire & Crystal Windows */}
        <polygon points="218,96 232,26 240,26 240,16 249,16 249,26 261,26 261,16 270,16 270,26 278,26 292,96" fill="#0f172a" stroke="#fbbf24" strokeOpacity="0.55" strokeWidth="1.4" />
        <polygon points="245,16 255,4 265,16" fill="#fde047" />
        <rect x="249" y="38" width="12" height="18" rx="6" fill="#fbbf24" />
        <rect x="249" y="64" width="12" height="14" rx="2.5" fill="#22d3ee" />
        {/* Crossed Energy Swords */}
        <path d="M188,24 L214,50 M214,24 L188,50" stroke="#fde047" strokeWidth="3.2" strokeLinecap="round" opacity="0.82" />
        <text x="172" y="24" fontSize="11" fill="#fde68a">✦</text>
        <text x="296" y="24" fontSize="10" fill="#f9a8d4">★</text>
      </svg>
    ),
    maze: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_mz`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#082f49" />
            <stop offset="55%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_mz)`} />
        <g stroke="#22d3ee" strokeWidth="4.5" strokeLinecap="round" opacity="0.65" fill="none">
          <path d="M174,14 H304 V82 H194 V34 H278 V62 H222" />
          <path d="M238,14 V34 M278,34 H304 M194,58 H174" />
        </g>
        <path d="M222,62 H278 V34 H292" stroke="#fde047" strokeWidth="2.4" strokeDasharray="4 4" fill="none" opacity="0.88" />
        {/* Quantum Warp Ring & Exit Vortex */}
        <circle cx="196" cy="48" r="8" fill="#581c87" stroke="#e879f9" strokeWidth="2" />
        <circle cx="222" cy="62" r="7" fill="#f472b6" stroke="#ffffff" strokeWidth="1.8" />
        <circle cx="292" cy="24" r="9" fill="#064e3b" stroke="#34d399" strokeWidth="2.2" />
        <polygon points="292,18 294,22 298,24 294,26 292,30 290,26 286,24 290,22" fill="#fef08a" />
      </svg>
    ),
    treasure: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_tr`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="55%" stopColor="#9a3412" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_tr)`} />
        <circle cx="250" cy="50" r="40" fill="none" stroke="rgba(251,191,36,0.42)" strokeDasharray="4 4" />
        <circle cx="250" cy="50" r="26" fill="rgba(34,211,238,0.14)" stroke="rgba(34,211,238,0.6)" strokeWidth="1.6" />
        <path d="M250,50 L276,34 A30,30 0 0 1 280,50 Z" fill="rgba(34,211,238,0.34)" />
        {/* Mythic Golden Chest */}
        <rect x="234" y="42" width="32" height="20" rx="4" fill="#b45309" stroke="#fde047" strokeWidth="2" />
        <path d="M234,46 Q250,34 266,46 Z" fill="#f59e0b" stroke="#fef08a" strokeWidth="1.6" />
        <rect x="247" y="46" width="6" height="8" rx="1.5" fill="#fef08a" />
        <polygon points="243,36 246,30 250,34 254,30 257,36" fill="#fde047" />
        {/* Golden Key */}
        <circle cx="192" cy="54" r="6.5" fill="#fbbf24" stroke="#fef9c3" strokeWidth="1.5" />
        <rect x="198" y="52" width="12" height="4" rx="1.5" fill="#fde047" />
        <text x="200" y="24" fontSize="11" fill="#67e8f9">✦</text>
      </svg>
    ),
    pet: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_pt`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#831843" />
            <stop offset="55%" stopColor="#581c87" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_pt)`} />
        <ellipse cx="252" cy="80" rx="50" ry="11" fill="rgba(244,114,182,0.42)" />
        <circle cx="252" cy="46" r="32" fill="rgba(255,255,255,0.12)" stroke="rgba(251,191,36,0.65)" strokeWidth="2" />
        {/* Cute Chibi Fox Silhouette */}
        <polygon points="234,42 230,22 246,34" fill="#fb923c" stroke="#1e1b4b" strokeWidth="1.6" />
        <polygon points="270,42 274,22 258,34" fill="#fb923c" stroke="#1e1b4b" strokeWidth="1.6" />
        <ellipse cx="252" cy="50" rx="20" ry="17" fill="#fb923c" stroke="#1e1b4b" strokeWidth="1.8" />
        <ellipse cx="252" cy="56" rx="13" ry="9" fill="#fff7ed" />
        <circle cx="244" cy="48" r="3.2" fill="#0f172a" />
        <circle cx="260" cy="48" r="3.2" fill="#0f172a" />
        <circle cx="243" cy="47" r="1.2" fill="#ffffff" />
        <circle cx="259" cy="47" r="1.2" fill="#ffffff" />
        <polygon points="244,28 248,20 252,25 256,20 260,28" fill="#fde047" />
        <text x="198" y="30" fontSize="11" fill="#fde68a">✦</text>
        <text x="292" y="34" fontSize="12" fill="#fbcfe8">♥</text>
      </svg>
    ),
    garden: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_gd`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#064e3b" />
            <stop offset="60%" stopColor="#0f766e" />
            <stop offset="100%" stopColor="#1e293b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_gd)`} />
        <path d="M196,74 Q252,12 308,74" fill="none" stroke="rgba(244,114,182,0.55)" strokeWidth="4" />
        <path d="M206,74 Q252,22 298,74" fill="none" stroke="rgba(251,191,36,0.62)" strokeWidth="4" />
        <path d="M216,74 Q252,32 288,74" fill="none" stroke="rgba(52,211,153,0.65)" strokeWidth="4" />
        <path d="M0,74 Q160,54 320,76 L320,96 L0,96 Z" fill="#14532d" />
        {/* Blooming Golden Sunflower & Crystal Sprout */}
        <line x1="252" y1="80" x2="252" y2="48" stroke="#34d399" strokeWidth="4" strokeLinecap="round" />
        <circle cx="252" cy="46" r="14" fill="#facc15" stroke="#fef08a" strokeWidth="2" strokeDasharray="6 3" />
        <circle cx="252" cy="46" r="6.5" fill="#78350f" />
        <polygon points="212,52 220,62 212,72 204,62" fill="#38bdf8" stroke="#e0f2fe" strokeWidth="1.5" />
        <text x="288" y="28" fontSize="11" fill="#fde047">✦</text>
      </svg>
    ),
    brain_sprint: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_br`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#3b0764" />
            <stop offset="50%" stopColor="#86198f" />
            <stop offset="100%" stopColor="#0c4a6e" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_br)`} />
        <polygon points="182,0 242,96 206,96 160,0" fill="#22d3ee" opacity="0.16" />
        <polygon points="318,0 264,96 296,96 320,20" fill="#fde047" opacity="0.14" />
        <polygon points="252,10 290,38 276,82 228,82 214,38" fill="rgba(34,211,238,0.24)" stroke="#38bdf8" strokeWidth="2.2" />
        <polygon points="252,26 274,42 266,68 238,68 230,42" fill="rgba(244,114,182,0.44)" stroke="#f472b6" strokeWidth="1.8" />
        <circle cx="252" cy="48" r="7" fill="#fde047" stroke="#ffffff" strokeWidth="1.5" />
        <text x="190" y="34" fontSize="11" fill="#fde047">★</text>
        <text x="296" y="70" fontSize="10" fill="#67e8f9">✦</text>
      </svg>
    ),
    monopoly: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_mn`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#451a03" />
            <stop offset="45%" stopColor="#831843" />
            <stop offset="100%" stopColor="#1e1b4b" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_mn)`} />
        {/* Stylized 3D isometric board & golden city skyline */}
        <polygon points="150,74 236,36 318,68 232,96" fill="rgba(15,23,42,0.72)" stroke="#fbbf24" strokeWidth="2" />
        <rect x="202" y="28" width="18" height="36" rx="3" fill="#38bdf8" stroke="#bae6fd" strokeWidth="1.4" />
        <rect x="226" y="16" width="22" height="48" rx="3" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.4" />
        <rect x="254" y="34" width="18" height="30" rx="3" fill="#34d399" stroke="#a7f3d0" strokeWidth="1.4" />
        {/* Cute 3D die accent */}
        <g transform="translate(278 16) rotate(14)">
          <rect width="26" height="26" rx="6" fill="#ffffff" stroke="#fbbf24" strokeWidth="2" />
          <circle cx="8" cy="8" r="2.2" fill="#0f172a" />
          <circle cx="18" cy="8" r="2.2" fill="#0f172a" />
          <circle cx="13" cy="13" r="2.4" fill="#e11d48" />
          <circle cx="8" cy="18" r="2.2" fill="#0f172a" />
          <circle cx="18" cy="18" r="2.2" fill="#0f172a" />
        </g>
        <text x="176" y="30" fontSize="12" fill="#fde047">✦</text>
        <text x="192" y="54" fontSize="10" fill="#67e8f9">★</text>
      </svg>
    ),
    dino_runner: (
      <svg viewBox="0 0 320 96" className="w-full h-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          <linearGradient id={`${uid}_dn`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#56b4e9" />
            <stop offset="65%" stopColor="#9be2f9" />
            <stop offset="100%" stopColor="#d8f3dc" />
          </linearGradient>
        </defs>
        <rect width="320" height="96" fill={`url(#${uid}_dn)`} />
        {/* Smiling sun & fluffy clouds */}
        <circle cx="282" cy="24" r="13" fill="#fde047" stroke="#fef9c3" strokeWidth="2.5" />
        <ellipse cx="140" cy="24" rx="18" ry="8" fill="#ffffff" />
        <circle cx="136" cy="18" r="8" fill="#ffffff" />
        {/* Distant pastel hills */}
        <circle cx="196" cy="86" r="46" fill="#74c69d" />
        <circle cx="272" cy="90" r="44" fill="#52b788" />
        {/* 100% Solid Multi-Layered Cute Track */}
        <rect y="74" width="320" height="22" fill="#7c4324" />
        <rect y="76" width="320" height="12" fill="#b56e43" />
        <rect y="71" width="320" height="6" fill="#4ade80" />
        <rect x="20" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="60" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="100" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="140" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="180" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="220" y="75" width="20" height="4" fill="#fef08a" />
        <rect x="260" y="75" width="20" height="4" fill="#fef08a" />
        {/* Ultra-Cute Plushie Chibi Dino */}
        <path d="M196 58 Q182 54 176 47 Q184 44 196 51 Z" fill="#10b981" stroke="#261a36" strokeWidth="1.8" />
        <ellipse cx="212" cy="57" rx="14" ry="13" fill="#10b981" stroke="#261a36" strokeWidth="1.8" />
        <ellipse cx="217" cy="59" rx="7.5" ry="9" fill="#d1fae5" />
        <rect x="202" y="45" width="18" height="5" rx="2.5" fill="#fb7185" stroke="#261a36" strokeWidth="1.5" />
        <ellipse cx="217" cy="36" rx="15" ry="12.5" fill="#34d399" stroke="#261a36" strokeWidth="1.8" />
        <ellipse cx="222" cy="35" rx="4.4" ry="5.2" fill="#ffffff" stroke="#261a36" strokeWidth="1.4" />
        <ellipse cx="223" cy="35.5" rx="3" ry="3.8" fill="#1e1b4b" />
        <circle cx="224" cy="34" r="1.4" fill="#ffffff" />
        <ellipse cx="217" cy="41" rx="3.4" ry="1.9" fill="#fb7185" opacity="0.8" />
        {/* Royal Mini Crown */}
        <polygon points="208,24 207,16 213,20 217,14 221,20 227,16 226,24" fill="#facc15" stroke="#261a36" strokeWidth="1.4" />
        {/* Cute Bounce Mushroom & Strawberry Cake */}
        <rect x="267" y="59" width="12" height="12" rx="4" fill="#fef3c7" stroke="#261a36" strokeWidth="1.5" />
        <path d="M256 60 A17 12 0 0 1 290 60 Z" fill="#fb7185" stroke="#261a36" strokeWidth="1.6" />
        <circle cx="266" cy="54" r="2.6" fill="#fff1f2" />
        <circle cx="279" cy="55" r="2.4" fill="#fff1f2" />
      </svg>
    )
  };
  return artMap[gameId] || artMap.tower;
}

const DICE_PIP_POSITIONS = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8]
};

const DICE_FACE_ROTATIONS = {
  1: 'rotateX(0deg) rotateY(0deg)',
  2: 'rotateX(0deg) rotateY(180deg)',
  3: 'rotateX(0deg) rotateY(-90deg)',
  4: 'rotateX(0deg) rotateY(90deg)',
  5: 'rotateX(-90deg) rotateY(0deg)',
  6: 'rotateX(90deg) rotateY(0deg)'
};

/**
 * True 6-Faced Glossy CSS 3D Die with one-shot tumble animation landing on `value` (1..6).
 */
export function DiceCube3D({ value = 1, rollKey = 0, size = 48, className = '' }) {
  const safeVal = Math.max(1, Math.min(6, Number(value) || 1));
  const half = size / 2;
  const pipPx = Math.max(5, Math.round(size * 0.145));
  const redPipPx = Math.max(6, Math.round(size * 0.185));
  const padPx = Math.max(4, Math.round(size * 0.12));
  const radiusPx = Math.max(7, Math.round(size * 0.2));
  const endTransform = DICE_FACE_ROTATIONS[safeVal];

  const renderFace = (num, transform) => {
    const active = new Set(DICE_PIP_POSITIONS[num]);
    return (
      <div
        key={num}
        className="arena-dice-face pointer-events-none"
        style={{ transform, padding: `${padPx}px`, borderRadius: `${radiusPx}px` }}
      >
        {Array.from({ length: 9 }, (_, i) =>
          active.has(i) ? (
            <span
              key={i}
              className={`arena-dice-pip ${num === 1 || (num === 5 && i === 4) ? 'arena-dice-pip-red' : ''}`}
              style={{
                width: `${num === 1 || (num === 5 && i === 4) ? redPipPx : pipPx}px`,
                height: `${num === 1 || (num === 5 && i === 4) ? redPipPx : pipPx}px`
              }}
            />
          ) : (
            <span key={i} />
          )
        )}
      </div>
    );
  };

  return (
    <div
      className={`arena-dice-scene pointer-events-none inline-block select-none ${className}`}
      style={{ width: size, height: size }}
      aria-label={`Xúc xắc ${safeVal}`}
    >
      <div
        key={rollKey > 0 ? `roll_${rollKey}_${safeVal}` : `idle_${safeVal}`}
        className={`arena-dice-cube ${rollKey > 0 ? 'arena-dice-rolling' : ''}`}
        style={{
          transform: endTransform,
          '--dice-end': endTransform
        }}
      >
        {renderFace(1, `translateZ(${half}px)`)}
        {renderFace(2, `rotateY(180deg) translateZ(${half}px)`)}
        {renderFace(3, `rotateY(90deg) translateZ(${half}px)`)}
        {renderFace(4, `rotateY(-90deg) translateZ(${half}px)`)}
        {renderFace(5, `rotateX(90deg) translateZ(${half}px)`)}
        {renderFace(6, `rotateX(-90deg) translateZ(${half}px)`)}
      </div>
    </div>
  );
}
