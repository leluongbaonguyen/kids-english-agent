import { useState } from 'react';
import { RotateCw, Sparkles, CheckCircle2 } from 'lucide-react';

/**
 * BodyFatMapSvg.jsx — Interactive Kawaii Futuristic Anatomy Fat Heatmap (Front & Back, Male & Female)
 * Click directly on any of the 6 body zones to inspect fat %, mass, ideal measurements, exercises & tips.
 */
export default function BodyFatMapSvg({ gender = 'female', regionalData, bodyFatMethod = 'Deurenberg' }) {
  const [view, setView] = useState('front'); // 'front' | 'back'
  const [selectedId, setSelectedId] = useState('waist');
  const isMale = gender === 'male';

  const zones = regionalData?.zones || [];
  const byId = Object.fromEntries(zones.map((z) => [z.id, z]));
  const active = byId[selectedId] || regionalData?.topFocusZone || zones[0];
  const topFocus = regionalData?.topFocusZone;

  const zoneStyle = (id) => {
    const z = byId[id];
    const isSel = active?.id === id;
    const fill = z?.color || '#34d399';
    return {
      fill,
      fillOpacity: isSel ? 0.88 : 0.56,
      stroke: isSel ? '#ffffff' : fill,
      strokeWidth: isSel ? 2.6 : 1.4,
      filter: isSel ? `drop-shadow(0 0 10px ${z?.glow || 'rgba(255,255,255,0.8)'})` : `drop-shadow(0 0 4px ${z?.glow || 'rgba(0,0,0,0.2)'})`,
      cursor: 'pointer',
      transition: 'all 0.22s ease'
    };
  };

  return (
    <div className="studio-surface rounded-[26px] p-4 sm:p-5 border border-pink-300/25 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm sm:text-base font-black text-white flex items-center gap-1.5 font-heading">
            🧍 Bản Đồ Mỡ Cơ Thể Tương Tác ({isMale ? 'Dáng Nam' : 'Dáng Nữ'})
          </h3>
          <p className="text-[11px] text-slate-300">
            Bấm trực tiếp vào từng vùng trên hình người để xem chi tiết mỡ &amp; bài tập • Công thức:{' '}
            <strong className="text-cyan-300">{bodyFatMethod}</strong>
          </p>
        </div>

        <button
          type="button"
          onClick={() => setView((v) => (v === 'front' ? 'back' : 'front'))}
          className="px-3 py-1.5 rounded-xl bg-white/[0.08] hover:bg-pink-500/25 border border-pink-200/30 text-pink-100 text-xs font-black flex items-center gap-1.5 cursor-pointer transition active:scale-95"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>{view === 'front' ? 'Mặt Trước → Xoay Sau' : 'Mặt Sau → Xoay Trước'}</span>
        </button>
      </div>

      {/* Heat Legend */}
      <div className="flex flex-wrap items-center gap-2 text-[10.5px] font-bold">
        {[
          { label: 'Ít mỡ / Săn chắc', color: '#38bdf8' },
          { label: 'Chuẩn đẹp', color: '#34d399' },
          { label: 'Hơi tích mỡ', color: '#fbbf24' },
          { label: 'Tích mỡ rõ', color: '#fb923c' },
          { label: 'Tập trung cao', color: '#fb7185' }
        ].map((l) => (
          <span key={l.label} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/65 border border-white/10 text-slate-200">
            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: l.color }} />
            {l.label}
          </span>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Left: Interactive SVG Human Silhouette */}
        <div className="md:col-span-5 flex flex-col items-center justify-center rounded-3xl bg-slate-950/70 border border-white/10 p-4 relative overflow-hidden">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_42%,rgba(244,114,182,0.12),transparent_65%)]" />
          <div className="text-[10px] font-black uppercase tracking-widest text-cyan-300 mb-1">
            {view === 'front' ? '— MẶT TRƯỚC —' : '— MẶT SAU —'}
          </div>

          <svg viewBox="0 0 220 380" className="w-full max-w-[215px] h-auto select-none relative z-10">
            {/* Subtle Hologram Scan Rings */}
            <ellipse cx="110" cy="356" rx="68" ry="11" fill="none" stroke="rgba(56,189,248,0.35)" strokeWidth="1.5" strokeDasharray="5 4" />
            <ellipse cx="110" cy="356" rx="46" ry="7" fill="rgba(56,189,248,0.12)" />

            {/* 1. HEAD & NECK */}
            <g onClick={() => setSelectedId('neck')}>
              <circle cx="110" cy="40" r="24" style={zoneStyle('neck')} />
              <rect x="99" y="61" width="22" height="16" rx="7" style={zoneStyle('neck')} />
              {view === 'front' ? (
                <>
                  <circle cx="102" cy="38" r="2.1" fill="#0f172a" pointerEvents="none" />
                  <circle cx="118" cy="38" r="2.1" fill="#0f172a" pointerEvents="none" />
                  <path d="M 105 46 Q 110 51 115 46" fill="none" stroke="#0f172a" strokeWidth="1.8" strokeLinecap="round" pointerEvents="none" />
                </>
              ) : (
                <path d="M 90 36 Q 110 18 130 36" fill="none" stroke="rgba(15,23,42,0.35)" strokeWidth="3" strokeLinecap="round" pointerEvents="none" />
              )}
              <title>{`Mặt & Cổ: ${byId.neck?.fatPct ?? 0}%`}</title>
            </g>

            {/* 2. SHOULDERS, CHEST / UPPER BACK */}
            <g onClick={() => setSelectedId('chest')}>
              {isMale ? (
                <path
                  d="M 68 82 Q 110 70 152 82 L 146 136 Q 110 144 74 136 Z"
                  style={zoneStyle('chest')}
                />
              ) : (
                <path
                  d="M 75 84 Q 110 72 145 84 L 138 134 Q 110 142 82 134 Z"
                  style={zoneStyle('chest')}
                />
              )}
              {view === 'back' && (
                <line x1="110" y1="82" x2="110" y2="136" stroke="rgba(15,23,42,0.3)" strokeWidth="2" strokeDasharray="3 3" pointerEvents="none" />
              )}
              <text x="110" y="114" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.chest?.fatPct ?? 0}%
              </text>
              <title>{`Vai & Ngực: ${byId.chest?.fatPct ?? 0}%`}</title>
            </g>

            {/* 3. ARMS (LEFT & RIGHT) */}
            <g onClick={() => setSelectedId('arms')}>
              <rect x={isMale ? '44' : '51'} y="84" width={isMale ? '21' : '19'} height="96" rx="10" transform="rotate(6 55 130)" style={zoneStyle('arms')} />
              <rect x={isMale ? '155' : '150'} y="84" width={isMale ? '21' : '19'} height="96" rx="10" transform="rotate(-6 165 130)" style={zoneStyle('arms')} />
              <text x={isMale ? '52' : '58'} y="135" textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.arms?.fatPct ?? 0}%
              </text>
              <title>{`Bắp tay: ${byId.arms?.fatPct ?? 0}%`}</title>
            </g>

            {/* 4. WAIST / BELLY / LOWER BACK */}
            <g onClick={() => setSelectedId('waist')}>
              {isMale ? (
                <path
                  d="M 75 138 Q 110 145 145 138 L 144 190 Q 110 198 76 190 Z"
                  style={zoneStyle('waist')}
                />
              ) : (
                <path
                  d="M 83 136 Q 110 142 137 136 L 132 186 Q 110 194 88 186 Z"
                  style={zoneStyle('waist')}
                />
              )}
              {view === 'front' && (
                <circle cx="110" cy="176" r="2" fill="rgba(15,23,42,0.4)" pointerEvents="none" />
              )}
              <text x="110" y="167" textAnchor="middle" fontSize="11" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.waist?.fatPct ?? 0}%
              </text>
              <title>{`Bụng & Eo: ${byId.waist?.fatPct ?? 0}%`}</title>
            </g>

            {/* 5. HIPS / GLUTES */}
            <g onClick={() => setSelectedId('hip')}>
              {isMale ? (
                <path
                  d="M 76 192 Q 110 200 144 192 L 146 228 Q 110 238 74 228 Z"
                  style={zoneStyle('hip')}
                />
              ) : (
                <path
                  d="M 86 188 Q 110 196 134 188 L 152 228 Q 110 242 68 228 Z"
                  style={zoneStyle('hip')}
                />
              )}
              {view === 'back' && (
                <path d="M 110 198 L 110 230" stroke="rgba(15,23,42,0.3)" strokeWidth="2" pointerEvents="none" />
              )}
              <text x="110" y="218" textAnchor="middle" fontSize="10" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.hip?.fatPct ?? 0}%
              </text>
              <title>{`Hông & Mông: ${byId.hip?.fatPct ?? 0}%`}</title>
            </g>

            {/* 6. THIGHS & LEGS */}
            <g onClick={() => setSelectedId('thighs')}>
              <rect x={isMale ? '77' : '74'} y="230" width={isMale ? '27' : '29'} height="118" rx="14" style={zoneStyle('thighs')} />
              <rect x={isMale ? '116' : '117'} y="230" width={isMale ? '27' : '29'} height="118" rx="14" style={zoneStyle('thighs')} />
              <text x={isMale ? '90.5' : '88.5'} y="278" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.thighs?.fatPct ?? 0}%
              </text>
              <text x={isMale ? '129.5' : '131.5'} y="278" textAnchor="middle" fontSize="9.5" fontWeight="900" fill="#ffffff" pointerEvents="none">
                {byId.thighs?.fatPct ?? 0}%
              </text>
              <title>{`Đùi & Chân: ${byId.thighs?.fatPct ?? 0}%`}</title>
            </g>
          </svg>

          {topFocus && (
            <div className="mt-2 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/35 text-[10.5px] font-black text-rose-200 text-center">
              <Sparkles className="w-3 h-3 inline mr-1" />
              Vùng ưu tiên nhất: {topFocus.name} ({topFocus.fatPct}%)
            </div>
          )}
        </div>

        {/* Right: Zone Selector Chips + Super Detailed Inspector */}
        <div className="md:col-span-7 space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {zones.map((z) => {
              const isSel = active?.id === z.id;
              return (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedId(z.id)}
                  className={`px-2.5 py-2 rounded-2xl border text-left transition cursor-pointer active:scale-95 ${
                    isSel
                      ? 'bg-white/[0.12] border-white/60 shadow-md'
                      : 'bg-slate-950/60 border-white/10 hover:border-pink-300/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-black text-white truncate">{z.icon} {z.name.split('&')[0].trim()}</span>
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: z.color }} />
                  </div>
                  <div className="text-xs font-mono-code font-black mt-0.5" style={{ color: z.color }}>
                    {z.fatPct}% <span className="text-[10px] text-slate-400 font-normal">({z.fatKg}kg)</span>
                  </div>
                </button>
              );
            })}
          </div>

          {active && (
            <div className="rounded-3xl bg-slate-950/75 border border-white/15 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{active.icon}</span>
                  <div>
                    <h4 className="text-sm font-black text-white">{active.name}</h4>
                    <div className="text-[11px] text-slate-400">
                      Chiếm khoảng <strong className="text-slate-200">{active.sharePct}%</strong> tổng mỡ cơ thể
                    </div>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full border text-[10.5px] font-black ${active.badge}`}>
                  {active.label}
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Mỡ vùng này</div>
                  <div className="text-lg font-black font-mono-code" style={{ color: active.color }}>{active.fatPct}%</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Ước tính kg mỡ</div>
                  <div className="text-lg font-black text-white font-mono-code">{active.fatKg} kg</div>
                </div>
                <div className="rounded-2xl bg-white/[0.04] border border-white/10 p-2.5">
                  <div className="text-[10px] text-slate-400 font-bold">Số đo chuẩn</div>
                  <div className="text-xs font-black text-emerald-300 font-mono-code mt-1">{active.idealRange}</div>
                  {active.measuredCm > 0 && (
                    <div className="text-[9.5px] text-slate-300">Bạn: {active.measuredCm} cm</div>
                  )}
                </div>
              </div>

              {/* Comparison bar vs idealMax */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10.5px] font-bold text-slate-300">
                  <span>Mức độ mỡ so với ngưỡng chuẩn ({active.idealMaxPct}%)</span>
                  <span className="font-mono-code" style={{ color: active.color }}>{active.fatPct}%</span>
                </div>
                <div className="relative h-2.5 rounded-full bg-slate-900 overflow-hidden border border-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, (active.fatPct / Math.max(1, active.idealMaxPct * 1.8)) * 100)}%`, backgroundColor: active.color }}
                  />
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-white"
                    style={{ left: `${(1 / 1.8) * 100}%` }}
                    title={`Ngưỡng chuẩn ${active.idealMaxPct}%`}
                  />
                </div>
              </div>

              <div className="space-y-1.5 pt-1">
                <div className="text-[11px] font-black text-cyan-300 uppercase tracking-wide">🏋️ Bài tập gợi ý cho {active.name.toLowerCase()}</div>
                <ul className="space-y-1 text-xs text-slate-200">
                  {active.exercises.map((ex, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{ex}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-[11px] text-pink-100 bg-pink-500/10 border border-pink-400/25 rounded-2xl px-3 py-2 leading-relaxed">
                💡 <strong>Mẹo siêu hiệu quả:</strong> {active.tip}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
