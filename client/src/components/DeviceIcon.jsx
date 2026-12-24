import React from 'react';
import { Monitor, Smartphone, Tablet } from 'lucide-react';

/**
 * Shared DeviceIcon & short timestamp formatter used by AdminLoginPage,
 * AuthGateScreen, and AdminSecurityAndVaultPanels (eliminates 3x duplication).
 */
export function DeviceIcon({ type }) {
  if (type === 'mobile') return <Smartphone className="h-4 w-4 text-cyan-300 shrink-0" />;
  if (type === 'tablet') return <Tablet className="h-4 w-4 text-purple-300 shrink-0" />;
  return <Monitor className="h-4 w-4 text-amber-300 shrink-0" />;
}

export function formatShortTime(iso, fallback = 'Vừa xong') {
  if (!iso) return fallback;
  try {
    return new Date(iso).toLocaleString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
      day: '2-digit',
      month: '2-digit'
    });
  } catch {
    return String(iso).slice(0, 16);
  }
}

export default DeviceIcon;
