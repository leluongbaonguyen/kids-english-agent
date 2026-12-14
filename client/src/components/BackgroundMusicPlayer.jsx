import { useState, useEffect, useRef } from 'react';
import { Music, Play, Pause, Volume2, VolumeX, SkipBack, SkipForward, ListMusic, Plus, Trash2, Settings, Sparkles, Upload, Image as ImageIcon, Shield, X, ChevronDown } from 'lucide-react';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import { ViewportModalPortal } from './ViewportModalPortal.jsx';

const DEFAULT_CUTE_TRACKS = [
  // === 🇬🇧 ENGLISH CHILL & LOFI STUDY TRACKS ===
  {
    id: 'en_chill_study_relax',
    lang: 'en',
    title: '☕ Study And Relax — Lofi Tiếng Anh Chill Thư Giãn',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Study%20And%20Relax.mp3',
  },
  {
    id: 'en_chill_piano',
    lang: 'en',
    title: '🎹 Relaxing Piano Music — Piano Tiếng Anh Êm Dịu Sâu Lắng',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Relaxing%20Piano%20Music.mp3',
  },
  {
    id: 'en_chill_bossa',
    lang: 'en',
    title: '🎷 Bossa Antigua — Acoustic Café Jazz Nhẹ Nhàng',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Bossa%20Antigua.mp3',
  },
  {
    id: 'en_chill_heartwarming',
    lang: 'en',
    title: '🍂 Heartwarming — Acoustic Piano Ấm Áp Thư Thái',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Heartwarming.mp3',
  },
  {
    id: 'en_chill_wave',
    lang: 'en',
    title: '🌊 Chill Wave — Ambient Nhẹ Nhàng Dễ Ngủ & Tập Trung',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Chill%20Wave.mp3',
  },
  {
    id: 'en_chill_morning',
    lang: 'en',
    title: '☀️ Morning Breeze — Bình Minh Nhẹ Nhàng Thư Giãn',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Morning.mp3',
  },
  {
    id: 'en_chill_cozy_lofi',
    lang: 'en',
    title: '🎧 Cozy Alone Lofi — Mix Lofi Chill Đêm Khuya',
    artist: 'Internet Archive Chill',
    type: 'url',
    url: 'https://archive.org/download/cozy-alone-lofi-chill-out-beats/Cozy%20Alone%20Lofi%20Chill%20Out%20Beats%20Music%20Mix.mp3',
  },

  // === 🇨🇳 CHINESE CHILL, GUZHENG & BAMBOO FLUTE TRACKS ===
  {
    id: 'zh_chill_ripples',
    lang: 'zh',
    title: '🎋 Ripples (Đàn Tranh Cổ Phong) — Trung Hoa Tĩnh Tâm',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Ripples.mp3',
  },
  {
    id: 'zh_chill_guzheng_city',
    lang: 'zh',
    title: '🏮 Guzheng City — Phố Cổ Đàn Tranh Trung Hoa Nhẹ Nhàng',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Guzheng%20City.mp3',
  },
  {
    id: 'zh_chill_shenyang',
    lang: 'zh',
    title: '🍵 Shenyang (Nhị Hồ & Tỳ Bà) — Thẩm Dương Thư Giãn',
    artist: 'Kevin MacLeod (Royalty-Free)',
    type: 'url',
    url: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Shenyang.mp3',
  },
  {
    id: 'zh_chill_zen_flute',
    lang: 'zh',
    title: '🌸 Guzheng & Sáo Trúc Thiền — Trung Hoa Cổ Phong Chill',
    artist: 'Internet Archive Zen',
    type: 'url',
    url: 'https://archive.org/download/beautiful-chinese-music-guzheng-bamboo-flute-instrumental-zen-for-relax/Beautiful%20Chinese%20Music%20-%20Guzheng%20%26%20Bamboo%20Flute%2C%20Instrumental%20Zen%20For%20Relax.mp3',
  },

  // === ✨ OFFLINE WEBAUDIO CHILL SYNTHESIZER (LUÔN HOẠT ĐỘNG KỂ CẢ KHI MẤT MẠNG) ===
  {
    id: 'synth_zh_guzheng_moon',
    lang: 'zh',
    title: '🌙 Trăng Thanh Cổ Phong (Ngũ Cung Guzheng Synth)',
    artist: 'ChronoFlow Chill Engine',
    type: 'synth',
    synthType: 'zh_pentatonic',
    url: '',
  },
  {
    id: 'synth_zh_bamboo_tea',
    lang: 'zh',
    title: '🎋 Trà Đạo Vườn Trúc (Ngũ Cung Sáo Trúc Êm Dịu)',
    artist: 'ChronoFlow Chill Engine',
    type: 'synth',
    synthType: 'zh_bamboo',
    url: '',
  },
  {
    id: 'synth_en_lofi_jazz',
    lang: 'en',
    title: '☕ English Café Rhodes (Hợp Âm Jazz 9th Lofi Synth)',
    artist: 'ChronoFlow Chill Engine',
    type: 'synth',
    synthType: 'lofi_gentle',
    url: '',
  },
  {
    id: 'synth_en_midnight_piano',
    lang: 'en',
    title: '🎹 Midnight Felt Piano (Piano Chill Tiếng Anh Offline)',
    artist: 'ChronoFlow Chill Engine',
    type: 'synth',
    synthType: 'piano_calm',
    url: '',
  },
  {
    id: 'synth_soothing_1',
    lang: 'ambient',
    title: '🌸 Giai Điệu Dài Du Dương & Êm Dịu (Peaceful Lullaby)',
    artist: 'ChronoFlow Kids Studio',
    type: 'synth',
    synthType: 'soothing_long',
    url: '',
  },
  {
    id: 'synth_soothing_5',
    lang: 'ambient',
    title: '✨ Ngôi Sao Đêm Lấp Lánh (Starlight Celestial Chimes)',
    artist: 'ChronoFlow Kids Studio',
    type: 'synth',
    synthType: 'starlight_chime',
    url: '',
  },
];

// Hợp nhất danh sách nhạc mặc định mới vào danh sách đã lưu (loại bỏ link Pixabay 403 & blob: chết sau reload)
function mergeWithDefaultTracks(saved) {
  const defaultMap = new Map(DEFAULT_CUTE_TRACKS.map((t) => [t.id, t]));
  const cleanedSaved = saved
    .filter((t) => t && !(typeof t.url === 'string' && (t.url.includes('cdn.pixabay.com') || t.url.startsWith('blob:'))))
    .map((t) => (defaultMap.has(t.id) ? { ...defaultMap.get(t.id), ...t, url: defaultMap.get(t.id).url } : t));
  const existingIds = new Set(cleanedSaved.map((t) => t.id));
  const missingDefaults = DEFAULT_CUTE_TRACKS.filter((t) => !existingIds.has(t.id));
  return [...missingDefaults, ...cleanedSaved];
}

export function BackgroundMusicPlayer({ currentActor, addToast, onBgConfigChange, currentBgConfig }) {
  const [tracks, setTracks] = useState(() => {
    try {
      const saved = localStorage.getItem('kids_bgm_tracks_v3');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const merged = mergeWithDefaultTracks(parsed);
          localStorage.setItem('kids_bgm_tracks_v3', JSON.stringify(merged));
          return merged;
        }
      }
      return DEFAULT_CUTE_TRACKS;
    } catch {
      return DEFAULT_CUTE_TRACKS;
    }
  });

  const [currentTrackIndex, setCurrentTrackIndex] = useState(0); // Mặc định bài #1: Study And Relax (English Chill)
  const [isPlaying, setIsPlaying] = useState(false); // Music disabled by default on startup
  const [showPlaylist, setShowPlaylist] = useState(false);
  const [playlistFilter, setPlaylistFilter] = useState('all'); // 'all' | 'en' | 'zh' | 'ambient'
  const [volume, setVolume] = useState(0.35);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeechDucking, setIsSpeechDucking] = useState(false);
  const effectiveVolume = isMuted ? 0 : isSpeechDucking ? Math.max(0.03, volume * 0.18) : volume;
  const effectiveVolumeRef = useRef(effectiveVolume);
  effectiveVolumeRef.current = effectiveVolume;
  const duckRestoreTimerRef = useRef(null);

  useEffect(() => {
    const onSpeechState = (e) => {
      const speaking = Boolean(e?.detail?.isSpeaking);
      clearTimeout(duckRestoreTimerRef.current);
      if (speaking) {
        setIsSpeechDucking(true);
      } else {
        duckRestoreTimerRef.current = setTimeout(() => setIsSpeechDucking(false), 260);
      }
    };
    window.addEventListener('kids-speaking-state-changed', onSpeechState);
    return () => {
      clearTimeout(duckRestoreTimerRef.current);
      window.removeEventListener('kids-speaking-state-changed', onSpeechState);
    };
  }, []);
  const [showWidget, setShowWidget] = useState(() => {
    try {
      return typeof window !== 'undefined' && window.innerWidth >= 640;
    } catch {
      return false;
    }
  });
  const [showAdminModal, setShowAdminModal] = useState(false);
  const [activeAdminTab, setActiveAdminTab] = useState('music'); // 'music' or 'background3d'

  // Form states for adding tracks
  const [trackForm, setTrackForm] = useState({ title: '', url: '', artist: 'Bé Minh Anh & Ba' });

  // Custom Background Form States
  const [bgConfig, setBgConfig] = useState(() => {
    return currentBgConfig || {
      theme: 'auto',
      customUrl: '',
      customType: 'image',
      opacity: 0.85,
      blur: 0,
      speed: 1.0,
    };
  });

  // Web Audio Synth Reference
  const audioCtxRef = useRef(null);
  const synthTimerRef = useRef(null);
  const audioElemRef = useRef(null);

  const releaseBgmHardware = (closeCtx = false) => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
    if (audioElemRef.current) {
      try {
        audioElemRef.current.onerror = null;
        audioElemRef.current.pause();
      } catch { }
    }
    if (audioCtxRef.current) {
      try {
        if (closeCtx && audioCtxRef.current.state !== 'closed') {
          audioCtxRef.current.close().catch(() => { });
          audioCtxRef.current = null;
        } else if (audioCtxRef.current.state === 'running') {
          audioCtxRef.current.suspend().catch(() => { });
        }
      } catch { }
    }
  };

  useEffect(() => {
    const cleanup = registerSubsystem({
      id: 'bgm_audio_synth',
      name: 'Trình Phát Nhạc Nền WebAudio BGM',
      category: 'audio',
      estMemoryMB: 2.5,
      canHibernate: true,
      initialState: isPlaying ? 'active' : 'sleeping',
      onIdle: () => releaseBgmHardware(false),
      onSleep: () => {
        setIsPlaying(false);
        releaseBgmHardware(true);
      }
    });
    const onToggleBgm = () => setShowWidget((prev) => !prev);
    window.addEventListener('kids-toggle-bgm-player', onToggleBgm);
    return () => {
      window.removeEventListener('kids-toggle-bgm-player', onToggleBgm);
      cleanup();
      releaseBgmHardware(true);
    };
  }, []);

  // Save tracks to localStorage (skip ephemeral blob: URLs which invalidate after page reload)
  const saveTracks = (newTracks) => {
    setTracks(newTracks);
    try {
      const persistable = newTracks.filter((t) => !(typeof t?.url === 'string' && t.url.startsWith('blob:')));
      localStorage.setItem('kids_bgm_tracks_v3', JSON.stringify(persistable));
    } catch (e) {
      console.error('Error saving BGM tracks:', e);
    }
  };

  const currentTrack = tracks[currentTrackIndex % tracks.length] || DEFAULT_CUTE_TRACKS[0];

  // Web Audio Soothing Melodious Ambient Synthesizer Loop Generator
  const playSynthesizedMelody = (synthType = 'soothing_long') => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }

    try {
      if (!audioCtxRef.current) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) audioCtxRef.current = new AudioCtx();
      }

      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
    } catch (e) {
      console.warn('AudioContext init warning:', e);
    }

    const noteFreqs = {
      D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
      C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
      C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00,
    };

    // Ngũ cung Trung Hoa (Guzheng / Sáo trúc) và Hợp âm Jazz Lofi Tiếng Anh
    const chordBank = {
      zh_pentatonic: [
        ['D4', 'A4', 'D5', 'E5', 'G5', 'E5', 'D5', 'A4'],
        ['G3', 'D4', 'G4', 'A4', 'B4', 'D5', 'B4', 'A4'],
        ['E4', 'B4', 'E5', 'G5', 'A5', 'G5', 'E5', 'B4'],
        ['A3', 'E4', 'A4', 'B4', 'D5', 'E5', 'D5', 'A4'],
      ],
      zh_bamboo: [
        ['E4', 'G4', 'A4', 'B4', 'D5', 'B4', 'A4', 'G4'],
        ['D4', 'E4', 'G4', 'A4', 'B4', 'A4', 'G4', 'E4'],
        ['A3', 'D4', 'E4', 'G4', 'A4', 'G4', 'E4', 'D4'],
      ],
      lofi_gentle: [
        ['C4', 'E4', 'G4', 'B4', 'D5', 'B4'],
        ['A3', 'C4', 'E4', 'G4', 'B4', 'G4'],
        ['F3', 'A3', 'C4', 'E4', 'G4', 'E4'],
        ['G3', 'B3', 'D4', 'F4', 'A4', 'F4'],
      ],
      piano_calm: [
        ['E4', 'G4', 'B4', 'D5', 'B4', 'G4'],
        ['C4', 'E4', 'G4', 'B4', 'G4', 'E4'],
        ['G3', 'B3', 'D4', 'G4', 'D4', 'B3'],
        ['D4', 'F4', 'A4', 'D5', 'A4', 'F4'],
      ],
    };

    const soothingChords = chordBank[synthType] || [
      ['C4', 'E4', 'G4', 'B4', 'C5', 'E5'],
      ['A3', 'C4', 'E4', 'G4', 'A4', 'C5'],
      ['F3', 'A3', 'C4', 'E4', 'F4', 'A4'],
      ['G3', 'B3', 'D4', 'F4', 'G4', 'B4'],
    ];

    const isPluckedZh = synthType === 'zh_pentatonic';
    const intervalMs = synthType === 'zh_bamboo' ? 750 : isPluckedZh ? 560 : 620;

    let chordIdx = 0;
    let noteIdx = 0;

    synthTimerRef.current = setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      const liveVol = effectiveVolumeRef.current ?? 0;
      if (!audioCtxRef.current || liveVol <= 0.001) return;

      try {
        const ctx = audioCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        const osc = ctx.createOscillator();
        const gainNode = ctx.createGain();

        osc.type = synthType.includes('lofi') || isPluckedZh ? 'triangle' : 'sine';

        const currentChord = soothingChords[chordIdx % soothingChords.length];
        const noteName = currentChord[noteIdx % currentChord.length];
        const freq = noteFreqs[noteName] || 329.63;

        osc.frequency.setValueAtTime(freq, ctx.currentTime);

        const currentVol = Math.max(0.002, liveVol * (isPluckedZh ? 0.14 : 0.12));
        const attack = isPluckedZh ? 0.025 : 0.16;
        const release = isPluckedZh ? 1.25 : 1.05;
        gainNode.gain.setValueAtTime(0.001, ctx.currentTime);
        gainNode.gain.linearRampToValueAtTime(currentVol, ctx.currentTime + attack);
        gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + release);

        osc.connect(gainNode);
        gainNode.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + release + 0.05);

        // Nốt bass ấm ở đầu mỗi ô nhịp
        if (noteIdx === 0) {
          const bassOsc = ctx.createOscillator();
          const bassGain = ctx.createGain();
          bassOsc.type = 'sine';
          bassOsc.frequency.setValueAtTime(freq / 2, ctx.currentTime);
          bassGain.gain.setValueAtTime(0.001, ctx.currentTime);
          bassGain.gain.linearRampToValueAtTime(currentVol * 0.55, ctx.currentTime + 0.18);
          bassGain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.1);
          bassOsc.connect(bassGain);
          bassGain.connect(ctx.destination);
          bassOsc.start();
          bassOsc.stop(ctx.currentTime + 2.15);
        }

        noteIdx++;
        if (noteIdx >= currentChord.length) {
          noteIdx = 0;
          chordIdx++;
        }
      } catch (err) {
        console.warn('Synth playback step error:', err);
      }
    }, intervalMs);
  };

  const stopSynthesizedMelody = () => {
    if (synthTimerRef.current) {
      clearInterval(synthTimerRef.current);
      synthTimerRef.current = null;
    }
  };

  // Synchronize music state playback
  useEffect(() => {
    if (!isPlaying) {
      releaseBgmHardware(false);
      return;
    }
    markSubsystemActive('bgm_audio_synth', 2.5);

    if (currentTrack.type === 'synth') {
      if (audioElemRef.current) {
        audioElemRef.current.pause();
      }
      playSynthesizedMelody(currentTrack.synthType || 'soothing_long');
    } else if (currentTrack.url) {
      stopSynthesizedMelody();
      if (!audioElemRef.current) {
        audioElemRef.current = new Audio(currentTrack.url);
        audioElemRef.current.loop = true;
      } else {
        audioElemRef.current.src = currentTrack.url;
      }
      const fallbackSynth = currentTrack.lang === 'zh' ? 'zh_pentatonic' : 'lofi_gentle';
      audioElemRef.current.onerror = () => {
        console.warn('MP3 stream unavailable, falling back to chill synth:', currentTrack.url);
        playSynthesizedMelody(fallbackSynth);
      };
      audioElemRef.current.volume = effectiveVolumeRef.current ?? (isMuted ? 0 : volume);
      audioElemRef.current.play().catch((err) => {
        if (err.name !== 'AbortError') {
          console.warn('Custom URL audio playback error, falling back to synth:', err);
          playSynthesizedMelody(fallbackSynth);
        }
      });
    }
  }, [isPlaying, currentTrackIndex]);

  // Smoothly update HTML5 Audio volume on slider or TTS auto-ducking without restarting playback
  useEffect(() => {
    if (audioElemRef.current) {
      audioElemRef.current.volume = effectiveVolume;
    }
  }, [effectiveVolume]);

  const handleTogglePlay = () => {
    setIsPlaying((prev) => !prev);
    if (!isPlaying && addToast) {
      addToast(`🎵 Đã phát nhạc nền du dương êm dịu: "${currentTrack.title}"`, 'info');
    }
  };

  const handlePrevTrack = () => {
    const prevIdx = (currentTrackIndex - 1 + tracks.length) % tracks.length;
    setCurrentTrackIndex(prevIdx);
    if (addToast) {
      addToast(`⏮️ Quay lại bản nhạc trước: "${tracks[prevIdx].title}"`, 'info');
    }
  };

  const handleNextTrack = () => {
    const nextIdx = (currentTrackIndex + 1) % tracks.length;
    setCurrentTrackIndex(nextIdx);
    if (addToast) {
      addToast(`⏭️ Đổi bản nhạc du dương tiếp theo: "${tracks[nextIdx].title}"`, 'info');
    }
  };

  // Handle Local File Upload from PC for Music Tracks
  const handleFileUploadMusic = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const fileUrl = URL.createObjectURL(file);
    const newTrack = {
      id: `local_track_${Date.now()}`,
      title: `🎵 ${file.name.replace(/\.[^/.]+$/, '')} (File từ máy)`,
      artist: 'Lê Lương Bảo Nguyên',
      type: 'url',
      url: fileUrl,
    };

    const updated = [...tracks, newTrack];
    saveTracks(updated);
    setCurrentTrackIndex(updated.length - 1);
    setIsPlaying(true);

    if (addToast) {
      addToast(`📂 Đã tải file nhạc từ máy lên thành công: "${file.name}"!`, 'success');
    }
  };

  // Handle Local Image/Video Upload from PC for Custom 3D Background
  const handleFileUploadBg = (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const isVideo = file.type.startsWith('video/');
    const fileUrl = URL.createObjectURL(file);

    const newBgConfig = {
      ...bgConfig,
      theme: 'custom_image',
      customUrl: fileUrl,
      customType: isVideo ? 'video' : 'image',
    };

    setBgConfig(newBgConfig);
    if (onBgConfigChange) onBgConfigChange(newBgConfig);

    // Do not persist ephemeral blob: URLs to localStorage (they break on next reload)
    if (!fileUrl.startsWith('blob:')) {
      try {
        localStorage.setItem('system_bg_config_v1', JSON.stringify(newBgConfig));
      } catch (err) {
        console.warn('Bg config save error:', err);
      }
    }

    if (addToast) {
      addToast(`🖼️ Đã áp dụng ${isVideo ? 'Video' : 'Ảnh'} nền 3D từ máy cho phiên học này: "${file.name}"!`, 'success');
    }
  };

  const handleAddCustomTrack = (e) => {
    e.preventDefault();
    if (!trackForm.title.trim()) return;

    const rawUrl = trackForm.url.trim();
    const isSafeUrl = /^https?:\/\//i.test(rawUrl);
    if (rawUrl && !isSafeUrl) {
      if (addToast) addToast('⚠️ URL nhạc phải bắt đầu bằng https:// hoặc http://!', 'warning');
      return;
    }

    const newTrack = {
      id: `track_${Date.now()}`,
      title: trackForm.title.trim(),
      url: isSafeUrl ? rawUrl : '',
      artist: trackForm.artist.trim() || 'Lê Lương Bảo Nguyên',
      type: isSafeUrl ? 'url' : 'synth',
      synthType: 'soothing_long',
    };

    const updated = [...tracks, newTrack];
    saveTracks(updated);
    setTrackForm({ title: '', url: '', artist: 'Bé Minh Anh & Ba' });
    if (addToast) addToast(`🎶 Đã thêm bài hát du dương mới: "${newTrack.title}"!`, 'success');
  };

  const handleDeleteTrack = (id) => {
    if (tracks.length <= 1) {
      if (addToast) addToast('⚠️ Phải giữ lại ít nhất 1 bài nhạc nền trong danh sách!', 'warning');
      return;
    }
    const filtered = tracks.filter((t) => t.id !== id);
    saveTracks(filtered);
    if (currentTrackIndex >= filtered.length) {
      setCurrentTrackIndex(0);
    }
    if (addToast) addToast('🗑️ Đã xóa bài nhạc khỏi danh sách hệ thống!', 'info');
  };

  const updateBgSetting = (key, value) => {
    const updated = { ...bgConfig, [key]: value };
    setBgConfig(updated);
    if (onBgConfigChange) onBgConfigChange(updated);
    try {
      localStorage.setItem('system_bg_config_v1', JSON.stringify(updated));
    } catch (e) {
      console.warn('Bg config save error:', e);
    }
  };

  return (
    <>
      <audio ref={audioElemRef} loop />

      {/* Floating BGM Music Player Widget (On mobile, stays hidden until playing or opened from Menu so screen stays 100% uncluttered) */}
      <div className={`no-print fixed bottom-[calc(env(safe-area-inset-bottom,0px)+64px)] left-2.5 md:bottom-5 md:left-5 z-[46] select-none font-sans touch-manipulation ${!showWidget && !isPlaying ? 'hidden md:block' : 'block'}`}>
        {/* Quick Chill Playlist Popover (Anh & Trung Chill) */}
        {showWidget && showPlaylist && (
          <div className="music-player-popover mb-2.5 w-[308px] sm:w-[356px] max-w-[calc(100vw-20px)] rounded-2xl border border-pink-400/50 bg-slate-950/95 backdrop-blur-2xl shadow-[0_18px_45px_-10px_rgba(236,72,153,0.45)] p-3 space-y-2.5 animate-fadeIn">
            <div className="flex items-center justify-between border-b border-slate-800/90 pb-2">
              <span className="text-xs font-black text-pink-200 flex items-center gap-1.5">
                <ListMusic className="h-3.5 w-3.5 text-pink-400" />
                Nhạc Chill Thư Giãn ({tracks.length} bài)
              </span>
              <button
                type="button"
                onClick={() => setShowPlaylist(false)}
                className="h-7 w-7 shrink-0 flex items-center justify-center rounded-lg bg-slate-800/90 text-slate-300 hover:text-white cursor-pointer transition"
                title="Đóng danh sách"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap">
              {[
                { id: 'all', label: '✨ Tất cả' },
                { id: 'en', label: '🇬🇧 Anh Chill' },
                { id: 'zh', label: '🇨🇳 Trung Chill' },
                { id: 'ambient', label: '🌙 Hòa Tấu' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setPlaylistFilter(tab.id)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-black transition cursor-pointer ${playlistFilter === tab.id
                    ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white shadow'
                    : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="max-h-56 overflow-y-auto custom-scrollbar space-y-1.5 pr-1">
              {tracks
                .map((t, idx) => ({ t, idx }))
                .filter(({ t }) => {
                  if (playlistFilter === 'all') return true;
                  if (playlistFilter === 'ambient') return !t.lang || t.lang === 'ambient';
                  return t.lang === playlistFilter;
                })
                .map(({ t, idx }) => {
                  const active = currentTrackIndex === idx;
                  return (
                    <button
                      key={t.id || idx}
                      type="button"
                      onClick={() => {
                        setCurrentTrackIndex(idx);
                        setIsPlaying(true);
                        if (addToast) addToast(`🎵 Đang phát: "${t.title}"`, 'info');
                      }}
                      className={`w-full text-left px-2.5 py-2 rounded-xl border transition flex items-center justify-between gap-2.5 cursor-pointer ${active
                        ? 'border-pink-400/80 bg-pink-500/15 text-white shadow-sm'
                        : 'border-slate-800/80 bg-slate-900/75 text-slate-300 hover:border-slate-600 hover:text-white'
                        }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold truncate">{t.title}</div>
                        <div className="text-[9px] text-slate-400 truncate">{t.artist}</div>
                      </div>
                      <span className={`shrink-0 h-6 w-6 rounded-lg flex items-center justify-center text-[10px] font-black ${active && isPlaying ? 'bg-pink-500 text-white' : 'bg-slate-800 text-pink-300'}`}>
                        {active && isPlaying ? <Volume2 className="h-3 w-3" /> : <Play className="h-3 w-3 fill-current" />}
                      </span>
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {showWidget ? (
          <div className="music-player-dock w-[308px] sm:w-[356px] max-w-[calc(100vw-20px)] rounded-2xl border border-pink-400/55 bg-slate-950/95 shadow-[0_16px_42px_-10px_rgba(236,72,153,0.42),0_0_0_1px_rgba(255,255,255,0.06)] backdrop-blur-2xl p-2.5 sm:p-3 space-y-2.5 animate-fadeIn">
            {/* Row 1: Artwork Disc + Readable Track Info + Quick Collapse/Admin */}
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={() => {
                  setShowWidget(false);
                  setShowPlaylist(false);
                }}
                className="relative h-10 w-10 shrink-0 rounded-xl bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-600 text-white shadow-[0_6px_18px_rgba(236,72,153,0.45)] border border-white/30 flex items-center justify-center hover:scale-105 active:scale-95 transition cursor-pointer"
                title="Bấm để thu gọn thành đĩa nhạc 3D"
                aria-label="Thu gọn trình phát nhạc"
              >
                <div className={`flex items-center justify-center ${isPlaying ? 'animate-spin-slow' : ''}`}>
                  <Music className="h-4 w-4 text-white drop-shadow" />
                </div>
                {isPlaying && (
                  <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border border-slate-950"></span>
                  </span>
                )}
              </button>

              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-1 min-w-0" title={currentTrack.title}>
                  <Sparkles className="h-3 w-3 text-amber-300 shrink-0" />
                  <span className="text-xs font-extrabold text-white truncate">
                    {currentTrack.title}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-400 min-w-0">
                  <span className="px-1.5 py-0.5 rounded-md bg-pink-500/15 border border-pink-400/30 text-pink-200 font-bold shrink-0 text-[9px] leading-none">
                    {currentTrack.lang === 'zh' ? '🇨🇳 Trung' : currentTrack.lang === 'en' ? '🇬🇧 Anh' : '🌙 Chill'}
                  </span>
                  <span className="truncate">
                    {isPlaying ? '● Đang phát' : 'Tạm dừng'} · {currentTrack.artist}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                {currentActor === 'bao_nguyen' && (
                  <button
                    type="button"
                    onClick={() => setShowAdminModal(true)}
                    className="h-7 w-7 shrink-0 flex items-center justify-center rounded-lg bg-purple-500/20 border border-purple-400/40 text-purple-200 hover:bg-purple-500/35 transition cursor-pointer"
                    title="👨‍💼 Admin Quản lý Nhạc"
                    aria-label="Cài đặt nhạc nền"
                  >
                    <Settings className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setShowWidget(false);
                    setShowPlaylist(false);
                  }}
                  className="music-ctrl-btn h-7 w-7 shrink-0 flex items-center justify-center rounded-lg bg-slate-800/90 border border-slate-700/80 text-slate-300 hover:text-white hover:bg-slate-700 transition cursor-pointer"
                  title="Thu gọn thành đĩa nhạc"
                  aria-label="Thu gọn trình phát nhạc"
                >
                  <ChevronDown className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Row 2: Precision Square Controls + Balanced Volume Slider */}
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={handlePrevTrack}
                  className="music-ctrl-btn h-8 w-8 shrink-0 flex items-center justify-center rounded-xl bg-slate-800/90 border border-slate-700/80 text-pink-200 hover:bg-slate-700 hover:text-white active:scale-95 transition cursor-pointer"
                  title="Bài nhạc trước"
                  aria-label="Bài nhạc trước"
                >
                  <SkipBack className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={handleTogglePlay}
                  className={`h-8 w-8 shrink-0 flex items-center justify-center rounded-xl font-bold transition active:scale-95 cursor-pointer ${isPlaying
                    ? 'bg-gradient-to-tr from-pink-500 to-rose-500 text-white shadow-[0_4px_14px_rgba(236,72,153,0.5)] border border-pink-300/60'
                    : 'bg-gradient-to-tr from-pink-500/90 to-rose-500/90 text-white hover:brightness-110 shadow-md border border-pink-300/40'
                    }`}
                  title={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc nền'}
                  aria-label={isPlaying ? 'Tạm dừng nhạc' : 'Phát nhạc nền'}
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 fill-current ml-0.5" />}
                </button>

                <button
                  type="button"
                  onClick={handleNextTrack}
                  className="music-ctrl-btn h-8 w-8 shrink-0 flex items-center justify-center rounded-xl bg-slate-800/90 border border-slate-700/80 text-pink-200 hover:bg-slate-700 hover:text-white active:scale-95 transition cursor-pointer"
                  title="Bài nhạc tiếp theo"
                  aria-label="Bài nhạc tiếp theo"
                >
                  <SkipForward className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowPlaylist((prev) => !prev)}
                  className={`h-8 w-8 shrink-0 flex items-center justify-center rounded-xl border active:scale-95 transition cursor-pointer ${showPlaylist
                    ? 'bg-pink-500 text-white border-pink-300 shadow-[0_4px_12px_rgba(236,72,153,0.4)]'
                    : 'music-ctrl-btn bg-slate-800/90 border-slate-700/80 text-pink-200 hover:bg-slate-700 hover:text-white'
                    }`}
                  title="Chọn bài nhạc Chill Anh / Trung"
                  aria-label="Mở danh sách nhạc"
                >
                  <ListMusic className="h-3.5 w-3.5" />
                </button>
              </div>

              {/* Integrated Volume Bar */}
              <div className="music-vol-well flex-1 min-w-0 h-8 px-2 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsMuted(!isMuted)}
                  className="h-6 w-6 shrink-0 flex items-center justify-center rounded-lg text-pink-300 hover:text-white transition cursor-pointer"
                  title={isMuted ? 'Mở âm thanh' : 'Tắt âm thanh'}
                  aria-label={isMuted ? 'Mở âm thanh' : 'Tắt âm thanh'}
                >
                  {isMuted || volume === 0 ? (
                    <VolumeX className="h-3.5 w-3.5 text-rose-400" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" />
                  )}
                </button>

                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={isMuted ? 0 : volume}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setVolume(val);
                    if (val > 0) setIsMuted(false);
                  }}
                  style={{
                    background: `linear-gradient(to right, #ec4899 0%, #f472b6 ${Math.round((isMuted ? 0 : volume) * 100)}%, rgba(148,163,184,0.28) ${Math.round((isMuted ? 0 : volume) * 100)}%, rgba(148,163,184,0.28) 100%)`
                  }}
                  className="music-volume-slider w-full min-w-0 cursor-pointer"
                  title={`Âm lượng: ${Math.round((isMuted ? 0 : volume) * 100)}%`}
                  aria-label="Thanh điều chỉnh âm lượng"
                />

                <span className="text-[10px] font-mono-code font-bold text-slate-300 w-7 text-right shrink-0 hidden sm:inline">
                  {Math.round((isMuted ? 0 : volume) * 100)}%
                </span>
              </div>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowWidget(true)}
            className="music-collapse-orb group relative flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full border border-pink-400/80 shadow-[0_8px_24px_rgba(236,72,153,0.42)] cursor-pointer opacity-95 hover:opacity-100 hover:scale-105 active:scale-95 transition-all duration-200"
            style={{
              background: 'radial-gradient(circle at 35% 35%, #231434 0%, #0b0618 70%, #04020a 100%)'
            }}
            title="Nhạc nền thư giãn (Bấm để mở bảng điều khiển)"
            aria-label="Mở trình phát nhạc chill"
          >
            <div
              className={`relative flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-gradient-to-tr from-pink-500 via-rose-500 to-amber-400 text-white shadow-inner border border-white/40 ${
                isPlaying ? 'animate-spin-slow' : ''
              }`}
            >
              <Music className="h-3.5 w-3.5 text-white drop-shadow" />
            </div>

            {isPlaying && (
              <span className="absolute -top-0.5 -right-0.5 flex h-3 w-3">
                <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400 border-2 border-slate-950"></span>
              </span>
            )}
          </button>
        )}
      </div>

      {/* Admin Music & 3D Background Controller Modal (👨‍💼 Lê Lương Bảo Nguyên Only) */}
      {showAdminModal && currentActor === 'bao_nguyen' && (
        <ViewportModalPortal
          onClose={() => setShowAdminModal(false)}
          zIndexClass="z-[999935]"
          backdropClassName="bg-slate-950/85 backdrop-blur-md"
          className="font-sans cursor-pointer"
        >
          <div className="viewport-modal-panel w-full max-w-3xl max-h-[90dvh] overflow-y-auto custom-scrollbar rounded-3xl border-2 border-purple-500/60 bg-gradient-to-br from-purple-950 via-slate-900 to-slate-950 p-5 sm:p-7 space-y-6 shadow-2xl cursor-default" onClick={(e) => e.stopPropagation()}>

            {/* Header & Tabs */}
            <div className="flex items-center justify-between border-b border-purple-500/30 pb-4 flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <Shield className="h-6 w-6 text-purple-400" />
                <div>
                  <h3 className="text-lg font-black text-white uppercase tracking-wider font-heading">
                    👨‍💼 QUẢN LÝ NHẠC NỀN & BACKGROUND 3D (BẢO NGUYÊN ADMIN)
                  </h3>
                  <p className="text-xs text-purple-300 font-bold">
                    Tùy chỉnh danh sách bài hát, tải file từ máy lên & đổi nền 3D chuyển động siêu chi tiết
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowAdminModal(false)}
                className="rounded-full bg-slate-900 border border-slate-700 px-3.5 py-1.5 text-xs font-bold text-slate-300 hover:text-white hover:border-slate-500"
              >
                Đóng ✖
              </button>
            </div>

            {/* Sub Tabs: Music vs 3D Background */}
            <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
              <button
                onClick={() => setActiveAdminTab('music')}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black transition ${activeAdminTab === 'music'
                  ? 'bg-purple-600 text-white shadow-lg border border-purple-400'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
              >
                <Music className="h-4 w-4" />
                <span>🎶 Danh Sách Nhạc Du Dương ({tracks.length} bài)</span>
              </button>

              <button
                onClick={() => setActiveAdminTab('background3d')}
                className={`flex items-center gap-2 px-4 py-2 rounded-2xl text-xs font-black transition ${activeAdminTab === 'background3d'
                  ? 'bg-purple-600 text-white shadow-lg border border-purple-400'
                  : 'bg-slate-900 text-slate-400 hover:text-slate-200'
                  }`}
              >
                <ImageIcon className="h-4 w-4 text-pink-400" />
                <span>🖼️ Tùy Chỉnh Background 3D Động Siêu Chi Tiết</span>
              </button>
            </div>

            {/* TAB 1: MUSIC MANAGEMENT */}
            {activeAdminTab === 'music' && (
              <div className="space-y-5 animate-fadeIn">
                {/* Upload Local Audio File from Computer Input */}
                <div className="p-4 rounded-2xl border-2 border-dashed border-purple-400/60 bg-purple-950/40 text-center space-y-2">
                  <Upload className="h-6 w-6 text-purple-300 mx-auto animate-bounce" />
                  <h4 className="text-xs font-black text-purple-200">
                    📂 TẢI BÀI HÁT MP3 / AUDIO TRỰC TIẾP TỪ MÁY TÍNH CỦA BẠN UP LÊN HỆ THỐNG
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium">
                    Hỗ trợ định dạng: .mp3, .wav, .m4a, .ogg — Phát trực tiếp mượt mà ngay lập tức
                  </p>
                  <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 via-purple-500 to-indigo-600 text-white font-black text-xs shadow-xl hover:scale-105 transition cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>Chọn File Nhạc Từ Máy Tính Của Bạn</span>
                    <input type="file" accept="audio/*" onChange={handleFileUploadMusic} className="hidden" />
                  </label>
                </div>

                {/* Add Custom Track via URL Form */}
                <form onSubmit={handleAddCustomTrack} className="space-y-4 bg-slate-900/90 p-4 rounded-2xl border border-purple-500/30">
                  <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <Plus className="h-4 w-4 text-purple-400" /> Hoặc Thêm Bài Nhạc Qua Link Audio Online MP3
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Tên bài hát / Giai điệu cute:</label>
                      <input
                        type="text"
                        required
                        placeholder="ví dụ: 🌸 Vũ Điệu Du Dương Đàn Piano Dài"
                        value={trackForm.title}
                        onChange={(e) => setTrackForm({ ...trackForm, title: e.target.value })}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none font-bold"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-300 block mb-1">Đường dẫn Link Audio URL (MP3/WAV):</label>
                      <input
                        type="url"
                        placeholder="https://example.com/cute_soothing_song.mp3"
                        value={trackForm.url}
                        onChange={(e) => setTrackForm({ ...trackForm, url: e.target.value })}
                        className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-purple-400 focus:outline-none font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-600 text-white font-black text-xs hover:from-purple-400 hover:to-pink-500 shadow-md transition"
                    >
                      ➕ Thêm Bài Nhạc Này Vào Danh Sách
                    </button>
                  </div>
                </form>

                {/* Track List Table */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-300">
                    🎶 Danh Sách Bài Nhạc Đang Có ({tracks.length} bài)
                  </h4>

                  <div className="max-h-60 overflow-y-auto custom-scrollbar space-y-2 pr-1">
                    {tracks.map((t, idx) => {
                      const isCurrent = currentTrackIndex === idx;
                      return (
                        <div
                          key={t.id || idx}
                          className={`flex items-center justify-between p-3 rounded-2xl border transition ${isCurrent
                            ? 'border-purple-400 bg-purple-950/80 shadow-md ring-1 ring-purple-400/50'
                            : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                            }`}
                        >
                          <div className="flex items-center gap-3">
                            <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-slate-800 text-xs font-mono-code font-bold text-purple-300">
                              #{idx + 1}
                            </span>
                            <div>
                              <div className="text-xs font-black text-white flex items-center gap-1.5">
                                <span>{t.title}</span>
                                {isCurrent && <span className="text-[10px] bg-purple-500/20 text-purple-300 px-2 py-0.5 rounded-full border border-purple-400/40">Đang chọn</span>}
                              </div>
                              <p className="text-[10px] text-slate-400 font-mono-code truncate max-w-[280px]">
                                {t.type === 'synth' ? '🤖 Giai Điệu AI Du Dương Êm Diệu' : `🌐 URL: ${t.url}`}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => {
                                setCurrentTrackIndex(idx);
                                setIsPlaying(true);
                              }}
                              className="px-3 py-1.5 rounded-xl bg-purple-600 text-white font-bold text-xs hover:bg-purple-500 transition shadow"
                            >
                              ▶️ Phát Bài Này
                            </button>

                            <button
                              onClick={() => handleDeleteTrack(t.id)}
                              className="p-1.5 rounded-xl bg-rose-950/80 border border-rose-500/40 text-rose-300 hover:bg-rose-600 hover:text-white transition"
                              title="Xóa bài nhạc"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: DYNAMIC 3D BACKGROUND MANAGER */}
            {activeAdminTab === 'background3d' && (
              <div className="space-y-6 animate-fadeIn">
                {/* 3D Theme Selector Grid */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                    <Sparkles className="h-4 w-4 text-purple-400" /> Chọn Mẫu Chủ Đề Background 3D Chuyển Động
                  </h4>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {[
                      { id: 'galaxy3d', title: '🌌 Ngân Hà 3D Ultra', desc: 'Hành tinh, đa diện & sao băng' },
                      { id: 'kawaii_candy3d', title: '🫧 Kawaii Bong Bóng 3D', desc: 'Bong bóng cầu vồng & pha lê kẹo' },
                      { id: 'crystals3d', title: '💎 Pha Lê Crystals 3D', desc: 'Tinh thể 3D xoay chiếu sáng thực' },
                      { id: 'neonwaves', title: '🌊 Sóng Lưới Neon 3D', desc: 'Mặt lưới 3D không gian uốn lượn' },
                      { id: 'aurora3d', title: '🌈 Cực Quang Aurora 3D', desc: 'Dải cực quang pastel bay bổng' },
                      { id: 'cybergrid', title: '⚡ Ma Trận Cyber 3D', desc: 'Đường chân trời & khối lập phương' },
                      { id: 'auto', title: '✨ Tự Động Đổi 3D Theo Từng Trang Học Tập', desc: 'Tự động chọn thế giới 3D phù hợp nhất khi chuyển mục', spanFull: true },
                    ].map((themeItem) => (
                      <button
                        key={themeItem.id}
                        type="button"
                        onClick={() => updateBgSetting('theme', themeItem.id)}
                        className={`card-3d-tilt p-3 rounded-2xl border text-center transition relative overflow-hidden cursor-pointer flex flex-col items-center justify-center gap-1 ${themeItem.spanFull ? 'col-span-2 sm:col-span-3' : ''
                          } ${bgConfig.theme === themeItem.id
                            ? 'border-pink-400 bg-purple-900/90 shadow-xl ring-2 ring-pink-400/50'
                            : 'border-slate-800 bg-slate-900/80 hover:border-slate-700'
                          }`}
                      >
                        <div className="text-xs font-black text-white mb-1">{themeItem.title}</div>
                        <div className="text-[10px] text-slate-400 font-medium">{themeItem.desc}</div>
                        {bgConfig.theme === themeItem.id && (
                          <div className="absolute top-2 right-2 flex h-2 w-2">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-pink-400 opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-pink-500"></span>
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Upload Custom Image or Video Background from PC */}
                <div className="p-5 rounded-2xl border-2 border-dashed border-pink-400/60 bg-pink-950/30 text-center space-y-3">
                  <ImageIcon className="h-7 w-7 text-pink-300 mx-auto animate-pulse" />
                  <h4 className="text-xs font-black text-pink-200 uppercase tracking-wider">
                    🖼️ TẢI ẢNH HOẶC VIDEO BACKGROUND CÁ NHÂN TỪ MÁY TÍNH LÊN CÀI LÀM NỀN HỆ THỐNG
                  </h4>
                  <p className="text-[11px] text-slate-400 font-medium max-w-md mx-auto">
                    Tải lên hình ảnh tùy thích (.jpg, .png, .webp, .gif) hoặc video chuyển động (.mp4, .webm) để làm Background riêng siêu độc đáo!
                  </p>

                  <label className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-black text-xs shadow-xl hover:scale-105 transition cursor-pointer">
                    <Upload className="h-4 w-4" />
                    <span>Chọn File Ảnh / Video Từ Máy Tính</span>
                    <input type="file" accept="image/*,video/*" onChange={handleFileUploadBg} className="hidden" />
                  </label>
                </div>

                {/* Fine-Tuning Controls: Opacity & Speed Sliders */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-900/90 p-4 rounded-2xl border border-slate-800">
                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>Độ Hiển Thị Background (Opacity):</span>
                      <span className="text-pink-400 font-mono-code">{Math.round(bgConfig.opacity * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="1.0"
                      step="0.05"
                      value={bgConfig.opacity}
                      onChange={(e) => updateBgSetting('opacity', parseFloat(e.target.value))}
                      className="w-full accent-pink-500 cursor-pointer"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-xs font-bold text-slate-300 mb-1">
                      <span>Tốc Độ Chuyển Động 3D (Speed):</span>
                      <span className="text-purple-400 font-mono-code">{bgConfig.speed}x</span>
                    </div>
                    <input
                      type="range"
                      min="0.2"
                      max="3.0"
                      step="0.2"
                      value={bgConfig.speed}
                      onChange={(e) => updateBgSetting('speed', parseFloat(e.target.value))}
                      className="w-full accent-purple-500 cursor-pointer"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </ViewportModalPortal>
      )}
    </>
  );
}
