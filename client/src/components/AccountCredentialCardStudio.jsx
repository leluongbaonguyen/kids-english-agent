import { useState, useMemo, useCallback } from 'react';
import {
  X,
  Copy,
  Check,
  Eye,
  EyeOff,
  Download,
  FileText,
  Printer,
  Image as ImageIcon,
  Share2,
  ShieldCheck,
  ShieldAlert,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  QrCode,
  ExternalLink
} from 'lucide-react';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';
import { useActiveLayoutMotif } from './ThemeMascotArt.jsx';
import { getLiveSystemSnapshot } from '../services/liveSystemConfig.js';
import { buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';
import {
  CREDENTIAL_CARD_THEMES,
  resolveCardTheme,
  normalizeCredentialRecord,
  buildExecutiveZaloMessage,
  downloadCredentialCardPng,
  copyCredentialCardImageToClipboard,
  downloadCredentialWordDoc,
  downloadCredentialTextFile,
  openPrintableCredentialSheet
} from '../services/credentialCardExporter.js';

const ACCOUNT_PRIVILEGES = [
  '📚 3.829+ Từ điển 3D Anh (Longman) & Hoa (HSK 3.0)',
  '🎓 3.700+ Đề thi 100 câu (IELTS • TOEIC • VSTEP • HSK 1–9)',
  '🤖 1.000 Tình huống AI & 97 quy tắc Nối – Bỏ từ',
  '🌿 Vườn 600 loài cây 3D, PvZ & Đấu trường 100 thao tác',
  '🎥 Lớp học Zoom trực tuyến & Đồng bộ Đám mây 24/7'
];

/**
 * AccountCredentialCardStudio (V106.0)
 * Super-Cute, Ultra-Detailed & Real-World VIP Account Credential Card Viewer & Multi-Format Exporter.
 * Used in:
 *  - AdminOneTimeCredentialModal (when creating 1 user, bulk-creating users, or resetting password)
 *  - AdminUserDetailModal ("Thẻ VIP & Xuất Ảnh/File" anytime)
 *  - UserProfileAuthModal (logged-in student/parent/teacher self-view)
 */
export function AccountCredentialCardStudio({
  items = [],
  title = 'Thẻ Thông Tin Tài Khoản VIP — Xuất Ảnh & File Chuẩn Học Viện',
  subtitle = 'Thiết kế Lụa Mây Trong Suốt • QR Quét Đăng Nhập Thật • Xuất PNG HD / Word / PDF / Zalo',
  oneTimeNotice = false,
  onClose,
  addToast
}) {
  const normalizedItems = useMemo(() => (Array.isArray(items) ? items.filter(Boolean) : []), [items]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedThemeId, setSelectedThemeId] = useState('kawaii_cloud');
  const [showPasswordOnScreen, setShowPasswordOnScreen] = useState(true);
  const [includePasswordInExports, setIncludePasswordInExports] = useState(true);
  const [busyAction, setBusyAction] = useState('');
  const [copiedTag, setCopiedTag] = useState('');

  const liveMotif = useActiveLayoutMotif();
  const appName = getLiveSystemSnapshot()?.systemConfig?.appName || 'KIDS ACADEMY PRO';

  const safeIndex = Math.max(0, Math.min(activeIndex, Math.max(0, normalizedItems.length - 1)));
  const activeItem = normalizedItems[safeIndex];

  const exportOptions = useMemo(
    () => ({
      themeId: selectedThemeId,
      activeMotifId: liveMotif?.id || '',
      includePassword: includePasswordInExports,
      appName
    }),
    [selectedThemeId, liveMotif?.id, includePasswordInExports, appName]
  );

  const rec = useMemo(
    () => (activeItem ? normalizeCredentialRecord(activeItem, exportOptions) : null),
    [activeItem, exportOptions]
  );

  const theme = useMemo(
    () => resolveCardTheme(selectedThemeId, liveMotif?.id || ''),
    [selectedThemeId, liveMotif?.id]
  );

  const qrDataUri = useMemo(() => {
    if (!rec?.loginUrl) return '';
    return buildQrSvgDataUri(rec.loginUrl, { dark: '#0f172a', light: '#ffffff', quiet: 2 });
  }, [rec?.loginUrl]);

  const markCopied = useCallback((tag, toastMsg) => {
    setCopiedTag(tag);
    setTimeout(() => setCopiedTag((cur) => (cur === tag ? '' : cur)), 1900);
    if (toastMsg) addToast?.(toastMsg, 'success');
  }, [addToast]);

  const copyRawText = useCallback(async (text, tag, toastMsg) => {
    try {
      await navigator.clipboard.writeText(String(text || ''));
      markCopied(tag, toastMsg);
    } catch {
      addToast?.('⚠️ Trình duyệt chặn clipboard tự động, vui lòng bôi đen để copy.', 'warning');
    }
  }, [addToast, markCopied]);

  if (!activeItem || !rec) return null;

  const handleDownloadPng = async () => {
    setBusyAction('png');
    try {
      await downloadCredentialCardPng(activeItem, exportOptions);
      addToast?.(`🖼️ Đã tải Siêu Ảnh Thẻ VIP HD (1440×2020) cho ${rec.displayName}!`, 'success');
    } catch (err) {
      addToast?.(`⚠️ Xuất ảnh PNG gặp lỗi: ${err?.message || 'Thử lại'}`, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleCopyPng = async () => {
    setBusyAction('copy_png');
    try {
      const res = await copyCredentialCardImageToClipboard(activeItem, exportOptions);
      if (res?.mode === 'clipboard') {
        markCopied('copy_png', '📋 Đã chép Siêu Ảnh Thẻ PNG! Bấm Ctrl+V để dán thẳng vào Zalo / Messenger!');
      } else {
        addToast?.('🖼️ Trình duyệt chưa hỗ trợ chép ảnh trực tiếp — đã tự động tải file PNG HD về máy!', 'info');
      }
    } catch (err) {
      addToast?.(`⚠️ Chép ảnh gặp lỗi: ${err?.message || 'Thử lại'}`, 'error');
    } finally {
      setBusyAction('');
    }
  };

  const handleDownloadWord = () => {
    setBusyAction('word');
    try {
      downloadCredentialWordDoc([activeItem], exportOptions);
      addToast?.(`📄 Đã xuất File Word (.doc) bàn giao tài khoản ${rec.displayName}!`, 'success');
    } finally {
      setBusyAction('');
    }
  };

  const handlePrintPdf = () => {
    setBusyAction('print');
    try {
      openPrintableCredentialSheet([activeItem], exportOptions);
      addToast?.('🖨️ Đã mở bản in / lưu PDF A4 chuẩn Học Viện!', 'success');
    } finally {
      setBusyAction('');
    }
  };

  const handleCopyZalo = () => {
    const msg = buildExecutiveZaloMessage(activeItem, exportOptions);
    copyRawText(msg, 'zalo', '💬 Đã sao chép phiếu tin nhắn Zalo / Messenger chuẩn đẹp!');
  };

  const handleDownloadTxt = () => {
    downloadCredentialTextFile([activeItem], exportOptions);
    addToast?.('📝 Đã tải file văn bản (.txt) đầy đủ thông tin tài khoản!', 'success');
  };

  const handleBatchWord = () => {
    downloadCredentialWordDoc(normalizedItems, exportOptions);
    addToast?.(`📚 Đã xuất File Word gộp ${normalizedItems.length} tài khoản (kèm mã QR từng thẻ)!`, 'success');
  };

  const handleBatchZalo = () => {
    const allText = normalizedItems
      .map((it) => buildExecutiveZaloMessage(it, exportOptions))
      .join('\n\n════════════════════════════════\n\n');
    copyRawText(allText, 'batch_zalo', `📋 Đã sao chép toàn bộ ${normalizedItems.length} phiếu Zalo!`);
  };

  const handleBatchTxt = () => {
    downloadCredentialTextFile(normalizedItems, exportOptions);
    addToast?.(`📝 Đã tải file .TXT gộp toàn bộ ${normalizedItems.length} tài khoản!`, 'success');
  };

  const handleBatchPng = async () => {
    setBusyAction('batch_png');
    try {
      for (let i = 0; i < normalizedItems.length; i++) {
        await downloadCredentialCardPng(normalizedItems[i], exportOptions);
        await new Promise((r) => setTimeout(r, 220));
      }
      addToast?.(`🖼️ Đã tải xong ${normalizedItems.length} Siêu Ảnh Thẻ VIP PNG HD!`, 'success');
    } catch (err) {
      addToast?.(`⚠️ Tải hàng loạt dừng giữa chừng: ${err?.message || 'Thử lại'}`, 'warning');
    } finally {
      setBusyAction('');
    }
  };

  return (
    <ViewportModalPortal
      onClose={onClose}
      closeOnBackdrop={!oneTimeNotice}
      zIndexClass="z-[999960]"
      backdropClassName="bg-slate-950/85"
      paddingClassName="p-2.5 sm:p-4"
      ariaLabel={title}
    >
      <div
        data-vip-credential-card-studio="true"
        className="viewport-modal-panel w-full max-w-4xl max-h-[94dvh] rounded-3xl border-2 text-white shadow-2xl flex flex-col overflow-hidden"
        style={{ borderColor: `${theme.accentA}99` }}
      >
        {/* TOP STUDIO HEADER */}
        <div className="shrink-0 px-4 sm:px-5 py-3.5 border-b border-white/12 flex items-center justify-between gap-3 bg-slate-950/55">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="h-10 w-10 rounded-2xl border flex items-center justify-center shrink-0 shadow-lg"
              style={{
                background: `linear-gradient(135deg, ${theme.accentA}38, ${theme.accentB}30)`,
                borderColor: `${theme.accentA}80`
              }}
            >
              <Sparkles className="h-5 w-5 text-amber-200" />
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-base font-black text-white truncate">{title}</h3>
              <p className="text-[10.5px] sm:text-[11px] text-slate-300 truncate">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-white/15 text-slate-200 hover:bg-rose-600 hover:text-white hover:border-rose-300 text-xs font-black flex items-center gap-1 cursor-pointer shrink-0 transition"
          >
            <span className="hidden sm:inline">Đóng</span>
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar p-3.5 sm:p-5 space-y-4">
          {/* ONE-TIME PASSWORD SECURITY ALERT */}
          {oneTimeNotice && rec.hasTempPassword && (
            <div className="p-3 rounded-2xl bg-rose-950/65 border border-rose-400/50 text-[11px] sm:text-xs text-rose-100 leading-relaxed flex items-start gap-2.5">
              <ShieldAlert className="h-4 w-4 text-amber-300 shrink-0 mt-0.5" />
              <div>
                <strong>Bảo mật 1 lần duy nhất:</strong> Mật khẩu tạm chỉ hiển thị ngay lúc tạo/cấp lại. Hãy <strong>Tải Siêu Ảnh PNG</strong>, <strong>Chép Ảnh dán Zalo</strong> hoặc <strong>Xuất File Word</strong> trước khi đóng cửa sổ này!
              </div>
            </div>
          )}

          {/* MULTI-ACCOUNT NAVIGATOR (BULK CREATION) */}
          {normalizedItems.length > 1 && (
            <div className="p-2.5 rounded-2xl bg-slate-950/70 border border-cyan-400/35 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={safeIndex <= 0}
                  onClick={() => setActiveIndex((i) => Math.max(0, i - 1))}
                  className="p-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-40 cursor-pointer"
                  aria-label="Thẻ trước"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <span className="text-xs font-black text-cyan-200">
                  Thẻ {safeIndex + 1} / {normalizedItems.length}: <span className="text-white">{rec.displayName}</span>
                </span>
                <button
                  type="button"
                  disabled={safeIndex >= normalizedItems.length - 1}
                  onClick={() => setActiveIndex((i) => Math.min(normalizedItems.length - 1, i + 1))}
                  className="p-1.5 rounded-xl bg-slate-900 border border-white/15 text-white disabled:opacity-40 cursor-pointer"
                  aria-label="Thẻ tiếp theo"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {normalizedItems.slice(0, 8).map((it, idx) => {
                  const label = it?.user?.username || it?.username || `#${idx + 1}`;
                  return (
                    <button
                      key={it?.user?.id || idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      className={`px-2 py-1 rounded-lg text-[10.5px] font-bold border cursor-pointer transition ${
                        idx === safeIndex
                          ? 'bg-cyan-400 text-slate-950 border-cyan-200'
                          : 'bg-slate-900 text-slate-300 border-white/10 hover:text-white'
                      }`}
                    >
                      @{label}
                    </button>
                  );
                })}
                {normalizedItems.length > 8 && (
                  <span className="text-[10.5px] text-slate-400 self-center px-1">+{normalizedItems.length - 8} nữa</span>
                )}
              </div>
            </div>
          )}

          {/* 4-THEME VIP CARD STYLE SELECTOR (STRICTLY EVEN 2×2 / 4-COL GRID) */}
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-black text-amber-200 uppercase tracking-wider">
                🎨 Chọn Mẫu Giao Diện Thẻ VIP (Áp dụng ngay lên Ảnh PNG &amp; Bản Xem Trước)
              </span>
              {rec.hasTempPassword && (
                <label className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-200 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={includePasswordInExports}
                    onChange={(e) => setIncludePasswordInExports(e.target.checked)}
                    className="accent-pink-400 h-3.5 w-3.5 rounded cursor-pointer"
                  />
                  <span>Hiện mật khẩu tạm trên Ảnh &amp; File xuất</span>
                </label>
              )}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {CREDENTIAL_CARD_THEMES.map((t) => {
                const active = selectedThemeId === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    data-vip-card-theme={t.id}
                    onClick={() => setSelectedThemeId(t.id)}
                    className={`px-2.5 py-2 rounded-2xl border text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition ${
                      active
                        ? 'text-white shadow-lg scale-[1.01]'
                        : 'bg-slate-950/75 text-slate-300 border-white/12 hover:border-white/30 hover:text-white'
                    }`}
                    style={
                      active
                        ? {
                            background: `linear-gradient(135deg, ${t.accentA}38, ${t.accentB}30)`,
                            borderColor: t.accentA
                          }
                        : undefined
                    }
                  >
                    <span>{t.icon}</span>
                    <span className="truncate">{t.shortName}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* LIVE ULTRA-DETAILED SILK-FROST CLOUD-VEIN VIP CARD PREVIEW */}
          <div
            data-vip-card-preview="true"
            className="relative overflow-hidden rounded-3xl border-2 p-4 sm:p-6 shadow-2xl space-y-4"
            style={{
              background: `linear-gradient(148deg, ${theme.bgStart} 0%, ${theme.bgMid} 52%, ${theme.bgEnd} 100%)`,
              borderColor: theme.accentA,
              boxShadow: `0 18px 46px -14px rgba(2, 6, 23, 0.8), inset 0 1px 0 rgba(255,255,255,0.28)`
            }}
          >
            {/* Decorative Top Celestial Rim */}
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-1"
              style={{
                background: `linear-gradient(90deg, ${theme.accentA}, ${theme.accentC}, ${theme.accentB}, ${theme.accentA})`
              }}
            />
            {/* Decorative Translucent Auspicious Cloud Veins in Corners */}
            <div
              className="pointer-events-none absolute inset-0 opacity-95"
              style={{
                backgroundImage: 'var(--cloud-corner-tl-vivid), var(--cloud-corner-br-vivid), var(--cloud-vein-tile-vivid)',
                backgroundPosition: 'left top, right bottom, center',
                backgroundRepeat: 'no-repeat, no-repeat, repeat',
                backgroundSize: '230px auto, 230px auto, 280px 180px'
              }}
            />

            {/* CARD HEADER: BRAND + CARD CODE */}
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/15">
              <div className="flex items-center gap-3 min-w-0">
                <img
                  src="/icons/icon-192.png"
                  alt={rec.appName}
                  className="h-11 w-11 rounded-2xl border-2 object-cover shadow-lg shrink-0"
                  style={{ borderColor: `${theme.accentA}99` }}
                />
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-black tracking-tight text-white truncate">
                    {rec.appName}
                  </div>
                  <div className="text-[10px] sm:text-[11px] font-bold tracking-wide" style={{ color: theme.accentA }}>
                    HỌC VIỆN SONG NGỮ ANH – TRUNG 3D &amp; SIÊU AI
                  </div>
                </div>
              </div>
              <div
                className="px-3 py-1.5 rounded-2xl border text-right shrink-0"
                style={{
                  backgroundColor: 'rgba(10, 14, 34, 0.62)',
                  borderColor: `${theme.accentC}88`
                }}
              >
                <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-slate-300">
                  Mã thẻ chính thức
                </div>
                <div className="text-xs sm:text-sm font-mono-code font-black" style={{ color: theme.accentC }}>
                  #{rec.cardCode}
                </div>
              </div>
            </div>

            {/* CARD IDENTITY HERO: REAL 3D MASCOT + FULL NAME + ROLE PASS */}
            <div
              className="relative z-10 rounded-2xl border p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center gap-3.5"
              style={{
                backgroundColor: 'rgba(10, 14, 34, 0.56)',
                borderColor: `${theme.accentB}55`
              }}
            >
              <div className="flex items-center gap-3.5 min-w-0 flex-1">
                <div className="relative shrink-0">
                  <div
                    className="h-16 w-16 sm:h-20 sm:w-20 rounded-full p-1 shadow-xl"
                    style={{
                      background: `linear-gradient(135deg, ${theme.accentA}, ${theme.accentC}, ${theme.accentB})`
                    }}
                  >
                    <img
                      src={theme.mascotPath}
                      alt="Linh vật Học viện"
                      className="h-full w-full rounded-full object-cover bg-slate-950"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  </div>
                  <span
                    className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full text-[10px] font-black text-slate-950 shadow"
                    style={{ backgroundColor: theme.accentC }}
                  >
                    {rec.level}
                  </span>
                </div>
                <div className="min-w-0 space-y-1">
                  <div
                    className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-black border"
                    style={{
                      backgroundColor: theme.badgeBg,
                      borderColor: `${theme.accentA}80`,
                      color: theme.accentC
                    }}
                  >
                    <span>{rec.roleMeta.icon}</span>
                    <span>{rec.roleMeta.title}</span>
                  </div>
                  <h4 className="text-lg sm:text-2xl font-black text-white leading-tight break-words">
                    {rec.displayName}
                  </h4>
                  <div className="text-[11px] sm:text-xs font-semibold text-slate-200 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span>🏫 {rec.className}</span>
                    <span className="text-slate-400">•</span>
                    <span>🕒 Cấp lúc: {rec.issuedAt}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* CARD CREDENTIALS + REAL SCANNABLE QR CODE */}
            <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-stretch">
              {/* LEFT: COMPLETE CREDENTIAL DETAILS (EVEN 2-COL GRID) */}
              <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {/* Username */}
                <div className="p-3 rounded-2xl bg-slate-950/68 border border-white/14 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      🆔 Tên đăng nhập
                    </div>
                    <div className="text-sm font-mono-code font-black text-white truncate select-all mt-0.5">
                      {rec.username}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyRawText(rec.username, 'username', `📋 Đã copy tên đăng nhập: ${rec.username}`)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 cursor-pointer shrink-0"
                    title="Copy tên đăng nhập"
                  >
                    {copiedTag === 'username' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>

                {/* Email */}
                <div className="p-3 rounded-2xl bg-slate-950/68 border border-white/14 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      📧 Email đăng nhập
                    </div>
                    <div className="text-xs sm:text-sm font-mono-code font-bold text-cyan-200 truncate select-all mt-0.5">
                      {rec.email}
                    </div>
                  </div>
                  {rec.email !== '—' && (
                    <button
                      type="button"
                      onClick={() => copyRawText(rec.email, 'email', `📋 Đã copy email: ${rec.email}`)}
                      className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 cursor-pointer shrink-0"
                      title="Copy email"
                    >
                      {copiedTag === 'email' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>

                {/* Temporary Password / Security Status (full span of 2 cols) */}
                <div
                  className="sm:col-span-2 p-3 rounded-2xl border flex items-center justify-between gap-2"
                  style={{
                    backgroundColor: rec.hasTempPassword ? 'rgba(120, 53, 15, 0.34)' : 'rgba(6, 78, 59, 0.30)',
                    borderColor: rec.hasTempPassword ? `${theme.accentC}88` : 'rgba(52, 211, 153, 0.45)'
                  }}
                >
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-amber-200">
                      {rec.hasTempPassword ? '🔑 Mật khẩu tạm (chỉ dùng lần đầu)' : '🛡️ Trạng thái mật khẩu'}
                    </div>
                    {rec.hasTempPassword ? (
                      <div className="text-base font-mono-code font-black tracking-widest text-amber-200 select-all mt-0.5">
                        {showPasswordOnScreen ? rec.tempPassword : '••••••••••'}
                      </div>
                    ) : (
                      <div className="text-xs sm:text-sm font-bold text-emerald-200 mt-0.5">
                        🔒 Đã thiết lập &amp; mã hóa bảo mật PBKDF2 (Chỉ chủ tài khoản biết)
                      </div>
                    )}
                  </div>
                  {rec.hasTempPassword && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => setShowPasswordOnScreen((v) => !v)}
                        className="p-1.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 text-amber-200 border border-amber-300/35 cursor-pointer"
                        title={showPasswordOnScreen ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                      >
                        {showPasswordOnScreen ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => copyRawText(rec.tempPassword, 'pwd', '🔑 Đã copy mật khẩu tạm!')}
                        className="p-1.5 rounded-xl bg-amber-400/25 hover:bg-amber-400/40 text-amber-100 border border-amber-300/50 cursor-pointer"
                        title="Copy mật khẩu tạm"
                      >
                        {copiedTag === 'pwd' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                      </button>
                    </div>
                  )}
                </div>

                {/* Device Limit */}
                <div className="p-3 rounded-2xl bg-slate-950/68 border border-white/14">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    📱 Giới hạn thiết bị
                  </div>
                  <div className="text-xs sm:text-sm font-black text-emerald-200 mt-0.5">
                    Tối đa {rec.maxDevices} thiết bị cùng lúc
                  </div>
                </div>

                {/* Expiration */}
                <div className="p-3 rounded-2xl bg-slate-950/68 border border-white/14">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    📅 Thời hạn sử dụng
                  </div>
                  <div className="text-xs sm:text-sm font-black text-pink-200 mt-0.5 truncate">
                    {rec.expiresLabel}
                  </div>
                </div>

                {/* Login URL */}
                <div className="sm:col-span-2 p-2.5 px-3 rounded-2xl bg-slate-950/68 border border-white/14 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      🌐 Liên kết đăng nhập chính thức
                    </div>
                    <a
                      href={rec.loginUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[11.5px] font-mono-code font-bold text-sky-300 hover:underline break-all flex items-center gap-1 mt-0.5"
                    >
                      <span className="truncate">{rec.loginUrl}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" />
                    </a>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyRawText(rec.loginUrl, 'url', '🌐 Đã copy liên kết đăng nhập!')}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-sky-200 cursor-pointer shrink-0"
                    title="Copy liên kết đăng nhập"
                  >
                    {copiedTag === 'url' ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>

              {/* RIGHT: REAL OFFLINE SCANNABLE QR CODE */}
              <div
                className="lg:col-span-4 rounded-2xl border p-3.5 flex flex-col items-center justify-center text-center gap-2"
                style={{
                  backgroundColor: 'rgba(10, 14, 34, 0.72)',
                  borderColor: `${theme.accentA}66`
                }}
              >
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black" style={{ color: theme.accentC }}>
                  <QrCode className="h-3.5 w-3.5" />
                  <span>QUÉT QR ĐĂNG NHẬP NGAY</span>
                </div>
                <div className="p-2.5 rounded-2xl bg-white shadow-xl border-2" style={{ borderColor: theme.accentB }}>
                  {qrDataUri && (
                    <img
                      data-vip-card-qr="true"
                      src={qrDataUri}
                      alt={`Mã QR đăng nhập ${rec.appName}`}
                      className="h-36 w-36 sm:h-40 sm:w-40 block"
                      style={{ imageRendering: 'pixelated' }}
                    />
                  )}
                </div>
                <div className="text-[10.5px] text-slate-200 font-semibold leading-snug">
                  Mở Camera iPhone / Android / Zalo quét mã để vào thẳng cổng đăng nhập!
                </div>
              </div>
            </div>

            {/* 3-STEP ONBOARDING + 5 VIP PRIVILEGES (EVEN 2-COL) */}
            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[11px]">
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/12 space-y-1.5">
                <div className="font-black text-xs" style={{ color: theme.accentB }}>
                  📌 Hướng dẫn đăng nhập nhanh 3 bước
                </div>
                <ol className="space-y-1 text-slate-200 list-decimal list-inside leading-relaxed">
                  <li>Quét mã QR hoặc mở link đăng nhập chính thức.</li>
                  <li>Nhập đúng Tên đăng nhập <strong className="text-white">@{rec.username}</strong> &amp; Mật khẩu.</li>
                  <li>
                    {rec.mustChangePassword
                      ? 'Đổi mật khẩu bảo mật cá nhân ngay lần đầu vào hệ thống.'
                      : 'Bấm "Thêm vào Màn hình chính" (PWA) để học mượt như App.'}
                  </li>
                </ol>
              </div>
              <div className="p-3 rounded-2xl bg-slate-950/60 border border-white/12 space-y-1">
                <div className="font-black text-xs" style={{ color: theme.accentA }}>
                  🎁 Đặc quyền VIP đã kích hoạt
                </div>
                <ul className="space-y-0.5 text-slate-200 leading-snug">
                  {ACCOUNT_PRIVILEGES.map((p) => (
                    <li key={p} className="truncate">{p}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* OFFICIAL SECURITY SEAL */}
            <div className="relative z-10 pt-2 border-t border-white/12 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-slate-300">
              <span className="inline-flex items-center gap-1.5 font-bold text-emerald-200">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                <span>Bảo mật mã hóa PBKDF2 • Cô lập dữ liệu từng học viên • Đồng bộ Cloudflare Edge</span>
              </span>
              <span className="font-mono-code text-slate-400">Kids Academy Pro • Verified Pass</span>
            </div>
          </div>

          {/* 4 PRIMARY PRO EXPORT BUTTONS (STRICTLY EVEN 2×2 / 4-COL GRID) */}
          <div className="space-y-2">
            <div className="text-[11px] font-black text-cyan-200 uppercase tracking-wider">
              🚀 Xuất Siêu Hình Ảnh &amp; Hồ Sơ Tài Khoản Chuyên Nghiệp (1 Chạm)
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <button
                type="button"
                data-export-vip-png="true"
                disabled={Boolean(busyAction)}
                onClick={handleDownloadPng}
                className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500 hover:brightness-110 text-white font-black text-xs border border-pink-200/70 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
              >
                <ImageIcon className="h-4 w-4 shrink-0" />
                <span className="truncate">{busyAction === 'png' ? 'Đang vẽ HD...' : 'Tải Ảnh PNG HD'}</span>
              </button>

              <button
                type="button"
                data-export-vip-copy-png="true"
                disabled={Boolean(busyAction)}
                onClick={handleCopyPng}
                className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white font-black text-xs border border-cyan-200/70 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
              >
                {copiedTag === 'copy_png' ? <Check className="h-4 w-4 shrink-0" /> : <Share2 className="h-4 w-4 shrink-0" />}
                <span className="truncate">
                  {busyAction === 'copy_png' ? 'Đang chép...' : copiedTag === 'copy_png' ? 'Đã chép Ảnh!' : 'Chép Ảnh Zalo'}
                </span>
              </button>

              <button
                type="button"
                data-export-vip-word="true"
                disabled={Boolean(busyAction)}
                onClick={handleDownloadWord}
                className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:brightness-110 text-white font-black text-xs border border-emerald-200/70 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span className="truncate">Xuất Word (.DOC)</span>
              </button>

              <button
                type="button"
                data-export-vip-print="true"
                disabled={Boolean(busyAction)}
                onClick={handlePrintPdf}
                className="min-h-[46px] px-3 py-2 rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black text-xs border border-amber-200/80 shadow-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span className="truncate">In / Lưu PDF A4</span>
              </button>
            </div>

            {/* 2 SECONDARY ZALO / TXT BUTTONS (STRICTLY EVEN 2-COL GRID) */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                data-export-vip-zalo-text="true"
                onClick={handleCopyZalo}
                className="min-h-[42px] px-3 py-2 rounded-2xl bg-indigo-500/25 hover:bg-indigo-500/40 border border-indigo-300/50 text-indigo-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                {copiedTag === 'zalo' ? <Check className="h-4 w-4 text-emerald-300 shrink-0" /> : <Copy className="h-4 w-4 shrink-0" />}
                <span className="truncate">{copiedTag === 'zalo' ? 'Đã copy Tin Nhắn Zalo!' : '💬 Copy Tin Nhắn Zalo Chuẩn'}</span>
              </button>

              <button
                type="button"
                data-export-vip-txt="true"
                onClick={handleDownloadTxt}
                className="min-h-[42px] px-3 py-2 rounded-2xl bg-slate-900/90 hover:bg-slate-800 border border-white/20 text-slate-100 font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <Download className="h-4 w-4 shrink-0" />
                <span className="truncate">📝 Tải File Văn Bản (.TXT)</span>
              </button>
            </div>

            {/* BATCH EXPORT ROW FOR BULK-CREATED USERS (STRICTLY EVEN 2×2 / 4-COL GRID) */}
            {normalizedItems.length > 1 && (
              <div className="pt-2 border-t border-white/10 space-y-1.5">
                <div className="text-[10.5px] font-black text-amber-200">
                  📦 Xuất Hàng Loạt Toàn Bộ ({normalizedItems.length} Tài Khoản):
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    disabled={Boolean(busyAction)}
                    onClick={handleBatchPng}
                    className="px-2.5 py-2 rounded-xl bg-pink-500/20 hover:bg-pink-500/35 border border-pink-300/45 text-pink-100 text-[11px] font-black cursor-pointer truncate"
                  >
                    {busyAction === 'batch_png' ? '⏳ Đang tải PNG...' : `🖼️ Tải ${normalizedItems.length} Ảnh PNG`}
                  </button>
                  <button
                    type="button"
                    onClick={handleBatchWord}
                    className="px-2.5 py-2 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-300/45 text-emerald-100 text-[11px] font-black cursor-pointer truncate"
                  >
                    📄 Word Gộp ({normalizedItems.length} thẻ)
                  </button>
                  <button
                    type="button"
                    onClick={handleBatchZalo}
                    className="px-2.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-300/45 text-cyan-100 text-[11px] font-black cursor-pointer truncate"
                  >
                    {copiedTag === 'batch_zalo' ? '✅ Đã copy hết!' : `💬 Copy ${normalizedItems.length} Phiếu`}
                  </button>
                  <button
                    type="button"
                    onClick={handleBatchTxt}
                    className="px-2.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-white/20 text-slate-100 text-[11px] font-black cursor-pointer truncate"
                  >
                    📝 Tải .TXT Gộp
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM ACTION FOOTER */}
        <div className="shrink-0 px-4 sm:px-5 py-3 border-t border-white/12 bg-slate-950/65 flex items-center justify-between gap-2">
          <span className="text-[10.5px] text-slate-300 hidden sm:inline">
            💡 Mẹo: Bấm <strong>Chép Ảnh Zalo</strong> rồi nhấn <strong>Ctrl+V</strong> trong khung chat Zalo để gửi ngay ảnh thẻ HD!
          </span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 hover:brightness-110 text-slate-950 font-black text-xs cursor-pointer shadow"
          >
            {oneTimeNotice ? 'Tôi đã lưu thẻ & Đóng cửa sổ' : 'Hoàn tất & Đóng'}
          </button>
        </div>
      </div>
    </ViewportModalPortal>
  );
}

export default AccountCredentialCardStudio;
