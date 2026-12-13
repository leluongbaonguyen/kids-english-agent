import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  CheckCircle2,
  XCircle,
  Clock,
  Sparkles,
  ArrowRight,
  Crown,
  Users,
  X,
  BellRing
} from 'lucide-react';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';

const QUICK_DECLINE_REASONS = [
  'Đang chơi dở ván này',
  'Giữ độ khó hiện tại',
  'Chọn chủ đề khác nhé'
];

function playConsensusTone(kind = 'request') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    const playNote = (freq, start, dur, vol = 0.14, type = 'sine') => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(vol, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    };

    if (kind === 'accept') {
      playNote(523.25, now, 0.14, 0.15, 'triangle');
      playNote(659.25, now + 0.09, 0.14, 0.15, 'triangle');
      playNote(783.99, now + 0.18, 0.24, 0.18, 'triangle');
    } else if (kind === 'decline') {
      playNote(392.0, now, 0.14, 0.12, 'sine');
      playNote(311.13, now + 0.12, 0.2, 0.12, 'sine');
    } else {
      playNote(659.25, now, 0.12, 0.14, 'triangle');
      playNote(880.0, now + 0.11, 0.18, 0.15, 'triangle');
    }

    setTimeout(() => {
      try { ctx.close(); } catch {}
    }, 650);
  } catch {}
}

/**
 * OnlineSettingsConsentModal — V15.0 Real-Time Bidirectional Consensus UI
 *
 * Renders:
 * 1. Incoming Proposal Popup (for the peer receiving a difficulty/topic/mode change request)
 *    with side-by-side Before -> After detail rows, live countdown bar, quick decline reasons,
 *    and instant Accept / Decline buttons.
 * 2. Outgoing Waiting Status Bar (for the player who initiated the request, with live timer & Cancel).
 * 3. Instant Decision Result Banner (displayed immediately to BOTH players the moment peer responds).
 */
export default function OnlineSettingsConsentModal({
  incomingProposal = null,
  outgoingProposal = null,
  decisionBanner = null,
  opponentName = 'Đối thủ',
  onAcceptProposal,
  onDeclineProposal,
  onCancelOutgoing,
  onDismissBanner
}) {
  const [incomingRemaining, setIncomingRemaining] = useState(20);
  const [outgoingRemaining, setOutgoingRemaining] = useState(20);
  const [selectedDeclineReason, setSelectedDeclineReason] = useState('');

  // Sound + countdown for incoming proposal
  useEffect(() => {
    if (!incomingProposal) {
      setSelectedDeclineReason('');
      return undefined;
    }
    playConsensusTone('request');
    const totalSec = Number(incomingProposal.expiresInSec) || 20;
    const deadline = (incomingProposal.receivedAt || Date.now()) + totalSec * 1000;
    setIncomingRemaining(totalSec);

    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setIncomingRemaining(left);
      if (left <= 0) {
        clearInterval(timer);
        onDeclineProposal?.(incomingProposal, 'Hết thời gian chờ (20 giây)');
      }
    }, 250);

    return () => clearInterval(timer);
  }, [incomingProposal?.id]);

  // Countdown for outgoing proposal
  useEffect(() => {
    if (!outgoingProposal) return undefined;
    const totalSec = Number(outgoingProposal.expiresInSec) || 20;
    const deadline = (outgoingProposal.proposedAt || Date.now()) + totalSec * 1000;
    setOutgoingRemaining(totalSec);

    const timer = setInterval(() => {
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      setOutgoingRemaining(left);
      if (left <= 0) {
        clearInterval(timer);
        onCancelOutgoing?.('timeout');
      }
    }, 250);

    return () => clearInterval(timer);
  }, [outgoingProposal?.id]);

  // Play crisp audio cue whenever instant decision result arrives
  useEffect(() => {
    if (!decisionBanner) return;
    if (decisionBanner.status === 'accepted') {
      playConsensusTone('accept');
    } else if (decisionBanner.status === 'declined') {
      playConsensusTone('decline');
    }
  }, [decisionBanner?.id]);

  const roleBadgeLabel = (role) =>
    role === 'host' ? 'Chủ Phòng 👑' : 'Người Chơi Cùng 🤝';

  const formatElapsedSec = (ms) => {
    const sec = Math.max(0.1, (Number(ms) || 0) / 1000);
    return `${sec.toFixed(1)}s`;
  };

  // 1. Floating Outgoing Waiting Bar + Instant Decision Result Banner (Inline top notice)
  const inlineStatusNodes = (
    <div className="space-y-2.5 mb-3">
      {/* Outgoing Proposal Waiting Pill */}
      {outgoingProposal && (
        <div className="rounded-2xl border-2 border-cyan-400/55 bg-gradient-to-r from-cyan-950/90 via-indigo-950/90 to-purple-950/90 p-3 sm:p-3.5 shadow-[0_8px_28px_rgba(6,182,212,0.28)] animate-fadeIn">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div className="h-9 w-9 rounded-xl bg-cyan-500/20 border border-cyan-300/50 flex items-center justify-center shrink-0">
                <Clock className="h-4.5 w-4.5 text-cyan-300 animate-spin" style={{ animationDuration: '3.2s' }} />
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-400/50 text-cyan-200 text-[10px] font-black uppercase">
                    ⏳ Đang chờ đồng ý ({outgoingRemaining}s)
                  </span>
                  <span className="text-xs font-black text-white">
                    Đã gửi đề xuất tới <span className="text-amber-300">{opponentName}</span>
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-200">
                  {(outgoingProposal.detailRows || []).map((row, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/75 border border-white/15"
                    >
                      <span>{row.icon}</span>
                      <span className="text-slate-400">{row.fieldLabel}:</span>
                      <span className="line-through text-slate-400">{row.fromValue}</span>
                      <ArrowRight className="h-3 w-3 text-cyan-300 shrink-0" />
                      <strong className="text-emerald-300">{row.toValue}</strong>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onCancelOutgoing?.('cancelled')}
              className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-rose-600/80 border border-white/20 text-slate-200 hover:text-white text-[11px] font-black cursor-pointer transition shrink-0 self-end sm:self-center"
            >
              Hủy Đề Xuất
            </button>
          </div>
          {/* Live Countdown Progress Bar */}
          <div className="mt-2.5 h-1.5 w-full rounded-full bg-slate-950 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-400 transition-all duration-300"
              style={{ width: `${Math.min(100, (outgoingRemaining / (outgoingProposal.expiresInSec || 20)) * 100)}%` }}
            />
          </div>
        </div>
      )}

      {/* Instant Decision Result Card (Shown Immediately on BOTH Screens!) */}
      {decisionBanner && (
        <div
          className={`rounded-2xl border-2 p-3 sm:p-4 shadow-2xl animate-fadeIn ${
            decisionBanner.status === 'accepted'
              ? 'border-emerald-400/70 bg-gradient-to-r from-emerald-950/92 via-teal-950/90 to-cyan-950/90 shadow-[0_10px_30px_rgba(16,185,129,0.3)]'
              : decisionBanner.status === 'declined'
                ? 'border-rose-400/65 bg-gradient-to-r from-rose-950/92 via-slate-950/92 to-amber-950/85 shadow-[0_10px_30px_rgba(244,63,94,0.28)]'
                : 'border-amber-400/55 bg-gradient-to-r from-slate-900/95 via-amber-950/80 to-slate-900/95'
          }`}
        >
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className={`h-10 w-10 rounded-2xl flex items-center justify-center shrink-0 border ${
                  decisionBanner.status === 'accepted'
                    ? 'bg-emerald-500/25 border-emerald-300/60 text-emerald-300'
                    : decisionBanner.status === 'declined'
                      ? 'bg-rose-500/25 border-rose-300/60 text-rose-300'
                      : 'bg-amber-500/25 border-amber-300/60 text-amber-300'
                }`}
              >
                {decisionBanner.status === 'accepted' ? (
                  <CheckCircle2 className="h-5 w-5" />
                ) : decisionBanner.status === 'declined' ? (
                  <XCircle className="h-5 w-5" />
                ) : (
                  <Clock className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black uppercase border ${
                      decisionBanner.status === 'accepted'
                        ? 'bg-emerald-500/25 border-emerald-400/55 text-emerald-200'
                        : decisionBanner.status === 'declined'
                          ? 'bg-rose-500/25 border-rose-400/55 text-rose-200'
                          : 'bg-amber-500/25 border-amber-400/55 text-amber-200'
                    }`}
                  >
                    {decisionBanner.status === 'accepted'
                      ? '✅ KẾT QUẢ TỨC THÌ: ĐÃ ĐỒNG Ý'
                      : decisionBanner.status === 'declined'
                        ? '❌ KẾT QUẢ TỨC THÌ: KHÔNG ĐỒNG Ý'
                        : '⏰ ĐỀ XUẤT ĐÃ HỦY / HẾT HẠN'}
                  </span>
                  {decisionBanner.elapsedMs > 0 && (
                    <span className="text-[10px] font-mono-code text-slate-300">
                      ⚡ Phản hồi sau {formatElapsedSec(decisionBanner.elapsedMs)}
                    </span>
                  )}
                </div>
                <div className="text-xs sm:text-sm font-black text-white leading-snug">
                  {decisionBanner.title}
                </div>
                {decisionBanner.subtitle && (
                  <div className="text-[11px] text-slate-200/90">{decisionBanner.subtitle}</div>
                )}
                {Array.isArray(decisionBanner.detailRows) && decisionBanner.detailRows.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-[10.5px]">
                    {decisionBanner.detailRows.map((row, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-slate-950/75 border border-white/15 text-slate-200"
                      >
                        <span>{row.icon}</span>
                        <span className="text-slate-400">{row.fieldLabel}:</span>
                        <strong className={decisionBanner.status === 'accepted' ? 'text-emerald-300' : 'text-amber-300'}>
                          {decisionBanner.status === 'accepted' ? row.toValue : `${row.fromValue} (Giữ nguyên)`}
                        </strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissBanner}
              className="p-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-slate-300 hover:text-white cursor-pointer shrink-0"
              aria-label="Đóng thông báo"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // 2. Portaled Incoming Proposal Modal (For the player who must Approve / Decline)
  const incomingModalNode = incomingProposal ? (
    <div
      data-viewport-modal="true"
      className="viewport-modal-backdrop fixed inset-0 z-[100020] bg-slate-950/82 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-fadeIn select-none"
    >
      <div className="viewport-modal-panel w-full max-w-md rounded-3xl border-2 border-pink-400/65 bg-gradient-to-br from-[#191136] via-[#121633] to-[#0d1930] shadow-[0_24px_70px_rgba(236,72,153,0.42)] overflow-hidden text-white">
        {/* Glowing Top Countdown Bar */}
        <div className="h-1.5 w-full bg-slate-950">
          <div
            className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-pink-400 transition-all duration-300"
            style={{ width: `${Math.min(100, (incomingRemaining / (incomingProposal.expiresInSec || 20)) * 100)}%` }}
          />
        </div>

        <div className="p-5 sm:p-6 space-y-4">
          {/* Header with Proposer Identity & Role Badge */}
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-12 w-12 rounded-2xl bg-gradient-to-br from-pink-500/30 via-purple-500/30 to-cyan-500/30 border-2 border-pink-300/65 flex items-center justify-center text-2xl shrink-0 shadow-lg">
                <span>{incomingProposal.proposerAvatar || '👧'}</span>
                <span className="absolute -top-1.5 -right-1.5 h-5 w-5 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow">
                  <BellRing className="h-3 w-3 animate-bell-ring" />
                </span>
              </div>
              <div className="min-w-0">
                <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/50 text-pink-200 text-[10px] font-black uppercase">
                  {incomingProposal.proposerRole === 'host' ? (
                    <Crown className="h-3 w-3 text-amber-300" />
                  ) : (
                    <Users className="h-3 w-3 text-cyan-300" />
                  )}
                  <span>{roleBadgeLabel(incomingProposal.proposerRole)} Đề Xuất</span>
                </div>
                <h3 className="text-base sm:text-lg font-black text-white truncate mt-0.5">
                  {incomingProposal.proposerName || 'Đối thủ'} muốn đổi cài đặt!
                </h3>
              </div>
            </div>

            <span className="px-2.5 py-1 rounded-xl bg-slate-900 border border-cyan-400/45 text-cyan-300 font-mono-code text-xs font-black shrink-0">
              {incomingRemaining}s
            </span>
          </div>

          {/* Ultra-Detailed Side-by-Side Before -> After Diff List */}
          <div className="rounded-2xl bg-slate-950/85 border border-white/12 p-3.5 space-y-2.5">
            <div className="text-[10.5px] font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-amber-300" />
              <span>Chi Tiết Thay Đổi Đề Xuất ({incomingProposal.summaryLabel || 'Cài đặt ván đấu'})</span>
            </div>

            <div className="space-y-2">
              {(incomingProposal.detailRows || []).map((row, idx) => (
                <div
                  key={idx}
                  className="rounded-xl bg-slate-900/90 border border-white/10 p-2.5 space-y-1"
                >
                  <div className="text-[10.5px] font-bold text-slate-400 flex items-center gap-1.5">
                    <span>{row.icon}</span>
                    <span>{row.fieldLabel}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 line-through truncate max-w-[44%]">
                      {row.fromValue}
                    </span>
                    <ArrowRight className="h-4 w-4 text-pink-400 shrink-0" />
                    <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-500/25 to-cyan-500/25 border border-emerald-400/60 text-emerald-200 font-black truncate max-w-[48%]">
                      {row.toValue}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-300 leading-relaxed pt-1 border-t border-white/10">
              💡 Bấm <strong className="text-emerald-300">Đồng Ý</strong> để cả 2 máy đồng bộ ngay bộ thẻ mới. Bấm <strong className="text-rose-300">Không Đồng Ý</strong> để giữ nguyên ván hiện tại và báo kết quả tức thì cho {incomingProposal.proposerName}.
            </p>
          </div>

          {/* Optional Quick Decline Reason Chips */}
          <div className="space-y-1.5">
            <div className="text-[10px] font-bold text-slate-400 uppercase">
              Lý do nhanh nếu từ chối (tùy chọn):
            </div>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_DECLINE_REASONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSelectedDeclineReason((prev) => (prev === r ? '' : r))}
                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-bold border transition cursor-pointer ${
                    selectedDeclineReason === r
                      ? 'bg-rose-500/30 border-rose-400 text-rose-100'
                      : 'bg-slate-900/90 border-white/10 text-slate-300 hover:border-rose-400/40'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Primary Instant Action Buttons */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
            <button
              type="button"
              onClick={(e) => {
                trigger3DSparkleBurst(e.clientX, e.clientY, 14);
                onAcceptProposal?.(incomingProposal);
              }}
              className="btn-3d-kawaii w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-400 via-teal-400 to-cyan-400 text-slate-950 font-black text-xs sm:text-sm border border-white/80 cursor-pointer flex items-center justify-center gap-1.5 shadow-lg"
            >
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0" />
              <span>Đồng Ý Chuyển Ngay</span>
            </button>

            <button
              type="button"
              onClick={() => onDeclineProposal?.(incomingProposal, selectedDeclineReason || 'Giữ nguyên cài đặt hiện tại')}
              className="w-full py-3 px-4 rounded-2xl bg-rose-950/80 hover:bg-rose-600 border border-rose-400/55 text-rose-100 hover:text-white font-black text-xs sm:text-sm cursor-pointer flex items-center justify-center gap-1.5 transition"
            >
              <XCircle className="h-4.5 w-4.5 shrink-0" />
              <span>Không Đồng Ý</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  ) : null;

  return (
    <>
      {(outgoingProposal || decisionBanner) && inlineStatusNodes}
      {incomingModalNode && (typeof document !== 'undefined' && document.body
        ? createPortal(incomingModalNode, document.body)
        : incomingModalNode)}
    </>
  );
}
