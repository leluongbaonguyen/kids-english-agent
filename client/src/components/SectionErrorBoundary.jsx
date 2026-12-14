import React from 'react';
import { isChunkLoadError, safeReloadForNewVersion } from '../utils/lazyWithRetry.js';
import { errorReporter } from '../services/errorReporter.js';

/**
 * Granular Error Boundary isolating individual routes/widgets so a local UI failure
 * never crashes the entire application shell, while reporting telemetry automatically.
 */
export class SectionErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMsg: '' };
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
      this.setState({ hasError: false, errorMsg: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      if (this.props.silentFallback) return null;
      return (
        <div className="w-full max-w-xl mx-auto my-6 rounded-3xl border border-rose-400/40 bg-slate-900/95 p-6 text-center space-y-4 shadow-2xl">
          <div className="w-12 h-12 mx-auto rounded-2xl bg-rose-500/20 border border-rose-400/40 flex items-center justify-center text-2xl">
            🛠️
          </div>
          <div className="space-y-1.5">
            <h3 className="text-base font-black text-rose-200 font-heading">
              Phân hệ {this.props.sectionName || 'này'} tạm gặp sự cố
            </h3>
            <p className="text-xs text-slate-300 font-mono bg-slate-950/80 px-3 py-2 rounded-xl border border-white/10 break-words">
              {this.state.errorMsg}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, errorMsg: '' })}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition cursor-pointer"
            >
              🔄 Thử Tải Lại Phân Hệ
            </button>
            {this.props.onGoHome && (
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, errorMsg: '' });
                  this.props.onGoHome();
                }}
                className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition cursor-pointer"
              >
                🏠 Về Trung Tâm
              </button>
            )}
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
