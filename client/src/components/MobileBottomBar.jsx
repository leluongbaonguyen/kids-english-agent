import { Home, BookOpen, Calendar, Languages, LayoutGrid, Lock, Brain } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

export function MobileBottomBar({ activeTab, setActiveTab, canUseDailyPlanner = false }) {
  const { isChildLocked, requestUnlock } = useChildLock();
  const pinnedIds = new Set(['home', 'flashcards', 'chinese_dict', canUseDailyPlanner ? 'daily_planner' : 'super_arena']);
  const isSecondaryRouteActive = Boolean(activeTab && !pinnedIds.has(activeTab));

  const tabs = [
    {
      id: 'home',
      label: 'Trung Tâm',
      mainIcon: Home,
      indicator: 'from-pink-400 via-fuchsia-400 to-purple-400',
      activeIcon: 'text-pink-300',
      activeBg: 'bg-pink-500/18'
    },
    {
      id: 'flashcards',
      label: 'Anh Ngữ',
      mainIcon: BookOpen,
      indicator: 'from-cyan-400 to-blue-400',
      activeIcon: 'text-cyan-300',
      activeBg: 'bg-cyan-500/18'
    },
    {
      id: 'chinese_dict',
      label: 'Tiếng Trung',
      mainIcon: Languages,
      indicator: 'from-rose-400 to-amber-400',
      activeIcon: 'text-rose-300',
      activeBg: 'bg-rose-500/18'
    },
    {
      id: 'daily_planner',
      label: 'Kế Hoạch',
      mainIcon: Calendar,
      indicator: 'from-amber-400 to-pink-400',
      activeIcon: 'text-amber-300',
      activeBg: 'bg-amber-500/18'
    },
    {
      id: '__launcher__',
      label: 'Tất Cả',
      mainIcon: LayoutGrid,
      indicator: 'from-violet-400 to-pink-400',
      activeIcon: 'text-fuchsia-300',
      activeBg: 'bg-fuchsia-500/18'
    }
  ].map((tab) =>
    !canUseDailyPlanner && tab.id === 'daily_planner'
      ? { ...tab, id: 'super_arena', label: 'Siêu Game', mainIcon: Brain }
      : tab
  );

  return (
    <nav
      aria-label="Điều hướng di động"
      className="mobile-bottom-bar no-print md:hidden fixed bottom-0 left-0 right-0 z-[45] px-3 pt-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+8px)] select-none pointer-events-none"
    >
      <div className="pointer-events-auto grid grid-cols-5 w-full max-w-[460px] mx-auto gap-0.5 items-center rounded-[28px] bg-[#120d29]/95 backdrop-blur-md border border-pink-200/25 px-1.5 py-1.5 shadow-[0_12px_32px_rgba(2,6,23,0.72),0_0_22px_rgba(244,114,182,0.18),inset_0_1px_0_rgba(255,255,255,0.16)]">
        {tabs.map((tab) => {
          const MainIcon = tab.mainIcon;
          const isLauncher = tab.id === '__launcher__';
          const isActive = isLauncher ? isSecondaryRouteActive : activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              aria-current={isActive && !isLauncher ? 'page' : undefined}
              onClick={() => {
                if (isLauncher) {
                  window.dispatchEvent(new CustomEvent('kids-open-app-launcher'));
                  return;
                }
                if (isChildLocked && !isActive) {
                  requestUnlock(() => {
                    setActiveTab?.(tab.id);
                    scrollToTop(true);
                  }, `Bé muốn chuyển sang mục "${tab.label}"`);
                  return;
                }
                setActiveTab?.(tab.id);
                scrollToTop(true);
              }}
              className="relative flex flex-col items-center justify-center min-h-[52px] py-1 px-0.5 rounded-2xl transition-transform duration-150 cursor-pointer touch-manipulation active:scale-95 min-w-0"
            >
              {/* Native Top Active Pill Indicator */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-gradient-to-r ${tab.indicator} shadow-[0_0_8px_rgba(244,114,182,0.8)]`}
                />
              )}

              <div
                className={`relative flex items-center justify-center h-7 w-11 rounded-2xl transition-all duration-150 ${
                  isActive ? `${tab.activeBg} scale-105 ring-1 ring-white/15` : 'bg-transparent'
                }`}
              >
                <MainIcon
                  className={`h-[19px] w-[19px] transition-colors ${
                    isActive ? tab.activeIcon : 'text-slate-400 mobile-dock-icon-idle'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2}
                />

                {isLauncher && isSecondaryRouteActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-2 h-1.5 w-1.5 rounded-full bg-pink-400 shadow-[0_0_6px_rgba(244,114,182,0.9)]"
                  />
                )}

                {isChildLocked && !isActive && !isLauncher && (
                  <span className="absolute -bottom-0.5 right-1 h-3.5 w-3.5 bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </div>

              <span
                className={`mt-1 text-[10px] leading-none tracking-tight truncate max-w-full transition-colors ${
                  isActive ? 'font-black text-white mobile-dock-label-active' : 'font-bold text-slate-400 mobile-dock-label-idle'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
