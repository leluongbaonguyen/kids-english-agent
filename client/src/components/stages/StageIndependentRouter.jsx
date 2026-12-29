import { Eye, Crown, ShieldCheck } from 'lucide-react';
import { isMinhAnhPlannerAccount } from '../../services/accountSessionEngine.js';
import {
  LEARNER_STAGES_CATALOG,
  useLearnerStageAccess,
  setStaffStagePreview
} from '../../services/learnerStageEngine.js';
import {
  openSubscriptionUpgradeModal,
  setVipShowAllModulesPref
} from '../../services/subscriptionTierEngine.js';
import { STAGE_DIFFERENTIATION_PROFILES } from '../../constants/fourStagesCommercialCatalog.js';
import { NewYear2027GreetingCard } from '../NewYear2027FestiveLayer.jsx';
import Stage1KidsWorld from './Stage1KidsWorld.jsx';
import Stage2MiddleCampus from './Stage2MiddleCampus.jsx';
import Stage3AcademicHall from './Stage3AcademicHall.jsx';
import Stage4ExecutiveStudio from './Stage4ExecutiveStudio.jsx';

/**
 * StageIndependentRouter (v135)
 *
 * Mounts ONLY ONE completely independent interface corresponding to the learner's assigned tier:
 *   - stage_1_kids       -> Stage1KidsWorld       (1 Tuổi → Lớp 5)
 *   - stage_2_middle     -> Stage2MiddleCampus    (Lớp 6 → Lớp 9)
 *   - stage_3_hs_uni     -> Stage3AcademicHall    (Lớp 10 → Đại Học)
 *   - stage_4_pro_abroad -> Stage4ExecutiveStudio (Đi Làm · Thi Bằng · Du Học · Giao Tiếp)
 *
 * Admin / Teacher / Parent / AND VIP Pro Master Full-Unlock accounts can freely switch all 4 independent worlds
 * and toggle "👑 VIP Full Tất Cả Phân Hệ". Standard Basic/Advanced students stay cleanly focused in their assigned world
 * with a sleek 1-tap button to explore the 4-Mode × 3-Tier Pricing Studio.
 */
export default function StageIndependentRouter({
  currentUser = null,
  learnerName = 'Học viên',
  effectiveStars = 0,
  effectiveStreak = 0,
  enPct = 0,
  zhPct = 0,
  masteredEnCount = 0,
  masteredZhCount = 0,
  liveSnap = null,
  attendanceInfo = null,
  dailyQuests = [],
  gardenAlert = null,
  rankInfo = null,
  onDailyCheckIn,
  onClaimQuest,
  onNavigateTab,
  onOpenLongman,
  addToast
}) {
  const stageAccess = useLearnerStageAccess(currentUser);
  const activeStage = stageAccess.stage;
  const activeDiffProfile = STAGE_DIFFERENTIATION_PROFILES[activeStage] || STAGE_DIFFERENTIATION_PROFILES.stage_2_middle;

  const sharedProps = {
    stageAccess,
    learnerName,
    effectiveStars,
    effectiveStreak,
    enPct,
    zhPct,
    masteredEnCount,
    masteredZhCount,
    liveSnap,
    attendanceInfo,
    dailyQuests,
    gardenAlert,
    rankInfo,
    onDailyCheckIn,
    onClaimQuest,
    onNavigateTab,
    onOpenLongman,
    addToast
  };

  return (
    <div data-stage-independent-router={activeStage} className="w-full space-y-3">
      {/* 4-Stage Independent Interface Switcher — Visible to Admin / Teacher / Parent / VIP Pro Full-Unlock */}
      {stageAccess.canSwitchAllStages ? (
        <div
          data-stage-switcher-bar="true"
          className="rounded-2xl border border-white/15 bg-slate-950/90 p-2 flex flex-col gap-2 shadow-lg"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 px-1">
            <div className="flex items-center gap-1.5 text-[11px] font-black text-amber-200">
              <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>4 Giao Diện Độc Lập Theo Cấp Độ:</span>
              {stageAccess.isVipFullUnlock && (
                <span className="px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[10px] text-amber-100">
                  👑 VIP Pro · Mở Full 4 Cấp
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {stageAccess.isVipFullUnlock && (
                <button
                  type="button"
                  data-router-vip-full-btn="true"
                  onClick={() => {
                    const next = setVipShowAllModulesPref(!stageAccess.vipFullAllModulesMode);
                    addToast?.(
                      next
                        ? '👑 VIP Pro: Đã mở hiện FULL 100% toàn bộ phân hệ của cả 4 cấp độ!'
                        : '🎯 Đã bật chế độ Gọn Sạch (ẩn mục không dùng của cấp hiện tại).',
                      'success'
                    );
                  }}
                  className={`px-2.5 py-1 rounded-xl text-[10.5px] font-black border cursor-pointer transition ${
                    stageAccess.vipFullAllModulesMode
                      ? 'bg-gradient-to-r from-amber-400 to-pink-400 text-slate-950 border-white'
                      : 'bg-amber-500/15 border-amber-300/50 text-amber-100 hover:bg-amber-500/25'
                  }`}
                >
                  {stageAccess.vipFullAllModulesMode ? '🔓 Menu: Đang Mở Full 100%' : '🎯 Menu: Gọn Đúng Cấp'}
                </button>
              )}
              <button
                type="button"
                data-router-compare-4stages-btn="true"
                onClick={() => openSubscriptionUpgradeModal({ stageId: activeStage, tier: 'advanced', initialTab: 'stages_compare' })}
                className="px-2.5 py-1 rounded-xl text-[10.5px] font-black bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-300/50 text-cyan-100 cursor-pointer inline-flex items-center gap-1"
              >
                <span>📊 So Sánh Khác Biệt 4 Cấp</span>
              </button>
              <button
                type="button"
                onClick={() => openSubscriptionUpgradeModal({ stageId: activeStage, tier: 'vip_pro', initialTab: 'plans' })}
                className="px-2.5 py-1 rounded-xl text-[10.5px] font-black bg-pink-500/20 hover:bg-pink-500/35 border border-pink-300/50 text-pink-100 cursor-pointer inline-flex items-center gap-1"
              >
                <Crown className="w-3 h-3 text-amber-300" />
                <span>Bảng Giá 4 Cấp</span>
              </button>
            </div>
          </div>
          <div data-even-grid="true" className="grid grid-cols-2 lg:grid-cols-4 gap-1.5 flex-1">
            {LEARNER_STAGES_CATALOG.map((st) => {
              const isActive = activeStage === st.id;
              return (
                <button
                  key={st.id}
                  type="button"
                  data-switch-stage-btn={st.id}
                  onClick={() => {
                    setStaffStagePreview(st.id);
                    addToast?.(`${st.icon} Đã chuyển sang Giao Diện Độc Lập: ${st.label}`, 'info');
                  }}
                  className={`px-2.5 py-2 rounded-xl text-[11px] font-black border cursor-pointer transition flex items-center justify-center gap-1.5 ${
                    isActive
                      ? `bg-gradient-to-r ${st.pillGradient} text-slate-950 border-white/80 shadow`
                      : 'bg-slate-900/90 border-white/10 text-slate-200 hover:border-white/35 hover:text-white'
                  }`}
                >
                  <span>{st.icon}</span>
                  <span className="truncate">{st.shortLabel}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        /* Compact 4-Mode Pricing & Differentiation Strip for Basic / Advanced Learners */
        <div
          data-stage-upgrade-banner="true"
          className="rounded-2xl border border-pink-300/35 bg-[#150e2e]/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold text-pink-100 min-w-0 flex-1">
            <span className="shrink-0">{stageAccess.meta.icon}</span>
            <span className="truncate">
              <strong>{stageAccess.meta.shortLabel}</strong> · {activeDiffProfile.idealForTag} ({activeDiffProfile.pricePerDayLabel}) · 👑 <strong>VIP Pro</strong> mở Full 100% cả 4 cấp!
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              data-router-compare-4stages-btn="true"
              onClick={() => openSubscriptionUpgradeModal({ stageId: activeStage, tier: 'advanced', initialTab: 'stages_compare' })}
              className="px-2.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/35 border border-cyan-300/50 text-cyan-100 text-[11px] font-black cursor-pointer transition"
            >
              📊 4 Cấp Khác Gì?
            </button>
            <button
              type="button"
              onClick={() => openSubscriptionUpgradeModal({ stageId: activeStage, tier: 'advanced', initialTab: 'plans' })}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-pink-500 to-amber-400 text-slate-950 text-[11px] font-black cursor-pointer inline-flex items-center gap-1 hover:brightness-110 transition"
            >
              <Crown className="w-3.5 h-3.5" />
              <span>Mua Đúng Gói →</span>
            </button>
          </div>
        </div>
      )}

      {/* Opulent Tân Xuân Đinh Mùi 2027 Greeting Card + Bé Kim Dương Mascot + Daily Lì Xì + 3-Lang Câu Đối */}
      <NewYear2027GreetingCard addToast={addToast} />

      {/* Exclusive Nguyễn Ngọc Minh Anh iPhone System-Wide AdBlock Shield Shortcut Strip */}
      {isMinhAnhPlannerAccount(currentUser) && (
        <div
          data-desktop-minhanh-adblock-strip="true"
          className="rounded-2xl border-2 border-emerald-400/50 bg-gradient-to-r from-emerald-950/85 via-teal-950/80 to-slate-950/90 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 shadow-lg"
        >
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-400 to-cyan-400 text-slate-950 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" strokeWidth={2.5} />
            </span>
            <div className="min-w-0">
              <div className="text-xs sm:text-[13px] font-black text-emerald-100 truncate">
                🛡️ Khiên Chặn Quảng Cáo Tất Cả App Trên iPhone — Riêng Minh Anh
              </div>
              <div className="text-[10.5px] text-emerald-200/85 truncate">
                Cài hồ sơ DNS mã hóa Apple (.mobileconfig) · Quét QR bằng Camera iPhone · Chặn QC mở app, game &amp; Safari 24/7
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateTab?.('iphone_adblock')}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-emerald-400 to-cyan-300 text-slate-950 font-black text-xs cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
            >
              🛡️ Chặn QC iPhone
            </button>
            <button
              type="button"
              data-desktop-minhanh-gps-btn="true"
              onClick={() => onNavigateTab?.('iphone_gps')}
              className="px-3 py-2 rounded-xl bg-gradient-to-r from-sky-400 to-indigo-400 text-slate-950 font-black text-xs cursor-pointer hover:brightness-110 active:scale-95 transition shrink-0"
            >
              📍 Fake GPS iPhone
            </button>
          </div>
        </div>
      )}

      {/* Render STRICTLY the 1 independent workspace matching activeStage */}
      {activeStage === 'stage_1_kids' && <Stage1KidsWorld {...sharedProps} />}
      {activeStage === 'stage_2_middle' && <Stage2MiddleCampus {...sharedProps} />}
      {activeStage === 'stage_3_hs_uni' && <Stage3AcademicHall {...sharedProps} />}
      {activeStage === 'stage_4_pro_abroad' && <Stage4ExecutiveStudio {...sharedProps} />}
    </div>
  );
}
