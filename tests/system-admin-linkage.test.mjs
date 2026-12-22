import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  isFeatureFlagEnabled,
  getSystemSpeechDefaults,
  getSystemSrsPolicy,
  getActiveAiPersonas,
  isModuleEnabled
} from '../client/src/services/liveSystemConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

test('liveSystemConfig helpers enforce feature flags, rollout, speech/SRS defaults, AI personas & module gates', () => {
  const snap = {
    systemConfig: {
      speechRateEn: 0.85,
      speechRateZh: 0.78,
      autoSpeakOnCard: false,
      soundEffectsEnabled: false,
      maxDailyWords: 22,
      srsThreshold: 0.86
    },
    featureFlags: [
      { flagKey: 'ENABLE_AI_COPILOT', enabled: false, rollout: 100 },
      { flagKey: 'ENABLE_CO_STUDY_P2P', enabled: true, rollout: 100 },
      { flagKey: 'ZERO_ROLLOUT_FLAG', enabled: true, rollout: 0 }
    ],
    moduleControls: [
      { moduleKey: 'video_academy', enabled: false },
      { moduleKey: 'flashcards', enabled: true }
    ],
    aiAgents: [
      { id: 'ag_1', name: 'Cô Giáo Mỹ', status: 'active', systemPrompt: 'IPA' },
      { id: 'ag_off', name: 'Tạm Tắt', status: 'inactive', systemPrompt: 'Nope' }
    ]
  };

  assert.equal(isFeatureFlagEnabled('ENABLE_AI_COPILOT', true, snap), false);
  assert.equal(isFeatureFlagEnabled('ENABLE_CO_STUDY_P2P', false, snap), true);
  assert.equal(isFeatureFlagEnabled('ZERO_ROLLOUT_FLAG', true, snap), false);
  assert.equal(isFeatureFlagEnabled('UNKNOWN_FLAG', true, snap), true);

  assert.equal(isModuleEnabled('ai_copilot', snap), false, 'Disabled ENABLE_AI_COPILOT flag must disable ai_copilot module');
  assert.equal(isModuleEnabled('co_study', snap), true);
  assert.equal(isModuleEnabled('video_academy', snap), false);
  assert.equal(isModuleEnabled('flashcards', snap), true);
  assert.equal(isModuleEnabled('home', snap), true);

  assert.deepEqual(getSystemSpeechDefaults(snap), {
    speechRateEn: 0.85,
    speechRateZh: 0.78,
    autoSpeakOnCard: false,
    soundEffectsEnabled: false
  });
  assert.deepEqual(getSystemSrsPolicy(snap), {
    maxDailyWords: 22,
    srsThreshold: 0.86
  });
  assert.equal(getActiveAiPersonas(snap).length, 1);
  assert.equal(getActiveAiPersonas(snap)[0].id, 'ag_1');
});

test('Real-time Admin-to-Client broadcast spine connects DO -> WS -> Vault -> Audio/Speech/SRS/AI/UI', () => {
  const doSrc = fs.readFileSync(path.join(rootDir, 'worker/systemAdminDO.js'), 'utf8');
  assert.ok(doSrc.includes('_broadcastSystemConfigUpdate(nextRev, actor)'), 'DO _bumpRevision must broadcast live config updates');
  assert.ok(doSrc.includes("type: 'system_config_updated'"));

  const vaultSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/userStateVault.js'), 'utf8');
  assert.ok(vaultSrc.includes("msg?.type === 'system_config_updated'") && vaultSrc.includes('kids-system-config-updated'), 'WS handler must immediately trigger live config refresh');

  const workerSrc = fs.readFileSync(path.join(rootDir, 'worker/index.js'), 'utf8');
  assert.ok(workerSrc.includes('ENABLE_AI_COPILOT'), 'Worker AI route must enforce ENABLE_AI_COPILOT flag');
  assert.ok(workerSrc.includes('liveBootstrap.aiAgents.find('), 'Worker AI route must load server-stored Admin AI persona');

  const audioSrc = fs.readFileSync(path.join(rootDir, 'client/src/utils/gameAudio.js'), 'utf8');
  assert.ok(audioSrc.includes('soundEffectsEnabled === false'), 'WebAudio SFX must obey Admin soundEffectsEnabled kill-switch');

  const speechSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  assert.ok(speechSrc.includes('getAdminBaselineVoiceDefaults') && speechSrc.includes('kids-live-config-updated'), 'Speech engine must seed uncustomized defaults from Admin config');

  const srsSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/srsService.js'), 'utf8');
  assert.ok(srsSrc.includes('getSystemSrsPolicy()'), 'SRS service must honor Admin maxDailyWords and srsThreshold');

  const childLockSrc = fs.readFileSync(path.join(rootDir, 'client/src/contexts/ChildLockContext.jsx'), 'utf8');
  assert.ok(childLockSrc.includes('defaultChildLockPin') && childLockSrc.includes('ENABLE_CHILD_LOCK_KIOSK'), 'ChildLockContext must honor Admin default PIN and feature flag');

  const aiEngineSrc = fs.readFileSync(path.join(rootDir, 'client/src/services/globalAiEngine.js'), 'utf8');
  assert.ok(aiEngineSrc.includes('agentId'), 'globalAiEngine must forward selected Admin AI persona agentId');

  const aiDrawerSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/GlobalAiCopilotDrawer.jsx'), 'utf8');
  assert.ok(aiDrawerSrc.includes('getActiveAiPersonas') && aiDrawerSrc.includes('agentId: selectedAgentId'), 'GlobalAiCopilotDrawer must expose active Admin AI personas');

  const launcherSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/AppLauncherDrawer.jsx'), 'utf8');
  assert.ok(launcherSrc.includes('isModuleEnabled(item.id, liveSnap)') && launcherSrc.includes('Tạm tắt'), 'AppLauncherDrawer must visually disable modules turned off by Admin');

  const cmdSrc = fs.readFileSync(path.join(rootDir, 'client/src/components/GlobalCommandPalette.jsx'), 'utf8');
  assert.ok(cmdSrc.includes('isModuleEnabled(m.id, liveSnap)'), 'GlobalCommandPalette must hide modules turned off by Admin');
});
