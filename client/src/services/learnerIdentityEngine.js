/**
 * learnerIdentityEngine.js — Canonical System-Wide Dynamic Learner Identity Engine (V32.0)
 *
 * Single Source of Truth for the currently logged-in learner's name, Vietnamese natural address,
 * guardian label, role badge, certificates, TTS praise, vocab examples, AI tutor prompts & tab title.
 *
 * Guarantees:
 *  1. NEVER leaks hardcoded "Minh Anh" / "Bé Minh Anh" / "Ba Bảo Nguyên" / "Con gái" to other accounts!
 *  2. Smart Vietnamese compound given-name parser ("Nguyễn Ngọc Minh Anh" -> "Minh Anh",
 *     "Trần Gia Bảo" -> "Gia Bảo", "Trần Văn Hùng" -> "Hùng", "Lê Hoàng Bảo Vy" -> "Bảo Vy").
 *  3. Real-time zero-reload propagation across the ENTIRE app whenever account switches or Profile is edited.
 *  4. 100% SSR / Node test safe (returns clean neutral defaults when localStorage is absent).
 */

import { useState, useEffect, useMemo } from 'react';
import {
  getCurrentAccountInfo,
  ACCOUNT_SWITCHED_EVENT,
  isMinhAnhPlannerAccount
} from './accountSessionEngine.js';

export const LEARNER_IDENTITY_EVENT = 'kids-learner-identity-changed';
const IDENTITY_LISTENERS = new Set();

const PLACEHOLDER_NAMES = new Set([
  '',
  'học viên nhí mới',
  'hoc vien nhi moi',
  'bé mới học',
  'be moi hoc',
  'student',
  'user',
  'guest'
]);

const HONORIFIC_PREFIX_RX = /^(bé|be|bạn|ban|học viên|hoc vien|em|cháu|chau|con)\s+/i;

const PURE_SINGLE_MIDDLES = new Set([
  'văn', 'van', 'thị', 'thi', 'hữu', 'huu', 'công', 'cong', 'đình', 'dinh',
  'trọng', 'trong', 'mạnh', 'manh', 'tiến', 'tien', 'việt', 'viet', 'quốc', 'quoc', 'xuân', 'xuan'
]);

const COMPOUND_GIVEN_PREFIXES = new Set([
  'minh', 'gia', 'bảo', 'bao', 'tuấn', 'tuan', 'khánh', 'khanh', 'thảo', 'thao',
  'phương', 'phuong', 'quỳnh', 'quynh', 'ngọc', 'ngoc', 'hoàng', 'hoang', 'đức', 'duc',
  'anh', 'nhật', 'nhat', 'thiên', 'thien', 'hải', 'hai', 'hà', 'ha', 'lan', 'mai',
  'an', 'quang', 'thùy', 'thuy', 'thuỳ', 'thanh', 'tường', 'tuong', 'nhã', 'nha',
  'trâm', 'tram', 'yến', 'yen', 'hồng', 'hong', 'kim', 'như', 'nhu', 'mỹ', 'my',
  'tấn', 'tan', 'đăng', 'dang', 'trung', 'duy', 'phúc', 'phuc', 'huy', 'khải', 'khai'
]);

const COMPOUND_GIVEN_SECOND = new Set([
  'anh', 'bảo', 'bao', 'vy', 'vi', 'kiệt', 'kiet', 'linh', 'nam', 'hân', 'han',
  'my', 'mi', 'thư', 'thu', 'ngọc', 'ngoc', 'ân', 'an', 'khang', 'minh', 'đăng', 'dang',
  'quân', 'quan', 'nhiên', 'nhien', 'trâm', 'tram', 'huy', 'nhật', 'nhat', 'như', 'nhu',
  'nguyên', 'nguyen', 'khôi', 'khoi', 'nhi', 'chi', 'châu', 'chau', 'trang', 'hương', 'huong',
  'tâm', 'tam', 'phúc', 'phuc', 'lâm', 'lam', 'long', 'khoa', 'duy', 'hưng', 'hung',
  'đạt', 'dat', 'phát', 'phat', 'thịnh', 'thinh', 'tuệ', 'tue', 'nhã', 'nha', 'khuê', 'khue'
]);

function safeReadJson(key) {
  try {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function stripHonorificPrefix(raw = '') {
  let s = String(raw || '').trim().replace(/\s+/g, ' ');
  while (HONORIFIC_PREFIX_RX.test(s)) {
    const next = s.replace(HONORIFIC_PREFIX_RX, '').trim();
    if (!next || next === s) break;
    s = next;
  }
  return s;
}

/**
 * Extracts natural Vietnamese / English short given name from any full name:
 *  - "Nguyễn Ngọc Minh Anh" -> "Minh Anh"
 *  - "Bé Nguyễn Ngọc Minh Anh" -> "Minh Anh"
 *  - "Trần Gia Bảo" -> "Gia Bảo"
 *  - "Trần Văn Hùng" -> "Hùng"
 *  - "Lê Hoàng Bảo Vy" -> "Bảo Vy"
 *  - "Lê Bảo" -> "Bảo"
 *  - "Alex" -> "Alex"
 */
export function extractLearnerShortName(rawName = '') {
  const cleaned = stripHonorificPrefix(rawName);
  if (!cleaned) return 'Học Viên';
  const tokens = cleaned.split(/\s+/).filter(Boolean);
  if (tokens.length <= 1) return tokens[0] || 'Học Viên';

  const last = tokens[tokens.length - 1];
  const prev = tokens[tokens.length - 2];
  const prevLow = prev.toLowerCase();
  const lastLow = last.toLowerCase();

  if (tokens.length === 2) {
    // Keep 2-word compound given name (e.g. "Minh Anh", "Gia Bảo") intact; for "Họ + Tên" (e.g. "Lê Hùng") return "Hùng"
    if (COMPOUND_GIVEN_PREFIXES.has(prevLow) && COMPOUND_GIVEN_SECOND.has(lastLow)) {
      return `${prev} ${last}`;
    }
    return last;
  }

  // 3+ words: keep 2-word Vietnamese compound given name if recognized (or 4+ words without pure single middle)
  if (PURE_SINGLE_MIDDLES.has(prevLow)) {
    return last;
  }
  if (COMPOUND_GIVEN_PREFIXES.has(prevLow) && COMPOUND_GIVEN_SECOND.has(lastLow)) {
    return `${prev} ${last}`;
  }
  if (tokens.length >= 4) {
    return `${prev} ${last}`;
  }
  return last;
}

export function computeNameInitials(rawName = '') {
  const cleaned = stripHonorificPrefix(rawName);
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'HV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] || ''}${parts[parts.length - 1][0] || ''}`.toUpperCase();
}

function isPlaceholder(val = '') {
  return PLACEHOLDER_NAMES.has(String(val || '').trim().toLowerCase());
}

/**
 * Resolves the complete, consistent learner identity for the active session.
 */
export function resolveLearnerIdentity(userObj = null, actorFallback = '') {
  const storedUser = safeReadJson('v5_user_info');
  const savedProfile = safeReadJson('kids_user_profile_data');
  const authUser = (userObj && typeof userObj === 'object') ? userObj : storedUser;
  const hasRealUser = Boolean(authUser && (authUser.id || authUser.username || authUser.email || authUser.displayName || authUser.name));
  const acctInfo = hasRealUser || actorFallback ? getCurrentAccountInfo() : null;

  const role = String(
    authUser?.role ||
    (actorFallback === 'bao_nguyen' ? 'admin' : actorFallback === 'parent_user' ? 'parent' : 'student')
  ).toLowerCase();
  const isAdmin = role === 'admin' || role === 'teacher';
  const isParent = role === 'parent';
  const isStudent = !isAdmin && !isParent;
  const isMinhAnh = Boolean(authUser && isMinhAnhPlannerAccount(authUser));

  // Authoritative name resolution priority:
  // 1. User's edited Profile fullName (if non-placeholder & session is active)
  // 2. Authenticated server displayName / display_name / name
  // 3. Active account metadata displayName (if authenticated)
  // 4. Clean role-appropriate neutral default (NEVER leaks Minh Anh to other accounts!)
  const profileName = hasRealUser && savedProfile?.fullName && !isPlaceholder(savedProfile.fullName)
    ? String(savedProfile.fullName).trim()
    : '';
  const serverName = [authUser?.displayName, authUser?.display_name, authUser?.name]
    .map((x) => String(x || '').trim())
    .find((x) => x && !isPlaceholder(x)) || '';
  const acctName = hasRealUser && acctInfo?.displayName && !isPlaceholder(acctInfo.displayName)
    ? String(acctInfo.displayName).trim()
    : '';
  const usernameFallback = authUser?.username && !isPlaceholder(authUser.username)
    ? String(authUser.username).trim()
    : '';

  let rawDisplayName = profileName || serverName || acctName || usernameFallback;
  if (!rawDisplayName) {
    if (isAdmin) rawDisplayName = 'Quản Trị Viên';
    else if (isParent) rawDisplayName = 'Phụ Huynh Học Viện';
    else rawDisplayName = 'Học Viên';
  }

  const cleanFullName = stripHonorificPrefix(rawDisplayName) || rawDisplayName;
  const customNickname = hasRealUser && savedProfile?.nickname && !isPlaceholder(savedProfile.nickname)
    ? stripHonorificPrefix(savedProfile.nickname)
    : '';
  const derivedShort = extractLearnerShortName(cleanFullName);
  const shortName = customNickname && customNickname.length <= 24 ? customNickname : derivedShort;

  const numericAge = Number(authUser?.age || savedProfile?.age || 0);
  const explicitKidPrefix = /^bé\s+/i.test(rawDisplayName);
  const isYoungKid = isStudent && (explicitKidPrefix || (numericAge > 0 && numericAge <= 12) || isMinhAnh);

  let callName = shortName;
  let callNameCap = shortName;
  let honorificName = cleanFullName;
  if (isStudent) {
    if (!hasRealUser) {
      callName = 'bạn';
      callNameCap = 'Bạn';
      honorificName = 'Học Viên';
    } else if (isYoungKid) {
      callName = `bé ${shortName}`;
      callNameCap = `Bé ${shortName}`;
      honorificName = `Bé ${cleanFullName}`;
    } else {
      callName = shortName;
      callNameCap = shortName;
      honorificName = cleanFullName;
    }
  } else if (isParent) {
    callName = shortName;
    callNameCap = shortName;
    honorificName = cleanFullName;
  } else {
    callName = shortName;
    callNameCap = shortName;
    honorificName = cleanFullName;
  }

  // Guardian / Parent label: strictly from user's own profile (or Ba Bảo Nguyên ONLY for Minh Anh's own account!)
  const customParent = hasRealUser && savedProfile?.parentName && !isPlaceholder(savedProfile.parentName)
    ? String(savedProfile.parentName).trim()
    : '';
  const guardianLabel = customParent || (isMinhAnh ? 'Ba Bảo Nguyên' : 'Phụ Huynh & Giáo Viên');

  const roleLabel = isAdmin
    ? (role === 'teacher' ? 'Giáo Viên' : 'Quản Trị Viên')
    : isParent
      ? 'Phụ Huynh'
      : 'Học Viên';

  const avatar =
    (hasRealUser && (savedProfile?.avatarIcon || authUser?.avatar || acctInfo?.avatar)) ||
    (isAdmin ? '👨‍💼' : isParent ? '👨‍👩‍👧' : '🎓');

  const vocative = hasRealUser ? `${shortName} ơi` : 'bạn ơi';
  const exampleSubjectEn = hasRealUser ? shortName : 'Alex';
  const exampleSubjectVi = hasRealUser ? shortName : 'bạn';

  return {
    fullName: cleanFullName,
    displayName: rawDisplayName,
    shortName,
    callName,
    callNameCap,
    honorificName,
    vocative,
    upperFullName: cleanFullName.toUpperCase(),
    upperCallName: callNameCap.toUpperCase(),
    guardianLabel,
    role,
    roleLabel,
    avatar,
    initials: computeNameInitials(cleanFullName),
    exampleSubjectEn,
    exampleSubjectVi,
    isStudent,
    isParent,
    isAdmin,
    isMinhAnh,
    hasRealUser,
    signature: `${cleanFullName}|${shortName}|${role}|${guardianLabel}|${avatar}`
  };
}

export function getActiveLearnerIdentity(userObj = null, actorFallback = '') {
  return resolveLearnerIdentity(userObj, actorFallback);
}

export function notifyLearnerIdentityChanged(detail = {}) {
  const latest = getActiveLearnerIdentity();
  IDENTITY_LISTENERS.forEach((fn) => {
    try { fn(latest, detail); } catch {}
  });
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent(LEARNER_IDENTITY_EVENT, { detail }));
  } catch {}
}

export function subscribeLearnerIdentity(cb) {
  if (typeof cb !== 'function') return () => {};
  IDENTITY_LISTENERS.add(cb);
  const handler = () => cb(getActiveLearnerIdentity());
  if (typeof window !== 'undefined') {
    window.addEventListener(ACCOUNT_SWITCHED_EVENT, handler);
    window.addEventListener(LEARNER_IDENTITY_EVENT, handler);
    window.addEventListener('storage', handler);
  }
  return () => {
    IDENTITY_LISTENERS.delete(cb);
    if (typeof window !== 'undefined') {
      window.removeEventListener(ACCOUNT_SWITCHED_EVENT, handler);
      window.removeEventListener(LEARNER_IDENTITY_EVENT, handler);
      window.removeEventListener('storage', handler);
    }
  };
}

/**
 * Keeps browser tab title synchronized with the active student's name (respecting Study Clock live countdown).
 */
export function syncDocumentTitleForLearner(identity, appName = 'Kids Academy Pro') {
  if (typeof document === 'undefined') return;
  // Never overwrite active Study Clock countdown title (starts with ⏱️ or 🔔)
  if (/^[⏱🔔]/.test(document.title || '')) return;
  const cleanApp = String(appName || 'Kids Academy Pro').trim();
  const nextTitle = identity?.hasRealUser && identity?.fullName
    ? `${identity.fullName} • ${cleanApp}`
    : `${cleanApp} — Học Viện Song Ngữ Anh – Trung 3D`;
  if (document.title !== nextTitle) {
    document.title = nextTitle;
  }
}

/**
 * React hook returning live, zero-lag learner identity that updates immediately on login,
 * account switch, or Profile name edit.
 */
export function useLearnerIdentity(currentUser = null, currentActor = '') {
  const [tick, setTick] = useState(0);

  useEffect(() => {
    return subscribeLearnerIdentity(() => {
      setTick((n) => n + 1);
    });
  }, []);

  return useMemo(
    () => resolveLearnerIdentity(currentUser, currentActor),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [currentUser, currentActor, tick]
  );
}
