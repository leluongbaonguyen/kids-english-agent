/**
 * vocabVectorSpecs.js — Canonical Homonym-Safe 3D Vector SVG Spec Resolver (EN + ZH)
 *
 * Resolves Colors (125 EN + 132 ZH), Numbers & Multipliers, Ordinals, Fractions,
 * Roman Numerals, Math Operators, Geometric Shapes, and bespoke objects (AC, Bookshelf)
 * into infinite-DPI 3D studio SVG specs — eliminating blurry low-res raster blobs,
 * jagged white borders, and semantically wrong repeated emojis (🔢 x51, 🏅 x10, 🏛️ x14).
 *
 * Strictly homonym-safe:
 * - "orange" fruit (`vocab-L1-U07-W63`) NEVER gets a color gem; only "orange" color (`vocab-L1-U01-W5` / `zh-c05`) does.
 * - "star" space (`vocab-L4-U02-W315`) & "heart" organ (`vocab-L4-U12-W1`) NEVER get geometric shape vectors.
 * - "chocolate", "coffee", "peach", "olive", "lime", "plum", "cherry", "pumpkin", "ginger", "walnut"
 *   ONLY get color gems when the entry is explicitly a COLOR record (`hex`/`hexColor`/`COLOR`/ZH color ID).
 */

function toSlug(val = '') {
  return String(val || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

// ============================================================================
// 1. EXACT HEX & FINISH TABLE FOR COLORS (EN 125 + ZH 132)
// ============================================================================
const COLOR_HEX_BY_SLUG = {
  red: '#EF4444', blue: '#3B82F6', yellow: '#EAB308', green: '#22C55E', orange: '#F97316',
  purple: '#A855F7', pink: '#EC4899', black: '#1F2937', white: '#F8FAFC', brown: '#92400E',
  crimson: '#DC143C', scarlet: '#FF2400', ruby: '#E0115F', maroon: '#800000', burgundy: '#800020',
  coral: '#FF7F50', carmine: '#960018', cherry_red: '#D2042D', rust: '#B7410E', magenta: '#FF00FF',
  blush: '#DE5D83', navy_blue: '#000080', royal_blue: '#4169E1', sapphire: '#0F52BA', azure: '#007FFF',
  cobalt: '#0047AB', cyan: '#00FFFF', turquoise: '#40E0D0', cerulean: '#007BA7', baby_blue: '#89CFF0',
  indigo: '#4B0082', midnight_blue: '#191970', teal: '#008080', emerald: '#50C878', jade: '#00A86B',
  olive: '#808000', lime: '#32CD32', mint_green: '#98FF98', forest_green: '#228B22', sage_green: '#9DC183',
  moss_green: '#8A9A5B', chartreuse: '#7FFF00', pine_green: '#01796F', pistachio: '#93C572', seafoam: '#9FE2BF',
  golden: '#FFD700', amber: '#FFBF00', lemon_yellow: '#FAFA33', ochre: '#CC7722', mustard: '#FFDB58',
  saffron: '#F4C430', canary_yellow: '#FFEF00', blonde: '#FAF0BE', champagne: '#F7E7CE', topaz: '#FFC87C',
  flaxen: '#EEDC82', sunshine: '#FFD300', violet: '#7F00FF', amethyst: '#9966CC', lilac: '#C8A2C8',
  plum: '#8E4585', mauve: '#E0B0FF', periwinkle: '#CCCCFF', mulberry: '#C54B8C', eggplant: '#614051',
  royal_purple: '#7851A9', thistle: '#D8BFD8', tangerine: '#F28500', peach: '#FFE5B4', apricot: '#FBCEB1',
  terracotta: '#E2725B', bronze: '#CD7F32', copper: '#B87333', sienna: '#882D17', burnt_orange: '#CC5500',
  sunset_orange: '#FD5E53', ginger: '#B06500', pumpkin: '#FF7518', chocolate: '#7B3F00', coffee: '#6F4E37',
  chestnut: '#954535', caramel: '#C68B59', mahogany: '#C04000', walnut: '#773F1A', sepia: '#704214',
  hazel: '#8E7618', cinnamon: '#D2691E', beige: '#F5F5DC', taupe: '#483C32', khaki: '#C3B091',
  obsidian: '#0B0B0B', jet_black: '#0A0A0A', charcoal: '#36454F', silver: '#C0C0C0', platinum: '#E5E4E2',
  graphite: '#53565A', slate: '#708090', ash_grey: '#B2BEB5', chrome: '#D8D8D8', pewter: '#899499',
  soot: '#161616', smoke: '#738276', ivory: '#FFFFF0', pearl: '#EAE0C8', snow_white: '#FFFAFA',
  cream: '#FFFDD0', alabaster: '#F2F0E6', vanilla: '#F3E5AB', eggshell: '#F0EAD6', linen: '#FAF0E6',
  porcelain: '#F4F6F7', frost: '#E1E6E6', cotton: '#FBFBFF', chalk: '#F6F6F6', iridescent: '#A855F7',
  holographic: '#38BDF8', neon: '#39FF14', pastel: '#FBCFE8', monochrome: '#111827', gradient: '#EC4899',
  fluorescent: '#CCFF00', transparent: '#E0F2FE', opaque: '#475569', metallic: '#94A3B8', chromatic: '#6366F1',
  grey: '#94A3B8', gray: '#94A3B8'
};

// Pure color slugs that are never fruits/animals/objects (safe even without item metadata)
const PURE_UNAMBIGUOUS_COLOR_SLUGS = new Set([
  'red', 'blue', 'yellow', 'green', 'purple', 'pink', 'black', 'white', 'brown', 'grey', 'gray',
  'crimson', 'scarlet', 'maroon', 'burgundy', 'carmine', 'cherry_red', 'magenta', 'blush',
  'navy_blue', 'royal_blue', 'azure', 'cobalt', 'cyan', 'turquoise', 'cerulean', 'baby_blue',
  'indigo', 'midnight_blue', 'teal', 'mint_green', 'forest_green', 'sage_green', 'moss_green',
  'chartreuse', 'pine_green', 'seafoam', 'lemon_yellow', 'ochre', 'canary_yellow', 'flaxen',
  'mauve', 'periwinkle', 'royal_purple', 'burnt_orange', 'sunset_orange', 'terracotta', 'sienna',
  'sepia', 'beige', 'taupe', 'khaki', 'jet_black', 'ash_grey', 'snow_white', 'alabaster',
  'iridescent', 'holographic', 'neon', 'pastel', 'monochrome', 'gradient', 'fluorescent',
  'transparent', 'opaque', 'metallic', 'chromatic'
]);

const SPECIAL_COLOR_FINISH = {
  golden: 'metallic', silver: 'metallic', bronze: 'metallic', copper: 'metallic',
  platinum: 'metallic', chrome: 'metallic', pewter: 'metallic', metallic: 'metallic',
  neon: 'neon', fluorescent: 'neon',
  iridescent: 'prism', holographic: 'prism', chromatic: 'prism',
  gradient: 'gradient', pastel: 'pastel', monochrome: 'monochrome',
  transparent: 'transparent', opaque: 'opaque', pearl: 'pearl'
};

const ZH_EXTRA_COLOR_BY_ID = {
  'zh-part12-019': { hex: '#F8FAFC', finish: 'glossy', label: '白' },
  'zh-part12-020': { hex: '#EF4444', finish: 'glossy', label: '红' },
  'zh-part12-021': { hex: '#1E293B', finish: 'glossy', label: '黑' },
  'zh-part12-170': { hex: '#EAB308', finish: 'glossy', label: '黄' },
  'zh-part13-007': { hex: '#3B82F6', finish: 'glossy', label: '蓝' },
  'zh-part14-008': { hex: '#22C55E', finish: 'glossy', label: '绿' },
  'zh-part14-011': { hex: '#6366F1', finish: 'prism', label: '颜色' }
};

// ============================================================================
// 2. GEOMETRIC SHAPES (STRICTLY HOMONYM-SAFE)
// ============================================================================
const SHAPE_SPEC_BY_ID = {
  'vocab-L1-U03-W21': 'circle', 'zh-sh01': 'circle',
  'vocab-L1-U03-W22': 'square', 'zh-sh02': 'square',
  'vocab-L1-U03-W23': 'triangle', 'zh-sh03': 'triangle',
  'vocab-L1-U03-W24': 'rectangle', 'zh-sh04': 'rectangle',
  'vocab-L1-U03-W25': 'star', 'zh-sh05': 'star',
  'vocab-L1-U03-W26': 'heart', 'zh-sh06': 'heart',
  'vocab-L1-U03-W27': 'oval', 'zh-sh07': 'oval',
  'vocab-L1-U03-W28': 'diamond', 'zh-sh08': 'diamond',
  'vocab-L1-U03-W29': 'line', 'zh-sh09': 'line',
  'vocab-L1-U03-W30': 'dot', 'zh-sh10': 'dot'
};

const UNAMBIGUOUS_SHAPE_SLUGS = new Set([
  'circle', 'square', 'triangle', 'rectangle', 'oval', 'line', 'dot'
]);

const HANZI_SHAPE_MAP = {
  '圆形': 'circle', '正方形': 'square', '三角形': 'triangle', '长方形': 'rectangle',
  '五角星': 'star', '爱心': 'heart', '椭圆形': 'oval', '菱形': 'diamond',
  '直线': 'line', '圆点': 'dot'
};

// ============================================================================
// 3. NUMBERS, ORDINALS, FRACTIONS, MULTIPLIERS, ROMAN NUMERALS & MATH SYMBOLS
// ============================================================================
const CARDINAL_BY_SLUG = {
  zero: { text: '0', theme: 'slate' },
  one: { text: '1', theme: 'sky' },
  two: { text: '2', theme: 'emerald' },
  three: { text: '3', theme: 'amber' },
  four: { text: '4', theme: 'rose' },
  five: { text: '5', theme: 'violet' },
  six: { text: '6', theme: 'cyan' },
  seven: { text: '7', theme: 'orange' },
  eight: { text: '8', theme: 'pink' },
  nine: { text: '9', theme: 'teal' },
  ten: { text: '10', theme: 'indigo' },
  eleven: { text: '11', theme: 'sky' },
  twelve: { text: '12', theme: 'emerald' },
  thirteen: { text: '13', theme: 'amber' },
  fourteen: { text: '14', theme: 'rose' },
  fifteen: { text: '15', theme: 'violet' },
  sixteen: { text: '16', theme: 'cyan' },
  seventeen: { text: '17', theme: 'orange' },
  eighteen: { text: '18', theme: 'pink' },
  nineteen: { text: '19', theme: 'teal' },
  twenty: { text: '20', theme: 'indigo' },
  thirty: { text: '30', theme: 'sky' },
  forty: { text: '40', theme: 'emerald' },
  fifty: { text: '50', theme: 'amber' },
  sixty: { text: '60', theme: 'rose' },
  seventy: { text: '70', theme: 'violet' },
  eighty: { text: '80', theme: 'cyan' },
  ninety: { text: '90', theme: 'orange' },
  hundred: { text: '100', theme: 'gold' },
  thousand: { text: '1K', theme: 'gold', sub: '1,000' },
  ten_thousand: { text: '10K', theme: 'indigo', sub: '万' },
  hundred_thousand: { text: '100K', theme: 'violet' },
  million: { text: '1M', theme: 'rose', sub: '10⁶' },
  billion: { text: '1B', theme: 'cyan', sub: '10⁹' },
  trillion: { text: '1T', theme: 'gold', sub: '10¹²' },
  infinity: { text: '∞', theme: 'violet' },
  numeral: { text: '123', theme: 'indigo' },
  digit: { text: '0–9', theme: 'sky' },
  gross: { text: '144', theme: 'amber', sub: '12×12' },
  score: { text: '20', theme: 'teal', sub: 'SCORE' }
};

const ORDINAL_BY_SLUG = {
  first: { num: '1', sup: 'st', medal: 'gold' },
  second: { num: '2', sup: 'nd', medal: 'silver' },
  third: { num: '3', sup: 'rd', medal: 'bronze' },
  fourth: { num: '4', sup: 'th', medal: 'sky' },
  fifth: { num: '5', sup: 'th', medal: 'emerald' },
  sixth: { num: '6', sup: 'th', medal: 'violet' },
  seventh: { num: '7', sup: 'th', medal: 'amber' },
  eighth: { num: '8', sup: 'th', medal: 'rose' },
  ninth: { num: '9', sup: 'th', medal: 'cyan' },
  tenth: { num: '10', sup: 'th', medal: 'gold' },
  eleventh: { num: '11', sup: 'th', medal: 'sky' },
  twelfth: { num: '12', sup: 'th', medal: 'emerald' },
  thirteenth: { num: '13', sup: 'th', medal: 'violet' },
  fourteenth: { num: '14', sup: 'th', medal: 'pink' },
  fifteenth: { num: '15', sup: 'th', medal: 'amber' },
  sixteenth: { num: '16', sup: 'th', medal: 'indigo' },
  seventeenth: { num: '17', sup: 'th', medal: 'teal' },
  eighteenth: { num: '18', sup: 'th', medal: 'rose' },
  nineteenth: { num: '19', sup: 'th', medal: 'cyan' },
  twentieth: { num: '20', sup: 'th', medal: 'indigo' },
  twenty_first: { num: '21', sup: 'st', medal: 'sky' },
  twenty_second: { num: '22', sup: 'nd', medal: 'emerald' },
  twenty_third: { num: '23', sup: 'rd', medal: 'amber' },
  twenty_fourth: { num: '24', sup: 'th', medal: 'rose' },
  thirtieth: { num: '30', sup: 'th', medal: 'violet' },
  fortieth: { num: '40', sup: 'th', medal: 'cyan' },
  fiftieth: { num: '50', sup: 'th', medal: 'gold' },
  sixtieth: { num: '60', sup: 'th', medal: 'indigo' },
  seventieth: { num: '70', sup: 'th', medal: 'teal' },
  eightieth: { num: '80', sup: 'th', medal: 'amber' },
  ninetieth: { num: '90', sup: 'th', medal: 'rose' },
  hundredth: { num: '100', sup: 'th', medal: 'gold' },
  thousandth: { num: '1K', sup: 'th', medal: 'silver' },
  millionth: { num: '1M', sup: 'th', medal: 'gold' },
  penultimate: { num: 'n-1', sup: '', medal: 'silver' },
  last: { num: 'END', sup: '', medal: 'rose' }
};

const FRACTION_BY_ID_OR_SLUG = {
  'vocab-NUM-U07-W01': { num: 1, den: 2, label: '1/2', color: '#38BDF8' },
  'vocab-NUM-U07-W02': { num: 1, den: 3, label: '1/3', color: '#34D399' },
  'vocab-NUM-U07-W03': { num: 1, den: 4, label: '1/4', color: '#FBBF24' },
  'vocab-NUM-U07-W04': { num: 1, den: 5, label: '1/5', color: '#FB7185' },
  'vocab-NUM-U07-W05': { num: 1, den: 6, label: '1/6', color: '#A78BFA' },
  'vocab-NUM-U07-W06': { num: 1, den: 8, label: '1/8', color: '#2DD4BF' },
  'vocab-NUM-U07-W07': { num: 1, den: 10, label: '1/10', color: '#F97316' },
  'vocab-NUM-U07-W08': { num: 2, den: 3, label: '2/3', color: '#EC4899' },
  'vocab-NUM-U07-W09': { num: 3, den: 4, label: '3/4', color: '#6366F1' },
  'zh-fr-half': { num: 1, den: 2, label: '1/2', color: '#38BDF8' },
  'zh-fr-third': { num: 1, den: 3, label: '1/3', color: '#34D399' },
  'zh-fr-quarter': { num: 1, den: 4, label: '1/4', color: '#FBBF24' },
  'zh-fr-fifth': { num: 1, den: 5, label: '1/5', color: '#FB7185' },
  'zh-fr-sixth': { num: 1, den: 6, label: '1/6', color: '#A78BFA' },
  'zh-fr-eighth': { num: 1, den: 8, label: '1/8', color: '#2DD4BF' },
  'zh-fr-tenth': { num: 1, den: 10, label: '1/10', color: '#F97316' },
  'zh-fr-2t3': { num: 2, den: 3, label: '2/3', color: '#EC4899' },
  'zh-fr-3q': { num: 3, den: 4, label: '3/4', color: '#6366F1' },
  'zh-part12-088': { num: 1, den: 2, label: '1/2', color: '#38BDF8' }, // 半
  'zh-part7-235': { num: 3, den: 4, label: 'a/b', color: '#38BDF8' }   // 分数
};

const FRACTION_UNAMBIGUOUS_SLUGS = {
  half: { num: 1, den: 2, label: '1/2', color: '#38BDF8' },
  quarter: { num: 1, den: 4, label: '1/4', color: '#FBBF24' },
  two_thirds: { num: 2, den: 3, label: '2/3', color: '#EC4899' },
  three_quarters: { num: 3, den: 4, label: '3/4', color: '#6366F1' },
  fraction: { num: 3, den: 4, label: 'a/b', color: '#38BDF8' }
};

const HOMONYM_ORD_FRAC_SLUGS = new Set(['third', 'fifth', 'sixth', 'eighth', 'tenth']);
const HOMONYM_FRAC_NUMS = { third: 3, fifth: 5, sixth: 6, eighth: 8, tenth: 10 };

const ROMAN_BY_SLUG = {
  roman_numeral: { glyph: 'IV·X', sub: 'ROMAN' },
  roman_one: { glyph: 'I', sub: '1' },
  roman_five: { glyph: 'V', sub: '5' },
  roman_ten: { glyph: 'X', sub: '10' },
  roman_fifty: { glyph: 'L', sub: '50' },
  roman_hundred: { glyph: 'C', sub: '100' },
  roman_five_hundred: { glyph: 'D', sub: '500' },
  roman_thousand: { glyph: 'M', sub: '1000' }
};

const MATH_BY_SLUG = {
  plus: { symbol: '+', theme: 'emerald' },
  addition: { symbol: '+', theme: 'emerald' },
  minus: { symbol: '−', theme: 'rose' },
  subtraction: { symbol: '−', theme: 'rose' },
  multiplication: { symbol: '×', theme: 'amber' },
  division: { symbol: '÷', theme: 'sky' },
  equation: { symbol: '=', theme: 'indigo' },
  algebra: { symbol: 'x+y', theme: 'violet' },
  percentage: { symbol: '%', theme: 'pink' },
  decimal: { symbol: '0.5', theme: 'cyan' },
  ratio: { symbol: 'A:B', theme: 'amber' },
  once: { symbol: '1×', theme: 'sky' },
  twice: { symbol: '2×', theme: 'emerald' },
  thrice: { symbol: '3×', theme: 'amber' },
  single: { symbol: '1', theme: 'sky' },
  double: { symbol: '2×', theme: 'pink' },
  triple: { symbol: '3×', theme: 'violet' },
  quadruple: { symbol: '4×', theme: 'orange' },
  tenfold: { symbol: '10×', theme: 'gold' },
  multiple: { symbol: 'n×', theme: 'indigo' }
};

const ZH_NUMBER_ID_MAP = {
  'zh-n01': { type: 'number', text: '1', theme: 'sky' },
  'zh-n02': { type: 'number', text: '2', theme: 'emerald' },
  'zh-n03': { type: 'number', text: '3', theme: 'amber' },
  'zh-n04': { type: 'number', text: '4', theme: 'rose' },
  'zh-n05': { type: 'number', text: '5', theme: 'violet' },
  'zh-n06': { type: 'number', text: '6', theme: 'cyan' },
  'zh-n07': { type: 'number', text: '7', theme: 'orange' },
  'zh-n08': { type: 'number', text: '8', theme: 'pink' },
  'zh-n09': { type: 'number', text: '9', theme: 'teal' },
  'zh-n10': { type: 'number', text: '10', theme: 'indigo' },
  'zh-part12-022': { type: 'number', text: '100', theme: 'gold' },    // 百
  'zh-part12-023': { type: 'number', text: '1K', theme: 'gold', sub: '千' }, // 千
  'zh-part12-024': { type: 'number', text: '2', theme: 'emerald', sub: '两' }, // 两
  'zh-part12-059': { type: 'number', text: '10K', theme: 'indigo', sub: '万' }, // 万
  'zh-part13-020': { type: 'math', symbol: 'n×', theme: 'indigo' },   // 倍
  'zh-part9-075': { type: 'math', symbol: '≈', theme: 'cyan' },       // 差不多
  'zh-part13-225': { type: 'math', symbol: '≈', theme: 'cyan' },      // 左右
  'zh-part9-057': { type: 'math', symbol: '1', theme: 'amber' },      // 只 (only 1)
  'zh-part12-078': { type: 'ordinal', num: '1', sup: 'st', medal: 'sky' } // 先 (first/prior)
};

// Bespoke studio 3D vector objects where no accurate Fluent 3D emoji exists
const BESPOKE_OBJECT_BY_ID = {
  'vocab-ENC-U12-W07': 'air_conditioner',
  'zh-part11-050': 'air_conditioner',
  'vocab-ENC-U12-W09': 'bookshelf',
  'zh-part11-069': 'bookshelf'
};

/**
 * Resolve an item/word into an infinite-DPI 3D studio vector spec, or null if concrete raster/Fluent 3D should render.
 */
export function resolveVocabVectorSpec(item, word = '') {
  const id = String(item?.id || '');
  const zhId = String(item?.zhId || '');
  const rawWord = String(item?.word || item?.enWord || word || '').trim();
  const slug = toSlug(rawWord);
  const hanzi = String(item?.hanzi || '').split('/')[0].trim();
  const meaning = String(item?.meaning || '').toLowerCase();
  const topic = String(item?.topic || item?.category || '');

  // 1. Bespoke vector objects (AC, Bookshelf)
  const objKind = BESPOKE_OBJECT_BY_ID[id] || BESPOKE_OBJECT_BY_ID[zhId] ||
    (slug === 'air_conditioner' ? 'air_conditioner' : slug === 'bookshelf' ? 'bookshelf' : null);
  if (objKind) return { type: 'object', kind: objKind };

  // 2. Geometric Shapes (strictly homonym-safe!)
  const shapeById = SHAPE_SPEC_BY_ID[id] || SHAPE_SPEC_BY_ID[zhId];
  if (shapeById) return { type: 'shape', shape: shapeById };
  if (hanzi && HANZI_SHAPE_MAP[hanzi]) return { type: 'shape', shape: HANZI_SHAPE_MAP[hanzi] };
  if (UNAMBIGUOUS_SHAPE_SLUGS.has(slug)) {
    // Make sure "line" doesn't capture unrelated things if ever added later; all current entries are shape/line
    return { type: 'shape', shape: slug };
  }
  if ((slug === 'star' || slug === 'heart' || slug === 'diamond') &&
      (item?.category === 'L1-U03' || meaning.includes('hình ngôi sao') || meaning.includes('hình trái tim') || meaning.includes('hình thoi'))) {
    return { type: 'shape', shape: slug };
  }

  // 3. Colors (strictly homonym-safe!)
  const zhExtraColor = ZH_EXTRA_COLOR_BY_ID[id] || ZH_EXTRA_COLOR_BY_ID[zhId];
  if (zhExtraColor) {
    return { type: 'color', hex: zhExtraColor.hex, finish: zhExtraColor.finish, slug: zhExtraColor.label };
  }
  const explicitHex = item?.hex || item?.hexColor || null;
  const isColorRecord = Boolean(
    explicitHex ||
    item?.level === 'COLOR' ||
    id.startsWith('vocab-CLR-') ||
    id.startsWith('vocab-L1-U01-') ||
    id.startsWith('zh-c0') ||
    id.startsWith('zh-c1') ||
    id.startsWith('zh-cl-') ||
    zhId.startsWith('zh-c0') ||
    zhId.startsWith('zh-c1') ||
    zhId.startsWith('zh-cl-') ||
    /sắc màu|^CLR-|^L1-U01$/i.test(topic)
  );
  if (isColorRecord) {
    const hex = explicitHex || COLOR_HEX_BY_SLUG[slug] || '#EC4899';
    return {
      type: 'color',
      hex,
      finish: SPECIAL_COLOR_FINISH[slug] || 'glossy',
      slug: slug || 'color'
    };
  }
  if (!id && !zhId && PURE_UNAMBIGUOUS_COLOR_SLUGS.has(slug)) {
    return {
      type: 'color',
      hex: COLOR_HEX_BY_SLUG[slug],
      finish: SPECIAL_COLOR_FINISH[slug] || 'glossy',
      slug
    };
  }

  // 4. Direct ZH number / math overrides
  if (ZH_NUMBER_ID_MAP[id]) return ZH_NUMBER_ID_MAP[id];
  if (ZH_NUMBER_ID_MAP[zhId]) return ZH_NUMBER_ID_MAP[zhId];

  // 5. Fractions (checked BEFORE ordinals so third/fifth/sixth/eighth/tenth fractions never collide with ordinals!)
  const fracById = FRACTION_BY_ID_OR_SLUG[id] || FRACTION_BY_ID_OR_SLUG[zhId];
  if (fracById) return { type: 'fraction', ...fracById };
  if (FRACTION_UNAMBIGUOUS_SLUGS[slug]) return { type: 'fraction', ...FRACTION_UNAMBIGUOUS_SLUGS[slug] };
  if (HOMONYM_ORD_FRAC_SLUGS.has(slug)) {
    const isFrac = item?.type === 'Danh từ' || meaning.includes('phần') || id.includes('-U07-') || id.startsWith('zh-fr-') || zhId.startsWith('zh-fr-');
    if (isFrac) {
      const den = HOMONYM_FRAC_NUMS[slug];
      const colors = { 3: '#34D399', 5: '#FB7185', 6: '#A78BFA', 8: '#2DD4BF', 10: '#F97316' };
      return { type: 'fraction', num: 1, den, label: `1/${den}`, color: colors[den] || '#38BDF8' };
    }
  }

  // 6. Roman Numerals
  if (ROMAN_BY_SLUG[slug]) return { type: 'roman', ...ROMAN_BY_SLUG[slug] };

  // 7. Ordinals
  if (ORDINAL_BY_SLUG[slug]) {
    // Guard "second" (ordinal vs time unit if ever added): check not time unit
    if (slug === 'second' && (meaning.includes('giây') || meaning.includes('time'))) {
      return null;
    }
    return { type: 'ordinal', ...ORDINAL_BY_SLUG[slug] };
  }

  // 8. Cardinal Numbers (guard "score" so only NUM score matches, not sports score)
  if (CARDINAL_BY_SLUG[slug]) {
    if (slug === 'score' && id && !id.startsWith('vocab-NUM-') && !id.startsWith('zh-mt-')) {
      return null;
    }
    return { type: 'number', ...CARDINAL_BY_SLUG[slug] };
  }

  // 9. Math Operators & Multipliers
  if (MATH_BY_SLUG[slug]) {
    return { type: 'math', ...MATH_BY_SLUG[slug] };
  }

  return null;
}
