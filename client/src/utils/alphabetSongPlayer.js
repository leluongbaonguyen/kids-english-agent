/**
 * alphabetSongPlayer.js — Studio-Quality Web Audio API Alphabet Song Engine (EN + ZH)
 *
 * Synthesizes warm Music-Box / Bell melodies + soft bass harmony completely offline
 * (zero external audio dependencies, works on desktop, iOS Safari & Android Chrome)
 * synchronized step-by-step with Speech Synthesis & live Karaoke letter highlighting!
 *
 * Songs included:
 *  1. `en_abc`     — Classic English ABC Song (Twinkle Twinkle melody, C Major, 6 verses)
 *  2. `en_phonics` — English Phonics Chant (A is for Apple → Z is for Zebra)
 *  3. `zh_initials`— Chinese Pinyin Initials Song (声母歌 — 23 initials, cheerful pentatonic)
 *  4. `zh_finals`  — Chinese Pinyin Finals Song (韵母歌 — 24 finals, cheerful pentatonic)
 *  5. `zh_tones`   — Chinese 4 Tones + Neutral Contour Song (四声调歌 with audible pitch glides!)
 */

import { ENGLISH_ALPHABET_26, CHINESE_PINYIN_INITIALS_23, CHINESE_PINYIN_FINALS_24, CHINESE_TONES_5 } from '../data/bilingualAlphabetData.js';
import { speakWord, speakChineseWord, stopSpeaking } from '../services/nativeSpeechEngine.js';

const NOTE_FREQ = {
  REST: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77
};

function makeNote(note, beats, label, options = {}) {
  return {
    note,
    beats,
    label,
    key: options.key || label,
    speakText: options.speakText ?? label,
    speakLang: options.speakLang || 'en',
    verseId: options.verseId || 'v1',
    bass: options.bass || null,
    toneGlide: options.toneGlide || null, // [startFreq, midFreq, endFreq]
    subLabel: options.subLabel || ''
  };
}

export const ALPHABET_SONGS = Object.freeze({
  en_abc: {
    id: 'en_abc',
    lang: 'en',
    icon: '🇬🇧',
    title: 'Bài Hát ABC Cổ Điển (Giai Điệu Twinkle)',
    subtitle: '26 chữ cái A→Z chuẩn nhạc điệu quốc tế kèm điệp khúc kết bài',
    bpm: 102,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A · B · C · D · E · F · G' },
      { id: 'v2', label: 'H – P', lyric: 'H · I · J · K · L-M-N-O · P' },
      { id: 'v3', label: 'Q – V', lyric: 'Q · R · S · T · U · V' },
      { id: 'v4', label: 'W – Z', lyric: 'W · X · Y and Z' },
      { id: 'v5', label: 'Điệp khúc', lyric: 'Now I know my ABCs, next time won’t you sing with me!' }
    ],
    steps: [
      // Verse 1: A B C D E F G (C C G G A A G-)
      makeNote('C4', 1, 'A', { bass: 'C3', verseId: 'v1', subLabel: '/eɪ/ • ây' }),
      makeNote('C4', 1, 'B', { verseId: 'v1', subLabel: '/biː/ • bi' }),
      makeNote('G4', 1, 'C', { bass: 'G3', verseId: 'v1', subLabel: '/siː/ • xi' }),
      makeNote('G4', 1, 'D', { verseId: 'v1', subLabel: '/diː/ • đi' }),
      makeNote('A4', 1, 'E', { bass: 'F3', verseId: 'v1', subLabel: '/iː/ • i dài' }),
      makeNote('A4', 1, 'F', { verseId: 'v1', subLabel: '/ef/ • ép-phờ' }),
      makeNote('G4', 2, 'G', { bass: 'C3', verseId: 'v1', subLabel: '/dʒiː/ • gi' }),
      // Verse 2: H I J K L-M-N-O P (F F E E D-D-D-D C-)
      makeNote('F4', 1, 'H', { bass: 'F3', verseId: 'v2', subLabel: '/eɪtʃ/ • ây-chờ' }),
      makeNote('F4', 1, 'I', { verseId: 'v2', subLabel: '/aɪ/ • ai' }),
      makeNote('E4', 1, 'J', { bass: 'C3', verseId: 'v2', subLabel: '/dʒeɪ/ • giây' }),
      makeNote('E4', 1, 'K', { verseId: 'v2', subLabel: '/keɪ/ • cây' }),
      makeNote('D4', 0.65, 'L', { bass: 'G3', verseId: 'v2', subLabel: '/el/ • eo-lờ' }),
      makeNote('D4', 0.65, 'M', { verseId: 'v2', subLabel: '/em/ • em-mờ' }),
      makeNote('D4', 0.65, 'N', { verseId: 'v2', subLabel: '/en/ • en-nờ' }),
      makeNote('D4', 0.65, 'O', { verseId: 'v2', subLabel: '/oʊ/ • âu' }),
      makeNote('C4', 2, 'P', { bass: 'C3', verseId: 'v2', subLabel: '/piː/ • pi' }),
      // Verse 3: Q R S, T U V (G G F- E E D-)
      makeNote('G4', 1, 'Q', { bass: 'G3', verseId: 'v3', subLabel: '/kjuː/ • kiu' }),
      makeNote('G4', 1, 'R', { verseId: 'v3', subLabel: '/ɑːr/ • a-rờ' }),
      makeNote('F4', 2, 'S', { bass: 'F3', verseId: 'v3', subLabel: '/es/ • ét-xì' }),
      makeNote('E4', 1, 'T', { bass: 'C3', verseId: 'v3', subLabel: '/tiː/ • ti' }),
      makeNote('E4', 1, 'U', { verseId: 'v3', subLabel: '/juː/ • diu' }),
      makeNote('D4', 2, 'V', { bass: 'G3', verseId: 'v3', subLabel: '/viː/ • vi' }),
      // Verse 4: W, X, Y and Z (G G F- E E D-)
      makeNote('G4', 1.6, 'W', { bass: 'G3', verseId: 'v4', subLabel: '/ˈdʌb.əl.juː/ • đắp-bồ-diu' }),
      makeNote('G4', 1.2, 'X', { verseId: 'v4', subLabel: '/eks/ • éc-xì' }),
      makeNote('E4', 1.1, 'Y', { bass: 'C3', verseId: 'v4', subLabel: '/waɪ/ • oai' }),
      makeNote('D4', 2.2, 'Z', { bass: 'G3', verseId: 'v4', speakText: 'and Z', subLabel: '/ziː/ (Mỹ) · /zed/ (Anh)' }),
      // Verse 5: Outro
      makeNote('C4', 1, 'Now', { bass: 'C3', verseId: 'v5', speakText: 'Now I know my A B Cs!', subLabel: 'Giờ bé đã thuộc bảng chữ cái!' }),
      makeNote('C4', 1, 'I know', { verseId: 'v5', speakText: '', subLabel: 'Giờ bé đã thuộc bảng chữ cái!' }),
      makeNote('G4', 1, 'my', { bass: 'G3', verseId: 'v5', speakText: '', subLabel: 'A B C rồi đó!' }),
      makeNote('G4', 1, 'A', { verseId: 'v5', speakText: '', subLabel: 'A B C' }),
      makeNote('A4', 1, 'B', { bass: 'F3', verseId: 'v5', speakText: '', subLabel: 'A B C' }),
      makeNote('A4', 1, 'Cs!', { verseId: 'v5', speakText: '', subLabel: 'Tuyệt vời quá!' }),
      makeNote('G4', 1.6, 'Next time', { bass: 'C3', verseId: 'v5', speakText: 'Next time, won’t you sing with me!', subLabel: 'Lần sau cùng hát vang với tớ nhé!' }),
      makeNote('F4', 1, 'won’t', { bass: 'F3', verseId: 'v5', speakText: '', subLabel: 'Lần sau cùng hát vang với tớ nhé!' }),
      makeNote('E4', 1, 'you', { bass: 'C3', verseId: 'v5', speakText: '', subLabel: 'Cùng hát vang nào!' }),
      makeNote('D4', 1, 'sing', { bass: 'G3', verseId: 'v5', speakText: '', subLabel: 'Cùng hát vang nào!' }),
      makeNote('C4', 2.4, 'with me!', { bass: 'C3', verseId: 'v5', speakText: '', subLabel: '🎉 Hoàn thành bài hát!' })
    ]
  },

  en_phonics: {
    id: 'en_phonics',
    lang: 'en',
    icon: '🍎',
    title: 'Bài Hát Phonics (A is for Apple → Z is for Zebra)',
    subtitle: 'Vừa hát vừa nhớ ngay 26 từ vựng mẫu chuẩn bản xứ',
    bpm: 78,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A Apple · B Ball · C Cat · D Dog · E Egg · F Fish · G Goat' },
      { id: 'v2', label: 'H – N', lyric: 'H Hat · I Ice · J Juice · K Kite · L Lion · M Moon · N Nose' },
      { id: 'v3', label: 'O – T', lyric: 'O Orange · P Pen · Q Queen · R Rain · S Sun · T Tree' },
      { id: 'v4', label: 'U – Z', lyric: 'U Umbrella · V Van · W Water · X Box · Y Yellow · Z Zebra' }
    ],
    steps: ENGLISH_ALPHABET_26.map((item, idx) => {
      const melodyCycle = ['C4', 'E4', 'G4', 'A4', 'G4', 'E4', 'F4', 'D4'];
      const bassCycle = ['C3', 'C3', 'G3', 'F3', 'C3', 'A3', 'F3', 'G3'];
      const verseId = idx < 7 ? 'v1' : idx < 14 ? 'v2' : idx < 20 ? 'v3' : 'v4';
      const ex = item.examples[0];
      return makeNote(melodyCycle[idx % melodyCycle.length], 2.1, item.upper, {
        key: item.upper,
        bass: idx % 2 === 0 ? bassCycle[idx % bassCycle.length] : null,
        verseId,
        speakText: `${item.upper} is for ${ex.word}!`,
        subLabel: `${item.upper} — ${ex.word} (${ex.vi}) • ${ex.ipa}`
      });
    })
  },

  zh_initials: {
    id: 'zh_initials',
    lang: 'zh',
    icon: '🇨🇳',
    title: 'Bài Hát 23 Thanh Mẫu Pinyin (声母歌)',
    subtitle: 'Nhạc ngũ cung tươi vui giúp thuộc lòng 23 âm đầu Tiếng Trung',
    bpm: 84,
    verses: [
      { id: 'v1', label: 'b–p–m–f', lyric: 'b · p · m · f · d · t · n · l' },
      { id: 'v2', label: 'g–k–h–x', lyric: 'g · k · h · j · q · x' },
      { id: 'v3', label: 'zh–ch–sh–r', lyric: 'zh · ch · sh · r · z · c · s' },
      { id: 'v4', label: 'y – w', lyric: 'y · w — Thuộc trọn 23 Thanh mẫu!' }
    ],
    steps: CHINESE_PINYIN_INITIALS_23.map((item, idx) => {
      const pentatonic = ['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5'];
      const verseId = idx < 8 ? 'v1' : idx < 14 ? 'v2' : idx < 21 ? 'v3' : 'v4';
      return makeNote(pentatonic[idx % pentatonic.length], 1.75, item.sym, {
        key: item.sym,
        bass: idx % 4 === 0 ? 'C3' : idx % 4 === 2 ? 'G3' : null,
        verseId,
        speakLang: 'zh',
        speakText: item.hanzi,
        subLabel: `${item.sym} (${item.hanzi} · ${item.meaning}) • đọc bồi: ${item.vi}`
      });
    })
  },

  zh_finals: {
    id: 'zh_finals',
    lang: 'zh',
    icon: '🎵',
    title: 'Bài Hát 24 Vận Mẫu Pinyin (韵母歌)',
    subtitle: 'Giai điệu ngũ cung êm ái luyện đủ nguyên âm đơn, kép & mũi',
    bpm: 82,
    verses: [
      { id: 'v1', label: 'a–o–e–i–u–ü', lyric: 'a · o · e · i · u · ü (6 Vận mẫu đơn)' },
      { id: 'v2', label: 'ai–ei–ui', lyric: 'ai · ei · ui · ao · ou · iu · ie · üe · er' },
      { id: 'v3', label: 'an–en–in', lyric: 'an · en · in · un · ün (Vận mẫu mũi -n)' },
      { id: 'v4', label: 'ang–eng–ing', lyric: 'ang · eng · ing · ong (Vận mẫu mũi -ng)' }
    ],
    steps: CHINESE_PINYIN_FINALS_24.map((item, idx) => {
      const pentatonic = ['C5', 'E5', 'G5', 'E5', 'D5', 'C5', 'A4', 'D5'];
      const verseId = idx < 6 ? 'v1' : idx < 15 ? 'v2' : idx < 20 ? 'v3' : 'v4';
      return makeNote(pentatonic[idx % pentatonic.length], 1.75, item.sym, {
        key: item.sym,
        bass: idx % 3 === 0 ? 'F3' : idx % 3 === 1 ? 'C3' : 'G3',
        verseId,
        speakLang: 'zh',
        speakText: item.hanzi,
        subLabel: `${item.sym} (${item.hanzi} · ${item.meaning}) • đọc bồi: ${item.vi}`
      });
    })
  },

  zh_tones: {
    id: 'zh_tones',
    lang: 'zh',
    icon: '〰️',
    title: 'Bài Hát 5 Thanh Điệu (四声调歌 · Có Uốn Cao Độ Thật)',
    subtitle: 'Nghe trực tiếp đường cao độ Thanh 1 ngang, Thanh 2 lên, Thanh 3 xuống-lên, Thanh 4 rơi mạnh',
    bpm: 64,
    verses: [
      { id: 'v1', label: '5 Thanh Điệu', lyric: 'mā (55) · má (35) · mǎ (214) · mà (51) · ma (nhẹ)' }
    ],
    steps: CHINESE_TONES_5.map((t) => {
      const glides = {
        1: [440, 440, 440],
        2: [310, 380, 455],
        3: [275, 210, 390],
        4: [465, 330, 210],
        0: [310, 295, 285]
      };
      return makeNote('C4', 2.4, `${t.sample}`, {
        key: String(t.tone),
        bass: 'C3',
        verseId: 'v1',
        speakLang: 'zh',
        speakText: t.hanzi,
        toneGlide: glides[t.tone] || [330, 330, 330],
        subLabel: `${t.name}: ${t.hanzi} (${t.meaning}) — cao độ ${t.pitch}`
      });
    })
  }
});

class AlphabetSongPlayer {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.playing = false;
    this.songId = 'en_abc';
    this.stepIndex = 0;
    this.tempo = 1.0;
    this.mode = 'both'; // 'both' | 'voice' | 'melody'
    this.loop = false;
    this.volume = 0.35;
    this.listeners = new Set();
  }

  ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTone(freq, durationSec, type = 'triangle', gainPeak = 0.25, toneGlide = null) {
    const ctx = this.ensureCtx();
    if (!ctx || (!freq && !toneGlide)) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const ovGain = ctx.createGain();

    osc.type = type;
    overtone.type = 'sine';
    const vol = Math.max(0.01, Math.min(0.85, this.volume)) * gainPeak;

    if (Array.isArray(toneGlide) && toneGlide.length === 3) {
      osc.frequency.setValueAtTime(toneGlide[0], now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, toneGlide[1]), now + durationSec * 0.45);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, toneGlide[2]), now + durationSec * 0.9);
      overtone.frequency.setValueAtTime(toneGlide[0] * 2, now);
      overtone.frequency.exponentialRampToValueAtTime(Math.max(120, toneGlide[2] * 2), now + durationSec * 0.9);
    } else {
      osc.frequency.setValueAtTime(freq, now);
      overtone.frequency.setValueAtTime(freq * 2, now);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.12, durationSec * 0.96));

    ovGain.gain.setValueAtTime(0.0001, now);
    ovGain.gain.linearRampToValueAtTime(vol * 0.22, now + 0.02);
    ovGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.1, durationSec * 0.65));

    osc.connect(gain);
    overtone.connect(ovGain);
    ovGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + durationSec + 0.04);
    overtone.stop(now + durationSec + 0.04);
  }

  getSnapshot() {
    const song = ALPHABET_SONGS[this.songId] || ALPHABET_SONGS.en_abc;
    const step = song.steps[this.stepIndex] || song.steps[0];
    return {
      playing: this.playing,
      songId: this.songId,
      song,
      stepIndex: this.stepIndex,
      totalSteps: song.steps.length,
      currentStep: this.playing ? step : null,
      tempo: this.tempo,
      mode: this.mode,
      loop: this.loop,
      volume: this.volume
    };
  }

  emit() {
    const snap = this.getSnapshot();
    for (const cb of this.listeners) {
      try { cb(snap); } catch {}
    }
  }

  subscribe(cb) {
    if (typeof cb !== 'function') return () => {};
    this.listeners.add(cb);
    cb(this.getSnapshot());
    return () => this.listeners.delete(cb);
  }

  setSong(songId, autoStart = false) {
    if (!ALPHABET_SONGS[songId]) return;
    this.stop();
    this.songId = songId;
    this.stepIndex = 0;
    this.emit();
    if (autoStart) this.play();
  }

  setTempo(tempo) {
    this.tempo = Math.max(0.55, Math.min(1.4, Number(tempo) || 1.0));
    this.emit();
  }

  setMode(mode) {
    if (['both', 'voice', 'melody'].includes(mode)) {
      this.mode = mode;
      this.emit();
    }
  }

  setLoop(loop) {
    this.loop = Boolean(loop);
    this.emit();
  }

  setVolume(vol) {
    this.volume = Math.max(0, Math.min(1, Number(vol)));
    this.emit();
  }

  jumpToVerse(verseId) {
    const song = ALPHABET_SONGS[this.songId];
    if (!song) return;
    const idx = song.steps.findIndex((s) => s.verseId === verseId);
    if (idx >= 0) {
      this.stepIndex = idx;
      if (this.playing) {
        if (this.timer) clearTimeout(this.timer);
        this.runStep();
      } else {
        this.play();
      }
    }
  }

  play() {
    if (this.playing) return;
    this.ensureCtx();
    this.playing = true;
    this.emit();
    this.runStep();
  }

  pause() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    stopSpeaking();
    this.emit();
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    this.stepIndex = 0;
    stopSpeaking();
    this.emit();
  }

  runStep() {
    if (!this.playing) return;
    const song = ALPHABET_SONGS[this.songId];
    if (!song || !song.steps.length) {
      this.stop();
      return;
    }
    if (this.stepIndex >= song.steps.length) {
      if (this.loop) {
        this.stepIndex = 0;
      } else {
        this.stop();
        return;
      }
    }
    const step = song.steps[this.stepIndex];
    const beatMs = (60000 / song.bpm) / this.tempo;
    const durMs = Math.max(360, beatMs * step.beats);
    const durSec = durMs / 1000;

    // 1. Play musical melody + bass accompaniment
    if (this.mode !== 'voice') {
      const freq = NOTE_FREQ[step.note] || 0;
      this.playTone(freq, durSec, 'triangle', 0.42, step.toneGlide);
      if (step.bass && NOTE_FREQ[step.bass]) {
        this.playTone(NOTE_FREQ[step.bass], Math.min(1.6, durSec * 1.4), 'sine', 0.2);
      }
    }

    // 2. Speak synchronized letter / lyric
    if (this.mode !== 'melody' && step.speakText) {
      if (step.speakLang === 'zh') {
        speakChineseWord(step.speakText, step.label, { slow: this.tempo < 0.85, delayMs: 0 });
      } else {
        speakWord(step.speakText, { slow: this.tempo < 0.85, delayMs: 0 });
      }
    }

    this.emit();

    const extraPause = this.mode !== 'melody' && song.id === 'en_phonics' ? 320 : 0;
    this.timer = setTimeout(() => {
      this.stepIndex += 1;
      this.runStep();
    }, durMs + extraPause);
  }
}

export const alphabetSongPlayer = new AlphabetSongPlayer();
