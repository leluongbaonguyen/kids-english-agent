import React, { useState, useEffect, useMemo } from 'react';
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
} from 'lucide-react';
import { VIDEO_LESSONS_DATABASE } from '../data/videoLessonsDatabase.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig,
  applyVideoOverrides
} from '../services/liveSystemConfig.js';

const STORAGE_WATCHED_KEY = 'kids_video_watched_v1';
const STORAGE_BOOKMARK_KEY = 'kids_video_bookmarks_v1';
const STORAGE_CUSTOM_KEY = 'kids_video_custom_v1';

function extractYouTubeId(input) {
  if (!input) return '';
  const trimmed = input.trim();
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const match = trimmed.match(/(?:v=|\/embed\/|youtu\.be\/|\/shorts\/)([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : '';
}

function speakPhrase(text, lang) {
  if (typeof window === 'undefined' || !window.speechSynthesis || !text) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = lang === 'zh' ? 'zh-CN' : 'en-US';
    utter.rate = lang === 'zh' ? 0.85 : 0.92;
    window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', { detail: { isSpeaking: true } }));
    utter.onend = () =>
      window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', { detail: { isSpeaking: false } }));
    utter.onerror = () =>
      window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', { detail: { isSpeaking: false } }));
    window.speechSynthesis.speak(utter);
  } catch (err) {
    console.warn('TTS error:', err);
  }
}

export default function BilingualVideoAcademyPage({ addToast, onNavigateTab }) {
  const [langFilter, setLangFilter] = useState('all'); // 'all' | 'en' | 'zh'
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeVideoId, setActiveVideoId] = useState(VIDEO_LESSONS_DATABASE[0].id);
  const [isPlayerMounted, setIsPlayerMounted] = useState(false);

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
      canHibernate: true,
      routeScope: ['video_academy'],
      initialState: 'active',
      onIdle: () => setIsPlayerMounted(false),
      onSleep: () => setIsPlayerMounted(false),
    });
    return () => cleanup();
  }, []);

  const [liveSnap, setLiveSnap] = useState(() => getLiveSystemSnapshot());

  useEffect(() => subscribeLiveSystemConfig(setLiveSnap), []);

  const allVideos = useMemo(
    () => [...customVideos, ...applyVideoOverrides(VIDEO_LESSONS_DATABASE, liveSnap)],
    [customVideos, liveSnap]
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
      if (!q) return true;
      return (
        v.title.toLowerCase().includes(q) ||
        v.summary.toLowerCase().includes(q) ||
        v.level.toLowerCase().includes(q) ||
        v.channel.toLowerCase().includes(q)
      );
    });
  }, [allVideos, langFilter, categoryFilter, searchQuery]);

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
    setActiveVideoId(video.id);
    setIsPlayerMounted(true);
    markSubsystemActive('video_academy_player', 18);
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
      channel: 'Tự sưu tầm',
      duration: 'YouTube',
      summary: customForm.summary.trim() || 'Video bài giảng cá nhân được lưu trực tiếp trong Học Viện Video.',
      objectives: ['Xem video kết hợp ghi chú và luyện phát âm'],
      keyPoints: ['Bạn có thể đánh dấu hoàn thành hoặc lưu yêu thích bài giảng này.'],
      practicePhrases: [],
      isCustom: true,
    };
    const next = [newVid, ...customVideos];
    setCustomVideos(next);
    try {
      localStorage.setItem(STORAGE_CUSTOM_KEY, JSON.stringify(next));
    } catch {}
    setCustomForm({ title: '', url: '', lang: 'en', level: 'Tự chọn', summary: '' });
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
      setActiveVideoId(VIDEO_LESSONS_DATABASE[0].id);
      setIsPlayerMounted(false);
    }
    addToast?.('🗑️ Đã xóa video tự thêm.', 'info');
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Header Banner — Symmetrically Centered */}
      <div className="rounded-3xl border border-cyan-500/30 bg-gradient-to-br from-slate-900/95 via-indigo-950/75 to-slate-950/95 p-5 sm:p-6 shadow-2xl">
        <div className="flex flex-col items-center text-center gap-4">
          <div className="space-y-2 max-w-3xl mx-auto">
            <div className="inline-flex items-center justify-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/30 text-cyan-200 text-xs font-black">
              <Video className="h-3.5 w-3.5 text-cyan-300 shrink-0" />
              <span>HỌC VIỆN VIDEO SONG NGỮ ANH – TRUNG SIÊU CHI TIẾT</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight font-heading text-balance">
              🎬 Kho Video Giảng Dạy Chuẩn Quốc Tế ({allVideos.length} Bài Giảng Chọn Lọc)
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl mx-auto text-pretty">
              Từ <strong>44 âm IPA &amp; 12 Thì Tiếng Anh → IELTS Shadowing</strong> và{' '}
              <strong>Pinyin, Bút Thuận Chữ Hán → HSK 1–5</strong>, kèm tóm tắt trọng tâm, mẫu câu luyện nói TTS &amp; theo dõi tiến độ.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="px-3.5 py-2 rounded-2xl bg-slate-900/80 border border-emerald-500/30 text-xs font-bold text-emerald-300">
              ✅ Đã xem: {watchedIds.length}/{allVideos.length}
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((prev) => !prev)}
              className="px-4 py-2 rounded-2xl bg-gradient-to-r from-cyan-500 to-indigo-600 text-white text-xs font-black shadow-lg hover:brightness-110 transition flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5 shrink-0" />
              <span>Thêm Video YouTube</span>
            </button>
            {onNavigateTab && (
              <>
                <button
                  type="button"
                  onClick={() => onNavigateTab('english_theory')}
                  className="child-lock-hide px-3.5 py-2 rounded-2xl bg-slate-900 border border-indigo-400/30 text-indigo-200 hover:text-white text-xs font-bold cursor-pointer"
                >
                  📖 Lý Thuyết Anh
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('chinese_theory')}
                  className="child-lock-hide px-3.5 py-2 rounded-2xl bg-slate-900 border border-rose-400/30 text-rose-200 hover:text-white text-xs font-bold cursor-pointer"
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
            <input
              type="text"
              required
              placeholder="Link YouTube (https://youtube.com/watch?v=...)"
              value={customForm.url}
              onChange={(e) => setCustomForm({ ...customForm, url: e.target.value })}
              className="rounded-xl bg-slate-950/90 border border-slate-700 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
            />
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

      {/* Filter Bar — Evenly Centered */}
      <div className="flex flex-col items-center gap-3 bg-slate-900/80 border border-white/10 rounded-2xl p-3.5">
        <div className="grid grid-cols-3 gap-2 w-full max-w-xl">
          {[
            { id: 'all', label: `✨ Tất cả (${allVideos.length})` },
            { id: 'en', label: `🇬🇧 Anh (${allVideos.filter((v) => v.lang === 'en').length})` },
            { id: 'zh', label: `🇨🇳 Trung (${allVideos.filter((v) => v.lang === 'zh').length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setLangFilter(tab.id);
                setCategoryFilter('all');
              }}
              className={`w-full px-2.5 py-2 rounded-xl text-xs font-black transition cursor-pointer text-center ${
                langFilter === tab.id
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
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

        <div className="relative w-full max-w-md">
          <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Tìm IPA, 12 thì, Pinyin, HSK..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-xl bg-slate-950/80 border border-slate-700 pl-8 pr-3 py-2 text-xs text-white text-center placeholder-slate-500 focus:border-cyan-400 focus:outline-none"
          />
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
                    src={`https://www.youtube-nocookie.com/embed/${currentVideo.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
                    title={currentVideo.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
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
                      <span className="text-[11px] text-slate-400 font-semibold">
                        Kênh: {currentVideo.channel}
                      </span>
                    </div>
                    <h2 className="text-lg sm:text-xl font-black text-white">{currentVideo.title}</h2>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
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
                          <button
                            type="button"
                            onClick={() => speakPhrase(item.text, currentVideo.lang)}
                            className="p-2.5 rounded-xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-200 hover:bg-cyan-500 hover:text-slate-950 transition shrink-0 cursor-pointer"
                            title="Nghe phát âm mẫu"
                          >
                            <Volume2 className="h-4 w-4" />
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

          <div className="space-y-2 max-h-[760px] overflow-y-auto custom-scrollbar pr-1">
            {filteredVideos.map((vid) => {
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
                      {vid.category} • {vid.channel}
                    </div>
                  </div>
                </div>
              );
            })}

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
