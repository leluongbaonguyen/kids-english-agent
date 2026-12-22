import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ACCENT_PROFILES,
  ENGLISH_VOICE_PERSONAS,
  CHINESE_REGIONS,
  CHINESE_VOICE_PERSONAS,
  resolveEnglishPersona,
  scoreEnglishVoice,
  scoreChineseVoice,
  normalizePhoneticText,
  analyzePhoneticAndToneHints,
  buildProsodyPlan,
  getAllowedCloudTtsVoice
} from '../client/src/services/voiceProsodyEngine.js';

import {
  getNativeHumanAudioUrl,
  DEFAULT_VOICE_SETTINGS
} from '../client/src/services/nativeSpeechEngine.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('Voice catalog has 21 unique authentic personas (13 EN + 8 ZH) with Vietnamese TTS completely removed', () => {
  const en = Object.values(ENGLISH_VOICE_PERSONAS);
  const zh = Object.values(CHINESE_VOICE_PERSONAS);
  assert.equal(en.length, 13);
  assert.equal(zh.length, 8);
  assert.equal(en.length + zh.length, 21);

  assert.deepEqual(Object.keys(ACCENT_PROFILES), ['US', 'UK', 'AU', 'IE']);
  assert.deepEqual(Object.keys(CHINESE_REGIONS), ['zh-CN', 'zh-TW', 'zh-SG', 'zh-HK']);

  // AU & IE must never fake with US Youdao dictionary MP3
  assert.equal(ACCENT_PROFILES.US.humanVoiceType, 2);
  assert.equal(ACCENT_PROFILES.UK.humanVoiceType, 1);
  assert.equal(ACCENT_PROFILES.AU.humanVoiceType, null);
  assert.equal(ACCENT_PROFILES.IE.humanVoiceType, null);
  assert.equal(getNativeHumanAudioUrl('water', 'AU'), null);
  assert.equal(getNativeHumanAudioUrl('water', 'IE'), null);
  assert.ok(getNativeHumanAudioUrl('water', 'US').includes('type=2'));
  assert.ok(getNativeHumanAudioUrl('water', 'UK').includes('type=1'));

  for (const p of [...en, ...zh]) {
    assert.ok(p.title && p.desc && p.signatureLine, `Missing copy for ${p.id}`);
    assert.ok(Array.isArray(p.traitTags) && p.traitTags.length >= 2, `Missing traitTags for ${p.id}`);
    assert.ok(p.meters && typeof p.meters.brightness === 'number', `Missing meters for ${p.id}`);
  }

  // Verify Vietnamese TTS is cleanly purged from speech engine & voice studio
  const speechSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/NativeVoiceStudioModal.jsx'), 'utf8');
  assert.ok(!speechSrc.includes('speakVietnamese'), 'nativeSpeechEngine must not contain speakVietnamese');
  assert.ok(!speechSrc.includes("'vi-VN'"), 'nativeSpeechEngine must not synthesize vi-VN speech');
  assert.ok(!studioSrc.includes('VIETNAMESE_VOICE_PERSONAS'), 'NativeVoiceStudioModal must not expose Vietnamese TTS');
  assert.equal(DEFAULT_VOICE_SETTINGS.viPersona, undefined);
});

test('All 12 Cloud Neural English voices match Worker ALLOWED_TTS_VOICES allowlist with unique (model, speaker) pairs', () => {
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const cloudPersonas = Object.values(ENGLISH_VOICE_PERSONAS).filter((p) => p.cloudModel && p.cloudSpeaker);
  assert.equal(cloudPersonas.length, 12);

  // Irish female Emily must stay null-cloud (never pretend UK voice is Irish)
  assert.equal(getAllowedCloudTtsVoice('en_ie_emily'), null);

  const pairs = new Set();
  for (const p of cloudPersonas) {
    const key = `${p.cloudModel}|${p.cloudSpeaker}`;
    assert.ok(!pairs.has(key), `Duplicate cloud voice pair: ${key}`);
    pairs.add(key);
    assert.ok(
      workerSrc.includes(`${p.id}: { model: '${p.cloudModel}', speaker: '${p.cloudSpeaker}' }`),
      `Worker ALLOWED_TTS_VOICES missing exact mapping for ${p.id}`
    );
  }
});

test('scoreEnglishVoice strictly prioritizes requested country and gender (male never loses to female Aria/Google)', () => {
  const mockVoices = [
    { name: 'Google US English', lang: 'en-US', localService: false },
    { name: 'Microsoft Aria Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    { name: 'Microsoft Andrew Online (Natural) - English (United States)', lang: 'en-US', localService: false },
    { name: 'Microsoft Sonia Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
    { name: 'Microsoft Ryan Online (Natural) - English (United Kingdom)', lang: 'en-GB', localService: false },
    { name: 'Microsoft Natasha Online (Natural) - English (Australia)', lang: 'en-AU', localService: false },
    { name: 'Microsoft William Online (Natural) - English (Australia)', lang: 'en-AU', localService: false }
  ];
  const pick = (accent, personaId) => {
    const p = ENGLISH_VOICE_PERSONAS[personaId];
    return [...mockVoices].sort((a, b) => scoreEnglishVoice(b, accent, p) - scoreEnglishVoice(a, accent, p))[0];
  };

  assert.ok(pick('US', 'en_us_apollo').name.includes('Andrew'), 'US male should pick Andrew, not Aria/Google');
  assert.ok(pick('US', 'en_us_thalia').name.includes('Aria'), 'US female should pick Aria');
  assert.ok(pick('UK', 'en_gb_draco').name.includes('Ryan'), 'UK male should pick Ryan');
  assert.ok(pick('UK', 'en_gb_pandora').name.includes('Sonia'), 'UK female should pick Sonia');
  assert.ok(pick('AU', 'en_au_theia').name.includes('Natasha'), 'AU female should pick Natasha');
  assert.ok(pick('AU', 'en_au_hyperion').name.includes('William'), 'AU male should pick William');
});

test('scoreChineseVoice isolates Cantonese (zh-HK) from Mandarin (zh-CN) and separates genders', () => {
  const mockZh = [
    { name: 'Microsoft Xiaoxiao Online (Natural) - Chinese (Mainland)', lang: 'zh-CN', localService: false },
    { name: 'Microsoft Yunxi Online (Natural) - Chinese (Mainland)', lang: 'zh-CN', localService: false },
    { name: 'Microsoft HsiaoChen Online (Natural) - Chinese (Taiwan)', lang: 'zh-TW', localService: false },
    { name: 'Microsoft HiuGaai Online (Natural) - Chinese (Cantonese Traditional)', lang: 'zh-HK', localService: false }
  ];
  const pick = (region, personaId) => {
    const p = CHINESE_VOICE_PERSONAS[personaId];
    return [...mockZh].sort((a, b) => scoreChineseVoice(b, region, p) - scoreChineseVoice(a, region, p))[0];
  };

  assert.ok(pick('zh-CN', 'xiaoxiao').name.includes('Xiaoxiao'));
  assert.ok(pick('zh-CN', 'yunxi').name.includes('Yunxi'));
  assert.ok(pick('zh-TW', 'hsiaochen').name.includes('HsiaoChen'));
  assert.ok(pick('zh-HK', 'hiugaai').name.includes('HiuGaai'));
});

test('buildProsodyPlan produces authentic EN Wh- vs Yes/No intonation, tonal-safe ZH bounds, and distinct speaker profiles', () => {
  const enPlan = buildProsodyPlan('What are you doing tomorrow? Are you coming with us?', {
    lang: 'en',
    accent: 'US',
    persona: ENGLISH_VOICE_PERSONAS.en_us_thalia,
    baseRate: 1.0,
    basePitch: 1.0,
    expressive: true
  });
  assert.equal(enPlan.length, 2);
  assert.equal(enPlan[0].kind, 'wh_question');
  assert.equal(enPlan[1].kind, 'yesno_question');
  assert.ok(enPlan[0].pitch < 1.0, 'Wh-question should end with falling pitch');
  assert.ok(enPlan[1].pitch > 1.0, 'Yes/No question should end with rising pitch');

  // Distinct speakers produce distinct acoustic prosody on identical text
  const zeus = ENGLISH_VOICE_PERSONAS.en_us_zeus;
  const luna = ENGLISH_VOICE_PERSONAS.en_us_luna;
  const zeusPlan = buildProsodyPlan('Welcome back. Ready to begin!', {
    lang: 'en', accent: 'US', persona: zeus,
    baseRate: 0.92 + zeus.rateOffset, basePitch: zeus.pitch, breathPauseMs: zeus.breathPauseMs
  });
  const lunaPlan = buildProsodyPlan('Welcome back. Ready to begin!', {
    lang: 'en', accent: 'US', persona: luna,
    baseRate: 0.92 + luna.rateOffset, basePitch: luna.pitch, breathPauseMs: luna.breathPauseMs
  });
  assert.ok(zeusPlan[0].pitch < lunaPlan[0].pitch);
  assert.ok(zeusPlan[0].rate < lunaPlan[0].rate);
  assert.ok(zeusPlan[0].pauseAfterMs > lunaPlan[0].pauseAfterMs);

  // Chinese must keep per-clause pitch shifts strictly tonal-safe (<= 0.04)
  const zhPlan = buildProsodyPlan('你好吗？太棒了！四是四，十是十。', {
    lang: 'zh', region: 'zh-CN', persona: CHINESE_VOICE_PERSONAS.xiaoxiao,
    baseRate: 0.9, basePitch: 1.0, expressive: true
  });
  assert.ok(zhPlan.length >= 3);
  for (const step of zhPlan) {
    assert.ok(Math.abs(step.pitch - 1.0) <= 0.04, `Chinese pitch shift too aggressive: ${step.pitch}`);
  }

  // Legacy persona resolution maps cleanly to accent-matched speaker
  assert.equal(resolveEnglishPersona({ accent: 'UK', gender: 'male' }).id, 'en_gb_draco');
  assert.equal(resolveEnglishPersona({ accent: 'AU', gender: 'female' }).id, 'en_au_theia');
  assert.equal(DEFAULT_VOICE_SETTINGS.mode, 'cloud_neural');
});

test('normalizePhoneticText expands abbreviations/units safely & prevents broken Dr./decimal splits', () => {
  const enNorm = normalizePhoneticText('Dr. Smith checked 20°C & 75% (e.g., water /ˈwɔː.tər/).', 'en');
  assert.ok(enNorm.includes('Doctor Smith'), `Expected Doctor expansion, got: ${enNorm}`);
  assert.ok(enNorm.includes('20 degrees Celsius') && enNorm.includes('75 percent') && enNorm.includes('for example'));
  assert.ok(!enNorm.includes('/ˈwɔː.tər/'), 'Embedded IPA slashes should be stripped for clean TTS');

  const zhNorm = normalizePhoneticText('你好 (nǐ hǎo)，今天25°C，完成率80%。', 'zh');
  assert.ok(!zhNorm.includes('nǐ hǎo'), 'Embedded Pinyin inside Hanzi text must be stripped for Mandarin TTS');
  assert.ok(zhNorm.includes('25摄氏度') && zhNorm.includes('百分之80'));

  // Decimal numbers & Dr. must NOT break into separate broken utterances
  const plan = buildProsodyPlan('Dr. Smith said the score is 3.5 today. Ready to go?', {
    lang: 'en', accent: 'US', persona: ENGLISH_VOICE_PERSONAS.en_us_thalia, expressive: true
  });
  assert.equal(plan.length, 2);
  assert.ok(plan[0].text.includes('Doctor Smith') && plan[0].text.includes('3.5'));
});

test('buildProsodyPlan classifies intro Wh-, tag, alternative Or-, and Mandarin A-not-A contours accurately', () => {
  const en = buildProsodyPlan(
    'Excuse me, where is the station? Coffee or tea? You like tea, don\'t you?',
    { lang: 'en', accent: 'US', persona: ENGLISH_VOICE_PERSONAS.en_us_thalia, basePitch: 1.0, expressive: true }
  );
  assert.equal(en.length, 3);
  assert.equal(en[0].kind, 'wh_question');
  assert.ok(en[0].pitch < 1.0, 'Introductory Wh-question must still fall at end');
  assert.equal(en[1].kind, 'alternative_question');
  assert.ok(en[1].pitch < 1.0, 'Alternative or-question should fall cleanly');
  assert.equal(en[2].kind, 'tag_question');

  const zh = buildProsodyPlan('你去不去？太好了呀？', {
    lang: 'zh', region: 'zh-CN', persona: CHINESE_VOICE_PERSONAS.xiaoxiao, basePitch: 1.0, expressive: true
  });
  assert.equal(zh.length, 2);
  assert.equal(zh[0].kind, 'a_not_a_question');
  assert.equal(zh[1].kind, 'question');
  for (const step of zh) {
    assert.ok(Math.abs(step.pitch - 1.0) <= 0.04, `Mandarin pitch shift exceeded tonal-safe cap: ${step.pitch}`);
  }
});

test('analyzePhoneticAndToneHints returns accurate accent-specific EN tips & ZH tone sandhi alerts', () => {
  const enUs = analyzePhoneticAndToneHints('Pass the water and know the answer.', { lang: 'en', accent: 'US' });
  const enUk = analyzePhoneticAndToneHints('Pass the water and know the answer.', { lang: 'en', accent: 'UK' });
  assert.ok(enUs.some((h) => h.tag.includes('Flap')));
  assert.ok(enUk.some((h) => h.tag.includes('RP')));
  assert.ok(enUs.some((h) => h.tag === 'Âm câm'));

  const zhHints = analyzePhoneticAndToneHints('你好，我一定不去学校。', { lang: 'zh', region: 'zh-CN' });
  assert.ok(zhHints.some((h) => h.tag.includes('3+3')));
  assert.ok(zhHints.some((h) => h.tag.includes('一')));
  assert.ok(zhHints.some((h) => h.tag.includes('不')));
  assert.ok(zhHints.some((h) => h.tag.includes('ü')));
});
