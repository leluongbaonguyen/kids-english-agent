/**
 * updateWaitCatalog.js — Admin-managed update wait presets & countdown formatters (v95)
 * Shared across liveSystemConfig, appUpdateService, lazyWithRetry, LoadingSkeleton,
 * UpdateCountdownPill & AdminDashboardView.
 */

export const UPDATE_WAIT_PRESETS = [
  {
    id: '10s',
    ms: 10000,
    shortLabel: '10 giây',
    label: '10 giây (Nhanh & êm)',
    emoji: '🌸',
    recommendedMode: 'countdown_modal',
    desc: 'Nghỉ nhẹ 10s để lưu dữ liệu & nạp giao diện mới mượt mà.'
  },
  {
    id: '1m',
    ms: 60000,
    shortLabel: '1 phút',
    label: '1 phút',
    emoji: '⏳',
    recommendedMode: 'silent_banner',
    desc: 'Đếm ngược 1 phút để học sinh kịp hoàn thành câu đang làm.'
  },
  {
    id: '2m',
    ms: 120000,
    shortLabel: '2 phút',
    label: '2 phút',
    emoji: '☕',
    recommendedMode: 'silent_banner',
    desc: 'Cho phép 2 phút nghỉ/hoàn tất bài tập trước khi làm mới.'
  },
  {
    id: '10m',
    ms: 600000,
    shortLabel: '10 phút',
    label: '10 phút',
    emoji: '📘',
    recommendedMode: 'silent_banner',
    desc: 'Phù hợp khi đang có lớp học hoặc bài kiểm tra ngắn.'
  },
  {
    id: '1h',
    ms: 3600000,
    shortLabel: '1 giờ',
    label: '1 giờ',
    emoji: '🕒',
    recommendedMode: 'silent_banner',
    desc: 'Hoãn cập nhật tự động 1 giờ để không ngắt buổi thi HSK/IELTS.'
  },
  {
    id: '2h',
    ms: 7200000,
    shortLabel: '2 giờ',
    label: '2 giờ',
    emoji: '🛡️',
    recommendedMode: 'silent_banner',
    desc: 'Bảo lưu phiên học dài 2 giờ, chỉ thông báo nhẹ trên màn hình.'
  }
];

export const UPDATE_WAIT_PRESET_MAP = Object.fromEntries(
  UPDATE_WAIT_PRESETS.map((p) => [p.id, p])
);

export const DEFAULT_UPDATE_WAIT_CONFIG = {
  presetId: '10s',
  durationMs: 10000,
  waitMode: 'countdown_modal', // 'countdown_modal' | 'silent_banner'
  allowSkipWait: true,
  applyToAutoChunkReload: true,
  showCountdownToUsers: true,
  customMessage: ''
};

export const MIN_UPDATE_WAIT_MS = 10000;
export const MAX_UPDATE_WAIT_MS = 7200000;

export function sanitizeUpdateWaitConfig(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  const preset = UPDATE_WAIT_PRESET_MAP[String(src.presetId || '').trim()] || null;
  const rawMs = Number(src.durationMs);
  const resolvedMs = preset
    ? preset.ms
    : Number.isFinite(rawMs)
      ? Math.max(MIN_UPDATE_WAIT_MS, Math.min(MAX_UPDATE_WAIT_MS, Math.round(rawMs)))
      : DEFAULT_UPDATE_WAIT_CONFIG.durationMs;
  const matchedPreset = UPDATE_WAIT_PRESETS.find((p) => p.ms === resolvedMs);
  const waitMode = src.waitMode === 'silent_banner' ? 'silent_banner' : 'countdown_modal';

  return {
    presetId: matchedPreset ? matchedPreset.id : '10s',
    durationMs: resolvedMs,
    waitMode,
    allowSkipWait: src.allowSkipWait !== false,
    applyToAutoChunkReload: src.applyToAutoChunkReload !== false,
    showCountdownToUsers: src.showCountdownToUsers !== false,
    customMessage: String(src.customMessage || '').trim().slice(0, 180)
  };
}

export function formatWaitHumanLabel(ms) {
  const safe = Math.max(0, Number(ms) || 0);
  const preset = UPDATE_WAIT_PRESETS.find((p) => p.ms === safe);
  if (preset) return preset.shortLabel;
  if (safe >= 3600000) return `${Math.round(safe / 3600000)} giờ`;
  if (safe >= 60000) return `${Math.round(safe / 60000)} phút`;
  return `${Math.round(safe / 1000)} giây`;
}

export function formatWaitCountdown(ms) {
  const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
  if (totalSec < 60) return `${totalSec}s`;
  const hrs = Math.floor(totalSec / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  const pad = (n) => String(n).padStart(2, '0');
  if (hrs > 0) return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  return `${pad(mins)}:${pad(secs)}`;
}
