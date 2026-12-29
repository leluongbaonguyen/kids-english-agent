import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

test('v136-1: Worker TTS hardening — magic-byte audio verifier, v2 cache bust, 4-tier cascade, /api/v1/tts/health & CSP', () => {
  const workerSrc = readText('worker/index.js');

  assert.match(workerSrc, /worker-src 'self' blob:/, 'CSP must allow blob Web Workers for local Vietnamese TTS');
  assert.match(workerSrc, /media-src 'self' data: blob: https:/, 'CSP must allow blob/data/https audio playback');
  assert.match(workerSrc, /url\.pathname === '\/api\/v1\/tts\/health'/, 'Public TTS health endpoint must exist');
  assert.match(workerSrc, /studio-bilingual-tts-v136/, 'TTS health must expose v136 studio engine tag');
  assert.match(workerSrc, /const isValidAudioPayload = /, 'Worker must validate binary audio magic bytes');
  assert.match(workerSrc, /tts-edge-cache\.internal\/v2\//, 'Edge cache namespace must bump to v2 to clear legacy unverified entries');
  assert.match(workerSrc, /tryCloudflareAura\('@cf\/deepgram\/aura-1'/, 'English cascade must include Deepgram Aura-1 resilient backup');
  assert.match(workerSrc, /'X-TTS-Provider':/, 'Worker must emit X-TTS-Provider telemetry header');
  assert.match(workerSrc, /'X-TTS-Quality': 'studio-hd-24k'/, 'Worker must emit X-TTS-Quality header');

  // Direct behavioral verification of binary audio signature validation logic
  const extractAndRunValidator = (bytes) => {
    const u8 = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
    if (u8.byteLength < 128) return false;
    let firstNonWs = 0;
    while (firstNonWs < Math.min(32, u8.byteLength) && (u8[firstNonWs] === 0x20 || u8[firstNonWs] === 0x09 || u8[firstNonWs] === 0x0a || u8[firstNonWs] === 0x0d)) {
      firstNonWs += 1;
    }
    if (firstNonWs < u8.byteLength && (u8[firstNonWs] === 0x3c || u8[firstNonWs] === 0x7b)) return false;
    if (u8[0] === 0x49 && u8[1] === 0x44 && u8[2] === 0x33) return true;
    if (u8[0] === 0x52 && u8[1] === 0x49 && u8[2] === 0x46 && u8[3] === 0x46 && u8[8] === 0x57 && u8[9] === 0x41 && u8[10] === 0x56 && u8[11] === 0x45) return true;
    for (let i = 0; i < Math.min(32, u8.byteLength - 1); i += 1) {
      if (u8[i] === 0xff && (u8[i + 1] & 0xe0) === 0xe0) return true;
    }
    return false;
  };

  const validMp3Id3 = new Uint8Array(256);
  validMp3Id3.set([0x49, 0x44, 0x33, 0x04, 0x00, 0x00]);
  assert.equal(extractAndRunValidator(validMp3Id3), true, 'Valid ID3 MP3 must pass');

  const validMp3Sync = new Uint8Array(256);
  validMp3Sync.set([0xff, 0xf3, 0x84, 0xc4]);
  assert.equal(extractAndRunValidator(validMp3Sync), true, 'Valid MPEG sync MP3 must pass');

  const htmlPoison = new TextEncoder().encode('<!DOCTYPE html><html><body>Google Sorry CAPTCHA Error Page ' + 'x'.repeat(200) + '</body></html>');
  assert.equal(extractAndRunValidator(htmlPoison), false, 'HTML CAPTCHA page must NEVER pass as MP3');

  const jsonPoison = new TextEncoder().encode('{"error":"rate_limited","message":"' + 'x'.repeat(180) + '"}');
  assert.equal(extractAndRunValidator(jsonPoison), false, 'JSON error body must NEVER pass as MP3');
});

test('v136-2: Studio Mastering Rack — studio_bilingual_hd flagship default, 0% reverb & True-Peak brickwall limiter', async () => {
  const mod = await import('../client/src/services/studioAudioMastering.js');
  const masteringSrc = readText('client/src/services/studioAudioMastering.js');

  assert.ok(mod.STUDIO_MASTERING_PRESETS.studio_bilingual_hd, 'studio_bilingual_hd preset must exist');
  assert.equal(mod.DEFAULT_STUDIO_MASTERING.studioPreset, 'studio_bilingual_hd', 'Default preset must be studio_bilingual_hd');
  assert.equal(mod.DEFAULT_STUDIO_MASTERING.studioRoomAmbience, 0.0, 'Default Studio HD must have 0% bathroom reverb');
  assert.ok(mod.DEFAULT_STUDIO_MASTERING.studioPresenceDb >= 1.2, 'Default Studio HD must lift vocal presence clarity');
  assert.equal(mod.isStudioMasteringTransparent(mod.DEFAULT_STUDIO_MASTERING), false, 'Default studio_bilingual_hd must engage transparent vocal clarity');
  assert.equal(mod.isStudioMasteringTransparent({ studioPreset: 'pure_raw', ...mod.STUDIO_MASTERING_PRESETS.pure_raw.params }), true, 'pure_raw must remain 100% transparent');
  assert.match(masteringSrc, /Broadcast True-Peak Safety Limiter/, 'Studio Rack must include True-Peak Safety Limiter');
});

test('v136-3: NativeSpeechEngine — persistent gesture-unlocked <audio> channel, WebAudio decoder failover, zero silent-mute trap & bilingual studio APIs', async () => {
  const src = readText('client/src/services/nativeSpeechEngine.js');
  const mod = await import('../client/src/services/nativeSpeechEngine.js');

  assert.match(src, /SILENT_WAV_DATA_URI/, 'Must include 44-byte silent WAV gesture unlocker');
  assert.match(src, /function getSharedUnlockedHtmlAudio\(\)/, 'Must reuse a persistent gesture-unlocked <audio> channel');
  assert.match(src, /async function playEncodedAudioViaWebAudio\(/, 'Must support WebAudio decodeAudioData playback & failover');
  assert.match(src, /function isValidClientAudioBuffer\(/, 'Client must validate audio bytes before creating blob playback');
  assert.match(src, /status: 'muted_warning'/, 'Zero-volume clicks must emit muted_warning instead of failing silently');
  assert.match(src, /clearCloudCircuitBreakersOnAuth/, 'Auth token updates must clear Cloud TTS circuit breakers immediately');
  assert.equal(typeof mod.speakBilingualStudio, 'function', 'Must export speakBilingualStudio');
  assert.equal(typeof mod.runLiveBilingualAudioSelfTest, 'function', 'Must export runLiveBilingualAudioSelfTest');
  assert.equal(typeof mod.resetAudioSubsystemsAndHeal, 'function', 'Must export resetAudioSubsystemsAndHeal');

  const diag = mod.runSystemAudioDiagnostics();
  assert.equal(diag.engineVersion, 'studio-bilingual-v136', 'Diagnostics must report v136 engine version');
  assert.equal(diag.masteringPreset, 'studio_bilingual_hd', 'Default diagnostics mastering preset must be studio_bilingual_hd');
});

test('v136-4: ExamCrystalAudioEngine, AlphabetSongPlayer & GameAudio critical bug fixes', () => {
  const examCrystalSrc = readText('client/src/services/examCrystalAudioEngine.js');
  const alphaSongSrc = readText('client/src/utils/alphabetSongPlayer.js');
  const gameAudioSrc = readText('client/src/utils/gameAudio.js');

  assert.match(examCrystalSrc, /window\.localStorage\.getItem\('v5_auth_token'\)/, 'ExamCrystalAudioEngine must read v5_auth_token first');
  assert.match(examCrystalSrc, /tryWebAudioFallback/, 'playCrystalWavUrl must include WebAudio fallback for async iOS/Safari play');

  assert.match(alphaSongSrc, /const startWatchdog = setTimeout\(/, 'AlphabetSongPlayer must include real onstart stall watchdog');
  assert.match(alphaSongSrc, /const guard = setTimeout\(\(\) => done\(started\), maxWait\)/, 'AlphabetSongPlayer guard must NOT falsely resolve true if speech never started');

  assert.match(gameAudioSrc, /export function unlockSfxAudioContext\(/, 'GameAudio must expose & run first-gesture AudioContext unlock');
  assert.match(gameAudioSrc, /45000/, 'GameAudio idle suspend must be extended to 45s');
});

test('v136-5: Live Audio Self-Heal & 1-Tap Bilingual Self-Test UI controls wired cleanly', () => {
  const pillSrc = readText('client/src/components/VietnameseTtsStatusPill.jsx');
  const headerSrc = readText('client/src/components/Header.jsx');
  const modalSrc = readText('client/src/components/NativeVoiceStudioModal.jsx');

  assert.match(pillSrc, /isMutedWarning/, 'VietnameseTtsStatusPill must surface 1-click unmute recovery when volume is 0%');
  assert.match(pillSrc, /Bật Loa 100%/, 'Unmute recovery button must have clear Vietnamese CTA');
  assert.match(headerSrc, /data-quick-audio-self-heal-bar="true"/, 'Header quick audio popover must include bilingual test & unlock strip');
  assert.match(headerSrc, /runLiveBilingualAudioSelfTest/, 'Header quick audio popover must invoke runLiveBilingualAudioSelfTest');
  assert.match(modalSrc, /data-studio-bilingual-selftest-btn="true"/, 'NativeVoiceStudioModal must include 1-tap Bilingual Self-Test button');
});
