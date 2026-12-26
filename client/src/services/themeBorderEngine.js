/**
 * themeBorderEngine.js — Zero-Lag GPU-Composited Animated Theme Border Controller (V33.0)
 *
 * Manages Admin-controlled & theme-adaptive animated borders across the entire system:
 *  - Modes:
 *      'aurora_flow'   (Default: Silky 360° theme-colored conic aura sweep + top ribbon glint)
 *      'royal_shimmer' (Regal dual-tone gold/theme luminous wave with calm orbital speed)
 *      'neon_prism'    (High-contrast tri-color prismatic jewel rim for vibrant studio look)
 *      'hover_only'    (Zero idle animation — ignites animated border strictly on hover/focus)
 *      'static_eco'    (Crisp static multi-stop theme rim — 0% GPU animation cost)
 *  - Speeds: 'calm' (12s) | 'balanced' (8.5s) | 'vivid' (5.5s)
 *  - Thickness: 'thin' (1.5px) | 'medium' (2px) | 'bold' (2.5px)
 *
 * Strictly GPU-composited (`@property --tb-angle`, `opacity`, `transform`) — ZERO backdrop-filter,
 * ZERO box-shadow keyframes, ZERO JS animation loops.
 */

export const DEFAULT_BORDER_ANIM_CONFIG = Object.freeze({
  mode: 'aurora_flow',
  speed: 'balanced',
  thickness: 'medium',
  mascotStyle: 'realistic_3d' // 'realistic_3d' | 'crystal_halo'
});

export const BORDER_ANIM_MODES = [
  {
    id: 'aurora_flow',
    label: 'Cực Quang Mượt Mà (Mặc định)',
    shortLabel: 'Aurora Flow',
    icon: '🌈',
    badge: '60 FPS GPU',
    desc: 'Vòng ánh sáng đa sắc hòa quyện 3 màu chủ đề xoay êm dịu quanh viền khung.'
  },
  {
    id: 'royal_shimmer',
    label: 'Ánh Kim Cung Đình',
    shortLabel: 'Royal Shimmer',
    icon: '👑',
    badge: 'Sang Trọng',
    desc: 'Tia sáng vàng kim & ngọc bích lướt nhẹ nhàng quanh các khung chính.'
  },
  {
    id: 'neon_prism',
    label: 'Lăng Kính Pha Lê Rực Rỡ',
    shortLabel: 'Neon Prism',
    icon: '💎',
    badge: 'Rực Rỡ 3D',
    desc: 'Viền lăng kính sắc nét độ tương phản cao theo bảng màu chủ đề đang phát.'
  },
  {
    id: 'hover_only',
    label: 'Siêu Tiết Kiệm (Động Khi Rơ Chuột)',
    shortLabel: 'Hover Only',
    icon: '⚡',
    badge: '0% Idle GPU',
    desc: 'Đứng yên khi nghỉ, chỉ chạy viền động khi rơ chuột hoặc chạm thẻ.'
  },
  {
    id: 'static_eco',
    label: 'Viền Tĩnh Tiết Kiệm Pin',
    shortLabel: 'Static Eco',
    icon: '🍃',
    badge: 'Eco Max',
    desc: 'Hiển thị viền màu chủ đề tĩnh sắc nét, tắt hoàn toàn chuyển động.'
  }
];

export const BORDER_ANIM_SPEEDS = [
  { id: 'calm', label: 'Êm dịu (9s)', duration: '9s' },
  { id: 'balanced', label: 'Mượt chuẩn (5.5s)', duration: '5.5s' },
  { id: 'vivid', label: 'Sống động (3.4s)', duration: '3.4s' }
];

export const BORDER_ANIM_THICKNESSES = [
  { id: 'thin', label: 'Mảnh tinh tế (2px)', width: '2px' },
  { id: 'medium', label: 'Chuẩn nổi bật (3px)', width: '3px' },
  { id: 'bold', label: 'Siêu rõ 3D (4px)', width: '4px' }
];

export const VALID_BORDER_MODES = new Set(BORDER_ANIM_MODES.map((m) => m.id));
export const VALID_BORDER_SPEEDS = new Set(BORDER_ANIM_SPEEDS.map((s) => s.id));
export const VALID_BORDER_THICKNESSES = new Set(BORDER_ANIM_THICKNESSES.map((t) => t.id));
export const VALID_MASCOT_STYLES = new Set(['realistic_3d', 'crystal_halo']);

export const BORDER_ANIM_PREVIEW_EVENT = 'kids-border-anim-preview';

export function sanitizeBorderAnimConfig(raw) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    mode: VALID_BORDER_MODES.has(src.mode) ? src.mode : DEFAULT_BORDER_ANIM_CONFIG.mode,
    speed: VALID_BORDER_SPEEDS.has(src.speed) ? src.speed : DEFAULT_BORDER_ANIM_CONFIG.speed,
    thickness: VALID_BORDER_THICKNESSES.has(src.thickness) ? src.thickness : DEFAULT_BORDER_ANIM_CONFIG.thickness,
    mascotStyle: VALID_MASCOT_STYLES.has(src.mascotStyle) ? src.mascotStyle : DEFAULT_BORDER_ANIM_CONFIG.mascotStyle
  };
}

function setAttrIfDifferent(el, attr, val) {
  if (el.getAttribute(attr) !== val) {
    el.setAttribute(attr, val);
  }
}

export function applyBorderAnimConfigToDocument(configInput, isPreview = false) {
  const cfg = sanitizeBorderAnimConfig(configInput);
  if (typeof document !== 'undefined' && document.documentElement) {
    const root = document.documentElement;
    setAttrIfDifferent(root, 'data-border-anim', cfg.mode);
    setAttrIfDifferent(root, 'data-border-anim-active', cfg.mode === 'static_eco' ? 'false' : 'true');
    setAttrIfDifferent(root, 'data-border-speed', cfg.speed);
    setAttrIfDifferent(root, 'data-border-width', cfg.thickness);
    setAttrIfDifferent(root, 'data-mascot-style', cfg.mascotStyle);

    const speedMeta = BORDER_ANIM_SPEEDS.find((s) => s.id === cfg.speed) || BORDER_ANIM_SPEEDS[1];
    const widthMeta = BORDER_ANIM_THICKNESSES.find((t) => t.id === cfg.thickness) || BORDER_ANIM_THICKNESSES[1];
    root.style.setProperty('--tb-duration', speedMeta.duration);
    root.style.setProperty('--tb-width', widthMeta.width);
  }

  if (typeof window !== 'undefined' && isPreview) {
    try {
      window.dispatchEvent(new CustomEvent(BORDER_ANIM_PREVIEW_EVENT, { detail: { config: cfg } }));
    } catch {}
  }
  return cfg;
}

const VIEWPORT_BORDER_FRAME_SELECTOR = [
  '.cv-auto',
  '.uni-ornate-frame',
  '.studio-surface',
  '.arena-panel',
  '.arena-panel-accent',
  '.arena-hero-flagship',
  '.kawaii-hero-card',
  '.campaign-studio-surface',
  '[data-fold-section]',
  '[data-quiz-runner="true"]',
  '[data-hsk-question-card="true"]',
  '[data-lesson-modal-card="true"]',
  'main section[class*="rounded-3xl"]',
  'main section[class*="rounded-[2"]',
  '.tb-animated-frame',
  '.theme-mascot-3d-medallion.has-live-ring'
].join(', ');

let borderGovernorInstalled = false;

/**
 * Viewport-Aware Animated Border Governor (Zero-Loss 60 FPS):
 * Pauses off-screen animated border frames via `[data-tb-offscreen="true"]` using
 * a single shared IntersectionObserver (rootMargin: 100px). Every visible frame keeps
 * 100% of its live 360° Houdini border animation while off-screen frames cost 0% CPU/GPU!
 */
export function installThemeBorderViewportGovernor() {
  if (
    typeof window === 'undefined' ||
    typeof document === 'undefined' ||
    typeof IntersectionObserver !== 'function'
  ) {
    return () => {};
  }
  if (borderGovernorInstalled) return () => {};
  borderGovernorInstalled = true;

  const observed = new WeakSet();
  let scanRafId = 0;

  const io = new IntersectionObserver(
    (entries) => {
      for (let i = 0; i < entries.length; i += 1) {
        const entry = entries[i];
        const el = entry.target;
        if (entry.isIntersecting) {
          if (el.hasAttribute('data-tb-offscreen')) {
            el.removeAttribute('data-tb-offscreen');
          }
        } else if (el.getAttribute('data-tb-offscreen') !== 'true') {
          el.setAttribute('data-tb-offscreen', 'true');
        }
      }
    },
    { root: null, rootMargin: '100px 0px', threshold: 0 }
  );

  const registerElement = (el) => {
    if (!el || el.nodeType !== 1 || observed.has(el)) return;
    observed.add(el);
    io.observe(el);
  };

  const scanRoot = (root = document) => {
    try {
      if (root !== document && root.nodeType === 1 && root.matches?.(VIEWPORT_BORDER_FRAME_SELECTOR)) {
        registerElement(root);
      }
      const list = root.querySelectorAll?.(VIEWPORT_BORDER_FRAME_SELECTOR);
      if (list) {
        for (let i = 0; i < list.length; i += 1) {
          registerElement(list[i]);
        }
      }
    } catch {}
  };

  const pendingRoots = new Set();
  const flushScan = () => {
    scanRafId = 0;
    if (pendingRoots.size === 0) return;
    const batch = Array.from(pendingRoots);
    pendingRoots.clear();
    for (let i = 0; i < batch.length; i += 1) {
      if (batch[i]?.isConnected) scanRoot(batch[i]);
    }
  };

  const scheduleScan = (node) => {
    pendingRoots.add(node);
    if (!scanRafId) {
      scanRafId = window.requestAnimationFrame(flushScan);
    }
  };

  scanRoot(document);

  let mo = null;
  if (typeof MutationObserver === 'function' && document.body) {
    mo = new MutationObserver((mutations) => {
      for (let i = 0; i < mutations.length; i += 1) {
        const added = mutations[i].addedNodes;
        if (!added || added.length === 0) continue;
        for (let j = 0; j < added.length; j += 1) {
          const n = added[j];
          if (n && n.nodeType === 1) {
            // Skip transient cursor FX overlay particles
            if (n.classList?.contains('cute-cursor-fx-particle') || n.classList?.contains('cute-cursor-fx-ring') || n.classList?.contains('cute-cursor-fx-comet')) {
              continue;
            }
            scheduleScan(n);
          }
        }
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });
  }

  return () => {
    borderGovernorInstalled = false;
    if (scanRafId) {
      window.cancelAnimationFrame(scanRafId);
      scanRafId = 0;
    }
    pendingRoots.clear();
    try { mo?.disconnect(); } catch {}
    try { io.disconnect(); } catch {}
  };
}
