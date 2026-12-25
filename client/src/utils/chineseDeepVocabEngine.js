/**
 * chineseDeepVocabEngine.js
 * Generates 20 contextually accurate, level-graded, semantic-aware Chinese examples
 * (Hanzi + Pinyin + Vietnamese phonetic reading + Vietnamese meaning) + grammar structure guides
 * for 100% of all 2,320+ HSK 1–6 & 3.0 entries with bounded LRU caching & lifecycle eviction.
 *
 * Key linguistic accuracy guarantees:
 * - Semantic noun subtyping (person, animal, food, clothing, small_object, place, vehicle, nature, body, color, festival, abstract)
 *   so absurd sentences like "桌子上放着一个爸爸" ("Trên bàn đặt một bố") never occur.
 * - Idiom polarity classification (positive, cautionary, neutral) so encouraging idioms never get "千万别..." ("đừng...").
 * - Verb & adjective semantic checks so negative events / sensory states stay natural and accurate.
 * - Proper Pinyin splitting on separable verbs (离合词: 睡了一次觉 -> shuì le yí cì jiào).
 * - Exact `一` tone sandhi (yí before Tone 4, yì before Tone 1/2/3/0).
 */

import { convertPinyinSentenceToVi, splitPinyinWordToSyllables } from './pinyinToVi.js';
import { getYiSandhiPinyin } from './zhToneUtils.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';
import { buildChineseAcademicProfile } from './bilingualAcademicEngine.js';
import { getActiveLearnerIdentity, subscribeLearnerIdentity } from '../services/learnerIdentityEngine.js';

const ZH_DEEP_CACHE = new Map();
let zhLifecycleRegistered = false;

function ensureZhDeepLifecycle() {
  if (zhLifecycleRegistered) return;
  zhLifecycleRegistered = true;
  registerSubsystem({
    id: 'zh_deep_examples_cache',
    name: 'Bộ Sinh 20 Ví Dụ & Cấu Trúc Tiếng Trung HSK',
    category: 'data',
    routeScope: ['chinese_dict', 'chinese_writing'],
    estMemoryMB: 2.5,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      ZH_DEEP_CACHE.clear();
    }
  });
  subscribeLearnerIdentity(() => {
    ZH_DEEP_CACHE.clear();
  });
}

function setBoundedZhCache(key, val) {
  const maxEntries = typeof window !== 'undefined' && window.innerWidth < 768 ? 20 : 50;
  if (ZH_DEEP_CACHE.has(key)) ZH_DEEP_CACHE.delete(key);
  ZH_DEEP_CACHE.set(key, val);
  if (ZH_DEEP_CACHE.size > maxEntries) {
    const oldest = ZH_DEEP_CACHE.keys().next().value;
    if (oldest !== undefined) ZH_DEEP_CACHE.delete(oldest);
  }
}

const CLASSIFIER_PINYIN_MAP = {
  个: 'gè', 位: 'wèi', 只: 'zhī', 条: 'tiáo', 本: 'běn', 张: 'zhāng',
  辆: 'liàng', 种: 'zhǒng', 片: 'piàn', 颗: 'kē', 块: 'kuài', 串: 'chuàn',
  朵: 'duǒ', 支: 'zhī', 件: 'jiàn', 双: 'shuāng', 杯: 'bēi', 瓶: 'píng',
  台: 'tái', 部: 'bù', 首: 'shǒu', 门: 'mén', 家: 'jiā', 间: 'jiān',
  座: 'zuò', 把: 'bǎ', 根: 'gēn', 次: 'cì', 场: 'chǎng', 棵: 'kē',
  顿: 'dùn', 封: 'fēng', 幅: 'fú', 顶: 'dǐng', 副: 'fù', 群: 'qún',
  项: 'xiàng', 份: 'fèn', 道: 'dào', 所: 'suǒ', 套: 'tào', 节: 'jié',
  架: 'jià', 艘: 'sōu', 列: 'liè', 匹: 'pǐ', 头: 'tóu', 碗: 'wǎn',
  盘: 'pán', 名: 'míng', 盏: 'zhǎn', 笼: 'lóng', 盒: 'hé', 袋: 'dài',
  束: 'shù', 篇: 'piān', 滴: 'dī', 粒: 'lì', 锅: 'guō', 班: 'bān',
  句: 'jù', 段: 'duàn', 层: 'céng', 栋: 'dòng', 枚: 'méi', 枝: 'zhī',
  口: 'kǒu'
};

function extractMeasureWord(rawMeasureWord = '') {
  const txt = String(rawMeasureWord || '').trim();
  const leadingMatch = txt.match(/^([\u4e00-\u9fff])\s*(?:\/|•|\||\(|$)/);
  if (leadingMatch && CLASSIFIER_PINYIN_MAP[leadingMatch[1]]) {
    const ch = leadingMatch[1];
    return { mw: ch, mwPinyin: CLASSIFIER_PINYIN_MAP[ch], explicit: true };
  }
  const oneMatch = txt.match(/[一两]([\u4e00-\u9fff])/);
  if (oneMatch && CLASSIFIER_PINYIN_MAP[oneMatch[1]]) {
    const ch = oneMatch[1];
    return { mw: ch, mwPinyin: CLASSIFIER_PINYIN_MAP[ch], explicit: true };
  }
  return { mw: '个', mwPinyin: 'gè', explicit: false };
}

function classifyChinesePos(entry) {
  const pos = String(entry?.pos || '').toLowerCase();
  const hz = String(entry?.hanziClean || entry?.hanzi || '').split('/')[0].trim();
  if (/成语|熟语|thành ngữ|tục ngữ/.test(pos)) return 'idiom';
  if (/问候|礼貌|chào|quán dụng/.test(pos)) return 'greeting';
  if (/离合词|ly hợp/.test(pos)) return 'separable_verb';
  if (/能愿|năng nguyện/.test(pos)) return 'modal_verb';
  if (/^量词|lượng từ/.test(pos) && !/名词/.test(pos)) return 'measure_word';
  if (/^代词|đại từ/.test(pos)) return 'pronoun';
  if (/^数词|số từ/.test(pos)) return 'number';
  if (/^连词|liên từ/.test(pos)) return 'conjunction';
  if (/^介词|giới từ/.test(pos)) return 'preposition';
  if (/^助词|trợ từ|thán từ|ngữ khí/.test(pos)) return 'particle';
  if (/^副词|phó từ/.test(pos) && !/动词/.test(pos)) return 'adverb';
  if (/时间|thời gian/.test(pos)) return 'time_noun';
  if (/方位|phương vị/.test(pos)) return 'location_noun';
  if (/^动词|động từ/.test(pos) && !/名词/.test(pos)) return 'verb';
  if (/形容词|tính từ/.test(pos) && !/名词/.test(pos)) return 'adjective';
  if (hz.length === 4 && /成|语/.test(pos)) return 'idiom';
  if (/动词/.test(pos)) return 'verb';
  if (/形容词|名\/形/.test(pos)) {
    return /名/.test(pos) ? 'noun_adj' : 'adjective';
  }
  return 'noun';
}

function classifyNounSubtype(entry, hz, meanVi, mw) {
  const topic = `${entry?.topic || ''} ${entry?.rawTopic || ''}`.toLowerCase();
  const m = meanVi.toLowerCase();
  if (/màu sắc|sắc màu|đá quý|quang học/.test(topic) || /^màu\s/.test(m) || entry?.hexColor) return 'color';
  if (mw === '位' || mw === '名' || /gia đình|xưng hô|nghề nghiệp|con người/.test(topic) || /^(bố|mẹ|anh|chị|em|ông|bà|cô|chú|bác|thầy|bạn|học sinh|sinh viên|giáo viên|bác sĩ|đầu bếp|người|con trai|con gái|vợ|chồng|du học sinh|nhà )/.test(m)) return 'person';
  if (/động vật|sinh vật|khủng long|côn trùng|chim/.test(topic) || mw === '只' || mw === '头' || mw === '匹') {
    if (!/giày|tất|vớ|tay|mắt|tai|bóng|thuyền|túi|điện thoại/.test(m)) return 'animal';
  }
  if (/ẩm thực|đồ uống|trái cây|thực phẩm/.test(topic) || mw === '杯' || mw === '碗' || mw === '瓶' || mw === '顿' || mw === '笼' || mw === '锅') {
    return /trà|nước|sữa|cà phê|nước ép|bia|rượu|súp|canh|sinh tố|cola/.test(m) ? 'drink' : 'food';
  }
  if (/trang phục|thời trang/.test(topic) || mw === '件' && /áo|váy|quần|giày|dép|tất|vớ|mũ|nón|khăn|găng/.test(m) || mw === '顶' || mw === '双') return 'clothing';
  if (/giao thông|phương tiện/.test(topic) || mw === '辆' || mw === '架' || mw === '艘' || mw === '列') return 'vehicle';
  if (/lễ hội|sự kiện/.test(topic) || /tết|lễ hội|ngày lễ|sinh nhật|giáng sinh/.test(m)) return 'festival';
  if (/thời gian/.test(topic) || /ngày|tháng|năm|tuần|giờ|phút|giây|mùa|sáng|trưa|chiều|tối|hôm/.test(m)) return 'time';
  if (/thời tiết|khí hậu|thiên tai/.test(topic)) return 'weather';
  if (/vũ trụ|thiên văn|thiên nhiên|địa lý|thực vật|sinh thái|môi trường/.test(topic) || mw === '棵' || mw === '朵' && !/kẹo/.test(m)) return 'nature';
  if (/du lịch|địa điểm|quốc gia|địa danh/.test(topic) || mw === '座' || mw === '所' || mw === '间' || /trường|bệnh viện|thư viện|công viên|nhà hàng|quán|tiệm|cửa hàng|ngân hàng|sân bay|nhà ga|bảo tàng|thủy cung|phòng|thành phố|đất nước|bãi biển|bờ biển|chợ|siêu thị/.test(m)) return 'place';
  if (/cơ thể|sức khỏe|y tế/.test(topic)) {
    return /bệnh|sốt|ho|đau|thuốc|sức khỏe|cảm cúm/.test(m) ? 'abstract' : 'body';
  }
  if (mw === '门' || /ngôn ngữ|môn học|tiếng /.test(m)) return 'language';
  if (/cảm xúc|tính cách|tâm lý|đạo đức|xã hội|kinh tế|tài chính|triết học|văn hóa|lịch sử|tư duy|du học/.test(topic)) return 'abstract';
  if (/học tập|nhà cửa|đồ dùng|đồ chơi|âm nhạc|nhạc cụ|công nghệ/.test(topic)) {
    if (/thuật toán|trí tuệ|phần mềm|mạng|hệ thống|dữ liệu|kiến thức|bài học|kỳ thi|học bổng|năng lượng|điện|tốc độ|âm thanh/.test(m)) return 'abstract';
    if (mw === '本' || mw === '支' || mw === '把' || mw === '张' || mw === '部' || /sách|vở|bút|thước|tẩy|cặp|điện thoại|máy tính|đồng hồ|cốc|ly|chén|bát|đĩa|thìa|đũa|túi|ô|dù|gương|lược|bàn chải|xà phòng|đèn|gối|bóng|đồ chơi|sticker|hình dán|tranh|ảnh|thẻ|chìa khóa|kính|hộ chiếu|visa/.test(m)) {
      return 'small_object';
    }
  }
  return 'abstract';
}

const POSITIVE_IDIOMS = new Set([
  '马到成功', '一石二鸟', '一举两得', '画龙点睛', '雪中送炭', '风和日丽', '胸有成竹',
  '滴水穿石', '铁杵成针', '愚公移山', '龙飞凤舞', '一路顺风', '恭喜发财', '天天向上',
  '心想事成', '一帆风顺', '万事如意', '百闻不如一见', '塞翁失马', '鹤立鸡群', '全心全意',
  '实事求是', '坚持不懈', '助人为乐', '勇往直前', '精益求精', '循序渐进', '博学多才',
  '举一反三', '温故知新', '名列前茅', '五颜六色', '一心一意', '欢天喜地', '兴高采烈',
  '鸟语花香', '山清水秀', '应有尽有', '独一无二', '锦上添花', '学以致用', '名副其实',
  '大显身手', '得心应手', '事半功倍', '持之以恒', '好好学习'
]);

const CAUTIONARY_IDIOMS = new Set([
  '画蛇添足', '守株待兔', '井底之蛙', '对牛弹琴', '狐假虎威', '半途而废', '刻舟求剑',
  '掩耳盗铃', '拔苗助长', '自相矛盾', '盲人摸象', '纸上谈兵', '张冠李戴', '指鹿为马',
  '草木皆兵', '杞人忧天', '画饼充饥', '坐井观天', '得不偿失', '东施效颦', '急功近利',
  '弄巧成拙', '虎头蛇尾', '班门弄斧', '自以为是', '雪上加霜'
]);

function classifyIdiomPolarity(hz) {
  if (POSITIVE_IDIOMS.has(hz)) return 'positive';
  if (CAUTIONARY_IDIOMS.has(hz)) return 'cautionary';
  return 'neutral';
}

function isNegativeOrInvoluntaryVerb(hz, meanVi) {
  const m = meanVi.toLowerCase();
  return /死|病|哭|忘|丢|输|坏|错|痛|疼|怕|摔|倒|破|烂|生病|感冒|发烧|咳嗽|迟到|迷路|后悔|放弃|撒谎|吵架|浪费|污染|失败|死亡|去世/.test(hz) ||
    /chết|ốm|bệnh|khóc|quên|mất|thua|hỏng|sai|đau|sợ|ngã|vỡ|sốt|ho|muộn|lạc|hối hận|bỏ cuộc|nói dối|cãi nhau|lãng phí|ô nhiễm|thất bại/.test(m);
}

function classifyAdjectiveSubtype(hz, meanVi) {
  const m = meanVi.toLowerCase();
  if (/饿|渴|冷|热|累|困|饱|痛|疼|痒|麻|晕|酸|甜|苦|辣|咸|淡|香|臭|胖|瘦|湿|干|暖|凉/.test(hz) ||
    /đói|khát|lạnh|nóng|mệt|buồn ngủ|no|đau|chua|ngọt|đắng|cay|mặn|nhạt|thơm|hôi|béo|gầy|ướt|khô|ấm|mát/.test(m)) {
    return 'sensory';
  }
  if (/坏|丑|脏|笨|懒|慢|贵|吵|难|差|旧|破|假|错|危|凶|苦|悲|伤心|难过|生气|害怕|紧张|孤独|寂寞|无聊|讨厌|可怜|糟糕|严格|复杂|麻烦|危险/.test(hz) ||
    /xấu|bẩn|lười|chậm|đắt|ồn|khó|kém|cũ|rách|giả|sai|nguy|dữ|buồn|giận|sợ|căng thẳng|cô đơn|chán|ghét|tệ|rắc rối/.test(m)) {
    return 'negative';
  }
  return 'positive';
}

function splitSeparablePinyin(hz, cleanPinyin) {
  const chars = Array.from(hz);
  if (chars.length < 2) return null;
  let syllables = [];
  const rawParts = cleanPinyin.split(/[\s\-·']+/).filter(Boolean);
  for (const tok of rawParts) {
    const sub = splitPinyinWordToSyllables(tok);
    if (sub && sub.length > 0) syllables.push(...sub);
    else syllables.push(tok);
  }
  if (syllables.length === chars.length) {
    return {
      vZh: chars[0],
      oZh: chars.slice(1).join(''),
      vPy: syllables[0],
      oPy: syllables.slice(1).join('')
    };
  }
  return null;
}

function cleanViMeaning(meaning) {
  return String(meaning || '')
    .replace(/\s*\([^)]*\)/g, '')
    .split(/[,;/]/)[0]
    .trim() || 'từ này';
}

function buildChineseMorphology(entry, role, hz, py, { mw, mwPinyin }) {
  const cleanPy = String(py || '').split('/')[0].trim();
  const yiPy = getYiSandhiPinyin(mwPinyin);
  const base = [
    { label: 'Giản thể (简体)', value: hz },
    { label: 'Phồn thể (繁體)', value: entry?.traditional || hz },
    { label: 'Hán – Việt', value: entry?.hanViet || '—' },
    { label: 'Học viết HSK 3.0', value: entry?.hsk30Band === 7 ? 'Bậc 7–9' : `Bậc ${entry?.hsk30Band || entry?.hsk || 1}` }
  ];
  if (role === 'noun' || role === 'noun_adj') {
    base[3] = { label: 'Lượng từ chuẩn', value: `一${mw}${hz} (${yiPy} ${mwPinyin} ${cleanPy})` };
  } else if (role === 'separable_verb' && Array.from(hz).length >= 2) {
    const chars = Array.from(hz);
    base[3] = { label: 'Tách ly hợp', value: `${chars[0]} + 了/一下 + ${chars.slice(1).join('')}` };
  }
  return base;
}

function buildChineseStructures(entry, role, hz, py, meanVi, { mw, mwPinyin }) {
  const cleanPinyin = String(py || '').split('/')[0].trim();
  const yiPy = getYiSandhiPinyin(mwPinyin);

  if (role === 'separable_verb') {
    const chars = Array.from(hz);
    const vPart = chars[0] || hz;
    const oPart = chars.slice(1).join('') || '';
    const sep = splitSeparablePinyin(hz, cleanPinyin);
    const splitSamplePy = sep ? `${sep.vPy} le yí cì ${sep.oPy}` : `${cleanPinyin}`;
    return [
      {
        id: 'zh_s1',
        title: '1. Đặc trưng Động từ Ly hợp (离合词) — Tách đôi để chèn thành phần',
        formula: `${vPart} + 了 / 过 / 一下 / Lượng từ + ${oPart || '宾语'}`,
        usage: 'Dùng khi thêm trạng thái đã làm (了), từng làm (过) hoặc số lượng vào hành động.',
        patternVi: `"${hz}" gồm động từ "${vPart}" + tân ngữ "${oPart}". Phải tách đôi khi thêm từ bổ trợ!`,
        sampleZh: `今天${vPart}了一次${oPart}，印象真深刻！`,
        samplePy: `Jīntiān ${splitSamplePy}, yìnxiàng zhēn shēnkè!`,
        sampleVi: `Hôm nay đã ${meanVi} một lần, ấn tượng thật sâu sắc!`,
        pitfall: `KHÔNG nói "${hz}他" (mang tân ngữ trực tiếp) hoặc "${hz}一会儿" sai trật tự — phải đặt tân ngữ/thời lượng ở giữa hoặc dùng giới từ 跟/给.`
      },
      {
        id: 'zh_s2',
        title: '2. Đang thực hiện & Mong muốn (正在 + V • 想 + V)',
        formula: `主语 + 正在 / 想 / 要 + ${hz}`,
        usage: 'Diễn đạt hành động đang diễn ra hoặc mong muốn thực hiện.',
        patternVi: `Đặt "正在" (đang) hoặc "想" (muốn) ngay trước "${hz}".`,
        sampleZh: `现在外面正在${hz}呢。`.replace('外面', /下雨|下雪|刮风/.test(hz) ? '外面' : '朋友'),
        samplePy: /下雨|下雪|刮风/.test(hz)
          ? `Xiànzài wàimiàn zhèngzài ${cleanPinyin} ne.`
          : `Xiànzài péngyou zhèngzài ${cleanPinyin} ne.`,
        sampleVi: /下雨|下雪|刮风/.test(hz)
          ? `Bây giờ bên ngoài đang ${meanVi} đấy.`
          : `Bây giờ bạn ấy đang ${meanVi} đấy.`,
        pitfall: 'Nhớ ngữ khí từ "呢" (ne) ở cuối câu với cấu trúc "正在...呢" cho tự nhiên.'
      },
      {
        id: 'zh_s3',
        title: '3. Hỏi đáp tự nhiên & Phủ định (吗 / 没 + V)',
        formula: `你今天${hz}了吗？ / 还没${hz}`,
        usage: 'Giao tiếp hàng ngày, hỏi xác nhận hoặc nói chưa làm.',
        patternVi: 'Phủ định hành động đã/chưa xảy ra dùng "没" / "还没" và BỎ chữ "了".',
        sampleZh: `我们常常在课余时间讨论怎么正确使用“${hz}”。`,
        samplePy: `Wǒmen chángcháng zài kèyú shíjiān tǎolùn zěnme zhèngquè shǐyòng "${cleanPinyin}".`,
        sampleVi: `Chúng mình thường trao đổi lúc rảnh cách tách dùng đúng từ ly hợp "${hz}" (${meanVi}).`,
        pitfall: 'Tránh ghép thêm 吗 khi câu đã có 吧 hoặc đại từ nghi vấn.'
      }
    ];
  }

  if (role === 'adjective') {
    const adjKind = classifyAdjectiveSubtype(hz, meanVi);
    const s1 = adjKind === 'sensory'
      ? { zh: `这时候感觉很${hz}！`, py: `Zhè shíhou gǎnjué hěn ${cleanPinyin}!`, vi: `Lúc này cảm thấy rất ${meanVi}!` }
      : adjKind === 'negative'
        ? { zh: `遇到这种情况真的挺${hz}的。`, py: `Yùdào zhè zhǒng qíngkuàng zhēnde tǐng ${cleanPinyin} de.`, vi: `Gặp tình huống thế này thật sự khá ${meanVi}.` }
        : { zh: `这个设计看起来真的很${hz}！`, py: `Zhège shèjì kànqǐlái zhēnde hěn ${cleanPinyin}!`, vi: `Thiết kế này trông thật sự rất ${meanVi}!` };
    const s2 = adjKind === 'sensory'
      ? { zh: `我今天体验到了一种很${hz}的感觉。`, py: `Wǒ jīntiān tǐyàndào le yì zhǒng hěn ${cleanPinyin} de gǎnjué.`, vi: `Hôm nay mình trải nghiệm một cảm giác rất ${meanVi}.` }
      : adjKind === 'negative'
        ? { zh: `我们要一起解决这个${hz}的问题。`, py: `Wǒmen yào yìqǐ jiějué zhège ${cleanPinyin} de wèntí.`, vi: `Chúng mình cần cùng nhau giải quyết vấn đề ${meanVi} này.` }
        : { zh: `大家都很喜欢这个${hz}的小创意。`, py: `Dàjiā dōu hěn xǐhuan zhège ${cleanPinyin} de xiǎo chuàngyì.`, vi: `Mọi người đều rất thích ý tưởng nhỏ ${meanVi} này.` };
    return [
      {
        id: 'zh_s1',
        title: '1. Tính từ làm vị ngữ (主语 + 很 / 非常 + 形容词)',
        formula: `主语 + 很 / 真 / 挺 + ${hz}`,
        usage: 'Miêu tả tính chất, cảm xúc hoặc sắc thái của sự vật/người.',
        patternVi: `Trong tiếng Trung dùng "很 / 非常" đứng trước "${hz}", KHÔNG dùng "是".`,
        sampleZh: s1.zh,
        samplePy: s1.py,
        sampleVi: s1.vi,
        pitfall: `Lỗi kinh điển: KHÔNG nói "我是${hz}" hay "它是${hz}" khi chỉ miêu tả — hãy nói "我很${hz}" / "它很${hz}"!`
      },
      {
        id: 'zh_s2',
        title: '2. Tính từ làm định ngữ bổ nghĩa danh từ (形容词 + 的 + 名词)',
        formula: `${hz} + 的 + 名词`,
        usage: 'Đứng trước danh từ để miêu tả đặc điểm cụ thể.',
        patternVi: `Cấu trúc: "${hz}" + trợ từ kết cấu "的 (de)" + danh từ.`,
        sampleZh: s2.zh,
        samplePy: s2.py,
        sampleVi: s2.vi,
        pitfall: 'Với tính từ 2 âm tiết, thường phải có "的 (de)" ở giữa trước danh từ.'
      },
      {
        id: 'zh_s3',
        title: '3. So sánh & Biến đổi (越来越 + Adj • 比...更 + Adj)',
        formula: `越来越 + ${hz} • A 比 B 更 + ${hz}`,
        usage: 'Diễn tả sự thay đổi mức độ hoặc so sánh hai sự vật.',
        patternVi: `Ghép "越来越" (ngày càng...) hoặc "比" (so với...) trước "${hz}".`,
        sampleZh: `用“越来越${hz}”可以表达程度不断变化。`,
        samplePy: `Yòng "yuèláiyuè ${cleanPinyin}" kěyǐ biǎodá chéngdù búduàn biànhuà.`,
        sampleVi: `Dùng cụm "越来越${hz}" (ngày càng ${meanVi}) để diễn tả mức độ thay đổi liên tục.`,
        pitfall: 'Trong câu so sánh dùng 比 (bǐ), KHÔNG đặt 很 trước tính từ (nói "比昨天好", không nói "比昨天很好").'
      }
    ];
  }

  if (role === 'verb' || role === 'modal_verb') {
    const isNeg = isNegativeOrInvoluntaryVerb(hz, meanVi);
    return [
      {
        id: 'zh_s1',
        title: '1. Trật tự câu cơ bản (主语 + 动词 + 宾语)',
        formula: `主语 + ${hz} (+ 宾语 / 一下)`,
        usage: 'Cấu trúc SVO chuẩn cho câu trần thuật hành động.',
        patternVi: `Đặt chủ ngữ ở đầu, theo sau là động từ "${hz}" (${meanVi}).`,
        sampleZh: isNeg
          ? `大家平时要注意，尽量避免发生“${hz}”的情况。`
          : `在句子里，我们可以这样自然地运用“${hz}”：${entry?.exampleZh || `我很喜欢${hz}。`}`.slice(0, 68),
        samplePy: isNeg
          ? `Dàjiā píngshí yào zhùyì, jǐnliàng bìmiǎn fāshēng "${cleanPinyin}" de qíngkuàng.`
          : (entry?.examplePinyin || `Wǒ hěn xǐhuan ${cleanPinyin}.`),
        sampleVi: isNeg
          ? `Mọi người bình thường cần chú ý, cố gắng tránh xảy ra tình huống ${meanVi}.`
          : (entry?.exampleVi || `Mình rất thích ${meanVi}.`),
        pitfall: 'Trạng ngữ chỉ thời gian/địa điểm (今天, 在学校) đặt TRƯỚC động từ trong tiếng Trung!'
      },
      {
        id: 'zh_s2',
        title: '2. Trạng thái Đang / Đã / Phủ định (正在 • 了 • 没)',
        formula: `正在${hz} • ${hz}了 • 没${hz}`,
        usage: 'Biến đổi thì và thể hoàn thành trong giao tiếp tự nhiên.',
        patternVi: `Phủ định việc đã làm dùng "没(有)${hz}" (KHÔNG giữ "了").`,
        sampleZh: isNeg
          ? `太好了，这次幸亏没有${hz}！`
          : `昨天我已经试着${hz}过了，感觉收获很大。`,
        samplePy: isNeg
          ? `Tài hǎo le, zhè cì xìngkuī méiyǒu ${cleanPinyin}!`
          : `Zuótiān wǒ yǐjīng shìzhe ${cleanPinyin} guò le, gǎnjué shōuhuò hěn dà.`,
        sampleVi: isNeg
          ? `May quá, lần này thật may là không bị ${meanVi}!`
          : `Hôm qua mình đã thử ${meanVi} rồi, thấy thu hoạch được rất nhiều.`,
        pitfall: `Khi phủ định việc đã làm dùng "没有${hz}" và BỎ chữ "了" ở sau.`
      },
      {
        id: 'zh_s3',
        title: '3. Câu hỏi & Rủ rê (吗 / 怎么样 / 一起...吧)',
        formula: `你${hz}吗？ / 一起${hz}吧！`,
        usage: 'Đặt câu hỏi Yes/No hoặc đề nghị nhẹ nhàng.',
        patternVi: 'Thêm 吗 cuối câu để hỏi, thêm 吧 cuối câu để đề nghị nhẹ nhàng.',
        sampleZh: `如果遇到朋友，你会怎么用“${hz}”来表达“${meanVi}”呢？`,
        samplePy: `Rúguǒ yùdào péngyou, nǐ huì zěnme yòng "${cleanPinyin}" lái biǎodá ne?`,
        sampleVi: `Khi trò chuyện với bạn bè, bạn sẽ dùng từ "${hz}" (${meanVi}) trong câu như thế nào?`,
        pitfall: 'Chú ý đặt 好吗 (hǎo ma) sau mệnh đề đề xuất để thể hiện sự lịch sự.'
      }
    ];
  }

  if (role === 'idiom') {
    const polarity = classifyIdiomPolarity(hz);
    const s1 = polarity === 'positive'
      ? {
          zh: `我们要发扬“${hz}”的美好精神，继续加油！`,
          py: `Wǒmen yào fāyáng "${cleanPinyin}" de měihǎo jīngshén, jìxù jiāyóu!`,
          vi: `Chúng mình hãy phát huy tinh thần tốt đẹp "${hz}" (${meanVi}), tiếp tục cố gắng nhé!`
        }
      : polarity === 'cautionary'
        ? {
            zh: `大家一定要吸取经验，千万别“${hz}”。`,
            py: `Dàjiā yídìng yào xīqǔ jīngyàn, qiānwàn bié "${cleanPinyin}".`,
            vi: `Mọi người nhất định phải rút kinh nghiệm, đừng bao giờ "${hz}" (${meanVi}).`
          }
        : {
            zh: `用“${hz}”来概括这个现象既生动又准确！`,
            py: `Yòng "${cleanPinyin}" lái gàikuò zhège xiànxiàng jì shēngdòng yòu zhǔnquè!`,
            vi: `Dùng "${hz}" (${meanVi}) để khái quát hiện tượng này vừa sinh động vừa chuẩn xác!`
          };
    return [
      {
        id: 'zh_s1',
        title: '1. Thành ngữ dùng đúng sắc thái khen / khuyên / chê (成语)',
        formula: `主语 + “${hz}” / “${hz}” + 的 + 名词`,
        usage: 'Nâng tầm bài nói HSK 3–6 và viết văn miêu tả sinh động.',
        patternVi: `Dùng nguyên khối "${hz}" (${meanVi}), giữ đúng sắc thái ${polarity === 'positive' ? 'tích cực/chúc mừng' : polarity === 'cautionary' ? 'khuyên răn/cảnh tỉnh' : 'miêu tả trung tính'}.`,
        sampleZh: s1.zh,
        samplePy: s1.py,
        sampleVi: s1.vi,
        pitfall: 'Hiểu đúng nghĩa bóng và sắc thái khen/chê của thành ngữ trước khi đặt câu.'
      },
      {
        id: 'zh_s2',
        title: '2. Đưa vào bối cảnh giao tiếp tự nhiên',
        formula: `用“${hz}”来形容...`,
        usage: 'Dùng trong kể chuyện, chúc mừng, viết luận và thuyết trình.',
        patternVi: `Mở đầu bằng bối cảnh rồi chốt lại ý nghĩa bằng "${hz}".`,
        sampleZh: `用“${hz}”来形容这种情况再合适不过了。`,
        samplePy: `Yòng "${cleanPinyin}" lái xíngróng zhè zhǒng qíngkuàng zài héshì búguò le.`,
        sampleVi: `Dùng "${hz}" (${meanVi}) để miêu tả tình huống này thật quá hợp lý.`,
        pitfall: 'Thành ngữ đã mang nghĩa hàm súc, không cần lặp từ thừa cùng nghĩa ngay sát bên.'
      },
      {
        id: 'zh_s3',
        title: '3. Nhịp đọc 2–2 & Khắc sâu âm Hán–Việt',
        formula: `理解“${hz}”的典故与汉越音`,
        usage: 'Liên hệ câu chuyện điển tích & âm Hán–Việt để nhớ vĩnh viễn.',
        patternVi: `Đọc theo nhịp 2–2 gọn gàng để nhớ nhanh âm Hán–Việt "${entry?.hanViet || hz}".`,
        sampleZh: `听完典故以后，我一下子就记住了“${hz}”。`,
        samplePy: `Tīngwán diǎngù yǐhòu, wǒ yíxiàzi jiù jìzhù le "${cleanPinyin}".`,
        sampleVi: `Sau khi nghe điển tích xong, mình nhớ ngay thành ngữ "${hz}" (${meanVi}).`,
        pitfall: 'Không tự ý đổi thứ tự hay tách rời các chữ trong thành ngữ.'
      }
    ];
  }

  const isNoun = role === 'noun' || role === 'noun_adj';
  const sub = isNoun ? classifyNounSubtype(entry, hz, meanVi, mw) : 'other';
  const s2 = (() => {
    if (!isNoun) {
      return { zh: `在日常汉语会话里，“${hz}”非常实用。`, py: `Zài rìcháng Hànyǔ huìhuà lǐ, "${cleanPinyin}" fēicháng shíyòng.`, vi: `Trong hội thoại tiếng Trung hằng ngày, "${hz}" (${meanVi}) vô cùng thiết thực.` };
    }
    const bareColor = meanVi.replace(/^màu\s+/i, '');
    switch (sub) {
      case 'person':
        return { zh: `这${mw}${hz}非常温柔、友善！`, py: `Zhè ${mwPinyin} ${cleanPinyin} fēicháng wēnróu, yǒushàn!`, vi: `${meanVi} này vô cùng dịu dàng và thân thiện!` };
      case 'animal':
        return { zh: `画册里有一${mw}非常可爱的${hz}！`, py: `Huàcè lǐ yǒu ${yiPy} ${mwPinyin} fēicháng kě'ài de ${cleanPinyin}!`, vi: `Trong sách tranh có một ${meanVi} vô cùng dễ thương!` };
      case 'food':
        return { zh: `这${mw}${hz}闻起来真香，真想尝一口！`, py: `Zhè ${mwPinyin} ${cleanPinyin} wénqǐlái zhēn xiāng, zhēn xiǎng cháng yì kǒu!`, vi: `${meanVi} này thơm quá, thật muốn nếm thử một miếng!` };
      case 'drink':
        return { zh: `我点了一${mw}好喝的${hz}。`, py: `Wǒ diǎn le ${yiPy} ${mwPinyin} hǎohē de ${cleanPinyin}.`, vi: `Mình gọi một ly ${meanVi} thật ngon.` };
      case 'clothing':
        return { zh: `这${mw}${hz}既好看又舒服！`, py: `Zhè ${mwPinyin} ${cleanPinyin} jì hǎokàn yòu shūfu!`, vi: `${meanVi} này vừa đẹp vừa thoải mái!` };
      case 'place':
        return { zh: `我们学校附近有一${mw}干净的${hz}。`, py: `Wǒmen xuéxiào fùjìn yǒu ${yiPy} ${mwPinyin} gānjìng de ${cleanPinyin}.`, vi: `Gần trường mình có một ${meanVi} rất sạch đẹp.` };
      case 'vehicle':
        return { zh: `这${mw}${hz}跑得又快又稳！`, py: `Zhè ${mwPinyin} ${cleanPinyin} pǎo de yòu kuài yòu wěn!`, vi: `${meanVi} này chạy vừa nhanh vừa êm!` };
      case 'nature':
        return { zh: `大自然里的${hz}真是太迷人了！`, py: `Dàzìrán lǐ de ${cleanPinyin} zhēnshì tài mírén le!`, vi: `${meanVi} trong thiên nhiên thật sự quá tuyệt đẹp!` };
      case 'color':
        return { zh: `我最喜欢用${hz}来画画。`, py: `Wǒ zuì xǐhuan yòng ${cleanPinyin} lái huàhuà.`, vi: `Mình thích nhất dùng màu ${bareColor} để vẽ tranh.` };
      case 'small_object':
        return { zh: `桌子上放着一${mw}漂亮的${hz}。`, py: `Zhuōzi shàng fàngzhe ${yiPy} ${mwPinyin} piàoliang de ${cleanPinyin}.`, vi: `Trên bàn đang đặt một ${meanVi} thật đẹp.` };
      case 'festival':
        return { zh: `大家都很期待热闹的${hz}！`, py: `Dàjiā dōu hěn qīdài rènào de ${cleanPinyin}!`, vi: `Mọi người đều rất mong chờ dịp ${meanVi} rộn ràng!` };
      default:
        return { zh: `在生活和学习中，“${hz}”是一个很重要的词。`, py: `Zài shēnghuó hé xuéxí zhōng, "${cleanPinyin}" shì yí gè hěn zhòngyào de cí.`, vi: `Trong cuộc sống và học tập, "${hz}" (${meanVi}) là một từ rất quan trọng.` };
    }
  })();

  const countable = ['small_object', 'animal', 'food', 'drink', 'clothing', 'vehicle', 'place', 'person'].includes(sub);
  return [
    {
      id: 'zh_s1',
      title: countable ? `1. Danh từ + Lượng từ chuẩn (一${mw}${hz})` : `1. Mẫu câu ứng dụng chuẩn cho “${hz}”`,
      formula: countable ? `这 / 那 / 一 + ${mw} + ${hz}` : `主语 + ... + ${hz} + ...`,
      usage: countable ? 'Gọi tên sự vật kèm lượng từ và biến điệu 一 chính xác.' : 'Vận dụng từ vào câu giao tiếp hằng ngày.',
      patternVi: countable
        ? `Khi đếm hoặc chỉ định (này/kia), đặt lượng từ "${mw}" trước "${hz}". Chú ý biến điệu: 一${mw} đọc "${yiPy} ${mwPinyin}".`
        : `Giữ đúng vị trí ngữ pháp của từ loại ${entry?.pos || 'cơ bản'} trong câu.`,
      sampleZh: entry?.exampleZh || `我们今天学会了“${hz}”。`,
      samplePy: entry?.examplePinyin || `Wǒmen jīntiān xuéhuì le "${cleanPinyin}".`,
      sampleVi: entry?.exampleVi || `Hôm nay chúng mình đã học thuộc từ "${hz}" (${meanVi}).`,
      pitfall: countable
        ? `Với số 2 khi đếm dùng 两${mw}${hz} (liǎng ${mwPinyin}...), không dùng 二!`
        : (entry?.usageNote || 'Kiểm tra kỹ thanh điệu khi đọc liền trong câu.')
    },
    {
      id: 'zh_s2',
      title: '2. Câu mô tả & tình huống thực tế (有 • 是 • 很)',
      formula: countable ? `这${mw}${hz} • 一${mw}可爱的${hz}` : `在生活中认识“${hz}”`,
      usage: 'Đặt từ đúng ngữ cảnh tự nhiên (người, vật, đồ ăn, địa điểm, khái niệm).',
      patternVi: 'Dùng 有 (có), 是 (là), 在 (ở tại) phù hợp với bản chất của danh từ.',
      sampleZh: s2.zh,
      samplePy: s2.py,
      sampleVi: s2.vi,
      pitfall: 'Nhớ phủ định của 有 (yǒu) là 没有 (méiyǒu), KHÔNG dùng 不有!'
    },
    {
      id: 'zh_s3',
      title: '3. Câu hỏi HSK & Câu phức nguyên nhân (吗 / 因为...所以)',
      formula: `你知道“${hz}”怎么读吗？ • 因为...，所以...`,
      usage: 'Phản xạ hỏi đáp nhanh và nối mệnh đề giải thích trong HSK 2–6.',
      patternVi: 'Đặt câu hỏi 吗 cuối câu hoặc ghép cặp Vì... nên... (因为...所以...).',
      sampleZh: `因为认真练习了“${hz}”，所以我记得很牢。`,
      samplePy: `Yīnwèi rènzhēn liànxí le "${cleanPinyin}", suǒyǐ wǒ jìde hěn láo.`,
      sampleVi: `Vì đã luyện tập kỹ từ "${hz}" (${meanVi}), nên mình nhớ rất chắc.`,
      pitfall: 'Trong tiếng Trung dùng cặp "因为...所以..." đi cùng nhau là hoàn toàn chuẩn mực!'
    }
  ];
}

function makeZhEx(num, stage, tag, pattern, zh, pinyin, vi) {
  return {
    num,
    stage,
    tag,
    pattern,
    zh,
    pinyin,
    viPhonetic: convertPinyinSentenceToVi(pinyin),
    vi
  };
}

function buildChinese20Examples(entry, role, hz, py, meanVi, { mw, mwPinyin }) {
  const cleanPinyin = String(py || '').split('/')[0].trim();
  const yiPy = getYiSandhiPinyin(mwPinyin);
  const baseZh = entry?.exampleZh || `我们今天一起学习“${hz}”。`;
  const basePy = entry?.examplePinyin || `Wǒmen jīntiān yìqǐ xuéxí "${cleanPinyin}".`;
  const baseVi = entry?.exampleVi || `Hôm nay chúng mình cùng học từ "${hz}" (${meanVi}).`;

  const isNounLike = role === 'noun' || role === 'noun_adj';
  const sub = isNounLike ? classifyNounSubtype(entry, hz, meanVi, mw) : 'other';
  const countable = ['small_object', 'animal', 'food', 'drink', 'clothing', 'vehicle', 'place', 'person'].includes(sub);
  const bareColor = meanVi.replace(/^màu\s+/i, '');
  const sep = role === 'separable_verb' ? splitSeparablePinyin(hz, cleanPinyin) : null;
  const polarity = role === 'idiom' ? classifyIdiomPolarity(hz) : 'neutral';
  const isNegVerb = (role === 'verb' || role === 'separable_verb') && isNegativeOrInvoluntaryVerb(hz, meanVi);
  const adjKind = role === 'adjective' ? classifyAdjectiveSubtype(hz, meanVi) : 'positive';
  const isWeatherVerb = /下雨|下雪|刮风/.test(hz);

  // Context-accurate slot #2 (Identification / Real-life sight)
  const ex2 = (() => {
    if (sub === 'animal') return [`看！图片里是一${mw}可爱的${hz}！`, `Kàn! Túpiàn lǐ shì ${yiPy} ${mwPinyin} kě'ài de ${cleanPinyin}!`, `Nhìn kìa! Trong ảnh là một ${meanVi} thật dễ thương!`];
    if (sub === 'food') return [`今天桌上有香喷喷的${hz}，好开心！`, `Jīntiān zhuō shàng yǒu xiāngpēnpēn de ${cleanPinyin}, hǎo kāixīn!`, `Hôm nay trên bàn có món ${meanVi} thơm phức, vui quá!`];
    if (sub === 'drink') return [`口渴了，来一${mw}${hz}吧！`, `Kǒukě le, lái ${yiPy} ${mwPinyin} ${cleanPinyin} ba!`, `Khát rồi, làm một ly ${meanVi} nhé!`];
    if (sub === 'person') return [`这是我最尊敬的${hz}。`, `Zhè shì wǒ zuì zūnjìng de ${cleanPinyin}.`, `Đây là ${meanVi} mà mình quý mến nhất.`];
    if (sub === 'color') return [`这条丝带是漂亮的${hz}！`, `Zhè tiáo sīdài shì piàoliang de ${cleanPinyin}!`, `Dải ruy-băng này có màu ${bareColor} thật đẹp!`];
    if (sub === 'place') {
      const isSeriousPlace = /医院|诊所|警察|派出所|监狱|厕所|洗手间|银行|邮局|车站|机场|海关/.test(hz);
      return isSeriousPlace
        ? [`请问，去那${mw}${hz}怎么走？`, `Qǐngwèn, qù nà ${mwPinyin} ${cleanPinyin} zěnme zǒu?`, `Xin hỏi, đến ${meanVi} đó đi đường nào ạ?`]
        : [`周末我想去那${mw}${hz}逛一逛。`, `Zhōumò wǒ xiǎng qù nà ${mwPinyin} ${cleanPinyin} guàng yi guàng.`, `Cuối tuần mình muốn ghé thăm ${meanVi} đó dạo chơi.`];
    }
    if (sub === 'vehicle') return [`街上开过来一${mw}崭新的${hz}！`, `Jiēshàng kāiguòlái ${yiPy} ${mwPinyin} zhǎnxīn de ${cleanPinyin}!`, `Ngoài phố có một chiếc ${meanVi} mới tinh chạy tới!`];
    if (sub === 'clothing') return [`这${mw}${hz}的颜色真温柔！`, `Zhè ${mwPinyin} ${cleanPinyin} de yánsè zhēn wēnróu!`, `Màu của ${meanVi} này thật dịu dàng!`];
    if (sub === 'small_object') return [`请看，这是一${mw}新的${hz}。`, `Qǐng kàn, zhè shì ${yiPy} ${mwPinyin} xīn de ${cleanPinyin}.`, `Hãy nhìn xem, đây là một ${meanVi} mới.`];
    if (sub === 'nature') return [`小朋友们正高兴地欣赏美丽的${hz}。`, `Xiǎopéngyoumen zhèng gāoxìng de xīnshǎng měilì de ${cleanPinyin}.`, `Các bạn nhỏ đang vui vẻ ngắm nhìn ${meanVi} tuyệt đẹp.`];
    if (sub === 'festival') return [`一到${hz}，大街小巷就热闹极了！`, `Yí dào ${cleanPinyin}, dàjiē-xiǎoxiàng jiù rènào jíle!`, `Hễ đến ${meanVi}, khắp phố phường lại rộn ràng hẳn lên!`];
    if (role === 'greeting') return [`见到好朋友，要笑着说一声“${hz}”！`, `Jiàndào hǎo péngyou, yào xiào zhe shuō yì shēng "${cleanPinyin}"!`, `Gặp bạn thân, nhớ mỉm cười nói một câu "${hz}" (${meanVi}) nhé!`];
    if (role === 'idiom') {
      return polarity === 'positive'
        ? [`“${hz}”是一句充满正能量的好话！`, `"${cleanPinyin}" shì yí jù chōngmǎn zhèng néngliàng de hǎohuà!`, `"${hz}" (${meanVi}) là một câu nói tràn đầy năng lượng tích cực!`]
        : polarity === 'cautionary'
          ? [`“${hz}”提醒我们做事要踏实认真。`, `"${cleanPinyin}" tíxǐng wǒmen zuòshì yào tāshi rènzhēn.`, `"${hz}" (${meanVi}) nhắc nhở chúng ta làm việc phải cẩn thận, thực tế.`]
          : [`“${hz}”的意思是“${meanVi}”，非常形象！`, `"${cleanPinyin}" de yìsi shì "${meanVi}", fēicháng xíngxiàng!`, `"${hz}" có nghĩa là "${meanVi}", vô cùng giàu hình ảnh!`];
    }
    if (role === 'adjective') {
      return adjKind === 'positive'
        ? [`哇，这个画面看起来真${hz}！`, `Wa, zhège huàmiàn kànqǐlái zhēn ${cleanPinyin}!`, `Oa, khung cảnh này trông thật ${meanVi}!`]
        : [`“${hz}”用来形容“${meanVi}”的状态。`, `"${cleanPinyin}" yònglái xíngróng "${meanVi}" de zhuàngtài.`, `"${hz}" được dùng để miêu tả trạng thái "${meanVi}".`];
    }
    return [`“${hz}”的意思是“${meanVi}”，很好记！`, `"${cleanPinyin}" de yìsi shì "${meanVi}", hěn hǎo jì!`, `"${hz}" có nghĩa là "${meanVi}", rất dễ nhớ!`];
  })();

  // Context-accurate slot #6 (Grammar highlight: separable / classifier / tone-safe)
  const ex6 = (() => {
    if (sep) {
      const learner = getActiveLearnerIdentity();
      const viActor = learner.hasRealUser ? learner.shortName : 'mình';
      return [
        `刚刚${isWeatherVerb ? '外面' : '我'}${sep.vZh}了一次${sep.oZh}。`,
        `Gānggāng ${isWeatherVerb ? 'wàimiàn' : 'wǒ'} ${sep.vPy} le yí cì ${sep.oPy}.`,
        isWeatherVerb ? `Vừa nãy bên ngoài đã ${meanVi} một trận.` : `Vừa nãy ${viActor} đã ${meanVi} một lần rồi.`
      ];
    }
    if (sub === 'small_object') {
      return [`书桌上有两${mw}${hz}，左边那${mw}是我的。`, `Shūzhuō shàng yǒu liǎng ${mwPinyin} ${cleanPinyin}, zuǒbian nà ${mwPinyin} shì wǒ de.`, `Trên bàn học có hai ${meanVi}, cái bên trái là của mình.`];
    }
    if (sub === 'animal') {
      return [`草地上有两${mw}活泼的${hz}在一起玩！`, `Cǎodì shàng yǒu liǎng ${mwPinyin} huópō de ${cleanPinyin} zài yìqǐ wán!`, `Trên bãi cỏ có hai ${meanVi} lanh lợi đang chơi cùng nhau!`];
    }
    if (sub === 'food' || sub === 'drink') {
      return [`妈妈给我们买了两${mw}${hz}！`, `Māma gěi wǒmen mǎi le liǎng ${mwPinyin} ${cleanPinyin}!`, `Mẹ đã mua cho chúng mình hai ${meanVi}!`];
    }
    if (sub === 'clothing') {
      return [`衣柜里挂着两${mw}干净的${hz}。`, `Yīguì lǐ guà zhe liǎng ${mwPinyin} gānjìng de ${cleanPinyin}.`, `Trong tủ quần áo có hai ${meanVi} sạch sẽ.`];
    }
    if (sub === 'person') {
      return [`这是大家都很喜欢的这${mw}${hz}。`, `Zhè shì dàjiā dōu hěn xǐhuan de zhè ${mwPinyin} ${cleanPinyin}.`, `Đây là ${meanVi} mà mọi người đều rất yêu quý.`];
    }
    if (sub === 'place') {
      return [`这座城市里有两${mw}很有名的${hz}。`, `Zhè zuò chéngshì lǐ yǒu liǎng ${mwPinyin} hěn yǒumíng de ${cleanPinyin}.`, `Trong thành phố này có hai ${meanVi} rất nổi tiếng.`];
    }
    if (sub === 'vehicle') {
      return [`车站旁边停着两${mw}${hz}。`, `Chēzhàn pángbiān tíng zhe liǎng ${mwPinyin} ${cleanPinyin}.`, `Bên cạnh bến có hai ${meanVi} đang dừng đỗ.`];
    }
    if (countable) {
      return [`这里一共有一${mw}${hz}，旁边还有一${mw}。`, `Zhèlǐ yígòng yǒu ${yiPy} ${mwPinyin} ${cleanPinyin}, pángbiān hái yǒu ${yiPy} ${mwPinyin}.`, `Ở đây có một ${meanVi}, bên cạnh còn một chiếc nữa.`];
    }
    return [`在生活里，“${hz}”的用法非常自然又地道。`, `Zài shēnghuó lǐ, "${cleanPinyin}" de yòngfǎ fēicháng zìrán yòu dìdao.`, `Trong đời sống, cách dùng "${hz}" (${meanVi}) rất tự nhiên và chuẩn bản xứ.`];
  })();

  // Context-accurate slot #7 (In-progress / active)
  const ex7 = (() => {
    if (isWeatherVerb) return [`看窗外！现在正在${hz}呢。`, `Kàn chuāngwài! Xiànzài zhèngzài ${cleanPinyin} ne.`, `Nhìn ra ngoài cửa sổ kìa! Bây giờ trời đang ${meanVi} đấy.`];
    if ((role === 'verb' || role === 'separable_verb') && !isNegVerb && !/是|有|在|姓|叫/.test(hz)) {
      return [`看！同学们正在认真地${hz}呢。`, `Kàn! Tóngxuémen zhèngzài rènzhēn de ${cleanPinyin} ne.`, `Nhìn kìa! Các bạn đang chăm chú ${meanVi} đấy.`];
    }
    if (sub === 'color') return [`我把小星星涂成了闪亮的${hz}！`, `Wǒ bǎ xiǎo xīngxing túchéng le shǎnliàng de ${cleanPinyin}!`, `Mình tô ngôi sao nhỏ thành màu ${bareColor} lấp lánh!`];
    if (sub === 'food') return [`大家正围坐在一起品尝${hz}。`, `Dàjiā zhèng wéizuò zài yìqǐ pǐncháng ${cleanPinyin}.`, `Mọi người đang quây quần thưởng thức ${meanVi}.`];
    if (sub === 'drink') return [`姐姐正在慢慢喝着热乎乎的${hz}。`, `Jiějie zhèngzài mànmàn hē zhe rèhūhū de ${cleanPinyin}.`, `Chị gái đang nhâm nhi ${meanVi} ấm nóng.`];
    return [`我现在正在练习怎么把“${hz}”用在句子里。`, `Wǒ xiànzài zhèngzài liànxí zěnme bǎ "${cleanPinyin}" yòng zài jùzi lǐ.`, `Bây giờ mình đang luyện cách đặt từ "${hz}" (${meanVi}) vào trong câu.`];
  })();

  return [
    makeZhEx(1, 'basic', 'Câu gốc chuẩn HSK', 'Câu mẫu chính của hệ thống', baseZh, basePy, baseVi),
    makeZhEx(2, 'basic', 'Tình huống trực quan', countable ? `这 / 一${mw}...` : 'Ngữ cảnh đời thực', ex2[0], ex2[1], ex2[2]),
    makeZhEx(3, 'basic', 'Hỏi đáp cùng gia đình', '和家人自然交流',
      sub === 'food' || sub === 'drink'
        ? `妈妈，今天我们可以吃一点${hz}吗？`.replace('吃', sub === 'drink' ? '喝' : '吃')
        : `晚上我和妈妈一起读三遍“${hz}”。`,
      sub === 'food'
        ? `Māma, jīntiān wǒmen kěyǐ chī yìdiǎn ${cleanPinyin} ma?`
        : sub === 'drink'
          ? `Māma, jīntiān wǒmen kěyǐ hē yìdiǎn ${cleanPinyin} ma?`
          : `Wǎnshang wǒ hé māma yìqǐ dú sānbiàn "${cleanPinyin}".`,
      sub === 'food'
        ? `Mẹ ơi, hôm nay chúng mình có thể ăn một chút ${meanVi} không ạ?`
        : sub === 'drink'
          ? `Mẹ ơi, hôm nay chúng mình có thể uống một chút ${meanVi} không ạ?`
          : `Buổi tối mình cùng mẹ đọc to từ "${hz}" (${meanVi}) ba lần.`),
    makeZhEx(4, 'basic', 'Câu hỏi giao tiếp', '...吗？',
      sub === 'animal' || sub === 'food' || sub === 'drink' || sub === 'color' || sub === 'place'
        ? `你喜欢${hz}吗？我超级喜欢！`
        : `你听过或者用过“${hz}”这个词吗？`,
      sub === 'animal' || sub === 'food' || sub === 'drink' || sub === 'color' || sub === 'place'
        ? `Nǐ xǐhuan ${cleanPinyin} ma? Wǒ chāojí xǐhuan!`
        : `Nǐ tīngguò huòzhě yòngguò "${cleanPinyin}" zhège cí ma?`,
      sub === 'color'
        ? `Bạn có thích màu ${bareColor} không? Mình siêu thích luôn!`
        : sub === 'animal' || sub === 'food' || sub === 'drink' || sub === 'place'
          ? `Bạn có thích ${meanVi} không? Mình siêu thích luôn!`
          : `Bạn đã từng nghe hoặc dùng qua từ "${hz}" (${meanVi}) này chưa?`),
    makeZhEx(5, 'basic', 'Lưu ý thanh điệu', '声调提醒',
      `读“${hz}”的时候要注意：${entry?.tone || '声调'}哦！`,
      `Dú "${cleanPinyin}" de shíhou yào zhùyì shēngdiào o!`,
      `Khi đọc "${hz}" (${meanVi}) nhớ chú ý đúng thanh điệu (${entry?.tone || 'tứ thanh'}) nhé!`),

    makeZhEx(6, 'grammar', sep ? 'Tách từ ly hợp' : countable ? `Lượng từ chuẩn (${mw})` : 'Ứng dụng tự nhiên',
      sep ? 'V + 了 + 一次 + O' : countable ? `两${mw} / 这${mw} + N` : 'Câu mẫu chuẩn',
      ex6[0], ex6[1], ex6[2]),

    makeZhEx(7, 'grammar', 'Trạng thái Hiện tại', '正在...呢', ex7[0], ex7[1], ex7[2]),

    makeZhEx(8, 'grammar', 'Thể Hoàn Thành (了/过)', '已经 + V + 了',
      sub === 'place'
        ? `去年暑假我已经去过那${mw}${hz}了！`
        : `我昨天已经把“${hz}”记在生词本里了。`,
      sub === 'place'
        ? `Qùnián shǔjià wǒ yǐjīng qùguò nà ${mwPinyin} ${cleanPinyin} le!`
        : `Wǒ zuótiān yǐjīng bǎ "${cleanPinyin}" jì zài shēngcíběn lǐ le.`,
      sub === 'place'
        ? `Kỳ nghỉ hè năm ngoái mình đã từng đến ${meanVi} đó rồi!`
        : `Hôm qua mình đã ghi chép từ "${hz}" (${meanVi}) vào sổ từ vựng rồi.`),

    makeZhEx(9, 'grammar', 'Dự định Tương lai', '明天 / 想 + V',
      sub === 'food' || sub === 'drink'
        ? `下次聚会，我想请好朋友一起分享${hz}！`
        : `明天早上，我想用“${hz}”造三个好句子。`,
      sub === 'food' || sub === 'drink'
        ? `Xiàcì jùhuì, wǒ xiǎng qǐng hǎo péngyou yìqǐ fēnxiǎng ${cleanPinyin}!`
        : `Míngtiān zǎoshang, wǒ xiǎng yòng "${cleanPinyin}" zào sān gè hǎo jùzi.`,
      sub === 'food' || sub === 'drink'
        ? `Lần gặp mặt tới, mình muốn mời bạn thân cùng thưởng thức ${meanVi}!`
        : `Sáng mai, mình muốn dùng từ "${hz}" để đặt ba câu thật hay.`),

    makeZhEx(10, 'grammar', 'Khích lệ / Đề nghị (吧)', '一起...吧！',
      `我们一起来练习读和写“${hz}”吧！`,
      `Wǒmen yìqǐ lái liànxí dú hé xiě "${cleanPinyin}" ba!`,
      `Chúng mình hãy cùng nhau luyện đọc và tập viết chữ "${hz}" nhé!`),

    makeZhEx(11, 'daily', 'Góc nhỏ ở nhà', '在家里分享',
      sub === 'animal'
        ? `我想把这${mw}可爱的${hz}画在笔记本封面上。`
        : `在家里，我经常跟爸爸分享新学的“${hz}”。`,
      sub === 'animal'
        ? `Wǒ xiǎng bǎ zhè ${mwPinyin} kě'ài de ${cleanPinyin} huà zài bǐjìběn fēngmiàn shàng.`
        : `Zài jiālǐ, wǒ jīngcháng gēn bàba fēnxiǎng xīn xué de "${cleanPinyin}".`,
      sub === 'animal'
        ? `Mình muốn vẽ ${meanVi} đáng yêu này lên bìa quyển vở.`
        : `Ở nhà, mình thường xuyên chia sẻ với bố từ mới "${hz}" (${meanVi}) vừa học.`),

    makeZhEx(12, 'daily', 'Trên lớp học', '在课堂上',
      `上中文课时，老师让我们用“${hz}”说一句话。`,
      `Shàng Zhōngwén kè shí, lǎoshī ràng wǒmen yòng "${cleanPinyin}" shuō yí jù huà.`,
      `Trong giờ tiếng Trung, cô giáo mời cả lớp đặt một câu với từ "${hz}" (${meanVi}).`),

    makeZhEx(13, 'daily', 'Hội thoại Bạn bè', '跟好朋友聊天',
      `我的好朋友一听就明白了“${hz}”的意思！`,
      `Wǒ de hǎo péngyou yì tīng jiù míngbai le "${cleanPinyin}" de yìsi!`,
      `Bạn thân của mình vừa nghe một phát đã hiểu ngay nghĩa của "${hz}" (${meanVi})!`),

    makeZhEx(14, 'daily', 'Tập viết từng nét', '按笔顺描红',
      `“${hz}”一共${entry?.strokes || 6}画，我按笔顺一笔一画认真写。`,
      `"${cleanPinyin}" yígòng ${entry?.strokes || 6} huà, wǒ àn bǐshùn yìbǐ-yíhuà rènzhēn xiě.`,
      `Chữ "${hz}" có ${entry?.strokes || 6} nét, mình nắn nót viết từng nét theo đúng bút thuận.`),

    makeZhEx(15, 'daily', 'Ghi nhớ Âm Hán–Việt', '汉越音联想',
      `记住它的汉越音“${entry?.hanViet || hz}”，学习“${hz}”会更快！`,
      `Jìzhù tā de Hànyuèyīn, xuéxí "${cleanPinyin}" huì gèng kuài!`,
      `Nhớ âm Hán–Việt "${entry?.hanViet || hz}" sẽ giúp bạn thuộc "${hz}" (${meanVi}) nhanh hơn nhiều!`),

    makeZhEx(16, 'advanced', 'Câu phức Nhân – Quả', '因为...，所以...',
      `因为我理解了“${hz}”的意思和用法，所以我马上会用了。`,
      `Yīnwèi wǒ lǐjiě le "${cleanPinyin}" de yìsi hé yòngfǎ, suǒyǐ wǒ mǎshàng huì yòng le.`,
      `Vì mình đã hiểu rõ nghĩa và cách dùng của "${hz}" (${meanVi}), nên biết áp dụng ngay lập tức.`),

    makeZhEx(17, 'advanced', 'Câu Điều Kiện', '如果...，就...',
      `如果你能自然地用好“${hz}”，你的中文表达会更地道。`,
      `Rúguǒ nǐ néng zìrán de yònghǎo "${cleanPinyin}", nǐ de Zhōngwén biǎodá huì gèng dìdao.`,
      `Nếu bạn dùng thành thạo từ "${hz}", cách diễn đạt tiếng Trung của bạn sẽ tự nhiên chuẩn bản xứ hơn.`),

    makeZhEx(18, 'advanced', 'Chiết tự & Bộ thủ', '偏旁部首分析',
      `观察“${hz}”的偏旁和结构，汉字一点也不难记。`,
      `Guānchá "${cleanPinyin}" de piānpáng hé jiégòu, Hànzì yìdiǎn yě bù nán jì.`,
      `Quan sát kỹ bộ thủ (${entry?.radical || 'bộ chữ'}) và kết cấu của "${hz}", nhớ chữ Hán chẳng khó chút nào.`),

    makeZhEx(19, 'advanced', 'So sánh song ngữ', '中越英对照',
      entry?.enWord
        ? `“${hz}”在越南语里是“${meanVi}”，英语是“${entry.enWord}”。`
        : `对我来说，掌握“${hz}”对日常交流和考HSK都很有帮助。`,
      entry?.enWord
        ? `"${cleanPinyin}" zài Yuènányǔ lǐ shì "${meanVi}".`
        : `Duì wǒ láishuō, zhǎngwò "${cleanPinyin}" duì rìcháng jiāoliú hé kǎo HSK dōu hěn yǒu bāngzhù.`,
      entry?.enWord
        ? `"${hz}" trong tiếng Việt nghĩa là "${meanVi}", còn tiếng Anh là "${entry.enWord}".`
        : `Đối với mình, nắm chắc "${hz}" (${meanVi}) giúp ích rất lớn cho cả giao tiếp lẫn thi HSK.`),

    makeZhEx(20, 'advanced', 'Tiến bộ mỗi ngày', '越来越好',
      `每天在对话里多用几遍“${hz}”，我们的语感会越来越棒！`,
      `Měitiān zài duìhuà lǐ duō yòng jǐ biàn "${cleanPinyin}", wǒmen de yǔgǎn huì yuèláiyuè bàng!`,
      `Mỗi ngày dùng lại vài lượt từ "${hz}" (${meanVi}) trong hội thoại, cảm giác ngôn ngữ sẽ ngày càng đỉnh!`)
  ];
}

/**
 * Generates and caches the full 20-example + grammar structure study pack for ANY Chinese word.
 */
export function getChineseDeepVocabBundle(entry) {
  if (!entry || (!entry.hanzi && !entry.hanziClean)) return null;
  ensureZhDeepLifecycle();
  markSubsystemActive('zh_deep_examples_cache');

  const hz = String(entry.hanziClean || entry.hanzi || '').split('/')[0].trim();
  const activeLearner = getActiveLearnerIdentity();
  const cacheKey = `${entry.id || ''}_${hz}_${entry.hsk || 1}_${activeLearner.hasRealUser ? activeLearner.shortName : 'guest'}`;
  if (ZH_DEEP_CACHE.has(cacheKey)) {
    return ZH_DEEP_CACHE.get(cacheKey);
  }

  const py = String(entry.pinyin || '').trim();
  const role = classifyChinesePos(entry);
  const meanVi = cleanViMeaning(entry.meaning);
  const mwInfo = extractMeasureWord(entry.measureWord);
  const yiPy = getYiSandhiPinyin(mwInfo.mwPinyin);

  const morphology = buildChineseMorphology(entry, role, hz, py, mwInfo);
  const structures = buildChineseStructures(entry, role, hz, py, meanVi, mwInfo);
  const examples20 = buildChinese20Examples(entry, role, hz, py, meanVi, mwInfo);

  const collocations = (() => {
    const cleanPinyin = py.split('/')[0].trim();
    if (role === 'noun' || role === 'noun_adj') {
      return [
        `一${mwInfo.mw}${hz} (${yiPy} ${mwInfo.mwPinyin} ${cleanPinyin})`,
        `这${mwInfo.mw}${hz} (zhè ${mwInfo.mwPinyin} ${cleanPinyin})`,
        `两${mwInfo.mw}${hz} (liǎng ${mwInfo.mwPinyin} ${cleanPinyin})`,
        `有${hz} (có ${meanVi})`
      ];
    }
    if (role === 'separable_verb') {
      const chars = Array.from(hz);
      const splitEx = chars.length >= 2 ? `${chars[0]}了一下${chars.slice(1).join('')}` : `${hz}一下`;
      return [`正在${hz}`, splitEx, `没${hz}`, `想${hz}`];
    }
    if (role === 'verb' || role === 'modal_verb') {
      return [`正在${hz}`, `想${hz} / 要${hz}`, `${hz}了 / 没${hz}`, `${hz}一下`];
    }
    if (role === 'adjective') {
      return [`很${hz}`, `非常${hz}`, `${hz}的...`, `越来越${hz}`];
    }
    return [hz, `${hz} (${entry.pinyin || ''})`, entry.hanViet || hz, entry.measureWord || `Học từ ${hz}`].filter(Boolean);
  })();

  const bundle = {
    lang: 'zh',
    word: hz,
    traditional: entry.traditional || hz,
    pinyin: py,
    hanViet: entry.hanViet || '',
    viPhonetic: entry.viPhonetic || '',
    meaning: entry.meaning || meanVi,
    posTitle: entry.pos || 'Từ Vựng Chuẩn HSK',
    toneGuide: entry.tone || '',
    radicalGuide: entry.radical || '',
    strokes: entry.strokes || 0,
    measureWord: entry.measureWord || '',
    usageSummary:
      entry.usageNote ||
      `Từ "${hz}" (${py} • ${meanVi}) thuộc ${entry.pos || 'từ cốt lõi'} cấp HSK ${entry.hsk || 1}. Xem đủ cấu trúc ngữ pháp và luyện đọc 20 câu ví dụ đa bối cảnh bên dưới!`,
    morphology,
    collocations,
    structures,
    examples20,
    academicProfile: buildChineseAcademicProfile(entry, role, hz, py, meanVi, mwInfo)
  };

  setBoundedZhCache(cacheKey, bundle);
  return bundle;
}
