import { shouldProbeBackendApi, markBackendApiUnavailable } from './learningProgressHub.js';
import { fetchWithTimeout } from './apiClient.js';

// Real-time Telemetry & Global Error Reporter (V20.0 Deduplicated + Non-Destructive Listeners)
class ErrorReporter {
  constructor() {
    this.initialized = false;
    this.listeners = [];
    this.recentFingerprints = new Map();
  }

  subscribe(callback) {
    if (typeof callback === 'function') {
      this.listeners.push(callback);
    }
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  notifyListeners(errorData) {
    this.listeners.forEach((cb) => {
      try {
        cb(errorData);
      } catch (e) {
        console.warn('Error listener dispatch failed:', e);
      }
    });
  }

  _isThrottled(fingerprint) {
    const now = Date.now();
    const last = this.recentFingerprints.get(fingerprint);
    if (last && now - last < 15000) return true;
    if (this.recentFingerprints.size > 100) {
      const oldest = this.recentFingerprints.keys().next().value;
      if (oldest) this.recentFingerprints.delete(oldest);
    }
    this.recentFingerprints.set(fingerprint, now);
    return false;
  }

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;

    window.addEventListener('error', (event) => {
      const msgStr = String(event?.message || event?.error?.message || '');
      if (!msgStr || /ResizeObserver loop|AbortError|Script error\.?$/i.test(msgStr)) return;
      const payload = {
        code: 'CLIENT_RUNTIME_ERROR',
        message: msgStr.slice(0, 400),
        source: 'frontend',
        file: event?.filename || 'window.error',
        line: event?.lineno || 1,
        severity: 'P1_CRITICAL',
        stack: String(event?.error?.stack || '').slice(0, 1200),
        timestamp: new Date().toLocaleTimeString()
      };
      const fp = `${payload.code}:${payload.message}:${payload.line}`;
      if (this._isThrottled(fp)) return;
      this.notifyListeners(payload);
      this.reportError(payload);
    });

    window.addEventListener('unhandledrejection', (event) => {
      const reasonMsg = String(event?.reason?.message || event?.reason || 'Unhandled Promise Rejection');
      if (/AbortError|NotAllowedError|play\(\) request was interrupted/i.test(reasonMsg)) return;
      const payload = {
        code: 'UNHANDLED_PROMISE_REJECTION',
        message: reasonMsg.slice(0, 400),
        source: 'frontend',
        file: 'async/promise',
        line: 1,
        severity: 'P2_HIGH',
        stack: String(event?.reason?.stack || '').slice(0, 1200),
        timestamp: new Date().toLocaleTimeString()
      };
      const fp = `${payload.code}:${payload.message}`;
      if (this._isThrottled(fp)) return;
      this.notifyListeners(payload);
      this.reportError(payload);
    });
  }

  async reportError(errorPayload) {
    if (!shouldProbeBackendApi()) return;
    try {
      const res = await fetchWithTimeout('/api/v1/telemetry/errors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(errorPayload)
      }, 6000);
      if (!res.ok && res.status >= 500) markBackendApiUnavailable();
    } catch {
      // Never lock out the whole API just because telemetry failed
    }
  }

  triggerAlert(message, code = 'SYSTEM_ALERT', severity = 'P1_CRITICAL') {
    const payload = {
      code,
      message: String(message || '').slice(0, 400),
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
