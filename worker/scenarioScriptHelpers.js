/**
 * scenarioScriptHelpers.js
 * Shared primitives, curated high-resolution visual-example photo gallery, and story-bridge
 * compiler for 20 completely bespoke, naturally flowing 20-page Chinese–Vietnamese daily-life
 * screenplays (1,000 unique scenarios × 20 pages = 20,000 coherent, richly illustrated pages).
 */

import { SCENARIO_LEXICON } from './scenarioLexiconDb.js';

export const SCENARIO_CONTENT_VERSION = 'v3_coherent_visual_2026';

export const ACT_TITLES = {
  1: 'Hồi 1 • Mở Màn & Nêu Nhu Cầu Tự Nhiên',
  2: 'Hồi 2 • Diễn Biến & Tình Huống Thực Tế',
  3: 'Hồi 3 • Trao Đổi Khéo Léo & Giải Quyết',
  4: 'Hồi 4 • Kết Quả Ấm Áp & Bài Học Ứng Dụng'
};

export const NATURAL_VARIATION_OPENERS = [
  {
    idx: 0,
    zh: '早上好！今天赶时间，',
    py: 'Zǎoshang hǎo! Jīntiān gǎn shíjiān,',
    vi: 'Chào buổi sáng! Hôm nay mình hơi vội một chút,',
    en: 'Good morning! I am in a bit of a hurry today,',
    mood: '☀️ Buổi sáng năng động'
  },
  {
    idx: 1,
    zh: '中午好！正好趁午休出来，',
    py: 'Zhōngwǔ hǎo! Zhènghǎo chèn wǔxiū chūlái,',
    vi: 'Chào buổi trưa! Tranh thủ giờ nghỉ trưa ra ngoài,',
    en: 'Good afternoon! Stepping out during lunch break,',
    mood: '🌤️ Giờ trưa nhộn nhịp'
  },
  {
    idx: 2,
    zh: '外面刚下起雨来，',
    py: 'Wàimiàn gāng xiàqǐ yǔ lái,',
    vi: 'Ngoài trời vừa đổ mưa rào,',
    en: 'It just started raining outside,',
    mood: '🌧️ Chiều mưa bất chợt'
  },
  {
    idx: 3,
    zh: '周末难得放松一下，',
    py: 'Zhōumò nándé fàngsōng yíxià,',
    vi: 'Cuối tuần hiếm khi được thảnh thơi,',
    en: 'It is nice to finally relax this weekend,',
    mood: '🌿 Cuối tuần vui vẻ'
  },
  {
    idx: 4,
    zh: '晚上刚忙完手头的事，',
    py: 'Wǎnshang gāng mángwán shǒutóu de shì,',
    vi: 'Buổi tối vừa làm xong việc trong ngày,',
    en: 'Just finished wrapping up tonight,',
    mood: '🌙 Buổi tối ấm áp'
  }
];

/**
 * Curated topic-matched real photography for Visual Example Cards so every page shows
 * a crisp, vivid, context-authentic photo distinct from the main stage backdrop.
 */
const U = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=75`;

export const VISUAL_EXAMPLE_PHOTO_BANK = {
  // Delivery & Logistics
  '🛵': U('1526367790999-0150786686a2'),
  '📋': U('1450101499163-c8848c66ca85'),
  '📞': U('1512941937669-90a1b58e7e9c'),
  '🏢': U('1486406146926-c627a92ad1ab'),
  '🌧️': U('1515694346937-94d85e41e6f0'),
  '⏱️': U('1501139083538-0139583c060f'),
  '🥣': U('1569718212165-3a8278d5f624'),
  '📱': U('1511707171634-5f897ff02aa9'),
  '🤝': U('1521791136064-7986c2920216'),
  '📦': U('1566576912321-d58ddd7a6088'),
  '⭐': U('1513151233558-d860c5398176'),
  '🔋': U('1609091839311-d5365f9ff1c5'),
  // Cafe & Restaurant
  '🧋': U('1558857563-b371033873b8'),
  '☕': U('1509042239860-f550ce710b93'),
  '🥛': U('1550583724-b2692b85b150'),
  '📶': U('1495474472287-4d71bcdd2085'),
  '🍜': U('1555126634-323283e090fa'),
  '🍲': U('1563245372-f21724e3856d'),
  '🥟': U('1496116218417-1a781b1c416c'),
  '🍵': U('1544787219-7f47ccb76574'),
  '🥗': U('1540189549336-e6e99c3679fe'),
  '🍰': U('1578985545062-69928b1d9587'),
  '🧾': U('1554224155-6726b3ff858f'),
  // Market & Shopping
  '🛒': U('1542838132-92c53300491e'),
  '🍓': U('1464965911861-746a04b4bca6'),
  '🥬': U('1488459716781-31db52582fe9'),
  '🛍️': U('1483985988355-763728e1935b'),
  '👗': U('1441986300917-64674bd600d8'),
  '👟': U('1542291026-7eec264c27ff'),
  '🎁': U('1513885535751-8b9238bd345a'),
  '💝': U('1549465220-1a8b9238cd48'),
  '🪞': U('1555529669-e69e7aa0ba9a'),
  '🏷️': U('1472851294608-062f824d29cc'),
  // Transport & Travel
  '🚇': U('1517732306149-e8f829eb588a'),
  '🚌': U('1544620347-c4fd4a3d5957'),
  '🚗': U('1449965408869-eaa3f722e40d'),
  '🚦': U('1519501025264-65ba15a82390'),
  '🔄': U('1474487548417-781cb71495f3'),
  '❄️': U('1477601263568-180e2c6d046e'),
  '🌆': U('1477959858617-67f85cf4f1df'),
  '✈️': U('1436491865332-7a61a109cc05'),
  '🏨': U('1566073771259-6a8506099945'),
  '🧳': U('1553531384-cc64ac80f931'),
  '🏖️': U('1507525428034-b723cf961d3e'),
  '📸': U('1516035069371-29a1b244cc32'),
  // School, Office & Interview
  '🏫': U('1503676260728-1c00da094a0b'),
  '📚': U('1524995997946-a1c2e315a42f'),
  '✍️': U('1455390582262-044cdead277a'),
  '🎓': U('1523050854058-8df90110c9f1'),
  '💼': U('1497366216548-37526070297c'),
  '💻': U('1498050108023-c5249f4df085'),
  '📊': U('1551288049-bebda4e38f71'),
  '🗓️': U('1506784983877-45594efa4cbe'),
  '🎤': U('1475721027785-f74eccf877e2'),
  // Health, Bank & Housing
  '🏥': U('1519494026892-80bbd2d6fd0d'),
  '🩺': U('1576091160550-2173dba999ef'),
  '💊': U('1587854692152-cbe660dbde88'),
  '😴': U('1541781774459-bb2af2f05b55'),
  '🌞': U('1500382017468-9049fed747ef'),
  '🏦': U('1565514020179-026b92b84bb6'),
  '💳': U('1556742049-0cfed4f6a45d'),
  '🛡️': U('1563013544-824ae1b704d3'),
  '💰': U('1579621970563-ebec7560ff3e'),
  '📮': U('1579546929518-9e396f3cc809'),
  '🏠': U('1502672260266-1c1ef2d93688'),
  '🔑': U('1560448204-e02f11c3d0e2'),
  '🔧': U('1581578731548-c64695cc6952'),
  '🪴': U('1484154218962-a197022b5858'),
  // Family, Friends, Sports, Tech, Weather, Emergency, Culture
  '👨‍👩‍👧': U('1511895426328-dc8714191300'),
  '🍳': U('1556910103-1c02745aae4d'),
  '🎂': U('1530103862676-de8c9debad1d'),
  '🐱': U('1514888286974-6c03e2ca1dba'),
  '🎉': U('1529156069898-49953e39b3ac'),
  '🎬': U('1489599849927-2ee91cede3ba'),
  '🏃': U('1476480862126-209bfaa8edc8'),
  '🏋️': U('1534438327276-14e5300c3a48'),
  '🏸': U('1526232761682-d26e03ac148e'),
  '🏊': U('1530549387789-4c1017266635'),
  '💧': U('1523362628745-0c100150b504'),
  '☁️': U('1519389950473-47ba0277781c'),
  '🔐': U('1526374965328-7f61d4dc18c5'),
  '☂️': U('1519692933481-e162a57d6721'),
  '🍂': U('1507003211169-0a1dd7228f2d'),
  '🌈': U('1470071459604-3b5ec3a7fe05'),
  '🌸': U('1490750967868-88aa4486c946'),
  '🚨': U('1582139329536-e7284fece509'),
  '🔦': U('1480714378408-67cf0d13bc1b'),
  '🏮': U('1548013146-72479768bada'),
  '🥮': U('1514525253161-7a46d19cd819'),
  '🖌️': U('1513364776144-60967b0f800f'),
  '🐉': U('1482517967863-00e15c9b44be'),
  '🏆': U('1523240795612-9a054b0db644'),
  '💡': U('1517245386807-bb43f82c33c4'),
  // Extended topic-matched visual examples across all 20 themes
  '🙏': U('1521791136064-7986c2920216'),
  '🗺️': U('1507525428034-b723cf961d3e'),
  '🫖': U('1544787219-7f47ccb76574'),
  '🧊': U('1558857563-b371033873b8'),
  '🔌': U('1609091839311-d5365f9ff1c5'),
  '⏳': U('1501139083538-0139583c060f'),
  '🥤': U('1558857563-b371033873b8'),
  '🧻': U('1495474472287-4d71bcdd2085'),
  '🌼': U('1490750967868-88aa4486c946'),
  '🧃': U('1550583724-b2692b85b150'),
  '🎟️': U('1489599849927-2ee91cede3ba'),
  '🌡️': U('1576091160550-2173dba999ef'),
  '📷': U('1516035069371-29a1b244cc32'),
  '👋': U('1529156069898-49953e39b3ac'),
  '🍽️': U('1555126634-323283e090fa'),
  '📖': U('1524995997946-a1c2e315a42f'),
  '🌶️': U('1563245372-f21724e3856d'),
  '🍉': U('1464965911861-746a04b4bca6'),
  '😋': U('1555939594-58d7cb561ad1'),
  '🌏': U('1470071459604-3b5ec3a7fe05'),
  '🥡': U('1569718212165-3a8278d5f624'),
  '✏️': U('1455390582262-044cdead277a'),
  '🅿️': U('1449965408869-eaa3f722e40d'),
  '🧥': U('1441986300917-64674bd600d8'),
  '🛗': U('1486406146926-c627a92ad1ab'),
  '🦐': U('1540189549336-e6e99c3679fe'),
  '📟': U('1511707171634-5f897ff02aa9'),
  '👴': U('1511895426328-dc8714191300'),
  '🌿': U('1488459716781-31db52582fe9'),
  '🥚': U('1556910103-1c02745aae4d'),
  '🧂': U('1556910103-1c02745aae4d'),
  '🧮': U('1554224155-6726b3ff858f'),
  '👕': U('1441986300917-64674bd600d8'),
  '🧵': U('1483985988355-763728e1935b'),
  '🧺': U('1542838132-92c53300491e'),
  '🎀': U('1513885535751-8b9238bd345a'),
  '🏬': U('1555529669-e69e7aa0ba9a'),
  '📝': U('1450101499163-c8848c66ca85'),
  '🛑': U('1519501025264-65ba15a82390'),
  '🚪': U('1560448204-e02f11c3d0e2'),
  '🌙': U('1514525253161-7a46d19cd819'),
  '🚶': U('1476480862126-209bfaa8edc8'),
  '💖': U('1549465220-1a8b9238cd48'),
  '🛫': U('1436491865332-7a61a109cc05'),
  '⛈️': U('1515694346937-94d85e41e6f0'),
  '🗝️': U('1560448204-e02f11c3d0e2'),
  '🛠️': U('1581578731548-c64695cc6952'),
  '⏰': U('1501139083538-0139583c060f'),
  '🌟': U('1513151233558-d860c5398176'),
  '🎫': U('1474487548417-781cb71495f3'),
  '🙋': U('1503676260728-1c00da094a0b'),
  '🧑‍🤝‍🧑': U('1529156069898-49953e39b3ac'),
  '🍱': U('1540189549336-e6e99c3679fe'),
  '🤒': U('1519494026892-80bbd2d6fd0d'),
  '🎯': U('1523050854058-8df90110c9f1'),
  '🌱': U('1484154218962-a197022b5858'),
  '🔬': U('1576091160550-2173dba999ef'),
  '💐': U('1490750967868-88aa4486c946'),
  '🧹': U('1502672260266-1c1ef2d93688'),
  '📅': U('1506784983877-45594efa4cbe'),
  '📽️': U('1497366216548-37526070297c'),
  '📄': U('1450101499163-c8848c66ca85'),
  '🗂️': U('1497366216548-37526070297c'),
  '⚡': U('1531297484001-80022131f5a1'),
  '📧': U('1498050108023-c5249f4df085'),
  '✨': U('1513151233558-d860c5398176'),
  '📈': U('1551288049-bebda4e38f71'),
  '🚀': U('1523240795612-9a054b0db644'),
  '🌅': U('1500382017468-9049fed747ef'),
  '⚠️': U('1582139329536-e7284fece509'),
  '🧪': U('1576091160550-2173dba999ef'),
  '😌': U('1541781774459-bb2af2f05b55'),
  '🦷': U('1519494026892-80bbd2d6fd0d'),
  '💚': U('1540189549336-e6e99c3679fe'),
  '🩹': U('1587854692152-cbe660dbde88'),
  '👀': U('1500382017468-9049fed747ef'),
  '💉': U('1519494026892-80bbd2d6fd0d'),
  '💵': U('1579621970563-ebec7560ff3e'),
  '🔒': U('1563013544-824ae1b704d3'),
  '✅': U('1556742049-0cfed4f6a45d'),
  '📲': U('1512941937669-90a1b58e7e9c'),
  '💌': U('1549465220-1a8b9238cd48'),
  '🍊': U('1464965911861-746a04b4bca6'),
  '🤫': U('1505691938895-1758d7feb511'),
  '♻️': U('1488459716781-31db52582fe9'),
  '🏡': U('1513694203232-719a280e022f'),
  '💛': U('1511895426328-dc8714191300'),
  '🚂': U('1474487548417-781cb71495f3'),
  '🪁': U('1500382017468-9049fed747ef'),
  '❤️': U('1511895426328-dc8714191300'),
  '😂': U('1529156069898-49953e39b3ac'),
  '🕊️': U('1470071459604-3b5ec3a7fe05'),
  '🍿': U('1489599849927-2ee91cede3ba'),
  '🎥': U('1489599849927-2ee91cede3ba'),
  '🎊': U('1519671482749-fd09be7ccebf'),
  '🎸': U('1514525253161-7a46d19cd819'),
  '💬': U('1517245386807-bb43f82c33c4'),
  '🤸': U('1518611012118-696072aa579a'),
  '🍌': U('1464965911861-746a04b4bca6'),
  '🏅': U('1517836357463-d25dfeac3438'),
  '🏀': U('1526232761682-d26e03ac148e'),
  '🌐': U('1519389950473-47ba0277781c'),
  '🎧': U('1531297484001-80022131f5a1'),
  '🌳': U('1470071459604-3b5ec3a7fe05'),
  '🌬️': U('1507525428034-b723cf961d3e'),
  '☀️': U('1500382017468-9049fed747ef'),
  '🧣': U('1477601263568-180e2c6d046e'),
  '⛺': U('1470071459604-3b5ec3a7fe05'),
  '🦋': U('1490750967868-88aa4486c946'),
  '🌊': U('1507525428034-b723cf961d3e'),
  '☃️': U('1477601263568-180e2c6d046e'),
  '🖥️': U('1498050108023-c5249f4df085'),
  '⌨️': U('1531297484001-80022131f5a1'),
  '🖨️': U('1497366216548-37526070297c'),
  '🔍': U('1526374965328-7f61d4dc18c5'),
  '🔔': U('1512941937669-90a1b58e7e9c'),
  '🧘': U('1518611012118-696072aa579a'),
  '🚴': U('1476480862126-209bfaa8edc8'),
  '💪': U('1534438327276-14e5300c3a48')
};

/**
 * Additional real photos per theme so 20 pages rotate across 8–10 rich visual scenes
 * instead of repeating the same 5 images quickly.
 */
export const THEME_EXTRA_SCENE_IMAGES = {
  delivery_rider: [U('1566576912321-d58ddd7a6088'), U('1569718212165-3a8278d5f624'), U('1486406146926-c627a92ad1ab')],
  cafe_boba: [U('1550583724-b2692b85b150'), U('1544787219-7f47ccb76574'), U('1578985545062-69928b1d9587')],
  restaurant_food: [U('1555126634-323283e090fa'), U('1496116218417-1a781b1c416c'), U('1544787219-7f47ccb76574')],
  supermarket_market: [U('1464965911861-746a04b4bca6'), U('1550583724-b2692b85b150'), U('1540189549336-e6e99c3679fe')],
  shopping_mall: [U('1542291026-7eec264c27ff'), U('1513885535751-8b9238bd345a'), U('1549465220-1a8b9238cd48')],
  transport_metro: [U('1477959858617-67f85cf4f1df'), U('1501139083538-0139583c060f'), U('1515694346937-94d85e41e6f0')],
  travel_hotel: [U('1553531384-cc64ac80f931'), U('1516035069371-29a1b244cc32'), U('1548013146-72479768bada')],
  school_class: [U('1455390582262-044cdead277a'), U('1475721027785-f74eccf877e2'), U('1523240795612-9a054b0db644')],
  office_work: [U('1551288049-bebda4e38f71'), U('1506784983877-45594efa4cbe'), U('1521791136064-7986c2920216')],
  hospital_health: [U('1541781774459-bb2af2f05b55'), U('1540189549336-e6e99c3679fe'), U('1523362628745-0c100150b504')],
  bank_payment: [U('1450101499163-c8848c66ca85'), U('1511707171634-5f897ff02aa9'), U('1521791136064-7986c2920216')],
  housing_neighbors: [U('1581578731548-c64695cc6952'), U('1505691938895-1758d7feb511'), U('1513694203232-719a280e022f')],
  family_home: [U('1530103862676-de8c9debad1d'), U('1514888286974-6c03e2ca1dba'), U('1500382017468-9049fed747ef')],
  friends_social: [U('1489599849927-2ee91cede3ba'), U('1509042239860-f550ce710b93'), U('1555939594-58d7cb561ad1')],
  sports_fitness: [U('1526232761682-d26e03ac148e'), U('1530549387789-4c1017266635'), U('1523362628745-0c100150b504')],
  tech_internet: [U('1511707171634-5f897ff02aa9'), U('1609091839311-d5365f9ff1c5'), U('1551288049-bebda4e38f71')],
  weather_nature: [U('1519692933481-e162a57d6721'), U('1490750967868-88aa4486c946'), U('1507525428034-b723cf961d3e')],
  emergency_help: [U('1521791136064-7986c2920216'), U('1511707171634-5f897ff02aa9'), U('1486406146926-c627a92ad1ab')],
  festivals_culture: [U('1513364776144-60967b0f800f'), U('1544787219-7f47ccb76574'), U('1529156069898-49953e39b3ac')],
  interview_study: [U('1475721027785-f74eccf877e2'), U('1455390582262-044cdead277a'), U('1524995997946-a1c2e315a42f')]
};

export function t(zh, py = '', vi = '', hsk = 3) {
  const lex = SCENARIO_LEXICON[zh];
  if (lex) return [zh, lex.py, lex.defs[0], lex.hsk];
  return [zh, py, vi, hsk];
}

export function rotateChoices(best, acceptable, wrong, shift) {
  const trio = [best, acceptable, wrong];
  const ordered = [trio[shift % 3], trio[(1 + shift) % 3], trio[(2 + shift) % 3]];
  const keys = ['A', 'B', 'C'];
  return ordered.map((c, i) => ({ ...c, key: keys[i] }));
}

export function pickSceneImage(theme, step, varIdx = 0) {
  const base = Array.isArray(theme?.images) ? theme.images : [];
  const extra = THEME_EXTRA_SCENE_IMAGES[theme?.id] || [];
  const pool = [...base, ...extra];
  if (pool.length === 0) return '';
  return pool[(step - 1 + varIdx * 2) % pool.length];
}

export function pickExampleImage(theme, step, varIdx = 0, icon = '') {
  const iconPhoto = icon ? VISUAL_EXAMPLE_PHOTO_BANK[icon] : '';
  const sceneImg = pickSceneImage(theme, step, varIdx);
  if (iconPhoto && iconPhoto !== sceneImg) return iconPhoto;

  const base = Array.isArray(theme?.images) ? theme.images : [];
  const extra = THEME_EXTRA_SCENE_IMAGES[theme?.id] || [];
  const pool = [...extra, ...base];
  for (let offset = 0; offset < pool.length; offset += 1) {
    const cand = pool[(step + varIdx + offset + 2) % pool.length];
    if (cand && cand !== sceneImg) return cand;
  }
  return iconPhoto || pool[0] || '';
}

/**
 * Builds a compact 20-page turn record with 100% verbatim token reconstruction,
 * explicit story continuity bridge, AND rich context-matched visual example card.
 */
export function makePage({
  step,
  theme,
  varIdx = 0,
  sceneTitle,
  sceneMood,
  storyBridge = null,
  speaker,
  speakerRole,
  tokens,
  pinyin,
  vi,
  en,
  grammarPoint,
  cultureTip,
  visualExample,
  choices
}) {
  const act = Math.min(4, Math.floor((step - 1) / 5) + 1);
  const zh = tokens.map((x) => x[0]).join('');
  const sceneImageUrl = pickSceneImage(theme, step, varIdx);
  const icon = visualExample?.icon || theme?.icon || '💡';
  const exImg = visualExample?.imageUrl || pickExampleImage(theme, step, varIdx, icon);

  const page = {
    step,
    act,
    actTitle: ACT_TITLES[act],
    sceneTitle,
    sceneMood: sceneMood || NATURAL_VARIATION_OPENERS[varIdx % 5].mood,
    sceneImageUrl,
    storyBridge,
    speaker,
    speakerRole,
    zh,
    pinyin,
    vi,
    en,
    tokens,
    grammarPoint,
    cultureTip,
    visualExample: visualExample
      ? {
          icon,
          captionVi: visualExample.captionVi || `Ví dụ ứng dụng thực tế (${theme?.nameVi || 'Đời sống'})`,
          usageTag: visualExample.usageTag || `Hồi ${act} • Ứng dụng thực tế`,
          zh: visualExample.zh,
          pinyin: visualExample.pinyin,
          vi: visualExample.vi,
          imageUrl: exImg
        }
      : {
          icon,
          captionVi: `Ứng dụng mẫu "${grammarPoint?.pattern || ''}" ngoài đời thực`,
          usageTag: `Hồi ${act} • Mẫu câu giao tiếp`,
          zh,
          pinyin,
          vi,
          imageUrl: exImg
        },
    choices
  };

  if (step === 1) {
    page.v = SCENARIO_CONTENT_VERSION;
  }
  return page;
}

/**
 * Compiles a declarative 20-beat story into 20 seamlessly linked pages with automatic
 * turn-to-turn `storyBridge` links (Page k-1 optimal response -> Page k continuation)
 * and curated visual example illustrations on every single page.
 */
export function compile20BeatStory(beats, { theme, arc = null, variation = null, varIdx = 0, seq = 2 }) {
  if (!Array.isArray(beats) || beats.length !== 20) {
    throw new Error(`Expected exactly 20 beats for theme "${theme?.id || 'unknown'}", got ${beats?.length ?? 0}`);
  }
  const effectiveVarIdx = variation ? variation.idx : varIdx;
  const arcVi = Array.isArray(arc) ? arc[1] : '';
  const varTagVi = variation?.tagVi || NATURAL_VARIATION_OPENERS[effectiveVarIdx % 5].mood;

  return beats.map((b, idx) => {
    const step = idx + 1;
    const prev = idx > 0 ? beats[idx - 1] : null;
    const storyBridge = prev
      ? {
          fromStep: idx,
          label: `Tiếp nối Trang ${idx} (${prev.speaker})`,
          prevReplyZh: prev.best[0],
          prevReplyVi: prev.best[2]
        }
      : {
          fromStep: 0,
          label: `Mở màn câu chuyện • ${varTagVi}`,
          prevReplyZh: Array.isArray(arc) ? arc[0] : (theme?.nameZh || ''),
          prevReplyVi: arcVi || theme?.nameVi || 'Tình huống giao tiếp đời sống thực tế'
        };

    return makePage({
      step,
      theme,
      varIdx: effectiveVarIdx,
      sceneTitle: b.sceneTitle,
      sceneMood: b.mood || NATURAL_VARIATION_OPENERS[effectiveVarIdx % 5].mood,
      storyBridge,
      speaker: b.speaker,
      speakerRole: b.role,
      tokens: b.tokens,
      pinyin: b.py,
      vi: b.vi,
      en: b.en,
      grammarPoint: {
        pattern: b.grammar[0],
        meaningVi: b.grammar[1],
        explanation: b.grammar[2]
      },
      cultureTip: b.tip,
      visualExample: b.ex
        ? {
            icon: b.ex[0],
            captionVi: b.ex[1],
            zh: b.ex[2],
            pinyin: b.ex[3],
            vi: b.ex[4],
            usageTag: b.ex[5] || `Ứng dụng thực chiến • ${theme?.nameVi || 'Đời sống'}`
          }
        : null,
      choices: rotateChoices(
        { zh: b.best[0], pinyin: b.best[1], vi: b.best[2], isBest: true, isAcceptable: true, feedback: b.best[3] },
        { zh: b.ok[0], pinyin: b.ok[1], vi: b.ok[2], isBest: false, isAcceptable: true, feedback: b.ok[3] },
        { zh: b.bad[0], pinyin: b.bad[1], vi: b.bad[2], isBest: false, isAcceptable: false, feedback: b.bad[3] },
        (seq + idx) % 3
      )
    });
  });
}
