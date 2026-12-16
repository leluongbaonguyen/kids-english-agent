import React, { useRef, useState, useEffect, useCallback } from 'react';

const INK_COLORS = [
  { id: 'gold', label: 'Vàng Kim', hex: '#fbbf24' },
  { id: 'cyan', label: 'Ngọc Lam', hex: '#22d3ee' },
  { id: 'pink', label: 'Hồng Đào', hex: '#f472b6' },
  { id: 'mint', label: 'Bạc Hà', hex: '#34d399' },
  { id: 'violet', label: 'Tím Sao', hex: '#c084fc' }
];

const LOGICAL_SIZE = 220;

/**
 * Lightweight, 60-FPS HiDPI HTML5 Canvas calligraphy practice pad styled as a
 * Chinese Mi-Zi-Ge (米字格) or Tian-Zi-Ge (田字格) grid with smooth quadratic
 * Bézier ink, per-character stroke memory, and mobile pointer-cancel safety.
 */
export default function HanziScratchPad({ targetText = '', isChinese = true, totalStrokes = 0, revealTrace = false }) {
  const chars = Array.from(String(targetText || '').trim()).filter((c) => c.trim().length > 0);
  const [charIdx, setCharIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(Boolean(revealTrace));
  const [gridMode, setGridMode] = useState('mi'); // 'mi' (米字格) | 'tian' (田字格)
  const [brushThick, setBrushThick] = useState(false);
  const [inkHex, setInkHex] = useState(INK_COLORS[0].hex);
  const [strokesByChar, setStrokesByChar] = useState({}); // { [idx]: Array<{ color, width, pts }> }
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef([]);

  const activeChar = chars[charIdx] || chars[0] || '';
  const strokes = strokesByChar[charIdx] || [];
  const lineWidth = (isChinese ? 7 : 6) + (brushThick ? 3.5 : 0);

  useEffect(() => {
    setCharIdx(0);
    setStrokesByChar({});
    drawingRef.current = false;
    currentStrokeRef.current = [];
  }, [targetText]);

  useEffect(() => {
    if (revealTrace) setShowGhost(true);
  }, [revealTrace]);

  const redraw = useCallback(
    (strokeList, activeStroke = null) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1);
      const targetPx = Math.round(LOGICAL_SIZE * dpr);
      if (canvas.width !== targetPx || canvas.height !== targetPx) {
        canvas.width = targetPx;
        canvas.height = targetPx;
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const w = LOGICAL_SIZE;
      const h = LOGICAL_SIZE;
      ctx.clearRect(0, 0, w, h);

      // Draw Mi-Zi-Ge / Tian-Zi-Ge guide lines
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.3)';
      ctx.lineWidth = 1.25;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      if (gridMode === 'mi') {
        ctx.moveTo(0, 0);
        ctx.lineTo(w, h);
        ctx.moveTo(w, 0);
        ctx.lineTo(0, h);
      }
      ctx.stroke();
      ctx.restore();

      // Ghost trace character (only when enabled or answer revealed)
      if (showGhost && activeChar) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.17)';
        ctx.font = `bold ${isChinese ? Math.round(w * 0.7) : Math.round(w * 0.62)}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activeChar, w / 2, h / 2 + 4);
        ctx.restore();
      }

      // Render saved + active strokes with smooth quadratic Bézier midpoint curves
      const all = activeStroke ? [...strokeList, { color: inkHex, width: lineWidth, pts: activeStroke }] : strokeList;
      for (const st of all) {
        const pts = st.pts;
        if (!pts || pts.length < 1) continue;
        ctx.save();
        ctx.strokeStyle = st.color || inkHex;
        ctx.fillStyle = st.color || inkHex;
        ctx.lineWidth = st.width || lineWidth;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (pts.length === 1) {
          ctx.beginPath();
          ctx.arc(pts[0].x, pts[0].y, (st.width || lineWidth) / 2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.moveTo(pts[0].x, pts[0].y);
          for (let i = 1; i < pts.length - 1; i += 1) {
            const mx = (pts[i].x + pts[i + 1].x) / 2;
            const my = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
          }
          const last = pts[pts.length - 1];
          ctx.lineTo(last.x, last.y);
          ctx.stroke();
        }
        ctx.restore();
      }
    },
    [showGhost, activeChar, isChinese, inkHex, gridMode, lineWidth]
  );

  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * LOGICAL_SIZE,
      y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * LOGICAL_SIZE
    };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const pt = getPoint(e);
    currentStrokeRef.current = [pt];
    redraw(strokes, currentStrokeRef.current);
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    currentStrokeRef.current.push(getPoint(e));
    redraw(strokes, currentStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length >= 1) {
      const savedStroke = { color: inkHex, width: lineWidth, pts: [...currentStrokeRef.current] };
      setStrokesByChar((prev) => ({
        ...prev,
        [charIdx]: [...(prev[charIdx] || []), savedStroke]
      }));
    }
    currentStrokeRef.current = [];
  };

  const undoStroke = () => {
    setStrokesByChar((prev) => ({
      ...prev,
      [charIdx]: (prev[charIdx] || []).slice(0, -1)
    }));
  };

  const clearChar = () => {
    setStrokesByChar((prev) => ({ ...prev, [charIdx]: [] }));
  };

  return (
    <div className="w-full max-w-[270px] rounded-2xl border border-amber-400/35 bg-slate-950/90 p-3 flex flex-col items-center gap-2.5 shadow-inner">
      <div className="w-full flex items-center justify-between gap-2 text-[11px] font-bold">
        <span className="text-amber-300 truncate">
          🖌️ {isChinese ? (gridMode === 'mi' ? 'Bảng 米字格' : 'Bảng 田字格') : 'Bảng Viết Tay'}
        </span>
        <span className="text-slate-300 shrink-0">
          <strong className="text-cyan-300">{strokes.length}</strong> nét
          {isChinese && totalStrokes > 0 && chars.length === 1 ? ` / ${totalStrokes}` : ''}
        </span>
      </div>

      {/* Character tabs when word has multiple characters (strokes preserved per tab!) */}
      {chars.length > 1 && chars.length <= 8 && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          {chars.map((ch, i) => {
            const hasInk = (strokesByChar[i] || []).length > 0;
            return (
              <button
                key={`${ch}_${i}`}
                type="button"
                onClick={() => setCharIdx(i)}
                className={`relative px-2 py-1 rounded-lg text-[11px] font-black border cursor-pointer touch-manipulation ${
                  charIdx === i
                    ? 'bg-amber-400 text-slate-950 border-amber-200'
                    : hasInk
                      ? 'bg-emerald-500/20 text-emerald-100 border-emerald-400/45'
                      : 'bg-white/10 text-slate-300 border-white/15'
                }`}
              >
                {revealTrace || showGhost ? ch : `Ô ${i + 1}`}
                {hasInk && charIdx !== i && (
                  <span className="ml-1 inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 align-middle" />
                )}
              </button>
            );
          })}
        </div>
      )}

      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-[196px] h-[196px] sm:w-[216px] sm:h-[216px] rounded-2xl border-2 border-amber-400/55 bg-[#120e24] touch-none cursor-crosshair shadow-inner"
      />

      <div className="grid grid-cols-3 gap-1.5 w-full">
        <button
          type="button"
          onClick={() => setShowGhost((g) => !g)}
          className={`px-2 py-1.5 rounded-lg text-[10.5px] font-bold border cursor-pointer touch-manipulation ${
            showGhost
              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
              : 'bg-white/10 border-white/15 text-slate-300'
          }`}
        >
          {showGhost ? '👁️ Ẩn mẫu' : '👁️ Nét mờ'}
        </button>
        <button
          type="button"
          onClick={undoStroke}
          disabled={strokes.length === 0}
          className="px-2 py-1.5 rounded-lg text-[10.5px] font-bold bg-white/10 hover:bg-white/20 text-slate-200 disabled:opacity-35 cursor-pointer touch-manipulation"
        >
          ↩ Hoàn tác
        </button>
        <button
          type="button"
          onClick={clearChar}
          disabled={strokes.length === 0}
          className="px-2 py-1.5 rounded-lg text-[10.5px] font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 disabled:opacity-35 cursor-pointer touch-manipulation"
        >
          🗑 Xóa
        </button>
      </div>

      <div className="flex items-center justify-between gap-2 w-full pt-0.5">
        <div className="flex items-center gap-1.5">
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={`Mực ${c.label}`}
              aria-label={`Mực ${c.label}`}
              onClick={() => setInkHex(c.hex)}
              className={`w-5 h-5 rounded-full border-2 cursor-pointer transition-transform ${
                inkHex === c.hex ? 'border-white scale-110' : 'border-white/25'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setBrushThick((v) => !v)}
            className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-black text-slate-200 cursor-pointer"
            title="Đổi độ dày nét bút"
          >
            {brushThick ? 'Nét đậm' : 'Nét vừa'}
          </button>
          <button
            type="button"
            onClick={() => setGridMode((g) => (g === 'mi' ? 'tian' : 'mi'))}
            className="px-2 py-0.5 rounded-md bg-white/10 border border-white/15 text-[10px] font-black text-amber-200 cursor-pointer"
            title="Chuyển lưới 米字格 / 田字格"
          >
            {gridMode === 'mi' ? '米' : '田'}
          </button>
        </div>
      </div>
    </div>
  );
}
