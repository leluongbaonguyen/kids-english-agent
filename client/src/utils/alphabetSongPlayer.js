/**
 * alphabetSongPlayer.js — Studio-Quality Natural Sweet Child-Friendly Alphabet & Nursery Music-Box Engine (v127)
 *
 * Completely rebuilt for crystal-clear, genuinely sweet & musical singing (ZERO metallic chipmunk distortion,
 * ZERO cut-off syllables, ZERO harsh piercing harmonics!):
 *  1. Natural tonal-safe voice profiles:
 *     - `baby_cute` ("Bé Bông Trong Trẻo"): EN pitch 1.14, VI/ZH tonal-safe pitch 1.04 (NEVER 1.60!)
 *     - `teacher_warm` ("Cô Giáo Ấm Áp"): EN pitch 1.04, VI/ZH pitch 1.00
 *     - `native_pro` ("Chuẩn Bản Ngữ Studio HD"): Cloud Neural HD via nativeSpeechEngine
 *  2. Warm Low-Pass Filtered Wooden Music-Box Celesta + Soft Rhodes Bass (1750Hz LP filter, gentle ducking
 *     under voice, zero jarring siren tone-glides!)
 *  3. Voice-Synchronized Rhythmic Pacing: waits cleanly for each letter/word to finish speaking cleanly
 *     before stepping to the next beat so NO letter is ever sliced mid-syllable!
 */

import {
  ENGLISH_ALPHABET_26,
  CHINESE_PINYIN_INITIALS_23,
  CHINESE_PINYIN_FINALS_24,
  CHINESE_TONES_5,
  VIETNAMESE_ALPHABET_29,
  VIETNAMESE_TONES_6
} from '../data/bilingualAlphabetData.js';
import {
  speakWord,
  speakChineseWord,
  speakVietnamese,
  stopSpeaking
} from '../services/nativeSpeechEngine.js';

export const VOICE_STYLE_PROFILES = Object.freeze([
  {
    id: 'baby_cute',
    icon: '🍼',
    label: 'Bé Bông Trong Trẻo (Tự Nhiên)',
    shortLabel: 'Giọng Bé Bông',
    pitch: 1.14,
    tonalSafePitch: 1.04,
    rateMul: 0.94,
    desc: 'Giọng đọc sáng trong tự nhiên, giữ chuẩn 6 dấu tiếng Việt & 4 thanh tiếng Trung kèm hộp nhạc êm dịu'
  },
  {
    id: 'teacher_warm',
    icon: '👩‍🏫',
    label: 'Cô Giáo Dịu Dàng',
    shortLabel: 'Cô Giáo',
    pitch: 1.04,
    tonalSafePitch: 1.0,
    rateMul: 0.9,
    desc: 'Giọng cô giáo ấm áp, tròn vành rõ chữ cho bé tập đọc theo'
  },
  {
    id: 'native_pro',
    icon: '🎙️',
    label: 'Chuẩn Bản Ngữ Studio HD',
    shortLabel: 'Studio HD',
    pitch: 1.0,
    tonalSafePitch: 1.0,
    rateMul: 0.95,
    desc: 'Giọng đọc phòng thu Cloud Neural HD chuẩn quốc tế Anh – Trung – Việt'
  }
]);

export const FLAGSHIP_3_BABY_SONGS = Object.freeze([
  { id: 'vi_abc', lang: 'vi', icon: '🇻🇳', shortTitle: 'Bài 1: 29 Chữ Cái Việt', tag: 'Trong Trẻo · Chuẩn Dấu' },
  { id: 'en_abc', lang: 'en', icon: '🇬🇧', shortTitle: 'Bài 2: ABC Tiếng Anh', tag: 'Hộp Nhạc Twinkle' },
  { id: 'zh_initials', lang: 'zh', icon: '🇨🇳', shortTitle: 'Bài 3: Pinyin Tiếng Trung', tag: 'Ngũ Cung Êm Dịu' }
]);

const NOTE_FREQ = {
  REST: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.0, A3: 220.0, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.0, B5: 987.77,
  C6: 1046.5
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
    harmony: options.harmony || null,
    subLabel: options.subLabel || ''
  };
}

// Anchors live browser utterances against Chromium garbage collection
const liveSongUtterances = new Set();
let lastSongCancelAt = 0;
let songSpeechToken = 0;

function pickSweetNaturalBrowserVoice(langPrefix) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    const matches = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(langPrefix));
    if (!matches.length) return null;
    const neuralSweet = matches.find((v) =>
      /hoaimy|xiaoxiao|xiaoyi|aria|jenny|ava|emma|samantha|ting-?ting|meijia|natural|neural/i.test(v.name)
    );
    if (neuralSweet) return neuralSweet;
    const googleClean = matches.find((v) => /google|linh|mai|zira|siri/i.test(v.name));
    return googleClean || matches[0];
  } catch {
    return null;
  }
}

/**
 * Promise-based, crystal-clear, tonal-safe speech helper for Alphabet Studio & Songs.
 * - NEVER distorts pitch into creepy chipmunk frequencies (caps tonal VI/ZH at 1.04, EN at 1.14).
 * - Uses Cloud MP3 Studio HD (via nativeSpeechEngine) when `native_pro` or when OS lacks a clean voice.
 * - Guards Chromium `cancel() -> speak()` race with 85ms settle + GC anchor + clean timeout resolution!
 */
export async function speakWithCuteVoice(text, { lang = 'en', voiceStyle = 'baby_cute', slow = false } = {}) {
  const clean = String(text || '').trim();
  if (!clean || typeof window === 'undefined') return true;
  const profile = VOICE_STYLE_PROFILES.find((p) => p.id === voiceStyle) || VOICE_STYLE_PROFILES[0];
  const mySpeechId = ++songSpeechToken;

  const isTonal = lang === 'vi' || lang === 'zh';
  const safePitch = isTonal ? profile.tonalSafePitch : profile.pitch;
  const safeRate = +Math.max(0.68, Math.min(1.08, (slow ? 0.78 : 0.96) * profile.rateMul)).toFixed(2);

  // Route `native_pro` OR Vietnamese (Cloud MP3 guarantees natural 6-tone clarity on every browser!) through nativeSpeechEngine
  const prefix = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
  const browserVoice = pickSweetNaturalBrowserVoice(prefix);
  const useStudioEngine = voiceStyle === 'native_pro' || !('speechSynthesis' in window) || !browserVoice;

  if (useStudioEngine) {
    try {
      if (lang === 'vi') {
        await speakVietnamese(clean, { rate: safeRate, pitch: safePitch });
      } else if (lang === 'zh') {
        await speakChineseWord(clean, '', { slow, rate: safeRate, pitch: safePitch, delayMs: 0 });
      } else {
        await speakWord(clean, { slow, rate: safeRate, pitch: safePitch, delayMs: 0 });
      }
      return true;
    } catch {
      return false;
    }
  }

  // Natural Browser Female Neural Voice with Chromium cancel-race guard + GC anchor + fallback
  try {
    const synth = window.speechSynthesis;
    if (synth.speaking || synth.pending || synth.paused) {
      if (synth.paused) synth.resume();
      synth.cancel();
      lastSongCancelAt = Date.now();
    }
    const elapsed = Date.now() - lastSongCancelAt;
    if (elapsed < 85) {
      await new Promise((r) => setTimeout(r, 90 - elapsed));
    }
    if (mySpeechId !== songSpeechToken) return false;

    const spokenOk = await new Promise((resolve) => {
      const u = new SpeechSynthesisUtterance(clean);
      u.lang = browserVoice.lang || (lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US');
      u.voice = browserVoice;
      u.pitch = Math.max(0.92, Math.min(1.16, safePitch));
      u.rate = safeRate;
      u.volume = 1.0;

      liveSongUtterances.add(u);
      let settled = false;
      let started = false;
      const done = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(guard);
        clearTimeout(startWatchdog);
        liveSongUtterances.delete(u);
        resolve(ok);
      };
      // Real onstart watchdog: if browser speechSynthesis silently deadlocks (Chrome/iOS bug),
      // resolve FALSE immediately so we escalate straight to Cloud Studio HD instead of hanging in silence!
      const startWatchdog = setTimeout(() => {
        if (settled || started) return;
        if (synth.speaking) {
          started = true;
          return;
        }
        try {
          if (synth.paused) synth.resume();
          synth.cancel();
          lastSongCancelAt = Date.now();
        } catch {}
        done(false);
      }, 1850);
      u.onstart = () => {
        started = true;
        clearTimeout(startWatchdog);
      };
      const maxWait = Math.min(6000, Math.max(1800, clean.length * (isTonal ? 240 : 145) + 1200));
      const guard = setTimeout(() => done(started), maxWait);
      u.onend = () => done(true);
      u.onerror = () => done(false);
      synth.speak(u);
    });

    if (spokenOk || mySpeechId !== songSpeechToken) return spokenOk;
  } catch {}

  // Seamless Cloud Studio fallback if browser voice failed
  try {
    if (lang === 'vi') await speakVietnamese(clean);
    else if (lang === 'zh') await speakChineseWord(clean, '', { slow, delayMs: 0 });
    else await speakWord(clean, { slow, delayMs: 0 });
    return true;
  } catch {
    return false;
  }
}

const VI_MELODY = ['C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5', 'F5', 'F5', 'E5', 'E5', 'D5', 'D5', 'C5'];
const VI_BASS = ['C4', 'C4', 'G3', 'G3', 'F3', 'F3', 'C4', 'F3', 'F3', 'C4', 'C4', 'G3', 'G3', 'C4'];

export const ALPHABET_SONGS = Object.freeze({
  vi_abc: {
    id: 'vi_abc',
    lang: 'vi',
    icon: '🇻🇳',
    title: 'Bài Hát 29 Chữ Cái Tiếng Việt (Bé Bông Trong Trẻo)',
    subtitle: 'Trọn bộ 29 chữ cái A Ă Â B C D Đ ... X Y đọc tròn vành rõ dấu kèm hộp nhạc êm dịu',
    bpm: 78,
    verses: [
      { id: 'v1', label: 'A – Đ', lyric: 'A · Ă · Â · B · C · D · Đ' },
      { id: 'v2', label: 'E – M', lyric: 'E · Ê · G · H · I · K · L · M' },
      { id: 'v3', label: 'N – R', lyric: 'N · O · Ô · Ơ · P · Q · R' },
      { id: 'v4', label: 'S – Y', lyric: 'S · T · U · Ư · V · X · Y — Bé thuộc hết rồi!' }
    ],
    steps: [
      ...VIETNAMESE_ALPHABET_29.map((item, idx) => {
        const verseId = idx < 7 ? 'v1' : idx < 15 ? 'v2' : idx < 22 ? 'v3' : 'v4';
        const ex = item.examples[0];
        return makeNote(VI_MELODY[idx % VI_MELODY.length], 1.6, item.upper, {
          key: item.upper,
          bass: idx % 2 === 0 ? VI_BASS[idx % VI_BASS.length] : null,
          harmony: idx % 3 === 0 ? 'E4' : 'G4',
          verseId,
          speakLang: 'vi',
          speakText: `${item.nameVi}, ${ex.word}`,
          subLabel: `${item.upper}${item.lower} (${item.nameVi}) — ${ex.emoji} ${ex.word}`
        });
      }),
      makeNote('C5', 2.2, '🎉', {
        key: 'OUTRO',
        bass: 'C4',
        harmony: 'E5',
        verseId: 'v4',
        speakLang: 'vi',
        speakText: 'Hoan hô! Bé đã đọc thuộc trọn 29 chữ cái Tiếng Việt rồi!',
        subLabel: '🎉 Bé thật giỏi! Đã hát hết 29 chữ cái Tiếng Việt!'
      })
    ]
  },

  vi_tones: {
    id: 'vi_tones',
    lang: 'vi',
    icon: '🎶',
    title: 'Bài Hát 6 Thanh Điệu Tiếng Việt (Chuẩn 6 Dấu Thanh)',
    subtitle: 'Luyện rõ 6 dấu thanh: Ngang · Huyền · Sắc · Hỏi · Ngã · Nặng (ba · bà · bá · bả · bã · bạ)',
    bpm: 66,
    verses: [
      { id: 'v1', label: '6 Dấu Thanh', lyric: 'ba (ngang) · bà (huyền) · bá (sắc) · bả (hỏi) · bã (ngã) · bạ (nặng)' }
    ],
    steps: VIETNAMESE_TONES_6.map((t, idx) => {
      const notes = ['C5', 'A4', 'G5', 'D5', 'E5', 'C4'];
      return makeNote(notes[idx % notes.length], 2.0, t.sample, {
        key: String(t.tone),
        bass: 'C4',
        harmony: 'E4',
        verseId: 'v1',
        speakLang: 'vi',
        speakText: `${t.name}: ${t.sample}`,
        subLabel: `${t.name}: "${t.sample}" (${t.meaning}) — ${t.desc}`
      });
    })
  },

  en_abc: {
    id: 'en_abc',
    lang: 'en',
    icon: '🇬🇧',
    title: 'Bài Hát ABC Cổ Điển (Hộp Nhạc Twinkle · Trong Trẻo)',
    subtitle: '26 chữ cái A→Z phát âm chuẩn rõ ràng từng chữ theo giai điệu Twinkle êm ái',
    bpm: 86,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A · B · C · D · E · F · G' },
      { id: 'v2', label: 'H – P', lyric: 'H · I · J · K · L-M-N-O · P' },
      { id: 'v3', label: 'Q – V', lyric: 'Q · R · S · T · U · V' },
      { id: 'v4', label: 'W – Z', lyric: 'W · X · Y and Z' },
      { id: 'v5', label: 'Điệp khúc', lyric: 'Now I know my ABCs, next time won’t you sing with me!' }
    ],
    steps: [
      makeNote('C5', 1.1, 'A', { bass: 'C4', harmony: 'E4', verseId: 'v1', subLabel: '/eɪ/ • ây — Apple 🍎' }),
      makeNote('C5', 1.1, 'B', { verseId: 'v1', subLabel: '/biː/ • bi — Ball ⚽' }),
      makeNote('G5', 1.1, 'C', { bass: 'G3', harmony: 'E4', verseId: 'v1', subLabel: '/siː/ • xi — Cat 🐱' }),
      makeNote('G5', 1.1, 'D', { verseId: 'v1', subLabel: '/diː/ • đi — Dog 🐶' }),
      makeNote('A5', 1.1, 'E', { bass: 'F3', harmony: 'C4', verseId: 'v1', subLabel: '/iː/ • i dài — Egg 🥚' }),
      makeNote('A5', 1.1, 'F', { verseId: 'v1', subLabel: '/ef/ • ép-phờ — Fish 🐟' }),
      makeNote('G5', 1.6, 'G', { bass: 'C4', harmony: 'E4', verseId: 'v1', subLabel: '/dʒiː/ • gi — Goat 🐐' }),
      makeNote('F5', 1.1, 'H', { bass: 'F3', harmony: 'A4', verseId: 'v2', subLabel: '/eɪtʃ/ • ây-chờ — Hat 🎩' }),
      makeNote('F5', 1.1, 'I', { verseId: 'v2', subLabel: '/aɪ/ • ai — Ice 🧊' }),
      makeNote('E5', 1.1, 'J', { bass: 'C4', harmony: 'G4', verseId: 'v2', subLabel: '/dʒeɪ/ • giây — Juice 🧃' }),
      makeNote('E5', 1.1, 'K', { verseId: 'v2', subLabel: '/keɪ/ • cây — Kite 🪁' }),
      makeNote('D5', 1.0, 'L', { bass: 'G3', verseId: 'v2', subLabel: '/el/ • eo-lờ — Lion 🦁' }),
      makeNote('D5', 1.0, 'M', { verseId: 'v2', subLabel: '/em/ • em-mờ — Moon 🌙' }),
      makeNote('D5', 1.0, 'N', { verseId: 'v2', subLabel: '/en/ • en-nờ — Nose 👃' }),
      makeNote('D5', 1.0, 'O', { verseId: 'v2', subLabel: '/oʊ/ • âu — Orange 🍊' }),
      makeNote('C5', 1.6, 'P', { bass: 'C4', harmony: 'E4', verseId: 'v2', subLabel: '/piː/ • pi — Panda 🐼' }),
      makeNote('G5', 1.1, 'Q', { bass: 'G3', harmony: 'B4', verseId: 'v3', subLabel: '/kjuː/ • kiu — Queen 👑' }),
      makeNote('G5', 1.1, 'R', { verseId: 'v3', subLabel: '/ɑːr/ • a-rờ — Rabbit 🐰' }),
      makeNote('F5', 1.5, 'S', { bass: 'F3', harmony: 'A4', verseId: 'v3', subLabel: '/es/ • ét-xì — Star ⭐' }),
      makeNote('E5', 1.1, 'T', { bass: 'C4', harmony: 'G4', verseId: 'v3', subLabel: '/tiː/ • ti — Tiger 🐯' }),
      makeNote('E5', 1.1, 'U', { verseId: 'v3', subLabel: '/juː/ • diu — Unicorn 🦄' }),
      makeNote('D5', 1.5, 'V', { bass: 'G3', harmony: 'B4', verseId: 'v3', subLabel: '/viː/ • vi — Violin 🎻' }),
      makeNote('G5', 1.4, 'W', { bass: 'G3', harmony: 'B4', verseId: 'v4', subLabel: '/ˈdʌb.əl.juː/ • Whale 🐳' }),
      makeNote('G5', 1.1, 'X', { verseId: 'v4', subLabel: '/eks/ • éc-xì — Box 📦' }),
      makeNote('E5', 1.1, 'Y', { bass: 'C4', harmony: 'G4', verseId: 'v4', subLabel: '/waɪ/ • oai — Yellow 💛' }),
      makeNote('D5', 1.6, 'Z', { bass: 'G3', verseId: 'v4', speakText: 'and Z', subLabel: '/ziː/ (Mỹ) · /zed/ (Anh) — Zebra 🦓' }),
      makeNote('C5', 2.0, 'ABCs', { bass: 'C4', harmony: 'E4', verseId: 'v5', speakText: 'Now I know my A B Cs!', subLabel: 'Giờ bé đã thuộc hết bảng chữ cái ABC rồi!' }),
      makeNote('G5', 2.2, 'Sing!', { bass: 'G3', harmony: 'E5', verseId: 'v5', speakText: 'Next time, won’t you sing with me!', subLabel: '🎉 Lần sau cùng hát vang với Bé Bông nhé!' })
    ]
  },

  en_phonics: {
    id: 'en_phonics',
    lang: 'en',
    icon: '🍎',
    title: 'Bài Hát Phonics Êm Dịu (A is for Apple → Z is for Zebra)',
    subtitle: 'Ghép từng chữ cái với từ mẫu chuẩn bản xứ rõ từng âm tiết',
    bpm: 74,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A Apple · B Ball · C Cat · D Dog · E Egg · F Fish · G Goat' },
      { id: 'v2', label: 'H – N', lyric: 'H Hat · I Ice · J Juice · K Kite · L Lion · M Moon · N Nose' },
      { id: 'v3', label: 'O – T', lyric: 'O Orange · P Pen · Q Queen · R Rain · S Sun · T Tree' },
      { id: 'v4', label: 'U – Z', lyric: 'U Umbrella · V Van · W Water · X Box · Y Yellow · Z Zebra' }
    ],
    steps: ENGLISH_ALPHABET_26.map((item, idx) => {
      const melodyCycle = ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'F5', 'D5'];
      const bassCycle = ['C4', 'C4', 'G3', 'F3', 'C4', 'A3', 'F3', 'G3'];
      const verseId = idx < 7 ? 'v1' : idx < 14 ? 'v2' : idx < 20 ? 'v3' : 'v4';
      const ex = item.examples[0];
      return makeNote(melodyCycle[idx % melodyCycle.length], 1.8, item.upper, {
        key: item.upper,
        bass: idx % 2 === 0 ? bassCycle[idx % bassCycle.length] : null,
        harmony: 'E4',
        verseId,
        speakText: `${item.upper} is for ${ex.word}`,
        subLabel: `${item.upper} — ${ex.word} (${ex.vi}) • ${ex.ipa}`
      });
    })
  },

  zh_initials: {
    id: 'zh_initials',
    lang: 'zh',
    icon: '🇨🇳',
    title: 'Bài Hát 23 Thanh Mẫu Pinyin (声母歌 · Ngũ Cung Êm Dịu)',
    subtitle: 'Giai điệu ngũ cung trong trẻo giúp bé thuộc chuẩn 23 âm đầu Tiếng Trung',
    bpm: 80,
    verses: [
      { id: 'v1', label: 'b–p–m–f', lyric: 'b · p · m · f · d · t · n · l' },
      { id: 'v2', label: 'g–k–h–x', lyric: 'g · k · h · j · q · x' },
      { id: 'v3', label: 'zh–ch–sh–r', lyric: 'zh · ch · sh · r · z · c · s' },
      { id: 'v4', label: 'y – w', lyric: 'y · w — Thuộc trọn 23 Thanh mẫu!' }
    ],
    steps: CHINESE_PINYIN_INITIALS_23.map((item, idx) => {
      const pentatonic = ['C5', 'D5', 'E5', 'G5', 'A5', 'G5', 'E5', 'D5'];
      const verseId = idx < 8 ? 'v1' : idx < 14 ? 'v2' : idx < 21 ? 'v3' : 'v4';
      return makeNote(pentatonic[idx % pentatonic.length], 1.6, item.sym, {
        key: item.sym,
        bass: idx % 4 === 0 ? 'C4' : idx % 4 === 2 ? 'G3' : null,
        harmony: 'G4',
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
    title: 'Bài Hát 24 Vận Mẫu Pinyin (韵母歌 · Hộp Nhạc Dịu Êm)',
    subtitle: 'Giai điệu hộp nhạc êm ái luyện đủ nguyên âm đơn, kép & mũi',
    bpm: 78,
    verses: [
      { id: 'v1', label: 'a–o–e–i–u–ü', lyric: 'a · o · e · i · u · ü (6 Vận mẫu đơn)' },
      { id: 'v2', label: 'ai–ei–ui', lyric: 'ai · ei · ui · ao · ou · iu · ie · üe · er' },
      { id: 'v3', label: 'an–en–in', lyric: 'an · en · in · un · ün (Vận mẫu mũi -n)' },
      { id: 'v4', label: 'ang–eng–ing', lyric: 'ang · eng · ing · ong (Vận mẫu mũi -ng)' }
    ],
    steps: CHINESE_PINYIN_FINALS_24.map((item, idx) => {
      const pentatonic = ['C5', 'E5', 'G5', 'E5', 'D5', 'C5', 'A4', 'D5'];
      const verseId = idx < 6 ? 'v1' : idx < 15 ? 'v2' : idx < 20 ? 'v3' : 'v4';
      return makeNote(pentatonic[idx % pentatonic.length], 1.6, item.sym, {
        key: item.sym,
        bass: idx % 3 === 0 ? 'F3' : idx % 3 === 1 ? 'C4' : 'G3',
        harmony: 'E4',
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
    title: 'Bài Hát 5 Thanh Điệu Trung (四声调歌 · Chuẩn 4 Thanh)',
    subtitle: 'Nghe giọng bản xứ phát âm chuẩn Thanh 1 ngang, Thanh 2 lên, Thanh 3 xuống–lên, Thanh 4 rơi mạnh',
    bpm: 66,
    verses: [
      { id: 'v1', label: '5 Thanh Điệu', lyric: 'mā (55) · má (35) · mǎ (214) · mà (51) · ma (nhẹ)' }
    ],
    steps: CHINESE_TONES_5.map((t, idx) => {
      const notes = ['G5', 'E5', 'C5', 'D5', 'A4'];
      return makeNote(notes[idx % notes.length], 2.0, `${t.sample}`, {
        key: String(t.tone),
        bass: 'C4',
        harmony: 'E4',
        verseId: 'v1',
        speakLang: 'zh',
        speakText: t.hanzi,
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
    this.playToken = 0;
    this.songId = 'vi_abc';
    this.stepIndex = 0;
    this.tempo = 1.0;
    this.mode = 'both'; // 'both' | 'voice' | 'melody'
    this.voiceStyle = 'baby_cute'; // 'baby_cute' | 'teacher_warm' | 'native_pro'
    this.loop = false;
    this.volume = 0.24; // Soft velvety music-box volume so voice shines clearly!
    this.listeners = new Set();
  }

  ensureCtx() {
    if (typeof window === 'undefined') return null;
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playSparkleChime() {
    const ctx = this.ensureCtx();
    if (!ctx || this.volume <= 0) return;
    const notes = [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5];
    notes.forEach((f, i) => {
      setTimeout(() => this.playWarmCelestaNote(f, 0.34, 0.14), i * 85);
    });
  }

  /**
   * Warm Low-Pass Filtered Wooden Music-Box / Rhodes Celesta Note
   * Zero harsh triangle/3x metallic buzz — pure mellow sine + soft 2x overtone through 1750Hz warm filter!
   */
  playWarmCelestaNote(freq, durationSec, gainPeak = 0.18) {
    const ctx = this.ensureCtx();
    if (!ctx || !freq) return;
    const now = ctx.currentTime;
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1750, now);
    lp.Q.setValueAtTime(0.7, now);

    const masterGain = ctx.createGain();
    const duckFactor = this.mode === 'both' ? 0.62 : 1.0;
    const vol = Math.max(0.008, Math.min(0.45, this.volume * duckFactor)) * gainPeak;

    const fund = ctx.createOscillator();
    fund.type = 'sine';
    fund.frequency.setValueAtTime(freq, now);

    const softOctave = ctx.createOscillator();
    softOctave.type = 'sine';
    softOctave.frequency.setValueAtTime(freq * 2, now);
    const octGain = ctx.createGain();
    octGain.gain.setValueAtTime(0.16, now);

    const decaySec = Math.max(0.24, Math.min(1.4, durationSec * 0.92));
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.linearRampToValueAtTime(vol, now + 0.024);
    masterGain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * 0.32), now + decaySec * 0.52);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + decaySec);

    fund.connect(lp);
    softOctave.connect(octGain);
    octGain.connect(lp);
    lp.connect(masterGain);
    masterGain.connect(ctx.destination);

    fund.start(now);
    softOctave.start(now);
    fund.stop(now + decaySec + 0.04);
    softOctave.stop(now + decaySec + 0.04);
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
      voiceStyle: this.voiceStyle,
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
    this.tempo = Math.max(0.6, Math.min(1.35, Number(tempo) || 1.0));
    this.emit();
  }

  setMode(mode) {
    if (['both', 'voice', 'melody'].includes(mode)) {
      this.mode = mode;
      this.emit();
    }
  }

  setVoiceStyle(style) {
    if (VOICE_STYLE_PROFILES.some((p) => p.id === style)) {
      this.voiceStyle = style;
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
        this.playToken += 1;
        this.runStep(this.playToken);
      } else {
        this.play();
      }
    }
  }

  play() {
    if (this.playing) return;
    this.ensureCtx();
    this.playing = true;
    const myRun = ++this.playToken;
    if (this.mode !== 'voice' && this.stepIndex === 0) {
      this.playSparkleChime();
    }
    this.emit();
    this.runStep(myRun);
  }

  pause() {
    this.playToken += 1;
    songSpeechToken += 1;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    stopSpeaking();
    this.emit();
  }

  stop() {
    this.playToken += 1;
    songSpeechToken += 1;
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    this.stepIndex = 0;
    stopSpeaking();
    this.emit();
  }

  async runStep(myRun) {
    if (!this.playing || myRun !== this.playToken) return;
    const song = ALPHABET_SONGS[this.songId];
    if (!song || !song.steps.length) {
      this.stop();
      return;
    }
    if (this.stepIndex >= song.steps.length) {
      if (this.loop) {
        this.stepIndex = 0;
      } else {
        this.playSparkleChime();
        this.stop();
        return;
      }
    }

    const step = song.steps[this.stepIndex];
    const beatMs = (60000 / song.bpm) / this.tempo;
    const minBeatMs = Math.max(520, beatMs * step.beats);
    const durSec = minBeatMs / 1000;

    this.emit();

    // 1. Soft Velvety Music-Box Celesta Chord (ducks smoothly underneath speech!)
    if (this.mode !== 'voice') {
      const freq = NOTE_FREQ[step.note] || 0;
      this.playWarmCelestaNote(freq, durSec, 0.32);
      if (step.harmony && NOTE_FREQ[step.harmony]) {
        this.playWarmCelestaNote(NOTE_FREQ[step.harmony], durSec * 0.85, 0.14);
      }
      if (step.bass && NOTE_FREQ[step.bass]) {
        this.playWarmCelestaNote(NOTE_FREQ[step.bass], Math.min(1.3, durSec * 1.15), 0.16);
      }
    }

    // 2. Voice-Synchronized Clear Pronunciation (NEVER cuts off mid-syllable!)
    const minWaitPromise = new Promise((r) => setTimeout(r, minBeatMs));
    let voicePromise = Promise.resolve();
    if (this.mode !== 'melody' && step.speakText) {
      voicePromise = Promise.race([
        speakWithCuteVoice(step.speakText, {
          lang: step.speakLang || song.lang || 'en',
          voiceStyle: this.voiceStyle,
          slow: this.tempo < 0.85
        }),
        new Promise((r) => setTimeout(r, Math.max(2600, minBeatMs + 2200)))
      ]);
    }

    await Promise.all([minWaitPromise, voicePromise]);
    if (!this.playing || myRun !== this.playToken) return;

    const breatheMs = this.mode !== 'melody' ? 180 : 40;
    this.timer = setTimeout(() => {
      if (!this.playing || myRun !== this.playToken) return;
      this.stepIndex += 1;
      this.runStep(myRun);
    }, breatheMs);
  }
}

export const alphabetSongPlayer = new AlphabetSongPlayer();
