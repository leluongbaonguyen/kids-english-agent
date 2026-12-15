import { useState, useEffect, useRef, useMemo } from 'react';
import {
  RotateCw,
  Pause,
  Play,
  ScanLine,
  Sparkles,
  CheckCircle2,
  Eye,
  Layers,
  Plus,
  MoveHorizontal
} from 'lucide-react';

/**
 * BodyFatMapSvg.jsx — Real-Time 3D Interactive Hologram Anatomy Body-Fat Scanner
 * Zero external 3D dependencies (~6 KB gzip), pure 60fps perspective-projected 3D mesh:
 * - Sculpted anatomical male & female bodies (continuous lathe torso, contoured limbs, glutes, chest, shoulders)
 * - Live body morphing from actual BMI, gender, and target weight (Current vs Target Before/After toggle)
 * - Smooth 360° drag/touch orbit rotation + auto-spin + quick preset angles (Front / 3/4 / Side / Back)
 * - 3 visual rendering modes: 3D Heatmap Shading | Hologram Wireframe | X-Ray Skeleton + Fat
 * - Animated 3D laser scanning beam with real-time polygon glow & floating energy particles
 * - Phong + Specular + Fresnel rim lighting + rotating holographic pedestal turntable
 * - Click/tap directly on any 3D body zone to inspect % fat, kg fat, ideal range, exercises & tips
 */

function hexToRgb(hex) {
  const clean = String(hex || '#34d399').replace('#', '');
  const num = parseInt(clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Build sculpted 3D anatomical quad mesh parameterized by gender & body fatness morph factor.
 * Coordinate system: Y up (feet ~ 0.0, head top ~ 1.82), centered at Y = 0.92.
 */
function buildHumanBodyMesh(isMale, bmi = 22) {
  // Morph factor: -0.45 (very slim) .. 0 (ideal ~21) .. +0.9 (high BMI ~33)
  const fat = clamp((Number(bmi) - 21) / 13, -0.42, 0.92);
  const quadList = [];

  // Helper: loft a tube of elliptical cross-sections
  function addLoft(rings, segs, zoneFn, capBottom = false, capTop = false) {
    const ringVerts = [];
    for (let r = 0; r < rings.length; r += 1) {
      const { cx, y, cz, rx, rzFront, rzBack, tiltZ = 0 } = rings[r];
      const verts = [];
      for (let s = 0; s < segs; s += 1) {
        const theta = (s / segs) * Math.PI * 2;
        const ct = Math.cos(theta);
        const st = Math.sin(theta);
        const rz = st >= 0 ? rzFront : rzBack;
        // Subtle anatomical shaping (flatten chest/back slightly, round sides)
        const lx = ct * rx;
        const lz = st * rz;
        const ly = y + lz * tiltZ;
        verts.push({ x: cx + lx, y: ly, z: cz + lz });
      }
      ringVerts.push(verts);
    }

    for (let r = 0; r < rings.length - 1; r += 1) {
      const aRing = ringVerts[r];
      const bRing = ringVerts[r + 1];
      const yMid = (rings[r].y + rings[r + 1].y) * 0.5;
      const zone = zoneFn(yMid, r);
      for (let s = 0; s < segs; s += 1) {
        const sn = (s + 1) % segs;
        quadList.push({
          v0: aRing[s],
          v1: aRing[sn],
          v2: bRing[sn],
          v3: bRing[s],
          zone
        });
      }
    }

    if (capBottom && rings.length > 0) {
      const first = rings[0];
      const center = { x: first.cx, y: first.y, z: first.cz };
      const rv = ringVerts[0];
      const zone = zoneFn(first.y, 0);
      for (let s = 0; s < segs; s += 1) {
        const sn = (s + 1) % segs;
        quadList.push({ v0: center, v1: rv[sn], v2: rv[s], v3: rv[s], zone, isCap: true });
      }
    }
    if (capTop && rings.length > 0) {
      const last = rings[rings.length - 1];
      const center = { x: last.cx, y: last.y, z: last.cz };
      const rv = ringVerts[rings.length - 1];
      const zone = zoneFn(last.y, rings.length - 1);
      for (let s = 0; s < segs; s += 1) {
        const sn = (s + 1) % segs;
        quadList.push({ v0: center, v1: rv[s], v2: rv[sn], v3: rv[sn], zone, isCap: true });
      }
    }
  }

  // 1. CONTINUOUS SCULPTED HEAD + NECK + TORSO + HIPS (42 rings × 28 segments)
  const torsoRings = [];
  const torsoSteps = 44;
  for (let i = 0; i <= torsoSteps; i += 1) {
    const t = i / torsoSteps;
    const y = lerp(0.84, 1.82, t);
    let rx = 0.14;
    let rzF = 0.11;
    let rzB = 0.11;
    let cz = 0;

    if (y >= 1.56) {
      // Sculpted head (egg-shaped cranium + softer jaw)
      const ht = (y - 1.56) / 0.26; // 0 = chin, 1 = crown
      const profile = Math.sin(clamp(ht, 0.01, 0.99) * Math.PI);
      const jawTaper = lerp(0.76, 1.04, smoothstep(0.0, 0.55, ht));
      rx = (isMale ? 0.098 : 0.091) * profile * jawTaper * (1 + fat * 0.08);
      rzF = (isMale ? 0.112 : 0.103) * profile * lerp(0.82, 1.04, smoothstep(0, 0.45, ht)) * (1 + fat * 0.09);
      rzB = (isMale ? 0.115 : 0.106) * profile * lerp(0.68, 1.06, smoothstep(0, 0.55, ht));
      cz = lerp(0.012, -0.005, ht);
    } else if (y >= 1.46) {
      // Graceful neck with trapezius slope
      const nt = (y - 1.46) / 0.10;
      rx = lerp(isMale ? 0.088 : 0.074, isMale ? 0.062 : 0.052, smoothstep(0, 0.6, nt)) * (1 + fat * 0.14);
      rzF = lerp(0.068, 0.056, nt) * (1 + fat * 0.16);
      rzB = lerp(0.072, 0.058, nt) * (1 + fat * 0.12);
    } else {
      // Torso (0.84 crotch/hip base -> 1.46 shoulder/collar)
      const shoulder = smoothstep(1.30, 1.44, y) * (1 - smoothstep(1.44, 1.47, y) * 0.62);
      const chest = Math.exp(-Math.pow((y - 1.29) / 0.075, 2));
      const waistPinch = Math.exp(-Math.pow((y - 1.11) / 0.085, 2));
      const belly = Math.exp(-Math.pow((y - 1.05) / 0.10, 2));
      const hipFlare = Math.exp(-Math.pow((y - 0.92) / 0.085, 2));
      const glute = Math.exp(-Math.pow((y - 0.90) / 0.072, 2));
      const baseTaper = smoothstep(0.83, 0.89, y);

      if (isMale) {
        rx = (0.165 + shoulder * 0.078 + chest * 0.036 - waistPinch * 0.028 + hipFlare * 0.022) * (1 + fat * (0.18 + belly * 0.28 + waistPinch * 0.25));
        rzF = (0.108 + chest * 0.036 - waistPinch * 0.012 + belly * 0.014) * (1 + fat * (0.22 + belly * 0.58));
        rzB = (0.105 + chest * 0.026 - waistPinch * 0.014 + glute * 0.038) * (1 + fat * (0.18 + glute * 0.22));
      } else {
        rx = (0.145 + shoulder * 0.048 + chest * 0.024 - waistPinch * 0.042 + hipFlare * 0.058) * (1 + fat * (0.16 + hipFlare * 0.30 + waistPinch * 0.24));
        rzF = (0.095 + chest * 0.048 - waistPinch * 0.018 + belly * 0.016) * (1 + fat * (0.18 + belly * 0.45 + chest * 0.18));
        rzB = (0.095 + chest * 0.018 - waistPinch * 0.022 + glute * 0.062) * (1 + fat * (0.20 + glute * 0.36));
      }

      // Natural S-curve spine posture
      cz = -waistPinch * 0.012 + chest * 0.008 - glute * 0.012;
      rx *= lerp(0.58, 1.0, baseTaper);
      rzF *= lerp(0.62, 1.0, baseTaper);
      rzB *= lerp(0.68, 1.0, baseTaper);
    }

    torsoRings.push({
      cx: 0,
      y,
      cz,
      rx: Math.max(0.008, rx),
      rzFront: Math.max(0.008, rzF),
      rzBack: Math.max(0.008, rzB)
    });
  }
  addLoft(
    torsoRings,
    26,
    (y) => {
      if (y >= 1.46) return 'neck';
      if (y >= 1.21) return 'chest';
      if (y >= 1.01) return 'waist';
      return 'hip';
    },
    true,
    true
  );

  // 2. SCULPTED ARMS (Left & Right — shoulder deltoid -> bicep -> elbow -> forearm -> wrist -> hand)
  for (const side of [-1, 1]) {
    const armRings = [];
    const steps = 20;
    const shoulderX = side * ((isMale ? 0.225 : 0.182) * (1 + fat * 0.12));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0 = shoulder, 1 = fingertips
      const y = lerp(1.41, 0.78, t);
      const outCurve = Math.sin(t * Math.PI) * 0.025 + t * (0.075 + Math.max(0, fat) * 0.055);
      const cx = shoulderX + side * outCurve;
      const cz = Math.sin(t * Math.PI * 0.85) * -0.014 + smoothstep(0.6, 1.0, t) * 0.028;

      const deltoid = Math.exp(-Math.pow(t / 0.14, 2));
      const bicep = Math.exp(-Math.pow((t - 0.28) / 0.14, 2));
      const forearm = Math.exp(-Math.pow((t - 0.62) / 0.15, 2));
      const wristPinch = Math.exp(-Math.pow((t - 0.83) / 0.06, 2));
      const hand = smoothstep(0.84, 0.92, t) * (1 - smoothstep(0.93, 1.0, t) * 0.65);

      const baseR = isMale ? 0.044 : 0.036;
      const rX = (baseR + deltoid * 0.026 + bicep * 0.012 + forearm * 0.006 - wristPinch * 0.012) * (1 - t * 0.30) * (1 + fat * (0.28 + bicep * 0.22)) * (hand > 0 ? lerp(1, 0.78, hand) : 1);
      const rZ = rX * (hand > 0.2 ? 0.72 : 1.06);
      const cap = t === 0 ? 0.45 : t === 1 ? 0.32 : 1;

      armRings.push({ cx, y, cz, rx: rX * cap, rzFront: rZ * cap, rzBack: rZ * cap });
    }
    addLoft(armRings, 14, () => 'arms', true, true);
  }

  // 3. SCULPTED LEGS (Left & Right — thigh -> knee -> calf -> ankle -> foot)
  for (const side of [-1, 1]) {
    const legRings = [];
    const steps = 24;
    const hipX = side * ((isMale ? 0.098 : 0.104) * (1 + fat * 0.10));
    for (let i = 0; i <= steps; i += 1) {
      const t = i / steps; // 0 = hip top, 1 = sole
      const y = lerp(0.90, 0.02, t);
      const cx = lerp(hipX, side * 0.088, t);
      const thigh = Math.exp(-Math.pow((t - 0.18) / 0.18, 2));
      const knee = Math.exp(-Math.pow((t - 0.50) / 0.065, 2));
      const calf = Math.exp(-Math.pow((t - 0.68) / 0.11, 2));
      const ankle = Math.exp(-Math.pow((t - 0.90) / 0.055, 2));
      const foot = smoothstep(0.92, 0.99, t);

      const baseR = isMale ? 0.068 : 0.064;
      const rx = (baseR + thigh * (isMale ? 0.026 : 0.036) - knee * 0.012 + calf * 0.008 - ankle * 0.024) * lerp(1.06, 0.62, t) * (1 + fat * (0.24 + thigh * 0.35));
      const rzF = rx * (1.06 + knee * 0.12 + foot * 1.45);
      const rzB = rx * (1.08 + calf * 0.28 + foot * 0.35);
      const cz = -calf * 0.014 + foot * 0.048;
      const cap = t === 0 ? 0.72 : t === 1 ? 0.85 : 1;

      legRings.push({ cx, y, cz, rx: rx * cap, rzFront: rzF * cap, rzBack: rzB * cap });
    }
    addLoft(legRings, 16, () => 'thighs', true, true);
  }

  return quadList;
}

export default function BodyFatMapSvg({
  gender = 'female',
  bmi = 22,
  targetBmi = 20,
  regionalData,
  bodyFatMethod = 'Deurenberg',
  onQuickLogExercise
}) {
  const isMale = gender === 'male';
  const [selectedId, setSelectedId] = useState('waist');
  const [renderMode, setRenderMode] = useState('heatmap'); // 'heatmap' | 'wireframe' | 'xray'
  const [autoSpin, setAutoSpin] = useState(true);
  const [scanEnabled, setScanEnabled] = useState(true);
  const [previewTarget, setPreviewTarget] = useState(false); // Before / After 3D morph!

  const canvasRef = useRef(null);
  const rotYRef = useRef(0.32); // Slight 3/4 heroic start angle
  const rotXRef = useRef(0.06);
  const isDraggingRef = useRef(false);
  const dragStartRef = useRef({ x: 0, y: 0, rotY: 0, rotX: 0, moved: false });
  const hitQuadsRef = useRef([]); // Front-most rendered quads for click-to-inspect
  const autoSpinRef = useRef(autoSpin);
  const scanEnabledRef = useRef(scanEnabled);
  const renderModeRef = useRef(renderMode);
  const selectedIdRef = useRef(selectedId);
  const previewTargetRef = useRef(previewTarget);

  useEffect(() => { autoSpinRef.current = autoSpin; }, [autoSpin]);
  useEffect(() => { scanEnabledRef.current = scanEnabled; }, [scanEnabled]);
  useEffect(() => { renderModeRef.current = renderMode; }, [renderMode]);
  useEffect(() => { selectedIdRef.current = selectedId; }, [selectedId]);
  useEffect(() => { previewTargetRef.current = previewTarget; }, [previewTarget]);

  const zones = regionalData?.zones || [];
  const byId = useMemo(() => Object.fromEntries(zones.map((z) => [z.id, z])), [zones]);
  const byIdRef = useRef(byId);
  useEffect(() => { byIdRef.current = byId; }, [byId]);

  const active = byId[selectedId] || regionalData?.topFocusZone || zones[0];
  const topFocus = regionalData?.topFocusZone;

  const displayBmi = previewTarget ? (Number(targetBmi) || 20) : (Number(bmi) || 22);
  const mesh = useMemo(() => buildHumanBodyMesh(isMale, displayBmi), [isMale, displayBmi]);
  const meshRef = useRef(mesh);
  useEffect(() => { meshRef.current = mesh; }, [mesh]);

  // Ambient floating holographic particles
  const particlesRef = useRef(
    Array.from({ length: 22 }, (_, i) => ({
      angle: (i / 22) * Math.PI * 2,
      radius: 0.28 + (i % 5) * 0.08,
      y: Math.random() * 1.85,
      speed: 0.14 + (i % 4) * 0.07,
      size: 1.2 + (i % 3) * 0.8
    }))
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let lastTs = performance.now();
    let elapsed = 0;

    const project = (x, y, z, w, h, cosY, sinY, cosX, sinX) => {
      const cy = y - 0.93;
      const rx1 = x * cosY - z * sinY;
      const rz1 = x * sinY + z * cosY;
      const ry2 = cy * cosX - rz1 * sinX;
      const rz2 = cy * sinX + rz1 * cosX;
      const camDist = 3.45;
      const fov = Math.min(w, h) * 1.48;
      const scale = fov / (camDist - rz2);
      return {
        sx: w * 0.5 + rx1 * scale,
        sy: h * 0.51 - ry2 * scale,
        z: rz2,
        scale,
        wx: rx1,
        wy: ry2,
        wz: rz2
      };
    };

    const drawFrame = (now) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;

      if (autoSpinRef.current && !isDraggingRef.current) {
        rotYRef.current += dt * 0.52;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(240, rect.width);
      const h = Math.max(320, rect.height);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const cosY = Math.cos(rotYRef.current);
      const sinY = Math.sin(rotYRef.current);
      const cosX = Math.cos(rotXRef.current);
      const sinX = Math.sin(rotXRef.current);
      const breath = Math.sin(elapsed * 2.1) * 0.008;

      // 1. Background soft aurora glow
      const selZone = byIdRef.current[selectedIdRef.current];
      const glowRgb = hexToRgb(selZone?.color || '#38bdf8');
      const bgGrad = ctx.createRadialGradient(w * 0.5, h * 0.46, 12, w * 0.5, h * 0.48, w * 0.58);
      bgGrad.addColorStop(0, `rgba(${glowRgb.r}, ${glowRgb.g}, ${glowRgb.b}, 0.18)`);
      bgGrad.addColorStop(0.55, 'rgba(244, 114, 182, 0.06)');
      bgGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // 2. Rotating 3D Holographic Pedestal Rings at feet (y = 0.0)
      const drawRing3D = (radius, yPos, color, dash = [], lineW = 1.4, phase = 0) => {
        ctx.save();
        ctx.beginPath();
        ctx.setLineDash(dash);
        const segs = 48;
        for (let i = 0; i <= segs; i += 1) {
          const a = (i / segs) * Math.PI * 2 + phase;
          const p = project(Math.cos(a) * radius, yPos, Math.sin(a) * radius, w, h, cosY, sinY, cosX, sinX);
          if (i === 0) ctx.moveTo(p.sx, p.sy);
          else ctx.lineTo(p.sx, p.sy);
        }
        ctx.strokeStyle = color;
        ctx.lineWidth = lineW;
        ctx.stroke();
        ctx.restore();
      };

      const baseCenter = project(0, 0.0, 0, w, h, cosY, sinY, cosX, sinX);
      const discGrad = ctx.createRadialGradient(baseCenter.sx, baseCenter.sy, 4, baseCenter.sx, baseCenter.sy, 86);
      discGrad.addColorStop(0, 'rgba(56, 189, 248, 0.34)');
      discGrad.addColorStop(0.6, 'rgba(244, 114, 182, 0.12)');
      discGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.ellipse(baseCenter.sx, baseCenter.sy, 88, 22, 0, 0, Math.PI * 2);
      ctx.fill();

      drawRing3D(0.56, 0.0, 'rgba(56, 189, 248, 0.55)', [8, 6], 1.5, elapsed * 0.45);
      drawRing3D(0.43, 0.01, 'rgba(244, 114, 182, 0.55)', [4, 5], 1.2, -elapsed * 0.7);
      drawRing3D(0.30, 0.02, 'rgba(255, 255, 255, 0.32)', [], 1, 0);

      // 3. X-Ray Inner Spine & Ribcage Guide (when renderMode === 'xray')
      const mode = renderModeRef.current;
      if (mode === 'xray') {
        ctx.save();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        const spTop = project(0, 1.54 + breath, -0.02, w, h, cosY, sinY, cosX, sinX);
        const spBot = project(0, 0.90, -0.02, w, h, cosY, sinY, cosX, sinX);
        ctx.moveTo(spTop.sx, spTop.sy);
        ctx.lineTo(spBot.sx, spBot.sy);
        ctx.stroke();
        // Rib arcs
        for (let r = 0; r < 5; r += 1) {
          drawRing3D(0.105 + Math.sin((r / 4) * Math.PI) * 0.032, 1.18 + r * 0.045 + breath, 'rgba(125, 211, 252, 0.52)', [], 1.3);
        }
        ctx.restore();
      }

      // 4. Transform, Shade & Sort 3D Mesh Quads
      const scanY = scanEnabledRef.current ? 0.04 + ((Math.sin(elapsed * 1.45) + 1) * 0.5) * 1.78 : -99;
      const quads = meshRef.current;
      const drawList = [];

      // Key directional light vector (normalized, from front-top-left)
      const lx = -0.45;
      const ly = 0.62;
      const lz = 0.64;

      for (let i = 0; i < quads.length; i += 1) {
        const q = quads[i];
        const bOff = q.v0.y > 0.95 ? breath * clamp((q.v0.y - 0.95) / 0.8, 0, 1) : 0;
        const p0 = project(q.v0.x, q.v0.y + bOff, q.v0.z, w, h, cosY, sinY, cosX, sinX);
        const p1 = project(q.v1.x, q.v1.y + bOff, q.v1.z, w, h, cosY, sinY, cosX, sinX);
        const p2 = project(q.v2.x, q.v2.y + bOff, q.v2.z, w, h, cosY, sinY, cosX, sinX);
        const p3 = project(q.v3.x, q.v3.y + bOff, q.v3.z, w, h, cosY, sinY, cosX, sinX);

        // View-space surface normal
        const ux = p1.wx - p0.wx;
        const uy = p1.wy - p0.wy;
        const uz = p1.wz - p0.wz;
        const vx = p2.wx - p0.wx;
        const vy = p2.wy - p0.wy;
        const vz = p2.wz - p0.wz;
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const nLen = Math.hypot(nx, ny, nz) || 1;
        nx /= nLen;
        ny /= nLen;
        nz /= nLen;

        // Back-face culling for solid heatmap mode (keeps 60fps & sharp shading)
        if (mode === 'heatmap' && nz < -0.18) continue;

        const zAvg = (p0.z + p1.z + p2.z + p3.z) * 0.25;
        const yWorldAvg = (q.v0.y + q.v2.y) * 0.5;
        drawList.push({ p0, p1, p2, p3, nx, ny, nz, zAvg, yWorldAvg, zone: q.zone });
      }

      drawList.sort((a, b) => a.zAvg - b.zAvg);

      const zoneBounds = {};
      for (let i = 0; i < drawList.length; i += 1) {
        const d = drawList[i];
        const zInfo = byIdRef.current[d.zone];
        const baseColor = previewTargetRef.current && (zInfo?.level === 'high' || zInfo?.level === 'moderate' || zInfo?.level === 'mild')
          ? '#34d399'
          : (zInfo?.color || '#38bdf8');
        const rgb = hexToRgb(baseColor);
        const isSel = d.zone === selectedIdRef.current;

        // Phong diffuse + Specular + Fresnel Rim Lighting
        const ndl = Math.max(0, d.nx * lx + d.ny * ly + d.nz * lz);
        const diffuse = 0.28 + ndl * 0.72;
        // Half-vector specular (view is +Z)
        const hx = lx;
        const hy = ly;
        const hz = lz + 1;
        const hLen = Math.hypot(hx, hy, hz);
        const ndh = Math.max(0, (d.nx * hx + d.ny * hy + d.nz * hz) / hLen);
        const spec = Math.pow(ndh, 18) * (isSel ? 0.72 : 0.42);
        const rim = Math.pow(1 - Math.abs(d.nz), 2.4) * (isSel ? 0.95 : 0.52);

        // Laser scan plane highlight
        const scanDist = Math.abs(d.yWorldAvg - scanY);
        const scanBoost = scanDist < 0.055 ? (1 - scanDist / 0.055) : 0;

        const pulse = isSel ? 0.12 * Math.sin(elapsed * 5) : 0;
        const rCol = clamp(Math.round(rgb.r * (diffuse + pulse) + 255 * spec + 180 * rim * 0.45 + 120 * scanBoost), 0, 255);
        const gCol = clamp(Math.round(rgb.g * (diffuse + pulse) + 255 * spec + 235 * rim * 0.55 + 245 * scanBoost), 0, 255);
        const bCol = clamp(Math.round(rgb.b * (diffuse + pulse) + 255 * spec + 255 * rim * 0.75 + 255 * scanBoost), 0, 255);

        ctx.beginPath();
        ctx.moveTo(d.p0.sx, d.p0.sy);
        ctx.lineTo(d.p1.sx, d.p1.sy);
        ctx.lineTo(d.p2.sx, d.p2.sy);
        ctx.lineTo(d.p3.sx, d.p3.sy);
        ctx.closePath();

        if (mode === 'wireframe') {
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${isSel ? 0.16 : 0.05})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${isSel ? 0.82 : 0.36 + scanBoost * 0.5})`;
          ctx.lineWidth = isSel ? 0.95 : 0.55;
          ctx.stroke();
        } else if (mode === 'xray') {
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${isSel ? 0.38 : 0.18 + rim * 0.25 + scanBoost * 0.3})`;
          ctx.fill();
          ctx.strokeStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${isSel ? 0.42 : 0.14})`;
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(${rCol}, ${gCol}, ${bCol}, ${isSel ? 0.96 : 0.84})`;
          ctx.fill();
          // Ultra-subtle seam stroke to eliminate sub-pixel anti-aliasing gaps
          ctx.strokeStyle = scanBoost > 0.2
            ? `rgba(224, 242, 254, ${scanBoost * 0.9})`
            : isSel
              ? `rgba(255, 255, 255, ${0.22 + rim * 0.28})`
              : `rgba(${rCol}, ${gCol}, ${bCol}, 0.35)`;
          ctx.lineWidth = scanBoost > 0.2 ? 1.1 : 0.65;
          ctx.stroke();
        }

        // Track bounding centers for clean hit-testing & floating labels
        const cx2 = (d.p0.sx + d.p2.sx) * 0.5;
        const cy2 = (d.p0.sy + d.p2.sy) * 0.5;
        if (!zoneBounds[d.zone]) {
          zoneBounds[d.zone] = { minX: cx2, maxX: cx2, minY: cy2, maxY: cy2, sumX: 0, sumY: 0, count: 0 };
        }
        const zb = zoneBounds[d.zone];
        zb.minX = Math.min(zb.minX, cx2);
        zb.maxX = Math.max(zb.maxX, cx2);
        zb.minY = Math.min(zb.minY, cy2);
        zb.maxY = Math.max(zb.maxY, cy2);
        zb.sumX += cx2;
        zb.sumY += cy2;
        zb.count += 1;
      }

      hitQuadsRef.current = drawList;

      // 5. Animated 3D Laser Scan Ring sweeping across the body
      if (scanEnabledRef.current) {
        drawRing3D(0.46, scanY, 'rgba(103, 232, 249, 0.88)', [], 2.0, elapsed * 1.2);
        const scanPt = project(0, scanY, 0, w, h, cosY, sinY, cosX, sinX);
        const beamGrad = ctx.createLinearGradient(0, scanPt.sy - 20, 0, scanPt.sy + 20);
        beamGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        beamGrad.addColorStop(0.5, 'rgba(103, 232, 249, 0.22)');
        beamGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
        ctx.fillStyle = beamGrad;
        ctx.fillRect(w * 0.14, scanPt.sy - 20, w * 0.72, 40);
      }

      // 6. Floating Ambient Energy Particles
      for (const pt of particlesRef.current) {
        pt.y += pt.speed * dt;
        pt.angle += dt * 0.35;
        if (pt.y > 1.9) pt.y = 0.02;
        const p = project(Math.cos(pt.angle) * pt.radius, pt.y, Math.sin(pt.angle) * pt.radius, w, h, cosY, sinY, cosX, sinX);
        const alpha = Math.sin((pt.y / 1.9) * Math.PI) * 0.65;
        ctx.fillStyle = `rgba(244, 114, 182, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // 7. Crisp Floating Callout Badges (never clip outside arms!)
      const calloutAnchors = [
        { id: 'neck', side: 1, yFrac: 0.12 },
        { id: 'chest', side: -1, yFrac: 0.28 },
        { id: 'arms', side: 1, yFrac: 0.39 },
        { id: 'waist', side: -1, yFrac: 0.49 },
        { id: 'hip', side: 1, yFrac: 0.60 },
        { id: 'thighs', side: -1, yFrac: 0.75 }
      ];

      for (const ca of calloutAnchors) {
        const zb = zoneBounds[ca.id];
        const zInfo = byIdRef.current[ca.id];
        if (!zb || !zInfo) continue;
        const isSel = ca.id === selectedIdRef.current;
        const ax = zb.sumX / zb.count + (ca.id === 'arms' ? (zb.maxX - zb.minX) * 0.26 : 0);
        const ay = zb.sumY / zb.count;
        const labelX = ca.side === 1 ? w - 12 : 12;
        const labelY = h * ca.yFrac;

        // Connecting leader line
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(ca.side === 1 ? labelX - 58 : labelX + 58, labelY);
        ctx.strokeStyle = isSel ? '#ffffff' : `${zInfo.color}99`;
        ctx.lineWidth = isSel ? 1.8 : 1;
        ctx.stroke();

        // Anchor dot
        ctx.fillStyle = isSel ? '#ffffff' : zInfo.color;
        ctx.beginPath();
        ctx.arc(ax, ay, isSel ? 3.8 : 2.6, 0, Math.PI * 2);
        ctx.fill();

        // Pill badge
        const text = `${zInfo.fatPct}%`;
        const boxW = 54;
        const boxH = 21;
        const bx = ca.side === 1 ? labelX - boxW : labelX;
        const by = labelY - boxH / 2;
        ctx.fillStyle = isSel ? 'rgba(15, 23, 42, 0.96)' : 'rgba(15, 23, 42, 0.78)';
        ctx.strokeStyle = isSel ? '#ffffff' : `${zInfo.color}cc`;
        ctx.lineWidth = isSel ? 1.8 : 1.1;
        ctx.beginPath();
        ctx.roundRect(bx, by, boxW, boxH, 10);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = isSel ? '#ffffff' : zInfo.color;
        ctx.font = '900 10.5px ui-monospace, SFMono-Regular, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text, bx + boxW / 2, labelY + 0.5);
        ctx.restore();
      }

      rafId = requestAnimationFrame(drawFrame);
    };

    rafId = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(rafId);
  }, []);

  // Pointer orbit & click-to-select body zone
  const handlePointerDown = (e) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    isDraggingRef.current = true;
    dragStartRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
      rotY: rotYRef.current,
      rotX: rotXRef.current,
      moved: false
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDraggingRef.current || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const dx = x - dragStartRef.current.x;
    const dy = y - dragStartRef.current.y;
    if (Math.hypot(dx, dy) > 5) dragStartRef.current.moved = true;
    rotYRef.current = dragStartRef.current.rotY + dx * 0.012;
    rotXRef.current = clamp(dragStartRef.current.rotX + dy * 0.006, -0.35, 0.42);
  };

  const handlePointerUp = (e) => {
    if (!isDraggingRef.current || !canvasRef.current) return;
    isDraggingRef.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (!dragStartRef.current.moved) {
      const rect = canvasRef.current.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      // Check hit against front-most rendered quads
      const quads = hitQuadsRef.current;
      for (let i = quads.length - 1; i >= 0; i -= 1) {
        const q = quads[i];
        const minX = Math.min(q.p0.sx, q.p1.sx, q.p2.sx, q.p3.sx);
        const maxX = Math.max(q.p0.sx, q.p1.sx, q.p2.sx, q.p3.sx);
        const minY = Math.min(q.p0.sy, q.p1.sy, q.p2.sy, q.p3.sy);
        const maxY = Math.max(q.p0.sy, q.p1.sy, q.p2.sy, q.p3.sy);
        if (px >= minX - 4 && px <= maxX + 4 && py >= minY - 4 && py <= maxY + 4) {
          setSelectedId(q.zone);
          return;
        }
      }
      // Fallback: click on side callout pill
      const callouts = [
        { id: 'neck', side: 1, yFrac: 0.12 },
        { id: 'chest', side: -1, yFrac: 0.28 },
        { id: 'arms', side: 1, yFrac: 0.39 },
        { id: 'waist', side: -1, yFrac: 0.49 },
        { id: 'hip', side: 1, yFrac: 0.60 },
        { id: 'thighs', side: -1, yFrac: 0.75 }
      ];
      for (const c of callouts) {
        const bx = c.side === 1 ? rect.width - 66 : 12;
        const by = rect.height * c.yFrac - 12;
        if (px >= bx && px <= bx + 56 && py >= by && py <= by + 24) {
          setSelectedId(c.id);
          return;
        }
      }
    }
  };

  const setAngle = (rad) => {
    setAutoSpin(false);
    rotYRef.current = rad;
    rotXRef.current = 0.06;
  };

  return (
    <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-pink-300/25 space-y-4 relative overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5 font-heading">
            🧬 Máy Quét Hình Thể 3D Hologram ({isMale ? 'Dáng Nam' : 'Dáng Nữ'})
          </h3>
          <p className="text-[11px] text-slate-300">
            Kéo để xoay 360° • Bấm trực tiếp từng vùng để xem mỡ chi tiết • Công thức:{' '}
            <strong className="text-cyan-300">{bodyFatMethod}</strong>
          </p>
        </div>

        {/* Before / After 3D Body Morph Switch */}
        <button
          type="button"
          onClick={() => setPreviewTarget((v) => !v)}
          className={`px-3 py-1.5 rounded-2xl text-xs font-black border flex items-center gap-1.5 cursor-pointer transition active:scale-95 ${
            previewTarget
              ? 'bg-emerald-400 text-slate-950 border-white shadow-[0_0_16px_rgba(52,211,153,0.6)]'
              : 'bg-pink-500/20 hover:bg-pink-500/30 border-pink-300/45 text-pink-100'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>{previewTarget ? `Đang xem 3D Mục tiêu (BMI ${targetBmi})` : `Xem trước 3D Mục tiêu →`}</span>
        </button>
      </div>

      {/* Heat Legend */}
      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        {[
          { label: 'Ít mỡ / Săn chắc', color: '#38bdf8' },
          { label: 'Chuẩn đẹp', color: '#34d399' },
          { label: 'Hơi tích mỡ', color: '#fbbf24' },
          { label: 'Tích mỡ rõ', color: '#fb923c' },
          { label: 'Tập trung cao', color: '#fb7185' }
        ].map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/70 border border-white/10 text-slate-200">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: l.color }} />
            {l.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* Left: Interactive 3D Canvas Stage */}
        <div className="lg:col-span-5 rounded-3xl bg-[#070b1a]/95 border border-cyan-400/25 p-3 flex flex-col justify-between relative overflow-hidden shadow-inner">
          {/* Top Stage Controls (Render Modes) */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 relative z-10">
            <div className="inline-flex rounded-xl bg-slate-900/90 border border-white/10 p-0.5 text-[10px] font-black">
              {[
                { id: 'heatmap', label: '🔥 Khối 3D' },
                { id: 'wireframe', label: '🧬 Lưới 3D' },
                { id: 'xray', label: '⚡ X-Ray' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRenderMode(m.id)}
                  className={`px-2 py-1 rounded-lg cursor-pointer transition ${
                    renderMode === m.id ? 'bg-cyan-500 text-slate-950' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setScanEnabled((v) => !v)}
                className={`p-1.5 rounded-xl border text-xs cursor-pointer transition ${
                  scanEnabled ? 'bg-cyan-500/25 border-cyan-300/60 text-cyan-200' : 'bg-slate-900 border-white/10 text-slate-400'
                }`}
                title="Bật/Tắt tia Laser quét 3D"
              >
                <ScanLine className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setAutoSpin((v) => !v)}
                className={`p-1.5 rounded-xl border text-xs cursor-pointer transition ${
                  autoSpin ? 'bg-pink-500/25 border-pink-300/60 text-pink-200' : 'bg-slate-900 border-white/10 text-slate-400'
                }`}
                title={autoSpin ? 'Tạm dừng tự xoay 360°' : 'Bật tự xoay 360°'}
              >
                {autoSpin ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* 3D Canvas Viewport */}
          <div className="relative w-full h-[355px] sm:h-[385px] my-1">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              className="w-full h-full cursor-grab active:cursor-grabbing touch-none block"
            />
            <div className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-slate-950/75 border border-white/10 text-[9.5px] font-bold text-slate-300 flex items-center gap-1 whitespace-nowrap">
              <MoveHorizontal className="w-3 h-3 text-cyan-300" />
              Kéo chuột hoặc vuốt để xoay 360°
            </div>
          </div>

          {/* Quick Angle Preset Buttons */}
          <div className="grid grid-cols-4 gap-1 relative z-10">
            {[
              { label: 'Trước', rad: 0 },
              { label: 'Góc 3/4', rad: 0.55 },
              { label: 'Nghiêng', rad: Math.PI / 2 },
              { label: 'Sau lưng', rad: Math.PI }
            ].map((a) => (
              <button
                key={a.label}
                type="button"
                onClick={() => setAngle(a.rad)}
                className="py-1.5 rounded-xl bg-white/[0.06] hover:bg-cyan-500/25 border border-white/10 hover:border-cyan-300/45 text-[10.5px] font-black text-slate-200 hover:text-white cursor-pointer transition flex items-center justify-center gap-1"
              >
                <RotateCw className="w-2.5 h-2.5 opacity-70" />
                {a.label}
              </button>
            ))}
          </div>

          {topFocus && (
            <div className="mt-2 px-3 py-1.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-[10.5px] font-black text-rose-200 text-center">
              <Sparkles className="w-3 h-3 inline mr-1" />
              Vùng ưu tiên nhất: {topFocus.name} ({topFocus.fatPct}%)
            </div>
          )}
        </div>

        {/* Right: 6 Zone Selector Grid + Deep Anatomical Inspector */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {zones.map((z) => {
              const isSel = active?.id === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedId(z.id)}
                  className={`px-3 py-2.5 rounded-2xl border text-left transition cursor-pointer active:scale-95 ${
                    isSel
                      ? 'bg-gradient-to-br from-white/[0.14] to-pink-500/10 border-white/70 shadow-lg -translate-y-0.5'
                      : 'bg-slate-950/65 border-white/10 hover:border-pink-300/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black text-white truncate">{z.icon} {z.name.split('&')[0].trim()}</span>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow" style={{ backgroundColor: z.color }} />
                  </div>
                  <div className="text-sm font-mono-code font-black mt-0.5" style={{ color: z.color }}>
                    {z.fatPct}% <span className="text-[10px] text-slate-400 font-normal">• {z.fatKg}kg</span>
                  </div>
                </button>
              );
            })}
          </div>

          {active && (
            <div className="flex-1 rounded-3xl bg-slate-950/75 border border-white/15 p-4 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className="w-11 h-11 rounded-2xl flex items-center justify-center text-2xl border"
                    style={{ backgroundColor: `${active.color}22`, borderColor: `${active.color}66` }}
                  >
                    {active.icon}
                  </div>
                  <div>
                    <h4 className="text-sm sm:text-base font-black text-white">{active.name}</h4>
                    <div className="text-[11px] text-slate-400">
                      Chiếm khoảng <strong className="text-slate-200">{active.sharePct}%</strong> tổng khối lượng mỡ toàn thân
                    </div>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full border text-[11px] font-black ${active.badge}`}>
                  {active.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Mỡ vùng này</div>
                  <div className="text-xl font-black font-mono-code" style={{ color: active.color }}>{active.fatPct}%</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Khối lượng mỡ</div>
                  <div className="text-xl font-black text-white font-mono-code">{active.fatKg} kg</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Số đo chuẩn</div>
                  <div className="text-xs sm:text-sm font-black text-emerald-300 font-mono-code mt-1">{active.idealRange}</div>
                  {active.measuredCm > 0 && (
                    <div className="text-[9.5px] text-slate-300">Hiện tại: {active.measuredCm} cm</div>
                  )}
                </div>
              </div>

              {/* Comparison bar vs idealMax */}
              <div className="space-y-1">
                <div className="flex justify-between text-[11px] font-bold text-slate-300">
                  <span className="flex items-center gap-1"><Layers className="w-3.5 h-3.5 text-cyan-300" /> So với ngưỡng chuẩn ({active.idealMaxPct}%)</span>
                  <span className="font-mono-code" style={{ color: active.color }}>
                    {active.fatPct}% {active.fatPct > active.idealMaxPct ? `(+${(active.fatPct - active.idealMaxPct).toFixed(1)}% vượt chuẩn)` : '(Đạt chuẩn)'}
                  </span>
                </div>
                <div className="relative h-3 rounded-full bg-slate-900 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (active.fatPct / Math.max(1, active.idealMaxPct * 1.8)) * 100)}%`, backgroundColor: active.color }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow"
                    style={{ left: `${(1 / 1.8) * 100}%` }}
                    title={`Ngưỡng chuẩn ${active.idealMaxPct}%`}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wide">
                  🏋️ Bài tập đốt mỡ / săn chắc riêng cho {active.name.toLowerCase()}
                </div>
                <ul className="space-y-1.5 text-xs text-slate-200">
                  {active.exercises.map((ex, i) => (
                    <li key={i} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white/[0.03] border border-white/10">
                      <span className="flex items-start gap-1.5 min-w-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span className="leading-snug">{ex}</span>
                      </span>
                      {onQuickLogExercise && (
                        <button
                          type="button"
                          onClick={() => onQuickLogExercise(ex.split('(')[0].trim(), active.icon)}
                          className="px-2 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/35 border border-emerald-400/40 text-emerald-200 text-[10px] font-black flex items-center gap-0.5 shrink-0 cursor-pointer transition"
                          title="Ghi nhanh 15 phút tập vào Nhật ký Calo hôm nay"
                        >
                          <Plus className="w-3 h-3" /> Tập
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[11.5px] text-pink-100 bg-gradient-to-r from-pink-500/15 to-purple-500/15 border border-pink-400/30 rounded-2xl px-3.5 py-2.5 leading-relaxed">
                💡 <strong>Mẹo dinh dưỡng &amp; sinh hoạt:</strong> {active.tip}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
