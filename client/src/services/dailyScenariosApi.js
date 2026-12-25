/**
 * dailyScenariosApi.js
 * Lightweight SQLite API client for the 1,000 Daily-Life Scenarios module.
 * Zero scenario data is hardcoded in the client bundle — every theme, page, search & detail
 * is queried directly from the SQLite backend (`/api/v1/scenarios/*`).
 */

import { apiRequest } from './apiClient.js';

function unwrapEnvelope(res) {
  const inner = res?.data ?? res;
  return inner?.data && typeof inner.data === 'object' && !Array.isArray(inner.data) && inner.ok === undefined
    ? inner.data
    : inner;
}

export async function fetchScenarioThemes() {
  const res = await apiRequest('/api/v1/scenarios/themes', { timeoutMs: 12000 });
  return unwrapEnvelope(res);
}

export async function fetchScenariosPage({
  theme = '',
  hsk = 0,
  q = '',
  favoriteOnly = false,
  page = 1,
  limit = 16
} = {}) {
  const params = new URLSearchParams();
  if (theme && theme !== 'all') params.set('theme', String(theme));
  if (Number(hsk) >= 1 && Number(hsk) <= 6) params.set('hsk', String(hsk));
  if (q && String(q).trim()) params.set('q', String(q).trim());
  if (favoriteOnly) params.set('favorite', '1');
  params.set('page', String(Math.max(1, Number(page) || 1)));
  params.set('limit', String(Math.max(4, Math.min(48, Number(limit) || 16))));
  const res = await apiRequest(`/api/v1/scenarios?${params.toString()}`, { timeoutMs: 12000 });
  return unwrapEnvelope(res);
}

export async function fetchScenarioDetail(scenarioId) {
  const res = await apiRequest(`/api/v1/scenarios/${encodeURIComponent(String(scenarioId || '').trim())}`, {
    timeoutMs: 12000
  });
  return unwrapEnvelope(res);
}

export async function saveScenarioProgress(scenarioId, payload = {}) {
  const res = await apiRequest(`/api/v1/scenarios/${encodeURIComponent(String(scenarioId || '').trim())}/progress`, {
    method: 'POST',
    timeoutMs: 10000,
    body: JSON.stringify(payload)
  });
  return unwrapEnvelope(res);
}

export async function toggleScenarioSavedWord(payload = {}) {
  const res = await apiRequest('/api/v1/scenarios/saved-words', {
    method: 'POST',
    timeoutMs: 10000,
    body: JSON.stringify(payload)
  });
  return unwrapEnvelope(res);
}

export async function fetchScenarioSavedWords() {
  const res = await apiRequest('/api/v1/scenarios/saved-words', { timeoutMs: 10000 });
  return unwrapEnvelope(res);
}

export async function fetchRoleplayProfiles() {
  const res = await apiRequest('/api/v1/scenarios/ai-roleplay/profiles', { timeoutMs: 10000 });
  return unwrapEnvelope(res);
}

export async function sendLiveRoleplayTurn(payload = {}) {
  const res = await apiRequest('/api/v1/scenarios/ai-roleplay', {
    method: 'POST',
    timeoutMs: 18000,
    body: JSON.stringify(payload)
  });
  return unwrapEnvelope(res);
}
