/**
 * qrCodeGenerator.js — 100% Pure Offline ISO/IEC 18004 QR Code Matrix Generator
 * Supports Byte-mode UTF-8 URLs & strings up to Version 10 (up to ~213 bytes at EC Level M),
 * producing a crisp boolean 2D matrix ready for React <svg> AND HTML5 <canvas> HD PNG exports.
 * Zero external CDN calls, zero runtime dependencies.
 */

// Galois Field GF(256) with primitive polynomial 0x11d (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i += 1) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i += 1) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
  let poly = [1];
  for (let i = 0; i < degree; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function rsComputeEcc(data, ecCount) {
  const gen = rsGeneratorPoly(ecCount);
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i += 1) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j += 1) rem[j] = rem[j + 1];
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j += 1) {
        rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
  }
  return rem;
}

// Version specs for EC Level M (15% error correction — optimal scan speed & compact density)
// Format: { ver, totalData, ecPerBlock, blocks: [[count, dataWords], ...], align: [...] }
const QR_SPECS_M = [
  { ver: 1, totalData: 16, ecPerBlock: 10, blocks: [[1, 16]], align: [] },
  { ver: 2, totalData: 28, ecPerBlock: 16, blocks: [[1, 28]], align: [6, 18] },
  { ver: 3, totalData: 44, ecPerBlock: 26, blocks: [[1, 44]], align: [6, 22] },
  { ver: 4, totalData: 64, ecPerBlock: 18, blocks: [[2, 32]], align: [6, 26] },
  { ver: 5, totalData: 86, ecPerBlock: 24, blocks: [[2, 43]], align: [6, 30] },
  { ver: 6, totalData: 108, ecPerBlock: 16, blocks: [[4, 27]], align: [6, 34] },
  { ver: 7, totalData: 124, ecPerBlock: 18, blocks: [[4, 31]], align: [6, 22, 38] },
  { ver: 8, totalData: 154, ecPerBlock: 22, blocks: [[2, 38], [2, 39]], align: [6, 24, 42] },
  { ver: 9, totalData: 182, ecPerBlock: 22, blocks: [[3, 36], [2, 37]], align: [6, 26, 46] },
  { ver: 10, totalData: 216, ecPerBlock: 26, blocks: [[4, 43], [1, 44]], align: [6, 28, 50] }
];

// Version information bit strings for versions 7..10 (18-bit Golay BCH)
const VERSION_INFO_BITS = {
  7: 0x07c94,
  8: 0x085bc,
  9: 0x09a99,
  10: 0x0a4d3
};

// Precomputed 15-bit BCH Format Info for EC Level M (00) + Mask 0..7, XORed with 0x5412
const FORMAT_INFO_M = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b,
  0x45f9, 0x40ce, 0x4f97, 0x4aa0
];

function encodeByteCodewords(utf8Bytes, spec) {
  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i -= 1) bits.push((val >>> i) & 1);
  };
  // Mode indicator: Byte (0100)
  pushBits(0b0100, 4);
  // Character count indicator: 8 bits for Ver 1..9, 16 bits for Ver 10+
  pushBits(utf8Bytes.length, spec.ver >= 10 ? 16 : 8);
  for (let i = 0; i < utf8Bytes.length; i += 1) pushBits(utf8Bytes[i], 8);

  const maxBits = spec.totalData * 8;
  // Terminator (up to 4 zero bits)
  const term = Math.min(4, maxBits - bits.length);
  for (let i = 0; i < term; i += 1) bits.push(0);
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0);

  const bytes = [];
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0;
    for (let j = 0; j < 8; j += 1) b = (b << 1) | bits[i + j];
    bytes.push(b);
  }
  const padBytes = [0xec, 0x11];
  let p = 0;
  while (bytes.length < spec.totalData) {
    bytes.push(padBytes[p & 1]);
    p += 1;
  }

  // Split into RS blocks & interleave
  const dataBlocks = [];
  const eccBlocks = [];
  let offset = 0;
  for (const [count, dLen] of spec.blocks) {
    for (let c = 0; c < count; c += 1) {
      const slice = bytes.slice(offset, offset + dLen);
      offset += dLen;
      dataBlocks.push(slice);
      eccBlocks.push(rsComputeEcc(slice, spec.ecPerBlock));
    }
  }

  const out = [];
  const maxDataLen = Math.max(...dataBlocks.map((b) => b.length));
  for (let i = 0; i < maxDataLen; i += 1) {
    for (const blk of dataBlocks) {
      if (i < blk.length) out.push(blk[i]);
    }
  }
  for (let i = 0; i < spec.ecPerBlock; i += 1) {
    for (const ecc of eccBlocks) out.push(ecc[i]);
  }
  return out;
}

function drawFinder(mat, isFunc, r0, c0, size) {
  for (let dr = -1; dr <= 7; dr += 1) {
    for (let dc = -1; dc <= 7; dc += 1) {
      const r = r0 + dr;
      const c = c0 + dc;
      if (r < 0 || r >= size || c < 0 || c >= size) continue;
      const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
      const dark =
        inside &&
        (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
      mat[r][c] = dark ? 1 : 0;
      isFunc[r][c] = true;
    }
  }
}

function drawAlignment(mat, isFunc, r0, c0) {
  for (let dr = -2; dr <= 2; dr += 1) {
    for (let dc = -2; dc <= 2; dc += 1) {
      const dark = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
      mat[r0 + dr][c0 + dc] = dark ? 1 : 0;
      isFunc[r0 + dr][c0 + dc] = true;
    }
  }
}

function drawFormatBits(mat, isFunc, maskIdx, size) {
  const bits = FORMAT_INFO_M[maskIdx];
  // Top-left around finder
  for (let i = 0; i <= 5; i += 1) {
    mat[8][i] = (bits >>> (14 - i)) & 1;
    isFunc[8][i] = true;
  }
  mat[8][7] = (bits >>> 8) & 1;
  isFunc[8][7] = true;
  mat[8][8] = (bits >>> 7) & 1;
  isFunc[8][8] = true;
  mat[7][8] = (bits >>> 6) & 1;
  isFunc[7][8] = true;
  for (let i = 0; i <= 5; i += 1) {
    mat[5 - i][8] = (bits >>> (5 - i)) & 1;
    isFunc[5 - i][8] = true;
  }

  // Bottom-left & top-right
  for (let i = 0; i <= 6; i += 1) {
    mat[size - 1 - i][8] = (bits >>> (14 - i)) & 1;
    isFunc[size - 1 - i][8] = true;
  }
  mat[size - 8][8] = 1; // Dark module
  isFunc[size - 8][8] = true;
  for (let i = 0; i <= 7; i += 1) {
    mat[8][size - 8 + i] = (bits >>> (7 - i)) & 1;
    isFunc[8][size - 8 + i] = true;
  }
}

function drawVersionBits(mat, isFunc, ver, size) {
  const vBits = VERSION_INFO_BITS[ver];
  if (!vBits) return;
  for (let i = 0; i < 18; i += 1) {
    const bit = (vBits >>> i) & 1;
    const r = Math.floor(i / 3);
    const c = size - 11 + (i % 3);
    mat[r][c] = bit;
    isFunc[r][c] = true;
    mat[c][r] = bit;
    isFunc[c][r] = true;
  }
}

function maskCondition(maskIdx, r, c) {
  switch (maskIdx) {
    case 0: return (r + c) % 2 === 0;
    case 1: return r % 2 === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0;
    case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
    case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
    default: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
  }
}

function computePenalty(mat, size) {
  let pen = 0;
  // Rule 1: runs of 5+ same color in rows/cols
  for (let r = 0; r < size; r += 1) {
    let runR = 1;
    let runC = 1;
    for (let i = 1; i < size; i += 1) {
      if (mat[r][i] === mat[r][i - 1]) {
        runR += 1;
        if (runR === 5) pen += 3;
        else if (runR > 5) pen += 1;
      } else runR = 1;
      if (mat[i][r] === mat[i - 1][r]) {
        runC += 1;
        if (runC === 5) pen += 3;
        else if (runC > 5) pen += 1;
      } else runC = 1;
    }
  }
  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const v = mat[r][c];
      if (v === mat[r][c + 1] && v === mat[r + 1][c] && v === mat[r + 1][c + 1]) pen += 3;
    }
  }
  return pen;
}

/**
 * Generates an ISO/IEC 18004 QR Code boolean matrix (`true` = dark module).
 * @param {string} text - URL or string to encode
 * @returns {{ size: number, version: number, modules: boolean[][] }}
 */
export function generateQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || 'https://kids-english-agent.leluongbaonguyen.workers.dev'));
  const spec =
    QR_SPECS_M.find((s) => bytes.length <= s.totalData - (s.ver >= 10 ? 3 : 2)) ||
    QR_SPECS_M[QR_SPECS_M.length - 1];
  const clampedBytes = bytes.slice(0, spec.totalData - (spec.ver >= 10 ? 3 : 2));
  const codewords = encodeByteCodewords(clampedBytes, spec);
  const size = 17 + spec.ver * 4;

  const baseMat = Array.from({ length: size }, () => new Uint8Array(size));
  const isFunc = Array.from({ length: size }, () => new Array(size).fill(false));

  // 1. Finder patterns + separators
  drawFinder(baseMat, isFunc, 0, 0, size);
  drawFinder(baseMat, isFunc, 0, size - 7, size);
  drawFinder(baseMat, isFunc, size - 7, 0, size);

  // 2. Alignment patterns
  const align = spec.align;
  for (let i = 0; i < align.length; i += 1) {
    for (let j = 0; j < align.length; j += 1) {
      const r = align[i];
      const c = align[j];
      const overlapsFinder =
        (r < 9 && c < 9) ||
        (r < 9 && c > size - 10) ||
        (r > size - 10 && c < 9);
      if (!overlapsFinder) drawAlignment(baseMat, isFunc, r, c);
    }
  }

  // 3. Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const bit = (i + 1) & 1;
    if (!isFunc[6][i]) {
      baseMat[6][i] = bit;
      isFunc[6][i] = true;
    }
    if (!isFunc[i][6]) {
      baseMat[i][6] = bit;
      isFunc[i][6] = true;
    }
  }

  // 4. Reserve format & version regions
  drawFormatBits(baseMat, isFunc, 0, size);
  if (spec.ver >= 7) drawVersionBits(baseMat, isFunc, spec.ver, size);

  // 5. Place data bits in classic right-to-left upward/downward zigzag
  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let upward = true;
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;
    for (let step = 0; step < size; step += 1) {
      const r = upward ? size - 1 - step : step;
      for (let dc = 0; dc <= 1; dc += 1) {
        const c = col - dc;
        if (!isFunc[r][c]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
          }
          baseMat[r][c] = bit;
          bitIdx += 1;
        }
      }
    }
    upward = !upward;
  }

  // 6. Pick lowest-penalty mask (0..7)
  let bestMat = null;
  let bestPenalty = Infinity;
  for (let m = 0; m < 8; m += 1) {
    const cand = baseMat.map((row) => Uint8Array.from(row));
    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (!isFunc[r][c] && maskCondition(m, r, c)) {
          cand[r][c] ^= 1;
        }
      }
    }
    drawFormatBits(cand, isFunc, m, size);
    const p = computePenalty(cand, size);
    if (p < bestPenalty) {
      bestPenalty = p;
      bestMat = cand;
    }
  }

  return {
    size,
    version: spec.ver,
    modules: bestMat.map((row) => Array.from(row, (v) => v === 1))
  };
}

/**
 * Generates an inline SVG string for embedding crisp scannable QR codes inside HTML / Word exports.
 */
export function buildQrSvgDataUri(text, { dark = '#0f172a', light = '#ffffff', quiet = 2 } = {}) {
  const { size, modules } = generateQrMatrix(text);
  const full = size + quiet * 2;
  const rects = [];
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) {
        rects.push(`<rect x="${c + quiet}" y="${r + quiet}" width="1" height="1" rx="0.16" fill="${dark}"/>`);
      }
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${full} ${full}" shape-rendering="crispEdges"><rect width="${full}" height="${full}" rx="1.6" fill="${light}"/>${rects.join('')}</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
