/**
 * authHeaders.js — Single Reusable Auth Header & Browser Guard Utility
 * Eliminates duplicated getAuthHeaders() / hasWindow() helpers across services.
 */

import { getDeviceHeaders } from '../services/deviceIdentity.js';

export function hasBrowserWindow() {
  return typeof window !== 'undefined';
}

export function getBearerToken() {
  try {
    if (typeof localStorage === 'undefined') return '';
    return localStorage.getItem('v5_auth_token') || '';
  } catch {
    return '';
  }
}

export function getAuthHeaders({ includeDeviceHeaders = false, extra = null } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getBearerToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  if (includeDeviceHeaders) {
    Object.assign(headers, getDeviceHeaders());
  }
  if (extra && typeof extra === 'object') {
    Object.assign(headers, extra);
  }
  return headers;
}
