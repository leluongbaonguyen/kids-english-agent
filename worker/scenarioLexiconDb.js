/**
 * scenarioLexiconDb.js
 * Master Normalized Chinese-Vietnamese Dictionary Lexicon for the 1,000 × 20-Page Daily Scenarios SQLite DB.
 * Stored ONCE in SQLite / hydrated dynamically on read so 20,000 story pages stay ultra-light & blazing fast.
 */

export const SCENARIO_LEXICON = {
  // Delivery & Couriers
  '师傅': { trad: '師傅', py: 'shīfu', pos: 'danh từ', hsk: 3, hv: 'sư phụ', rank: 980, defs: ['anh ơi / chú ơi (xưng hô tôn trọng với thợ, tài xế, người dày dạn kinh nghiệm)', 'thầy dạy nghề; sư phụ'], ex: { zh: '师傅，请问去火车站怎么走？', py: 'Shīfu, qǐngwèn qù huǒchēzhàn zěnme zǒu?', vi: 'Bác tài ơi, cho hỏi đi ra ga tàu đi đường nào ạ?' } },
  '顾客': { trad: '顧客', py: 'gùkè', pos: 'danh từ', hsk: 4, hv: 'cố khách', rank: 1420, defs: ['khách hàng; thực khách', 'người mua hàng / sử dụng dịch vụ'], ex: { zh: '我们一定要礼貌对待每一位顾客。', py: 'Wǒmen yídìng yào lǐmào duìdài měi yí wèi gùkè.', vi: 'Chúng ta nhất định phải lễ phép với từng vị khách hàng.' } },
  '骂': { trad: '罵', py: 'mà', pos: 'động từ', hsk: 5, hv: 'mạ', rank: 1210, defs: ['chửi; mắng; chửi rủa', 'trách; trách móc; mắng mỏ', 'nặng lời xúc phạm'], ex: { zh: '你不能在公共场合骂人。', py: 'Nǐ bù néng zài gōnggòng chǎnghé mà rén.', vi: 'Bạn không được chửi mắng người khác nơi công cộng.' } },
  '保安': { trad: '保安', py: 'bǎoān', pos: 'danh từ', hsk: 4, hv: 'bảo an', rank: 1850, defs: ['nhân viên bảo vệ', 'bảo đảm an ninh'], ex: { zh: '小区的保安晚上都在巡逻。', py: 'Xiǎoqū de bǎoān wǎnshang dōu zài xúnluó.', vi: 'Bảo vệ khu chung cư tối nào cũng đi tuần tra.' } },
  '骑手': { trad: '騎手', py: 'qíshǒu', pos: 'danh từ', hsk: 5, hv: 'kỵ thủ', rank: 2450, defs: ['tài xế giao hàng (shipper)', 'người cưỡi ngựa'], ex: { zh: '下雨天外卖骑手非常辛苦。', py: 'Xiàyǔ tiān wàimài qíshǒu fēicháng xīnkǔ.', vi: 'Trời mưa tài xế giao đồ ăn vô cùng vất vả.' } },
  '外卖': { trad: '外賣', py: 'wàimài', pos: 'danh từ', hsk: 3, hv: 'ngoại mại', rank: 1620, defs: ['đồ ăn giao tận nơi; đặt ship đồ ăn', 'bán mang về'], ex: { zh: '今天太累了，我们点外卖吧。', py: 'Jīntiān tài lèi le, wǒmen diǎn wàimài ba.', vi: 'Hôm nay mệt quá, tụi mình đặt đồ ăn giao tới nhé.' } },
  '差评': { trad: '差評', py: 'chàpíng', pos: 'danh từ', hsk: 5, hv: 'sai bình', rank: 3420, defs: ['đánh giá xấu (1 sao)', 'nhận xét tiêu cực về dịch vụ'], ex: { zh: '骑手最担心的就是无故收到差评。', py: 'Qíshǒu zuì dānxīn de jiùshì wúgù shōudào chàpíng.', vi: 'Điều tài xế giao hàng lo nhất là bị đánh giá xấu oan.' } },
  '好评': { trad: '好評', py: 'hǎopíng', pos: 'danh từ', hsk: 4, hv: 'hảo bình', rank: 2890, defs: ['đánh giá tốt (5 sao)', 'lời khen ngợi tích cực'], ex: { zh: '服务这么周到，我一定给您五星好评！', py: 'Fúwù zhème zhōudào, wǒ yídìng gěi nín wǔxīng hǎopíng!', vi: 'Phục vụ chu đáo thế này, tôi nhất định tặng anh 5 sao!' } },
  '证据': { trad: '證據', py: 'zhèngjù', pos: 'danh từ', hsk: 5, hv: 'chứng cứ', rank: 1540, defs: ['bằng chứng; chứng cứ', 'căn cứ xác thực'], ex: { zh: '请保留好聊天记录作为证据。', py: 'Qǐng bǎoliú hǎo liáotiān jìlù zuòwéi zhèngjù.', vi: 'Vui lòng giữ kỹ lịch sử tin nhắn làm bằng chứng.' } },
  '报备': { trad: '報備', py: 'bàobèi', pos: 'động từ', hsk: 5, hv: 'báo bị', rank: 3650, defs: ['báo cáo ghi nhận lên hệ thống/cấp trên trước khi xảy ra sự cố'], ex: { zh: '遇到特殊情况记得第一时间向平台报备。', py: 'Yùdào tèshū qíngkuàng jìde dì yī shíjiān xiàng píngtái bàobèi.', vi: 'Gặp tình huống đặc biệt nhớ báo cáo ngay lên nền tảng.' } },
  '订单': { trad: '訂單', py: 'dìngdān', pos: 'danh từ', hsk: 4, hv: 'đính đơn', rank: 2150, defs: ['đơn đặt hàng', 'mã đơn giao dịch'], ex: { zh: '麻烦您核对一下手机上的订单号。', py: 'Máfan nín héduì yíxià shǒujī shàng de dìngdān hào.', vi: 'Phiền anh đối chiếu giúp mã đơn hàng trên điện thoại.' } },
  '保温箱': { trad: '保溫箱', py: 'bǎowēnxiāng', pos: 'danh từ', hsk: 5, hv: 'bảo ôn tương', rank: 4120, defs: ['thùng giữ nhiệt đựng đồ ăn/nước uống'], ex: { zh: '汤面放在保温箱里送到还是热乎的。', py: 'Tāngmiàn fàng zài bǎowēnxiāng lǐ sòngdào háishì rèhu de.', vi: 'Mì nước đặt trong thùng giữ nhiệt giao tới vẫn còn nóng hổi.' } },

  // Cafe, Boba & Restaurant
  '奶茶': { trad: '奶茶', py: 'nǎichá', pos: 'danh từ', hsk: 2, hv: 'nãi trà', rank: 2100, defs: ['trà sữa', 'đồ uống trà pha sữa'], ex: { zh: '我要一杯少冰半糖的珍珠奶茶。', py: 'Wǒ yào yì bēi shǎo bīng bàn táng de zhēnzhū nǎichá.', vi: 'Cho mình một ly trà sữa trân châu ít đá nửa đường.' } },
  '咖啡': { trad: '咖啡', py: 'kāfēi', pos: 'danh từ', hsk: 2, hv: 'ca phê', rank: 1120, defs: ['cà phê'], ex: { zh: '每天早上我都会喝一杯黑咖啡。', py: 'Měitiān zǎoshang wǒ dōu huì hē yì bēi hēi kāfēi.', vi: 'Sáng nào tôi cũng uống một ly cà phê đen.' } },
  '少冰': { trad: '少冰', py: 'shǎobīng', pos: 'tính từ', hsk: 3, hv: 'thiểu băng', rank: 3890, defs: ['ít đá (khi gọi đồ uống)'], ex: { zh: '这杯绿茶请帮我做成少冰微糖。', py: 'Zhè bēi lǜchá qǐng bāng wǒ zuòchéng shǎobīng wēitáng.', vi: 'Ly trà xanh này làm giúp mình ít đá, đường nhẹ nhé.' } },
  '半糖': { trad: '半糖', py: 'bàntáng', pos: 'tính từ', hsk: 3, hv: 'bán đường', rank: 3920, defs: ['nửa đường (50% độ ngọt)'], ex: { zh: '我平时喝奶茶都习惯点半糖。', py: 'Wǒ píngshí hē nǎichá dōu xíguàn diǎn bàntáng.', vi: 'Bình thường mình uống trà sữa đều quen gọi nửa đường.' } },
  '小票': { trad: '小票', py: 'xiǎopiào', pos: 'danh từ', hsk: 4, hv: 'tiểu phiếu', rank: 2780, defs: ['hóa đơn bán lẻ; biên lai tính tiền'], ex: { zh: '请收好您的小票，凭取餐号领取饮品。', py: 'Qǐng shōuhǎo nín de xiǎopiào, píng qǔcānhào lǐngqǔ yǐnpǐn.', vi: 'Mời quý khách giữ kỹ hóa đơn, nhận nước theo số thứ tự.' } },
  '菜单': { trad: '菜單', py: 'càidān', pos: 'danh từ', hsk: 2, hv: 'thái đơn', rank: 1740, defs: ['thực đơn (menu)'], ex: { zh: '服务员，请给我看一下菜单。', py: 'Fúwùyuán, qǐng gěi wǒ kàn yíxià càidān.', vi: 'Phục vụ ơi, cho tôi xem thực đơn một chút.' } },
  '招牌菜': { trad: '招牌菜', py: 'zhāopáicài', pos: 'danh từ', hsk: 4, hv: 'chiêu bài thái', rank: 3310, defs: ['món tủ / món đặc sản nổi tiếng nhất của nhà hàng'], ex: { zh: '第一次来，请问你们店里的招牌菜是什么？', py: 'Dì yī cì lái, qǐngwèn nǐmen diànlǐ de zhāopáicài shì shénme?', vi: 'Lần đầu đến quán, xin hỏi món đặc sản của quán mình là gì ạ?' } },
  '买单': { trad: '買單', py: 'mǎidān', pos: 'động từ', hsk: 3, hv: 'mãi đơn', rank: 2210, defs: ['tính tiền; thanh toán hóa đơn quán ăn'], ex: { zh: '您好，我们要买单，可以扫码吗？', py: 'Nínhǎo, wǒmen yào mǎidān, kěyǐ sǎomǎ ma?', vi: 'Chào bạn, tụi mình muốn tính tiền, quét mã QR được không?' } },
  '打包': { trad: '打包', py: 'dǎbāo', pos: 'động từ', hsk: 3, hv: 'đả bao', rank: 2390, defs: ['gói đồ ăn mang về; đóng gói hành lý'], ex: { zh: '这盘菜没吃完，麻烦帮我打包带走。', py: 'Zhè pán cài méi chīwán, máfan bāng wǒ dǎbāo dàizǒu.', vi: 'Đĩa này ăn chưa hết, phiền bạn gói mang về giúp mình.' } },
  '过敏': { trad: '過敏', py: 'guòmǐn', pos: 'động từ', hsk: 5, hv: 'quá mẫn', rank: 2670, defs: ['bị dị ứng (thức ăn, phấn hoa, thuốc)'], ex: { zh: '我对花生过敏，做菜时千万别放花生。', py: 'Wǒ duì huāshēng guòmǐn, zuòcài shí qiānwàn bié fàng huāshēng.', vi: 'Tôi dị ứng đậu phộng, nấu ăn tuyệt đối đừng cho đậu phộng nhé.' } },

  // Supermarket & Shopping
  '打折': { trad: '打折', py: 'dǎzhé', pos: 'động từ', hsk: 3, hv: 'đả chiết', rank: 1930, defs: ['giảm giá; chiết khấu'], ex: { zh: '周末这件外套打八折。', py: 'Zhōumò zhè jiàn wàitào dǎ bā zhé.', vi: 'Cuối tuần chiếc áo khoác này giảm 20% (còn 8 phần).' } },
  '保质期': { trad: '保質期', py: 'bǎozhìqī', pos: 'danh từ', hsk: 4, hv: 'bảo chất kỳ', rank: 3180, defs: ['hạn sử dụng sản phẩm'], ex: { zh: '买牛奶前要仔细看清楚保质期。', py: 'Mǎi niúnǎi qián yào zǐxì kàn qīngchu bǎozhìqī.', vi: 'Trước khi mua sữa phải nhìn thật kỹ hạn sử dụng.' } },
  '收银台': { trad: '收銀台', py: 'shōuyíntái', pos: 'danh từ', hsk: 4, hv: 'thu ngân đài', rank: 2980, defs: ['quầy thu ngân tính tiền'], ex: { zh: '前面右转就是自助收银台。', py: 'Qiánmiàn yòuzhuǎn jiùshì zìzhù shōuyíntái.', vi: 'Rẽ phải phía trước là quầy tự thanh toán.' } },
  '试穿': { trad: '試穿', py: 'shìchuān', pos: 'động từ', hsk: 3, hv: 'thí xuyên', rank: 2860, defs: ['mặc thử (quần áo, giày dép)'], ex: { zh: '请问这件外套我可以试穿一下吗？', py: 'Qǐngwèn zhè jiàn wàitào wǒ kěyǐ shìchuān yíxià ma?', vi: 'Xin hỏi chiếc áo khoác này tôi mặc thử một chút được không?' } },
  '退换': { trad: '退換', py: 'tuìhuàn', pos: 'động từ', hsk: 4, hv: 'thoái hoán', rank: 3140, defs: ['đổi trả hàng hóa'], ex: { zh: '保留好吊牌和小票，七天内免费退换。', py: 'Bǎoliú hǎo diàopái hé xiǎopiào, qī tiān nèi miǎnfèi tuìhuàn.', vi: 'Giữ nguyên tem mác và hóa đơn, đổi trả miễn phí trong 7 ngày.' } },
  '发票': { trad: '發票', py: 'fāpiào', pos: 'danh từ', hsk: 4, hv: 'phát phiếu', rank: 2060, defs: ['hóa đơn đỏ / hóa đơn thuế'], ex: { zh: '麻烦您帮我开一张电子发票。', py: 'Máfan nín bāng wǒ kāi yì zhāng diànzǐ fāpiào.', vi: 'Phiền bạn xuất giúp tôi một hóa đơn điện tử.' } },

  // Transport & Travel
  '地铁': { trad: '地鐵', py: 'dìtiě', pos: 'danh từ', hsk: 2, hv: 'địa thiết', rank: 1180, defs: ['tàu điện ngầm (metro)'], ex: { zh: '坐地铁去市中心最方便。', py: 'Zuò dìtiě qù shìzhōngxīn zuì fāngbiàn.', vi: 'Đi tàu điện ngầm vào trung tâm thành phố là tiện nhất.' } },
  '换乘': { trad: '換乘', py: 'huànchéng', pos: 'động từ', hsk: 4, hv: 'hoán thừa', rank: 3250, defs: ['chuyển tuyến (tàu điện / xe buýt)'], ex: { zh: '坐三站后在人民广场换乘二号线。', py: 'Zuò sān zhàn hòu zài Rénmín Guǎngchǎng huànchéng èr hàoxiàn.', vi: 'Đi 3 trạm rồi chuyển sang tuyến số 2 ở Quảng trường Nhân dân.' } },
  '堵车': { trad: '堵車', py: 'dǔchē', pos: 'động từ', hsk: 3, hv: 'đổ xa', rank: 2190, defs: ['kẹt xe; tắc đường'], ex: { zh: '早高峰这条路经常堵车，我们早点出发吧。', py: 'Zǎogāofēng zhè tiáo lù jīngcháng dǔchē, wǒmen zǎodiǎn chūfā ba.', vi: 'Giờ cao điểm sáng đường này hay kẹt xe lắm, mình đi sớm nhé.' } },
  '登机口': { trad: '登機口', py: 'dēngjīkǒu', pos: 'danh từ', hsk: 4, hv: 'đăng cơ khẩu', rank: 3120, defs: ['cửa lên máy bay (boarding gate)'], ex: { zh: '请问飞往河内的航班在几号登机口？', py: 'Qǐngwèn fēiwǎng Hénèi de hángbān zài jǐ hào dēngjīkǒu?', vi: 'Xin hỏi chuyến bay đi Hà Nội ở cửa số mấy ạ?' } },
  '护照': { trad: '護照', py: 'hùzhào', pos: 'danh từ', hsk: 3, hv: 'hộ chiếu', rank: 1840, defs: ['hộ chiếu (passport)'], ex: { zh: '办理入住需要出示您的护照。', py: 'Bànlǐ rùzhù xūyào chūshì nín de hùzhào.', vi: 'Làm thủ tục nhận phòng cần xuất trình hộ chiếu của quý khách.' } },
  '延误': { trad: '延誤', py: 'yánwù', pos: 'động từ', hsk: 5, hv: 'diên ngộ', rank: 2940, defs: ['bị trễ; hoãn chuyến (máy bay/tàu)'], ex: { zh: '因为天气原因，航班延误了一个小时。', py: 'Yīnwèi tiānqì yuányīn, hángbān yánwù le yí gè xiǎoshí.', vi: 'Do thời tiết nên chuyến bay bị trễ một tiếng đồng hồ.' } },
  '行李': { trad: '行李', py: 'xíngli', pos: 'danh từ', hsk: 3, hv: 'hành lý', rank: 1710, defs: ['hành lý; vali mang theo'], ex: { zh: '退房后可以把行李寄存在前台吗？', py: 'Tuìfáng hòu kěyǐ bǎ xíngli jìcún zài qiántái ma?', vi: 'Trả phòng xong có thể gửi hành lý ở quầy lễ tân không?' } },

  // School, Office & Interview
  '作业': { trad: '作業', py: 'zuòyè', pos: 'danh từ', hsk: 2, hv: 'tác nghiệp', rank: 1090, defs: ['bài tập về nhà'], ex: { zh: '放学后我先写完作业再玩游戏。', py: 'Fàngxué hòu wǒ xiān xiě wán zuòyè zài wán yóuxì.', vi: 'Tan học con làm xong bài tập trước rồi mới chơi game.' } },
  '复习': { trad: '複習', py: 'fùxí', pos: 'động từ', hsk: 3, hv: 'phục tập', rank: 1580, defs: ['ôn tập bài học'], ex: { zh: '考前一定要认真复习错题本。', py: 'Kǎoqián yídìng yào rènzhēn fùxí cuòtíběn.', vi: 'Trước kỳ thi nhất định phải ôn kỹ sổ câu hay sai.' } },
  '会议': { trad: '會議', py: 'huìyì', pos: 'danh từ', hsk: 3, hv: 'hội nghị', rank: 920, defs: ['cuộc họp; hội nghị'], ex: { zh: '下午三点我们有一个项目会议。', py: 'Xiàwǔ sān diǎn wǒmen yǒu yí gè xiàngmù huìyì.', vi: 'Ba giờ chiều nay chúng ta có một cuộc họp dự án.' } },
  '交接': { trad: '交接', py: 'jiāojiē', pos: 'động từ', hsk: 5, hv: 'giao tiếp', rank: 3110, defs: ['bàn giao công việc / ca trực'], ex: { zh: '请假前我已经把所有文件交接清楚了。', py: 'Qǐngjià qián wǒ yǐjīng bǎ suǒyǒu wénjiàn jiāojiē qīngchu le.', vi: 'Trước khi nghỉ phép tôi đã bàn giao rõ ràng mọi hồ sơ rồi.' } },
  '合同': { trad: '合同', py: 'hétong', pos: 'danh từ', hsk: 4, hv: 'hợp đồng', rank: 1460, defs: ['hợp đồng'], ex: { zh: '签合同前一定要逐条仔细核对。', py: 'Qiān hétong qián yídìng yào zhútiáo zǐxì héduì.', vi: 'Trước khi ký hợp đồng nhất định phải kiểm tra kỹ từng điều khoản.' } },
  '面试': { trad: '面試', py: 'miànshì', pos: 'động từ / danh từ', hsk: 4, hv: 'diện thí', rank: 1960, defs: ['phỏng vấn tuyển dụng / học bổng'], ex: { zh: '明天上午我有一场奖学金面试。', py: 'Míngtiān shàngwǔ wǒ yǒu yì chǎng jiǎngxuéjīn miànshì.', vi: 'Sáng mai mình có một buổi phỏng vấn học bổng.' } },
  '奖学金': { trad: '獎學金', py: 'jiǎngxuéjīn', pos: 'danh từ', hsk: 4, hv: 'tưởng học kim', rank: 2740, defs: ['học bổng'], ex: { zh: '她凭借优异成绩获得了全额奖学金。', py: 'Tā píngjiè yōuyì chéngjì huòdé le quáné jiǎngxuéjīn.', vi: 'Cô ấy nhờ thành tích xuất sắc đã giành học bổng toàn phần.' } },

  // Hospital, Bank & Housing
  '发烧': { trad: '發燒', py: 'fāshāo', pos: 'động từ', hsk: 3, hv: 'phát thiêu', rank: 1790, defs: ['bị sốt; lên cơn sốt'], ex: { zh: '孩子昨晚发烧到三十八度五。', py: 'Háizi zuówǎn fāshāo dào sānshíbā dù wǔ.', vi: 'Bé tối qua bị sốt lên 38,5 độ.' } },
  '挂号': { trad: '掛號', py: 'guàhào', pos: 'động từ', hsk: 4, hv: 'quải hiệu', rank: 2910, defs: ['đăng ký số khám bệnh tại bệnh viện'], ex: { zh: '现在可以直接在手机上提前挂号。', py: 'Xiànzài kěyǐ zhíjiē zài shǒujī shàng tíqián guàhào.', vi: 'Giờ có thể đăng ký khám trước trực tiếp trên điện thoại.' } },
  '剂量': { trad: '劑量', py: 'jìliàng', pos: 'danh từ', hsk: 5, hv: 'tễ lượng', rank: 3740, defs: ['liều lượng thuốc uống'], ex: { zh: '服药前一定要问清楚每天的剂量。', py: 'Fúyào qián yídìng yào wèn qīngchu měitiān de jìliàng.', vi: 'Trước khi uống thuốc nhất định phải hỏi rõ liều dùng mỗi ngày.' } },
  '扫码': { trad: '掃碼', py: 'sǎomǎ', pos: 'động từ', hsk: 3, hv: 'tảo mã', rank: 2340, defs: ['quét mã QR (thanh toán / đăng ký / tra cứu)'], ex: { zh: '请您在这里扫码付款。', py: 'Qǐng nín zài zhèlǐ sǎomǎ fùkuǎn.', vi: 'Mời quý khách quét mã thanh toán ở đây ạ.' } },
  '挂失': { trad: '掛失', py: 'guàshī', pos: 'động từ', hsk: 5, hv: 'quải thất', rank: 3690, defs: ['báo mất & khóa khẩn cấp (thẻ ngân hàng / giấy tờ)'], ex: { zh: '银行卡丢了一定要立刻致电挂失。', py: 'Yínhángkǎ diū le yídìng yào lìkè zhìdiàn guàshī.', vi: 'Mất thẻ ngân hàng nhất định phải gọi báo khóa thẻ ngay.' } },
  '诈骗': { trad: '詐騙', py: 'zhàpiàn', pos: 'động từ / danh từ', hsk: 5, hv: 'trá phiến', rank: 2620, defs: ['lừa đảo chiếm đoạt tài sản'], ex: { zh: '接到陌生转账要求要警惕电信诈骗。', py: 'Jiēdào mòshēng zhuǎnzhàng yāoqiú yào jǐngtì diànxìn zhàpiàn.', vi: 'Nhận yêu cầu chuyển khoản lạ phải cảnh giác lừa đảo qua mạng.' } },
  '房租': { trad: '房租', py: 'fángzū', pos: 'danh từ', hsk: 4, hv: 'phòng tô', rank: 2560, defs: ['tiền thuê nhà'], ex: { zh: '每个月五号前需要交房租。', py: 'Měi gè yuè wǔ hào qián xūyào jiāo fángzū.', vi: 'Trước ngày mùng 5 hằng tháng cần đóng tiền thuê nhà.' } },
  '押金': { trad: '押金', py: 'yājīn', pos: 'danh từ', hsk: 4, hv: 'áp kim', rank: 2810, defs: ['tiền đặt cọc'], ex: { zh: '退房验收没问题后，押金会全额退还。', py: 'Tuìfáng yànshōu méi wèntí hòu, yājīn huì quáné tuìhuán.', vi: 'Sau khi kiểm tra trả phòng ổn thỏa, tiền cọc sẽ được hoàn đủ.' } },
  '物业': { trad: '物業', py: 'wùyè', pos: 'danh từ', hsk: 5, hv: 'vật nghiệp', rank: 2490, defs: ['ban quản lý tòa nhà / chung cư'], ex: { zh: '家里水管漏水可以马上联系物业维修。', py: 'Jiālǐ shuǐguǎn lòushuǐ kěyǐ mǎshàng liánxì wùyè wéixiū.', vi: 'Ống nước nhà bị rò có thể gọi ngay ban quản lý chung cư sửa.' } },

  // Family, Friends, Sports, Tech, Weather, Emergency, Culture
  '预约': { trad: '預約', py: 'yùyuē', pos: 'động từ', hsk: 4, hv: 'dự ước', rank: 1990, defs: ['đặt lịch hẹn trước'], ex: { zh: '看牙医最好提前在网上预约。', py: 'Kàn yáyī zuìhǎo tíqián zài wǎngshàng yùyuē.', vi: 'Đi khám răng tốt nhất nên đặt lịch hẹn online trước.' } },
  '拉伸': { trad: '拉伸', py: 'lāshēn', pos: 'động từ', hsk: 5, hv: 'lạp thân', rank: 3820, defs: ['giãn cơ (trước & sau khi tập thể thao)'], ex: { zh: '跑完步认真拉伸十分钟可以预防酸痛。', py: 'Pǎowán bù rènzhēn lāshēn shí fēnzhōng kěyǐ yùfáng suāntòng.', vi: 'Chạy xong giãn cơ kỹ 10 phút giúp tránh đau nhức.' } },
  '备份': { trad: '備份', py: 'bèifèn', pos: 'động từ / danh từ', hsk: 5, hv: 'bị phận', rank: 2880, defs: ['sao lưu dữ liệu dự phòng'], ex: { zh: '送修手机前一定要先做好云端备份。', py: 'Sòngxiū shǒujī qián yídìng yào xiān zuòhǎo yúnduān bèifèn.', vi: 'Trước khi đem sửa điện thoại nhất định phải sao lưu đám mây.' } },
  '故障': { trad: '故障', py: 'gùzhàng', pos: 'danh từ', hsk: 5, hv: 'cố chướng', rank: 2370, defs: ['sự cố kỹ thuật; trục trặc thiết bị'], ex: { zh: '路由器出现故障，师傅很快上门修好了。', py: 'Lùyóuqì chūxiàn gùzhàng, shīfu hěn kuài shàngmén xiūhǎo le.', vi: 'Bộ phát WiFi gặp sự cố, kỹ thuật viên đến sửa rất nhanh.' } },
  '台风': { trad: '颱風', py: 'táifēng', pos: 'danh từ', hsk: 4, hv: 'đài phong', rank: 2410, defs: ['cơn bão nhiệt đới'], ex: { zh: '台风天尽量留在室内，注意关紧门窗。', py: 'Táifēng tiān jǐnliàng liú zài shìnèi, zhùyì guānjǐn ménchuāng.', vi: 'Ngày có bão cố gắng ở trong nhà, nhớ đóng kín cửa sổ.' } },
  '急救': { trad: '急救', py: 'jíjiù', pos: 'động từ / danh từ', hsk: 5, hv: 'cấp cứu', rank: 2790, defs: ['cấp cứu khẩn cấp; sơ cứu'], ex: { zh: '遇到有人晕倒要立即拨打急救电话。', py: 'Yùdào yǒurén yūndǎo yào lìjí bōdǎ jíjiù diànhuà.', vi: 'Thấy có người ngất xỉu phải lập tức gọi số cấp cứu.' } },
  '拜年': { trad: '拜年', py: 'bàinián', pos: 'động từ', hsk: 4, hv: 'bái niên', rank: 3340, defs: ['chúc Tết; đi thăm chúc mừng năm mới'], ex: { zh: '大年初一全家人一起给外公外婆拜年。', py: 'Dànián chūyī quánjiārén yìqǐ gěi wàigōng wàipó bàinián.', vi: 'Mùng Một Tết cả nhà cùng đi chúc Tết ông bà ngoại.' } },
  '习俗': { trad: '習俗', py: 'xísú', pos: 'danh từ', hsk: 5, hv: 'tập tục', rank: 2720, defs: ['phong tục tập quán truyền thống'], ex: { zh: '越南和中国的春节习俗有很多相似之处。', py: 'Yuènán hé Zhōngguó de Chūnjié xísú yǒu hěnduō xiāngsì zhī chù.', vi: 'Phong tục Tết Việt Nam và Trung Quốc có rất nhiều nét tương đồng.' } },

  // Universal High-Frequency Pragmatic & Grammar Core
  '麻烦': { trad: '麻煩', py: 'máfan', pos: 'động từ / tính từ', hsk: 3, hv: 'ma phiền', rank: 890, defs: ['làm phiền; phiền anh/chị (lời nhờ vả rất lịch sự)', 'rắc rối; phiền phức'], ex: { zh: '麻烦您帮我开一下门。', py: 'Máfan nín bāng wǒ kāi yíxià mén.', vi: 'Phiền anh/chị mở giúp tôi cánh cửa một chút.' } },
  '问题': { trad: '問題', py: 'wèntí', pos: 'danh từ', hsk: 2, hv: 'vấn đề', rank: 310, defs: ['vấn đề; câu hỏi; trục trặc'], ex: { zh: '别担心，这个问题我们可以马上解决。', py: 'Bié dānxīn, zhège wèntí wǒmen kěyǐ mǎshàng jiějué.', vi: 'Đừng lo, vấn đề này chúng ta có thể giải quyết ngay.' } },
  '解决': { trad: '解決', py: 'jiějué', pos: 'động từ', hsk: 3, hv: 'giải quyết', rank: 640, defs: ['giải quyết; xử lý ổn thỏa'], ex: { zh: '大家一起商量，很快解决了困难。', py: 'Dàjiā yìqǐ shāngliang, hěn kuài jiějué le kùnnan.', vi: 'Mọi người cùng bàn bạc, rất nhanh đã giải quyết xong khó khăn.' } },
  '礼貌': { trad: '禮貌', py: 'lǐmào', pos: 'danh từ / tính từ', hsk: 4, hv: 'lễ mạo', rank: 1680, defs: ['lễ phép; lịch sự'], ex: { zh: '说话有礼貌的人最受欢迎。', py: 'Shuōhuà yǒu lǐmào de rén zuì shòu huānyíng.', vi: 'Người ăn nói lịch sự luôn được mọi người yêu quý nhất.' } },
  '冷静': { trad: '冷靜', py: 'lěngjìng', pos: 'tính từ', hsk: 4, hv: 'lãnh tĩnh', rank: 1510, defs: ['bình tĩnh; điềm tĩnh'], ex: { zh: '遇到突发情况一定要保持冷静。', py: 'Yùdào tūfā qíngkuàng yídìng yào bǎochí lěngjìng.', vi: 'Gặp tình huống đột xuất nhất định phải giữ bình tĩnh.' } },
  '确认': { trad: '確認', py: 'quèrèn', pos: 'động từ', hsk: 4, hv: 'xác nhận', rank: 1190, defs: ['xác nhận; kiểm tra lại cho chắc chắn'], ex: { zh: '出发前请再确认一下地址。', py: 'Chūfā qián qǐng zài quèrèn yíxià dìzhǐ.', vi: 'Trước khi xuất phát vui lòng xác nhận lại địa chỉ một lần nữa.' } },
  '感谢': { trad: '感謝', py: 'gǎnxiè', pos: 'động từ', hsk: 3, hv: 'cảm tạ', rank: 840, defs: ['cảm ơn; biết ơn sâu sắc'], ex: { zh: '非常感谢您今天的耐心帮助！', py: 'Fēicháng gǎnxiè nín jīntiān de nàixīn bāngzhù!', vi: 'Vô cùng cảm ơn sự giúp đỡ tận tình của anh/chị hôm nay!' } },
  '理解': { trad: '理解', py: 'lǐjiě', pos: 'động từ', hsk: 4, hv: 'lý giải', rank: 790, defs: ['thấu hiểu; thông cảm lẫn nhau'], ex: { zh: '出门在外大家互相理解，事情就好办多了。', py: 'Chūmén zàiwài dàjiā hùxiāng lǐjiě, shìqing jiù hǎobàn duō le.', vi: 'Ra ngoài ai cũng thông cảm cho nhau thì mọi việc dễ xử lý hơn nhiều.' } },
  '沟通': { trad: '溝通', py: 'gōutōng', pos: 'động từ', hsk: 4, hv: 'câu thông', rank: 1290, defs: ['giao tiếp; trao đổi để hiểu nhau'], ex: { zh: '好好沟通往往能化解大部分误会。', py: 'Hǎohǎo gōutōng wǎngwǎng néng huàjiě dàbùfen wùhuì.', vi: 'Trao đổi nhẹ nhàng thường hóa giải được phần lớn hiểu lầm.' } },
  '核对': { trad: '核對', py: 'héduì', pos: 'động từ', hsk: 5, hv: 'hạch đối', rank: 2540, defs: ['đối chiếu; kiểm tra khớp thông tin'], ex: { zh: '付款前请再核对一次金额和数量。', py: 'Fùkuǎn qián qǐng zài héduì yí cì jīné hé shùliàng.', vi: 'Trước khi thanh toán vui lòng đối chiếu lại số tiền và số lượng.' } },
  '耐心': { trad: '耐心', py: 'nàixīn', pos: 'tính từ / danh từ', hsk: 4, hv: 'nại tâm', rank: 1470, defs: ['kiên nhẫn; nhẫn nại'], ex: { zh: '非常感谢您的耐心等待！', py: 'Fēicháng gǎnxiè nín de nàixīn děngdài!', vi: 'Vô cùng cảm ơn sự kiên nhẫn chờ đợi của quý khách!' } },
  '不好意思': { trad: '不好意思', py: 'bùhǎoyìsi', pos: 'cụm giao tiếp', hsk: 3, hv: 'bất hảo ý tứ', rank: 950, defs: ['ngại quá; xin lỗi (khi làm phiền nhẹ hoặc lỡ lời)', 'ngượng ngùng'], ex: { zh: '不好意思，刚才是我说话太急了。', py: 'Bùhǎoyìsi, gāngcái shì wǒ shuōhuà tài jí le.', vi: 'Ngại quá, lúc nãy là tại tôi nói chuyện hơi nóng vội.' } },
  '千万': { trad: '千萬', py: 'qiānwàn', pos: 'phó từ', hsk: 4, hv: 'thiên vạn', rank: 1150, defs: ['nhất định; tuyệt đối (thường đi với 别 / 要 để nhấn mạnh khuyên nhủ)'], ex: { zh: '雨天骑车千万要减速慢行。', py: 'Yǔtiān qíchē qiānwàn yào jiǎnsù mànxíng.', vi: 'Trời mưa đi xe nhất định phải giảm tốc đi chậm.' } },
  '规定': { trad: '規定', py: 'guīdìng', pos: 'danh từ / động từ', hsk: 4, hv: 'quy định', rank: 780, defs: ['quy định; nội quy', 'định ra nguyên tắc'], ex: { zh: '按照小区规定，外来车辆不能进地库。', py: 'Ànzhào xiǎoqū guīdìng, wàilái chēliàng bù néng jìn dìkù.', vi: 'Theo quy định chung cư, xe ngoài không được xuống hầm.' } },
  '方案': { trad: '方案', py: 'fāngàn', pos: 'danh từ', hsk: 5, hv: 'phương án', rank: 1320, defs: ['phương án; kế hoạch xử lý'], ex: { zh: '这个双赢的方案双方都很满意。', py: 'Zhège shuāngyíng de fāngàn shuāngfāng dōu hěn mǎnyì.', vi: 'Phương án đôi bên cùng có lợi này hai phía đều rất hài lòng.' } },
  '安全': { trad: '安全', py: 'ānquán', pos: 'tính từ / danh từ', hsk: 3, hv: 'an toàn', rank: 610, defs: ['an toàn; bình an'], ex: { zh: '无论多忙，安全永远放在第一位。', py: 'Wúlùn duō máng, ānquán yǒngyuǎn fàng zài dì yī wèi.', vi: 'Dù bận đến đâu, an toàn luôn đặt lên hàng đầu.' } }
};

export function hydrateScenarioToken(raw) {
  if (!raw) return null;
  const zh = Array.isArray(raw) ? String(raw[0] || '') : String(raw.zh || '');
  const fallbackPy = Array.isArray(raw) ? String(raw[1] || '') : String(raw.pinyin || '');
  const fallbackVi = Array.isArray(raw) ? String(raw[2] || '') : String(raw.vi || '');
  const fallbackHsk = Array.isArray(raw) ? Number(raw[3] || 3) : Number(raw.hsk || 3);

  const lex = SCENARIO_LEXICON[zh];
  if (lex) {
    return {
      zh,
      traditional: lex.trad,
      pinyin: lex.py,
      vi: lex.defs[0],
      pos: lex.pos,
      hsk: lex.hsk,
      hanViet: lex.hv,
      freqRank: lex.rank,
      defs: lex.defs,
      extraExample: lex.ex
    };
  }
  return {
    zh,
    traditional: zh,
    pinyin: fallbackPy,
    vi: fallbackVi,
    pos: /[\u4e00-\u9fff]/.test(zh) ? 'từ ngữ' : '',
    hsk: fallbackHsk,
    hanViet: '',
    freqRank: 0,
    defs: fallbackVi ? [fallbackVi] : [],
    extraExample: null
  };
}
