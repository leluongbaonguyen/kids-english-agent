import { useEffect, useState } from 'react';
import { Radio, Zap, ArrowLeftRight } from 'lucide-react';
import {
  THREE_ACTOR_PROFILES,
  getRoleSyncStatus,
  subscribeRoleRealtimeSync
} from '../services/roleRealtimeSync.js';

function formatSyncTime(ts) {
  if (!ts) return 'Sẵn sàng';
  try {
    return new Date(ts).toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  } catch {
    return 'Vừa xong';
  }
}

/**
 * RoleActorSyncBanner — Compact 3-Actor Separation & Real-Time Instant Sync Strip (v128)
 * Shows the 3 clearly separated actors (Học Viên ⇄ Giáo Viên ⇄ Phụ Huynh), highlights
 * the currently active isolated workspace, and flashes live WebSocket cross-role updates.
 */
export default function RoleActorSyncBanner({
  activeActorRole = 'student',
  compact = false,
  className = ''
}) {
  const [status, setStatus] = useState(() => getRoleSyncStatus());
  const [pulseActive, setPulseActive] = useState(false);

  useEffect(() => {
    setStatus(getRoleSyncStatus());
    let timer = null;
    const unsub = subscribeRoleRealtimeSync((detail) => {
      setStatus(getRoleSyncStatus());
      if (detail?.type === 'role_sync_event') {
        setPulseActive(true);
        if (timer) clearTimeout(timer);
        timer = setTimeout(() => setPulseActive(false), 4500);
      }
    });
    return () => {
      unsub();
      if (timer) clearTimeout(timer);
    };
  }, []);

  const normRole = String(activeActorRole || 'student').toLowerCase();
  const latest = status.recentEvents?.[0] || null;

  return (
    <div
      data-role-actor-sync-banner="true"
      data-active-actor={normRole}
      className={`rounded-2xl border transition-colors ${
        pulseActive
          ? 'border-amber-300 bg-[#3a0d1d] shadow-[0_0_20px_rgba(251,191,36,0.28)]'
          : 'border-amber-400/40 bg-[#1a0d26]/92'
      } ${compact ? 'px-2.5 py-2' : 'px-3.5 py-2.5'} text-white ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* 3 Clearly Separated Actor Badges */}
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-500/20 border border-amber-300/50 text-amber-200 text-[10px] font-black tracking-wide shrink-0">
            <ArrowLeftRight className="w-3 h-3" />
            <span>3 TÁC NHÂN ĐỘC LẬP</span>
          </span>
          {THREE_ACTOR_PROFILES.map((actor) => {
            const isActive = normRole === actor.id;
            const activeCls = actor.id === 'teacher'
              ? 'bg-emerald-500/25 border-emerald-300 text-emerald-100 shadow-sm'
              : actor.id === 'parent'
                ? 'bg-amber-500/25 border-amber-300 text-amber-100 shadow-sm'
                : 'bg-rose-500/25 border-pink-300 text-pink-100 shadow-sm';
            return (
              <span
                key={actor.id}
                data-actor-pill={actor.id}
                data-actor-active={isActive ? 'true' : 'false'}
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-lg border text-[10.5px] font-black transition ${
                  isActive ? activeCls : 'bg-slate-950/60 border-white/10 text-slate-400'
                }`}
                title={`${actor.badge} • ${actor.tagline}`}
              >
                <span>{actor.emoji}</span>
                <span>{actor.shortLabel}</span>
                {isActive && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />}
              </span>
            );
          })}
        </div>

        {/* Live WebSocket Sync Pulse Indicator */}
        <div className="flex items-center gap-1.5 text-[10.5px] font-bold shrink-0">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border font-black ${
              status.wsConnected
                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                : 'bg-cyan-500/15 border-cyan-400/40 text-cyan-200'
            }`}
          >
            {pulseActive ? <Zap className="w-3 h-3 text-amber-300" /> : <Radio className="w-3 h-3" />}
            <span>{pulseActive ? 'Vừa đồng bộ!' : status.wsConnected ? 'Đồng bộ tức thì' : 'Kết nối Edge'}</span>
          </span>
          <span className="text-[10px] font-mono text-amber-200/80 hidden sm:inline">
            {formatSyncTime(status.lastSyncAt)}
          </span>
        </div>
      </div>

      {/* Latest Live Cross-Actor Sync Ticker */}
      {latest && (
        <div
          data-role-sync-latest="true"
          className="mt-1.5 pt-1.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px]"
        >
          <span className="text-amber-100 font-semibold truncate">
            ⚡ {latest.summaryVi}
          </span>
          <span className="text-[10px] font-mono text-slate-400 shrink-0">
            {formatSyncTime(latest.serverTime)}
          </span>
        </div>
      )}
    </div>
  );
}
