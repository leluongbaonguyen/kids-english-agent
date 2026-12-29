/**
 * credentialCardExporter.js — Ultra-HD Cute & Executive VIP Account Credential Card Engine (V106.0)
 *
 * Exports a real, richly detailed, production-ready Account Handoff Card in 5 formats:
 *  1. Ultra-HD PNG Image (1440 × 2020 Retina Canvas with Silk-Frost Cloud Veins, 3D Mascot & Real Scannable QR!)
 *  2. Direct Clipboard PNG Copy (Paste straight into Zalo / Messenger / Viber!)
 *  3. Formal MS Word (.doc) Handover Certificate (opens cleanly in Microsoft Word, Google Docs & WPS)
 *  4. Print-Ready A4 HTML/PDF Certificate Sheet
 *  5. Executive-Formatted Zalo/Messenger Text Slip & Clean .TXT Backup
 */

import { generateQrMatrix, buildQrSvgDataUri } from '../utils/qrCodeGenerator.js';
import { resolveLayoutMotif } from '../constants/layoutMotifsCatalog.js';
import { getStageMeta } from './learnerStageEngine.js';

export const CREDENTIAL_CARD_THEMES = [
  {
    id: 'kawaii_cloud',
    name: 'Lụa Mây Pastel Cute',
    shortName: 'Mây Pastel',
    icon: '🌸',
    bgStart: '#181038',
    bgMid: '#24144b',
    bgEnd: '#102246',
    panelFill: 'rgba(26, 18, 56, 0.82)',
    accentA: '#f9a8d4',
    accentB: '#7dd3fc',
    accentC: '#fde047',
    badgeBg: 'rgba(244, 114, 182, 0.24)',
    textMain: '#ffffff',
    textSub: '#e2e8f0',
    mascotPath: '/mascots/astral_moon_fox.webp'
  },
  {
    id: 'royal_academy',
    name: 'Hoàng Gia Vàng Kim',
    shortName: 'Hoàng Gia',
    icon: '👑',
    bgStart: '#070c1e',
    bgMid: '#0e1938',
    bgEnd: '#091228',
    panelFill: 'rgba(13, 22, 50, 0.86)',
    accentA: '#e8c478',
    accentB: '#38bdf8',
    accentC: '#34d399',
    badgeBg: 'rgba(232, 196, 120, 0.22)',
    textMain: '#f8fafc',
    textSub: '#cbd5e1',
    mascotPath: '/mascots/solar_amber_griffin.webp'
  },
  {
    id: 'jade_scholar',
    name: 'Ngọc Bích Cổ Việt',
    shortName: 'Ngọc Bích',
    icon: '🐉',
    bgStart: '#071b1e',
    bgMid: '#0d2930',
    bgEnd: '#091a2a',
    panelFill: 'rgba(10, 34, 40, 0.84)',
    accentA: '#34d399',
    accentB: '#fde047',
    accentC: '#67e8f9',
    badgeBg: 'rgba(52, 211, 153, 0.22)',
    textMain: '#f8fafc',
    textSub: '#d1fae5',
    mascotPath: '/mascots/celestial_jade_dragon.webp'
  },
  {
    id: 'system_sync',
    name: 'Đồng Bộ Chủ Đề Web',
    shortName: 'Theo Chủ Đề',
    icon: '✨',
    bgStart: '#110c2e',
    bgMid: '#1a1542',
    bgEnd: '#0f1c3d',
    panelFill: 'rgba(18, 22, 54, 0.84)',
    accentA: '#c084fc',
    accentB: '#38bdf8',
    accentC: '#fde047',
    badgeBg: 'rgba(192, 132, 252, 0.22)',
    textMain: '#ffffff',
    textSub: '#e2e8f0',
    mascotPath: '/mascots/starlight_cloud_unicorn.webp'
  }
];

export function resolveCardTheme(themeId = 'kawaii_cloud', activeMotifId = '') {
  if (themeId === 'system_sync') {
    const motif = resolveLayoutMotif(activeMotifId);
    const base = CREDENTIAL_CARD_THEMES[3];
    return {
      ...base,
      name: `Chủ Đề: ${motif.name}`,
      accentA: motif.accentA || base.accentA,
      accentB: motif.accentB || base.accentB,
      accentC: motif.accentC || base.accentC,
      mascotPath: motif.mascotImage || base.mascotPath
    };
  }
  return CREDENTIAL_CARD_THEMES.find((t) => t.id === themeId) || CREDENTIAL_CARD_THEMES[0];
}

export function getRoleDisplayMeta(role = 'student') {
  const r = String(role || 'student').toLowerCase();
  if (r === 'admin') {
    return { title: 'THẺ QUẢN TRỊ VIÊN HỆ THỐNG', short: 'Super Admin', icon: '👑', color: '#fde047' };
  }
  if (r === 'teacher') {
    return { title: 'THẺ GIÁO VIÊN HỌC VIỆN', short: 'Giáo Viên', icon: '👩‍🏫', color: '#34d399' };
  }
  if (r === 'parent') {
    return { title: 'THẺ PHỤ HUYNH ĐỒNG HÀNH', short: 'Phụ Huynh', icon: '👨‍👩‍👧', color: '#f9a8d4' };
  }
  return { title: 'THẺ HỌC VIÊN CHÍNH THỨC', short: 'Học Viên VIP', icon: '🎓', color: '#7dd3fc' };
}

export function normalizeCredentialRecord(item = {}, options = {}) {
  const user = item?.user || item || {};
  const loginUrl =
    options.loginUrl ||
    (typeof window !== 'undefined'
      ? `${window.location.origin}/#/dang-nhap`
      : 'https://kids-english-agent.leluongbaonguyen.workers.dev/#/dang-nhap');

  const now = new Date();
  const issuedAt = now.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const rawId = String(user.id || user.username || 'KA').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
  const cardCode = `KA-${rawId.slice(-6).padStart(6, '0')}`;
  const tempPassword = item?.oneTimeTemporaryPassword ? String(item.oneTimeTemporaryPassword) : '';
  const maxDevices = Math.max(1, Number(user.maxDevices ?? 5));
  const expiresLabel = user.expiresAt
    ? new Date(user.expiresAt).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
    : 'Vô thời hạn (Không giới hạn ngày)';

  const stageMeta = getStageMeta(user.learnerStage, user.age, user.ageGroup);

  return {
    cardCode,
    issuedAt,
    loginUrl,
    displayName: String(user.displayName || user.name || user.username || 'Học Viên').trim(),
    username: String(user.username || '').trim(),
    email: String(user.email || '').trim() || '—',
    role: String(user.role || 'student').toLowerCase(),
    roleMeta: getRoleDisplayMeta(user.role),
    learnerStage: stageMeta.id,
    stageLabel: `${stageMeta.icon} ${stageMeta.label}`,
    level: String(user.level || 'L1'),
    className: String(user.className || '').trim() || `${stageMeta.icon} ${stageMeta.shortLabel}`,
    ageGroup: String(user.ageGroup || '7-10'),
    stars: Number(user.stars) || 0,
    streak: Number(user.streak) || 0,
    maxDevices,
    expiresLabel,
    mustChangePassword: Boolean(user.mustChangePassword ?? Boolean(tempPassword)),
    tempPassword,
    hasTempPassword: Boolean(tempPassword),
    appName: String(options.appName || 'KIDS ACADEMY PRO').trim()
  };
}

/**
 * Formats a super-clean, cute & executive Zalo / Messenger / SMS invitation message
 */
export function buildExecutiveZaloMessage(item, options = {}) {
  const rec = normalizeCredentialRecord(item, options);
  const includePassword = options.includePassword !== false;
  const pwdLine = rec.hasTempPassword
    ? (includePassword
      ? `🔑 Mật khẩu tạm (dùng lần đầu): ${rec.tempPassword}`
      : '🔑 Mật khẩu tạm: [Liên hệ Quản trị viên để nhận riêng]')
    : '🔑 Mật khẩu: Đã thiết lập & mã hóa bảo mật PBKDF2';

  const lines = [
    `✨🌟 THẺ CẤP TÀI KHOẢN CHÍNH THỨC — ${rec.appName} 🌟✨`,
    `🪪 ${rec.roleMeta.icon} ${rec.roleMeta.title}  |  Mã thẻ: ${rec.cardCode}`,
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `👤 Họ và tên: ${rec.displayName}`,
    `🏷️ Vai trò / Lớp: ${rec.roleMeta.short} • Cấp ${rec.level} (${rec.className})`,
    `🆔 Tên đăng nhập: ${rec.username}`,
    `📧 Email: ${rec.email}`,
    pwdLine,
    `📱 Giới hạn thiết bị: Tối đa ${rec.maxDevices} thiết bị đăng nhập cùng lúc`,
    `📅 Thời hạn sử dụng: ${rec.expiresLabel}`,
    '━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━',
    `🌐 ĐĂNG NHẬP NGAY TẠI ĐÂY:`,
    `👉 ${rec.loginUrl}`,
    '',
    '📌 HƯỚNG DẪN ĐĂNG NHẬP 3 BƯỚC NHANH:',
    '1️⃣ Bấm vào đường link đăng nhập ở trên (hoặc quét mã QR trên ảnh thẻ).',
    '2️⃣ Nhập chính xác Tên đăng nhập (hoặc Email) và Mật khẩu tạm.',
    rec.mustChangePassword
      ? '3️⃣ Đổi sang Mật khẩu bảo mật riêng theo hướng dẫn ngay lần đầu vào hệ thống.'
      : '3️⃣ Lưu đăng nhập & bắt đầu trải nghiệm Học viện Song ngữ Anh – Trung 3D!',
    '',
    '🎁 ĐẶC QUYỀN TÀI KHOẢN:',
    '• 3.829+ Từ điển 3D Anh (Longman) & Hoa (HSK 3.0 + 214 Bộ thủ)',
    '• 3.700+ Đề thi 100 câu (IELTS • TOEIC • VSTEP • HSK 1–9)',
    '• 1.000 Tình huống AI + 97 quy tắc Nối–Bỏ từ + Vườn 600 loài & Lớp Zoom',
    `🛡️ Lưu ý bảo mật: Không chia sẻ mật khẩu cho người lạ. (Cấp lúc ${rec.issuedAt})`
  ];
  return lines.join('\n');
}

function loadImgSafe(src) {
  return new Promise((resolve) => {
    if (typeof Image === 'undefined' || !src) {
      resolve(null);
      return;
    }
    const img = new Image();
    img.crossOrigin = 'anonymous';
    const timer = setTimeout(() => resolve(null), 2500);
    img.onload = () => {
      clearTimeout(timer);
      resolve(img);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(null);
    };
    img.src = src;
  });
}

function drawRoundedRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function drawCloudScrollOrnament(ctx, ox, oy, scale, strokeA, strokeB, flip = false) {
  ctx.save();
  ctx.translate(ox, oy);
  if (flip) ctx.scale(-1, -1);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Fluffy translucent silk cloud body
  ctx.beginPath();
  ctx.moveTo(0, 42);
  ctx.bezierCurveTo(22, 12, 66, 10, 88, 30);
  ctx.bezierCurveTo(108, 16, 144, 18, 162, 36);
  ctx.bezierCurveTo(182, 26, 212, 30, 218, 48);
  ctx.bezierCurveTo(222, 62, 204, 72, 182, 68);
  ctx.bezierCurveTo(156, 64, 134, 74, 106, 72);
  ctx.bezierCurveTo(72, 70, 34, 76, 0, 56);
  ctx.closePath();
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  ctx.fill();
  ctx.strokeStyle = strokeA;
  ctx.globalAlpha = 0.44;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Inner auspicious swirl
  ctx.beginPath();
  ctx.moveTo(22, 46);
  ctx.bezierCurveTo(42, 28, 72, 29, 88, 44);
  ctx.bezierCurveTo(106, 32, 134, 34, 148, 48);
  ctx.strokeStyle = strokeB;
  ctx.globalAlpha = 0.46;
  ctx.lineWidth = 1.8;
  ctx.stroke();

  // Floating stardust
  ctx.fillStyle = '#fde68a';
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.arc(196, 18, 3.2, 0, Math.PI * 2);
  ctx.arc(228, 36, 2.2, 0, Math.PI * 2);
  ctx.arc(132, 12, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function wrapCanvasText(ctx, text, maxW) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
  const lines = [];
  let cur = '';
  for (const w of words) {
    const cand = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(cand).width <= maxW || !cur) {
      cur = cand;
    } else {
      lines.push(cur);
      cur = w;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

/**
 * Renders an Ultra-HD 1440×2020 Cute & Professional VIP Account Card onto an HTML5 Canvas.
 * Returns { canvas, dataUrl, blobPromise }
 */
export async function renderCredentialCardToCanvas(item, options = {}) {
  const rec = normalizeCredentialRecord(item, options);
  const theme = resolveCardTheme(options.themeId || 'kawaii_cloud', options.activeMotifId || '');
  const showPassword = options.includePassword !== false;
  const W = 1440;
  const H = 2020;

  if (typeof document === 'undefined') {
    throw new Error('Canvas export requires browser DOM');
  }
  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Deep Atmospheric Gradient Background
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.bgStart);
  bgGrad.addColorStop(0.52, theme.bgMid);
  bgGrad.addColorStop(1, theme.bgEnd);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Soft Dual-Aura Celestial Glows
  const glow1 = ctx.createRadialGradient(W * 0.84, H * 0.14, 20, W * 0.84, H * 0.14, 620);
  glow1.addColorStop(0, `${theme.accentA}38`);
  glow1.addColorStop(1, 'transparent');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W * 0.16, H * 0.82, 20, W * 0.16, H * 0.82, 620);
  glow2.addColorStop(0, `${theme.accentB}30`);
  glow2.addColorStop(1, 'transparent');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  // Subtle Drafting Grid
  ctx.strokeStyle = 'rgba(255,255,255,0.032)';
  ctx.lineWidth = 1;
  for (let x = 72; x < W; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = 72; y < H; y += 72) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }

  // 2. Main Outer Silk-Frost VIP Card with 4-Sided Multi-Stop Luminous Theme Border
  const pad = 44;
  drawRoundedRectPath(ctx, pad, pad, W - pad * 2, H - pad * 2, 48);
  ctx.fillStyle = theme.panelFill;
  ctx.fill();

  const rimGrad = ctx.createLinearGradient(pad, pad, W - pad, H - pad);
  rimGrad.addColorStop(0, theme.accentA);
  rimGrad.addColorStop(0.35, theme.accentC);
  rimGrad.addColorStop(0.7, theme.accentB);
  rimGrad.addColorStop(1, theme.accentA);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 5;
  ctx.stroke();

  // Inner Hairline Specular Frame
  drawRoundedRectPath(ctx, pad + 14, pad + 14, W - (pad + 14) * 2, H - (pad + 14) * 2, 38);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Auspicious Cloud-Vein Filigree on All 4 Corners!
  drawCloudScrollOrnament(ctx, pad + 26, pad + 22, 1.55, theme.accentA, theme.accentB, false);
  drawCloudScrollOrnament(ctx, W - pad - 26, H - pad - 22, 1.55, theme.accentB, theme.accentA, true);
  drawCloudScrollOrnament(ctx, W - pad - 340, pad + 32, 1.15, theme.accentC, theme.accentA, false);

  // Load real App Icon + Cute 3D Mascot
  const [appIcon, mascotImg] = await Promise.all([
    loadImgSafe('/icons/icon-192.png'),
    loadImgSafe(theme.mascotPath)
  ]);

  // 3. Top Header Crest Band
  const innerX = 92;
  const innerW = W - innerX * 2;
  const headY = 98;
  drawRoundedRectPath(ctx, innerX, headY, innerW, 132, 30);
  ctx.fillStyle = 'rgba(10, 14, 36, 0.72)';
  ctx.fill();
  ctx.strokeStyle = `${theme.accentA}66`;
  ctx.lineWidth = 2;
  ctx.stroke();

  if (appIcon) {
    ctx.save();
    drawRoundedRectPath(ctx, innerX + 20, headY + 18, 96, 96, 24);
    ctx.clip();
    ctx.drawImage(appIcon, innerX + 20, headY + 18, 96, 96);
    ctx.restore();
    drawRoundedRectPath(ctx, innerX + 20, headY + 18, 96, 96, 24);
    ctx.strokeStyle = theme.accentC;
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 36px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText(rec.appName, innerX + 136, headY + 62);
  ctx.fillStyle = theme.accentC;
  ctx.font = '700 21px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.fillText('HỌC VIỆN SONG NGỮ ANH – TRUNG 3D & SIÊU AI', innerX + 136, headY + 98);

  // Right Card Serial Code Pill
  drawRoundedRectPath(ctx, innerX + innerW - 266, headY + 32, 242, 68, 20);
  ctx.fillStyle = theme.badgeBg;
  ctx.fill();
  ctx.strokeStyle = theme.accentA;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = theme.accentC;
  ctx.font = '700 16px "Be Vietnam Pro", sans-serif';
  ctx.fillText('MÃ THẺ ĐỊNH DANH', innerX + innerW - 236, headY + 58);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 24px "JetBrains Mono", monospace';
  ctx.fillText(rec.cardCode, innerX + innerW - 236, headY + 87);

  // 4. Hero Student / Member Identity Banner + Cute 3D Mascot Medallion
  const heroY = 262;
  drawRoundedRectPath(ctx, innerX, heroY, innerW, 290, 34);
  const heroGrad = ctx.createLinearGradient(innerX, heroY, innerX + innerW, heroY + 290);
  heroGrad.addColorStop(0, `${theme.accentA}24`);
  heroGrad.addColorStop(0.5, 'rgba(15, 23, 52, 0.78)');
  heroGrad.addColorStop(1, `${theme.accentB}24`);
  ctx.fillStyle = heroGrad;
  ctx.fill();
  ctx.strokeStyle = `${theme.accentB}77`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Mascot Avatar Circle on Left
  const mx = innerX + 38;
  const my = heroY + 35;
  const ms = 220;
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx + ms / 2, my + ms / 2, ms / 2 + 8, 0, Math.PI * 2);
  ctx.strokeStyle = rimGrad;
  ctx.lineWidth = 4;
  ctx.stroke();
  drawRoundedRectPath(ctx, mx, my, ms, ms, 42);
  ctx.clip();
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(mx, my, ms, ms);
  if (mascotImg) {
    ctx.drawImage(mascotImg, mx, my, ms, ms);
  }
  ctx.restore();

  // Role Pill & Full Member Name
  const infoX = mx + ms + 42;
  drawRoundedRectPath(ctx, infoX, heroY + 34, 470, 48, 24);
  ctx.fillStyle = theme.badgeBg;
  ctx.fill();
  ctx.strokeStyle = theme.accentA;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = theme.accentC;
  ctx.font = '800 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`✦  ${rec.roleMeta.title}`, infoX + 24, heroY + 66);

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 54px "Playfair Display", "Be Vietnam Pro", Georgia, serif';
  const nameLines = wrapCanvasText(ctx, rec.displayName, innerW - (infoX - innerX) - 36);
  ctx.fillText(nameLines[0] || rec.displayName, infoX, heroY + 148);

  ctx.fillStyle = theme.accentB;
  ctx.font = '700 25px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`@${rec.username}   •   Cấp độ ${rec.level}   •   ${rec.roleMeta.short}`, infoX, heroY + 198);

  ctx.fillStyle = theme.textSub;
  ctx.font = '600 21px "Be Vietnam Pro", sans-serif';
  ctx.fillText(`Lớp / Nhóm: ${rec.className}   |   Ngày cấp: ${rec.issuedAt}`, infoX, heroY + 242);

  // 5. Complete Credential Details Grid (2 Columns × 3 Crisp Cards)
  const credY = 584;
  const colGap = 24;
  const colW = Math.floor((innerW - colGap) / 2);
  const rowH = 122;
  const fields = [
    { label: 'TÊN ĐĂNG NHẬP (USERNAME)', val: rec.username || '—', mono: true, color: theme.accentB },
    { label: 'EMAIL TÀI KHOẢN', val: rec.email, mono: false, color: theme.accentA },
    {
      label: rec.hasTempPassword ? 'MẬT KHẨU TẠM (CHỈ DÙNG LẦN ĐẦU)' : 'TRẠNG THÁI MẬT KHẨU',
      val: rec.hasTempPassword ? (showPassword ? rec.tempPassword : '••••••••••') : 'Đã mã hóa bảo mật PBKDF2',
      mono: true,
      color: theme.accentC,
      highlight: rec.hasTempPassword
    },
    { label: 'GIỚI HẠN THIẾT BỊ ĐỒNG THỜI', val: `Tối đa ${rec.maxDevices} thiết bị cùng lúc`, mono: false, color: '#34d399' },
    { label: 'THỜI HẠN SỬ DỤNG TÀI KHOẢN', val: rec.expiresLabel, mono: false, color: theme.accentA },
    {
      label: 'YÊU CẦU BẢO MẬT LẦN ĐẦU',
      val: rec.mustChangePassword ? 'Đổi sang mật khẩu riêng khi vào lần đầu' : 'Tài khoản đã kích hoạt sẵn sàng học',
      mono: false,
      color: theme.accentB
    }
  ];

  fields.forEach((f, idx) => {
    const r = Math.floor(idx / 2);
    const c = idx % 2;
    const fx = innerX + c * (colW + colGap);
    const fy = credY + r * (rowH + 18);
    drawRoundedRectPath(ctx, fx, fy, colW, rowH, 24);
    ctx.fillStyle = f.highlight ? 'rgba(253, 224, 71, 0.11)' : 'rgba(9, 14, 34, 0.78)';
    ctx.fill();
    ctx.strokeStyle = f.highlight ? theme.accentC : `${f.color}55`;
    ctx.lineWidth = f.highlight ? 3 : 2;
    ctx.stroke();

    // Accent pill left bar
    drawRoundedRectPath(ctx, fx + 14, fy + 22, 6, rowH - 44, 3);
    ctx.fillStyle = f.color;
    ctx.fill();

    ctx.fillStyle = f.color;
    ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText(f.label, fx + 34, fy + 44);

    ctx.fillStyle = '#ffffff';
    ctx.font = f.mono
      ? '800 30px "JetBrains Mono", monospace'
      : '700 24px "Be Vietnam Pro", sans-serif';
    const vStr = String(f.val || '—');
    const clipped = vStr.length > 34 ? `${vStr.slice(0, 33)}…` : vStr;
    ctx.fillText(clipped, fx + 34, fy + 90);
  });

  // 6. Scannable Real QR Code Box + 3-Step Onboarding Guide
  const qrBlockY = 1018;
  const qrBlockH = 448;
  drawRoundedRectPath(ctx, innerX, qrBlockY, innerW, qrBlockH, 32);
  ctx.fillStyle = 'rgba(10, 16, 40, 0.84)';
  ctx.fill();
  ctx.strokeStyle = `${theme.accentC}77`;
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Left: Pure Scannable QR Code rendered cleanly on snow-white rounded plaque
  const qrPlaqueX = innerX + 34;
  const qrPlaqueY = qrBlockY + 34;
  const qrPlaqueSize = 330;
  drawRoundedRectPath(ctx, qrPlaqueX, qrPlaqueY, qrPlaqueSize, qrPlaqueSize, 26);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = theme.accentC;
  ctx.lineWidth = 4;
  ctx.stroke();

  const qr = generateQrMatrix(rec.loginUrl);
  const quiet = 2;
  const cell = Math.floor((qrPlaqueSize - 32) / (qr.size + quiet * 2));
  const qrDrawSize = cell * (qr.size + quiet * 2);
  const qx0 = qrPlaqueX + Math.floor((qrPlaqueSize - qrDrawSize) / 2);
  const qy0 = qrPlaqueY + Math.floor((qrPlaqueSize - qrDrawSize) / 2);
  ctx.fillStyle = '#091026';
  for (let r = 0; r < qr.size; r += 1) {
    for (let c = 0; c < qr.size; c += 1) {
      if (qr.modules[r][c]) {
        ctx.fillRect(qx0 + (c + quiet) * cell, qy0 + (r + quiet) * cell, cell, cell);
      }
    }
  }

  ctx.fillStyle = theme.accentC;
  ctx.font = '800 18px "Be Vietnam Pro", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('QUÉT CAMERA ĐỂ ĐĂNG NHẬP NGAY', qrPlaqueX + qrPlaqueSize / 2, qrPlaqueY + qrPlaqueSize + 36);
  ctx.textAlign = 'left';

  // Right: 3-Step Visual Guide + Direct Login Link Pill
  const gx = qrPlaqueX + qrPlaqueSize + 44;
  const gw = innerW - (gx - innerX) - 34;
  ctx.fillStyle = theme.accentA;
  ctx.font = '800 24px "Be Vietnam Pro", sans-serif';
  ctx.fillText('HƯỚNG DẪN ĐĂNG NHẬP SIÊU NHANH (3 BƯỚC)', gx, qrBlockY + 62);

  const steps = [
    ['BƯỚC 1', 'Quét mã QR bên trái bằng Camera điện thoại hoặc mở đường link đăng nhập bên dưới.'],
    ['BƯỚC 2', `Nhập Tên đăng nhập "@${rec.username}" (hoặc Email) và Mật khẩu tạm được cấp.`],
    ['BƯỚC 3', 'Đổi sang mật khẩu cá nhân bảo mật cao & lưu ứng dụng ra màn hình chính (PWA).']
  ];
  let sy = qrBlockY + 96;
  steps.forEach(([tag, desc], idx) => {
    const col = [theme.accentB, theme.accentA, '#34d399'][idx];
    drawRoundedRectPath(ctx, gx, sy, 120, 38, 12);
    ctx.fillStyle = `${col}30`;
    ctx.fill();
    ctx.strokeStyle = col;
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = col;
    ctx.font = '800 17px "Be Vietnam Pro", sans-serif';
    ctx.fillText(tag, gx + 20, sy + 25);

    ctx.fillStyle = '#f1f5f9';
    ctx.font = '600 20px "Be Vietnam Pro", sans-serif';
    const dLines = wrapCanvasText(ctx, desc, gw - 140);
    dLines.forEach((ln, li) => ctx.fillText(ln, gx + 138, sy + 24 + li * 28));
    sy += 82;
  });

  // Direct URL box
  drawRoundedRectPath(ctx, gx, qrBlockY + 356, gw, 58, 16);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.14)';
  ctx.fill();
  ctx.strokeStyle = theme.accentB;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#e0f2fe';
  ctx.font = '700 19px "JetBrains Mono", monospace';
  const cleanUrl = rec.loginUrl.replace(/^https?:\/\//, '');
  ctx.fillText(`🌐 ${cleanUrl.length > 52 ? `${cleanUrl.slice(0, 51)}…` : cleanUrl}`, gx + 18, qrBlockY + 392);

  // 7. 5 Featured Account Privileges Ribbon
  const privY = 1498;
  drawRoundedRectPath(ctx, innerX, privY, innerW, 250, 30);
  ctx.fillStyle = 'rgba(12, 18, 44, 0.78)';
  ctx.fill();
  ctx.strokeStyle = `${theme.accentA}55`;
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = theme.accentC;
  ctx.font = '800 22px "Be Vietnam Pro", sans-serif';
  ctx.fillText('✨ QUYỀN LỢI HỌC TẬP TOÀN DIỆN ĐƯỢC MỞ KHÓA TRONG TÀI KHOẢN NÀY', innerX + 32, privY + 46);

  const perks = [
    ['📘 3.829+ Từ Điển 3D', 'Anh Longman & Hoa HSK 3.0'],
    ['📝 3.700+ Đề Thi 100 Câu', 'IELTS • TOEIC • VSTEP • HSK'],
    ['🗣️ 97 Mẫu Nối–Bỏ Từ', 'Nghe hiểu chuẩn bản xứ'],
    ['🌱 Vườn 600 Loài & PvZ', 'Giải đúng bài tập mới chơi'],
    ['🎥 Zoom & Gia Sư AI 24/7', 'Đồng bộ Cloud mọi thiết bị']
  ];
  const pw = Math.floor((innerW - 64 - 4 * 16) / 5);
  perks.forEach(([pt, pd], idx) => {
    const px = innerX + 32 + idx * (pw + 16);
    const py = privY + 74;
    drawRoundedRectPath(ctx, px, py, pw, 146, 20);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '800 19px "Be Vietnam Pro", sans-serif';
    wrapCanvasText(ctx, pt, pw - 24).forEach((ln, li) => ctx.fillText(ln, px + 14, py + 40 + li * 26));
    ctx.fillStyle = theme.textSub;
    ctx.font = '600 16px "Be Vietnam Pro", sans-serif';
    wrapCanvasText(ctx, pd, pw - 24).forEach((ln, li) => ctx.fillText(ln, px + 14, py + 96 + li * 22));
  });

  // 8. Official Security Seal Footer
  const footY = 1782;
  drawRoundedRectPath(ctx, innerX, footY, innerW, 134, 24);
  ctx.fillStyle = 'rgba(244, 63, 94, 0.12)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#fecdd3';
  ctx.font = '800 20px "Be Vietnam Pro", sans-serif';
  ctx.fillText('🛡️ BẢO MẬT TÀI KHOẢN & CHÍNH SÁCH SỬ DỤNG AN TOÀN', innerX + 30, footY + 42);
  ctx.fillStyle = '#f8fafc';
  ctx.font = '600 18px "Be Vietnam Pro", sans-serif';
  ctx.fillText(
    '• Mật khẩu được bảo vệ bằng hàm băm mã hóa PBKDF2 + phiên HMAC-SHA256 cô lập dữ liệu riêng từng học viên.',
    innerX + 30,
    footY + 78
  );
  ctx.fillText(
    `• Tuyệt đối không gửi mật khẩu công khai lên nhóm chat. Nếu quên mật khẩu, liên hệ Quản trị viên ${rec.appName}.`,
    innerX + 30,
    footY + 108
  );

  const dataUrl = canvas.toDataURL('image/png');
  const blobPromise = new Promise((resolve) => canvas.toBlob((b) => resolve(b), 'image/png'));
  return { canvas, dataUrl, blobPromise, record: rec, theme };
}

function triggerBlobDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
    URL.revokeObjectURL(url);
  }, 1500);
}

export async function downloadCredentialCardPng(item, options = {}) {
  const { blobPromise, record } = await renderCredentialCardToCanvas(item, options);
  const blob = await blobPromise;
  if (!blob) throw new Error('Không tạo được ảnh PNG');
  const safeUser = (record.username || 'hoc_vien').replace(/[^a-zA-Z0-9_-]/g, '_');
  triggerBlobDownload(blob, `The_Tai_Khoan_${safeUser}_${record.cardCode}.png`);
  return { ok: true, record };
}

export async function copyCredentialCardImageToClipboard(item, options = {}) {
  const { blobPromise, record } = await renderCredentialCardToCanvas(item, options);
  const blob = await blobPromise;
  if (!blob) throw new Error('Không tạo được ảnh thẻ');
  if (typeof navigator !== 'undefined' && navigator.clipboard?.write && typeof window !== 'undefined' && window.ClipboardItem) {
    await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })]);
    return { ok: true, mode: 'clipboard', record };
  }
  const safeUser = (record.username || 'hoc_vien').replace(/[^a-zA-Z0-9_-]/g, '_');
  triggerBlobDownload(blob, `The_Tai_Khoan_${safeUser}_${record.cardCode}.png`);
  return { ok: true, mode: 'download_fallback', record };
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/**
 * Generates an executive, print-ready HTML/Word document for single or multiple accounts
 */
export function buildCredentialDocumentHtml(items = [], options = {}) {
  const list = Array.isArray(items) ? items : [items];
  const includePassword = options.includePassword !== false;

  const cardsHtml = list
    .map((it) => {
      const rec = normalizeCredentialRecord(it, options);
      const qrUri = buildQrSvgDataUri(rec.loginUrl, { dark: '#0f172a', light: '#ffffff', quiet: 2 });
      const pwdText = rec.hasTempPassword
        ? (includePassword ? rec.tempPassword : '•••••••••• (Liên hệ Admin)')
        : 'Đã bảo mật mã hóa PBKDF2';
      return `
        <div class="sheet">
          <div class="header">
            <div class="brand">
              <div class="kicker">HỌC VIỆN SONG NGỮ ANH – TRUNG 3D &amp; SIÊU AI</div>
              <h1>${escapeHtml(rec.appName)} — ${escapeHtml(rec.roleMeta.title)}</h1>
            </div>
            <div class="serial">
              <span>MÃ THẺ</span>
              <strong>${escapeHtml(rec.cardCode)}</strong>
            </div>
          </div>

          <div class="hero">
            <div>
              <div class="role-badge">${escapeHtml(rec.roleMeta.icon)} ${escapeHtml(rec.roleMeta.short)} • Cấp ${escapeHtml(rec.level)}</div>
              <h2>${escapeHtml(rec.displayName)}</h2>
              <p class="sub">Lớp / Nhóm: <strong>${escapeHtml(rec.className)}</strong> &nbsp;|&nbsp; Ngày cấp: ${escapeHtml(rec.issuedAt)}</p>
            </div>
            <div class="qr-box">
              <img src="${qrUri}" width="118" height="118" alt="QR Đăng nhập" />
              <div>Quét đăng nhập ngay</div>
            </div>
          </div>

          <table class="cred-table">
            <tr><th>Tên đăng nhập (Username)</th><td class="mono">${escapeHtml(rec.username)}</td></tr>
            <tr><th>Email đăng nhập</th><td>${escapeHtml(rec.email)}</td></tr>
            <tr><th>${rec.hasTempPassword ? 'Mật khẩu tạm (chỉ dùng lần đầu)' : 'Mật khẩu tài khoản'}</th><td class="mono pwd">${escapeHtml(pwdText)}</td></tr>
            <tr><th>Liên kết đăng nhập chính thức</th><td><a href="${escapeHtml(rec.loginUrl)}">${escapeHtml(rec.loginUrl)}</a></td></tr>
            <tr><th>Giới hạn thiết bị đồng thời</th><td>Tối đa <strong>${rec.maxDevices} thiết bị</strong> đăng nhập cùng lúc</td></tr>
            <tr><th>Thời hạn sử dụng</th><td>${escapeHtml(rec.expiresLabel)}</td></tr>
            <tr><th>Bảo mật lần đầu</th><td>${rec.mustChangePassword ? 'Hệ thống yêu cầu đổi sang mật khẩu cá nhân mới ngay khi đăng nhập lần đầu.' : 'Tài khoản đã sẵn sàng sử dụng trên Web, iPhone & Android.'}</td></tr>
          </table>

          <div class="steps">
            <h3>HƯỚNG DẪN ĐĂNG NHẬP &amp; SỬ DỤNG TRONG 3 BƯỚC</h3>
            <ol>
              <li><strong>Bước 1:</strong> Quét mã QR phía trên bằng Camera điện thoại hoặc mở đường dẫn <code>${escapeHtml(rec.loginUrl)}</code>.</li>
              <li><strong>Bước 2:</strong> Nhập đúng Tên đăng nhập <code>${escapeHtml(rec.username)}</code> và Mật khẩu tạm.</li>
              <li><strong>Bước 3:</strong> Đổi mật khẩu bảo mật riêng, chọn "Thêm vào Màn hình chính" (PWA) để học mượt như ứng dụng gốc.</li>
            </ol>
          </div>

          <div class="footer">
            <div>🛡️ <strong>Lưu ý bảo mật:</strong> Giữ kín phiếu này và không chia sẻ mật khẩu công khai. Mọi dữ liệu học tập được cô lập và đồng bộ đám mây Cloudflare.</div>
            <div class="sig">Xác nhận bởi Quản Trị Học Viện • ${escapeHtml(rec.appName)}</div>
          </div>
        </div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" lang="vi">
<head>
  <meta charset="UTF-8" />
  <title>Phiếu Cấp Tài Khoản — Kids Academy Pro</title>
  <style>
    body { font-family: 'Segoe UI', Arial, sans-serif; background: #f1f5f9; color: #0f172a; margin: 0; padding: 24px; }
    .sheet { max-width: 780px; margin: 0 auto 28px; background: #ffffff; border: 2px solid #c084fc; border-radius: 18px; padding: 26px 30px; page-break-after: always; }
    .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 14px; margin-bottom: 18px; }
    .kicker { font-size: 11px; font-weight: 800; color: #7c3aed; letter-spacing: 0.08em; }
    .header h1 { font-size: 20px; margin: 4px 0 0; color: #0f172a; }
    .serial { background: #fdf4ff; border: 1.5px solid #d946ef; border-radius: 12px; padding: 8px 14px; text-align: center; }
    .serial span { display: block; font-size: 10px; font-weight: 700; color: #86198f; }
    .serial strong { font-size: 15px; font-family: Consolas, monospace; color: #0f172a; }
    .hero { display: flex; justify-content: space-between; align-items: center; gap: 18px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 14px; padding: 16px 20px; margin-bottom: 18px; }
    .role-badge { display: inline-block; background: #ede9fe; color: #5b21b6; font-size: 12px; font-weight: 800; padding: 4px 12px; border-radius: 999px; margin-bottom: 6px; }
    .hero h2 { margin: 4px 0; font-size: 24px; color: #0f172a; }
    .sub { margin: 0; font-size: 12.5px; color: #475569; }
    .qr-box { text-align: center; background: #fff; border: 1.5px solid #94a3b8; border-radius: 12px; padding: 8px; }
    .qr-box div { font-size: 10px; font-weight: 700; color: #334155; margin-top: 4px; }
    .cred-table { width: 100%; border-collapse: collapse; margin-bottom: 18px; }
    .cred-table th, .cred-table td { border: 1px solid #cbd5e1; padding: 10px 14px; font-size: 13px; text-align: left; }
    .cred-table th { width: 36%; background: #f8fafc; color: #334155; font-weight: 700; }
    .mono { font-family: Consolas, 'Courier New', monospace; font-weight: 800; font-size: 14px; }
    .pwd { color: #b45309; background: #fffbeb; }
    .steps { background: #eff6ff; border: 1px solid #93c5fd; border-radius: 12px; padding: 14px 18px; margin-bottom: 16px; }
    .steps h3 { margin: 0 0 8px; font-size: 13px; color: #1d4ed8; }
    .steps ol { margin: 0; padding-left: 20px; font-size: 12.5px; line-height: 1.65; }
    .footer { font-size: 11.5px; color: #475569; border-top: 1px dashed #cbd5e1; padding-top: 12px; display: flex; justify-content: space-between; gap: 12px; }
    .sig { font-weight: 700; color: #0f172a; white-space: nowrap; }
    @media print { body { background: #fff; padding: 0; } .sheet { border: 1.5px solid #6366f1; margin: 0 auto 12px; } }
  </style>
</head>
<body>${cardsHtml}</body>
</html>`;
}

export function downloadCredentialWordDoc(items, options = {}) {
  const list = Array.isArray(items) ? items : [items];
  const html = buildCredentialDocumentHtml(list, options);
  const blob = new Blob(['\ufeff', html], { type: 'application/msword;charset=utf-8' });
  const firstRec = normalizeCredentialRecord(list[0], options);
  const nameSlug = list.length > 1
    ? `Danh_Sach_${list.length}_Tai_Khoan`
    : (firstRec.username || 'hoc_vien').replace(/[^a-zA-Z0-9_-]/g, '_');
  triggerBlobDownload(blob, `Phieu_Tai_Khoan_${nameSlug}.doc`);
  return { ok: true, count: list.length };
}

export function downloadCredentialTextFile(items, options = {}) {
  const list = Array.isArray(items) ? items : [items];
  const content = list.map((it) => buildExecutiveZaloMessage(it, options)).join('\n\n================================================\n\n');
  const blob = new Blob(['\ufeff', content], { type: 'text/plain;charset=utf-8' });
  const firstRec = normalizeCredentialRecord(list[0], options);
  const nameSlug = list.length > 1
    ? `Danh_Sach_${list.length}_Tai_Khoan`
    : (firstRec.username || 'hoc_vien').replace(/[^a-zA-Z0-9_-]/g, '_');
  triggerBlobDownload(blob, `Thong_Tin_Tai_Khoan_${nameSlug}.txt`);
  return { ok: true, count: list.length };
}

export function openPrintableCredentialSheet(items, options = {}) {
  const list = Array.isArray(items) ? items : [items];
  const html = buildCredentialDocumentHtml(list, options);
  const win = typeof window !== 'undefined' ? window.open('', '_blank', 'width=900,height=960') : null;
  if (win) {
    win.document.open();
    win.document.write(html);
    win.document.close();
    setTimeout(() => {
      try { win.print(); } catch {}
    }, 350);
    return { ok: true, mode: 'print_window' };
  }
  const blob = new Blob(['\ufeff', html], { type: 'text/html;charset=utf-8' });
  triggerBlobDownload(blob, `Phieu_In_Tai_Khoan_${list.length}.html`);
  return { ok: true, mode: 'html_download' };
}
