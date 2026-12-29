/**
 * adminApi.js — Authenticated Production Admin Control Plane API Client (V9.0)
 *
 * Connects directly to Cloudflare Workers SystemAdminDO SQLite backend (`/api/v1/admin/*`).
 * Every write request is cryptographically authorized via Bearer HMAC token and recorded in Audit Trail.
 */

import { apiRequest, extractApiErrorMessage, fetchWithTimeout } from './apiClient.js';
import { getDeviceProfile, getDeviceHeaders } from './deviceIdentity.js';

async function adminRequest(path, options = {}) {
  const { data } = await apiRequest(`/api/v1/admin${path}`, {
    cache: 'no-store',
    timeoutMs: options.timeoutMs || 12000,
    retries: (options.method || 'GET').toUpperCase() === 'GET' ? 1 : 0,
    ...options
  });
  return data?.data && !data?.users && !data?.systemConfig && !data?.schemaVersion ? { ok: true, ...data.data } : data;
}

export const adminApi = {
  // Full live state snapshot & health
  getFullSync: () => adminRequest('/sync/full', { method: 'GET' }),

  // Global configuration
  updateConfig: (updates) =>
    adminRequest('/config', { method: 'PUT', body: JSON.stringify(updates) }),
  // Backward-compatible alias for panels invoking updateSystemConfig
  updateSystemConfig: (updates) =>
    adminRequest('/config', { method: 'PUT', body: JSON.stringify(updates) }),

  // Module switchboard
  updateModule: (moduleKey, updates) =>
    adminRequest(`/modules/${encodeURIComponent(moduleKey)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Users, Provisioning, Sessions, Vault & Level Locks
  listUsers: () => adminRequest('/users', { method: 'GET' }),
  saveUser: (userPayload) =>
    adminRequest('/users', { method: 'POST', body: JSON.stringify(userPayload) }),
  bulkCreateUsers: (users) =>
    adminRequest('/users/bulk', { method: 'POST', body: JSON.stringify({ users }) }),
  deleteUser: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
  resetUserPassword: (userId, payload = { mustChangePassword: true }) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/reset-password`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  unlockUser: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/unlock`, { method: 'POST' }),
  revokeUserSessions: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/revoke-sessions`, { method: 'POST' }),
  getUserDetail: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/detail`, { method: 'GET' }),
  updateUserVault: (userId, changes) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/vault`, {
      method: 'PUT',
      body: JSON.stringify({ changes })
    }),
  exportUserData: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/export`, { method: 'GET' }),

  // Global Device Sessions, Login History & Audit Logs
  listSessions: ({ userId = '', status = 'active', search = '', limit = 200 } = {}) => {
    const qs = new URLSearchParams();
    if (userId) qs.set('userId', userId);
    if (status) qs.set('status', status);
    if (search) qs.set('search', search);
    if (limit) qs.set('limit', String(limit));
    return adminRequest(`/sessions?${qs.toString()}`, { method: 'GET' });
  },
  revokeSession: (sessionId) =>
    adminRequest(`/sessions/${encodeURIComponent(sessionId)}`, { method: 'DELETE' }),
  getLoginHistory: ({ userId = '', eventType = 'ALL', search = '', limit = 300 } = {}) => {
    const qs = new URLSearchParams();
    if (userId) qs.set('userId', userId);
    if (eventType) qs.set('eventType', eventType);
    if (search) qs.set('search', search);
    if (limit) qs.set('limit', String(limit));
    return adminRequest(`/login-history?${qs.toString()}`, { method: 'GET' });
  },
  getAuditLogs: ({ entityType = 'ALL', search = '', limit = 500 } = {}) => {
    const qs = new URLSearchParams();
    if (entityType) qs.set('entityType', entityType);
    if (search) qs.set('search', search);
    if (limit) qs.set('limit', String(limit));
    return adminRequest(`/audit-logs?${qs.toString()}`, { method: 'GET' });
  },

  updateLearnerLevels: (learnerId, unlockedLevels, overrideAutoProgression) =>
    adminRequest(`/learners/${encodeURIComponent(learnerId)}/levels`, {
      method: 'POST',
      body: JSON.stringify({ unlockedLevels, overrideAutoProgression })
    }),

  // Super Arena Control Center (unlock all, 40-stage matrix, rules & per-user edit)
  getArenaConfig: () => adminRequest('/arena/config', { method: 'GET' }),
  updateArenaConfig: (payload) =>
    adminRequest('/arena/config', { method: 'PUT', body: JSON.stringify(payload) }),
  unlockAllArenaContent: (payload) =>
    adminRequest('/arena/unlock-everything', { method: 'POST', body: JSON.stringify(payload) }),
  editUserArenaState: (userId, edits) =>
    adminRequest(`/arena/users/${encodeURIComponent(userId)}/edit`, {
      method: 'POST',
      body: JSON.stringify(edits)
    }),

  // English 3D Vocabulary live CMS
  saveVocab: (payload) =>
    adminRequest('/vocab', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVocabOverride: (id) =>
    adminRequest(`/vocab/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Chinese HSK Dictionary live CMS
  saveChinese: (payload) =>
    adminRequest('/chinese', { method: 'POST', body: JSON.stringify(payload) }),
  deleteChineseOverride: (id) =>
    adminRequest(`/chinese/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Video Academy live CMS
  saveVideo: (payload) =>
    adminRequest('/videos', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVideoOverride: (id) =>
    adminRequest(`/videos/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Curriculum Lessons
  saveLesson: (payload) =>
    adminRequest('/lessons', { method: 'POST', body: JSON.stringify(payload) }),
  deleteLesson: (id) =>
    adminRequest(`/lessons/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Homework Grading
  saveHomework: (payload) =>
    adminRequest('/homework', { method: 'POST', body: JSON.stringify(payload) }),
  deleteHomework: (id) =>
    adminRequest(`/homework/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Age Groups
  saveAgeGroup: (payload) =>
    adminRequest('/age-groups', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAgeGroup: (id) =>
    adminRequest(`/age-groups/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Feature Flags
  saveFeatureFlag: (payload) =>
    adminRequest('/feature-flags', { method: 'POST', body: JSON.stringify(payload) }),
  deleteFeatureFlag: (id) =>
    adminRequest(`/feature-flags/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // AI Agents
  saveAiAgent: (payload) =>
    adminRequest('/agents', { method: 'POST', body: JSON.stringify(payload) }),
  deleteAiAgent: (id) =>
    adminRequest(`/agents/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Releases & Live Rollback
  saveRelease: (payload) =>
    adminRequest('/releases', { method: 'POST', body: JSON.stringify(payload) }),
  rollbackRelease: (id) =>
    adminRequest(`/releases/${encodeURIComponent(id)}/rollback`, { method: 'POST' }),
  deleteRelease: (id) =>
    adminRequest(`/releases/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Trash Can Restore & Purge
  restoreTrash: (trashId) =>
    adminRequest(`/trash/${encodeURIComponent(trashId)}/restore`, { method: 'POST' }),
  purgeTrash: (trashId = null) =>
    adminRequest(trashId ? `/trash/${encodeURIComponent(trashId)}` : '/trash', { method: 'DELETE' }),

  // Telemetry Error Center
  updateErrorStatus: (errorId, status = 'resolved') =>
    adminRequest(`/errors/${encodeURIComponent(errorId)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status })
    }),
  clearResolvedErrors: () =>
    adminRequest('/errors', { method: 'DELETE' }),

  // 1,000 Daily-Life Scenarios SQLite Manager
  listScenarios: ({ theme = '', hsk = 0, q = '', page = 1, limit = 16 } = {}) => {
    const p = new URLSearchParams();
    if (theme && theme !== 'all') p.set('theme', String(theme));
    if (hsk) p.set('hsk', String(hsk));
    if (q) p.set('q', String(q));
    p.set('page', String(page));
    p.set('limit', String(limit));
    return adminRequest(`/scenarios?${p.toString()}`, { method: 'GET' });
  },
  saveScenario: (payload) =>
    adminRequest('/scenarios', { method: 'POST', body: JSON.stringify(payload) }),
  deleteScenario: (id) =>
    adminRequest(`/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' }),

  // Backup & Restore + Omni-AI Health Auto-Fix + Deep Logic Audit + Global Community Chat Command
  exportBackup: () => adminRequest('/backup', { method: 'GET' }),
  restoreBackup: (backupJson) =>
    adminRequest('/restore', { method: 'POST', body: JSON.stringify(backupJson) }),
  runOmniAutofix: () => adminRequest('/omni/autofix', { method: 'POST' }),
  runLogicAudit: () => adminRequest('/logic-audit', { method: 'POST' }),
  optimizeSystem: (payload = { mode: 'ultra_smooth', pruneSessions: true, pruneLogs: true, pruneChat: true }) =>
    adminRequest('/system/optimize', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),
  listChatMutes: () => adminRequest('/community-chat/mutes', { method: 'GET' }),
  muteChatUser: (payload) =>
    adminRequest('/community-chat/mute', { method: 'POST', body: JSON.stringify(payload) }),
  pinChatMessage: (msgId, pinned = true) =>
    adminRequest(`/community-chat/pin/${encodeURIComponent(msgId)}`, {
      method: 'POST',
      body: JSON.stringify({ pinned })
    }),
  broadcastChatAnnouncement: (payload) =>
    adminRequest('/community-chat/broadcast', { method: 'POST', body: JSON.stringify(payload) }),

  // Super Admin Control Plane: 3-Tier Billing, Top-Up Approval, Vouchers & 24h Permanent Auto-Purge
  getSuperOverview: () => adminRequest('/super/overview', { method: 'GET' }),
  updateBillingConfig: (payload) =>
    adminRequest('/billing/config', { method: 'PUT', body: JSON.stringify(payload) }),
  approveTopUpOrder: (orderId) =>
    adminRequest(`/billing/orders/${encodeURIComponent(orderId)}/approve`, { method: 'POST' }),
  rejectTopUpOrder: (orderId, reason = '') =>
    adminRequest(`/billing/orders/${encodeURIComponent(orderId)}/reject`, {
      method: 'POST',
      body: JSON.stringify({ reason })
    }),
  createVoucherCode: (payload) =>
    adminRequest('/billing/vouchers', { method: 'POST', body: JSON.stringify(payload) }),
  deleteVoucherCode: (code) =>
    adminRequest(`/billing/vouchers/${encodeURIComponent(code)}`, { method: 'DELETE' }),
  listPromoVouchers: () =>
    adminRequest('/billing/promos', { method: 'GET' }),
  savePromoVoucher: (payload) =>
    adminRequest('/billing/promos', { method: 'POST', body: JSON.stringify(payload) }),
  togglePromoVoucher: (code, active) =>
    adminRequest(`/billing/promos/${encodeURIComponent(code)}/toggle`, {
      method: 'PATCH',
      body: JSON.stringify({ active: Boolean(active) })
    }),
  deletePromoVoucher: (code) =>
    adminRequest(`/billing/promos/${encodeURIComponent(code)}`, { method: 'DELETE' }),
  seedDefault20PromoVouchers: () =>
    adminRequest('/billing/promos/seed-defaults', { method: 'POST' }),
  setUserSubscription: (userId, payload) =>
    adminRequest(`/billing/users/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  runRetentionPurgeNow: (maxAgeHours = 24) =>
    adminRequest('/retention/purge-now', {
      method: 'POST',
      body: JSON.stringify({ maxAgeHours })
    }),
  listRoleStudentLinks: () => adminRequest('/role-links', { method: 'GET' }),
  saveRoleStudentLink: (payload) =>
    adminRequest('/role-links', { method: 'POST', body: JSON.stringify(payload) }),
  deleteRoleStudentLink: (linkId) =>
    adminRequest(`/role-links/${encodeURIComponent(linkId)}`, { method: 'DELETE' }),

  // Super Edge Firewall (WAF v128) & Login CAPTCHA Security Controls
  getFirewallOverview: () => adminRequest('/firewall/overview', { method: 'GET' }),
  blockFirewallIp: (payload) =>
    adminRequest('/firewall/block-ip', { method: 'POST', body: JSON.stringify(payload) }),
  unblockFirewallIp: (ip) =>
    adminRequest(`/firewall/block-ip/${encodeURIComponent(ip)}`, { method: 'DELETE' }),
  clearFirewallEvents: () =>
    adminRequest('/firewall/clear-events', { method: 'POST' }),

  // Unified MySQLite Data Lake & 2,000+ User Scale Management APIs (v131)
  getSqliteStats: () => adminRequest('/sqlite/stats', { method: 'GET' }),
  importSqliteDatasetBatch: (payload) =>
    adminRequest('/sqlite/import', { method: 'POST', body: JSON.stringify(payload) }),
  upsertSqliteRecord: (payload) =>
    adminRequest('/sqlite/record', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSqliteRecord: (datasetKey, recordId) =>
    adminRequest(`/sqlite/record/${encodeURIComponent(datasetKey)}/${encodeURIComponent(recordId)}`, {
      method: 'DELETE'
    }),
  setSqliteBlob: (blobKey, payload) =>
    adminRequest(`/sqlite/blob/${encodeURIComponent(blobKey)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  optimizeSqliteStorage: () =>
    adminRequest('/sqlite/optimize', { method: 'POST' }),

  // V132: 4-Stage Learner Governance, Theory RBAC & Auto-Ops Automation APIs
  getAutoOpsStatus: () => adminRequest('/auto-ops/status', { method: 'GET' }),
  saveAutoOpsConfig: (payload) =>
    adminRequest('/auto-ops/config', { method: 'PUT', body: JSON.stringify(payload) }),
  runAutoOpsNow: () =>
    adminRequest('/auto-ops/run', { method: 'POST' }),
  saveStagePolicies: (policies) =>
    adminRequest('/stages/config', { method: 'PUT', body: JSON.stringify({ policies }) }),
  updateUserStagePermissions: (userId, payload) =>
    adminRequest(`/users/${encodeURIComponent(userId)}/stage-permissions`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    }),
  bulkAssignLearnerStage: (userIds, learnerStage) =>
    adminRequest('/stages/bulk-assign', {
      method: 'POST',
      body: JSON.stringify({ userIds, learnerStage })
    }),
  listTheoryUnlockRequests: (status = 'all') =>
    adminRequest(`/theory-requests?status=${encodeURIComponent(status)}`, { method: 'GET' }),
  reviewTheoryUnlockRequest: (requestId, payload) =>
    adminRequest(`/theory-requests/${encodeURIComponent(requestId)}/review`, {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  // Re-authenticate as Admin directly inside the dashboard
  async loginAdmin(email, password) {
    const profile = getDeviceProfile();
    const res = await fetchWithTimeout('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getDeviceHeaders() },
      body: JSON.stringify({
        email,
        username: email,
        password,
        deviceId: profile.deviceId,
        deviceName: profile.deviceName,
        browser: profile.browser,
        os: profile.os,
        deviceType: profile.deviceType
      })
    }, 8000);
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) {
      throw new Error('Không thể kết nối máy chủ xác thực.');
    }
    const json = await res.json();
    if (!res.ok || (!json?.success && !json?.ok) || !json?.data?.token) {
      throw new Error(extractApiErrorMessage(json, 'Sai email hoặc mật khẩu Quản trị viên'));
    }
    try {
      localStorage.setItem('v5_user_info', JSON.stringify(json.data.user));
      localStorage.setItem('kids_authenticated', 'true');
      localStorage.setItem('kids_active_actor', json.data.user.username || json.data.user.id || 'admin');
      localStorage.setItem('v5_auth_token', json.data.token);
    } catch {}
    return json.data;
  }
};
