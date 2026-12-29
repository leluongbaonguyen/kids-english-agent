import { useMemo } from 'react';
import { ArrowRight, Sparkles, ShieldCheck, BookOpen, Layers, Clock, Eye } from 'lucide-react';
import {
  LEARNER_STAGES_CATALOG,
  useLearnerStageAccess,
  setStaffStagePreview
} from '../services/learnerStageEngine.js';

/**
 * StageDedicatedHomeWorkspace (v132)
 *
 * Renders a completely tailored, zero-noise dedicated learning & working space for each of the 4 official tiers:
 *   1. stage_1_kids       — 1 Tuổi → Lớp 5 (Vườn Học Tuổi Thơ 3D · Chữ lớn · Bảng chữ cái + 7 Bài hát Em Bé · Lý thuyết khóa an toàn)
 *   2. stage_2_middle     — Lớp 6 → Lớp 9 (Không Gian Học Đường THCS · Full Lý thuyết · Ôn thi vào 10 & KET/PET)
 *   3. stage_3_hs_uni     — Lớp 10 → Đại Học (Không Gian Học Thuật & Khảo Thí · Full Lý thuyết · IELTS/TOEIC/VSTEP/HSK 1–9)
 *   4. stage_4_pro_abroad — Đi Làm · Thi Bằng · Du Học · Giao Tiếp (Studio Thực Chiến · 1.000 Tình huống · Du học CSC · Nối âm)
 *
 * Structure inside every tier:
 *   - Layer A: Kiến Thức Cơ Bản Phù Hợp Nhất Cho Cấp Độ (4 even cards)
 *   - Layer B: Không Gian Chuyên Môn Riêng Siêu Phù Hợp (4 even cards)
 */
export default function StageDedicatedHomeWorkspace({
  currentUser = null,
  compact = false,
  onNavigateTab,
  addToast
}) {
  const stageAccess = useLearnerStageAccess(currentUser);
  const stageMeta = stageAccess.meta;
  const role = String(currentUser?.role || stageAccess.role || 'student').toLowerCase();
  const canPreviewStages = role === 'admin' || role === 'teacher' || role === 'parent';

  const handleOpenCard = (card) => {
    if (!card?.tab) return;
    if (card.phoneticsSubTab) {
      try {
        sessionStorage.setItem('kids_phonetics_target_tab', card.phoneticsSubTab);
      } catch {}
    }
    onNavigateTab?.(card.tab);
  };

  const theoryStatusChip = useMemo(() => {
    if (stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen) {
      return {
        cls: 'bg-pink-500/25 border-pink-300/60 text-pink-100',
        text: `🛡️ Lý thuyết an toàn 1T–Lớp 5 (${stageAccess.allowedEnDomainIds.length}/16 Anh · ${stageAccess.allowedZhDomainIds.length}/16 Trung)`
      };
    }
    return {
      cls: 'bg-emerald-500/20 border-emerald-300/55 text-emerald-100',
      text: '✅ Mở Full 100% Lý Thuyết Anh (A0–C2) & Trung (HSK 1–9)'
    };
  }, [stageAccess]);

  const isKidsStage = stageAccess.stage === 'stage_1_kids';
  const isProStage = stageAccess.stage === 'stage_4_pro_abroad';

  return (
    <section
      data-stage-dedicated-workspace={stageAccess.stage}
      className={`rounded-[24px] sm:rounded-[28px] border-2 p-3.5 sm:p-5 space-y-4 shadow-xl ${stageMeta.cardAccent}`}
    >
      {/* Top Identity Strip: Dedicated Space Name + Age Tier Badge + Theory Governance Status */}
      <div className="flex flex-wrap items-start justify-between gap-2.5">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10.5px] font-black ${stageMeta.badgeCls}`}>
              <span>{stageMeta.icon}</span>
              <span>{stageMeta.label}</span>
            </span>
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-black ${theoryStatusChip.cls}`}>
              {theoryStatusChip.text}
            </span>
            {stageAccess.isPreviewingStage && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black">
                <Eye className="w-3 h-3" /> Đang xem thử giao diện cấp này
              </span>
            )}
          </div>
          <h2 className={`${isKidsStage ? 'text-base sm:text-xl' : 'text-sm sm:text-lg'} font-black text-white leading-snug`}>
            {stageMeta.icon} {stageMeta.workspaceName}
          </h2>
          <p className="text-[11px] sm:text-xs text-slate-200/85 leading-relaxed max-w-3xl">
            {stageMeta.workspaceSubtitle}
          </p>
        </div>

        {/* Staff / Parent 4-Stage Quick Preview Switcher (does NOT overwrite any student account!) */}
        {canPreviewStages && (
          <div className="flex flex-wrap items-center gap-1 bg-slate-950/75 p-1 rounded-2xl border border-white/15 shrink-0">
            {LEARNER_STAGES_CATALOG.map((st) => {
              const active = stageAccess.stage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => {
                    setStaffStagePreview(st.id === stageAccess.realStage && !stageAccess.isPreviewingStage ? st.id : st.id);
                    addToast?.(`👁️ Đang xem Không Gian Riêng: ${st.label}`, 'info');
                  }}
                  className={`px-2 py-1 rounded-xl text-[10px] font-black cursor-pointer transition ${
                    active
                      ? `bg-gradient-to-r ${st.pillGradient} text-slate-950 shadow`
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                  }`}
                  title={`Xem giao diện chuyên biệt của ${st.label}`}
                >
                  {st.icon} Cấp {st.order}
                </button>
              );
            })}
            {stageAccess.isPreviewingStage && (
              <button
                type="button"
                onClick={() => setStaffStagePreview('')}
                className="px-2 py-1 rounded-xl bg-rose-500/25 text-rose-200 text-[10px] font-black cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>
        )}
      </div>

      {/* LAYER A: KIẾN THỨC CƠ BẢN PHÙ HỢP NHẤT VỚI CẤP ĐỘ NÀY (Strictly Even 2x2 / 4x1) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="text-[11px] sm:text-xs font-black text-amber-200 flex items-center gap-1.5 uppercase tracking-wide">
            <BookOpen className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>1. Nền Tảng Cơ Bản Chuẩn Cho {stageMeta.shortLabel}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-300/80 hidden sm:inline">
            Gắn sẵn đúng trình độ — học chắc gốc trước khi bứt tốc
          </span>
        </div>

        <div data-even-grid="true" className={`grid grid-cols-2 ${compact ? 'gap-2' : 'lg:grid-cols-4 gap-2.5'}`}>
          {stageMeta.foundationCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleOpenCard(card)}
              className={`group text-left rounded-2xl border border-white/15 bg-slate-950/75 hover:bg-slate-900/95 hover:border-pink-300/65 transition cursor-pointer flex flex-col justify-between gap-2 ${
                isKidsStage ? 'p-3.5 min-h-[112px]' : 'p-3 min-h-[96px]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className={`${isKidsStage ? 'text-2xl' : 'text-xl'} leading-none`}>{card.icon}</span>
                <div className="flex items-center gap-1">
                  {isProStage && card.estMin && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] font-bold text-amber-200 inline-flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" /> {card.estMin}
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-[9.5px] font-black text-cyan-200">
                    {card.badge}
                  </span>
                </div>
              </div>
              <div className="space-y-0.5">
                <div className={`${isKidsStage ? 'text-xs sm:text-sm' : 'text-xs'} font-black text-white leading-snug group-hover:text-amber-200 transition`}>
                  {card.title}
                </div>
                <div className="text-[10.5px] text-slate-300/85 line-clamp-2 leading-snug">
                  {card.sub}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* LAYER B: KHÔNG GIAN & KIẾN THỨC CHUYÊN MÔN RIÊNG SIÊU PHÙ HỢP (Strictly Even 2x2 / 4x1) */}
      <div className="space-y-2 pt-1 border-t border-white/10">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="text-[11px] sm:text-xs font-black text-cyan-200 flex items-center gap-1.5 uppercase tracking-wide">
            <Layers className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
            <span>2. Chuyên Môn Riêng Siêu Phù Hợp · {stageMeta.shortLabel}</span>
          </div>
          <span className="text-[10px] font-bold text-slate-300/80 hidden sm:inline">
            Ẩn phân hệ gây nhiễu — tập trung 100% mục tiêu thực tế
          </span>
        </div>

        <div data-even-grid="true" className={`grid grid-cols-2 ${compact ? 'gap-2' : 'lg:grid-cols-4 gap-2.5'}`}>
          {stageMeta.specializedCards.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => handleOpenCard(card)}
              className={`group text-left rounded-2xl border border-pink-300/25 bg-[#191136]/80 hover:bg-[#23184a] hover:border-amber-300/70 transition cursor-pointer flex flex-col justify-between gap-2 ${
                isKidsStage ? 'p-3.5 min-h-[112px]' : 'p-3 min-h-[96px]'
              }`}
            >
              <div className="flex items-center justify-between gap-1.5">
                <span className={`${isKidsStage ? 'text-2xl' : 'text-xl'} leading-none`}>{card.icon}</span>
                <div className="flex items-center gap-1">
                  {card.estMin && (
                    <span className="px-1.5 py-0.5 rounded-md bg-white/10 text-[9.5px] font-bold text-slate-200 inline-flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" /> {card.estMin}
                    </span>
                  )}
                  <span className="px-1.5 py-0.5 rounded-full bg-pink-500/25 border border-pink-300/45 text-[9.5px] font-black text-pink-100">
                    {card.badge}
                  </span>
                </div>
              </div>
              <div className="space-y-0.5">
                <div className={`${isKidsStage ? 'text-xs sm:text-sm' : 'text-xs'} font-black text-white leading-snug group-hover:text-pink-200 transition flex items-center justify-between gap-1`}>
                  <span className="truncate">{card.title}</span>
                  <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70 group-hover:translate-x-0.5 transition-transform" />
                </div>
                <div className="text-[10.5px] text-slate-300/85 line-clamp-2 leading-snug">
                  {card.sub}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Zero-Noise Footer Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1.5 border-t border-white/10 text-[10.5px] text-slate-300/85">
        <span className="inline-flex items-center gap-1.5 font-bold">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-300 shrink-0" />
          <span>
            Không gian đã lọc gọn theo <strong>{stageMeta.shortLabel}</strong>
            {stageAccess.hiddenNoiseTabs.length > 0
              ? ` · Đã ẩn ${stageAccess.hiddenNoiseTabs.length} phân hệ không cần thiết để tránh rối giao diện.`
              : ' · Đầy đủ công cụ học thuật & làm việc.'}
          </span>
        </span>
        {isKidsStage && stageAccess.isKidsRestrictedStage && !stageAccess.isFullTheoryOpen && (
          <span className="inline-flex items-center gap-1 text-pink-200 font-black">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>Ba Mẹ / Admin có thể mở thêm Lý Thuyết bất kỳ lúc nào</span>
          </span>
        )}
      </div>
    </section>
  );
}
