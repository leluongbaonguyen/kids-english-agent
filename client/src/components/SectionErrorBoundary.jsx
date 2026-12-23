import React from 'react';
import { isChunkLoadError, safeReloadForNewVersion } from '../utils/lazyWithRetry.js';
import { errorReporter } from '../services/errorReporter.js';

/**
 * Self-healing localStorage sanitizer: removes ONLY corrupted/unparseable JSON keys
 * prefixed with `kids_` so bad cached payloads can never keep crashing a section,
 * while strictly preserving auth tokens (`v5_token`, `v5_user_info`) and valid data.
 */
export function sanitizeCorruptedLocalState() {
  let repairedCount = 0;
  try {
    if (typeof window === 'undefined' || !window.localStorage) return 0;
    const keysToCheck = [];
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (key && key.startsWith('kids_')) keysToCheck.push(key);
    }
    for (const key of keysToCheck) {
      const raw = window.localStorage.getItem(key);
      if (!raw) continue;
      const trimmed = raw.trim();
      if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
        try {
          JSON.parse(trimmed);
        } catch {
          window.localStorage.removeItem(key);
          repairedCount += 1;
        }
      }
    }
  } catch {}
  return repairedCount;
}

/**
 * Granular Error Boundary isolating individual routes/widgets so a local UI failure
 * never crashes the entire application shell, with automatic self-healing recovery.
 */
export class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '', retryCount: 0, repairedKeys: 0 };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMsg: error?.message || String(error || 'Lỗi hiển thị phân hệ') };
  }

  componentDidCatch(error, info) {
    const label = this.props.sectionName || 'Section';
    console.error(`[SectionErrorBoundary:${label}]`, error, info);
    errorReporter.reportError({
      code: 'REACT_SECTION_BOUNDARY',
      message: `[${label}] ${error?.message || String(error)}`,
      source: 'frontend',
      file: label,
      line: 1,
      severity: 'P1_CRITICAL',
      stack: String(info?.componentStack || error?.stack || '').slice(0, 1200)
    });
    if (isChunkLoadError(error)) {
      safeReloadForNewVersion(`SectionErrorBoundary:${label}`);
    }
  }

  componentDidUpdate(prevProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMsg: '', retryCount: 0 });
    }
  }

  handleRetry = () => {
    const repaired = sanitizeCorruptedLocalState();
    this.setState((prev) => ({
      hasError: false,
      errorMsg: '',
      retryCount: (prev.retryCount || 0) + 1,
      repairedKeys: repaired
    }));
  };

  handleRepairAndHome = () => {
    sanitizeCorruptedLocalState();
    this.setState({ hasError: false, errorMsg: '', retryCount: 0 });
    if (this.props.onGoHome) {
      this.props.onGoHome();
    } else if (typeof window !== 'undefined') {
      window.location.hash = '#/trung-tam-hoc-tap';
      window.location.reload();
    }
  };

  render() {
    if (this.state.hasError) {
      if (this.props.silentFallback) return null;
      return (
        <div className="w-full max-w-xl mx-auto my-6 rounded-3xl border border-rose-400/40 bg-slate-900/95 p-6 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-2xl">
            🛡️
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-black text-rose-200 font-heading">
              Lá Chắn Chống Sập • Phân hệ {this.props.sectionName || 'này'} đã được cô lập an toàn
            </h3>
            <p className="text-xs text-slate-300 font-mono bg-slate-950/80 px-3 py-2 rounded-xl border border-white/10 break-words">
              {this.state.errorMsg}
            </p>
          </div>
          {/* EXACT 2 EVEN RECOVERY BUTTONS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-md mx-auto">
            <button
              type="button"
              onClick={this.handleRetry}
              className="w-full px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition cursor-pointer"
            >
              🔄 Tự Sửa &amp; Thử Tải Lại
            </button>
            <button
              type="button"
              onClick={this.handleRepairAndHome}
              className="w-full px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
            >
              🏠 Về Trung Tâm An Toàn
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
