/**
 * vocabSemanticIcons.js — Canonical Semantic Icon Precision Map (EN + ZH)
 *
 * Maps vocabulary entries whose original emoji was overly generic, imprecise, or
 * missing from local Microsoft Fluent 3D WebP (`/images/fluent3d/*.webp`) to the
 * most semantically accurate Fluent 3D emoji verified against FLUENT_3D_CODES.
 *
 * NOTE: Entries whose native emoji is already uniquely exact (e.g., 🪄 magic wand,
 * 🥋 karate, 🏂 snowboard, 🏄 surfboard, ⛸️ ice skates, 🎳 bowling, and country
 * flags 🇻🇳 🇨🇳 🇺🇸 🇯🇵 🇰🇷 🇬🇧 🇫🇷) are intentionally NOT replaced with a weaker symbol.
 */

export const EN_SEMANTIC_FLUENT_OVERRIDES = {
  // Generic / imprecise meaning upgrades (all verified in FLUENT_3D_CODES)
  sell: '🏷️',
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
  armored_truck: '🚚',
  safe: '🔒',
  chapter: '📑',
  vocabulary: '🗂️',
  forgiveness: '🕊️',
  conscience: '⚖️',
  mindset: '🧭',
  reason: '🧭',
  equator: '🌍',
  latitude: '🗺️',
  network: '📡',
  feedback: '📋',
  reply: '📩',
  learn: '🎓',
  ethics: '⚖️',
  comprehensive: '🌐',
  think_outside_the_box: '🚀',
  knowledge_is_power: '🎓',
  practice_makes_perfect: '🏆',
  // Missing Fluent 3D codepoint upgrades to exact semantic 3D equivalents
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
  'zh-part6-077': '🏷️', // 卖 (bán)
  'zh-h1-23': '🏛️',     // 图书馆 (thư viện)
  'zh-part6-096': '📡', // 互联网 (mạng Internet)
  'zh-h6-05': '🌍',     // 全球化 (toàn cầu hóa)
  'zh-core-06': '🎓',   // 学习 (học tập)
  'zh-part6-099': '🔐', // 密码 (mật khẩu)
  // Semantic precision redesign (verified in FLUENT_3D_CODES)
  'zh-part7-195': '🍽️', // 菜单 (thực đơn — was 📜 scroll, matches EN menu)
  'zh-part9-002': '🙏', // 您 (ngài / ông / bà kính trọng — was 🙇 apology bow)
  'zh-part9-008': '👥', // 他们 (họ, bọn họ — was 🤝 handshake)
  'zh-part9-011': '👤', // 别人 (người khác — was 🤝 handshake)
  'zh-part9-019': '❓', // 哪 (nào — câu nghi vấn, was 🧭 compass)
  'zh-part9-032': '📏', // 得 (đến mức — bổ ngữ trình độ, was 🎯 target)
  'zh-part9-038': '💬', // 吧 (nhé, đi, nhỉ — trợ từ ngữ khí, was 🤝 handshake)
  'zh-part9-051': '💯', // 都 (đều, toàn bộ — was 🌐 globe)
  'zh-part9-055': '⏩', // 就 (liền, ngay — was ⚡ lightning)
  'zh-part9-103': '🔀', // 但是 (nhưng, ngược lại — was ⚡ lightning)
  'zh-part9-111': '🔀', // 无论 (bất kể, cho dù — was 🌐 globe)
  'zh-part9-128': '🧺', // 些 (vài, một số — was 📚 book stack)
  'zh-part10-021': '🤲', // 借 (mượn / cho mượn — was 📚 book stack)
  'zh-part10-076': '🏺', // 旧 (cũ — was 📦 shipping box)
  'zh-part10-091': '👌', // 方便 (tiện lợi — was ⚡ lightning)
  'zh-part12-067': '🧭', // 为了 (để, vì mục đích — was 🎯 target)
  'zh-part12-145': '💥', // 突然 (đột nhiên — was ⚡ lightning)
  'zh-part13-023': '📏', // 标准 (tiêu chuẩn — was 🎯 target)
  'zh-part13-050': '🗺️', // 到处 (khắp nơi — was 🌐 globe)
  'zh-part13-085': '✅', // 果然 (quả nhiên, đúng như dự đoán — was 🎯 target)
  'zh-part13-102': '😌', // 冷静 (bình tĩnh, điềm tĩnh — was 🧊 ice cube)
  'zh-study-060': '🧾'  // 水电费 (hóa đơn điện nước — was 💡 lightbulb)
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
  if (item?.id && ZH_SEMANTIC_EMOJI_OVERRIDES[item.id]) {
    return ZH_SEMANTIC_EMOJI_OVERRIDES[item.id];
  }
  const slug = toSlug(item?.word || word || '');
  if (!slug) return null;
  return EN_SEMANTIC_FLUENT_OVERRIDES[slug] || null;
}
