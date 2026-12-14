/**
 * chineseDeepVocabEngine.js
 * Generates 20 contextually accurate, level-graded Chinese examples (Hanzi + Pinyin + Vietnamese phonetic reading + Vietnamese meaning)
 * + comprehensive Chinese grammar structure guides (句型结构 & 语法解析) for 100% of all 2,310+ HSK 1-6 & 3.0 entries
 * with bounded LRU memory caching & auto-sleep lifecycle support.
 */

import { convertPinyinSentenceToVi } from './pinyinToVi.js';
import { registerSubsystem, markSubsystemActive } from '../services/resourceLifecycleManager.js';

const ZH_DEEP_CACHE = new Map();
let zhLifecycleRegistered = false;

function ensureZhDeepLifecycle() {
  if (zhLifecycleRegistered) return;
  zhLifecycleRegistered = true;
  registerSubsystem({
    id: 'zh_deep_examples_cache',
    name: 'Bộ Sinh 20 Ví Dụ & Cấu Trúc Tiếng Trung HSK',
    category: 'data',
    routeScope: ['chinese_dict', 'chinese_writing', 'zh_flip_game'],
    estMemoryMB: 2.5,
    canHibernate: true,
    initialState: 'active',
    onSleep: () => {
      ZH_DEEP_CACHE.clear();
    }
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
  项: 'xiàng', 份: 'fèn', 道: 'dào', 所: 'suǒ', 套: 'tào', 节: 'jié'
};

function extractMeasureWord(rawMeasureWord = '') {
  const txt = String(rawMeasureWord || '').trim();
  const leadingMatch = txt.match(/^([\u4e00-\u9fff]{1,2})\s*(?:\/|•|\||$)/);
  if (leadingMatch && CLASSIFIER_PINYIN_MAP[leadingMatch[1]]) {
    const ch = leadingMatch[1];
    return { mw: ch, mwPinyin: CLASSIFIER_PINYIN_MAP[ch] };
  }
  const oneMatch = txt.match(/一([\u4e00-\u9fff])/);
  if (oneMatch && CLASSIFIER_PINYIN_MAP[oneMatch[1]]) {
    const ch = oneMatch[1];
    return { mw: ch, mwPinyin: CLASSIFIER_PINYIN_MAP[ch] };
  }
  return { mw: '个', mwPinyin: 'gè' };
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
  if (/^助词|trợ từ/.test(pos)) return 'particle';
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

function cleanViMeaning(meaning) {
  return String(meaning || '')
    .replace(/\s*\([^)]*\)/g, '')
    .split(/[,;]/)[0]
    .trim() || 'từ này';
}

function buildChineseMorphology(entry, role, hz, py, { mw, mwPinyin }) {
  const base = [
    { label: 'Giản thể (简体)', value: hz },
    { label: 'Phồn thể (繁體)', value: entry?.traditional || hz },
    { label: 'Hán – Việt', value: entry?.hanViet || '—' },
    { label: 'Học viết HSK 3.0', value: entry?.hsk30Band === 7 ? 'Bậc 7–9' : `Bậc ${entry?.hsk30Band || entry?.hsk || 1}` }
  ];
  if (role === 'noun' || role === 'noun_adj') {
    base[3] = { label: 'Lượng từ chuẩn', value: `一${mw}${hz} (yī ${mwPinyin} ${py})` };
  } else if (role === 'separable_verb' && Array.from(hz).length === 2) {
    const [c1, c2] = Array.from(hz);
    base[3] = { label: 'Tách ly hợp', value: `${c1} + 了/一下 + ${c2}` };
  }
  return base;
}

function buildChineseStructures(entry, role, hz, py, meanVi, { mw, mwPinyin }) {
  const cleanPinyin = String(py || '').split('/')[0].trim();

  if (role === 'separable_verb') {
    const chars = Array.from(hz);
    const vPart = chars[0] || hz;
    const oPart = chars.slice(1).join('') || '';
    return [
      {
        id: 'zh_s1',
        title: '1. Đặc trưng Động từ Ly hợp (离合词) — Tách đôi để chèn thành phần',
        formula: `${vPart} + 了 / 过 / 一下 / Lượng từ + ${oPart || '宾语'}`,
        usage: 'Dùng khi thêm trạng thái đã làm (了), từng làm (过) hoặc số lượng vào hành động.',
        patternVi: `"${hz}" gồm động từ "${vPart}" + tân ngữ "${oPart}". Phải tách đôi khi thêm từ bổ trợ!`,
        sampleZh: `我们今天${vPart}了一次${oPart}，觉得非常开心！`,
        samplePy: `Wǒmen jīntiān ${cleanPinyin} le yí cì, juéde fēicháng kāixīn!`,
        sampleVi: `Hôm nay chúng mình đã ${meanVi} một lần, cảm thấy vô cùng vui!`,
        pitfall: `KHÔNG nói "${hz}他" (mang tân ngữ trực tiếp) hoặc "${hz}一会儿" sai trật tự — phải đặt tân ngữ/thời lượng ở giữa hoặc dùng giới từ 跟/给.`
      },
      {
        id: 'zh_s2',
        title: '2. Đang thực hiện & Mong muốn (正在 + V • 想 + V)',
        formula: `主语 + 正在 / 想 + ${hz}`,
        usage: 'Diễn đạt hành động đang diễn ra hoặc mong muốn thực hiện.',
        patternVi: `Đặt "正在" (đang) hoặc "想" (muốn) ngay trước "${hz}".`,
        sampleZh: `明英正在认真地${hz}呢。`,
        samplePy: `Míngyīng zhèngzài rènzhēn de ${cleanPinyin} ne.`,
        sampleVi: `Minh Anh đang chăm chú ${meanVi} đấy.`,
        pitfall: 'Nhớ ngữ khí từ "呢" (ne) ở cuối câu với cấu trúc "正在...呢" cho tự nhiên.'
      },
      {
        id: 'zh_s3',
        title: '3. Hỏi đáp tự nhiên & Rủ bạn cùng làm (一起 + V + 吧)',
        formula: `我们一起${hz}吧！ / 你喜欢${hz}吗？`,
        usage: 'Giao tiếp hàng ngày, mời bạn bè hoặc hỏi sở thích.',
        patternVi: 'Dùng "一起" (cùng nhau) + từ nối đề nghị "吧" (nhé) ở cuối câu.',
        sampleZh: `下课以后，我们一起${hz}吧！`,
        samplePy: `Xiàkè yǐhòu, wǒmen yìqǐ ${cleanPinyin} ba!`,
        sampleVi: `Sau khi tan học, chúng mình cùng nhau ${meanVi} nhé!`,
        pitfall: 'Tránh ghép thêm 吗 khi câu đã có 吧 hoặc đại từ nghi vấn.'
      }
    ];
  }

  if (role === 'adjective' || role === 'noun_adj') {
    return [
      {
        id: 'zh_s1',
        title: '1. Tính từ làm vị ngữ (主语 + 很 / 非常 + 形容词)',
        formula: `主语 + 很 / 真 / 非常 + ${hz}`,
        usage: 'Miêu tả tính chất, cảm xúc hoặc sắc thái của sự vật/người.',
        patternVi: `Trong tiếng Trung dùng "很 / 非常" đứng trước "${hz}", KHÔNG dùng "是".`,
        sampleZh: `这个新作品真的很${hz}！`,
        samplePy: `Zhège xīn zuòpǐn zhēnde hěn ${cleanPinyin}!`,
        sampleVi: `Tác phẩm mới này thật sự rất ${meanVi}!`,
        pitfall: `Lỗi kinh điển: KHÔNG nói "我是${hz}" hay "它是${hz}" khi chỉ miêu tả — hãy nói "我很${hz}" / "它很${hz}"!`
      },
      {
        id: 'zh_s2',
        title: '2. Tính từ làm định ngữ bổ nghĩa danh từ (形容词 + 的 + 名词)',
        formula: `${hz} + 的 + 名词`,
        usage: 'Đứng trước danh từ để miêu tả đặc điểm cụ thể.',
        patternVi: `Cấu trúc: "${hz}" + trợ từ kết cấu "的 (de)" + danh từ.`,
        sampleZh: `老师表扬了这个${hz}的回答。`,
        samplePy: `Lǎoshī biǎoyáng le zhège ${cleanPinyin} de huídá.`,
        sampleVi: `Cô giáo đã khen câu trả lời ${meanVi} này.`,
        pitfall: 'Với tính từ 2 âm tiết, thường phải có "的 (de)" ở giữa trước danh từ.'
      },
      {
        id: 'zh_s3',
        title: '3. So sánh & Biến đổi (越来越 + Adj • 比...更 + Adj)',
        formula: `越来越 + ${hz} • A 比 B 更 + ${hz}`,
        usage: 'Diễn tả sự tiến bộ từng ngày hoặc so sánh hai sự vật.',
        patternVi: `Ghép "越来越" (ngày càng...) hoặc "比" (so với...) trước "${hz}".`,
        sampleZh: `每天坚持练习，我们的表达越来越${hz}了。`,
        samplePy: `Měitiān jiānchí liànxí, wǒmen de biǎodá yuèláiyuè ${cleanPinyin} le.`,
        sampleVi: `Kiên trì luyện mỗi ngày, cách diễn đạt của chúng mình ngày càng ${meanVi} hơn rồi.`,
        pitfall: 'Trong câu so sánh dùng 比 (bǐ), KHÔNG đặt 很 trước tính từ (nói "比昨天好", không nói "比昨天很好").'
      }
    ];
  }

  if (role === 'verb' || role === 'modal_verb') {
    return [
      {
        id: 'zh_s1',
        title: '1. Trật tự câu cơ bản (主语 + 动词 + 宾语)',
        formula: `主语 + ${hz} (+ 宾语 / 一下)`,
        usage: 'Cấu trúc SVO chuẩn cho câu trần thuật hành động.',
        patternVi: `Đặt chủ ngữ ở đầu, theo sau là động từ "${hz}" (${meanVi}).`,
        sampleZh: `我们每天都认真地${hz}。`,
        samplePy: `Wǒmen měitiān dōu rènzhēn de ${cleanPinyin}.`,
        sampleVi: `Mỗi ngày chúng mình đều ${meanVi} một cách chăm chỉ.`,
        pitfall: 'Trạng ngữ chỉ thời gian/địa điểm (今天, 在学校) đặt TRƯỚC động từ trong tiếng Trung!'
      },
      {
        id: 'zh_s2',
        title: '2. Trạng thái Đang / Đã / Sẽ (正在 • 了 • 想/要)',
        formula: `正在${hz} • ${hz}了 • 想${hz} • 没${hz}`,
        usage: 'Biến đổi thì và thể hoàn thành trong giao tiếp tự nhiên.',
        patternVi: `Phủ định đã làm dùng "没(有)${hz}" (KHÔNG giữ "了"); muốn làm dùng "想/要${hz}".`,
        sampleZh: `我已经${hz}过了，现在可以休息一下。`,
        samplePy: `Wǒ yǐjīng ${cleanPinyin} guò le, xiànzài kěyǐ xiūxi yíxià.`,
        sampleVi: `Mình đã từng ${meanVi} rồi, giờ có thể nghỉ một chút.`,
        pitfall: `Khi phủ định việc đã làm dùng "没有${hz}" và BỎ chữ "了" ở sau.`
      },
      {
        id: 'zh_s3',
        title: '3. Câu hỏi & Rủ rê (吗 / 怎么样 / 一起...吧)',
        formula: `你常${hz}吗？ / 我们一起${hz}吧！`,
        usage: 'Đặt câu hỏi Yes/No hoặc rủ bạn thực hiện cùng.',
        patternVi: 'Thêm 吗 cuối câu để hỏi, thêm 吧 cuối câu để đề nghị nhẹ nhàng.',
        sampleZh: `周末我们一起去${hz}，好吗？`,
        samplePy: `Zhōumò wǒmen yìqǐ qù ${cleanPinyin}, hǎo ma?`,
        sampleVi: `Cuối tuần chúng mình cùng đi ${meanVi}, được không?`,
        pitfall: 'Chú ý đặt 好吗 (hǎo ma) sau mệnh đề đề xuất để thể hiện sự lịch sự.'
      }
    ];
  }

  if (role === 'idiom') {
    return [
      {
        id: 'zh_s1',
        title: '1. Thành ngữ 4 chữ dùng như vị ngữ / định ngữ (成语)',
        formula: `主语 + "${hz}" / "${hz}" + 的 + 名词`,
        usage: 'Nâng tầm bài nói HSK 5–6 và viết văn miêu tả sinh động.',
        patternVi: `Dùng nguyên khối 4 chữ "${hz}" (${meanVi}) mà không tách rời các chữ.`,
        sampleZh: `大家一定要吸取经验，千万别${hz}。`,
        samplePy: `Dàjiā yídìng yào xīqǔ jīngyàn, qiānwàn bié ${cleanPinyin}.`,
        sampleVi: `Mọi người nhất định phải rút kinh nghiệm, tuyệt đối đừng ${meanVi}.`,
        pitfall: 'Hiểu đúng nghĩa bóng và sắc thái khen/chê của thành ngữ trước khi đặt câu.'
      },
      {
        id: 'zh_s2',
        title: '2. Kết hợp lời khuyên & giải thích nguyên nhân',
        formula: `因为...，所以不要 / 应该 + "${hz}"`,
        usage: 'Dùng trong kể chuyện ngụ ngôn, viết luận và thuyết trình.',
        patternVi: `Mở đầu bằng bối cảnh rồi chốt lại ý nghĩa bằng thành ngữ "${hz}".`,
        sampleZh: `用“${hz}”这个成语来形容这种情况再合适不过了。`,
        samplePy: `Yòng "${cleanPinyin}" zhège chéngyǔ lái xíngróng zhège qíngkuàng zài héshì búguò le.`,
        sampleVi: `Dùng thành ngữ "${hz}" (${meanVi}) để miêu tả tình huống này thật quá hợp lý.`,
        pitfall: 'Thành ngữ đã mang nghĩa hàm súc, không cần lặp từ thừa cùng nghĩa ngay sát bên.'
      },
      {
        id: 'zh_s3',
        title: '3. Khắc sâu điển tích & Hán–Việt (典故与汉越音)',
        formula: `理解"${hz}"背后的故事 • 学以致用`,
        usage: 'Liên hệ câu chuyện lịch sử & âm Hán–Việt để nhớ vĩnh viễn.',
        patternVi: `Tách nghĩa từng chữ trong 4 chữ "${hz}" rồi tổng hợp thành bài học thực tế.`,
        sampleZh: `听完典故以后，我一下子就记住了“${hz}”。`,
        samplePy: `Tīngwán diǎngù yǐhòu, wǒ yíxiàzi jiù jìzhù le "${cleanPinyin}".`,
        sampleVi: `Sau khi nghe điển tích xong, mình nhớ ngay thành ngữ "${hz}" (${meanVi}).`,
        pitfall: 'Đọc liền mạch 4 chữ theo nhịp 2–2 giúp khẩu ngữ tự nhiên như người bản xứ.'
      }
    ];
  }

  // Default comprehensive structures for Nouns, Numbers, Time, Conjunctions, Adverbs, Greetings
  const isNoun = role === 'noun' || role === 'time_noun' || role === 'location_noun';
  return [
    {
      id: 'zh_s1',
      title: isNoun ? `1. Danh từ + Lượng từ chuẩn (一${mw}${hz})` : `1. Mẫu câu ứng dụng chuẩn cho "${hz}"`,
      formula: isNoun ? `这 / 那 / 一 + ${mw} + ${hz}` : `主语 + ... + ${hz} + ...`,
      usage: isNoun ? 'Gọi tên sự vật kèm lượng từ chính xác trong HSK.' : 'Vận dụng từ vào lời nói trực tiếp hàng ngày.',
      patternVi: isNoun
        ? `Khi đếm hoặc chỉ định (này/kia), đặt lượng từ "${mw}" trước "${hz}".`
        : `Giữ đúng vị trí ngữ pháp của từ loại ${entry?.pos || 'cơ bản'} trong câu.`,
      sampleZh: isNoun ? `请看这${mw}${hz}，这是我们今天学的词。` : `老师教我们正确使用“${hz}”这个词。`,
      samplePy: isNoun ? `Qǐng kàn zhè ${mwPinyin} ${cleanPinyin}, zhè shì wǒmen jīntiān xué de cí.` : `Lǎoshī jiāo wǒmen zhèngquè shǐyòng "${cleanPinyin}" zhège cí.`,
      sampleVi: isNoun ? `Mời xem ${meanVi} này, đây là từ chúng mình học hôm nay.` : `Cô giáo dạy chúng mình cách dùng đúng từ "${hz}" (${meanVi}).`,
      pitfall: isNoun
        ? `Với số 2 khi đếm đồ vật dùng 两${mw}${hz} (liǎng ${mwPinyin}...), không dùng 二!`
        : (entry?.usageNote || 'Kiểm tra kỹ thanh điệu khi đọc liền trong câu.')
    },
    {
      id: 'zh_s2',
      title: '2. Câu tồn tại, sở hữu & mô tả (有 • 是 • 在)',
      formula: isNoun ? `我有一${mw}${hz} • 这儿有${hz}` : `在日常对话中常用"${hz}"`,
      usage: 'Giới thiệu vật mình có, nơi chốn hoặc câu nhận định rõ ràng.',
      patternVi: 'Dùng 有 (có), 是 (là), 在 (ở tại) để lập câu giao tiếp 2 chiều.',
      sampleZh: isNoun ? `桌子上放着一${mw}漂亮的${hz}。` : `在汉语会话里，“${hz}”非常实用。`,
      samplePy: isNoun ? `Zhuōzi shàng fàngzhe yì ${mwPinyin} piàoliang de ${cleanPinyin}.` : `Zài Hànyǔ huìhuà lǐ, "${cleanPinyin}" fēicháng shíyòng.`,
      sampleVi: isNoun ? `Trên bàn đang đặt một ${meanVi} thật đẹp.` : `Trong hội thoại Tiếng Trung, từ "${hz}" (${meanVi}) vô cùng thiết thực.`,
      pitfall: 'Nhớ phủ định của 有 (yǒu) là 没有 (méiyǒu), KHÔNG dùng 不有!'
    },
    {
      id: 'zh_s3',
      title: '3. Câu hỏi HSK & Câu phức nguyên nhân (吗 / 什么 / 因为)',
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
  const baseZh = entry?.exampleZh || `我们今天一起学习“${hz}”。`;
  const basePy = entry?.examplePinyin || `Wǒmen jīntiān yìqǐ xuéxí "${cleanPinyin}".`;
  const baseVi = entry?.exampleVi || `Hôm nay chúng mình cùng học từ "${hz}" (${meanVi}).`;

  const isNounLike = role === 'noun' || role === 'noun_adj';
  const chars = Array.from(hz);
  const splitPhrase = role === 'separable_verb' && chars.length === 2
    ? { zh: `${chars[0]}了一次${chars[1]}`, py: `${cleanPinyin} le yí cì` }
    : null;

  return [
    makeZhEx(1, 'basic', 'Câu gốc chuẩn HSK', 'Câu mẫu chính của hệ thống', baseZh, basePy, baseVi),
    makeZhEx(2, 'basic', 'Giới thiệu nhận biết', `这是 / 这${mw}...`, isNounLike ? `请看，这是一${mw}新的“${hz}”。` : `“${hz}”的意思是“${meanVi}”，很好记！`, isNounLike ? `Qǐng kàn, zhè shì yì ${mwPinyin} xīn de "${cleanPinyin}".` : `"${cleanPinyin}" de yìsi shì "${meanVi}", hěn hǎo jì!`, isNounLike ? `Hãy nhìn xem, đây là một ${meanVi} mới.` : `"${hz}" có nghĩa là "${meanVi}", rất dễ nhớ!`),
    makeZhEx(3, 'basic', 'Đọc rõ cùng gia đình', '爸爸 / 妈妈 + Học từ', `晚上我和妈妈一起读三遍“${hz}”。`, `Wǎnshang wǒ hé māma yìqǐ dú sānbiàn "${cleanPinyin}".`, `Buổi tối mình cùng mẹ đọc to từ "${hz}" (${meanVi}) ba lần.`),
    makeZhEx(4, 'basic', 'Câu hỏi giao tiếp', '...吗？', `你听过或者用过“${hz}”这个词吗？`, `Nǐ tīngguò huòzhě yòngguò "${cleanPinyin}" zhège cí ma?`, `Bạn đã từng nghe hoặc dùng qua từ "${hz}" (${meanVi}) này chưa?`),
    makeZhEx(5, 'basic', 'Phủ định & Lưu ý', '别 / 不 + Sai nghĩa', `别把“${hz}”的声调和拼音读错了哦！`, `Bié bǎ "${cleanPinyin}" de shēngdiào hé pīnyīn dú cuò le o!`, `Đừng đọc nhầm thanh điệu và Pinyin của từ "${hz}" nhé!`),

    makeZhEx(6, 'grammar', role === 'separable_verb' ? 'Tách từ ly hợp' : isNounLike ? `Lượng từ chuẩn (${mw})` : 'Nhấn mạnh mức độ', role === 'separable_verb' ? 'V + 了 + 一次 + O' : isNounLike ? `两${mw} / 这${mw} + N` : '很 / 非常 + Từ',
      splitPhrase
        ? `刚刚明英开心地${splitPhrase.zh}。`
        : isNounLike
          ? `桌子上有两${mw}${hz}，左边那${mw}是我的。`
          : `在生活里，“${hz}”的用法非常自然又地道。`,
      splitPhrase
        ? `Gānggāng Míngyīng kāixīn de ${splitPhrase.py}.`
        : isNounLike
          ? `Zhuōzi shàng yǒu liǎng ${mwPinyin} ${cleanPinyin}, zuǒbian nà ${mwPinyin} shì wǒ de.`
          : `Zài shēnghuó lǐ, "${cleanPinyin}" de yòngfǎ fēicháng zìrán yòu dìdao.`,
      splitPhrase
        ? `Vừa nãy Minh Anh đã vui vẻ ${meanVi} một lần rồi.`
        : isNounLike
          ? `Trên bàn có hai ${meanVi}, cái bên trái là của mình.`
          : `Trong đời sống, cách dùng "${hz}" (${meanVi}) rất tự nhiên và chuẩn bản xứ.`),

    makeZhEx(7, 'grammar', 'Trạng thái Hiện tại', '现在 / 正在 + Học',
      role === 'verb' || role === 'separable_verb'
        ? `看！朋友们正在一起${hz}呢。`
        : `我现在正在练习怎么把“${hz}”用在句子里。`,
      role === 'verb' || role === 'separable_verb'
        ? `Kàn! Péngyoumen zhèngzài yìqǐ ${cleanPinyin} ne.`
        : `Wǒ xiànzài zhèngzài liànxí zěnme bǎ "${cleanPinyin}" yòng zài jùzi lǐ.`,
      role === 'verb' || role === 'separable_verb'
        ? `Nhìn kìa! Các bạn đang cùng nhau ${meanVi} đấy.`
        : `Bây giờ mình đang luyện cách đặt từ "${hz}" (${meanVi}) vào trong câu.`),

    makeZhEx(8, 'grammar', 'Thể Hoàn Thành (了/过)', '已经 + V + 了',
      `我昨天已经把“${hz}”记在生词本里了。`,
      `Wǒ zuótiān yǐjīng bǎ "${cleanPinyin}" jì zài shēngcíběn lǐ le.`,
      `Hôm qua mình đã ghi chép từ "${hz}" (${meanVi}) vào sổ từ vựng rồi.`),

    makeZhEx(9, 'grammar', 'Dự định Tương lai', '明天 / 想 + V',
      `明天早上，我想用“${hz}”造三个好句子。`,
      `Míngtiān zǎoshang, wǒ xiǎng yòng "${cleanPinyin}" zào sān gè hǎo jùzi.`,
      `Sáng mai, mình muốn dùng từ "${hz}" để đặt ba câu thật hay.`),

    makeZhEx(10, 'grammar', 'Khích lệ / Đề nghị (吧)', '一起...吧！',
      `我们一起来练习读和写“${hz}”吧！`,
      `Wǒmen yìqǐ lái liànxí dú hé xiě "${cleanPinyin}" ba!`,
      `Chúng mình hãy cùng nhau luyện đọc và tập viết chữ "${hz}" nhé!`),

    makeZhEx(11, 'daily', 'Giao tiếp Gia đình', '在家里和家人说话',
      `在家里，我经常跟爸爸分享新学的“${hz}”。`,
      `Zài jiālǐ, wǒ jīngcháng gēn bàba fēnxiǎng xīn xué de "${cleanPinyin}".`,
      `Ở nhà, mình thường xuyên chia sẻ với bố từ mới "${hz}" (${meanVi}) vừa học.`),

    makeZhEx(12, 'daily', 'Trên lớp học', '在课堂上跟老师学',
      `上中文课时，老师让我们大声念出“${hz}”。`,
      `Shàng Zhōngwén kè shí, lǎoshī ràng wǒmen dàshēng niànchū "${cleanPinyin}".`,
      `Trong giờ Tiếng Trung, cô giáo bảo cả lớp đọc thật to từ "${hz}".`),

    makeZhEx(13, 'daily', 'Hội thoại Bạn bè', '跟好朋友聊天',
      `我的好朋友一听就明白了“${hz}”的意思！`,
      `Wǒ de hǎo péngyou yì tīng jiù míngbai le "${cleanPinyin}" de yìsi!`,
      `Bạn thân của mình vừa nghe một phát đã hiểu ngay nghĩa của "${hz}" (${meanVi})!`),

    makeZhEx(14, 'daily', 'Tập viết từng nét', '按笔顺描红',
      `我按照正确的笔顺一笔一画地写“${hz}”。`,
      `Wǒ ànzhào zhèngquè de bǐshùn yìbǐ-yíhuà de xiě "${cleanPinyin}".`,
      `Mình viết từng nét một chữ "${hz}" theo đúng thứ tự bút thuận chuẩn.`),

    makeZhEx(15, 'daily', 'Ghi nhớ Âm Hán–Việt', '汉越音联想',
      `记住它的汉越音“${entry?.hanViet || hz}”，学习“${hz}”会更快！`,
      `Jìzhù tā de Hànyuèyīn, xuéxí "${cleanPinyin}" huì gèng kuài!`,
      `Nhớ âm Hán–Việt "${entry?.hanViet || hz}" sẽ giúp bạn học thuộc "${hz}" (${meanVi}) nhanh hơn nhiều!`),

    makeZhEx(16, 'advanced', 'Câu phức Nhân – Quả', '因为...，所以...',
      `因为我理解了“${hz}”的结构，所以我马上会用了。`,
      `Yīnwèi wǒ lǐjiě le "${cleanPinyin}" de jiégòu, suǒyǐ wǒ mǎshàng huì yòng le.`,
      `Vì mình đã hiểu cấu trúc của "${hz}" (${meanVi}), nên mình biết cách dùng ngay lập tức.`),

    makeZhEx(17, 'advanced', 'Câu Điều Kiện', '如果...，就...',
      `如果你能用好“${hz}”，你的中文水平就会提高很多。`,
      `Rúguǒ nǐ néng yòng hǎo "${cleanPinyin}", nǐ de Zhōngwén shuǐpíng jiù huì tígāo hěn duō.`,
      `Nếu bạn dùng thành thạo từ "${hz}", trình độ Tiếng Trung của bạn sẽ tiến bộ vượt bậc.`),

    makeZhEx(18, 'advanced', 'Chiết tự & Bộ thủ', '偏旁部首分析',
      `观察“${hz}”的偏旁和结构，汉字一点也不难写。`,
      `Guānchá "${cleanPinyin}" de piānpáng hé jiégòu, Hànzì yìdiǎn yě bù nán xiě.`,
      `Quan sát kỹ bộ thủ (${entry?.radical || 'bộ chữ'}) và kết cấu của "${hz}", viết chữ Hán chẳng khó chút nào.`),

    makeZhEx(19, 'advanced', 'Đánh giá & Cảm nhận', '我觉得 / 对...来说',
      `对我来说，掌握“${hz}”对日常交流和考HSK都很有帮助。`,
      `Duì wǒ láishuō, zhǎngwò "${cleanPinyin}" duì rìcháng jiāoliú hé kǎo HSK dōu hěn yǒu bāngzhù.`,
      `Đối với mình, nắm chắc "${hz}" (${meanVi}) giúp ích rất lớn cho cả giao tiếp lẫn thi HSK.`),

    makeZhEx(20, 'advanced', 'Tiến bộ mỗi ngày', '越来越好',
      `每天多复习几遍“${hz}”，我们的语感会越来越棒！`,
      `Měitiān duō fùxí jǐ biàn "${cleanPinyin}", wǒmen de yǔgǎn huì yuèláiyuè bàng!`,
      `Mỗi ngày ôn lại vài lượt từ "${hz}" (${meanVi}), cảm giác ngôn ngữ của chúng mình sẽ ngày càng đỉnh!`)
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
  const cacheKey = `${entry.id || ''}_${hz}_${entry.hsk || 1}`;
  if (ZH_DEEP_CACHE.has(cacheKey)) {
    return ZH_DEEP_CACHE.get(cacheKey);
  }

  const py = String(entry.pinyin || '').trim();
  const role = classifyChinesePos(entry);
  const meanVi = cleanViMeaning(entry.meaning);
  const mwInfo = extractMeasureWord(entry.measureWord);

  const morphology = buildChineseMorphology(entry, role, hz, py, mwInfo);
  const structures = buildChineseStructures(entry, role, hz, py, meanVi, mwInfo);
  const examples20 = buildChinese20Examples(entry, role, hz, py, meanVi, mwInfo);

  const collocations = (() => {
    const cleanPinyin = py.split('/')[0].trim();
    if (role === 'noun' || role === 'noun_adj') {
      return [
        `一${mwInfo.mw}${hz} (yī ${mwInfo.mwPinyin} ${cleanPinyin})`,
        `这${mwInfo.mw}${hz} (zhè ${mwInfo.mwPinyin} ${cleanPinyin})`,
        `好${hz} / 新${hz}`,
        `有${hz} (có ${meanVi})`
      ];
    }
    if (role === 'verb' || role === 'separable_verb') {
      return [`正在${hz}`, `想${hz} / 要${hz}`, `${hz}了 / 没${hz}`, `一起${hz}吧`];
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
    examples20
  };

  setBoundedZhCache(cacheKey, bundle);
  return bundle;
}
