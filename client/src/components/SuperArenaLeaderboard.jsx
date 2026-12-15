import React, { useState, useEffect, useCallback } from 'react';
import {
  ARENA_TIERS,
  getPetEvolution,
  getRankTitleForTier,
  computeUnlockedAchievements
} from '../services/superArenaEngine.js';
import {
  fetchArenaLeaderboard,
  reportArenaStatsToServer
} from '../services/superArenaStorage.js';
import { playClickSound } from '../utils/gameAudio.js';

const SORT_OPTIONS = [
  { id: 'xp', label: '⚡ Điểm XP' },
  { id: 'stages', label: '🗺️ Số Ải Vượt' },
  { id: 'accuracy', label: '🎯 Độ Chính Xác' },
  { id: 'streak', label: '🔥 Chuỗi Thắng' },
  { id: 'solved', label: '✅ Tổng Câu Đúng' }
];

export default function SuperArenaLeaderboard({ arenaState }) {
  const [sortBy, setSortBy] = useState('xp');
  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);

  const loadLeaderboard = useCallback(async (sort = sortBy, pushFirst = false) => {
    setLoading(true);
    try {
      if (pushFirst && arenaState) {
        setSyncing(true);
        await reportArenaStatsToServer(arenaState);
        setSyncing(false);
      }
      const data = await fetchArenaLeaderboard(sort);
      setBoard(data);
    } finally {
      setLoading(false);
      setSyncing(false);
    }
  }, [sortBy, arenaState]);

  useEffect(() => {
    loadLeaderboard(sortBy, true);
  }, [sortBy, loadLeaderboard]);

  const achievements = computeUnlockedAchievements(arenaState || {});
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const petEvo = getPetEvolution(arenaState?.pet?.xp || 0);
  const myTitle = getRankTitleForTier(arenaState?.highestTier || 1, arenaState?.xp || 0);
  const myStagesCleared = Object.values(arenaState?.clearedStages || {}).filter((s) => s?.passed).length;
  const myAccuracy =
    arenaState?.totalSolved > 0 ? Math.round((arenaState.totalCorrect / arenaState.totalSolved) * 100) : 0;

  const entries = board?.entries || [];
  const top3 = entries.slice(0, 3);

  return (
    <div className="space-y-6 text-white">
      {/* My Rank & Summary Card */}
      <div className="rounded-3xl border border-amber-400/35 bg-gradient-to-r from-indigo-950 via-purple-950/90 to-pink-950/85 p-5 sm:p-6 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-400 to-pink-500 flex flex-col items-center justify-center shadow-lg shrink-0">
              <span className="text-[10px] font-black uppercase text-slate-950">Hạng</span>
              <span className="text-2xl font-black text-slate-950 leading-none">
                #{board?.myRank || 1}
              </span>
            </div>
            <div>
              <div className="text-xs font-bold text-amber-300">
                🏆 Danh hiệu hiện tại • {myTitle}
              </div>
              <h3 className="text-xl sm:text-2xl font-black text-white">
                {board?.myEntry?.displayName || 'Hồ Sơ Của Bạn'}{' '}
                <span className="text-sm font-bold text-cyan-300">
                  ({petEvo.emoji} {arenaState?.pet?.name || 'Bông Sao'})
                </span>
              </h3>
              <div className="text-xs text-slate-300 mt-0.5">
                Xếp hạng trên tổng số <strong>{board?.totalAccounts || entries.length || 1}</strong> tài khoản toàn hệ thống
                {board?.offline && ' (Đang xem offline — tự đồng bộ khi có mạng)'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              playClickSound();
              loadLeaderboard(sortBy, true);
            }}
            disabled={syncing || loading}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-xs sm:text-sm font-black text-white shadow cursor-pointer disabled:opacity-50"
          >
            {syncing ? '⚡ Đang đồng bộ...' : '🔄 Đồng Bộ & Cập Nhật BXH'}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mt-5">
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Tổng XP</div>
            <div className="text-lg font-black text-amber-300">{(arenaState?.xp || 0).toLocaleString()}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Cấp Mở Khóa</div>
            <div className="text-lg font-black text-pink-300">Cấp {arenaState?.highestTier || 1}/8</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Ải Đã Vượt</div>
            <div className="text-lg font-black text-emerald-300">{myStagesCleared}/40</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Độ Chính Xác</div>
            <div className="text-lg font-black text-cyan-300">{myAccuracy}%</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Chuỗi Kỷ Lục</div>
            <div className="text-lg font-black text-orange-300">🔥 {arenaState?.bestStreak || 0}</div>
          </div>
          <div className="rounded-2xl bg-white/10 border border-white/15 p-3">
            <div className="text-[11px] text-slate-300">Huy Hiệu</div>
            <div className="text-lg font-black text-yellow-300">🏅 {unlockedCount}/{achievements.length}</div>
          </div>
        </div>
      </div>

      {/* Top 3 Cute Podium */}
      {top3.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {top3.map((e, idx) => {
            const medals = ['🥇 HẠNG 1', '🥈 HẠNG 2', '🥉 HẠNG 3'];
            const cardGrads = [
              'from-amber-500/25 via-yellow-500/15 to-slate-900 border-amber-300/60',
              'from-slate-300/20 via-indigo-900/40 to-slate-900 border-slate-300/50',
              'from-orange-500/20 via-amber-900/30 to-slate-900 border-orange-400/50'
            ];
            const tMeta = ARENA_TIERS.find((t) => t.tier === e.highestTier) || ARENA_TIERS[0];
            return (
              <div
                key={e.userId}
                className={`rounded-3xl border-2 bg-gradient-to-br ${cardGrads[idx]} p-4 sm:p-5 shadow-lg ${
                  e.isMe ? 'ring-2 ring-cyan-400' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-black/35 text-xs font-black text-amber-200">
                    {medals[idx]}
                  </span>
                  <span className="text-xs font-bold text-cyan-200">
                    {tMeta.emoji} Cấp {e.highestTier}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-3">
                  <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center text-2xl shrink-0">
                    {e.petEmoji || e.avatar || '🌟'}
                  </div>
                  <div className="min-w-0">
                    <div className="font-black text-base text-white truncate">
                      {e.displayName} {e.isMe && <span className="text-xs text-cyan-300">(Bạn)</span>}
                    </div>
                    <div className="text-xs text-amber-200/90 truncate">{e.rankTitle}</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                  <div className="rounded-xl bg-black/30 py-1.5 px-1">
                    <div className="text-[10px] text-slate-300">XP</div>
                    <div className="text-xs font-black text-amber-300">{(e.arenaXp || 0).toLocaleString()}</div>
                  </div>
                  <div className="rounded-xl bg-black/30 py-1.5 px-1">
                    <div className="text-[10px] text-slate-300">Ải</div>
                    <div className="text-xs font-black text-emerald-300">{e.stagesCleared}/40</div>
                  </div>
                  <div className="rounded-xl bg-black/30 py-1.5 px-1">
                    <div className="text-[10px] text-slate-300">Chính xác</div>
                    <div className="text-xs font-black text-cyan-300">{e.accuracyPct}%</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Full Multi-Account Ranking Table */}
      <div className="rounded-3xl border border-white/15 bg-slate-900/95 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h4 className="text-base sm:text-lg font-black text-white">
              📊 Bảng Xếp Hạng Toàn Bộ Tài Khoản ({entries.length} tài khoản)
            </h4>
            <p className="text-xs text-slate-400">
              Cập nhật trực tiếp từ máy chủ tài khoản • Bao gồm mọi học viên & quản trị viên đang hoạt động
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playClickSound();
                  setSortBy(opt.id);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                  sortBy === opt.id
                    ? 'bg-gradient-to-r from-cyan-500 to-indigo-600 text-white border-cyan-300'
                    : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/15'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {loading && entries.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">⏳ Đang tải bảng xếp hạng đa tài khoản...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-white/15 text-slate-300 text-[11px] uppercase">
                  <th className="py-2.5 px-2">Hạng</th>
                  <th className="py-2.5 px-2">Tài Khoản & Danh Hiệu</th>
                  <th className="py-2.5 px-2 text-right">XP</th>
                  <th className="py-2.5 px-2 text-center">Cấp / Ải</th>
                  <th className="py-2.5 px-2 text-center">Đúng (%)</th>
                  <th className="py-2.5 px-2 text-center">Chuỗi</th>
                  <th className="py-2.5 px-2 text-center">Thú Cưng</th>
                  <th className="py-2.5 px-2 text-center">Game (🏰/🧭/🏴‍☠️/🌳)</th>
                  <th className="py-2.5 px-2 text-center">Huy Hiệu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {entries.map((row) => {
                  const tMeta = ARENA_TIERS.find((t) => t.tier === row.highestTier) || ARENA_TIERS[0];
                  return (
                    <tr
                      key={row.userId}
                      className={
                        row.isMe
                          ? 'bg-cyan-500/15 font-bold'
                          : 'hover:bg-white/5'
                      }
                    >
                      <td className="py-2.5 px-2 font-black whitespace-nowrap">
                        {row.rank === 1 ? '🥇 #1' : row.rank === 2 ? '🥈 #2' : row.rank === 3 ? '🥉 #3' : `#${row.rank}`}
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-bold text-white flex items-center gap-1.5">
                          <span>{row.displayName}</span>
                          {row.isMe && (
                            <span className="px-1.5 py-0.5 rounded bg-cyan-500/30 text-[10px] font-black text-cyan-200">
                              BẠN
                            </span>
                          )}
                          {row.role === 'admin' && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500/25 text-[10px] font-black text-amber-200">
                              ADMIN
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          @{row.username} • {row.rankTitle}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 text-right font-black text-amber-300 whitespace-nowrap">
                        {(row.arenaXp || 0).toLocaleString()}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-lg bg-indigo-500/25 text-indigo-200 font-bold text-xs">
                          {tMeta.emoji} T{row.highestTier} • {row.stagesCleared}/40
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span className="text-emerald-300 font-bold">{row.totalCorrect}/{row.totalSolved}</span>{' '}
                        <span className="text-cyan-300 text-xs">({row.accuracyPct}%)</span>
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-orange-300 whitespace-nowrap">
                        🔥 {row.bestStreak}
                      </td>
                      <td className="py-2.5 px-2 text-center whitespace-nowrap">
                        <span>{row.petEmoji}</span>{' '}
                        <span className="text-xs text-pink-200">C{row.petStage}</span>
                      </td>
                      <td className="py-2.5 px-2 text-center text-xs text-slate-200 whitespace-nowrap">
                        🏰{row.towerBestFloor} • 🧭{row.mazesEscaped} • 🏴‍☠️{row.treasuresFound} • 🌳{row.gardenTrees}
                      </td>
                      <td className="py-2.5 px-2 text-center font-bold text-yellow-300 whitespace-nowrap">
                        🏅 {row.badgesCount}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 16 Achievements Showcase */}
      <div className="rounded-3xl border border-white/15 bg-slate-900/95 p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div>
            <h4 className="text-base sm:text-lg font-black text-white">
              🏅 Bộ Sưu Tập 16 Thành Tích Siêu Trí Tuệ ({unlockedCount}/{achievements.length})
            </h4>
            <p className="text-xs text-slate-400">
              Hoàn thành các thử thách để mở khóa huy hiệu vĩnh viễn và tăng thứ hạng tài khoản!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {achievements.map((ach) => (
            <div
              key={ach.id}
              className={`rounded-2xl border p-3.5 transition-all ${
                ach.unlocked
                  ? 'bg-gradient-to-br from-amber-500/20 to-indigo-900/40 border-amber-400/50 text-white'
                  : 'bg-slate-950/60 border-white/10 text-slate-400 opacity-75'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-2xl">{ach.unlocked ? ach.emoji : '🔒'}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                    ach.unlocked ? 'bg-emerald-500/25 text-emerald-200' : 'bg-white/10 text-slate-400'
                  }`}
                >
                  {ach.unlocked ? '✓ ĐÃ MỞ' : 'CHƯA MỞ'}
                </span>
              </div>
              <div className="font-black text-sm mt-2">{ach.title}</div>
              <div className="text-xs opacity-85 mt-0.5">{ach.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
