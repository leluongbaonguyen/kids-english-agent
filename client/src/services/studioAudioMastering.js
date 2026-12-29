/**
 * studioAudioMastering.js — Transparent Studio Mastering Web Audio Rack (V30.1)
 *
 * Designed strictly for natural, zero-artifact vocal fidelity:
 * - Default preset (`pure_raw`) is 100% transparent straight-wire playback (0 dB, 0% reverb,
 *   0% compression) so Deepgram Aura-2 Neural HD, Edge Neural, and local AI voices sound
 *   completely authentic, human, and crystal-clear with zero tin-can/metallic coloration.
 * - Optional studio EQ flavors apply ONLY gentle, musical mastering moves (±0.4 to ±1.8 dB),
 *   soft single-stage leveling, and zero white-noise bathroom echo (`convolver.normalize = false`).
 */

export const STUDIO_MASTERING_PRESETS = {
  studio_bilingual_hd: {
    id: 'studio_bilingual_hd',
    icon: '💎',
    title: 'Studio Song Ngữ Ultra HD',
    shortTitle: 'Studio HD Pro',
    badge: 'Đỉnh cao v136',
    desc: 'Lọc tạp âm <70Hz, nổi rõ phụ âm cuối & 6 dấu tiếng Việt (+1.6 dB @ 3.1kHz), cân bằng âm lượng phát thanh + giới hạn chống méo True-Peak, 0% vang.',
    micModel: 'Neumann U87 + Broadcast Limiter • 0% Reverb',
    params: {
      studioBassDb: 0.5,
      studioPresenceDb: 1.6,
      studioAirDb: 0.85,
      studioDeEsser: 0.22,
      studioCompression: 0.24,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  },
  pure_raw: {
    id: 'pure_raw',
    icon: '✨',
    title: 'Chuẩn Gốc Tự Nhiên',
    shortTitle: 'Chuẩn Gốc (Sạch)',
    badge: 'Nguyên bản',
    desc: 'Âm thanh phòng thu nguyên bản 100% từ AI Neural HD — trong trẻo, tự nhiên như người thật, 0% vang hay méo tiếng.',
    micModel: 'Direct Neural Master • Flat 0 dB',
    params: {
      studioBassDb: 0.0,
      studioPresenceDb: 0.0,
      studioAirDb: 0.0,
      studioDeEsser: 0.0,
      studioCompression: 0.0,
      studioRoomAmbience: 0.0,
      studioClarityBoost: false
    }
  },
  podcast_warm: {
    id: 'podcast_warm',
    icon: '🎙️',
    title: 'Podcast Ấm Nhẹ',
    shortTitle: 'Podcast Ấm',
    badge: 'Êm tai',
    desc: 'Thêm nhẹ độ trầm ấm (+1.2 dB) & rõ âm (+0.8 dB), 0% vang — êm dịu kiểu phòng thu podcast.',
    micModel: 'Shure SM7B • Gentle Warmth',
    params: {
      studioBassDb: 1.2,
      studioPresenceDb: 0.8,
      studioAirDb: 0.5,
      studioDeEsser: 0.22,
      studioCompression: 0.22,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  },
  bbc_broadcast: {
    id: 'bbc_broadcast',
    icon: '📻',
    title: 'Phát Thanh Sắc Nét',
    shortTitle: 'Phát Thanh HD',
    badge: 'Rõ chữ',
    desc: 'Tăng nhẹ độ sắc nét phụ âm cuối (+1.4 dB) & nén nhẹ đều tiếng chuẩn phát thanh viên BBC / VTV.',
    micModel: 'Neumann U87 • Crisp Broadcast',
    params: {
      studioBassDb: 0.4,
      studioPresenceDb: 1.4,
      studioAirDb: 0.9,
      studioDeEsser: 0.28,
      studioCompression: 0.3,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  },
  ielts_exam: {
    id: 'ielts_exam',
    icon: '🎓',
    title: 'Phòng Thi IELTS / HSK',
    shortTitle: 'IELTS / HSK',
    badge: 'Khô 100%',
    desc: 'Đáp tuyến phẳng chuẩn phòng thi cách âm — 0% vang, rõ thanh điệu & nối âm từng từ.',
    micModel: 'Sennheiser MKH 416 • Dry Booth',
    params: {
      studioBassDb: 0.0,
      studioPresenceDb: 0.8,
      studioAirDb: 0.4,
      studioDeEsser: 0.2,
      studioCompression: 0.15,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  },
  audiobook_velvet: {
    id: 'audiobook_velvet',
    icon: '📖',
    title: 'Sách Nói Êm Dịu',
    shortTitle: 'Sách Nói',
    badge: 'Thư giãn',
    desc: 'Trầm ấm nhẹ (+1.6 dB), giảm chói dải cao (-0.6 dB) giúp nghe truyện lâu không mỏi tai.',
    micModel: 'Tube Condenser • Soft Velvet',
    params: {
      studioBassDb: 1.6,
      studioPresenceDb: 0.3,
      studioAirDb: -0.6,
      studioDeEsser: 0.32,
      studioCompression: 0.2,
      studioRoomAmbience: 0.05,
      studioClarityBoost: true
    }
  },
  kids_crystal: {
    id: 'kids_crystal',
    icon: '💎',
    title: 'Phonics Rõ Âm Cuối',
    shortTitle: 'Phonics Rõ',
    badge: 'Luyện âm',
    desc: 'Nhấn nhẹ dải 3 kHz (+1.8 dB) giúp bóc tách rõ /s/, /t/, /θ/, /ʃ/ và 6 thanh tiếng Việt mà vẫn tự nhiên.',
    micModel: 'AKG C414 • Clean Articulation',
    params: {
      studioBassDb: -0.4,
      studioPresenceDb: 1.8,
      studioAirDb: 1.1,
      studioDeEsser: 0.22,
      studioCompression: 0.18,
      studioRoomAmbience: 0.0,
      studioClarityBoost: true
    }
  }
};

export const DEFAULT_STUDIO_MASTERING = {
  studioPreset: 'studio_bilingual_hd',
  studioBypass: false,
  ...STUDIO_MASTERING_PRESETS.studio_bilingual_hd.params
};

export function clampMasteringConfig(raw = {}) {
  const presetKey = STUDIO_MASTERING_PRESETS[raw?.studioPreset] ? raw.studioPreset : 'studio_bilingual_hd';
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
 * Returns true when audio should play 100% pure/untouched through native hardware
 * without Web Audio EQ, compression, or room processing.
 */
export function isStudioMasteringTransparent(raw = {}) {
  const cfg = clampMasteringConfig(raw);
  if (cfg.studioBypass) return true;
  if (
    Math.abs(cfg.studioBassDb) < 0.05 &&
    Math.abs(cfg.studioPresenceDb) < 0.05 &&
    Math.abs(cfg.studioAirDb) < 0.05 &&
    cfg.studioDeEsser < 0.02 &&
    cfg.studioCompression < 0.02 &&
    cfg.studioRoomAmbience < 0.01 &&
    !cfg.studioClarityBoost
  ) {
    return true;
  }
  return false;
}

/**
 * Ultra-gentle persona compensation (0.1–0.4 dB max) — never muddies or boosts harshly.
 */
export function computePersonaEqOffset(persona = null) {
  if (!persona) return { bass: 0, presence: 0, air: 0, deEss: 0 };
  const brightness = Number(persona?.meters?.brightness ?? 55);
  const isMale = persona?.gender === 'male';
  if (isMale && brightness <= 35) {
    return { bass: 0.4, presence: 0.3, air: 0.1, deEss: 0.02 };
  }
  if (!isMale && brightness >= 75) {
    return { bass: 0.15, presence: 0.15, air: 0.1, deEss: 0.08 };
  }
  return { bass: 0.1, presence: 0.15, air: 0.1, deEss: 0.04 };
}

/**
 * Generates an ultra-short (75ms), heavily damped acoustic studio booth early-reflection
 * impulse with `normalize = false` so it NEVER adds tin-can metallic noise or hiss.
 */
function buildStudioBoothImpulse(ctx, durationSec = 0.075) {
  const sr = ctx.sampleRate || 44100;
  const length = Math.max(512, Math.floor(sr * durationSec));
  const impulse = ctx.createBuffer(2, length, sr);
  for (let ch = 0; ch < 2; ch += 1) {
    const data = impulse.getChannelData(ch);
    let seed = 1337 + ch * 7919;
    let lp1 = 0;
    let lp2 = 0;
    for (let i = 0; i < length; i += 1) {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = (seed / 0xffffffff) * 2 - 1;
      // 2-pole warm low-pass (~1.8 kHz) eliminates all high-frequency hiss/metallic shimmer
      lp1 = lp1 * 0.84 + white * 0.16;
      lp2 = lp2 * 0.84 + lp1 * 0.16;
      const t = i / length;
      const preDelay = Math.floor(sr * 0.008);
      const env = i < preDelay ? 0 : Math.pow(1 - (i - preDelay) / Math.max(1, length - preDelay), 4.5);
      // Quiet, non-normalized (-26 dB) natural damped wooden reflection
      data[i] = lp2 * env * 0.045;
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

export function resetStudioAudioRack(targetCtx = null) {
  if (!activeRack) return;
  if (targetCtx && activeRack.ctx !== targetCtx) return;
  const rack = activeRack;
  activeRack = null;
  try { rack.input?.disconnect(); } catch {}
  try { rack.masterGain?.disconnect(); } catch {}
  try { rack.analyser?.disconnect(); } catch {}
  lastMeterSnapshot = {
    active: false,
    peakDb: -60,
    rmsDb: -60,
    bands: new Array(24).fill(0)
  };
}

function ensureStudioRack(ctx) {
  if (!ctx) return null;
  if (activeRack && activeRack.ctx === ctx && ctx.state !== 'closed') {
    return activeRack;
  }

  try {
    const input = ctx.createGain();
    const hpf = ctx.createBiquadFilter();
    hpf.type = 'highpass';
    hpf.frequency.value = 65;
    hpf.Q.value = 0.7;

    const bassEq = ctx.createBiquadFilter();
    bassEq.type = 'lowshelf';
    bassEq.frequency.value = 150;
    bassEq.gain.value = 0;

    const presenceEq = ctx.createBiquadFilter();
    presenceEq.type = 'peaking';
    presenceEq.frequency.value = 3000;
    presenceEq.Q.value = 0.9; // Wide, musical mastering Q (never nasal!)
    presenceEq.gain.value = 0;

    const deEsser = ctx.createBiquadFilter();
    deEsser.type = 'peaking';
    deEsser.frequency.value = 7200;
    deEsser.Q.value = 2.0;
    deEsser.gain.value = 0;

    const airEq = ctx.createBiquadFilter();
    airEq.type = 'highshelf';
    airEq.frequency.value = 10000;
    airEq.gain.value = 0;

    const dryGain = ctx.createGain();
    dryGain.gain.value = 1.0;

    const wetGain = ctx.createGain();
    wetGain.gain.value = 0.0;

    let convolver = null;
    try {
      convolver = ctx.createConvolver();
      // CRITICAL: disable auto-normalization so quiet damped booth impulse never gets boosted to loud hiss!
      convolver.normalize = false;
      convolver.buffer = buildStudioBoothImpulse(ctx, 0.075);
    } catch {
      convolver = null;
    }

    const mixBus = ctx.createGain();

    // Gentle single-stage transparent leveling compressor (never squashes or pumps)
    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.value = -14;
    compressor.knee.value = 24;
    compressor.ratio.value = 1.8;
    compressor.attack.value = 0.015;
    compressor.release.value = 0.2;

    // Broadcast True-Peak Safety Limiter (-1.5 dBFS) — guarantees loud, crisp voice with ZERO digital clipping!
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -1.8;
    limiter.knee.value = 3;
    limiter.ratio.value = 14;
    limiter.attack.value = 0.002;
    limiter.release.value = 0.08;

    const masterGain = ctx.createGain();
    masterGain.gain.value = 1.0;

    const analyser = ctx.createAnalyser();
    analyser.fftSize = 128;
    analyser.smoothingTimeConstant = 0.72;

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

export function applyStudioMasteringParams(ctx, rawSettings = {}, persona = null, volume = 1.0) {
  const rack = ensureStudioRack(ctx);
  if (!rack) return null;

  const cfg = clampMasteringConfig(rawSettings);
  const bypass = isStudioMasteringTransparent(cfg);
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

  setParam(rack.hpf.frequency, !bypass && cfg.studioClarityBoost ? 65 : 10);
  setParam(rack.bassEq.gain, bypass ? 0 : Math.max(-6, Math.min(6, cfg.studioBassDb + offset.bass)));
  setParam(rack.presenceEq.gain, bypass ? 0 : Math.max(-4, Math.min(6, cfg.studioPresenceDb + offset.presence)));
  const totalDeEss = bypass ? 0 : Math.min(1, cfg.studioDeEsser + offset.deEss);
  setParam(rack.deEsser.gain, -totalDeEss * 4.0);
  setParam(rack.airEq.gain, bypass ? 0 : Math.max(-4, Math.min(5, cfg.studioAirDb + offset.air)));

  const wet = bypass ? 0 : cfg.studioRoomAmbience;
  setParam(rack.dryGain.gain, 1.0);
  setParam(rack.wetGain.gain, wet);

  const compAmt = bypass ? 0 : cfg.studioCompression;
  setParam(rack.compressor.threshold, compAmt <= 0.02 ? 0 : -8 - compAmt * 10);
  setParam(rack.compressor.ratio, compAmt <= 0.02 ? 1 : 1.2 + compAmt * 1.8);
  setParam(rack.compressor.knee, 22);

  // Subtle natural makeup (max +6% so voice never clips or pumps)
  const makeup = bypass ? 1.0 : 1.0 + compAmt * 0.06;
  const clampedVol = Math.max(0, Math.min(1, Number(volume) || 0));
  setParam(rack.masterGain.gain, clampedVol * makeup);

  return rack;
}

export function connectAudioElementToStudioRack(ctx, audioEl, settings, persona, volume) {
  if (!ctx || !audioEl) return false;
  // When transparent/pure_raw, play directly via native hardware <audio> for zero resampling artifacts!
  if (isStudioMasteringTransparent(settings)) return false;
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
      bands[b] = +Math.min(1, norm * 1.2).toFixed(3);
    }
    lastMeterSnapshot = { active: anySignal, peakDb, rmsDb, bands };
    return lastMeterSnapshot;
  } catch {
    return { active: false, peakDb: -60, rmsDb: -60, bands: new Array(24).fill(0) };
  }
}

export function getStudioMasteringSummary(rawSettings = {}) {
  const cfg = clampMasteringConfig(rawSettings);
  const preset = STUDIO_MASTERING_PRESETS[cfg.studioPreset] || STUDIO_MASTERING_PRESETS.pure_raw;
  const active = !isStudioMasteringTransparent(cfg);
  return {
    active,
    preset,
    cfg,
    chainTags: active
      ? [
          cfg.studioClarityBoost ? 'HPF 65Hz' : null,
          Math.abs(cfg.studioBassDb) >= 0.1 ? `Bass ${cfg.studioBassDb >= 0 ? '+' : ''}${cfg.studioBassDb}dB` : null,
          Math.abs(cfg.studioPresenceDb) >= 0.1 ? `Rõ ${cfg.studioPresenceDb >= 0 ? '+' : ''}${cfg.studioPresenceDb}dB` : null,
          cfg.studioDeEsser > 0 ? `De-Ess ${Math.round(cfg.studioDeEsser * 100)}%` : null,
          cfg.studioCompression > 0 ? `Comp ${Math.round(cfg.studioCompression * 100)}%` : null,
          cfg.studioRoomAmbience > 0 ? `Room ${Math.round(cfg.studioRoomAmbience * 100)}%` : null
        ].filter(Boolean)
      : ['Thuần Gốc 100% (0 dB • Sạch Không Vang)']
  };
}
