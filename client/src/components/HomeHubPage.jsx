import { useState, useMemo, useCallback, useEffect } from 'react';
import {
  getUnifiedProgressSnapshot,
  subscribeLearningProgress,
  claimDailyQuestReward,
  awardLearningStars
} from '../services/learningProgressHub.js';
import {
  getCurrentAccountInfo,
  getAccountAttendanceSummary,
  checkInAccountAttendance,
  saveCurrentAccountPartition,
  ATTENDANCE_UPDATED_EVENT,
  ACCOUNT_SWITCHED_EVENT,
  canAccessSystemOperations,
  isCurrentUserSystemOpsAllowed
} from '../services/accountSessionEngine.js';
import { recordUserAction } from '../services/userStateVault.js';
import { trigger3DSparkleBurst } from './Global3DMotionEngine.jsx';
import { getGardenDailyAlertSnapshot, subscribeGarden500 } from '../services/garden500Catalog.js';
import { useLearnerIdentity } from '../services/learnerIdentityEngine.js';
import { isAutopilotFeatureActive } from '../services/systemAutopilotEngine.js';
import RoleActorSyncBanner from './RoleActorSyncBanner.jsx';
import StageIndependentRouter from './stages/StageIndependentRouter.jsx';

/**
 * HomeHubPage (v133 — 4 Completely Independent Stage Interfaces)
 *
 * Replaces the old single one-size-fits-all layout with 4 genuinely independent,
 * zero-noise workspaces tailored to each official learner tier:
 *   1. Stage1KidsWorld       (1 Tuổi → Lớp 5)
 *   2. Stage2MiddleCampus    (Lớp 6 → Lớp 9)
 *   3. Stage3AcademicHall    (Lớp 10 → Đại Học)
 *   4. Stage4ExecutiveStudio (Đi Làm · Thi Bằng · Du Học · Giao Tiếp)
 */
export default function HomeHubPage({
  vocabDatabase = [],
  masteredCards = new Set(),
  stars = 0,
  streakCount = 0,
  currentActor = 'minh_anh',
  currentUser = null,
  onNavigateTab,
  onOpenLongman,
  addToast
}) {
  const learner = useLearnerIdentity(currentUser, currentActor);
  const [liveSnap, setLiveSnap] = useState(getUnifiedProgressSnapshot);
  const [accountInfo, setAccountInfo] = useState(() => getCurrentAccountInfo());
  const [attendanceInfo, setAttendanceInfo] = useState(() => getAccountAttendanceSummary());
  const [gardenAlert, setGardenAlert] = useState(() => getGardenDailyAlertSnapshot());

  useEffect(() => subscribeGarden500((next) => setGardenAlert(getGardenDailyAlertSnapshot(next))), []);

  useEffect(() => {
    if (!isAutopilotFeatureActive('autoMaintainSmooth')) return;
    let totalAutoStars = 0;
    const snap = getUnifiedProgressSnapshot();
    const claimables = (snap.dailyQuests || []).filter((q) => q.completed && !q.claimed);
    claimables.forEach((q) => {
      const res = claimDailyQuestReward(q.id);
      if (res?.ok) totalAutoStars += Number(res.rewardStars || 0);
    });
    if (totalAutoStars > 0) {
      setLiveSnap(getUnifiedProgressSnapshot());
      addToast?.(`⚡ Tự động nhận +${totalAutoStars} ⭐ thưởng nhiệm vụ hằng ngày!`, 'success');
    }
  }, [currentActor, addToast]);

  useEffect(() => {
    setLiveSnap(getUnifiedProgressSnapshot());
    const refreshAcct = () => {
      const info = getCurrentAccountInfo();
      setAccountInfo(info);
      setAttendanceInfo(getAccountAttendanceSummary(info.accountId));
    };
    refreshAcct();
    const unsubProg = subscribeLearningProgress(setLiveSnap);
    window.addEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
    window.addEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    return () => {
      unsubProg();
      window.removeEventListener(ATTENDANCE_UPDATED_EVENT, refreshAcct);
      window.removeEventListener(ACCOUNT_SWITCHED_EVENT, refreshAcct);
    };
  }, [currentActor]);

  const handleDailyCheckIn = useCallback(
    (ev) => {
      const res = checkInAccountAttendance(accountInfo.accountId, {
        source: 'manual_checkin',
        displayName: accountInfo.displayName,
        tab: 'home',
        claimBonus: true
      });
      if (res?.bonusAwarded > 0) {
        if (ev?.clientX && ev?.clientY) trigger3DSparkleBurst(ev.clientX, ev.clientY, 14);
        awardLearningStars(res.bonusAwarded, 'daily_attendance_bonus', `Điểm danh riêng: ${accountInfo.displayName}`);
        recordUserAction(
          'attendance',
          `Điểm danh ngày ${res.todayDate} cho ${accountInfo.displayName} (+${res.bonusAwarded}⭐ • Chuỗi ${res.streakDays} ngày)`,
          { important: true, tab: 'home' }
        );
        saveCurrentAccountPartition(accountInfo.accountId);
        setLiveSnap(getUnifiedProgressSnapshot());
        setAttendanceInfo(getAccountAttendanceSummary(accountInfo.accountId));
        addToast?.(`✅ Điểm danh thành công! +${res.bonusAwarded} ⭐ (Chuỗi ${res.streakDays} ngày)`, 'success');
      } else {
        addToast?.('✅ Hôm nay bạn đã điểm danh rồi!', 'info');
      }
    },
    [accountInfo.accountId, accountInfo.displayName, addToast]
  );

  const handleClaimQuest = useCallback(
    (quest) => {
      if (!quest) return;
      const res = claimDailyQuestReward(quest.id);
      if (res?.ok) {
        setLiveSnap(getUnifiedProgressSnapshot());
        addToast?.(`🎁 Đã nhận +${res.rewardStars} ⭐ cho nhiệm vụ "${quest.title}"!`, 'success');
      }
    },
    [addToast]
  );

  const masteredEnCount = useMemo(() => {
    const setSize = masteredCards instanceof Set ? masteredCards.size : 0;
    return Math.max(setSize, liveSnap?.enMasteredIds?.length || 0);
  }, [masteredCards, liveSnap?.enMasteredIds]);

  const masteredZhCount = liveSnap?.zhMasteredIds?.length || 0;
  const totalEnTarget = Math.max(1500, vocabDatabase?.length || 1500);
  const enPct = Math.min(100, Math.round((masteredEnCount / totalEnTarget) * 100));
  const zhPct = Math.min(100, Math.round((masteredZhCount / 2329) * 100));
  const effectiveStars = Math.max(Number(stars) || 0, Number(liveSnap?.stars) || 0);
  const effectiveStreak = Math.max(
    Number(streakCount) || 0,
    Number(attendanceInfo?.currentStreak) || 0,
    Number(liveSnap?.streakDays) || 0
  );
  const dailyQuests = liveSnap?.dailyQuests || [];
  const rankInfo = {
    xp: masteredEnCount * 20 + masteredZhCount * 25 + effectiveStars * 2
  };
  const displayShortName = learner?.shortName || accountInfo?.displayName || 'Học viên';

  return (
    <div
      data-home-independent-stages="v133"
      className="cq-container w-full mx-auto py-0.5 space-y-3 animate-fadeIn font-sans"
    >
      <StageIndependentRouter
        currentUser={currentUser}
        learnerName={displayShortName}
        effectiveStars={effectiveStars}
        effectiveStreak={effectiveStreak}
        enPct={enPct}
        zhPct={zhPct}
        masteredEnCount={masteredEnCount}
        masteredZhCount={masteredZhCount}
        liveSnap={liveSnap}
        attendanceInfo={attendanceInfo}
        dailyQuests={dailyQuests}
        gardenAlert={gardenAlert}
        rankInfo={rankInfo}
        canAccessSystemOps={currentUser ? canAccessSystemOperations(currentUser) : isCurrentUserSystemOpsAllowed()}
        onDailyCheckIn={handleDailyCheckIn}
        onClaimQuest={handleClaimQuest}
        onNavigateTab={onNavigateTab}
        onOpenLongman={onOpenLongman}
        addToast={addToast}
      />
      <RoleActorSyncBanner activeActorRole="student" compact />
    </div>
  );
}
