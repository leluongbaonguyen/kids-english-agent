/**
 * hsk100QuestionComposer.js — Official CTI HSK 3.0 (Nov 2025 / July 2026)
 * Authentic Dialogue-Driven 100-Unique-Question Exam Composer & Real-Time Timing Engine
 *
 * Strictly aligns with latest CTI HSK 3.0 structure per level:
 *  - HSK 1 (40p: Nghe 15p · Đọc 25p): 45 Hội thoại Nghe + 55 Đọc đối thoại & tình huống (KHÔNG viết tay 认写分离!)
 *  - HSK 2 (60p: Nghe 20p · Đọc 25p · Viết 15p): 35 Hội thoại Nghe + 40 Đọc đối thoại + 25 Viết khởi đầu HSK 3.0
 *  - HSK 3–6 (85p–135p): 35 Hội thoại Nghe + 40 Đọc đối thoại/Ngữ pháp/语病 + 22 Viết + 3 Nói HSKK
 *  - HSK 7–9 (200p · 一卷三级): 30 Hội thoại học thuật + 35 Đọc + 15 Viết + 15 Dịch Việt↔Trung + 5 Nói Cao Đẳng
 *
 * EVERY Listening item is a REAL multi-speaker Chinese dialogue (`男：` & `女：`, 2–4 turns)
 * with structured `dialogueTurns` and alternating Beijing Male/Female neural TTS!
 */

import { loadHsk30Level } from './hsk30VocabService.js';
import { getTierBlueprint, buildOfficialHskSectionTimers } from '../constants/hskCbtBlueprints.js';
import { assignUniqueVisualsToExam } from './examUniqueVisualEngine.js';
import { auditAndDeduplicateExam } from './examUniquenessGuard.js';
import { UNIVERSAL_ZH_ACADEMIC_PACKS } from '../constants/universal2000ZhAcademic.js';
import { UNIVERSAL_ZH_DAILY_PACKS } from '../constants/universal2000ZhDaily.js';

export const HSK_TARGET_QUESTIONS = 100;

const VI_DIACRITIC_ZH_RE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

let UNIVERSAL_ZH_FLAT_CACHE = null;
function getUniversalZhFlatPool() {
  if (UNIVERSAL_ZH_FLAT_CACHE) return UNIVERSAL_ZH_FLAT_CACHE;
  const academic = [];
  const daily = [];
  const flatten = (packs, register, out) => {
    for (const pack of packs) {
      const items = Array.isArray(pack?.items) ? pack.items : [];
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const [chunkedZh, py, targetZh, targetPy, dists, viTranslation, targetMeaning, hanViet, _writeHz, microNote] = it || [];
        if (!chunkedZh || !targetZh || !Array.isArray(dists) || dists.length !== 3) continue;
        const fullZh = String(chunkedZh).replace(/\|/g, '').trim();
        if (!fullZh.includes(targetZh)) continue;
        const allOpts = [targetZh, ...dists];
        if (allOpts.some((o) => !o || VI_DIACRITIC_ZH_RE.test(o))) continue;
        out.push({
          key: `${pack.patternId}-${i}`,
          register,
          hsk: Number(pack.hsk) || (register === 'academic' ? 5 : 2),
          patternName: pack.name || 'CTI 3.0 语境',
          formula: pack.formula || '',
          fullZh,
          py: py || '',
          targetZh,
          targetPy: targetPy || '',
          dists,
          viTranslation: viTranslation || '',
          targetMeaning: targetMeaning || '',
          hanViet: hanViet || '',
          microNote: microNote || ''
        });
      }
    }
  };
  flatten(UNIVERSAL_ZH_ACADEMIC_PACKS, 'academic', academic);
  flatten(UNIVERSAL_ZH_DAILY_PACKS, 'daily', daily);
  UNIVERSAL_ZH_FLAT_CACHE = { academic, daily };
  return UNIVERSAL_ZH_FLAT_CACHE;
}

function rotatedSlice(arr, offset, count) {
  const n = arr.length;
  if (n === 0 || count <= 0) return [];
  const start = ((offset % n) + n) % n;
  const out = [];
  const take = Math.min(count, n);
  for (let i = 0; i < take; i += 1) {
    out.push(arr[(start + i) % n]);
  }
  return out;
}

function extractExamNumber(baseExam) {
  if (Number.isFinite(Number(baseExam?.examNumber)) && Number(baseExam.examNumber) > 0) {
    return Number(baseExam.examNumber);
  }
  const m = String(baseExam?.id || '').match(/(\d+)\s*$/);
  return m ? Math.max(1, Number(m[1])) : 1;
}

function hashSeed(str = '') {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed) {
  let a = Number(seed) >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffleWithRng(rng, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// =========================================================================
// 1. 18 CURATED FLAGSHIP MULTI-TURN BEIJING DIALOGUES (HSK 1–9)
// =========================================================================

const CURATED_LISTENING_DIALOGUES = [
  {
    lv: 1,
    sceneKey: 'train',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Hành khách Nam', zh: '请问，去北京的高铁几点开车？', py: 'Qǐngwèn, qù Běijīng de gāotiě jǐ diǎn kāichē?' },
      { speaker: '女', roleVi: 'Nhân viên nhà ga', zh: '九点半开车，现在才八点四十五，您不用着急，在三号检票口候车就行。', py: 'Jiǔ diǎn bàn kāichē, xiànzài cái bā diǎn sìshíwǔ, nín búyòng zháojí, zài sānhào jiǎnpiàokǒu hòuchē jiù xíng.' }
    ],
    audioText: '男：请问，去北京的高铁几点开车？\n女：九点半开车，现在才八点四十五，您不用着急，在三号检票口候车就行。\n问：去北京的高铁几点开车？',
    promptZh: '根据这段对话，去北京的高铁几点开车？',
    promptPinyin: 'Gēnjù zhè duàn duìhuà, qù Běijīng de gāotiě jǐ diǎn kāichē?',
    options: [
      { id: 'A', text: '8点45分', pinyin: 'bā diǎn sìshíwǔ fēn', vi: '8 giờ 45 (giờ hiện tại)' },
      { id: 'B', text: '9点30分', pinyin: 'jiǔ diǎn bàn', vi: '9 giờ rưỡi' },
      { id: 'C', text: '9点15分', pinyin: 'jiǔ diǎn yí kè', vi: '9 giờ 15' },
      { id: 'D', text: '10点整', pinyin: 'shí diǎn zhěng', vi: '10 giờ đúng' }
    ],
    correctIndex: 1,
    explanation: 'Nhân viên nhà ga trả lời rõ: "九点半开车" (9 giờ rưỡi tàu chạy), còn 8 giờ 45 là giờ hiện tại → Đáp án B.'
  },
  {
    lv: 1,
    sceneKey: 'cafe',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Nhân viên quán cà phê', zh: '您好，欢迎光临！请问您想喝点儿什么？咖啡还是绿茶？', py: 'Nínhǎo, huānyíng guānglín! Qǐngwèn nín xiǎng hē diǎnr shénme? Kāfēi háishi lǜchá?' },
      { speaker: '男', roleVi: 'Khách Nam', zh: '今天有点儿冷，给我来一杯热绿茶吧，不要加糖，谢谢！', py: 'Jīntiān yǒudiǎnr lěng, gěi wǒ lái yì bēi rè lǜchá ba, búyào jiātáng, xièxie!' }
    ],
    audioText: '女：您好，欢迎光临！请问您想喝点儿什么？咖啡还是绿茶？\n男：今天有点儿冷，给我来一杯热绿茶吧，不要加糖，谢谢！\n问：男的想喝什么？',
    promptZh: '对话中，男的最后点了什么饮料？',
    promptPinyin: 'Duìhuà zhōng, nán de zuìhòu diǎnle shénme yǐnliào?',
    options: [
      { id: 'A', text: '冰美式咖啡', pinyin: 'bīng Měishì kāfēi', vi: 'Cà phê đá' },
      { id: 'B', text: '不加糖的热绿茶', pinyin: 'bù jiātáng de rè lǜchá', vi: 'Trà xanh nóng không đường' },
      { id: 'C', text: '热牛奶加糖', pinyin: 'rè niúnǎi jiātáng', vi: 'Sữa nóng thêm đường' },
      { id: 'D', text: '冰苹果汁', pinyin: 'bīng píngguǒzhī', vi: 'Nước táo đá' }
    ],
    correctIndex: 1,
    explanation: 'Khách nam gọi rõ: "给我来一杯热绿茶吧，不要加糖" (trà xanh nóng không đường) → Đáp án B.'
  },
  {
    lv: 2,
    sceneKey: 'hospital',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Đồng nghiệp Nữ', zh: '你脸色看起来不太好，是不是感冒了？', py: 'Nǐ liǎnsè kàn qǐlái bú tài hǎo, shì búshì gǎnmào le?' },
      { speaker: '男', roleVi: 'Đồng nghiệp Nam', zh: '昨天晚上加班太晚，今天有点儿发烧，下午准备请半天假去医院看看。', py: 'Zuótiān wǎnshang jiābān tài wǎn, jīntiān yǒudiǎnr fāshāo, xiàwǔ zhǔnbèi qǐng bàntiān jià qù yīyuàn kànkan.' }
    ],
    audioText: '女：你脸色看起来不太好，是不是感冒了？\n男：昨天晚上加班太晚，今天有点儿发烧，下午准备请半天假去医院看看。\n问：男的下午打算去哪儿？',
    promptZh: '男的今天下午打算做什么？',
    promptPinyin: 'Nán de jīntiān xiàwǔ dǎsuàn zuò shénme?',
    options: [
      { id: 'A', text: '留在公司继续加班', pinyin: 'liú zài gōngsī jiābān', vi: 'Ở lại công ty tăng ca' },
      { id: 'B', text: '请假去医院看病', pinyin: 'qǐngjià qù yīyuàn kànbìng', vi: 'Xin nghỉ đi bệnh viện khám bệnh' },
      { id: 'C', text: '去公园跑步锻炼', pinyin: 'qù gōngyuán pǎobù', vi: 'Ra công viên chạy bộ' },
      { id: 'D', text: '去超市买水果', pinyin: 'qù chāoshì mǎi shuǐguǒ', vi: 'Đi siêu thị mua hoa quả' }
    ],
    correctIndex: 1,
    explanation: 'Người nam bị sốt nhẹ nên chiều xin nghỉ nửa ngày đi bệnh viện khám ("请半天假去医院看看") → Đáp án B.'
  },
  {
    lv: 2,
    sceneKey: 'market',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Khách mua hàng', zh: '老板，这筐红苹果怎么卖？甜不甜？', py: 'Lǎobǎn, zhè kuāng hóng píngguǒ zěnme mài? Tián bu tián?' },
      { speaker: '女', roleVi: 'Chủ sạp hoa quả', zh: '十块钱一斤，刚摘的，又脆又甜。要是买三斤，我算你二十五块！', py: 'Shí kuài qián yì jīn, gāng zhāi de, yòu cuì yòu tián. Yàoshi mǎi sān jīn, wǒ suàn nǐ èrshíwǔ kuài!' },
      { speaker: '男', roleVi: 'Khách mua hàng', zh: '真划算，那给我挑三斤吧。', py: 'Zhēn huásuàn, nà gěi wǒ tiāo sān jīn ba.' }
    ],
    audioText: '男：老板，这筐红苹果怎么卖？甜不甜？\n女：十块钱一斤，刚摘的，又脆又甜。要是买三斤，我算你二十五块！\n男：真划算，那给我挑三斤吧。\n问：男的一共要付多少钱？',
    promptZh: '听完这段买水果对话，男的一共要付多少钱？',
    promptPinyin: 'Tīngwán zhè duàn mǎi shuǐguǒ duìhuà, nán de yígòng yào fù duōshao qián?',
    options: [
      { id: 'A', text: '10块钱', pinyin: 'shí kuài qián', vi: 'Giá lẻ 1 cân' },
      { id: 'B', text: '20块钱', pinyin: 'èrshí kuài qián', vi: 'Sai số' },
      { id: 'C', text: '25块钱', pinyin: 'èrshíwǔ kuài qián', vi: 'Giá ưu đãi khi mua 3 cân' },
      { id: 'D', text: '30块钱', pinyin: 'sānshí kuài qián', vi: 'Chưa giảm giá' }
    ],
    correctIndex: 2,
    explanation: 'Bẫy tính tiền chuẩn HSK 2: giá lẻ 10 tệ/cân, nhưng mua 3 cân chủ quán giảm chỉ tính 25 tệ ("算你二十五块") → Đáp án C.'
  },
  {
    lv: 2,
    sceneKey: 'rain',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Bạn Nữ', zh: '外面突然下起大雨了，你出门带雨伞了吗？', py: 'Wàimiàn tūrán xiàqǐ dàyǔ le, nǐ chūmén dài yǔsǎn le ma?' },
      { speaker: '男', roleVi: 'Bạn Nam', zh: '没带呢，早上出门时还出太阳，早知道看一眼天气预报就好了。', py: 'Méi dài ne, zǎoshang chūmén shí hái chū tàiyáng, zǎo zhīdào kàn yì yǎn tiānqì yùbào jiù hǎo le.' },
      { speaker: '女', roleVi: 'Bạn Nữ', zh: '别担心，我包里正好放着一把折叠伞，借你用吧。', py: 'Bié dānxīn, wǒ bāo lǐ zhènghǎo fàngzhe yì bǎ zhédiésǎn, jiè nǐ yòng ba.' }
    ],
    audioText: '女：外面突然下起大雨了，你出门带雨伞了吗？\n男：没带呢，早上出门时还出太阳，早知道看一眼天气预报就好了。\n女：别担心，我包里正好放着一把折叠伞，借你用吧。\n问：根据对话，下面哪项是对的？',
    promptZh: '根据这段雨天对话，可以知道什么？',
    promptPinyin: 'Gēnjù zhè duàn yǔtiān duìhuà, kěyǐ zhīdào shénme?',
    options: [
      { id: 'A', text: '男的早上出门时没带雨伞', pinyin: 'méi dài yǔsǎn', vi: 'Người nam không mang ô theo' },
      { id: 'B', text: '女的也没带雨伞', pinyin: 'nǚ de yě méi dài', vi: 'Người nữ có ô gập cho mượn' },
      { id: 'C', text: '外面的大雨已经停了', pinyin: 'dàyǔ yǐjīng tíng le', vi: 'Trời vừa đổ mưa lớn' },
      { id: 'D', text: '男的出门前仔细看了天气预报', pinyin: 'kànle tiānqì yùbào', vi: 'Anh ấy tiếc vì đã không xem' }
    ],
    correctIndex: 0,
    explanation: 'Người nam nói rõ "没带呢" (không mang ô) vì sáng trời nắng, người nữ liền cho mượn ô gập → Đáp án A.'
  },
  {
    lv: 3,
    sceneKey: 'airport',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Hành khách Nam', zh: '不好意思，请问飞往上海的东航航班在哪个登机口？', py: 'Bù hǎoyìsi, qǐngwèn fēiwǎng Shànghǎi de Dōngháng hángbān zài nǎge dēngjīkǒu?' },
      { speaker: '女', roleVi: 'Nhân viên sân bay', zh: '原本在12号登机口，但刚才广播通知改到了18号，离这里步行五分钟，请您抓紧时间。', py: 'Yuánběn zài shíèr hào dēngjīkǒu, dàn gāngcái guǎngbō tōngzhī gǎidào le shíbā hào, lí zhèlǐ bùxíng wǔ fēnzhōng, qǐng nín zhuājǐn shíjiān.' }
    ],
    audioText: '男：不好意思，请问飞往上海的东航航班在哪个登机口？\n女：原本在12号登机口，但刚才广播通知改到了18号，离这里步行五分钟，请您抓紧时间。\n问：男的现在应该去几号登机口？',
    promptZh: '在机场对话中，男的现在应该去几号登机口？',
    promptPinyin: 'Zài jīchǎng duìhuà zhōng, nán de xiànzài yīnggāi qù jǐ hào dēngjīkǒu?',
    options: [
      { id: 'A', text: '12号登机口', pinyin: 'shíèr hào', vi: 'Cửa cũ trước khi đổi' },
      { id: 'B', text: '15号登机口', pinyin: 'shíwǔ hào', vi: 'Không nhắc tới' },
      { id: 'C', text: '18号登机口', pinyin: 'shíbā hào', vi: 'Cửa mới vừa đổi theo loa phát thanh' },
      { id: 'D', text: '20号登机口', pinyin: 'èrshí hào', vi: 'Không nhắc tới' }
    ],
    correctIndex: 2,
    explanation: 'Bẫy đổi thông tin CTI HSK 3 ("原本…但刚才改到了…"): cửa cũ 12 đã đổi sang 18 → Đáp án C.'
  },
  {
    lv: 3,
    sceneKey: 'library',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Sinh viên Nữ', zh: '老师您好，这本《现代汉语词典》我能借回家看一个月吗？', py: 'Lǎoshī nínhǎo, zhè běn Xiàndài Hànyǔ Cídiǎn wǒ néng jiè huíjiā kàn yí gè yuè ma?' },
      { speaker: '男', roleVi: 'Thủ thư Nam', zh: '图书馆规定普通读物可以外借三十天，但大型词典和工具书只能在馆内阅览，不能带出大门。', py: 'Túshūguǎn guīdìng pǔtōng dúwù kěyǐ wàijiè sānshí tiān, dàn dàxíng cídiǎn hé gōngjùshū zhǐ néng zài guǎn nèi yuèlǎn, bù néng dàichū dàmén.' }
    ],
    audioText: '女：老师您好，这本《现代汉语词典》我能借回家看一个月吗？\n男：图书馆规定普通读物可以外借三十天，但大型词典和工具书只能在馆内阅览，不能带出大门。\n问：关于这本汉语词典，下列哪项正确？',
    promptZh: '关于这本《现代汉语词典》，下列哪项正确？',
    promptPinyin: 'Guānyú zhè běn Xiàndài Hànyǔ Cídiǎn, xiàliè nǎ xiàng zhèngquè?',
    options: [
      { id: 'A', text: '可以借回家看三十天', pinyin: 'kěyǐ wàijiè sānshí tiān', vi: 'Chỉ áp dụng cho sách thường' },
      { id: 'B', text: '只能在图书馆内阅览', pinyin: 'zhǐ néng zài guǎn nèi yuèlǎn', vi: 'Chỉ đọc tại thư viện, không mang về' },
      { id: 'C', text: '交押金后就能带回家', pinyin: 'jiāo yājīn', vi: 'Không đề cập' },
      { id: 'D', text: '明天才允许学生翻阅', pinyin: 'míngtiān cái yǔnxǔ', vi: 'Không đề cập' }
    ],
    correctIndex: 1,
    explanation: 'Thủ thư nói rõ từ điển và sách tra cứu chỉ đọc tại chỗ trong thư viện ("只能在馆内阅览") → Đáp án B.'
  },
  {
    lv: 4,
    sceneKey: 'office',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Trưởng nhóm Nam', zh: '张经理，下周的季度汇报材料我已经整理好了，您看还需要补充哪些数据？', py: 'Zhāng jīnglǐ, xià zhōu de jìdù huìbào cáiliào wǒ yǐjīng zhěnglǐ hǎo le, nín kàn hái xūyào bǔchōng nǎxiē shùjù?' },
      { speaker: '女', roleVi: 'Giám đốc Trương', zh: '整体框架非常清晰，不过最好把华东区和华南区的同比增长率分开画成折线图，客户一眼就能看明白。', py: 'Zhěngtǐ kuàngjià fēicháng qīngxī, búguò zuìhǎo bǎ Huádōngqū hé Huánánqū de tóngbǐ zēngzhǎnglǜ fēnkāi huàchéng zhéxiàntú, kèhù yìyǎn jiù néng kàn míngbai.' }
    ],
    audioText: '男：张经理，下周的季度汇报材料我已经整理好了，您看还需要补充哪些数据？\n女：整体框架非常清晰，不过最好把华东区和华南区的同比增长率分开画成折线图，客户一眼就能看明白。\n问：张经理希望在汇报材料中补充什么？',
    promptZh: '在办公室汇报对话中，张经理希望补充什么内容？',
    promptPinyin: 'Zài bàngōngshì huìbào duìhuà zhōng, Zhāng jīnglǐ xīwàng bǔchōng shénme nèiróng?',
    options: [
      { id: 'A', text: '将两个大区的增长率分开画成折线图', pinyin: 'huàchéng zhéxiàntú', vi: 'Vẽ riêng biểu đồ đường tỷ lệ tăng trưởng 2 khu vực' },
      { id: 'B', text: '推翻并重写整份汇报框架', pinyin: 'chóngxiě kuàngjià', vi: 'Giám đốc khen khung đã rất rõ' },
      { id: 'C', text: '把汇报会推迟到下个季度', pinyin: 'tuīchí dào xià jìdù', vi: 'Không đề cập' },
      { id: 'D', text: '删除华南区的销售记录', pinyin: 'shānchú jìlù', vi: 'Trái nội dung' }
    ],
    correctIndex: 0,
    explanation: 'Ý chốt sau từ chuyển hướng "不过": vẽ riêng tỷ lệ tăng trưởng Hoa Đông và Hoa Nam thành biểu đồ đường ("画成折线图") → Đáp án A.'
  },
  {
    lv: 5,
    sceneKey: 'mountain',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Phóng viên Nữ', zh: '很多人觉得假期去偏远山区徒步既晒又累，您为什么每年都坚持去？', py: 'Hěnduō rén juéde jiàqī qù piānyuǎn shānqū túbù jì shài yòu lèi, nín wèishénme měinián dōu jiānchí qù?' },
      { speaker: '男', roleVi: 'Kỹ sư Nam', zh: '平时在城市里每天盯着电脑屏幕，节奏太快了。走进山林听听风声、出一身汗，回来以后反而思路更清楚、工作效率更高。', py: 'Píngshí zài chéngshì lǐ měitiān dīngzhe diànnǎo píngmù, jiézòu tài kuài le. Zǒujìn shānlín tīngting fēngshēng, chū yìshēn hàn, huílái yǐhòu fǎn’ér sīlù gèng qīngchu, gōngzuò xiàolǜ gèng gāo.' }
    ],
    audioText: '女：很多人觉得假期去偏远山区徒步既晒又累，您为什么每年都坚持去？\n男：平时在城市里每天盯着电脑屏幕，节奏太快了。走进山林听听风声、出一身汗，回来以后反而思路更清楚、工作效率更高。\n问：男的为什么坚持去山区徒步？',
    promptZh: '对话中，男的每年坚持去山区徒步的主要原因是什么？',
    promptPinyin: 'Duìhuà zhōng, nán de měinián jiānchí qù shānqū túbù de zhǔyào yuányīn shì shénme?',
    options: [
      { id: 'A', text: '能放松身心并提升回来后的思维与工作效率', pinyin: 'tígāo gōngzuò xiàolǜ', vi: 'Thư giãn, đầu óc minh mẫn và nâng hiệu suất làm việc' },
      { id: 'B', text: '因为公司规定员工必须参加户外团建', pinyin: 'gōngsī guīdìng', vi: 'Không đề cập' },
      { id: 'C', text: '山区民宿价格比市区酒店便宜一半', pinyin: 'jiàgé piányi', vi: 'Không đề cập' },
      { id: 'D', text: '他打算辞职搬到山里长期隐居', pinyin: 'cízhí bānjiā', vi: 'Suy diễn sai' }
    ],
    correctIndex: 0,
    explanation: 'Người nam giải thích đi bộ đường dài giữa núi rừng giúp đầu óc sáng suốt và làm việc hiệu quả hơn ("思路更清楚、工作效率更高") → Đáp án A.'
  },
  {
    lv: 6,
    sceneKey: 'shop',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Người dẫn chương trình', zh: '林教授，您觉得实体书店和精品店在电商冲击下还有生存空间吗？', py: 'Lín jiàoshòu, nín juéde shítǐ shūdiàn hé jīngpǐndiàn zài diànshāng chōngjī xià hái yǒu shēngcún kōngjiān ma?' },
      { speaker: '女', roleVi: 'Giáo sư Lâm', zh: '如果只靠打价格战卖打折货，确实很难与网店竞争；但把美学空间、文化沙龙和面对面体验结合起来的门店，反而吸引了越来越多年轻消费者。', py: 'Rúguǒ zhǐ kào dǎ jiàgézhàn mài dǎzhéhuò, quèshí hěn nán yǔ wǎngdiàn jìngzhēng; dàn bǎ měixué kōngjiān, wénhuà shālóng hé miànduìmiàn tǐyàn jiéhé qǐlái de méndiàn, fǎn’ér xīyǐn le yuèláiyuè duō niánqīng xiāofèizhě.' }
    ],
    audioText: '男：林教授，您觉得实体书店和精品店在电商冲击下还有生存空间吗？\n女：如果只靠打价格战卖打折货，确实很难与网店竞争；但把美学空间、文化沙龙和面对面体验结合起来的门店，反而吸引了越来越多年轻消费者。\n问：女的认为实体门店突围的关键是什么？',
    promptZh: '女的认为实体门店在电商时代赢得年轻人的关键是什么？',
    promptPinyin: 'Nǚ de rènwéi shítǐ méndiàn yíngdé niánqīngrén de guānjiàn shì shénme?',
    options: [
      { id: 'A', text: '融合美学空间、文化沙龙与沉浸式线下体验', pinyin: 'rónghé wénhuà tǐyàn', vi: 'Kết hợp không gian thẩm mỹ, tọa đàm và trải nghiệm trực tiếp' },
      { id: 'B', text: '把商品价格压低到比所有网店更便宜', pinyin: 'dǎ jiàgézhàn', vi: 'Giáo sư nói rõ cạnh tranh giá rất khó thắng' },
      { id: 'C', text: '关闭全部实体门店只做短视频直播', pinyin: 'guānbì méndiàn', vi: 'Trái quan điểm' },
      { id: 'D', text: '禁止年轻顾客在店内拍照打卡', pinyin: 'jìnzhǐ pāizhào', vi: 'Không đề cập' }
    ],
    correctIndex: 0,
    explanation: 'Giáo sư Lâm nhấn mạnh sau "但": kết hợp không gian thẩm mỹ, tọa đàm văn hóa và trải nghiệm trực tiếp → Đáp án A.'
  },
  {
    lv: 3,
    sceneKey: 'warehouse',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Quản lý kho vận', zh: '小王，发往河内的那批冷链货箱都装车了吗？', py: 'Xiǎo Wáng, fāwǎng Hénèi de nà pī lěngliàn huòxiāng dōu zhuāngchē le ma?' },
      { speaker: '男', roleVi: 'Kỹ thuật viên Vương', zh: '正在核对最后两箱的温度传感器，十分钟后就能封箱发车，保证准时送达口岸。', py: 'Zhèngzài héduì zuìhòu liǎng xiāng de wēndù chuángǎnqì, shí fēnzhōng hòu jiù néng fēngxiāng fāchē, bǎozhèng zhǔnshí sòngdá kǒu’àn.' }
    ],
    audioText: '女：小王，发往河内的那批冷链货箱都装车了吗？\n男：正在核对最后两箱的温度传感器，十分钟后就能封箱发车，保证准时送达口岸。\n问：男的现在正在做什么？',
    promptZh: '在物流仓库对话中，小王现在正在做什么？',
    promptPinyin: 'Zài wùliú cāngkù duìhuà zhōng, Xiǎo Wáng xiànzài zhèngzài zuò shénme?',
    options: [
      { id: 'A', text: '核对最后两箱货物的温度传感器', pinyin: 'héduì wēndù chuángǎnqì', vi: 'Kiểm tra cảm biến nhiệt độ 2 thùng cuối' },
      { id: 'B', text: '已经开车离开口岸了', pinyin: 'yǐjīng fāchē', vi: '10 phút nữa mới xuất phát' },
      { id: 'C', text: '通知客户取消这批订单', pinyin: 'qǔxiāo dìngdān', vi: 'Không đề cập' },
      { id: 'D', text: '维修坏掉的货架', pinyin: 'wéixiū huòjià', vi: 'Không đề cập' }
    ],
    correctIndex: 0,
    explanation: 'Tiểu Vương nói rõ đang kiểm tra cảm biến nhiệt độ của 2 thùng hàng cuối ("正在核对最后两箱的温度传感器") → Đáp án A.'
  },
  {
    lv: 4,
    sceneKey: 'shop',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Khách mua áo', zh: '请问这件羊绒毛衣有中号吗？我刚试穿的大号袖子稍微长了一点儿。', py: 'Qǐngwèn zhè jiàn yángróng máoyī yǒu zhōnghào ma? Wǒ gāng shìchuān de dàhào xiùzi shāowēi cháng le yìdiǎnr.' },
      { speaker: '男', roleVi: 'Nhân viên cửa hàng', zh: '中号米白色的刚好卖完了，不过仓库里还有一件浅灰色的中号，而且今天会员能打八五折。', py: 'Zhōnghào mǐbáisè de gānghǎo màiwán le, búguò cāngkù lǐ hái yǒu yí jiàn qiǎnhuīsè de zhōnghào, érqiě jīntiān huìyuán néng dǎ bāwǔzhé.' }
    ],
    audioText: '女：请问这件羊绒毛衣有中号吗？我刚试穿的大号袖子稍微长了一点儿。\n男：中号米白色的刚好卖完了，不过仓库里还有一件浅灰色的中号，而且今天会员能打八五折。\n问：关于这件毛衣，下列哪项正确？',
    promptZh: '听完服装店对话，下列哪项符合实际情况？',
    promptPinyin: 'Tīngwán fúzhuāngdiàn duìhuà, xiàliè nǎ xiàng fúhé shíjì qíngkuàng?',
    options: [
      { id: 'A', text: '仓库里还有一件浅灰色中号，会员可享八五折', pinyin: 'qiǎnhuīsè zhōnghào · bāwǔzhé', vi: 'Còn 1 chiếc cỡ M màu xám nhạt, hội viên giảm 15% (8.5 chiết)' },
      { id: 'B', text: '米白色中号库存非常充足', pinyin: 'mǐbáisè kùcún chōngzú', vi: 'Màu trắng kem cỡ M vừa bán hết' },
      { id: 'C', text: '女的觉得大号袖子太短了', pinyin: 'xiùzi tài duǎn', vi: 'Cô ấy nói tay áo cỡ L hơi dài' },
      { id: 'D', text: '今天店里所有毛衣都不打折', pinyin: 'bù dǎzhé', vi: 'Hội viên được hưởng ưu đãi 85%' }
    ],
    correctIndex: 0,
    explanation: 'Nhân viên nói rõ cỡ M màu trắng kem đã hết nhưng còn 1 chiếc cỡ M màu xám nhạt và hội viên được tính giá 85% ("打八五折" = giảm 15%) → Đáp án A.'
  }
];

// =========================================================================
// 2. CURATED CTI 3.0 GRAMMAR, ERROR-SPOT, WORD-ORDER, TRANSLATION & HSKK POOLS
// =========================================================================

const CURATED_GRAMMAR_DRILLS = [
  {
    lv: 2,
    promptZh: 'A：你妹妹的汉语说得怎么样？\nB：她的汉语说得（　　）我流利得多！',
    promptPinyin: 'A: Nǐ mèimei de Hànyǔ shuō de zěnmeyàng? — B: Tā de Hànyǔ shuō de (   ) wǒ liúlì de duō!',
    options: [
      { id: 'A', text: '比', pinyin: 'bǐ', vi: 'hơn (câu so sánh)' },
      { id: 'B', text: '跟', pinyin: 'gēn', vi: 'cùng / giống' },
      { id: 'C', text: '从', pinyin: 'cóng', vi: 'từ' },
      { id: 'D', text: '离', pinyin: 'lí', vi: 'cách' }
    ],
    correctIndex: 0,
    explanation: 'Cấu trúc so sánh hơn mức độ lớn chuẩn HSK 2: A + 比 + B + Tính từ + 得多 → 比.'
  },
  {
    lv: 2,
    promptZh: 'A：你去年去北京参加比赛，是怎么去的？\nB：我（　　）坐飞机去北京（　　）。',
    promptPinyin: 'A: Nǐ qùnián qù Běijīng cānjiā bǐsài, shì zěnme qù de? — B: Wǒ (   ) zuò fēijī qù Běijīng (   ).',
    options: [
      { id: 'A', text: '是……的', pinyin: 'shì ... de', vi: 'nhấn mạnh phương thức quá khứ' },
      { id: 'B', text: '一边……一边', pinyin: 'yìbiān ... yìbiān', vi: 'vừa... vừa...' },
      { id: 'C', text: '虽然……但是', pinyin: 'suīrán ... dànshì', vi: 'tuy... nhưng...' },
      { id: 'D', text: '因为……所以', pinyin: 'yīnwèi ... suǒyǐ', vi: 'bởi vì... cho nên...' }
    ],
    correctIndex: 0,
    explanation: 'Câu nhấn mạnh phương tiện của hành động đã xảy ra năm ngoái dùng cấu trúc 是……的 → Đáp án A.'
  },
  {
    lv: 3,
    promptZh: 'A：桌子上的合同放哪儿了？\nB：我刚才已经（　　）那些重要文件收进抽屉里了，放心吧。',
    promptPinyin: 'A: Zhuōzi shàng de hétong fàng nǎr le? — B: Wǒ gāngcái yǐjīng (   ) nàxiē zhòngyào wénjiàn shōu jìn chōuti lǐ le.',
    options: [
      { id: 'A', text: '把', pinyin: 'bǎ', vi: 'đem / xử lý tân ngữ (câu chữ 把)' },
      { id: 'B', text: '被', pinyin: 'bèi', vi: 'bị / được (bị động)' },
      { id: 'C', text: '对', pinyin: 'duì', vi: 'đối với' },
      { id: 'D', text: '向', pinyin: 'xiàng', vi: 'hướng về' }
    ],
    correctIndex: 0,
    explanation: 'Câu xử trí tân ngữ đưa vật tới vị trí đích (收进抽屉里) dùng giới từ 把 → Đáp án A.'
  },
  {
    lv: 3,
    promptZh: 'A：小李的听力怎么进步得这么快？\nB：（　　）每天坚持听半小时中文新闻，他的语感提高得非常明显。',
    promptPinyin: 'A: Xiǎo Lǐ de tīnglì zěnme jìnbù de zhème kuài? — B: (   ) měitiān jiānchí tīng bàn xiǎoshí Zhōngwén xīnwén...',
    options: [
      { id: 'A', text: '由于', pinyin: 'yóuyú', vi: 'do / bởi vì' },
      { id: 'B', text: '即使', pinyin: 'jíshǐ', vi: 'cho dù' },
      { id: 'C', text: '除非', pinyin: 'chúfēi', vi: 'trừ phi' },
      { id: 'D', text: '无论', pinyin: 'wúlùn', vi: 'bất kể' }
    ],
    correctIndex: 0,
    explanation: 'Vế trước là nguyên nhân ("kiên trì nghe mỗi ngày"), vế sau là kết quả ("ngữ cảm tăng rõ rệt") → 由于.'
  },
  {
    lv: 4,
    promptZh: 'A：这个科研项目时间紧、任务重，我们能按期完成吗？\nB：（　　）遇到多大的困难，我们团队都不能轻易放弃目标。',
    promptPinyin: 'B: (   ) yùdào duō dà de kùnnan, wǒmen tuánduì dōu bù néng qīngyì fàngqì mùbiāo.',
    options: [
      { id: 'A', text: '无论', pinyin: 'wúlùn', vi: 'bất luận (đi với 都)' },
      { id: 'B', text: '既然', pinyin: 'jìrán', vi: 'đã... thì...' },
      { id: 'C', text: '因此', pinyin: 'yīncǐ', vi: 'do đó' },
      { id: 'D', text: '否则', pinyin: 'fǒuzé', vi: 'nếu không thì' }
    ],
    correctIndex: 0,
    explanation: 'Cặp liên từ điều kiện vô điều kiện chuẩn HSK 4: 无论……，都…… (Bất kể... đều...) → Đáp án A.'
  },
  {
    lv: 4,
    promptZh: 'A：你对河内这座古都印象如何？\nB：这座城市（　　）保留了悠久的古越建筑风貌，（　　）建成了现代化的交通网络。',
    promptPinyin: 'B: Zhè zuò chéngshì (   ) bǎoliú le yōujiǔ de gǔ Yuè jiànzhù fēngmào, (   ) jiànchéng le xiàndàihuà de jiāotōng wǎngluò.',
    options: [
      { id: 'A', text: '不仅……而且', pinyin: 'bùjǐn ... érqiě', vi: 'không những... mà còn...' },
      { id: 'B', text: '与其……不如', pinyin: 'yǔqí ... bùrú', vi: 'thà... còn hơn...' },
      { id: 'C', text: '不是……而是', pinyin: 'búshì ... érshì', vi: 'không phải... mà là...' },
      { id: 'D', text: '宁可……也不', pinyin: 'nìngkě ... yě bù', vi: 'thà... chứ không...' }
    ],
    correctIndex: 0,
    explanation: 'Hai vế bổ sung ý tích cực tăng tiến (giữ kiến trúc Cổ Việt + xây giao thông hiện đại) → 不仅……而且…….'
  },
  {
    lv: 5,
    promptZh: 'A：我有点儿犹豫要不要帮他校对这篇论文。\nB：（　　）你已经答应了，就应该按时认真完成，别失信于人。',
    promptPinyin: 'B: (   ) nǐ yǐjīng dāying le, jiù yīnggāi ànshí rènzhēn wánchéng.',
    options: [
      { id: 'A', text: '既然', pinyin: 'jìrán', vi: 'một khi đã... thì (đi với 就)' },
      { id: 'B', text: '哪怕', pinyin: 'nǎpà', vi: 'cho dù' },
      { id: 'C', text: '尽管', pinyin: 'jǐnguǎn', vi: 'mặc dù' },
      { id: 'D', text: '以免', pinyin: 'yǐmiǎn', vi: 'để tránh' }
    ],
    correctIndex: 0,
    explanation: 'Cấu trúc suy luận từ sự thật đã rồi: 既然……，就…… (Một khi đã đồng ý thì nên làm đúng hạn) → 既然.'
  },
  {
    lv: 6,
    promptZh: '【HSK 6 语病辨析】下面四个句子中，没有语病（không mắc lỗi ngữ pháp）的一项是：',
    promptPinyin: 'Chọn câu duy nhất ĐÚNG ngữ pháp (chuẩn 语病 HSK 6):',
    options: [
      { id: 'A', text: '通过这次实地调研，使团队发现了供应链中的关键瓶颈。', pinyin: '', vi: 'Sai: 通过…使… làm mất chủ ngữ' },
      { id: 'B', text: '为了防止此类安全事故不再发生，园区全面升级了监控系统。', pinyin: '', vi: 'Sai phủ định kép: 防止不再' },
      { id: 'C', text: '这款新一代电池在低温环境下的续航能力比上一代提升了近三成。', pinyin: '', vi: 'Đúng: chủ-vị rõ ràng, số liệu chuẩn mực' },
      { id: 'D', text: '会议大约持续了差不多三个小时左右才最终结束。', pinyin: '', vi: 'Sai lặp từ ước lượng: 大约 + 差不多 + 左右' }
    ],
    correctIndex: 2,
    explanation: 'Câu A mất chủ ngữ (通过…使…); câu B sai phủ định kép (防止不再); câu D lặp 3 từ ước lượng. Chỉ câu C chuẩn ngữ pháp HSK 6!'
  }
];

const CURATED_WORD_ORDERS = [
  { tokens: ['我们', '明天', '上午', '去', '图书馆', '复习'], correctAnswer: '我们明天上午去图书馆复习', explanation: 'Chủ ngữ (我们) + Thời gian (明天上午) + Đi địa điểm (去图书馆) + Mục đích (复习).' },
  { tokens: ['妈妈', '在', '厨房里', '认真地', '做晚饭'], correctAnswer: '妈妈在厨房里认真地做晚饭', explanation: 'Chủ ngữ + Địa điểm (在厨房里) + Cách thức (认真地) + Động tân (做晚饭).' },
  { tokens: ['今天', '的', '天气', '比', '昨天', '凉快多了'], correctAnswer: '今天的天气比昨天凉快多了', explanation: 'Câu so sánh hơn: 今天的天气 + 比 + 昨天 + 凉快多了.' },
  { tokens: ['请', '把', '你的', '护照', '放在', '桌子上'], correctAnswer: '请把你的护照放在桌子上', explanation: 'Câu chữ 把: 请 + 把 + Tân ngữ (你的护照) + Động từ kết quả (放在桌子上).' },
  { tokens: ['这本', '中文小说', '被', '他', '一口气', '读完了'], correctAnswer: '这本中文小说被他一口气读完了', explanation: 'Câu bị động 被: 受事主语 + 被 + 施事 + Trạng ngữ + 读完了.' },
  { tokens: ['虽然', '路途', '很远', '但是', '风景', '非常迷人'], correctAnswer: '虽然路途很远但是风景非常迷人', explanation: 'Câu phức nhượng bộ: 虽然……但是…….' },
  { tokens: ['只要', '每天', '坚持练习', '汉语水平', '就会', '明显提高'], correctAnswer: '只要每天坚持练习汉语水平就会明显提高', explanation: 'Câu điều kiện đủ: 只要……就…….' },
  { tokens: ['越来越', '多的', '年轻人', '开始', '关注', '环保生活'], correctAnswer: '越来越多的年轻人开始关注环保生活', explanation: 'Cụm định ngữ 越来越多的 + Danh từ + Vị ngữ.' },
  { tokens: ['他', '对', '中国传统建筑', '产生了', '浓厚的', '兴趣'], correctAnswer: '他对中国传统建筑产生了浓厚的兴趣', explanation: 'Cấu trúc cố định: 对……产生浓厚的兴趣.' },
  { tokens: ['随着', '高铁网络的', '完善', '跨省出行', '变得', '格外便捷'], correctAnswer: '随着高铁网络的完善跨省出行变得格外便捷', explanation: 'Cấu trúc HSK 4–5: 随着……的完善，……变得格外便捷.' }
];

const CURATED_HSKK_PROMPTS = [
  {
    promptZh: '请你介绍一下你平时最有效的一种汉语学习方法，并举一个具体例子。',
    promptPinyin: 'Qǐng nǐ jièshào yíxià nǐ píngshí zuì yǒuxiào de yì zhǒng Hànyǔ xuéxí fāngfǎ, bìng jǔ yí gè jùtǐ lìzi.',
    sampleAnswer: '我平时觉得最有效的学习方法是每天坚持十五分钟影子跟读对话。比如在听完一段真实对话后，我会先看清生词和声调，再模仿男女说话人的语速和语气。坚持三个月后，我的口语流利度和听力反应都提高了很多。',
    sampleVi: 'Phương pháp tôi thấy hiệu quả nhất là luyện shadowing hội thoại 15 phút mỗi ngày: nắm rõ từ mới và thanh điệu rồi nhại đúng tốc độ và ngữ điệu người bản ngữ.'
  },
  {
    promptZh: '现代生活节奏很快，你认为人们应该如何平衡工作、学习与休息？',
    promptPinyin: 'Xiàndài shēnghuó jiézòu hěn kuài, nǐ rènwéi rénmen yīnggāi rúhé pínghéng gōngzuò, xuéxí yǔ xiūxi?',
    sampleAnswer: '我认为平衡工作学习与休息的关键在于制定清晰的日程界限。首先，在专注时段关闭手机无关通知，把核心任务高效完成；其次，每天晚上留出至少半小时散步或阅读，保证充足睡眠。只有劳逸结合，才能保持长期的创造力和健康。',
    sampleVi: 'Chìa khóa cân bằng nằm ở ranh giới lịch trình rõ ràng: tập trung cao độ trong giờ làm việc và dành ít nhất 30 phút buổi tối thư giãn, ngủ đủ giấc.'
  },
  {
    promptZh: '如果你要向外国朋友介绍越南的文化遗产（如河内文庙或铜鼓文化），你会怎么介绍？',
    promptPinyin: 'Rúguǒ nǐ yào xiàng wàiguó péngyou jièshào Yuènán de wénhuà yíchǎn, nǐ huì zěnme jièshào?',
    sampleAnswer: '如果向外国朋友介绍越南文化，我首先会推荐河内文庙国子监。它始建于公元十一世纪，是越南第一所国立大学，红墙金瓦、进士碑林展现了越南尊师重道、崇尚学问的千年传统。',
    sampleVi: 'Tôi sẽ giới thiệu Văn Miếu – Quốc Tử Giám Hà Nội, ngôi trường đại học đầu tiên của Việt Nam với tường son, ngói cổ và bia Tiến sĩ biểu trưng cho truyền thống hiếu học ngàn năm.'
  }
];

// =========================================================================
// 3. NATURAL MULTI-SPEAKER BEIJING DIALOGUE SYNTHESIZERS (ZERO DRY FLASHCARDS!)
// =========================================================================

const DIALOGUE_OPENER_TEMPLATES = [
  {
    roleA: 'Bạn Nam (Tiểu Minh)',
    roleB: 'Bạn Nữ (Tiểu Lan)',
    askZh: '你最近在汉语课上记笔记的时候，提到过这个表达，能用一句生活里的话举例吗？',
    askPy: 'Nǐ zuìjìn zài Hànyǔ kè shàng jì bǐjì de shíhou, tídào guo zhège biǎodá, néng yòng yí jù shēnghuó lǐ de huà jǔlì ma?',
    replyPrefixZh: '当然可以，平时聊天我们常这样说：',
    replyPrefixPy: 'Dāngrán kěyǐ, píngshí liáotiān wǒmen cháng zhèyàng shuō: '
  },
  {
    roleA: 'Đồng nghiệp Nữ',
    roleB: 'Đồng nghiệp Nam',
    askZh: '刚听同事在讨论这件事，具体是怎么回事呀？',
    askPy: 'Gāng tīng tóngshì zài tǎolùn zhè jiàn shì, jùtǐ shì zěnme huíshì ya?',
    replyPrefixZh: '其实很简单，用一句话概括就是：',
    replyPrefixPy: 'Qíshí hěn jiǎndān, yòng yí jù huà gàikuò jiùshì: '
  },
  {
    roleA: 'Sinh viên Nam',
    roleB: 'Cô giáo Vương',
    askZh: '老师，这个词在日常对话里怎么用才最地道自然呢？',
    askPy: 'Lǎoshī, zhège cí zài rìcháng duìhuà lǐ zěnme yòng cái zuì dìdao zìrán ne?',
    replyPrefixZh: '听好了，北京人平时一般会这样讲：',
    replyPrefixPy: 'Tīnghǎo le, Běijīngrén píngshí yìbān huì zhèyàng jiǎng: '
  },
  {
    roleA: 'Bạn Nữ (Tiểu Mỹ)',
    roleB: 'Bạn Nam (Tiểu Kiệt)',
    askZh: '今天上午你跟大家聊起那件事，最后怎么说的？',
    askPy: 'Jīntiān shàngwǔ nǐ gēn dàjiā liáoqǐ nà jiàn shì, zuìhòu zěnme shuō de?',
    replyPrefixZh: '我当时是这样回答他们的：',
    replyPrefixPy: 'Wǒ dāngshí shì zhèyàng huídá tāmen de: '
  },
  {
    roleA: 'Khách Nam',
    roleB: 'Hướng dẫn viên Nữ',
    askZh: '真有意思！能再跟我讲清楚刚才提到的重点吗？',
    askPy: 'Zhēn yǒuyìsi! Néng zài gēn wǒ jiǎng qīngchu gāngcái tídào de zhòngdiǎn ma?',
    replyPrefixZh: '没问题，请听这句最关键的话：',
    replyPrefixPy: 'Méi wèntí, qǐng tīng zhè jù zuì guānjiàn de huà: '
  }
];

function buildWordListeningDialogueMcq(word, pool, rng, idPrefix, seqNum) {
  const distractors = shuffleWithRng(
    rng,
    pool.filter((w) => w.n !== word.n && w.s !== word.s && w.vi && w.vi !== word.vi)
  ).slice(0, 3);
  if (distractors.length < 3) return null;

  const opts = shuffleWithRng(rng, [word, ...distractors]);
  const correctIndex = opts.findIndex((o) => o.n === word.n);
  const ex = Array.isArray(word.ex) ? word.ex : null;
  const tpl = DIALOGUE_OPENER_TEMPLATES[(seqNum - 1) % DIALOGUE_OPENER_TEMPLATES.length];
  const swapOrder = seqNum % 2 === 0;
  const sp1 = swapOrder ? '女' : '男';
  const sp2 = swapOrder ? '男' : '女';

  const line2Zh = ex?.[0]
    ? `${tpl.replyPrefixZh}「${word.s}」——${ex[0]}`
    : `${tpl.replyPrefixZh}我们经常会用到「${word.s}」这个词。`;
  const line2Py = ex?.[1] ? `${tpl.replyPrefixPy}${word.p} — ${ex[1]}` : `${tpl.replyPrefixPy}${word.p}`;
  const audioText = `${sp1}：${tpl.askZh}\n${sp2}：${line2Zh}\n问：对话中重点提到的词语是什么意思？`;

  const dialogueTurns = [
    { speaker: sp1, roleVi: tpl.roleA, zh: tpl.askZh, py: tpl.askPy },
    { speaker: sp2, roleVi: tpl.roleB, zh: line2Zh, py: line2Py, vi: ex?.[2] || '' }
  ];

  const maskedEx = ex?.[0] && ex[0].includes(word.s) ? ex[0].replace(word.s, '（ ______ ）') : '';

  return {
    id: `${idPrefix}-ldlg-${word.n}`,
    skill: 'listening',
    section: '一、听力 · 情景短对话理解 (Nghe hội thoại Nam–Nữ thực tế)',
    type: 'mcq',
    dialogueTurns,
    audioText,
    transcriptZh: `${sp1}：${tpl.askZh}\n${sp2}：${line2Zh}`,
    promptZh: maskedEx
      ? `听力对话 #${seqNum} · 请听男女对话，选出填入括号中最符合原文的词语：\n「${maskedEx}」`
      : `听力对话 #${seqNum} · 请听男女对话，选出对话中重点提到的词语：`,
    promptPinyin: '',
    options: opts.map((o, i) => ({
      id: String.fromCharCode(65 + i),
      text: o.s,
      pinyin: o.p,
      vi: ''
    })),
    correctIndex,
    explanation: `Trong hội thoại trên, từ khóa chuẩn là 「${word.s}」 [${word.p}] (Đọc Việt: ${word.vp || '—'} · Hán–Việt: ${word.hv || '—'}) = ${word.vi}.${ex?.[0] ? ` Câu gốc: ${ex[0]} (${ex[2] || ''})` : ''}`,
    examTipVi: 'Lắng nghe câu trả lời của nhân vật thứ hai — chọn đúng chữ Hán vừa nghe được trong hội thoại chuẩn CTI.',
    vocabHighlights: [{ zh: word.s, py: word.p, vi: word.vi.split(';')[0].trim() }]
  };
}

function buildReadingDialogueClozeMcq(word, pool, rng, idPrefix, seqNum) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  if (!ex || !ex[0] || !ex[0].includes(word.s)) return null;
  const blanked = ex[0].replace(word.s, '（　　　）');
  const samePos = pool.filter((w) => w.n !== word.n && w.s !== word.s && w.pos === word.pos && Math.abs(w.s.length - word.s.length) <= 1);
  const distractors = shuffleWithRng(rng, samePos.length >= 3 ? samePos : pool.filter((w) => w.n !== word.n && w.s !== word.s)).slice(0, 3);
  if (distractors.length < 3) return null;
  const opts = shuffleWithRng(rng, [word, ...distractors]);
  const correctIndex = opts.findIndex((o) => o.n === word.n);

  const openers = [
    { zh: '你刚才提到的那件事，现在情况怎么样了？', py: 'Nǐ gāngcái tídào de nà jiàn shì, xiànzài qíngkuàng zěnmeyàng le?' },
    { zh: '今天交流的时候，大家怎么评价这件事的？', py: 'Jīntiān jiāoliú de shíhou, dàjiā zěnme píngjià zhè jiàn shì de?' },
    { zh: '能跟我说说你最近的真实想法吗？', py: 'Néng gēn wǒ shuōshuo nǐ zuìjìn de zhēnshí xiǎngfǎ ma?' }
  ];
  const op = openers[seqNum % openers.length];

  return {
    id: `${idPrefix}-rcl-${word.n}`,
    skill: 'reading',
    section: '二、阅读 · 情景对话选词填空 (Hoàn thành hội thoại thực tế)',
    type: 'mcq',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Người hỏi', zh: op.zh, py: op.py },
      { speaker: '女', roleVi: 'Người đáp (chọn từ điền trống)', zh: blanked, py: ex[1] || '' }
    ],
    promptZh: `阅读对话 #${seqNum} · 请选择最恰当的词语补全下方对话：\n男：${op.zh}\n女：${blanked}`,
    promptPinyin: ex[1] || '',
    options: opts.map((o, i) => ({
      id: String.fromCharCode(65 + i),
      text: o.s,
      pinyin: o.p,
      vi: ''
    })),
    correctIndex,
    explanation: `Đáp án chuẩn điền vào lời thoại là 「${word.s}」 [${word.p}] (${word.hv || '—'}) = ${word.vi}. Câu hoàn chỉnh: ${ex[0]} → "${ex[2] || ''}"`,
    examTipVi: 'Đọc câu hỏi của nhân vật Nam để xác định ngữ cảnh rồi đối chiếu từ loại của 4 phương án A–D.',
    vocabHighlights: [{ zh: word.s, py: word.p, vi: word.vi.split(';')[0].trim() }]
  };
}

function buildReadingDialogueComprehensionMcq(word, pool, rng, idPrefix, seqNum) {
  const samePos = pool.filter((w) => w.n !== word.n && w.s !== word.s && w.pos === word.pos && Math.abs(w.s.length - word.s.length) <= 1);
  const distractors = shuffleWithRng(
    rng,
    samePos.length >= 3 ? samePos : pool.filter((w) => w.n !== word.n && w.s !== word.s)
  ).slice(0, 3);
  if (distractors.length < 3) return null;
  const opts = shuffleWithRng(rng, [word, ...distractors]);
  const correctIndex = opts.findIndex((o) => o.n === word.n);
  const ex = Array.isArray(word.ex) ? word.ex : null;

  const hasCloze = ex?.[0] && ex[0].includes(word.s);
  const lineA = '根据这段对话的语境，括号里填入哪个词语最合适？';
  const lineB = hasCloze
    ? ex[0].replace(word.s, '（　　　）')
    : `今天大家反复讨论的核心主题就是（　　　）。`;

  return {
    id: `${idPrefix}-rdc-${word.n}`,
    skill: 'reading',
    section: '二、阅读 · 语境选词填空 (Đọc hiểu & điền từ chuẩn CTI 3.0)',
    type: 'mcq',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Người hỏi', zh: lineA, py: 'Gēnjù zhè duàn duìhuà de yǔjìng, kuòhào lǐ tiánrù nǎge cíyǔ zuì héshì?' },
      { speaker: '男', roleVi: 'Câu ngữ cảnh', zh: lineB, py: '' }
    ],
    promptZh: `阅读理解 #${seqNum} · 请选择最恰当的中文词语填入对话空格：\n${lineB}`,
    promptPinyin: '',
    options: opts.map((o, i) => ({
      id: String.fromCharCode(65 + i),
      text: o.s,
      pinyin: o.p,
      vi: ''
    })),
    correctIndex,
    explanation: `Đáp án chuẩn là 「${word.s}」 [${word.p}] · Hán–Việt: ${word.hv || '—'} · Đọc Việt: ${word.vp || '—'} → ${word.vi}.${ex?.[0] ? ` Câu gốc: ${ex[0]} (${ex[2] || ''})` : ''}`,
    examTipVi: 'Loại trừ phương án sai từ loại và kết hợp nghĩa toàn câu — đúng chuẩn đề thi đọc HSK thật.',
    vocabHighlights: [{ zh: word.s, py: word.p, vi: word.vi.split(';')[0].trim() }]
  };
}

function buildWordPinyinFillInput(word, idPrefix) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  if (!ex || !ex[0] || !ex[0].includes(word.s) || word.s.length > 3) return null;
  const blanked = ex[0].replace(word.s, `（ ${word.p} ）`);
  return {
    id: `${idPrefix}-fi-${word.n}`,
    skill: 'writing',
    section: '三、书写 · 看拼音写汉字 (Gõ chữ Hán trong hội thoại)',
    type: 'fill_input',
    promptZh: `看拼音补全对话句子：${blanked}`,
    promptPinyin: ex[1] || word.p,
    hintVi: `Nghĩa: ${word.vi.split(';')[0].trim()} · Hán–Việt: ${word.hv || '—'} · Đọc Việt: ${word.vp || '—'}`,
    correctAnswer: word.s,
    acceptedAnswers: word.t ? [word.s, word.t] : [word.s],
    explanation: `Chữ cần viết là 「${word.s}」 [${word.p}] (${word.hv || '—'}): ${word.vi}. Câu đầy đủ: ${ex[0]} (${ex[2] || ''}).`,
    examTipVi: 'Chú ý phân biệt chữ đồng âm khác nghĩa dựa vào ngữ cảnh câu thoại.',
    vocabHighlights: [{ zh: word.s, py: word.p, vi: word.vi.split(';')[0].trim() }]
  };
}

function buildHsk79TranslationItem(word, idPrefix, seqNum) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  if (!ex || !ex[0] || !ex[2]) return null;
  return {
    id: `${idPrefix}-tr-${word.n}`,
    skill: 'translation',
    section: '四、翻译 · 中越互译 (Biên dịch Trung → Việt chuẩn HSK 7–9)',
    type: 'translation',
    targetLang: 'vi',
    minChars: 8,
    promptZh: `【翻译 #${seqNum}】请将下面这段中文语境句准确翻译成自然流畅的越南语：\n「${ex[0]}」`,
    promptPinyin: `Từ khóa học thuật: ${word.s} (${word.p}) · Hán–Việt: ${word.hv || '—'}`,
    requiredWords: [],
    sampleAnswer: ex[2],
    explanation: `Bản dịch tham khảo chuẩn mực: "${ex[2]}". Lưu ý sắc thái của từ khóa 「${word.s}」 (${word.vi}).`,
    examTipVi: 'Diễn đạt tự nhiên theo văn phong tiếng Việt chuẩn mực, tránh dịch từng chữ máy móc (word-by-word).'
  };
}

function buildSpeakingDialoguePrompt(word, idPrefix, seqNum) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  const themes = [
    `Hãy nói 30–45 giây mô tả một tình huống đời sống sử dụng từ 「${word.s}」 (${word.p})`,
    `Đóng vai nhân vật trả lời bạn thân về chủ đề liên quan đến 「${word.s}」 (${word.p})`,
    `Nêu quan điểm cá nhân và ví dụ thực tế xoay quanh khái niệm 「${word.s}」 (${word.p})`
  ];
  const promptLine = themes[seqNum % themes.length];
  return {
    id: `${idPrefix}-spw-${word.n}`,
    skill: 'speaking',
    section: '四、口语 · HSKK 情景口语反应 (Phản xạ hội thoại & Chấm AI Whisper 5 trục)',
    type: 'speaking',
    prepSec: 15,
    speakSec: 45,
    audioText: ex?.[0] ? `${word.s}。${ex[0]}` : word.s,
    promptZh: `【口语 #${seqNum}】请结合词语「${word.s}」进行中文口语表达：\n${promptLine}`,
    promptPinyin: `${word.p} (${word.vi.split(';')[0].trim()})${word.vp ? ` · Đọc Việt: ${word.vp}` : ''}`,
    sampleAnswer: ex?.[0] ? `${ex[0]} 在日常生活中，我经常用「${word.s}」来和朋友交流。` : `我觉得「${word.s}」在现代生活中非常重要，值得我们认真理解和运用。`,
    sampleVi: ex?.[2] || `Ví dụ mẫu áp dụng trực tiếp từ khóa "${word.s}" (${word.vi}).`,
    explanation: `Từ trọng tâm: 「${word.s}」 [${word.p}] = ${word.vi}. Ghi âm nói trôi chảy 2–3 câu hoàn chỉnh để AI chấm 5 trục.`,
    examTipVi: 'Giữ nhịp nói đều, nhấn đúng thanh điệu từ khóa và mở rộng bằng 1 ví dụ cá nhân.'
  };
}

function buildWritingSentenceBuildPrompt(word, idPrefix, seqNum) {
  const ex = Array.isArray(word.ex) ? word.ex : null;
  return {
    id: `${idPrefix}-ws-${word.n}`,
    skill: 'writing',
    section: '三、书写 · 指定词语造句 (Đặt câu / Viết đoạn với từ khóa CTI)',
    type: 'writing',
    minChars: 10,
    requiredWords: [word.s],
    promptZh: `【书写 #${seqNum}】请使用指定词语「${word.s}」（${word.p}）写一句通顺、完整的中文对话句（至少 10 个汉字）：`,
    promptPinyin: `Nghĩa: ${word.vi.split(';')[0].trim()} · Hán–Việt: ${word.hv || '—'}`,
    sampleAnswer: ex?.[0] || `在日常生活中，我们经常会遇到与「${word.s}」有关的情况。`,
    explanation: `Câu mẫu tham khảo dùng chuẩn 「${word.s}」: ${ex?.[0] || word.s}${ex?.[2] ? ` (${ex[2]})` : ''}.`,
    examTipVi: 'Đặt từ khóa đúng vị trí từ loại trong câu (chủ ngữ / động từ / trạng ngữ) và kết thúc bằng dấu câu chuẩn.'
  };
}

function buildUniversalZhDialogueQuestion(item, rng, idPrefix, skill, seqNum) {
  if (!item || !item.fullZh || !item.targetZh || !Array.isArray(item.dists) || item.dists.length !== 3) return null;
  const blanked = item.fullZh.replace(item.targetZh, '（　　　）');
  if (blanked === item.fullZh) return null;
  const opts = shuffleWithRng(rng, [item.targetZh, ...item.dists]);
  const correctIndex = opts.findIndex((o) => o === item.targetZh);
  if (correctIndex < 0) return null;

  const isListen = skill === 'listening';
  const sp1 = seqNum % 2 === 0 ? '女' : '男';
  const sp2 = seqNum % 2 === 0 ? '男' : '女';
  const opener = isListen
    ? { zh: '你平时在对话里怎么自然地表达这个意思？', py: 'Nǐ píngshí zài duìhuà lǐ zěnme zìrán de biǎodá zhège yìsi?' }
    : { zh: '根据这句话的上下文，括号里填入哪个词最合适？', py: 'Gēnjù zhè jù huà de shàngxiàwén, kuòhào lǐ tiánrù nǎge cí zuì héshì?' };

  return {
    id: `${idPrefix}-uz-${item.key}`,
    skill: isListen ? 'listening' : 'reading',
    section: isListen
      ? `一、听力 · 真实情景短对话 #${seqNum} (Nghe chọn cụm chuẩn CTI)`
      : `二、阅读 · ${item.patternName}`,
    type: 'mcq',
    grammarPoint: item.patternName,
    dialogueTurns: [
      { speaker: sp1, roleVi: 'Người hỏi', zh: opener.zh, py: opener.py },
      { speaker: sp2, roleVi: isListen ? 'Người đáp (nghe toàn câu)' : 'Câu ngữ cảnh', zh: isListen ? item.fullZh : blanked, py: isListen ? '' : item.py }
    ],
    audioText: isListen ? `${sp1}：${opener.zh}\n${sp2}：${item.fullZh}` : undefined,
    transcriptZh: isListen ? `${sp1}：${opener.zh}\n${sp2}：${item.fullZh}` : undefined,
    promptZh: isListen
      ? `听力对话 #${seqNum} · 请听对话，选出填入括号中最符合原文的词语：\n「${blanked}」`
      : `阅读语法 #${seqNum} · 请选择最恰当的词语填入括号：\n${blanked}`,
    promptPinyin: isListen ? '' : item.py,
    options: opts.map((text, i) => ({
      id: String.fromCharCode(65 + i),
      text,
      pinyin: text === item.targetZh ? item.targetPy : '',
      vi: ''
    })),
    correctIndex,
    explanation: `Đáp án chuẩn là 「${item.targetZh}」 [${item.targetPy}]${item.hanViet ? ` · Hán–Việt: ${item.hanViet}` : ''}${item.targetMeaning ? ` = ${item.targetMeaning}` : ''}.${item.microNote ? ` ${item.microNote}` : ''}${item.viTranslation ? ` Dịch: "${item.viTranslation}"` : ''}`,
    examTipVi: item.formula ? `Cấu trúc chuẩn: ${item.formula}` : 'Đối chiếu mạch ngữ nghĩa và từ loại hai bên ngoặc trước khi chọn đáp án.',
    vocabHighlights: [{ zh: item.targetZh, py: item.targetPy, vi: item.targetMeaning || item.patternName }]
  };
}

/**
 * Expand ANY HSK exam (Flagship CBT 1–9, Legacy 100 HSK 2–3, Level Super 700, or Section Super 500)
 * to EXACT 100 UNIQUE DIALOGUE-DRIVEN QUESTIONS aligned with CTI HSK 3.0 official structure & real-time timers!
 */
export async function expandHskExamTo100(baseExam, options = {}) {
  if (!baseExam) return baseExam;
  const originalQs = Array.isArray(baseExam.questions) ? baseExam.questions : [];
  if (originalQs.length >= HSK_TARGET_QUESTIONS) {
    const timers = buildOfficialHskSectionTimers(baseExam.level, originalQs);
    return assignUniqueVisualsToExam({ ...baseExam, sectionTimers: timers }, 'zh');
  }

  const lv = Math.min(7, Math.max(1, Number(baseExam.level) || 2));
  const examNum = extractExamNumber(baseExam);
  const focusSkill = options.focusSkill || baseExam.focusSkill || null;
  const bp = getTierBlueprint(lv);
  const rng = createRng(hashSeed(`${baseExam.id || baseExam.title}:hsk100:v3div:${focusSkill || 'all'}`));
  const shardLoader = typeof options.shardLoader === 'function' ? options.shardLoader : loadHsk30Level;

  const shardLevels = lv === 1 ? [1, 2, 3] : lv === 2 ? [2, 1, 3] : [lv, Math.max(1, lv - 1), Math.min(7, lv + 1)];
  const loadedShards = await Promise.all([...new Set(shardLevels)].map((l) => Promise.resolve(shardLoader(l)).catch(() => [])));
  const primaryPool = (loadedShards[0] || []).filter((w) => w && w.s && w.vi);
  const combinedPool = loadedShards.flat().filter((w) => w && w.s && w.vi);

  // Use partitioned slices by examNum so consecutive exams draw DISJOINT vocabulary windows!
  const baseVocab = primaryPool.length >= 260 ? primaryPool : combinedPool;
  const stride = focusSkill ? 113 : 97;
  const startOffset = ((examNum - 1) * stride + lv * 53) % Math.max(1, baseVocab.length);
  const poolWindowSize = Math.min(baseVocab.length, focusSkill ? 130 : 125);
  const pool = shuffleWithRng(rng, rotatedSlice(baseVocab, startOffset, poolWindowSize));
  const distractorPool = baseVocab.length >= 20 ? baseVocab : combinedPool;

  // Shuffled fallback combined pool (fixes unshuffled combinedPool[0..] bug that made Speaking 100/100 identical!)
  const shuffledCombinedPool = shuffleWithRng(
    rng,
    rotatedSlice(combinedPool, ((examNum - 1) * 127 + lv * 71) % Math.max(1, combinedPool.length), Math.min(combinedPool.length, 420))
  );
  const fullShuffledCombined = shuffleWithRng(rng, combinedPool);

  // Universal-2000 Chinese daily/academic packs for extra structural diversity (especially HSK 1–2 small shards!)
  const uz = getUniversalZhFlatPool();
  const uzLevelSorted = lv >= 4
    ? [...uz.academic, ...uz.daily]
    : [...uz.daily, ...uz.academic];
  const uzStart = ((examNum - 1) * 73 + lv * 37) % Math.max(1, uzLevelSorted.length);
  const uzPool = shuffleWithRng(rng, rotatedSlice(uzLevelSorted, uzStart, Math.min(120, uzLevelSorted.length)));
  const uzListenPool = shuffleWithRng(rng, rotatedSlice(uz.daily, ((examNum - 1) * 61 + lv * 29) % Math.max(1, uz.daily.length), Math.min(110, uz.daily.length)));
  let uzCursor = 0;
  let uzlCursor = 0;

  const chosen = originalQs.map((q) => ({ ...q }));
  const seenPrompts = new Set(chosen.map((q) => String(q.promptZh || '').trim()));
  const usedWordNos = new Set();

  const tryPush = (q) => {
    if (!q || chosen.length >= HSK_TARGET_QUESTIONS) return false;
    const key = String(q.promptZh || '').trim();
    if (!key || seenPrompts.has(key)) return false;
    seenPrompts.add(key);
    chosen.push(q);
    return true;
  };

  const countSkill = (sk) => chosen.filter((q) => (q.skill || 'reading') === sk).length;

  // Latest CTI HSK 3.0 per-level official skill allocation OR 100% single-section focus for Section Super Exams!
  const hasWriting = focusSkill ? focusSkill === 'writing' : lv >= 2;
  const hasSpeaking = focusSkill ? focusSkill === 'speaking' : lv >= 3;
  const hasTranslation = focusSkill ? focusSkill === 'translation' : lv === 7;
  const TARGET_L = focusSkill ? (focusSkill === 'listening' ? 100 : 0) : (lv === 1 ? 45 : lv === 7 ? 30 : 35);
  const TARGET_R = focusSkill ? (focusSkill === 'reading' ? 100 : 0) : (lv === 1 ? 55 : lv === 7 ? 35 : 40);
  const TARGET_TR = focusSkill ? (focusSkill === 'translation' ? 100 : 0) : (hasTranslation ? 12 : 0);
  const TARGET_SP = focusSkill ? (focusSkill === 'speaking' ? 100 : 0) : (hasSpeaking ? 3 : 0);

  const idPrefix = String(baseExam.id || `hsk${lv}`).replace(/[^a-zA-Z0-9_-]/g, '');

  // 1. Add ONLY 2–3 level-matched rotated multi-turn Beijing dialogues (NOT all 12!)
  const levelDialogues = CURATED_LISTENING_DIALOGUES.filter((d) =>
    lv === 7 ? d.lv >= 4 : Math.abs(d.lv - lv) <= 2
  );
  const usableDialogues = levelDialogues.length >= 2 ? levelDialogues : CURATED_LISTENING_DIALOGUES;
  const dlgQuota = focusSkill === 'listening' ? 3 : 2;
  const dialogueSlice = rotatedSlice(usableDialogues, (examNum - 1) * dlgQuota + lv, dlgQuota);
  for (const d of dialogueSlice) {
    if (countSkill('listening') >= TARGET_L) break;
    tryPush({
      id: `${idPrefix}-dlg-${chosen.length + 1}`,
      skill: 'listening',
      section: '一、听力 · 真实情景多轮对话 (Hội thoại thực tế Nam–Nữ Bắc Kinh)',
      type: 'mcq',
      visual: d.sceneKey ? { type: 'scene', sceneKey: d.sceneKey, badge: `${bp.code} · 听力实景`, caption: d.promptZh } : undefined,
      dialogueTurns: d.dialogueTurns,
      audioText: d.audioText,
      transcriptZh: d.audioText,
      promptZh: d.promptZh,
      promptPinyin: d.promptPinyin,
      options: d.options,
      correctIndex: d.correctIndex,
      explanation: d.explanation,
      examTipVi: 'Nghe kỹ câu chốt cuối của nhân vật thứ hai và các từ chuyển ý (但是 / 不过 / 原本…改到).'
    });
  }

  // 2. Top up Listening to TARGET_L using partitioned word dialogues + universal-2000 daily dialogues
  let cursor = 0;
  let listenSeq = 1;
  while (countSkill('listening') < TARGET_L && (cursor < pool.length || uzlCursor < uzListenPool.length)) {
    // Keep high share of vocab-example sentences (rich domain keywords -> high photo match rate!)
    if (listenSeq % 4 === 0 && uzlCursor < uzListenPool.length && (lv <= 2 || focusSkill === 'listening')) {
      const q = buildUniversalZhDialogueQuestion(uzListenPool[uzlCursor++], rng, idPrefix, 'listening', listenSeq);
      if (tryPush(q)) listenSeq += 1;
      continue;
    }
    if (cursor < pool.length) {
      const w = pool[cursor++];
      if (usedWordNos.has(w.n)) continue;
      const q = buildWordListeningDialogueMcq(w, distractorPool, rng, idPrefix, listenSeq);
      if (tryPush(q)) {
        usedWordNos.add(w.n);
        listenSeq += 1;
      }
    } else if (uzlCursor < uzListenPool.length) {
      const q = buildUniversalZhDialogueQuestion(uzListenPool[uzlCursor++], rng, idPrefix, 'listening', listenSeq);
      if (tryPush(q)) listenSeq += 1;
    } else {
      break;
    }
  }

  // 3. Add ONLY 2 level-matched rotated CTI Grammar drills (NOT all 8!)
  const levelGrammar = CURATED_GRAMMAR_DRILLS.filter((g) => (lv === 1 ? g.lv <= 3 : lv === 7 ? g.lv >= 4 : Math.abs(g.lv - lv) <= 2));
  const usableGrammar = levelGrammar.length >= 2 ? levelGrammar : CURATED_GRAMMAR_DRILLS;
  const grQuota = focusSkill === 'reading' ? 3 : 2;
  for (const g of rotatedSlice(usableGrammar, (examNum - 1) * grQuota + lv, grQuota)) {
    if (countSkill('reading') >= TARGET_R) break;
    tryPush({
      id: `${idPrefix}-gr-${chosen.length + 1}`,
      skill: 'reading',
      section: '二、阅读 · 对话语法与语病辨析 (Ngữ pháp hội thoại CTI 3.0)',
      type: 'mcq',
      promptZh: g.promptZh,
      promptPinyin: g.promptPinyin,
      options: g.options,
      correctIndex: g.correctIndex,
      explanation: g.explanation,
      examTipVi: 'Đối chiếu mạch hỏi–đáp A/B và kiểm tra liên từ cặp đôi chuẩn ngữ pháp CTI 3.0.'
    });
  }

  // 4. Top up Reading to TARGET_R (partitioned Dialogue Cloze + Comprehension + universal-2000 grammar)
  let readSeq = 1;
  while (countSkill('reading') < TARGET_R && (cursor < pool.length || uzCursor < uzPool.length)) {
    if (readSeq % 4 === 0 && uzCursor < uzPool.length) {
      const q = buildUniversalZhDialogueQuestion(uzPool[uzCursor++], rng, idPrefix, 'reading', readSeq);
      if (tryPush(q)) readSeq += 1;
      continue;
    }
    if (cursor < pool.length) {
      const w = pool[cursor++];
      if (usedWordNos.has(w.n)) continue;
      const q = readSeq % 2 === 1
        ? buildReadingDialogueClozeMcq(w, distractorPool, rng, idPrefix, readSeq) || buildReadingDialogueComprehensionMcq(w, distractorPool, rng, idPrefix, readSeq)
        : buildReadingDialogueComprehensionMcq(w, distractorPool, rng, idPrefix, readSeq);
      if (tryPush(q)) {
        usedWordNos.add(w.n);
        readSeq += 1;
      }
    } else if (uzCursor < uzPool.length) {
      const q = buildUniversalZhDialogueQuestion(uzPool[uzCursor++], rng, idPrefix, 'reading', readSeq);
      if (tryPush(q)) readSeq += 1;
    } else {
      break;
    }
  }

  // 5. HSK 7–9 Translation tasks (中越互译) — combine shard ex[2] + 981 universal2000Zh VI-translated sentences!
  let trSeq = 1;
  let trFb = 0;
  let uzTrCursor = 0;
  const uzTransPool = hasTranslation
    ? shuffleWithRng(rng, rotatedSlice([...uz.academic, ...uz.daily], ((examNum - 1) * 109) % Math.max(1, uz.academic.length + uz.daily.length), 105))
    : [];
  while (hasTranslation && countSkill('translation') < TARGET_TR && (uzTrCursor < uzTransPool.length || cursor < pool.length || trFb < shuffledCombinedPool.length)) {
    if (uzTrCursor < uzTransPool.length) {
      const uItem = uzTransPool[uzTrCursor++];
      if (!uItem.fullZh || !uItem.viTranslation) continue;
      tryPush({
        id: `${idPrefix}-utr-${uItem.key}`,
        skill: 'translation',
        section: '四、翻译 · 中越互译 (Biên dịch Trung → Việt chuẩn HSK 7–9)',
        type: 'translation',
        targetLang: 'vi',
        minChars: 8,
        promptZh: `【翻译 #${trSeq}】请将下面这段中文语境句准确翻译成自然流畅的越南语：\n「${uItem.fullZh}」`,
        promptPinyin: `Từ khóa học thuật: ${uItem.targetZh} (${uItem.targetPy})${uItem.hanViet ? ` · Hán–Việt: ${uItem.hanViet}` : ''}`,
        requiredWords: [],
        sampleAnswer: uItem.viTranslation,
        explanation: `Bản dịch tham khảo chuẩn mực: "${uItem.viTranslation}".${uItem.microNote ? ` Lưu ý: ${uItem.microNote}` : ''}`,
        examTipVi: 'Diễn đạt tự nhiên theo văn phong tiếng Việt chuẩn mực, giữ đúng sắc thái lập luận gốc.'
      });
      trSeq += 1;
      continue;
    }
    const w = cursor < pool.length ? pool[cursor++] : shuffledCombinedPool[trFb++];
    if (!w || usedWordNos.has(w.n)) continue;
    const q = buildHsk79TranslationItem(w, idPrefix, trSeq);
    if (tryPush(q)) {
      usedWordNos.add(w.n);
      trSeq += 1;
    }
  }

  // 6. HSK 2–9 Writing (ONLY 2–3 rotated Word Orders + partitioned Pinyin→Hanzi fill input)
  if (hasWriting) {
    const reserveSp = hasSpeaking ? Math.max(0, TARGET_SP - countSkill('speaking')) : 0;
    const woQuota = focusSkill === 'writing' ? 3 : 2;
    for (const wo of rotatedSlice(CURATED_WORD_ORDERS, (examNum - 1) * woQuota + lv, woQuota)) {
      if (chosen.length >= HSK_TARGET_QUESTIONS - reserveSp) break;
      const shuffledTokens = shuffleWithRng(rng, wo.tokens);
      tryPush({
        id: `${idPrefix}-wo-${chosen.length + 1}`,
        skill: 'writing',
        section: '三、书写 · 连词成句 (Sắp xếp từ thành câu chuẩn)',
        type: 'word_order',
        promptZh: `连词成句 · 请将下列词语排成通顺正确的中文句子：\n${shuffledTokens.join('  /  ')}`,
        promptPinyin: 'Trật tự chuẩn: Chủ ngữ + Thời gian + Địa điểm + Phó từ + Động từ + Tân ngữ',
        tokens: shuffledTokens,
        correctAnswer: wo.correctAnswer,
        acceptedAnswers: [wo.correctAnswer],
        explanation: wo.explanation,
        examTipVi: 'Xác định Chủ ngữ và Động từ chính trước, rồi đặt Trạng ngữ thời gian/địa điểm ngay trước Động từ.'
      });
    }

    while (chosen.length < HSK_TARGET_QUESTIONS - reserveSp && cursor < pool.length) {
      const w = pool[cursor++];
      if (usedWordNos.has(w.n)) continue;
      const q = buildWordPinyinFillInput(w, idPrefix) || buildWritingSentenceBuildPrompt(w, idPrefix, chosen.length + 1);
      if (tryPush(q)) usedWordNos.add(w.n);
    }
    let writeSeq = 1;
    let wFb = 0;
    while (chosen.length < HSK_TARGET_QUESTIONS - reserveSp && wFb < shuffledCombinedPool.length) {
      const w = shuffledCombinedPool[wFb++];
      if (usedWordNos.has(w.n)) continue;
      if (tryPush(buildWritingSentenceBuildPrompt(w, idPrefix, writeSeq++))) usedWordNos.add(w.n);
    }
  }

  // 7. HSK 3–9 Companion Speaking HSKK prompts (ONLY 1 rotated flagship prompt + shuffled speaking pool!)
  if (hasSpeaking) {
    const spQuota = 1;
    for (const sp of rotatedSlice(CURATED_HSKK_PROMPTS, examNum - 1, spQuota)) {
      if (chosen.length >= HSK_TARGET_QUESTIONS) break;
      tryPush({
        id: `${idPrefix}-sp-${chosen.length + 1}`,
        skill: 'speaking',
        section: '四、口语 · HSKK 主题表达 (Nói chủ đề & Chấm AI Whisper 5 trục)',
        type: 'speaking',
        prepSec: 30,
        speakSec: 60,
        audioText: sp.promptZh,
        promptZh: sp.promptZh,
        promptPinyin: sp.promptPinyin,
        sampleAnswer: sp.sampleAnswer,
        sampleVi: sp.sampleVi,
        explanation: 'Trả lời theo bố cục 3 bước: Nêu quan điểm trực diện → Đưa 1–2 dẫn chứng cụ thể → Chốt lại ý nghĩa.',
        examTipVi: 'Bấm ghi âm để AI Whisper chấm 5 trục phát âm chuẩn ngay trong phòng thi.'
      });
    }
    let spSeq = 1;
    let spCur = 0;
    // Prefer partitioned primary/combined pool shuffled per exam — NEVER unshuffled index 0!
    while (chosen.length < HSK_TARGET_QUESTIONS && spCur < shuffledCombinedPool.length) {
      const w = shuffledCombinedPool[spCur++];
      if (usedWordNos.has(w.n)) continue;
      if (tryPush(buildSpeakingDialoguePrompt(w, idPrefix, spSeq++))) usedWordNos.add(w.n);
    }
  }

  // Safety top-up honoring focusSkill using SHUFFLED full combined pool
  let fallbackCursor = 0;
  while (chosen.length < HSK_TARGET_QUESTIONS && fallbackCursor < fullShuffledCombined.length) {
    const w = fullShuffledCombined[fallbackCursor++];
    if (usedWordNos.has(w.n)) continue;
    const q =
      focusSkill === 'listening'
        ? buildWordListeningDialogueMcq(w, distractorPool, rng, `${idPrefix}-fb`, listenSeq++)
        : focusSkill === 'writing'
        ? buildWritingSentenceBuildPrompt(w, `${idPrefix}-fb`, chosen.length + 1)
        : focusSkill === 'translation'
        ? buildHsk79TranslationItem(w, `${idPrefix}-fb`, trSeq++)
        : focusSkill === 'speaking'
        ? buildSpeakingDialoguePrompt(w, `${idPrefix}-fb`, chosen.length + 1)
        : buildReadingDialogueComprehensionMcq(w, distractorPool, rng, `${idPrefix}-fb`, readSeq++);
    if (tryPush(q)) usedWordNos.add(w.n);
  }

  // Shuffle within each skill group while keeping official CTI order (Listening -> Reading -> Writing -> Translation -> Speaking)
  const grouped = { listening: [], reading: [], writing: [], translation: [], speaking: [] };
  for (const q of chosen.slice(0, HSK_TARGET_QUESTIONS)) {
    const sk = grouped[q.skill] ? q.skill : 'reading';
    grouped[sk].push(q);
  }
  const finalQuestions = [
    ...shuffleWithRng(rng, grouped.listening),
    ...shuffleWithRng(rng, grouped.reading),
    ...shuffleWithRng(rng, grouped.writing),
    ...shuffleWithRng(rng, grouped.translation),
    ...shuffleWithRng(rng, grouped.speaking)
  ].slice(0, HSK_TARGET_QUESTIONS);
  const sectionTimers = buildOfficialHskSectionTimers(lv, finalQuestions);

  let audited = auditAndDeduplicateExam(assignUniqueVisualsToExam({
    ...baseExam,
    durationMinutes: Math.round(sectionTimers.totalSec / 60),
    officialDurationMinutes: bp.officialDurationMin,
    sectionTimers,
    totalQuestions: finalQuestions.length,
    is100Expanded: true,
    questions: finalQuestions
  }, 'zh'), 'zh');

  // If strict zero-duplicate guard removed any near-duplicate item, top back up cleanly to EXACT 100 unique questions!
  if (audited.questions.length < HSK_TARGET_QUESTIONS && fallbackCursor < fullShuffledCombined.length) {
    const extraQs = [...audited.questions];
    while (extraQs.length < HSK_TARGET_QUESTIONS && fallbackCursor < fullShuffledCombined.length) {
      const w = fullShuffledCombined[fallbackCursor++];
      if (usedWordNos.has(w.n)) continue;
      const q =
        focusSkill === 'listening'
          ? buildWordListeningDialogueMcq(w, distractorPool, rng, `${idPrefix}-top`, listenSeq++)
          : focusSkill === 'writing'
          ? buildWritingSentenceBuildPrompt(w, `${idPrefix}-top`, extraQs.length + 1)
          : focusSkill === 'translation'
          ? buildHsk79TranslationItem(w, `${idPrefix}-top`, trSeq++)
          : focusSkill === 'speaking'
          ? buildSpeakingDialoguePrompt(w, `${idPrefix}-top`, extraQs.length + 1)
          : buildReadingDialogueComprehensionMcq(w, distractorPool, rng, `${idPrefix}-top`, readSeq++);
      if (q) {
        usedWordNos.add(w.n);
        extraQs.push(q);
      }
    }
    const nextTimers = buildOfficialHskSectionTimers(lv, extraQs.slice(0, HSK_TARGET_QUESTIONS));
    audited = auditAndDeduplicateExam(assignUniqueVisualsToExam({
      ...audited,
      durationMinutes: Math.round(nextTimers.totalSec / 60),
      sectionTimers: nextTimers,
      totalQuestions: Math.min(HSK_TARGET_QUESTIONS, extraQs.length),
      questions: extraQs.slice(0, HSK_TARGET_QUESTIONS)
    }, 'zh'), 'zh');
  }

  return audited;
}
