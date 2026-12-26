import { memo } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useUiTheme } from '../services/themeEngine.js';

/**
 * ThemeModeToggle.jsx — 1-Click Sáng Dịu Ngọc Trai ☀️ ↔ Nền Tối Cosmic Cũ 🌌 Switch
 *
 * Pure GPU transform knob + accessible role="switch".
 * Variants:
 *  - 'segmented' (default): Dual-pill [☀️ Sáng | 🌙 Tối] switcher — crystal clear state at a glance
 *  - 'pill': Single compact tactile button showing active mode & 1-click flip
 *  - 'icon': Ultra-compact 36x36 button for narrow mobile toolbars
 */
export const ThemeModeToggle = memo(function ThemeModeToggle({
  variant = 'pill',
  size = 'md',
  className = '',
  addToast,
  showLabelOnMobile = false
}) {
  const { theme, isDark, toggleTheme, setTheme } = useUiTheme();

  const handleToggle = () => {
    const next = toggleTheme();
    addToast?.(
      next === 'cosmic'
        ? '🌌 Đã bật Nền Tối Cosmic (giao diện tối nguyên bản + 20 hình nền tối)!'
        : '☀️ Đã bật Nền Sáng Dịu Ngọc Trai (giao diện sáng bảo vệ mắt + 20 hình nền sáng)!',
      'info'
    );
  };

  const handleSelect = (target) => {
    if (target === theme) return;
    const next = setTheme(target);
    addToast?.(
      next === 'cosmic'
        ? '🌌 Đã bật Nền Tối Cosmic (giao diện tối nguyên bản + 20 hình nền tối)!'
        : '☀️ Đã bật Nền Sáng Dịu Ngọc Trai (giao diện sáng bảo vệ mắt + 20 hình nền sáng)!',
      'info'
    );
  };

  if (variant === 'segmented') {
    const padCls = size === 'sm' ? 'px-2 py-1 text-[10.5px]' : 'px-2.5 py-1.5 text-[11px]';
    return (
      <div
        role="group"
        aria-label="Chuyển đổi nền Sáng Dịu và Nền Tối Cosmic"
        data-theme-toggle="segmented"
        data-active-ui-theme={theme}
        className={`inline-flex items-center p-0.5 rounded-xl border transition-colors shrink-0 select-none ${
          isDark
            ? 'bg-[#120d29]/95 border-purple-300/35 shadow-[0_6px_18px_rgba(4,2,18,0.45)]'
            : 'bg-[#f4f2fa]/95 border-indigo-200/90 shadow-sm'
        } ${className}`}
      >
        <button
          type="button"
          onClick={() => handleSelect('daylight')}
          aria-pressed={!isDark}
          title="Chuyển sang Nền Sáng Dịu Ngọc Trai"
          className={`inline-flex items-center gap-1 rounded-[10px] font-black cursor-pointer transition whitespace-nowrap ${padCls} ${
            !isDark
              ? 'bg-gradient-to-r from-amber-400 via-orange-400 to-pink-500 text-white shadow-sm'
              : 'text-slate-300 hover:text-white'
          }`}
        >
          <Sun className="w-3.5 h-3.5 shrink-0" />
          <span>Sáng Dịu</span>
        </button>
        <button
          type="button"
          onClick={() => handleSelect('cosmic')}
          aria-pressed={isDark}
          title="Chuyển sang Nền Tối Cosmic cũ"
          className={`inline-flex items-center gap-1 rounded-[10px] font-black cursor-pointer transition whitespace-nowrap ${padCls} ${
            isDark
              ? 'bg-gradient-to-r from-indigo-600 via-purple-600 to-fuchsia-600 text-white shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Moon className="w-3.5 h-3.5 shrink-0" />
          <span>Nền Tối</span>
        </button>
      </div>
    );
  }

  const heightCls = size === 'sm' ? 'h-8 px-2 text-[10.5px]' : 'h-9 px-2.5 text-[11px]';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      data-theme-toggle={variant}
      data-active-ui-theme={theme}
      onClick={handleToggle}
      title={
        isDark
          ? 'Đang dùng Nền Tối Cosmic cũ — Bấm để chuyển sang Nền Sáng Dịu Ngọc Trai ☀️'
          : 'Đang dùng Nền Sáng Dịu Ngọc Trai — Bấm để chuyển sang Nền Tối Cosmic cũ 🌌'
      }
      aria-label={isDark ? 'Chuyển sang nền sáng dịu' : 'Chuyển sang nền tối Cosmic cũ'}
      className={`inline-flex items-center justify-center gap-1.5 rounded-xl sm:rounded-2xl font-black border transition active:scale-95 cursor-pointer shrink-0 whitespace-nowrap touch-manipulation select-none ${heightCls} ${
        isDark
          ? 'bg-gradient-to-r from-indigo-950/95 via-purple-950/95 to-slate-900/95 border-amber-300/45 text-amber-200 hover:border-amber-300/85 hover:text-white shadow-[0_6px_16px_rgba(6,4,22,0.45)]'
          : 'bg-gradient-to-r from-[#fffdf8] via-[#f6f3fe] to-[#eef4ff] border-indigo-300/70 text-indigo-900 hover:border-indigo-400 shadow-sm'
      } ${className}`}
    >
      <span
        className={`inline-flex items-center justify-center w-5 h-5 rounded-lg shrink-0 ${
          isDark
            ? 'bg-amber-400/20 text-amber-300'
            : 'bg-indigo-600 text-amber-200'
        }`}
      >
        {isDark ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
      </span>
      <span className={showLabelOnMobile ? 'inline' : 'hidden sm:inline'}>
        {isDark ? 'Sáng Dịu' : 'Nền Tối'}
      </span>
    </button>
  );
});
