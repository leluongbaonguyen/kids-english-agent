import React from 'react';
import { Home, BookOpen, Gamepad2, Compass, Repeat, Languages, Lock } from 'lucide-react';
import { scrollToTop } from '../utils/scrollHelper.js';
import { useChildLock } from '../contexts/ChildLockContext.jsx';

export function MobileBottomBar({ activeTab, setActiveTab }) {
  const { isChildLocked, requestUnlock } = useChildLock();

  const tabs = [
    {
      id: 'home',
      label: 'Trung Tâm',
      mainIcon: Home,
      gradient: 'from-cyan-400 to-indigo-500',
      glowColor: 'text-cyan-300',
    },
    {
      id: 'flashcards',
      label: 'Anh Ngữ 3D',
      mainIcon: BookOpen,
      gradient: 'from-sky-400 to-blue-600',
      glowColor: 'text-sky-300',
    },
    {
      id: 'chinese_dict',
      label: 'Tiếng Trung',
      mainIcon: Languages,
      gradient: 'from-rose-500 to-amber-500',
      glowColor: 'text-rose-300',
    },
    {
      id: 'detailed_path',
      label: 'Lộ Trình',
      mainIcon: Compass,
      gradient: 'from-amber-400 to-orange-500',
      glowColor: 'text-amber-300',
    },
    {
      id: 'review_cycles',
      label: 'Ôn Tập SRS',
      mainIcon: Repeat,
      gradient: 'from-emerald-400 to-teal-600',
      glowColor: 'text-emerald-300',
    },
    {
      id: 'games',
      label: 'Game 3D',
      mainIcon: Gamepad2,
      gradient: 'from-pink-500 to-purple-600',
      glowColor: 'text-pink-300',
    },
  ];

  return (
    <div className="no-print md:hidden fixed bottom-0 left-0 right-0 z-[45] rounded-t-3xl bg-gradient-to-r from-[#140d28]/95 via-[#181032]/95 to-[#101632]/95 backdrop-blur-xl border-t-2 border-pink-300/25 px-1.5 py-1.5 pb-[calc(env(safe-area-inset-bottom,0px)+6px)] shadow-[0_-8px_28px_rgba(236,72,153,0.22)] select-none">
      <div className="grid grid-cols-6 w-full max-w-lg mx-auto gap-1 items-center">
        {tabs.map((tab) => {
          const MainIcon = tab.mainIcon;
          const isActive =
            activeTab === tab.id ||
            (tab.id === 'games' && (activeTab === 'memory_game' || activeTab === 'quiz' || activeTab === 'zh_flip_game'));

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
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
              className={`relative flex flex-col items-center justify-center py-1 px-0.5 rounded-xl transition-transform duration-150 cursor-pointer touch-manipulation active:scale-95 group min-w-0 ${
                isActive ? '-translate-y-0.5' : 'opacity-75 hover:opacity-100'
              }`}
            >
              <div
                className={`relative flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-xl transition-colors duration-150 ${
                  isActive
                    ? `bg-gradient-to-tr ${tab.gradient} border border-white/40 shadow-md`
                    : 'bg-slate-900 border border-white/10 group-hover:border-white/25'
                }`}
              >
                <MainIcon
                  className={`h-4 w-4 sm:h-5 sm:w-5 ${
                    isActive ? 'text-white' : tab.glowColor
                  }`}
                />
                {isChildLocked && !isActive && (
                  <span className="absolute -bottom-1 -right-1 h-3.5 w-3.5 bg-amber-400 text-slate-950 rounded-full flex items-center justify-center shadow">
                    <Lock className="h-2 w-2" />
                  </span>
                )}
              </div>

              <span
                className={`text-[9px] sm:text-[10px] font-bold mt-0.5 truncate w-full text-center ${
                  isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-200'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
