import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  getExamDndState,
  enterExamSession,
  exitExamSession,
  toggleExamDndMode,
  shouldAllowToastInExamDnd,
  subscribeExamDnd
} from '../client/src/services/examFocusDndEngine.js';

import {
  resolveCrystalCloudVoiceId,
  masterFloat32VoiceCrystalClear,
  generateCrystalExamChimeSamples,
  encodeCrystalWavBytes,
  buildCrystalExamAudioFile
} from '../client/src/services/examCrystalAudioEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v122 Exam Focus Do-Not-Disturb Engine lifecycle, toast filtering & subscriptions', () => {
  const events = [];
  const unsub = subscribeExamDnd((st) => events.push({ active: st.active, inExamSession: st.inExamSession }));

  // Clean initial state
  exitExamSession();
  assert.equal(getExamDndState().active, false);
  assert.equal(getExamDndState().inExamSession, false);

  // Enter exam session -> auto-enables DND by default
  const entered = enterExamSession({
    examTitle: 'IELTS Academic Mock #01',
    examLang: 'en',
    examMode: 'exam'
  });
  assert.equal(entered.active, true);
  assert.equal(entered.inExamSession, true);
  assert.equal(entered.examLang, 'en');

  // Toast filtering during DND: allows exam-critical / errors / warnings, blocks random chatter
  assert.equal(shouldAllowToastInExamDnd({ type: 'info', message: 'Chào mừng bạn vừa đăng nhập!' }), false);
  assert.equal(shouldAllowToastInExamDnd({ type: 'success', message: 'Kết quả quy đổi: Band 8.0 (C1)' }), true);
  assert.equal(shouldAllowToastInExamDnd({ type: 'info', message: '🔕 Đã BẬT chế độ Không Làm Phiền khi thi' }), true);
  assert.equal(shouldAllowToastInExamDnd({ type: 'error', message: 'Mất kết nối mạng tạm thời' }), true);
  assert.equal(shouldAllowToastInExamDnd({ type: 'warning', message: 'Còn 5 phút cuối cùng' }), true);

  // Manual 1-tap toggle off & back on
  const off = toggleExamDndMode(false);
  assert.equal(off.active, false);
  assert.equal(shouldAllowToastInExamDnd({ type: 'info', message: 'Chào mừng bạn vừa đăng nhập!' }), true);

  const on = toggleExamDndMode(true);
  assert.equal(on.active, true);

  // Exit exam -> completely restores normal state
  const exited = exitExamSession();
  assert.equal(exited.active, false);
  assert.equal(exited.inExamSession, false);
  assert.ok(events.length >= 4, 'DND subscribers must receive every state transition');
  unsub();
});

test('v122 Crystal-Clear Exam Audio Engine generates studio DSP mastered audio & valid RIFF/WAVE .wav files', async () => {
  // 1. Voice resolver picks clean native UK/US/AU/ZH studio voices
  assert.equal(resolveCrystalCloudVoiceId({ lang: 'en', gender: 'female', accent: 'UK' }), 'en_gb_pandora');
  assert.equal(resolveCrystalCloudVoiceId({ lang: 'en', gender: 'male', accent: 'UK' }), 'en_gb_draco');
  assert.equal(resolveCrystalCloudVoiceId({ lang: 'en', gender: 'female', accent: 'US' }), 'en_us_thalia');
  assert.equal(resolveCrystalCloudVoiceId({ lang: 'zh', gender: 'female' }), 'zh_cn_xiaoxiao');
  assert.equal(resolveCrystalCloudVoiceId({ lang: 'zh', gender: 'male' }), 'zh_cn_yunxi');

  // 2. Studio Crystal DSP removes DC offset, amplifies quiet voice cleanly & soft-limits below 0.90
  const sr = 24000;
  const raw = new Float32Array(sr / 2);
  for (let i = 0; i < raw.length; i += 1) {
    // Quiet 1kHz + 3kHz voice-like signal with 0.15 DC offset
    raw[i] = 0.15 + 0.04 * Math.sin(2 * Math.PI * 1000 * (i / sr)) + 0.02 * Math.sin(2 * Math.PI * 3000 * (i / sr));
  }
  const mastered = masterFloat32VoiceCrystalClear(raw, sr);
  assert.equal(mastered.length, raw.length);
  let maxPeak = 0;
  let sum = 0;
  for (let i = 0; i < mastered.length; i += 1) {
    sum += mastered[i];
    const av = Math.abs(mastered[i]);
    if (av > maxPeak) maxPeak = av;
  }
  assert.ok(Math.abs(sum / mastered.length) < 0.01, 'Mastered PCM must remove DC bias');
  assert.ok(maxPeak > 0.12 && maxPeak <= 0.91, `Mastered peak must be cleanly boosted & soft-limited, got ${maxPeak}`);

  // 3. Exam chime & WAV encoder produce valid RIFF/WAVE binary header
  const chime = generateCrystalExamChimeSamples(sr, 'start');
  assert.ok(chime.length > sr * 0.4, 'Chime must generate real PCM samples');
  const wav = encodeCrystalWavBytes(chime, sr);
  assert.equal(String.fromCharCode(wav[0], wav[1], wav[2], wav[3]), 'RIFF');
  assert.equal(String.fromCharCode(wav[8], wav[9], wav[10], wav[11]), 'WAVE');
  assert.equal(String.fromCharCode(wav[12], wav[13], wav[14], wav[15]), 'fmt ');
  assert.equal(String.fromCharCode(wav[36], wav[37], wav[38], wav[39]), 'data');
  assert.equal(wav.length, 44 + chime.length * 2);

  // 4. Full buildCrystalExamAudioFile produces valid downloadable .wav in Node offline fallback
  const builtEn = await buildCrystalExamAudioFile({
    lang: 'en',
    accent: 'UK',
    input: 'Woman: Good morning, is this flight to London on schedule?\nMan: Yes, boarding begins at gate twelve.',
    includeChime: true
  });
  assert.equal(builtEn.ok, true);
  assert.ok(builtEn.wavBytes instanceof Uint8Array && builtEn.wavBytes.length > 2000);
  assert.equal(String.fromCharCode(...builtEn.wavBytes.slice(0, 4)), 'RIFF');
  assert.equal(builtEn.turnCount, 2);

  const builtZh = await buildCrystalExamAudioFile({
    lang: 'zh',
    input: '男：请问机场怎么走？\n女：坐地铁二号线就能直达。',
    includeChime: true
  });
  assert.equal(builtZh.ok, true);
  assert.equal(builtZh.turnCount, 2);
});

test('v122 Bilingual Exam Hall CSS is globally imported, balanced, zero-blur & enforces Theme Sync + DND focus rules', () => {
  const indexCss = readText('client/src/index.css');
  const hallCss = readText('client/src/styles/bilingualExamHall.css');

  assert.ok(
    indexCss.includes('@import "./styles/bilingualExamHall.css";'),
    'client/src/index.css must import bilingualExamHall.css'
  );

  const noComments = hallCss.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!noComments.includes('backdrop-filter'), 'bilingualExamHall.css must NEVER use backdrop-filter');
  assert.ok(!noComments.includes('backdrop-blur'), 'bilingualExamHall.css must NEVER use backdrop-blur');

  let depth = 0;
  let minDepth = 0;
  for (const ch of noComments) {
    if (ch === '{') depth += 1;
    else if (ch === '}') {
      depth -= 1;
      if (depth < minDepth) minDepth = depth;
    }
  }
  assert.equal(minDepth, 0, 'bilingualExamHall.css must have zero unmatched closing braces');
  assert.equal(depth, 0, `bilingualExamHall.css must have balanced braces (net=${depth})`);

  for (const token of [
    'html[data-exam-dnd="true"]',
    '.mobile-bottom-bar',
    '[data-ai-copilot-fab="true"]',
    '[data-live-ad-banner="true"]',
    '[data-exam-sticky-bar="true"]',
    '[data-exam-hero-banner="true"]',
    'html[data-theme="daylight"]',
    '.exam-hall-play-btn',
    '.exam-dnd-pill-on',
    '.exam-eq-bars'
  ]) {
    assert.ok(hallCss.includes(token), `bilingualExamHall.css missing required selector/class: ${token}`);
  }
});

test('v122 Both English & HSK Exam Suites, Audio Bar, BGM, AI Widget, CoPlay & ToastContainer integrate DND + Crystal Audio cleanly', () => {
  const hskSrc = readText('client/src/components/HskExamSuite.jsx');
  const enSrc = readText('client/src/components/EnglishProExamSuite.jsx');
  const audioBarSrc = readText('client/src/components/ExamAudioPlayerBar.jsx');
  const bgmSrc = readText('client/src/components/BackgroundMusicPlayer.jsx');
  const aiFabSrc = readText('client/src/components/GlobalAiCopilotWidget.jsx');
  const coPlaySrc = readText('client/src/components/GlobalCoPlayInviteOverlay.jsx');
  const toastSrc = readText('client/src/components/ToastContainer.jsx');

  for (const [name, src] of [['HskExamSuite', hskSrc], ['EnglishProExamSuite', enSrc]]) {
    assert.ok(src.includes('enterExamSession'), `${name} must call enterExamSession`);
    assert.ok(src.includes('exitExamSession'), `${name} must call exitExamSession`);
    assert.ok(src.includes('toggleExamDndMode'), `${name} must expose 1-tap toggleExamDndMode`);
    assert.ok(src.includes('data-exam-dnd-toggle="true"'), `${name} must render data-exam-dnd-toggle`);
    assert.ok(src.includes('data-exam-sticky-bar="true"'), `${name} must mark sticky bar for theme sync`);
    assert.ok(src.includes('data-exam-hall-root="true"'), `${name} must wrap in data-exam-hall-root`);
    assert.ok(src.includes('Không Làm Phiền'), `${name} must display Vietnamese DND label`);
  }

  assert.ok(audioBarSrc.includes('data-crystal-audio-bar="true"'));
  assert.ok(audioBarSrc.includes('data-crystal-hd-toggle="true"'));
  assert.ok(audioBarSrc.includes('data-download-crystal-wav="true"'));
  assert.ok(audioBarSrc.includes('buildCrystalExamAudioFile'));
  assert.ok(audioBarSrc.includes('downloadCrystalWavFile'));

  assert.ok(bgmSrc.includes('subscribeExamDnd') && bgmSrc.includes('wasPlayingBeforeExamDndRef'));
  assert.ok(aiFabSrc.includes('subscribeExamDnd') && aiFabSrc.includes('!examDndActive'));
  assert.ok(coPlaySrc.includes('subscribeExamDnd') && coPlaySrc.includes('examDndActive'));
  assert.ok(toastSrc.includes('shouldAllowToastInExamDnd') && toastSrc.includes('subscribeExamDnd'));
});
