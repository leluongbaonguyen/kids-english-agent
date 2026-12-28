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
  Bot,
  Lock,
  Wallet,
  Table2,
  Download,
  ShieldCheck
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';
import {
  DEFAULT_ADMIN_BANK,
  resolveVietnamBank,
  formatAccountNumberDisplay,
  buildVietQrEmvPayload,
  verifyVietQrEmvPayload
} from '../utils/vietQrEmvGenerator.js';
import {
  DEFAULT_20_PROMO_VOUCHERS,
  computePromoDiscount
} from '../constants/promoVouchers20.js';
import {
  SUBSCRIPTION_TIERS,
  SYSTEM_FEATURE_MATRIX,
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  fetchMySubscriptionFromServer,
  createTopUpOrder,
  purchaseTierWithWallet,
  redeemActivationVoucher,
  validatePromoCodeOnServer,
  computeUpgradePayableVnd,
  formatVnd,
  getEffectiveUserTier,
  sanitizeTierId,
  getTierMeta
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
  const [modalTab, setModalTab] = useState('plans'); // 'plans' | 'matrix'
  const [selectedTier, setSelectedTier] = useState(() =>
    sanitizeTierId(initialTier) === 'basic' ? 'advanced' : sanitizeTierId(initialTier)
  );
  const [transferNote, setTransferNote] = useState('');
  const [voucherInput, setVoucherInput] = useState('');
  const [selectedPromoCode, setSelectedPromoCode] = useState('');
  const [promoManualInput, setPromoManualInput] = useState('');
  const [promoFilterCat, setPromoFilterCat] = useState('all'); // 'all' | 'holiday' | 'new_student' | 'campaign'
  const [promoError, setPromoError] = useState('');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [buyingWallet, setBuyingWallet] = useState(false);
  const [redeeming, setRedeeming] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (!isOpen) return undefined;
    setModalError('');
    if (initialTier && sanitizeTierId(initialTier) !== 'basic') {
      setSelectedTier(sanitizeTierId(initialTier));
    }
    fetchMySubscriptionFromServer().then((r) => {
      if (!r?.ok && r?.error && r.error !== 'offline') {
        setModalError(r.error);
      }
    });
    return subscribeSubscriptionState(setSubState);
  }, [isOpen, initialTier]);

  const effectiveTier = getEffectiveUserTier(currentUser);
  const effectiveMeta = getTierMeta(effectiveTier);
  const cfg = subState.billingConfig || {};
  const prices = cfg.pricesVnd || { basic: 0, advanced: 199000, vip_pro: 499000 };
  const isNewStudent = subState.isNewStudent !== undefined
    ? Boolean(subState.isNewStudent)
    : !(subState.orders || []).some((o) => o.status === 'approved');
  const activePromoList = useMemo(() => {
    const src = Array.isArray(subState.promoVouchers) && subState.promoVouchers.length > 0
      ? subState.promoVouchers
      : DEFAULT_20_PROMO_VOUCHERS;
    return src.filter((p) => p.active !== false);
  }, [subState.promoVouchers]);

  const payable = useMemo(
    () =>
      computeUpgradePayableVnd({
        currentTier: effectiveTier,
        targetTier: selectedTier,
        expiresAt: subState.expiresAt,
        walletBalance: subState.walletBalance,
        billingConfig: cfg
      }),
    [effectiveTier, selectedTier, subState.expiresAt, subState.walletBalance, cfg]
  );

  const activePromoObj = useMemo(
    () => activePromoList.find((p) => String(p.code).toUpperCase() === String(selectedPromoCode).toUpperCase()) || null,
    [activePromoList, selectedPromoCode]
  );

  const promoCalc = useMemo(
    () =>
      computePromoDiscount(payable.netPriceVnd, activePromoObj, {
        targetTier: selectedTier,
        isNewStudent: isNewStudent || currentUser?.role === 'admin'
      }),
    [payable.netPriceVnd, activePromoObj, selectedTier, isNewStudent, currentUser?.role]
  );

  const finalPayableVnd = promoCalc.applied ? promoCalc.finalPriceVnd : payable.netPriceVnd;
  const canPayFinalWithWallet = selectedTier !== 'basic' && finalPayableVnd > 0 && payable.walletBalance >= finalPayableVnd;

  const previewTransferCode =
    createdOrder?.orderCode ||
    `KA-${selectedTier === 'vip_pro' ? 'VIP' : 'ADV'}-${String(currentUser?.username || 'USER').toUpperCase().slice(0, 6)}${promoCalc.applied ? `-${promoCalc.code.slice(0, 6)}` : ''}`;

  const resolvedBank = useMemo(
    () =>
      resolveVietnamBank({
        bankBin: cfg.bankBin,
        bankCode: cfg.bankCode,
        bankName: cfg.bankName
      }),
    [cfg.bankBin, cfg.bankCode, cfg.bankName]
  );

  const activeAccountNumber = cfg.bankAccountNumber || DEFAULT_ADMIN_BANK.bankAccountNumber;
  const activeAccountName = cfg.bankAccountName || DEFAULT_ADMIN_BANK.bankAccountName;

  const vietQrData = useMemo(() => {
    const emvPayload = buildVietQrEmvPayload({
      bankBin: cfg.bankBin || resolvedBank.bin,
      bankCode: cfg.bankCode || resolvedBank.code,
      bankName: cfg.bankName || resolvedBank.fullName,
      accountNumber: activeAccountNumber,
      amount: finalPayableVnd,
      addInfo: previewTransferCode
    });
    const verification = verifyVietQrEmvPayload(emvPayload);
    let svgUri = '';
    try {
      svgUri = buildQrSvgDataUri(emvPayload, { dark: '#0b0b0f', light: '#ffffff', quiet: 4 });
    } catch {}
    return { emvPayload, verification, svgUri };
  }, [cfg.bankBin, cfg.bankCode, cfg.bankName, resolvedBank.bin, resolvedBank.code, resolvedBank.fullName, activeAccountNumber, finalPayableVnd, previewTransferCode]);

  const handleDownloadQrSvg = () => {
    if (!vietQrData.svgUri) return;
    try {
      const a = document.createElement('a');
      a.href = vietQrData.svgUri;
      a.download = `VietQR-${resolvedBank.code}-${previewTransferCode}.svg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      addToast?.('📥 Đã tải ảnh mã VietQR NAPAS 247 chuẩn ngân hàng!', 'success');
    } catch {
      addToast?.('Không thể tải ảnh QR lúc này.', 'error');
    }
  };

  if (!isOpen) return null;

  const copyText = (text, label) => {
    try {
      navigator.clipboard?.writeText(String(text));
      addToast?.(`📋 Đã sao chép ${label}!`, 'success');
    } catch {
      addToast?.(`${label}: ${text}`, 'info');
    }
  };

  const handleApplyPromoCode = async (rawCode) => {
    const code = String(rawCode || '').trim().toUpperCase();
    setPromoError('');
    if (!code) {
      setSelectedPromoCode('');
      return;
    }
    const localMatch = activePromoList.find((p) => String(p.code).toUpperCase() === code);
    if (localMatch) {
      const check = computePromoDiscount(payable.netPriceVnd, localMatch, {
        targetTier: selectedTier,
        isNewStudent: isNewStudent || currentUser?.role === 'admin'
      });
      if (!check.applied) {
        setPromoError(check.reason || 'Mã chưa áp dụng được cho gói này.');
        addToast?.(`⚠️ ${check.reason}`, 'warning');
        return;
      }
      setSelectedPromoCode(localMatch.code);
      setPromoManualInput(localMatch.code);
      addToast?.(`🎁 Đã áp mã ${localMatch.code}: Giảm ${check.discountPercent}% (-${formatVnd(check.discountVnd)})!`, 'success');
      return;
    }
    try {
      const res = await validatePromoCodeOnServer(code, selectedTier);
      if (res?.applied) {
        setSelectedPromoCode(res.code);
        setPromoManualInput(res.code);
        addToast?.(`🎁 Đã áp mã ${res.code}: Giảm ${res.discountPercent}%!`, 'success');
      }
    } catch (err) {
      const msg = err?.message || 'Mã khuyến mãi không hợp lệ.';
      setPromoError(msg);
      addToast?.(`⚠️ ${msg}`, 'warning');
    }
  };

  const handleSubmitOrder = async () => {
    setSubmittingOrder(true);
    try {
      const res = await createTopUpOrder({
        targetTier: selectedTier,
        paymentMethod: 'vietqr',
        promoCode: promoCalc.applied ? promoCalc.code : '',
        transferNote: transferNote.trim() || `Chuyển khoản nâng cấp gói ${selectedTier === 'vip_pro' ? 'VIP Pro' : 'Nâng Cao'}`
      });
      if (res?.order) {
        setCreatedOrder(res.order);
        addToast?.(
          `✅ Đã gửi đơn nạp ${res.order.orderCode} (${formatVnd(res.order.amountVnd)})! Admin duyệt sẽ mở khóa ngay.`,
          'success'
        );
      }
    } catch (err) {
      addToast?.(err?.message || 'Không thể tạo đơn nạp tiền. Vui lòng thử lại.', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleWalletPurchase = async () => {
    setBuyingWallet(true);
    try {
      const res = await purchaseTierWithWallet(selectedTier, promoCalc.applied ? promoCalc.code : '');
      addToast?.(res?.message || '🎉 Mở khóa gói bằng số dư ví thành công!', 'success');
      onClose?.();
    } catch (err) {
      addToast?.(err?.message || 'Không thể thanh toán bằng ví lúc này.', 'error');
    } finally {
      setBuyingWallet(false);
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

  const aiUsage = subState.aiUsage || { used: 0, limit: 30, remaining: 30 };

  return (
    <ViewportModalPortal
      onClose={onClose}
      mobileSheet
      zIndexClass="z-[999945]"
      ariaLabel="Nâng cấp 3 gói học Cơ Bản, Nâng Cao và VIP Pro"
      backdropClassName="bg-[#090614]/88"
    >
      <div
        data-subscription-modal="true"
        className="mobile-bottom-sheet viewport-modal-panel w-full max-w-5xl max-h-[92dvh] flex flex-col overflow-hidden rounded-t-[26px] sm:rounded-[28px] bg-[#120c24]/98 border border-pink-400/50 shadow-2xl"
      >
        {/* Top Bar */}
        <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-pink-300/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 text-white flex items-center justify-center shrink-0 shadow">
              <Crown className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-lg font-black text-white font-heading truncate">
                Hệ Thống 3 Gói Học Toàn Diện — Cơ Bản · Nâng Cao · VIP Pro
              </h2>
              <p className="text-[11px] text-pink-200/90 truncate">
                {reasonText || 'Gói Nâng Cao & VIP Pro được khóa bảo mật — nộp tiền, dùng ví, mã Voucher hoặc Admin duyệt sẽ mở khóa live tức thì'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="inline-flex p-1 rounded-xl bg-white/[0.06] border border-pink-300/30 text-[11px] font-black">
              <button
                type="button"
                onClick={() => setModalTab('plans')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition ${
                  modalTab === 'plans' ? 'rose-btn-primary' : 'text-pink-100/80 hover:text-white'
                }`}
              >
                💳 Gói &amp; Nạp Tiền
              </button>
              <button
                type="button"
                data-subscription-matrix-tab="true"
                onClick={() => setModalTab('matrix')}
                className={`px-2.5 py-1 rounded-lg cursor-pointer transition inline-flex items-center gap-1 ${
                  modalTab === 'matrix' ? 'rose-btn-primary' : 'text-pink-100/80 hover:text-white'
                }`}
              >
                <Table2 className="w-3 h-3" />
                <span>Ma Trận 16 Phân Hệ</span>
              </button>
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
        </div>

        {/* Account Entitlement Summary Ribbon */}
        <div className="shrink-0 px-4 sm:px-6 py-2 bg-pink-500/10 border-b border-pink-300/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-black text-white">
              {effectiveMeta.icon} Đang sử dụng: <span className="text-pink-200">Gói {effectiveMeta.name}</span>
              {subState.daysRemaining !== null && effectiveTier !== 'basic' && (
                <span className="ml-1.5 text-emerald-300 font-mono-code">({subState.daysRemaining} ngày còn lại)</span>
              )}
            </span>
            <span className="text-pink-100/85">
              🤖 Gia sư AI hôm nay:{' '}
              <strong className="font-mono-code text-white">
                {aiUsage.unlimited || effectiveTier === 'vip_pro' ? 'Không giới hạn' : `${aiUsage.used}/${aiUsage.limit} lượt`}
              </strong>
            </span>
          </div>
          <div className="inline-flex items-center gap-1.5 font-black text-emerald-300">
            <Wallet className="w-3.5 h-3.5" />
            <span>Ví tài khoản: {formatVnd(subState.walletBalance || 0)}</span>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 space-y-5">
          {modalError && (
            <div
              data-subscription-error="true"
              className="rounded-2xl px-4 py-2.5 bg-rose-500/18 border border-rose-400/55 text-rose-100 text-xs font-bold flex flex-wrap items-center justify-between gap-2"
            >
              <span>⚠️ Không tải được dữ liệu gói từ máy chủ: {modalError}</span>
              <button
                type="button"
                onClick={() => {
                  setModalError('');
                  fetchMySubscriptionFromServer().then((r) => {
                    if (!r?.ok && r?.error && r.error !== 'offline') setModalError(r.error);
                  });
                }}
                className="px-2.5 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/45 border border-rose-300/60 text-white text-[11px] font-black cursor-pointer shrink-0"
              >
                🔄 Thử lại
              </button>
            </div>
          )}

          {modalTab === 'matrix' ? (
            <div data-subscription-matrix-view="true" className="space-y-4">
              <div className="rounded-2xl border border-pink-300/35 overflow-hidden bg-[#160f2d]/90">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-[11.5px]">
                    <thead>
                      <tr className="bg-pink-500/18 border-b border-pink-300/30 text-white">
                        <th className="py-3 px-3.5 font-black">Phân Hệ Toàn Hệ Thống</th>
                        <th className="py-3 px-3 font-black text-pink-200">🌸 Cơ Bản (Miễn phí)</th>
                        <th className="py-3 px-3 font-black text-fuchsia-200">🔒 💎 Nâng Cao ({formatVnd(prices.advanced ?? 199000)})</th>
                        <th className="py-3 px-3 font-black text-rose-200">🔒 👑 VIP Pro ({formatVnd(prices.vip_pro ?? 499000)})</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-pink-300/15">
                      {SYSTEM_FEATURE_MATRIX.map((row) => (
                        <tr key={row.id} className="hover:bg-pink-500/[0.06] transition">
                          <td className="py-2.5 px-3.5 font-black text-white whitespace-nowrap">
                            <span className="mr-1.5">{row.icon}</span>
                            {row.area}
                          </td>
                          <td className="py-2.5 px-3 text-slate-200">{row.basic}</td>
                          <td className="py-2.5 px-3 text-pink-100 font-semibold">{row.advanced}</td>
                          <td className="py-2.5 px-3 text-rose-100 font-bold">{row.vip_pro}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setModalTab('plans')}
                  className="rose-btn-primary px-5 py-2.5 rounded-xl text-xs font-black cursor-pointer"
                >
                  💳 Chuyển Sang Nộp Tiền / Mở Khóa Ngay →
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* 3-Tier Cards Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
                {SUBSCRIPTION_TIERS.map((tier) => {
                  const price = Number(prices[tier.id] ?? tier.defaultPriceVnd) || 0;
                  const isCurrent = effectiveTier === tier.id;
                  const isUnlockedForUser =
                    effectiveTier === 'vip_pro' ||
                    (effectiveTier === 'advanced' && tier.id !== 'vip_pro') ||
                    tier.id === 'basic';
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
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border inline-flex items-center gap-1 ${tier.pillCls}`}>
                            {!isUnlockedForUser && <Lock className="w-2.5 h-2.5" />}
                            <span>{isCurrent ? '✓ Đang dùng' : isUnlockedForUser ? '✓ Đã mở' : 'Đang khóa'}</span>
                          </span>
                        </div>

                        <div>
                          <div className="text-xl sm:text-2xl font-black text-white font-mono-code">
                            {formatVnd(price)}
                          </div>
                          <div className="text-[10.5px] text-pink-200/80 font-semibold">
                            {tier.id === 'basic'
                              ? 'Miễn phí khởi đầu • Mở tuần tự từ Cấp 1'
                              : `${cfg.durationDays?.[tier.id] || (tier.id === 'vip_pro' ? 365 : 90)} ngày • Nộp tiền hoặc Admin mở`}
                          </div>
                        </div>

                        <div className="space-y-2 pt-2 border-t border-pink-300/15 text-[11px] leading-relaxed">
                          <div className="flex items-start gap-2 text-slate-100">
                            <BookOpen className="w-3.5 h-3.5 text-pink-300 shrink-0 mt-0.5" />
                            <span><strong className="text-pink-200">Khóa học:</strong> {tier.division.courses}</span>
                          </div>
                          <div className="flex items-start gap-2 text-slate-100">
                            <Gamepad2 className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                            <span><strong className="text-pink-200">Bài tập &amp; Game:</strong> {tier.division.exercises}</span>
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
                              ? 'rose-btn-primary'
                              : 'bg-pink-500/18 border border-pink-300/45 text-pink-100 hover:bg-pink-500/30'
                          }`}
                        >
                          {isSelected ? <Check className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                          <span>{isSelected ? `Đang chọn mở Gói ${tier.name}` : `Chọn mở khóa Gói ${tier.name}`}</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Payment + 20–40% Holiday/New-Student Promos + Instant Activation Panel (STRICT ZERO-OVERFLOW GRID!) */}
              <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1.22fr)_minmax(0,0.78fr)] gap-4 items-start">
                {/* Left: VietQR Bank Transfer + Instant Wallet Purchase (ZERO OVERFLOW!) */}
                <div
                  data-vietqr-payment-panel="true"
                  className="min-w-0 w-full overflow-hidden rounded-2xl p-3.5 sm:p-4 border border-pink-300/35 bg-[#17102e]/85 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 min-w-0">
                    <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5 min-w-0">
                      <CreditCard className="w-4 h-4 text-pink-300 shrink-0" />
                      <span className="truncate">Nộp Tiền Mở Khóa {selectedTier === 'vip_pro' ? '👑 VIP Pro' : '💎 Nâng Cao'}</span>
                    </h3>
                    <div className="text-right shrink-0">
                      <div className="flex items-center justify-end gap-1.5">
                        {promoCalc.applied && (
                          <span className="text-[11px] font-mono-code text-slate-400 line-through">
                            {formatVnd(payable.netPriceVnd)}
                          </span>
                        )}
                        <span className="text-sm font-black font-mono-code text-emerald-300">
                          {formatVnd(finalPayableVnd)}
                        </span>
                      </div>
                      {promoCalc.applied && (
                        <div className="text-[10px] text-amber-300 font-black">
                          🎁 Mã {promoCalc.code}: -{promoCalc.discountPercent}% (-{formatVnd(promoCalc.discountVnd)})
                        </div>
                      )}
                      {payable.prorationCreditVnd > 0 && (
                        <div className="text-[9.5px] text-emerald-300 font-bold">
                          Đã trừ ưu đãi nâng cấp -{formatVnd(payable.prorationCreditVnd)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Interactive 20–40% Holiday & New-Student Promo Voucher Strip */}
                  <div
                    data-checkout-promo-strip="true"
                    className="rounded-xl p-2.5 bg-pink-500/10 border border-pink-300/30 space-y-2 min-w-0 overflow-hidden"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="text-[10.5px] font-black text-amber-200 flex items-center gap-1">
                        <span>🎁</span>
                        <span>Ưu Đãi Giảm 20–40% (Lễ Tết &amp; Học Viên Mới)</span>
                      </span>
                      <div className="flex items-center gap-1 text-[9.5px] font-black">
                        {[
                          { id: 'all', label: `Tất cả (${activePromoList.length})` },
                          { id: 'holiday', label: '🧧 Lễ Tết' },
                          { id: 'new_student', label: '🎒 HV Mới' }
                        ].map((tab) => (
                          <button
                            key={tab.id}
                            type="button"
                            onClick={() => setPromoFilterCat(tab.id)}
                            className={`px-2 py-0.5 rounded-lg border cursor-pointer transition ${
                              promoFilterCat === tab.id
                                ? 'bg-pink-500/35 border-pink-300 text-white'
                                : 'bg-white/5 border-white/10 text-slate-300 hover:text-white'
                            }`}
                          >
                            {tab.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 min-w-0">
                      <input
                        type="text"
                        value={promoManualInput}
                        onChange={(e) => setPromoManualInput(e.target.value.toUpperCase())}
                        placeholder="Nhập mã giảm 20-40% (VD: TET2026, NEWSTUDENT30)..."
                        className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-pink-300/30 text-[11px] font-mono-code font-bold text-white uppercase focus:border-pink-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyPromoCode(promoManualInput)}
                        className="px-2.5 py-1.5 rounded-lg bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-[10.5px] cursor-pointer shrink-0"
                      >
                        Áp Mã
                      </button>
                      {promoCalc.applied && (
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedPromoCode('');
                            setPromoManualInput('');
                            setPromoError('');
                          }}
                          className="px-2 py-1.5 rounded-lg bg-white/10 hover:bg-rose-500/30 text-slate-200 font-black text-[10px] cursor-pointer shrink-0"
                        >
                          Bỏ
                        </button>
                      )}
                    </div>

                    {promoError && (
                      <div className="text-[10px] font-bold text-rose-300">{promoError}</div>
                    )}

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar">
                      {activePromoList
                        .filter((p) => promoFilterCat === 'all' || p.category === promoFilterCat)
                        .slice(0, 20)
                        .map((p) => {
                          const isSelectedPromo = promoCalc.applied && promoCalc.code === p.code;
                          return (
                            <button
                              key={p.code}
                              type="button"
                              data-promo-chip={p.code}
                              onClick={() => (isSelectedPromo ? setSelectedPromoCode('') : handleApplyPromoCode(p.code))}
                              className={`shrink-0 px-2 py-1 rounded-lg border text-[10px] font-black transition cursor-pointer inline-flex items-center gap-1 ${
                                isSelectedPromo
                                  ? 'bg-emerald-500/30 border-emerald-300 text-emerald-100 shadow'
                                  : 'bg-slate-950/70 border-pink-300/30 text-pink-100 hover:border-amber-300/70'
                              }`}
                              title={`${p.title} — ${p.description}`}
                            >
                              <span>{p.badgeIcon || '🎁'}</span>
                              <span className="font-mono-code">{p.code}</span>
                              <span className="px-1 rounded bg-amber-400/20 text-amber-200">-{p.discountPercent}%</span>
                            </button>
                          );
                        })}
                    </div>
                  </div>

                  {canPayFinalWithWallet && (
                    <button
                      type="button"
                      data-wallet-instant-buy-btn="true"
                      disabled={buyingWallet}
                      onClick={handleWalletPurchase}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow min-w-0"
                    >
                      {buyingWallet ? <Loader2 className="w-4 h-4 animate-spin shrink-0" /> : <Wallet className="w-4 h-4 shrink-0" />}
                      <span className="truncate">⚡ Mở Khóa Tức Thì Bằng Ví ({formatVnd(finalPayableVnd)} — Ví có {formatVnd(payable.walletBalance)})</span>
                    </button>
                  )}

                  {/* Strictly Contained VietQR + Bank Info Grid (ZERO Horizontal Overflow!) */}
                  <div className="grid grid-cols-1 md:grid-cols-[174px_minmax(0,1fr)] gap-3 items-start w-full min-w-0">
                    {vietQrData.svgUri && cfg.qrEnabled !== false && (
                      <div
                        data-vietqr-emv-card="true"
                        className="w-[174px] mx-auto md:mx-0 rounded-2xl bg-white p-2.5 shrink-0 border-2 border-pink-300 shadow-lg text-center space-y-1.5"
                      >
                        <div className="flex items-center justify-center gap-1 text-[10.5px] font-black tracking-wide uppercase truncate" style={{ color: resolvedBank.color }}>
                          <span>{resolvedBank.shortName}</span>
                        </div>
                        <img
                          src={vietQrData.svgUri}
                          alt={`Mã VietQR NAPAS 247 ${resolvedBank.shortName}`}
                          className="w-[144px] h-[144px] mx-auto block rounded-lg"
                        />
                        <div className="flex items-center justify-center gap-1.5 text-[9px] font-black">
                          <span className="text-rose-600 tracking-tight">VIETQR</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-sky-700 italic">napas 247</span>
                        </div>
                        <button
                          type="button"
                          onClick={handleDownloadQrSvg}
                          className="w-full py-1 rounded-lg bg-slate-100 hover:bg-pink-50 text-slate-800 text-[9.5px] font-black inline-flex items-center justify-center gap-1 cursor-pointer transition"
                        >
                          <Download className="w-3 h-3 shrink-0" />
                          <span>Tải mã QR</span>
                        </button>
                      </div>
                    )}

                    <div className="min-w-0 w-full space-y-1.5 text-[11px] overflow-hidden">
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold min-w-0">
                        <span className="inline-flex items-center gap-1 min-w-0 truncate">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">EMVCo · NAPAS 247 (Tự điền tiền &amp; ND)</span>
                        </span>
                        <span className="font-mono-code text-[9.5px] text-emerald-300 shrink-0 whitespace-nowrap">
                          CRC {vietQrData.verification?.crc || 'OK'}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 min-w-0">
                        <span className="text-slate-300 shrink-0 whitespace-nowrap">Ngân hàng:</span>
                        <span className="font-black text-white truncate text-right min-w-0" title={cfg.bankName || resolvedBank.fullName}>
                          {resolvedBank.shortName} ({resolvedBank.code})
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 min-w-0">
                        <span className="text-slate-300 shrink-0 whitespace-nowrap">Số TK:</span>
                        <button
                          type="button"
                          onClick={() => copyText(activeAccountNumber, 'Số tài khoản')}
                          className="font-black font-mono-code text-pink-200 inline-flex items-center gap-1 cursor-pointer min-w-0 max-w-[70%]"
                        >
                          <span className="truncate">{formatAccountNumberDisplay(activeAccountNumber)}</span>
                          <Copy className="w-3 h-3 shrink-0" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 min-w-0">
                        <span className="text-slate-300 shrink-0 whitespace-nowrap">Chủ TK:</span>
                        <span className="font-black text-white truncate text-right min-w-0" title={activeAccountName}>
                          {activeAccountName}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 min-w-0">
                        <span className="text-slate-300 shrink-0 whitespace-nowrap">Số tiền:</span>
                        <button
                          type="button"
                          onClick={() => copyText(String(finalPayableVnd), 'Số tiền chuyển khoản')}
                          className="font-black font-mono-code text-emerald-300 inline-flex items-center gap-1 cursor-pointer min-w-0"
                        >
                          <span className="truncate">{formatVnd(finalPayableVnd)}</span>
                          <Copy className="w-3 h-3 shrink-0" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-pink-500/15 border border-pink-300/40 min-w-0">
                        <span className="text-pink-200 shrink-0 whitespace-nowrap">Nội dung CK:</span>
                        <button
                          type="button"
                          onClick={() => copyText(previewTransferCode, 'Nội dung chuyển khoản')}
                          className="font-black font-mono-code text-white inline-flex items-center gap-1 cursor-pointer min-w-0 max-w-[65%]"
                        >
                          <span className="truncate">{previewTransferCode}</span>
                          <Copy className="w-3 h-3 shrink-0" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={transferNote}
                    onChange={(e) => setTransferNote(e.target.value)}
                    placeholder="Ghi chú chuyển khoản / SĐT Zalo để Admin duyệt nhanh..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950/75 border border-pink-300/30 text-xs text-white placeholder-slate-400 focus:border-pink-400 focus:outline-none"
                  />

                  <button
                    type="button"
                    disabled={submittingOrder}
                    onClick={handleSubmitOrder}
                    className="w-full py-2.5 rounded-xl rose-btn-primary font-black text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow"
                  >
                    {submittingOrder ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>Tôi Đã Chuyển Khoản — Gửi Admin Duyệt Mở Khóa</span>
                  </button>
                </div>

                {/* Right: Instant Activation Voucher + Order Status */}
                <div className="min-w-0 w-full overflow-hidden rounded-2xl p-3.5 sm:p-4 border border-pink-300/35 bg-[#17102e]/85 flex flex-col justify-between gap-4">
                  <form onSubmit={handleRedeemVoucher} className="space-y-2.5">
                    <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                      <KeyRound className="w-4 h-4 text-pink-300" />
                      <span>Kích Hoạt Tức Thì Bằng Mã Gói (Voucher Admin)</span>
                    </h3>
                    <p className="text-[11px] text-slate-300">
                      Nhập mã kích hoạt do Siêu Admin cấp để mở khóa ngay toàn bộ Khóa học, Bài tập, Đề thi &amp; AI trong 1 giây:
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
                      <span>🧾 Lịch Sử Đơn Nộp Tiền &amp; Mở Khóa</span>
                      <span className="font-mono-code text-slate-300">{(subState.orders || []).length} đơn</span>
                    </div>
                    {(subState.orders || []).length === 0 ? (
                      <p className="text-[11px] text-slate-400">Chưa có đơn nạp gói nào.</p>
                    ) : (
                      <div className="space-y-1.5 max-h-40 overflow-y-auto custom-scrollbar">
                        {subState.orders.slice(0, 8).map((ord) => (
                          <div
                            key={ord.id}
                            className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-[10.5px]"
                          >
                            <div className="min-w-0">
                              <span className="font-mono-code font-black text-white">{ord.orderCode}</span>
                              <span className="text-pink-200 ml-1.5">
                                {ord.targetTier === 'vip_pro' ? 'VIP' : 'Nâng Cao'}
                              </span>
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
                              {ord.status === 'approved' ? 'Đã mở khóa' : ord.status === 'rejected' ? 'Từ chối' : 'Chờ Admin duyệt'}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </ViewportModalPortal>
  );
}
