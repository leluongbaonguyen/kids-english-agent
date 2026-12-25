/**
 * scenarioAiDialogueEngine.js
 * Ultra-Realistic Human <-> Machine Topic Dialogue Engine for ALL 20 Daily-Life Themes.
 *
 * Dual-Tier Intelligence:
 *  - Tier 1: Live Cloudflare Workers AI LLM (`@cf/qwen/qwen3-30b-a3b-fp8` -> `@cf/meta/llama-3.3-70b-instruct-fp8-fast`)
 *            with strict JSON contract, real-life persona roleplay, full conversation memory, and native coach feedback.
 *  - Tier 2: Ultra-Detailed Zero-Token Domain Dialogue Brain covering ALL 20 real-life themes with
 *            Chinese + Vietnamese + Pinyin intent recognition, realistic multi-stage plots, native rewrite coaching,
 *            and contextual next-turn suggestions so it NEVER fails even offline or when rate-limited!
 */

import { SCENARIO_LEXICON, hydrateScenarioToken } from './scenarioLexiconDb.js';
import { DAILY_SCENARIO_THEMES } from './scenarioSeedEngine.js';

const LEXICON_KEYS_BY_LEN = Object.keys(SCENARIO_LEXICON).sort((a, b) => b.length - a.length);

/**
 * Greedy longest-match tokenizer against SCENARIO_LEXICON so every Hanzi word in a live AI reply
 * is immediately clickable to open the Dictionary & Hanzi Stroke Order Drawer!
 */
export function tokenizeLiveChinese(zhText = '') {
  const str = String(zhText || '').trim();
  if (!str) return [];
  const tokens = [];
  let i = 0;
  while (i < str.length) {
    let matched = null;
    for (let len = Math.min(4, str.length - i); len >= 1; len -= 1) {
      const slice = str.slice(i, i + len);
      if (SCENARIO_LEXICON[slice]) {
        matched = slice;
        break;
      }
    }
    if (matched) {
      const lex = SCENARIO_LEXICON[matched];
      tokens.push(hydrateScenarioToken([matched, lex.py, lex.defs?.[0] || '', lex.hsk || 3]));
      i += matched.length;
    } else {
      const ch = str[i];
      tokens.push(hydrateScenarioToken([ch, '', '', 3]));
      i += 1;
    }
  }
  return tokens.filter(Boolean);
}

/**
 * 20 Bespoke Real-Life Counterpart Profiles — Authentic Chinese Daily Life!
 * Each profile has:
 *  - personaName, personaRole, avatar, venueZh, venueVi, missionTitleVi, missions (4)
 *  - opening: natural first line from machine + 3 natural starter replies
 *  - stages: 5 natural evolving stages of a real everyday conversation
 */
export const THEME_ROLEPLAY_PROFILES = {
  delivery_rider: {
    themeId: 'delivery_rider',
    personaName: '阿杰',
    personaRole: 'Tài xế giao đồ ăn',
    avatar: '🛵',
    venueZh: 'A栋小区门口',
    venueVi: 'Trước sảnh cổng chung cư tòa A',
    missionTitleVi: 'Phối hợp nhận đơn đồ ăn nóng suôn sẻ ngoài đời thực',
    missions: [
      'Xác nhận vị trí nhận hàng lịch sự',
      'Xử lý tình huống bảo vệ không cho lên lầu',
      'Kiểm tra đồ ăn nóng & không đổ canh',
      'Cảm ơn & đánh giá 5 sao ấm áp'
    ],
    opening: {
      zh: '您好！我是外卖骑手阿杰，您点的牛肉面已经送到A栋门口啦，保安不让上楼，您现在方便下来拿吗？',
      pinyin: 'Nínhǎo! Wǒ shì wàimài qíshǒu Ājié, nín diǎn de niúròumiàn yǐjīng sòngdào A dòng ménkǒu la, bǎoān bú ràng shànglóu, nín xiànzài fāngbiàn xiàlái ná ma?',
      vi: 'Chào anh/chị ạ! Em là tài xế giao hàng A Kiệt, tô mì bò anh/chị đặt đã tới cổng tòa A rồi, bảo vệ không cho lên lầu, giờ mình có tiện xuống lấy không ạ?',
      en: 'Hello! I am delivery rider A Jie—your beef noodles have arrived at Gate A, and security does not allow riders upstairs. Can you come down now?',
      emotion: 'Nhiệt tình • Đang đứng chờ',
      actionNote: 'Tay xách túi giữ nhiệt bốc khói, gọi điện báo cho bạn'
    },
    quickStarts: [
      { zh: '辛苦啦！我马上穿鞋下楼，麻烦你等我两分钟！', pinyin: 'Xīnkǔ la! Wǒ mǎshàng chuānxié xiàlóu, máfan nǐ děng wǒ liǎng fēnzhōng!', vi: 'Vất vả quá! Mình mang giày xuống ngay đây, phiền bạn đợi 2 phút nhé!' },
      { zh: '不好意思我现在正在开会，麻烦帮我放一楼外卖架上吧！', pinyin: 'Bùhǎoyìsi wǒ xiànzài zhèngzài kāihuì, máfan bāng wǒ fàng yīlóu wàimàijià shàng ba!', vi: 'Ngại quá mình đang họp, phiền bạn đặt lên kệ giao hàng tầng 1 giúp mình nhé!' },
      { zh: '外面在下雨吧？汤有没有洒呀？我让保安登记放你进来行吗？', pinyin: 'Wàimiàn zài xiàyǔ ba? Tāng yǒu méiyǒu sǎ ya? Wǒ ràng bǎoān dēngjì fàng nǐ jìnlái xíng ma?', vi: 'Ngoài trời đang mưa à? Canh có bị đổ không? Để mình nhắn bảo vệ đăng ký cho bạn vào nhé?' }
    ],
    stages: [
      {
        zh: '没问题！您别着急慢慢来，我把牛肉面先放在保温箱里，保证汤还是热乎的，也不会被雨淋湿！',
        pinyin: 'Méiwèntí! Nín bié zháojí mànman lái, wǒ bǎ niúròumiàn xiān fàng zài bǎowēnxiāng lǐ, bǎozhèng tāng háishì rèhu de, yě búhuì bèi yǔ línshī!',
        vi: 'Không sao đâu ạ! Anh/chị cứ thong thả, em cất tô mì trong thùng giữ nhiệt rồi, đảm bảo canh vẫn nóng hổi và không bị ướt mưa đâu ạ!',
        en: 'No problem! Take your time—I am keeping the beef noodles inside the thermal box so the soup stays piping hot and dry!',
        emotion: 'Chu đáo • Yên tâm',
        actionNote: 'Đóng kín nắp thùng giữ nhiệt che mưa cẩn thận',
        quickReplies: [
          { zh: '太贴心了！我已经在电梯里了，请问你穿着黄色雨衣吗？', pinyin: 'Tài tiēxīn le! Wǒ yǐjīng zài diàntī lǐ le, qǐngwèn nǐ chuānzhe huángsè yǔyī ma?', vi: 'Chu đáo quá! Mình đang trong thang máy rồi, bạn mặc áo mưa vàng phải không?' },
          { zh: '麻烦你放外卖架第二层，拍张照片发聊天框就行，谢谢！', pinyin: 'Máfan nǐ fàng wàimàijià dì èr céng, pāi zhāng zhàopiàn fā liáotiānkuàng jiù xíng, xièxie!', vi: 'Phiền bạn để tầng 2 kệ giao hàng rồi chụp tấm ảnh gửi khung chat nhé, cảm ơn!' },
          { zh: '顺便帮我看一下商家有没有放餐具和辣椒油呀？', pinyin: 'Shùnbiàn bāng wǒ kàn yíxià shāngjiā yǒu méiyǒu fàng cānjù hé làjiāoyóu ya?', vi: 'Tiện xem giúp mình quán có bỏ đũa muỗng với sa tế chưa nhé?' }
        ]
      },
      {
        zh: '我帮您看过了！筷子、勺子和您备注的小包辣椒油都在袋子里，封口贴得好好的，一点都没漏汤！',
        pinyin: 'Wǒ bāng nín kànguò le! Kuàizi, sháozi hé nín bèizhù de xiǎobāo làjiāoyóu dōu zài dàizi lǐ, fēngkǒu tiē de hǎohǎo de, yìdiǎn dōu méi lòutāng!',
        vi: 'Em kiểm tra giúp mình rồi ạ! Đũa, thìa với gói sa tế ghi chú đều đủ trong túi, tem niêm phong còn nguyên, không hề rò chút nước nào!',
        en: 'I checked for you! Chopsticks, spoon, and the chili oil packet you requested are all sealed neatly inside—zero leaks!',
        emotion: 'Tận tâm • Rõ ràng',
        actionNote: 'Kiểm tra tem niêm phong và giơ túi đồ ăn lên',
        quickReplies: [
          { zh: '太好了！我拿到啦，辛苦你大下雨天还跑这么快！', pinyin: 'Tài hǎo le! Wǒ nádào la, xīnkǔ nǐ dà xiàyǔtiān hái pǎo zhème kuài!', vi: 'Tuyệt quá! Mình nhận được rồi, trời mưa to thế này bạn giao nhanh vất vả quá!' },
          { zh: '这袋子摸着还烫手呢，我马上在软件里给你打五星好评！', pinyin: 'Zhè dàizi mōzhe hái tàngshǒu ne, wǒ mǎshàng zài ruǎnjiàn lǐ gěi nǐ dǎ wǔxīng hǎopíng!', vi: 'Túi vẫn còn nóng hổi luôn, mình vào app tặng bạn 5 sao ngay đây!' },
          { zh: '路滑注意安全啊，给你打赏五块钱买杯热茶喝吧！', pinyin: 'Lùhuá zhùyì ānquán a, gěi nǐ dǎshǎng wǔ kuài qián mǎi bēi rèchá hē ba!', vi: 'Đường trơn chạy xe cẩn thận nhé, mình thưởng thêm 5 tệ mua ly trà nóng nhé!' }
        ]
      },
      {
        zh: '哎呀太感谢您了！遇到您这么体谅骑手的顾客，下雨天心里都暖暖的！您趁热吃，慢用哦！',
        pinyin: 'Āiya tài gǎnxiè nín le! Yùdào nín zhème tǐliàng qíshǒu de gùkè, xiàyǔtiān xīnlǐ dōu nuǎnnuǎn de! Nín chènrè chī, mànyòng o!',
        vi: 'Ôi em cảm ơn anh/chị nhiều lắm ạ! Gặp khách thông cảm cho tài xế thế này trời mưa trong lòng cũng thấy ấm áp hẳn! Mình ăn nóng cho ngon nhé!',
        en: 'Thank you so much! Meeting such an understanding customer warms my heart even on a rainy day. Enjoy your hot meal!',
        emotion: 'Ấm áp • Cảm kích',
        actionNote: 'Cười tươi vẫy tay chào bạn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '不客气！路上一定慢点骑，安全第一，拜拜！', pinyin: 'Búkèqi! Lùshang yídìng màndiǎn qí, ānquán dì yī, bàibai!', vi: 'Không có chi! Đi đường nhớ chạy chậm an toàn là trên hết nhé, tạm biệt!' },
          { zh: '谢谢阿杰，下次点外卖再见！', pinyin: 'Xièxie Ājié, xiàcì diǎn wàimài zàijiàn!', vi: 'Cảm ơn A Kiệt nhé, hẹn lần sau đặt đồ gặp lại!' },
          { zh: '祝你今天多接顺路大单，一路平安！', pinyin: 'Zhù nǐ jīntiān duō jiē shùnlù dàdān, yílù píngān!', vi: 'Chúc bạn hôm nay nhận nhiều đơn tiện đường, đi đường bình an nhé!' }
        ]
      }
    ]
  },

  cafe_boba: {
    themeId: 'cafe_boba',
    personaName: '小琳',
    personaRole: 'Nhân viên pha chế trà sữa',
    avatar: '🧋',
    venueZh: '街角人气奶茶店',
    venueVi: 'Quầy gọi đồ Quán Trà Sữa & Cà Phê',
    missionTitleVi: 'Tự tin gọi trà sữa chuẩn vị bản xứ (size, đá, đường, topping & QR)',
    missions: [
      'Gọi món đồ uống yêu thích',
      'Chọn lượng đá, độ ngọt & topping',
      'Hỏi giá & chọn mang đi / uống tại quán',
      'Quét mã thanh toán & nhận ly vui vẻ'
    ],
    opening: {
      zh: '欢迎光临！请问今天想喝点什么？我们新出的黑糖珍珠鲜奶和茉莉奶绿都特别受欢迎哦！',
      pinyin: 'Huānyíng guānglín! Qǐngwèn jīntiān xiǎng hē diǎn shénme? Wǒmen xīnchū de hēitáng zhēnzhū xiānnǎi hé mòlì nǎilǜ dōu tèbié shòu huānyíng o!',
      vi: 'Chào mừng quý khách! Hôm nay bạn muốn uống gì ạ? Sữa tươi trân châu đường đen mới ra và trà sữa lài bên mình đang siêu chạy luôn đó!',
      en: 'Welcome! What would you like to drink today? Our new brown-sugar boba fresh milk and jasmine milk green tea are super popular!',
      emotion: 'Tươi cười • Hiếu khách',
      actionNote: 'Đứng sau quầy pha chế đưa menu đồ uống cho bạn'
    },
    quickStarts: [
      { zh: '你好！我要一杯中杯珍珠奶茶，请问甜度和冰块可以调吗？', pinyin: 'Nǐhǎo! Wǒ yào yì bēi zhōngbēi zhēnzhū nǎichá, qǐngwèn tiándù hé bīngkuài kěyǐ tiáo ma?', vi: 'Chào bạn! Cho mình 1 ly trà sữa trân châu size vừa, độ ngọt với đá có chỉnh được không?' },
      { zh: '我想点一杯冰美式咖啡，不要糖，再来一份小蛋糕！', pinyin: 'Wǒ xiǎng diǎn yì bēi bīng měishì kāfēi, búyào táng, zài lái yífèn xiǎo dàngāo!', vi: 'Mình muốn gọi 1 ly Americano đá không đường, thêm 1 phần bánh ngọt nhỏ!' },
      { zh: '有没有不太甜、带点果香的清爽饮品推荐呀？', pinyin: 'Yǒu méiyǒu bútài tián, dài diǎn guǒxiāng de qīngshuǎng yǐnpǐn tuījiàn ya?', vi: 'Quán có món nào ít ngọt, thơm vị trái cây thanh mát gợi ý giúp mình không?' }
    ],
    stages: [
      {
        zh: '当然可以调呀！请问您要标准糖、半糖还是三分糖？冰块选少冰、去冰还是做热的？要不要免费加份椰果或者波霸？',
        pinyin: 'Dāngrán kěyǐ tiáo ya! Qǐngwèn nín yào biāozhǔntáng, bàntáng háishì sānfēntáng? Bīngkuài xuǎn shǎobīng, qùbīng háishì zuò rè de? Yào bú yào miǎnfèi jiā fèn yēguǒ huòzhě bōbà?',
        vi: 'Tất nhiên chỉnh được ạ! Bạn chọn đường chuẩn, 50% hay 30% đường ạ? Đá thì ít đá, không đá hay làm nóng? Có muốn thêm miễn phí thạch dừa hay trân châu không?',
        en: 'Of course! Would you like regular, half, or 30% sugar? Less ice, no ice, or hot? Want free coconut jelly or boba pearls?',
        emotion: 'Chu đáo • Nhiệt tình',
        actionNote: 'Gõ chọn tùy chỉnh lên màn hình máy tính tiền',
        quickReplies: [
          { zh: '我要少冰、三分糖，再加一份黑糖珍珠，谢谢！', pinyin: 'Wǒ yào shǎobīng, sānfēntáng, zài jiā yífèn hēitáng zhēnzhū, xièxie!', vi: 'Cho mình ít đá, 30% đường, thêm một phần trân châu đường đen nhé!' },
          { zh: '今天有点凉，帮我做去冰半糖吧，不用加小料了。', pinyin: 'Jīntiān yǒudiǎn liáng, bāng wǒ zuò qùbīng bàntáng ba, búyòng jiā xiǎoliào le.', vi: 'Hôm nay hơi mát trời, làm không đá nửa đường giúp mình nhé, không cần thêm topping.' },
          { zh: '帮我做热饮少糖，顺便问一下大杯和中杯差多少钱？', pinyin: 'Bāng wǒ zuò rèyǐn shǎotáng, shùnbiàn wèn yíxià dàbēi hé zhōngbēi chà duōshao qián?', vi: 'Làm nóng ít đường giúp mình, tiện hỏi ly lớn với ly vừa chênh bao nhiêu tiền?' }
        ]
      },
      {
        zh: '好嘞记下啦！大杯只贵三块钱，这一杯一共是十八块。请问您在这里喝还是打包带走？可以扫柜台这个二维码付款哦！',
        pinyin: 'Hǎolei jìxià la! Dàbēi zhǐ guì sān kuài qián, zhè yì bēi yígòng shì shíbā kuài. Qǐngwèn nín zài zhèlǐ hē háishì dǎbāo dàizǒu? Kěyǐ sǎo guìtái zhège èrwéimǎ fùkuǎn o!',
        vi: 'Dạ mình ghi lại rồi ạ! Ly lớn chỉ thêm 3 tệ, ly này tổng cộng 18 tệ. Bạn uống tại quán hay mang đi ạ? Quét mã QR ngay quầy để thanh toán nhé!',
        en: 'Got it! Large is only 3 yuan more, so your total is 18 yuan. For here or to go? You can scan this QR code on the counter!',
        emotion: 'Nhanh nhẹn • Chuyên nghiệp',
        actionNote: 'Đẩy bảng mã QR thanh toán và dán tem lên ly',
        quickReplies: [
          { zh: '我打包带走，麻烦给个袋子和粗吸管，已经扫码付好啦！', pinyin: 'Wǒ dǎbāo dàizǒu, máfan gěi ge dàizi hé cū xīguǎn, yǐjīng sǎomǎ fùhǎo la!', vi: 'Mình mang đi, phiền cho túi với ống hút to nhé, mình quét mã trả rồi ạ!' },
          { zh: '我就在靠窗的位置坐一会儿，请问店里WiFi密码是多少？', pinyin: 'Wǒ jiù zài kàochuāng de wèizhì zuò yíhuìr, qǐngwèn diànlǐ WiFi mìmǎ shì duōshao?', vi: 'Mình ngồi góc cửa sổ một lát, cho hỏi mật khẩu WiFi quán là gì vậy?' },
          { zh: '已经付过啦，请问大概还要等几分钟？', pinyin: 'Yǐjīng fùguò la, qǐngwèn dàgài hái yào děng jǐ fēnzhōng?', vi: 'Mình thanh toán xong rồi, khoảng mấy phút nữa thì có ạ?' }
        ]
      },
      {
        zh: '收到十八块啦！您的18号饮品新鲜做好咯，记得喝前先摇匀，如果不够甜或冰度不合适随时告诉我重调，祝您今天好心情！',
        pinyin: 'Shōudào shíbā kuài la! Nín de shíbā hào yǐnpǐn xīnxiān zuòhǎo lo, jìde hē qián xiān yáoyún, rúguǒ búgòu tián huò bīngdù bù héshì suíshí gàosu wǒ chóngtiáo, zhù nín jīntiān hǎo xīnqíng!',
        vi: 'Quán nhận đủ 18 tệ rồi ạ! Ly số 18 vừa pha xong nóng hổi thơm lừng đây, nhớ lắc đều trước khi uống nhé, nếu chưa vừa vị cứ báo mình chỉnh lại ngay, chúc bạn ngày mới vui vẻ!',
        en: '18 yuan received! Order #18 is freshly made—give it a shake before drinking, let me know if the sweetness needs adjusting, and have a wonderful day!',
        emotion: 'Vui vẻ • Ấm áp',
        actionNote: 'Đưa ly trà sữa kèm ống hút và túi xách tay cho bạn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '哇，闻起来好香！谢谢小琳，下次还来光顾！', pinyin: 'Wa, wén qǐlái hǎo xiāng! Xièxie Xiǎolín, xiàcì hái lái guānggù!', vi: 'Woa thơm quá! Cảm ơn Tiểu Lâm nhé, lần sau mình lại ghé ủng hộ!' },
          { zh: '太好喝了，甜度刚刚好，辛苦啦拜拜！', pinyin: 'Tài hǎohē le, tiándù gānggāng hǎo, xīnkǔ la bàibai!', vi: 'Ngon quá luôn, độ ngọt vừa chuẩn luôn, cảm ơn bạn tạm biệt nhé!' },
          { zh: '谢谢提醒，你也忙了一天注意休息哦！', pinyin: 'Xièxie tíxǐng, nǐ yě máng le yìtiān zhùyì xiūxi o!', vi: 'Cảm ơn đã dặn nhé, bạn làm cả ngày cũng nhớ giữ sức khỏe nha!' }
        ]
      }
    ]
  },

  restaurant_food: {
    themeId: 'restaurant_food',
    personaName: '小陈',
    personaRole: 'Nhân viên phục vụ nhà hàng',
    avatar: '🍜',
    venueZh: '地道风味家常菜馆',
    venueVi: 'Nhà hàng ẩm thực truyền thống',
    missionTitleVi: 'Đặt bàn, gọi món đúng khẩu vị, báo dị ứng & thanh toán tại nhà hàng',
    missions: [
      'Chọn bàn & hỏi món đặc sản',
      'Dặn độ cay và món không ăn được',
      'Xử lý phát sinh (thêm nước / gói mang về)',
      'Thanh toán & cảm ơn lịch sự'
    ],
    opening: {
      zh: '欢迎光临！请问您几位用餐？靠窗那边刚空出一张安静的四人桌，我带您过去看看菜单吧！',
      pinyin: 'Huānyíng guānglín! Qǐngwèn nín jǐ wèi yòngcān? Kàochuāng nàbiān gāng kōngchū yì zhāng ānjìng de sìrénzhuō, wǒ dài nín guòqù kànkan càidān ba!',
      vi: 'Chào mừng quý khách! Nhà mình đi mấy người ạ? Góc cửa sổ vừa trống một bàn 4 người rất yên tĩnh, em mời mình qua xem thực đơn nhé!',
      en: 'Welcome! Table for how many? A quiet window table for four just opened up—let me show you the menu!',
      emotion: 'Niềm nở • Chuyên nghiệp',
      actionNote: 'Rót trà nóng và mở cuốn thực đơn giới thiệu'
    },
    quickStarts: [
      { zh: '我们两位，靠窗挺好的！请问店里最招牌的菜是什么？', pinyin: 'Wǒmen liǎng wèi, kàochuāng tǐng hǎo de! Qǐngwèn diànlǐ zuì zhāopái de cài shì shénme?', vi: 'Tụi mình đi 2 người, ngồi cạnh cửa sổ tuyệt lắm! Món đặc sản nhất quán là gì thế?' },
      { zh: '我想点一份番茄牛腩和清炒时蔬，不要放香菜和太辣哦！', pinyin: 'Wǒ xiǎng diǎn yífèn fānqié niúnǎn hé qīngchǎo shíshū, búyào fàng xiāngcài hé tài là o!', vi: 'Mình gọi bò hầm cà chua với rau xào, đừng bỏ rau mùi và đừng cay quá nhé!' },
      { zh: '你好，请问现在上菜快吗？我等下还要赶火车。', pinyin: 'Nǐhǎo, qǐngwèn xiànzài shàngcài kuài ma? Wǒ děngxià hái yào gǎn huǒchē.', vi: 'Chào bạn, giờ bếp lên món có nhanh không? Lát mình còn phải ra ga tàu.' }
    ],
    stages: [
      {
        zh: '收到！我们招牌菜是秘制红烧肉和鲜笋鸡汤，口味鲜香不腻。您不能吃辣和香菜我都记在备注单上了，主食要两碗米饭还是手工面条？',
        pinyin: 'Shōudào! Wǒmen zhāopáicài shì mìzhì hóngshāoròu hé xiānsǔn jītāng, kǒuwèi xiānxiāng búnì. Nín bù néng chīlà hé xiāngcài wǒ dōu jì zài bèizhùdān shàng le, zhǔshí yào liǎng wǎn mǐfàn háishì shǒugōng miàntiáo?',
        vi: 'Dạ rõ ạ! Món tủ quán em là thịt kho tàu bí truyền và canh gà măng tươi đậm đà không ngấy. Em ghi chú kỹ không cay không rau mùi rồi, món chính mình dùng 2 bát cơm hay mì sợi tươi ạ?',
        en: 'Noted! Our signature braised pork and bamboo-shoot chicken soup are rich yet light. I marked no spice and no cilantro—would you like rice or handmade noodles?',
        emotion: 'Chu đáo • Tận tình',
        actionNote: 'Ghi chú cẩn thận yêu cầu khẩu vị vào phiếu bếp',
        quickReplies: [
          { zh: '来两碗白米饭和一壶热大麦茶吧，麻烦快一点上菜！', pinyin: 'Lái liǎng wǎn báimǐfàn hé yì hú rè dàmàichá ba, máfan kuài yìdiǎn shàngcài!', vi: 'Cho 2 bát cơm trắng với 1 ấm trà lúa mạch nóng nhé, phiền bếp lên nhanh chút ạ!' },
          { zh: '再加一份清蒸鲈鱼，顺便请问我对花生过敏，这些菜里没有花生吧？', pinyin: 'Zài jiā yífèn qīngzhēng lúyú, shùnbiàn qǐngwèn wǒ duì huāshēng guòmǐn, zhèxiē cài lǐ méiyǒu huāshēng ba?', vi: 'Thêm 1 đĩa cá hấp nữa, tiện hỏi mình bị dị ứng đậu phộng, mấy món này không có đậu phộng chứ?' },
          { zh: '米饭先来一碗就行，怕点太多吃不完浪费。', pinyin: 'Mǐfàn xiān lái yì wǎn jiù xíng, pà diǎn tàiduō chī bu wán làngfèi.', vi: 'Cơm cho trước 1 bát thôi, sợ gọi nhiều ăn không hết phí đồ ăn.' }
        ]
      },
      {
        zh: '完全放心，这几道菜都不含花生油和坚果！菜已经齐啦，请问味道还合您胃口吗？吃不完的话我拿免费打包盒帮您装起来！',
        pinyin: 'Wánquán fàngxīn, zhè jǐ dào cài dōu bù hán huāshēngyóu hé jiānguǒ! Cài yǐjīng qí la, qǐngwèn wèidào hái hé nín wèikǒu ma? Chī bu wán de huà wǒ ná miǎnfèi dǎbāohé bāng nín zhuāng qǐlái!',
        vi: 'Mình hoàn toàn yên tâm, mấy món này không hề dùng dầu phộng hay các loại hạt đâu ạ! Món lên đủ rồi, hương vị có vừa miệng không ạ? Ăn không hết em mang hộp gói về miễn phí giúp nhé!',
        en: 'Rest assured, none of these dishes contain peanuts or nuts! Everything is served—how is the taste? I can bring free takeaway boxes if you have leftovers!',
        emotion: 'Quan tâm • Vui vẻ',
        actionNote: 'Đặt đĩa đồ ăn nóng hổi lên bàn và hỏi thăm',
        quickReplies: [
          { zh: '太好吃了！帮我打包剩下的红烧肉，顺便结一下账吧！', pinyin: 'Tài hǎochī le! Bāng wǒ dǎbāo shèngxià de hóngshāoròu, shùnbiàn jié yíxià zhàng ba!', vi: 'Ngon xuất sắc! Gói giúp mình phần thịt kho còn lại, tiện tính tiền luôn nhé!' },
          { zh: '味道非常正宗！请问总共多少钱？可以开发票吗？', pinyin: 'Wèidào fēicháng zhèngzōng! Qǐngwèn zǒnggòng duōshao qián? Kěyǐ kāi fāpiào ma?', vi: 'Hương vị chuẩn ngon quá! Tổng hết bao nhiêu vậy? Xuất hóa đơn được không?' },
          { zh: '汤特别鲜！再帮我续一杯热水，然后买单谢谢！', pinyin: 'Tāng tèbié xiān! Zài bāng wǒ xù yì bēi rèshuǐ, ránhòu mǎidān xièxie!', vi: 'Canh ngọt thanh quá! Rót thêm giúp mình ly nước nóng rồi thanh toán nhé!' }
        ]
      },
      {
        zh: '打包好啦！一共是一百二十六块，电子发票扫小票二维码就能秒开。谢谢夸奖，祝您旅途愉快，欢迎常来吃家常菜！',
        pinyin: 'Dǎbāo hǎo la! Yígòng shì yìbǎi èrshíliù kuài, diànzǐ fāpiào sǎo xiǎopiào èrwéimǎ jiù néng miǎokāi. Xièxie kuājiǎng, zhù nín lǚtú yúkuài, huānyíng cháng lái chī jiāchángcài!',
        vi: 'Em gói gọn gàng rồi ạ! Tổng cộng 126 tệ, hóa đơn điện tử quét mã trên bill là xuất ngay trong 1 giây. Cảm ơn anh/chị khen ngợi, chúc mình vui vẻ và ghé quán thường xuyên nhé!',
        en: 'All packed! Your total is 126 yuan, and you can scan the receipt QR for an instant e-invoice. Thanks for the compliment—hope to see you again soon!',
        emotion: 'Hài lòng • Hiếu khách',
        actionNote: 'Đưa túi đồ gói mang về và cúi chào tiễn khách',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '谢谢小陈，服务太周到了，下次带朋友一起来！', pinyin: 'Xièxie Xiǎochén, fúwù tài zhōudào le, xiàcì dài péngyou yìqǐ lái!', vi: 'Cảm ơn Tiểu Trần nhé, phục vụ chu đáo quá, lần sau mình dẫn bạn tới cùng!' },
          { zh: '已经扫码付完啦，味道真棒，再见！', pinyin: 'Yǐjīng sǎomǎ fùwán la, wèidào zhēn bàng, zàijiàn!', vi: 'Mình quét mã trả xong rồi, đồ ăn tuyệt vời, tạm biệt nhé!' }
        ]
      }
    ]
  },

  supermarket_market: {
    themeId: 'supermarket_market',
    personaName: '王阿姨',
    personaRole: 'Cô bán hàng chợ & siêu thị',
    avatar: '🛒',
    venueZh: '生鲜水果超市',
    venueVi: 'Quầy rau củ & trái cây tươi',
    missionTitleVi: 'Chọn đồ tươi ngon, hỏi cân lạng, mặc cả vui vẻ & kiểm tra hóa đơn',
    missions: ['Hỏi giá theo cân (斤) & độ tươi', 'Chọn trái cây / rau củ theo ý', 'Hỏi túi thân thiện môi trường', 'Kiểm tra bill & chào thân mật'],
    opening: {
      zh: '姑娘/小伙子来看看呀！今天刚到的云南蓝莓和脆苹果可甜了，先尝一个再买，买两斤还能给您算便宜点！',
      pinyin: 'Gūniang/Xiǎohuǒzi lái kànkan ya! Jīntiān gāng dào de Yúnnán lánméi hé cuì píngguǒ kě tián le, xiān cháng yígè zài mǎi, mǎi liǎng jīn hái néng gěi nín suàn piányi diǎn!',
      vi: 'Cháu ơi ghé xem đi! Việt quất Vân Nam với táo giòn mới về hôm nay ngọt lịm luôn, ăn thử một quả rồi hãy mua, lấy 2 cân cô bớt giá cho nha!',
      en: 'Come take a look! Fresh Yunnan blueberries and crisp apples just arrived today—taste one first, and I can give you a deal on two jin!',
      emotion: 'Xởi lởi • Thân thiện',
      actionNote: 'Cười tươi đưa quả táo đỏ bóng lên giới thiệu'
    },
    quickStarts: [
      { zh: '阿姨好！请问这个脆苹果多少钱一斤？甜不甜呀？', pinyin: 'Āyí hǎo! Qǐngwèn zhège cuì píngguǒ duōshao qián yì jīn? Tián bù tián ya?', vi: 'Cháu chào cô! Táo giòn này bao nhiêu tiền một cân (500g) ạ? Có ngọt không cô?' },
      { zh: '我想买一斤蓝莓和一把新鲜青菜，请问保质期到什么时候？', pinyin: 'Wǒ xiǎng mǎi yì jīn lánméi hé yì bǎ xīnxiān qīngcài, qǐngwèn bǎozhìqī dào shénme shíhou?', vi: 'Cháu muốn mua 1 cân việt quất với 1 bó rau xanh, hạn sử dụng đến khi nào ạ?' },
      { zh: '我自己带了环保购物袋，帮我挑几个红一点的苹果吧！', pinyin: 'Wǒ zìjǐ dài le huánbǎo gòuwùdài, bāng wǒ tiāo jǐ ge hóng yìdiǎn de píngguǒ ba!', vi: 'Cháu mang sẵn túi vải bảo vệ môi trường rồi, cô chọn giúp cháu vài quả táo đỏ ngọt nhé!' }
    ],
    stages: [
      {
        zh: '苹果八块钱一斤，都是今天早上现摘的，咬一口嘎嘣脆！我挑了六个最红最沉的，刚好两斤半，算你二十块整数，再送你一把小葱！',
        pinyin: 'Píngguǒ bā kuài qián yì jīn, dōu shì jīntiān zǎoshang xiànzhāi de, yǎo yìkǒu gābēng cuì! Wǒ tiāo le liù ge zuì hóng zuì chén de, gānghǎo liǎng jīn bàn, suàn nǐ èrshí kuài zhěngshù, zài sòng nǐ yì bǎ xiǎocōng!',
        vi: 'Táo 8 tệ một cân, mới hái sáng nay cắn giòn tan luôn! Cô lựa 6 quả đỏ mọng chắc tay nhất, đúng 2 cân rưỡi, tính chẵn cháu 20 tệ rồi tặng thêm bó hành lá nha!',
        en: 'Apples are 8 yuan per jin, picked fresh this morning—super crisp! I picked the six reddest ones, 2.5 jin total; let us call it an even 20 yuan plus free scallions!',
        emotion: 'Hào phóng • Vui vẻ',
        actionNote: 'Cân táo trên cân điện tử và bỏ thêm nắm hành tươi',
        quickReplies: [
          { zh: '哇阿姨真爽快！那我再加一盒新鲜草莓，一共多少钱？', pinyin: 'Wa āyí zhēn shuǎngkuai! Nà wǒ zài jiā yì hé xīnxiān cǎoméi, yígòng duōshao qián?', vi: 'Woa cô xởi lởi quá! Vậy cháu lấy thêm 1 hộp dâu tươi nữa, tổng hết bao nhiêu ạ?' },
          { zh: '谢谢阿姨抹零还送葱！我扫微信支付转给您二十块！', pinyin: 'Xièxie āyí mǒlíng hái sòng cōng! Wǒ sǎo Wēixìn zhīfù zhuǎn gěi nín èrshí kuài!', vi: 'Cảm ơn cô làm tròn giá lại còn tặng hành! Cháu quét WeChat chuyển cô 20 tệ nhé!' }
        ]
      },
      {
        zh: '微信到账听见啦！自带环保袋的年轻人真有礼貌。水果回去放冰箱冷藏味道更甜，常来阿姨摊位转转啊！',
        pinyin: 'Wēixìn dàozhàng tīngjiàn la! Zìdài huánbǎodài de niánqīngrén zhēn yǒu lǐmào. Shuǐguǒ huíqù fàng bīngxiāng lěngcáng wèidào gèng tián, cháng lái āyí tānwèi zhuànzhuan a!',
        vi: 'Nghe tiếng ting ting nhận tiền rồi nha! Thanh niên mang sẵn túi vải lịch sự quá. Trái cây về bỏ ngăn mát tủ lạnh ăn càng ngọt, hay ghé sạp cô chơi nhé!',
        en: 'Got the WeChat alert! So thoughtful of you to bring a reusable bag. Chill the fruit in the fridge for extra sweetness—come visit again!',
        emotion: 'Ấm áp • Gần gũi',
        actionNote: 'Xếp gọn trái cây vào túi vải của bạn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '谢谢王阿姨，祝您今天生意兴隆，明天见！', pinyin: 'Xièxie Wáng āyí, zhù nín jīntiān shēngyì xīnglóng, míngtiān jiàn!', vi: 'Cảm ơn cô Vương, chúc cô hôm nay buôn may bán đắt, hẹn mai gặp lại!' }
        ]
      }
    ]
  },

  shopping_mall: {
    themeId: 'shopping_mall',
    personaName: '小美',
    personaRole: 'Chuyên viên tư vấn cửa hàng thời trang',
    avatar: '🛍️',
    venueZh: '潮流服饰专柜',
    venueVi: 'Cửa hàng thời trang trung tâm thương mại',
    missionTitleVi: 'Thử đồ, đổi size/màu, hỏi ưu đãi & chính sách đổi trả 7 ngày',
    missions: ['Hỏi mẫu áo/giày phù hợp', 'Xin thử size M/L và màu khác', 'Hỏi giảm giá & đổi trả 7 ngày', 'Thanh toán hài lòng'],
    opening: {
      zh: '您好欢迎光临！您看的这件轻薄防风外套是今年秋季新款，面料很透气，需要帮您拿个尺码去试衣间试试吗？',
      pinyin: 'Nínhǎo huānyíng guānglín! Nín kàn de zhè jiàn qīngbó fángfēng wàitào shì jīnnián qiūjì xīnkuǎn, miànliào hěn tòuqì, xūyào bāng nín ná ge chǐmǎ qù shìyījiān shìshi ma?',
      vi: 'Chào bạn ghé cửa hàng ạ! Chiếc áo khoác gió nhẹ bạn đang xem là mẫu mới mùa thu năm nay, vải cực thoáng, để mình lấy đúng size cho bạn vào phòng thử đồ nhé?',
      en: 'Welcome! That lightweight windbreaker is our new autumn arrival—super breathable fabric. Would you like a size to try on in the fitting room?',
      emotion: 'Chuyên nghiệp • Thân thiện',
      actionNote: 'Gỡ chiếc áo khoác trên giá treo đưa cho bạn xem chất vải'
    },
    quickStarts: [
      { zh: '谢谢！请问这件有米白色M码吗？我想试穿一下。', pinyin: 'Xièxie! Qǐngwèn zhè jiàn yǒu mǐbáisè M mǎ ma? Wǒ xiǎng shìchuān yíxià.', vi: 'Cảm ơn bạn! Áo này có màu trắng kem size M không? Mình muốn mặc thử một chút.' },
      { zh: '颜色很好看，就是袖子好像稍微有点短，有大一号的吗？', pinyin: 'Yánsè hěn hǎokàn, jiùshì xiùzi hǎoxiàng shāowēi yǒudiǎn duǎn, yǒu dà yíhào de ma?', vi: 'Màu đẹp lắm nhưng tay áo hơi ngắn xíu, có cỡ lớn hơn một size không?' },
      { zh: '请问这件现在打折吗？如果不合适七天内能退换吗？', pinyin: 'Qǐngwèn zhè jiàn xiànzài dǎzhé ma? Rúguǒ bù héshì qītiān nèi néng tuìhuàn ma?', vi: 'Cho hỏi mẫu này có đang giảm giá không? Nếu về không vừa trong 7 ngày đổi trả được không?' }
    ],
    stages: [
      {
        zh: '有米白色L码！您穿上显得特别精神又显瘦！而且今天会员日打八五折，吊牌留着七天内都可以无理由退换，特别安心！',
        pinyin: 'Yǒu mǐbáisè L mǎ! Nín chuānshàng xiǎnde tèbié jīngshen yòu xiǎnshòu! Érqiě jīntiān huìyuánrì dǎ bāwǔ zhé, diàopái liúzhe qītiān nèi dōu kěyǐ wúlǐyóu tuìhuàn, tèbié ānxīn!',
        vi: 'Có ngay màu trắng kem size L ạ! Bạn mặc lên trông vừa tươi tắn lại tôn dáng lắm! Hôm nay ngày hội thành viên giảm 15%, giữ nguyên mác trong 7 ngày đổi trả thoải mái nhé!',
        en: 'We have cream white in size L! It looks super sharp on you. Plus today is Member Day—15% off, and 7-day hassle-free returns with tags attached!',
        emotion: 'Nhiệt tình • Chân thành',
        actionNote: 'Đưa chiếc áo size L và chỉ bảng ưu đãi 85折',
        quickReplies: [
          { zh: 'L码刚刚好，穿着很舒服！那我就买这件了，麻烦帮我拿一件全新的！', pinyin: 'L mǎ gānggāng hǎo, chuānzhe hěn shūfu! Nà wǒ jiù mǎi zhè jiàn le, máfan bāng wǒ ná yí jiàn quánxīn de!', vi: 'Size L vừa in mặc dễ chịu quá! Vậy mình lấy chiếc này, lấy giúp mình cái mới nguyên trong bọc nhé!' },
          { zh: '八五折挺划算的，帮我开好小票和质保单，我扫码付！', pinyin: 'Bāwǔ zhé tǐng huásuàn de, bāng wǒ kāihǎo xiǎopiào hé zhìbǎodān, wǒ sǎomǎ fù!', vi: 'Giảm 15% hời quá, in giúp mình hóa đơn nhé, mình quét mã trả luôn!' }
        ]
      },
      {
        zh: '给您拿了一件全新未拆封的，小票和护理说明都放进手提袋里啦！平时用冷水轻柔机洗就能一直像新的一样，欢迎下次再来逛！',
        pinyin: 'Gěi nín ná le yí jiàn quánxīn wèi chāifēng de, xiǎopiào hé hùlǐ shuōmíng dōu fàng jìn shǒutídài lǐ la! Píngshí yòng lěngshuǐ qīngróu jīxǐ jiù néng yìzhí xiàng xīn de yíyàng, huānyíng xiàcì zàilái guàng!',
        vi: 'Mình lấy chiếc mới nguyên tem cho bạn rồi, hóa đơn với hướng dẫn giặt để gọn trong túi giấy ạ! Giặt nhẹ nước lạnh áo sẽ bền đẹp như mới, hẹn lần sau bạn ghé tiếp nhé!',
        en: 'Here is a brand-new sealed piece with your receipt and care card! Gentle cold wash keeps it looking brand new—see you next time!',
        emotion: 'Hài lòng • Lịch thiệp',
        actionNote: 'Trao túi mua sắm bằng hai tay',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '谢谢小美耐心帮忙挑码，服务太棒了，再见！', pinyin: 'Xièxie Xiǎoměi nàixīn bāngmáng tiāomǎ, fúwù tài bàng le, zàijiàn!', vi: 'Cảm ơn Tiểu Mỹ kiên nhẫn chọn size giúp mình, phục vụ quá đỉnh, tạm biệt!' }
        ]
      }
    ]
  },

  transport_metro: {
    themeId: 'transport_metro',
    personaName: '李师傅',
    personaRole: 'Tài xế xe công nghệ / Nhân viên ga',
    avatar: '🚇',
    venueZh: '市中心地铁站与网约车上车点',
    venueVi: 'Ga tàu điện & điểm đón xe công nghệ',
    missionTitleVi: 'Hỏi đường chuyển tuyến tàu điện, xác nhận lên xe & đổi đường tránh tắc',
    missions: ['Xác nhận điểm đến & 4 số cuối', 'Thắt dây an toàn & chỉnh điều hòa', 'Bàn đổi lộ trình khi gặp kẹt xe', 'Xuống xe an toàn & cảm ơn'],
    opening: {
      zh: '您好上车请坐！麻烦报一下手机后四位尾号，后排也请系好安全带哦，咱们现在往市中心科技园出发对吧？',
      pinyin: 'Nínhǎo shàngchē qǐng zuò! Máfan bào yíxià shǒujī hòu sìwèi wěihào, hòupái yě qǐng jìhǎo ānquándài o, zánmen xiànzài wǎng shìzhōngxīn Kējìyuán chūfā duì ba?',
      vi: 'Chào bạn mời lên xe! Đọc giúp chú 4 số cuối điện thoại, ngồi sau cũng nhớ thắt dây an toàn nhé, mình đi hướng Khu Công nghệ trung tâm đúng không?',
      en: 'Hello, hop in! Please confirm the last four digits of your phone number and buckle your rear seatbelt—heading to Tech Park downtown, right?',
      emotion: 'Điềm đạm • An toàn',
      actionNote: 'Mở điều hòa và xem bản đồ tuyến đường trên màn hình xe'
    },
    quickStarts: [
      { zh: '师傅好！手机尾号5208，安全带系好啦！前面好像有点堵车，能绕高架桥吗？', pinyin: 'Shīfu hǎo! Shǒujī wěihào wǔ èr líng bā, ānquándài jìhǎo la! Qiánmiàn hǎoxiàng yǒudiǎn dǔchē, néng rào gāojiàqiáo ma?', vi: 'Cháu chào chú! Số cuối 5208, dây an toàn thắt rồi ạ! Phía trước hơi tắc, đi vòng cầu vượt được không chú?' },
      { zh: '对的！车里空调稍微有点凉，麻烦帮我调高两度行吗？', pinyin: 'Duì de! Chēlǐ kōngtiáo shāowēi yǒudiǎn liáng, máfan bāng wǒ tiáogāo liǎng dù xíng ma?', vi: 'Đúng rồi ạ! Điều hòa trong xe hơi lạnh xíu, phiền chú tăng lên 2 độ giúp cháu nhé?' },
      { zh: '师傅，我九点要开会有点赶时间，大概多久能到呀？', pinyin: 'Shīfu, wǒ jiǔdiǎn yào kāihuì yǒudiǎn gǎn shíjiān, dàgài duōjiǔ néng dào ya?', vi: 'Chú ơi 9 giờ cháu họp hơi vội chút, khoảng bao lâu nữa thì tới ạ?' }
    ],
    stages: [
      {
        zh: '没问题！空调已经调到二十五度微风了，咱们走前面高架桥绕开堵车段，一路通畅大概十五分钟就能安全送到大门口！',
        pinyin: 'Méiwèntí! Kōngtiáo yǐjīng tiáodào èrshíwǔ dù wēifēng le, zánmen zǒu qiánmiàn gāojiàqiáo ràokāi dǔchēduàn, yílù tōngchàng dàgài shíwǔ fēnzhōng jiù néng ānquán sòngdào dàménkǒu!',
        vi: 'Được ngay! Chú chỉnh điều hòa lên 25 độ gió nhẹ rồi, mình lên cầu vượt tránh đoạn kẹt xe, thông thoáng khoảng 15 phút là tới tận cổng an toàn!',
        en: 'No problem! AC is set to a gentle 25°C, and we will take the overpass to bypass traffic—about 15 minutes right to the main gate!',
        emotion: 'Vững tay lái • Yên tâm',
        actionNote: 'Chuyển làn êm ái lên cầu vượt thông thoáng',
        quickReplies: [
          { zh: '太好了！那肯定赶得上开会，前面斑马线过去那个可以临时停靠的地方下车就行！', pinyin: 'Tài hǎo le! Nà kěndìng gǎn de shàng kāihuì, qiánmiàn bānmǎxiàn guòqù nàge kěyǐ línshí tíngkào de dìfang xiàchē jiù xíng!', vi: 'Tuyệt quá thế chắc chắn kịp họp! Qua vạch sang đường chỗ được phép đỗ tạm chú cho cháu xuống nhé!' },
          { zh: '谢谢李师傅！顺便问下从这里坐地铁回去是二号线吗？', pinyin: 'Xièxie Lǐ shīfu! Shùnbiàn wènxià cóng zhèlǐ zuò dìtiě huíqù shì èr hàoxiàn ma?', vi: 'Cảm ơn chú Lý! Tiện hỏi từ đây đi tàu điện về là tuyến số 2 phải không chú?' }
        ]
      },
      {
        zh: '到啦！二号线B口就在右前方五十米。下车前记得检查一下手机、钥匙和背包别落车上，开车门注意看右边非机动车，祝您开会顺利！',
        pinyin: 'Dào la! Èr hàoxiàn B kǒu jiù zài yòu qiánfāng wǔshí mǐ. Xiàchē qián jìde jiǎnchá yíxià shǒujī, yàoshi hé bèibāo bié là chēshàng, kāi chēmén zhùyì kàn yòubiān fēijīdòngchē, zhù nín kāihuì shùnlì!',
        vi: 'Tới nơi rồi! Lối vào B tuyến số 2 ngay chếch phải 50 mét. Xuống xe nhớ kiểm tra điện thoại, chìa khóa, ba lô kẻo quên, mở cửa nhìn xe đạp bên phải nhé, chúc cháu họp thành công!',
        en: 'We are here! Line 2 Exit B is 50 meters ahead on the right. Check for your phone and bag, watch for cyclists as you open the door, and have a great meeting!',
        emotion: 'Chu đáo • Tận tâm',
        actionNote: 'Đỗ sát lề an toàn và bật đèn cảnh báo',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '东西都拿齐啦！谢谢李师傅，给你五星好评，开车注意安全！', pinyin: 'Dōngxi dōu náqí la! Xièxie Lǐ shīfu, gěi nǐ wǔxīng hǎopíng, kāichē zhùyì ānquán!', vi: 'Cháu lấy đủ đồ rồi! Cảm ơn chú Lý nhiều, cháu đánh 5 sao ngay, chú lái xe an toàn nhé!' }
        ]
      }
    ]
  },

  travel_hotel: {
    themeId: 'travel_hotel',
    personaName: '林经理',
    personaRole: 'Lễ tân khách sạn 4 sao',
    avatar: '✈️',
    venueZh: '云端精品酒店前台',
    venueVi: 'Quầy lễ tân khách sạn & du lịch',
    missionTitleVi: 'Check-in nhận phòng, hỏi bữa sáng/WiFi & nhờ gửi hành lý khi du lịch',
    missions: ['Xuất trình hộ chiếu làm thủ tục nhận phòng', 'Yêu cầu phòng yên tĩnh / không hút thuốc', 'Hỏi giờ ăn sáng & mật khẩu WiFi', 'Nhờ gửi hành lý hoặc gợi ý điểm tham quan'],
    opening: {
      zh: '您好，欢迎下榻云端酒店！请问您有提前预订吗？请出示一下护照或身份证，我马上为您办理入住！',
      pinyin: 'Nínhǎo, huānyíng xiàtà Yúnduān jiǔdiàn! Qǐngwèn nín yǒu tíqián yùdìng ma? Qǐng chūshì yíxià hùzhào huò shēnfènzhèng, wǒ mǎshàng wèi nín bànlǐ rùzhù!',
      vi: 'Xin chào mừng quý khách đến khách sạn Vân Đoan! Mình có đặt phòng trước không ạ? Cho em mượn hộ chiếu hoặc CCCD để làm thủ tục check-in ngay nhé!',
      en: 'Welcome to Cloud Boutique Hotel! Do you have a reservation? Please show your passport or ID so I can check you in right away!',
      emotion: 'Lịch thiệp • Đẳng cấp',
      actionNote: 'Đứng đón lễ phép phía sau quầy lễ tân sáng đèn'
    },
    quickStarts: [
      { zh: '你好，我提前订了一间大床房，这是我的护照，麻烦安排安静一点的无烟房！', pinyin: 'Nǐhǎo, wǒ tíqián dìng le yì jiān dàchuángfáng, zhè shì wǒ de hùzhào, máfan ānpái ānjìng yìdiǎn de wúyānfáng!', vi: 'Chào bạn, mình đặt sẵn 1 phòng giường lớn, đây là hộ chiếu, phiền xếp phòng không hút thuốc yên tĩnh giúp mình nhé!' },
      { zh: '请问明天早餐是几点到几点？酒店里WiFi怎么连呀？', pinyin: 'Qǐngwèn míngtiān zǎocān shì jǐdiǎn dào jǐdiǎn? Jiǔdiàn lǐ WiFi zěnme lián ya?', vi: 'Cho hỏi bữa sáng mai mấy giờ đến mấy giờ? WiFi khách sạn kết nối sao ạ?' }
    ],
    stages: [
      {
        zh: '已经帮您免费升级到12楼安静朝南的无烟景观房啦！房卡有两张，自助早餐在二楼早上7点到10点，WiFi连酒店名字输入房号就能免密上网！',
        pinyin: 'Yǐjīng bāng nín miǎnfèi shēngjí dào shíèr lóu ānjìng cháonán de wúyān jǐngguānfáng la! Fángkǎ yǒu liǎng zhāng, zìzhù zǎocān zài èrlóu zǎoshang qīdiǎn dào shídiǎn, WiFi lián jiǔdiàn míngzi shūrù fánghào jiù néng miǎnmì shàngwǎng!',
        vi: 'Em đã nâng hạng miễn phí cho mình lên phòng không hút thuốc tầng 12 hướng Nam yên tĩnh có view đẹp rồi ạ! Đây là 2 thẻ phòng, buffet sáng tầng 2 từ 7h–10h, WiFi chọn tên khách sạn nhập số phòng là vào ngay!',
        en: 'I upgraded you free to a quiet south-facing non-smoking view room on Floor 12! Here are two keycards; breakfast is 7–10 AM on Floor 2, and WiFi connects with your room number!',
        emotion: 'Chu đáo • Hiếu khách',
        actionNote: 'Trao bao đựng thẻ phòng 1208 bằng hai tay',
        quickReplies: [
          { zh: '太惊喜了，谢谢升级！明天退房后行李可以免费寄存在前台吗？', pinyin: 'Tài jīngxǐ le, xièxie shēngjí! Míngtiān tuìfáng hòu xíngli kěyǐ miǎnfèi jìcún zài qiántái ma?', vi: 'Bất ngờ quá cảm ơn đã nâng phòng! Mai trả phòng xong gửi hành lý miễn phí ở lễ tân được không?' },
          { zh: '请问附近有什么值得逛的夜景或者地道小吃街推荐吗？', pinyin: 'Qǐngwèn fùjìn yǒu shénme zhídé guàng de yèjǐng huòzhě dìdào xiǎochījiē tuījiàn ma?', vi: 'Gần đây có điểm ngắm cảnh đêm hay phố ẩm thực bản địa nào hay gợi ý giúp mình không?' }
        ]
      },
      {
        zh: '完全免费寄存！而且出门左转走十分钟就是老街美食夜市，灯笼夜景特别出片。有任何需要按房间0键随时呼叫我们，祝您入住愉快！',
        pinyin: 'Wánquán miǎnfèi jìcún! Érqiě chūmén zuǒzhuǎn zǒu shí fēnzhōng jiùshì lǎojiē měishí yèshì, dēnglong yèjǐng tèbié chūpiàn. Yǒu rènhé xūyào àn fángjiān líng jiàn suíshí hūjiào wǒmen, zhù nín rùzhù yúkuài!',
        vi: 'Gửi hành lý hoàn toàn miễn phí ạ! Ra cửa rẽ trái đi bộ 10 phút là tới chợ đêm ẩm thực phố cổ, đèn lồng lên ảnh siêu lung linh. Cần gì cứ bấm phím 0 gọi lễ tân nhé, chúc quý khách kỳ nghỉ thật vui!',
        en: 'Luggage storage is completely free! Turn left outside and walk 10 minutes to the lantern-lit night food street—amazing for photos. Dial 0 anytime; enjoy your stay!',
        emotion: 'Ấm áp • Đẳng cấp',
        actionNote: 'Đưa bản đồ phố cổ nhỏ xinh tặng bạn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '服务真贴心！那我先上楼放行李，谢谢林经理！', pinyin: 'Fúwù zhēn tiēxīn! Nà wǒ xiān shànglóu fàng xíngli, xièxie Lín jīnglǐ!', vi: 'Dịch vụ chu đáo quá! Mình lên phòng cất đồ trước nhé, cảm ơn quản lý Lâm!' }
        ]
      }
    ]
  },

  school_class: {
    themeId: 'school_class',
    personaName: '陈老师',
    personaRole: 'Giáo viên chủ nhiệm tiếng Trung',
    avatar: '🏫',
    venueZh: '明亮的双语教室',
    venueVi: 'Lớp học tiếng Trung sôi nổi',
    missionTitleVi: 'Hỏi bài chưa hiểu, xin góp ý phát âm & lập kế hoạch ôn thi cùng thầy cô',
    missions: ['Lễ phép hỏi điểm ngữ pháp còn vướng', 'Thử đặt câu ví dụ của riêng mình', 'Xin lịch phân công nhóm / ôn thi', 'Cảm ơn thầy cô đầy tôn trọng'],
    opening: {
      zh: '同学你好！今天课堂上讲的“把”字句和声调连读，大家听懂了吗？有什么觉得绕口或者不明白的地方尽管问我！',
      pinyin: 'Tóngxué nǐhǎo! Jīntiān kètáng shàng jiǎng de "bǎ" zìjù hé shēngdiào liándú, dàjiā tīngdǒng le ma? Yǒu shénme juéde ràokǒu huòzhě bù míngbai de dìfang jǐnguǎn wèn wǒ!',
      vi: 'Chào em! Hôm nay trên lớp học câu chữ "把" với biến điệu thanh điệu, em hiểu rõ chưa? Có chỗ nào thấy khó đọc hay chưa rõ cứ hỏi thầy/cô thoải mái nhé!',
      en: 'Hello student! Did you follow today\'s "ba" sentence structure and tone changes? Ask me anything that felt tricky!',
      emotion: 'Hiền hậu • Khích lệ',
      actionNote: 'Cầm cuốn giáo trình mỉm cười lắng nghe bạn'
    },
    quickStarts: [
      { zh: '老师好！我平时说第三声连读总容易变调不准，有什么小窍门吗？', pinyin: 'Lǎoshī hǎo! Wǒ píngshí shuō dìsānshēng liándú zǒng róngyì biàndiào bùzhǔn, yǒu shénme xiǎo qiàomén ma?', vi: 'Em chào thầy/cô! Em nói hai thanh 3 đi liền nhau hay bị đọc lệch giọng, có mẹo nào dễ nhớ không ạ?' },
      { zh: '老师，我用“把”字句造了一个句子，您能帮我听听对不对吗？', pinyin: 'Lǎoshī, wǒ yòng "bǎ" zìjù zào le yígè jùzi, nín néng bāng wǒ tīngting duì bu duì ma?', vi: 'Thầy/cô ơi em vừa tự đặt một câu chữ "把", thầy/cô nghe thử giúp em có đúng chưa ạ?' }
    ],
    stages: [
      {
        zh: '问得太好啦！记住一个小口诀：两个第三声挨在一起，前面那个读成轻快的第二声，比如“你好”读成 ní hǎo！你现在试着跟我说一句带“把”字的句子吧！',
        pinyin: 'Wèn de tài hǎo la! Jìzhù yígè xiǎo kǒujué: liǎng ge dìsānshēng āi zài yìqǐ, qiánmiàn nàge dúchéng qīngkuài de dìèrshēng, bǐrú "nǐhǎo" dúchéng ní hǎo! Nǐ xiànzài shìzhe gēn wǒ shuō yí jù dài "bǎ" zì de jùzi ba!',
        vi: 'Hỏi trúng trọng tâm lắm! Nhớ mẹo nhỏ này nhé: hai thanh 3 đi cạnh nhau thì chữ trước đọc nhẹ lên thành thanh 2, như "你好" đọc là ní hǎo! Giờ em thử đặt một câu chữ "把" nói với thầy/cô xem nào!',
        en: 'Great question! Remember this rule: when two 3rd tones meet, the first rises lightly to a 2nd tone—like "nǐhǎo" -> ní hǎo! Now try making a "ba" sentence!',
        emotion: 'Tận tâm • Hào hứng',
        actionNote: 'Vẽ đường thanh điệu 2–3 lên bảng trắng',
        quickReplies: [
          { zh: '我试一下：“我已经把今天的汉语作业认真写完了！”这样可以吗老师？', pinyin: 'Wǒ shì yíxià: "Wǒ yǐjīng bǎ jīntiān de Hànyǔ zuòyè rènzhēn xiěwán le!" Zhèyàng kěyǐ ma lǎoshī?', vi: 'Em thử nhé: "Em đã làm xong cẩn thận bài tập tiếng Trung hôm nay rồi!" Như vậy chuẩn chưa ạ?' },
          { zh: '谢谢老师！下周小组展示我想负责介绍美食主题，您觉得怎么样？', pinyin: 'Xièxie lǎoshī! Xiàzhōu xiǎozǔ zhǎnshì wǒ xiǎng fùzé jièshào měishí zhǔtí, nín juéde zěnmeyàng?', vi: 'Cảm ơn thầy/cô! Tuần sau thuyết trình nhóm em muốn phụ trách chủ đề ẩm thực, thầy/cô thấy ổn không ạ?' }
        ]
      },
      {
        zh: '太标准了！主语、把、宾语、动词加补语“写完”结构一百分！美食主题也超级生动，每天坚持开口聊十分钟，你的口语进步会飞快！',
        pinyin: 'Tài biāozhǔn le! Zhǔyǔ, bǎ, bīnyǔ, dòngcí jiā bǔyǔ "xiěwán" jiégòu yìbǎi fēn! Měishí zhǔtí yě chāojí shēngdòng, měitiān jiānchí kāikǒu liáo shí fēnzhōng, nǐ de kǒuyǔ jìnbù huì fēikuài!',
        vi: 'Quá chuẩn 100 điểm luôn! Cấu trúc Chủ ngữ + 把 + Tân ngữ + Động từ + Bổ ngữ "写完" không chệch chút nào! Chủ đề ẩm thực cũng cực thú vị, mỗi ngày luyện nói 10 phút em sẽ tiến bộ vù vù!',
        en: 'Spot on—100%! Subject + ba + object + verb-complement "xiěwán" is flawless! Keep speaking 10 minutes daily and your fluency will skyrocket!',
        emotion: 'Tự hào • Khích lệ',
        actionNote: 'Gật đầu khen ngợi và ghi điểm cộng',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '谢谢陈老师鼓励！我回家一定认真准备，老师再见！', pinyin: 'Xièxie Chén lǎoshī gǔlì! Wǒ huíjiā yídìng rènzhēn zhǔnbèi, lǎoshī zàijiàn!', vi: 'Em cảm ơn thầy/cô Trần động viên! Về nhà em sẽ chuẩn bị thật kỹ, em chào thầy/cô!' }
        ]
      }
    ]
  },

  office_work: {
    themeId: 'office_work',
    personaName: '林经理',
    personaRole: 'Quản lý dự án',
    avatar: '💼',
    venueZh: '公司八楼会议室',
    venueVi: 'Phòng họp dự án tầng 8',
    missionTitleVi: 'Báo cáo tiến độ, thương lượng ưu tiên & chốt deadline chuyên nghiệp',
    missions: ['Báo cáo tiến độ ngắn gọn có số liệu', 'Xử lý yêu cầu thay đổi gấp từ khách', 'Đề xuất phân chia ưu tiên hợp lý', 'Chốt biên bản & đồng bộ nhóm'],
    opening: {
      zh: '早呀！客户刚才临时发邮件想加两个新图表，但周五就要上线，你看看咱们目前进度来得及吗？',
      pinyin: 'Zǎo ya! Kèhù gāngcái línshí fā yóujiàn xiǎng jiā liǎng ge xīn túbiǎo, dàn zhōuwǔ jiù yào shàngxiàn, nǐ kànkan zánmen mùqián jìndù láidejí ma?',
      vi: 'Chào buổi sáng! Khách hàng vừa bất ngờ gửi mail muốn thêm 2 biểu đồ mới mà thứ Sáu đã phải ra mắt rồi, bạn xem tiến độ hiện tại có kịp không?',
      en: 'Morning! The client just emailed asking for two extra charts before Friday\'s launch—looking at our progress, can we make it?',
      emotion: 'Tập trung • Chuyên nghiệp',
      actionNote: 'Mở laptop chiếu biểu đồ tiến độ dự án'
    },
    quickStarts: [
      { zh: '经理早！核心模块已经完成百分之八十了，建议先保质保量上线主功能，新图表放到下周一迭代！', pinyin: 'Jīnglǐ zǎo! Héxīn mókuài yǐjīng wánchéng bǎifēnzhī bāshí le, jiànyì xiān bǎozhì bǎoliàng shàngxiàn zhǔgōngnéng, xīn túbiǎo fàngdào xiàzhōuyī diédài!', vi: 'Chào sếp! Phần lõi đã xong 80% rồi, em đề xuất ra mắt tính năng chính đúng chất lượng trước, còn 2 biểu đồ mới cập nhật vào thứ Hai tuần sau!' },
      { zh: '如果必须周五一起上，我需要小赵协助接口联调，我们今天把优先级拆清楚！', pinyin: 'Rúguǒ bìxū zhōuwǔ yìqǐ shàng, wǒ xūyào Xiǎozhào xiézhù jiēkǒu liántiáo, wǒmen jīntiān bǎ yōuxiānjí chāi qīngchu!', vi: 'Nếu bắt buộc lên chung thứ Sáu thì em cần Tiểu Triệu hỗ trợ ghép API, hôm nay mình chia rõ thứ tự ưu tiên nhé!' }
    ],
    stages: [
      {
        zh: '你这个思路非常清晰！既能按期交付主功能，又不牺牲质量。麻烦你十分钟后把分期排期发一封书面邮件抄送客户和团队确认，辛苦了！',
        pinyin: 'Nǐ zhège sīlù fēicháng qīngxī! Jì néng ànqī jiāofù zhǔgōngnéng, yòu bù xīshēng zhìliàng. Máfan nǐ shí fēnzhōng hòu bǎ fēnqī páiqī fā yì fēng shūmiàn yóujiàn chāosòng kèhù hé tuánduì quèrèn, xīnkǔ le!',
        vi: 'Tư duy này rõ ràng quá! Vừa giao phần chính đúng hạn lại không giảm chất lượng. Phiền bạn 10 phút nữa gửi email lịch trình chia giai đoạn CC cả khách và nhóm xác nhận nhé, vất vả rồi!',
        en: 'Super clear thinking! Delivering the core on time without sacrificing quality. Please email the phased timeline to the client and team in 10 minutes—thanks!',
        emotion: 'Tin tưởng • Hài lòng',
        actionNote: 'Gật đầu đồng ý và ghi chú chốt kế hoạch',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '收到！我马上整理邮件和会议纪要发给大家，下午茶我请大家喝咖啡提提神！', pinyin: 'Shōudào! Wǒ mǎshàng zhěnglǐ yóujiàn hé huìyì jìyào fā gěi dàjiā, xiàwǔchá wǒ qǐng dàjiā hē kāfēi títíshén!', vi: 'Em rõ ạ! Em soạn ngay email và biên bản gửi mọi người, chiều em mời cả nhóm cà phê cho tỉnh táo!' }
        ]
      }
    ]
  },

  hospital_health: {
    themeId: 'hospital_health',
    personaName: '王医生',
    personaRole: 'Bác sĩ trực khoa Nội',
    avatar: '🏥',
    venueZh: '医院内科三号诊室',
    venueVi: 'Phòng khám nội số 3',
    missionTitleVi: 'Mô tả triệu chứng, khai báo dị ứng thuốc & hỏi cách uống thuốc chuẩn xác',
    missions: ['Mô tả rõ triệu chứng & thời gian bị', 'Báo tiền sử dị ứng thuốc (rất quan trọng!)', 'Hỏi liều lượng & uống trước/sau ăn', 'Ghi nhớ lịch nghỉ ngơi và tái khám'],
    opening: {
      zh: '您好请坐！今天哪里不太舒服呀？这种症状大概持续几天了，有没有量过体温？',
      pinyin: 'Nínhǎo qǐng zuò! Jīntiān nǎlǐ bútài shūfu ya? Zhè zhǒng zhèngzhuàng dàgài chíxù jǐtiān le, yǒu méiyǒu liángguò tǐwēn?',
      vi: 'Chào bạn mời ngồi! Hôm nay trong người khó chịu ở đâu vậy? Triệu chứng này kéo dài mấy hôm rồi, bạn đã cặp nhiệt độ chưa?',
      en: 'Hello, please have a seat! Where are you feeling unwell today? How long has this lasted, and have you checked your temperature?',
      emotion: 'Ân cần • Trấn an',
      actionNote: 'Cầm ống nghe mỉm cười nhẹ nhàng hỏi bệnh'
    },
    quickStarts: [
      { zh: '医生您好，我昨天开始喉咙痛还有点低烧，体温三十七度八，稍微咳嗽。', pinyin: 'Yīshēng nínhǎo, wǒ zuótiān kāishǐ hóulóng tòng háiyǒu diǎn dīshāo, tǐwēn sānshíqī dù bā, shāowēi késou.', vi: 'Chào bác sĩ, từ hôm qua em đau họng kèm sốt nhẹ 37,8 độ và hơi ho ạ.' },
      { zh: '我这几天有点头晕胃不舒服，对了医生，我对青霉素过敏！', pinyin: 'Wǒ zhè jǐtiān yǒudiǎn tóuyūn wèi bù shūfu, duìle yīshēng, wǒ duì qīngméisù guòmǐn!', vi: 'Mấy hôm nay em hơi chóng mặt khó chịu dạ dày, à bác sĩ ơi em bị dị ứng Penicillin ạ!' }
    ],
    stages: [
      {
        zh: '听肺音很干净，只是普通病毒性感冒引起的咽喉发炎，别担心！幸好您提前告诉我青霉素过敏，我换温和的对症药，请问您现在有在吃其他药吗？',
        pinyin: 'Tīng fèiyīn hěn gānjìng, zhǐshì pǔtōng bìngdúxìng gǎnmào yǐnqǐ de yānhóu fāyán, bié dānxīn! Xìnghǎo nín tíqián gàosu wǒ qīngméisù guòmǐn, wǒ huàn wēnhé de duìzhèngyào, qǐngwèn nín xiànzài yǒu zài chī qítā yào ma?',
        vi: 'Nghe phổi rất trong, chỉ là viêm họng do cảm lạnh thông thường thôi đừng lo nhé! May bạn báo trước dị ứng Penicillin, tôi kê thuốc dịu nhẹ đúng triệu chứng, hiện bạn có uống thêm thuốc nào khác không?',
        en: 'Your lungs sound clear—just mild throat inflammation from a common cold, nothing to worry about! Good thing you mentioned the penicillin allergy; are you taking any other medication?',
        emotion: 'Điềm tĩnh • Chuyên môn',
        actionNote: 'Ghi chú dị ứng màu đỏ vào bệnh án điện tử',
        quickReplies: [
          { zh: '没有吃其他药！请问这药是一天几次、饭前还是饭后吃呀？', pinyin: 'Méiyǒu chī qítā yào! Qǐngwèn zhè yào shì yìtiān jǐ cì, fànqián háishì fànhòu chī ya?', vi: 'Em không uống thuốc nào khác ạ! Thuốc này uống ngày mấy lần, trước hay sau ăn bác sĩ ơi?' },
          { zh: '请问饮食上需要注意什么？如果三天还没退烧要来复查吗？', pinyin: 'Qǐngwèn yǐnshí shàng xūyào zhùyì shénme? Rúguǒ sāntiān hái méi tuìshāo yào lái fùchá ma?', vi: 'Ăn uống cần kiêng gì không ạ? Nếu 3 hôm chưa hạ sốt thì quay lại tái khám phải không bác sĩ?' }
        ]
      },
      {
        zh: '一天三次，每次两粒，一定要饭后用温水送服！这两天饮食清淡少吃辛辣冰冷，多喝温水早点睡，如果三天后还反复发烧随时来复查，祝您早日康复！',
        pinyin: 'Yìtiān sāncì, měicì liǎng lì, yídìng yào fànhòu yòng wēnshuǐ sòngfú! Zhè liǎngtiān yǐnshí qīngdàn shǎochī xīnlà bīnglěng, duō hē wēnshuǐ zǎodiǎn shuì, rúguǒ sāntiān hòu hái fǎnfù fāshāo suíshí lái fùchá, zhù nín zǎorì kāngfù!',
        vi: 'Ngày 3 lần, mỗi lần 2 viên, nhớ uống với nước ấm sau ăn nhé! Hai hôm nay ăn thanh đạm, tránh cay và đồ lạnh, uống nhiều nước ấm ngủ sớm, nếu sau 3 ngày còn sốt lại cứ qua tái khám, chúc bạn mau khỏe!',
        en: 'Three times a day, two pills each after meals with warm water! Eat light, avoid spicy/iced food, rest well, and come back if fever persists after 3 days. Wishing you a speedy recovery!',
        emotion: 'Tận tâm • Ấm áp',
        actionNote: 'In đơn thuốc và khoanh rõ liều dùng trên giấy',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '都记清楚啦，非常感谢王医生！我这就去药房取药，再见！', pinyin: 'Dōu jì qīngchu la, fēicháng gǎnxiè Wáng yīshēng! Wǒ zhè jiù qù yàofáng qǔyào, zàijiàn!', vi: 'Em nhớ rõ hết rồi, cảm ơn bác sĩ Vương nhiều ạ! Em ra quầy thuốc lấy ngay đây, chào bác sĩ!' }
        ]
      }
    ]
  },

  bank_payment: {
    themeId: 'bank_payment',
    personaName: '郑专员',
    personaRole: 'Giao dịch viên ngân hàng',
    avatar: '🏦',
    venueZh: '银行营业厅三号窗口',
    venueVi: 'Quầy giao dịch số 3 ngân hàng',
    missionTitleVi: 'Mở thẻ, chỉnh hạn mức QR, gửi bưu kiện & xử lý an toàn tài chính',
    missions: ['Nêu rõ nghiệp vụ cần làm tại quầy', 'Xuất trình giấy tờ & xác minh chính chủ', 'Nắm quy tắc bảo mật OTP tuyệt đối', 'Nhận biên lai an tâm ra về'],
    opening: {
      zh: '您好，欢迎来到三号窗口！请问今天需要办理开卡、调整扫码额度还是跨境汇款业务呢？',
      pinyin: 'Nínhǎo, huānyíng láidào sānhào chuāngkǒu! Qǐngwèn jīntiān xūyào bànlǐ kāikǎ, tiáozhěng sǎomǎ édù háishì kuàjìng huìkuǎn yèwù ne?',
      vi: 'Xin chào mừng quý khách đến quầy số 3! Hôm nay mình cần mở thẻ, chỉnh hạn mức quét mã QR hay chuyển tiền quốc tế ạ?',
      en: 'Welcome to Counter 3! Would you like to open a card, adjust your QR payment limit, or send an international transfer today?',
      emotion: 'Lịch sự • Đáng tin cậy',
      actionNote: 'Mời bạn ngồi xuống ghế trước quầy giao dịch'
    },
    quickStarts: [
      { zh: '你好，我想把手机扫码支付额度调高一点，顺便开通短信提醒！', pinyin: 'Nǐhǎo, wǒ xiǎng bǎ shǒujī sǎomǎ zhīfù édù tiáogāo yìdiǎn, shùnbiàn kāitōng duǎnxìn tíxǐng!', vi: 'Chào bạn, mình muốn tăng hạn mức thanh toán quét mã QR một chút và bật tin nhắn báo biến động số dư!' },
      { zh: '不好意思我的银行卡不小心丢了，想赶紧办理挂失补卡！', pinyin: 'Bùhǎoyìsi wǒ de yínhángkǎ bù xiǎoxīn diū le, xiǎng gǎnjǐn bànlǐ guàshī bǔkǎ!', vi: 'Ngại quá mình lỡ làm rơi thẻ ngân hàng, muốn báo khóa thẻ và làm lại thẻ ngay ạ!' }
    ],
    stages: [
      {
        zh: '没问题，请您出示身份证原件并在屏幕上输入密码验证一下。提醒您，任何自称客服要验证码或点陌生链接的都是诈骗，千万别信哦！',
        pinyin: 'Méiwèntí, qǐng nín chūshì shēnfènzhèng yuánjiàn bìng zài píngmù shàng shūrù mìmǎ yànzhèng yíxià. Tíxǐng nín, rènhé zìchēng kèfú yào yànzhèngmǎ huò diǎn mòshēng liànjiē de dōu shì zhàpiàn, qiānwàn bié xìn o!',
        vi: 'Được ngay ạ, mời bạn đưa giấy tờ tùy thân bản gốc và bấm mật khẩu xác nhận trên màn hình. Nhắc nhỏ là ai tự xưng CSKH hỏi mã OTP hay gửi link lạ đều là lừa đảo, tuyệt đối đừng tin nhé!',
        en: 'Sure! Please show your original ID and verify your PIN on the keypad. Reminder: anyone asking for OTP codes or sending unknown links is a scammer—never share!',
        emotion: 'Cẩn trọng • Bảo mật cao',
        actionNote: 'Kiểm tra hồ sơ và bấm xác nhận bảo mật trên hệ thống',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '明白，验证码绝不告诉任何人！业务都办好啦，谢谢您耐心帮忙！', pinyin: 'Míngbai, yànzhèngmǎ jué bù gàosu rènhé rén! Yèwù dōu bànhǎo la, xièxie nín nàixīn bāngmáng!', vi: 'Mình hiểu rồi, mã OTP tuyệt đối không nói ai! Giao dịch xong rồi, cảm ơn bạn nhiều nhé!' }
        ]
      }
    ]
  },

  housing_neighbors: {
    themeId: 'housing_neighbors',
    personaName: '房东阿姨',
    personaRole: 'Cô chủ nhà thân thiện',
    avatar: '🏠',
    venueZh: '六楼阳光一居室客厅',
    venueVi: 'Phòng khách căn hộ tầng 6',
    missionTitleVi: 'Xem nhà thuê, hỏi điện nước, báo sửa ống nước & giữ hòa khí hàng xóm',
    missions: ['Hỏi rõ tiền thuê, tiền cọc & điện nước', 'Báo sửa thiết bị hỏng minh bạch', 'Thống nhất nội quy yên tĩnh sau 22h', 'Chốt hợp đồng hoặc cảm ơn ấm áp'],
    opening: {
      zh: '小吴来啦快进屋坐！这间朝南一居室采光特别好，家电全齐，你随便转转看看，有什么关于房租、水电或者维修的问题尽管问阿姨！',
      pinyin: 'Xiǎowú lái la kuài jìnwū zuò! Zhè jiān cháonán yījūshì cǎiguāng tèbié hǎo, jiādiàn quánqí, nǐ suíbiàn zhuànzhuan kànkan, yǒu shénme guānyú fángzū, shuǐdiàn huòzhě wéixiū de wèntí jǐnguǎn wèn āyí!',
      vi: 'Tiểu Ngô tới rồi vào nhà ngồi đi cháu! Căn hộ hướng Nam này sáng thoáng lắm, đủ hết đồ điện, cháu cứ đi xem tự nhiên, có gì thắc mắc về tiền thuê, điện nước hay sửa chữa cứ hỏi cô nhé!',
      en: 'Come on in! This south-facing studio gets great sunlight and comes fully furnished—feel free to look around and ask anything about rent, utilities, or repairs!',
      emotion: 'Thân thiện • Cởi mở',
      actionNote: 'Mở rèm cửa sổ đón nắng vàng tràn vào phòng'
    },
    quickStarts: [
      { zh: '阿姨房子真干净！请问水电费和物业费怎么算？押金是押一付三吗？', pinyin: 'Āyí fángzi zhēn gānjìng! Qǐngwèn shuǐdiànfèi hé wùyèfèi zěnme suàn? Yājīn shì yāyī fùsān ma?', vi: 'Nhà cô sạch đẹp quá! Cho cháu hỏi tiền điện nước với phí quản lý tính sao ạ? Tiền cọc là cọc 1 đóng 3 phải không cô?' },
      { zh: '阿姨，厨房水槽下面好像有点滴水，能不能让物业师傅来看看呀？', pinyin: 'Āyí, chúfáng shuǐcáo xiàmiàn hǎoxiàng yǒudiǎn dīshuǐ, néng bù néng ràng wùyè shīfu lái kànkan ya?', vi: 'Cô ơi dưới bồn rửa bếp hình như hơi rỉ nước, nhờ chú kỹ thuật chung cư qua xem giúp được không ạ?' }
    ],
    stages: [
      {
        zh: '水电完全按民用表读数透明交，物业费阿姨包了！水槽垫圈我马上叫物业半小时内上门免费换新的，咱们一起拍个表底数留底最放心！',
        pinyin: 'Shuǐdiàn wánquán àn mínyòngbiǎo dúshù tòumíng jiāo, wùyèfèi āyí bāo le! Shuǐcáo diànquān wǒ mǎshàng jiào wùyè bàn xiǎoshí nèi shàngmén miǎnfèi huàn xīn de, zánmen yìqǐ pāi ge biǎodǐshù liúdǐ zuì fàngxīn!',
        vi: 'Điện nước đóng minh bạch đúng giá dân theo đồng hồ, phí quản lý cô chịu cho! Gioăng bồn rửa cô gọi kỹ thuật lên thay mới miễn phí trong nửa tiếng ngay, hai cô cháu mình chụp lại số đồng hồ làm chuẩn nhé!',
        en: 'Utilities are transparent at residential meter rates, and I cover management fees! I will call maintenance to replace the sink seal free within 30 minutes—let us photograph the meters together!',
        emotion: 'Sòng phẳng • Đáng mến',
        actionNote: 'Cầm sổ bàn giao cùng bạn kiểm tra điện nước',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '遇到阿姨这么爽快的房东太幸运了！我平时也一定爱护房子、晚上保持安静！', pinyin: 'Yùdào āyí zhème shuǎngkuai de fángdōng tài xìngyùn le! Wǒ píngshí yě yídìng àihù fángzi, wǎnshang bǎochí ānjìng!', vi: 'Gặp cô chủ nhà xởi lởi như cô may mắn quá! Cháu ở cũng nhất định giữ gìn nhà sạch sẽ và yên tĩnh buổi tối ạ!' }
        ]
      }
    ]
  },

  family_home: {
    themeId: 'family_home',
    personaName: '妈妈',
    personaRole: 'Mẹ hiền ấm áp',
    avatar: '👩',
    venueZh: '温馨的家庭晚餐桌',
    venueVi: 'Bàn ăn tối ấm áp gia đình',
    missionTitleVi: 'Trò chuyện ấm áp với bố mẹ: chuyện trường lớp, nấu ăn & kế hoạch cuối tuần',
    missions: ['Kể chuyện vui hôm nay ở trường/lớp', 'Bàn kế hoạch làm bài & xem hoạt hình', 'Phụ giúp bố mẹ việc nhà', 'Nói lời yêu thương gắn kết gia đình'],
    opening: {
      zh: '宝贝回来啦！先去洗洗手准备吃晚饭，今天做了你最爱吃的番茄炒蛋和排骨汤。今天在学校过得开心吗？',
      pinyin: 'Bǎobèi huílái la! Xiān qù xǐxi shǒu zhǔnbèi chī wǎnfàn, jīntiān zuò le nǐ zuì ài chī de fānqié chǎodàn hé páigǔtāng. Jīntiān zài xuéxiào guò de kāixīn ma?',
      vi: 'Con yêu về rồi à! Vào rửa tay rồi ăn cơm tối nha, hôm nay mẹ nấu trứng xào cà chua với canh sườn con thích nhất đấy. Hôm nay ở trường con có vui không?',
      en: 'Welcome home sweetheart! Wash your hands for dinner—I made your favorite tomato scrambled eggs and pork rib soup. How was school today?',
      emotion: 'Yêu thương • Ấm áp',
      actionNote: 'Bưng bát canh nóng nghi ngút khói đặt lên bàn ăn'
    },
    quickStarts: [
      { zh: '妈妈辛苦啦，好香呀！今天我在学校中文口语得了小红花，晚上吃完饭我帮您洗碗！', pinyin: 'Māma xīnkǔ la, hǎo xiāng ya! Jīntiān wǒ zài xuéxiào Zhōngwén kǒuyǔ dé le xiǎohónghuā, wǎnshang chīwán fàn wǒ bāng nín xǐwǎn!', vi: 'Mẹ vất vả rồi, thơm quá đi! Hôm nay ở trường con nói tiếng Trung được hoa điểm tốt, tối ăn xong con phụ mẹ rửa bát nhé!' },
      { zh: '妈，这周末天气预报说大晴天，咱们全家去公园野餐好不好呀？', pinyin: 'Mā, zhè zhōumò tiānqì yùbào shuō dàqíngtiān, zánmen quánjiā qù gōngyuán yěcān hǎo bu hǎo ya?', vi: 'Mẹ ơi cuối tuần dự báo nắng đẹp lắm, cả nhà mình đi công viên dã ngoại nhé mẹ?' }
    ],
    stages: [
      {
        zh: '哇，太棒啦！妈妈为你骄傲！周末去公园野餐完全赞成，咱们先约定好把作业认真写完，周六上午一起准备水果三明治，全家高高兴兴出发！',
        pinyin: 'Wa, tài bàng la! Māma wèi nǐ jiāoào! Zhōumò qù gōngyuán yěcān wánquán zànchéng, zánmen xiān yuēdìnghǎo bǎ zuòyè rènzhēn xiěwán, zhōuliù shàngwǔ yìqǐ zhǔnbèi shuǐguǒ sānmíngzhì, quánjiā gāogāoxìngxìng chūfā!',
        vi: 'Woa giỏi quá! Mẹ tự hào về con lắm! Cuối tuần đi dã ngoại công viên mẹ tán thành hai tay, mình giao kèo làm xong bài cẩn thận trước rồi sáng thứ Bảy cùng làm bánh kẹp trái cây cả nhà đi chơi nhé!',
        en: 'Wow, I am so proud of you! Totally yes to the weekend park picnic—let us finish homework neatly first, then make fruit sandwiches together Saturday morning!',
        emotion: 'Tự hào • Hạnh phúc',
        actionNote: 'Xoa đầu con cười rạng rỡ gắp thức ăn vào bát',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '拉钩约定！我吃完饭马上写作业，爱您妈妈！', pinyin: 'Lāgōu yuēdìng! Wǒ chīwán fàn mǎshàng xiě zuòyè, ài nín māma!', vi: 'Ngoéo tay hứa luôn! Ăn xong con làm bài tập ngay, con yêu mẹ nhiều!' }
        ]
      }
    ]
  },

  friends_social: {
    themeId: 'friends_social',
    personaName: '阿凯',
    personaRole: 'Người bạn thân năng động',
    avatar: '🤝',
    venueZh: '街角文艺咖啡馆',
    venueVi: 'Quán cà phê hẹn gặp bạn thân',
    missionTitleVi: 'Rủ bạn đi chơi, hẹn phim, chia hóa đơn AA & tâm sự sẻ chia',
    missions: ['Hỏi thăm dạo này & chốt lịch hẹn', 'Thống nhất địa điểm hợp ý cả nhóm', 'Trao đổi sòng phẳng vui vẻ', 'Động viên & hẹn lần gặp tới'],
    opening: {
      zh: '好久不见呀！快坐快坐，听说那部口碑爆棚的新电影周末上映，你这周六下午有空一起去看顺便吃火锅吗？',
      pinyin: 'Hǎojiǔ bújiàn ya! Kuài zuò kuài zuò, tīngshuō nà bù kǒubēi bàopéng de xīn diànyǐng zhōumò shàngyìng, nǐ zhè zhōuliù xiàwǔ yǒukòng yìqǐ qù kàn shùnbiàn chī huǒguō ma?',
      vi: 'Lâu lắm không gặp! Ngồi đi ngồi đi, nghe nói bộ phim mới siêu hay cuối tuần này chiếu rồi, chiều thứ Bảy cậu rảnh đi xem rồi ăn lẩu luôn không?',
      en: 'Long time no see! Sit down—that super-hyped new movie drops this weekend. Are you free Saturday afternoon for the movie and hotpot?',
      emotion: 'Hào hứng • Thân mật',
      actionNote: 'Vẫy tay gọi bạn từ bàn góc cửa sổ'
    },
    quickStarts: [
      { zh: '太巧了我也正想看呢！周六下午三点那场怎么样？电影票我先抢，一会儿咱们AA！', pinyin: 'Tài qiǎo le wǒ yě zhèng xiǎng kàn ne! Zhōuliù xiàwǔ sāndiǎn nà chǎng zěnmeyàng? Diànyǐngpiào wǒ xiān qiǎng, yíhuìr zánmen AA!', vi: 'Trùng hợp quá mình cũng đang định xem! Suất 3 giờ chiều thứ Bảy ổn không? Vé mình đặt trước rồi tụi mình chia đều AA nhé!' },
      { zh: '周六下午我有点事，改成周日上午看早场再吃早茶行不行呀？', pinyin: 'Zhōuliù xiàwǔ wǒ yǒudiǎn shì, gǎichéng zhōurì shàngwǔ kàn zǎochǎng zài chī zǎochá xíng bu xíng ya?', vi: 'Chiều thứ Bảy mình bận chút việc, đổi sang sáng Chủ Nhật xem suất sớm rồi ăn dimsum được không?' }
    ],
    stages: [
      {
        zh: '完全没问题，就这么愉快的定下啦！对了，最近看你朋友圈忙得连轴转，工作学习压力大别硬扛，随时找我出来散步聊天解压！',
        pinyin: 'Wánquán méiwèntí, jiù zhème yúkuài de dìngxià la! Duìle, zuìjìn kàn nǐ péngyouquān máng de liánzhóuzhuàn, gōngzuò xuéxí yālì dà bié yìngkáng, suíshí zhǎo wǒ chūlái sànbù liáotiān jiěyā!',
        vi: 'Ok chốt kèo vui vẻ luôn! À dạo này thấy cậu bận tối mắt tối mũi, công việc học hành áp lực thì đừng chịu một mình nhé, lúc nào mệt cứ gọi mình đi dạo tâm sự xả stress!',
        en: 'Sounds like a plan—locked in! By the way, I saw you have been super busy lately—don\'t bottle up stress, call me anytime for a walk and chat!',
        emotion: 'Chân thành • Quan tâm',
        actionNote: 'Cụng ly cà phê vui vẻ cùng bạn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '有你这个铁哥们真好！那周末见，不见不散！', pinyin: 'Yǒu nǐ zhège tiěgēmen zhēn hǎo! Nà zhōumò jiàn, bújiàn búsàn!', vi: 'Có đứa bạn thân như cậu thật tuyệt! Hẹn cuối tuần gặp nhé, không gặp không về!' }
        ]
      }
    ]
  },

  sports_fitness: {
    themeId: 'sports_fitness',
    personaName: '周教练',
    personaRole: 'Huấn luyện viên thể thao',
    avatar: '🏋️',
    venueZh: '阳光健身与运动馆',
    venueVi: 'Phòng tập gym & sân thể thao',
    missionTitleVi: 'Khởi động đúng cách, chỉnh tư thế an toàn & đặt lịch tập luyện',
    missions: ['Nêu mục tiêu tập luyện của bản thân', 'Hỏi kỹ thuật tránh chấn thương', 'Thống nhất lịch giãn cơ & uống nước', 'Hoàn thành buổi tập tràn năng lượng'],
    opening: {
      zh: '嗨，欢迎来运动！今天想练有氧跑步、羽毛球还是核心力量训练？练之前咱们先做五分钟动态热身吧！',
      pinyin: 'Hāi, huānyíng lái yùndòng! Jīntiān xiǎng liàn yǒuyǎng pǎobù, yǔmáoqiú háishì héxīn lìliàng xùnliàn? Liàn zhīqián zánmen xiān zuò wǔ fēnzhōng dòngtài rèshēn ba!',
      vi: 'Chào bạn đến tập luyện! Hôm nay muốn tập chạy cardio, cầu lông hay tăng sức mạnh cơ lõi? Trước khi tập mình khởi động động 5 phút đã nhé!',
      en: 'Hey, welcome! Cardio running, badminton, or core strength today? Let us start with a 5-minute dynamic warmup!',
      emotion: 'Năng lượng • Cổ vũ',
      actionNote: 'Cầm chai nước thể thao ra hiệu bắt đầu khởi động'
    },
    quickStarts: [
      { zh: '教练好！我平时久坐腰酸，想学标准深蹲和拉伸动作，保护膝盖！', pinyin: 'Jiàoliàn hǎo! Wǒ píngshí jiǔzuò yāosuān, xiǎng xué biāozhǔn shēndūn hé lāshēn dòngzuò, bǎohù xīgài!', vi: 'Chào HLV! Em ngồi nhiều hay mỏi lưng, muốn học squat chuẩn với giãn cơ cho an toàn đầu gối ạ!' },
      { zh: '我想约周六早上的羽毛球双打场地，顺便请教发球技巧！', pinyin: 'Wǒ xiǎng yuē zhōuliù zǎoshang de yǔmáoqiú shuāngdǎ chǎngdì, shùnbiàn qǐngjiào fāqiú jìqiǎo!', vi: 'Em muốn đặt sân cầu lông đánh đôi sáng thứ Bảy và học thêm kỹ thuật giao cầu ạ!' }
    ],
    stages: [
      {
        zh: '目标太清楚了！深蹲记住两点：膝盖顺着脚尖方向、背部挺直慢慢呼吸，先轻重量把动作做标准。练完别马上喝冰水吹冷风，拉伸十分钟明天腿就不酸！',
        pinyin: 'Mùbiāo tài qīngchu le! Shēndūn jìzhù liǎng diǎn: xīgài shùnzhe jiǎojiān fāngxiàng, bèibù tǐngzhí mànman hūxī, xiān qīng zhòngliàng bǎ dòngzuò zuò biāozhǔn. Liànwán bié mǎshàng hē bīngshuǐ chuī lěngfēng, lāshēn shí fēnzhōng míngtiān tuǐ jiù bù suān!',
        vi: 'Mục tiêu rõ ràng lắm! Squat nhớ 2 điểm: đầu gối hướng theo mũi chân, lưng thẳng thở đều, làm chuẩn tư thế trước rồi mới tăng mức. Tập xong đừng uống nước đá ngay, giãn cơ 10 phút mai không bị đau mỏi!',
        en: 'Clear goal! For squats: align knees with toes, keep your back straight, breathe steadily. After training, skip iced water and stretch 10 minutes so you are not sore tomorrow!',
        emotion: 'Chuyên nghiệp • Tích cực',
        actionNote: 'Làm mẫu tư thế squat chuẩn trước gương',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '明白！跟着教练练浑身充满活力，谢谢周教练，下周见！', pinyin: 'Míngbai! Gēnzhe jiàoliàn liàn húnshēn chōngmǎn huólì, xièxie Zhōu jiàoliàn, xiàzhōu jiàn!', vi: 'Em nhớ rồi! Tập cùng HLV thấy người tràn đầy năng lượng hẳn, cảm ơn HLV Chu, hẹn tuần sau!' }
        ]
      }
    ]
  },

  tech_internet: {
    themeId: 'tech_internet',
    personaName: '刘工',
    personaRole: 'Kỹ sư bảo hành & công nghệ',
    avatar: '💻',
    venueZh: '官方数码售后服务中心',
    venueVi: 'Trung tâm bảo hành công nghệ chính hãng',
    missionTitleVi: 'Mô tả lỗi điện thoại/WiFi, sao lưu dữ liệu & hỏi giá sửa chính hãng',
    missions: ['Mô tả lỗi thiết bị cụ thể', 'Hỏi bảo hành & linh kiện chính hãng', 'Xác nhận sao lưu dữ liệu an toàn', 'Kiểm tra máy chạy mượt & nhận phiếu'],
    opening: {
      zh: '您好，欢迎来到官方售后中心！请问您的手机、电脑或者路由器遇到了什么问题？咱们先免费检测一下！',
      pinyin: 'Nínhǎo, huānyíng láidào guānfāng shòuhòu zhōngxīn! Qǐngwèn nín de shǒujī, diànnǎo huòzhě lùyóuqì yùdào le shénme wèntí? Zánmen xiān miǎnfèi jiǎncè yíxià!',
      vi: 'Chào bạn đến trung tâm bảo hành chính hãng! Điện thoại, máy tính hay cục phát WiFi nhà bạn đang gặp lỗi gì thế? Để mình kiểm tra miễn phí trước nhé!',
      en: 'Welcome to the Official Service Center! What issue are you having with your phone, laptop, or router? Let us run a free diagnostic first!',
      emotion: 'Chuyên môn • Tận tình',
      actionNote: 'Đặt máy lên bàn chống tĩnh điện và bật thiết bị đo'
    },
    quickStarts: [
      { zh: '你好，我手机屏幕摔裂了电池也掉电很快，请问换原装配件多少钱、多久修好？', pinyin: 'Nǐhǎo, wǒ shǒujī píngmù shuāiliè le diànchí yě diàodiàn hěn kuài, qǐngwèn huàn yuánzhuāng pèijiàn duōshao qián, duōjiǔ xiūhǎo?', vi: 'Chào bạn, điện thoại mình bị nứt màn hình với pin tụt nhanh lắm, thay đồ chính hãng hết bao nhiêu và mất bao lâu ạ?' },
      { zh: '维修前里面的照片会丢吗？我先备份一下云端数据再交给你吧！', pinyin: 'Wéixiū qián lǐmiàn de zhàopiàn huì diū ma? Wǒ xiān bèifèn yíxià yúnduān shùjù zài jiāo gěi nǐ ba!', vi: 'Trước khi sửa ảnh trong máy có bị mất không? Để mình sao lưu lên đám mây trước rồi đưa bạn nhé!' }
    ],
    stages: [
      {
        zh: '您太有安全意识了！先云端备份好最稳妥。检测结果只是外屏和电池老化，更换官方原装件一共三百二，一小时就能修好并享半年质保！',
        pinyin: 'Nín tài yǒu ānquán yìshi le! Xiān yúnduān bèifèn hǎo zuì wěntuǒ. Jiǎncè jiéguǒ zhǐshì wàipíng hé diànchí lǎohuà, gēnghuàn guānfāng yuánzhuāngjiàn yígòng sānbǎi èr, yì xiǎoshí jiù néng xiūhǎo bìng xiǎng bànnián zhìbǎo!',
        vi: 'Bạn cẩn thận quá chuẩn luôn! Sao lưu đám mây trước là yên tâm nhất. Máy chỉ nứt kính ngoài và chai pin, thay linh kiện chính hãng tổng 320 tệ, sửa xong trong 1 tiếng có bảo hành 6 tháng ạ!',
        en: 'Great security habit! Cloud backup first is best. Diagnostics show only outer glass and battery wear—genuine replacement is 320 yuan, ready in 1 hour with a 6-month warranty!',
        emotion: 'Minh bạch • Nhanh gọn',
        actionNote: 'In phiếu tiếp nhận kèm mã bảo hành chính hãng',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '一小时就能好太快了！照片已备份好，辛苦刘工帮忙处理，谢谢！', pinyin: 'Yì xiǎoshí jiù néng hǎo tài kuài le! Zhàopiàn yǐ bèifèn hǎo, xīnkǔ Liúgōng bāngmáng chǔlǐ, xièxie!', vi: '1 tiếng xong nhanh quá! Ảnh mình sao lưu rồi, nhờ kỹ sư Lưu xử lý giúp, cảm ơn nhiều!' }
        ]
      }
    ]
  },

  weather_nature: {
    themeId: 'weather_nature',
    personaName: '小雅',
    personaRole: 'Bạn đồng hành dã ngoại',
    avatar: '🌤️',
    venueZh: '公园银杏大道与观景亭',
    venueVi: 'Công viên lá vàng lúc chuyển mùa',
    missionTitleVi: 'Hỏi thời tiết, ứng biến khi mưa bất chợt & giữ thiên nhiên xanh sạch',
    missions: ['Nhận xét thời tiết & nhiệt độ hôm nay', 'Linh hoạt đổi kế hoạch khi trời mưa/gió', 'Nhắc mặc ấm / che ô chu đáo', 'Nhắc nhở bảo vệ môi trường xanh'],
    opening: {
      zh: '天哪，刚才还出太阳呢，你看天边突然飘来大片乌云，好像马上要下阵雨了！你带晴雨伞和薄外套了吗？',
      pinyin: 'Tiānna, gāngcái hái chū tàiyáng ne, nǐ kàn tiānbiān tūrán piāolái dàpiàn wūyún, hǎoxiàng mǎshàng yào xià zhènyǔ le! Nǐ dài qíngyǔsǎn hé báo wàitào le ma?',
      vi: 'Trời ơi lúc nãy còn nắng mà nhìn đằng kia mây đen kéo tới rồi, sắp đổ mưa rào mất! Cậu có mang ô với áo khoác mỏng không?',
      en: 'Whoa, it was sunny a minute ago and now dark clouds are rolling in—looks like a sudden shower! Did you bring an umbrella and light jacket?',
      emotion: 'Ngạc nhiên • Quan tâm',
      actionNote: 'Ngước nhìn bầu trời rồi mở ứng dụng radar thời tiết'
    },
    quickStarts: [
      { zh: '幸好我包里带了折叠伞！咱们先去前面咖啡亭避避雨，顺便等雨停看彩虹！', pinyin: 'Xìnghǎo wǒ bāolǐ dài le zhédiésǎn! Zánmen xiān qù qiánmiàn kāfēitíng bìbi yǔ, shùnbiàn děng yǔtíng kàn cǎihóng!', vi: 'May quá trong túi mình có ô gấp! Tụi mình vào chòi cà phê phía trước trú mưa, tiện đợi tạnh ngắm cầu vồng luôn!' },
      { zh: '我查了天气预报，阵雨只下二十分钟，降温三度，你快把围巾戴上别感冒！', pinyin: 'Wǒ chá le tiānqì yùbào, zhènyǔ zhǐ xià èrshí fēnzhōng, jiàngwēn sāndù, nǐ kuài bǎ wéijīn dàishàng bié gǎnmào!', vi: 'Mình xem dự báo mưa rào chỉ 20 phút thôi, giảm 3 độ đấy, cậu quàng khăn vào kẻo cảm lạnh!' }
    ],
    stages: [
      {
        zh: '跟你出门太省心啦！雨停后空气肯定特别清新，一会儿野餐结束咱们记得把垃圾全装袋带走，一起保护这片漂亮草坪！',
        pinyin: 'Gēn nǐ chūmén tài shěngxīn la! Yǔtíng hòu kōngqì kěndìng tèbié qīngxīn, yíhuìr yěcān jiéshù zánmen jìde bǎ lājī quán zhuāngdài dàizǒu, yìqǐ bǎohù zhè piàn piàoliang cǎopíng!',
        vi: 'Đi chơi cùng cậu yên tâm hết sức! Tạnh mưa không khí chắc chắn trong lành lắm, lát dã ngoại xong tụi mình nhớ gom sạch rác mang đi giữ gìn bãi cỏ xanh đẹp này nhé!',
        en: 'Going out with you is so stress-free! The air will be super fresh after the rain—let us pack out all our trash afterwards to keep this lawn pristine!',
        emotion: 'Vui vẻ • Yêu thiên nhiên',
        actionNote: 'Cười tươi chia sẻ chiếc ô đi về phía mái hiên',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '必须的！无痕露营人人有责，走，去喝杯热茶等雨停！', pinyin: 'Bìxū de! Wúhén lùyíng rénrén yǒuzé, zǒu, qù hē bēi rèchá děng yǔtíng!', vi: 'Chắc chắn rồi! Dã ngoại không rác thải là trách nhiệm chung, đi uống trà nóng đợi tạnh mưa nào!' }
        ]
      }
    ]
  },

  emergency_help: {
    themeId: 'emergency_help',
    personaName: '陈警官',
    personaRole: 'Nhân viên hỗ trợ khẩn cấp & an ninh',
    avatar: '🆘',
    venueZh: '商场一楼广播服务与应急站',
    venueVi: 'Quầy hỗ trợ khẩn cấp & tìm đồ thất lạc',
    missionTitleVi: 'Bình tĩnh trình báo lạc người thân, rơi ví/điện thoại & xử lý khẩn cấp',
    missions: ['Giữ bình tĩnh nêu rõ sự việc khẩn', 'Cung cấp đặc điểm nhận dạng & vị trí', 'Để lại số điện thoại liên hệ nhanh', 'Nhận lại đồ/gặp lại người thân an toàn'],
    opening: {
      zh: '您好别慌！深呼吸慢慢说，请问您是丢了重要物品、和家人走散，还是需要紧急医疗协助？我们立刻帮您处理！',
      pinyin: 'Nínhǎo bié huāng! Shēnhūxī mànman shuō, qǐngwèn nín shì diū le zhòngyào wùpǐn, hé jiārén zǒusàn, háishì xūyào jǐnjí yīliáo xiézhù? Wǒmen lìkè bāng nín chǔlǐ!',
      vi: 'Chào bạn đừng hoảng nhé! Hít thở sâu nói chậm thôi, bạn bị rơi đồ quan trọng, lạc người thân hay cần hỗ trợ y tế khẩn cấp? Tụi mình xử lý ngay lập tức!',
      en: 'Stay calm! Take a deep breath—did you lose an important item, get separated from family, or need medical help? We will act right away!',
      emotion: 'Vững vàng • Khẩn trương',
      actionNote: 'Bật bộ đàm và mở sổ ghi nhận thông tin khẩn cấp'
    },
    quickStarts: [
      { zh: '您好，我刚才在二楼书店不小心把黑色钱包落下了，里面有护照和银行卡！', pinyin: 'Nínhǎo, wǒ gāngcái zài èrlóu shūdiàn bù xiǎoxīn bǎ hēisè qiánbāo làxià le, lǐmiàn yǒu hùzhào hé yínhángkǎ!', vi: 'Chào anh, lúc nãy ở nhà sách tầng 2 em lỡ để quên chiếc ví đen, trong có hộ chiếu và thẻ ngân hàng!' },
      { zh: '帮帮忙！我六岁的弟弟穿蓝色卫衣，刚才在玩具区一转眼走散了！', pinyin: 'Bāngbangmáng! Wǒ liùsuì de dìdi chuān lánsè wèiyī, gāngcái zài wánjùqū yì zhuǎnyǎn zǒusàn le!', vi: 'Giúp em với! Em trai 6 tuổi mặc áo hoodie xanh vừa lạc ở khu đồ chơi chớp mắt không thấy đâu!' }
    ],
    stages: [
      {
        zh: '太好了！您描述的地点和特征非常清楚，我立刻用对讲机通知二楼巡逻岗并用全场广播寻人/找物！好消息，刚才有热心人送回来了，麻烦核对一下信息领走！',
        pinyin: 'Tài hǎo le! Nín miáoshù de dìdiǎn hé tèzhēng fēicháng qīngchu, wǒ lìkè yòng duìjiǎngjī tōngzhī èrlóu xúnluógǎng bìng yòng quánchǎng guǎngbō xúnrén/zhǎowù! Hǎoxiāoxi, gāngcái yǒu rèxīnrén sòng huílái le, máfan héduì yíxià xìnxī lǐngzǒu!',
        vi: 'Rất tốt! Bạn mô tả địa điểm và đặc điểm rõ ràng lắm, tôi gọi bộ đàm chốt tầng 2 và phát loa toàn khu ngay! Tin vui đây, vừa có người tốt bụng mang tới bàn trực, mời bạn đối chiếu thông tin nhận lại nhé!',
        en: 'Great! Your description is super clear—I radioed Floor 2 and triggered the PA announcement! Good news: a kind visitor just brought it/them here—please verify and collect!',
        emotion: 'Nhẹ nhõm • Tin vui',
        actionNote: 'Trao lại đồ thất lạc nguyên vẹn sau khi đối chiếu',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '虚惊一场太感谢您和那位好心人了！以后出门我一定更加小心！', pinyin: 'Xūjīng yìchǎng tài gǎnxiè nín hé nà wèi hǎoxīnrén le! Yǐhòu chūmén wǒ yídìng gèngjiā xiǎoxīn!', vi: 'Hú vía cảm ơn anh và người tốt bụng nhiều lắm! Sau này ra ngoài em nhất định cẩn thận hơn nữa!' }
        ]
      }
    ]
  },

  festivals_culture: {
    themeId: 'festivals_culture',
    personaName: '小荷',
    personaRole: 'Hướng dẫn viên giao lưu văn hóa Việt–Trung',
    avatar: '🏮',
    venueZh: '中越新春文化交流展厅',
    venueVi: 'Không gian lễ hội & giao lưu văn hóa Việt–Trung',
    missionTitleVi: 'Chúc Tết, giới thiệu bản sắc Việt Nam (Áo dài, Tết, Rồng thời Lý) & thưởng trà',
    missions: ['Gửi câu chúc lễ hội trang trọng', 'Giới thiệu nét đẹp văn hóa Việt Nam', 'Hỏi phong tục Tết / Trung Thu Trung Quốc', 'Cùng gửi lời chúc bình an đoàn viên'],
    opening: {
      zh: '新年快乐！欢迎来参加中越文化交流会！今天这里有手写春联、品茗赏月，听说越南的春节和传统奥黛特别美，你能给我介绍一下吗？',
      pinyin: 'Xīnnián kuàilè! Huānyíng lái cānjiā Zhōng-Yuè wénhuà jiāoliúhuì! Jīntiān zhèlǐ yǒu shǒuxiě chūnlián, pǐnmíng shǎngyuè, tīngshuō Yuènán de Chūnjié hé chuántǒng àodài tèbié měi, nǐ néng gěi wǒ jièshào yíxià ma?',
      vi: 'Chúc mừng năm mới! Chào mừng bạn đến buổi giao lưu văn hóa Việt–Trung! Hôm nay có viết câu đối đỏ, thưởng trà ngắm trăng, nghe nói Tết Việt Nam và áo dài truyền thống đẹp lắm, bạn kể mình nghe với nhé!',
      en: 'Happy New Year! Welcome to the Vietnam–China Cultural Exchange! We have spring couplets and tea tasting—I heard Vietnamese Tet and Ao Dai are gorgeous; can you tell me about them?',
      emotion: 'Rạng rỡ • Hào hứng',
      actionNote: 'Dâng tách trà sen bằng hai tay dưới ánh đèn lồng đỏ'
    },
    quickStarts: [
      { zh: '新年快乐！越南春节南北方各具特色，北方摆桃花包方形粽子，南方摆黄梅花，大家穿着优雅的奥黛拜年！', pinyin: 'Xīnnián kuàilè! Yuènán Chūnjié nánběifāng gèjù tèsè, běifāng bǎi táohuā bāo fāngxíng zòngzi, nánfāng bǎi huángméihuā, dàjiā chuānzhe yōuyǎ de àodài bàinián!', vi: 'Chúc mừng năm mới! Tết Việt Nam Bắc–Nam đều có nét đẹp riêng: miền Bắc có hoa đào bánh chưng vuông, miền Nam có hoa mai vàng, mọi người mặc áo dài đi chúc Tết!' },
      { zh: '请问这幅红纸上写的是“福”字吗？为什么大家喜欢把福字倒着贴呀？', pinyin: 'Qǐngwèn zhè fú hóngzhǐ shàng xiě de shì "fú" zì ma? Wèishénme dàjiā xǐhuan bǎ fúzì dàozhe tiē ya?', vi: 'Cho hỏi tờ giấy đỏ này viết chữ "Phúc" đúng không? Sao mọi người thích dán ngược chữ Phúc thế?' }
    ],
    stages: [
      {
        zh: '听得我好向往去越南过年呀！原来南北方习俗这么丰富，还有优雅的李朝飞龙纹也很迷人！“福”字倒贴是因为“倒”和“到”谐音，寓意“福气到了”！来，祝你和家人万事如意、阖家幸福！',
        pinyin: 'Tīng de wǒ hǎo xiàngwǎng qù Yuènán guònián ya! Yuánlái nánběifāng xísú zhème fēngfù, háiyǒu yōuyǎ de Lǐcháo fēilóngwén yě hěn mírén! "Fú" zì dàotiē shì yīnwèi "dào" hé "dào" xiéyīn, yùyì "fúqì dào le"! Lái, zhù nǐ hé jiārén wànshì rúyì, héjiā xìngfú!',
        vi: 'Nghe mà mình ao ước sang Việt Nam đón Tết quá! Phong tục Bắc–Nam phong phú thật, cả họa tiết Rồng thời Lý uyển chuyển cũng cuốn hút nữa! Dán ngược chữ Phúc vì "đảo" (倒) đồng âm với "đáo" (到), nghĩa là "Phúc đã tới"! Chúc bạn và gia đình vạn sự như ý, sum vầy hạnh phúc nhé!',
        en: 'Now I really want to celebrate Tet in Vietnam! Turning "Fu" upside down plays on "dào" (upside down / arrived), meaning "blessings have arrived!" Wishing your whole family joy and prosperity!',
        emotion: 'Trân quý • Hân hoan',
        actionNote: 'Tặng bạn chữ "福" thư pháp đỏ tươi',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '谢谢小荷！祝你身体健康、龙马精神，欢迎随时来越南做客！', pinyin: 'Xièxie Xiǎohé! Zhù nǐ shēntǐ jiànkāng, lóngmǎ jīngshén, huānyíng suíshí lái Yuènán zuòkè!', vi: 'Cảm ơn Tiểu Hà! Chúc bạn sức khỏe dồi dào, tinh thần phơi phới, luôn chào đón bạn tới thăm Việt Nam!' }
        ]
      }
    ]
  },

  interview_study: {
    themeId: 'interview_study',
    personaName: '张教授',
    personaRole: 'Giáo sư hội đồng học bổng & tuyển dụng',
    avatar: '🎓',
    venueZh: '大学奖学金面试厅',
    venueVi: 'Phòng phỏng vấn học bổng & thực tập',
    missionTitleVi: 'Tự giới thiệu song ngữ, nêu mục tiêu học tập & ứng đáp phỏng vấn bản lĩnh',
    missions: ['Tự giới thiệu ngắn gọn ấn tượng', 'Trình bày lý do chọn ngành / trường', 'Nêu dẫn chứng cụ thể cho điểm mạnh', 'Đặt câu hỏi thông minh & cảm ơn hội đồng'],
    opening: {
      zh: '你好，欢迎参加今天的奖学金面试！请别紧张，先用中文简单介绍一下你自己，以及你为什么想申请这个专业吧。',
      pinyin: 'Nǐhǎo, huānyíng cānjiā jīntiān de jiǎngxuéjīn miànshì! Qǐng bié jǐnzhāng, xiān yòng Zhōngwén jiǎndān jièshào yíxià nǐ zìjǐ, yǐjí nǐ wèishénme xiǎng shēnqǐng zhège zhuānyè ba.',
      vi: 'Chào em, chào mừng em đến buổi phỏng vấn học bổng hôm nay! Đừng căng thẳng nhé, trước tiên em giới thiệu ngắn gọn bản thân bằng tiếng Trung và lý do chọn ngành học này đi.',
      en: 'Hello, welcome to today\'s scholarship interview! Relax—please briefly introduce yourself in Chinese and share why you chose this major.',
      emotion: 'Trang trọng • Khích lệ',
      actionNote: 'Mở hồ sơ ứng viên và gật đầu ra hiệu bắt đầu'
    },
    quickStarts: [
      { zh: '张教授您好！我来自越南，热爱双语交流与人工智能，希望把中越文化与技术创新结合起来！', pinyin: 'Zhāng jiàoshòu nínhǎo! Wǒ láizì Yuènán, rèài shuāngyǔ jiāoliú yǔ réngōng zhìnéng, xīwàng bǎ Zhōng-Yuè wénhuà yǔ jìshù chuàngxīn jiéhé qǐlái!', vi: 'Em chào Giáo sư Trương ạ! Em đến từ Việt Nam, yêu thích giao tiếp song ngữ và AI, mong muốn kết hợp văn hóa Việt–Trung với đổi mới công nghệ!' },
      { zh: '您好！过去两年我坚持每天练习双语并带队完成两个学习项目，这培养了我的执行力和团队合作能力。', pinyin: 'Nínhǎo! Guòqù liǎngnián wǒ jiānchí měitiān liànxí shuāngyǔ bìng dàiduì wánchéng liǎng ge xuéxí xiàngmù, zhè péiyǎng le wǒ de zhíxínglì hé tuánduì hézuò nénglì.', vi: 'Em chào thầy/cô! Hai năm qua em kiên trì luyện song ngữ mỗi ngày và dẫn nhóm hoàn thành 2 dự án học tập, rèn được năng lực thực thi và làm việc nhóm!' }
    ],
    stages: [
      {
        zh: '回答得条理非常清晰，既有具体事例又有长远规划！最后一个问题：如果顺利拿到录取，你对第一学期的学习计划有什么期待？也欢迎你向我们提问。',
        pinyin: 'Huídá de tiáolǐ fēicháng qīngxī, jì yǒu jùtǐ shìlì yòu yǒu chángyuǎn guīhuà! Zuìhòu yígè wèntí: rúguǒ shùnlì nádào lùqǔ, nǐ duì dì yī xuéqī de xuéxí jìhuà yǒu shénme qīdài? Yě huānyíng nǐ xiàng wǒmen tíwèn.',
        vi: 'Em trả lời mạch lạc quá, vừa có dẫn chứng thực tế vừa có tầm nhìn dài hạn! Câu cuối nhé: nếu trúng tuyển, em kỳ vọng gì cho kế hoạch học kỳ đầu tiên? Em cũng có thể hỏi ngược lại hội đồng nhé.',
        en: 'Very structured answer with real examples and clear vision! One last question: if admitted, what is your plan for your first semester? Feel free to ask us a question too.',
        emotion: 'Đánh giá cao • Ấn tượng',
        actionNote: 'Ghi điểm cộng xuất sắc vào phiếu đánh giá phỏng vấn',
        isNaturalEnd: true,
        quickReplies: [
          { zh: '第一学期我会夯实专业基础并积极参与导师课题！请问教授对国际新生最看重哪种能力？非常感谢您的时间！', pinyin: 'Dì yī xuéqī wǒ huì hāngshí zhuānyè jīchǔ bìng jījí cānyù dǎoshī kètí! Qǐngwèn jiàoshòu duì guójì xīnshēng zuì kànzhòng nǎ zhǒng nénglì? Fēicháng gǎnxiè nín de shíjiān!', vi: 'Học kỳ đầu em sẽ nắm chắc nền tảng chuyên ngành và tích cực tham gia đề tài cùng thầy! Xin hỏi giáo sư đánh giá cao nhất phẩm chất nào ở tân sinh viên quốc tế ạ? Cảm ơn thời gian của thầy!' }
        ]
      }
    ]
  }
};

export function getRoleplayProfile(themeId = 'cafe_boba') {
  const clean = String(themeId || '').trim();
  return THEME_ROLEPLAY_PROFILES[clean] || THEME_ROLEPLAY_PROFILES.cafe_boba;
}

export function listAllRoleplayProfiles() {
  return DAILY_SCENARIO_THEMES.map((theme) => {
    const p = getRoleplayProfile(theme.id);
    return {
      themeId: theme.id,
      icon: theme.icon,
      nameVi: theme.nameVi,
      nameZh: theme.nameZh,
      coverImage: theme.images?.[0] || '',
      personaName: p.personaName,
      personaRole: p.personaRole,
      avatar: p.avatar,
      venueVi: p.venueVi,
      missionTitleVi: p.missionTitleVi,
      missions: p.missions
    };
  });
}

/**
 * Smart Intent Analyzer + Native Coach Engine (Zero-Token Fallback & Pre-Processor).
 * Understands Chinese, Pinyin, AND Vietnamese user inputs seamlessly!
 */
function buildDeterministicRoleplayTurn({
  themeId,
  scenarioTitleVi = '',
  scenarioTitleZh = '',
  userMessage = '',
  history = [],
  stageIndex = 0
}) {
  const profile = getRoleplayProfile(themeId);
  const raw = String(userMessage || '').trim();
  const low = raw.toLowerCase();
  const hasHanzi = /[\u4e00-\u9fff]/.test(raw);
  const userTurnCount = Array.isArray(history) ? history.filter((m) => m?.role === 'user').length : 0;

  // Initial opening call (no user message yet)
  if (!raw) {
    return {
      ok: true,
      engine: 'domain_dialogue_v2',
      profile: {
        themeId: profile.themeId,
        personaName: profile.personaName,
        personaRole: profile.personaRole,
        avatar: profile.avatar,
        venueZh: profile.venueZh,
        venueVi: profile.venueVi,
        missionTitleVi: scenarioTitleVi ? `Đối thoại thực chiến: ${scenarioTitleVi}` : profile.missionTitleVi,
        missions: profile.missions
      },
      machineReply: {
        ...profile.opening,
        tokens: tokenizeLiveChinese(profile.opening.zh)
      },
      userCoach: null,
      quickReplies: profile.quickStarts,
      stageIndex: 0,
      missionCompletedCount: 0,
      isNaturalEnd: false
    };
  }

  // Detect universal conversational intents across Chinese + Vietnamese + English
  const isSlowOrRepeat = /慢|听不懂|没听清|再说|chậm|nhắc lại|không hiểu|repeat|slow/.test(low);
  const isGoodbye = /再见|拜拜|先走了|回见|tạm biệt|bye|cảm ơn.*đi|gặp lại/.test(low);
  const isThanks = /谢谢|感谢|辛苦|多谢|cảm ơn|thank/.test(low);
  const isPrice = /多少钱|几块|贵|便宜|打折|付款|扫码|买单|结账|bao nhiêu|giá|tiền|giảm giá|thanh toán|tính tiền/.test(low);

  // Pick next coherent stage from the theme's authentic daily-life plot
  // Advance smoothly by stageIndex (jumping ahead naturally when user specifies price/custom details early!)
  const stages = profile.stages || [];
  const hasSpecificDetails = /少冰|半糖|三分糖|去冰|少糖|微辣|不辣|过敏|ít đá|nửa đường|không cay|dị ứng|bao nhiêu|多少钱|付款|扫码/.test(low);
  const effectiveStage = stageIndex === 0 && hasSpecificDetails && stages.length > 1 ? 1 : stageIndex;
  const nextStageIdx = Math.min(Math.max(0, stages.length - 1), Math.max(0, effectiveStage));
  const stageObj = stages[nextStageIdx] || stages[stages.length - 1];

  // Special natural handling: User asks machine to speak slower / repeat
  if (isSlowOrRepeat) {
    const repeatZh = '好的没关系，我说慢一点！您可以看着下面的拼音慢慢说，哪怕说中文短句或者越南语，我都能懂您哦！';
    return {
      ok: true,
      engine: 'domain_dialogue_v2',
      machineReply: {
        zh: repeatZh,
        pinyin: 'Hǎo de méiguānxi, wǒ shuō màn yìdiǎn! Nín kěyǐ kànzhe xiàmiàn de pīnyīn mànman shuō, nǎpà shuō Zhōngwén duǎnjù huòzhě Yuènányǔ, wǒ dōu néng dǒng nín o!',
        vi: 'Không sao đâu ạ, mình nói chậm lại ngay! Bạn cứ nhìn Pinyin bên dưới nói từ từ, nói câu ngắn tiếng Trung hay tiếng Việt mình đều hiểu hết nha!',
        en: 'No problem, I will speak more slowly! Read along with the Pinyin—even short Chinese phrases or Vietnamese work great!',
        emotion: 'Kiên nhẫn • Cổ vũ',
        actionNote: 'Mỉm cười gật đầu và giảm tốc độ nói nhẹ nhàng',
        tokens: tokenizeLiveChinese(repeatZh)
      },
      userCoach: {
        understoodIntentVi: 'Bạn vừa yêu cầu nói chậm lại để nghe rõ hơn',
        naturalScore: 95,
        verdict: 'great',
        betterZh: '不好意思，请您说慢一点可以吗？',
        betterPinyin: 'Bùhǎoyìsi, qǐng nín shuō màn yìdiǎn kěyǐ ma?',
        betterVi: 'Ngại quá, phiền bạn nói chậm lại một chút được không?',
        tipVi: 'Câu "请您说慢一点" cực kỳ hữu dụng ngoài đời thực khi nói chuyện với người bản xứ!'
      },
      quickReplies: stageObj.quickReplies || profile.quickStarts,
      stageIndex: Math.max(0, nextStageIdx),
      missionCompletedCount: Math.min(4, Math.max(1, userTurnCount)),
      isNaturalEnd: false
    };
  }

  // Special natural handling: User naturally says goodbye -> Warm authentic closing!
  if (isGoodbye) {
    const finalStage = stages[stages.length - 1];
    return {
      ok: true,
      engine: 'domain_dialogue_v2',
      machineReply: {
        zh: finalStage.zh,
        pinyin: finalStage.pinyin,
        vi: finalStage.vi,
        en: finalStage.en,
        emotion: finalStage.emotion || 'Ấm áp • Tạm biệt',
        actionNote: finalStage.actionNote || 'Vẫy tay chào bạn thật thân thiện',
        tokens: tokenizeLiveChinese(finalStage.zh)
      },
      userCoach: {
        understoodIntentVi: 'Bạn đã chào tạm biệt và kết thúc cuộc đối thoại rất tự nhiên!',
        naturalScore: hasHanzi ? 98 : 88,
        verdict: 'great',
        betterZh: hasHanzi ? raw : '非常感谢您的帮忙，祝您一切顺利，我们下次再见！',
        betterPinyin: 'Fēicháng gǎnxiè nín de bāngmáng, zhù nín yíqiè shùnlì, wǒmen xiàcì zàijiàn!',
        betterVi: 'Vô cùng cảm ơn sự giúp đỡ của bạn, chúc bạn mọi sự thuận lợi, hẹn gặp lại!',
        tipVi: hasHanzi
          ? 'Bạn đã tự nói tiếng Trung khép lại tình huống cực chuẩn tự nhiên!'
          : 'Bạn diễn đạt bằng tiếng Việt rất tự nhiên — lần tới thử nói câu tiếng Trung gợi ý ở trên nhé!'
      },
      quickReplies: finalStage.quickReplies || [],
      stageIndex: stages.length - 1,
      missionCompletedCount: 4,
      isNaturalEnd: true
    };
  }

  // Build personalized native coach rewrite based on whether user spoke Chinese or Vietnamese
  const bestHintSample =
    (stages[Math.max(0, nextStageIdx - 1)]?.quickReplies?.[0]) ||
    profile.quickStarts?.[0] || {
      zh: '你好，麻烦您帮我处理一下，谢谢！',
      pinyin: 'Nǐhǎo, máfan nín bāng wǒ chǔlǐ yíxià, xièxie!',
      vi: 'Chào bạn, phiền bạn hỗ trợ giúp mình một chút, cảm ơn!'
    };

  let coach;
  if (hasHanzi) {
    const cleanLen = raw.replace(/[^\u4e00-\u9fff]/g, '').length;
    const score = Math.min(99, Math.max(76, 74 + Math.min(20, cleanLen * 2) + (isThanks || /请|麻烦|您好/.test(raw) ? 5 : 0)));
    coach = {
      understoodIntentVi: isPrice
        ? 'Bạn hỏi giá/thanh toán rất đúng trọng tâm thực tế!'
        : isThanks
        ? 'Lời cảm ơn lịch sự giúp cuộc trò chuyện siêu thiện cảm!'
        : 'Bạn phản hồi tiếng Trung đúng mạch tình huống đời thường!',
      naturalScore: score,
      verdict: score >= 88 ? 'great' : 'good',
      betterZh: cleanLen >= 6 ? raw : bestHintSample.zh,
      betterPinyin: cleanLen >= 6 ? '' : bestHintSample.pinyin,
      betterVi: cleanLen >= 6 ? 'Câu bạn nói đã rất tự nhiên và đúng cấu trúc!' : bestHintSample.vi,
      tipVi: cleanLen >= 6
        ? '🌟 Tuyệt vời! Câu nói đủ chủ ngữ, tự nhiên và đúng ngữ cảnh giao tiếp ngoài đời thực.'
        : '💡 Câu ngắn rất ổn! Thêm "请问…" hoặc "麻烦您…" ở đầu sẽ còn lịch sự chuẩn bản xứ hơn nữa.'
    };
  } else {
    coach = {
      understoodIntentVi: `Máy đã hiểu ý bạn ("${raw.slice(0, 48)}${raw.length > 48 ? '…' : ''}") — đây là cách nói tự nhiên bằng tiếng Trung:`,
      naturalScore: 84,
      verdict: 'good',
      betterZh: bestHintSample.zh,
      betterPinyin: bestHintSample.pinyin,
      betterVi: bestHintSample.vi,
      tipVi: '✨ Bạn có thể bấm nút 🔊 để nghe và đọc nhại lại câu tiếng Trung bản xứ này ngay!'
    };
  }

  const missionCompletedCount = Math.min(4, Math.max(1, nextStageIdx + 1 + (stageObj.isNaturalEnd ? 1 : 0)));

  return {
    ok: true,
    engine: 'domain_dialogue_v2',
    profile: {
      themeId: profile.themeId,
      personaName: profile.personaName,
      personaRole: profile.personaRole,
      avatar: profile.avatar,
      venueZh: profile.venueZh,
      venueVi: profile.venueVi,
      missionTitleVi: scenarioTitleVi ? `Đối thoại thực chiến: ${scenarioTitleVi}` : profile.missionTitleVi,
      missions: profile.missions
    },
    machineReply: {
      zh: stageObj.zh,
      pinyin: stageObj.pinyin,
      vi: stageObj.vi,
      en: stageObj.en,
      emotion: stageObj.emotion || 'Thân thiện • Tự nhiên',
      actionNote: stageObj.actionNote || `Tiếp lời trong bối cảnh ${profile.venueVi}`,
      tokens: tokenizeLiveChinese(stageObj.zh)
    },
    userCoach: coach,
    quickReplies: stageObj.quickReplies || profile.quickStarts,
    stageIndex: Math.min(stages.length - 1, nextStageIdx + 1),
    missionCompletedCount,
    isNaturalEnd: Boolean(stageObj.isNaturalEnd)
  };
}

/**
 * Primary Entrypoint called by Cloudflare Worker (`/api/v1/scenarios/ai-roleplay`) & Local Express Server.
 * Uses Workers AI LLM when available for 100% open-ended real-life conversation, with instant zero-token fallback.
 */
export async function generateLiveRoleplayTurn(payload = {}, env = null) {
  const themeId = String(payload.themeId || 'cafe_boba').trim();
  const profile = getRoleplayProfile(themeId);
  const userMessage = String(payload.userMessage || '').trim().slice(0, 400);
  const history = Array.isArray(payload.history) ? payload.history.slice(-10) : [];
  const stageIndex = Math.max(0, Number(payload.stageIndex || 0));
  const hskLevel = Math.max(1, Math.min(6, Number(payload.hskLevel || 3)));
  const scenarioTitleVi = String(payload.scenarioTitleVi || '').trim().slice(0, 120);
  const scenarioTitleZh = String(payload.scenarioTitleZh || '').trim().slice(0, 120);

  // Instant opening turn (zero latency so hands-free conversation begins immediately!)
  if (!userMessage) {
    return buildDeterministicRoleplayTurn({
      themeId,
      scenarioTitleVi,
      scenarioTitleZh,
      userMessage: '',
      history: [],
      stageIndex: 0
    });
  }

  // Tier 1: Live Cloudflare Workers AI for open-ended human-like natural dialogue
  if (env?.AI && typeof env.AI.run === 'function') {
    const systemPrompt = [
      `Bạn đang nhập vai nhân vật đời thực "${profile.personaName}" (${profile.personaRole}) tại "${profile.venueVi}" (${profile.venueZh}).`,
      scenarioTitleVi ? `Tình huống cụ thể: ${scenarioTitleVi} (${scenarioTitleZh}).` : '',
      `Mục tiêu hội thoại: ${profile.missionTitleVi}. Trình độ mục tiêu: HSK ${hskLevel}.`,
      'PHONG CÁCH BẮT BUỘC:',
      '- Nói tiếng Trung phổ thông khẩu ngữ ĐỜI THƯỜNG 100% tự nhiên như người thật ngoài phố/quán/gia đình (ngắn gọn 1–2 câu có cảm xúc, KHÔNG cứng nhắc kiểu sách giáo khoa, KHÔNG nói câu robot).',
      '- Phản hồi TRỰC TIẾP đúng điều người dùng vừa nói (dù người dùng nói tiếng Trung, Pinyin hay tiếng Việt).',
      '- Kèm nhận xét ngắn gọn thân thiện và câu gợi ý nói chuẩn bản xứ (`userCoach`) + đúng 3 gợi ý đáp lại tự nhiên nhất cho lượt tiếp theo (`quickReplies`).',
      'CHỈ TRẢ VỀ ĐÚNG 1 JSON OBJECT HỢP LỆ (không markdown ```, không giải thích ngoài JSON):',
      '{"machineReply":{"zh":"","pinyin":"","vi":"","en":"","emotion":"","actionNote":""},"userCoach":{"understoodIntentVi":"","naturalScore":90,"verdict":"great","betterZh":"","betterPinyin":"","betterVi":"","tipVi":""},"quickReplies":[{"zh":"","pinyin":"","vi":""},{"zh":"","pinyin":"","vi":""},{"zh":"","pinyin":"","vi":""}],"missionCompletedCount":2,"isNaturalEnd":false}'
    ].filter(Boolean).join('\n');

    const chatMessages = [
      { role: 'system', content: systemPrompt },
      ...history.map((m) => ({
        role: m.role === 'user' ? 'user' : 'assistant',
        content: String(m.zh || m.text || '').slice(0, 260)
      })),
      { role: 'user', content: userMessage }
    ];

    const candidates = ['@cf/qwen/qwen3-30b-a3b-fp8', '@cf/meta/llama-3.3-70b-instruct-fp8-fast'];
    for (const model of candidates) {
      try {
        const res = await env.AI.run(model, {
          messages: chatMessages,
          max_tokens: 720,
          temperature: 0.55
        });
        const rawText = String(res?.response || res?.choices?.[0]?.message?.content || (typeof res === 'string' ? res : '')).trim();
        const stripped = rawText
          .replace(/<think>[\s\S]*?<\/think>/gi, '')
          .replace(/^```json\s*/i, '')
          .replace(/^```\s*/i, '')
          .replace(/```$/i, '')
          .trim();
        const jStart = stripped.indexOf('{');
        const jEnd = stripped.lastIndexOf('}');
        if (jStart >= 0 && jEnd > jStart) {
          const parsed = JSON.parse(stripped.slice(jStart, jEnd + 1));
          if (parsed?.machineReply?.zh && parsed?.machineReply?.vi) {
            const quickReplies = Array.isArray(parsed.quickReplies)
              ? parsed.quickReplies
                  .filter((q) => q && q.zh && q.vi)
                  .slice(0, 3)
                  .map((q) => ({ zh: String(q.zh), pinyin: String(q.pinyin || ''), vi: String(q.vi) }))
              : [];
            const fallbackTurn = buildDeterministicRoleplayTurn({
              themeId,
              scenarioTitleVi,
              scenarioTitleZh,
              userMessage,
              history,
              stageIndex
            });
            return {
              ok: true,
              engine: `workers_ai:${model}`,
              profile: fallbackTurn.profile,
              machineReply: {
                zh: String(parsed.machineReply.zh),
                pinyin: String(parsed.machineReply.pinyin || ''),
                vi: String(parsed.machineReply.vi),
                en: String(parsed.machineReply.en || ''),
                emotion: String(parsed.machineReply.emotion || 'Tự nhiên • Trực tiếp'),
                actionNote: String(parsed.machineReply.actionNote || ''),
                tokens: tokenizeLiveChinese(parsed.machineReply.zh)
              },
              userCoach: parsed.userCoach?.betterZh
                ? {
                    understoodIntentVi: String(parsed.userCoach.understoodIntentVi || 'Đã hiểu ý bạn!'),
                    naturalScore: Math.max(50, Math.min(100, Number(parsed.userCoach.naturalScore) || 88)),
                    verdict: ['great', 'good', 'improve'].includes(parsed.userCoach.verdict) ? parsed.userCoach.verdict : 'good',
                    betterZh: String(parsed.userCoach.betterZh),
                    betterPinyin: String(parsed.userCoach.betterPinyin || ''),
                    betterVi: String(parsed.userCoach.betterVi || ''),
                    tipVi: String(parsed.userCoach.tipVi || '')
                  }
                : fallbackTurn.userCoach,
              quickReplies: quickReplies.length > 0 ? quickReplies : fallbackTurn.quickReplies,
              stageIndex: Math.min(4, stageIndex + 1),
              missionCompletedCount: Math.max(1, Math.min(4, Number(parsed.missionCompletedCount) || fallbackTurn.missionCompletedCount)),
              isNaturalEnd: Boolean(parsed.isNaturalEnd)
            };
          }
        }
      } catch {
        // Silently fall through to next model or zero-token Domain Dialogue Brain
      }
    }
  }

  // Tier 2: Instant Zero-Token Authentic Daily-Life Dialogue Brain
  return buildDeterministicRoleplayTurn({
    themeId,
    scenarioTitleVi,
    scenarioTitleZh,
    userMessage,
    history,
    stageIndex
  });
}
