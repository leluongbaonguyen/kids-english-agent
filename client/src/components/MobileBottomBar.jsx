import { Home, Map, BookOpen, Languages, LayoutGrid, Lock } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

/**
 * MobileBottomBar — Native 5-Tab Mobile App Bottom Navigation (v114)
 *
 * Follows best-in-class mobile language learning UX (Duolingo + HelloChinese + Apple HIG):
 *  1. Học (Native Home Hub)
 *  2. Lộ Trình (Bilingual CEFR + HSK Path)
 *  3. Anh 3D (3D English Vocab)
 *  4. Trung HSK (HSK 1–9 & CBT)
 *  5. Ứng Dụng (Full Native App Sheet: Games, Exams, Planner, Chat, Zoom, Voice & Settings)
 */
export function MobileBottomBar({ activeTab, setActiveTab }) {
  const { isChildLocked, requestUnlock } = useChildLock();
  const pinnedIds = new Set(['home', 'detailed_path', 'flashcards', 'chinese_dict']);
  const isSecondaryRouteActive = Boolean(activeTab && !pinnedIds.has(activeTab));

  const tabs = [
    {
      id: 'home',
      label: 'Học',
      mainIcon: Home,
      indicator: 'from-pink-400 via-fuchsia-400 to-purple-400',
      activeIcon: 'text-pink-300',
      activeBg: 'bg-pink-500/22'
    },
    {
      id: 'detailed_path',
      label: 'Lộ Trình',
      mainIcon: Map,
      indicator: 'from-amber-300 to-pink-400',
      activeIcon: 'text-amber-300',
      activeBg: 'bg-amber-500/22'
    },
    {
      id: 'flashcards',
      label: 'Anh 3D',
      mainIcon: BookOpen,
      indicator: 'from-cyan-400 to-sky-400',
      activeIcon: 'text-cyan-300',
      activeBg: 'bg-cyan-500/22'
    },
    {
      id: 'chinese_dict',
      label: 'Trung HSK',
      mainIcon: Languages,
      indicator: 'from-rose-400 to-amber-400',
      activeIcon: 'text-rose-300',
      activeBg: 'bg-rose-500/22'
    },
    {
      id: '__launcher__',
      label: 'Ứng Dụng',
      mainIcon: LayoutGrid,
      indicator: 'from-violet-400 to-pink-400',
      activeIcon: 'text-fuchsia-300',
      activeBg: 'bg-fuchsia-500/22'
    }
  ];

  return (
    <nav
      aria-label="Điều hướng ứng dụng di động"
      data-mobile-native-dock="true"
      data-solid-mobile-dock="true"
      className="mobile-bottom-bar no-print md:hidden fixed bottom-0 left-0 right-0 z-[55] px-2 pt-1 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] select-none pointer-events-none"
    >
      <div className="pointer-events-auto grid grid-cols-5 w-full mx-auto gap-1 items-center rounded-[22px] bg-[#160e30] border-2 border-pink-400/55 px-2 py-2 shadow-[0_-8px_28px_rgba(6,3,20,0.72)]">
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
              className="relative flex flex-col items-center justify-center min-h-[34px] py-1 px-0.5 rounded-2xl transition-transform duration-150 cursor-pointer touch-manipulation active:scale-95 min-w-0"
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className={`absolute -top-0.5 left-1/2 -translate-x-1/2 w-7 h-[3px] rounded-full bg-gradient-to-r ${tab.indicator} shadow-[0_0_8px_rgba(244,114,182,0.85)]`}
                />
              )}

              <div
                className={`relative flex items-center justify-center h-7 w-11 rounded-xl transition-colors duration-150 ${
                  isActive ? `${tab.activeBg} ring-1 ring-pink-300/50` : 'bg-white/[0.04]'
                }`}
              >
                <MainIcon
                  className={`h-[20px] w-[20px] transition-colors ${
                    isActive ? tab.activeIcon : 'text-pink-100/90 mobile-dock-icon-idle'
                  }`}
                  strokeWidth={isActive ? 2.5 : 2.15}
                />

                {isLauncher && isSecondaryRouteActive && (
                  <span
                    aria-hidden="true"
                    className="absolute top-0.5 right-1.5 h-2 w-2 rounded-full bg-pink-400 shadow-[0_0_6px_rgba(244,114,182,0.9)]"
                  />
                )}

                {isChildLocked && !isActive && !isLauncher && (
                  <span className="absolute -bottom-0.5 right-1 h-3.5 w-3.5 bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </div>

              <span
                className={`mt-1 text-[8.5px] leading-tight tracking-tight truncate max-w-full transition-colors ${
                  isActive ? 'font-black text-white mobile-dock-label-active' : 'font-extrabold text-pink-100/85 mobile-dock-label-idle'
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
