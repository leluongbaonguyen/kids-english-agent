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
  SUBSCRIPTION_TIERS,
  SYSTEM_FEATURE_MATRIX,
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  fetchMySubscriptionFromServer,
  createTopUpOrder,
  purchaseTierWithWallet,
  redeemActivationVoucher,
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

  const previewTransferCode =
    createdOrder?.orderCode ||
    `KA-${selectedTier === 'vip_pro' ? 'VIP' : 'ADV'}-${String(currentUser?.username || 'USER').toUpperCase().slice(0, 8)}`;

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
      amount: payable.netPriceVnd,
      addInfo: previewTransferCode
    });
    const verification = verifyVietQrEmvPayload(emvPayload);
    let svgUri = '';
    try {
      svgUri = buildQrSvgDataUri(emvPayload, { dark: '#0b0b0f', light: '#ffffff', quiet: 4 });
    } catch {}
    return { emvPayload, verification, svgUri };
  }, [cfg.bankBin, cfg.bankCode, cfg.bankName, resolvedBank.bin, resolvedBank.code, resolvedBank.fullName, activeAccountNumber, payable.netPriceVnd, previewTransferCode]);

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
          `✅ Đã gửi đơn nạp ${res.order.orderCode}! Ngay khi Siêu Admin duyệt, toàn hệ thống sẽ mở khóa tức thì (không cần tải lại trang).`,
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
      const res = await purchaseTierWithWallet(selectedTier);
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

              {/* Payment + Instant Wallet / Voucher Activation Panel */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Left: VietQR Bank Transfer + Instant Wallet Purchase */}
                <div className="rounded-2xl p-4 border border-pink-300/35 bg-[#17102e]/85 space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-pink-300" />
                      <span>Nộp Tiền Mở Khóa {selectedTier === 'vip_pro' ? '👑 VIP Pro' : '💎 Nâng Cao'}</span>
                    </h3>
                    <div className="text-right">
                      <div className="text-xs font-black font-mono-code text-pink-300">
                        {formatVnd(payable.netPriceVnd)}
                      </div>
                      {payable.prorationCreditVnd > 0 && (
                        <div className="text-[9.5px] text-emerald-300 font-bold">
                          Đã trừ ưu đãi nâng cấp -{formatVnd(payable.prorationCreditVnd)}
                        </div>
                      )}
                    </div>
                  </div>

                  {payable.canPayWithWallet && (
                    <button
                      type="button"
                      data-wallet-instant-buy-btn="true"
                      disabled={buyingWallet}
                      onClick={handleWalletPurchase}
                      className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-400 text-slate-950 font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow"
                    >
                      {buyingWallet ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                      <span>⚡ Mở Khóa Tức Thì Bằng Ví ({formatVnd(payable.netPriceVnd)} — Ví có {formatVnd(payable.walletBalance)})</span>
                    </button>
                  )}

                  <div className="flex flex-col sm:flex-row items-center gap-3.5">
                    {vietQrData.svgUri && cfg.qrEnabled !== false && (
                      <div
                        data-vietqr-emv-card="true"
                        className="w-44 rounded-2xl bg-white p-2.5 shrink-0 border-2 border-pink-300 shadow-lg text-center space-y-1.5"
                      >
                        <div className="flex items-center justify-center gap-1 text-[10.5px] font-black tracking-wide uppercase" style={{ color: resolvedBank.color }}>
                          <span>{resolvedBank.shortName}</span>
                        </div>
                        <img
                          src={vietQrData.svgUri}
                          alt={`Mã VietQR NAPAS 247 ${resolvedBank.shortName}`}
                          className="w-36 h-36 mx-auto block rounded-lg"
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
                          <Download className="w-3 h-3" />
                          <span>Tải mã QR</span>
                        </button>
                      </div>
                    )}
                    <div className="flex-1 w-full space-y-1.5 text-[11px]">
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-emerald-500/12 border border-emerald-400/40 text-emerald-200 text-[10px] font-bold">
                        <span className="inline-flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Chuẩn EMVCo · NAPAS 247 (Tự điền số tiền &amp; nội dung)</span>
                        </span>
                        <span className="font-mono-code text-[9.5px] text-emerald-300 shrink-0">
                          CRC {vietQrData.verification?.crc || 'OK'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-slate-300">Ngân hàng:</span>
                        <span className="font-black text-white truncate">{cfg.bankName || resolvedBank.fullName}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-slate-300">Số TK:</span>
                        <button
                          type="button"
                          onClick={() => copyText(activeAccountNumber, 'Số tài khoản')}
                          className="font-black font-mono-code text-pink-200 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{formatAccountNumberDisplay(activeAccountNumber)}</span>
                          <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-slate-300">Chủ TK:</span>
                        <span className="font-black text-white truncate">{activeAccountName}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10">
                        <span className="text-slate-300">Số tiền:</span>
                        <button
                          type="button"
                          onClick={() => copyText(String(payable.netPriceVnd), 'Số tiền chuyển khoản')}
                          className="font-black font-mono-code text-emerald-300 inline-flex items-center gap-1 cursor-pointer"
                        >
                          <span>{formatVnd(payable.netPriceVnd)}</span>
                          <Copy className="w-3 h-3" />
                        </button>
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
                <div className="rounded-2xl p-4 border border-pink-300/35 bg-[#17102e]/85 flex flex-col justify-between gap-4">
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
