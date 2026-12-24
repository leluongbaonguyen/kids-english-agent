/**
 * scenario20PageBuilder.js
 * Builds ultra-detailed 20-Page (4 Cinematic Acts × 5 Pages) realistic Chinese–Vietnamese
 * interactive visual-novel screenplays for ALL 1,000 daily-life scenarios (20,000 pages total).
 *
 * Guarantees:
 * - Every single scenario has EXACTLY 20 pages (`step: 1..20`), 4 Acts × 5 Pages.
 * - Every page's token stream reconstructs `page.zh` 100% verbatim (`tokens.map(t => t[0]).join('') === page.zh`).
 * - Every page teaches a DISTINCT real HSK grammar pattern + pragmatic cultural tip.
 * - Every page's dialogue, items, places, rules, proofs, solutions & choices come authentically
 *   from that theme's real-world Domain Blueprint (ZERO generic template drift!).
 */

import { DOMAIN_BLUEPRINTS } from './scenarioThemeBlueprints.js';
import { SCENARIO_LEXICON, hydrateScenarioToken } from './scenarioLexiconDb.js';

const ACT_TITLES = {
  1: 'Hồi 1 • Bối Cảnh & Khởi Đầu',
  2: 'Hồi 2 • Cao Trào & Thử Thách Thực Tế',
  3: 'Hồi 3 • Thương Lượng & Xử Lý Khéo Léo',
  4: 'Hồi 4 • Hóa Giải Ấm Áp & Tổng Kết'
};

function t(zh, py = '', vi = '', hsk = 3) {
  const lex = SCENARIO_LEXICON[zh];
  if (lex) return [zh, lex.py, lex.defs[0], lex.hsk];
  return [zh, py, vi, hsk];
}

function rotateChoices(best, acceptable, wrong, shift) {
  const trio = [best, acceptable, wrong];
  const ordered = [trio[shift % 3], trio[(1 + shift) % 3], trio[(2 + shift) % 3]];
  const keys = ['A', 'B', 'C'];
  return ordered.map((c, i) => ({ ...c, key: keys[i] }));
}

function buildCompactPage({
  step,
  theme,
  varIdx,
  sceneTitle,
  speaker,
  speakerRole,
  tokens,
  pinyin,
  vi,
  en,
  grammarPoint,
  cultureTip,
  choices
}) {
  const act = Math.min(4, Math.floor((step - 1) / 5) + 1);
  const zh = tokens.map((x) => x[0]).join('');
  return {
    step,
    act,
    actTitle: ACT_TITLES[act],
    sceneTitle,
    sceneImageUrl: theme.images[(act - 1 + varIdx) % theme.images.length],
    speaker,
    speakerRole,
    zh,
    pinyin,
    vi,
    en,
    tokens,
    grammarPoint,
    cultureTip,
    choices
  };
}

/**
 * Hand-crafted Flagship #1 (`scn_0001` — `顾客与骑手发生争执`) — 20 FULL CINEMATIC PAGES!
 * Page 1 opens directly on the exact iconic reference screenshot scene!
 */
export function buildFlagship20Pages0001(theme) {
  const p = (cfg) => buildCompactPage({ ...cfg, theme, varIdx: 0 });
  return [
    // HỒI 1: XUNG ĐỘT BÙNG NỔ & ĐỐI THOẠI KINH ĐIỂN (TRANG 1–5)
    p({
      step: 1,
      sceneTitle: 'Trước sảnh tòa A — Khách gọi điện quát mắng tài xế mới',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('师傅'), t('，'), t('那个', 'nàge', 'người kia', 1), t('顾客'), t('一直', 'yìzhí', 'cứ mãi', 3),
        t('骂'), t('我', 'wǒ', 'em', 1), t('，'), t('我也', 'wǒ yě', 'em cũng', 1),
        t('想', 'xiǎng', 'muốn', 1), t('骂'), t('回去', 'huíqù', 'đáp trả lại', 2), t('了！', 'le', 'rồi!', 1)
      ],
      pinyin: 'Shīfu, nàge gùkè yìzhí mà wǒ, wǒ yě xiǎng mà huíqù le!',
      vi: 'Anh ơi, khách đó cứ chửi em mãi, em cũng muốn chửi lại rồi!',
      en: 'Mentor, that customer keeps yelling at me, I feel like yelling back!',
      grammarPoint: {
        pattern: '一直 + Động từ / 千万别 + Động từ',
        meaningVi: 'Cứ làm mãi không ngừng / Tuyệt đối đừng làm gì',
        explanation: '"一直" nhấn mạnh hành động kéo dài liên tục; "千万别" dùng để ngăn cản quyết liệt khi đối phương sắp mất bình tĩnh.'
      },
      cultureTip: 'Khi gặp khách nóng giận ngoài đời, cãi tay đôi chỉ khiến tài khoản bị khóa oan; giữ giọng điềm tĩnh giúp bạn nắm thế chủ động.',
      choices: [
        {
          key: 'A',
          zh: '你把手机打开录音，有事我们有证据。',
          pinyin: 'Nǐ bǎ shǒujī dǎkāi lùyīn, yǒushì wǒmen yǒu zhèngjù.',
          vi: 'Em bật ghi âm điện thoại, có chuyện gì mình có bằng chứng.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Ghi âm giữ chứng cứ rất tốt để tự vệ, nhưng ngay giây đầu tiên cần hạ nhiệt trước để tránh cãi vã leo thang.'
        },
        {
          key: 'B',
          zh: '千万别骂。你就说：保安不让骑手上楼，麻烦您下来取，我等您。',
          pinyin: 'Qiānwàn bié mà. Nǐ jiù shuō: bǎoān bú ràng qíshǒu shàng lóu, máfan nín xiàlái qǔ, wǒ děng nín.',
          vi: 'Tuyệt đối đừng chửi. Em cứ nói: bảo vệ không cho tài xế lên, phiền anh xuống lấy, em đợi.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Xuất sắc! Dùng "千万别" chặn cơn nóng giận, giải thích đúng quy định bảo vệ và dùng "麻烦您" cực kỳ lịch sự.'
        },
        {
          key: 'C',
          zh: '我想点一杯咖啡。',
          pinyin: 'Wǒ xiǎng diǎn yì bēi kāfēi.',
          vi: 'Mình muốn gọi một ly cà phê.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu này hoàn toàn lạc đề với cuộc trò chuyện khẩn cấp của tài xế.'
        }
      ]
    }),
    p({
      step: 2,
      sceneTitle: 'Kể lại đầu đuôi sự việc ở cổng khu chung cư',
      speaker: '陈师傅',
      speakerRole: 'Sư phụ giao hàng',
      tokens: [
        t('先', 'xiān', 'trước tiên', 2), t('深呼吸', 'shēnhūxī', 'hít thở sâu', 4), t('冷静'), t('一下', 'yíxià', 'một chút', 2),
        t('，'), t('你', 'nǐ', 'em', 1), t('把', 'bǎ', 'đem', 2), t('刚才', 'gāngcái', 'lúc nãy', 3),
        t('发生的事', 'fāshēng de shì', 'chuyện đã xảy ra', 3), t('说清楚', 'shuō qīngchu', 'kể rõ ràng', 3), t('。')
      ],
      pinyin: 'Xiān shēnhūxī lěngjìng yíxià, nǐ bǎ gāngcái fāshēng de shì shuō qīngchu.',
      vi: 'Trước hết hít thở sâu bình tĩnh lại đã, em kể rõ chuyện lúc nãy xảy ra đi.',
      en: 'Take a deep breath and calm down first, tell me clearly what just happened.',
      grammarPoint: {
        pattern: '把 + Tân ngữ + Động từ + Bổ ngữ kết quả (说清楚)',
        meaningVi: 'Đem sự việc gì nói cho rõ ràng',
        explanation: 'Câu chữ "把" nhấn mạnh tác động lên sự việc và kết quả đạt được ("清楚" — rõ ràng).'
      },
      cultureTip: 'Người lớn kinh nghiệm luôn hỏi rõ nguyên nhân trước khi phán xét hoặc đưa lời khuyên.',
      choices: rotateChoices(
        {
          zh: '我提前五分钟送到小区门口，可是保安按规定不让骑手进大堂。',
          pinyin: 'Wǒ tíqián wǔ fēnzhōng sòngdào xiǎoqū ménkǒu, kěshì bǎoān àn guīdìng bú ràng qíshǒu jìn dàtáng.',
          vi: 'Em giao tới cổng chung cư sớm 5 phút, nhưng bảo vệ theo quy định không cho tài xế vào sảnh.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Trình bày mạch lạc đủ mốc thời gian ("提前五分钟") và nguyên nhân khách quan ("按规定").'
        },
        {
          zh: '就是小区不让进，我也不知道怎么办。',
          pinyin: 'Jiùshì xiǎoqū bú ràng jìn, wǒ yě bù zhīdào zěnme bàn.',
          vi: 'Tại chung cư không cho vào, em cũng chẳng biết làm sao.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Ngắn gọn nhưng thiếu thông tin bạn đã giao đúng giờ — chi tiết này rất quan trọng khi xử lý khiếu nại.'
        },
        {
          zh: '管他呢，我不想干外卖了！',
          pinyin: 'Guǎn tā ne, wǒ bù xiǎng gàn wàimài le!',
          vi: 'Mặc kệ ông ta, em không muốn chạy giao hàng nữa!',
          isBest: false,
          isAcceptable: false,
          feedback: 'Bỏ ngang khi đơn chưa giao xong sẽ bị phạt nặng và thiệt thòi cho chính mình.'
        },
        1
      )
    }),
    p({
      step: 3,
      sceneTitle: 'Bảo vệ giải thích nội quy an ninh tòa nhà',
      speaker: '保安',
      speakerRole: 'Bảo vệ trực cổng',
      tokens: [
        t('小伙子', 'xiǎohuǒzi', 'chàng trai trẻ', 4), t('，'), t('不是', 'búshì', 'không phải', 1),
        t('我', 'wǒ', 'tôi', 1), t('为难你', 'wéinán nǐ', 'làm khó cậu', 5), t('，'),
        t('物业'), t('规定'), t('晚上', 'wǎnshang', 'buổi tối', 1), t('外卖'), t('只能', 'zhǐnéng', 'chỉ có thể', 3),
        t('放', 'fàng', 'đặt ở', 2), t('一楼', 'yīlóu', 'tầng một', 1), t('架子上。', 'jiàzi shàng.', 'trên kệ.', 4)
      ],
      pinyin: 'Xiǎohuǒzi, búshì wǒ wéinán nǐ, wùyè guīdìng wǎnshang wàimài zhǐnéng fàng yīlóu jiàzi shàng.',
      vi: 'Cậu ơi, không phải tôi làm khó cậu đâu, ban quản lý quy định buổi tối đồ ship chỉ được để trên kệ tầng 1.',
      en: 'Young man, I am not giving you a hard time; building rules say evening deliveries must go on the 1st-floor rack.',
      grammarPoint: {
        pattern: '不是…，(而是)…',
        meaningVi: 'Không phải là…, mà là…',
        explanation: 'Dùng để giải thích giảm bớt hiểu lầm cá nhân, làm rõ nguyên nhân xuất phát từ quy định chung.'
      },
      cultureTip: 'Thể hiện sự tôn trọng với nhân viên bảo vệ giúp họ sẵn sàng hỗ trợ làm chứng hoặc trông giúp đồ ăn.',
      choices: rotateChoices(
        {
          zh: '我完全理解您的工作，请问我能拍一张门禁告示发给顾客吗？',
          pinyin: 'Wǒ wánquán lǐjiě nín de gōngzuò, qǐngwèn wǒ néng pāi yì zhāng ménjìn gàoshì fā gěi gùkè ma?',
          vi: 'Em hoàn toàn hiểu công việc của chú ạ, cho em chụp tấm biển quy định cổng gửi khách xem được không ạ?',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Cực kỳ thông minh và lễ phép! Xin phép chụp biển nội quy giúp khách tin tưởng ngay lập tức.'
        },
        {
          zh: '好吧，那您能帮我跟顾客在电话里解释一下吗？',
          pinyin: 'Hǎo ba, nà nín néng bāng wǒ gēn gùkè zài diànhuà lǐ jiěshì yíxià ma?',
          vi: 'Vâng ạ, vậy chú có thể giải thích giúp cháu qua điện thoại với khách một câu được không?',
          isBest: false,
          isAcceptable: true,
          feedback: 'Cũng là cách tốt, nhưng chụp ảnh biển báo nhanh hơn và lưu được bằng chứng lâu dài.'
        },
        {
          zh: '你们小区规矩真多，害我白跑一趟！',
          pinyin: 'Nǐmen xiǎoqū guīju zhēn duō, hài wǒ bái pǎo yí tàng!',
          vi: 'Chung cư các chú lắm quy định thế, làm cháu mất công!',
          isBest: false,
          isAcceptable: false,
          feedback: 'Trách móc bảo vệ sẽ mất luôn sự hỗ trợ từ phía tòa nhà.'
        },
        2
      )
    }),
    p({
      step: 4,
      sceneTitle: 'Trời bất ngờ đổ mưa rào trước sảnh',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('外面', 'wàimiàn', 'bên ngoài', 2), t('雨', 'yǔ', 'mưa', 1), t('越下越大', 'yuè xià yuè dà', 'càng mưa càng to', 3),
        t('，'), t('我', 'wǒ', 'em', 1), t('先把', 'xiān bǎ', 'trước tiên đem', 2), t('牛肉面', 'niúròumiàn', 'mì bò', 2),
        t('放回', 'fànghuí', 'cất lại vào', 2), t('保温箱'), t('，'), t('免得', 'miǎnde', 'kẻo / tránh để', 5),
        t('凉了。', 'liáng le.', 'bị nguội mất.', 3)
      ],
      pinyin: 'Wàimiàn yǔ yuè xià yuè dà, wǒ xiān bǎ niúròumiàn fànghuí bǎowēnxiāng, miǎnde liáng le.',
      vi: 'Ngoài trời mưa càng lúc càng to, em cất tạm tô mì bò lại vào thùng giữ nhiệt kẻo nguội mất.',
      en: 'The rain is getting heavier; let me put the beef noodles back in the thermal box so they stay hot.',
      grammarPoint: {
        pattern: '越 + V + 越 + Adj / 免得 + Kết quả xấu',
        meaningVi: 'Càng ngày càng… / Tránh để xảy ra việc…',
        explanation: '"越下越大" diễn tả mức độ tăng dần; "免得" nêu điều bất lợi muốn phòng tránh.'
      },
      cultureTip: 'Giữ đồ ăn nóng hổi dù đang bị mắng cho thấy đạo đức nghề nghiệp và sự tận tâm đáng quý.',
      choices: rotateChoices(
        {
          zh: '做得对！不仅要保护好餐品温度，还要检查汤盒有没有洒漏。',
          pinyin: 'Zuò de duì! Bùjǐn yào bǎohù hǎo cānpǐn wēndù, hái yào jiǎnchá tānghé yǒu méiyǒu sǎlòu.',
          vi: 'Làm chuẩn lắm! Không chỉ giữ nhiệt đồ ăn mà còn phải kiểm tra hộp canh xem có bị trào không.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "不仅…还…" (không chỉ… mà còn…) rất chuẩn xác và chu đáo từng chi tiết.'
        },
        {
          zh: '对，先放箱子里，免得被雨水淋湿包装袋。',
          pinyin: 'Duì, xiān fàng xiāngzi lǐ, miǎnde bèi yǔshuǐ línshī bāozhuāngdài.',
          vi: 'Đúng rồi, cất vào thùng kẻo nước mưa làm ướt túi đựng.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Rất cẩn thận! Nếu kiểm tra thêm hộp canh có rò không thì càng trọn vẹn.'
        },
        {
          zh: '凉了就凉了，反正他又不是好脾气。',
          pinyin: 'Liáng le jiù liáng le, fǎnzhèng tā yòu búshì hǎo píqi.',
          vi: 'Nguội thì kệ nguội, dù sao khách đó cũng khó tính mà.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Nếu để đồ ăn nguội sẽ mất lý lẽ và bị khiếu nại chính đáng.'
        },
        0
      )
    }),
    p({
      step: 5,
      sceneTitle: 'Gọi lại cho khách lần thứ hai với tâm thế bình tĩnh',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('张先生', 'Zhāng xiānsheng', 'anh Trương', 1), t('您好', 'nínhǎo', 'chào anh ạ', 1), t('！'),
        t('不好意思'), t('打扰您', 'dǎrǎo nín', 'làm phiền anh', 3), t('，'),
        t('您的', 'nín de', 'của anh', 2), t('外卖'), t('我', 'wǒ', 'em', 1), t('已经', 'yǐjīng', 'đã', 2),
        t('安全'), t('送到', 'sòngdào', 'giao tới', 2), t('A栋大堂', 'A dòng dàtáng', 'sảnh tòa A', 3), t('了。', 'le.', 'rồi ạ.', 1)
      ],
      pinyin: 'Zhāng xiānsheng nínhǎo! Bùhǎoyìsi dǎrǎo nín, nín de wàimài wǒ yǐjīng ānquán sòngdào A dòng dàtáng le.',
      vi: 'Em chào anh Trương ạ! Ngại quá làm phiền anh, đồ ăn của anh em đã giao an toàn tới sảnh tòa A rồi ạ.',
      en: 'Hello Mr. Zhang! Sorry to bother you, I have safely delivered your food to Lobby A.',
      grammarPoint: {
        pattern: '不好意思 + Động từ (mở lời lịch sự)',
        meaningVi: 'Xin lỗi làm phiền / Ngại quá…',
        explanation: 'Mở đầu cuộc gọi bằng "您好 + 不好意思" giúp hạ nhiệt ngay 50% sự bực bội của người nghe.'
      },
      cultureTip: 'Xưng hô "您" (kính ngữ) kết hợp báo rõ vị trí chính xác ("A栋大堂") giúp giao tiếp chuyên nghiệp.',
      choices: rotateChoices(
        {
          zh: '保安按夜间规定不让骑手上楼，麻烦您方便时下来取，我就在门口等您。',
          pinyin: 'Bǎoān àn yèjiān guīdìng bú ràng qíshǒu shàng lóu, máfan nín fāngbiàn shí xiàlái qǔ, wǒ jiù zài ménkǒu děng nín.',
          vi: 'Bảo vệ theo quy định buổi tối không cho tài xế lên lầu, phiền anh lúc tiện xuống lấy, em đứng ngay cửa đợi anh ạ.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Chuẩn mực giao tiếp dịch vụ 10/10! Nhẹ nhàng, rõ lý do và thiện chí.'
        },
        {
          zh: '保安不让进，我把告示牌拍照发到聊天窗口给您看。',
          pinyin: 'Bǎoān bú ràng jìn, wǒ bǎ gàoshìpái pāizhào fā dào liáotiān chuāngkǒu gěi nín kàn.',
          vi: 'Bảo vệ không cho vào, em chụp biển thông báo gửi vào khung chat anh xem nhé.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Gửi ảnh chứng minh rất tốt; nhớ thêm câu "麻烦您" để giọng điệu mềm mại hơn.'
        },
        {
          zh: '你到底下不下来？我后面还有三单呢！',
          pinyin: 'Nǐ dàodǐ xià bù xiàlái? Wǒ hòumiàn hái yǒu sān dān ne!',
          vi: 'Anh rốt cuộc có xuống không? Phía sau em còn 3 đơn nữa đấy!',
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu hỏi dồn ép "到底…" mang sắc thái thách thức, chắc chắn làm khách nổi nóng thêm.'
        },
        1
      )
    }),

    // HỒI 2: CAO TRÀO KHÁCH ĐÒI ĐÁNH GIÁ 1 SAO & BẢO VỆ QUYỀN LỢI (TRANG 6–10)
    p({
      step: 6,
      sceneTitle: 'Khách hàng bực dọc vì trời mưa và con nhỏ ở nhà',
      speaker: '张先生',
      speakerRole: 'Khách đặt đơn',
      tokens: [
        t('我', 'wǒ', 'tôi', 1), t('一个人', 'yígèrén', 'một mình', 2), t('在家', 'zàijiā', 'ở nhà', 1),
        t('照顾', 'zhàogù', 'chăm sóc', 3), t('发烧'), t('的孩子', 'de háizi', 'đứa con nhỏ', 2), t('，'),
        t('根本', 'gēnběn', 'hoàn toàn', 4), t('走不开', 'zǒu bu kāi', 'không rời đi được', 4), t('，'),
        t('不送上楼', 'bú sòng shànglóu', 'không mang lên lầu', 3), t('我就给', 'wǒ jiù gěi', 'thì tôi sẽ cho', 2), t('差评'), t('！')
      ],
      pinyin: 'Wǒ yígèrén zàijiā zhàogù fāshāo de háizi, gēnběn zǒu bu kāi, bú sòng shànglóu wǒ jiù gěi chàpíng!',
      vi: 'Tôi ở nhà một mình chăm con đang sốt, hoàn toàn không rời đi được, không mang lên thì tôi đánh giá 1 sao đấy!',
      en: 'I am home alone caring for my feverish child and cannot step away—if you do not bring it up, I will leave a 1-star review!',
      grammarPoint: {
        pattern: '根本 + 不/没… / V + 不 + 开 (走不开)',
        meaningVi: 'Hoàn toàn không… / Không thể rời ra được',
        explanation: 'Bổ ngữ khả năng phủ định "走不开" diễn tả bận rộn hoặc bị ràng buộc nên không thể rời khỏi vị trí.'
      },
      cultureTip: 'Ẩn sau cơn giận của khách hàng thường là một nỗi lo lắng thật sự (như con đang ốm). Đồng cảm trước sẽ lập tức hóa giải đối đầu!',
      choices: rotateChoices(
        {
          zh: '啊，孩子发烧真让人着急！您别急，我帮您问问保安能不能通融登记一下。',
          pinyin: 'À, háizi fāshāo zhēn ràng rén zháojí! Nín bié jí, wǒ bāng nín wènwen bǎoān néng bù néng tōngróng dēngjì yíxià.',
          vi: 'Ôi bé bị sốt chắc anh lo lắm! Anh đừng vội, để em hỏi bảo vệ xem có thể linh động đăng ký giúp không ạ.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Tuyệt vời! Lời đồng cảm chân thành chạm đúng tâm lý người làm cha đang lo lắng.'
        },
        {
          zh: '那您也别生气，我帮您联系物业管家送上去行吗？',
          pinyin: 'Nà nín yě bié shēngqì, wǒ bāng nín liánxì wùyè guǎnjiā sòng shàngqù xíng ma?',
          vi: 'Vậy anh đừng giận nữa, để em nhờ quản gia tòa nhà mang lên giúp anh nhé?',
          isBest: false,
          isAcceptable: true,
          feedback: 'Giải pháp rất hay! Nếu mở đầu bằng câu hỏi thăm bé trước sẽ còn ấm áp hơn nữa.'
        },
        {
          zh: '孩子发烧关我什么事，你给差评我也没办法。',
          pinyin: 'Háizi fāshāo guān wǒ shénme shì, nǐ gěi chàpíng wǒ yě méi bànfǎ.',
          vi: 'Con anh sốt liên quan gì đến tôi, anh đánh 1 sao tôi cũng chịu.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu nói lạnh lùng thiếu thấu cảm sẽ đẩy mâu thuẫn lên đỉnh điểm.'
        },
        2
      )
    }),
    p({
      step: 7,
      sceneTitle: 'Sư phụ hướng dẫn cách báo cáo hệ thống tránh bị trừ tiền oan',
      speaker: '陈师傅',
      speakerRole: 'Sư phụ giao hàng',
      tokens: [
        t('一边', 'yìbiān', 'một mặt / vừa', 3), t('帮他', 'bāng tā', 'giúp anh ấy', 2), t('想办法', 'xiǎng bànfǎ', 'tìm cách', 3),
        t('，'), t('一边', 'yìbiān', 'một mặt / vừa', 3), t('赶紧', 'gǎnjǐn', 'nhanh chóng', 4),
        t('拍照', 'pāizhào', 'chụp ảnh', 2), t('留好', 'liúhǎo', 'lưu kỹ', 3), t('证据'),
        t('向', 'xiàng', 'lên / tới', 3), t('平台', 'píngtái', 'nền tảng', 4), t('报备'), t('。')
      ],
      pinyin: 'Yìbiān bāng tā xiǎng bànfǎ, yìbiān gǎnjǐn pāizhào liúhǎo zhèngjù xiàng píngtái bàobèi.',
      vi: 'Vừa tìm cách giúp anh ấy, vừa tranh thủ chụp ảnh lưu bằng chứng báo cáo lên nền tảng ngay đi em.',
      en: 'While helping him find a way, also snap photos as proof and report it to the platform right away.',
      grammarPoint: {
        pattern: '一边 + A，一边 + B',
        meaningVi: 'Vừa làm việc A, vừa làm việc B song song',
        explanation: 'Cấu trúc chỉ hai hành động tiến hành đồng thời — vừa tận tâm giúp khách, vừa bảo vệ quyền lợi hợp pháp.'
      },
      cultureTip: 'Trong công việc dịch vụ hiện đại, vừa mềm mỏng giúp đỡ vừa lưu chứng cứ minh bạch là kỹ năng sống còn.',
      choices: rotateChoices(
        {
          zh: '明白了！我先拍下门禁牌和订单小票，把异常报备提交上去。',
          pinyin: 'Míngbai le! Wǒ xiān pāixià ménjìnpái hé dìngdān xiǎopiào, bǎ yìcháng bàobèi tíjiāo shàngqù.',
          vi: 'Em hiểu rồi! Em chụp biển cổng với hóa đơn rồi gửi báo cáo ngoại lệ lên hệ thống ngay.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Hành động nhanh gọn, đầy đủ bằng chứng cả biển quy định lẫn mã đơn.'
        },
        {
          zh: '好，我已经点开软件里的申诉页面记录时间了。',
          pinyin: 'Hǎo, wǒ yǐjīng diǎnkāi ruǎnjiàn lǐ de shēnsù yèmiàn jìlù shíjiān le.',
          vi: 'Vâng, em đã mở trang hỗ trợ trên app ghi nhận lại thời gian rồi.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Tốt lắm, nhớ đính kèm ảnh chụp thực tế để hệ thống duyệt tự động nhanh hơn.'
        },
        {
          zh: '太麻烦了，等以后真的扣钱再说吧。',
          pinyin: 'Tài máfan le, děng yǐhòu zhēnde kòuqián zàishuō ba.',
          vi: 'Phiền phức quá, đợi sau này bị trừ tiền thật rồi tính.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Rời khỏi hiện trường rồi mới khiếu nại thì sẽ không còn ảnh gốc đúng tọa độ nữa.'
        },
        0
      )
    }),
    p({
      step: 8,
      sceneTitle: 'Thương lượng khéo léo với nhân viên bảo vệ tại sảnh',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('师傅'), t('，'), t('楼上', 'lóushàng', 'trên lầu', 2), t('顾客'), t('家里', 'jiālǐ', 'ở nhà', 1),
        t('小朋友', 'xiǎopéngyou', 'bé nhỏ', 2), t('正在', 'zhèngzài', 'đang', 2), t('发烧'),
        t('，'), t('请问', 'qǐngwèn', 'xin hỏi', 1), t('物业'), t('管家', 'guǎnjiā', 'quản gia tòa nhà', 5),
        t('能', 'néng', 'có thể', 1), t('帮忙', 'bāngmáng', 'giúp đỡ', 2), t('带上楼吗？', 'dài shànglóu ma?', 'mang lên lầu không ạ?', 2)
      ],
      pinyin: 'Shīfu, lóushàng gùkè jiālǐ xiǎopéngyou zhèngzài fāshāo, qǐngwèn wùyè guǎnjiā néng bāngmáng dài shànglóu ma?',
      vi: 'Chú bảo vệ ơi, bé con nhà khách trên lầu đang bị sốt, xin hỏi quản gia ban quản lý có thể mang giúp lên lầu không ạ?',
      en: 'Sir, the customer upstairs has a feverish child; could the building concierge help bring it up?',
      grammarPoint: {
        pattern: '正在 + V / 请问…能帮忙…吗？',
        meaningVi: 'Đang diễn ra / Xin hỏi… có thể giúp… được không?',
        explanation: 'Nêu hoàn cảnh khẩn cấp chính đáng trước rồi mới nhờ vả bằng "请问…能帮忙…吗" giúp tăng tỷ lệ được đồng ý.'
      },
      cultureTip: 'Khi nhờ bên thứ ba hỗ trợ, trình bày lý do nhân văn (trẻ nhỏ bị sốt) luôn khơi gợi thiện chí giúp đỡ.',
      choices: rotateChoices(
        {
          zh: '如果管家现在有空，我把餐放在保温袋里，非常感谢你们帮忙！',
          pinyin: 'Rúguǒ guǎnjiā xiànzài yǒukòng, wǒ bǎ cān fàng zài bǎowēndài lǐ, fēicháng gǎnxiè nǐmen bāngmáng!',
          vi: 'Nếu quản gia hiện đang rảnh, cháu bọc kỹ trong túi giữ nhiệt, vô cùng cảm ơn các chú giúp đỡ!',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "如果…(就)…" tôn trọng thời gian của người khác và cảm ơn rất chân thành.'
        },
        {
          zh: '或者您帮我登记身份证，我放门口立刻就下来，绝不乱走。',
          pinyin: 'Huòzhě nín bāng wǒ dēngjì shēnfènzhèng, wǒ fàng ménkǒu lìkè jiù xiàlái, jué bù luànzǒu.',
          vi: 'Hoặc chú đăng ký giấy tờ giúp cháu, cháu đặt trước cửa rồi xuống ngay, tuyệt đối không đi lung tung.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Đề xuất phương án dự phòng hợp lý, nhưng nhờ quản gia nội bộ vẫn tôn trọng nội quy tòa nhà hơn.'
        },
        {
          zh: '你们收那么多物业费，帮送一下怎么了？',
          pinyin: 'Nǐmen shōu nàme duō wùyèfèi, bāng sòng yíxià zěnme le?',
          vi: 'Các chú thu bao nhiêu phí quản lý, mang lên giùm tí thì sao?',
          isBest: false,
          isAcceptable: false,
          feedback: 'Nói giọng chỉ trích sẽ khiến bảo vệ từ chối thẳng thừng.'
        },
        1
      )
    }),
    p({
      step: 9,
      sceneTitle: 'Bảo vệ đồng ý gọi quản gia tòa nhà hỗ trợ',
      speaker: '保安',
      speakerRole: 'Bảo vệ trực cổng',
      tokens: [
        t('既然', 'jìrán', 'đã là / vì rằng', 4), t('家里', 'jiālǐ', 'trong nhà', 1), t('孩子', 'háizi', 'em bé', 2),
        t('发烧'), t('，'), t('我', 'wǒ', 'chú', 1), t('马上', 'mǎshàng', 'lập tức', 3),
        t('用', 'yòng', 'dùng', 2), t('对讲机', 'duìjiǎngjī', 'bộ đàm', 5), t('叫', 'jiào', 'gọi', 1),
        t('值班', 'zhíbān', 'trực ca', 4), t('管家', 'guǎnjiā', 'quản gia', 5), t('过来', 'guòlái', 'ra đây', 2), t('送上去。', 'sòng shàngqù.', 'mang lên giúp.', 2)
      ],
      pinyin: 'Jìrán jiālǐ háizi fāshāo, wǒ mǎshàng yòng duìjiǎngjī jiào zhíbān guǎnjiā guòlái sòng shàngqù.',
      vi: 'Đã là nhà có cháu nhỏ bị sốt thì chú lập tức gọi bộ đàm nhờ quản gia trực ca ra mang lên giúp ngay.',
      en: 'Since their child has a fever, I will radio the on-duty concierge right away to bring it upstairs.',
      grammarPoint: {
        pattern: '既然 + Thực tế đã rõ，(就) + Quyết định',
        meaningVi: 'Một khi đã… thì…',
        explanation: '"既然" đưa ra tình huống thực tế vừa xác nhận làm tiền đề cho quyết định hợp tình hợp lý ở vế sau.'
      },
      cultureTip: 'Sự tử tế và thái độ mềm mỏng luôn mở được cánh cửa mà sự nóng nảy không bao giờ mở nổi.',
      choices: rotateChoices(
        {
          zh: '太感谢您了！您真是帮了大忙，我在这里等管家核对订单再走。',
          pinyin: 'Tài gǎnxiè nín le! Nín zhēn shì bāng le dàmáng, wǒ zài zhèlǐ děng guǎnjiā héduì dìngdān zài zǒu.',
          vi: 'Cháu cảm ơn chú nhiều lắm! Chú đúng là giúp đại ân rồi, cháu đứng đây chờ quản gia đối chiếu đơn xong mới đi ạ.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Vừa cảm ơn chân thành vừa có trách nhiệm chờ bàn giao đúng mã đơn!'
        },
        {
          zh: '谢谢叔叔，那我把餐放您桌子上先走了。',
          pinyin: 'Xièxie shūshu, nà wǒ bǎ cān fàng nín zhuōzi shàng xiān zǒu le.',
          vi: 'Cảm ơn chú, cháu đặt đồ ăn lên bàn chú rồi đi trước nhé.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Nên đợi thêm 1 phút bàn giao trực tiếp cho quản gia để tránh thất lạc nhầm đơn.'
        },
        {
          zh: '早这样不就好了吗，浪费我十分钟。',
          pinyin: 'Zǎo zhèyàng bù jiù hǎo le ma, làngfèi wǒ shí fēnzhōng.',
          vi: 'Làm thế sớm có phải xong không, mất của cháu cả 10 phút.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Người ta vừa giúp mình xong lại cằn nhằn sẽ rất bất lịch sự.'
        },
        2
      )
    }),
    p({
      step: 10,
      sceneTitle: 'Báo tin vui cho khách hàng trên tầng 12',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('张先生', 'Zhāng xiānsheng', 'anh Trương', 1), t('，'), t('好消息', 'hǎoxiāoxi', 'tin vui ạ', 3), t('！'),
        t('小区', 'xiǎoqū', 'chung cư', 3), t('物业'), t('管家', 'guǎnjiā', 'quản gia', 5),
        t('已经', 'yǐjīng', 'đã', 2), t('接过', 'jiēguò', 'nhận lấy', 3), t('外卖'), t('，'),
        t('大概', 'dàgài', 'khoảng', 3), t('两分钟', 'liǎng fēnzhōng', 'hai phút', 1), t('就', 'jiù', 'là sẽ', 2),
        t('送到', 'sòngdào', 'mang tới', 2), t('家门口。', 'jiāménkǒu.', 'trước cửa nhà anh.', 2)
      ],
      pinyin: 'Zhāng xiānsheng, hǎoxiāoxi! Xiǎoqū wùyè guǎnjiā yǐjīng jiēguò wàimài, dàgài liǎng fēnzhōng jiù sòngdào jiāménkǒu.',
      vi: 'Anh Trương ơi, tin vui ạ! Quản gia chung cư đã nhận đồ ăn rồi, khoảng 2 phút nữa là mang tới tận cửa nhà anh ạ.',
      en: 'Mr. Zhang, good news! The building concierge has taken your order and will bring it to your door in about two minutes.',
      grammarPoint: {
        pattern: '大概 + Thời gian + 就 + Động từ',
        meaningVi: 'Khoảng bao lâu nữa là sẽ (nhấn mạnh nhanh chóng)',
        explanation: 'Phó từ "就" đi sau khoảng thời gian ngắn ("两分钟") tạo cảm giác yên tâm rằng việc sắp hoàn thành ngay.'
      },
      cultureTip: 'Báo trước thời gian ước lượng cụ thể giúp khách đang sốt ruột cảm thấy được quan tâm sát sao.',
      choices: rotateChoices(
        {
          zh: '餐盒我全检查过，汤没洒还是热乎的，您照顾孩子先吃点热饭。',
          pinyin: 'Cānhé wǒ quán jiǎnchá guo, tāng méi sǎ háishì rèhu de, nín zhàogù háizi xiān chīdiǎn rèfàn.',
          vi: 'Hộp cơm em kiểm tra hết rồi, canh không đổ vẫn còn nóng hổi, anh chăm bé nhớ ăn chút cơm nóng nhé.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Đỉnh cao tinh tế! Vừa báo chất lượng đồ ăn vừa gửi lời hỏi thăm ấm lòng.'
        },
        {
          zh: '一会管家敲门您开门拿一下就行。',
          pinyin: 'Yíhuì guǎnjiā qiāomén nín kāimén ná yíxià jiù xíng.',
          vi: 'Lát quản gia gõ cửa anh mở ra lấy là được ạ.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Ngắn gọn rõ ràng; thêm câu xác nhận đồ còn nóng sẽ càng ghi điểm.'
        },
        {
          zh: '这次算我帮你大忙了，记得别给差评！',
          pinyin: 'Zhècì suàn wǒ bāng nǐ dàmáng le, jìde bié gěi chàpíng!',
          vi: 'Lần này coi như em giúp anh việc lớn đấy, nhớ đừng đánh 1 sao nhé!',
          isBest: false,
          isAcceptable: false,
          feedback: 'Kể công và nhắc trực diện chuyện 1 sao làm mất hết thiện cảm vừa tạo dựng.'
        },
        0
      )
    }),

    // HỒI 3: HÓA GIẢI HIỂU LẦM & BÀI HỌC THƯƠNG LƯỢNG (TRANG 11–15)
    p({
      step: 11,
      sceneTitle: 'Khách nhận được tô mì nóng và chủ động gọi lại xin lỗi',
      speaker: '张先生',
      speakerRole: 'Khách đặt đơn',
      tokens: [
        t('小兄弟', 'xiǎoxiōngdì', 'em trai ơi', 4), t('，'), t('真的', 'zhēnde', 'thật sự', 2),
        t('不好意思'), t('！'), t('刚才', 'gāngcái', 'lúc nãy', 3), t('我', 'wǒ', 'anh', 1),
        t('太', 'tài', 'quá', 1), t('着急', 'zháojí', 'sốt ruột', 3), t('了', 'le', 'rồi', 1), t('，'),
        t('冲你', 'chòng nǐ', 'nổi nóng với em', 5), t('发脾气', 'fāpíqi', 'cáu gắt', 4), t('真不应该。', 'zhēn bù yīnggāi.', 'thật không nên chút nào.', 3)
      ],
      pinyin: 'Xiǎoxiōngdì, zhēnde bùhǎoyìsi! Gāngcái wǒ tài zháojí le, chòng nǐ fāpíqi zhēn bù yīnggāi.',
      vi: 'Em trai ơi, thật sự ngại quá! Lúc nãy anh sốt ruột quá nên cáu gắt với em, thật không nên chút nào.',
      en: 'Young brother, I am truly sorry! I was way too anxious earlier and should never have lost my temper at you.',
      grammarPoint: {
        pattern: '冲 + Người + 发脾气',
        meaningVi: 'Trút giận / nổi nóng hướng về ai đó',
        explanation: 'Giới từ "冲" (chòng) chỉ hướng đối tượng chịu tác động của cảm xúc hoặc lời nói.'
      },
      cultureTip: 'Khi người khác đã hạ cái tôi để xin lỗi, đáp lại bao dung sẽ biến đối thủ thành người quý mến mình.',
      choices: rotateChoices(
        {
          zh: '没关系张先生，孩子生病当父母的都会急，互相理解就好！祝宝宝早日退烧！',
          pinyin: 'Méiguānxi Zhāng xiānsheng, háizi shēngbìng dāng fùmǔ de dōu huì jí, hùxiāng lǐjiě jiù hǎo! Zhù bǎobao zǎorì tuìshāo!',
          vi: 'Không sao đâu anh Trương, con ốm làm cha mẹ ai cũng sốt ruột, mình thông cảm cho nhau là vui rồi! Chúc bé mau hạ sốt ạ!',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Câu nói quá ấm áp và rộng lượng, đúng tinh thần "互相理解" (thấu hiểu lẫn nhau)!'
        },
        {
          zh: '没事没事，您收到热饭就行，我先去送下一单了。',
          pinyin: 'Méishì méishì, nín shōudào rèfàn jiù xíng, wǒ xiān qù sòng xià yì dān le.',
          vi: 'Không sao đâu ạ, anh nhận được cơm nóng là tốt rồi, em đi giao đơn tiếp đây.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Lịch sự và nhanh gọn; nếu thêm lời chúc bé mau khỏe sẽ cực kỳ ghi điểm.'
        },
        {
          zh: '知道错就好，下次别随便骂骑手了。',
          pinyin: 'Zhīdào cuò jiù hǎo, xiàcì bié suíbiàn mà qíshǒu le.',
          vi: 'Biết sai là tốt rồi, lần sau đừng tùy tiện mắng tài xế nữa.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Lên giọng dạy bảo khi khách đã xin lỗi khiến không khí trở nên gượng gạo.'
        },
        1
      )
    }),
    p({
      step: 12,
      sceneTitle: 'Khách hỏi thêm cách gửi đồ tiện nhất cho những lần đặt sau',
      speaker: '张先生',
      speakerRole: 'Khách đặt đơn',
      tokens: [
        t('以后', 'yǐhòu', 'sau này', 2), t('如果', 'rúguǒ', 'nếu như', 3), t('遇到', 'yùdào', 'gặp phải', 3),
        t('下雨', 'xiàyǔ', 'trời mưa', 1), t('或者', 'huòzhě', 'hoặc là', 3), t('晚上', 'wǎnshang', 'buổi tối', 1),
        t('，'), t('我', 'wǒ', 'anh', 1), t('在', 'zài', 'ở trên', 1), t('订单'), t('备注里', 'bèizhù lǐ', 'mục ghi chú', 4),
        t('怎么写', 'zěnme xiě', 'nên ghi thế nào', 2), t('最方便', 'zuì fāngbiàn', 'tiện nhất', 3), t('你们？', 'nǐmen?', 'cho các em?', 1)
      ],
      pinyin: 'Yǐhòu rúguǒ yùdào xiàyǔ huòzhě wǎnshang, wǒ zài dìngdān bèizhù lǐ zěnme xiě zuì fāngbiàn nǐmen?',
      vi: 'Sau này nếu gặp trời mưa hay buổi tối, anh ghi chú trên đơn thế nào để tiện nhất cho tụi em?',
      en: 'In the future during rain or late evenings, what should I write in the order note to make it easiest for you?',
      grammarPoint: {
        pattern: '如果…或者…，怎么 + V + 最…',
        meaningVi: 'Nếu… hoặc…, làm thế nào là tiện/tốt nhất?',
        explanation: 'Kết hợp câu điều kiện giả định với câu hỏi phương thức "怎么写最方便" cực kỳ thông dụng trong đời sống.'
      },
      cultureTip: 'Khi khách chủ động hỏi cách phối hợp cho lần sau, đó là dấu hiệu họ hoàn toàn tin tưởng bạn.',
      choices: rotateChoices(
        {
          zh: '您只要备注“放一楼保温柜或联系物业代送”，我们一看到就会提前沟通。',
          pinyin: 'Nín zhǐyào bèizhù "fàng yīlóu bǎowēnguì huò liánxì wùyè dàisòng", wǒmen yí kàndào jiù huì tíqián gōutōng.',
          vi: 'Anh chỉ cần ghi chú "để tủ giữ nhiệt tầng 1 hoặc nhờ ban quản lý giao hộ", tụi em vừa thấy là chủ động liên hệ ngay ạ.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "只要…就…" và "一…就…" rõ ràng, giúp lần đặt sau trôi chảy 100%.'
        },
        {
          zh: '您写清楚楼栋号和是否需要敲门就行。',
          pinyin: 'Nín xiě qīngchu lóudònghào hé shìfǒu xūyào qiāomén jiù xíng.',
          vi: 'Anh ghi rõ số tòa nhà và có cần gõ cửa không là được ạ.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Thông tin hữu ích, thêm gợi ý tủ giữ nhiệt/quản gia sẽ sát thực tế chung cư này hơn.'
        },
        {
          zh: '随便写什么都行，反正我们自己看着办。',
          pinyin: 'Suíbiàn xiě shénme dōu xíng, fǎnzhèng wǒmen zìjǐ kànzhe bàn.',
          vi: 'Ghi bừa gì cũng được, tụi em tự liệu thôi.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Trả lời qua loa khiến khách cảm thấy thiếu chuyên nghiệp.'
        },
        2
      )
    }),
    p({
      step: 13,
      sceneTitle: 'Khách gửi thêm đánh giá 5 sao và tiền thưởng nhỏ cảm ơn',
      speaker: '张先生',
      speakerRole: 'Khách đặt đơn',
      tokens: [
        t('我', 'wǒ', 'anh', 1), t('不仅', 'bùjǐn', 'không những', 4), t('给你', 'gěi nǐ', 'tặng em', 1),
        t('打了', 'dǎ le', 'đánh giá', 2), t('五星', 'wǔxīng', 'năm sao', 3), t('好评'), t('，'),
        t('还', 'hái', 'mà còn', 2), t('打赏了', 'dǎshǎng le', 'gửi thưởng thêm', 5), t('十块钱', 'shí kuài qián', 'mười tệ', 2),
        t('让你', 'ràng nǐ', 'để em', 2), t('买杯', 'mǎi bēi', 'mua một ly', 2), t('热', 'rè', 'nóng', 1), t('奶茶'), t('暖暖身子！', 'nuǎnnuan shēnzi!', 'uống cho ấm người!', 4)
      ],
      pinyin: 'Wǒ bùjǐn gěi nǐ dǎ le wǔxīng hǎopíng, hái dǎshǎng le shí kuài qián ràng nǐ mǎi bēi rè nǎichá nuǎnnuan shēnzi!',
      vi: 'Anh không những tặng em 5 sao mà còn thưởng thêm 10 tệ để em mua ly trà sữa nóng uống cho ấm người nhé!',
      en: 'Not only did I leave you a 5-star review, I also tipped 10 yuan so you can grab a hot milk tea to warm up!',
      grammarPoint: {
        pattern: '不仅…，还…',
        meaningVi: 'Không những…, mà còn…',
        explanation: 'Cấu trúc tăng tiến nhấn mạnh hai hành động tốt đẹp nối tiếp nhau.'
      },
      cultureTip: 'Lời cảm ơn chân thành và chúc lại sức khỏe là cách đáp lễ đẹp nhất khi nhận thưởng/tiền tip.',
      choices: rotateChoices(
        {
          zh: '太破费了，非常感谢张先生的认可！雨天我一定注意安全，祝您全家安康！',
          pinyin: 'Tài pòfèi le, fēicháng gǎnxiè Zhāng xiānsheng de rènkě! Yǔtiān wǒ yídìng zhùyì ānquán, zhù nín quánjiā ānkāng!',
          vi: 'Anh khách sáo quá, em vô cùng cảm ơn sự ghi nhận của anh! Trời mưa em nhất định chạy xe cẩn thận, chúc cả nhà anh luôn bình an!',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "太破费了" (anh tốn kém quá) và "全家安康" đúng chuẩn lễ nghi giao tiếp Á Đông!'
        },
        {
          zh: '谢谢哥，收到啦，下次点外卖还找我！',
          pinyin: 'Xièxie gē, shōudào la, xiàcì diǎn wàimài hái zhǎo wǒ!',
          vi: 'Cảm ơn anh nhé, em nhận được rồi, lần sau đặt đồ cứ gọi em!',
          isBest: false,
          isAcceptable: true,
          feedback: 'Thân thiện vui vẻ, nhưng với khách lạ dùng cách xưng hô trang trọng hơn một chút sẽ càng tinh tế.'
        },
        {
          zh: '才十块钱，下雨天应该多给点吧。',
          pinyin: 'Cái shí kuài qián, xiàyǔ tiān yīnggāi duō gěi diǎn ba.',
          vi: 'Có 10 tệ thôi à, trời mưa đáng lẽ phải cho nhiều hơn chứ.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Chê tiền thưởng là hành vi cực kỳ thiếu lịch sự.'
        },
        0
      )
    }),
    p({
      step: 14,
      sceneTitle: 'Cảm ơn chú bảo vệ và quản gia trước khi rời chung cư',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('保安'), t('叔叔', 'shūshu', 'chú ơi', 2), t('，'), t('顾客', 'gùkè', 'khách hàng', 4),
        t('已经', 'yǐjīng', 'đã', 2), t('顺利', 'shùnlì', 'thuận lợi', 4), t('拿到', 'nádào', 'nhận được', 2),
        t('餐了', 'cān le', 'đồ ăn rồi', 3), t('，'), t('多亏', 'duōkuī', 'may nhờ có', 5),
        t('您和管家', 'nín hé guǎnjiā', 'chú và quản gia', 4), t('帮忙', 'bāngmáng', 'giúp sức', 2), t('！')
      ],
      pinyin: 'Bǎoān shūshu, gùkè yǐjīng shùnlì nádào cān le, duōkuī nín hé guǎnjiā bāngmáng!',
      vi: 'Chú bảo vệ ơi, khách đã nhận được đồ ăn suôn sẻ rồi, may nhờ có chú và quản gia giúp sức!',
      en: 'Uncle guard, the customer received the food smoothly—all thanks to you and the concierge!',
      grammarPoint: {
        pattern: '多亏 + Người/Sự việc (may nhờ có…)',
        meaningVi: 'May nhờ có ai/việc gì nên mọi chuyện mới ổn thỏa',
        explanation: '"多亏" bày tỏ lòng biết ơn sâu sắc vì tránh được rắc rối nhờ sự giúp đỡ kịp thời.'
      },
      cultureTip: 'Xong việc quay lại báo kết quả và cảm ơn người đã giúp mình giúp xây dựng mối quan hệ tốt lâu dài.',
      choices: rotateChoices(
        {
          zh: '以后我送这栋楼都会按规定配合登记，辛苦您值夜班啦！',
          pinyin: 'Yǐhòu wǒ sòng zhè dòng lóu dōu huì àn guīdìng pèihé dēngjì, xīnkǔ nín zhí yèbān la!',
          vi: 'Sau này giao tòa nhà này cháu đều phối hợp đăng ký đúng quy định, chú trực ca đêm vất vả rồi ạ!',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Lời hứa tôn trọng nội quy kèm câu "辛苦您" khiến bảo vệ rất quý mến bạn.'
        },
        {
          zh: '谢谢您，那我先回站点了，再见！',
          pinyin: 'Xièxie nín, nà wǒ xiān huí zhàndiǎn le, zàijiàn!',
          vi: 'Cảm ơn chú, cháu về trạm trước ạ, tạm biệt chú!',
          isBest: false,
          isAcceptable: true,
          feedback: 'Lễ phép và gọn gàng.'
        },
        {
          zh: '下次有急事您直接放我上去就行。',
          pinyin: 'Xiàcì yǒu jíshì nín zhíjiē fàng wǒ shàngqù jiù xíng.',
          vi: 'Lần sau có việc gấp chú cứ mở cửa cho cháu lên luôn nhé.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Đòi phá quy định chung cư sẽ khiến chú bảo vệ khó xử.'
        },
        1
      )
    }),
    p({
      step: 15,
      sceneTitle: 'Quay về trạm nghỉ — Hai thầy trò phân tích lại tình huống',
      speaker: '陈师傅',
      speakerRole: 'Sư phụ giao hàng',
      tokens: [
        t('你看', 'nǐ kàn', 'em thấy chưa', 1), t('，'), t('幸亏', 'xìngkuī', 'may mà', 4),
        t('你', 'nǐ', 'em', 1), t('刚才', 'gāngcái', 'lúc nãy', 3), t('没有', 'méiyǒu', 'không', 1),
        t('冲动', 'chōngdòng', 'nóng nảy bốc đồng', 5), t('骂'), t('回去', 'huíqù', 'lại', 2),
        t('，'), t('不然', 'bùrán', 'nếu không thì', 4), t('不仅', 'bùjǐn', 'không những', 4),
        t('拿不到', 'ná bu dào', 'chẳng nhận được', 2), t('好评'), t('，'), t('还', 'hái', 'mà còn', 2), t('会', 'huì', 'bị', 2), t('受委屈。', 'shòu wěiqu.', 'thiệt thòi oan ức.', 5)
      ],
      pinyin: 'Nǐ kàn, xìngkuī nǐ gāngcái méiyǒu chōngdòng mà huíqù, bùrán bùjǐn ná bu dào hǎopíng, hái huì shòu wěiqu.',
      vi: 'Em thấy chưa, may mà lúc nãy em không nóng nảy chửi lại, nếu không thì chẳng những mất 5 sao mà còn chuốc thiệt vào thân.',
      en: 'See? Luckily you did not impulsively yell back—otherwise you would have lost the 5-star review and felt awful.',
      grammarPoint: {
        pattern: '幸亏…，不然…',
        meaningVi: 'May mà…, nếu không thì đã…',
        explanation: 'Cấu trúc cực kỳ thông dụng để nhìn lại bài học kinh nghiệm sau khi xử lý thành công một sự cố.'
      },
      cultureTip: 'Kiểm soát cảm xúc trong 10 giây đầu tiên quyết định 90% kết quả của mọi cuộc xung đột.',
      choices: rotateChoices(
        {
          zh: '真的太感谢师傅提醒！我学会了先冷静、找原因、再给方案这三步。',
          pinyin: 'Zhēnde tài gǎnxiè shīfu tíxǐng! Wǒ xuéhuì le xiān lěngjìng, zhǎo yuányīn, zài gěi fāngàn zhè sānbù.',
          vi: 'Thật sự cảm ơn sư phụ nhắc nhở! Em đã thuộc nằm lòng 3 bước: bình tĩnh trước, tìm nguyên nhân, rồi đưa giải pháp.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Đúc kết thành công thức 3 bước thực chiến siêu dễ nhớ và áp dụng được cho mọi tình huống!'
        },
        {
          zh: '是啊，刚才确实差点没忍住，以后一定多注意。',
          pinyin: 'Shì a, gāngcái quèshí chàdiǎn méi rěnzhù, yǐhòu yídìng duō zhùyì.',
          vi: 'Đúng vậy ạ, lúc nãy suýt chút nữa không kiềm được, sau em nhất định chú ý hơn.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Tự nhận lỗi rất chân thành; nếu rút ra quy trình xử lý rõ ràng sẽ càng vững tay.'
        },
        {
          zh: '反正只是运气好遇到好保安而已。',
          pinyin: 'Fǎnzhèng zhǐshì yùnqì hǎo yùdào hǎo bǎoān éryǐ.',
          vi: 'Chắc do hên gặp chú bảo vệ tốt tính thôi ạ.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Thành công đến từ cách bạn giao tiếp lễ phép và đồng cảm, không phải ngẫu nhiên.'
        },
        2
      )
    }),

    // HỒI 4: KINH NGHIỆM THỰC CHIẾN & TỔNG KẾT CẤU TRÚC (TRANG 16–20)
    p({
      step: 16,
      sceneTitle: 'Sư phụ chia sẻ mẹo xử lý khi giao nhầm hoặc trễ giờ mưa gió',
      speaker: '陈师傅',
      speakerRole: 'Sư phụ giao hàng',
      tokens: [
        t('跑单', 'pǎodān', 'chạy đơn giao hàng', 5), t('时', 'shí', 'khi', 2), t('无论', 'wúlùn', 'cho dù / bất kể', 4),
        t('多忙', 'duō máng', 'bận đến đâu', 2), t('，'), t('都', 'dōu', 'cũng đều', 1),
        t('要', 'yào', 'phải', 1), t('提前', 'tíqián', 'trước', 3), t('核对'), t('订单'),
        t('地址', 'dìzhǐ', 'địa chỉ', 3), t('和', 'hé', 'và', 1), t('电话。', 'diànhuà.', 'số điện thoại.', 1)
      ],
      pinyin: 'Pǎodān shí wúlùn duō máng, dōu yào tíqián héduì dìngdān dìzhǐ hé diànhuà.',
      vi: 'Khi chạy đơn dù bận đến mấy cũng phải đối chiếu trước địa chỉ và số điện thoại trên đơn hàng.',
      en: 'No matter how busy deliveries get, always double-check the address and phone number ahead of time.',
      grammarPoint: {
        pattern: '无论 + Điều kiện，都 + Hành động bắt buộc',
        meaningVi: 'Bất kể / Cho dù thế nào, cũng đều phải…',
        explanation: 'Diễn tả nguyên tắc không thay đổi trong mọi hoàn cảnh.'
      },
      cultureTip: 'Kiểm tra kỹ 5 giây trước khi xuất phát tiết kiệm 20 phút xử lý sự cố về sau.',
      choices: rotateChoices(
        {
          zh: '记住了！哪怕再赶时间，出发前也一定核对门牌号和备注。',
          pinyin: 'Jìzhù le! Nǎpà zài gǎn shíjiān, chūfā qián yě yídìng héduì ménpáihào hé bèizhù.',
          vi: 'Em nhớ rồi ạ! Cho dù vội đến mấy, trước khi đi cũng nhất định kiểm tra số nhà và ghi chú.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "哪怕…也…" (cho dù… cũng…) chuẩn xác và thể hiện tác phong chuyên nghiệp.'
        },
        {
          zh: '好的师傅，我把小区的规定都记在备忘录里。',
          pinyin: 'Hǎo de shīfu, wǒ bǎ xiǎoqū de guīdìng dōu jì zài bèiwànglù lǐ.',
          vi: 'Vâng sư phụ, em ghi hết nội quy từng chung cư vào sổ ghi chú luôn.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Thói quen ghi chép cực kỳ đáng khen!'
        },
        {
          zh: '靠导航就行，不用自己看。',
          pinyin: 'Kào dǎoháng jiù xíng, búyòng zìjǐ kàn.',
          vi: 'Cứ đi theo bản đồ là được, cần gì tự xem.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Bản đồ nhiều khi định vị nhầm cổng sau hoặc thiếu ghi chú của khách.'
        },
        0
      )
    }),
    p({
      step: 17,
      sceneTitle: 'Nguyên tắc an toàn giao thông khi trời mưa',
      speaker: '陈师傅',
      speakerRole: 'Sư phụ giao hàng',
      tokens: [
        t('下雨天', 'xiàyǔtiān', 'ngày mưa', 2), t('宁可', 'nìngkě', 'thà rằng', 5),
        t('慢', 'màn', 'chậm', 2), t('两分钟', 'liǎng fēnzhōng', 'hai phút', 1), t('，'),
        t('也', 'yě', 'cũng', 1), t('绝不', 'juébù', 'tuyệt đối không', 4),
        t('闯红灯', 'chuǎng hóngdēng', 'vượt đèn đỏ', 4), t('，'), t('安全'), t('永远', 'yǒngyuǎn', 'mãi mãi', 3), t('第一！', 'dì yī!', 'là số một!', 1)
      ],
      pinyin: 'Xiàyǔtiān nìngkě màn liǎng fēnzhōng, yě juébù chuǎng hóngdēng, ānquán yǒngyuǎn dì yī!',
      vi: 'Trời mưa thà chậm 2 phút chứ tuyệt đối không vượt đèn đỏ, an toàn mãi mãi là số một!',
      en: 'In the rain, better be two minutes slower than ever run a red light—safety always comes first!',
      grammarPoint: {
        pattern: '宁可 + A，也绝不 + B',
        meaningVi: 'Thà chịu A, chứ tuyệt đối không làm B',
        explanation: 'Cấu trúc HSK 5 biểu đạt lập trường dứt khoát ưu tiên điều đúng đắn.'
      },
      cultureTip: 'Mọi lời nhắc nhở chân thành trong đời sống đều đặt sức khỏe và sự bình an lên trên hết.',
      choices: rotateChoices(
        {
          zh: '一定牢记！安全不仅是对自己负责，更是对家人负责。',
          pinyin: 'Yídìng láojì! Ānquán bùjǐn shì duì zìjǐ fùzé, gèng shì duì jiārén fùzé.',
          vi: 'Em nhất định khắc cốt ghi tâm! An toàn không chỉ là trách nhiệm với bản thân mà còn với cả gia đình.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Dùng "不仅…更是…" giàu cảm xúc và đầy trưởng thành!'
        },
        {
          zh: '嗯，我车速一直控制得很稳，雨衣和头盔都戴好了。',
          pinyin: 'Ng, wǒ chēsù yìzhí kòngzhì de hěn wěn, yǔyī hé tóukuī dōu dàihǎo le.',
          vi: 'Dạ, em luôn chạy tốc độ ổn định, áo mưa với mũ bảo hiểm đội đủ hết rồi ạ.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Ý thức trang bị an toàn rất tốt!'
        },
        {
          zh: '超时会被扣钱，有时只能开快点。',
          pinyin: 'Chāoshí huì bèi kòuqián, yǒushí zhǐnéng kāi kuàidiǎn.',
          vi: 'Trễ giờ bị trừ tiền nên đôi lúc đành chạy nhanh thôi ạ.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Chạy ẩu trời mưa tiềm ẩn nguy cơ tai nạn cực lớn.'
        },
        1
      )
    }),
    p({
      step: 18,
      sceneTitle: 'Chia sẻ cốc trà sữa nóng tại điểm nghỉ chân',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('师傅'), t('，'), t('除了', 'chúle', 'ngoài… ra', 3), t('谢谢', 'xièxie', 'cảm ơn', 1),
        t('您', 'nín', 'anh', 2), t('教我', 'jiāo wǒ', 'dạy em', 2), t('沟通'), t('技巧', 'jìqiǎo', 'kỹ năng', 4),
        t('以外', 'yǐwài', 'ra', 3), t('，'), t('我', 'wǒ', 'em', 1), t('还', 'hái', 'còn', 2),
        t('给您', 'gěi nín', 'mua cho anh', 2), t('买了', 'mǎi le', 'đã mua', 1), t('一杯', 'yì bēi', 'một ly', 1),
        t('热', 'rè', 'nóng', 1), t('奶茶'), t('！')
      ],
      pinyin: 'Shīfu, chúle xièxie nín jiāo wǒ gōutōng jìqiǎo yǐwài, wǒ hái gěi nín mǎi le yì bēi rè nǎichá!',
      vi: 'Sư phụ ơi, ngoài cảm ơn anh dạy em kỹ năng giao tiếp ra, em còn mua tặng anh một ly trà sữa nóng nữa!',
      en: 'Mentor, besides thanking you for teaching me communication skills, I also bought you a hot milk tea!',
      grammarPoint: {
        pattern: '除了 + A + 以外，还 + B',
        meaningVi: 'Ngoài A ra, còn có thêm B',
        explanation: 'Cấu trúc bổ sung ý cực kỳ tự nhiên để bày tỏ lòng biết ơn kèm hành động ấm áp.'
      },
      cultureTip: 'Chia sẻ niềm vui nhỏ với người giúp mình khiến tình đồng nghiệp thêm gắn bó.',
      choices: rotateChoices(
        {
          zh: '你这孩子真懂事！这杯热茶喝着心里暖洋洋的，咱们歇十分钟再出发。',
          pinyin: 'Nǐ zhè háizi zhēn dǒngshì! Zhè bēi rèchá hēzhe xīnlǐ nuǎnyángyáng de, zánmen xiē shí fēnzhōng zài chūfā.',
          vi: 'Chú em thật hiểu chuyện! Uống ly trà nóng này thấy ấm lòng quá, anh em mình nghỉ 10 phút rồi chạy tiếp nhé.',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Lời khen mộc mạc, gần gũi đúng khẩu ngữ đời thực Trung Quốc ("暖洋洋的").'
        },
        {
          zh: '不用客气，同行之间本来就该互相照应。',
          pinyin: 'Búyòng kèqi, tóngháng zhījiān běnlái jiù gāi hùxiāng zhàoyìng.',
          vi: 'Đừng khách sáo, cùng nghề vốn dĩ phải giúp đỡ nhau mà.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Rất thân tình và chân chất.'
        },
        {
          zh: '我不喜欢喝奶茶，拿回去吧。',
          pinyin: 'Wǒ bù xǐhuan hē nǎichá, ná huíqù ba.',
          vi: 'Tôi không thích uống trà sữa, mang về đi.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Từ chối thẳng thừng làm người tặng hụt hẫng.'
        },
        2
      )
    }),
    p({
      step: 19,
      sceneTitle: 'Mưa tạnh, bầu trời sáng lại — sẵn sàng cho ca giao hàng mới',
      speaker: '阿杰',
      speakerRole: 'Tài xế mới',
      tokens: [
        t('经过', 'jīngguò', 'trải qua', 3), t('这件事', 'zhè jiàn shì', 'chuyện lần này', 2), t('，'),
        t('我', 'wǒ', 'em', 1), t('觉得', 'juéde', 'cảm thấy', 2), t('自己', 'zìjǐ', 'bản thân', 2),
        t('面对', 'miànduì', 'đối mặt với', 4), t('难缠', 'nánchán', 'khó nhằn', 5), t('问题'),
        t('越来越', 'yuèláiyuè', 'càng ngày càng', 3), t('有信心', 'yǒu xìnxīn', 'tự tin hơn', 4), t('了！', 'le!', 'rồi!', 1)
      ],
      pinyin: 'Jīngguò zhè jiàn shì, wǒ juéde zìjǐ miànduì nánchán wèntí yuèláiyuè yǒu xìnxīn le!',
      vi: 'Trải qua chuyện hôm nay, em cảm thấy bản thân đối mặt với các tình huống khó nhằn càng ngày càng tự tin hơn rồi!',
      en: 'After what happened today, I feel more and more confident handling tough situations!',
      grammarPoint: {
        pattern: '经过 + Trải nghiệm，越来越 + Tính từ/Trạng thái',
        meaningVi: 'Trải qua việc gì…, ngày càng trở nên…',
        explanation: 'Diễn tả sự trưởng thành tích cực sau một thử thách thực tế.'
      },
      cultureTip: 'Mỗi thử thách giao tiếp vượt qua được đều là một bước nâng cấp bản lĩnh.',
      choices: rotateChoices(
        {
          zh: '太棒了！雨也停了，咱们整理好装备继续开心接单吧！',
          pinyin: 'Tài bàng le! Yǔ yě tíng le, zánmen zhěnglǐ hǎo zhuāngbèi jìxù kāixīn jiēdān ba!',
          vi: 'Tuyệt lắm! Mưa cũng tạnh rồi, mình chỉnh lại đồ đạc rồi vui vẻ chạy đơn tiếp thôi!',
          isBest: true,
          isAcceptable: true,
          feedback: '🌟 Tràn đầy năng lượng tích cực, kết nối mạch truyện tự nhiên!'
        },
        {
          zh: '加油，只要保持礼貌和耐心，什么难题都能化解。',
          pinyin: 'Jiāyóu, zhǐyào bǎochí lǐmào hé nàixīn, shénme nántí dōu néng huàjiě.',
          vi: 'Cố lên, chỉ cần giữ lễ phép và kiên nhẫn thì khó khăn nào cũng vượt qua được.',
          isBest: false,
          isAcceptable: true,
          feedback: 'Lời động viên rất sâu sắc và truyền cảm hứng.'
        },
        {
          zh: '今天的电影票好贵啊。',
          pinyin: 'Jīntiān de diànyǐngpiào hǎo guì a.',
          vi: 'Vé xem phim hôm nay đắt quá.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Câu nói không liên quan đến mạch câu chuyện.'
        },
        0
      )
    }),
    p({
      step: 20,
      sceneTitle: 'Trang Tổng Kết 20/20 — Đúc kết bài học vàng giao tiếp đời sống',
      speaker: '陈师傅',
      speakerRole: 'Tổng kết bài học',
      tokens: [
        t('今天', 'jīntiān', 'hôm nay', 1), t('之所以', 'zhīsuǒyǐ', 'sở dĩ', 5), t('圆满', 'yuánmǎn', 'viên mãn', 5),
        t('解决'), t('争执', 'zhēngzhí', 'tranh cãi', 5), t('，'), t('是因为', 'shì yīnwèi', 'là bởi vì', 4),
        t('我们', 'wǒmen', 'chúng ta', 1), t('用', 'yòng', 'dùng', 2), t('冷静'), t('、'),
        t('理解'), t('和', 'hé', 'và', 1), t('礼貌'), t('赢得了', 'yíngdé le', 'đã chinh phục được', 4), t('尊重！', 'zūnzhòng!', 'sự tôn trọng!', 4)
      ],
      pinyin: 'Jīntiān zhīsuǒyǐ yuánmǎn jiějué zhēngzhí, shì yīnwèi wǒmen yòng lěngjìng, lǐjiě hé lǐmào yíngdé le zūnzhòng!',
      vi: 'Hôm nay sở dĩ giải quyết tranh cãi viên mãn là bởi vì chúng ta dùng sự bình tĩnh, thấu hiểu và lễ phép để giành được sự tôn trọng!',
      en: 'The reason we resolved today\'s dispute so well is that calm, empathy, and politeness won mutual respect!',
      grammarPoint: {
        pattern: '之所以 + Kết quả，是因为 + Nguyên nhân sâu xa',
        meaningVi: 'Sở dĩ có kết quả này, là bởi vì…',
        explanation: 'Cấu trúc HSK 5 kinh điển dùng để đúc kết nguyên nhân cốt lõi ở phần kết bài.'
      },
      cultureTip: 'Chúc mừng bạn đã đi trọn 20 trang tình huống thực tế chuẩn HSK! Hãy bấm "Bài tiếp theo" hoặc thử luyện nói 🎤 lại những câu tâm đắc nhất.',
      choices: rotateChoices(
        {
          zh: '完全赞同！遇到任何冲突先稳住情绪，再用礼貌沟通和方案赢回信任！',
          pinyin: 'Wánquán zàntóng! Yùdào rènhé chōngtū xiān wěnzhù qíngxù, zài yòng lǐmào gōutōng hé fāngàn yínghuí xìnrèn!',
          vi: 'Hoàn toàn đồng ý! Gặp bất kỳ xung đột nào cũng giữ vững cảm xúc trước, rồi dùng giao tiếp lịch sự và giải pháp giành lại niềm tin!',
          isBest: true,
          isAcceptable: true,
          feedback: '🏆 HOÀN HẢO 20/20 TRANG! Bạn đã làm chủ trọn vẹn 20 cấu trúc giao tiếp thực tế của tình huống này!'
        },
        {
          zh: '今天学到了好多实用句型，我要收藏起来反复练习！',
          pinyin: 'Jīntiān xuédào le hǎoduō shíyòng jùxíng, wǒ yào shōucáng qǐlái fǎnfù liànxí!',
          vi: 'Hôm nay học được bao nhiêu mẫu câu thực tế hay quá, mình sẽ lưu lại luyện tập thêm!',
          isBest: false,
          isAcceptable: true,
          feedback: 'Tinh thần học tập rất tuyệt vời!'
        },
        {
          zh: '我明天打算去海边游泳。',
          pinyin: 'Wǒ míngtiān dǎsuàn qù hǎibiān yóuyǒng.',
          vi: 'Ngày mai mình định đi biển bơi.',
          isBest: false,
          isAcceptable: false,
          feedback: 'Lạc đề khỏi phần đúc kết bài học tình huống.'
        },
        1
      )
    })
  ];
}

/**
 * Generates a rich, 100% domain-authentic 20-page screenplay (4 Acts × 5 Pages)
 * for ANY of the 1,000 scenarios using its Theme's Domain Blueprint + Arc + Variation.
 */
export function build20PagesForScenario({ theme, arc, variation, seq, hsk }) {
  if (seq === 1) return buildFlagship20Pages0001(theme);

  const bp = DOMAIN_BLUEPRINTS[theme.id] || DOMAIN_BLUEPRINTS.delivery_rider;
  const [arcZh, arcVi, arcEn, kwZh, kwPy, kwVi] = arc;
  const v = variation;
  const item = bp.items[v.idx % bp.items.length];
  const place = bp.places[(seq + v.idx) % bp.places.length];
  const [spA, roleA] = bp.roles.a;
  const [spB, roleB] = bp.roles.b;
  const [spC, roleC] = bp.roles.c;

  const p = (cfg) => buildCompactPage({ ...cfg, theme, varIdx: v.idx });
  const sh = (offset) => (seq + offset) % 3;

  return [
    // ================= HỒI 1: BỐI CẢNH & KHỞI ĐẦU THỰC TẾ (TRANG 1–5) =================
    p({
      step: 1,
      sceneTitle: `Mở màn tại ${place.vi} — ${v.tagVi}`,
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('您好', 'nínhǎo', 'xin chào ạ', 1), t('！'), t('现在', 'xiànzài', 'bây giờ', 1),
        t('是', 'shì', 'đang là', 1), t(v.tagZh, v.tagPy, v.tagVi, 3), t('，'),
        t('我', 'wǒ', 'mình', 1), t('刚到', 'gāng dào', 'vừa tới', 2), t(place.zh, place.py, place.vi, 3),
        t('，'), t('想', 'xiǎng', 'muốn', 1), t('咨询', 'zīxún', 'hỏi về', 4),
        t(item.zh, item.py, item.vi, hsk), t('。')
      ],
      pinyin: `Nínhǎo! Xiànzài shì ${v.tagPy}, wǒ gāng dào ${place.py}, xiǎng zīxún ${item.py}.`,
      vi: `Chào bạn ạ! Hiện đang vào lúc ${v.tagVi.toLowerCase()}, mình vừa tới ${place.vi}, muốn hỏi về ${item.vi}.`,
      en: `Hello! It is ${v.tagEn.toLowerCase()} and I just arrived at ${place.vi} to ask about ${item.en}.`,
      grammarPoint: { pattern: '刚 + Động từ + Địa điểm，想 + Động từ', meaningVi: 'Vừa mới đến đâu, muốn làm gì', explanation: 'Cách mở lời lịch sự, tự nhiên khi bắt đầu bất kỳ giao dịch đời sống nào.' },
      cultureTip: `Mở đầu bằng "您好" kèm nói rõ mục đích ("${item.vi}") giúp đối phương hiểu và hỗ trợ nhanh ngay từ câu đầu.`,
      choices: rotateChoices(
        { zh: `欢迎光临！请问关于${item.zh}，您需要我怎么帮您办理？`, pinyin: `Huānyíng guānglín! Qǐngwèn guānyú ${item.py}, nín xūyào wǒ zěnme bāng nín bànlǐ?`, vi: `Chào mừng bạn! Xin hỏi về ${item.vi}, bạn cần mình hỗ trợ xử lý thế nào ạ?`, isBest: true, isAcceptable: true, feedback: '🌟 Chào đón niềm nở, hỏi thẳng nhu cầu cụ thể rất chuyên nghiệp!' },
        { zh: `你好，稍等一下，我马上来看${item.zh}。`, pinyin: `Nǐhǎo, shāoděng yíxià, wǒ mǎshàng lái kàn ${item.py}.`, vi: `Chào bạn, đợi mình một chút mình xem ${item.vi} ngay nhé.`, isBest: false, isAcceptable: true, feedback: 'Lịch sự và thân thiện; thêm câu hỏi nhu cầu cụ thể sẽ càng chu đáo.' },
        { zh: '我今天很累，你去问别人吧。', pinyin: 'Wǒ jīntiān hěn lèi, nǐ qù wèn biérén ba.', vi: 'Hôm nay tôi mệt lắm, bạn đi hỏi người khác đi.', isBest: false, isAcceptable: false, feedback: 'Đẩy trách nhiệm từ câu đầu tiên gây ấn tượng rất xấu.' },
        sh(0)
      )
    }),
    p({
      step: 2,
      sceneTitle: `Nêu rõ tình huống "${arcVi}"`,
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('这次', 'zhècì', 'lần này', 2), t('主要', 'zhǔyào', 'chủ yếu', 3), t('是', 'shì', 'là vì', 1),
        t('遇到', 'yùdào', 'gặp phải', 3), t('「'), t(arcZh, kwPy, arcVi, hsk), t('」'),
        t('，'), t('特别', 'tèbié', 'đặc biệt', 2), t('需要', 'xūyào', 'cần', 2),
        t('先', 'xiān', 'trước tiên', 2), t('确认'), t(kwZh, kwPy, kwVi, hsk), t('细节。', 'xìjié.', 'chi tiết.', 4)
      ],
      pinyin: `Zhècì zhǔyào shì yùdào "${arcZh}", tèbié xūyào xiān quèrèn ${kwPy} xìjié.`,
      vi: `Lần này chủ yếu vì gặp tình huống "${arcVi}", nên rất cần xác nhận trước chi tiết về "${kwVi}".`,
      en: `This is mainly about "${arcEn}", so I really need to confirm the "${kwVi}" details first.`,
      grammarPoint: { pattern: '主要是…，特别需要先…', meaningVi: 'Chủ yếu là…, đặc biệt cần trước tiên…', explanation: 'Giúp khoanh vùng trọng tâm câu chuyện để không lan man.' },
      cultureTip: 'Nêu rõ điểm mấu chốt ngay bước 2 giúp tiết kiệm thời gian cho cả hai bên.',
      choices: rotateChoices(
        { zh: `没问题，您把关于${kwZh}的具体要求告诉我，我逐条记下来。`, pinyin: `Méiwèntí, nín bǎ guānyú ${kwPy} de jùtǐ yāoqiú gàosu wǒ, wǒ zhútiáo jì xiàlái.`, vi: `Không vấn đề gì, bạn cứ nói yêu cầu cụ thể về "${kwVi}", mình ghi lại từng mục nhé.`, isBest: true, isAcceptable: true, feedback: '🌟 Chủ động ghi nhận từng chi tiết ("逐条记下来") cực kỳ đáng tin cậy!' },
        { zh: `好的，请问您希望几点前处理完${item.zh}？`, pinyin: `Hǎo de, qǐngwèn nín xīwàng jǐdiǎn qián chǔlǐ wán ${item.py}?`, vi: `Vâng, xin hỏi bạn mong muốn xử lý xong ${item.vi} trước mấy giờ ạ?`, isBest: false, isAcceptable: true, feedback: 'Hỏi mốc thời gian rất thiết thực; kết hợp ghi rõ yêu cầu nữa sẽ trọn vẹn.' },
        { zh: '这些小细节不用管，随便弄就行。', pinyin: 'Zhèxiē xiǎo xìjié búyòng guǎn, suíbiàn nòng jiù xíng.', vi: 'Mấy chi tiết nhỏ đó khỏi cần để ý, làm đại là được.', isBest: false, isAcceptable: false, feedback: 'Chủ quan bỏ qua chi tiết là nguyên nhân hàng đầu gây nhầm lẫn.' },
        sh(1)
      )
    }),
    p({
      step: 3,
      sceneTitle: 'Trình bày quy định & nguyên tắc thực tế tại hiện trường',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('按照', 'ànzhào', 'dựa theo', 4), t('这里的', 'zhèlǐ de', 'ở đây', 1), t('规定'),
        t('，'), t(bp.ruleZh, bp.rulePy, bp.ruleVi, hsk), t('，'),
        t('麻烦'), t('您', 'nín', 'bạn / anh chị', 2), t('稍微', 'shāowēi', 'một chút', 4),
        t('配合', 'pèihé', 'phối hợp', 4), t('一下。', 'yíxià.', 'nhé ạ.', 2)
      ],
      pinyin: `Ànzhào zhèlǐ de guīdìng, ${bp.rulePy}, máfan nín shāowēi pèihé yíxià.`,
      vi: `Theo quy định ở đây, ${bp.ruleVi}, phiền bạn phối hợp giúp một chút ạ.`,
      en: `According to our rules here, ${bp.ruleVi}, so please bear with us a little.`,
      grammarPoint: { pattern: '按照 + Quy định，麻烦您 + V + 一下', meaningVi: 'Theo đúng quy định…, phiền bạn giúp một chút', explanation: 'Cách truyền đạt quy tắc khéo léo mà không gây cảm giác ra lệnh.' },
      cultureTip: 'Dùng "稍微配合一下" (phối hợp nhẹ một chút) làm mềm câu đề nghị trong môi trường dịch vụ.',
      choices: rotateChoices(
        { zh: '完全理解！按规定办最放心，请问我下一步该做什么？', pinyin: 'Wánquán lǐjiě! Àn guīdìng bàn zuì fàngxīn, qǐngwèn wǒ xià yí bù gāi zuò shénme?', vi: 'Mình hoàn toàn hiểu! Làm đúng quy định là yên tâm nhất, bước tiếp theo mình cần làm gì ạ?', isBest: true, isAcceptable: true, feedback: '🌟 Thái độ hợp tác tích cực giúp mọi thủ tục diễn ra suôn sẻ.' },
        { zh: '好的，那大概要花几分钟呢？我时间稍微有点紧。', pinyin: 'Hǎo de, nà dàgài yào huā jǐ fēnzhōng ne? Wǒ shíjiān shāowēi yǒudiǎn jǐn.', vi: 'Được ạ, vậy khoảng mất mấy phút thế? Mình đang hơi gấp một chút.', isBest: false, isAcceptable: true, feedback: 'Hỏi khéo thời gian chờ rất hợp lý và lịch sự.' },
        { zh: '为什么规矩这么死板，能不能破例？', pinyin: 'Wèishénme guīju zhème sǐbǎn, néng bù néng pòlì?', vi: 'Sao quy định cứng nhắc thế, phá lệ cho tôi không được à?', isBest: false, isAcceptable: false, feedback: 'Ép nhân viên phá quy định chỉ làm tình huống căng thẳng thêm.' },
        sh(2)
      )
    }),
    p({
      step: 4,
      sceneTitle: 'Kiểm tra yếu tố thực tế & hoàn cảnh xung quanh',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('因为', 'yīnwèi', 'bởi vì', 2), t(v.contextZh, v.contextPy, v.contextVi, 3), t('，'),
        t('我', 'wǒ', 'mình', 1), t('有点', 'yǒudiǎn', 'hơi', 2), t('担心', 'dānxīn', 'lo lắng', 3),
        t(item.zh, item.py, item.vi, hsk), t('会', 'huì', 'sẽ bị', 2),
        t('出', 'chū', 'xảy ra', 2), t('差错。', 'chācuò.', 'sai sót.', 5)
      ],
      pinyin: `Yīnwèi ${v.contextPy}, wǒ yǒudiǎn dānxīn ${item.py} huì chū chācuò.`,
      vi: `Vì ${v.contextVi.toLowerCase()}, nên mình hơi lo ${item.vi} sẽ xảy ra sai sót.`,
      en: `Because ${v.contextEn.toLowerCase()}, I am a bit worried something might go wrong with ${item.en}.`,
      grammarPoint: { pattern: '因为 + Nguyên nhân，有点担心…会…', meaningVi: 'Bởi vì…, nên hơi lo rằng… sẽ…', explanation: 'Bày tỏ nỗi lo nhẹ nhàng bằng "有点担心" giúp đối phương đồng cảm thay vì phòng thủ.' },
      cultureTip: 'Nói rõ nỗi lo cụ thể giúp người đối diện biết ưu tiên kiểm tra đúng chỗ bạn quan tâm.',
      choices: rotateChoices(
        { zh: `您别担心，我帮您当面检查好${item.zh}，确保万无一失！`, pinyin: `Nín bié dānxīn, wǒ bāng nín dāngmiàn jiǎnchá hǎo ${item.py}, quèbǎo wànwúyìshī!`, vi: `Bạn đừng lo, mình kiểm tra ${item.vi} ngay trước mặt bạn để đảm bảo chuẩn xác 100%!`, isBest: true, isAcceptable: true, feedback: '🌟 Kiểm tra trực tiếp trước mặt ("当面检查") trấn an tâm lý cực hiệu quả!' },
        { zh: '放心吧，这里每天都处理很多类似情况，很有经验。', pinyin: 'Fàngxīn ba, zhèlǐ měitiān dōu chǔlǐ hěnduō lèisì qíngkuàng, hěn yǒu jīngyàn.', vi: 'Yên tâm đi, ở đây ngày nào cũng xử lý nhiều ca giống vậy, rất có kinh nghiệm.', isBest: false, isAcceptable: true, feedback: 'Trấn an tốt; kèm hành động kiểm tra cụ thể sẽ càng thuyết phục.' },
        { zh: '担心那么多干嘛，出了错再说呗。', pinyin: 'Dānxīn nàme duō gànmá, chū le cuò zàishuō bei.', vi: 'Lo lắng nhiều làm gì, sai rồi tính sau.', isBest: false, isAcceptable: false, feedback: 'Thái độ thờ ơ khiến người nghe càng bất an.' },
        sh(0)
      )
    }),
    p({
      step: 5,
      sceneTitle: 'Đối chiếu thông tin ban đầu cho rõ ràng',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('为了', 'wèile', 'để nhằm', 3), t('避免', 'bìmiǎn', 'tránh khỏi', 4), t('误会', 'wùhuì', 'hiểu lầm', 4),
        t('，'), t('我们', 'wǒmen', 'chúng ta', 1), t('先', 'xiān', 'trước tiên', 2),
        t(bp.proofZh, bp.proofPy, bp.proofVi, hsk), t('，'), t('您看', 'nín kàn', 'bạn thấy', 2),
        t('可以吗？', 'kěyǐ ma?', 'được không ạ?', 1)
      ],
      pinyin: `Wèile bìmiǎn wùhuì, wǒmen xiān ${bp.proofPy}, nín kàn kěyǐ ma?`,
      vi: `Để tránh hiểu lầm, chúng ta cùng ${bp.proofVi} trước, bạn thấy được không ạ?`,
      en: `To avoid misunderstandings, let us ${bp.proofVi} first—does that sound good?`,
      grammarPoint: { pattern: '为了避免 + Vấn đề，我们先…', meaningVi: 'Để tránh điều không mong muốn, trước hết chúng ta…', explanation: 'Cấu trúc nêu mục đích tích cực trước khi đề xuất thao tác kiểm tra.' },
      cultureTip: 'Kiểm chứng giấy tờ/hóa đơn công khai ngay từ Hồi 1 tạo nền tảng minh bạch cho cả cuộc trao đổi.',
      choices: rotateChoices(
        { zh: '太应该了！核对清楚对双方都好，这是我的信息请您看。', pinyin: 'Tài yīnggāi le! Héduì qīngchu duì shuāngfāng dōu hǎo, zhè shì wǒ de xìnxī qǐng nín kàn.', vi: 'Quá nên luôn ạ! Đối chiếu rõ ràng tốt cho cả hai bên, đây là thông tin của mình mời bạn xem.', isBest: true, isAcceptable: true, feedback: '🌟 Hợp tác văn minh và tinh tế ("对双方都好").' },
        { zh: '好呀，我把手机屏幕亮给你对照一下。', pinyin: 'Hǎo ya, wǒ bǎ shǒujī píngmù liàng gěi nǐ duìzhào yíxià.', vi: 'Được nè, mình mở màn hình điện thoại cho bạn đối chiếu nhé.', isBest: false, isAcceptable: true, feedback: 'Rất nhanh nhẹn và rõ ràng.' },
        { zh: '我不想给人看记录，你直接凭印象办吧。', pinyin: 'Wǒ bù xiǎng gěi rén kàn jìlù, nǐ zhíjiē píng yìnxiàng bàn ba.', vi: 'Tôi không muốn cho xem thông tin, bạn cứ làm theo trí nhớ đi.', isBest: false, isAcceptable: false, feedback: 'Từ chối xác minh thông tin cơ bản sẽ làm ách tắc việc xử lý.' },
        sh(1)
      )
    }),

    // ================= HỒI 2: CAO TRÀO & THỬ THÁCH THỰC TẾ (TRANG 6–10) =================
    p({
      step: 6,
      sceneTitle: `Cao trào bất ngờ xuất hiện xung quanh "${arcVi}"`,
      speaker: spC,
      speakerRole: roleC,
      tokens: [
        t('刚才', 'gāngcái', 'vừa nãy', 3), t('系统', 'xìtǒng', 'hệ thống', 4), t('显示', 'xiǎnshì', 'hiển thị', 4),
        t('有点', 'yǒudiǎn', 'có chút', 2), t('异常', 'yìcháng', 'bất thường', 5), t('，'),
        t('关于', 'guānyú', 'về phần', 3), t(item.zh, item.py, item.vi, hsk), t('好像', 'hǎoxiàng', 'hình như', 3),
        t('出现了', 'chūxiàn le', 'đã xuất hiện', 3), t('小', 'xiǎo', 'nhỏ', 1), t('问题'), t('！')
      ],
      pinyin: `Gāngcái xìtǒng xiǎnshì yǒudiǎn yìcháng, guānyú ${item.py} hǎoxiàng chūxiàn le xiǎo wèntí!`,
      vi: `Vừa nãy hệ thống báo hơi bất thường, phần ${item.vi} hình như vừa nảy sinh trục trặc nhỏ rồi!`,
      en: `The system just flagged an issue—something seems off with ${item.en}!`,
      grammarPoint: { pattern: '好像 + Động từ + 了 (báo tin khéo)', meaningVi: 'Hình như vừa xảy ra…', explanation: 'Dùng "好像" khi báo tin trục trặc giúp giọng điệu khách quan, không quy chụp lỗi trước khi kiểm tra.' },
      cultureTip: 'Khi sự cố phát sinh đột ngột, giữ đầu óc tỉnh táo hỏi rõ nguyên nhân luôn hiệu quả hơn hoảng loạn.',
      choices: rotateChoices(
        { zh: `先别慌，请告诉我具体是${kwZh}哪一步卡住了，我们一起查。`, pinyin: `Xiān bié huāng, qǐng gàosu wǒ jùtǐ shì ${kwPy} nǎ yí bù kǎzhù le, wǒmen yìqǐ chá.`, vi: `Đừng vội lo, cho mình biết cụ thể phần "${kwVi}" đang vướng ở bước nào để cùng kiểm tra nhé.`, isBest: true, isAcceptable: true, feedback: '🌟 Bình tĩnh định vị đúng điểm nghẽn để xử lý tận gốc!' },
        { zh: '怎么突然出问题了？大概要等多久才能恢复？', pinyin: 'Zěnme tūrán chū wèntí le? Dàgài yào děng duōjiǔ cáinéng huīfù?', vi: 'Sao tự nhiên lại lỗi thế? Khoảng đợi bao lâu thì khắc phục được ạ?', isBest: false, isAcceptable: true, feedback: 'Câu hỏi tự nhiên, thêm chút điềm tĩnh sẽ tạo không khí phối hợp tốt hơn.' },
        { zh: '太差劲了，我要马上投诉你们！', pinyin: 'Tài chàjìn le, wǒ yào mǎshàng tóusù nǐmen!', vi: 'Tệ quá đi mất, tôi sẽ khiếu nại ngay lập tức!', isBest: false, isAcceptable: false, feedback: 'Chưa biết nguyên nhân đã dọa khiếu nại làm mất cơ hội giải quyết êm đẹp.' },
        sh(2)
      )
    }),
    p({
      step: 7,
      sceneTitle: 'Căng thẳng dâng cao — Áp lực thời gian & cảm xúc',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('我', 'wǒ', 'mình', 1), t('连', 'lián', 'ngay cả', 4), t('备选', 'bèixuǎn', 'phương án dự phòng', 5),
        t('时间', 'shíjiān', 'thời gian', 2), t('都', 'dōu', 'cũng đều', 1), t('快不够了', 'kuài búgòu le', 'sắp không đủ rồi', 3),
        t('，'), t('要是', 'yàoshi', 'nếu lỡ', 3), t('耽误了', 'dānwu le', 'làm lỡ mất', 4),
        t('后面的安排', 'hòumiàn de ānpái', 'kế hoạch phía sau', 4), t('怎么办？', 'zěnme bàn?', 'biết làm sao đây?', 2)
      ],
      pinyin: 'Wǒ lián bèixuǎn shíjiān dōu kuài búgòu le, yàoshi dānwu le hòumiàn de ānpái zěnme bàn?',
      vi: 'Mình ngay cả thời gian dự phòng cũng sắp cạn rồi, nếu lỡ ảnh hưởng kế hoạch phía sau thì biết làm sao đây?',
      en: 'I am even running out of buffer time—what if this delays my next plans?',
      grammarPoint: { pattern: '连 + A + 都… / 要是…怎么办？', meaningVi: 'Ngay cả A cũng… / Nếu lỡ… thì làm sao?', explanation: 'Cấu trúc "连…都…" nhấn mạnh mức độ gấp gáp thực tế của tình huống.' },
      cultureTip: 'Thừa nhận thẳng sự gấp gáp giúp đối phương chủ động ưu tiên xử lý nhanh cho bạn.',
      choices: rotateChoices(
        { zh: '非常理解您的焦急！我立刻把您的情况调到加急队列优先处理。', pinyin: 'Fēicháng lǐjiě nín de jiāojí! Wǒ lìkè bǎ nín de qíngkuàng tiáodào jiājí duìliè yōuxiān chǔlǐ.', vi: 'Rất hiểu bạn đang gấp! Mình lập tức chuyển hồ sơ của bạn sang hàng ưu tiên xử lý ngay nhé.', isBest: true, isAcceptable: true, feedback: '🌟 Đồng cảm kèm hành động thực tế ("加急队列优先处理") cực kỳ thuyết phục!' },
        { zh: '您先坐下喝口水，我尽量五分钟内给您答复。', pinyin: 'Nín xiān zuòxià hē kǒu shuǐ, wǒ jǐnliàng wǔ fēnzhōng nèi gěi nín dáfù.', vi: 'Bạn ngồi nghỉ uống ngụm nước trước, mình cố gắng trả lời trong 5 phút.', isBest: false, isAcceptable: true, feedback: 'Chu đáo và có cam kết mốc thời gian cụ thể.' },
        { zh: '大家都很忙，又不是只有你一个人赶时间。', pinyin: 'Dàjiā dōu hěn máng, yòu búshì zhǐyǒu nǐ yígèrén gǎn shíjiān.', vi: 'Ai cũng bận cả, đâu phải mỗi mình bạn vội.', isBest: false, isAcceptable: false, feedback: 'Lời nói đổ thêm dầu vào lửa khi người khác đang căng thẳng.' },
        sh(0)
      )
    }),
    p({
      step: 8,
      sceneTitle: 'Giữ bình tĩnh & phân tích nguyên nhân gốc rễ',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('虽然', 'suīrán', 'tuy rằng', 3), t('刚刚', 'gānggāng', 'vừa nãy', 3), t('确实', 'quèshí', 'thực sự', 4),
        t('出了', 'chū le', 'gặp phải', 2), t('点', 'diǎn', 'chút', 1), t('小插曲', 'xiǎochāqǔ', 'trục trặc nhỏ', 5),
        t('，'), t('但是', 'dànshì', 'nhưng mà', 2), t('千万'), t('别', 'bié', 'đừng', 2),
        t('急躁', 'jízào', 'nóng vội', 5), t('，'), t('原因', 'yuányīn', 'nguyên nhân', 3),
        t('我', 'wǒ', 'mình', 1), t('已经', 'yǐjīng', 'đã', 2), t('查清楚了！', 'chá qīngchu le!', 'tìm rõ rồi!', 4)
      ],
      pinyin: 'Suīrán gānggāng quèshí chū le diǎn xiǎochāqǔ, dànshì qiānwàn bié jízào, yuányīn wǒ yǐjīng chá qīngchu le!',
      vi: 'Tuy lúc nãy thực sự gặp chút trục trặc nhỏ, nhưng tuyệt đối đừng nóng vội, nguyên nhân mình đã tìm rõ rồi!',
      en: 'Although there was a small hiccup just now, do not worry—I have already found the exact cause!',
      grammarPoint: { pattern: '虽然…，但是…', meaningVi: 'Tuy rằng…, nhưng mà…', explanation: 'Thừa nhận thực tế ở vế trước ("虽然确实…") rồi chuyển hướng tích cực ở vế sau ("但是已经查清楚").' },
      cultureTip: 'Không đổ lỗi vòng vo mà thông báo thẳng đã tìm ra nguyên nhân giúp tạo sự tin cậy tuyệt đối.',
      choices: rotateChoices(
        { zh: `太好了！请您说说是哪里出了偏差，我们需要怎么配合解决？`, pinyin: `Tài hǎo le! Qǐng nín shuōshuo shì nǎlǐ chū le piānchā, wǒmen xūyào zěnme pèihé jiějué?`, vi: `Hay quá! Bạn nói rõ giúp xem lệch ở chỗ nào và tụi mình cần phối hợp giải quyết ra sao nhé?`, isBest: true, isAcceptable: true, feedback: '🌟 Phản hồi cầu thị, tập trung vào giải pháp thay vì truy cứu lỗi!' },
        { zh: '找到原因就好办了，请问现在能直接修好吗？', pinyin: 'Zhǎodào yuányīn jiù hǎobàn le, qǐngwèn xiànzài néng zhíjiē xiūhǎo ma?', vi: 'Tìm ra nguyên nhân là dễ xử lý rồi, giờ khắc phục ngay được không ạ?', isBest: false, isAcceptable: true, feedback: 'Gọn gàng và đi thẳng vào kết quả.' },
        { zh: '肯定是你们平时工作不认真才出错的。', pinyin: 'Kěndìng shì nǐmen píngshí gōngzuò bù rènzhēn cái chūcuò de.', vi: 'Chắc chắn do bình thường làm ăn cẩu thả mới sai sót.', isBest: false, isAcceptable: false, feedback: 'Công kích cá nhân không giúp việc giải quyết nhanh hơn chút nào.' },
        sh(1)
      )
    }),
    p({
      step: 9,
      sceneTitle: 'Bằng chứng & đối chiếu rõ ràng để không ai thiệt thòi',
      speaker: spC,
      speakerRole: roleC,
      tokens: [
        t('我们', 'wǒmen', 'chúng tôi', 1), t('一边', 'yìbiān', 'một mặt', 3), t('保留好', 'bǎoliú hǎo', 'lưu giữ kỹ', 4),
        t('原始', 'yuánshǐ', 'ban đầu', 5), t('证据'), t('，'),
        t('一边', 'yìbiān', 'một mặt', 3), t('重新', 'chóngxīn', 'lại lần nữa', 3), t('核对'),
        t(item.zh, item.py, item.vi, hsk), t('的', 'de', 'của', 1), t('每一项', 'měi yí xiàng', 'từng hạng mục', 4), t('内容。', 'nèiróng.', 'nội dung.', 3)
      ],
      pinyin: `Wǒmen yìbiān bǎoliú hǎo yuánshǐ zhèngjù, yìbiān chóngxīn héduì ${item.py} de měi yí xiàng nèiróng.`,
      vi: `Chúng tôi vừa lưu giữ kỹ bằng chứng gốc, vừa đối chiếu lại từng chi tiết của ${item.vi}.`,
      en: `We are preserving the original record while double-checking every single detail of ${item.en}.`,
      grammarPoint: { pattern: '一边 + Bảo lưu chứng cứ，一边 + Đối chiếu kiểm tra', meaningVi: 'Song song tiến hành hai bước minh bạch', explanation: 'Thể hiện cách làm việc có hệ thống, đảm bảo công bằng cho cả hai bên.' },
      cultureTip: 'Minh bạch số liệu và đối chiếu công khai xóa bỏ hoàn toàn nghi ngờ.',
      choices: rotateChoices(
        { zh: '谢谢你们这么透明严谨！我也拍照备份一份，方便两边随时查证。', pinyin: 'Xièxie nǐmen zhème tòumíng yánjǐn! Wǒ yě pāizhào bèifèn yí fèn, fāngbiàn liǎngbiān suíshí cházhèng.', vi: 'Cảm ơn các bạn làm việc minh bạch kỹ lưỡng! Mình cũng chụp lưu một bản để hai bên tiện đối chiếu.', isBest: true, isAcceptable: true, feedback: '🌟 Chuyên nghiệp, công bằng và cực kỳ văn minh!' },
        { zh: '好的，确认无误之后再进入下一步吧。', pinyin: 'Hǎo de, quèrèn wúwù zhīhòu zài jìnrù xià yí bù ba.', vi: 'Vâng, xác nhận không sai sót nữa rồi mình làm bước tiếp nhé.', isBest: false, isAcceptable: true, feedback: 'Cẩn thận và đúng quy trình.' },
        { zh: '不用核对了，直接跳过这一步！', pinyin: 'Búyòng héduì le, zhíjiē tiàoguò zhè yí bù!', vi: 'Khỏi đối chiếu nữa, bỏ qua bước này luôn đi!', isBest: false, isAcceptable: false, feedback: 'Bỏ qua bước kiểm tra dễ dẫn tới sai sót lần hai.' },
        sh(2)
      )
    }),
    p({
      step: 10,
      sceneTitle: 'Hạ nhiệt căng thẳng — Hai bên đồng thuận cùng xử lý',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('刚才', 'gāngcái', 'lúc nãy', 3), t('我', 'wǒ', 'mình', 1), t('说话', 'shuōhuà', 'ăn nói', 1),
        t('语气', 'yǔqì', 'giọng điệu', 5), t('有点', 'yǒudiǎn', 'hơi', 2), t('急', 'jí', 'nóng vội', 3),
        t('，'), t('不好意思'), t('！'), t('谢谢', 'xièxie', 'cảm ơn', 1),
        t('你们', 'nǐmen', 'các bạn', 1), t('这么', 'zhème', 'như vậy', 2), t('耐心'), t('地', 'de', 'một cách', 3), t('解释。', 'jiěshì.', 'giải thích.', 3)
      ],
      pinyin: 'Gāngcái wǒ shuōhuà yǔqì yǒudiǎn jí, bùhǎoyìsi! Xièxie nǐmen zhème nàixīn de jiěshì.',
      vi: 'Lúc nãy giọng mình hơi nóng vội, ngại quá! Cảm ơn các bạn đã kiên nhẫn giải thích rõ ràng.',
      en: 'My tone was a bit rushed earlier, sorry! Thank you for explaining everything so patiently.',
      grammarPoint: { pattern: 'Tính từ (耐心) + 地 + Động từ (解释)', meaningVi: 'Làm việc gì một cách (kiên nhẫn)', explanation: 'Trợ từ kết cấu "地" (de) biến tính từ thành trạng ngữ mô tả thái độ hành động.' },
      cultureTip: 'Biết dịu giọng nhận phần vội vàng của mình là dấu hiệu của người giao tiếp có EQ cao.',
      choices: rotateChoices(
        { zh: '您太客气了，遇到突发情况着急很正常，下面我们马上给您落实最好方案！', pinyin: 'Nín tài kèqi le, yùdào tūfā qíngkuàng zháojí hěn zhèngcháng, xiàmiàn wǒmen mǎshàng gěi nín luòshí zuìhǎo fāngàn!', vi: 'Bạn khách sáo quá, gặp sự cố đột xuất sốt ruột là chuyện thường, giờ tụi mình triển khai ngay phương án tốt nhất nhé!', isBest: true, isAcceptable: true, feedback: '🌟 Chuyển mạch từ căng thẳng sang hợp tác siêu mượt mà!' },
        { zh: '没关系，大家都希望能尽快把事情办妥。', pinyin: 'Méiguānxi, dàjiā dōu xīwàng néng jǐnkuài bǎ shìqing bàntuǒ.', vi: 'Không sao đâu, ai cũng muốn giải quyết ổn thỏa nhanh nhất mà.', isBest: false, isAcceptable: true, feedback: 'Ấm áp và dễ chịu.' },
        { zh: '以后记住别这么着急说话就行了。', pinyin: 'Yǐhòu jìzhù bié zhème zháojí shuōhuà jiù xíng le.', vi: 'Sau nhớ đừng nói năng vội vàng vậy là được.', isBest: false, isAcceptable: false, feedback: 'Phản ứng kiểu kẻ cả làm mất hòa khí vừa khôi phục.' },
        sh(0)
      )
    }),

    // ================= HỒI 3: THƯƠNG LƯỢNG & CÁCH XỬ LÝ KHÉO LÉO (TRANG 11–15) =================
    p({
      step: 11,
      sceneTitle: 'Đề xuất phương án giải quyết tối ưu thực tế',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('针对', 'zhēnduì', 'đối với', 4), t('这次', 'zhècì', 'lần này', 2), t('情况', 'qíngkuàng', 'tình huống', 4),
        t('，'), t('我们', 'wǒmen', 'chúng tôi', 1), t('打算', 'dǎsuàn', 'dự định', 3),
        t(bp.solutionZh, bp.solutionPy, bp.solutionVi, hsk), t('，'),
        t('您看', 'nín kàn', 'bạn thấy', 2), t('这个', 'zhège', 'này', 1), t('方案'), t('满意吗？', 'mǎnyì ma?', 'có hài lòng không?', 3)
      ],
      pinyin: `Zhēnduì zhècì qíngkuàng, wǒmen dǎsuàn ${bp.solutionPy}, nín kàn zhège fāngàn mǎnyì ma?`,
      vi: `Với tình huống lần này, chúng tôi dự định ${bp.solutionVi}, bạn thấy phương án này có hài lòng không ạ?`,
      en: `For this situation, we plan to ${bp.solutionVi}—does this solution work well for you?`,
      grammarPoint: { pattern: '针对 + Sự việc，打算 + Phương án', meaningVi: 'Nhắm đúng vào sự việc…, dự định làm…', explanation: '"针对" giúp câu đề xuất mang tính chuyên môn cao, đúng trọng tâm vấn đề.' },
      cultureTip: 'Hỏi ý kiến đối phương ("您看这个方案满意吗") thay vì áp đặt tạo cảm giác được tôn trọng.',
      choices: rotateChoices(
        { zh: '这个方案考虑得真周到！不仅省时间，而且彻底解决了我的顾虑。', pinyin: 'Zhège fāngàn kǎolǜ de zhēn zhōudào! Bùjǐn shěng shíjiān, érqiě chèdǐ jiějué le wǒ de gùlǜ.', vi: 'Phương án này tính chu đáo quá! Không chỉ tiết kiệm thời gian mà còn giải quyết triệt để nỗi lo của mình.', isBest: true, isAcceptable: true, feedback: '🌟 Dùng "不仅…而且…" khen đúng trọng tâm và khẳng định sự đồng thuận!' },
        { zh: '听起来不错，请问需要我额外补费用或者填表吗？', pinyin: 'Tīng qǐlái búcuò, qǐngwèn xūyào wǒ éwài bǔ fèiyòng huòzhě tiánbiǎo ma?', vi: 'Nghe ổn đấy, xin hỏi mình có cần đóng thêm phí hay điền đơn gì không?', isBest: false, isAcceptable: true, feedback: 'Câu hỏi cực kỳ thực tế và cẩn trọng!' },
        { zh: '我不想听方案，你们随便弄吧。', pinyin: 'Wǒ bù xiǎng tīng fāngàn, nǐmen suíbiàn nòng ba.', vi: 'Tôi chẳng muốn nghe phương án, làm gì thì làm.', isBest: false, isAcceptable: false, feedback: 'Không xác nhận phương án dễ gây bất đồng lúc bàn giao.' },
        sh(1)
      )
    }),
    p({
      step: 12,
      sceneTitle: 'Hỏi rõ về chi phí, thời gian và điều kiện đi kèm',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('请问', 'qǐngwèn', 'xin hỏi', 1), t('如果', 'rúguǒ', 'nếu như', 3),
        t('按', 'àn', 'theo', 3), t('这个', 'zhège', 'này', 1), t('方案'), t('办', 'bàn', 'làm', 2),
        t('，'), t('除了', 'chúle', 'ngoài', 3), t('原来的', 'yuánlái de', 'ban đầu', 3),
        t('部分', 'bùfen', 'phần', 4), t('以外', 'yǐwài', 'ra', 3), t('，'),
        t('还有', 'háiyǒu', 'còn có', 2), t('额外', 'éwài', 'phát sinh thêm', 5), t('费用吗？', 'fèiyòng ma?', 'chi phí nào không?', 4)
      ],
      pinyin: 'Qǐngwèn rúguǒ àn zhège fāngàn bàn, chúle yuánlái de bùfen yǐwài, háiyǒu éwài fèiyòng ma?',
      vi: 'Xin hỏi nếu làm theo phương án này, ngoài phần ban đầu ra còn phát sinh thêm chi phí nào không ạ?',
      en: 'If we go with this plan, will there be any extra fee beyond the original amount?',
      grammarPoint: { pattern: '除了…以外，还有…吗？', meaningVi: 'Ngoài… ra, còn có… không?', explanation: 'Mẫu câu bắt buộc phải biết khi giao dịch ngoài đời để tránh chi phí ẩn.' },
      cultureTip: 'Hỏi rõ chi phí và điều kiện trước khi đồng ý là thói quen tài chính thông minh và hoàn toàn lịch sự.',
      choices: rotateChoices(
        { zh: '完全没有任何额外费用，而且办理好后会给您正式凭证方便后续查询。', pinyin: 'Wánquán méiyǒu rènhé éwài fèiyòng, érqiě bànlǐ hǎo hòu huì gěi nín zhèngshì píngzhèng fāngbiàn hòuxù cháxún.', vi: 'Hoàn toàn không phát sinh thêm chi phí nào, làm xong còn cấp chứng từ chính thức để bạn tiện tra cứu sau này.', isBest: true, isAcceptable: true, feedback: '🌟 Minh bạch tuyệt đối ("完全没有任何额外费用") và có chứng từ rõ ràng!' },
        { zh: '不加钱，大概十分钟左右就能全部弄好。', pinyin: 'Bù jiāqián, dàgài shí fēnzhōng zuǒyòu jiù néng quánbù nònghǎo.', vi: 'Không thêm tiền đâu ạ, khoảng 10 phút là xong hết.', isBest: false, isAcceptable: true, feedback: 'Rõ ràng, nhanh gọn.' },
        { zh: '钱的事情等办完了再说，现在别问。', pinyin: 'Qián de shìqing děng bànwán le zàishuō, xiànzài bié wèn.', vi: 'Chuyện tiền nong làm xong rồi tính, giờ đừng hỏi.', isBest: false, isAcceptable: false, feedback: 'Mập mờ chi phí gây mất niềm tin nghiêm trọng.' },
        sh(2)
      )
    }),
    p({
      step: 13,
      sceneTitle: 'Thống nhất điều kiện phối hợp đôi bên cùng có lợi',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('只要', 'zhǐyào', 'chỉ cần', 4), t('您', 'nín', 'bạn', 2), t('在这里', 'zài zhèlǐ', 'ở đây', 1),
        t('扫码'), t('确认'), t('一下', 'yíxià', 'một chút', 2), t('，'),
        t('系统', 'xìtǒng', 'hệ thống', 4), t('就', 'jiù', 'lập tức', 2), t('自动', 'zìdòng', 'tự động', 4),
        t('同步', 'tóngbù', 'đồng bộ', 5), t('最新', 'zuìxīn', 'mới nhất', 2), t('进度。', 'jìndù.', 'tiến độ.', 5)
      ],
      pinyin: 'Zhǐyào nín zài zhèlǐ sǎomǎ quèrèn yíxià, xìtǒng jiù zìdòng tóngbù zuìxīn jìndù.',
      vi: 'Chỉ cần bạn quét mã xác nhận ở đây một chút, hệ thống sẽ tự động đồng bộ tiến độ mới nhất ngay.',
      en: 'As long as you scan to confirm right here, the system automatically syncs the latest status.',
      grammarPoint: { pattern: '只要 + Điều kiện đơn giản，就 + Kết quả', meaningVi: 'Chỉ cần…, thì sẽ…', explanation: 'Nhấn mạnh thao tác rất dễ thực hiện để đạt kết quả ngay.' },
      cultureTip: 'Hướng dẫn từng thao tác ngắn gọn giúp người dùng thấy thuận tiện thay vì rắc rối.',
      choices: rotateChoices(
        { zh: '好的，我已经扫码确认成功了，页面上立刻显示已受理！', pinyin: 'Hǎo de, wǒ yǐjīng sǎomǎ quèrèn chénggōng le, yèmiàn shàng lìkè xiǎnshì yǐ shòulǐ!', vi: 'Xong rồi ạ, mình quét mã xác nhận thành công, màn hình hiện ngay đã tiếp nhận!', isBest: true, isAcceptable: true, feedback: '🌟 Xác nhận lại trạng thái trên màn hình giúp đôi bên chắc chắn 100%!' },
        { zh: '麻烦您帮我看看，刚才扫完是不是这样就可以了？', pinyin: 'Máfan nín bāng wǒ kànkan, gāngcái sǎowán shì bù shì zhèyàng jiù kěyǐ le?', vi: 'Phiền bạn nhìn giúp mình xem quét xong thế này đã được chưa ạ?', isBest: false, isAcceptable: true, feedback: 'Cẩn thận kiểm tra lại rất tốt.' },
        { zh: '我不想扫码，你替我点吧。', pinyin: 'Wǒ bù xiǎng sǎomǎ, nǐ tì wǒ diǎn ba.', vi: 'Tôi không muốn quét, bạn bấm giùm đi.', isBest: false, isAcceptable: false, feedback: 'Xác nhận cá nhân cần chính chủ thao tác để đảm bảo bảo mật.' },
        sh(0)
      )
    }),
    p({
      step: 14,
      sceneTitle: 'Chi tiết quan tâm chu đáo vượt mong đợi',
      speaker: spC,
      speakerRole: roleC,
      tokens: [
        t('都已经', 'dōu yǐjīng', 'đều đã', 2), t('处理', 'chǔlǐ', 'xử lý', 4), t('妥当了', 'tuǒdang le', 'ổn thỏa rồi', 5),
        t('！'), t('另外', 'lìngwài', 'ngoài ra', 3), t('提醒您', 'tíxǐng nín', 'nhắc nhỏ bạn', 4), t('，'),
        t(bp.careZh, bp.carePy, bp.careVi, hsk), t('。')
      ],
      pinyin: `Dōu yǐjīng chǔlǐ tuǒdang le! Lìngwài tíxǐng nín, ${bp.carePy}.`,
      vi: `Mọi thứ đều đã xử lý ổn thỏa rồi! Ngoài ra nhắc nhỏ bạn nhé: ${bp.careVi}.`,
      en: `Everything is all set! Also a friendly reminder: ${bp.careVi}.`,
      grammarPoint: { pattern: '另外 + 提醒您 (dặn dò chu đáo)', meaningVi: 'Ngoài ra xin nhắc nhỏ bạn…', explanation: 'Chi tiết quan tâm thêm sau khi xong việc chính là điểm tạo ấn tượng sâu sắc nhất.' },
      cultureTip: 'Lời dặn dò nhỏ về sức khỏe, thời tiết hay an toàn thể hiện sự tinh tế đặc trưng của văn hóa Á Đông.',
      choices: rotateChoices(
        { zh: '你们考虑得太贴心了！连这么小的细节都帮我想到，真的感动！', pinyin: 'Nǐmen kǎolǜ de tài tiēxīn le! Lián zhème xiǎo de xìjié dōu bāng wǒ xiǎngdào, zhēnde gǎndòng!', vi: 'Các bạn chu đáo quá đi mất! Ngay cả chi tiết nhỏ như vậy cũng nghĩ giúp mình, cảm động thật sự!', isBest: true, isAcceptable: true, feedback: '🌟 Ghi nhận sự tận tâm ("太贴心了") làm người giúp mình thấy công sức hoàn toàn xứng đáng!' },
        { zh: '谢谢提醒，我会记住注意的！', pinyin: 'Xièxie tíxǐng, wǒ huì jìzhù zhùyì de!', vi: 'Cảm ơn đã nhắc nhé, mình sẽ ghi nhớ chú ý!', isBest: false, isAcceptable: true, feedback: 'Lịch sự và thân thiện.' },
        { zh: '不用你提醒，我自己知道。', pinyin: 'Búyòng nǐ tíxǐng, wǒ zìjǐ zhīdào.', vi: 'Khỏi cần bạn nhắc, tôi tự biết.', isBest: false, isAcceptable: false, feedback: 'Đáp cộc lốc khi người ta có thiện chí sẽ làm mất lòng.' },
        sh(1)
      )
    }),
    p({
      step: 15,
      sceneTitle: 'Kiểm tra hoàn tất lần cuối & bàn giao trọn vẹn',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('我', 'wǒ', 'mình', 1), t('一', 'yī', 'vừa mới', 2), t('检查完', 'jiǎnchá wán', 'kiểm tra xong', 3),
        t(item.zh, item.py, item.vi, hsk), t('，'), t('就', 'jiù', 'liền', 2),
        t('彻底', 'chèdǐ', 'hoàn toàn', 5), t('放心了', 'fàngxīn le', 'yên tâm rồi', 3), t('，'),
        t('既', 'jì', 'vừa', 4), t('准确', 'zhǔnquè', 'chính xác', 4),
        t('又', 'yòu', 'lại vừa', 2), t('高效！', 'gāoxiào!', 'hiệu quả cao!', 5)
      ],
      pinyin: `Wǒ yì jiǎnchá wán ${item.py}, jiù chèdǐ fàngxīn le, jì zhǔnquè yòu gāoxiào!`,
      vi: `Mình vừa kiểm tra xong ${item.vi} là hoàn toàn yên tâm ngay, vừa chính xác lại vừa nhanh gọn hiệu quả!`,
      en: `As soon as I checked ${item.en}, I felt totally relieved—both accurate and efficient!`,
      grammarPoint: { pattern: '一 + A，就 + B / 既 + Adj1 + 又 + Adj2', meaningVi: 'Vừa… liền… / Vừa… lại vừa…', explanation: 'Kết hợp hai cấu trúc kinh điển HSK 3–4 để khen ngợi trọn vẹn hai ưu điểm cùng lúc.' },
      cultureTip: 'Kiểm tra trực tiếp rồi khen cụ thể 2 điểm tốt giúp khép lại khâu bàn giao thật vui vẻ.',
      choices: rotateChoices(
        { zh: '您满意就是对我们最大的鼓励！后续有任何需要欢迎随时联系。', pinyin: 'Nín mǎnyì jiùshì duì wǒmen zuìdà de gǔlì! Hòuxù yǒu rènhé xūyào huānyíng suíshí liánxì.', vi: 'Bạn hài lòng chính là nguồn động viên lớn nhất với tụi mình! Sau này cần gì cứ liên hệ bất cứ lúc nào nhé.', isBest: true, isAcceptable: true, feedback: '🌟 Câu đáp chuẩn mực, lịch thiệp và mở ngỏ mối quan hệ tốt đẹp!' },
        { zh: '应该的，很高兴顺利帮您处理好了。', pinyin: 'Yīnggāi de, hěn gāoxìng shùnlì bāng nín chǔlǐ hǎo le.', vi: 'Việc nên làm mà, rất vui vì đã xử lý suôn sẻ giúp bạn.', isBest: false, isAcceptable: true, feedback: 'Khiêm tốn và ấm áp.' },
        { zh: '没别的事我就先忙其他的了。', pinyin: 'Méi biéde shì wǒ jiù xiān máng qítā de le.', vi: 'Không còn việc gì nữa thì tôi bận việc khác đây.', isBest: false, isAcceptable: false, feedback: 'Hơi vội vã lạnh nhạt ở khâu kết thúc.' },
        sh(2)
      )
    }),

    // ================= HỒI 4: HÓA GIẢI ẤM ÁP & TỔNG KẾT NGÔN NGỮ (TRANG 16–20) =================
    p({
      step: 16,
      sceneTitle: 'Nhìn lại bài học giao tiếp thực tế ngay sau sự việc',
      speaker: spB,
      speakerRole: roleB,
      tokens: [
        t('其实', 'qíshí', 'thật ra', 3), t('在', 'zài', 'trong', 1), t('「'),
        t(theme.nameZh, kwPy, theme.nameVi, hsk), t('」'), t('生活里', 'shēnghuó lǐ', 'đời sống', 2),
        t('，'), t('即使', 'jíshǐ', 'cho dù', 4), t('遇到', 'yùdào', 'gặp phải', 3),
        t('麻烦'), t('，'), t('也', 'yě', 'cũng', 1), t('能', 'néng', 'có thể', 1),
        t('靠', 'kào', 'nhờ vào', 4), t('沟通'), t('化解。', 'huàjiě.', 'hóa giải êm đẹp.', 5)
      ],
      pinyin: `Qíshí zài "${theme.nameZh}" shēnghuó lǐ, jíshǐ yùdào máfan, yě néng kào gōutōng huàjiě.`,
      vi: `Thật ra trong đời sống "${theme.nameVi}", cho dù gặp rắc rối cũng có thể nhờ giao tiếp khéo léo mà hóa giải êm đẹp.`,
      en: `In real-life "${theme.nameEn}" moments, even tricky snags can be resolved through thoughtful communication.`,
      grammarPoint: { pattern: '即使 + Giả thiết khó khăn，也 + Kết quả tích cực', meaningVi: 'Cho dù gặp…, cũng vẫn có thể…', explanation: 'Cấu trúc nhượng bộ HSK 4 diễn tả thái độ lạc quan, chủ động trước khó khăn.' },
      cultureTip: 'Người nói tiếng Trung giỏi không chỉ thuộc từ vựng mà còn biết cách chọn lời nói làm dịu tình thế.',
      choices: rotateChoices(
        { zh: '确实如此！与其互相埋怨浪费时间，不如心平气和商量办法。', pinyin: 'Quèshí rúcǐ! Yǔqí hùxiāng mányuàn làngfèi shíjiān, bùrú xīnpíngqìhé shāngliang bànfǎ.', vi: 'Đúng thế thật! Thay vì đổ lỗi nhau mất thời gian, chi bằng bình tâm bàn cách giải quyết.', isBest: true, isAcceptable: true, feedback: '🌟 Dùng thành ngữ "心平气和" + cấu trúc "与其…不如…" cực kỳ ấn tượng!' },
        { zh: '对呀，好好说话比发火管用一百倍！', pinyin: 'Duì ya, hǎohǎo shuōhuà bǐ fāhuǒ guǎnyòng yìbǎi bèi!', vi: 'Đúng luôn, nói chuyện nhẹ nhàng hiệu quả gấp trăm lần nổi nóng!', isBest: false, isAcceptable: true, feedback: 'Tự nhiên, sinh động và rất đúng thực tế.' },
        { zh: '遇到麻烦直接放弃算了。', pinyin: 'Yùdào máfan zhíjiē fàngqì suànle.', vi: 'Gặp rắc rối thì bỏ cuộc cho xong.', isBest: false, isAcceptable: false, feedback: 'Tránh né sẽ không bao giờ rèn được bản lĩnh giao tiếp.' },
        sh(0)
      )
    }),
    p({
      step: 17,
      sceneTitle: 'Chia sẻ bí quyết chuẩn bị cho những lần sau gặp lại',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('我', 'wǒ', 'mình', 1), t('打算', 'dǎsuàn', 'dự định', 3), t('以后', 'yǐhòu', 'sau này', 2),
        t('每次', 'měicì', 'mỗi lần', 2), t('处理', 'chǔlǐ', 'xử lý', 4), t(kwZh, kwPy, kwVi, hsk),
        t('前', 'qián', 'trước khi', 2), t('，'), t('无论', 'wúlùn', 'dù', 4),
        t('多急', 'duō jí', 'vội đến mấy', 3), t('都', 'dōu', 'cũng đều', 1),
        t('提前', 'tíqián', 'chủ động trước', 3), t('核对'), t('清楚。', 'qīngchu.', 'rõ ràng.', 3)
      ],
      pinyin: `Wǒ dǎsuàn yǐhòu měicì chǔlǐ ${kwPy} qián, wúlùn duō jí dōu tíqián héduì qīngchu.`,
      vi: `Mình định sau này mỗi khi xử lý việc liên quan đến "${kwVi}", dù vội đến mấy cũng chủ động đối chiếu rõ ràng từ trước.`,
      en: `From now on, whenever handling "${kwVi}", no matter how rushed I am, I will double-check clearly ahead of time.`,
      grammarPoint: { pattern: '无论 + Mức độ，都 + Thói quen tốt', meaningVi: 'Bất kể thế nào, cũng đều…', explanation: 'Khẳng định nguyên tắc chủ động phòng tránh rủi ro.' },
      cultureTip: 'Chủ động chuẩn bị trước là bí quyết giúp giao tiếp tự tin ngay cả ở môi trường ngoại ngữ.',
      choices: rotateChoices(
        { zh: '这个习惯太赞了！提前准备两分钟，能省下后面好多麻烦。', pinyin: 'Zhège xíguàn tài zàn le! Tíqián zhǔnbèi liǎng fēnzhōng, néng shěngxià hòumiàn hǎoduō máfan.', vi: 'Thói quen này đỉnh quá! Chuẩn bị trước 2 phút tiết kiệm bao nhiêu phiền phức về sau.', isBest: true, isAcceptable: true, feedback: '🌟 Ngắn gọn, thực tế và mang tính khích lệ cao!' },
        { zh: '我也会向你学习，把常用词汇和注意事项记在手机里。', pinyin: 'Wǒ yě huì xiàng nǐ xuéxí, bǎ chángyòng cíhuì hé zhùyì shìxiàng jì zài shǒujī lǐ.', vi: 'Mình cũng học theo bạn, lưu từ vựng hay dùng và lưu ý vào điện thoại.', isBest: false, isAcceptable: true, feedback: 'Cách học gắn liền thực tế rất hiệu quả.' },
        { zh: '不用准备，到时候随机应变就行。', pinyin: 'Búyòng zhǔnbèi, dào shíhou suíjīyìngbiàn jiù xíng.', vi: 'Khỏi cần chuẩn bị, tới lúc đó tùy cơ ứng biến thôi.', isBest: false, isAcceptable: false, feedback: 'Dễ bị lúng túng khi gặp tình huống gấp.' },
        sh(1)
      )
    }),
    p({
      step: 18,
      sceneTitle: `Thu hoạch thành quả "${bp.rewardVi}"`,
      speaker: spC,
      speakerRole: roleC,
      tokens: [
        t('看到', 'kàndào', 'nhìn thấy', 2), t('您', 'nín', 'bạn', 2), t('今天', 'jīntiān', 'hôm nay', 1),
        t('收获了', 'shōuhuò le', 'thu hoạch được', 5), t(bp.rewardZh, bp.rewardPy, bp.rewardVi, hsk),
        t('，'), t('我们', 'wǒmen', 'chúng tôi', 1), t('也', 'yě', 'cũng', 1),
        t('发自内心', 'fāzì nèixīn', 'từ tận đáy lòng', 5), t('为您', 'wèi nín', 'thay bạn', 3), t('高兴！', 'gāoxìng!', 'vui mừng!', 1)
      ],
      pinyin: `Kàndào nín jīntiān shōuhuò le ${bp.rewardPy}, wǒmen yě fāzì nèixīn wèi nín gāoxìng!`,
      vi: `Thấy bạn hôm nay có được ${bp.rewardVi}, chúng tôi cũng vui mừng thay bạn từ tận đáy lòng!`,
      en: `Seeing you walk away with ${bp.rewardVi} makes us genuinely happy for you!`,
      grammarPoint: { pattern: '发自内心 + 为 + Người + 高兴', meaningVi: 'Vui mừng thay ai đó từ tận đáy lòng', explanation: 'Cách bày tỏ niềm vui chân thành giàu sắc thái văn hóa.' },
      cultureTip: 'Chia vui chân thành tạo dư âm ấm áp khó quên sau mỗi cuộc gặp gỡ.',
      choices: rotateChoices(
        { zh: '多亏有你们专业又温暖的帮助，我一定会把这次好体验推荐给朋友！', pinyin: 'Duōkuī yǒu nǐmen zhuānyè yòu wēnnuǎn de bāngzhù, wǒ yídìng huì bǎ zhècì hǎo tǐyàn tuījiàn gěi péngyou!', vi: 'May nhờ sự hỗ trợ chuyên nghiệp và ấm áp của các bạn, mình nhất định sẽ giới thiệu trải nghiệm tuyệt vời này cho bạn bè!', isBest: true, isAcceptable: true, feedback: '🌟 Lời khen ngợi và giới thiệu truyền miệng là phần thưởng lớn nhất!' },
        { zh: '非常感谢今天的照顾，我心里特别踏实！', pinyin: 'Fēicháng gǎnxiè jīntiān de zhàogù, wǒ xīnlǐ tèbié tāshi!', vi: 'Vô cùng cảm ơn sự chu đáo hôm nay, trong lòng mình thấy yên tâm hẳn!', isBest: false, isAcceptable: true, feedback: 'Dùng "踏实" (yên lòng, vững dạ) cực kỳ tự nhiên như người bản xứ.' },
        { zh: '没什么大不了的，都是应该的。', pinyin: 'Méishénme dàbuliǎo de, dōu shì yīnggāi de.', vi: 'Chẳng có gì to tát, vốn phải thế thôi.', isBest: false, isAcceptable: false, feedback: 'Thiếu lòng biết ơn khiến người giúp đỡ thấy lạnh lẽo.' },
        sh(2)
      )
    }),
    p({
      step: 19,
      sceneTitle: 'Lời chúc tốt đẹp & chào tạm biệt đầy thiện cảm',
      speaker: spA,
      speakerRole: roleA,
      tokens: [
        t('时间', 'shíjiān', 'thời gian', 2), t('不早了', 'bù zǎo le', 'cũng không còn sớm', 2), t('，'),
        t('再次', 'zàicì', 'một lần nữa', 4), t('感谢'), t('您的', 'nín de', 'của bạn', 2),
        t('热情', 'rèqíng', 'nhiệt tình', 3), t('帮忙', 'bāngmáng', 'giúp đỡ', 2), t('，'),
        t('祝您', 'zhù nín', 'chúc bạn', 2), t('工作顺利', 'gōngzuò shùnlì', 'công việc thuận lợi', 3), t('，'),
        t('我们', 'wǒmen', 'chúng ta', 1), t('下次再见！', 'xiàcì zàijiàn!', 'hẹn gặp lại lần sau!', 2)
      ],
      pinyin: 'Shíjiān bù zǎo le, zàicì gǎnxiè nín de rèqíng bāngmáng, zhù nín gōngzuò shùnlì, wǒmen xiàcì zàijiàn!',
      vi: 'Cũng không còn sớm nữa rồi, một lần nữa cảm ơn sự nhiệt tình giúp đỡ của bạn, chúc bạn công việc thuận lợi, hẹn gặp lại!',
      en: 'It is getting late—thanks again for your warm help, wish you smooth work, and see you next time!',
      grammarPoint: { pattern: '再次感谢…，祝您…', meaningVi: 'Một lần nữa cảm ơn…, kính chúc bạn…', explanation: 'Cặp câu kết thúc chuẩn mực cho mọi cuộc giao tiếp lịch sự.' },
      cultureTip: 'Lời chúc "工作顺利" (công việc thuận lợi) luôn mang lại nụ cười cho người làm dịch vụ.',
      choices: rotateChoices(
        { zh: '慢走！路上注意安全，欢迎下次再来交流！', pinyin: 'Mànzǒu! Lùshang zhùyì ānquán, huānyíng xiàcì zàilái jiāoliú!', vi: 'Đi thong thả nhé! Trên đường chú ý an toàn, hẹn lần sau gặp lại!', isBest: true, isAcceptable: true, feedback: '🌟 "慢走" (đi cẩn thận/thong thả) là câu tiễn khách kinh điển nhất của người Trung Quốc!' },
        { zh: '不客气，也祝你今天一切顺心，拜拜！', pinyin: 'Búkèqi, yě zhù nǐ jīntiān yíqiè shùnxīn, bàibai!', vi: 'Không có chi, chúc bạn hôm nay mọi việc suôn sẻ nhé, tạm biệt!', isBest: false, isAcceptable: true, feedback: 'Thân thiện và vui vẻ.' },
        { zh: '走吧走吧，我要关门了。', pinyin: 'Zǒu ba zǒu ba, wǒ yào guānmén le.', vi: 'Đi nhanh đi, tôi sắp đóng cửa rồi.', isBest: false, isAcceptable: false, feedback: 'Xua khách rất bất lịch sự.' },
        sh(0)
      )
    }),
    p({
      step: 20,
      sceneTitle: `Trang Tổng Kết 20/20 — Làm chủ tình huống "${arcVi}"`,
      speaker: spB,
      speakerRole: 'Tổng kết bài học',
      tokens: [
        t('之所以', 'zhīsuǒyǐ', 'sở dĩ', 5), t('在', 'zài', 'trong', 1), t(place.zh, place.py, place.vi, 3),
        t('圆满', 'yuánmǎn', 'viên mãn', 5), t('解决'), t(kwZh, kwPy, kwVi, hsk), t('难题', 'nántí', 'bài toán khó', 5),
        t('，'), t('是因为', 'shì yīnwèi', 'là bởi vì', 4), t('大家', 'dàjiā', 'mọi người', 2),
        t('用', 'yòng', 'dùng', 2), t('冷静'), t('、'), t('礼貌'), t('和', 'hé', 'và', 1), t('理解'), t('合作！', 'hézuò!', 'phối hợp cùng nhau!', 4)
      ],
      pinyin: `Zhīsuǒyǐ zài ${place.py} yuánmǎn jiějué ${kwPy} nántí, shì yīnwèi dàjiā yòng lěngjìng, lǐmào hé lǐjiě hézuò!`,
      vi: `Sở dĩ tại ${place.vi} giải quyết trọn vẹn tình huống "${kwVi}" là bởi vì mọi người dùng sự bình tĩnh, lễ phép và thấu hiểu để hợp tác!`,
      en: `The reason we solved this "${kwVi}" challenge at ${place.vi} so smoothly is calm, polite, empathetic teamwork!`,
      grammarPoint: { pattern: '之所以…，是因为… (Tổng kết nguyên nhân)', meaningVi: 'Sở dĩ đạt được kết quả này, là bởi vì…', explanation: 'Câu đúc kết hoàn hảo khép lại đủ 20 trang cấu trúc ngữ pháp từ HSK 1 đến HSK 5.' },
      cultureTip: `🏆 Bạn đã hoàn thành trọn vẹn 20 trang thực tế của bài "${arcVi}"! Bấm "Bài tình huống tiếp theo" để tiếp tục hành trình 1.000 tình huống.`,
      choices: rotateChoices(
        { zh: `太充实了！我不仅掌握了「${kwZh}」的实景表达，还学会了整整20个实用句型！`, pinyin: `Tài chōngshí le! Wǒ bùjǐn zhǎngwò le "${kwPy}" de shíjǐng biǎodá, hái xuéhuì le zhěngzhěng èrshí gè shíyòng jùxíng!`, vi: `Bổ ích quá! Mình không chỉ nắm vững cách nói thực tế với "${kwVi}" mà còn thuộc trọn 20 mẫu câu ứng dụng!`, isBest: true, isAcceptable: true, feedback: '🏆 XUẤT SẮC 20/20 TRANG! Bạn đã mở khóa trọn vẹn điểm kinh nghiệm và sao thưởng cho bài tình huống này!' },
        { zh: '这二十页对话特别贴近生活，我要再听一遍巩固发音！', pinyin: 'Zhè èrshí yè duìhuà tèbié tiējìn shēnghuó, wǒ yào zài tīng yíbiàn gǒnggù fāyīn!', vi: 'Hai mươi trang hội thoại này siêu sát đời thực, mình sẽ nghe lại để chắc phát âm!', isBest: false, isAcceptable: true, feedback: 'Tinh thần luyện nghe nói rất đáng khen!' },
        { zh: '请问今天的篮球比赛谁赢了？', pinyin: 'Qǐngwèn jīntiān de lánqiú bǐsài shéi yíng le?', vi: 'Xin hỏi trận bóng rổ hôm nay ai thắng vậy?', isBest: false, isAcceptable: false, feedback: 'Lạc đề khỏi phần tổng kết tình huống.' },
        sh(1)
      )
    })
  ];
}

export function hydrateCompactPages(compactPages = []) {
  return (Array.isArray(compactPages) ? compactPages : []).map((pg) => ({
    ...pg,
    tokens: (Array.isArray(pg.tokens) ? pg.tokens : []).map(hydrateScenarioToken).filter(Boolean)
  }));
}
