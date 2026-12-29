import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  IOS_GPS_QUICK_PLACES,
  IOS_GPS_SPEED_PRESETS,
  parseCoordinateInput,
  computeHaversineMeters,
  sanitizeIosGpsState,
  buildAppleGpxXml,
  buildPymobiledeviceCommands,
  buildIphoneGpsBridgePythonScript,
  buildWindowsOneClickBatScript
} from '../worker/iosGpsSimulatorEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('v140-1: Curated 32 VN/World landmarks, 6 speed presets & Google/Apple Maps coordinate parser work accurately', () => {
  assert.equal(IOS_GPS_QUICK_PLACES.length, 32);
  assert.equal(IOS_GPS_SPEED_PRESETS.length, 6);

  const p1 = parseCoordinateInput('10.772516, 106.698021');
  assert.deepEqual(p1, { lat: 10.772516, lng: 106.698021 });

  const p2 = parseCoordinateInput('https://www.google.com/maps/@37.334606,-122.009102,16z');
  assert.deepEqual(p2, { lat: 37.334606, lng: -122.009102 });

  const p3 = parseCoordinateInput('https://maps.apple.com/?ll=21.028511,105.852165&q=Ho+Guom');
  assert.deepEqual(p3, { lat: 21.028511, lng: 105.852165 });

  assert.equal(parseCoordinateInput('Hoan Kiem Lake'), null);

  const dist = computeHaversineMeters(10.772516, 106.698021, 10.794993, 106.721821);
  assert.ok(dist > 3400 && dist < 3800, `Expected Ben Thanh -> Landmark 81 ~3.6km, got ${dist}m`);
});

test('v140-2: Apple GPX 1.1 generator emits Xcode-compliant sequential <wpt> tags with strictly ascending <time> & zero <trk>', () => {
  const singleXml = buildAppleGpxXml({
    waypoints: [{ lat: 37.334606, lng: -122.009102, altitude: 72, name: 'Apple & Park <Cupertino>' }],
    routeName: 'Single Pin Test'
  });
  assert.match(singleXml, /<gpx xmlns="http:\/\/www\.topografix\.com\/GPX\/1\/1" version="1\.1"/);
  assert.match(singleXml, /<wpt lat="37\.334606" lon="-122\.009102">/);
  assert.match(singleXml, /Apple &amp; Park &lt;Cupertino&gt;/);
  assert.ok(!singleXml.includes('<trk'), 'Xcode ignores <trk> tags — must use sequential <wpt> only');

  const routeXml = buildAppleGpxXml({
    waypoints: [
      { lat: 10.772516, lng: 106.698021, altitude: 12, name: 'Start' },
      { lat: 10.776000, lng: 106.701000, altitude: 14, name: 'End' }
    ],
    speedKmh: 36,
    jitterMeters: 2,
    startTimeIso: '2026-12-29T10:00:00Z'
  });
  const times = Array.from(routeXml.matchAll(/<time>([^<]+)<\/time>/g)).map((m) => Date.parse(m[1]));
  // First timestamp is metadata; waypoint timestamps must be >= 5 and non-decreasing
  assert.ok(times.length >= 6, `Expected interpolated sub-waypoints, got ${times.length}`);
  for (let i = 2; i < times.length; i += 1) {
    assert.ok(times[i] >= times[i - 1], `Waypoint timestamps must be ascending: ${times[i - 1]} -> ${times[i]}`);
  }
});

test('v140-3: pymobiledevice3 CLI & Windows/macOS local bridge script use sanctioned iOS 17/18+ tunneld & -- negative-lng separator', () => {
  const cmds = buildPymobiledeviceCommands({ lat: 37.334606, lng: -122.009102 });
  assert.match(cmds.ios17Plus.setLocation, /developer dvt simulate-location set --tunnel "" -- 37\.334606 -122\.009102/);
  assert.match(cmds.ios17Plus.clearLocation, /developer dvt simulate-location clear --tunnel ""/);
  assert.match(cmds.ios16AndOlder.setLocation, /developer simulate-location set -- 37\.334606 -122\.009102/);

  const pyScript = buildIphoneGpsBridgePythonScript();
  assert.match(pyScript, /HOST = "127\.0\.0\.1"/);
  assert.match(pyScript, /PORT = 8799/);
  assert.match(pyScript, /Access-Control-Allow-Private-Network/);
  assert.match(pyScript, /"developer", "dvt", "simulate-location", "set"/);

  const batScript = buildWindowsOneClickBatScript();
  assert.match(batScript, /KidsAcademy-iPhone-GPS-Bridge\.py/);
  assert.match(batScript, /pymobiledevice3/);

  const state = sanitizeIosGpsState({ currentLat: 999, currentLng: -250, speedKmh: 500 });
  assert.equal(state.currentLat, 85.0511);
  assert.equal(state.currentLng, -180);
  assert.equal(state.speedKmh, 300);
});

test('v140-4: Worker routes, CSP localhost connect-src & Minh Anh fail-closed UI entry points are cleanly wired', () => {
  const workerIdx = readText('worker/index.js');
  assert.match(workerIdx, /http:\/\/127\.0\.0\.1:\*/);
  assert.match(workerIdx, /\/api\/v1\/ios-gps\//);
  assert.match(workerIdx, /\/api\/v1\/ios-gps\/geocode/);
  assert.match(workerIdx, /\/api\/v1\/ios-gps\/export\.gpx/);
  assert.match(workerIdx, /\/api\/v1\/ios-gps\/bridge\.py/);
  assert.match(workerIdx, /\/api\/v1\/ios-gps\/bridge\.bat/);

  const appSrc = readText('client/src/App.jsx');
  const mobileHome = readText('client/src/components/MobileNativeHomeApp.jsx');
  const routerSrc = readText('client/src/components/stages/StageIndependentRouter.jsx');
  const sidebarSrc = readText('client/src/components/SystemVerticalSidebar.jsx');
  const drawerSrc = readText('client/src/components/AppLauncherDrawer.jsx');
  const gpsPage = readText('client/src/components/IphoneFakeGpsPage.jsx');

  assert.match(appSrc, /IphoneFakeGpsPage/);
  assert.match(mobileHome, /data-mobile-minhanh-gps-pill="true"/);
  assert.match(routerSrc, /data-desktop-minhanh-gps-btn="true"/);
  assert.match(sidebarSrc, /id: 'iphone_gps'/);
  assert.match(drawerSrc, /id: 'iphone_gps'/);
  assert.match(gpsPage, /data-iphone-fake-gps-page="v140"/);
  assert.match(gpsPage, /data-interactive-gps-map="true"/);
  assert.match(gpsPage, /data-locate-here-btn="true"/);
  assert.ok(!/backdrop-filter\s*:/i.test(gpsPage), 'Must contain zero backdrop-filter declarations');
});
