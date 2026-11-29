/**
 * adminApi.js — Authenticated Production Admin Control Plane API Client (V9.0)
 *
 * Connects directly to Cloudflare Workers SystemAdminDO SQLite backend (`/api/v1/admin/*`).
 * Every write request is cryptographically authorized via Bearer HMAC token and recorded in Audit Trail.
 */

function getAuthToken() {
  try {
    return localStorage.getItem('v5_auth_token') || '';
  } catch {
    return '';
  }
}

async function adminRequest(path, options = {}) {
  const token = getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    Accept: 'application/json',
    ...(options.headers || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`/api/v1/admin${path}`, {
    ...options,
    cache: 'no-store',
    headers
  });

  const ct = (res.headers.get('content-type') || '').toLowerCase();
  if (!ct.includes('application/json')) {
    throw new Error('Máy chủ Admin API chưa phản hồi JSON (kiểm tra môi trường deploy Cloudflare Workers).');
  }

  const data = await res.json();
  if (!res.ok || data?.ok === false) {
    const err = new Error(data?.error || `Lỗi máy chủ Admin (HTTP ${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export const adminApi = {
  // Full live state snapshot & health
  getFullSync: () => adminRequest('/sync/full', { method: 'GET' }),

  // Global configuration
  updateConfig: (updates) =>
    adminRequest('/config', { method: 'PUT', body: JSON.stringify(updates) }),

  // Module switchboard
  updateModule: (moduleKey, updates) =>
    adminRequest(`/modules/${encodeURIComponent(moduleKey)}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    }),

  // Users & Level Locks
  saveUser: (userPayload) =>
    adminRequest('/users', { method: 'POST', body: JSON.stringify(userPayload) }),
  deleteUser: (userId) =>
    adminRequest(`/users/${encodeURIComponent(userId)}`, { method: 'DELETE' }),
  updateLearnerLevels: (learnerId, unlockedLevels, overrideAutoProgression) =>
    adminRequest(`/learners/${encodeURIComponent(learnerId)}/levels`, {
      method: 'POST',
      body: JSON.stringify({ unlockedLevels, overrideAutoProgression })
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

  // SRS Records
  saveSrs: (payload) =>
    adminRequest('/srs', { method: 'POST', body: JSON.stringify(payload) }),
  deleteSrs: (id) =>
    adminRequest(`/srs/${encodeURIComponent(id)}`, { method: 'DELETE' }),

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

  // Backup & Restore + Omni-AI Health Auto-Fix
  exportBackup: () => adminRequest('/backup', { method: 'GET' }),
  restoreBackup: (backupJson) =>
    adminRequest('/restore', { method: 'POST', body: JSON.stringify(backupJson) }),
  runOmniAutofix: () => adminRequest('/omni/autofix', { method: 'POST' }),

  // Re-authenticate as Admin directly inside the dashboard if session token is legacy local-only
  async loginAdmin(email, password) {
    const res = await fetch('/api/v1/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role: 'admin' })
    });
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (!ct.includes('application/json')) {
      throw new Error('Không thể kết nối máy chủ xác thực.');
    }
    const json = await res.json();
    if (!res.ok || !json?.success || !json?.data?.token) {
      throw new Error(json?.error || 'Sai email hoặc mật khẩu Quản trị viên');
    }
    localStorage.setItem('v5_auth_token', json.data.token);
    localStorage.setItem('v5_user_info', JSON.stringify(json.data.user));
    localStorage.setItem('kids_authenticated', 'true');
    localStorage.setItem('kids_active_actor', json.data.user.username || 'bao_nguyen');
    return json.data;
  }
};
