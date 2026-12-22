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
  'zh-part6-099': '🔐'  // 密码 (mật khẩu)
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
