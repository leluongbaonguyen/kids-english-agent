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
import { hydrateScenarioToken } from './scenarioLexiconDb.js';
import {
  SCENARIO_CONTENT_VERSION,
  makePage,
  t,
  rotateChoices
} from './scenarioScriptHelpers.js';
import { THEME_SCRIPTS_PART_1 } from './scenarioScriptsPart1.js';
import { THEME_SCRIPTS_PART_2 } from './scenarioScriptsPart2.js';
import { THEME_SCRIPTS_PART_3 } from './scenarioScriptsPart3.js';
import { THEME_SCRIPTS_PART_4 } from './scenarioScriptsPart4.js';

const ALL_THEME_SCRIPTS = {
  ...THEME_SCRIPTS_PART_1,
  ...THEME_SCRIPTS_PART_2,
  ...THEME_SCRIPTS_PART_3,
  ...THEME_SCRIPTS_PART_4
};

const FLAGSHIP_0001_VISUAL_EXAMPLES = [
  ['📞', 'Giữ bình tĩnh xử lý khi khách hàng nóng giận qua điện thoại', '您好，千万别着急！小区保安规定骑手不能进大堂，麻烦您下楼取一下，我就在门口等您！', 'Nínhǎo, qiānwàn bié zháojí! Xiǎoqū bǎoān guīdìng qíshǒu bùnéng jìn dàtáng, máfan nín xiàlóu qǔ yíxià, wǒ jiù zài ménkǒu děng nín!', 'Chào anh, đừng nóng vội nhé! Quy định bảo vệ không cho tài xế vào sảnh, phiền anh xuống lấy giúp em, em đợi ngay cửa ạ!'],
  ['📋', 'Trình bày rõ đầu đuôi sự việc bằng câu chữ 把', '别紧张，你先把刚才发生的时间、地点和经过清清楚楚说一遍！', 'Bié jǐnzhāng, nǐ xiān bǎ gāngcái fāshēng de shíjiān, dìdiǎn hé jīngguò qīngqīngchǔchǔ shuō yíbiàn!', 'Đừng căng thẳng, em kể lại rõ ràng thời gian, địa điểm và diễn biến lúc nãy trước đi!'],
  ['🏢', 'Lễ phép xin chụp biển nội quy tòa nhà để khách tin tưởng', '大叔我理解您的规定，请问能拍一张门口告示牌发给顾客看看吗？', 'Dàshū wǒ lǐjiě nín de guīdìng, qǐngwèn néng pāi yì zhāng ménkǒu gàoshìpái fāgěi gùkè kànkan ma?', 'Chú ơi cháu hiểu quy định của chú ạ, cho cháu chụp tấm biển thông báo ngoài cửa gửi khách xem được không ạ?'],
  ['🌧️', 'Bảo quản đồ ăn nóng hổi cẩn thận khi trời đổ mưa rào', '外面雨越下越大，我赶紧把热汤面放进保温箱盖严，免得凉了影响口感！', 'Wàimiàn yǔ yuè xià yuè dà, wǒ gǎnjǐn bǎ rètāngmiàn fàngjìn bǎowēnxiāng gàiyán, miǎnde liáng le yǐngxiǎng kǒugǎn!', 'Ngoài trời mưa càng lúc càng to, em cất ngay tô mì nóng vào thùng giữ nhiệt đậy kín kẻo nguội mất ngon!'],
  ['🛵', 'Mở lời lịch sự báo đã giao tới cổng đúng giờ', '张先生您好，不好意思打扰您！您的牛肉面已经提前安全送到A栋大堂门口啦！', 'Zhāng xiānsheng nínhǎo, bùhǎoyìsi dǎrǎo nín! Nín de niúròumiàn yǐjīng tíqián ānquán sòngdào A dòng dàtáng ménkǒu la!', 'Em chào anh Trương ạ, ngại quá làm phiền anh! Mì bò của anh em đã giao sớm an toàn tới sảnh tòa A rồi ạ!'],
  ['🤝', 'Đồng cảm chân thành khi biết gia đình khách đang gặp chuyện gấp', '听您说小朋友正在发烧真让人揪心！您安心在家照看孩子，我来想办法帮您解决！', 'Tīng nín shuō xiǎopéngyou zhèngzài fāshāo zhēn ràng rén jiūxīn! Nín ānxīn zàijiā zhàokàn háizi, wǒ lái xiǎng bànfǎ bāng nín jiějué!', 'Nghe anh nói bé đang sốt mà thương quá! Anh cứ yên tâm ở nhà trông bé, để em tìm cách hỗ trợ anh nhé!'],
  ['📱', 'Vừa tận tâm giúp khách vừa chụp ảnh báo cáo hệ thống minh bạch', '我一边联系物业帮忙，一边把门禁牌和到达时间拍照上传平台报备留证！', 'Wǒ yìbiān liánxì wùyè bāngmáng, yìbiān bǎ ménjìnpái hé dàodá shíjiān pāizhào shàngchuán píngtái bàobèi liúzhèng!', 'Em vừa nhờ ban quản lý hỗ trợ vừa chụp biển cổng và giờ tới gửi báo cáo minh bạch lên hệ thống!'],
  ['🙏', 'Nhờ bên thứ ba hỗ trợ bằng lý do nhân văn đầy thuyết phục', '师傅您好，十二楼业主家里孩子发烧走不开，请问值班管家方便帮带这袋热面上去吗？', 'Shīfu nínhǎo, shíèrlóu yèzhǔ jiālǐ háizi fāshāo zǒu bu kāi, qǐngwèn zhíbān guǎnjiā fāngbiàn bāng dài zhè dài rèmiàn shàngqù ma?', 'Chú ơi, nhà khách tầng 12 có bé bị sốt không rời đi được, quản gia trực ca có tiện mang giúp túi mì nóng này lên không ạ?'],
  ['🏢', 'Cảm ơn chân thành và chờ đối chiếu đúng mã đơn khi bàn giao', '太谢谢保安叔叔和管家帮忙了！我核对完尾号交到管家手里再安心离开！', 'Tài xièxie bǎoān shūshu hé guǎnjiā bāngmáng le! Wǒ héduìwán wěihào jiāodào guǎnjiā shǒulǐ zài ānxīn líkāi!', 'Cháu cảm ơn chú bảo vệ và quản gia nhiều lắm! Cháu đối chiếu đúng mã đơn trao tận tay rồi mới yên tâm đi ạ!'],
  ['⏱️', 'Báo mốc thời gian cụ thể giúp khách yên tâm chờ nhận', '好消息张先生！物业管家已经接手热面，大概两分钟就送到您家门口啦！', 'Hǎoxiāoxi Zhāng xiānsheng! Wùyè guǎnjiā yǐjīng jiēshǒu rèmiàn, dàgài liǎng fēnzhōng jiù sòngdào nín jiāménkǒu la!', 'Tin vui anh Trương ơi! Quản gia đã nhận túi mì nóng rồi, khoảng 2 phút nữa sẽ mang tận cửa nhà anh ạ!'],
  ['💖', 'Rộng lượng hóa giải khi khách gọi lại xin lỗi chân thành', '没关系张先生，孩子发烧当父母的都会心急，互相理解最重要，祝宝宝早日退烧！', 'Méiguānxi Zhāng xiānsheng, háizi fāshāo dāng fùmǔ de dōu huì xīnjí, hùxiāng lǐjiě zuì zhòngyào, zhù bǎobao zǎorì tuìshāo!', 'Không sao đâu anh Trương, con sốt làm cha mẹ ai cũng lo, hiểu cho nhau là quý nhất, chúc bé mau hạ sốt ạ!'],
  ['📝', 'Hướng dẫn khách viết ghi chú giao hàng rõ ràng cho lần sau', '下次下雨或晚上下单，您只要备注“联系物业代送或放保温柜”，我们一眼就明白！', 'Xiàcì xiàyǔ huò wǎnshang xiàdān, nín zhǐyào bèizhù liánxì wùyè dàisòng huò fàng bǎowēnguì, wǒmen yìyǎn jiù míngbai!', 'Lần sau mưa hay tối đặt đơn, anh chỉ cần ghi chú "nhờ ban quản lý giao hộ hoặc để tủ giữ nhiệt" là tụi em hiểu ngay!'],
  ['⭐', 'Đáp lễ tinh tế khi nhận đánh giá 5 sao và tiền thưởng từ khách', '让您破费啦，感谢您的五星好评和认可，雨天我会慢骑注意安全，祝您全家安康！', 'Ràng nín pòfèi la, gǎnxiè nín de wǔxīng hǎopíng hé rènkě, yǔtiān wǒ huì mànqí zhùyì ānquán, zhù nín quánjiā ānkāng!', 'Anh khách sáo quá, em cảm ơn đánh giá 5 sao và sự ghi nhận của anh, trời mưa em sẽ chạy cẩn thận, chúc cả nhà anh bình an!'],
  ['🤝', 'Quay lại báo kết quả và cảm ơn người đã hỗ trợ mình', '多亏您刚才热心帮忙，顾客已经吃上热面啦！以后送这栋楼我一定严格遵守门禁登记！', 'Duōkuī nín gāngcái rèxīn bāngmáng, gùkè yǐjīng chīshàng rèmiàn la! Yǐhòu sòng zhè dòng lóu wǒ yídìng yángé zūnshǒu ménjìn dēngjì!', 'May nhờ chú giúp đỡ lúc nãy, khách đã nhận được mì nóng rồi! Sau giao tòa này cháu luôn tuân thủ đăng ký nghiêm túc ạ!'],
  ['💡', 'Đúc kết bài học 3 bước kiểm soát cảm xúc sau xung đột', '幸亏刚才没冲动回嘴，不然好事变坏事；记住“先冷静、找原因、给方案”三步准没错！', 'Xìngkuī gāngcái méi chōngdòng huízuǐ, bùrán hǎoshì biàn huàishì; jìzhù xiān lěngjìng, zhǎo yuányīn, gěi fāngàn sānbù zhǔn méicuò!', 'May mà lúc nãy không bốc đồng cãi lại kẻo hỏng việc; nhớ 3 bước "Bình tĩnh – Tìm nguyên nhân – Đưa giải pháp" luôn hiệu quả!'],
  ['📦', 'Thói quen đối chiếu địa chỉ & ghi chú trước mỗi chuyến giao', '无论高峰期多忙，出餐前我都花五秒核对门牌号、电话尾号和顾客备注，零失误！', 'Wúlùn gāofēngqī duō máng, chūcān qián wǒ dōu huā wǔ miǎo héduì ménpáihào, diànhuà wěihào hé gùkè bèizhù, líng shīwù!', 'Dù giờ cao điểm bận tới đâu, trước khi đi mình đều dành 5 giây kiểm số nhà, đuôi số điện thoại và ghi chú, không bao giờ nhầm!'],
  ['🚦', 'Đặt an toàn giao thông lên số một khi chạy xe trời mưa', '雨天路滑宁可慢两分钟，也绝不抢黄灯闯红灯，平平安安送达才是最重要的！', 'Yǔtiān lùhuá nìngkě màn liǎng fēnzhōng, yě juébù qiǎng huángdēng chuǎng hóngdēng, píngpíngānān sòngdá cáishì zuì zhòngyào de!', 'Trời mưa đường trơn thà chậm 2 phút chứ tuyệt đối không vượt đèn đỏ, đi đến nơi về đến chốn mới là quan trọng nhất!'],
  ['🧋', 'Mua ly trà sữa nóng tri ân người sư phụ đã chỉ dẫn tận tình', '除了谢谢师傅教我化解纠纷的本领以外，我还买了一杯热奶茶给您暖暖手！', 'Chúle xièxie shīfu jiāo wǒ huàjiě jiūfēn de běnlǐng yǐwài, wǒ hái mǎi le yì bēi rè nǎichá gěi nín nuǎnnuan shǒu!', 'Ngoài cảm ơn sư phụ dạy em cách hóa giải mâu thuẫn, em còn mua tặng anh ly trà sữa nóng uống cho ấm tay ạ!'],
  ['🌈', 'Trưởng thành và tự tin hơn sau khi vượt qua thử thách thực tế', '经过今天这场雨夜风波，我面对突发难题越来越沉着有信心，继续开心接单！', 'Jīngguò jīntiān zhè chǎng yǔyè fēngbō, wǒ miànduì tūfā nántí yuèláiyuè chénzhuó yǒu xìnxīn, jìxù kāixīn jiēdān!', 'Trải qua cơn gió mưa tối nay, mình đối mặt tình huống bất ngờ càng bình tĩnh tự tin hơn hẳn, tiếp tục vui vẻ chạy đơn thôi!'],
  ['🏆', 'Đúc kết sức mạnh của sự bình tĩnh, thấu hiểu và lễ phép', '今天之所以化干戈为玉帛，是因为我们用冷静、共情和礼貌赢得了彼此的尊重！', 'Jīntiān zhīsuǒyǐ huàgāngē wéiyùbó, shì yīnwèi wǒmen yòng lěngjìng, gòngqíng hé lǐmào yíngdé le bǐcǐ de zūnzhòng!', 'Hôm nay sở dĩ biến căng thẳng thành ấm áp là vì chúng ta dùng sự bình tĩnh, thấu cảm và lễ phép để giành được tôn trọng từ hai phía!']
];

/**
 * Hand-crafted Flagship #1 (`scn_0001` — `顾客与骑手发生争执`) — 20 FULL CINEMATIC PAGES!
 * Page 1 opens directly on the exact iconic reference screenshot scene, upgraded with
 * Story Continuity Bridges + Curated Visual Example Cards on every single page.
 */
export function buildFlagship20Pages0001(theme) {
  const p = (cfg) => cfg;
  const list = [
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

  return list.map((cfg, idx) => {
    const step = idx + 1;
    const prevBest = idx > 0 ? (list[idx - 1].choices || []).find((c) => c.isBest) : null;
    const ex = FLAGSHIP_0001_VISUAL_EXAMPLES[idx];
    const act = Math.min(4, Math.floor(idx / 5) + 1);
    const storyBridge =
      idx === 0
        ? {
            fromStep: 0,
            label: 'Mở màn câu chuyện • Sảnh tòa A buổi tối mưa rào',
            prevReplyZh: '顾客与骑手发生争执',
            prevReplyVi: 'Tình huống trọng tâm: Khách hàng tranh cãi với tài xế giao hàng — hóa giải êm đẹp bằng bình tĩnh & thấu hiểu.'
          }
        : {
            fromStep: step - 1,
            label: `Nối tiếp Trang ${step - 1} → Trang ${step}`,
            prevReplyZh: prevBest?.zh || '',
            prevReplyVi: prevBest?.vi || ''
          };

    return makePage({
      step,
      theme,
      varIdx: 0,
      sceneTitle: cfg.sceneTitle,
      sceneMood: '🌧️ Buổi tối mưa rào • Sảnh tòa A',
      storyBridge,
      speaker: cfg.speaker,
      speakerRole: cfg.speakerRole,
      tokens: cfg.tokens,
      pinyin: cfg.pinyin,
      vi: cfg.vi,
      en: cfg.en,
      grammarPoint: cfg.grammarPoint,
      cultureTip: cfg.cultureTip,
      visualExample: ex
        ? {
            icon: ex[0],
            captionVi: ex[1],
            usageTag: `Hồi ${act} • Ví dụ giao tiếp thực tế`,
            zh: ex[2],
            pinyin: ex[3],
            vi: ex[4]
          }
        : null,
      choices: cfg.choices
    });
  });
}

/**
 * Generates a 100% bespoke, naturally flowing, chronologically coherent 20-page screenplay
 * (4 Acts × 5 Pages) with Story Continuity Bridges AND Curated Visual Example Cards
 * for ALL 1,000 daily-life scenarios across all 20 themes (20,000 pages total).
 */
export function build20PagesForScenario({ theme, arc, variation, seq, hsk }) {
  if (seq === 1) return buildFlagship20Pages0001(theme);

  const bp = DOMAIN_BLUEPRINTS[theme.id] || DOMAIN_BLUEPRINTS.delivery_rider;
  const builder = ALL_THEME_SCRIPTS[theme.id] || ALL_THEME_SCRIPTS.delivery_rider;
  return builder({ theme, bp, arc, variation, seq, hsk });
}

export function hydrateCompactPages(compactPages = []) {
  return (Array.isArray(compactPages) ? compactPages : []).map((pg) => ({
    ...pg,
    v: pg.v || undefined,
    sceneMood: pg.sceneMood || '',
    storyBridge: pg.storyBridge || null,
    visualExample: pg.visualExample || null,
    tokens: (Array.isArray(pg.tokens) ? pg.tokens : []).map(hydrateScenarioToken).filter(Boolean)
  }));
}

export { SCENARIO_CONTENT_VERSION };
