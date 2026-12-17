// Part 2: ALL 115 Color, Gemstone, Metal & Optical Phenomenon 3D-Icon Entries (HSK 2–6)
// Maps 100% of COLOR-U01 .. COLOR-U10 3D WebP icons into detailed Chinese entries!

function makeColorEntry({
  id, hanzi, traditional, pinyin, tone, hanViet, viPhonetic,
  meaning, hsk = 4, radical, vocabId, enWord, emoji = '🎨',
  exampleZh, examplePinyin, exampleVi, usageNote
}) {
  return {
    id,
    hanzi,
    traditional: traditional || hanzi,
    pinyin,
    tone,
    hanViet,
    viPhonetic,
    meaning,
    pos: 'Danh từ / Tính từ (名/形)',
    hsk,
    topic: 'Sắc Màu, Đá Quý & Quang Học (色彩与宝石)',
    strokes: Array.from(hanzi).length * 9,
    radical,
    measureWord: `种 • 这种精致的${hanzi.split('/')[0].trim()}`,
    vocabId,
    enWord,
    emoji,
    exampleZh,
    examplePinyin,
    exampleVi,
    usageNote
  };
}

export const ZH_PART2_COLORS = [
  // ── UNIT 1: REDS & PINKS (CLR-U01: 11 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-01', hanzi: '绯红色 / 深红色', traditional: '緋紅色 / 深紅色', pinyin: 'fēihóngsè / shēnhóngsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'PHI HỒNG SẮC / THÂM HỒNG', viPhonetic: 'Phây-húng-sưa',
    meaning: 'đỏ thẫm (crimson)', hsk: 5, radical: '纟(Lụa tơ) + 非 (Phi) + 红',
    vocabId: 'vocab-CLR-U01-W01', enWord: 'crimson', emoji: '🔴',
    exampleZh: '晚霞把西边的云层染成了深沉迷人的绯红色。',
    examplePinyin: 'Wǎnxiá bǎ xībiān de yúncéng rǎnchéng le shēnchén mírén de fēihóngsè.',
    exampleVi: 'Ráng chiều nhuộm tầng mây phía tây thành sắc đỏ thẫm quyến rũ sâu lắng.',
    usageNote: '💡 "绯红" (Phi hồng) trong thơ cổ và văn chương miêu tả sắc đỏ thẫm cao quý như lụa triều đình!'
  }),
  makeColorEntry({
    id: 'zh-cl-02', hanzi: '猩红色 / 鲜红色', traditional: '猩紅色 / 鮮紅色', pinyin: 'xīnghóngsè / xiānhóngsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'TINH HỒNG / TIÊN HỒNG', viPhonetic: 'Xing-húng-sưa',
    meaning: 'đỏ tươi rực rỡ (scarlet)', hsk: 5, radical: '犭+ 星 & 鱼 + 羊 (Tươi rực rỡ)',
    vocabId: 'vocab-CLR-U01-W02', enWord: 'scarlet', emoji: '❤️',
    exampleZh: '消防车的车身涂着醒目的猩红色油漆。',
    examplePinyin: 'Xiāofángchē de chēshēn tú zhe xǐngmù de xīnghóngsè yóuqī.',
    exampleVi: 'Thân xe cứu hỏa sơn lớp sơn đỏ tươi rực rỡ cực kỳ dễ nhận diện từ xa.',
    usageNote: '💡 "鲜红" nhấn mạnh sắc đỏ tươi rực ánh cam nhẹ, rất nổi bật trên quốc kỳ hoặc khăn quàng đỏ (红领巾).'
  }),
  makeColorEntry({
    id: 'zh-cl-03', hanzi: '红宝石色', traditional: '紅寶石色', pinyin: 'hóngbǎoshísè',
    tone: 'Thanh 2 + Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'HỒNG BẢO THẠCH SẮC', viPhonetic: 'Húng-pảo-sứ-sưa',
    meaning: 'đỏ hồng ngọc Ruby', hsk: 5, radical: '红 (Đỏ) + 宝 (Bảo vật) + 石 (Đá quý)',
    vocabId: 'vocab-CLR-U01-W03', enWord: 'ruby', emoji: '💎',
    exampleZh: '皇冠正中镶嵌的那颗宝石散发着耀眼的红宝石色。',
    examplePinyin: 'Huángguān zhèngzhōng xiāngqiàn de nà kē bǎoshí sànfā zhe yàoyǎn de hóngbǎoshísè.',
    exampleVi: 'Viên đá quý gắn chính giữa vương miện tỏa ra sắc đỏ hồng ngọc Ruby lấp lánh rực rỡ.',
    usageNote: '💡 Tên đá quý siêu logic: 红 (Đỏ) + 宝石 (Đá quý) = Hồng ngọc Ruby! Xanh sapphire là 蓝宝石.'
  }),
  makeColorEntry({
    id: 'zh-cl-04', hanzi: '栗红色', traditional: '栗紅色', pinyin: 'lìhóngsè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'LẬT HỒNG SẮC', viPhonetic: 'Li-húng-sưa',
    meaning: 'đỏ nâu hạt dẻ (maroon)', hsk: 5, radical: '西 + 木 (Cây hạt dẻ) + 红',
    vocabId: 'vocab-CLR-U01-W04', enWord: 'maroon', emoji: '🌰',
    exampleZh: '秋天的落叶和栗红色的礼服显得格外复古优雅。',
    examplePinyin: 'Qiūtiān de luòyè hé lìhóngsè de lǐfú xiǎnde géwài fùgǔ yōuyǎ.',
    exampleVi: 'Lá rụng mùa thu cùng bộ lễ phục đỏ nâu hạt dẻ trông thật cổ điển thanh tao.',
    usageNote: '💡 Lấy từ màu vỏ hạt dẻ chín (板栗 bǎnlì) pha sắc đỏ trầm!'
  }),
  makeColorEntry({
    id: 'zh-cl-05', hanzi: '酒红色', traditional: '酒紅色', pinyin: 'jiǔhóngsè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'TỬU HỒNG SẮC', viPhonetic: 'Chiểu-húng-sưa',
    meaning: 'đỏ rượu vang (burgundy)', hsk: 4, radical: '氵+ 酉 (Bình rượu vang) + 红',
    vocabId: 'vocab-CLR-U01-W05', enWord: 'burgundy', emoji: '🍷',
    exampleZh: '丝绒窗帘选用高贵的酒红色，让音乐厅充满温暖气息。',
    examplePinyin: 'Sīróng chuānglián xuǎnyòng gāoguì de jiǔhóngsè, ràng yīnyuètīng chōngmǎn wēnnuǎn qìxī.',
    exampleVi: 'Rèm nhung chọn sắc đỏ rượu vang quý phái khiến phòng hòa nhạc ngập tràn vẻ ấm áp.',
    usageNote: '💡 酒 (Rượu) + 红 (Đỏ) = Đỏ rượu vang, thuật ngữ chuẩn giới thời trang Trung Quốc!'
  }),
  makeColorEntry({
    id: 'zh-cl-06', hanzi: '珊瑚色', traditional: '珊瑚色', pinyin: 'shānhúsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'SAN HÔ SẮC', viPhonetic: 'San-hú-sưa',
    meaning: 'cam hồng san hô (coral)', hsk: 5, radical: '王/玉 (Bộ Ngọc trên cả 2 chữ san hô quý biển cả!)',
    vocabId: 'vocab-CLR-U01-W06', enWord: 'coral', emoji: '🪸',
    exampleZh: '大堡礁的海底生长着大片美丽的珊瑚色海扇。',
    examplePinyin: 'Dàbǎojiāo de hǎidǐ shēngzhǎng zhe dàpiàn měilì de shānhúsè hǎishàn.',
    exampleVi: 'Dưới đáy rạn san hô Great Barrier mọc bạt ngàn rạn quạt biển màu cam san hô xinh đẹp.',
    usageNote: '💡 Chú ý chữ 珊瑚 (San hô) mang bộ 王/玉 (Đá ngọc) vì người cổ coi san hô biển là bảo vật ngang ngọc trai!'
  }),
  makeColorEntry({
    id: 'zh-cl-07', hanzi: '胭脂红', traditional: '胭脂紅', pinyin: 'yānzhīhóng',
    tone: 'Thanh 1 + Thanh 1 + Thanh 2', hanViet: 'YÊN CHI HỒNG', viPhonetic: 'Yen-chư-húng',
    meaning: 'đỏ son đậm (carmine)', hsk: 6, radical: '月 (Nhục - Má hồng) + 红',
    vocabId: 'vocab-CLR-U01-W07', enWord: 'carmine', emoji: '💄',
    exampleZh: '中国传统国画里常用浓郁的胭脂红来点染牡丹花瓣。',
    examplePinyin: 'Zhōngguó chuántǒng guóhuà lǐ chángyòng nóngyù de yānzhīhóng lái diǎnrǎn mǔdān huābàn.',
    exampleVi: 'Trong tranh thủy mặc truyền thống thường dùng sắc đỏ yên chi đậm đà chấm tô cánh hoa mẫu đơn.',
    usageNote: '💡 Thuật ngữ mỹ thuật kinh điển "Yên chi" — tên loại phấn má hồng truyền thống cổ xưa của phụ nữ Á Đông.'
  }),
  makeColorEntry({
    id: 'zh-cl-08', hanzi: '樱桃红', traditional: '櫻桃紅', pinyin: 'yīngtáohóng',
    tone: 'Thanh 1 + Thanh 2 + Thanh 2', hanViet: 'ANH ĐÀO HỒNG', viPhonetic: 'Ing-tháo-húng',
    meaning: 'đỏ quả anh đào (cherry red)', hsk: 4, radical: '木 (Cây anh đào & đào) + 红',
    vocabId: 'vocab-CLR-U01-W08', enWord: 'cherry red', emoji: '🍒',
    exampleZh: '这辆复古玩具小跑车刷成了光亮的樱桃红！',
    examplePinyin: 'Zhè liàng fùgǔ wánjù xiǎopǎochē shuāchéng le guāngliàng de yīngtáohóng!',
    exampleVi: 'Chiếc xe thể thao đồ chơi cổ điển này được sơn sắc đỏ anh đào bóng bẩy!',
    usageNote: '💡 Ghép trực tiếp tên quả: 樱桃 (Anh đào / Cherry) + 红 (Đỏ)!'
  }),
  makeColorEntry({
    id: 'zh-cl-09', hanzi: '铁锈红', traditional: '鐵鏽紅', pinyin: 'tiěxiùhóng',
    tone: 'Thanh 3 + Thanh 4 + Thanh 2', hanViet: 'THIẾT TÚ HỒNG', viPhonetic: 'Thiể-xiêu-húng',
    meaning: 'đỏ nâu gỉ sắt (rust)', hsk: 6, radical: '钅(Kim loại sắt gỉ trên cả 2 chữ!) + 红',
    vocabId: 'vocab-CLR-U01-W09', enWord: 'rust', emoji: '🧱',
    exampleZh: '火星表面覆盖着一层富含氧化铁的铁锈红尘土。',
    examplePinyin: 'Huǒxīng biǎomiàn fùgài zhe yì céng fùhán yǎnghuàtiě de tiěxiùhóng chéntǔ.',
    exampleVi: 'Bề mặt Sao Hỏa được bao phủ bởi lớp bụi oxit sắt màu đỏ gỉ sắt.',
    usageNote: '💡 Cả hai chữ 铁 (Thiết = Sắt) và 锈 (Tú = Gỉ) đều mang bộ Kim 钅! Chính màu 铁锈红 khiến Sao Hỏa đỏ rực!'
  }),
  makeColorEntry({
    id: 'zh-cl-10', hanzi: '洋红色 / 品红', traditional: '洋紅色 / 品紅', pinyin: 'yánghóngsè / pǐnhóng',
    tone: 'Thanh 2 + Thanh 2 + Thanh 4', hanViet: 'DƯƠNG HỒNG / PHẨM HỒNG', viPhonetic: 'Dáng-húng-sưa',
    meaning: 'hồng cánh sen rực rỡ (magenta)', hsk: 5, radical: '氵+ 羊 + 红',
    vocabId: 'vocab-CLR-U01-W10', enWord: 'magenta', emoji: '🌺',
    exampleZh: '彩色打印机里最鲜艳的三原色油墨就是青色、洋红色和黄色。',
    examplePinyin: 'Cǎisè dǎyìnjī lǐ zuì xiānyàn de sānyuánsè yóumò jiùshì qīngsè, yánghóngsè hé huángsè.',
    exampleVi: 'Ba hộp mực gốc CMYK của máy in màu chính là xanh lơ (Cyan), hồng cánh sen (Magenta) và vàng.',
    usageNote: '💡 Trong in ấn CMYK chuẩn quốc tế, chữ M (Magenta) dịch chuẩn xác là 品红 (pǐnhóng)!'
  }),
  makeColorEntry({
    id: 'zh-cl-11', hanzi: '腮红色', traditional: '腮紅色', pinyin: 'sāihóngsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'TAI HỒNG SẮC', viPhonetic: 'Sai-húng-sưa',
    meaning: 'hồng phấn ửng má (blush)', hsk: 6, radical: '月 (Phần thịt gò má) + 红',
    vocabId: 'vocab-CLR-U01-W12', enWord: 'blush', emoji: '🩷',
    exampleZh: '桃树花朵刚含苞欲放时呈现出温柔害羞的腮红色。',
    examplePinyin: 'Táoshù huāduǒ gāng hánbāo-yùfàng shí chéngxiàn chū wēnróu hàixiū de sāihóngsè.',
    exampleVi: 'Nụ hoa đào lúc sắp hé nở mang sắc hồng phấn dịu dàng e ấp như má hồng.',
    usageNote: '💡 腮 (sāi) nghĩa là "gò má", 腮红 là "phấn má hồng"!'
  }),

  // ── UNIT 2: BLUES & CYANS (CLR-U02: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-12', hanzi: '海军蓝 / 藏青色', traditional: '海軍藍 / 藏青色', pinyin: 'hǎijūnlán / zàngqīngsè',
    tone: 'Thanh 3 + Thanh 1 + Thanh 2', hanViet: 'HẢI QUÂN LAM', viPhonetic: 'Hải-chuyn-lán',
    meaning: 'xanh hải quân đậm (navy blue)', hsk: 4, radical: '海 (Biển) + 军 (Quân đội) + 蓝',
    vocabId: 'vocab-CLR-U02-W01', enWord: 'navy blue', emoji: '⚓',
    exampleZh: '船长帅气的制服采用了庄重的海军蓝搭配金色纽扣。',
    examplePinyin: 'Chuánzhǎng shuàiqì de zhìfú cǎiyòng le zhuāngzhòng de hǎijūnlán dāpèi jīnsè niǔkòu.',
    exampleVi: 'Bộ đồng phục bảnh bao của thuyền trưởng chọn sắc xanh hải quân trang trọng phối khuy vàng.',
    usageNote: '💡 Giống hệt "Navy blue" trong tiếng Anh: 海军 (Hải quân) + 蓝 (Xanh lam)!'
  }),
  makeColorEntry({
    id: 'zh-cl-13', hanzi: '宝蓝色 / 皇家蓝', traditional: '寶藍色 / 皇家藍', pinyin: 'bǎolánsè / huángjiālán',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'BẢO LAM / HOÀNG GIA LAM', viPhonetic: 'Pảo-lán-sưa',
    meaning: 'xanh hoàng gia rực rỡ (royal blue)', hsk: 5, radical: '宝 (Quý báu) + 蓝',
    vocabId: 'vocab-CLR-U02-W02', enWord: 'royal blue', emoji: '👑',
    exampleZh: '这种纯正饱满的宝蓝色常常出现在童话王国的礼服上。',
    examplePinyin: 'Zhè zhǒng chúnzhèng bǎomǎn de bǎolánsè chángcháng chūxiàn zài tónghuà wángguó de lǐfú shàng.',
    exampleVi: 'Sắc xanh hoàng gia thuần khiết rực rỡ này hay xuất hiện trên lễ phục vương quốc cổ tích.',
    usageNote: '💡 Trong tiếng Trung thường ngày, "Royal blue" hay được gọi mỹ miều là 宝蓝 (Lam bảo ngọc)!'
  }),
  makeColorEntry({
    id: 'zh-cl-14', hanzi: '蓝宝石色', traditional: '藍寶石色', pinyin: 'lánbǎoshísè',
    tone: 'Thanh 2 + Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'LAM BẢO THẠCH SẮC', viPhonetic: 'Lán-pảo-sứ-sưa',
    meaning: 'xanh ngọc lam bích Sapphire', hsk: 5, radical: '蓝 (Lam) + 宝 (Báu vật) + 石 (Đá)',
    vocabId: 'vocab-CLR-U02-W03', enWord: 'sapphire', emoji: '💠',
    exampleZh: '海王星在天文望远镜里散发着神秘的蓝宝石色光芒！',
    examplePinyin: 'Hǎiwángxīng zài tiānwén wàngyuǎnjìng lǐ sànfā zhe shénmì de lánbǎoshísè guāngmáng!',
    exampleVi: 'Sao Hải Vương qua kính thiên văn tỏa ánh sáng xanh ngọc lam bích Sapphire đầy bí ẩn!',
    usageNote: '💡 蓝宝石 = Sapphire! Thiên hà, đại dương sâu và hành tinh băng thường ví như 蓝宝石.'
  }),
  makeColorEntry({
    id: 'zh-cl-15', hanzi: '蔚蓝色 / 天蓝色', traditional: '蔚藍色 / 天藍色', pinyin: 'wèilánsè / tiānlánsè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'ÚY LAM SẮC / THIÊN LAM', viPhonetic: 'Uây-lán-sưa',
    meaning: 'xanh da trời trong trẻo (azure)', hsk: 5, radical: '艹(Thảo) + 尉 & 蓝',
    vocabId: 'vocab-CLR-U02-W04', enWord: 'azure', emoji: '🌤️',
    exampleZh: '雨后放晴，我们抬头仰望一片清澈的蔚蓝色天空。',
    examplePinyin: 'Yǔhòu fàngqíng, wǒmen táitóu yǎngwàng yí piàn qīngchè de wèilánsè tiānkōng.',
    exampleVi: 'Sau mưa trời tạnh ráo, chúng mình ngước nhìn bầu trời xanh ngọc trong vắt.',
    usageNote: '💡 蔚蓝 (wèilán) là từ văn học tuyệt đẹp miêu tả sắc xanh thăm thẳm của biển và trời không gợn mây!'
  }),
  makeColorEntry({
    id: 'zh-cl-16', hanzi: '钴蓝色', traditional: '鈷藍色', pinyin: 'gǔlánsè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'CỔ LAM SẮC', viPhonetic: 'Củ-lán-sưa',
    meaning: 'xanh cô-ban sứ gốm (cobalt)', hsk: 6, radical: '钅(Kim - Nguyên tố kim loại Cô-ban Co) + 蓝',
    vocabId: 'vocab-CLR-U02-W05', enWord: 'cobalt', emoji: '🏺',
    exampleZh: '中国著名的青花瓷器正是用矿石钴蓝色在白瓷上绘制花纹！',
    examplePinyin: 'Zhōngguó zhùmíng de qīnghuā cíqì zhèngshì yòng kuàngshí gǔlánsè zài báicí shàng huìzhì huāwén!',
    exampleVi: 'Đồ gốm sứ hoa lam nổi tiếng của Trung Hoa được vẽ hoa văn bằng khoáng chất xanh cô-ban lên nền men trắng!',
    usageNote: '💡 Ký hiệu hóa học nguyên tố Cobalt (Co) trong tiếng Trung là 钴 (có bộ Kim 钅 + 古 đọc gǔ)! Tạo nên kiệt tác gốm Thanh Hoa!'
  }),
  makeColorEntry({
    id: 'zh-cl-17', hanzi: '青色', traditional: '青色', pinyin: 'qīngsè',
    tone: 'Thanh 1 + Thanh 4', hanViet: 'THANH SẮC', viPhonetic: 'Ching-sưa',
    meaning: 'xanh lơ quang học / xanh thanh thiên (cyan)', hsk: 4, radical: '青 (Cây cối mọc trên giếng đá — sắc xanh cổ truyền)',
    vocabId: 'vocab-CLR-U02-W06', enWord: 'cyan', emoji: '🩵',
    exampleZh: '冰川裂隙的内部折射着神奇的发光青色。',
    examplePinyin: 'Bīngchuān lièxì de nèibù zhéshè zhe shénqí de fāguāng qīngsè.',
    exampleVi: 'Bên trong khe nứt sông băng khúc xạ ra sắc xanh lơ quang học kỳ ảo.',
    usageNote: '💡 Chữ 青 là một màu siêu đặc biệt trong văn hóa Hán: có thể chỉ xanh lơ trời biển (青天), xanh cỏ non (青草), hoặc đen nhánh tóc xanh!'
  }),
  makeColorEntry({
    id: 'zh-cl-18', hanzi: '绿松石色', traditional: '綠松石色', pinyin: 'lǜsōngshísè',
    tone: 'Thanh 4 + Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'LỤC TÙNG THẠCH SẮC', viPhonetic: 'Luy-sung-sứ-sưa',
    meaning: 'xanh ngọc lam (turquoise)', hsk: 6, radical: '绿 (Lục) + 松 (Thông) + 石 (Đá)',
    vocabId: 'vocab-CLR-U02-W07', enWord: 'turquoise', emoji: '🧿',
    exampleZh: '热带珊瑚礁浅海在阳光下闪耀着迷人的绿松石色！',
    examplePinyin: 'Rèdài shānhújiāo qiǎnhǎi zài yángguāng xià shǎnyào zhe mírén de lǜsōngshísè!',
    exampleVi: 'Vùng biển nông san hô nhiệt đới dưới nắng lấp lánh sắc xanh ngọc lam quyến rũ!',
    usageNote: '💡 Tên khoáng vật học cực thơ: 绿 (Xanh) + 松 (Thông xanh) + 石 (Đá quý) = Đá ngọc lam Turquoise!'
  }),
  makeColorEntry({
    id: 'zh-cl-19', hanzi: '晴空蓝', traditional: '晴空藍', pinyin: 'qíngkōnglán',
    tone: 'Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'TÌNH KHÔNG LAM', viPhonetic: 'Chíng-khung-lán',
    meaning: 'xanh bầu trời sâu (cerulean)', hsk: 6, radical: '晴 (Trời quang) + 空 (Bầu trời) + 蓝',
    vocabId: 'vocab-CLR-U02-W08', enWord: 'cerulean', emoji: '🌌',
    exampleZh: '画家把地中海正午的海岸线涂成了纯正的晴空蓝。',
    examplePinyin: 'Huàjiā bǎ Dìzhōnghǎi zhèngwǔ de hǎi’ànxiàn túchéng le chúnzhèng de qíngkōnglán.',
    exampleVi: 'Họa sĩ tô bờ biển Địa Trung Hải buổi trưa bằng sắc xanh trời trong thuần khiết.',
    usageNote: '💡 Trong mỹ thuật còn gọi sắc xanh Cerulean này là 天青蓝 (Thiên thanh lam).'
  }),
  makeColorEntry({
    id: 'zh-cl-20', hanzi: '淡蓝色 / 浅蓝色', traditional: '淡藍色 / 淺藍色', pinyin: 'dànlánsè / qiǎnlánsè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'ĐẠM LAM / THIỂN LAM', viPhonetic: 'Tan-lán-sưa / Chiển-lán-sưa',
    meaning: 'xanh lam nhạt dịu mắt (baby blue)', hsk: 3, radical: '氵(Nước pha loãng淡 / cạn浅) + 蓝',
    vocabId: 'vocab-CLR-U02-W09', enWord: 'baby blue', emoji: '🩵',
    exampleZh: '婴儿房的小摇篮刷着温柔安神的淡蓝色。',
    examplePinyin: 'Yīng’érfáng de xiǎo yáolán shuā zhe wēnróu ānshén de dànlánsè.',
    exampleVi: 'Chiếc nôi trong phòng em bé sơn màu xanh lam nhạt dịu nhẹ êm ái.',
    usageNote: '💡 Bí kíp ghép mọi tông màu: 深 (Đậm/Sẫm: 深蓝), 浅/淡 (Nhạt: 浅蓝), 亮 (Sáng/Tươi: 亮蓝), 暗 (Tối)!'
  }),
  makeColorEntry({
    id: 'zh-cl-21', hanzi: '靛蓝色', traditional: '靛藍色', pinyin: 'diànlánsè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'ĐIỆN LAM SẮC', viPhonetic: 'Tiên-lán-sưa',
    meaning: 'xanh chàm tím sẫm (indigo)', hsk: 6, radical: '青 (Sắc xanh) + 定 (Chất lắng chàm) + 蓝',
    vocabId: 'vocab-CLR-U02-W10', enWord: 'indigo', emoji: '🪻',
    exampleZh: '传统蓝染布艺用天然板蓝根发酵出沉稳的靛蓝色。',
    examplePinyin: 'Chuántǒng lánrǎn bùyì yòng tiānrán bǎnlángēn fājiào chū chénwěn de diànlánsè.',
    exampleVi: 'Nghề nhuộm vải chàm cổ truyền lên men rễ cây chàm tạo nên sắc xanh chàm trầm mặc.',
    usageNote: '💡 Màu thứ 6 trong 7 sắc cầu vồng (红橙黄绿青靛紫)! Rất gắn bó với thổ cẩm truyền thống!'
  }),
  makeColorEntry({
    id: 'zh-cl-22', hanzi: '午夜蓝', traditional: '午夜藍', pinyin: 'wǔyèlán',
    tone: 'Thanh 3 + Thanh 4 + Thanh 2', hanViet: 'NGỌ DẠ LAM', viPhonetic: 'Ủ-dê-lán',
    meaning: 'xanh bóng đêm nửa đêm (midnight blue)', hsk: 5, radical: '午 (Nửa/Chính) + 夜 (Đêm) + 蓝',
    vocabId: 'vocab-CLR-U02-W11', enWord: 'midnight blue', emoji: '🌃',
    exampleZh: '午夜蓝的天鹅绒夜空中挂着明亮的弯月。',
    examplePinyin: 'Wǔyèlán de tiān’éróng yèkōng zhōng guà zhe míngliàng de wānyuè.',
    exampleVi: 'Giữa bầu trời đêm nhung xanh thẫm treo vầng trăng lưỡi liềm sáng vằng vặc.',
    usageNote: '💡 Nghĩa đen tuyệt mỹ: 午夜 (Nửa đêm 0 giờ) + 蓝 (Xanh lam) = Màu bầu trời nửa đêm!'
  }),
  makeColorEntry({
    id: 'zh-cl-23', hanzi: '蓝绿色 / 鸭绿色', traditional: '藍綠色 / 鴨綠色', pinyin: 'lánlǜsè / yālǜsè',
    tone: 'Thanh 2 + Thanh 4 + Thanh 4', hanViet: 'LAM LỤC / ÁP LỤC', viPhonetic: 'Lán-luy-sưa',
    meaning: 'xanh mòng két pha lam lục (teal)', hsk: 5, radical: '蓝 (Lam) + 绿 (Lục)',
    vocabId: 'vocab-CLR-U02-W12', enWord: 'teal', emoji: '🦆',
    exampleZh: '绿头鸭颈部在阳光照耀下闪动着光泽的蓝绿色。',
    examplePinyin: 'Lǜtóuyā jǐngbù zài yángguāng zhàoyào xià shǎndòng zhe guāngzé de lánlǜsè.',
    exampleVi: 'Cổ chú vịt cổ xanh dưới ánh nắng óng ánh sắc xanh lam pha lục đặc trưng.',
    usageNote: '💡 Tên gốc tiếng Anh "Teal" là loài chim mòng két nên tiếng Trung cũng dịch chuẩn xác là 鸭绿 (Xanh cổ vịt) / 蓝绿 (Xanh lam lục)!'
  }),

  // ── UNIT 3: GREENS (CLR-U03: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-24', hanzi: '祖母绿', traditional: '祖母綠', pinyin: 'zǔmǔlǜ',
    tone: 'Thanh 3 + Thanh 3 + Thanh 4 → zúmǔlǜ',
    hanViet: 'TỔ MẪU LỤC', viPhonetic: 'Chú-mủ-luy',
    meaning: 'xanh ngọc lục bảo (emerald)', hsk: 5, radical: '祖 (Tổ) + 母 (Mẫu) + 绿 (Xanh lục)',
    vocabId: 'vocab-CLR-U03-W01', enWord: 'emerald', emoji: '💚',
    exampleZh: '阳光穿透热带雨林树冠，宛如一束祖母绿色的激光！',
    examplePinyin: 'Yángguāng chuāntòu rèdài yǔlín shùguān, wǎnrú yí shù zǔmǔlǜsè de jīguāng!',
    exampleVi: 'Ánh nắng xuyên qua tán rừng nhiệt đới tựa như chùm tia la-de xanh ngọc lục bảo!',
    usageNote: '💡 Phiên âm cổ từ tiếng Ba Tư "Zomorrod" (ngọc lục bảo) thành 祖母绿 — nghe ấm áp như báu vật bà nội truyền lại!'
  }),
  makeColorEntry({
    id: 'zh-cl-25', hanzi: '翡翠绿', traditional: '翡翠綠', pinyin: 'fěicuìlǜ',
    tone: 'Thanh 3 + Thanh 4 + Thanh 4', hanViet: 'PHỈ THÚY LỤC', viPhonetic: 'Phẩy-chuây-luy',
    meaning: 'xanh ngọc bích cẩm thạch (jade)', hsk: 5, radical: '羽 (Bộ Vũ - Lông chim trả Phỉ Thúy xanh biếc quý!)',
    vocabId: 'vocab-CLR-U03-W02', enWord: 'jade', emoji: '🟢',
    exampleZh: '博物馆展柜里的玉镯透出温润如水的翡翠绿。',
    examplePinyin: 'Bówùguǎn zhǎnguì lǐ de yùzhuó tòuchū wēnrùn rúshuǐ de fěicuìlǜ.',
    exampleVi: 'Chiếc vòng ngọc trong tủ kính bảo tàng ánh lên sắc xanh phỉ thúy mướt mát như nước.',
    usageNote: '💡 翡翠 vốn là tên đôi chim bói cá đỏ xanh (Phỉ = đỏ, Thúy = xanh) trước khi dùng đặt tên cho loại ngọc quý bậc nhất văn hóa Hoa Hạ!'
  }),
  makeColorEntry({
    id: 'zh-cl-26', hanzi: '橄榄绿', traditional: '橄欖綠', pinyin: 'gǎnlǎnlǜ',
    tone: 'Thanh 3 + Thanh 3 + Thanh 4', hanViet: 'CẢM LÃM LỤC', viPhonetic: 'Cán-lản-luy',
    meaning: 'xanh quả ô-liu (olive)', hsk: 5, radical: '木 (Cây ô-liu) + 绿',
    vocabId: 'vocab-CLR-U03-W03', enWord: 'olive', emoji: '🫒',
    exampleZh: '探险家的登山帆布背包通常是耐脏的橄榄绿色。',
    examplePinyin: 'Tànxiǎnjiā de dēngshān fānbù bēibāo tōngcháng shì nàizāng de gǎnlǎnlǜsè.',
    exampleVi: 'Ba lô vải bạt leo núi của nhà thám hiểm thường mang màu xanh ô-liu trầm bền bỉ.',
    usageNote: '💡 橄榄 (gǎnlǎn) = Quả ô-liu; 橄榄枝 = Cành ô-liu biểu tượng hòa bình; 橄榄球 = Bóng bầu dục hình quả ô-liu!'
  }),
  makeColorEntry({
    id: 'zh-cl-27', hanzi: '青柠绿 / 柠檬绿', traditional: '青檸綠', pinyin: 'qīngnínglǜ',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'THANH NINH LỤC', viPhonetic: 'Ching-níng-luy',
    meaning: 'xanh chanh non tươi rói (lime)', hsk: 5, radical: '青 (Xanh tươi) + 木 + 柠 (Chanh) + 绿',
    vocabId: 'vocab-CLR-U03-W04', enWord: 'lime', emoji: '🍈',
    exampleZh: '树枝上挂着青柠绿的小青桔，闻起来酸爽醒神！',
    examplePinyin: 'Shùzhī shàng guà zhe qīngnínglǜ de xiǎo qīngjú, wén qǐlái suānshuǎng xǐngshén!',
    exampleVi: 'Trên cành cây lủng lẳng trái tắc xanh chanh non ngửi thơm mát tỉnh cả người!',
    usageNote: '💡 Chanh vàng là 柠檬 (níngméng); chanh vỏ xanh châu Á là 青柠 (qīngníng)!'
  }),
  makeColorEntry({
    id: 'zh-cl-28', hanzi: '薄荷绿', traditional: '薄荷綠', pinyin: 'bòhelǜ',
    tone: 'Thanh 4 + Nhẹ + Thanh 4', hanViet: 'BẠC HÀ LỤC', viPhonetic: 'Pua-hơ-luy',
    meaning: 'xanh bạc hà mát lạnh (mint green)', hsk: 5, radical: '艹(Thảo dược trên cả 2 chữ 薄荷!)',
    vocabId: 'vocab-CLR-U03-W05', enWord: 'mint green', emoji: '🌿',
    exampleZh: '夏天涂上清爽的薄荷绿指甲和凉鞋，看着就感觉降温五度！',
    examplePinyin: 'Xiàtiān túshàng qīngshuǎng de bòhelǜ zhījia hé liángxié, kànzhe jiù gǎnjué jiàngwēn wǔ dù!',
    exampleVi: 'Mùa hè mang đôi dép và sắc xanh bạc hà mát lịm, mới nhìn thôi đã thấy giảm nhiệt năm độ!',
    usageNote: '💡 Chú ý phát âm ngoại lệ của chữ 薄: trong 薄荷 (bạc hà) BẮT BUỘC đọc là "bòhe" (không đọc báo/bó)!'
  }),
  makeColorEntry({
    id: 'zh-cl-29', hanzi: '森林绿 / 深绿色', traditional: '森林綠', pinyin: 'sēnlínlǜ / shēnlǜsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'SÂM LÂM LỤC', viPhonetic: 'Sân-lín-luy',
    meaning: 'xanh rừng già thẳm (forest green)', hsk: 4, radical: '林 (2 cây) + 森 (3 cây = Rừng rậm) + 绿',
    vocabId: 'vocab-CLR-U03-W06', enWord: 'forest green', emoji: '🌲',
    exampleZh: '茂密的热带雨林展现出层次丰富的森林绿。',
    examplePinyin: 'Màomì de rèdài yǔlín zhǎnxiàn chū céngcì fēngfù de sēnlínlǜ.',
    exampleVi: 'Khu rừng mưa nhiệt đới rậm rạp phô bày tầng tầng lớp lớp màu xanh rừng thẳm.',
    usageNote: '💡 Ba chữ 木 đứng cùng nhau thành 森 (sēn) = Rừng già bạt ngàn!'
  }),
  makeColorEntry({
    id: 'zh-cl-30', hanzi: '鼠尾草绿', traditional: '鼠尾草綠', pinyin: 'shǔwěicǎolǜ',
    tone: 'Thanh 3 + Thanh 3 + Thanh 3 + Thanh 4', hanViet: 'THỬ VĨ THẢO LỤC', viPhonetic: 'Sủ-uẩy-chảo-luy',
    meaning: 'xanh lá xô thơm dịu (sage green)', hsk: 6, radical: '鼠 + 尾 (Đuôi chuột mảnh) + 草 + 绿',
    vocabId: 'vocab-CLR-U03-W07', enWord: 'sage green', emoji: '🍃',
    exampleZh: '室内设计师最爱用柔和舒缓的鼠尾草绿涂刷北欧风客厅墙壁。',
    examplePinyin: 'Shìnèi shèjìshī zuì ài yòng róuhé shūhuǎn de shǔwěicǎolǜ túshuā Běi’ōufēng kètīng qiángbì.',
    exampleVi: 'Kiến trúc sư nội thất rất chuộng sắc xanh xô thơm xám dịu để sơn phòng khách phong cách Bắc Âu.',
    usageNote: '💡 Cây xô thơm (Sage) tiếng Trung gọi hình ảnh là "Cỏ đuôi chuột" (鼠尾草) — sắc xanh xám cực sang trọng!'
  }),
  makeColorEntry({
    id: 'zh-cl-31', hanzi: '苔藓绿', traditional: '苔蘚綠', pinyin: 'táixiǎnlǜ',
    tone: 'Thanh 2 + Thanh 3 + Thanh 4', hanViet: 'ĐÀI TIỂN LỤC', viPhonetic: 'Thái-xiển-luy',
    meaning: 'xanh rêu ẩm (moss green)', hsk: 6, radical: '艹(Cả hai chữ rêu phong 苔藓 đều mang bộ Thảo)',
    vocabId: 'vocab-CLR-U03-W08', enWord: 'moss green', emoji: '🪨',
    exampleZh: '古老石阶上铺着一层柔软如绒毯的苔藓绿。',
    examplePinyin: 'Gǔlǎo shíjiē shàng pū zhe yì céng ruǎnruǎn rú róngtǎn de táixiǎnlǜ.',
    exampleVi: 'Bậc đá cổ phủ lên một lớp màu xanh rêu êm ái tựa tấm thảm nhung.',
    usageNote: '💡 Rêu trong rừng gọi là 苔藓 (Đài tiển)! Bài thơ nổi tiếng "Rêu" của Viên Mai mang tên chính chữ 苔!'
  }),
  makeColorEntry({
    id: 'zh-cl-32', hanzi: '黄绿色 / 查特酒绿', traditional: '黃綠色', pinyin: 'huánglǜsè',
    tone: 'Thanh 2 + Thanh 4 + Thanh 4', hanViet: 'HOÀNG LỤC SẮC', viPhonetic: 'Hoáng-luy-sưa',
    meaning: 'xanh nõn chuối pha vàng (chartreuse)', hsk: 5, radical: '黄 (Vàng) + 绿 (Lục)',
    vocabId: 'vocab-CLR-U03-W09', enWord: 'chartreuse', emoji: '🍐',
    exampleZh: '春天刚发芽的小嫩草呈现出生机勃勃的黄绿色！',
    examplePinyin: 'Chūntiān gāng fāyá de xiǎo nèncǎo chéngxiàn chū shēngjī bóbó de huánglǜsè!',
    exampleVi: 'Ngọn cỏ non mới đâm chồi mùa xuân rạng ngời sắc xanh nõn chuối pha vàng tràn sức sống!',
    usageNote: '💡 Ngọn lá chuối non gọi thêm chữ 嫩绿 (nènlǜ = xanh non mơn mởn) hoặc 黄绿色!'
  }),
  makeColorEntry({
    id: 'zh-cl-33', hanzi: '松绿色', traditional: '松綠色', pinyin: 'sōnglǜsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 4', hanViet: 'TÙNG LỤC SẮC', viPhonetic: 'Sung-luy-sưa',
    meaning: 'xanh lá thông xứ lạnh (pine green)', hsk: 5, radical: '木 (Cây thông 松 không rụng lá mùa đông)',
    vocabId: 'vocab-CLR-U03-W10', enWord: 'pine green', emoji: '🎄',
    exampleZh: '白雪皑皑的寒冬里，唯有松树依然挺拔保持松绿色！',
    examplePinyin: 'Báixuě áiai de hándōng lǐ, wéiyǒu sōngshù yīrán tǐngbá bǎochí sōnglǜsè!',
    exampleVi: 'Giữa mùa đông tuyết phủ trắng xóa, chỉ có cây thông vẫn vươn thẳng giữ sắc xanh tùng bền bỉ!',
    usageNote: '💡 Cây thông (松树 - Sōngshù) cùng Trúc và Mai được gọi là "Tuế Hàn Tam Hữu" (Ba người bạn mùa đông kiên cường)!'
  }),
  makeColorEntry({
    id: 'zh-cl-34', hanzi: '开心果绿', traditional: '開心果綠', pinyin: 'kāixīnguǒlǜ',
    tone: 'Thanh 1 + Thanh 1 + Thanh 3 + Thanh 4', hanViet: 'KHAI TÂM QUẢ LỤC', viPhonetic: 'Khai-xin-của-luy',
    meaning: 'xanh hạt dẻ cười (pistachio)', hsk: 5, radical: '开心 (Cười tươi mở vỏ hạt dẻ!) + 果 + 绿',
    vocabId: 'vocab-CLR-U03-W11', enWord: 'pistachio', emoji: '🫛',
    exampleZh: '甜品店的开心果绿意式冰淇淋看着就特别诱人。',
    examplePinyin: 'Tiánpǐndiàn de kāixīnguǒlǜ Yìshì bīngqílín kànzhe jiù tèbié yòurén.',
    exampleVi: 'Món kem Ý vị xanh hạt dẻ cười ở tiệm tráng miệng trông hấp dẫn không chê vào đâu được.',
    usageNote: '💡 Người Trung đặt tên Hạt dẻ cười hay nhất thế giới: 开心果 ("Quả vui vẻ" — vì vỏ nó tách ra hệt nụ cười!)'
  }),
  makeColorEntry({
    id: 'zh-cl-35', hanzi: '海沫绿', traditional: '海沫綠', pinyin: 'hǎimòlǜ',
    tone: 'Thanh 3 + Thanh 4 + Thanh 4', hanViet: 'HẢI MẠT LỤC', viPhonetic: 'Hải-mô-luy',
    meaning: 'xanh bọt biển dịu mát (seafoam)', hsk: 6, radical: '海 (Biển) + 氵+ 末 (Bọt sóng trắng tan) + 绿',
    vocabId: 'vocab-CLR-U03-W12', enWord: 'seafoam', emoji: '🌊',
    exampleZh: '海浪拍打沙滩泛起柔和如奶油般的海沫绿色。',
    examplePinyin: 'Hǎilàng pāidǎ shātān fànqǐ róuhé rú nǎiyóu bān de hǎimòlǜsè.',
    exampleVi: 'Sóng biển vỗ bờ cát gợn lên sắc xanh bọt biển dịu nhẹ mượt mà.',
    usageNote: '💡 Ghép trực tiếp: 海 (Biển) + 沫 (Bọt nước) + 绿 (Xanh lục) = Màu bọt biển!'
  }),

  // ── UNIT 4: YELLOWS & GOLDS (CLR-U04: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-36', hanzi: '金色', traditional: '金色', pinyin: 'jīnsè',
    tone: 'Thanh 1 + Thanh 4', hanViet: 'KIM SẮC', viPhonetic: 'Chin-sưa',
    meaning: 'màu vàng kim rực rỡ (golden)', hsk: 3, radical: '金 (Kim - Vàng khối quý lấp lánh dưới lòng đất)',
    vocabId: 'vocab-CLR-U04-W01', enWord: 'golden', emoji: '🥇',
    exampleZh: '秋天丰收的麦田在夕阳下闪烁着耀眼的金色光芒！',
    examplePinyin: 'Qiūtiān fēngshōu de màitián zài xīyáng xià shǎnshuò zhe yàoyǎn de jīnsè guāngmáng!',
    exampleVi: 'Cánh đồng lúa mì chín rộ mùa thu lấp lánh ánh vàng kim rực rỡ dưới nắng chiều!',
    usageNote: '💡 Chữ 金 vừa là "Vàng (kim loại)" 黄金, vừa đứng làm bộ 钅cho hầu hết tên kim loại & máy móc!'
  }),
  makeColorEntry({
    id: 'zh-cl-37', hanzi: '琥珀色', traditional: '琥珀色', pinyin: 'hǔpòsè',
    tone: 'Thanh 3 + Thanh 4 + Thanh 4', hanViet: 'HỔ PHÁCH SẮC', viPhonetic: 'Hủ-phô-sưa',
    meaning: 'vàng hổ phách mật ong (amber)', hsk: 5, radical: '王/玉 (Ngọc hổ phách hóa thạch trên cả 2 chữ!)',
    vocabId: 'vocab-CLR-U04-W02', enWord: 'amber', emoji: '🍯',
    exampleZh: '亿万年前的树脂凝固成了晶莹透亮的琥珀色宝石。',
    examplePinyin: 'Yìwàn niánqián de shùzhī nínggù chéng le jīngyíng tòuliàng de hǔpòsè bǎoshí.',
    exampleVi: 'Nhựa thông từ hàng chục triệu năm trước hóa thạch thành viên ngọc hổ phách trong suốt óng ánh.',
    usageNote: '💡 Hổ phách trong tiếng Trung có cả bộ 王 (Ngọc) và chữ 虎 (Hổ) — âm Hán Việt là HỔ PHÁCH!'
  }),
  makeColorEntry({
    id: 'zh-cl-38', hanzi: '柠檬黄', traditional: '檸檬黃', pinyin: 'níngménghuáng',
    tone: 'Thanh 2 + Thanh 2 + Thanh 2', hanViet: 'NINH MÔNG HOÀNG', viPhonetic: 'Níng-mấng-hoáng',
    meaning: 'vàng chanh tươi sáng (lemon yellow)', hsk: 4, radical: '木 (Cây chanh cả hai chữ 柠檬) + 黄',
    vocabId: 'vocab-CLR-U04-W03', enWord: 'lemon yellow', emoji: '🍋',
    exampleZh: '雨衣选用了鲜明清亮的柠檬黄，雨天在路上走特别安全。',
    examplePinyin: 'Yǔyī xuǎnyòng le xiānmíng qīngliàng de níngménghuáng, yǔtiān zài lùshàng zǒu tèbié ānquán.',
    exampleVi: 'Chiếc áo mưa chọn sắc vàng chanh tươi sáng giúp đi đường ngày mưa cực kỳ dễ thấy và an toàn.',
    usageNote: '💡 Ghép cực chuẩn: 柠檬 (Chanh vàng Lemon) + 黄 (Màu vàng)!'
  }),
  makeColorEntry({
    id: 'zh-cl-39', hanzi: '赭黄色 / 土黄色', traditional: '赭黃色 / 土黃色', pinyin: 'zhěhuángsè / tǔhuángsè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'GIẢ HOÀNG / THỔ HOÀNG', viPhonetic: 'Chở-hoáng-sưa',
    meaning: 'vàng đất thổ hoàng (ochre)', hsk: 6, radical: '赤 (Đất đỏ pha vàng) + 土 (Đất) + 黄',
    vocabId: 'vocab-CLR-U04-W04', enWord: 'ochre', emoji: '🏜️',
    exampleZh: '史前人类正是用天然矿物赭黄色颜料在洞穴壁上画出驯鹿。',
    examplePinyin: 'Shǐqián rénlèi zhèngshì yòng tiānrán kuàngwù zhěhuángsè yánliào zài dòngxuèbì shàng huàchū xùnlù.',
    exampleVi: 'Con người thời tiền sử dùng bột màu khoáng thổ hoàng vẽ đàn tuần lộc lên vách hang động.',
    usageNote: '💡 Khoáng vật vàng nâu cổ nhất nhân loại dùng vẽ tranh hang động!'
  }),
  makeColorEntry({
    id: 'zh-cl-40', hanzi: '芥末黄', traditional: '芥末黃', pinyin: 'jièmòhuáng',
    tone: 'Thanh 4 + Thanh 4 + Thanh 2', hanViet: 'GIỚI MẠT HOÀNG', viPhonetic: 'Chê-mô-hoáng',
    meaning: 'vàng mù tạt ấm cổ điển (mustard)', hsk: 6, radical: '艹(Hạt mù tạt 芥) + 黄',
    vocabId: 'vocab-CLR-U04-W05', enWord: 'mustard', emoji: '🌭',
    exampleZh: '秋天穿一件温暖的芥末黄毛衣在公园拍照片最有质感了！',
    examplePinyin: 'Qiūtiān chuān yí jiàn wēnnuǎn de jièmòhuáng máoyī zài gōngyuán pāi zhàopiàn zuì yǒu zhìgǎn le!',
    exampleVi: 'Mùa thu mặc chiếc áo len vàng mù tạt ấm áp chụp ảnh trong công viên lên hình đẹp cực kỳ!',
    usageNote: '💡 芥末 (jièmò) là gia vị mù tạt vàng hoặc mù tạt xanh wasabi!'
  }),
  makeColorEntry({
    id: 'zh-cl-41', hanzi: '藏红花黄', traditional: '藏紅花黃', pinyin: 'zànghónghuāhuáng',
    tone: 'Thanh 4 + Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'TẠNG HỒNG HOA HOÀNG', viPhonetic: 'Chang-húng-hoa-hoáng',
    meaning: 'vàng nhụy nghệ tây quý (saffron)', hsk: 6, radical: '藏 (Tây Tạng - Đường nhập Saffron cổ!) + 红 + 花 + 黄',
    vocabId: 'vocab-CLR-U04-W06', enWord: 'saffron', emoji: '🌼',
    exampleZh: '名贵的藏红花能把西班牙海鲜饭染成绚丽的藏红花黄！',
    examplePinyin: 'Míngguì de zànghónghuā néng bǎ Xībānyá hǎixiānfàn rǎnchéng xuànlì de zànghónghuāhuáng!',
    exampleVi: 'Nhụy hoa nghệ tây quý giá nhuộm món cơm hải sản Tây Ban Nha thành sắc vàng nghệ rực rỡ!',
    usageNote: '💡 Trung Quốc gọi nhụy nghệ tây là 藏红花 ("Hoa đỏ xứ Tây Tạng") vì xưa được chuyển từ Ba Tư qua Tây Tạng vào Trung Nguyên!'
  }),
  makeColorEntry({
    id: 'zh-cl-42', hanzi: '金丝雀黄', traditional: '金絲雀黃', pinyin: 'jīnsīquèhuáng',
    tone: 'Thanh 1 + Thanh 1 + Thanh 4 + Thanh 2', hanViet: 'KIM TY TƯỚC HOÀNG', viPhonetic: 'Chin-xư-chuê-hoáng',
    meaning: 'vàng chim yến hót tươi (canary yellow)', hsk: 6, radical: '金 (Vàng) + 丝 (Tơ mảnh) + 雀 (Chim nhỏ) + 黄',
    vocabId: 'vocab-CLR-U04-W07', enWord: 'canary yellow', emoji: '🐤',
    exampleZh: '这只欢快的小黄鸭颜色就像清脆悦耳的金丝雀黄一样明亮。',
    examplePinyin: 'Zhè zhī huānkuài de xiǎo huángyā yánsè jiù xiàng qīngcuì yuè’ěr de jīnsīquèhuáng yíyàng míngliàng.',
    exampleVi: 'Chú vịt vàng nhỏ vui nhộn này mang màu vàng chim yến hót rạng rỡ trong trẻo.',
    usageNote: '💡 Chim hoàng yến gọi văn hoa là 金丝雀 ("Chim sẻ tơ vàng")!'
  }),
  makeColorEntry({
    id: 'zh-cl-43', hanzi: '金发色', traditional: '金髮色', pinyin: 'jīnfàsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 4', hanViet: 'KIM PHÁT SẮC', viPhonetic: 'Chin-pha-sưa',
    meaning: 'vàng hoe óng (màu tóc blonde)', hsk: 4, radical: '金 (Vàng) + 发 (Tóc) + 色',
    vocabId: 'vocab-CLR-U04-W08', enWord: 'blonde', emoji: '👱‍♀️',
    exampleZh: '童话故事里的长发公主有一头闪闪发光的金发色长辫子！',
    examplePinyin: 'Tónghuà gùshi lǐ de Chángfà Gōngzhǔ yǒu yì tóu shǎnshǎn fāguāng de jīnfàsè cháng biànzi!',
    exampleVi: 'Công chúa Tóc Mây trong truyện cổ tích có mái tóc tết dài màu vàng hoe óng ả!',
    usageNote: '💡 Nói về tóc vàng gọi ngắn 金发 (jīnfà - Kim phát)! Tóc nâu hạt dẻ là 栗发.'
  }),
  makeColorEntry({
    id: 'zh-cl-44', hanzi: '香槟金', traditional: '香檳金', pinyin: 'xiāngbīnjīn',
    tone: 'Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'HƯƠNG TÂN KIM', viPhonetic: 'Xiang-pin-chin',
    meaning: 'vàng nhạt sâm-panh thanh lịch (champagne)', hsk: 5, radical: '香 + 槟 (Phiên âm Champagne) + 金',
    vocabId: 'vocab-CLR-U04-W09', enWord: 'champagne', emoji: '✨',
    exampleZh: '香槟金外壳的笔记本电脑看起来轻薄又高级。',
    examplePinyin: 'Xiāngbīnjīn wàiké de bǐjìběn diànnǎo kàn qǐlái qīngbáo yòu gāojí.',
    exampleVi: 'Chiếc laptop vỏ màu vàng sâm-panh trông vừa mỏng nhẹ vừa sang trọng.',
    usageNote: '💡 Quá quen thuộc khi chọn màu iPhone / điện thoại: 土豪金 (Vàng chói) vs 香槟金 (Vàng sâm-panh) vs 玫瑰金 (Vàng hồng)!'
  }),
  makeColorEntry({
    id: 'zh-cl-45', hanzi: '托帕石黄 / 黄玉色', traditional: '黃玉色', pinyin: 'tuōpàshíhuáng / huángyùsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 2 + Thanh 2', hanViet: 'THÁC PHẠCH THẠCH / HOÀNG NGỌC', viPhonetic: 'Thua-pha-sứ-hoáng',
    meaning: 'vàng ngọc hoàng ngọc (topaz)', hsk: 6, radical: '黄 (Vàng) + 玉 (Ngọc sáng trong)',
    vocabId: 'vocab-CLR-U04-W10', enWord: 'topaz', emoji: '💛',
    exampleZh: '这颗切割完美的宝石在灯光下散发着温暖的托帕石黄。',
    examplePinyin: 'Zhè kē qiēgē wánměi de bǎoshí zài dēngguāng xià sànfā zhe wēnnuǎn de tuōpàshíhuáng.',
    exampleVi: 'Viên đá hoàng ngọc cắt gọt hoàn hảo dưới ánh đèn tỏa sắc vàng hoàng ngọc ấm áp như giọt nắng kết tinh.',
    usageNote: '💡 Tên truyền thống của Topaz trong ngọc học Trung Hoa là 黄玉 (Hoàng ngọc) hoặc phiên âm 托帕石!'
  }),
  makeColorEntry({
    id: 'zh-cl-46', hanzi: '亚麻黄', traditional: '亞麻黃', pinyin: 'yàmáhuáng',
    tone: 'Thanh 4 + Thanh 2 + Thanh 2', hanViet: 'Á MA HOÀNG', viPhonetic: 'Ya-má-hoáng',
    meaning: 'vàng sợi lanh tự nhiên (flaxen)', hsk: 6, radical: '亚 + 麻 (Cây gai lanh trong mái che 广) + 黄',
    vocabId: 'vocab-CLR-U04-W11', enWord: 'flaxen', emoji: '🌾',
    exampleZh: '夏天的凉帽和亚麻衬衣都是自然淡雅的亚麻黄色。',
    examplePinyin: 'Xiàtiān de liángmào hé yàmá chènyī dōu shì zìrán dànyǎ de yàmáhuángsè.',
    exampleVi: 'Mũ cói mùa hè và áo sơ mi lanh mang sắc vàng sợi lanh thanh nhã tự nhiên.',
    usageNote: '💡 亚麻 (Á ma) = Cây lanh / Vải linen tự nhiên thoáng mát!'
  }),
  makeColorEntry({
    id: 'zh-cl-47', hanzi: '阳光黄', traditional: '陽光黃', pinyin: 'yángguānghuáng',
    tone: 'Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'DƯƠNG QUANG HOÀNG', viPhonetic: 'Yáng-coang-hoáng',
    meaning: 'vàng ánh dương rạng rỡ (sunshine)', hsk: 3, radical: '阳 (Mặt trời) + 光 (Ánh sáng tỏa) + 黄',
    vocabId: 'vocab-CLR-U04-W12', enWord: 'sunshine', emoji: '🌞',
    exampleZh: '把卧室涂成充满笑声的阳光黄，每天早上醒来都元气满满！',
    examplePinyin: 'Bǎ wòshì túchéng chōngmǎn xiàoshēng de yángguānghuáng, měitiān zǎoshang xǐnglái dōu yuánqì mǎnmǎn!',
    exampleVi: 'Sơn phòng ngủ sắc vàng ánh dương tươi vui, sáng nào thức dậy cũng tràn đầy năng lượng!',
    usageNote: '💡 阳光 (Dương quang) = Ánh nắng rực rỡ; cũng hay khen bé 阳光开朗 (tính cách tươi sáng, lạc quan)!'
  }),

  // ── UNIT 5: PURPLES & VIOLETS (CLR-U05: 10 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-48', hanzi: '紫罗兰色', traditional: '紫羅蘭色', pinyin: 'zǐluólánsè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 2 + Thanh 4', hanViet: 'TỬ LA LAN SẮC', viPhonetic: 'Chử-lúa-lán-sưa',
    meaning: 'tím hoa violet (violet)', hsk: 5, radical: '紫 (Tím) + 兰 (Hoa lan thơm)',
    vocabId: 'vocab-CLR-U05-W01', enWord: 'violet', emoji: '🪻',
    exampleZh: '彩虹最外层的光芒正是绚丽柔和的紫罗兰色。',
    examplePinyin: 'Cǎihóng zuì wàicéng de guāngmáng zhèngshì xuànlì róuhé de zǐluólánsè.',
    exampleVi: 'Lớp ánh sáng ngoài cùng của cầu vồng chính là sắc tím hoa violet dịu dàng lộng lẫy.',
    usageNote: '💡 Tên loài hoa Violet tiếng Trung đọc âm thơ mộng: 紫罗兰 (Tử La Lan)!'
  }),
  makeColorEntry({
    id: 'zh-cl-49', hanzi: '紫水晶色', traditional: '紫水晶色', pinyin: 'zǐshuǐjīngsè',
    tone: 'Thanh 3 + Thanh 3 + Thanh 1 + Thanh 4', hanViet: 'TỬ THỦY TINH SẮC', viPhonetic: 'Chú-suẩy-ching-sưa',
    meaning: 'tím thạch anh (amethyst)', hsk: 5, radical: '紫 (Tím) + 水 (Trong suốt như nước) + 晶 (3 mặt trời 日 rực sáng!)',
    vocabId: 'vocab-CLR-U05-W02', enWord: 'amethyst', emoji: '🔮',
    exampleZh: '矿洞里天然形成的晶簇在手电筒下闪着梦幻的紫水晶色。',
    examplePinyin: 'Kuàngdòng lǐ tiānrán xíngchéng de jīngcù zài shǒudiàntǒng xià shǎnzhe mènghuàn de zǐshuǐjīngsè.',
    exampleVi: 'Tinh thể thạch anh tím tự nhiên trong hang mỏ lấp lánh sắc tím thạch anh huyền ảo dưới đèn pin.',
    usageNote: '💡 Chữ 晶 (Tinh) ghép TẬN BA chữ 日 (Mặt trời) chồng nhau = Sáng long lanh cực đỉnh! 水晶 = Pha lê/Thạch anh.'
  }),
  makeColorEntry({
    id: 'zh-cl-50', hanzi: '丁香紫', traditional: '丁香紫', pinyin: 'dīngxiāngzǐ',
    tone: 'Thanh 1 + Thanh 1 + Thanh 3', hanViet: 'ĐINH HƯƠNG TỬ', viPhonetic: 'Ting-xiang-chử',
    meaning: 'tím hoa tử đinh hương (lilac)', hsk: 6, radical: '丁 + 香 (Hương thơm ngát) + 紫 (Tím)',
    vocabId: 'vocab-CLR-U05-W04', enWord: 'lilac', emoji: '💐',
    exampleZh: '四月的北方校园里开满了淡雅清香的丁香紫花串。',
    examplePinyin: 'Sìyuè de běifāng xiàoyuán lǐ kāimǎn le dànyǎ qīngxiāng de dīngxiāngzǐ huāchuàn.',
    exampleVi: 'Sân trường miền Bắc tháng Tư nở rộ những chùm hoa tử đinh hương tím thanh tao.',
    usageNote: '💡 丁香 (Đinh hương) vừa là tên hoa Tử đinh hương thơm ngát, vừa là vị nụ đinh hương trong nấu ăn!'
  }),
  makeColorEntry({
    id: 'zh-cl-51', hanzi: '梅子紫', traditional: '梅子紫', pinyin: 'méizizǐ',
    tone: 'Thanh 2 + Nhẹ + Thanh 3', hanViet: 'MAI TỬ TỬ', viPhonetic: 'Mấy-chư-chử',
    meaning: 'tím quả mận chín đậm (plum)', hsk: 5, radical: '木 (Cây mận/mơ 梅) + 紫',
    vocabId: 'vocab-CLR-U05-W05', enWord: 'plum', emoji: '🫐',
    exampleZh: '熟透了的甜李子泛着浓郁诱人的梅子紫。',
    examplePinyin: 'Shútòu le de tián lǐzi fàn zhe nóngyù yòurén de méizizǐ.',
    exampleVi: 'Những quả mận chín mọng tỏa lên sắc tím quả mận đậm đà quyến rũ.',
    usageNote: '💡 Mùa hoa mơ mai xuân là 梅花 (méihuā); quả mận là 李子 / 梅子.'
  }),
  makeColorEntry({
    id: 'zh-cl-52', hanzi: '藕荷紫 / 淡紫红', traditional: '藕荷紫', pinyin: 'ǒuhézǐ / dànzǐhóng',
    tone: 'Thanh 3 + Thanh 2 + Thanh 3', hanViet: 'NGẪU HÀ TỬ', viPhonetic: 'Ẩu-hớ-chử',
    meaning: 'tím hoa cà cổ điển / tím ngó sen (mauve)', hsk: 6, radical: '艹(Cả ngó sen 藕 và hoa sen 荷 đều mang bộ Thảo!) + 紫',
    vocabId: 'vocab-CLR-U05-W06', enWord: 'mauve', emoji: '🪷',
    exampleZh: '古典丝绸旗袍上的藕荷紫显得格外温柔婉约。',
    examplePinyin: 'Gǔdiǎn sīchóu qípáo shàng de ǒuhézǐ xiǎnde géwài wēnróu wǎnyuē.',
    exampleVi: 'Sắc tím ngó sen (mauve) trên tà sườn xám lụa cổ điển trông thật dịu dàng nền nã.',
    usageNote: '💡 Cực kỳ tinh tế: 藕荷 (Ngẫu hà = ngó sen pha sắc cánh hoa sen) là tên màu cung đình truyền thống ứng chuẩn Mauve!'
  }),
  makeColorEntry({
    id: 'zh-cl-53', hanzi: '长春花蓝紫', traditional: '長春花紫', pinyin: 'chángchūnhuāzǐ',
    tone: 'Thanh 2 + Thanh 1 + Thanh 1 + Thanh 3', hanViet: 'TRƯỜNG XUÂN HOA TỬ', viPhonetic: 'Cháng-chuân-hoa-chử',
    meaning: 'tím hoa dừa cạn ánh lam (periwinkle)', hsk: 6, radical: '长春花 (Hoa nở 4 mùa quanh năm) + 紫',
    vocabId: 'vocab-CLR-U05-W07', enWord: 'periwinkle', emoji: '🪻',
    exampleZh: '在美术水彩盒里，蓝与紫之间是清新的长春花蓝紫。',
    examplePinyin: 'Zài měishù shuǐcǎihé lǐ, lán yǔ zǐ zhījiān shì qīngxīn de chángchūnhuā lánzǐ.',
    exampleVi: 'Trong hộp màu nước mỹ thuật, nằm giữa xanh lam và tím chính là sắc tím ánh xanh periwinkle.',
    usageNote: '💡 Hoa dừa cạn sống khỏe quanh năm nên đặt tên là 长春花 ("Hoa bốn mùa đều xuân")!'
  }),
  makeColorEntry({
    id: 'zh-cl-54', hanzi: '桑葚紫', traditional: '桑葚紫', pinyin: 'sāngshènzǐ',
    tone: 'Thanh 1 + Thanh 4 + Thanh 3', hanViet: 'TANG THẬM TỬ', viPhonetic: 'Sang-sân-chử',
    meaning: 'tím quả dâu tằm chín (mulberry)', hsk: 6, radical: '木 (Cây dâu tằm 桑) + 艹(Quả 葚) + 紫',
    vocabId: 'vocab-CLR-U05-W08', enWord: 'mulberry', emoji: '🍇',
    exampleZh: '小时候摘桑葚吃，手指头常常染上美丽的桑葚紫汁液。',
    examplePinyin: 'Xiǎoshíhou zhāi sāngshèn chī, shǒuzhǐtou chángcháng rǎnshàng měilì de sāngshènzǐ zhīyè.',
    exampleVi: 'Hồi nhỏ hái quả dâu tằm ăn, đầu ngón tay hay dính nhuộm sắc nước ép tím dâu tằm.',
    usageNote: '💡 Chữ 桑 (Tang = cây dâu tằm nuôi tằm nhả tơ lụa) gồm 3 bàn tay 又 hái lá dâu trên thân cây 木!'
  }),
  makeColorEntry({
    id: 'zh-cl-55', hanzi: '茄紫色', traditional: '茄紫色', pinyin: 'qiézǐsè',
    tone: 'Thanh 2 + Thanh 3 + Thanh 4', hanViet: 'GIÀ TỬ SẮC', viPhonetic: 'Chế-chử-sưa',
    meaning: 'tím quả cà tím đậm đà (eggplant)', hsk: 5, radical: '艹+ 加 (Quả cà tím 茄子) + 紫',
    vocabId: 'vocab-CLR-U05-W10', enWord: 'eggplant', emoji: '🍆',
    exampleZh: '外皮光滑发亮的茄子穿了一身尊贵的茄紫色外衣。',
    examplePinyin: 'Wàipí guānghuá fāliàng de qiézi chuān le yì shēn zūnguì de qiézǐsè wàiyī.',
    exampleVi: 'Những trái cà tím vỏ bóng mượt khoác lên mình lớp áo tím cà đậm đà đầy sang trọng.',
    usageNote: '💡 Tên tiếng Trung quả cà chua cũng cực hay: 茄 kết hợp 西红 (tây đỏ) = 西红柿 (hoặc 番茄); còn cà tím là 茄子 (qiézi)!'
  }),
  makeColorEntry({
    id: 'zh-cl-56', hanzi: '皇家紫 / 帝王紫', traditional: '皇家紫', pinyin: 'huángjiāzǐ',
    tone: 'Thanh 2 + Thanh 1 + Thanh 3', hanViet: 'HOÀNG GIA TỬ', viPhonetic: 'Hoáng-chia-chử',
    meaning: 'tím hoàng gia vương giả (royal purple)', hsk: 5, radical: '白 + 王 (Vua) + 紫',
    vocabId: 'vocab-CLR-U05-W11', enWord: 'royal purple', emoji: '👑',
    exampleZh: '在古代帝国，只有王室才能穿着昂贵的皇家紫色丝袍。',
    examplePinyin: 'Zài gǔdài dìguó, zhǐyǒu wángshì cáinéng chuānzhe ángguì de huángjiāzǐ sè sīpáo.',
    exampleVi: 'Thời cổ đại, chỉ có hoàng thất mới được khoác tấm áo choàng lụa màu tím hoàng gia đắt giá.',
    usageNote: '💡 Cũng như "Royal blue", chữ 皇家 (Hoàng gia) ghép trực tiếp trước màu sắc rất sang trọng!'
  }),
  makeColorEntry({
    id: 'zh-cl-57', hanzi: '蓟紫 / 紫蓟色', traditional: '薊紫', pinyin: 'jìzǐsè',
    tone: 'Thanh 4 + Thanh 3 + Thanh 4', hanViet: 'KẾ TỬ', viPhonetic: 'Chi-chử-sưa',
    meaning: 'tím hoa kế gai Scotland (thistle)', hsk: 6, radical: '艹(Thảo) + 鱼 + 刂(Lá có gai nhọn!) + 紫',
    vocabId: 'vocab-CLR-U05-W12', enWord: 'thistle', emoji: '🟣',
    exampleZh: '苏格兰高地山坡上绽放着坚韧美丽的蓟紫色花球。',
    examplePinyin: 'Sūgélán gāodì shānpō shàng zhànfàng zhe jiānrèn měilì de jìzǐsè huāqiú.',
    exampleVi: 'Trên sườn cao nguyên Scotland nở rộ những bông hoa kế gai màu tím bền bỉ.',
    usageNote: '💡 Chữ 蓟 chính là biểu tượng quốc hoa hoa Kế gai của Scotland!'
  }),

  // ── UNIT 6: ORANGES, COPPERS & AUTUMNS (CLR-U06: 11 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-58', hanzi: '橘黄色 / 柑橘橙', traditional: '橘黃色', pinyin: 'júhuángsè',
    tone: 'Thanh 2 + Thanh 2 + Thanh 4', hanViet: 'QUẤT HOÀNG SẮC', viPhonetic: 'Chúy-hoáng-sưa',
    meaning: 'cam quýt rực rỡ (tangerine)', hsk: 4, radical: '木 (Cây quýt 橘) + 黄',
    vocabId: 'vocab-CLR-U06-W01', enWord: 'tangerine', emoji: '🍊',
    exampleZh: '秋天果园里的砂糖橘结成了诱人的橘黄色小灯笼。',
    examplePinyin: 'Qiūtiān guǒyuán lǐ de shātángjú jiéchéng le yòurén de júhuángsè xiǎo dēnglong.',
    exampleVi: 'Vườn cây mùa thu kết từng trái quýt ngọt tựa đèn lồng nhỏ màu cam quýt hấp dẫn.',
    usageNote: '💡 Từ 橘 (Qủa quýt) phát triển thành cụm màu cực phổ biến ở Trung Quốc: 橘色 (màu cam quýt)!'
  }),
  makeColorEntry({
    id: 'zh-cl-59', hanzi: '蜜桃色 / 桃红色', traditional: '蜜桃色', pinyin: 'mìtáosè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'MẬT ĐÀO SẮC', viPhonetic: 'Mi-tháo-sưa',
    meaning: 'cam hồng quả đào (peach)', hsk: 4, radical: '密 + 虫 (Mật ngọt) + 木 + 兆 (Đào tiên)',
    vocabId: 'vocab-CLR-U06-W02', enWord: 'peach', emoji: '🍑',
    exampleZh: '圆滚滚水嫩的水蜜桃披着粉嫩清甜的蜜桃色外皮。',
    examplePinyin: 'Yuángǔngǔn shuǐnèn de shuǐmìtáo pī zhe fěnnèn qīngtián de mìtáosè wàipí.',
    exampleVi: 'Trái đào mật mọng nước tròn xoe khoác lớp vỏ màu cam hồng đào dịu ngọt.',
    usageNote: '💡 Thủy mật đào (水蜜桃 shuǐmìtáo) là loại đào thơm ngọt lừng nổi tiếng!'
  }),
  makeColorEntry({
    id: 'zh-cl-60', hanzi: '杏黄色', traditional: '杏黃色', pinyin: 'xìnghuángsè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'HẠNH HOÀNG SẮC', viPhonetic: 'Xing-hoáng-sưa',
    meaning: 'vàng cam quả mơ (apricot)', hsk: 5, radical: '木 (Cây mơ 杏) + 口 (Quả ngọt dưới tán cây)',
    vocabId: 'vocab-CLR-U06-W03', enWord: 'apricot', emoji: '🟠',
    exampleZh: '古代帝王常穿明黄略带温暖的杏黄色袍服。',
    examplePinyin: 'Gǔdài dìwáng cháng chuān mínghuáng lüè dài wēnnuǎn de xìnghuángsè páofú.',
    exampleVi: 'Hoàng đế xưa thường mặc long bào màu vàng mơ ấm áp rực rỡ.',
    usageNote: '💡 Đứng một chữ 杏 (Hạnh) chỉ quả mơ vàng, cùng họ trong 银杏 (Cây ngân hạnh / bạch quả lá vàng rực mùa thu)!'
  }),
  makeColorEntry({
    id: 'zh-cl-61', hanzi: '赤陶色 / 陶土色', traditional: '赤陶色', pinyin: 'chìtáosè',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'XÍCH ĐÀO SẮC', viPhonetic: 'Chư-tháo-sưa',
    meaning: 'cam đất nung gốm thô (terracotta)', hsk: 6, radical: '赤 (Đỏ đất son) + 阝+ 缶 (Bình gốm nung 陶)',
    vocabId: 'vocab-CLR-U06-W04', enWord: 'terracotta', emoji: '🏺',
    exampleZh: '地中海小镇的红瓦屋顶和花盆都是质朴温暖的赤陶色。',
    examplePinyin: 'Dìzhōnghǎi xiǎozhèn de hóngwǎ wūdǐng hé huāpén dōu shì zhìpǔ wēnnuǎn de chìtáosè.',
    exampleVi: 'Mái ngói và chậu hoa ở thị trấn Địa Trung Hải mang sắc cam đất nung mộc mạc ấm áp.',
    usageNote: '💡 Đội quân đất nung nổi tiếng ở Tây An gọi là 兵马俑 (Bīngmǎyǒng), chất liệu gốm nung chính là 陶 (Đào/gốm)!'
  }),
  makeColorEntry({
    id: 'zh-cl-62', hanzi: '青铜色', traditional: '青銅色', pinyin: 'qīngtóngsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'THANH ĐỒNG SẮC', viPhonetic: 'Ching-thúng-sưa',
    meaning: 'nâu đồng cổ ánh kim (bronze)', hsk: 5, radical: '青 + 钅(Kim loại đồng 铜)',
    vocabId: 'vocab-CLR-U06-W05', enWord: 'bronze', emoji: '🥉',
    exampleZh: '古代精美的青铜器和奥运会铜牌都呈现出古朴庄重的青铜色。',
    examplePinyin: 'Gǔdài jīngměi de qīngtóngqì hé Àoyùnhuì tóngpái dōu chéngxiàn chū gǔpǔ zhuāngzhòng de qīngtóngsè.',
    exampleVi: 'Đồ đồng cổ tinh xảo và huy chương đồng Olympic đều mang sắc nâu đồng thanh lịch trang nghiêm.',
    usageNote: '💡 Tại sao đồng đỏ thiếc oxy hóa lại gọi là 青铜 ("Đồng xanh")? Vì đồ đồng cổ ngả lớp gỉ rêu xanh tuyệt đẹp, huy chương đồng gọi ngắn là 铜牌!'
  }),
  makeColorEntry({
    id: 'zh-cl-63', hanzi: '紫铜色 / 铜色', traditional: '紫銅色', pinyin: 'zǐtóngsè / tóngsè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'TỬ ĐỒNG SẮC', viPhonetic: 'Chử-thúng-sưa',
    meaning: 'đỏ đồng ánh kim (copper)', hsk: 5, radical: '钅(Kim loại đồng đỏ) + 同',
    vocabId: 'vocab-CLR-U06-W06', enWord: 'copper', emoji: '🪙',
    exampleZh: '新铸造的铜锅在厨房里闪着温暖明亮的紫铜色光晕。',
    examplePinyin: 'Xīn zhùzào de tóngguō zài chúfáng lǐ shǎnzhe wēnnuǎn míngliàng de zǐtóngsè guāngyùn.',
    exampleVi: 'Chiếc nồi đồng mới đúc tỏa ánh sáng đỏ đồng ánh kim ấm áp lấp lánh trong căn bếp.',
    usageNote: '💡 铜 (Cu - Đồng) = kim loại dẫn điện tuyệt vời nằm bên trong lõi dây cáp!'
  }),
  makeColorEntry({
    id: 'zh-cl-64', hanzi: '赭石色 / 焦糖棕', traditional: '赭石色', pinyin: 'zhěshísè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'GIẢ THẠCH SẮC', viPhonetic: 'Chở-sứ-sưa',
    meaning: 'cam nâu đất Siena Ý (sienna)', hsk: 6, radical: '赤 + 者 (Đất nung đỏ nâu) + 石',
    vocabId: 'vocab-CLR-U06-W07', enWord: 'sienna', emoji: '🟤',
    exampleZh: '意大利托斯卡纳古城的砖墙散发着阳光烘烤后的赭石色。',
    examplePinyin: 'Yìdàlì Tuōsīkǎnà gǔchéng de zhuānqiáng sànfā zhe yángguāng hōngkǎo hòu de zhěshísè.',
    exampleVi: 'Tường gạch cổ thị trấn Toscana nước Ý tỏa sắc cam nâu đất nung vàng rực dưới nắng.',
    usageNote: '💡 Thuật ngữ họa sĩ sơn dầu chuyên dùng gọi hai tông Sienna sống/nung (生赭 & 熟赭)!'
  }),
  makeColorEntry({
    id: 'zh-cl-65', hanzi: '焦橙色', traditional: '焦橙色', pinyin: 'jiāochéngsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'TIÊU TRỪNG SẮC', viPhonetic: 'Cheo-chấng-sưa',
    meaning: 'cam cháy rực cá tính (burnt orange)', hsk: 6, radical: '隹 + 灬(Lửa nướng cháy sém 焦!) + 橙',
    vocabId: 'vocab-CLR-U06-W08', enWord: 'burnt orange', emoji: '🔥',
    exampleZh: '深秋枫树林呈现着浓郁厚重的焦橙色和金红。',
    examplePinyin: 'Shēnqiū fēngshùlín chéngxiàn zhe nóngyù hòuzhòng de jiāochéngsè hé jīnhóng.',
    exampleVi: 'Rừng phong cuối thu nhuộm sắc cam cháy đậm đà hòa cùng vàng đỏ.',
    usageNote: '💡 Chữ 焦 có 4 chấm lửa 灬 dưới bụng con chim nướng 隹 → nghĩa gốc là "cháy sém/rám lửa" (tiêu điểm / cam cháy)!'
  }),
  makeColorEntry({
    id: 'zh-cl-66', hanzi: '日落橙', traditional: '日落橙', pinyin: 'rìluòchéng',
    tone: 'Thanh 4 + Thanh 4 + Thanh 2', hanViet: 'NHẬT LẠC TRỪNG', viPhonetic: 'Rư-luô-chấng',
    meaning: 'cam hoàng hôn ráng chiều (sunset orange)', hsk: 4, radical: '日 (Mặt trời) + 落 (Lặn xuống) + 橙',
    vocabId: 'vocab-CLR-U06-W10', enWord: 'sunset orange', emoji: '🌇',
    exampleZh: '海上日落时分，天际线烧起一道醉人的日落橙光影。',
    examplePinyin: 'Hǎishàng rìluò shífēn, tiānjìxiàn shāoqǐ yí dào zuìrén de rìluòchéng guāngyǐng.',
    exampleVi: 'Khoảnh khắc hoàng hôn trên biển, chân trời rực cháy dải ánh sáng cam ráng chiều say đắm.',
    usageNote: '💡 Đọc cực êm tai: 日落 (Mặt trời lặn / Hoàng hôn) + 橙 (Màu cam)!'
  }),
  makeColorEntry({
    id: 'zh-cl-67', hanzi: '姜黄色', traditional: '薑黃色', pinyin: 'jiānghuángsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'KHƯƠNG HOÀNG SẮC', viPhonetic: 'Chiang-hoáng-sưa',
    meaning: 'cam vàng củ gừng ấm (ginger)', hsk: 5, radical: '艹(Thảo) + 姜 (Củ gừng cay ấm) + 黄',
    vocabId: 'vocab-CLR-U06-W11', enWord: 'ginger', emoji: '🫚',
    exampleZh: '这只可爱的小橘猫其实有着一身软萌的姜黄色虎斑条纹！',
    examplePinyin: 'Zhè zhī kě’ài de xiǎo júmāo qíshí yǒuzhe yì shēn ruǎnméng de jiānghuángsè hǔbān tiáowén!',
    exampleVi: 'Chú mèo mướp nhỏ dễ thương này thực ra khoác bộ lông vằn hổ màu cam gừng cực ấm áp!',
    usageNote: '💡 Gừng tươi dùng nấu ăn là 生姜 (shēngjiāng), màu vàng cam của củ gừng là 姜黄!'
  }),
  makeColorEntry({
    id: 'zh-cl-68', hanzi: '南瓜橙', traditional: '南瓜橙', pinyin: 'nánguāchéng',
    tone: 'Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'NAM QUA TRỪNG', viPhonetic: 'Nán-coa-chấng',
    meaning: 'cam quả bí ngô mùa gặt (pumpkin)', hsk: 4, radical: '南 (Phương Nam) + 瓜 (Quả bí dưa) + 橙',
    vocabId: 'vocab-CLR-U06-W12', enWord: 'pumpkin', emoji: '🎃',
    exampleZh: '十月农场里的大南瓜全都长得像灯笼一般圆溜溜的南瓜橙！',
    examplePinyin: 'Shíyuè nóngchǎng lǐ de dà nánguā quándōu zhǎng de xiàng dēnglong yìbān yuánliūliū de nánguāchéng!',
    exampleVi: 'Những trái bí ngô khổng lồ ở nông trại tháng Mười quả nào cũng tròn xoe màu cam bí ngô tựa đèn lồng!',
    usageNote: '💡 Bốn loại "Quả dưa/bí phương hướng" siêu thú vị của tiếng Trung: 西瓜 (Dưa hấu - Tây qua), 南瓜 (Bí ngô - Nam qua), 冬瓜 (Bí đao - Đông qua), 黄瓜 (Dưa chuột)!'
  }),

  // ── UNIT 7: BROWNS & EARTH TONES (CLR-U07: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-69', hanzi: '巧克力色', traditional: '巧克力色', pinyin: 'qiǎokèlìsè',
    tone: 'Thanh 3 + Thanh 4 + Thanh 4 + Thanh 4', hanViet: 'XẢO KHẮC LỰC SẮC', viPhonetic: 'Chẻo-khơ-li-sưa',
    meaning: 'nâu sô-cô-la ngọt ngào (chocolate)', hsk: 3, radical: '巧 + 克 + 力 (Phiên âm chuẩn Chocolate!)',
    vocabId: 'vocab-CLR-U07-W01', enWord: 'chocolate', emoji: '🍫',
    exampleZh: '这只棕毛拉布拉多小狗有着丝滑诱人的巧克力色皮毛。',
    examplePinyin: 'Zhè zhī zōngmáo Lābùlāduō xiǎogǒu yǒuzhe sīhuá yòurén de qiǎokèlìsè pímáo.',
    exampleVi: 'Chú cún Labrador này có bộ lông màu nâu sô-cô-la mượt mà ngọt ngào.',
    usageNote: '💡 Cách phiên âm thiên tài của 巧克力 (Chocolate = Khéo léo 巧 + Khắc phục 克 + Sức lực 力)!'
  }),
  makeColorEntry({
    id: 'zh-cl-70', hanzi: '咖啡色', traditional: '咖啡色', pinyin: 'kāfēisè',
    tone: 'Thanh 1 + Thanh 1 + Thanh 4', hanViet: 'CA PHÊ SẮC', viPhonetic: 'Kha-phây-sưa',
    meaning: 'nâu cà phê đậm đà (coffee)', hsk: 2, radical: '口 (Miệng nhấp cà phê trên cả hai chữ 咖啡!)',
    vocabId: 'vocab-CLR-U07-W02', enWord: 'coffee', emoji: '☕',
    exampleZh: '画画的时候，孩子最爱用深深的咖啡色来画古老的大树干。',
    examplePinyin: 'Huàhuà de shíhou, háizi zuì ài yòng shēnshēn de kāfēisè lái huà gǔlǎo de dà shùgàn.',
    exampleVi: 'Khi vẽ tranh, bé hay dùng sắc nâu cà phê đậm để tô thân cây cổ thụ.',
    usageNote: '💡 Khẩu ngữ Trung Quốc dùng 咖啡色 còn phổ biến hơn cả 棕色 khi nói về màu nâu!'
  }),
  makeColorEntry({
    id: 'zh-cl-71', hanzi: '板栗棕 / 栗色', traditional: '栗色', pinyin: 'lìsè / bǎnlìzōng',
    tone: 'Thanh 4 + Thanh 4', hanViet: 'LẬT SẮC', viPhonetic: 'Li-sưa',
    meaning: 'nâu hạt dẻ ấm áp (chestnut)', hsk: 5, radical: '西 + 木 (Cây dẻ rừng) + 色',
    vocabId: 'vocab-CLR-U07-W03', enWord: 'chestnut', emoji: '🌰',
    exampleZh: '糖炒栗子出锅时，外壳散发着温暖光亮的板栗棕！',
    examplePinyin: 'Tángchǎo lìzi chūguō shí, wàiké sànfā zhe wēnnuǎn guāngliàng de bǎnlìzōng!',
    exampleVi: 'Hạt dẻ rang đường vừa ra chảo, lớp vỏ tỏa sắc nâu hạt dẻ bóng bẩy ấm áp!',
    usageNote: '💡 Hạt dẻ nướng Bắc Kinh (糖炒栗子) rất nổi tiếng; vỏ bóng màu nâu hạt dẻ đặc trưng.'
  }),
  makeColorEntry({
    id: 'zh-cl-72', hanzi: '焦糖色', traditional: '焦糖色', pinyin: 'jiāotángsè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'TIÊU ĐƯỜNG SẮC', viPhonetic: 'Cheo-tháng-sưa',
    meaning: 'nâu kẹo caramen ngọt béo (caramel)', hsk: 5, radical: '焦 (Chưng cháy vàng) + 米 (Đường ngọt 糖)',
    vocabId: 'vocab-CLR-U07-W04', enWord: 'caramel', emoji: '🍮',
    exampleZh: '布丁顶部淋着一圈亮晶晶甜甜的焦糖色糖浆！',
    examplePinyin: 'Bùdīng dǐngbù lín zhe yì quān liàngjīngjīng tiántián de jiāotángsè tángjiāng!',
    exampleVi: 'Trên đỉnh bánh flan rưới vòng si-rô đường thắng màu nâu caramen bóng loáng ngọt ngào!',
    usageNote: '💡 Tên cực sát công thức làm bánh: 焦 (đun lửa vàng sém) + 糖 (đường) = Caramen!'
  }),
  makeColorEntry({
    id: 'zh-cl-73', hanzi: '红木色 / 桃花心木色', traditional: '紅木色', pinyin: 'hóngmùsè',
    tone: 'Thanh 2 + Thanh 4 + Thanh 4', hanViet: 'HỒNG MỘC SẮC', viPhonetic: 'Húng-mu-sưa',
    meaning: 'nâu đỏ gỗ gụ quý (mahogany)', hsk: 6, radical: '红 (Đỏ sẫm) + 木 (Gỗ cứng quý hiếm)',
    vocabId: 'vocab-CLR-U07-W05', enWord: 'mahogany', emoji: '🪵',
    exampleZh: '音乐厅里典雅的大钢琴木壳采用昂贵的红木色抛光。',
    examplePinyin: 'Yīnyuètīng lǐ diǎnyǎ de dà gāngqín mùké cǎiyòng ángguì de hóngmùsè pāoguāng.',
    exampleVi: 'Vỏ gỗ cây đại dương cầm cổ điển trong nhà hát được đánh bóng sắc nâu đỏ gỗ gụ đắt giá.',
    usageNote: '💡 Ở Việt Nam & Trung Quốc đều ưa chuộng nội thất 红木 (Gỗ gụ / gỗ cẩm lai đỏ quý tộc).'
  }),
  makeColorEntry({
    id: 'zh-cl-74', hanzi: '胡桃木色', traditional: '胡桃木色', pinyin: 'hútáomùsè',
    tone: 'Thanh 2 + Thanh 2 + Thanh 4 + Thanh 4', hanViet: 'HỒ ĐÀO MỘC SẮC', viPhonetic: 'Hú-tháo-mu-sưa',
    meaning: 'nâu gỗ óc chó trầm tĩnh (walnut)', hsk: 6, radical: '胡 (Phương Tây/Hồ) + 木 + 桃 (Quả đào có nhân nhăn)',
    vocabId: 'vocab-CLR-U07-W06', enWord: 'walnut', emoji: '🌰',
    exampleZh: '安静书房里的书架用温润的深胡桃木色木板制成。',
    examplePinyin: 'Ānjìng shūfáng lǐ de shūjià yòng wēnrùn de shēn hútáomùsè mùbǎn zhìchéng.',
    exampleVi: 'Giá sách trong phòng đọc yên tĩnh đóng từ tấm gỗ nâu óc chó đậm trầm ấm.',
    usageNote: '💡 Hạt óc chó ăn bổ não là 核桃 (hétao); gỗ óc chó mỹ nghệ là 胡桃木 (Hồ đào mộc)!'
  }),
  makeColorEntry({
    id: 'zh-cl-75', hanzi: '乌贼墨色 / 怀旧棕', traditional: '懷舊棕', pinyin: 'wūzéimòsè / huáijiùzōng',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4 + Thanh 4', hanViet: 'Ô TẶC MẶC SẮC / HOÀI CỰU TÔNG', viPhonetic: 'U-chấy-mô-sưa',
    meaning: 'nâu mực sepia hoài cổ (sepia)', hsk: 6, radical: '黑 (Mực đen 墨 từ túi mực con mực 乌贼)',
    vocabId: 'vocab-CLR-U07-W07', enWord: 'sepia', emoji: '📷',
    exampleZh: '给老照片加一点怀旧乌贼墨色滤镜，立刻像跨越了百年时光！',
    examplePinyin: 'Gěi lǎo zhàopiàn jiā yìdiǎn huáijiù wūzéimòsè lǜjìng, lìkè xiàng kuàyuè le bǎinián shíguāng!',
    exampleVi: 'Thêm chút bộ lọc màu sepia nâu hoài cổ cho tấm ảnh, lập tức trông như vượt dòng thời gian trăm năm!',
    usageNote: '💡 Ngày xưa họa sĩ châu Âu dùng túi mực con mực nang (乌贼墨) pha màu nâu nên chữ Sepia chính là "nâu mực nang"!'
  }),
  makeColorEntry({
    id: 'zh-cl-76', hanzi: '榛褐色', traditional: '榛褐色', pinyin: 'zhēnhèsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 4', hanViet: 'TRĂN HẠT SẮC', viPhonetic: 'Chân-hơ-sưa',
    meaning: 'nâu hạt phỉ ánh xanh (hazel)', hsk: 6, radical: '木 (Cây phỉ 榛) + 衤(Màu nâu thô áo vải)',
    vocabId: 'vocab-CLR-U07-W08', enWord: 'hazel', emoji: '👁️',
    exampleZh: '林中松鼠最喜欢藏起满颊像眼睛般透亮的榛褐色榛果。',
    examplePinyin: 'Línzhōng sōngshǔ zuì xǐhuan cángqǐ mǎn jiá xiàng yǎnjīng bān tòuliàng de zhēnhèsè zhēnguǒ.',
    exampleVi: 'Sóc trong rừng thích nhất giấu đầy hai má những hạt phỉ màu nâu ánh lục óng ả.',
    usageNote: '💡 Sô-cô-la hạt phỉ kinh điển vị "Hazelnut" gọi là 榛果 (zhēnguǒ)!'
  }),
  makeColorEntry({
    id: 'zh-cl-77', hanzi: '肉桂棕', traditional: '肉桂棕', pinyin: 'ròuguìzōng',
    tone: 'Thanh 4 + Thanh 4 + Thanh 1', hanViet: 'NHỤC QUẾ TÔNG', viPhonetic: 'Râu-cuây-chung',
    meaning: 'nâu vỏ quế thơm cay (cinnamon)', hsk: 6, radical: '肉 (Thịt vỏ dày) + 木 (Cây quế 桂) + 棕',
    vocabId: 'vocab-CLR-U07-W09', enWord: 'cinnamon', emoji: '🥨',
    exampleZh: '刚烤好的苹果派撒上香味扑鼻的肉桂棕粉末，暖到心窝里！',
    examplePinyin: 'Gāng kǎohǎo de píngguǒpài sǎshàng xiāngwèi pūbí de ròuguìzōng fěnmò, nuǎndào xīnwō lǐ!',
    exampleVi: 'Bánh táo mới nướng rắc bột quế nâu thơm nức mũi ấm sực cả trái tim!',
    usageNote: '💡 Hoa quế Trung Hoa là 桂花 (guìhuā); gia vị vỏ quế cuộn tròn là 肉桂 (ròuguì)!'
  }),
  makeColorEntry({
    id: 'zh-cl-78', hanzi: '米色 / 米白色', traditional: '米色', pinyin: 'mǐsè / mǐbáisè',
    tone: 'Thanh 3 + Thanh 4', hanViet: 'MỄ SẮC', viPhonetic: 'Mỉ-sưa',
    meaning: 'nâu be / trắng ngà nhẹ (beige)', hsk: 4, radical: '米 (Mễ - Hạt gạo vàng ngà tự nhiên)',
    vocabId: 'vocab-CLR-U07-W10', enWord: 'beige', emoji: '🌾',
    exampleZh: '这套米色的风衣温柔大方，怎么搭配都非常和谐。',
    examplePinyin: 'Zhè tào mǐsè de fēngyī wēnróu dàfāng, zěnme dāpèi dōu fēicháng héxié.',
    exampleVi: 'Chiếc áo măng-tô màu be nhã nhặn phối kiểu nào cũng hài hòa dịu mắt.',
    usageNote: '💡 Dễ nhớ vô cùng: 米 (Gạo) + 色 (Màu) = Màu gạo sữa/màu be (Beige)!'
  }),
  makeColorEntry({
    id: 'zh-cl-79', hanzi: '灰褐色 / 灰棕色', traditional: '灰褐色', pinyin: 'huīhèsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 4', hanViet: 'HÔI HẠT SẮC', viPhonetic: 'Huây-hơ-sưa',
    meaning: 'nâu xám lông chuột thanh lịch (taupe)', hsk: 6, radical: '灰 (Xám tro) + 褐 (Nâu đậm)',
    vocabId: 'vocab-CLR-U07-W11', enWord: 'taupe', emoji: '🐭',
    exampleZh: '建筑师选用低调高级的灰褐色石头铺设现代广场地板。',
    examplePinyin: 'Jiànzhùshī xuǎnyòng dīdiào gāojí de huīhèsè shítou pūshè xiàndài guǎngchǎng dìbǎn.',
    exampleVi: 'Kiến trúc sư chọn đá màu nâu xám trầm sang trọng lát nền quảng trường hiện đại.',
    usageNote: '💡 Ghép hoàn hảo hai màu gốc: 灰 (Xám) + 褐 (Nâu) = Nâu xám!'
  }),
  makeColorEntry({
    id: 'zh-cl-80', hanzi: '卡其色', traditional: '卡其色', pinyin: 'kǎqísè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'TẠP KỲ SẮC', viPhonetic: 'Khả-chí-sưa',
    meaning: 'nâu kaki dã ngoại (khaki)', hsk: 5, radical: '卡 + 其 (Phiên âm chuẩn từ Khaki!)',
    vocabId: 'vocab-CLR-U07-W12', enWord: 'khaki', emoji: '🥾',
    exampleZh: '去野外自然博物馆露营，探险队员都穿上了耐磨的卡其色工装裤。',
    examplePinyin: 'Qù yěwài zìrán bówùguǎn lùyíng, tànxiǎnduìyuán dōu chuānshàng le nàimó de kǎqísè gōngzhuāngkù.',
    exampleVi: 'Đi cắm trại thám hiểm tự nhiên, các bạn đều mặc quần túi hộp màu kaki bền bỉ.',
    usageNote: '💡 Từ gốc Ba Tư "Khak" (bụi đất) -> tiếng Anh "Khaki" -> phiên âm tiếng Trung 卡其色 (kǎqísè)!'
  }),

  // ── UNIT 8: BLACKS, GREYS & METALLICS (CLR-U08: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-81', hanzi: '黑曜石黑', traditional: '黑曜石黑', pinyin: 'hēiyàoshíhēi',
    tone: 'Thanh 1 + Thanh 4 + Thanh 2 + Thanh 1', hanViet: 'HẮC DIỆU THẠCH', viPhonetic: 'Hây-dao-sứ-hây',
    meaning: 'đen đá núi lửa bóng bẩy (obsidian)', hsk: 6, radical: '黑 (Đen) + 日 (Ánh bóng 曜) + 石 (Đá núi lửa)',
    vocabId: 'vocab-CLR-U08-W01', enWord: 'obsidian', emoji: '🌋',
    exampleZh: '火山熔岩急速冷却后，会凝结成如镜面般发亮的黑曜石黑！',
    examplePinyin: 'Huǒshān róngyán jísù lěngquè hòu, huì níngjié chéng rú jìngmiàn bān fāliàng de hēiyàoshíhēi!',
    exampleVi: 'Dung nham núi lửa nguội siêu nhanh sẽ kết tinh thành màu đen đá núi lửa bóng loáng như gương!',
    usageNote: '💡 Bạn nào chơi Minecraft chắc chắn quen mê mẩn khối 黑曜石 (Obsidian) siêu cứng này!'
  }),
  makeColorEntry({
    id: 'zh-cl-82', hanzi: '乌黑 / 墨黑色', traditional: '烏黑 / 墨黑色', pinyin: 'wūhēi / mòhēisè',
    tone: 'Thanh 1 + Thanh 1', hanViet: 'Ô HẮC / MẶC HẮC', viPhonetic: 'U-hây',
    meaning: 'đen nhánh gỗ mun tuyền (jet black)', hsk: 5, radical: '乌 (Con quạ đen 乌 không thấy chấm mắt) + 黑',
    vocabId: 'vocab-CLR-U08-W02', enWord: 'jet black', emoji: '🖤',
    exampleZh: '小宝宝天生有一头浓密乌黑发亮的小卷发。',
    examplePinyin: 'Xiǎo bǎobao tiānshēng yǒu yì tóu nóngmì wūhēi fāliàng de xiǎo juǎnfà.',
    exampleVi: 'Em bé sinh ra đã có mái tóc xoăn dày đen nhánh bóng mượt.',
    usageNote: '💡 Mẹo văn học: khen tóc đen mượt hoặc đôi mắt đen láy người Trung hay dùng nhất 乌黑 (Ô hắc)!'
  }),
  makeColorEntry({
    id: 'zh-cl-83', hanzi: '炭灰色', traditional: '炭灰色', pinyin: 'tànhuīsè',
    tone: 'Thanh 4 + Thanh 1 + Thanh 4', hanViet: 'THÁN HÔI SẮC', viPhonetic: 'Than-huây-sưa',
    meaning: 'xám than củi trầm mặc (charcoal)', hsk: 5, radical: '山 + 火 (Than đốt lò 炭!) + 火 + 厂 (Tro tàn 灰)',
    vocabId: 'vocab-CLR-U08-W03', enWord: 'charcoal', emoji: '🪨',
    exampleZh: '素描纸上，炭笔留下的深深炭灰色让立体阴影更加生动。',
    examplePinyin: 'Sùmiáozhǐ shàng, tànbǐ liúxià de shēnshēn tànhuīsè ràng lìtǐ yīnyǐng gèngjiā shēngdòng.',
    exampleVi: 'Trên giấy ký họa, nét chì than màu xám than tạo khối bóng 3D sống động hẳn lên.',
    usageNote: '💡 Phân biệt siêu thú vị: 炭 (Than đang cháy đỏ/than đen dưới núi đá) vs 灰 (Lớp tro tàn trắng xám cầm trong tay sau khi lửa tắt)!'
  }),
  makeColorEntry({
    id: 'zh-cl-84', hanzi: '银色', traditional: '銀色', pinyin: 'yínsè',
    tone: 'Thanh 2 + Thanh 4', hanViet: 'NGÂN SẮC', viPhonetic: 'Ín-sưa',
    meaning: 'màu bạc ánh kim (silver)', hsk: 3, radical: '钅(Kim loại bạc 银) + 艮',
    vocabId: 'vocab-CLR-U08-W04', enWord: 'silver', emoji: '🥈',
    exampleZh: '那列银色的磁悬浮列车像银龙一样在大地上飞驰！',
    examplePinyin: 'Nà liè yínsè de cíxuánfú lièchē xiàng yínlóng yíyàng zài dàdì shàng fēichí!',
    exampleVi: 'Đoàn tàu đệm từ màu bạc lướt đi trên mặt đất nhanh tựa rồng bạc!',
    usageNote: '💡 银行 (Ngân hàng - yínháng) bắt nguồn từ thời xưa chứa thỏi bạc 银!'
  }),
  makeColorEntry({
    id: 'zh-cl-85', hanzi: '铂金色 / 白金色', traditional: '鉑金色', pinyin: 'bójīnsè / báijīnsè',
    tone: 'Thanh 2 + Thanh 1 + Thanh 4', hanViet: 'BẠCH KIM SẮC', viPhonetic: 'Búa-chin-sưa',
    meaning: 'bạch kim quý hiếm (platinum)', hsk: 6, radical: '钅(Kim loại quý 铂) + 金 (Vàng)',
    vocabId: 'vocab-CLR-U08-W05', enWord: 'platinum', emoji: '💍',
    exampleZh: '科学实验室的精密天线常采用耐腐蚀的铂金色金属制造。',
    examplePinyin: 'Kēxué shíyànshì de jīngmì tiānxiàn cháng cǎiyòng nài fǔshí de bójīnsè jīnshǔ zhìzào.',
    exampleVi: 'Ăng-ten chính xác trong phòng thí nghiệm dùng kim loại màu bạch kim chống ăn mòn.',
    usageNote: '💡 Nguyên tố Platinum (Pt) = 铂 (có bộ Kim 钅+ 白 = Bạch kim)!'
  }),
  makeColorEntry({
    id: 'zh-cl-86', hanzi: '石墨灰', traditional: '石墨灰', pinyin: 'shímòhuī',
    tone: 'Thanh 2 + Thanh 4 + Thanh 1', hanViet: 'THẠCH MẶC HÔI', viPhonetic: 'Sứ-mô-huây',
    meaning: 'xám than chì khoáng sản (graphite)', hsk: 6, radical: '石 (Đá) + 墨 (Mực viết màu xám chì 黑色 + 土)',
    vocabId: 'vocab-CLR-U08-W06', enWord: 'graphite', emoji: '✏️',
    exampleZh: '铅笔芯用的天然矿石呈现出沉稳深邃的石墨灰！',
    examplePinyin: 'Qiānbǐxīn yòng de tiānrán kuàngshí chéngxiàn chū chénwěn shēnsuì de shímòhuī!',
    exampleVi: 'Khoáng chất làm ruột bút chì tự nhiên mang sắc xám than chì trầm ổn!',
    usageNote: '💡 Tên khoa học siêu chuẩn: 石 (Đá) + 墨 (Mực viết) = Đá mực viết = Than chì (Graphite)!'
  }),
  makeColorEntry({
    id: 'zh-cl-87', hanzi: '石板灰', traditional: '石板灰', pinyin: 'shíbǎnhuī',
    tone: 'Thanh 2 + Thanh 3 + Thanh 1', hanViet: 'THẠCH BẢN HÔI', viPhonetic: 'Sứ-pản-huây',
    meaning: 'xám đá phiến sắc lạnh (slate)', hsk: 6, radical: '石 (Đá) + 板 (Phiến phẳng) + 灰',
    vocabId: 'vocab-CLR-U08-W07', enWord: 'slate', emoji: '🏛️',
    exampleZh: '欧洲古老城堡的尖塔顶部多采用防水的石板灰色瓦片。',
    examplePinyin: 'Ōuzhōu gǔlǎo chéngbǎo de jiāntǎ dǐngbù duō cǎiyòng fángshuǐ de shíbǎnhuīsè wǎpiàn.',
    exampleVi: 'Đỉnh chóp lâu đài cổ châu Âu thường lợp ngói đá phiến màu xám lạnh chống thấm nước.',
    usageNote: '💡 Đá phiến lợp mái và viết bảng ngày xưa gọi là 石板 (Thạch bản)!'
  }),
  makeColorEntry({
    id: 'zh-cl-88', hanzi: '灰烬色 / 烟灰色', traditional: '灰燼色', pinyin: 'huījìnsè / yānhuīsè',
    tone: 'Thanh 1 + Thanh 4 + Thanh 4', hanViet: 'HÔI TẪN SẮC', viPhonetic: 'Huây-chin-sưa',
    meaning: 'xám tro tàn thanh khiết (ash grey)', hsk: 6, radical: '灰 (Tro) + 火 (Tàn tro sau lửa 烬)',
    vocabId: 'vocab-CLR-U08-W08', enWord: 'ash grey', emoji: '🩶',
    exampleZh: '这件雾蒙蒙的灰烬色羊绒毛衣看起来温柔又帅气。',
    examplePinyin: 'Zhè jiàn wùméngméng de huījìnsè yángróng máoyī kàn qǐlái wēnróu yòu shuàiqì.',
    exampleVi: 'Chiếc áo len lông cừu màu xám tro sương mờ này vừa dịu dàng vừa cá tính.',
    usageNote: '💡 Sắc xám tro thanh nhã thường dùng mô tả lông mèo Anh (英短蓝灰) hoặc áo len tối giản!'
  }),
  makeColorEntry({
    id: 'zh-cl-89', hanzi: '铬银色 / 镜面银', traditional: '鉻銀色', pinyin: 'gèyínsè / jìngmiànyín',
    tone: 'Thanh 4 + Thanh 2 + Thanh 4', hanViet: 'CÁC NGÂN SẮC', viPhonetic: 'Cơ-ín-sưa',
    meaning: 'xám mạ crôm bóng gương (chrome)', hsk: 6, radical: '钅(Kim loại Crôm Cr) + 银 (Bạc)',
    vocabId: 'vocab-CLR-U08-W09', enWord: 'chrome', emoji: '🪞',
    exampleZh: '经典老爷车的保险杠总是亮得能当镜子照的铬银色！',
    examplePinyin: 'Jīngdiǎn lǎoyéchē de bǎoxiǎngàng zǒngshì liàng de néng dāng jìngzi zhào de gèyínsè!',
    exampleVi: 'Cản trước xe hơi cổ điển luôn mạ crôm sáng bóng soi gương được luôn!',
    usageNote: '💡 Nguyên tố Chromium (Cr) = 铬 (gè); lớp mạ crôm là 镀铬!'
  }),
  makeColorEntry({
    id: 'zh-cl-90', hanzi: '锡灰色', traditional: '錫灰色', pinyin: 'xīhuīsè',
    tone: 'Thanh 1 + Thanh 1 + Thanh 4', hanViet: 'TÍCH HÔI SẮC', viPhonetic: 'Xi-huây-sưa',
    meaning: 'xám hợp kim thiếc cổ (pewter)', hsk: 6, radical: '钅(Kim loại thiếc 锡 Sn) + 灰',
    vocabId: 'vocab-CLR-U08-W10', enWord: 'pewter', emoji: '🥄',
    exampleZh: '中世纪童话里的餐具杯盘常呈现出沉稳柔和的锡灰色。',
    examplePinyin: 'Zhōngshìjì tónghuà lǐ de cānjù bēipán cháng chéngxiàn chū chénwěn róuhé de xīhuīsè.',
    exampleVi: 'Chén đĩa trong truyện cổ tích trung đại thường mang sắc xám thiếc trầm dịu nhẹ.',
    usageNote: '💡 Thành phố Vô Tích (无锡 Wúxī) gần Thượng Hải nghĩa đen là "Vùng đất đã khai thác hết mỏ thiếc"!'
  }),
  makeColorEntry({
    id: 'zh-cl-91', hanzi: '煤烟黑', traditional: '煤煙黑', pinyin: 'méiyānhēi',
    tone: 'Thanh 2 + Thanh 1 + Thanh 1', hanViet: 'MÔI YÊN HẮC', viPhonetic: 'Mấy-yen-hây',
    meaning: 'đen muội than bồ hóng mịn (soot)', hsk: 6, radical: '火 (Lửa sinh than 煤 & khói 烟 trên cả 2 chữ!) + 黑',
    vocabId: 'vocab-CLR-U08-W11', enWord: 'soot', emoji: '🖤',
    exampleZh: '早期蒸汽火车开进隧道时，烟囱飘出软绵绵的煤烟黑烟尘。',
    examplePinyin: 'Zǎoqī zhēngqì huǒchē kāijìn suìdào shí, yāncōng piāochū ruǎnmiánmián de méiyānhēi yānchén.',
    exampleVi: 'Đầu máy hơi nước thuở xưa chạy vào hầm nhả ra làn muội than đen mịn như nhung.',
    usageNote: '💡 Trong phim hoạt hình Ghibli ("Vùng đất linh hồn"), những chú bồ hóng bé tí teo gọi là 小煤球!'
  }),
  makeColorEntry({
    id: 'zh-cl-92', hanzi: '烟灰色', traditional: '煙灰色', pinyin: 'yānhuīsè',
    tone: 'Thanh 1 + Thanh 1 + Thanh 4', hanViet: 'YÊN HÔI SẮC', viPhonetic: 'Yen-huây-sưa',
    meaning: 'xám khói bồng bềnh (smoke)', hsk: 5, radical: '火 (Khói lửa 烟) + 灰 (Tro mờ)',
    vocabId: 'vocab-CLR-U08-W12', enWord: 'smoke', emoji: '🌫️',
    exampleZh: '远山在晨雾和炊烟中展现出仙气飘飘的烟灰色。',
    examplePinyin: 'Yuǎnshān zài chénwù hé chuīyān zhōng zhǎnxiàn chū xiānqì piāopiāo de yānhuīsè.',
    exampleVi: 'Dãy núi xa trong sương sớm và khói bếp hiện lên sắc xám khói bồng bềnh tựa tiên cảnh.',
    usageNote: '💡 Chú ý: 烟 có thể chỉ "khói bếp" (炊烟), "pháo hoa" (烟花 - yānhuā), hoặc "sương khói".'
  }),

  // ── UNIT 9: WHITES & CREAMS (CLR-U09: 12 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-93', hanzi: '象牙白', traditional: '象牙白', pinyin: 'xiàngyábái',
    tone: 'Thanh 4 + Thanh 2 + Thanh 2', hanViet: 'TƯỢNG NHA BẠCH', viPhonetic: 'Xiang-yá-bái',
    meaning: 'trắng ngà voi quý phái (ivory)', hsk: 5, radical: '象 (Con voi) + 牙 (Ngà voi) + 白',
    vocabId: 'vocab-CLR-U09-W01', enWord: 'ivory', emoji: '🎹',
    exampleZh: '古典钢琴琴键那温和光洁的颜色就叫做象牙白！',
    examplePinyin: 'Gǔdiǎn gāngqín qínjiàn nà wēnhé guāngjié de yánsè jiù jiàozuò xiàngyábái!',
    exampleVi: 'Màu trắng ngà ấm áp mượt mà của phím đàn dương cầm cổ điển chính là sắc trắng ngà voi!',
    usageNote: '💡 Ngà voi tiếng Trung ghép đơn giản 象 (Voi) + 牙 (Răng/Ngà)! (Và ngày nay chúng ta dùng nhựa tổng hợp để bảo vệ voi!).'
  }),
  makeColorEntry({
    id: 'zh-cl-94', hanzi: '珍珠白', traditional: '珍珠白', pinyin: 'zhēnzhūbái',
    tone: 'Thanh 1 + Thanh 1 + Thanh 2', hanViet: 'TRÂN CHÂU BẠCH', viPhonetic: 'Chân-chu-bái',
    meaning: 'trắng ngọc trai óng ánh (pearl)', hsk: 4, radical: '王/玉 (Ngọc quý trân châu 珍珠) + 白',
    vocabId: 'vocab-CLR-U09-W02', enWord: 'pearl', emoji: '🦪',
    exampleZh: '海蚌贝壳里孕育着光彩流转的圆润珍珠白。',
    examplePinyin: 'Hǎibàng bèiké lǐ yùnyù zhe guāngcǎi liúzhuǎn de yuánrùn zhēnzhūbái.',
    exampleVi: 'Trong vỏ trai biển ấp ủ viên ngọc trai tròn trịa tỏa ánh sắc trắng ngọc trai lung linh.',
    usageNote: '💡 Trà sữa trân châu vang danh thế giới chính là 珍珠奶茶 (Zhēnzhū nǎichá)!'
  }),
  makeColorEntry({
    id: 'zh-cl-95', hanzi: '雪白色', traditional: '雪白色', pinyin: 'xuěbáisè',
    tone: 'Thanh 3 + Thanh 2 + Thanh 4', hanViet: 'TUYẾT BẠCH SẮC', viPhonetic: 'Xuể-bái-sưa',
    meaning: 'trắng tuyết tinh khôi (snow white)', hsk: 3, radical: '雨 (Mưa tuyết lạnh ⺗) + 白 (Trắng)',
    vocabId: 'vocab-CLR-U09-W03', enWord: 'snow white', emoji: '❄️',
    exampleZh: '《白雪公主》里可爱小矮人守护的森林铺满了雪白色冬雪！',
    examplePinyin: '“Báixuě Gōngzhǔ” lǐ kě’ài xiǎo’ǎirén shǒuhù de sēnlín pūmǎn le xuěbáisè dōngxuě!',
    exampleVi: 'Khu rừng nơi các chú lùn bảo vệ trong truyện Nàng Bạch Tuyết phủ đầy tuyết trắng tinh khôi!',
    usageNote: '💡 Tên nàng Bạch Tuyết trong tiếng Trung đảo hai chữ thành 白雪公主 (Báixuě Gōngzhǔ - Công chúa Bạch Tuyết)!'
  }),
  makeColorEntry({
    id: 'zh-cl-96', hanzi: '奶油白 / 米黄色', traditional: '奶油白', pinyin: 'nǎiyóubái',
    tone: 'Thanh 3 + Thanh 2 + Thanh 2', hanViet: 'NÃI DU BẠCH', viPhonetic: 'Nải-yấu-bái',
    meaning: 'trắng kem bơ mịn màng (cream)', hsk: 4, radical: '奶 (Sữa) + 油 (Bơ béo ngậy) + 白',
    vocabId: 'vocab-CLR-U09-W04', enWord: 'cream', emoji: '🧁',
    exampleZh: '蛋糕师挤出像云朵般松软香甜的奶油白糖霜装饰蛋糕。',
    examplePinyin: 'Dàngāoshī jǐchū xiàng yúnduǒ bān sōngruǎn xiāngtián de nǎiyóubái tángshuāng zhuāngshì dàngāo.',
    exampleVi: 'Thợ làm bánh bắt những bông kem bơ trắng mềm mịn như mây để trang trí bánh sinh nhật.',
    usageNote: '💡 奶油 = Bơ kem tươi làm bánh! 奶油小生 còn hay gọi các chàng trai thư sinh tuấn tú!'
  }),
  makeColorEntry({
    id: 'zh-cl-97', hanzi: '雪花石膏白', traditional: '雪花石膏白', pinyin: 'xuěhuāshígāobái',
    tone: 'Thanh 3 + Thanh 1 + Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'TUYẾT HOA THẠCH CAO BẠCH', viPhonetic: 'Xuể-hoa-sứ-cao-bái',
    meaning: 'trắng thạch cao mịn mờ (alabaster)', hsk: 6, radical: '雪 + 花 (Hoa tuyết) + 石膏 (Đá thạch cao)',
    vocabId: 'vocab-CLR-U09-W05', enWord: 'alabaster', emoji: '🏛️',
    exampleZh: '美术教室里摆着几尊半透明细腻的雪花石膏白古典雕像。',
    examplePinyin: 'Měishù jiàoshì lǐ bǎi zhe jǐ zūn bàntòumíng xìnì de xuěhuāshígāobái gǔdiǎn diāoxiàng.',
    exampleVi: 'Trong phòng mỹ thuật bày mấy bức tượng điêu khắc cổ điển bằng thạch cao trắng mịn mờ.',
    usageNote: '💡 Đá thạch cao tuyết hoa làm tượng điêu khắc cổ đại Hy Lạp-La Mã!'
  }),
  makeColorEntry({
    id: 'zh-cl-98', hanzi: '香草白', traditional: '香草白', pinyin: 'xiāngcǎobái',
    tone: 'Thanh 1 + Thanh 3 + Thanh 2', hanViet: 'HƯƠNG THẢO BẠCH', viPhonetic: 'Xiang-chảo-bái',
    meaning: 'trắng sữa va-ni dịu ngọt (vanilla)', hsk: 4, radical: '香 (Thơm ngát) + 草 (Cỏ thơm Vanilla) + 白',
    vocabId: 'vocab-CLR-U09-W06', enWord: 'vanilla', emoji: '🍨',
    exampleZh: '冰激凌店最受欢迎的基础口味永远是绵密顺滑的香草白香草味！',
    examplePinyin: 'Bīngjīlíngdiàn zuì shòu huānyíng de jīchǔ kǒuwèi yǒngyuǎn shì miánmì shùnhuá de xiāngcǎowèi!',
    exampleVi: 'Vị kem truyền thống được yêu thích mãi mãi tại tiệm kem luôn là vị va-ni trắng kem mượt mà!',
    usageNote: '💡 Vanilla tiếng Trung đặt cực thơm: 香草 (Hương thảo = Cỏ hương thơm)!'
  }),
  makeColorEntry({
    id: 'zh-cl-99', hanzi: '蛋壳白', traditional: '蛋殼白', pinyin: 'dànkébái',
    tone: 'Thanh 4 + Thanh 2 + Thanh 2', hanViet: 'ĐẢN XÁC BẠCH', viPhonetic: 'Tan-khớ-bái',
    meaning: 'trắng vỏ trứng nhã nhặn (eggshell)', hsk: 5, radical: '蛋 (Trứng) + 壳 (Vỏ cứng) + 白',
    vocabId: 'vocab-CLR-U09-W07', enWord: 'eggshell', emoji: '🥚',
    exampleZh: '绘本画家经常选用不反光的温暖蛋壳白纸张印制儿童图画书。',
    examplePinyin: 'Huìběn huàjiā jīngcháng xuǎnyòng bù fǎnguāng de wēnnuǎn dànkébái zhǐzhāng yìnzhì értóng túhuàshū.',
    exampleVi: 'Họa sĩ sách tranh thường chọn loại giấy màu trắng vỏ trứng ấm không chói mắt để in sách thiếu nhi.',
    usageNote: '💡 Thuật ngữ chuẩn ngành sơn tường nội thất & giấy mỹ thuật: 蛋壳白 / 蛋壳光 (Độ mịn trắng vỏ trứng)!'
  }),
  makeColorEntry({
    id: 'zh-cl-100', hanzi: '亚麻白', traditional: '亞麻白', pinyin: 'yàmábái',
    tone: 'Thanh 4 + Thanh 2 + Thanh 2', hanViet: 'Á MA BẠCH', viPhonetic: 'Ya-má-bái',
    meaning: 'trắng vải lanh tự nhiên (linen)', hsk: 6, radical: '亚麻 (Vải sợi lanh) + 白',
    vocabId: 'vocab-CLR-U09-W08', enWord: 'linen', emoji: '👕',
    exampleZh: '这套清凉透气的亚麻白棉麻套装穿去海岛度假最合适不过！',
    examplePinyin: 'Zhè tào qīngliáng tòuqì de yàmábái miánmá tàozhuāng chuān qù hǎidǎo dùjià zuì héshì bùguò!',
    exampleVi: 'Bộ quần áo vải lanh trắng đục tự nhiên mát mẻ này mặc đi nghỉ biển thì hợp không gì bằng!',
    usageNote: '💡 亚麻布 (Yàmábù) = Vải bố lanh, màu trắng ngà nguyên bản chưa tẩy hóa chất!'
  }),
  makeColorEntry({
    id: 'zh-cl-101', hanzi: '瓷白色', traditional: '瓷白色', pinyin: 'cíbáisè',
    tone: 'Thanh 2 + Thanh 2 + Thanh 4', hanViet: 'TỪ BẠCH SẮC', viPhonetic: 'Chứ-bái-sưa',
    meaning: 'trắng men sứ trong trẻo (porcelain)', hsk: 5, radical: '次 + 瓦 (Ngói sành sứ nung bóng!) + 白',
    vocabId: 'vocab-CLR-U09-W09', enWord: 'porcelain', emoji: '🫖',
    exampleZh: '景德镇的白瓷茶杯有着像玉一样通透的瓷白色光泽！',
    examplePinyin: 'Jǐngdézhèn de báicí chábēi yǒuzhe xiàng yù yíyàng tōngtòu de cíbáisè guāngzé!',
    exampleVi: 'Tách trà sứ trắng Cảnh Đức Trấn có độ bóng màu trắng men sứ trong trẻo như ngọc!',
    usageNote: '💡 Cảnh Đức Trấn (景德镇) được mệnh danh "Thủ đô đồ sứ" (瓷都) — nước Anh ngày xưa gọi đồ sứ là "China" vì chính 瓷 này!'
  }),
  makeColorEntry({
    id: 'zh-cl-102', hanzi: '霜白色', traditional: '霜白色', pinyin: 'shuāngbáisè',
    tone: 'Thanh 1 + Thanh 2 + Thanh 4', hanViet: 'SƯƠNG BẠCH SẮC', viPhonetic: 'Soang-bái-sưa',
    meaning: 'trắng sương giá pha lê (frost)', hsk: 5, radical: '雨 (Mưa sương trên trời ⺗) + 相 + 白',
    vocabId: 'vocab-CLR-U09-W10', enWord: 'frost', emoji: '🧊',
    exampleZh: '深秋清晨，叶子边缘结出了一圈闪晶晶的霜白色冰晶。',
    examplePinyin: 'Shēnqiū qīngchén, yèzi biānyuán jiéchū le yì quān shǎnjīngjīng de shuāngbáisè bīngjīng.',
    exampleVi: 'Sáng sớm cuối thu, mép lá đọng một viền tinh thể sương giá màu trắng băng lấp lánh.',
    usageNote: '💡 Gặp rất nhiều từ thiên nhiên mang bộ 雨 (Mưa/khí tượng) ở trên đầu: 雪 (tuyết), 霜 (sương muối), 雷 (sấm), 雾 (sương mù), 云 (mây - phồn thể 雲)!'
  }),
  makeColorEntry({
    id: 'zh-cl-103', hanzi: '纯棉白 / 棉花白', traditional: '棉花白', pinyin: 'miánhuābái',
    tone: 'Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'MIÊN HOA BẠCH', viPhonetic: 'Mién-hoa-bái',
    meaning: 'trắng bông gòn mềm mịn (cotton)', hsk: 4, radical: '木 (Cây bông vải 棉花) + 白',
    vocabId: 'vocab-CLR-U09-W11', enWord: 'cotton', emoji: '☁️',
    exampleZh: '秋天的棉田里绽放出一朵朵像小羊羔一样软蓬蓬的纯棉白！',
    examplePinyin: 'Qiūtiān de miántián lǐ zhànfàng chū yì duǒduǒ xiàng xiǎo yánggāo yíyàng ruǎnpéngpéng de chúnmiánbái!',
    exampleVi: 'Ngoài đồng bông mùa thu nở bung từng cụm trắng bông gòn mềm xốp hệt chú cừu con!',
    usageNote: '💡 Cây bông gọi hình tượng cực hay là 棉花 ("Hoa bông mềm") — còn Kẹo bông gòn gọi là 棉花糖!'
  }),
  makeColorEntry({
    id: 'zh-cl-104', hanzi: '粉笔白', traditional: '粉筆白', pinyin: 'fěnbǐbái',
    tone: 'Thanh 3 + Thanh 3 + Thanh 2', hanViet: 'PHẤN BÚT BẠCH', viPhonetic: 'Phẩn-pỉ-bái',
    meaning: 'trắng phấn bảng mộc mạc (chalk)', hsk: 4, radical: '粉 (Bột phấn) + 笔 (Cây viết) + 白',
    vocabId: 'vocab-CLR-U09-W12', enWord: 'chalk', emoji: '🖍️',
    exampleZh: '黑板上工整的粉笔字呈现出干净素雅的粉笔白。',
    examplePinyin: 'Hēibǎn shang gōngzhěng de fěnbǐzì chéngxiàn chū gānjìng sùyǎ de fěnbǐbái.',
    exampleVi: 'Nét chữ phấn ngay ngắn trên bảng xanh mang sắc trắng phấn bảng mộc mạc tinh khôi.',
    usageNote: '💡 Viên phấn viết bảng tiếng Trung dịch cực trực quan: 粉 (bột nén) + 笔 (cây bút viết)!'
  }),

  // ── UNIT 10: OPTICAL EFFECTS & SPECTRUM (CLR-U10: 11 3D ICONS) ──
  makeColorEntry({
    id: 'zh-cl-105', hanzi: '虹彩 / 彩虹色', traditional: '虹彩', pinyin: 'hóngcǎi',
    tone: 'Thanh 2 + Thanh 3', hanViet: 'HỒNG THẢI', viPhonetic: 'Húng-chải',
    meaning: 'ngũ sắc lấp lánh đổi màu (iridescent)', hsk: 6, radical: '虹 (Cầu vồng) + 彩 (Sắc màu sặc sỡ)',
    vocabId: 'vocab-CLR-U10-W02', enWord: 'iridescent', emoji: '🫧',
    exampleZh: '吹出来的肥皂泡泡表面总在阳光下流转着梦幻的虹彩光泽！',
    examplePinyin: 'Chuī chūlái de féizào pàopào biǎomiàn zǒng zài yángguāng xià liúzhuǎn zhe mènghuàn de hóngcǎi guāngzé!',
    exampleVi: 'Bề mặt những bong bóng xà phòng thổi bay ra luôn lấp lánh sắc ngũ sắc đổi màu dưới nắng!',
    usageNote: '💡 Vỏ xà cừ ngọc trai, cánh chuồn chuồn và bong bóng xà phòng đều tạo hiệu ứng quang học 虹彩 (Iridescence)!'
  }),
  makeColorEntry({
    id: 'zh-cl-106', hanzi: '全息彩 / 全息图', traditional: '全息圖', pinyin: 'quánxīcǎi / quánxītú',
    tone: 'Thanh 2 + Thanh 1 + Thanh 2', hanViet: 'TOÀN TỨC ĐỒ', viPhonetic: 'Chuýen-xi-thú',
    meaning: 'tán sắc ba chiều Hologram (holographic)', hsk: 6, radical: '全 (Toàn bộ) + 息 (Thông tin ánh sáng) + 图',
    vocabId: 'vocab-CLR-U10-W03', enWord: 'holographic', emoji: '🪩',
    exampleZh: '正版恐龙贴纸在灯光下倾斜会闪出神奇的全息彩立体光泽！',
    examplePinyin: 'Zhèngbǎn kǒnglóng tiēzhǐ zài dēngguāng xià qīngxié huì shǎnchū shénqí de quánxīcǎi lìtǐ guāngzé!',
    exampleVi: 'Nhãn dán khủng long nghiêng dưới ánh đèn tỏa ra ánh sáng toàn ảnh đa sắc Hologram 3 chiều kỳ diệu!',
    usageNote: '💡 Từ khoa học hiện đại HSK 6: 全息 (Holography = Ghi lại toàn bộ thông tin pha và biên độ sóng ánh sáng 3D)!'
  }),
  makeColorEntry({
    id: 'zh-cl-107', hanzi: '霓虹色', traditional: '霓虹色', pinyin: 'níhóngsè',
    tone: 'Thanh 2 + Thanh 2 + Thanh 4', hanViet: 'NGHÊ HỒNG SẮC', viPhonetic: 'Ní-húng-sưa',
    meaning: 'màu đèn neon rực phát sáng (neon)', hsk: 5, radical: '雨 + 霓 (Cầu vồng kép!) + 虹 (Phiên âm Neon)',
    vocabId: 'vocab-CLR-U10-W04', enWord: 'neon', emoji: '🎇',
    exampleZh: '夜晚的城市街头亮起了炫酷的粉蓝霓虹色灯光招牌。',
    examplePinyin: 'Yèwǎn de chéngshì jiētóu liàngqǐ le xuànkù de fěnlán níhóngsè dēngguāng zhāopái.',
    exampleVi: 'Phố xá ban đêm thắp sáng những biển hiệu ánh đèn neon hồng xanh rực rỡ.',
    usageNote: '💡 Tên dịch tuyệt tác vừa hợp âm vừa hợp nghĩa: 霓虹 (Nghê hồng - cặp cầu vồng đôi rực sáng như khí Neon)!'
  }),
  makeColorEntry({
    id: 'zh-cl-108', hanzi: '粉彩色 / 柔和色', traditional: '粉彩色', pinyin: 'fěncǎisè',
    tone: 'Thanh 3 + Thanh 3 + Thanh 4', hanViet: 'PHẤN THẢI SẮC', viPhonetic: 'Phẩn-chải-sưa',
    meaning: 'gam màu phấn pastel dịu mắt (pastel)', hsk: 5, radical: '粉 (Phấn mềm nhẹ) + 彩 (Màu sắc)',
    vocabId: 'vocab-CLR-U10-W05', enWord: 'pastel', emoji: '🧁',
    exampleZh: '马卡龙甜点用温柔治愈的粉彩色制作，光看就觉得好甜！',
    examplePinyin: 'Mǎkǎlóng tiándiǎn yòng wēnróu zhìyù de fěncǎisè zhìzuò, guāng kàn jiù juéde hǎotián!',
    exampleVi: 'Bánh macaron làm bằng gam màu phấn pastel ngọt dịu, mới nhìn thôi đã thấy ngọt lịm tim!',
    usageNote: '💡 Còn gọi phổ biến là 马卡龙色 (Mǎkǎlóngsè - Màu bánh Macaron) hoặc 莫兰迪色 (Màu Morandi thanh dịu)!'
  }),
  makeColorEntry({
    id: 'zh-cl-109', hanzi: '单色 / 黑白色', traditional: '單色', pinyin: 'dānsè',
    tone: 'Thanh 1 + Thanh 4', hanViet: 'ĐƠN SẮC', viPhonetic: 'Tan-sưa',
    meaning: 'đơn sắc (monochrome)', hsk: 5, radical: '单 (Một màu duy nhất) + 色',
    vocabId: 'vocab-CLR-U10-W06', enWord: 'monochrome', emoji: '🏁',
    exampleZh: '早期经典无声电影都是由富有艺术感的黑白单色胶片拍摄的。',
    examplePinyin: 'Zǎoqī jīngdiǎn wúshēng diànyǐng dōu shì yóu fùyǒu yìshùgǎn de hēibái dānsè jiāopiàn pāishè de.',
    exampleVi: 'Phim câm kinh điển thời kỳ đầu đều quay bằng phim nhựa đơn sắc đen trắng đầy nghệ thuật.',
    usageNote: '💡 Đối xứng khoa học: 单色 (Đơn sắc = 1 màu) ⇄ 多色 / 彩色 (Đa sắc = nhiều màu)!'
  }),
  makeColorEntry({
    id: 'zh-cl-110', hanzi: '渐变色', traditional: '漸變色', pinyin: 'jiànbiànsè',
    tone: 'Thanh 4 + Thanh 4 + Thanh 4', hanViet: 'TIỆM BIẾN SẮC', viPhonetic: 'Chen-pien-sưa',
    meaning: 'dải chuyển màu mượt (gradient)', hsk: 5, radical: '氵+ 渐 (Từ từ dần dần) + 变 (Biến đổi)',
    vocabId: 'vocab-CLR-U10-W07', enWord: 'gradient', emoji: '🌅',
    exampleZh: '日出时的大海呈现出从深蓝到金粉的浪漫渐变色！',
    examplePinyin: 'Rìchū shí de dàhǎi chéngxiàn chū cóng shēnlán dào jīnfěn de làngmàn jiànbiànsè!',
    exampleVi: 'Mặt biển lúc bình minh chuyển dải màu mượt mà lãng mạn từ xanh thẫm sang hồng ánh vàng!',
    usageNote: '💡 Trong thiết kế đồ họa & CSS UI, "Gradient" dịch chuẩn 100% là 渐变色 (Dải màu biến đổi dần)!'
  }),
  makeColorEntry({
    id: 'zh-cl-111', hanzi: '荧光色', traditional: '熒光色', pinyin: 'yíngguāngsè',
    tone: 'Thanh 2 + Thanh 1 + Thanh 4', hanViet: 'HUỲNH QUANG SẮC', viPhonetic: 'Íng-coang-sưa',
    meaning: 'màu huỳnh quang phản quang (fluorescent)', hsk: 5, radical: '艹+ 火 (Đom đóm phát sáng 萤/荧!) + 光',
    vocabId: 'vocab-CLR-U10-W08', enWord: 'fluorescent', emoji: '⚡',
    exampleZh: '安全背心上的荧光色条纹在夜里被车灯一照就亮起来了！',
    examplePinyin: 'Ānquán bèixīn shàng de yíngguāngsè tiáowén zài yèlǐ bèi chēdēng yí zhào jiù liàng qǐlái le!',
    exampleVi: 'Vạch màu huỳnh quang trên áo bảo hộ ban đêm hễ đèn xe rọi tới là phát sáng rực rỡ!',
    usageNote: '💡 Bắt nguồn từ 萤火虫 (Huỳnh hỏa trùng = Con đom đóm)! Bút nhớ dòng là 荧光笔!'
  }),
  makeColorEntry({
    id: 'zh-cl-112', hanzi: '透明', traditional: '透明',
    pinyin: 'tòumíng',
    tone: 'Thanh 4 + Thanh 2', hanViet: 'THẤU MINH', viPhonetic: 'Thâu-míng',
    meaning: 'trong suốt nhìn xuyên thấu (transparent)', hsk: 5, radical: '辶(Xuyên qua 透) + 日 + 月 (Sáng suốt 明!)',
    vocabId: 'vocab-CLR-U10-W09', enWord: 'transparent', emoji: '🪟',
    exampleZh: '清澈玻璃杯里的水是完全透明的，能看清杯底的小鹅卵石。',
    examplePinyin: 'Qīngchè bōlibēi lǐ de shuǐ shì wánquán tòumíng de, néng kànqīng bēidǐ de xiǎo éluǎnshí.',
    exampleVi: 'Nước trong cốc thủy tinh trong suốt hoàn toàn, nhìn rõ cả sỏi cuội nhỏ dưới đáy cốc.',
    usageNote: '💡 Cặp đối lập vật lý HSK 5: 透明 (Trong suốt) ⇄ 半透明 (Mờ đục xuyên một phần) ⇄ 不透明 (Chắn sáng/đục)!'
  }),
  makeColorEntry({
    id: 'zh-cl-113', hanzi: '不透明', traditional: '不透明',
    pinyin: 'bútòumíng',
    tone: 'Thanh 2 + Thanh 4 + Thanh 2', hanViet: 'BẤT THẤU MINH', viPhonetic: 'Pú-thâu-míng',
    meaning: 'đục mờ chắn ánh sáng (opaque)', hsk: 5, radical: '不 (Phủ định biến điệu bú trước thanh 4!) + 透明',
    vocabId: 'vocab-CLR-U10-W10', enWord: 'opaque', emoji: '🧱',
    exampleZh: '木门和砖墙都是不透明的物体，可以帮我们遮挡强光和保护隐私。',
    examplePinyin: 'Mùmén hé zhuānqiáng dōu shì bútòumíng de wùtǐ, kěyǐ bāng wǒmen zhēdǎng qiángguāng hé bǎohù yǐnsī.',
    exampleVi: 'Cửa gỗ và tường gạch đều là vật thể không trong suốt giúp chắn nắng gắt và giữ riêng tư.',
    usageNote: '💡 Quy tắc biến thanh của 不 (bù): khi đứng trước thanh 4 (như 透 tòu), 不 BẮT BUỘC đổi đọc thành thanh 2 → "bú tòumíng"!'
  }),
  makeColorEntry({
    id: 'zh-cl-114', hanzi: '金属色', traditional: '金屬色', pinyin: 'jīnshǔsè',
    tone: 'Thanh 1 + Thanh 3 + Thanh 4', hanViet: 'KIM THUỘC SẮC', viPhonetic: 'Chin-sủ-sưa',
    meaning: 'ánh kim loại sáng loáng (metallic)', hsk: 5, radical: '金 (Kim loại vàng đồng thép) + 属 (Thuộc về)',
    vocabId: 'vocab-CLR-U10-W11',
    enWord: 'metallic',
    emoji: '⚙️',
    exampleZh: '宇宙飞船的外壳拥有炫酷未来感的银灰金属色！',
    examplePinyin: 'Yǔzhòu fēichuán de wàiké yōngyǒu xuànkù wèiláigǎn de yínhuī jīnshǔsè!',
    exampleVi: 'Vỏ ngoài phi thuyền vũ trụ có sắc ánh kim xám bạc đậm chất tương lai siêu ngầu!',
    usageNote: '💡 金属 (jīnshǔ) = Kim loại nói chung (gồm 金 vàng, 银 bạc, 铜 đồng, 铁 sắt); tính chất ánh kim là 金属光泽!'
  }),
  makeColorEntry({
    id: 'zh-cl-115', hanzi: '多色 / 彩色光', traditional: '多色 / 彩色', pinyin: 'duōsè / cǎisè',
    tone: 'Thanh 1 + Thanh 4', hanViet: 'ĐA SẮC / THẢI SẮC', viPhonetic: 'Tua-sưa / Chải-sưa',
    meaning: 'sắc màu quang học đa sắc (chromatic)', hsk: 4, radical: '夕+夕 (Nhiều 多) / 采+彡 (Sặc sỡ 彩)',
    vocabId: 'vocab-CLR-U10-W12', enWord: 'chromatic', emoji: '🌈',
    exampleZh: '阳光穿过三棱镜后会分散出神奇的多色七彩光谱！',
    examplePinyin: 'Yángguāng chuānguò sānléngjìng hòu huì fēnsàn chū shénqí de duōsè qīcǎi guāngpǔ!',
    exampleVi: 'Ánh sáng Mặt Trời đi qua lăng kính tam giác tán sắc ra quang phổ đa sắc bảy màu kỳ diệu!',
    usageNote: '💡 Khoa học gọi dải quang phổ là 光谱 (guāngpǔ); hòa âm âm nhạc nốt nửa cung gọi 半音阶!'
  })
];
