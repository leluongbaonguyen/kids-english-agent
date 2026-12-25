/**
 * englishDeepVocabEngine.js
 * Generates 20 contextually accurate, level-appropriate bilingual English->Vietnamese examples
 * + full grammar structure breakdowns + morphology & collocation guides for 100% of English words
 * (1,500 core + encyclopedia + custom user words) with bounded LRU memory cache & auto-sleep support.
 */

import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import { buildEnglishAcademicProfile } from './bilingualAcademicEngine.js';
import { getActiveLearnerIdentity, subscribeLearnerIdentity } from '../services/learnerIdentityEngine.js';

const EN_DEEP_CACHE = new Map();
let enLifecycleRegistered = false;

function ensureEnDeepLifecycle() {
  if (enLifecycleRegistered) return;
  enLifecycleRegistered = true;
  registerSubsystem({
    id: 'en_deep_examples_cache',
    name: 'Bộ Sinh 20 Ví Dụ & Cấu Trúc Tiếng Anh',
    category: 'data',
    routeScope: ['flashcards', 'detailed_path', 'poster', 'home'],
    estMemoryMB: 2.0,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      EN_DEEP_CACHE.clear();
    }
  });
  subscribeLearnerIdentity(() => {
    EN_DEEP_CACHE.clear();
  });
}

function setBoundedCache(key, val) {
  const maxEntries = typeof window !== 'undefined' && window.innerWidth < 768 ? 24 : 60;
  if (EN_DEEP_CACHE.has(key)) EN_DEEP_CACHE.delete(key);
  EN_DEEP_CACHE.set(key, val);
  if (EN_DEEP_CACHE.size > maxEntries) {
    const oldest = EN_DEEP_CACHE.keys().next().value;
    if (oldest !== undefined) EN_DEEP_CACHE.delete(oldest);
  }
}

const UNCOUNTABLE_WORDS = new Set([
  'water', 'milk', 'juice', 'tea', 'coffee', 'soup', 'rice', 'bread', 'cheese', 'butter',
  'yogurt', 'smoothie', 'lemonade', 'sugar', 'salt', 'honey', 'chocolate', 'ice cream', 'meat',
  'fish', 'chicken', 'hair', 'music', 'homework', 'money', 'rain', 'snow', 'wind', 'sunshine',
  'weather', 'traffic', 'information', 'knowledge', 'furniture', 'luggage', 'rubbish', 'plastic',
  'paper', 'wood', 'metal', 'glass', 'gold', 'silver', 'sand', 'soil', 'air', 'oxygen',
  'light', 'sound', 'heat', 'energy', 'electricity', 'software', 'hardware', 'internet',
  'science', 'math', 'english', 'art', 'history', 'geography', 'music', 'wellness', 'stress',
  'anxiety', 'mindfulness', 'teamwork', 'truth', 'fairness', 'happiness', 'love', 'care', 'help',
  'progress', 'practice', 'experience', 'swimming', 'running', 'football', 'basketball', 'badminton',
  'chess', 'savings', 'debt', 'interest', 'phonetics', 'syntax', 'semantics', 'morphology',
  'soap', 'toothpaste', 'shampoo', 'cream', 'platinum', 'ivory', 'jade', 'amber'
]);

const PLURAL_ONLY_WORDS = new Set([
  'trousers', 'pants', 'jeans', 'shorts', 'pajamas', 'scissors', 'glasses', 'sunglasses',
  'headphones', 'earphones', 'clothes', 'shoes', 'boots', 'gloves', 'socks', 'slippers',
  'sneakers', 'binoculars', 'stairs'
]);

const PROPER_OR_UNIQUE_WORDS = new Set([
  'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday',
  'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august',
  'september', 'october', 'november', 'december', 'earth', 'moon', 'sun',
  'mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune',
  'math', 'english', 'science', 'vietnam', 'hanoi'
]);

const KNOWN_ACTION_VERBS = new Set([
  'run', 'jump', 'walk', 'sit', 'stand', 'clap', 'dance', 'sing', 'swim', 'fly',
  'read', 'write', 'draw', 'paint', 'play', 'sleep', 'eat', 'drink', 'smile', 'laugh',
  'cry', 'listen', 'speak', 'look', 'watch', 'open', 'close', 'wash', 'brush', 'clean',
  'cook', 'bake', 'study', 'learn', 'think', 'count', 'share', 'help', 'care', 'recycle',
  'reuse', 'reduce', 'save', 'plant', 'protect', 'analyze', 'evaluate', 'debug', 'order',
  'vote', 'volunteer', 'explore', 'discover', 'create', 'design', 'build', 'fix', 'solve'
]);

const KNOWN_ADJECTIVES = new Set([
  'red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink', 'black', 'white', 'brown', 'gray', 'grey',
  'happy', 'sad', 'angry', 'scared', 'tired', 'hungry', 'thirsty', 'excited', 'calm', 'shy',
  'healthy', 'sick', 'strong', 'weak', 'kind', 'friendly', 'polite', 'honest', 'brave', 'clever',
  'smart', 'funny', 'creative', 'curious', 'patient', 'helpful', 'generous', 'tidy', 'neat',
  'big', 'small', 'tall', 'short', 'long', 'hot', 'cold', 'warm', 'cool', 'fast', 'slow',
  'heavy', 'light', 'hard', 'soft', 'clean', 'dirty', 'new', 'old', 'young', 'loud', 'quiet',
  'sweet', 'sour', 'spicy', 'salty', 'fresh', 'delicious', 'beautiful', 'cute', 'bright', 'dark',
  'sunny', 'rainy', 'windy', 'cloudy', 'snowy', 'stormy', 'foggy', 'single', 'double', 'triple'
]);

const IRREGULAR_PLURALS = {
  child: 'children', foot: 'feet', tooth: 'teeth', mouse: 'mice', man: 'men', woman: 'women',
  person: 'people', goose: 'geese', leaf: 'leaves', wolf: 'wolves', knife: 'knives',
  life: 'lives', shelf: 'shelves', calf: 'calves', fish: 'fish', sheep: 'sheep', deer: 'deer'
};

const IRREGULAR_PAST = {
  run: 'ran', jump: 'jumped', sit: 'sat', stand: 'stood', swim: 'swam', fly: 'flew',
  sing: 'sang', read: 'read', write: 'wrote', draw: 'drew', eat: 'ate', drink: 'drank',
  sleep: 'slept', speak: 'spoke', think: 'thought', build: 'built', make: 'made',
  take: 'took', give: 'gave', go: 'went', come: 'came', see: 'saw', wake: 'woke',
  get: 'got', have: 'had', wake_up: 'woke up'
};

function pluralizeEn(word) {
  const lower = word.toLowerCase();
  if (IRREGULAR_PLURALS[lower]) return IRREGULAR_PLURALS[lower];
  if (PLURAL_ONLY_WORDS.has(lower) || UNCOUNTABLE_WORDS.has(lower)) return word;
  if (/(s|x|z|ch|sh)$/i.test(lower)) return `${word}es`;
  if (/[^aeiou]y$/i.test(lower)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

function getArticle(word) {
  const lower = word.toLowerCase();
  if (/^[aeiou]/.test(lower) && !/^(uni|use|eur|one)/.test(lower)) return 'an';
  if (/^(hour|honest|honor)/.test(lower)) return 'an';
  return 'a';
}

function verbIng(verb) {
  const w = verb.toLowerCase();
  if (w.endsWith('ie')) return `${w.slice(0, -2)}ying`;
  if (w.endsWith('e') && !w.endsWith('ee')) return `${w.slice(0, -1)}ing`;
  if (/^[^aeiou]*[aeiou][^aeiouwxy]$/.test(w) && w.length <= 4 && !/(en|er)$/.test(w)) {
    return `${w}${w.slice(-1)}ing`;
  }
  return `${w}ing`;
}

function verb3rd(verb) {
  const w = verb.toLowerCase();
  if (w === 'have') return 'has';
  if (/(s|x|z|ch|sh|o)$/i.test(w)) return `${w}es`;
  if (/[^aeiou]y$/i.test(w)) return `${w.slice(0, -1)}ies`;
  return `${w}s`;
}

function verbPast(verb) {
  const w = verb.toLowerCase();
  if (IRREGULAR_PAST[w]) return IRREGULAR_PAST[w];
  if (w.endsWith('e')) return `${w}d`;
  if (/[^aeiou]y$/i.test(w)) return `${w.slice(0, -1)}ied`;
  return `${w}ed`;
}

function classifyEnglishWord(item) {
  const raw = String(item?.word || '').trim();
  const lower = raw.toLowerCase();
  const cat = String(item?.category || '').toUpperCase();
  const type = String(item?.type || '').toLowerCase();
  const meanLower = String(item?.meaning || '').toLowerCase();

  if (type.includes('cụm từ') || cat === 'L5-U13') return 'idiom';
  if (type.includes('số thứ tự') || /^NUM-U0[4-6]/.test(cat)) return 'ordinal';
  if (type.includes('số từ') || cat === 'L1-U02' || /^NUM-U0[1-3]/.test(cat)) return 'number';
  if (type.includes('phó từ')) return 'adverb';
  if (type.includes('giới từ')) return 'preposition';

  if (cat === 'L1-U01' || cat.startsWith('CLR-')) {
    return 'color';
  }
  if (type.includes('tính từ') || KNOWN_ADJECTIVES.has(lower)) {
    return 'adjective';
  }
  if (
    type.includes('động từ') ||
    cat === 'L1-U09' ||
    KNOWN_ACTION_VERBS.has(lower) ||
    /^(wake up|get dressed|have breakfast|go to school|have dinner|brush teeth|do homework|take a shower)$/i.test(lower)
  ) {
    return raw.includes(' ') ? 'verb_phrase' : 'verb';
  }
  if (PROPER_OR_UNIQUE_WORDS.has(lower)) return 'proper';
  if (PLURAL_ONLY_WORDS.has(lower)) return 'plural_noun';
  if (UNCOUNTABLE_WORDS.has(lower) || cat === 'ENC-U05') {
    if (['apple', 'banana', 'orange', 'mango', 'kiwi', 'cherry', 'avocado', 'coconut', 'blueberry', 'burger', 'sandwich', 'cookie', 'donut', 'egg'].includes(lower)) {
      return 'countable_noun';
    }
    if (cat === 'ENC-U05' || UNCOUNTABLE_WORDS.has(lower)) return 'uncountable_noun';
  }
  if (/con |động vật|chim|cá |khủng long/i.test(meanLower) || cat === 'L1-U12' || cat.startsWith('BIO-U0') || cat === 'ENC-U01') {
    return 'animal_noun';
  }
  return 'countable_noun';
}

function getNounDeterminer(word, role) {
  const lower = word.toLowerCase();
  if (role === 'proper') {
    return ['earth', 'moon', 'sun'].includes(lower) ? `the ${word}` : word;
  }
  if (role === 'plural_noun') return word;
  if (role === 'uncountable_noun') return word;
  return `${getArticle(word)} ${word}`;
}

function getPossessiveNoun(word, role) {
  const lower = word.toLowerCase();
  if (role === 'proper' && !['earth', 'moon', 'sun'].includes(lower)) return word;
  return `my ${word}`;
}

function getCleanMeaning(meaning) {
  return String(meaning || '')
    .replace(/\s*\([^)]*\)\s*$/g, '')
    .trim() || 'từ vựng này';
}

function buildMorphology(item, role) {
  const w = String(item?.word || '').trim();
  if (role === 'verb') {
    return [
      { label: 'Nguyên mẫu (V)', value: w },
      { label: 'Ngôi 3 số ít', value: verb3rd(w) },
      { label: 'Hiện tại tiếp diễn', value: verbIng(w) },
      { label: 'Quá khứ đơn (V2)', value: verbPast(w) }
    ];
  }
  if (role === 'verb_phrase') {
    const parts = w.split(/\s+/);
    const first = parts[0];
    const rest = parts.slice(1).join(' ');
    return [
      { label: 'Cụm nguyên mẫu', value: w },
      { label: 'Ngôi 3 số ít', value: `${verb3rd(first)} ${rest}` },
      { label: 'Đang diễn ra', value: `${verbIng(first)} ${rest}` },
      { label: 'Quá khứ', value: `${verbPast(first)} ${rest}` }
    ];
  }
  if (role === 'adjective' || role === 'color') {
    const lowerW = w.toLowerCase();
    const isShort = !w.includes(' ') && w.length <= 6;
    const isCvcDouble = !w.includes(' ') && /^[^aeiou]+[aeiou][^aeiouwxy]$/i.test(lowerW) && lowerW.length <= 4;
    const doubledBase = isCvcDouble ? `${w}${w.slice(-1)}` : w;
    const comp = isShort
      ? (lowerW.endsWith('y') ? `${w.slice(0, -1)}ier` : lowerW.endsWith('e') ? `${w}r` : `${doubledBase}er`)
      : `more ${w}`;
    const sup = isShort
      ? (lowerW.endsWith('y') ? `${w.slice(0, -1)}iest` : lowerW.endsWith('e') ? `${w}st` : `${doubledBase}est`)
      : `most ${w}`;
    return [
      { label: 'Gốc (Positive)', value: w },
      { label: 'So sánh hơn', value: comp },
      { label: 'So sánh nhất', value: `the ${sup}` },
      { label: 'Đi cùng danh từ', value: `${w} + Noun` }
    ];
  }
  if (role === 'countable_noun' || role === 'animal_noun') {
    return [
      { label: 'Số ít (1)', value: `${getArticle(w)} ${w}` },
      { label: 'Xác định', value: `the ${w}` },
      { label: 'Số nhiều (2+)', value: pluralizeEn(w) },
      { label: 'Sở hữu của bé', value: `my ${w}` }
    ];
  }
  if (role === 'uncountable_noun' || role === 'plural_noun' || role === 'proper') {
    return [
      { label: 'Dạng chuẩn', value: w },
      { label: 'Cụm tự nhiên', value: role === 'proper' ? getNounDeterminer(w, role) : `some ${w}` },
      { label: 'Mô tả hay', value: role === 'proper' ? w : `a lot of ${w}` },
      { label: 'Yêu thích', value: `my favorite ${w}` }
    ];
  }
  return [
    { label: 'Mặt chữ chuẩn', value: w },
    { label: 'Phiên âm IPA', value: item?.ipa || `/${w}/` },
    { label: 'Từ loại', value: item?.type || 'Cốt lõi' },
    { label: 'Cấp độ', value: item?.level || 'L1' }
  ];
}

function buildEnglishStructures(item, role, meanClean, enSubj = 'Alex', viSubj = 'bạn') {
  const w = String(item?.word || '').trim();
  const det = getNounDeterminer(w, role);

  if (role === 'color') {
    const bareColor = meanClean.replace(/^màu\s+/i, '').trim() || meanClean;
    const colorPhrase = `màu ${bareColor}`;
    return [
      {
        id: 'en_s1',
        title: '1. Mô tả màu sắc sự vật (be + color)',
        formula: 'Subject + is / are + [color]',
        usage: 'Dùng khi chỉ màu sắc của đồ vật, con vật hoặc bức tranh.',
        patternVi: `Chủ ngữ + động từ to-be (is/are) + tính từ chỉ màu "${w}"`,
        sampleEn: `My backpack is ${w} and very bright.`,
        sampleVi: `Chiếc ba lô của mình có ${colorPhrase} và rất tươi sáng.`,
        pitfall: `Không thêm "a/an" trước màu sắc khi đứng sau "is/are" (nói "It is ${w}", không nói "It is a ${w}").`
      },
      {
        id: 'en_s2',
        title: '2. Màu sắc đứng trước danh từ (color + Noun)',
        formula: 'a / an + [color] + [Noun]',
        usage: 'Gộp màu sắc để miêu tả chi tiết một đồ vật cụ thể.',
        patternVi: `Mạo từ + màu sắc "${w}" + danh từ số ít`,
        sampleEn: `I drew ${getArticle(w)} ${w} star in my notebook.`,
        sampleVi: `Bé đã vẽ một ngôi sao ${colorPhrase} vào vở của mình.`,
        pitfall: `Chọn "a" hoặc "an" dựa theo chữ cái đầu của từ "${w}" (${getArticle(w)} ${w}...).`
      },
      {
        id: 'en_s3',
        title: '3. Hỏi màu sắc yêu thích & nhận xét',
        formula: 'What color is...? / My favorite color is [color]',
        usage: 'Giao tiếp hỏi đáp tự nhiên với bạn bè và thầy cô.',
        patternVi: 'Dùng "favorite color" để nói về màu sắc bé thích nhất.',
        sampleEn: `My favorite color is ${w} because it looks cheerful.`,
        sampleVi: `Màu yêu thích nhất của mình là ${colorPhrase} vì trông nó rất tươi vui.`,
        pitfall: 'Nhớ viết đúng chính tả Anh–Mỹ (color) hoặc Anh–Anh (colour) nhất quán.'
      },
      {
        id: 'en_s4',
        title: '4. Phối màu & So sánh sắc độ',
        formula: 'light / dark + [color] • look + [color]',
        usage: 'Miêu tả sắc thái đậm/nhạt trong hội họa và trang phục.',
        patternVi: 'Thêm "light" (nhạt) hoặc "dark" (đậm) trước màu sắc.',
        sampleEn: `The sky turns soft ${w} before sunset.`,
        sampleVi: `Bầu trời chuyển sang sắc ${bareColor} dịu nhẹ trước lúc hoàng hôn.`,
        pitfall: 'Động từ tri giác "look / turn" đi trực tiếp với tính từ màu, không dùng trạng từ.'
      }
    ];
  }

  if (role === 'adjective') {
    return [
      {
        id: 'en_s1',
        title: '1. Tính từ làm vị ngữ sau "to be"',
        formula: 'Subject + am / is / are + (very / so) + [adj]',
        usage: 'Miêu tả tính chất, cảm xúc hoặc trạng thái hiện tại.',
        patternVi: `Đặt trực tiếp "${w}" sau am/is/are để nêu đặc điểm.`,
        sampleEn: `${enSubj} feels very ${w} during English class today.`,
        sampleVi: `Hôm nay ${viSubj} cảm thấy rất ${meanClean} trong giờ học Tiếng Anh.`,
        pitfall: `Không dùng động từ "do/does" để hỏi với tính từ — phải dùng "Are you ${w}?" hoặc "Is it ${w}?".`
      },
      {
        id: 'en_s2',
        title: '2. Tính từ bổ nghĩa trước danh từ',
        formula: 'a / an + [adj] + [Noun]',
        usage: 'Làm câu miêu tả giàu hình ảnh và cụ thể hơn.',
        patternVi: `Đặt "${w}" ngay trước danh từ mà nó miêu tả.`,
        sampleEn: `That is ${getArticle(w)} ${w} idea for our class project.`,
        sampleVi: `Đó là một ý tưởng thật ${meanClean} cho dự án của lớp mình.`,
        pitfall: `Trong tiếng Anh, tính từ LUÔN đứng TRƯỚC danh từ (trái ngược với tiếng Việt).`
      },
      {
        id: 'en_s3',
        title: '3. Tính từ đi với động từ cảm quan',
        formula: 'Subject + look / feel / sound / seem + [adj]',
        usage: 'Diễn đạt ấn tượng hoặc cảm nhận tự nhiên như người bản xứ.',
        patternVi: 'Dùng look (trông có vẻ), feel (cảm thấy) + tính từ nguyên mẫu.',
        sampleEn: `Everything looks ${w} after we tidy up the room.`,
        sampleVi: `Mọi thứ trông thật ${meanClean} sau khi chúng mình dọn dẹp phòng.`,
        pitfall: 'Không thêm đuôi -ly sau "look / feel / seem" trong câu miêu tả trạng thái.'
      },
      {
        id: 'en_s4',
        title: '4. Câu cảm thán & Câu phủ định',
        formula: 'How + [adj]! • Subject + is not + [adj]',
        usage: 'Thể hiện sự ngạc nhiên hoặc phủ định nhẹ nhàng.',
        patternVi: `Dùng "How ${w}!" hoặc "That is so ${w}!" khi khen ngợi.`,
        sampleEn: `How ${w} this storybook looks on the shelf!`,
        sampleVi: `Cuốn truyện này trên kệ trông ${meanClean} làm sao!`,
        pitfall: 'Nhớ giữ trợ động từ is/are trong câu cảm thán hoàn chỉnh: "How ... it is!".'
      }
    ];
  }

  if (role === 'verb' || role === 'verb_phrase') {
    const v3 = role === 'verb' ? verb3rd(w) : `${verb3rd(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}`;
    const ving = role === 'verb' ? verbIng(w) : `${verbIng(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}`;
    const vpast = role === 'verb' ? verbPast(w) : `${verbPast(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}`;
    return [
      {
        id: 'en_s1',
        title: '1. Thói quen hàng ngày (Hiện tại đơn)',
        formula: 'I / You / We / They + [V] • He / She + [V-s/es]',
        usage: 'Kể về thói quen lặp lại mỗi ngày hoặc kỹ năng thường xuyên.',
        patternVi: `Chủ ngữ số ít (He/She) phải chia thành "${v3}".`,
        sampleEn: `She always ${v3} carefully every morning.`,
        sampleVi: `Bạn ấy luôn ${meanClean} thật cẩn thận vào mỗi buổi sáng.`,
        pitfall: `Quên thêm -s/-es với ngôi He/She/It hoặc dùng nhầm "is ${w}".`
      },
      {
        id: 'en_s2',
        title: '2. Hành động đang diễn ra (Hiện tại tiếp diễn)',
        formula: 'Subject + am / is / are + [V-ing]',
        usage: 'Diễn tả hành động đang xảy ra ngay lúc nói (now / right now).',
        patternVi: `Ghép to-be với dạng V-ing "${ving}".`,
        sampleEn: `Look! Our group is ${ving} together right now.`,
        sampleVi: `Nhìn kìa! Nhóm của chúng mình đang ${meanClean} cùng nhau ngay lúc này.`,
        pitfall: `Không bỏ mất am/is/are trước "${ving}".`
      },
      {
        id: 'en_s3',
        title: '3. Khả năng, mong muốn & dự định',
        formula: 'can / want to / love to / will + [V nguyên mẫu]',
        usage: 'Nói về điều bé có thể làm hoặc muốn thực hiện sắp tới.',
        patternVi: `Sau can / will / want to luôn giữ nguyên mẫu "${w}".`,
        sampleEn: `I want to ${w} better with my friends tomorrow.`,
        sampleVi: `Ngày mai mình muốn ${meanClean} tốt hơn cùng các bạn.`,
        pitfall: `Sau "can" KHÔNG dùng "to" (nói "I can ${w}", không nói "I can to ${w}").`
      },
      {
        id: 'en_s4',
        title: '4. Kể lại chuyện đã qua (Quá khứ đơn)',
        formula: 'Subject + [V2 / V-ed] + (yesterday / last week)',
        usage: 'Kể về sự việc đã hoàn thành trong quá khứ.',
        patternVi: `Dùng dạng quá khứ "${vpast}" trong câu khẳng định; dùng "did not + ${w}" khi phủ định.`,
        sampleEn: `Yesterday, we ${vpast} happily after finishing class.`,
        sampleVi: `Hôm qua, chúng mình đã ${meanClean} thật vui sau giờ học.`,
        pitfall: `Trong câu hỏi quá khứ "Did you ${w}?", động từ phải trả về nguyên mẫu "${w}".`
      }
    ];
  }

  if (role === 'number' || role === 'ordinal') {
    return [
      {
        id: 'en_s1',
        title: role === 'ordinal' ? '1. Chỉ thứ tự, xếp hạng (the + ordinal + Noun)' : '1. Đếm số lượng (number + Noun số nhiều)',
        formula: role === 'ordinal' ? 'the + [ordinal] + Noun số ít' : '[number] + Noun-(s/es)',
        usage: role === 'ordinal' ? 'Nêu thứ hạng, ngày tháng hoặc tầng lầu.' : 'Đếm số lượng đồ vật, bạn bè hoặc điểm số.',
        patternVi: role === 'ordinal' ? `Thứ tự thường đi kèm mạo từ "the": "the ${w}..."` : `Với số từ 2 trở lên, danh từ theo sau phải thêm s/es.`,
        sampleEn: role === 'ordinal' ? `Today is the ${w} day of our English challenge.` : `There are ${w} colorful stars on the chart.`,
        sampleVi: role === 'ordinal' ? `Hôm nay là ngày ${meanClean} trong thử thách Tiếng Anh của chúng mình.` : `Có ${meanClean} ngôi sao rực rỡ trên bảng thành tích.`,
        pitfall: role === 'ordinal' ? `Đừng quên mạo từ "the" trước số thứ tự ("the ${w}").` : 'Nhớ chia danh từ số nhiều sau số lớn hơn 1.'
      },
      {
        id: 'en_s2',
        title: '2. Đọc to, ghi chép & hỏi đáp Toán học',
        formula: 'How many...? / Which place...? → [word]',
        usage: 'Thực hành hỏi số lượng, tuổi tác, trang sách và bài tập đếm.',
        patternVi: `Dùng "${w}" khi trả lời nhanh câu hỏi đếm hoặc thứ tự.`,
        sampleEn: role === 'ordinal' ? `She finished in ${w} place and got a gold sticker.` : `Count to ${w} clearly with your teacher.`,
        sampleVi: role === 'ordinal' ? `Bạn ấy về đích ở vị trí ${meanClean} và nhận được nhãn dán vàng.` : `Hãy đếm tới ${meanClean} thật rõ ràng cùng cô giáo nhé.`,
        pitfall: 'Chú ý âm cuối của số đếm/thứ tự (đặc biệt âm /θ/ ở các đuôi -th).'
      },
      {
        id: 'en_s3',
        title: '3. Dùng trong sinh hoạt hàng ngày',
        formula: 'at / on / in / page / chapter + [word]',
        usage: 'Đọc số trang, bài học, lịch trình và giờ giấc.',
        patternVi: `Kết hợp "${w}" vào ngữ cảnh bài học, trang vở hoặc thời gian biểu.`,
        sampleEn: `Please open your book and check item ${w} on the list.`,
        sampleVi: `Các em hãy mở sách và kiểm tra mục ${meanClean} trong danh sách nhé.`,
        pitfall: 'Phân biệt rõ số đếm (one, two, three) và số thứ tự (first, second, third).'
      }
    ];
  }

  if (role === 'idiom') {
    return [
      {
        id: 'en_s1',
        title: '1. Cấu trúc thành ngữ nguyên khối (Fixed Expression)',
        formula: `Subject / Clause + "${w}"`,
        usage: 'Dùng trong giao tiếp tự nhiên, bài nói IELTS hoặc kể chuyện sinh động.',
        patternVi: `Giữ nguyên cụm "${w}" (không dịch từng chữ theo nghĩa đen).`,
        sampleEn: `Don't worry—this exercise is really ${w} once you practice.`,
        sampleVi: `Đừng lo lắng—bài tập này thật sự là "${meanClean}" khi bạn đã luyện tập.`,
        pitfall: 'Không tự ý thay thế từ đồng nghĩa bên trong thành ngữ vì sẽ mất nghĩa tự nhiên.'
      },
      {
        id: 'en_s2',
        title: '2. Nhấn mạnh cảm xúc & đánh giá trong hội thoại',
        formula: `I think / For me, it is "${w}"`,
        usage: 'Trả lời phỏng vấn, thuyết trình hoặc viết nhật ký học tập.',
        patternVi: `Mở đầu bằng "I think" hoặc "To be honest" rồi chèn cụm "${w}".`,
        sampleEn: `Honestly, learning together makes the task ${w}.`,
        sampleVi: `Thật lòng mà nói, cùng nhau học tập khiến nhiệm vụ này trở nên "${meanClean}".`,
        pitfall: 'Chú ý thì của động từ nếu thành ngữ bắt đầu bằng động từ chính.'
      },
      {
        id: 'en_s3',
        title: '3. Kể lại tình huống có thật',
        formula: `When / Because..., + [clause with "${w}"]`,
        usage: 'Ghép thành ngữ vào câu phức để tăng điểm diễn đạt.',
        patternVi: 'Đặt mệnh đề nguyên nhân/thời gian lên trước để làm rõ bối cảnh dùng thành ngữ.',
        sampleEn: `When my friend helped me, the challenge became ${w}.`,
        sampleVi: `Khi bạn của mình giúp đỡ, thử thách đó liền hóa "${meanClean}".`,
        pitfall: 'Luôn kiểm tra chủ ngữ và ngữ cảnh trang trọng/thân mật trước khi dùng thành ngữ.'
      }
    ];
  }

  // Default rich structures for Nouns, Adverbs, Prepositions
  const isNoun = role.includes('noun') || role === 'proper';
  const subjWord = isNoun ? det : w;
  return [
    {
      id: 'en_s1',
      title: isNoun ? '1. Giới thiệu & Nhận diện sự vật (This is / Look at)' : '1. Câu khẳng định tự nhiên trong giao tiếp',
      formula: isNoun ? 'This is / Look at + [a/an/the] + [Noun]' : `Subject + Verb + ... + [${w}]`,
      usage: 'Mẫu câu nền tảng giúp bé phản xạ giới thiệu và gọi tên chuẩn xác.',
      patternVi: isNoun
        ? `Ghép mạo từ thích hợp với danh từ (${subjWord}) để tạo cụm danh từ đúng ngữ pháp.`
        : `Đặt "${w}" đúng vị trí bổ sung thông tin cho động từ hoặc danh từ.`,
      sampleEn: isNoun
        ? `Look closely at ${role === 'countable_noun' || role === 'animal_noun' ? `the ${w}` : subjWord} in our picture.`
        : `Please stay ${w} when we walk across the courtyard.`,
      sampleVi: isNoun
        ? `Hãy nhìn kỹ ${meanClean} trong bức tranh của chúng mình nào.`
        : `Hãy đi ${meanClean} khi chúng mình đi qua sân trường nhé.`,
      pitfall: isNoun
        ? (role === 'uncountable_noun'
          ? `"${w}" thường là danh từ không đếm được — tránh thêm "a/an" trực tiếp trước nó.`
          : role === 'plural_noun'
            ? `"${w}" luôn ở dạng số nhiều — đi với động từ are/these/pair of.`
            : `Danh từ đếm được số ít không đứng trơ trọi — cần "a/an/the/my" (${det}).`)
        : 'Chú ý vị trí tự nhiên của trạng từ/giới từ trong cụm câu.'
    },
    {
      id: 'en_s2',
      title: '2. Câu sở hữu, tồn tại & mô tả (have / there is)',
      formula: isNoun ? 'I have + [det + Noun] • There is/are + ...' : `Subject + be + [${w}] + ...`,
      usage: 'Nói về thứ mình có, nhìn thấy xung quanh hoặc đang ở vị trí nào.',
      patternVi: 'Dùng "I have" hoặc "There is/are" để miêu tả sự hiện diện tự nhiên.',
      sampleEn: isNoun
        ? `There is a picture about ${role === 'proper' ? subjWord : `"${w}"`} on page one.`
        : `The small library is right ${w} the main classroom.`,
      sampleVi: isNoun
        ? `Có một bức tranh về "${meanClean}" ngay ở trang đầu tiên.`
        : `Thư viện nhỏ nằm ngay ở phía ${meanClean} lớp học chính.`,
      pitfall: 'Nhớ hòa hợp động từ số ít (There is) và số nhiều (There are).'
    },
    {
      id: 'en_s3',
      title: '3. Hỏi đáp tương tác 2 chiều (Wh-Question & Yes/No)',
      formula: 'Do you know / like / see + ... ? • What about ... ?',
      usage: 'Luyện phản xạ hỏi đáp cùng bố mẹ, thầy cô và bạn học P2P.',
      patternVi: 'Đảo trợ động từ "Do/Does" hoặc dùng từ để hỏi "What / Where" lên đầu câu.',
      sampleEn: isNoun
        ? `Can you describe ${role === 'proper' ? subjWord : `this ${w}`} in three simple words?`
        : `Can you use "${w}" accurately in a short sentence?`,
      sampleVi: isNoun
        ? `Bạn có thể miêu tả "${meanClean}" bằng ba từ đơn giản không?`
        : `Bạn có thể dùng từ "${w}" (${meanClean}) thật chính xác trong một câu ngắn không?`,
      pitfall: 'Giữ nguyên dạng nguyên mẫu của động từ chính khi đã có trợ động từ Do/Does/Can.'
    },
    {
      id: 'en_s4',
      title: '4. Nâng cao câu phức (Because / When / If)',
      formula: 'I study / notice + ... + because + [reason]',
      usage: 'Mở rộng câu đơn thành câu ghép giàu lập luận cho cấp độ L3–L6.',
      patternVi: 'Nối thêm vế giải thích bằng "because" (bởi vì) hoặc "when" (khi).',
      sampleEn: isNoun
        ? `Understanding ${role === 'countable_noun' || role === 'animal_noun' ? pluralizeEn(w) : subjWord} helps us learn about the world better.`
        : `Using "${w}" properly makes our directions much clearer.`,
      sampleVi: isNoun
        ? `Hiểu về "${meanClean}" giúp chúng mình khám phá thế giới tốt hơn.`
        : `Dùng từ "${w}" (${meanClean}) đúng cách giúp lời chỉ dẫn rõ ràng hơn nhiều.`,
      pitfall: 'Sau "because" luôn phải có một mệnh đề đầy đủ (Chủ ngữ + Động từ).'
    }
  ];
}

function buildEnglish20Examples(item, role, meanClean, baseExample, baseExampleVi, funnyEx, funnyVi, enSubj = 'Alex', viSubj = 'bạn') {
  const w = String(item?.word || '').trim();
  const det = getNounDeterminer(w, role);
  const poss = getPossessiveNoun(w, role);
  const isCountable = role === 'countable_noun' || role === 'animal_noun';
  const pluralForm = isCountable ? pluralizeEn(w) : w;
  const v3 = role === 'verb' ? verb3rd(w) : role === 'verb_phrase' ? `${verb3rd(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}` : w;
  const ving = role === 'verb' ? verbIng(w) : role === 'verb_phrase' ? `${verbIng(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}` : w;
  const vpast = role === 'verb' ? verbPast(w) : role === 'verb_phrase' ? `${verbPast(w.split(' ')[0])} ${w.split(' ').slice(1).join(' ')}` : w;

  // Tailored subject/predicate fillers by role so every single sentence is 100% grammatical!
  const ex = (num, stage, tag, pattern, en, vi) => ({ num, stage, tag, pattern, en, vi });

  if (role === 'color') {
    const bareColor = meanClean.replace(/^màu\s+/i, '').trim() || meanClean;
    const colorPhrase = `màu ${bareColor}`;
    return [
      ex(1, 'basic', 'Câu gốc chuẩn', 'Subject + is + color', baseExample || `The crayon is ${w}.`, baseExampleVi || `Cây bút sáp có ${colorPhrase}.`),
      ex(2, 'basic', 'Ví dụ vui nhộn', 'S + V + [adjective + N]', funnyEx || `A funny monster painted his socks ${w} today!`, funnyVi || `Một chú quái vật ngộ nghĩnh đã tô đôi tất của mình ${colorPhrase} hôm nay!`),
      ex(3, 'basic', 'Nhận diện khẳng định', `My + Noun + is + ${w}`, `My new umbrella is ${w} with tiny stars on it.`, `Chiếc ô mới của mình ${colorPhrase} với những ngôi sao nhỏ xinh.`),
      ex(4, 'basic', 'Câu hỏi giao tiếp', 'Is it + [color] + or ...?', `Is your school bag ${w}, or is it another shade?`, `Cặp sách của bạn có ${colorPhrase}, hay là một sắc màu khác thế?`),
      ex(5, 'basic', 'Phủ định nhẹ nhàng', 'is not + [color]', `That winter coat is not ${w}; look at the bright sleeve.`, `Chiếc áo khoác mùa đông đó không phải ${colorPhrase}; hãy nhìn phần tay áo sáng màu kìa.`),
      ex(6, 'grammar', 'Trước danh từ', `a/an + ${w} + Noun`, `She picked ${det} ribbon to wrap the birthday gift.`, `Bạn ấy đã chọn một dải ruy băng ${colorPhrase} để gói quà sinh nhật.`),
      ex(7, 'grammar', 'Sắc thái đậm/nhạt', `light / bright + ${w}`, `The artist mixed a soft ${w} tone for the sunrise.`, `Họa sĩ đã pha một sắc ${bareColor} dịu nhẹ cho bức tranh bình minh.`),
      ex(8, 'grammar', 'Quá khứ đơn', 'painted / chose + [color]', `Yesterday, our art class painted three lanterns ${w}.`, `Hôm qua, lớp mỹ thuật của chúng mình đã tô ba chiếc đèn lồng ${colorPhrase}.`),
      ex(9, 'grammar', 'Tương lai & Dự định', 'will wear / choose + [color]', `Tomorrow, I will choose ${det} notebook for my notes.`, `Ngày mai, mình sẽ chọn một quyển vở ${colorPhrase} để ghi chép.`),
      ex(10, 'grammar', 'Đề nghị cùng làm', "Let's + V + with + [color]", `Let's draw a cheerful rainbow using ${w} first!`, `Chúng mình hãy cùng vẽ một cầu vồng rực rỡ bắt đầu bằng ${colorPhrase} nhé!`),
      ex(11, 'daily', 'Trong gia đình', 'favorite color', `At home, Dad says ${w} makes the living room look cozy.`, `Ở nhà, bố bảo sắc ${bareColor} khiến phòng khách trông thật ấm cúng.`),
      ex(12, 'daily', 'Ở lớp học', 'in class / poster', `On the classroom poster, we underlined key words in ${w}.`, `Trên tấm áp phích của lớp, chúng mình gạch chân các từ khóa bằng ${colorPhrase}.`),
      ex(13, 'daily', 'Thiên nhiên & Thời trang', 'in nature', `Look at the garden—the fresh petals shine with ${w} light.`, `Nhìn ra khu vườn kìa—những cánh hoa tươi tắn ánh lên sắc ${bareColor}.`),
      ex(14, 'daily', 'Thói quen nhận biết', 'every day / look for', `Every morning, ${enSubj} can spot ${w} signs on the street.`, `Mỗi buổi sáng, ${viSubj} đều nhận ra ngay những biển hiệu ${colorPhrase} trên phố.`),
      ex(15, 'daily', 'Luyện nói chuẩn âm', 'pronounce + spell', `Say "${w}" clearly three times and match it to the color card.`, `Hãy đọc rõ "${w}" ba lần và ghép đúng với thẻ ${colorPhrase}.`),
      ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'Because + ..., S + V', `I love choosing ${w} because it feels energetic and clear.`, `Mình thích chọn ${colorPhrase} bởi vì nó mang lại cảm giác tràn đầy năng lượng và rõ nét.`),
      ex(17, 'advanced', 'Câu điều kiện', 'If + S + mix / use..., S + will...', `If you add a touch of ${w}, the whole poster stands out immediately.`, `Nếu bạn thêm một nét ${colorPhrase}, cả tấm áp phích sẽ nổi bật lên ngay lập tức.`),
      ex(18, 'advanced', 'Chính tả & Ghép chữ', 'spell / write', `Can you spell "${w}" aloud without looking at your flashcard?`, `Bạn có thể đánh vần to từ "${w}" (${colorPhrase}) mà không nhìn thẻ học không?`),
      ex(19, 'advanced', 'Đánh giá thẩm mỹ', 'stands out / matches', `In design, ${w} pairs nicely with crisp white backgrounds.`, `Trong thiết kế, sắc ${bareColor} kết hợp rất hài hòa với nền trắng tinh tế.`),
      ex(20, 'advanced', 'Thông điệp ghi nhớ', 'practice / master', `Mastering color words like "${w}" helps you describe the whole world vividly!`, `Thành thạo các từ màu sắc như "${w}" (${colorPhrase}) giúp bạn miêu tả cả thế giới thật sống động!`)
    ];
  }

  if (role === 'adjective') {
    return [
      ex(1, 'basic', 'Câu gốc chuẩn', 'S + be + adj', baseExample || `The scene looks very ${w}.`, baseExampleVi || `Khung cảnh trông thật ${meanClean}.`),
      ex(2, 'basic', 'Ví dụ vui nhộn', 'Humorous adj use', funnyEx || `Even a sleepy robot suddenly felt ${w} after hearing music!`, funnyVi || `Ngay cả một chú robot ngái ngủ cũng bỗng thấy thật ${meanClean} khi nghe tiếng nhạc!`),
      ex(3, 'basic', 'Khẳng định hiện tại', `Subject + is/are + ${w}`, `Our study corner is always ${w} and welcoming.`, `Góc học tập của chúng mình luôn ${meanClean} và dễ chịu.`),
      ex(4, 'basic', 'Câu hỏi Yes/No', `Is / Are + S + ${w}?`, `Are you feeling ${w} after finishing the fun puzzle game?`, `Bạn có cảm thấy ${meanClean} sau khi hoàn thành trò chơi ghép hình vui nhộn không?`),
      ex(5, 'basic', 'Câu phủ định', `is not / aren't + ${w}`, `Don't rush—being careless is not ${w} when we check answers.`, `Đừng vội vàng—sự bất cẩn không hề ${meanClean} chút nào khi kiểm tra đáp án.`),
      ex(6, 'grammar', 'Trước danh từ', `a/an + ${w} + Noun`, `${enSubj} shared ${det} story with the whole class.`, `${viSubj === 'bạn' ? 'Bạn' : viSubj} đã chia sẻ một câu chuyện thật ${meanClean} với cả lớp.`),
      ex(7, 'grammar', 'Mức độ & Cảm quan', `look / feel + so ${w}`, `Your pronunciation sounds so ${w} and confident today!`, `Cách phát âm của bạn hôm nay nghe thật ${meanClean} và tự tin!`),
      ex(8, 'grammar', 'Quá khứ đơn', `was / felt + ${w}`, `Yesterday evening, everyone felt ${w} after the family walk.`, `Tối hôm qua, cả nhà ai cũng cảm thấy ${meanClean} sau buổi đi dạo cùng nhau.`),
      ex(9, 'grammar', 'Tương lai mong muốn', `will become / stay + ${w}`, `With steady practice, your English skills will grow ${w}.`, `Nhờ luyện tập đều đặn, kỹ năng Tiếng Anh của bạn sẽ ngày càng ${meanClean} hơn.`),
      ex(10, 'grammar', 'Câu cảm thán', `How ${w}!`, `How ${w} it is to learn new words with friends!`, `Học từ mới cùng bạn bè thật ${meanClean} làm sao!`),
      ex(11, 'daily', 'Tại gia đình', 'with Mom & Dad', `Mom smiled and said my tidy desk looked super ${w}.`, `Mẹ mỉm cười và khen bàn học gọn gàng của mình trông cực kỳ ${meanClean}.`),
      ex(12, 'daily', 'Tại trường học', 'with teacher', `Our teacher praised the team for giving such ${det} answer.`, `Cô giáo khen cả nhóm vì đã đưa ra một câu trả lời thật ${meanClean}.`),
      ex(13, 'daily', 'Cuộc sống quanh ta', 'outdoors / travel', `During the weekend trip, the mountain breeze felt ${w}.`, `Trong chuyến đi cuối tuần, làn gió núi thổi qua thật ${meanClean}.`),
      ex(14, 'daily', 'Thói quen tích cực', 'every day', `I try to keep a ${w} attitude before every new lesson.`, `Mình luôn cố gắng giữ tâm thế ${meanClean} trước mỗi bài học mới.`),
      ex(15, 'daily', 'Phát âm chuẩn IPA', 'stress & meaning', `Pronounce "${w}" clearly and think of its opposite word.`, `Hãy phát âm rõ từ "${w}" (${meanClean}) và thử nghĩ ngay tới từ trái nghĩa của nó.`),
      ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'because + S + is + adj', `We enjoyed the afternoon because the weather stayed ${w}.`, `Chúng mình rất thích buổi chiều hôm đó vì thời tiết vẫn ${meanClean}.`),
      ex(17, 'advanced', 'Điều kiện giả định', 'If + S + V, it becomes...', `If we prepare carefully, the presentation will feel ${w} and smooth.`, `Nếu chúng mình chuẩn bị kỹ, bài thuyết trình sẽ trở nên ${meanClean} và trôi chảy.`),
      ex(18, 'advanced', 'Ghi nhớ chính tả', 'spell & write', `Write "${w}" neatly in a sentence to lock it into memory.`, `Hãy viết gọn gàng từ "${w}" vào một câu để khắc sâu vào trí nhớ nhé.`),
      ex(19, 'advanced', 'So sánh & Đánh giá', 'more + adj / adj-er', `Reading aloud makes a quiet story feel much more ${w}.`, `Đọc thành tiếng khiến một câu chuyện trầm lắng trở nên ${meanClean} hơn hẳn.`),
      ex(20, 'advanced', 'Mục tiêu thành thạo', 'habit of learning', `Knowing how to use "${w}" naturally upgrades your speaking score!`, `Biết dùng "${w}" (${meanClean}) một cách tự nhiên sẽ nâng điểm nói của bạn lên rõ rệt!`)
    ];
  }

  if (role === 'verb' || role === 'verb_phrase') {
    return [
      ex(1, 'basic', 'Câu gốc chuẩn', 'S + V / can + V', baseExample || `I can ${w} well.`, baseExampleVi || `Bé có thể ${meanClean} rất giỏi.`),
      ex(2, 'basic', 'Ví dụ vui nhộn', 'Playful action scene', funnyEx || `A cheerful panda loves to ${w} before breakfast!`, funnyVi || `Một chú gấu trúc vui tính rất thích ${meanClean} trước bữa sáng!`),
      ex(3, 'basic', 'Thói quen hàng ngày', `I ${w} every day`, `I ${w} every day with energy and focus.`, `Mỗi ngày mình đều ${meanClean} với đầy năng lượng và sự tập trung.`),
      ex(4, 'basic', 'Câu hỏi với Do/Can', `Do you / Can you ${w}?`, `Do you like to ${w} together with your classmates?`, `Bạn có thích cùng ${meanClean} với các bạn trong lớp không?`),
      ex(5, 'basic', 'Phủ định hiện tại', `do not / cannot ${w}`, `Remember not to ${w} too fast without checking the steps.`, `Nhớ đừng ${meanClean} quá vội khi chưa kiểm tra kỹ các bước nhé.`),
      ex(6, 'grammar', 'Ngôi thứ 3 số ít', `He / She + ${v3}`, `My little sister ${v3} happily whenever she has free time.`, `Em gái mình ${meanClean} rất vui vẻ mỗi khi có thời gian rảnh.`),
      ex(7, 'grammar', 'Hiện tại tiếp diễn', `is/are + ${ving}`, `Look over there! ${enSubj} is ${ving} right now.`, `Nhìn kìa! ${viSubj === 'bạn' ? 'Bạn ấy' : viSubj} đang ${meanClean} ngay lúc này đó.`),
      ex(8, 'grammar', 'Quá khứ đơn', `Yesterday + S + ${vpast}`, `Yesterday morning, we ${vpast} for twenty minutes and felt proud.`, `Sáng hôm qua, chúng mình đã ${meanClean} suốt hai mươi phút và rất tự hào.`),
      ex(9, 'grammar', 'Tương lai dự định', `will / going to + ${w}`, `Tomorrow afternoon, our group will ${w} step by step.`, `Chiều mai, nhóm của chúng mình sẽ ${meanClean} từng bước một.`),
      ex(10, 'grammar', 'Mời gọi & Khích lệ', `Let's ${w}!`, `Let's ${w} together and cheer each other on!`, `Chúng mình hãy cùng ${meanClean} và cổ vũ cho nhau nhé!`),
      ex(11, 'daily', 'Trong gia đình', 'at home with family', `At home, Dad reminds me to ${w} at the right time.`, `Ở nhà, bố luôn nhắc mình ${meanClean} đúng giờ quy định.`),
      ex(12, 'daily', 'Ở trường học', 'classroom routine', `During the lesson, the teacher showed us how to ${w} clearly.`, `Trong tiết học, cô giáo đã hướng dẫn chúng mình cách ${meanClean} thật rõ ràng.`),
      ex(13, 'daily', 'Hoạt động ngoài trời', 'at the park / club', `At the weekend club, kids love to ${w} in teams.`, `Tại câu lạc bộ cuối tuần, các bạn nhỏ rất thích ${meanClean} theo nhóm.`),
      ex(14, 'daily', 'Tần suất đều đặn', 'usually / often + V', `I usually ${w} for fifteen minutes before reviewing flashcards.`, `Mình thường ${meanClean} khoảng mười lăm phút trước khi ôn thẻ từ vựng.`),
      ex(15, 'daily', 'Diễn đạt khả năng', `good at + ${ving}`, `With daily repetition, you become really good at ${ving}.`, `Nhờ lặp lại hàng ngày, bạn sẽ trở nên rất giỏi việc ${meanClean}.`),
      ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'because / so', `We ${vpast} early because we wanted plenty of time to review.`, `Chúng mình đã ${meanClean} sớm vì muốn có thật nhiều thời gian ôn bài.`),
      ex(17, 'advanced', 'Câu điều kiện loại 1', `If you ${w}..., you will...`, `If you ${w} consistently, your confidence will grow rapidly.`, `Nếu bạn ${meanClean} đều đặn, sự tự tin của bạn sẽ tăng lên nhanh chóng.`),
      ex(18, 'advanced', 'Hướng dẫn quy trình', 'First..., then...', `First listen to the audio, then ${w} slowly three times.`, `Đầu tiên hãy nghe audio, sau đó ${meanClean} chậm rãi ba lần.`),
      ex(19, 'advanced', 'So sánh cách làm', 'better than before', `Today I learned how to ${w} much more smoothly than last week.`, `Hôm nay mình đã học cách ${meanClean} trôi chảy hơn hẳn tuần trước.`),
      ex(20, 'advanced', 'Mục tiêu dài hạn', 'keep + V-ing', `Keep ${ving} every day and celebrate every small star you earn!`, `Hãy tiếp tục ${meanClean} mỗi ngày và ăn mừng từng ngôi sao nhỏ bạn đạt được nhé!`)
    ];
  }

  if (role === 'number' || role === 'ordinal') {
    const isOrd = role === 'ordinal';
    return [
      ex(1, 'basic', 'Câu gốc chuẩn', isOrd ? 'the + ordinal + N' : 'number + Noun', baseExample || (isOrd ? `This is the ${w} step.` : `I see ${w} bright stars.`), baseExampleVi || (isOrd ? `Đây là bước ${meanClean}.` : `Mình thấy ${meanClean} ngôi sao sáng.`)),
      ex(2, 'basic', 'Ví dụ vui nhộn', 'Fun counting scene', funnyEx || (isOrd ? `A tiny turtle won ${w} prize in the slow-motion race!` : `A hungry squirrel hid ${w} acorns inside one tiny pocket!`), funnyVi || (isOrd ? `Một chú rùa nhỏ đã giành giải ${meanClean} trong cuộc đua siêu chậm!` : `Một chú sóc háu ăn đã giấu ${meanClean} hạt dẻ vào một chiếc túi tí hon!`)),
      ex(3, 'basic', 'Giới thiệu cơ bản', isOrd ? `the ${w} place/item` : `There are / is ${w}`, isOrd ? `She is sitting in the ${w} seat of the front row.` : `Count carefully—my answer for this puzzle is ${w}.`, isOrd ? `Bạn ấy đang ngồi ở chiếc ghế ${meanClean} hàng đầu tiên.` : `Đếm thật kỹ nhé—đáp án của mình cho câu đố này là ${meanClean}.`),
      ex(4, 'basic', 'Câu hỏi số học', isOrd ? 'Which position?' : 'How many?', isOrd ? `Who reached the ${w} checkpoint in today's game?` : `How many colorful stickers make ${w} in your book?`, isOrd ? `Ai đã chạm tới trạm ${meanClean} trong trò chơi hôm nay thế?` : `Có bao nhiêu hình dán sắc màu tạo thành ${meanClean} trong vở của bạn?`),
      ex(5, 'basic', 'Kiểm tra chính xác', 'is not + number', isOrd ? `No, turn back one step—that wasn't the ${w} door.` : `Check again: the total is ${w}, not one less!`, isOrd ? `Không đâu, lùi lại một bước—đó chưa phải cánh cửa ${meanClean}.` : `Kiểm tra lại nào: tổng số là ${meanClean}, không phải ít hơn một đâu!`),
      ex(6, 'grammar', 'Mạo từ / Danh từ', isOrd ? `the ${w} + singular Noun` : `${w} + plural/label`, isOrd ? `Please read the ${w} sentence aloud clearly.` : `We organized ${w} neat boxes on the study shelf.`, isOrd ? `Mời bạn đọc to thật rõ câu ${meanClean} nhé.` : `Chúng mình đã sắp xếp gọn gàng theo mốc ${meanClean} trên kệ học.`),
      ex(7, 'grammar', 'Thời gian & Lịch trình', 'page / day / level', isOrd ? `On the ${w} day of the week, we review all words.` : `Open the storybook to page ${w} and trace the illustration.`, isOrd ? `Vào ngày ${meanClean} trong tuần, chúng mình ôn lại toàn bộ từ vựng.` : `Hãy mở sách truyện tới trang ${meanClean} và đồ theo hình minh họa.`),
      ex(8, 'grammar', 'Quá khứ thành tích', 'scored / finished', isOrd ? `Last month, our team finished in ${w} place.` : `Yesterday, ${enSubj} solved ${w} math riddles in a row.`, isOrd ? `Tháng trước, đội của chúng mình đã về đích ở vị trí ${meanClean}.` : `Hôm qua, ${viSubj} đã giải liên tiếp tới mốc ${meanClean} câu đố toán.`),
      ex(9, 'grammar', 'Mục tiêu tương lai', 'aim for / reach', isOrd ? `Next time, let's unlock the ${w} stage together.` : `Tomorrow, we will practice counting up to ${w} in English.`, isOrd ? `Lần tới, chúng mình hãy cùng mở khóa chặng ${meanClean} nhé.` : `Ngày mai, chúng mình sẽ tập đếm tới ${meanClean} bằng Tiếng Anh.`),
      ex(10, 'grammar', 'Yêu cầu lịch sự', 'Please point to...', `Please write "${w}" in digits and letters in your notebook.`, `Hãy viết "${meanClean}" bằng cả chữ số và chữ cái vào vở nhé.`),
      ex(11, 'daily', 'Trong gia đình', 'counting at home', isOrd ? `I am the ${w} person in my family to wake up today!` : `Dad put ${w} fresh cups on the breakfast table.`, isOrd ? `Hôm nay mình là người ${meanClean} trong nhà thức dậy đấy!` : `Bố đặt số lượng ứng với ${meanClean} lên bàn ăn sáng.`),
      ex(12, 'daily', 'Trong lớp học', 'school quiz', `During math class, the teacher wrote "${w}" on the board.`, `Trong giờ Toán, cô giáo viết "${w}" (${meanClean}) lên bảng.`),
      ex(13, 'daily', 'Thể thao & Thi đấu', 'race / scoreboard', isOrd ? `The fast runner crossed the ${w} milestone on the track.` : `Scoreboard alert: Team Star just reached ${w} points!`, isOrd ? `Vận động viên chạy nhanh đã vượt qua cột mốc ${meanClean} trên đường chạy.` : `Thông báo bảng điểm: Đội Ngôi Sao vừa chạm mốc ${meanClean} điểm!`),
      ex(14, 'daily', 'Luyện phản xạ nhanh', 'say in 2 seconds', `Read "${w}" at normal speed, then spell every letter cleanly.`, `Đọc "${w}" ở tốc độ bình thường, rồi đánh vần từng chữ cái thật chuẩn.`),
      ex(15, 'daily', 'Song ngữ Anh–Việt', 'math translation', `In Vietnamese, "${w}" means "${meanClean}".`, `Trong tiếng Việt, "${w}" có nghĩa là "${meanClean}".`),
      ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'because of order/count', isOrd ? `We celebrated because that was our ${w} gold medal!` : `Everyone cheered because ${w} was the exact target score.`, isOrd ? `Cả nhóm reo hò vì đó là tấm huy chương vàng ${meanClean} của chúng mình!` : `Mọi người reo hò vì ${meanClean} chính xác là điểm số mục tiêu.`),
      ex(17, 'advanced', 'Điều kiện & Quy luật', 'If you add / double...', `If you remember "${w}", you can handle bigger math problems easily.`, `Nếu nắm chắc từ "${w}", bạn sẽ xử lý các bài toán lớn hơn rất dễ dàng.`),
      ex(18, 'advanced', 'Mẹo chính tả', 'spelling focus', `Pay attention to the spelling of "${w}" when writing dates or scores.`, `Chú ý kỹ chính tả của từ "${w}" khi viết ngày tháng hoặc điểm số nhé.`),
      ex(19, 'advanced', 'So sánh trước – sau', 'from ... to ...', `Moving step by step up to "${w}" shows real daily progress.`, `Tiến từng bước vững chắc tới mốc "${w}" cho thấy sự tiến bộ thật sự mỗi ngày.`),
      ex(20, 'advanced', 'Thông điệp', 'mastering numbers', `Every number and rank like "${w}" builds a strong bilingual math brain!`, `Mỗi con số và thứ tự như "${w}" đều xây dựng tư duy toán song ngữ vững chắc!`)
    ];
  }

  if (role === 'idiom') {
    return [
      ex(1, 'basic', 'Câu gốc chuẩn', 'Idiom in context', baseExample || `This task is ${w}!`, baseExampleVi || `Nhiệm vụ này đúng là ${meanClean}!`),
      ex(2, 'basic', 'Ví dụ vui nhộn', 'Storytelling idiom', funnyEx || `Our clever cat thought catching bubbles was ${w}.`, funnyVi || `Chú mèo thông minh tưởng rằng bắt bong bóng cũng ${meanClean} thôi.`),
      ex(3, 'basic', 'Nhận định đơn giản', `It is really ${w}`, `For a well-prepared student, this quiz is ${w}.`, `Với học sinh chuẩn bị kỹ, bài trắc nghiệm này thật sự ${meanClean}.`),
      ex(4, 'basic', 'Câu hỏi tự nhiên', 'Do you think it is...?', `Did you know the idiom "${w}" means "${meanClean}"?`, `Bạn có biết thành ngữ "${w}" có nghĩa là "${meanClean}" không?`),
      ex(5, 'basic', 'Tránh hiểu sai', 'Not literal meaning', `Don't translate "${w}" word for word—understand the whole picture!`, `Đừng dịch từng chữ cụm "${w}" theo nghĩa đen—hãy hiểu ý nghĩa tổng thể nhé!`),
      ex(6, 'grammar', 'Trong hội thoại', 'Conversation reply', `When Leo asked if it was hard, Maya smiled and said, "No, it's ${w}!"`, `Khi Leo hỏi bài có khó không, Maya mỉm cười đáp: "Không đâu, ${meanClean} thôi!"`),
      ex(7, 'grammar', 'Nhấn mạnh mức độ', 'truly / quite + idiom', `With the new study guide, speaking English feels truly ${w}.`, `Nhờ cẩm nang học tập mới, việc nói Tiếng Anh bỗng trở nên thật ${meanClean}.`),
      ex(8, 'grammar', 'Quá khứ kể chuyện', 'was / felt + idiom', `Last week it looked tricky, yet today it turned out to be ${w}.`, `Tuần trước trông có vẻ khó, thế mà hôm nay hóa ra lại ${meanClean}.`),
      ex(9, 'grammar', 'Tương lai khích lệ', 'will soon be + idiom', `Keep practicing for ten minutes daily and even tough tests will become ${w}.`, `Cứ luyện mười phút mỗi ngày thì ngay cả đề khó cũng sẽ hóa ${meanClean}.`),
      ex(10, 'grammar', 'Lời khuyên bạn bè', 'Remember this idiom', `Use "${w}" in your next English diary entry to sound like a native speaker!`, `Hãy dùng cụm "${w}" trong trang nhật ký Tiếng Anh tiếp theo để nói tự nhiên như người bản xứ!`),
      ex(11, 'daily', 'Ở nhà', 'family chat', `Grandpa laughed when I used "${w}" correctly during dinner.`, `Ông nội bật cười thích thú khi mình dùng đúng thành ngữ "${w}" trong bữa tối.`),
      ex(12, 'daily', 'Tại lớp học', 'teacher feedback', `Our teacher awards bonus points whenever someone explains "${w}".`, `Cô giáo luôn thưởng điểm cộng mỗi khi có bạn giải thích được cụm "${w}".`),
      ex(13, 'daily', 'Đọc truyện & Phim', 'books & cartoons', `Characters in English cartoons often say "${w}" in exciting scenes.`, `Các nhân vật trong phim hoạt hình Tiếng Anh hay nói "${w}" ở những cảnh thú vị.`),
      ex(14, 'daily', 'Ghi chú ngữ cảnh', 'informal vs formal', `"${w}" is vivid and popular in everyday conversations and speeches.`, `"${w}" rất sinh động và phổ biến trong giao tiếp đời thường lẫn bài nói.`),
      ex(15, 'daily', 'Nhịp điệu đọc', 'chunking fluency', `Read "${w}" smoothly as one natural rhythm, not word-by-word.`, `Hãy đọc trôi chảy cả cụm "${w}" như một nhịp liền mạch, đừng ngắt rời từng chữ.`),
      ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'Because..., S + V', `Because everyone helped each other, finishing the project was ${w}.`, `Nhờ mọi người cùng giúp sức, việc hoàn thành dự án đã trở nên ${meanClean}.`),
      ex(17, 'advanced', 'Điều kiện', 'If..., it is...', `If you master idioms like "${w}", your essays shine right away.`, `Nếu bạn làm chủ các thành ngữ như "${w}", bài viết của bạn sẽ tỏa sáng ngay.`),
      ex(18, 'advanced', 'Phân biệt nghĩa bóng', 'literal vs figurative', `Look behind the literal words of "${w}" to remember its clever story.`, `Hãy nhìn sâu hơn lớp chữ nghĩa đen của "${w}" để nhớ câu chuyện thú vị phía sau.`),
      ex(19, 'advanced', 'Đánh giá cá nhân', 'In my opinion', `In my opinion, "${w}" is one of the coolest expressions in Level 5.`, `Theo mình, "${w}" là một trong những cách diễn đạt cực ngầu của Cấp độ 5.`),
      ex(20, 'advanced', 'Áp dụng ngay', 'challenge yourself', `Try telling a 2-sentence mini story that ends with "${w}" right now!`, `Thử kể ngay một câu chuyện siêu ngắn 2 câu kết thúc bằng "${w}" xem nào!`)
    ];
  }

  // Standard Nouns, Adverbs, Prepositions — carefully tailored so zero awkward phrasing!
  const isNoun = role.includes('noun') || role === 'proper';
  const subjPhrase = isNoun ? det : w;
  const focusObj = isNoun ? (role === 'countable_noun' || role === 'animal_noun' ? `the ${w}` : subjPhrase) : `"${w}"`;

  return [
    ex(1, 'basic', 'Câu gốc chuẩn', isNoun ? 'Core sentence' : 'Adverb/Prep core', baseExample || (isNoun ? `Look at ${focusObj}!` : `Walk ${w} ahead.`), baseExampleVi || (isNoun ? `Hãy nhìn ${meanClean} kìa!` : `Hãy đi ${meanClean} nhé.`)),
    ex(2, 'basic', 'Ví dụ vui nhộn', 'Creative cartoon scene', funnyEx || (isNoun ? `A tiny detective took a selfie beside ${det} just for fun!` : `A polite penguin stood ${w} the snowy mailbox waiting for a letter!`), funnyVi || (isNoun ? `Một thám tử tí hon đã chụp ảnh tự sướng ngay cạnh ${meanClean} cho vui!` : `Một chú chim cánh cụt lịch sự đứng ${meanClean} hòm thư tuyết để chờ thư!`)),
    ex(3, 'basic', 'Giới thiệu sự vật', isNoun ? `This is / See ${det}` : `Position / Manner: ${w}`, isNoun ? `Look at our card today: it shows ${det} in bright 3D detail.` : `Look at the arrow—it points ${w} so we can follow easily.`, isNoun ? `Nhìn thẻ học hôm nay nhé: hình minh họa ${meanClean} cực kỳ sắc nét.` : `Nhìn mũi tên kìa—nó chỉ hướng ${meanClean} để mình đi theo thật dễ.`),
    ex(4, 'basic', 'Câu hỏi giao tiếp', 'Can you spot / explain...?', isNoun ? `Can you point to ${focusObj} and say its English name aloud?` : `Do you know what "${w}" means when giving directions?`, isNoun ? `Bé có thể chỉ vào ${meanClean} và đọc to tên Tiếng Anh của nó không?` : `Bé có biết từ "${w}" (${meanClean}) nghĩa là gì khi chỉ đường không?`),
    ex(5, 'basic', 'Câu phủ định', 'is not / do not forget', isNoun ? `Wait—this isn't ${det}; let's double-check the next picture card.` : `Don't mix up "${w}" with its opposite word during the quiz!`, isNoun ? `Khoan đã—đây không phải ${meanClean}; mình kiểm tra lại thẻ tiếp theo nhé.` : `Đừng nhầm "${w}" (${meanClean}) với từ trái nghĩa của nó khi làm bài thi nhé!`),
    ex(6, 'grammar', 'Mở rộng miêu tả', isNoun ? `adjective + ${w}` : `clear context with ${w}`, isNoun ? `Everyone noticed how interesting ${focusObj} looks up close.` : `The teacher showed us how "${w}" fits neatly into a short phrase.`, isNoun ? `Ai cũng nhận ra ${meanClean} trông thật thú vị khi quan sát kỹ.` : `Cô giáo chỉ cho chúng mình cách ghép từ "${w}" thật gọn vào cụm câu ngắn.`),
    ex(7, 'grammar', 'Đang quan sát / thực hành', 'right now / today', isNoun ? `Today we are learning everything about "${w}" (${meanClean}).` : `Right now, we are practicing sentences using "${w}" carefully.`, isNoun ? `Hôm nay chúng mình đang tìm hiểu toàn bộ kiến thức về "${w}" (${meanClean}).` : `Ngay bây giờ, chúng mình đang luyện câu dùng từ "${w}" (${meanClean}) thật cẩn thận.`),
    ex(8, 'grammar', 'Kể chuyện quá khứ', 'Yesterday / Last week', isNoun ? `Yesterday, ${enSubj} drew a neat sketch of ${focusObj} in class.` : `Last week, our group practiced moving ${w} during the outdoor game.`, isNoun ? `Hôm qua, ${viSubj} đã vẽ một bức phác thảo thật đẹp về ${meanClean} trên lớp.` : `Tuần trước, nhóm mình đã tập di chuyển ${meanClean} trong trò chơi ngoài trời.`),
    ex(9, 'grammar', 'Dự định tương lai', 'Tomorrow / Soon', isNoun ? `Tomorrow we will review "${w}" again to keep it fresh in memory.` : `Tomorrow I will use "${w}" naturally in my morning speaking check.`, isNoun ? `Ngày mai chúng mình sẽ ôn lại từ "${w}" (${meanClean}) để nhớ thật lâu.` : `Ngày mai mình sẽ dùng tự nhiên từ "${w}" trong bài kiểm tra nói buổi sáng.`),
    ex(10, 'grammar', 'Ghi chép & Đọc to', 'Repeat 3 times', `Read "${w}" aloud three times and picture "${meanClean}" in your mind.`, `Đọc to "${w}" ba lần và hình dung ngay tới "${meanClean}" trong đầu nhé.`),
    ex(11, 'daily', 'Trong gia đình', 'sharing with family', isNoun ? `At dinner, I taught my parents how to pronounce "${w}" (${meanClean}).` : `At home, we played a fun game placing toys "${w}" the box.`, isNoun ? `Trong bữa tối, mình đã dạy bố mẹ cách phát âm chuẩn từ "${w}" (${meanClean}).` : `Ở nhà, chúng mình chơi trò đặt đồ chơi ở vị trí "${meanClean}" chiếc hộp.`),
    ex(12, 'daily', 'Ở trường học', 'classroom teamwork', isNoun ? `Our study team picked "${w}" as the spotlight word of the day.` : `In class, our team acted out "${w}" with hand gestures so everyone remembered.`, isNoun ? `Nhóm học của chúng mình đã chọn "${w}" (${meanClean}) làm từ khóa nổi bật hôm nay.` : `Ở lớp, cả nhóm diễn tả "${w}" bằng động tác tay để ai cũng nhớ ngay.`),
    ex(13, 'daily', 'Thế giới xung quanh', 'real-world connection', isNoun ? `In real life, spotting ${pluralForm} becomes easier once you learn the word.` : `Looking around the park, you can spot many things "${w}" each other.`, isNoun ? `Ngoài đời thực, việc nhận ra ${meanClean} trở nên dễ dàng hơn khi bạn đã biết từ này.` : `Nhìn quanh công viên, bạn có thể thấy rất nhiều vật ở vị trí ${meanClean} nhau.`),
    ex(14, 'daily', 'Thói quen ôn SRS', 'SRS review habit', `Adding "${w}" to my favorite vocab list helps me review it on schedule D1–D30.`, `Thêm "${w}" vào sổ từ yêu thích giúp mình ôn tập đúng chu kỳ D1–D30.`),
    ex(15, 'daily', 'Học song ngữ thông minh', 'bilingual connection', `Remember: English "${w}" matches Vietnamese "${meanClean}" — let's say both clearly!`, `Ghi nhớ nhé: Tiếng Anh "${w}" tương ứng Tiếng Việt "${meanClean}" — đọc rõ cả hai nào!`),
    ex(16, 'advanced', 'Nguyên nhân – Kết quả', 'Because..., S + V', isNoun ? `I remember "${w}" easily because its 3D illustration and IPA are super clear.` : `I understand "${w}" quickly because the visual arrow makes its meaning obvious.`, isNoun ? `Mình nhớ từ "${w}" rất dễ vì hình 3D minh họa và phiên âm IPA cực kỳ rõ ràng.` : `Mình hiểu ngay từ "${w}" nhờ hình minh họa trực quan làm rõ ý nghĩa.`),
    ex(17, 'advanced', 'Điều kiện giả định', 'If..., you will...', isNoun ? `If someone asks you about "${meanClean}" in English, answer confidently with "${w}"!` : `If you want clear directions, remember to add "${w}" accurately.`, isNoun ? `Nếu có ai hỏi bạn về "${meanClean}" bằng Tiếng Anh, hãy trả lời tự tin là "${w}" nhé!` : `Nếu muốn chỉ đường thật rõ ràng, hãy nhớ dùng chính xác từ "${w}".`),
    ex(18, 'advanced', 'Phân tích âm tiết & IPA', 'IPA & Spelling', `Notice the pronunciation ${item?.ipa || `/${w}/`} when writing and spelling "${w}".`, `Hãy để ý kỹ phiên âm ${item?.ipa || `/${w}/`} khi viết và đánh vần từ "${w}".`),
    ex(19, 'advanced', 'Mở rộng vốn từ', 'word connection', isNoun ? `Using "${poss}" or "${pluralForm}" correctly shows real grammar mastery.` : `Pairing "${w}" with clear nouns and verbs makes your English sound natural.`, isNoun ? `Dùng đúng "${poss}" hay dạng chuẩn "${pluralForm}" cho thấy bạn đã nắm vững ngữ pháp.` : `Kết hợp "${w}" cùng danh từ và động từ phù hợp giúp câu Tiếng Anh tự nhiên hơn hẳn.`),
    ex(20, 'advanced', 'Thông điệp thành thạo', 'Mastery milestone', `Every example of "${w}" you practice today brings you one step closer to fluent English!`, `Mỗi câu ví dụ về "${w}" (${meanClean}) bạn luyện hôm nay đưa bạn tiến gần hơn tới Tiếng Anh lưu loát!`)
  ];
}

/**
 * Generates and caches the full 20-example + grammar structure study pack for ANY English word.
 */
export function getEnglishDeepVocabBundle(item) {
  if (!item || !item.word) return null;
  ensureEnDeepLifecycle();
  markSubsystemActive('en_deep_examples_cache');

  const learner = getActiveLearnerIdentity();
  const enSubj = learner.exampleSubjectEn || 'Alex';
  const viSubj = learner.exampleSubjectVi || 'bạn';
  const cacheKey = `${item.id || ''}_${String(item.word).toLowerCase()}_${item.level || ''}_${item.category || ''}_${enSubj}`;
  if (EN_DEEP_CACHE.has(cacheKey)) {
    return EN_DEEP_CACHE.get(cacheKey);
  }

  const word = String(item.word || '').trim();
  const role = classifyEnglishWord(item);
  const meanClean = getCleanMeaning(item.meaning);
  const roleLabels = {
    color: 'Màu Sắc & Tính Chất (Color / Adjective)',
    adjective: 'Tính Từ Miêu Tả (Adjective)',
    verb: 'Động Từ Hành Động (Action Verb)',
    verb_phrase: 'Cụm Động Từ (Verb Phrase)',
    number: 'Số Đếm (Cardinal Number)',
    ordinal: 'Số Thứ Tự (Ordinal Number)',
    adverb: 'Phó Từ / Trạng Từ (Adverb)',
    preposition: 'Giới Từ Chỉ Vị Trí / Phép Toán (Preposition)',
    idiom: 'Thành Ngữ / Cụm Cố Định (Idiom / Expression)',
    proper: 'Danh Từ Riêng / Thời Gian (Proper Noun)',
    plural_noun: 'Danh Từ Luôn Số Nhiều (Plural Noun)',
    uncountable_noun: 'Danh Từ Không Đếm Được (Uncountable Noun)',
    animal_noun: 'Danh Từ Động Vật / Sinh Vật (Countable Noun)',
    countable_noun: 'Danh Từ Đếm Được (Countable Noun)'
  };

  const baseExample = item.example || item.dailyPhrase || '';
  const baseExampleVi = item.exampleVi || '';
  const funnyEx = item.funnyExample || '';
  const funnyVi = item.funnyExampleVi || '';

  const morphology = buildMorphology(item, role);
  const structures = buildEnglishStructures(item, role, meanClean, enSubj, viSubj);
  const examples20 = buildEnglish20Examples(item, role, meanClean, baseExample, baseExampleVi, funnyEx, funnyVi, enSubj, viSubj);

  const collocations = (() => {
    if (role === 'color') return [`bright ${word}`, `light ${word}`, `dark ${word}`, `${word} star`, `favorite color: ${word}`];
    if (role === 'adjective') return [`very ${word}`, `feel ${word}`, `look ${word}`, `${getArticle(word)} ${word} day`, `stay ${word}`];
    if (role === 'verb' || role === 'verb_phrase') return [`can ${word}`, `want to ${word}`, `${word} carefully`, `${word} every day`, `enjoy ${verbIng(word.split(' ')[0])}`];
    if (role === 'number') return [`${word} stars`, `count to ${word}`, `page ${word}`, `about ${word}`, `step ${word}`];
    if (role === 'ordinal') return [`the ${word} day`, `in ${word} place`, `the ${word} step`, `for the ${word} time`, `the ${word} chapter`];
    if (role === 'idiom') return [word, `really ${word}`, `feel ${word}`, `became ${word}`, `make it ${word}`];
    if (role === 'uncountable_noun') return [`some ${word}`, `a lot of ${word}`, `fresh ${word}`, `about ${word}`, `need ${word}`];
    if (role === 'plural_noun') return [`these ${word}`, `a pair of ${word}`, `wear ${word}`, `clean ${word}`, `my ${word}`];
    if (role === 'proper') return [`on ${word}`, `about ${word}`, `see ${getNounDeterminer(word, role)}`, `love ${word}`, `study ${word}`];
    return [getNounDeterminer(word, role), `a cute/cool ${word}`, `my ${word}`, `two ${pluralizeEn(word)}`, `look at the ${word}`];
  })();

  const bundle = {
    lang: 'en',
    word,
    meaning: item.meaning || meanClean,
    ipa: item.ipa || '',
    vietnamesePhonetic: item.vietnamesePhonetic || '',
    level: item.level || 'L1',
    posTitle: roleLabels[role] || item.type || 'Từ Vựng Chuẩn',
    usageSummary:
      item.hint ||
      item.memoryTip ||
      `Từ "${word}" (${meanClean}) thuộc ${roleLabels[role] || 'nhóm từ vựng cốt lõi'}. Luyện đủ 20 câu theo 4 cấp độ bên dưới để dùng trôi chảy cả Nói & Viết!`,
    morphology,
    collocations,
    structures,
    examples20,
    academicProfile: buildEnglishAcademicProfile(item, role, meanClean)
  };

  setBoundedCache(cacheKey, bundle);
  return bundle;
}
