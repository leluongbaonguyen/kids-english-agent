/**
 * cuteBellAudio.js — Super Cute Kawaii Bell & Chime Synthesizer (Web Audio API)
 *
 * 100% offline, zero external MP3 failures, iOS Safari auto-unlock friendly.
 * 6 adorable hand-crafted melodic bell tones for Work, Study, Meals, Water & Health.
 */

import {
  speakVietnamese,
  getVoiceSettings,
  VIETNAMESE_VOICE_PERSONAS
} from '../services/nativeSpeechEngine.js';

export const CUTE_BELL_TONES = [
  {
    id: 'music_box',
    name: 'Hộp Nhạc Công Chúa',
    emoji: '🎵',
    desc: 'Tiếng hộp nhạc pha lê dịu ngọt, lung linh',
    badge: 'from-pink-500 to-fuchsia-500'
  },
  {
    id: 'kitty_bell',
    name: 'Chuông Mèo Con Leng Keng',
    emoji: '🐱',
    desc: 'Chuông cổ mèo con leng keng nhí nhảnh siêu dễ thương',
    badge: 'from-amber-400 to-orange-500'
  },
  {
    id: 'fairy_sparkle',
    name: 'Đũa Phép Tiên Nữ',
    emoji: '✨',
    desc: 'Chuỗi nốt phép thuật lấp lánh nhẹ nhàng',
    badge: 'from-violet-500 to-cyan-400'
  },
  {
    id: 'morning_bird',
    name: 'Chim Hót Ban Mai',
    emoji: '🐦',
    desc: 'Tiếng chim hót trong trẻo đánh thức ngày mới & bữa ăn',
    badge: 'from-emerald-400 to-teal-500'
  },
  {
    id: 'anime_chime',
    name: 'Chuông Lớp Học Cute',
    emoji: '🔔',
    desc: 'Giai điệu chuông trường học Nhật Bản chuẩn giờ học & làm việc',
    badge: 'from-sky-400 to-indigo-500'
  },
  {
    id: 'candy_bubble',
    name: 'Bong Bóng Kẹo Ngọt',
    emoji: '🫧',
    desc: 'Âm thanh bong bóng kẹo nảy vui tai nhắc uống nước & nghỉ ngơi',
    badge: 'from-cyan-400 to-pink-400'
  }
];

let bellCtx = null;
let unlocked = false;

function getBellContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!bellCtx || bellCtx.state === 'closed') {
    bellCtx = new Ctx();
  }
  if (bellCtx.state === 'suspended') {
    bellCtx.resume().catch(() => {});
  }
  return bellCtx;
}

export function unlockCuteBellAudio() {
  if (unlocked || typeof window === 'undefined') return;
  const unlock = () => {
    const ctx = getBellContext();
    if (!ctx) return;
    try {
      const buf = ctx.createBuffer(1, 1, 22050);
      const src = ctx.createBufferSource();
      src.buffer = buf;
      src.connect(ctx.destination);
      src.start(0);
      unlocked = true;
    } catch {}
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('touchstart', unlock);
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
}

function playBellNote(ctx, freq, startOffset, duration, volume = 0.25, type = 'sine', shimmerHarmonic = true) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.014);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);

  // Add sparkling bell overtone (2x / 3x harmonic) for crisp kawaii chime resonance
  if (shimmerHarmonic) {
    const over = ctx.createOscillator();
    const overGain = ctx.createGain();
    over.type = 'triangle';
    over.frequency.setValueAtTime(freq * 2.0, now);
    overGain.gain.setValueAtTime(0.0001, now);
    overGain.gain.linearRampToValueAtTime(volume * 0.28, now + 0.01);
    overGain.gain.exponentialRampToValueAtTime(0.0005, now + duration * 0.55);
    over.connect(overGain);
    overGain.connect(ctx.destination);
    over.start(now);
    over.stop(now + duration * 0.6);
  }
}

function playBubbleGlide(ctx, startFreq, endFreq, startOffset, duration, volume = 0.24) {
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(startFreq, now);
  osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0008, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playCuteBellTone(toneId = 'music_box', volume = 0.85, repeats = 1) {
  const ctx = getBellContext();
  if (!ctx) return false;
  const vol = Math.max(0.08, Math.min(1, Number(volume) || 0.85)) * 0.28;
  const loopCount = Math.max(1, Math.min(3, Number(repeats) || 1));

  for (let r = 0; r < loopCount; r++) {
    const base = r * 1.45;
    switch (toneId) {
      case 'kitty_bell': {
        // Double tiny sparkling brass cat-collar bell + cute high chirp
        const notes = [
          [1567.98, 0.0, 0.35],
          [2093.0, 0.11, 0.45],
          [1567.98, 0.36, 0.35],
          [2349.32, 0.47, 0.55]
        ];
        for (const [f, t, d] of notes) playBellNote(ctx, f, base + t, d, vol, 'sine', true);
        playBubbleGlide(ctx, 1200, 1760, base + 0.78, 0.18, vol * 0.75);
        playBubbleGlide(ctx, 1760, 1480, base + 0.96, 0.2, vol * 0.65);
        break;
      }
      case 'fairy_sparkle': {
        // Ascending dreamy celesta sparkles (C6 - E6 - G6 - B6 - C7 - E7)
        const arp = [1046.5, 1318.51, 1567.98, 1975.53, 2093.0, 2637.02];
        arp.forEach((f, idx) => {
          playBellNote(ctx, f, base + idx * 0.11, 0.65, vol * (0.95 - idx * 0.05), 'sine', true);
        });
        break;
      }
      case 'morning_bird': {
        // Cheerful sunrise birdsong chirps
        playBubbleGlide(ctx, 1650, 2450, base + 0.0, 0.12, vol);
        playBubbleGlide(ctx, 2200, 2900, base + 0.14, 0.14, vol);
        playBubbleGlide(ctx, 1850, 2650, base + 0.42, 0.11, vol);
        playBubbleGlide(ctx, 2400, 3100, base + 0.56, 0.16, vol);
        playBellNote(ctx, 1567.98, base + 0.8, 0.55, vol * 0.85, 'sine', true);
        break;
      }
      case 'anime_chime': {
        // Cute Westminster Japanese school bell: G5 - B5 - A5 - D5 | G5 - A5 - B5 - G5
        const chime = [
          [783.99, 0.0, 0.42],
          [987.77, 0.28, 0.42],
          [880.0, 0.56, 0.42],
          [587.33, 0.84, 0.62]
        ];
        for (const [f, t, d] of chime) playBellNote(ctx, f, base + t, d, vol * 1.05, 'triangle', true);
        break;
      }
      case 'candy_bubble': {
        // Playful bubbly marimba pops
        playBubbleGlide(ctx, 520, 1180, base + 0.0, 0.13, vol);
        playBubbleGlide(ctx, 680, 1480, base + 0.16, 0.13, vol);
        playBubbleGlide(ctx, 880, 1880, base + 0.32, 0.15, vol);
        playBellNote(ctx, 1318.51, base + 0.52, 0.42, vol * 0.9, 'sine', true);
        playBellNote(ctx, 1760.0, base + 0.68, 0.52, vol * 0.9, 'sine', true);
        break;
      }
      case 'music_box':
      default: {
        // Kawaii crystal music box lullaby chime (C6-G5-E6-C6-D6-G6)
        const melody = [
          [1046.5, 0.0, 0.48],
          [783.99, 0.18, 0.44],
          [1318.51, 0.36, 0.52],
          [1046.5, 0.56, 0.48],
          [1174.66, 0.74, 0.48],
          [1567.98, 0.92, 0.72]
        ];
        for (const [f, t, d] of melody) playBellNote(ctx, f, base + t, d, vol, 'sine', true);
        break;
      }
    }
  }
  return true;
}

export function announceReminderVoice(item) {
  if (typeof window === 'undefined' || !item) return;
  try {
    const settings = getVoiceSettings();
    const persona = VIETNAMESE_VOICE_PERSONAS[settings.viPersona] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
    const isMale = persona.gender === 'male';
    const catPrefix = isMale
      ? (
        item.category === 'meal'
          ? 'Đến giờ ăn uống rồi, nhớ chăm sóc sức khỏe nhé!'
          : item.category === 'study'
            ? 'Đến giờ học rồi, mình cùng tập trung một chút nhé!'
            : item.category === 'health'
              ? 'Đến giờ chăm sóc sức khỏe rồi nhé!'
              : 'Nhắc nhẹ bạn đến giờ thực hiện công việc:'
      )
      : (
        item.category === 'meal'
          ? 'Đến giờ ăn uống rồi nè!'
          : item.category === 'study'
            ? 'Đến giờ học tập siêu vui rồi nè!'
            : item.category === 'health'
              ? 'Đến giờ chăm sóc sức khỏe rồi nè!'
              : 'Chuông nhắc việc siêu cute reng rồi nè!'
      );
    const detailSnippet = item.detail ? ` ${String(item.detail).slice(0, 120)}` : '';
    speakVietnamese(`${catPrefix} ${item.title}.${detailSnippet}`, {
      viMode: 'encouraging'
    });
  } catch {}
}
