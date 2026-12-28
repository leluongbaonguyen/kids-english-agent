/**
 * alphabetSongPlayer.js — Studio-Quality Cute Baby-Voice & Nursery Web Audio Song Engine (VI + EN + ZH)
 *
 * Synthesizes multi-layer Nursery Celesta + Kalimba arpeggio + warm bass + soft woodblock beat
 * completely offline via Web Audio API, synced with an adorable Baby-Voice TTS profile
 * ("Bé Bông Siêu Cute" — high sweet pitch 1.50, gentle bright timbre & sparkle chimes!).
 *
 * 7 Complete Super-Detailed Songs:
 *  1. `vi_abc`      — Bài Hát 29 Chữ Cái Tiếng Việt (A Ă Â B C D Đ ... X Y)
 *  2. `vi_tones`    — Bài Hát 6 Thanh Điệu Tiếng Việt (ba · bà · bá · bả · bã · bạ — uốn cao độ thật!)
 *  3. `en_abc`      — Classic English ABC Song (Twinkle Twinkle melody, 5 full verses)
 *  4. `en_phonics`  — English Phonics Chant (A is for Apple → Z is for Zebra)
 *  5. `zh_initials` — Chinese Pinyin Initials Song (声母歌 — 23 initials)
 *  6. `zh_finals`   — Chinese Pinyin Finals Song (韵母歌 — 24 finals)
 *  7. `zh_tones`    — Chinese 5 Tones Contour Song (四声调歌 — uốn cao độ thật!)
 */

import {
  ENGLISH_ALPHABET_26,
  CHINESE_PINYIN_INITIALS_23,
  CHINESE_PINYIN_FINALS_24,
  CHINESE_TONES_5,
  VIETNAMESE_ALPHABET_29,
  VIETNAMESE_TONES_6
} from '../data/bilingualAlphabetData.js';
import { speakWord, speakChineseWord, speakVietnamese, stopSpeaking } from '../services/nativeSpeechEngine.js';

export const VOICE_STYLE_PROFILES = Object.freeze([
  {
    id: 'baby_cute',
    icon: '🍼',
    label: 'Bé Bông Siêu Cute (Studio)',
    shortLabel: 'Giọng Em Bé',
    pitch: 1.60,
    rateMul: 0.94,
    desc: 'Giọng em bé siêu dễ thương trong trẻo, cao ngọt kèm hòa âm hộp nhạc Celesta & Marimba lấp lánh'
  },
  {
    id: 'teacher_warm',
    icon: '👩‍🏫',
    label: 'Cô Giáo Dịu Dàng',
    shortLabel: 'Cô Giáo',
    pitch: 1.20,
    rateMul: 0.92,
    desc: 'Giọng cô giáo ấm áp, tròn vành rõ chữ cho bé tập đọc theo'
  },
  {
    id: 'native_pro',
    icon: '🎙️',
    label: 'Chuẩn Bản Ngữ Studio',
    shortLabel: 'Chuẩn Studio',
    pitch: 1.0,
    rateMul: 0.95,
    desc: 'Giọng chuẩn học thuật tiêu chuẩn quốc tế'
  }
]);

/**
 * 3 Flagship Baby-Cute Alphabet Songs (VI 29 Chữ · EN 26 ABC · ZH Pinyin)
 * Featured directly as 1-tap flagship cards at the top of AlphabetSongStudioBar!
 */
export const FLAGSHIP_3_BABY_SONGS = Object.freeze([
  { id: 'vi_abc', lang: 'vi', icon: '🇻🇳', shortTitle: 'Bài 1: 29 Chữ Cái Việt', tag: 'Giọng Em Bé Cute' },
  { id: 'en_abc', lang: 'en', icon: '🇬🇧', shortTitle: 'Bài 2: ABC Tiếng Anh', tag: 'Twinkle Studio' },
  { id: 'zh_initials', lang: 'zh', icon: '🇨🇳', shortTitle: 'Bài 3: Pinyin Tiếng Trung', tag: 'Ngũ Cung Đáng Yêu' }
]);

const NOTE_FREQ = {
  REST: 0,
  C3: 130.81, D3: 146.83, E3: 164.81, F3: 174.61, G3: 196.00, A3: 220.00, B3: 246.94,
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.00, A4: 440.00, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880.00, B5: 987.77,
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
    toneGlide: options.toneGlide || null,
    subLabel: options.subLabel || ''
  };
}

function pickSweetBrowserVoice(langPrefix) {
  if (typeof window === 'undefined' || !window.speechSynthesis) return null;
  try {
    const voices = window.speechSynthesis.getVoices() || [];
    const matches = voices.filter((v) => String(v.lang || '').toLowerCase().startsWith(langPrefix));
    if (!matches.length) return null;
    // Prefer bright female / sweet voices that pitch-shift into an adorable toddler/child voice cleanly!
    const preferred = matches.find((v) =>
      /hoaimy|linh|mai|samantha|aria|jenny|zira|siri|xiaoxiao|xiaoyi|ting-?ting|meijia|google|natural|neural/i.test(v.name)
    );
    return preferred || matches[0];
  } catch {
    return null;
  }
}

/**
 * Speaks a phrase with the chosen cute voice profile (`baby_cute` / `teacher_warm` / `native_pro`).
 * Falls back cleanly to nativeSpeechEngine if Web SpeechSynthesis is unavailable.
 */
export function speakWithCuteVoice(text, { lang = 'en', voiceStyle = 'baby_cute', slow = false } = {}) {
  const clean = String(text || '').trim();
  if (!clean) return;
  const profile = VOICE_STYLE_PROFILES.find((p) => p.id === voiceStyle) || VOICE_STYLE_PROFILES[0];

  if (typeof window !== 'undefined' && 'speechSynthesis' in window && voiceStyle !== 'native_pro') {
    try {
      const langCode = lang === 'vi' ? 'vi-VN' : lang === 'zh' ? 'zh-CN' : 'en-US';
      const prefix = lang === 'vi' ? 'vi' : lang === 'zh' ? 'zh' : 'en';
      const voice = pickSweetBrowserVoice(prefix);
      if (voice || lang !== 'vi') {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = voice?.lang || langCode;
        if (voice) u.voice = voice;
        u.pitch = profile.pitch;
        u.rate = (slow ? 0.74 : 0.96) * profile.rateMul;
        u.volume = 1.0;
        window.speechSynthesis.speak(u);
        return;
      }
    } catch {}
  }

  if (lang === 'vi') {
    speakVietnamese(clean);
  } else if (lang === 'zh') {
    speakChineseWord(clean, '', { slow, delayMs: 0 });
  } else {
    speakWord(clean, { slow, delayMs: 0 });
  }
}

const VI_MELODY = ['C5', 'C5', 'G5', 'G5', 'A5', 'A5', 'G5', 'F5', 'F5', 'E5', 'E5', 'D5', 'D5', 'C5'];
const VI_BASS = ['C3', 'C3', 'G3', 'G3', 'F3', 'F3', 'C3', 'F3', 'F3', 'C3', 'C3', 'G3', 'G3', 'C3'];

export const ALPHABET_SONGS = Object.freeze({
  vi_abc: {
    id: 'vi_abc',
    lang: 'vi',
    icon: '🇻🇳',
    title: 'Bài Hát 29 Chữ Cái Tiếng Việt (Giọng Bé Bông Cute)',
    subtitle: 'Trọn bộ 29 chữ cái A Ă Â B C D Đ ... X Y kèm từ mẫu siêu dễ thương',
    bpm: 84,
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
        return makeNote(VI_MELODY[idx % VI_MELODY.length], 1.75, item.upper, {
          key: item.upper,
          bass: idx % 2 === 0 ? VI_BASS[idx % VI_BASS.length] : null,
          harmony: idx % 3 === 0 ? 'E4' : 'G4',
          verseId,
          speakLang: 'vi',
          speakText: `${item.nameVi}! ${ex.word}`,
          subLabel: `${item.upper}${item.lower} (${item.nameVi}) — ${ex.emoji} ${ex.word}`
        });
      }),
      makeNote('C5', 2.4, '🎉', {
        key: 'OUTRO',
        bass: 'C3',
        harmony: 'E5',
        verseId: 'v4',
        speakLang: 'vi',
        speakText: 'Hoan hô! Bé đã thuộc trọn 29 chữ cái Tiếng Việt rồi!',
        subLabel: '🎉 Bé thật giỏi! Đã hát hết 29 chữ cái Tiếng Việt!'
      })
    ]
  },

  vi_tones: {
    id: 'vi_tones',
    lang: 'vi',
    icon: '🎶',
    title: 'Bài Hát 6 Thanh Điệu Tiếng Việt (Uốn Cao Độ Thật)',
    subtitle: 'Hát vui 6 dấu thanh: Ngang · Huyền · Sắc · Hỏi · Ngã · Nặng (ba · bà · bá · bả · bã · bạ)',
    bpm: 64,
    verses: [
      { id: 'v1', label: '6 Dấu Thanh', lyric: 'ba (ngang) · bà (huyền) · bá (sắc) · bả (hỏi) · bã (ngã) · bạ (nặng)' }
    ],
    steps: VIETNAMESE_TONES_6.map((t) => {
      const glides = {
        1: [392, 392, 392],
        2: [360, 310, 260],
        3: [350, 440, 540],
        4: [350, 235, 340],
        5: [340, 275, 530],
        6: [320, 230, 185]
      };
      return makeNote('C5', 2.4, t.sample, {
        key: String(t.tone),
        bass: 'C3',
        verseId: 'v1',
        speakLang: 'vi',
        speakText: `${t.name}! ${t.sample}`,
        toneGlide: glides[t.tone] || [392, 392, 392],
        subLabel: `${t.name}: "${t.sample}" (${t.meaning}) — ${t.desc}`
      });
    })
  },

  en_abc: {
    id: 'en_abc',
    lang: 'en',
    icon: '🇬🇧',
    title: 'Bài Hát ABC Cổ Điển (Giai Điệu Twinkle · Giọng Bé Bông)',
    subtitle: '26 chữ cái A→Z chuẩn nhạc điệu hộp nhạc kèm điệp khúc vui nhộn',
    bpm: 98,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A · B · C · D · E · F · G' },
      { id: 'v2', label: 'H – P', lyric: 'H · I · J · K · L-M-N-O · P' },
      { id: 'v3', label: 'Q – V', lyric: 'Q · R · S · T · U · V' },
      { id: 'v4', label: 'W – Z', lyric: 'W · X · Y and Z' },
      { id: 'v5', label: 'Điệp khúc', lyric: 'Now I know my ABCs, next time won’t you sing with me!' }
    ],
    steps: [
      makeNote('C5', 1, 'A', { bass: 'C3', harmony: 'E4', verseId: 'v1', subLabel: '/eɪ/ • ây — Apple 🍎' }),
      makeNote('C5', 1, 'B', { verseId: 'v1', subLabel: '/biː/ • bi — Ball ⚽' }),
      makeNote('G5', 1, 'C', { bass: 'G3', harmony: 'E4', verseId: 'v1', subLabel: '/siː/ • xi — Cat 🐱' }),
      makeNote('G5', 1, 'D', { verseId: 'v1', subLabel: '/diː/ • đi — Dog 🐶' }),
      makeNote('A5', 1, 'E', { bass: 'F3', harmony: 'C4', verseId: 'v1', subLabel: '/iː/ • i dài — Egg 🥚' }),
      makeNote('A5', 1, 'F', { verseId: 'v1', subLabel: '/ef/ • ép-phờ — Fish 🐟' }),
      makeNote('G5', 2, 'G', { bass: 'C3', harmony: 'E4', verseId: 'v1', subLabel: '/dʒiː/ • gi — Goat 🐐' }),
      makeNote('F5', 1, 'H', { bass: 'F3', harmony: 'A4', verseId: 'v2', subLabel: '/eɪtʃ/ • ây-chờ — Hat 🎩' }),
      makeNote('F5', 1, 'I', { verseId: 'v2', subLabel: '/aɪ/ • ai — Ice 🧊' }),
      makeNote('E5', 1, 'J', { bass: 'C3', harmony: 'G4', verseId: 'v2', subLabel: '/dʒeɪ/ • giây — Juice 🧃' }),
      makeNote('E5', 1, 'K', { verseId: 'v2', subLabel: '/keɪ/ • cây — Kite 🪁' }),
      makeNote('D5', 0.7, 'L', { bass: 'G3', verseId: 'v2', subLabel: '/el/ • eo-lờ — Lion 🦁' }),
      makeNote('D5', 0.7, 'M', { verseId: 'v2', subLabel: '/em/ • em-mờ — Moon 🌙' }),
      makeNote('D5', 0.7, 'N', { verseId: 'v2', subLabel: '/en/ • en-nờ — Nose 👃' }),
      makeNote('D5', 0.7, 'O', { verseId: 'v2', subLabel: '/oʊ/ • âu — Orange 🍊' }),
      makeNote('C5', 2, 'P', { bass: 'C3', harmony: 'E4', verseId: 'v2', subLabel: '/piː/ • pi — Panda 🐼' }),
      makeNote('G5', 1, 'Q', { bass: 'G3', harmony: 'B4', verseId: 'v3', subLabel: '/kjuː/ • kiu — Queen 👑' }),
      makeNote('G5', 1, 'R', { verseId: 'v3', subLabel: '/ɑːr/ • a-rờ — Rabbit 🐰' }),
      makeNote('F5', 2, 'S', { bass: 'F3', harmony: 'A4', verseId: 'v3', subLabel: '/es/ • ét-xì — Star ⭐' }),
      makeNote('E5', 1, 'T', { bass: 'C3', harmony: 'G4', verseId: 'v3', subLabel: '/tiː/ • ti — Tiger 🐯' }),
      makeNote('E5', 1, 'U', { verseId: 'v3', subLabel: '/juː/ • diu — Unicorn 🦄' }),
      makeNote('D5', 2, 'V', { bass: 'G3', harmony: 'B4', verseId: 'v3', subLabel: '/viː/ • vi — Violin 🎻' }),
      makeNote('G5', 1.6, 'W', { bass: 'G3', harmony: 'B4', verseId: 'v4', subLabel: '/ˈdʌb.əl.juː/ • Whale 🐳' }),
      makeNote('G5', 1.2, 'X', { verseId: 'v4', subLabel: '/eks/ • éc-xì — Box 📦' }),
      makeNote('E5', 1.1, 'Y', { bass: 'C3', harmony: 'G4', verseId: 'v4', subLabel: '/waɪ/ • oai — Yellow 💛' }),
      makeNote('D5', 2.2, 'Z', { bass: 'G3', verseId: 'v4', speakText: 'and Z!', subLabel: '/ziː/ (Mỹ) · /zed/ (Anh) — Zebra 🦓' }),
      makeNote('C5', 1.2, 'Now', { bass: 'C3', harmony: 'E4', verseId: 'v5', speakText: 'Yay! Now I know my A B Cs!', subLabel: 'Yay! Giờ bé đã thuộc hết bảng chữ cái ABC rồi!' }),
      makeNote('G5', 1.2, 'my ABCs', { bass: 'G3', verseId: 'v5', speakText: '', subLabel: 'Giỏi quá bé ơi!' }),
      makeNote('A5', 1.2, 'Next time', { bass: 'F3', verseId: 'v5', speakText: 'Next time, won’t you sing with me!', subLabel: 'Lần sau cùng hát vang với Bé Bông nhé!' }),
      makeNote('G5', 1.4, 'sing', { bass: 'C3', verseId: 'v5', speakText: '', subLabel: 'Cùng hát vang nào! 🎶' }),
      makeNote('C5', 2.2, 'with me!', { bass: 'C3', harmony: 'E5', verseId: 'v5', speakText: '', subLabel: '🎉 Hoàn thành bài hát ABC!' })
    ]
  },

  en_phonics: {
    id: 'en_phonics',
    lang: 'en',
    icon: '🍎',
    title: 'Bài Hát Phonics Siêu Dễ Thương (A is for Apple → Z is for Zebra)',
    subtitle: 'Bé Bông hát ghép chữ + từ vựng mẫu giúp bé nhớ ngay sau 1 lần nghe',
    bpm: 76,
    verses: [
      { id: 'v1', label: 'A – G', lyric: 'A Apple · B Ball · C Cat · D Dog · E Egg · F Fish · G Goat' },
      { id: 'v2', label: 'H – N', lyric: 'H Hat · I Ice · J Juice · K Kite · L Lion · M Moon · N Nose' },
      { id: 'v3', label: 'O – T', lyric: 'O Orange · P Pen · Q Queen · R Rain · S Sun · T Tree' },
      { id: 'v4', label: 'U – Z', lyric: 'U Umbrella · V Van · W Water · X Box · Y Yellow · Z Zebra' }
    ],
    steps: ENGLISH_ALPHABET_26.map((item, idx) => {
      const melodyCycle = ['C5', 'E5', 'G5', 'A5', 'G5', 'E5', 'F5', 'D5'];
      const bassCycle = ['C3', 'C3', 'G3', 'F3', 'C3', 'A3', 'F3', 'G3'];
      const verseId = idx < 7 ? 'v1' : idx < 14 ? 'v2' : idx < 20 ? 'v3' : 'v4';
      const ex = item.examples[0];
      return makeNote(melodyCycle[idx % melodyCycle.length], 2.1, item.upper, {
        key: item.upper,
        bass: idx % 2 === 0 ? bassCycle[idx % bassCycle.length] : null,
        harmony: 'E4',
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
    title: 'Bài Hát 23 Thanh Mẫu Pinyin (声母歌 · Nhạc Ngũ Cung Cute)',
    subtitle: 'Giai điệu ngũ cung tươi vui giúp bé thuộc lòng 23 âm đầu Tiếng Trung',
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
    title: 'Bài Hát 24 Vận Mẫu Pinyin (韵母歌 · Giọng Bé Bông)',
    subtitle: 'Giai điệu hộp nhạc êm ái luyện đủ 6 nguyên âm đơn, kép & mũi',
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
    title: 'Bài Hát 5 Thanh Điệu Trung (四声调歌 · Uốn Cao Độ Thật)',
    subtitle: 'Nghe đường cao độ Thanh 1 ngang, Thanh 2 lên, Thanh 3 xuống–lên, Thanh 4 rơi mạnh',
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
      return makeNote('C5', 2.4, `${t.sample}`, {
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
    this.songId = 'vi_abc';
    this.stepIndex = 0;
    this.tempo = 1.0;
    this.mode = 'both'; // 'both' | 'voice' | 'melody'
    this.voiceStyle = 'baby_cute'; // 'baby_cute' | 'teacher_warm' | 'native_pro'
    this.loop = false;
    this.volume = 0.36;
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

  playSparkleChime() {
    const ctx = this.ensureCtx();
    if (!ctx || this.volume <= 0) return;
    const notes = [NOTE_FREQ.C5, NOTE_FREQ.E5, NOTE_FREQ.G5, NOTE_FREQ.C6];
    notes.forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.24, 'sine', 0.16), i * 65);
    });
  }

  playTone(freq, durationSec, type = 'triangle', gainPeak = 0.25, toneGlide = null) {
    const ctx = this.ensureCtx();
    if (!ctx || (!freq && !toneGlide)) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const shimmer = ctx.createOscillator();
    const gain = ctx.createGain();
    const bellGain = ctx.createGain();
    const shimmerGain = ctx.createGain();

    osc.type = type;
    bell.type = 'sine';
    shimmer.type = 'sine';
    const vol = Math.max(0.01, Math.min(0.85, this.volume)) * gainPeak;

    if (Array.isArray(toneGlide) && toneGlide.length === 3) {
      osc.frequency.setValueAtTime(toneGlide[0], now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, toneGlide[1]), now + durationSec * 0.45);
      osc.frequency.exponentialRampToValueAtTime(Math.max(80, toneGlide[2]), now + durationSec * 0.9);
      bell.frequency.setValueAtTime(toneGlide[0] * 2, now);
      bell.frequency.exponentialRampToValueAtTime(Math.max(120, toneGlide[2] * 2), now + durationSec * 0.9);
      shimmer.frequency.setValueAtTime(toneGlide[0] * 3, now);
      shimmer.frequency.exponentialRampToValueAtTime(Math.max(160, toneGlide[2] * 3), now + durationSec * 0.7);
    } else {
      osc.frequency.setValueAtTime(freq, now);
      bell.frequency.setValueAtTime(freq * 2, now);
      shimmer.frequency.setValueAtTime(freq * 3, now);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol * 0.45), now + Math.max(0.12, durationSec * 0.45));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.16, durationSec * 0.96));

    bellGain.gain.setValueAtTime(0.0001, now);
    bellGain.gain.linearRampToValueAtTime(vol * 0.34, now + 0.012);
    bellGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.1, durationSec * 0.55));

    shimmerGain.gain.setValueAtTime(0.0001, now);
    shimmerGain.gain.linearRampToValueAtTime(vol * (this.voiceStyle === 'baby_cute' ? 0.14 : 0.06), now + 0.01);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.08, durationSec * 0.36));

    osc.connect(gain);
    bell.connect(bellGain);
    shimmer.connect(shimmerGain);
    bellGain.connect(gain);
    shimmerGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    bell.start(now);
    shimmer.start(now);
    osc.stop(now + durationSec + 0.06);
    bell.stop(now + durationSec + 0.06);
    shimmer.stop(now + durationSec + 0.06);
  }

  playCuteShaker() {
    const ctx = this.ensureCtx();
    if (!ctx || this.volume <= 0) return;
    try {
      const now = ctx.currentTime;
      const sampleRate = ctx.sampleRate || 44100;
      const len = Math.floor(sampleRate * 0.045);
      const buf = ctx.createBuffer(1, len, sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = ctx.createBufferSource();
      src.buffer = buf;
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 5200;
      const g = ctx.createGain();
      g.gain.setValueAtTime(Math.max(0.005, this.volume) * 0.09, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(ctx.destination);
      src.start(now);
    } catch {}
  }

  playCuteWoodblock() {
    const ctx = this.ensureCtx();
    if (!ctx || this.volume <= 0) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.045);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.01, this.volume) * 0.14, now + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.07);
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
    this.tempo = Math.max(0.55, Math.min(1.4, Number(tempo) || 1.0));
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
    if (this.mode !== 'voice' && this.stepIndex === 0) {
      this.playSparkleChime();
    }
    this.emit();
    this.runStep();
  }

  pause() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    stopSpeaking();
    try { window.speechSynthesis?.cancel(); } catch {}
    this.emit();
  }

  stop() {
    if (this.timer) clearTimeout(this.timer);
    this.timer = null;
    this.playing = false;
    this.stepIndex = 0;
    stopSpeaking();
    try { window.speechSynthesis?.cancel(); } catch {}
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
        this.playSparkleChime();
        this.stop();
        return;
      }
    }
    const step = song.steps[this.stepIndex];
    const beatMs = (60000 / song.bpm) / this.tempo;
    const durMs = Math.max(380, beatMs * step.beats);
    const durSec = durMs / 1000;

    // 1. Multi-layer cute Music-Box Celesta + Harmony + Bass + Woodblock Beat
    if (this.mode !== 'voice') {
      const freq = NOTE_FREQ[step.note] || 0;
      this.playTone(freq, durSec, 'triangle', 0.36, step.toneGlide);
      if (step.harmony && NOTE_FREQ[step.harmony]) {
        this.playTone(NOTE_FREQ[step.harmony], durSec * 0.75, 'sine', 0.14);
      }
      if (step.bass && NOTE_FREQ[step.bass]) {
        this.playTone(NOTE_FREQ[step.bass], Math.min(1.5, durSec * 1.35), 'sine', 0.18);
      }
      if (this.stepIndex % 2 === 0 && !step.toneGlide) {
        this.playCuteWoodblock();
      } else if (!step.toneGlide) {
        this.playCuteShaker();
      }
    }

    // 2. Speak synchronized letter / lyric in adorable Baby Voice (or chosen profile)
    if (this.mode !== 'melody' && step.speakText) {
      speakWithCuteVoice(step.speakText, {
        lang: step.speakLang || song.lang || 'en',
        voiceStyle: this.voiceStyle,
        slow: this.tempo < 0.85
      });
    }

    this.emit();

    const extraPause = this.mode !== 'melody' && (song.id === 'en_phonics' || song.id === 'vi_abc') ? 300 : 0;
    this.timer = setTimeout(() => {
      this.stepIndex += 1;
      this.runStep();
    }, durMs + extraPause);
  }
}

export const alphabetSongPlayer = new AlphabetSongPlayer();
