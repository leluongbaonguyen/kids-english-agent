import React, { useState, useEffect, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Flame, Grid3X3, Star, X, Check } from 'lucide-react';
import {
  LEVEL_REALMS_100,
  MAX_GAME_LEVEL,
  getGameLevelEngine,
  subscribeGameLevelUpdates
} from '../../services/gameLevelSystem.js';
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
  const [pickerOpen, setPickerOpen] = useState(false);
  const [activeRealmIdx, setActiveRealmIdx] = useState(() =>
    Math.min(LEVEL_REALMS_100.length - 1, Math.floor((engine.clampLevel(level || progress.currentLevel) - 1) / 10))
  );
  const { portalTarget } = useActiveGameFullscreen();

  useEffect(() => {
    const refresh = () => setProgress(engine.getProgress());
    refresh();
    return subscribeGameLevelUpdates(refresh);
  }, [engine]);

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

  const openModal = () => {
    try { playClickSound(); } catch {}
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
              className="quiz-fit-modal-frame uni-ornate-frame w-full max-w-2xl rounded-[24px] bg-[#121633] border border-cyan-400/40 p-3 sm:p-4 text-white space-y-3 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-full bg-rose-500/25 border border-rose-400/50 text-rose-200 text-[10px] font-black">
                      100 CẤP ĐỘ • CƠ BẢN → ĐỊA NGỤC 💀
                    </span>
                    <span className="text-[11px] font-bold text-amber-300">
                      ⭐ {progress.totalStars}/300 • Đã vượt {progress.clearedCount}/100
                    </span>
                  </div>
                  <h3 className="text-sm sm:text-base font-black text-white truncate mt-0.5">
                    {engine.title} — Chọn Cấp Độ (1–100)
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
          onClick={openModal}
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
