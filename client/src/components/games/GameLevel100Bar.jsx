import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Flame, Grid3X3, Star, X, Check } from 'lucide-react';
import {
  LEVEL_REALMS_100,
  MAX_GAME_LEVEL,
  getGameLevelEngine,
  subscribeGameLevelUpdates
} from '../../services/gameLevelSystem.js';
import {
  GAME_HELL_TIERS,
  GAME_CURSE_MODIFIERS,
  getGameHellState,
  setGameHellTier,
  toggleGameCurseModifier,
  subscribeGameHellUpdates
} from '../../services/gameHellModeEngine.js';
import { useActiveGameFullscreen } from '../../utils/gameFullscreen.js';
import { playClickSound } from '../../utils/gameAudio.js';

/**
 * GameLevel100Bar — Ultra-Compact, Cross-Device (Portrait/Landscape/Desktop)
 * 100-Level Selector Strip + 1-Tap 10-Realm Modal Picker (Cấp 1 Cơ Bản -> Cấp 100 💀 Địa Ngục).
 * Reusable across ALL 9 games with zero vertical bloat!
 */
export default function GameLevel100Bar({
  gameId,
  level,
  onSelectLevel,
  compact = false,
  className = ''
}) {
  const engine = useMemo(() => getGameLevelEngine(gameId), [gameId]);
  const [progress, setProgress] = useState(() => engine.getProgress());
  const [hellState, setHellState] = useState(() => getGameHellState(gameId));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [modalTab, setModalTab] = useState('levels'); // 'levels' | 'hell'
  const [activeRealmIdx, setActiveRealmIdx] = useState(() =>
    Math.min(LEVEL_REALMS_100.length - 1, Math.floor((engine.clampLevel(level || progress.currentLevel) - 1) / 10))
  );
  const { portalTarget } = useActiveGameFullscreen();

  useEffect(() => {
    const refresh = () => setProgress(engine.getProgress());
    const refreshHell = () => setHellState(getGameHellState(gameId));
    refresh();
    refreshHell();
    const u1 = subscribeGameLevelUpdates(refresh);
    const u2 = subscribeGameHellUpdates(refreshHell);
    return () => { u1(); u2(); };
  }, [engine, gameId]);

  const safeLevel = engine.clampLevel(level || progress.currentLevel);
  const cfg = useMemo(() => engine.getConfig(safeLevel), [engine, safeLevel]);
  const realm = cfg.realm;

  const choose = (nextLv) => {
    const clamped = engine.clampLevel(nextLv);
    try { playClickSound(); } catch {}
    engine.setCurrentLevel(clamped);
    setProgress(engine.getProgress());
    onSelectLevel?.(clamped, engine.getConfig(clamped));
  };

  const openModal = (initialTab = 'levels') => {
    try { playClickSound(); } catch {}
    setModalTab(initialTab);
    setActiveRealmIdx(Math.min(LEVEL_REALMS_100.length - 1, Math.floor((safeLevel - 1) / 10)));
    setPickerOpen(true);
  };

  const selectedRealm = LEVEL_REALMS_100[activeRealmIdx] || LEVEL_REALMS_100[0];
  const realmLevels = useMemo(
    () => Array.from({ length: 10 }, (_, i) => selectedRealm.min + i),
    [selectedRealm]
  );

  const modalPortal =
    pickerOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="quiz-fit-backdrop fixed inset-0 z-[99990] bg-slate-950/90"
            onClick={() => setPickerOpen(false)}
          >
            <div
              className="quiz-fit-modal-frame silk-modal-card uni-ornate-frame w-full max-w-2xl rounded-[26px] border border-sky-200/30 p-3.5 sm:p-5 text-white space-y-3"
              style={{
                background:
                  'radial-gradient(circle at 12% 0%, rgba(125,211,252,0.14), transparent 46%), linear-gradient(164deg, rgba(22,20,54,0.98) 0%, rgba(12,16,38,0.99) 100%)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px] font-black">
                      100 CẤP + ĐỊA NGỤC TẬN THẾ 💀
                    </span>
                    <span className="text-[11px] font-bold text-amber-300">
                      ⭐ {progress.totalStars}/300 • Thưởng ×{hellState.rewardMult}
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                    {engine.title} — {modalTab === 'hell' ? 'Địa Ngục & Siêu Chướng Ngại' : 'Chọn Cấp Độ (1–100)'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPickerOpen(false)}
                  className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center text-slate-200 cursor-pointer shrink-0"
                  aria-label="Đóng bảng chọn cấp độ"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Dual Switch Tabs */}
              <div data-even-grid="true" className="grid grid-cols-2 gap-1.5">
                <button
                  type="button"
                  onClick={() => setModalTab('levels')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    modalTab === 'levels'
                      ? 'bg-cyan-400 text-slate-950 border-cyan-100'
                      : 'bg-slate-900/80 text-slate-300 border-white/15'
                  }`}
                >
                  🎯 100 Cấp Độ ({safeLevel}/100)
                </button>
                <button
                  type="button"
                  data-hell-tab-btn="true"
                  onClick={() => setModalTab('hell')}
                  className={`min-h-[36px] px-3 py-1.5 rounded-xl text-xs font-black border cursor-pointer ${
                    modalTab === 'hell'
                      ? 'bg-gradient-to-r from-red-600 to-purple-700 text-white border-rose-300'
                      : 'bg-rose-950/50 text-rose-200 border-rose-400/40'
                  }`}
                >
                  💀 Địa Ngục &amp; Bẫy ({hellState.tier.shortName})
                </button>
              </div>

              {modalTab === 'hell' ? (
                <div data-hell-overdrive-panel="true" className="space-y-3 max-h-[60dvh] overflow-y-auto pr-0.5">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-black text-rose-200 uppercase">
                      1. Chọn Mức Độ Địa Ngục (Áp dụng ngay — mọi thiết bị)
                    </div>
                    <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {GAME_HELL_TIERS.map((tier) => {
                        const on = hellState.tierId === tier.id;
                        return (
                          <button
                            key={tier.id}
                            type="button"
                            data-hell-tier-option={tier.id}
                            onClick={() => {
                              try { playClickSound(); } catch {}
                              const next = setGameHellTier(tier.id, gameId);
                              setHellState(next);
                              onSelectLevel?.(safeLevel, engine.getConfig(safeLevel));
                            }}
                            className={`p-2.5 rounded-xl border text-left cursor-pointer space-y-1 transition ${
                              on
                                ? 'bg-gradient-to-br from-rose-700/80 to-slate-950 border-amber-200 ring-1 ring-amber-300 text-white'
                                : 'bg-slate-900/85 border-white/15 text-slate-200 hover:border-rose-400/60'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 text-xs font-black">
                              <span className="truncate">{tier.emoji} {tier.name}</span>
                              <span className="text-[10px] text-amber-300 font-mono shrink-0">×{tier.rewardMult}</span>
                            </div>
                            <div className="text-[10px] text-slate-300 leading-snug line-clamp-2">{tier.descVi}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-black text-amber-200 uppercase">
                      2. Bật / Tắt 6 Lời Nguyền Cộng Dồn
                    </div>
                    <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                      {GAME_CURSE_MODIFIERS.map((c) => {
                        const on = hellState.curses.includes(c.id);
                        return (
                          <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                              try { playClickSound(); } catch {}
                              const next = toggleGameCurseModifier(c.id, gameId);
                              setHellState(next);
                              onSelectLevel?.(safeLevel, engine.getConfig(safeLevel));
                            }}
                            className={`p-2 rounded-xl border text-left cursor-pointer text-[11px] space-y-0.5 ${
                              on
                                ? 'bg-purple-900/65 border-amber-300 text-white'
                                : 'bg-slate-900/70 border-white/12 text-slate-300'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-1 font-black">
                              <span className="truncate">{c.emoji} {c.name}</span>
                              <span className="text-[9.5px] text-emerald-300 font-mono shrink-0">+{c.bonusMult}×</span>
                            </div>
                            <div className="text-[9.5px] text-slate-300/90 leading-tight line-clamp-2">{c.descVi}</div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="text-[11px] font-black text-cyan-200 uppercase">
                      3. Siêu Chướng Ngại Độc Quyền ({hellState.superHazards.length} bẫy đáng sợ)
                    </div>
                    <div data-even-grid="true" className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {hellState.superHazards.map((hz) => (
                        <div key={hz.id} className="p-2 rounded-xl bg-black/45 border border-rose-500/35 text-[11px] space-y-0.5">
                          <div className="font-black text-rose-200">{hz.icon} {hz.name}</div>
                          <div className="text-[10px] text-slate-300 leading-snug">{hz.counterVi}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-rose-950/60 border border-rose-400/50 flex flex-wrap items-center justify-between gap-2 text-[11px] font-black">
                    <span className="text-rose-100">
                      Tốc độ ×{hellState.speedMult} · Thời gian ×{hellState.timerMult} · Mật độ bẫy ×{hellState.hazardMult}
                    </span>
                    <span className="text-amber-300">Thưởng tổng: ×{hellState.rewardMult}</span>
                  </div>
                </div>
              ) : (
                <>

              {/* 10 Realm Tabs (2x5 even grid!) */}
              <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {LEVEL_REALMS_100.map((r, idx) => {
                  const isSel = idx === activeRealmIdx;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        try { playClickSound(); } catch {}
                        setActiveRealmIdx(idx);
                      }}
                      className={`px-2 py-1.5 rounded-xl border text-[10.5px] font-black flex items-center justify-between gap-1 cursor-pointer transition ${
                        isSel
                          ? r.isHell
                            ? 'bg-gradient-to-r from-rose-600 to-red-600 border-rose-200 text-white shadow'
                            : 'bg-gradient-to-r from-cyan-400 to-indigo-500 border-cyan-100 text-slate-950 shadow'
                          : 'bg-slate-900/80 border-white/12 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <span className="truncate">{r.emoji} {r.name}</span>
                      <span className="text-[9.5px] opacity-80 shrink-0">{r.min}–{r.max}</span>
                    </button>
                  );
                })}
              </div>

              {/* 10 Level Cards inside Selected Realm (2x5 / 5x2 even grid!) */}
              <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {realmLevels.map((lv) => {
                  const lCfg = engine.getConfig(lv);
                  const clearedInfo = progress.cleared?.[String(lv)];
                  const isActive = lv === safeLevel;
                  const stars = clearedInfo?.stars || 0;
                  return (
                    <button
                      key={lv}
                      type="button"
                      data-level100-item={lv}
                      onClick={() => {
                        choose(lv);
                        setPickerOpen(false);
                      }}
                      className={`relative p-2.5 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-1 ${
                        isActive
                          ? lCfg.isHell
                            ? 'bg-gradient-to-br from-rose-600 to-orange-600 border-amber-200 text-white shadow-lg'
                            : 'bg-gradient-to-br from-emerald-400 to-cyan-400 border-white text-slate-950 shadow-lg'
                          : clearedInfo
                            ? 'bg-emerald-950/55 border-emerald-400/40 text-white hover:bg-emerald-900/60'
                            : lCfg.isBoss
                              ? 'bg-rose-950/45 border-amber-400/45 text-white hover:bg-rose-900/55'
                              : 'bg-slate-900/80 border-white/12 text-slate-200 hover:bg-slate-800'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs sm:text-sm font-black tabular-nums">
                          Cấp {lv}
                        </span>
                        {lCfg.isBoss && (
                          <span className="text-[9px] font-black px-1.5 py-0.5 rounded-md bg-amber-400 text-slate-950">
                            BOSS
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between text-[10px] opacity-90">
                        <span className="font-bold">×{lCfg.rewardMult} quà</span>
                        <span className="inline-flex items-center gap-0.5 text-amber-300 font-black">
                          {stars > 0 ? (
                            <>
                              <Check className="w-3 h-3 text-emerald-300" />
                              {'★'.repeat(stars)}
                            </>
                          ) : (
                            <span className="opacity-50">{lCfg.isHell ? '💀' : '○'}</span>
                          )}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Quick Jumps: Cấp 1 Cơ Bản | Tiếp Theo | Cấp 50 Đại Sư | Cấp 100 Địa Ngục */}
              <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-white/10 text-[11px]">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { lv: 1, label: '🌱 Cấp 1 Cơ Bản' },
                    { lv: 50, label: '💎 Cấp 50 Đại Sư' },
                    { lv: 91, label: '💀 Cấp 91 Địa Ngục' },
                    { lv: 100, label: '🔥 Cấp 100 Tối Thượng' }
                  ].map((q) => (
                    <button
                      key={q.lv}
                      type="button"
                      onClick={() => {
                        choose(q.lv);
                        setPickerOpen(false);
                      }}
                      className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 font-black text-white cursor-pointer"
                    >
                      {q.label}
                    </button>
                  ))}
                </div>
                <span className="text-[10.5px] text-slate-300 font-semibold">
                  Độ khó hiện tại: ×{cfg.difficultyMult} • Thời gian: {cfg.timerSec}s
                </span>
              </div>
                </>
              )}
            </div>
          </div>,
          portalTarget || document.body
        )
      : null;

  return (
    <>
      {modalPortal}
      <div
        data-game-level100-bar={gameId}
        className={`inline-flex items-center gap-1 rounded-xl border border-white/15 bg-slate-950/80 ${
          compact ? 'px-1.5 py-0.5 text-[10px]' : 'px-2 py-1 text-[11px]'
        } text-white select-none shrink-0 ${className}`}
      >
        <button
          type="button"
          onClick={() => choose(safeLevel - 1)}
          disabled={safeLevel <= 1}
          className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          title="Giảm 1 cấp"
          aria-label="Cấp độ trước"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          data-level100-trigger="true"
          onClick={() => openModal('levels')}
          className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg border font-black cursor-pointer whitespace-nowrap transition ${realm.badgeCls}`}
          title={`Chọn 100 Cấp Độ (Cơ Bản -> Địa Ngục) • Đã vượt ${progress.clearedCount}/100`}
        >
          {cfg.isHell ? <Flame className="w-3 h-3 text-rose-300" /> : <Grid3X3 className="w-3 h-3 opacity-80" />}
          <span className="tabular-nums">Cấp {safeLevel}/100</span>
          <span className="hidden sm:inline">• {realm.emoji} {realm.name}</span>
          {cfg.isBoss && <span className="px-1 rounded bg-amber-400 text-slate-950 text-[9px]">BOSS</span>}
        </button>

        <button
          type="button"
          data-hell-mode-trigger="true"
          onClick={() => openModal('hell')}
          className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-lg border font-black cursor-pointer whitespace-nowrap transition ${
            hellState.isHellActive
              ? hellState.tier.badgeCls
              : 'bg-rose-950/60 hover:bg-rose-800/70 border-rose-400/50 text-rose-200'
          }`}
          title="Mở Chế Độ Địa Ngục, Lời Nguyền & Siêu Chướng Ngại"
        >
          <span>{hellState.isHellActive ? hellState.tier.emoji : '💀'}</span>
          <span className="hidden sm:inline">{hellState.isHellActive ? hellState.tier.shortName : 'Địa Ngục'}</span>
        </button>

        <button
          type="button"
          onClick={() => choose(safeLevel + 1)}
          disabled={safeLevel >= MAX_GAME_LEVEL}
          className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 disabled:opacity-35 flex items-center justify-center cursor-pointer"
          title="Tăng 1 cấp"
          aria-label="Cấp độ tiếp theo"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        {!compact && (
          <span className="hidden md:inline-flex items-center gap-0.5 pl-1 text-[10px] font-bold text-amber-300 tabular-nums">
            <Star className="w-3 h-3 fill-amber-300" />
            {progress.clearedCount}/100
          </span>
        )}
      </div>
    </>
  );
}
