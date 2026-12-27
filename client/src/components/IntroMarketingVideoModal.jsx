import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  SkipForward,
  RotateCcw,
  Maximize2,
  Minimize2,
  Subtitles,
  ArrowRight,
  Sparkles,
  Film,
  X
} from 'lucide-react';
import { ThemeMascotArt, useActiveLayoutMotif } from './ThemeMascotArt.jsx';

export const INTRO_VIDEO_URL = '/media/kids-academy-intro-commercial.mp4?hd=1080p';
export const INTRO_VIDEO_POSTER = '/media/kids-academy-intro-poster.jpg?hd=1080p';
export const INTRO_VIDEO_VTT = '/media/kids-academy-intro-commercial.vtt?hd=1080p';

export const INTRO_VIDEO_CHAPTERS = [
  {
    id: 1,
    start: 0,
    end: 23,
    short: 'Tổng Quan',
    title: 'Học Viện Song Ngữ Anh – Trung 3D Tích Hợp AI',
    caption: 'Kids Academy Pro — Học viện song ngữ Anh – Trung 3D tích hợp AI, hơn 3.700 đề thi thật và 10 siêu game giáo dục trên MỘT nền tảng duy nhất.'
  },
  {
    id: 2,
    start: 23,
    end: 52,
    short: 'Hệ Sinh Thái',
    title: '3.700+ Đề Thi · 3.829+ Từ · 1.000 Tình Huống',
    caption: 'Hệ sinh thái nội dung khổng lồ đã sẵn sàng vận hành: 3.700+ đề thi 100 câu, 1.500+ từ Anh 3D, 2.329 mục từ điển Trung, 1.000 tình huống SQLite và 1.000 thao tác game.'
  },
  {
    id: 3,
    start: 52,
    end: 79,
    short: 'Anh Ngữ 3D',
    title: '1.500 Từ Anh 3D A0→C2 & 44 Âm IPA',
    caption: '1.500 từ vựng Anh 3D qua lộ trình 6 cấp độ A0→C2, 44 âm IPA, từ điển Longman, 14 chuyên đề ngữ pháp (166 động từ BQT & 82 Phrasal Verbs) và chấm phát âm AI.'
  },
  {
    id: 4,
    start: 79,
    end: 105,
    short: 'Hoa Ngữ HSK',
    title: '2.329 Từ Điển Hán–Việt & 214 Bộ Thủ Khang Hy',
    caption: '2.329 mục từ điển Hán–Việt, đủ 214 Bộ thủ Khang Hy, Studio luyện viết bút thuận từng nét, ma trận Pinyin 21×36, 62 lượng từ & 60 thành ngữ tứ tự.'
  },
  {
    id: 5,
    start: 105,
    end: 133,
    short: 'Nối & Bỏ Từ',
    title: '97 Mẫu Nối Từ, Nuốt Âm & Bỏ Từ Bản Xứ',
    caption: 'Tính năng độc đáo hiếm nền tảng nào có: 97 mẫu Nối từ, Nuốt âm, Đồng hóa, Hợp âm & Bỏ từ tự nhiên (60 Anh + 37 Trung), so sánh Chậm vs Bản xứ.'
  },
  {
    id: 6,
    start: 133,
    end: 165,
    short: 'Khảo Thí',
    title: '3.700+ Đề IELTS · TOEIC · VSTEP · HSK',
    caption: '500 đề IELTS + 500 TOEIC + 500 VSTEP + 1.000 Siêu đề Anh + 1.200 Siêu đề HSK. Mỗi đề 100 câu không trùng, 1.000 ảnh thật, chấm điểm sâu & xuất file Word .docx.'
  },
  {
    id: 7,
    start: 165,
    end: 195,
    short: 'Hội Thoại AI',
    title: '1.000 Tình Huống SQLite & 100 Video HD',
    caption: '20 chủ đề giao tiếp SQLite thật (20.000 trang hội thoại), đối thoại trực tiếp với AI, cùng 100 video bài giảng HD & dịch phụ đề YouTube/MP4 bằng AI.'
  },
  {
    id: 8,
    start: 195,
    end: 222,
    short: 'Siêu Game 3D',
    title: 'Vườn 600 Loài, PvZ Học Tập & 8 Siêu Game',
    caption: 'Học mà chơi, chơi buộc phải học: 8 Siêu Game 3D, Vườn Thực Vật 600 loài, Plant vs Zombie học tập, 300 ải chiến dịch & 1.000 thao tác độc bản.'
  },
  {
    id: 9,
    start: 222,
    end: 246,
    short: 'Kết Nối Live',
    title: 'Phòng Học 2–6 Máy, Zoom & Gia Sư AI 24/7',
    caption: 'Phòng học & chơi 2–6 máy trực tuyến, Kênh Chat Chung liên kết banner thông báo, lớp học Zoom, Gia sư AI 24/7, Đồng hồ 3D & Sổ Lỗi Sai thông minh.'
  },
  {
    id: 10,
    start: 246,
    end: 271,
    short: '3D & Chống Lag',
    title: '20 Linh Vật 3D & Tối Ưu Mượt Mọi Thiết Bị',
    caption: '20 siêu linh vật 3D, 6 bộ font tiếng Việt chuẩn dấu, Cosmic Dark & Sáng Dịu, Tự ngủ đông 4 tầng chống lag máy cũ & chạy mượt PWA mọi thiết bị.'
  },
  {
    id: 11,
    start: 271,
    end: 300,
    short: 'Cloudflare Edge',
    title: 'Cloudflare Workers + SQLite & Quản Trị SaaS',
    caption: 'Kiến trúc Cloudflare Workers + Durable Objects SQLite siêu nhanh, đa tài khoản cô lập Vault, phân quyền 4 cấp, Banner khóa cố định & sẵn sàng đóng gói SaaS.'
  },
  {
    id: 12,
    start: 300,
    end: 327,
    short: 'Đồng Hành',
    title: 'Sẵn Sàng Đồng Hành Cùng Gia Đình & Trường Học',
    caption: 'Kids Academy Pro — Học dễ hiểu, chơi mê say, sẵn sàng đồng hành cùng Gia đình, Trung tâm ngoại ngữ & Trường học!'
  }
];

function formatTime(sec) {
  const safe = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * IntroMarketingVideoModal — Luxury Full-Viewport Commercial Video Opener
 * Plays the first official marketing video immediately when users open Trang Giới Thiệu,
 * with instant prominent "Bỏ qua" (Skip) button, smart browser autoplay+unmute handling,
 * synchronized Vietnamese subtitles, 12 interactive chapter markers, and zero forced wait.
 */
export default function IntroMarketingVideoModal({
  isOpen,
  onSkip,
  onEnterApp,
  appName = 'KIDS ACADEMY PRO'
}) {
  const activeMotif = useActiveLayoutMotif();
  const videoRef = useRef(null);
  const stageRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayMutedHint, setAutoplayMutedHint] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [showCaptions, setShowCaptions] = useState(true);
  const [showChapters, setShowChapters] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isBuffering, setIsBuffering] = useState(true);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(326);
  const [videoError, setVideoError] = useState(false);

  const activeChapter = useMemo(() => {
    for (let i = INTRO_VIDEO_CHAPTERS.length - 1; i >= 0; i--) {
      if (currentTime >= INTRO_VIDEO_CHAPTERS[i].start) {
        return INTRO_VIDEO_CHAPTERS[i];
      }
    }
    return INTRO_VIDEO_CHAPTERS[0];
  }, [currentTime]);

  const progressPct = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  const handleSkipSafe = useCallback(() => {
    try {
      if (videoRef.current) {
        videoRef.current.pause();
      }
      if (document.fullscreenElement) {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {}
    onSkip?.();
  }, [onSkip]);

  // Smart Browser-Proof Autoplay: Try unmuted first (works when navigated via click),
  // gracefully fall back to muted autoplay with gleaming 1-tap unmute pill if blocked.
  useEffect(() => {
    if (!isOpen) return undefined;
    const video = videoRef.current;
    if (!video) return undefined;

    let cancelled = false;
    setIsEnded(false);
    setVideoError(false);
    setAutoplayBlocked(false);

    const startPlayback = async () => {
      try {
        video.currentTime = 0;
        video.muted = false;
        video.volume = 0.92;
        await video.play();
        if (!cancelled) {
          setIsPlaying(true);
          setIsMuted(false);
          setAutoplayMutedHint(false);
          setIsBuffering(false);
        }
      } catch {
        // Direct URL load without prior user gesture -> play muted immediately & invite 1-tap unmute
        try {
          video.muted = true;
          await video.play();
          if (!cancelled) {
            setIsPlaying(true);
            setIsMuted(true);
            setAutoplayMutedHint(true);
            setIsBuffering(false);
          }
        } catch {
          if (!cancelled) {
            setIsPlaying(false);
            setAutoplayBlocked(true);
            setIsBuffering(false);
          }
        }
      }
    };

    startPlayback();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleSkipSafe();
      } else if (e.key === ' ' || e.key === 'k') {
        e.preventDefault();
        if (videoRef.current) {
          if (videoRef.current.paused) videoRef.current.play().catch(() => {});
          else videoRef.current.pause();
        }
      } else if (e.key === 'm' || e.key === 'M') {
        if (videoRef.current) {
          const next = !videoRef.current.muted;
          videoRef.current.muted = next;
          setIsMuted(next);
          if (!next) setAutoplayMutedHint(false);
        }
      }
    };

    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      cancelled = true;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
      try {
        video.pause();
      } catch {}
    };
  }, [isOpen, handleSkipSafe]);

  const togglePlay = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    if (isEnded) {
      v.currentTime = 0;
      setIsEnded(false);
    }
    if (v.paused) {
      v.play().then(() => {
        setIsPlaying(true);
        setAutoplayBlocked(false);
      }).catch(() => {});
    } else {
      v.pause();
      setIsPlaying(false);
    }
  }, [isEnded]);

  const toggleMute = useCallback(() => {
    const v = videoRef.current;
    if (!v) return;
    const nextMuted = !v.muted;
    v.muted = nextMuted;
    if (!nextMuted) {
      v.volume = Math.max(0.85, v.volume || 0.92);
      setAutoplayMutedHint(false);
    }
    setIsMuted(nextMuted);
  }, []);

  const handleUnmuteHero = useCallback((e) => {
    e?.stopPropagation();
    const v = videoRef.current;
    if (!v) return;
    v.muted = false;
    v.volume = 0.95;
    if (v.paused) v.play().catch(() => {});
    setIsMuted(false);
    setAutoplayMutedHint(false);
    setAutoplayBlocked(false);
  }, []);

  const seekTo = useCallback((sec) => {
    const v = videoRef.current;
    if (!v) return;
    const clamped = Math.max(0, Math.min(duration || 326, Number(sec) || 0));
    v.currentTime = clamped;
    setCurrentTime(clamped);
    setIsEnded(false);
  }, [duration]);

  const handleSeekBarClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width) return;
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    seekTo(ratio * (duration || 326));
  }, [duration, seekTo]);

  const toggleFullscreen = useCallback(() => {
    const el = stageRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.().catch(() => {});
    } else {
      el.requestFullscreen?.().catch(() => {});
    }
  }, []);

  if (!isOpen) return null;

  return (
    <div
      data-intro-video-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-label="Video giới thiệu Học Viện Song Ngữ 3D"
      className="fixed inset-0 z-[999950] flex items-center justify-center bg-[#060414]/92 p-2 sm:p-4 md:p-6 pt-[max(env(safe-area-inset-top,0px),10px)] pb-[max(env(safe-area-inset-bottom,0px),10px)] animate-fadeIn select-none"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleSkipSafe();
      }}
    >
      <div
        ref={stageRef}
        data-intro-video-stage="true"
        className="relative w-full max-w-[min(96vw,calc((94dvh-128px)*16/9),1220px)] max-h-[95dvh] flex flex-col rounded-[22px] sm:rounded-[28px] overflow-hidden border border-pink-300/45 bg-gradient-to-b from-[#130d2e] via-[#0c0a20] to-[#080716] shadow-[0_28px_90px_rgba(2,6,23,0.88)]"
      >
        {/* TOP CINEMA HEADER BAR: Brand + Live Film Pill + Instant SKIP Button */}
        <div className="shrink-0 flex items-center justify-between gap-2 px-3 sm:px-5 py-2 sm:py-3 border-b border-white/10 bg-[#0d0924]/95">
          <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
            <div className="shrink-0 hidden min-[380px]:block">
              <ThemeMascotArt motifId={activeMotif.id} size={32} showGlow={false} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-xs sm:text-sm font-black font-heading text-white truncate">
                  {appName}
                </span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-pink-500/25 via-purple-500/25 to-cyan-500/25 border border-pink-300/50 text-pink-100 text-[9.5px] font-black uppercase tracking-wider shrink-0">
                  <Film className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                  <span>Phim Giới Thiệu</span>
                </span>
              </div>
              <div className="text-[10px] sm:text-[11px] text-cyan-200/90 font-semibold truncate">
                {String(activeChapter.id).padStart(2, '0')}/12 · {activeChapter.title}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShowChapters((v) => !v)}
              className={`hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[11px] font-black border transition cursor-pointer ${
                showChapters
                  ? 'bg-cyan-500/25 border-cyan-300 text-cyan-100'
                  : 'bg-white/[0.06] border-white/15 text-slate-200 hover:bg-white/[0.12]'
              }`}
              title="Xem nhanh 12 phân đoạn của video"
            >
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>12 Mục</span>
            </button>

            <button
              type="button"
              data-intro-video-skip="true"
              onClick={handleSkipSafe}
              className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-gradient-to-r from-amber-300 via-pink-300 to-cyan-300 hover:brightness-105 text-slate-950 font-black text-[11.5px] sm:text-xs border border-white/80 shadow-[0_6px_22px_rgba(244,114,182,0.4)] transition active:scale-95 cursor-pointer whitespace-nowrap"
              title="Bỏ qua video giới thiệu (Esc)"
            >
              <span>Bỏ qua</span>
              <SkipForward className="w-3.5 h-3.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={handleSkipSafe}
              aria-label="Đóng video giới thiệu"
              className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 hover:bg-rose-500/80 text-slate-200 hover:text-white border border-white/15 transition cursor-pointer shrink-0"
              title="Đóng (Esc)"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* CENTER 16:9 FULL HD 1080P VIDEO CINEMA VIEWPORT */}
        <div
          className="relative w-full aspect-video max-h-[74dvh] bg-[#070518] flex items-center justify-center overflow-hidden cursor-pointer group"
          onClick={togglePlay}
        >
          <video
            ref={videoRef}
            src={INTRO_VIDEO_URL}
            poster={INTRO_VIDEO_POSTER}
            playsInline
            preload="auto"
            className="w-full h-full object-contain bg-[#070518]"
            onLoadedMetadata={(e) => {
              const d = e.currentTarget.duration;
              if (Number.isFinite(d) && d > 0) setDuration(d);
            }}
            onTimeUpdate={(e) => {
              setCurrentTime(e.currentTarget.currentTime || 0);
            }}
            onWaiting={() => setIsBuffering(true)}
            onCanPlay={() => setIsBuffering(false)}
            onPlaying={() => {
              setIsPlaying(true);
              setIsBuffering(false);
              setAutoplayBlocked(false);
            }}
            onPause={() => setIsPlaying(false)}
            onEnded={() => {
              setIsPlaying(false);
              setIsEnded(true);
            }}
            onError={() => {
              setVideoError(true);
              setIsBuffering(false);
            }}
          >
            <track
              kind="subtitles"
              src={INTRO_VIDEO_VTT}
              srcLang="vi"
              label="Tiếng Việt"
            />
          </video>

          {/* Top-Left Smart 1-Tap Unmute Pill (when browser muted initial autoplay) */}
          {autoplayMutedHint && isMuted && !isEnded && !videoError && (
            <button
              type="button"
              data-intro-video-unmute="true"
              onClick={handleUnmuteHero}
              className="absolute top-3 left-3 z-20 inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-gradient-to-r from-emerald-400 via-cyan-300 to-amber-300 text-slate-950 font-black text-xs shadow-[0_8px_28px_rgba(16,185,129,0.55)] border-2 border-white/90 animate-pulse cursor-pointer active:scale-95"
            >
              <Volume2 className="w-4 h-4 shrink-0" />
              <span>Bấm Bật Âm Thanh Thuyết Minh</span>
            </button>
          )}

          {/* Subtle Loading Ring */}
          {isBuffering && !autoplayBlocked && !videoError && !isEnded && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/35">
              <div className="px-4 py-2.5 rounded-2xl bg-[#0f0b24]/92 border border-pink-300/40 text-xs font-black text-pink-100 flex items-center gap-2.5 shadow-xl">
                <span className="w-4 h-4 rounded-full border-2 border-cyan-300/30 border-t-pink-300 animate-spin" />
                <span>Đang tải phim giới thiệu HD...</span>
              </div>
            </div>
          )}

          {/* Manual Start Overlay (only if device Low-Power Mode blocked autoplay completely) */}
          {(autoplayBlocked || (!isPlaying && currentTime === 0 && !isBuffering)) && !isEnded && !videoError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/45 gap-3 p-4">
              <button
                type="button"
                onClick={handleUnmuteHero}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-tr from-pink-500 via-purple-500 to-cyan-400 text-white border-2 border-white/90 shadow-[0_0_40px_rgba(244,114,182,0.7)] flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
                aria-label="Phát video giới thiệu có âm thanh"
              >
                <Play className="w-7 h-7 sm:w-9 sm:h-9 fill-white ml-1" />
              </button>
              <span className="px-3.5 py-1 rounded-full bg-black/75 border border-white/20 text-xs font-black text-white">
                Bấm để phát Video Giới Thiệu HD (Có thuyết minh)
              </span>
            </div>
          )}

          {/* Video Error Fallback */}
          {videoError && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0c0a1f]/95 gap-3 p-6 text-center">
              <p className="text-sm font-black text-amber-200">
                Không thể phát video trên kết nối hiện tại.
              </p>
              <button
                type="button"
                onClick={handleSkipSafe}
                className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-300 to-pink-300 text-slate-950 font-black text-xs cursor-pointer"
              >
                Vào Trang Giới Thiệu Ngay →
              </button>
            </div>
          )}

          {/* Graceful End-of-Video Action Card */}
          {isEnded && (
            <div
              className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#070516]/88 p-5 text-center space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <ThemeMascotArt motifId={activeMotif.id} size={64} showGlow />
              <div className="space-y-1 max-w-md">
                <h3 className="text-lg sm:text-2xl font-black font-heading text-white">
                  Sẵn Sàng Khám Phá {appName}?
                </h3>
                <p className="text-xs text-slate-300">
                  Học dễ hiểu, chơi mê say — song ngữ Anh &amp; Trung 3D chuẩn quốc tế ngay trên thiết bị của bạn.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    seekTo(0);
                    videoRef.current?.play().catch(() => {});
                  }}
                  className="px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/25 text-white text-xs font-black flex items-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Xem Lại Video</span>
                </button>
                <button
                  type="button"
                  onClick={handleSkipSafe}
                  className="px-4 py-2.5 rounded-full bg-slate-900 border border-cyan-300/50 text-cyan-200 hover:text-white text-xs font-black cursor-pointer"
                >
                  Xem Trang Giới Thiệu
                </button>
                {onEnterApp && (
                  <button
                    type="button"
                    onClick={() => {
                      handleSkipSafe();
                      onEnterApp();
                    }}
                    className="px-5 py-2.5 rounded-full bg-gradient-to-r from-cyan-300 via-pink-300 to-amber-300 text-slate-950 text-xs font-black flex items-center gap-1.5 border border-white/80 cursor-pointer"
                  >
                    <span>Vào Học Ngay</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Synchronized Crisp Vietnamese Subtitle Bar */}
          {showCaptions && !isEnded && !videoError && activeChapter?.caption && (
            <div className="pointer-events-none absolute bottom-2.5 inset-x-3 sm:inset-x-10 z-10 flex justify-center">
              <div className="max-w-3xl px-3 sm:px-4 py-1.5 rounded-xl bg-[#060414]/82 border border-white/15 text-[11px] sm:text-xs text-slate-100 font-semibold text-center leading-snug shadow-lg">
                {activeChapter.caption}
              </div>
            </div>
          )}

          {/* Collapsible 12-Chapter Drawer inside Cinema */}
          {showChapters && (
            <div
              className="absolute inset-y-2 right-2 z-30 w-64 sm:w-72 rounded-2xl bg-[#0b0820]/96 border border-cyan-300/40 p-2.5 flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between pb-2 mb-1.5 border-b border-white/10">
                <span className="text-[11px] font-black text-cyan-200">🎬 12 Phân Đoạn Video</span>
                <button
                  type="button"
                  onClick={() => setShowChapters(false)}
                  className="p-1 rounded-lg bg-white/10 text-slate-300 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar space-y-1">
                {INTRO_VIDEO_CHAPTERS.map((ch) => {
                  const isCurrent = activeChapter.id === ch.id;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        seekTo(ch.start);
                        if (videoRef.current?.paused) videoRef.current.play().catch(() => {});
                        setShowChapters(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-xl text-[10.5px] transition cursor-pointer flex items-center justify-between gap-2 ${
                        isCurrent
                          ? 'bg-gradient-to-r from-pink-500/30 to-cyan-500/30 border border-pink-300/60 text-white font-black'
                          : 'hover:bg-white/10 text-slate-300 font-semibold'
                      }`}
                    >
                      <span className="truncate">
                        {String(ch.id).padStart(2, '0')}. {ch.short}
                      </span>
                      <span className="font-mono-code text-[9.5px] text-cyan-300 shrink-0">
                        {formatTime(ch.start)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* BOTTOM PRO TRANSPORT BAR & CHAPTER TIMELINE */}
        <div className="shrink-0 px-3 sm:px-5 py-2.5 sm:py-3 bg-[#0d0924]/98 border-t border-white/10 space-y-2">
          {/* Interactive Progress Track with Chapter Ticks */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="Thanh thời gian video giới thiệu"
            aria-valuemin={0}
            aria-valuemax={Math.round(duration)}
            aria-valuenow={Math.round(currentTime)}
            onClick={handleSeekBarClick}
            className="relative h-2.5 w-full rounded-full bg-white/12 cursor-pointer group flex items-center"
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 relative transition-[width] duration-150"
              style={{ width: `${progressPct}%` }}
            >
              <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-1/2 w-3.5 h-3.5 rounded-full bg-white border-2 border-pink-400 shadow" />
            </div>
            {INTRO_VIDEO_CHAPTERS.slice(1).map((ch) => (
              <span
                key={ch.id}
                style={{ left: `${(ch.start / (duration || 326)) * 100}%` }}
                className="pointer-events-none absolute top-0 bottom-0 w-[1.5px] bg-black/55"
              />
            ))}
          </div>

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-gradient-to-r from-pink-500 to-cyan-500 text-white shadow cursor-pointer active:scale-95 transition"
                aria-label={isPlaying ? 'Tạm dừng' : 'Phát tiếp'}
                title={isPlaying ? 'Tạm dừng (Space)' : 'Phát (Space)'}
              >
                {isPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
              </button>

              <button
                type="button"
                onClick={toggleMute}
                className={`inline-flex items-center gap-1 px-2.5 h-8 sm:h-9 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                  isMuted
                    ? 'bg-amber-500/20 border-amber-300/60 text-amber-200'
                    : 'bg-white/[0.07] border-white/15 text-slate-100 hover:bg-white/15'
                }`}
                aria-label={isMuted ? 'Bật âm thanh' : 'Tắt âm thanh'}
                title={isMuted ? 'Bật âm thanh (M)' : 'Tắt âm thanh (M)'}
              >
                {isMuted ? <VolumeX className="w-4 h-4 shrink-0" /> : <Volume2 className="w-4 h-4 shrink-0 text-cyan-300" />}
                <span className="hidden min-[460px]:inline">{isMuted ? 'Bật tiếng' : 'Âm thanh'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowCaptions((c) => !c)}
                className={`inline-flex items-center gap-1 px-2.5 h-8 sm:h-9 rounded-xl border text-[11px] font-black cursor-pointer transition ${
                  showCaptions
                    ? 'bg-pink-500/20 border-pink-300/60 text-pink-100'
                    : 'bg-white/[0.06] border-white/12 text-slate-400 hover:text-white'
                }`}
                title="Bật / Tắt phụ đề Tiếng Việt"
              >
                <Subtitles className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Phụ đề</span>
              </button>

              <span className="text-[10.5px] sm:text-xs font-mono-code font-bold text-slate-300 pl-1 tabular-nums">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={toggleFullscreen}
                className="inline-flex items-center justify-center w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/15 text-slate-200 cursor-pointer transition"
                title={isFullscreen ? 'Thoát toàn màn hình' : 'Xem toàn màn hình'}
                aria-label="Toàn màn hình"
              >
                {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={handleSkipSafe}
                className="px-3 h-8 sm:h-9 rounded-xl bg-white/[0.08] hover:bg-white/15 border border-white/20 text-slate-100 text-[11px] sm:text-xs font-black cursor-pointer transition whitespace-nowrap"
              >
                Bỏ qua giới thiệu
              </button>

              {onEnterApp && (
                <button
                  type="button"
                  onClick={() => {
                    handleSkipSafe();
                    onEnterApp();
                  }}
                  className="hidden sm:inline-flex items-center gap-1.5 px-4 h-9 rounded-xl bg-gradient-to-r from-cyan-400 via-pink-400 to-amber-300 text-slate-950 text-xs font-black border border-white/80 cursor-pointer transition hover:brightness-105 whitespace-nowrap"
                >
                  <span>Vào Học Ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
