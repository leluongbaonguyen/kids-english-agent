import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  VOICE_STYLE_PROFILES,
  ALPHABET_SONGS
} from '../client/src/utils/alphabetSongPlayer.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const readText = (rel) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v127.1 Full-System Voice Stability: globalAutoReadEngine Zero Unimported stopSpeaking + Worker Zero HTTP-501 VI/EN Fallbacks + Chromium Cancel Guard', () => {
  const autoReadSrc = readText('client/src/services/globalAutoReadEngine.js');
  // Must NOT call bare unimported `stopSpeaking()` anywhere!
  assert.ok(!/(^|[^\w.])stopSpeaking\s*\(/m.test(autoReadSrc), 'globalAutoReadEngine must never call unimported bare stopSpeaking()');
  assert.ok(autoReadSrc.includes('getSpeechMod().then((m) => m?.stopSpeaking?.())'));

  const workerSrc = readText('worker/index.js');
  // Must NOT return HTTP 501 VI_CLOUD_NOT_CONFIGURED anymore — provides guaranteed cloud MP3 fallback for VI & EN!
  assert.ok(!workerSrc.includes('VI_CLOUD_NOT_CONFIGURED'), 'Worker TTS must never fail Vietnamese with HTTP 501');
  assert.ok(workerSrc.includes('tl=vi&q='), 'Worker TTS must support clean Vietnamese cloud MP3 fallback');
  assert.ok(workerSrc.includes('dict.youdao.com/dictvoice?audio='), 'Worker TTS must support English backup fallback when AI errors');

  const speechSrc = readText('client/src/services/nativeSpeechEngine.js');
  assert.ok(speechSrc.includes('export function runSystemAudioDiagnostics()'));
  assert.ok(speechSrc.includes('sinceCancel < 85'));
  assert.ok(speechSrc.includes('webspeech_interrupted'));
});

test('v127.2 Alphabet Song Overhaul: Sweet Tonal-Safe Pitch (Zero Chipmunk >=1.3), Low-Pass Warm Celesta & Voice-Synced Stepping', () => {
  assert.ok(VOICE_STYLE_PROFILES.length >= 3);
  for (const profile of VOICE_STYLE_PROFILES) {
    assert.ok(profile.pitch <= 1.2, `Profile ${profile.id} pitch ${profile.pitch} must stay natural (<= 1.2)`);
    assert.ok(profile.tonalSafePitch <= 1.06, `Profile ${profile.id} tonalSafePitch ${profile.tonalSafePitch} must preserve VI/ZH tones (<= 1.06)`);
  }
  for (const key of ['vi_abc', 'vi_tones', 'en_abc', 'en_phonics', 'zh_initials', 'zh_finals', 'zh_tones']) {
    assert.ok(ALPHABET_SONGS[key]?.steps?.length > 0, `Song ${key} must have steps`);
  }

  const songSrc = readText('client/src/utils/alphabetSongPlayer.js');
  assert.ok(songSrc.includes('playWarmCelestaNote') && songSrc.includes("lp.type = 'lowpass'"), 'Must use warm lowpass music-box synthesis');
  assert.ok(!songSrc.includes('toneGlide'), 'Must not layer jarring siren toneGlide sweeps over speech');
  assert.ok(songSrc.includes('await Promise.all([minWaitPromise, voicePromise])'), 'Must wait for voice utterance to finish so letters never cut off');
});

test('v127.3 50-Mascot Adjustment Controls Are Completely Hidden From Students While Preserved For Admin/SystemOps', () => {
  const appSrc = readText('client/src/App.jsx');
  const headerSrc = readText('client/src/components/Header.jsx');
  const homeSrc = readText('client/src/components/HomeHubPage.jsx');
  const mobileSrc = readText('client/src/components/MobileNativeHomeApp.jsx');
  const launcherSrc = readText('client/src/components/AppLauncherDrawer.jsx');
  const sidebarSrc = readText('client/src/components/SystemVerticalSidebar.jsx');
  const kedSrc = readText('client/src/components/KidsEnglishDashboard.jsx');

  assert.ok(appSrc.includes('if (!isCurrentUserSystemOpsAllowed()) return;') && appSrc.includes('{canAccessSystemOps && mascot50Open && ('));
  assert.ok(headerSrc.includes('{canAccessSystemOps && (') && headerSrc.includes('data-header-mascot50-btn="true"'));
  assert.ok(homeSrc.includes('{canAccessSystemOps && <Mascot50ShowcaseStrip'));
  assert.ok(mobileSrc.includes('{canAccessSystemOps && <Mascot50ShowcaseStrip'));
  assert.ok(launcherSrc.includes("canAccessSystemOps || item.id !== '__mascot50__'"));
  assert.ok(sidebarSrc.includes('canAccessSystemOps') && sidebarSrc.includes("id: 'tool_avatar_pet'"));
  assert.ok(kedSrc.includes('isAvatarPetOpen && isCurrentUserSystemOpsAllowed()'));
});

test('v127.4 Super Management Admin Console + Upgraded Teacher Studio & Parent Console Pro Tools', () => {
  const adminSrc = readText('client/src/components/AdminDashboardView.jsx');
  const teacherSrc = readText('client/src/components/TeacherPortalPage.jsx');
  const parentSrc = readText('client/src/components/ParentPortalPage.jsx');

  assert.ok(adminSrc.includes('data-admin-super-management-hub="true"'));
  assert.ok(adminSrc.includes('data-admin-sidebar-quickjump="true"'));
  assert.ok(adminSrc.includes('data-admin-voice-diagnostics="true"'));
  assert.ok(adminSrc.includes('AdminEmbeddedTeacherPortal') && adminSrc.includes('AdminEmbeddedParentPortal'));

  assert.ok(teacherSrc.includes('data-teacher-custom-q-toggle="true"') && teacherSrc.includes('data-teacher-export-word-btn="true"'));
  assert.ok(teacherSrc.includes('handlePreviewExerciseAudio') && teacherSrc.includes('customQuestions'));

  assert.ok(parentSrc.includes('data-parent-live-guard-summary="true"') && parentSrc.includes('data-parent-export-report-btn="true"'));
  assert.ok(parentSrc.includes('handleReadFeedbackAloud'));
});
