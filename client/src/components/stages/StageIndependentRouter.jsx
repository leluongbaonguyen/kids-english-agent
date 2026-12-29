import { Eye } from 'lucide-react';
import {
  LEARNER_STAGES_CATALOG,
  useLearnerStageAccess,
  setStaffStagePreview
} from '../../services/learnerStageEngine.js';
import Stage1KidsWorld from './Stage1KidsWorld.jsx';
import Stage2MiddleCampus from './Stage2MiddleCampus.jsx';
import Stage3AcademicHall from './Stage3AcademicHall.jsx';
import Stage4ExecutiveStudio from './Stage4ExecutiveStudio.jsx';

/**
 * StageIndependentRouter (v133)
 *
 * Mounts ONLY ONE completely independent interface corresponding to the learner's assigned tier:
 *   - stage_1_kids       -> Stage1KidsWorld       (1 Tuổi → Lớp 5)
 *   - stage_2_middle     -> Stage2MiddleCampus    (Lớp 6 → Lớp 9)
 *   - stage_3_hs_uni     -> Stage3AcademicHall    (Lớp 10 → Đại Học)
 *   - stage_4_pro_abroad -> Stage4ExecutiveStudio (Đi Làm · Thi Bằng · Du Học · Giao Tiếp)
 *
 * Staff / Parent / SystemOps accounts get a prominent 4-button independent workspace switcher bar at the top
 * so they can instantly inspect & verify all 4 independent worlds; standard student accounts ONLY see their own world.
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
      {/* 4-Stage Independent Interface Switcher — Visible ONLY to Admin / Teacher / Parent / SystemOps */}
      {stageAccess.canPreviewAllStages && (
        <div
          data-stage-switcher-bar="true"
          className="rounded-2xl border border-white/15 bg-slate-950/90 p-2 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-lg"
        >
          <div className="flex items-center gap-1.5 px-1.5 text-[11px] font-black text-amber-200 shrink-0">
            <Eye className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>4 Giao Diện Độc Lập Theo Cấp Độ:</span>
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
      )}

      {/* Render STRICTLY the 1 independent workspace matching activeStage */}
      {activeStage === 'stage_1_kids' && <Stage1KidsWorld {...sharedProps} />}
      {activeStage === 'stage_2_middle' && <Stage2MiddleCampus {...sharedProps} />}
      {activeStage === 'stage_3_hs_uni' && <Stage3AcademicHall {...sharedProps} />}
      {activeStage === 'stage_4_pro_abroad' && <Stage4ExecutiveStudio {...sharedProps} />}
    </div>
  );
}
