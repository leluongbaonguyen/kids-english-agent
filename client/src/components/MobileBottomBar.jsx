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
      label: 'Trang Chủ',
      mainIcon: Home,
      indicator: 'from-pink-400 via-fuchsia-400 to-purple-400',
      activeIcon: 'text-pink-300',
      activeBg: 'bg-pink-500/20'
    },
    {
      id: 'flashcards',
      label: 'Anh 3D',
      mainIcon: BookOpen,
      indicator: 'from-cyan-400 to-blue-400',
      activeIcon: 'text-cyan-300',
      activeBg: 'bg-cyan-500/20'
    },
    {
      id: 'chinese_dict',
      label: 'Tiếng Trung',
      mainIcon: Languages,
      indicator: 'from-rose-400 to-amber-400',
      activeIcon: 'text-rose-300',
      activeBg: 'bg-rose-500/20'
    },
    {
      id: 'daily_planner',
      label: 'Kế Hoạch',
      mainIcon: Calendar,
      indicator: 'from-amber-400 to-pink-400',
      activeIcon: 'text-amber-300',
      activeBg: 'bg-amber-500/20'
    },
    {
      id: '__launcher__',
      label: 'Tất Cả',
      mainIcon: LayoutGrid,
      indicator: 'from-violet-400 to-pink-400',
      activeIcon: 'text-fuchsia-300',
      activeBg: 'bg-fuchsia-500/20'
    }
  ].map((tab) =>
    !canUseDailyPlanner && tab.id === 'daily_planner'
      ? { ...tab, id: 'super_arena', label: 'Siêu Game', mainIcon: Brain }
      : tab
  );

  return (
    <nav
      aria-label="Điều hướng di động"
      className="mobile-bottom-bar no-print md:hidden fixed bottom-0 left-0 right-0 z-[45] px-2 pt-0.5 pb-[calc(env(safe-area-inset-bottom,0px)+5px)] select-none pointer-events-none"
    >
      <div className="pointer-events-auto grid grid-cols-5 w-full mx-auto gap-0.5 items-center rounded-[22px] bg-[#120d29]/45 border border-pink-200/30 px-1 py-0.5">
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
              className="relative flex flex-col items-center justify-center min-h-[34px] py-0.5 px-0.5 rounded-xl transition-transform duration-150 cursor-pointer touch-manipulation active:scale-95 min-w-0"
            >
              {/* Native Top Active Pill Indicator */}
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute top-0 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-gradient-to-r ${tab.indicator} shadow-[0_0_6px_rgba(244,114,182,0.8)]`}
                />
              )}

              <div
                className={`relative flex items-center justify-center h-4 w-8 rounded-full transition-colors duration-150 ${
                  isActive ? `${tab.activeBg} ring-1 ring-white/20` : 'bg-transparent'
                }`}
              >
                <MainIcon
                  className={`h-[14px] w-[14px] transition-colors ${
                    isActive ? tab.activeIcon : 'text-slate-300 mobile-dock-icon-idle'
                  }`}
                  strokeWidth={isActive ? 2.4 : 1.9}
                />

                {isLauncher && isSecondaryRouteActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0 right-1.5 h-1.5 w-1.5 rounded-full bg-pink-400 shadow-[0_0_6px_rgba(244,114,182,0.9)]"
                  />
                )}

                {isChildLocked && !isActive && !isLauncher && (
                  <span className="absolute -bottom-0.5 right-1 h-3 w-3 bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </div>

              <span
                className={`mt-0.5 text-[8.5px] leading-none tracking-tight truncate max-w-full transition-colors ${
                  isActive ? 'font-black text-white mobile-dock-label-active' : 'font-bold text-slate-300 mobile-dock-label-idle'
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
