import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import { generateQrMatrix, buildQrSvgDataUri } from '../client/src/utils/qrCodeGenerator.js';
import {
  CREDENTIAL_CARD_THEMES,
  resolveCardTheme,
  normalizeCredentialRecord,
  buildExecutiveZaloMessage,
  buildCredentialDocumentHtml
} from '../client/src/services/credentialCardExporter.js';
import {
  DEFAULT_CLOUD_GLASS_CONFIG,
  GLASS_LEVEL_OPTIONS,
  CLOUD_VEIN_OPTIONS,
  THEME_BORDER_SYNC_OPTIONS,
  sanitizeCloudGlassConfig
} from '../client/src/services/cloudGlassStudioService.js';

const ROOT = process.cwd();
const readUtf8 = (relPath) => fs.readFileSync(path.join(ROOT, relPath), 'utf8');

test('Offline ISO/IEC 18004 QR Code Generator builds valid matrix & SVG data URI for login URL', () => {
  const loginUrl = 'https://kids-english-agent.leluongbaonguyen.workers.dev/#/dang-nhap';
  const qr = generateQrMatrix(loginUrl);

  assert.ok(qr.version >= 2 && qr.version <= 10, `Expected QR version 2..10, got ${qr.version}`);
  assert.equal(qr.size, 17 + 4 * qr.version);
  assert.equal(qr.modules.length, qr.size);
  assert.equal(qr.modules[0].length, qr.size);

  // Verify Top-Left 7x7 finder pattern outer dark border & center 3x3 dark block
  for (let i = 0; i < 7; i++) {
    assert.equal(Boolean(qr.modules[0][i]), true);
    assert.equal(Boolean(qr.modules[6][i]), true);
    assert.equal(Boolean(qr.modules[i][0]), true);
    assert.equal(Boolean(qr.modules[i][6]), true);
  }
  assert.equal(Boolean(qr.modules[3][3]), true);
  assert.equal(Boolean(qr.modules[1][1]), false);

  // Verify Top-Right & Bottom-Left finder centers
  const s = qr.size;
  assert.equal(Boolean(qr.modules[3][s - 4]), true);
  assert.equal(Boolean(qr.modules[s - 4][3]), true);

  const svgUri = buildQrSvgDataUri(loginUrl);
  assert.ok(svgUri.startsWith('data:image/svg+xml;charset=utf-8,'));
  assert.ok(svgUri.includes('%3Csvg'));
  assert.ok(svgUri.includes('%3Crect'));
});

test('VIP Account Credential Card Exporter formats executive Zalo message, Word/HTML doc & all 4 card themes cleanly', () => {
  assert.equal(CREDENTIAL_CARD_THEMES.length, 4);
  for (const t of CREDENTIAL_CARD_THEMES) {
    const resolved = resolveCardTheme(t.id, 'astral_moon_fox');
    assert.ok(resolved.accentA && resolved.accentB && resolved.accentC);
    assert.ok(resolved.mascotPath.startsWith('/mascots/'));
  }

  const sampleItem = {
    user: {
      id: 'usr_9821ab',
      displayName: 'Nguyễn Văn Ngoan',
      username: 'nguyenvanngoan',
      email: 'nguyenvanngoan@gmail.com',
      role: 'student',
      level: 'L2',
      className: 'Lớp Anh – Hoa Nhí Pro',
      maxDevices: 2,
      mustChangePassword: true
    },
    oneTimeTemporaryPassword: 'KA-9824-VIP'
  };

  const rec = normalizeCredentialRecord(sampleItem, {
    loginUrl: 'https://kids-english-agent.leluongbaonguyen.workers.dev/#/dang-nhap'
  });
  assert.equal(rec.displayName, 'Nguyễn Văn Ngoan');
  assert.equal(rec.username, 'nguyenvanngoan');
  assert.equal(rec.maxDevices, 2);
  assert.equal(rec.hasTempPassword, true);
  assert.match(rec.cardCode, /^KA-[A-Z0-9]{6}$/);

  const zaloMsg = buildExecutiveZaloMessage(sampleItem, { includePassword: true });
  assert.ok(zaloMsg.includes('Nguyễn Văn Ngoan'));
  assert.ok(zaloMsg.includes('nguyenvanngoan'));
  assert.ok(zaloMsg.includes('KA-9824-VIP'));
  assert.ok(zaloMsg.includes('Tối đa 2 thiết bị'));
  assert.ok(!zaloMsg.includes('undefined'));

  const maskedMsg = buildExecutiveZaloMessage(sampleItem, { includePassword: false });
  assert.ok(!maskedMsg.includes('KA-9824-VIP'));

  const wordHtml = buildCredentialDocumentHtml([sampleItem, { user: { id: 'u2', displayName: 'Minh Anh', username: 'minh_anh', email: 'minhanh@academy.vn', role: 'student' } }], {
    includePassword: true
  });
  assert.ok(wordHtml.includes('urn:schemas-microsoft-com:office:word'));
  assert.ok(wordHtml.includes('data:image/svg+xml;charset=utf-8,'));
  assert.ok(wordHtml.includes('Nguyễn Văn Ngoan'));
  assert.ok(wordHtml.includes('Minh Anh'));
  assert.ok(!wordHtml.includes('undefined'));
});

test('Cloud-Glass Studio Service sanitizes options & enforces valid presets', () => {
  assert.equal(GLASS_LEVEL_OPTIONS.length, 3);
  assert.equal(CLOUD_VEIN_OPTIONS.length, 3);
  assert.equal(THEME_BORDER_SYNC_OPTIONS.length, 3);

  assert.deepEqual(sanitizeCloudGlassConfig(null), DEFAULT_CLOUD_GLASS_CONFIG);
  assert.deepEqual(
    sanitizeCloudGlassConfig({ glassLevel: 'hacked', cloudVeinLevel: 'bad', themeBorderSync: 'evil' }),
    DEFAULT_CLOUD_GLASS_CONFIG
  );
  assert.deepEqual(
    sanitizeCloudGlassConfig({ glassLevel: 'silk_mist', cloudVeinLevel: 'gentle', themeBorderSync: 'aurora' }),
    { glassLevel: 'silk_mist', cloudVeinLevel: 'gentle', themeBorderSync: 'aurora' }
  );
});

test('System-wide Cloud-Glass CSS, Theme-Adaptive Borders, UI Controls, Worker Sync & SW v106 are wired with ZERO active backdrop-filter', () => {
  const stylesDir = path.join(ROOT, 'client/src/styles');
  const cssFiles = fs.readdirSync(stylesDir).filter((f) => f.endsWith('.css'));
  for (const file of cssFiles) {
    const css = fs.readFileSync(path.join(stylesDir, file), 'utf8');
    assert.equal(
      /backdrop-filter\s*:(?!\s*none\b)/i.test(css),
      false,
      `Found active backdrop-filter blur in client/src/styles/${file}!`
    );
  }

  const cloudFrostCss = readUtf8('client/src/styles/cloudFrostTheme.css');
  assert.ok(cloudFrostCss.includes('--cloud-vein-tile-vivid'));
  assert.ok(cloudFrostCss.includes('--cf-shell-alpha'));
  assert.ok(cloudFrostCss.includes('--cf-theme-border'));
  assert.ok(cloudFrostCss.includes('html[data-cloud-vein="off"]'));

  const uniBorderCss = readUtf8('client/src/styles/universalBorderSystem.css');
  assert.ok(uniBorderCss.includes('var(--motif-accent-a'));
  assert.ok(uniBorderCss.includes('var(--motif-accent-b'));

  const animBorderCss = readUtf8('client/src/styles/animatedThemeBorders.css');
  assert.ok(animBorderCss.includes('html[data-theme-border-sync="aurora"]'));
  assert.ok(animBorderCss.includes('html[data-theme-border-sync="crisp"]'));

  const daylightCss = readUtf8('client/src/styles/softDaylightLayout.css');
  assert.ok(daylightCss.includes('--cf-day-shell-alpha'));
  assert.ok(daylightCss.includes('--cf-day-panel-alpha'));

  const headerJsx = readUtf8('client/src/components/Header.jsx');
  assert.ok(headerJsx.includes('data-header-cloud-glass-studio="true"'));

  const adminBackdropJsx = readUtf8('client/src/components/AdminBackdropStudioPanel.jsx');
  assert.ok(adminBackdropJsx.includes('data-admin-cloud-glass-studio="true"'));

  const adminDashJsx = readUtf8('client/src/components/AdminDashboardView.jsx');
  assert.ok(adminDashJsx.includes('data-admin-user-vip-card-btn="true"'));
  assert.ok(adminDashJsx.includes('onPublishCloudGlass'));

  const adminSecJsx = readUtf8('client/src/components/AdminSecurityAndVaultPanels.jsx');
  assert.ok(adminSecJsx.includes('AccountCredentialCardStudio'));
  assert.ok(adminSecJsx.includes('data-inspector-open-vip-card="true"'));

  const profileJsx = readUtf8('client/src/components/UserProfileAuthModal.jsx');
  assert.ok(profileJsx.includes('AccountCredentialCardStudio'));
  assert.ok(profileJsx.includes('data-profile-open-vip-card="true"'));

  const workerDo = readUtf8('worker/systemAdminDO.js');
  assert.ok(workerDo.includes('cloudGlassConfig'));

  const liveCfg = readUtf8('client/src/services/liveSystemConfig.js');
  assert.ok(liveCfg.includes('syncSystemDefaultCloudGlass'));

  const swJs = readUtf8('client/public/sw.js');
  assert.ok(swJs.includes("const CACHE_VERSION = 'v116';"));
});
