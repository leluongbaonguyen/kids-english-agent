import { Lock, Crown, CreditCard, KeyRound, CheckCircle2, Sparkles, ArrowRight, ShieldCheck } from 'lucide-react';
import {
  getTierMeta,
  formatVnd,
  getLocalSubscriptionState,
  openSubscriptionUpgradeModal,
  setAdminPreviewTier,
  computeUpgradePayableVnd
} from '../services/subscriptionTierEngine.js';

/**
 * TierLockedGateOverlay — Full-Module Luxury Rose-Pink Paywall Screen (v117)
 * Shown whenever a learner tries to access a Nâng Cao or VIP Pro module while locked.
 */
export function TierLockedGateOverlay({
  requiredTier = 'advanced',
  title = 'Phân Hệ Nâng Cao',
  icon = '🔒',
  summaryText = '',
  highlights = [],
  currentTier = 'basic',
  currentUser = null,
  onGoHome
}) {
  const reqMeta = getTierMeta(requiredTier);
  const curMeta = getTierMeta(currentTier);
  const subState = getLocalSubscriptionState();
  const payable = computeUpgradePayableVnd({
    currentTier,
    targetTier: requiredTier,
    expiresAt: subState.expiresAt,
    walletBalance: subState.walletBalance,
    billingConfig: subState.billingConfig
  });
  const isAdminPreviewing = Boolean(currentUser?.role === 'admin' && subState.previewTierOverride);

  return (
    <section
      data-tier-locked-gate="true"
      data-required-tier={requiredTier}
      className="studio-surface rounded-3xl p-5 sm:p-8 max-w-3xl mx-auto my-4 text-center space-y-5 animate-fadeIn"
    >
      <div className="flex flex-col items-center gap-3">
        <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-3xl bg-gradient-to-br from-pink-500/30 via-rose-500/25 to-fuchsia-600/30 border border-pink-300/65 flex items-center justify-center text-3xl sm:text-4xl shadow-xl">
          <span>{icon}</span>
          <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-gradient-to-br from-pink-400 to-rose-500 border-2 border-[#140c29] text-white flex items-center justify-center shadow">
            <Lock className="w-3.5 h-3.5" />
          </span>
        </div>

        <div className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-pink-500/20 border border-pink-300/60 text-pink-100 text-[11px] font-black uppercase tracking-wider">
          <Crown className="w-3.5 h-3.5 text-pink-300" />
          <span>Khóa Chuyên Sâu · Yêu Cầu {reqMeta.icon} Gói {reqMeta.name}</span>
        </div>

        <h2 className="text-lg sm:text-2xl font-black text-white font-heading leading-tight text-balance">
          {title}
        </h2>

        <p className="text-xs sm:text-sm text-pink-100/90 max-w-xl leading-relaxed">
          {summaryText ||
            `Nội dung này đang được khóa cho ${reqMeta.icon} Gói ${reqMeta.name}. Vui lòng nộp tiền nâng cấp gói, kích hoạt mã Voucher hoặc chờ Siêu Admin mở khóa để học ngay.`}
        </p>
      </div>

      {/* Live Status Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-left text-xs">
        <div className="p-3 rounded-2xl bg-white/[0.05] border border-pink-300/30">
          <div className="text-[10px] font-bold text-pink-200/80 uppercase">Gói hiện tại của bạn</div>
          <div className="text-sm font-black text-white mt-0.5">{curMeta.icon} Gói {curMeta.name}</div>
        </div>
        <div className="p-3 rounded-2xl bg-pink-500/15 border border-pink-300/50">
          <div className="text-[10px] font-bold text-pink-200 uppercase">Gói cần mở khóa</div>
          <div className="text-sm font-black text-pink-100 mt-0.5">
            {reqMeta.icon} Gói {reqMeta.name} ({formatVnd(payable.netPriceVnd)})
          </div>
        </div>
        <div className="p-3 rounded-2xl bg-white/[0.05] border border-pink-300/30">
          <div className="text-[10px] font-bold text-pink-200/80 uppercase">Số dư ví hiện có</div>
          <div className="text-sm font-black text-emerald-300 font-mono-code mt-0.5">
            {formatVnd(payable.walletBalance)}
          </div>
        </div>
      </div>

      {/* Feature Highlights Unlocked Immediately */}
      {Array.isArray(highlights) && highlights.length > 0 && (
        <div className="rounded-2xl p-4 bg-[#140b29]/75 border border-pink-300/30 text-left space-y-2">
          <div className="text-[11px] font-black text-pink-200 uppercase tracking-wide flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-pink-300" />
            <span>Quyền lợi mở khóa ngay lập tức khi lên {reqMeta.icon} Gói {reqMeta.name}:</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-100">
            {highlights.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-pink-300 shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
        <button
          type="button"
          data-tier-gate-unlock-btn="true"
          onClick={() =>
            openSubscriptionUpgradeModal({
              tier: requiredTier,
              reason: `Mở khóa "${title}" với ${reqMeta.icon} Gói ${reqMeta.name}`
            })
          }
          className="rose-btn-primary px-5 py-3 rounded-2xl text-xs sm:text-sm font-black inline-flex items-center gap-2 cursor-pointer hover:brightness-110 transition"
        >
          <CreditCard className="w-4 h-4 shrink-0" />
          <span>
            {payable.canPayWithWallet
              ? `Mở Khóa Ngay Bằng Ví (${formatVnd(payable.netPriceVnd)})`
              : `Nộp Tiền Mở Khóa Gói ${reqMeta.name} (${formatVnd(payable.netPriceVnd)})`}
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </button>

        <button
          type="button"
          onClick={() =>
            openSubscriptionUpgradeModal({
              tier: requiredTier,
              reason: `Nhập mã kích hoạt từ Admin để mở "${title}"`
            })
          }
          className="rose-btn-soft px-4 py-3 rounded-2xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer hover:brightness-115 transition"
        >
          <KeyRound className="w-3.5 h-3.5 shrink-0" />
          <span>Nhập Mã Admin / Xem 3 Gói</span>
        </button>

        {isAdminPreviewing && (
          <button
            type="button"
            onClick={() => setAdminPreviewTier('')}
            className="px-4 py-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>Quay Lại Quyền Siêu Admin</span>
          </button>
        )}

        {onGoHome && (
          <button
            type="button"
            onClick={onGoHome}
            className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-pink-300/25 text-slate-200 text-xs font-bold cursor-pointer"
          >
            ← Về Trung Tâm
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Compact inline tier status & unlock strip for mixed modules (Arena, Exams, HSK, Scenarios, Videos)
 */
export function TierDivisionStrip({
  moduleLabel = '',
  currentTier = 'basic',
  isAdmin = false,
  basicSummary = '',
  advancedSummary = '',
  vipSummary = ''
}) {
  const curMeta = getTierMeta(currentTier);
  return (
    <div
      data-tier-division-strip="true"
      className="rounded-2xl px-3.5 py-2.5 bg-pink-500/10 border border-pink-300/40 flex flex-wrap items-center justify-between gap-2.5 text-[11px]"
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 min-w-0">
        <span className="font-black text-white whitespace-nowrap">
          {isAdmin ? '👑 Siêu Admin (Mở 100%)' : `${curMeta.icon} Gói ${curMeta.name}`}
          {moduleLabel ? ` · ${moduleLabel}` : ''}
        </span>
        <span className="text-pink-100/90">
          <strong>🌸 Cơ Bản:</strong> {basicSummary}
        </span>
        <span className="text-fuchsia-200/90">
          <strong>💎 Nâng Cao:</strong> {advancedSummary}
        </span>
        <span className="text-rose-200/95">
          <strong>👑 VIP Pro:</strong> {vipSummary}
        </span>
      </div>
      {!isAdmin && currentTier !== 'vip_pro' && (
        <button
          type="button"
          onClick={() => openSubscriptionUpgradeModal({ tier: currentTier === 'basic' ? 'advanced' : 'vip_pro' })}
          className="px-3 py-1 rounded-xl rose-btn-primary text-[10.5px] font-black cursor-pointer shrink-0 whitespace-nowrap"
        >
          🔓 Nộp Tiền / Mở Khóa →
        </button>
      )}
    </div>
  );
}

export default TierLockedGateOverlay;
