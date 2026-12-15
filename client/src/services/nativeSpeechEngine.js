/**
 * NATIVE SPEECH ENGINE (Hệ Thống Giọng Đọc Chuẩn Bản Ngữ 100% & Tốc Độ Siêu Chi Tiết)
 * - Tốc độ đọc linh hoạt từ 0.5x (Siêu chậm cho bé tập đánh vần/phonics) đến 1.25x (Siêu tốc).
 * - Tùy chọn giọng chuẩn bản ngữ: Anh - Mỹ (US), Anh - Anh (UK), Anh - Úc (AU).
 * - Tùy chọn nhân vật: Cô giáo bản ngữ, Thầy giáo bản ngữ, Bạn nhỏ AI.
 * - Cơ chế kép Dual-Engine: Kết hợp phát âm phòng thu từ điển thực tế (Native Human Studio)
 *   và công nghệ Web Speech API Neural Voice cho câu & ngữ cảnh.
 * - Đồng bộ thời gian thực toàn hệ thống qua localStorage & CustomEvent.
 */

export const STORAGE_KEY = 'kids_native_voice_settings_v1';

export const SPEED_PRESETS = [
  {
    value: 0.5,
    label: '0.5x Siêu Chậm',
    title: 'Rùa Con Tập Đọc',
    desc: 'Bóc tách từng âm tiết & phụ âm cuối',
    icon: '🐢',
    badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40'
  },
  {
    value: 0.75,
    label: '0.75x Chậm Rãi',
    title: 'Luyện Ngữ Âm Phonics',
    desc: 'Phù hợp cho bé mới bắt đầu làm quen từ',
    icon: '🦥',
    badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
  },
  {
    value: 0.9,
    label: '0.9x Chuẩn Bé Học',
    title: 'Khuyên Dùng Cambridge',
    desc: 'Tốc độ tối ưu cho phản xạ mầm non & tiểu học',
    icon: '🚶',
    badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-400/40'
  },
  {
    value: 1.0,
    label: '1.0x Bản Ngữ Chuẩn',
    title: 'Tự Nhiên 100%',
    desc: 'Tốc độ giao tiếp hàng ngày của người bản xứ',
    icon: '🏃',
    badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-400/40'
  },
  {
    value: 1.25,
    label: '1.25x Siêu Tốc',
    title: 'Thử Thách Phản Xạ',
    desc: 'Dành cho bé đã thuộc từ và thi tài',
    icon: '🚀',
    badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-400/40'
  }
];

export const VOLUME_PRESETS = [
  { value: 0.0, label: '0%', title: 'Tắt tiếng', icon: '🔇' },
  { value: 0.25, label: '25%', title: 'Thì thầm nhẹ', icon: '🔈' },
  { value: 0.5, label: '50%', title: 'Vừa phải', icon: '🔉' },
  { value: 0.75, label: '75%', title: 'Tiêu chuẩn', icon: '🔊' },
  { value: 0.9, label: '90%', title: 'Rõ ràng', icon: '📢' },
  { value: 1.0, label: '100%', title: 'Tối đa HD', icon: '🔥' }
];

export const DELAY_PRESETS = [
  { value: 0, label: '0s', title: 'Đọc ngay lập tức', icon: '⚡' },
  { value: 1000, label: '1s', title: 'Chờ 1 giây', icon: '⏱️' },
  { value: 2000, label: '2s', title: 'Chờ 2 giây (Chuẩn)', icon: '⏳' },
  { value: 3000, label: '3s', title: 'Chờ 3 giây suy nghĩ', icon: '🧘' },
  { value: 5000, label: '5s', title: 'Chờ 5 giây tự nhẩm', icon: '🐢' }
];

export const ACCENT_PROFILES = {
  US: {
    id: 'US',
    name: 'Anh - Mỹ (American)',
    flag: '🇺🇸',
    langCode: 'en-US',
    humanVoiceType: 2,
    description: 'Chuẩn phát âm phổ biến toàn cầu & Cambridge US'
  },
  UK: {
    id: 'UK',
    name: 'Anh - Anh (British RP)',
    flag: '🇬🇧',
    langCode: 'en-GB',
    humanVoiceType: 1,
    description: 'Chuẩn âm điệu Hoàng gia Anh & Oxford University'
  },
  AU: {
    id: 'AU',
    name: 'Anh - Úc (Australian)',
    flag: '🇦🇺',
    langCode: 'en-AU',
    humanVoiceType: 2,
    description: 'Ngữ điệu tự nhiên, ấm áp & gần gũi'
  }
};

export const VOICE_PERSONAS = {
  female: {
    id: 'female',
    title: 'Cô Giáo Truyền Cảm',
    desc: 'Giọng nữ sáng rõ, ấm áp & giàu biểu cảm kể chuyện',
    icon: '👩‍🏫',
    pitch: 1.08
  },
  male: {
    id: 'male',
    title: 'Thầy Giáo Ấm Áp',
    desc: 'Giọng nam vang rõ, nhấn nhá dứt khoát & vui nhộn',
    icon: '👨‍🏫',
    pitch: 0.94
  },
  kid: {
    id: 'kid',
    title: 'Bạn Nhỏ Vui Nhộn AI',
    desc: 'Giọng thiếu nhi trong trẻo, hào hứng & tràn năng lượng',
    icon: '👧',
    pitch: 1.18
  }
};

export const SAMPLE_TEST_WORDS = [
  { word: 'butterfly', emoji: '🦋', ipa: '/ˈbʌt.ə.flaɪ/', meaning: 'con bướm' },
  { word: 'sunflower', emoji: '🌻', ipa: '/ˈsʌnˌflaʊ.ər/', meaning: 'hoa hướng dương' },
  { word: 'astronaut', emoji: '👨‍🚀', ipa: '/ˈæs.trə.nɔːt/', meaning: 'phi hành gia' },
  { word: 'delicious', emoji: '🧁', ipa: '/dɪˈlɪʃ.əs/', meaning: 'thơm ngon' },
  { word: 'Look! A tiny frog just hopped into my backpack!', emoji: '🐸', ipa: '/frɒɡ/', meaning: 'Ếch con nhảy vào ba lô' }
];

export const CHINESE_REGIONS = {
  'zh-CN': {
    id: 'zh-CN',
    name: 'Phổ Thông Bắc Kinh (zh-CN)',
    flag: '🇨🇳',
    langCode: 'zh-CN',
    desc: 'Chuẩn HSK quốc tế 3.0 • Âm uốn lưỡi & thanh điệu chuẩn Bắc Kinh'
  },
  'zh-TW': {
    id: 'zh-TW',
    name: 'Quốc Ngữ Đài Loan (zh-TW)',
    flag: '🇹🇼',
    langCode: 'zh-TW',
    desc: 'Ngữ điệu mềm mại, êm tai & rõ từng âm tiết dễ bắt chước'
  },
  'zh-SG': {
    id: 'zh-SG',
    name: 'Hoa Ngữ Singapore (zh-SG)',
    flag: '🇸🇬',
    langCode: 'zh-SG',
    desc: 'Phổ thông hiện đại rõ ràng, nhịp điệu cân bằng'
  },
  'zh-HK': {
    id: 'zh-HK',
    name: 'Hồng Kông / Quảng Đông (zh-HK)',
    flag: '🇭🇰',
    langCode: 'zh-HK',
    desc: 'Phục vụ giao tiếp thương mại khu vực Đại Vùng Vịnh'
  }
};

export const CHINESE_VOICE_PERSONAS = {
  xiaoxiao: {
    id: 'xiaoxiao',
    gender: 'female',
    title: 'Cô Hiểu Hiểu (Xiaoxiao)',
    desc: 'Giọng nữ phát thanh viên ấm áp, truyền cảm chuẩn HSK nhất',
    icon: '👩‍🏫',
    pitch: 1.04,
    keywords: ['xiaoxiao', 'xiaoyan', 'hsiaochen', 'google 普通话', 'tingting', 'mei-jia']
  },
  yunxi: {
    id: 'yunxi',
    gender: 'male',
    title: 'Thầy Vân Hy (Yunxi)',
    desc: 'Giọng nam thanh niên sáng rõ, kể chuyện & đối thoại tự nhiên',
    icon: '👨‍🏫',
    pitch: 0.94,
    keywords: ['yunxi', 'yunjian', 'yunyang', 'yunjhe', 'kangkang', 'male']
  },
  xiaoyi: {
    id: 'xiaoyi',
    gender: 'female',
    title: 'Em Tiểu Nghĩa (Xiaoyi)',
    desc: 'Giọng trẻ trung trong trẻo, giàu biểu cảm vui tươi cho học viên',
    icon: '👧',
    pitch: 1.12,
    keywords: ['xiaoyi', 'xiaoshuang', 'xiaoyou', 'xiaomeng', 'hsiaoyu', 'yaoyao']
  },
  yunjian: {
    id: 'yunjian',
    gender: 'male',
    title: 'Thầy Vân Kiện (Yunjian)',
    desc: 'Giọng nam trầm ổn, uy lực & rõ ràng từng thanh mẫu',
    icon: '🎙️',
    pitch: 0.89,
    keywords: ['yunjian', 'yunfeng', 'yunye', 'yunze', 'yunyang', 'male']
  }
};

export const CHINESE_READING_MODES = {
  natural: {
    id: 'natural',
    title: 'Tự Nhiên Diễn Cảm',
    desc: 'Ngắt nghỉ theo dấu câu (，。？！) như người bản xứ',
    icon: '🎙️'
  },
  char_by_char: {
    id: 'char_by_char',
    title: 'Siêu Chi Tiết Từng Chữ',
    desc: 'Đọc cả từ -> Tách chậm từng Hán tự -> Đọc lại hoàn chỉnh',
    icon: '🧩'
  },
  shadowing_3x: {
    id: 'shadowing_3x',
    title: 'Shadowing 3 Tốc Độ',
    desc: 'Chậm 0.60x -> Vừa 0.85x -> Chuẩn 1.05x khắc sâu thanh điệu',
    icon: '🔁'
  }
};

export const CHINESE_SAMPLE_PHRASES = [
  { zh: '你好！很高兴认识你！', pinyin: 'Nǐ hǎo! Hěn gāoxìng rènshi nǐ!', vi: 'Chào bạn! Rất vui được làm quen!', icon: '👋' },
  { zh: '四是四，十是十。', pinyin: 'Sì shì sì, shí shì shí.', vi: 'Luyện âm s/sh & thanh 4 vs thanh 2', icon: '🎯' },
  { zh: '我们越来越喜欢学中文了！', pinyin: 'Wǒmen yuèláiyuè xǐhuan xué Zhōngwén le!', vi: 'Cấu trúc 越来越 chuẩn HSK 3.0', icon: '🌟' },
  { zh: '请问，坐高铁去北京需要多长时间？', pinyin: 'Qǐngwèn, zuò gāotiě qù Běijīng xūyào duōcháng shíjiān?', vi: 'Xin hỏi đi tàu cao tốc tới Bắc Kinh mất bao lâu?', icon: '🚅' },
  { zh: '只要坚持每天练习，就一定能考过HSK！', pinyin: 'Zhǐyào jiānchí měitiān liànxí, jiù yídìng néng kǎoguò HSK!', vi: 'Chỉ cần kiên trì mỗi ngày là chắc chắn đỗ HSK!', icon: '🏆' }
];

export const VIETNAMESE_VOICE_PERSONAS = {
  hanoi_male_warm: {
    id: 'hanoi_male_warm',
    gender: 'male',
    region: 'Hà Nội',
    badge: 'Khuyên dùng',
    title: 'Anh Minh — Trai Hà Nội Trầm Ấm',
    shortTitle: 'Anh Minh (Hà Nội)',
    desc: 'Chất giọng nam Hà Nội trưởng thành, trầm ấm, điềm đạm, nhả chữ tròn vành rõ nghĩa',
    icon: '🎙️',
    pitch: 0.94,
    fallbackPitchShift: -0.18,
    rate: 0.9,
    warmth: 0.85,
    breathPauseMs: 170,
    endDrop: -0.05,
    keywords: [
      'namminh',
      'nam minh',
      'vi-vn-namminh',
      'microsoft an',
      'an online',
      'an - vietnamese',
      'wavenet-d',
      'wavenet-b',
      'neural2-d',
      'standard-d',
      'standard-b',
      'vi-vn-x-gft',
      'male',
      'man'
    ]
  },
  hanoi_male_radio: {
    id: 'hanoi_male_radio',
    gender: 'male',
    region: 'Hà Nội',
    badge: 'Siêu trầm',
    title: 'MC Tuấn — Radio Đêm Hà Nội',
    shortTitle: 'MC Tuấn (Radio)',
    desc: 'Âm sắc trầm sâu lắng, nhịp chậm rãi & ngắt hơi êm như phát thanh viên podcast đêm',
    icon: '🌙',
    pitch: 0.86,
    fallbackPitchShift: -0.2,
    rate: 0.84,
    warmth: 0.95,
    breathPauseMs: 240,
    endDrop: -0.075,
    keywords: [
      'namminh',
      'nam minh',
      'vi-vn-namminh',
      'microsoft an',
      'wavenet-d',
      'standard-d',
      'neural2-d',
      'vi-vn-x-gft',
      'male'
    ]
  },
  hanoi_male_bright: {
    id: 'hanoi_male_bright',
    gender: 'male',
    region: 'Hà Nội',
    badge: 'Trẻ trung',
    title: 'Anh Khôi — Nam Hà Nội Sáng Rõ',
    shortTitle: 'Anh Khôi (Sáng)',
    desc: 'Trẻ trung, nam tính, rõ âm dứt khoát — hợp đọc nghĩa từ vựng & nhắc lịch nhanh gọn',
    icon: '👨‍🏫',
    pitch: 1.0,
    fallbackPitchShift: -0.14,
    rate: 0.96,
    warmth: 0.55,
    breathPauseMs: 120,
    endDrop: -0.02,
    keywords: [
      'namminh',
      'nam minh',
      'vi-vn-namminh',
      'microsoft an',
      'wavenet-b',
      'standard-b',
      'vi-vn-x-gft',
      'male'
    ]
  },
  hanoi_female_warm: {
    id: 'hanoi_female_warm',
    gender: 'female',
    region: 'Hà Nội',
    badge: 'Dịu dàng',
    title: 'Cô Hoài My — Nữ Hà Nội Ấm Áp',
    shortTitle: 'Cô Hoài My',
    desc: 'Giọng nữ miền Bắc nhẹ nhàng, chuẩn phổ thông, truyền cảm & thân thiện',
    icon: '👩‍🏫',
    pitch: 1.02,
    fallbackPitchShift: 0,
    rate: 0.94,
    warmth: 0.72,
    breathPauseMs: 145,
    endDrop: -0.02,
    keywords: [
      'hoaimy',
      'hoai my',
      'vi-vn-hoaimy',
      'wavenet-a',
      'wavenet-c',
      'neural2-a',
      'standard-a',
      'standard-c',
      'google tiếng việt',
      'female',
      'woman'
    ]
  },
  saigon_female_soft: {
    id: 'saigon_female_soft',
    gender: 'female',
    region: 'Miền Nam',
    badge: 'Êm ái',
    title: 'Chị Linh — Nữ Miền Nam Mềm Mại',
    shortTitle: 'Chị Linh',
    desc: 'Ngọt ngào, gần gũi (ưu tiên giọng Apple Linh khi dùng iPhone, iPad hoặc Mac)',
    icon: '🌸',
    pitch: 1.04,
    fallbackPitchShift: 0,
    rate: 0.93,
    warmth: 0.68,
    breathPauseMs: 150,
    endDrop: -0.02,
    keywords: ['linh', 'mai', 'chi', 'female', 'woman', 'google tiếng việt']
  }
};

export const VIETNAMESE_READING_MODES = {
  natural: {
    id: 'natural',
    title: 'Tự Nhiên Trầm Ấm',
    desc: 'Ngắt nghỉ theo dấu câu vừa phải, hạ giọng êm cuối câu',
    icon: '🎙️',
    rateMultiplier: 1.0,
    pauseMultiplier: 1.0,
    pitchOffset: 0
  },
  storytelling: {
    id: 'storytelling',
    title: 'Kể Chuyện / Podcast',
    desc: 'Nhịp chậm nhẹ, nghỉ hơi sâu & hạ âm cuối mềm mại',
    icon: '☕',
    rateMultiplier: 0.9,
    pauseMultiplier: 1.45,
    pitchOffset: -0.03
  },
  slow_clear: {
    id: 'slow_clear',
    title: 'Chậm Rõ Từng Ý',
    desc: 'Chậm rãi 0.78x giúp nghe rõ từng vần và thanh điệu',
    icon: '🐢',
    rateMultiplier: 0.78,
    pauseMultiplier: 1.35,
    pitchOffset: -0.01
  },
  encouraging: {
    id: 'encouraging',
    title: 'Động Viên & Nhắc Lịch',
    desc: 'Tươi ấm, gọn gàng, vẫn giữ trọn nét trầm nam tính',
    icon: '✨',
    rateMultiplier: 1.03,
    pauseMultiplier: 0.85,
    pitchOffset: 0.02
  }
};

export const VIETNAMESE_SAMPLE_PHRASES = [
  {
    text: 'Chào em, Hà Nội hôm nay thật dịu nhẹ. Cố gắng thêm một chút thôi nhé, rồi mọi thứ sẽ thật rực rỡ.',
    label: 'Chào Hà Nội trầm ấm',
    icon: '🍂'
  },
  {
    text: 'Đừng vội vàng quá, cứ học từng chút một mỗi ngày. Kiên trì mới là điều làm nên khác biệt.',
    label: 'Động viên học tập',
    icon: '🌟'
  },
  {
    text: 'Đã đến giờ nghỉ ngơi và uống một cốc nước ấm rồi. Hít thở thật sâu, thả lỏng vai ra nhé.',
    label: 'Nhắc lịch sức khỏe',
    icon: '☕'
  },
  {
    text: 'Chỉ số cơ thể của bạn đang tiến triển rất tốt. Giữ vững chế độ ăn cân bằng và tập luyện đều đặn nhé.',
    label: 'Đọc BMI & Calo',
    icon: '💪'
  },
  {
    text: 'Chiều thu bên hồ Gươm, gió heo may khẽ thổi qua hàng liễu rủ, mang theo mùi hoa sữa thoang thoảng.',
    label: 'Radio kể chuyện đêm',
    icon: '🌙'
  },
  {
    text: 'Nồi đồng nấu ốc, nồi đất nấu ếch. Trăm năm trong cõi người ta, chữ tài chữ mệnh khéo là ghét nhau.',
    label: 'Thử độ tròn vành rõ chữ',
    icon: '🎯'
  }
];

export const DEFAULT_VOICE_SETTINGS = {
  accent: 'US',
  gender: 'female',
  rate: 0.92,
  pitch: 1.06,
  volume: 1.0,
  mode: 'hybrid', // 'hybrid' | 'studio' | 'tts'
  expressive: true,
  repeatCount: 1, // 1 | 2 | 3
  repeatDelayMs: 500,
  startDelayMs: 0, // Immediate playback (no pre-speech wait timer)
  autoPlayOnCardFlip: true,
  syncGlobalSpeech: true,
  // Super-detailed Mandarin Chinese Studio settings
  zhRegion: 'zh-CN',
  zhPersona: 'xiaoxiao',
  zhRate: 0.9,
  zhPitch: 1.03,
  zhVolume: 1.0,
  zhMode: 'natural',
  // Super-detailed Vietnamese Studio settings (Default: Hanoi warm deep male)
  viPersona: 'hanoi_male_warm',
  viRate: 0.9,
  viPitch: 0.94,
  viVolume: 1.0,
  viWarmth: 0.85,
  viMode: 'natural',
  viBreathPauseMs: 170,
  viSmartPitch: true,
  viVoiceURI: ''
};

// In-Memory cache & current audio controller
let currentSettings = null;
let lastSettingsRaw = null;
let currentAudioElement = null;
let playbackToken = 0;
let currentSpeakingState = {
  isSpeaking: false,
  word: null
};
let currentCountdownState = {
  remainingMs: 0,
  totalMs: 0,
  word: null
};
let skipDelayFlag = false;

const listeners = new Set();
const countdownListeners = new Set();

function notifyVoiceListeners(merged) {
  listeners.forEach(fn => {
    try {
      fn(merged);
    } catch (e) {
      console.error(e);
    }
  });
}

/**
 * Load Voice Settings from localStorage
 */
export function getVoiceSettings() {
  if (currentSettings) return { ...currentSettings };
  if (typeof window === 'undefined') return { ...DEFAULT_VOICE_SETTINGS };

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    lastSettingsRaw = raw;
    if (raw) {
      currentSettings = { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(raw) };
    } else {
      currentSettings = { ...DEFAULT_VOICE_SETTINGS };
    }
  } catch (err) {
    console.warn('[NativeSpeechEngine] Error reading voice settings from storage:', err);
    currentSettings = { ...DEFAULT_VOICE_SETTINGS };
  }

  return { ...currentSettings };
}

/**
 * Save & broadcast Voice Settings
 */
export function saveVoiceSettings(newSettings) {
  const merged = { ...getVoiceSettings(), ...newSettings };
  currentSettings = merged;

  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(merged);
      lastSettingsRaw = serialized;
      localStorage.setItem(STORAGE_KEY, serialized);
      window.dispatchEvent(new CustomEvent('kids-voice-settings-changed', { detail: merged }));
    } catch (err) {
      console.warn('[NativeSpeechEngine] Error persisting voice settings:', err);
    }
  }

  notifyVoiceListeners(merged);
  return merged;
}

if (typeof window !== 'undefined') {
  const syncFromExternalStorage = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === lastSettingsRaw) return;
      lastSettingsRaw = raw;
      const merged = raw ? { ...DEFAULT_VOICE_SETTINGS, ...JSON.parse(raw) } : { ...DEFAULT_VOICE_SETTINGS };
      currentSettings = merged;
      window.dispatchEvent(new CustomEvent('kids-voice-settings-changed', { detail: merged }));
      notifyVoiceListeners(merged);
    } catch {}
  };
  window.addEventListener('storage', (e) => {
    if (!e.key || e.key === STORAGE_KEY) syncFromExternalStorage();
  });
  window.addEventListener('kids-vault-updated', (e) => {
    const detail = e?.detail;
    if (!detail || detail.kind === 'cloud_delta' || detail.kind === 'hydrated') {
      if (!Array.isArray(detail?.keys) || detail.keys.includes(STORAGE_KEY)) {
        syncFromExternalStorage();
      }
    }
  });
}

/**
 * Subscribe to Voice Settings updates
 */
export function subscribeVoiceSettings(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

/**
 * Clamp and update global speech rate, volume & pre-read delay cleanly for English, Chinese, Vietnamese, or synced.
 */
export function updateMasterAudioControls({ rate, volume, delayMs, lang = 'both', syncBoth } = {}) {
  const cur = getVoiceSettings();
  const shouldSync = syncBoth !== undefined ? Boolean(syncBoth) : (cur.syncGlobalSpeech !== false || lang === 'both');
  const patch = {};

  if (rate !== undefined && Number.isFinite(Number(rate))) {
    const cleanRate = Math.max(0.4, Math.min(1.5, +Number(rate).toFixed(2)));
    if (lang === 'vi') {
      patch.viRate = Math.max(0.55, Math.min(1.4, cleanRate));
    } else {
      if (shouldSync || lang === 'en' || lang === 'both') patch.rate = cleanRate;
      if (shouldSync || lang === 'zh' || lang === 'both') patch.zhRate = cleanRate;
    }
  }

  if (volume !== undefined && Number.isFinite(Number(volume))) {
    const cleanVol = Math.max(0.0, Math.min(1.0, +Number(volume).toFixed(2)));
    if (shouldSync || lang === 'en' || lang === 'both') patch.volume = cleanVol;
    if (shouldSync || lang === 'zh' || lang === 'both') patch.zhVolume = cleanVol;
    if (shouldSync || lang === 'vi' || lang === 'both') patch.viVolume = cleanVol;
  }

  if (delayMs !== undefined && Number.isFinite(Number(delayMs))) {
    patch.startDelayMs = Math.max(0, Math.min(5000, Math.round(Number(delayMs) / 100) * 100));
  }

  return saveVoiceSettings(patch);
}

function emitCountdownState(remainingMs, totalMs, word) {
  currentCountdownState = { remainingMs, totalMs, word };
  countdownListeners.forEach((fn) => {
    try {
      fn(currentCountdownState);
    } catch (e) { }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-speech-countdown', {
      detail: currentCountdownState
    }));
  }
}

export function subscribeSpeechCountdown(callback) {
  countdownListeners.add(callback);
  return () => countdownListeners.delete(callback);
}

export function getCountdownState() {
  return { ...currentCountdownState };
}

/**
 * Skip an active pre-speech countdown immediately so audio begins right away.
 */
export function skipPreSpeechDelay() {
  skipDelayFlag = true;
}

/**
 * Configurable pre-speech countdown timer (default 2000ms = 2 seconds before speaking).
 * Broadcasts live remaining time every 100ms and cancels cleanly if a new word or stopSpeaking() arrives.
 */
export async function waitPreSpeechDelay(myToken) {
  // Pre-speech wait timer removed per user preference: speak immediately!
  emitCountdownState(0, 0, null);
  skipDelayFlag = false;
  return myToken === playbackToken;
}

/**
 * Stop any ongoing speech or audio playback
 */
export function stopSpeaking() {
  playbackToken += 1;
  skipDelayFlag = false;
  emitCountdownState(0, 0, null);

  if (currentAudioElement) {
    try {
      currentAudioElement.pause();
      currentAudioElement.currentTime = 0;
    } catch (e) { }
    currentAudioElement = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      if (window.speechSynthesis.paused) {
        window.speechSynthesis.resume();
      }
      window.speechSynthesis.cancel();
    } catch (e) { }
  }

  setSpeakingState(false, null);
}

function setSpeakingState(isSpeaking, word) {
  currentSpeakingState = { isSpeaking, word };
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kids-speaking-state-changed', {
      detail: currentSpeakingState
    }));
  }
}

/**
 * Check currently active speaking state
 */
export function getSpeakingState() {
  return { ...currentSpeakingState };
}

/**
 * Returns human studio audio URL from high-fidelity native recordings (Cambridge/Oxford database)
 */
export function getNativeHumanAudioUrl(word, accent = 'US') {
  if (!word || typeof word !== 'string') return null;
  const clean = word.trim().toLowerCase().replace(/[^a-z0-9\s-]/g, '');
  if (!clean) return null;

  const profile = ACCENT_PROFILES[accent] || ACCENT_PROFILES.US;
  const voiceType = profile.humanVoiceType || 2; // 2 = US, 1 = UK

  // Direct high-speed human studio native MP3 endpoint
  return `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(clean)}&type=${voiceType}`;
}

let cachedVoices = [];
function updateVoices() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      const v = window.speechSynthesis.getVoices();
      if (v && v.length > 0) {
        cachedVoices = v;
        window.dispatchEvent(new CustomEvent('kids-voices-loaded', { detail: { count: v.length } }));
      }
    } catch (e) { }
  }
}
updateVoices();
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    if (typeof window.speechSynthesis.addEventListener === 'function') {
      window.speechSynthesis.addEventListener('voiceschanged', updateVoices);
    } else {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
  } catch (e) { }
}

/**
 * Intelligently match best Web Speech API Voice
 */
function scoreVoiceQuality(v, targetLangPrefix, genderKeywords) {
  let score = 0;
  const nameLower = (v.name || '').toLowerCase();
  const langLower = (v.lang || '').toLowerCase().replace('_', '-');

  if (targetLangPrefix && langLower.startsWith(targetLangPrefix)) score += 45;
  if (nameLower.includes('online (natural)') || nameLower.includes('neural')) score += 260;
  else if (nameLower.includes('natural')) score += 200;

  ['google', 'aria', 'ana', 'jenny', 'sonia', 'libby', 'natasha', 'hoaimy', 'namminh', 'linh'].forEach(kw => {
    if (nameLower.includes(kw)) score += 140;
  });
  ['enhanced', 'premium', 'siri', 'samantha', 'karen', 'victoria'].forEach(kw => {
    if (nameLower.includes(kw)) score += 90;
  });

  // Penalize robotic legacy desktop SAPI5 voices unless explicitly Online/Natural
  if (!nameLower.includes('natural') && !nameLower.includes('online')) {
    ['david', 'zira', 'mark', 'hazel', 'richard', 'george', 'desktop'].forEach(kw => {
      if (nameLower.includes(kw)) score -= 160;
    });
  }

  genderKeywords.forEach(kw => {
    if (nameLower.includes(kw)) score += 25;
  });
  return score;
}

export function hasExpressiveNeuralVoice(langPrefix = 'en') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  const rawVoices = window.speechSynthesis.getVoices();
  const voices = (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  return (voices || []).some(v => {
    const langOk = v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(langPrefix);
    if (!langOk) return false;
    const n = (v.name || '').toLowerCase();
    return n.includes('natural') || n.includes('neural') || n.includes('online') || n.includes('google') || n.includes('enhanced') || n.includes('siri');
  });
}

/**
 * Intelligently match best Web Speech API Voice (Neural/Natural voices prioritized strongly)
 */
export function findBestWebSpeechVoice(accent = 'US', gender = 'female') {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const rawVoices = window.speechSynthesis.getVoices();
  const voices = (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  if (!voices || voices.length === 0) return null;

  const profile = ACCENT_PROFILES[accent] || ACCENT_PROFILES.US;
  const targetLang = profile.langCode.toLowerCase();

  const matchingLangVoices = voices.filter(v =>
    v.lang && v.lang.toLowerCase().replace('_', '-').startsWith(targetLang.substring(0, 5))
  );
  const fallbackEnVoices = voices.filter(v =>
    v.lang && v.lang.toLowerCase().startsWith('en')
  );
  const candidatePool = matchingLangVoices.length > 0 ? matchingLangVoices : fallbackEnVoices;
  if (candidatePool.length === 0) return voices[0] || null;

  const isFemale = gender === 'female' || gender === 'kid';
  const genderKeywords = isFemale
    ? ['female', 'ana', 'aria', 'jenny', 'sonia', 'libby', 'samantha', 'victoria', 'karen', 'serena']
    : ['male', 'guy', 'ryan', 'daniel', 'alex', 'andrew', 'christopher', 'eric', 'steffan'];

  let bestVoice = candidatePool[0];
  let bestScore = -9999;
  candidatePool.forEach(v => {
    const score = scoreVoiceQuality(v, targetLang, genderKeywords);
    if (score > bestScore) {
      bestScore = score;
      bestVoice = v;
    }
  });
  return bestVoice;
}

/**
 * Clean Vietnamese meaning text so TTS reads naturally (strips parenthetical hints/symbols)
 */
export function formatVietnameseForSpeech(rawMeaning) {
  if (!rawMeaning) return '';
  const original = String(rawMeaning).trim();
  const stripped = original
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*\[[^\]]*\]/g, '')
    .replace(/\s*\/\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped || original;
}

export function getAvailableChineseVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const rawVoices = window.speechSynthesis.getVoices();
  const voices = (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  return (voices || [])
    .filter(v => v.lang && /^zh(-|_)?(cn|hans|tw|hant|hk|sg|mo)?/i.test(v.lang))
    .map(v => ({
      name: v.name,
      lang: v.lang,
      localService: v.localService,
      isNeural: /natural|neural|online|google|enhanced|siri/i.test(v.name || '')
    }))
    .sort((a, b) => Number(b.isNeural) - Number(a.isNeural));
}

export function findBestChineseVoice(genderOrPersona = 'female', region = null) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const rawVoices = window.speechSynthesis.getVoices();
  const voices = (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  const zhVoices = (voices || []).filter(v =>
    v.lang && /^zh(-|_)?(cn|hans|tw|hant|hk|sg|mo)?/i.test(v.lang)
  );
  if (zhVoices.length === 0) return null;

  const settings = getVoiceSettings();
  const targetRegion = (region || settings.zhRegion || 'zh-CN').toLowerCase().replace('_', '-');
  const personaObj = CHINESE_VOICE_PERSONAS[genderOrPersona] || CHINESE_VOICE_PERSONAS[settings.zhPersona];
  const effectiveGender = personaObj ? personaObj.gender : (genderOrPersona === 'male' || genderOrPersona === 'yunjian' || genderOrPersona === 'yunxi' ? 'male' : 'female');
  const isFemale = effectiveGender !== 'male';

  const baseFemaleKws = ['xiaoxiao', 'xiaoyi', 'xiaoshuang', 'xiaochen', 'xiaohan', 'xiaomeng', 'xiaomo', 'xiaoqiu', 'xiaorui', 'xiaoxuan', 'xiaoyan', 'xiaoyou', 'hsiaochen', 'hsiaoyu', 'tingting', 'ting-ting', 'meijia', 'mei-jia', 'huihui', 'yaoyao', 'hanhan', 'female', 'woman', 'google 普通话'];
  const baseMaleKws = ['yunxi', 'yunjian', 'yunyang', 'yunfeng', 'yunhao', 'yunye', 'yunze', 'yunjhe', 'wanlung', 'kangkang', 'male', 'man'];
  const personaKws = personaObj?.keywords || [];
  const genderKeywords = isFemale ? baseFemaleKws : baseMaleKws;

  let best = zhVoices[0];
  let bestScore = -9999;
  zhVoices.forEach(v => {
    const langNorm = (v.lang || '').toLowerCase().replace('_', '-');
    const nameLower = (v.name || '').toLowerCase();
    let score = scoreVoiceQuality(v, targetRegion, genderKeywords);

    if (langNorm === targetRegion || langNorm.startsWith(targetRegion)) score += 110;
    else if (targetRegion === 'zh-cn' && langNorm.startsWith('zh-hans')) score += 90;
    else if (targetRegion === 'zh-tw' && langNorm.startsWith('zh-hant')) score += 90;
    else if (langNorm.startsWith('zh-cn')) score += 50;

    // Exact persona voice bonus
    personaKws.forEach((kw, idx) => {
      if (nameLower.includes(kw)) score += (180 - idx * 15);
    });

    // Penalize opposite-gender explicit voices strongly
    const oppKws = isFemale ? baseMaleKws : baseFemaleKws;
    oppKws.forEach(kw => {
      if (nameLower.includes(kw)) score -= 120;
    });

    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  });
  return best;
}

function getRawSpeechVoices() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  try {
    const rawVoices = window.speechSynthesis.getVoices();
    return (rawVoices && rawVoices.length > 0) ? rawVoices : cachedVoices;
  } catch {
    return cachedVoices;
  }
}

function classifyVietnameseVoice(voice) {
  if (!voice) {
    return {
      isNamMinh: false,
      isMicrosoftAn: false,
      isHoaiMy: false,
      isLinh: false,
      isGoogleMale: false,
      isGoogleFemale: false,
      isExplicitMale: false,
      isExplicitFemale: false,
      isNeural: false,
      isHanoiNeural: false,
      genderTag: 'unknown',
      badge: 'Mặc định trình duyệt'
    };
  }
  const name = String(voice.name || '');
  const uri = String(voice.voiceURI || '');
  const combined = `${name} ${uri}`.toLowerCase();

  const isNamMinh = /nam\s*minh|vi-vn-namminh/i.test(combined);
  const isMicrosoftAn = /\bmicrosoft\s+an\b|\ban\s+online\b|\ban\s*-\s*vietnamese|\ban\s+desktop/i.test(combined);
  const isHoaiMy = /hoai\s*my|vi-vn-hoaimy/i.test(combined);
  const isLinh = /\blinh\b/i.test(combined);
  const isGoogleMale = /(wavenet|neural2|standard|chirp3?-hd|studio)-[bd]\b/i.test(combined) || /vi-vn-x-gft/i.test(combined);
  const isGoogleFemale = /google\s+ti[eế]ng\s+vi[eệ]t/i.test(combined)
    || /(wavenet|neural2|standard)-[ac]\b/i.test(combined)
    || /vi-vn-x-vid/i.test(combined);

  const isExplicitMale = isNamMinh || isMicrosoftAn || isGoogleMale || /\b(male|man)\b/i.test(combined);
  const isExplicitFemale = !isExplicitMale && (
    isHoaiMy || isLinh || isGoogleFemale || /\b(female|woman)\b/i.test(combined)
  );
  const isNeural = /online\s*\(natural\)|natural|neural|google|enhanced|premium|siri/i.test(combined);
  const isHanoiNeural = isNamMinh && isNeural;

  let genderTag = 'unknown';
  if (isExplicitMale) genderTag = 'male';
  else if (isExplicitFemale) genderTag = 'female';

  let badge = 'Giọng hệ thống vi-VN';
  if (isHanoiNeural) badge = 'Neural Nam Hà Nội HD';
  else if (isNamMinh) badge = 'Nam Hà Nội';
  else if (isMicrosoftAn) badge = 'Nam Windows (Offline)';
  else if (isGoogleMale && isNeural) badge = 'Nam Neural';
  else if (isGoogleMale) badge = 'Nam vi-VN';
  else if (isHoaiMy) badge = 'Neural Nữ Hà Nội';
  else if (isLinh) badge = 'Nữ Apple (Linh)';
  else if (isGoogleFemale) badge = 'Nữ Google (Neural)';
  else if (isExplicitMale) badge = 'Giọng Nam vi-VN';
  else if (isExplicitFemale) badge = 'Giọng Nữ vi-VN';

  return {
    isNamMinh,
    isMicrosoftAn,
    isHoaiMy,
    isLinh,
    isGoogleMale,
    isGoogleFemale,
    isExplicitMale,
    isExplicitFemale,
    isNeural,
    isHanoiNeural,
    genderTag,
    badge
  };
}

function scoreVietnameseVoice(voice, personaObj, isFemaleTarget) {
  const nameLower = `${voice.name || ''} ${voice.voiceURI || ''}`.toLowerCase();
  const langNorm = (voice.lang || '').toLowerCase().replace('_', '-');
  const meta = classifyVietnameseVoice(voice);
  let score = 0;

  if (langNorm === 'vi-vn') score += 90;
  else if (langNorm.startsWith('vi')) score += 60;

  if (meta.isNeural) score += 130;
  if (/online\s*\(natural\)|neural/i.test(nameLower)) score += 90;

  if (!isFemaleTarget) {
    if (meta.isNamMinh) score += 460;
    else if (meta.isGoogleMale) score += 290;
    else if (meta.isMicrosoftAn) score += 260;
    else if (meta.isExplicitMale) score += 180;

    if (meta.isExplicitFemale) score -= 280;
  } else {
    if (personaObj?.id === 'saigon_female_soft' && meta.isLinh) score += 420;
    if (personaObj?.id === 'hanoi_female_warm' && meta.isHoaiMy) score += 420;
    if (meta.isExplicitFemale) score += 220;
    if (meta.isExplicitMale) score -= 240;
  }

  const personaKws = personaObj?.keywords || [];
  personaKws.forEach((kw, idx) => {
    if (nameLower.includes(kw)) score += Math.max(20, 120 - idx * 8);
  });

  if (voice.localService === false && !meta.isExplicitFemale && !isFemaleTarget) {
    score += 35;
  }

  return score;
}

export function getAvailableVietnameseVoices(personaOrGender = null) {
  const voices = getRawSpeechVoices();
  const settings = getVoiceSettings();
  const key = personaOrGender || settings.viPersona || 'hanoi_male_warm';
  const personaObj = VIETNAMESE_VOICE_PERSONAS[key] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
  const isFemaleTarget = key === 'female' || key === 'kid' || personaObj.gender === 'female';

  return (voices || [])
    .filter(v => v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('vi'))
    .map(v => {
      const meta = classifyVietnameseVoice(v);
      return {
        name: v.name,
        voiceURI: v.voiceURI || v.name,
        lang: v.lang,
        localService: Boolean(v.localService),
        isNeural: meta.isNeural,
        isHanoiNeural: meta.isHanoiNeural,
        isTrueMale: meta.isExplicitMale,
        genderTag: meta.genderTag,
        badge: meta.badge,
        score: scoreVietnameseVoice(v, personaObj, isFemaleTarget)
      };
    })
    .sort((a, b) => b.score - a.score);
}

export function findBestVietnameseVoice(personaOrGender = null, explicitVoiceURI = '') {
  const voices = getRawSpeechVoices();
  const viVoices = (voices || []).filter(v =>
    v.lang && v.lang.toLowerCase().replace('_', '-').startsWith('vi')
  );
  if (viVoices.length === 0) return null;

  const settings = getVoiceSettings();
  const targetURI = String(explicitVoiceURI !== undefined && explicitVoiceURI !== '' ? explicitVoiceURI : (settings.viVoiceURI || '')).trim();
  if (targetURI) {
    const exact = viVoices.find(v => (v.voiceURI || v.name) === targetURI || v.name === targetURI);
    if (exact) return exact;
  }

  const key = personaOrGender || settings.viPersona || 'hanoi_male_warm';
  const personaObj = VIETNAMESE_VOICE_PERSONAS[key] || (
    key === 'female' || key === 'kid'
      ? VIETNAMESE_VOICE_PERSONAS.hanoi_female_warm
      : VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm
  );
  const isFemaleTarget = key === 'female' || key === 'kid' || (VIETNAMESE_VOICE_PERSONAS[key] ? personaObj.gender === 'female' : false);

  let best = viVoices[0];
  let bestScore = -99999;
  viVoices.forEach(v => {
    const score = scoreVietnameseVoice(v, personaObj, isFemaleTarget);
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  });
  return best;
}

function getVietnameseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const viPersonaKey = options.viPersona || settings.viPersona || 'hanoi_male_warm';
  const persona = VIETNAMESE_VOICE_PERSONAS[viPersonaKey] || VIETNAMESE_VOICE_PERSONAS.hanoi_male_warm;
  const viModeKey = options.viMode || settings.viMode || 'natural';
  const readingMode = VIETNAMESE_READING_MODES[viModeKey] || VIETNAMESE_READING_MODES.natural;

  const warmthRaw = options.viWarmth ?? settings.viWarmth ?? persona.warmth ?? 0.85;
  const warmth = Math.max(0, Math.min(1, Number.isFinite(Number(warmthRaw)) ? Number(warmthRaw) : 0.85));

  const explicitViRate = options.viRate !== undefined ? Number(options.viRate) : undefined;
  const baseRateRaw = Number.isFinite(explicitViRate)
    ? explicitViRate
    : Number(settings.viRate ?? persona.rate ?? 0.9);
  const baseRate = Math.max(0.55, Math.min(1.4, Number.isFinite(baseRateRaw) ? baseRateRaw : 0.9));
  const slowFactor = options.slow ? 0.78 : readingMode.rateMultiplier;
  const applyModeMultiplier = !Number.isFinite(explicitViRate) || Boolean(options.viMode) || Boolean(options.slow);
  const effectiveRate = +Math.max(0.5, Math.min(1.45, baseRate * (applyModeMultiplier ? slowFactor : 1))).toFixed(2);

  const explicitViPitch = options.viPitch !== undefined ? Number(options.viPitch) : undefined;
  const rawPitchNum = Number.isFinite(explicitViPitch)
    ? explicitViPitch
    : Number(settings.viPitch ?? persona.pitch ?? 0.94);
  const rawPitch = Math.max(0.6, Math.min(1.3, Number.isFinite(rawPitchNum) ? rawPitchNum : 0.94));

  const smartPitch = options.viSmartPitch !== undefined ? Boolean(options.viSmartPitch) : (settings.viSmartPitch !== false);
  const voiceURI = options.viVoiceURI !== undefined ? options.viVoiceURI : (settings.viVoiceURI || '');
  const voice = findBestVietnameseVoice(viPersonaKey, voiceURI);
  const voiceMeta = classifyVietnameseVoice(voice);

  let smartPitchDelta = 0;
  if (smartPitch && persona.gender === 'male') {
    if (voiceMeta.isHanoiNeural || voiceMeta.isNamMinh) {
      smartPitchDelta = 0;
    } else if (voiceMeta.isExplicitMale) {
      smartPitchDelta = -0.04;
    } else {
      smartPitchDelta = persona.fallbackPitchShift ?? -0.18;
    }
  }

  const warmthPitchOffset = persona.gender === 'male' ? -0.04 * (warmth - 0.5) : 0;
  const unclampedPitch = rawPitch + smartPitchDelta + warmthPitchOffset + (readingMode.pitchOffset || 0) + (options.pitchBoost || 0);
  const effectivePitch = +Math.max(0.56, Math.min(1.3, unclampedPitch)).toFixed(2);

  const basePauseRaw = options.viBreathPauseMs ?? settings.viBreathPauseMs ?? persona.breathPauseMs ?? 170;
  const basePause = Math.max(40, Math.min(450, Number.isFinite(Number(basePauseRaw)) ? Number(basePauseRaw) : 170));
  const breathPauseMs = Math.round(basePause * readingMode.pauseMultiplier * (0.85 + warmth * 0.3));

  const endDrop = +(persona.endDrop * (0.65 + warmth * 0.65)).toFixed(3);

  const rawVol = options.viVolume ?? options.volume ?? settings.viVolume ?? settings.volume ?? 1.0;
  const volume = Math.max(0, Math.min(1, Number.isFinite(Number(rawVol)) ? Number(rawVol) : 1.0));

  return {
    persona,
    readingMode,
    voice,
    voiceMeta,
    warmth,
    rawPitch,
    smartPitch,
    smartPitchDelta: +smartPitchDelta.toFixed(2),
    effectivePitch,
    effectiveRate,
    breathPauseMs,
    endDrop,
    volume
  };
}

export function getVietnameseVoiceDiagnostics(settingsOverride = null) {
  const cfg = getVietnameseSpeechDefaults(settingsOverride || {});
  const availableViVoices = getAvailableVietnameseVoices(cfg.persona.id);
  const wantsMale = cfg.persona.gender === 'male';

  let statusTier = 'fallback';
  let statusLabel = 'Chưa tìm thấy gói giọng vi-VN trên trình duyệt';
  let recommendation = 'Mở trang bằng Microsoft Edge (có sẵn Microsoft NamMinh Online - giọng nam Hà Nội Neural miễn phí) hoặc cài gói giọng Tiếng Việt trong Cài đặt thiết bị.';

  if (cfg.voice) {
    if (wantsMale && cfg.voiceMeta.isHanoiNeural) {
      statusTier = 'optimal';
      statusLabel = 'Đang dùng giọng Neural Nam Hà Nội thật (NamMinh)';
      recommendation = 'Chất lượng tốt nhất: âm sắc nam Hà Nội tự nhiên, trầm ấm & không cần hạ tông giả lập.';
    } else if (wantsMale && cfg.voiceMeta.isExplicitMale) {
      statusTier = 'good';
      statusLabel = `Đang dùng giọng Nam thật (${cfg.voiceMeta.badge})`;
      recommendation = 'Nếu muốn giọng truyền cảm & mượt hơn nữa, bạn có thể mở web trên Microsoft Edge để dùng Microsoft NamMinh Online (Natural).';
    } else if (wantsMale) {
      statusTier = 'simulated';
      statusLabel = `Trình duyệt đang chỉ có giọng nền ${cfg.voiceMeta.isExplicitFemale ? 'nữ' : 'mặc định'} — đã tự hạ trầm ấm`;
      recommendation = 'Chrome/Cốc Cốc thường chỉ có sẵn Google Tiếng Việt (nữ). Để nghe giọng nam Hà Nội Neural thật (Microsoft NamMinh), hãy mở web bằng Microsoft Edge hoặc cài gói giọng Tiếng Việt (Microsoft An) trong Windows Settings -> Time & language -> Speech.';
    } else {
      statusTier = cfg.voiceMeta.isNeural ? 'optimal' : 'good';
      statusLabel = `Đang dùng ${cfg.voice.name}`;
      recommendation = 'Đã khớp giọng nữ tiếng Việt khả dụng trên thiết bị.';
    }
  }

  return {
    persona: cfg.persona,
    readingMode: cfg.readingMode,
    matchedVoiceName: cfg.voice?.name || null,
    matchedVoiceURI: cfg.voice ? (cfg.voice.voiceURI || cfg.voice.name) : '',
    isTrueMaleVoice: cfg.voiceMeta.isExplicitMale,
    isHanoiNeural: cfg.voiceMeta.isHanoiNeural,
    isNeural: cfg.voiceMeta.isNeural,
    genderTag: cfg.voiceMeta.genderTag,
    badge: cfg.voiceMeta.badge,
    rawPitch: cfg.rawPitch,
    effectivePitch: cfg.effectivePitch,
    smartPitchDelta: cfg.smartPitchDelta,
    effectiveRate: cfg.effectiveRate,
    breathPauseMs: cfg.breathPauseMs,
    availableViVoices,
    statusTier,
    statusLabel,
    recommendation
  };
}

function cleanVietnameseForUtterance(text) {
  const raw = String(text || '');
  const cleaned = raw
    .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu, ' ')
    .replace(/[*_`~#]+/g, '')
    .replace(/\s*[•|→]\s*/g, ', ')
    .replace(/\s+/g, ' ')
    .trim();
  return cleaned || raw.trim();
}

function splitExpressiveClauses(text, isChineseText = false, isVietnameseText = false) {
  const normalized = String(text || '').trim();
  if (!normalized) return [''];

  if (isVietnameseText) {
    const rawTokens = normalized.split(/(?<=[.!?;:,\u2026])\s+/).map(p => p.trim()).filter(Boolean);
    if (rawTokens.length <= 1) return [normalized];
    const merged = [];
    let buffer = '';
    for (const token of rawTokens) {
      buffer = buffer ? `${buffer} ${token}` : token;
      const endsHard = /[.!?;:\u2026]$/.test(token);
      const endsComma = /,$/.test(token);
      if (endsHard || (endsComma && buffer.length >= 22)) {
        merged.push(buffer);
        buffer = '';
      }
    }
    if (buffer) merged.push(buffer);
    return merged.length > 0 ? merged : [normalized];
  }

  const regex = isChineseText
    ? /(?<=[.!?，、；：。！？])\s*/
    : /(?<=[.!?\u3002\uff01\uff1f])\s*/;
  const parts = normalized
    .split(regex)
    .map(p => p.trim())
    .filter(Boolean);
  return parts.length > 0 ? parts : [normalized];
}

async function playSingleUtterance(cleanText, options, myToken) {
  const settings = getVoiceSettings();
  const effectiveAccent = options.accent || settings.accent || 'US';
  const effectiveGender = options.gender || settings.gender || 'female';
  const isExpressive = options.expressive !== undefined ? options.expressive : (settings.expressive !== false);

  const forceVi = options.lang && String(options.lang).toLowerCase().startsWith('vi');
  const forceZh = options.lang && String(options.lang).toLowerCase().startsWith('zh');
  const forceEn = options.lang && String(options.lang).toLowerCase().startsWith('en');
  const isChinese = forceZh || (!forceVi && !forceEn && /[\u4E00-\u9FFF]/.test(cleanText));
  const isVietnamese = !isChinese && (forceVi || (!forceEn && /[àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ]/i.test(cleanText)));

  const viCfg = isVietnamese ? getVietnameseSpeechDefaults(options) : null;
  const baseEngineRate = isChinese ? (settings.zhRate ?? 0.9) : (settings.rate ?? 0.92);
  const proportionalSlowRate = Math.max(0.4, Math.min(0.85, +((baseEngineRate || 0.92) * 0.68).toFixed(2)));
  const effectiveRate = isVietnamese
    ? viCfg.effectiveRate
    : (options.rate !== undefined ? options.rate : (options.slow ? proportionalSlowRate : baseEngineRate));
  const basePersonaPitch = VOICE_PERSONAS[effectiveGender]?.pitch || settings.pitch || 1.06;
  const effectivePitch = isVietnamese
    ? viCfg.effectivePitch
    : ((options.pitch !== undefined ? options.pitch : basePersonaPitch) + (options.pitchBoost || 0));
  const defaultVol = isVietnamese ? viCfg.volume : (isChinese ? (settings.zhVolume ?? settings.volume ?? 1.0) : (settings.volume ?? 1.0));
  const rawVol = isVietnamese ? viCfg.volume : (options.volume !== undefined ? options.volume : defaultVol);
  const effectiveVolume = Math.max(0.0, Math.min(1.0, Number.isFinite(Number(rawVol)) ? Number(rawVol) : 1.0));
  const effectiveMode = options.mode || settings.mode || 'hybrid';

  if (effectiveVolume <= 0.005) {
    return true;
  }

  const speakWebClause = (clauseText, clausePitch) => {
    return new Promise((resolve) => {
      if (myToken !== playbackToken || !('speechSynthesis' in window)) {
        resolve(false);
        return;
      }

      try {
        const utterance = new SpeechSynthesisUtterance(clauseText);
        if (isChinese) {
          const targetZhLang = options.zhRegion || settings.zhRegion || 'zh-CN';
          const targetZhPersona = options.zhPersona || (options.gender ? (options.gender === 'male' ? 'yunxi' : 'xiaoxiao') : settings.zhPersona || 'xiaoxiao');
          utterance.lang = targetZhLang;
          const zhVoice = findBestChineseVoice(targetZhPersona, targetZhLang);
          if (zhVoice) utterance.voice = zhVoice;
        } else if (isVietnamese) {
          utterance.lang = 'vi-VN';
          if (viCfg.voice) utterance.voice = viCfg.voice;
        } else {
          const voice = findBestWebSpeechVoice(effectiveAccent, effectiveGender);
          if (voice) utterance.voice = voice;
          utterance.lang = ACCENT_PROFILES[effectiveAccent]?.langCode || 'en-US';
        }

        const clampedRate = Math.max(0.35, Math.min(1.8, effectiveRate));
        utterance.rate = clampedRate;
        utterance.pitch = Math.max(0.5, Math.min(1.8, clausePitch));
        utterance.volume = effectiveVolume;

        let done = false;
        const finish = (ok) => {
          if (done) return;
          done = true;
          clearTimeout(guardTimer);
          resolve(ok);
        };
        const guardMs = Math.min(18000, Math.max(4000, Math.ceil((clauseText.length * 210) / Math.max(0.45, clampedRate))));
        const guardTimer = setTimeout(() => finish(true), guardMs);
        utterance.onend = () => finish(true);
        utterance.onerror = () => finish(false);

        window.speechSynthesis.speak(utterance);
      } catch (err) {
        console.warn('[NativeSpeechEngine] WebSpeech error:', err);
        resolve(false);
      }
    });
  };

  const playViaWebSpeech = async () => {
    const preparedText = isVietnamese ? cleanVietnameseForUtterance(cleanText) : cleanText;
    const clauses = isExpressive ? splitExpressiveClauses(preparedText, isChinese, isVietnamese) : [preparedText];
    for (let i = 0; i < clauses.length; i++) {
      if (myToken !== playbackToken) return false;
      const cl = clauses[i];
      const isQ = cl.endsWith('?') || cl.endsWith('？');
      const isExc = cl.endsWith('!') || cl.endsWith('！');
      const isComma = cl.endsWith('，') || cl.endsWith('、') || cl.endsWith(',');
      const isSoftEnd = cl.endsWith('.') || cl.endsWith('…') || cl.endsWith('。');
      const isLast = i === clauses.length - 1;

      let boost = 0;
      if (isExpressive && isVietnamese && viCfg) {
        const liftScale = 1.15 - viCfg.warmth * 0.45;
        if (isQ) boost = 0.03 * liftScale;
        else if (isExc) boost = 0.04 * liftScale;
        else if (isComma) boost = 0.01 * (1 - viCfg.warmth * 0.55);
        else if (isSoftEnd || (isLast && clauses.length > 1)) boost = viCfg.endDrop;
      } else if (isExpressive) {
        boost = isExc ? 0.06 : isQ ? 0.05 : isComma ? 0.02 : 0;
      }

      const ok = await speakWebClause(cl, effectivePitch + boost);
      if (!ok) return false;
      if (!isLast && myToken === playbackToken) {
        const pauseMs = isVietnamese && viCfg
          ? Math.round(viCfg.breathPauseMs * (isComma ? 0.72 : 1.0))
          : (isComma ? 120 : 180);
        await new Promise(r => setTimeout(r, pauseMs));
      }
    }
    return true;
  };

  if (myToken !== playbackToken) return false;

  const isSingleEnglishWord = !isVietnamese && !isChinese && /^[a-zA-Z0-9\s'-]+$/.test(cleanText) && cleanText.split(/\s+/).length <= 3;
  // Use bright Neural Online TTS first when expressive mode is enabled & available; use human studio MP3 in strict 'studio' or fallback!
  const preferNeuralOverMp3 = isExpressive && effectiveMode !== 'studio' && hasExpressiveNeuralVoice(isChinese ? 'zh' : isVietnamese ? 'vi' : 'en');

  if (!preferNeuralOverMp3 && isSingleEnglishWord && (effectiveMode === 'studio' || effectiveMode === 'hybrid')) {
    const studioUrl = getNativeHumanAudioUrl(cleanText, effectiveAccent);
    if (studioUrl) {
      return await new Promise((resolve) => {
        if (myToken !== playbackToken) { resolve(false); return; }
        const audio = new Audio();
        currentAudioElement = audio;
        const targetRate = Math.max(0.35, Math.min(2.0, Number(effectiveRate) || 1.0));
        try {
          audio.defaultPlaybackRate = targetRate;
          audio.playbackRate = targetRate;
          audio.preservesPitch = true;
          audio.mozPreservesPitch = true;
          audio.webkitPreservesPitch = true;
        } catch (e) { }
        audio.src = studioUrl;
        audio.volume = effectiveVolume;
        const reapplyRate = () => {
          try {
            if (audio) {
              audio.defaultPlaybackRate = targetRate;
              audio.playbackRate = targetRate;
            }
          } catch (e) { }
        };
        ['loadstart', 'loadedmetadata', 'canplay', 'play', 'playing'].forEach(ev => audio.addEventListener(ev, reapplyRate));
        let hasEnded = false;
        let stallTimer = null;
        const clearStallTimer = () => {
          if (stallTimer) {
            clearTimeout(stallTimer);
            stallTimer = null;
          }
        };
        const finish = (success = true) => {
          if (hasEnded) return;
          hasEnded = true;
          clearStallTimer();
          if (currentAudioElement === audio) currentAudioElement = null;
          if (myToken !== playbackToken) { resolve(false); return; }
          if (success) resolve(true);
          else playViaWebSpeech().then(resolve);
        };
        audio.addEventListener('playing', clearStallTimer, { once: true });
        stallTimer = setTimeout(() => {
          try { audio.pause(); } catch (e) { }
          finish(false);
        }, 3500);
        audio.onended = () => finish(true);
        audio.onerror = () => finish(false);
        audio.play().then(reapplyRate).catch(() => finish(false));
      });
    }
  }

  const webOk = await playViaWebSpeech();
  if (!webOk && isSingleEnglishWord && myToken === playbackToken) {
    const studioUrl = getNativeHumanAudioUrl(cleanText, effectiveAccent);
    if (studioUrl) {
      return await new Promise((resolve) => {
        const audio = new Audio(studioUrl);
        currentAudioElement = audio;
        audio.volume = effectiveVolume;
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.play().catch(() => resolve(false));
      });
    }
  }
  return webOk;
}

/**
 * MASTER PRONUNCIATION FUNCTION
 * Plays native audio with granular speed, accent, gender, and repeat settings
 */
export async function speakWord(text, options = {}) {
  if (!text || typeof window === 'undefined') return;

  const settings = getVoiceSettings();
  const repeatTotal = options.repeat !== undefined ? options.repeat : (settings.repeatCount || 1);
  const repeatDelay = options.repeatDelayMs !== undefined ? options.repeatDelayMs : (settings.repeatDelayMs || 600);
  const cleanText = String(text).trim();
  if (!cleanText) return;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    const ready = await waitPreSpeechDelay(myToken, cleanText, options);
    if (!ready) return;
    for (let i = 0; i < repeatTotal; i++) {
      if (myToken !== playbackToken) break;
      await playSingleUtterance(cleanText, options, myToken);
      if (myToken !== playbackToken) break;
      if (i < repeatTotal - 1) {
        await new Promise(r => setTimeout(r, repeatDelay));
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * VIETNAMESE EXPRESSIVE PRONUNCIATION (Default: Hanoi warm deep male — Anh Minh / NamMinh Neural)
 */
export async function speakVietnamese(text, options = {}) {
  if (!text || typeof window === 'undefined') return;
  const cleanText = cleanVietnameseForUtterance(text);
  if (!cleanText) return;

  const { rate, pitch: _p, gender: _g, accent, ...viSafeOpts } = options;
  if (viSafeOpts.viRate === undefined && rate !== undefined && accent === undefined) {
    viSafeOpts.viRate = rate;
  }
  const repeatTotal = options.repeat !== undefined ? options.repeat : 1;
  const repeatDelay = options.repeatDelayMs !== undefined ? options.repeatDelayMs : 550;

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, cleanText);
  if (options.onStart) options.onStart();

  try {
    const ready = await waitPreSpeechDelay(myToken, cleanText, viSafeOpts);
    if (!ready) return;
    for (let i = 0; i < repeatTotal; i++) {
      if (myToken !== playbackToken) break;
      await playSingleUtterance(cleanText, {
        ...viSafeOpts,
        lang: 'vi-VN',
        expressive: options.expressive !== undefined ? options.expressive : true
      }, myToken);
      if (myToken !== playbackToken) break;
      if (i < repeatTotal - 1) {
        await new Promise(r => setTimeout(r, repeatDelay));
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Vietnamese playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

function buildVietnameseFollowupOptions(options = {}) {
  const { rate: _r, pitch: _p, gender: _g, accent: _a, onStart: _os, onEnd: _oe, ...rest } = options;
  return {
    ...rest,
    lang: 'vi-VN',
    expressive: options.expressive !== undefined ? options.expressive : true
  };
}

/**
 * BILINGUAL PRONUNCIATION (English word -> natural pause -> Vietnamese meaning)
 * Ideal for interactive flashcard flips so children immediately hear both languages.
 */
export async function speakBilingualWord(itemOrWord, options = {}) {
  if (typeof window === 'undefined') return;

  const enText = typeof itemOrWord === 'string'
    ? itemOrWord.trim()
    : String(itemOrWord?.word || '').trim();
  const rawMeaning = typeof itemOrWord === 'string'
    ? (options.meaning || '')
    : (itemOrWord?.meaning || itemOrWord?.meaning_vi || options.meaning || '');
  const viText = formatVietnameseForSpeech(rawMeaning);

  if (!enText && !viText) return;

  const settings = getVoiceSettings();
  stopSpeaking();
  const myToken = playbackToken;
  const activeWord = enText || viText;
  setSpeakingState(true, activeWord);
  if (options.onStart) options.onStart();

  try {
    const ready = await waitPreSpeechDelay(myToken, activeWord, options);
    if (!ready) return;
    if (enText && myToken === playbackToken) {
      await playSingleUtterance(enText, { ...options, lang: 'en-US' }, myToken);
    }
    if (viText && myToken === playbackToken) {
      await new Promise(r => setTimeout(r, options.pauseBetweenMs ?? 220));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Bilingual playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * EXPRESSIVE WITTY EXAMPLE STORYTELLING (English funny sentence -> Vietnamese funny translation)
 */
export async function speakFunnyExample(itemOrPair, options = {}) {
  if (typeof window === 'undefined') return;
  const en = String(itemOrPair?.funnyExample || itemOrPair?.ex || itemOrPair?.example || '').trim();
  const vi = String(itemOrPair?.funnyExampleVi || itemOrPair?.vi || itemOrPair?.exampleVi || '').trim();
  if (!en && !vi) return;

  const settings = getVoiceSettings();
  stopSpeaking();
  const myToken = playbackToken;
  const funnyLabel = itemOrPair?.word || en;
  setSpeakingState(true, funnyLabel);
  if (options.onStart) options.onStart();

  try {
    const ready = await waitPreSpeechDelay(myToken, funnyLabel, options);
    if (!ready) return;
    if (en && myToken === playbackToken) {
      await playSingleUtterance(en, {
        ...options,
        lang: 'en-US',
        expressive: true,
        pitchBoost: 0.04
      }, myToken);
    }
    if (vi && myToken === playbackToken) {
      await new Promise(r => setTimeout(r, 260));
      if (myToken === playbackToken) {
        const viClean = cleanVietnameseForUtterance(vi) || vi;
        await playSingleUtterance(viClean, {
          ...buildVietnameseFollowupOptions(options),
          expressive: true
        }, myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Funny example playback error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * Helper: Extract individual Hanzi characters cleanly
 */
function extractChineseCharacters(text) {
  return String(text || '').match(/[\u4E00-\u9FFF]/g) || [];
}

function getChineseSpeechDefaults(options = {}) {
  const settings = getVoiceSettings();
  const zhRegion = options.zhRegion || settings.zhRegion || 'zh-CN';
  const zhPersona = options.zhPersona || settings.zhPersona || 'xiaoxiao';
  const personaObj = CHINESE_VOICE_PERSONAS[zhPersona] || CHINESE_VOICE_PERSONAS.xiaoxiao;
  const baseZhRate = Math.max(0.4, Math.min(1.5, settings.zhRate ?? 0.9));
  const proportionalSlowZh = Math.max(0.4, Math.min(0.85, +(baseZhRate * 0.68).toFixed(2)));
  const zhRate = options.rate ?? (options.slow ? proportionalSlowZh : baseZhRate);
  const zhPitch = options.pitch ?? settings.zhPitch ?? personaObj.pitch ?? 1.02;
  const zhVolume = options.volume ?? settings.zhVolume ?? settings.volume ?? 1.0;
  return { settings, zhRegion, zhPersona, personaObj, zhRate, zhPitch, zhVolume };
}

/**
 * MANDARIN CHINESE WORD / PHRASE PRONUNCIATION
 * Supports natural Beijing/Taiwan Neural Voices + optional Detailed / Shadowing / Bilingual modes
 */
export async function speakChineseWord(hanzi, meaningVi = '', options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).trim();
  const viText = formatVietnameseForSpeech(meaningVi);
  if (!zhText && !viText) return;

  const { settings, zhRegion, zhPersona, zhRate, zhPitch } = getChineseSpeechDefaults(options);
  const effectiveZhMode = options.zhMode || settings.zhMode || 'natural';

  if (options.detailed || (!options.slow && !options.bilingual && effectiveZhMode === 'char_by_char' && zhText.length <= 8)) {
    return speakChineseDetailed(zhText, meaningVi, options);
  }
  if (!options.slow && !options.bilingual && effectiveZhMode === 'shadowing_3x') {
    return speakChineseShadowing(zhText, options);
  }

  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  try {
    const ready = await waitPreSpeechDelay(myToken, zhText, { ...options, isChinese: true });
    if (!ready) return;
    if (zhText && myToken === playbackToken) {
      await playSingleUtterance(zhText, {
        ...options,
        lang: zhRegion,
        zhRegion,
        zhPersona,
        pitch: zhPitch,
        rate: zhRate,
        expressive: true
      }, myToken);
    }
    if (viText && options.bilingual && myToken === playbackToken) {
      await new Promise(r => setTimeout(r, options.pauseBetweenMs ?? 240));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese speech error:', err);
  } finally {
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * SUPER-DETAILED CHARACTER-BY-CHARACTER MANDARIN BREAKDOWN SPEECH
 * Speaks full word -> pauses -> pronounces EACH Hanzi clearly while broadcasting active char index -> repeats complete phrase + optional meaning.
 */
export async function speakChineseDetailed(hanzi, meaningVi = '', options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).split('/')[0].trim();
  const chars = extractChineseCharacters(zhText);
  const viText = formatVietnameseForSpeech(meaningVi);
  if (!zhText) return;

  const { settings, zhRegion, zhPersona, zhRate, zhPitch } = getChineseSpeechDefaults(options);
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  const emitHighlight = (charIndex, char) => {
    window.dispatchEvent(new CustomEvent('kids-zh-char-highlight', {
      detail: { hanzi: zhText, charIndex, char }
    }));
    if (options.onCharHighlight) options.onCharHighlight(charIndex, char);
  };

  try {
    const ready = await waitPreSpeechDelay(myToken, zhText, { ...options, isChinese: true });
    if (!ready) return;
    // 1. Natural full read
    await playSingleUtterance(zhText, {
      ...options,
      lang: zhRegion,
      zhRegion,
      zhPersona,
      pitch: zhPitch,
      rate: Math.min(0.95, zhRate),
      expressive: true
    }, myToken);

    // 2. Slow syllable-by-syllable isolation for multi-character words
    if (chars.length > 1 && myToken === playbackToken) {
      const charSlowRate = Math.max(0.4, Math.min(0.85, +(zhRate * 0.65).toFixed(2)));
      await new Promise(r => setTimeout(r, 260));
      for (let i = 0; i < chars.length; i++) {
        if (myToken !== playbackToken) break;
        emitHighlight(i, chars[i]);
        await playSingleUtterance(chars[i], {
          ...options,
          lang: zhRegion,
          zhRegion,
          zhPersona,
          pitch: zhPitch,
          rate: charSlowRate,
          expressive: false
        }, myToken);
        if (myToken !== playbackToken) break;
        await new Promise(r => setTimeout(r, 170));
      }
      emitHighlight(-1, null);
    }

    // 3. Final fluent cohesion read
    if (myToken === playbackToken && chars.length > 1) {
      await new Promise(r => setTimeout(r, 200));
      if (myToken === playbackToken) {
        await playSingleUtterance(zhText, {
          ...options,
          lang: zhRegion,
          zhRegion,
          zhPersona,
          pitch: zhPitch,
          rate: Math.max(0.88, zhRate),
          expressive: true
        }, myToken);
      }
    }

    // 4. Optional Vietnamese explanation
    if (viText && options.bilingual !== false && options.includeMeaning && myToken === playbackToken) {
      await new Promise(r => setTimeout(r, 240));
      if (myToken === playbackToken) {
        await playSingleUtterance(viText, buildVietnameseFollowupOptions(options), myToken);
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese detailed breakdown speech error:', err);
  } finally {
    emitHighlight(-1, null);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * 3-SPEED MANDARIN SHADOWING TRAINER (0.60x Slow -> 0.85x Classroom -> 1.02x Native)
 */
export async function speakChineseShadowing(hanzi, options = {}) {
  if (!hanzi || typeof window === 'undefined') return;
  const zhText = String(hanzi).trim();
  if (!zhText) return;

  const { zhRegion, zhPersona, zhPitch } = getChineseSpeechDefaults(options);
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, zhText);
  if (options.onStart) options.onStart();

  const stages = [
    { rate: 0.6, label: '0.6x' },
    { rate: 0.85, label: '0.85x' },
    { rate: 1.02, label: '1.02x' }
  ];

  try {
    const ready = await waitPreSpeechDelay(myToken, zhText, { ...options, isChinese: true });
    if (!ready) return;
    for (let i = 0; i < stages.length; i++) {
      if (myToken !== playbackToken) break;
      window.dispatchEvent(new CustomEvent('kids-zh-shadowing-stage', {
        detail: { stageIndex: i, rate: stages[i].rate, label: stages[i].label }
      }));
      await playSingleUtterance(zhText, {
        ...options,
        lang: zhRegion,
        zhRegion,
        zhPersona,
        pitch: zhPitch,
        rate: stages[i].rate,
        expressive: i > 0
      }, myToken);
      if (i < stages.length - 1 && myToken === playbackToken) {
        await new Promise(r => setTimeout(r, 360));
      }
    }
  } finally {
    window.dispatchEvent(new CustomEvent('kids-zh-shadowing-stage', {
      detail: { stageIndex: -1 }
    }));
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

/**
 * MULTI-ROLE MANDARIN DIALOGUE PLAYER (Alternates Female Xiaoxiao & Male Yunxi voices per line!)
 * Ideal for HSK 3.0 conversation drills.
 */
export async function speakChineseDialogue(turns = [], options = {}) {
  if (!Array.isArray(turns) || turns.length === 0 || typeof window === 'undefined') return;

  const { zhRegion, zhRate } = getChineseSpeechDefaults(options);
  stopSpeaking();
  const myToken = playbackToken;
  setSpeakingState(true, turns[0]?.zh || 'dialogue');
  if (options.onStart) options.onStart();

  const emitTurn = (turnIdx) => {
    window.dispatchEvent(new CustomEvent('kids-zh-dialogue-turn', {
      detail: { turnIndex: turnIdx }
    }));
    if (options.onTurnChange) options.onTurnChange(turnIdx);
  };

  try {
    const ready = await waitPreSpeechDelay(myToken, turns[0]?.zh || 'Hội thoại', { ...options, isChinese: true });
    if (!ready) return;
    for (let i = 0; i < turns.length; i++) {
      if (myToken !== playbackToken) break;
      const line = turns[i];
      if (!line?.zh) continue;
      emitTurn(i);

      const isMale = line.gender === 'male' || (line.gender !== 'female' && i % 2 === 1);
      const rolePersona = isMale ? 'yunxi' : 'xiaoxiao';
      const rolePitch = isMale ? 0.94 : 1.05;

      await playSingleUtterance(line.zh, {
        ...options,
        lang: zhRegion,
        zhRegion,
        zhPersona: rolePersona,
        gender: isMale ? 'male' : 'female',
        pitch: rolePitch,
        rate: options.slow ? 0.65 : zhRate,
        expressive: true
      }, myToken);

      if (i < turns.length - 1 && myToken === playbackToken) {
        await new Promise(r => setTimeout(r, options.turnDelayMs ?? 380));
      }
    }
  } catch (err) {
    console.error('[NativeSpeechEngine] Chinese dialogue error:', err);
  } finally {
    emitTurn(-1);
    if (myToken === playbackToken) {
      setSpeakingState(false, null);
      if (options.onEnd) options.onEnd();
    }
  }
}

// Preload voices cleanly without overwriting the primary onvoiceschanged cache handler
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  try {
    window.speechSynthesis.getVoices();
  } catch { }
}
