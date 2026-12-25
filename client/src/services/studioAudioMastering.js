/**
 * studioAudioMastering.js — 7-Stage Broadcast Web Audio Studio Mastering DSP Engine (V30.0)
 *
 * Pure zero-dependency Web Audio mastering rack that processes Cloud Neural HD,
 * Cloud Mandarin, Cloud Vietnamese, and Local AI MMS-TTS streams in real time:
 *   1. Subsonic High-Pass Filter (75 Hz) — strips low-end rumble/mud
 *   2. Chest Warmth Low-Shelf EQ (160 Hz, -6..+6 dB)
 *   3. Vocal Clarity Presence Peaking EQ (3,100 Hz, -4..+6 dB)
 *   4. Precision De-Esser Peaking Cut (7,200 Hz, 0..-6 dB)
 *   5. Condenser Air High-Shelf EQ (9,800 Hz, -4..+5 dB)
 *   6. Procedural Velvet Studio Room Ambience (ConvolverNode, 0..35% wet, zero external files)
 *   7. Broadcast Dynamics Compressor + Protective -1 dBFS Brickwall Limiter + Master Gain + Live 24-Band FFT Analyser
 */

export const STUDIO_MASTERING_PRESETS = {
  podcast_warm: {
    id: 'podcast_warm',
    icon: '🎙️',
    title: 'Podcast Studio',
    shortTitle: 'Podcast Ấm',
    badge: 'Khuyên dùng',
    desc: 'Giọng dày ấm kiểu phòng thu podcast cao cấp, êm tai, khử chói nhẹ & độ lớn đều đặn.',
    micModel: 'Shure SM7B • Broadcast Warm',
    params: {
      studioBassDb: 2.5,
      studioPresenceDb: 2.4,
      studioAirDb: 1.4,
      studioDeEsser: 0.45,
      studioCompression: 0.65,
      studioRoomAmbience: 0.08,
      studioClarityBoost: true
    }
  },
  bbc_broadcast: {
    id: 'bbc_broadcast',
    icon: '📻',
    title: 'BBC / VTV Phát Thanh',
    shortTitle: 'Phát Thanh HD',
    badge: 'Sắc nét',
    desc: 'Chất giọng phát thanh viên truyền hình đĩnh đạc, nổi bật từng phụ âm cuối & câu chữ.',
    micModel: 'Neumann U87 • Broadcast Console',
    params: {
      studioBassDb: 1.0,
      studioPresenceDb: 3.4,
      studioAirDb: 2.4,
      studioDeEsser: 0.55,
      studioCompression: 0.8,
      studioRoomAmbience: 0.04,
      studioClarityBoost: true
    }
  },
  ielts_exam: {
    id: 'ielts_exam',
    icon: '🎓',
    title: 'Phòng Thi IELTS / HSK',
    shortTitle: 'IELTS / HSK',
    badge: 'Khô 100%',
    desc: 'Âm thanh phòng cách âm tiêu chuẩn chấm thi — 0% vang, rõ từng thanh điệu & nối âm.',
    micModel: 'Sennheiser MKH 416 • Dry Booth',
    params: {
      studioBassDb: 0.0,
      studioPresenceDb: 2.2,
      studioAirDb: 1.0,
      studioDeEsser: 0.4,
      studioCompression: 0.5,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  },
  audiobook_velvet: {
    id: 'audiobook_velvet',
    icon: '📖',
    title: 'Sách Nói Nhung Mềm',
    shortTitle: 'Sách Nói',
    badge: 'Thư giãn',
    desc: 'Trầm ấm, dịu dải cao, không gian phòng gỗ nhẹ — nghe lâu cả giờ không mỏi tai.',
    micModel: 'Tube Condenser • Velvet Room',
    params: {
      studioBassDb: 3.8,
      studioPresenceDb: 1.0,
      studioAirDb: -1.0,
      studioDeEsser: 0.65,
      studioCompression: 0.55,
      studioRoomAmbience: 0.14,
      studioClarityBoost: true
    }
  },
  kids_crystal: {
    id: 'kids_crystal',
    icon: '✨',
    title: 'Phonics Trong Trẻo',
    shortTitle: 'Phonics Rõ',
    badge: 'Luyện âm',
    desc: 'Tăng cường dải 3–4 kHz giúp bóc tách siêu rõ âm /s/, /t/, /θ/, /ʃ/ và 6 thanh tiếng Việt.',
    micModel: 'AKG C414 • Crystal Articulation',
    params: {
      studioBassDb: -1.0,
      studioPresenceDb: 4.2,
      studioAirDb: 2.6,
      studioDeEsser: 0.48,
      studioCompression: 0.6,
      studioRoomAmbience: 0.03,
      studioClarityBoost: true
    }
  },
  pure_raw: {
    id: 'pure_raw',
    icon: '🎚️',
    title: 'Thuần Nguyên Bản',
    shortTitle: 'Gốc Reference',
    badge: 'Bypass EQ',
    desc: 'Âm thanh nguyên bản 0 dB từ AI gốc, chỉ giữ Limiter bảo vệ chống rè vỡ tiếng.',
    micModel: 'Direct Reference • Flat 0 dB',
    params: {
      studioBassDb: 0.0,
      studioPresenceDb: 0.0,
      studioAirDb: 0.0,
      studioDeEsser: 0.0,
      studioCompression: 0.0,
      studioRoomAmbience: 0.0,
      studioClarityBoost: false
    }
  }
};

export const DEFAULT_STUDIO_MASTERING = {
  studioPreset: 'podcast_warm',
  studioBypass: false,
  ...STUDIO_MASTERING_PRESETS.podcast_warm.params
};

export function clampMasteringConfig(raw = {}) {
  const presetKey = STUDIO_MASTERING_PRESETS[raw?.studioPreset] ? raw.studioPreset : 'podcast_warm';
  const base = STUDIO_MASTERING_PRESETS[presetKey].params;
  const num = (v, fb, min, max) => {
    const n = Number(v);
    if (!Number.isFinite(n)) return fb;
    return +Math.max(min, Math.min(max, n)).toFixed(2);
  };
  return {
    studioPreset: presetKey,
    studioBypass: Boolean(raw?.studioBypass),
    studioBassDb: num(raw?.studioBassDb, base.studioBassDb, -6, 6),
    studioPresenceDb: num(raw?.studioPresenceDb, base.studioPresenceDb, -4, 6),
    studioAirDb: num(raw?.studioAirDb, base.studioAirDb, -4, 5),
    studioDeEsser: num(raw?.studioDeEsser, base.studioDeEsser, 0, 1),
    studioCompression: num(raw?.studioCompression, base.studioCompression, 0, 1),
    studioRoomAmbience: num(raw?.studioRoomAmbience, base.studioRoomAmbience, 0, 0.35),
    studioClarityBoost: raw?.studioClarityBoost !== undefined ? Boolean(raw.studioClarityBoost) : base.studioClarityBoost
  };
}

/**
 * Computes subtle persona-aware EQ micro-compensation so deep baritones sound
 * richer and bright voices stay airy without harshness.
 */
export function computePersonaEqOffset(persona = null) {
  if (!persona) return { bass: 0, presence: 0, air: 0, deEss: 0 };
  const brightness = Number(persona?.meters?.brightness ?? 55);
  const isMale = persona?.gender === 'male';
  if (isMale && brightness <= 35) {
    return { bass: 1.2, presence: 0.8, air: 0.4, deEss: 0.05 };
  }
  if (!isMale && brightness >= 75) {
    return { bass: 0.5, presence: 0.4, air: 0.3, deEss: 0.15 };
  }
  return { bass: 0.4, presence: 0.5, air: 0.3, deEss: 0.08 };
}

/**
 * Generates a realistic, ultra-clean damped vocal-booth impulse response buffer
 * procedurally (zero network fetch, deterministic exponential velvet decay).
 */
function buildStudioBoothImpulse(ctx, durationSec = 0.24) {
  const sr = ctx.sampleRate || 44100;
  const length = Math.max(1024, Math.floor(sr * durationSec));
  const impulse = ctx.createBuffer(2, length, sr);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let seed = 1337 + ch * 7919;
    let lp = 0;
    for (let i = 0; i < length; i += 1) {
      // Deterministic fast LCG noise + 1-pole low-pass for warm wooden-panel booth reflections
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      lp = lp * 0.68 + white * 0.32;
      const t = i / length;
      // Soft 6ms pre-delay + smooth exponential decay
      const env = i < Math.floor(sr * 0.006) ? (i / Math.max(1, sr * 0.006)) * 0.25 : Math.pow(1 - t, 3.2);
      data[i] = lp * env * 0.45;
    }
  }
  return impulse;
}

let activeRack = null;
let lastMeterSnapshot = {
  active: false,
  peakDb: -60,
  rmsDb: -60,
  bands: new Array(24).fill(0)
};

function ensureStudioRack(ctx) {
  if (!ctx) return null;
  if (activeRack && activeRack.ctx === ctx && ctx.state !== 'closed') {
    return activeRack;
  }

  try {
    const input = ctx.createGain();
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 75;
    hpf.Q.value = 0.7;

    const bassEq = ctx.createBiquadFilter();
    bassEq.type = 'lowshelf';
    bassEq.frequency.value = 160;
    bassEq.gain.value = 0;

    const presenceEq = ctx.createBiquadFilter();
    presenceEq.type = 'peaking';
    presenceEq.frequency.value = 3100;
    presenceEq.Q.value = 1.1;
    presenceEq.gain.value = 0;

    const deEsser = ctx.createBiquadFilter();
    deEsser.type = 'peaking';
    deEsser.frequency.value = 7200;
    deEsser.Q.value = 2.4;
    deEsser.gain.value = 0;

    const airEq = ctx.createBiquadFilter();
    airEq.type = 'highshelf';
    airEq.frequency.value = 9800;
    airEq.gain.value = 0;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 1.0;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.0;

    let convolver = null;
    try {
      convolver = ctx.createConvolver();
      convolver.buffer = buildStudioBoothImpulse(ctx, 0.24);
    } catch {
      convolver = null;
    }

    const mixBus = ctx.createGain();

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -18;
    compressor.knee.value = 18;
    compressor.ratio.value = 3.5;
    compressor.attack.value = 0.008;
    compressor.release.value = 0.16;

    // Protective Brickwall Ceiling Limiter (never clip or hurt ears!)
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.2;
    limiter.knee.value = 2;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.06;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 1.0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.72;

    // Wire signal path: input -> hpf -> bass -> presence -> deEsser -> air -> (dry + wet reverb) -> comp -> limiter -> masterGain -> analyser -> destination
    input.connect(hpf);
    hpf.connect(bassEq);
    bassEq.connect(presenceEq);
    presenceEq.connect(deEsser);
    deEsser.connect(airEq);

    airEq.connect(dryGain);
    dryGain.connect(mixBus);

    if (convolver) {
      airEq.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(mixBus);
    }

    mixBus.connect(compressor);
    compressor.connect(limiter);
    limiter.connect(masterGain);
    masterGain.connect(analyser);
    analyser.connect(ctx.destination);

    activeRack = {
      ctx,
      input,
      hpf,
      bassEq,
      presenceEq,
      deEsser,
      airEq,
      dryGain,
      wetGain,
      convolver,
      mixBus,
      compressor,
      limiter,
      masterGain,
      analyser,
      freqBuf: new Uint8Array(analyser.frequencyBinCount),
      timeBuf: new Float32Array(analyser.fftSize),
      mediaSourceMap: new WeakMap()
    };
    return activeRack;
  } catch (err) {
    console.warn('[StudioAudioMastering] Could not initialize DSP rack:', err);
    return null;
  }
}

/**
 * Updates live DSP rack parameters smoothly (zero zipper noise via setTargetAtTime).
 * Can be called mid-playback while the user slides EQ / Compressor / Ambience faders!
 */
export function applyStudioMasteringParams(ctx, rawSettings = {}, persona = null, volume = 1.0) {
  const rack = ensureStudioRack(ctx);
  if (!rack) return null;

  const cfg = clampMasteringConfig(rawSettings);
  const bypass = cfg.studioBypass || cfg.studioPreset === 'pure_raw';
  const offset = bypass ? { bass: 0, presence: 0, air: 0, deEss: 0 } : computePersonaEqOffset(persona);
  const now = ctx.currentTime || 0;
  const smooth = 0.025;

  const setParam = (param, val) => {
    try {
      param.setTargetAtTime(val, now, smooth);
    } catch {
      try { param.value = val; } catch {}
    }
  };

  setParam(rack.hpf.frequency, !bypass && cfg.studioClarityBoost ? 75 : 20);
  setParam(rack.bassEq.gain, bypass ? 0 : Math.max(-6, Math.min(7, cfg.studioBassDb + offset.bass)));
  setParam(rack.presenceEq.gain, bypass ? 0 : Math.max(-4, Math.min(7, cfg.studioPresenceDb + offset.presence)));
  const totalDeEss = bypass ? 0 : Math.min(1, cfg.studioDeEsser + offset.deEss);
  setParam(rack.deEsser.gain, -totalDeEss * 5.8);
  setParam(rack.airEq.gain, bypass ? 0 : Math.max(-4, Math.min(6, cfg.studioAirDb + offset.air)));

  const wet = bypass ? 0 : cfg.studioRoomAmbience;
  setParam(rack.dryGain.gain, Math.max(0.72, 1 - wet * 0.45));
  setParam(rack.wetGain.gain, wet);

  const compAmt = bypass ? 0 : cfg.studioCompression;
  setParam(rack.compressor.threshold, compAmt <= 0.02 ? 0 : -10 - compAmt * 14);
  setParam(rack.compressor.ratio, compAmt <= 0.02 ? 1 : 1.4 + compAmt * 3.8);
  setParam(rack.compressor.knee, 12 + compAmt * 12);

  // Subtle makeup gain so broadcast compression feels lush & consistent (capped safely by limiter)
  const makeup = bypass ? 1.0 : 1.0 + compAmt * 0.22;
  const clampedVol = Math.max(0, Math.min(1, Number(volume) || 0));
  setParam(rack.masterGain.gain, clampedVol * makeup);

  return rack;
}

/**
 * Connects an HTMLAudioElement (same-origin `blob:` URL) into the 7-Stage Studio Mastering Rack.
 * Returns true if routed through Studio DSP, false if caller should fall back to raw HTMLAudio.
 */
export function connectAudioElementToStudioRack(ctx, audioEl, settings, persona, volume) {
  if (!ctx || !audioEl) return false;
  const rack = applyStudioMasteringParams(ctx, settings, persona, volume);
  if (!rack) return false;
  try {
    let source = rack.mediaSourceMap.get(audioEl);
    if (!source) {
      source = ctx.createMediaElementSource(audioEl);
      rack.mediaSourceMap.set(audioEl, source);
      source.connect(rack.input);
    }
    return true;
  } catch {
    return false;
  }
}

/**
 * Connects an AudioBufferSourceNode (e.g., Local AI MMS-TTS PCM) into the Studio Mastering Rack.
 */
export function connectBufferSourceToStudioRack(ctx, bufferSource, settings, persona, volume) {
  if (!ctx || !bufferSource) return false;
  const rack = applyStudioMasteringParams(ctx, settings, persona, volume);
  if (!rack) return false;
  try {
    bufferSource.connect(rack.input);
    return true;
  } catch {
    return false;
  }
}

/**
 * Returns real-time 24-band FFT spectrum levels (0..1) + live Peak & RMS dBFS from the Studio Rack.
 * Zero allocations in hot loop; safe to call from requestAnimationFrame while speaking.
 */
export function getStudioAudioMeterSnapshot() {
  if (!activeRack || !activeRack.analyser || activeRack.ctx.state !== 'running') {
    return { active: false, peakDb: -60, rmsDb: -60, bands: lastMeterSnapshot.bands.map(() => 0) };
  }
  try {
    const { analyser, freqBuf, timeBuf } = activeRack;
    analyser.getByteFrequencyData(freqBuf);
    if (typeof analyser.getFloatTimeDomainData === 'function') {
      analyser.getFloatTimeDomainData(timeBuf);
    }
    let peak = 0;
    let sumSq = 0;
    for (let i = 0; i < timeBuf.length; i += 1) {
      const a = Math.abs(timeBuf[i]);
      if (a > peak) peak = a;
      sumSq += a * a;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, timeBuf.length));
    const peakDb = peak > 0.0001 ? Math.max(-60, Math.min(0, Math.round(20 * Math.log10(peak)))) : -60;
    const rmsDb = rms > 0.0001 ? Math.max(-60, Math.min(0, Math.round(20 * Math.log10(rms)))) : -60;

    // Bin first 48 FFT bins into 24 perceptual vocal bands (80 Hz -> 12 kHz)
    const bands = new Array(24);
    const binCount = Math.min(48, freqBuf.length);
    const step = Math.max(1, Math.floor(binCount / 24));
    let anySignal = peak > 0.002;
    for (let b = 0; b < 24; b += 1) {
      let acc = 0;
      const start = Math.min(freqBuf.length - 1, b * step);
      const end = Math.min(freqBuf.length, start + step);
      for (let j = start; j < end; j += 1) acc += freqBuf[j];
      const norm = acc / Math.max(1, (end - start) * 255);
      if (norm > 0.02) anySignal = true;
      bands[b] = +Math.min(1, norm * 1.25).toFixed(3);
    }
    lastMeterSnapshot = { active: anySignal, peakDb, rmsDb, bands };
    return lastMeterSnapshot;
  } catch {
    return { active: false, peakDb: -60, rmsDb: -60, bands: new Array(24).fill(0) };
  }
}

export function getStudioMasteringSummary(rawSettings = {}) {
  const cfg = clampMasteringConfig(rawSettings);
  const preset = STUDIO_MASTERING_PRESETS[cfg.studioPreset] || STUDIO_MASTERING_PRESETS.podcast_warm;
  const active = !cfg.studioBypass && cfg.studioPreset !== 'pure_raw';
  return {
    active,
    preset,
    cfg,
    chainTags: active
      ? [
          cfg.studioClarityBoost ? 'HPF 75Hz' : null,
          `Bass ${cfg.studioBassDb >= 0 ? '+' : ''}${cfg.studioBassDb}dB`,
          `Rõ ${cfg.studioPresenceDb >= 0 ? '+' : ''}${cfg.studioPresenceDb}dB`,
          cfg.studioDeEsser > 0 ? `De-Ess ${Math.round(cfg.studioDeEsser * 100)}%` : null,
          cfg.studioCompression > 0 ? `Comp ${Math.round(cfg.studioCompression * 100)}%` : null,
          cfg.studioRoomAmbience > 0 ? `Room ${Math.round(cfg.studioRoomAmbience * 100)}%` : null,
          'Limiter -1dB'
        ].filter(Boolean)
      : ['Reference Bypass (0 dB)', 'Limiter -1dB']
  };
}
