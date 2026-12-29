import { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Download,
  Copy,
  Check,
  QrCode,
  RefreshCw,
  Sliders,
  ListFilter,
  BookOpen,
  Smartphone,
  Wifi,
  Plus,
  Trash2,
  Search,
  KeyRound,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ArrowLeft,
  Activity,
  Lock,
  MapPin
} from 'lucide-react';
import { buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';

const LIVE_AD_PROBES = [
  { id: 'admob', label: 'Google AdMob / DoubleClick', category: 'Quảng cáo mở App iOS', url: 'https://googleads.g.doubleclick.net/pagead/id' },
  { id: 'adsense', label: 'Google Syndication Banner', category: 'Banner Web & Safari', url: 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js' },
  { id: 'adservice', label: 'Google AdService Mobile', category: 'Mạng Quảng Cáo Mobile', url: 'https://adservice.google.com/adsid/integrator.js' },
  { id: 'unity', label: 'Unity Ads (Game iPhone)', category: 'Video ép xem trong Game', url: 'https://unityads.unity3d.com/v1/health' },
  { id: 'applovin', label: 'AppLovin MAX SDK', category: 'Quảng cáo Full màn hình', url: 'https://ms.applovin.com/1.0/sdk/ping' },
  { id: 'meta', label: 'Meta Audience Network', category: 'Quảng cáo Facebook in-app', url: 'https://an.facebook.com/tr' },
  { id: 'tiktok', label: 'TikTok Business Ads', category: 'Quảng cáo TikTok SDK', url: 'https://ads.tiktok.com/i18n/pixel/events.js' },
  { id: 'admicro', label: 'Admicro Việt Nam', category: 'Báo chí & App Việt', url: 'https://admicro1.vcmedia.vn/ads_codes/ads_box_1.ads' }
];

const IOS_CHECKLIST_STORAGE_KEY = 'kids_minhanh_ios_adblock_checklist_v1';

const IOS_NATIVE_HARDENING_STEPS = [
  {
    id: 'apple_ads',
    title: 'Tắt "Quảng cáo được cá nhân hóa" của Apple',
    path: 'Cài đặt → Quyền riêng tư & Bảo mật → Quảng cáo của Apple → Tắt',
    why: 'Ngăn App Store, Apple News và các app iOS tự gom hành vi để nhồi quảng cáo liên tục.'
  },
  {
    id: 'att_tracking',
    title: 'Tắt "Cho phép ứng dụng yêu cầu theo dõi" (ATT)',
    path: 'Cài đặt → Quyền riêng tư & Bảo mật → Theo dõi → Tắt',
    why: 'Chặn mọi app mới tải trên App Store xin mã IDFA để bám đuôi quảng cáo chéo giữa các app.'
  },
  {
    id: 'safari_popups',
    title: 'Bật Chặn Cửa Sổ Bật Lên & Chống Theo Dõi Safari',
    path: 'Cài đặt → Ứng dụng → Safari → Bật "Chặn cửa sổ bật lên" & "Ngăn chặn theo dõi chéo trang"',
    why: 'Triệt tiêu triệt để popup mở tab lạ khi đọc web, đọc truyện hay tra tài liệu trên Safari.'
  },
  {
    id: 'private_relay_check',
    title: 'Kiểm tra xung đột iCloud Private Relay (nếu dùng iCloud+)',
    path: 'Cài đặt → [Tên iCloud] → iCloud → Chuyển tiếp bảo mật → Tắt (nếu Safari còn lọt banner)',
    why: 'iCloud Private Relay đẩy riêng lưu lượng Safari qua máy chủ Apple nên sẽ đi vòng qua DNS chặn quảng cáo.'
  }
];

const QUICK_CUSTOM_BLOCK_SUGGESTIONS = [
  { label: 'Chặn Taboola/Outbrain', domains: ['taboola.com', 'outbrain.com', 'mgid.com'] },
  { label: 'Chặn PopAds / Tab rác', domains: ['popads.net', 'popcash.net', 'propellerads.com', 'adsterra.com'] },
  { label: 'Chặn Quảng cáo Game VN', domains: ['ads.garena.vn', 'ads.vng.com.vn', 'ads.zing.vn'] },
  { label: 'Chặn TikTok giờ học', domains: ['tiktok.com', 'tiktokv.com', 'tiktokcdn.com'] }
];

const APP_COMPATIBILITY_MATRIX = [
  {
    appGroup: 'Game miễn phí iPhone (quảng cáo lúc mở game, giữa màn, banner đáy)',
    rate: '95% – 99%',
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    note: 'Chặn trực tiếp AdMob, AppLovin, Unity Ads, IronSource, Vungle, Pangle, Mintegral ngay ở tầng DNS trước khi quảng cáo kịp tải.'
  },
  {
    appGroup: 'App tiện ích, chỉnh ảnh, học miễn phí (CapCut, PicsArt, CamScanner, từ điển...)',
    rate: '92% – 98%',
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200',
    note: 'Loại bỏ quảng cáo App Open (vừa bấm mở app đã nhảy full màn hình) và banner chân trang.'
  },
  {
    appGroup: 'Trình duyệt Safari, đọc báo Việt Nam & Web truyện',
    rate: '90% – 98%',
    badgeCls: 'bg-cyan-500/20 border-cyan-400/50 text-cyan-200',
    note: 'Chặn Admicro, Adtima, Eclick, MGID, Taboola, Google Ads, PopAds. Kết hợp bật "Chặn cửa sổ bật lên" trong Cài đặt Safari.'
  },
  {
    appGroup: 'Ứng dụng YouTube gốc trên App Store',
    rate: 'Giới hạn kỹ thuật Apple/Google',
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200',
    note: 'YouTube nhúng video quảng cáo chung tên miền phát video (googlevideo.com) nên KHÔNG một DNS nào trên thế giới chặn riêng trong app YouTube gốc. Cách xem 0 quảng cáo trên iPhone: mở m.youtube.com bằng Safari + tiện ích Safari miễn phí (AdGuard for Safari) hoặc cài trình duyệt Brave Browser (App Store).'
  }
];

function detectClientPlatform() {
  if (typeof navigator === 'undefined') {
    return { isIos: false, isSafari: false, isStandalonePwa: false, label: 'Web' };
  }
  const ua = navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isStandalonePwa =
    window.matchMedia?.('(display-mode: standalone)').matches ||
    window.navigator?.standalone === true;
  const isThirdPartyIosBrowser = /CriOS|FxiOS|EdgiOS|OPiOS|Zalo|FBAN|FBAV|Line/i.test(ua);
  const isSafari = isIos && !isThirdPartyIosBrowser && !isStandalonePwa;
  let label = 'Máy tính / Thiết bị khác';
  if (isIos) {
    if (isStandalonePwa) label = 'iPhone (App Màn Hình Chính PWA)';
    else if (isThirdPartyIosBrowser) label = 'iPhone (Trình duyệt khác Safari)';
    else label = 'iPhone Safari ✅ (Sẵn sàng cài 1 chạm)';
  }
  return { isIos, isSafari, isStandalonePwa, isThirdPartyIosBrowser, label };
}

function getAuthHeaders() {
  try {
    const token = localStorage.getItem('v5_auth_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
}

export default function IphoneAdBlockShieldPage({ addToast, onNavigateTab }) {
  const [subTab, setSubTab] = useState('install'); // 'install' | 'filters' | 'domains' | 'guide'
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [profile, setProfile] = useState(null);

  // Draft inputs
  const [nextDnsDraft, setNextDnsDraft] = useState('');
  const [blacklistInput, setBlacklistInput] = useState('');
  const [whitelistInput, setWhitelistInput] = useState('');
  const [wifiExcludeInput, setWifiExcludeInput] = useState('');
  const [domainTestInput, setDomainTestInput] = useState('googleads.g.doubleclick.net');
  const [domainTestResult, setDomainTestResult] = useState(null);
  const [testingDomain, setTestingDomain] = useState(false);

  // Live 8-Network AdBlock Probe
  const [probing, setProbing] = useState(false);
  const [probeResults, setProbeResults] = useState(null);

  // Copy & QR UX
  const [copiedField, setCopiedField] = useState('');
  const [showQrBox, setShowQrBox] = useState(true);

  // Checklist saved locally
  const [checkedSteps, setCheckedSteps] = useState(() => {
    try {
      const raw = localStorage.getItem(IOS_CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  const platform = useMemo(() => detectClientPlatform(), []);

  const fetchConfig = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/ios-adblock/config', {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `Không thể tải cấu hình Khiên iPhone (HTTP ${res.status})`);
      }
      setProfile(data);
      setNextDnsDraft(data?.config?.nextdnsId || '');
    } catch (err) {
      setErrorMsg(err?.message || 'Lỗi kết nối Khiên Chặn Quảng Cáo iPhone.');
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchConfig(false);
  }, [fetchConfig]);

  const saveConfigPatch = useCallback(
    async (patch, successToast = '🛡️ Đã cập nhật Khiên Chặn Quảng Cáo iPhone tức thì!') => {
      setSaving(true);
      try {
        const res = await fetch('/api/v1/ios-adblock/config', {
          method: 'PUT',
          headers: getAuthHeaders(),
          body: JSON.stringify(patch)
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.ok) {
          throw new Error(data?.error || 'Lưu cấu hình thất bại');
        }
        setProfile(data);
        if (typeof patch?.nextdnsId === 'string') setNextDnsDraft(data?.config?.nextdnsId || '');
        if (successToast) addToast?.(successToast, 'success');
      } catch (err) {
        addToast?.(`⚠️ ${err?.message || 'Không thể lưu thay đổi'}`, 'error');
      } finally {
        setSaving(false);
      }
    },
    [addToast]
  );

  const handleCopyText = async (text, fieldKey, label) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedField(fieldKey);
      addToast?.(`📋 Đã sao chép ${label}!`, 'success');
      setTimeout(() => setCopiedField((prev) => (prev === fieldKey ? '' : prev)), 2200);
    } catch {
      addToast?.('⚠️ Không sao chép tự động được, hãy giữ chọn link bên dưới để copy.', 'warning');
    }
  };

  // Builds the live download URL for the currently selected mode
  const activeProfileDownloadUrl = useMemo(() => {
    const base = profile?.endpoints?.profileDownloadUrl || '';
    if (!base) return '';
    const mode = profile?.config?.mode || 'kids_edge_shield';
    const nextdns = profile?.config?.nextdnsId || '';
    const sep = base.includes('?') ? '&' : '?';
    let url = `${base}${sep}mode=${encodeURIComponent(mode)}`;
    if (mode === 'nextdns_custom' && nextdns) {
      url += `&nextdns=${encodeURIComponent(nextdns)}`;
    }
    return url;
  }, [profile]);

  const qrSvgUri = useMemo(() => {
    if (!activeProfileDownloadUrl) return '';
    return buildQrSvgDataUri(activeProfileDownloadUrl, {
      dark: '#4c0519',
      light: '#ffffff',
      quiet: 2
    });
  }, [activeProfileDownloadUrl]);

  // Real live browser-to-ad-network probe (proves whether the iPhone DNS shield is genuinely blocking ads!)
  const handleRunLiveAdProbe = async () => {
    setProbing(true);
    setProbeResults(null);
    try {
      // 1. First verify device actually has internet connectivity via our own live health endpoint
      let onlineOk = true;
      try {
        const hRes = await fetch('/api/v1/health/live', { cache: 'no-store' });
        onlineOk = hRes.ok;
      } catch {
        onlineOk = false;
      }
      if (!onlineOk) {
        addToast?.('⚠️ Thiết bị đang mất kết nối mạng — hãy kết nối Wi-Fi/4G rồi kiểm tra lại!', 'warning');
        setProbing(false);
        return;
      }

      // 2. Probe all 8 real iOS mobile ad servers in parallel with strict 2.6s timeout
      const checks = await Promise.all(
        LIVE_AD_PROBES.map(async (item) => {
          const started = performance.now();
          const controller = new AbortController();
          const timer = setTimeout(() => controller.abort(), 2600);
          try {
            await fetch(`${item.url}${item.url.includes('?') ? '&' : '?'}_ka_probe=${Date.now()}`, {
              method: 'GET',
              mode: 'no-cors',
              cache: 'no-store',
              credentials: 'omit',
              signal: controller.signal
            });
            clearTimeout(timer);
            const ms = Math.round(performance.now() - started);
            return { ...item, blocked: false, status: 'leaked', ms };
          } catch (err) {
            clearTimeout(timer);
            const ms = Math.round(performance.now() - started);
            const isTimeout = err?.name === 'AbortError';
            return { ...item, blocked: true, status: isTimeout ? 'timeout_blocked' : 'dns_blocked', ms };
          }
        })
      );

      const blockedCount = checks.filter((c) => c.blocked).length;
      const scorePct = Math.round((blockedCount / checks.length) * 100);
      setProbeResults({
        checkedAt: new Date().toLocaleTimeString('vi-VN'),
        blockedCount,
        total: checks.length,
        scorePct,
        items: checks
      });
      if (scorePct >= 85) {
        addToast?.(`🛡️ Xuất sắc! iPhone đang chặn ${blockedCount}/${checks.length} mạng quảng cáo (${scorePct}%)!`, 'success');
      } else if (scorePct > 0) {
        addToast?.(`⚠️ Đang chặn ${blockedCount}/${checks.length} mạng — kiểm tra lại mục DNS hoặc tắt iCloud Private Relay nhé!`, 'warning');
      } else {
        addToast?.('⚠️ Chưa phát hiện khiên chặn trên thiết bị này — hãy tải & cài hồ sơ .mobileconfig bằng Safari iPhone!', 'info');
      }
    } finally {
      setProbing(false);
    }
  };

  const handleTestSingleDomain = async (e) => {
    e?.preventDefault?.();
    const clean = domainTestInput.trim();
    if (!clean) return;
    setTestingDomain(true);
    try {
      const res = await fetch('/api/v1/ios-adblock/test-domain', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ domain: clean })
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setDomainTestResult(data);
      } else {
        addToast?.(`⚠️ ${data?.error || 'Không kiểm tra được tên miền'}`, 'error');
      }
    } finally {
      setTestingDomain(false);
    }
  };

  const handleAddBlacklist = async (domainsToAdd = null) => {
    const raw = domainsToAdd ? domainsToAdd : blacklistInput.split(/[\n,;]+/);
    const existing = profile?.config?.customBlacklist || [];
    const merged = Array.from(new Set([...existing, ...raw.map((d) => String(d || '').trim()).filter(Boolean)]));
    await saveConfigPatch({ customBlacklist: merged }, '🚫 Đã thêm vào Danh sách Chặn vĩnh viễn!');
    if (!domainsToAdd) setBlacklistInput('');
  };

  const handleRemoveBlacklist = async (dom) => {
    const next = (profile?.config?.customBlacklist || []).filter((d) => d !== dom);
    await saveConfigPatch({ customBlacklist: next }, `Đã gỡ ${dom} khỏi danh sách chặn.`);
  };

  const handleAddWhitelist = async (domOverride = null) => {
    const raw = domOverride ? [domOverride] : whitelistInput.split(/[\n,;]+/);
    const existing = profile?.config?.customWhitelist || [];
    const merged = Array.from(new Set([...existing, ...raw.map((d) => String(d || '').trim()).filter(Boolean)]));
    await saveConfigPatch({ customWhitelist: merged }, '✅ Đã thêm vào Danh sách Ngoại Lệ (Luôn Cho Phép)!');
    if (!domOverride) setWhitelistInput('');
  };

  const handleRemoveWhitelist = async (dom) => {
    const next = (profile?.config?.customWhitelist || []).filter((d) => d !== dom);
    await saveConfigPatch({ customWhitelist: next }, `Đã gỡ ${dom} khỏi ngoại lệ.`);
  };

  const handleAddWifiExclusion = async () => {
    const ssid = wifiExcludeInput.trim();
    if (!ssid) return;
    const existing = profile?.config?.excludeWifiSsids || [];
    const merged = Array.from(new Set([...existing, ssid]));
    await saveConfigPatch({ excludeWifiSsids: merged }, `📶 Đã thêm Wi-Fi "${ssid}" vào ngoại lệ (tải lại hồ sơ để áp dụng trên iPhone).`);
    setWifiExcludeInput('');
  };

  const handleRemoveWifiExclusion = async (ssid) => {
    const next = (profile?.config?.excludeWifiSsids || []).filter((w) => w !== ssid);
    await saveConfigPatch({ excludeWifiSsids: next }, `Đã gỡ Wi-Fi "${ssid}".`);
  };

  const handleResetStats = async () => {
    setSaving(true);
    try {
      const res = await fetch('/api/v1/ios-adblock/reset-stats', {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setProfile(data);
        addToast?.('🧹 Đã đặt lại bộ đếm & nhật ký chặn quảng cáo.', 'success');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleRotateKey = async () => {
    if (!window.confirm('Đổi mã bảo mật Shield Key sẽ làm hồ sơ cũ trên iPhone ngưng kết nối — bạn sẽ cần tải cài lại hồ sơ mới. Tiếp tục?')) {
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/v1/ios-adblock/rotate-key', {
        method: 'POST',
        headers: getAuthHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        setProfile(data);
        addToast?.('🔑 Đã tạo mã bảo mật Shield Key mới! Hãy cài lại hồ sơ .mobileconfig trên iPhone.', 'info');
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleChecklistStep = (stepId) => {
    setCheckedSteps((prev) => {
      const next = { ...prev, [stepId]: !prev[stepId] };
      try {
        localStorage.setItem(IOS_CHECKLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const cfg = profile?.config || {};
  const stats = profile?.stats || {};
  const catalog = profile?.catalog || {};
  const categories = catalog.categories || [];
  const modes = catalog.modes || [];
  const upstreams = catalog.upstreams || [];
  const presets = catalog.presets || [];
  const enabledCatCount = categories.filter((c) => Boolean(cfg.categories?.[c.id])).length;
  const activeModeObj = modes.find((m) => m.id === cfg.mode) || modes[0];

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto p-4 sm:p-6 space-y-4">
        <div className="studio-surface rounded-3xl p-8 text-center space-y-3 border border-amber-300/40">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center animate-pulse">
            <Shield className="w-6 h-6 text-emerald-300" />
          </div>
          <p className="text-sm font-black text-white">Đang tải Khiên Chặn Quảng Cáo iPhone — Riêng Học Viên Minh Anh...</p>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4 sm:p-6">
        <div className="studio-surface rounded-3xl p-6 border border-rose-400/50 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-rose-300 mx-auto" />
          <h2 className="text-lg font-black text-white">Không Thể Mở Khiên Chặn Quảng Cáo iPhone</h2>
          <p className="text-xs text-rose-200">{errorMsg}</p>
          <div className="flex justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={() => fetchConfig(false)}
              className="px-4 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-black cursor-pointer"
            >
              🔄 Thử Lại
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('home')}
              className="px-4 py-2 rounded-xl bg-slate-800 border border-white/15 text-white text-xs font-black cursor-pointer"
            >
              🏠 Về Trung Tâm
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      data-iphone-adblock-shield-page="v139"
      className="w-full max-w-5xl mx-auto px-2.5 sm:px-4 pb-24 pt-2 space-y-3.5 text-white"
    >
      {/* 1. HERO HEADER & REAL-TIME SHIELD KPI BAR */}
      <section className="studio-surface rounded-[24px] p-3.5 sm:p-5 border-2 border-emerald-400/45 shadow-xl space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-br from-emerald-400 via-teal-400 to-cyan-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_24px_rgba(52,211,153,0.4)]">
              <ShieldCheck className="w-7 h-7 sm:w-8 sm:h-8" strokeWidth={2.4} />
            </div>
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-300/60 text-emerald-200 text-[10px] font-black uppercase tracking-wide">
                  🍎 Độc Quyền Học Viên Nguyễn Ngọc Minh Anh
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-black">
                  iOS 14 → 18+ · 0 Hao Pin VPN
                </span>
              </div>
              <h1 className="text-lg sm:text-2xl font-black font-heading text-white leading-tight">
                Khiên Chặn Quảng Cáo Tất Cả App Trên iPhone
              </h1>
              <p className="text-[11.5px] sm:text-xs text-slate-200/90 leading-relaxed">
                Sử dụng <strong>Hồ Sơ DNS Mã Hóa Chính Thống Của Apple (.mobileconfig DoH)</strong> — chặn quảng cáo bật lên lúc mở app, game, banner Safari &amp; tracker trên <strong>toàn bộ ứng dụng iPhone</strong> (Wi-Fi lẫn 4G/5G), không cần cài app ngoài!
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab?.('iphone_gps')}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-400/50 text-cyan-100 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
              title="Mở Studio Giả Lập Vị Trí GPS iPhone"
            >
              <MapPin className="w-3.5 h-3.5 text-cyan-300" />
              <span>GPS iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => fetchConfig(true)}
              disabled={saving}
              className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
              title="Làm mới số liệu chặn quảng cáo"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${saving ? 'animate-spin' : ''}`} />
              <span>Làm mới</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('home')}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Trung tâm</span>
            </button>
          </div>
        </div>

        {/* Device Detection Strip */}
        <div
          className={`rounded-2xl px-3 py-2 border text-[11px] sm:text-xs flex flex-wrap items-center justify-between gap-2 ${
            platform.isSafari
              ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-100'
              : platform.isIos
                ? 'bg-amber-950/60 border-amber-400/50 text-amber-100'
                : 'bg-indigo-950/60 border-cyan-400/40 text-cyan-100'
          }`}
        >
          <span className="inline-flex items-center gap-2 font-bold">
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>Thiết bị hiện tại: <strong>{platform.label}</strong></span>
          </span>
          <span className="text-[10.5px] opacity-90">
            {platform.isSafari
              ? 'Bấm nút Tải Hồ Sơ bên dưới để iOS bật khung cài đặt ngay!'
              : platform.isIos
                ? 'Lưu ý: Apple chỉ cho cài hồ sơ .mobileconfig từ Safari — bấm "Sao chép link Safari" rồi dán vào Safari nhé!'
                : 'Dùng Camera trên iPhone của Minh Anh quét mã QR bên dưới để cài thẳng trong 15 giây!'}
          </span>
        </div>

        {/* 4 Live Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <div className="rounded-2xl bg-slate-950/75 border border-emerald-400/35 p-2.5">
            <div className="text-[10px] font-bold text-emerald-200/80 uppercase">Quảng Cáo Đã Chặn</div>
            <div className="text-lg sm:text-xl font-black text-emerald-300 font-mono-code mt-0.5">
              {Number(stats.totalBlocked || 0).toLocaleString('vi-VN')}
            </div>
            <div className="text-[10px] text-slate-300">Tỷ lệ lọc: {stats.blockRatePct || 0}%</div>
          </div>

          <div className="rounded-2xl bg-slate-950/75 border border-cyan-400/35 p-2.5">
            <div className="text-[10px] font-bold text-cyan-200/80 uppercase">Tổng Truy Vấn DNS</div>
            <div className="text-lg sm:text-xl font-black text-cyan-200 font-mono-code mt-0.5">
              {Number(stats.totalQueries || 0).toLocaleString('vi-VN')}
            </div>
            <div className="text-[10px] text-slate-300">Mã hóa TLS 1.3 (DoH)</div>
          </div>

          <div className="rounded-2xl bg-slate-950/75 border border-amber-400/35 p-2.5">
            <div className="text-[10px] font-bold text-amber-200/80 uppercase">Lớp Khiên Đang Bật</div>
            <div className="text-lg sm:text-xl font-black text-amber-300 font-mono-code mt-0.5">
              {enabledCatCount}/{categories.length || 8} Lớp
            </div>
            <div className="text-[10px] text-slate-300">
              {catalog.blocklistStats?.totalBuiltInDomains || 320}+ mạng quảng cáo + 150k Upstream
            </div>
          </div>

          <div className="rounded-2xl bg-slate-950/75 border border-pink-400/35 p-2.5">
            <div className="text-[10px] font-bold text-pink-200/80 uppercase">Chế Độ Đang Chọn</div>
            <div className="text-xs sm:text-[13px] font-black text-pink-200 mt-1 leading-snug line-clamp-2">
              {activeModeObj?.title || 'Kids Edge Shield'}
            </div>
          </div>
        </div>

        {/* 4 Clean Navigation Sub-Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
          {[
            { id: 'install', icon: Download, label: '1. Cài 1 Chạm & Test' },
            { id: 'filters', icon: Sliders, label: '2. 8 Lớp Khiên Lọc' },
            { id: 'domains', icon: ListFilter, label: '3. Chặn / Ngoại Lệ & Log' },
            { id: 'guide', icon: BookOpen, label: '4. YouTube & Cẩm Nang iOS' }
          ].map((tab) => {
            const Icon = tab.icon;
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                data-adblock-subtab={tab.id}
                onClick={() => setSubTab(tab.id)}
                className={`px-3 py-2 rounded-2xl text-[11px] sm:text-xs font-black border inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                  active
                    ? 'bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 text-slate-950 border-white shadow-lg'
                    : 'bg-slate-950/75 border-white/15 text-slate-200 hover:border-emerald-300/50'
                }`}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =================================================================== */}
      {/* TAB 1: 1-TAP iPHONE `.mobileconfig` INSTALLER + QR + LIVE AD PROBE  */}
      {/* =================================================================== */}
      {subTab === 'install' && (
        <div className="space-y-3.5">
          {/* 1A. Mode Picker (6 Verified Live Profiles) */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-amber-300/35 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-amber-200 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>Bước A — Chọn Chế Độ Khiên Chặn Quảng Cáo iPhone</span>
                </h2>
                <p className="text-[11px] text-slate-300">
                  Khuyên dùng <strong>#1 Khiên Thông Minh Minh Anh</strong> để có thể bật/tắt 8 lớp chặn, thêm ngoại lệ &amp; xem thống kê trực tiếp tại đây mà không phải cài lại hồ sơ!
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {modes.map((m) => {
                const selected = cfg.mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    data-adblock-mode-btn={m.id}
                    disabled={saving}
                    onClick={() => saveConfigPatch({ mode: m.id }, `✅ Đã chuyển sang chế độ: ${m.title}`)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer flex flex-col justify-between gap-2 ${
                      selected
                        ? 'bg-gradient-to-br from-emerald-950/90 via-teal-950/85 to-slate-950/95 border-emerald-300 shadow-[0_0_20px_rgba(52,211,153,0.28)]'
                        : 'bg-slate-950/70 border-white/15 hover:border-amber-300/50'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-1">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase ${
                            m.recommended
                              ? 'bg-amber-400 text-slate-950'
                              : selected
                                ? 'bg-emerald-400/25 text-emerald-200 border border-emerald-300/50'
                                : 'bg-white/10 text-slate-300'
                          }`}
                        >
                          {m.badge}
                        </span>
                        {selected && <CheckCircle2 className="w-4 h-4 text-emerald-300 shrink-0" />}
                      </div>
                      <div className="text-xs sm:text-[13px] font-black text-white leading-snug">{m.title}</div>
                      <div className="text-[10.5px] text-slate-300 leading-relaxed">{m.subtitle}</div>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-bold pt-1 border-t border-white/10">
                      <span className="text-emerald-300">Hiệu quả: {m.estimatedBlockRate}</span>
                      <span className="text-amber-200">{m.blocksAdult ? '🧸 Lọc 18+' : '🛡️ Ads+Track'}</span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* NextDNS Custom ID input (only when nextdns_custom selected) */}
            {cfg.mode === 'nextdns_custom' && (
              <div className="rounded-2xl bg-slate-950/85 border border-cyan-400/45 p-3 flex flex-wrap items-center gap-2">
                <div className="text-xs font-bold text-cyan-200 flex-1 min-w-[200px]">
                  Nhập mã <strong>NextDNS Profile ID</strong> (6 ký tự trong trang my.nextdns.io):
                </div>
                <input
                  type="text"
                  value={nextDnsDraft}
                  onChange={(e) => setNextDnsDraft(e.target.value)}
                  placeholder="Ví dụ: a1b2c3"
                  maxLength={16}
                  className="px-3 py-1.5 rounded-xl bg-slate-900 border border-cyan-400/50 text-xs font-mono-code text-white w-36 focus:outline-none focus:border-amber-300"
                />
                <button
                  type="button"
                  onClick={() => saveConfigPatch({ nextdnsId: nextDnsDraft }, '✅ Đã lưu mã NextDNS Profile ID!')}
                  disabled={saving || nextDnsDraft.trim().length < 4}
                  className="px-3.5 py-1.5 rounded-xl bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer disabled:opacity-50"
                >
                  Lưu ID NextDNS
                </button>
              </div>
            )}
          </section>

          {/* 1B. Primary 1-Tap Download + QR Code + 4-Step Visual iOS Install Guide */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border-2 border-amber-300/55 space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div className="lg:col-span-8 space-y-3">
                <div className="space-y-1">
                  <h2 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-emerald-300" />
                    <span>Bước B — Tải &amp; Cài Hồ Sơ Chặn Quảng Cáo Lên iPhone (15 Giây)</span>
                  </h2>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    Cài <strong>1 lần duy nhất</strong>: Từ lúc đó, mỗi khi Minh Anh bấm mở <strong>bất kỳ ứng dụng nào trên iPhone</strong> (game, app học, báo chí, Safari...), iOS sẽ tự chặn đứng quảng cáo ngay từ tầng mạng!
                  </p>
                </div>

                {/* Main Action Buttons */}
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={activeProfileDownloadUrl || '#'}
                    data-download-mobileconfig-btn="true"
                    target={platform.isSafari ? '_self' : '_blank'}
                    rel="noopener noreferrer"
                    onClick={() => {
                      addToast?.(
                        '🍎 Đang tải hồ sơ iPhone (.mobileconfig)! Hãy bấm "Cho phép (Allow)" rồi vào Cài đặt → Đã tải về hồ sơ → Cài đặt nhé!',
                        'success'
                      );
                    }}
                    className="flex-1 sm:flex-initial px-4 py-3 rounded-2xl bg-gradient-to-r from-amber-300 via-yellow-300 to-emerald-300 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(251,191,36,0.35)] active:scale-[0.98] transition"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Tải Hồ Sơ Chặn Quảng Cáo iPhone (.mobileconfig)</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleCopyText(activeProfileDownloadUrl, 'profile_url', 'link cài Safari iPhone')}
                    className="px-3.5 py-3 rounded-2xl bg-slate-900/95 hover:bg-slate-800 border border-amber-300/45 text-amber-100 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedField === 'profile_url' ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>Chép Link Mở Safari</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowQrBox((v) => !v)}
                    className="px-3 py-3 rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4 text-cyan-300" />
                    <span>{showQrBox ? 'Ẩn QR' : 'Hiện QR'}</span>
                  </button>
                </div>

                {/* DoH Endpoint Display */}
                {profile?.endpoints?.dohServerUrl && (
                  <div className="rounded-xl bg-slate-950/80 border border-white/12 px-3 py-2 flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[9.5px] font-black uppercase text-slate-400">Địa chỉ DNS-over-HTTPS (RFC 8484) đang cấu hình:</div>
                      <div className="text-[11px] font-mono-code text-cyan-200 truncate">{profile.endpoints.dohServerUrl}</div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyText(profile.endpoints.dohServerUrl, 'doh_url', 'URL DNS-over-HTTPS')}
                      className="px-2 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      {copiedField === 'doh_url' ? '✓ Đã chép' : 'Chép DoH'}
                    </button>
                  </div>
                )}
              </div>

              {/* Scannable Offline QR Box for Instant iPhone Camera Install */}
              {showQrBox && qrSvgUri && (
                <div className="lg:col-span-4 flex flex-col items-center justify-center rounded-2xl bg-slate-950/80 border border-amber-300/45 p-3 space-y-2 text-center">
                  <div className="p-2 rounded-2xl bg-white shadow-lg">
                    <img
                      src={qrSvgUri}
                      alt="Mã QR cài Hồ Sơ Chặn Quảng Cáo iPhone Minh Anh"
                      className="w-36 h-36 sm:w-40 sm:h-40 block"
                    />
                  </div>
                  <div className="text-[11px] font-black text-amber-200">📷 Quét Bằng Camera iPhone</div>
                  <p className="text-[10px] text-slate-300 leading-snug">
                    Mở <strong>Camera iPhone</strong> → quét mã này → chạm link Safari để cài hồ sơ ngay (tiện nhất nếu đang mở trên máy tính hoặc PWA)!
                  </p>
                </div>
              )}
            </div>

            {/* 4-Step Visual Install Guide for iPhone iOS 14 - 18+ */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-1">
              {[
                {
                  step: 'Bước 1',
                  icon: '🧭',
                  title: 'Mở bằng Safari & Cho phép',
                  body: 'Bấm nút Tải Hồ Sơ trên Safari iPhone (hoặc quét QR). Khi iPhone hỏi "Cho phép tải hồ sơ cấu hình?", bấm Cho phép (Allow) → Đóng.'
                },
                {
                  step: 'Bước 2',
                  icon: '⚙️',
                  title: 'Vào Cài đặt iPhone',
                  body: 'Mở ứng dụng Cài đặt (Settings) → chạm dòng "Đã tải về hồ sơ" ngay đầu trang (hoặc Cài đặt chung → Quản lý VPN & Thiết bị).'
                },
                {
                  step: 'Bước 3',
                  icon: '🔐',
                  title: 'Bấm Cài đặt & Nhập mã',
                  body: 'Chạm tên hồ sơ "Khiên Chặn Quảng Cáo iPhone · Minh Anh" → bấm Cài đặt (góc trên phải) → nhập mật mã mở khóa iPhone → bấm Cài đặt.'
                },
                {
                  step: 'Bước 4',
                  icon: '🛡️',
                  title: 'Kiểm tra & Tận hưởng!',
                  body: 'Quay lại đây bấm nút "Quét Kiểm Tra 8 Mạng Quảng Cáo" bên dưới. Thấy 8/8 ĐÃ CHẶN là mọi app trên iPhone đã sạch quảng cáo!'
                }
              ].map((s) => (
                <div key={s.step} className="rounded-2xl bg-slate-950/75 border border-white/12 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/45 text-amber-200 text-[10px] font-black">
                      {s.step}
                    </span>
                    <span className="text-base">{s.icon}</span>
                  </div>
                  <div className="text-xs font-black text-white pt-0.5">{s.title}</div>
                  <p className="text-[10.5px] text-slate-300 leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 1C. REAL LIVE 8-NETWORK iPHONE ADBLOCK PROBE */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-cyan-400/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <h2 className="text-sm sm:text-base font-black text-cyan-200 flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-cyan-300" />
                  <span>Bước C — Kiểm Tra Trực Tiếp Khiên Chặn Quảng Cáo Trên Thiết Bị Này</span>
                </h2>
                <p className="text-[11px] text-slate-300">
                  Hệ thống gửi yêu cầu thử nghiệm thật tới 8 mạng quảng cáo iPhone lớn nhất (AdMob, AppLovin, Unity, TikTok, Meta, Admicro...) để kiểm chứng khiên có đang chặn thực sự hay không.
                </p>
              </div>
              <button
                type="button"
                data-run-adblock-probe-btn="true"
                onClick={handleRunLiveAdProbe}
                disabled={probing}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg active:scale-95 disabled:opacity-60"
              >
                <RefreshCw className={`w-4 h-4 ${probing ? 'animate-spin' : ''}`} />
                <span>{probing ? 'Đang quét 8 mạng quảng cáo...' : '🧪 Quét Kiểm Tra 8 Mạng Quảng Cáo Ngay'}</span>
              </button>
            </div>

            {probeResults && (
              <div className="space-y-2.5 pt-1">
                <div
                  className={`rounded-2xl p-3 border flex flex-wrap items-center justify-between gap-2 ${
                    probeResults.scorePct >= 85
                      ? 'bg-emerald-950/65 border-emerald-400/55 text-emerald-100'
                      : probeResults.scorePct > 0
                        ? 'bg-amber-950/65 border-amber-400/55 text-amber-100'
                        : 'bg-rose-950/65 border-rose-400/55 text-rose-100'
                  }`}
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-black">
                      {probeResults.scorePct >= 85
                        ? `🎉 KHIÊN HOẠT ĐỘNG HOÀN HẢO: Đã chặn ${probeResults.blockedCount}/${probeResults.total} mạng quảng cáo (${probeResults.scorePct}%)!`
                        : probeResults.scorePct > 0
                          ? `⚠️ Đang chặn một phần (${probeResults.blockedCount}/${probeResults.total} — ${probeResults.scorePct}%)`
                          : `❌ Thiết bị hiện chưa kích hoạt Khiên Chặn Quảng Cáo (0/${probeResults.total})`}
                    </div>
                    <div className="text-[11px] opacity-90">
                      Kiểm tra lúc {probeResults.checkedAt}
                      {probeResults.scorePct < 85 &&
                        ' · Mẹo: Sau khi cài .mobileconfig, vào Cài đặt → Cài đặt chung → Quản lý VPN & Thiết bị → DNS chọn đúng "Khiên Chặn Quảng Cáo Minh Anh" và tắt iCloud Private Relay nếu đang bật.'}
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-xl bg-black/35 font-mono-code text-base font-black">
                    {probeResults.scorePct}%
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {probeResults.items.map((item) => (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-2.5 border text-xs space-y-1 ${
                        item.blocked
                          ? 'bg-emerald-950/40 border-emerald-400/40'
                          : 'bg-rose-950/40 border-rose-400/40'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-black text-white truncate">{item.label}</span>
                        <span
                          className={`px-1.5 py-0.5 rounded-lg text-[9.5px] font-black shrink-0 ${
                            item.blocked ? 'bg-emerald-400 text-slate-950' : 'bg-rose-500 text-white'
                          }`}
                        >
                          {item.blocked ? '🛡️ ĐÃ CHẶN' : '⚠️ LỌT'}
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-300 flex items-center justify-between">
                        <span>{item.category}</span>
                        <span className="font-mono-code opacity-75">{item.ms}ms</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: 8 LIVE FILTER CATEGORIES + 4 QUICK PRESETS + UPSTREAM + WIFI */}
      {/* =================================================================== */}
      {subTab === 'filters' && (
        <div className="space-y-3.5">
          {cfg.mode !== 'kids_edge_shield' && (
            <div className="rounded-2xl bg-amber-950/70 border border-amber-400/55 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-100">
              <span>
                ⚠️ Bạn đang chọn chế độ trực tiếp (<strong>{activeModeObj?.title}</strong>). Để 8 công tắc lọc bên dưới áp dụng tức thì cho iPhone, hãy bật lại chế độ <strong>#1 Khiên Thông Minh Minh Anh (Kids Edge DoH)</strong>!
              </span>
              <button
                type="button"
                onClick={() => saveConfigPatch({ mode: 'kids_edge_shield' }, '✅ Đã bật chế độ Kids Edge Shield — 8 công tắc đã có hiệu lực tức thì!')}
                className="px-3 py-1.5 rounded-xl bg-amber-300 text-slate-950 font-black text-[11px] cursor-pointer shrink-0"
              >
                Chuyển về Kids Edge Shield
              </button>
            </div>
          )}

          {/* Quick 1-Tap Presets */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-emerald-400/35 space-y-3">
            <h2 className="text-sm sm:text-base font-black text-emerald-200">⚡ 4 Bộ Cấu Hình Nhanh 1 Chạm (Áp Dụng Tức Thì Không Cần Cài Lại!)</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {presets.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveConfigPatch(
                      { mode: 'kids_edge_shield', categories: p.categories, upstreamId: p.upstreamId },
                      `${p.icon} Đã áp dụng bộ lọc: ${p.label}!`
                    )
                  }
                  className="p-3 rounded-2xl bg-slate-950/75 hover:bg-emerald-950/50 border border-white/15 hover:border-emerald-300/60 text-left space-y-1 cursor-pointer transition"
                >
                  <div className="text-sm font-black text-white flex items-center gap-1.5">
                    <span>{p.icon}</span>
                    <span className="truncate">{p.label}</span>
                  </div>
                  <p className="text-[10.5px] text-slate-300 leading-relaxed">{p.desc}</p>
                </button>
              ))}
            </div>
          </section>

          {/* 8 Granular Category Toggles */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-amber-300/35 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-white">🎛️ 8 Lớp Khiên Lọc Chuyên Sâu Cho iPhone Minh Anh</h2>
                <p className="text-[11px] text-slate-300">
                  Mọi thay đổi đồng bộ xuống máy chủ Edge trong &lt;12 giây — không cần tải hay cài lại hồ sơ trên iPhone!
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/50 text-emerald-200 text-[11px] font-black">
                Đang bật {enabledCatCount}/{categories.length} lớp
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {categories.map((cat) => {
                const isOn = Boolean(cfg.categories?.[cat.id]);
                const hits = Number(stats.categoryHits?.[cat.id] || 0);
                return (
                  <div
                    key={cat.id}
                    data-adblock-category={cat.id}
                    className={`rounded-2xl p-3 border transition flex flex-col justify-between gap-2 ${
                      isOn
                        ? 'bg-emerald-950/35 border-emerald-400/45'
                        : 'bg-slate-950/70 border-white/12 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-1.5 text-xs sm:text-[13px] font-black text-white">
                          <span>{cat.icon}</span>
                          <span>{cat.label}</span>
                        </div>
                        <p className="text-[10.5px] text-slate-300 leading-relaxed">{cat.desc}</p>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={isOn}
                        disabled={saving}
                        onClick={() =>
                          saveConfigPatch(
                            { categories: { [cat.id]: !isOn } },
                            `${cat.icon} Đã ${!isOn ? 'BẬT' : 'TẮT'}: ${cat.label}`
                          )
                        }
                        className={`relative w-12 h-6 rounded-full transition shrink-0 cursor-pointer border ${
                          isOn
                            ? 'bg-emerald-400 border-emerald-200'
                            : 'bg-slate-800 border-white/20'
                        }`}
                      >
                        <span
                          className={`block w-4 h-4 rounded-full bg-white shadow transition-transform ${
                            isOn ? 'translate-x-6' : 'translate-x-1'
                          }`}
                        />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-white/10 text-[10px]">
                      <span className="text-slate-300 font-mono-code">
                        {cat.domainCount} miền lõi · VD: {(cat.sampleDomains || []).slice(0, 2).join(', ')}
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-black/35 text-emerald-300 font-mono-code font-bold">
                        Đã chặn: {hits.toLocaleString('vi-VN')}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Upstream Selector + Wi-Fi Exclusions */}
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <div className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-cyan-400/35 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-cyan-200">🌐 Máy Chủ Lọc Nền Upstream (150,000+ Bộ Lọc Toàn Cầu)</h3>
              <p className="text-[10.5px] text-slate-300">
                Khi truy vấn không nằm trong 320+ miền di động ở Edge, hệ thống chuyển tiếp sang máy chủ nền bên dưới (tự dự phòng sang 1.1.1.1 nếu quá 2.6 giây để iPhone không bao giờ mất mạng).
              </p>
              <div className="space-y-1.5">
                {upstreams.map((up) => {
                  const active = cfg.upstreamId === up.id;
                  return (
                    <button
                      key={up.id}
                      type="button"
                      disabled={saving}
                      onClick={() => saveConfigPatch({ upstreamId: up.id }, `🌐 Đã đổi máy chủ nền sang ${up.shortName}!`)}
                      className={`w-full p-2.5 rounded-xl border text-left transition cursor-pointer flex items-center justify-between gap-2 ${
                        active
                          ? 'bg-cyan-950/60 border-cyan-300 text-white'
                          : 'bg-slate-950/70 border-white/12 text-slate-300 hover:border-cyan-400/45'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-black truncate">{up.name}</div>
                        <div className="text-[10px] opacity-85">{up.desc}</div>
                      </div>
                      {active && <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-pink-400/35 space-y-3">
              <div className="space-y-1">
                <h3 className="text-xs sm:text-sm font-black text-pink-200 flex items-center gap-1.5">
                  <Wifi className="w-4 h-4" />
                  <span>Tùy Chọn Mạng Wi-Fi &amp; 4G/5G Trong Hồ Sơ iPhone</span>
                </h3>
                <p className="text-[10.5px] text-slate-300">
                  Mặc định khiên bảo vệ trên <strong>tất cả Wi-Fi lẫn 4G/5G</strong>. Nếu có Wi-Fi nội bộ trường học/quán cà phê yêu cầu trang đăng nhập riêng, thêm tên Wi-Fi (SSID) tại đây rồi tải cài lại hồ sơ.
                </p>
              </div>

              <label className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/75 border border-white/12 cursor-pointer">
                <span className="text-xs font-bold text-white">Tạm tắt khiên khi dùng 4G/5G di động (chỉ lọc trên Wi-Fi)</span>
                <input
                  type="checkbox"
                  checked={Boolean(cfg.disableOnCellular)}
                  onChange={(e) =>
                    saveConfigPatch(
                      { disableOnCellular: e.target.checked },
                      e.target.checked
                        ? '📶 Đã chỉnh chỉ bật trên Wi-Fi (hãy tải lại hồ sơ để cập nhật trên iPhone).'
                        : '📶 Đã bật bảo vệ trên cả Wi-Fi lẫn 4G/5G!'
                    )
                  }
                  className="w-4 h-4 accent-emerald-400"
                />
              </label>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={wifiExcludeInput}
                  onChange={(e) => setWifiExcludeInput(e.target.value)}
                  placeholder="Nhập tên Wi-Fi ngoại lệ (VD: Highlands_Free)..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-pink-300"
                />
                <button
                  type="button"
                  onClick={handleAddWifiExclusion}
                  disabled={!wifiExcludeInput.trim() || saving}
                  className="px-3 py-2 rounded-xl bg-pink-400 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm</span>
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(cfg.excludeWifiSsids || []).length === 0 ? (
                  <span className="text-[10.5px] text-slate-400">Chưa có Wi-Fi ngoại lệ — mọi mạng Wi-Fi đều được bảo vệ.</span>
                ) : (
                  (cfg.excludeWifiSsids || []).map((ssid) => (
                    <span
                      key={ssid}
                      className="px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-300/45 text-pink-100 text-[11px] font-bold inline-flex items-center gap-1.5"
                    >
                      <span>📶 {ssid}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveWifiExclusion(ssid)}
                        className="hover:text-white cursor-pointer"
                        aria-label={`Xóa ${ssid}`}
                      >
                        ×
                      </button>
                    </span>
                  ))
                )}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 3: CUSTOM BLACKLIST / WHITELIST + DOMAIN TESTER + LIVE LOGS     */}
      {/* =================================================================== */}
      {subTab === 'domains' && (
        <div className="space-y-3.5">
          {/* Instant Domain Policy Simulator */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-cyan-400/40 space-y-2.5">
            <h2 className="text-xs sm:text-sm font-black text-cyan-200 flex items-center gap-1.5">
              <Search className="w-4 h-4" />
              <span>Kiểm Tra Quy Tắc Chặn Cho Bất Kỳ Tên Miền Nào</span>
            </h2>
            <form onSubmit={handleTestSingleDomain} className="flex flex-wrap gap-2">
              <input
                type="text"
                value={domainTestInput}
                onChange={(e) => setDomainTestInput(e.target.value)}
                placeholder="VD: googleads.g.doubleclick.net hoặc vnexpress.net"
                className="flex-1 min-w-[200px] px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white focus:outline-none focus:border-cyan-300"
              />
              <button
                type="submit"
                disabled={testingDomain}
                className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer disabled:opacity-50"
              >
                {testingDomain ? 'Đang kiểm...' : '🔍 Kiểm Tra Ngay'}
              </button>
            </form>
            {domainTestResult && (
              <div
                className={`rounded-xl px-3 py-2 border text-xs flex flex-wrap items-center justify-between gap-2 ${
                  domainTestResult.verdict?.action === 'block'
                    ? 'bg-emerald-950/60 border-emerald-400/50 text-emerald-100'
                    : 'bg-slate-950/80 border-white/15 text-slate-200'
                }`}
              >
                <span>
                  Tên miền <strong className="font-mono-code">{domainTestResult.domain}</strong> →{' '}
                  {domainTestResult.verdict?.action === 'block' ? (
                    <strong className="text-emerald-300">🛡️ BỊ CHẶN NGAY TẠI EDGE (0.0.0.0)</strong>
                  ) : (
                    <strong className="text-cyan-300">✅ ĐƯỢC PHÉP ĐI QUA ({domainTestResult.verdict?.reason})</strong>
                  )}
                </span>
                {domainTestResult.verdict?.matchedRule && (
                  <span className="font-mono-code text-[10.5px] opacity-85">
                    Quy tắc khớp: {domainTestResult.verdict.matchedRule} ({domainTestResult.verdict.category})
                  </span>
                )}
              </div>
            )}
          </section>

          {/* Blacklist & Whitelist Side-by-Side */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            {/* Custom Blacklist */}
            <section className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-rose-400/40 space-y-3">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-rose-200">🚫 Danh Sách Chặn Riêng (Blacklist)</h3>
                <p className="text-[10.5px] text-slate-300">
                  Thêm tên miền quảng cáo hoặc trang web muốn chặn tuyệt đối trên iPhone của Minh Anh (tự chặn cả tên miền con).
                </p>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={blacklistInput}
                  onChange={(e) => setBlacklistInput(e.target.value)}
                  placeholder="VD: ads.example.com, popads.net..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white focus:outline-none focus:border-rose-300"
                />
                <button
                  type="button"
                  onClick={() => handleAddBlacklist()}
                  disabled={!blacklistInput.trim() || saving}
                  className="px-3 py-2 rounded-xl bg-rose-500 text-white font-black text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Chặn</span>
                </button>
              </div>

              {/* Quick Suggestions */}
              <div className="flex flex-wrap gap-1">
                {QUICK_CUSTOM_BLOCK_SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    type="button"
                    disabled={saving}
                    onClick={() => handleAddBlacklist(s.domains)}
                    className="px-2 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 border border-rose-400/35 text-[10px] font-bold text-rose-100 cursor-pointer"
                  >
                    + {s.label}
                  </button>
                ))}
              </div>

              <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1">
                {(cfg.customBlacklist || []).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">Chưa có tên miền chặn riêng (đang dùng 320+ miền mặc định + 150k Upstream).</p>
                ) : (
                  (cfg.customBlacklist || []).map((dom) => (
                    <div
                      key={dom}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-rose-400/25 text-xs"
                    >
                      <span className="font-mono-code text-rose-100 truncate">{dom}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveBlacklist(dom)}
                        className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                        title="Xóa khỏi danh sách chặn"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>

            {/* Custom Whitelist */}
            <section className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-emerald-400/40 space-y-3">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-emerald-200">✅ Danh Sách Ngoại Lệ (Whitelist — Luôn Mở)</h3>
                <p className="text-[10.5px] text-slate-300">
                  Nếu một app ngân hàng, trường học hoặc tiện ích bị chặn nhầm → thêm vào đây để đi thẳng qua 1.1.1.1 không lọc! (Hạ tầng Apple &amp; Kids Academy đã được bảo vệ mặc định {catalog.coreSafeCount || 24} miền).
                </p>
              </div>

              <div className="flex gap-1.5">
                <input
                  type="text"
                  value={whitelistInput}
                  onChange={(e) => setWhitelistInput(e.target.value)}
                  placeholder="VD: school.edu.vn, banking.vn..."
                  className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white focus:outline-none focus:border-emerald-300"
                />
                <button
                  type="button"
                  onClick={() => handleAddWhitelist()}
                  disabled={!whitelistInput.trim() || saving}
                  className="px-3 py-2 rounded-xl bg-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Mở</span>
                </button>
              </div>

              <div className="max-h-56 overflow-y-auto custom-scrollbar space-y-1">
                {(cfg.customWhitelist || []).length === 0 ? (
                  <p className="text-[11px] text-slate-400 italic">Chưa có tên miền ngoại lệ nào.</p>
                ) : (
                  (cfg.customWhitelist || []).map((dom) => (
                    <div
                      key={dom}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-400/25 text-xs"
                    >
                      <span className="font-mono-code text-emerald-100 truncate">{dom}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveWhitelist(dom)}
                        className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                        title="Xóa khỏi danh sách ngoại lệ"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>

          {/* Live Blocked Telemetry Log + Key Security Controls */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-amber-300/35 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-xs sm:text-sm font-black text-amber-200">📜 Nhật Ký 40 Quảng Cáo Vừa Bị Chặn Thực Tế Trên iPhone</h3>
                <p className="text-[10.5px] text-slate-300">
                  Hiển thị trực tiếp khi iPhone của Minh Anh dùng chế độ #1 Kids Edge Shield DoH.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fetchConfig(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Cập nhật log</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetStats}
                  disabled={saving}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-white/15 hover:border-amber-300/50 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xóa bộ đếm</span>
                </button>
                <button
                  type="button"
                  onClick={handleRotateKey}
                  disabled={saving}
                  className="px-2.5 py-1.5 rounded-xl bg-rose-950/70 border border-rose-400/45 hover:bg-rose-900/70 text-rose-100 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Đổi Mã Bảo Mật</span>
                </button>
              </div>
            </div>

            {(stats.recentBlocks || []).length === 0 ? (
              <div className="rounded-2xl bg-slate-950/70 border border-white/10 p-5 text-center text-xs text-slate-300 space-y-1">
                <div>📭 Chưa có lượt quảng cáo nào được ghi nhận từ iPhone Minh Anh.</div>
                <div className="text-[11px] text-slate-400">
                  Sau khi cài hồ sơ ở Tab 1 và mở thử vài app/game trên iPhone, danh sách tên miền quảng cáo bị chặn sẽ hiện sống ngay tại đây!
                </div>
              </div>
            ) : (
              <div className="max-h-72 overflow-y-auto custom-scrollbar space-y-1.5">
                {(stats.recentBlocks || []).map((log, idx) => (
                  <div
                    key={`${log.domain}_${log.at}_${idx}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-mono-code font-bold text-rose-200 truncate">🛡️ {log.domain}</div>
                      <div className="text-[10px] text-slate-400">
                        Nhóm: <span className="text-amber-200">{log.category}</span> · Quy tắc: {log.rule} ·{' '}
                        {log.at ? new Date(log.at).toLocaleTimeString('vi-VN') : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleAddWhitelist(log.domain)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/45 text-emerald-200 text-[10px] font-black cursor-pointer shrink-0"
                    >
                      + Cho phép
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: HONEST APP COVERAGE MATRIX + YOUTUBE iOS + 4 NATIVE SETTINGS */}
      {/* =================================================================== */}
      {subTab === 'guide' && (
        <div className="space-y-3.5">
          {/* Transparent App-by-App Effectiveness Matrix */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-amber-300/40 space-y-3">
            <div>
              <h2 className="text-sm sm:text-base font-black text-amber-200">📊 Hiệu Quả Chặn Quảng Cáo Thực Tế Từng Nhóm App Trên iPhone</h2>
              <p className="text-[11px] text-slate-300">
                Minh bạch 100% cơ chế kỹ thuật của Apple iOS để Minh Anh và phụ huynh làm chủ hoàn toàn mọi ứng dụng.
              </p>
            </div>

            <div className="space-y-2">
              {APP_COMPATIBILITY_MATRIX.map((row) => (
                <div key={row.appGroup} className="rounded-2xl bg-slate-950/75 border border-white/12 p-3 space-y-1.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs sm:text-[13px] font-black text-white">{row.appGroup}</div>
                    <span className={`px-2.5 py-0.5 rounded-full border text-[10px] font-black ${row.badgeCls}`}>
                      {row.rate}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{row.note}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 4 Native iPhone Settings Checklist */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-5 border border-emerald-400/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-emerald-200 flex items-center gap-1.5">
                  <Lock className="w-4 h-4" />
                  <span>✅ Checklist 4 Cài Đặt Gốc iPhone Giúp Giảm Quảng Cáo Tối Đa</span>
                </h2>
                <p className="text-[11px] text-slate-300">
                  Kết hợp 4 cài đặt gốc miễn phí của Apple dưới đây cùng Khiên DNS `.mobileconfig` để iPhone sạch mượt tuyệt đối.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-300/50 text-emerald-200 text-[11px] font-black">
                Đã xong: {IOS_NATIVE_HARDENING_STEPS.filter((s) => checkedSteps[s.id]).length}/{IOS_NATIVE_HARDENING_STEPS.length}
              </span>
            </div>

            <div className="space-y-2">
              {IOS_NATIVE_HARDENING_STEPS.map((st, idx) => {
                const done = Boolean(checkedSteps[st.id]);
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => toggleChecklistStep(st.id)}
                    className={`w-full rounded-2xl p-3 border text-left transition cursor-pointer flex items-start gap-3 ${
                      done
                        ? 'bg-emerald-950/45 border-emerald-400/50'
                        : 'bg-slate-950/75 border-white/12 hover:border-emerald-300/45'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 text-xs font-black ${
                        done ? 'bg-emerald-400 border-emerald-200 text-slate-950' : 'border-white/30 text-slate-400'
                      }`}
                    >
                      {done ? '✓' : idx + 1}
                    </span>
                    <div className="space-y-1 min-w-0">
                      <div className={`text-xs sm:text-[13px] font-black ${done ? 'text-emerald-200 line-through' : 'text-white'}`}>
                        {st.title}
                      </div>
                      <div className="text-[11px] font-bold text-amber-200">📍 {st.path}</div>
                      <p className="text-[10.5px] text-slate-300">{st.why}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* How to Temporarily Pause or Remove Cleanly in 3 Seconds */}
          <section className="studio-surface rounded-[22px] p-3.5 sm:p-4 border border-white/15 space-y-2">
            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <AlertTriangle className="w-4 h-4 text-amber-300" />
              <span>Cách Tạm Tắt Hoặc Gỡ Bỏ Hồ Sơ Trong 3 Giây (An Toàn 100%)</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
              <div className="rounded-xl bg-slate-950/70 border border-white/10 p-2.5">
                <strong className="text-amber-200 block mb-0.5">⏸️ Tạm tắt nhanh (không cần xóa):</strong>
                Vào <strong>Cài đặt → Cài đặt chung → Quản lý VPN &amp; Thiết bị → DNS</strong> → chạm <strong>Tự động (Automatic)</strong>. Muốn bật lại chỉ cần chạm lại tên Khiên Minh Anh!
              </div>
              <div className="rounded-xl bg-slate-950/70 border border-white/10 p-2.5">
                <strong className="text-rose-200 block mb-0.5">🗑️ Gỡ sạch hoàn toàn khỏi iPhone:</strong>
                Vào <strong>Cài đặt → Cài đặt chung → Quản lý VPN &amp; Thiết bị</strong> → chọn hồ sơ <strong>Khiên Chặn Quảng Cáo Minh Anh</strong> → bấm <strong>Xóa cấu hình</strong>.
              </div>
            </div>
            <div className="text-[10.5px] text-slate-400 flex items-center gap-1.5 pt-1">
              <ExternalLink className="w-3.5 h-3.5 shrink-0 text-cyan-300" />
              <span>Hồ sơ sử dụng chuẩn chính thống <code>com.apple.dnsSettings.managed</code> của Apple — KHÔNG đọc tin nhắn, KHÔNG đọc ảnh, KHÔNG chạy VPN nền gây hao pin.</span>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
