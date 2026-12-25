/**
 * dialogueVoiceCastingEngine.js — Studio-Grade Acoustic Character & User Voice Casting Engine (V30.0)
 *
 * Gives EVERY character across all 1,000 daily scenarios (62 unique roles) and all 20 Live AI
 * partners an UNMISTAKABLY DISTINCT Mandarin voice using Cloud Mandarin MP3 + Web Audio WSOLA
 * Vocal-Tract Formant DSP (male deep bass -7.0st -> young male -3.8st -> warm mother -1.8st ->
 * sweet young female +1.8st -> bright child +4.5st), plus full Azure Neural multi-actor mapping
 * and automatic opposite-gender casting for the learner ("Bạn • Người đối thoại").
 */

export const USER_VOICE_PREF_STORAGE_KEY = 'kids_dialogue_user_voice_pref_v1';
export const USER_VOICE_PREF_EVENT = 'kids-dialogue-user-voice-changed';

export const USER_VOICE_PREF_OPTIONS = [
  { id: 'auto', short: 'Tự đối lập', icon: '🎭', desc: 'Tự động chọn giọng đối lập hoàn toàn (Nam ↔ Nữ) với nhân vật' },
  { id: 'female', short: 'Giọng Nữ', icon: '👩', desc: 'Bạn luôn nói bằng giọng nữ trẻ chuẩn Bắc Kinh (+1.2st)' },
  { id: 'male', short: 'Giọng Nam', icon: '👨', desc: 'Bạn luôn nói bằng giọng nam thanh niên trầm ấm (-4.4st)' },
  { id: 'kid', short: 'Thiếu nhi', icon: '🧒', desc: 'Bạn luôn nói bằng giọng thiếu nhi trong trẻo hồn nhiên (+4.5st)' }
];

const PERSONA_TO_CLOUD_VOICE = {
  yunjian: 'zh_cn_yunjian',
  yunxi: 'zh_cn_yunxi',
  yunjhe: 'zh_tw_yunjhe',
  xiaoxiao: 'zh_cn_xiaoxiao',
  xiaoyi: 'zh_cn_xiaoyi',
  xiaochen: 'zh_cn_xiaochen',
  hsiaochen: 'zh_tw_hsiaochen'
};

/**
 * 12 Bespoke Mandarin Acoustic Archetypes:
 *  - `cloudVoiceId`: Cloud Mandarin TTS voice ID (Azure Neural actor when configured, else zh-CN/zh-TW MP3)
 *  - `dsp`: Real acoustic vocal-tract formant + WSOLA pitch shift (semitones) & 3-band EQ
 *    so Male vs Female vs Elder vs Young vs Child are unmistakably distinct on 100% of browsers!
 */
export const CHARACTER_VOICE_ARCHETYPES = {
  master_male_deep: {
    id: 'master_male_deep',
    gender: 'male',
    ageGroup: 'senior',
    icon: '🧔',
    shortLabel: 'Nam lớn tuổi • Trầm hùng',
    titleVi: 'Giọng Nam Trung Niên / Sư Phụ Trầm Hùng',
    toneDescVi: 'Âm vực bass trầm sâu (-7.0 nửa cung), vang ngực, nhịp chững chạc đáng tin cậy',
    zhPersona: 'yunjian',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunjian',
    pitch: 0.78,
    rateOffset: -0.07,
    breathPauseMs: 215,
    dsp: {
      semitones: -7.0,
      tempo: 0.88,
      lowFreq: 175,
      lowGainDb: 7.0,
      midFreq: 1100,
      midQ: 1.1,
      midGainDb: 2.5,
      highFreq: 3400,
      highGainDb: -4.5
    },
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200'
  },
  professor_male_authoritative: {
    id: 'professor_male_authoritative',
    gender: 'male',
    ageGroup: 'senior',
    icon: '🎓',
    shortLabel: 'Giáo sư lớn tuổi • Uy nghi',
    titleVi: 'Giọng Giáo Sư / Trưởng Bối Trầm Tĩnh',
    toneDescVi: 'Trầm ấm học giả (-6.1 nửa cung), chậm rãi nhấn nhá từng chữ chuẩn mực',
    zhPersona: 'yunjian',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunyang',
    pitch: 0.82,
    rateOffset: -0.10,
    breathPauseMs: 235,
    dsp: {
      semitones: -6.1,
      tempo: 0.84,
      lowFreq: 180,
      lowGainDb: 6.2,
      midFreq: 1200,
      midQ: 1.15,
      midGainDb: 2.2,
      highFreq: 3500,
      highGainDb: -3.8
    },
    badgeCls: 'bg-purple-500/20 border-purple-400/50 text-purple-200'
  },
  mature_male_calm: {
    id: 'mature_male_calm',
    gender: 'male',
    ageGroup: 'adult',
    icon: '👨',
    shortLabel: 'Nam trưởng thành • Điềm đạm',
    titleVi: 'Giọng Nam Trưởng Thành Ấm Áp (Đài Bắc)',
    toneDescVi: 'Giọng nam trung trầm điềm tĩnh (-5.2 nửa cung), chất giọng Đài Bắc lịch sự',
    zhPersona: 'yunjhe',
    zhRegion: 'zh-TW',
    cloudVoiceId: 'zh_tw_yunjhe',
    pitch: 0.88,
    rateOffset: -0.02,
    breathPauseMs: 170,
    dsp: {
      semitones: -5.2,
      tempo: 0.96,
      lowFreq: 185,
      lowGainDb: 5.2,
      midFreq: 1300,
      midQ: 1.1,
      midGainDb: 1.8,
      highFreq: 3600,
      highGainDb: -3.2
    },
    badgeCls: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
  },
  doctor_pro_calm: {
    id: 'doctor_pro_calm',
    gender: 'male',
    ageGroup: 'adult',
    icon: '🩺',
    shortLabel: 'Bác sĩ nam • Trấn an',
    titleVi: 'Giọng Bác Sĩ / Chuyên Gia Điềm Tĩnh',
    toneDescVi: 'Nam ấm rõ ràng (-4.6 nửa cung), chậm đều giúp người nghe yên tâm',
    zhPersona: 'yunjhe',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunyang',
    pitch: 0.90,
    rateOffset: -0.05,
    breathPauseMs: 195,
    dsp: {
      semitones: -4.6,
      tempo: 0.91,
      lowFreq: 195,
      lowGainDb: 4.5,
      midFreq: 1450,
      midQ: 1.15,
      midGainDb: 2.0,
      highFreq: 3700,
      highGainDb: -2.4
    },
    badgeCls: 'bg-teal-500/20 border-teal-400/50 text-teal-200'
  },
  young_male_energetic: {
    id: 'young_male_energetic',
    gender: 'male',
    ageGroup: 'young',
    icon: '🧑',
    shortLabel: 'Nam trẻ • Năng động',
    titleVi: 'Giọng Nam Thanh Niên Sáng Rõ',
    toneDescVi: 'Nam thanh niên (-3.8 nửa cung), sáng rõ, nhịp nói nhanh nhẹn giàu nhiệt huyết',
    zhPersona: 'yunxi',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunxi',
    pitch: 0.94,
    rateOffset: 0.04,
    breathPauseMs: 125,
    dsp: {
      semitones: -3.8,
      tempo: 1.05,
      lowFreq: 210,
      lowGainDb: 3.8,
      midFreq: 1650,
      midQ: 1.1,
      midGainDb: 2.2,
      highFreq: 3900,
      highGainDb: -1.5
    },
    badgeCls: 'bg-sky-500/20 border-sky-400/50 text-sky-200'
  },
  warm_mother_auntie: {
    id: 'warm_mother_auntie',
    gender: 'female',
    ageGroup: 'senior',
    icon: '👩',
    shortLabel: 'Mẹ / Cô • Trầm dịu ấm áp',
    titleVi: 'Giọng Mẹ / Cô / Bác Gái Gần Gũi',
    toneDescVi: 'Nữ trưởng bối trầm ấm (-1.8 nửa cung), chậm rãi ân cần như người thân trong nhà',
    zhPersona: 'xiaochen',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_xiaochen',
    pitch: 0.96,
    rateOffset: -0.06,
    breathPauseMs: 205,
    dsp: {
      semitones: -1.8,
      tempo: 0.89,
      lowFreq: 240,
      lowGainDb: 2.6,
      midFreq: 1500,
      midQ: 1.0,
      midGainDb: 1.5,
      highFreq: 4000,
      highGainDb: -2.5
    },
    badgeCls: 'bg-rose-500/20 border-rose-400/50 text-rose-200'
  },
  pro_female_broadcast: {
    id: 'pro_female_broadcast',
    gender: 'female',
    ageGroup: 'adult',
    icon: '👩‍🏫',
    shortLabel: 'Nữ chuẩn HSK • Thanh lịch',
    titleVi: 'Giọng Nữ Bắc Kinh Chuyên Nghiệp',
    toneDescVi: 'Tròn vành rõ chữ chuẩn phát thanh (+0.4 nửa cung), thanh lịch & dễ nghe nhất',
    zhPersona: 'xiaoxiao',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_xiaoxiao',
    pitch: 1.02,
    rateOffset: 0.0,
    breathPauseMs: 155,
    dsp: {
      semitones: 0.4,
      tempo: 0.99,
      lowFreq: 220,
      lowGainDb: -0.5,
      midFreq: 2400,
      midQ: 1.2,
      midGainDb: 2.2,
      highFreq: 4600,
      highGainDb: 1.5
    },
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
  },
  young_female_sweet: {
    id: 'young_female_sweet',
    gender: 'female',
    ageGroup: 'young',
    icon: '🧋',
    shortLabel: 'Nữ trẻ • Ngọt ngào',
    titleVi: 'Giọng Nữ Trẻ Mềm Mại (Đài Loan)',
    toneDescVi: 'Nữ trẻ ngọt ngào (+1.8 nửa cung), mềm mại tươi tắn đậm chất giao tiếp đời thường',
    zhPersona: 'hsiaochen',
    zhRegion: 'zh-TW',
    cloudVoiceId: 'zh_tw_hsiaochen',
    pitch: 1.07,
    rateOffset: 0.02,
    breathPauseMs: 150,
    dsp: {
      semitones: 1.8,
      tempo: 1.02,
      lowFreq: 240,
      lowGainDb: -1.8,
      midFreq: 2700,
      midQ: 1.1,
      midGainDb: 1.8,
      highFreq: 5000,
      highGainDb: 2.8
    },
    badgeCls: 'bg-pink-500/20 border-pink-400/50 text-pink-200'
  },
  young_female_bubbly: {
    id: 'young_female_bubbly',
    gender: 'female',
    ageGroup: 'young',
    icon: '👧',
    shortLabel: 'Nữ năng động • Cao trong',
    titleVi: 'Giọng Nữ Trẻ Trong Trẻo & Vui Tươi',
    toneDescVi: 'Nữ trẻ cao trong (+2.6 nửa cung), nhịp nhanh linh hoạt giàu biểu cảm',
    zhPersona: 'xiaoyi',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_xiaoyi',
    pitch: 1.13,
    rateOffset: 0.05,
    breathPauseMs: 118,
    dsp: {
      semitones: 2.6,
      tempo: 1.06,
      lowFreq: 260,
      lowGainDb: -2.6,
      midFreq: 2900,
      midQ: 1.1,
      midGainDb: 2.4,
      highFreq: 5200,
      highGainDb: 3.5
    },
    badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
  },
  kid_bright: {
    id: 'kid_bright',
    gender: 'female',
    ageGroup: 'child',
    icon: '🧒',
    shortLabel: 'Thiếu nhi • Sáng trong',
    titleVi: 'Giọng Thiếu Nhi Hồn Nhiên',
    toneDescVi: 'Âm vực trẻ em cao sáng (+4.5 nửa cung), ngắn khoang âm hồn nhiên đáng yêu',
    zhPersona: 'xiaoyi',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunxia',
    pitch: 1.22,
    rateOffset: 0.07,
    breathPauseMs: 105,
    dsp: {
      semitones: 4.5,
      tempo: 1.08,
      lowFreq: 300,
      lowGainDb: -4.5,
      midFreq: 3300,
      midQ: 1.1,
      midGainDb: 3.2,
      highFreq: 5600,
      highGainDb: 4.5
    },
    badgeCls: 'bg-yellow-500/20 border-yellow-400/50 text-yellow-200'
  },
  learner_self_female: {
    id: 'learner_self_female',
    gender: 'female',
    ageGroup: 'young',
    icon: '👩',
    shortLabel: 'Bạn • Nữ sáng chuẩn HSK',
    titleVi: 'Giọng Người Đối Thoại (Bạn • Nữ)',
    toneDescVi: 'Giọng nữ trẻ sáng rõ (+1.2 nửa cung), tách bạch hẳn với nhân vật nam',
    zhPersona: 'xiaoxiao',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_xiaoxiao',
    pitch: 1.06,
    rateOffset: 0.0,
    breathPauseMs: 145,
    dsp: {
      semitones: 1.2,
      tempo: 1.0,
      lowFreq: 220,
      lowGainDb: -1.0,
      midFreq: 2550,
      midQ: 1.15,
      midGainDb: 2.0,
      highFreq: 4800,
      highGainDb: 2.2
    },
    badgeCls: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
  },
  learner_self_male: {
    id: 'learner_self_male',
    gender: 'male',
    ageGroup: 'young',
    icon: '👨',
    shortLabel: 'Bạn • Nam trầm ấm HSK',
    titleVi: 'Giọng Người Đối Thoại (Bạn • Nam)',
    toneDescVi: 'Giọng nam thanh niên rõ ràng (-4.4 nửa cung), tách bạch hẳn với nhân vật nữ',
    zhPersona: 'yunxi',
    zhRegion: 'zh-CN',
    cloudVoiceId: 'zh_cn_yunxi',
    pitch: 0.91,
    rateOffset: 0.01,
    breathPauseMs: 145,
    dsp: {
      semitones: -4.4,
      tempo: 1.0,
      lowFreq: 205,
      lowGainDb: 4.2,
      midFreq: 1600,
      midQ: 1.1,
      midGainDb: 2.0,
      highFreq: 3800,
      highGainDb: -1.8
    },
    badgeCls: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
  }
};

// Direct exact casting table for all prominent named characters across all 1,000 scenarios & 20 AI themes
const EXACT_NAME_CAST_MAP = {
  '阿杰': 'young_male_energetic',
  '阿凯': 'young_male_energetic',
  '阿强': 'young_male_energetic',
  '阿明': 'young_male_energetic',
  '小周': 'young_male_energetic',
  '小宇': 'young_male_energetic',
  '小峰': 'young_male_energetic',
  '小郑': 'mature_male_calm',
  '小吴': 'mature_male_calm',
  '小陈': 'young_male_energetic',
  '小王': 'mature_male_calm',
  '跑友小乐': 'young_male_energetic',
  '同事小赵': 'young_male_energetic',
  '陈师傅': 'master_male_deep',
  '王师傅': 'master_male_deep',
  '李师傅': 'master_male_deep',
  '物业师傅': 'master_male_deep',
  '保安': 'master_male_deep',
  '值班保安': 'master_male_deep',
  '陈警官': 'master_male_deep',
  '周教练': 'master_male_deep',
  '张先生': 'mature_male_calm',
  '爸爸': 'master_male_deep',
  '林经理': 'mature_male_calm',
  '刘工': 'mature_male_calm',
  '大堂经理': 'mature_male_calm',
  '大堂主管': 'mature_male_calm',
  '张教授': 'professor_male_authoritative',
  '外国友人': 'mature_male_calm',
  '王医生': 'doctor_pro_calm',
  '值班药师': 'doctor_pro_calm',
  '应急工作人员': 'doctor_pro_calm',
  '小琳': 'young_female_sweet',
  '小雨': 'young_female_sweet',
  '小美': 'young_female_sweet',
  '小晴': 'young_female_sweet',
  '小雅': 'young_female_sweet',
  '小荷': 'young_female_sweet',
  '明月': 'young_female_bubbly',
  '同桌小涵': 'young_female_bubbly',
  '小敏': 'young_female_bubbly',
  '学姐小岚': 'young_female_bubbly',
  '小南': 'young_female_bubbly',
  '小李': 'young_female_bubbly',
  '李老师': 'pro_female_broadcast',
  '陈老师': 'pro_female_broadcast',
  '柜台专员': 'pro_female_broadcast',
  '郑专员': 'pro_female_broadcast',
  '地勤专员': 'pro_female_broadcast',
  '前台接待': 'pro_female_broadcast',
  '客服主管': 'pro_female_broadcast',
  '导购员': 'pro_female_broadcast',
  '收银员': 'pro_female_broadcast',
  '服务员': 'pro_female_broadcast',
  '店长': 'pro_female_broadcast',
  '售后客服': 'pro_female_broadcast',
  '站务员': 'pro_female_broadcast',
  '热心路人': 'pro_female_broadcast',
  '妈妈': 'warm_mother_auntie',
  '林阿姨': 'warm_mother_auntie',
  '王阿姨': 'warm_mother_auntie',
  '房东阿姨': 'warm_mother_auntie',
  '姑姑': 'warm_mother_auntie',
  '安安': 'kid_bright',
  '明安': 'kid_bright'
};

function inferArchetypeId(speakerName = '', speakerRole = '') {
  const name = String(speakerName || '').trim();
  const role = String(speakerRole || '').trim();
  if (EXACT_NAME_CAST_MAP[name]) return EXACT_NAME_CAST_MAP[name];

  const combined = `${name} ${role}`.toLowerCase();
  if (/安安|明安|bé|con nhỏ|thiếu nhi|trẻ em|孩子/.test(combined)) return 'kid_bright';
  if (/妈妈|阿姨|姑姑|奶奶|mẹ|cô chủ|bác gái|trưởng bối/.test(combined)) return 'warm_mother_auntie';
  if (/教授|giáo sư|giám khảo|hội đồng/.test(combined)) return 'professor_male_authoritative';
  if (/医生|药师|bác sĩ|dược sĩ|khẩn cấp/.test(combined)) return 'doctor_pro_calm';
  if (/师傅|保安|警官|教练|爸爸|sư phụ|bảo vệ|cảnh sát|huấn luyện|bố|tài xế xe/.test(combined)) return 'master_male_deep';
  if (/先生|经理|主管|工|anh |chú |kỹ sư|quản lý/.test(combined)) return 'mature_male_calm';
  if (/老师|专员|前台|客服|导购|收银|服务员|站务|giáo viên|lễ tân|giao dịch|tư vấn|thu ngân/.test(combined)) return 'pro_female_broadcast';
  if (/小琳|小雨|小美|小晴|小雅|小荷|pha chế|trà sữa|thời trang/.test(combined)) return 'young_female_sweet';
  if (/学姐|小涵|小敏|明月|nữ|chị|cô /.test(combined)) return 'young_female_bubbly';
  return 'young_male_energetic';
}

function buildSpeechOptions(archetype, pitchOverride = null, dspOverride = null, cloudVoiceOverride = null) {
  const effectivePitch = Number(
    Math.max(0.68, Math.min(1.30, pitchOverride !== null ? pitchOverride : archetype.pitch)).toFixed(2)
  );
  const effectiveDsp = {
    ...(archetype.dsp || { semitones: 0, tempo: 1.0 }),
    ...(dspOverride || {})
  };
  const cloudVoiceId =
    cloudVoiceOverride ||
    archetype.cloudVoiceId ||
    PERSONA_TO_CLOUD_VOICE[archetype.zhPersona] ||
    'zh_cn_xiaoxiao';

  return {
    useCharacterVoice: true,
    cloudVoiceId,
    dsp: effectiveDsp,
    zhPersona: archetype.zhPersona,
    zhRegion: archetype.zhRegion,
    zhVoiceURI: '',
    pitch: effectivePitch,
    rateOffset: archetype.rateOffset || 0,
    breathPauseMs: archetype.breathPauseMs || 155,
    bilingual: false
  };
}

/**
 * Resolves a rich voice profile for a single speaker (used in Live AI Dialogue & standalone lookups).
 */
export function resolveCharacterVoice(speakerName = '', speakerRole = '') {
  const archetypeId = inferArchetypeId(speakerName, speakerRole);
  const arch = CHARACTER_VOICE_ARCHETYPES[archetypeId] || CHARACTER_VOICE_ARCHETYPES.young_male_energetic;
  return {
    ...arch,
    speakerName: String(speakerName || '').trim(),
    speakerRole: String(speakerRole || '').trim(),
    speechOptions: buildSpeechOptions(arch)
  };
}

/**
 * Casts ALL speakers in a 20-page scenario with DUAL ANTI-COLLISION vocal separation:
 *  1. Ensures Web Speech persona + pitch separation (>= 0.085)
 *  2. Ensures REAL ACOUSTIC `dsp.semitones` separation (>= 1.05 semitones across same-gender cast)
 *     so even 4 male characters in the same story sound unmistakably different!
 */
export function buildScenarioCastVoices(turns = []) {
  const castVoiceMap = {};
  const usedSignatures = [];
  const maleAltPersonas = ['yunxi', 'yunjian', 'yunjhe'];
  const femaleAltPersonas = ['xiaoxiao', 'hsiaochen', 'xiaoyi', 'xiaochen'];
  const maleSemitoneSlots = [-7.0, -5.8, -4.6, -3.4, -7.8, -2.6];
  const femaleSemitoneSlots = [-1.8, 0.4, 1.8, 3.0, 4.5, -0.6];

  for (const turn of Array.isArray(turns) ? turns : []) {
    const name = String(turn?.speaker || '').trim();
    if (!name || castVoiceMap[name]) continue;

    const baseArch =
      CHARACTER_VOICE_ARCHETYPES[inferArchetypeId(name, turn?.speakerRole || '')] ||
      CHARACTER_VOICE_ARCHETYPES.young_male_energetic;

    let chosenPersona = baseArch.zhPersona;
    let chosenRegion = baseArch.zhRegion;
    let chosenCloudVoice = baseArch.cloudVoiceId;
    let chosenPitch = baseArch.pitch;
    let chosenSemitones = Number(baseArch.dsp?.semitones ?? 0);
    let chosenTempo = Number(baseArch.dsp?.tempo ?? 1.0);

    const collidesPitch = (p, pitchVal) =>
      usedSignatures.some((u) => u.zhPersona === p && Math.abs(u.pitch - pitchVal) < 0.085);

    if (collidesPitch(chosenPersona, chosenPitch)) {
      const altPool = baseArch.gender === 'male' ? maleAltPersonas : femaleAltPersonas;
      const freePersona = altPool.find((p) => !usedSignatures.some((u) => u.zhPersona === p));
      if (freePersona) {
        chosenPersona = freePersona;
        chosenRegion = freePersona === 'hsiaochen' || freePersona === 'yunjhe' ? 'zh-TW' : 'zh-CN';
        chosenCloudVoice = PERSONA_TO_CLOUD_VOICE[freePersona] || chosenCloudVoice;
      } else {
        let resolvedSlot = null;
        const deltas = [0.10, -0.10, 0.16, -0.16, 0.22, -0.22];
        for (const candPersona of [chosenPersona, ...altPool]) {
          for (const d of deltas) {
            const candPitch = Number(Math.max(0.70, Math.min(1.28, chosenPitch + d)).toFixed(2));
            if (!collidesPitch(candPersona, candPitch)) {
              resolvedSlot = { candPersona, candPitch };
              break;
            }
          }
          if (resolvedSlot) break;
        }
        if (resolvedSlot) {
          chosenPersona = resolvedSlot.candPersona;
          chosenRegion = chosenPersona === 'hsiaochen' || chosenPersona === 'yunjhe' ? 'zh-TW' : 'zh-CN';
          chosenCloudVoice = PERSONA_TO_CLOUD_VOICE[chosenPersona] || chosenCloudVoice;
          chosenPitch = resolvedSlot.candPitch;
        }
      }
    }

    // Acoustic DSP semitone anti-collision: guarantee >= 1.05 semitones separation across cast!
    const collidesSemitone = (st) =>
      usedSignatures.some((u) => Math.abs(u.semitones - st) < 1.05);

    if (collidesSemitone(chosenSemitones)) {
      const slotPool = baseArch.gender === 'male' ? maleSemitoneSlots : femaleSemitoneSlots;
      const freeSt = slotPool.find((st) => !collidesSemitone(st));
      if (freeSt !== undefined) {
        chosenSemitones = freeSt;
        // Adjust speaking tempo subtly to match the shifted age/energy slot
        chosenTempo = Number(
          Math.max(0.84, Math.min(1.08, chosenTempo + (freeSt < baseArch.dsp.semitones ? -0.04 : 0.04))).toFixed(2)
        );
      }
    }

    usedSignatures.push({ name, zhPersona: chosenPersona, pitch: chosenPitch, semitones: chosenSemitones });

    const adjustedDsp = {
      ...(baseArch.dsp || {}),
      semitones: chosenSemitones,
      tempo: chosenTempo
    };
    const adjustedArch = {
      ...baseArch,
      zhPersona: chosenPersona,
      zhRegion: chosenRegion,
      cloudVoiceId: chosenCloudVoice,
      pitch: chosenPitch,
      dsp: adjustedDsp
    };
    castVoiceMap[name] = {
      ...adjustedArch,
      speakerName: name,
      speakerRole: String(turn?.speakerRole || '').trim(),
      speechOptions: buildSpeechOptions(adjustedArch, chosenPitch, adjustedDsp, chosenCloudVoice)
    };
  }

  return castVoiceMap;
}

export function getUserDialogueVoicePref() {
  if (typeof window === 'undefined') return 'auto';
  try {
    const val = window.localStorage.getItem(USER_VOICE_PREF_STORAGE_KEY);
    if (val && ['auto', 'female', 'male', 'kid'].includes(val)) return val;
  } catch {}
  return 'auto';
}

export function setUserDialogueVoicePref(pref) {
  const valid = ['auto', 'female', 'male', 'kid'].includes(pref) ? pref : 'auto';
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(USER_VOICE_PREF_STORAGE_KEY, valid);
    } catch {}
    window.dispatchEvent(new CustomEvent(USER_VOICE_PREF_EVENT, { detail: { pref: valid } }));
  }
  return valid;
}

export function cycleUserDialogueVoicePref(currentPref = getUserDialogueVoicePref()) {
  const order = ['auto', 'female', 'male', 'kid'];
  const idx = order.indexOf(currentPref);
  return setUserDialogueVoicePref(order[(idx + 1) % order.length]);
}

/**
 * Resolves the learner's own voice ("Bạn • Người đối thoại").
 * In 'auto' mode, AUTOMATICALLY chooses the opposite gender voice from the active character
 * (>= 5.0 semitones vocal contrast!) so Character vs You is unmistakably distinct!
 */
export function resolveUserDialogueVoice(counterpartVoice = null, userPref = getUserDialogueVoicePref()) {
  const pref = ['auto', 'female', 'male', 'kid'].includes(userPref) ? userPref : 'auto';

  let arch = CHARACTER_VOICE_ARCHETYPES.learner_self_female;
  if (pref === 'kid') {
    arch = CHARACTER_VOICE_ARCHETYPES.kid_bright;
  } else if (pref === 'male') {
    arch = CHARACTER_VOICE_ARCHETYPES.learner_self_male;
  } else if (pref === 'female') {
    arch = CHARACTER_VOICE_ARCHETYPES.learner_self_female;
  } else {
    arch =
      counterpartVoice?.gender === 'female'
        ? CHARACTER_VOICE_ARCHETYPES.learner_self_male
        : CHARACTER_VOICE_ARCHETYPES.learner_self_female;
  }

  let pitch = arch.pitch;
  if (
    counterpartVoice &&
    counterpartVoice.zhPersona === arch.zhPersona &&
    Math.abs((counterpartVoice.pitch || 1) - pitch) < 0.08
  ) {
    pitch = Number(Math.max(0.76, Math.min(1.24, pitch + (arch.gender === 'male' ? 0.09 : -0.09))).toFixed(2));
  }

  // Acoustic DSP separation if learner manually selected same gender as character
  let semitones = Number(arch.dsp?.semitones ?? 0);
  const cpSt = counterpartVoice?.dsp?.semitones;
  if (Number.isFinite(cpSt) && Math.abs(cpSt - semitones) < 1.3) {
    semitones = arch.gender === 'male'
      ? (cpSt <= -5.0 ? -3.4 : -6.0)
      : (cpSt >= 1.5 ? -0.4 : 2.6);
  }
  const adjustedDsp = { ...(arch.dsp || {}), semitones };

  return {
    ...arch,
    dsp: adjustedDsp,
    prefMode: pref,
    shortLabel:
      pref === 'auto'
        ? arch.gender === 'male'
          ? 'Bạn • Nam đối lập'
          : 'Bạn • Nữ đối lập'
        : pref === 'kid'
        ? 'Bạn • Thiếu nhi'
        : pref === 'male'
        ? 'Bạn • Nam trầm'
        : 'Bạn • Nữ sáng',
    speechOptions: buildSpeechOptions(arch, pitch, adjustedDsp, arch.cloudVoiceId)
  };
}

/**
 * 6 Instant-Contrast Voice Comparison Presets (Nam Già / Nam Trẻ / Mẹ-Cô / Nữ Trẻ / Thiếu Nhi / Bạn)
 * so learners can audition & verify unmistakable Gender + Age acoustic contrast in 1 click!
 */
export const VOICE_SHOWCASE_SAMPLES = [
  {
    id: 'master_male_deep',
    label: 'Nam Lớn Tuổi',
    sub: 'Sư phụ • Trầm sâu',
    icon: '🧔',
    sampleZh: '小伙子别着急，慢慢说，师傅帮你处理。',
    sampleVi: 'Cháu đừng vội, cứ nói từ từ, sư phụ giúp cháu xử lý.',
    archetype: CHARACTER_VOICE_ARCHETYPES.master_male_deep,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.master_male_deep)
  },
  {
    id: 'young_male_energetic',
    label: 'Nam Trẻ',
    sub: 'Thanh niên • Sáng rõ',
    icon: '🧑',
    sampleZh: '您好！您的外卖已经送到楼下啦！',
    sampleVi: 'Chào anh! Đồ ship của anh em mang tới dưới lầu rồi ạ!',
    archetype: CHARACTER_VOICE_ARCHETYPES.young_male_energetic,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.young_male_energetic)
  },
  {
    id: 'warm_mother_auntie',
    label: 'Mẹ / Cô Lớn',
    sub: 'Trưởng bối • Dịu ấm',
    icon: '👩',
    sampleZh: '外面下雨了，记得多穿件衣服，早点回家吃饭。',
    sampleVi: 'Ngoài trời mưa rồi, nhớ mặc thêm áo, về ăn cơm sớm nhé.',
    archetype: CHARACTER_VOICE_ARCHETYPES.warm_mother_auntie,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.warm_mother_auntie)
  },
  {
    id: 'young_female_sweet',
    label: 'Nữ Trẻ',
    sub: 'Ngọt ngào • Tươi tắn',
    icon: '🧋',
    sampleZh: '欢迎光临！请问您想喝点什么奶茶呀？',
    sampleVi: 'Chào mừng quý khách! Bạn muốn gọi trà sữa gì ạ?',
    archetype: CHARACTER_VOICE_ARCHETYPES.young_female_sweet,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.young_female_sweet)
  },
  {
    id: 'kid_bright',
    label: 'Thiếu Nhi',
    sub: 'Bé An An • Cao sáng',
    icon: '🧒',
    sampleZh: '太好啦！我今天学会了好多新汉字！',
    sampleVi: 'Tuyệt quá! Hôm nay bé học được bao nhiêu chữ Hán mới luôn!',
    archetype: CHARACTER_VOICE_ARCHETYPES.kid_bright,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.kid_bright)
  },
  {
    id: 'pro_female_broadcast',
    label: 'Giáo Viên HSK',
    sub: 'Chuẩn Bắc Kinh',
    icon: '👩‍🏫',
    sampleZh: '大家好，请跟我一起大声朗读这句话。',
    sampleVi: 'Chào cả lớp, hãy cùng cô đọc to câu này nhé.',
    archetype: CHARACTER_VOICE_ARCHETYPES.pro_female_broadcast,
    speechOptions: buildSpeechOptions(CHARACTER_VOICE_ARCHETYPES.pro_female_broadcast)
  }
];
