/**
 * vocabSemanticIcons.js — Canonical Semantic Icon Precision Map (EN + ZH) — v134
 *
 * Maps vocabulary entries whose original emoji was overly generic, contradictory,
 * or missing from local Microsoft Fluent 3D WebP (`/images/fluent3d/*.webp`) to the
 * most semantically accurate Fluent 3D emoji verified 100% against FLUENT_3D_CODES.
 *
 * NOTE: Entries whose native emoji is uniquely exact (country flags 🇻🇳 🇨🇳 🇺🇸 🇯🇵 🇰🇷 🇬🇧 🇫🇷)
 * are intentionally preserved intact. Colors, shapes, numbers, ordinals, fractions,
 * Roman numerals & math symbols are handled by VocabVector3DStudio at infinite DPI.
 */

export const EN_SEMANTIC_BY_ID = {
  // Homonym precision
  'vocab-L4-U15-W5': '⚖️', // right (civic right / quyền lợi — was 🛡️, distinct from ➡️ direction)
  'vocab-L2-U15-W6': '➡️', // right (direction / bên phải)
  'vocab-L4-U12-W1': '🫀', // heart (anatomical organ — distinct from geometric heart shape)
  'vocab-L3-U11-W4': '🍽️'  // order (restaurant dining order — was 📋)
};

export const EN_SEMANTIC_FLUENT_OVERRIDES = {
  // Generic / imprecise / contradictory meaning upgrades (100% verified in FLUENT_3D_CODES)
  sell: '🏷️',
  cheap: '🏷️',
  expensive: '💰',
  wealth: '💰',
  value: '⚖️',
  virtue: '🕊️',
  clarity: '🔍',
  library: '🏛️',
  article: '📰',
  answer: '✅',
  decide: '🧭',
  phonetics: '🗣️',
  fluency: '🗣️',
  translation: '🗣️',
  dialogue: '🗣️',
  menu: '🍽️',
  history: '🏺',
  gallery: '🖼️',
  palace: '🏰',
  safe: '🔒',
  chapter: '📑',
  vocabulary: '🗂️',
  grammar: '📝',
  study: '📖',
  learn: '🎓',
  forgiveness: '🕊️',
  conscience: '⚖️',
  mindset: '🧭',
  reason: '🧭',
  equator: '🌍',
  latitude: '🗺️',
  network: '📡',
  online: '🌐',
  feedback: '📋',
  reply: '📩',
  ethics: '⚖️',
  comprehensive: '🌐',
  think_outside_the_box: '🚀',
  knowledge_is_power: '🎓',
  practice_makes_perfect: '🏆',
  actions_speak_louder: '💪',
  synergy: '🤝',
  break_the_ice: '🤝',
  under_the_weather: '🤒',
  // Concrete meaning fixes (were overly generic 🧊 ❄️ 🦁 🏁 ⚡ 👥 🛠️ 💻)
  zoo: '🦒',
  bravery: '🛡️',
  leadership: '🧭',
  icebreaker: '🚢',
  glacier: '🏔️',
  hail: '⛈️',
  snowplow: '🚜',
  combine_harvester: '🚜',
  go_kart: '🏎️',
  preliminary: '📝',
  cement_mixer: '🏗️',
  tow_truck: '🛻',
  foreign: '🛂',
  airport: '🛫',
  fighter_jet: '🛩️',
  jet_ski: '🚤',
  houseboat: '🛳️',
  dragon_boat: '🐉',
  event: '📅',
  supply: '📦',
  debug: '🐛',
  service: '🛎️',
  code: '⌨️',
  hardware: '🖥️',
  interview: '🎙️',
  teamwork: '🤝',
  meeting: '🗓️',
  plastic: '♻️',
  drought: '🏜️',
  flood: '🌊',
  evaluate: '📋',
  diversity: '🌈',
  theme: '🎯',
  meaning: '📖',
  semantics: '🔤',
  couple: '👥',
  // Missing Fluent 3D codepoint upgrades to exact semantic 3D equivalents
  armored_truck: '🚚',
  semi_truck: '🚚',
  garbage_truck: '🗑️',
  mail_truck: '📮',
  limousine: '🚗',
  convertible: '🏎️',
  golf_cart: '🛺',
  wheelchair: '♿',
  oil_tanker: '🚢',
  galleon: '⛵',
  veterinarian: '🩺',
  spine: '🦴',
  pulse: '🫀',
  fingerprint: '🔍'
};

export const ZH_SEMANTIC_EMOJI_OVERRIDES = {
  // Core & HSK semantic accuracy fixes (100% verified in FLUENT_3D_CODES)
  'zh-core-06': '🎓',       // 学习 (học tập)
  'zh-core-07': '👥',       // 朋友 (bạn bè — upgrades native-only 👫 to crisp Fluent 3D)
  'zh-b01': '🧑',           // 头 (cái đầu — was 🗣️ speaking)
  'zh-h1-23': '🏛️',        // 图书馆 (thư viện)
  'zh-h6-05': '🌍',         // 全球化 (toàn cầu hóa)
  'zh-gv-41': '🚢',         // 破冰船 (tàu phá băng — was 🧊 ice cube)
  'zh-mt-couple': '👥',     // 一对 (một cặp — upgrades native-only 🧑‍🤝‍🧑)
  'zh-part6-029': '🦒',     // 动物园 (sở thú — was 🦁)
  'zh-part6-075': '💰',     // 贵 (đắt đỏ — was 💎)
  'zh-part6-077': '🏷️',     // 卖 (bán)
  'zh-part6-084': '🛫',     // 机场 (sân bay — distinct from ✈️ plane)
  'zh-part6-096': '📡',     // 互联网 (mạng Internet)
  'zh-part6-099': '🔐',     // 密码 (mật khẩu)
  'zh-part6-172': '📩',     // 回复 (trả lời, hồi âm)
  'zh-part6-174': '💬',     // 回答 (câu trả lời — was 🎯)
  'zh-part6-181': '🧭',     // 原因 (nguyên nhân — was 🧠)
  'zh-part6-185': '🧭',     // 决定 (quyết định — was 🎯)
  'zh-part6-204': '🛂',     // 外国 (nước ngoài — was ✈️)
  'zh-part6-219': '🎯',     // 中间 (ở giữa — was ⏳ hourglass!)
  'zh-part6-221': '📅',     // 事件 (sự kiện — was ⚡)
  'zh-part6-237': '📑',     // 章节 (chương sách — was 📚)
  'zh-part6-240': '🗣️',     // 对白 (đoạn hội thoại — was 💬)
  'zh-part6-247': '🌍',     // 赤道 (đường xích đạo — was 🌐)
  'zh-part6-248': '🗺️',     // 纬度 (vĩ độ — was 🌐)
  'zh-part7-021': '⌨️',     // 代码 (mã lệnh — was 💻)
  'zh-part7-030': '🐛',     // 调试 (gỡ lỗi — was 🛠️)
  'zh-part7-032': '🛎️',     // 服务 (dịch vụ — was 🛠️)
  'zh-part7-077': '💰',     // 财富 (sự giàu có — was 💎)
  'zh-part7-080': '🔤',     // 语义学 (ngữ nghĩa học — was 💡)
  'zh-part7-083': '📝',     // 语法 (ngữ pháp — was 📚)
  'zh-part7-085': '🗣️',     // 流利 (trôi chảy — was 💬)
  'zh-part7-087': '🗣️',     // 翻译 (dịch thuật — was 🌐)
  'zh-part7-094': '🖥️',     // 硬件 (phần cứng — was 💻)
  'zh-part7-095': '📡',     // 网络 (mạng máy tính — was 🌐)
  'zh-part7-108': '🎙️',     // 面试 (phỏng vấn — was 👥)
  'zh-part7-111': '🧭',     // 领导力 (năng lực lãnh đạo — was 🦁)
  'zh-part7-112': '🧭',     // 思维方式 (tư duy — was 🧠)
  'zh-part7-115': '📋',     // 反馈 (phản hồi — was 💬)
  'zh-part7-123': '🕊️',     // 美德 (đức tính tốt — was 💎)
  'zh-part7-124': '⚖️',     // 良心 (lương tâm — was 🧠)
  'zh-part7-133': '🤝',     // 团队合作 (làm việc nhóm — was 👥)
  'zh-part7-137': '🛡️',     // 勇气 (lòng dũng cảm — was 🦁)
  'zh-part7-159': '🏺',     // 历史 (Môn Lịch Sử — was 📜)
  'zh-part7-192': '⚖️',     // 权利 (quyền lợi — was ➡️ right-arrow!)
  'zh-part7-195': '🍽️',     // 菜单 (thực đơn — was 📜)
  'zh-part7-198': '🍽️',     // 点菜 (gọi món — was 📋)
  'zh-part7-206': '🗓️',     // 会议 (cuộc họp — was 👥)
  'zh-part7-214': '🏜️',     // 干旱 (hạn hán — was ☀️)
  'zh-part8-001': '🖼️',     // 美术馆 (phòng trưng bày — was 🏛️)
  'zh-part8-031': '🤝',     // 打破僵局 (phá ngượng — was 🧊)
  'zh-part8-062': '🔍',     // 清晰度 (sự rõ ràng — was 💎)
  'zh-part8-075': '🌐',     // 全面 (toàn diện — was 📚)
  'zh-part8-079': '📝',     // 初步 (sơ bộ, bước đầu — was 🏁 finish flag!)
  'zh-part8-085': '💪',     // 行动胜于空谈 (hành động hơn lời nói — was ⚡)
  'zh-part8-089': '🏆',     // 熟能生巧 (có công mài sắt — was 🎯)
  'zh-part8-090': '⚡',     // 思维敏捷 (nhanh trí — was 📍 map pin!)
  'zh-part8-091': '🚀',     // 跳出思维定势 (tư duy đột phá — was 💡)
  'zh-part8-092': '🎓',     // 知识就是力量 (tri thức là sức mạnh — was 📚)
  'zh-part8-097': '🤝',     // 协同效应 (sự cộng hưởng — was ⚡)
  'zh-part8-232': '🏔️',     // 冰川 (sông băng — was 🧊)
  'zh-part8-247': '⛈️',     // 冰雹 (mưa đá — was 🧊)
  'zh-part9-002': '🙏',     // 您 (ngài / kính trọng — was 🙇)
  'zh-part9-006': '👥',     // 我们 (chúng tôi — upgrades native-only 👨‍👩‍👧‍👦)
  'zh-part9-008': '👥',     // 他们 (họ, bọn họ — was 🤝)
  'zh-part9-011': '👤',     // 别人 (người khác — was 🤝)
  'zh-part9-019': '❓',     // 哪 (nào — was 🧭)
  'zh-part9-027': '✋',     // 有 (có, sở hữu — was 📦)
  'zh-part9-032': '📏',     // 得 (bổ ngữ trình độ — was 🎯)
  'zh-part9-038': '💬',     // 吧 (trợ từ ngữ khí — was 🤝)
  'zh-part9-051': '💯',     // 都 (đều, toàn bộ — was 🌐)
  'zh-part9-055': '⏩',     // 就 (liền, ngay — was ⚡)
  'zh-part9-081': '🤝',     // 一起 (cùng nhau — upgrades native-only 🧑‍🤝‍🧑)
  'zh-part9-095': '👥',     // 跟 (cùng với — upgrades native-only 🧑‍🤝‍🧑)
  'zh-part9-103': '🔀',     // 但是 (nhưng — was ⚡)
  'zh-part9-110': '☝️',     // 只有 (chỉ có — was 💎)
  'zh-part9-111': '🔀',     // 无论 (bất kể — was 🌐)
  'zh-part9-128': '🧺',     // 些 (vài, một số — was 📚)
  'zh-part10-021': '🤲',    // 借 (mượn / cho mượn — was 📚)
  'zh-part10-076': '🏺',    // 旧 (cũ — was 📦)
  'zh-part10-091': '👌',    // 方便 (tiện lợi — was ⚡)
  'zh-part10-102': '😊',    // 不客气 (đừng khách sáo — was 🤝)
  'zh-part11-061': '📐',    // 建筑师 (kiến trúc sư — was 🏛️)
  'zh-part11-104': '🛩️',    // 战斗机 (máy bay chiến đấu — distinct from ✈️)
  'zh-part12-043': '🤲',    // 让 (nhường, khiến — was 🤝)
  'zh-part12-052': '📥',    // 里 (bên trong — was 📦)
  'zh-part12-067': '🧭',    // 为了 (để, vì mục đích — was 🎯)
  'zh-part12-086': '🐾',    // 动物 (động vật — was 🦁)
  'zh-part12-111': '🏋️',    // 搬 (chuyển nhà, khuân vác — was 📦)
  'zh-part12-115': '💪',    // 敢 (dám — was 🦁)
  'zh-part12-140': '🤞',    // 相信 (tin tưởng — was 🤝)
  'zh-part12-145': '💥',    // 突然 (đột nhiên — was ⚡)
  'zh-part13-023': '📏',    // 标准 (tiêu chuẩn — was 🎯)
  'zh-part13-041': '📖',    // 词典 (từ điển — was 📚)
  'zh-part13-050': '🗺️',    // 到处 (khắp nơi — was 🌐)
  'zh-part13-085': '✅',    // 果然 (quả nhiên — was 🎯)
  'zh-part13-102': '😌',    // 冷静 (bình tĩnh — was 🧊)
  'zh-part13-113': '🤝',    // 陪 (đi cùng, bầu bạn — upgrades native-only 🧑‍🤝‍🧑)
  'zh-part13-117': '🏡',    // 亲戚 (họ hàng — upgrades native-only 👨‍👩‍👧‍👦)
  'zh-part13-130': '💬',    // 商量 (bàn bạc — was 🤝)
  'zh-part13-134': '🏡',    // 生活 (cuộc sống — was 🌿)
  'zh-part13-149': '🌟',    // 特点 (đặc điểm nổi bật — was 💎)
  'zh-part13-150': '🎁',    // 提供 (cung cấp — was 🤝)
  'zh-part13-171': '🛡️',    // 信任 (tín nhiệm — was 🤝)
  'zh-part13-203': '✅',    // 真正 (chân chính — was 💎)
  'zh-part13-208': '👔',    // 正式 (chính thức, trang trọng — was 🏛️)
  'zh-part13-210': '⭐',    // 值得 (xứng đáng — was 💎)
  'zh-part13-217': '📌',    // 专门 (chuyên biệt — was 🎯)
  'zh-part14-005': '🌍',    // 环境 (môi trường — was 🌿)
  'zh-study-013': '🎓',     // 本科 (hệ đại học cử nhân — was 🏛️)
  'zh-study-021': '🎓',     // 学分 (tín chỉ học tập — was 🎯)
  'zh-study-060': '🧾',     // 水电费 (hóa đơn điện nước — was 💡)
  'zh-study-067': '📶',     // 校园网 (mạng Wi-Fi trường — was 🌐)
  'zh-study-074': '🏅'      // 中文水平等级标准 (Bộ tiêu chuẩn HSK 3.0 — was 🏛️)
};

function toSlug(val = '') {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

/**
 * Returns a semantically upgraded emoji verified to exist in FLUENT_3D_CODES,
 * or null if no override applies (caller falls back to item.image / item.emoji).
 */
export function getSemanticFluentEmoji(item, word = '') {
  const id = item?.id;
  const zhId = item?.zhId;
  if (id && ZH_SEMANTIC_EMOJI_OVERRIDES[id]) return ZH_SEMANTIC_EMOJI_OVERRIDES[id];
  if (zhId && ZH_SEMANTIC_EMOJI_OVERRIDES[zhId]) return ZH_SEMANTIC_EMOJI_OVERRIDES[zhId];
  if (id && EN_SEMANTIC_BY_ID[id]) return EN_SEMANTIC_BY_ID[id];
  const slug = toSlug(item?.word || item?.enWord || word || '');
  if (!slug) return null;
  return EN_SEMANTIC_FLUENT_OVERRIDES[slug] || null;
}
