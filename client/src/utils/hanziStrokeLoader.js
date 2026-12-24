/**
 * hanziStrokeLoader.js — Ultra-Reliable Multi-Source Hanzi Stroke Data Loader & Geometric Stroke Analyzer (V21.0)
 *
 * Guarantees Hanzi stroke order data loads reliably on EVERY device & network:
 * 1. Instant In-Memory LRU Cache (0ms)
 * 2. LocalStorage Persistent Cache (survives reloads & offline study, up to 240 chars)
 * 3. Same-Origin Cloudflare Edge Cache Proxy (/api/v1/hanzi-data/:char)
 * 4. Multi-CDN Direct Fallback (fastly.jsdelivr.net -> cdn.jsdelivr.net -> unpkg.com)
 *
 * Also computes:
 * - Authentic Vietnamese calligraphy stroke classifications (永字八法 + composite strokes)
 * - 3x3 Nine-Palace (九宫格) start & end placement zones
 * - Detailed pen-technique guidance (đặt bút – hành bút – thu bút)
 * - Directional arrowhead polygon & sub-pixel SVG coordinates via HanziWriter.getScalingTransform
 */

import HanziWriter from 'hanzi-writer';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';

const MEMORY_CACHE = new Map();
const INFLIGHT_CACHE = new Map();
const LS_CACHE_KEY = 'kids_hanzi_stroke_cache_v18';
const MAX_LS_CACHED_CHARS = 240;
let strokeLifecycleRegistered = false;

function ensureStrokeCacheLifecycle() {
  if (strokeLifecycleRegistered) return;
  strokeLifecycleRegistered = true;
  registerSubsystem({
    id: 'hanzi_stroke_memory_cache',
    name: 'Bộ Đệm SVG Nét Viết Chữ Hán (RAM)',
    category: 'data',
    routeScope: ['chinese_writing', 'chinese_dict'],
    estMemoryMB: 4.0,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      MEMORY_CACHE.clear();
      INFLIGHT_CACHE.clear();
    }
  });
}

function setMemoryStrokeBounded(ch, data) {
  const maxMem = typeof window !== 'undefined' && window.innerWidth < 768 ? 60 : 180;
  if (MEMORY_CACHE.has(ch)) MEMORY_CACHE.delete(ch);
  MEMORY_CACHE.set(ch, data);
  if (MEMORY_CACHE.size > maxMem) {
    const oldestKey = MEMORY_CACHE.keys().next().value;
    if (oldestKey !== undefined) MEMORY_CACHE.delete(oldestKey);
  }
}

function readLocalStrokeCache() {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LS_CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') return parsed;
    }
  } catch {}
  return {};
}

function writeLocalStrokeCache(ch, data) {
  if (typeof window === 'undefined' || !ch || !data) return;
  try {
    const map = readLocalStrokeCache();
    map[ch] = data;
    const keys = Object.keys(map);
    if (keys.length > MAX_LS_CACHED_CHARS) {
      for (const k of keys.slice(0, keys.length - MAX_LS_CACHED_CHARS)) {
        delete map[k];
      }
    }
    window.localStorage.setItem(LS_CACHE_KEY, JSON.stringify(map));
  } catch {}
}

async function fetchJsonWithTimeout(url, timeoutMs = 3000, useDefaultCache = false) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      cache: useDefaultCache ? 'default' : 'force-cache'
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = (res.headers.get('content-type') || '').toLowerCase();
    if (ct.includes('text/html')) {
      throw new Error('Unexpected HTML response instead of stroke JSON');
    }
    const data = await res.json();
    if (!data || !Array.isArray(data.strokes) || data.strokes.length === 0) {
      throw new Error('Invalid stroke JSON');
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Safari 14 / Firefox 78 safe equivalent of Promise.any: resolves with the first fulfilled promise.
 */
function raceFirstFulfilled(promises) {
  return new Promise((resolve, reject) => {
    const total = promises.length;
    if (total === 0) {
      reject(new Error('No stroke sources provided'));
      return;
    }
    let rejectedCount = 0;
    let lastError = null;
    promises.forEach((p) => {
      Promise.resolve(p).then(resolve, (err) => {
        lastError = err;
        rejectedCount += 1;
        if (rejectedCount >= total) {
          reject(lastError || new Error('All stroke sources failed'));
        }
      });
    });
  });
}

export async function loadHanziStrokeData(char) {
  const cleanChar = Array.from(String(char || '').trim())[0] || '';
  if (!cleanChar) throw new Error('Empty character');

  ensureStrokeCacheLifecycle();
  markSubsystemActive('hanzi_stroke_memory_cache');

  if (MEMORY_CACHE.has(cleanChar)) {
    return MEMORY_CACHE.get(cleanChar);
  }

  const localMap = readLocalStrokeCache();
  if (localMap[cleanChar] && Array.isArray(localMap[cleanChar].strokes)) {
    setMemoryStrokeBounded(cleanChar, localMap[cleanChar]);
    return localMap[cleanChar];
  }

  if (INFLIGHT_CACHE.has(cleanChar)) {
    return INFLIGHT_CACHE.get(cleanChar);
  }

  const enc = encodeURIComponent(cleanChar);

  const promise = (async () => {
    try {
      // Tier 1: Race same-origin edge/express proxy with fast jsDelivr mirrors
      const data = await raceFirstFulfilled([
        fetchJsonWithTimeout(`/api/v1/hanzi-data/${enc}`, 1600, true),
        fetchJsonWithTimeout(`https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`, 2800),
        fetchJsonWithTimeout(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`, 2800)
      ]);
      setMemoryStrokeBounded(cleanChar, data);
      writeLocalStrokeCache(cleanChar, data);
      return data;
    } catch {
      // Tier 2: Race unpkg + GitHub raw mirror
      const fallbackData = await raceFirstFulfilled([
        fetchJsonWithTimeout(`https://unpkg.com/hanzi-writer-data@2.0.1/${enc}.json`, 4000),
        fetchJsonWithTimeout(`https://raw.githubusercontent.com/chanind/hanzi-writer-data/master/data/${enc}.json`, 4500)
      ]);
      setMemoryStrokeBounded(cleanChar, fallbackData);
      writeLocalStrokeCache(cleanChar, fallbackData);
      return fallbackData;
    }
  })().finally(() => {
    INFLIGHT_CACHE.delete(cleanChar);
  });

  INFLIGHT_CACHE.set(cleanChar, promise);
  return promise;
}

/**
 * Background pre-warmer for multi-character words so switching between characters has 0ms latency.
 */
export function preloadHanziChars(chars = []) {
  if (!Array.isArray(chars) || chars.length === 0) return;
  const unique = Array.from(new Set(chars)).slice(0, 8);
  unique.forEach((ch, idx) => {
    setTimeout(() => {
      loadHanziStrokeData(ch).catch(() => {});
    }, idx * 80);
  });
}

/**
 * Ensures the SVG mounted by HanziWriter scales cleanly via viewBox across all mobile & desktop viewports.
 */
export function ensureResponsiveHanziSvg(hostEl, boardSize) {
  if (!hostEl) return;
  const svg = hostEl.querySelector('svg');
  if (!svg) return;
  if (!svg.getAttribute('viewBox')) {
    svg.setAttribute('viewBox', `0 0 ${boardSize} ${boardSize}`);
  }
  svg.setAttribute('width', '100%');
  svg.setAttribute('height', '100%');
  svg.style.display = 'block';
  svg.style.width = '100%';
  svg.style.height = '100%';
}

/**
 * Maps SVG coordinates into the classical 3x3 Nine-Palace (九宫格) calligraphy zone label in Vietnamese.
 */
export function getNinePalaceZoneVi(x, y, boardSize) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !boardSize) return 'Trung tâm';
  const col = x < boardSize * 0.36 ? 0 : x > boardSize * 0.64 ? 2 : 1;
  const row = y < boardSize * 0.36 ? 0 : y > boardSize * 0.64 ? 2 : 1;
  const ZONES = [
    ['Trên-Trái', 'Trên-Giữa', 'Trên-Phải'],
    ['Giữa-Trái', 'Tâm Giữa', 'Giữa-Phải'],
    ['Dưới-Trái', 'Dưới-Giữa', 'Dưới-Phải']
  ];
  return ZONES[row][col];
}

function buildArrowHeadPoints(fromPt, toPt, size = 8) {
  if (!fromPt || !toPt) return '';
  const dx = toPt.x - fromPt.x;
  const dy = toPt.y - fromPt.y;
  const len = Math.hypot(dx, dy);
  if (len < 6) return '';
  const ux = dx / len;
  const uy = dy / len;
  const backX = toPt.x - ux * size;
  const backY = toPt.y - uy * size;
  const perpX = -uy * (size * 0.48);
  const perpY = ux * (size * 0.48);
  return `${toPt.x.toFixed(1)},${toPt.y.toFixed(1)} ${(backX + perpX).toFixed(1)},${(backY + perpY).toFixed(1)} ${(backX - perpX).toFixed(1)},${(backY - perpY).toFixed(1)}`;
}

/**
 * Builds step-by-step Vietnamese stroke metadata, Nine-Palace zones, directional arrows,
 * and SVG coordinate markers for EVERY stroke of a character.
 */
export function buildStrokeBreakdownList(charDataObj, boardSize, boardPadding, miniSize = 64, miniPadding = 6) {
  if (!charDataObj || !Array.isArray(charDataObj.strokes)) return [];
  const medians = Array.isArray(charDataObj.medians) ? charDataObj.medians : [];
  const boardTransform = HanziWriter.getScalingTransform(boardSize, boardSize, boardPadding);
  const miniTransform = HanziWriter.getScalingTransform(miniSize, miniSize, miniPadding);
  const radIndices = Array.isArray(charDataObj.radStrokes) ? charDataObj.radStrokes : [];
  return charDataObj.strokes.map((pathD, idx) => {
    const med = medians[idx] || [];
    const meta = classifyStrokeType(med);
    const startBoard = med.length > 0 ? mapMedianPointToSvg(med[0], boardSize, boardPadding) : null;
    const endBoard = med.length > 1 ? mapMedianPointToSvg(med[med.length - 1], boardSize, boardPadding) : null;
    const nextBoard = med.length > 2 ? mapMedianPointToSvg(med[1], boardSize, boardPadding) : endBoard;
    const startMini = med.length > 0 ? mapMedianPointToSvg(med[0], miniSize, miniPadding) : null;
    const endMini = med.length > 1 ? mapMedianPointToSvg(med[med.length - 1], miniSize, miniPadding) : null;
    const startZone = startBoard ? getNinePalaceZoneVi(startBoard.x, startBoard.y, boardSize) : '';
    const endZone = endBoard ? getNinePalaceZoneVi(endBoard.x, endBoard.y, boardSize) : '';
    const arrowPointsBoard = buildArrowHeadPoints(startBoard, endBoard, 9);
    const dirArrowStartBoard = buildArrowHeadPoints(startBoard, nextBoard, 7.5);
    return {
      index: idx,
      num: idx + 1,
      pathD,
      median: med,
      meta,
      isRadicalStroke: radIndices.includes(idx),
      startZone,
      endZone,
      startBoard,
      endBoard,
      nextBoard,
      startMini,
      endMini,
      arrowPointsBoard,
      dirArrowStartBoard,
      boardTransform: boardTransform.transform,
      miniTransform: miniTransform.transform
    };
  });
}

/**
 * Maps a raw HanziWriter median point [mx, my] (1024x1024, +Y up) into upright SVG coordinates.
 */
export function mapMedianPointToSvg(pt, size, padding) {
  const t = HanziWriter.getScalingTransform(size, size, padding);
  return {
    x: t.x + pt[0] * t.scale,
    y: size - t.y - pt[1] * t.scale
  };
}

function simplifyMedianPolyline(pts, epsilon = 36) {
  if (!Array.isArray(pts) || pts.length <= 2) return pts || [];
  let maxDist = 0;
  let splitIdx = 0;
  const first = pts[0];
  const last = pts[pts.length - 1];
  const lx = last[0] - first[0];
  const ly = last[1] - first[1];
  const segLen = Math.hypot(lx, ly);

  for (let i = 1; i < pts.length - 1; i += 1) {
    let d = 0;
    if (segLen < 1e-6) {
      d = Math.hypot(pts[i][0] - first[0], pts[i][1] - first[1]);
    } else {
      d = Math.abs(ly * pts[i][0] - lx * pts[i][1] + last[0] * first[1] - last[1] * first[0]) / segLen;
    }
    if (d > maxDist) {
      maxDist = d;
      splitIdx = i;
    }
  }
  if (maxDist > epsilon) {
    const left = simplifyMedianPolyline(pts.slice(0, splitIdx + 1), epsilon);
    const right = simplifyMedianPolyline(pts.slice(splitIdx), epsilon);
    return [...left.slice(0, -1), ...right];
  }
  return [first, last];
}

/**
 * Geometrically classifies a Hanzi stroke from its median polyline into Vietnamese calligraphy nomenclature (永字八法 & composite strokes).
 */
export function classifyStrokeType(median = []) {
  if (!Array.isArray(median) || median.length < 2) {
    return {
      symbol: '丶',
      nameVi: 'Nét Chấm',
      pinyin: 'Diǎn (点)',
      direction: 'Chấm gọn dứt khoát',
      penTipVi: 'Đặt nhẹ mũi bút, ấn xuống theo chiều nghiêng rồi nhấc gọn.',
      color: '#fbbf24'
    };
  }

  const start = median[0];
  const end = median[median.length - 1];
  const dx = end[0] - start[0];
  // Remember: in hanzi-writer-data, +Y is UP, so downward movement has dy < 0.
  const dyDown = start[1] - end[1]; // positive = moving DOWN on screen
  const dist = Math.hypot(dx, dyDown);

  let pathLen = 0;
  for (let i = 1; i < median.length; i++) {
    pathLen += Math.hypot(median[i][0] - median[i - 1][0], median[i][1] - median[i - 1][1]);
  }

  // Simplify micro-jitter near corners via Douglas-Peucker so compound turns (乛, 𠃋, ㇇, 亅) are ALWAYS detected!
  const simp = simplifyMedianPolyline(median, 36);
  let sharpTurns = 0;
  let hasHookAtEnd = false;
  let turnDirs = [];

  if (simp.length >= 3) {
    for (let i = 1; i < simp.length - 1; i++) {
      const v1x = simp[i][0] - simp[i - 1][0];
      const v1y = simp[i - 1][1] - simp[i][1];
      const v2x = simp[i + 1][0] - simp[i][0];
      const v2y = simp[i][1] - simp[i + 1][1];
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);
      if (m1 > 30 && m2 > 30) {
        const cosA = (v1x * v2x + v1y * v2y) / (m1 * m2);
        // Detect both sharp right-angle/acute turns (cosA < 0.45) AND Pie-Dian bends (v1 down-left -> v2 down-right)
        const isPieDianBend = v1x < -20 && v1y > 100 && v2x > 65 && v2y > 65 && cosA < 0.72;
        if (cosA < 0.45 || isPieDianBend) {
          sharpTurns += 1;
          turnDirs.push({ v1x, v1y, v2x, v2y, m1, m2, isPieDianBend });
          if (i === simp.length - 2 && m2 < m1 * 0.48 && !isPieDianBend) {
            hasHookAtEnd = true;
          }
        }
      }
    }
  }

  // Short dot variants (Chấm 点)
  if (pathLen < 180) {
    if (dx < -15 && dyDown > 25) {
      return {
        symbol: '丶',
        nameVi: 'Chấm Trái',
        pinyin: 'Zuǒ-Diǎn (左点)',
        direction: 'Ấn nhẹ từ trên phải chấm xuôi xuống trái',
        penTipVi: 'Đặt mũi bút nhẹ rồi nhấn dần về góc dưới-trái, thu bút gọn.',
        color: '#f472b6'
      };
    }
    return {
      symbol: '丶',
      nameVi: pathLen > 125 ? 'Chấm Dài' : 'Chấm',
      pinyin: pathLen > 125 ? 'Cháng-Diǎn (长点)' : 'Diǎn (点)',
      direction: dx >= 0 ? 'Nhấn nhẹ chéo xuống phải' : 'Nhấn nhẹ chéo xuống trái',
      penTipVi: 'Từ nhẹ sang đậm dần, đến cuối nét dừng bút thu về tâm nét.',
      color: '#f472b6'
    };
  }

  // Multi-turn composite strokes (3+ segments)
  if (sharpTurns >= 2) {
    const firstDx = simp[1][0] - simp[0][0];
    const firstDyDown = simp[0][1] - simp[1][1];
    if (sharpTurns === 2 && hasHookAtEnd && firstDx > Math.abs(firstDyDown)) {
      return {
        symbol: '𠃌',
        nameVi: 'Ngang Gấp Móc',
        pinyin: 'Héng-Zhé-Gōu (横折钩)',
        direction: 'Kéo ngang sang phải → gập xuống thẳng → bật móc lên trái',
        penTipVi: 'Nhấn nhẹ ở góc gập trên-phải trước khi kéo thẳng xuống và hất móc nhọn.',
        color: '#c084fc'
      };
    }
    return {
      symbol: '乙',
      nameVi: 'Gấp Móc Phức',
      pinyin: 'Zhé-Gōu (折钩)',
      direction: 'Kéo liền mạch chuyển hướng nhiều góc rồi thu/bật móc',
      penTipVi: 'Giữ nét liên tục không nhấc bút qua từng góc gập, giảm lực ở điểm móc cuối.',
      color: '#c084fc'
    };
  }

  // Single-turn compound strokes
  if (sharpTurns === 1) {
    const firstDx = simp[1][0] - simp[0][0];
    const firstDyDown = simp[0][1] - simp[1][1];
    const lastSeg = turnDirs[0] || { v2x: dx, v2y: dyDown };
    if (lastSeg.isPieDianBend) {
      return {
        symbol: '𠃋',
        nameVi: 'Phẩy Điểm',
        pinyin: 'Piě-Diǎn (撇点)',
        direction: 'Vuốt phẩy xuống dưới trái → gập nhẹ kéo chéo xuống phải',
        penTipVi: 'Kéo nét phẩy dứt khoát từ trên xuống trái rồi gập góc kéo dài chéo xuống phải (đặc trưng bộ Nữ 女).',
        color: '#f472b6'
      };
    }
    if (hasHookAtEnd && Math.abs(firstDyDown) > Math.abs(firstDx)) {
      return {
        symbol: '亅',
        nameVi: 'Sổ Móc',
        pinyin: 'Shù-Gōu (竖钩)',
        direction: 'Kéo thẳng từ trên xuống rồi bật móc gọn lên trái ở chân',
        penTipVi: 'Kéo sổ thật thẳng xuống đáy, khựng nhẹ 0.1 giây rồi bật móc dứt khoát 45°.',
        color: '#38bdf8'
      };
    }
    if (firstDx > Math.abs(firstDyDown)) {
      if (lastSeg.v2x < -20 && lastSeg.v2y > 30) {
        return {
          symbol: '㇇',
          nameVi: 'Ngang Phẩy',
          pinyin: 'Héng-Piě (横撇)',
          direction: 'Kéo ngang sang phải rồi gập vuốt cong xuống dưới trái',
          penTipVi: 'Đi ngang nhẹ hơi chếch lên, nhấn ở đầu góc phải rồi vuốt phẩy thuôn nhọn.',
          color: '#a78bfa'
        };
      }
      if (hasHookAtEnd) {
        return {
          symbol: '乛',
          nameVi: 'Ngang Móc',
          pinyin: 'Héng-Gōu (横钩)',
          direction: 'Kéo ngang sang phải rồi nhấn nhẹ bật móc chéo xuống trái',
          penTipVi: 'Giữ nét ngang thăng bằng, đến cuối hơi nhấn xuống rồi hất móc gọn về dưới-trái.',
          color: '#a78bfa'
        };
      }
      return {
        symbol: '乛',
        nameVi: 'Ngang Gấp',
        pinyin: 'Héng-Zhé (横折)',
        direction: 'Kéo ngang trái → phải, nhấn góc rồi kéo xuống dưới',
        penTipVi: 'Hơi dừng nhẹ tại góc gập trên-phải để tạo vai chữ vuông vức trước khi kéo xuống.',
        color: '#a78bfa'
      };
    }
    // Vertical/Slant start + turn right/up
    if (firstDyDown > Math.abs(firstDx) && lastSeg.v2x > 30 && lastSeg.v2y < -20) {
      return {
        symbol: '㇙',
        nameVi: 'Sổ Hất',
        pinyin: 'Shù-Tí (竖提)',
        direction: 'Kéo sổ từ trên xuống rồi hất xéo lên trên phải',
        penTipVi: 'Giữ thân sổ thẳng đến điểm gập dưới, nhấn nhẹ rồi hất nhanh lên 45°.',
        color: '#34d399'
      };
    }
    if (hasHookAtEnd || (lastSeg.v2x > 60 && Math.abs(lastSeg.v2y) < 35)) {
      return {
        symbol: '乚',
        nameVi: 'Sổ Cong Móc',
        pinyin: 'Shù-Wān-Gōu (竖弯钩)',
        direction: 'Kéo xuống rồi uốn cong tròn sang phải và móc thẳng lên',
        penTipVi: 'Bo góc đáy thật mềm mại như chữ U lệch phải trước khi móc thẳng đứng lên trên.',
        color: '#38bdf8'
      };
    }
    return {
      symbol: '∟',
      nameVi: 'Sổ Gấp',
      pinyin: 'Shù-Zhé (竖折)',
      direction: 'Kéo từ trên xuống rồi bẻ góc vuông sang phải',
      penTipVi: 'Kéo sổ thẳng đứng, dừng góc vuông rồi kéo ngang sang phải đều tay.',
      color: '#a78bfa'
    };
  }

  // Straight / Curved single-direction strokes
  const angleDeg = (Math.atan2(dyDown, dx) * 180) / Math.PI;

  // Up-right flick (Hất 提)
  if (angleDeg <= -12 && angleDeg >= -75 && dx > 55) {
    return {
      symbol: '㇀',
      nameVi: 'Hất',
      pinyin: 'Tí (提)',
      direction: 'Từ dưới trái hất dứt khoát lên trên phải',
      penTipVi: 'Ấn đậm ở điểm đầu bên trái, vút nhanh lên phải và nhấc bút nhọn đầu.',
      color: '#34d399'
    };
  }

  // Horizontal (Ngang 横)
  if (Math.abs(angleDeg) <= 22 && dx > 0) {
    const isShort = pathLen < 360;
    const isLong = pathLen >= 600;
    return {
      symbol: '一',
      nameVi: isLong ? 'Ngang Dài' : isShort ? 'Ngang Ngắn' : 'Ngang',
      pinyin: isLong ? 'Cháng-Héng (长横)' : isShort ? 'Duǎn-Héng (短横)' : 'Héng (横)',
      direction: 'Kéo từ trái sang phải, hơi chếch nhẹ lên 3–5°',
      penTipVi: 'Đặt bút nhẹ, kéo đều tay hơi hướng lên 3–5° cho chữ thanh thoát, cuối nét nhấn giữ nhẹ.',
      color: '#38bdf8'
    };
  }

  // Vertical (Sổ 竖)
  if (angleDeg >= 68 && angleDeg <= 112 && dyDown > 0) {
    const isLong = pathLen >= 520;
    return {
      symbol: '丨',
      nameVi: isLong ? 'Sổ Kim / Giọt Sương' : 'Sổ Thẳng',
      pinyin: isLong ? 'Xuánzhēn-Shù (悬针竖)' : 'Shù (竖)',
      direction: 'Kéo thẳng đứng từ trên xuống dưới',
      penTipVi: 'Giữ trục thẳng vuông góc mặt giấy từ đỉnh xuống đáy, không cong vẹo sang hai bên.',
      color: '#22d3ee'
    };
  }

  // Down-left sweep (Phẩy 撇)
  if (angleDeg > 112 && angleDeg <= 172) {
    const isShort = pathLen < 340;
    return {
      symbol: '丿',
      nameVi: isShort ? 'Phẩy Ngắn' : 'Phẩy Dài',
      pinyin: isShort ? 'Duǎn-Piě (短撇)' : 'Piě (撇)',
      direction: 'Từ trên phải vuốt cong nhẹ xuống dưới trái',
      penTipVi: 'Khởi bút vững ở phía trên, cong lượn tự nhiên sang trái rồi nhấc bút vuốt nhọn đuôi.',
      color: '#fbbf24'
    };
  }

  // Down-right press (Mác 捺)
  if (angleDeg > 22 && angleDeg < 68 && dist >= 160) {
    return {
      symbol: '㇏',
      nameVi: angleDeg < 34 ? 'Mác Nằm' : 'Mác',
      pinyin: angleDeg < 34 ? 'Píng-Nà (平捺)' : 'Nà (捺)',
      direction: 'Từ trên trái kéo xuống phải, nhấn chân rồi nhấc bút ngang',
      penTipVi: 'Đi nhẹ từ trên trái, tăng dần lực khi đi xuống phải, dừng nhấn tam giác rồi kéo nhọn ra phải.',
      color: '#fb7185'
    };
  }

  return {
    symbol: '丶',
    nameVi: 'Nét Cơ Bản',
    pinyin: 'Bǐhuà (笔画)',
    direction: 'Kéo đều tay theo mũi tên dẫn nét',
    penTipVi: 'Đi theo điểm tròn xanh đặt bút và hướng mũi tên chỉ dẫn.',
    color: '#fbbf24'
  };
}

function getMedianBoundingBox(mediansList = []) {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let count = 0;
  for (const med of mediansList) {
    if (!Array.isArray(med)) continue;
    for (const pt of med) {
      if (!Array.isArray(pt) || pt.length < 2) continue;
      const [x, y] = pt;
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      count += 1;
    }
  }
  if (count === 0) return null;
  return {
    minX,
    maxX,
    minY,
    maxY,
    w: Math.max(1, maxX - minX),
    h: Math.max(1, maxY - minY),
    cx: (minX + maxX) / 2,
    cy: (minY + maxY) / 2
  };
}

/**
 * Automatically analyzes SVG geometry, radical-vs-body architectural layout (Trái-Phải,
 * Trên-Dưới, Bao quanh, Độc thể), 8-stroke composition (永字八法), proportion & matching
 * Golden Stroke-Order Rules for ANY Chinese character.
 */
export function analyzeCharacterStructure(charDataObj, strokeBreakdownList = [], matchingRadical = null) {
  const strokes = Array.isArray(strokeBreakdownList) ? strokeBreakdownList : [];
  const totalStrokes = strokes.length;

  // 1. Count 8 basic stroke categories (永字八法)
  const catCounts = {
    heng: { symbol: '一', label: 'Ngang (横)', count: 0, color: '#38bdf8' },
    shu: { symbol: '丨', label: 'Sổ (竖)', count: 0, color: '#22d3ee' },
    pie: { symbol: '丿', label: 'Phẩy (撇)', count: 0, color: '#fbbf24' },
    na: { symbol: '㇏', label: 'Mác (捺)', count: 0, color: '#fb7185' },
    dian: { symbol: '丶', label: 'Chấm (点)', count: 0, color: '#f472b6' },
    ti: { symbol: '㇀', label: 'Hất (提)', count: 0, color: '#34d399' },
    zheGou: { symbol: '乛', label: 'Gấp / Móc (折钩)', count: 0, color: '#a78bfa' }
  };

  for (const st of strokes) {
    const sym = st?.meta?.symbol || '';
    const nm = (st?.meta?.nameVi || '').toLowerCase();
    if (sym === '一' || nm.includes('ngang')) {
      if (nm.includes('gấp') || nm.includes('phẩy') || nm.includes('móc')) catCounts.zheGou.count += 1;
      else catCounts.heng.count += 1;
    } else if (sym === '丨' || nm.includes('sổ')) {
      if (nm.includes('móc') || nm.includes('gấp') || nm.includes('hất') || nm.includes('cong')) catCounts.zheGou.count += 1;
      else catCounts.shu.count += 1;
    } else if (sym === '丿' || nm.includes('phẩy')) catCounts.pie.count += 1;
    else if (sym === '㇏' || nm.includes('mác')) catCounts.na.count += 1;
    else if (sym === '㇀' || nm.includes('hất')) catCounts.ti.count += 1;
    else if (sym === '丶' || nm.includes('chấm')) catCounts.dian.count += 1;
    else catCounts.zheGou.count += 1;
  }

  // 2. Determine Geometric Structure (左右 / 上下 / 包围 / 独体) from real medians + radStrokes
  const allMedians = Array.isArray(charDataObj?.medians) ? charDataObj.medians : [];
  const radIndices = Array.isArray(charDataObj?.radStrokes) ? charDataObj.radStrokes : [];
  const radSet = new Set(radIndices);
  const fullBox = getMedianBoundingBox(allMedians);
  const radMedians = allMedians.filter((_, i) => radSet.has(i));
  const bodyMedians = allMedians.filter((_, i) => !radSet.has(i));
  const radBox = getMedianBoundingBox(radMedians);
  const bodyBox = getMedianBoundingBox(bodyMedians);

  let layoutType = 'single'; // 'left_right' | 'top_bottom' | 'enclosure' | 'single'
  let layoutZh = '独体字';
  let layoutVi = 'Chữ Độc Thể (Nguyên khối)';
  let proportionDesc = 'Các nét tụ vào tâm chữ thập Ô Mễ, tỏa đều bốn phía.';
  let splitRatio = { a: 50, b: 50 };

  if (radBox && bodyBox) {
    const dx = Math.abs(radBox.cx - bodyBox.cx);
    const dy = Math.abs(radBox.cy - bodyBox.cy);
    // Check enclosure: radical spans both before & after body in X or surrounds top+left/outer
    const surroundsHoriz = radBox.minX <= bodyBox.minX - 40 && radBox.maxX >= bodyBox.maxX + 40;
    const surroundsVert = radBox.maxY >= bodyBox.maxY + 40 && radBox.minY <= bodyBox.minY - 40;
    const semiWrapTopLeft =
      radBox.minX <= bodyBox.minX - 30 &&
      radBox.maxY >= bodyBox.maxY + 30 &&
      (radBox.w > fullBox.w * 0.65 || radBox.h > fullBox.h * 0.72);

    if ((surroundsHoriz && surroundsVert) || semiWrapTopLeft) {
      layoutType = 'enclosure';
      layoutZh = surroundsHoriz && surroundsVert ? '全包围结构' : '半包围结构';
      layoutVi = surroundsHoriz && surroundsVert ? 'Bao Quanh Khép Kín' : 'Bán Bao Quanh (Góc ôm lõi)';
      const radPct = Math.max(25, Math.min(70, Math.round((radIndices.length / Math.max(1, totalStrokes)) * 100)));
      splitRatio = { a: radPct, b: 100 - radPct };
      proportionDesc = 'Viết khung bao ngoài trước (~75% nét), điền lõi giữa gọn gàng, rồi đóng đáy sau cùng.';
    } else if (dx >= dy * 0.85 && dx > 90) {
      layoutType = 'left_right';
      layoutZh = '左右结构';
      const radOnLeft = radBox.cx <= bodyBox.cx;
      layoutVi = radOnLeft ? 'Trái – Phải (Bộ thủ bên trái)' : 'Trái – Phải (Bộ thủ bên phải)';
      const leftW = radOnLeft ? radBox.w : bodyBox.w;
      const rightW = radOnLeft ? bodyBox.w : radBox.w;
      const leftPct = Math.max(25, Math.min(72, Math.round((leftW / Math.max(1, leftW + rightW)) * 100)));
      splitRatio = { a: leftPct, b: 100 - leftPct };
      proportionDesc = `Tỉ lệ Trái ${leftPct}% : Phải ${100 - leftPct}% • Viết xong trọn vẹn khối trái rồi mới sang khối phải.`;
    } else if (dy > 85) {
      // Remember +Y is UP in HanziWriter medians! Higher cy means TOP visually.
      layoutType = 'top_bottom';
      layoutZh = '上下结构';
      const radOnTop = radBox.cy >= bodyBox.cy;
      layoutVi = radOnTop ? 'Trên – Dưới (Bộ thủ ở trên)' : 'Trên – Dưới (Bộ thủ ở dưới)';
      const topH = radOnTop ? radBox.h : bodyBox.h;
      const botH = radOnTop ? bodyBox.h : radBox.h;
      const topPct = Math.max(25, Math.min(72, Math.round((topH / Math.max(1, topH + botH)) * 100)));
      splitRatio = { a: topPct, b: 100 - topPct };
      proportionDesc = `Tỉ lệ Trên ${topPct}% : Dưới ${100 - topPct}% • Giữ phần trên gọn chiều cao để chừa đất cho phần đáy đứng vững.`;
    }
  } else if (allMedians.length >= 4 && fullBox) {
    // Heuristic split without explicit radStrokes: check leftmost vs rightmost cluster gap
    const mids = allMedians.map((m) => (m?.[0]?.[0] ?? 500));
    const minM = Math.min(...mids);
    const maxM = Math.max(...mids);
    if (maxM - minM > 380 && totalStrokes >= 5) {
      layoutType = 'left_right';
      layoutZh = '合体结构';
      layoutVi = 'Kết Cấu Ghép Ngang / Cân Hai Bên';
      splitRatio = { a: 42, b: 58 };
      proportionDesc = 'Chữ ghép nhiều thành phần cân đối theo trục đứng Ô Mễ.';
    }
  }

  // 3. Auto-detect applicable Golden Stroke Order Rules
  const ruleMatches = [];
  if (catCounts.heng.count > 0 && catCounts.shu.count > 0) {
    ruleMatches.push({ id: 1, title: 'Ngang trước, Sổ sau (先横后竖)', reason: 'Giữ khung ngang cố định trước khi kéo trục sổ cắt qua.' });
  }
  if (catCounts.pie.count > 0 && catCounts.na.count > 0) {
    ruleMatches.push({ id: 2, title: 'Phẩy trước, Mác sau (先撇后捺)', reason: 'Mở cánh phẩy bên trái trước, sau đó mới kéo chân mác trụ bên phải.' });
  }
  if (layoutType === 'top_bottom') {
    ruleMatches.push({ id: 3, title: 'Trên trước, Dưới sau (从上到下)', reason: 'Hoàn thiện tầng trên rồi xếp tiếp tầng dưới nối theo trọng tâm dọc.' });
  }
  if (layoutType === 'left_right') {
    ruleMatches.push({ id: 4, title: 'Trái trước, Phải sau (从左到右)', reason: 'Viết xong hẳn khối bên trái rồi mới chuyển sang bộ phận bên phải.' });
  }
  if (layoutType === 'enclosure') {
    ruleMatches.push({
      id: layoutZh === '全包围结构' ? 6 : 5,
      title: layoutZh === '全包围结构' ? 'Vào trong trước, Đóng đáy sau (先里头后封口)' : 'Ngoài trước, Trong sau (先外后内)',
      reason: proportionDesc
    });
  }
  if (ruleMatches.length === 0 && totalStrokes >= 3) {
    ruleMatches.push({ id: 7, title: 'Giữa trước, Hai bên sau / Từ trên xuống', reason: 'Ưu tiên trục tâm cân đối rồi mở rộng đều sang hai cánh.' });
  }

  const widthPct = fullBox ? Math.min(96, Math.max(25, Math.round((fullBox.w / 950) * 100))) : 75;
  const heightPct = fullBox ? Math.min(96, Math.max(25, Math.round((fullBox.h / 950) * 100))) : 75;

  return {
    layoutType,
    layoutZh,
    layoutVi,
    proportionDesc,
    splitRatio,
    radicalStrokesCount: radIndices.length,
    bodyStrokesCount: Math.max(0, totalStrokes - radIndices.length),
    hasRadicalSplit: radIndices.length > 0 && totalStrokes > radIndices.length,
    radicalLabel: matchingRadical ? `${matchingRadical.rad} (${matchingRadical.hv})` : 'Bộ Thủ',
    strokeTypeList: Object.values(catCounts).filter((c) => c.count > 0),
    ruleMatches: ruleMatches.slice(0, 3),
    balanceMetrics: {
      widthPct,
      heightPct,
      postureTip:
        widthPct > heightPct + 14
          ? 'Chữ dáng bè ngang: căn đều mép trái–phải, giữ nét sổ ngắn gọn để chữ thanh lịch.'
          : heightPct > widthPct + 14
            ? 'Chữ dáng cao thon: giữ trục dọc chính giữa thật thẳng, không ép sát đỉnh đáy ô Mễ.'
            : 'Chữ dáng vuông cân đối: lấp ~75% tâm Ô Mễ để đạt tỉ lệ thư pháp vàng.'
    }
  };
}
