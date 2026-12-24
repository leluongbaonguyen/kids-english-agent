/**
 * scenarioThemeBlueprints.js
 * 20 Authentic Real-Life Domain Blueprints powering 1,000 Scenarios × 20 Pages = 20,000 Interactive Pages.
 * Each theme has bespoke real-world roles, items, places, domain friction points, resolutions & cultural tips
 * so EVERY scenario reads like a vivid, realistic, grammatically rich Chinese–Vietnamese everyday story!
 */

export const DOMAIN_BLUEPRINTS = {
  delivery_rider: {
    roles: { a: ['阿杰', 'Tài xế mới'], b: ['陈师傅', 'Sư phụ giao hàng'], c: ['张先生', 'Khách đặt đơn'] },
    items: [
      { zh: '牛肉面套餐', py: 'niúròumiàn tàocān', vi: 'suất mì bò nóng', en: 'hot beef noodle combo' },
      { zh: '两杯冰奶茶', py: 'liǎng bēi bīng nǎichá', vi: 'hai ly trà sữa đá', en: 'two iced milk teas' },
      { zh: '热汤麻辣烫', py: 'rètāng málàtàng', vi: 'phần lẩu cay nóng', en: 'hot spicy soup bowl' },
      { zh: '生日小蛋糕', py: 'shēngrì xiǎo dàngāo', vi: 'bánh sinh nhật nhỏ', en: 'birthday cake' },
      { zh: '午餐便当', py: 'wǔcān biàndāng', vi: 'hộp cơm trưa văn phòng', en: 'office lunch bento' }
    ],
    places: [
      { zh: 'A栋大堂', py: 'A dòng dàtáng', vi: 'sảnh tòa A' },
      { zh: '小区北门', py: 'xiǎoqū běimén', vi: 'cổng Bắc chung cư' },
      { zh: '写字楼外卖架', py: 'xiězìlóu wàimàijià', vi: 'kệ giao hàng cao ốc' },
      { zh: '保安岗亭', py: 'bǎoān gǎngtíng', vi: 'chốt bảo vệ' },
      { zh: '一楼快递柜', py: 'yīlóu kuàidìguì', vi: 'tủ giao nhận tầng 1' }
    ],
    ruleZh: '保安不让骑手上楼',
    rulePy: 'bǎoān bú ràng qíshǒu shàng lóu',
    ruleVi: 'bảo vệ quy định không cho tài xế lên lầu',
    proofZh: '拍照发给顾客并向平台报备',
    proofPy: 'pāizhào fā gěi gùkè bìng xiàng píngtái bàobèi',
    proofVi: 'chụp ảnh gửi khách và báo cáo lên hệ thống',
    solutionZh: '放进保温箱再交到一楼外卖架',
    solutionPy: 'fàng jìn bǎowēnxiāng zài jiāo dào yīlóu wàimàijià',
    solutionVi: 'giữ ấm cẩn thận rồi đặt gọn tại kệ tầng 1',
    careZh: '雨天路滑，您下来取餐一定慢点走',
    carePy: 'yǔtiān lù huá, nín xiàlái qǔcān yídìng màn diǎn zǒu',
    careVi: 'trời mưa đường trơn, anh xuống lấy đồ ăn nhớ đi chậm cẩn thận',
    rewardZh: '五星好评',
    rewardPy: 'wǔxīng hǎopíng',
    rewardVi: 'đánh giá 5 sao'
  },
  cafe_boba: {
    roles: { a: ['小琳', 'Khách uống trà'], b: ['小雨', 'Nhân viên pha chế'], c: ['店长', 'Quản lý quán'] },
    items: [
      { zh: '少冰半糖珍珠奶茶', py: 'shǎobīng bàntáng zhēnzhū nǎichá', vi: 'trà sữa trân châu ít đá nửa đường', en: 'less-ice half-sugar boba tea' },
      { zh: '热燕麦拿铁咖啡', py: 'rè yànmài nátiě kāfēi', vi: 'cà phê latte sữa yến mạch nóng', en: 'hot oat-milk latte' },
      { zh: '芝士茉莉绿茶', py: 'zhīshì mòlì lǜchá', vi: 'trà xanh nhài kem phô mai', en: 'cheese jasmine green tea' },
      { zh: '去冰美式咖啡', py: 'qùbīng měishì kāfēi', vi: 'cà phê Americano không đá', en: 'no-ice Americano' },
      { zh: '芋泥波波奶茶', py: 'yùní bōbō nǎichá', vi: 'trà sữa khoai môn trân châu', en: 'taro bobo milk tea' }
    ],
    places: [
      { zh: '点单柜台', py: 'diǎndān guìtái', vi: 'quầy gọi đồ uống' },
      { zh: '取餐窗口', py: 'qǔcān chuāngkǒu', vi: 'ô nhận nước' },
      { zh: '靠窗座位', py: 'kàochuāng zuòwèi', vi: 'bàn cạnh cửa sổ' },
      { zh: '吧台旁边', py: 'bātái pángbiān', vi: 'cạnh quầy pha chế' },
      { zh: '自助打包台', py: 'zìzhù dǎbāotái', vi: 'bàn tự lấy ống hút túi mang về' }
    ],
    ruleZh: '现煮珍珠刚卖完需要等五分钟',
    rulePy: 'xiànzhǔ zhēnzhū gāng màiwán xūyào děng wǔ fēnzhōng',
    ruleVi: 'mẻ trân châu mới nấu vừa hết cần chờ 5 phút',
    proofZh: '出示小票上的取餐号和备注',
    proofPy: 'chūshì xiǎopiào shàng de qǔcānhào hé bèizhù',
    proofVi: 'đưa hóa đơn ghi rõ số lấy nước và ghi chú độ ngọt',
    solutionZh: '免费帮您重新现做一杯并配好保温袋',
    solutionPy: 'miǎnfèi bāng nín chóngxīn xiànzuò yì bēi bìng pèihǎo bǎowēndài',
    solutionVi: 'pha mới hoàn toàn miễn phí và tặng kèm túi giữ nhiệt',
    careZh: '杯子有点烫手，帮您套上隔热杯套',
    carePy: 'bēizi yǒudiǎn tàngshǒu, bāng nín tào shàng gérè bēitào',
    careVi: 'ly hơi nóng tay, mình bọc thêm vòng cách nhiệt cho bạn nhé',
    rewardZh: '下次免单积分券',
    rewardPy: 'xiàcì miǎndān jīfēnquàn',
    rewardVi: 'phiếu tích điểm đổi nước miễn phí lần sau'
  },
  restaurant_food: {
    roles: { a: ['小陈', 'Thực khách'], b: ['服务员', 'Nhân viên phục vụ'], c: ['大堂经理', 'Quản lý sảnh'] },
    items: [
      { zh: '清蒸鲈鱼招牌菜', py: 'qīngzhēng lúyú zhāopáicài', vi: 'món cá vược hấp đặc sản', en: 'steamed sea bass specialty' },
      { zh: '不辣番茄牛肉火锅', py: 'búlà fānqié niúròu huǒguō', vi: 'nồi lẩu bò cà chua không cay', en: 'mild tomato beef hotpot' },
      { zh: '手工鲜虾饺子', py: 'shǒugōng xiānxiā jiǎozi', vi: 'sủi cảo tôm tươi làm tay', en: 'handmade shrimp dumplings' },
      { zh: '蒜蓉清炒时蔬', py: 'suànróng qīngchǎo shíshū', vi: 'rau theo mùa xào tỏi thanh đạm', en: 'garlic stir-fried greens' },
      { zh: '越南特色牛肉粉', py: 'Yuènán tèsè niúròufěn', vi: 'tô phở bò đặc sản Việt Nam', en: 'authentic Vietnamese beef pho' }
    ],
    places: [
      { zh: '二楼靠窗包间', py: 'èrlóu kàochuāng bāojiān', vi: 'phòng riêng tầng 2 cạnh cửa sổ' },
      { zh: '大厅六号桌', py: 'dàtīng liùhào zhuō', vi: 'bàn số 6 sảnh chính' },
      { zh: '收银买单处', py: 'shōuyín mǎidānchù', vi: 'quầy thanh toán nhà hàng' },
      { zh: '儿童餐椅区', py: 'értóng cānyǐqū', vi: 'khu bàn gia đình có ghế trẻ em' },
      { zh: '夜市美食摊', py: 'yèshì měishítān', vi: 'gian ẩm thực phố đêm' }
    ],
    ruleZh: '周末饭点客人多，后厨按点单顺序出菜',
    rulePy: 'zhōumò fàndiǎn kèrén duō, hòuchú àn diǎndān shùnxù chūcài',
    ruleVi: 'cuối tuần giờ ăn rất đông, bếp ra món đúng theo thứ tự gọi',
    proofZh: '对照菜单明细重新核对每一道菜',
    proofPy: 'duìzhào càidān míngxì chóngxīn héduì měi yí dào cài',
    proofVi: 'đối chiếu lại thực đơn và từng món trên hóa đơn',
    solutionZh: '立刻退掉多算的菜品并赠送一盘新鲜水果',
    solutionPy: 'lìkè tuìdiào duōsuàn de càipǐn bìng zèngsòng yì pán xīnxiān shuǐguǒ',
    solutionVi: 'hủy ngay món tính dư và tặng kèm đĩa trái cây tươi',
    careZh: '吃不完的菜我帮您用环保打包盒装好',
    carePy: 'chī bu wán de cài wǒ bāng nín yòng huánbǎo dǎbāohé zhuānghǎo',
    careVi: 'món ăn còn dư mình đóng hộp gọn gàng giúp anh chị mang về tránh lãng phí',
    rewardZh: '全家满意的美味晚餐',
    rewardPy: 'quánjiā mǎnyì de měiwèi wǎncān',
    rewardVi: 'bữa tối ngon miệng trọn vẹn cho cả nhà'
  },
  supermarket_market: {
    roles: { a: ['林阿姨', 'Người đi chợ'], b: ['收银员', 'Thu ngân siêu thị'], c: ['客服主管', 'Quản lý CSKH'] },
    items: [
      { zh: '当季新鲜有机草莓', py: 'dāngjì xīnxiān yǒujī cǎoméi', vi: 'dâu tây hữu cơ tươi trong mùa', en: 'fresh organic strawberries' },
      { zh: '低脂鲜牛奶', py: 'dīzhī xiān niúnǎi', vi: 'hộp sữa tươi ít béo', en: 'low-fat fresh milk' },
      { zh: '进口橄榄油', py: 'jìnkǒu gǎnlǎnyóu', vi: 'chai dầu ô liu nhập khẩu', en: 'imported olive oil' },
      { zh: '鲜活海虾', py: 'xiānhuó hǎixiā', vi: 'tôm biển tươi sống', en: 'live sea shrimp' },
      { zh: '全麦吐司面包', py: 'quánmài tǔsī miànbāo', vi: 'bánh mì nguyên cám mới ra lò', en: 'whole-wheat toast bread' }
    ],
    places: [
      { zh: '生鲜蔬果区', py: 'shēngxiān shūguǒqū', vi: 'quầy rau củ quả tươi sống' },
      { zh: '自助收银台', py: 'zìzhù shōuyíntái', vi: 'quầy tự quét mã thanh toán' },
      { zh: '冷链奶制品货架', py: 'lěngliàn nǎizhìpǐn huòjià', vi: 'tủ lạnh sữa và đồ mát' },
      { zh: '服务中心退换台', py: 'fúwù zhōngxīn tuìhuàntái', vi: 'quầy đổi trả dịch vụ khách hàng' },
      { zh: '传统早市摊位', py: 'chuántǒng zǎoshì tānwèi', vi: 'gian hàng chợ sáng truyền thống' }
    ],
    ruleZh: '特价生鲜商品需要在称重台先贴好价格标签',
    rulePy: 'tèjià shēngxiān shāngpǐn xūyào zài chēngzhòngtái xiān tiēhǎo jiàgé biāoqiān',
    ruleVi: 'hàng tươi sống giảm giá cần cân và dán mã vạch trước khi ra quầy',
    proofZh: '出示购物小票并查看商品保质期',
    proofPy: 'chūshì gòuwù xiǎopiào bìng chákàn shāngpǐn bǎozhìqī',
    proofVi: 'kiểm tra biên lai mua hàng cùng hạn sử dụng in trên hộp',
    solutionZh: '马上为您更换最新日期的完好商品并享受会员打折',
    solutionPy: 'mǎshàng wèi nín gēnghuàn zuìxīn rìqī de wánhǎo shāngpǐn bìng xiǎngshòu huìyuán dǎzhé',
    solutionVi: 'đổi ngay hộp date mới nhất nguyên vẹn và áp mã giảm giá thành viên',
    careZh: '您自带环保袋真环保，我帮您把易压水果放最上面',
    carePy: 'nín zìdài huánbǎodài zhēn huánbǎo, wǒ bāng nín bǎ yìyā shuǐguǒ fàng zuì shàngmiàn',
    careVi: 'cô mang túi vải thật văn minh, cháu xếp trái cây dễ dập lên trên cùng nhé',
    rewardZh: '实惠又放心的购物体验',
    rewardPy: 'shíhuì yòu fàngxīn de gòuwù tǐyàn',
    rewardVi: 'chuyến đi chợ vừa tiết kiệm vừa yên tâm'
  },
  shopping_mall: {
    roles: { a: ['小美', 'Khách mua sắm'], b: ['导购员', 'Nhân viên tư vấn'], c: ['店长', 'Cửa hàng trưởng'] },
    items: [
      { zh: '浅色防风外套', py: 'qiǎnsè fángfēng wàitào', vi: 'chiếc áo khoác gió màu sáng', en: 'light windbreaker jacket' },
      { zh: '透气慢跑运动鞋', py: 'tòuqì mànpǎo yùndòngxié', vi: 'đôi giày chạy bộ thoáng khí', en: 'breathable running shoes' },
      { zh: '真丝围巾礼盒', py: 'zhēnsī wéijīn lǐhé', vi: 'hộp quà khăn lụa tặng mẹ', en: 'silk scarf gift box' },
      { zh: '简约通勤双肩包', py: 'jiǎnyuē tōngqín shuāngjiānbāo', vi: 'ba lô đi làm tối giản', en: 'minimalist commuter backpack' },
      { zh: '纯棉连衣裙', py: 'chúnmián liányīqún', vi: 'váy cotton mềm mại', en: 'pure cotton dress' }
    ],
    places: [
      { zh: '三楼服装试衣间', py: 'sānlóu fúzhuāng shìyījiān', vi: 'phòng thử đồ tầng 3' },
      { zh: '运动品牌专柜', py: 'yùndòng pǐnpái zhuānguì', vi: 'gian hàng thể thao chính hãng' },
      { zh: '商场一楼服务台', py: 'shāngchǎng yīlóu fúwùtái', vi: 'quầy thông tin tầng 1' },
      { zh: '换季特惠专区', py: 'huànjì tèhuì zhuānqū', vi: 'khu giảm giá cuối mùa' },
      { zh: '收银开票窗口', py: 'shōuyín kāipiào chuāngkǒu', vi: 'quầy thanh toán & xuất hóa đơn' }
    ],
    ruleZh: '七天无理由退换需要保留完整吊牌和购物小票',
    rulePy: 'qī tiān wú lǐyóu tuìhuàn xūyào bǎoliú wánzhěng diàopái hé gòuwù xiǎopiào',
    ruleVi: 'đổi trả trong 7 ngày cần giữ nguyên tem mác và hóa đơn mua hàng',
    proofZh: '一起检查做工、尺码和发票抬头信息',
    proofPy: 'yìqǐ jiǎnchá zuògōng, chǐmǎ hé fāpiào táitóu xìnxī',
    proofVi: 'kiểm tra kỹ đường may, cỡ áo và thông tin xuất hóa đơn',
    solutionZh: '从仓库调出全新大一码并叠加满减打折',
    solutionPy: 'cóng cāngkù diàochū quánxīn dàyìmǎ bìng diéjiā mǎnjiǎn dǎzhé',
    solutionVi: 'lấy ngay chiếc mới nguyên lớn hơn 1 cỡ và áp thêm khuyến mãi giảm giá',
    careZh: '礼盒我帮您系上丝带，再多放一张祝福卡片',
    carePy: 'lǐhé wǒ bāng nín jìshàng sīdài, zài duō fàng yì zhāng zhùfú kǎpiàn',
    careVi: 'hộp quà mình thắt ruy-băng xinh xắn kèm thêm tấm thiệp chúc mừng nhé',
    rewardZh: '称心如意的精选好物',
    rewardPy: 'chènxīn rúyì de jīngxuǎn hǎowù',
    rewardVi: 'món đồ ưng ý đúng gu đúng giá'
  },
  transport_metro: {
    roles: { a: ['小周', 'Hành khách'], b: ['王师傅', 'Tài xế xe công nghệ'], c: ['站务员', 'Nhân viên nhà ga'] },
    items: [
      { zh: '二号线换乘路线', py: 'èr hàoxiàn huànchéng lùxiàn', vi: 'tuyến chuyển tàu điện số 2', en: 'Metro Line 2 transfer route' },
      { zh: '机场高速避堵路线', py: 'jīchǎng gāosù bìdǔ lùxiàn', vi: 'lộ trình tránh kẹt xe ra sân bay', en: 'expressway bypass to airport' },
      { zh: '手机交通扫码卡', py: 'shǒujī jiāotōng sǎomǎkǎ', vi: 'thẻ QR đi tàu điện trên điện thoại', en: 'mobile transit QR pass' },
      { zh: '落在后座的折叠雨伞', py: 'luò zài hòuzuò de zhédié yǔsǎn', vi: 'chiếc ô gấp để quên ở ghế sau', en: 'folding umbrella left on back seat' },
      { zh: '实体公交充值卡', py: 'shítǐ gōngjiāo chōngzhíkǎ', vi: 'thẻ xe buýt cần nạp thêm tiền', en: 'physical bus top-up card' }
    ],
    places: [
      { zh: '地铁换乘大厅', py: 'dìtiě huànchéng dàtīng', vi: 'sảnh chuyển tuyến ga tàu điện' },
      { zh: '网约车上车点', py: 'wǎngyuēchē shàngchēdiǎn', vi: 'điểm đón xe công nghệ' },
      { zh: '自动售票机前', py: 'zìdòng shòupiàojī qián', vi: 'trước máy bán vé tự động' },
      { zh: '早高峰主干道', py: 'zǎogāofēng zhǔgàndào', vi: 'trục đường chính giờ cao điểm sáng' },
      { zh: '失物招领窗口', py: 'shīwù zhāolǐng chuāngkǒu', vi: 'quầy nhận lại đồ thất lạc' }
    ],
    ruleZh: '上车前需要核对手机尾号并系好后排安全带',
    rulePy: 'shàngchē qián xūyào héduì shǒujī wěihào bìng jìhǎo hòupái ānquándài',
    ruleVi: 'lên xe cần đọc đúng 4 số cuối điện thoại và thắt dây an toàn',
    proofZh: '查看行程订单和车牌号记录',
    proofPy: 'chákàn xíngchéng dìngdān hé chēpáihào jìlù',
    proofVi: 'kiểm tra mã chuyến đi và biển số xe trên ứng dụng',
    solutionZh: '先走高架桥避开堵车路段，准时安全送到目的地',
    solutionPy: 'xiān zǒu gāojiàqiáo bìkāi dǔchē lùduàn, zhǔnshí ānquán sòngdào mùdìdì',
    solutionVi: 'đi cầu vượt tránh đoạn kẹt xe để đến nơi an toàn đúng giờ',
    careZh: '下车开门前先看后方来车，带好随身手机和雨伞',
    carePy: 'xiàchē kāimén qián xiān kàn hòufāng láichē, dàihǎo suíshēn shǒujī hé yǔsǎn',
    careVi: 'trước khi mở cửa nhớ quan sát xe phía sau và kiểm tra đủ điện thoại, ô dù',
    rewardZh: '一路平安顺畅的出行',
    rewardPy: 'yílù píngān shùnchàng de chūxíng',
    rewardVi: 'chuyến đi suôn sẻ đúng giờ và an toàn'
  },
  travel_hotel: {
    roles: { a: ['明安', 'Du khách'], b: ['前台接待', 'Lễ tân khách sạn'], c: ['地勤专员', 'Nhân viên sân bay'] },
    items: [
      { zh: '靠窗登机座位', py: 'kàochuāng dēngjī zuòwèi', vi: 'ghế ngồi gần cửa sổ máy bay', en: 'window boarding seat' },
      { zh: '含双早海景大床房', py: 'hán shuāngzǎo hǎijǐng dàchuángfáng', vi: 'phòng giường lớn hướng biển kèm bữa sáng', en: 'sea-view room with breakfast' },
      { zh: '大件托运行李箱', py: 'dàjiàn tuōyùn xínglixiāng', vi: 'vali ký gửi cỡ lớn', en: 'large checked suitcase' },
      { zh: '改签后的下一趟航班', py: 'gǎiqiān hòu de xià yí tàng hángbān', vi: 'chuyến bay kế tiếp sau khi đổi vé', en: 'rebooked next flight' },
      { zh: '古城双语导览预约', py: 'gǔchéng shuāngyǔ dǎolǎn yùyuē', vi: 'lịch hướng dẫn tham quan phố cổ song ngữ', en: 'bilingual old-town tour booking' }
    ],
    places: [
      { zh: '国际出发值机柜台', py: 'guójì chūfā zhíjī guìtái', vi: 'quầy làm thủ tục sân bay quốc tế' },
      { zh: 'B区登机口通道', py: 'B qū dēngjīkǒu tōngdào', vi: 'lối ra cửa lên máy bay khu B' },
      { zh: '酒店一楼大堂前台', py: 'jiǔdiàn yīlóu dàtáng qiántái', vi: 'sảnh lễ tân tầng 1 khách sạn' },
      { zh: '免费行李寄存室', py: 'miǎnfèi xíngli jìcúnshì', vi: 'phòng gửi hành lý miễn phí' },
      { zh: '景区游客中心', py: 'jǐngqū yóukè zhōngxīn', vi: 'trung tâm hỗ trợ du khách' }
    ],
    ruleZh: '办理入住和改签必须出示本人有效护照和订单',
    rulePy: 'bànlǐ rùzhù hé gǎiqiān bìxū chūshì běnrén yǒuxiào hùzhào hé dìngdān',
    ruleVi: 'nhận phòng và đổi chuyến bắt buộc xuất trình hộ chiếu hợp lệ cùng mã đặt chỗ',
    proofZh: '核对护照姓名、航班号和入住日期',
    proofPy: 'héduì hùzhào xìngmíng, hángbānhào hé rùzhù rìqī',
    proofVi: 'đối chiếu chính xác tên hộ chiếu, số hiệu chuyến bay và ngày nhận phòng',
    solutionZh: '为您免费升级安静高楼层房间并安排优先通道',
    solutionPy: 'wèi nín miǎnfèi shēngjí ānjìng gāolóucéng fángjiān bìng ānpái yōuxiān tōngdào',
    solutionVi: 'nâng cấp miễn phí lên phòng tầng cao yên tĩnh và hỗ trợ lối ưu tiên',
    careZh: '明天早餐七点开始，出门逛古城记得涂防晒带水',
    carePy: 'míngtiān zǎocān qīdiǎn kāishǐ, chūmén guàng gǔchéng jìde tú fángshài dàishuǐ',
    careVi: 'bữa sáng mở từ 7 giờ, ra ngoài dạo phố cổ nhớ thoa kem chống nắng và mang nước',
    rewardZh: '难忘舒心的旅途回忆',
    rewardPy: 'nánwàng shūxīn de lǚtú huíyì',
    rewardVi: 'chuyến du lịch đáng nhớ và thoải mái'
  },
  school_class: {
    roles: { a: ['小宇', 'Học sinh'], b: ['李老师', 'Giáo viên chủ nhiệm'], c: ['同桌小涵', 'Bạn cùng bàn'] },
    items: [
      { zh: '英语和汉语听写作业', py: 'Yīngyǔ hé Hànyǔ tīngxiě zuòyè', vi: 'bài nghe chép song ngữ Anh–Trung', en: 'bilingual dictation homework' },
      { zh: '小组展示演示文稿', py: 'xiǎozǔ zhǎnshì yǎnshì wéngǎo', vi: 'bài thuyết trình nhóm trên lớp', en: 'group class presentation' },
      { zh: '图书馆参考词典', py: 'túshūguǎn cānkǎo cídiǎn', vi: 'cuốn từ điển tham khảo thư viện', en: 'library reference dictionary' },
      { zh: '期末考试复习提纲', py: 'qīmò kǎoshì fùxí tígāng', vi: 'đề cương ôn tập thi cuối kỳ', en: 'final exam review outline' },
      { zh: '社团招新报名表', py: 'shètuán zhāoxīn bàomíngbiǎo', vi: 'đơn đăng ký câu lạc bộ trường', en: 'school club signup form' }
    ],
    places: [
      { zh: '明亮的教室前排', py: 'míngliàng de jiàoshì qiánpái', vi: 'dãy bàn đầu lớp học sáng sủa' },
      { zh: '学校图书馆借阅台', py: 'xuéxiào túshūguǎn jièyuètái', vi: 'quầy mượn sách thư viện trường' },
      { zh: '班主任办公室', py: 'bānzhǔrèn bàngōngshì', vi: 'văn phòng giáo viên chủ nhiệm' },
      { zh: '校园林荫操场', py: 'xiàoyuán línyīn cāochǎng', vi: 'sân trường rợp bóng cây' },
      { zh: '学生食堂窗口', py: 'xuéshēng shítáng chuāngkǒu', vi: 'quầy lấy cơm căng tin trường' }
    ],
    ruleZh: '课堂上有疑问先举手，小组分工要互相配合',
    rulePy: 'kètáng shàng yǒu yíwèn xiān jǔshǒu, xiǎozǔ fēngōng yào hùxiāng pèihé',
    ruleVi: 'trong lớp có thắc mắc nhớ giơ tay trước, làm nhóm cần phối hợp ăn ý',
    proofZh: '翻开笔记本和错题本一起对照例句',
    proofPy: 'fānkāi bǐjìběn hé cuòtíběn yìqǐ duìzhào lìjù',
    proofVi: 'mở sổ ghi chép và sổ câu sai ra đối chiếu từng ví dụ',
    solutionZh: '放学后留二十分钟一起梳理重点并补齐笔记',
    solutionPy: 'fàngxué hòu liú èrshí fēnzhōng yìqǐ shūlǐ zhòngdiǎn bìng bǔqí bǐjì',
    solutionVi: 'tan học nán lại 20 phút cùng hệ thống kiến thức và chép đủ bài',
    careZh: '身体不舒服一定要按时喝温水休息，落下的笔记我借你看',
    carePy: 'shēntǐ bù shūfu yídìng yào ànshí hē wēnshuǐ xiūxi, làxià de bǐjì wǒ jiè nǐ kàn',
    careVi: 'người mệt nhớ uống nước ấm nghỉ ngơi đúng giờ, bài chép thiếu mình cho bạn mượn',
    rewardZh: '稳步提升的优异成绩',
    rewardPy: 'wěnbù tíshēng de yōuyì chéngjì',
    rewardVi: 'thành tích học tập tiến bộ rõ rệt'
  },
  office_work: {
    roles: { a: ['小王', 'Chuyên viên dự án'], b: ['林经理', 'Quản lý dự án'], c: ['同事小赵', 'Đồng nghiệp'] },
    items: [
      { zh: '本周项目进度报表', py: 'běnzhōu xiàngmù jìndù bàobiǎo', vi: 'báo cáo tiến độ dự án tuần này', en: 'weekly project progress report' },
      { zh: '合作合同核心条款', py: 'hézuò hétong héxīn tiáokuǎn', vi: 'điều khoản trọng tâm hợp đồng hợp tác', en: 'key contract terms' },
      { zh: '客户临时修改需求', py: 'kèhù línshí xiūgǎi xūqiú', vi: 'yêu cầu chỉnh sửa gấp từ khách hàng', en: 'urgent client revision request' },
      { zh: '休假工作交接清单', py: 'xiūjià gōngzuò jiāojiē qīngdān', vi: 'danh sách bàn giao công việc trước kỳ nghỉ', en: 'leave handover checklist' },
      { zh: '跨部门会议纪要', py: 'kuàbùmén huìyì jìyào', vi: 'biên bản cuộc họp liên phòng ban', en: 'cross-team meeting minutes' }
    ],
    places: [
      { zh: '八楼大会议室', py: 'bālóu dà huìyìshì', vi: 'phòng họp lớn tầng 8' },
      { zh: '开放办公工位', py: 'kāifàng bàngōng gōngwèi', vi: 'khu bàn làm việc nhóm' },
      { zh: '公司茶水间', py: 'gōngsī cháshuǐjiān', vi: 'góc pantry pha cà phê công ty' },
      { zh: '线上视频会议室', py: 'xiànshàng shìpín huìyìshì', vi: 'phòng họp trực tuyến' },
      { zh: '数据分析白板前', py: 'shùjù fēnxī báibǎn qián', vi: 'trước bảng trắng phân tích số liệu' }
    ],
    ruleZh: '重要改动必须发邮件书面确认并同步给团队',
    rulePy: 'zhòngyào gǎidòng bìxū fā yóujiàn shūmiàn quèrèn bìng tóngbù gěi tuánduì',
    ruleVi: 'mọi thay đổi lớn đều phải xác nhận qua email và đồng bộ cả nhóm',
    proofZh: '对照历史版本数据和会议纪要逐项核对',
    proofPy: 'duìzhào lìshǐ bǎnběn shùjù hé huìyì jìyào zhúxiàng héduì',
    proofVi: 'đối chiếu lại phiên bản số liệu cũ và biên bản cuộc họp',
    solutionZh: '拆分优先级，先保障核心模块按期上线再迭代细节',
    solutionPy: 'chāifēn yōuxiānjí, xiān bǎozhàng héxīn mókuài ànqī shàngxiàn zài diédài xìjié',
    solutionVi: 'chia thứ tự ưu tiên, đảm bảo hạng mục lõi ra mắt đúng hạn rồi tối ưu chi tiết',
    careZh: '大家连轴转辛苦了，下午茶我请大家喝咖啡提提神',
    carePy: 'dàjiā liánzhóuzhuàn xīnkǔ le, xiàwǔchá wǒ qǐng dàjiā hē kāfēi títíshén',
    careVi: 'mọi người làm việc liên tục vất vả rồi, chiều nay mình mời cả nhóm cà phê cho tỉnh táo',
    rewardZh: '团队默契与客户高度认可',
    rewardPy: 'tuánduì mòqì yǔ kèhù gāodù rènkě',
    rewardVi: 'sự ăn ý của cả nhóm và đánh giá cao từ khách hàng'
  },
  hospital_health: {
    roles: { a: ['小李', 'Bệnh nhân'], b: ['王医生', 'Bác sĩ trực'], c: ['值班药师', 'Dược sĩ'] },
    items: [
      { zh: '低烧咳嗽症状记录', py: 'dīshāo késou zhèngzhuàng jìlù', vi: 'triệu chứng sốt nhẹ kèm ho khan', en: 'mild fever and cough symptoms' },
      { zh: '退烧药服用剂量说明', py: 'tuìshāoyào fúyào jìliàng shuōmíng', vi: 'hướng dẫn liều dùng thuốc hạ sốt', en: 'fever medicine dosage instructions' },
      { zh: '青霉素药物过敏史', py: 'qīngméisù yàowù guòmǐnshǐ', vi: 'tiền sử dị ứng thuốc kháng sinh', en: 'penicillin allergy history' },
      { zh: '年度全面体检报告', py: 'niándù quánmiàn tǐjiǎn bàogào', vi: 'kết quả khám sức khỏe tổng quát năm', en: 'annual medical checkup report' },
      { zh: '运动扭伤冰敷护具', py: 'yùndòng niǔshāng bīngfū hùjù', vi: 'túi chườm lạnh cố định cổ chân bong gân', en: 'ice pack for sprained ankle' }
    ],
    places: [
      { zh: '医院门诊挂号大厅', py: 'yīyuàn ménzhěn guàhào dàtīng', vi: 'sảnh đăng ký khám bệnh viện' },
      { zh: '内科三号诊室', py: 'nèikē sānhào zhěnshì', vi: 'phòng khám nội số 3' },
      { zh: '扫码取报告机前', py: 'sǎomǎ qǔ bàogàojī qián', vi: 'máy quét mã lấy kết quả xét nghiệm' },
      { zh: '社区药店咨询台', py: 'shèqū yàodiàn zīxúntái', vi: 'quầy tư vấn hiệu thuốc' },
      { zh: '口腔科预约前台', py: 'kǒuqiāngkē yùyuē qiántái', vi: 'quầy hẹn khám nha khoa' }
    ],
    ruleZh: '开药前必须如实告知过敏史和目前正在服用的药物',
    rulePy: 'kāiyào qián bìxū rúshí gàozhī guòmǐnshǐ hé mùqián zhèngzài fúyòng de yàowù',
    ruleVi: 'trước khi kê đơn bắt buộc báo rõ tiền sử dị ứng và thuốc đang dùng',
    proofZh: '出示医保卡、体温记录和电子化验单',
    proofPy: 'chūshì yībǎokǎ, tǐwēn jìlù hé diànzǐ huàyàndān',
    proofVi: 'đưa thẻ bảo hiểm y tế, bảng đo nhiệt độ và phiếu xét nghiệm',
    solutionZh: '先做对症温和调理，饭后按剂量服药并三天后复查',
    solutionPy: 'xiān zuò duìzhèng wēnhé tiáolǐ, fànhòu àn jìliàng fúyào bìng sān tiān hòu fùchá',
    solutionVi: 'điều trị nhẹ nhàng đúng triệu chứng, uống đúng liều sau ăn và tái khám sau 3 ngày',
    careZh: '这几天饮食清淡少吃辛辣，多喝温水保证充足睡眠',
    carePy: 'zhè jǐ tiān yǐnshí qīngdàn shǎochī xīnlà, duō hē wēnshuǐ bǎozhèng chōngzú shuìmián',
    careVi: 'mấy hôm nay ăn uống thanh đạm, hạn chế đồ cay, uống nhiều nước ấm và ngủ đủ giấc nhé',
    rewardZh: '早日康复的安心保障',
    rewardPy: 'zǎorì kāngfù de ānxīn bǎozhàng',
    rewardVi: 'sự an tâm và mau chóng bình phục sức khỏe'
  },
  bank_payment: {
    roles: { a: ['小郑', 'Khách giao dịch'], b: ['柜台专员', 'Giao dịch viên'], c: ['大堂主管', 'Quản lý chi nhánh'] },
    items: [
      { zh: '新办芯片借记卡', py: 'xīnbàn xīnpiàn jièjìkǎ', vi: 'thẻ ghi nợ gắn chip mới mở', en: 'new chip debit card' },
      { zh: '手机扫码支付额度', py: 'shǒujī sǎomǎ zhīfù édù', vi: 'hạn mức thanh toán quét mã QR', en: 'mobile QR payment limit' },
      { zh: '跨境学费汇款单', py: 'kuàjìng xuéfèi huìkuǎndān', vi: 'phiếu chuyển tiền học phí quốc tế', en: 'international tuition wire form' },
      { zh: '挂失补办的银行卡', py: 'guàshī bǔbàn de yínhángkǎ', vi: 'thẻ ngân hàng báo mất cần làm lại', en: 'replacement bank card' },
      { zh: '国际寄件包裹单', py: 'guójì jìjiàn bāoguǒdān', vi: 'phiếu gửi bưu kiện quốc tế', en: 'international parcel shipping slip' }
    ],
    places: [
      { zh: '银行营业厅三号窗口', py: 'yínháng yíngyètīng sānhào chuāngkǒu', vi: 'quầy giao dịch số 3 ngân hàng' },
      { zh: '智能自助发卡机', py: 'zhìnéng zìzhù fākǎjī', vi: 'máy phát hành thẻ tự động' },
      { zh: '国际汇兑服务区', py: 'guójì huìduì fúwùqū', vi: 'khu dịch vụ ngoại hối quốc tế' },
      { zh: '邮局快件打包台', py: 'yóujú kuàijiàn dǎbāotái', vi: 'quầy đóng gói bưu điện' },
      { zh: '防诈骗安全咨询台', py: 'fáng zhàpiàn ānquán zīxúntái', vi: 'bàn tư vấn an toàn tài chính' }
    ],
    ruleZh: '任何陌生链接和验证码都绝对不能透露给他人',
    rulePy: 'rènhé mòshēng liànjiē hé yànzhèngmǎ dōu juéduì bù néng tòulù gěi tārén',
    ruleVi: 'tuyệt đối không cung cấp mã OTP hay bấm đường link lạ cho bất kỳ ai',
    proofZh: '出示有效身份证件和银行流水账单',
    proofPy: 'chūshì yǒuxiào shēnfèn zhèngjiàn hé yínháng liúshuǐ zhàngdān',
    proofVi: 'xuất trình giấy tờ tùy thân hợp lệ cùng sao kê giao dịch',
    solutionZh: '立即冻结异常通道，核验本人身份后安全开通新权限',
    solutionPy: 'lìjí dòngjié yìcháng tōngdào, héyàn běnrén shēnfèn hòu ānquán kāitōng xīn quánxiàn',
    solutionVi: 'khóa ngay luồng giao dịch bất thường rồi xác minh chính chủ mở quyền an toàn',
    careZh: '办完业务记得收好证件，以后收到可疑短信随时打官方客服核实',
    carePy: 'bànwán yèwù jìde shōuhǎo zhèngjiàn, yǐhòu shōudào kěyí duǎnxìn suíshí dǎ guānfāng kèfú héshí',
    careVi: 'xong việc nhớ cất kỹ giấy tờ, sau nhận tin nhắn khả nghi cứ gọi tổng đài chính thức kiểm tra',
    rewardZh: '安全无忧的金融守护',
    rewardPy: 'ānquán wúyōu de jīnróng shǒuhù',
    rewardVi: 'tài khoản an toàn tuyệt đối không lo rủi ro'
  },
  housing_neighbors: {
    roles: { a: ['小吴', 'Người thuê nhà'], b: ['房东阿姨', 'Cô chủ nhà'], c: ['物业师傅', 'Kỹ thuật chung cư'] },
    items: [
      { zh: '朝南一居室租房合同', py: 'cháonán yījūshì zūfáng hétong', vi: 'hợp đồng thuê căn hộ hướng Nam', en: 'south-facing apartment lease' },
      { zh: '厨房渗水水管阀门', py: 'chúfáng shènshuǐ shuǐguǎn fámén', vi: 'van ống nước bếp bị rò rỉ', en: 'leaking kitchen pipe valve' },
      { zh: '智能门锁指纹密码', py: 'zhìnéng ménsuǒ zhǐwén mìmǎ', vi: 'khóa cửa vân tay thông minh', en: 'smart fingerprint door lock' },
      { zh: '合租客厅卫生值日表', py: 'hézū kètīng wèishēng zhírìbiǎo', vi: 'lịch trực nhật phòng khách ở ghép', en: 'shared living-room cleaning roster' },
      { zh: '退租验收押金清点单', py: 'tuìzū yànshōu yājīn qīngdiǎndān', vi: 'biên bản bàn giao nhà hoàn tiền cọc', en: 'move-out deposit inspection sheet' }
    ],
    places: [
      { zh: '六楼阳光客厅', py: 'liùlóu yángguāng kètīng', vi: 'phòng khách tràn nắng tầng 6' },
      { zh: '单元楼道门口', py: 'dānyuán lóudào ménkǒu', vi: 'hành lang trước cửa căn hộ' },
      { zh: '小区物业维修中心', py: 'xiǎoqū wùyè wéixiū zhōngxīn', vi: 'phòng kỹ thuật ban quản lý chung cư' },
      { zh: '厨房水槽下方', py: 'chúfáng shuǐcáo xiàfāng', vi: 'khu bồn rửa nhà bếp' },
      { zh: '小区门卫访客处', py: 'xiǎoqū ménwèi fǎngkèchù', vi: 'chốt bảo vệ đăng ký khách' }
    ],
    ruleZh: '晚上十点后保持安静，水电费按表读数透明结算',
    rulePy: 'wǎnshang shídiǎn hòu bǎochí ānjìng, shuǐdiànfèi àn biǎo dúshù tòumíng jiésuàn',
    ruleVi: 'sau 10 giờ tối giữ yên tĩnh, điện nước tính minh bạch theo đúng chỉ số đồng hồ',
    proofZh: '一起拍照留存房屋家电现状和水电表底数',
    proofPy: 'yìqǐ pāizhào liúcún fángwū jiādiàn xiànzhuàng hé shuǐdiànbiǎo dǐshù',
    proofVi: 'cùng chụp ảnh hiện trạng nội thất và số điện nước lúc bàn giao',
    solutionZh: '物业半小时内上门换好新垫圈，不额外收取维修费',
    solutionPy: 'wùyè bàn xiǎoshí nèi shàngmén huànhǎo xīn diànquān, bù éwài shōuqǔ wéixiūfèi',
    solutionVi: 'kỹ thuật đến thay gioăng mới trong 30 phút và không thu thêm phí sửa chữa',
    careZh: '远亲不如近邻，以后收快递或者有急事随时敲门互相照应',
    carePy: 'yuǎnqīn bùrú jìnlín, yǐhòu shōu kuàidì huòzhě yǒu jíshì suíshí qiāomén hùxiāng zhàoyìng',
    careVi: 'bán anh em xa mua láng giềng gần, sau có bưu kiện hay việc gấp cứ gõ cửa hỗ trợ nhau nhé',
    rewardZh: '舒心和睦的居住环境',
    rewardPy: 'shūxīn hémù de jūzhù huánjìng',
    rewardVi: 'không gian sống êm ấm và hòa thuận'
  },
  family_home: {
    roles: { a: ['安安', 'Con'], b: ['妈妈', 'Mẹ'], c: ['爸爸', 'Bố'] },
    items: [
      { zh: '周末公园野餐计划', py: 'zhōumò gōngyuán yěcān jìhuà', vi: 'kế hoạch dã ngoại công viên cuối tuần', en: 'weekend park picnic plan' },
      { zh: '放学作业和动画时间表', py: 'fàngxué zuòyè hé dònghuà shíjiānbiǎo', vi: 'thời khóa biểu làm bài và xem hoạt hình', en: 'homework and cartoon schedule' },
      { zh: '番茄炒蛋家常菜', py: 'fānqié chǎodàn jiāchángcài', vi: 'món trứng xào cà chua cơm nhà', en: 'homestyle tomato scrambled eggs' },
      { zh: '教爷爷手机扫码付款', py: 'jiāo yéye shǒujī sǎomǎ fùkuǎn', vi: 'hướng dẫn ông nội quét mã trên điện thoại', en: 'teaching grandpa mobile QR scan' },
      { zh: '外婆的惊喜生日会', py: 'wàipó de jīngxǐ shēngrìhuì', vi: 'tiệc sinh nhật bất ngờ tặng bà ngoại', en: 'grandma surprise birthday party' }
    ],
    places: [
      { zh: '温馨的家庭餐桌', py: 'wēnxīn de jiātíng cānzhuō', vi: 'bàn ăn tối ấm áp gia đình' },
      { zh: '书房学习书桌', py: 'shūfáng xuéxí shūzhuō', vi: 'góc bàn học sáng đèn' },
      { zh: '烟火气十足的厨房', py: 'yānhuǒqì shízú de chúfáng', vi: 'gian bếp thơm mùi cơm nhà' },
      { zh: '客厅亲子地毯', py: 'kètīng qīnzǐ dìtǎn', vi: 'thảm chơi phòng khách' },
      { zh: '绿草如茵的郊外公园', py: 'lǜcǎo rúyīn de jiāowài gōngyuán', vi: 'bãi cỏ xanh công viên ngoại ô' }
    ],
    ruleZh: '约定好先完成功课再玩耍，全家一起分担家务',
    rulePy: 'yuēdìnghǎo xiān wánchéng gōngkè zài wánshuǎ, quánjiā yìqǐ fēndān jiāwù',
    ruleVi: 'thống nhất làm xong bài trước khi chơi và cả nhà cùng chia việc nhà',
    proofZh: '对照每天的小红花计划表一起打卡',
    proofPy: 'duìzhào měitiān de xiǎohónghuā jìhuàbiǎo yìqǐ dǎkǎ',
    proofVi: 'cùng chấm sao trên bảng kế hoạch sinh hoạt hằng ngày',
    solutionZh: '耐心倾听彼此的想法，商量出大人孩子都开心的安排',
    solutionPy: 'nàixīn qīngtīng bǐcǐ de xiǎngfǎ, shāngliang chū dàrén háizi dōu kāixīn de ānpái',
    solutionVi: 'lắng nghe nhau nhẹ nhàng để chốt lịch trình bố mẹ và bé đều vui',
    careZh: '成绩一次起伏没关系，只要认真努力，爸妈永远支持你',
    carePy: 'chéngjì yícì qǐfú méiguānxi, zhǐyào rènzhēn nǔlì, bàmā yǒngyuǎn zhīchí nǐ',
    careVi: 'điểm số có lúc lên xuống không sao, chỉ cần con cố gắng thì bố mẹ luôn bên con',
    rewardZh: '充满欢笑的家庭时光',
    rewardPy: 'chōngmǎn huānxiào de jiātíng shíguāng',
    rewardVi: 'khoảnh khắc gia đình đầy ắp tiếng cười'
  },
  friends_social: {
    roles: { a: ['小晴', 'Bạn thân'], b: ['阿凯', 'Bạn đồng hành'], c: ['小敏', 'Bạn cùng nhóm'] },
    items: [
      { zh: '周末下午茶小聚', py: 'zhōumò xiàwǔchá xiǎojù', vi: 'buổi hẹn trà chiều cuối tuần', en: 'weekend afternoon tea meetup' },
      { zh: '热门新片电影票', py: 'rèmén xīnpiàn diànyǐngpiào', vi: 'vé xem bộ phim mới đang hot', en: 'tickets for new hit movie' },
      { zh: '提前借阅的精装小说', py: 'tíqián jièyuè de jīngzhuāng xiǎoshuō', vi: 'cuốn tiểu thuyết bìa cứng cho mượn', en: 'hardcover novel lent earlier' },
      { zh: '毕业十周年同学聚会', py: 'bìyè shí zhōunián tóngxué jùhuì', vi: 'buổi họp lớp kỷ niệm 10 năm', en: '10-year class reunion' },
      { zh: '聚餐AA制账单明细', py: 'jùcān AA zhì zhàngdān míngxì', vi: 'hóa đơn chia đều sòng phẳng sau bữa tiệc', en: 'split dinner bill breakdown' }
    ],
    places: [
      { zh: '街角文艺咖啡馆', py: 'jiējiǎo wényì kāfēiguǎn', vi: 'quán cà phê góc phố xinh xắn' },
      { zh: '电影院取票大厅', py: 'diànyǐngyuàn qǔpiào dàtīng', vi: 'sảnh rạp chiếu phim' },
      { zh: '河边微风长椅', py: 'hébiān wēifēng chángyǐ', vi: 'ghế đá gió mát ven sông' },
      { zh: '热闹的火锅餐厅', py: 'rènao de huǒguō cāntīng', vi: 'quán lẩu ấm cúng đông vui' },
      { zh: '书店二楼阅读区', py: 'shūdiàn èrlóu yuèdúqū', vi: 'góc đọc sách tầng 2 nhà sách' }
    ],
    ruleZh: '朋友之间有事改约要提前通知，聚餐消费坦诚沟通',
    rulePy: 'péngyou zhījiān yǒushì gǎiyuē yào tíqián tōngzhī, jùcān xiāofèi tǎnchéng gōutōng',
    ruleVi: 'bạn bè có việc đổi hẹn cần báo sớm, đi ăn chia tiền rõ ràng vui vẻ',
    proofZh: '把大家的空闲时间和餐厅链接发进群里投票',
    proofPy: 'bǎ dàjiā de kòngxián shíjiān hé cāntīng liànjiē fā jìn qúnlǐ tóupiào',
    proofVi: 'gửi khung giờ rảnh và quán ăn vào nhóm để cả hội bình chọn',
    solutionZh: '选一个交通方便、照顾到大家口味的中折方案',
    solutionPy: 'xuǎn yí gè jiāotōng fāngbiàn, zhàogù dào dàjiā kǒuwèi de zhōngzhé fāngàn',
    solutionVi: 'chọn quán dễ đi và hợp khẩu vị của tất cả mọi người',
    careZh: '最近工作压力大别硬扛，随时找我出来散步聊天',
    carePy: 'zuìjìn gōngzuò yālì dà bié yìngkáng, suíshí zhǎo wǒ chūlái sànbù liáotiān',
    careVi: 'dạo này áp lực công việc đừng chịu một mình, lúc nào cần cứ gọi mình đi dạo tâm sự nhé',
    rewardZh: '越来越深厚的真挚友谊',
    rewardPy: 'yuèláiyuè shēnhòu de zhēnzhì yǒuyì',
    rewardVi: 'tình bạn chân thành ngày càng gắn bó'
  },
  sports_fitness: {
    roles: { a: ['阿强', 'Học viên tập luyện'], b: ['周教练', 'Huấn luyện viên'], c: ['跑友小乐', 'Bạn chạy bộ'] },
    items: [
      { zh: '私教体态体验课', py: 'sījiào tǐtài tǐyànkè', vi: 'buổi tập thử chỉnh dáng cùng HLV', en: 'trial posture training class' },
      { zh: '标准深蹲护膝动作', py: 'biāozhǔn shēndūn hùxī dòngzuò', vi: 'kỹ thuật squat chuẩn bảo vệ đầu gối', en: 'knee-safe squat technique' },
      { zh: '羽毛球双打场地预约', py: 'yǔmáoqiú shuāngdǎ chǎngdì yùyuē', vi: 'lịch đặt sân cầu lông đánh đôi', en: 'doubles badminton court booking' },
      { zh: '城市五公里公益跑', py: 'chéngshì wǔ gōnglǐ gōngyìpǎo', vi: 'giải chạy bộ gây quỹ 5km thành phố', en: 'city 5K charity run' },
      { zh: '赛后拉伸和电解质水', py: 'sàihòu lāshēn hé diànjiězhì shuǐ', vi: 'bài giãn cơ và nước điện giải sau tập', en: 'post-workout stretch & electrolytes' }
    ],
    places: [
      { zh: '健身房力量训练区', py: 'jiànshēnfáng lìliàng xùnliànqū', vi: 'khu tập tạ phòng gym' },
      { zh: '清晨公园塑胶跑道', py: 'qīngchén gōngyuán sùjiāo pǎodào', vi: 'đường chạy công viên sáng sớm' },
      { zh: '室内羽毛球馆三号场', py: 'shìnèi yǔmáoqiúguǎn sānhào chǎng', vi: 'sân số 3 nhà thi đấu cầu lông' },
      { zh: '恒温游泳馆池边', py: 'héngwēn yóuyǒngguǎn chíbiān', vi: 'bên hồ bơi bốn mùa trong nhà' },
      { zh: '公益跑广场起点', py: 'gōngyìpǎo guǎngchǎng qǐdiǎn', vi: 'vạch xuất phát quảng trường' }
    ],
    ruleZh: '运动前热身十分钟，热门器械大家礼貌轮流使用',
    rulePy: 'yùndòng qián rèshēn shí fēnzhōng, rèmén qìxiè dàjiā lǐmào lúnliú shǐyòng',
    ruleVi: 'khởi động kỹ 10 phút trước khi tập, máy đông người thì luân phiên lịch sự',
    proofZh: '对着镜子观察呼吸节奏和膝盖发力角度',
    proofPy: 'duìzhe jìngzi guānchá hūxī jiézòu hé xīgài fālì jiǎodù',
    proofVi: 'soi gương kiểm tra nhịp thở và góc gập gối cho chuẩn xác',
    solutionZh: '先减轻重量把动作做标准，再循序渐进增加强度',
    solutionPy: 'xiān jiǎnqīng zhòngliàng bǎ dòngzuò zuò biāozhǔn, zài xúnxù jiànjìn zēngjiā qiángdù',
    solutionVi: 'giảm mức tạ để làm chuẩn kỹ thuật trước rồi mới tăng dần cường độ',
    careZh: '练完别马上吹冷风喝冰水，先慢走放松再认真拉伸',
    carePy: 'liànwán bié mǎshàng chuī lěngfēng hē bīngshuǐ, xiān mànzǒu fàngsōng zài rènzhēn lāshēn',
    careVi: 'tập xong đừng ngồi quạt lạnh hay uống nước đá ngay, đi bộ thả lỏng rồi giãn cơ kỹ nhé',
    rewardZh: '健康充沛的体能活力',
    rewardPy: 'jiànkāng chōngpèi de tǐnéng huólì',
    rewardVi: 'thể lực dẻo dai và tinh thần sảng khoái'
  },
  tech_internet: {
    roles: { a: ['小峰', 'Người dùng thiết bị'], b: ['刘工', 'Kỹ sư kỹ thuật'], c: ['售后客服', 'Nhân viên bảo hành'] },
    items: [
      { zh: '摔裂的手机屏幕', py: 'shuāiliè de shǒujī píngmù', vi: 'màn hình điện thoại bị nứt vỡ', en: 'cracked smartphone screen' },
      { zh: '家庭千兆WiFi路由器', py: 'jiātíng qiānzhào WiFi lùyóuqì', vi: 'bộ phát WiFi tốc độ cao tại nhà', en: 'home gigabit WiFi router' },
      { zh: '云端相册数据备份', py: 'yúnduān xiàngcè shùjù bèifèn', vi: 'bản sao lưu ảnh quan trọng trên đám mây', en: 'cloud photo backup' },
      { zh: '共享扫码充电宝', py: 'gòngxiǎng sǎomǎ chōngdiànbǎo', vi: 'pin sạc dự phòng thuê bằng mã QR', en: 'shared QR power bank' },
      { zh: '官方原装电池更换', py: 'guānfāng yuánzhuāng diànchí gēnghuàn', vi: 'dịch vụ thay pin chính hãng', en: 'official battery replacement' }
    ],
    places: [
      { zh: '官方售后维修中心', py: 'guānfāng shòuhòu wéixiū zhōngxīn', vi: 'trung tâm bảo hành chính hãng' },
      { zh: '家庭书房电脑桌', py: 'jiātíng shūfáng diànnǎozhuō', vi: 'bàn máy tính phòng làm việc tại nhà' },
      { zh: '数码城配件专柜', py: 'shùmǎchéng pèijiàn zhuānguì', vi: 'cửa hàng thiết bị công nghệ' },
      { zh: '咖啡店充电宝机柜', py: 'kāfēidiàn chōngdiànbǎo jīguì', vi: 'trạm thuê pin dự phòng quán cà phê' },
      { zh: '线上远程技术支持', py: 'xiànshàng yuǎnchéng jìshù zhīchí', vi: 'kênh hỗ trợ kỹ thuật từ xa' }
    ],
    ruleZh: '设备送修前务必先完成数据备份并核对官方防伪码',
    rulePy: 'shèbèi sòngxiū qián wùbì xiān wánchéng shùjù bèifèn bìng héduì guānfāng fángwěimǎ',
    ruleVi: 'trước khi sửa máy nhất định phải sao lưu dữ liệu và kiểm tra mã chính hãng',
    proofZh: '查看设备序列号、保修期和故障检测报告',
    proofPy: 'chákàn shèbèi xùlièhào, bǎoxiūqī hé gùzhàng jiǎncè bàogào',
    proofVi: 'kiểm tra số serial máy, thời hạn bảo hành và biên bản chẩn đoán lỗi',
    solutionZh: '用原厂配件一小时内修好，并帮您设置好强密码和自动备份',
    solutionPy: 'yòng yuánchǎng pèijiàn yì xiǎoshí nèi xiūhǎo, bìng bāng nín shèzhìhǎo qiáng mìmǎ hé zìdòng bèifèn',
    solutionVi: 'thay linh kiện chính hãng trong 1 tiếng, cài sẵn mật khẩu mạnh và tự động sao lưu',
    careZh: '平时少用劣质充电线，重要照片定期开启云端双备份更安心',
    carePy: 'píngshí shǎoyòng lièzhì chōngdiànxiàn, zhòngyào zhàopiàn dìngqī kāiqǐ yúnduān shuāngbèifèn gèng ānxīn',
    careVi: 'hằng ngày tránh dùng cáp sạc kém chất lượng, bật sao lưu đám mây cho ảnh quan trọng nhé',
    rewardZh: '流畅如新的稳定设备',
    rewardPy: 'liúchàng rúxīn de wěndìng shèbèi',
    rewardVi: 'thiết bị mượt mà ổn định như mới'
  },
  weather_nature: {
    roles: { a: ['小雅', 'Bạn đồng hành'], b: ['阿明', 'Người bạn chu đáo'], c: ['热心路人', 'Người qua đường'] },
    items: [
      { zh: '便携晴雨两用折叠伞', py: 'biànxié qíngyǔ liǎngyòng zhédiésǎn', vi: 'chiếc ô gấp che nắng che mưa tiện lợi', en: 'compact all-weather umbrella' },
      { zh: '台风预警室内改期计划', py: 'táifēng yùjǐng shìnèi gǎiqī jìhuà', vi: 'kế hoạch chuyển sang hoạt động trong nhà khi bão về', en: 'typhoon indoor backup plan' },
      { zh: '防晒冰袖和解暑矿泉水', py: 'fángshài bīngxiù hé jiěshǔ kuàngquánshuǐ', vi: 'áo chống nắng và nước mát chống say nắng', en: 'sun protection & cool water' },
      { zh: '郊游无痕露营垃圾袋', py: 'jiāoyóu wúhén lùyíng lājīdài', vi: 'túi gom rác bảo vệ thiên nhiên khi cắm trại', en: 'leave-no-trace camping trash bag' },
      { zh: '寒潮保暖围巾外套', py: 'háncháo bǎonuǎn wéijīn wàitào', vi: 'khăn quàng cổ và áo ấm đợt gió mùa', en: 'warm scarf and winter coat' }
    ],
    places: [
      { zh: '突然下雨的公交站台', py: 'tūrán xiàyǔ de gōngjiāo zhàntái', vi: 'trạm xe buýt lúc đổ mưa bất chợt' },
      { zh: '金黄银杏大道', py: 'jīnhuáng yínxìng dàdào', vi: 'con đường lá vàng mùa thu' },
      { zh: '海边观景栈道', py: 'hǎibiān guānjǐng zhàndào', vi: 'lối đi gỗ ngắm biển' },
      { zh: '郊外草坪露营地', py: 'jiāowài cǎopíng lùyíngdì', vi: 'bãi cỏ cắm trại ngoại ô' },
      { zh: '雨后初晴的天台', py: 'yǔhòu chūqíng de tiāntái', vi: 'sân thượng sau cơn mưa tạnh' }
    ],
    ruleZh: '极端天气出门安全第一，郊游结束务必带走全部垃圾',
    rulePy: 'jíduān tiānqì chūmén ānquán dì yī, jiāoyóu jiéshù wùbì dàizǒu quánbù lājī',
    ruleVi: 'thời tiết xấu đặt an toàn lên trên hết, đi dã ngoại nhớ thu gom sạch rác',
    proofZh: '打开天气预报雷达图查看未来两小时降雨变化',
    proofPy: 'dǎkāi tiānqì yùbào léidátú chákàn wèilái liǎng xiǎoshí jiàngyǔ biànhuà',
    proofVi: 'xem bản đồ radar thời tiết 2 tiếng tới để chủ động di chuyển',
    solutionZh: '先找安全避雨处喝杯热茶，顺便调整为舒适的室内行程',
    solutionPy: 'xiān zhǎo ānquán bìyǔchù hē bēi rèchá, shùnbiàn tiáozhěng wéi shūshì de shìnèi xíngchéng',
    solutionVi: 'vào nơi trú mưa an toàn uống trà nóng và linh hoạt đổi sang lịch trình trong nhà',
    careZh: '温差变化大容易感冒，记得随时增减衣服照顾好自己',
    carePy: 'wēnchā biànhuà dà róngyì gǎnmào, jìde suíshí zēngjiǎn yīfu zhàogù hǎo zìjǐ',
    careVi: 'chênh lệch nhiệt độ dễ cảm lạnh lắm, nhớ mặc thêm áo giữ ấm nhé',
    rewardZh: '顺应自然的好心情',
    rewardPy: 'shùnyìng zìrán de hǎo xīnqíng',
    rewardVi: 'tâm trạng vui vẻ trọn vẹn bất kể nắng mưa'
  },
  emergency_help: {
    roles: { a: ['小南', 'Người cần hỗ trợ'], b: ['值班保安', 'Bảo vệ trực ca'], c: ['应急工作人员', 'Nhân viên hỗ trợ'] },
    items: [
      { zh: '走散家人的体貌特征', py: 'zǒusàn jiārén de tǐmào tèzhēng', vi: 'đặc điểm nhận dạng người thân bị lạc', en: 'description of separated family member' },
      { zh: '地铁站遗失的证件钱包', py: 'dìtiězhàn yíshī de zhèngjiàn qiánbāo', vi: 'chiếc ví giấy tờ đánh rơi ở ga tàu điện', en: 'wallet lost at metro station' },
      { zh: '停电电梯紧急呼叫键', py: 'tíngdiàn diàntī jǐnjí hūjiàojiàn', vi: 'nút gọi khẩn cấp trong thang máy mất điện', en: 'elevator emergency call button' },
      { zh: '轻微剐蹭事故现场照片', py: 'qīngwēi guācèng shìgù xiànchǎng zhàopiàn', vi: 'ảnh chụp hiện trường va quẹt nhẹ', en: 'minor fender-bender photos' },
      { zh: '捡到归还的陌生人手机', py: 'jiǎndào guīhuán de mòshēngrén shǒujī', vi: 'chiếc điện thoại nhặt được mang trả', en: 'found phone returned to desk' }
    ],
    places: [
      { zh: '商场一楼广播服务台', py: 'shāngchǎng yīlóu guǎngbō fúwùtái', vi: 'quầy phát loa hỗ trợ tầng 1' },
      { zh: '地铁站警务与招领室', py: 'dìtiězhàn jǐngwù yǔ zhāolǐngshì', vi: 'phòng trực an ninh & đồ thất lạc ga tàu' },
      { zh: '大厦应急救援通道', py: 'dàshà yìngjí jiùyuán tōngdào', vi: 'khu hỗ trợ khẩn cấp tòa nhà' },
      { zh: '安全靠边停车区域', py: 'ānquán kàobiān tíngchē qūyù', vi: 'khu vực tấp lề an toàn' },
      { zh: '校园夜间安保值班室', py: 'xiàoyuán yèjiān ānbǎo zhíbānshì', vi: 'phòng trực an ninh ký túc xá buổi tối' }
    ],
    ruleZh: '遇到紧急情况切记保持冷静，说清具体位置和关键细节',
    rulePy: 'yùdào jǐnjí qíngkuàng qièjì bǎochí lěngjìng, shuōqīng jùtǐ wèizhì hé guānjiàn xìjié',
    ruleVi: 'gặp tình huống khẩn cấp tuyệt đối giữ bình tĩnh, báo rõ vị trí và đặc điểm chính',
    proofZh: '登记联系方式、事发时间和现场拍照证据',
    proofPy: 'dēngjì liánxì fāngshì, shìfā shíjiān hé xiànchǎng pāizhào zhèngjù',
    proofVi: 'ghi rõ số liên hệ, thời điểm xảy ra và hình ảnh đối chứng',
    solutionZh: '立即启动应急广播与监控协查，十分钟内安全对接到位',
    solutionPy: 'lìjí qǐdòng yìngjí guǎngbō yǔ jiānkòng xiéchá, shí fēnzhōng nèi ānquán duìjiē dàowèi',
    solutionVi: 'phát loa thông báo và kiểm tra camera ngay, xử lý an toàn chỉ trong 10 phút',
    careZh: '化险为夷太好了，今后出门记得把紧急联系人号码存进快捷拨号',
    carePy: 'huàxiǎn wéiyí tài hǎo le, jīnhòu chūmén jìde bǎ jǐnjí liánxìrén hàomǎ cún jìn kuàijié bōhào',
    careVi: 'qua cơn lo lắng thật may quá, sau ra ngoài nhớ lưu sẵn số người thân khẩn cấp nhé',
    rewardZh: '平安团圆与社会温暖',
    rewardPy: 'píngān tuányuán yǔ shèhuì wēnnuǎn',
    rewardVi: 'sự bình an và tình người ấm áp'
  },
  festivals_culture: {
    roles: { a: ['小荷', 'Chủ nhà văn hóa'], b: ['姑姑', 'Trưởng bối'], c: ['外国友人', 'Bạn quốc tế'] },
    items: [
      { zh: '春节拜年吉祥祝福语', py: 'Chūnjié bàinián jíxiáng zhùfúyǔ', vi: 'câu chúc Tết trang trọng gửi ông bà', en: 'auspicious Lunar New Year wishes' },
      { zh: '中秋手制莲蓉月饼', py: 'Zhōngqiū shǒuzhì liánróng yuèbǐng', vi: 'bánh Trung Thu hạt sen thưởng trà', en: 'handcrafted lotus mooncakes' },
      { zh: '越南传统奥黛与春节习俗', py: 'Yuènán chuántǒng àodài yǔ Chūnjié xísú', vi: 'áo dài Việt Nam và phong tục Tết ba miền', en: 'Vietnamese Ao Dai & Tet heritage' },
      { zh: '手写春联与福字书法', py: 'shǒuxiě chūnlián yǔ fúzì shūfǎ', vi: 'câu đối đỏ và chữ Phúc viết thư pháp', en: 'handwritten spring couplets' },
      { zh: '李朝飞龙纹与非遗展品', py: 'Lǐcháo fēilóngwén yǔ fēiyí zhǎnpǐn', vi: 'họa tiết Rồng thời Lý và di sản văn hóa', en: 'Ly Dynasty dragon heritage display' }
    ],
    places: [
      { zh: '挂满红灯笼的客厅', py: 'guàmǎn hóng dēnglong de kètīng', vi: 'phòng khách rực rỡ đèn lồng đỏ' },
      { zh: '赏月品茶庭院', py: 'shǎngyuè pǐnchá tíngyuàn', vi: 'sân vườn thưởng trà ngắm trăng' },
      { zh: '中越文化交流展厅', py: 'Zhōng-Yuè wénhuà jiāoliú zhǎntīng', vi: 'không gian giao lưu văn hóa Việt–Trung' },
      { zh: '新春书法体验长桌', py: 'xīnchūn shūfǎ tǐyàn chángzhuō', vi: 'bàn trải nghiệm thư pháp ngày xuân' },
      { zh: '历史博物馆导览大厅', py: 'lìshǐ bówùguǎn dǎolǎn dàtīng', vi: 'sảnh bảo tàng lịch sử văn hóa' }
    ],
    ruleZh: '给长辈敬茶双手奉上，介绍文化时尊重差异互相欣赏',
    rulePy: 'gěi zhǎngbèi jìngchá shuāngshǒu fèngshàng, jièshào wénhuà shí zūnzhòng chāyì hùxiāng xīnshǎng',
    ruleVi: 'dâng trà trưởng bối bằng hai tay, giao lưu văn hóa luôn tôn trọng và trân quý lẫn nhau',
    proofZh: '结合历史故事和传统习俗生动讲解背后的寓意',
    proofPy: 'jiéhé lìshǐ gùshi hé chuántǒng xísú shēngdòng jiǎngjiě bèihòu de yùyì',
    proofVi: 'kể câu chuyện lịch sử và ý nghĩa sâu sắc phía sau từng phong tục',
    solutionZh: '大家一起动手包粽子、写福字，亲身感受节日团圆魅力',
    solutionPy: 'dàjiā yìqǐ dòngshǒu bāo zòngzi, xiě fúzì, qīnshēn gǎnshòu jiérì tuányuán mèilì',
    solutionVi: 'cùng nhau trải nghiệm gói bánh, viết chữ Phúc để cảm nhận trọn vẹn nét đẹp lễ hội',
    careZh: '祝您和家人新的一年身体健康、万事如意、阖家幸福！',
    carePy: 'zhù nín hé jiārén xīn de yì nián shēntǐ jiànkāng, wànshì rúyì, héjiā xìngfú!',
    careVi: 'chúc cô chú và gia đình năm mới sức khỏe dồi dào, vạn sự như ý, sum vầy hạnh phúc!',
    rewardZh: '跨越国界的文化共鸣',
    rewardPy: 'kuàyuè guójiè de wénhuà gòngmíng',
    rewardVi: 'nhịp cầu văn hóa đầy tự hào và gắn kết'
  },
  interview_study: {
    roles: { a: ['明月', 'Ứng viên'], b: ['张教授', 'Giám khảo / Giáo sư'], c: ['学姐小岚', 'Cựu du học sinh'] },
    items: [
      { zh: '两分钟双语自我介绍', py: 'liǎng fēnzhōng shuāngyǔ zìwǒ jièshào', vi: 'bài tự giới thiệu song ngữ 2 phút', en: 'two-minute bilingual self-intro' },
      { zh: '全额留学奖学金学习规划', py: 'quáné liúxué jiǎngxuéjīn xuéxí guīhuà', vi: 'kế hoạch học tập xin học bổng toàn phần', en: 'full scholarship study plan' },
      { zh: '毕业论文创新研究选题', py: 'bìyè lùnwén chuàngxīn yánjiū xuǎntí', vi: 'đề tài nghiên cứu khoa học sáng tạo', en: 'innovative thesis topic' },
      { zh: '优缺点与抗压能力问答', py: 'yōuquēdiǎn yǔ kàngyā nénglì wèndá', vi: 'câu hỏi về điểm mạnh, điểm yếu và bản lĩnh', en: 'strengths & resilience interview Q&A' },
      { zh: '留学签证材料核对清单', py: 'liúxué qiānzhèng cáiliào héduì qīngdān', vi: 'hồ sơ giấy tờ xin thị thực du học', en: 'student visa document checklist' }
    ],
    places: [
      { zh: '大学奖学金评审面试厅', py: 'dàxué jiǎngxuéjīn píngshěn miànshìtīng', vi: 'hội trường phỏng vấn học bổng đại học' },
      { zh: '导师科研办公室', py: 'dǎoshī kēyán bàngōngshì', vi: 'văn phòng giáo sư hướng dẫn' },
      { zh: '国际学术演讲大礼堂', py: 'guójì xuéshù yǎnjiǎng dàlǐtáng', vi: 'hội trường thuyết trình học thuật' },
      { zh: '校园咖啡角经验交流桌', py: 'xiàoyuán kāfēijiǎo jīngyàn jiāoliúzhuō', vi: 'quán cà phê trao đổi kinh nghiệm du học' },
      { zh: '名企实习终面会议室', py: 'míngqǐ shíxí zhōngmiàn huìyìshì', vi: 'phòng phỏng vấn vòng cuối công ty' }
    ],
    ruleZh: '回答面试问题用事例和数字说话，遇到难题保持镇定诚实',
    rulePy: 'huídá miànshì wèntí yòng shìlì hé shùzì shuōhuà, yùdào nántí bǎochí zhèndìng chéngshí',
    ruleVi: 'trả lời phỏng vấn dùng dẫn chứng và số liệu cụ thể, gặp câu khó luôn bình tĩnh trung thực',
    proofZh: '展示过往项目成果、成绩单和清晰的阶段目标',
    proofPy: 'zhǎnshì guòwǎng xiàngmù chéngguǒ, chéngjìdān hé qīngxī de jiēduàn mùbiāo',
    proofVi: 'trình bày thành tích dự án thực tế, bảng điểm và lộ trình mục tiêu rõ ràng',
    solutionZh: '用三步结构法清晰回应，并礼貌反问团队对新人的期待',
    solutionPy: 'yòng sānbù jiégòufǎ qīngxī huíyìng, bìng lǐmào fǎnwèn tuánduì duì xīnrén de qīdài',
    solutionVi: 'trình bày mạch lạc theo 3 ý chính và đặt câu hỏi thông minh ngược lại cho hội đồng',
    careZh: '面试结束后发一封简短真诚的感谢信，给评审留下深刻好印象',
    carePy: 'miànshì jiéshù hòu fā yì fēng jiǎnduǎn zhēnchéng de gǎnxièxìn, gěi píngshěn liúxià shēnkè hǎo yìnxiàng',
    careVi: 'sau buổi phỏng vấn gửi thư cảm ơn ngắn gọn chân thành để tạo ấn tượng chuyên nghiệp',
    rewardZh: '梦校录取与奖学金通知书',
    rewardPy: 'mèngxiào lùqǔ yǔ jiǎngxuéjīn tōngzhīshū',
    rewardVi: 'thư trúng tuyển ngôi trường mơ ước và học bổng danh giá'
  }
};
