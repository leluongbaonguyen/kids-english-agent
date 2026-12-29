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
  VIETNAMESE_REGIONS,
  VIETNAMESE_VOICE_PERSONAS,
  resolveEnglishPersona,
  scoreEnglishVoice,
  scoreChineseVoice,
  scoreVietnameseVoice,
  numberToVietnameseWords,
  normalizeVietnameseText,
  analyzeVietnameseSyllable,
  decomposeVietnamesePhonetics,
  normalizePhoneticText,
  analyzePhoneticAndToneHints,
  buildProsodyPlan,
  getAllowedCloudTtsVoice,
  getAllowedChineseCloudTtsVoice,
  getPersonaStudioDna,
  STUDIO_AUDITION_SCRIPTS
} from '../client/src/services/voiceProsodyEngine.js';
import {
  STUDIO_MASTERING_PRESETS,
  DEFAULT_STUDIO_MASTERING,
  clampMasteringConfig,
  isStudioMasteringTransparent,
  computePersonaEqOffset,
  getStudioMasteringSummary
} from '../client/src/services/studioAudioMastering.js';

import {
  getNativeHumanAudioUrl,
  DEFAULT_VOICE_SETTINGS,
  isSpeechActiveNow,
  waitForSpeechToFinish,
  scheduleAfterSpeech,
  sanitizeEnglishSpeechText,
  getExerciseEnglishAudioPlan,
  prefetchEnglishAudio,
  getEnglishAudioCacheStats,
  cycleEnglishAccent,
  speakEnglishInstant,
  AUDIO_HEALTH_EVENT,
  buildAudioRecoveryPlan,
  getAudioHealthSnapshot,
  resetAudioSubsystemsAndHeal
} from '../client/src/services/nativeSpeechEngine.js';
import {
  encodeFloat32ToWavBlob,
  sanitizeForMmsVie,
  splitVietnameseForFastLocalTts
} from '../client/src/services/vietnameseLocalTts.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

test('Voice catalog has 27 unique authentic personas (13 EN + 8 ZH + 6 VI incl. Hanoi warm male)', () => {
  const en = Object.values(ENGLISH_VOICE_PERSONAS);
  const zh = Object.values(CHINESE_VOICE_PERSONAS);
  const vi = Object.values(VIETNAMESE_VOICE_PERSONAS);
  assert.equal(en.length, 13);
  assert.equal(zh.length, 8);
  assert.equal(vi.length, 6);
  assert.equal(en.length + zh.length + vi.length, 27);

  assert.deepEqual(Object.keys(ACCENT_PROFILES), ['US', 'UK', 'AU', 'IE']);
  assert.deepEqual(Object.keys(CHINESE_REGIONS), ['zh-CN', 'zh-TW', 'zh-SG', 'zh-HK']);
  assert.deepEqual(Object.keys(VIETNAMESE_REGIONS), ['vi-HN', 'vi-HUE', 'vi-SG']);

  // AU & IE must never fake with US Youdao dictionary MP3
  assert.equal(ACCENT_PROFILES.US.humanVoiceType, 2);
  assert.equal(ACCENT_PROFILES.UK.humanVoiceType, 1);
  assert.equal(ACCENT_PROFILES.AU.humanVoiceType, null);
  assert.equal(ACCENT_PROFILES.IE.humanVoiceType, null);
  assert.equal(getNativeHumanAudioUrl('water', 'AU'), null);
  assert.equal(getNativeHumanAudioUrl('water', 'IE'), null);
  assert.ok(getNativeHumanAudioUrl('water', 'US').includes('type=2'));
  assert.ok(getNativeHumanAudioUrl('water', 'UK').includes('type=1'));

  for (const p of [...en, ...zh, ...vi]) {
    assert.ok(p.title && p.desc && p.signatureLine, `Missing copy for ${p.id}`);
    assert.ok(Array.isArray(p.traitTags) && p.traitTags.length >= 2, `Missing traitTags for ${p.id}`);
    assert.ok(p.meters && typeof p.meters.brightness === 'number', `Missing meters for ${p.id}`);
  }

  // Verify Vietnamese TTS is fully restored & defaults to warm Hanoi male Anh Minh Đức
  const speechSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/NativeVoiceStudioModal.jsx'), 'utf8');
  assert.ok(speechSrc.includes('export async function speakVietnamese('), 'nativeSpeechEngine must export speakVietnamese');
  assert.ok(speechSrc.includes("'vi-VN'"), 'nativeSpeechEngine must synthesize vi-VN speech');
  assert.ok(studioSrc.includes('VIETNAMESE_VOICE_PERSONAS'), 'NativeVoiceStudioModal must expose Vietnamese TTS tab');
  assert.equal(DEFAULT_VOICE_SETTINGS.viRegion, 'vi-HN');
  assert.equal(DEFAULT_VOICE_SETTINGS.viPersona, 'hn_minh_duc');
});

test('All 12 Cloud Neural English + 6 Vietnamese Cloud voices match Worker ALLOWED_TTS_VOICES allowlist', () => {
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
      workerSrc.includes(`${p.id}: { provider: 'cf', model: '${p.cloudModel}', speaker: '${p.cloudSpeaker}' }`),
      `Worker ALLOWED_TTS_VOICES missing exact mapping for ${p.id}`
    );
  }
  for (const v of Object.values(VIETNAMESE_VOICE_PERSONAS)) {
    assert.ok(
      workerSrc.includes(`${v.id}: { provider: 'vi_cloud', fptVoice: '${v.fptVoice}', azureVoice: '${v.azureVoice}' }`),
      `Worker ALLOWED_TTS_VOICES missing Vietnamese mapping for ${v.id}`
    );
    // Natural pitch safety invariant — never distort 6 Vietnamese tones!
    assert.ok(v.pitch >= 0.94 && v.pitch <= 1.06, `${v.id} pitch out of natural range: ${v.pitch}`);
    assert.ok(Math.abs(v.fallbackPitchShift) <= 0.03, `${v.id} fallbackPitchShift too aggressive: ${v.fallbackPitchShift}`);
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

test('Vietnamese TTS: number/date/currency normalizer, gender scoring, 6-tone-safe prosody & phonetic hints', () => {
  // Number reading (North linh/nghìn vs South lẻ/ngàn + mốt/tư/lăm)
  assert.equal(numberToVietnameseWords(105, { southStyle: false }), 'một trăm linh năm');
  assert.equal(numberToVietnameseWords(105, { southStyle: true }), 'một trăm lẻ năm');
  assert.equal(numberToVietnameseWords(21), 'hai mươi mốt');
  assert.equal(numberToVietnameseWords(24), 'hai mươi tư');
  assert.equal(numberToVietnameseWords(15), 'mười lăm');
  assert.equal(numberToVietnameseWords(50000, { southStyle: false }), 'năm mươi nghìn');
  assert.equal(numberToVietnameseWords(50000, { southStyle: true }), 'năm mươi ngàn');

  const hnNorm = normalizeVietnameseText('Ngày 22/12/2026 lúc 08:30 tại TP.HCM, TS. Đức mua 50.000đ (25°C, 20%).', 'vi-HN');
  assert.ok(hnNorm.includes('hai mươi hai tháng mười hai năm hai nghìn không trăm hai mươi sáu'), hnNorm);
  assert.ok(hnNorm.includes('tám giờ ba mươi phút'), hnNorm);
  assert.ok(hnNorm.includes('Thành phố Hồ Chí Minh') && hnNorm.includes('Tiến sĩ Đức'), hnNorm);
  assert.ok(hnNorm.includes('năm mươi nghìn đồng') && hnNorm.includes('hai mươi lăm độ Cê') && hnNorm.includes('hai mươi phần trăm'), hnNorm);

  const sgNorm = normalizeVietnameseText('Giá 50.000đ và mã 105.', 'vi-SG');
  assert.ok(sgNorm.includes('năm mươi ngàn đồng') && sgNorm.includes('một trăm lẻ năm'), sgNorm);

  // Voice gender matching: real Microsoft Edge Vietnamese names (WITH diacritics & spaces!)
  const mockVi = [
    { name: 'Google Tiếng Việt', lang: 'vi-VN', localService: false },
    { name: 'Microsoft Hoài My Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', localService: false },
    { name: 'Microsoft Nam Minh Online (Natural) - Vietnamese (Vietnam)', lang: 'vi-VN', localService: false }
  ];
  const pickMale = [...mockVi].sort((a, b) => scoreVietnameseVoice(b, VIETNAMESE_VOICE_PERSONAS.hn_minh_duc) - scoreVietnameseVoice(a, VIETNAMESE_VOICE_PERSONAS.hn_minh_duc))[0];
  const pickFemale = [...mockVi].sort((a, b) => scoreVietnameseVoice(b, VIETNAMESE_VOICE_PERSONAS.hn_ha_linh) - scoreVietnameseVoice(a, VIETNAMESE_VOICE_PERSONAS.hn_ha_linh))[0];
  assert.ok(pickMale.name.includes('Nam Minh'));
  assert.ok(pickFemale.name.includes('Hoài My'));

  // 6-tone-safe prosody plan & semantic classification
  const viPlan = buildProsodyPlan(
    'Vì sao bạn học ngoại ngữ? Bạn có thích nghe không? Hãy kiên trì mỗi ngày nhé! Tuyệt vời quá!',
    { lang: 'vi', region: 'vi-HN', persona: VIETNAMESE_VOICE_PERSONAS.hn_minh_duc, basePitch: 1.0, baseRate: 0.92, expressive: true }
  );
  assert.equal(viPlan.length, 4);
  assert.equal(viPlan[0].kind, 'wh_question');
  assert.equal(viPlan[1].kind, 'yesno_question');
  assert.equal(viPlan[2].kind, 'polite_guidance');
  assert.equal(viPlan[3].kind, 'exclamation');
  for (const step of viPlan) {
    assert.ok(Math.abs(step.pitch - 1.0) <= 0.045, `Vietnamese pitch shift exceeded 6-tone-safe cap: ${step.pitch}`);
  }

  const hints = analyzePhoneticAndToneHints('TS. Minh chia sẻ: nghỉ và nghĩ khác nhau ở 25°C đúng không?', { lang: 'vi', region: 'vi-HN' });
  assert.ok(hints.some((h) => h.tag.includes('Hỏi – Ngã')));
  assert.ok(hints.some((h) => h.tag.includes('Chuẩn hóa số')));
  assert.ok(hints.some((h) => h.tag.includes('câu hỏi')));

  // Loanwords, short dates, fractions, speed units & syllable phonetic decomposition
  const techNorm = normalizeVietnameseText('Ngày 22/12 xem YouTube qua Wi-Fi tốc độ 60km/h, giảm 1/2 còn 2tr.', 'vi-HN');
  assert.ok(techNorm.includes('hai mươi hai tháng mười hai'), techNorm);
  assert.ok(techNorm.includes('diu túp') && techNorm.includes('oai phai'), techNorm);
  assert.ok(techNorm.includes('ki-lô-mét trên giờ') && techNorm.includes('một phần hai') && techNorm.includes('hai triệu đồng'), techNorm);

  const sy = analyzeVietnameseSyllable('nghiêng', 'vi-HN');
  assert.equal(sy.initial, 'ngh');
  assert.equal(sy.nucleus, 'iê');
  assert.equal(sy.coda, 'ng');
  assert.equal(sy.toneId, 'ngang');
  const syNga = analyzeVietnameseSyllable('mã', 'vi-HN');
  assert.equal(syNga.toneId, 'nga');
  assert.ok(syNga.tip.includes('ngắt') || syNga.tip.includes('Ngắt'));
  assert.ok(decomposeVietnamesePhonetics('Hôm nay học rất vui', 'vi-HN').length === 5);

  // Local AI MMS-TTS-VIE WAV encoder produces valid RIFF/WAVE 16kHz mono PCM header
  const fakeSamples = new Float32Array(1600);
  for (let i = 0; i < fakeSamples.length; i += 1) fakeSamples[i] = Math.sin(i * 0.1) * 0.4;
  const wavBlob = encodeFloat32ToWavBlob(fakeSamples, 16000);
  assert.equal(wavBlob.type, 'audio/wav');
  assert.equal(wavBlob.size, 44 + 1600 * 2);
});

test('Vietnamese TTS is wired end-to-end across bilingual helpers, roadmap, dictionary, video academy & Voice Studio buttons', () => {
  const speechSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  assert.match(speechSrc, /export async function speakBilingualWord[\s\S]*?options\.bilingual && meaningVi[\s\S]*?lang: 'vi'/);
  assert.match(speechSrc, /export async function speakChineseWord\(hanzi, meaningVi = ''[\s\S]*?options\.bilingual && viText[\s\S]*?lang: 'vi'/);

  const pathSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Detailed6LevelPathPage.jsx'), 'utf8');
  assert.ok(pathSrc.includes('speakVietnamese(track.title)'), 'Detailed6LevelPathPage must speak Vietnamese track titles via speakVietnamese');

  const dictSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/BilingualDictionaryModal.jsx'), 'utf8');
  assert.ok(dictSrc.includes("else if (lang === 'vi')") && dictSrc.includes('speakVietnamese(detail.meaning)'), 'BilingualDictionaryModal must route vi lookups & meaning button to speakVietnamese');

  const videoSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/BilingualVideoAcademyPage.jsx'), 'utf8');
  assert.ok(videoSrc.includes('speakBilingualWord({ word: text, meaning }, { bilingual: true })'), 'BilingualVideoAcademyPage must pass bilingual: true');

  const vocabSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/FullSystemVocabularyView.jsx'), 'utf8');
  assert.ok(vocabSrc.includes('speakVietnamese(item.meaning)') && vocabSrc.includes('speakVietnamese(activeSpotlight.meaning)'));

  const zhDictSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/ChineseDictionaryPage.jsx'), 'utf8');
  assert.ok(zhDictSrc.includes('speakVietnamese(selectedEntry.meaning)'));

  const headerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Header.jsx'), 'utf8');
  assert.ok(headerSrc.includes("setVoiceStudioTab('vi')"), 'Header quick audio popup must offer 1-click Vietnamese Voice Studio button');

  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/NativeVoiceStudioModal.jsx'), 'utf8');
  assert.ok(studioSrc.includes('isViAiBusy') && studioSrc.includes('viBusyLabel'), 'NativeVoiceStudioModal must show live download/synthesis feedback on Play buttons');
  assert.ok(studioSrc.includes('setViAiStatus(getVietnameseLocalAiStatus())'), 'NativeVoiceStudioModal must sync AI status on reopen');

  // MMS-TTS-VIE sanitizer eliminates all out-of-vocab chars (digits, f/w/j/z, punctuation) -> ZERO <unk>
  const cleaned = sanitizeForMmsVie('Chương 1: S + V + O = 100% (Wi-Fi, file, jazz)!');
  assert.ok(!/[0-9fwjz+=%.,!?:;()]/i.test(cleaned), `Out-of-vocab token remained: ${cleaned}`);
  assert.ok(cleaned.includes('cộng') && cleaned.includes('bằng') && cleaned.includes('phần trăm'), cleaned);

  // Fast breath-clause splitter keeps every clause short for quick time-to-first-audio
  const longVi = 'Hôm nay trời rất đẹp, chúng ta cùng luyện phát âm tiếng Việt chuẩn sáu thanh điệu, rồi đọc thêm ví dụ tiếng Anh và tiếng Trung để ghi nhớ thật lâu nhé!';
  const clauses = splitVietnameseForFastLocalTts(longVi, 68);
  assert.ok(clauses.length >= 2, `Expected multi-clause split, got ${clauses.length}`);
  for (const c of clauses) {
    assert.ok(c.length <= 82, `Clause too long for fast WASM synthesis (${c.length}): ${c}`);
  }

  // Same-origin strict-allowlisted model proxy wired in Worker, Express, client & global status pill
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');
  const localTtsSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/vietnameseLocalTts.js'), 'utf8');
  const appSrc = fs.readFileSync(path.join(ROOT, 'client/src/App.jsx'), 'utf8');
  assert.ok(workerSrc.includes("'/api/v1/tts-model/'") && workerSrc.includes('ALLOWED_VI_TTS_MODEL_FILES'), 'Worker must expose strict-allowlisted /api/v1/tts-model/ proxy');
  assert.ok(serverSrc.includes('/api/v1/tts-model/Xenova/mms-tts-vie/resolve/main'), 'Express must expose matching /api/v1/tts-model/ proxy');
  assert.ok(localTtsSrc.includes('/api/v1/tts-model/') && localTtsSrc.includes('resolveBestRemoteHost'), 'vietnameseLocalTts must prefer same-origin proxy before HF');
  assert.ok(localTtsSrc.includes('vietnameseTtsWorker.js') && fs.existsSync(path.join(ROOT, 'client/src/workers/vietnameseTtsWorker.js')), 'Vietnamese Neural TTS must run in a background Web Worker for zero main-thread freeze');
  assert.ok(appSrc.includes('<VietnameseTtsStatusPill />'), 'App must mount global VietnameseTtsStatusPill');

  // Performance regression guards: isolate icon maps from 2.4MB dictionaries & prevent scroll/hover jank
  const viteSrc = fs.readFileSync(path.join(ROOT, 'client/vite.config.js'), 'utf8');
  assert.ok(viteSrc.includes("return 'vocab-icons'"), 'vite.config.js must isolate vocabIcons/fluent3dEmojiMap into vocab-icons chunk');
  assert.ok(viteSrc.includes("format: 'es'"), 'vite.config.js must emit ES module workers');

  const cssSrc = fs.readFileSync(path.join(ROOT, 'client/src/index.css'), 'utf8');
  assert.ok(cssSrc.includes('content-visibility: auto') && cssSrc.includes('.vocab-card-perf'), 'vocab-card-perf must enable content-visibility: auto');
  assert.ok(!/\.vocab-smart-icon img\s*\{[^}]*drop-shadow/i.test(cssSrc), 'vocab-smart-icon img must not apply idle filter: drop-shadow across 24+ cards');

  const motionSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/Global3DMotionEngine.jsx'), 'utf8');
  assert.ok(motionSrc.includes('card.style.transform =') && !motionSrc.includes("setProperty('--rx'"), 'Global3DMotionEngine must use direct compositor transform instead of inherited --rx/--ry');

  const htmlSrc = fs.readFileSync(path.join(ROOT, 'client/index.html'), 'utf8');
  assert.ok(!htmlSrc.includes('Noto+Sans+SC'), 'index.html must not load 488KB 404-rule Noto Sans SC webfont CSS on boot');
});

test('Studio Master Pro V30.0: 7-stage Web Audio DSP presets, persona DNA, all 8 ZH Cloud mappings, live spectrum & Mixer Pro UI', () => {
  // 1. All 7 Broadcast Mastering Presets valid & clamped safely (incl. v136 flagship studio_bilingual_hd)
  const presets = Object.values(STUDIO_MASTERING_PRESETS);
  assert.equal(presets.length, 7);
  for (const pr of presets) {
    assert.ok(pr.id && pr.title && pr.shortTitle && pr.micModel && pr.params, `Incomplete preset ${pr.id}`);
    const clamped = clampMasteringConfig({ studioPreset: pr.id, ...pr.params });
    assert.equal(clamped.studioPreset, pr.id);
    assert.ok(clamped.studioBassDb >= -6 && clamped.studioBassDb <= 6);
    assert.ok(clamped.studioPresenceDb >= -4 && clamped.studioPresenceDb <= 6);
    assert.ok(clamped.studioAirDb >= -4 && clamped.studioAirDb <= 5);
    assert.ok(clamped.studioDeEsser >= 0 && clamped.studioDeEsser <= 1);
    assert.ok(clamped.studioCompression >= 0 && clamped.studioCompression <= 1);
    assert.ok(clamped.studioRoomAmbience >= 0 && clamped.studioRoomAmbience <= 0.35);
  }
  assert.equal(DEFAULT_STUDIO_MASTERING.studioPreset, 'studio_bilingual_hd');
  assert.equal(DEFAULT_VOICE_SETTINGS.studioPreset, 'studio_bilingual_hd');
  assert.equal(isStudioMasteringTransparent({ studioPreset: 'pure_raw', ...STUDIO_MASTERING_PRESETS.pure_raw.params }), true, 'pure_raw preset must remain 100% transparent straight-wire');
  assert.equal(DEFAULT_STUDIO_MASTERING.studioRoomAmbience, 0);

  // Every optional preset must stay musical & gentle (never harsh > 2dB EQ or loud bathroom reverb!)
  for (const pr of presets) {
    assert.ok(Math.abs(pr.params.studioBassDb) <= 2.0, `${pr.id} bass too heavy: ${pr.params.studioBassDb}`);
    assert.ok(Math.abs(pr.params.studioPresenceDb) <= 2.0, `${pr.id} presence too harsh: ${pr.params.studioPresenceDb}`);
    assert.ok(pr.params.studioRoomAmbience <= 0.08, `${pr.id} room reverb too loud: ${pr.params.studioRoomAmbience}`);
  }

  // ConvolverNode must strictly disable auto-normalization so quiet impulse never turns into metallic noise
  const masteringSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/studioAudioMastering.js'), 'utf8');
  assert.ok(masteringSrc.includes('convolver.normalize = false'), 'ConvolverNode must set normalize = false to prevent metallic white-noise reverb');

  // Extreme out-of-range values clamp safely (protecting ears & avoiding distortion)
  const extreme = clampMasteringConfig({
    studioPreset: 'invalid_key',
    studioBassDb: 99,
    studioPresenceDb: -99,
    studioRoomAmbience: 5,
    studioDeEsser: -2
  });
  assert.equal(extreme.studioPreset, 'studio_bilingual_hd');
  assert.equal(extreme.studioBassDb, 6);
  assert.equal(extreme.studioPresenceDb, -4);
  assert.equal(extreme.studioRoomAmbience, 0.35);
  assert.equal(extreme.studioDeEsser, 0);

  // Active vs Bypass summaries
  const activeSummary = getStudioMasteringSummary({ studioPreset: 'bbc_broadcast', studioBypass: false });
  assert.equal(activeSummary.active, true);
  assert.ok(activeSummary.chainTags.includes('HPF 65Hz'));
  const bypassSummary = getStudioMasteringSummary({ studioPreset: 'bbc_broadcast', studioBypass: true });
  assert.equal(bypassSummary.active, false);
  assert.ok(bypassSummary.chainTags.some((t) => t.includes('Thuần Gốc')));

  // Persona EQ acoustic compensation differentiates baritone vs bright soprano
  const zeusEq = computePersonaEqOffset(ENGLISH_VOICE_PERSONAS.en_us_zeus);
  const lunaEq = computePersonaEqOffset(ENGLISH_VOICE_PERSONAS.en_us_luna);
  assert.ok(zeusEq.bass > lunaEq.bass, 'Deep baritone Zeus should receive richer low-end warmth compensation than bright Luna');
  assert.ok(lunaEq.deEss > zeusEq.deEss, 'Bright soprano Luna should receive stronger de-esser compensation');

  // 2. All 27 personas produce valid Studio Acoustic DNA
  const all27 = [
    ...Object.values(ENGLISH_VOICE_PERSONAS),
    ...Object.values(CHINESE_VOICE_PERSONAS),
    ...Object.values(VIETNAMESE_VOICE_PERSONAS)
  ];
  assert.equal(all27.length, 27);
  for (const p of all27) {
    const dna = getPersonaStudioDna(p);
    assert.ok(dna && dna.vocalRegister && dna.f0RangeHz && dna.micCharacter && STUDIO_MASTERING_PRESETS[dna.recommendedPreset], `Missing DNA for ${p.id}`);
  }

  // 3. All 8 Chinese personas map to verified Worker ALLOWED_TTS_VOICES IDs (including zh_hk_hiugaai)
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  for (const zh of Object.values(CHINESE_VOICE_PERSONAS)) {
    const mapped = getAllowedChineseCloudTtsVoice(zh.id);
    assert.ok(mapped && mapped.voiceId, `Missing Chinese Cloud mapping for ${zh.id}`);
    assert.ok(workerSrc.includes(`${mapped.voiceId}: { provider: 'zh_cloud'`), `Worker missing zh_cloud entry for ${mapped.voiceId}`);
  }

  // 4. Multi-speaker audition scripts cover EN, ZH & VI
  assert.equal(STUDIO_AUDITION_SCRIPTS.length, 4);
  for (const sc of STUDIO_AUDITION_SCRIPTS) {
    assert.ok(sc.id && sc.title && Array.isArray(sc.turns) && sc.turns.length === 2);
  }

  // 5. NativeVoiceStudioModal & speech engines are wired end-to-end with zero invalid Tailwind classes
  const studioSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/NativeVoiceStudioModal.jsx'), 'utf8');
  assert.ok(studioSrc.includes('data-studio-pro-modal="true"'));
  assert.ok(studioSrc.includes('data-studio-mastering-strip="true"'));
  assert.ok(studioSrc.includes('data-studio-mixer-console="true"'));
  assert.ok(studioSrc.includes('data-studio-spectrum-meter="true"'));
  assert.ok(studioSrc.includes('PersonaStudioDnaBadge') && studioSrc.includes('handleDownloadLastSample') && studioSrc.includes('saveCustomStudioProfile'));
  assert.ok(!studioSrc.includes('py-0.2'), 'Invalid Tailwind class py-0.2 must not appear in NativeVoiceStudioModal');

  const dspSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/characterAudioDspEngine.js'), 'utf8');
  assert.ok(dspSrc.includes('connectBufferSourceToStudioRack'), 'Chinese WSOLA DSP must route through 7-Stage Studio Mastering Rack');

  const viteSrc = fs.readFileSync(path.join(ROOT, 'client/vite.config.js'), 'utf8');
  assert.ok(viteSrc.includes('studioAudioMastering') && viteSrc.includes('characterAudioDspEngine'), 'Studio DSP engines must be isolated inside speech-engine chunk');
});

test('Crisp bright voices & Strict Finish-Before-Switch Speech Barrier (never cuts off speech mid-sentence)', async () => {
  // 1. Crisp, natural, non-sluggish default speeds across EN/ZH/VI
  assert.ok(DEFAULT_VOICE_SETTINGS.rate >= 1.0 && DEFAULT_VOICE_SETTINGS.rate <= 1.15, `EN default rate should be crisp >= 1.0, got ${DEFAULT_VOICE_SETTINGS.rate}`);
  assert.ok(DEFAULT_VOICE_SETTINGS.zhRate >= 1.0 && DEFAULT_VOICE_SETTINGS.zhRate <= 1.15, `ZH default rate should be crisp >= 1.0, got ${DEFAULT_VOICE_SETTINGS.zhRate}`);
  assert.ok(DEFAULT_VOICE_SETTINGS.viRate >= 1.0 && DEFAULT_VOICE_SETTINGS.viRate <= 1.15, `VI default rate should be crisp >= 1.0, got ${DEFAULT_VOICE_SETTINGS.viRate}`);
  assert.equal(DEFAULT_VOICE_SETTINGS.strictFinishBeforeSwitch, true, 'strictFinishBeforeSwitch must default to true');

  // 2. Character DSP must keep crisp highs (zero muffled negative treble) and brisk natural tempo
  const dspSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/characterAudioDspEngine.js'), 'utf8');
  assert.ok(dspSrc.includes("highPass.type = 'highpass'") && dspSrc.includes('Math.max(-3.4,'), 'characterAudioDspEngine must apply HPF and natural human baritone cap');
  const castSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/dialogueVoiceCastingEngine.js'), 'utf8');
  assert.ok(!/highGainDb:\s*-\d/.test(castSrc), 'dialogueVoiceCastingEngine must never apply muffled negative highGainDb treble cuts');

  // 3. Live behavioral check of scheduleAfterSpeech & waitForSpeechToFinish barrier!
  assert.equal(isSpeechActiveNow(), false);
  const idleRes = await waitForSpeechToFinish({ settleMs: 0 });
  assert.equal(idleRes.completed, true);

  // Mock active window.speechSynthesis.speaking = true -> barrier MUST hold callback until speaking becomes false!
  const prevWin = globalThis.window;
  let mockSpeaking = true;
  globalThis.window = {
    speechSynthesis: {
      get speaking() { return mockSpeaking; },
      pending: false
    }
  };
  try {
    let firedAt = 0;
    let waitingSeen = false;
    const t0 = Date.now();
    const cancel = scheduleAfterSpeech(
      () => { firedAt = Date.now(); },
      {
        minDelayMs: 30,
        settleMs: 40,
        onWaitingStateChange: (w) => { if (w) waitingSeen = true; }
      }
    );
    await new Promise((r) => setTimeout(r, 120));
    assert.equal(firedAt, 0, 'scheduleAfterSpeech must NOT fire callback while speech is still active!');
    assert.equal(waitingSeen, true, 'scheduleAfterSpeech must signal waiting state while speech is playing');

    mockSpeaking = false;
    await new Promise((r) => setTimeout(r, 260));
    assert.ok(firedAt >= t0 + 140, 'scheduleAfterSpeech must fire cleanly right after speech finishes + settleMs');
    cancel();
  } finally {
    globalThis.window = prevWin;
  }

  // 4. Verify Strict Finish-Before-Switch wiring across ALL auto-advancing learning modules
  const guardedFiles = [
    'client/src/components/DailyScenariosStudioPage.jsx',
    'client/src/components/SuperExerciseRunner.jsx',
    'client/src/components/LessonRunnerModal.jsx',
    'client/src/components/HskExamSuite.jsx',
    'client/src/components/Hsk30DailyReviewPanel.jsx',
    'client/src/components/ChineseWritingStudio.jsx',
    'client/src/components/ChineseDictionaryPage.jsx',
    'client/src/components/KidsEnglishDashboard.jsx'
  ];
  for (const rel of guardedFiles) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(src.includes('scheduleAfterSpeech'), `${rel} must use scheduleAfterSpeech so active speech is never cut off`);
  }
  const vocabSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/FullSystemVocabularyView.jsx'), 'utf8');
  assert.ok(vocabSrc.includes('isSpeechActiveNow()'), 'FullSystemVocabularyView autoplay must pause while speech is active');
  const liveSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LiveTopicDialoguePanel.jsx'), 'utf8');
  assert.ok(liveSrc.includes('waitForSpeechToFinish'), 'LiveTopicDialoguePanel must wait for speech completion before waking mic');
  const hskSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/HskExamSuite.jsx'), 'utf8');
  assert.ok(
    hskSrc.includes('examAutoAdvanceTimerRef.current = scheduleAfterSpeech') &&
      !/examAutoAdvanceTimerRef\.current = setTimeout\([\s\S]{0,120}stopSpeaking\(\)/.test(hskSrc),
    'HskExamSuite auto-advance must use scheduleAfterSpeech and never call stopSpeaking() to cut off listening audio'
  );
});

test('Instant Zero-Latency Authentic English Audio Engine & Full-System Game Wiring', () => {
  // 1. Pure English speech sanitizer strips cloze blanks, IPA, emojis, UI tags & VN/POS glosses cleanly
  assert.equal(sanitizeEnglishSpeechText('water /ˈwɔːtə/ (Danh từ)'), 'water');
  assert.equal(sanitizeEnglishSpeechText('🇬🇧 Think like a genius! 🌟'), 'Think like a genius!');
  assert.equal(sanitizeEnglishSpeechText('[Học thuật] Evidence supports this claim.'), 'Evidence supports this claim.');
  assert.equal(sanitizeEnglishSpeechText('I drink ______ every morning.'), 'I drink every morning.');
  assert.equal(sanitizeEnglishSpeechText("Don't give up (v.) — keep going!"), "Don't give up, keep going!");
  assert.equal(sanitizeEnglishSpeechText('Use a/an umbrella 24/7.'), 'Use a/an umbrella 24/7.');

  // 2. Exercise audio plan covers EN MCQ, Cloze, Reverse & isolates Chinese exercises cleanly
  const mcqPlan = getExerciseEnglishAudioPlan({
    lang: 'en',
    mode: 'mcq',
    term: 'water',
    prompt: 'water',
    audioText: 'water',
    sentence: 'I drink fresh water every morning.'
  });
  assert.equal(mcqPlan.isEnglish, true);
  assert.equal(mcqPlan.preText, 'water');
  assert.equal(mcqPlan.postText, 'I drink fresh water every morning.');
  assert.ok(mcqPlan.prefetchTexts.includes('water') && mcqPlan.prefetchTexts.includes('I drink fresh water every morning.'));

  const clozePlan = getExerciseEnglishAudioPlan({
    lang: 'en',
    mode: 'mcq',
    term: 'water',
    prompt: 'I drink ______ every morning.',
    audioText: 'I drink water every morning.',
    sentence: 'I drink water every morning.'
  });
  assert.equal(clozePlan.preText, 'I drink water every morning.');
  assert.ok(!clozePlan.preText.includes('___'));

  const zhPlan = getExerciseEnglishAudioPlan({ lang: 'zh', term: '水', audioText: '水' });
  assert.equal(zhPlan.isEnglish, false);
  assert.equal(zhPlan.preText, '');

  // 3. Expanded LRU RAM cache & Node-safe prefetch API + accent cycling
  assert.equal(typeof speakEnglishInstant, 'function');
  const cacheStats = getEnglishAudioCacheStats();
  assert.ok(cacheStats.max >= 160, `Cloud LRU cache should hold >= 160 entries for lookahead prefetch, got ${cacheStats.max}`);
  const pf = prefetchEnglishAudio(['water', 'water', 'apple /ˈæp.əl/']);
  assert.equal(pf.totalRequested, 2, 'prefetchEnglishAudio should sanitize & deduplicate input texts');

  const accents = [];
  for (let i = 0; i < 4; i += 1) {
    accents.push(cycleEnglishAccent().accent);
  }
  assert.deepEqual(accents, ['UK', 'AU', 'IE', 'US'], 'cycleEnglishAccent must cycle cleanly across all 4 native accents');

  // 4. Full-system game & learning hub instant English wiring verification
  const runnerSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/SuperExerciseRunner.jsx'), 'utf8');
  assert.ok(runnerSrc.includes('speakEnglishInstant') && runnerSrc.includes('prefetchEnglishAudio'), 'SuperExerciseRunner must wire speakEnglishInstant + lookahead prefetch');
  assert.ok(runnerSrc.includes('cycleEnglishAccent'), 'SuperExerciseRunner must provide 1-click native accent switcher');
  assert.ok(!/setTimeout\(\(\)\s*=>\s*\{\s*speakAudio\(/.test(runnerSrc), 'SuperExerciseRunner must NOT delay auto-speak with setTimeout');

  const lessonSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/LessonRunnerModal.jsx'), 'utf8');
  assert.ok(lessonSrc.includes('speakEnglishInstant') && lessonSrc.includes('prefetchEnglishAudio'), 'LessonRunnerModal must prefetch & speak English instantly');
  assert.ok(!/setTimeout\(\(\)\s*=>\s*\{\s*speakWord\(currentWord\.word/.test(lessonSrc), 'LessonRunnerModal must NOT delay auto-speak by 280ms');

  for (const rel of [
    'client/src/utils/gameAudio.js',
    'client/src/components/MemoryMatchGame.jsx',
    'client/src/components/KidsEnglishDashboard.jsx',
    'client/src/components/CoStudyMultiplayerHub.jsx',
    'client/src/components/EnglishTheoryMasterPage.jsx',
    'client/src/components/FullSystemVocabularyView.jsx',
    'client/src/components/games/SuperBrainShowGame.jsx',
    'client/src/components/games/PetSanctuaryGame.jsx',
    'client/src/components/games/MonopolyArenaGame.jsx',
    'client/src/components/games/MonopolyGrandAtlasView.jsx'
  ]) {
    const src = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    assert.ok(
      src.includes('speakEnglishInstant') || src.includes('prefetchGameEnglishAudio') || src.includes('nativeSpeakEnglishInstant'),
      `${rel} must be wired to the instant native English audio engine`
    );
  }
});

test('Automatic Multi-Tier Audio Self-Healing covers WebSpeech stall, frozen AudioContext, Cloud fallback & 1-click recovery pill', () => {
  assert.equal(AUDIO_HEALTH_EVENT, 'kids-audio-health-changed');

  const zhWebPlan = buildAudioRecoveryPlan('zh', 'web_speech');
  assert.deepEqual(zhWebPlan, [
    'web_speech',
    'web_speech_alt_voice',
    'zh_cloud_dsp',
    'zh_cloud_direct_audio',
    'youdao_zh_direct',
    'hard_reset_web_speech'
  ]);

  const zhCloudPlan = buildAudioRecoveryPlan('zh', 'zh_cloud');
  assert.equal(zhCloudPlan[0], 'zh_cloud_dsp');
  assert.equal(zhCloudPlan[1], 'zh_cloud_direct_audio');
  assert.ok(zhCloudPlan.includes('youdao_zh_direct'));

  const enPlan = buildAudioRecoveryPlan('en', 'cloud_neural');
  assert.ok(enPlan.includes('web_speech_alt_voice') && enPlan.includes('youdao_en_direct'));

  const viPlan = buildAudioRecoveryPlan('vi', 'vi_cloud');
  assert.ok(viPlan.includes('vi_local_ai'));

  const before = getAudioHealthSnapshot();
  const healed = resetAudioSubsystemsAndHeal();
  assert.equal(healed.status, 'healed');
  assert.equal(healed.healCount, before.healCount + 1);

  const speechSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/nativeSpeechEngine.js'), 'utf8');
  const dspSrc = fs.readFileSync(path.join(ROOT, 'client/src/services/characterAudioDspEngine.js'), 'utf8');
  const pillSrc = fs.readFileSync(path.join(ROOT, 'client/src/components/VietnameseTtsStatusPill.jsx'), 'utf8');
  const workerSrc = fs.readFileSync(path.join(ROOT, 'worker/index.js'), 'utf8');
  const serverSrc = fs.readFileSync(path.join(ROOT, 'server/src/index.js'), 'utf8');

  // Verify Chromium speechSynthesis race-guard, GC anchor, onstart watchdog & voice quarantine
  assert.ok(speechSrc.includes('activeUtterances') && speechSrc.includes('quarantinedVoiceURIs'));
  assert.ok(speechSrc.includes('webspeech_start_timeout') && speechSrc.includes('lastSynthCancelAt'));
  assert.ok(speechSrc.includes('kids-mic-session-ended') && speechSrc.includes('zh_cloud_direct_audio'));

  // Verify dead/frozen WebAudio AudioContext clock watchdog & auto-recreation
  assert.ok(dspSrc.includes('ensureHealthyAudioContext') && dspSrc.includes('clockWatchdog') && dspSrc.includes('resetCharacterDspAudioContext'));

  // Verify global Auto-Heal Pill stays lazy-decoupled from boot bundle & offers 1-click retry
  assert.ok(!pillSrc.includes("from '../services/nativeSpeechEngine.js'"), 'Status pill must stay lazy-decoupled from boot bundle');
  assert.ok(pillSrc.includes('data-audio-auto-heal-pill="true"') && pillSrc.includes('data-audio-auto-heal-retry-btn="true"'));

  // Verify both Cloudflare Worker and Express local server have Youdao Mandarin backup if Google TTS fails
  assert.ok(workerSrc.includes('dict.youdao.com/dictvoice?audio=') && workerSrc.includes('&le=zh'));
  assert.ok(serverSrc.includes('dict.youdao.com/dictvoice?audio=') && serverSrc.includes('&le=zh'));
});
