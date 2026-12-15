import React, { useRef, useState, useEffect, useCallback } from 'react';

const INK_COLORS = [
  { id: 'gold', label: 'Vàng Kim', hex: '#fbbf24' },
  { id: 'cyan', label: 'Ngọc Lam', hex: '#22d3ee' },
  { id: 'pink', label: 'Hồng Đào', hex: '#f472b6' }
];

/**
 * Lightweight, 60-FPS HTML5 Canvas practice pad styled as a traditional
 * Chinese Mi-Zi-Ge (米字格) writing grid for both Hanzi & English letters.
 */
export default function HanziScratchPad({ targetText = '', isChinese = true, totalStrokes = 0, revealTrace = false }) {
  const chars = Array.from(String(targetText || '').trim()).filter((c) => c.trim().length > 0);
  const [charIdx, setCharIdx] = useState(0);
  const [showGhost, setShowGhost] = useState(Boolean(revealTrace));
  const [inkHex, setInkHex] = useState(INK_COLORS[0].hex);
  const [strokes, setStrokes] = useState([]); // array of point arrays
  const canvasRef = useRef(null);
  const drawingRef = useRef(false);
  const currentStrokeRef = useRef([]);

  const activeChar = chars[charIdx] || chars[0] || '';

  useEffect(() => {
    setCharIdx(0);
    setStrokes([]);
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
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Draw Mi-Zi-Ge (米字格) guide lines
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 5]);
      ctx.beginPath();
      ctx.moveTo(w / 2, 0);
      ctx.lineTo(w / 2, h);
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.moveTo(0, 0);
      ctx.lineTo(w, h);
      ctx.moveTo(w, 0);
      ctx.lineTo(0, h);
      ctx.stroke();
      ctx.restore();

      // Ghost trace character (only when user enables hint or after answer revealed)
      if (showGhost && activeChar) {
        ctx.save();
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.font = `bold ${isChinese ? Math.round(w * 0.7) : Math.round(w * 0.62)}px "Noto Sans SC", "Microsoft YaHei", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(activeChar, w / 2, h / 2 + 4);
        ctx.restore();
      }

      // Render saved + active strokes smoothly
      const all = activeStroke ? [...strokeList, { color: inkHex, pts: activeStroke }] : strokeList;
      for (const st of all) {
        if (!st.pts || st.pts.length < 2) continue;
        ctx.save();
        ctx.strokeStyle = st.color || inkHex;
        ctx.lineWidth = isChinese ? 7 : 6;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(st.pts[0].x, st.pts[0].y);
        for (let i = 1; i < st.pts.length; i += 1) {
          ctx.lineTo(st.pts[i].x, st.pts[i].y);
        }
        ctx.stroke();
        ctx.restore();
      }
    },
    [showGhost, activeChar, isChinese, inkHex]
  );

  useEffect(() => {
    redraw(strokes);
  }, [strokes, redraw]);

  const getPoint = (e) => {
    const canvas = canvasRef.current;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY
    };
  };

  const handlePointerDown = (e) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    currentStrokeRef.current = [getPoint(e)];
  };

  const handlePointerMove = (e) => {
    if (!drawingRef.current) return;
    currentStrokeRef.current.push(getPoint(e));
    redraw(strokes, currentStrokeRef.current);
  };

  const handlePointerUp = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    if (currentStrokeRef.current.length >= 2) {
      setStrokes((prev) => [...prev, { color: inkHex, pts: [...currentStrokeRef.current] }]);
    }
    currentStrokeRef.current = [];
  };

  return (
    <div className="rounded-2xl border border-amber-400/35 bg-slate-950/85 p-3 flex flex-col items-center gap-2.5">
      <div className="w-full flex items-center justify-between gap-2 text-[11px] font-bold">
        <span className="text-amber-300">
          🖌️ {isChinese ? 'Bảng Tập Viết 米字格' : 'Bảng Luyện Viết Tay'}
        </span>
        <span className="text-slate-300">
          Đã vẽ: <strong className="text-cyan-300">{strokes.length}</strong> nét
          {isChinese && totalStrokes > 0 && chars.length === 1 ? ` / ${totalStrokes}` : ''}
        </span>
      </div>

      {/* Character tabs when word has multiple characters */}
      {chars.length > 1 && chars.length <= 6 && (
        <div className="flex flex-wrap items-center justify-center gap-1">
          {chars.map((ch, i) => (
            <button
              key={`${ch}_${i}`}
              type="button"
              onClick={() => {
                setCharIdx(i);
                setStrokes([]);
              }}
              className={`px-2 py-0.5 rounded-lg text-xs font-black border cursor-pointer ${
                charIdx === i
                  ? 'bg-amber-500 text-slate-950 border-amber-300'
                  : 'bg-white/10 text-slate-300 border-white/15'
              }`}
            >
              Chữ {i + 1}{revealTrace || showGhost ? `: ${ch}` : ''}
            </button>
          ))}
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={210}
        height={210}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerLeave={handlePointerUp}
        className="w-[180px] h-[180px] sm:w-[205px] sm:h-[205px] rounded-2xl border-2 border-amber-400/50 bg-[#120e24] touch-none cursor-crosshair shadow-inner"
      />

      <div className="flex flex-wrap items-center justify-center gap-1.5 w-full">
        <button
          type="button"
          onClick={() => setShowGhost((g) => !g)}
          className={`px-2 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
            showGhost
              ? 'bg-amber-500/25 border-amber-400 text-amber-200'
              : 'bg-white/10 border-white/15 text-slate-300'
          }`}
        >
          {showGhost ? '👁️ Ẩn nét mẫu' : '👁️ Hiện nét mờ'}
        </button>
        <button
          type="button"
          onClick={() => setStrokes((prev) => prev.slice(0, -1))}
          disabled={strokes.length === 0}
          className="px-2 py-1 rounded-lg text-[11px] font-bold bg-white/10 hover:bg-white/20 text-slate-200 disabled:opacity-35 cursor-pointer"
        >
          ↩ Hoàn tác
        </button>
        <button
          type="button"
          onClick={() => setStrokes([])}
          disabled={strokes.length === 0}
          className="px-2 py-1 rounded-lg text-[11px] font-bold bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 disabled:opacity-35 cursor-pointer"
        >
          🗑 Xóa
        </button>
        <div className="flex items-center gap-1 ml-1">
          {INK_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              title={`Mực ${c.label}`}
              onClick={() => setInkHex(c.hex)}
              className={`w-4 h-4 rounded-full border cursor-pointer ${
                inkHex === c.hex ? 'border-white scale-110' : 'border-white/30'
              }`}
              style={{ backgroundColor: c.hex }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
