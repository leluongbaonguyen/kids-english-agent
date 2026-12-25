import React from 'react';
import { Sparkles, Vote } from 'lucide-react';
import { useCoStudyRoom } from '../../contexts/CoStudyRoomContext.jsx';

/**
 * CoPlayLiveActionBar — Compact interactive multiplayer action & tactical choice bar
 * mounted inside EVERY Super Game when 2+ players are in an online room.
 * Enables teammates/opponents to trigger real-time shared actions & propose tactical choices!
 */
export default function CoPlayLiveActionBar({
  gameId,
  modeBadge = '🌐 CHƠI CHUNG ONLINE',
  statusText = '',
  liveBanner = '',
  quickActions = [], // [{ id, label, emoji, onClick, tone }]
  choiceProposal = null // { title, subtitle, options: [{ id, emoji, label }] }
}) {
  const room = useCoStudyRoom();
  if (!room || !room.isInRoom) return null;

  const peerNames = (room.peers || []).map((p) => `${p.avatar || '🐼'} ${p.name}`).join(', ');

  return (
    <div
      data-coplay-live-game-bar={gameId}
      className="rounded-2xl border border-emerald-400/45 bg-[#110e30] px-3 py-2 text-white space-y-1.5 shadow-lg"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
          <span className="px-2 py-0.5 rounded-lg bg-emerald-500/25 border border-emerald-300/60 text-[10px] font-black text-emerald-200 whitespace-nowrap">
            {modeBadge}
          </span>
          <span className="text-[11px] font-bold text-slate-200 truncate">
            {statusText || (peerNames ? `Đang tương tác trực tiếp với: ${peerNames}` : `Phòng ${room.roomState?.roomCode} — đang chờ bạn vào chung...`)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 shrink-0">
          {quickActions.map((act) => (
            <button
              key={act.id}
              type="button"
              onClick={act.onClick}
              className={`px-2.5 py-1 rounded-xl border text-[10.5px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap transition ${
                act.tone || 'bg-cyan-500/20 hover:bg-cyan-500/35 border-cyan-300/50 text-cyan-100'
              }`}
            >
              <span>{act.emoji || '⚡'}</span>
              <span>{act.label}</span>
            </button>
          ))}

          {choiceProposal && (
            <button
              type="button"
              onClick={() => room.proposeCoPlayChoice?.({ ...choiceProposal, gameId })}
              className="px-2.5 py-1 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100 text-[10.5px] font-black flex items-center gap-1 cursor-pointer whitespace-nowrap"
            >
              <Vote className="w-3 h-3" />
              <span>Hỏi Ý Kiến Bạn</span>
            </button>
          )}
        </div>
      </div>

      {liveBanner && (
        <div className="px-2.5 py-1 rounded-xl bg-indigo-500/20 border border-indigo-300/35 text-[11px] font-bold text-amber-200 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 shrink-0 text-amber-300" />
          <span className="truncate">{liveBanner}</span>
        </div>
      )}
    </div>
  );
}
