import { useState, useEffect, useMemo } from 'react';
import {
  X,
  Crown,
  Check,
  Copy,
  Sparkles,
  KeyRound,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  Loader2,
  BookOpen,
  Gamepad2,
  GraduationCap,
  Bot
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';
import {
  SUBSCRIPTION_TIERS,
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  fetchMySubscriptionFromServer,
  createTopUpOrder,
  redeemActivationVoucher,
  formatVnd,
  getEffectiveUserTier,
  sanitizeTierId
} from '../services/subscriptionTierEngine.js';

export default function SubscriptionUpgradeModal({
  isOpen,
  initialTier = 'advanced',
  reasonText = '',
  currentUser = null,
  onClose,
  addToast
}) {
  const [subState, setSubState] = useState(() => getLocalSubscriptionState());
  const [selectedTier, setSelectedTier] = useState(() =>
    sanitizeTierId(initialTier) === 'basic' ? 'advanced' : sanitizeTierId(initialTier)
  );
  const [transferNote, setTransferNote] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (initialTier && sanitizeTierId(initialTier) !== 'basic') {
      setSelectedTier(sanitizeTierId(initialTier));
    }
    fetchMySubscriptionFromServer();
    return subscribeSubscriptionState(setSubState);
  }, [isOpen, initialTier]);

  const effectiveTier = getEffectiveUserTier(currentUser);
  const cfg = subState.billingConfig || {};
  const prices = cfg.pricesVnd || { basic: 0, advanced: 199000, vip_pro: 499000 };
  const selectedPrice = Number(prices[selectedTier]) || (selectedTier === 'vip_pro' ? 499000 : 199000);
  const previewTransferCode =
    createdOrder?.orderCode ||
    `KA-${selectedTier === 'vip_pro' ? 'VIP' : 'ADV'}-${String(currentUser?.username || 'USER').toUpperCase().slice(0, 8)}`;

  const qrSvgUri = useMemo(() => {
    const payload = `VIETQR|${cfg.bankCode || 'MB'}|${cfg.bankAccountNumber || '0999888666'}|${selectedPrice}|${previewTransferCode}`;
    try {
      return buildQrSvgDataUri(payload, { dark: '#18102b', light: '#ffffff', quiet: 2 });
    } catch {
      return '';
    }
  }, [cfg.bankCode, cfg.bankAccountNumber, selectedPrice, previewTransferCode]);

  if (!isOpen) return null;

  const copyText = (text, label) => {
    try {
      navigator.clipboard?.writeText(String(text));
      addToast?.(`📋 Đã sao chép ${label}!`, 'success');
    } catch {
      addToast?.(`${label}: ${text}`, 'info');
    }
  };

  const handleSubmitOrder = async () => {
    setSubmittingOrder(true);
    try {
      const res = await createTopUpOrder({
        targetTier: selectedTier,
        paymentMethod: 'vietqr',
        transferNote: transferNote.trim() || `Chuyển khoản nâng cấp gói ${selectedTier === 'vip_pro' ? 'VIP Pro' : 'Nâng Cao'}`
      });
      if (res?.order) {
        setCreatedOrder(res.order);
        addToast?.(
          `✅ Đã tạo đơn nạp ${res.order.orderCode}! Admin sẽ duyệt & mở khóa gói ngay khi nhận chuyển khoản.`,
          'success'
        );
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể tạo đơn nạp tiền. Vui lòng thử lại.', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleRedeemVoucher = async (e) => {
    e?.preventDefault?.();
    if (!voucherInput.trim()) return;
    setRedeeming(true);
    try {
      const res = await redeemActivationVoucher(voucherInput);
      setVoucherInput('');
      addToast?.(`🎉 ${res?.message || 'Kích hoạt gói học thành công! Toàn bộ nội dung đã được mở khóa.'}`, 'success');
      onClose?.();
    } catch (err) {
      addToast?.(err?.message || 'Mã kích hoạt không hợp lệ hoặc đã hết lượt.', 'error');
    } finally {
      setRedeeming(false);
    }
  };

  return (
    <ViewportModalPortal
      onClose={onClose}
      mobileSheet
      zIndexClass="z-[999945]"
      ariaLabel="Nâng cấp gói học Cơ Bản, Nâng Cao và VIP Pro"
      backdropClassName="bg-[#090614]/88"
    >
      <div
        data-subscription-modal="true"
        className="mobile-bottom-sheet viewport-modal-panel w-full max-w-5xl max-h-[92dvh] flex flex-col overflow-hidden rounded-t-[26px] sm:rounded-[28px] bg-[#120c24]/98 border border-pink-400/50 shadow-2xl"
      >
        {/* Top Bar */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-pink-300/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 text-white flex items-center justify-center shrink-0 shadow">
              <Crown className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-black text-white font-heading truncate">
                Hệ Thống 3 Gói Học Chuẩn — Cơ Bản · Nâng Cao · VIP Pro
              </h2>
              <p className="text-[11px] text-pink-200/85 truncate">
                {reasonText || 'Phân chia minh bạch Khóa học · Bài tập · Đề thi · AI — mở khóa tự động ngay sau khi nạp gói'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Đóng cửa sổ gói học"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-pink-500/40 text-white flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-5">
          {/* 3-Tier Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {SUBSCRIPTION_TIERS.map((tier) => {
              const price = Number(prices[tier.id] ?? tier.defaultPriceVnd) || 0;
              const isCurrent = effectiveTier === tier.id;
              const isSelected = selectedTier === tier.id;
              const canSelect = tier.id !== 'basic';

              return (
                <div
                  key={tier.id}
                  onClick={() => canSelect && setSelectedTier(tier.id)}
                  className={`rounded-2xl p-4 border transition flex flex-col justify-between gap-3.5 ${
                    canSelect ? 'cursor-pointer' : ''
                  } ${
                    isSelected
                      ? 'border-pink-400 bg-gradient-to-b from-pink-500/20 to-[#18102f]/90 shadow-[0_0_28px_rgba(244,114,182,0.22)]'
                      : 'border-pink-300/25 bg-[#16102b]/70 hover:border-pink-300/55'
                  }`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-sm font-black text-white">
                        <span>{tier.icon}</span>
                        <span>Gói {tier.name}</span>
                      </span>
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${tier.pillCls}`}>
                        {isCurrent ? '✓ Đang dùng' : tier.badge}
                      </span>
                    </div>

                    <div>
                      <div className="text-xl sm:text-2xl font-black text-white font-mono-code">
                        {formatVnd(price)}
                      </div>
                      <div className="text-[10.5px] text-pink-200/80 font-semibold">
                        {tier.id === 'basic'
                          ? 'Miễn phí khởi đầu • Mở tuần tự từ Cấp 1'
                          : `${cfg.durationDays?.[tier.id] || (tier.id === 'vip_pro' ? 365 : 90)} ngày toàn quyền`}
                      </div>
                    </div>

                    <div className="space-y-2 pt-2 border-t border-pink-300/15 text-[11px] leading-relaxed">
                      <div className="flex items-start gap-2 text-slate-100">
                        <BookOpen className="w-3.5 h-3.5 text-pink-300 shrink-0 mt-0.5" />
                        <span><strong className="text-pink-200">Khóa học:</strong> {tier.division.courses}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-100">
                        <Gamepad2 className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                        <span><strong className="text-pink-200">Bài tập:</strong> {tier.division.exercises}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-100">
                        <GraduationCap className="w-3.5 h-3.5 text-fuchsia-300 shrink-0 mt-0.5" />
                        <span><strong className="text-pink-200">Đề thi:</strong> {tier.division.exams}</span>
                      </div>
                      <div className="flex items-start gap-2 text-slate-100">
                        <Bot className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                        <span><strong className="text-pink-200">AI &amp; Tiện ích:</strong> {tier.division.aiAndTools}</span>
                      </div>
                    </div>
                  </div>

                  {tier.id === 'basic' ? (
                    <div className="w-full py-2 rounded-xl bg-white/5 border border-pink-300/20 text-center text-[11px] font-bold text-slate-300">
                      {isCurrent ? 'Gói hiện tại của bạn' : 'Đã bao gồm trong gói cao hơn'}
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setSelectedTier(tier.id)}
                      className={`w-full py-2.5 rounded-xl font-black text-xs transition cursor-pointer flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-pink-400 via-rose-400 to-fuchsia-400 text-slate-950 shadow'
                          : 'bg-pink-500/18 border border-pink-300/45 text-pink-100 hover:bg-pink-500/30'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{isSelected ? `Đang chọn Gói ${tier.name}` : `Chọn Gói ${tier.name}`}</span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Payment + Instant Voucher Activation Panel */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Left: VietQR Bank Transfer Top-Up */}
            <div className="rounded-2xl p-4 border border-pink-300/35 bg-[#17102e]/85 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-pink-300" />
                  <span>Nạp Tiền Mở Khóa Gói {selectedTier === 'vip_pro' ? '👑 VIP Pro' : '💎 Nâng Cao'}</span>
                </h3>
                <span className="text-xs font-black font-mono-code text-pink-300">
                  {formatVnd(selectedPrice)}
                </span>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3.5">
                {qrSvgUri && (
                  <div className="p-2 rounded-2xl bg-white shrink-0 border-2 border-pink-300">
                    <img src={qrSvgUri} alt="Mã QR chuyển khoản" className="w-32 h-32 block" />
                  </div>
                )}
                <div className="flex-1 w-full space-y-1.5 text-[11px]">
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-300">Ngân hàng:</span>
                    <span className="font-black text-white truncate">{cfg.bankName || 'MB Bank'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-300">Số TK:</span>
                    <button
                      type="button"
                      onClick={() => copyText(cfg.bankAccountNumber || '0999888666', 'Số tài khoản')}
                      className="font-black font-mono-code text-pink-200 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{cfg.bankAccountNumber || '0999888666'}</span>
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                    <span className="text-slate-300">Chủ TK:</span>
                    <span className="font-black text-white truncate">{cfg.bankAccountName || 'KIDS ACADEMY PRO'}</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-pink-500/15 border border-pink-300/40">
                    <span className="text-pink-200">Nội dung CK:</span>
                    <button
                      type="button"
                      onClick={() => copyText(previewTransferCode, 'Nội dung chuyển khoản')}
                      className="font-black font-mono-code text-white inline-flex items-center gap-1 cursor-pointer"
                    >
                      <span>{previewTransferCode}</span>
                      <Copy className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              <input
                type="text"
                value={transferNote}
                onChange={(e) => setTransferNote(e.target.value)}
                placeholder="Ghi chú chuyển khoản / SĐT Zalo (không bắt buộc)..."
                className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-pink-300/30 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
              />

              <button
                type="button"
                disabled={submittingOrder}
                onClick={handleSubmitOrder}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-pink-400 via-rose-400 to-fuchsia-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow"
              >
                {submittingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>Tôi Đã Chuyển Khoản — Gửi Duyệt Mở Khóa Gói</span>
              </button>
            </div>

            {/* Right: Instant Activation Voucher + Order Status */}
            <div className="rounded-2xl p-4 border border-pink-300/35 bg-[#17102e]/85 flex flex-col justify-between gap-4">
              <form onSubmit={handleRedeemVoucher} className="space-y-2.5">
                <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                  <KeyRound className="w-4 h-4 text-pink-300" />
                  <span>Kích Hoạt Tức Thì Bằng Mã Gói (Voucher Admin)</span>
                </h3>
                <p className="text-[11px] text-slate-300">
                  Nhập mã do Siêu Admin cấp để tự động mở khóa toàn bộ khóa học, bài tập &amp; đề thi trong 1 giây:
                </p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={voucherInput}
                    onChange={(e) => setVoucherInput(e.target.value.toUpperCase())}
                    placeholder="VD: VIPPRO-XXXXXX"
                    className="flex-1 px-3 py-2 rounded-xl bg-slate-950/80 border border-pink-300/35 text-xs font-mono-code font-black text-white placeholder-slate-500 uppercase focus:border-pink-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={redeeming || !voucherInput.trim()}
                    className="px-4 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-black text-xs cursor-pointer disabled:opacity-50 shrink-0"
                  >
                    {redeeming ? '...' : 'Kích Hoạt'}
                  </button>
                </div>
              </form>

              {/* Recent Top-up Orders */}
              <div className="space-y-2 pt-2 border-t border-pink-300/15">
                <div className="text-[11px] font-black text-pink-200 flex items-center justify-between">
                  <span>🧾 Lịch Sử Đơn Nạp Gói Của Bạn</span>
                  <span className="font-mono-code text-slate-300">{(subState.orders || []).length} đơn</span>
                </div>
                {(subState.orders || []).length === 0 ? (
                  <p className="text-[11px] text-slate-400">Chưa có đơn nạp gói nào.</p>
                ) : (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                    {subState.orders.slice(0, 6).map((ord) => (
                      <div
                        key={ord.id}
                        className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[10.5px]"
                      >
                        <div className="min-w-0">
                          <span className="font-mono-code font-black text-white">{ord.orderCode}</span>
                          <span className="text-slate-300 ml-1.5">{formatVnd(ord.amountVnd)}</span>
                        </div>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-black shrink-0 ${
                          ord.status === 'approved'
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : ord.status === 'rejected'
                              ? 'bg-rose-500/20 text-rose-300'
                              : 'bg-amber-500/20 text-amber-200'
                        }`}>
                          {ord.status === 'approved' ? <CheckCircle2 className="w-3 h-3" /> : ord.status === 'rejected' ? <XCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                          {ord.status === 'approved' ? 'Đã mở khóa' : ord.status === 'rejected' ? 'Từ chối' : 'Chờ duyệt'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </ViewportModalPortal>
  );
}
