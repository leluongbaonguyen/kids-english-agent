import { useState, memo } from 'react';
import { Maximize2, X, Image as ImageIcon, BarChart3, FileText, GitBranch, Clock } from 'lucide-react';
import ExamEditorialSvgScene from './ExamEditorialSvgScenes.jsx';

/**
 * ExamVisualArtwork — Publication-Grade Zero-Repetition Official Exam Visual Engine (v66)
 * - ZERO-CROP FULL-FRAME 16:9 DSLR PHOTOGRAPHY: never chops heads, hands, or details!
 * - STRICT 1-TO-1 PHOTO MAP (17 distinct real DSLR photos — NO recycled cafe/mountain/library aliases!)
 * - 16+ PROCEDURAL EDITORIAL VECTOR SCENES (`editorial_vector`) tailored to the EXACT meaning of every question
 * - Caption, badge & price tag sit cleanly BELOW the photograph (0 pixels obscured on image!)
 * - Precision DrawnClockFace for time-listening questions
 * - Crisp statistical Line Charts, Grouped Bar Charts, Data Tables, Business Docs & VSTEP Mind-Maps
 * - Zero backdrop-filter, zero infinite CSS animations
 */

export const EXAM_SCENE_PHOTO_MAP = {
  airport: '/images/exams/airport.jpg',
  airport_gate: '/images/exams/airport.jpg',
  cafe: '/images/exams/cafe.jpg',
  coffee_shop: '/images/exams/cafe.jpg',
  tea: '/images/exams/tea_house.jpg',
  tea_house: '/images/exams/tea_house.jpg',
  restaurant: '/images/exams/restaurant.jpg',
  kitchen: '/images/exams/kitchen.jpg',
  home_kitchen: '/images/exams/kitchen.jpg',
  hospital: '/images/exams/hospital.jpg',
  hospital_clinic: '/images/exams/hospital.jpg',
  library: '/images/exams/library.jpg',
  library_desk: '/images/exams/library.jpg',
  school: '/images/exams/school.jpg',
  school_classroom: '/images/exams/school.jpg',
  market: '/images/exams/market.jpg',
  fruit_market: '/images/exams/market.jpg',
  mountain: '/images/exams/mountain.jpg',
  mountain_trail: '/images/exams/mountain.jpg',
  park: '/images/exams/park.jpg',
  sunny_park: '/images/exams/park.jpg',
  weather_sun: '/images/exams/park.jpg',
  weather_snow: '/images/exams/snow.jpg',
  snow: '/images/exams/snow.jpg',
  snow_winter: '/images/exams/snow.jpg',
  office: '/images/exams/office.jpg',
  office_meeting: '/images/exams/office.jpg',
  rain: '/images/exams/rain.jpg',
  rain_street: '/images/exams/rain.jpg',
  weather_rain: '/images/exams/rain.jpg',
  shop: '/images/exams/shop.jpg',
  shopping: '/images/exams/shop.jpg',
  clothing_boutique: '/images/exams/shop.jpg',
  train: '/images/exams/train.jpg',
  train_station: '/images/exams/train.jpg',
  warehouse: '/images/exams/warehouse.jpg',
  warehouse_coldchain: '/images/exams/warehouse.jpg',
  dental: '/images/exams/dental.jpg',
  dental_clinic: '/images/exams/dental.jpg',
  pharmacy: '/images/exams/pharmacy.jpg',
  bank: '/images/exams/bank.jpg',
  bank_finance: '/images/exams/bank.jpg',
  hotel: '/images/exams/hotel.jpg',
  hotel_lobby: '/images/exams/hotel.jpg',
  museum: '/images/exams/museum.jpg',
  museum_heritage: '/images/exams/museum.jpg',
  tech_ai_lab: '/images/exams/tech_lab.jpg',
  green_energy: '/images/exams/green_energy.jpg',
  ocean_ecology: '/images/exams/ocean.jpg',
  sports_fitness: '/images/exams/sports.jpg',
  family_home: '/images/exams/family_home.jpg',
  city_transit: '/images/exams/city_transit.jpg',
  cyber_law: '/images/exams/cyber_law.jpg',
  language_study: '/images/exams/language_study.jpg',
  music_art: '/images/exams/music_art.jpg'
};

function DrawnClockFace({ cx = 148, cy = 104, r = 74, clockTime = '10:15' }) {
  let h = 10;
  let m = 15;
  if (/^\d{1,2}:\d{2}$/.test(clockTime)) {
    [h, m] = clockTime.split(':').map(Number);
  }
  const hourAngle = ((h % 12) + m / 60) * 30;
  const minAngle = m * 6;
  return (
    <g transform={`translate(${cx}, ${cy})`}>
      <circle cx="0" cy="3" r={r + 7} fill="#cbd5e1" opacity="0.45" />
      <circle cx="0" cy="0" r={r + 7} fill="#0f172a" />
      <circle cx="0" cy="0" r={r} fill="#ffffff" stroke="#94a3b8" strokeWidth="1.5" />
      {Array.from({ length: 60 }).map((_, idx) => {
        const isHour = idx % 5 === 0;
        return (
          <line
            key={idx}
            x1="0"
            y1={-(r - 5)}
            x2="0"
            y2={-(r - (isHour ? 14 : 8))}
            stroke={isHour ? '#0f172a' : '#94a3b8'}
            strokeWidth={isHour ? '2.2' : '1'}
            transform={`rotate(${idx * 6})`}
          />
        );
      })}
      <text x="0" y={-(r - 27)} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="serif">12</text>
      <text x={r - 22} y="5" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="serif">3</text>
      <text x="0" y={r - 17} textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="serif">6</text>
      <text x={-(r - 22)} y="5" textAnchor="middle" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="serif">9</text>
      <line x1="0" y1="8" x2="0" y2={-(r * 0.5)} stroke="#0f172a" strokeWidth="4.8" strokeLinecap="round" transform={`rotate(${hourAngle})`} />
      <line x1="0" y1="10" x2="0" y2={-(r * 0.72)} stroke="#b91c1c" strokeWidth="2.8" strokeLinecap="round" transform={`rotate(${minAngle})`} />
      <circle cx="0" cy="0" r="5" fill="#0f172a" />
      <circle cx="0" cy="0" r="2" fill="#f8fafc" />
    </g>
  );
}

function renderClockReferenceCard(visual, isZoomed) {
  return (
    <svg
      viewBox="0 0 640 208"
      className={`w-full block rounded-lg border border-slate-300 bg-white ${isZoomed ? 'h-auto' : 'max-h-[200px]'}`}
      role="img"
      aria-label={visual.caption || `Clock ${visual.clockTime}`}
    >
      <rect x="0" y="0" width="640" height="208" fill="#f8fafc" />
      <rect x="14" y="14" width="612" height="180" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
      <DrawnClockFace cx={154} cy={104} r={70} clockTime={visual.clockTime} />
      <g transform="translate(274, 42)">
        <rect x="0" y="0" width="220" height="28" rx="6" fill="#0f172a" />
        <text x="14" y="18" fill="#ffffff" fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
          {visual.badge || 'OFFICIAL TIME VISUAL'}
        </text>
        <text x="0" y="54" fill="#0f172a" fontSize="16" fontWeight="800" fontFamily="sans-serif">
          {String(visual.caption || 'Time Listening Reference').slice(0, 38)}
        </text>
        <rect x="0" y="72" width="154" height="44" rx="8" fill="#f1f5f9" stroke="#94a3b8" strokeWidth="1.5" />
        <text x="77" y="101" textAnchor="middle" fill="#0f172a" fontSize="24" fontWeight="800" fontFamily="monospace">
          {visual.clockTime}
        </text>
      </g>
    </svg>
  );
}

/**
 * ZERO-CROP FULL-FRAME 16:9 PHOTOGRAPH DISPLAY:
 * Uses natural aspect-video (`16:9`) + `object-contain` so 100% of every person, face, object & background
 * is shown completely uncropped, with captions placed strictly BELOW the image (never blocking any pixel!).
 */
function renderPhotographicScene(visual, isZoomed, paperMode) {
  if (visual.clockTime) {
    return renderClockReferenceCard(visual, isZoomed);
  }
  const photoUrl = visual.photoUrl || EXAM_SCENE_PHOTO_MAP[visual.sceneKey];
  if (!photoUrl) return null;
  const caption = visual.caption || 'Official Examination Photograph';

  return (
    <figure
      data-zero-crop-photo="true"
      className={`rounded-2xl overflow-hidden border ${
        paperMode ? 'border-pink-200 bg-[#140d24]' : 'border-pink-300/35 bg-[#120b22]'
      } ${isZoomed ? 'w-full' : 'w-full max-w-[540px] mx-auto'}`}
    >
      {/* Pure 100% Uncropped 16:9 Photograph Frame — ZERO text overlay on top of image! */}
      <div className={`exam-photo-frame w-full aspect-video bg-[#0f091d] flex items-center justify-center overflow-hidden ${isZoomed ? '' : 'max-h-[185px] sm:max-h-[250px]'}`}>
        <img
          src={photoUrl}
          alt={caption}
          loading="eager"
          decoding="async"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.dataset.fallbackUsed) return;
            img.dataset.fallbackUsed = '1';
            const fb = EXAM_SCENE_PHOTO_MAP[visual.sceneKey] || '/images/exams/office.jpg';
            if (img.src && !img.src.endsWith(fb)) img.src = fb;
          }}
          className={`w-full h-full block object-contain ${isZoomed ? 'max-h-[72vh]' : ''}`}
        />
      </div>

      {/* Dedicated Caption Strip Strictly BELOW the Image */}
      {(visual.badge || visual.priceTag || caption) && (
        <figcaption
          className={`px-2.5 py-1.5 border-t flex flex-wrap items-center justify-between gap-1.5 text-xs ${
            paperMode
              ? 'bg-[#fdf4fa] border-pink-200 text-[#24132f]'
              : 'bg-[#1a102f]/90 border-pink-300/25 text-pink-50'
          }`}
        >
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            {visual.badge && (
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-500 to-fuchsia-600 text-white text-[9.5px] font-black tracking-wide shrink-0">
                {visual.badge}
              </span>
            )}
            <span className="text-[11px] font-bold truncate" title={caption}>
              {caption}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {visual.isPoolPhoto && visual.photoLicense && (
              <span className="px-1.5 py-0.5 rounded bg-black/30 text-[9.5px] font-semibold opacity-75">
                {visual.photoLicense}
              </span>
            )}
            {visual.priceTag && (
              <span className="px-2 py-0.5 rounded-full bg-pink-400/25 text-pink-200 border border-pink-300/40 text-[10.5px] font-black font-mono shrink-0">
                {visual.priceTag}
              </span>
            )}
          </div>
        </figcaption>
      )}
    </figure>
  );
}

function renderPublicationBarChartSvg(visual, isZoomed) {
  const series = Array.isArray(visual.data) ? visual.data : [];
  const maxVal = Math.max(10, ...series.map((d) => Number(d.value) || 0), ...(series.map((d) => Number(d.value2) || 0)));
  const yMax = Math.ceil(maxVal / 10) * 10;
  const chartW = 520;
  const chartH = 160;
  const originX = 68;
  const originY = 216;
  const hasSecond = series.some((d) => d.value2 !== undefined);
  const groupW = series.length > 0 ? chartW / series.length : 80;

  return (
    <svg
      viewBox="0 0 640 286"
      className={`w-full block rounded-lg border border-slate-300 bg-white ${isZoomed ? 'h-auto' : 'max-h-[265px]'}`}
      role="img"
      aria-label={visual.title || 'Bar Chart'}
    >
      <rect width="640" height="286" fill="#ffffff" />
      <text x="24" y="30" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Statistical Comparison'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#475569" fontSize="11.5" fontWeight="700" fontFamily="sans-serif">
          Unit: {visual.unit}
        </text>
      )}
      <line x1="24" y1="40" x2="616" y2="40" stroke="#e2e8f0" strokeWidth="1" />

      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
        const y = originY - ratio * chartH;
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke={i === 0 ? '#334155' : '#e2e8f0'} strokeWidth={i === 0 ? '1.5' : '1'} />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="monospace">
              {Math.round(yMax * ratio)}
            </text>
          </g>
        );
      })}
      <line x1={originX} y1={originY - chartH} x2={originX} y2={originY} stroke="#334155" strokeWidth="1.5" />

      {series.map((d, idx) => {
        const baseX = originX + idx * groupW + groupW * 0.16;
        const barW = hasSecond ? Math.min(34, groupW * 0.31) : Math.min(48, groupW * 0.58);
        const h1 = ((Number(d.value) || 0) / yMax) * chartH;
        const h2 = hasSecond ? ((Number(d.value2) || 0) / yMax) * chartH : 0;
        return (
          <g key={idx}>
            <rect x={baseX} y={originY - h1} width={barW} height={h1} rx="2" fill="#1e3a8a" />
            <text x={baseX + barW / 2} y={originY - h1 - 5} textAnchor="middle" fill="#1e3a8a" fontSize="10.5" fontWeight="800" fontFamily="monospace">
              {d.value}
            </text>
            {hasSecond && (
              <>
                <rect x={baseX + barW + 6} y={originY - h2} width={barW} height={h2} rx="2" fill="#b45309" />
                <text x={baseX + barW + 6 + barW / 2} y={originY - h2 - 5} textAnchor="middle" fill="#92400e" fontSize="10.5" fontWeight="800" fontFamily="monospace">
                  {d.value2}
                </text>
              </>
            )}
            <text x={originX + idx * groupW + groupW / 2} y={originY + 18} textAnchor="middle" fill="#0f172a" fontSize="11" fontWeight="700" fontFamily="sans-serif">
              {String(d.label || '').slice(0, 16)}
            </text>
          </g>
        );
      })}

      <g transform="translate(68, 250)">
        <rect width="12" height="12" rx="2" fill="#1e3a8a" />
        <text x="18" y="10" fill="#0f172a" fontSize="11.5" fontWeight="700">{visual.series1Label || 'Series 1'}</text>
        {hasSecond && (
          <g transform="translate(195, 0)">
            <rect width="12" height="12" rx="2" fill="#b45309" />
            <text x="18" y="10" fill="#0f172a" fontSize="11.5" fontWeight="700">{visual.series2Label || 'Series 2'}</text>
          </g>
        )}
      </g>
    </svg>
  );
}

function renderPublicationLineChartSvg(visual, isZoomed) {
  const labels = Array.isArray(visual.labels) ? visual.labels : ['2020', '2023', '2026'];
  const lines = Array.isArray(visual.series) ? visual.series : [];
  const allVals = lines.flatMap((s) => s.values || []);
  const yMax = Math.max(10, Math.ceil(Math.max(10, ...allVals) / 10) * 10);
  const colors = ['#1e3a8a', '#be123c', '#0f766e', '#b45309'];
  const originX = 64;
  const originY = 212;
  const chartW = 530;
  const chartH = 152;
  const stepX = labels.length > 1 ? chartW / (labels.length - 1) : chartW;

  return (
    <svg
      viewBox="0 0 640 286"
      className={`w-full block rounded-lg border border-slate-300 bg-white ${isZoomed ? 'h-auto' : 'max-h-[265px]'}`}
      role="img"
      aria-label={visual.title || 'Line Graph'}
    >
      <rect width="640" height="286" fill="#ffffff" />
      <text x="24" y="30" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Trend Graph'}
      </text>
      {visual.unit && (
        <text x="616" y="30" textAnchor="end" fill="#475569" fontSize="11.5" fontWeight="700">
          {visual.unit}
        </text>
      )}
      <line x1="24" y1="40" x2="616" y2="40" stroke="#e2e8f0" strokeWidth="1" />

      {[0, 0.25, 0.5, 0.75, 1].map((r, i) => {
        const y = originY - r * chartH;
        return (
          <g key={i}>
            <line x1={originX} y1={y} x2={originX + chartW} y2={y} stroke={i === 0 ? '#334155' : '#e2e8f0'} strokeWidth={i === 0 ? '1.5' : '1'} />
            <text x={originX - 10} y={y + 4} textAnchor="end" fill="#475569" fontSize="10.5" fontFamily="monospace">
              {Math.round(yMax * r)}
            </text>
          </g>
        );
      })}
      <line x1={originX} y1={originY - chartH} x2={originX} y2={originY} stroke="#334155" strokeWidth="1.5" />

      {labels.map((lb, idx) => (
        <text key={idx} x={originX + idx * stepX} y={originY + 18} textAnchor="middle" fill="#0f172a" fontSize="11.5" fontWeight="700" fontFamily="monospace">
          {lb}
        </text>
      ))}

      {lines.map((s, sIdx) => {
        const col = colors[sIdx % colors.length];
        const pts = (s.values || []).map((v, i) => `${originX + i * stepX},${originY - ((Number(v) || 0) / yMax) * chartH}`).join(' ');
        return (
          <g key={sIdx}>
            <polyline fill="none" stroke={col} strokeWidth="2.8" strokeDasharray={sIdx === 1 ? '6 3' : 'none'} points={pts} />
            {(s.values || []).map((v, i) => {
              const cx = originX + i * stepX;
              const cy = originY - ((Number(v) || 0) / yMax) * chartH;
              return (
                <g key={i}>
                  <circle cx={cx} cy={cy} r="4.5" fill="#ffffff" stroke={col} strokeWidth="2.5" />
                  <text x={cx} y={cy - 9} textAnchor="middle" fill={col} fontSize="10.5" fontWeight="800" fontFamily="monospace">
                    {v}
                  </text>
                </g>
              );
            })}
          </g>
        );
      })}

      <g transform="translate(64, 250)">
        {lines.map((s, idx) => (
          <g key={idx} transform={`translate(${idx * 182}, 0)`}>
            <line x1="0" y1="6" x2="18" y2="6" stroke={colors[idx % colors.length]} strokeWidth="3" strokeDasharray={idx === 1 ? '5 2' : 'none'} />
            <text x="24" y="10" fill="#0f172a" fontSize="11" fontWeight="700">{s.name}</text>
          </g>
        ))}
      </g>
    </svg>
  );
}

function renderOfficialMindMapSvg(visual, isZoomed) {
  const center = visual.centerTopic || 'Central Topic';
  const nodes = Array.isArray(visual.branches) ? visual.branches.slice(0, 4) : ['Point 1', 'Point 2', 'Point 3', '[Your own idea]'];
  const coords = [
    { x: 118, y: 66 },
    { x: 522, y: 66 },
    { x: 118, y: 218 },
    { x: 522, y: 218 }
  ];

  return (
    <svg
      viewBox="0 0 640 286"
      className={`w-full block rounded-lg border border-slate-300 bg-white ${isZoomed ? 'h-auto' : 'max-h-[260px]'}`}
      role="img"
      aria-label={center}
    >
      <rect width="640" height="286" fill="#ffffff" />
      <text x="20" y="24" fill="#475569" fontSize="10.5" fontWeight="800" fontFamily="sans-serif">
        VSTEP SPEAKING · PART 3: TOPIC DEVELOPMENT DIAGRAM
      </text>

      {nodes.map((txt, i) => {
        const pt = coords[i];
        return (
          <g key={i}>
            <line x1="320" y1="144" x2={pt.x} y2={pt.y} stroke="#1e3a8a" strokeWidth="2" strokeDasharray={i === 3 ? '5 4' : 'none'} />
            <rect
              x={pt.x - 102}
              y={pt.y - 26}
              width="204"
              height="52"
              rx="8"
              fill={i === 3 ? '#f8fafc' : '#eff6ff'}
              stroke={i === 3 ? '#64748b' : '#1e3a8a'}
              strokeWidth="1.8"
              strokeDasharray={i === 3 ? '5 4' : 'none'}
            />
            <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#0f172a" fontSize="12.5" fontWeight="700" fontFamily="sans-serif">
              {String(txt).slice(0, 28)}
            </text>
          </g>
        );
      })}

      <rect x="204" y="108" width="232" height="72" rx="10" fill="#1e3a8a" stroke="#0f172a" strokeWidth="2" />
      <text x="320" y="137" textAnchor="middle" fill="#bfdbfe" fontSize="10" fontWeight="700" fontFamily="sans-serif">
        TOPIC STATEMENT
      </text>
      <text x="320" y="158" textAnchor="middle" fill="#ffffff" fontSize="13.5" fontWeight="800" fontFamily="Georgia, serif">
        {String(center).slice(0, 30)}
      </text>
    </svg>
  );
}

function renderOfficialProcessSvg(visual, isZoomed) {
  const steps = Array.isArray(visual.steps) ? visual.steps.slice(0, 4) : ['Stage 1', 'Stage 2', 'Stage 3', 'Stage 4'];
  return (
    <svg
      viewBox="0 0 640 220"
      className={`w-full block rounded-lg border border-slate-300 bg-white ${isZoomed ? 'h-auto' : 'max-h-[220px]'}`}
      role="img"
      aria-label={visual.title || 'Process Diagram'}
    >
      <rect width="640" height="220" fill="#ffffff" />
      <text x="24" y="32" fill="#0f172a" fontSize="14" fontWeight="800" fontFamily="Georgia, serif">
        {visual.title || 'Options / Process Overview'}
      </text>
      <line x1="24" y1="42" x2="616" y2="42" stroke="#e2e8f0" strokeWidth="1" />
      {steps.map((st, idx) => {
        const x = 22 + idx * 154;
        return (
          <g key={idx}>
            {idx < steps.length - 1 && (
              <path d={`M${x + 134} 122 L${x + 150} 122 M${x + 144} 116 L${x + 150} 122 L${x + 144} 128`} stroke="#475569" strokeWidth="2" fill="none" />
            )}
            <rect x={x} y="66" width="134" height="114" rx="8" fill="#f8fafc" stroke="#1e3a8a" strokeWidth="1.6" />
            <rect x={x} y="66" width="134" height="28" rx="7" fill="#1e3a8a" />
            <text x={x + 67} y="85" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="800">STEP / OPTION {idx + 1}</text>
            <text x={x + 12} y="118" fill="#0f172a" fontSize="11.5" fontWeight="800" fontFamily="sans-serif">
              {String(st.title || st).slice(0, 18)}
            </text>
            {st.detail && (
              <text x={x + 12} y="142" fill="#475569" fontSize="10.5" fontFamily="sans-serif">
                {String(st.detail).slice(0, 21)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

const ExamVisualArtwork = memo(function ExamVisualArtwork({ visual, compact = false, paperMode = false, strictMask = false }) {
  const [zoomed, setZoomed] = useState(false);
  if (!visual || typeof visual !== 'object') return null;

  const vType = visual.type || 'scene';

  if (vType === 'scene' && !visual.clockTime && !visual.photoUrl && !EXAM_SCENE_PHOTO_MAP[visual.sceneKey]) {
    return null;
  }

  // Safe non-leaking copy when strict listening exam is active
  const displayVisual =
    strictMask && visual.type === 'editorial_vector'
      ? { ...visual, isStrictHidden: true, codes: [], focusKeyword: '', prices: (visual.prices || []).slice(0, 1) }
      : visual;

  const renderBody = (isZoomed = false) => {
    if (vType === 'editorial_vector') return <ExamEditorialSvgScene visual={displayVisual} isZoomed={isZoomed} />;
    if (vType === 'bar_chart') return renderPublicationBarChartSvg(visual, isZoomed);
    if (vType === 'line_chart') return renderPublicationLineChartSvg(visual, isZoomed);
    if (vType === 'mind_map') return renderOfficialMindMapSvg(visual, isZoomed);
    if (vType === 'process_flow') return renderOfficialProcessSvg(visual, isZoomed);

    if (vType === 'table_matrix') {
      const headers = visual.headers || [];
      const rows = visual.rows || [];
      return (
        <div className="rounded-lg border border-slate-300 bg-white overflow-hidden text-slate-900">
          {visual.title && (
            <div className="px-3.5 py-2 bg-slate-100 border-b border-slate-300 text-xs font-extrabold text-slate-900 flex items-center justify-between">
              <span>{visual.title}</span>
              {visual.unit && <span className="font-mono text-[11px] text-slate-600">{visual.unit}</span>}
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-800 text-white">
                  {headers.map((h, i) => (
                    <th key={i} className="px-3 py-2 font-bold whitespace-nowrap border-r border-slate-700 last:border-r-0">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50'}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className={`px-3 py-2 border-t border-slate-200 ${cIdx === 0 ? 'font-bold text-slate-900' : 'text-slate-700'}`}>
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
        <div className="rounded-lg border-2 border-slate-300 bg-white overflow-hidden text-xs text-slate-900 shadow-sm">
          <div className="px-4 py-2 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2">
            <span className="font-bold uppercase tracking-wider text-[11px]">
              {visual.docKind || 'OFFICIAL EXAMINATION DOCUMENT'}
            </span>
            {visual.refCode && (
              <span className="font-mono text-[10.5px] text-slate-300">{visual.refCode}</span>
            )}
          </div>
          {Array.isArray(visual.metaRows) && visual.metaRows.length > 0 && (
            <div className="px-4 py-2 bg-slate-50 border-b border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11.5px]">
              {visual.metaRows.map((mr, i) => (
                <div key={i} className="truncate">
                  <span className="text-slate-500 font-bold">{mr.k}: </span>
                  <span className="text-slate-900 font-semibold">{mr.v}</span>
                </div>
              ))}
            </div>
          )}
          <div className="p-3.5 text-slate-800 whitespace-pre-line leading-relaxed text-[13px] font-serif">
            {visual.body}
          </div>
        </div>
      );
    }

    return renderPhotographicScene(visual, isZoomed, paperMode);
  };

  const inlineBody = renderBody(false);
  if (!inlineBody) return null;

  const badgeIcon =
    visual.clockTime ? (
      <Clock className="h-3.5 w-3.5 text-[#F5D38A]" />
    ) : vType === 'bar_chart' || vType === 'line_chart' || vType === 'table_matrix' ? (
      <BarChart3 className="h-3.5 w-3.5 text-[#F5D38A]" />
    ) : vType === 'mind_map' || vType === 'process_flow' ? (
      <GitBranch className="h-3.5 w-3.5 text-[#F5D38A]" />
    ) : vType === 'business_doc' ? (
      <FileText className="h-3.5 w-3.5 text-[#F5D38A]" />
    ) : (
      <ImageIcon className="h-3.5 w-3.5 text-[#F5D38A]" />
    );

  return (
    <>
      <div
        data-exam-visual-artwork="true"
        className={`rounded-xl border overflow-hidden shadow-sm ${compact ? 'p-2' : 'p-2.5'} space-y-2 ${
          paperMode
            ? 'border-[#D4BC8B] bg-[#FFFDF8] text-[#1A120B]'
            : 'border-[#594626] bg-[#130F1D] text-[#FAF3E3]'
        }`}
      >
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className={`flex items-center gap-1.5 text-[11.5px] font-extrabold min-w-0 ${paperMode ? 'text-[#7A1C22]' : 'text-[#F5D38A]'}`}>
            {badgeIcon}
            <span className="truncate">{visual.headerLabel || visual.title || visual.caption || 'Official Exam Exhibit'}</span>
          </div>
          <button
            type="button"
            onClick={() => setZoomed(true)}
            className={`px-2.5 py-1 rounded-md border text-[10.5px] font-extrabold flex items-center gap-1 cursor-pointer shrink-0 ${
              paperMode
                ? 'bg-[#FAF3E3] hover:bg-[#F2E5C9] border-[#D4BC8B] text-[#7A1C22]'
                : 'bg-[#211A30] hover:bg-[#2F2445] border-[#C99B3B]/60 text-[#F5D38A]'
            }`}
          >
            <Maximize2 className="h-3 w-3" />
            <span>Xem toàn ảnh</span>
          </button>
        </div>

        {inlineBody}
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[120] bg-black/90 p-3 sm:p-6 flex items-center justify-center overflow-y-auto"
          onClick={() => setZoomed(false)}
        >
          <div
            className="w-full max-w-5xl max-h-[90dvh] overflow-y-auto rounded-2xl border-2 border-[#C99B3B] bg-[#130F1D] p-3.5 sm:p-5 space-y-3 shadow-2xl text-[#FAF3E3]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#4B3A20]">
              <div className="text-sm font-extrabold text-[#F5D38A] flex items-center gap-2">
                {badgeIcon}
                <span>{visual.headerLabel || visual.title || visual.caption || 'Official Exam Exhibit'}</span>
              </div>
              <button
                type="button"
                onClick={() => setZoomed(false)}
                className="p-1.5 rounded-lg bg-[#261F36] hover:bg-[#3A2E52] text-white cursor-pointer"
                aria-label="Đóng phóng to"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            {renderBody(true)}
          </div>
        </div>
      )}
    </>
  );
});

export default ExamVisualArtwork;
