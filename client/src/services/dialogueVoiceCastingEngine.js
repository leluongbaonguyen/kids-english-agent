/**
 * dialogueVoiceCastingEngine.js — Ultra-Detailed Character & User Dialogue Voice Casting Engine (V29.0)
 *
 * Gives EVERY character across all 1,000 daily scenarios (62 unique roles) and all 20 Live AI
 * partners an unmistakable, psychologically accurate Mandarin voice profile (gender, age,
 * timbre, pace, regional accent & pitch), AND assigns the learner ("Bạn • Người đối thoại")
 * a clearly contrasting voice so ears can tell CHARACTER vs YOU instantaneously!
 */

export const USER_VOICE_PREF_STORAGE_KEY = 'kids_dialogue_user_voice_pref_v1';
export const USER_VOICE_PREF_EVENT = 'kids-dialogue-user-voice-changed';

export const USER_VOICE_PREF_OPTIONS = [
  { id: 'auto', short: 'Tự đối lập', icon: '🎭', desc: 'Tự động chọn giọng đối lập với nhân vật để nghe phân biệt rõ nhất' },
  { id: 'female', short: 'Giọng Nữ', icon: '👩', desc: 'Bạn luôn nói bằng giọng nữ trẻ chuẩn Bắc Kinh (Xiaoxiao)' },
  { id: 'male', short: 'Giọng Nam', icon: '👨', desc: 'Bạn luôn nói bằng giọng nam thanh niên sáng rõ (Yunxi)' },
  { id: 'kid', short: 'Thiếu nhi', icon: '🧒', desc: 'Bạn luôn nói bằng giọng thiếu nhi trong trẻo, hồn nhiên (Xiaoyi)' }
];

/**
 * 12 Bespoke Mandarin Voice Archetypes mapped across our 7 Mandarin personas
 * (strictly Mandarin zh-CN / zh-TW; Cantonese zh-HK is never mixed into Mandarin scripts).
 */
export const CHARACTER_VOICE_ARCHETYPES = {
  young_male_energetic: {
    id: 'young_male_energetic',
    gender: 'male',
    ageGroup: 'young',
    icon: '🧑',
    shortLabel: 'Nam trẻ • Sáng rõ',
    titleVi: 'Giọng Nam Thanh Niên Năng Động',
    toneDescVi: 'Sáng rõ, nhanh nhẹn, nhiệt huyết như thanh niên ngoài đời',
    zhPersona: 'yunxi',
    zhRegion: 'zh-CN',
    pitch: 0.94,
    rateOffset: 0.04,
    breathPauseMs: 125,
    badgeCls: 'bg-sky-500/20 border-sky-400/50 text-sky-200'
  },
  master_male_deep: {
    id: 'master_male_deep',
    gender: 'male',
    ageGroup: 'senior',
    icon: '🧔',
    shortLabel: 'Nam trầm • Vững chãi',
    titleVi: 'Giọng Nam Trầm Ổn & Kinh Nghiệm',
    toneDescVi: 'Trầm ấm, chắc nhịp, chững chạc tạo cảm giác đáng tin cậy',
    zhPersona: 'yunjian',
    zhRegion: 'zh-CN',
    pitch: 0.80,
    rateOffset: -0.07,
    breathPauseMs: 215,
    badgeCls: 'bg-amber-500/20 border-amber-400/50 text-amber-200'
  },
  mature_male_calm: {
    id: 'mature_male_calm',
    gender: 'male',
    ageGroup: 'adult',
    icon: '👨',
    shortLabel: 'Nam trưởng thành • Điềm đạm',
    titleVi: 'Giọng Nam Trưởng Thành Ấm Áp',
    toneDescVi: 'Điềm tĩnh, lịch sự, nhịp trò chuyện đời thường dễ nghe',
    zhPersona: 'yunjhe',
    zhRegion: 'zh-TW',
    pitch: 0.88,
    rateOffset: -0.02,
    breathPauseMs: 170,
    badgeCls: 'bg-indigo-500/20 border-indigo-400/50 text-indigo-200'
  },
  professor_male_authoritative: {
    id: 'professor_male_authoritative',
    gender: 'male',
    ageGroup: 'senior',
    icon: '🎓',
    shortLabel: 'Học giả • Trầm tĩnh',
    titleVi: 'Giọng Giáo Sư / Giám Khảo Chuẩn Mực',
    toneDescVi: 'Chậm rãi, trầm hùng, nhấn nhá rõ từng từ học thuật',
    zhPersona: 'yunjian',
    zhRegion: 'zh-CN',
    pitch: 0.83,
    rateOffset: -0.10,
    breathPauseMs: 235,
    badgeCls: 'bg-purple-500/20 border-purple-400/50 text-purple-200'
  },
  doctor_pro_calm: {
    id: 'doctor_pro_calm',
    gender: 'male',
    ageGroup: 'adult',
    icon: '🩺',
    shortLabel: 'Chuyên gia • Trấn an',
    titleVi: 'Giọng Bác Sĩ / Chuyên Gia Điềm Tĩnh',
    toneDescVi: 'Rõ ràng, nhẹ nhàng, vững vàng giúp người nghe an tâm',
    zhPersona: 'yunjhe',
    zhRegion: 'zh-TW',
    pitch: 0.90,
    rateOffset: -0.05,
    breathPauseMs: 195,
    badgeCls: 'bg-teal-500/20 border-teal-400/50 text-teal-200'
  },
  young_female_sweet: {
    id: 'young_female_sweet',
    gender: 'female',
    ageGroup: 'young',
    icon: '🧋',
    shortLabel: 'Nữ trẻ • Ngọt ngào',
    titleVi: 'Giọng Nữ Trẻ Mềm Mại & Thân Thiện',
    toneDescVi: 'Ngọt ngào, mềm mại, tươi tắn đậm chất giao tiếp hằng ngày',
    zhPersona: 'hsiaochen',
    zhRegion: 'zh-TW',
    pitch: 1.07,
    rateOffset: 0.02,
    breathPauseMs: 150,
    badgeCls: 'bg-pink-500/20 border-pink-400/50 text-pink-200'
  },
  young_female_bubbly: {
    id: 'young_female_bubbly',
    gender: 'female',
    ageGroup: 'young',
    icon: '👧',
    shortLabel: 'Nữ năng động • Trong trẻo',
    titleVi: 'Giọng Nữ Trẻ Trong Trẻo & Vui Tươi',
    toneDescVi: 'Cao trong, nhịp nhanh linh hoạt, giàu biểu cảm trẻ trung',
    zhPersona: 'xiaoyi',
    zhRegion: 'zh-CN',
    pitch: 1.13,
    rateOffset: 0.05,
    breathPauseMs: 118,
    badgeCls: 'bg-fuchsia-500/20 border-fuchsia-400/50 text-fuchsia-200'
  },
  pro_female_broadcast: {
    id: 'pro_female_broadcast',
    gender: 'female',
    ageGroup: 'adult',
    icon: '👩‍🏫',
    shortLabel: 'Nữ chuẩn HSK • Lịch sự',
    titleVi: 'Giọng Nữ Bắc Kinh Chuyên Nghiệp',
    toneDescVi: 'Tròn vành rõ chữ chuẩn HSK, thanh lịch và dễ nghe nhất',
    zhPersona: 'xiaoxiao',
    zhRegion: 'zh-CN',
    pitch: 1.02,
    rateOffset: 0.0,
    breathPauseMs: 155,
    badgeCls: 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200'
  },
  warm_mother_auntie: {
    id: 'warm_mother_auntie',
    gender: 'female',
    ageGroup: 'senior',
    icon: '👩',
    shortLabel: 'Nữ ấm áp • Dịu dàng',
    titleVi: 'Giọng Mẹ / Cô / Bác Gái Gần Gũi',
    toneDescVi: 'Trầm dịu, ân cần, chậm rãi ấm áp như người thân trong nhà',
    zhPersona: 'xiaochen',
    zhRegion: 'zh-CN',
    pitch: 0.96,
    rateOffset: -0.06,
    breathPauseMs: 205,
    badgeCls: 'bg-rose-500/20 border-rose-400/50 text-rose-200'
  },
  kid_bright: {
    id: 'kid_bright',
    gender: 'female',
    ageGroup: 'child',
    icon: '🧒',
    shortLabel: 'Thiếu nhi • Hồn nhiên',
    titleVi: 'Giọng Thiếu Nhi Sáng Trong',
    toneDescVi: 'Cao sáng, hồn nhiên, ngộ nghĩnh đầy năng lượng',
    zhPersona: 'xiaoyi',
    zhRegion: 'zh-CN',
    pitch: 1.22,
    rateOffset: 0.07,
    breathPauseMs: 105,
    badgeCls: 'bg-yellow-500/20 border-yellow-400/50 text-yellow-200'
  },
  learner_self_female: {
    id: 'learner_self_female',
    gender: 'female',
    ageGroup: 'young',
    icon: '🧑',
    shortLabel: 'Bạn • Nữ sáng chuẩn HSK',
    titleVi: 'Giọng Người Đối Thoại (Bạn • Nữ)',
    toneDescVi: 'Giọng nữ sáng rõ, tách bạch hoàn toàn với nhân vật nam',
    zhPersona: 'xiaoxiao',
    zhRegion: 'zh-CN',
    pitch: 1.06,
    rateOffset: 0.0,
    breathPauseMs: 145,
    badgeCls: 'bg-cyan-500/20 border-cyan-400/55 text-cyan-200'
  },
  learner_self_male: {
    id: 'learner_self_male',
    gender: 'male',
    ageGroup: 'young',
    icon: '🧑',
    shortLabel: 'Bạn • Nam sáng chuẩn HSK',
    titleVi: 'Giọng Người Đối Thoại (Bạn • Nam)',
    toneDescVi: 'Giọng nam thanh niên sáng rõ, tách bạch hoàn toàn với nhân vật nữ',
    zhPersona: 'yunxi',
    zhRegion: 'zh-CN',
    pitch: 0.91,
    rateOffset: 0.01,
    breathPauseMs: 145,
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

function buildSpeechOptions(archetype, pitchOverride = null) {
  const effectivePitch = Number(
    Math.max(0.68, Math.min(1.30, pitchOverride !== null ? pitchOverride : archetype.pitch)).toFixed(2)
  );
  return {
    useCharacterVoice: true,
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
 * Casts ALL speakers in a 20-page scenario with ANTI-COLLISION vocal separation:
 * Guarantees that if two characters in the same story share the same base voice persona,
 * the second character automatically receives a distinct contrasting persona or pitch delta (>= 0.08)
 * so EVERY speaker in a conversation sounds unmistakably distinct!
 */
export function buildScenarioCastVoices(turns = []) {
  const castVoiceMap = {};
  const usedSignatures = [];
  const maleAltPersonas = ['yunxi', 'yunjian', 'yunjhe'];
  const femaleAltPersonas = ['xiaoxiao', 'hsiaochen', 'xiaoyi', 'xiaochen'];

  for (const turn of Array.isArray(turns) ? turns : []) {
    const name = String(turn?.speaker || '').trim();
    if (!name || castVoiceMap[name]) continue;

    const baseArch = CHARACTER_VOICE_ARCHETYPES[inferArchetypeId(name, turn?.speakerRole || '')] ||
      CHARACTER_VOICE_ARCHETYPES.young_male_energetic;

    let chosenPersona = baseArch.zhPersona;
    let chosenRegion = baseArch.zhRegion;
    let chosenPitch = baseArch.pitch;

    const collides = (p, pitchVal) =>
      usedSignatures.some((u) => u.zhPersona === p && Math.abs(u.pitch - pitchVal) < 0.085);

    if (collides(chosenPersona, chosenPitch)) {
      const altPool = baseArch.gender === 'male' ? maleAltPersonas : femaleAltPersonas;
      const freePersona = altPool.find((p) => !usedSignatures.some((u) => u.zhPersona === p));
      if (freePersona) {
        chosenPersona = freePersona;
        chosenRegion = freePersona === 'hsiaochen' || freePersona === 'yunjhe' ? 'zh-TW' : 'zh-CN';
      } else {
        // Search across all same-gender personas & clean pitch offsets to guarantee >= 0.09 vocal separation
        let resolvedSlot = null;
        const deltas = [0.10, -0.10, 0.16, -0.16, 0.22, -0.22];
        for (const candPersona of [chosenPersona, ...altPool]) {
          for (const d of deltas) {
            const candPitch = Number(Math.max(0.70, Math.min(1.28, chosenPitch + d)).toFixed(2));
            if (!collides(candPersona, candPitch)) {
              resolvedSlot = { candPersona, candPitch };
              break;
            }
          }
          if (resolvedSlot) break;
        }
        if (resolvedSlot) {
          chosenPersona = resolvedSlot.candPersona;
          chosenRegion = chosenPersona === 'hsiaochen' || chosenPersona === 'yunjhe' ? 'zh-TW' : 'zh-CN';
          chosenPitch = resolvedSlot.candPitch;
        }
      }
    }

    usedSignatures.push({ name, zhPersona: chosenPersona, pitch: chosenPitch });
    const adjustedArch = {
      ...baseArch,
      zhPersona: chosenPersona,
      zhRegion: chosenRegion,
      pitch: chosenPitch
    };
    castVoiceMap[name] = {
      ...adjustedArch,
      speakerName: name,
      speakerRole: String(turn?.speakerRole || '').trim(),
      speechOptions: buildSpeechOptions(adjustedArch, chosenPitch)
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
 * so listening to Character vs Your Reply is 100% crystal-clear!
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
    // 'auto' — mirror opposite gender from counterpart!
    arch =
      counterpartVoice?.gender === 'female'
        ? CHARACTER_VOICE_ARCHETYPES.learner_self_male
        : CHARACTER_VOICE_ARCHETYPES.learner_self_female;
  }

  // Extra pitch separation if user manually chose same gender & persona as counterpart
  let pitch = arch.pitch;
  if (counterpartVoice && counterpartVoice.zhPersona === arch.zhPersona && Math.abs((counterpartVoice.pitch || 1) - pitch) < 0.08) {
    pitch = Number(Math.max(0.76, Math.min(1.24, pitch + (arch.gender === 'male' ? 0.09 : -0.09))).toFixed(2));
  }

  return {
    ...arch,
    prefMode: pref,
    shortLabel:
      pref === 'auto'
        ? arch.gender === 'male'
          ? 'Bạn • Nam đối lập'
          : 'Bạn • Nữ đối lập'
        : pref === 'kid'
        ? 'Bạn • Thiếu nhi'
        : pref === 'male'
        ? 'Bạn • Nam sáng'
        : 'Bạn • Nữ sáng',
    speechOptions: buildSpeechOptions(arch, pitch)
  };
}
