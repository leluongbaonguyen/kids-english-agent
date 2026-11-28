import { shouldProbeBackendApi, markBackendApiUnavailable } from './learningProgressHub.js';

// Real-time Telemetry & Global Error Reporter for V7.0 Smart Error Center
class ErrorReporter {
  constructor() {
    this.initialized = false;
    this.listeners = [];
  }

  subscribe(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
    return () => {
      this.listeners = this.listeners.filter(cb => cb !== callback);
    };
  }

  notifyListeners(errorData) {
    this.listeners.forEach(cb => {
      try {
        cb(errorData);
      } catch (e) {
        console.warn('Error listener dispatch failed:', e);
      }
    });
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    // Global Window Error Handler
    window.onerror = (message, source, lineno, colno, error) => {
      const msgStr = String(message || '');
      // Ignore benign ResizeObserver or aborted media warnings
      if (/ResizeObserver loop|AbortError/i.test(msgStr)) return;
      const payload = {
        code: 'CLIENT_RUNTIME_ERROR',
        message: msgStr,
        source: 'frontend',
        file: source || 'window.onerror',
        line: lineno || 1,
        severity: 'P1_CRITICAL',
        stack: error?.stack || '',
        timestamp: new Date().toLocaleTimeString()
      };
      this.notifyListeners(payload);
      this.reportError(payload);
    };

    // Global Unhandled Promise Rejection Handler
    window.onunhandledrejection = (event) => {
      const reasonMsg = String(event.reason?.message || event.reason || 'Unhandled Promise Rejection');
      if (/AbortError|NotAllowedError|play\(\) request was interrupted/i.test(reasonMsg)) return;
      const payload = {
        code: 'UNHANDLED_PROMISE_REJECTION',
        message: reasonMsg,
        source: 'frontend',
        file: 'async/promise',
        line: 1,
        severity: 'P2_HIGH',
        stack: event.reason?.stack || '',
        timestamp: new Date().toLocaleTimeString()
      };
      this.notifyListeners(payload);
      this.reportError(payload);
    };
  }

  async reportError(errorPayload) {
    if (!shouldProbeBackendApi()) return;
    try {
      const res = await fetch('/api/v1/telemetry/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorPayload)
      });
      if (!res.ok) markBackendApiUnavailable();
    } catch {
      markBackendApiUnavailable();
    }
  }

  // Manual Trigger for UI Errors
  triggerAlert(message, code = 'SYSTEM_ALERT', severity = 'P1_CRITICAL') {
    const payload = {
      code,
      message,
      source: 'system',
      file: 'UI Runtime',
      line: 1,
      severity,
      timestamp: new Date().toLocaleTimeString()
    };
    this.notifyListeners(payload);
    this.reportError(payload);
  }
}

export const errorReporter = new ErrorReporter();
