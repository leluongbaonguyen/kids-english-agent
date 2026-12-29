import { useState, useEffect, useMemo } from 'react';
import {
  Play,
  Video,
  Search,
  CheckCircle2,
  Bookmark,
  BookmarkCheck,
  Volume2,
  BookOpen,
  Sparkles,
  Plus,
  ExternalLink,
  Trash2,
  GraduationCap,
  FileEdit,
  Loader2,
  ChevronDown,
} from 'lucide-react';
import { loadSqliteVideoLessons } from '../services/sqliteDataClient.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  applyVideoOverrides
} from '../services/liveSystemConfig.js';
import {
  speakWord,
  speakChineseWord,
  speakBilingualWord,
  stopSpeaking,
} from '../services/nativeSpeechEngine.js';
import { apiRequest } from '../services/apiClient.js';
import {
  extractYouTubeId,
  setVideoComposerHandoff,
} from '../services/videoComposerService.js';
import {
  getLocalSubscriptionState,
  subscribeSubscriptionState,
  getEffectiveUserTier,
  isAdminUnrestricted,
  evaluateVideoAccess,
  evaluateCapabilityAccess,
  openSubscriptionUpgradeModal
} from '../services/subscriptionTierEngine.js';

const STORAGE_WATCHED_KEY = 'kids_video_watched_v1';
const STORAGE_BOOKMARK_KEY = 'kids_video_bookmarks_v1';
const STORAGE_CUSTOM_KEY = 'kids_video_custom_v1';
const PLAYLIST_PAGE_SIZE = 24;

function speakPhrase(text, lang, meaning = '') {
  if (!text) return;
  if (lang === 'zh' || /[\u4e00-\u9fff]/.test(String(text))) {
    speakChineseWord(text, meaning, { bilingual: Boolean(meaning) });
  } else if (meaning) {
    speakBilingualWord({ word: text, meaning }, { bilingual: true });
  } else {
    speakWord(text, { repeat: 1 });
  }
}

export default function BilingualVideoAcademyPage({ addToast, onNavigateTab }) {
  const [langFilter, setLangFilter] = useState('all'); // 'all' | 'en' | 'zh'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all'); // 'all' | 'unwatched' | 'watched' | 'bookmarked'
  const [searchQuery, setSearchQuery] = useState('');
  const [visibleCount, setVisibleCount] = useState(PLAYLIST_PAGE_SIZE);
  const [baseVideos, setBaseVideos] = useState([]);
  const [videoDataSource, setVideoDataSource] = useState('loading');
  const [activeVideoId, setActiveVideoId] = useState('');
  const [isPlayerMounted, setIsPlayerMounted] = useState(false);
  const [fetchingCustomMeta, setFetchingCustomMeta] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadSqliteVideoLessons().then((res) => {
      if (cancelled) return;
      const list = Array.isArray(res?.items) ? res.items : [];
      setBaseVideos(list);
      setVideoDataSource(res?.source || 'sqlite_edge');
      if (list[0]?.id) {
        setActiveVideoId((cur) => cur || list[0].id);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const [watchedIds, setWatchedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_WATCHED_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [bookmarkedIds, setBookmarkedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_BOOKMARK_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [customVideos, setCustomVideos] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CUSTOM_KEY) || '[]');
    } catch {
      return [];
    }
  });

  const [showAddForm, setShowAddForm] = useState(false);
  const [customForm, setCustomForm] = useState({
    title: '',
    url: '',
    channel: '',
    lang: 'en',
    level: 'Tự chọn',
    summary: '',
  });

  // Đăng ký với Eco/Sleep Manager để giải phóng iframe YouTube khi ngủ
  useEffect(() => {
    const cleanup = registerSubsystem({
      id: 'video_academy_player',
      name: 'Học Viện Video Anh–Trung',
      category: 'media',
      estMemoryMB: 18,
      canHibernate: false,
      routeScope: ['video_academy'],
      initialState: 'active',
    });
    return () => {
      cleanup();
      stopSpeaking();
    };
  }, []);

  // Refresh watched/bookmarked/custom when cross-device vault sync delivers matching keys
  useEffect(() => {
    const syncLocal = (ev) => {
      if (ev?.type === 'kids-vault-updated') {
        const kind = ev?.detail?.kind;
        if (kind !== 'cloud_delta' && kind !== 'hydrated') return;
        const keys = ev?.detail?.keys;
        if (
          Array.isArray(keys) &&
          !keys.some(
            (k) => k === STORAGE_WATCHED_KEY || k === STORAGE_BOOKMARK_KEY || k === STORAGE_CUSTOM_KEY
          )
        ) {
          return;
        }
      }
      try { setWatchedIds(JSON.parse(localStorage.getItem(STORAGE_WATCHED_KEY) || '[]')); } catch {}
      try { setBookmarkedIds(JSON.parse(localStorage.getItem(STORAGE_BOOKMARK_KEY) || '[]')); } catch {}
      try { setCustomVideos(JSON.parse(localStorage.getItem(STORAGE_CUSTOM_KEY) || '[]')); } catch {}
    };
    window.addEventListener('kids-vault-updated', syncLocal);
    window.addEventListener('kids-vault-restored', syncLocal);
    return () => {
      window.removeEventListener('kids-vault-updated', syncLocal);
      window.removeEventListener('kids-vault-restored', syncLocal);
    };
  }, []);

  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());

  useEffect(() => subscribeLiveSystemConfig(setLiveSnap), []);

  const allVideos = useMemo(
    () => [...customVideos, ...applyVideoOverrides(baseVideos, liveSnap)],
    [customVideos, baseVideos, liveSnap]
  );

  const categories = useMemo(() => {
    const set = new Set(
      allVideos
        .filter((v) => langFilter === 'all' || v.lang === langFilter)
        .map((v) => v.category)
        .filter(Boolean)
    );
    return ['all', ...Array.from(set)];
  }, [allVideos, langFilter]);

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allVideos.filter((v) => {
      if (langFilter !== 'all' && v.lang !== langFilter) return false;
      if (categoryFilter !== 'all' && v.category !== categoryFilter) return false;
      if (statusFilter === 'watched' && !watchedIds.includes(v.id)) return false;
      if (statusFilter === 'unwatched' && watchedIds.includes(v.id)) return false;
      if (statusFilter === 'bookmarked' && !bookmarkedIds.includes(v.id)) return false;
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        (v.originalTitle || '').toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        v.level.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q) ||
        (v.category || '').toLowerCase().includes(q)
      );
    });
  }, [allVideos, langFilter, categoryFilter, statusFilter, searchQuery, watchedIds, bookmarkedIds]);

  useEffect(() => {
    setVisibleCount(PLAYLIST_PAGE_SIZE);
  }, [langFilter, categoryFilter, statusFilter, searchQuery]);

  const displayedVideos = useMemo(
    () => filteredVideos.slice(0, visibleCount),
    [filteredVideos, visibleCount]
  );

  const currentVideo = useMemo(
    () => allVideos.find((v) => v.id === activeVideoId) || filteredVideos[0] || allVideos[0],
    [allVideos, activeVideoId, filteredVideos]
  );

  const toggleWatched = (id) => {
    const next = watchedIds.includes(id) ? watchedIds.filter((x) => x !== id) : [...watchedIds, id];
    setWatchedIds(next);
    try {
      localStorage.setItem(STORAGE_WATCHED_KEY, JSON.stringify(next));
    } catch {}
  };

  const toggleBookmark = (id) => {
    const next = bookmarkedIds.includes(id)
      ? bookmarkedIds.filter((x) => x !== id)
      : [...bookmarkedIds, id];
    setBookmarkedIds(next);
    try {
      localStorage.setItem(STORAGE_BOOKMARK_KEY, JSON.stringify(next));
    } catch {}
  };

  const handleSelectVideo = (video) => {
    const curUser = (() => { try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; } })();
    const idx = Math.max(1, allVideos.findIndex((v) => v.id === video?.id) + 1);
    const vidGate = evaluateVideoAccess(idx, {
      userTier: getEffectiveUserTier(curUser),
      isAdmin: isAdminUnrestricted(curUser)
    });
    if (!vidGate.allowed) {
      addToast?.(vidGate.summaryText, 'warning');
      openSubscriptionUpgradeModal({ tier: vidGate.requiredTier, reason: vidGate.summaryText });
      return;
    }
    setActiveVideoId(video.id);
    setIsPlayerMounted(true);
    markSubsystemActive('video_academy_player', 18);
  };

  const handleOpenInComposer = (video = null) => {
    const curUser = (() => { try { return JSON.parse(localStorage.getItem('v5_user_info') || 'null'); } catch { return null; } })();
    const compGate = evaluateCapabilityAccess('video_translator', {
      userTier: getEffectiveUserTier(curUser),
      isAdmin: isAdminUnrestricted(curUser)
    });
    if (!compGate.allowed) {
      addToast?.(compGate.summaryText, 'warning');
      openSubscriptionUpgradeModal({ tier: 'vip_pro', reason: compGate.summaryText });
      return;
    }
    if (video) setVideoComposerHandoff(video);
    if (onNavigateTab) {
      onNavigateTab('video_composer');
    } else {
      addToast?.('🔒 Đang bật Khóa Bé. Tắt Khóa Bé để mở Studio Soạn Thảo Video.', 'info');
    }
  };

  const handleFetchCustomMeta = async () => {
    const ytId = extractYouTubeId(customForm.url);
    if (!ytId) {
      addToast?.('⚠️ Dán link YouTube hợp lệ trước khi tự điền tên.', 'warning');
      return;
    }
    setFetchingCustomMeta(true);
    try {
      const res = await apiRequest(`/api/v1/video/metadata?id=${encodeURIComponent(ytId)}`, { timeoutMs: 6500 });
      const data = res?.data?.data || res?.data || res;
      setCustomForm((prev) => ({
        ...prev,
        title: data?.title || prev.title,
        channel: data?.authorName || prev.channel,
      }));
      addToast?.('✅ Đã tự động điền tên & kênh video!', 'success');
    } catch (err) {
      addToast?.(`⚠️ ${err?.message || 'Không lấy được thông tin video.'}`, 'warning');
    } finally {
      setFetchingCustomMeta(false);
    }
  };

  const handleAddCustomVideo = (e) => {
    e.preventDefault();
    const ytId = extractYouTubeId(customForm.url);
    if (!ytId) {
      addToast?.('⚠️ Link YouTube không hợp lệ. Vui lòng dán link dạng youtube.com/watch?v=... hoặc youtu.be/...', 'warning');
      return;
    }
    const newVid = {
      id: `custom_vid_${Date.now()}`,
      lang: customForm.lang,
      level: customForm.level || 'Tự chọn',
      category: 'Video Cá Nhân',
      youtubeId: ytId,
      title: customForm.title.trim() || 'Video Bài Giảng Tự Thêm',
      channel: customForm.channel.trim() || 'Tự sưu tầm',
      duration: 'YouTube',
      year: String(new Date().getFullYear()),
      summary: customForm.summary.trim() || 'Video bài giảng cá nhân được lưu trực tiếp trong Học Viện Video.',
      objectives: ['Xem video kết hợp ghi chú và luyện phát âm'],
      keyPoints: ['Bạn có thể đánh dấu hoàn thành, lưu yêu thích hoặc mở trong Studio Soạn Thảo để tạo giáo trình.'],
      practicePhrases: [],
      isCustom: true,
    };
    const next = [newVid, ...customVideos];
    setCustomVideos(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(next));
    } catch {}
    setCustomForm({ title: '', url: '', channel: '', lang: 'en', level: 'Tự chọn', summary: '' });
    setShowAddForm(false);
    setActiveVideoId(newVid.id);
    setIsPlayerMounted(true);
    addToast?.('🎬 Đã nạp thêm video bài giảng mới vào kho!', 'success');
  };

  const handleDeleteCustomVideo = (id) => {
    const next = customVideos.filter((v) => v.id !== id);
    setCustomVideos(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(next));
    } catch {}
    if (activeVideoId === id) {
      setActiveVideoId(baseVideos[0]?.id || '');
      setIsPlayerMounted(false);
    }
    addToast?.('🗑️ Đã xóa video tự thêm.', 'info');
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Banner — Symmetrically Centered & Compact Mobile App Header */}
      <div className="rounded-[22px] sm:rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900/95 via-indigo-950/75 to-slate-950/95 p-3.5 sm:p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center gap-3 sm:gap-4">
          <div className="space-y-1.5 sm:space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center gap-1.5 sm:gap-2 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-[10px] sm:text-xs font-black">
              <Video className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span>HỌC VIỆN VIDEO SONG NGỮ ANH – TRUNG</span>
            </div>
            <h1 className="text-lg sm:text-2xl lg:text-3xl font-black text-white tracking-tight font-heading text-balance">
              🎬 Kho Video Giảng Dạy ({allVideos.length} Bài Chọn Lọc)
            </h1>
            <p className="hidden sm:block text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto text-pretty">
              Từ <strong>44 âm IPA &amp; 12 Thì Tiếng Anh → IELTS Shadowing</strong> và{' '}
              <strong>Pinyin, Bút Thuận Chữ Hán → HSK 1–5</strong>, kèm tóm tắt trọng tâm, mẫu câu luyện nói TTS &amp; theo dõi tiến độ.
            </p>
          </div>

          <div
            data-even-mobile="true"
            className="grid grid-cols-2 sm:flex sm:flex-wrap items-center justify-center gap-2 w-full sm:w-auto"
          >
            <div className="px-3 py-2 rounded-2xl bg-slate-900/80 border border-emerald-500/30 text-[11px] sm:text-xs font-bold text-emerald-300 text-center">
              ✅ Đã xem: {watchedIds.length}/{allVideos.length}
            </div>
            <button
              type="button"
              onClick={() => handleOpenInComposer(null)}
              className="child-lock-hide px-3 sm:px-4 py-2 rounded-2xl bg-gradient-to-r from-fuchsia-500 via-pink-500 to-amber-500 text-white text-[11px] sm:text-xs font-black shadow-lg hover:brightness-110 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <FileEdit className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">✍️ Video → Văn Bản</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-3 sm:px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-[11px] sm:text-xs font-black shadow-lg hover:brightness-110 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Thêm YouTube</span>
            </button>
            {onNavigateTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_theory')}
                  className="child-lock-hide px-3 sm:px-3.5 py-2 rounded-2xl bg-slate-900 border border-indigo-400/30 text-indigo-200 hover:text-white text-[11px] sm:text-xs font-bold cursor-pointer truncate"
                >
                  📖 Lý Thuyết Anh
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('chinese_theory')}
                  className="child-lock-hide px-3 sm:px-3.5 py-2 rounded-2xl bg-slate-900 border border-rose-400/30 text-rose-200 hover:text-white text-[11px] sm:text-xs font-bold cursor-pointer truncate"
                >
                  🏮 Lý Thuyết Trung
                </button>
              </>
            )}
          </div>
        </div>

        {/* Form thêm video YouTube cá nhân */}
        {showAddForm && (
          <form
            onSubmit={handleAddCustomVideo}
            className="mt-4 pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3"
          >
            <input
              type="text"
              required
              placeholder="Tên bài giảng (VD: Luyện nghe IELTS Part 1)"
              value={customForm.title}
              onChange={(e) => setCustomForm({ ...customForm, title: e.target.value })}
              className="rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
            <div className="flex gap-1.5">
              <input
                type="text"
                required
                placeholder="Link YouTube (youtube.com/watch?v=...)"
                value={customForm.url}
                onChange={(e) => setCustomForm({ ...customForm, url: e.target.value })}
                className="flex-1 min-w-0 rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="button"
                disabled={fetchingCustomMeta}
                onClick={handleFetchCustomMeta}
                className="px-2.5 py-2 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500/30 text-[11px] font-bold shrink-0 cursor-pointer disabled:opacity-60"
                title="Tự điền tên & kênh từ YouTube"
              >
                {fetchingCustomMeta ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : '🔎'}
              </button>
            </div>
            <select
              value={customForm.lang}
              onChange={(e) => setCustomForm({ ...customForm, lang: e.target.value })}
              className="rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-white focus:border-cyan-400 focus:outline-none"
            >
              <option value="en">🇬🇧 Tiếng Anh</option>
              <option value="zh">🇨🇳 Tiếng Trung</option>
            </select>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ghi chú ngắn..."
                value={customForm.summary}
                onChange={(e) => setCustomForm({ ...customForm, summary: e.target.value })}
                className="flex-1 rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs cursor-pointer shrink-0"
              >
                Lưu
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Filter Bar — Evenly Centered (EXACT 4 EVEN TABS) */}
      <div className="flex flex-col items-center gap-3 bg-slate-900/80 border border-white/10 rounded-2xl p-3.5">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full max-w-2xl">
          {[
            { id: 'all', label: `✨ Tất cả (${allVideos.length})` },
            { id: 'en', label: `🇬🇧 Anh (${allVideos.filter((v) => v.lang === 'en').length})` },
            { id: 'zh', label: `🇨🇳 Trung (${allVideos.filter((v) => v.lang === 'zh').length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setLangFilter(tab.id);
                setStatusFilter('all');
                setCategoryFilter('all');
              }}
              className={`w-full px-2.5 py-2 rounded-xl text-xs font-black transition cursor-pointer text-center truncate ${
                langFilter === tab.id && statusFilter !== 'bookmarked'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
          <button
            type="button"
            onClick={() => {
              setLangFilter('all');
              setCategoryFilter('all');
              setStatusFilter((prev) => (prev === 'bookmarked' ? 'all' : 'bookmarked'));
            }}
            className={`w-full px-2.5 py-2 rounded-xl text-xs font-black transition cursor-pointer text-center truncate ${
              statusFilter === 'bookmarked'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-slate-800 text-amber-200 hover:bg-slate-700'
            }`}
          >
            ⭐ Yêu thích ({bookmarkedIds.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-1.5 w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-indigo-500/30 border border-indigo-400 text-white'
                  : 'bg-slate-950/60 border border-white/5 text-slate-400 hover:text-white'
              }`}
            >
              {cat === 'all' ? 'Mọi chuyên đề' : cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 w-full">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm IPA, 12 thì, IELTS, Pinyin, HSK 3.0, Lucy, Grace..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full rounded-xl bg-slate-950/80 border border-slate-700 pl-8 pr-3 py-2 text-xs text-white text-center placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl bg-slate-950/80 border border-slate-700 px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            aria-label="Lọc trạng thái học"
          >
            <option value="all">📋 Mọi trạng thái</option>
            <option value="unwatched">🆕 Chưa xem</option>
            <option value="watched">✅ Đã xem ({watchedIds.length})</option>
            <option value="bookmarked">⭐ Yêu thích ({bookmarkedIds.length})</option>
          </select>
        </div>
      </div>

      {/* Main Theater Layout: Player + Study Guide (Left 7 cols) & Playlist (Right 5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* LEFT: Video Theater & Super-Detailed Notes */}
        <div className="lg:col-span-7 xl:col-span-8 space-y-4">
          {currentVideo && (
            <div className="rounded-3xl border border-white/10 bg-slate-950/90 overflow-hidden shadow-2xl">
              {/* 16:9 Lazy-Mounted Video Stage */}
              <div className="relative aspect-video bg-slate-900">
                {isPlayerMounted ? (
                  <iframe
                    key={currentVideo.youtubeId}
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${currentVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
                    title={currentVideo.title}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSelectVideo(currentVideo)}
                    className="group relative w-full h-full flex items-center justify-center cursor-pointer overflow-hidden"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${currentVideo.youtubeId}/hqdefault.jpg`}
                      alt={currentVideo.title}
                      className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
                    <div className="relative z-10 flex flex-col items-center gap-3 px-4 text-center">
                      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-tr from-rose-500 to-pink-500 text-white shadow-[0_0_30px_rgba(244,63,94,0.65)] group-hover:scale-110 transition">
                        <Play className="h-7 w-7 fill-current ml-0.5" />
                      </span>
                      <span className="px-4 py-1.5 rounded-full bg-slate-950/85 border border-white/20 text-xs font-black text-white">
                        ▶️ Bấm để phát bài giảng ngay (Tiết kiệm RAM khi chưa xem)
                      </span>
                    </div>
                  </button>
                )}
              </div>

              {/* Video Title & Actions */}
              <div className="p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${
                          currentVideo.lang === 'zh'
                            ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                        }`}
                      >
                        {currentVideo.lang === 'zh' ? '🇨🇳 Tiếng Trung' : '🇬🇧 Tiếng Anh'}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-indigo-500/20 text-indigo-200 border border-indigo-400/30">
                        {currentVideo.level}
                      </span>
                      {currentVideo.year && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-200 border border-amber-400/30">
                          {currentVideo.year}
                        </span>
                      )}
                      <span className="text-[11px] text-slate-400 font-semibold">
                        Kênh: {currentVideo.channel}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white">{currentVideo.title}</h2>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => handleOpenInComposer(currentVideo)}
                      className="child-lock-hide px-3 py-1.5 rounded-xl text-xs font-black bg-gradient-to-r from-fuchsia-500 to-indigo-500 text-white hover:brightness-110 flex items-center gap-1.5 cursor-pointer shadow transition"
                    >
                      <FileEdit className="h-3.5 w-3.5" />
                      Soạn văn bản học
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWatched(currentVideo.id)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition ${
                        watchedIds.includes(currentVideo.id)
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
                          : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-emerald-400'
                      }`}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {watchedIds.includes(currentVideo.id) ? 'Đã học xong' : 'Đánh dấu xong'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(currentVideo.id)}
                      className={`p-2 rounded-xl border cursor-pointer transition ${
                        bookmarkedIds.includes(currentVideo.id)
                          ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                          : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-amber-300'
                      }`}
                      title="Lưu bài giảng yêu thích"
                    >
                      {bookmarkedIds.includes(currentVideo.id) ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                    <a
                      href={`https://www.youtube.com/watch?v=${currentVideo.youtubeId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 rounded-xl bg-slate-900 border border-slate-700 text-slate-300 hover:text-white"
                      title="Mở trên YouTube"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed bg-slate-900/70 border border-white/5 rounded-2xl p-3.5">
                  {currentVideo.summary}
                </p>

                {/* Mục tiêu & Trọng tâm kiến thức */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-indigo-950/35 border border-indigo-500/25 p-4 space-y-2">
                    <h3 className="text-xs font-black text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                      <GraduationCap className="h-4 w-4" />
                      Mục Tiêu Sau Khi Xem
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {(currentVideo.objectives || []).map((obj, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-indigo-400 font-black">•</span>
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl bg-emerald-950/30 border border-emerald-500/25 p-4 space-y-2">
                    <h3 className="text-xs font-black text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4" />
                      Ghi Nhớ Trọng Tâm Siêu Chi Tiết
                    </h3>
                    <ul className="space-y-1.5 text-xs text-slate-200">
                      {(currentVideo.keyPoints || []).map((kp, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-emerald-400 font-black">✓</span>
                          <span>{kp}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Mẫu câu thực hành kèm TTS */}
                {currentVideo.practicePhrases && currentVideo.practicePhrases.length > 0 && (
                  <div className="rounded-2xl bg-slate-900/90 border border-cyan-500/25 p-4 space-y-2.5">
                    <h3 className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="h-4 w-4 text-yellow-300" />
                      Mẫu Câu Thực Hành Theo Video (Bấm 🔊 Để Nghe & Nhại Âm)
                    </h3>
                    <div className="space-y-2">
                      {currentVideo.practicePhrases.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-3 rounded-xl bg-slate-950/80 border border-white/5 p-3"
                        >
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-sm font-black text-white">{item.text}</div>
                            <div className="text-[11px] font-mono-code text-cyan-300">{item.phonetic}</div>
                            <div className="text-xs text-slate-400">{item.meaning}</div>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => speakPhrase(item.text, currentVideo.lang)}
                              className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 transition cursor-pointer"
                              title="Nghe phát âm mẫu"
                            >
                              <Volume2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Từ vựng trọng tâm của video */}
                {currentVideo.vocabulary && currentVideo.vocabulary.length > 0 && (
                  <div className="rounded-2xl bg-slate-900/90 border border-fuchsia-500/25 p-4 space-y-2.5">
                    <h3 className="text-xs font-black text-fuchsia-300 uppercase tracking-wider flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4 text-fuchsia-300" />
                      Từ Vựng Trọng Tâm Trong Video ({currentVideo.vocabulary.length} từ)
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {currentVideo.vocabulary.map((vc, idx) => (
                        <div key={idx} className="rounded-xl bg-slate-950/80 border border-white/5 p-2.5 flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-black text-white">{vc.word}</span>
                              {vc.pos && <span className="text-[10px] text-amber-300 font-semibold">({vc.pos})</span>}
                            </div>
                            <div className="text-[10px] font-mono-code text-cyan-300">{vc.phonetic}</div>
                            <div className="text-[11px] text-emerald-200">{vc.meaning}</div>
                            {vc.example && <div className="text-[10px] text-slate-400 italic">{vc.example}</div>}
                          </div>
                          <button
                            type="button"
                            onClick={() => speakPhrase(vc.word, currentVideo.lang, vc.meaning)}
                            className="p-1.5 rounded-lg bg-fuchsia-500/15 text-fuchsia-200 hover:bg-fuchsia-500 hover:text-slate-950 shrink-0 cursor-pointer"
                            title="Nghe song ngữ từ vựng"
                          >
                            <Volume2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT: Playlist Column */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-300">
              Danh Sách Bài Giảng ({filteredVideos.length} video)
            </h3>
            <span className="text-[11px] text-slate-400">Bấm để phát</span>
          </div>

          <div className="space-y-2 max-h-[820px] overflow-y-auto custom-scrollbar pr-1">
            {displayedVideos.map((vid) => {
              const isSelected = currentVideo?.id === vid.id;
              const isWatched = watchedIds.includes(vid.id);
              const isSaved = bookmarkedIds.includes(vid.id);
              return (
                <div
                  key={vid.id}
                  onClick={() => handleSelectVideo(vid)}
                  className={`group flex gap-3 p-2.5 rounded-2xl border transition cursor-pointer ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-950/40 shadow-lg ring-1 ring-cyan-400/40'
                      : 'border-white/10 bg-slate-900/75 hover:border-slate-600 hover:bg-slate-900'
                  }`}
                >
                  <div className="relative w-28 h-16 rounded-xl overflow-hidden bg-slate-950 shrink-0">
                    <img
                      src={`https://i.ytimg.com/vi/${vid.youtubeId}/mqdefault.jpg`}
                      alt={vid.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                      loading="lazy"
                    />
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-slate-950/85 text-[9px] font-black text-white">
                      {vid.lang === 'zh' ? '🇨🇳' : '🇬🇧'}
                    </span>
                  </div>

                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black text-cyan-300 truncate">{vid.level}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        {isWatched && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                        {isSaved && <BookmarkCheck className="h-3.5 w-3.5 text-amber-400" />}
                        {vid.isCustom && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteCustomVideo(vid.id);
                            }}
                            className="p-0.5 text-rose-400 hover:text-rose-300"
                            title="Xóa video cá nhân"
                          >
                            <Trash2 className="h-3 w-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <h4 className="text-xs font-bold text-white line-clamp-2 leading-snug">{vid.title}</h4>
                    <div className="text-[10px] text-slate-400 truncate">
                      {vid.year ? `${vid.year} • ` : ''}{vid.category} • {vid.channel}
                    </div>
                  </div>
                </div>
              );
            })}

            {displayedVideos.length < filteredVideos.length && (
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + PLAYLIST_PAGE_SIZE)}
                className="w-full py-2.5 rounded-2xl bg-slate-900 hover:bg-slate-800 border border-cyan-400/35 text-cyan-200 text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer transition"
              >
                <ChevronDown className="h-4 w-4" />
                <span>Xem thêm video ({filteredVideos.length - displayedVideos.length} video còn lại)</span>
              </button>
            )}

            {filteredVideos.length === 0 && (
              <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 text-center text-xs text-slate-400">
                Không tìm thấy video phù hợp. Hãy thử từ khóa khác hoặc bấm &ldquo;Thêm Video YouTube&rdquo;!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
