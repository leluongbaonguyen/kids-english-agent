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
  cloudVeinLevel: 'gentle',
  themeBorderSync: 'alive'
});

export const GLASS_LEVEL_OPTIONS = [
  {
    id: 'crystal_clear',
    label: 'Pha Lê Trong',
    fullLabel: 'Pha Lê Trong Suốt Xuyên Nền Mờ (20%)',
    icon: '🫧',
    desc: 'Toàn bộ khung, thẻ & menu trong suốt pha lê nhìn xuyên rõ nền mờ ánh sáng phía sau.',
    shellAlpha: '0.26',
    panelAlpha: '0.20',
    cardAlpha: '0.18',
    modalAlpha: '0.52',
    dayShellAlpha: '0.36',
    dayPanelAlpha: '0.28',
    dayCardAlpha: '0.24'
  },
  {
    id: 'silk_mist',
    label: 'Lụa Mây Mờ',
    fullLabel: 'Lụa Mây Sương Mờ Cân Bằng (38%)',
    icon: '☁️',
    desc: 'Độ trong suốt sương mờ hài hòa giữa ánh nền phía sau và độ tương phản chữ cao.',
    shellAlpha: '0.44',
    panelAlpha: '0.38',
    cardAlpha: '0.34',
    modalAlpha: '0.66',
    dayShellAlpha: '0.56',
    dayPanelAlpha: '0.48',
    dayCardAlpha: '0.42'
  },
  {
    id: 'velvet_pro',
    label: 'Kính Đậm Rõ',
    fullLabel: 'Kính Nhung Tập Trung (62%)',
    icon: '🛡️',
    desc: 'Tăng nhẹ độ đậm nền kính khi luyện đề thi dài nhưng vẫn thấy ánh nền mờ.',
    shellAlpha: '0.68',
    panelAlpha: '0.62',
    cardAlpha: '0.56',
    modalAlpha: '0.82',
    dayShellAlpha: '0.78',
    dayPanelAlpha: '0.72',
    dayCardAlpha: '0.66'
  }
];

export const CLOUD_VEIN_OPTIONS = [
  {
    id: 'gentle',
    label: 'Mây Nhẹ Ít',
    fullLabel: 'Vân Mây Nhẹ Tối Giản (Mặc định)',
    icon: '🌫️',
    desc: 'Chỉ 1 nét vân mây thanh mảnh rất nhẹ ở góc khung chính — thoáng mắt, không rối.'
  },
  {
    id: 'vivid',
    label: 'Mây Rõ Hơn',
    fullLabel: 'Vân Mây Góc Rõ Nét',
    icon: '🌤️',
    desc: 'Tăng nhẹ độ rõ nét vân mây ở góc khung chính (vẫn giữ sạch thẻ con).'
  },
  {
    id: 'off',
    label: 'Tắt Vân Mây',
    fullLabel: 'Kính Pha Lê Trơn 100%',
    icon: '◻️',
    desc: 'Ẩn hoàn toàn vân mây, chỉ giữ lớp kính pha lê trong suốt và viền chủ đề.'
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
