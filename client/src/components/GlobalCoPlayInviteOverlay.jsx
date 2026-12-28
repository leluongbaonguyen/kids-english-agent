import React, { useEffect, useState } from 'react';
import { Gamepad2, Eye, X, Vote, CheckCircle2, Sparkles } from 'lucide-react';
import { useCoStudyRoom } from '../contexts/CoStudyRoomContext.jsx';
import { getExamDndState, subscribeExamDnd } from '../services/examFocusDndEngine.js';

export const COPLAY_AUTOLAUNCH_EVENT = 'kids-coplay-autolaunch';
const PENDING_LAUNCH_KEY = '__kidsCoPlayPendingLaunch';

/**
 * Dispatches a synchronized game/exercise launch across ANY active route:
 * navigates the user straight to `super_arena` (or target tab) and hands off the exact session payload.
 */
export function dispatchGlobalCoPlayLaunch(session, onNavigateTab) {
  if (!session || typeof window === 'undefined') return;
  window[PENDING_LAUNCH_KEY] = { ...session, _dispatchedAt: Date.now() };
  const targetTab =
    session.gameId === 'memory_game'
      ? 'memory_game'
      : session.gameId === 'quiz_arena'
        ? 'games'
        : 'super_arena';
  if (typeof onNavigateTab === 'function') {
    onNavigateTab(targetTab);
  }
  window.dispatchEvent(new CustomEvent(COPLAY_AUTOLAUNCH_EVENT, { detail: session }));
  // Replay once shortly after tab mount in case SuperArenaPage just lazy-loaded
  window.setTimeout(() => {
    if (window[PENDING_LAUNCH_KEY]) {
      window.dispatchEvent(new CustomEvent(COPLAY_AUTOLAUNCH_EVENT, { detail: window[PENDING_LAUNCH_KEY] }));
    }
  }, 380);
}

export function consumePendingCoPlayAutoLaunch() {
  if (typeof window === 'undefined') return null;
  const val = window[PENDING_LAUNCH_KEY] || null;
  window[PENDING_LAUNCH_KEY] = null;
  if (val && Date.now() - (val._dispatchedAt || 0) < 20000) return val;
  return null;
}

/**
 * GlobalCoPlayInviteOverlay — Works on EVERY page of the website!
 * Whenever a room partner starts a game/exercise OR proposes a shared choice/poll,
 * displays an immediate interactive choice card so the opponent can 1-click join,
 * spectate, or vote — and automatically syncs into the exact same game & seed!
 */
export default function GlobalCoPlayInviteOverlay({ onNavigateTab }) {
  const room = useCoStudyRoom();
  const [examDndActive, setExamDndActive] = useState(() => getExamDndState().active);

  useEffect(() => subscribeExamDnd((st) => setExamDndActive(Boolean(st?.active))), []);

  if (examDndActive || !room || !room.isInRoom) return null;

  const {
    roomState,
    pendingCoPlayLaunch,
    clearPendingCoPlayLaunch,
    activeChoiceProposal,
    clearChoiceProposal,
    toggleCoPlayMode,
    voteCoPlayChoice,
    sendCoPlayJoinAck,
    startCoPlaySession
  } = room;

  const myId = roomState?.myInfo?.id;
  const showInvite = Boolean(pendingCoPlayLaunch && pendingCoPlayLaunch.hostId !== myId);
  const showProposal = Boolean(activeChoiceProposal && activeChoiceProposal.status === 'open');

  if (!showInvite && !showProposal) return null;

  const handleAcceptInvite = () => {
    const sess = pendingCoPlayLaunch;
    toggleCoPlayMode('playing');
    sendCoPlayJoinAck(sess.sessionId, sess.gameId);
    dispatchGlobalCoPlayLaunch(sess, onNavigateTab);
    clearPendingCoPlayLaunch();
  };

  const handleSpectateInvite = () => {
    const sess = pendingCoPlayLaunch;
    toggleCoPlayMode('spectating', sess.hostId);
    dispatchGlobalCoPlayLaunch({ ...sess, _spectateOnly: true }, onNavigateTab);
    clearPendingCoPlayLaunch();
  };

  const handlePickProposalOption = (opt) => {
    if (!activeChoiceProposal || !opt) return;
    voteCoPlayChoice(activeChoiceProposal.id, opt.id, { resolved: true, optionLabel: opt.label });
    if (opt.action?.kind === 'launch_game' && opt.action.gameId) {
      const sess = {
        sessionId: `vote_${Date.now()}`,
        kind: 'game',
        gameId: opt.action.gameId,
        tier: opt.action.tier || 1,
        seed: opt.action.seed || Date.now(),
        title: `${opt.emoji || '🎮'} ${opt.label}`,
        hostId: myId
      };
      startCoPlaySession(sess);
      sendCoPlayJoinAck(sess.sessionId, sess.gameId);
      dispatchGlobalCoPlayLaunch(sess, onNavigateTab);
    } else if (opt.action?.kind === 'launch_exercise') {
      const sess = {
        sessionId: `vote_ex_${Date.now()}`,
        kind: 'exercise',
        mode: opt.action.mode || 'mixed',
        tier: opt.action.tier || 1,
        questionCount: opt.action.questionCount || 10,
        seed: opt.action.seed || Date.now(),
        title: `${opt.emoji || '📝'} ${opt.label}`,
        hostId: myId
      };
      startCoPlaySession(sess);
      dispatchGlobalCoPlayLaunch(sess, onNavigateTab);
    }
    window.setTimeout(() => clearChoiceProposal(), 1100);
  };

  const votesMap = activeChoiceProposal?.votes || {};
  const myVoteOptionId = myId ? votesMap[myId]?.optionId : null;

  return (
    <div
      data-global-coplay-overlay="true"
      className="fixed top-[calc(env(safe-area-inset-top,0px)+68px)] left-1/2 -translate-x-1/2 z-[99990] w-[min(94vw,540px)] space-y-2.5 pointer-events-auto"
    >
      {/* 1. Interactive Incoming Game / Exercise Invitation Card */}
      {showInvite && (
        <div
          data-coplay-global-invite="true"
          className="rounded-3xl border-2 border-emerald-400/75 bg-[#120d33] text-white shadow-2xl p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-400 to-cyan-500 text-slate-950 flex items-center justify-center text-xl shrink-0 shadow">
                {pendingCoPlayLaunch.hostAvatar || '🎮'}
              </span>
              <div className="min-w-0">
                <div className="text-[10.5px] font-black uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  <span>Lời Mời Chơi Trực Tuyến • Phòng {roomState?.roomCode}</span>
                </div>
                <div className="text-sm font-black text-white leading-snug break-words">
                  {pendingCoPlayLaunch.hostName || 'Bạn cùng phòng'} mời bạn vào:{' '}
                  <span className="text-amber-300">{pendingCoPlayLaunch.title}</span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={clearPendingCoPlayLaunch}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer shrink-0"
              aria-label="Ẩn lời mời"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              data-coplay-accept-invite="true"
              onClick={handleAcceptInvite}
              className="py-2.5 px-3.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 hover:brightness-110 text-slate-950 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-lg"
            >
              <Gamepad2 className="w-4 h-4" />
              <span>🎮 Tham Gia Chơi Chung Ngay!</span>
            </button>
            <button
              type="button"
              onClick={handleSpectateInvite}
              className="py-2.5 px-3.5 rounded-2xl bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-300/60 text-fuchsia-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-4 h-4" />
              <span>👁️ Vào Xem Trực Tiếp</span>
            </button>
          </div>
        </div>
      )}

      {/* 2. Interactive Shared Choice / Decision Poll Card */}
      {showProposal && (
        <div
          data-coplay-choice-card="true"
          className="rounded-3xl border-2 border-amber-400/75 bg-[#170f38] text-white shadow-2xl p-3.5 sm:p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 space-y-0.5">
              <div className="text-[10.5px] font-black uppercase tracking-wider text-amber-300 flex items-center gap-1">
                <Vote className="w-3.5 h-3.5" />
                <span>
                  {activeChoiceProposal.proposerAvatar || '🐼'} {activeChoiceProposal.proposerName || 'Bạn học'} đưa ra lựa chọn chung
                </span>
              </div>
              <div className="text-sm font-black text-white">{activeChoiceProposal.title}</div>
              {activeChoiceProposal.subtitle && (
                <div className="text-[11px] text-slate-300">{activeChoiceProposal.subtitle}</div>
              )}
            </div>
            <button
              type="button"
              onClick={clearChoiceProposal}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 cursor-pointer shrink-0"
              aria-label="Đóng bảng lựa chọn"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(activeChoiceProposal.options || []).map((opt) => {
              const voters = Object.values(votesMap).filter((v) => v.optionId === opt.id);
              const isMine = myVoteOptionId === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handlePickProposalOption(opt)}
                  className={`p-2.5 rounded-2xl border-2 text-left transition cursor-pointer space-y-1 ${
                    isMine
                      ? 'bg-emerald-500/25 border-emerald-400 text-white'
                      : 'bg-slate-950/80 border-white/15 hover:border-amber-300/70 text-slate-100'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="text-xs font-black flex items-center gap-1.5 min-w-0">
                      <span>{opt.emoji || '🎯'}</span>
                      <span className="truncate">{opt.label}</span>
                    </span>
                    {isMine && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                  </div>
                  {voters.length > 0 && (
                    <div className="text-[10px] font-bold text-amber-200 truncate">
                      Đã chọn ({voters.length}): {voters.map((v) => `${v.avatar || ''} ${v.name}`).join(', ')}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
