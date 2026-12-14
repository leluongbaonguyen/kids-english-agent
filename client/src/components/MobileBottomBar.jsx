import React from 'react';
import { Home, BookOpen, Calendar, Languages, LayoutGrid, Lock } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

const PINNED_IDS = new Set(['home', 'flashcards', 'chinese_dict', 'daily_planner']);

export function MobileBottomBar({ activeTab, setActiveTab }) {
  const { isChildLocked, requestUnlock } = useChildLock();
  const isSecondaryRouteActive = Boolean(activeTab && !PINNED_IDS.has(activeTab));

  const tabs = [
    {
      id: 'home',
      label: 'Trung Tâm',
      mainIcon: Home,
      gradient: 'from-pink-400 to-purple-500',
      glowColor: 'text-pink-300',
    },
    {
      id: 'flashcards',
      label: 'Anh Ngữ',
      mainIcon: BookOpen,
      gradient: 'from-sky-400 to-indigo-500',
      glowColor: 'text-sky-300',
    },
    {
      id: 'chinese_dict',
      label: 'Tiếng Trung',
      mainIcon: Languages,
      gradient: 'from-rose-400 to-amber-500',
      glowColor: 'text-rose-300',
    },
    {
      id: 'daily_planner',
      label: 'Kế Hoạch',
      mainIcon: Calendar,
      gradient: 'from-amber-400 to-pink-500',
      glowColor: 'text-amber-300',
    },
    {
      id: '__launcher__',
      label: 'Tất Cả',
      mainIcon: LayoutGrid,
      gradient: 'from-fuchsia-400 to-pink-500',
      glowColor: 'text-fuchsia-300',
    },
  ];

  return (
    <nav
      aria-label="Điều hướng di động"
      className="no-print md:hidden fixed bottom-0 left-0 right-0 z-[45] rounded-t-3xl bg-gradient-to-r from-[#140d28]/95 via-[#181032]/95 to-[#101632]/95 backdrop-blur-xl border-t-2 border-pink-300/25 px-2 py-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] shadow-[0_-8px_28px_rgba(236,72,153,0.22)] select-none"
    >
      <div className="grid grid-cols-5 w-full max-w-lg mx-auto gap-1 items-center">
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
              className={`relative flex flex-col items-center justify-center py-1 px-0.5 rounded-2xl transition-transform duration-150 cursor-pointer touch-manipulation active:scale-95 group min-w-0 ${
                isActive ? '-translate-y-0.5' : 'opacity-85 hover:opacity-100'
              }`}
            >
              <div
                data-4d-icon="true"
                className={`icon-4d-nav relative flex items-center justify-center h-8 w-8 rounded-xl transition-all duration-200 ${
                  isActive
                    ? `icon-4d-nav-active bg-gradient-to-tr ${tab.gradient} border border-white/60 shadow-[0_6px_16px_rgba(244,114,182,0.5),inset_0_1.5px_0_rgba(255,255,255,0.55)] -translate-y-0.5 scale-110`
                    : isLauncher
                    ? 'bg-pink-500/20 border border-pink-300/35'
                    : 'bg-slate-900/90 border border-white/10 group-hover:border-pink-300/30'
                }`}
              >
                <MainIcon
                  className={`h-4 w-4 ${
                    isActive ? 'text-white' : tab.glowColor
                  }`}
                />
                {isChildLocked && !isActive && !isLauncher && (
                  <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </div>
              <span
                className={`mt-0.5 text-[10px] font-bold truncate max-w-full ${
                  isActive ? 'text-white' : 'text-slate-300'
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
