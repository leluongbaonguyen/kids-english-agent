/**
 * hanziStrokeLoader.js — Ultra-Reliable Multi-Source Hanzi Stroke Data Loader & Geometric Stroke Analyzer (V18.0)
 *
 * Guarantees Hanzi stroke order data loads reliably on EVERY device & network:
 * 1. Instant In-Memory LRU Cache (0ms)
 * 2. LocalStorage Persistent Cache (survives reloads & offline study!)
 * 3. Same-Origin Cloudflare Edge Cache Proxy (/api/v1/hanzi-data/:char)
 * 4. Multi-CDN Direct Fallback (fastly.jsdelivr.net -> cdn.jsdelivr.net -> unpkg.com)
 *
 * Also computes exact Vietnamese stroke classifications (永字八法) & SVG sub-pixel guidance markers
 * directly from `charData.medians` using HanziWriter's native `getScalingTransform`.
 */

import HanziWriter from 'hanzi-writer';

const MEMORY_CACHE = new Map();
const INFLIGHT_CACHE = new Map();
const LS_CACHE_KEY = 'kids_hanzi_stroke_cache_v18';
const MAX_LS_CACHED_CHARS = 90;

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

  if (MEMORY_CACHE.has(cleanChar)) {
    return MEMORY_CACHE.get(cleanChar);
  }

  const localMap = readLocalStrokeCache();
  if (localMap[cleanChar] && Array.isArray(localMap[cleanChar].strokes)) {
    MEMORY_CACHE.set(cleanChar, localMap[cleanChar]);
    return localMap[cleanChar];
  }

  if (INFLIGHT_CACHE.has(cleanChar)) {
    return INFLIGHT_CACHE.get(cleanChar);
  }

  const enc = encodeURIComponent(cleanChar);

  const promise = (async () => {
    try {
      // Tier 1: Race same-origin edge/express proxy with fast jsDelivr mirrors so local dev never stalls 5s
      const data = await raceFirstFulfilled([
        fetchJsonWithTimeout(`/api/v1/hanzi-data/${enc}`, 1600, true),
        fetchJsonWithTimeout(`https://fastly.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`, 2800),
        fetchJsonWithTimeout(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0/${enc}.json`, 2800)
      ]);
      MEMORY_CACHE.set(cleanChar, data);
      writeLocalStrokeCache(cleanChar, data);
      return data;
    } catch {
      // Tier 2: Race unpkg + GitHub raw mirror
      const fallbackData = await raceFirstFulfilled([
        fetchJsonWithTimeout(`https://unpkg.com/hanzi-writer-data@2.0.1/${enc}.json`, 4000),
        fetchJsonWithTimeout(`https://raw.githubusercontent.com/chanind/hanzi-writer-data/master/data/${enc}.json`, 4500)
      ]);
      MEMORY_CACHE.set(cleanChar, fallbackData);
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
 * Builds step-by-step Vietnamese stroke metadata and SVG coordinate markers for every stroke of a character.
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
    const startMini = med.length > 0 ? mapMedianPointToSvg(med[0], miniSize, miniPadding) : null;
    return {
      index: idx,
      num: idx + 1,
      pathD,
      median: med,
      meta,
      isRadicalStroke: radIndices.includes(idx),
      startBoard,
      endBoard,
      startMini,
      boardTransform: boardTransform.transform,
      miniTransform: miniTransform.transform
    };
  });
}

/**
 * Drop-in HanziWriter `charDataLoader` option.
 */
export function hanziWriterCharDataLoader(char, onComplete, onError) {
  loadHanziStrokeData(char)
    .then((data) => onComplete(data))
    .catch((err) => {
      if (typeof onError === 'function') onError(err);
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

/**
 * Geometrically classifies a Hanzi stroke from its median polyline into Vietnamese calligraphy nomenclature (永字八法).
 */
export function classifyStrokeType(median = []) {
  if (!Array.isArray(median) || median.length < 2) {
    return {
      symbol: '丶',
      nameVi: 'Nét Chấm',
      pinyin: 'Diǎn (点)',
      direction: 'Chấm gọn dứt khoát',
      color: '#fbbf24'
    };
  }

  const start = median[0];
  const end = median[median.length - 1];
  const dx = end[0] - start[0];
  // Remember: in hanzi-writer-data, +Y is UP, so downward movement has dy < 0.
  const dyDown = start[1] - end[1]; // positive = moving DOWN on screen
  const dist = Math.hypot(dx, dyDown);

  // Measure path length & detect major corner bends (turning points)
  let pathLen = 0;
  let sharpTurns = 0;
  let hasHookAtEnd = false;

  for (let i = 1; i < median.length; i++) {
    pathLen += Math.hypot(median[i][0] - median[i - 1][0], median[i][1] - median[i - 1][1]);
  }

  if (median.length >= 3) {
    for (let i = 1; i < median.length - 1; i++) {
      const v1x = median[i][0] - median[i - 1][0];
      const v1y = median[i - 1][1] - median[i][1];
      const v2x = median[i + 1][0] - median[i][0];
      const v2y = median[i][1] - median[i + 1][1];
      const m1 = Math.hypot(v1x, v1y);
      const m2 = Math.hypot(v2x, v2y);
      if (m1 > 35 && m2 > 35) {
        const cosA = (v1x * v2x + v1y * v2y) / (m1 * m2);
        if (cosA < 0.35) {
          sharpTurns += 1;
          if (i === median.length - 2 && m2 < m1 * 0.48) {
            hasHookAtEnd = true;
          }
        }
      }
    }
  }

  // Very short stroke -> Dot (Chấm)
  if (pathLen < 175) {
    return {
      symbol: '丶',
      nameVi: 'Chấm',
      pinyin: 'Diǎn (点)',
      direction: dx >= 0 ? 'Nhấn nhẹ chéo xuống phải' : 'Nhấn nhẹ chéo xuống trái',
      color: '#f472b6'
    };
  }

  // Complex / Bent strokes (Gấp · Móc)
  if (sharpTurns >= 2) {
    return {
      symbol: '乙',
      nameVi: 'Gấp Móc Phức',
      pinyin: 'Zhé-Gōu (折钩)',
      direction: 'Kéo liền mạch chuyển hướng nhiều góc rồi thu bút',
      color: '#c084fc'
    };
  }

  if (sharpTurns === 1) {
    const firstDx = median[1][0] - median[0][0];
    const firstDyDown = median[0][1] - median[1][1];
    if (hasHookAtEnd && Math.abs(firstDyDown) > Math.abs(firstDx)) {
      return {
        symbol: '亅',
        nameVi: 'Sổ Móc',
        pinyin: 'Shù-Gōu (竖钩)',
        direction: 'Kéo thẳng từ trên xuống rồi bật móc gọn ở chân',
        color: '#38bdf8'
      };
    }
    if (firstDx > Math.abs(firstDyDown)) {
      return {
        symbol: '乛',
        nameVi: 'Ngang Gấp',
        pinyin: 'Héng-Zhé (横折)',
        direction: 'Kéo ngang trái → phải, nhấn góc rồi kéo xuống',
        color: '#a78bfa'
      };
    }
    return {
      symbol: '∟',
      nameVi: 'Sổ Gấp / Cong Móc',
      pinyin: 'Shù-Zhé (竖折)',
      direction: 'Kéo từ trên xuống rồi bẻ góc sang phải',
      color: '#a78bfa'
    };
  }

  // Straight / Curved single-direction strokes
  const angleDeg = (Math.atan2(dyDown, dx) * 180) / Math.PI; // 0 = right, 90 = down, 180 = left, -90 = up

  // Up-right flick (Hất 提)
  if (angleDeg <= -12 && angleDeg >= -75 && dx > 60) {
    return {
      symbol: '㇀',
      nameVi: 'Hất',
      pinyin: 'Tí (提)',
      direction: 'Từ dưới trái hất dứt khoát lên trên phải',
      color: '#34d399'
    };
  }

  // Horizontal (Ngang 横)
  if (Math.abs(angleDeg) <= 22 && dx > 0) {
    return {
      symbol: '一',
      nameVi: 'Ngang',
      pinyin: 'Héng (横)',
      direction: 'Kéo từ trái sang phải, hơi chếch nhẹ lên',
      color: '#38bdf8'
    };
  }

  // Vertical (Sổ 竖)
  if (angleDeg >= 68 && angleDeg <= 112 && dyDown > 0) {
    return {
      symbol: '丨',
      nameVi: 'Sổ',
      pinyin: 'Shù (竖)',
      direction: 'Kéo thẳng đứng từ trên xuống dưới',
      color: '#22d3ee'
    };
  }

  // Down-left sweep (Phẩy 撇)
  if (angleDeg > 112 && angleDeg <= 172) {
    return {
      symbol: '丿',
      nameVi: 'Phẩy',
      pinyin: 'Piě (撇)',
      direction: 'Từ trên phải vuốt cong nhẹ xuống dưới trái',
      color: '#fbbf24'
    };
  }

  // Down-right press (Mác 捺)
  if (angleDeg > 22 && angleDeg < 68 && dist >= 160) {
    return {
      symbol: '㇏',
      nameVi: 'Mác',
      pinyin: 'Nà (捺)',
      direction: 'Từ trên trái kéo xuống phải, nhấn chân rồi nhấc bút',
      color: '#fb7185'
    };
  }

  return {
    symbol: '丶',
    nameVi: 'Nét Cơ Bản',
    pinyin: 'Bǐhuà (笔画)',
    direction: 'Kéo đều tay theo mũi tên dẫn nét',
    color: '#fbbf24'
  };
}
