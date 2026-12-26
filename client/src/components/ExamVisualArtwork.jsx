import { useState, memo } from 'react';
import { Maximize2, X, Image as ImageIcon, BarChart3, FileText, GitBranch } from 'lucide-react';

/**
 * ExamVisualArtwork — High-Definition Vector Illustration, Chart, Photo, Document & Mind-Map Renderer
 * for HSK 1–9 (CTI 3.0), IELTS (Academic/General), TOEIC (Parts 1 & 7), and VSTEP (Speaking Part 3).
 *
 * 100% deterministic inline SVG + typographic artifacts:
 * - Zero broken external URLs, instant offline PWA rendering, ultra-crisp Retina/4K sharpness
 * - Supports click-to-zoom lightbox inspection on mobile & desktop
 * - Zero backdrop-filter, zero infinite CSS loops
 */

const SCENE_PALETTES = {
  hospital: { bg1: '#0f2942', bg2: '#134e6f', accent: '#38bdf8', badge: '🏥 Bệnh Viện · 医院', icon: '🩺', label: 'Phòng Khám & Bác Sĩ' },
  school: { bg1: '#1e1b4b', bg2: '#312e81', accent: '#fbbf24', badge: '🏫 Trường Học · 学校', icon: '📚', label: 'Phòng Học & Sách Tiếng Trung' },
  cafe: { bg1: '#2e1a12', bg2: '#5c2d16', accent: '#f59e0b', badge: '☕ Trà & Cà Phê · 茶馆', icon: '🍵', label: 'Quán Trà Nóng & Cà Phê' },
  train: { bg1: '#0c2340', bg2: '#1d4ed8', accent: '#22d3ee', badge: '🚄 Tàu Cao Tốc · 高铁', icon: '🚄', label: 'Nhà Ga Tàu Cao Tốc Hiện Đại' },
  kitchen: { bg1: '#2d1b2e', bg2: '#7c2d12', accent: '#fb923c', badge: '🍳 Gia Đình · 厨房', icon: '🥘', label: 'Bữa Tối Ấm Cúng Tại Nhà' },
  weather_snow: { bg1: '#0f172a', bg2: '#1e3a5f', accent: '#bae6fd', badge: '❄️ Thời Tiết · 下大雪', icon: '⛄', label: 'Mùa Đông Tuyết Rơi Trắng Xóa' },
  weather_rain: { bg1: '#0f172a', bg2: '#1e293b', accent: '#60a5fa', badge: '🌧️ Thời Tiết · 下雨', icon: '☂️', label: 'Trời Mưa Mang Theo Ô' },
  weather_sun: { bg1: '#422006', bg2: '#9a3412', accent: '#fde047', badge: '☀️ Thời Tiết · 晴天', icon: '☀️', label: 'Nắng Ấm Ngoài Trời' },
  market: { bg1: '#14332a', bg2: '#065f46', accent: '#34d399', badge: '🍉 Siêu Thị · 水果店', icon: '🧺', label: 'Gian Hàng Hoa Quả Tươi' },
  library: { bg1: '#1c1936', bg2: '#3b1d5e', accent: '#c084fc', badge: '📖 Thư Viện · 图书馆', icon: '🏛️', label: 'Không Gian Đọc Sách Yên Tĩnh' },
  mountain: { bg1: '#0d2b24', bg2: '#14532d', accent: '#4ade80', badge: '⛰️ Leo Núi · 爬山', icon: '🥾', label: 'Dã Ngoại & Leo Núi Cuối Tuần' },
  office: { bg1: '#0f172a', bg2: '#1e293b', accent: '#38bdf8', badge: '💼 Văn Phòng · Office', icon: '💻', label: 'Conference & Workspace Briefing' },
  airport: { bg1: '#0c1e38', bg2: '#1e3a8a', accent: '#67e8f9', badge: '✈️ Sân Bay · Airport Gate', icon: '🛫', label: 'Departure Terminal & Check-In' },
  warehouse: { bg1: '#1f2937', bg2: '#374151', accent: '#fbbf24', badge: '📦 Kho Vận · Logistics', icon: '📋', label: 'Inventory & Supply Inspection' },
  restaurant: { bg1: '#311022', bg2: '#701a3c', accent: '#fb7185', badge: '🍜 Nhà Hàng · 饭馆', icon: '🥢', label: 'Ẩm Thực & Thực Đơn' },
  park: { bg1: '#0b2e1f', bg2: '#155e3b', accent: '#6ee7b7', badge: '🌳 Công Viên · 公园', icon: '🏃', label: 'Tập Thể Dục Buổi Sáng' },
  shopping: { bg1: '#2e1038', bg2: '#6b21a8', accent: '#f472b6', badge: '🛍️ Mua Sắm · 商店', icon: '👟', label: 'Cửa Hàng Thời Trang & Giảm Giá' },
  tech: { bg1: '#081b33', bg2: '#172554', accent: '#38bdf8', badge: '🤖 Công Nghệ · AI & Digital', icon: '🖥️', label: 'Innovation & Digital Workspace' }
};

function renderSceneIllustrationSvg(visual) {
  const pal = SCENE_PALETTES[visual.sceneKey] || SCENE_PALETTES.office;
  const clockTime = visual.clockTime || '';
  const priceTag = visual.priceTag || '';
  const elements = Array.isArray(visual.elements) ? visual.elements.slice(0, 4) : [];
  const caption = visual.caption || pal.label;

  // Parse clock hands if clockTime like "10:15" is provided
  let hourAngle = 300;
  let minAngle = 90;
  if (clockTime && /^\d{1,2}:\d{2}$/.test(clockTime)) {
    const [h, m] = clockTime.split(':').map(Number);
    hourAngle = ((h % 12) + m / 60) * 30;
    minAngle = m * 6;
  }

  return (
    <svg viewBox="0 0 640 280" className="w-full h-auto block rounded-xl" role="img" aria-label={caption}>
      <defs>
        <linearGradient id={`bg-${visual.sceneKey || 'def'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={pal.bg1} />
          <stop offset="100%" stopColor={pal.bg2} />
        </linearGradient>
      </defs>
      <rect width="640" height="280" rx="16" fill={`url(#bg-${visual.sceneKey || 'def'})`} />

      {/* Decorative horizon & architectural backdrop */}
      <circle cx="540" cy="68" r="56" fill={pal.accent} opacity="0.14" />
      <circle cx="96" cy="230" r="78" fill="#ffffff" opacity="0.05" />
      <path d="M0 218 Q180 184 360 210 T640 198 L640 280 L0 280 Z" fill="#020617" opacity="0.45" />

      {/* Camera / Editorial Corner Frame */}
      <path d="M18 36 L18 18 L36 18 M604 18 L622 18 L622 36 M18 244 L18 262 L36 262 M604 262 L622 262 L622 244" stroke={pal.accent} strokeWidth="2.5" fill="none" opacity="0.65" />

      {/* Top Tag Badge */}
      <rect x="28" y="24" width="228" height="30" rx="15" fill="#020617" opacity="0.72" stroke={pal.accent} strokeOpacity="0.55" />
      <text x="44" y="44" fill="#f8fafc" fontSize="13" fontWeight="800" fontFamily="sans-serif">
        {visual.badge || pal.badge}
      </text>

      {/* Optional Price / Metric Badge on Top Right */}
      {priceTag && (
        <g>
          <rect x="472" y="24" width="140" height="30" rx="15" fill="#f59e0b" />
          <text x="542" y="44" textAnchor="middle" fill="#020617" fontSize="13" fontWeight="900" fontFamily="monospace">
            {priceTag}
          </text>
        </g>
      )}

      {/* Center Focal Visual: Either Analog Clock or Editorial Scene Card */}
      {clockTime ? (
        <g transform="translate(132, 148)">
          <circle cx="0" cy="0" r="66" fill="#0f172a" stroke={pal.accent} strokeWidth="5" />
          <circle cx="0" cy="0" r="56" fill="#1e293b" />
          {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-50"
              x2="0"
              y2={deg % 90 === 0 ? '-40' : '-45'}
              stroke={deg % 90 === 0 ? '#fbbf24' : '#94a3b8'}
              strokeWidth={deg % 90 === 0 ? '3' : '1.5'}
              transform={`rotate(${deg})`}
            />
          ))}
          <line x1="0" y1="6" x2="0" y2="-30" stroke="#f8fafc" strokeWidth="4.5" strokeLinecap="round" transform={`rotate(${hourAngle})`} />
          <line x1="0" y1="8" x2="0" y2="-44" stroke={pal.accent} strokeWidth="3" strokeLinecap="round" transform={`rotate(${minAngle})`} />
          <circle cx="0" cy="0" r="5" fill="#fbbf24" />
        </g>
      ) : (
        <g transform="translate(128, 148)">
          <circle cx="0" cy="0" r="64" fill="#020617" opacity="0.58" stroke={pal.accent} strokeWidth="3" />
          <circle cx="0" cy="0" r="52" fill={pal.accent} opacity="0.16" />
          <text x="0" y="18" textAnchor="middle" fontSize="54">
            {visual.focalEmoji || pal.icon}
          </text>
        </g>
      )}

      {/* Right Scene Details / Visual Cues */}
      <g transform="translate(226, 84)">
        <text x="0" y="18" fill="#ffffff" fontSize="19" fontWeight="900" fontFamily="sans-serif">
          {caption.slice(0, 42)}
        </text>
        {visual.subCaption && (
          <text x="0" y="42" fill="#cbd5e1" fontSize="13" fontWeight="600" fontFamily="sans-serif">
            {String(visual.subCaption).slice(0, 58)}
          </text>
        )}

        {/* Structured Scene Elements Grid (2x2) */}
        {elements.map((el, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          return (
            <g key={idx} transform={`translate(${col * 194}, ${62 + row * 46})`}>
              <rect width="184" height="36" rx="10" fill="#020617" opacity="0.65" stroke={pal.accent} strokeOpacity="0.4" />
              <text x="12" y="23" fill="#f1f5f9" fontSize="12" fontWeight="700" fontFamily="sans-serif">
                {String(el).slice(0, 26)}
              </text>
            </g>
          );
        })}
      </g>

      {/* Bottom Watermark Strip */}
      <text x="28" y="256" fill="#94a3b8" fontSize="11" fontWeight="700" fontFamily="monospace">
        {visual.footerNote || 'OFFICIAL CBT VISUAL ILLUSTRATION · HIGH-CONTRAST STUDIO EDITION'}
      </text>
    </svg>
  );
}

function renderBarChartSvg(visual) {
  const series = Array.isArray(visual.data) ? visual.data : [];
  const maxVal = Math.max(10, ...series.map((d) => Number(d.value) || 0), ...(series.map((d) => Number(d.value2) || 0)));
  const yMax = Math.ceil(maxVal / 10) * 10;
  const chartW = 520;
  const chartH = 164;
  const originX = 68;
  const originY = 216;
  const hasSecond = series.some((d) => d.value2 !== undefined);
  const groupW = series.length > 0 ? chartW / series.length : 80;

  return (
    <svg viewBox="0 0 640 280" className="w-full h-auto block rounded-xl" role="img" aria-label={visual.title || 'Bar Chart'}>
      <rect width="640" height="280" rx="16" fill="#0b1224" />
      <text x="24" y="30" fill="#f8fafc" fontSize="14.5" fontWeight="900" fontFamily="sans-serif">
        {visual.title || 'Statistical Comparison Chart'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#38bdf8" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          Unit: {visual.unit}
        </text>
      )}

      {/* Horizontal Grid Lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
        const y = originY - ratio * chartH;
        const val = Math.round(yMax * ratio);
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke="#1e293b" strokeWidth="1.2" />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              {val}
            </text>
          </g>
        );
      })}

      {/* Bars */}
      {series.map((d, idx) => {
        const baseX = originX + idx * groupW + groupW * 0.16;
        const barW = hasSecond ? Math.min(34, groupW * 0.31) : Math.min(48, groupW * 0.58);
        const h1 = ((Number(d.value) || 0) / yMax) * chartH;
        const h2 = hasSecond ? ((Number(d.value2) || 0) / yMax) * chartH : 0;
        return (
          <g key={idx}>
            <rect x={baseX} y={originY - h1} width={barW} height={h1} rx="5" fill="#38bdf8" />
            <text x={baseX + barW / 2} y={originY - h1 - 5} textAnchor="middle" fill="#bae6fd" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              {d.value}
            </text>
            {hasSecond && (
              <>
                <rect x={baseX + barW + 6} y={originY - h2} width={barW} height={h2} rx="5" fill="#f59e0b" />
                <text x={baseX + barW + 6 + barW / 2} y={originY - h2 - 5} textAnchor="middle" fill="#fde68a" fontSize="10.5" fontWeight="800" fontFamily="monospace">
                  {d.value2}
                </text>
              </>
            )}
            <text x={originX + idx * groupW + groupW / 2} y={originY + 18} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              {String(d.label || '').slice(0, 14)}
            </text>
          </g>
        );
      })}

      {/* Legend */}
      <g transform="translate(68, 250)">
        <rect width="12" height="12" rx="3" fill="#38bdf8" />
        <text x="18" y="10" fill="#cbd5e1" fontSize="11" fontWeight="700">{visual.series1Label || 'Series A'}</text>
        {hasSecond && (
          <g transform="translate(180, 0)">
            <rect width="12" height="12" rx="3" fill="#f59e0b" />
            <text x="18" y="10" fill="#cbd5e1" fontSize="11" fontWeight="700">{visual.series2Label || 'Series B'}</text>
          </g>
        )}
      </g>
    </svg>
  );
}

function renderLineChartSvg(visual) {
  const labels = Array.isArray(visual.labels) ? visual.labels : ['2015', '2018', '2021', '2024', '2026'];
  const lines = Array.isArray(visual.series) ? visual.series : [];
  const allVals = lines.flatMap((s) => s.values || []);
  const yMax = Math.max(10, Math.ceil(Math.max(10, ...allVals) / 10) * 10);
  const colors = ['#38bdf8', '#f59e0b', '#34d399', '#f472b6'];
  const originX = 64;
  const originY = 212;
  const chartW = 530;
  const chartH = 156;
  const stepX = labels.length > 1 ? chartW / (labels.length - 1) : chartW;

  return (
    <svg viewBox="0 0 640 280" className="w-full h-auto block rounded-xl" role="img" aria-label={visual.title || 'Line Chart'}>
      <rect width="640" height="280" rx="16" fill="#0b1224" />
      <text x="24" y="30" fill="#f8fafc" fontSize="14.5" fontWeight="900" fontFamily="sans-serif">
        {visual.title || 'Trend Over Time'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#34d399" fontSize="11.5" fontWeight="800" fontFamily="monospace">
          {visual.unit}
        </text>
      )}

      {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
        const y = originY - r * chartH;
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke="#1e293b" strokeWidth="1.2" />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#94a3b8" fontSize="10.5" fontFamily="monospace">
              {Math.round(yMax * r)}
            </text>
          </g>
        );
      })}

      {labels.map((lb, idx) => (
        <text key={idx} x={originX + idx * stepX} y={originY + 18} textAnchor="middle" fill="#e2e8f0" fontSize="11" fontWeight="700" fontFamily="monospace">
          {lb}
        </text>
      ))}

      {lines.map((s, sIdx) => {
        const col = colors[sIdx % colors.length];
        const pts = (s.values || []).map((v, i) => `${originX + i * stepX},${originY - ((Number(v) || 0) / yMax) * chartH}`).join(' ');
        return (
          <g key={sIdx}>
            <polyline fill="none" stroke={col} strokeWidth="3" strokeLinejoin="round" points={pts} />
            {(s.values || []).map((v, i) => {
              const cx = originX + i * stepX;
              const cy = originY - ((Number(v) || 0) / yMax) * chartH;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#0b1224" stroke={col} strokeWidth="2.5" />
                  <text x={cx} y={cy - 9} textAnchor="middle" fill={col} fontSize="10" fontWeight="800" fontFamily="monospace">
                    {v}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <g transform="translate(64, 248)">
        {lines.map((s, idx) => (
          <g key={idx} transform={`translate(${idx * 175}, 0)`}>
            <rect width="14" height="4" y="4" rx="2" fill={colors[idx % colors.length]} />
            <text x="20" y="10" fill="#cbd5e1" fontSize="11" fontWeight="700">{s.name}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function renderMindMapSvg(visual) {
  const center = visual.centerTopic || 'Central Topic';
  const nodes = Array.isArray(visual.branches) ? visual.branches.slice(0, 4) : ['Point 1', 'Point 2', 'Point 3', 'Your own idea'];
  const coords = [
    { x: 118, y: 62, c: '#38bdf8' },
    { x: 522, y: 62, c: '#34d399' },
    { x: 118, y: 218, c: '#f59e0b' },
    { x: 522, y: 218, c: '#f472b6' }
  ];

  return (
    <svg viewBox="0 0 640 280" className="w-full h-auto block rounded-xl" role="img" aria-label={center}>
      <rect width="640" height="280" rx="16" fill="#0d1328" />
      <text x="20" y="24" fill="#94a3b8" fontSize="10.5" fontWeight="800" fontFamily="monospace">
        VSTEP SPEAKING PART 3 · OFFICIAL TOPIC DEVELOPMENT MIND-MAP
      </text>

      {nodes.map((txt, i) => {
        const pt = coords[i];
        return (
          <g key={i}>
            <line x1="320" y1="142" x2={pt.x} y2={pt.y} stroke={pt.c} strokeWidth="2.5" strokeDasharray={i === 3 ? '6 4' : 'none'} opacity="0.8" />
            <rect x={pt.x - 102} y={pt.y - 26} width="204" height="52" rx="14" fill="#131c38" stroke={pt.c} strokeWidth="2" />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#f8fafc" fontSize="12.5" fontWeight="800" fontFamily="sans-serif">
              {String(txt).slice(0, 28)}
            </text>
          </g>
        );
      })}

      {/* Center Hub */}
      <rect x="210" y="106" width="220" height="72" rx="18" fill="#1e1b4b" stroke="#fbbf24" strokeWidth="3" />
      <text x="320" y="138" textAnchor="middle" fill="#fde68a" fontSize="11" fontWeight="800" fontFamily="monospace">
        MAIN TOPIC
      </text>
      <text x="320" y="158" textAnchor="middle" fill="#ffffff" fontSize="13.5" fontWeight="900" fontFamily="sans-serif">
        {String(center).slice(0, 28)}
      </text>
    </svg>
  );
}

function renderProcessSvg(visual) {
  const steps = Array.isArray(visual.steps) ? visual.steps.slice(0, 4) : ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];
  const colors = ['#38bdf8', '#818cf8', '#34d399', '#f59e0b'];
  return (
    <svg viewBox="0 0 640 220" className="w-full h-auto block rounded-xl" role="img" aria-label={visual.title || 'Process Diagram'}>
      <rect width="640" height="220" rx="16" fill="#0b1224" />
      <text x="24" y="32" fill="#f8fafc" fontSize="14.5" fontWeight="900" fontFamily="sans-serif">
        {visual.title || 'Process Flow Diagram'}
      </text>
      {steps.map((st, idx) => {
        const x = 24 + idx * 154;
        const col = colors[idx % colors.length];
        return (
          <g key={idx}>
            {idx < steps.length - 1 && (
              <path d={`M${x + 132} 118 L${x + 150} 118`} stroke="#64748b" strokeWidth="2.5" markerEnd="none" />
            )}
            <rect x={x} y="66" width="132" height="106" rx="14" fill="#111c36" stroke={col} strokeWidth="2" />
            <circle cx={x + 24} cy="90" r="13" fill={col} />
            <text x={x + 24} y="94" textAnchor="middle" fill="#020617" fontSize="12" fontWeight="900">{idx + 1}</text>
            <text x={x + 12} y="124" fill="#ffffff" fontSize="11.5" fontWeight="800" fontFamily="sans-serif">
              {String(st.title || st).slice(0, 18)}
            </text>
            {st.detail && (
              <text x={x + 12} y="146" fill="#94a3b8" fontSize="10" fontWeight="600" fontFamily="sans-serif">
                {String(st.detail).slice(0, 21)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const ExamVisualArtwork = memo(function ExamVisualArtwork({ visual, compact = false }) {
  const [zoomed, setZoomed] = useState(false);
  if (!visual || typeof visual !== 'object') return null;

  const vType = visual.type || 'scene';

  const renderBody = () => {
    if (vType === 'bar_chart') return renderBarChartSvg(visual);
    if (vType === 'line_chart') return renderLineChartSvg(visual);
    if (vType === 'mind_map') return renderMindMapSvg(visual);
    if (vType === 'process_flow') return renderProcessSvg(visual);

    if (vType === 'table_matrix') {
      const headers = visual.headers || [];
      const rows = visual.rows || [];
      return (
        <div className="rounded-xl border border-cyan-400/30 bg-[#0b1224] overflow-hidden">
          {visual.title && (
            <div className="px-3.5 py-2 bg-slate-900/95 border-b border-white/10 text-xs font-black text-cyan-200 flex items-center justify-between">
              <span>📊 {visual.title}</span>
              {visual.unit && <span className="font-mono-code text-[10.5px] text-amber-300">{visual.unit}</span>}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-950/90 text-slate-300 border-b border-white/10">
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-black whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className="border-b border-white/5 text-slate-100">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-3 py-2 ${cIdx === 0 ? 'font-black text-white' : 'font-mono-code text-cyan-200'}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
    }

    if (vType === 'business_doc') {
      return (
        <div className="rounded-xl border border-amber-400/35 bg-[#0e1526] overflow-hidden text-xs">
          <div className="px-3.5 py-2 bg-gradient-to-r from-slate-900 to-[#1a1f3a] border-b border-white/10 flex flex-wrap items-center justify-between gap-2">
            <span className="font-black text-amber-300 uppercase tracking-wider text-[11px]">
              📄 {visual.docKind || 'OFFICIAL BUSINESS DOCUMENT'}
            </span>
            {visual.refCode && (
              <span className="font-mono-code text-[10px] text-slate-400">{visual.refCode}</span>
            )}
          </div>
          {Array.isArray(visual.metaRows) && visual.metaRows.length > 0 && (
            <div className="px-3.5 py-2 bg-slate-950/80 border-b border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-1 text-[11px]">
              {visual.metaRows.map((mr, i) => (
                <div key={i} className="truncate">
                  <span className="text-slate-400 font-bold">{mr.k}: </span>
                  <span className="text-white font-semibold">{mr.v}</span>
                </div>
              ))}
            </div>
          )}
          <div className="p-3.5 text-slate-100 whitespace-pre-line leading-relaxed font-medium">
            {visual.body}
          </div>
        </div>
      );
    }

    // Default: high-detail illustrated Scene / Photo / HSK Picture Card
    return renderSceneIllustrationSvg(visual);
  };

  const badgeIcon =
    vType === 'bar_chart' || vType === 'line_chart' || vType === 'table_matrix' ? (
      <BarChart3 className="h-3.5 w-3.5 text-cyan-300" />
    ) : vType === 'mind_map' || vType === 'process_flow' ? (
      <GitBranch className="h-3.5 w-3.5 text-amber-300" />
    ) : vType === 'business_doc' ? (
      <FileText className="h-3.5 w-3.5 text-amber-300" />
    ) : (
      <ImageIcon className="h-3.5 w-3.5 text-pink-300" />
    );

  return (
    <>
      <div
        data-exam-visual-artwork="true"
        className={`rounded-2xl border border-white/15 bg-slate-950/90 overflow-hidden shadow-lg ${compact ? 'p-2' : 'p-2.5 sm:p-3'} space-y-2`}
      >
        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5 text-[11px] font-black text-slate-200 min-w-0">
            {badgeIcon}
            <span className="truncate">{visual.headerLabel || visual.title || visual.caption || 'Hình Minh Họa & Dữ Liệu Đề Thi'}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className="px-2 py-0.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-white/10 text-[10px] font-black text-cyan-200 flex items-center gap-1 cursor-pointer shrink-0"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Phóng to</span>
          </button>
        </div>

        {renderBody()}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[120] bg-slate-950/92 p-4 sm:p-8 flex items-center justify-center"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-4xl rounded-3xl border border-amber-400/50 bg-[#0d1224] p-4 sm:p-6 space-y-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="text-sm font-black text-white flex items-center gap-2">
                {badgeIcon}
                <span>{visual.headerLabel || visual.title || visual.caption || 'Chi Tiết Hình Minh Họa'}</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500 text-white cursor-pointer"
                aria-label="Đóng phóng to"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderBody()}
          </div>
        </div>
      )}
    </>
  );
});

export default ExamVisualArtwork;
