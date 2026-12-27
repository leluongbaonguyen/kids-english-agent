/**
 * cloudGlassStudioService.js — System-Wide Translucent Silk-Frost Glass,
 * Auspicious Cloud-Vein Filigree & Theme-Adaptive Border Controller (V106.0)
 *
 * Zero-blur, 60 FPS GPU-safe across ALL devices (Desktop, Tablet, Mobile & Old Devices):
 *  - glassLevel:      'crystal_clear' (56% airy glass) | 'silk_mist' (72% silk frost) | 'velvet_pro' (86% focus)
 *  - cloudVeinLevel:  'vivid' (crisp luminous auspicious clouds) | 'gentle' (soft silk) | 'off'
 *  - themeBorderSync: 'alive' (motif-tinted 4-sided frame + corner clouds) | 'aurora' (live 360° GPU orbit) | 'crisp' (static clean rim)
 */

export const CLOUD_GLASS_USER_KEY = 'kids_cloud_glass_studio_v106';
export const CLOUD_GLASS_EVENT = 'kids-cloud-glass-studio-updated';

export const DEFAULT_CLOUD_GLASS_CONFIG = Object.freeze({
  glassLevel: 'crystal_clear',
  cloudVeinLevel: 'vivid',
  themeBorderSync: 'alive'
});

export const GLASS_LEVEL_OPTIONS = [
  {
    id: 'crystal_clear',
    label: 'Pha Lê Trong',
    fullLabel: 'Pha Lê Trong Suốt (56%)',
    icon: '🫧',
    desc: 'Lớp lụa pha lê trong suốt nhìn xuyên mượt nền linh vật & ánh sao phía sau.',
    shellAlpha: '0.62',
    panelAlpha: '0.56',
    cardAlpha: '0.50',
    modalAlpha: '0.78',
    dayShellAlpha: '0.72',
    dayPanelAlpha: '0.64',
    dayCardAlpha: '0.58'
  },
  {
    id: 'silk_mist',
    label: 'Lụa Mây Chuẩn',
    fullLabel: 'Lụa Mây Mờ Sương (72%)',
    icon: '☁️',
    desc: 'Độ trong cân bằng hoàn hảo giữa vẻ đẹp lụa mây và độ rõ chữ cao.',
    shellAlpha: '0.78',
    panelAlpha: '0.72',
    cardAlpha: '0.66',
    modalAlpha: '0.86',
    dayShellAlpha: '0.84',
    dayPanelAlpha: '0.78',
    dayCardAlpha: '0.72'
  },
  {
    id: 'velvet_pro',
    label: 'Nhung Đọc Rõ',
    fullLabel: 'Nhung Học Thuật (86%)',
    icon: '🛡️',
    desc: 'Tăng độ đậm nền tập trung tối đa khi luyện đề thi dài.',
    shellAlpha: '0.90',
    panelAlpha: '0.86',
    cardAlpha: '0.82',
    modalAlpha: '0.93',
    dayShellAlpha: '0.93',
    dayPanelAlpha: '0.90',
    dayCardAlpha: '0.86'
  }
];

export const CLOUD_VEIN_OPTIONS = [
  {
    id: 'vivid',
    label: 'Vân Mây Rực',
    fullLabel: 'Vân Mây Tường Vân Nổi Bật',
    icon: '🌤️',
    desc: 'Họa tiết vân mây tường vân ánh kim – hồng phấn – ngọc lam sắc nét khắp mọi khung & góc thẻ.'
  },
  {
    id: 'gentle',
    label: 'Vân Mây Dịu',
    fullLabel: 'Vân Mây Lụa Dịu Nhẹ',
    icon: '🌫️',
    desc: 'Nét vân mây thanh mảnh nhẹ nhàng, giữ không gian thoáng đãng.'
  },
  {
    id: 'off',
    label: 'Tắt Vân Mây',
    fullLabel: 'Kính Trơn Tối Giản',
    icon: '◻️',
    desc: 'Chỉ giữ lớp kính pha lê trong suốt và viền chủ đề.'
  }
];

export const THEME_BORDER_SYNC_OPTIONS = [
  {
    id: 'alive',
    label: 'Viền Chủ Đề',
    fullLabel: 'Viền Chủ Đề + Hoa Văn Góc',
    icon: '🎨',
    desc: 'Viền 4 cạnh, dải lụa đỉnh và mây góc tự đổi màu theo 20 Chủ Đề Linh Vật đang chọn.'
  },
  {
    id: 'aurora',
    label: 'Cực Quang 360°',
    fullLabel: 'Viền Cực Quang Xoay 360°',
    icon: '🌈',
    desc: 'Chạy vòng sáng cực quang 3 màu chủ đề trên các khung đang hiển thị (tự dừng khi khuất màn hình).'
  },
  {
    id: 'crisp',
    label: 'Tĩnh Sắc Nét',
    fullLabel: 'Viền Tĩnh Tiết Kiệm Pin',
    icon: '🍃',
    desc: 'Viền 4 cạnh màu chủ đề tĩnh sắc nét, 0% chuyển động.'
  }
];

const VALID_GLASS = new Set(GLASS_LEVEL_OPTIONS.map((o) => o.id));
const VALID_VEIN = new Set(CLOUD_VEIN_OPTIONS.map((o) => o.id));
const VALID_BORDER = new Set(THEME_BORDER_SYNC_OPTIONS.map((o) => o.id));

let cachedConfig = null;

export function sanitizeCloudGlassConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    glassLevel: VALID_GLASS.has(src.glassLevel) ? src.glassLevel : DEFAULT_CLOUD_GLASS_CONFIG.glassLevel,
    cloudVeinLevel: VALID_VEIN.has(src.cloudVeinLevel) ? src.cloudVeinLevel : DEFAULT_CLOUD_GLASS_CONFIG.cloudVeinLevel,
    themeBorderSync: VALID_BORDER.has(src.themeBorderSync) ? src.themeBorderSync : DEFAULT_CLOUD_GLASS_CONFIG.themeBorderSync
  };
}

export function getSavedCloudGlassConfig(systemFallback = null) {
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(CLOUD_GLASS_USER_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        cachedConfig = sanitizeCloudGlassConfig(parsed);
        return cachedConfig;
      }
    } catch {}
  }
  if (systemFallback && typeof systemFallback === 'object') {
    cachedConfig = sanitizeCloudGlassConfig(systemFallback);
    return cachedConfig;
  }
  return cachedConfig || { ...DEFAULT_CLOUD_GLASS_CONFIG };
}

export function applyCloudGlassConfigToDocument(configInput, { persistUser = false, emit = true } = {}) {
  const cfg = sanitizeCloudGlassConfig(configInput);
  cachedConfig = cfg;

  if (persistUser && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLOUD_GLASS_USER_KEY, JSON.stringify(cfg));
    } catch {}
  }

  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    const glassMeta = GLASS_LEVEL_OPTIONS.find((g) => g.id === cfg.glassLevel) || GLASS_LEVEL_OPTIONS[0];
    root.setAttribute('data-glass-level', cfg.glassLevel);
    root.setAttribute('data-cloud-vein', cfg.cloudVeinLevel);
    root.setAttribute('data-theme-border-sync', cfg.themeBorderSync);
    root.style.setProperty('--cf-shell-alpha', glassMeta.shellAlpha);
    root.style.setProperty('--cf-panel-alpha', glassMeta.panelAlpha);
    root.style.setProperty('--cf-card-alpha', glassMeta.cardAlpha);
    root.style.setProperty('--cf-modal-alpha', glassMeta.modalAlpha);
    root.style.setProperty('--cf-day-shell-alpha', glassMeta.dayShellAlpha);
    root.style.setProperty('--cf-day-panel-alpha', glassMeta.dayPanelAlpha);
    root.style.setProperty('--cf-day-card-alpha', glassMeta.dayCardAlpha);
  }

  if (emit && typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(CLOUD_GLASS_EVENT, { detail: cfg }));
    } catch {}
  }
  return cfg;
}

export function syncSystemDefaultCloudGlass(systemConfigObj) {
  if (!systemConfigObj || typeof systemConfigObj !== 'object') return getSavedCloudGlassConfig();
  let hasUserOverride = false;
  if (typeof window !== 'undefined') {
    try {
      hasUserOverride = Boolean(window.localStorage.getItem(CLOUD_GLASS_USER_KEY));
    } catch {}
  }
  if (hasUserOverride) {
    return applyCloudGlassConfigToDocument(getSavedCloudGlassConfig(), { persistUser: false, emit: false });
  }
  return applyCloudGlassConfigToDocument(systemConfigObj, { persistUser: false, emit: true });
}

export function subscribeCloudGlassConfig(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = (ev) => callback(ev?.detail || getSavedCloudGlassConfig());
  window.addEventListener(CLOUD_GLASS_EVENT, handler);
  return () => window.removeEventListener(CLOUD_GLASS_EVENT, handler);
}
