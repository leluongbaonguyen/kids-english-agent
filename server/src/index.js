import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import crypto from 'crypto';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { isMinhAnhPlannerAccount, isVaultKeyAllowedForUser } from '../../worker/securityHelpers.js';
import {
  extractAndTranslateYouTubeVideo,
  translateVideoLinesBatch,
  lookupInstantWord
} from '../../worker/videoTranslationEngine.js';
import {
  openScenariosDb,
  listLocalScenarioThemes,
  queryLocalScenarios,
  getLocalScenarioById,
  recordLocalScenarioProgress,
  toggleLocalScenarioSavedWord
} from '../../worker/scenarioDbLocal.js';
import {
  generateLiveRoleplayTurn,
  listAllRoleplayProfiles
} from '../../worker/scenarioAiDialogueEngine.js';
import { transcribeAndScoreSpeech } from '../../worker/scenarioSpeechEngine.js';
import {
  readKidsProgress,
  writeKidsProgress,
  checkDbHealth,
  getCourseLevels,
  searchVocabulary,
  recordQuizAttempt,
  authenticateUser,
  registerUser,
  changeUserPassword,
  revokeUserTokens,
  verifyAuthToken,
  getUserSessions,
  revokeOwnSession,
  revokeOtherSessions,
  adminListUsers,
  adminSaveUser,
  adminResetUserPassword,
  adminUnlockUser,
  adminDeleteUser,
  adminListSessions,
  adminRevokeSession,
  adminGetLoginHistory,
  processSyncBatch,
  registerPushSubscription,
  updateLearnerLevelLockStatus,
  getSystemConfig,
  reportArenaStats,
  getArenaLeaderboard,
  getArenaAdminConfig,
  getEffectiveArenaPolicyForUser,
  updateArenaAdminConfig,
  pool,
  closeDbPool
} from './store.js';

import { generateV6ExcelTemplate } from './modules/import/excel.template.js';
import {
  parseAndCreateImportJob,
  executeImportCheck,
  commitImportJob,
  rollbackImportJob,
  generateImportReportExcel,
  getImportJob
} from './modules/import/excel.service.js';

import {
  analyzePronunciationAttempt,
  getStudentWordAttempts,
  getStudentWeakPhonemesSummary
} from './modules/assessment/pronunciation.service.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const app = express();
const PORT = process.env.PORT || 5001;
const HOST = process.env.HOST || '0.0.0.0';
const IS_PROD = process.env.NODE_ENV === 'production';

app.disable('x-powered-by');
app.set('trust proxy', 1);

// ----------------------------------------------------
// V20.0 SECURITY HEADERS, CORRELATION ID & RATE LIMITING
// ----------------------------------------------------
app.use((req, res, next) => {
  const reqId = req.headers['x-request-id'] || `req_${Date.now().toString(36)}_${crypto.randomBytes(4).toString('hex')}`;
  req.requestId = String(reqId).slice(0, 64);
  res.setHeader('X-Request-Id', req.requestId);
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), payment=(), usb=()');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  if (IS_PROD) {
    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains');
  }
  next();
});

// Configure dynamic CORS origins (safe rejection without crashing into 500 HTML)
const rawOrigins = process.env.CLIENT_ORIGIN || '';
const allowedOrigins = rawOrigins
  .split(',')
  .map(o => o.trim())
  .filter(Boolean);

const defaultOrigins = [
  'http://localhost:5174',
  'http://127.0.0.1:5174',
  'http://localhost:5173',
  'http://localhost:3000',
  'http://127.0.0.1:5173',
  'https://kids-english-agent.pages.dev',
  'https://kids-english-agent.leluongbaonguyen.workers.dev'
];

const finalOrigins = new Set([...allowedOrigins, ...defaultOrigins]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || finalOrigins.has(origin) || !IS_PROD) {
      return callback(null, true);
    }
    return callback(null, false);
  },
  credentials: true,
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Auth-Token', 'X-Request-Id', 'X-Device-Id', 'X-Device-Name']
}));

app.use(express.json({ limit: '10mb' }));

// Sliding-window in-memory rate limiter (bounded Map, zero external deps)
function createRateLimiter({ windowMs, maxRequests, keyPrefix }) {
  const buckets = new Map();
  return (req, res, next) => {
    if (process.env.DISABLE_RATE_LIMIT === 'true') return next();
    const now = Date.now();
    const ip = req.ip || req.socket?.remoteAddress || 'unknown';
    const key = `${keyPrefix}:${ip}`;
    let entry = buckets.get(key);
    if (!entry || now > entry.resetAt) {
      if (buckets.size > 5000) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey) buckets.delete(oldestKey);
      }
      entry = { count: 0, resetAt: now + windowMs };
      buckets.set(key, entry);
    }
    entry.count += 1;
    res.setHeader('X-RateLimit-Limit', String(maxRequests));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, maxRequests - entry.count)));
    if (entry.count > maxRequests) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSec));
      return sendV1Error(res, 'RATE_LIMITED', 'Quá nhiều yêu cầu trong thời gian ngắn. Vui lòng thử lại sau!', 429, { retryAfterSec });
    }
    next();
  };
}

const authRateLimiter = createRateLimiter({ windowMs: 5 * 60 * 1000, maxRequests: 25, keyPrefix: 'auth' });
const telemetryRateLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 60, keyPrefix: 'telemetry' });
const generalRateLimiter = createRateLimiter({ windowMs: 60 * 1000, maxRequests: 300, keyPrefix: 'api' });

app.use('/api', generalRateLimiter);

// ----------------------------------------------------
// V20.0 UNIFIED ENVELOPE & SECURITY MIDDLEWARES
// ----------------------------------------------------
function sendV1Success(res, data, meta = {}, statusCode = 200) {
  return res.status(statusCode).json({
    ok: true,
    success: true,
    data,
    meta: {
      requestId: res.getHeader('X-Request-Id') || `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
      apiVersion: '20.0.0',
      ...meta
    }
  });
}

function sendV1Error(res, code, message, statusCode = 400, details = null) {
  const safeMessage = (statusCode >= 500 && IS_PROD)
    ? 'Hệ thống gặp sự cố tạm thời. Vui lòng thử lại sau.'
    : message;
  return res.status(statusCode).json({
    ok: false,
    success: false,
    error: {
      code,
      message: safeMessage,
      details: IS_PROD && statusCode >= 500 ? null : details,
      retryable: statusCode >= 500
    },
    meta: {
      requestId: res.getHeader('X-Request-Id') || `req_${Date.now()}`,
      serverTime: new Date().toISOString(),
      apiVersion: '20.0.0'
    }
  });
}

const PUBLIC_PATHS = new Set([
  '/health',
  '/api/health',
  '/api/ai/health',
  '/api/v1/health/live',
  '/api/v1/health/ready',
  '/api/v1/public/bootstrap',
  '/api/v1/auth/login',
  '/api/v1/auth/register',
  '/api/v1/admin/import-templates/kids-english',
  '/api/v1/telemetry/errors',
  '/api/analytics/events'
]);

const PASSWORD_CHANGE_ALLOWED_PATHS = new Set([
  '/api/v1/me',
  '/api/v1/auth/change-password',
  '/api/v1/auth/logout',
  '/api/v1/auth/sessions',
  '/api/v1/auth/sessions/revoke-others'
]);

function authenticateToken(req, res, next) {
  const reqPath = req.path || '';
  if (PUBLIC_PATHS.has(reqPath) || reqPath.startsWith('/api/v1/hanzi-data/') || reqPath.startsWith('/api/v1/tts-model/')) {
    return next();
  }

  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.startsWith('Bearer ')
    ? authHeader.slice(7).trim()
    : req.headers['x-auth-token'];

  if (!token) {
    return sendV1Error(res, 'UNAUTHORIZED', 'Phiên làm việc không hợp lệ hoặc thiếu token xác thực!', 401);
  }

  const payload = verifyAuthToken(String(token));
  if (!payload) {
    return sendV1Error(res, 'UNAUTHORIZED', 'Xác thực token thất bại hoặc token đã hết hạn!', 401);
  }

  req.user = payload;
  if (payload.mustChangePassword && !PASSWORD_CHANGE_ALLOWED_PATHS.has(reqPath) && !reqPath.startsWith('/api/v1/auth/sessions/')) {
    return sendV1Error(res, 'PASSWORD_CHANGE_REQUIRED', 'Bạn cần đổi mật khẩu mới trong lần đăng nhập đầu tiên trước khi sử dụng hệ thống.', 403);
  }
  next();
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || (req.user.role !== role && req.user.role !== 'admin')) {
      return sendV1Error(res, 'FORBIDDEN', `Yêu cầu quyền truy cập cấp ${role}!`, 403);
    }
    next();
  };
}

function requireLearnerAccess(resolveTargetId) {
  return (req, res, next) => {
    if (!req.user) {
      return sendV1Error(res, 'UNAUTHORIZED', 'Chưa xác thực người dùng!', 401);
    }
    if (req.user.role === 'admin' || req.user.role === 'parent') {
      return next();
    }
    const targetId = String(resolveTargetId(req) || '').trim();
    if (!targetId || targetId === req.user.id || targetId === req.user.username) {
      return next();
    }
    return sendV1Error(res, 'FORBIDDEN', 'Bạn không có quyền truy cập dữ liệu của học viên khác!', 403);
  };
}

app.use(authenticateToken);

// Enforce Admin RBAC uniformly across all Admin & Database control plane routes
app.use('/api/v1/admin', (req, res, next) => {
  if (req.path === '/import-templates/kids-english' && req.method === 'GET') return next();
  return requireRole('admin')(req, res, next);
});
app.use('/api/admin', requireRole('admin'));
app.use('/api/db', requireRole('admin'));

// ----------------------------------------------------
// V20.0 HEALTH, READINESS & PUBLIC BOOTSTRAP ENDPOINTS
// ----------------------------------------------------
const handleHealthCheck = async (req, res) => {
  const dbHealth = await checkDbHealth();
  const memoryUsage = process.memoryUsage();

  res.status(200).json({
    ok: true,
    status: 'ok',
    service: 'Kids English Learning Agent API Server (V20.0 Enterprise)',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    nodeVersion: process.version,
    memory: {
      rssMB: Math.round(memoryUsage.rss / 1024 / 1024),
      heapTotalMB: Math.round(memoryUsage.heapTotal / 1024 / 1024),
      heapUsedMB: Math.round(memoryUsage.heapUsed / 1024 / 1024),
    },
    database: dbHealth
  });
};

app.get('/health', handleHealthCheck);
app.get('/api/health', handleHealthCheck);
app.get('/api/ai/health', async (_req, res) => {
  res.status(200).json({
    ok: true,
    aiEnabled: true,
    workersAiConfigured: false,
    provider: 'express-local',
    timestamp: new Date().toISOString()
  });
});
app.get('/api/v1/health/live', (_req, res) => {
  res.status(200).json({ ok: true, status: 'live', uptime: Math.floor(process.uptime()), timestamp: new Date().toISOString() });
});
app.get('/api/v1/health/ready', async (_req, res) => {
  const dbHealth = await checkDbHealth();
  const isReady = dbHealth.status === 'connected' || dbHealth.status === 'ready';
  res.status(isReady ? 200 : 503).json({ ok: isReady, status: isReady ? 'ready' : 'degraded', database: dbHealth, timestamp: new Date().toISOString() });
});

app.get('/api/v1/public/bootstrap', async (_req, res) => {
  try {
    const cfg = await getSystemConfig();
    const { getFeatureFlags } = await import('./store.js');
    const flags = await getFeatureFlags();
    return res.status(200).json({
      ok: true,
      success: true,
      revision: Number(cfg.revision) || 1,
      serverTime: new Date().toISOString(),
      systemConfig: {
        motion3dMode: cfg.motion3dMode || 'ultra',
        kawaiiBackdropId: cfg.kawaiiBackdropId || 'cosmic_velvet_dream',
        layoutMotifId: cfg.layoutMotifId || 'astral_moon_fox',
        communityChatEnabled: cfg.communityChatEnabled !== false,
        maintenanceMode: Boolean(cfg.maintenanceMode),
        announcementText: cfg.announcementText || '',
        musicEnabled: cfg.musicEnabled !== false,
        maxDailyWords: cfg.maxDailyWords || 10
      },
      moduleControls: [],
      featureFlags: flags
    });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// ----------------------------------------------------
// V20.0 AUTHENTICATION ENDPOINTS (HARDENED SCRYPT + 5-DEVICE SESSION ENFORCEMENT)
// ----------------------------------------------------
function extractExpressReqMeta(req) {
  let deviceName = '';
  try {
    const raw = String(req.headers['x-device-name'] || '');
    deviceName = raw ? decodeURIComponent(raw).slice(0, 120) : '';
  } catch {
    deviceName = String(req.headers['x-device-name'] || '').slice(0, 120);
  }
  return {
    ip: req.ip || req.socket?.remoteAddress || '',
    userAgent: String(req.headers['user-agent'] || '').slice(0, 320),
    deviceId: String(req.headers['x-device-id'] || '').slice(0, 120),
    deviceName,
    country: ''
  };
}

app.post('/api/v1/auth/login', authRateLimiter, (req, res) => {
  const body = req.body || {};
  const identifier = body.email || body.username || '';
  const result = authenticateUser(identifier, body.password, body, extractExpressReqMeta(req));
  if (!result.success) {
    return sendV1Error(res, result.code || 'AUTH_FAILED', result.error, result.status || 401, result.data || null);
  }
  return sendV1Success(res, {
    token: result.token,
    user: result.user,
    session: result.session,
    activeDevicesCount: result.activeDevicesCount,
    maxDevices: result.maxDevices,
    expiresIn: 14 * 86400
  });
});

app.post('/api/v1/auth/register', authRateLimiter, (_req, res) => {
  const result = registerUser();
  return sendV1Error(res, result.code || 'SELF_REGISTRATION_DISABLED', result.error, result.status || 403);
});

app.post('/api/v1/auth/change-password', authRateLimiter, (req, res) => {
  const { currentPassword, newPassword, revokeOtherSessions } = req.body || {};
  const result = changeUserPassword(req.user.id, currentPassword, newPassword, {
    currentSessionId: req.user.currentSessionId || null,
    revokeOtherSessions: revokeOtherSessions !== false
  });
  if (!result.success) {
    return sendV1Error(res, 'PASSWORD_CHANGE_FAILED', result.error, result.status || 400);
  }
  return sendV1Success(res, {
    token: result.token,
    user: result.user,
    revokedOthersCount: result.revokedOthersCount || 0,
    changed: true
  });
});

app.post('/api/v1/auth/logout', (req, res) => {
  const allDevices = Boolean(req.body?.allDevices);
  revokeUserTokens(req.user.id, { sessionId: req.user.currentSessionId || null, allDevices });
  return sendV1Success(res, { loggedOut: true, allDevices, revokedAt: new Date().toISOString() });
});

app.get('/api/v1/auth/sessions', (req, res) => {
  const result = getUserSessions(req.user.id, req.user.currentSessionId || null);
  if (!result.ok) return sendV1Error(res, 'NOT_FOUND', result.error, result.status || 404);
  return sendV1Success(res, result);
});

app.post('/api/v1/auth/sessions/revoke-others', (req, res) => {
  const result = revokeOtherSessions(req.user.id, req.user.currentSessionId || null);
  return sendV1Success(res, result);
});

app.delete('/api/v1/auth/sessions/:sessionId', (req, res) => {
  const result = revokeOwnSession(req.user.id, req.params.sessionId);
  if (!result.ok) return sendV1Error(res, 'NOT_FOUND', result.error, result.status || 404);
  return sendV1Success(res, result);
});

app.get('/api/v1/me', (req, res) => {
  return sendV1Success(res, { user: req.user });
});

// Authenticated SSRF-safe YouTube oEmbed metadata lookup (parity with Worker)
app.get('/api/v1/video/metadata', async (req, res) => {
  const rawInput = String(req.query.id || req.query.url || '').trim();
  let ytId = '';
  if (/^[a-zA-Z0-9_-]{11}$/.test(rawInput)) {
    ytId = rawInput;
  } else {
    const m = rawInput.match(/(?:[?&]v=|youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/)([a-zA-Z0-9_-]{11})(?:[?&#/]|$)/i);
    if (m) ytId = m[1];
  }
  if (!ytId || !/^[a-zA-Z0-9_-]{11}$/.test(ytId)) {
    return sendV1Error(res, 'INVALID_YOUTUBE_ID', 'Mã video hoặc link YouTube không hợp lệ (cần đúng 11 ký tự YouTube ID).', 400);
  }
  try {
    const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ytId}`)}&format=json`;
    const oRes = await fetch(oembedUrl, {
      headers: { Accept: 'application/json', 'User-Agent': 'KidsAcademyPro/20.0' },
      signal: AbortSignal.timeout(4500)
    });
    if (oRes.status === 401 || oRes.status === 403) {
      return sendV1Error(res, 'EMBED_DISABLED', 'Chủ kênh YouTube đã tắt quyền nhúng phát trực tiếp cho video này.', 422);
    }
    if (oRes.status === 404 || oRes.status === 400) {
      return sendV1Error(res, 'VIDEO_NOT_FOUND', 'Không tìm thấy video YouTube này.', 404);
    }
    if (!oRes.ok) {
      return sendV1Error(res, 'UPSTREAM_ERROR', `YouTube oEmbed phản hồi lỗi HTTP ${oRes.status}.`, 502);
    }
    const meta = await oRes.json();
    return sendV1Success(res, {
      youtubeId: ytId,
      title: String(meta?.title || '').slice(0, 300),
      authorName: String(meta?.author_name || '').slice(0, 160),
      authorUrl: String(meta?.author_url || '').slice(0, 300),
      thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
      width: Number(meta?.width) || 480,
      height: Number(meta?.height) || 270,
      embeddable: true,
      captionsAvailable: false,
      captionsNote: 'YouTube giới hạn trích xuất phụ đề tự động từ máy chủ. Bạn có thể mở "Hiện bản chép lời" trên YouTube rồi dán vào Studio, tải file .SRT/.VTT, hoặc bật micro thu âm chuyển chữ trực tiếp.'
    });
  } catch (err) {
    return sendV1Error(res, 'UPSTREAM_ERROR', err?.name === 'TimeoutError' ? 'Quá thời gian chờ YouTube oEmbed.' : 'Không thể kết nối YouTube để lấy thông tin video.', 502);
  }
});

// Full YouTube subtitle extraction + bilingual auto-translation (mirrors Cloudflare Worker)
app.all('/api/v1/video/extract', async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return sendV1Error(res, 'METHOD_NOT_ALLOWED', 'Method Not Allowed', 405);
  }
  const rawUrlOrId = String(
    req.method === 'GET' ? req.query.id || req.query.url || '' : req.body?.urlOrId || req.body?.url || req.body?.id || ''
  ).trim();
  const sourceLang = String(req.method === 'GET' ? req.query.sourceLang || 'auto' : req.body?.sourceLang || 'auto').slice(0, 12);
  const targetLang = String(req.method === 'GET' ? req.query.targetLang || 'vi' : req.body?.targetLang || 'vi').slice(0, 12);
  const result = await extractAndTranslateYouTubeVideo(rawUrlOrId, { sourceLang, targetLang, maxLines: 120 });
  if (!result.ok) {
    return sendV1Error(res, result.code || 'EXTRACT_FAILED', result.error, result.status || 400);
  }
  return sendV1Success(res, result.data);
});

app.post('/api/v1/video/translate', async (req, res) => {
  const rawLines = Array.isArray(req.body?.lines) ? req.body.lines : [];
  if (rawLines.length === 0) {
    return sendV1Error(res, 'EMPTY_LINES', 'Chưa có dòng văn bản nào để dịch.', 400);
  }
  const sourceLang = String(req.body?.sourceLang || 'auto').slice(0, 12);
  const targetLang = String(req.body?.targetLang || 'vi').slice(0, 12);
  const translated = await translateVideoLinesBatch(rawLines, { sourceLang, targetLang, maxLines: 120 });
  return sendV1Success(res, translated);
});

app.post('/api/v1/video/transcribe', async (_req, res) => {
  return sendV1Error(
    res,
    'WHISPER_UNAVAILABLE',
    'Chế độ dev cục bộ chưa có Cloudflare Workers AI Whisper; hãy dùng bản Live Production hoặc bật micro thu âm chuyển chữ trực tiếp.',
    501
  );
});

app.all('/api/v1/video/word', async (req, res) => {
  const word = String(req.method === 'GET' ? req.query.word || '' : req.body?.word || '').trim();
  const sourceLang = String(req.method === 'GET' ? req.query.sourceLang || 'auto' : req.body?.sourceLang || 'auto').slice(0, 12);
  const targetLang = String(req.method === 'GET' ? req.query.targetLang || 'vi' : req.body?.targetLang || 'vi').slice(0, 12);
  const out = await lookupInstantWord(word, { sourceLang, targetLang });
  if (!out.ok) return sendV1Error(res, 'EMPTY_WORD', out.error || 'Chưa có từ cần tra cứu.', 400);
  return sendV1Success(res, out);
});

// 1,000 Daily-Life Scenarios backed directly by real SQLite DB (`data/daily_scenarios.sqlite`)
app.get('/api/v1/scenarios/themes', (req, res) => {
  try {
    const db = openScenariosDb();
    return res.json(listLocalScenarioThemes(db, req.user?.id || ''));
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi CSDL tình huống', 500);
  }
});

app.get('/api/v1/scenarios/ai-roleplay/profiles', (_req, res) => {
  try {
    return res.json({ ok: true, profiles: listAllRoleplayProfiles() });
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_ROLEPLAY_ERROR', err?.message || 'Lỗi tải chủ đề đối thoại', 500);
  }
});

app.post('/api/v1/scenarios/ai-roleplay', async (req, res) => {
  try {
    const out = await generateLiveRoleplayTurn(req.body || {}, null);
    return res.status(out.ok ? 200 : 400).json(out);
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_ROLEPLAY_ERROR', err?.message || 'Lỗi đối thoại AI theo chủ đề', 500);
  }
});

// Optional local cloud Whisper bridge when running Express locally with Cloudflare AI / Groq / OpenAI env keys
function buildLocalSpeechAiEnv() {
  const cfAccount = String(process.env.CLOUDFLARE_ACCOUNT_ID || '').trim();
  const cfToken = String(process.env.CLOUDFLARE_API_TOKEN || '').trim();
  if (cfAccount && cfToken) {
    return {
      AI: {
        async run(model, input) {
          const resp = await fetch(
            `https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(cfAccount)}/ai/run/${model}`,
            {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${cfToken}`,
                'Content-Type': 'application/json'
              },
              body: JSON.stringify(input)
            }
          );
          if (!resp.ok) throw new Error(`CF_AI_${resp.status}`);
          const data = await resp.json();
          return data?.result || data;
        }
      }
    };
  }
  return null;
}

app.post('/api/v1/scenarios/speech-score', async (req, res) => {
  try {
    const out = await transcribeAndScoreSpeech(req.body || {}, buildLocalSpeechAiEnv());
    return res.status(out.ok ? 200 : (out.status || 400)).json(out);
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_SPEECH_ERROR', err?.message || 'Lỗi chấm điểm phát âm', 500);
  }
});

app.get('/api/v1/scenarios/saved-words', (req, res) => {
  try {
    const db = openScenariosDb();
    const uid = req.user?.id || '';
    const rows = uid
      ? db.prepare('SELECT word_zh, pinyin, meaning_vi, hsk_level, scenario_id, created_at FROM user_scenario_saved_words WHERE user_id = ? ORDER BY created_at DESC LIMIT 300').all(uid)
      : [];
    return res.json({
      ok: true,
      words: rows.map((w) => ({ zh: w.word_zh, pinyin: w.pinyin, vi: w.meaning_vi, hsk: w.hsk_level, scenarioId: w.scenario_id, createdAt: w.created_at }))
    });
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi CSDL từ đã lưu', 500);
  }
});

app.post('/api/v1/scenarios/saved-words', (req, res) => {
  try {
    const db = openScenariosDb();
    const out = toggleLocalScenarioSavedWord(db, req.user?.id || 'local_user', req.body || {});
    return res.status(out.ok ? 200 : (out.status || 400)).json(out);
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi lưu từ vựng', 500);
  }
});

app.get('/api/v1/scenarios', (req, res) => {
  try {
    const db = openScenariosDb();
    return res.json(
      queryLocalScenarios(db, {
        userId: req.user?.id || '',
        theme: String(req.query.theme || ''),
        hsk: Number(req.query.hsk || 0),
        q: String(req.query.q || ''),
        favoriteOnly: req.query.favorite === '1' || req.query.favorite === 'true',
        page: Number(req.query.page || 1),
        limit: Number(req.query.limit || 20)
      })
    );
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi truy vấn tình huống', 500);
  }
});

app.post('/api/v1/scenarios/:id/progress', (req, res) => {
  try {
    const db = openScenariosDb();
    const out = recordLocalScenarioProgress(db, req.user?.id || 'local_user', req.params.id, req.body || {});
    return res.status(out.ok ? 200 : (out.status || 400)).json(out);
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi lưu tiến độ tình huống', 500);
  }
});

app.get('/api/v1/scenarios/:id', (req, res) => {
  try {
    const db = openScenariosDb();
    const out = getLocalScenarioById(db, req.params.id, req.user?.id || '');
    return res.status(out.ok ? 200 : (out.status || 404)).json(out);
  } catch (err) {
    return sendV1Error(res, 'SCENARIOS_DB_ERROR', err?.message || 'Lỗi tải chi tiết tình huống', 500);
  }
});

// Same-origin strictly allowlisted proxy for Xenova/mms-tts-vie (mirrors Cloudflare Worker)
const ALLOWED_VI_TTS_MODEL_FILES = new Set([
  'config.json',
  'tokenizer.json',
  'tokenizer_config.json',
  'vocab.json',
  'added_tokens.json',
  'special_tokens_map.json',
  'quantize_config.json',
  'onnx/model_quantized.onnx'
]);

app.use('/api/v1/tts-model/Xenova/mms-tts-vie/resolve/main', async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendV1Error(res, 'METHOD_NOT_ALLOWED', 'Method Not Allowed', 405);
  }
  const relFile = String(req.path || '').replace(/^\/+/, '');
  if (!ALLOWED_VI_TTS_MODEL_FILES.has(relFile)) {
    return sendV1Error(res, 'NOT_FOUND', 'Model file not found', 404);
  }
  try {
    const upRes = await fetch(`https://huggingface.co/Xenova/mms-tts-vie/resolve/main/${relFile}`, {
      method: req.method,
      redirect: 'follow',
      headers: { 'User-Agent': 'KidsAcademyPro/20.0' }
    });
    if (!upRes.ok) {
      return sendV1Error(res, 'UPSTREAM_ERROR', `Upstream HTTP ${upRes.status}`, upRes.status === 404 ? 404 : 502);
    }
    res.setHeader(
      'Content-Type',
      upRes.headers.get('content-type') || (relFile.endsWith('.json') ? 'application/json; charset=utf-8' : 'application/octet-stream')
    );
    const cl = upRes.headers.get('content-length');
    if (cl) res.setHeader('Content-Length', cl);
    res.setHeader('Cache-Control', 'public, max-age=604800, immutable');
    if (req.method === 'HEAD') return res.status(200).end();
    const buf = Buffer.from(await upRes.arrayBuffer());
    return res.status(200).send(buf);
  } catch (err) {
    return sendV1Error(res, 'UPSTREAM_ERROR', err?.message || 'Model proxy fetch failed', 502);
  }
});

// Authenticated Cloud Neural TTS stub (local Express uses browser Web Speech API; Worker uses Deepgram Aura-2)
const ALLOWED_ZH_CLOUD_VOICES = {
  zh_cn_yunjian: 'zh-CN',
  zh_cn_yunxi: 'zh-CN',
  zh_cn_yunyang: 'zh-CN',
  zh_cn_yunxia: 'zh-CN',
  zh_cn_xiaoxiao: 'zh-CN',
  zh_cn_xiaoyi: 'zh-CN',
  zh_cn_xiaochen: 'zh-CN',
  zh_tw_hsiaochen: 'zh-TW',
  zh_tw_yunjhe: 'zh-TW'
};

app.post('/api/v1/tts/speak', async (req, res) => {
  const text = String(req.body?.text || '').replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 420);
  const voiceId = String(req.body?.voiceId || '').trim();
  if (!text) return sendV1Error(res, 'INVALID_INPUT', 'Thiếu nội dung văn bản cần đọc.', 400);
  if (ALLOWED_ZH_CLOUD_VOICES[voiceId]) {
    const lang = ALLOWED_ZH_CLOUD_VOICES[voiceId];
    try {
      const clauses = text.match(/[^，。！？；,.!?;]+[，。！？；,.!?;]?/g) || [text];
      const chunks = [];
      let cur = '';
      for (const cl of clauses) {
        if ((cur + cl).length <= 155) cur += cl;
        else { if (cur) chunks.push(cur.trim()); cur = cl.slice(0, 155); }
      }
      if (cur.trim()) chunks.push(cur.trim());
      const bufs = [];
      for (const ch of chunks.slice(0, 4)) {
        let chunkBuf = null;
        try {
          const gUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(ch)}`;
          const gRes = await fetch(gUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://translate.google.com/' }
          });
          if (gRes.ok) {
            const b = Buffer.from(await gRes.arrayBuffer());
            if (b.byteLength >= 64) chunkBuf = b;
          }
        } catch {}
        if (!chunkBuf) {
          const yUrl = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(ch)}&le=zh`;
          const yRes = await fetch(yUrl, {
            headers: { 'User-Agent': 'Mozilla/5.0', Referer: 'https://dict.youdao.com/' }
          });
          if (!yRes.ok) throw new Error(`HTTP ${yRes.status}`);
          const b = Buffer.from(await yRes.arrayBuffer());
          if (b.byteLength < 64) throw new Error('EMPTY_AUDIO');
          chunkBuf = b;
        }
        bufs.push(chunkBuf);
      }
      const merged = Buffer.concat(bufs);
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('X-TTS-Model', 'cloud-mandarin-mp3');
      res.setHeader('X-TTS-Speaker', lang);
      res.setHeader('X-TTS-Native-Actor', 'false');
      return res.status(200).send(merged);
    } catch (err) {
      return sendV1Error(res, 'ZH_TTS_FAILED', `Không thể tổng hợp giọng Trung đám mây: ${err.message}`, 502);
    }
  }
  return sendV1Error(res, 'CLOUD_TTS_UNAVAILABLE', 'Cloud Neural TTS tiếng Anh chỉ chạy trên Cloudflare Workers AI. Trình duyệt sẽ tự dùng giọng Web Speech API.', 501);
});

// Lightweight analytics ingestion endpoint (parity with Worker)
app.post('/api/analytics/events', telemetryRateLimiter, (req, res) => {
  return sendV1Success(res, { accepted: true, receivedAt: new Date().toISOString() });
});

// ----------------------------------------------------
// V5.0 LEARNER PLAN & PROGRESS ENDPOINTS
// ----------------------------------------------------
app.get('/api/v1/learners/:id/today-plan', requireLearnerAccess((req) => req.params.id), async (req, res) => {
  try {
    const progress = await readKidsProgress();
    const plan = {
      learnerId: req.params.id,
      date: new Date().toISOString().split('T')[0],
      streakDays: Number(progress.streak || 7),
      dailyTargetMinutes: 15,
      completedMinutes: 10,
      newWordsCount: 10,
      recommendedLevel: 'L1',
      starsBalance: progress.stars || 120,
      unlockedLevels: progress.unlockedLevels || { L1: true }
    };
    return sendV1Success(res, plan);
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// GET Kids English Progress (V1 & Legacy)
app.get('/api/v1/kids/progress', async (req, res) => {
  try {
    const progress = await readKidsProgress();
    sendV1Success(res, progress);
  } catch (error) {
    sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});
app.get('/api/kids/progress', async (req, res) => {
  try {
    const progress = await readKidsProgress();
    res.json({ success: true, progress });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST Update Kids English Progress (V1 & Legacy)
app.post('/api/v1/kids/progress', async (req, res) => {
  try {
    const result = await writeKidsProgress(req.body);
    sendV1Success(res, result);
  } catch (error) {
    sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

// Full-Account Cross-Device Vault Sync (V1)
const userVaultMemoryStore = new Map();
const SERVER_BLOCKED_VAULT_KEYS = new Set([
  'v5_auth_token',
  'v5_user_info',
  'kids_authenticated',
  'kids_gemini_api_key_v1',
  'kids_admin_password',
  'kids_registered_users_v1',
  'kids_child_lock_pin',
  'kids_device_id_v1',
  'kids_remembered_login_v1'
]);

function resolveVaultUser(req) {
  const u = req.user;
  if (u && (u.id || u.userId || u.sub)) {
    return { ...u, id: String(u.id || u.userId || u.sub) };
  }
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7).trim() : '';
  if (!token) return null;
  try {
    const verified = verifyAuthToken(token);
    if (verified && (verified.id || verified.userId || verified.sub)) {
      return { ...verified, id: String(verified.id || verified.userId || verified.sub) };
    }
  } catch { }
  return null;
}

app.get('/api/v1/user/vault', (req, res) => {
  const vaultUser = resolveVaultUser(req);
  if (!vaultUser) return sendV1Error(res, 'UNAUTHORIZED', 'Unauthorized', 401);
  const since = Number(req.query.since || 0);
  const userMap = userVaultMemoryStore.get(vaultUser.id) || new Map();
  const entries = [];
  for (const [key, entry] of userMap.entries()) {
    if (!isVaultKeyAllowedForUser(key, vaultUser)) continue;
    if (since > 0 && entry.updatedAt <= since) continue;
    entries.push({ key, ...entry });
  }
  entries.sort((a, b) => a.updatedAt - b.updatedAt);
  sendV1Success(res, { entries, serverTime: Date.now() });
});

const handleExpressVaultSync = (req, res) => {
  const vaultUser = resolveVaultUser(req);
  if (!vaultUser) return sendV1Error(res, 'UNAUTHORIZED', 'Unauthorized', 401);
  const changes = Array.isArray(req.body?.changes) ? req.body.changes : [];
  let userMap = userVaultMemoryStore.get(vaultUser.id);
  if (!userMap) {
    userMap = new Map();
    userVaultMemoryStore.set(vaultUser.id, userMap);
  }
  const now = Date.now();
  let applied = 0;
  const conflicts = [];
  for (const item of changes.slice(0, 500)) {
    if (!item || typeof item.key !== 'string') continue;
    const key = item.key.trim();
    if (!isVaultKeyAllowedForUser(key, vaultUser) || SERVER_BLOCKED_VAULT_KEYS.has(key)) continue;
    const clientUpdatedAt = Math.min(Number(item.updatedAt) || now, now + 60000);
    const deleted = Boolean(item.deleted);
    const value = deleted ? null : (typeof item.value === 'string' ? item.value : JSON.stringify(item.value ?? null));
    if (value && value.length > 512000) continue;
    const existing = userMap.get(key);
    const existingTs = existing ? Number(existing.updatedAt) || 0 : 0;
    if (existing && existingTs > clientUpdatedAt + 3000) {
      conflicts.push({ key, ...existing });
      continue;
    }
    const effectiveTs = Math.max(now, existingTs + 1);
    userMap.set(key, { value, deleted, updatedAt: effectiveTs });
    applied += 1;
  }
  sendV1Success(res, { applied, conflicts, serverTime: Date.now() });
};
app.post('/api/v1/user/vault', handleExpressVaultSync);
app.put('/api/v1/user/vault', handleExpressVaultSync);
app.post('/api/v1/user/vault/sync', handleExpressVaultSync);
app.post('/api/kids/progress', async (req, res) => {
  try {
    const result = await writeKidsProgress(req.body);
    res.json({ success: true, progress: result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Course Levels
app.get('/api/v1/levels', async (req, res) => {
  try {
    const levels = await getCourseLevels();
    sendV1Success(res, levels);
  } catch (error) {
    sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});
app.get('/api/levels', async (req, res) => {
  try {
    const levels = await getCourseLevels();
    res.json({ success: true, levels });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Vocabulary Search
app.get('/api/v1/vocabulary', async (req, res) => {
  try {
    const { q, level, limit } = req.query;
    const safeLimit = Math.max(1, Math.min(500, parseInt(limit, 10) || 50));
    const words = await searchVocabulary(q || '', level || null, safeLimit);
    sendV1Success(res, words, { total: words.length });
  } catch (error) {
    sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});
app.get('/api/vocabulary', async (req, res) => {
  try {
    const { q, level, limit } = req.query;
    const safeLimit = Math.max(1, Math.min(500, parseInt(limit, 10) || 50));
    const words = await searchVocabulary(q || '', level || null, safeLimit);
    res.json({ success: true, count: words.length, vocabulary: words });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Full Vocabulary Excel File (Resolved reliably from module __dirname)
app.get(['/api/v1/vocabulary/excel', '/Kids_English_Vocabulary_Full_Database.xlsx'], (req, res) => {
  const filePath = path.resolve(__dirname, '../data/Kids_English_Vocabulary_Full_Database.xlsx');
  if (!fs.existsSync(filePath)) {
    return sendV1Error(res, 'NOT_FOUND', 'Tệp Excel cơ sở dữ liệu từ vựng không tồn tại trên máy chủ.', 404);
  }
  return res.download(filePath, 'Kids_English_Vocabulary_Full_Database.xlsx');
});

// ----------------------------------------------------
// V20.0 QUIZ AUTHORITATIVE ENDPOINTS
// ----------------------------------------------------
app.post('/api/v1/quiz-attempts/complete', async (req, res) => {
  try {
    const attemptData = { ...req.body, learnerId: req.user.id || 'minh_anh' };
    const result = await recordQuizAttempt(attemptData);
    return sendV1Success(res, result);
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// ----------------------------------------------------
// V5.0 AI PRONUNCIATION ASSESSMENT ENGINE (ZERO COST API KEY - BRD 200 SECTIONS)
// ----------------------------------------------------
app.post('/api/v1/pronunciation/analyze', async (req, res) => {
  try {
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const { studentId, vocabularyWord, profileCode, audioBase64, assignmentId, submissionId } = body;
    const authorizedStudentId = req.user.role === 'admin' || req.user.role === 'parent'
      ? (studentId || req.user.id || 'STU_000001')
      : (req.user.id || 'STU_000001');
    let audioBuffer = null;

    if (audioBase64 !== undefined && audioBase64 !== null) {
      if (typeof audioBase64 !== 'string') {
        return sendV1Error(res, 'INVALID_AUDIO', 'Dữ liệu âm thanh audioBase64 phải là chuỗi Base64 hợp lệ.', 400);
      }
      const cleanBase64 = audioBase64.replace(/^data:.*?;base64,/, '');
      audioBuffer = Buffer.from(cleanBase64, 'base64');
    }

    const result = await analyzePronunciationAttempt({
      studentId: authorizedStudentId,
      vocabularyWord: vocabularyWord || 'Elephant',
      audioBuffer,
      profileCode: profileCode || 'KID_STANDARD',
      assignmentId,
      submissionId
    });

    if (result.status && result.status.startsWith('RETRY_')) {
      return sendV1Error(res, result.errorCode, result.userMessage, 400, result);
    }

    return sendV1Success(res, result);
  } catch (err) {
    return sendV1Error(res, 'SCORING_FAILED', err.message, 500);
  }
});

app.get('/api/v1/pronunciation/students/:studentId/attempts', requireLearnerAccess((req) => req.params.studentId), (req, res) => {
  try {
    const { word } = req.query;
    const attempts = getStudentWordAttempts(req.params.studentId, word || '');
    return sendV1Success(res, { attempts, total: attempts.length });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

app.get('/api/v1/pronunciation/students/:studentId/weak-phonemes', requireLearnerAccess((req) => req.params.studentId), (req, res) => {
  try {
    const summary = getStudentWeakPhonemesSummary(req.params.studentId);
    return sendV1Success(res, { weakPhonemes: summary, total: summary.length });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// POST Kids Sync Batch Queue (Idempotent V1 & Legacy)
app.post('/api/v1/sync/batch', async (req, res) => {
  try {
    const batchItem = req.body;
    const result = await processSyncBatch(req.user.id, batchItem);
    return sendV1Success(res, result);
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});
app.post('/api/kids/sync_batch', async (req, res) => {
  try {
    const batchItem = req.body;
    const result = await processSyncBatch(req.user.id, batchItem);
    res.json({ success: true, ...result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ----------------------------------------------------
// V7.0 REALTIME FULL SYSTEM DB SYNC API (GET & POST)
// ----------------------------------------------------
let memoryFullAdminStore = {
  usersList: [
    { id: 'usr_01', username: 'minh_anh', displayName: 'Bé Minh Anh', email: 'minhanh@kidsenglish.edu.vn', role: 'student', age: 6, ageGroup: '3-6', stars: 150, level: 'L1', streak: 12, parentPhone: '0901234567', pinCode: '1234', status: 'active' },
    { id: 'usr_02', username: 'parent_user', displayName: 'Phụ Huynh Bé Minh Anh', email: 'parent@kidsenglish.edu.vn', role: 'parent', age: 34, ageGroup: '16+', stars: 0, level: 'L1', streak: 0, parentPhone: '0901234567', pinCode: '8888', status: 'active' },
    { id: 'usr_03', username: 'bao_nguyen', displayName: 'Bảo Nguyễn (Super Admin)', email: 'baonguyen@kidsenglish.edu.vn', role: 'admin', age: 28, ageGroup: '16+', stars: 9999, level: 'L6', streak: 100, parentPhone: '0988888888', pinCode: '9999', status: 'active' }
  ],
  lessonsList: [
    { id: 'les_01', unitId: 'U01', level: 'L1', title: 'Unit 1: Colors & Shapes', ageGroup: '3-6', wordCount: 10, passingScore: 80, status: 'PUBLISHED', version: 'v1.2' }
  ],
  homeworkList: [
    { id: 'hw_01', studentName: 'Bé Minh Anh', level: 'L1', assignment: 'Ghi âm 5 từ vựng màu sắc', audioUrl: 'demo_audio_01.mp3', submittedAt: '2026-08-17T10:00:00Z', score: 95, feedback: 'Phát âm rất chuẩn ⭐', status: 'graded' }
  ]
};

app.get('/api/v1/admin/sync/full', async (req, res) => {
  try {
    const vocabList = await searchVocabulary('', null, 1000);
    return sendV1Success(res, {
      vocabulary: vocabList || [],
      users: memoryFullAdminStore.usersList,
      lessons: memoryFullAdminStore.lessonsList,
      homework: memoryFullAdminStore.homeworkList,
      serverTime: new Date().toISOString(),
      status: 'HEALTHY'
    });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

app.post('/api/v1/admin/sync/full', async (req, res) => {
  try {
    const { users, lessons, homework } = req.body || {};
    if (users) memoryFullAdminStore.usersList = users;
    if (lessons) memoryFullAdminStore.lessonsList = lessons;
    if (homework) memoryFullAdminStore.homeworkList = homework;

    return sendV1Success(res, {
      syncedAt: new Date().toISOString(),
      status: 'PERSISTED'
    });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// ----------------------------------------------------
// V7.0 ADMIN GRANULAR COURSE & LEVEL LOCK CONTROLS
// ----------------------------------------------------
app.get('/api/v1/admin/learners/:id/levels', async (req, res) => {
  try {
    const progress = await readKidsProgress();
    return sendV1Success(res, {
      learnerId: req.params.id,
      unlockedLevels: progress.unlockedLevels || { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true, BIO: true, COLOR: true, NUM: true },
      overrideAutoProgression: progress.overrideAutoProgression || false,
      updatedAt: progress.updatedAt || new Date().toISOString()
    });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

app.post('/api/v1/admin/learners/:id/levels', async (req, res) => {
  try {
    const { id } = req.params;
    const { unlockedLevels, overrideAutoProgression } = req.body || {};
    if (!unlockedLevels || typeof unlockedLevels !== 'object') {
      return sendV1Error(res, 'INVALID_INPUT', 'Dữ liệu unlockedLevels không hợp lệ!');
    }
    const updated = await updateLearnerLevelLockStatus(id, unlockedLevels, overrideAutoProgression);
    return sendV1Success(res, updated);
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// Web Push Subscription Endpoint
app.post('/api/v1/push/subscriptions', async (req, res) => {
  try {
    if (!isMinhAnhPlannerAccount(req.user)) {
      return sendV1Error(res, 'FORBIDDEN', 'Tính năng Kế hoạch & Push chỉ dành riêng cho tài khoản Nguyễn Ngọc Minh Anh.', 403);
    }
    const subscription = req.body;
    const result = await registerPushSubscription(req.user.id, subscription);
    return sendV1Success(res, result);
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

// ----------------------------------------------------
// V6.0 LONGMAN & FREE DICTIONARY API PROXY ENDPOINTS
// ----------------------------------------------------
const dictionaryCache = new Map();
const MAX_DICTIONARY_CACHE = 500;

async function fetchFromDictionaryApi(word) {
  const cleanWord = String(word || '').trim().toLowerCase().slice(0, 64);
  if (!cleanWord || !/^[a-z0-9\s'-]+$/i.test(cleanWord)) return null;

  if (dictionaryCache.has(cleanWord)) {
    return dictionaryCache.get(cleanWord);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 5000);
  try {
    const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanWord)}`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    if (response.ok) {
      const data = await response.json();
      if (Array.isArray(data) && data.length > 0) {
        const entry = data[0];
        const phonetics = entry.phonetics || [];
        const phoneticText = entry.phonetic || phonetics.find(p => p.text)?.text || `/${cleanWord}/`;

        let rawAudio = phonetics.find(p => p.audio && p.audio.length > 0)?.audio || '';
        if (rawAudio.startsWith('//')) {
          rawAudio = `https:${rawAudio}`;
        } else if (!rawAudio && cleanWord) {
          rawAudio = `https://api.dictionaryapi.dev/media/pronunciations/en/${cleanWord}-us.mp3`;
        }

        const meanings = (entry.meanings || []).map(m => ({
          partOfSpeech: m.partOfSpeech || 'noun',
          definitions: (m.definitions || []).map(d => ({
            definition: d.definition || '',
            example: d.example || '',
            synonyms: d.synonyms || [],
            antonyms: d.antonyms || []
          }))
        }));

        const primaryDefinition = meanings[0]?.definitions[0]?.definition || '';
        const primaryExample = meanings[0]?.definitions[0]?.example || `Look at the ${cleanWord}!`;
        const primaryPartOfSpeech = meanings[0]?.partOfSpeech || 'noun';

        const parsed = {
          word: entry.word || cleanWord,
          phonetic: phoneticText,
          phonetics: phonetics.map(p => ({
            text: p.text || phoneticText,
            audio: p.audio ? (p.audio.startsWith('//') ? `https:${p.audio}` : p.audio) : ''
          })),
          audio: rawAudio,
          partOfSpeech: primaryPartOfSpeech,
          definition: primaryDefinition,
          example: primaryExample,
          meanings,
          origin: entry.origin || '',
          status: 'ready',
          provenance: 'FREE_DICTIONARY_LONGMAN_API_V2'
        };

        if (dictionaryCache.size >= MAX_DICTIONARY_CACHE) {
          const oldestKey = dictionaryCache.keys().next().value;
          if (oldestKey) dictionaryCache.delete(oldestKey);
        }
        dictionaryCache.set(cleanWord, parsed);
        return parsed;
      }
    }
  } catch (err) {
    console.warn(`Dictionary API fetch error for "${cleanWord}":`, err.message);
  } finally {
    clearTimeout(timeoutId);
  }

  // Fallback if offline or API unavailable
  const fallbackObj = {
    word: cleanWord,
    phonetic: `/${cleanWord}/`,
    phonetics: [{ text: `/${cleanWord}/`, audio: `https://api.dictionaryapi.dev/media/pronunciations/en/${cleanWord}-us.mp3` }],
    audio: `https://api.dictionaryapi.dev/media/pronunciations/en/${cleanWord}-us.mp3`,
    partOfSpeech: 'noun',
    definition: `Standard English definition for ${cleanWord}`,
    example: `The ${cleanWord} is an important vocabulary word.`,
    meanings: [{
      partOfSpeech: 'noun',
      definitions: [{ definition: `Definition of ${cleanWord}`, example: `Example sentence for ${cleanWord}` }]
    }],
    status: 'fallback',
    provenance: 'SMART_KIDS_DICTIONARY_FALLBACK'
  };

  return fallbackObj;
}

app.get('/api/v1/content/dictionary/lookup', async (req, res) => {
  const word = req.query.word;
  if (!word) {
    return sendV1Error(res, 'INVALID_INPUT', 'Missing word parameter');
  }
  const result = await fetchFromDictionaryApi(word);
  return sendV1Success(res, result);
});

app.get('/api/dictionary/lookup', async (req, res) => {
  const word = req.query.word;
  if (!word) {
    return res.status(400).json({ error: 'Missing word parameter' });
  }
  const result = await fetchFromDictionaryApi(word);
  return res.json({ success: true, ...result });
});

// ----------------------------------------------------
// V6.0 EXCEL IMPORT ENGINE API ENDPOINTS (SECTION 38 SPEC)
// ----------------------------------------------------

// 1. GET Download Official V6 Excel Template
app.get('/api/v1/admin/import-templates/kids-english', (req, res) => {
  try {
    const buffer = generateV6ExcelTemplate();
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="Kids_English_V6_Excel_Import_Template_Full_Data.xlsx"');
    return res.send(buffer);
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// 2. POST Upload XLSX File & Create Import Job
app.post('/api/v1/admin/imports/excel', async (req, res) => {
  try {
    let fileBuffer;
    let fileName = 'Kids_English_Import.xlsx';

    if (req.body && req.body.fileBase64) {
      const base64Data = req.body.fileBase64.replace(/^data:.*?;base64,/, '');
      fileBuffer = Buffer.from(base64Data, 'base64');
      if (req.body.fileName) fileName = req.body.fileName;
    } else if (Buffer.isBuffer(req.body)) {
      fileBuffer = req.body;
    } else {
      return sendV1Error(res, 'E_FILE_TYPE', 'Vui lòng cung cấp tệp Excel dạng Base64 hoặc Binary Buffer!');
    }

    const job = await parseAndCreateImportJob(fileBuffer, fileName, req.user);
    return sendV1Success(res, {
      job_id: job.id,
      file_name: job.file_name,
      file_hash: job.fileHash,
      state: job.state,
      is_file_already_imported: job.isFileAlreadyImported,
      config: job.config,
      created_at: job.created_at
    });
  } catch (err) {
    return sendV1Error(res, 'E_FILE_TYPE', err.message, 400);
  }
});

// 3. POST Pre-Check / Re-Check Dry Run
app.post('/api/v1/admin/imports/:id/check', async (req, res) => {
  try {
    const revisionData = await executeImportCheck(req.params.id);
    return sendV1Success(res, {
      job_id: req.params.id,
      ...revisionData
    });
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// 4. GET Import Job Summary
app.get('/api/v1/admin/imports/:id', (req, res) => {
  const job = getImportJob(req.params.id);
  if (!job) return sendV1Error(res, 'NOT_FOUND', `Import job "${req.params.id}" không tồn tại!`, 404);

  const latestRev = job.checkRevisions[job.checkRevisions.length - 1] || null;
  return sendV1Success(res, {
    job_id: job.id,
    file_name: job.file_name,
    file_hash: job.fileHash,
    state: job.state,
    latest_check_revision: job.latest_check_revision,
    summary: latestRev ? latestRev.summary : null,
    can_commit: latestRev ? latestRev.can_commit : false,
    created_at: job.created_at,
    committed_at: job.committed_at || null
  });
});

// 5. GET Filtered Row Results
app.get('/api/v1/admin/imports/:id/rows', (req, res) => {
  const job = getImportJob(req.params.id);
  if (!job) return sendV1Error(res, 'NOT_FOUND', `Import job "${req.params.id}" không tồn tại!`, 404);

  const statusFilter = req.query.status;
  const entityFilter = req.query.entity;
  const latestRev = job.checkRevisions[job.checkRevisions.length - 1];

  if (!latestRev) return sendV1Success(res, { rows: [], total: 0 });

  let rows = latestRev.rowResults;
  if (statusFilter) {
    rows = rows.filter((r) => r.row_status === statusFilter);
  }
  if (entityFilter) {
    rows = rows.filter((r) => r.entity_type === entityFilter);
  }

  return sendV1Success(res, { rows, total: rows.length });
});

// 6. GET Single Row Details & Diff
app.get('/api/v1/admin/imports/:id/rows/:rowId', (req, res) => {
  const job = getImportJob(req.params.id);
  if (!job) return sendV1Error(res, 'NOT_FOUND', `Import job "${req.params.id}" không tồn tại!`, 404);

  const latestRev = job.checkRevisions[job.checkRevisions.length - 1];
  if (!latestRev) return sendV1Error(res, 'NOT_FOUND', 'Chưa có kết quả check nào!', 404);

  const row = latestRev.rowResults.find((r) => r.row_id === req.params.rowId);
  if (!row) return sendV1Error(res, 'NOT_FOUND', `Dòng "${req.params.rowId}" không tồn tại!`, 404);

  return sendV1Success(res, { row });
});

// 7. POST Commit READY_INSERT Rows
app.post('/api/v1/admin/imports/:id/commit', async (req, res) => {
  try {
    const result = await commitImportJob(req.params.id, req.user);
    return sendV1Success(res, result);
  } catch (err) {
    return sendV1Error(res, 'E_IMPORT_RACE_CONFLICT', err.message, 400);
  }
});

// 8. POST Rollback Imported Job
app.post('/api/v1/admin/imports/:id/rollback', async (req, res) => {
  try {
    const reason = req.body?.reason || 'Admin Yêu Cầu Rollback';
    const result = await rollbackImportJob(req.params.id, reason);
    return sendV1Success(res, result);
  } catch (err) {
    return sendV1Error(res, 'E_ROLLBACK_BLOCKED', err.message, 400);
  }
});

// 9. GET Download Annotated Report Excel
app.get('/api/v1/admin/imports/:id/report.xlsx', (req, res) => {
  try {
    const buffer = generateImportReportExcel(req.params.id);
    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="Import_Report_${req.params.id}.xlsx"`);
    return res.send(buffer);
  } catch (err) {
    return sendV1Error(res, 'SERVER_ERROR', err.message, 500);
  }
});

// GET Database Statistics
app.get('/api/db/stats', async (req, res) => {
  try {
    const { getDatabaseStats } = await import('./store.js');
    const stats = await getDatabaseStats();
    res.json({ success: true, stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Audit Logs
app.get('/api/db/audit-logs', async (req, res) => {
  try {
    const { getAuditLogs } = await import('./store.js');
    const logs = await getAuditLogs(100);
    res.json({ success: true, count: logs.length, logs });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET Trash Can Items
app.get('/api/db/trash', async (req, res) => {
  try {
    const { getTrashCanItems } = await import('./store.js');
    const items = await getTrashCanItems();
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET All Vocabulary (Admin / Full Data)
app.get('/api/vocabulary/all', async (req, res) => {
  try {
    const { searchVocabulary } = await import('./store.js');
    const items = await searchVocabulary('', null, 1000);
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST Create Vocabulary Item (Requires Admin Role)
app.post('/api/vocabulary', requireRole('admin'), async (req, res) => {
  try {
    const { createVocabularyItem } = await import('./store.js');
    if (!req.body?.word) {
      return sendV1Error(res, 'INVALID_INPUT', 'Thiếu từ vựng (word)!', 400);
    }
    const item = await createVocabularyItem(req.body);
    res.status(201).json({ ok: true, success: true, item });
  } catch (error) {
    res.status(500).json({ ok: false, success: false, error: error.message });
  }
});

// PUT Update Vocabulary Item (Requires Admin Role)
app.put('/api/vocabulary/:id', requireRole('admin'), async (req, res) => {
  try {
    const { updateVocabularyItem } = await import('./store.js');
    const item = await updateVocabularyItem(req.params.id, req.body || {});
    res.json({ ok: true, success: true, item });
  } catch (error) {
    res.status(500).json({ ok: false, success: false, error: error.message });
  }
});

// DELETE Vocabulary Item (Requires Admin Role)
app.delete('/api/vocabulary/:id', requireRole('admin'), async (req, res) => {
  try {
    const { deleteVocabularyItem } = await import('./store.js');
    const result = await deleteVocabularyItem(req.params.id, req.body?.reason || 'Xóa thủ công');
    res.json({ ok: true, success: true, result });
  } catch (error) {
    res.status(500).json({ ok: false, success: false, error: error.message });
  }
});

// POST Restore Vocabulary Item (Requires Admin Role)
app.post('/api/vocabulary/restore/:id', requireRole('admin'), async (req, res) => {
  try {
    const { restoreVocabularyItem } = await import('./store.js');
    const result = await restoreVocabularyItem(req.params.id);
    res.json({ ok: true, success: true, result });
  } catch (error) {
    res.status(500).json({ ok: false, success: false, error: error.message });
  }
});

// ADMIN V1 IDENTITY, SESSIONS & VAULT PARITY
app.get('/api/v1/admin/users', (_req, res) => {
  const users = adminListUsers();
  res.json({ ok: true, success: true, total: users.length, users });
});
app.post('/api/v1/admin/users', (req, res) => {
  const actor = req.user?.displayName || req.user?.username || 'Admin';
  const result = adminSaveUser(req.body || {}, actor);
  if (!result.ok) return sendV1Error(res, 'ADMIN_USER_ERROR', result.error, result.status || 400);
  res.status(req.body?.id ? 200 : 201).json({ ok: true, success: true, ...result });
});
app.put('/api/v1/admin/users', (req, res) => {
  const actor = req.user?.displayName || req.user?.username || 'Admin';
  const result = adminSaveUser(req.body || {}, actor);
  if (!result.ok) return sendV1Error(res, 'ADMIN_USER_ERROR', result.error, result.status || 400);
  res.json({ ok: true, success: true, ...result });
});
app.post('/api/v1/admin/users/:id/reset-password', (req, res) => {
  const actor = req.user?.displayName || req.user?.username || 'Admin';
  const result = adminResetUserPassword(req.params.id, req.body || {}, actor);
  if (!result.ok) return sendV1Error(res, 'ADMIN_USER_ERROR', result.error, result.status || 400);
  res.json({ ok: true, success: true, ...result });
});
app.post('/api/v1/admin/users/:id/unlock', (req, res) => {
  const result = adminUnlockUser(req.params.id);
  if (!result.ok) return sendV1Error(res, 'ADMIN_USER_ERROR', result.error, result.status || 400);
  res.json({ ok: true, success: true, ...result });
});
app.post('/api/v1/admin/users/:id/revoke-sessions', (req, res) => {
  const ok = revokeUserTokens(req.params.id, { allDevices: true });
  res.json({ ok, success: ok });
});
app.delete('/api/v1/admin/users/:id', (req, res) => {
  const result = adminDeleteUser(req.params.id);
  if (!result.ok) return sendV1Error(res, 'ADMIN_USER_ERROR', result.error, result.status || 400);
  res.json({ ok: true, success: true, ...result });
});
app.get('/api/v1/admin/sessions', (req, res) => {
  const result = adminListSessions({ userId: String(req.query.userId || ''), status: String(req.query.status || 'active') });
  res.json({ ok: true, success: true, ...result });
});
app.delete('/api/v1/admin/sessions/:sessionId', (req, res) => {
  const actor = req.user?.displayName || req.user?.username || 'Admin';
  const result = adminRevokeSession(req.params.sessionId, actor);
  if (!result.ok) return sendV1Error(res, 'NOT_FOUND', result.error, result.status || 404);
  res.json({ ok: true, success: true, ...result });
});
app.get('/api/v1/admin/login-history', (req, res) => {
  const result = adminGetLoginHistory({ userId: String(req.query.userId || ''), limit: Number(req.query.limit || 300) });
  res.json({ ok: true, success: true, ...result });
});
app.put('/api/v1/admin/users/:id/vault', async (req, res) => {
  const userId = String(req.params.id);
  let targetUser = { id: userId };
  try {
    const listed = await adminListUsers();
    const list = Array.isArray(listed) ? listed : (listed?.users || listed?.items || []);
    const found = list.find((u) => String(u.id) === userId);
    if (found) targetUser = found;
  } catch {}
  let userMap = userVaultMemoryStore.get(userId);
  if (!userMap) { userMap = new Map(); userVaultMemoryStore.set(userId, userMap); }
  const now = Date.now() + 5000;
  let applied = 0;
  for (const item of (Array.isArray(req.body?.changes) ? req.body.changes : [])) {
    if (!item?.key || SERVER_BLOCKED_VAULT_KEYS.has(item.key) || !isVaultKeyAllowedForUser(item.key, targetUser)) continue;
    userMap.set(item.key, { value: item.deleted ? null : String(item.value ?? ''), deleted: Boolean(item.deleted), updatedAt: now });
    applied += 1;
  }
  res.json({ ok: true, success: true, applied, serverTime: Date.now() });
});

// ADMIN USERS CRUD
app.get('/api/admin/users', async (req, res) => {
  try {
    const { getAllUsers } = await import('./store.js');
    const users = await getAllUsers();
    res.json({ success: true, count: users.length, users });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/admin/users', async (req, res) => {
  try {
    const { createSystemUser } = await import('./store.js');
    const user = await createSystemUser(req.body);
    res.status(201).json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/users/:id', async (req, res) => {
  try {
    const { updateSystemUser } = await import('./store.js');
    const user = await updateSystemUser(req.params.id, req.body);
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/admin/users/:id', async (req, res) => {
  try {
    const { deleteSystemUser } = await import('./store.js');
    const result = await deleteSystemUser(req.params.id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ADMIN LESSONS CRUD
app.get('/api/admin/lessons', async (req, res) => {
  try {
    const { getAllLessons } = await import('./store.js');
    const lessons = await getAllLessons();
    res.json({ success: true, count: lessons.length, lessons });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/admin/lessons', async (req, res) => {
  try {
    const { createLesson } = await import('./store.js');
    const lesson = await createLesson(req.body);
    res.status(201).json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/lessons/:id', async (req, res) => {
  try {
    const { updateLesson } = await import('./store.js');
    const lesson = await updateLesson(req.params.id, req.body);
    res.json({ success: true, lesson });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/admin/lessons/:id', async (req, res) => {
  try {
    const { deleteLesson } = await import('./store.js');
    const result = await deleteLesson(req.params.id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ADMIN HOMEWORK CRUD
app.get('/api/admin/homework', async (req, res) => {
  try {
    const { getAllHomework } = await import('./store.js');
    const items = await getAllHomework();
    res.json({ success: true, count: items.length, items });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/admin/homework/:id/grade', async (req, res) => {
  try {
    const { gradeHomework } = await import('./store.js');
    const { score, feedback } = req.body || {};
    const result = await gradeHomework(req.params.id, score, feedback);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ADMIN AI AGENTS CRUD
app.get('/api/admin/agents', async (req, res) => {
  try {
    const { getAllAgents } = await import('./store.js');
    const agents = await getAllAgents();
    res.json({ success: true, agents });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/admin/agents', async (req, res) => {
  try {
    const { createAgent } = await import('./store.js');
    const agent = await createAgent(req.body);
    res.status(201).json({ success: true, agent });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/agents/:id', async (req, res) => {
  try {
    const { updateAgent } = await import('./store.js');
    const agent = await updateAgent(req.params.id, req.body);
    res.json({ success: true, agent });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/admin/agents/:id', async (req, res) => {
  try {
    const { deleteAgent } = await import('./store.js');
    const result = await deleteAgent(req.params.id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ADMIN NOTIFICATIONS CRUD
app.get('/api/admin/notifications', async (req, res) => {
  try {
    const { getAllNotifications } = await import('./store.js');
    const notifications = await getAllNotifications();
    res.json({ success: true, notifications });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.post('/api/admin/notifications', async (req, res) => {
  try {
    const { createNotification } = await import('./store.js');
    const notif = await createNotification(req.body);
    res.status(201).json({ success: true, notification: notif });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/notifications/:id', async (req, res) => {
  try {
    const { updateNotification } = await import('./store.js');
    const notif = await updateNotification(req.params.id, req.body);
    res.json({ success: true, notification: notif });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.delete('/api/admin/notifications/:id', async (req, res) => {
  try {
    const { deleteNotification } = await import('./store.js');
    const result = await deleteNotification(req.params.id);
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// ADMIN SYSTEM CONFIG CRUD
app.get('/api/admin/config', async (req, res) => {
  try {
    const { getSystemConfig } = await import('./store.js');
    const config = await getSystemConfig();
    res.json({ success: true, config });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.put('/api/admin/config', async (req, res) => {
  try {
    const { updateSystemConfig } = await import('./store.js');
    const config = await updateSystemConfig(req.body);
    res.json({ success: true, ok: true, revision: config.revision, config, systemConfig: config });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/v1/admin/config', authenticateToken, requireRole('admin'), async (_req, res) => {
  try {
    const { getSystemConfig } = await import('./store.js');
    const config = await getSystemConfig();
    return res.json({ ok: true, success: true, revision: config.revision, systemConfig: config });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.put('/api/v1/admin/config', authenticateToken, requireRole('admin'), async (req, res) => {
  try {
    const { updateSystemConfig } = await import('./store.js');
    const config = await updateSystemConfig(req.body || {});
    return res.json({ ok: true, success: true, revision: config.revision, systemConfig: config });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

// ----------------------------------------------------
// V7.0 ADMIN INTELLIGENCE & OPERATIONS REST ENDPOINTS
// ----------------------------------------------------
app.post('/api/v1/telemetry/errors', telemetryRateLimiter, async (req, res) => {
  try {
    const { ingestErrorTelemetry } = await import('./store.js');
    const result = await ingestErrorTelemetry(req.body || {});
    return sendV1Success(res, result);
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.get('/api/v1/admin/errors', async (req, res) => {
  try {
    const { getErrorGroups } = await import('./store.js');
    const groups = await getErrorGroups();
    return sendV1Success(res, { groups });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.patch('/api/v1/admin/errors/:id', async (req, res) => {
  try {
    const { updateErrorGroup } = await import('./store.js');
    const updated = await updateErrorGroup(req.params.id, req.body);
    return sendV1Success(res, { group: updated });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.get('/api/v1/admin/code/tree', async (req, res) => {
  try {
    const allowlist = [
      { path: 'client/src/App.jsx', name: 'App.jsx', type: 'file', zone: 'RESTRICTED' },
      { path: 'client/src/components/AdminDashboardView.jsx', name: 'AdminDashboardView.jsx', type: 'file', zone: 'EDITABLE' },
      { path: 'client/src/components/AuthGateScreen.jsx', name: 'AuthGateScreen.jsx', type: 'file', zone: 'EDITABLE' },
      { path: 'client/src/services/adminApi.js', name: 'adminApi.js', type: 'file', zone: 'EDITABLE' },
      { path: 'client/src/services/errorReporter.js', name: 'errorReporter.js', type: 'file', zone: 'EDITABLE' },
      { path: 'server/src/index.js', name: 'index.js (Server)', type: 'file', zone: 'RESTRICTED' },
      { path: 'server/src/store.js', name: 'store.js (Server)', type: 'file', zone: 'RESTRICTED' }
    ];
    return sendV1Success(res, { files: allowlist });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.get('/api/v1/admin/code/workspaces', async (req, res) => {
  try {
    const { getCodeWorkspaces } = await import('./store.js');
    const workspaces = await getCodeWorkspaces();
    return sendV1Success(res, { workspaces });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.post('/api/v1/admin/code/workspaces', async (req, res) => {
  try {
    const { createCodeWorkspace } = await import('./store.js');
    const ws = await createCodeWorkspace(req.body);
    return sendV1Success(res, { workspace: ws });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.get('/api/v1/admin/releases', async (req, res) => {
  try {
    const { getReleases } = await import('./store.js');
    const releases = await getReleases();
    return sendV1Success(res, { releases });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.post('/api/v1/admin/releases/:id/rollback', async (req, res) => {
  try {
    const { rollbackRelease } = await import('./store.js');
    const rel = await rollbackRelease(req.params.id);
    return sendV1Success(res, { release: rel });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.get('/api/v1/admin/feature-flags', async (req, res) => {
  try {
    const { getFeatureFlags } = await import('./store.js');
    const flags = await getFeatureFlags();
    return sendV1Success(res, { flags });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

app.put('/api/v1/admin/feature-flags/:key', async (req, res) => {
  try {
    const { updateFeatureFlag } = await import('./store.js');
    const flag = await updateFeatureFlag(req.params.key, req.body);
    return sendV1Success(res, { flag });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

// Same-Origin Multi-Mirror Hanzi Stroke Data Proxy (with In-Memory Cache for Local Dev)
const HANZI_STROKE_CACHE = new Map();
app.get('/api/v1/hanzi-data/:char', async (req, res) => {
  try {
    let rawChar = '';
    try {
      rawChar = decodeURIComponent(String(req.params.char || '')).trim();
    } catch {
      return res.status(400).json({ ok: false, error: 'Malformed character encoding' });
    }
    const ch = Array.from(rawChar)[0] || '';
    if (!ch || !/[\u4e00-\u9fff\u3400-\u4dbf\u2f00-\u2fdf]/.test(ch)) {
      return res.status(400).json({ ok: false, error: 'Invalid Hanzi character' });
    }
    if (HANZI_STROKE_CACHE.has(ch)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=2592000');
      return res.status(200).send(HANZI_STROKE_CACHE.get(ch));
    }

    const enc = encodeURIComponent(ch);
    const mirrors = [
      `https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`,
      `https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`,
      `https://unpkg.com/hanzi-writer-data@2.0.1/${enc}.json`,
      `https://raw.githubusercontent.com/chanind/hanzi-writer-data/master/data/${enc}.json`
    ];

    for (const upstream of mirrors) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 3500);
      try {
        const upRes = await fetch(upstream, {
          signal: controller.signal,
          headers: { Accept: 'application/json' }
        });
        if (!upRes.ok) continue;
        const text = await upRes.text();
        if (!text || !text.includes('"strokes"')) continue;
        if (HANZI_STROKE_CACHE.size > 500) {
          const oldest = HANZI_STROKE_CACHE.keys().next().value;
          if (oldest) HANZI_STROKE_CACHE.delete(oldest);
        }
        HANZI_STROKE_CACHE.set(ch, text);
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Cache-Control', 'public, max-age=2592000');
        return res.status(200).send(text);
      } catch { } finally {
        clearTimeout(timer);
      }
    }

    return res.status(404).json({ ok: false, error: 'Stroke data unavailable for this character' });
  } catch (err) {
    return res.status(500).json({ ok: false, error: IS_PROD ? 'Internal server error' : err.message });
  }
});

app.get('/api/v1/admin/data-quality', async (req, res) => {
  try {
    const { getDataQualityMetrics } = await import('./store.js');
    const metrics = await getDataQualityMetrics();
    return sendV1Success(res, { metrics });
  } catch (error) {
    return sendV1Error(res, 'SERVER_ERROR', error.message, 500);
  }
});

// Global JSON 404 & Error Handlers
app.use((req, res) => {
  return sendV1Error(res, 'NOT_FOUND', `Endpoint ${req.method} ${req.path} không tồn tại.`, 404);
});

app.get('/api/v1/arena/leaderboard', authenticateToken, async (req, res) => {
  try {
    const sortBy = String(req.query.sortBy || 'xp');
    const result = await getArenaLeaderboard(req.user.id, sortBy);
    return res.json(result);
  } catch (err) {
    return sendV1Error(res, 'ARENA_LEADERBOARD_ERROR', err?.message || 'Không thể tải bảng xếp hạng', 500);
  }
});

app.post('/api/v1/arena/report', authenticateToken, async (req, res) => {
  try {
    const result = await reportArenaStats(req.user.id, req.body || {});
    return res.status(result.ok ? 200 : (result.status || 400)).json(result);
  } catch (err) {
    return sendV1Error(res, 'ARENA_REPORT_ERROR', err?.message || 'Không thể lưu điểm xếp hạng', 500);
  }
});

app.get('/api/v1/arena/my-policy', authenticateToken, (req, res) => {
  const result = getEffectiveArenaPolicyForUser(req.user.id);
  return res.json({ ...result, isAdmin: req.user.role === 'admin' });
});

app.get('/api/v1/admin/arena/config', authenticateToken, requireRole('admin'), (_req, res) => {
  return res.json({ ok: true, arenaConfig: getArenaAdminConfig() });
});

app.put('/api/v1/admin/arena/config', authenticateToken, requireRole('admin'), (req, res) => {
  return res.json(updateArenaAdminConfig(req.body || {}));
});

app.use((err, req, res, _next) => {
  console.error(JSON.stringify({
    level: 'error',
    requestId: req?.requestId,
    method: req?.method,
    path: req?.path,
    message: err?.message || 'Unhandled Express error'
  }));
  if (err?.type === 'entity.parse.failed') {
    return sendV1Error(res, 'INVALID_JSON', 'Dữ liệu JSON không hợp lệ.', 400);
  }
  return sendV1Error(res, 'INTERNAL_ERROR', err?.message || 'Internal Server Error', err?.status || 500);
});

let activeServer = null;

export function startServer(portToTry = PORT) {
  const currentPort = Number(portToTry);
  const serverInstance = app.listen(currentPort, HOST, () => {
    console.log(`========================================================`);
    console.log(`🚀 Kids English Agent Server V20.0 running on http://${HOST}:${currentPort}`);
    console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    console.log(`========================================================`);
  });
  activeServer = serverInstance;

  serverInstance.on('error', (err) => {
    if (err.code === 'EADDRINUSE' && !IS_PROD) {
      console.warn(`⚠️ Port ${currentPort} is currently in use. Trying alternative port ${currentPort + 1}...`);
      setTimeout(() => {
        startServer(currentPort + 1);
      }, 500);
    } else {
      console.error('❌ Server HTTP Error:', err);
    }
  });

  return serverInstance;
}

// Graceful Shutdown Handler for PM2 & system signals
async function shutdown(signal) {
  console.log(`\n⚠️ Received ${signal}. Shutting down gracefully...`);
  const forcedTimer = setTimeout(() => {
    console.error('❌ Forced shutdown after 3s timeout');
    process.exit(1);
  }, 3000);
  forcedTimer.unref();

  try {
    if (activeServer && activeServer.close) {
      activeServer.closeIdleConnections?.();
      await new Promise((resolve) => activeServer.close(resolve));
      console.log('🛑 HTTP server closed.');
    }
    await closeDbPool();
    process.exit(0);
  } catch {
    process.exit(1);
  }
}

const isDirectEntry = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isDirectEntry) {
  startServer(PORT);
  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}


