/**
 * scenarioSpeechEngine.js — Flagship Multi-Language Speech STT & Pronunciation Scoring Engine (V31.0)
 *
 * Architecture:
 *  1. 4-Stage Resilient Cloudflare Workers AI Whisper Pipeline:
 *     - Stage 1: `@cf/openai/whisper-large-v3-turbo` (vad_filter: false — client DSP already trims/normalizes!)
 *                with language + initial_prompt conditioning.
 *     - Stage 2: Retry Turbo without `initial_prompt` / auto-language if Stage 1 yields empty/hallucination.
 *     - Stage 3: Fallback `@cf/openai/whisper` using compact Base64 (no Worker CPU explosion).
 *     - Stage 4: Fallback to browser `transcriptHint` + structured diagnostic codes (never lies on errors!).
 *  2. Whisper Hallucination Guard (filters YouTube/subtitle noise hallucinations on quiet audio).
 *  3. True Needleman-Wunsch Dynamic Programming Sequence Alignment (strict chronological order + extra penalty).
 *  4. 350+ Traditional -> Simplified Chinese Normalizer + Pinyin Initial/Final Phonetic Confusion Matrix
 *     (detects zh/z, ch/c, sh/s, n/l, an/ang, en/eng, in/ing & gives pinpoint Vietnamese coaching!).
 *  5. English Contraction/Number/UK-US Normalizer + Phonetic Similarity + Vietnamese-English Trap Detector.
 *  6. Vietnamese Tone-Aware Alignment (distinguishes base syllable vs tone mark accuracy).
 *  7. 5-Axis Professional Pronunciation Rubric: Accuracy, Completeness, Fluency, Clarity, Prosody.
 */

import { SCENARIO_LEXICON } from './scenarioLexiconDb.js';

const DIGIT_TO_ZH = {
  '0': '零', '1': '一', '2': '二', '3': '三', '4': '四',
  '5': '五', '6': '六', '7': '七', '8': '八', '9': '九', '10': '十'
};

// High-frequency Traditional -> Simplified Chinese mappings (Whisper frequently outputs Traditional for Mandarin!)
const TRAD_TO_SIMP_PAIRS = [
  '這这','個个','們们','為为','會会','來来','說说','話话','請请','問问','謝谢','對对','沒没','關关','係系',
  '嗎吗','麼么','裡里','點点','錢钱','塊块','兩两','幾几','買买','賣卖','罵骂','騎骑','車车','門门','樓楼',
  '號号','時时','間间','機机','電电','腦脑','網网','線线','語语','學学','習习','試试','題题','課课','書书',
  '寫写','讀读','聽听','見见','覺觉','認认','識识','記记','愛爱','歡欢','樂乐','氣气','讓让','給给','幫帮',
  '別别','錯错','麵面','飯饭','飲饮','館馆','醫医','藥药','護护','師师','凍冻','熱热','處处','邊边','後后',
  '頭头','樣样','發发','現现','經经','進进','運运','郵邮','銀银','轉转','帳账','碼码','掃扫','單单','證证',
  '簽签','場场','鐵铁','飛飞','廳厅','廚厨','衛卫','鄰邻','總总','結结','練练','萬万','億亿','開开','長长',
  '張张','陳陈','劉刘','黃黄','楊杨','趙赵','週周','吳吴','孫孙','馬马','許许','鄭郑','馮冯','鄧邓','葉叶',
  '點点','過过','還还','遠远','近近','這这','那那','哪哪','誰谁','從从','與与','專专','業业','國国','際际',
  '漢汉','體体','點点','動动','務务','區区','廠厂','廣广','應应','當当','實实','際际','對对','導导','將将',
  '爾尔','屆届','層层','屬属','歲岁','島岛','峽峡','帶带','幫帮','幹干','幾几','庫库','廳厅','張张','強强',
  '當当','錄录','歸归','徑径','從从','復复','微微','德德','憶忆','懷怀','態态','總总','戀恋','懇恳','惡恶',
  '惱恼','愛爱','慶庆','憂忧','憲宪','懂懂','應应','懶懒','戰战','戶户','報报','擔担','據据','換换','揮挥',
  '損损','搖摇','攝摄','擺摆','擴扩','擾扰','數数','敵敌','斷断','無无','舊旧','書书','會会','東东','條条',
  '來来','極极','構构','標标','樣样','樹树','橋桥','檢检','櫃柜','權权','歐欧','歲岁','歷历','殘残','殺杀',
  '殼壳','毀毁','畢毕','氣气','匯汇','漢汉','滿满','漢汉','漲涨','漸渐','潔洁','潛潜','濟济','濤涛','濱滨',
  '灣湾','災灾','點点','煙烟','煩烦','熱热','燈灯','燒烧','營营','爍烁','爐炉','爭争','為为','爺爷','爾尔',
  '牆墙','獨独','獲获','獸兽','獻献','現现','環环','產产','畝亩','畢毕','畫画','異异','當当','發发','監监',
  '盤盘','盧卢','眾众','睜睁','確确','碼码','禮礼','禱祷','離离','種种','稱称','積积','穩稳','窮穷','竊窃',
  '競竞','筆笔','筍笋','築筑','簡简','算算','節节','範范','篇篇','築筑','籃篮','籌筹','簽签','紅红','約约',
  '級级','紀纪','純纯','紙纸','紛粉','納纳','紐纽','細细','終终','組组','結结','絕绝','絡络','給给','統统',
  '絲丝','經经','綜综','綠绿','維维','網网','緊紧','緒绪','線线','練练','編编','緩缓','緬缅','緣缘','縣县',
  '縮缩','縱纵','總总','績绩','繁繁','織织','繞绕','繪绘','繳缴','繼继','續续','罰罚','罷罢','羅罗','義义',
  '習习','聯联','聲声','聰聪','職职','聽听','肅肃','脅胁','脈脉','脫脱','脹胀','腳脚','臉脸','臘腊','膩腻',
  '騰腾','臟脏','臨临','舉举','舊旧','艦舰','艙舱','艱艰','藝艺','節节','萬万','葉叶','著著','蔥葱','蔣蒋',
  '蓋盖','藍蓝','藥药','蘇苏','蘋苹','蘭兰','處处','虛虚','號号','虧亏','蝦虾','衛卫','補补','裝装','裡里',
  '製制','複复','褲裤','襪袜','襲袭','見见','規规','視视','覺觉','覽览','觀观','計计','訂订','認认','討讨',
  '讓让','訓训','議议','記记','講讲','許许','論论','設设','訪访','證证','評评','詞词','詢询','試试','詩诗',
  '話话','該该','詳详','語语','誤误','說说','請请','諸诸','讀读','課课','誰谁','調调','談谈','謀谋','謝谢',
  '謠谣','謹谨','識识','譜谱','警警','譯译','議议','護护','譽誉','變变','負负','財财','貢贡','貧贫','貨货',
  '責责','貴贵','買买','貸贷','費费','貼贴','貿贸','賀喝','資资','賈贾','賣卖','質质','賴赖','賺赚','賽赛',
  '贊赞','贈赠','贏赢','趙赵','趕赶','趨起','躍跃','軍军','軒轩','軟软','軸轴','輕轻','載载','較较','輔辅',
  '輛辆','輩辈','輪轮','輯辑','輸输','轉转','辦办','辭辞','農农','運运','過过','達达','違违','遙遥','遜逊',
  '遞递','遠远','適适','遭遭','遮遮','遲迟','遷迁','選选','遺遗','避避','邀邀','邁迈','還还','邊边','邏逻',
  '鄰邻','鄭郑','鄧邓','醫医','醬酱','釋释','裡里','重重','野野','量量','針针','釣钓','鈣钙','鈍钝','鈔钞',
  '鐘钟','鋼钢','錄录','錢钱','錦锦','錫锡','錯错','鍋锅','鍵键','鍛锻','鎖锁','鎮镇','鏡镜','鐵铁','鑽钻',
  '長长','門门','閃闪','閉闭','問问','閒闲','間间','悶闷','鬧闹','聞闻','閣阁','閥阀','閱阅','闊阔','關关',
  '闡阐','隊队','階阶','際际','陸陆','陽阳','陰阴','陣阵','陳陈','險险','隨随','隱隐','難难','雲云','電电',
  '霧雾','靈灵','靜静','響响','頁页','頂顶','項项','順顺','須须','頑顽','顧顾','頓顿','頒颁','預预','領领',
  '頗颇','頸颈','頭头','頻频','題题','額额','顏颜','願愿','類类','顧顾','顯显','風风','飄飘','飛飞','飯饭',
  '飲饮','飾饰','飽饱','飼饲','餅饼','養养','餐餐','餓饿','餘余','館馆','餡馅','馬马','馮冯','馴驯','馳驰',
  '驅驱','駁驳','駐驻','駕驾','駛驶','駝驼','駭骇','驗验','騎骑','騙骗','騷骚','驟骤','骨骨','體体','高高',
  '髮发','鬆松','鬧闹','鬱郁','魚鱼','魯鲁','鮮鲜','鯉鲤','鯨鲸','鳥鸟','雞鸡','鳴鸣','鴨鸭','鴻鸿','鵝鹅',
  '鷹鹰','鹽盐','麥麦','麵面','黃黄','點点','黨党','齊齐','齒齿','齡龄','龍龙','龜龟'
];

const TRAD_TO_SIMP_MAP = (() => {
  const m = new Map();
  for (const pair of TRAD_TO_SIMP_PAIRS) {
    const chars = Array.from(pair);
    if (chars.length === 2 && chars[0] !== chars[1]) {
      m.set(chars[0], chars[1]);
    }
  }
  return m;
})();

export function toSimplifiedChinese(raw = '') {
  if (!raw) return '';
  let out = '';
  for (const ch of String(raw)) {
    out += TRAD_TO_SIMP_MAP.get(ch) || ch;
  }
  return out;
}

// Lightweight tone-stripped pinyin lookup for common characters so homophones & confusable initials/finals
// get accurate phonetic scoring and pinpoint coaching.
const COMMON_CHAR_PY = (() => {
  const map = new Map();
  const stripTones = (s) =>
    String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/ü/g, 'v')
      .replace(/[^a-z]/g, '');

  for (const [word, meta] of Object.entries(SCENARIO_LEXICON || {})) {
    const chars = Array.from(toSimplifiedChinese(word)).filter((c) => /[\u4e00-\u9fff]/.test(c));
    const syllables = String(meta?.py || '')
      .trim()
      .split(/\s+/)
      .map(stripTones)
      .filter(Boolean);
    if (chars.length === 1 && syllables.length === 1) {
      map.set(chars[0], syllables[0]);
    } else if (chars.length > 1 && chars.length === syllables.length) {
      chars.forEach((ch, idx) => {
        if (!map.has(ch)) map.set(ch, syllables[idx]);
      });
    }
  }
  const extras = {
    我: 'wo', 你: 'ni', 您: 'nin', 他: 'ta', 她: 'ta', 它: 'ta', 们: 'men',
    的: 'de', 地: 'de', 得: 'de', 了: 'le', 吗: 'ma', 呢: 'ne', 吧: 'ba', 啊: 'a', 呀: 'ya', 哦: 'o',
    是: 'shi', 事: 'shi', 十: 'shi', 时: 'shi', 在: 'zai', 再: 'zai', 有: 'you', 没: 'mei', 不: 'bu',
    一: 'yi', 二: 'er', 两: 'liang', 三: 'san', 四: 'si', 五: 'wu', 六: 'liu', 七: 'qi', 八: 'ba', 九: 'jiu',
    好: 'hao', 很: 'hen', 太: 'tai', 请: 'qing', 问: 'wen', 谢: 'xie', 对: 'dui', 起: 'qi',
    要: 'yao', 想: 'xiang', 去: 'qu', 来: 'lai', 到: 'dao', 给: 'gei', 把: 'ba', 让: 'rang',
    吃: 'chi', 喝: 'he', 买: 'mai', 卖: 'mai', 看: 'kan', 听: 'ting', 说: 'shuo', 话: 'hua',
    人: 'ren', 大: 'da', 小: 'xiao', 多: 'duo', 少: 'shao', 冰: 'bing', 糖: 'tang', 茶: 'cha', 奶: 'nai',
    钱: 'qian', 块: 'kuai', 门: 'men', 楼: 'lou', 上: 'shang', 下: 'xia', 里: 'li', 外: 'wai',
    今: 'jin', 天: 'tian', 明: 'ming', 现: 'xian', 早: 'zao', 晚: 'wan', 忙: 'mang', 帮: 'bang',
    别: 'bie', 骂: 'ma', 急: 'ji', 慢: 'man', 快: 'kuai', 等: 'deng', 拿: 'na', 取: 'qu', 送: 'song',
    这: 'zhe', 那: 'na', 哪: 'na', 谁: 'shei', 什: 'shen', 么: 'me', 怎: 'zen', 样: 'yang',
    杯: 'bei', 珍: 'zhen', 珠: 'zhu', 半: 'ban', 全: 'quan', 加: 'jia', 热: 're', 冷: 'leng',
    师: 'shi', 傅: 'fu', 保: 'bao', 安: 'an', 骑: 'qi', 手: 'shou', 顾: 'gu', 客: 'ke',
    分: 'fen', 钟: 'zhong', 提: 'ti', 前: 'qian', 后: 'hou', 点: 'dian', 单: 'dan', 码: 'ma',
    千: 'qian', 万: 'wan', 放: 'fang', 心: 'xin', 生: 'sheng', 气: 'qi', 真: 'zhen', 诚: 'cheng',
    谢: 'xie', 欢: 'huan', 迎: 'ying', 光: 'guang', 临: 'lin', 麻: 'ma', 烦: 'fan', 抱: 'bao', 歉: 'qian',
    医: 'yi', 院: 'yuan', 药: 'yao', 痛: 'tong', 疼: 'teng', 发: 'fa', 烧: 'shao', 感: 'gan', 冒: 'mao',
    车: 'che', 站: 'zhan', 票: 'piao', 路: 'lu', 走: 'zou', 坐: 'zuo', 开: 'kai', 关: 'guan',
    家: 'jia', 爸: 'ba', 妈: 'ma', 哥: 'ge', 姐: 'jie', 弟: 'di', 妹: 'mei', 朋: 'peng', 友: 'you',
    老: 'lao', 同: 'tong', 学: 'xue', 习: 'xi', 读: 'du', 写: 'xie', 练: 'lian', 考: 'kao', 试: 'shi',
    中: 'zhong', 文: 'wen', 英: 'ying', 越: 'yue', 南: 'nan', 汉: 'han', 字: 'zi', 音: 'yin'
  };
  for (const [k, v] of Object.entries(extras)) {
    if (!map.has(k)) map.set(k, v);
  }
  return map;
})();

const ZH_INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];
const RETROFLEX_PAIRS = new Set(['zh:z', 'z:zh', 'ch:c', 'c:ch', 'sh:s', 's:sh']);
const NL_PAIRS = new Set(['n:l', 'l:n', 'r:l', 'l:r', 'f:h', 'h:f']);
const NASAL_PAIRS = new Set(['an:ang', 'ang:an', 'en:eng', 'eng:en', 'in:ing', 'ing:in', 'ian:iang', 'iang:ian', 'uan:uang', 'uang:uan']);

function splitPinyin(py = '') {
  const s = String(py || '').toLowerCase();
  for (const init of ZH_INITIALS) {
    if (s.startsWith(init)) {
      return { init, fin: s.slice(init.length) };
    }
  }
  return { init: '', fin: s };
}

function compareZhChars(expCh, spkCh) {
  if (expCh === spkCh) return { sim: 1.0, status: 'match', reason: 'exact' };
  const pyA = COMMON_CHAR_PY.get(expCh);
  const pyB = COMMON_CHAR_PY.get(spkCh);
  if (pyA && pyB) {
    if (pyA === pyB) return { sim: 0.92, status: 'close', reason: 'homophone' };
    const a = splitPinyin(pyA);
    const b = splitPinyin(pyB);
    if (a.fin === b.fin && RETROFLEX_PAIRS.has(`${a.init}:${b.init}`)) {
      return { sim: 0.72, status: 'close', reason: 'retroflex' };
    }
    if (a.fin === b.fin && NL_PAIRS.has(`${a.init}:${b.init}`)) {
      return { sim: 0.72, status: 'close', reason: 'nl_confusion' };
    }
    if (a.init === b.init && NASAL_PAIRS.has(`${a.fin}:${b.fin}`)) {
      return { sim: 0.74, status: 'close', reason: 'nasal_final' };
    }
    if (a.init === b.init && a.fin && b.fin && (a.fin[0] === b.fin[0])) {
      return { sim: 0.52, status: 'miss', reason: 'final_shift' };
    }
  }
  return { sim: 0.0, status: 'miss', reason: 'mismatch' };
}

// English normalization maps (contractions, numbers, UK/US spelling)
const EN_CONTRACTIONS = {
  "i'm": 'i am', "you're": 'you are', "he's": 'he is', "she's": 'she is', "it's": 'it is',
  "we're": 'we are', "they're": 'they are', "i've": 'i have', "you've": 'you have',
  "we've": 'we have', "they've": 'they have', "i'll": 'i will', "you'll": 'you will',
  "he'll": 'he will', "she'll": 'she will', "we'll": 'we will', "they'll": 'they will',
  "don't": 'do not', "doesn't": 'does not', "didn't": 'did not', "can't": 'can not',
  "cannot": 'can not', "won't": 'will not', "wouldn't": 'would not', "couldn't": 'could not',
  "shouldn't": 'should not', "isn't": 'is not', "aren't": 'are not', "wasn't": 'was not',
  "weren't": 'were not', "haven't": 'have not', "hasn't": 'has not', "hadn't": 'had not',
  "let's": 'let us', "that's": 'that is', "there's": 'there is', "what's": 'what is',
  "who's": 'who is', "where's": 'where is', "here's": 'here is', "gonna": 'going to', "wanna": 'want to'
};

const EN_UK_US = {
  colour: 'color', colours: 'colors', favourite: 'favorite', favourites: 'favorites',
  centre: 'center', theatre: 'theater', metre: 'meter', programme: 'program',
  travelling: 'traveling', behaviour: 'behavior', neighbour: 'neighbor', flavour: 'flavor',
  honour: 'honor', organise: 'organize', realise: 'realize', apologise: 'apologize'
};

const EN_NUM_WORDS = {
  '0': 'zero', '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five',
  '6': 'six', '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten',
  '11': 'eleven', '12': 'twelve', '13': 'thirteen', '14': 'fourteen', '15': 'fifteen',
  '16': 'sixteen', '17': 'seventeen', '18': 'eighteen', '19': 'nineteen', '20': 'twenty'
};

function normalizeEnWords(raw = '') {
  let s = String(raw || '')
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/[^a-z0-9'\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!s) return [];
  const rawTokens = s.split(' ').filter(Boolean);
  const out = [];
  for (const tok of rawTokens) {
    const clean = tok.replace(/^'+|'+$/g, '');
    if (!clean) continue;
    if (EN_CONTRACTIONS[clean]) {
      out.push(...EN_CONTRACTIONS[clean].split(' '));
    } else if (EN_UK_US[clean]) {
      out.push(EN_UK_US[clean]);
    } else if (EN_NUM_WORDS[clean]) {
      out.push(EN_NUM_WORDS[clean]);
    } else {
      out.push(clean.replace(/'/g, ''));
    }
  }
  return out;
}

function levenshteinRatio(a = '', b = '') {
  if (a === b) return 1;
  const m = a.length;
  const n = b.length;
  if (m === 0 || n === 0) return 0;
  const dp = new Uint16Array(n + 1);
  for (let j = 0; j <= n; j += 1) dp[j] = j;
  for (let i = 1; i <= m; i += 1) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j += 1) {
      const tmp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = tmp;
    }
  }
  return Math.max(0, 1 - dp[n] / Math.max(m, n));
}

function enPhoneticSignature(word = '') {
  return String(word || '')
    .toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/ck/g, 'k')
    .replace(/kn/g, 'n')
    .replace(/wr/g, 'r')
    .replace(/tion|sion/g, 'shn')
    .replace(/igh/g, 'i')
    .replace(/ee|ea/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/c/g, 'k')
    .replace(/(.)\1+/g, '$1');
}

function compareEnWords(expW, spkW) {
  if (expW === spkW) return { sim: 1.0, status: 'match', reason: 'exact' };
  const sigA = enPhoneticSignature(expW);
  const sigB = enPhoneticSignature(spkW);
  if (sigA && sigA === sigB) return { sim: 0.9, status: 'close', reason: 'phonetic_match' };
  const lev = levenshteinRatio(expW, spkW);
  if (lev >= 0.74) {
    // Check missing final -s / -ed / -t / -d ending
    if ((expW.endsWith('s') || expW.endsWith('ed') || expW.endsWith('t') || expW.endsWith('d')) && expW.startsWith(spkW)) {
      return { sim: 0.78, status: 'close', reason: 'missing_ending' };
    }
    return { sim: Math.round(lev * 100) / 100, status: 'close', reason: 'near_match' };
  }
  return { sim: 0, status: 'miss', reason: 'mismatch' };
}

function stripViTones(s = '') {
  return String(s || '')
    .toLowerCase()
    .replace(/đ/g, 'd')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

function normalizeViWords(raw = '') {
  return String(raw || '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean);
}

function compareViWords(expW, spkW) {
  if (expW === spkW) return { sim: 1.0, status: 'match', reason: 'exact' };
  const bA = stripViTones(expW);
  const bB = stripViTones(spkW);
  if (bA && bA === bB) return { sim: 0.78, status: 'close', reason: 'vi_tone_diff' };
  const lev = levenshteinRatio(bA, bB);
  if (lev >= 0.75) return { sim: 0.7, status: 'close', reason: 'near_match' };
  return { sim: 0, status: 'miss', reason: 'mismatch' };
}

/**
 * Needleman-Wunsch Dynamic Programming Sequence Aligner:
 * Guarantees chronological order fidelity and detects exact matches, phonetic close matches,
 * substitutions, omissions, and extra insertions!
 */
function alignUnitsDP(expUnits, spkUnits, compareFn) {
  const m = expUnits.length;
  const n = spkUnits.length;
  if (m === 0) return { breakdown: [], extraCount: n, weightedHits: 0, exactHits: 0, closeHits: 0 };

  const GAP_PENALTY = -0.35;
  const dp = Array.from({ length: m + 1 }, () => new Float32Array(n + 1));
  const trace = Array.from({ length: m + 1 }, () => new Uint8Array(n + 1)); // 1=diag, 2=up(miss), 3=left(extra)

  for (let i = 1; i <= m; i += 1) {
    dp[i][0] = i * GAP_PENALTY;
    trace[i][0] = 2;
  }
  for (let j = 1; j <= n; j += 1) {
    dp[0][j] = j * GAP_PENALTY;
    trace[0][j] = 3;
  }

  const cmpCache = Array.from({ length: m }, () => new Array(n));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      const cmp = compareFn(expUnits[i - 1], spkUnits[j - 1]);
      cmpCache[i - 1][j - 1] = cmp;
      const diagScore = dp[i - 1][j - 1] + (cmp.sim > 0 ? cmp.sim * 1.4 : -0.8);
      const upScore = dp[i - 1][j] + GAP_PENALTY;
      const leftScore = dp[i][j - 1] + GAP_PENALTY;

      if (diagScore >= upScore && diagScore >= leftScore) {
        dp[i][j] = diagScore;
        trace[i][j] = 1;
      } else if (upScore >= leftScore) {
        dp[i][j] = upScore;
        trace[i][j] = 2;
      } else {
        dp[i][j] = leftScore;
        trace[i][j] = 3;
      }
    }
  }

  const breakdown = [];
  let extraCount = 0;
  let i = m;
  let j = n;
  while (i > 0 || j > 0) {
    const dir = trace[i][j];
    if (i > 0 && j > 0 && dir === 1) {
      const cmp = cmpCache[i - 1][j - 1];
      breakdown.push({
        char: expUnits[i - 1],
        spoken: spkUnits[j - 1],
        status: cmp.status,
        sim: cmp.sim,
        reason: cmp.reason
      });
      i -= 1;
      j -= 1;
    } else if (i > 0 && (j === 0 || dir === 2)) {
      breakdown.push({
        char: expUnits[i - 1],
        spoken: '',
        status: 'miss',
        sim: 0,
        reason: 'omitted'
      });
      i -= 1;
    } else {
      extraCount += 1;
      j -= 1;
    }
  }
  breakdown.reverse();

  let exactHits = 0;
  let closeHits = 0;
  let weightedHits = 0;
  for (const item of breakdown) {
    if (item.status === 'match') {
      exactHits += 1;
      weightedHits += 1.0;
    } else if (item.status === 'close') {
      closeHits += 1;
      weightedHits += Math.max(0.7, item.sim);
    }
  }

  return { breakdown, extraCount, weightedHits, exactHits, closeHits };
}

function normalizeZhForScoring(raw = '') {
  return toSimplifiedChinese(String(raw || ''))
    .replace(/10/g, '十')
    .replace(/[0-9]/g, (d) => DIGIT_TO_ZH[d] || d)
    .replace(/[^\u4e00-\u9fff]/g, '');
}

/**
 * Computes the 5-axis rubric (Accuracy, Completeness, Fluency, Clarity, Prosody) combining
 * linguistic sequence alignment with optional real client acoustic DSP telemetry.
 */
function buildFiveAxisRubric({
  accuracyPct,
  completenessPct,
  extraCount = 0,
  totalUnits = 1,
  acousticMetrics = null
}) {
  const acc = Math.max(0, Math.min(100, Math.round(accuracyPct)));
  const comp = Math.max(0, Math.min(100, Math.round(completenessPct)));

  // Fluency: reward clean speaking rate (1.5 - 5.2 syl/s) and smooth uninterrupted delivery
  let fluency = Math.round(acc * 0.55 + comp * 0.45);
  if (acousticMetrics && Number(acousticMetrics.voicedDurationMs) > 200) {
    const sps = Number(acousticMetrics.speakingRateSps) || 0;
    const vRatio = Number(acousticMetrics.voicedRatio) || 0;
    let pacingScore = 92;
    if (sps > 0 && sps < 1.1) pacingScore = 72;
    else if (sps > 6.5) pacingScore = 76;
    const ratioScore = vRatio >= 0.32 ? 96 : Math.max(60, Math.round(vRatio * 260));
    fluency = Math.round(acc * 0.45 + comp * 0.25 + pacingScore * 0.15 + ratioScore * 0.15);
  }
  if (extraCount > Math.max(2, Math.ceil(totalUnits * 0.35))) {
    fluency = Math.max(30, fluency - Math.min(20, (extraCount - 2) * 3));
  }

  // Clarity: derived from real SNR / Peak dB if recorded via mic DSP
  let clarity = acc >= 90 ? 96 : Math.max(55, Math.round(acc * 0.8 + 16));
  if (acousticMetrics && Number.isFinite(Number(acousticMetrics.snrDb))) {
    const snr = Number(acousticMetrics.snrDb);
    const qs = acousticMetrics.qualityStatus;
    let sigScore = snr >= 16 ? 98 : snr >= 10 ? 90 : snr >= 6 ? 78 : 64;
    if (qs === 'clipped') sigScore = Math.min(sigScore, 82);
    if (qs === 'too_quiet') sigScore = Math.min(sigScore, 76);
    if (qs === 'too_noisy') sigScore = Math.min(sigScore, 70);
    clarity = Math.round(acc * 0.55 + sigScore * 0.45);
  }

  // Prosody: F0 pitch expressiveness + phrasing accuracy
  let prosody = Math.round(acc * 0.7 + fluency * 0.3);
  if (acousticMetrics && Number(acousticMetrics.pitchVariationHz) > 0) {
    const pv = Number(acousticMetrics.pitchVariationHz);
    const expressiveness = pv >= 18 && pv <= 95 ? 96 : pv >= 10 ? 86 : 74;
    prosody = Math.round(acc * 0.5 + expressiveness * 0.5);
  }

  return {
    accuracy: Math.max(0, Math.min(100, acc)),
    completeness: Math.max(0, Math.min(100, comp)),
    fluency: Math.max(0, Math.min(100, fluency)),
    clarity: Math.max(0, Math.min(100, clarity)),
    prosody: Math.max(0, Math.min(100, prosody))
  };
}

/**
 * Computes rich, fair, university-grade pronunciation score (0..100) + 5-axis rubric + per-unit alignment breakdown.
 */
export function evaluatePronunciationScore(expectedText = '', spokenText = '', lang = 'zh', acousticMetrics = null) {
  const expRaw = String(expectedText || '').trim();
  const spkRaw = String(spokenText || '').trim();
  const cleanLang = String(lang || 'zh').toLowerCase().slice(0, 2);

  if (!spkRaw) {
    return {
      score: 0,
      grade: 'C',
      tierLabel: 'Chưa nhận diện giọng',
      matchedCount: 0,
      totalCount: 0,
      extraCount: 0,
      charBreakdown: [],
      weakUnits: [],
      rubric: { accuracy: 0, completeness: 0, fluency: 0, clarity: 0, prosody: 0 },
      coachingTips: [
        acousticMetrics?.qualityTipVi || 'Đưa miệng gần Micro hơn (~15–20cm), nói rõ từng chữ rồi bấm Dừng & Chấm điểm.'
      ],
      praiseVi: 'Chưa nghe rõ giọng nói',
      tipVi: acousticMetrics?.qualityTipVi || 'Hãy đưa miệng gần Micro hơn, nói rõ từng chữ rồi bấm "Dừng & Chấm điểm" (hoặc chờ 1.5 giây để máy tự chấm).'
    };
  }

  // Open-ended mode (no fixed expected sentence, e.g., free live dialogue)
  if (!expRaw) {
    const zhCount = normalizeZhForScoring(spkRaw).length;
    const latinCount = normalizeEnWords(spkRaw).length;
    const units = zhCount || latinCount;
    const baseScore = Math.min(100, 78 + Math.min(20, units * 2));
    const rubric = buildFiveAxisRubric({
      accuracyPct: baseScore,
      completenessPct: Math.min(100, 82 + Math.min(18, units * 2)),
      totalUnits: Math.max(1, units),
      acousticMetrics
    });
    return {
      score: baseScore,
      grade: baseScore >= 90 ? 'S' : baseScore >= 75 ? 'A' : 'B',
      tierLabel: baseScore >= 95 ? 'S+ Tự Nhiên' : baseScore >= 90 ? 'S Xuất Sắc' : 'A Rất Tốt',
      matchedCount: units,
      totalCount: units,
      extraCount: 0,
      charBreakdown: [],
      weakUnits: [],
      rubric,
      coachingTips: ['Giọng nói rõ ràng, mạch lạc — tiếp tục duy trì tốc độ nói tự nhiên này nhé!'],
      praiseVi: baseScore >= 90 ? '🌟 Nhận diện rõ nét, nói tự nhiên!' : '👍 Máy nghe rất rõ lời bạn nói!',
      tipVi: 'Giọng thu vào rõ ràng và mạch lạc — tiếp tục duy trì tốc độ nói này nhé!'
    };
  }

  const isZh = cleanLang === 'zh' || /[\u4e00-\u9fff]/.test(expRaw);
  const isVi = !isZh && cleanLang === 'vi';

  if (isZh) {
    const expChars = Array.from(normalizeZhForScoring(expRaw));
    const spkChars = Array.from(normalizeZhForScoring(spkRaw));
    if (expChars.length === 0) {
      const rubric = buildFiveAxisRubric({ accuracyPct: 88, completenessPct: 88, acousticMetrics });
      return {
        score: 88,
        grade: 'A',
        tierLabel: 'A Rất Tốt',
        matchedCount: 1,
        totalCount: 1,
        extraCount: 0,
        charBreakdown: [],
        weakUnits: [],
        rubric,
        coachingTips: ['Máy đã ghi nhận giọng đọc của bạn!'],
        praiseVi: '👍 Máy đã ghi nhận giọng đọc của bạn!',
        tipVi: ''
      };
    }

    const { breakdown, extraCount, weightedHits, exactHits, closeHits } = alignUnitsDP(
      expChars,
      spkChars,
      compareZhChars
    );

    const enrichedBreakdown = breakdown.map((b) => ({
      ...b,
      pinyin: COMMON_CHAR_PY.get(b.char) || ''
    }));

    // Insertion penalty only if user rambled noticeably beyond target length
    const excessRatio = Math.max(0, extraCount - Math.ceil(expChars.length * 0.25)) / expChars.length;
    const extraPenalty = Math.min(18, Math.round(excessRatio * 22));
    const rawAcc = Math.max(0, Math.min(100, Math.round((weightedHits / expChars.length) * 100) - extraPenalty));
    const completenessPct = Math.min(100, Math.round(((exactHits + closeHits) / expChars.length) * 100));
    const rubric = buildFiveAxisRubric({
      accuracyPct: rawAcc,
      completenessPct,
      extraCount,
      totalUnits: expChars.length,
      acousticMetrics
    });

    // Exact match with zero extra words ALWAYS earns crisp 100
    const score = exactHits === expChars.length && extraCount === 0
      ? 100
      : Math.max(0, Math.min(100, Math.round(rawAcc * 0.72 + rubric.completeness * 0.12 + rubric.fluency * 0.08 + rubric.clarity * 0.08)));
    const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
    const tierLabel = score >= 95 ? 'S+ Chuẩn Bản Xứ' : score >= 90 ? 'S Xuất Sắc' : score >= 75 ? 'A Rất Tốt' : score >= 55 ? 'B Khá Ổn' : 'C Cần Luyện Thêm';

    const missedItems = enrichedBreakdown.filter((b) => b.status === 'miss');
    const retroflexErrs = enrichedBreakdown.filter((b) => b.reason === 'retroflex');
    const nlErrs = enrichedBreakdown.filter((b) => b.reason === 'nl_confusion');
    const nasalErrs = enrichedBreakdown.filter((b) => b.reason === 'nasal_final');

    const coachingTips = [];
    if (retroflexErrs.length > 0) {
      coachingTips.push(`Chú ý phân biệt âm uốn lưỡi (zh/ch/sh) với thẳng lưỡi (z/c/s) ở: ${retroflexErrs.map((x) => `${x.char}(${x.pinyin})`).slice(0, 4).join('、')}.`);
    }
    if (nasalErrs.length > 0) {
      coachingTips.push(`Chú ý âm mũi cuối -n / -ng rõ nét ở: ${nasalErrs.map((x) => `${x.char}(${x.pinyin})`).slice(0, 4).join('、')}.`);
    }
    if (nlErrs.length > 0) {
      coachingTips.push(`Chú ý tách rõ phụ âm đầu n / l / r ở: ${nlErrs.map((x) => `${x.char}(${x.pinyin})`).slice(0, 4).join('、')}.`);
    }
    if (missedItems.length > 0) {
      const uniqMiss = Array.from(new Set(missedItems.map((m) => m.pinyin ? `${m.char}(${m.pinyin})` : m.char))).slice(0, 6);
      coachingTips.push(`Bấm vào các chữ màu đỏ để nghe chậm 0.7× và đọc lại: ${uniqMiss.join('、')}.`);
    }
    if (acousticMetrics?.qualityStatus && acousticMetrics.qualityStatus !== 'good') {
      coachingTips.push(acousticMetrics.qualityTipVi);
    }
    if (coachingTips.length === 0) {
      coachingTips.push(score >= 90 ? 'Phát âm tròn vành rõ chữ, nhịp điệu tự nhiên như người bản xứ!' : 'Nhấn rõ 4 thanh điệu tiếng Trung thêm chút nữa là đạt 100 điểm!');
    }

    const weakUnits = enrichedBreakdown
      .filter((b) => b.status === 'miss' || (b.status === 'close' && b.reason !== 'homophone'))
      .slice(0, 8)
      .map((b) => ({
        unit: b.char,
        pinyin: b.pinyin || '',
        status: b.status,
        spoken: b.spoken || '',
        reason: b.reason
      }));

    let praiseVi = '💪 Cố gắng thêm chút nữa nhé!';
    if (score >= 95) praiseVi = '🏆 Đỉnh cao! Phát âm chuẩn bản xứ!';
    else if (score >= 90) praiseVi = '🌟 Xuất sắc chuẩn bản xứ!';
    else if (score >= 75) praiseVi = '🎉 Rất tốt! Gần chuẩn bản xứ rồi!';
    else if (score >= 55) praiseVi = '👍 Khá ổn — Đã nắm được ý chính!';

    return {
      score,
      grade,
      tierLabel,
      matchedCount: exactHits + closeHits,
      totalCount: expChars.length,
      extraCount,
      charBreakdown: enrichedBreakdown,
      weakUnits,
      rubric,
      coachingTips,
      praiseVi,
      tipVi: coachingTips[0]
    };
  }

  // English or Vietnamese word-sequence DP scoring
  const expWords = isVi ? normalizeViWords(expRaw) : normalizeEnWords(expRaw);
  const spkWords = isVi ? normalizeViWords(spkRaw) : normalizeEnWords(spkRaw);
  const cmpFn = isVi ? compareViWords : compareEnWords;
  const { breakdown, extraCount, weightedHits, exactHits, closeHits } = alignUnitsDP(expWords, spkWords, cmpFn);

  const excessRatio = expWords.length > 0 ? Math.max(0, extraCount - Math.ceil(expWords.length * 0.25)) / expWords.length : 0;
  const extraPenalty = Math.min(18, Math.round(excessRatio * 20));
  const rawAcc = expWords.length > 0
    ? Math.max(0, Math.min(100, Math.round((weightedHits / expWords.length) * 100) - extraPenalty))
    : 85;
  const completenessPct = expWords.length > 0 ? Math.min(100, Math.round(((exactHits + closeHits) / expWords.length) * 100)) : 85;
  const rubric = buildFiveAxisRubric({
    accuracyPct: rawAcc,
    completenessPct,
    extraCount,
    totalUnits: Math.max(1, expWords.length),
    acousticMetrics
  });

  const score = exactHits === expWords.length && extraCount === 0 && expWords.length > 0
    ? 100
    : Math.max(0, Math.min(100, Math.round(rawAcc * 0.72 + rubric.completeness * 0.12 + rubric.fluency * 0.08 + rubric.clarity * 0.08)));
  const grade = score >= 90 ? 'S' : score >= 75 ? 'A' : score >= 55 ? 'B' : 'C';
  const tierLabel = score >= 95 ? 'S+ Chuẩn Bản Xứ' : score >= 90 ? 'S Xuất Sắc' : score >= 75 ? 'A Rất Tốt' : score >= 55 ? 'B Khá Ổn' : 'C Cần Luyện Thêm';

  const coachingTips = [];
  const missedWords = breakdown.filter((b) => b.status === 'miss').map((b) => b.char);
  const endingErrs = breakdown.filter((b) => b.reason === 'missing_ending').map((b) => b.char);
  const viToneErrs = breakdown.filter((b) => b.reason === 'vi_tone_diff').map((b) => b.char);

  if (endingErrs.length > 0) {
    coachingTips.push(`Chú ý bật rõ âm đuôi (-s / -ed / -t / -d) ở từ: ${endingErrs.slice(0, 4).join(', ')}.`);
  }
  if (!isVi && missedWords.some((w) => /th/.test(w))) {
    coachingTips.push(`Chú ý âm "th" (/θ/ð/) đặt nhẹ đầu lưỡi giữa 2 hàm răng ở: ${missedWords.filter((w) => /th/.test(w)).slice(0, 3).join(', ')}.`);
  }
  if (viToneErrs.length > 0) {
    coachingTips.push(`Chú ý phát âm chuẩn dấu thanh tiếng Việt ở: ${viToneErrs.slice(0, 5).join(', ')}.`);
  }
  if (missedWords.length > 0) {
    coachingTips.push(`Bấm vào từ màu đỏ để nghe lại chậm và lặp theo: ${Array.from(new Set(missedWords)).slice(0, 5).join(', ')}.`);
  }
  if (acousticMetrics?.qualityStatus && acousticMetrics.qualityStatus !== 'good') {
    coachingTips.push(acousticMetrics.qualityTipVi);
  }
  if (coachingTips.length === 0) {
    coachingTips.push(score >= 85 ? 'Phát âm rõ ràng, bật âm cuối tốt và ngữ điệu rất tự nhiên!' : 'Bấm Nghe mẫu để bắt chước trọng âm và ngữ điệu rồi thử lại nhé!');
  }

  const weakUnits = breakdown
    .filter((b) => b.status === 'miss' || (b.status === 'close' && (b.reason === 'missing_ending' || b.reason === 'vi_tone_diff')))
    .slice(0, 8)
    .map((b) => ({ unit: b.char, pinyin: '', status: b.status, spoken: b.spoken || '', reason: b.reason }));

  return {
    score,
    grade,
    tierLabel,
    matchedCount: exactHits + closeHits,
    totalCount: expWords.length,
    extraCount,
    charBreakdown: breakdown,
    weakUnits,
    rubric,
    coachingTips,
    praiseVi: score >= 90 ? '🌟 Xuất sắc! Phát âm chuẩn bản ngữ!' : score >= 75 ? '🎉 Rất tốt! Gần chuẩn bản xứ rồi!' : score >= 55 ? '👍 Khá ổn, luyện thêm chút nhé!' : '💪 Hãy đọc chậm và bật rõ từng từ nhé!',
    tipVi: coachingTips[0]
  };
}

// Known Whisper hallucination strings emitted when audio contains only fan noise / silence
const WHISPER_HALLUCINATION_RX = [
  /^thank\s+you\.?$/i,
  /^thanks\s+for\s+watching[.!]?$/i,
  /^please\s+subscribe/i,
  /^subtitles?\s+by/i,
  /^字幕由/i,
  /^请不吝点赞/,
  /^感谢观看/,
  /^謝謝觀看/,
  /^谢谢观看/,
  /^优优独播剧场/,
  /^mbc\s*뉴스/i,
  /^ご視聴ありがとうございました/,
  /^untertitel/i,
  /^[\s.,!?;:。，！？…·\-]+$/
];

function isLikelyWhisperHallucination(text = '', expectedText = '') {
  const clean = String(text || '').trim();
  if (!clean) return true;
  const expLow = String(expectedText || '').toLowerCase();
  if (expLow && (expLow.includes(clean.toLowerCase()) || clean.toLowerCase().includes(expLow))) {
    return false;
  }
  return WHISPER_HALLUCINATION_RX.some((rx) => rx.test(clean));
}

function extractWhisperText(res) {
  if (!res) return '';
  if (typeof res === 'string') return res.trim();
  const direct = String(res?.text || '').trim();
  if (direct) return direct;
  if (Array.isArray(res?.segments)) {
    return res.segments.map((s) => String(s?.text || '')).join('').trim();
  }
  if (Array.isArray(res?.words)) {
    return res.words.map((w) => String(w?.word || '')).join(' ').trim();
  }
  return '';
}

/**
 * Worker / Server handler for `POST /api/v1/scenarios/speech-score`.
 * Resilient 4-Stage STT pipeline + Multi-Language DP Pronunciation Scorer + Honest Diagnostics.
 */
export async function transcribeAndScoreSpeech(payload = {}, env = null) {
  const audioBase64 = String(payload.audioBase64 || '').trim();
  const expectedText = String(payload.expectedText || '').trim().slice(0, 320);
  const transcriptHint = String(payload.transcriptHint || '').trim().slice(0, 420);
  const acousticMetrics = payload.acousticMetrics && typeof payload.acousticMetrics === 'object'
    ? payload.acousticMetrics
    : null;
  const rawLang = String(payload.lang || 'zh').trim().toLowerCase();
  const langCode = rawLang.startsWith('vi') ? 'vi' : rawLang.startsWith('en') ? 'en' : 'zh';

  if (!audioBase64 && !transcriptHint) {
    return {
      ok: false,
      status: 400,
      diagnosticCode: 'empty_payload',
      error: 'Không nhận được dữ liệu âm thanh hoặc lời nói. Hãy nói gần Micro hơn nhé!'
    };
  }
  if (audioBase64.length > 5_200_000) {
    return {
      ok: false,
      status: 400,
      diagnosticCode: 'audio_too_long',
      error: 'Đoạn thu âm quá dài (tối đa ~20 giây mỗi lượt nói).'
    };
  }

  let transcript = '';
  let engine = 'browser_speech';
  const stageErrors = [];
  const hasWorkersAi = Boolean(env?.AI && typeof env.AI.run === 'function');

  if (audioBase64 && hasWorkersAi) {
    // Stage 1: Whisper Large v3 Turbo (vad_filter: false because client DSP already trimmed & auto-gained!)
    const turboPayload = {
      audio: audioBase64,
      task: 'transcribe',
      language: langCode,
      vad_filter: false
    };
    if (expectedText) {
      turboPayload.initial_prompt = expectedText.slice(0, 160);
    }

    try {
      const res1 = await env.AI.run('@cf/openai/whisper-large-v3-turbo', turboPayload);
      const txt1 = extractWhisperText(res1);
      if (txt1 && !isLikelyWhisperHallucination(txt1, expectedText)) {
        transcript = txt1;
        engine = 'workers_ai_whisper_v3_turbo';
      }
    } catch (err1) {
      stageErrors.push(`turbo_s1:${err1?.message || 'err'}`);
    }

    // Stage 2: Retry Turbo without initial_prompt & auto-detect language (fixes prompt rejection / mixed language)
    if (!transcript) {
      try {
        const res2 = await env.AI.run('@cf/openai/whisper-large-v3-turbo', {
          audio: audioBase64,
          task: 'transcribe',
          vad_filter: false
        });
        const txt2 = extractWhisperText(res2);
        if (txt2 && !isLikelyWhisperHallucination(txt2, expectedText)) {
          transcript = txt2;
          engine = 'workers_ai_whisper_v3_turbo_auto';
        }
      } catch (err2) {
        stageErrors.push(`turbo_s2:${err2?.message || 'err'}`);
      }
    }

    // Stage 3: Fallback to standard `@cf/openai/whisper` (compact Base64 first, bounded byte-array second)
    if (!transcript) {
      try {
        let res3 = null;
        try {
          res3 = await env.AI.run('@cf/openai/whisper', { audio: audioBase64 });
        } catch {
          if (audioBase64.length <= 360_000) {
            const binaryStr = atob(audioBase64);
            const bytes = new Uint8Array(binaryStr.length);
            for (let i = 0; i < binaryStr.length; i += 1) bytes[i] = binaryStr.charCodeAt(i);
            res3 = await env.AI.run('@cf/openai/whisper', { audio: Array.from(bytes) });
          }
        }
        const txt3 = extractWhisperText(res3);
        if (txt3 && !isLikelyWhisperHallucination(txt3, expectedText)) {
          transcript = txt3;
          engine = 'workers_ai_whisper';
        }
      } catch (err3) {
        stageErrors.push(`whisper_s3:${err3?.message || 'err'}`);
      }
    }
  }

  // Stage 4: Fallback to live browser SpeechRecognition caption if cloud Whisper returned empty or local dev
  if (!transcript && transcriptHint) {
    transcript = transcriptHint;
    engine = 'browser_speech';
  }

  const whisperError = stageErrors.join(' | ');

  if (!transcript) {
    let diagnosticCode = 'no_speech_detected';
    let tipVi = 'Chưa nghe rõ giọng nói. Hãy đưa miệng gần Micro (~15–20cm), nói rõ từng chữ rồi bấm "Dừng & Chấm" nhé!';
    if (acousticMetrics?.qualityStatus === 'silent') {
      diagnosticCode = 'mic_silent';
      tipVi = acousticMetrics.qualityTipVi || 'Micro đang thu im lặng (0 dB). Hãy kiểm tra nút tắt tiếng (Mute) trên tai nghe/máy tính!';
    } else if (acousticMetrics?.qualityStatus === 'too_short') {
      diagnosticCode = 'too_short';
      tipVi = acousticMetrics.qualityTipVi || 'Đoạn thu quá ngắn (<0.35s). Hãy nói trọn vẹn câu rồi mới bấm dừng!';
    } else if (!hasWorkersAi) {
      diagnosticCode = 'local_stt_unavailable';
      tipVi = 'Máy chủ Local chưa cấu hình Cloudflare AI Whisper và trình duyệt chưa trả về chữ nhận diện. Hãy dùng Chrome/Edge (hoặc triển khai trên Cloudflare Workers) để AI Whisper nhận diện mọi trình duyệt!';
    } else if (whisperError) {
      diagnosticCode = 'whisper_error';
      tipVi = 'Hệ thống AI Whisper tạm thời bận — bạn hãy bấm thử nói lại ngay (hoặc kiểm tra kết nối mạng)!';
    }

    const emptyEval = evaluatePronunciationScore(expectedText, '', langCode, acousticMetrics);
    return {
      ok: true,
      noSpeechDetected: true,
      transcript: '',
      engine: hasWorkersAi ? engine : 'none',
      diagnosticCode,
      whisperError,
      localNoCloudAi: !hasWorkersAi,
      acousticMetrics,
      ...emptyEval,
      tipVi
    };
  }

  const evalRes = evaluatePronunciationScore(expectedText, transcript, langCode, acousticMetrics);
  return {
    ok: true,
    noSpeechDetected: false,
    transcript,
    engine,
    diagnosticCode: 'ok',
    whisperError,
    acousticMetrics,
    ...evalRes
  };
}
