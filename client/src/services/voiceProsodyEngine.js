/**
 * voiceProsodyEngine.js
 * Pure, DOM-free phonetic & prosody profiles, regional speaker catalogs,
 * authentic voice matching helpers, and intonation-contour clause planner
 * for English (US/UK/AU/IE), Chinese (zh-CN/zh-TW/zh-SG/zh-HK), and
 * Vietnamese (North/Central/South).
 *
 * Every Cloud Neural English speaker maps to a verified Deepgram Aura-2 / Aura-1
 * model hosted natively on Cloudflare Workers AI (`@cf/deepgram/aura-2-en`,
 * `@cf/deepgram/aura-1`) with its true accent and gender.
 */

export const SPEED_PRESETS = [
  { value: 0.5, label: '0.5x Siêu Chậm', title: 'Rùa Con Tập Đọc', desc: 'Bóc tách từng âm tiết & phụ âm cuối', icon: '🐢', badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40' },
  { value: 0.75, label: '0.75x Chậm Rãi', title: 'Luyện Ngữ Âm Phonics', desc: 'Phù hợp người mới làm quen từ', icon: '🦥', badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40' },
  { value: 0.9, label: '0.9x Chuẩn Học', title: 'Khuyên Dùng Cambridge', desc: 'Tốc độ tối ưu nghe rõ & phản xạ', icon: '🚶', badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-400/40' },
  { value: 1.0, label: '1.0x Bản Ngữ', title: 'Tự Nhiên 100%', desc: 'Nhịp giao tiếp hằng ngày bản xứ', icon: '🏃', badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/40' },
  { value: 1.25, label: '1.25x Siêu Tốc', title: 'Thử Thách Phản Xạ', desc: 'Luyện nghe nhanh & thi đấu', icon: '🚀', badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40' }
];

export const VOLUME_PRESETS = [
  { value: 0.0, label: '0%', title: 'Tắt tiếng', icon: '🔇' },
  { value: 0.25, label: '25%', title: 'Thì thầm', icon: '🔈' },
  { value: 0.5, label: '50%', title: 'Vừa phải', icon: '🔉' },
  { value: 0.75, label: '75%', title: 'Tiêu chuẩn', icon: '🔊' },
  { value: 0.9, label: '90%', title: 'Rõ ràng', icon: '📢' },
  { value: 1.0, label: '100%', title: 'Tối đa HD', icon: '🔥' }
];

export const DELAY_PRESETS = [
  { value: 0, label: '0s', title: 'Đọc ngay lập tức', icon: '⚡' },
  { value: 1000, label: '1s', title: 'Chờ 1 giây', icon: '⏱️' },
  { value: 2000, label: '2s', title: 'Chờ 2 giây', icon: '⏳' },
  { value: 3000, label: '3s', title: 'Chờ 3 giây', icon: '🧘' },
  { value: 5000, label: '5s', title: 'Chờ 5 giây', icon: '🐢' }
];

// ============================================================================
// 1. ENGLISH — 4 AUTHENTIC NATIONAL ACCENTS & 12 DISTINCT SPEAKERS
// ============================================================================

export const ACCENT_PROFILES = {
  US: {
    id: 'US',
    name: 'Anh - Mỹ (General American)',
    shortName: 'Mỹ (US)',
    country: 'Hoa Kỳ',
    flag: '🇺🇸',
    langCode: 'en-US',
    humanVoiceType: 2, // Youdao US
    description: 'Rõ âm /r/ cuối, Flap /ɾ/ mượt, chuẩn TOEFL & giao tiếp toàn cầu',
    defaultPersonaId: 'en_us_thalia',
    phonology: {
      rhoticity: 'Rhotic — cong lưỡi phát âm rõ âm /r/ ở mọi vị trí (car /kɑːr/, water /ˈwɔːɾɚ/)',
      tConsonant: 'Flap /ɾ/ giữa 2 nguyên âm (water → /ˈwɔːɾɚ/, better → /ˈbeɾɚ/)',
      vowelTrait: 'Nguyên âm /æ/ mở rộng (bath /bæθ/, dance /dæns/, can’t /kænt/)',
      intonation: 'Nhịp nhấn – lướt (stress-timed) êm, nối âm mạnh & hạ cuối câu Wh-',
      sampleWords: 'water • better • bath • car • schedule',
      sampleIpa: '/ˈwɔː.ɾɚ/ • /ˈbe.ɾɚ/ • /bæθ/ • /kɑːr/ • /ˈskedʒ.uːl/'
    },
    prosody: {
      rateBias: 0.0,
      whQuestionDrop: -0.055,
      yesNoRise: 0.075,
      statementDrop: -0.05,
      commaRise: 0.025,
      exclamationLift: 0.07,
      commaPauseMs: 120,
      sentencePauseMs: 210
    },
    greetingSample: 'Hey there! Could you pass me a bottle of water? What are we learning today?'
  },
  UK: {
    id: 'UK',
    name: 'Anh - Anh (British RP)',
    shortName: 'Anh (UK)',
    country: 'Vương quốc Anh',
    flag: '🇬🇧',
    langCode: 'en-GB',
    humanVoiceType: 1, // Youdao UK
    description: 'Bật âm /t/ sắc nét, lược /r/ cuối, chuẩn BBC / Oxford / IELTS UK',
    defaultPersonaId: 'en_gb_pandora',
    phonology: {
      rhoticity: 'Non-rhotic — lược /r/ ở cuối từ/trước phụ âm (car /kɑː/, better /ˈbetə/)',
      tConsonant: 'Bật /t/ sắc gọn (water /ˈwɔːtə/, little /ˈlɪtl/)',
      vowelTrait: 'Tách âm TRAP–BATH rõ (bath /bɑːθ/, dance /dɑːns/, class /klɑːs/)',
      intonation: 'Biên độ lên – xuống thanh lịch, nhấn trọng âm rõ ràng chuẩn RP',
      sampleWords: 'water • better • bath • car • schedule',
      sampleIpa: '/ˈwɔː.tə/ • /ˈbe.tə/ • /bɑːθ/ • /kɑː/ • /ˈʃedʒ.uːl/'
    },
    prosody: {
      rateBias: -0.02,
      whQuestionDrop: -0.065,
      yesNoRise: 0.08,
      statementDrop: -0.06,
      commaRise: 0.03,
      exclamationLift: 0.06,
      commaPauseMs: 145,
      sentencePauseMs: 240
    },
    greetingSample: 'Lovely to meet you! Would you care for a cup of tea? What a rather brilliant schedule!'
  },
  AU: {
    id: 'AU',
    name: 'Anh - Úc (Australian)',
    shortName: 'Úc (AU)',
    country: 'Úc',
    flag: '🇦🇺',
    langCode: 'en-AU',
    humanVoiceType: null, // Never fake AU using US Youdao MP3!
    description: 'Non-rhotic mềm, nguyên âm đôi mở đặc trưng, ngữ điệu thân thiện',
    defaultPersonaId: 'en_au_theia',
    phonology: {
      rhoticity: 'Non-rhotic — lược /r/ cuối, kéo nhẹ nguyên âm trước (car /kɐː/)',
      tConsonant: 'Flap /ɾ/ mềm giữa nguyên âm (water /ˈwoːɾə/, city /ˈsɪɾi/)',
      vowelTrait: 'Nguyên âm đôi mở rộng kiểu Úc (day /dæɪ/, mate /mæɪt/, no /nəʉ/)',
      intonation: 'Ấm áp, lên nhẹ cuối vế thân mật (Australian High Rising Terminal)',
      sampleWords: 'water • better • today • car • no worries',
      sampleIpa: '/ˈwoː.ɾə/ • /ˈbe.ɾə/ • /təˈdæɪ/ • /kɐː/ • /nəʉ ˈwɐ.ɹiz/'
    },
    prosody: {
      rateBias: 0.01,
      whQuestionDrop: -0.03,
      yesNoRise: 0.095,
      statementDrop: -0.02,
      commaRise: 0.045,
      exclamationLift: 0.08,
      commaPauseMs: 115,
      sentencePauseMs: 205
    },
    greetingSample: 'G’day! Isn’t it a gorgeous day today? Grab some water and let’s jump right in!'
  },
  IE: {
    id: 'IE',
    name: 'Anh - Ireland (Irish)',
    shortName: 'Ireland (IE)',
    country: 'Ireland',
    flag: '🇮🇪',
    langCode: 'en-IE',
    humanVoiceType: null, // Never fake IE using US/UK Youdao MP3!
    description: 'Rhotic giàu nhạc tính, âm /l/ sáng, ngữ điệu Dublin ấm áp',
    defaultPersonaId: 'en_ie_angus',
    phonology: {
      rhoticity: 'Rhotic rõ nét — giữ /r/ ở cuối từ (car /kɑːr/, morning /ˈmɔːrnɪŋ/)',
      tConsonant: 'Âm /t/ răng mềm (slit-t) ở cuối từ, không cứng như RP',
      vowelTrait: 'Âm /l/ luôn sáng (clear L), nguyên âm /oː/ và /eː/ tròn gọn',
      intonation: 'Giàu nhạc tính uyển chuyển (Irish lilt), lên – xuống mềm mại',
      sampleWords: 'water • thirty • morning • car • grand',
      sampleIpa: '/ˈwɔː.t̪ɚ/ • /ˈt̪ɜːr.t̪i/ • /ˈmɔːr.nɪŋ/ • /kɑːr/ • /ɡɹænd/'
    },
    prosody: {
      rateBias: -0.01,
      whQuestionDrop: -0.04,
      yesNoRise: 0.085,
      statementDrop: -0.035,
      commaRise: 0.04,
      exclamationLift: 0.075,
      commaPauseMs: 130,
      sentencePauseMs: 225
    },
    greetingSample: 'Hello there! Isn’t it grand to see you this morning? What would you like to practice?'
  }
};

export const ENGLISH_VOICE_PERSONAS = {
  // 🇺🇸 US (4 distinct speakers)
  en_us_thalia: {
    id: 'en_us_thalia',
    accent: 'US',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Trưởng thành',
    title: 'Cô Thalia (US)',
    shortTitle: 'Thalia • US',
    badge: 'Chuẩn Mỹ',
    icon: '👩‍🏫',
    desc: 'Nữ Mỹ rõ ràng, tự tin, ấm áp — hợp học từ vựng & giao tiếp chuẩn',
    traitTags: ['Rõ âm cuối', 'Ấm áp', 'Tự tin'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'thalia',
    pitch: 1.03,
    fallbackPitchShift: 0,
    rateOffset: 0.0,
    warmth: 0.65,
    breathPauseMs: 165,
    intonationSpan: 1.05,
    meters: { brightness: 68, pace: 56, expressiveness: 68 },
    signatureLine: 'Hi! I am Thalia. Let’s listen carefully and speak naturally together.',
    keywords: ['jenny', 'aria', 'ava', 'samantha', 'michelle', 'google us english', 'zira']
  },
  en_us_luna: {
    id: 'en_us_luna',
    accent: 'US',
    gender: 'female',
    roleBucket: 'kid',
    ageGroup: 'Trẻ trung',
    title: 'Bạn Luna (US)',
    shortTitle: 'Luna • US',
    badge: 'Tươi sáng',
    icon: '🌟',
    desc: 'Nữ trẻ Mỹ trong trẻo, giàu năng lượng, nhấn nhá sinh động cho bé & kể chuyện',
    traitTags: ['Tươi vui', 'Nhịp nhanh nhẹ', 'Giàu cảm xúc'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'luna',
    pitch: 1.15,
    fallbackPitchShift: 0.08,
    rateOffset: 0.05,
    warmth: 0.4,
    breathPauseMs: 115,
    intonationSpan: 1.32,
    meters: { brightness: 88, pace: 72, expressiveness: 90 },
    signatureLine: 'Whoa! That sounds super fun! Ready to jump into a new adventure?',
    keywords: ['ana', 'emma', 'sara', 'amber', 'ashley', 'nicky', 'monica', 'google us english']
  },
  en_us_athena: {
    id: 'en_us_athena',
    accent: 'US',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Chững chạc',
    title: 'GS. Athena (US)',
    shortTitle: 'Athena • US',
    badge: 'Học thuật',
    icon: '🎓',
    desc: 'Nữ Mỹ chững chạc, điềm đạm, sang trọng — lý tưởng IELTS / TED / thuyết trình',
    traitTags: ['Điềm tĩnh', 'Chậm rãi', 'Chuẩn học thuật'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'athena',
    pitch: 0.96,
    fallbackPitchShift: -0.05,
    rateOffset: -0.05,
    warmth: 0.8,
    breathPauseMs: 215,
    intonationSpan: 0.85,
    meters: { brightness: 50, pace: 40, expressiveness: 52 },
    signatureLine: 'From my perspective, steady daily reading builds lasting clarity.',
    keywords: ['cora', 'elizabeth', 'monica', 'aria', 'victoria', 'samantha', 'kathy']
  },
  en_us_apollo: {
    id: 'en_us_apollo',
    accent: 'US',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Trưởng thành',
    title: 'Thầy Apollo (US)',
    shortTitle: 'Apollo • US',
    badge: 'Nam ấm',
    icon: '👨‍🏫',
    desc: 'Nam Mỹ ấm áp, tự tin, thân thiện — nhấn nhá đời sống cực tự nhiên',
    traitTags: ['Nam tính', 'Tự nhiên', 'Dễ nghe'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'apollo',
    pitch: 0.92,
    fallbackPitchShift: -0.2,
    rateOffset: -0.01,
    warmth: 0.72,
    breathPauseMs: 170,
    intonationSpan: 1.0,
    meters: { brightness: 36, pace: 54, expressiveness: 66 },
    signatureLine: 'Hey! Good to see you. Focus on the rhythm, not just single words.',
    keywords: ['andrew', 'guy', 'brian', 'brandon', 'alex', 'aaron', 'david']
  },
  en_us_zeus: {
    id: 'en_us_zeus',
    accent: 'US',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Trầm sâu',
    title: 'MC Zeus (US)',
    shortTitle: 'Zeus • US',
    badge: 'Siêu trầm',
    icon: '🎙️',
    desc: 'Nam Mỹ trầm sâu, uy lực, nhịp chắc & nghỉ hơi dài kiểu podcast / bản tin',
    traitTags: ['Trầm baritone', 'Uy lực', 'Nhịp chắc'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'zeus',
    pitch: 0.82,
    fallbackPitchShift: -0.26,
    rateOffset: -0.08,
    warmth: 0.92,
    breathPauseMs: 255,
    intonationSpan: 0.72,
    meters: { brightness: 16, pace: 32, expressiveness: 46 },
    signatureLine: 'Welcome back. Every great journey begins with one calm, focused step.',
    keywords: ['christopher', 'steffan', 'eric', 'roger', 'tony', 'mark', 'fred', 'david']
  },

  // 🇬🇧 UK (4 distinct speakers)
  en_gb_pandora: {
    id: 'en_gb_pandora',
    accent: 'UK',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Trưởng thành',
    title: 'Cô Pandora (UK)',
    shortTitle: 'Pandora • UK',
    badge: 'RP Dịu êm',
    icon: '👑',
    desc: 'Nữ Anh RP mượt mà, du dương, nhả âm thanh lịch chuẩn Oxford',
    traitTags: ['Du dương', 'Êm ái', 'Chuẩn RP'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'pandora',
    pitch: 1.02,
    fallbackPitchShift: 0,
    rateOffset: -0.02,
    warmth: 0.72,
    breathPauseMs: 185,
    intonationSpan: 1.12,
    meters: { brightness: 66, pace: 48, expressiveness: 74 },
    signatureLine: 'Good afternoon! Notice how softly we pronounce water and rather in London.',
    keywords: ['sonia', 'libby', 'serena', 'martha', 'google uk english female', 'hazel']
  },
  en_gb_evelyn: {
    id: 'en_gb_evelyn',
    accent: 'UK',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Chững chạc',
    title: 'Cô Evelyn (UK)',
    shortTitle: 'Evelyn • UK',
    badge: 'BBC IELTS',
    icon: '🫖',
    desc: 'Nữ Anh chững chạc, gãy gọn, bật phụ âm sắc nét — hợp luyện IELTS UK',
    traitTags: ['Bật /t/ sắc', 'Trang trọng', 'Gãy gọn'],
    cloudModel: '@cf/deepgram/aura-1',
    cloudSpeaker: 'athena',
    pitch: 0.97,
    fallbackPitchShift: -0.04,
    rateOffset: -0.04,
    warmth: 0.62,
    breathPauseMs: 205,
    intonationSpan: 0.94,
    meters: { brightness: 54, pace: 44, expressiveness: 58 },
    signatureLine: 'Quite right. Precision and clarity make British English truly effortless.',
    keywords: ['maisie', 'kate', 'stephanie', 'bella', 'olivia', 'google uk english female', 'hazel']
  },
  en_gb_draco: {
    id: 'en_gb_draco',
    accent: 'UK',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Trưởng thành',
    title: 'Thầy Draco (UK)',
    shortTitle: 'Draco • UK',
    badge: 'Nam Baritone',
    icon: '🎩',
    desc: 'Nam Anh trầm ấm baritone, thân thiện, kể chuyện đầy cuốn hút',
    traitTags: ['Baritone Anh', 'Kể chuyện', 'Ấm áp'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'draco',
    pitch: 0.9,
    fallbackPitchShift: -0.22,
    rateOffset: -0.04,
    warmth: 0.85,
    breathPauseMs: 210,
    intonationSpan: 1.06,
    meters: { brightness: 28, pace: 44, expressiveness: 70 },
    signatureLine: 'Splendid! Pull up a chair, and let’s explore a charming British story.',
    keywords: ['ryan', 'daniel', 'arthur', 'oliver', 'google uk english male', 'george']
  },
  en_gb_helios: {
    id: 'en_gb_helios',
    accent: 'UK',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Phát thanh',
    title: 'MC Helios (UK)',
    shortTitle: 'Helios • UK',
    badge: 'BBC News',
    icon: '📻',
    desc: 'Nam Anh đĩnh đạc, chuẩn phát thanh viên BBC News, rõ từng âm tiết',
    traitTags: ['Đĩnh đạc', 'Chính xác', 'Phát thanh'],
    cloudModel: '@cf/deepgram/aura-1',
    cloudSpeaker: 'helios',
    pitch: 0.94,
    fallbackPitchShift: -0.18,
    rateOffset: 0.0,
    warmth: 0.58,
    breathPauseMs: 175,
    intonationSpan: 0.82,
    meters: { brightness: 40, pace: 56, expressiveness: 50 },
    signatureLine: 'Here is today’s update: clear diction turns every sentence into music.',
    keywords: ['thomas', 'alfie', 'elliot', 'ethan', 'noah', 'google uk english male', 'george']
  },

  // 🇦🇺 AU (2 distinct speakers)
  en_au_theia: {
    id: 'en_au_theia',
    accent: 'AU',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Trưởng thành',
    title: 'Cô Theia (AU)',
    shortTitle: 'Theia • AU',
    badge: 'Chuẩn Sydney',
    icon: '🦘',
    desc: 'Nữ Úc biểu cảm, lịch thiệp, chân thành với ngữ điệu Sydney tươi tắn',
    traitTags: ['Thân thiện', 'Ngữ điệu Úc', 'Biểu cảm'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'theia',
    pitch: 1.04,
    fallbackPitchShift: 0,
    rateOffset: 0.01,
    warmth: 0.62,
    breathPauseMs: 155,
    intonationSpan: 1.18,
    meters: { brightness: 70, pace: 58, expressiveness: 80 },
    signatureLine: 'No worries at all! Today’s lesson is super relaxed and easy to follow.',
    keywords: ['natasha', 'karen', 'annette', 'carly', 'elsie', 'freya', 'google australian', 'catherine']
  },
  en_au_hyperion: {
    id: 'en_au_hyperion',
    accent: 'AU',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Trưởng thành',
    title: 'Thầy Hyperion (AU)',
    shortTitle: 'Hyperion • AU',
    badge: 'Nam Úc ấm',
    icon: '🏄',
    desc: 'Nam Úc ân cần, ấm áp, đồng cảm — phong cách trò chuyện phỏng vấn tự nhiên',
    traitTags: ['Ân cần', 'Ấm áp', 'Phóng khoáng'],
    cloudModel: '@cf/deepgram/aura-2-en',
    cloudSpeaker: 'hyperion',
    pitch: 0.91,
    fallbackPitchShift: -0.2,
    rateOffset: -0.02,
    warmth: 0.78,
    breathPauseMs: 185,
    intonationSpan: 1.08,
    meters: { brightness: 34, pace: 50, expressiveness: 72 },
    signatureLine: 'G’day mate! Take your time with each phrase — you’re doing brilliantly.',
    keywords: ['william', 'darren', 'duncan', 'ken', 'lee', 'neil', 'tim', 'james']
  },

  // 🇮🇪 IE (1 verified Cloud Neural Irish speaker + 1 browser-only Irish female)
  en_ie_angus: {
    id: 'en_ie_angus',
    accent: 'IE',
    gender: 'male',
    roleBucket: 'male',
    ageGroup: 'Trưởng thành',
    title: 'Thầy Angus (IE)',
    shortTitle: 'Angus • IE',
    badge: 'Dublin thật',
    icon: '☘️',
    desc: 'Nam Ireland giàu nhạc tính, thân thiện, giữ âm /r/ & /l/ sáng chuẩn Dublin',
    traitTags: ['Giàu nhạc tính', 'Chân chất', 'Rhotic IE'],
    cloudModel: '@cf/deepgram/aura-1',
    cloudSpeaker: 'angus',
    pitch: 0.93,
    fallbackPitchShift: -0.2,
    rateOffset: -0.01,
    warmth: 0.74,
    breathPauseMs: 175,
    intonationSpan: 1.16,
    meters: { brightness: 38, pace: 52, expressiveness: 78 },
    signatureLine: 'Ah, lovely morning! Let’s have a grand chat and practice our phrases.',
    keywords: ['connor', 'en-ie', 'irish', 'male']
  },
  en_ie_emily: {
    id: 'en_ie_emily',
    accent: 'IE',
    gender: 'female',
    roleBucket: 'female',
    ageGroup: 'Trưởng thành',
    title: 'Cô Emily (IE • Máy)',
    shortTitle: 'Emily • IE',
    badge: 'Neural máy',
    icon: '🍀',
    desc: 'Nữ Ireland nhẹ nhàng trong trẻo (dùng Microsoft Emily / Apple Moira en-IE trên máy)',
    traitTags: ['Nhẹ nhàng', 'Trong trẻo', 'Cần en-IE máy'],
    cloudModel: null, // Never falsely pass a UK voice as Irish!
    cloudSpeaker: null,
    pitch: 1.04,
    fallbackPitchShift: 0.02,
    rateOffset: -0.02,
    warmth: 0.68,
    breathPauseMs: 170,
    intonationSpan: 1.15,
    meters: { brightness: 68, pace: 48, expressiveness: 74 },
    signatureLine: 'Hello there! What a bright and peaceful morning to learn something new.',
    keywords: ['emily', 'moira', 'en-ie', 'irish', 'female']
  }
};

// Backwards-compatible legacy bucket export
export const VOICE_PERSONAS = {
  female: { id: 'female', title: 'Cô Giáo Truyền Cảm', desc: 'Giọng nữ sáng rõ, ấm áp', icon: '👩‍🏫', pitch: 1.03 },
  male: { id: 'male', title: 'Thầy Giáo Ấm Áp', desc: 'Giọng nam trầm vang, dứt khoát', icon: '👨‍🏫', pitch: 0.91 },
  kid: { id: 'kid', title: 'Bạn Trẻ Tươi Sáng', desc: 'Giọng trẻ trung, giàu năng lượng', icon: '👧', pitch: 1.15 }
};

export const ENGLISH_READING_MODES = {
  natural: { id: 'natural', title: 'Tự Nhiên Chuẩn', desc: 'Ngắt nghỉ & ngữ điệu bản xứ cân bằng', icon: '🎙️', rateMultiplier: 1.0, pauseMultiplier: 1.0, pitchOffset: 0 },
  classroom: { id: 'classroom', title: 'Giảng Bài Rõ Âm', desc: 'Chậm nhẹ 0.88x, tách rõ phụ âm cuối', icon: '📚', rateMultiplier: 0.88, pauseMultiplier: 1.25, pitchOffset: 0 },
  storytelling: { id: 'storytelling', title: 'Kể Chuyện / Podcast', desc: 'Nhịp 0.92x, nghỉ hơi sâu & giàu cảm xúc', icon: '☕', rateMultiplier: 0.92, pauseMultiplier: 1.45, pitchOffset: -0.02 },
  phonics: { id: 'phonics', title: 'Siêu Chậm Phonics', desc: 'Chậm 0.72x giúp nghe từng âm tiết IPA', icon: '🐢', rateMultiplier: 0.72, pauseMultiplier: 1.4, pitchOffset: 0.01 }
};

export const SAMPLE_TEST_WORDS = [
  { word: 'Can you pass me a bottle of water? It tastes much better cold!', emoji: '💧', ipa: 'US /ˈwɔːɾɚ/ vs UK /ˈwɔːtə/', meaning: 'So sánh âm /t/ & /r/' },
  { word: 'She parked the car near the bath house after class.', emoji: '🚗', ipa: 'UK /kɑː, bɑːθ/ vs US /kɑːr, bæθ/', meaning: 'So sánh TRAP–BATH' },
  { word: 'What are you doing tomorrow? Are you coming with us?', emoji: '❓', ipa: 'Wh- xuống vs Yes/No lên', meaning: 'So sánh ngữ điệu câu hỏi' },
  { word: 'butterfly', emoji: '🦋', ipa: '/ˈbʌt.ə.flaɪ/', meaning: 'con bướm' },
  { word: 'schedule', emoji: '📅', ipa: 'US /ˈskedʒ.uːl/ vs UK /ˈʃedʒ.uːl/', meaning: 'lịch trình' }
];

// ============================================================================
// 2. CHINESE — 4 REGIONAL VARIETIES & 8 DISTINCT SPEAKERS (TONAL-SAFE!)
// ============================================================================

export const CHINESE_REGIONS = {
  'zh-CN': {
    id: 'zh-CN',
    name: 'Phổ Thông Bắc Kinh (zh-CN)',
    shortName: 'Bắc Kinh',
    flag: '🇨🇳',
    langCode: 'zh-CN',
    isDistinctDialect: false,
    defaultPersonaId: 'xiaoxiao',
    desc: 'Chuẩn HSK 3.0 • Rõ 4 thanh điệu, phân biệt z/c/s vs zh/ch/sh/r',
    phonology: {
      tones: '4 thanh điệu chuẩn (55 – 35 – 214 – 51) + thanh nhẹ rõ nét',
      retroflex: 'Phân biệt gắt đầu lưỡi thẳng (z/c/s) và uốn lưỡi (zh/ch/sh/r)',
      erhua: 'Có nhi hóa nhẹ (一点儿 yìdiǎnr, 玩儿 wánr)',
      cadence: 'Gãy gọn, dứt khoát, nhấn rõ âm tiết mang nghĩa',
      sampleNote: '四是四，十是十 (sì shì sì, shí shì shí)'
    },
    prosody: { rateBias: 0.0, commaPauseMs: 135, sentencePauseMs: 220, questionLift: 0.018, statementDrop: -0.02 }
  },
  'zh-TW': {
    id: 'zh-TW',
    name: 'Quốc Ngữ Đài Loan (zh-TW)',
    shortName: 'Đài Loan',
    flag: '🇹🇼',
    langCode: 'zh-TW',
    isDistinctDialect: false,
    defaultPersonaId: 'hsiaochen',
    desc: 'Ngữ điệu mềm mại, êm tai, ít uốn lưỡi gắt & ít nhi hóa',
    phonology: {
      tones: '4 thanh điệu êm hơn, thanh 3 thường đọc nửa thanh thấp nhẹ nhàng',
      retroflex: 'Âm zh/ch/sh mềm, ít cong lưỡi mạnh như phương Bắc',
      erhua: 'Hầu như không nhi hóa (一点 yìdiǎn, 那里 nàlǐ)',
      cadence: 'Chậm rãi, uyển chuyển, kéo nhẹ trợ từ cuối câu (啦、喔、呢)',
      sampleNote: '這樣子真的很好吃喔！(Zhèyàngzi zhēnde hěn hǎochī ō!)'
    },
    prosody: { rateBias: -0.04, commaPauseMs: 165, sentencePauseMs: 255, questionLift: 0.022, statementDrop: -0.014 }
  },
  'zh-SG': {
    id: 'zh-SG',
    name: 'Hoa Ngữ Singapore (zh-SG)',
    shortName: 'Singapore',
    flag: '🇸🇬',
    langCode: 'zh-SG',
    isDistinctDialect: false,
    defaultPersonaId: 'xiaoxiao',
    desc: 'Phổ thông hiện đại cân bằng, tách bạch từng âm tiết rõ ràng',
    phonology: {
      tones: '4 thanh rõ ràng, ít đọc lướt thành thanh nhẹ ở cuối từ',
      retroflex: 'Uốn lưỡi vừa phải, dễ nghe với người mới học',
      erhua: 'Không dùng nhi hóa, phát âm nguyên âm cuối đầy đặn',
      cadence: 'Đều nhịp, dứt khoát kiểu giao tiếp thương mại Đông Nam Á',
      sampleNote: '没关系，我们慢慢来。(Méi guānxi, wǒmen mànmàn lái.)'
    },
    prosody: { rateBias: 0.01, commaPauseMs: 125, sentencePauseMs: 205, questionLift: 0.015, statementDrop: -0.016 }
  },
  'zh-HK': {
    id: 'zh-HK',
    name: 'Quảng Đông Hồng Kông (zh-HK)',
    shortName: 'Hồng Kông',
    flag: '🇭🇰',
    langCode: 'zh-HK',
    isDistinctDialect: true,
    defaultPersonaId: 'hiugaai',
    desc: 'Tiếng Quảng Đông (6 thanh điệu — KHÁC Phổ Thông! Cần gói giọng zh-HK)',
    phonology: {
      tones: '6 thanh điệu chính (9 thanh truyền thống) — hoàn toàn khác 4 thanh Phổ Thông',
      retroflex: 'Không có âm uốn lưỡi zh/ch/sh; giữ phụ âm cuối -p, -t, -k, -m',
      erhua: 'Không nhi hóa; đọc bằng ngữ âm Quảng Đông (Jyutping)',
      cadence: 'Sôi nổi, nhịp nhanh gọn, giàu sắc thái biểu cảm',
      sampleNote: '你好嗎？多謝晒！(Néih hóu ma? Dōjeh saai!)'
    },
    prosody: { rateBias: 0.02, commaPauseMs: 115, sentencePauseMs: 195, questionLift: 0.015, statementDrop: -0.015 }
  }
};

export const CHINESE_VOICE_PERSONAS = {
  xiaoxiao: {
    id: 'xiaoxiao',
    region: 'zh-CN',
    gender: 'female',
    title: 'Cô Hiểu Hiểu (Xiaoxiao)',
    shortTitle: 'Xiaoxiao • CN',
    badge: 'Chuẩn HSK',
    icon: '👩‍🏫',
    desc: 'Nữ Bắc Kinh phát thanh viên ấm áp, truyền cảm — chuẩn HSK 3.0 nhất',
    traitTags: ['Ấm áp', 'Chuẩn HSK', 'Phát thanh'],
    pitch: 1.03,
    fallbackPitchShift: 0,
    rateOffset: 0.0,
    breathPauseMs: 155,
    toneStability: 0.9,
    meters: { brightness: 68, pace: 52, expressiveness: 70 },
    signatureLine: '你好！我是晓晓老师，今天我们一起练习标准普通话吧。',
    keywords: ['xiaoxiao', 'xiaoyan', 'tingting', 'ting-ting', 'google 普通话', 'huihui']
  },
  yunxi: {
    id: 'yunxi',
    region: 'zh-CN',
    gender: 'male',
    title: 'Thầy Vân Hy (Yunxi)',
    shortTitle: 'Yunxi • CN',
    badge: 'Nam sáng',
    icon: '👨‍🏫',
    desc: 'Nam thanh niên Bắc Kinh sáng rõ, đối thoại & kể chuyện cực linh hoạt',
    traitTags: ['Trẻ trung', 'Nam sáng', 'Hội thoại'],
    pitch: 0.93,
    fallbackPitchShift: -0.18,
    rateOffset: 0.02,
    breathPauseMs: 140,
    toneStability: 0.92,
    meters: { brightness: 40, pace: 60, expressiveness: 68 },
    signatureLine: '嗨，你好！学中文其实很有意思，跟我一起大声读出来！',
    keywords: ['yunxi', 'yunyang', 'yunhao', 'kangkang', 'sin-ji', 'male']
  },
  xiaoyi: {
    id: 'xiaoyi',
    region: 'zh-CN',
    gender: 'female',
    title: 'Em Tiểu Nghĩa (Xiaoyi)',
    shortTitle: 'Xiaoyi • CN',
    badge: 'Tươi trẻ',
    icon: '👧',
    desc: 'Nữ trẻ trung trong trẻo, nhịp nhanh vui tươi, hào hứng cho học viên nhỏ',
    traitTags: ['Trong trẻo', 'Nhanh nhẹn', 'Vui tươi'],
    pitch: 1.12,
    fallbackPitchShift: 0.09,
    rateOffset: 0.06,
    breathPauseMs: 110,
    toneStability: 0.85,
    meters: { brightness: 86, pace: 74, expressiveness: 86 },
    signatureLine: '太棒啦！你今天的发音比昨天更进步了哦！',
    keywords: ['xiaoyi', 'xiaoshuang', 'xiaoyou', 'xiaomeng', 'yaoyao']
  },
  yunjian: {
    id: 'yunjian',
    region: 'zh-CN',
    gender: 'male',
    title: 'Thầy Vân Kiện (Yunjian)',
    shortTitle: 'Yunjian • CN',
    badge: 'Nam trầm',
    icon: '🎙️',
    desc: 'Nam Bắc Kinh trầm ổn, uy lực, nhịp chậm rõ từng thanh mẫu & thanh điệu',
    traitTags: ['Trầm ổn', 'Uy lực', 'Thuyết minh'],
    pitch: 0.86,
    fallbackPitchShift: -0.24,
    rateOffset: -0.07,
    breathPauseMs: 225,
    toneStability: 0.96,
    meters: { brightness: 20, pace: 34, expressiveness: 48 },
    signatureLine: '欢迎收听。只要每天坚持练习，你的中文一定会越来越好。',
    keywords: ['yunjian', 'yunfeng', 'yunye', 'yunze', 'yunyang', 'kangkang']
  },
  xiaochen: {
    id: 'xiaochen',
    region: 'zh-CN',
    gender: 'female',
    title: 'Chị Hiểu Thần (Xiaochen)',
    shortTitle: 'Xiaochen • CN',
    badge: 'Dịu êm',
    icon: '🌙',
    desc: 'Nữ Bắc Kinh dịu dàng, chậm rãi, nghỉ hơi sâu — hợp nghe truyện & podcast đêm',
    traitTags: ['Dịu dàng', 'Chậm rãi', 'Kể chuyện'],
    pitch: 0.99,
    fallbackPitchShift: -0.04,
    rateOffset: -0.06,
    breathPauseMs: 220,
    toneStability: 0.94,
    meters: { brightness: 54, pace: 36, expressiveness: 62 },
    signatureLine: '慢慢来，不用着急，听着故事学中文是最轻松的。',
    keywords: ['xiaochen', 'xiaohan', 'xiaorui', 'xiaoqiu', 'xiaoxuan', 'lili']
  },
  hsiaochen: {
    id: 'hsiaochen',
    region: 'zh-TW',
    gender: 'female',
    title: 'Cô Hiểu Trăn (HsiaoChen)',
    shortTitle: 'HsiaoChen • TW',
    badge: 'Đài Loan',
    icon: '🧋',
    desc: 'Nữ Đài Loan ngọt ngào, mềm mại, êm tai chuẩn Quốc Ngữ zh-TW',
    traitTags: ['Ngọt ngào', 'Mềm mại', 'Chuẩn zh-TW'],
    pitch: 1.04,
    fallbackPitchShift: 0.02,
    rateOffset: -0.03,
    breathPauseMs: 175,
    toneStability: 0.9,
    meters: { brightness: 72, pace: 46, expressiveness: 76 },
    signatureLine: '哈囉！歡迎來到台灣華語課堂，我們一起輕鬆練習喔！',
    keywords: ['hsiaochen', 'hsiaoyu', 'mei-jia', 'meijia', 'hanhan', 'yating', 'google 國語']
  },
  yunjhe: {
    id: 'yunjhe',
    region: 'zh-TW',
    gender: 'male',
    title: 'Thầy Doãn Triết (YunJhe)',
    shortTitle: 'YunJhe • TW',
    badge: 'Nam Đài Loan',
    icon: '🍵',
    desc: 'Nam Đài Loan điềm đạm, ấm áp, nhịp trò chuyện nhẹ nhàng dễ gần',
    traitTags: ['Điềm đạm', 'Ấm áp', 'Chuẩn zh-TW'],
    pitch: 0.92,
    fallbackPitchShift: -0.19,
    rateOffset: -0.04,
    breathPauseMs: 185,
    toneStability: 0.93,
    meters: { brightness: 36, pace: 44, expressiveness: 60 },
    signatureLine: '你好，今天的節奏放慢一點，聽清楚每一個聲調吧。',
    keywords: ['yunjhe', 'zhiwei', 'danny', 'tw', 'male']
  },
  hiugaai: {
    id: 'hiugaai',
    region: 'zh-HK',
    gender: 'female',
    title: 'Cô Hiểu Giai (HiuGaai)',
    shortTitle: 'HiuGaai • HK',
    badge: 'Quảng Đông',
    icon: '🏙️',
    desc: 'Nữ Quảng Đông Hồng Kông tự nhiên (cần gói giọng zh-HK/yue trên trình duyệt)',
    traitTags: ['Quảng Đông', '6 thanh điệu', 'Cần zh-HK'],
    pitch: 1.02,
    fallbackPitchShift: 0,
    rateOffset: 0.02,
    breathPauseMs: 130,
    toneStability: 0.95,
    meters: { brightness: 66, pace: 62, expressiveness: 72 },
    signatureLine: '你好呀！歡迎一齊練習地道廣東話！',
    keywords: ['hiugaai', 'hiumaan', 'wanlung', 'sinji', 'tracy', 'google 粵語']
  }
};

export const CHINESE_READING_MODES = {
  natural: { id: 'natural', title: 'Tự Nhiên Diễn Cảm', desc: 'Ngắt nghỉ theo dấu câu (，。？！), bảo toàn 4 thanh điệu', icon: '🎙️' },
  char_by_char: { id: 'char_by_char', title: 'Siêu Chi Tiết Từng Chữ', desc: 'Đọc cả từ → Tách chậm từng Hán tự → Đọc lại hoàn chỉnh', icon: '🧩' },
  shadowing_3x: { id: 'shadowing_3x', title: 'Shadowing 3 Tốc Độ', desc: 'Chậm 0.60x → Vừa 0.85x → Chuẩn 1.05x khắc sâu thanh điệu', icon: '🔁' }
};

export const CHINESE_SAMPLE_PHRASES = [
  { zh: '你好！很高兴认识你！', pinyin: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ!', vi: 'Chào bạn! Rất vui được làm quen!', icon: '👋' },
  { zh: '四是四，十是十，十四是十四。', pinyin: 'Sì shì sì, shí shì shí, shísì shì shísì.', vi: 'Phân biệt s/sh (Bắc Kinh vs Đài Loan)', icon: '🎯' },
  { zh: '妈，麻，马，骂。今天我们学习四个声调。', pinyin: 'mā, má, mǎ, mà.', vi: 'Kiểm tra độ chuẩn 4 thanh điệu', icon: '🎵' },
  { zh: '请问，坐高铁去北京需要多长时间？', pinyin: 'Qǐngwèn, zuò gāotiě qù Běijīng xūyào duōcháng shíjiān?', vi: 'Xin hỏi đi tàu cao tốc tới Bắc Kinh mất bao lâu?', icon: '🚅' },
  { zh: '只要坚持每天练习，就一定能考过HSK！', pinyin: 'Zhǐyào jiānchí měitiān liànxí, jiù yídìng néng kǎoguò HSK!', vi: 'Chỉ cần kiên trì mỗi ngày sẽ đỗ HSK!', icon: '🏆' }
];

// ============================================================================
// 3. VIETNAMESE — 3 REGIONS & 7 DISTINCT SPEAKERS
// ============================================================================

export const VIETNAMESE_REGIONS = {
  north: {
    id: 'north',
    name: 'Miền Bắc — Hà Nội',
    shortName: 'Hà Nội',
    flag: '🏛️',
    desc: 'Chuẩn đủ 6 thanh điệu (rõ hỏi/ngã), tròn vành rõ chữ',
    phonology: {
      tones: 'Phân biệt đủ 6 thanh điệu: ngang, huyền, sắc, hỏi, ngã (có tắc thanh hầu), nặng',
      consonants: 'Đọc dứt khoát phụ âm cuối -n/-ng, -t/-c; rõ âm v-, g-, kh-',
      cadence: 'Điềm đạm, chắc nhịp, hạ giọng êm cuối câu trần thuật'
    }
  },
  central: {
    id: 'central',
    name: 'Miền Trung — Huế / Đà Nẵng',
    shortName: 'Miền Trung',
    flag: '🏮',
    desc: 'Nhịp sâu lắng, chậm rãi, tình cảm (phụ thuộc gói giọng máy)',
    phonology: {
      tones: 'Âm vực trầm sâu hơn, nhiều sắc thái thanh hỏi/nặng',
      consonants: 'Nhấn chắc phụ âm đầu tr-, s-, r-',
      cadence: 'Chậm rãi, mềm sâu, ngân nhẹ cuối câu'
    }
  },
  south: {
    id: 'south',
    name: 'Miền Nam — Sài Gòn',
    shortName: 'Sài Gòn',
    flag: '🌴',
    desc: 'Ngọt ngào, phóng khoáng, thân mật (ưu tiên Apple Linh trên iOS/Mac)',
    phonology: {
      tones: 'Thanh hỏi và ngã hòa dịu nhẹ, ngữ điệu mềm mở',
      consonants: 'Âm v- đọc mềm, phân biệt rõ r-, tr-, s- khi đọc chuẩn',
      cadence: 'Cởi mở, gần gũi, lên nhẹ cuối tiểu từ (nha, nè, nghen)'
    }
  }
};

export const VIETNAMESE_VOICE_PERSONAS = {
  hanoi_male_warm: {
    id: 'hanoi_male_warm',
    gender: 'male',
    regionId: 'north',
    region: 'Hà Nội',
    badge: 'Khuyên dùng',
    title: 'Anh Minh — Trai Hà Nội Trầm Ấm',
    shortTitle: 'Anh Minh (Hà Nội)',
    desc: 'Nam Hà Nội trưởng thành, trầm ấm, điềm đạm, nhả chữ tròn vành rõ nghĩa',
    traitTags: ['Trầm ấm', 'Chuẩn 6 thanh', 'Điềm đạm'],
    icon: '🎙️',
    pitch: 0.94,
    fallbackPitchShift: -0.18,
    rate: 0.9,
    warmth: 0.85,
    breathPauseMs: 170,
    endDrop: -0.045,
    intonationSpan: 0.95,
    meters: { brightness: 34, pace: 48, expressiveness: 62 },
    signatureLine: 'Chào em, Hà Nội hôm nay thật dịu nhẹ. Cố gắng thêm một chút thôi nhé.',
    keywords: ['namminh', 'nam minh', 'vi-vn-namminh', 'microsoft an', 'an online', 'an - vietnamese', 'wavenet-d', 'wavenet-b', 'neural2-d', 'standard-d', 'standard-b', 'vi-vn-x-gft', 'male', 'man']
  },
  hanoi_male_radio: {
    id: 'hanoi_male_radio',
    gender: 'male',
    regionId: 'north',
    region: 'Hà Nội',
    badge: 'Siêu trầm',
    title: 'MC Tuấn — Radio Đêm Hà Nội',
    shortTitle: 'MC Tuấn (Radio)',
    desc: 'Âm sắc trầm sâu lắng, nhịp chậm rãi & ngắt hơi êm như phát thanh viên đêm',
    traitTags: ['Siêu trầm', 'Podcast đêm', 'Nghỉ hơi sâu'],
    icon: '🌙',
    pitch: 0.85,
    fallbackPitchShift: -0.24,
    rate: 0.82,
    warmth: 0.95,
    breathPauseMs: 255,
    endDrop: -0.065,
    intonationSpan: 0.78,
    meters: { brightness: 16, pace: 30, expressiveness: 50 },
    signatureLine: 'Đêm đã về khuya. Hãy thở chậm lại, và lắng nghe từng con chữ thật bình yên.',
    keywords: ['namminh', 'nam minh', 'vi-vn-namminh', 'microsoft an', 'wavenet-d', 'standard-d', 'neural2-d', 'vi-vn-x-gft', 'male']
  },
  hanoi_male_bright: {
    id: 'hanoi_male_bright',
    gender: 'male',
    regionId: 'north',
    region: 'Hà Nội',
    badge: 'Trẻ trung',
    title: 'Anh Khôi — Nam Hà Nội Sáng Rõ',
    shortTitle: 'Anh Khôi (Sáng)',
    desc: 'Trẻ trung, nam tính, rõ âm dứt khoát — hợp đọc nghĩa từ & nhắc lịch nhanh gọn',
    traitTags: ['Sáng rõ', 'Gọn gàng', 'Nhanh nhẹn'],
    icon: '👨‍🏫',
    pitch: 1.0,
    fallbackPitchShift: -0.14,
    rate: 0.98,
    warmth: 0.5,
    breathPauseMs: 110,
    endDrop: -0.02,
    intonationSpan: 1.12,
    meters: { brightness: 50, pace: 70, expressiveness: 74 },
    signatureLine: 'Bắt đầu ngay thôi! Mình cùng đọc to và ghi nhớ từ mới thật nhanh nhé!',
    keywords: ['namminh', 'nam minh', 'vi-vn-namminh', 'microsoft an', 'wavenet-b', 'standard-b', 'vi-vn-x-gft', 'male']
  },
  hanoi_female_warm: {
    id: 'hanoi_female_warm',
    gender: 'female',
    regionId: 'north',
    region: 'Hà Nội',
    badge: 'Dịu dàng',
    title: 'Cô Hoài My — Nữ Hà Nội Ấm Áp',
    shortTitle: 'Cô Hoài My',
    desc: 'Giọng nữ miền Bắc nhẹ nhàng, chuẩn phổ thông, truyền cảm & thân thiện',
    traitTags: ['Truyền cảm', 'Chuẩn Bắc', 'Dịu dàng'],
    icon: '👩‍🏫',
    pitch: 1.02,
    fallbackPitchShift: 0,
    rate: 0.94,
    warmth: 0.72,
    breathPauseMs: 145,
    endDrop: -0.025,
    intonationSpan: 1.08,
    meters: { brightness: 68, pace: 56, expressiveness: 72 },
    signatureLine: 'Xin chào các em, hôm nay cô trò mình cùng khám phá bài học mới thật vui nhé.',
    keywords: ['hoaimy', 'hoai my', 'vi-vn-hoaimy', 'wavenet-a', 'wavenet-c', 'neural2-a', 'standard-a', 'standard-c', 'google tiếng việt', 'female', 'woman']
  },
  saigon_female_soft: {
    id: 'saigon_female_soft',
    gender: 'female',
    regionId: 'south',
    region: 'Miền Nam',
    badge: 'Êm ái',
    title: 'Chị Linh — Nữ Sài Gòn Mềm Mại',
    shortTitle: 'Chị Linh',
    desc: 'Ngọt ngào, gần gũi (ưu tiên giọng Apple Linh khi dùng iPhone, iPad hoặc Mac)',
    traitTags: ['Ngọt ngào', 'Gần gũi', 'Apple Linh'],
    icon: '🌸',
    pitch: 1.05,
    fallbackPitchShift: 0.03,
    rate: 0.93,
    warmth: 0.68,
    breathPauseMs: 155,
    endDrop: -0.015,
    intonationSpan: 1.15,
    meters: { brightness: 74, pace: 54, expressiveness: 78 },
    signatureLine: 'Chào bạn nha! Hôm nay mình học nhẹ nhàng từng chút một thôi nè.',
    keywords: ['linh', 'mai', 'chi', 'female', 'woman', 'google tiếng việt']
  },
  saigon_male_warm: {
    id: 'saigon_male_warm',
    gender: 'male',
    regionId: 'south',
    region: 'Miền Nam',
    badge: 'Thân thiện',
    title: 'Anh Huy — Nam Sài Gòn Cởi Mở',
    shortTitle: 'Anh Huy (Nam)',
    desc: 'Phóng khoáng, vui vẻ, ấm áp kiểu trò chuyện gần gũi (ưu tiên giọng nam vi-VN)',
    traitTags: ['Phóng khoáng', 'Vui vẻ', 'Thân mật'],
    icon: '🌴',
    pitch: 0.96,
    fallbackPitchShift: -0.16,
    rate: 0.95,
    warmth: 0.68,
    breathPauseMs: 140,
    endDrop: -0.02,
    intonationSpan: 1.16,
    meters: { brightness: 44, pace: 62, expressiveness: 78 },
    signatureLine: 'Chào bạn nè! Cứ thoải mái luyện tập, sai thì sửa, không có gì phải ngại hết.',
    keywords: ['wavenet-b', 'standard-b', 'namminh', 'microsoft an', 'male']
  },
  hue_female_gentle: {
    id: 'hue_female_gentle',
    gender: 'female',
    regionId: 'central',
    region: 'Miền Trung',
    badge: 'Sâu lắng',
    title: 'Cô Thảo — Nữ Miền Trung Dịu Dàng',
    shortTitle: 'Cô Thảo (Trung)',
    desc: 'Nhịp đọc êm chậm, sâu lắng (trình duyệt thường dùng nền Bắc/Nam mô phỏng nhịp)',
    traitTags: ['Êm chậm', 'Sâu lắng', 'Mô phỏng nhịp'],
    icon: '🏮',
    pitch: 0.97,
    fallbackPitchShift: -0.05,
    rate: 0.87,
    warmth: 0.88,
    breathPauseMs: 210,
    endDrop: -0.04,
    intonationSpan: 0.92,
    meters: { brightness: 48, pace: 38, expressiveness: 60 },
    signatureLine: 'Chào em, hãy lắng nghe thật chậm và cảm nhận vẻ đẹp của từng câu chữ nhé.',
    keywords: ['hoaimy', 'linh', 'google tiếng việt', 'female']
  }
};

export const VIETNAMESE_READING_MODES = {
  natural: { id: 'natural', title: 'Tự Nhiên Trầm Ấm', desc: 'Ngắt nghỉ vừa phải, hạ giọng êm cuối câu', icon: '🎙️', rateMultiplier: 1.0, pauseMultiplier: 1.0, pitchOffset: 0 },
  storytelling: { id: 'storytelling', title: 'Kể Chuyện / Podcast', desc: 'Nhịp chậm nhẹ, nghỉ hơi sâu & hạ âm cuối mềm', icon: '☕', rateMultiplier: 0.9, pauseMultiplier: 1.45, pitchOffset: -0.025 },
  slow_clear: { id: 'slow_clear', title: 'Chậm Rõ Từng Ý', desc: 'Chậm rãi 0.78x nghe rõ từng vần & 6 thanh điệu', icon: '🐢', rateMultiplier: 0.78, pauseMultiplier: 1.35, pitchOffset: -0.01 },
  encouraging: { id: 'encouraging', title: 'Động Viên & Nhắc Lịch', desc: 'Tươi ấm, gọn gàng, vẫn giữ nét trầm', icon: '✨', rateMultiplier: 1.04, pauseMultiplier: 0.82, pitchOffset: 0.02 }
};

export const VIETNAMESE_SAMPLE_PHRASES = [
  { text: 'Chào em, Hà Nội hôm nay thật dịu nhẹ. Cố gắng thêm một chút thôi nhé, rồi mọi thứ sẽ thật rực rỡ.', label: 'Chào Hà Nội trầm ấm', icon: '🍂' },
  { text: 'Đừng vội vàng quá, cứ học từng chút một mỗi ngày. Kiên trì mới là điều làm nên khác biệt.', label: 'Động viên học tập', icon: '🌟' },
  { text: 'Đã đến giờ nghỉ ngơi và uống một cốc nước ấm rồi. Hít thở thật sâu, thả lỏng vai ra nhé.', label: 'Nhắc lịch sức khỏe', icon: '☕' },
  { text: 'Chiều thu bên hồ Gươm, gió heo may khẽ thổi qua hàng liễu rủ, mang theo mùi hoa sữa thoang thoảng.', label: 'Radio kể chuyện đêm', icon: '🌙' },
  { text: 'Nồi đồng nấu ốc, nồi đất nấu ếch. Ngã bảy rẽ phải, hỏi thăm bác Hải.', label: 'Thử 6 thanh (hỏi/ngã)', icon: '🎯' }
];

// ============================================================================
// 4. PERSONA RESOLUTION & ALLOWED CLOUD SPEAKERS
// ============================================================================

export function getEnglishPersonasByAccent(accent = 'US') {
  const key = ACCENT_PROFILES[accent] ? accent : 'US';
  return Object.values(ENGLISH_VOICE_PERSONAS).filter((p) => p.accent === key);
}

export function resolveEnglishPersona(options = {}, settings = {}) {
  const accent = ACCENT_PROFILES[options.accent]
    ? options.accent
    : (ACCENT_PROFILES[settings.accent] ? settings.accent : 'US');
  const explicitId = options.enPersona || settings.enPersona;
  if (explicitId && ENGLISH_VOICE_PERSONAS[explicitId]) {
    const p = ENGLISH_VOICE_PERSONAS[explicitId];
    // Respect explicit persona if accent matches OR caller explicitly requested it
    if (options.enPersona || (!options.accent && p.accent === accent) || p.accent === accent) {
      return p;
    }
  }
  const desiredGender = options.gender || settings.gender || 'female';
  const pool = getEnglishPersonasByAccent(accent);
  if (desiredGender === 'kid') {
    const young = pool.find((p) => p.roleBucket === 'kid');
    if (young) return young;
  }
  const match = pool.find((p) => p.gender === (desiredGender === 'male' ? 'male' : 'female'));
  return match || ENGLISH_VOICE_PERSONAS[ACCENT_PROFILES[accent].defaultPersonaId] || ENGLISH_VOICE_PERSONAS.en_us_thalia;
}

export function getContrastingEnglishPersona(currentPersona) {
  if (!currentPersona) return ENGLISH_VOICE_PERSONAS.en_us_apollo;
  const sameAccent = getEnglishPersonasByAccent(currentPersona.accent);
  const diffGender = sameAccent.find((p) => p.id !== currentPersona.id && p.gender !== currentPersona.gender);
  if (diffGender) return diffGender;
  const diffId = sameAccent.find((p) => p.id !== currentPersona.id);
  return diffId || ENGLISH_VOICE_PERSONAS.en_gb_draco;
}

export function getContrastingChinesePersona(currentId, region = 'zh-CN') {
  const cur = CHINESE_VOICE_PERSONAS[currentId] || CHINESE_VOICE_PERSONAS.xiaoxiao;
  const all = Object.values(CHINESE_VOICE_PERSONAS);
  return (
    all.find((p) => p.region === region && p.gender !== cur.gender) ||
    all.find((p) => p.gender !== cur.gender) ||
    CHINESE_VOICE_PERSONAS.yunxi
  );
}

export function getContrastingVietnamesePersona(currentId) {
  const cur = VIETNAMESE_VOICE_PERSONAS[currentId] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
  const all = Object.values(VIETNAMESE_VOICE_PERSONAS);
  return (
    all.find((p) => p.gender !== cur.gender && p.regionId === cur.regionId) ||
    all.find((p) => p.gender !== cur.gender) ||
    VIETNAMESE_VOICE_PERSONAS.hanoi_female_warm
  );
}

// ============================================================================
// 5. VOICE CLASSIFICATION & ACCURATE GENDER/REGION SCORING (DOM-FREE)
// ============================================================================

const EN_MALE_NAMES = /\b(andrew|guy|brian|brandon|christopher|steffan|eric|roger|tony|davis|jason|jacob|ryan|thomas|daniel|arthur|oliver|alfie|elliot|ethan|noah|george|william|darren|duncan|ken|lee|neil|tim|james|connor|alex|aaron|david|mark|fred|liam|rishi|prabhat|male|man)\b/i;
const EN_FEMALE_NAMES = /\b(jenny|aria|ava|samantha|michelle|ana|emma|sara|amber|ashley|nicky|monica|cora|elizabeth|victoria|kathy|zira|sonia|libby|serena|martha|maisie|kate|stephanie|bella|olivia|hazel|natasha|karen|annette|carly|elsie|freya|catherine|emily|moira|clara|neerja|tessa|female|woman)\b/i;

export function classifyEnglishVoice(voice) {
  if (!voice) return { gender: 'unknown', region: '', isNeural: false, isCloudBrowser: false, badge: 'Mặc định trình duyệt' };
  const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const langNorm = String(voice.lang || '').toLowerCase().replace('_', '-');
  const isNeural = /online\s*\(natural\)|natural|neural|google|enhanced|premium|siri/i.test(combined);
  const isCloudBrowser = voice.localService === false;

  let gender = 'unknown';
  if (EN_MALE_NAMES.test(combined)) gender = 'male';
  else if (EN_FEMALE_NAMES.test(combined)) gender = 'female';
  else if (/google\s+us\s+english/i.test(combined)) gender = 'female';

  let region = 'OTHER';
  if (langNorm.startsWith('en-us')) region = 'US';
  else if (langNorm.startsWith('en-gb') || langNorm.startsWith('en-uk')) region = 'UK';
  else if (langNorm.startsWith('en-au')) region = 'AU';
  else if (langNorm.startsWith('en-ie')) region = 'IE';
  else if (langNorm.startsWith('en-ca')) region = 'CA';
  else if (langNorm.startsWith('en-nz')) region = 'NZ';

  let badge = 'Giọng hệ thống';
  if (/online\s*\(natural\)|neural/i.test(combined)) badge = 'Neural HD (Edge)';
  else if (/google/i.test(combined)) badge = 'Google Neural';
  else if (/siri|enhanced|premium/i.test(combined)) badge = 'Apple Enhanced';
  else if (isNeural) badge = 'Neural';

  return { gender, region, isNeural, isCloudBrowser, badge };
}

export function scoreEnglishVoice(voice, accent = 'US', persona = null) {
  const meta = classifyEnglishVoice(voice);
  const nameLower = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const langNorm = String(voice.lang || '').toLowerCase().replace('_', '-');
  const targetLang = (ACCENT_PROFILES[accent]?.langCode || 'en-US').toLowerCase();
  const targetGender = persona?.gender === 'male' ? 'male' : 'female';

  let score = 0;
  // 1. Strict national region matching (highest priority for authentic accent!)
  if (langNorm === targetLang || langNorm.startsWith(targetLang)) score += 320;
  else if (accent === 'AU' && langNorm.startsWith('en-nz')) score += 110;
  else if (accent === 'US' && langNorm.startsWith('en-ca')) score += 110;
  else if (langNorm.startsWith('en')) score -= 140;
  else score -= 600;

  // 2. Strict gender matching (fixes old bug where Aria/Google beat male voices!)
  if (meta.gender === targetGender) score += 260;
  else if (meta.gender !== 'unknown') score -= 300;

  // 3. Quality tier
  if (/online\s*\(natural\)|neural/i.test(nameLower)) score += 220;
  else if (meta.isNeural) score += 130;
  if (!meta.isNeural && /david|zira|mark|hazel|richard|george|desktop/i.test(nameLower)) score -= 90;

  // 4. Persona-specific voice keyword priority (differentiates multiple same-gender speakers!)
  (persona?.keywords || []).forEach((kw, idx) => {
    if (nameLower.includes(kw)) score += Math.max(25, 190 - idx * 18);
  });

  if (meta.isCloudBrowser && meta.gender === targetGender) score += 25;
  return score;
}

const ZH_MALE_KWS = ['yunxi', 'yunjian', 'yunyang', 'yunfeng', 'yunhao', 'yunye', 'yunze', 'yunjhe', 'wanlung', 'kangkang', 'zhiwei', 'danny', 'male', 'man'];
const ZH_FEMALE_KWS = ['xiaoxiao', 'xiaoyi', 'xiaoshuang', 'xiaochen', 'xiaohan', 'xiaomeng', 'xiaomo', 'xiaoqiu', 'xiaorui', 'xiaoxuan', 'xiaoyan', 'xiaoyou', 'hsiaochen', 'hsiaoyu', 'hiugaai', 'hiumaan', 'tingting', 'ting-ting', 'meijia', 'mei-jia', 'sinji', 'huihui', 'yaoyao', 'hanhan', 'yating', 'lili', 'tracy', 'google 普通话', 'google 國語', 'google 粵語', 'female', 'woman'];

export function classifyChineseVoice(voice) {
  if (!voice) return { gender: 'unknown', region: '', isNeural: false, badge: 'Mặc định trình duyệt' };
  const combined = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const langNorm = String(voice.lang || '').toLowerCase().replace('_', '-');
  const isNeural = /online\s*\(natural\)|natural|neural|google|enhanced|premium|siri/i.test(combined);

  let gender = 'unknown';
  if (ZH_MALE_KWS.some((k) => combined.includes(k))) gender = 'male';
  else if (ZH_FEMALE_KWS.some((k) => combined.includes(k))) gender = 'female';

  let region = 'zh-CN';
  if (langNorm.includes('hk') || langNorm.includes('yue') || combined.includes('粵語') || combined.includes('cantonese')) region = 'zh-HK';
  else if (langNorm.includes('tw') || langNorm.includes('hant') || combined.includes('國語') || combined.includes('taiwan')) region = 'zh-TW';
  else if (langNorm.includes('sg')) region = 'zh-SG';

  let badge = 'Giọng hệ thống';
  if (/online\s*\(natural\)|neural/i.test(combined)) badge = 'Neural HD (Edge)';
  else if (/google/i.test(combined)) badge = 'Google Neural';
  else if (/siri|enhanced|premium/i.test(combined)) badge = 'Apple Enhanced';

  return { gender, region, isNeural, badge };
}

export function scoreChineseVoice(voice, targetRegion = 'zh-CN', persona = null) {
  const meta = classifyChineseVoice(voice);
  const nameLower = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const targetGender = persona?.gender === 'male' ? 'male' : 'female';
  let score = 0;

  if (meta.region === targetRegion) score += 320;
  else if (targetRegion === 'zh-SG' && (meta.region === 'zh-CN' || meta.region === 'zh-TW')) score += 140;
  else if (targetRegion === 'zh-HK' && meta.region !== 'zh-HK') score -= 450; // Cantonese != Mandarin
  else if (meta.region === 'zh-HK' && targetRegion !== 'zh-HK') score -= 450;
  else score += 40;

  if (meta.gender === targetGender) score += 260;
  else if (meta.gender !== 'unknown') score -= 280;

  if (/online\s*\(natural\)|neural/i.test(nameLower)) score += 220;
  else if (meta.isNeural) score += 130;

  (persona?.keywords || []).forEach((kw, idx) => {
    if (nameLower.includes(kw)) score += Math.max(25, 190 - idx * 18);
  });

  return score;
}

// ============================================================================
// 6. AUTHENTIC PROSODY & INTONATION CLAUSE PLANNER
// ============================================================================

export function cleanTextForSpeech(text) {
  const raw = String(text || '');
  const cleaned = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/[*_`~#]+/g, '')
    .replace(/\s*[•|→]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || raw.trim();
}

const EN_WH_REGEX = /^(who|whom|whose|what|which|where|when|why|how)\b/i;

function splitClauses(text, lang) {
  const normalized = cleanTextForSpeech(text);
  if (!normalized) return [];

  if (lang === 'zh') {
    const tokens = normalized.split(/(?<=[。！？…；：，、.!?])\s*/).map((s) => s.trim()).filter(Boolean);
    if (tokens.length <= 1) return [normalized];
    const merged = [];
    let buf = '';
    for (const tk of tokens) {
      buf += tk;
      const hard = /[。！？…；：.!?]$/.test(tk);
      const hanziLen = (buf.match(/[\u4E00-\u9FFF]/g) || []).length;
      if (hard || (/[，、]$/.test(tk) && hanziLen >= 6)) {
        merged.push(buf);
        buf = '';
      }
    }
    if (buf) merged.push(buf);
    return merged;
  }

  // English & Vietnamese: split on hard punctuation, or commas once clause is substantial
  const tokens = normalized.split(/(?<=[.!?;:,\u2026])\s+/).map((s) => s.trim()).filter(Boolean);
  if (tokens.length <= 1) return [normalized];
  const minCommaLen = lang === 'vi' ? 20 : 24;
  const merged = [];
  let buf = '';
  for (const tk of tokens) {
    buf = buf ? `${buf} ${tk}` : tk;
    const hard = /[.!?;:\u2026]$/.test(tk);
    const comma = /,$/.test(tk);
    if (hard || (comma && buf.length >= minCommaLen)) {
      merged.push(buf);
      buf = '';
    }
  }
  if (buf) merged.push(buf);
  return merged;
}

/**
 * Generates an expressive, phonologically-grounded clause playback plan.
 * Every clause has `{ text, kind, pitch, rate, pauseAfterMs }`.
 */
export function buildProsodyPlan(text, config = {}) {
  const {
    lang = 'en', // 'en' | 'zh' | 'vi'
    accent = 'US',
    region = 'zh-CN',
    persona = null,
    baseRate = 0.92,
    basePitch = 1.0,
    warmth = 0.65,
    breathPauseMs = 160,
    expressive = true,
    pauseMultiplier = 1.0
  } = config;

  const cleaned = cleanTextForSpeech(text);
  if (!cleaned) return [];
  const clauses = expressive ? splitClauses(cleaned, lang) : [cleaned];
  const span = Number(persona?.intonationSpan) || 1.0;
  const safeRate = Math.max(0.4, Math.min(1.6, Number(baseRate) || 0.92));
  const safePitch = Math.max(0.55, Math.min(1.45, Number(basePitch) || 1.0));
  const safePause = Math.max(40, Math.min(480, (Number(breathPauseMs) || 160) * (Number(pauseMultiplier) || 1.0)));

  return clauses.map((clause, idx) => {
    const isLast = idx === clauses.length - 1;
    const isQ = /[?？]$/.test(clause);
    const isExc = /[!！]$/.test(clause);
    const isComma = /[,，、;:；：]$/.test(clause);
    const isEllipsis = /…$|\.\.\.$/.test(clause);
    let kind = 'statement';
    let pitchDelta = 0;
    let rateDelta = 0;
    let pauseAfterMs = isLast ? 0 : Math.round(safePause * (isComma ? 0.68 : isEllipsis ? 1.3 : 1.0));

    if (expressive) {
      if (lang === 'en') {
        const reg = ACCENT_PROFILES[accent]?.prosody || ACCENT_PROFILES.US.prosody;
        if (isQ) {
          const isWh = EN_WH_REGEX.test(clause);
          kind = isWh ? 'wh_question' : 'yesno_question';
          pitchDelta = (isWh ? reg.whQuestionDrop : reg.yesNoRise) * span;
          if (!isWh) rateDelta = 0.01;
        } else if (isExc) {
          kind = 'exclamation';
          pitchDelta = reg.exclamationLift * span;
          rateDelta = 0.025;
        } else if (isComma) {
          kind = 'continuation';
          pitchDelta = reg.commaRise * span;
        } else {
          kind = 'statement';
          pitchDelta = (isLast ? reg.statementDrop : reg.statementDrop * 0.6) * span * (0.75 + warmth * 0.5);
          if (isLast && clauses.length > 1) rateDelta = -0.025; // Natural pre-pausal lengthening
        }
        // Subtle gentle declination across multi-sentence speech
        if (clauses.length > 2 && !isQ && !isExc) {
          pitchDelta -= (idx / (clauses.length - 1)) * 0.02;
        }
      } else if (lang === 'zh') {
        // TONAL-SAFE: keep pitch shift strictly bounded so 4/6 lexical tones stay accurate!
        const reg = CHINESE_REGIONS[region]?.prosody || CHINESE_REGIONS['zh-CN'].prosody;
        const stability = Number(persona?.toneStability) || 0.92;
        const cap = 0.032 * (1.25 - stability * 0.45);
        if (isQ) {
          kind = 'question';
          const hasParticle = /[吗嗎呢吧啊嗎][？?]?$/.test(clause);
          pitchDelta = Math.min(cap, (hasParticle ? reg.questionLift : reg.questionLift * 0.55));
        } else if (isExc) {
          kind = 'exclamation';
          pitchDelta = Math.min(cap, 0.024);
          rateDelta = 0.02;
        } else if (isComma) {
          kind = 'continuation';
          pitchDelta = 0.006;
        } else {
          kind = 'statement';
          pitchDelta = Math.max(-cap, reg.statementDrop);
          if (isLast && clauses.length > 1) rateDelta = -0.02;
        }
      } else if (lang === 'vi') {
        // TONAL-SAFE Vietnamese prosody respecting 6 tones & persona warmth/endDrop
        const liftScale = (1.1 - warmth * 0.4) * span;
        const endDrop = Number(persona?.endDrop ?? -0.035) * (0.65 + warmth * 0.65);
        if (isQ) {
          kind = 'question';
          pitchDelta = Math.min(0.04, 0.028 * liftScale);
        } else if (isExc) {
          kind = 'exclamation';
          pitchDelta = Math.min(0.045, 0.034 * liftScale);
          rateDelta = 0.02;
        } else if (isComma) {
          kind = 'continuation';
          pitchDelta = 0.008 * (1 - warmth * 0.5);
        } else {
          kind = 'statement';
          pitchDelta = (isLast || clauses.length > 1) ? endDrop : endDrop * 0.5;
          if (isLast && clauses.length > 1) rateDelta = -0.025;
        }
      }
    }

    return {
      text: clause,
      kind,
      pitch: +Math.max(0.55, Math.min(1.5, safePitch + pitchDelta)).toFixed(3),
      rate: +Math.max(0.38, Math.min(1.75, safeRate + rateDelta)).toFixed(3),
      pauseAfterMs
    };
  });
}

// ============================================================================
// 7. STRICT ALLOWLIST FOR CLOUDFLARE WORKERS AI TTS (shared-style mirror)
// ============================================================================

export function getAllowedCloudTtsVoice(personaId) {
  const p = ENGLISH_VOICE_PERSONAS[personaId];
  if (!p || !p.cloudModel || !p.cloudSpeaker) return null;
  return { model: p.cloudModel, speaker: p.cloudSpeaker, accent: p.accent, gender: p.gender };
}
