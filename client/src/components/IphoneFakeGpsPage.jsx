import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import {
  MapPin,
  Search,
  Plus,
  Minus,
  Crosshair,
  Navigation,
  Route,
  Star,
  Download,
  Copy,
  Check,
  Play,
  Square,
  RotateCcw,
  Trash2,
  ArrowLeft,
  Laptop,
  Smartphone,
  ShieldAlert,
  Sparkles,
  Layers,
  Compass,
  RefreshCw,
  ExternalLink,
  Terminal,
  BookmarkPlus,
  ShieldCheck
} from 'lucide-react';

const BRIDGE_BASE_URL = 'http://127.0.0.1:8799';
const TILE_SIZE = 256;

const MAP_TILE_LAYERS = {
  voyager: {
    id: 'voyager',
    label: '🗺️ Đường Phố HD',
    attribution: '© OpenStreetMap · © CARTO Voyager',
    url: (z, x, y) => `https://a.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}.png`,
    fallbackUrl: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
  },
  osm: {
    id: 'osm',
    label: '🌐 OpenStreetMap',
    attribution: '© OpenStreetMap contributors',
    url: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`,
    fallbackUrl: (z, x, y) => `https://a.basemaps.cartocdn.com/rastertiles/voyager/${z}/${x}/${y}.png`
  },
  satellite: {
    id: 'satellite',
    label: '🛰️ Vệ Tinh Thực Tế',
    attribution: '© Esri World Imagery',
    url: (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`,
    fallbackUrl: (z, x, y) => `https://tile.openstreetmap.org/${z}/${x}/${y}.png`
  }
};

const JOYSTICK_STEPS = [
  { id: '5m', label: '5m', meters: 5 },
  { id: '20m', label: '20m', meters: 20 },
  { id: '50m', label: '50m', meters: 50 },
  { id: '200m', label: '200m', meters: 200 },
  { id: '1km', label: '1km', meters: 1000 }
];

function getAuthHeaders() {
  try {
    const token = localStorage.getItem('v5_auth_token') || '';
    return {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {})
    };
  } catch {
    return { 'Content-Type': 'application/json' };
  }
}

function clampLat(lat) {
  return Number(Math.max(-85.0511, Math.min(85.0511, Number(lat) || 0)).toFixed(6));
}

function clampLng(lng) {
  let n = Number(lng) || 0;
  while (n > 180) n -= 360;
  while (n < -180) n += 360;
  return Number(n.toFixed(6));
}

function latLngToWorldPx(lat, lng, zoom) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const x = ((lng + 180) / 360) * scale;
  const latRad = (Math.max(-85.0511, Math.min(85.0511, lat)) * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(latRad) + 1 / Math.cos(latRad)) / Math.PI) / 2) * scale;
  return { x, y };
}

function worldPxToLatLng(x, y, zoom) {
  const scale = TILE_SIZE * Math.pow(2, zoom);
  const lng = (x / scale) * 360 - 180;
  const n = Math.PI - (2 * Math.PI * y) / scale;
  const lat = (180 / Math.PI) * Math.atan(0.5 * (Math.exp(n) - Math.exp(-n)));
  return { lat: clampLat(lat), lng: clampLng(lng) };
}

function haversineMeters(lat1, lng1, lat2, lng2) {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function offsetLatLng(lat, lng, northMeters, eastMeters) {
  const dLat = northMeters / 111320;
  const cosLat = Math.max(0.15, Math.cos((lat * Math.PI) / 180));
  const dLng = eastMeters / (111320 * cosLat);
  return { lat: clampLat(lat + dLat), lng: clampLng(lng + dLng) };
}

/**
 * Self-contained Web Mercator Slippy Tile Map (Zero external Leaflet CSS dependency -> NEVER renders white/blank!)
 */
function InteractiveSlippyMap({
  centerLat,
  centerLng,
  zoom,
  mapStyle,
  pinLat,
  pinLng,
  pinLabel,
  routeWaypoints,
  routeCursor,
  routeMode,
  onPanCenter,
  onZoomChange,
  onMapClickLatLng
}) {
  const containerRef = useRef(null);
  const [size, setSize] = useState({ w: 720, h: 420 });
  const dragRef = useRef(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return undefined;
    const update = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 40 && rect.height > 40) {
        setSize({ w: Math.round(rect.width), h: Math.round(rect.height) });
      }
    };
    update();
    if (typeof ResizeObserver !== 'undefined') {
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  const layer = MAP_TILE_LAYERS[mapStyle] || MAP_TILE_LAYERS.voyager;
  const centerWorld = latLngToWorldPx(centerLat, centerLng, zoom);
  const topLeftX = centerWorld.x - size.w / 2;
  const topLeftY = centerWorld.y - size.h / 2;
  const maxTileIdx = Math.pow(2, zoom);

  const tiles = useMemo(() => {
    const minTx = Math.floor(topLeftX / TILE_SIZE) - 1;
    const maxTx = Math.floor((topLeftX + size.w) / TILE_SIZE) + 1;
    const minTy = Math.floor(topLeftY / TILE_SIZE) - 1;
    const maxTy = Math.floor((topLeftY + size.h) / TILE_SIZE) + 1;
    const out = [];
    for (let ty = minTy; ty <= maxTy; ty += 1) {
      if (ty < 0 || ty >= maxTileIdx) continue;
      for (let tx = minTx; tx <= maxTx; tx += 1) {
        const wrappedX = ((tx % maxTileIdx) + maxTileIdx) % maxTileIdx;
        out.push({
          key: `${layer.id}_${zoom}_${tx}_${ty}`,
          left: Math.round(tx * TILE_SIZE - topLeftX),
          top: Math.round(ty * TILE_SIZE - topLeftY),
          src: layer.url(zoom, wrappedX, ty),
          fallback: layer.fallbackUrl(zoom, wrappedX, ty)
        });
      }
    }
    return out;
  }, [topLeftX, topLeftY, size.w, size.h, zoom, maxTileIdx, layer]);

  const toScreen = (lat, lng) => {
    const wp = latLngToWorldPx(lat, lng, zoom);
    return { x: wp.x - topLeftX, y: wp.y - topLeftY };
  };

  const pinScreen = toScreen(pinLat, pinLng);
  const routeScreens = (routeWaypoints || []).map((wp) => ({
    ...wp,
    ...toScreen(wp.lat, wp.lng)
  }));
  const cursorScreen = routeCursor ? toScreen(routeCursor.lat, routeCursor.lng) : null;

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startCenterWorldX: centerWorld.x,
      startCenterWorldY: centerWorld.y,
      moved: false
    };
  };

  const handlePointerMove = (e) => {
    const d = dragRef.current;
    if (!d || d.pointerId !== e.pointerId) return;
    const dx = e.clientX - d.startX;
    const dy = e.clientY - d.startY;
    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      d.moved = true;
    }
    if (d.moved) {
      const next = worldPxToLatLng(d.startCenterWorldX - dx, d.startCenterWorldY - dy, zoom);
      onPanCenter?.(next.lat, next.lng);
    }
  };

  const handlePointerUp = (e) => {
    const d = dragRef.current;
    dragRef.current = null;
    if (!d) return;
    if (!d.moved) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const localX = e.clientX - rect.left;
      const localY = e.clientY - rect.top;
      const clicked = worldPxToLatLng(topLeftX + localX, topLeftY + localY, zoom);
      onMapClickLatLng?.(clicked.lat, clicked.lng);
    }
  };

  const handleWheel = (e) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 1 : -1;
    onZoomChange?.(Math.max(3, Math.min(18, zoom + delta)));
  };

  return (
    <div
      ref={containerRef}
      data-interactive-gps-map="true"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={() => { dragRef.current = null; }}
      onWheel={handleWheel}
      className="relative w-full h-[360px] sm:h-[440px] lg:h-[480px] overflow-hidden select-none touch-none bg-[#0f172a] cursor-crosshair"
    >
      {/* Crisp Slippy Map Tiles */}
      {tiles.map((t) => (
        <img
          key={t.key}
          src={t.src}
          alt=""
          draggable={false}
          decoding="async"
          onError={(ev) => {
            if (ev.currentTarget.dataset.fbApplied) return;
            ev.currentTarget.dataset.fbApplied = '1';
            ev.currentTarget.src = t.fallback;
          }}
          style={{
            position: 'absolute',
            left: t.left,
            top: t.top,
            width: TILE_SIZE,
            height: TILE_SIZE
          }}
          className="pointer-events-none max-w-none block"
        />
      ))}

      {/* Route Polyline + Waypoint Markers SVG */}
      {routeScreens.length > 0 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none z-10">
          {routeScreens.length >= 2 && (
            <>
              <polyline
                points={routeScreens.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#0f172a"
                strokeWidth="6"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.7"
              />
              <polyline
                points={routeScreens.map((p) => `${p.x},${p.y}`).join(' ')}
                fill="none"
                stroke="#22d3ee"
                strokeWidth="3.5"
                strokeDasharray="8 6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </>
          )}
          {routeScreens.map((p, idx) => (
            <g key={p.id || idx} transform={`translate(${p.x}, ${p.y})`}>
              <circle r="11" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
              <text
                textAnchor="middle"
                dy="4"
                fill="#ffffff"
                fontSize="10"
                fontWeight="900"
              >
                {idx + 1}
              </text>
            </g>
          ))}
        </svg>
      )}

      {/* Live Moving Route Cursor */}
      {cursorScreen && (
        <div
          style={{ left: cursorScreen.x, top: cursorScreen.y }}
          className="absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-none"
        >
          <span className="block w-8 h-8 rounded-full bg-emerald-400/35 border-2 border-emerald-300 animate-ping absolute inset-0" />
          <span className="relative flex w-5 h-5 rounded-full bg-emerald-400 border-2 border-white shadow-lg items-center justify-center text-[10px]">
            🧭
          </span>
        </div>
      )}

      {/* Primary Selected GPS Pin Marker */}
      <div
        style={{ left: pinScreen.x, top: pinScreen.y }}
        className="absolute z-20 -translate-x-1/2 -translate-y-full pointer-events-none"
      >
        <div className="flex flex-col items-center">
          <div className="mb-1 px-2 py-0.5 rounded-lg bg-slate-950/90 border border-amber-300/75 text-[10px] font-black text-amber-100 whitespace-nowrap shadow-lg max-w-[220px] truncate">
            📍 {pinLabel || `${pinLat.toFixed(5)}, ${pinLng.toFixed(5)}`}
          </div>
          <div className="relative flex items-center justify-center">
            <span className="w-9 h-9 rounded-full bg-rose-500/30 border border-rose-400 animate-ping absolute" />
            <span className="relative w-8 h-8 rounded-full bg-gradient-to-br from-rose-500 via-red-500 to-amber-400 border-2 border-white shadow-[0_6px_18px_rgba(225,29,72,0.75)] flex items-center justify-center text-white">
              <MapPin className="w-4 h-4" strokeWidth={2.8} />
            </span>
          </div>
          <span className="w-2.5 h-1 rounded-full bg-black/55 mt-0.5" />
        </div>
      </div>

      {/* Mode Hint Badge */}
      <div className="absolute bottom-2 left-2 z-20 px-2.5 py-1 rounded-lg bg-slate-950/85 border border-white/15 text-[10px] font-bold text-slate-200 pointer-events-none">
        {routeMode
          ? '🛣️ Đang bật chế độ Chấm Lộ Trình — Chạm bản đồ để thêm điểm đi tiếp theo'
          : '👆 Kéo bản đồ để di chuyển · Chạm bất kỳ đâu để thả ghim tọa độ'}
      </div>

      {/* Attribution */}
      <div className="absolute bottom-2 right-2 z-20 px-2 py-0.5 rounded bg-slate-950/80 text-[9.5px] text-slate-300 pointer-events-none">
        {layer.attribution} · Z{zoom}
      </div>
    </div>
  );
}

export default function IphoneFakeGpsPage({ addToast, onNavigateTab }) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [subTab, setSubTab] = useState('joystick'); // 'joystick' | 'route' | 'places' | 'iphone_setup'

  // Persisted GPS Studio state
  const [pinLat, setPinLat] = useState(10.772516);
  const [pinLng, setPinLng] = useState(106.698021);
  const [pinLabel, setPinLabel] = useState('Chợ Bến Thành · Quận 1, TP.HCM');
  const [altitude, setAltitude] = useState(12);
  const [speedKmh, setSpeedKmh] = useState(18);
  const [jitterMeters, setJitterMeters] = useState(2);
  const [mapStyle, setMapStyle] = useState('voyager');
  const [routeWaypoints, setRouteWaypoints] = useState([]);
  const [savedPlaces, setSavedPlaces] = useState([]);
  const [history, setHistory] = useState([]);
  const [catalog, setCatalog] = useState({ quickPlaces: [], speedPresets: [] });

  // Viewport camera
  const [centerLat, setCenterLat] = useState(10.772516);
  const [centerLng, setCenterLng] = useState(106.698021);
  const [zoom, setZoom] = useState(14);

  // Search box
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchResults, setSearchResults] = useState([]);

  // Joystick & Route controls
  const [stepMeters, setStepMeters] = useState(20);
  const [autoPushBridge, setAutoPushBridge] = useState(true);
  const [routeClickMode, setRouteClickMode] = useState(false);
  const [routeLoop, setRouteLoop] = useState(true);
  const [isPlayingRoute, setIsPlayingRoute] = useState(false);
  const [routeCursor, setRouteCursor] = useState(null);
  const [routeProgressPct, setRouteProgressPct] = useState(0);
  const routeTimerRef = useRef(null);

  // Local PC -> iPhone Bridge state (127.0.0.1:8799)
  const [bridgeStatus, setBridgeStatus] = useState({ checked: false, online: false, devices: [], message: '' });
  const [pushingToIphone, setPushingToIphone] = useState(false);

  // Places & Copy UI
  const [placeRegionFilter, setPlaceRegionFilter] = useState('ALL');
  const [newFavName, setNewFavName] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [manualLatInput, setManualLatInput] = useState('10.772516');
  const [manualLngInput, setManualLngInput] = useState('106.698021');

  // Keep manual inputs synced when pin moves
  useEffect(() => {
    setManualLatInput(pinLat.toFixed(6));
    setManualLngInput(pinLng.toFixed(6));
  }, [pinLat, pinLng]);

  const checkLocalBridge = useCallback(async (showToast = false) => {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1600);
    try {
      const res = await fetch(`${BRIDGE_BASE_URL}/health`, { signal: ctrl.signal, cache: 'no-store' });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        const devices = Array.isArray(data.devices) ? data.devices : [];
        setBridgeStatus({
          checked: true,
          online: true,
          devices,
          message: devices.length > 0
            ? `Đã kết nối ${devices[0].name} (iOS ${devices[0].iosVersion || '?'})`
            : 'Cầu nối PC đã bật — hãy cắm cáp USB iPhone & bấm Tin cậy!'
        });
        if (showToast) {
          addToast?.(
            devices.length > 0
              ? `🟢 Đã nhận diện iPhone: ${devices[0].name} (iOS ${devices[0].iosVersion})!`
              : '🟡 Cầu nối PC đang chạy — hãy cắm cáp USB iPhone và mở khóa màn hình!',
            devices.length > 0 ? 'success' : 'info'
          );
        }
        return true;
      }
    } catch {
      clearTimeout(timer);
    }
    setBridgeStatus({
      checked: true,
      online: false,
      devices: [],
      message: 'Chưa bật Cầu nối PC (127.0.0.1:8799)'
    });
    if (showToast) {
      addToast?.('⚪ Chưa thấy Cầu nối PC. Mở Tab "4. Cài Trên iPhone" để tải & chạy file Bat-Cau-Noi-GPS-iPhone.bat!', 'info');
    }
    return false;
  }, [addToast]);

  const loadState = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/v1/ios-gps/state', {
        method: 'GET',
        headers: getAuthHeaders(),
        cache: 'no-store'
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || `Không thể tải Studio GPS iPhone (HTTP ${res.status})`);
      }
      const st = data.state || {};
      setPinLat(st.currentLat ?? 10.772516);
      setPinLng(st.currentLng ?? 106.698021);
      setCenterLat(st.currentLat ?? 10.772516);
      setCenterLng(st.currentLng ?? 106.698021);
      setPinLabel(st.currentLabel || 'Chợ Bến Thành · Quận 1, TP.HCM');
      setAltitude(st.altitude ?? 12);
      setSpeedKmh(st.speedKmh ?? 18);
      setJitterMeters(st.jitterMeters ?? 2);
      setMapStyle(st.mapStyle || 'voyager');
      setRouteWaypoints(Array.isArray(st.routeWaypoints) ? st.routeWaypoints : []);
      setSavedPlaces(Array.isArray(st.savedPlaces) ? st.savedPlaces : []);
      setHistory(Array.isArray(st.history) ? st.history : []);
      setCatalog(data.catalog || { quickPlaces: [], speedPresets: [] });
    } catch (err) {
      setErrorMsg(err?.message || 'Lỗi tải dữ liệu Studio GPS iPhone.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadState();
    checkLocalBridge(false);
  }, [loadState, checkLocalBridge]);

  const persistStatePatch = useCallback(async (patch) => {
    setSaving(true);
    try {
      const res = await fetch('/api/v1/ios-gps/state', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(patch)
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok && data.state) {
        if (Array.isArray(data.state.savedPlaces)) setSavedPlaces(data.state.savedPlaces);
        if (Array.isArray(data.state.history)) setHistory(data.state.history);
      }
    } catch {}
    finally {
      setSaving(false);
    }
  }, []);

  const pushCoordToBridge = useCallback(async (lat, lng, label, silent = false) => {
    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 6000);
      const res = await fetch(`${BRIDGE_BASE_URL}/locate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lat, lng, label }),
        signal: ctrl.signal
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        if (!silent) addToast?.(`📍 ${data.message || 'Đã đẩy vị trí lên iPhone thành công!'}`, 'success');
        return true;
      }
      if (!silent) addToast?.(`⚠️ Cầu nối iPhone báo: ${data?.message || data?.error || 'Kiểm tra kết nối cáp USB & Developer Mode'}`, 'warning');
      return false;
    } catch {
      return false;
    }
  }, [addToast]);

  // Primary "Locate Here" button (saves to SQLite + pushes directly to iPhone if Bridge is active!)
  const handleLocateHere = async (latOverride = null, lngOverride = null, labelOverride = null) => {
    const targetLat = clampLat(latOverride ?? pinLat);
    const targetLng = clampLng(lngOverride ?? pinLng);
    const targetLabel = String(labelOverride ?? pinLabel).trim() || `${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}`;

    setPushingToIphone(true);
    const nextHist = [
      { lat: targetLat, lng: targetLng, label: targetLabel, at: new Date().toISOString() },
      ...history.filter((h) => Math.abs(h.lat - targetLat) > 0.0001 || Math.abs(h.lng - targetLng) > 0.0001)
    ].slice(0, 25);

    setPinLat(targetLat);
    setPinLng(targetLng);
    setPinLabel(targetLabel);
    setHistory(nextHist);

    await persistStatePatch({
      currentLat: targetLat,
      currentLng: targetLng,
      currentLabel: targetLabel,
      altitude,
      speedKmh,
      jitterMeters,
      mapStyle,
      routeWaypoints,
      savedPlaces,
      history: nextHist
    });

    if (bridgeStatus.online) {
      await pushCoordToBridge(targetLat, targetLng, targetLabel, false);
    } else {
      const foundNow = await checkLocalBridge(false);
      if (foundNow) {
        await pushCoordToBridge(targetLat, targetLng, targetLabel, false);
      } else {
        addToast?.(
          `📍 Đã ghim tọa độ (${targetLat.toFixed(5)}, ${targetLng.toFixed(5)}) & đồng bộ SQLite! Bật Cầu Nối PC ở Tab "4. Cài Trên iPhone" (hoặc tải .GPX) để đẩy lên iPhone thật.`,
          'info'
        );
      }
    }
    setPushingToIphone(false);
  };

  const handleClearIphoneRealGps = async () => {
    stopRoutePlayback();
    try {
      const res = await fetch(`${BRIDGE_BASE_URL}/clear`, { method: 'POST' });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok) {
        addToast?.(`🔄 ${data.message || 'Đã khôi phục GPS thật trên iPhone!'}`, 'success');
      } else {
        addToast?.(`⚠️ ${data?.message || 'Chưa kết nối cầu nối iPhone — hoặc rút cáp & khởi động lại iPhone để về GPS gốc.'}`, 'warning');
      }
    } catch {
      addToast?.('ℹ️ Cầu nối PC chưa bật. Để về GPS thật trên iPhone: chỉ cần rút cáp và khởi động lại iPhone (hoặc bấm Clear trong Cầu nối).', 'info');
    }
  };

  // Search address / direct coordinates via Worker Nominatim proxy
  const handleSearch = async (e) => {
    e?.preventDefault?.();
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    try {
      const res = await fetch(`/api/v1/ios-gps/geocode?q=${encodeURIComponent(q)}`, {
        headers: getAuthHeaders()
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data?.ok && Array.isArray(data.results)) {
        setSearchResults(data.results);
        if (data.results.length === 1) {
          const r = data.results[0];
          jumpToPlace(r.lat, r.lng, r.name, r.altitude || 12);
          setSearchResults([]);
        } else if (data.results.length === 0) {
          addToast?.('Không tìm thấy địa điểm khớp — thử gõ tên thành phố hoặc dán tọa độ "10.77, 106.70"!', 'warning');
        }
      }
    } finally {
      setSearching(false);
    }
  };

  const jumpToPlace = (lat, lng, label, alt = 12, nextZoom = 15) => {
    const cLat = clampLat(lat);
    const cLng = clampLng(lng);
    setPinLat(cLat);
    setPinLng(cLng);
    setCenterLat(cLat);
    setCenterLng(cLng);
    setPinLabel(label || `${cLat.toFixed(5)}, ${cLng.toFixed(5)}`);
    setAltitude(alt);
    setZoom(nextZoom);
    setSearchResults([]);
  };

  const handleMapClick = (lat, lng) => {
    if (routeClickMode) {
      const next = [
        ...routeWaypoints,
        { id: `wp_${Date.now()}`, lat, lng, altitude, name: `Điểm ${routeWaypoints.length + 1}` }
      ];
      setRouteWaypoints(next);
      setPinLat(lat);
      setPinLng(lng);
      setPinLabel(`Điểm lộ trình #${next.length}`);
      persistStatePatch({ routeWaypoints: next });
      return;
    }
    setPinLat(lat);
    setPinLng(lng);
    setPinLabel(`Ghim bản đồ (${lat.toFixed(5)}, ${lng.toFixed(5)})`);
  };

  // Joystick 8-direction movement
  const moveJoystick = useCallback(
    (dNorth, dEast) => {
      const jitterN = jitterMeters > 0 ? (Math.random() - 0.5) * jitterMeters : 0;
      const jitterE = jitterMeters > 0 ? (Math.random() - 0.5) * jitterMeters : 0;
      const next = offsetLatLng(pinLat, pinLng, dNorth * stepMeters + jitterN, dEast * stepMeters + jitterE);
      setPinLat(next.lat);
      setPinLng(next.lng);
      setCenterLat(next.lat);
      setCenterLng(next.lng);
      const nextLbl = `Joystick (${next.lat.toFixed(5)}, ${next.lng.toFixed(5)})`;
      setPinLabel(nextLbl);
      if (autoPushBridge && bridgeStatus.online) {
        pushCoordToBridge(next.lat, next.lng, nextLbl, true);
      }
    },
    [pinLat, pinLng, stepMeters, jitterMeters, autoPushBridge, bridgeStatus.online, pushCoordToBridge]
  );

  // Route total distance & ETA
  const routeStats = useMemo(() => {
    if (routeWaypoints.length < 2) return { distMeters: 0, etaSec: 0 };
    let distMeters = 0;
    for (let i = 0; i < routeWaypoints.length - 1; i += 1) {
      distMeters += haversineMeters(
        routeWaypoints[i].lat,
        routeWaypoints[i].lng,
        routeWaypoints[i + 1].lat,
        routeWaypoints[i + 1].lng
      );
    }
    const speedMs = Math.max(0.5, (speedKmh * 1000) / 3600);
    return { distMeters, etaSec: Math.round(distMeters / speedMs) };
  }, [routeWaypoints, speedKmh]);

  const stopRoutePlayback = useCallback(() => {
    if (routeTimerRef.current) {
      clearInterval(routeTimerRef.current);
      routeTimerRef.current = null;
    }
    setIsPlayingRoute(false);
    setRouteCursor(null);
  }, []);

  useEffect(() => () => stopRoutePlayback(), [stopRoutePlayback]);

  // Smooth live route playback along waypoints (updates map cursor + pushes live coordinates to iPhone bridge every 1.2s!)
  const startRoutePlayback = () => {
    if (routeWaypoints.length < 2) {
      addToast?.('⚠️ Hãy chấm ít nhất 2 điểm trên bản đồ để tạo tuyến đường di chuyển!', 'warning');
      return;
    }
    stopRoutePlayback();
    setIsPlayingRoute(true);

    const segments = [];
    let totalM = 0;
    for (let i = 0; i < routeWaypoints.length - 1; i += 1) {
      const a = routeWaypoints[i];
      const b = routeWaypoints[i + 1];
      const d = Math.max(1, haversineMeters(a.lat, a.lng, b.lat, b.lng));
      segments.push({ a, b, startM: totalM, endM: totalM + d, distM: d });
      totalM += d;
    }

    let traveledM = 0;
    const tickMs = 1200;
    const speedMs = Math.max(0.8, (speedKmh * 1000) / 3600);

    const stepTick = () => {
      traveledM += speedMs * (tickMs / 1000);
      if (traveledM >= totalM) {
        if (routeLoop) {
          traveledM = traveledM % totalM;
        } else {
          const endPt = routeWaypoints[routeWaypoints.length - 1];
          setRouteCursor({ lat: endPt.lat, lng: endPt.lng });
          setRouteProgressPct(100);
          stopRoutePlayback();
          addToast?.('🏁 Đã hoàn thành lộ trình giả lập di chuyển!', 'success');
          return;
        }
      }
      const seg = segments.find((s) => traveledM >= s.startM && traveledM <= s.endM) || segments[segments.length - 1];
      const frac = Math.max(0, Math.min(1, (traveledM - seg.startM) / seg.distM));
      let curLat = seg.a.lat + (seg.b.lat - seg.a.lat) * frac;
      let curLng = seg.a.lng + (seg.b.lng - seg.a.lng) * frac;
      if (jitterMeters > 0) {
        const j = offsetLatLng(curLat, curLng, (Math.random() - 0.5) * jitterMeters, (Math.random() - 0.5) * jitterMeters);
        curLat = j.lat;
        curLng = j.lng;
      }
      setRouteCursor({ lat: curLat, lng: curLng });
      setPinLat(clampLat(curLat));
      setPinLng(clampLng(curLng));
      setRouteProgressPct(Math.round((traveledM / Math.max(1, totalM)) * 100));
      if (bridgeStatus.online) {
        pushCoordToBridge(curLat, curLng, `Lộ trình ${speedKmh} km/h`, true);
      }
    };

    stepTick();
    routeTimerRef.current = setInterval(stepTick, tickMs);
  };

  // Download Apple Xcode GPX 1.1 file via authenticated fetch -> Blob
  const handleDownloadGpx = async (forRoute = false) => {
    const waypoints = forRoute && routeWaypoints.length >= 2
      ? routeWaypoints
      : [{ id: 'pin_1', lat: pinLat, lng: pinLng, altitude, name: pinLabel || 'Vị trí ghim iPhone' }];
    try {
      const res = await fetch('/api/v1/ios-gps/export.gpx', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          waypoints,
          speedKmh,
          jitterMeters,
          routeName: forRoute ? `Lộ trình Minh Anh (${speedKmh} km/h)` : pinLabel
        })
      });
      if (!res.ok) throw new Error('Không thể xuất file GPX');
      const xml = await res.text();
      const blob = new Blob([xml], { type: 'application/gpx+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = forRoute ? 'KidsAcademy-MinhAnh-Route.gpx' : 'KidsAcademy-MinhAnh-Location.gpx';
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addToast?.('🍎 Đã tải file .GPX 1.1 chuẩn Apple Xcode & pymobiledevice3!', 'success');
      return xml;
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Lỗi xuất GPX'}`, 'error');
      return '';
    }
  };

  const handlePlayRouteDirectlyOnBridge = async () => {
    if (routeWaypoints.length < 2) {
      addToast?.('⚠️ Chấm ít nhất 2 điểm trên bản đồ trước khi đẩy lộ trình GPX!', 'warning');
      return;
    }
    try {
      const res = await fetch('/api/v1/ios-gps/export.gpx', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({ waypoints: routeWaypoints, speedKmh, jitterMeters })
      });
      const gpx = await res.text();
      const bRes = await fetch(`${BRIDGE_BASE_URL}/route/play`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ gpx })
      });
      const data = await bRes.json().catch(() => ({}));
      if (bRes.ok && data?.ok) {
        addToast?.(`🚀 ${data.message}`, 'success');
      } else {
        addToast?.(`⚠️ ${data?.message || 'Bật Cầu nối PC trước khi đẩy lộ trình lên iPhone!'}`, 'warning');
      }
    } catch {
      addToast?.('⚠️ Cầu nối PC chưa chạy — mở Tab "4. Cài Trên iPhone" để bật cầu nối nhé!', 'warning');
    }
  };

  // Download bridge scripts via authenticated fetch -> Blob
  const handleDownloadBridgeFile = async (endpoint, filename) => {
    try {
      const res = await fetch(endpoint, { headers: getAuthHeaders() });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const txt = await res.text();
      const blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      addToast?.(`⬇️ Đã tải file ${filename}! Đặt 2 file .py & .bat chung 1 thư mục rồi chạy quyền Administrator.`, 'success');
    } catch (err) {
      addToast?.(`⚠️ Không tải được ${filename}: ${err?.message || ''}`, 'error');
    }
  };

  const handleCopy = async (txt, key, label) => {
    try {
      await navigator.clipboard.writeText(txt);
      setCopiedKey(key);
      addToast?.(`📋 Đã sao chép ${label}!`, 'success');
      setTimeout(() => setCopiedKey((p) => (p === key ? '' : p)), 2000);
    } catch {
      addToast?.('⚠️ Không sao chép tự động được.', 'warning');
    }
  };

  const handleSaveFavorite = async () => {
    const name = (newFavName || pinLabel).trim() || `Điểm (${pinLat.toFixed(4)}, ${pinLng.toFixed(4)})`;
    const next = [
      { id: `fav_${Date.now()}`, name, icon: '⭐', lat: pinLat, lng: pinLng, altitude },
      ...savedPlaces.filter((p) => p.name !== name)
    ].slice(0, 50);
    setSavedPlaces(next);
    setNewFavName('');
    await persistStatePatch({ savedPlaces: next });
    addToast?.(`⭐ Đã lưu "${name}" vào Yêu Thích (đồng bộ SQLite)!`, 'success');
  };

  const handleDeleteFavorite = async (id) => {
    const next = savedPlaces.filter((p) => p.id !== id);
    setSavedPlaces(next);
    await persistStatePatch({ savedPlaces: next });
  };

  const handleLocateDeviceGps = () => {
    if (!navigator.geolocation) {
      addToast?.('Trình duyệt không hỗ trợ lấy GPS hiện tại.', 'warning');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        jumpToPlace(pos.coords.latitude, pos.coords.longitude, 'Vị trí thật hiện tại của thiết bị', Math.round(pos.coords.altitude || 12), 16);
        addToast?.('📡 Đã định vị tâm bản đồ về vị trí thật hiện tại!', 'success');
      },
      () => addToast?.('⚠️ Không lấy được quyền vị trí trình duyệt.', 'warning'),
      { enableHighAccuracy: true, timeout: 6000 }
    );
  };

  const cliIos17Set = `pymobiledevice3 developer dvt simulate-location set --tunnel "" -- ${pinLat.toFixed(6)} ${pinLng.toFixed(6)}`;
  const cliIos17Clear = 'pymobiledevice3 developer dvt simulate-location clear --tunnel ""';
  const cliIos16Set = `pymobiledevice3 developer simulate-location set -- ${pinLat.toFixed(6)} ${pinLng.toFixed(6)}`;

  const filteredQuickPlaces = useMemo(() => {
    const list = catalog.quickPlaces || [];
    if (placeRegionFilter === 'ALL') return list;
    return list.filter((p) => p.region === placeRegionFilter);
  }, [catalog.quickPlaces, placeRegionFilter]);

  if (loading) {
    return (
      <div className="w-full max-w-5xl mx-auto p-4 sm:p-6">
        <div className="studio-surface rounded-3xl p-8 text-center space-y-3 border border-cyan-400/40">
          <MapPin className="w-10 h-10 text-cyan-300 mx-auto animate-bounce" />
          <p className="text-sm font-black text-white">Đang mở Studio Bản Đồ Giả Lập Vị Trí GPS iPhone...</p>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="w-full max-w-2xl mx-auto p-4 sm:p-6">
        <div className="studio-surface rounded-3xl p-6 border border-rose-400/50 text-center space-y-3">
          <ShieldAlert className="w-10 h-10 text-rose-300 mx-auto" />
          <h2 className="text-lg font-black text-white">Không Thể Mở Studio GPS iPhone</h2>
          <p className="text-xs text-rose-200">{errorMsg}</p>
          <button
            type="button"
            onClick={loadState}
            className="px-4 py-2 rounded-xl bg-cyan-400 text-slate-950 text-xs font-black cursor-pointer"
          >
            🔄 Thử Lại
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      data-iphone-fake-gps-page="v140"
      className="w-full max-w-6xl mx-auto px-2.5 sm:px-4 pb-24 pt-2 space-y-3.5 text-white"
    >
      {/* 1. HEADER & LIVE iPHONE BRIDGE CONNECTION STATUS */}
      <section className="studio-surface rounded-[24px] p-3.5 sm:p-4 border-2 border-cyan-400/45 shadow-xl space-y-3">
        <div className="flex flex-wrap items-start justify-between gap-2.5">
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-gradient-to-br from-cyan-400 via-sky-400 to-indigo-500 text-slate-950 flex items-center justify-center shrink-0 shadow-[0_0_22px_rgba(34,211,238,0.4)]">
              <MapPin className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={2.5} />
            </div>
            <div className="min-w-0 space-y-0.5">
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="px-2 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-300/60 text-cyan-200 text-[10px] font-black uppercase">
                  🍎 Apple Developer GPS · Riêng Minh Anh
                </span>
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-amber-200 text-[10px] font-black">
                  iOS 14 → 18+ · Không Jailbreak · GPX 1.1
                </span>
              </div>
              <h1 className="text-base sm:text-xl font-black font-heading text-white leading-tight">
                Studio Bản Đồ Giả Lập Vị Trí GPS iPhone (Locate Here · Joystick · Lộ Trình)
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab?.('iphone_adblock')}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/50 text-emerald-100 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
              <span>Chặn QC iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateTab?.('home')}
              className="px-2.5 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-white/15 text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Trung tâm</span>
            </button>
          </div>
        </div>

        {/* Live Bridge Status Strip */}
        <div
          className={`rounded-2xl px-3 py-2 border text-[11px] sm:text-xs flex flex-wrap items-center justify-between gap-2 ${
            bridgeStatus.online && bridgeStatus.devices.length > 0
              ? 'bg-emerald-950/65 border-emerald-400/55 text-emerald-100'
              : bridgeStatus.online
                ? 'bg-amber-950/65 border-amber-400/55 text-amber-100'
                : 'bg-slate-950/80 border-cyan-400/35 text-slate-200'
          }`}
        >
          <span className="inline-flex items-center gap-2 font-bold min-w-0">
            <span
              className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                bridgeStatus.online && bridgeStatus.devices.length > 0
                  ? 'bg-emerald-400 shadow-[0_0_8px_#34d399]'
                  : bridgeStatus.online
                    ? 'bg-amber-400'
                    : 'bg-slate-500'
              }`}
            />
            <span className="truncate">
              Cầu nối PC → iPhone: <strong>{bridgeStatus.message || 'Đang kiểm tra...'}</strong>
            </span>
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => checkLocalBridge(true)}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-[10.5px] font-black inline-flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Kiểm tra iPhone</span>
            </button>
            <button
              type="button"
              onClick={() => setSubTab('iphone_setup')}
              className="px-2.5 py-1 rounded-xl bg-cyan-400 text-slate-950 text-[10.5px] font-black cursor-pointer"
            >
              🍎 Cách cài lên iPhone
            </button>
          </div>
        </div>
      </section>

      {/* 2. INTERACTIVE MAP STUDIO (UPGRADED FULL-DETAIL VERSION OF THE SAMPLE FAKE GPS WINDOW) */}
      <section className="studio-surface rounded-[24px] overflow-hidden border-2 border-amber-300/45 shadow-2xl">
        {/* Top Floating Search + Map Layer Switcher */}
        <div className="relative">
          <div className="p-2.5 sm:p-3 bg-slate-950/90 border-b border-white/12 flex flex-wrap items-center gap-2">
            <form onSubmit={handleSearch} className="relative flex-1 min-w-[220px] flex gap-1.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  data-gps-search-input="true"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm địa chỉ (VD: Hồ Gươm, Tokyo, Apple Park) hoặc dán tọa độ / link Google Maps..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-white/15 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-400"
                />
              </div>
              <button
                type="submit"
                disabled={searching}
                className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-400 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer shrink-0 disabled:opacity-60"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{searching ? 'Đang tìm...' : 'Tìm'}</span>
              </button>
            </form>

            {/* Layer Switcher */}
            <div className="flex items-center gap-1 bg-slate-900/90 p-1 rounded-xl border border-white/12">
              {Object.values(MAP_TILE_LAYERS).map((ly) => (
                <button
                  key={ly.id}
                  type="button"
                  onClick={() => {
                    setMapStyle(ly.id);
                    persistStatePatch({ mapStyle: ly.id });
                  }}
                  className={`px-2 py-1 rounded-lg text-[10.5px] font-black cursor-pointer transition ${
                    mapStyle === ly.id
                      ? 'bg-amber-300 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {ly.label}
                </button>
              ))}
            </div>
          </div>

          {/* Search Dropdown */}
          {searchResults.length > 0 && (
            <div className="absolute left-3 right-3 top-14 z-30 rounded-2xl bg-slate-950/98 border-2 border-cyan-400/55 shadow-2xl overflow-hidden max-h-60 overflow-y-auto custom-scrollbar">
              {searchResults.map((r, idx) => (
                <button
                  key={`${r.lat}_${r.lng}_${idx}`}
                  type="button"
                  onClick={() => jumpToPlace(r.lat, r.lng, r.name, r.altitude || 12)}
                  className="w-full px-3.5 py-2.5 text-left hover:bg-cyan-500/20 border-b border-white/10 last:border-b-0 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-white truncate">{r.name}</div>
                    <div className="text-[10px] font-mono-code text-cyan-200">
                      {r.lat.toFixed(6)}, {r.lng.toFixed(6)} · {r.source}
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-lg bg-cyan-400/20 text-cyan-200 text-[10px] font-black shrink-0">
                    Chọn →
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Slippy Map + Right-side Zoom/Locate Controls */}
          <div className="relative">
            <InteractiveSlippyMap
              centerLat={centerLat}
              centerLng={centerLng}
              zoom={zoom}
              mapStyle={mapStyle}
              pinLat={pinLat}
              pinLng={pinLng}
              pinLabel={pinLabel}
              routeWaypoints={routeWaypoints}
              routeCursor={routeCursor}
              routeMode={routeClickMode}
              onPanCenter={(la, ln) => {
                setCenterLat(la);
                setCenterLng(ln);
              }}
              onZoomChange={(nextZ) => setZoom(nextZ)}
              onMapClickLatLng={handleMapClick}
            />

            {/* Floating Map Right Controls (+ / - / Center Pin / Device GPS / Route Toggle) */}
            <div className="absolute right-3 top-3 z-20 flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(18, z + 1))}
                className="w-9 h-9 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer"
                title="Phóng to (+)"
              >
                <Plus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(3, z - 1))}
                className="w-9 h-9 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-white/25 text-white flex items-center justify-center shadow-lg cursor-pointer"
                title="Thu nhỏ (-)"
              >
                <Minus className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setCenterLat(pinLat);
                  setCenterLng(pinLng);
                }}
                className="w-9 h-9 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-amber-300/60 text-amber-300 flex items-center justify-center shadow-lg cursor-pointer"
                title="Đưa bản đồ về tâm ghim"
              >
                <Crosshair className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleLocateDeviceGps}
                className="w-9 h-9 rounded-xl bg-slate-950/90 hover:bg-slate-800 border border-cyan-300/60 text-cyan-300 flex items-center justify-center shadow-lg cursor-pointer"
                title="Lấy vị trí thật hiện tại"
              >
                <Compass className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setRouteClickMode((v) => !v);
                  if (!routeClickMode) setSubTab('route');
                }}
                className={`w-9 h-9 rounded-xl border flex items-center justify-center shadow-lg cursor-pointer ${
                  routeClickMode
                    ? 'bg-cyan-400 border-white text-slate-950'
                    : 'bg-slate-950/90 hover:bg-slate-800 border-white/25 text-white'
                }`}
                title="Bật/tắt chế độ chấm điểm vẽ lộ trình di chuyển"
              >
                <Route className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Bottom Map Action Bar (Enhanced "Locate Here" Bar) */}
          <div className="p-3 bg-slate-950/95 border-t border-white/12 flex flex-wrap items-center justify-between gap-2.5">
            <div className="min-w-0 flex-1 space-y-0.5">
              <div className="text-xs sm:text-sm font-black text-white truncate flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-rose-400 shrink-0" />
                <span className="truncate">{pinLabel}</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] font-mono-code text-cyan-200">
                <span>Lat: <strong>{pinLat.toFixed(6)}</strong></span>
                <span>Lng: <strong>{pinLng.toFixed(6)}</strong></span>
                <span>Alt: {altitude}m</span>
                <button
                  type="button"
                  onClick={() => handleCopy(`${pinLat.toFixed(6)}, ${pinLng.toFixed(6)}`, 'coord', 'tọa độ Lat, Lng')}
                  className="text-amber-300 hover:underline font-sans font-bold cursor-pointer"
                >
                  {copiedKey === 'coord' ? '✓ Đã chép' : '📋 Chép tọa độ'}
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                data-locate-here-btn="true"
                disabled={pushingToIphone || saving}
                onClick={() => handleLocateHere()}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-sky-400 via-cyan-300 to-emerald-300 hover:brightness-110 text-slate-950 font-black text-xs sm:text-sm inline-flex items-center gap-1.5 shadow-[0_6px_20px_rgba(34,211,238,0.4)] active:scale-95 transition cursor-pointer"
              >
                <Navigation className="w-4 h-4" />
                <span>{pushingToIphone ? 'Đang đẩy lên iPhone...' : '📍 Locate Here (Đẩy Lên iPhone)'}</span>
              </button>

              <button
                type="button"
                onClick={handleClearIphoneRealGps}
                className="px-3 py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-rose-400/50 text-rose-200 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                title="Khôi phục GPS thật trên iPhone"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>GPS Thật</span>
              </button>

              <button
                type="button"
                data-export-gpx-btn="true"
                onClick={() => handleDownloadGpx(false)}
                className="px-3 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/60 text-amber-100 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
                title="Xuất file GPX 1.1 chuẩn Apple Xcode"
              >
                <Download className="w-3.5 h-3.5" />
                <span>.GPX</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. FOUR FEATURE SUB-TABS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
        {[
          { id: 'joystick', icon: Navigation, label: '1. Joystick & Tọa Độ' },
          { id: 'route', icon: Route, label: `2. Lộ Trình (${routeWaypoints.length} điểm)` },
          { id: 'places', icon: Star, label: '3. 32 Địa Điểm & Yêu Thích' },
          { id: 'iphone_setup', icon: Smartphone, label: '4. Cài Lên iPhone (iOS 14–18+)' }
        ].map((t) => {
          const Icon = t.icon;
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              data-gps-subtab={t.id}
              onClick={() => setSubTab(t.id)}
              className={`px-3 py-2.5 rounded-2xl text-[11px] sm:text-xs font-black border inline-flex items-center justify-center gap-1.5 cursor-pointer transition ${
                active
                  ? 'bg-gradient-to-r from-cyan-400 via-sky-300 to-amber-300 text-slate-950 border-white shadow-lg'
                  : 'bg-slate-950/80 border-white/15 text-slate-200 hover:border-cyan-300/50'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* =================================================================== */}
      {/* TAB 1: 8-WAY JOYSTICK + EXACT COORDINATE / ALTITUDE / JITTER EDITOR */}
      {/* =================================================================== */}
      {subTab === 'joystick' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
          {/* 8-Way Interactive Joystick */}
          <section className="lg:col-span-5 studio-surface rounded-[22px] p-4 border border-cyan-400/40 space-y-3 flex flex-col items-center">
            <div className="w-full flex items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-black text-cyan-200">🕹️ Joystick 8 Hướng Trực Tiếp</h2>
              <span className="text-[10px] font-bold text-slate-300">Bước nhảy: {stepMeters}m</span>
            </div>

            <div className="grid grid-cols-3 gap-2 w-48">
              {[
                { lbl: '↖', dn: 0.707, de: -0.707, title: 'Tây Bắc' },
                { lbl: '↑', dn: 1, de: 0, title: 'Bắc' },
                { lbl: '↗', dn: 0.707, de: 0.707, title: 'Đông Bắc' },
                { lbl: '←', dn: 0, de: -1, title: 'Tây' },
                { lbl: '📍', dn: 0, de: 0, title: 'Đẩy vị trí hiện tại lên iPhone', isCenter: true },
                { lbl: '→', dn: 0, de: 1, title: 'Đông' },
                { lbl: '↙', dn: -0.707, de: -0.707, title: 'Tây Nam' },
                { lbl: '↓', dn: -1, de: 0, title: 'Nam' },
                { lbl: '↘', dn: -0.707, de: 0.707, title: 'Đông Nam' }
              ].map((btn) => (
                <button
                  key={btn.title}
                  type="button"
                  title={btn.title}
                  onClick={() => (btn.isCenter ? handleLocateHere() : moveJoystick(btn.dn, btn.de))}
                  className={`h-14 rounded-2xl font-black text-lg border cursor-pointer active:scale-90 transition flex items-center justify-center ${
                    btn.isCenter
                      ? 'bg-gradient-to-br from-rose-500 to-amber-400 text-white border-white shadow-lg'
                      : 'bg-slate-950/90 hover:bg-cyan-500/25 border-cyan-400/40 text-cyan-100'
                  }`}
                >
                  {btn.lbl}
                </button>
              ))}
            </div>

            {/* Step Size Selector */}
            <div className="flex flex-wrap justify-center gap-1.5 w-full">
              {JOYSTICK_STEPS.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setStepMeters(st.meters)}
                  className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                    stepMeters === st.meters
                      ? 'bg-cyan-400 text-slate-950 border-white'
                      : 'bg-slate-950/80 border-white/15 text-slate-300'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            <label className="w-full flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-950/80 border border-white/12 text-[11px] cursor-pointer">
              <span className="font-bold text-slate-200">Tự động đẩy lên iPhone ngay khi bấm Joystick</span>
              <input
                type="checkbox"
                checked={autoPushBridge}
                onChange={(e) => setAutoPushBridge(e.target.checked)}
                className="w-4 h-4 accent-cyan-400"
              />
            </label>
          </section>

          {/* Exact Coordinate Input + Altitude + Jitter + Save Favorite */}
          <section className="lg:col-span-7 studio-surface rounded-[22px] p-4 border border-amber-300/40 space-y-3">
            <h2 className="text-xs sm:text-sm font-black text-amber-200">📐 Tinh Chỉnh Tọa Độ Chính Xác 6 Số Thập Phân</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-slate-300">Vĩ độ (Latitude · -85 đến 85)</label>
                <input
                  type="text"
                  value={manualLatInput}
                  onChange={(e) => setManualLatInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-slate-300">Kinh độ (Longitude · -180 đến 180)</label>
                <input
                  type="text"
                  value={manualLngInput}
                  onChange={(e) => setManualLngInput(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs font-mono-code text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-slate-300">Cao độ mặt biển (Altitude: {altitude} m)</label>
                <input
                  type="range"
                  min={0}
                  max={3500}
                  step={5}
                  value={altitude}
                  onChange={(e) => setAltitude(Number(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10.5px] font-bold text-slate-300">Độ rung GPS tự nhiên (±{jitterMeters} m · chống đứng cứng)</label>
                <input
                  type="range"
                  min={0}
                  max={15}
                  step={1}
                  value={jitterMeters}
                  onChange={(e) => setJitterMeters(Number(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const la = clampLat(manualLatInput);
                  const ln = clampLng(manualLngInput);
                  jumpToPlace(la, ln, `Tọa độ (${la.toFixed(5)}, ${ln.toFixed(5)})`, altitude, 16);
                }}
                className="px-3.5 py-2 rounded-xl bg-cyan-400 text-slate-950 font-black text-xs cursor-pointer"
              >
                🎯 Nhảy Bản Đồ Tới Tọa Độ Này
              </button>
              <a
                href={`https://maps.apple.com/?ll=${pinLat.toFixed(6)},${pinLng.toFixed(6)}&q=${encodeURIComponent(pinLabel)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Xem Apple Maps</span>
              </a>
              <a
                href={`https://www.google.com/maps?q=${pinLat.toFixed(6)},${pinLng.toFixed(6)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Xem Google Maps</span>
              </a>
            </div>

            {/* Quick Save Favorite */}
            <div className="pt-2 border-t border-white/10 flex flex-wrap gap-2">
              <input
                type="text"
                value={newFavName}
                onChange={(e) => setNewFavName(e.target.value)}
                placeholder="Đặt tên lưu địa điểm yêu thích (VD: Nhà ông bà, Trường học...)"
                className="flex-1 min-w-[180px] px-3 py-2 rounded-xl bg-slate-950 border border-white/15 text-xs text-white focus:outline-none focus:border-amber-300"
              />
              <button
                type="button"
                onClick={handleSaveFavorite}
                className="px-3.5 py-2 rounded-xl bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1 cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                <span>Lưu Yêu Thích</span>
              </button>
            </div>
          </section>
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 2: MULTI-POINT ROUTE SIMULATOR + SPEED + GPX 1.1 EXPORT         */}
      {/* =================================================================== */}
      {subTab === 'route' && (
        <section className="studio-surface rounded-[22px] p-4 border border-cyan-400/40 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm sm:text-base font-black text-cyan-200">🛣️ Giả Lập Di Chuyển Theo Lộ Trình Thực Tế (A → B → C...)</h2>
              <p className="text-[11px] text-slate-300">
                Bật chế độ chấm lộ trình → chạm nhiều điểm trên bản đồ → chọn tốc độ di chuyển → bấm <strong>Chạy Di Chuyển</strong> hoặc tải file <strong>.GPX 1.1 chuẩn Apple</strong>!
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setRouteClickMode((v) => !v)}
                className={`px-3 py-2 rounded-xl text-xs font-black border cursor-pointer ${
                  routeClickMode
                    ? 'bg-cyan-400 text-slate-950 border-white'
                    : 'bg-slate-900 border-cyan-400/50 text-cyan-200'
                }`}
              >
                {routeClickMode ? '✅ Đang Chấm Điểm Trên Bản Đồ (Tắt)' : '➕ Bật Chấm Điểm Lộ Trình'}
              </button>
              <button
                type="button"
                onClick={() => {
                  const next = [
                    ...routeWaypoints,
                    { id: `wp_${Date.now()}`, lat: pinLat, lng: pinLng, altitude, name: pinLabel || `Điểm ${routeWaypoints.length + 1}` }
                  ];
                  setRouteWaypoints(next);
                  persistStatePatch({ routeWaypoints: next });
                }}
                className="px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold cursor-pointer"
              >
                + Thêm Ghim Hiện Tại
              </button>
              {routeWaypoints.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    stopRoutePlayback();
                    setRouteWaypoints([]);
                    persistStatePatch({ routeWaypoints: [] });
                  }}
                  className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/35 border border-rose-400/45 text-rose-200 text-xs font-bold cursor-pointer"
                >
                  🗑️ Xóa Tuyến
                </button>
              )}
            </div>
          </div>

          {/* Speed Presets + Slider */}
          <div className="rounded-2xl bg-slate-950/75 border border-white/12 p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(catalog.speedPresets || []).map((sp) => (
                  <button
                    key={sp.id}
                    type="button"
                    onClick={() => setSpeedKmh(sp.kmh)}
                    className={`px-2.5 py-1 rounded-xl text-[11px] font-black border cursor-pointer ${
                      speedKmh === sp.kmh
                        ? 'bg-emerald-400 text-slate-950 border-white'
                        : 'bg-slate-900 border-white/15 text-slate-300'
                    }`}
                  >
                    {sp.icon} {sp.label} ({sp.kmh} km/h)
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono-code font-black text-amber-300">
                Quãng đường: {(routeStats.distMeters / 1000).toFixed(2)} km · Dự kiến: {Math.floor(routeStats.etaSec / 60)}p {routeStats.etaSec % 60}s
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span className="text-xs font-bold text-slate-300">Tốc độ: <strong className="text-cyan-300">{speedKmh} km/h</strong></span>
              <input
                type="range"
                min={1}
                max={200}
                value={speedKmh}
                onChange={(e) => setSpeedKmh(Number(e.target.value))}
                className="flex-1 min-w-[160px] accent-cyan-400"
              />
              <label className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={routeLoop}
                  onChange={(e) => setRouteLoop(e.target.checked)}
                  className="w-4 h-4 accent-emerald-400"
                />
                <span>Lặp vòng tuyến</span>
              </label>
            </div>
          </div>

          {/* Playback Controls */}
          <div className="flex flex-wrap items-center gap-2">
            {!isPlayingRoute ? (
              <button
                type="button"
                onClick={startRoutePlayback}
                disabled={routeWaypoints.length < 2}
                className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-400 to-cyan-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                <Play className="w-4 h-4" />
                <span>▶️ Chạy Di Chuyển Live Trên Bản Đồ &amp; iPhone</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRoutePlayback}
                className="px-4 py-2.5 rounded-2xl bg-rose-500 text-white font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Square className="w-4 h-4" />
                <span>⏹️ Dừng Di Chuyển ({routeProgressPct}%)</span>
              </button>
            )}

            <button
              type="button"
              onClick={handlePlayRouteDirectlyOnBridge}
              disabled={routeWaypoints.length < 2}
              className="px-3.5 py-2.5 rounded-2xl bg-sky-500/20 hover:bg-sky-500/35 border border-sky-400/50 text-sky-100 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>🚀 Gửi Lộ Trình GPX Chạy Nền Trên iPhone</span>
            </button>

            <button
              type="button"
              onClick={() => handleDownloadGpx(true)}
              disabled={routeWaypoints.length < 2}
              className="px-3.5 py-2.5 rounded-2xl bg-amber-400/20 hover:bg-amber-400/35 border border-amber-300/55 text-amber-100 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>⬇️ Tải Lộ Trình .GPX (Apple Xcode)</span>
            </button>
          </div>

          {/* Waypoints List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 max-h-52 overflow-y-auto custom-scrollbar">
            {routeWaypoints.length === 0 ? (
              <p className="text-xs text-slate-400 col-span-full italic">
                Chưa có điểm nào. Bấm "➕ Bật Chấm Điểm Lộ Trình" rồi chạm từng điểm trên bản đồ phía trên!
              </p>
            ) : (
              routeWaypoints.map((wp, idx) => (
                <div
                  key={wp.id || idx}
                  className="px-3 py-2 rounded-xl bg-slate-950/80 border border-white/12 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0">
                    <div className="font-black text-white truncate">#{idx + 1} · {wp.name}</div>
                    <div className="text-[10px] font-mono-code text-cyan-200">{wp.lat.toFixed(5)}, {wp.lng.toFixed(5)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = routeWaypoints.filter((_, i) => i !== idx);
                      setRouteWaypoints(next);
                      persistStatePatch({ routeWaypoints: next });
                    }}
                    className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </section>
      )}

      {/* =================================================================== */}
      {/* TAB 3: 32 QUICK PLACES (VN & WORLD) + SAVED FAVORITES + HISTORY     */}
      {/* =================================================================== */}
      {subTab === 'places' && (
        <div className="space-y-3.5">
          {savedPlaces.length > 0 && (
            <section className="studio-surface rounded-[22px] p-4 border border-amber-300/45 space-y-2.5">
              <h2 className="text-xs sm:text-sm font-black text-amber-200">⭐ Địa Điểm Yêu Thích Đã Lưu Của Minh Anh ({savedPlaces.length})</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {savedPlaces.map((p) => (
                  <div
                    key={p.id}
                    className="p-2.5 rounded-xl bg-slate-950/80 border border-amber-300/30 flex items-center justify-between gap-2"
                  >
                    <button
                      type="button"
                      onClick={() => jumpToPlace(p.lat, p.lng, p.name, p.altitude, 16)}
                      className="text-left min-w-0 flex-1 cursor-pointer"
                    >
                      <div className="text-xs font-black text-white truncate">{p.icon} {p.name}</div>
                      <div className="text-[10px] font-mono-code text-amber-200/90">{p.lat.toFixed(5)}, {p.lng.toFixed(5)}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteFavorite(p.id)}
                      className="p-1 text-slate-400 hover:text-rose-300 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className="studio-surface rounded-[22px] p-4 border border-cyan-400/35 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-xs sm:text-sm font-black text-cyan-200">🌍 32 Địa Danh Nhảy Nhanh 1 Chạm (Việt Nam &amp; Thế Giới)</h2>
              <div className="flex gap-1">
                {[
                  { id: 'ALL', label: 'Tất cả (32)' },
                  { id: 'VN', label: '🇻🇳 Việt Nam (18)' },
                  { id: 'INTL', label: '🌎 Quốc tế (14)' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setPlaceRegionFilter(f.id)}
                    className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black cursor-pointer ${
                      placeRegionFilter === f.id ? 'bg-cyan-400 text-slate-950' : 'bg-slate-900 text-slate-300'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {filteredQuickPlaces.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    jumpToPlace(p.lat, p.lng, p.name, p.altitude, 15);
                    addToast?.(`${p.icon} Đã nhảy tới ${p.name} — bấm "📍 Locate Here" để đẩy lên iPhone!`, 'info');
                  }}
                  className="p-2.5 rounded-xl bg-slate-950/75 hover:bg-cyan-950/50 border border-white/12 hover:border-cyan-300/60 text-left transition cursor-pointer space-y-0.5"
                >
                  <div className="text-xs font-black text-white truncate">{p.icon} {p.name}</div>
                  <div className="text-[10px] font-mono-code text-cyan-200/85">
                    {p.lat.toFixed(4)}, {p.lng.toFixed(4)}
                  </div>
                </button>
              ))}
            </div>
          </section>

          {history.length > 0 && (
            <section className="studio-surface rounded-[22px] p-4 border border-white/15 space-y-2">
              <h3 className="text-xs font-black text-slate-200">🕘 Lịch Sử Vị Trí Gần Nhất ({history.length})</h3>
              <div className="flex flex-wrap gap-1.5">
                {history.slice(0, 12).map((h, i) => (
                  <button
                    key={`${h.lat}_${h.lng}_${i}`}
                    type="button"
                    onClick={() => jumpToPlace(h.lat, h.lng, h.label, 12, 15)}
                    className="px-2.5 py-1 rounded-xl bg-slate-950/80 hover:bg-white/10 border border-white/12 text-[10.5px] font-bold text-slate-200 cursor-pointer"
                  >
                    📍 {h.label || `${h.lat.toFixed(4)}, ${h.lng.toFixed(4)}`}
                  </button>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* =================================================================== */}
      {/* TAB 4: HONEST APPLE iOS 14–18+ SETUP + BRIDGE DOWNLOADS + CLI/XCODE */}
      {/* =================================================================== */}
      {subTab === 'iphone_setup' && (
        <div className="space-y-3.5">
          {/* Transparent Technical Reality Box */}
          <section className="rounded-[22px] p-4 border-2 border-amber-400/55 bg-amber-950/55 space-y-1.5">
            <h2 className="text-xs sm:text-sm font-black text-amber-200 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              <span>Lưu Ý Kỹ Thuật Trung Thực Của Apple iOS (Khác Với Chặn Quảng Cáo DNS)</span>
            </h2>
            <p className="text-[11px] sm:text-xs text-amber-100/95 leading-relaxed">
              Apple chỉ cung cấp file <code>.mobileconfig</code> cho <strong>DNS chặn quảng cáo</strong>, còn <strong>tọa độ GPS (CoreLocation)</strong> bị iOS khóa cứng trong hệ điều hành — <strong>KHÔNG có file .mobileconfig hay trang web Safari nào tự đổi GPS toàn máy trên iPhone được</strong>. Cách chính thống duy nhất của Apple (không jailbreak, áp dụng cho mọi app trên iPhone iOS 14 → 18+) là bật <strong>Chế độ Nhà phát triển (Developer Mode)</strong> và kết nối qua <strong>Cầu Nối PC Windows/Mac</strong> bên dưới (dùng chuẩn <code>pymobiledevice3</code> / <code>Xcode GPX</code>).
            </p>
          </section>

          {/* 1-Click Windows Bridge Download & 4-Step Setup */}
          <section className="studio-surface rounded-[22px] p-4 sm:p-5 border-2 border-cyan-400/45 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-sm sm:text-base font-black text-cyan-200 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4" />
                  <span>Cách 1 (Khuyên Dùng Trên Windows) — Bật Cầu Nối 1 Click Để Bấm "Locate Here" Đẩy Thẳng Lên iPhone!</span>
                </h2>
                <p className="text-[11px] text-slate-300">
                  Tải 2 file nhỏ gọn chính chủ dưới đây, đặt chung vào 1 thư mục (VD: Desktop\iPhoneGPS) rồi chạy 1 lần mỗi khi cần giả lập vị trí.
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  data-download-bridge-py-btn="true"
                  onClick={() => handleDownloadBridgeFile('/api/v1/ios-gps/bridge.py', 'KidsAcademy-iPhone-GPS-Bridge.py')}
                  className="px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  <span>1. Tải KidsAcademy-iPhone-GPS-Bridge.py</span>
                </button>
                <button
                  type="button"
                  data-download-bridge-bat-btn="true"
                  onClick={() => handleDownloadBridgeFile('/api/v1/ios-gps/bridge.bat', 'Bat-Cau-Noi-GPS-iPhone.bat')}
                  className="px-3.5 py-2.5 rounded-xl bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer shadow-lg"
                >
                  <Download className="w-4 h-4" />
                  <span>2. Tải Bat-Cau-Noi-GPS-iPhone.bat</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {[
                {
                  step: 'Bước 1 (iPhone)',
                  icon: '⚙️',
                  title: 'Bật Chế độ Nhà phát triển',
                  body: 'Trên iPhone vào Cài đặt → Quyền riêng tư & Bảo mật → kéo cuối trang chọn Chế độ nhà phát triển (Developer Mode) → Bật & khởi động lại iPhone.'
                },
                {
                  step: 'Bước 2 (Cáp USB)',
                  icon: '🔌',
                  title: 'Cắm USB & Tin cậy PC',
                  body: 'Cắm cáp iPhone vào máy tính Windows (đã cài iTunes hoặc Apple Devices từ Microsoft Store) → mở khóa iPhone → bấm "Tin cậy máy tính này".'
                },
                {
                  step: 'Bước 3 (Windows)',
                  icon: '💻',
                  title: 'Chạy file .bat quyền Admin',
                  body: 'Đặt 2 file .py & .bat vừa tải chung 1 thư mục → Chuột phải file Bat-Cau-Noi-GPS-iPhone.bat → Run as administrator (tự cài pymobiledevice3 & mở tunnel iOS 17/18).'
                },
                {
                  step: 'Bước 4 (Xong!)',
                  icon: '📍',
                  title: 'Bấm Locate Here trên bản đồ!',
                  body: 'Đèn trên đầu trang sáng 🟢 Đã kết nối iPhone → chọn bất kỳ điểm nào trên bản đồ bấm "📍 Locate Here" (hoặc kéo Joystick / chạy Lộ trình) là iPhone đổi GPS ngay!'
                }
              ].map((s) => (
                <div key={s.step} className="rounded-2xl bg-slate-950/80 border border-white/12 p-3 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded-full bg-cyan-400/20 border border-cyan-300/45 text-cyan-200 text-[10px] font-black">
                      {s.step}
                    </span>
                    <span className="text-base">{s.icon}</span>
                  </div>
                  <div className="text-xs font-black text-white">{s.title}</div>
                  <p className="text-[10.5px] text-slate-300 leading-relaxed">{s.body}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Manual CLI Commands & Xcode GPX Instructions */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-3.5">
            <section className="studio-surface rounded-[22px] p-4 border border-white/15 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-emerald-300" />
                <span>Cách 2 — Lệnh Thủ Công pymobiledevice3 (Cập Nhật Theo Ghim)</span>
              </h3>
              {[
                { key: 'ios17_set', label: 'iOS 17 / iOS 18+ (Đặt tọa độ ghim hiện tại)', cmd: cliIos17Set },
                { key: 'ios17_clr', label: 'iOS 17 / iOS 18+ (Khôi phục GPS thật)', cmd: cliIos17Clear },
                { key: 'ios16_set', label: 'iOS 14 → 16 (Đặt tọa độ ghim hiện tại)', cmd: cliIos16Set }
              ].map((item) => (
                <div key={item.key} className="rounded-xl bg-slate-950/85 border border-white/12 p-2.5 space-y-1">
                  <div className="flex items-center justify-between gap-2 text-[10.5px]">
                    <span className="font-bold text-slate-300">{item.label}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(item.cmd, item.key, item.label)}
                      className="text-cyan-300 hover:underline font-black cursor-pointer inline-flex items-center gap-1"
                    >
                      {copiedKey === item.key ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedKey === item.key ? 'Đã chép' : 'Chép lệnh'}</span>
                    </button>
                  </div>
                  <code className="block text-[10.5px] font-mono-code text-emerald-200 break-all">{item.cmd}</code>
                </div>
              ))}
            </section>

            <section className="studio-surface rounded-[22px] p-4 border border-white/15 space-y-2.5">
              <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-amber-300" />
                <span>Cách 3 — Nạp File .GPX 1.1 Trực Tiếp Vào Apple Xcode (macOS)</span>
              </h3>
              <ol className="list-decimal list-inside text-[11px] text-slate-300 space-y-1.5 leading-relaxed">
                <li>Chọn 1 điểm ghim hoặc vẽ lộ trình nhiều điểm ở bản đồ trên → bấm nút <strong>⬇️ .GPX</strong> để tải file chuẩn <code>&lt;wpt&gt;</code> + <code>&lt;time&gt;</code> (tương thích 100% Xcode).</li>
                <li>Trên máy Mac, mở <strong>Xcode</strong> → kéo thả file <code>.gpx</code> vào dự án kiểm thử của bạn.</li>
                <li>Chọn iPhone cắm USB → menu <strong>Debug → Simulate Location → chọn file GPX vừa nạp</strong> (hoặc biểu tượng mũi tên vị trí ở thanh Debug đáy màn hình).</li>
                <li>Muốn trả về vị trí thật: chọn <strong>Don't Simulate Location</strong> hoặc rút cáp và khởi động lại iPhone.</li>
              </ol>
              <button
                type="button"
                onClick={() => handleDownloadGpx(routeWaypoints.length >= 2)}
                className="px-3.5 py-2 rounded-xl bg-amber-300 text-slate-950 font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>⬇️ Tải Ngay File .GPX Cho Tọa Độ/Lộ Trình Hiện Tại</span>
              </button>
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
