/**
 * worker/iosGpsSimulatorEngine.js — Apple Developer iPhone GPS Simulator & GPX Route Engine (v140)
 *
 * Strictly engineered for student account Nguyễn Ngọc Minh Anh & Admin management:
 *  1. Curated 32 Vietnam & International quick-jump landmarks + coordinate / Google Maps / Apple Maps parser.
 *  2. True Apple Xcode / pymobiledevice3 GPX 1.1 generator using sequential `<wpt>` tags with
 *     Haversine speed-interpolated `<time>` stamps (Xcode ignores `<trk>`/`<rte>`!).
 *  3. Generates the official Windows/macOS local bridge script (`KidsAcademy-iPhone-GPS-Bridge.py` +
 *     `Bat-Cau-Noi-GPS-iPhone.bat`) powered by Apple's documented Developer Location Simulation
 *     (`pymobiledevice3` DVT `simulate-location` for iOS 17/18+ via `tunneld` and legacy iOS 14–16).
 */

export const IOS_GPS_VERSION = 'v140-apple-dev-gps-studio';

export const IOS_GPS_SPEED_PRESETS = Object.freeze([
  { id: 'walk', icon: '🚶', label: 'Đi bộ', kmh: 5 },
  { id: 'jog', icon: '🏃', label: 'Chạy bộ', kmh: 11 },
  { id: 'bike', icon: '🚲', label: 'Đạp xe', kmh: 18 },
  { id: 'motorbike', icon: '🛵', label: 'Xe máy', kmh: 38 },
  { id: 'car', icon: '🚗', label: 'Ô tô', kmh: 65 },
  { id: 'train', icon: '🚄', label: 'Tàu cao tốc', kmh: 140 }
]);

export const IOS_GPS_QUICK_PLACES = Object.freeze([
  // Việt Nam (18 điểm nổi bật)
  { id: 'vn_hcm_ben_thanh', region: 'VN', icon: '🏙️', name: 'Chợ Bến Thành · Quận 1, TP.HCM', lat: 10.772516, lng: 106.698021, altitude: 12 },
  { id: 'vn_hcm_landmark81', region: 'VN', icon: '🗼', name: 'Landmark 81 · Bình Thạnh, TP.HCM', lat: 10.794993, lng: 106.721821, altitude: 15 },
  { id: 'vn_hcm_tan_son_nhat', region: 'VN', icon: '✈️', name: 'Sân bay Tân Sơn Nhất · TP.HCM', lat: 10.818463, lng: 106.658825, altitude: 10 },
  { id: 'vn_hn_ho_guom', region: 'VN', icon: '🐢', name: 'Hồ Hoàn Kiếm · Hà Nội', lat: 21.028511, lng: 105.852165, altitude: 14 },
  { id: 'vn_hn_lang_bac', region: 'VN', icon: '🏛️', name: 'Quảng trường Ba Đình · Hà Nội', lat: 21.036897, lng: 105.834667, altitude: 15 },
  { id: 'vn_hn_van_mieu', region: 'VN', icon: '📜', name: 'Văn Miếu Quốc Tử Giám · Hà Nội', lat: 21.027591, lng: 105.835525, altitude: 14 },
  { id: 'vn_dn_cau_rong', region: 'VN', icon: '🐉', name: 'Cầu Rồng · Đà Nẵng', lat: 16.061102, lng: 108.227702, altitude: 11 },
  { id: 'vn_dn_ba_na', region: 'VN', icon: '🌉', name: 'Cầu Vàng Bà Nà Hills · Đà Nẵng', lat: 15.995131, lng: 107.996304, altitude: 1414 },
  { id: 'vn_hue_dai_noi', region: 'VN', icon: '🏯', name: 'Đại Nội Kinh Thành Huế', lat: 16.469788, lng: 107.578451, altitude: 12 },
  { id: 'vn_hoi_an', region: 'VN', icon: '🏮', name: 'Phố Cổ Hội An · Quảng Nam', lat: 15.877087, lng: 108.326079, altitude: 8 },
  { id: 'vn_dalat_xuan_huong', region: 'VN', icon: '🌲', name: 'Hồ Xuân Hương · Đà Lạt', lat: 11.940419, lng: 108.442676, altitude: 1478 },
  { id: 'vn_nha_trang', region: 'VN', icon: '🏖️', name: 'Quảng trường 2/4 · Nha Trang', lat: 12.238791, lng: 109.196749, altitude: 8 },
  { id: 'vn_vung_tau', region: 'VN', icon: '🌊', name: 'Bãi Sau · TP. Vũng Tàu', lat: 10.337205, lng: 107.092819, altitude: 6 },
  { id: 'vn_phu_quoc', region: 'VN', icon: '🏝️', name: 'Thị trấn Hoàng Hôn · Phú Quốc', lat: 10.032744, lng: 104.002975, altitude: 12 },
  { id: 'vn_can_tho', region: 'VN', icon: '⛵', name: 'Bến Ninh Kiều · Cần Thơ', lat: 10.033821, lng: 105.787862, altitude: 5 },
  { id: 'vn_hai_phong', region: 'VN', icon: '⚓', name: 'Nhà Hát Lớn · Hải Phòng', lat: 20.856862, lng: 106.682035, altitude: 8 },
  { id: 'vn_ha_long', region: 'VN', icon: '⛰️', name: 'Vịnh Hạ Long · Quảng Ninh', lat: 20.950482, lng: 107.073364, altitude: 10 },
  { id: 'vn_sapa', region: 'VN', icon: '☁️', name: 'Đỉnh Fansipan · Sa Pa, Lào Cai', lat: 22.303299, lng: 103.775001, altitude: 3143 },

  // Quốc tế (14 địa danh nổi tiếng)
  { id: 'intl_apple_park', region: 'INTL', icon: '🍎', name: 'Apple Park · Cupertino, Mỹ', lat: 37.334606, lng: -122.009102, altitude: 72 },
  { id: 'intl_ny_times_sq', region: 'INTL', icon: '🗽', name: 'Times Square · New York, Mỹ', lat: 40.758896, lng: -73.985130, altitude: 16 },
  { id: 'intl_tokyo_shibuya', region: 'INTL', icon: '🗼', name: 'Ngã tư Shibuya · Tokyo, Nhật Bản', lat: 35.659494, lng: 139.700553, altitude: 24 },
  { id: 'intl_seoul_myeongdong', region: 'INTL', icon: '🇰🇷', name: 'Myeongdong · Seoul, Hàn Quốc', lat: 37.563646, lng: 126.982907, altitude: 36 },
  { id: 'intl_singapore_mbs', region: 'INTL', icon: '🦁', name: 'Marina Bay Sands · Singapore', lat: 1.283412, lng: 103.860664, altitude: 8 },
  { id: 'intl_beijing_tiananmen', region: 'INTL', icon: '🏮', name: 'Thiên An Môn · Bắc Kinh, Trung Quốc', lat: 39.905489, lng: 116.397632, altitude: 48 },
  { id: 'intl_shanghai_bund', region: 'INTL', icon: '🌃', name: 'Bến Thượng Hải · Trung Quốc', lat: 31.240028, lng: 121.490317, altitude: 10 },
  { id: 'intl_taipei_101', region: 'INTL', icon: '🏙️', name: 'Tháp Taipei 101 · Đài Bắc', lat: 25.033964, lng: 121.564468, altitude: 14 },
  { id: 'intl_bangkok_siam', region: 'INTL', icon: '🛕', name: 'Siam Paragon · Bangkok, Thái Lan', lat: 13.746595, lng: 100.534706, altitude: 8 },
  { id: 'intl_paris_eiffel', region: 'INTL', icon: '🗼', name: 'Tháp Eiffel · Paris, Pháp', lat: 48.858370, lng: 2.294481, altitude: 34 },
  { id: 'intl_london_bigben', region: 'INTL', icon: '🕰️', name: 'Tháp Big Ben · London, Anh', lat: 51.500729, lng: -0.124625, altitude: 14 },
  { id: 'intl_sydney_opera', region: 'INTL', icon: '🎭', name: 'Nhà hát Opera · Sydney, Úc', lat: -33.856784, lng: 151.215297, altitude: 12 },
  { id: 'intl_dubai_burj', region: 'INTL', icon: '🏜️', name: 'Burj Khalifa · Dubai, UAE', lat: 25.197197, lng: 55.274376, altitude: 12 },
  { id: 'intl_zurich', region: 'INTL', icon: '🏔️', name: 'Hồ Zurich · Thụy Sĩ', lat: 47.366670, lng: 8.550000, altitude: 408 }
]);

export function clampLat(val, fallback = 10.772516) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Number(Math.max(-85.0511, Math.min(85.0511, n)).toFixed(6));
}

export function clampLng(val, fallback = 106.698021) {
  const n = Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Number(Math.max(-180, Math.min(180, n)).toFixed(6));
}

/**
 * Parses direct coordinates ("10.7725, 106.6980"), Google Maps URLs (`@lat,lng` or `?q=lat,lng`),
 * or Apple Maps URLs (`ll=lat,lng`).
 */
export function parseCoordinateInput(raw = '') {
  const txt = String(raw || '').trim();
  if (!txt) return null;

  // Match Google Maps @lat,lng
  const atMatch = txt.match(/@(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/);
  if (atMatch) {
    return { lat: clampLat(atMatch[1]), lng: clampLng(atMatch[2]) };
  }
  // Match query params ?q=lat,lng or ll=lat,lng
  const paramMatch = txt.match(/(?:[?&](?:q|ll|sll|center)=)(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/i);
  if (paramMatch) {
    return { lat: clampLat(paramMatch[1]), lng: clampLng(paramMatch[2]) };
  }
  // Match plain "lat, lng" or "lat lng"
  const plainMatch = txt.match(/^(-?\d{1,2}(?:\.\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:\.\d+)?)$/);
  if (plainMatch) {
    const la = Number(plainMatch[1]);
    const ln = Number(plainMatch[2]);
    if (la >= -90 && la <= 90 && ln >= -180 && ln <= 180) {
      return { lat: clampLat(la), lng: clampLng(ln) };
    }
  }
  return null;
}

/**
 * Computes great-circle distance in meters between two WGS-84 coordinates (Haversine).
 */
export function computeHaversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function sanitizeWaypoint(pt, idx = 0) {
  return {
    id: String(pt?.id || `wp_${idx + 1}`).slice(0, 48),
    lat: clampLat(pt?.lat),
    lng: clampLng(pt?.lng),
    altitude: Number.isFinite(Number(pt?.altitude)) ? Math.max(-200, Math.min(9000, Math.round(Number(pt.altitude)))) : 12,
    name: String(pt?.name || `Điểm ${idx + 1}`).trim().slice(0, 120)
  };
}

export function sanitizeIosGpsState(raw = {}) {
  const validStyles = new Set(['osm', 'satellite', 'voyager']);
  const currentLat = clampLat(raw.currentLat ?? raw.lat, 10.772516);
  const currentLng = clampLng(raw.currentLng ?? raw.lng, 106.698021);
  const currentLabel = String(raw.currentLabel || 'Chợ Bến Thành · Quận 1, TP.HCM').trim().slice(0, 140);
  const altitude = Number.isFinite(Number(raw.altitude))
    ? Math.max(-200, Math.min(9000, Math.round(Number(raw.altitude))))
    : 12;
  const speedKmh = Number.isFinite(Number(raw.speedKmh))
    ? Math.max(1, Math.min(300, Number(raw.speedKmh)))
    : 18;
  const jitterMeters = Number.isFinite(Number(raw.jitterMeters))
    ? Math.max(0, Math.min(25, Number(raw.jitterMeters)))
    : 2;
  const mapStyle = validStyles.has(raw.mapStyle) ? raw.mapStyle : 'osm';

  const routeWaypoints = Array.isArray(raw.routeWaypoints)
    ? raw.routeWaypoints.slice(0, 60).map((p, i) => sanitizeWaypoint(p, i))
    : [];
  const savedPlaces = Array.isArray(raw.savedPlaces)
    ? raw.savedPlaces.slice(0, 50).map((p, i) => ({
        id: String(p?.id || `fav_${Date.now()}_${i}`).slice(0, 48),
        name: String(p?.name || 'Địa điểm đã lưu').trim().slice(0, 120),
        icon: String(p?.icon || '📌').slice(0, 8),
        lat: clampLat(p?.lat),
        lng: clampLng(p?.lng),
        altitude: Number.isFinite(Number(p?.altitude)) ? Math.round(Number(p.altitude)) : 12,
        note: String(p?.note || '').trim().slice(0, 200)
      }))
    : [];
  const history = Array.isArray(raw.history)
    ? raw.history.slice(0, 25).map((h) => ({
        lat: clampLat(h?.lat),
        lng: clampLng(h?.lng),
        label: String(h?.label || '').trim().slice(0, 120),
        at: String(h?.at || new Date().toISOString())
      }))
    : [];

  return {
    currentLat,
    currentLng,
    currentLabel,
    altitude,
    speedKmh,
    jitterMeters,
    mapStyle,
    routeWaypoints,
    savedPlaces,
    history
  };
}

function xmlEsc(str = '') {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Generates an Apple Xcode & pymobiledevice3 compliant GPX 1.1 XML file.
 * IMPORTANT: Apple Xcode ONLY reads sequential `<wpt>` tags with ascending `<time>` elements
 * (and ignores `<trk>` / `<rte>` tags!). When simulating a multi-point route, this function
 * interpolates smooth sub-waypoints every ~2 seconds at the requested `speedKmh` + optional jitter.
 */
export function buildAppleGpxXml({
  waypoints = [],
  speedKmh = 18,
  jitterMeters = 0,
  routeName = 'Kids Academy iPhone GPS Route',
  startTimeIso = ''
} = {}) {
  const pts = Array.isArray(waypoints) && waypoints.length > 0
    ? waypoints.map((p, i) => sanitizeWaypoint(p, i))
    : [{ id: 'wp_1', lat: 10.772516, lng: 106.698021, altitude: 12, name: 'Chợ Bến Thành · TP.HCM' }];

  const speedMs = Math.max(0.3, (Math.max(1, Math.min(300, Number(speedKmh) || 18)) * 1000) / 3600);
  const startMs = startTimeIso && Number.isFinite(Date.parse(startTimeIso)) ? Date.parse(startTimeIso) : Date.now();
  const safeJitter = Math.max(0, Math.min(20, Number(jitterMeters) || 0));

  // Single static pinned location
  if (pts.length === 1) {
    const p = pts[0];
    return `<?xml version="1.0" encoding="UTF-8"?>
<gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="Kids Academy Pro iPhone GPS Studio">
  <metadata>
    <name>${xmlEsc(routeName)}</name>
    <time>${new Date(startMs).toISOString().replace(/\.\d{3}Z$/, 'Z')}</time>
  </metadata>
  <wpt lat="${p.lat.toFixed(6)}" lon="${p.lng.toFixed(6)}">
    <ele>${p.altitude}</ele>
    <time>${new Date(startMs).toISOString().replace(/\.\d{3}Z$/, 'Z')}</time>
    <name>${xmlEsc(p.name)}</name>
  </wpt>
</gpx>
`;
  }

  // Multi-point route: interpolate smooth 2-second steps with strictly ascending timestamps
  const expanded = [];
  let elapsedSec = 0;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const a = pts[i];
    const b = pts[i + 1];
    const distM = computeHaversineMeters(a.lat, a.lng, b.lat, b.lng);
    const segSec = Math.max(2, distM / speedMs);
    const steps = Math.max(1, Math.min(180, Math.round(segSec / 2)));

    for (let s = 0; s < steps; s += 1) {
      if (i > 0 && s === 0) continue; // Avoid duplicate junction point
      const frac = s / steps;
      let lat = a.lat + (b.lat - a.lat) * frac;
      let lng = a.lng + (b.lng - a.lng) * frac;
      const ele = Math.round(a.altitude + (b.altitude - a.altitude) * frac);

      // Subtle deterministic micro-jitter for realistic GPS drift when enabled (interior points only)
      if (safeJitter > 0 && s > 0) {
        const angle = (i * 137.5 + s * 47.3) % 360;
        const rad = (angle * Math.PI) / 180;
        const dLat = (Math.cos(rad) * safeJitter * 0.5) / 111320;
        const dLng = (Math.sin(rad) * safeJitter * 0.5) / (111320 * Math.max(0.2, Math.cos((lat * Math.PI) / 180)));
        lat = clampLat(lat + dLat);
        lng = clampLng(lng + dLng);
      }

      const tSec = Math.round(elapsedSec + segSec * frac);
      expanded.push({
        lat,
        lng,
        ele,
        timeIso: new Date(startMs + tSec * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
        name: s === 0 ? a.name : `${a.name} → ${b.name} (#${s})`
      });
    }
    elapsedSec += segSec;
  }

  // Push final destination point
  const last = pts[pts.length - 1];
  expanded.push({
    lat: last.lat,
    lng: last.lng,
    ele: last.altitude,
    timeIso: new Date(startMs + Math.max(1, Math.round(elapsedSec)) * 1000).toISOString().replace(/\.\d{3}Z$/, 'Z'),
    name: last.name
  });

  const wptXml = expanded
    .map(
      (w) => `  <wpt lat="${w.lat.toFixed(6)}" lon="${w.lng.toFixed(6)}">
    <ele>${w.ele}</ele>
    <time>${w.timeIso}</time>
    <name>${xmlEsc(w.name)}</name>
  </wpt>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx xmlns="http://www.topografix.com/GPX/1/1" version="1.1" creator="Kids Academy Pro iPhone GPS Studio">
  <metadata>
    <name>${xmlEsc(routeName)}</name>
    <time>${new Date(startMs).toISOString().replace(/\.\d{3}Z$/, 'Z')}</time>
  </metadata>
${wptXml}
</gpx>
`;
}

/**
 * Generates copy-ready CLI commands for both iOS 17/18+ (RemoteXPC tunneld + DVT) and iOS 14–16.
 */
export function buildPymobiledeviceCommands({ lat = 10.772516, lng = 106.698021 } = {}) {
  const cLat = clampLat(lat).toFixed(6);
  const cLng = clampLng(lng).toFixed(6);
  return {
    ios17Plus: {
      startTunnel: 'pymobiledevice3 remote tunneld',
      mountDdi: 'pymobiledevice3 mounter auto-mount',
      setLocation: `pymobiledevice3 developer dvt simulate-location set --tunnel "" -- ${cLat} ${cLng}`,
      playGpx: 'pymobiledevice3 developer dvt simulate-location play --tunnel "" kids-academy-route.gpx',
      clearLocation: 'pymobiledevice3 developer dvt simulate-location clear --tunnel ""'
    },
    ios16AndOlder: {
      mountDdi: 'pymobiledevice3 mounter auto-mount',
      setLocation: `pymobiledevice3 developer simulate-location set -- ${cLat} ${cLng}`,
      playGpx: 'pymobiledevice3 developer simulate-location play kids-academy-route.gpx',
      clearLocation: 'pymobiledevice3 developer simulate-location clear'
    }
  };
}

/**
 * Generates the official standalone local bridge script (`KidsAcademy-iPhone-GPS-Bridge.py`)
 * that runs on the user's Windows/macOS computer on `127.0.0.1:8799` ONLY and forwards
 * sanctioned Apple Developer `simulate-location` commands via `pymobiledevice3` to a USB/Wi-Fi
 * connected iPhone with Developer Mode enabled.
 */
export function buildIphoneGpsBridgePythonScript() {
  return `#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
KidsAcademy-iPhone-GPS-Bridge.py (v140)
Cầu nối cục bộ 127.0.0.1:8799 kết nối trực tiếp Studio Bản Đồ GPS trên Kids Academy Pro
với iPhone (iOS 14 -> iOS 18+) thông qua giao thức Apple Developer Location Simulation (pymobiledevice3).

Yêu cầu:
  1. Python 3.9+ & pymobiledevice3 (pip install -U pymobiledevice3)
  2. Trên iPhone: Cài đặt -> Quyền riêng tư & Bảo mật -> Chế độ nhà phát triển (Developer Mode) -> BẬT
  3. Cắm cáp USB iPhone vào máy tính và bấm "Tin cậy" (Trust This Computer)
  4. Với iOS 17/18+ trên Windows: chạy với quyền Administrator (để bật tunneld)
"""

import json
import os
import shutil
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

HOST = "127.0.0.1"
PORT = 8799
ALLOWED_ORIGINS = {
    "https://kids-english-agent.leluongbaonguyen.workers.dev",
    "http://localhost:5174",
    "http://localhost:5173",
    "http://127.0.0.1:5174",
    "http://127.0.0.1:8787",
}

STATE = {
    "active_lat": None,
    "active_lng": None,
    "active_label": "",
    "last_updated": None,
    "last_error": "",
    "tunneld_started": False,
}
STATE_LOCK = threading.Lock()
TUNNELD_PROC = None
ROUTE_PROC = None


def find_pymobiledevice3():
    exe = shutil.which("pymobiledevice3")
    if exe:
        return [exe]
    return [sys.executable, "-m", "pymobiledevice3"]


def run_cli(args, timeout=14):
    cmd = find_pymobiledevice3() + args
    try:
        proc = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=timeout,
            encoding="utf-8",
            errors="replace",
        )
        return proc.returncode, (proc.stdout or "").strip(), (proc.stderr or "").strip()
    except Exception as exc:
        return -1, "", str(exc)


def list_connected_iphones():
    code, out, err = run_cli(["usbmux", "list"], timeout=8)
    if code != 0 or not out:
        return [], err
    try:
        raw = json.loads(out)
        devices = []
        for d in raw if isinstance(raw, list) else []:
            devices.append({
                "udid": d.get("UniqueDeviceID") or d.get("Identifier") or "",
                "name": d.get("DeviceName") or "iPhone",
                "iosVersion": d.get("ProductVersion") or "",
                "model": d.get("ProductType") or "",
                "connection": d.get("ConnectionType") or "USB",
            })
        return devices, ""
    except Exception as exc:
        return [], str(exc)


def is_ios17_plus(devices):
    for d in devices:
        ver = str(d.get("iosVersion") or "").split(".")[0]
        if ver.isdigit() and int(ver) >= 17:
            return True
    return True


def ensure_tunneld_running():
    global TUNNELD_PROC
    if TUNNELD_PROC is not None and TUNNELD_PROC.poll() is None:
        return True
    try:
        cmd = find_pymobiledevice3() + ["remote", "tunneld"]
        creation = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        TUNNELD_PROC = subprocess.Popen(
            cmd,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
            creationflags=creation,
        )
        with STATE_LOCK:
            STATE["tunneld_started"] = True
        time.sleep(1.5)
        return True
    except Exception:
        return False


def stop_active_route():
    global ROUTE_PROC
    if ROUTE_PROC is not None and ROUTE_PROC.poll() is None:
        try:
            ROUTE_PROC.terminate()
        except Exception:
            pass
    ROUTE_PROC = None


def push_location_to_iphone(lat, lng, label=""):
    stop_active_route()
    devices, dev_err = list_connected_iphones()
    if not devices:
        return False, f"Chưa phát hiện iPhone cắm USB/Wi-Fi. Hãy cắm cáp, mở khóa màn hình và bấm Tin cậy máy tính này. ({dev_err})"

    ios17 = is_ios17_plus(devices)
    if ios17:
        ensure_tunneld_running()
        code, out, err = run_cli(
            ["developer", "dvt", "simulate-location", "set", "--tunnel", "", "--", f"{lat:.6f}", f"{lng:.6f}"],
            timeout=16,
        )
        if code != 0:
            # Try auto-mounting Developer Disk Image once and retry
            run_cli(["mounter", "auto-mount"], timeout=20)
            code, out, err = run_cli(
                ["developer", "dvt", "simulate-location", "set", "--tunnel", "", "--", f"{lat:.6f}", f"{lng:.6f}"],
                timeout=16,
            )
    else:
        run_cli(["mounter", "auto-mount"], timeout=16)
        code, out, err = run_cli(
            ["developer", "simulate-location", "set", "--", f"{lat:.6f}", f"{lng:.6f}"],
            timeout=14,
        )

    with STATE_LOCK:
        if code == 0:
            STATE["active_lat"] = lat
            STATE["active_lng"] = lng
            STATE["active_label"] = label
            STATE["last_updated"] = time.strftime("%H:%M:%S")
            STATE["last_error"] = ""
            return True, f"Đã đẩy vị trí ({lat:.6f}, {lng:.6f}) lên {devices[0]['name']} (iOS {devices[0]['iosVersion']})!"
        msg = err or out or "Không thể kích hoạt SimulateLocation (kiểm tra đã bật Developer Mode & chạy quyền Administrator)."
        STATE["last_error"] = msg
        return False, msg


def clear_iphone_location():
    stop_active_route()
    devices, _ = list_connected_iphones()
    if not devices:
        return False, "Chưa phát hiện iPhone kết nối."
    ios17 = is_ios17_plus(devices)
    args = (
        ["developer", "dvt", "simulate-location", "clear", "--tunnel", ""]
        if ios17
        else ["developer", "simulate-location", "clear"]
    )
    code, out, err = run_cli(args, timeout=14)
    with STATE_LOCK:
        if code == 0:
            STATE["active_lat"] = None
            STATE["active_lng"] = None
            STATE["active_label"] = ""
            STATE["last_error"] = ""
            return True, f"Đã khôi phục GPS thật cho {devices[0]['name']}!"
        return False, err or out or "Không thể khôi phục GPS."


def play_gpx_on_iphone(gpx_xml):
    global ROUTE_PROC
    stop_active_route()
    devices, _ = list_connected_iphones()
    if not devices:
        return False, "Chưa phát hiện iPhone kết nối."
    tmp_path = os.path.join(tempfile.gettempdir(), "kids_academy_iphone_route.gpx")
    with open(tmp_path, "w", encoding="utf-8") as f:
        f.write(gpx_xml)
    ios17 = is_ios17_plus(devices)
    if ios17:
        ensure_tunneld_running()
        cmd = find_pymobiledevice3() + ["developer", "dvt", "simulate-location", "play", "--tunnel", "", tmp_path]
    else:
        cmd = find_pymobiledevice3() + ["developer", "simulate-location", "play", tmp_path]
    try:
        ROUTE_PROC = subprocess.Popen(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return True, f"Đang chạy lộ trình GPX trên {devices[0]['name']}!"
    except Exception as exc:
        return False, str(exc)


class BridgeHandler(BaseHTTPRequestHandler):
    def _send_json(self, payload, status=200):
        origin = self.headers.get("Origin", "")
        allow_origin = origin if origin in ALLOWED_ORIGINS else "https://kids-english-agent.leluongbaonguyen.workers.dev"
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Access-Control-Allow-Origin", allow_origin)
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Private-Network", "true")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send_json({"ok": True}, 200)

    def do_GET(self):
        if self.path.startswith("/health"):
            devices, dev_err = list_connected_iphones()
            with STATE_LOCK:
                snap = dict(STATE)
            self._send_json({
                "ok": True,
                "bridge": "KidsAcademy-iPhone-GPS-Bridge",
                "version": "v140",
                "devices": devices,
                "deviceCount": len(devices),
                "deviceError": dev_err,
                "state": snap,
            })
            return
        self._send_json({"ok": False, "error": "Not Found"}, 404)

    def do_POST(self):
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(min(length, 524288)) if length > 0 else b"{}"
        try:
            body = json.loads(raw.decode("utf-8"))
        except Exception:
            body = {}

        if self.path == "/locate":
            try:
                lat = float(body.get("lat"))
                lng = float(body.get("lng"))
                label = str(body.get("label") or "")
            except Exception:
                self._send_json({"ok": False, "error": "Tọa độ lat/lng không hợp lệ."}, 400)
                return
            ok, msg = push_location_to_iphone(lat, lng, label)
            self._send_json({"ok": ok, "message": msg, "lat": lat, "lng": lng}, 200 if ok else 500)
            return

        if self.path == "/route/play":
            gpx = str(body.get("gpx") or "")
            if "<wpt" not in gpx:
                self._send_json({"ok": False, "error": "Thiếu dữ liệu GPX hợp lệ."}, 400)
                return
            ok, msg = play_gpx_on_iphone(gpx)
            self._send_json({"ok": ok, "message": msg}, 200 if ok else 500)
            return

        if self.path == "/clear":
            ok, msg = clear_iphone_location()
            self._send_json({"ok": ok, "message": msg}, 200 if ok else 500)
            return

        self._send_json({"ok": False, "error": "Unknown route"}, 404)

    def log_message(self, fmt, *args):
        print(f"[iPhone-GPS-Bridge] {fmt % args}")


if __name__ == "__main__":
    print("=================================================================")
    print("  KIDS ACADEMY PRO — CAU NOI GIA LAP GPS iPHONE (127.0.0.1:8799)")
    print("  1. Cam cap USB iPhone & bat Che do Nha phat trien (Developer Mode)")
    print("  2. Mo Studio GPS tren Kids Academy Pro va bam 'Locate Here'!")
    print("=================================================================")
    ensure_tunneld_running()
    server = ThreadingHTTPServer((HOST, PORT), BridgeHandler)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        stop_active_route()
        if TUNNELD_PROC and TUNNELD_PROC.poll() is None:
            TUNNELD_PROC.terminate()
        print("\\nDa tat Cau noi GPS iPhone an toan.")
`;
}

export function buildWindowsOneClickBatScript() {
  return `@echo off
chcp 65001 >nul
title Kids Academy Pro - Cau Noi Gia Lap GPS iPhone (iOS 14-18+)
echo ========================================================================
echo   KIDS ACADEMY PRO — CAU NOI GIA LAP VI TRI GPS iPHONE (MINH ANH)
echo ========================================================================
echo.
echo [*] Kiem tra Python 3...
python --version >nul 2>&1
if errorlevel 1 (
  echo [!] May tinh chua cai Python 3. Hay cai Python 3.10+ tu https://python.org (tick Add to PATH).
  pause
  exit /b 1
)

echo [*] Kiem tra thu vien Apple Developer (pymobiledevice3)...
python -c "import pymobiledevice3" >nul 2>&1
if errorlevel 1 (
  echo [*] Dang tu dong cai dat pymobiledevice3 (chi cai 1 lan)...
  python -m pip install -U pymobiledevice3
)

if not exist "%~dp0KidsAcademy-iPhone-GPS-Bridge.py" (
  echo [!] Khong tim thay file KidsAcademy-iPhone-GPS-Bridge.py cung thu muc!
  echo     Hay dat 2 file .bat va .py chung 1 thu muc roi chay lai.
  pause
  exit /b 1
)

echo [*] Dang khoi dong Cau Noi GPS iPhone tai http://127.0.0.1:8799 ...
echo     (Luu y iOS 17/18+: Nen Chuot phai file .bat -> Run as administrator)
echo.
python "%~dp0KidsAcademy-iPhone-GPS-Bridge.py"
pause
`;
}
