/**
 * apiClient.js — Unified Resilient Fetch Client (V20.0)
 * Provides bounded AbortController timeouts, dual Express/Worker envelope normalization,
 * Bearer auth header injection, and exponential backoff retry on transient network/5xx errors.
 */

import { getDeviceHeaders, isRealJwtToken, emitSessionRevoked } from './deviceIdentity.js';

const DEFAULT_TIMEOUT_MS = 10000;

export function getStoredAuthToken() {
  try {
    return localStorage.getItem('v5_auth_token') || '';
  } catch {
    return '';
  }
}

export function extractApiErrorMessage(payload, fallback = 'Đã xảy ra lỗi kết nối máy chủ.') {
  if (!payload) return fallback;
  if (typeof payload.error === 'string' && payload.error.trim()) return payload.error.trim();
  if (payload.error && typeof payload.error.message === 'string' && payload.error.message.trim()) {
    return payload.error.message.trim();
  }
  if (typeof payload.message === 'string' && payload.message.trim()) return payload.message.trim();
  return fallback;
}

export async function fetchWithTimeout(url, options = {}, timeoutMs = DEFAULT_TIMEOUT_MS) {
  const controller = new AbortController();
  const externalSignal = options.signal;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      ...options,
      signal: controller.signal
    });
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function apiRequest(url, options = {}) {
  const {
    timeoutMs = DEFAULT_TIMEOUT_MS,
    retries = 0,
    withAuth = true,
    headers: customHeaders = {},
    ...fetchOptions
  } = options;

  const headers = {
    Accept: 'application/json',
    ...getDeviceHeaders(),
    ...(fetchOptions.body && !(fetchOptions.body instanceof FormData) ? { 'Content-Type': 'application/json' } : {}),
    ...customHeaders
  };

  if (withAuth && !headers.Authorization) {
    const token = getStoredAuthToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let lastError = null;
  const maxAttempts = Math.max(1, Number(retries) + 1);

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    try {
      const res = await fetchWithTimeout(url, { ...fetchOptions, headers }, timeoutMs);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      const isJson = ct.includes('application/json');
      const data = isJson ? await res.json().catch(() => null) : null;

      if (!isJson) {
        const err = new Error('Máy chủ không phản hồi dữ liệu JSON hợp lệ.');
        err.status = res.status;
        err.isNonJson = true;
        throw err;
      }

      if (!res.ok || data?.ok === false || data?.success === false) {
        const err = new Error(extractApiErrorMessage(data, `Lỗi máy chủ (HTTP ${res.status})`));
        err.status = res.status;
        err.code = data?.code || data?.error?.code || '';
        err.payload = data;
        if (
          res.status === 401 &&
          withAuth &&
          isRealJwtToken(getStoredAuthToken()) &&
          !String(url).includes('/auth/login') &&
          !String(url).includes('/auth/change-password')
        ) {
          emitSessionRevoked(err.message);
        }
        if (res.status >= 500 && attempt + 1 < maxAttempts) {
          lastError = err;
          await new Promise((r) => setTimeout(r, 250 * (2 ** attempt)));
          continue;
        }
        throw err;
      }

      return { ok: true, status: res.status, data };
    } catch (err) {
      lastError = err;
      const isAbort = err?.name === 'AbortError';
      const isNetworkOrServer = isAbort || !err?.status || err.status >= 500;
      if (isNetworkOrServer && attempt + 1 < maxAttempts) {
        await new Promise((r) => setTimeout(r, 250 * (2 ** attempt)));
        continue;
      }
      throw err;
    }
  }

  throw lastError || new Error('Yêu cầu mạng thất bại.');
}
