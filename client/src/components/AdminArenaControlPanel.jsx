import React, { useState, useEffect, useMemo } from 'react';
import {
  Unlock,
  Lock,
  Save,
  RotateCcw,
  Gift,
  Gamepad2,
  Sliders,
  Users,
  ShieldCheck
} from 'lucide-react';
import {
  ARENA_TIERS,
  TOTAL_TIERS,
  STAGES_PER_TIER,
  TOTAL_STAGES,
  EXERCISE_MODES,
  BRAIN_GAMES,
  makeStageKey
} from '../services/superArenaEngine.js';
import { adminApi } from '../services/adminApi.js';

const DEFAULT_CFG = {
  unlockAllArenaStages: false,
  unlockAllMemoryStages: false,
  unlockedMaxTier: 1,
  unlockedStages: [],
  lockedStages: [],
  enabledGames: { tower: true, maze: true, treasure: true, pet: true, garden: true, brain_sprint: true, monopoly: true, dino_runner: true },
  enabledModes: { mcq: true, scramble: true, translate: true, write_hanzi: true, vi_to_build: true, image_guess: true },
  stagePassPct: 75,
  bossPassPct: 80,
  xpMultiplier: 1,
  coinsMultiplier: 1,
  defaultQuestionsPerRound: 10,
  enableAcademic2000: true,
  monopolyDefaultEdition: 'world4x30',
  tierOverrides: {},
  userOverrides: {}
};

export default function AdminArenaControlPanel({
  arenaConfig,
  usersList = [],
  isSaving = false,
  runLiveMutation
}) {
  const [draft, setDraft] = useState(() => ({
    ...DEFAULT_CFG,
    ...(arenaConfig || {}),
    enabledGames: { ...DEFAULT_CFG.enabledGames, ...(arenaConfig?.enabledGames || {}) },
    enabledModes: { ...DEFAULT_CFG.enabledModes, ...(arenaConfig?.enabledModes || {}) }
  }));
  const [scopeId, setScopeId] = useState('global');
  const [subSection, setSubSection] = useState('matrix'); // matrix | rules | users
  const [activeMatrixTier, setActiveMatrixTier] = useState(1);
  const [editUserId, setEditUserId] = useState(() => usersList[0]?.id || '');
  const [userForm, setUserForm] = useState({
    addXp: '',
    addCoins: '',
    unlockUpToTier: '1',
    petName: '',
    petXp: '',
    fertilizers: ''
  });

  useEffect(() => {
    if (arenaConfig && typeof arenaConfig === 'object') {
      setDraft({
        ...DEFAULT_CFG,
        ...arenaConfig,
        enabledGames: { ...DEFAULT_CFG.enabledGames, ...(arenaConfig.enabledGames || {}) },
        enabledModes: { ...DEFAULT_CFG.enabledModes, ...(arenaConfig.enabledModes || {}) },
        tierOverrides: { ...(arenaConfig.tierOverrides || {}) },
        userOverrides: { ...(arenaConfig.userOverrides || {}) }
      });
    }
  }, [arenaConfig]);

  useEffect(() => {
    if (!editUserId && usersList.length > 0) setEditUserId(usersList[0].id);
  }, [usersList, editUserId]);

  const unlockedSet = useMemo(() => new Set(draft.unlockedStages || []), [draft.unlockedStages]);
  const lockedSet = useMemo(() => new Set(draft.lockedStages || []), [draft.lockedStages]);

  const cycleStage = (tier, stage) => {
    const key = makeStageKey(tier, stage);
    const nextUn = new Set(unlockedSet);
    const nextLk = new Set(lockedSet);
    if (nextUn.has(key)) {
      nextUn.delete(key);
      nextLk.add(key);
    } else if (nextLk.has(key)) {
      nextLk.delete(key);
    } else {
      nextUn.add(key);
    }
    setDraft((prev) => ({ ...prev, unlockedStages: [...nextUn], lockedStages: [...nextLk] }));
  };

  const setWholeTierState = (tier, mode) => {
    const nextUn = new Set(unlockedSet);
    const nextLk = new Set(lockedSet);
    for (let s = 1; s <= STAGES_PER_TIER; s += 1) {
      const k = makeStageKey(tier, s);
      nextUn.delete(k);
      nextLk.delete(k);
      if (mode === 'unlock') nextUn.add(k);
      if (mode === 'lock') nextLk.add(k);
    }
    setDraft((prev) => ({ ...prev, unlockedStages: [...nextUn], lockedStages: [...nextLk] }));
  };

  const updateTierField = (tier, field, value) => {
    const tKey = String(tier);
    setDraft((prev) => ({
      ...prev,
      tierOverrides: {
        ...(prev.tierOverrides || {}),
        [tKey]: {
          ...(prev.tierOverrides?.[tKey] || {}),
          [field]: value
        }
      }
    }));
  };

  const handleSaveGlobalConfig = () => {
    runLiveMutation(
      () => adminApi.updateArenaConfig(draft),
      `✅ Đã lưu cấu hình Siêu Game & ${TOTAL_STAGES} Ải và phát LIVE tới toàn bộ hệ thống!`
    );
  };

  const handleMasterUnlock = (unlock) => {
    const label = scopeId === 'global'
      ? 'TOÀN BỘ HỆ THỐNG'
      : `@${usersList.find((u) => u.id === scopeId)?.username || scopeId}`;
    runLiveMutation(
      () =>
        adminApi.unlockAllArenaContent({
          targetId: scopeId,
          unlock,
          includeLevelsL1L6: true,
          includeArena300: true,
          includeArena40: true,
          includeMemory10: true
        }),
      unlock
        ? `🔓 Đã MỞ TẤT CẢ (L1–L6 + ${TOTAL_STAGES}/${TOTAL_STAGES} ải Arena + 10 cấp Lật Thẻ + ${BRAIN_GAMES.length} Game) cho ${label}!`
        : `🔒 Đã KHÓA LẠI theo lộ trình mặc định cho ${label}!`
    );
  };

  const handleApplyUserEdit = (e) => {
    e.preventDefault();
    if (!editUserId) return;
    const payload = {};
    if (userForm.addXp !== '') payload.addXp = Number(userForm.addXp) || 0;
    if (userForm.addCoins !== '') payload.addCoins = Number(userForm.addCoins) || 0;
    if (userForm.unlockUpToTier !== '') payload.unlockUpToTier = Number(userForm.unlockUpToTier) || 1;
    if (userForm.petName.trim()) payload.petName = userForm.petName.trim();
    if (userForm.petXp !== '') payload.petXp = Number(userForm.petXp) || 0;
    if (userForm.fertilizers !== '') payload.fertilizers = Number(userForm.fertilizers) || 0;
    const targetName = usersList.find((u) => u.id === editUserId)?.displayName || editUserId;
    runLiveMutation(
      () => adminApi.editUserArenaState(editUserId, payload),
      `✅ Đã cập nhật chỉ số Đấu Trường của ${targetName} (đồng bộ WS <1s)!`
    );
  };

  const handleQuickGift = (uid, displayName) => {
    runLiveMutation(
      () => adminApi.editUserArenaState(uid, { addXp: 500, addCoins: 500, fertilizers: 5 }),
      `🎁 Đã tặng +500 XP, +500 Xu & 5 Phân Bón cho ${displayName}!`
    );
  };

  const handleResetUserArena = (uid, displayName) => {
    if (!window.confirm(`Xác nhận đặt lại (RESET) toàn bộ tiến độ Siêu Game & ${TOTAL_STAGES} Ải của ${displayName}?`)) return;
    runLiveMutation(
      () => adminApi.editUserArenaState(uid, { resetAll: true, xp: 0, coins: 120, highestTier: 1 }),
      `♻️ Đã reset toàn bộ tiến độ Đấu Trường của ${displayName}!`
    );
  };

  const enabledGamesCount = BRAIN_GAMES.filter((g) => draft.enabledGames?.[g.id] !== false).length;
  const enabledModesCount = EXERCISE_MODES.filter((m) => draft.enabledModes?.[m.id] !== false).length;

  return (
    <div className="space-y-4 text-white">
      {/* 1. MASTER 1-TAP UNLOCK / LOCK SWITCHBOARD */}
      <div className="rounded-3xl border border-pink-400/35 bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 p-5 space-y-4 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-pink-500/25 border border-pink-400/40 text-[10.5px] font-black text-pink-200 uppercase">
              <Gamepad2 className="w-3.5 h-3.5" /> Admin Master Control • SQLite Live
            </div>
            <h2 className="text-xl font-black text-white mt-1">
              🎮 Quản Lý, Chỉnh Sửa & Mở Khóa Toàn Bộ Game & Bài Tập
            </h2>
            <p className="text-xs text-slate-300">
              Điều khiển 1 chạm toàn bộ <strong>L1–L6</strong>, <strong>{TOTAL_STAGES} Ải Siêu Trí Tuệ ({TOTAL_TIERS} Đại Cõi × {STAGES_PER_TIER} Ải)</strong>, <strong>10 Cấp Lật Thẻ 3D</strong>, {BRAIN_GAMES.length} Game & {EXERCISE_MODES.length} Dạng Bài Tập!
            </p>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={handleSaveGlobalConfig}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:brightness-110 text-white font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? 'Đang lưu...' : 'Lưu & Phát Live Ngay'}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3">
            <div className="text-[10px] text-slate-400">{TOTAL_STAGES} Ải Siêu Trí Tuệ</div>
            <div className={`text-sm font-black mt-0.5 ${draft.unlockAllArenaStages ? 'text-emerald-300' : 'text-amber-300'}`}>
              {draft.unlockAllArenaStages ? `🔓 ĐANG MỞ FULL ${TOTAL_STAGES}/${TOTAL_STAGES}` : `🔒 Mở sẵn ≤ Cấp ${draft.unlockedMaxTier}/${TOTAL_TIERS}`}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3">
            <div className="text-[10px] text-slate-400">Game Lật Thẻ 3D</div>
            <div className={`text-sm font-black mt-0.5 ${draft.unlockAllMemoryStages ? 'text-emerald-300' : 'text-slate-200'}`}>
              {draft.unlockAllMemoryStages ? '🔓 ĐANG MỞ 10/10' : '⚙️ Theo tiến độ'}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3">
            <div className="text-[10px] text-slate-400">{BRAIN_GAMES.length} Siêu Game / {EXERCISE_MODES.length} Bài Tập</div>
            <div className="text-sm font-black mt-0.5 text-cyan-300">{enabledGamesCount}/{BRAIN_GAMES.length} Game • {enabledModesCount}/{EXERCISE_MODES.length} Bài</div>
          </div>
          <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-3">
            <div className="text-[10px] text-slate-400">Luật đậu / Hệ số thưởng</div>
            <div className="text-sm font-black mt-0.5 text-pink-300">{draft.stagePassPct}% (Boss {draft.bossPassPct}%) • XP×{draft.xpMultiplier}</div>
          </div>
        </div>

        {/* 1-Tap Scope Selector & Master Buttons */}
        <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
          <select
            value={scopeId}
            onChange={(e) => setScopeId(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-950 border border-cyan-500/40 text-cyan-200 text-xs font-black cursor-pointer"
          >
            <option value="global">🌐 Toàn Bộ Hệ Thống (Mọi Tài Khoản)</option>
            {usersList.map((u) => (
              <option key={u.id} value={u.id}>
                👤 {u.displayName} (@{u.username}){u.role === 'admin' ? ' [ADMIN]' : ''}
              </option>
            ))}
          </select>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleMasterUnlock(true)}
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 shadow cursor-pointer disabled:opacity-50"
          >
            <Unlock className="w-4 h-4" />
            <span>MỞ TẤT CẢ CẤP KHÓA (L1–L6 + {TOTAL_STAGES} Ải + 10 Lật Thẻ)</span>
          </button>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleMasterUnlock(false)}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-rose-400/45 text-rose-200 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Lock className="w-4 h-4" />
            <span>Khóa Lại Theo Lộ Trình</span>
          </button>
        </div>

        {/* Sub-Section Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'matrix', icon: ShieldCheck, label: `Ma Trận ${TOTAL_TIERS} Cõi × ${STAGES_PER_TIER} Ải (${TOTAL_STAGES} Ải)` },
            { id: 'rules', icon: Sliders, label: `${BRAIN_GAMES.length} Game, ${EXERCISE_MODES.length} Bài Tập & Luật Chơi` },
            { id: 'users', icon: Users, label: 'Chỉnh Sửa Từng Học Viên' }
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSubSection(t.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black border inline-flex items-center gap-1.5 cursor-pointer ${
                  subSection === t.id
                    ? 'bg-pink-500 text-white border-pink-300'
                    : 'bg-white/10 text-slate-200 border-white/15 hover:bg-white/15'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* SECTION A: 10-REALM × 30-STAGE (300-STAGE) MATRIX + EDITABLE TIER PARAMS */}
      {subSection === 'matrix' && (
        <div className="rounded-3xl border border-white/15 bg-slate-900 p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <label className="inline-flex items-center gap-2 font-black text-emerald-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isSaving}
                  checked={Boolean(draft.unlockAllArenaStages)}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    const nextDraft = { ...draft, unlockAllArenaStages: nextVal };
                    setDraft(nextDraft);
                    runLiveMutation(
                      () => adminApi.updateArenaConfig(nextDraft),
                      nextVal ? `🔓 Đã MỞ TỰ DO toàn bộ ${TOTAL_STAGES}/${TOTAL_STAGES} ải ngay lập tức!` : '🔒 Đã tắt mở tự do 300 ải!'
                    );
                  }}
                  className="w-4 h-4 accent-emerald-500"
                />
                <span>Mở tự do toàn bộ {TOTAL_STAGES}/{TOTAL_STAGES} ải</span>
              </label>

              <label className="inline-flex items-center gap-2 font-black text-cyan-200 cursor-pointer">
                <input
                  type="checkbox"
                  disabled={isSaving}
                  checked={Boolean(draft.unlockAllMemoryStages)}
                  onChange={(e) => {
                    const nextVal = e.target.checked;
                    const nextDraft = { ...draft, unlockAllMemoryStages: nextVal };
                    setDraft(nextDraft);
                    runLiveMutation(
                      () => adminApi.updateArenaConfig(nextDraft),
                      nextVal ? '🔓 Đã MỞ TỰ DO 10/10 cấp Lật Thẻ 3D!' : '🔒 Đã tắt mở tự do Lật Thẻ 3D!'
                    );
                  }}
                  className="w-4 h-4 accent-cyan-500"
                />
                <span>Mở tự do 10/10 cấp Lật Thẻ 3D</span>
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-bold text-slate-300">Mở sẵn tới Cấp:</span>
              {Array.from({ length: TOTAL_TIERS }, (_, idx) => idx + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    const nextDraft = { ...draft, unlockedMaxTier: n };
                    setDraft(nextDraft);
                    runLiveMutation(
                      () => adminApi.updateArenaConfig(nextDraft),
                      `🔓 Đã mở sẵn Đấu Trường tới Đại Cõi Cấp ${n}/${TOTAL_TIERS}!`
                    );
                  }}
                  className={`w-7 h-7 rounded-lg font-black border cursor-pointer disabled:opacity-50 ${
                    Number(draft.unlockedMaxTier) === n
                      ? 'bg-cyan-500 text-slate-950 border-white'
                      : 'bg-white/10 text-slate-200 border-white/15'
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <div className="text-[11px] text-slate-400">
            Chọn Đại Cõi (1–10) bên dưới rồi bấm vào từng ải (1–30) để xoay vòng: <strong className="text-emerald-300">🔓 Ép Mở</strong> → <strong className="text-rose-300">🔒 Ép Khóa</strong> → <strong className="text-slate-200">⚙️ Mặc định</strong>. Xong bấm <strong>“Lưu & Phát Live Ngay”</strong>.
          </div>

          {/* 10-Realm Switcher Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {ARENA_TIERS.map((t) => {
              const startN = (t.tier - 1) * STAGES_PER_TIER + 1;
              const endN = t.tier * STAGES_PER_TIER;
              const active = activeMatrixTier === t.tier;
              return (
                <button
                  key={t.tier}
                  type="button"
                  onClick={() => setActiveMatrixTier(t.tier)}
                  className={`rounded-2xl border p-2.5 text-left cursor-pointer transition-colors ${
                    active
                      ? 'bg-indigo-950/90 border-cyan-400 text-white shadow-lg'
                      : 'bg-slate-950/75 border-white/10 text-slate-300 hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-sm font-black">{t.emoji} Cấp {t.tier}</span>
                    <span className="text-[10px] font-bold text-amber-300">#{startN}–{endN}</span>
                  </div>
                  <div className="text-[11px] font-bold truncate mt-0.5">{t.name}</div>
                </button>
              );
            })}
          </div>

          {/* Active Realm 30-Stage Matrix & Editable Metadata */}
          {(() => {
            const t = ARENA_TIERS.find((x) => x.tier === activeMatrixTier) || ARENA_TIERS[0];
            const ov = draft.tierOverrides?.[String(t.tier)] || {};
            return (
              <div className="rounded-2xl border border-white/15 bg-slate-950/75 p-3.5 sm:p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className={`px-2.5 py-1 rounded-xl bg-gradient-to-r ${t.gradient} text-xs font-black text-white`}>
                      {t.emoji} Đại Cõi {t.tier} • Ải {(t.tier - 1) * STAGES_PER_TIER + 1}–{t.tier * STAGES_PER_TIER}
                    </span>
                    <span className="text-xs text-slate-400">{t.subtitle}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px]">
                    <button type="button" onClick={() => setWholeTierState(t.tier, 'unlock')} className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold cursor-pointer">🔓 Mở 30 ải</button>
                    <button type="button" onClick={() => setWholeTierState(t.tier, 'lock')} className="px-2.5 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold cursor-pointer">🔒 Khóa 30 ải</button>
                    <button type="button" onClick={() => setWholeTierState(t.tier, 'default')} className="px-2.5 py-1 rounded-lg bg-white/10 text-slate-300 font-bold cursor-pointer">↺ Mặc định</button>
                  </div>
                </div>

                {/* 30 Stage Toggles (5×6 symmetric grid on desktop, 3×10 on mobile) */}
                <div data-even-grid="true" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                  {Array.from({ length: STAGES_PER_TIER }, (_, idx) => idx + 1).map((s) => {
                    const key = makeStageKey(t.tier, s);
                    const globalN = (t.tier - 1) * STAGES_PER_TIER + s;
                    const isUn = unlockedSet.has(key);
                    const isLk = lockedSet.has(key);
                    const autoOpen = draft.unlockAllArenaStages || (Number(draft.unlockedMaxTier) > 1 && t.tier <= Number(draft.unlockedMaxTier));
                    const isGrandBoss = s === STAGES_PER_TIER;
                    const isMidBoss = !isGrandBoss && s % 5 === 0;
                    const cls = isLk
                      ? 'bg-rose-500/25 border-rose-400 text-rose-100'
                      : isUn || autoOpen
                        ? isGrandBoss
                          ? 'bg-amber-500/25 border-amber-300 text-amber-100'
                          : 'bg-emerald-500/20 border-emerald-400/70 text-emerald-100'
                        : 'bg-slate-900 border-white/15 text-slate-300';
                    const label = isLk ? '🔒 Ép Khóa' : isUn ? '🔓 Ép Mở' : autoOpen ? '🔓 Global' : '⚙️ Mặc định';
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => cycleStage(t.tier, s)}
                        className={`rounded-xl border p-2 text-center cursor-pointer transition-colors ${cls}`}
                      >
                        <div className="text-[11px] font-black">
                          {isGrandBoss ? `👑 #${globalN}` : isMidBoss ? `⚔️ #${globalN}` : `#${globalN} (Ải ${s})`}
                        </div>
                        <div className="text-[9.5px] font-bold mt-0.5">{label}</div>
                      </button>
                    );
                  })}
                </div>

                {/* Editable Tier Metadata */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs pt-2 border-t border-white/10">
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Tên Đại Cõi</span>
                    <input
                      type="text"
                      value={ov.name ?? t.name}
                      onChange={(e) => updateTierField(t.tier, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-white font-bold text-xs"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Số câu cơ bản / ải</span>
                    <input
                      type="number"
                      min={3}
                      max={25}
                      value={ov.questionsPerStage ?? t.questionsPerStage}
                      onChange={(e) => updateTierField(t.tier, 'questionsPerStage', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-cyan-200 font-bold text-xs"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">XP / câu đúng</span>
                    <input
                      type="number"
                      min={5}
                      max={500}
                      value={ov.xpPerCorrect ?? t.xpPerCorrect}
                      onChange={(e) => updateTierField(t.tier, 'xpPerCorrect', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-amber-200 font-bold text-xs"
                    />
                  </label>
                  <label className="space-y-0.5">
                    <span className="text-[10px] text-slate-400">Thưởng XP qua ải</span>
                    <input
                      type="number"
                      min={10}
                      max={5000}
                      value={ov.stageBonusXp ?? t.stageBonusXp}
                      onChange={(e) => updateTierField(t.tier, 'stageBonusXp', Number(e.target.value))}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-white/15 text-emerald-200 font-bold text-xs"
                    />
                  </label>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* SECTION B: 7 GAMES, 6 MODES & DYNAMIC SCORING RULES */}
      {subSection === 'rules' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-3xl border border-white/15 bg-slate-900 p-4 sm:p-5 space-y-3">
            <h3 className="text-sm font-black text-cyan-300 uppercase">🎮 Bật / Tắt {BRAIN_GAMES.length} Siêu Game Vũ Trụ</h3>
            {BRAIN_GAMES.map((g) => {
              const on = draft.enabledGames?.[g.id] !== false;
              return (
                <div key={g.id} className="rounded-xl bg-slate-950/75 border border-white/10 p-3 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="text-2xl">{g.emoji}</span>
                    <div className="truncate">
                      <div className="text-xs font-black text-white truncate">{g.name}</div>
                      <div className="text-[10.5px] text-slate-400 truncate">{g.desc}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={() => {
                      const nextOn = !on;
                      const nextDraft = { ...draft, enabledGames: { ...draft.enabledGames, [g.id]: nextOn } };
                      setDraft(nextDraft);
                      runLiveMutation(
                        () => adminApi.updateArenaConfig(nextDraft),
                        `${nextOn ? '🔓 Đã MỞ' : '🔒 Đã KHÓA'} game "${g.name}" trên Production!`
                      );
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-black border shrink-0 cursor-pointer disabled:opacity-50 ${
                      on ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-rose-500/25 border-rose-400 text-rose-200'
                    }`}
                  >
                    {on ? '🔓 ĐANG MỞ' : '🔒 ĐANG KHÓA'}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="space-y-4">
            <div className="rounded-3xl border border-white/15 bg-slate-900 p-4 sm:p-5 space-y-3">
              <h3 className="text-sm font-black text-pink-300 uppercase">📝 Bật / Tắt 6 Siêu Bài Tập</h3>
              {EXERCISE_MODES.map((m) => {
                const on = draft.enabledModes?.[m.id] !== false;
                return (
                  <div key={m.id} className="rounded-xl bg-slate-950/75 border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-xl">{m.emoji}</span>
                      <span className="text-xs font-black text-white truncate">{m.name}</span>
                    </div>
                    <button
                      type="button"
                      disabled={isSaving}
                      onClick={() => {
                        const nextOn = !on;
                        const nextDraft = { ...draft, enabledModes: { ...draft.enabledModes, [m.id]: nextOn } };
                        setDraft(nextDraft);
                        runLiveMutation(
                          () => adminApi.updateArenaConfig(nextDraft),
                          `${nextOn ? '🔓 Đã MỞ' : '🔒 Đã KHÓA'} dạng bài "${m.name}" trên Production!`
                        );
                      }}
                      className={`px-3 py-1 rounded-xl text-[11px] font-black border shrink-0 cursor-pointer disabled:opacity-50 ${
                        on ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200' : 'bg-rose-500/25 border-rose-400 text-rose-200'
                      }`}
                    >
                      {on ? '🔓 MỞ' : '🔒 KHÓA'}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="rounded-3xl border border-white/15 bg-slate-900 p-4 sm:p-5 space-y-3">
              <h3 className="text-sm font-black text-amber-300 uppercase">⚙️ Luật Chơi & Hệ Số Thưởng Toàn Hệ Thống</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">% Đậu ải thường</span>
                  <input type="number" min={30} max={100} value={draft.stagePassPct} onChange={(e) => setDraft((p) => ({ ...p, stagePassPct: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-emerald-300" />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">% Đậu Boss Đại Cõi</span>
                  <input type="number" min={30} max={100} value={draft.bossPassPct} onChange={(e) => setDraft((p) => ({ ...p, bossPassPct: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-rose-300" />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">Số câu mặc định</span>
                  <input type="number" min={3} max={25} value={draft.defaultQuestionsPerRound} onChange={(e) => setDraft((p) => ({ ...p, defaultQuestionsPerRound: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-cyan-300" />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">Hệ số nhân XP (×)</span>
                  <input type="number" step={0.5} min={0.5} max={10} value={draft.xpMultiplier} onChange={(e) => setDraft((p) => ({ ...p, xpMultiplier: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-amber-300" />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">Hệ số nhân Xu (×)</span>
                  <input type="number" step={0.5} min={0.5} max={10} value={draft.coinsMultiplier} onChange={(e) => setDraft((p) => ({ ...p, coinsMultiplier: Number(e.target.value) }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-yellow-300" />
                </label>
                <label className="space-y-1">
                  <span className="text-[11px] text-slate-300">Bàn Cờ Tỉ Phú mặc định</span>
                  <select
                    value={draft.monopolyDefaultEdition || 'world4x30'}
                    onChange={(e) => setDraft((p) => ({ ...p, monopolyDefaultEdition: e.target.value }))}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-950 border border-white/15 font-black text-emerald-300"
                  >
                    <option value="world4x30">🌏 Thế Giới 4×30 (120 QG)</option>
                    <option value="grand300">🚀 Hành Trình 300 Ô</option>
                    <option value="classic28">🎲 Cổ Điển 28 Ô</option>
                  </select>
                </label>
              </div>
              <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2">
                <div className="text-xs">
                  <div className="font-black text-white">🎓 Kho +2,000 Bài Tập: Mẫu Giáo → Tiến Sĩ</div>
                  <div className="text-[10.5px] text-slate-400">250 câu tuyển chọn × 8 cấp học thuật (Anh &amp; Trung)</div>
                </div>
                <button
                  type="button"
                  disabled={isSaving}
                  onClick={() => {
                    const nextOn = !(draft.enableAcademic2000 !== false);
                    const nextDraft = { ...draft, enableAcademic2000: nextOn };
                    setDraft(nextDraft);
                    runLiveMutation(
                      () => adminApi.updateArenaConfig(nextDraft),
                      `${nextOn ? '🔓 Đã MỞ' : '🔒 Đã KHÓA'} Kho +2,000 Bài Tập Mẫu Giáo → Tiến Sĩ!`
                    );
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-black border shrink-0 cursor-pointer disabled:opacity-50 ${
                    draft.enableAcademic2000 !== false
                      ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                      : 'bg-rose-500/25 border-rose-400 text-rose-200'
                  }`}
                >
                  {draft.enableAcademic2000 !== false ? '🔓 ĐANG BẬT' : '🔒 TẠM ẨN'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION C: PER-USER ARENA EDITOR & QUICK ACTIONS */}
      {subSection === 'users' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <form onSubmit={handleApplyUserEdit} className="lg:col-span-5 rounded-3xl border border-white/15 bg-slate-900 p-5 space-y-3">
            <h3 className="text-sm font-black text-cyan-300 uppercase">✏️ Chỉnh Sửa Chỉ Số 1 Tài Khoản (Sync &lt;1s)</h3>
            <label className="block space-y-1 text-xs">
              <span className="text-slate-300">Chọn tài khoản</span>
              <select
                value={editUserId}
                onChange={(e) => setEditUserId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-cyan-500/40 text-white font-bold"
              >
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.displayName} (@{u.username})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <label className="space-y-1">
                <span className="text-slate-300">Cộng / Trừ XP</span>
                <input type="number" placeholder="VD: 500" value={userForm.addXp} onChange={(e) => setUserForm((f) => ({ ...f, addXp: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-amber-200 font-bold" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">Cộng / Trừ Xu 🪙</span>
                <input type="number" placeholder="VD: 300" value={userForm.addCoins} onChange={(e) => setUserForm((f) => ({ ...f, addCoins: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-yellow-200 font-bold" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">Mở khóa tới Cấp (1–{TOTAL_TIERS})</span>
                <select value={userForm.unlockUpToTier} onChange={(e) => setUserForm((f) => ({ ...f, unlockUpToTier: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-emerald-200 font-bold">
                  {Array.from({ length: TOTAL_TIERS }, (_, idx) => idx + 1).map((n) => <option key={n} value={n}>Mở tới Cấp {n}</option>)}
                </select>
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">Phân bón vườn ✨</span>
                <input type="number" min={0} max={999} placeholder="Giữ nguyên" value={userForm.fertilizers} onChange={(e) => setUserForm((f) => ({ ...f, fertilizers: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-emerald-200 font-bold" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">Đổi tên thú cưng</span>
                <input type="text" placeholder="Giữ nguyên" value={userForm.petName} onChange={(e) => setUserForm((f) => ({ ...f, petName: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-pink-200 font-bold" />
              </label>
              <label className="space-y-1">
                <span className="text-slate-300">Đặt XP thú cưng</span>
                <input type="number" min={0} placeholder="2500 = Rồng Thần" value={userForm.petXp} onChange={(e) => setUserForm((f) => ({ ...f, petXp: e.target.value }))} className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-pink-200 font-bold" />
              </label>
            </div>

            <button
              type="submit"
              disabled={isSaving || !editUserId}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white font-black text-xs shadow cursor-pointer disabled:opacity-50"
            >
              💾 Áp Dụng & Đẩy Tới Thiết Bị Học Viên
            </button>
          </form>

          <div className="lg:col-span-7 rounded-3xl border border-white/15 bg-slate-900 p-4 sm:p-5 space-y-2.5">
            <h3 className="text-sm font-black text-amber-300 uppercase">👥 Thao Tác Nhanh Theo Tài Khoản ({usersList.length})</h3>
            <div className="space-y-2 max-h-[380px] overflow-y-auto pr-1">
              {usersList.map((u) => {
                const ov = draft.userOverrides?.[u.id];
                return (
                  <div key={u.id} className="rounded-2xl bg-slate-950/75 border border-white/10 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="min-w-0">
                      <div className="font-black text-white truncate">
                        {u.displayName} <span className="text-slate-400 font-normal">@{u.username}</span>
                      </div>
                      <div className="text-[10.5px] text-cyan-300">
                        {ov?.unlockAllArenaStages ? `🔓 Đang mở full ${TOTAL_STAGES} ải (riêng)` : ov?.unlockedMaxTier > 1 ? `🔓 Mở tới Cấp ${ov.unlockedMaxTier}/${TOTAL_TIERS}` : '⚙️ Theo cấu hình chung'}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => runLiveMutation(() => adminApi.unlockAllArenaContent({ targetId: u.id, unlock: true, includeArena300: true }), `🔓 Đã mở full ${TOTAL_STAGES} ải cho ${u.displayName}!`)}
                        className="px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 font-bold text-[11px] cursor-pointer"
                      >
                        🔓 Full {TOTAL_STAGES} ải
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleQuickGift(u.id, u.displayName)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-400/40 text-amber-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Gift className="w-3 h-3" /> +500 XP/Xu
                      </button>
                      <button
                        type="button"
                        disabled={isSaving}
                        onClick={() => handleResetUserArena(u.id, u.displayName)}
                        className="px-2 py-1 rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 font-bold text-[11px] inline-flex items-center gap-1 cursor-pointer"
                        title="Reset tiến độ Arena"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
