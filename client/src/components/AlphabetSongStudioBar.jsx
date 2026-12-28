import { useState, useEffect } from 'react';
import { Play, Pause, Square, Repeat, Music, Mic, Volume2, VolumeX, Sparkles } from 'lucide-react';
import { ALPHABET_SONGS, alphabetSongPlayer } from '../utils/alphabetSongPlayer.js';

const SONG_LIST_BY_LANG = {
  en: ['en_abc', 'en_phonics'],
  zh: ['zh_initials', 'zh_finals', 'zh_tones']
};

const TEMPO_PRESETS = [
  { value: 0.65, label: '0.65× Chậm' },
  { value: 0.85, label: '0.85× Vừa' },
  { value: 1.0, label: '1.0× Chuẩn' },
  { value: 1.2, label: '1.2× Vui' }
];

export default function AlphabetSongStudioBar({ lang = 'en', onActiveStepChange, onSongComplete }) {
  const [snap, setSnap] = useState(() => alphabetSongPlayer.getSnapshot());

  useEffect(() => {
    const allowed = SONG_LIST_BY_LANG[lang] || SONG_LIST_BY_LANG.en;
    if (!allowed.includes(alphabetSongPlayer.songId)) {
      alphabetSongPlayer.setSong(allowed[0], false);
    }
    return alphabetSongPlayer.subscribe((next) => {
      setSnap(next);
      onActiveStepChange?.(next.currentStep, next.songId, next.playing);
    });
  }, [lang, onActiveStepChange]);

  useEffect(() => {
    if (!snap.playing && snap.stepIndex === 0 && onSongComplete) {
      // handled cleanly inside player
    }
  }, [snap.playing, snap.stepIndex, onSongComplete]);

  const songIds = SONG_LIST_BY_LANG[lang] || SONG_LIST_BY_LANG.en;
  const currentSong = ALPHABET_SONGS[snap.songId] || ALPHABET_SONGS[songIds[0]];
  const progressPct = snap.totalSteps > 0 ? Math.round(((snap.stepIndex + (snap.playing ? 1 : 0)) / snap.totalSteps) * 100) : 0;

  return (
    <section
      data-alphabet-song-studio="true"
      className="studio-surface rounded-3xl p-3.5 sm:p-4 space-y-3 border border-pink-300/45"
    >
      {/* Row 1: Header + Song Track Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-10 h-10 rounded-2xl bg-gradient-to-br from-pink-400 via-rose-500 to-fuchsia-500 text-white flex items-center justify-center shrink-0 shadow">
            <Music className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="inline-flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-pink-200">
              <Sparkles className="w-3 h-3 text-pink-300" />
              <span>Phòng Nhạc &amp; Karaoke Bảng Chữ Cái</span>
            </div>
            <h3 className="text-xs sm:text-sm font-black text-white leading-tight truncate">
              {currentSong.title}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {songIds.map((id) => {
            const s = ALPHABET_SONGS[id];
            const active = snap.songId === id;
            return (
              <button
                key={id}
                type="button"
                data-song-track-btn={id}
                onClick={() => alphabetSongPlayer.setSong(id, false)}
                className={`px-2.5 py-1.5 rounded-xl text-[10.5px] font-black border cursor-pointer transition whitespace-nowrap ${
                  active
                    ? 'rose-btn-primary'
                    : 'bg-[#1a1033]/80 border-pink-300/30 text-pink-100 hover:border-pink-200'
                }`}
              >
                {s.icon} {id === 'en_abc' ? 'ABC Twinkle' : id === 'en_phonics' ? 'Phonics A→Z' : id === 'zh_initials' ? '23 Thanh Mẫu' : id === 'zh_finals' ? '24 Vận Mẫu' : '5 Thanh Điệu'}
              </button>
            );
          })}
        </div>
      </div>

      {/* Row 2: Live Karaoke Display Bar */}
      <div className="rounded-2xl px-3.5 py-2.5 bg-[#120b24]/85 border border-pink-300/30 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`min-w-[44px] h-10 px-2 rounded-xl flex items-center justify-center text-base sm:text-lg font-black font-heading shrink-0 transition ${
                snap.playing ? 'rose-btn-primary' : 'bg-white/10 text-pink-200 border border-pink-300/30'
              }`}
            >
              {snap.currentStep?.label || currentSong.icon}
            </span>
            <div className="min-w-0">
              <div className="text-xs font-black text-white truncate">
                {snap.playing
                  ? snap.currentStep?.subLabel || 'Đang hát...'
                  : `${currentSong.subtitle} — bấm Phát để cùng hát!`}
              </div>
              <div className="text-[10px] text-pink-200/85 font-mono-code">
                {snap.playing
                  ? `Đang hát nhịp ${Math.min(snap.stepIndex + 1, snap.totalSteps)}/${snap.totalSteps} • ${Math.round(currentSong.bpm * snap.tempo)} BPM`
                  : `${snap.totalSteps} nhịp nhạc • Tổng hợp Web Audio 44.1kHz (chạy cả khi Offline)`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            {snap.playing ? (
              <button
                type="button"
                data-song-pause-btn="true"
                onClick={() => alphabetSongPlayer.pause()}
                className="px-3.5 py-2 rounded-xl rose-btn-primary text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-3.5 h-3.5" />
                <span>Tạm dừng</span>
              </button>
            ) : (
              <button
                type="button"
                data-song-play-btn="true"
                onClick={() => alphabetSongPlayer.play()}
                className="px-3.5 py-2 rounded-xl rose-btn-primary text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Phát Bài Hát</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => alphabetSongPlayer.stop()}
              className="p-2 rounded-xl bg-white/10 hover:bg-white/20 border border-pink-300/30 text-pink-100 cursor-pointer"
              title="Dừng hẳn & về đầu bài"
            >
              <Square className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => alphabetSongPlayer.setLoop(!snap.loop)}
              className={`p-2 rounded-xl border cursor-pointer transition ${
                snap.loop ? 'bg-pink-500/35 border-pink-200 text-white' : 'bg-white/5 border-pink-300/25 text-pink-200/80'
              }`}
              title="Bật/Tắt lặp lại liên tục"
            >
              <Repeat className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Smooth Progress Bar */}
        <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-pink-400 via-rose-400 to-fuchsia-400 transition-all duration-300"
            style={{ width: `${snap.playing ? Math.max(4, progressPct) : 0}%` }}
          />
        </div>
      </div>

      {/* Row 3: Mode Switcher, Tempo, Volume & Clickable Verse Chips */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: 'both', label: '🎵 Nhạc + Hát', icon: Music },
            { id: 'voice', label: '🎤 Chỉ Giọng Đọc', icon: Mic },
            { id: 'melody', label: '🎹 Karaoke Nhạc Nền', icon: Volume2 }
          ].map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => alphabetSongPlayer.setMode(m.id)}
              className={`px-2.5 py-1 rounded-xl font-black border cursor-pointer transition whitespace-nowrap ${
                snap.mode === m.id
                  ? 'bg-pink-500/35 border-pink-200 text-white'
                  : 'bg-white/5 border-white/15 text-pink-100/85 hover:border-pink-300/50'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {TEMPO_PRESETS.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => alphabetSongPlayer.setTempo(t.value)}
              className={`px-2 py-1 rounded-lg font-mono-code font-black border cursor-pointer ${
                Math.abs(snap.tempo - t.value) < 0.05
                  ? 'bg-fuchsia-500/40 border-pink-200 text-white'
                  : 'bg-white/5 border-white/15 text-slate-300 hover:text-white'
              }`}
            >
              {t.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => alphabetSongPlayer.setVolume(snap.volume > 0 ? 0 : 0.4)}
            className="p-1.5 rounded-lg bg-white/10 border border-pink-300/30 text-pink-100 cursor-pointer"
            title={snap.volume > 0 ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
          >
            {snap.volume > 0 ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Row 4: Jump to Verse Pills */}
      <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-pink-300/20">
        <span className="text-[10px] font-black text-pink-200 uppercase mr-1">Chạm đoạn để hát:</span>
        {currentSong.verses.map((v) => {
          const isActiveVerse = snap.playing && snap.currentStep?.verseId === v.id;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => alphabetSongPlayer.jumpToVerse(v.id)}
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black border cursor-pointer transition ${
                isActiveVerse
                  ? 'rose-btn-primary'
                  : 'bg-white/[0.06] border-pink-300/30 text-pink-100 hover:bg-pink-500/25'
              }`}
              title={v.lyric}
            >
              ▶ {v.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
