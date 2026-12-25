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
// 3. PERSONA RESOLUTION & ALLOWED CLOUD SPEAKERS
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

// ============================================================================
// 4. VIETNAMESE — 3 REGIONS & 6 DISTINCT SPEAKERS (6-TONE-SAFE!)
// ============================================================================

export const VIETNAMESE_REGIONS = {
  'vi-HN': {
    id: 'vi-HN',
    name: 'Miền Bắc / Hà Nội (Chuẩn Quốc Gia)',
    shortName: 'Hà Nội',
    flag: '🇻🇳',
    langCode: 'vi-VN',
    defaultPersonaId: 'hn_minh_duc',
    desc: 'Chuẩn phát thanh VTV • Phân biệt rành mạch 6 thanh điệu (đặc biệt Hỏi – Ngã)',
    numberStyle: 'north',
    phonology: {
      tones: '6 thanh điệu tách bạch rõ nhất, nhất là thanh Hỏi (213) vs thanh Ngã (3ʔ5 ngắt thanh hầu)',
      initials: 'Chuẩn chính tả khi đọc văn bản; khẩu ngữ mềm nhẹ tr/ch, s/x, r/d/gi',
      lexicon: 'Số đếm dùng "nghìn" & "linh" (105 = một trăm linh năm, 50.000 = năm mươi nghìn)',
      cadence: 'Điềm đạm, tròn vành rõ chữ, nhấn nhẹ từ khóa mang nghĩa chính',
      sampleNote: 'Mã số 105: một trăm linh năm • Giá 50.000đ: năm mươi nghìn đồng'
    },
    prosody: { rateBias: -0.02, commaPauseMs: 165, sentencePauseMs: 265, questionLift: 0.026, statementDrop: -0.028 }
  },
  'vi-HUE': {
    id: 'vi-HUE',
    name: 'Miền Trung / Huế – Đà Nẵng',
    shortName: 'Huế / Trung',
    flag: '🏮',
    langCode: 'vi-VN',
    defaultPersonaId: 'hue_thao_vy',
    desc: 'Trầm ấm, dịu dàng, giàu nhạc tính • Nhịp đọc thư thái, sâu lắng',
    numberStyle: 'central',
    phonology: {
      tones: 'Đường nét thanh điệu uyển chuyển, êm sâu; lưu ý luyện nghe cặp Hỏi – Ngã',
      initials: 'Phân biệt rõ hơn âm đầu tr/ch & r/gi khi đọc trang trọng',
      lexicon: 'Chấp nhận "ngàn" / "nghìn"; ưu tiên giữ tròn nguyên âm cuối',
      cadence: 'Chậm rãi, mềm mại, kéo nhẹ nhịp nghỉ cuối vế đầy truyền cảm',
      sampleNote: 'Xin chào bạn, chúc bạn một buổi chiều thật nhẹ nhàng và ấm áp!'
    },
    prosody: { rateBias: -0.06, commaPauseMs: 195, sentencePauseMs: 300, questionLift: 0.02, statementDrop: -0.024 }
  },
  'vi-SG': {
    id: 'vi-SG',
    name: 'Miền Nam / Sài Gòn (TP.HCM)',
    shortName: 'Sài Gòn',
    flag: '🌴',
    langCode: 'vi-VN',
    defaultPersonaId: 'sg_hoang_nam',
    desc: 'Gần gũi, tươi vui, cởi mở • Nhịp nói tự nhiên hằng ngày miền Nam',
    numberStyle: 'south',
    phonology: {
      tones: '5 thanh khẩu ngữ (Hỏi và Ngã hòa mượt); giọng mở sáng và thân thiện',
      initials: 'Phát âm rõ s/tr trong phong cách chuẩn; mềm mại âm cuối -n/-t',
      lexicon: 'Số đếm dùng "ngàn" & "lẻ" (105 = một trăm lẻ năm, 50.000 = năm mươi ngàn)',
      cadence: 'Tự nhiên, linh hoạt, gần gũi và giàu năng lượng giao tiếp',
      sampleNote: 'Mã số 105: một trăm lẻ năm • Giá 50.000đ: năm mươi ngàn đồng'
    },
    prosody: { rateBias: 0.02, commaPauseMs: 140, sentencePauseMs: 230, questionLift: 0.03, statementDrop: -0.02 }
  }
};

export const VIETNAMESE_VOICE_PERSONAS = {
  hn_minh_duc: {
    id: 'hn_minh_duc',
    region: 'vi-HN',
    gender: 'male',
    title: 'Anh Minh Đức (Hà Nội Trầm Ấm)',
    shortTitle: 'Minh Đức • HN',
    badge: 'Trai HN trầm ấm',
    icon: '🎙️',
    desc: 'Giọng nam Hà Nội trầm ấm, chững chạc, rõ thanh Hỏi–Ngã & ngắt nhịp sâu (FPT.AI `leminh` / Azure `NamMinhNeural`)',
    traitTags: ['Trầm ấm', 'Chuẩn Hà Nội', 'Rõ ngữ nghĩa'],
    fptVoice: 'leminh',
    azureVoice: 'vi-VN-NamMinhNeural',
    pitch: 0.98,
    fallbackPitchShift: -0.02,
    rateOffset: -0.03,
    warmth: 0.85,
    breathPauseMs: 185,
    toneStability: 0.96,
    meters: { brightness: 34, pace: 46, expressiveness: 76 },
    signatureLine: 'Chào bạn. Hôm nay mình cùng học chậm rãi, rõ từng thanh điệu và ý nghĩa của câu nhé.',
    keywords: ['namminh', 'nam minh', 'male', 'man', 'vietnamese']
  },
  hn_ha_linh: {
    id: 'hn_ha_linh',
    region: 'vi-HN',
    gender: 'female',
    title: 'Cô Hà Linh (Hà Nội Thanh Lịch)',
    shortTitle: 'Hà Linh • HN',
    badge: 'Nữ HN chuẩn',
    icon: '👩‍🏫',
    desc: 'Giọng nữ Hà Nội trong sáng, thanh lịch, tròn vành rõ chữ (FPT.AI `banmai` / Azure `HoaiMyNeural`)',
    traitTags: ['Trong sáng', 'Thanh lịch', 'Chuẩn sư phạm'],
    fptVoice: 'banmai',
    azureVoice: 'vi-VN-HoaiMyNeural',
    pitch: 1.0,
    fallbackPitchShift: 0.0,
    rateOffset: -0.01,
    warmth: 0.72,
    breathPauseMs: 170,
    toneStability: 0.95,
    meters: { brightness: 70, pace: 52, expressiveness: 74 },
    signatureLine: 'Xin chào! Cô là Hà Linh, chúng ta cùng đọc chuẩn từng dấu câu và thanh điệu tiếng Việt nhé!',
    keywords: ['hoaimy', 'hoai my', 'linh', 'google tiếng việt', 'female']
  },
  hn_bao_an: {
    id: 'hn_bao_an',
    region: 'vi-HN',
    gender: 'female',
    title: 'Bé Bảo An (Hà Nội Tươi Vui)',
    shortTitle: 'Bảo An • HN',
    badge: 'Kể chuyện bé',
    icon: '🌟',
    desc: 'Giọng trẻ trung Hà Nội rạng rỡ, giàu năng lượng, nhấn nhá sinh động (FPT.AI `thuminh` / Azure `HoaiMyNeural`)',
    traitTags: ['Tươi vui', 'Giàu cảm xúc', 'Kể chuyện'],
    fptVoice: 'thuminh',
    azureVoice: 'vi-VN-HoaiMyNeural',
    pitch: 1.03,
    fallbackPitchShift: 0.02,
    rateOffset: 0.03,
    warmth: 0.5,
    breathPauseMs: 140,
    toneStability: 0.92,
    meters: { brightness: 86, pace: 70, expressiveness: 88 },
    signatureLine: 'Oa, tuyệt vời quá! Hôm nay chúng mình sẽ khám phá thật nhiều từ mới thú vị đấy!',
    keywords: ['hoaimy', 'hoai my', 'linh', 'google tiếng việt', 'female']
  },
  hue_thao_vy: {
    id: 'hue_thao_vy',
    region: 'vi-HUE',
    gender: 'female',
    title: 'Cô Thảo Vy (Dịu Dàng Xứ Huế)',
    shortTitle: 'Thảo Vy • Huế',
    badge: 'Dịu êm',
    icon: '🪷',
    desc: 'Nhịp đọc miền Trung chậm rãi, mềm mại, ấm sâu và giàu chất thơ (FPT.AI `myan` / Azure `HoaiMyNeural`)',
    traitTags: ['Dịu dàng', 'Chậm sâu', 'Giàu chất thơ'],
    fptVoice: 'myan',
    azureVoice: 'vi-VN-HoaiMyNeural',
    pitch: 0.99,
    fallbackPitchShift: 0.0,
    rateOffset: -0.04,
    warmth: 0.85,
    breathPauseMs: 205,
    toneStability: 0.96,
    meters: { brightness: 52, pace: 38, expressiveness: 72 },
    signatureLine: 'Chào bạn thân mến. Hãy thả lỏng, lắng nghe từng nhịp câu nhẹ nhàng và ghi nhớ sâu nhé.',
    keywords: ['hoaimy', 'hoai my', 'linh', 'google tiếng việt', 'female']
  },
  sg_hoang_nam: {
    id: 'sg_hoang_nam',
    region: 'vi-SG',
    gender: 'male',
    title: 'Anh Hoàng Nam (Sài Gòn Ấm Áp)',
    shortTitle: 'Hoàng Nam • SG',
    badge: 'Nam SG',
    icon: '👨‍🏫',
    desc: 'Giọng nam Sài Gòn thân thiện, phóng khoáng, đọc số "ngàn/lẻ" (FPT.AI `giahuy` / Azure `NamMinhNeural`)',
    traitTags: ['Thân thiện', 'Nam ấm', 'Nhịp SG'],
    fptVoice: 'giahuy',
    azureVoice: 'vi-VN-NamMinhNeural',
    pitch: 0.99,
    fallbackPitchShift: -0.01,
    rateOffset: 0.0,
    warmth: 0.78,
    breathPauseMs: 160,
    toneStability: 0.95,
    meters: { brightness: 42, pace: 58, expressiveness: 74 },
    signatureLine: 'Chào bạn nha! Hôm nay bài học dễ hiểu lắm, tụi mình bắt đầu ngay thôi nào.',
    keywords: ['namminh', 'nam minh', 'male', 'man', 'vietnamese']
  },
  sg_ngoc_mai: {
    id: 'sg_ngoc_mai',
    region: 'vi-SG',
    gender: 'female',
    title: 'Cô Ngọc Mai (Sài Gòn Tươi Sáng)',
    shortTitle: 'Ngọc Mai • SG',
    badge: 'Nữ SG',
    icon: '🌻',
    desc: 'Giọng nữ Sài Gòn vui tươi, cởi mở, nhịp tự nhiên (FPT.AI `linhsan` / Azure `HoaiMyNeural`)',
    traitTags: ['Cởi mở', 'Tươi sáng', 'Tự nhiên'],
    fptVoice: 'linhsan',
    azureVoice: 'vi-VN-HoaiMyNeural',
    pitch: 1.02,
    fallbackPitchShift: 0.01,
    rateOffset: 0.02,
    warmth: 0.65,
    breathPauseMs: 150,
    toneStability: 0.93,
    meters: { brightness: 76, pace: 64, expressiveness: 80 },
    signatureLine: 'Rất vui được đồng hành cùng bạn! Mình nghe rõ câu mẫu rồi lặp lại theo nhé.',
    keywords: ['hoaimy', 'hoai my', 'linh', 'google tiếng việt', 'female']
  }
};

export const VIETNAMESE_READING_MODES = {
  natural: { id: 'natural', title: 'Tự Nhiên Trầm Ấm', desc: 'Chuẩn hóa số/ngày/viết tắt, ngắt nhịp đúng dấu câu & bảo toàn 6 thanh', icon: '🎙️', rateMultiplier: 1.0, pauseMultiplier: 1.0 },
  slow_clear: { id: 'slow_clear', title: 'Chậm Rõ Từng Âm Tiết', desc: 'Chậm 0.78x, nghỉ hơi sâu hơn để nghe rõ cặp Hỏi–Ngã & phụ âm đầu', icon: '🐢', rateMultiplier: 0.78, pauseMultiplier: 1.45 },
  explain: { id: 'explain', title: 'Giảng Giải Ngữ Nghĩa', desc: 'Chậm nhẹ 0.88x, nhấn nghỉ sau dấu phẩy/hai chấm như thầy cô đang giảng', icon: '📚', rateMultiplier: 0.88, pauseMultiplier: 1.55 }
};

export const VIETNAMESE_SAMPLE_PHRASES = [
  { vi: 'Chào bạn. Hôm nay là ngày 22/12/2026, trời mát 25°C, rất thích hợp để ôn 105 từ vựng mới nhé!', label: 'Chào + Ngày/Số/Nhiệt độ', icon: '🌤️' },
  { vi: 'Đơn hàng 50.000đ giảm 20% còn 40.000đ; hẹn giao lúc 08:30 tại TP.HCM hoặc HN.', label: 'Tiền tệ / Giờ / Viết tắt', icon: '🧾' },
  { vi: 'Vì sao bạn chọn học song ngữ Anh – Trung? Bạn có thấy phương pháp này hiệu quả không?', label: 'Câu hỏi Wh- vs Có/Không', icon: '❓' },
  { vi: 'Hãy giữ bình tĩnh, đọc kỹ từng chữ, phân biệt rõ thanh hỏi như "mả, hỏi, nghỉ" và thanh ngã như "mã, ngã, nghĩ".', label: 'Phân biệt Hỏi – Ngã', icon: '🎵' },
  { vi: 'Tuyệt vời quá! TS. Nguyễn Minh Đức chia sẻ: kiên trì mỗi ngày là chìa khóa thành công.', label: 'Cảm thán & Chức danh', icon: '🏆' }
];

export function getContrastingVietnamesePersona(currentId, region = 'vi-HN') {
  const cur = VIETNAMESE_VOICE_PERSONAS[currentId] || VIETNAMESE_VOICE_PERSONAS.hn_minh_duc;
  const all = Object.values(VIETNAMESE_VOICE_PERSONAS);
  return (
    all.find((p) => p.region === region && p.gender !== cur.gender) ||
    all.find((p) => p.gender !== cur.gender) ||
    VIETNAMESE_VOICE_PERSONAS.hn_ha_linh
  );
}

const VI_MALE_KWS = ['namminh', 'nam minh', 'minh duc', 'male', 'man'];
const VI_FEMALE_KWS = ['hoaimy', 'hoai my', 'linh', 'mai', 'an', 'google tieng viet', 'female', 'woman'];

function normViVoiceName(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd');
}

export function classifyVietnameseVoice(voice) {
  if (!voice) return { gender: 'unknown', isNeural: false, isCloudBrowser: false, badge: 'Mặc định trình duyệt' };
  const combined = normViVoiceName(`${voice.name || ''} ${voice.voiceURI || ''}`);
  const isNeural = /online\s*\(natural\)|natural|neural|google|enhanced|premium|siri/i.test(combined);
  const isCloudBrowser = voice.localService === false;

  let gender = 'unknown';
  if (VI_MALE_KWS.some((k) => combined.includes(k))) gender = 'male';
  else if (VI_FEMALE_KWS.some((k) => combined.includes(k))) gender = 'female';

  let badge = 'Giọng hệ thống';
  if (/online\s*\(natural\)|neural/i.test(combined)) badge = 'Neural HD (Edge)';
  else if (/google/i.test(combined)) badge = 'Google Tiếng Việt';
  else if (/siri|enhanced|premium/i.test(combined)) badge = 'Apple Enhanced';

  return { gender, isNeural, isCloudBrowser, badge };
}

export function scoreVietnameseVoice(voice, persona = null) {
  const meta = classifyVietnameseVoice(voice);
  const nameLower = normViVoiceName(`${voice.name || ''} ${voice.voiceURI || ''}`);
  const langNorm = String(voice.lang || '').toLowerCase().replace('_', '-');
  const targetGender = persona?.gender === 'male' ? 'male' : 'female';

  let score = 0;
  if (langNorm === 'vi-vn' || langNorm.startsWith('vi-')) score += 360;
  else if (langNorm === 'vi') score += 320;
  else score -= 600;

  if (meta.gender === targetGender) score += 280;
  else if (meta.gender !== 'unknown') score -= 300;

  if (/online\s*\(natural\)|neural/i.test(nameLower)) score += 240;
  else if (meta.isNeural) score += 140;

  (persona?.keywords || []).forEach((kw, idx) => {
    const kwNorm = normViVoiceName(kw);
    if (nameLower.includes(kwNorm)) score += Math.max(25, 190 - idx * 18);
  });

  if (meta.isCloudBrowser && meta.gender === targetGender) score += 20;
  return score;
}

// ============================================================================
// VIETNAMESE NUMBER-TO-WORDS & PHONETIC/SEMANTIC NORMALIZER (DOM-FREE)
// ============================================================================

const VI_DIGITS = ['không', 'một', 'hai', 'ba', 'bốn', 'năm', 'sáu', 'bảy', 'tám', 'chín'];

function readViThreeDigits(num, full, southStyle) {
  const h = Math.floor(num / 100);
  const t = Math.floor((num % 100) / 10);
  const u = num % 10;
  const parts = [];
  if (full || h > 0) parts.push(`${VI_DIGITS[h]} trăm`);
  if (t === 0 && u > 0) {
    if (full || h > 0) parts.push(southStyle ? 'lẻ' : 'linh');
    parts.push(VI_DIGITS[u]);
  } else if (t === 1) {
    parts.push('mười');
    if (u === 5) parts.push('lăm');
    else if (u > 0) parts.push(VI_DIGITS[u]);
  } else if (t > 1) {
    parts.push(`${VI_DIGITS[t]} mươi`);
    if (u === 1) parts.push('mốt');
    else if (u === 4) parts.push('tư');
    else if (u === 5) parts.push('lăm');
    else if (u > 0) parts.push(VI_DIGITS[u]);
  }
  return parts.join(' ').trim();
}

/**
 * Converts integer/decimal numbers to authentic spoken Vietnamese
 * (supports North "nghìn"/"linh" vs South "ngàn"/"lẻ", "mốt", "tư", "lăm").
 */
export function numberToVietnameseWords(rawInput, { southStyle = false } = {}) {
  const str = String(rawInput ?? '').trim();
  if (!str) return '';
  const neg = str.startsWith('-');
  const unsigned = neg ? str.slice(1) : str;

  // Handle decimal with '.' or ',' when formatted cleanly (e.g. 3.5 or 3,5 — NOT thousand separator 50.000)
  const decMatch = unsigned.match(/^(\d+)[,.](\d{1,2})$/);
  if (decMatch) {
    const intPart = numberToVietnameseWords(decMatch[1], { southStyle });
    const fracDigits = decMatch[2].split('').map((d) => VI_DIGITS[Number(d)]).join(' ');
    return `${neg ? 'âm ' : ''}${intPart} phẩy ${fracDigits}`.trim();
  }

  const digitsOnly = unsigned.replace(/[.,\s]/g, '');
  if (!/^\d+$/.test(digitsOnly)) return str;
  const n = Number(digitsOnly);
  if (!Number.isSafeInteger(n) || n > 999999999999) return str;
  if (n === 0) return 'không';

  const scales = ['', southStyle ? 'ngàn' : 'nghìn', 'triệu', 'tỷ'];
  const groups = [];
  let rem = n;
  while (rem > 0) {
    groups.push(rem % 1000);
    rem = Math.floor(rem / 1000);
  }

  const words = [];
  for (let i = groups.length - 1; i >= 0; i -= 1) {
    const g = groups[i];
    if (g === 0) continue;
    const needFull = i < groups.length - 1 && g < 100;
    words.push(readViThreeDigits(g, needFull, southStyle));
    if (scales[i]) words.push(scales[i]);
  }
  return `${neg ? 'âm ' : ''}${words.join(' ').trim()}`;
}

const VI_ABBREVIATIONS = [
  [/\bTP\.\s*HCM\b/gi, 'Thành phố Hồ Chí Minh'],
  [/\bTPHCM\b/gi, 'Thành phố Hồ Chí Minh'],
  [/\bCHXHCN\b/g, 'Cộng hòa Xã hội Chủ nghĩa'],
  [/\bUBND\b/g, 'Ủy ban Nhân dân'],
  [/\bTHPT\b/g, 'Trung học phổ thông'],
  [/\bTHCS\b/g, 'Trung học cơ sở'],
  [/\bNXB\b/g, 'Nhà xuất bản'],
  [/\bSĐT\b/gi, 'số điện thoại'],
  [/\bSTT\b/g, 'số thứ tự'],
  [/\bCLB\b/g, 'câu lạc bộ'],
  [/\bPGS\.\s*/g, 'Phó Giáo sư '],
  [/\bGS\.\s*/g, 'Giáo sư '],
  [/\bTS\.\s*/g, 'Tiến sĩ '],
  [/\bThS\.\s*/g, 'Thạc sĩ '],
  [/\bBS\.\s*/g, 'Bác sĩ '],
  [/\bGV\.\s*/g, 'Giáo viên '],
  [/\bHS\.\s*/g, 'Học sinh '],
  [/\bKS\.\s*/g, 'Khách sạn '],
  [/\bĐH\s+/g, 'Đại học '],
  [/\bVD\s*:/gi, 'ví dụ:'],
  [/\bv\.d\./gi, 'ví dụ'],
  [/\bv\.v\./gi, 'vân vân'],
  [/\bđ\/c\b/gi, 'địa chỉ'],
  [/\bHN\b/g, 'Hà Nội'],
  [/\bĐN\b/g, 'Đà Nẵng'],
  [/\bVN\b/g, 'Việt Nam'],
  [/\bTQ\b/g, 'Trung Quốc'],
  [/\bHSK\s*3\.0\b/gi, 'hát ét ka ba chấm không'],
  [/\bHSK\b/g, 'hát ét ka'],
  [/\bIELTS\b/g, 'ai-eo'],
  [/\bTOEFL\b/g, 'tô-phồ'],
  [/\bBMI\b/g, 'bi em ai'],
  [/\bWi-?Fi\b/gi, 'oai phai'],
  [/\bYouTube\b/gi, 'diu túp'],
  [/\bGoogle\b/gi, 'gu gồ'],
  [/\bFacebook\b/gi, 'phây búc'],
  [/\bTikTok\b/gi, 'tíc tóc'],
  [/\biPhone\b/gi, 'ai phôn'],
  [/\biPad\b/gi, 'ai pát'],
  [/\bPDF\b/g, 'pê đê ép'],
  [/\bAPI\b/g, 'ây pi ai'],
  [/\bAI\b/g, 'ây ai'],
  [/\bVIP\b/g, 'víp'],
  [/\bOK\b/g, 'ô kê'],
  [/\bGB\b/g, 'gi ga bai'],
  [/\bMB\b/g, 'mê ga bai'],
  [/\bKB\b/g, 'ki lô bai']
];

const VI_FRACTIONS_MAP = { '1/2': 'một phần hai', '1/3': 'một phần ba', '2/3': 'hai phần ba', '1/4': 'một phần tư', '3/4': 'ba phần tư', '1/5': 'một phần năm', '1/10': 'một phần mười' };

const VI_TONE_BY_CHAR = {
  à: 'huyen', ằ: 'huyen', ầ: 'huyen', è: 'huyen', ề: 'huyen', ì: 'huyen', ò: 'huyen', ồ: 'huyen', ờ: 'huyen', ù: 'huyen', ừ: 'huyen', ỳ: 'huyen',
  á: 'sac', ắ: 'sac', ấ: 'sac', é: 'sac', ế: 'sac', í: 'sac', ó: 'sac', ố: 'sac', ớ: 'sac', ú: 'sac', ứ: 'sac', ý: 'sac',
  ả: 'hoi', ẳ: 'hoi', ẩ: 'hoi', ẻ: 'hoi', ể: 'hoi', ỉ: 'hoi', ỏ: 'hoi', ổ: 'hoi', ở: 'hoi', ủ: 'hoi', ử: 'hoi', ỷ: 'hoi',
  ã: 'nga', ẵ: 'nga', ẫ: 'nga', ẽ: 'nga', ễ: 'nga', ĩ: 'nga', õ: 'nga', ỗ: 'nga', ỡ: 'nga', ũ: 'nga', ữ: 'nga', ỹ: 'nga',
  ạ: 'nang', ặ: 'nang', ậ: 'nang', ẹ: 'nang', ệ: 'nang', ị: 'nang', ọ: 'nang', ộ: 'nang', ợ: 'nang', ụ: 'nang', ự: 'nang', ỵ: 'nang'
};

const VI_TONE_META = {
  ngang: { name: 'Thanh Ngang', code: '33', desc: 'Bằng phẳng, cao vừa, đều hơi' },
  huyen: { name: 'Thanh Huyền', code: '21', desc: 'Trầm xuống nhẹ nhàng, êm sâu' },
  sac: { name: 'Thanh Sắc', code: '35', desc: 'Lên cao dứt khoát từ vừa đến đỉnh' },
  hoi: { name: 'Thanh Hỏi', code: '213', desc: 'Hạ thấp xuống rồi nhích lên nhẹ' },
  nga: { name: 'Thanh Ngã', code: '3ʔ5', desc: 'Lên gãy có ngắt thanh hầu (HN rất rõ)' },
  nang: { name: 'Thanh Nặng', code: '3ʔ1', desc: 'Rơi nhanh, ngắn và dứt khoát xuống thấp' }
};

const VI_INITIALS_LIST = ['ngh', 'ng', 'nh', 'ch', 'tr', 'th', 'ph', 'kh', 'gh', 'gi', 'qu', 'b', 'c', 'd', 'đ', 'g', 'h', 'k', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'x'];
const VI_CODAS_LIST = ['ch', 'nh', 'ng', 'c', 'm', 'n', 'p', 't', 'i', 'y', 'u', 'o'];

function stripViToneOnly(str) {
  return String(str || '').normalize('NFD').replace(/[\u0300\u0301\u0303\u0309\u0323]/g, '').normalize('NFC');
}

/**
 * Decomposes a Vietnamese syllable into exact textbook phonology:
 * Initial (Âm đầu) · Rime/Nucleus (Vần) · Coda (Âm cuối) · Tone (6 Thanh điệu) · Regional note.
 */
export function analyzeVietnameseSyllable(rawSyll, region = 'vi-HN') {
  const clean = String(rawSyll || '').replace(/[^A-Za-zÀ-ỹ]/g, '').toLowerCase();
  if (!clean) return null;

  let toneId = 'ngang';
  for (const ch of clean) {
    if (VI_TONE_BY_CHAR[ch]) { toneId = VI_TONE_BY_CHAR[ch]; break; }
  }
  const base = stripViToneOnly(clean);
  let initial = '∅';
  let rime = base;
  for (const ini of VI_INITIALS_LIST) {
    if (base.startsWith(ini) && base.length > ini.length) {
      if (ini === 'gi' && base === 'gì') { initial = 'gi'; rime = 'i'; break; }
      initial = ini;
      rime = base.slice(ini.length);
      break;
    }
  }
  let coda = '∅';
  let nucleus = rime;
  for (const cd of VI_CODAS_LIST) {
    if (rime.endsWith(cd) && rime.length > cd.length) {
      coda = cd;
      nucleus = rime.slice(0, rime.length - cd.length);
      break;
    }
  }

  let tip = '';
  if (toneId === 'nga' && region === 'vi-HN') tip = 'Ngắt thanh hầu rõ (khác thanh Hỏi).';
  else if (toneId === 'hoi' && region === 'vi-HN') tip = 'Hạ xuống rồi uốn nhẹ lên, không gãy.';
  else if ((toneId === 'hoi' || toneId === 'nga') && region === 'vi-SG') tip = 'Miền Nam phát âm mượt gần nhau — nhớ phân biệt chính tả.';
  else if (initial === 'tr' || initial === 'ch') tip = 'Giữ tách bạch âm đầu tr (uốn nhẹ) vs ch.';
  else if (initial === 's' || initial === 'x') tip = 'Giữ tách bạch âm đầu s (uốn nhẹ) vs x.';
  else if (initial === 'r' || initial === 'd' || initial === 'gi') tip = region === 'vi-HN' ? 'Đọc dịu nhẹ, chuẩn chính tả.' : 'Tách âm r rung nhẹ rõ hơn.';
  else if (['p', 't', 'c', 'ch'].includes(coda)) tip = 'Âm cuối tắc khép miệng nhanh, không bật hơi.';

  return {
    word: rawSyll.trim(),
    initial,
    nucleus,
    coda,
    toneId,
    tone: VI_TONE_META[toneId],
    tip
  };
}

export function decomposeVietnamesePhonetics(text, region = 'vi-HN', maxTokens = 16) {
  const normalized = normalizeVietnameseText(text, region);
  const tokens = normalized.split(/[\s,.;:!?()“”"']+/g).filter((t) => /[A-Za-zÀ-ỹ]/.test(t));
  return tokens
    .slice(0, maxTokens)
    .map((tok) => analyzeVietnameseSyllable(tok, region))
    .filter(Boolean);
}

/**
 * Full Vietnamese phonetic & semantic text normalizer:
 * expands dates, times, VND/USD/RMB currencies, units, percentages,
 * abbreviations, and numbers according to the selected region (North vs South).
 */
export function normalizeVietnameseText(text, region = 'vi-HN') {
  const southStyle = region === 'vi-SG';
  let s = String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/[*_`~#]+/g, '')
    .replace(/\s*\/[ˈˌa-zæɑɒɔəɜɛɪʊʌθðʃʒŋɾɹɫː.\-]+\//gi, ' ')
    .replace(/\s*[•|→]\s*/g, ', ')
    .trim();
  if (!s) return '';

  // 1. Dates dd/mm/yyyy & short dd/mm after "ngày|hôm|mùng" (avoid duplicating "ngày")
  s = s.replace(/(ngày\s+)?\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/gi, (_, hasPrefix, d, m, y) => (
    `${hasPrefix || 'ngày '}${numberToVietnameseWords(d, { southStyle })} tháng ${numberToVietnameseWords(m, { southStyle })} năm ${numberToVietnameseWords(y, { southStyle })}`
  ));
  s = s.replace(/\b(ngày|hôm|mùng)\s+(\d{1,2})\/(\d{1,2})\b/gi, (_, kw, d, m) => (
    `${kw} ${numberToVietnameseWords(d, { southStyle })} tháng ${numberToVietnameseWords(m, { southStyle })}`
  ));
  s = s.replace(/\b(\d\/\d{1,2})\b/g, (m) => VI_FRACTIONS_MAP[m] || m);
  // 2. Times 08:30 or 8h30 + km/h + m/s + tr. 15
  s = s.replace(/\b(\d{1,2})[:h](\d{2})\b/gi, (_, h, min) => {
    const mm = Number(min);
    const hhWord = numberToVietnameseWords(Number(h), { southStyle });
    return mm === 0
      ? `${hhWord} giờ`
      : `${hhWord} giờ ${numberToVietnameseWords(mm, { southStyle })} phút`;
  });
  s = s.replace(/\btr\.\s*(\d+)/gi, (_, p) => `trang ${numberToVietnameseWords(p, { southStyle })}`);
  // 3. Abbreviations & Vietnamese titles + common tech loanwords
  for (const [re, rep] of VI_ABBREVIATIONS) {
    s = s.replace(re, rep);
  }
  // 4. Currency (VND, k, tr, USD, RMB) — JS \b fails after Unicode 'đ', use negative lookahead!
  s = s.replace(/\b(\d{1,3}(?:[.,]\d{3})+|\d+)\s*(?:VNĐ|VND|vnđ|đ|₫)(?![A-Za-zÀ-ỹ0-9])/g, (_, n) => (
    `${numberToVietnameseWords(n.replace(/[.,]/g, ''), { southStyle })} đồng`
  ));
  s = s.replace(/\b(\d+)\s*tr(?![A-Za-zÀ-ỹ0-9])/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} triệu đồng`);
  s = s.replace(/\b(\d+)k\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} ${southStyle ? 'ngàn' : 'nghìn'}`);
  s = s.replace(/\$(\d+(?:[.,]\d{1,2})?)/g, (_, n) => `${numberToVietnameseWords(n, { southStyle })} đô la`);
  s = s.replace(/¥(\d+(?:[.,]\d{1,2})?)/g, (_, n) => `${numberToVietnameseWords(n, { southStyle })} nhân dân tệ`);
  // 5. Units, percentages & symbols
  s = s
    .replace(/(-?\d+(?:[.,]\d{1,2})?)\s*km\/h\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} ki-lô-mét trên giờ`)
    .replace(/(-?\d+(?:[.,]\d{1,2})?)\s*m\/s\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} mét trên giây`)
    .replace(/(-?\d+(?:[.,]\d{1,2})?)\s*°C/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} độ Cê`)
    .replace(/(-?\d+(?:[.,]\d{1,2})?)\s*°F/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} độ Ép`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*%/g, (_, n) => `${numberToVietnameseWords(n, { southStyle })} phần trăm`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*km\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} ki-lô-mét`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*kg\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} ki-lô-gam`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*cm\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} xen-ti-mét`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*mm\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} mi-li-mét`)
    .replace(/(\d+(?:[.,]\d{1,2})?)\s*ml\b/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} mi-li-lít`)
    .replace(/(\d+)\s*m²/gi, (_, n) => `${numberToVietnameseWords(n, { southStyle })} mét vuông`)
    .replace(/\s*&\s*/g, ' và ')
    .replace(/\s*≈\s*/g, ' xấp xỉ ')
    .replace(/\s*\+\s*/g, ' cộng ');
  // 6. Standalone numbers (integers/decimals)
  s = s.replace(/\b(\d{1,3}(?:[.,]\d{3})+|\d+(?:[.,]\d{1,2})?)\b/g, (m) => {
    if (/^\d{1,3}(?:[.,]\d{3})+$/.test(m)) return numberToVietnameseWords(m.replace(/[.,]/g, ''), { southStyle });
    return numberToVietnameseWords(m, { southStyle });
  });

  return s.replace(/\s+/g, ' ').replace(/\s+([,.;:!?])/g, '$1').trim();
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
// 6. AUTHENTIC PROSODY, PHONETIC NORMALIZER & INTONATION CLAUSE PLANNER
// ============================================================================

const ABBR_DOT_PLACEHOLDER = '∯';

const EN_ABBREVIATIONS = [
  [/\bDr\./g, `Doctor`],
  [/\bMr\./g, `Mister`],
  [/\bMrs\./g, `Missus`],
  [/\bMs\./g, `Miss`],
  [/\bProf\./g, `Professor`],
  [/\bSt\./g, `Saint`],
  [/\bJr\./g, `Junior`],
  [/\bSr\./g, `Senior`],
  [/\be\.g\./gi, 'for example'],
  [/\bi\.e\./gi, 'that is'],
  [/\betc\./gi, 'et cetera'],
  [/\bvs\./gi, 'versus'],
  [/\bU\.S\.A?\./g, 'United States'],
  [/\bU\.K\./g, 'United Kingdom'],
  [/\ba\.m\./gi, `A M`],
  [/\bp\.m\./gi, `P M`],
  [/\bNo\.\s*(?=\d)/g, 'number ']
];

/**
 * Phonetic pre-processor: expands symbols/abbreviations so TTS voices
 * never pause weirdly or read literal slashes/units (works for EN & ZH).
 */
export function normalizePhoneticText(text, lang = 'auto', region = 'vi-HN') {
  if (lang === 'vi') return normalizeVietnameseText(text, region);
  let s = String(text || '')
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/[*_`~#]+/g, '')
    .replace(/\s*[•|→]\s*/g, ', ')
    .trim();
  if (!s) return '';

  const hasZh = /[\u4E00-\u9FFF]/.test(s);
  const hasViUnique = /[ăâđêôơưằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữựảãạẻẽẹỉĩịỏõọủũụỷỹỵ]/i.test(s);
  const effLang = lang === 'zh' ? 'zh' : lang === 'en' ? 'en' : (hasZh ? 'zh' : hasViUnique ? 'vi' : 'en');
  if (effLang === 'vi') return normalizeVietnameseText(text, region);

  if (effLang === 'zh') {
    // Strip inline parenthetical Pinyin hints when Hanzi is present so Chinese TTS reads pure Mandarin
    if (hasZh) {
      s = s.replace(/\s*[（(][A-Za-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü\s'’\-0-9.,!?]+[)）]/g, '');
    }
    s = s
      .replace(/(-?\d+(?:\.\d+)?)\s*°C/gi, '$1摄氏度')
      .replace(/(-?\d+(?:\.\d+)?)\s*°F/gi, '$1华氏度')
      .replace(/(\d+(?:\.\d+)?)\s*%/g, '百分之$1')
      .replace(/\s*&\s*/g, '和');
  } else {
    // Strip inline IPA /.../ transcriptions when accompanied by English words
    if (/[A-Za-z]/.test(s)) {
      s = s.replace(/\s*\/[ˈˌa-zæɑɒɔəɜɛɪʊʌθðʃʒŋɾɹɫː.\-]+\//gi, ' ');
    }
    for (const [re, rep] of EN_ABBREVIATIONS) {
      s = s.replace(re, rep);
    }
    s = s
      .replace(/\bw\/o\b/gi, 'without')
      .replace(/\bw\//gi, 'with ')
      .replace(/(-?\d+(?:\.\d+)?)\s*°C/gi, '$1 degrees Celsius')
      .replace(/(-?\d+(?:\.\d+)?)\s*°F/gi, '$1 degrees Fahrenheit')
      .replace(/(\d+(?:\.\d+)?)\s*%/g, '$1 percent')
      .replace(/\$(\d+(?:\.\d+)?)/g, '$1 dollars')
      .replace(/\s*&\s*/g, ' and ');
  }

  return s.replace(/\s+/g, ' ').trim();
}

export function cleanTextForSpeech(text, lang = 'auto', region = 'vi-HN') {
  const raw = String(text || '');
  const cleaned = normalizePhoneticText(raw, lang, region);
  return cleaned || raw.trim();
}

const EN_WH_REGEX = /^(who|whom|whose|what|which|where|when|why|how)\b/i;
const EN_WH_AFTER_INTRO_REGEX = /^(?:so|well|now|hey|oh|actually|wait|excuse me|by the way|tell me|and|but|please|sorry)[,!]?\s+(?:who|whom|whose|what|which|where|when|why|how)\b/i;
const EN_TAG_QUESTION_REGEX = /,\s*(?:isn't|aren't|wasn't|weren't|don't|doesn't|didn't|won't|wouldn't|can't|couldn't|shouldn't|haven't|hasn't|hadn't|is|are|was|were|do|does|did|will|would|can|could|should|have|has|had|shall)\s+(?:i|you|he|she|it|we|they|there)\s*\?$/i;
const EN_ALT_QUESTION_REGEX = /\b(?:or)\s+[a-z][a-z\s'-]{0,28}\?$/i;

const ZH_A_NOT_A_REGEX = /(是不是|有没有|能不能|可不可以|好不好|对不对|行不行|去不去|来不来|想不想|要不要|喜欢不喜欢|知道不知道|还是)/;

const VI_WH_REGEX = /\b(ai|gì|nào|đâu|bao giờ|khi nào|tại sao|vì sao|làm sao|thế nào|bao nhiêu|mấy|bằng cách nào)\b/i;
const VI_YESNO_REGEX = /\b(không|chưa|phải không|đúng không|nhỉ|nhé|hả|à|ư|được không|có thể không)\s*[?？]*$/i;
const VI_POLITE_REGEX = /^(hãy|vui lòng|xin mời|mời|bạn nhớ|lưu ý|đừng quên|thả lỏng|chú ý)/i;

function splitClauses(text, lang, region = 'vi-HN') {
  const normalized = cleanTextForSpeech(text, lang, region);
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

  // Protect decimal dots & stray abbreviations before clause splitting
  const shielded = normalized.replace(/(\d)\.(\d)/g, `$1${ABBR_DOT_PLACEHOLDER}$2`);
  const tokens = shielded
    .split(/(?<=[.!?;:,\u2026])\s+/)
    .map((s) => s.replaceAll(ABBR_DOT_PLACEHOLDER, '.').trim())
    .filter(Boolean);
  if (tokens.length <= 1) return [normalized];
  const minCommaLen = 24;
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
 * Pure phonological & tone-sandhi analyzer for live Voice Studio diagnostics.
 * Returns concise, accurate tips tailored to the selected country/region.
 */
export function analyzePhoneticAndToneHints(text, config = {}) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const hasZh = /[\u4E00-\u9FFF]/.test(raw);
  const hasViUnique = /[ăâđêôơưằắẳẵặầấẩẫậềếểễệồốổỗộờớởỡợừứửữựảãạẻẽẹỉĩịỏõọủũụỷỹỵ]/i.test(raw);
  const lang = ['zh', 'en', 'vi'].includes(config.lang) ? config.lang : (hasZh ? 'zh' : hasViUnique ? 'vi' : 'en');
  const hints = [];

  if (lang === 'vi') {
    const region = VIETNAMESE_REGIONS[config.region] ? config.region : 'vi-HN';
    const hasHoi = /[ảẳẩẻểỉỏổởủửỷ]/i.test(raw);
    const hasNga = /[ãẵẫẽễĩõỗỡũữỹ]/i.test(raw);
    if (hasHoi && hasNga) {
      hints.push(
        region === 'vi-HN'
          ? { tag: 'Thanh Hỏi – Ngã', tone: 'amber', text: 'Giọng Hà Nội phân biệt rõ Hỏi (xuống rồi lên nhẹ) và Ngã (gãy ngắt thanh hầu).' }
          : { tag: 'Thanh Hỏi – Ngã', tone: 'amber', text: 'Chú ý cặp Hỏi – Ngã để phân biệt đúng ngữ nghĩa (vd: mả/mã, nghỉ/nghĩ, hỏi/hõi).' }
      );
    } else if (hasHoi || hasNga) {
      hints.push({ tag: 'Thanh điệu', tone: 'amber', text: 'Bảo toàn độ cao thanh điệu tự nhiên (giới hạn pitch ±0.04 để không méo dấu).' });
    }
    if (/\b(?:tr|ch)[a-zà-ỹ]|\b(?:s|x)[a-zà-ỹ]/i.test(raw)) {
      hints.push({ tag: 'Phụ âm đầu', tone: 'cyan', text: 'Đọc rõ cặp tr/ch, s/x theo chuẩn chính tả để tránh nhầm nghĩa từ đồng âm.' });
    }
    if (/\b(?:gi|d|r)[a-zà-ỹ]/i.test(raw)) {
      hints.push(
        region === 'vi-HN'
          ? { tag: 'Âm r / d / gi', tone: 'emerald', text: 'Hà Nội phát âm r/d/gi dịu nhẹ; đọc chậm rõ chữ giúp giữ sắc thái trang trọng.' }
          : { tag: 'Âm r / d / gi', tone: 'emerald', text: 'Miền Trung/Nam tách âm r rung nhẹ với d/gi rõ nét hơn.' }
      );
    }
    if (/\d|TP\.HCM|TS\.|PGS\.|GS\.|ThS\.|BS\.|°C|%|VNĐ|\d+đ(?![A-Za-zÀ-ỹ])|\d+k\b/i.test(raw)) {
      hints.push({
        tag: 'Chuẩn hóa số & viết tắt',
        tone: 'purple',
        text: region === 'vi-SG'
          ? 'Tự động đổi số/ngày/tiền tệ theo lối Sài Gòn ("ngàn", "lẻ") trước khi đọc.'
          : 'Tự động đổi số/ngày/tiền tệ theo chuẩn Hà Nội ("nghìn", "linh") trước khi đọc.'
      });
    }
    if (/[?？]/.test(raw)) {
      hints.push({ tag: 'Ngữ điệu câu hỏi', tone: 'indigo', text: 'Câu hỏi tiếng Việt lên/hạ nhẹ ở trợ từ cuối (không, chưa, nhỉ, nhé) và vẫn giữ chuẩn 6 dấu.' });
    }
    return hints.slice(0, 5);
  }

  if (lang === 'en') {
    const accent = ACCENT_PROFILES[config.accent] ? config.accent : 'US';
    const lower = raw.toLowerCase();
    const flapWords = lower.match(/\b(water|better|city|little|butter|pretty|letter|bottle|started|getting|later|butter)\b/g);
    if (flapWords?.length) {
      const uniq = Array.from(new Set(flapWords)).slice(0, 3).join(', ');
      hints.push(
        accent === 'UK'
          ? { tag: 'Âm /t/ Anh RP', tone: 'cyan', text: `Bật rõ /t/ sắc gọn ở: ${uniq} (không lướt /ɾ/ kiểu Mỹ).` }
          : accent === 'IE'
            ? { tag: 'Slit-t Ireland', tone: 'cyan', text: `Đọc /t/ răng mềm nhẹ hơi ở: ${uniq}.` }
            : { tag: 'Flap /ɾ/', tone: 'cyan', text: `Âm /t/ giữa 2 nguyên âm lướt nhẹ gần /d/ (flap /ɾ/) ở: ${uniq}.` }
      );
    }
    const bathWords = lower.match(/\b(bath|dance|class|fast|ask|pass|can't|half|glass|laugh|schedule)\b/g);
    if (bathWords?.length) {
      const uniq = Array.from(new Set(bathWords)).slice(0, 3).join(', ');
      hints.push(
        accent === 'UK'
          ? { tag: 'TRAP–BATH (UK)', tone: 'amber', text: `Kéo dài nguyên âm /ɑː/ sang trọng (schedule /ˈʃedʒ.uːl/) ở: ${uniq}.` }
          : { tag: 'Nguyên âm (US/AU)', tone: 'amber', text: `Mở âm /æ/ gọn (schedule /ˈskedʒ.uːl/ kiểu Mỹ) ở: ${uniq}.` }
      );
    }
    if (/\b[a-z]*(?:er|ar|or|ir|ur)\b/i.test(lower)) {
      hints.push(
        accent === 'US' || accent === 'IE'
          ? { tag: 'Rhotic /r/', tone: 'emerald', text: 'Cong lưỡi giữ rõ âm /r/ cuối âm tiết (chuẩn rhotic).' }
          : { tag: 'Non-rhotic', tone: 'emerald', text: 'Lược /r/ cuối âm tiết trước phụ âm/cuối câu, kéo nhẹ nguyên âm trước.' }
      );
    }
    if (/\b(kn|wr|gn)[a-z]+|\b[a-z]+mb\b/i.test(lower)) {
      hints.push({ tag: 'Âm câm', tone: 'rose', text: 'Chú ý chữ câm (kn-/wr-/gn- hoặc -mb cuối) — không đọc thành âm tiếng Việt.' });
    }
    if (/th/.test(lower)) {
      hints.push({ tag: 'Âm th /θ,ð/', tone: 'purple', text: 'Đặt đầu lưỡi chạm nhẹ răng trên khi phát âm "th" (tránh đọc /t/ hoặc /d/).' });
    }
    if (/[a-z]+ed\b/i.test(lower)) {
      hints.push({ tag: 'Đuôi -ed', tone: 'indigo', text: 'Sau t/d đọc /ɪd/; sau âm vô thanh (p,k,f,s,sh,ch) đọc /t/; còn lại đọc /d/.' });
    }
  } else {
    const region = CHINESE_REGIONS[config.region] ? config.region : 'zh-CN';
    const sandhi33 = raw.match(/(你好|很好|可以|水果|小姐|手表|所以|我也|你很|买水|洗脸|老虎|广场|表演|演讲|展览|理解|永远|影响|管理)/g);
    if (sandhi33?.length) {
      hints.push({ tag: 'Biến điệu 3+3', tone: 'amber', text: `Hai thanh 3 liền nhau (${Array.from(new Set(sandhi33)).slice(0, 3).join(', ')}) → chữ đầu đọc nâng lên gần thanh 2.` });
    }
    if (/一[^\s，。！？,.!?]/.test(raw)) {
      hints.push({ tag: 'Biến điệu 一 (yī)', tone: 'cyan', text: 'Trước thanh 4 đọc yì (一定, 一样); trước thanh 1/2/3 đọc yí (一天, 一起, 一般).' });
    }
    if (/不[^\s，。！？,.!?]/.test(raw)) {
      hints.push({ tag: 'Biến điệu 不 (bù)', tone: 'rose', text: 'Trước thanh 4 đọc bú (不是, 不去, 不对, 不客气); giữ bù trước thanh 1/2/3.' });
    }
    if (/[十是吃说长山师中真]|\b(?:zh|ch|sh)/i.test(raw)) {
      hints.push(
        region === 'zh-TW'
          ? { tag: 'Cuốn lưỡi Đài Loan', tone: 'emerald', text: 'Giọng Đài Loan (zh-TW) phát âm zh/ch/sh mềm và nhẹ hơn Bắc Kinh.' }
          : { tag: 'Cuốn lưỡi zh/ch/sh', tone: 'emerald', text: 'Phân biệt rõ cuốn lưỡi zh/ch/sh (十 shí) với thẳng lưỡi z/c/s (四 sì).' }
      );
    }
    if (/[去学句举女绿鱼]|(?:[jqx][uǖǘǚǜ])/i.test(raw)) {
      hints.push({ tag: 'Âm tròn môi ü', tone: 'purple', text: 'Sau j / q / x luôn đọc âm tròn môi ü (tuy viết bỏ hai dấu chấm).' });
    }
    if (ZH_A_NOT_A_REGEX.test(raw)) {
      hints.push({ tag: 'Câu hỏi A-không-A', tone: 'indigo', text: 'Câu hỏi lựa chọn/chính phản giữ cuối câu cân bằng, không kéo cao đột ngột như tiếng Anh.' });
    }
  }

  return hints.slice(0, 5);
}

/**
 * Generates an expressive, phonologically-grounded clause playback plan.
 * Every clause has `{ text, kind, pitch, rate, pauseAfterMs }`.
 */
export function buildProsodyPlan(text, config = {}) {
  const {
    lang = 'en', // 'en' | 'zh' | 'vi'
    accent = 'US',
    region = lang === 'vi' ? 'vi-HN' : 'zh-CN',
    persona = null,
    baseRate = 0.92,
    basePitch = 1.0,
    warmth = 0.65,
    breathPauseMs = 160,
    expressive = true,
    pauseMultiplier = 1.0
  } = config;

  const cleaned = cleanTextForSpeech(text, lang, region);
  if (!cleaned) return [];
  const clauses = expressive ? splitClauses(cleaned, lang, region) : [cleaned];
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
          const isTag = EN_TAG_QUESTION_REGEX.test(clause);
          const isWh = EN_WH_REGEX.test(clause) || EN_WH_AFTER_INTRO_REGEX.test(clause);
          const isAlt = !isWh && !isTag && EN_ALT_QUESTION_REGEX.test(clause);
          if (isWh) {
            kind = 'wh_question';
            pitchDelta = reg.whQuestionDrop * span;
          } else if (isTag) {
            kind = 'tag_question';
            pitchDelta = reg.yesNoRise * 0.55 * span;
          } else if (isAlt) {
            kind = 'alternative_question';
            pitchDelta = reg.statementDrop * 0.65 * span;
            rateDelta = -0.015;
          } else {
            kind = 'yesno_question';
            pitchDelta = reg.yesNoRise * span;
            rateDelta = 0.01;
          }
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
          const hasParticle = /[吗嗎呢吧啊呀哇啦哦嘛呐][？?]?$/.test(clause);
          const isANotA = ZH_A_NOT_A_REGEX.test(clause);
          if (isANotA && !hasParticle) {
            kind = 'a_not_a_question';
            pitchDelta = Math.min(cap, reg.questionLift * 0.2);
          } else {
            kind = 'question';
            pitchDelta = Math.min(cap, (hasParticle ? reg.questionLift : reg.questionLift * 0.55));
          }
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
        // 6-TONE-SAFE: keep Vietnamese pitch shifts strictly bounded (<= 0.042) so diacritics stay authentic!
        const reg = VIETNAMESE_REGIONS[region]?.prosody || VIETNAMESE_REGIONS['vi-HN'].prosody;
        const stability = Number(persona?.toneStability) || 0.93;
        const cap = Math.min(0.042, 0.048 * (1.25 - stability * 0.42));
        if (isQ) {
          const isWh = VI_WH_REGEX.test(clause);
          const isYn = VI_YESNO_REGEX.test(clause);
          if (isWh && !isYn) {
            kind = 'wh_question';
            pitchDelta = Math.max(-cap, -0.015);
            rateDelta = -0.01;
          } else {
            kind = 'yesno_question';
            pitchDelta = Math.min(cap, reg.questionLift);
            rateDelta = 0.01;
          }
        } else if (VI_POLITE_REGEX.test(clause)) {
          kind = 'polite_guidance';
          pitchDelta = Math.max(-cap, -0.012);
          rateDelta = -0.03;
          if (!isLast) pauseAfterMs = Math.round(safePause * 1.12);
        } else if (isExc) {
          kind = 'exclamation';
          pitchDelta = Math.min(cap, 0.03);
          rateDelta = 0.025;
        } else if (isComma) {
          kind = 'continuation';
          pitchDelta = Math.min(cap, 0.012);
        } else {
          kind = 'statement';
          pitchDelta = Math.max(-cap, reg.statementDrop * (0.7 + warmth * 0.35));
          if (isLast && clauses.length > 1) rateDelta = -0.022;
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
  if (p && p.cloudModel && p.cloudSpeaker) {
    return { provider: 'cf', model: p.cloudModel, speaker: p.cloudSpeaker, accent: p.accent, gender: p.gender };
  }
  const vi = VIETNAMESE_VOICE_PERSONAS[personaId];
  if (vi && vi.fptVoice && vi.azureVoice) {
    return { provider: 'vi_cloud', fptVoice: vi.fptVoice, azureVoice: vi.azureVoice, region: vi.region, gender: vi.gender };
  }
  return null;
}

const ZH_PERSONA_TO_CLOUD_ID = {
  xiaoxiao: 'zh_cn_xiaoxiao',
  yunxi: 'zh_cn_yunxi',
  yunjian: 'zh_cn_yunjian',
  xiaoyi: 'zh_cn_xiaoyi',
  xiaochen: 'zh_cn_xiaochen',
  hsiaochen: 'zh_tw_hsiaochen',
  yunjhe: 'zh_tw_yunjhe',
  hiugaai: 'zh_hk_hiugaai'
};

export function getAllowedChineseCloudTtsVoice(personaId) {
  const p = CHINESE_VOICE_PERSONAS[personaId];
  if (!p) return null;
  const voiceId = ZH_PERSONA_TO_CLOUD_ID[p.id];
  if (!voiceId) return null;
  return {
    provider: 'zh_cloud',
    voiceId,
    region: p.region,
    gender: p.gender,
    title: p.title
  };
}

/**
 * Computes rich Broadcast Studio Acoustic DNA metadata for any of the 27 personas
 * (Vocal register, fundamental F0 frequency range, recommended Studio Mastering preset,
 * breathing cadence, and ideal study scenarios).
 */
export function getPersonaStudioDna(persona) {
  if (!persona) return null;
  const isMale = persona.gender === 'male';
  const bright = Number(persona?.meters?.brightness ?? 55);
  const pace = Number(persona?.meters?.pace ?? 52);
  const expr = Number(persona?.meters?.expressiveness ?? 65);

  let vocalRegister = 'Mezzo-Soprano';
  let f0RangeHz = '185–235 Hz';
  let recommendedPreset = 'podcast_warm';
  let micCharacter = 'Condenser Studio Warm';

  if (isMale) {
    if (bright <= 24) {
      vocalRegister = 'Bass-Baritone';
      f0RangeHz = '92–128 Hz';
      recommendedPreset = 'audiobook_velvet';
      micCharacter = 'Shure SM7B • Deep Chest';
    } else if (bright <= 38) {
      vocalRegister = 'Warm Baritone';
      f0RangeHz = '108–148 Hz';
      recommendedPreset = 'podcast_warm';
      micCharacter = 'Neumann U87 • Smooth Warmth';
    } else {
      vocalRegister = 'Lyric Tenor';
      f0RangeHz = '125–168 Hz';
      recommendedPreset = 'bbc_broadcast';
      micCharacter = 'Broadcast Crisp • Bright Mid';
    }
  } else {
    if (bright >= 80) {
      vocalRegister = 'Bright Soprano';
      f0RangeHz = '225–285 Hz';
      recommendedPreset = 'kids_crystal';
      micCharacter = 'AKG C414 • Airy & Lively';
    } else if (bright >= 64) {
      vocalRegister = 'Clear Lyric Soprano';
      f0RangeHz = '195–250 Hz';
      recommendedPreset = 'bbc_broadcast';
      micCharacter = 'Neumann U87 • Crystal RP/HSK';
    } else {
      vocalRegister = 'Warm Alto';
      f0RangeHz = '165–215 Hz';
      recommendedPreset = 'ielts_exam';
      micCharacter = 'MKH 416 • Balanced Academic';
    }
  }

  return {
    vocalRegister,
    f0RangeHz,
    recommendedPreset,
    micCharacter,
    cadenceLabel: pace >= 65 ? 'Linh hoạt • Phản xạ nhanh' : pace <= 42 ? 'Điềm tĩnh • Chậm rõ từng âm' : 'Cân bằng • Tự nhiên chuẩn',
    expressionLabel: expr >= 75 ? 'Giàu sắc thái kể chuyện' : expr <= 52 ? 'Điềm đạm học thuật / bản tin' : 'Ấm áp giao tiếp chuẩn mực'
  };
}

/**
 * 4 Pro Multi-Speaker Broadcast Audition Scripts so learners can test the full
 * 7-Stage Studio Mastering Rack + multi-actor voice contrast in 1 click!
 */
export const STUDIO_AUDITION_SCRIPTS = [
  {
    id: 'en_podcast_us',
    lang: 'en',
    icon: '🎙️',
    title: 'Podcast Phòng Thu (Mỹ: Thalia ↔ Zeus)',
    desc: 'Nghe tương phản Nữ Sáng & Nam Siêu Trầm qua 7 tầng Mastering DSP',
    turns: [
      {
        label: '👩‍🏫 Cô Thalia (US)',
        text: 'Welcome back to our bilingual studio! Today we are tuning every consonant for crystal clarity.',
        options: { lang: 'en', accent: 'US', enPersona: 'en_us_thalia', enVoiceURI: '' }
      },
      {
        label: '🎙️ MC Zeus (US)',
        text: 'That is right, Thalia. Notice the warm chest resonance and calm, steady rhythm on every phrase.',
        options: { lang: 'en', accent: 'US', enPersona: 'en_us_zeus', enVoiceURI: '' }
      }
    ]
  },
  {
    id: 'en_ielts_uk',
    lang: 'en',
    icon: '🎓',
    title: 'Phỏng Vấn IELTS Anh–Anh (Pandora ↔ Draco)',
    desc: 'Chuẩn BBC Oxford RP, bật /t/ sắc nét, lên xuống ngữ điệu tự nhiên',
    turns: [
      {
        label: '👑 Cô Pandora (UK)',
        text: 'Good afternoon! Could you tell me what inspires you to practise languages every single day?',
        options: { lang: 'en', accent: 'UK', enPersona: 'en_gb_pandora', enVoiceURI: '' }
      },
      {
        label: '🎩 Thầy Draco (UK)',
        text: 'Certainly! Consistent listening with authentic studio voices makes speaking feel completely natural.',
        options: { lang: 'en', accent: 'UK', enPersona: 'en_gb_draco', enVoiceURI: '' }
      }
    ]
  },
  {
    id: 'zh_studio_dialogue',
    lang: 'zh',
    icon: '🇨🇳',
    title: 'Hội Thoại Chuẩn HSK (Hiểu Hiểu ↔ Vân Kiện)',
    desc: 'Tương phản Nữ Bắc Kinh chuẩn HSK & Nam trầm thuyết minh bảo toàn 4 thanh',
    turns: [
      {
        label: '👩‍🏫 Cô Hiểu Hiểu (CN)',
        text: '欢迎来到中文录音室！今天我们一起用最清晰的声音练习标准普通话。',
        options: { lang: 'zh', zhRegion: 'zh-CN', zhPersona: 'xiaoxiao', zhVoiceURI: '' }
      },
      {
        label: '🎙️ Thầy Vân Kiện (CN)',
        text: '没错，只要放慢一点节奏，把每一个声调读饱满，发音就会特别好听。',
        options: { lang: 'zh', zhRegion: 'zh-CN', zhPersona: 'yunjian', zhVoiceURI: '' }
      }
    ]
  },
  {
    id: 'vi_broadcast_pair',
    lang: 'vi',
    icon: '🇻🇳',
    title: 'Phát Thanh Song Giọng (Minh Đức HN ↔ Ngọc Mai SG)',
    desc: 'Kiểm chứng độ chuẩn 6 thanh điệu, đọc số tiền & chuẩn hóa ngữ âm Bắc – Nam',
    turns: [
      {
        label: '🎙️ Anh Minh Đức (Hà Nội)',
        text: 'Xin chào các bạn! Hôm nay trời Hà Nội 24°C, rất thích hợp để luyện phát âm chuẩn 6 thanh điệu.',
        options: { lang: 'vi', viRegion: 'vi-HN', viPersona: 'hn_minh_duc', viVoiceURI: '' }
      },
      {
        label: '🌺 Cô Ngọc Mai (Sài Gòn)',
        text: 'Dạ đúng rồi anh! Chỉ cần 15 phút mỗi tối cùng phòng thu chuyên nghiệp, giọng đọc sẽ hay và tự tin hẳn lên.',
        options: { lang: 'vi', viRegion: 'vi-SG', viPersona: 'sg_ngoc_mai', viVoiceURI: '' }
      }
    ]
  }
];
