import { useState, useMemo, useRef } from 'react';
import {
  RotateCw,
  ScanLine,
  Sparkles,
  CheckCircle2,
  Eye,
  Layers,
  Plus,
  MoveHorizontal
} from 'lucide-react';

/**
 * BodyFatMapSvg.jsx — Studio 8K 3D Anatomy Body-Fat Scanner
 * Uses high-resolution Octane-style frosted pearl-glass 3D renders (/body3d/*.jpg)
 * combined with:
 * - Volumetric radial thermal heat glows aligned to 6 anatomical zones
 * - Smooth CSS 3D flip (Front <-> Back) + interactive pointer-driven 3D parallax tilt
 * - Subtle real-time horizontal morph (Current BMI vs Target BMI preview)
 * - Sleek sweeping laser scan line + rotating 3D holographic pedestal rings
 * - 3 visual modes: Thermal Heatmap | Neon Hologram | Pure Pearl Glass
 * - Interactive clickable body hotspots & callout tags linked to detailed 6-zone inspector
 */

const SCANNER_STYLES = `
@keyframes bodyScanSweep {
  0%   { top: 6%; opacity: 0; }
  8%   { opacity: 1; }
  50%  { top: 92%; opacity: 1; }
  58%  { opacity: 0.9; }
  92%  { opacity: 1; }
  100% { top: 6%; opacity: 0; }
}
@keyframes pedestalSpinCw {
  from { transform: rotateX(76deg) rotateZ(0deg); }
  to   { transform: rotateX(76deg) rotateZ(360deg); }
}
@keyframes pedestalSpinCcw {
  from { transform: rotateX(76deg) rotateZ(360deg); }
  to   { transform: rotateX(76deg) rotateZ(0deg); }
}
@keyframes bodyFloatBreath {
  0%, 100% { transform: translateY(0px) scale(1); }
  50%      { transform: translateY(-4px) scale(1.008); }
}
.body-scan-line {
  animation: bodyScanSweep 4.8s ease-in-out infinite;
}
.body-pedestal-cw {
  animation: pedestalSpinCw 14s linear infinite;
}
.body-pedestal-ccw {
  animation: pedestalSpinCcw 19s linear infinite;
}
.body-float-breath {
  animation: bodyFloatBreath 4.2s ease-in-out infinite;
}
`;

// Exact anatomical anchor coordinates (%) calibrated to /body3d/*.jpg (3:4 portrait, head ~7%, feet ~95%)
const ZONE_HOTSPOTS = {
  female: [
    { id: 'neck', pinX: 50, pinY: 19, glowX: 50, glowY: 16, glowW: 20, glowH: 13, calloutSide: 'right', calloutY: 15 },
    { id: 'chest', pinX: 50, pinY: 30, glowX: 50, glowY: 29, glowW: 28, glowH: 15, calloutSide: 'left', calloutY: 28 },
    { id: 'arms', pinX: 65, pinY: 36, glowX: 35, glowY: 37, glowW: 16, glowH: 20, extraGlow: { x: 65, y: 37 }, calloutSide: 'right', calloutY: 37 },
    { id: 'waist', pinX: 50, pinY: 41, glowX: 50, glowY: 41, glowW: 24, glowH: 14, calloutSide: 'left', calloutY: 42 },
    { id: 'hip', pinX: 50, pinY: 50, glowX: 50, glowY: 50, glowW: 32, glowH: 14, calloutSide: 'right', calloutY: 51 },
    { id: 'thighs', pinX: 43, pinY: 63, glowX: 43, glowY: 64, glowW: 16, glowH: 24, extraGlow: { x: 57, y: 64 }, calloutSide: 'left', calloutY: 65 }
  ],
  male: [
    { id: 'neck', pinX: 50, pinY: 19, glowX: 50, glowY: 16, glowW: 21, glowH: 13, calloutSide: 'right', calloutY: 15 },
    { id: 'chest', pinX: 50, pinY: 29, glowX: 50, glowY: 29, glowW: 32, glowH: 15, calloutSide: 'left', calloutY: 27 },
    { id: 'arms', pinX: 68, pinY: 36, glowX: 32, glowY: 37, glowW: 17, glowH: 20, extraGlow: { x: 68, y: 37 }, calloutSide: 'right', calloutY: 37 },
    { id: 'waist', pinX: 50, pinY: 40, glowX: 50, glowY: 40, glowW: 25, glowH: 14, calloutSide: 'left', calloutY: 42 },
    { id: 'hip', pinX: 50, pinY: 50, glowX: 50, glowY: 50, glowW: 29, glowH: 14, calloutSide: 'right', calloutY: 51 },
    { id: 'thighs', pinX: 43, pinY: 63, glowX: 43, glowY: 64, glowW: 16, glowH: 24, extraGlow: { x: 57, y: 64 }, calloutSide: 'left', calloutY: 65 }
  ]
};

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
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
  const [view, setView] = useState('front'); // 'front' | 'back'
  const [selectedId, setSelectedId] = useState('waist');
  const [renderMode, setRenderMode] = useState('crystal'); // 'heatmap' | 'hologram' | 'crystal'
  const [useSixPack, setUseSixPack] = useState(true); // For male: handsome 6-pack fitness model vs pearl glass
  const [scanEnabled, setScanEnabled] = useState(true);
  const [previewTarget, setPreviewTarget] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const stageRef = useRef(null);

  const zones = regionalData?.zones || [];
  const byId = useMemo(() => Object.fromEntries(zones.map((z) => [z.id, z])), [zones]);
  const active = byId[selectedId] || regionalData?.topFocusZone || zones[0];
  const topFocus = regionalData?.topFocusZone;
  const hotspots = ZONE_HOTSPOTS[isMale ? 'male' : 'female'];

  // Subtle realistic silhouette width scaling when toggling Current <-> Target BMI
  const displayBmi = previewTarget ? (Number(targetBmi) || 20) : (Number(bmi) || 22);
  const morphScaleX = clamp(1 + (displayBmi - 21.5) * 0.011, 0.90, 1.16);

  const getZoneColor = (id) => {
    const z = byId[id];
    if (!z) return '#38bdf8';
    if (previewTarget && (z.level === 'high' || z.level === 'moderate' || z.level === 'mild')) {
      return '#34d399';
    }
    return z.color;
  };

  const handlePointerMove = (e) => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2; // -1 .. 1
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setTilt({
      ry: clamp(nx * 14, -14, 14),
      rx: clamp(-ny * 8, -8, 8)
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 0, ry: 0 });
  };

  const imgFilter = renderMode === 'hologram'
    ? 'brightness(1.08) contrast(1.18) saturate(1.6) hue-rotate(155deg) drop-shadow(0 0 18px rgba(56,189,248,0.5))'
    : renderMode === 'crystal'
      ? 'brightness(1.06) contrast(1.08) saturate(1.1) drop-shadow(0 0 16px rgba(244,114,182,0.22))'
      : 'brightness(1.02) contrast(1.1) saturate(1.05) drop-shadow(0 0 14px rgba(56,189,248,0.22))';

  const isSixPackActive = isMale && (useSixPack || previewTarget);
  const frontSrc = isSixPackActive
    ? '/body3d/male_6pack_front.jpg'
    : (isMale ? '/body3d/male_front.jpg' : '/body3d/female_front.jpg');
  const backSrc = isSixPackActive
    ? '/body3d/male_6pack_back.jpg'
    : (isMale ? '/body3d/male_back.jpg' : '/body3d/female_back.jpg');

  const renderThermalOverlay = () => {
    if (renderMode === 'crystal') return null;
    return (
      <>
        {/* Colorize frosted glass subtly with zone fat heatmap */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ mixBlendMode: 'color', opacity: renderMode === 'heatmap' ? 0.92 : 0.45 }}
        >
          {hotspots.map((hs) => {
            const color = getZoneColor(hs.id);
            const isSel = selectedId === hs.id;
            const styleFor = (cx, cy) => ({
              position: 'absolute',
              left: `${cx}%`,
              top: `${cy}%`,
              width: `${hs.glowW}%`,
              height: `${hs.glowH}%`,
              transform: 'translate(-50%, -50%)',
              borderRadius: '9999px',
              background: `radial-gradient(ellipse at center, ${color} 0%, ${color}bb 42%, transparent 74%)`,
              filter: 'blur(10px)',
              opacity: isSel ? 1 : 0.72,
              transition: 'all 0.35s ease'
            });
            return (
              <div key={`c_${hs.id}`}>
                <div style={styleFor(hs.glowX, hs.glowY)} />
                {hs.extraGlow && <div style={styleFor(hs.extraGlow.x, hs.extraGlow.y)} />}
              </div>
            );
          })}
        </div>

        {/* Soft volumetric outer glow highlight on the selected zone */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ mixBlendMode: 'screen' }}
        >
          {hotspots.map((hs) => {
            const color = getZoneColor(hs.id);
            const isSel = selectedId === hs.id;
            if (!isSel && renderMode !== 'heatmap') return null;
            const styleFor = (cx, cy) => ({
              position: 'absolute',
              left: `${cx}%`,
              top: `${cy}%`,
              width: `${hs.glowW * (isSel ? 1.25 : 0.95)}%`,
              height: `${hs.glowH * (isSel ? 1.25 : 0.95)}%`,
              transform: 'translate(-50%, -50%)',
              borderRadius: '9999px',
              background: `radial-gradient(ellipse at center, ${color} 0%, transparent 70%)`,
              filter: 'blur(14px)',
              opacity: isSel ? 0.55 : 0.18,
              transition: 'all 0.35s ease'
            });
            return (
              <div key={`s_${hs.id}`} className={isSel ? 'animate-pulse' : ''}>
                <div style={styleFor(hs.glowX, hs.glowY)} />
                {hs.extraGlow && <div style={styleFor(hs.extraGlow.x, hs.extraGlow.y)} />}
              </div>
            );
          })}
        </div>
      </>
    );
  };

  return (
    <div className="studio-surface rounded-[28px] p-4 sm:p-5 border border-pink-300/25 space-y-4 relative overflow-hidden">
      <style>{SCANNER_STYLES}</style>

      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5 font-heading">
            🧬 Máy Quét Hình Thể 3D Studio ({isMale ? 'Dáng Nam' : 'Dáng Nữ'})
          </h3>
          <p className="text-[11px] text-slate-300">
            Bấm trực tiếp từng vùng để xem mỡ chi tiết • Công thức:{' '}
            <strong className="text-cyan-300">{bodyFatMethod}</strong>
          </p>
        </div>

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
          <span>{previewTarget ? `Đang xem Mục tiêu (BMI ${targetBmi})` : 'Xem trước Mục tiêu →'}</span>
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
        {/* Left: Studio 3D Render Stage */}
        <div
          ref={stageRef}
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
          className="lg:col-span-5 rounded-3xl bg-[#070b1a] border border-cyan-400/25 p-3 flex flex-col justify-between relative overflow-hidden shadow-2xl"
        >
          {/* Ambient radial aura matching selected zone */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-all duration-500"
            style={{
              background: `radial-gradient(circle at 50% 45%, ${active?.color || '#38bdf8'}26 0%, rgba(244,114,182,0.06) 45%, transparent 72%)`
            }}
          />

          {/* Top Controls: Render Mode + 6-Pack Model Switch + Laser Scan Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-1.5 relative z-20">
            <div className="inline-flex rounded-xl bg-slate-900/90 border border-white/10 p-0.5 text-[10px] font-black backdrop-blur-md">
              {[
                { id: 'crystal', label: isSixPackActive ? '📸 Ảnh Gốc' : '✨ Pha Lê' },
                { id: 'heatmap', label: '🔥 Nhiệt Mỡ' },
                { id: 'hologram', label: '🧬 Hologram' }
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setRenderMode(m.id)}
                  className={`px-2 py-1 rounded-lg cursor-pointer transition ${
                    renderMode === m.id ? 'bg-cyan-400 text-slate-950 shadow' : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              {isMale && (
                <button
                  type="button"
                  onClick={() => setUseSixPack((v) => !v)}
                  className={`px-2 py-1 rounded-xl border text-[10px] font-black cursor-pointer transition ${
                    isSixPackActive
                      ? 'bg-amber-400/25 border-amber-300/70 text-amber-200'
                      : 'bg-slate-900 border-white/10 text-slate-300 hover:text-white'
                  }`}
                  title="Chuyển giữa Mẫu Nam 6 Múi & Mô hình Pha Lê 3D"
                >
                  {isSixPackActive ? '💪 6 Múi' : '✨ Pha Lê'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setScanEnabled((v) => !v)}
                className={`px-2 py-1 rounded-xl border text-[10px] font-black flex items-center gap-1 cursor-pointer transition ${
                  scanEnabled ? 'bg-cyan-500/20 border-cyan-300/60 text-cyan-200' : 'bg-slate-900 border-white/10 text-slate-400'
                }`}
                title="Bật/Tắt tia Laser quét"
              >
                <ScanLine className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Quét AI</span>
              </button>
            </div>
          </div>

          {/* 3D Perspective Viewport (Aspect 3:4 centered) */}
          <div className="relative w-full max-w-[315px] aspect-[3/4] mx-auto my-1 select-none" style={{ perspective: '1100px' }}>
            {/* Rotating 3D Hologram Pedestal beneath feet */}
            <div aria-hidden="true" className="pointer-events-none absolute left-1/2 bottom-[2%] -translate-x-1/2 w-[74%] h-[28%] flex items-center justify-center" style={{ perspective: '500px' }}>
              <div className="body-pedestal-cw absolute w-full aspect-square rounded-full border-2 border-dashed border-cyan-400/50 shadow-[0_0_24px_rgba(56,189,248,0.4)]" />
              <div className="body-pedestal-ccw absolute w-[76%] aspect-square rounded-full border border-dotted border-pink-400/55" />
              <div className="absolute w-[68%] h-[30%] rounded-full bg-cyan-400/20 blur-xl" />
            </div>

            {/* Tilt + Gentle Breathing Wrapper */}
            <div
              className="body-float-breath w-full h-full relative"
              style={{
                transformStyle: 'preserve-3d'
              }}
            >
              <div
                className="w-full h-full relative transition-transform duration-300 ease-out"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry + (view === 'back' ? 180 : 0)}deg)`
                }}
              >
                {/* FRONT FACE */}
                <div
                  className="absolute inset-0"
                  style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                >
                  <div
                    className="w-full h-full relative transition-transform duration-500 ease-out"
                    style={{ transform: `scaleX(${morphScaleX})` }}
                  >
                    <img
                      src={frontSrc}
                      alt={isMale ? 'Mô hình cơ thể Nam 3D mặt trước' : 'Mô hình cơ thể Nữ 3D mặt trước'}
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                      style={{
                        mixBlendMode: isSixPackActive && renderMode === 'crystal' ? 'normal' : 'lighten',
                        filter: isSixPackActive && renderMode === 'crystal' ? 'contrast(1.04) saturate(1.04)' : imgFilter,
                        maskImage: 'radial-gradient(ellipse 84% 92% at 50% 50%, #000 72%, transparent 100%)',
                        WebkitMaskImage: 'radial-gradient(ellipse 84% 92% at 50% 50%, #000 72%, transparent 100%)'
                      }}
                    />
                    {renderThermalOverlay()}
                  </div>
                </div>

                {/* BACK FACE */}
                <div
                  className="absolute inset-0"
                  style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)'
                  }}
                >
                  <div
                    className="w-full h-full relative transition-transform duration-500 ease-out"
                    style={{ transform: `scaleX(${morphScaleX})` }}
                  >
                    <img
                      src={backSrc}
                      alt={isMale ? 'Mô hình cơ thể Nam 3D mặt sau' : 'Mô hình cơ thể Nữ 3D mặt sau'}
                      draggable={false}
                      className="w-full h-full object-contain pointer-events-none"
                      style={{
                        mixBlendMode: isSixPackActive && renderMode === 'crystal' ? 'normal' : 'lighten',
                        filter: isSixPackActive && renderMode === 'crystal' ? 'contrast(1.04) saturate(1.04)' : imgFilter,
                        maskImage: 'radial-gradient(ellipse 84% 92% at 50% 50%, #000 72%, transparent 100%)',
                        WebkitMaskImage: 'radial-gradient(ellipse 84% 92% at 50% 50%, #000 72%, transparent 100%)'
                      }}
                    />
                    {renderThermalOverlay()}
                  </div>
                </div>
              </div>
            </div>

            {/* Sleek Razor-Thin Animated Laser Scan Line */}
            {scanEnabled && (
              <div
                aria-hidden="true"
                className="body-scan-line pointer-events-none absolute left-[12%] right-[12%] z-20"
              >
                <div className="h-[2px] w-full rounded-full bg-gradient-to-r from-transparent via-cyan-300 to-transparent shadow-[0_0_14px_3px_rgba(34,211,238,0.85)]" />
                <div className="h-5 -mt-2.5 w-full bg-gradient-to-r from-transparent via-cyan-400/15 to-transparent blur-sm" />
              </div>
            )}

            {/* SVG Connecting Leader Lines (always crisp, never flipped) */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 w-full h-full z-20">
              {hotspots.map((hs) => {
                const isSel = selectedId === hs.id;
                const color = getZoneColor(hs.id);
                const endX = hs.calloutSide === 'left' ? 19 : 81;
                return (
                  <line
                    key={`ln_${hs.id}`}
                    x1={hs.pinX}
                    y1={hs.pinY}
                    x2={endX}
                    y2={hs.calloutY}
                    stroke={isSel ? '#ffffff' : color}
                    strokeOpacity={isSel ? 0.9 : 0.45}
                    strokeWidth={isSel ? 0.55 : 0.32}
                    strokeDasharray={isSel ? '' : '1.2 1.2'}
                  />
                );
              })}
            </svg>

            {/* Interactive Clickable Hotspot Dots + Side Percentage Pills */}
            {hotspots.map((hs) => {
              const z = byId[hs.id];
              if (!z) return null;
              const isSel = selectedId === hs.id;
              const color = getZoneColor(hs.id);
              const pillLeft = hs.calloutSide === 'left' ? '1%' : undefined;
              const pillRight = hs.calloutSide === 'right' ? '1%' : undefined;
              return (
                <div key={`hs_${hs.id}`}>
                  {/* Target Dot directly on body */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(hs.id)}
                    aria-label={`Xem chi tiết ${z.name}`}
                    style={{
                      left: `${hs.pinX}%`,
                      top: `${hs.pinY}%`,
                      borderColor: isSel ? '#ffffff' : color,
                      backgroundColor: isSel ? color : 'rgba(7, 11, 26, 0.78)',
                      boxShadow: isSel ? `0 0 12px ${color}` : `0 0 6px ${color}88`
                    }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 z-30 rounded-full border-2 cursor-pointer transition-all duration-200 ${
                      isSel ? 'w-3.5 h-3.5 scale-125' : 'w-2.5 h-2.5 hover:scale-125'
                    }`}
                    title={`${z.name}: ${z.fatPct}%`}
                  />

                  {/* Crisp Side Callout Pill */}
                  <button
                    type="button"
                    onClick={() => setSelectedId(hs.id)}
                    style={{
                      left: pillLeft,
                      right: pillRight,
                      top: `${hs.calloutY}%`,
                      borderColor: isSel ? '#ffffff' : `${color}aa`,
                      color: isSel ? '#ffffff' : color,
                      boxShadow: isSel ? `0 0 12px ${color}66` : 'none'
                    }}
                    className={`absolute -translate-y-1/2 z-30 min-w-[52px] px-2 py-0.5 rounded-full border text-[10.5px] font-mono-code font-black backdrop-blur-md cursor-pointer transition-all duration-200 ${
                      isSel ? 'bg-slate-900/95 scale-105' : 'bg-slate-950/75 hover:bg-slate-900/90'
                    }`}
                  >
                    {z.fatPct}%
                  </button>
                </div>
              );
            })}
          </div>

          {/* Bottom Controls: Flip Front <-> Back */}
          <div className="relative z-20 space-y-2">
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => setView('front')}
                className={`py-2 rounded-2xl text-xs font-black border cursor-pointer transition flex items-center justify-center gap-1.5 ${
                  view === 'front'
                    ? 'bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 border-white/60 shadow-md'
                    : 'bg-white/[0.06] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                <MoveHorizontal className="w-3.5 h-3.5" />
                Mặt Trước
              </button>
              <button
                type="button"
                onClick={() => setView('back')}
                className={`py-2 rounded-2xl text-xs font-black border cursor-pointer transition flex items-center justify-center gap-1.5 ${
                  view === 'back'
                    ? 'bg-gradient-to-r from-pink-400 to-fuchsia-500 text-white border-white/60 shadow-md'
                    : 'bg-white/[0.06] text-slate-300 border-white/10 hover:text-white'
                }`}
              >
                <RotateCw className="w-3.5 h-3.5" />
                Mặt Sau (Lật 3D)
              </button>
            </div>

            {topFocus && (
              <div className="px-3 py-1.5 rounded-2xl bg-rose-500/15 border border-rose-400/35 text-[10.5px] font-black text-rose-200 text-center">
                <Sparkles className="w-3 h-3 inline mr-1" />
                Vùng ưu tiên nhất: {topFocus.name} ({topFocus.fatPct}%)
              </div>
            )}
          </div>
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
