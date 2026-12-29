import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IOS_ADBLOCK_MODES,
  IOS_ADBLOCK_UPSTREAMS,
  IOS_ADBLOCK_CATEGORY_CATALOG,
  getDefaultIosAdblockCategories,
  sanitizeIosAdblockConfig,
  evaluateDomainPolicy,
  parseDnsWireQuery,
  buildBlockedDnsWireResponse,
  buildIosMobileConfigXml,
  encodeBytesToBase64Url,
  decodeBase64UrlToBytes,
  getCuratedBlocklistStats
} from '../worker/iosAdblockEngine.js';
import { inspectRequestWithSuperWaf } from '../worker/securityHelpers.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function buildTestDnsQueryPacket(domain, qtype = 1) {
  const labels = domain.split('.');
  const qnameBytes = [];
  for (const label of labels) {
    qnameBytes.push(label.length);
    for (let i = 0; i < label.length; i += 1) {
      qnameBytes.push(label.charCodeAt(i));
    }
  }
  qnameBytes.push(0);
  const packet = new Uint8Array(12 + qnameBytes.length + 4);
  // TxID = 0xAB12, Standard query RD=1, QDCOUNT=1
  packet[0] = 0xab;
  packet[1] = 0x12;
  packet[2] = 0x01;
  packet[3] = 0x00;
  packet[4] = 0x00;
  packet[5] = 0x01;
  packet.set(qnameBytes, 12);
  const tail = 12 + qnameBytes.length;
  packet[tail] = (qtype >> 8) & 0xff;
  packet[tail + 1] = qtype & 0xff;
  packet[tail + 2] = 0x00;
  packet[tail + 3] = 0x01; // IN
  return packet;
}

test('v139-1: Curated iOS AdBlock catalog includes 6 live modes, 5 verified upstreams, 8 categories & 300+ ad domains', () => {
  assert.equal(IOS_ADBLOCK_MODES.length, 6);
  assert.ok(IOS_ADBLOCK_UPSTREAMS.adguard_family.dohUrl === 'https://dns-family.adguard.com/dns-query');
  assert.ok(IOS_ADBLOCK_UPSTREAMS.adguard_standard.dohUrl === 'https://dns.adguard-dns.com/dns-query');
  assert.ok(IOS_ADBLOCK_UPSTREAMS.controld_family.dohUrl === 'https://freedns.controld.com/family');
  assert.ok(IOS_ADBLOCK_UPSTREAMS.controld_p2.dohUrl === 'https://freedns.controld.com/p2');
  assert.ok(IOS_ADBLOCK_UPSTREAMS.cloudflare_family.dohUrl === 'https://family.cloudflare-dns.com/dns-query');
  assert.equal(IOS_ADBLOCK_CATEGORY_CATALOG.length, 8);
  const stats = getCuratedBlocklistStats();
  assert.ok(stats.totalBuiltInDomains >= 300, `Expected >= 300 curated mobile ad domains, got ${stats.totalBuiltInDomains}`);
});

test('v139-2: RFC 1035 / RFC 8484 DNS wire parser & zero-latency response synthesizer handle A, AAAA & HTTPS (type 65)', () => {
  // 1) Type A (IPv4) -> 0.0.0.0 answer
  const qA = buildTestDnsQueryPacket('googleads.g.doubleclick.net', 1);
  const b64 = encodeBytesToBase64Url(qA);
  const roundtrip = decodeBase64UrlToBytes(b64);
  const parsedA = parseDnsWireQuery(roundtrip);
  assert.equal(parsedA.ok, true);
  assert.equal(parsedA.domain, 'googleads.g.doubleclick.net');
  assert.equal(parsedA.qtype, 1);

  const respA = buildBlockedDnsWireResponse(roundtrip, parsedA);
  assert.equal(respA[0], 0xab);
  assert.equal(respA[1], 0x12);
  assert.equal((respA[2] & 0x80) !== 0, true, 'QR response bit must be 1');
  assert.equal((respA[6] << 8) | respA[7], 1, 'ANCOUNT must be 1 for A block');
  assert.deepEqual(Array.from(respA.subarray(respA.length - 4)), [0, 0, 0, 0], 'A answer must be 0.0.0.0');

  // 2) Type AAAA (IPv6) -> :: (16 zero bytes)
  const qAAAA = buildTestDnsQueryPacket('ms.applovin.com', 28);
  const parsedAAAA = parseDnsWireQuery(qAAAA);
  const respAAAA = buildBlockedDnsWireResponse(qAAAA, parsedAAAA);
  assert.equal((respAAAA[6] << 8) | respAAAA[7], 1, 'ANCOUNT must be 1 for AAAA block');
  assert.deepEqual(Array.from(respAAAA.subarray(respAAAA.length - 16)), new Array(16).fill(0), 'AAAA answer must be ::');

  // 3) Type HTTPS (65) — critical for iOS 16–18 Safari/App fast fail without retry loop
  const qHttps = buildTestDnsQueryPacket('unityads.unity3d.com', 65);
  const parsedHttps = parseDnsWireQuery(qHttps);
  const respHttps = buildBlockedDnsWireResponse(qHttps, parsedHttps);
  assert.equal((respHttps[6] << 8) | respHttps[7], 0, 'ANCOUNT must be 0 for HTTPS RR');
  assert.equal(respHttps[3] & 0x0f, 0, 'RCODE must be NOERROR');
});

test('v139-3: Domain policy engine enforces Apple Core Safe -> Custom Whitelist -> Custom Blacklist -> 8 Categories precedence', () => {
  const baseCfg = sanitizeIosAdblockConfig({
    categories: getDefaultIosAdblockCategories(),
    customBlacklist: ['custom-annoying-ads.vn', 'kids-english-agent.leluongbaonguyen.workers.dev'],
    customWhitelist: ['pagead2.googlesyndication.com']
  });

  // Core Apple & Kids Academy domains can NEVER be blocked even if placed in blacklist
  const safe1 = evaluateDomainPolicy('kids-english-agent.leluongbaonguyen.workers.dev', baseCfg);
  assert.equal(safe1.action, 'allow');
  assert.equal(safe1.reason, 'core_safe');

  const safe2 = evaluateDomainPolicy('captive.apple.com', baseCfg);
  assert.equal(safe2.action, 'allow');
  assert.equal(safe2.reason, 'core_safe');

  // Custom Whitelist wins over built-in ad category & bypasses upstream filtering
  const wl = evaluateDomainPolicy('pagead2.googlesyndication.com', baseCfg);
  assert.equal(wl.action, 'allow');
  assert.equal(wl.reason, 'custom_whitelist');
  assert.equal(wl.bypassUpstreamFilter, true);

  // Custom Blacklist matches exact and subdomains
  const bl = evaluateDomainPolicy('cdn.custom-annoying-ads.vn', baseCfg);
  assert.equal(bl.action, 'block');
  assert.equal(bl.category, 'custom_blacklist');

  // Built-in iOS app-open & VN ad categories block accurately
  const admob = evaluateDomainPolicy('pubads.g.doubleclick.net', baseCfg);
  assert.equal(admob.action, 'block');
  assert.equal(admob.category, 'app_open_interstitial');

  const admicro = evaluateDomainPolicy('admicro1.vcmedia.vn', baseCfg);
  assert.equal(admicro.action, 'block');
  assert.equal(admicro.category, 'vn_local_ads');

  // Distraction Study Mode is OFF by default, blocks TikTok when enabled
  assert.equal(evaluateDomainPolicy('www.tiktok.com', baseCfg).action, 'allow');
  const studyCfg = sanitizeIosAdblockConfig({
    ...baseCfg,
    categories: { ...baseCfg.categories, distraction_study_mode: true }
  });
  const studyHit = evaluateDomainPolicy('www.tiktok.com', studyCfg);
  assert.equal(studyHit.action, 'block');
  assert.equal(studyHit.category, 'distraction_study_mode');
});

test('v139-4: Apple .mobileconfig XML generator outputs valid com.apple.dnsSettings.managed HTTPS profile without supervised-only flags', () => {
  const xmlEdge = buildIosMobileConfigXml({
    origin: 'https://kids-english-agent.leluongbaonguyen.workers.dev',
    shieldKey: 'ma_testkey123456',
    config: {
      mode: 'kids_edge_shield',
      excludeWifiSsids: ['School & Lab <WiFi>'],
      disableOnCellular: false
    }
  });

  assert.match(xmlEdge, /<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xmlEdge, /<string>com\.apple\.dnsSettings\.managed<\/string>/);
  assert.match(xmlEdge, /<key>DNSProtocol<\/key>\s*<string>HTTPS<\/string>/);
  assert.match(xmlEdge, /https:\/\/kids-english-agent\.leluongbaonguyen\.workers\.dev\/api\/v1\/ios-adblock\/dns-query\?k=ma_testkey123456/);
  assert.match(xmlEdge, /School &amp; Lab &lt;WiFi&gt;/, 'SSID special XML characters must be escaped cleanly');
  assert.match(xmlEdge, /<key>PayloadRemovalDisallowed<\/key>\s*<false\/>/);
  assert.ok(!xmlEdge.includes('ProhibitDisablement'), 'Must omit supervised-only ProhibitDisablement key for personal iPhones');

  const xmlAdguard = buildIosMobileConfigXml({
    origin: 'https://kids-english-agent.leluongbaonguyen.workers.dev',
    shieldKey: 'ma_testkey123456',
    config: { mode: 'adguard_family' }
  });
  assert.match(xmlAdguard, /https:\/\/dns-family\.adguard\.com\/dns-query/);
  assert.match(xmlAdguard, /94\.140\.14\.15/);

  const xmlNextDns = buildIosMobileConfigXml({
    origin: 'https://kids-english-agent.leluongbaonguyen.workers.dev',
    shieldKey: 'ma_testkey123456',
    config: { mode: 'nextdns_custom', nextdnsId: 'a1b2c3' }
  });
  assert.match(xmlNextDns, /https:\/\/dns\.nextdns\.io\/a1b2c3\/iPhone-Minh-Anh/);
});

test('v139-5: Super WAF exempts binary RFC 8484 DoH endpoint & UI/Worker enforce strict Minh Anh fail-closed access', () => {
  const dohReq = new Request('https://kids-english-agent.leluongbaonguyen.workers.dev/api/v1/ios-adblock/dns-query?k=ma_test&dns=AAABAAABAAAAAAAAA3d3dwZnb29nbGUDY29tAAABAAE');
  const verdict = inspectRequestWithSuperWaf(dohReq, new URL(dohReq.url), { shieldMode: 'under_attack' });
  assert.equal(verdict.blocked, false, 'iOS mDNSResponder binary DoH query must never be blocked by WAF');

  const workerIdx = readText('worker/index.js');
  assert.match(workerIdx, /\/api\/v1\/ios-adblock\/dns-query/);
  assert.match(workerIdx, /\/api\/v1\/ios-adblock\/profile\.mobileconfig/);
  assert.match(workerIdx, /application\/x-apple-aspen-config/);
  assert.match(workerIdx, /isMinhAnhPlannerAccount\(user\)/);

  const appSrc = readText('client/src/App.jsx');
  const mobileHome = readText('client/src/components/MobileNativeHomeApp.jsx');
  const routerSrc = readText('client/src/components/stages/StageIndependentRouter.jsx');
  const sidebarSrc = readText('client/src/components/SystemVerticalSidebar.jsx');
  const drawerSrc = readText('client/src/components/AppLauncherDrawer.jsx');
  const shieldPage = readText('client/src/components/IphoneAdBlockShieldPage.jsx');

  assert.match(appSrc, /IphoneAdBlockShieldPage/);
  assert.match(appSrc, /canUseIphoneAdBlock/);
  assert.match(mobileHome, /data-mobile-minhanh-adblock-pill="true"/);
  assert.match(routerSrc, /data-desktop-minhanh-adblock-strip="true"/);
  assert.match(sidebarSrc, /id: 'iphone_adblock'/);
  assert.match(drawerSrc, /id: 'iphone_adblock'/);
  assert.match(shieldPage, /data-iphone-adblock-shield-page="v139"/);
  assert.match(shieldPage, /buildQrSvgDataUri/);
  assert.ok(!/backdrop-filter\s*:/i.test(shieldPage), 'Must contain zero backdrop-filter declarations');
});
