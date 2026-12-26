import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  toSimplifiedChinese,
  evaluatePronunciationScore,
  transcribeAndScoreSpeech
} from '../worker/scenarioSpeechEngine.js';
import {
  removeDcOffset,
  downsampleMonoPcm,
  extractAcousticTelemetry,
  trimSilenceWithPadding,
  normalizeSpeechPcm,
  processRecordedPcmForWhisper
} from '../client/src/services/speechAudioDsp.js';
import {
  classifyMicDeviceKind,
  buildAudioConstraints
} from '../client/src/services/speechCaptureEngine.js';

function readText(relPath) {
  return fs.readFileSync(path.resolve(relPath), 'utf8');
}

test('Speech Audio DSP removes DC offset, boosts quiet voices safely, trims dead air & computes real telemetry', () => {
  const sr = 48000;
  // 2.0s synthetic recording: 0.5s room silence + 1.0s quiet speech (0.04 amp @ 220Hz with +0.08 DC offset) + 0.5s silence
  const raw = new Float32Array(sr * 2);
  for (let i = 0; i < raw.length; i += 1) {
    const t = i / sr;
    const isSpeech = t >= 0.5 && t <= 1.5;
    const env = isSpeech ? 0.5 + 0.5 * Math.sin(2 * Math.PI * 3.5 * (t - 0.5)) : 0;
    const voice = isSpeech ? 0.04 * env * Math.sin(2 * Math.PI * 220 * t) : 0;
    raw[i] = 0.08 + voice; // severe DC offset + quiet mic!
  }

  const dcClean = removeDcOffset(raw);
  const meanAfter = dcClean.reduce((a, b) => a + b, 0) / dcClean.length;
  assert.ok(Math.abs(meanAfter) < 1e-4, `DC offset must be removed, got mean=${meanAfter}`);

  const down = downsampleMonoPcm(dcClean, sr, 16000);
  assert.equal(down.length, 32000);

  const tel = extractAcousticTelemetry(down, 16000);
  assert.equal(tel.durationMs, 2000);
  assert.ok(tel.voicedDurationMs >= 700, `Voiced duration should detect speech (~1s), got ${tel.voicedDurationMs}ms`);
  assert.ok(tel.snrDb >= 8, `SNR should detect speech over silence, got ${tel.snrDb}dB`);
  assert.ok(tel.pitchMeanHz >= 180 && tel.pitchMeanHz <= 260, `Pitch F0 should detect ~220Hz, got ${tel.pitchMeanHz}Hz`);

  const trimmed = trimSilenceWithPadding(down, 16000, tel.speechThresh, 200);
  assert.ok(trimmed.length < down.length, 'Silence trimmer must shrink leading/trailing dead air');

  const normalized = normalizeSpeechPcm(trimmed, { targetPeak: 0.86, maxGain: 16 });
  let peakAfter = 0;
  for (let i = 0; i < normalized.length; i += 1) peakAfter = Math.max(peakAfter, Math.abs(normalized[i]));
  assert.ok(peakAfter >= 0.55 && peakAfter <= 0.99, `Auto-gain must boost quiet 0.04 mic safely, got peak=${peakAfter}`);

  const full = processRecordedPcmForWhisper(raw, sr);
  assert.ok(full.wavBase64.length > 1000, 'Full DSP pipeline must emit valid non-empty WAV Base64');
  const riff = Buffer.from(full.wavBase64, 'base64').subarray(0, 4).toString('ascii');
  assert.equal(riff, 'RIFF');

  // Truly silent input must be flagged as digital silence (do NOT amplify quantization hiss into fake speech!)
  const silentBuf = new Float32Array(16000).fill(0);
  const silentRes = processRecordedPcmForWhisper(silentBuf, 16000);
  assert.equal(silentRes.telemetry.isDigitalSilence, true);
  assert.equal(silentRes.telemetry.qualityStatus, 'silent');
  assert.equal(silentRes.wavBase64, '');

  // Quiet Bluetooth/laptop headset (-38 dB, amp=0.012) MUST pass into Auto-Gain instead of being falsely rejected as silent!
  const quietHeadset = new Float32Array(sr * 1.5);
  for (let i = 0; i < quietHeadset.length; i += 1) {
    const t = i / sr;
    const isVoice = t >= 0.3 && t <= 1.2;
    quietHeadset[i] = isVoice ? 0.012 * Math.sin(2 * Math.PI * 195 * t) : 0.0002 * Math.sin(2 * Math.PI * 60 * t);
  }
  const quietRes = processRecordedPcmForWhisper(quietHeadset, sr);
  assert.equal(quietRes.telemetry.isDigitalSilence, false);
  assert.equal(quietRes.telemetry.qualityStatus, 'too_quiet', `Quiet -38dB headset must classify too_quiet, got ${quietRes.telemetry.qualityStatus}`);
  assert.ok(quietRes.telemetry.voicedDurationMs >= 500, `Quiet headset voicedDurationMs must detect speech, got ${quietRes.telemetry.voicedDurationMs}`);
  assert.ok(quietRes.wavBase64.length > 1000, 'Quiet headset must still be auto-gained and encoded for Whisper');

  // Short crisp single syllable (~90ms voiced) MUST NOT be discarded as silent!
  const shortSyl = new Float32Array(16000 * 0.6);
  for (let i = 3200; i < 4640; i += 1) {
    shortSyl[i] = 0.09 * Math.sin((2 * Math.PI * 240 * i) / 16000);
  }
  const shortRes = processRecordedPcmForWhisper(shortSyl, 16000);
  assert.notEqual(shortRes.telemetry.qualityStatus, 'silent', 'Short 90ms single syllable must not be rejected as silent');
  assert.ok(shortRes.wavBase64.length > 500);
});

test('Mic Device Classifier & Constraints Builder prioritize real headsets over virtual idle mics and support Raw Audio mode', () => {
  const btHeadset = classifyMicDeviceKind('Headset (ERAZER EP210 Pro)', 'dev_bt');
  const realtek = classifyMicDeviceKind('Microphone (Realtek(R) Audio)', 'dev_rtk');
  const camoVirtual = classifyMicDeviceKind('Microphone (Camo)', 'dev_camo');

  assert.equal(btHeadset.isBluetoothHeadset, true);
  assert.equal(btHeadset.isVirtual, false);
  assert.equal(camoVirtual.isVirtual, true);
  assert.ok(btHeadset.priority > realtek.priority && realtek.priority > camoVirtual.priority, 'Headsets must rank ahead of built-in and virtual mics');

  const exactConstraints = buildAudioConstraints({ deviceId: 'dev_bt', rawAudio: false, exactDevice: true });
  assert.deepEqual(exactConstraints.audio.deviceId, { exact: 'dev_bt' });
  assert.equal(exactConstraints.audio.echoCancellation, true);

  const rawConstraints = buildAudioConstraints({ deviceId: 'dev_rtk', rawAudio: true, exactDevice: true });
  assert.deepEqual(rawConstraints.audio.deviceId, { exact: 'dev_rtk' });
  assert.equal(rawConstraints.audio.echoCancellation, false);
  assert.equal(rawConstraints.audio.noiseSuppression, false);
  assert.equal(rawConstraints.audio.autoGainControl, false);
});

test('Multi-Language DP Pronunciation Scorer handles Traditional->Simplified ZH, order enforcement, phonetic traps & 5-axis rubric', () => {
  // 1. Traditional Chinese transcribed by Whisper scores 100 S against Simplified target!
  assert.equal(toSimplifiedChinese('請問這杯珍珠奶茶多少錢？'), '请问这杯珍珠奶茶多少钱？');
  const tradRes = evaluatePronunciationScore('请问这杯珍珠奶茶多少钱', '請問這杯珍珠奶茶多少錢', 'zh');
  assert.equal(tradRes.score, 100, `Traditional Whisper output must score 100 against Simplified, got ${tradRes.score}`);
  assert.equal(tradRes.grade, 'S');
  assert.ok(tradRes.rubric && tradRes.rubric.accuracy === 100 && tradRes.rubric.completeness === 100);

  // 2. DP Order Enforcement: reversed characters ("好你" vs "你好") CANNOT cheat 100%!
  const reversed = evaluatePronunciationScore('你好谢谢', '谢谢你好', 'zh');
  assert.ok(reversed.score < 85, `Reversed order must NOT score >=85 via bag-of-words cheating, got ${reversed.score}`);

  // 3. Chinese retroflex phonetic confusion (是 shi vs 四 si) gives fair partial credit + specific Vietnamese coaching!
  const retro = evaluatePronunciationScore('是', '四', 'zh');
  assert.equal(retro.charBreakdown[0]?.status, 'close');
  assert.equal(retro.charBreakdown[0]?.reason, 'retroflex');
  assert.ok(retro.coachingTips.some((t) => t.includes('uốn lưỡi')));

  // 4. English contractions, UK/US spelling, numbers & missing final -s/-ed trap detection!
  const enExact = evaluatePronunciationScore("I'm going to buy 2 favourite colours", 'I am going to buy two favorite colors', 'en');
  assert.equal(enExact.score, 100, `Contracted/UK/number English variants must score 100, got ${enExact.score}`);
  assert.equal(enExact.grade, 'S');

  const enEnding = evaluatePronunciationScore('she plays cats', 'she play cat', 'en');
  assert.ok(enEnding.charBreakdown.some((b) => b.reason === 'missing_ending'), 'Must detect missing final -s endings');
  assert.ok(enEnding.coachingTips.some((t) => t.includes('âm đuôi')));

  // 5. Vietnamese tone-aware scoring distinguishes exact tones vs tone-only drift
  const viTone = evaluatePronunciationScore('xin chào buổi sáng', 'xin chao buoi sang', 'vi');
  assert.ok(viTone.charBreakdown.some((b) => b.reason === 'vi_tone_diff'), 'Must detect Vietnamese tone drift');
  assert.ok(viTone.score >= 70 && viTone.score < 100);
});

test('4-Stage Resilient Whisper Pipeline retries on empty/hallucination, avoids vad_filter:true drop & reports honest diagnostics', async () => {
  // Stage 1 returns Whisper hallucination ("Thanks for watching") -> Stage 2 auto-retries cleanly and succeeds!
  let callIdx = 0;
  const retryEnv = {
    AI: {
      async run(model, opts) {
        callIdx += 1;
        if (callIdx === 1) {
          assert.equal(model, '@cf/openai/whisper-large-v3-turbo');
          assert.equal(opts.vad_filter, false, 'Stage 1 must keep vad_filter:false so short phrases are never dropped');
          return { text: 'Thanks for watching.' }; // hallucination!
        }
        return { text: '請問我要一杯少冰半糖珍珠奶茶' };
      }
    }
  };

  const out = await transcribeAndScoreSpeech(
    {
      audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=',
      expectedText: '请问我要一杯少冰半糖珍珠奶茶',
      lang: 'zh',
      acousticMetrics: { snrDb: 18, peakDb: -6, voicedDurationMs: 1800, voicedRatio: 0.72, speakingRateSps: 3.4, qualityStatus: 'good' }
    },
    retryEnv
  );
  assert.equal(out.ok, true);
  assert.equal(out.noSpeechDetected, false);
  assert.equal(out.engine, 'workers_ai_whisper_v3_turbo_auto');
  assert.equal(out.score, 100);
  assert.equal(out.grade, 'S');
  assert.equal(callIdx, 2);

  // Local server without Cloudflare AI + empty hint returns honest `local_stt_unavailable` diagnostic (never lies!)
  const localNoAi = await transcribeAndScoreSpeech(
    {
      audioBase64: 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAgD4AAAB9AAACABAAZGF0YQAAAAA=',
      expectedText: '你好',
      lang: 'zh',
      acousticMetrics: { qualityStatus: 'good', snrDb: 16, peakDb: -8 }
    },
    null
  );
  assert.equal(localNoAi.ok, true);
  assert.equal(localNoAi.noSpeechDetected, true);
  assert.equal(localNoAi.diagnosticCode, 'local_stt_unavailable');
  assert.equal(localNoAi.localNoCloudAi, true);
});

test('System-Wide Unified Speech Engine Wiring across ALL 6 modules with ZERO fake voice simulations & zero backdrop-filter', () => {
  const captureSrc = readText('client/src/services/speechCaptureEngine.js');
  const studioUiSrc = readText('client/src/components/SpeechAssessmentStudio.jsx');
  const scenariosSrc = readText('client/src/components/DailyScenariosStudioPage.jsx');
  const liveSrc = readText('client/src/components/LiveTopicDialoguePanel.jsx');
  const dashSrc = readText('client/src/components/KidsEnglishDashboard.jsx');
  const lessonSrc = readText('client/src/components/LessonRunnerModal.jsx');
  const hskkSrc = readText('client/src/components/HskStudyAbroadPrepSuite.jsx');
  const videoSrc = readText('client/src/components/VideoTranscriptStudioPage.jsx');
  const serverSrc = readText('server/src/index.js');

  // Universal capture includes MediaRecorder backup, DSP chain, Mic Health Test, Device Picker, Auto-Scan & zero-conflict mobile handling
  assert.ok(captureSrc.includes('MediaRecorder') && captureSrc.includes('processRecordedPcmForWhisper') && captureSrc.includes('runMicHealthTest'));
  assert.ok(captureSrc.includes('listAudioInputDevices') && captureSrc.includes('scanAndSelectWorkingMic') && captureSrc.includes('setPreferredMicDeviceId') && captureSrc.includes('setRawMicMode'));
  assert.ok(captureSrc.includes('isMobileTouchDevice') && captureSrc.includes('browser_only'));

  // Pro Studio UI exposes 5-axis rubric, 12-bar spectrum, self replay, mic selector, auto-scan, mic test & zero backdrop-blur
  assert.ok(studioUiSrc.includes('data-speech-pro-report="true"') && studioUiSrc.includes('data-speech-rubric-grid="true"'));
  assert.ok(studioUiSrc.includes('data-speech-replay-self-btn="true"') && studioUiSrc.includes('data-speech-mic-test-btn="true"'));
  assert.ok(studioUiSrc.includes('data-speech-mic-select="true"') && studioUiSrc.includes('data-speech-mic-scan-btn="true"'));
  assert.ok(!studioUiSrc.includes('backdrop-blur'), 'SpeechAssessmentStudio must not add backdrop-blur overhead');

  // ALL 6 system modules use unified startUniversalSpeechCapture (ZERO fake simulateVoiceRecognition!)
  for (const [name, src] of [
    ['DailyScenariosStudioPage.jsx', scenariosSrc],
    ['LiveTopicDialoguePanel.jsx', liveSrc],
    ['KidsEnglishDashboard.jsx', dashSrc],
    ['LessonRunnerModal.jsx', lessonSrc],
    ['HskStudyAbroadPrepSuite.jsx', hskkSrc],
    ['VideoTranscriptStudioPage.jsx', videoSrc]
  ]) {
    assert.ok(src.includes('startUniversalSpeechCapture'), `${name} must use unified startUniversalSpeechCapture`);
  }

  assert.ok(!dashSrc.includes('const simulateVoiceRecognition ='), 'KidsEnglishDashboard must NOT contain fake simulateVoiceRecognition');
  assert.ok(!lessonSrc.includes("setSpeechScore('excellent');\n        setEarnedXp((prev) => prev + 2);"), 'LessonRunnerModal must NOT fake excellent speech score');
  assert.ok(serverSrc.includes('buildLocalSpeechAiEnv'), 'Express server must expose optional local Cloud Whisper bridge');
});
