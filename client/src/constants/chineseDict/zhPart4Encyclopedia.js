// Part 4: ALL 70 Encyclopedia 3D Icons (Dinosaurs, Exotic Fruits, Solar System, Super Machines, Landmarks, Smart Home)
// + 55 Iconic World Vehicles, Music & Wonder Entries with App Emoji Icons (HSK 1–6)

const GV_SIMP_TO_TRAD = {
  车:'車',轮:'輪',机:'機',舰:'艦',飞:'飛',电:'電',门:'門',气:'氣',垫:'墊',馆:'館',
  号:'號',马:'馬',鸟:'鳥',鱼:'魚',龙:'龍',风:'風',书:'書',学:'學',语:'語',说:'說',
  听:'聽',见:'見',爱:'愛',红:'紅',蓝:'藍',绿:'綠',黄:'黃',铁:'鐵',银:'銀',钢:'鋼',
  镜:'鏡',轨:'軌',单:'單',悬:'懸',搅:'攪',联:'聯',赛:'賽',货:'貨',装:'裝',运:'運',
  动:'動',辆:'輛',缆:'纜',邮:'郵',护:'護',营:'營',罗:'羅',码:'碼',数:'數',线:'線',
  专:'專',厢:'廂',轻:'輕',输:'輸',广:'廣',场:'場',游:'遊',贡:'貢',凤:'鳳',长:'長',
  热:'熱',双:'雙',层:'層',压:'壓',铲:'鏟',钻:'鑽',吊:'吊',农:'農',收:'收',割:'割',
  无:'無',驾:'駕',驶:'駛',雪:'雪',橇:'橇',摩:'摩',托:'托',轿:'轎',越:'越',野:'野',
  敞:'敞',篷:'篷',房:'房',扫:'掃',洒:'灑',垃:'垃',圾:'圾',快:'快',递:'遞',餐:'餐',
  观:'觀',览:'覽',潜:'潛',艇:'艇',战:'戰',斗:'鬥',轰:'轟',炸:'炸',侦:'偵',察:'察',
  翼:'翼',滑:'滑',翔:'翔',伞:'傘',列:'列',高:'高',磁:'磁',浮:'浮'
};
const toGvTrad = (str = '') => Array.from(str).map((c) => GV_SIMP_TO_TRAD[c] || c).join('');

function mkEnc({
  id, hanzi, traditional, pinyin, tone, hanViet, viPhonetic, meaning,
  hsk = 4, pos = 'Danh từ (名词)', topic, radical, measureWord, vocabId, enWord, emoji,
  exampleZh, examplePinyin, exampleVi, usageNote
}) {
  return {
    id, hanzi, traditional: traditional || hanzi, pinyin, tone, hanViet, viPhonetic,
    meaning, pos, hsk, topic, strokes: Array.from(hanzi).length * 9, radical, measureWord,
    vocabId, enWord, emoji, exampleZh, examplePinyin, exampleVi, usageNote
  };
}

export const ZH_PART4_ENCYCLOPEDIA = [
  // ── 1. DINOSAURS & PREHISTORY (7 3D ICONS) ──
  mkEnc({
    id: 'zh-enc-01', hanzi: '三角龙', traditional: '三角龍', pinyin: 'sānjiǎolóng', tone: 'Thanh 1 + Thanh 3 + Thanh 2',
    hanViet: 'TAM GIÁC LONG', viPhonetic: 'San-chẻo-lúng', meaning: 'khủng long ba sừng (Triceratops)', hsk: 5,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '三 (3) + 角 (Sừng) + 龙 (Rồng)', measureWord: '只 / 头 • 戴着华丽头盾的三只角三角龙',
    vocabId: 'vocab-ENC-U01-W02', enWord: 'triceratops', emoji: '🦕',
    exampleZh: '温顺勇敢的三只角大三角龙用坚硬的大头盾保护宝宝不受袭击！',
    examplePinyin: 'Wēnshùn yǒnggǎn de sān zhī jiǎo dà sānjiǎolóng yòng jiānyìng de dà tóudùn bǎohù bǎobao búshòu xíjī!',
    exampleVi: 'Chú khủng long ba sừng hiền lành dũng cảm dùng chiếc khiên đầu cứng cáp bảo vệ con nhỏ!',
    usageNote: '💡 Tên tiếng Trung khủng long dịch 100% đúng đặc điểm hình dáng: 恐龙 (Khủng long = "Rồng đáng sợ") → 三角龙 (Rồng ba sừng)!'
  }),
  mkEnc({
    id: 'zh-enc-02', hanzi: '剑龙', traditional: '劍龍', pinyin: 'jiànlóng', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'KIẾM LONG', viPhonetic: 'Chen-lúng', meaning: 'khủng long lưng gai tấm (Stegosaurus)', hsk: 5,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '剑 (Thanh kiếm/tấm giáp nhọn 刂) + 龙 (Rồng)', measureWord: '只 • 背上插满骨板的剑龙',
    vocabId: 'vocab-ENC-U01-W03', enWord: 'stegosaurus', emoji: '🦕',
    exampleZh: '剑龙背上长着两排像风帆和宝剑一样的骨板来调节体温！',
    examplePinyin: 'Jiànlóng bèishàng zhǎng zhe liǎng pái xiàng fēngfān hé bǎojiàn yíyàng de gǔbǎn lái tiáojié tǐwēn!',
    exampleVi: 'Trên lưng khủng long Kiếm Long mọc hai hàng tấm xương như lưỡi kiếm giúp điều hòa thân nhiệt!',
    usageNote: '💡 剑 (Kiếm = Thanh bảo kiếm): gọi là "Kiếm Long" vì gai nhọn đuôi nó sắc tựa 4 thanh gươm!'
  }),
  mkEnc({
    id: 'zh-enc-03', hanzi: '翼龙 / 风神翼龙', traditional: '翼龍', pinyin: 'yìlóng', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'DỰC LONG', viPhonetic: 'I-lúng', meaning: 'thằn lằn bay có cánh (Pterodactyl)', hsk: 5,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '羽 (Đôi cánh lông vũ 翼 = Đôi cánh) + 龙', measureWord: '只 • 在远古海面上滑翔的翼龙',
    vocabId: 'vocab-ENC-U01-W04', enWord: 'pterodactyl', emoji: '🦖',
    exampleZh: '白垩纪的天空之王翼龙展开皮膜大翅膀在海面滑翔捕鱼！',
    examplePinyin: 'Bái’èjì de tiānkōng zhī wáng yìlóng zhǎnkāi pímó dà chìbǎng zài hǎimiàn huáxiáng bǔyú!',
    exampleVi: 'Vua bầu trời kỷ Phấn Trắng Dực Long sải đôi cánh da rộng lớn lướt trên mặt biển bắt cá!',
    usageNote: '💡 Chiết tự cực chuẩn: 翼 (Dực = Đôi cánh, như 机翼 cánh máy bay) + 龙 = Rồng có cánh!'
  }),
  mkEnc({
    id: 'zh-enc-04', hanzi: '迅猛龙', traditional: '迅猛龍', pinyin: 'xùnměnglóng', tone: 'Thanh 4 + Thanh 3 + Thanh 2',
    hanViet: 'TẤN MÃNH LONG', viPhonetic: 'Xuyn-mẩng-lúng', meaning: 'khủng long săn mồi tốc độ (Velociraptor)', hsk: 5,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '辶+ 迅 (Nhanh chớp nhoáng) + 犭+ 猛 (Dũng mãnh) + 龙', measureWord: '只 / 群 • 聪明跑得飞快的迅猛龙',
    vocabId: 'vocab-ENC-U01-W06', enWord: 'velociraptor', emoji: '🦖',
    exampleZh: '迅猛龙虽然体型不大，却非常聪明敏捷，擅长团队合作！',
    examplePinyin: 'Xùnměnglóng suīrán tǐxíng búdà, què fēicháng cōngmíng mǐnjié, shàncháng tuánduì hézuò!',
    exampleVi: 'Velociraptor tuy thân hình không quá lớn nhưng cực kỳ thông minh lanh lẹ và giỏi phối hợp đồng đội!',
    usageNote: '💡 Tên dịch chuẩn chữ Latin "Velo-raptor": 迅 (Nhanh chớp) + 猛 (Mãnh liệt) + 龙!'
  }),
  mkEnc({
    id: 'zh-enc-05', hanzi: '棘龙', traditional: '棘龍', pinyin: 'jílóng', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'CỨC LONG', viPhonetic: 'Chí-lúng', meaning: 'khủng long vây buồm bơi lội (Spinosaurus)', hsk: 6,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '棘 (Hai cây gai nhọn đứng cạnh = Gai sống lưng lớn) + 龙', measureWord: '只 • 会在古代河里游泳捕大鱼的棘龙',
    vocabId: 'vocab-ENC-U01-W07', enWord: 'spinosaurus', emoji: '🦕',
    exampleZh: '棘龙背上长着像帆船风帆一样高大的背棘，是个擅长游泳的捕鱼高手！',
    examplePinyin: 'Jílóng bèishàng zhǎng zhe xiàng fānchuán fēngfān yíyàng gāodà de bèijǐ, shì gè shàncháng yóuyǒng de bǔyú gāoshǒu!',
    exampleVi: 'Khủng long gai buồm Spinosaurus mang cánh buồm khổng lồ sau lưng, là cao thủ bơi lội săn cá!',
    usageNote: '💡 Chữ 棘 (Cức) có hình hai cây gai 朿 đứng cạnh nhau — dịch thẳng "Spine" (gai xương sống)!'
  }),
  mkEnc({
    id: 'zh-enc-06', hanzi: '甲龙', traditional: '甲龍', pinyin: 'jiǎlóng', tone: 'Thanh 3 + Thanh 2',
    hanViet: 'GIÁP LONG', viPhonetic: 'Chẻa-lúng', meaning: 'khủng long áo giáp chùy đuôi (Ankylosaurus)', hsk: 6,
    topic: 'Khủng Long & Tiền Sử (恐龙与史前)', radical: '甲 (Áo giáp sắt mai rùa) + 龙', measureWord: '只 • 浑身穿着重装甲、尾巴有大铁锤的甲龙',
    vocabId: 'vocab-ENC-U01-W08', enWord: 'ankylosaurus', emoji: '🦕',
    exampleZh: '全身覆盖着厚厚骨甲的甲龙就像史前移动坦克，尾巴锤子连霸王龙都害怕！',
    examplePinyin: 'Quánshēn fùgài zhe hòuhòu gǔjiǎ de jiǎlóng jiù xiàng shǐqián yídòng tǎnkè, wěiba chuízi lián Bàwánglóng dōu hàipà!',
    exampleVi: 'Toàn thân bọc giáp xương dày như xe tăng di động tiền sử, chùy đuôi của Giáp Long khiến cả T-Rex cũng ngán!',
    usageNote: '💡 甲 (Giáp = áo giáp chiến đấu / mai rùa 龟甲 / móng tay 指甲)!'
  }),
  mkEnc({
    id: 'zh-enc-07', hanzi: '陨石', traditional: '隕石', pinyin: 'yǔnshí', tone: 'Thanh 3 + Thanh 2',
    hanViet: 'VẪN THẠCH', viPhonetic: 'Ủyn-sứ', meaning: 'thiên thạch rơi từ vũ trụ (meteorite)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '阝+ 员 (Rơi từ trên cao xuống 陨) + 石 (Tảng đá)', measureWord: '颗 / 块 • 改变恐龙命运的一颗巨大陨石',
    vocabId: 'vocab-ENC-U01-W12', enWord: 'meteorite', emoji: '☄️',
    exampleZh: '六千六百万年前的一颗大陨石撞击地球，改变了白垩纪恐龙的世界。',
    examplePinyin: 'Liùqiān liùbǎiwàn niánqián de yì kē dà yǔnshí zhuàngjī Dìqiú, gǎibiàn le Bái’èjì kǒnglóng de shìjiè.',
    exampleVi: 'Một thiên thạch khổng lồ va vào Trái Đất 66 triệu năm trước đã làm thay đổi thế giới loài khủng long.',
    usageNote: '💡 Phân biệt thiên văn: 流星 (sao băng lóe trên trời), 陨石 (mảnh đá thiên thạch rơi trúng mặt đất)!'
  }),

  // ── 2. EXOTIC TROPICAL FRUITS & BAMBOO SHOOT (11 3D ICONS) ──
  mkEnc({
    id: 'zh-exf-01', hanzi: '蓝莓', traditional: '藍莓', pinyin: 'lánméi', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'LAM MÔI', viPhonetic: 'Lán-mấy', meaning: 'quả việt quất (blueberry)', hsk: 4,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '艹(Thảo trên cả hai chữ 蓝 và 莓!)', measureWord: '颗 / 盒 • 护眼超级水果小蓝莓',
    vocabId: 'vocab-ENC-U02-W02', enWord: 'blueberry', emoji: '🫐',
    exampleZh: '酸酸甜甜的深蓝色小蓝莓是制作松饼和酸奶碗的美味搭档！',
    examplePinyin: 'Suānsuān-tiántián de shēnlánsè xiǎo lánméi shì zhìzuò sōngbǐng hé suānnǎiwǎn de měiwèi dādàng!',
    exampleVi: 'Những trái việt quất xanh đậm chua ngọt là bạn đồng hành tuyệt vời với bánh kếp và sữa chua!',
    usageNote: '💡 Quá dễ ghép từ: 蓝 (Xanh lam) + 莓 (Quả mọng/berry) = Blueberry! Tương tự 黑莓 (Blackberry), 草莓 (Strawberry).'
  }),
  mkEnc({
    id: 'zh-exf-02', hanzi: '牛油果', traditional: '牛油果', pinyin: 'niúyóuguǒ', tone: 'Thanh 2 + Thanh 2 + Thanh 3',
    hanViet: 'NGƯU DU QUẢ', viPhonetic: 'Niếu-yấu-của', meaning: 'quả bơ (avocado)', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '牛 (Bò) + 油 (Bơ dầu béo 氵) + 果 (Quả)', measureWord: '颗 • 营养像黄油一样绵密的绿牛油果',
    vocabId: 'vocab-ENC-U02-W06', enWord: 'avocado', emoji: '🥑',
    exampleZh: '滑嫩绵密的牛油果打成奶昔或者涂在烤吐司片上都好吃极了！',
    examplePinyin: 'Huánèn miánmì de niúyóuguǒ dǎchéng nǎixī huòzhě tú zài kǎo tǔsīpiàn shàng dōu hǎochī jíle!',
    exampleVi: 'Quả bơ béo ngậy mịn mượt xay sinh tố hay phết lên bánh mì nướng đều ngon hết sẩy!',
    usageNote: '💡 Tên ngộ nghĩnh Hán Việt: 牛油 ("Bơ sữa bò") + 果 (Quả) — tại Đài Loan còn gọi là 酪梨 (Lạc lê = quả lê béo)!'
  }),
  mkEnc({
    id: 'zh-exf-03', hanzi: '樱桃 / 车厘子', traditional: '櫻桃 / 車釐子', pinyin: 'yīngtáo / chēlízǐ', tone: 'Thanh 1 + Thanh 2',
    hanViet: 'ANH ĐÀO', viPhonetic: 'Ing-tháo / Chưa-lí-chư', meaning: 'quả anh đào (cherry)', hsk: 4,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '木 (Cây anh đào 樱桃)', measureWord: '颗 • 红宝石一样亮晶晶的甜樱桃',
    vocabId: 'vocab-ENC-U02-W08', enWord: 'cherry', emoji: '🍒',
    exampleZh: '蛋糕顶上摆着一颗圆润晶莹的大红樱桃作为甜美点缀！',
    examplePinyin: 'Dàngāo dǐngshàng bǎi zhe yì kē yuánrùn jīngyíng de dà hóng yīngtáo zuòwéi tiánměi diǎnzhuì!',
    exampleVi: 'Trên đỉnh chiếc bánh kem đặt một quả anh đào đỏ mọng tròn trĩnh làm điểm nhấn ngọt ngào!',
    usageNote: '💡 樱桃 là tên gốc cổ điển (anh đào); tại siêu thị Trung Quốc anh đào nhập khẩu quả to đen đỏ hay gọi phiên âm 车厘子 ("Cherries")!'
  }),
  mkEnc({
    id: 'zh-exf-04', hanzi: '椰子', traditional: '椰子', pinyin: 'yēzi', tone: 'Thanh 1 + Nhẹ',
    hanViet: 'GIA TỬ', viPhonetic: 'Yê-chư', meaning: 'quả dừa', hsk: 4,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '木 (Cây dừa cao vút 椰) + 子', measureWord: '个 / 颗 • 插上吸管喝清凉椰子水',
    vocabId: 'vocab-ENC-U02-W09', enWord: 'coconut', emoji: '🥥',
    exampleZh: '站在热带海边椰子树下喝一口冰爽清甜的鲜椰子水真是太惬意啦！',
    examplePinyin: 'Zhàn zài rèdài hǎibiān yēzishù xià hē yì kǒu bīngshuǎng qīngtián de xiān yēzishuǐ zhēnshì tài qièyì la!',
    exampleVi: 'Đứng dưới rặng dừa bãi biển nhiệt đới uống ngụm nước dừa tươi mát lịm thật sảng khoái biết bao!',
    usageNote: '💡 Sữa dừa = 椰奶 (yēnǎi); dầu dừa = 椰子油; cơm dừa = 椰肉!'
  }),
  mkEnc({
    id: 'zh-exf-05', hanzi: '猕猴桃 / 奇异果', traditional: '獼猴桃 / 奇異果', pinyin: 'míhóutáo / qíyìguǒ', tone: 'Thanh 2 + Thanh 2 + Thanh 2',
    hanViet: 'MI HẦU ĐÀO / KỲ DỊ QUẢ', viPhonetic: 'Mí-hấu-tháo / Chí-i-của', meaning: 'quả kiwi (nguồn gốc nguyên thủy Trung Hoa!)', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '犭(Loài khỉ 猴 rất mê ăn!) + 木 (Đào lông 桃)', measureWord: '颗 • 切开像绿色太阳一样的猕猴桃',
    vocabId: 'vocab-ENC-U02-W10', enWord: 'kiwi', emoji: '🥝',
    exampleZh: '外皮毛茸茸里面却翠绿多汁的猕猴桃，维C含量比橙子还高呢！',
    examplePinyin: 'Wàipí máoróngróng lǐmiàn què cuìlǜ duōzhī de míhóutáo, wéi-C hánliàng bǐ chéngzi hái gāo ne!',
    exampleVi: 'Quả kiwi vỏ phủ lông tơ nâu nhưng ruột xanh mướt mọng nước chứa lượng vitamin C cao hơn cả cam!',
    usageNote: '💡 Sự thật cực thú vị: Quả kiwi gốc xuất phát chính từ núi rừng Trung Quốc tên 猕猴桃 ("Quả đào của loài khỉ") trước khi được đưa sang New Zealand đặt tên chim Kiwi (奇异果)!'
  }),
  mkEnc({
    id: 'zh-exf-06', hanzi: '西柚 / 葡萄柚', traditional: '西柚 / 葡萄柚', pinyin: 'xīyòu / pútáoyòu', tone: 'Thanh 1 + Thanh 4',
    hanViet: 'TÂY DỰU / BỒ ĐÀO DỰU', viPhonetic: 'Xi-yâu', meaning: 'quả bưởi chùm hồng (grapefruit)', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '西 (Phương Tây) + 木 (Cây bưởi 柚)', measureWord: '颗 • 果肉像红宝石般饱满多汁的西柚',
    vocabId: 'vocab-ENC-U02-W11', enWord: 'grapefruit', emoji: '🍊',
    exampleZh: '一杯鲜榨蜂蜜红心西柚茶既解腻又清新爽口！',
    examplePinyin: 'Yì bēi xiānzhà fēngmì hóngxīn xīyòuchá jì jiěnì yòu qīngxīn shuǎngkǒu!',
    exampleVi: 'Một ly trà bưởi hồng ruột đỏ mật ong vừa thanh mát vừa cực kỳ dễ chịu!',
    usageNote: '💡 Bưởi châu Á truyền thống là 柚子 (yòuzi — rất nổi tiếng món Trà bưởi mật ong 蜂蜜柚子茶); bưởi chùm vỏ cam đỏ là 西柚 / 葡萄柚!'
  }),
  mkEnc({
    id: 'zh-exf-07', hanzi: '石榴', traditional: '石榴', pinyin: 'shíliu', tone: 'Thanh 2 + Nhẹ',
    hanViet: 'THẠCH LỰU', viPhonetic: 'Sứ-liêu', meaning: 'quả lựu đỏ', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '石 (Đá cứng vỏ) + 木 (Cây lựu 榴)', measureWord: '颗 • 掰开以后满满红宝石果粒的大石榴',
    vocabId: 'vocab-ENC-U02-W12', enWord: 'pomegranate', emoji: '🫐',
    exampleZh: '红红的大石榴剥开就像藏了一整箱晶莹剔透的小红宝石！',
    examplePinyin: 'Hónghóng de dà shíliu bōkāi jiù xiàng cáng le yì zhěng xiāng jīngyíng-tītòu de xiǎo hóngbǎoshí!',
    exampleVi: 'Quả lựu đỏ lớn tách vỏ ra hệt như đang giấu cả rương hạt ngọc ruby nhỏ trong suốt lấp lánh!',
    usageNote: '💡 Âm Hán Việt "THẠCH LỰU"! Hạt lựu nhiều sum suê nên văn hóa Á Đông coi quả lựu là biểu tượng gia đình đông vui sung túc!'
  }),
  mkEnc({
    id: 'zh-exf-08', hanzi: '木瓜', traditional: '木瓜', pinyin: 'mùguā', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'MỘC QUA', viPhonetic: 'Mu-coa', meaning: 'quả đu đủ', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '木 (Thân mọc thẳng như cây gỗ) + 瓜 (Quả bí dưa)', measureWord: '个 • 橘红色香甜软嫩的成熟木瓜',
    vocabId: 'vocab-ENC-U02-W13', enWord: 'papaya', emoji: '🍈',
    exampleZh: '成熟的木瓜果肉像金黄色的蜂蜜一样软滑清甜！',
    examplePinyin: 'Chéngshú de mùguā guǒròu xiàng jīnhuángsè de fēngmì yíyàng ruǎnhuá qīngtián!',
    exampleVi: 'Thịt quả đu đủ chín mềm mượt ngọt dịu tựa mật ong vàng óng!',
    usageNote: '💡 Tên rất thú vị: Quả họ bầu bí nhưng lại mọc trên thân cao thẳng đứng giống cây gỗ → 木瓜 ("Dưa cây gỗ")!'
  }),
  mkEnc({
    id: 'zh-exf-09', hanzi: '火龙果', traditional: '火龍果', pinyin: 'huǒlóngguǒ', tone: 'Thanh 3 + Thanh 2 + Thanh 3',
    hanViet: 'HỎA LONG QUẢ', viPhonetic: 'Hủa-lúng-của', meaning: 'quả thanh long (trái rồng lửa)', hsk: 4,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '火 (Lửa) + 龙 (Vảy rồng ngoài vỏ!) + 果 (Quả)', measureWord: '个 / 颗 • 白心和红心火龙果',
    vocabId: 'vocab-ENC-U02-W14', enWord: 'dragonfruit', emoji: '🐉',
    exampleZh: '越南产的红心火龙果长着绚丽鳞片，切开甜美多汁像芝麻雪糕！',
    examplePinyin: 'Yuènán chǎn de hóngxīn huǒlóngguǒ zhǎng zhe xuànlì línpiàn, qiēkāi tiánměi duōzhī xiàng zhīma xuěgāo!',
    exampleVi: 'Thanh long ruột đỏ Việt Nam khoác bộ vảy rực rỡ, bổ ra mọng nước ngọt mát tựa kem hạt mè!',
    usageNote: '💡 Tên dịch siêu ngầu: 火 (Lửa đỏ rực) + 龙 (Vảy rồng) + 果 (Quả) = Trái Rồng Lửa!'
  }),
  mkEnc({
    id: 'zh-exf-10', hanzi: '百香果', traditional: '百香果', pinyin: 'bǎixiāngguǒ', tone: 'Thanh 3 + Thanh 1 + Thanh 3',
    hanViet: 'BÁCH HƯƠNG QUẢ', viPhonetic: 'Pải-xiang-của', meaning: 'quả chanh leo / chanh dây (trăm mùi hương)', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '百 (Một trăm!) + 香 (Mùi thơm) + 果 (Quả)', measureWord: '颗 • 泡蜂蜜柠檬百香果茶酸甜开胃',
    vocabId: 'vocab-ENC-U02-W15', enWord: 'passion fruit', emoji: '🍋',
    exampleZh: '只需舀一勺百香果金黄籽肉泡水，满屋子都会散发热带鲜花般的一百种香气！',
    examplePinyin: 'Zhǐxū yǎo yì sháo bǎixiāngguǒ jīnhuáng zǐròu pàoshuǐ, mǎn wūzi dōu huì sànfā rèdài xiānhuā bān de yìbǎi zhǒng xiāngqì!',
    exampleVi: 'Chỉ cần múc một thìa ruột chanh leo vàng pha nước, cả căn phòng thơm ngát tựa hội tụ một trăm hương hoa nhiệt đới!',
    usageNote: '💡 Đọc gần giống âm tiếng Anh "Passion" nhưng mang nghĩa mỹ miều hơn nữa: 百香果 = "Loại quả chứa 100 hương thơm"!'
  }),
  mkEnc({
    id: 'zh-exf-11', hanzi: '竹笋', traditional: '竹筍', pinyin: 'zhúsǔn', tone: 'Thanh 2 + Thanh 3',
    hanViet: 'TRÚC DUẨN', viPhonetic: 'Chú-suẩn', meaning: 'măng tre non', hsk: 5,
    topic: 'Ẩm Thực & Trái Cây (美食与水果)', radical: '⺮(Bộ Trúc trên cả 2 chữ 竹 và 笋!)', measureWord: '根 • 像雨后春笋一样飞快长高！',
    vocabId: 'vocab-ENC-U03-W15', enWord: 'bamboo shoot', emoji: '🎋',
    exampleZh: '国宝大熊猫每天能抱着鲜脆多汁的绿竹笋快乐地啃上十二个小时！',
    examplePinyin: 'Guóbǎo dà xióngmāo měitiān néng bào zhe xiāncuì duōzhī de lǜ zhúsǔn kuàilè de kěn shàng shí’èr gè xiǎoshí!',
    exampleVi: 'Quốc bảo gấu trúc lớn mỗi ngày có thể ôm măng tre giòn ngọt gặm vui vẻ suốt 12 tiếng đồng hồ!',
    usageNote: '💡 Thành ngữ nổi tiếng: 雨后春笋 ("Măng mọc sau cơn mưa xuân" → chỉ sự vật mới phát triển nhanh chóng mặt!).'
  }),

  // ── 3. SOLAR SYSTEM PLANETS & COSMOS WONDERS (20 3D ICONS) ──
  mkEnc({
    id: 'zh-cos-01', hanzi: '水星', traditional: '水星', pinyin: 'Shuǐxīng', tone: 'Thanh 3 + Thanh 1',
    hanViet: 'THỦY TINH', viPhonetic: 'Suẩy-xing', meaning: 'Sao Thủy (Mercury)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '水 (Ngũ hành Thủy) + 星 (Hành tinh)', measureWord: '颗 • 太阳系最小也最靠近太阳的小水星',
    vocabId: 'vocab-ENC-U06-W01', enWord: 'mercury', emoji: '🪐',
    exampleZh: '水星是离太阳最近的迷你行星，绕太阳公转一圈只需要短短八十八天！',
    examplePinyin: 'Shuǐxīng shì lí Tàiyáng zuì jìn de mínǐ xíngxīng, rào Tàiyáng gōngzhuàn yì quān zhǐ xūyào duǎnduǎn bāshíbā tiān!',
    exampleVi: 'Sao Thủy là hành tinh tí hon gần Mặt Trời nhất, quay một vòng quanh Mặt Trời chỉ mất vỏn vẹn 88 ngày!',
    usageNote: '💡 5 hành tinh đầu tiên trong Hệ Mặt Trời của cả tiếng Trung & tiếng Việt đều đặt theo Ngũ Hành Cổ Đại: Kim-Mộc-Thủy-Hỏa-Thổ (金星, 木星, 水星, 火星, 土星)!'
  }),
  mkEnc({
    id: 'zh-cos-02', hanzi: '金星', traditional: '金星', pinyin: 'Jīnxīng', tone: 'Thanh 1 + Thanh 1',
    hanViet: 'KIM TINH', viPhonetic: 'Chin-xing', meaning: 'Sao Kim (Venus)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '金 (Ngũ hành Kim tỏa sáng) + 星', measureWord: '颗 • 夜空中除了月亮外最亮的金星启明星',
    vocabId: 'vocab-ENC-U06-W02', enWord: 'venus', emoji: '🌟',
    exampleZh: '包裹着金黄色浓密云层的金星居然是逆着其他行星方向倒着自转的！',
    examplePinyin: 'Bāoguǒ zhe jīnhuángsè nóngmì yúncéng de Jīnxīng jūrán shì nì zhe qítā xíngxīng fāngxiàng dàozhe zìzhuàn de!',
    exampleVi: 'Sao Kim phủ mây vàng rực hóa ra lại tự quay ngược chiều với tất cả các hành tinh khác!',
    usageNote: '💡 Dân gian gọi là Sao Hôm lúc chiều tối và Sao Mai lúc rạng sáng (启明星 Qǐmíngxīng)!'
  }),
  mkEnc({
    id: 'zh-cos-03', hanzi: '火星', traditional: '火星', pinyin: 'Huǒxīng', tone: 'Thanh 3 + Thanh 1',
    hanViet: 'HỎA TINH', viPhonetic: 'Hủa-xing', meaning: 'Sao Hỏa (Mars)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '火 (Ngũ hành Hỏa - Sắc đỏ rực!) + 星', measureWord: '颗 • 布满赤铁红砂岩和太阳系最高火山的火星',
    vocabId: 'vocab-ENC-U06-W04', enWord: 'mars', emoji: '🔴',
    exampleZh: '科学家派出了许多聪明的火星探测车去寻找这颗红色星球上的远古水流痕迹！',
    examplePinyin: 'Kēxuéjiā pàichū le xǔduō cōngmíng de Huǒxīng tàncèchē qù xúnzhǎo zhè kē hóngsè xíngxīng shàng de yuǎngǔ shuǐliú hénjì!',
    exampleVi: 'Các nhà khoa học cử nhiều xe tự hành thông minh lên Sao Hỏa tìm dấu vết dòng nước cổ đại trên hành tinh đỏ!',
    usageNote: '💡 Có xe tự hành nổi tiếng mang tên "Chúc Dung" (祝融号) — vị thần lửa Trung Hoa!'
  }),
  mkEnc({
    id: 'zh-cos-04', hanzi: '木星', traditional: '木星', pinyin: 'Mùxīng', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'MỘC TINH', viPhonetic: 'Mu-xing', meaning: 'Sao Mộc (Jupiter)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '木 (Ngũ hành Mộc) + 星', measureWord: '颗 • 拥有大红斑风暴的太阳系最大气态巨星木星',
    vocabId: 'vocab-ENC-U06-W05', enWord: 'jupiter', emoji: '🪐',
    exampleZh: '大王级的木星上面那颗著名的“大红斑”风暴居然比两三个地球加起来还要大！',
    examplePinyin: 'Dàwángjí de Mùxīng shàngmiàn nà kē zhùmíng de “Dàhóngbān” fēngbào jūrán bǐ liǎng-sān gè Dìqiú jiā qǐlái hái yào dà!',
    exampleVi: 'Cơn bão "Vết Đỏ Lớn" nổi tiếng trên đại vương Sao Mộc thậm chí còn to hơn cả 2–3 Trái Đất cộng lại!',
    usageNote: '💡 Cũng đừng nhầm: 木星 (Sao Mộc hành tinh vũ trụ) vs 木头 (gỗ). Vệ tinh Io/Europa quanh nó cực nổi tiếng!'
  }),
  mkEnc({
    id: 'zh-cos-05', hanzi: '土星', traditional: '土星', pinyin: 'Tǔxīng', tone: 'Thanh 3 + Thanh 1',
    hanViet: 'THỔ TINH', viPhonetic: 'Thủ-xing', meaning: 'Sao Thổ (Saturn)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '土 (Ngũ hành Thổ vàng cát) + 星', measureWord: '颗 • 戴着闪亮呼啦圈冰环的土星',
    vocabId: 'vocab-ENC-U06-W06', enWord: 'saturn', emoji: '🪐',
    exampleZh: '土星拥有太阳系最壮观的呼啦圈光环，而且它平均密度比水还轻，能浮在超大泳池上！',
    examplePinyin: 'Tǔxīng yōngyǒu Tàiyángxì zuì zhuàngguān de hūlāquān guānghuán, érqiě tā píngjūn mìdù bǐ shuǐ hái qīng!',
    exampleVi: 'Sao Thổ sở hữu chiếc vòng lắc eo băng đá ngoạn mục nhất và còn nhẹ hơn cả nước nữa cơ!',
    usageNote: '💡 Vành đai Sao Thổ gọi là 土星环 (Tǔxīnghuán) — kết từ hàng tỉ khối băng phản quang lấp lánh!'
  }),
  mkEnc({
    id: 'zh-cos-06', hanzi: '天王星', traditional: '天王星', pinyin: 'Tiānwángxīng', tone: 'Thanh 1 + Thanh 2 + Thanh 1',
    hanViet: 'THIÊN VƯƠNG TINH', viPhonetic: 'Thien-oáng-xing', meaning: 'Sao Thiên Vương (Uranus)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '天 (Bầu trời) + 王 (Vua Uranus) + 星', measureWord: '颗 • 像滚球一样横躺着自转的天王星',
    vocabId: 'vocab-ENC-U06-W07', enWord: 'uranus', emoji: '🌐',
    exampleZh: '迷人青蓝色的天王星居然像保龄球一样九十八度侧躺着沿轨道翻滚！',
    examplePinyin: 'Mírén qīnglánsè de Tiānwángxīng jūrán xiàng bǎolíngqiú yíyàng jiǔshíbā dù cètǎng zhe yán guǐdào fāngǔn!',
    exampleVi: 'Sao Thiên Vương xanh ngọc biếc nghiêng trục tới 98 độ lăn ngang trên quỹ đạo hệt như quả bóng bowling!',
    usageNote: '💡 Ba hành tinh vòng ngoài cùng được phát hiện sau kính thiên văn nên đặt theo thần thoại Hy-La: Thiên Vương (Uranus), Hải Vương (Neptune), Diêm Vương (Pluto)!'
  }),
  mkEnc({
    id: 'zh-cos-07', hanzi: '海王星', traditional: '海王星', pinyin: 'Hǎiwángxīng', tone: 'Thanh 3 + Thanh 2 + Thanh 1',
    hanViet: 'HẢI VƯƠNG TINH', viPhonetic: 'Hải-oáng-xing', meaning: 'Sao Hải Vương (Neptune)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '海 (Biển cả - Thần biển Neptune) + 王 + 星', measureWord: '颗 • 刮着超音速狂风的深蓝色海王星',
    vocabId: 'vocab-ENC-U06-W08', enWord: 'neptune', emoji: '🔵',
    exampleZh: '离太阳最远的深蓝色大行星海王星上刮着时速高达两千公里的超级风暴！',
    examplePinyin: 'Lí Tàiyáng zuì yuǎn de shēnlánsè dà xíngxīng Hǎiwángxīng shàng guā zhe shísù gāodá liǎngqiān gōnglǐ de chāojí fēngbào!',
    exampleVi: 'Hành tinh xanh thẳm xa Mặt Trời nhất Sao Hải Vương thổi những cơn gió siêu thanh lên tới 2.000 km/h!',
    usageNote: '💡 Có bộ Thủy 海 rõ nét — cùng nguồn gốc tên thần đại dương Poseidon/Neptune!'
  }),
  mkEnc({
    id: 'zh-cos-08', hanzi: '冥王星', traditional: '冥王星', pinyin: 'Míngwángxīng', tone: 'Thanh 2 + Thanh 2 + Thanh 1',
    hanViet: 'MINH VƯƠNG TINH', viPhonetic: 'Míng-oáng-xing', meaning: 'Sao Diêm Vương (hành tinh lùn Pluto)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '冖+ 日+ 六 (Cõi âm u tối 冥) + 王 + 星', measureWord: '颗 • 表面印着大白心形冰原的矮行星冥王星',
    vocabId: 'vocab-ENC-U06-W09', enWord: 'pluto', emoji: '🤍',
    exampleZh: '虽然小小矮行星冥王星远在冰冷的柯伊伯带，表面却长着一颗巨大的白爱心呢！',
    examplePinyin: 'Suīrán xiǎoxiǎo ǎixíngxīng Míngwángxīng yuǎn zài bīnglěng de Kēyībódài, biǎomiàn què zhǎng zhe yì kē jùdà de bái àixīn ne!',
    exampleVi: 'Tuy hành tinh lùn Sao Diêm Vương ở tít rìa lạnh giá nhưng bề mặt lại mang một trái tim băng trắng khổng lồ!',
    usageNote: '💡 Hành tinh lùn tiếng Trung là 矮行星 (Ải hành tinh)!'
  }),
  mkEnc({
    id: 'zh-cos-09', hanzi: '黑洞', traditional: '黑洞', pinyin: 'hēidòng', tone: 'Thanh 1 + Thanh 4',
    hanViet: 'HẮC ĐỘNG', viPhonetic: 'Hây-tung', meaning: 'hố đen vũ trụ (black hole)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '黑 (Đen tuyệt đối) + 洞 (Hang hốc không đáy)', measureWord: '个 • 连光线都逃不出去的神秘宇宙黑洞',
    vocabId: 'vocab-ENC-U06-W11', enWord: 'black hole', emoji: '🕳️',
    exampleZh: '黑洞的引力极其巨大，就连宇宙中跑得最快的光线掉进去也逃不出来！',
    examplePinyin: 'Hēidòng de yǐnlì jíqí jùdà, jiù lián yǔzhòu zhōng pǎo de zuì kuài de guāngxiàn diàojìnqù yě táobuchūlái!',
    exampleVi: 'Lực hấp dẫn của hố đen khủng khiếp đến nỗi ngay cả tia sáng nhanh nhất vũ trụ rơi vào cũng không thoát nổi!',
    usageNote: '💡 Tên chuẩn xác hoàn toàn: 黑 (Đen) + 洞 (Hố/Hang) = Hố đen!'
  }),
  mkEnc({
    id: 'zh-cos-10', hanzi: '人造卫星', traditional: '人造衛星', pinyin: 'rénzào wèixīng', tone: 'Thanh 2 + Thanh 4 + Thanh 4 + Thanh 1',
    hanViet: 'NHÂN TẠO VỆ TINH', viPhonetic: 'Rấn-chao uây-xing', meaning: 'vệ tinh nhân tạo', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '人 (Con người) + 造 (Chế tạo) + 卫 (Bảo vệ) + 星', measureWord: '颗 • 帮地球预测台风和导航的通信卫星',
    vocabId: 'vocab-ENC-U06-W13', enWord: 'satellite', emoji: '🛰️',
    exampleZh: '绕地球飞行的人造卫星每天给我们发送精准的天气预报和地图导航信号！',
    examplePinyin: 'Rào Dìqiú fēixíng de rénzào wèixīng měitiān gěi wǒmen fāsòng jīngzhǔn de tiānqì yùbào hé dìtú dǎoháng xìnhào!',
    exampleVi: 'Vệ tinh nhân tạo bay quanh Trái Đất hằng ngày gửi cho chúng ta dự báo thời tiết chuẩn xác và tín hiệu bản đồ GPS!',
    usageNote: '💡 Mặt Trăng là 自然卫星 (Vệ tinh tự nhiên); tàu GPS là 人造卫星 (Vệ tinh nhân tạo)!'
  }),
  mkEnc({
    id: 'zh-cos-11', hanzi: '彗星', traditional: '彗星', pinyin: 'huìxīng', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'TUỆ TINH', viPhonetic: 'Huây-xing', meaning: 'sao chổi có đuôi sáng', hsk: 6,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '彗 (Hai bó chổi quét lá!) + 星 (Ngôi sao)', measureWord: '颗 • 拖着银色大长尾巴划过星空的哈雷彗星',
    vocabId: 'vocab-ENC-U06-W14', enWord: 'comet', emoji: '☄️',
    exampleZh: '当冰冷的彗星靠近太阳时，冰雪蒸发变出一条几百万公里长的闪亮尾巴！',
    examplePinyin: 'Dāng bīnglěng de huìxīng kàojìn Tàiyáng shí, bīngxuě zhēngfā biànchū yì tiáo jǐbǎiwàn gōnglǐ cháng de shǎnliàng wěiba!',
    exampleVi: 'Khi sao chổi băng giá tiến gần Mặt Trời, băng bay hơi biến thành chiếc đuôi phát sáng dài hàng triệu cây số!',
    usageNote: '💡 Hình chữ 彗 giống hệt cái chổi quét trời — dân gian hay gọi 扫把星 (Sao chổi) còn thiên văn gọi 彗星 (Tuệ tinh)!'
  }),
  mkEnc({
    id: 'zh-cos-12', hanzi: '银河', traditional: '銀河', pinyin: 'Yínhé', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'NGÂN HÀ', viPhonetic: 'Ín-hớ', meaning: 'Dải Ngân Hà (Milky Way)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '银 (Dòng bạc lấp lánh) + 河 (Dòng sông)', measureWord: '条 • 夏夜跨过天际发光的璀璨银河',
    vocabId: 'vocab-ENC-U06-W15', enWord: 'milky way', emoji: '🌌',
    exampleZh: '没有城市灯光打扰的夏夜山顶上，能用肉眼看到一条璀璨银白的银河系光带！',
    examplePinyin: 'Méiyǒu chéngshì dēngguāng dǎrǎo de xiàyè shāndǐng shàng, néng yòng ròuyǎn kàndào yì tiáo cuǐcàn yínbái de Yínhéxì guāngdài!',
    exampleVi: 'Trên đỉnh núi đêm hè không ánh đèn thành phố, mắt thường có thể thấy vệt sáng bạc lấp lánh của Dải Ngân Hà!',
    usageNote: '💡 Người phương Tây ví như "Dòng sông Sữa" (Milky Way), còn phương Đông thơ mộng ví như "Dòng sông Bạc" (银河 Ngân Hà)!'
  }),
  mkEnc({
    id: 'zh-cos-13', hanzi: '星云', traditional: '星雲', pinyin: 'xīngyún', tone: 'Thanh 1 + Thanh 2',
    hanViet: 'TINH VÂN', viPhonetic: 'Xing-uýn', meaning: 'tinh vân (đám mây khí bụi sinh ra ngôi sao)', hsk: 6,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '星 (Ngôi sao) + 云 (Đám mây khí bụi)', measureWord: '团 / 片 • 孕育新生小恒星的五彩星云摇篮',
    vocabId: 'vocab-ENC-U06-W16', enWord: 'nebula', emoji: '🌫️',
    exampleZh: '韦伯太空望远镜拍下了五颜六色像天鹅绒般的巨型恒星星云摇篮！',
    examplePinyin: 'Wéibó tàikōng wàngyuǎnjìng pāixià le wǔyánliùsè xiàng tiān’éróng bān de jùxíng héngxīng xīngyún yáolán!',
    exampleVi: 'Kính thiên văn không gian Webb chụp lại chiếc nôi tinh vân nhiều màu mịn màng như nhung nơi sinh ra các ngôi sao mới!',
    usageNote: '💡 Đọc thẳng Hán Việt "TINH VÂN": 星 (Sao) + 云 (Mây)!'
  }),
  mkEnc({
    id: 'zh-cos-14', hanzi: '超新星', traditional: '超新星', pinyin: 'chāoxīnxīng', tone: 'Thanh 1 + Thanh 1 + Thanh 1',
    hanViet: 'SIÊU TÂN TINH', viPhonetic: 'Chao-xin-xing', meaning: 'siêu tân tinh (vụ nổ ánh sáng ngôi sao khổng lồ)', hsk: 6,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '超 (Siêu vượt) + 新 (Mới) + 星 (Sao)', measureWord: '颗 • 照亮整个星系的壮丽超新星爆发',
    vocabId: 'vocab-ENC-U06-W17', enWord: 'supernova', emoji: '💥',
    exampleZh: '大质量恒星告别生命时爆发出的超新星光芒，甚至能比整个星系还明亮！',
    examplePinyin: 'Dà zhìliàng héngxīng gàobié shēngmìng shí bàofā chū de chāoxīnxīng guāngmáng, shènzhì néng bǐ zhěnggè xīngxì hái míngliàng!',
    exampleVi: 'Ánh sáng vụ nổ siêu tân tinh khi ngôi sao khổng lồ kết thúc vòng đời có thể sáng hơn cả một thiên hà!',
    usageNote: '💡 Siêu dễ đọc: 3 thanh ngang 1 liền nhau chāo-xīn-xīng — nghĩa Hán Việt là SIÊU TÂN TINH!'
  }),
  mkEnc({
    id: 'zh-cos-15', hanzi: '星座', traditional: '星座', pinyin: 'xīngzuò', tone: 'Thanh 1 + Thanh 4',
    hanViet: 'TINH TỌA', viPhonetic: 'Xing-chua', meaning: 'chòm sao / cung hoàng đạo', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '星 (Các ngôi sao) + 座 (Vị trí tòa ngồi)', measureWord: '个 • 连线成北斗七星与狮子座的亮星们',
    vocabId: 'vocab-ENC-U06-W18', enWord: 'constellation', emoji: '✨',
    exampleZh: '古代水手通过夜空上的大熊星座和北极星辨别航行方向！',
    examplePinyin: 'Gǔdài shuǐshǒu tōngguò yèkōng shàng de Dàxióng xīngzuò hé Běijíxīng biànbié hángxíng fāngxiàng!',
    exampleVi: 'Thủy thủ cổ đại nhìn chòm sao Gấu Lớn và Sao Bắc Đẩu trên bầu trời đêm để xác định phương hướng đi biển!',
    usageNote: '💡 Cũng là từ hỏi "Bạn thuộc cung hoàng đạo nào?": 你是什么星座的?'
  }),
  mkEnc({
    id: 'zh-cos-16', hanzi: '日食', traditional: '日食', pinyin: 'rìshí', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'NHẬT THỰC / NGUYỆT THỰC', viPhonetic: 'Rư-sứ / Uê-sứ', meaning: 'nhật thực (Mặt Trăng che Mặt Trời)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '日/月 (Mặt trời/Trăng) + 食 (Bị ăn mất ánh sáng 🍽️)', measureWord: '次 • 千载难逢的日全食与红月亮月全食',
    vocabId: 'vocab-ENC-U06-W19', enWord: 'eclipse', emoji: '🌑',
    exampleZh: '当月球恰好走到地球和太阳中间排成直线时，白天会出现神奇的日全食！',
    examplePinyin: 'Dāng Yuèqiú qiàhǎo zǒudào Dìqiú hé Tàiyáng zhōngjiān páichéng zhíxiàn shí, báitiān huì chūxiàn shénqí de rìquánshí!',
    exampleVi: 'Khi Mặt Trăng đi vào chính giữa thẳng hàng Trái Đất và Mặt Trời, ban ngày xảy ra nhật thực toàn phần kỳ diệu!',
    usageNote: '💡 Người cổ tưởng tượng con gấu trời (Thiên Cẩu) "ăn mất" Mặt Trời nên dùng chữ 食 (Thực = Ăn) → tạo nên Nhật Thực / Nguyệt Thực!'
  }),
  mkEnc({
    id: 'zh-cos-17', hanzi: '小行星', traditional: '小行星', pinyin: 'xiǎoxíngxīng', tone: 'Thanh 3 + Thanh 2 + Thanh 1',
    hanViet: 'TIỂU HÀNH TINH', viPhonetic: 'Xẻo-xíng-xing', meaning: 'tiểu hành tinh', hsk: 6,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '小 (Nhỏ) + 行星 (Hành tinh)', measureWord: '颗 • 火星和木星之间的热闹小行星带',
    vocabId: 'vocab-ENC-U06-W20', enWord: 'asteroid', emoji: '🪨',
    exampleZh: '火星和木星轨道之间环绕着由百万颗奇形怪状石块组成的小行星带。',
    examplePinyin: 'Huǒxīng hé Mùxīng guǐdào zhījiān huánrào zhe yóu bǎiwàn kē qíxíng-guàizhuàng shíkuài zǔchéng de xiǎoxíngxīngdài.',
    exampleVi: 'Giữa quỹ đạo Sao Hỏa và Sao Mộc có vành đai tiểu hành tinh gồm hàng triệu khối đá hình thù kỳ lạ.',
    usageNote: '💡 Hán Việt "TIỂU HÀNH TINH"! Chú ý 3 từ kết thúc bằng 星: 恒星 (sao), 行星 (hành tinh), 小行星 (tiểu hành tinh).'
  }),
  mkEnc({
    id: 'zh-cos-18', hanzi: '轨道', traditional: '軌道', pinyin: 'guǐdào', tone: 'Thanh 3 + Thanh 4',
    hanViet: 'QUỸ ĐẠO', viPhonetic: 'Cuẩy-tao', meaning: 'quỹ đạo (vũ trụ / đường ray tàu)', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '车 (Vết bánh xe 轨) + 辶(Con đường 道)', measureWord: '条 • 行星沿着椭圆形轨道稳稳飞行',
    vocabId: 'vocab-ENC-U06-W21', enWord: 'orbit', emoji: '🛸',
    exampleZh: '太阳系所有行星都像遵守交通规则一样，各自沿着固定的轨道运行。',
    examplePinyin: 'Tàiyángxì suǒyǒu xíngxīng dōu xiàng zūnshǒu jiāotōng guīzé yíyàng, gèzì yánzhe gùdìng de guǐdào yùnxíng.',
    exampleVi: 'Tất cả hành tinh Hệ Mặt Trời đều như tuân thủ luật giao thông, chạy đúng trên quỹ đạo riêng của mình.',
    usageNote: '💡 Chữ 轨 còn dùng trong 有轨电车 (Xe điện chạy trên đường ray = Tram)!'
  }),
  mkEnc({
    id: 'zh-cos-19', hanzi: '空间站', traditional: '空間站', pinyin: 'kōngjiānzhàn', tone: 'Thanh 1 + Thanh 1 + Thanh 4',
    hanViet: 'KHÔNG GIAN TRẠM', viPhonetic: 'Khung-chen-chan', meaning: 'trạm vũ trụ không gian', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '空 + 间 (Không gian vũ trụ) + 站 (Trạm dừng)', measureWord: '座 • 国际空间站和天宫空间站',
    vocabId: 'vocab-ENC-U06-W22', enWord: 'space station', emoji: '🛰️',
    exampleZh: '宇航员在太空空间站里失重漂浮，还要每天做科学实验和在跑步机上锻炼！',
    examplePinyin: 'Yǔhángyuán zài tàikōng kōngjiānzhàn lǐ shīzhòng piāofú, hái yào měitiān zuò kēxué shíyàn hé zài pǎobùjī shàng duànliàn!',
    exampleVi: 'Các phi hành gia lơ lửng không trọng lượng trong trạm vũ trụ, hằng ngày làm thí nghiệm và chạy bộ tập thể dục!',
    usageNote: '💡 空间 (Không gian) + 站 (Trạm) = Trạm vũ trụ! Trong vật lý học "Space-time" là 时空.'
  }),
  mkEnc({
    id: 'zh-cos-20', hanzi: '流星雨', traditional: '流星雨', pinyin: 'liúxīngyǔ', tone: 'Thanh 2 + Thanh 1 + Thanh 3',
    hanViet: 'LƯU TINH VŨ', viPhonetic: 'Liếu-xing-ủy', meaning: 'trận mưa sao băng', hsk: 5,
    topic: 'Vũ Trụ & Thiên Văn (宇宙与天文)', radical: '流 (Chảy lướt) + 星 (Sao) + 雨 (Mưa)', measureWord: '场 • 向浪漫的夏日英仙座流星雨许个愿',
    vocabId: 'vocab-ENC-U08-W15', enWord: 'meteor shower', emoji: '🌠',
    exampleZh: '八月夏夜，我和家人在露营地许愿时看到了灿烂的英仙座流星雨！',
    examplePinyin: 'Bāyuè xiàyè, wǒ hé jiārén zài lùyíngdì xǔyuàn shí kàndào le cànlàn de Yīngxiānzuò liúxīngyǔ!',
    exampleVi: 'Đêm hè tháng Tám, mình và gia đình lúc ước nguyện ở khu cắm trại đã ngắm được mưa sao băng Perseid rực rỡ!',
    usageNote: '💡 1 ngôi sao băng = 一颗流星 (Lưu tinh); hàng trăm ngôi sao xẹt như mưa = 一场流星雨 (Lưu tinh vũ = Mưa sao băng)!'
  }),

  // ── 4. SUPER MACHINES & VEHICLES (5 3D ICONS + GLOBAL EXPANSION) ──
  mkEnc({
    id: 'zh-veh-01', hanzi: '潜水艇', traditional: '潛水艇', pinyin: 'qiánshuǐtǐng', tone: 'Thanh 2 + Thanh 3 + Thanh 3',
    hanViet: 'TIỀM THỦY ĐĨNH', viPhonetic: 'Chiến-suẩy-thỉng', meaning: 'tàu ngầm đại dương', hsk: 5,
    topic: 'Giao Thông Thế Giới (全球交通)', radical: '潜 (Lặn sâu dưới 氵) + 水 (Nước) + 舟 (Thuyền tàu 艇)', measureWord: '艘 (sōu - lượng từ tàu thuyền!) • 深入海底的黄色潜水艇',
    vocabId: 'vocab-ENC-U09-W02', enWord: 'submarine', emoji: '🤿',
    exampleZh: '深海科考潜水艇利用潜望镜和大探照灯去拜访发光的深海小水母！',
    examplePinyin: 'Shēnhǎi kēkǎo qiánshuǐtǐng lìyòng qiánwàngjìng hé dà tànzhàodēng qù bàifǎng fāguāng de shēnhǎi xiǎo shuǐmǔ!',
    exampleVi: 'Tàu ngầm thám hiểm biển sâu dùng kính tiềm vọng và đèn pha lớn tới thăm các bạn sứa phát sáng!',
    usageNote: '💡 BỘ THỦ TÀU THUYỀN: Mọi loại thuyền tàu đều hay mang bộ 舟 (Chu = Con thuyền gỗ) như 艇 (xuồng/tàu), 舰 (chiến hạm), 船 (thuyền)! Và lượng từ tàu thuyền là 艘 (sōu)!'
  }),
  mkEnc({
    id: 'zh-veh-02', hanzi: '推土机', traditional: '推土機', pinyin: 'tuītǔjī', tone: 'Thanh 1 + Thanh 3 + Thanh 1',
    hanViet: 'THÔI THỔ CƠ', viPhonetic: 'Thuây-thủ-chi', meaning: 'xe ủi đất / máy ủi', hsk: 5,
    topic: 'Giao Thông Thế Giới (全球交通)', radical: '扌(Đẩy đi 推) + 土 (Đất) + 机 (Máy)', measureWord: '辆 / 台 • 前面装有钢铁大铲的黄色推土机',
    vocabId: 'vocab-ENC-U09-W04', enWord: 'bulldozer', emoji: '🚜',
    exampleZh: '力量无穷的黄色履带推土机只推几下就把凹凸不平的泥地整理平坦了！',
    examplePinyin: 'Lìliang wúqióng de huángsè lǚdài tuītǔjī zhǐ tuī jǐ xià jiù bǎ āotū-bùpíng de nídì zhěnglǐ píngtǎn le!',
    exampleVi: 'Chiếc máy ủi bánh xích vàng khỏe vô địch chỉ ủi vài lượt đã san phẳng cả bãi đất lồi lõm!',
    usageNote: '💡 Thật dễ hiểu với công thức máy móc: 推 (Đẩy) + 土 (Đất) + 机 (Máy) = Máy đẩy đất (Xe ủi)!'
  }),
  mkEnc({
    id: 'zh-veh-03', hanzi: '挖掘机', traditional: '挖掘機', pinyin: 'wājuéjī', tone: 'Thanh 1 + Thanh 2 + Thanh 1',
    hanViet: 'OÁT QUẬT CƠ', viPhonetic: 'Oa-chuế-chi', meaning: 'máy xúc đào công trình (excavator)', hsk: 5,
    topic: 'Giao Thông Thế Giới (全球交通)', radical: '扌(Cả 挖 và 掘 đều mang bộ Tài Gẩy — Đào bới!)', measureWord: '台 / 辆 • 伸长机械臂装沙土的挖掘机',
    vocabId: 'vocab-ENC-U09-W05', enWord: 'excavator', emoji: '🚧',
    exampleZh: '小朋友最爱在工地围栏外面看敏捷的挖掘机伸出长长机械臂挖大坑！',
    examplePinyin: 'Xiǎopéngyou zuì ài zài gōngdì wéilán wàimiàn kàn mǐnjié de wājuéjī shēnchū chángcháng jīxièbì wā dàkēng!',
    exampleVi: 'Các bạn nhỏ mê tít đứng bên ngoài hàng rào công trường xem máy xúc vươn cánh tay dài múc đất!',
    usageNote: '💡 Hai chữ đầu 挖 (đào đất) và 掘 (đào sâu quật lên) đồng nghĩa hợp thành "Máy đào xúc"!'
  }),
  mkEnc({
    id: 'zh-veh-04', hanzi: '热气球', traditional: '熱氣球', pinyin: 'rèqìqiú', tone: 'Thanh 4 + Thanh 4 + Thanh 2',
    hanViet: 'NHIỆT KHÍ CẦU', viPhonetic: 'Rơ-chi-chiếu', meaning: 'khinh khí cầu (hot air balloon)', hsk: 4,
    topic: 'Giao Thông Thế Giới (全球交通)', radical: '灬(Hỏa làm nóng 热) + 气 (Không khí) + 球 (Quả cầu)', measureWord: '只 / 个 • 飘浮在卡帕多奇亚上空的彩色热气球',
    vocabId: 'vocab-ENC-U09-W09', enWord: 'hot air balloon', emoji: '🎈',
    exampleZh: '清晨，几百只绚丽多彩的热气球缓缓升上浪漫山谷，宛如空中漂浮的糖果！',
    examplePinyin: 'Qīngchén, jǐbǎi zhī xuànlì-duōcǎi de rèqìqiú huǎnhuǎn shēngshàng làngmàn shāngǔ, wǎnrú kōngzhōng piāofú de tángguǒ!',
    exampleVi: 'Bình minh lên, hàng trăm khinh khí cầu rực rỡ từ từ bay lên thung lũng hệt như những viên kẹo bay trên mây!',
    usageNote: '💡 Tên chuẩn vật lý 100%: 热 (Làm nóng) + 气 (Không khí) + 球 (Quả cầu) — dùng khí nóng nhẹ hơn khí lạnh để bay lên! Quả bóng bay nhỏ chơi tiệc gọi bỏ chữ 热 đi thành 气球!'
  }),
  mkEnc({
    id: 'zh-veh-05', hanzi: '宇宙飞船', traditional: '宇宙飛船', pinyin: 'yǔzhòu fēichuán', tone: 'Thanh 3 + Thanh 4 + Thanh 1 + Thanh 2',
    hanViet: 'VŨ TRỤ PHI THUYỀN', viPhonetic: 'Ủy-châu phây-choán', meaning: 'tàu vũ trụ (spaceship)', hsk: 4,
    topic: 'Giao Thông Thế Giới (全球交通)', radical: '宇 + 宙 (Vũ trụ) + 飞 (Bay) + 舟 (Thuyền)', measureWord: '艘 • 载着小科学家探访遥远星系的宇宙飞船',
    vocabId: 'vocab-ENC-U09-W10', enWord: 'spaceship', emoji: '🛸',
    exampleZh: '银闪闪的宇宙飞船加满燃料，准备冲出地球大气层向星辰大海进发！',
    examplePinyin: 'Yínshǎnshǎn de yǔzhòu fēichuán jiāmǎn ránliào, zhǔnbèi chōngchū Dìqiú dàqìcéng xiàng xīngchén dàhǎi jìnfā!',
    exampleVi: 'Phi thuyền vũ trụ lấp lánh ánh bạc nạp đầy nhiên liệu sẵn sàng vượt tầng khí quyển hướng ra đại dương các vì sao!',
    usageNote: '💡 Ghép cực hoành tráng: 宇宙 (Vũ trụ: 宇 là không gian vô tận, 宙 là thời gian vô biên!) + 飞船 (Phi thuyền)!'
  }),

  // ── 5. MUSICAL INSTRUMENTS & SMART HOME LIVING & TOOLS & LANDMARKS (28 3D ICONS) ──
  mkEnc({
    id: 'zh-mu-01', hanzi: '竖琴', traditional: '豎琴', pinyin: 'shùqín', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'THỤ CẦM', viPhonetic: 'Su-chín', meaning: 'đàn hạc (harp)', hsk: 5,
    topic: 'Âm Nhạc & Nghệ Thuật (音乐与艺术)', radical: '竖 (Dựng thẳng đứng) + 王+王+今 (Cây đàn 琴)', measureWord: '架 • 如流水般梦幻清脆的金色大竖琴',
    vocabId: 'vocab-ENC-U10-W08', enWord: 'harp', emoji: '🎻',
    exampleZh: '演奏家拨动金色竖琴的四十七根琴弦，发出如山涧泉水般清澈的仙乐！',
    examplePinyin: 'Yǎnzòujiā bōdòng jīnsè shùqín de sìshíqī gēn qínxián, fāchū rú shānjiàn quánshuǐ bān qīngchè de xiānyuè!',
    exampleVi: 'Nghệ sĩ gảy nhẹ bốn mươi bảy sợi dây đàn hạc vàng, ngân lên thứ nhạc tiên trong vắt tựa dòng suối núi!',
    usageNote: '💡 Bộ chữ đàn cực hay: 钢琴 (Đàn dương cầm/thép), 竖琴 (Đàn dựng đứng = Đàn hạc), 小提琴 (Đàn vĩ cầm), 古琴 (Cổ cầm)!'
  }),
  mkEnc({
    id: 'zh-mu-02', hanzi: '木琴', traditional: '木琴', pinyin: 'mùqín', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'MỘC CẦM', viPhonetic: 'Mu-chín', meaning: 'đàn phiến gỗ mộc cầm (xylophone)', hsk: 5,
    topic: 'Âm Nhạc & Nghệ Thuật (音乐与艺术)', radical: '木 (Gỗ - Làm từ các thanh gỗ cứng) + 琴 (Đàn)', measureWord: '架 / 副 • 敲出清脆 Do-Re-Mi 的彩虹七音木琴',
    vocabId: 'vocab-ENC-U10-W10', enWord: 'xylophone', emoji: '🎶',
    exampleZh: '小熊用两只小木槌敲打彩虹木琴，立刻叮叮当当奏出欢乐生日歌！',
    examplePinyin: 'Xiǎoxióng yòng liǎng zhī xiǎo mùchuí qiāodǎ cǎihóng mùqín, lìkè dīngdīng-dāngdāng zòuchū huānlè shēngrìgē!',
    exampleVi: 'Gấu Nhỏ cầm hai dùi gỗ gõ lên đàn mộc cầm cầu vồng, lập tức vang leng keng bài hát chúc mừng sinh nhật!',
    usageNote: '💡 Giống tên Việt luôn: 木 (Mộc/gỗ) + 琴 (Cầm/đàn) = Đàn Mộc Cầm!'
  }),
  mkEnc({
    id: 'zh-mu-03', hanzi: '铃鼓 / 手鼓', traditional: '鈴鼓 / 手鼓', pinyin: 'línggǔ / shǒugǔ', tone: 'Thanh 2 + Thanh 3',
    hanViet: 'LINH CỔ / THỦ CỔ', viPhonetic: 'Líng-củ', meaning: 'trống lục lạc lắc tay (tambourine)', hsk: 5,
    topic: 'Âm Nhạc & Nghệ Thuật (音乐与艺术)', radical: '钅+ 令 (Chuông nhỏ 铃) + 鼓 (Trống)', measureWord: '个 / 面 • 边摇边拍沙沙脆响的小铃鼓',
    vocabId: 'vocab-ENC-U10-W12', enWord: 'tambourine', emoji: '🥁',
    exampleZh: '幼儿园音乐角里，小朋友摇着一圈亮晶晶小铃铛的铃鼓欢快伴奏！',
    examplePinyin: 'Yòu’éryuán yīnyuèjiǎo lǐ, xiǎopéngyou yáo zhe yì quān liàngjīngjīng xiǎo língdang de línggǔ huānkuài bànzòu!',
    exampleVi: 'Ở góc âm nhạc mầm non, các bạn nhỏ lắc chiếc trống lục lạc gắn chuông sáng lấp lánh đệm nhịp cực vui!',
    usageNote: '💡 Ghép thẳng hai bộ phận: 铃 (chuông đồng nhỏ xíu quanh viền) + 鼓 (mặt trống vỗ tay)!'
  }),
  mkEnc({
    id: 'zh-hm-01', hanzi: '冰箱 / 电冰箱', traditional: '冰箱', pinyin: 'bīngxiāng', tone: 'Thanh 1 + Thanh 1',
    hanViet: 'BĂNG TƯƠNG', viPhonetic: 'Ping-xiang', meaning: 'tủ lạnh', hsk: 3,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '冫(Hai chấm Băng giá lạnh!) + 相 + ⺮(Cái rương hòm 箱)', measureWord: '台 • 把牛奶西瓜放到冰箱里保鲜',
    vocabId: 'vocab-ENC-U12-W01', enWord: 'refrigerator', emoji: '🧊',
    exampleZh: '双开门大冰箱上面是零摄氏度保鲜冷藏室，下面是零下十八度冰激凌冷冻柜！',
    examplePinyin: 'Shuāngkāimén dà bīngxiāng shàngmiàn shì líng shèshìdù lěngcángshì, xiàmiàn shì língxià shíbā dù lěngdòngguì!',
    exampleVi: 'Chiếc tủ lạnh lớn có ngăn mát phía trên và ngăn đông đá bảo quản kem dưới -18°C ở phía dưới!',
    usageNote: '💡 Tên trực quan vô đối: 冰 (Băng đá lạnh) + 箱 (Cái tủ/thùng) = Thùng giữ lạnh!'
  }),
  mkEnc({
    id: 'zh-hm-02', hanzi: '微波炉', traditional: '微波爐', pinyin: 'wēibōlú', tone: 'Thanh 1 + Thanh 1 + Thanh 2',
    hanViet: 'VI BA LÔ', viPhonetic: 'Uây-pua-lú', meaning: 'lò vi sóng', hsk: 4,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '微 (Siêu nhỏ) + 氵+ 皮 (Sóng ba) + 火 (Cái lò 炉)', measureWord: '台 • 用微波炉一分钟热好牛奶和爆米花',
    vocabId: 'vocab-ENC-U12-W02', enWord: 'microwave', emoji: '♨️',
    exampleZh: '“叮”的一声！微波炉不到一分钟就把凉掉的披萨加热得像刚出炉一样香软！',
    examplePinyin: '“Dīng” de yì shēng! Wēibōlú búdào yì fēnzhōng jiù bǎ liángdiào de pīsà jiārè de xiàng gāng chūlú yíyàng xiāngruǎn!',
    exampleVi: '"Ting" một tiếng! Chưa đầy một phút, lò vi sóng hâm nóng chiếc bánh pizza ngon mềm hệt mới ra lò!',
    usageNote: '💡 Tiếng Việt "Lò vi sóng" dịch chính xác 100% từ 微 (Vi - siêu nhỏ) + 波 (Ba - sóng) + 炉 (Lô - lò): âm Hán Việt là VI BA LÔ!'
  }),
  mkEnc({
    id: 'zh-hm-03', hanzi: '吸尘器', traditional: '吸塵器', pinyin: 'xīchénqì', tone: 'Thanh 1 + Thanh 2 + Thanh 4',
    hanViet: 'HẤP TRẦN KHÍ', viPhonetic: 'Xi-chấn-chi', meaning: 'máy hút bụi', hsk: 5,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '口 + 及 (Hút vào 吸) + 小 + 土 (Hạt bụi nhỏ 尘!) + 器', measureWord: '台 • 帮家里地面吸干尘屑的智能吸尘器',
    vocabId: 'vocab-ENC-U12-W03', enWord: 'vacuum cleaner', emoji: '🧹',
    exampleZh: '无线吸尘器像大象长鼻子一样，嗖嗖几下就把地毯上的饼干碎渣全吸干净了！',
    examplePinyin: 'Wúxiàn xīchénqì xiàng dàxiàng cháng bízi yíyàng, sōusōu jǐ xià jiù bǎ dìtǎn shàng de bǐnggān suìzhā quán xīgānjìng le!',
    exampleVi: 'Máy hút bụi không dây như chiếc vòi voi hút vèo vài lượt là sạch bóng vụn bánh quy trên thảm!',
    usageNote: '💡 Chiết tự chữ 尘 (Bụi trần) cực thông minh: 小 (Nhỏ li ti) + 土 (Đất) = Hạt đất siêu nhỏ tức là BỤI! Ghép 吸 (Hút) + 尘 (Bụi) + 器 (Máy) = Máy hút bụi!'
  }),
  mkEnc({
    id: 'zh-hm-04', hanzi: '洗衣机', traditional: '洗衣機', pinyin: 'xǐyījī', tone: 'Thanh 3 + Thanh 1 + Thanh 1',
    hanViet: 'TẨY Y CƠ', viPhonetic: 'Xỉ-i-chi', meaning: 'máy giặt quần áo', hsk: 4,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '洗 (Giặt rửa 氵) + 衣 (Quần áo) + 机 (Máy)', measureWord: '台 • 全自动滚筒洗衣机',
    vocabId: 'vocab-ENC-U12-W04', enWord: 'washing machine', emoji: '🧺',
    exampleZh: '把踢完球沾满草渍的球衣放进滚筒洗衣机，转一转洗完立刻焕然一新！',
    examplePinyin: 'Bǎ tīwán qiú zhānmǎn cǎozì de qiúyī fàngjìn gǔntǒng xǐyījī, zhuànyizhuàn xǐwán lìkè huànrán-yìxīn!',
    exampleVi: 'Cho chiếc áo bóng đá lấm vết cỏ vào máy giặt lồng ngang quay một vòng là sạch như mới ngay!',
    usageNote: '💡 Công thức 3 chữ quá dễ nhớ: 洗 (Giặt) + 衣 (Quần áo) + 机 (Máy) = Máy giặt!'
  }),
  mkEnc({
    id: 'zh-hm-05', hanzi: '榨汁机 / 搅拌机', traditional: '攪拌機', pinyin: 'zhàzhījī / jiǎobànjī', tone: 'Thanh 4 + Thanh 1 + Thanh 1',
    hanViet: 'TRÁ TRẤP CƠ / GIẢO BẠN CƠ', viPhonetic: 'Cha-chư-chi / Chẻo-pan-chi', meaning: 'máy xay sinh tố / máy ép', hsk: 5,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '扌(Đảo trộn 搅拌) + 机 (Máy)', measureWord: '台 • 打香蕉草莓奶昔的家用搅拌机',
    vocabId: 'vocab-ENC-U12-W05', enWord: 'blender', emoji: '🥤',
    exampleZh: '把冰酸奶、大块芒果和香蕉放进搅拌机一按按钮，十秒变出丝滑冰沙！',
    examplePinyin: 'Bǎ bīng suānnǎi, dàkuài mángguǒ hé xiāngjiāo fàngjìn jiǎobànjī yí àn ànniǔ, shí miǎo biànchū sīhuá bīngshā!',
    exampleVi: 'Cho sữa chua lạnh, xoài chín và chuối vào máy xay bấm nút 10 giây là có ngay sinh tố mịn màng!',
    usageNote: '💡 榨汁机 chuyên ép lấy nước trái cây; 搅拌机 là máy xay/trộn sinh tố!'
  }),
  mkEnc({
    id: 'zh-hm-06', hanzi: '烤面包机', traditional: '烤麵包機', pinyin: 'kǎomiànbāojī', tone: 'Thanh 3 + Thanh 4 + Thanh 1 + Thanh 1',
    hanViet: 'KHẢO DIỆN BAO CƠ', viPhonetic: 'Khảo-miên-pao-chi', meaning: 'máy nướng bánh mì lát (toaster)', hsk: 4,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '火 (Nướng nóng 烤) + 面包 (Bánh mì) + 机 (Máy)', measureWord: '台 • “蹦”地弹出香脆金黄吐司的烤面包机',
    vocabId: 'vocab-ENC-U12-W06', enWord: 'toaster', emoji: '🍞',
    exampleZh: '烤好后的两片金黄脆吐司“啪”地从烤面包机里欢快跳了出来！',
    examplePinyin: 'Kǎohǎo hòu de liǎng piàn jīnhuáng cuì tǔsī “pā” de cóng kǎomiànbāojī lǐ huānkuài tiào le chūlái!',
    exampleVi: 'Nướng xong hai lát bánh mì vàng giòn "tách" một cái bật nhảy vui vẻ ra khỏi máy nướng!',
    usageNote: '💡 Cả món Vịt quay Bắc Kinh lừng danh 北京烤鸭 cũng dùng động từ 烤 (nướng bằng lửa 火)!'
  }),
  mkEnc({
    id: 'zh-hm-07', hanzi: '衣柜', traditional: '衣櫃', pinyin: 'yīguì', tone: 'Thanh 1 + Thanh 4',
    hanViet: 'Y QUỸ', viPhonetic: 'I-cuây', meaning: 'tủ quần áo', hsk: 4,
    topic: 'Nhà Cửa & Nội Thất (家居与建筑)', radical: '衣 (Quần áo) + 木 (Tủ gỗ 柜)', measureWord: '个 / 组 • 挂满四季衣服的木衣柜',
    vocabId: 'vocab-ENC-U12-W11', enWord: 'wardrobe', emoji: '👗',
    exampleZh: '明英把洗香叠好的冬装毛衣和春天连衣裙分类挂进大衣柜里。',
    examplePinyin: 'Míngyīng bǎ xǐxiāng diéhǎo de dōngzhuāng máoyī hé chūntiān liányīqún fēnlèi guàjìn dàyīguì lǐ.',
    exampleVi: 'Minh Anh xếp phân loại áo len mùa đông và váy xuân đã giặt thơm tho cất gọn vào tủ quần áo.',
    usageNote: '💡 Mọi loại tủ đựng đồ dùng + 柜 (Tủ gỗ 木): 衣柜 (tủ áo), 书柜 (tủ sách), 鞋柜 (tủ giày), 床头柜 (tủ đầu giường)!'
  }),
  mkEnc({
    id: 'zh-hm-08', hanzi: '毛毯', traditional: '毛毯', pinyin: 'máotǎn', tone: 'Thanh 2 + Thanh 3',
    hanViet: 'MAO THẢM', viPhonetic: 'Máo-thản', meaning: 'chiếc chăn mỏng / mền nỉ ấm áp', hsk: 4,
    topic: 'Đồ Dùng Gia Đình (家居用品)', radical: '毛 (Lông mềm xuất hiện cả 2 chữ!)', measureWord: '条 • 冬天盖在膝盖上的柔软格纹毛毯',
    vocabId: 'vocab-ENC-U12-W14', enWord: 'blanket', emoji: '🛏️',
    exampleZh: '下雨天窝在沙发上盖着暖呼呼的格子毛毯看书真是太舒服啦！',
    examplePinyin: 'Xiàyǔtiān wō zài shāfā shàng gài zhe nuǎnhūhū de gézi máotǎn kànshū zhēnshì tài shūfu la!',
    exampleVi: 'Ngày mưa cuộn mình trên ghế sô-pha đắp chiếc chăn kẻ ca-rô ấm sực đọc sách thật sự quá tuyệt!',
    usageNote: '💡 Chăn bông dày mùa đông là 被子 (bèizi); chăn mỏng đắp nhẹ/trải là 毛毯 (máotǎn)!'
  }),
  mkEnc({
    id: 'zh-fa-01', hanzi: '睡衣', traditional: '睡衣', pinyin: 'shuìyī', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'THỤY Y', viPhonetic: 'Suây-i', meaning: 'bộ đồ ngủ (pajamas)', hsk: 4,
    topic: 'Thời Trang & Trang Phục (服饰与配件)', radical: '目 + 垂 (Mắt rủ xuống buồn ngủ 睡!) + 衣 (Áo)', measureWord: '套 • 印着云朵和星星的纯棉睡衣',
    vocabId: 'vocab-ENC-U13-W02', enWord: 'pajamas', emoji: '👚',
    exampleZh: '洗完热水澡换上软绵绵的小恐龙印花睡衣，准备进入甜美梦乡啦！',
    examplePinyin: 'Xǐwán rèshuǐzǎo huànshàng ruǎnmiánmián de xiǎo kǒnglóng yìnhuā shuìyī, zhǔnbèi jìnrù tiánměi mèngxiāng la!',
    exampleVi: 'Tắm nước ấm xong thay bộ đồ ngủ in hình khủng long con mềm mại, chuẩn bị bước vào giấc mơ ngọt ngào thôi!',
    usageNote: '💡 睡觉 (ngủ) + 衣服 (áo quần) rút gọn thành 睡衣 (Đồ mặc khi đi ngủ)!'
  }),
  mkEnc({
    id: 'zh-fa-02', hanzi: '雨衣', traditional: '雨衣', pinyin: 'yǔyī', tone: 'Thanh 3 + Thanh 1',
    hanViet: 'VŨ Y', viPhonetic: 'Ủy-i', meaning: 'áo mưa chống nước', hsk: 4,
    topic: 'Thời Trang & Trang Phục (服饰与配件)', radical: '雨 (Mưa rơi xuống) + 衣 (Áo)', measureWord: '件 • 像小青蛙般亮黄色的防水连帽雨衣',
    vocabId: 'vocab-ENC-U13-W03', enWord: 'raincoat', emoji: '🧥',
    exampleZh: '穿上亮黄色小鸭子防水雨衣，就算下大雨也不怕弄湿衣服去踩水坑！',
    examplePinyin: 'Chuānshàng liànghuángsè xiǎo yāzi fángshuǐ yǔyī, jiùsuàn xià dàyǔ yě búpà nòngshī yīfu qù cǎi shuǐkēng!',
    exampleVi: 'Mặc chiếc áo mưa vịt vàng chống nước vào, dù trời mưa to cũng chẳng lo ướt áo khi lội vũng nước!',
    usageNote: '💡 Ghép bộ 3 đi mưa siêu dễ: 雨衣 (Áo mưa), 雨伞 (Ô/dù đi mưa), 雨靴 (Ủng đi mưa)!'
  }),
  mkEnc({
    id: 'zh-fa-03', hanzi: '毛线帽 / 针织帽', traditional: '毛線帽', pinyin: 'máoxiànmào', tone: 'Thanh 2 + Thanh 4 + Thanh 4',
    hanViet: 'MAO TUYẾN MẠO', viPhonetic: 'Máo-xen-mao', meaning: 'mũ len tròn ấm áp (beanie)', hsk: 5,
    topic: 'Thời Trang & Trang Phục (服饰与配件)', radical: '毛 + 线 (Sợi len) + 巾 + 冒 (Cái mũ 冒/帽 che đầu)', measureWord: '顶 (dǐng - đỉnh đầu!) • 顶着毛球球的可爱毛线帽',
    vocabId: 'vocab-ENC-U13-W13', enWord: 'beanie', emoji: '🧶',
    exampleZh: '冬天戴上一顶头顶带小毛球的红色毛线帽，耳朵马上变得暖烘烘！',
    examplePinyin: 'Dōngtiān dàishàng yì dǐng tóudǐng dài xiǎo máoqiú de hóngsè máoxiànmào, ěrduo mǎshàng biànde nuǎnhōnghōng!',
    exampleVi: 'Mùa đông đội một chiếc mũ len đỏ có cục bông nhỏ trên chóp, đôi tai lập tức ấm sực luôn!',
    usageNote: '💡 Lượng từ CHUẨN cho mọi loại mũ/lều là 顶 (dǐng - thứ đội trên đỉnh đầu): 一顶帽子!'
  }),
  mkEnc({
    id: 'zh-sci-01', hanzi: '显微镜', traditional: '顯微鏡', pinyin: 'xiǎnwēijìng', tone: 'Thanh 3 + Thanh 1 + Thanh 4',
    hanViet: 'HIỂN VI KÍNH', viPhonetic: 'Xiển-uây-ching', meaning: 'kính hiển vi', hsk: 5,
    topic: 'Khoa Học & Công Nghệ (科学与技术)', radical: '显 (Làm hiện rõ) + 微 (Vật nhỏ li ti) + 镜 (Thấu kính)', measureWord: '台 / 架 • 观察细胞和水滴微小世界的光学显微镜',
    vocabId: 'vocab-ENC-U14-W01', enWord: 'microscope', emoji: '🔬',
    exampleZh: '通过实验桌上的显微镜，平平无奇的一滴池塘水竟藏着几百只游动的小微生物！',
    examplePinyin: 'Tōngguò shíyànzhuō shàng de xiǎnwēijìng, píngpíng wúqí de yì dī chítángshuǐ jìng cáng zhe jǐbǎi zhī yóudòng de xiǎo wēishēngwù!',
    exampleVi: 'Qua chiếc kính hiển vi trên bàn thí nghiệm, giọt nước ao bình thường lại giấu hàng trăm vi sinh vật tí hon đang bơi!',
    usageNote: '💡 Hán Việt "HIỂN VI KÍNH" (Làm hiển thị những thứ siêu vi nhỏ bé) đối lập cực đẹp với 望远镜 (Vọng viễn kính)!'
  }),
  mkEnc({
    id: 'zh-sci-02', hanzi: '计算器', traditional: '計算器', pinyin: 'jìsuànqì', tone: 'Thanh 4 + Thanh 4 + Thanh 4',
    hanViet: 'KẾ TOÁN KHÍ', viPhonetic: 'Chi-xoan-chi', meaning: 'máy tính bỏ túi (calculator)', hsk: 4,
    topic: 'Khoa Học & Công Nghệ (科学与技术)', radical: '讠+ 十 (Tính đếm 计) + 竹 (Bàn tính tre cổ 算!) + 器', measureWord: '台 / 个 • 有大数字显示屏的小计算器',
    vocabId: 'vocab-ENC-U14-W07', enWord: 'calculator', emoji: '🧮',
    exampleZh: '爸爸算大数目时用计算器核对结果，不过简单加减法我们心算就能比它快！',
    examplePinyin: 'Bàba suàn dà shùmù shí yòng jìsuànqì héduì jiéguǒ, búguò jiǎndān jiājiǎnfǎ wǒmen xīnsuàn jiù néng bǐ tā kuài!',
    exampleVi: 'Khi tính con số lớn bố dùng máy tính cầm tay kiểm tra, nhưng cộng trừ đơn giản mình tính nhẩm còn nhanh hơn nó!',
    usageNote: '💡 Chữ 算 (Toán/Tính) có bộ ⺮(Tre) + 目 (Mắt) + 廾 (Hai tay gảy) — chính là hình đôi tay gảy bàn tính que tre cổ!'
  }),
  mkEnc({
    id: 'zh-ty2-01', hanzi: '魔方', traditional: '魔方', pinyin: 'mófāng', tone: 'Thanh 2 + Thanh 1',
    hanViet: 'MA PHƯƠNG', viPhonetic: 'Múa-phang', meaning: 'khối lập phương Rubik 6 màu', hsk: 5,
    topic: 'Đồ Chơi & Giải Trí (玩具与娱乐)', radical: '麻 + 鬼 (Kỳ diệu ma thuật 魔) + 方 (Khối vuông)', measureWord: '个 • 只花二十秒就能复原的三阶彩色魔方',
    vocabId: 'vocab-ENC-U15-W02', enWord: 'rubik cube', emoji: '🧊',
    exampleZh: '记住口诀顺着转动几步，乱成彩虹的三阶彩色魔方奇迹般复原六个纯色面！',
    examplePinyin: 'Jìzhù kǒujué shùn zhe zhuàndòng jǐ bù, luànchéng cǎihóng de sānjiē cǎisè mófāng qíjìbān fùyuán liù gè chúnsè miàn!',
    exampleVi: 'Nhớ công thức xoay theo mấy bước, khối Rubik xáo trộn cầu vồng kỳ diệu trở lại sáu mặt đồng màu tinh tươm!',
    usageNote: '💡 Tên dịch siêu sành điệu: 魔 (Ma thuật huyền bí) + 方 (Hình khối lập phương) = Khối vuông ma thuật!'
  }),
  mkEnc({
    id: 'zh-ty2-02', hanzi: '陀螺', traditional: '陀螺', pinyin: 'tuóluó', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'ĐÀ LA', viPhonetic: 'Thúa-lúa', meaning: 'con quay tít dân gian (spinning top)', hsk: 6,
    topic: 'Đồ Chơi & Giải Trí (玩具与娱乐)', radical: '虫 + 累 (Xoáy tròn như vỏ ốc xoắn 螺)', measureWord: '个 • 稳稳旋转好几分钟的彩色木陀螺',
    vocabId: 'vocab-ENC-U15-W08', enWord: 'spinning top', emoji: '🪀',
    exampleZh: '彩色木陀螺快速旋转起来就像不会倒下的迷你小舞者，其实靠的是角动量！',
    examplePinyin: 'Cǎisè mù tuóluó kuàisù xuánzhuǎn qǐlái jiù xiàng búhuì dǎoxià de mínǐ xiǎo wǔzhě!',
    exampleVi: 'Con quay gỗ sắc màu xoay tít như vũ công tí hon không bao giờ ngã — bí mật chính là mô-men động lượng!',
    usageNote: '💡 Tên trò chơi dân gian cổ đại: 打陀螺 (đánh quay); cũng dùng trong cảm biến con quay hồi chuyển điện thoại: 陀螺仪!'
  }),
  mkEnc({
    id: 'zh-ty2-03', hanzi: '蹦床', traditional: '蹦床', pinyin: 'bèngchuáng', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'BUNG SÀNG', viPhonetic: 'Pâng-choáng', meaning: 'bạt nhún lò xo bật cao (trampoline)', hsk: 5,
    topic: 'Đồ Chơi & Giải Trí (玩具与娱乐)', radical: '⻊(Chân bật nhảy 蹦!) + 床 (Tấm giường nhún)', measureWord: '张 / 个 • 在公园大蹦床上弹到半空中摘星星',
    vocabId: 'vocab-ENC-U15-W14', enWord: 'trampoline', emoji: '🤸',
    exampleZh: '孩子们在弹力十足的大蹦床上欢笑着蹦得像袋鼠一样高！',
    examplePinyin: 'Háizimen zài tánlì shízú de dà bèngchuáng shàng huānxiào zhe bèng de xiàng dàishǔ yíyàng gāo!',
    exampleVi: 'Các bạn nhỏ cười vang nhảy trên tấm bạt nhún nảy cao chót vót như chú chuột túi!',
    usageNote: '💡 Gồm chữ 蹦 (có bộ chân ⻊= Bật nhảy tưng tưng) + 床 (Chiếc giường/sàn) = Giường nhún lò xo!'
  }),
  mkEnc({
    id: 'zh-ty2-04', hanzi: '纸风车 / 玩具风车', traditional: '紙風車', pinyin: 'zhǐfēngchē / xiǎofēngchē', tone: 'Thanh 3 + Thanh 1 + Thanh 1',
    hanViet: 'CHỈ PHONG XA', viPhonetic: 'Chử-phâng-chưa', meaning: 'chong chóng gió quay tròn (pinwheel)', hsk: 4,
    topic: 'Đồ Chơi & Giải Trí (玩具与娱乐)', radical: '纸 (Giấy) + 风 (Gió thổi) + 车 (Bánh quay)', measureWord: '只 / 个 • 迎着微风飞快转动彩虹花瓣的风车玩具',
    vocabId: 'vocab-ENC-U15-W15', enWord: 'pinwheel', emoji: '🎡',
    exampleZh: '迎着春风奔跑时，手里的七彩小纸风车就像一朵转动的彩虹花！',
    examplePinyin: 'Yíng zhe chūnfēng bēnpǎo shí, shǒulǐ de qīcǎi xiǎo zhǐfēngchē jiù xiàng yì duǒ zhuàndòng de cǎihónghuā!',
    exampleVi: 'Chạy ngược chiều gió xuân, chiếc chong chóng giấy bảy màu trên tay xoay tít tựa bông hoa cầu vồng!',
    usageNote: '💡 Cả chong chóng đồ chơi lẫn cối xay gió / tua-bin điện gió khổng lồ đều dùng chữ 风车 (Xe gió)!'
  }),
  mkEnc({
    id: 'zh-sp2-01', hanzi: '哨子', traditional: '哨子', pinyin: 'shàozi', tone: 'Thanh 4 + Nhẹ',
    hanViet: 'TIÊU TỬ', viPhonetic: 'Sao-chư', meaning: 'cái còi trọng tài', hsk: 5,
    topic: 'Hành Động & Thể Thao (动作与运动)', radical: '口 (Miệng thổi vang 哨!)', measureWord: '个 / 支 • 体育老师胸前闪亮的裁判哨子',
    vocabId: 'vocab-ENC-U16-W15', enWord: 'whistle', emoji: '📯',
    exampleZh: '裁判员老师吹响银色哨子，宣布小小足球赛正式开始啦！',
    examplePinyin: 'Cáipànyuán lǎoshī chuīxiǎng yínsè shàozi, xuānbù xiǎoxiǎo zúqiúsài zhèngshì kāishǐ la!',
    exampleVi: 'Thầy trọng tài thổi vang chiếc còi bạc báo hiệu trận đấu bóng đá nhí chính thức bắt đầu!',
    usageNote: '💡 Động từ "Thổi còi" = 吹哨 (chuīshào) hoặc 吹口哨 (huýt sáo bằng miệng)!'
  }),

  // ── 6. WORLD LANDMARKS & ARCHITECTURE WONDERS (6 3D ICONS) ──
  mkEnc({
    id: 'zh-lm-01', hanzi: '金字塔', traditional: '金字塔', pinyin: 'Jīnzìtǎ', tone: 'Thanh 1 + Thanh 4 + Thanh 3',
    hanViet: 'KIM TỰ THÁP', viPhonetic: 'Chin-chư-thả', meaning: 'kim tự tháp Ai Cập (pyramid)', hsk: 4,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '金 (Hình tam giác chóp chữ 金!) + 字 + 土 + 塔 (Tháp)', measureWord: '座 • 历经四千五百年的埃及胡夫金字塔',
    vocabId: 'vocab-ENC-U19-W02', enWord: 'pyramid', emoji: '🏜️',
    exampleZh: '埃及的金字塔从侧面看正好像汉字“金”字的三角形轮廓，因此得名！',
    examplePinyin: 'Āijí de Jīnzìtǎ cóng cèmiàn kàn zhènghǎo xiàng Hànzì “Jīn” zì de sānjiǎoxíng lúnkuò, yīncǐ démíng!',
    exampleVi: 'Kim tự tháp Ai Cập nhìn nghiêng có hình chóp tam giác giống hệt chữ Hán "金" (Kim), vì thế mà có tên Kim Tự Tháp!',
    usageNote: '💡 TIẾT LỘ CỰC HAY: Tiếng Việt gọi "Kim Tự Tháp" chính là dịch nguyên văn Hán Việt từ 金 ("Chữ Kim" 金) + 字 (Chữ) + 塔 (Ngọn tháp) = Ngọn tháp có hình dáng giống chữ Kim!'
  }),
  mkEnc({
    id: 'zh-lm-02', hanzi: '灯塔', traditional: '燈塔', pinyin: 'dēngtǎ', tone: 'Thanh 1 + Thanh 3',
    hanViet: 'ĐĂNG THÁP', viPhonetic: 'Tâng-thả', meaning: 'ngọn hải đăng soi đường biển', hsk: 5,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '灯 (Ngọn đèn sáng) + 土 (Tháp cao xây bằng đá 塔)', measureWord: '座 • 黑夜海面上闪烁指路的红白相间大灯塔',
    vocabId: 'vocab-ENC-U19-W03', enWord: 'lighthouse', emoji: '🗼',
    exampleZh: '暴风雨的黑夜里，悬崖上的灯塔射出明亮光束引导船员安全回港！',
    examplePinyin: 'Bàofēngyǔ de hēiyè lǐ, xuányá shàng de dēngtǎ shèchū míngliàng guāngshù yǐndǎo chuányuán ānquán huígǎng!',
    exampleVi: 'Trong đêm mưa bão tối mịt, ngọn hải đăng trên vách đá rọi luồng sáng dẫn tàu thuyền bình an về cảng!',
    usageNote: '💡 Đảo thứ tự chữ 灯 + 塔: Hải đăng = 灯塔 (Tháp đèn)! Đảo thành 水塔 = Tháp nước, 铁塔 = Tháp sắt (埃菲尔铁塔).'
  }),
  mkEnc({
    id: 'zh-lm-03', hanzi: '宝塔', traditional: '寶塔', pinyin: 'bǎotǎ', tone: 'Thanh 3 + Thanh 3 → báo-tǎ',
    hanViet: 'BẢO THÁP', viPhonetic: 'Páo-thả', meaning: 'ngôi chùa tháp nhiều tầng cổ kính (pagoda)', hsk: 5,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '宝 (Quý báu) + 塔 (Tháp đá nhiều mái)', measureWord: '座 • 屋檐挂着铜铃的古典多级宝塔',
    vocabId: 'vocab-ENC-U19-W09', enWord: 'pagoda', emoji: '🏯',
    exampleZh: '古老的山顶宝塔每一层飞翘的屋檐角上都挂着风吹叮当响的小铜铃！',
    examplePinyin: 'Gǔlǎo de shāndǐng bǎotǎ měi yì céng fēiqiào de wūyán jiǎo shàng dōu guà zhe fēng chuī dīngdāng xiǎng de xiǎo tónglíng!',
    exampleVi: 'Ngôi bảo tháp cổ trên đỉnh núi có mái cong vút treo những chiếc chuông đồng kêu leng keng theo gió!',
    usageNote: '💡 Việt Nam có Chùa Một Cột (独柱寺 Dúzhùsì) và Bảo Tháp Thiên Mụ (天姥宝塔 Tiānmǔ Bǎotǎ) cực nổi tiếng!'
  }),
  mkEnc({
    id: 'zh-lm-10', hanzi: '风车', traditional: '風車', pinyin: 'fēngchē', tone: 'Thanh 1 + Thanh 1',
    hanViet: 'PHONG XA', viPhonetic: 'Phâng-chưa', meaning: 'cối xay gió (windmill)', hsk: 4,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '风 (Phong - Gió) + 车 (Bánh xe chuyển động)', measureWord: '座 • 矗立在荷兰郁金香田间的古老木风车',
    vocabId: 'vocab-ENC-U19-W10', enWord: 'windmill', emoji: '🌬️',
    exampleZh: '荷兰田野里巨大的传统大风车随风旋转，可以磨麦粉也能帮低洼农田排水！',
    examplePinyin: 'Hélán tiányě lǐ jùdà de chuántǒng dà fēngchē suífēng xuánzhuǎn, kěyǐ mó màifěn yě néng bāng nóngtián páishuǐ!',
    exampleVi: 'Những chiếc cối xay gió truyền thống khổng lồ ở Hà Lan xoay theo gió giúp xay bột mì và thoát nước đồng ruộng!',
    usageNote: '💡 Tuabin điện gió khổng lồ đời mới tiếng Trung là 风力发电机 (Máy phát điện sức gió)!'
  }),
  mkEnc({
    id: 'zh-lm-13', hanzi: '高架渠 / 渡槽', traditional: '高架渠 / 渡槽', pinyin: 'gāojiàqú / dùcáo', tone: 'Thanh 1 + Thanh 4 + Thanh 2',
    hanViet: 'CAO GIÁ CỪ / ĐỘ TÀO', viPhonetic: 'Cao-chia-chúy', meaning: 'cầu dẫn nước cổ đại (aqueduct)', hsk: 6,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '高 (Cao) + 架 (Bắc cầu giàn) + 氵(Kênh dẫn nước 渠!)', measureWord: '座 • 两千年前古罗马修建的多层石拱高架渡槽',
    vocabId: 'vocab-ENC-U19-W13', enWord: 'aqueduct', emoji: '🌉',
    exampleZh: '古罗马工程师设计的石拱高架渠不用水泵，靠微小斜坡就能把山泉引进城市！',
    examplePinyin: 'Gǔ Luómǎ gōngchéngshī shèjì de shígǒng gāojiàqú búyòng shuǐbèng, kào wēixiǎo xiépō jiù néng bǎ shānquán yǐnjìn chéngshì!',
    exampleVi: 'Cầu dẫn nước vòm đá do kỹ sư La Mã thiết kế chẳng cần máy bơm, chỉ dựa độ dốc nhẹ dẫn nước núi vào thành phố!',
    usageNote: '💡 Tên ghép cực rõ cơ chế: 高架 (Bắc giàn trên cao) + 渠 (Máng kênh dẫn nước có bộ Thủy 氵)!'
  }),
  mkEnc({
    id: 'zh-lm-15', hanzi: '钟楼', traditional: '鐘樓', pinyin: 'zhōnglóu', tone: 'Thanh 1 + Thanh 2',
    hanViet: 'CHUNG LÂU', viPhonetic: 'Chung-lấu', meaning: 'tháp đồng hồ chuông ngân (clock tower)', hsk: 5,
    topic: 'Kỳ Quan & Địa Lý Thế Giới (世界奇观与地理)', radical: '钟 (Chuông đồng/Đồng hồ) + 木 (Tòa lầu cao 楼!)', measureWord: '座 • 伦敦泰晤士河畔著名的大本钟钟楼',
    vocabId: 'vocab-ENC-U19-W15', enWord: 'clock tower', emoji: '🕰️',
    exampleZh: '广场中央古老的大钟楼整点敲响浑厚悦耳的钟声，回荡在城市上空。',
    examplePinyin: 'Guǎngchǎng zhōngyāng gǔlǎo de dà zhōnglóu zhěngdiǎn qiāoxiǎng húnhòu yuè’ěr de zhōngshēng.',
    exampleVi: 'Tháp đồng hồ cổ giữa quảng trường rung chuông trầm ấm đúng giờ vang vọng khắp thành phố.',
    usageNote: '💡 Tháp Big Ben London gọi thân mật là 大本钟 (Dàběnzhōng)! Phân biệt: 钟楼 (Tháp đồng hồ/Tháp chuông) ⇄ 鼓楼 (Lầu trống - như Cổ Lầu Bắc Kinh)!'
  }),

  // ── 7. GLOBAL VEHICLES & TRANSPORTATION SPOTLIGHT (USING APP EMOJI ICONS!) ──
  ...[
    ['zh-gv-01', '公交车 / 公共汽车', 'gōngjiāochē', 'Thanh 1 + Thanh 1 + Thanh 1', 'CÔNG GIAO XA', 'Cung-cheo-chưa', 'xe buýt công cộng', 1, '公交 (Công cộng) + 车 (Xe)', '辆', 'vocab-L2-U05-W143', 'bus', '🚌', '每天早上我坐环保绿色的电动公交车去学校。', 'Měitiān zǎoshang wǒ zuò huánbǎo lǜsè de diàndòng gōngjiāochē qù xuéxiào.', 'Mỗi sáng mình đi xe buýt điện xanh bảo vệ môi trường tới trường.', '💡 Ở khẩu ngữ Bắc Kinh hay gọi 公共汽车; khắp Trung Quốc nói tắt siêu gọn là 公交车!'],
    ['zh-gv-02', '自行车 / 单车', 'zìxíngchē', 'Thanh 4 + Thanh 2 + Thanh 1', 'TỰ HÀNH XA', 'Chư-xíng-chưa', 'xe đạp', 2, '自 (Tự mình) + 行 (Đi) + 车 (Xe)', '辆 • 骑自行车 (đi xe đạp)', 'vocab-L2-U05-W141', 'bicycle', '🚲', '学会骑两轮自行车不靠辅助轮真是太有成就感了！', 'Xuéhuì qí liǎnglún zìxíngchē búkào fǔzhùlún zhēnshì tài yǒu chéngjiùgǎn le!', 'Tập đi xe đạp hai bánh mà không cần bánh phụ thật sự tự hào quá đi!', '💡 Động từ "cưỡi/lái" xe 2 bánh hoặc ngựa dùng 骑 (qí); lái ô tô 4 bánh dùng 开 (kāi)!'],
    ['zh-gv-03', '摩托车', 'mótuōchē', 'Thanh 2 + Thanh 1 + Thanh 1', 'MA THÁC XA', 'Múa-thua-chưa', 'xe máy / mô tô', 3, '摩托 (Phiên âm Motor) + 车 (Xe)', '辆', 'vocab-L2-U05-W142', 'motorbike', '🏍️', '在越南河内和西贡街头，轻便的摩托车是日常出行主力。', 'Zài Yuènán Hénèi hé Xīgòng jiētóu, qīngbiàn de mótuōchē shì rìcháng chūxíng zhǔlì.', 'Trên đường phố Hà Nội và Sài Gòn, xe máy linh hoạt là phương tiện di chuyển chính hằng ngày.', '💡 Phiên âm trực tiếp "Motor" → 摩托 + 车!'],
    ['zh-gv-04', '飞机', 'fēijī', 'Thanh 1 + Thanh 1', 'PHI CƠ', 'Phây-chi', 'máy bay', 1, '飞 (Bay lên) + 机 (Máy móc)', '架 (jià - lượng từ máy bay!)', 'vocab-L2-U05-W144', 'plane', '✈️', '白色的银翼大飞机呼啸着穿过云海飞向美丽的海岛！', 'Báisè de yínyì dà fēijī hūxiào zhe chuānguò yúnhǎi fēixiàng měilì de hǎidǎo!', 'Chiếc máy bay lớn cánh bạc lướt qua biển mây bay tới hòn đảo xinh đẹp!', '💡 Hán Việt "PHI CƠ"! Sân bay = 飞机场 (hoặc 机场); Vé máy bay = 机票! Lượng từ máy bay BẮT BUỘC dùng 架 (yí jià fēijī)!'],
    ['zh-gv-05', '船 / 轮船', 'chuán / lúnchuán', 'Thanh 2', 'THUYỀN / LUÂN THUYỀN', 'Choán', 'con thuyền / tàu thủy', 2, '舟 (Con thuyền cổ) + 沿 (Trôi dọc)', '条 (thuyền nhỏ) / 艘 (tàu lớn)', 'vocab-L2-U05-W145', 'boat', '⛵', '周末我们在下龙湾坐上木船，穿梭在翡翠海面和喀斯特石峰之间！', 'Zhōumò wǒmen zài Xiàlóngwān zuòshàng mùchuán, chuānsuō zài fěicuì hǎimiàn hé shífēng zhījiān!', 'Cuối tuần nhà mình đi thuyền gỗ trên Vịnh Hạ Long lướt giữa làn nước ngọc và đỉnh đá vôi!', '💡 Bộ 舟 (Thuyền gỗ) nằm bên trái — gặp khắp cả hàng hải!'],
    ['zh-gv-06', '出租车 / 的士', 'chūzūchē', 'Thanh 1 + Thanh 1 + Thanh 1', 'XUẤT TÔ XA', 'Chu-chu-chưa', 'xe taxi', 1, '出 (Ra) + 租 (Cho thuê) + 车 (Xe)', '辆 • 打车 (bắt xe taxi)', 'vocab-L2-U05-W146', 'taxi', '🚕', '如果赶时间或者下雨了，我们可以伸手叫一辆明亮的出租车。', 'Rúguǒ gǎn shíjiān huòzhě xiàyǔ le, wǒmen kěyǐ shēnshǒu jiào yí liàng míngliàng de chūzūchē.', 'Nếu vội giờ hoặc trời mưa, chúng mình có thể vẫy gọi một chiếc xe taxi sáng bóng.', '💡 Ở miền Nam & Hong Kong gọi phiên âm từ Taxi là 的士 (dīshì), nên "bắt taxi" khắp Trung Quốc hay nói 打的 (dǎdī) hoặc 打车!'],
    ['zh-gv-07', '卡车 / 货车', 'kǎchē / huòchē', 'Thanh 3 + Thanh 1', 'TẠP XA / HÓA XA', 'Khả-chưa / Hua-chưa', 'xe tải chở hàng', 3, '卡 (Phiên âm Car) / 货 (Hàng hóa) + 车', '辆', 'vocab-L2-U05-W147', 'truck', '🚚', '重型卡车翻山越岭把新鲜水果和家具送到全国各地超市！', 'Zhòngxíng kǎchē fānshān-yuèlǐng bǎ xīnxiān shuǐguǒ hé jiājù sòngdào quánguó gèdì chāoshì!', 'Xe tải hạng nặng băng núi vượt đèo chở trái cây tươi và nội thất tới các siêu thị khắp cả nước!', '💡 货车 thiên về nghĩa "xe chở hàng hóa", 卡车 xuất phát từ phiên âm "Car/Truck"!'],
    ['zh-gv-08', '直升机', 'zhíshēngjī', 'Thanh 2 + Thanh 1 + Thanh 1', 'TRỰC THĂNG CƠ', 'Chứ-sâng-chi', 'máy bay trực thăng', 4, '直 (Thẳng đứng) + 升 (Bay lên) + 机 (Máy bay)', '架', 'vocab-ENC-U09-W01', 'helicopter', '🚁', '救援直升机轰隆隆旋转螺旋桨直接飞上雪山救出迷路的登山者！', 'Jiùyuán zhíshēngjī hōnglōnglōng xuánzhuǎn luóxuánjiǎng zhíjiē fēishàng xuěshān jiùchū mílù de dēngshānzhě!', 'Trực thăng cứu hộ quay tít cánh quạt bay thẳng lên núi tuyết giải cứu người leo núi đi lạc!', '💡 Tiếng Việt dùng nguyên Hán Việt: 直 (Trực = thẳng) + 升 (Thăng = bay lên) + 机 (Cơ = máy bay)!'],
    ['zh-gv-09', '拖拉机', 'tuōlājī', 'Thanh 1 + Thanh 1 + Thanh 1', 'THA LẠP CƠ', 'Thua-la-chi', 'máy cày / máy kéo nông nghiệp', 4, '拖 + 拉 (Kéo lôi mạnh) + 机 (Máy)', '台 / 辆', 'vocab-ENC-U09-W03', 'tractor', '🚜', '大轮子的红色拖拉机轰隆隆地翻耕松软黑土地准备种春麦！', 'Dà lúnzi de hóngsè tuōlājī hōnglōnglōng de fāngēng sōngruǎn hēitǔdì zhǔnbèi zhòng chūnmài!',
    'Chiếc máy kéo bánh lớn màu đỏ xình xịch cày tơi mảnh đất màu mỡ chuẩn bị gieo hạt lúa mì xuân!', '💡 Phiên âm chuẩn từ tiếng Nga "Traktor" + dịch nghĩa 拖拉 ("Lôi kéo mạnh" — bộ 扌)!'],
    ['zh-gv-10', '消防车', 'xiāofángchē', 'Thanh 1 + Thanh 2 + Thanh 1', 'TIÊU PHÒNG XA', 'Xeo-pháng-chưa', 'xe cứu hỏa (phòng cháy)', 4, '消 (Dập tắt 氵) + 防 (Phòng ngừa) + 车', '辆', 'vocab-ENC-U09-W06', 'fire truck', '🚒', '一接到火警铃声，拉着警笛的鲜红消防车就立刻飞奔出发救援！', 'Yì jiēdào huǒjǐng língshēng, lā zhe jǐngdí de xiānhóng xiāofángchē jiù lìkè fēibēn chūfā jiùyuán!', 'Vừa nhận chuông báo cháy, xe cứu hỏa đỏ rực hú còi lập tức lao nhanh tới cứu nạn!', '💡 消防 (Phòng cháy chữa cháy)! Lính cứu hỏa = 消防员 (xiāofángyuán)!'],
    ['zh-gv-11', '救护车', 'jiùhùchē', 'Thanh 4 + Thanh 4 + Thanh 1', 'CỨU HỘ XA', 'Chiêu-hu-chưa', 'xe cứu thương', 4, '救 (Cứu giúp) + 护 (Chăm sóc 扌) + 车', '辆', 'vocab-ENC-U09-W07', 'ambulance', '🚑', '其他车辆听到救护车的警笛声，立刻靠边让出一条安全生命通道！', 'Qítā chēliàng tīngdào jiùhùchē de jǐngdíshēng, lìkè kàobiān ràngchū yì tiáo ānquán shēngmìng tōngdào!', 'Các xe khác nghe tiếng còi xe cứu thương lập tức tấp vào lề nhường làn đường sinh mạng an toàn!', '💡 Cứu trợ + Chăm sóc y tế = 救护车!'],
    ['zh-gv-12', '警车', 'jǐngchē', 'Thanh 3 + Thanh 1', 'CẢNH XA', 'Chỉng-chưa', 'xe cảnh sát', 3, '警 (Cảnh giác lời nói 讠+ 敬) + 车', '辆', 'vocab-ENC-U09-W08', 'police car', '🚓', '警车顶部闪烁着红蓝双色警灯，昼夜守护城市街道平安！', 'Jǐngchē dǐngbù shǎnshuò zhe hónglán shuāngsè jǐngdēng, zhòuyè shǒuhù chéngshì jiēdào píng’ān!', 'Đèn tuần tra đỏ xanh nhấp nháy trên nóc xe cảnh sát ngày đêm bảo vệ bình yên phố phường!', '💡 Chú ý: 警察 (jǐngchá) = chú cảnh sát; 警车 = xe cảnh sát; 报警 = gọi báo cảnh sát (số 110 ở Trung Quốc, 113 ở Việt Nam)!'],
    ['zh-gv-13', '游轮 / 邮轮', 'yóulún', 'Thanh 2 + Thanh 2', 'DU LUÂN', 'Yấu-luấn', 'du thuyền khổng lồ (cruise ship)', 4, '游 (Du ngoạn) + 车/轮 (Bánh chân vịt tàu lớn)', '艘', 'vocab-ENC-U09-W11', 'cruise ship', '🛳️', '这艘像水上大城堡一样的豪华游轮上居然有游泳池、电影院和滑水道！', 'Zhè sōu xiàng shuǐshàng dà chéngbǎo yíyàng de háohuá yóulún shàng jūrán yǒu yóuyǒngchí, diànyǐngyuàn hé huáshuǐdào!', 'Con tàu du lịch sang trọng như lâu đài trên biển này lại có cả bể bơi, rạp chiếu phim và máng trượt nước!', '💡 Siêu tàu khách hiện đại gọi 邮轮 (truyền thống bắt nguồn tàu chở thư bưu chính cao cấp) hoặc 游轮 (du ngoạn)!'],
    ['zh-gv-14', '高速列车 / 动车 / 高铁', 'gāotiě / dòngchē', 'Thanh 1 + Thanh 3', 'CAO THIẾT / ĐỘNG XA', 'Cao-thiể', 'tàu cao tốc siêu tốc (bullet train)', 3, '高 (Cao tốc độ) + 铁 (Đường sắt thép)', '列 • 坐高铁旅行又稳又快！', 'vocab-ENC-U09-W12', 'bullet train', '🚅', '每小时跑三百五十公里的子弹头高铁上，硬币竖在窗台居然一动不倒！', 'Měi xiǎoshí pǎo sānbǎi wǔshí gōnglǐ de zǐdàntóu gāotiě shàng, yìngbì shù zài chuāngtái jūrán yídòng bùdǎo!', 'Trên tàu cao tốc đầu đạn lao 350 km/h, đồng xu dựng đứng bên bệ cửa sổ đứng im chẳng hề đổ!', '💡 高铁 (Cao Thiết = Đường sắt cao tốc) là từ khóa HSK mới cực kỳ thông dụng tại Trung Quốc ngày nay!'],
    ['zh-gv-15', '滑板', 'huábǎn', 'Thanh 2 + Thanh 3', 'HOẠT BẢN', 'Hoá-pản', 'ván trượt đường phố (skateboard)', 4, '氵+ 滑 (Trơn trượt 滑) + 板 (Tấm ván gỗ)', '块 • 练习平衡技巧的酷炫滑板', 'vocab-ENC-U09-W14', 'skateboard', '🛹', '戴好护膝和头盔，小哥哥踩着彩绘滑板在公园滑道优美转了个弯！', 'Dàihǎo hùxī hé tóukuī, xiǎo gēge cǎi zhe cǎihuì huábǎn zài gōngyuán huádào yōuměi zhuǎn le gè wān!', 'Đội mũ bảo hiểm và bọc gối đầy đủ, anh bạn nhỏ đứng trên ván trượt vẽ màu lượn vòng đẹp mắt ở công viên!', '💡 Trượt tuyết là 滑雪 (Hoạt tuyết), trượt băng là 滑冰 (Hoạt băng), trượt ván là 滑板 (Hoạt bản)!'],
    ['zh-gv-16', '缆车', 'lǎnchē', 'Thanh 3 + Thanh 1', 'LÃM XA', 'Lản-chưa', 'cáp treo ngắm cảnh (cable car)', 5, '纟(Dây cáp thép thừng 缆!) + 车 (Cabin xe)', '辆 / 部', 'vocab-ENC-U09-W15', 'cable car', '🚡', '坐着全透明玻璃地板的高山缆车穿过云雾，仿佛漫步在森林树梢上！', 'Zuò zhe quán tòumíng bōli dìbǎn de gāoshān lǎnchē chuānguò yúnwù, fǎngfú mànbù zài sēnlín shùshāo shàng!', 'Ngồi trong cabin cáp treo đáy kính trong suốt xuyên qua biển mây cứ ngỡ bước dạo trên ngọn cây rừng!', '💡 Chiết tự thẳng: 缆 (Bộ Mịch 纟= Sợi dây cáp lớn) + 车 (Xe cabin)!'],
    ['zh-gv-17', '地铁', 'dìtiě', 'Thanh 4 + Thanh 3', 'ĐỊA THIẾT', 'Ti-thiể', 'tàu điện ngầm (subway)', 2, '地 (Dưới lòng đất) + 铁 (Đường sắt)', '列 / 线 • 坐地铁去市中心又快又不堵车', 'vocab-ENC-U09-W16', 'subway', '🚇', '上海和北京拥有像地下蜘蛛网一样四通八达的现代地铁系统！', 'Shànghǎi hé Běijīng yōngyǒu xiàng dìxià zhīzhūwǎng yíyàng sìtōng-bādá de xiàndài dìtiě xìtǒng!', 'Thượng Hải và Bắc Kinh sở hữu mạng lưới tàu điện ngầm hiện đại chằng chịt nối thông khắp nơi dưới lòng đất!', '💡 Rút gọn của 地下铁路 ("Đường sắt dưới đất" = Địa Thiết)!'],
    ['zh-gv-18', '有轨电车', 'yǒuguǐ diànchē', 'Thanh 3 + Thanh 3 + Thanh 4 + Thanh 1', 'HỮU QUỸ ĐIỆN XA', 'Yểu-cuẩy tiên-chưa', 'xe điện mặt đất chạy ray (tram)', 5, '轨 (Đường ray) + 电 (Điện) + 车 (Xe)', '辆', 'vocab-ENC-U09-W17', 'tram', '🚋', '叮铃铃！金黄色的复古有轨电车沿街心轨道穿过墨尔本和里斯本老街！', 'Dīnglínglíng! Jīnhuángsè de fùgǔ yǒuguǐ diànchē yán jiēxīn guǐdào chuānguò Mò’ěrběn hé Lǐsīběn lǎojiē!', 'Leng keng! Xe điện cổ màu vàng chạy dọc đường ray giữa phố đi qua những góc phố cổ Melbourne và Lisbon!', '💡 Phân biệt siêu rõ ràng: 有轨电车 = Xe điện có ray (Tram) ⇄ 无轨电车 = Xe buýt điện dây treo không ray (Trolleybus)!'],
    ['zh-gv-19', '单轨列车', 'dānguǐ lièchē', 'Thanh 1 + Thanh 3 + Thanh 4 + Thanh 1', 'ĐƠN QUỸ LIỆT XA', 'Tan-cuẩy liê-chưa', 'tàu một ray trên cao (monorail)', 6, '单 (Một duy nhất) + 轨 (Ray) + 列车 (Đoàn tàu)', '列', 'vocab-ENC-U09-W18', 'monorail', '🚝', '重庆和东京都有穿楼而过或横跨海湾的未来感单轨列车！', 'Chóngqìng hé Dōngjīng dōu yǒu chuānlóu érguò huò héngkuà hǎiwān de wèiláigǎn dānguǐ lièchē!', 'Trùng Khánh và Tokyo đều có những đoàn tàu một ray siêu ngầu xuyên tòa nhà hoặc bắc qua vịnh biển!', '💡 单 (Mono/Một) + 轨 (Rail/Ray)!'],
    ['zh-gv-20', '磁悬浮列车', 'cíxuánfú lièchē', 'Thanh 2 + Thanh 2 + Thanh 2 + Thanh 4 + Thanh 1', 'TỪ HUYỀN PHÙ LIỆT XA', 'Chứ-xuén-phú liê-chưa', 'tàu đệm từ siêu tốc (maglev)', 6, '磁 (Nam châm từ trường) + 悬浮 (Lơ lửng không chạm) + 列车', '列', 'vocab-ENC-U09-W19', 'maglev train', '🚅', '靠强力电磁铁排斥作用悬浮空中的磁悬浮列车没有任何车轮摩擦噪音！', 'Kào qiánglì diàncítiě páichì zuòyòng xuánfú kōngzhōng de cíxuánfú lièchē méiyǒu rènhé chēlún mócā zàoyīn!',
    'Tàu đệm từ lơ lửng nhờ lực đẩy nam châm điện mạnh mẽ chẳng hề có tiếng ồn ma sát bánh xe!', '💡 Thuật ngữ vật lý cực đỉnh: 磁 (Từ trường) + 悬 (Treo) + 浮 (Nổi lơ lửng)!'],
    ['zh-gv-21', '双层巴士', 'shuāngcéng bāshì', 'Thanh 1 + Thanh 2 + Thanh 1 + Thanh 4', 'SONG TẦNG BA SĨ', 'Soang-chấng pa-sư', 'xe buýt hai tầng (London/Hong Kong)', 4, '双 (Đôi hai) + 层 (Tầng) + 巴士 (Bus)', '辆', 'vocab-ENC-U09-W23', 'double decker bus', '🚌', '伦敦红色的经典双层巴士上层前排座位是观光城市风景的最佳位置！', 'Lúndūn hóngsè de jīngdiǎn shuāngcéng bāshì shàngcéng qiánpái zuòwèi shì guānguāng chéngshì fēngjǐng de zuì jiā wèizhi!', 'Hàng ghế đầu tầng hai chiếc xe buýt hai tầng đỏ ở London là vị trí ngắm phố phường đẹp nhất!', '💡 Phiên âm chuẩn Hồng Kông/Quốc tế của "Bus" là 巴士 (Bāshì)!'],
    ['zh-gv-22', '校车', 'xiàochē', 'Thanh 4 + Thanh 1', 'HIỆU XA', 'Xeo-chưa', 'xe buýt đưa đón học sinh (school bus)', 3, '校 (Trường học 学校) + 车 (Xe)', '辆', 'vocab-ENC-U09-W24', 'school bus', '🚌', '每天早晨醒目的亮黄色校车会亮起红色停车牌安全接送每一位学生！', 'Měitiān zǎochen xǐngmù de liànghuángsè xiàochē huì liàngqǐ hóngsè tíngchēpái ānquán jiēsòng měi yí wèi xuésheng!', 'Mỗi sáng chiếc xe buýt trường học màu vàng rực bật biển dừng đỏ đón đưa từng em học sinh an toàn!', '💡 Cực kỳ dễ ghép: 学校 (Trường học) + 车 = 校车!'],
    ['zh-gv-23', '房车 / 露营车', 'fángchē / lùyíngchē', 'Thanh 2 + Thanh 1', 'PHÒNG XA / LỘ DOANH XA', 'Pháng-chưa', 'xe nhà di động dã ngoại (camper van/RV)', 5, '房 (Ngôi nhà) + 车 (Xe lăn bánh)', '辆', 'vocab-ENC-U09-W30', 'camper van', '🚐', '房车里面居然自带折叠小床、迷你厨房和淋浴间，就像把整个家开去大自然！', 'Fángchē lǐmiàn jūrán zìdài zhédié xiǎochuáng, mínǐ chúfáng hé línyùjiān, jiù xiàng bǎ zhěnggè jiā kāiqù dàzìrán!', 'Bên trong xe nhà di động có sẵn giường gấp, bếp tí hon và phòng tắm như mang cả ngôi nhà đi thiên nhiên!', '💡 Nghĩa đen 2 chữ cực dễ thương: "Ngôi nhà có bánh xe" (房车)!'],
    ['zh-gv-24', '皮卡车', 'píkǎchē', 'Thanh 2 + Thanh 3 + Thanh 1', 'BÌ TẠP XA', 'Phí-khả-chưa', 'xe bán tải thùng hở (pickup truck)', 5, '皮卡 (Phiên âm Pickup!) + 车', '辆', 'vocab-ENC-U09-W31', 'pickup truck', '🛻', '动力强劲的四驱皮卡车既能舒适载人，后车斗又能装满满的大南瓜！', 'Dònglì qiángjìng de sìqū píkǎchē jì néng shūshì zàirén, hòuchēdǒu yòu néng zhuāng mǎnmǎn de dà nánguā!', 'Chiếc xe bán tải 4 bánh khỏe khoắn vừa chở người êm ái vừa chất đầy bí ngô lớn ở thùng sau!', '💡 Phiên âm chuẩn từ tiếng Anh "Pickup" (皮卡) + 车!'],
    ['zh-gv-25', '自卸卡车 / 翻斗车', 'zìxiè kǎchē / fāndǒuchē', 'Thanh 4 + Thanh 4 + Thanh 3 + Thanh 1', 'TỰ TÁ TẠP XA', 'Chư-xê khả-chưa', 'xe tải ben tự đổ đất đá (dump truck)', 6, '自 (Tự động) + 卸 (Trút dỡ xuống) + 卡车', '辆', 'vocab-ENC-U09-W33', 'dump truck', '🚚', '液压柱升起翻斗，自卸卡车咔嚓几秒就把几十吨黄金沙土倒在工程工地！', 'Yèyāzhù shēngqǐ fāndǒu, zìxiè kǎchē kāchā jǐ miǎo jiù bǎ jǐshí dūn huángjīn shātǔ dào zài gōngdì!', 'Trụ thủy lực nâng thùng xe, xe ben tự đổ chỉ vài giây trút cả chục tấn cát vàng xuống công trường!', '💡 Chú ý: Tự động dỡ đổ = 自卸 (tự tá) hoặc 翻斗 (lật gầu thùng)!'],
    ['zh-gv-26', '搅拌车 / 水泥搅拌车', 'jiǎobànchē', 'Thanh 3 + Thanh 4 + Thanh 1', 'GIẢO BẠN XA', 'Chẻo-pan-chưa', 'xe bồn trộn bê tông (cement mixer)', 5, '搅拌 (Khuấy trộn xoay đều) + 车', '辆', 'vocab-ENC-U09-W36', 'cement mixer', '🚚', '后面装着大圆滚筒的搅拌车必须不停转动，才不会让水泥半路凝固变硬！', 'Hòumiàn zhuāng zhe dà yuángǔntǒng de jiǎobànchē bìxū bùtíng zhuàndòng, cái búhuì ràng shuǐní bànlù nínggù biànyìng!', 'Chiếc xe bồn mang thùng tròn lớn phía sau phải quay không ngừng để xi-măng không bị đông cứng giữa đường!', '💡 搅拌 (khuấy trộn) dùng chung cả cho làm bánh lẫn xe bê tông!'],
    ['zh-gv-27', '叉车', 'chāchē', 'Thanh 1 + Thanh 1', 'XOA XA', 'Cha-chưa', 'xe nâng hàng hai càng (forklift)', 5, '叉 (Cái nĩa / hai càng xiên 叉!) + 车', '辆 / 台', 'vocab-ENC-U09-W38', 'forklift', '🏗️', '灵活的仓库叉车用两根钢铁长叉像使筷子一样把重货箱轻松举上高层货架！', 'Línghuó de cāngkù chāchē yòng liǎng gēn gāngtiě chángchā xiàng shǐ kuàizi yíyàng bǎ zhòng huòxiāng jǔshàng gāocéng huòjià!', 'Chiếc xe nâng nhà kho nhanh nhẹn dùng hai càng thép tựa đôi đũa nhấc bổng thùng hàng nặng lên kệ cao!', '💡 Hình chữ 叉 giống hai ngạnh đan chéo xiên vào kiện gỗ (Fork = 叉)!'],
    ['zh-gv-28', '联合收割机', 'liánhé shōugējī', 'Thanh 2 + Thanh 2 + Thanh 1 + Thanh 1 + Thanh 1', 'LIÊN HỢP THU CÁT CƠ', 'Liên-hớ sâu-cơ-chi', 'máy gặt đập liên hợp (combine harvester)', 6, '联合 (Kết hợp) + 收 (Thu) + 割 (Cắt 刂) + 机 (Máy)', '台', 'vocab-ENC-U09-W41', 'combine harvester', '🌾', '金秋麦田上，联合收割机开过之处一次性完成割麦、脱粒和清选！', 'Jīnqiū màitián shàng, liánhé shōugējī kāiguò zhīchù yícìxìng wánchéng gēmài, tuōlì hé qīngxuǎn!', 'Trên đồng lúa mì thu vàng, máy gặt đập liên hợp đi qua một lượt hoàn thành gọn ghẽ từ cắt lúa, tuốt hạt tới sàng sạch!', '💡 Rất chuẩn xác: 联合 (Liên hợp = Combine) + 收割 (Thu hoạch cắt gặt = Harvest) + 机 (Máy)!'],
    ['zh-gv-29', '赛车', 'sàichē', 'Thanh 4 + Thanh 1', 'TÁI XA', 'Xai-chưa', 'xe đua tốc độ công thức (race car)', 4, '赛 (Thi đấu) + 车 (Xe)', '辆', 'vocab-ENC-U09-W49', 'race car', '🏎️', '流线型车身紧贴地面的F1赛车在专业赛道弯道上展现惊人的空气动力学抓地力！', 'Liúxiànxíng chēshēn jǐntiē dìmiàn de F1 sàichē zài sàidào wāndào shàng zhǎnxiàn jīngrén de zhuādìlì!', 'Chiếc xe đua F1 gầm sát mặt đường phô diễn độ bám đường khí động học kinh ngạc qua từng khúc cua!', '💡 Vừa chỉ "môn đua xe" vừa chỉ chiếc "xe đua"!'],
    ['zh-gv-30', '嘟嘟车', 'dūdūchē', 'Thanh 1 + Thanh 1 + Thanh 1', 'ĐÔ ĐÔ XA', 'Tu-tu-chưa', 'xe ba bánh gắn máy Đông Nam Á (tuk tuk)', 4, '口 (Tiếng còi nổ bíp-túc-túc 嘟!) + 车', '辆', 'vocab-ENC-U09-W55', 'tuk tuk', '🛺', '去泰国旅游坐上一辆色彩斑斓、微风迎面吹来的三轮嘟嘟车别有一番乐趣！', 'Qù Tàiguó lǚyóu zuòshàng yí liàng sècǎi bānlán, wēifēng chuīlái de sānlún dūdūchē biéyǒu yì fān lèqù!', 'Đi du lịch Thái Lan ngồi chiếc xe túc túc ba bánh sặc sỡ đón làn gió mát thổi vào mặt cực kỳ thú vị!', '💡 Tên tượng thanh tiếng máy cực dễ thương của 3 bánh Đông Nam Á!'],
    ['zh-gv-31', '人力车 / 三轮车', 'rénlìchē / sānlúnchē', 'Thanh 2 + Thanh 4 + Thanh 1', 'NHÂN LỰC XA / TAM LUÂN XA', 'Rấn-li-chưa', 'xe xích lô / xe kéo (rickshaw)', 5, '人 (Người) + 力 (Sức lực) + 车 (Xe)', '辆', 'vocab-ENC-U09-W56', 'rickshaw', '🚲', '坐在古老河内老街缓缓穿行的越南人力客三轮车上就像坐在移动看台欣赏风景！', 'Zuò zài Hénèi lǎojiē huǎnhuǎn chuānxíng de Yuènán ránlì sānlúnchē shàng jiù xiàng zuò zài yídòng kàntái xīnshǎng fēngjǐng!', 'Ngồi trên chiếc xích lô ba bánh thong dong đi qua phố cổ Hà Nội hệt như ngồi trên khán đài di động ngắm phố!', '💡 Ở Việt Nam xe xích lô 3 bánh đạp phía sau thường gọi 客先死 (khách ngồi trước) hoặc 越南三轮车!'],
    ['zh-gv-32', '狗拉雪橇', 'gǒulā xuěqiāo', 'Thanh 3 + Thanh 1 + Thanh 3 + Thanh 1', 'CẨU LẠP TUYẾT KHIÊU', 'Cẩu-la xuể-cheo', 'xe trượt tuyết chó kéo Bắc Cực (dogsled)', 6, '狗 (Chó) + 拉 (Kéo 扌) + 雪 (Tuyết) + 橇 (Thanh trượt)', '副 / 辆', 'vocab-ENC-U09-W69', 'dogsled', '🛷', '在冰天雪地的北极圈，勇敢精力旺盛的哈士奇雪橇犬拉着木雪橇追逐极光！', 'Zài bīngtiān-xuědì de Běijíquān, jīnglì wàngshèng de Hāshìqí xuěqiāoquǎn lā zhe mù xuěqiāo zhuīzhú jíguāng!', 'Giữa vùng Bắc Cực băng giá, đàn chó Husky tràn năng lượng kéo chiếc xe trượt tuyết gỗ đuổi theo cực quang!', '💡 Đọc thẳng nghĩa đen: 狗 (Chó) + 拉 (Kéo) + 雪橇 (Xe trượt tuyết)!'],
    ['zh-gv-33', '贡多拉 / 凤尾船', 'Gòngduōlā / fèngwěichuán', 'Thanh 4 + Thanh 1 + Thanh 1', 'CỐNG ĐA LẠP / PHƯỢNG VĨ THUYỀN', 'Cung-tua-la', 'thuyền mũi cong Venice (gondola)', 6, '凤 (Chim phượng hoàng) + 尾 (Đuôi cong thanh thoát) + 船', '条 / 艘', 'vocab-ENC-U09-W74', 'gondola', '🛶', '意大利水城威尼斯狭长优雅的黑色贡多拉轻轻摇曳着穿过百座石拱桥！', 'Yìdàlì shuǐchéng Wēinísī xiácháng yōuyǎ de hēisè Gòngduōlā qīngqīng yáoyè zhe chuānguò bǎi zuò shígǒngqiáo!', 'Những con thuyền đen thanh mảnh Gondola ở thành phố nước Venice Ý khẽ chòng chành lướt qua trăm cây cầu đá cổ!', '💡 Tên văn học Trung Hoa gọi rất mỹ miều là 威尼斯凤尾船 ("Thuyền đuôi phượng Venice")!'],
    ['zh-gv-34', '龙舟', 'lóngzhōu', 'Thanh 2 + Thanh 1', 'LONG CHU', 'Lúng-châu', 'thuyền rồng lễ hội châu Á (dragon boat)', 4, '龙 (Con rồng thiêng) + 舟 (Thuyền)', '艘 / 条 • 端午节赛龙舟 (Đua thuyền rồng Tết Đoan Ngọ)', 'vocab-ENC-U09-W75', 'dragon boat', '🛶', '二十位水手伴着船头震撼的鼓声节奏齐刷刷挥桨，彩色龙舟劈波斩浪飞驰！', 'Èrshí wèi shuǐshǒu bàn zhe chuántóu zhènhàn de gǔshēng qíshuāshuā huījiǎng, cǎisè lóngzhōu pībō-zhǎnlàng fēichí!', 'Hai mươi tay chèo hòa nhịp trống vang dội mũi thuyền vung mái đều tăm tắp đẩy chiếc thuyền rồng rẽ sóng lao vút!', '💡 Lời chúc Hán Việt gắn liền: 端午安康, 赛龙舟!'],
    ['zh-gv-35', '皮划艇', 'píhuátǐng', 'Thanh 2 + Thanh 2 + Thanh 3', 'BÌ HOẠCH ĐĨNH', 'Phí-hoá-thỉng', 'thuyền hẹp chèo hai đầu (kayak)', 5, '皮 (Vỏ bọc da hải cẩu cổ) + 划 (Chèo) + 艇 (Xuồng nhỏ)', '艘 / 条', 'vocab-ENC-U09-W77', 'kayak', '🛶', '使用两头带桨叶的双叶桨一左一右划动，橘色皮划艇敏捷穿过海上溶洞！', 'Shǐyòng shuāngyèjiǎng yìzuǒ-yìyòu huádòng, júsè píhuátǐng mǐnjié chuānguò hǎishàng róngdòng!', 'Vung mái chèo hai đầu luân phiên trái phải, chiếc thuyền kayak màu cam thoăn thoắt lướt qua hang động biển!', '💡 Tại Thế vận hội Olympic, môn đua thuyền Kayak gọi chuẩn 100% là 皮划艇!'],
    ['zh-gv-36', '渡轮', 'dùlún', 'Thanh 4 + Thanh 2', 'ĐỘ LUÂN', 'Tu-luấn', 'phà chở người và xe qua sông/biển (ferry)', 4, '氵+ 度 (Chở sang bờ bên kia 渡) + 轮 (Tàu lớn)', '艘 / 班', 'vocab-ENC-U09-W79', 'ferry', '⛴️', '汽车和游客一起直接驶上双层甲板海港渡轮，开启开心跳岛之旅！', 'Qìchē hé yóukè yìqǐ zhíjiē shǐshàng shuāngcéng jiǎbǎn hǎigǎng dùlún, kāiqǐ kāixīn tiàodǎo zhī lǚ!', 'Ô tô và du khách cùng chạy thẳng lên boong hai tầng của chiếc phà cảng bắt đầu chuyến du ngoạn đảo vui nhộn!', '💡 Có chữ 渡 (Độ = qua sông, quen thuộc trong "độ hà/đưa đò")!'],
    ['zh-gv-37', '帆船', 'fānchuán', 'Thanh 1 + Thanh 2', 'PHÀM THUYỀN', 'Phan-choán', 'thuyền buồm căng gió (sailboat)', 4, '巾 (Tấm vải buồm 帆!) + 船 (Thuyền)', '艘 / 条', 'vocab-ENC-U09-W80', 'sailboat', '⛵', '张开雪白三角风帆的优雅帆船不用一滴汽油就能乘风破浪前行！', 'Zhāngkāi xuěbái sānjiǎo fēngfān de yōuyǎ fānchuán búyòng yì dī qìyóu jiù néng chéngfēng-pòlàng qiánxíng!', 'Con thuyền buồm thanh thoát giương cánh buồm tam giác trắng chẳng cần giọt xăng nào vẫn cưỡi gió rẽ sóng vươn khơi!', '💡 Bộ 巾 (Khăn vải) kết hợp chữ 凡 thành cánh buồm vải căng gió 帆 — chúc ai đi xa luôn nói 一帆风顺 ("Thuận buồm xuôi gió")!'],
    ['zh-gv-38', '气垫船', 'qìdiànchuán', 'Thanh 4 + Thanh 4 + Thanh 2', 'KHÍ ĐIỆM THUYỀN', 'Chi-tiên-choán', 'thủy phi thuyền đệm khí (hovercraft)', 6, '气 (Không khí) + 垫 (Tấm đệm lót 垫) + 船', '艘', 'vocab-ENC-U09-W85', 'hovercraft', '🚤', '下面吹出厚厚空气枕头的两栖气垫船在沙地、沼泽和海浪上都能自由飞行！', 'Xiàmiàn chuīchū hòuhòu kōngqì zhěntou de liǎngqī qìdiànchuán zài shādì, zhǎozé hé hǎilàng shàng dōu néng zìyóu huáxíng!', 'Tàu đệm khí lưỡng cư thổi chiếc gối không khí dày bên dưới có thể lướt tự do cả trên cát, đầm lầy lẫn sóng biển!', '💡 Dịch chính xác từng chữ: 气 (Khí) + 垫 (Đệm) + 船 (Tàu) = Tàu đệm khí!'],
    ['zh-gv-39', '水翼船', 'shuǐyìchuán', 'Thanh 3 + Thanh 4 + Thanh 2', 'THỦY DỰC THUYỀN', 'Suẩy-i-choán', 'tàu cánh ngầm bay trên nước (hydrofoil)', 6, '水 (Nước) + 翼 (Đôi cánh nâng dưới thân!) + 船', '艘', 'vocab-ENC-U09-W86', 'hydrofoil', '🚤', '高速航行时，船底下的水翼把整个水翼船船体抬离水面像海上飞机！', 'Gāosù hángxíng shí, chuándǐxià de shuǐyì bǎ zhěnggè shuǐyìchuán chuántǐ táilí shuǐmiàn xiàng hǎishàng fēijī!', 'Khi chạy tốc độ cao, đôi cánh ngầm dưới đáy nhấc bổng toàn bộ thân tàu bay khỏi mặt nước hệt máy bay biển!', '💡 Thủy (水) + Dực (翼 = Cánh) + Thuyền (船) = Tàu cánh ngầm!'],
    ['zh-gv-40', '货轮 / 集装箱船', 'huòlún', 'Thanh 4 + Thanh 2', 'HÓA LUÂN', 'Hua-luấn', 'tàu chở hàng container đại dương (cargo ship)', 5, '货 (Hàng hóa) + 轮 (Tàu lớn)', '艘', 'vocab-ENC-U09-W87', 'cargo ship', '🚢', '像移动乐高城堡的远洋货轮一次可以运送两万多个装满玩具和美食的集装箱！', 'Xiàng yídòng Lègāo chéngbǎo de yuǎnyáng huòlún yícì kěyǐ yùnsòng liǎngwàn duō gè jízhuāngxiāng!', 'Con tàu hàng viễn dương tựa lâu đài Lego di động một chuyến chở hơn 20.000 container đồ chơi và thực phẩm!', '💡 Thùng container thép dịch cực hay là 集装箱 ("Thùng tập hợp đóng gói")!'],
    ['zh-gv-41', '破冰船', 'pòbīngchuán', 'Thanh 4 + Thanh 1 + Thanh 2', 'PHÁ BĂNG THUYỀN', 'Phô-ping-choán', 'tàu phá băng Bắc Cực (icebreaker)', 6, '石+皮 (Đập phá vỡ 破!) + 冰 (Băng đá) + 船', '艘', 'vocab-ENC-U09-W90', 'icebreaker', '🧊', '坚固的橙色极地破冰船把加厚斜船头压上厚海冰，用自身重量压碎开出安全水路！', 'Jiāngù de chéngsè jídì pòbīngchuán bǎ jiāhòu xié chuántóu yāshàng hòu hǎibīng, kāichū ānquán shuǐlù!', 'Tàu phá băng vùng cực mũi vát gia cường đè thân lên tảng băng dày dùng chính trọng lượng tàu nghiền nát mở lối an toàn!', '💡 Cũng quen trong thuật ngữ tâm lý: 破冰游戏 (Trò chơi "Phá băng" làm quen buổi đầu)!'],
    ['zh-gv-42', '航空母舰', 'hángkōng mǔjiàn', 'Thanh 2 + Thanh 1 + Thanh 3 + Thanh 4', 'HÀNG KHÔNG MẪU HẠM', 'Háng-khung mủ-chen', 'tàu sân bay nổi (aircraft carrier)', 6, '航空 (Hàng không) + 母 (Mẹ đỡ) + 舟 (Chiến hạm 舰)', '艘', 'vocab-ENC-U09-W89', 'aircraft carrier', '🚢', '庞大的航空母舰就像一座会游泳的超级机场，战机直接在甲板跑道上起降！', 'Pángdà de hángkōng mǔjiàn jiù xiàng yí zuò huì yóuyǒng de chāojí jīchǎng!', 'Hàng không mẫu hạm khổng lồ tựa một sân bay biết bơi giúp máy bay cất hạ cánh ngay trên mặt boong!', '💡 Tiếng Việt "HÀNG KHÔNG MẪU HẠM" là âm Hán Việt 100% của 航空母舰!'],
    ['zh-gv-43', '水上飞机', 'shuǐshàng fēijī', 'Thanh 3 + Thanh 4 + Thanh 1 + Thanh 1', 'THỦY THƯỢNG PHI CƠ', 'Suẩy-sang phây-chi', 'thủy phi cơ cất hạ cánh mặt nước (seaplane)', 5, '水 (Nước) + 上 (Trên) + 飞机 (Máy bay)', '架', 'vocab-ENC-U09-W101', 'seaplane', '🛩️', '穿上两只大浮筒“水鞋”的小巧水上飞机可以在美丽的海湾湖面上安全起飞降落！', 'Chuānshàng liǎng zhī dà fútǒng de xiǎoqiǎo shuǐshàng fēijī kěyǐ zài hǎiwān húmiàn shàng ānquán qǐfēi jiàngluò!', 'Chiếc thủy phi cơ mang đôi phao "giày nước" nhỏ xinh có thể cất hạ cánh êm ái ngay trên mặt vịnh và hồ nước!', '💡 Nghĩa đen 4 chữ dễ hiểu: "Máy bay đáp trên mặt nước"!' ],
    ['zh-gv-44', '飞艇', 'fēitǐng', 'Thanh 1 + Thanh 3', 'PHI ĐĨNH', 'Phây-thỉng', 'khí cầu điều khiển bay (blimp)', 6, '飞 (Bay trời) + 艇 (Thân tàu thon dài)', '架 / 艘', 'vocab-ENC-U09-W104', 'blimp', '🎈', '充入安全不燃烧氦气的雪茄形银色飞艇带有方向舵，悠闲飞在体育场上空航拍！', 'Chōngrù ānquán hàiqì de xuějiāxíng yínsè fēitǐng dài yǒu fāngxiàngduò, zài tǐyùchǎng shàngkōng hángpāi!', 'Khí cầu điều khiển hình điếu xì gà bơm khí Heli an toàn có bánh lái bay ghi hình trên sân vận động!', '💡 Phân biệt: 热气球 (Khinh khí cầu tròn trôi theo gió) vs 飞艇 (Khí cầu dài có động cơ lái hướng)!'],
    ['zh-gv-45', '航天飞机', 'hángtiān fēijī', 'Thanh 2 + Thanh 1 + Thanh 1 + Thanh 1', 'HÀNG THIÊN PHI CƠ', 'Háng-thien phây-chi', 'tàu con thoi không gian (space shuttle)', 5, '航 (Du hành 舟) + 天 (Không gian vũ trụ) + 飞机 (Máy bay)', '架 / 艘', 'vocab-ENC-U09-W105', 'space shuttle', '🚀', '能像火箭一样垂直发射、又能像飞机一样滑翔降落跑道的可重复使用航天飞机太伟大了！', 'Kě chóngfù shǐyòng de hángtiān fēijī néng xiàng huǒjiàn chuízhí fāshè, yòu néng xiàng fēijī huáxiáng jiàngluò!', 'Tàu con thoi tái sử dụng vừa phóng thẳng đứng như tên lửa vừa lượn về hạ cánh đường băng như máy bay thật vĩ đại!', '💡 Hán Việt: 航天 (Du hành không gian) + 飞机 (Máy bay)!' ]
  ].map((row) => {
    if (row.length === 1) return null;
    if (typeof row === 'object' && !Array.isArray(row)) {
      return mkEnc({ ...row, pos: 'Danh từ (名词)', strokes: Array.from(row.hanzi).length * 8 });
    }
    const [id, hanzi, pinyin, tone, hanViet, viPhonetic, meaning, hsk, radical, measureWord, vocabId, enWord, emoji, ez, ep, ev, note] = row;
    return mkEnc({
      id, hanzi, traditional: toGvTrad(hanzi), pinyin, tone, hanViet, viPhonetic, meaning, hsk,
      topic: 'Giao Thông Thế Giới (全球交通)', radical, measureWord, vocabId, enWord, emoji,
      exampleZh: ez, examplePinyin: ep, exampleVi: ev, usageNote: note
    });
  })
];
