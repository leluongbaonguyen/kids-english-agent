import { Lock, Unlock, Crown, Sparkles, ArrowRight, BookOpen } from 'lucide-react';
import {
  EXCLUSIVE_TIER_COURSES,
  evaluateExclusiveCourseAccess,
  openSubscriptionUpgradeModal,
  getTierMeta,
  formatVnd
} from '../services/subscriptionTierEngine.js';

/**
 * ExclusiveTierCoursesSection — 3 Distinct Separated Course Tiers (v118)
 *
 * Visually & logically separates:
 *   1. 🌸 Khóa Cơ Bản (Mở Sẵn · Cấp 1)
 *   2. 💎 Khóa Riêng Biệt Gói Nâng Cao (CHỈ nâng cấp gói Nâng Cao / VIP Pro mới mở!)
 *   3. 👑 Khóa Riêng Biệt Gói VIP Pro (CHỈ nâng cấp gói VIP Pro mới mở!)
 */
export default function ExclusiveTierCoursesSection({
  userTier = 'basic',
  isAdmin = false,
  billingConfig = null,
  onNavigateTab,
  addToast
}) {
  const prices = billingConfig?.pricesVnd || { basic: 0, advanced: 199000, vip_pro: 499000 };

  const groups = [
    {
      tierId: 'basic',
      title: '🌸 Khóa Cơ Bản — Mở Sẵn Từ Cấp 1',
      subtitle: 'Học miễn phí ngay lập tức để nắm chắc bảng chữ cái Anh–Trung & nền tảng Cấp 1.',
      headerCls: 'text-pink-200 border-pink-300/35 bg-pink-500/10',
      courses: EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'basic')
    },
    {
      tierId: 'advanced',
      title: `💎 Khóa Riêng Biệt Gói Nâng Cao (${formatVnd(prices.advanced ?? 199000)}) — Chỉ Nâng Cấp Mới Mở`,
      subtitle: 'Đóng khóa riêng biệt hoàn toàn: không tự mở bằng điểm Cấp 1 — nâng cấp Gói Nâng Cao hoặc VIP Pro (hoặc Admin mở) để học ngay.',
      headerCls: 'text-fuchsia-100 border-pink-400/55 bg-gradient-to-r from-pink-500/18 to-fuchsia-500/15',
      courses: EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'advanced')
    },
    {
      tierId: 'vip_pro',
      title: `👑 Khóa Riêng Biệt Gói VIP Pro (${formatVnd(prices.vip_pro ?? 499000)}) — Độc Quyền Cao Nhất`,
      subtitle: 'Toàn bộ chương trình đỉnh cao A0→C2, HSK 7–9 CSC, Dịch Video Whisper AI & Lớp Zoom — chỉ mở khi nâng cấp VIP Pro.',
      headerCls: 'text-rose-100 border-rose-400/65 bg-gradient-to-r from-rose-500/22 to-pink-500/18',
      courses: EXCLUSIVE_TIER_COURSES.filter((c) => c.requiredTier === 'vip_pro')
    }
  ];

  const handleOpenCourse = (course) => {
    const access = evaluateExclusiveCourseAccess(course, { userTier, isAdmin });
    if (!access.allowed) {
      addToast?.(access.summaryText, 'warning');
      openSubscriptionUpgradeModal({
        tier: course.requiredTier,
        reason: `Mở khóa riêng biệt "${course.title}" (${access.tierMeta.icon} Gói ${access.tierMeta.name})`
      });
      return;
    }
    if (course.targetSubTab && course.targetTab === 'phonetics') {
      try { sessionStorage.setItem('kids_phonetics_target_tab', course.targetSubTab); } catch {}
    }
    if (course.targetSubSection && course.targetTab === 'chinese_dict') {
      try { sessionStorage.setItem('kids_zh_target_section', course.targetSubSection); } catch {}
    }
    onNavigateTab?.(course.targetTab);
  };

  return (
    <section
      data-exclusive-tier-courses="true"
      className="studio-surface rounded-3xl p-4 sm:p-5 space-y-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-pink-300/20 pb-3.5">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-pink-500/20 border border-pink-300/50 text-pink-100 text-[10.5px] font-black uppercase tracking-wider">
            <Crown className="w-3.5 h-3.5 text-pink-300" />
            <span>Hệ Khóa Học Tách Biệt Theo 3 Gói</span>
          </div>
          <h3 className="text-base sm:text-lg font-black text-white font-heading">
            Khóa Học Riêng Biệt — Chỉ Nâng Cấp Mới Mở Khóa
          </h3>
        </div>
        {!isAdmin && userTier !== 'vip_pro' && (
          <button
            type="button"
            onClick={() => openSubscriptionUpgradeModal({ tier: userTier === 'basic' ? 'advanced' : 'vip_pro' })}
            className="rose-btn-primary px-4 py-2 rounded-xl text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Nâng Cấp Mở Khóa Ngay</span>
          </button>
        )}
      </div>

      <div className="space-y-4">
        {groups.map((grp) => {
          const groupMeta = getTierMeta(grp.tierId);
          return (
            <div key={grp.tierId} data-exclusive-tier-group={grp.tierId} className="space-y-2.5">
              <div className={`rounded-2xl border px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 ${grp.headerCls}`}>
                <div className="min-w-0">
                  <div className="text-xs sm:text-sm font-black text-white">{grp.title}</div>
                  <div className="text-[11px] text-pink-100/85">{grp.subtitle}</div>
                </div>
                {grp.tierId !== 'basic' && !isAdmin && userTier !== 'vip_pro' && !(userTier === 'advanced' && grp.tierId === 'advanced') && (
                  <button
                    type="button"
                    onClick={() => openSubscriptionUpgradeModal({ tier: grp.tierId })}
                    className="px-3 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/40 text-white text-[10.5px] font-black cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    🔒 Nâng cấp {groupMeta.name} →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {grp.courses.map((course) => {
                  const access = evaluateExclusiveCourseAccess(course, { userTier, isAdmin });
                  const locked = !access.allowed;
                  return (
                    <div
                      key={course.id}
                      data-exclusive-course={course.id}
                      data-exclusive-locked={locked ? 'true' : 'false'}
                      className={`rounded-2xl p-4 border flex flex-col justify-between gap-3 transition ${
                        locked
                          ? 'bg-[#170e2c]/70 border-pink-400/35'
                          : 'bg-[#21133c]/65 border-pink-300/60 hover:border-pink-200'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <span className="w-10 h-10 rounded-xl bg-pink-500/20 border border-pink-300/45 flex items-center justify-center text-xl shrink-0">
                              {locked ? '🔒' : course.icon}
                            </span>
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-white/10 text-pink-100">
                                  {course.lang}
                                </span>
                                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                                  locked
                                    ? 'bg-rose-500/20 border-rose-300/50 text-rose-200'
                                    : 'bg-emerald-500/20 border-emerald-300/50 text-emerald-200'
                                }`}>
                                  {locked ? `🔒 ${course.badge}` : '✓ Đã Mở Khóa'}
                                </span>
                              </div>
                              <h4 className="text-xs sm:text-sm font-black text-white mt-1 leading-snug">
                                {course.title}
                              </h4>
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-200/90 leading-relaxed">
                          {course.subtitle}
                        </p>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-pink-300/15">
                        <span className="text-[10.5px] font-mono-code font-bold text-pink-200/90">
                          {course.lessonsCount} bài • {course.duration}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleOpenCourse(course)}
                          className={`px-3 py-1.5 rounded-xl text-[11px] font-black inline-flex items-center gap-1.5 cursor-pointer transition ${
                            locked
                              ? 'rose-btn-soft hover:brightness-115'
                              : 'rose-btn-primary hover:brightness-110'
                          }`}
                        >
                          {locked ? (
                            <>
                              <Lock className="w-3 h-3" />
                              <span>Mở khóa {access.tierMeta.name}</span>
                            </>
                          ) : (
                            <>
                              <BookOpen className="w-3 h-3" />
                              <span>Vào Học Ngay</span>
                              <ArrowRight className="w-3 h-3" />
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
