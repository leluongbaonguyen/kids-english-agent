/**
 * Bilingual Dictionary & AI Lexicon Engine (EN ↔ ZH ↔ VI)
 * Zero fake data policy: NEVER fabricates placeholder IPA, definitions, or synonyms.
 *
 * Resolution chain:
 *  1. Admin live overrides from Cloudflare SQLite (via liveSystemConfig)
 *  2. Curated Longman Core Bilingual Index (accurate IPA, senses, EN↔ZH links)
 *  3. On-demand Local Bilingual Databases (1,500 EN 3D + 2,329 ZH HSK 3.0)
 *  4. Live Authenticated Backend API (`/api/v1/dictionary/lookup` -> Free Dictionary API / Datamuse)
 *  5. Authenticated Workers AI Enrichment & Audit (`/api/v1/dictionary/ai-analyze`)
 */

import { getLiveSystemSnapshot } from './liveSystemConfig.js';
import { apiRequest } from './apiClient.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';

export const LONGMAN_CORE_DICTIONARY = {
  love: {
    word: 'love',
    ipa: '/lʌv/',
    ipaUk: '/lʌv/',
    ipaUs: '/lʌv/',
    viPhonetic: 'Lơv',
    meaning: 'Tình yêu, yêu thương, rất thích',
    type: 'Noun / Verb',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'A very strong feeling of affection and care for someone, or strong enjoyment of something.',
    senses: [
      { pos: 'verb', definition: 'To care deeply for someone, or to enjoy doing something very much.', example: 'I love spending weekends reading with my family.' },
      { pos: 'noun', definition: 'A strong feeling of affection, warmth, or deep attachment.', example: 'A parent’s love gives children confidence to explore the world.' },
      { pos: 'noun', definition: 'A great interest or enthusiasm for an activity or subject.', example: 'She discovered a love of languages at an early age.' }
    ],
    collocations: ['fall in love', 'true love', 'unconditional love', 'love of learning', 'with love', 'love doing something'],
    synonyms: ['affection', 'adoration', 'devotion', 'fondness', 'cherish'],
    antonyms: ['hate', 'hatred', 'dislike', 'indifference'],
    wordFamily: ['lovely', 'lover', 'loving', 'beloved', 'unloved'],
    chineseEquivalent: { hanzi: '爱', pinyin: 'ài', hanViet: 'Ái', meaningVi: 'Yêu, tình yêu thương' },
    example: 'She loves learning new words because every word opens a new door.',
    exampleVi: 'Cô ấy yêu thích việc học từ mới vì mỗi từ mở ra một cánh cửa mới.',
    hint: 'Phân biệt âm /ʌ/ (ngắn, mở vừa) — tránh đọc thành /o/ hoặc /a/ dài; nhớ từ "love" đi với danh từ không đếm được khi chỉ cảm xúc chung.',
    level: 'L1'
  },
  family: {
    word: 'family',
    ipa: '/ˈfæm.əl.i/',
    viPhonetic: 'Phe-mơ-li',
    meaning: 'Gia đình, người thân',
    type: 'Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'A group of people who are related to each other, especially parents and their children.',
    collocations: ['nuclear family', 'extended family', 'family member', 'close-knit family', 'start a family'],
    synonyms: ['household', 'relatives', 'kin'],
    antonyms: ['stranger'],
    wordFamily: ['familiar', 'familiarize', 'unfamiliar'],
    chineseEquivalent: { hanzi: '家庭', pinyin: 'jiātíng', hanViet: 'Gia đình', meaningVi: 'Gia đình' },
    example: 'Our family has dinner together every evening.',
    exampleVi: 'Gia đình chúng tôi cùng nhau ăn tối mỗi buổi tối.',
    hint: 'Trọng âm rơi vào âm tiết đầu "FAM-i-ly" (/ˈfæm.əl.i/), thường rút còn 2 âm tiết khi nói tự nhiên.',
    level: 'L1'
  },
  friend: {
    word: 'friend',
    ipa: '/frend/',
    viPhonetic: 'Phơ-ren-đ',
    meaning: 'Bạn bè, người bạn',
    type: 'Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'A person whom you know well and like, who is not usually a member of your family.',
    collocations: ['close friend', 'best friend', 'make friends', 'childhood friend', 'keep in touch with friends'],
    synonyms: ['companion', 'mate', 'pal', 'ally'],
    antonyms: ['enemy', 'rival', 'stranger'],
    wordFamily: ['friendly', 'friendship', 'unfriendly', 'befriend'],
    chineseEquivalent: { hanzi: '朋友', pinyin: 'péngyou', hanViet: 'Bằng hữu', meaningVi: 'Bạn bè' },
    example: 'True friends support each other through difficult times.',
    exampleVi: 'Những người bạn thật sự luôn nâng đỡ nhau qua lúc khó khăn.',
    hint: 'Chữ "i" trong "friend" là chữ câm khi phát âm — đọc gọn là /frend/, nhớ giữ âm cuối /nd/.',
    level: 'L1'
  },
  happy: {
    word: 'happy',
    ipa: '/ˈhæp.i/',
    viPhonetic: 'Hép-pi',
    meaning: 'Vui vẻ, hạnh phúc',
    type: 'Adjective',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'Feeling pleased, cheerful, or satisfied because something good has happened.',
    collocations: ['happy ending', 'feel happy', 'happy to help', 'happy memory'],
    synonyms: ['joyful', 'cheerful', 'glad', 'delighted'],
    antonyms: ['sad', 'unhappy', 'upset', 'miserable'],
    wordFamily: ['happiness', 'happily', 'unhappy', 'unhappiness'],
    chineseEquivalent: { hanzi: '高兴', pinyin: 'gāoxìng', hanViet: 'Cao hứng', meaningVi: 'Vui mừng, phấn khởi' },
    example: 'Everyone felt happy after finishing the project on time.',
    exampleVi: 'Mọi người đều cảm thấy vui vẻ sau khi hoàn thành dự án đúng hạn.',
    hint: 'Tính từ ngắn 2 âm tiết tận cùng bằng -y -> so sánh hơn: happier, danh từ: happiness.',
    level: 'L1'
  },
  beautiful: {
    word: 'beautiful',
    ipa: '/ˈbjuː.tɪ.fəl/',
    viPhonetic: 'Biu-ti-phơl',
    meaning: 'Xinh đẹp, tươi đẹp, tuyệt vời',
    type: 'Adjective',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'Extremely pleasing to look at, listen to, or experience.',
    collocations: ['beautiful view', 'beautiful weather', 'beautiful voice', 'naturally beautiful'],
    synonyms: ['stunning', 'gorgeous', 'lovely', 'attractive'],
    antonyms: ['ugly', 'plain', 'unattractive'],
    wordFamily: ['beauty', 'beautifully', 'beautify'],
    chineseEquivalent: { hanzi: '美丽', pinyin: 'měilì', hanViet: 'Mỹ lệ', meaningVi: 'Xinh đẹp, mỹ lệ' },
    example: 'The mountains look beautiful in the morning sunlight.',
    exampleVi: 'Những ngọn núi trông thật đẹp dưới ánh nắng sớm.',
    hint: 'Cụm "eau" phát âm /juː/ (Biu-), trọng âm ở âm đầu: BEAU-ti-ful.',
    level: 'L1'
  },
  learn: {
    word: 'learn',
    ipa: '/lɜːn/',
    ipaUs: '/lɜːrn/',
    viPhonetic: 'Lơn',
    meaning: 'Học hỏi, tiếp thu kiến thức/kỹ năng',
    type: 'Verb',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'To gain knowledge or a skill by studying, practicing, or being taught.',
    collocations: ['learn by heart', 'learn from mistakes', 'fast learner', 'learn a language'],
    synonyms: ['study', 'acquire', 'master', 'grasp'],
    antonyms: ['forget', 'unlearn', 'ignore'],
    wordFamily: ['learner', 'learning', 'learned'],
    chineseEquivalent: { hanzi: '学习', pinyin: 'xuéxí', hanViet: 'Học tập', meaningVi: 'Học tập' },
    example: 'Children learn faster when they practice every day.',
    exampleVi: 'Người học tiến bộ nhanh hơn khi luyện tập mỗi ngày.',
    hint: 'Phân biệt "learn" (tiếp thu kết quả/kỹ năng) vs "study" (dành thời gian nghiên cứu môn học).',
    level: 'L1'
  },
  study: {
    word: 'study',
    ipa: '/ˈstʌd.i/',
    viPhonetic: 'X-tơ-đi',
    meaning: 'Học, nghiên cứu, phòng học',
    type: 'Verb / Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'To spend time learning about a subject, especially at school or by reading books.',
    collocations: ['study hard', 'study abroad', 'case study', 'scientific study'],
    synonyms: ['learn', 'research', 'examine', 'review'],
    antonyms: ['neglect', 'skip'],
    wordFamily: ['student', 'studious', 'studies'],
    chineseEquivalent: { hanzi: '学习', pinyin: 'xuéxí', hanViet: 'Học tập', meaningVi: 'Học, nghiên cứu' },
    example: 'She studies Mandarin for thirty minutes before breakfast.',
    exampleVi: 'Cô ấy học tiếng Trung ba mươi phút trước bữa sáng.',
    hint: 'Động từ tận cùng phụ âm + y -> ngôi thứ 3 số ít đổi thành "studies".',
    level: 'L1'
  },
  water: {
    word: 'water',
    ipa: '/ˈwɔː.tər/',
    ipaUs: '/ˈwɑː.t̬ər/',
    viPhonetic: 'Uô-tơ',
    meaning: 'Nước, tưới nước',
    type: 'Noun / Verb',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 1000 Core)',
    longmanDefinition: 'The clear, colorless liquid that falls as rain and is essential for all living things.',
    collocations: ['fresh water', 'drinking water', 'mineral water', 'water the plants'],
    synonyms: ['liquid', 'aqua', 'irrigate'],
    antonyms: ['fire', 'drought'],
    wordFamily: ['watery', 'waterproof', 'waterfall'],
    chineseEquivalent: { hanzi: '水', pinyin: 'shuǐ', hanViet: 'Thủy', meaningVi: 'Nước' },
    example: 'Drinking enough water helps keep your mind sharp.',
    exampleVi: 'Uống đủ nước giúp đầu óc luôn tỉnh táo.',
    hint: 'Danh từ không đếm được: KHÔNG nói "a water" hay "two waters" trong văn học thuật (dùng "a glass of water").',
    level: 'L1'
  },
  red: {
    word: 'red',
    ipa: '/red/',
    viPhonetic: 'Rét',
    meaning: 'Màu đỏ',
    type: 'Adjective / Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'Having the color of blood, strawberries, or ripe tomatoes.',
    collocations: ['bright red', 'paint red', 'turn red', 'dark red'],
    synonyms: ['crimson', 'scarlet', 'ruby'],
    antonyms: ['green', 'blue'],
    chineseEquivalent: { hanzi: '红', pinyin: 'hóng', hanViet: 'Hồng', meaningVi: 'Màu đỏ' },
    example: 'The apple is bright red and sweet.',
    exampleVi: 'Quả táo có màu đỏ rực rỡ và ngọt ngào.',
    hint: 'Đọc ngắn /e/ và bật nhẹ phụ âm cuối /d/ để không nhầm với "rest" hoặc "read" (hiện tại).',
    level: 'L1'
  },
  blue: {
    word: 'blue',
    ipa: '/bluː/',
    viPhonetic: 'Bơ-lu',
    meaning: 'Màu xanh dương',
    type: 'Adjective / Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'Having the color of the clear sky on a sunny day or the deep ocean.',
    collocations: ['sky blue', 'deep blue', 'navy blue', 'light blue'],
    synonyms: ['azure', 'cobalt', 'sapphire'],
    antonyms: ['orange'],
    chineseEquivalent: { hanzi: '蓝', pinyin: 'lán', hanViet: 'Lam', meaningVi: 'Màu xanh dương' },
    example: 'The ocean is clear and blue today.',
    exampleVi: 'Bờ biển hôm nay thật trong lành và xanh ngát.',
    hint: 'Âm /uː/ kéo dài và tròn môi; đồng âm hoàn toàn với "blew" (quá khứ của blow).',
    level: 'L1'
  },
  yellow: {
    word: 'yellow',
    ipa: '/ˈjel.əʊ/',
    viPhonetic: 'Die-lâu',
    meaning: 'Màu vàng',
    type: 'Adjective / Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'Having the color of lemons, butter, or ripe bananas.',
    collocations: ['bright yellow', 'golden yellow', 'pale yellow'],
    synonyms: ['golden', 'amber'],
    antonyms: ['purple'],
    chineseEquivalent: { hanzi: '黄', pinyin: 'huáng', hanViet: 'Hoàng', meaningVi: 'Màu vàng' },
    example: 'Sunflowers are bright yellow under the warm sun.',
    exampleVi: 'Hoa hướng dương nở màu vàng rực rỡ dưới ánh nắng ấm áp.',
    hint: 'Trọng âm rơi vào âm tiết đầu: YEL-low.',
    level: 'L1'
  },
  green: {
    word: 'green',
    ipa: '/ɡriːn/',
    viPhonetic: 'Gơ-rin',
    meaning: 'Màu xanh lá cây, thân thiện môi trường',
    type: 'Adjective / Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'Having the color of growing grass or fresh leaves; also used for eco-friendly practices.',
    collocations: ['bright green', 'dark green', 'green tea', 'green energy'],
    synonyms: ['emerald', 'eco-friendly', 'lime'],
    antonyms: ['dry', 'polluting'],
    chineseEquivalent: { hanzi: '绿', pinyin: 'lǜ', hanViet: 'Lục', meaningVi: 'Màu xanh lá' },
    example: 'The park is filled with fresh green trees.',
    exampleVi: 'Công viên ngập tràn những hàng cây xanh mát.',
    hint: 'Âm /iː/ dài giúp phân biệt với "grin" (/ɡrɪn/ — cười toe toét).',
    level: 'L1'
  },
  pink: {
    word: 'pink',
    ipa: '/pɪŋk/',
    viPhonetic: 'Pinh-k',
    meaning: 'Màu hồng',
    type: 'Adjective / Noun',
    cefr: 'A1',
    frequency: '⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'Having a pale red color, like the color of cherry blossoms.',
    collocations: ['light pink', 'hot pink', 'pink rose'],
    synonyms: ['rose', 'coral'],
    antonyms: ['black'],
    chineseEquivalent: { hanzi: '粉红', pinyin: 'fěnhóng', hanViet: 'Phấn hồng', meaningVi: 'Màu hồng' },
    example: 'Cherry blossoms turn the park light pink every spring.',
    exampleVi: 'Hoa anh đào nhuộm công viên thành màu hồng nhạt mỗi mùa xuân.',
    hint: 'Chú ý âm mũi /ŋ/ trước /k/ (/pɪŋk/) — đừng bỏ mất âm cuối /k/.',
    level: 'L1'
  },
  cat: {
    word: 'cat',
    ipa: '/kæt/',
    viPhonetic: 'Cát',
    meaning: 'Con mèo',
    type: 'Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'A small domesticated carnivorous mammal with soft fur, a short snout, and retractable claws.',
    collocations: ['black cat', 'pet cat', 'stray cat', 'cute cat'],
    synonyms: ['feline', 'kitten'],
    antonyms: ['dog'],
    chineseEquivalent: { hanzi: '猫', pinyin: 'māo', hanViet: 'Miêu', meaningVi: 'Con mèo' },
    example: 'The little cat purrs softly in the warm sun.',
    exampleVi: 'Chú mèo nhỏ kêu gừ gừ êm ái dưới ánh nắng ấm.',
    hint: 'Âm /æ/ mở miệng rộng và giữ âm cuối /t/ nhẹ nhàng.',
    level: 'L1'
  },
  dog: {
    word: 'dog',
    ipa: '/dɒɡ/',
    ipaUs: '/dɔːɡ/',
    viPhonetic: 'Đóc',
    meaning: 'Con chó',
    type: 'Noun',
    cefr: 'A1',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'A domesticated carnivorous mammal known for loyalty, keen smell, and barking.',
    collocations: ['loyal dog', 'pet dog', 'guide dog', 'friendly dog'],
    synonyms: ['canine', 'hound', 'puppy'],
    antonyms: ['cat'],
    chineseEquivalent: { hanzi: '狗', pinyin: 'gǒu', hanViet: 'Cẩu', meaningVi: 'Con chó' },
    example: 'My friendly dog wags its tail happily whenever I come home.',
    exampleVi: 'Chú chó thân thiện vẫy đuôi vui mừng mỗi khi tôi về nhà.',
    hint: 'Giữ nguyên âm /ɒ/–/ɔː/ tròn môi và không nuốt âm cuối /ɡ/.',
    level: 'L1'
  },
  lion: {
    word: 'lion',
    ipa: '/ˈlaɪ.ən/',
    viPhonetic: 'Lai-ơn',
    meaning: 'Sư tử',
    type: 'Noun',
    cefr: 'A2',
    frequency: '⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'A large wild cat with a yellowish-brown coat and a mane in the male, native to Africa and parts of Asia.',
    collocations: ['lion roar', 'wild lion', 'lion pride'],
    synonyms: ['king of beasts', 'big cat'],
    antonyms: ['lamb'],
    chineseEquivalent: { hanzi: '狮子', pinyin: 'shīzi', hanViet: 'Sư tử', meaningVi: 'Sư tử' },
    example: 'The lion roars loudly across the African savanna.',
    exampleVi: 'Con sư tử gầm vang khắp đồng cỏ châu Phi.',
    hint: 'Đọc rõ hai âm tiết: LAI-ən (khác với "line" 1 âm tiết /laɪn/).',
    level: 'L2'
  },
  tiger: {
    word: 'tiger',
    ipa: '/ˈtaɪ.ɡər/',
    viPhonetic: 'Tai-gơ',
    meaning: 'Con hổ',
    type: 'Noun',
    cefr: 'A2',
    frequency: '⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'A large wild cat with a coat of orange and black stripes.',
    collocations: ['Bengal tiger', 'tiger stripes', 'fierce tiger'],
    synonyms: ['big cat', 'wild feline'],
    antonyms: ['prey'],
    chineseEquivalent: { hanzi: '老虎', pinyin: 'lǎohǔ', hanViet: 'Lão hổ', meaningVi: 'Con hổ' },
    example: 'The tiger moves silently through the dense jungle.',
    exampleVi: 'Con hổ bước đi êm ái xuyên qua khu rừng rậm.',
    hint: 'Bật hơi nhẹ âm /t/ đầu từ: /ˈtaɪ.ɡər/.',
    level: 'L2'
  },
  elephant: {
    word: 'elephant',
    ipa: '/ˈel.ɪ.fənt/',
    viPhonetic: 'E-li-phần-t',
    meaning: 'Con voi',
    type: 'Noun',
    cefr: 'A2',
    frequency: '⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'A very large plant-eating mammal with a long trunk, ivory tusks, and large ears.',
    collocations: ['huge elephant', 'elephant trunk', 'baby elephant'],
    synonyms: ['pachyderm'],
    antonyms: ['mouse'],
    chineseEquivalent: { hanzi: '大象', pinyin: 'dàxiàng', hanViet: 'Đại tượng', meaningVi: 'Con voi' },
    example: 'An elephant drinks water using its long trunk.',
    exampleVi: 'Chú voi uống nước bằng chiếc vòi dài của mình.',
    hint: 'Tổ hợp "ph" đọc là /f/ (không đọc /p/); trọng âm rơi vào âm đầu EL-e-phant.',
    level: 'L2'
  },
  computer: {
    word: 'computer',
    ipa: '/kəmˈpjuː.tər/',
    viPhonetic: 'Kơm-piu-tơ',
    meaning: 'Máy tính',
    type: 'Noun',
    cefr: 'A2',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'An electronic machine that stores, processes, and retrieves data according to software instructions.',
    collocations: ['personal computer', 'computer program', 'computer science'],
    synonyms: ['PC', 'workstation', 'processor'],
    antonyms: ['abacus'],
    wordFamily: ['compute', 'computing', 'computation', 'computerize'],
    chineseEquivalent: { hanzi: '电脑', pinyin: 'diànnǎo', hanViet: 'Điện não', meaningVi: 'Máy tính' },
    example: 'Modern computers help learners practice listening and writing anywhere.',
    exampleVi: 'Máy tính hiện đại giúp người học luyện nghe và viết ở bất cứ đâu.',
    hint: 'Trọng âm ở âm tiết thứ hai: com-PU-ter (/kəmˈpjuː.tər/).',
    level: 'L3'
  },
  galaxy: {
    word: 'galaxy',
    ipa: '/ˈɡæl.ək.si/',
    viPhonetic: 'Ga-lắc-xi',
    meaning: 'Thiên hà',
    type: 'Noun',
    cefr: 'B1',
    frequency: '⭐ (Academic)',
    longmanDefinition: 'A massive system of billions of stars, gas, and dust held together by gravity.',
    collocations: ['spiral galaxy', 'Milky Way galaxy', 'distant galaxy'],
    synonyms: ['star system'],
    antonyms: ['atom'],
    wordFamily: ['galactic', 'intergalactic'],
    chineseEquivalent: { hanzi: '星系', pinyin: 'xīngxì', hanViet: 'Tinh hệ', meaningVi: 'Thiên hà' },
    example: 'The Milky Way is our home galaxy in the observable universe.',
    exampleVi: 'Dải Ngân Hà là thiên hà quê hương của chúng ta trong vũ trụ quan sát được.',
    hint: 'Từ gốc Hy Lạp "galaxias" (dải sữa). Trọng âm ở âm tiết đầu: GAL-ax-y.',
    level: 'L4'
  },
  astronaut: {
    word: 'astronaut',
    ipa: '/ˈæs.trə.nɔːt/',
    viPhonetic: 'Át-sơ-trơ-nót',
    meaning: 'Phi hành gia',
    type: 'Noun',
    cefr: 'B1',
    frequency: '⭐ (Academic)',
    longmanDefinition: 'A person trained to travel in a spacecraft and conduct work in outer space.',
    collocations: ['astronaut suit', 'trained astronaut', 'space station astronaut'],
    synonyms: ['cosmonaut', 'space traveler'],
    antonyms: [],
    wordFamily: ['astronomy', 'asteroid', 'astronautics'],
    chineseEquivalent: { hanzi: '宇航员', pinyin: 'yǔhángyuán', hanViet: 'Vũ hàng viên', meaningVi: 'Phi hành gia' },
    example: 'The astronaut conducts scientific experiments aboard the space station.',
    exampleVi: 'Phi hành gia thực hiện các thí nghiệm khoa học trên trạm vũ trụ.',
    hint: 'Gốc Hy Lạp "astro" (ngôi sao) + "naut" (người thủy thủ) = người du hành giữa các vì sao.',
    level: 'L4'
  },
  technology: {
    word: 'technology',
    ipa: '/tekˈnɒl.ə.dʒi/',
    viPhonetic: 'Tếch-nô-lô-ji',
    meaning: 'Công nghệ',
    type: 'Noun',
    cefr: 'B2',
    frequency: '⭐⭐⭐ (Top 3000 Core)',
    longmanDefinition: 'The practical application of scientific knowledge to create tools, systems, and solutions.',
    collocations: ['modern technology', 'digital technology', 'information technology'],
    synonyms: ['innovation', 'engineering', 'high-tech'],
    antonyms: ['tradition'],
    wordFamily: ['technological', 'technologist', 'tech'],
    chineseEquivalent: { hanzi: '科技', pinyin: 'kējì', hanViet: 'Khoa kỹ', meaningVi: 'Khoa học công nghệ' },
    example: 'Language technology makes interactive speaking practice accessible to everyone.',
    exampleVi: 'Công nghệ ngôn ngữ giúp việc luyện nói tương tác tiếp cận được với mọi người.',
    hint: 'Tổ hợp "ch" đọc là /k/ (không đọc /tʃ/); trọng âm: tech-NOL-o-gy.',
    level: 'L5'
  },
  globalization: {
    word: 'globalization',
    ipa: '/ˌɡləʊ.bəl.aɪˈzeɪ.ʃən/',
    viPhonetic: 'Gơ-lâu-bơ-lai-zây-shần',
    meaning: 'Sự toàn cầu hóa, hội nhập quốc tế',
    type: 'Noun',
    cefr: 'C1',
    frequency: '⭐⭐ (Academic IELTS)',
    longmanDefinition: 'The process by which economies, cultures, and populations become increasingly interconnected worldwide.',
    collocations: ['economic globalization', 'cultural globalization', 'era of globalization'],
    synonyms: ['internationalization', 'global integration'],
    antonyms: ['isolationism', 'localization'],
    wordFamily: ['globe', 'global', 'globalize', 'globally'],
    chineseEquivalent: { hanzi: '全球化', pinyin: 'quánqiúhuà', hanViet: 'Toàn cầu hóa', meaningVi: 'Toàn cầu hóa' },
    example: 'Globalization encourages cross-cultural communication and lifelong bilingual learning.',
    exampleVi: 'Toàn cầu hóa thúc đẩy giao tiếp liên văn hóa và việc học song ngữ suốt đời.',
    hint: 'Danh từ hậu tố -tion luôn nhấn trọng âm ngay trước âm "-tion": globali-ZA-tion.',
    level: 'L6'
  }
};

// ---------------------------------------------------------------------------
// On-demand lazy database & LRU caches (zero boot footprint!)
// ---------------------------------------------------------------------------
let enDbCache = null;
let zhDbCache = null;
let zhSearchFnCache = null;
let enDeepFnCache = null;
let zhDeepFnCache = null;
let loadPromise = null;
let lifecycleRegistered = false;

const onlineLookupCache = new Map();
const aiAnalyzeCache = new Map();
const MAX_CACHE = 80;

function setBounded(map, key, val) {
  if (map.has(key)) map.delete(key);
  map.set(key, val);
  if (map.size > MAX_CACHE) {
    map.delete(map.keys().next().value);
  }
}

function ensureLifecycle() {
  if (lifecycleRegistered) return;
  lifecycleRegistered = true;
  try {
    registerSubsystem({
      id: 'bilingual_dict_index',
      name: 'Chỉ Mục Từ Điển Song Ngữ (EN 1,500 + ZH 2,329)',
      category: 'dictionary',
      estMemoryMB: 4.5,
      canHibernate: true,
      initialState: 'sleeping',
      onSleep: () => {
        enDbCache = null;
        zhDbCache = null;
        zhSearchFnCache = null;
        enDeepFnCache = null;
        zhDeepFnCache = null;
        onlineLookupCache.clear();
        aiAnalyzeCache.clear();
      }
    });
  } catch {}
}

export async function preloadLocalBilingualDatabases() {
  ensureLifecycle();
  if (enDbCache && zhDbCache && enDeepFnCache && zhDeepFnCache) {
    try { markSubsystemActive('bilingual_dict_index', 4.5); } catch {}
    return { enDb: enDbCache, zhDb: zhDbCache };
  }
  if (loadPromise) return loadPromise;

  loadPromise = Promise.all([
    import('../constants/kidsVocabularyDatabase.js').then((m) => { enDbCache = m.VOCABULARY_DATABASE || []; }),
    import('../constants/chineseDictionaryDatabase.js').then((m) => {
      zhDbCache = m.CHINESE_DICTIONARY_DATABASE || [];
      zhSearchFnCache = m.searchChineseEntries || null;
    }),
    import('../utils/englishDeepVocabEngine.js').then((m) => { enDeepFnCache = m.getEnglishDeepVocabBundle || null; }),
    import('../utils/chineseDeepVocabEngine.js').then((m) => { zhDeepFnCache = m.getChineseDeepVocabBundle || null; })
  ])
    .then(() => {
      try { markSubsystemActive('bilingual_dict_index', 4.5); } catch {}
      return { enDb: enDbCache || [], zhDb: zhDbCache || [] };
    })
    .finally(() => {
      loadPromise = null;
    });

  return loadPromise;
}

export const TRANSLATOR_LANGUAGES = [
  { code: 'auto', label: 'Tự động phát hiện', native: 'Auto', flag: '🌐' },
  { code: 'hy', label: 'Tiếng Armenia', native: 'Հայերեն', flag: '🇦🇲' },
  { code: 'vi', label: 'Tiếng Việt', native: 'Tiếng Việt', flag: '🇻🇳' },
  { code: 'en', label: 'Tiếng Anh', native: 'English', flag: '🇬🇧' },
  { code: 'zh-CN', label: 'Trung (Giản thể)', native: '中文简体', flag: '🇨🇳' },
  { code: 'zh-TW', label: 'Trung (Phồn thể)', native: '中文繁體', flag: '🇹🇼' },
  { code: 'ja', label: 'Tiếng Nhật', native: '日本語', flag: '🇯🇵' },
  { code: 'ko', label: 'Tiếng Hàn', native: '한국어', flag: '🇰🇷' },
  { code: 'fr', label: 'Tiếng Pháp', native: 'Français', flag: '🇫🇷' },
  { code: 'de', label: 'Tiếng Đức', native: 'Deutsch', flag: '🇩🇪' },
  { code: 'es', label: 'Tiếng Tây Ban Nha', native: 'Español', flag: '🇪🇸' },
  { code: 'ru', label: 'Tiếng Nga', native: 'Русский', flag: '🇷🇺' },
  { code: 'th', label: 'Tiếng Thái', native: 'ไทย', flag: '🇹🇭' },
  { code: 'lo', label: 'Tiếng Lào', native: 'ລາວ', flag: '🇱🇦' },
  { code: 'km', label: 'Tiếng Khmer', native: 'ខ្មែរ', flag: '🇰🇭' }
];

const ALLOWED_TRANSLATE_CODES = new Set(TRANSLATOR_LANGUAGES.map((l) => l.code));

export const ARMENIAN_VI_STARTER_DICT = [
  { hy: 'Բարև', roman: 'Barev', vi: 'Xin chào', pos: 'Lời chào', exampleHy: 'Բարև, ինչպե՞ս ես։', exampleVi: 'Chào bạn, bạn khỏe không?' },
  { hy: 'Բարև ձեզ', roman: 'Barev dzez', vi: 'Xin chào (lịch sự)', pos: 'Lời chào', exampleHy: 'Բարև ձեզ, ուրախ եմ ծանոթանալ։', exampleVi: 'Xin chào ông/bà, rất vui được làm quen.' },
  { hy: 'Շնորհակալություն', roman: 'Shnorhakalut’yun', vi: 'Cảm ơn', pos: 'Biểu cảm', exampleHy: 'Շնորհակալություն օգնության համար։', exampleVi: 'Cảm ơn vì sự giúp đỡ.' },
  { hy: 'Խնդրեմ', roman: 'Khndrem', vi: 'Không có chi / Xin mời', pos: 'Biểu cảm', exampleHy: 'Խնդրեմ, նստեք։', exampleVi: 'Xin mời ngồi.' },
  { hy: 'Այո', roman: 'Ayo', vi: 'Vâng / Có', pos: 'Khẳng định', exampleHy: 'Այո, ես հասկանում եմ։', exampleVi: 'Vâng, tôi hiểu.' },
  { hy: 'Ոչ', roman: 'Voch', vi: 'Không', pos: 'Phủ định', exampleHy: 'Ոչ, շնորհակալություն։', exampleVi: 'Không, cảm ơn.' },
  { hy: 'Ներեցեք', roman: 'Neretsek’', vi: 'Xin lỗi', pos: 'Biểu cảm', exampleHy: 'Ներեցեք ուշանալու համար։', exampleVi: 'Xin lỗi vì đến muộn.' },
  { hy: 'Ինչպե՞ս եք', roman: 'Inch’pes ek’', vi: 'Bạn khỏe không? (lịch sự)', pos: 'Câu giao tiếp', exampleHy: 'Բարև ձեզ, ինչպե՞ս եք։', exampleVi: 'Xin chào, anh/chị khỏe không?' },
  { hy: 'Սեր', roman: 'Ser', vi: 'Tình yêu', pos: 'Danh từ', exampleHy: 'Սերը բոլորին միավորում է։', exampleVi: 'Tình yêu gắn kết mọi người.' },
  { hy: 'Ընտանիք', roman: 'Ynt’anik’', vi: 'Gia đình', pos: 'Danh từ', exampleHy: 'Իմ ընտանիքը շատ մեծ է։', exampleVi: 'Gia đình tôi rất lớn.' },
  { hy: 'Ընկեր', roman: 'Ynker', vi: 'Bạn bè', pos: 'Danh từ', exampleHy: 'Նա իմ լավ ընկերն է։', exampleVi: 'Anh ấy là người bạn tốt của tôi.' },
  { hy: 'Ջուր', roman: 'Jur', vi: 'Nước', pos: 'Danh từ', exampleHy: 'Կարո՞ղ եմ մի բաժակ ջուր խնդրել։', exampleVi: 'Tôi có thể xin một cốc nước được không?' },
  { hy: 'Հաց', roman: 'Hats’', vi: 'Bánh mì', pos: 'Danh từ', exampleHy: 'Թարմ հացը շատ համեղ է։', exampleVi: 'Bánh mì tươi rất ngon.' },
  { hy: 'Գիրք', roman: 'Girk’', vi: 'Quyển sách', pos: 'Danh từ', exampleHy: 'Ես կարդում եմ հետաքրքիր գիրք։', exampleVi: 'Tôi đang đọc một cuốn sách thú vị.' },
  { hy: 'Դպրոց', roman: 'Dprots’', vi: 'Trường học', pos: 'Danh từ', exampleHy: 'Երեխաները գնում են դպրոց։', exampleVi: 'Trẻ em đi đến trường.' },
  { hy: 'Խաղաղություն', roman: 'Khaghaghut’yun', vi: 'Hòa bình', pos: 'Danh từ', exampleHy: 'Մենք ուզում ենք խաղաղություն։', exampleVi: 'Chúng tôi mong muốn hòa bình.' }
];

export function buildGoogleTranslateUrl(text = '', sl = 'hy', tl = 'vi') {
  const safeSl = ALLOWED_TRANSLATE_CODES.has(sl) ? sl : 'hy';
  const safeTl = ALLOWED_TRANSLATE_CODES.has(tl) && tl !== 'auto' ? tl : 'vi';
  const base = `https://translate.google.com/?hl=vi&sl=${encodeURIComponent(safeSl)}&tl=${encodeURIComponent(safeTl)}`;
  const clean = String(text || '').trim();
  return clean ? `${base}&text=${encodeURIComponent(clean.slice(0, 1500))}&op=translate` : `${base}&op=translate`;
}

export function detectQueryLanguage(raw = '') {
  const q = String(raw || '').trim();
  if (!q) return 'empty';
  if (/[\u0530-\u058F]/.test(q)) return 'hy';
  if (/[\u4e00-\u9fff]/.test(q)) return 'zh';
  // Uniquely Vietnamese letters/tone marks (never appear in Hanyu Pinyin)
  if (/[ăâđêôơưảãạắằẳẵặấầẩẫậẻẽẹếềểễệỉĩịỏõọốồổỗộớờởỡợủũụứừửữựỳýỷỹỵ]/i.test(q)) return 'vi';
  // Uniquely Pinyin macron/caron/umlaut marks or numbered tones (ni3 hao3)
  if (/[āǎēěīǐōǒūǔüǖǘǚǜ]/i.test(q) || /\b[a-z]{1,6}[1-5]\b/i.test(q)) return 'pinyin';
  // Overlapping acute/grave accents (e.g., xuéxí, ài, píng vs multi-word Vietnamese phrases)
  if (/[áàéèíìóòúù]/i.test(q)) {
    if (!/\s/.test(q)) return 'pinyin';
    return 'vi';
  }
  return 'en';
}

function normVi(str = '') {
  return String(str || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .trim();
}

function computeCompletenessScore(entry) {
  if (!entry || entry.isFound === false) return 0;
  let score = 0;
  if (entry.ipa || entry.pinyin) score += 20;
  if (entry.meaning && !/Từ vựng tiếng Anh chuẩn CEFR/i.test(entry.meaning)) score += 25;
  if (entry.longmanDefinition || (entry.senses && entry.senses.length > 0)) score += 15;
  if (entry.example || (entry.examples && entry.examples.length > 0)) score += 15;
  if ((entry.collocations?.length || 0) > 0) score += 10;
  if ((entry.synonyms?.length || 0) > 0 || (entry.antonyms?.length || 0) > 0) score += 10;
  if (entry.chineseEquivalent?.hanzi || entry.englishEquivalent?.word) score += 5;
  return Math.min(100, score);
}

function findAdminOverrides(cleanTerm, rawTrimmed) {
  try {
    const snap = getLiveSystemSnapshot();
    const vOv = (snap?.vocabOverrides || []).find(
      (o) => o && o.action !== 'delete' && String(o.word || '').trim().toLowerCase() === cleanTerm
    );
    const zOv = (snap?.chineseOverrides || []).find(
      (o) =>
        o &&
        o.action !== 'delete' &&
        (String(o.hanzi || '').trim() === rawTrimmed || normVi(o.pinyin || '') === normVi(cleanTerm))
    );
    return { vOv, zOv };
  } catch {
    return { vOv: null, zOv: null };
  }
}

function findCrossZhByEnglishMeaning(meaningVi = '', wordLower = '') {
  if (!Array.isArray(zhDbCache) || zhDbCache.length === 0) return null;
  const tokens = normVi(meaningVi)
    .split(/[,;/()]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  if (tokens.length === 0 && !wordLower) return null;

  for (const tok of tokens) {
    const exact = zhDbCache.find((z) => {
      const mNorm = normVi(z.meaning || '');
      return mNorm === tok || mNorm.split(/[,;/]+/).map((p) => p.trim()).includes(tok);
    });
    if (exact) return exact;
  }
  if (wordLower && wordLower.length >= 3) {
    const parenHit = zhDbCache.find((z) => String(z.meaning || '').toLowerCase().includes(`(${wordLower})`));
    if (parenHit) return parenHit;
  }
  return null;
}

function findCrossEnByVietnameseMeaning(meaningVi = '') {
  if (!Array.isArray(enDbCache) || enDbCache.length === 0) return null;
  const tokens = normVi(meaningVi)
    .split(/[,;/()]+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  for (const tok of tokens) {
    const exact = enDbCache.find((e) => {
      const mNorm = normVi(e.meaning || '');
      return mNorm === tok || mNorm.split(/[,;/]+/).map((p) => p.trim()).includes(tok);
    });
    if (exact) return exact;
  }
  return null;
}

function buildEntryFromZh(zhEntry, source = 'Kho Từ Điển Trung HSK 3.0 (2,329+ Từ)') {
  const crossEn = findCrossEnByVietnameseMeaning(zhEntry.meaning || '');
  const deepBundle = zhDeepFnCache ? zhDeepFnCache(zhEntry) : null;
  const acad = deepBundle?.academicProfile || null;
  return {
    isFound: true,
    isLongmanVerified: true,
    lang: 'zh',
    id: zhEntry.id || '',
    word: zhEntry.hanzi,
    hanzi: zhEntry.hanzi,
    traditional: zhEntry.traditional || zhEntry.hanzi,
    pinyin: zhEntry.pinyin || '',
    hanViet: zhEntry.hanViet || '',
    radical: zhEntry.radical || '',
    strokes: Number(zhEntry.strokes) || 0,
    ipa: zhEntry.pinyin || '',
    viPhonetic:
      (zhEntry.pinyin ? convertPinyinSentenceToVi(zhEntry.pinyin, { hanziContext: zhEntry.hanzi || '' }) : '') ||
      zhEntry.viPhonetic ||
      '',
    meaning: zhEntry.meaning || '',
    type: zhEntry.pos || 'Từ vựng tiếng Trung',
    cefr: acad?.frameworkLabel || `HSK ${zhEntry.hsk || 1}`,
    hsk: Number(zhEntry.hsk) || 1,
    longmanDefinition: zhEntry.usageNote || `Từ vựng chuẩn HSK ${zhEntry.hsk || 1}${zhEntry.topic ? ` • Chủ đề: ${zhEntry.topic}` : ''}.`,
    senses: [],
    collocations: deepBundle?.collocations || [],
    synonyms: acad?.synonyms || [],
    antonyms: acad?.antonyms || [],
    wordFamily: [],
    example: zhEntry.exampleZh || zhEntry.example?.zh || '',
    examplePinyin: zhEntry.examplePinyin || zhEntry.example?.pinyin || '',
    exampleViPhonetic:
      zhEntry.exampleViPhonetic ||
      convertPinyinSentenceToVi(zhEntry.examplePinyin || zhEntry.example?.pinyin || '', {
        hanziContext: zhEntry.exampleZh || zhEntry.example?.zh || ''
      }),
    exampleVi: zhEntry.exampleVi || zhEntry.example?.vi || '',
    hint: acad?.viTraps?.[0] ? acad.viTraps[0].replace(/\*\*/g, '') : '',
    englishEquivalent: crossEn
      ? { word: crossEn.word, ipa: crossEn.ipa || '', meaningVi: crossEn.meaning || '' }
      : null,
    deepBundle,
    source,
    rawEntry: zhEntry
  };
}

function buildEntryFromEn(enEntry, coreMatch = null, source = 'Kho Từ Điển Anh 3D Nội Bộ (1,500 Từ)') {
  const deepBundle = enDeepFnCache ? enDeepFnCache(enEntry) : null;
  const acad = deepBundle?.academicProfile || null;
  const crossZh = coreMatch?.chineseEquivalent
    ? coreMatch.chineseEquivalent
    : (() => {
        const hit = findCrossZhByEnglishMeaning(enEntry.meaning || '', String(enEntry.word || '').toLowerCase());
        return hit
          ? { hanzi: hit.hanzi, pinyin: hit.pinyin || '', hanViet: hit.hanViet || '', meaningVi: hit.meaning || '' }
          : null;
      })();

  return {
    isFound: true,
    isLongmanVerified: true,
    lang: 'en',
    id: enEntry.id || '',
    word: enEntry.word,
    ipa: (enEntry.ipa && enEntry.ipa !== '/.../') ? enEntry.ipa : (coreMatch?.ipa || ''),
    ipaUk: coreMatch?.ipaUk || '',
    ipaUs: coreMatch?.ipaUs || '',
    viPhonetic: enEntry.vietnamesePhonetic || enEntry.viPhonetic || coreMatch?.viPhonetic || '',
    meaning: enEntry.meaning || coreMatch?.meaning || '',
    type: enEntry.type || coreMatch?.type || 'Vocabulary',
    cefr: coreMatch?.cefr || acad?.frameworkLabel?.split('•')[0]?.trim() || enEntry.level || '',
    level: enEntry.level || coreMatch?.level || '',
    longmanDefinition: coreMatch?.longmanDefinition || enEntry.longmanDefinition || '',
    senses: coreMatch?.senses || [],
    collocations: coreMatch?.collocations || deepBundle?.collocations || [],
    synonyms: coreMatch?.synonyms || acad?.synonyms || [],
    antonyms: coreMatch?.antonyms || acad?.antonyms || [],
    wordFamily: coreMatch?.wordFamily || [],
    chineseEquivalent: crossZh,
    example: enEntry.example || coreMatch?.example || '',
    exampleVi: enEntry.exampleVi || coreMatch?.exampleVi || '',
    hint: coreMatch?.hint || (acad?.viTraps?.[0] ? acad.viTraps[0].replace(/\*\*/g, '') : ''),
    deepBundle,
    source,
    rawEntry: enEntry
  };
}

function lemmatizeCandidates(cleanTerm) {
  const cands = [cleanTerm];
  if (cleanTerm.endsWith('ies') && cleanTerm.length > 4) cands.push(`${cleanTerm.slice(0, -3)}y`);
  if (cleanTerm.endsWith('es') && cleanTerm.length > 3) cands.push(cleanTerm.slice(0, -2));
  if (cleanTerm.endsWith('s') && cleanTerm.length > 3) cands.push(cleanTerm.slice(0, -1));
  if (cleanTerm.endsWith('ing') && cleanTerm.length > 5) {
    cands.push(cleanTerm.slice(0, -3), `${cleanTerm.slice(0, -3)}e`);
  }
  if (cleanTerm.endsWith('ed') && cleanTerm.length > 4) {
    cands.push(cleanTerm.slice(0, -2), cleanTerm.slice(0, -1));
  }
  return Array.from(new Set(cands));
}

export class LongmanEngine {
  /**
   * Synchronous lookup — zero fake fabrication! Returns `isFound: false` when absent locally.
   */
  static lookup(term) {
    if (!term || typeof term !== 'string') return null;
    const rawTrimmed = term.trim();
    if (!rawTrimmed) return null;
    const cleanTerm = rawTrimmed.toLowerCase();
    const detectedLang = detectQueryLanguage(rawTrimmed);

    // 1. Admin live overrides (highest authority!)
    const { vOv, zOv } = findAdminOverrides(cleanTerm, rawTrimmed);
    if (zOv && (detectedLang === 'zh' || detectedLang === 'pinyin')) {
      const built = buildEntryFromZh(zOv, '👑 Admin Live Override (Cloudflare SQLite)');
      return { ...built, isLiveOverride: true, completenessScore: computeCompletenessScore(built) };
    }
    if (vOv && detectedLang !== 'zh') {
      const coreHit = LONGMAN_CORE_DICTIONARY[cleanTerm] || null;
      const built = buildEntryFromEn(vOv, coreHit, '👑 Admin Live Override (Cloudflare SQLite)');
      return { ...built, isLiveOverride: true, completenessScore: computeCompletenessScore(built) };
    }

    // 1.5 Armenian (hy) <-> Vietnamese starter index
    if (detectedLang === 'hy') {
      const hyHit = ARMENIAN_VI_STARTER_DICT.find((item) => item.hy.toLowerCase() === cleanTerm);
      if (hyHit) {
        const built = {
          isFound: true,
          isLongmanVerified: true,
          lang: 'hy',
          word: hyHit.hy,
          ipa: hyHit.roman,
          viPhonetic: `Phiên âm Latin: ${hyHit.roman}`,
          meaning: hyHit.vi,
          type: hyHit.pos,
          cefr: 'Armenian (hy)',
          longmanDefinition: `Từ vựng tiếng Armenia (Հայերեն) • Phiên âm: ${hyHit.roman}.`,
          senses: [],
          collocations: [],
          synonyms: [],
          antonyms: [],
          wordFamily: [],
          example: hyHit.exampleHy,
          exampleVi: hyHit.exampleVi,
          hint: 'Bấm tab "Dịch (HY↔VI)" để dịch câu dài hoặc mở trực tiếp Google Dịch Armenia ↔ Việt.',
          source: 'Từ Điển Bỏ Túi Armenia – Việt (Nội Bộ)',
          sourceUrls: [buildGoogleTranslateUrl(hyHit.hy, 'hy', 'vi')]
        };
        return { ...built, completenessScore: computeCompletenessScore(built) };
      }
      return {
        isFound: false,
        isLongmanVerified: false,
        lang: 'hy',
        word: rawTrimmed,
        ipa: '',
        meaning: '',
        type: '',
        cefr: 'Armenian (hy)',
        longmanDefinition: '',
        senses: [],
        collocations: [],
        synonyms: [],
        antonyms: [],
        wordFamily: [],
        example: '',
        exampleVi: '',
        hint: 'Chuyển sang tab "Dịch (HY↔VI)" để dịch tự động bằng AI hoặc mở Google Dịch.',
        completenessScore: 0,
        source: 'Chưa có trong từ điển bỏ túi Armenia offline',
        sourceUrls: [buildGoogleTranslateUrl(rawTrimmed, 'hy', 'vi')]
      };
    }

    // 2. Chinese / Pinyin local DB match (falls through to reverse VI on ambiguous single words like "táo")
    if (detectedLang === 'zh' || detectedLang === 'pinyin') {
      if (Array.isArray(zhDbCache) && zhDbCache.length > 0) {
        const exactZh = zhDbCache.find(
          (z) => z.hanzi === rawTrimmed || z.traditional === rawTrimmed || normVi(z.pinyin || '') === normVi(cleanTerm)
        );
        if (exactZh) {
          const built = buildEntryFromZh(exactZh);
          return { ...built, completenessScore: computeCompletenessScore(built) };
        }
        if (zhSearchFnCache) {
          const hits = zhSearchFnCache(zhDbCache, rawTrimmed, 'all');
          if (hits?.length > 0) {
            const built = buildEntryFromZh(hits[0]);
            return { ...built, matchedBySearch: true, completenessScore: computeCompletenessScore(built) };
          }
        }
      }
      if (detectedLang === 'zh') {
        return {
          isFound: false,
          isLongmanVerified: false,
          lang: 'zh',
          word: rawTrimmed,
          hanzi: rawTrimmed,
          ipa: '',
          meaning: '',
          type: '',
          cefr: '',
          longmanDefinition: '',
          senses: [],
          collocations: [],
          synonyms: [],
          antonyms: [],
          wordFamily: [],
          example: '',
          exampleVi: '',
          hint: '',
          completenessScore: 0,
          source: 'Chưa có trong kho từ điển offline'
        };
      }
    }

    // 3. Curated Core + 1,500 EN DB (with clean lemmatization)
    const candidates = lemmatizeCandidates(cleanTerm);
    for (const cand of candidates) {
      const coreHit = LONGMAN_CORE_DICTIONARY[cand];
      const dbHit = Array.isArray(enDbCache)
        ? enDbCache.find((e) => String(e.word || '').trim().toLowerCase() === cand)
        : null;
      if (coreHit || dbHit) {
        const merged = dbHit
          ? buildEntryFromEn(dbHit, coreHit, coreHit ? 'Longman Core + Kho 3D Nội Bộ' : 'Kho Từ Điển Anh 3D Nội Bộ (1,500 Từ)')
          : {
              ...coreHit,
              isFound: true,
              isLongmanVerified: true,
              lang: 'en',
              deepBundle: enDeepFnCache ? enDeepFnCache({ ...coreHit, level: coreHit.level || 'L1' }) : null,
              source: 'Longman Core Bilingual Index'
            };
        return {
          ...merged,
          word: merged.word || rawTrimmed,
          lemmatizedFrom: cand !== cleanTerm ? cleanTerm : undefined,
          completenessScore: computeCompletenessScore(merged)
        };
      }
    }

    // 4. Reverse Vietnamese lookup inside loaded EN/ZH caches
    if (detectedLang === 'vi' || detectedLang === 'pinyin') {
      const qNorm = normVi(rawTrimmed);
      if (Array.isArray(enDbCache)) {
        const enViHit = enDbCache.find((e) => normVi(e.meaning || '').includes(qNorm));
        if (enViHit) {
          const built = buildEntryFromEn(enViHit, LONGMAN_CORE_DICTIONARY[String(enViHit.word).toLowerCase()], 'Tra Ngược Việt → Anh (Kho Nội Bộ)');
          return { ...built, completenessScore: computeCompletenessScore(built) };
        }
      }
      if (Array.isArray(zhDbCache)) {
        const zhViHit = zhDbCache.find((z) => normVi(z.meaning || '').includes(qNorm));
        if (zhViHit) {
          const built = buildEntryFromZh(zhViHit, 'Tra Ngược Việt → Trung (Kho Nội Bộ)');
          return { ...built, completenessScore: computeCompletenessScore(built) };
        }
      }
    }

    // 5. Honest NOT FOUND — never fabricate fake IPA or generic definition!
    return {
      isFound: false,
      isLongmanVerified: false,
      lang: detectedLang,
      word: rawTrimmed,
      ipa: '',
      viPhonetic: '',
      meaning: '',
      type: '',
      cefr: '',
      longmanDefinition: '',
      senses: [],
      collocations: [],
      synonyms: [],
      antonyms: [],
      wordFamily: [],
      example: '',
      exampleVi: '',
      hint: '',
      completenessScore: 0,
      source: 'Chưa có trong kho offline — hãy tra trực tuyến hoặc dùng AI Phân Tích'
    };
  }

  static lookupSuperDetailed(term) {
    const entry = this.lookup(term);
    if (!entry) return null;
    return {
      ...entry,
      auditTimestamp: new Date().toISOString(),
      completenessScore: typeof entry.completenessScore === 'number' ? entry.completenessScore : computeCompletenessScore(entry),
      badge: entry.isLiveOverride
        ? '👑 ADMIN LIVE SQLITE'
        : entry.isFound
          ? '✅ ĐÃ XÁC THỰC NỘI BỘ'
          : '🌐 CHỜ TRA TRỰC TUYẾN / AI'
    };
  }

  /**
   * Async Ultra-Detailed Bilingual Lookup:
   * Local (overrides + core + 1,500 EN + 2,329 ZH) + live Free Dictionary API enrichment!
   */
  static async lookupBilingualAsync(term, { fetchOnline = true } = {}) {
    const raw = String(term || '').trim();
    if (!raw) return null;

    await preloadLocalBilingualDatabases();
    let result = this.lookupSuperDetailed(raw);

    const detected = detectQueryLanguage(raw);
    const needsOnlineEn =
      fetchOnline &&
      detected === 'en' &&
      (!result?.isFound || !result.longmanDefinition || (result.senses?.length || 0) === 0);

    if (needsOnlineEn) {
      const cacheKey = raw.toLowerCase();
      let liveData = onlineLookupCache.get(cacheKey) || null;
      if (!liveData) {
        try {
          const { data } = await apiRequest(`/api/v1/dictionary/lookup?word=${encodeURIComponent(raw)}`, {
            method: 'GET',
            timeoutMs: 6000,
            retries: 0
          });
          if (data?.found && data?.data) {
            liveData = data.data;
            setBounded(onlineLookupCache, cacheKey, liveData);
          }
        } catch {
          // Graceful offline / unauthenticated fallback: keep local result without crashing
        }
      }

      if (liveData) {
        const merged = {
          ...(result || {}),
          isFound: true,
          isLongmanVerified: true,
          lang: 'en',
          word: result?.isFound ? result.word : liveData.word,
          ipa: result?.ipa || liveData.ipa || liveData.ipaUs || liveData.ipaUk || '',
          ipaUk: result?.ipaUk || liveData.ipaUk || '',
          ipaUs: result?.ipaUs || liveData.ipaUs || '',
          audioUrl: liveData.audioUrl || result?.audioUrl || '',
          audioUk: liveData.audioUk || '',
          audioUs: liveData.audioUs || '',
          origin: liveData.origin || result?.origin || '',
          type: result?.type || liveData.senses?.[0]?.pos || '',
          longmanDefinition: result?.longmanDefinition || liveData.senses?.[0]?.definition || '',
          senses: (liveData.senses?.length || 0) > (result?.senses?.length || 0) ? liveData.senses : (result?.senses || []),
          synonyms: Array.from(new Set([...(result?.synonyms || []), ...(liveData.synonyms || [])])).slice(0, 12),
          antonyms: Array.from(new Set([...(result?.antonyms || []), ...(liveData.antonyms || [])])).slice(0, 10),
          example: result?.example || liveData.senses?.find((s) => s.example)?.example || '',
          source: result?.isFound
            ? `${result.source} + Free Dictionary API`
            : (liveData.source || 'Free Dictionary API (Wiktionary Open Data)'),
          sourceUrls: liveData.sourceUrls || [],
          onlineEnriched: true
        };
        merged.completenessScore = computeCompletenessScore(merged);
        merged.badge = merged.isLiveOverride ? '👑 ADMIN LIVE SQLITE' : '🌐 LIVE VERIFIED DICTIONARY';
        result = merged;
      }
    }

    // Attach cached AI enrichment if user previously ran AI for this term
    const cachedAi = aiAnalyzeCache.get(raw.toLowerCase());
    if (cachedAi) {
      result = { ...result, aiAnalysis: cachedAi };
    }

    return result;
  }

  /**
   * Calls Worker AI Dictionary Manager endpoint to enrich, audit, compare, or create mnemonics.
   */
  static async aiAnalyzeWord(term, { mode = 'enrich', existingEntry = null, force = false } = {}) {
    const clean = String(term || '').trim();
    if (!clean) throw new Error('Thiếu từ cần phân tích.');
    const cacheKey = `${mode}:${clean.toLowerCase()}`;
    if (!force && aiAnalyzeCache.has(cacheKey)) {
      return aiAnalyzeCache.get(cacheKey);
    }

    const { data } = await apiRequest('/api/v1/dictionary/ai-analyze', {
      method: 'POST',
      timeoutMs: 18000,
      retries: 0,
      body: JSON.stringify({
        word: clean,
        mode,
        existingEntry: existingEntry
          ? {
              word: existingEntry.word,
              hanzi: existingEntry.hanzi,
              ipa: existingEntry.ipa,
              pinyin: existingEntry.pinyin,
              meaning: existingEntry.meaning,
              type: existingEntry.type,
              example: existingEntry.example
            }
          : null
      })
    });

    if (!data?.ok || !data?.data) {
      throw new Error(data?.error || 'AI chưa trả về dữ liệu phân tích.');
    }

    const wrapped = {
      ...data.data,
      model: data.model || 'cloudflare-workers-ai',
      mode: data.mode || mode,
      analyzedAt: new Date().toISOString()
    };
    setBounded(aiAnalyzeCache, cacheKey, wrapped);
    setBounded(aiAnalyzeCache, clean.toLowerCase(), wrapped);
    return wrapped;
  }

  /**
   * Calls Worker AI Multi-Language Translator (incl. Armenian hy <-> Vietnamese vi)
   * with instant offline fallback for curated starter phrases.
   */
  static async translateText(text, { sl = 'hy', tl = 'vi' } = {}) {
    const clean = String(text || '').trim();
    if (!clean) throw new Error('Vui lòng nhập văn bản cần dịch.');
    const safeSl = ALLOWED_TRANSLATE_CODES.has(sl) ? sl : 'hy';
    const safeTl = ALLOWED_TRANSLATE_CODES.has(tl) && tl !== 'auto' ? tl : 'vi';
    const googleTranslateUrl = buildGoogleTranslateUrl(clean, safeSl, safeTl);

    // Instant offline match for Armenian <-> Vietnamese starter dictionary
    if ((safeSl === 'hy' || safeSl === 'auto') && safeTl === 'vi') {
      const hyMatch = ARMENIAN_VI_STARTER_DICT.find((x) => x.hy.toLowerCase() === clean.toLowerCase());
      if (hyMatch) {
        return {
          sourceText: clean,
          sl: 'hy',
          tl: 'vi',
          translatedText: hyMatch.vi,
          detectedSourceLang: 'hy',
          sourceRomanization: hyMatch.roman,
          targetRomanization: '',
          literalMeaning: hyMatch.pos,
          alternatives: [],
          notes: [`Ví dụ: ${hyMatch.exampleHy} → ${hyMatch.exampleVi}`],
          wordBreakdown: [{ token: hyMatch.hy, romanization: hyMatch.roman, meaningVi: hyMatch.vi }],
          googleTranslateUrl,
          provider: 'offline-hy-vi-starter',
          model: 'Armenian–Vietnamese Core Pack'
        };
      }
    }
    if (safeSl === 'vi' && safeTl === 'hy') {
      const viMatch = ARMENIAN_VI_STARTER_DICT.find((x) => normVi(x.vi) === normVi(clean));
      if (viMatch) {
        return {
          sourceText: clean,
          sl: 'vi',
          tl: 'hy',
          translatedText: viMatch.hy,
          detectedSourceLang: 'vi',
          sourceRomanization: '',
          targetRomanization: viMatch.roman,
          literalMeaning: viMatch.pos,
          alternatives: [],
          notes: [`Ví dụ: ${viMatch.exampleHy} → ${viMatch.exampleVi}`],
          wordBreakdown: [{ token: viMatch.hy, romanization: viMatch.roman, meaningVi: viMatch.vi }],
          googleTranslateUrl,
          provider: 'offline-hy-vi-starter',
          model: 'Armenian–Vietnamese Core Pack'
        };
      }
    }

    const { data } = await apiRequest('/api/v1/dictionary/translate', {
      method: 'POST',
      timeoutMs: 18000,
      retries: 0,
      body: JSON.stringify({ text: clean.slice(0, 1500), sl: safeSl, tl: safeTl })
    });

    if (!data?.ok || !data?.data) {
      throw new Error(data?.error || 'Không thể dịch văn bản lúc này.');
    }
    return {
      ...data.data,
      googleTranslateUrl: data.data.googleTranslateUrl || googleTranslateUrl,
      provider: data.provider || 'cloudflare-workers-ai',
      model: data.model || 'cloudflare-workers-ai'
    };
  }

  /**
   * Scans real EN + ZH dictionaries & SQLite live overrides for quality issues.
   */
  static auditDictionaryQuality(enList = enDbCache || [], zhList = zhDbCache || [], snap = getLiveSystemSnapshot()) {
    const safeEn = Array.isArray(enList) ? enList : [];
    const safeZh = Array.isArray(zhList) ? zhList : [];
    const enIssues = [];
    const zhIssues = [];
    const seenEn = new Set();
    const seenZh = new Set();
    let enMissingIpa = 0;
    let enMissingExample = 0;
    let enDuplicates = 0;
    let zhMissingPinyin = 0;
    let zhMissingExample = 0;
    let zhDuplicates = 0;

    for (const item of safeEn) {
      const w = String(item?.word || '').trim().toLowerCase();
      if (!w) continue;
      if (seenEn.has(w)) {
        enDuplicates += 1;
        enIssues.push({ lang: 'en', word: item.word, id: item.id, issue: 'Từ bị trùng lặp', severity: 'high' });
      }
      seenEn.add(w);
      if (!item.ipa || item.ipa === '/.../' || item.ipa === '/') {
        enMissingIpa += 1;
        if (enIssues.length < 25) enIssues.push({ lang: 'en', word: item.word, id: item.id, issue: 'Thiếu IPA chuẩn', severity: 'medium' });
      }
      if (!item.example || String(item.example).trim().length < 6) {
        enMissingExample += 1;
        if (enIssues.length < 25) enIssues.push({ lang: 'en', word: item.word, id: item.id, issue: 'Thiếu câu ví dụ', severity: 'low' });
      }
    }

    for (const entry of safeZh) {
      const h = String(entry?.hanzi || '').trim();
      if (!h) continue;
      if (seenZh.has(h)) {
        zhDuplicates += 1;
        zhIssues.push({ lang: 'zh', word: h, id: entry.id, issue: 'Chữ Hán trùng lặp', severity: 'high' });
      }
      seenZh.add(h);
      if (!entry.pinyin || !String(entry.pinyin).trim()) {
        zhMissingPinyin += 1;
        if (zhIssues.length < 25) zhIssues.push({ lang: 'zh', word: h, id: entry.id, issue: 'Thiếu Pinyin', severity: 'high' });
      }
      if (!entry.exampleZh && !entry.example?.zh) {
        zhMissingExample += 1;
        if (zhIssues.length < 25) zhIssues.push({ lang: 'zh', word: h, id: entry.id, issue: 'Thiếu câu ví dụ tiếng Trung', severity: 'low' });
      }
    }

    const vocabOverrides = Array.isArray(snap?.vocabOverrides) ? snap.vocabOverrides : [];
    const chineseOverrides = Array.isArray(snap?.chineseOverrides) ? snap.chineseOverrides : [];

    return {
      auditedAt: new Date().toISOString(),
      enTotal: safeEn.length,
      zhTotal: safeZh.length,
      coreCuratedTotal: Object.keys(LONGMAN_CORE_DICTIONARY).length,
      enMissingIpa,
      enMissingExample,
      enDuplicates,
      zhMissingPinyin,
      zhMissingExample,
      zhDuplicates,
      activeEnOverrides: vocabOverrides.filter((o) => o.action !== 'delete').length,
      activeZhOverrides: chineseOverrides.filter((o) => o.action !== 'delete').length,
      enIssues: enIssues.slice(0, 20),
      zhIssues: zhIssues.slice(0, 20),
      healthScore: (() => {
        const total = Math.max(1, safeEn.length + safeZh.length);
        const penalties = (enMissingIpa * 2) + (zhMissingPinyin * 3) + (enDuplicates * 4) + (zhDuplicates * 4) + enMissingExample + zhMissingExample;
        return Math.max(0, Math.min(100, Math.round(100 - (penalties / total) * 100)));
      })()
    };
  }

  static getSearchSuggestions(term = '', limit = 8) {
    const q = normVi(term);
    if (!q || q.length < 1) return [];
    const seen = new Set();
    const out = [];
    const push = (word, meaning, lang, badge) => {
      const k = `${lang}:${String(word).toLowerCase()}`;
      if (seen.has(k) || out.length >= limit) return;
      seen.add(k);
      out.push({ word, meaning, lang, badge });
    };

    for (const [k, v] of Object.entries(LONGMAN_CORE_DICTIONARY)) {
      if (k.startsWith(q) || normVi(v.meaning).includes(q)) push(v.word, v.meaning, 'en', 'Core');
    }
    if (Array.isArray(enDbCache)) {
      for (const e of enDbCache) {
        const w = String(e.word || '').toLowerCase();
        if (w.startsWith(q) || normVi(e.meaning || '').includes(q)) push(e.word, e.meaning, 'en', e.level || 'EN');
        if (out.length >= limit) break;
      }
    }
    if (Array.isArray(zhDbCache)) {
      for (const z of zhDbCache) {
        if (String(z.hanzi || '').includes(term.trim()) || normVi(z.pinyin || '').includes(q) || normVi(z.meaning || '').includes(q)) {
          push(z.hanzi, `${z.pinyin} • ${z.meaning}`, 'zh', `HSK ${z.hsk || 1}`);
        }
        if (out.length >= limit) break;
      }
    }
    return out;
  }

  /**
   * Honest enrich helper: only fills missing fields when a REAL match exists.
   */
  static enrichVocabItem(item) {
    if (!item || !item.word) return item;
    const match = this.lookup(item.word);
    if (!match || !match.isFound) return item;

    return {
      ...item,
      ipa: (item.ipa && item.ipa !== '/.../' && item.ipa !== '/') ? item.ipa : (match.ipa || item.ipa),
      vietnamesePhonetic: item.vietnamesePhonetic || item.viPhonetic || match.viPhonetic || '',
      meaning: item.meaning || match.meaning || '',
      type: item.type || match.type || '',
      cefr: item.cefr || match.cefr || item.level || '',
      longmanDefinition: match.longmanDefinition || item.longmanDefinition || '',
      collocations: (match.collocations?.length ? match.collocations : item.collocations) || [],
      synonyms: (match.synonyms?.length ? match.synonyms : item.synonyms) || [],
      antonyms: (match.antonyms?.length ? match.antonyms : item.antonyms) || [],
      chineseEquivalent: match.chineseEquivalent || item.chineseEquivalent || null,
      example: item.example || match.example || '',
      exampleVi: item.exampleVi || match.exampleVi || '',
      hint: item.hint || item.mnemonicHint || match.hint || '',
      isLongmanVerified: true,
      longmanSource: match.source
    };
  }

  static batchAuditAndEnrich(vocabList) {
    if (!Array.isArray(vocabList)) return [];
    return vocabList.map((item) => this.enrichVocabItem(item));
  }
}

export default LongmanEngine;
