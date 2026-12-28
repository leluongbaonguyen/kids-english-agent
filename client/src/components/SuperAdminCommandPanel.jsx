import { useState, useEffect, useCallback } from 'react';
import {
  Crown,
  CreditCard,
  KeyRound,
  Trash2,
  ShieldCheck,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Sparkles,
  Lock,
  Database,
  Save,
  Copy,
  Plus,
  Users
} from 'lucide-react';
import { adminApi } from '../services/adminApi.js';
import {
  DEFAULT_20_PROMO_VOUCHERS,
  PROMO_CATEGORIES
} from '../constants/promoVouchers20.js';
import SystemGrowthChartsPanel from './SystemGrowthChartsPanel.jsx';
import {
  SUBSCRIPTION_TIERS,
  formatVnd,
  setAdminPreviewTier,
  getLocalSubscriptionState
} from '../services/subscriptionTierEngine.js';
import { runClientEphemeral24hPurge } from '../services/ephemeralDataPurgeService.js';
import { buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';
import {
  VIETNAM_BANKS_CATALOG,
  DEFAULT_ADMIN_BANK,
  resolveVietnamBank,
  formatAccountNumberDisplay,
  buildVietQrEmvPayload,
  verifyVietQrEmvPayload
} from '../utils/vietQrEmvGenerator.js';

const EPHEMERAL_LABELS = {
  community_chat_messages: '💬 Tin nhắn Chat chung (>24h, giữ tin ghim)',
  login_history: '🔑 Lịch sử truy cập / đăng nhập (>24h)',
  audit_logs: '📜 Nhật ký thao tác cũ (>24h)',
  telemetry_errors: '🩺 Log lỗi tạm (>24h)',
  user_sessions: '📱 Phiên đăng nhập hết hạn / đã thu hồi (>24h)',
  expired_user_sessions: '📱 Phiên hết hạn / thu hồi',
  trash_items: '🗑️ Mục trong thùng rác (>24h)',
  push_sent_log: '🔔 Log thông báo Push đã gửi (>24h)',
  sync_idempotency: '🔄 Khóa chống trùng đồng bộ (>24h)'
};

const PROTECTED_LABELS = {
  users: '👤 Tài khoản & Bảo mật',
  user_vault_state: '☁️ Kho tiến độ học tập Vault',
  user_roadmap_state: '🗺️ Lộ trình học song ngữ',
  srs_word_states: '📚 Từ vựng đã thuộc SRS',
  hanzi_writing_mastery: '✍️ Tiến độ viết Hán tự',
  lessons: '📖 Giáo trình & Bài giảng',
  daily_scenarios: '🎭 1.000 Tình huống SQLite',
  topup_orders: '💳 Đơn nạp gói & Lịch sử giao dịch'
};

export default function SuperAdminCommandPanel({
  usersList = [],
  onRefreshParent,
  addToast
}) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [purging, setPurging] = useState(false);
  const [overview, setOverview] = useState(null);
  const [configForm, setConfigForm] = useState(null);
  const [voucherForm, setVoucherForm] = useState({
    code: '',
    targetTier: 'vip_pro',
    durationDays: 365,
    maxUses: 1
  });
  const [assignForm, setAssignForm] = useState({
    userId: '',
    tier: 'vip_pro',
    durationDays: 365,
    walletBalance: ''
  });
  const [previewTier, setPreviewTier] = useState(() => getLocalSubscriptionState().previewTierOverride || '');
  const [orderStatusFilter, setOrderStatusFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [userTierSearch, setUserTierSearch] = useState('');
  const [promoCatFilter, setPromoCatFilter] = useState('all');
  const [promoForm, setPromoForm] = useState({
    code: '',
    title: '',
    campaignName: 'Khuyến Mãi Ngày Lễ & Tết',
    category: 'holiday',
    discountPercent: 30,
    applicableTiers: 'all',
    maxUses: 500,
    badgeIcon: '🧧',
    description: ''
  });
  const [roleLinks, setRoleLinks] = useState([]);
  const [linkForm, setLinkForm] = useState({
    guardianUserId: '',
    guardianRole: 'teacher',
    studentUserId: '',
    className: 'Lớp Song Ngữ 3D',
    relationLabel: 'Phụ huynh'
  });

  const handleQuickTierAction = async (userRow, nextTier, extra = {}) => {
    setSaving(true);
    try {
      const payload = {
        tier: nextTier,
        durationDays: nextTier === 'basic' ? 0 : nextTier === 'vip_pro' ? 365 : 90,
        ...extra
      };
      await adminApi.setUserSubscription(userRow.id, payload);
      const label = nextTier === 'basic' ? '🔒 Khóa về Cơ Bản' : nextTier === 'vip_pro' ? '👑 Mở VIP Pro (365d)' : '💎 Mở Nâng Cao (90d)';
      addToast?.(`⚡ Live WS: Đã ${label} cho @${userRow.username}!`, 'success');
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Cập nhật nhanh thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const loadOverview = useCallback(async () => {
    setLoading(true);
    try {
      const [res, linksRes] = await Promise.all([
        adminApi.getSuperOverview(),
        adminApi.listRoleStudentLinks().catch(() => ({ links: [] }))
      ]);
      setOverview(res);
      setConfigForm(res?.billingConfig || null);
      if (Array.isArray(linksRes?.links)) setRoleLinks(linksRes.links);
    } catch (err) {
      addToast?.(err?.message || 'Không thể tải dữ liệu Siêu Admin.', 'error');
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  const handleCreateRoleLink = async (e) => {
    e.preventDefault();
    if (!linkForm.guardianUserId || !linkForm.studentUserId) return;
    setSaving(true);
    try {
      const res = await adminApi.saveRoleStudentLink(linkForm);
      if (Array.isArray(res?.links)) setRoleLinks(res.links);
      addToast?.('✅ Đã phân công liên kết Giáo Viên / Phụ Huynh ↔ Học Viên!', 'success');
    } catch (err) {
      addToast?.(err?.message || 'Không thể lưu liên kết.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteRoleLink = async (linkId) => {
    setSaving(true);
    try {
      const res = await adminApi.deleteRoleStudentLink(linkId);
      if (Array.isArray(res?.links)) setRoleLinks(res.links);
      addToast?.('🗑️ Đã gỡ liên kết phân công.', 'info');
    } catch (err) {
      addToast?.(err?.message || 'Gỡ liên kết thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleSaveConfig = async (e) => {
    e?.preventDefault?.();
    if (!configForm) return;
    setSaving(true);
    try {
      await adminApi.updateBillingConfig(configForm);
      addToast?.('✅ Đã lưu cấu hình Siêu Admin (3 Gói học, Khóa Cấp 1 & Dọn Rác 24h)!', 'success');
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Lưu cấu hình thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleLockAllExceptLevel1 = async () => {
    setSaving(true);
    try {
      await adminApi.updateLearnerLevels(
        'global',
        { L1: true, L2: false, L3: false, L4: false, L5: false, L6: false },
        false
      );
      await adminApi.updateBillingConfig({
        ...(configForm || {}),
        strictSequentialLock: true
      });
      addToast?.('🔒 Đã khóa toàn bộ cấp L2–L6 trên toàn hệ thống — chỉ mở Cấp 1 (L1 & HSK 1), tự mở khi hoàn thành!', 'success');
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Không thể cập nhật khóa cấp độ.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleApproveOrder = async (ord) => {
    setSaving(true);
    try {
      await adminApi.approveTopUpOrder(ord.id);
      addToast?.(`✅ Đã duyệt đơn ${ord.orderCode} & tự động mở khóa gói ${ord.targetTier} cho @${ord.username}!`, 'success');
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Duyệt đơn thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRejectOrder = async (ord) => {
    setSaving(true);
    try {
      await adminApi.rejectTopUpOrder(ord.id, 'Chưa nhận được chuyển khoản hợp lệ');
      addToast?.(`Đã từ chối đơn ${ord.orderCode}.`, 'info');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Từ chối đơn thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleCreateVoucher = async (e) => {
    e?.preventDefault?.();
    setSaving(true);
    try {
      const res = await adminApi.createVoucherCode(voucherForm);
      const createdCode = res?.voucher?.code || '';
      setVoucherForm((p) => ({ ...p, code: '' }));
      if (createdCode) {
        try { navigator.clipboard?.writeText(createdCode); } catch {}
      }
      addToast?.(`🎟️ Đã tạo mã kích hoạt ${createdCode} (đã sao chép)!`, 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Tạo mã thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteVoucher = async (code) => {
    setSaving(true);
    try {
      await adminApi.deleteVoucherCode(code);
      addToast?.(`🗑️ Đã xóa mã ${code}.`, 'info');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Xóa mã thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePromoVoucher = async (e) => {
    e?.preventDefault?.();
    if (!promoForm.code.trim()) {
      addToast?.('⚠️ Vui lòng nhập mã khuyến mãi (từ 4 ký tự).', 'warning');
      return;
    }
    setSaving(true);
    try {
      const pct = Math.max(20, Math.min(40, Number(promoForm.discountPercent) || 25));
      await adminApi.savePromoVoucher({
        ...promoForm,
        code: promoForm.code.trim().toUpperCase(),
        discountPercent: pct
      });
      setPromoForm((p) => ({ ...p, code: '', title: '', description: '' }));
      addToast?.(`🎁 Đã lưu Voucher ${promoForm.code.trim().toUpperCase()} (-${pct}%)!`, 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Lưu voucher khuyến mãi thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePromoVoucher = async (promo) => {
    setSaving(true);
    try {
      await adminApi.togglePromoVoucher(promo.code, !promo.active);
      addToast?.(`${!promo.active ? '✅ Đã bật' : '⏸️ Đã tắt'} mã ${promo.code} (-${promo.discountPercent}%)`, 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Đổi trạng thái mã thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePromoVoucher = async (code) => {
    setSaving(true);
    try {
      await adminApi.deletePromoVoucher(code);
      addToast?.(`🗑️ Đã xóa mã khuyến mãi ${code}.`, 'info');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Xóa mã thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSeed20Promos = async () => {
    setSaving(true);
    try {
      await adminApi.seedDefault20PromoVouchers();
      addToast?.('🧧 Đã khởi tạo / đồng bộ đủ 20 mã Voucher Lễ Tết & Học Viên Mới (20–40%)!', 'success');
      await loadOverview();
    } catch (err) {
      addToast?.(err?.message || 'Khởi tạo 20 mã thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBroadcastPromoBanner = async (promo) => {
    setSaving(true);
    try {
      const text = `${promo.badgeIcon || '🎁'} KHUYẾN MÃI ${promo.campaignName?.toUpperCase() || 'ĐẶC BIỆT'}: Nhập mã ${promo.code} giảm ngay ${promo.discountPercent}% gói Nâng Cao & VIP Pro!`;
      await adminApi.updateConfig({
        announcementEnabled: true,
        announcementType: 'promo',
        announcementText: text
      });
      addToast?.(`📢 Đã phát sóng banner khuyến mãi mã ${promo.code} (-${promo.discountPercent}%) lên toàn Học Viện!`, 'success');
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Phát sóng banner thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAssignUserTier = async (e) => {
    e?.preventDefault?.();
    if (!assignForm.userId) return;
    setSaving(true);
    try {
      const payload = {
        tier: assignForm.tier,
        durationDays: Number(assignForm.durationDays) || 365
      };
      if (assignForm.walletBalance !== '') {
        payload.walletBalance = Number(assignForm.walletBalance) || 0;
      }
      await adminApi.setUserSubscription(assignForm.userId, payload);
      addToast?.('✅ Đã cập nhật gói học & số dư ví cho học viên!', 'success');
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Cập nhật gói học viên thất bại.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handlePurgeNow = async () => {
    setPurging(true);
    try {
      const clientSum = runClientEphemeral24hPurge();
      const res = await adminApi.runRetentionPurgeNow(Number(configForm?.purgeMaxAgeHours) || 24);
      addToast?.(
        `🧹 Đã xóa vĩnh viễn ${res?.deletedTotal || 0} bản ghi rác SQLite (>24h) + ${clientSum.totalRemoved} mục tạm cục bộ! Dữ liệu cốt lõi an toàn 100%.`,
        'success'
      );
      await loadOverview();
      onRefreshParent?.();
    } catch (err) {
      addToast?.(err?.message || 'Không thể chạy dọn dữ liệu >24h.', 'error');
    } finally {
      setPurging(false);
    }
  };

  if (loading && !overview) {
    return (
      <div className="p-8 rounded-3xl border border-pink-400/35 bg-slate-950/75 text-center text-sm font-bold text-pink-200">
        👑 Đang tải Trung Tâm Điều Hành Siêu Admin (Vĩ Mô &amp; Vi Mô)...
      </div>
    );
  }

  const tierCounts = overview?.tierCounts || { basic: 0, advanced: 0, vip_pro: 0 };
  const usersTiers = overview?.usersTiers || [];
  const orders = overview?.orders || [];
  const filteredOrders = orderStatusFilter === 'all' ? orders : orders.filter((o) => o.status === orderStatusFilter);
  const filteredUsersTiers = usersTiers.filter((u) => {
    if (!userTierSearch.trim()) return true;
    const q = userTierSearch.trim().toLowerCase();
    return String(u.username || '').toLowerCase().includes(q) || String(u.displayName || '').toLowerCase().includes(q);
  });
  const vouchers = overview?.vouchers || [];
  const ephCounts = overview?.ephemeralCounts || {};
  const coreCounts = overview?.protectedCoreCounts || {};
  const purgeHistory = overview?.purgeHistory || [];

  return (
    <div data-super-admin-command-panel="true" className="space-y-5 animate-fadeIn">
      {/* 1. SUPER ADMIN MACRO HEADER + KPI OVERVIEW */}
      <section className="rounded-3xl border border-pink-400/45 bg-slate-950/80 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-2xl bg-gradient-to-br from-pink-400 to-rose-500 text-white flex items-center justify-center shadow">
              <Crown className="w-6 h-6" />
            </span>
            <div>
              <h2 className="text-base sm:text-xl font-black text-white font-heading">
                TRUNG TÂM SIÊU ADMIN — QUẢN TRỊ TỪ VĨ MÔ ĐẾN VI MÔ
              </h2>
              <p className="text-xs text-pink-200/85">
                Điều phối 3 Gói học · Duyệt nạp tiền mở khóa tức thì · Khóa tuần tự từ Cấp 1 · Tự xóa vĩnh viễn dữ liệu không quan trọng sau 24h
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={previewTier}
              onChange={(e) => {
                const v = e.target.value;
                setPreviewTier(v);
                setAdminPreviewTier(v);
                addToast?.(v ? `👁️ Đang thử quyền xem như gói "${v}"` : '👑 Đã trở lại toàn quyền Siêu Admin', 'info');
              }}
              className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/40 text-xs font-bold text-pink-100 cursor-pointer"
              title="Kiểm thử trải nghiệm từng gói học"
            >
              <option value="">👑 Toàn quyền Siêu Admin</option>
              <option value="basic">👁️ Thử gói Cơ Bản</option>
              <option value="advanced">👁️ Thử gói Nâng Cao</option>
              <option value="vip_pro">👁️ Thử gói VIP Pro</option>
            </select>
            <button
              type="button"
              onClick={loadOverview}
              className="px-3 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-300/45 text-pink-100 text-xs font-black flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
          </div>
        </div>

        {/* 4 Even Macro KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-2xl bg-slate-900/75 border border-pink-300/30">
            <div className="text-[10.5px] font-bold text-pink-200">🌸 CƠ BẢN / 💎 NÂNG CAO / 👑 VIP</div>
            <div className="text-lg font-black text-white font-mono-code mt-1">
              {tierCounts.basic} / {tierCounts.advanced} / {tierCounts.vip_pro}
            </div>
            <div className="text-[10px] text-slate-400">Phân bổ tài khoản 3 cấp gói</div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/75 border border-pink-300/30">
            <div className="text-[10.5px] font-bold text-emerald-300">💰 DOANH THU ĐÃ DUYỆT</div>
            <div className="text-lg font-black text-emerald-200 font-mono-code mt-1">
              {formatVnd(overview?.approvedRevenueVnd || 0)}
            </div>
            <div className="text-[10px] text-amber-200">
              {overview?.pendingOrdersCount || 0} đơn nạp đang chờ duyệt
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/75 border border-pink-300/30">
            <div className="text-[10.5px] font-bold text-rose-300">🔒 KHÓA TUẦN TỰ CẤP 1</div>
            <div className="text-lg font-black text-white mt-1">
              {configForm?.strictSequentialLock !== false ? 'ĐANG BẬT' : 'TẠM TẮT'}
            </div>
            <div className="text-[10px] text-slate-300">
              Mở tiếp khi đạt ≥ {configForm?.enAutoUnlockThresholdPct || 80}% Anh / {configForm?.hskAutoUnlockThresholdPct || 75}% HSK
            </div>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-900/75 border border-pink-300/30">
            <div className="text-[10.5px] font-bold text-cyan-300">🧹 TỰ XÓA DỮ LIỆU RÁC 24H</div>
            <div className="text-lg font-black text-white mt-1">
              {configForm?.autoPurge24hEnabled !== false ? `AUTO ${configForm?.purgeMaxAgeHours || 24}H` : 'TẮT'}
            </div>
            <div className="text-[10px] text-slate-300">
              {Object.values(ephCounts).reduce((a, b) => a + b, 0)} bản ghi tạm đang theo dõi
            </div>
          </div>
        </div>
      </section>

      {/* 2. TOP-UP ORDERS APPROVAL + INSTANT VOUCHERS + USER TIER ASSIGNMENT */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Pending & Recent Top-Up Orders */}
        <section className="rounded-3xl border border-pink-400/35 bg-slate-950/80 p-4 sm:p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-pink-300" />
              <span>Đơn Nạp Tiền Mở Khóa Gói ({filteredOrders.length}/{orders.length})</span>
            </h3>
            <div className="flex items-center gap-1 text-[10px] font-black">
              {[
                { id: 'all', label: 'Tất cả' },
                { id: 'pending', label: `Chờ (${overview?.pendingOrdersCount || 0})` },
                { id: 'approved', label: 'Đã duyệt' },
                { id: 'rejected', label: 'Từ chối' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderStatusFilter(f.id)}
                  className={`px-2 py-0.5 rounded-lg border cursor-pointer ${
                    orderStatusFilter === f.id
                      ? 'bg-pink-500/30 border-pink-300 text-white'
                      : 'bg-slate-900 border-white/10 text-slate-300'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="p-6 rounded-2xl bg-slate-900/60 border border-white/10 text-center text-xs text-slate-400">
              Không có đơn nạp tiền nào trong bộ lọc này.
            </div>
          ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-3 rounded-2xl bg-slate-900/80 border border-pink-300/25 flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono-code font-black text-xs text-pink-200">{ord.orderCode}</span>
                      <span className="text-xs font-black text-white">@{ord.username || ord.userId}</span>
                      <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-100 text-[10px] font-black">
                        {ord.targetTier === 'vip_pro' ? '👑 VIP Pro' : '💎 Nâng Cao'} • {formatVnd(ord.amountVnd)}
                      </span>
                    </div>
                    {ord.transferNote && (
                      <div className="text-[10.5px] text-slate-300 truncate max-w-md">{ord.transferNote}</div>
                    )}
                    <div className="text-[10px] text-slate-400 font-mono-code">
                      {new Date(ord.createdAt).toLocaleString('vi-VN')}
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {ord.status === 'pending' ? (
                      <>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleApproveOrder(ord)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Duyệt &amp; Mở Khóa</span>
                        </button>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleRejectOrder(ord)}
                          className="px-2.5 py-1.5 rounded-xl bg-rose-500/25 hover:bg-rose-500/40 border border-rose-400/40 text-rose-200 font-black text-[11px] flex items-center gap-1 cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Từ chối</span>
                        </button>
                      </>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-full text-[10.5px] font-black ${
                        ord.status === 'approved'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                          : 'bg-rose-500/20 text-rose-300 border border-rose-400/40'
                      }`}>
                        {ord.status === 'approved' ? '✓ Đã duyệt' : '✕ Đã từ chối'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Direct User Subscription Assignment + Voucher Generator */}
        <section className="rounded-3xl border border-pink-400/35 bg-slate-950/80 p-4 sm:p-5 space-y-4">
          <form onSubmit={handleAssignUserTier} className="space-y-2.5">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-pink-300" />
              <span>Cấp / Đổi Gói Học Trực Tiếp Cho Tài Khoản</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <select
                required
                value={assignForm.userId}
                onChange={(e) => setAssignForm((p) => ({ ...p, userId: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-bold"
              >
                <option value="">-- Chọn tài khoản học viên --</option>
                {usersList.map((u) => (
                  <option key={u.id} value={u.id}>
                    @{u.username} • {u.displayName || u.name} ({u.subscriptionTier || 'basic'})
                  </option>
                ))}
              </select>
              <select
                value={assignForm.tier}
                onChange={(e) => setAssignForm((p) => ({ ...p, tier: e.target.value }))}
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-bold"
              >
                {SUBSCRIPTION_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>{t.icon} Gói {t.name}</option>
                ))}
              </select>
              <input
                type="number"
                min={0}
                value={assignForm.durationDays}
                onChange={(e) => setAssignForm((p) => ({ ...p, durationDays: e.target.value }))}
                placeholder="Số ngày hiệu lực (VD: 365)"
                className="px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-mono-code"
              />
              <button
                type="submit"
                disabled={saving || !assignForm.userId}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-400 to-rose-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
              >
                Cập Nhật Gói Ngay
              </button>
            </div>
          </form>

          <form onSubmit={handleCreateVoucher} className="space-y-2.5 pt-3 border-t border-pink-300/20">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-pink-300" />
              <span>Phát Hành Mã Kích Hoạt Tức Thì ({vouchers.length})</span>
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <input
                type="text"
                value={voucherForm.code}
                onChange={(e) => setVoucherForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="Để trống tự sinh"
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs font-mono-code text-white uppercase"
              />
              <select
                value={voucherForm.targetTier}
                onChange={(e) => setVoucherForm((p) => ({ ...p, targetTier: e.target.value }))}
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white font-bold"
              >
                <option value="advanced">💎 Nâng Cao</option>
                <option value="vip_pro">👑 VIP Pro</option>
              </select>
              <input
                type="number"
                min={1}
                max={500}
                value={voucherForm.maxUses}
                onChange={(e) => setVoucherForm((p) => ({ ...p, maxUses: e.target.value }))}
                placeholder="Lượt dùng"
                className="px-2.5 py-2 rounded-xl bg-slate-900 border border-pink-300/35 text-xs font-mono-code text-white"
              />
              <button
                type="submit"
                disabled={saving}
                className="px-3 py-2 rounded-xl bg-pink-500 hover:bg-pink-400 text-white font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tạo Mã</span>
              </button>
            </div>

            {vouchers.length > 0 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-36 overflow-y-auto custom-scrollbar">
                {vouchers.map((v) => (
                  <div
                    key={v.code}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-900/80 border border-pink-300/20 text-[10.5px]"
                  >
                    <div className="min-w-0">
                      <span className="font-mono-code font-black text-pink-200">{v.code}</span>
                      <span className="text-slate-300 ml-1.5">
                        {v.targetTier === 'vip_pro' ? 'VIP' : 'NC'} • {v.usedCount}/{v.maxUses}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          try { navigator.clipboard?.writeText(v.code); } catch {}
                          addToast?.(`📋 Đã sao chép mã ${v.code}`, 'success');
                        }}
                        className="p-1 rounded-lg bg-white/10 hover:bg-pink-500/30 text-pink-200 cursor-pointer"
                        title="Sao chép mã"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteVoucher(v.code)}
                        className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 cursor-pointer"
                        title="Xóa mã"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </form>
        </section>
      </div>

      {/* 2.2 ADMIN 20 PROMOTIONAL VOUCHERS & HOLIDAY / NEW-STUDENT CAMPAIGNS (20%–40% OFF) */}
      <SystemGrowthChartsPanel
        variant="admin"
        compact
        stats={{
          totalUsers: usersList.length || (overview?.usersTiers?.length || 12),
          activeUsers: usersList.filter((u) => u.status === 'active').length || 10,
          totalVocab: 12400,
          approvedRevenueVnd: Number(overview?.approvedRevenueVnd) || 0,
          promoCount: Array.isArray(overview?.promoVouchers) ? overview.promoVouchers.filter((p) => p.active).length : 20
        }}
      />

      {(() => {
        const promoList = Array.isArray(overview?.promoVouchers) && overview.promoVouchers.length > 0
          ? overview.promoVouchers
          : DEFAULT_20_PROMO_VOUCHERS;
        const filteredPromos = promoList.filter((p) => promoCatFilter === 'all' || p.category === promoCatFilter);
        const activePromosCount = promoList.filter((p) => p.active).length;

        return (
          <section
            data-super-admin-20-promos="true"
            className="rounded-3xl border border-amber-400/45 bg-slate-950/85 p-4 sm:p-5 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div>
                <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
                  <span>🎁</span>
                  <span>Quản Lý 20 Voucher &amp; Chương Trình Khuyến Mãi 20%–40% (Ngày Lễ Tết &amp; Học Viên Mới)</span>
                </h3>
                <p className="text-[11px] text-amber-200/85">
                  Đang mở <strong className="text-emerald-300">{activePromosCount}/{promoList.length}</strong> mã ưu đãi • Học viên chọn 1 chạm ở cổng VietQR sẽ tự trừ 20–40% &amp; tự tạo QR đúng số tiền!
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={handleSeed20Promos}
                className="px-3 py-1.5 rounded-xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-100 text-[11px] font-black cursor-pointer"
              >
                🧧 Khôi Phục Đủ 20 Mã Mặc Định
              </button>
            </div>

            {/* Create / Edit Promo Form (20-40%) */}
            <form onSubmit={handleSavePromoVoucher} className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 text-xs">
              <input
                type="text"
                value={promoForm.code}
                onChange={(e) => setPromoForm((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
                placeholder="Mã (VD: TET2027)"
                className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 font-mono-code font-black text-white uppercase"
              />
              <input
                type="text"
                value={promoForm.title}
                onChange={(e) => setPromoForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Tên chương trình (VD: Lì xì Tết)"
                className="col-span-2 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 text-white"
              />
              <select
                value={promoForm.category}
                onChange={(e) => setPromoForm((p) => ({
                  ...p,
                  category: e.target.value,
                  badgeIcon: e.target.value === 'new_student' ? '🎒' : e.target.value === 'holiday' ? '🧧' : '🏅'
                }))}
                className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 text-white font-bold"
              >
                <option value="holiday">🧧 Lễ Tết</option>
                <option value="new_student">🎒 Học Viên Mới</option>
                <option value="campaign">🏅 Mùa Thi / HB</option>
              </select>
              <select
                value={promoForm.discountPercent}
                onChange={(e) => setPromoForm((p) => ({ ...p, discountPercent: Number(e.target.value) }))}
                className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 text-amber-200 font-black"
              >
                {[20, 25, 30, 35, 40].map((pct) => (
                  <option key={pct} value={pct}>Giảm -{pct}%</option>
                ))}
              </select>
              <select
                value={promoForm.applicableTiers}
                onChange={(e) => setPromoForm((p) => ({ ...p, applicableTiers: e.target.value }))}
                className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 text-white font-bold"
              >
                <option value="all">Cả 2 Gói</option>
                <option value="advanced">Chỉ Nâng Cao</option>
                <option value="vip_pro">Chỉ VIP Pro</option>
              </select>
              <input
                type="number"
                min={1}
                max={50000}
                value={promoForm.maxUses}
                onChange={(e) => setPromoForm((p) => ({ ...p, maxUses: Number(e.target.value) || 500 }))}
                placeholder="Lượt tối đa"
                className="col-span-1 px-2.5 py-2 rounded-xl bg-slate-900 border border-amber-300/35 font-mono-code text-white"
              />
              <button
                type="submit"
                disabled={saving}
                className="col-span-1 px-3 py-2 rounded-xl rose-btn-primary text-xs font-black cursor-pointer"
              >
                + Lưu Mã
              </button>
            </form>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-1.5">
              {PROMO_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setPromoCatFilter(cat.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-black border cursor-pointer transition ${
                    promoCatFilter === cat.id
                      ? 'bg-amber-400 text-slate-950 border-amber-200'
                      : 'bg-slate-900 border-white/15 text-slate-300 hover:text-white'
                  }`}
                >
                  {cat.icon} {cat.label}
                </button>
              ))}
            </div>

            {/* 20 Promo Cards Grid (Strictly Even 2-Column on Desktop) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-96 overflow-y-auto custom-scrollbar pr-1">
              {filteredPromos.map((p) => (
                <div
                  key={p.code}
                  className={`p-3 rounded-2xl border flex items-center justify-between gap-2.5 min-w-0 transition ${
                    p.active
                      ? 'bg-slate-900/90 border-amber-400/35'
                      : 'bg-slate-950/60 border-white/10 opacity-65'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-sm shrink-0">{p.badgeIcon || '🎁'}</span>
                      <span className="font-mono-code font-black text-xs text-amber-200">{p.code}</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-rose-500/25 border border-rose-300/50 text-rose-100 text-[10px] font-black">
                        -{p.discountPercent}%
                      </span>
                      <span className="px-1.5 py-0.5 rounded-full bg-white/10 text-slate-200 text-[9.5px] font-bold">
                        {p.category === 'new_student' ? '🎒 HV Mới' : p.category === 'holiday' ? '🧧 Lễ Tết' : '🏅 Chiến dịch'}
                      </span>
                    </div>
                    <div className="text-[11px] font-bold text-white truncate">{p.title}</div>
                    <div className="text-[10px] text-slate-400 font-mono-code truncate">
                      Đã dùng {p.usedCount || 0}/{p.maxUses || 500} • Áp dụng: {p.applicableTiers === 'vip_pro' ? 'VIP Pro' : p.applicableTiers === 'advanced' ? 'Nâng Cao' : 'Nâng Cao & VIP'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleBroadcastPromoBanner(p)}
                      className="px-2 py-1 rounded-lg bg-pink-500/25 hover:bg-pink-500/45 border border-pink-300/45 text-pink-100 text-[10px] font-black cursor-pointer"
                      title="Đưa lên Banner thông báo toàn hệ thống ngay"
                    >
                      📢 Banner
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleTogglePromoVoucher(p)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer border ${
                        p.active
                          ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
                          : 'bg-slate-800 border-white/15 text-slate-300'
                      }`}
                    >
                      {p.active ? 'Đang bật' : 'Đã tắt'}
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => {
                        try { navigator.clipboard?.writeText(p.code); } catch {}
                        addToast?.(`📋 Đã copy mã ${p.code} (-${p.discountPercent}%)`, 'success');
                      }}
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 cursor-pointer"
                      title="Sao chép mã"
                    >
                      <Copy className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleDeletePromoVoucher(p.code)}
                      className="p-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 cursor-pointer"
                      title="Xóa mã"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      })()}

      {/* 2.5 LIVE 1-CLICK USER TIER LOCK / UNLOCK DIRECTORY (REAL-TIME WEBSOCKET!) */}
      <section
        data-super-admin-user-tiers-table="true"
        className="rounded-3xl border border-pink-400/40 bg-slate-950/80 p-4 sm:p-5 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div>
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-pink-300" />
              <span>Điều Khiển Mở / Khóa 3 Gói Học Theo Từng Tài Khoản ({filteredUsersTiers.length})</span>
            </h3>
            <p className="text-[11px] text-pink-200/85">
              Mọi thao tác mở Nâng Cao, mở VIP Pro hoặc khóa về Cơ Bản đều đồng bộ Real-Time qua WebSocket ngay lập tức tới màn hình học viên!
            </p>
          </div>
          <input
            type="text"
            value={userTierSearch}
            onChange={(e) => setUserTierSearch(e.target.value)}
            placeholder="Tìm @username hoặc tên học viên..."
            className="px-3 py-1.5 rounded-xl bg-slate-900 border border-pink-300/35 text-xs text-white placeholder-slate-400 w-full sm:w-64"
          />
        </div>

        <div className="space-y-2 max-h-80 overflow-y-auto custom-scrollbar pr-1">
          {filteredUsersTiers.map((u) => {
            const isRowAdmin = u.role === 'admin';
            return (
              <div
                key={u.id}
                className="p-3 rounded-2xl bg-slate-900/80 border border-pink-300/20 flex flex-wrap items-center justify-between gap-2.5"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-black text-white">{u.displayName}</span>
                    <span className="text-[11px] font-mono-code text-pink-200/90">@{u.username}</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-black border ${
                      u.tier === 'vip_pro'
                        ? 'bg-rose-500/25 border-rose-300/60 text-rose-100'
                        : u.tier === 'advanced'
                          ? 'bg-fuchsia-500/25 border-fuchsia-300/60 text-fuchsia-100'
                          : 'bg-white/10 border-pink-300/30 text-slate-200'
                    }`}>
                      {u.tier === 'vip_pro' ? '👑 VIP Pro' : u.tier === 'advanced' ? '💎 Nâng Cao' : '🌸 Cơ Bản'}
                    </span>
                    <span className="text-[10.5px] font-mono-code text-emerald-300 font-bold">
                      Ví: {formatVnd(u.walletBalance)}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {isRowAdmin
                      ? 'Toàn quyền Siêu Admin'
                      : u.expiresAt
                        ? `Hạn gói: ${new Date(u.expiresAt).toLocaleDateString('vi-VN')}`
                        : 'Đang khóa Nâng Cao & VIP Pro (chỉ mở từ Cấp 1)'}
                  </div>
                </div>

                {!isRowAdmin && (
                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={saving || u.tier === 'basic'}
                      onClick={() => handleQuickTierAction(u, 'basic')}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-rose-500/30 border border-pink-300/25 text-slate-100 text-[10.5px] font-black cursor-pointer disabled:opacity-40"
                    >
                      🔒 Khóa Cơ Bản
                    </button>
                    <button
                      type="button"
                      disabled={saving || u.tier === 'advanced'}
                      onClick={() => handleQuickTierAction(u, 'advanced')}
                      className="px-2.5 py-1.5 rounded-xl bg-fuchsia-500/25 hover:bg-fuchsia-500/40 border border-fuchsia-300/50 text-fuchsia-100 text-[10.5px] font-black cursor-pointer disabled:opacity-40"
                    >
                      💎 Mở Nâng Cao
                    </button>
                    <button
                      type="button"
                      disabled={saving || u.tier === 'vip_pro'}
                      onClick={() => handleQuickTierAction(u, 'vip_pro')}
                      className="px-2.5 py-1.5 rounded-xl rose-btn-primary text-[10.5px] font-black cursor-pointer disabled:opacity-40"
                    >
                      👑 Mở VIP Pro
                    </button>
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => handleQuickTierAction(u, u.tier, { creditVnd: 200000 })}
                      className="px-2 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 text-[10.5px] font-black cursor-pointer"
                      title="Cộng thêm 200.000đ vào ví học viên"
                    >
                      +200k Ví
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 2.8 ADMIN ROLE-STUDENT LINKING MANAGER (TEACHER & STRICT MAX-3-CHILDREN PARENT SCOPING) */}
      <section
        data-super-admin-role-links="true"
        className="rounded-3xl border border-amber-400/50 bg-slate-950/85 p-4 sm:p-5 space-y-3"
      >
        <div>
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
            <span>👨‍👩‍👧</span>
            <span>Gán Phụ Huynh ↔ Học Sinh (Tối Đa 3 Con / 1 Phụ Huynh) &amp; Phân Công Giáo Viên ({roleLinks.length})</span>
          </h3>
          <p className="text-[11px] text-amber-200/90">
            Mỗi tài khoản <strong>Phụ Huynh</strong> chỉ được gán <strong>tối đa 3 Học Sinh (3/3)</strong> để quản lý chính xác con mình. Giáo Viên quản lý theo danh sách lớp được phân công.
          </p>
        </div>

        <form onSubmit={handleCreateRoleLink} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 text-xs">
          <select
            value={linkForm.guardianRole}
            onChange={(e) => setLinkForm((p) => ({ ...p, guardianRole: e.target.value, guardianUserId: '' }))}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-amber-300/40 text-white font-bold"
          >
            <option value="parent">👨‍👩‍👧 Gán Phụ Huynh ↔ Con (Max 3)</option>
            <option value="teacher">👩‍🏫 Phân Công Giáo Viên</option>
          </select>

          <select
            required
            value={linkForm.guardianUserId}
            onChange={(e) => setLinkForm((p) => ({ ...p, guardianUserId: e.target.value }))}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-amber-300/40 text-white font-bold"
          >
            <option value="">
              {linkForm.guardianRole === 'parent' ? '-- Chọn Phụ Huynh --' : '-- Chọn Giáo Viên --'}
            </option>
            {usersList
              .filter((u) => (linkForm.guardianRole === 'parent' ? u.role === 'parent' : (u.role === 'teacher' || u.role === 'admin')))
              .map((u) => {
                const parentCnt = roleLinks.filter((l) => l.guardianRole === 'parent' && String(l.guardianUserId) === String(u.id)).length;
                const full = linkForm.guardianRole === 'parent' && parentCnt >= 3;
                return (
                  <option key={u.id} value={u.id} disabled={full}>
                    {linkForm.guardianRole === 'parent' ? `👨‍👩‍👧 ${u.displayName || u.name} (@${u.username}) [${parentCnt}/3 con${full ? ' - ĐỦ' : ''}]` : `👩‍🏫 ${u.displayName || u.name} (@${u.username})`}
                  </option>
                );
              })}
          </select>

          <select
            required
            value={linkForm.studentUserId}
            onChange={(e) => setLinkForm((p) => ({ ...p, studentUserId: e.target.value }))}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-amber-300/40 text-white font-bold"
          >
            <option value="">-- Chọn Học Sinh --</option>
            {usersList.filter((u) => u.role === 'student').map((u) => (
              <option key={u.id} value={u.id}>
                🎓 {u.displayName || u.name} (@{u.username})
              </option>
            ))}
          </select>

          <input
            type="text"
            value={linkForm.guardianRole === 'teacher' ? linkForm.className : linkForm.relationLabel}
            onChange={(e) =>
              setLinkForm((p) =>
                p.guardianRole === 'teacher'
                  ? { ...p, className: e.target.value }
                  : { ...p, relationLabel: e.target.value }
              )
            }
            placeholder={linkForm.guardianRole === 'teacher' ? 'Tên lớp (VD: IELTS K1)' : 'Quan hệ (VD: Con gái / Con trai)'}
            className="px-3 py-2 rounded-xl bg-slate-900 border border-amber-300/40 text-white"
          />

          <button
            type="submit"
            disabled={saving || !linkForm.guardianUserId || !linkForm.studentUserId}
            className="px-4 py-2 rounded-xl rose-btn-primary text-xs font-black cursor-pointer disabled:opacity-50"
          >
            + Lưu Gán Liên Kết
          </button>
        </form>

        {roleLinks.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-56 overflow-y-auto custom-scrollbar pr-1">
            {roleLinks.map((lnk) => {
              const parentTotal = lnk.guardianRole === 'parent'
                ? roleLinks.filter((l) => l.guardianRole === 'parent' && String(l.guardianUserId) === String(lnk.guardianUserId)).length
                : 0;
              return (
                <div
                  key={lnk.id}
                  className="px-3 py-2 rounded-xl bg-slate-900/80 border border-amber-300/25 flex items-center justify-between gap-2 text-[11px]"
                >
                  <div className="min-w-0 truncate">
                    <span className="font-black text-amber-200">
                      {lnk.guardianRole === 'teacher' ? '👩‍🏫 GV' : `👨‍👩‍👧 PH (${parentTotal}/3)`} {lnk.guardianName || lnk.guardianUsername}
                    </span>
                    <span className="text-slate-400 mx-1.5">→</span>
                    <span className="font-black text-white">🎓 {lnk.studentName || lnk.studentUsername}</span>
                    {(lnk.className || lnk.relationLabel) && (
                      <span className="text-slate-300 ml-1.5">({lnk.className || lnk.relationLabel})</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteRoleLink(lnk.id)}
                    className="p-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/40 text-rose-200 cursor-pointer shrink-0"
                    title="Gỡ liên kết"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 3. AUTOMATIC 24-HOUR PERMANENT EPHEMERAL DATA PURGE ENGINE */}
      <section
        data-super-admin-retention-24h="true"
        className="rounded-3xl border border-pink-400/45 bg-slate-950/80 p-4 sm:p-5 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-2">
              <Trash2 className="w-4 h-4 text-rose-400" />
              <span>Hệ Thống Tự Động Xóa Vĩnh Viễn Dữ Liệu Không Quan Trọng Sau 1 Ngày (24 Giờ)</span>
            </h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Durable Object Alarm tự chạy mỗi 1 giờ để quét &amp; xóa vĩnh viễn dữ liệu tạm quá 24h. <strong className="text-emerald-300">Tuyệt đối bảo vệ 100% dữ liệu cốt lõi</strong> (tài khoản, tiến độ học, từ đã thuộc, gói VIP, giáo trình).
            </p>
          </div>
          <button
            type="button"
            disabled={purging}
            onClick={handlePurgeNow}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-500 hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 cursor-pointer shadow"
          >
            <Sparkles className="w-4 h-4" />
            <span>{purging ? 'Đang quét & xóa...' : '🧹 Quét & Xóa Vĩnh Viễn Dữ Liệu > 24h Ngay'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
          {/* Ephemeral tables (auto-purged >24h) */}
          <div className="rounded-2xl p-3.5 bg-rose-950/20 border border-rose-400/35 space-y-2">
            <div className="text-xs font-black text-rose-200 flex items-center justify-between">
              <span>🗑️ 8 Bảng Dữ Liệu Tạm (Tự xóa vĩnh viễn sau 24h)</span>
              <span className="font-mono-code">{Object.values(ephCounts).reduce((a, b) => a + b, 0)} dòng</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {Object.entries(ephCounts).map(([k, cnt]) => (
                <div key={k} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-white/10">
                  <span className="text-slate-200 truncate">{EPHEMERAL_LABELS[k] || k}</span>
                  <span className="font-mono-code font-black text-rose-300 shrink-0">{cnt}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Protected core tables (NEVER purged) */}
          <div className="rounded-2xl p-3.5 bg-emerald-950/20 border border-emerald-400/35 space-y-2">
            <div className="text-xs font-black text-emerald-200 flex items-center justify-between">
              <span>🛡️ 8 Bảng Dữ Liệu Cốt Lõi (Bảo vệ vĩnh viễn — KHÔNG BAO GIỜ XÓA)</span>
              <Database className="w-3.5 h-3.5 text-emerald-300" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {Object.entries(coreCounts).map(([k, cnt]) => (
                <div key={k} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/70 border border-white/10">
                  <span className="text-slate-200 truncate">{PROTECTED_LABELS[k] || k}</span>
                  <span className="font-mono-code font-black text-emerald-300 shrink-0">{cnt}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {purgeHistory.length > 0 && (
          <div className="text-[11px] text-slate-300 bg-slate-900/70 border border-white/10 rounded-2xl p-3 space-y-1">
            <div className="font-black text-pink-200">Lịch sử tự động dọn rác gần nhất:</div>
            {purgeHistory.slice(0, 4).map((run) => (
              <div key={run.id} className="flex flex-wrap items-center justify-between gap-2 font-mono-code text-[10.5px]">
                <span>{new Date(run.ranAt).toLocaleString('vi-VN')} ({run.triggeredBy})</span>
                <span className="text-rose-300 font-black">Đã xóa vĩnh viễn {run.deletedTotal} dòng (&gt;{run.cutoffHours}h)</span>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* 4. GLOBAL BILLING, STRICT LEVEL-1 PROGRESSION LOCK & LIVE VIETQR ADMIN STUDIO */}
      {configForm && (() => {
        const previewBank = resolveVietnamBank({
          bankBin: configForm.bankBin,
          bankCode: configForm.bankCode,
          bankName: configForm.bankName
        });
        const adminQrAmount = Number(configForm.pricesVnd?.vip_pro ?? 499000) || 499000;
        const adminQrPayload = buildVietQrEmvPayload({
          bankBin: configForm.bankBin || previewBank.bin,
          bankCode: configForm.bankCode || previewBank.code,
          bankName: configForm.bankName || previewBank.fullName,
          accountNumber: configForm.bankAccountNumber || DEFAULT_ADMIN_BANK.bankAccountNumber,
          amount: adminQrAmount,
          addInfo: 'KA-VIP-TEST'
        });
        const adminQrCheck = verifyVietQrEmvPayload(adminQrPayload);
        let adminQrSvg = '';
        try {
          adminQrSvg = buildQrSvgDataUri(adminQrPayload, { dark: '#0b0b0f', light: '#ffffff', quiet: 4 });
        } catch {}

        return (
        <form
          onSubmit={handleSaveConfig}
          data-admin-vietqr-studio="true"
          className="rounded-3xl border border-pink-400/45 bg-slate-950/85 p-4 sm:p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-pink-300" />
              <span>Quản Lý Toàn Bộ VietQR Nhận Tiền · Giá 3 Gói · Luật Khóa Cấp 1 &amp; Tự Dọn 24h</span>
            </h3>
            <button
              type="button"
              disabled={saving}
              onClick={handleLockAllExceptLevel1}
              className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/50 text-rose-100 text-[11px] font-black flex items-center gap-1.5 cursor-pointer"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Áp Dụng Khóa Toàn Hệ Thống (Chỉ Mở Cấp 1)</span>
            </button>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
            <div className="xl:col-span-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1 block sm:col-span-2 lg:col-span-2">
                <span className="text-pink-200 font-bold">🏦 Chọn Ngân Hàng Chuẩn NAPAS 247 (25 Ngân Hàng VN)</span>
                <select
                  value={previewBank.bin}
                  onChange={(e) => {
                    const picked = VIETNAM_BANKS_CATALOG.find((b) => b.bin === e.target.value) || VIETNAM_BANKS_CATALOG[0];
                    setConfigForm((p) => ({
                      ...p,
                      bankBin: picked.bin,
                      bankCode: picked.code,
                      bankName: picked.fullName
                    }));
                  }}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/40 text-white font-bold"
                >
                  {VIETNAM_BANKS_CATALOG.map((b) => (
                    <option key={b.bin} value={b.bin}>
                      {b.shortName} ({b.code}) — BIN {b.bin}
                    </option>
                  ))}
                </select>
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-bold">Mã BIN NAPAS</span>
                <input
                  type="text"
                  value={configForm.bankBin || previewBank.bin}
                  onChange={(e) => setConfigForm((p) => ({ ...p, bankBin: e.target.value.replace(/\D/g, '').slice(0, 6) }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-emerald-300 font-mono-code font-bold"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-pink-200 font-bold">💳 Số Tài Khoản Nhận Tiền</span>
                <input
                  type="text"
                  value={configForm.bankAccountNumber || ''}
                  onChange={(e) => setConfigForm((p) => ({ ...p, bankAccountNumber: e.target.value.replace(/[^A-Za-z0-9]/g, '') }))}
                  placeholder="VD: 1904200446"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/40 text-white font-mono-code font-black"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-pink-200 font-bold">👤 Chủ Tài Khoản (Không dấu)</span>
                <input
                  type="text"
                  value={configForm.bankAccountName || ''}
                  onChange={(e) => setConfigForm((p) => ({ ...p, bankAccountName: e.target.value.toUpperCase() }))}
                  placeholder="VD: LE LUONG BAO NGUYEN"
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/40 text-white font-bold uppercase"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-bold">📞 SĐT Zalo Hỗ Trợ Duyệt</span>
                <input
                  type="text"
                  value={configForm.supportZalo || ''}
                  onChange={(e) => setConfigForm((p) => ({ ...p, supportZalo: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white font-mono-code"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-bold">Giá Gói Nâng Cao (VNĐ)</span>
                <input
                  type="number"
                  value={configForm.pricesVnd?.advanced ?? 199000}
                  onChange={(e) => setConfigForm((p) => ({ ...p, pricesVnd: { ...p.pricesVnd, advanced: Number(e.target.value) || 0 } }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white font-mono-code"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-bold">Giá Gói VIP Pro (VNĐ)</span>
                <input
                  type="number"
                  value={configForm.pricesVnd?.vip_pro ?? 499000}
                  onChange={(e) => setConfigForm((p) => ({ ...p, pricesVnd: { ...p.pricesVnd, vip_pro: Number(e.target.value) || 0 } }))}
                  className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white font-mono-code"
                />
              </label>

              <label className="space-y-1 block">
                <span className="text-slate-300 font-bold">Ngưỡng % Mở Anh / HSK</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <input
                    type="number"
                    min={40}
                    max={100}
                    value={configForm.enAutoUnlockThresholdPct ?? 80}
                    onChange={(e) => setConfigForm((p) => ({ ...p, enAutoUnlockThresholdPct: Number(e.target.value) || 80 }))}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white font-mono-code"
                    title="% Tiếng Anh"
                  />
                  <input
                    type="number"
                    min={40}
                    max={100}
                    value={configForm.hskAutoUnlockThresholdPct ?? 75}
                    onChange={(e) => setConfigForm((p) => ({ ...p, hskAutoUnlockThresholdPct: Number(e.target.value) || 75 }))}
                    className="w-full px-2.5 py-2 rounded-xl bg-slate-900 border border-pink-300/30 text-white font-mono-code"
                    title="% Tiếng Trung HSK"
                  />
                </div>
              </label>

              <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-4 pt-1">
                <label className="flex items-center gap-2 cursor-pointer text-pink-100 font-bold">
                  <input
                    type="checkbox"
                    checked={configForm.lockPaidTiers !== false}
                    onChange={(e) => setConfigForm((p) => ({ ...p, lockPaidTiers: e.target.checked }))}
                  />
                  <span>🔒 Khóa 2 gói trả phí (Thương mại)</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-pink-100 font-bold">
                  <input
                    type="checkbox"
                    checked={configForm.strictSequentialLock !== false}
                    onChange={(e) => setConfigForm((p) => ({ ...p, strictSequentialLock: e.target.checked }))}
                  />
                  <span>Khóa tuần tự từ Cấp 1</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-emerald-200 font-bold">
                  <input
                    type="checkbox"
                    checked={configForm.autoPurge24hEnabled !== false}
                    onChange={(e) => setConfigForm((p) => ({ ...p, autoPurge24hEnabled: e.target.checked }))}
                  />
                  <span>Tự xóa rác sau 24 giờ</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sky-200 font-bold">
                  <input
                    type="checkbox"
                    checked={configForm.qrEnabled !== false}
                    onChange={(e) => setConfigForm((p) => ({ ...p, qrEnabled: e.target.checked }))}
                  />
                  <span>Bật hiển thị VietQR</span>
                </label>
              </div>
            </div>

            {/* Live Scannable VietQR Preview for Admin to Test-Scan Immediately */}
            <div className="xl:col-span-4 rounded-2xl p-3.5 bg-white text-slate-900 border-2 border-pink-300 flex flex-col items-center text-center gap-2 shadow-xl">
              <div className="text-xs font-black tracking-wide uppercase" style={{ color: previewBank.color }}>
                {previewBank.shortName} · Xem Trước Quét Thật
              </div>
              <div className="text-[11px] font-black text-slate-800">{configForm.bankAccountName || DEFAULT_ADMIN_BANK.bankAccountName}</div>
              <div className="text-[11px] font-mono-code font-bold text-slate-600">
                {formatAccountNumberDisplay(configForm.bankAccountNumber || DEFAULT_ADMIN_BANK.bankAccountNumber)}
              </div>
              {adminQrSvg && (
                <img src={adminQrSvg} alt="Xem trước VietQR thật" className="w-40 h-40 block rounded-lg" />
              )}
              <div className="flex items-center justify-center gap-2 text-[10px] font-black">
                <span className="text-rose-600">VIETQR</span>
                <span className="text-slate-300">•</span>
                <span className="text-sky-700 italic">napas 247</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] ${adminQrCheck.valid ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-700'}`}>
                  {adminQrCheck.valid ? `✓ CRC ${adminQrCheck.crc}` : 'Lỗi CRC'}
                </span>
              </div>
              <div className="text-[10px] text-slate-500">
                Thử mở app ngân hàng quét mã này (mẫu {formatVnd(adminQrAmount)}) trước khi bấm Lưu!
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-400 via-rose-400 to-fuchsia-400 text-slate-950 font-black text-xs flex items-center gap-2 cursor-pointer shadow"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Đang lưu...' : 'Lưu Toàn Bộ Cấu Hình VietQR & Siêu Admin'}</span>
          </button>
        </form>
        );
      })()}
    </div>
  );
}
