import { memo, useState, useRef, useEffect, useCallback } from 'react';
import {
  Pencil,
  Highlighter,
  Eraser,
  Minus,
  ArrowUpRight,
  Square,
  Circle,
  Type,
  StickyNote,
  Sparkles,
  Undo2,
  Trash2,
  Download,
  Plus,
  ChevronLeft,
  ChevronRight,
  Lock,
  Unlock,
  Crosshair
} from 'lucide-react';
import { useZoomClassroom } from '../contexts/ZoomClassroomContext.jsx';

const COLORS = [
  '#0f172a',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#10b981',
  '#06b6d4',
  '#3b82f6',
  '#8b5cf6',
  '#ec4899',
  '#ffffff'
];

const STAMPS = ['⭐', '✅', '❌', '💡', '❤️', '👏'];

const TEMPLATES = [
  { id: 'plain', label: 'Trắng trơn', icon: '⬜' },
  { id: 'ruled', label: 'Kẻ dòng Anh', icon: '📝' },
  { id: 'grid', label: 'Ô vuông Toán', icon: '📐' },
  { id: 'tianzige', label: 'Ô Mễ Hán Tự', icon: '🀄' },
  { id: 'chalkboard', label: 'Bảng đen phấn', icon: '🏫' }
];

const TOOLS = [
  { id: 'pen', label: 'Bút viết', Icon: Pencil },
  { id: 'highlighter', label: 'Dạ quang', Icon: Highlighter },
  { id: 'laser', label: 'Laser chỉ bài', Icon: Crosshair },
  { id: 'line', label: 'Đường thẳng', Icon: Minus },
  { id: 'arrow', label: 'Mũi tên', Icon: ArrowUpRight },
  { id: 'rect', label: 'Hình chữ nhật', Icon: Square },
  { id: 'circle', label: 'Hình tròn', Icon: Circle },
  { id: 'text', label: 'Gõ chữ A', Icon: Type },
  { id: 'sticky', label: 'Nhãn dán', Icon: StickyNote },
  { id: 'stamp', label: 'Tem sao', Icon: Sparkles },
  { id: 'eraser', label: 'Tẩy xóa', Icon: Eraser }
];

function drawTemplateBackground(ctx, w, h, template) {
  const isChalk = template === 'chalkboard';
  ctx.fillStyle = isChalk ? '#122620' : '#ffffff';
  ctx.fillRect(0, 0, w, h);

  if (template === 'ruled') {
    const gap = Math.max(26, Math.round(h / 14));
    ctx.strokeStyle = 'rgba(59, 130, 246, 0.22)';
    ctx.lineWidth = 1;
    for (let y = gap; y < h; y += gap) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.35)';
    ctx.beginPath();
    ctx.moveTo(Math.round(w * 0.08), 0);
    ctx.lineTo(Math.round(w * 0.08), h);
    ctx.stroke();
  } else if (template === 'grid') {
    const cell = Math.max(24, Math.round(Math.min(w, h) / 16));
    ctx.strokeStyle = 'rgba(100, 116, 139, 0.22)';
    ctx.lineWidth = 1;
    for (let x = cell; x < w; x += cell) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke();
    }
    for (let y = cell; y < h; y += cell) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  } else if (template === 'tianzige') {
    const box = Math.max(72, Math.min(120, Math.round(Math.min(w, h) / 4.2)));
    const cols = Math.max(2, Math.floor((w - 24) / box));
    const rows = Math.max(2, Math.floor((h - 24) / box));
    const offsetX = Math.round((w - cols * box) / 2);
    const offsetY = Math.round((h - rows * box) / 2);
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const bx = offsetX + c * box;
        const by = offsetY + r * box;
        ctx.strokeStyle = 'rgba(225, 29, 72, 0.55)';
        ctx.lineWidth = 1.4;
        ctx.setLineDash([]);
        ctx.strokeRect(bx, by, box, box);

        ctx.strokeStyle = 'rgba(225, 29, 72, 0.26)';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(bx + box / 2, by); ctx.lineTo(bx + box / 2, by + box);
        ctx.moveTo(bx, by + box / 2); ctx.lineTo(bx + box, by + box / 2);
        ctx.moveTo(bx, by); ctx.lineTo(bx + box, by + box);
        ctx.moveTo(bx + box, by); ctx.lineTo(bx, by + box);
        ctx.stroke();
      }
    }
    ctx.setLineDash([]);
  } else if (isChalk) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    const gap = Math.max(30, Math.round(h / 12));
    for (let y = gap; y < h; y += gap) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
    }
  }
}

function drawSingleStroke(ctx, stroke, w, h, template) {
  if (!stroke) return;
  const tool = stroke.tool || 'pen';
  const color = stroke.color || (template === 'chalkboard' ? '#ffffff' : '#0f172a');
  const baseWidth = Math.max(1.5, Number(stroke.size) || 4) * Math.max(0.75, Math.min(1.5, w / 900));

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (tool === 'pen' || tool === 'highlighter' || tool === 'eraser' || tool === 'laser') {
    const pts = Array.isArray(stroke.points) ? stroke.points : [];
    if (pts.length === 0) { ctx.restore(); return; }
    if (tool === 'highlighter') {
      ctx.globalAlpha = 0.34;
      ctx.strokeStyle = color;
      ctx.lineWidth = baseWidth * 3.8;
    } else if (tool === 'eraser') {
      ctx.strokeStyle = template === 'chalkboard' ? '#122620' : '#ffffff';
      ctx.lineWidth = baseWidth * 4.2;
    } else if (tool === 'laser') {
      ctx.strokeStyle = '#fb7185';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = 12;
      ctx.lineWidth = Math.max(4, baseWidth * 1.3);
    } else {
      ctx.strokeStyle = color;
      ctx.lineWidth = baseWidth;
    }

    ctx.beginPath();
    ctx.moveTo(pts[0].x * w, pts[0].y * h);
    if (pts.length === 1) {
      ctx.lineTo(pts[0].x * w + 0.5, pts[0].y * h + 0.5);
    } else {
      for (let i = 1; i < pts.length - 1; i += 1) {
        const mx = ((pts[i].x + pts[i + 1].x) / 2) * w;
        const my = ((pts[i].y + pts[i + 1].y) / 2) * h;
        ctx.quadraticCurveTo(pts[i].x * w, pts[i].y * h, mx, my);
      }
      const last = pts[pts.length - 1];
      ctx.lineTo(last.x * w, last.y * h);
    }
    ctx.stroke();

    if (tool === 'laser') {
      const tip = pts[pts.length - 1];
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(tip.x * w, tip.y * h, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (tool === 'line' || tool === 'arrow') {
    const x1 = (stroke.x1 || 0) * w;
    const y1 = (stroke.y1 || 0) * h;
    const x2 = (stroke.x2 || 0) * w;
    const y2 = (stroke.y2 || 0) * h;
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = baseWidth;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    if (tool === 'arrow') {
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const headLen = Math.max(12, baseWidth * 3.4);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - headLen * Math.cos(angle - Math.PI / 6), y2 - headLen * Math.sin(angle - Math.PI / 6));
      ctx.lineTo(x2 - headLen * Math.cos(angle + Math.PI / 6), y2 - headLen * Math.sin(angle + Math.PI / 6));
      ctx.closePath();
      ctx.fill();
    }
  } else if (tool === 'rect') {
    const x = Math.min(stroke.x1 || 0, stroke.x2 || 0) * w;
    const y = Math.min(stroke.y1 || 0, stroke.y2 || 0) * h;
    const rw = Math.abs((stroke.x2 || 0) - (stroke.x1 || 0)) * w;
    const rh = Math.abs((stroke.y2 || 0) - (stroke.y1 || 0)) * h;
    ctx.strokeStyle = color;
    ctx.lineWidth = baseWidth;
    ctx.strokeRect(x, y, rw, rh);
  } else if (tool === 'circle') {
    const cx = (((stroke.x1 || 0) + (stroke.x2 || 0)) / 2) * w;
    const cy = (((stroke.y1 || 0) + (stroke.y2 || 0)) / 2) * h;
    const rx = Math.max(2, Math.abs((stroke.x2 || 0) - (stroke.x1 || 0)) * w / 2);
    const ry = Math.max(2, Math.abs((stroke.y2 || 0) - (stroke.y1 || 0)) * h / 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = baseWidth;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else if (tool === 'text' && stroke.text) {
    const fontSize = Math.max(16, Math.round((Number(stroke.size) || 4) * 4.5 * Math.max(0.8, w / 900)));
    ctx.font = `700 ${fontSize}px system-ui, -apple-system, sans-serif`;
    ctx.fillStyle = color;
    ctx.textBaseline = 'top';
    const lines = String(stroke.text).split('\n');
    const sx = (stroke.x1 || 0) * w;
    const sy = (stroke.y1 || 0) * h;
    lines.forEach((line, idx) => {
      ctx.fillText(line, sx, sy + idx * (fontSize * 1.25));
    });
  } else if (tool === 'sticky' && stroke.text) {
    const sx = (stroke.x1 || 0) * w;
    const sy = (stroke.y1 || 0) * h;
    const cardW = Math.min(240, Math.max(150, w * 0.24));
    const lines = String(stroke.text).split('\n').slice(0, 6);
    const lineH = 20;
    const cardH = Math.max(66, 28 + lines.length * lineH);
    ctx.fillStyle = stroke.bgColor || '#fef08a';
    ctx.strokeStyle = '#ca8a04';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(sx, sy, cardW, cardH, 12);
    else ctx.rect(sx, sy, cardW, cardH);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#1e293b';
    ctx.font = '700 13px system-ui, -apple-system, sans-serif';
    ctx.textBaseline = 'top';
    lines.forEach((line, idx) => {
      ctx.fillText(line.slice(0, 34), sx + 12, sy + 12 + idx * lineH);
    });
  } else if (tool === 'stamp' && stroke.stamp) {
    const stampSize = Math.max(28, Math.round((Number(stroke.size) || 4) * 7.5));
    ctx.font = `${stampSize}px system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(stroke.stamp, (stroke.x1 || 0) * w, (stroke.y1 || 0) * h);
  }

  ctx.restore();
}

export const ZoomWhiteboardCanvas = memo(function ZoomWhiteboardCanvas({ compact = false }) {
  const {
    canHost,
    zoomState,
    whiteboard,
    emitWhiteboardStroke,
    undoWhiteboard,
    clearWhiteboardPage,
    addWhiteboardPage,
    selectWhiteboardPage,
    setWhiteboardTemplate,
    toggleStudentDrawPermission,
    subscribeLaserStrokes
  } = useZoomClassroom();

  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const [canvasDim, setCanvasDim] = useState({ w: 800, h: 460 });
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState('#0f172a');
  const [size, setSize] = useState(4);
  const [selectedStamp, setSelectedStamp] = useState('⭐');
  const [draftStroke, setDraftStroke] = useState(null);
  const [laserStrokes, setLaserStrokes] = useState([]);
  const [textPopover, setTextPopover] = useState(null); // { x, y, mode: 'text'|'sticky', value: '' }

  const drawingRef = useRef(false);
  const draftRef = useRef(null);

  const activePage = whiteboard?.pages?.[whiteboard.activePageIndex] || { id: 'p1', name: 'Trang 1', template: 'plain', strokes: [] };
  const canDraw = Boolean(canHost || zoomState.allowStudentDraw);

  // Auto-switch ink color when flipping to/from Chalkboard
  useEffect(() => {
    if (activePage.template === 'chalkboard' && color === '#0f172a') {
      setColor('#ffffff');
    } else if (activePage.template !== 'chalkboard' && color === '#ffffff') {
      setColor('#0f172a');
    }
  }, [activePage.template, color]);

  // Subscribe to remote laser trails (auto-fade after 1.6s)
  useEffect(() => {
    return subscribeLaserStrokes((stroke) => {
      const lid = `lz_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`;
      setLaserStrokes((prev) => [...prev.slice(-6), { ...stroke, _lid: lid }]);
      setTimeout(() => {
        setLaserStrokes((prev) => prev.filter((item) => item._lid !== lid));
      }, 1500);
    });
  }, [subscribeLaserStrokes]);

  // Responsive canvas sizing
  useEffect(() => {
    const el = wrapRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 40 || rect.height < 40) return;
      setCanvasDim({ w: Math.round(rect.width), h: Math.round(rect.height) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Render whiteboard canvas whenever strokes, draft, template, laser, or size changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const { w, h } = canvasDim;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    drawTemplateBackground(ctx, w, h, activePage.template || 'plain');

    for (const s of activePage.strokes || []) {
      drawSingleStroke(ctx, s, w, h, activePage.template || 'plain');
    }
    if (draftStroke) {
      drawSingleStroke(ctx, draftStroke, w, h, activePage.template || 'plain');
    }
    for (const lz of laserStrokes) {
      drawSingleStroke(ctx, lz, w, h, activePage.template || 'plain');
    }
  }, [activePage, canvasDim, draftStroke, laserStrokes]);

  const getNormalizedPt = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / Math.max(1, rect.height)));
    return { x: Number(x.toFixed(4)), y: Number(y.toFixed(4)) };
  }, []);

  const handlePointerDown = useCallback((e) => {
    if (!canDraw) return;
    e.preventDefault();
    const pt = getNormalizedPt(e);

    if (tool === 'text' || tool === 'sticky') {
      setTextPopover({ x: pt.x, y: pt.y, mode: tool, value: '' });
      return;
    }
    if (tool === 'stamp') {
      emitWhiteboardStroke({ tool: 'stamp', stamp: selectedStamp, size, x1: pt.x, y1: pt.y });
      return;
    }

    e.currentTarget.setPointerCapture?.(e.pointerId);
    drawingRef.current = true;
    const initial =
      tool === 'pen' || tool === 'highlighter' || tool === 'eraser' || tool === 'laser'
        ? { tool, color, size, points: [pt] }
        : { tool, color, size, x1: pt.x, y1: pt.y, x2: pt.x, y2: pt.y };
    draftRef.current = initial;
    setDraftStroke(initial);
  }, [canDraw, color, emitWhiteboardStroke, getNormalizedPt, selectedStamp, size, tool]);

  const handlePointerMove = useCallback((e) => {
    if (!drawingRef.current || !draftRef.current) return;
    e.preventDefault();
    const pt = getNormalizedPt(e);
    const cur = draftRef.current;
    if (cur.points) {
      const last = cur.points[cur.points.length - 1];
      if (last && Math.hypot(pt.x - last.x, pt.y - last.y) < 0.0025) return;
      const next = { ...cur, points: [...cur.points.slice(-260), pt] };
      draftRef.current = next;
      setDraftStroke(next);
    } else {
      const next = { ...cur, x2: pt.x, y2: pt.y };
      draftRef.current = next;
      setDraftStroke(next);
    }
  }, [getNormalizedPt]);

  const finishDrawing = useCallback(() => {
    if (!drawingRef.current || !draftRef.current) return;
    drawingRef.current = false;
    const finalStroke = draftRef.current;
    draftRef.current = null;
    setDraftStroke(null);
    if (finalStroke.tool === 'laser') {
      const lid = `lzl_${Date.now()}`;
      setLaserStrokes((prev) => [...prev.slice(-6), { ...finalStroke, _lid: lid }]);
      setTimeout(() => {
        setLaserStrokes((prev) => prev.filter((item) => item._lid !== lid));
      }, 1500);
    }
    emitWhiteboardStroke(finalStroke);
  }, [emitWhiteboardStroke]);

  const commitTextPopover = useCallback(() => {
    if (!textPopover || !textPopover.value.trim()) {
      setTextPopover(null);
      return;
    }
    emitWhiteboardStroke({
      tool: textPopover.mode,
      text: textPopover.value.trim().slice(0, 220),
      color,
      bgColor: '#fef08a',
      size,
      x1: textPopover.x,
      y1: textPopover.y
    });
    setTextPopover(null);
  }, [color, emitWhiteboardStroke, size, textPopover]);

  const handleExportPng = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `bang-trang-zoom-trang-${(whiteboard?.activePageIndex || 0) + 1}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }, [whiteboard?.activePageIndex]);

  return (
    <div data-zoom-whiteboard="true" className="flex flex-col h-full min-h-[280px] rounded-2xl border border-cyan-400/30 bg-slate-950/95 overflow-hidden">
      {/* Top Whiteboard Toolbar */}
      <div className="px-2.5 py-2 border-b border-white/10 bg-slate-900/95 flex flex-wrap items-center justify-between gap-2">
        {/* Tools strip */}
        <div className="flex items-center gap-1 flex-wrap">
          {TOOLS.map(({ id, label, Icon }) => {
            const active = tool === id;
            return (
              <button
                key={id}
                type="button"
                disabled={!canDraw}
                onClick={() => setTool(id)}
                title={label}
                className={`h-8 px-2 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-40 ${
                  active
                    ? 'bg-cyan-400 text-slate-950 border-cyan-200 shadow'
                    : 'bg-slate-950/80 border-white/10 text-slate-300 hover:text-white hover:border-cyan-400/45'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                {!compact && <span className="hidden xl:inline">{label}</span>}
              </button>
            );
          })}
        </div>

        {/* Right: Pages + Host Student-Draw Lock + Actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          {/* Page navigator */}
          <div className="inline-flex items-center gap-1 px-1.5 py-1 rounded-xl bg-slate-950 border border-white/10 text-[11px] font-black text-slate-200">
            <button
              type="button"
              disabled={!canHost || whiteboard.activePageIndex <= 0}
              onClick={() => selectWhiteboardPage(whiteboard.activePageIndex - 1)}
              className="p-0.5 rounded hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              title="Trang trước"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <span className="px-1 font-mono-code text-cyan-200">
              {whiteboard.activePageIndex + 1}/{whiteboard.pages.length}
            </span>
            <button
              type="button"
              disabled={!canHost || whiteboard.activePageIndex >= whiteboard.pages.length - 1}
              onClick={() => selectWhiteboardPage(whiteboard.activePageIndex + 1)}
              className="p-0.5 rounded hover:bg-white/10 disabled:opacity-35 cursor-pointer"
              title="Trang sau"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
            {canHost && (
              <button
                type="button"
                disabled={whiteboard.pages.length >= 15}
                onClick={() => addWhiteboardPage(activePage.template || 'plain')}
                className="ml-0.5 px-1.5 py-0.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/35 text-cyan-200 inline-flex items-center gap-0.5 cursor-pointer disabled:opacity-35"
                title="Thêm trang bảng trắng mới"
              >
                <Plus className="h-3 w-3" />
                <span className="hidden sm:inline">Trang</span>
              </button>
            )}
          </div>

          {canHost && (
            <button
              type="button"
              data-zoom-wb-student-draw-toggle="true"
              onClick={toggleStudentDrawPermission}
              className={`h-8 px-2.5 rounded-xl border text-[11px] font-black inline-flex items-center gap-1 cursor-pointer transition ${
                zoomState.allowStudentDraw
                  ? 'bg-emerald-500/25 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-950 border-white/15 text-slate-300 hover:text-white'
              }`}
              title="Bật/Tắt quyền cho học viên cùng viết lên bảng trắng"
            >
              {zoomState.allowStudentDraw ? <Unlock className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{zoomState.allowStudentDraw ? 'HV được vẽ' : 'Chỉ GV vẽ'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!canDraw}
            onClick={undoWhiteboard}
            className="h-8 w-8 rounded-xl bg-slate-950 border border-white/15 text-slate-200 hover:text-white inline-flex items-center justify-center cursor-pointer disabled:opacity-35"
            title="Hoàn tác nét vừa vẽ"
          >
            <Undo2 className="h-3.5 w-3.5" />
          </button>

          {canHost && (
            <button
              type="button"
              onClick={clearWhiteboardPage}
              className="h-8 w-8 rounded-xl bg-rose-950/60 border border-rose-400/35 text-rose-200 hover:bg-rose-600 hover:text-white inline-flex items-center justify-center cursor-pointer"
              title="Xóa sạch trang hiện tại"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={handleExportPng}
            className="h-8 px-2 rounded-xl bg-indigo-500/25 border border-indigo-400/45 text-indigo-100 hover:bg-indigo-500/40 text-[11px] font-black inline-flex items-center gap-1 cursor-pointer"
            title="Tải ảnh bảng trắng về máy (.png)"
          >
            <Download className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Lưu ảnh</span>
          </button>
        </div>
      </div>

      {/* Sub-bar: Colors, Stroke Width, Stamps & Board Templates */}
      <div className="px-2.5 py-1.5 border-b border-white/10 bg-slate-950 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Palette */}
          <div className="flex items-center gap-1">
            {COLORS.map((c) => (
              <button
                key={c}
                type="button"
                disabled={!canDraw}
                onClick={() => setColor(c)}
                style={{ backgroundColor: c }}
                className={`h-5 w-5 rounded-full border-2 transition cursor-pointer ${
                  color === c ? 'border-cyan-300 scale-115 shadow' : 'border-slate-600 hover:scale-105'
                }`}
                aria-label={`Chọn màu ${c}`}
              />
            ))}
          </div>

          {/* Width */}
          <div className="flex items-center gap-1 pl-2 border-l border-white/10">
            {[2, 4, 7, 12].map((sz) => (
              <button
                key={sz}
                type="button"
                disabled={!canDraw}
                onClick={() => setSize(sz)}
                className={`h-6 w-6 rounded-lg border inline-flex items-center justify-center cursor-pointer ${
                  size === sz ? 'bg-cyan-500/25 border-cyan-300' : 'bg-slate-900 border-white/10'
                }`}
                title={`Độ dày nét ${sz}px`}
              >
                <span
                  className="rounded-full bg-white block"
                  style={{ width: Math.min(14, sz + 2), height: Math.min(14, sz + 2) }}
                />
              </button>
            ))}
          </div>

          {/* Stamps when stamp tool selected */}
          {tool === 'stamp' && (
            <div className="flex items-center gap-1 pl-2 border-l border-white/10">
              {STAMPS.map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setSelectedStamp(st)}
                  className={`h-6 w-6 rounded-lg border text-sm inline-flex items-center justify-center cursor-pointer ${
                    selectedStamp === st ? 'bg-amber-400/30 border-amber-300' : 'bg-slate-900 border-white/10'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Board Templates (Host switches live for whole class) */}
        <div className="flex items-center gap-1 flex-wrap">
          {TEMPLATES.map((tpl) => {
            const active = (activePage.template || 'plain') === tpl.id;
            return (
              <button
                key={tpl.id}
                type="button"
                disabled={!canHost}
                onClick={() => setWhiteboardTemplate(tpl.id)}
                className={`px-2 py-0.5 rounded-lg border text-[10.5px] font-bold inline-flex items-center gap-1 transition cursor-pointer disabled:opacity-55 ${
                  active
                    ? 'bg-pink-500/25 border-pink-300 text-pink-100'
                    : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white'
                }`}
                title={canHost ? `Đổi nền bảng: ${tpl.label}` : `Nền bảng: ${tpl.label}`}
              >
                <span>{tpl.icon}</span>
                <span className="hidden sm:inline">{tpl.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Drawing Surface */}
      <div ref={wrapRef} className="relative flex-1 w-full min-h-[220px] select-none overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishDrawing}
          onPointerCancel={finishDrawing}
          className={`w-full h-full block touch-none ${canDraw ? 'cursor-crosshair' : 'cursor-default'}`}
        />

        {!canDraw && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-slate-950/90 border border-amber-400/40 text-amber-200 text-[11px] font-black pointer-events-none shadow-lg whitespace-nowrap">
            👀 Chế độ xem bảng trực tiếp • Đợi Giáo viên mở quyền vẽ chung
          </div>
        )}

        {/* Floating Text / Sticky Input Popover */}
        {textPopover && (
          <div
            style={{
              left: `${Math.min(72, Math.max(4, textPopover.x * 100))}%`,
              top: `${Math.min(70, Math.max(4, textPopover.y * 100))}%`
            }}
            className="absolute z-20 w-56 rounded-2xl border-2 border-cyan-400 bg-slate-950 p-2.5 shadow-2xl space-y-2"
          >
            <div className="text-[11px] font-black text-cyan-200">
              {textPopover.mode === 'sticky' ? '📌 Nhãn dán trên bảng' : '✍️ Nhập chữ lên bảng'}
            </div>
            <textarea
              autoFocus
              rows={2}
              value={textPopover.value}
              onChange={(e) => setTextPopover((p) => (p ? { ...p, value: e.target.value } : null))}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitTextPopover();
                } else if (e.key === 'Escape') {
                  setTextPopover(null);
                }
              }}
              placeholder="Gõ tiếng Việt, Anh hoặc Hán tự..."
              className="w-full px-2 py-1.5 rounded-xl bg-slate-900 border border-white/15 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
            <div className="flex items-center justify-end gap-1.5">
              <button
                type="button"
                onClick={() => setTextPopover(null)}
                className="px-2.5 py-1 rounded-lg bg-slate-800 text-slate-300 text-[11px] font-bold cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={commitTextPopover}
                className="px-2.5 py-1 rounded-lg bg-cyan-400 text-slate-950 text-[11px] font-black cursor-pointer"
              >
                Đặt lên bảng
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
});

export default ZoomWhiteboardCanvas;
