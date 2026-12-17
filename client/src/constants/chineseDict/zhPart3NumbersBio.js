// Part 3: ALL 108 Remaining Number/Math 3D Icons (NUM-U01..U10) + ALL 33 BIO Wildlife/Plant 3D Icons (HSK 1–6)

function mkNum({
  id, hanzi, traditional, pinyin, tone, hanViet, viPhonetic, meaning,
  hsk = 2, radical, measureWord, vocabId, enWord, emoji = '🔢',
  exampleZh, examplePinyin, exampleVi, usageNote
}) {
  return {
    id, hanzi, traditional: traditional || String(hanzi || '').replace(/罗/g, '羅').replace(/马/g, '馬').replace(/数/g, '數').replace(/线/g, '線').replace(/个/g, '個').replace(/两/g, '兩').replace(/双/g, '雙').replace(/对/g, '對').replace(/单/g, '單').replace(/独/g, '獨').replace(/万/g, '萬').replace(/亿/g, '億').replace(/无/g, '無').replace(/穷/g, '窮').replace(/点/g, '點').replace(/码/g, '碼').replace(/号/g, '號'), pinyin, tone, hanViet, viPhonetic,
    meaning, pos: 'Số từ / Toán học (数词/数学)', hsk, topic: 'Số Đếm & Toán Học (数字与数学)',
    strokes: Array.from(hanzi).length * 4, radical, measureWord: measureWord || `Số học • ${hanzi}`,
    vocabId, enWord, emoji, exampleZh, examplePinyin, exampleVi, usageNote
  };
}

function mkBio({
  id, hanzi, traditional, pinyin, tone, hanViet, viPhonetic, meaning,
  hsk = 4, pos = 'Danh từ (名词)', radical, measureWord, vocabId, enWord, emoji = '🌿',
  exampleZh, examplePinyin, exampleVi, usageNote
}) {
  return {
    id, hanzi, traditional: traditional || hanzi, pinyin, tone, hanViet, viPhonetic,
    meaning, pos, hsk, topic: 'Động Thực Vật Hoang Dã (野生动植物)',
    strokes: Array.from(hanzi).length * 10, radical, measureWord, vocabId, enWord, emoji,
    exampleZh, examplePinyin, exampleVi, usageNote
  };
}

// ── 1. CARDINALS 0, 11–90 & BIG NUMBERS (26 3D ICONS) ──
const CARDINAL_ENTRIES = [
  mkNum({
    id: 'zh-num-00', hanzi: '零 / 〇', traditional: '零', pinyin: 'líng', tone: 'Thanh 2',
    hanViet: 'LINH', viPhonetic: 'Líng', meaning: 'số không (0)', hsk: 1,
    radical: '雨 (Mưa rơi từng giọt lẻ nhỏ 零)', vocabId: 'vocab-NUM-U01-W01', enWord: 'zero', emoji: '0️⃣',
    exampleZh: '火箭发射倒计时：三、二、一、零，点火升空！',
    examplePinyin: 'Huǒjiàn fāshè dàojìshí: Sān, èr, yī, líng, diǎnhuǒ shēngkōng!',
    exampleVi: 'Đếm ngược phóng tên lửa: Ba, hai, một, không — châm lửa bay lên!',
    usageNote: '💡 Khi đọc năm (ví dụ 2026 = 二〇二六年) viết tròn 〇; đọc số tiền hay nhiệt độ dưới 0°C (零下) viết chữ 零!'
  }),
  mkNum({
    id: 'zh-num-11', hanzi: '十一', traditional: '拾壹', pinyin: 'shíyī', tone: 'Thanh 2 + Thanh 1',
    hanViet: 'THẬP NHẤT', viPhonetic: 'Sứ-i', meaning: 'mười một (11)', hsk: 1,
    radical: '十 (Mười) + 一 (Một)', vocabId: 'vocab-NUM-U01-W12', enWord: 'eleven', emoji: '🔟',
    exampleZh: '足球场上每一支球队一共有十一名上场队员。',
    examplePinyin: 'Zúqiúchǎng shàng měi yì zhī qiúduì yígòng yǒu shíyī míng shàngchǎng duìyuán.',
    exampleVi: 'Mỗi đội bóng trên sân cỏ có tổng cộng mười một cầu thủ ra sân.',
    usageNote: '💡 Quy tắc vàng số 11–19: Chỉ cần lấy 十 (10) ghép thẳng số đơn vị 1–9 đằng sau, không có trường hợp bất quy tắc!'
  }),
  ...[
    ['12', '十二', '拾貳', 'shí’èr', 'Thanh 2 + Thanh 4', 'THẬP NHỊ', 'Sứ-ơ', 'mười hai (12)', 'vocab-NUM-U02-W01', 'twelve', '一年有十二个月和十二个生肖。', 'Yì nián yǒu shí’èr gè yuè hé shí’èr gè shēngxiào.', 'Một năm có mười hai tháng và mười hai con giáp.', '💡 Người Trung rất tự hào về văn hóa 十二生肖 (12 con giáp: Tý, Sửu, Dần, Mão...).'],
    ['13', '十三', '拾參', 'shísān', 'Thanh 2 + Thanh 1', 'THẬP TAM', 'Sứ-san', 'mười ba (13)', 'vocab-NUM-U02-W02', 'thirteen', '烘焙师多送了一个面包，凑成了十三个。', 'Hōngbèishī duō sòng le yí gè miànbāo, còuchéng le shísān gè.', 'Bác thợ làm bánh tặng thêm một cái nữa thành tròn mười ba chiếc.', '💡 Ngắn gọn tuyệt đối: 十 (10) + 三 (3) = 十三!'],
    ['14', '十四', '拾肆', 'shísì', 'Thanh 2 + Thanh 4', 'THẬP TỨ', 'Sứ-xư', 'mười bốn (14)', 'vocab-NUM-U02-W03', 'fourteen', '连续两周正好是十四个快乐的学习日。', 'Liánxù liǎng zhōu zhènghǎo shì shísì gè kuàilè de xuéxírì.', 'Hai tuần liên tiếp vừa tròn mười bốn ngày học tập vui vẻ.', '💡 Chú ý câu nói líu lưỡi kinh điển tiếng Trung luyện 4 vs 10: 四是四，十是十，十四是十四，四十是四十!'],
    ['15', '十五', '拾伍', 'shíwǔ', 'Thanh 2 + Thanh 3', 'THẬP NGŨ', 'Sứ-ủ', 'mười lăm (15)', 'vocab-NUM-U02-W04', 'fifteen', '农历正月十五和八月十五都有圆圆的大月亮。', 'Nónglì zhēngyuè shíwǔ hé bāyuè shíwǔ dōu yǒu yuányuán de dà yuèliang.', 'Rằm tháng Giêng và rằm tháng Tám âm lịch đều có vầng trăng tròn vành vạnh.', '💡 Ngày 15 âm lịch hằng tháng (người Việt gọi ngày Rằm) tiếng Trung gọi chính xác là 十五 (shíwǔ)!'],
    ['16', '十六', '拾陸', 'shíliù', 'Thanh 2 + Thanh 4', 'THẬP LỤC', 'Sứ-liêu', 'mười sáu (16)', 'vocab-NUM-U02-W05', 'sixteen', '这盒彩色蜡笔里一共有十六种鲜艳的颜色。', 'Zhè hé cǎisè làbǐ lǐ yígòng yǒu shíliù zhǒng xiānyàn de yánsè.', 'Hộp sáp màu này có tổng cộng mười sáu sắc màu rực rỡ.', '💡 Ngạn ngữ Trung Hoa có câu: "十五的月亮十六圆" (Trăng rằm mười lăm, đến ngày mười sáu mới tròn nhất!).'],
    ['17', '十七', '拾柒', 'shíqī', 'Thanh 2 + Thanh 1', 'THẬP THẤT', 'Sứ-chi', 'mười bảy (17)', 'vocab-NUM-U02-W06', 'seventeen', '这本动物百科图鉴共有十七个精彩章节。', 'Zhè běn dòngwù bǎikē tújiàn gòngyǒu shíqī gè jīngcǎi zhāngjié.', 'Cuốn bách khoa toàn thư động vật có tổng cộng mười bảy chương đặc sắc.', '💡 Thanh 2 đi lên + Thanh 1 đi ngang cao!'],
    ['18', '十八', '拾捌', 'shíbā', 'Thanh 2 + Thanh 1', 'THẬP BÁT', 'Sứ-pa', 'mười tám (18)', 'vocab-NUM-U02-W07', 'eighteen', '满十八岁就成为可以独立担当的大青年啦！', 'Mǎn shíbā suì jiù chéngwéi kěyǐ dúlì dāndāng de dà qīngnián la!', 'Tròn mười tám tuổi là trở thành thanh niên trưởng thành tự lập rồi!', '💡 Số 18 cực được yêu thích vì nghe gần âm "实发 / 要发" (Chắc chắn phát tài!).'],
    ['19', '十九', '拾玖', 'shíjiǔ', 'Thanh 2 + Thanh 3', 'THẬP CỬU', 'Sứ-chiểu', 'mười chín (19)', 'vocab-NUM-U02-W08', 'nineteen', '马上就要迎来二十岁之前漂亮的十九岁了。', 'Mǎshàng jiù yào yínglái èrshí suì zhīqián piàoliang de shíjiǔ suì le.', 'Sắp bước sang tuổi mười chín tươi đẹp ngay trước ngưỡng cửa hai mươi rồi.', '💡 Đọc chuẩn là shíjiǔ — giống hệt thứ tự "Thập Cửu"!'],
    ['20', '二十', '貳拾', 'èrshí', 'Thanh 4 + Thanh 2', 'NHỊ THẬP', 'Ơ-sứ', 'hai mươi (20)', 'vocab-NUM-U02-W09', 'twenty', '每双人类手脚加起来一共是二十根指头！', 'Měi shuāng rénlèi shǒujiǎo jiā qǐlái yígòng shì èrshí gēn zhǐtou!', 'Cộng cả ngón tay lẫn ngón chân con người có tổng cộng hai mươi ngón!', '💡 Quy tắc hàng chục: Số (2–9) đứng TRƯỚC 十 (10)! VD: 20 = 二十, 25 = 二十五.'],
    ['30', '三十', '參拾', 'sānshí', 'Thanh 1 + Thanh 2', 'TAM THẬP', 'San-sứ', 'ba mươi (30)', 'vocab-NUM-U02-W10', 'thirty', '四月、六月、九月和十一月每个月都有三十天。', 'Sìyuè, liùyuè, jiǔyuè hé shíyīyuè měi gè yuè dōu yǒu sānshí tiān.', 'Tháng 4, tháng 6, tháng 9 và tháng 11 mỗi tháng đều có ba mươi ngày.', '💡 Thành ngữ Khổng Tử: 三十而立 (Ba mươi tuổi lập thân tự chủ!).'],
    ['40', '四十', '肆拾', 'sìshí', 'Thanh 4 + Thanh 2', 'TỨ THẬP', 'Xư-sứ', 'bốn mươi (40)', 'vocab-NUM-U02-W11', 'forty', '从学校骑车到植物园大概需要四十分钟。', 'Cóng xuéxiào qíchē dào zhíwùyuán dàgài xūyào sìshí fēnzhōng.', 'Đạp xe từ trường tới vườn bách thảo mất khoảng bốn mươi phút.', '💡 Lưu ý phân biệt phát âm: 四十 (sìshí = 40) vs 十四 (shísì = 14)!'],
    ['50', '五十', '伍拾', 'wǔshí', 'Thanh 3 + Thanh 2', 'NGŨ THẬP', 'Ủ-sứ', 'năm mươi (50)', 'vocab-NUM-U02-W12', 'fifty', '一百的一半正好就是五十，非常容易计算。', 'Yìbǎi de yíbàn zhènghǎo jiùshì wǔshí, fēicháng róngyì jìsuàn.', 'Một nửa của một trăm vừa khéo là năm mươi, cực kỳ dễ tính nhẩm.', '💡 Thành ngữ "五十步笑百步" (Kẻ chạy trốn 50 bước cười chê người chạy 100 bước — cá mè một lứa!).'],
    ['60', '六十', '陸拾', 'liùshí', 'Thanh 4 + Thanh 2', 'LỤC THẬP', 'Liêu-sứ', 'sáu mươi (60)', 'vocab-NUM-U03-W01', 'sixty', '时钟每走一圈正好是六十秒或六十分钟！', 'Shízhōng měi zǒu yì quān zhènghǎo shì liùshí miǎo huò liùshí fēnzhōng!', 'Đồng hồ quay đúng một vòng là sáu mươi giây hoặc sáu mươi phút!', '💡 Chu kỳ Lục thập hoa giáp (60 năm một vòng Can-Chi) cũng mang con số 60 kỳ diệu này!'],
    ['70', '七十', '柒拾', 'qīshí', 'Thanh 1 + Thanh 2', 'THẤT THẬP', 'Chi-sứ', 'bảy mươi (70)', 'vocab-NUM-U03-W02', 'seventy', '这棵高大的老银杏树已经有七十多岁啦！', 'Zhè kē gāodà de lǎo yínxìngshù yǐjīng yǒu qīshí duō suì la!', 'Cây bạch quả cổ thụ cao lớn này đã hơn bảy mươi tuổi rồi đấy!', '💡 Chú ý chữ 七 biến âm sang Thanh 2 trước Thanh 4, còn trước Thanh 2 vẫn giữ nguyên Thanh 1 qīshí!'],
    ['80', '八十', '捌拾', 'bāshí', 'Thanh 1 + Thanh 2', 'BÁT THẬP', 'Pa-sứ', 'tám mươi (80)', 'vocab-NUM-U03-W03', 'eighty', '经典小说《八十天环游地球》充满了惊险奇遇！', 'Jīngdiǎn xiǎoshuō “Bāshí Tiān Huányóu Dìqiú” chōngmǎn le jīngxiǎn qíyù!', 'Tiểu thuyết kinh điển "80 Ngày Vòng Quanh Thế Giới" tràn ngập những chuyến phiêu lưu kỳ thú!', '💡 Bát thập (80): số 8 đứng trước 十 tạo ngay tròn 80!'],
    ['90', '九十', '玖拾', 'jiǔshí', 'Thanh 3 + Thanh 2', 'CỬU THẬP', 'Chiểu-sứ', 'chín mươi (90)', 'vocab-NUM-U03-W04', 'ninety', '长方形桌子的四个角落全都是九十度直角！', 'Chángfāngxíng zhuōzi de sì gè jiǎoluò quándōu shì jiǔshí dù zhíjiǎo!', 'Bốn góc của chiếc bàn hình chữ nhật đều là góc vuông chín mươi độ!', '💡 Góc vuông 90° gọi là 九十度直角 (jiǔshí dù zhíjiǎo)!']
  ].map(([num, h, t, p, tn, hv, vp, m, vid, en, ez, ep, ev, note]) => mkNum({
    id: `zh-num-${num}`, hanzi: h, traditional: t, pinyin: p, tone: tn, hanViet: hv, viPhonetic: vp,
    meaning: m, hsk: 1, radical: `${h[0]} + 十 (Hàng chục)`, vocabId: vid, enWord: en,
    exampleZh: ez, examplePinyin: ep, exampleVi: ev, usageNote: note
  })),
  mkNum({
    id: 'zh-num-100', hanzi: '一百 / 百', traditional: '壹佰', pinyin: 'yìbǎi', tone: 'Thanh 4 + Thanh 3',
    hanViet: 'NHẤT BÁCH', viPhonetic: 'I-pải', meaning: 'một trăm (100)', hsk: 2,
    radical: '一 + 白 (Bách - Trăm)', vocabId: 'vocab-NUM-U03-W05', enWord: 'hundred', emoji: '💯',
    exampleZh: '汉字百科挑战太棒了，我拿到了满分一百分！',
    examplePinyin: 'Hànzì bǎikē tiǎozhàn tài bàng le, wǒ nádào le mǎnfēn yìbǎi fēn!',
    exampleVi: 'Thử thách bách khoa chữ Hán tuyệt quá, mình đạt điểm tuyệt đối một trăm điểm!',
    usageNote: '💡 Thành ngữ siêu hay: 百闻不如一见 ("Trăm nghe không bằng một thấy" - thấy icon trực quan hiệu quả gấp trăm lần!).'
  }),
  mkNum({
    id: 'zh-num-1000', hanzi: '一千 / 千', traditional: '壹仟', pinyin: 'yìqiān', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'NHẤT THIÊN', viPhonetic: 'I-chien', meaning: 'một nghìn (1,000)', hsk: 2,
    radical: '丿+ 十 (Thiên - Nghìn)', vocabId: 'vocab-NUM-U03-W06', enWord: 'thousand',
    exampleZh: '这座山大约有一千米高，站在山顶能看到美丽的云海！',
    examplePinyin: 'Zhè zuò shān dàyuē yǒu yìqiān mǐ gāo, zhàn zài shāndǐng néng kàndào měilì de yúnhǎi!',
    exampleVi: 'Ngọn núi này cao khoảng một nghìn mét, đứng trên đỉnh có thể ngắm biển mây tuyệt đẹp!',
    usageNote: '💡 Nét phẩy đầu trên chữ 十 (mười) tạo thành chữ 千 (một nghìn)!'
  }),
  mkNum({
    id: 'zh-num-10k', hanzi: '一万 / 万', traditional: '壹萬', pinyin: 'yíwàn', tone: 'Thanh 2 + Thanh 4',
    hanViet: 'NHẤT VẠN', viPhonetic: 'Í-oan', meaning: 'mười nghìn / một vạn (10,000)', hsk: 3,
    radical: '万 (Vạn - Hình con bọ cạp cổ chỉ số lượng cực nhiều)', vocabId: 'vocab-NUM-U03-W07', enWord: 'ten thousand',
    exampleZh: '万里长城蜿蜒一万多公里，是人类建筑史上的奇迹！',
    examplePinyin: 'Wànlǐ Chángchéng wānyán yíwàn duō gōnglǐ, shì rénlèi jiànzhùshǐ shàng de qíjì!',
    exampleVi: 'Vạn Lý Trường Thành uốn lượn hơn một vạn cây số, là kỳ quan lịch sử kiến trúc nhân loại!',
    usageNote: '💡 BÍ KÍP VÀNG ĐỌC SỐ TIẾNG TRUNG: Phương Tây tách 3 số 0 (Nghìn - Triệu), còn tiếng Trung tách 4 số 0 theo mốc 万 (10,000) và 亿 (100,000,000)! VD: 20,000 = 两万!'
  }),
  mkNum({
    id: 'zh-num-100k', hanzi: '十万', traditional: '拾萬', pinyin: 'shíwàn', tone: 'Thanh 2 + Thanh 4',
    hanViet: 'THẬP VẠN', viPhonetic: 'Sứ-oan', meaning: 'một trăm nghìn (100,000)', hsk: 3,
    radical: '十 (Mười) × 万 (Mười nghìn) = 100,000', vocabId: 'vocab-NUM-U03-W08', enWord: 'hundred thousand',
    exampleZh: '《十万个为什么》是陪伴无数小朋友爱上科学的启蒙宝书！',
    examplePinyin: '“Shíwàn Gè Wèishénme” shì péibàn wúshù xiǎopéngyou àishàng kēxué de qǐméng bǎoshū!',
    exampleVi: 'Bộ sách "Mười Vạn Câu Hỏi Vì Sao" là cuốn bách khoa khai tâm khiến vô số bạn nhỏ say mê khoa học!',
    usageNote: '💡 Tiếng Việt đọc "Một trăm nghìn", còn người Trung nói "十万" (Mười vạn)!'
  }),
  mkNum({
    id: 'zh-num-1m', hanzi: '一百万', traditional: '壹佰萬', pinyin: 'yìbǎiwàn', tone: 'Thanh 4 + Thanh 3 + Thanh 4',
    hanViet: 'NHẤT BÁCH VẠN', viPhonetic: 'I-pải-oan', meaning: 'một triệu (1,000,000)', hsk: 4,
    radical: '一 (1) × 百 (100) × 万 (10,000) = 1,000,000', vocabId: 'vocab-NUM-U03-W09', enWord: 'million',
    exampleZh: '一座超大热带雨林里生活着超过一百万种昆虫和植物！',
    examplePinyin: 'Yí zuò chāodà rèdài yǔlín lǐ shēnghuó zhe chāoguò yìbǎiwàn zhǒng kūnchóng hé zhíwù!',
    exampleVi: 'Một khu rừng mưa nhiệt đới khổng lồ là mái nhà của hơn một triệu loài côn trùng và thực vật!',
    usageNote: '💡 Mẹo tính nhanh: 1 Triệu = 100 lần của 1 Vạn → đọc ngay 一百万 (yìbǎiwàn)!'
  }),
  mkNum({
    id: 'zh-num-1b', hanzi: '十亿', traditional: '拾億', pinyin: 'shíyì', tone: 'Thanh 2 + Thanh 4',
    hanViet: 'THẬP ỨC', viPhonetic: 'Sứ-i', meaning: 'một tỷ (1,000,000,000)', hsk: 5,
    radical: '亻(Nhân) + 意 (Ý) → 1 亿 = 100 Triệu (10⁸)', vocabId: 'vocab-NUM-U03-W10', enWord: 'billion',
    exampleZh: '银河系里包含着超过一千倍于十亿颗的璀璨恒星！',
    examplePinyin: 'Yínhéxì lǐ bāohán zhe chāoguò yìqiān bèi yú shíyì kē de cuǐcàn héngxīng!',
    exampleVi: 'Dải Ngân Hà chứa hàng trăm tỷ ngôi sao sáng rực rỡ (nhiều gấp hàng trăm lần một tỷ)!',
    usageNote: '💡 Cẩn thận cực độ kẻo nhầm 10 lần! 1 亿 (yì) = 100,000,000 (100 triệu), nên 1 Tỷ (10⁹) PHẢI LÀ 十亿 (Mười trăm triệu)!'
  }),
  mkNum({
    id: 'zh-num-1t', hanzi: '一万亿 / 兆', traditional: '壹萬億', pinyin: 'yíwànyì / zhào', tone: 'Thanh 2 + Thanh 4 + Thanh 4',
    hanViet: 'NHẤT VẠN ỨC / TRIỆU', viPhonetic: 'Í-oan-i', meaning: 'một nghìn tỷ (10¹²)', hsk: 6,
    radical: '一万 (10⁴) × 一亿 (10⁸) = 10¹²', vocabId: 'vocab-NUM-U03-W11', enWord: 'trillion',
    exampleZh: '科学家估计银河系大约拥有一万亿颗行星围绕恒星旋转！',
    examplePinyin: 'Kēxuéjiā gūjì Yínhéxì dàyuē yōngyǒu yíwànyì kē xíngxīng wéirào héngxīng xuánzhuǎn!',
    exampleVi: 'Các nhà khoa học ước tính Dải Ngân Hà sở hữu khoảng một nghìn tỷ hành tinh quay quanh các ngôi sao!',
    usageNote: '💡 Tại đại lục gọi 10¹² là 一万亿; tại Đài Loan dùng chữ cổ 兆 (zhào - đừng nhầm chữ "Triệu" 10⁶ của tiếng Việt nhé!).'
  }),
  mkNum({
    id: 'zh-num-inf', hanzi: '无穷 / 无限', traditional: '無窮 / 無限', pinyin: 'wúqióng / wúxiàn', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'VÔ CÙNG / VÔ HẠN', viPhonetic: 'Ú-chúng / Ú-xen', meaning: 'vô cực / vô tận (∞)', hsk: 5,
    radical: '无 (Không có) + 穷 (Cùng tận) / 限 (Giới hạn)', vocabId: 'vocab-NUM-U03-W12', enWord: 'infinity', emoji: '♾️',
    exampleZh: '对宇宙和知识的好奇心能带给我们无穷无尽的探索快乐！',
    examplePinyin: 'Duì yǔzhòu hé zhīshi de hàoqíxīn néng dài gěi wǒmen wúqióng wújìn de tànsuǒ kuàilè!',
    exampleVi: 'Lòng tò mò trước vũ trụ và tri thức mang tới niềm vui khám phá vô tận vô biên!',
    usageNote: '💡 Ký hiệu toán học ∞ đọc chuẩn xác là 无穷大 (wúqióngdà - Vô cực lớn)! Chúc trẻ em tương lai "无限可能" (Tiềm năng vô hạn)!'
  })
];

// ── 2. ORDINAL NUMBERS 1st–Millionth + PENULTIMATE/LAST (36 3D ICONS) ──
const ORDINAL_ENTRIES = [
  ['first', '第一', 'dì-yī', 'ĐỆ NHẤT', 'Ti-i', 'thứ nhất (1st)', 1, 'vocab-NUM-U04-W01', '🥇', '她在汉字听写比赛中获得了第一名！', 'Tā zài Hànzì tīngxiě bǐsài zhōng huòdé le dì-yī míng!', 'Bé đã xuất sắc giành giải Nhất trong cuộc thi nghe viết chữ Hán!', '💡 CÔNG THỨC VÀNG SỐ THỨ TỰ: Chỉ việc đặt chữ 第 (dì - ĐỆ) ngay trước mọi số đếm! VD: 第一 (Đệ nhất), 第二 (Đệ nhị).'],
  ['second', '第二', 'dì-èr', 'ĐỆ NHỊ', 'Ti-ơ', 'thứ hai / thứ nhì (2nd)', 1, 'vocab-NUM-U04-W02', '🥈', '请翻开故事书的第二页看一看漂亮插画。', 'Qǐng fānkāi gùshishū de dì-èr yè kànyikàn piàoliang chāhuà.', 'Hãy mở trang thứ hai của sách truyện để ngắm tranh minh họa nhé.', '💡 Trong số thứ tự BẮT BUỘC dùng 二 (第二), KHÔNG dùng 两!'],
  ['third', '第三', 'dì-sān', 'ĐỆ TAM', 'Ti-san', 'thứ ba (3rd)', 1, 'vocab-NUM-U04-W03', '🥉', '地球是从太阳由内往外数的第三颗行星。', 'Dìqiú shì cóng Tàiyáng yóu nèi wǎng wài shǔ de dì-sān kē xíngxīng.', 'Trái Đất là hành tinh thứ ba tính từ Mặt Trời ra ngoài.', '💡 Đứng trước lượng từ khi cần đọc dứt khoát như 第三天 (ngày thứ 3).'],
  ['fourth', '第四', 'dì-sì', 'ĐỆ TỨ', 'Ti-xư', 'thứ tư (4th)', 2, 'vocab-NUM-U04-W04', '🏅', '小火车正在穿过今天旅程的第四座大桥！', 'Xiǎo huǒchē zhèngzài chuānguò jīntiān lǚchéng de dì-sì zuò dàqiáo!', 'Đoàn tàu nhỏ đang băng qua cây cầu lớn thứ tư trong hành trình hôm nay!', '💡 Thứ trong tuần (Thứ Tư) dùng 星期三 (Vì Trung Quốc tính Thứ Hai là 星期一)!'],
  ['fifth', '第五', 'dì-wǔ', 'ĐỆ NGŨ', 'Ti-ủ', 'thứ năm (5th)', 2, 'vocab-NUM-U04-W05', '🏅', '木星是太阳系中距离太阳第五近的庞大行星。', 'Mùxīng shì Tàiyángxì zhōng jùlí Tàiyáng dì-wǔ jìn de pángdà xíngxīng.', 'Sao Mộc là hành tinh khổng lồ nằm ở vị trí thứ năm tính từ Mặt Trời.', '💡 Thứ hạng 第五 (Đệ ngũ) dùng dấu nối gạch ngang khi viết pinyin "dì-wǔ" để tách âm rõ.'],
  ['sixth', '第六', 'dì-liù', 'ĐỆ LỤC', 'Ti-liêu', 'thứ sáu (6th)', 2, 'vocab-NUM-U04-W06', '🏅', '土星以它璀璨的冰晶光环排名第六颗行星。', 'Tǔxīng yǐ tā cuǐcàn de bīngjīng guānghuán páimíng dì-liù kē xíngxīng.', 'Sao Thổ với vành đai băng lấp lánh đứng vị trí thứ sáu.', '💡 Cả năm ngón tay nếu thêm một ngón nữa thì gọi 第六指!'],
  ['seventh', '第七', 'dì-qī', 'ĐỆ THẤT', 'Ti-chi', 'thứ bảy (7th)', 2, 'vocab-NUM-U04-W07', '🏅', '这是这个月以来连续第七个风和日丽的大晴天！', 'Zhè shì zhège yuè yǐlái liánxù dì-qī gè fēnghé-rìlì de dà qíngtiān!', 'Đây là ngày nắng ấm gió nhẹ liên tiếp thứ bảy trong tháng này!', '💡 Trong âm nhạc, cung bậc nốt thứ 7 gọi là 第七音阶.'],
  ['eighth', '第八', 'dì-bā', 'ĐỆ BÁT', 'Ti-pa', 'thứ tám (8th)', 2, 'vocab-NUM-U04-W08', '🏅', '海王星是太阳系最外侧的第八颗蓝色冰巨星。', 'Hǎiwángxīng shì Tàiyángxì zuì wàicè de dì-bā kē lánsè bīngjùxīng.', 'Sao Hải Vương là hành tinh băng khổng lồ màu xanh thứ tám ngoài rìa Hệ Mặt Trời.', '💡 Khi phát âm 第八 giữ nguyên âm "bā" không đổi điệu dù đứng trước dấu thanh khác!'],
  ['ninth', '第九', 'dì-jiǔ', 'ĐỆ CỬU', 'Ti-chiểu', 'thứ chín (9th)', 2, 'vocab-NUM-U04-W09', '🏅', '第九天早上，探险小队终于登上了云端观景台。', 'Dì-jiǔ tiān zǎoshang, tànxiǎn xiǎoduì zhōngyú dēngshàng le yúnduān guānjǐngtái.', 'Sáng ngày thứ chín, đội thám hiểm cuối cùng đã lên tới đài quan sát giữa tầng mây.', '💡 Chương 9 của tiểu thuyết = 第九章 (dì-jiǔ zhāng).'],
  ['tenth', '第十', 'dì-shí', 'ĐỆ THẬP', 'Ti-sứ', 'thứ mười (10th)', 2, 'vocab-NUM-U04-W10', '🏅', '我们一起完美地完成了第一单元的第十个挑战任务！', 'Wǒmen yìqǐ wánměi de wánchéng le dì-yī dānyuán de dì-shí gè tiǎozhàn rènwu!', 'Chúng mình đã cùng nhau hoàn thành xuất sắc nhiệm vụ thử thách thứ mười của bài 1!', '💡 Rất hay dùng trong xếp hạng Top 10 = 前十名 (Qián shí míng).'],
  ['eleventh', '第十一', 'dì-shíyī', 'ĐỆ THẬP NHẤT', 'Ti-sứ-i', 'thứ mười một (11th)', 2, 'vocab-NUM-U04-W11', '🔢', '在长跑比赛中，小明坚持冲过终点取得了第十一名！', 'Zài chángpǎo bǐsài zhōng, Xiǎomíng jiānchí chōngguò zhōngdiǎn qǔdé le dì-shíyī míng!', 'Trong cuộc thi chạy đường dài, Tiểu Minh bền bỉ về đích giành vị trí thứ mười một!', '💡 Sau 第, ghép số lớn thế nào cũng chỉ đọc tuần tự không hề rối rắm như tiếng Anh!'],
  ['twelfth', '第十二', 'dì-shí’èr', 'ĐỆ THẬP NHỊ', 'Ti-sứ-ơ', 'thứ mười hai (12th)', 2, 'vocab-NUM-U04-W12', '🔢', '十二月是一年中的第十二个月，也是充满圣诞祝福的月份！', 'Shí’èryuè shì yì nián zhōng de dì-shí’èr gè yuè, yě shì chōngmǎn Shèngdàn zhùfú de yuèfèn!', 'Tháng Mười Hai là tháng thứ mười hai trong năm, tràn ngập lời chúc Giáng Sinh!', '💡 Lượng từ tháng + 第十二个月: tháng cuối năm.'],
  ['thirteenth', '第十三', 'dì-shísān', 'ĐỆ THẬP TAM', 'Ti-sứ-san', 'thứ mười ba (13th)', 2, 'vocab-NUM-U05-W01', '🔢', '这是博物馆十三号展厅里的第十三具完整恐龙化石！', 'Zhè shì bówùguǎn shísān hào zhǎntīng lǐ de dì-shísān jù wánzhěng kǒnglóng huàshí!', 'Đây là bộ hóa thạch khủng long hoàn chỉnh thứ mười ba trong phòng triển lãm số 13!', '💡 Chú ý: số phòng/nhà hay dùng 号 (hào); thứ tự đếm số chiếc dùng 第十三.'],
  ['fourteenth', '第十四', 'dì-shísì', 'ĐỆ THẬP TỨ', 'Ti-sứ-xư', 'thứ mười bốn (14th)', 2, 'vocab-NUM-U05-W02', '🔢', '这列高铁一共有十六节车厢，我们在第十四节座位。', 'Zhè liè gāotiě yígòng yǒu shíliù jié chēxiāng, wǒmen zài dì-shísì jié zuòwèi.', 'Đoàn tàu cao tốc này có 16 toa, ghế của chúng ta ở toa thứ mười bốn.', '💡 Toa tàu dùng lượng từ 节 (jié)!'],
  ['fifteenth', '第十五', 'dì-shíwǔ', 'ĐỆ THẬP NGŨ', 'Ti-sứ-ủ', 'thứ mười lăm (15th)', 2, 'vocab-NUM-U05-W03', '🔢', '翻到第十五页，就能看到威风凛凛的三角龙彩色大图片！', 'Fāndào dì-shíwǔ yè, jiù néng kàndào wēifēng-lǐnlǐn de sānjiǎolóng cǎisè dà túpiàn!', 'Lật sang trang thứ mười lăm là thấy ngay tranh màu lớn chú khủng long ba sừng oai phong!', '💡 Số trang sách ghép 第 + số + 页 (yè - trang)!'],
  ['sixteenth', '第十六', 'dì-shíliù', 'ĐỆ THẬP LỤC', 'Ti-sứ-liêu', 'thứ mười sáu (16th)', 2, 'vocab-NUM-U05-W04', '🔢', '这是我们学校第十六届春季少年趣味运动会。', 'Zhè shì wǒmen xuéxiào dì-shíliù jiè chūnjì shàonián qùwèi yùndònghuì.', 'Đây là đại hội thể thao vui nhộn lần thứ mười sáu của trường chúng mình.', '💡 Kỳ/lần tổ chức sự kiện dùng lượng từ 届 (jiè)!'],
  ['seventeenth', '第十七', 'dì-shíqī', 'ĐỆ THẬP THẤT', 'Ti-sứ-chi', 'thứ mười bảy (17th)', 2, 'vocab-NUM-U05-W05', '🔢', '第十七题是一道非常考验逻辑思考的航天科普填空题。', 'Dì-shíqī tí shì yí dào fēicháng kǎoyàn luójí sīkǎo de hángtiān kēpǔ tiánkòngtí.', 'Câu hỏi thứ mười bảy là một câu điền từ khoa học vũ trụ thử thách tư duy logic!', '💡 Câu hỏi bài thi dùng 道 (dào) hoặc 题 (tí)!'],
  ['eighteenth', '第十八', 'dì-shíbā', 'ĐỆ THẬP BÁT', 'Ti-sứ-pa', 'thứ mười tám (18th)', 2, 'vocab-NUM-U05-W06', '🔢', '姐姐在第十八个生日蜡烛吹灭前许下了环球旅行的心愿。', 'Jiějie zài dì-shíbā gè shēngrì làzhú chuīmiè qián xǔxià le huánqiú lǚxíng de xīnyuàn.', 'Chị gái ước một chuyến du lịch vòng quanh thế giới trước khi thổi tắt cây nến sinh nhật thứ 18.', '💡 Không bao giờ biến âm phức tạp ở hàng thứ tự 第!'],
  ['nineteenth', '第十九', 'dì-shíjiǔ', 'ĐỆ THẬP CỬU', 'Ti-sứ-chiểu', 'thứ mười chín (19th)', 2, 'vocab-NUM-U05-W07', '🔢', '蒸汽火车与电报发明于精彩纷呈的第十九个世纪。', 'Zhēngqì huǒchē yǔ diànbào fāmíng yú jīngcǎi fēnchéng de dì-shíjiǔ gè shìjì.', 'Tàu hỏa hơi nước và điện báo được phát minh vào thế kỷ thứ mười chín đầy rực rỡ.', '💡 Tên thế kỷ bỏ được cả chữ 第: 十九世纪 = Thế kỷ XIX!'],
  ['twentieth', '第二十', 'dì-èrshí', 'ĐỆ NHỊ THẬP', 'Ti-ơ-sứ', 'thứ hai mươi (20th)', 2, 'vocab-NUM-U05-W08', '🔢', '人类首次登上月球发生在精彩非凡的第二十个世纪！', 'Rénlèi shǒucì dēngshàng Yuèqiú fāshēng zài jīngcǎi fēifán de dì-èrshí gè shìjì!', 'Con người lần đầu đặt chân lên Mặt Trăng vào thế kỷ thứ hai mươi vĩ đại!', '💡 Ghép 第 + 二十 dễ ợt!'],
  ['twenty-first', '第二十一', 'dì-èrshíyī', 'ĐỆ NHỊ THẬP NHẤT', 'Ti-ơ-sứ-i', 'thứ hai mươi mốt (21st)', 3, 'vocab-NUM-U05-W09', '🔢', '我们正生活在人工智能飞速发展的第二十一个世纪！', 'Wǒmen zhèng shēnghuó zài réngōng zhìnéng fēisù fāzhǎn de dì-èrshíyī gè shìjì!', 'Chúng ta đang sống trong thế kỷ thứ hai mươi mốt đầy tốc độ của Trí tuệ nhân tạo!', '💡 Không có ngoại lệ đuôi -st/-th lằng nhằng như tiếng Anh!'],
  ['twenty-second', '第二十二', 'dì-èrshí’èr', 'ĐỆ NHỊ THẬP NHỊ', 'Ti-ơ-sứ-ơ', 'thứ hai mươi hai (22nd)', 3, 'vocab-NUM-U05-W10', '🔢', '第二十二课将带领同学们探索世界奇观和奇妙交通！', 'Dì-èrshí’èr kè jiāng dàilǐng tóngxuémen tànsuǒ shìjiè qíguān hé qímiào jiāotōng!', 'Bài học thứ hai mươi hai sẽ đưa các bạn khám phá kỳ quan thế giới và giao thông kỳ thú!', '💡 Rất hữu dụng khi gọi tên bài học: 第二十二课.'],
  ['twenty-third', '第二十三', 'dì-èrshísān', 'ĐỆ NHỊ THẬP TAM', 'Ti-ơ-sứ-san', 'thứ hai mươi ba (23rd)', 3, 'vocab-NUM-U05-W11', '🔢', '书架上刚好摆着我最喜欢的第二十三本科学漫画故事书！', 'Shūjià shang gānghǎo bǎizhe wǒ zuì xǐhuan de dì-èrshísān běn kēxué mànhuà gùshishū!', 'Trên giá sách vừa khéo đặt cuốn truyện tranh khoa học thứ hai mươi ba mà mình thích nhất!', '💡 Số áo cầu thủ đọc bằng 号: 二十三号.'],
  ['twenty-fourth', '第二十四', 'dì-èrshísì', 'ĐỆ NHỊ THẬP TỨ', 'Ti-ơ-sứ-xư', 'thứ hai mươi tư (24th)', 3, 'vocab-NUM-U05-W12', '🔢', '一天有二十四个小时，第二十四个小时正好迎接午夜钟声！', 'Yì tiān yǒu èrshísì gè xiǎoshí, dì-èrshísì gè xiǎoshí zhènghǎo yíngjiē wǔyè zhōngshēng!', 'Một ngày có 24 giờ, giờ thứ hai mươi tư vừa khéo đón tiếng chuông nửa đêm!', '💡 Cực kỳ hợp lệ khi chỉ giờ giấc hoặc 24 tiết khí cổ đại (二十四节气)!'],
  ['thirtieth', '第三十', 'dì-sānshí', 'ĐỆ TAM THẬP', 'Ti-san-sứ', 'thứ ba mươi (30th)', 3, 'vocab-NUM-U06-W01', '🔢', '今天是我们连续每天阅读绘本打卡的第三十天！', 'Jīntiān shì wǒmen liánxù měitiān yuèdú huìběn dǎkǎ de dì-sānshí tiān!', 'Hôm nay là ngày thứ ba mươi liên tiếp chúng mình điểm danh đọc sách tranh mỗi ngày!', '💡 Tròn 1 tháng ôn tập SRS Day 30 = 第三十天!'],
  ['fortieth', '第四十', 'dì-sìshí', 'ĐỆ TỨ THẬP', 'Ti-xư-sứ', 'thứ bốn mươi (40th)', 3, 'vocab-NUM-U06-W02', '🔢', '翻过第四十页，地图书就来到了美丽的非洲大草原！', 'Fānguò dì-sìshí yè, dìtúshū jiù láidào le měilì de Fēizhōu dà cǎoyuán!', 'Lật qua trang thứ bốn mươi, cuốn át-lát đưa ta tới thảo nguyên châu Phi xinh đẹp!', '💡 Cứ 第 + 数 không hề sai một nhịp nào.'],
  ['fiftieth', '第五十', 'dì-wǔshí', 'ĐỆ NGŨ THẬP', 'Ti-ủ-sứ', 'thứ năm mươi (50th)', 3, 'vocab-NUM-U06-W03', '🔢', '爷爷奶奶今年一起庆祝金婚第五十周年纪念日！', 'Yéye nǎinai jīnnián yìqǐ qìngzhù jīnhūn dì-wǔshí zhōunián jìniànrì!', 'Ông bà nội năm nay cùng nhau ăn mừng kỷ niệm năm mươi năm đám cưới vàng!', '💡 Năm kỷ niệm dùng 周年 (zhōunián)!'],
  ['sixtieth', '第六十', 'dì-liùshí', 'ĐỆ LỤC THẬP', 'Ti-liêu-sứ', 'thứ sáu mươi (60th)', 3, 'vocab-NUM-U06-W04', '🔢', '第六十秒钟一过，沙漏里的最后一粒金沙刚好落到底部！', 'Dì-liùshí miǎozhōng yí guò, shālòu lǐ de zuìhòu yí lì jīnshā gānghǎo luòdào dǐbù!', 'Vừa qua giây thứ sáu mươi, hạt cát vàng cuối cùng trong đồng hồ cát vừa khéo rơi xuống đáy!', '💡 60 giây = 一分钟 (1 phút)!'],
  ['seventieth', '第七十', 'dì-qīshí', 'ĐỆ THẤT THẬP', 'Ti-chi-sứ', 'thứ bảy mươi (70th)', 4, 'vocab-NUM-U06-W05', '🔢', '这座百年古老灯塔迎来了它的第七十个航海守护年。', 'Zhè zuò bǎinián gǔlǎo dēngtǎ yínglái le tāde dì-qīshí gè hánghǎi shǒuhù nián.', 'Ngọn hải đăng cổ kính đón năm canh giữ biển thứ bảy mươi của nó.', '💡 Dùng 第 + hàng chục rất gọn!'],
  ['eightieth', '第八十', 'dì-bāshí', 'ĐỆ BÁT THẬP', 'Ti-pa-sứ', 'thứ tám mươi (80th)', 4, 'vocab-NUM-U06-W06', '🔢', '这艘科考破冰船刚刚完成了第八十次南极科考补给航行！', 'Zhè sōu kēkǎo pòbīngchuán gānggāng wánchéng le dì-bāshí cì Nánjí kēkǎo bǔjǐ hángxíng!', 'Con tàu phá băng nghiên cứu vừa hoàn thành chuyến hải trình tiếp tế Nam Cực lần thứ tám mươi!', '💡 Số lần thực hiện dùng 次 (cì)!'],
  ['ninetieth', '第九十', 'dì-jiǔshí', 'ĐỆ CỬU THẬP', 'Ti-chiểu-sứ', 'thứ chín mươi (90th)', 4, 'vocab-NUM-U06-W07', '🔢', '全班一起为曾祖母的第九十岁大寿唱响了生日歌！', 'Quánbān yìqǐ wèi zēngzǔmǔ de dì-jiǔshí suì dàshòu chàngxiǎng le shēngrìgē!', 'Cả lớp cùng hát vang bài chúc mừng đại thọ chín mươi tuổi của cụ cố!', '💡 Chúc thọ 90 tuổi dùng Đại Thọ 大寿!'],
  ['hundredth', '第一百', 'dì-yìbǎi', 'ĐỆ NHẤT BÁCH', 'Ti-i-pải', 'thứ một trăm (100th)', 4, 'vocab-NUM-U06-W08', '💯', '这是我们词汇百科馆收录的第一百辆奇妙世界交通工具！', 'Zhè shì wǒmen cíhuì bǎikēguǎn shōulù de dì-yìbǎi liàng qímiào shìjiè jiāotōng gōngjù!', 'Đây là phương tiện giao thông thế giới kỳ thú thứ một trăm được đưa vào từ điển!', '💡 Sau 第 không bao giờ lược chữ 一 trong 一百: phải nói đầy đủ 第一百!'],
  ['thousandth', '第一千', 'dì-yìqiān', 'ĐỆ NHẤT THIÊN', 'Ti-i-chien', 'thứ một nghìn (1,000th)', 4, 'vocab-NUM-U06-W09', '🔢', '今天是这座绿色城市儿童图书馆迎来的第一千位小会员！', 'Jīntiān shì zhè zuò lǜsè chéngshì értóng túshūguǎn yínglái de dì-yìqiān wèi xiǎo huìyuán!', 'Hôm nay thư viện thiếu nhi xanh chào đón bạn hội viên nhí thứ một nghìn!', '💡 Không viết 第千 mà phải đầy đủ 第一千!'],
  ['millionth', '第一百万', 'dì-yìbǎiwàn', 'ĐỆ NHẤT BÁCH VẠN', 'Ti-i-pải-oan', 'thứ một triệu (1,000,000th)', 5, 'vocab-NUM-U06-W10', '🏆', '游乐园彩球飞舞，祝贺今天入园的第一百万名幸运游客！', 'Yóulèyuán cǎiqiú fēiwǔ, zhùhè jīntiān rùyuán de dì-yìbǎiwàn míng xìngyùn yóukè!', 'Công viên tung bóng bay chúc mừng vị khách may mắn thứ một triệu bước vào cổng!', '💡 Ghép 第 + 一百万 chuẩn mực 100%!'],
  ['penultimate', '倒数第二', 'dàoshǔ dì-èr', 'ĐẢO SỔ ĐỆ NHỊ', 'Tao-sủ ti-ơ', 'áp chót / thứ hai từ cuối lên', 6, 'vocab-NUM-U06-W11', '2️⃣', '从终点往回数，这节蓝色车厢排在长长列车的倒数第二位。', 'Cóng zhōngdiǎn wǎng huí shǔ, zhè jié lánsè chēxiāng páizài chángcháng lièchē de dàoshǔ dì-èr wèi.', 'Đếm ngược từ đuôi lại, toa xanh dương này xếp ở vị trí áp chót của đoàn tàu dài!', '💡 Cực kỳ thực dụng: 倒数 (đếm ngược lại) + 第一 (chót bảng) / 第二 (áp chót)!'],
  ['last', '最后 / 最后一个', 'zuìhòu', 'TỐI HẬU', 'Chuây-hâu', 'cuối cùng / sau chót', 2, 'vocab-NUM-U06-W12', '🔚', '最后一块积木放上去之后，梦想城堡终于大功告成了！', 'Zuìhòu yí kuài jīmù fàngshàngqù zhīhòu, mèngxiǎng chéngbǎo zhōngyú dàgōng-gàochéng le!', 'Sau khi đặt khối gỗ cuối cùng lên, tòa lâu đài trong mơ cuối cùng đã hoàn thành mỹ mãn!', '💡 Ghép với lượng từ trực tiếp ở giữa: 最后一天 (ngày cuối), 最后一个 (cái cuối cùng).']
].map(([en, hanzi, pinyin, hv, vp, m, hsk, vid, emoji, ez, ep, ev, note]) => mkNum({
  id: `zh-ord-${en.replace(/[^a-z0-9]/gi, '')}`,
  hanzi, traditional: hanzi, pinyin, tone: 'Đứng đầu bằng 第 (Thanh 4)', hanViet: hv, viPhonetic: vp,
  meaning: m, hsk, radical: '⺮+ 弟 (Đệ - Thứ tự nối tiếp nhau)', vocabId: vid, enWord: en, emoji,
  exampleZh: ez, examplePinyin: ep, exampleVi: ev, usageNote: note
}));

// ── 3. FRACTIONS, MULTIPLES, COLLECTIVES, ROMAN NUMERALS & MATH (46 3D ICONS) ──
const MATH_EXT_ENTRIES = [
  mkNum({
    id: 'zh-fr-half', hanzi: '一半 / 二分之一', traditional: '一半 / 二分之一', pinyin: 'yíbàn / èrfēnzhīyī',
    tone: 'Thanh 2 + Thanh 4', hanViet: 'NHẤT BÁN / NHỊ PHÂN CHI NHẤT', viPhonetic: 'Í-pan / Ơ-phân-chư-i',
    meaning: 'một nửa (1/2)', hsk: 3, radical: '一 + 半 (Cắt chia đôi) • Quy tắc Mẫu + 分之 + Tử',
    vocabId: 'vocab-NUM-U07-W01', enWord: 'half', emoji: '🌗',
    exampleZh: '哥哥把甜甜的大西瓜公平地切开，分给弟弟一半！',
    examplePinyin: 'Gēge bǎ tiántián de dà xīguā gōngpíng de qiēkāi, fēngěi dìdi yíbàn!',
    exampleVi: 'Anh trai bổ đôi quả dưa hấu ngọt lịm thật công bằng và chia cho em trai một nửa!',
    usageNote: '💡 QUY TẮC PHÂN SỐ ĐẢO NGƯỢC CỰC HAY: Tiếng Trung đọc MẪU SỐ trước rồi mới 分之 ("phần của") rồi tới TỬ SỐ! Nên 1/2 = 二分之一 ("Hai phần lấy một")!'
  }),
  mkNum({
    id: 'zh-fr-third', hanzi: '三分之一', traditional: '三分之一', pinyin: 'sānfēnzhīyī',
    tone: 'Thanh 1 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'TAM PHÂN CHI NHẤT', viPhonetic: 'San-phân-chư-i',
    meaning: 'một phần ba (1/3)', hsk: 4, radical: '三 (Mẫu số 3) + 分之 (phần) + 一 (Tử số 1)',
    vocabId: 'vocab-NUM-U07-W02', enWord: 'third', emoji: '🍰',
    exampleZh: '披萨平均切成三块，明英开心拿了正好占三分之一的那块。',
    examplePinyin: 'Pīsà píngjūn qiēchéng sān kuài, Míngyīng kāixīn ná le zhènghǎo zhàn sānfēnzhīyī de nà kuài.',
    exampleVi: 'Chiếc bánh pizza cắt đều 3 phần, Minh Anh vui vẻ lấy miếng chiếm đúng một phần ba.',
    usageNote: '💡 Đọc xuôi 4 thanh ngang cực êm tai! Dùng 占 (zhàn = chiếm tỉ lệ) + phân số!'
  }),
  mkNum({
    id: 'zh-fr-quarter', hanzi: '四分之一', traditional: '四分之一', pinyin: 'sìfēnzhīyī',
    tone: 'Thanh 4 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'TỨ PHÂN CHI NHẤT', viPhonetic: 'Xư-phân-chư-i',
    meaning: 'một phần tư (1/4)', hsk: 4, radical: '四 (4) + 分之 + 一 (1)',
    vocabId: 'vocab-NUM-U07-W03', enWord: 'quarter', emoji: '🍕',
    exampleZh: '十五分钟恰好是一个小时的四分之一，也就是一刻钟！',
    examplePinyin: 'Shíwǔ fēnzhōng qiàhǎo shì yí gè xiǎoshí de sìfēnzhīyī, yě jiùshì yí kèzhōng!',
    exampleVi: 'Mười lăm phút vừa khéo là một phần tư của một giờ, tức là một "khắc" đồng hồ!',
    usageNote: '💡 Nên nói giờ "3 giờ 15 phút" trong tiếng Trung chính là 三点一刻 (3 giờ + 1/4 giờ = 1 khắc 15 phút)!'
  }),
  mkNum({
    id: 'zh-fr-fifth', hanzi: '五分之一', traditional: '五分之一', pinyin: 'wǔfēnzhīyī',
    tone: 'Thanh 3 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'NGŨ PHÂN CHI NHẤT', viPhonetic: 'Ủ-phân-chư-i',
    meaning: 'một phần năm (1/5)', hsk: 4, radical: '五 (5) + 分之 + 一 (1)',
    vocabId: 'vocab-NUM-U07-W04', enWord: 'fifth', emoji: '🥧',
    exampleZh: '地球空气中大约有五分之一的成分是我们呼吸所需的氧气。',
    examplePinyin: 'Dìqiú kōngqì zhōng dàyuē yǒu wǔfēnzhīyī de chéngfèn shì wǒmen hūxī suǒxū de yǎngqì.',
    exampleVi: 'Trong bầu khí quyển Trái Đất có khoảng một phần năm (21%) là khí Ô-xi giúp chúng ta hít thở.',
    usageNote: '💡 Dễ áp dụng cho mọi khoa học tự nhiên!'
  }),
  mkNum({
    id: 'zh-fr-sixth', hanzi: '六分之一', traditional: '六分之一', pinyin: 'liùfēnzhīyī',
    tone: 'Thanh 4 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'LỤC PHÂN CHI NHẤT', viPhonetic: 'Liêu-phân-chư-i',
    meaning: 'một phần sáu (1/6)', hsk: 4, radical: '六 (6) + 分之 + 一 (1)',
    vocabId: 'vocab-NUM-U07-W05', enWord: 'sixth', emoji: '🎲',
    exampleZh: '抛一次标准六面骰子，摇出点6的机会大约是六分之一！',
    examplePinyin: 'Pāo yícì biāozhǔn liùmiàn tóuzi, yáochū diǎn liù de jīhuì dàgài shì liùfēnzhīyī!',
    exampleVi: 'Tung một lần xúc xắc sáu mặt chuẩn, xác suất ra mặt 6 chấm là một phần sáu!',
    usageNote: '💡 Sáu mặt xúc xắc và trọng lực Mặt Trăng (= 1/6 Trái Đất) đều gặp con số 六分之一 này!'
  }),
  mkNum({
    id: 'zh-fr-eighth', hanzi: '八分之一', traditional: '八分之一', pinyin: 'bāfēnzhīyī',
    tone: 'Thanh 1 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'BÁT PHÂN CHI NHẤT', viPhonetic: 'Pa-phân-chư-i',
    meaning: 'một phần tám (1/8)', hsk: 4, radical: '八 (8) + 分之 + 一 (1)',
    vocabId: 'vocab-NUM-U07-W06', enWord: 'eighth', emoji: '🎂',
    exampleZh: '生日大蛋糕平均切出八块，每位小伙伴都能分到八分之一！',
    examplePinyin: 'Shēngrì dà dàngāo píngjūn qiēchū bā kuài, měi wèi xiǎo huǒbàn dōu néng fēndào bāfēnzhīyī!',
    exampleVi: 'Bánh sinh nhật cắt đều tám miếng, mỗi bạn nhỏ đều được chia đúng một phần tám!',
    usageNote: '💡 Trộn tất cả thanh 1 bằng phẳng nên đọc rất mượt.'
  }),
  mkNum({
    id: 'zh-fr-tenth', hanzi: '十分之一', traditional: '十分之一', pinyin: 'shífēnzhīyī',
    tone: 'Thanh 2 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'THẬP PHÂN CHI NHẤT', viPhonetic: 'Sứ-phân-chư-i',
    meaning: 'một phần mười (1/10)', hsk: 4, radical: '十 (10) + 分之 + 一 (1)',
    vocabId: 'vocab-NUM-U07-W07', enWord: 'tenth', emoji: '📏',
    exampleZh: '一毫米恰好是一厘米的十分之一，尺子上每个小格都非常清晰！',
    examplePinyin: 'Yì háomǐ qiàhǎo shì yì límǐ de shífēnzhīyī, chǐzi shàng měi gè xiǎogé dōu fēicháng qīngxī!',
    exampleVi: 'Một mi-li-mét vừa khéo bằng một phần mười xăng-ti-mét, mỗi vạch nhỏ trên thước rất rõ nét!',
    usageNote: '💡 Còn tính phần trăm = 百分之 (Bǎifēnzhī - Trăm phần của)! Ví dụ 50% = 百分之五十!'
  }),
  mkNum({
    id: 'zh-fr-2t3', hanzi: '三分之二', traditional: '三分之二', pinyin: 'sānfēnzhī’èr',
    tone: 'Thanh 1 + Thanh 1 + Thanh 1 + Thanh 4', hanViet: 'TAM PHÂN CHI NHỊ', viPhonetic: 'San-phân-chư-ơ',
    meaning: 'hai phần ba (2/3)', hsk: 4, radical: '三 (Mẫu 3) + 分之 + 二 (Tử 2)',
    vocabId: 'vocab-NUM-U07-W08', enWord: 'two-thirds', emoji: '📊',
    exampleZh: '水大约占了人类正常体重的三分之二！',
    examplePinyin: 'Shuǐ dàyuē zhàn le rénlèi zhèngcháng tǐzhòng de sānfēnzhī’èr!',
    exampleVi: 'Nước chiếm tới khoảng hai phần ba trọng lượng cơ thể bình thường của con người!',
    usageNote: '💡 Nhớ kỹ không bao giờ đọc nhầm thứ tự: "2/3" = 三 (3) 分之 二 (2)!'
  }),
  mkNum({
    id: 'zh-fr-3q', hanzi: '四分之三', traditional: '四分之三', pinyin: 'sìfēnzhīsān',
    tone: 'Thanh 4 + Thanh 1 + Thanh 1 + Thanh 1', hanViet: 'TỨ PHÂN CHI TAM', viPhonetic: 'Xư-phân-chư-san',
    meaning: 'ba phần tư (3/4)', hsk: 4, radical: '四 (Mẫu 4) + 分之 + 三 (Tử 3)',
    vocabId: 'vocab-NUM-U07-W09', enWord: 'three-quarters', emoji: '🌔',
    exampleZh: '四十五分钟正好等于一小时的四分之三，即三刻钟。',
    examplePinyin: 'Sìshíwǔ fēnzhōng zhènghǎo děngyú yì xiǎoshí de sìfēnzhīsān, jí sānkèzhōng.',
    exampleVi: 'Bốn mươi lăm phút bằng đúng ba phần tư của một giờ, tức ba khắc.',
    usageNote: '💡 Rất hay dùng trong nhịp nhạc 3/4 (Điệu Valse lãng mạn: 三四拍) và tỉ lệ phần trăm 75%!'
  }),
  mkNum({
    id: 'zh-fr-dec', hanzi: '小数', traditional: '小數', pinyin: 'xiǎoshù',
    tone: 'Thanh 3 + Thanh 4', hanViet: 'TIỂU SỐ', viPhonetic: 'Xẻo-su',
    meaning: 'số thập phân (ví dụ 0.5, 3.14)', hsk: 5, radical: '小 (Nhỏ hơn 1 đơn vị) + 数 (Số đếm)',
    vocabId: 'vocab-NUM-U07-W11', enWord: 'decimal', emoji: '🔢',
    exampleZh: '圆周率是一个无限不循环小数，通常写作三点一四。',
    examplePinyin: 'Yuánzhōulǜ shì yí gè wúxiàn bù xúnhuán xiǎoshù, tōngcháng xiězuò sāndiǎnyīsì.',
    exampleVi: 'Số Pi là một số thập phân vô hạn không tuần hoàn, thường viết gọn là 3.14 (Ba chấm một bốn).',
    usageNote: '💡 Dấu chấm thập phân đọc là 点 (diǎn): 3.14 đọc 三点一四 (Sān diǎn yī sì)!'
  }),
  mkNum({
    id: 'zh-fr-rat', hanzi: '比例 / 比', traditional: '比例 / 比', pinyin: 'bǐlì / bǐ',
    tone: 'Thanh 3 + Thanh 4', hanViet: 'TỶ LỆ / TỶ', viPhonetic: 'Pỉ-li',
    meaning: 'tỉ lệ thức (A:B)', hsk: 4, radical: '比 (Hai người đứng so sánh cạnh nhau!) + 亻+ 列',
    vocabId: 'vocab-NUM-U07-W12', enWord: 'ratio', emoji: '⚖️',
    exampleZh: '做脆香华夫饼时，牛奶和面粉要按照准确比例混合！',
    examplePinyin: 'Zuò cuìxiāng huáfūbǐng shí, niúnǎi hé miànfěn yào ànzhào zhǔnquè bǐlì hùnhé!',
    exampleVi: 'Khi làm bánh quế giòn thơm, sữa tươi và bột mì phải trộn theo đúng tỉ lệ chuẩn!',
    usageNote: '💡 Tỉ số bóng đá hoặc tỉ lệ 2:1 đọc chữ ở giữa là 比 (bǐ): 二比一 (2比1)!'
  }),

  // U08: Multipliers & Singles/Pairs (12)
  ['once', '一次 / 一遍', 'yícì / yíbiàn', 'NHẤT THỨ / NHẤT BIẾN', 'Í-chư / Í-pien', 'một lần / một lượt', 2, 'vocab-NUM-U08-W01', '1️⃣', '这个有趣的故事我已经从头到尾读过一次还想再看！', 'Zhège yǒuqù de gùshi wǒ yǐjīng cóngtóu-dàowěi dúguò yícì hái xiǎng zài kàn!', 'Câu chuyện thú vị này mình đọc từ đầu đến cuối một lần rồi mà vẫn muốn xem tiếp!', '💡 Phân biệt siêu chuẩn: 次 (cì) chỉ số lần lặp chung; 遍 (biàn) nhấn mạnh đọc/làm TRỌN VẸN TỪ ĐẦU ĐẾN CUỐI!'],
  ['twice', '两次 / 两遍', 'liǎngcì / liǎngbiàn', 'LƯỠNG THỨ / LƯỠNG BIẾN', 'Liảng-chư', 'hai lần / gấp đôi', 2, 'vocab-NUM-U08-W02', '2️⃣', '去北京故宫游览过两次，每次都有令人惊喜的新发现！', 'Qù Běijīng Gùgōng yóulǎn guò liǎngcì, měicì dōu yǒu lìng rén jīngxǐ de xīn fāxiàn!', 'Mình từng tới tham quan Cố Cung Bắc Kinh hai lần, lần nào cũng có phát hiện mới thú vị!', '💡 "Hai lần" BẮT BUỘC dùng 两 (liǎngcì / liǎngbiàn), không dùng 二!'],
  ['thrice', '三次', 'sāncì', 'TAM THỨ', 'San-chư', 'ba lần', 2, 'vocab-NUM-U08-W03', '3️⃣', '每天跟着老师大声拼读三次新词就能牢牢记住！', 'Měitiān gēnzhe lǎoshī dàshēng pīndú sāncì xīncí jiù néng láoláo jìzhù!', 'Mỗi ngày đọc to theo cô giáo ba lần từ mới là nhớ chắc nịch ngay!', '💡 Quen thuộc trong thành ngữ Lưu Bị "Tam cố thảo lư" — ba lần mời Gia Cát Lượng!'],
  ['single', '单个 / 单独', 'dāngè / dāndú', 'ĐƠN CÁ / ĐƠN ĐỘC', 'Tan-cơ', 'đơn lẻ / một chiếc riêng', 4, 'vocab-NUM-U08-W04', '☝️', '这箱积木里少了一块，剩下单个零件拼不出大城堡。', 'Zhè xiāng jīmù lǐ shǎo le yí kuài, shèngxià dāngè língjiàn pīn bù chū dà chéngbǎo.', 'Hộp xếp hình bị thiếu mất một mảnh, chi tiết đơn lẻ còn lại chẳng ghép thành lâu đài được.', '💡 Ghép hay trong 单词 (dāncí = từ đơn/từ vựng), 单车 (xe đạp 2 bánh).'],
  ['double', '两倍 / 双倍', 'liǎngbèi / shuāngbèi', 'LƯỠNG BỘI / SONG BỘI', 'Liảng-pây / Soang-pây', 'gấp đôi / nhân hai', 4, 'vocab-NUM-U08-W05', '✌️', '努力加上科学方法，往往能收获两倍的学习成果！', 'Nǔlì jiāshàng kēxué fāngfǎ, wǎngwǎng néng shōuhuò liǎngbèi de xuéxí chéngguǒ!', 'Nỗ lực kết hợp cùng phương pháp khoa học thường mang lại thành quả học tập gấp đôi!', '💡 Dùng 倍 (Bội = lần nhân): 两倍 (gấp 2 lần), 三倍 (gấp 3 lần)! Còn hai chiếc song song dùng 双 (Song)!'],
  ['triple', '三倍', 'sānbèi', 'TAM BỘI', 'San-pây', 'gấp ba lần / bộ ba', 4, 'vocab-NUM-U08-W06', '🥉', '这层海绵吸水之后能膨胀到原来体积的三倍大！', 'Zhè céng hǎimián xīshuǐ zhīhòu néng péngzhàng dào yuánlái tǐjī de sānbèi dà!', 'Miếng bọt biển này thấm nước xong có thể nở to gấp ba lần thể tích ban đầu!', '💡 Công thức siêu dễ: Số đếm + 倍 (bèi) = Gấp X lần!'],
  ['quadruple', '四倍', 'sìbèi', 'TỨ BỘI', 'Xư-pây', 'gấp bốn lần / bộ bốn', 5, 'vocab-NUM-U08-W07', '4️⃣', '现代磁悬浮列车的时速接近传统老式火车速度的四倍！', 'Xiàndài cíxuánfú lièchē de shísù jiējìn chuántǒng lǎoshì huǒchē sùdù de sìbèi!', 'Tốc độ tàu đệm từ hiện đại nhanh gần gấp bốn lần tàu hỏa kiểu cũ!', '💡 Tương tự, chiếc bánh pizza cắt tư nhân 4 lần gọi 四倍!'],
  ['tenfold', '十倍', 'shíbèi', 'THẬP BỘI', 'Sứ-pây', 'gấp mười lần', 5, 'vocab-NUM-U08-W08', '🔟', '木星的直径比地球大约大十倍，真是太阳系的大巨人！', 'Mùxīng de zhíjìng bǐ Dìqiú dàyuē dà shíbèi, zhēn shì Tàiyángxì de dà jùrén!', 'Đường kính Sao Mộc lớn gấp khoảng mười lần Trái Đất, đúng là người khổng lồ Hệ Mặt Trời!', '💡 Học phép so sánh chuẩn HSK 3–4: A 比 B 大十倍 (A lớn gấp 10 lần B)!'],
  ['multiple', '倍数 / 多种', 'bèishù / duōzhǒng', 'BỘI SỐ / ĐA CHỦNG', 'Pây-su', 'bội số / nhiều lần / đa dạng', 5, 'vocab-NUM-U08-W09', '✖️', '六、九、十二都是数字三的整数倍数，太好玩啦！', 'Liù, jiǔ, shí’èr dōu shì shùzì sān de zhěngshù bèishù, tài hǎowán la!', 'Sáu, chín, mười hai đều là bội số nguyên của số ba, thú vị thật đấy!', '💡 Bội số (倍数 bèishù) đối xứng toán học với Ước số (约数 yuēshù)!'],
  ['solitary', '孤独 / 唯一', 'gūdú / wéiyī', 'CÔ ĐỘC / DUY NHẤT', 'Cu-tú / Uấy-i', 'đơn độc / duy nhất một mình', 5, 'vocab-NUM-U08-W10', '🧍', '沙漠夜晚只有一颗最亮的孤独行星陪着旅行者。', 'Shāmò yèwǎn zhǐyǒu yì kē zuì liàng de gūdú xíngxīng péizhe lǚxíngzhě.', 'Đêm sa mạc chỉ có một ngôi sao sáng nhất đứng đơn độc bầu bạn cùng lữ khách.', '💡 孤 (cô đơn một mình) + 独 (đơn độc duy nhất).'],
  ['couple', '一对 / 几个', 'yíduì / jǐgè', 'NHẤT ĐỐI / KỶ CÁ', 'Í-tuây', 'một cặp / vài chiếc', 3, 'vocab-NUM-U08-W11', '🧑‍🤝‍🧑', '等我几分钟，我拿一对羽毛球拍就马上下楼来！', 'Děng wǒ jǐ fēnzhōng, wǒ ná yíduì yǔmáoqiúpāi jiù mǎshàng xiàlóu lái!', 'Chờ mình vài phút nhé, mình lấy cặp vợt cầu lông rồi xuống ngay!', '💡 Cặp vợ chồng cũng gọi 夫妻俩 hoặc 一对夫妇!'],
  ['pair', '一双 / 一对', 'yìshuāng / yíduì', 'NHẤT SONG / NHẤT ĐỐI', 'I-soang', 'một đôi (đi liền thành cặp)', 3, 'vocab-NUM-U08-W12', '👟', '一双鞋、一双筷子和一双眼睛总是成双成对出现！', 'Yì shuāng xié, yì shuāng kuàizi hé yì shuāng yǎnjīng zǒngshì chéngshuāng-chéngduì chūxiàn!', 'Một đôi giày, một đôi đũa và một đôi mắt luôn xuất hiện có đôi có cặp cùng nhau!', '💡 Quy tắc lượng từ: Cái gì phải đi 2 chiếc giống nhau mới dùng được (giày 鞋, tất 袜, đũa 筷子) → bắt buộc dùng 双 (yì shuāng)!'],

  // U09: Collectives & Time Units (11)
  ['dozen', '一打', 'yì dǎ', 'NHẤT ĐẢ', 'I tả', 'một tá (12 chiếc)', 4, 'vocab-NUM-U09-W01', '🥚', '妈妈在农贸市场买了一打共十二个新鲜土鸡蛋。', 'Māma zài nóngmào shìchǎng mǎi le yì dǎ gòng shí’èr gè xīnxiān tǔjīdàn.', 'Mẹ mua ở chợ nông sản một tá gồm 12 quả trứng gà ta tươi ngon.', '💡 CHÚ Ý PHÁT ÂM ĐẶC BIỆT: Chữ 打 đọc thanh 3 là dǎ (đánh/tá) khi làm lượng từ đếm 12 chiếc (一打 = 12 cái), giống hệt chữ "tá" từ "dozen"!'],
  ['half-dozen', '半打', 'bàn dǎ', 'BÁN ĐẢ', 'Pan tả', 'nửa tá (6 chiếc)', 5, 'vocab-NUM-U09-W02', '🧁', '这盒彩虹马卡龙甜点正好装着半打六个小圆饼！', 'Zhè hé cǎihóng mǎkǎlóng tiándiǎn zhènghǎo zhuāng zhe bàn dǎ liù gè xiǎo yuánbǐng!', 'Hộp bánh macaron cầu vồng này vừa khéo đựng nửa tá tức sáu chiếc bánh tròn nhỏ!', '💡 半 (nửa) + 打 (tá 12) = 6 cái!'],
  ["baker's dozen", '十三个 (面包师一打)', 'shísān gè', 'THẬP TAM CÁ', 'Sứ-san cơ', 'tá của thợ làm bánh (13 cái)', 6, 'vocab-NUM-U09-W03', '🥐', '热心肠的面包师习惯在十二个之上再多送一个凑成十三个！', 'Rèxīncháng de miànbāoshī xíguàn zài shí’èr gè zhīshàng zài duō sòng yí gè còuchéng shísān gè!', 'Bác thợ bánh tốt bụng quen tặng thêm một chiếc trên một tá cho tròn mười ba cái!', '💡 Điển tích Trung Cổ châu Âu cực đáng yêu: thợ bánh luôn tặng dư 1 cái để chắc chắn không bao giờ bị cân thiếu!'],
  ['score', '二十 (古计量)', 'èrshí (yì chéng)', 'NHỊ THẬP', 'Ơ-sứ', 'hai mươi (20 đơn vị)', 5, 'vocab-NUM-U09-W04', '2️⃣', '二十年弹指一挥间，小树苗早已长成参天大树！', 'Èrshí nián tánzhǐ yìhuījiān, xiǎo shùmiáo zǎoyǐ zhǎngchéng cāntiān dàshù!', 'Hai mươi năm thoắt cái như cái búng tay, cây non thuở nào nay đã thành cổ thụ chọc trời!', '💡 Lưu ý: trong tiếng Anh "a score" = 20; tiếng Trung viết thẳng 二十 (20) hoặc 一程 (20 dặm xưa).'],
  ['gross', '一罗 (十二打)', 'yì luó', 'NHẤT LA (144 CÁ)', 'I lúa', 'một gộp (144 chiếc = 12 tá)', 6, 'vocab-NUM-U09-W05', '📦', '文具厂把一百四十四支彩色铅笔整齐地打成一罗装箱！', 'Wénjùchǎng bǎ yìbǎi sìshísì zhī cǎisè qiānbǐ zhěngqí de dǎchéng yì luó zhuāngxiāng!', 'Xưởng văn phòng phẩm đóng trọn 144 cây bút chì màu thành một gộp xếp vào thùng!', '💡 Trong thương mại, 1 罗 (1 Gross) = 12 打 = 144 món!'],
  ['decade', '十年 / 年代', 'shínián / niándài', 'THẬP NIÊN / NIÊN ĐẠI', 'Sứ-nién / Nién-tai', 'thập kỷ (10 năm)', 4, 'vocab-NUM-U09-W06', '📅', '过去的十年间，世界各地的高铁和人工智能科技发生了巨大变化。', 'Guòqù de shínián jiān, shìjiè gèdì de gāotiě hé réngōng zhìnéng kējì fāshēng le jùdà biànhuà.', 'Trong suốt thập kỷ qua, tàu cao tốc và công nghệ AI khắp thế giới đã thay đổi vượt bậc.', '💡 10 năm = 十年 (hoặc 1 cái thập niên 十年期); gọi thập niên lịch sử (thập niên 90) là 九十年代!'],
  ['millennium', '一千年 / 千禧年', 'yì qiānnián / qiānxǐnián', 'THIÊN NIÊN KỶ / THIÊN HỶ NIÊN', 'Chien-xỉ-nién', 'thiên niên kỷ (1,000 năm)', 5, 'vocab-NUM-U09-W08', '⏳', '漫长的一千年时间足够小树苗长成见证历史的森林！', 'Màncháng de yì qiānnián shíjiān zúgòu xiǎo shùmiáo zhǎngchéng jiànzhèng lìshǐ de sēnlín!', 'Khoảng thời gian một nghìn năm dài đằng đẵng đủ để cây non vươn thành khu rừng chứng nhân lịch sử!', '💡 Chữ 禧 (Hỷ = niềm vui may mắn) tạo thành tên cực sang trọng 千禧年 (Thiên Hỷ Niên = Kỷ nguyên nghìn năm hạnh phúc)!'],
  ['duo', '二重奏 / 两人组合', 'èrchóngzòu / shuāngrén zǔhé', 'NHỊ TRÙNG TẤU', 'Ơ-chúng-châu', 'bộ đôi song tấu / cặp đôi', 5, 'vocab-NUM-U09-W09', '🎶', '钢琴与小提琴默契配合，献上了一场如梦似幻的二重奏！', 'Gāngqín yǔ xiǎotíqín mòqì pèihé, xiànshàng le yì chǎng rúmèng-sìhuàn de èrchóngzòu!', 'Dương cầm và vĩ cầm hòa quyện ăn ý dâng tặng màn song tấu tuyệt đẹp tựa giấc mơ!', '💡 QUY TẮC ÂM NHẠC SIÊU GỌN: Số + 重奏 = Hòa tấu mấy nhạc cụ: 二重奏 (Song tấu), 三重奏 (Tam tấu), 四重奏 (Tứ tấu), 五重奏 (Ngũ tấu)!'],
  ['trio', '三重奏 / 三人组', 'sānchóngzòu / sānrénzǔ', 'TAM TRÙNG TẤU', 'San-chúng-châu', 'bộ ba tam tấu / nhóm 3 người', 5, 'vocab-NUM-U09-W10', '🎸', '三只热爱音乐的小青蛙组成了池塘夏夜三重奏乐队。', 'Sān zhī rè’ài yīnyuè de xiǎo qīngwā zǔchéng le chítáng xiàyè sānchóngzòu yuèduì.', 'Ba chú ếch con yêu nhạc lập nên ban nhạc tam tấu đêm hè bên ao.', '💡 Bộ 3 bạn thân/người = 三人组 (Sānrénzǔ)!'],
  ['quartet', '四重奏 / 四人组', 'sìchóngzòu / sìrénzǔ', 'TỨ TRÙNG TẤU', 'Xư-chúng-châu', 'bộ tứ tấu / nhóm 4 người', 5, 'vocab-NUM-U09-W11', '🎻', '两把小提琴加上中提琴和大提琴就能组成典雅的弦乐四重奏！', 'Liǎng bǎ xiǎotíqín jiāshàng zhōngtíqín hé dàtíqín jiù néng zǔchéng diǎnyǎ de xiányuè sìchóngzòu!', 'Hai cây vi-ô-lông cùng đàn vi-ô-la và xen-lô hợp thành nhóm tứ tấu đàn dây cổ điển!', '💡 Đọc chữ 重 là "chóng" (tầng lớp trùng lặp), không đọc zhòng!'],
  ['quintet', '五重奏 / 五人组', 'wǔchóngzòu / wǔrénzǔ', 'NGŨ TRÙNG TẤU', 'Ủ-chúng-châu', 'bộ ngũ tấu / nhóm 5 người', 6, 'vocab-NUM-U09-W12', '🎺', '木管五重奏演奏出的旋律仿佛把整片精灵森林搬进了大厅！', 'Mùguǎn wǔchóngzòu yǎnzòuchū de xuánlǜ fǎngfú bǎ zhěng piàn jīnglíng sēnlín bānjìn le dàtīng!', 'Giai điệu ngũ tấu bộ kèn gỗ cất lên như thể mang cả khu rừng thần tiên vào giữa khán phòng!', '💡 Thật nhất quán: 2, 3, 4, 5 chỉ việc ghép thẳng vào chữ 重奏!'],

  // U10: Numerals, Roman I–M & + / - (12)
  ['numeral', '数字 / 数码', 'shùzì', 'SỐ TỰ', 'Su-chư', 'chữ số / ký hiệu số học', 3, 'vocab-NUM-U10-W01', '🔢', '阿拉伯数字零到九让全世界的计算交流变得格外方便。', 'Ālābó shùzì líng dào jiǔ ràng quán shìjiè de jìsuàn jiāoliú biànde géwài fāngbiàn.', 'Chữ số Ả Rập từ 0 đến 9 giúp giao lưu tính toán khắp toàn cầu thuận tiện vô cùng.', '💡 Số nói chung = 数字 (Số tự = chữ số); Số học = 数学 (Toán học)!'],
  ['digit', '位数 / 个位数字', 'wèishù / shùwèi', 'VỊ SỐ / SỐ VỊ', 'Uây-su', 'chữ số đơn vị (0–9)', 4, 'vocab-NUM-U10-W02', '🔟', '数字一百是一个由“一、零、零”组成的三位数！', 'Shùzì yìbǎi shì yí gè yóu “yī, líng, líng” zǔchéng de sānwèishù!', 'Số 100 là một số có ba chữ số cấu tạo từ "1, 0, 0"!', '💡 Cách nói "số có N chữ số": Số + 位数 → 两位数 (số có 2 chữ số), 三位数 (số có 3 chữ số)!'],
  ['roman numeral', '罗马数字', 'Luómǎ shùzì', 'LA MÃ SỐ TỰ', 'Lúa-mả su-chư', 'chữ số La Mã cổ điển', 5, 'vocab-NUM-U10-W03', '🏛️', '古老的伦敦钟楼表盘上经常雕刻着典雅的罗马数字！', 'Gǔlǎo de Lúndūn zhōnglóu biǎopán shàng jīngcháng diāokè zhe diǎnyǎ de Luómǎ shùzì!', 'Trên mặt tháp đồng hồ cổ London thường khắc bộ chữ số La Mã đầy cổ kính!', '💡 Thành phố Rome tiếng Trung đọc theo âm cực hay là 罗马 (Luómǎ - La Mã)!'],
  ['roman one', '罗马数字 I (一)', 'Luómǎ shùzì yī', 'LA MÃ NHẤT', 'Lúa-mả su-chư i', 'chữ số I La Mã (giá trị 1)', 5, 'vocab-NUM-U10-W04', 'Ⅰ', '古代石碑上的罗马数字 I 就像一根竖立的小木棍，代表一。', 'Gǔdài shíbēi shang de Luómǎ shùzì yī jiù xiàng yì gēn shùlì de xiǎo mùgùn, dàibiǎo yī.', 'Chữ số I La Mã trên bia đá cổ trông như một que gỗ dựng đứng, đại diện cho số một.', '💡 Học mẹo nhớ chữ số La Mã qua hai ngôn ngữ Trung–Anh siêu nhanh!'],
  ['roman five', '罗马数字 V (五)', 'Luómǎ shùzì wǔ', 'LA MÃ NGŨ', 'Lúa-mả su-chư ủ', 'chữ số V La Mã (giá trị 5)', 5, 'vocab-NUM-U10-W05', 'Ⅴ', '张开单手拇指和四指，就像古人使用的罗马数字 V 代表五！', 'Zhāngkāi dānshǒu mǔzhǐ hé sìzhǐ, jiù xiàng gǔrén shǐyòng de Luómǎ shùzì wǔ dàibiǎo wǔ!', 'Xòe ngón cái và bốn ngón tay trên một bàn tay trông hệt chữ số V La Mã của người xưa đại diện số năm!', '💡 Góc giữa ngón cái và ngón trỏ mở ra tạo chữ V = 5 ngón tay!'],
  ['roman ten', '罗马数字 X (十)', 'Luómǎ shùzì shí', 'LA MÃ THẬP', 'Lúa-mả su-chư sứ', 'chữ số X La Mã (giá trị 10)', 5, 'vocab-NUM-U10-W06', 'Ⅹ', '把两个“V”尖对尖合在一起，就组成代表十的罗马数字 X！', 'Bǎ liǎng gè “V” jiānduìjiān hé zài yìqǐ, jiù zǔchéng dàibiǎo shí de Luómǎ shùzì shí!', 'Ghép hai chữ V chụm đỉnh lại với nhau liền tạo thành chữ số X La Mã đại diện số mười!', '💡 Tuyệt chiêu nhớ nhanh: Hai chữ V úp mũi vào nhau = X (5 + 5 = 10)!'],
  ['roman fifty', '罗马数字 L (五十)', 'Luómǎ shùzì wǔshí', 'LA MÃ NGŨ THẬP', 'Lúa-mả su-chư ủ-sứ', 'chữ số L La Mã (giá trị 50)', 5, 'vocab-NUM-U10-W07', 'Ⅼ', '在古典钟表盘面上，罗马数字 L 稳稳代表数字五十！', 'Zài gǔdiǎn zhōngbiǎo pánmiàn shang, Luómǎ shùzì wǔshí wěnwěn dàibiǎo shùzì wǔshí!', 'Trên mặt đồng hồ cổ điển, chữ số L La Mã đại diện chính xác cho số năm mươi!', '💡 Hãy nhớ câu thần chú 50-100-500-1000: L - C - D - M!'],
  ['roman hundred', '罗马数字 C (一百)', 'Luómǎ shùzì yìbǎi', 'LA MÃ NHẤT BÁCH', 'Lúa-mả su-chư i-pải', 'chữ số C La Mã (giá trị 100)', 5, 'vocab-NUM-U10-W08', 'Ⅽ', '源于拉丁语“Centum”的罗马数字 C 在历史上代表一百！', 'Yuányú Lādīngyǔ “Centum” de Luómǎ shùzì yìbǎi zài lìshǐ shang dàibiǎo yìbǎi!', 'Chữ số C La Mã bắt nguồn từ tiếng Latinh "Centum" đại diện cho số một trăm!', '💡 Một thế kỷ (100 năm) tiếng Anh là Century (bắt đầu bằng C)!'],
  ['roman five hundred', '罗马数字 D (五百)', 'Luómǎ shùzì wǔbǎi', 'LA MÃ NGŨ BÁCH', 'Lúa-mả su-chư ủ-pải', 'chữ số D La Mã (giá trị 500)', 5, 'vocab-NUM-U10-W09', 'Ⅾ', '古老法典章节里的罗马数字 D 恰好是一千的一半，代表五百。', 'Gǔlǎo fǎdiǎn zhāngjié lǐ de Luómǎ shùzì wǔbǎi qiàhǎo shì yìqiān de yíbàn, dàibiǎo wǔbǎi.', 'Chữ số D La Mã trong các chương sách cổ bằng đúng một nửa của một nghìn, đại diện cho số năm trăm.', '💡 Năm trăm = 五百 (wǔbǎi)!'],
  ['roman thousand', '罗马数字 M (一千)', 'Luómǎ shùzì yìqiān', 'LA MÃ NHẤT THIÊN', 'Lúa-mả su-chư i-chien', 'chữ số M La Mã (giá trị 1,000)', 5, 'vocab-NUM-U10-W10', 'Ⅿ', '源于拉丁语“Mille”的罗马数字 M 在古纪念碑上表示一千！', 'Yuányú Lādīngyǔ “Mille” de Luómǎ shùzì yìqiān zài gǔ jìniànbēi shang biǎoshì yìqiān!', 'Bắt nguồn từ tiếng Latin "Mille", chữ số M La Mã trên bia đá cổ chỉ một nghìn!', '💡 Chú ý: Trong hệ đếm cổ Trung Quốc còn có "Số Hán đại tự viết tay" chống làm giả ngân hàng (壹 贰 叁 肆 伍 陆 柒 捌 玖 拾)!'],
  ['plus', '加 / 加号', 'jiā / jiāhào', 'GIA / GIA HIỆU', 'Chia / Chia-hao', 'dấu cộng / phép cộng (+)', 2, 'vocab-NUM-U10-W11', '➕', '二加三等于五，写出来就是 2 + 3 = 5！', 'Èr jiā sān děngyú wǔ, xiěchūlái jiùshì èr jiā sān děngyú wǔ!', 'Hai cộng ba bằng năm, viết thành phép tính là 2 + 3 = 5!', '💡 Chữ 加 ghép từ 力 (Sức lực) + 口 (Lời nói thêm vào) = Cộng thêm, Tăng thêm! Phép cộng = 加法 (jiāfǎ).'],
  ['minus', '减 / 减号', 'jiǎn / jiǎnhào', 'GIẢM / GIẢM HIỆU', 'Chiển / Chiển-hao', 'dấu trừ / phép trừ (−)', 2, 'vocab-NUM-U10-W12', '➖', '十减四等于六，每天做几道加减法口算真好玩！', 'Shí jiǎn sì děngyú liù, měitiān zuò jǐ dào jiājiǎnfǎ kǒusuàn zhēn hǎowán!', 'Mười trừ bốn bằng sáu, mỗi ngày làm vài bài tính nhẩm cộng trừ thật vui!', '💡 Bộ chữ phép tính siêu chuẩn: 加 (+) · 减 (−) · 乘 (× chéng) · 除 (÷ chú) · 等于 (= děngyú)!']
].map((row) => {
  if (!Array.isArray(row)) return row;
  const [en, hanzi, pinyin, hv, vp, m, hsk, vid, emoji, ez, ep, ev, note] = row;
  return mkNum({
    id: `zh-mt-${en.replace(/[^a-z0-9]/gi, '')}`,
    hanzi, traditional: hanzi, pinyin, tone: 'Toán học chuẩn (HSK 2–6)', hanViet: hv, viPhonetic: vp,
    meaning: m, hsk, radical: 'Bộ toán học & ký hiệu số lượng', vocabId: vid, enWord: en, emoji,
    exampleZh: ez, examplePinyin: ep, exampleVi: ev, usageNote: note
  });
});

// ── 4. BIO WILDLIFE, REPTILES, BIRDS & BOTANY (33 3D ICONS) ──
const BIO_ENTRIES = [
  mkBio({
    id: 'zh-bio-01', hanzi: '大象', traditional: '大象', pinyin: 'dàxiàng', tone: 'Thanh 4 + Thanh 4',
    hanViet: 'ĐẠI TƯỢNG', viPhonetic: 'Ta-xiang', meaning: 'con voi khổng lồ', hsk: 3,
    radical: '象 (Tượng - Hình chiếc vòi dài vươn lên và bốn chân voi!)', measureWord: '头 • 一头善良的非洲大象',
    vocabId: 'vocab-BIO-U01-W02', enWord: 'elephant', emoji: '🐘',
    exampleZh: '聪明的大象可以用灵活的长鼻子卷起圆木，也能温柔地捡起一颗小花生！',
    examplePinyin: 'Cōngmíng de dàxiàng kěyǐ yòng línghuó de cháng bízi juǎnqǐ yuánmù, yě néng wēnróu de jiǎnqǐ yì kē xiǎo huāshēng!',
    exampleVi: 'Chú voi thông minh có thể dùng chiếc vòi dài khéo léo nhấc khúc gỗ tròn lẫn nhặt nhẹ nhàng từng hạt lạc bé xíu!',
    usageNote: '💡 Chữ 象 còn là gốc từ "Hình tượng / Hiện tượng / Tưởng tượng (想象)" — vì thời cổ hiếm ai thấy voi thật, chỉ qua xương hóa thạch mà tưởng tượng ra dáng hình con voi!'
  }),
  mkBio({
    id: 'zh-bio-02', hanzi: '瞪羚 / 羚羊', traditional: '瞪羚 / 羚羊', pinyin: 'dènglíng / língyáng', tone: 'Thanh 4 + Thanh 2',
    hanViet: 'ĐĂNG LINH / LINH DƯƠNG', viPhonetic: 'Tâng-líng / Líng-yáng', meaning: 'con linh dương thoăn thoắt', hsk: 6,
    radical: '羊 (Sừng linh dương mảnh uốn cong)', measureWord: '只 / 群 • 像弹簧一样飞跃的瞪羚',
    vocabId: 'vocab-BIO-U01-W12', enWord: 'gazelle', emoji: '🦌',
    exampleZh: '优雅敏捷的瞪羚在非洲大草原上奔跑时，最高能跳起两米多高！',
    examplePinyin: 'Yōuyǎ mǐnjié de dènglíng zài Fēizhōu dà cǎoyuán shàng bēnpǎo shí, zuì gāo néng tiàoqǐ liǎng mǐ duō gāo!',
    exampleVi: 'Chú linh dương thanh thoát nhanh nhẹn chạy trên thảo nguyên châu Phi có thể bật nhảy cao hơn hai mét!',
    usageNote: '💡 Âm Hán Việt "LINH DƯƠNG" (羚羊)! Loài linh dương Gazelle nhỏ nhắn mắt to tròn gọi riêng là 瞪羚 (Đằng linh).'
  }),
  mkBio({
    id: 'zh-bio-03', hanzi: '黑猩猩', traditional: '黑猩猩', pinyin: 'hēixīngxing', tone: 'Thanh 1 + Thanh 1 + Nhẹ',
    hanViet: 'HẮC TINH TINH', viPhonetic: 'Hây-xing-xing', meaning: 'tinh tinh thông minh (chimpanzee)', hsk: 5,
    radical: '黑 (Lông đen) + 犭(Loài thú) + 星 (Vẻ thông minh sáng láng)', measureWord: '只 • 会使用树枝工具的黑猩猩',
    vocabId: 'vocab-BIO-U02-W03', enWord: 'chimpanzee', emoji: '🐒',
    exampleZh: '动物学家发现黑猩猩不仅会用树枝钓蚂蚁吃，还懂得互助分享呢！',
    examplePinyin: 'Dòngwùxuéjiā fāxiàn hēixīngxing bùjǐn huì yòng shùzhī diào mǎyǐ chī, hái dǒngde hùzhù fēnxiǎng ne!',
    exampleVi: 'Các nhà động vật học phát hiện tinh tinh không chỉ biết dùng que câu kiến ăn mà còn biết giúp đỡ sẻ chia!',
    usageNote: '💡 Trong tiếng Trung phân chia bộ linh trưởng siêu chuẩn: 猴子 (khỉ đuôi dài), 黑猩猩 (tinh tinh thông minh không đuôi), 大猩猩 (khỉ đột Gorilla)!'
  }),
  mkBio({
    id: 'zh-bio-04', hanzi: '蜂鸟', traditional: '蜂鳥', pinyin: 'fēngniǎo', tone: 'Thanh 1 + Thanh 3',
    hanViet: 'PHONG ĐIỂU', viPhonetic: 'Phâng-niẻo', meaning: 'chim ruồi tí hon (cánh vỗ như ong)', hsk: 6,
    radical: '蜂 (Con ong nhỏ) + 鸟 (Loài chim)', measureWord: '只 • 世界上唯一能倒着飞的蜂鸟',
    vocabId: 'vocab-BIO-U03-W08', enWord: 'hummingbird', emoji: '🐦',
    exampleZh: '小小蜂鸟每秒拍动翅膀五十多次，像直升机一样悬停在花朵前吸食花蜜！',
    examplePinyin: 'Xiǎoxiǎo fēngniǎo měi miǎo pāidòng chìbǎng wǔshí duō cì, xiàng zhíshēngjī yíyàng xuántíng zài huāduǒ qián xīshí huāmì!',
    exampleVi: 'Chim ruồi tí hon vỗ cánh hơn năm mươi lần mỗi giây, đứng lơ lửng như trực thăng trước hoa hút mật!',
    usageNote: '💡 Tiếng Việt gọi "Chim ruồi", còn tiếng Trung đặt tên cực dễ thương là 蜂鸟 ("Chim ong" — vì nó nhỏ xíu và kêu vo ve hút mật y như con ong)!'
  }),
  mkBio({
    id: 'zh-bio-05', hanzi: '巨嘴鸟 / 犀鸟', traditional: '巨嘴鳥', pinyin: 'jùzuǐniǎo', tone: 'Thanh 4 + Thanh 3 + Thanh 3',
    hanViet: 'CỰ CHỦY ĐIỂU', viPhonetic: 'Chuy-chuẩy-niẻo', meaning: 'chim tu-căng mỏ khổng lồ nhiều màu', hsk: 6,
    radical: '巨 (Khổng lồ) + 嘴 (Mỏ/Miệng) + 鸟 (Loài chim)', measureWord: '只 • 戴着彩虹大嘴的巨嘴鸟',
    vocabId: 'vocab-BIO-U03-W09', enWord: 'toucan', emoji: '🦜',
    exampleZh: '南美洲雨林里的巨嘴鸟虽然长着超大彩色嘴巴，但其实又轻又像空心海绵！',
    examplePinyin: 'Nánměizhōu yǔlín lǐ de jùzuǐniǎo suīrán zhǎng zhe chāodà cǎisè zuǐba, dàn qíshí yòu qīng yòu xiàng kōngxīn hǎimián!',
    exampleVi: 'Chim toucan rừng Nam Mỹ tuy sở hữu chiếc mỏ sặc sỡ khổng lồ nhưng thực ra nhẹ bẫng tựa bọt biển rỗng!',
    usageNote: '💡 Dịch cực trực quan: 巨 (To lớn) + 嘴 (Mỏ) + 鸟 (Chim) = Loài chim mỏ khổng lồ!'
  }),
  mkBio({
    id: 'zh-bio-06', hanzi: '啄木鸟', traditional: '啄木鳥', pinyin: 'zhuómùniǎo', tone: 'Thanh 2 + Thanh 4 + Thanh 3',
    hanViet: 'TRÁC MỘC ĐIỂU', viPhonetic: 'Chúa-mu-niẻo', meaning: 'chim gõ kiến bác sĩ rừng cây', hsk: 5,
    radical: '口 + 豖 (Mổ cộp cộp) + 木 (Thân cây) + 鸟 (Chim)', measureWord: '只 • 森林医生啄木鸟',
    vocabId: 'vocab-BIO-U03-W10', enWord: 'woodpecker', emoji: '🐦',
    exampleZh: '嗒嗒嗒！“森林医生”啄木鸟正用它坚硬的尖嘴帮大树伯伯捉害虫！',
    examplePinyin: 'Dādādā! “Sēnlín yīshēng” zhuómùniǎo zhèng yòng tā jiānyìng de jiānzuǐ bāng dàshù bóbo zhuō hàichóng!',
    exampleVi: 'Cộc cộc cộc! "Bác sĩ rừng xanh" chim gõ kiến đang dùng chiếc mỏ nhọn cứng bắt sâu hại giúp bác cây to!',
    usageNote: '💡 Đọc thẳng nghĩa đen: 啄 (Mổ cốc cốc) + 木 (Thân gỗ) + 鸟 (Chim) = Chim mổ cây gỗ!'
  }),
  mkBio({
    id: 'zh-bio-07', hanzi: '鹈鹕', traditional: '鵜鶘', pinyin: 'tíhú', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'ĐỀ HỒ', viPhonetic: 'Thí-hú', meaning: 'chim bồ nông túi cổ rộng', hsk: 6,
    radical: '鸟 (Bộ Điểu nằm ở cả hai chữ chim nước lớn 鹈 và 鹕!)', measureWord: '只 • 下巴底下挂着超大鱼兜的鹈鹕',
    vocabId: 'vocab-BIO-U03-W11', enWord: 'pelican', emoji: '🦢',
    exampleZh: '海边的大鹈鹕把长嘴下方的皮囊张得像水桶一样大，一勺就能捞起小鱼！',
    examplePinyin: 'Hǎibiān de dà tíhú bǎ chángzuǐ xiàfāng de pínáng zhāng de xiàng shuǐtǒng yíyàng dà, yì sháo jiù néng lāoqǐ xiǎoyú!',
    exampleVi: 'Chú bồ nông lớn ven biển há rộng túi da dưới mỏ to như chiếc xô, một muỗng xúc đầy cá nhỏ!',
    usageNote: '💡 Đáng nhớ vì chiếc túi dưới cổ nó chứa được lượng nước gấp 3 lần bụng nó!'
  }),
  mkBio({
    id: 'zh-bio-08', hanzi: '鸵鸟', traditional: '鴕鳥', pinyin: 'tuóniǎo', tone: 'Thanh 2 + Thanh 3',
    hanViet: 'ĐÀ ĐIỂU', viPhonetic: 'Thúa-niẻo', meaning: 'đà điểu châu Phi', hsk: 5,
    radical: '鸵 (Giống lạc đà 骆驼 cao lớn) + 鸟 (Loài chim)', measureWord: '只 • 跑得比汽车还快的鸵鸟',
    vocabId: 'vocab-BIO-U03-W12', enWord: 'ostrich', emoji: '🦢',
    exampleZh: '鸵鸟虽然不会飞翔，却是地球上跑得最快、个头最大的现存鸟类！',
    examplePinyin: 'Tuóniǎo suīrán búhuì fēixiáng, què shì dìqiú shàng pǎo de zuì kuài, gètóu zuì dà de xiàncún niǎolèi!',
    exampleVi: 'Đà điểu tuy không biết bay nhưng lại là loài chim còn tồn tại to lớn nhất và chạy nhanh nhất Trái Đất!',
    usageNote: '💡 Tiếng Việt "Đà điểu" dùng y xì âm Hán Việt từ chữ 鸵鸟 ("Chim dáng lạc đà")!'
  }),
  mkBio({
    id: 'zh-bio-09', hanzi: '蝠鲼 / 魔鬼鱼', traditional: '蝠鱝', pinyin: 'fúfèn / móguǐyú', tone: 'Thanh 2 + Thanh 4',
    hanViet: 'BỨC PHẪN / MA QUỶ NGƯ', viPhonetic: 'Phú-phân / Múa-cuẩy-úy', meaning: 'cá đuối khổng lồ Manta', hsk: 6,
    radical: '虫 (Con dơi biển 蝠) + 鱼 (Loài cá)', measureWord: '条 / 只 • 在海底飞翔的温和蝠鲼',
    vocabId: 'vocab-BIO-U04-W05', enWord: 'manta ray', emoji: '🐡',
    exampleZh: '展开宽大三角形胸鳍的温柔巨型蝠鲼，宛如在深蓝色海底优雅滑翔的蝴蝶！',
    examplePinyin: 'Zhǎnkāi kuāndà sānjiǎoxíng xiōngqí de wēnróu jùxíng fúfèn, wǎnrú zài shēnlánsè hǎidǐ yōuyǎ huáxiáng de húdié!',
    exampleVi: 'Chú cá đuối khổng lồ hiền lành sải đôi vây rộng hình tam giác tựa cánh bướm lướt êm trong lòng đại dương xanh thẳm!',
    usageNote: '💡 Tên khoa học là 蝠鲼 (Chim dơi biển); dân biển hay gọi thân thương dựa hình cánh rộng của nó là 魔鬼鱼 (dù nó hoàn toàn vô hại hiền khô!).'
  }),
  mkBio({
    id: 'zh-bio-10', hanzi: '海象', traditional: '海象', pinyin: 'hǎixiàng', tone: 'Thanh 3 + Thanh 4',
    hanViet: 'HẢI TƯỢNG', viPhonetic: 'Hải-xiang', meaning: 'con hải mã hai ngà Bắc Cực', hsk: 5,
    radical: '海 (Biển cả) + 象 (Con voi có 2 ngà dài!)', measureWord: '头 • 长着白胡子和两颗长象牙的海象',
    vocabId: 'vocab-BIO-U04-W10', enWord: 'walrus', emoji: '🦭',
    exampleZh: '憨厚圆滚滚的海象顶着两根长长的白象牙，趴在北极冰川上晒太阳。',
    examplePinyin: 'Hānhòu yuángǔngǔn de hǎixiàng dǐng zhe liǎng gēn chángcháng de bái xiàngyá, pā zài Běijí bīngchuān shàng shài tàiyáng.',
    exampleVi: 'Chú hải tượng tròn trĩnh ngộ nghĩnh mang đôi ngà trắng dài nằm phơi nắng trên tảng băng Bắc Cực.',
    usageNote: '💡 RẤT ĐỂ Ý ĐỪNG NHẦM: Tiếng Việt gọi con vật Bắc Cực có 2 ngà dài là "Hải mã", nhưng tiếng Trung gọi cực đúng đặc điểm ngà voi của nó là 海象 ("Voi biển"), còn 海马 là con "Cá ngựa"!'
  }),
  mkBio({
    id: 'zh-bio-11', hanzi: '科莫多巨蜥', traditional: '科莫多巨蜥', pinyin: 'Kēmòduō jùxī', tone: 'Thanh 1 + Thanh 4 + Thanh 1 + Thanh 4 + Thanh 1',
    hanViet: 'KHOA MẠC ĐA CỰ TÍCH', viPhonetic: 'Khơ-mô-tua chuy-xi', meaning: 'rồng Komodo khổng lồ', hsk: 6,
    radical: '巨 (Khổng lồ) + 虫 (Loài bò sát thằn lằn 蜥!)', measureWord: '条 / 只 • 现存世界上最大的蜥蜴',
    vocabId: 'vocab-BIO-U05-W05', enWord: 'komodo dragon', emoji: '🦎',
    exampleZh: '印度尼西亚岛屿上的科莫多巨蜥就像从恐龙时代走进现代的小巨龙！',
    examplePinyin: 'Yìndùníxīyà dǎoyǔ shàng de Kēmòduō jùxī jiù xiàng cóng kǒnglóng shídài zǒujìn xiàndài de xiǎo jùlóng!',
    exampleVi: 'Loài kỳ đà rồng Komodo trên đảo Indonesia hệt như con rồng nhỏ bước ra từ kỷ nguyên khủng long!',
    usageNote: '💡 Dù tiếng Anh gọi "dragon", nó thực chất là loài 巨蜥 (Kỳ đà/Thằn lằn khổng lồ lớn nhất hành tinh)!'
  }),
  mkBio({
    id: 'zh-bio-12', hanzi: '鬣蜥 / 美洲蜥蜴', traditional: '鬣蜥', pinyin: 'lièxī / xīyì', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'LIỆP TÍCH / TÍCH DỊCH', viPhonetic: 'Liê-xi', meaning: 'kỳ đà cự đà xanh (iguana)', hsk: 6,
    radical: '髟 (Bộ Bờm gai dọc sống lưng 鬣!) + 虫 (Loài bò sát 蜥)', measureWord: '只 • 喜欢在热带树枝上晒太阳的绿鬣蜥',
    vocabId: 'vocab-BIO-U05-W07', enWord: 'iguana', emoji: '🦎',
    exampleZh: '背上长着一排帅气尖刺的绿鬣蜥其实是一只温顺爱吃嫩叶的素食主义者！',
    examplePinyin: 'Bèishàng zhǎng zhe yì pái shuàiqì jiāncì de lǜlièxī qíshí shì yì zhī wēnshùn ài chī nènyè de sùshí zhǔyìzhě!',
    exampleVi: 'Chú cự đà xanh có hàng gai ngầu trên lưng thực ra lại hiền khô và chỉ thích ăn lá non thực vật!',
    usageNote: '💡 Chữ 鬣 (có bộ Bờm tóc 髟) chỉ hàng mào gai chạy dọc lưng từ đầu đến đuôi của nó!'
  }),
  mkBio({
    id: 'zh-bio-13', hanzi: '蝾螈', traditional: '蠑螈', pinyin: 'róngyuán', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'VINH NGUYÊN', viPhonetic: 'Rúng-uýen', meaning: 'kỳ nhông lửa / kỳ giông lưỡng cư', hsk: 6,
    radical: '虫 (Lưỡng cư bò sát nhỏ ở cả hai chữ 蝾 và 螈!)', measureWord: '只 • 会穿水陆两栖的彩色斑点蝾螈',
    vocabId: 'vocab-BIO-U05-W08', enWord: 'salamander', emoji: '🦎',
    exampleZh: '火焰般黑黄花纹的蝾螈皮肤滑溜溜的，还拥有超强尾巴再生能力！',
    examplePinyin: 'Huǒyàn bān hēihuáng huāwén de róngyuán pífū huáliūliū de, hái yōngyǒu chāoqiáng wěiba zàishēng nénglì!',
    exampleVi: 'Chú kỳ giông lửa hoa văn đen vàng da trơn bóng còn sở hữu siêu năng lực mọc lại đuôi thần kỳ!',
    usageNote: '💡 Thuộc bộ lưỡng cư kỳ diệu bậc nhất tự nhiên — 墨西哥钝口螈 chính là bé kỳ nhông hồng Axolotl nổi tiếng!'
  }),
  mkBio({
    id: 'zh-bio-14', hanzi: '螳螂', traditional: '螳螂', pinyin: 'tángláng', tone: 'Thanh 2 + Thanh 2',
    hanViet: 'ĐƯỜNG LANG', viPhonetic: 'Tháng-láng', meaning: 'con bọ ngựa xanh', hsk: 6,
    radical: '虫 (Bộ Trùng ở cả hai chữ — Loài côn trùng võ sĩ!)', measureWord: '只 • 举着两把“大镰刀”的绿色螳螂',
    vocabId: 'vocab-BIO-U06-W03', enWord: 'praying mantis', emoji: '🦗',
    exampleZh: '威风的绿螳螂举起两只像武林大侠一样的锯齿前腿保护花圃害虫！',
    examplePinyin: 'Wēifēng de lǜ tángláng jǔqǐ liǎng zhī xiàng wǔlín dàxiá yíyàng de jùchǐ qiántuǐ bǎohù huāpǔ!',
    exampleVi: 'Chú bọ ngựa xanh oai phong giơ cặp càng trước răng cưa như võ sĩ đạo giữ gìn vườn hoa khỏi sâu bọ!',
    usageNote: '💡 Môn võ thuật Trung Hoa cổ truyền "Đường Lang Quyền" (螳螂拳) mô phỏng chính động tác đôi càng nhanh như chớp của 螳螂! Thành ngữ nổi tiếng: 螳螂捕蝉 (Bọ ngựa rình ve sầu)!'
  }),
  mkBio({
    id: 'zh-bio-15', hanzi: '萤火虫', traditional: '螢火蟲', pinyin: 'yínghuǒchóng', tone: 'Thanh 2 + Thanh 3 + Thanh 2',
    hanViet: 'HUỲNH HỎA TRÙNG', viPhonetic: 'Íng-hủa-chúng', meaning: 'con đom đóm phát sáng', hsk: 5,
    radical: '艹+ 火 + 虫 (Côn trùng có đốm sáng như lửa lấp lánh 萤!)', measureWord: '只 • 夏夜田野里闪烁的萤火虫小灯笼',
    vocabId: 'vocab-BIO-U06-W05', enWord: 'firefly', emoji: '✨',
    exampleZh: '夏夜草丛间飞舞着几十只萤火虫，仿佛无数会飞的金色小灯泡！',
    examplePinyin: 'Xiàyè cǎocóng jiān fēiwǔ zhe jǐshí zhī yínghuǒchóng, fǎngfú wúshù huì fēi de jīnsè xiǎo dēngpào!',
    exampleVi: 'Đêm hè giữa bụi cỏ rập rờn hàng chục chú đom đóm bay múa tựa vô vàn bóng đèn vàng biết bay!',
    usageNote: '💡 Ghép trực tiếp 3 chữ siêu chuẩn: 萤 (phát quang) + 火 (đốm sáng lửa) + 虫 (côn trùng)! Điển tích cổ "Xa Dận tụ đom đóm soi sách học" (囊萤映雪) dùng chính chữ 萤!'
  }),
  mkBio({
    id: 'zh-bio-16', hanzi: '蚱蜢 / 蝗虫', traditional: '蚱蜢 / 蝗蟲', pinyin: 'zhàměng / huángchóng', tone: 'Thanh 4 + Thanh 3',
    hanViet: 'TRÁCH MÃNH / HOÀNG TRÙNG', viPhonetic: 'Cha-mẩng / Hoáng-chúng', meaning: 'con châu chấu / cào cào đồng cỏ', hsk: 6,
    radical: '虫 (Bộ Trùng cả hai chữ)', measureWord: '只 • 弹跳力惊人的绿色蚱蜢',
    vocabId: 'vocab-BIO-U06-W10', enWord: 'grasshopper', emoji: '🦗',
    exampleZh: '长着强壮后腿的绿色蚱蜢轻轻一蹬，就能跳过比身体长十倍的距离！',
    examplePinyin: 'Zhǎng zhe qiángzhuàng hòutuǐ de lǜsè zhàměng qīngqīng yì dēng, jiù néng tiàoguò bǐ shēntǐ cháng shí bèi de jùlí!',
    exampleVi: 'Chú cào cào xanh có đôi chân sau khỏe khoắn đạp nhẹ một cái đã phóng xa gấp mười lần thân mình!',
    usageNote: '💡 Dân gian gọi thân mật là 蚂蚱 (màzha); sách sinh học gọi là 蚱蜢 (cào cào) hoặc 蝗虫 (châu chấu di cư).'
  }),
  mkBio({
    id: 'zh-bio-17', hanzi: '猴面包树', traditional: '猴麵包樹', pinyin: 'hóumiànbāoshù', tone: 'Thanh 2 + Thanh 4 + Thanh 1 + Thanh 4',
    hanViet: 'HẦU DIỆN BAO THỤ', viPhonetic: 'Hấu-miên-pao-su', meaning: 'cây bao báp khổng lồ châu Phi', hsk: 6,
    radical: '猴 (Con khỉ) + 面包 (Bánh mì) + 树 (Cây đại thụ)', measureWord: '棵 • 粗壮得像大瓶子的非洲猴面包树',
    vocabId: 'vocab-BIO-U07-W04', enWord: 'baobab', emoji: '🌳',
    exampleZh: '马达加斯加粗壮的猴面包树树干就像一座巨大的天然蓄水塔，能活几千年！',
    examplePinyin: 'Mǎdájiāsījiā cūzhuàng de hóumiànbāoshù shùgàn jiù xiàng yí zuò jùdà de tiānrán xùshuǐtǎ, néng huó jǐ qiān nián!',
    exampleVi: 'Thân cây bao báp khổng lồ ở Madagascar hệt như tháp trữ nước tự nhiên sống thọ tới vài nghìn năm!',
    usageNote: '💡 Tên cực đáng yêu: "Cây bánh mì của loài khỉ" (猴面包树) — vì quả to của nó trắng xốp thơm chua ngọt như bánh mì mà đàn khỉ châu Phi mê tít!'
  }),
  mkBio({
    id: 'zh-bio-18', hanzi: '柳树', traditional: '柳樹', pinyin: 'liǔshù', tone: 'Thanh 3 + Thanh 4',
    hanViet: 'LIỄU THỤ', viPhonetic: 'Liểu-su', meaning: 'cây liễu rủ bóng ven hồ', hsk: 4,
    radical: '木 (Cây gỗ thân mềm rủ xuống 卯) + 树', measureWord: '棵 • 湖边垂下绿色长发的柳树',
    vocabId: 'vocab-BIO-U07-W07', enWord: 'willow', emoji: '🌿',
    exampleZh: '春风吹过还剑湖畔，柳树细长柔软的枝条像绿丝带一样随风起舞。',
    examplePinyin: 'Chūnfēng chuīguò Huánjiànhúpàn, liǔshù xìcháng róuruǎn de zhītiáo xiàng lǜ sīdài yíyàng suífēng qǐwǔ.',
    exampleVi: 'Gió xuân thổi qua bờ Hồ Hoàn Kiếm, từng nhành liễu mềm mại rủ xuống đung đưa theo gió tựa dải lụa xanh.',
    usageNote: '💡 Trong văn hóa Á Đông cổ, "柳" (Liễu) đồng âm với "留" (Lưu giữ) nên người xưa thường tặng nhau nhành liễu lúc chia tay!'
  }),
  mkBio({
    id: 'zh-bio-19', hanzi: '桉树', traditional: '桉樹', pinyin: 'ānshù', tone: 'Thanh 1 + Thanh 4',
    hanViet: 'ÁN THỤ', viPhonetic: 'An-su', meaning: 'cây bạch đàn / khuynh diệp', hsk: 6,
    radical: '木 (Cây gỗ thẳng cao) + 安 (Bình an)', measureWord: '棵 • 澳大利亚可爱考拉最爱吃的桉树叶',
    vocabId: 'vocab-BIO-U07-W09', enWord: 'eucalyptus', emoji: '🐨',
    exampleZh: '圆滚滚的树袋熊考拉每天抱着香香的桉树干睡大觉、啃桉树叶！',
    examplePinyin: 'Yuángǔngǔn de shùdàixióng kǎolā měitiān bào zhe xiāngxiāng de ānshùgàn shuì dàjiào, kěn ānshùyè!',
    exampleVi: 'Gấu túi Koala tròn xoe hằng ngày ôm thân cây bạch đàn thơm mùi tinh dầu ngủ ngon và gặm lá khuynh diệp!',
    usageNote: '💡 Tinh dầu khuynh diệp chống cảm mát mũi cho bé làm từ chính lá 桉树叶!'
  }),
  mkBio({
    id: 'zh-bio-20', hanzi: '红树林', traditional: '紅樹林', pinyin: 'hóngshùlín', tone: 'Thanh 2 + Thanh 4 + Thanh 2',
    hanViet: 'HỒNG THỤ LÂM', viPhonetic: 'Húng-su-lín', meaning: 'rừng cây ngập mặn ven biển', hsk: 6,
    radical: '红 (Vỏ cây giàu tanin đỏ) + 树 (Cây) + 林 (Rừng)', measureWord: '片 • 守护海岸防风护堤的绿色长城红树林',
    vocabId: 'vocab-BIO-U07-W11', enWord: 'mangrove', emoji: '🌿',
    exampleZh: '长满像长腿一样呼吸根的红树林是保护海岸线与小鱼宝宝的英雄森林！',
    examplePinyin: 'Zhǎngmǎn xiàng chángtuǐ yíyàng hūxīgēn de hóngshùlín shì bǎohù hǎi’ànxiàn yǔ xiǎoyú bǎobao de yīngxióng sēnlín!',
    exampleVi: 'Rừng ngập mặn có bộ rễ thở như chân cà kheo là khu rừng anh hùng bảo vệ bờ biển và đàn cá con!',
    usageNote: '💡 Vỏ thân cây đước ngập mặn chứa sắc tố đỏ nâu nên thế giới Hoa ngữ gọi chuẩn sinh thái là 红树林 ("Rừng cây đỏ")!'
  }),
  mkBio({
    id: 'zh-bio-21', hanzi: '兰花', traditional: '蘭花', pinyin: 'lánhuā', tone: 'Thanh 2 + Thanh 1',
    hanViet: 'LAN HOA', viPhonetic: 'Lán-hoa', meaning: 'hoa phong lan quý phái', hsk: 5,
    radical: '艹(Thảo) + 门 + 东 (Thanh tao tôn quý) + 花', measureWord: '朵 / 盆 • 一盆清幽高雅的蝴蝶兰',
    vocabId: 'vocab-BIO-U08-W05', enWord: 'orchid', emoji: '🌺',
    exampleZh: '山谷幽静处盛开的兰花清香淡雅，是东方“四君子”之一！',
    examplePinyin: 'Shāngǔ yōujìng chù shèngkāi de lánhuā qīngxiāng dànyǎ, shì Dōngfāng “Sì Jūnzǐ” zhīyī!',
    exampleVi: 'Những đóa hoa phong lan nở nơi thung lũng tĩnh lặng tỏa hương thanh nhã, là một trong bộ Tứ Quý phương Đông!',
    usageNote: '💡 Hoa Lan (兰) xếp hàng Tứ Quân Tử của hội họa Á Đông; đồng thời tên nữ anh hùng Hoa Mộc Lan cũng là 花木兰!'
  }),
  mkBio({
    id: 'zh-bio-22', hanzi: '蒲公英', traditional: '蒲公英', pinyin: 'púgōngyīng', tone: 'Thanh 2 + Thanh 1 + Thanh 1',
    hanViet: 'BỒ CÔNG ANH', viPhonetic: 'Phú-cung-ing', meaning: 'hoa bồ công anh thổi bay gió', hsk: 5,
    radical: '艹(Cả chữ 蒲 và 英 đều có bộ Thảo hoa cỏ!)', measureWord: '朵 • 轻轻吹散漫天飞舞的白色蒲公英降落伞',
    vocabId: 'vocab-BIO-U08-W10', enWord: 'dandelion', emoji: '🌼',
    exampleZh: '只要轻轻吹一口气，蒲公英毛茸茸的白色小伞就乘着风飞去旅行啦！',
    examplePinyin: 'Zhǐyào qīngqīng chuī yì kǒu qì, púgōngyīng máoróngróng de báisè xiǎosǎn jiù chéng zhe fēng fēiqù lǚxíng la!',
    exampleVi: 'Chỉ cần thổi nhẹ một hơi, những chiếc dù trắng bông xốp của hoa bồ công anh liền cưỡi gió bay đi du lịch!',
    usageNote: '💡 Đọc gần hệt âm Hán Việt của tiếng Việt "BỒ CÔNG ANH"!'
  }),
  mkBio({
    id: 'zh-bio-23', hanzi: '万寿菊', traditional: '萬壽菊', pinyin: 'wànshòujú', tone: 'Thanh 4 + Thanh 4 + Thanh 2',
    hanViet: 'VẠN THỌ CÚC', viPhonetic: 'Oan-sâu-chúy', meaning: 'hoa cúc vạn thọ rực vàng', hsk: 6,
    radical: '万 (Vạn) + 寿 (Trường thọ) + 艹(Hoa cúc 菊)', measureWord: '朵 • 象征平安幸福的金色万寿菊',
    vocabId: 'vocab-BIO-U08-W11', enWord: 'marigold', emoji: '🏵️',
    exampleZh: '节日的院子里摆放着一盆盆圆滚滚金灿灿的万寿菊！',
    examplePinyin: 'Jiérì de yuànzi lǐ bǎifàng zhe yì pénpén yuángǔngǔn jīncàncàn de wànshòujú!',
    exampleVi: 'Trong sân ngày lễ hội bày từng chậu hoa cúc vạn thọ tròn trịa vàng rực rỡ!',
    usageNote: '💡 Tên 3 chữ trùng khớp 100% âm Hán Việt của người Việt: VẠN THỌ CÚC!'
  }),
  mkBio({
    id: 'zh-bio-24', hanzi: '康乃馨', traditional: '康乃馨', pinyin: 'kāngnǎixīn', tone: 'Thanh 1 + Thanh 3 + Thanh 1',
    hanViet: 'KHANG NÃI HINH', viPhonetic: 'Khang-nải-xin', meaning: 'hoa cẩm chướng (hoa Ngày của Mẹ)', hsk: 6,
    radical: '康 (Khỏe mạnh bình an) + 香 (Thơm ngát 馨)', measureWord: '束 / 朵 • 母亲节送给妈妈的一束粉色康乃馨',
    vocabId: 'vocab-BIO-U08-W12', enWord: 'carnation', emoji: '💐',
    exampleZh: '母亲节这一天，孩子们都会送上一朵温暖美丽的粉色康乃馨给妈妈！',
    examplePinyin: 'Mǔqīnjié zhè yì tiān, háizimen dōu huì sòngshàng yì duǒ wēnnuǎn měilì de fěnsè kāngnǎixīn gěi māma!',
    exampleVi: 'Vào Ngày của Mẹ, các bạn nhỏ đều tặng mẹ một đóa hoa cẩm chướng hồng ấm áp xinh đẹp!',
    usageNote: '💡 Tên phiên âm-dịch nghĩa siêu hay từ "Carnation": 康 (Khỏe mạnh) + 馨 (Hương thơm ngát) = 康乃馨!'
  }),
  mkBio({
    id: 'zh-bio-25', hanzi: '苔藓', traditional: '苔蘚', pinyin: 'táixiǎn', tone: 'Thanh 2 + Thanh 3',
    hanViet: 'ĐÀI TIỂN', viPhonetic: 'Thái-xiển', meaning: 'thảm rêu xanh ẩm', hsk: 6,
    radical: '艹(Thảo thực vật tí hon không có hoa)', measureWord: '片 • 像绿绒毯一样柔软的森林苔藓',
    vocabId: 'vocab-BIO-U09-W03', enWord: 'moss', emoji: '🌿',
    exampleZh: '古老潮湿的小溪石块上铺满了柔软清凉的翠绿色苔藓。',
    examplePinyin: 'Gǔlǎo cháoshī de xiǎoxī shíkuài shàng pūmǎn le ruǎnruǎn qīngliáng de cuìlǜsè táixiǎn.',
    exampleVi: 'Trên những tảng đá ẩm ướt bên suối phủ đầy thảm rêu xanh biếc êm mượt.',
    usageNote: '💡 Tên sinh học thực vật bậc thấp giữ ẩm cho đất rừng cực kỳ hiệu quả!'
  }),
  mkBio({
    id: 'zh-bio-26', hanzi: '海草 / 海藻', traditional: '海草 / 海藻', pinyin: 'hǎicǎo / hǎizǎo', tone: 'Thanh 3 + Thanh 3 → hái-zǎo',
    hanViet: 'HẢI THẢO / HẢI TẢO', viPhonetic: 'Hải-chảo',
    meaning: 'rong biển / tảo đại dương', hsk: 5,
    radical: '海 (Biển) + 艹(Cỏ rong biển)', measureWord: '片 • 海带 (rong biển bẹ dùng nấu canh & cuốn sushi!)',
    vocabId: 'vocab-BIO-U09-W06', enWord: 'seaweed', emoji: '🌿',
    exampleZh: '海底摇曳着营养丰富的海草，既护养小鱼又能吸收二氧化碳！',
    examplePinyin: 'Hǎidǐ yáoyè zhe yíngyǎng fēngfù de hǎicǎo, jì hùyǎng xiǎoyú yòu néng xīshōu èryǎnghuàtàn!',
    exampleVi: 'Dưới đáy biển đong đưa những rặng rong biển giàu dinh dưỡng vừa che chở cá nhỏ vừa hấp thụ khí CO2!',
    usageNote: '💡 Rong biển nấu súp/cuộn cơm thường gọi là 海带 (hǎidài) hoặc 紫菜 (zǐcài - lá rong tím)!'
  }),
  mkBio({
    id: 'zh-bio-27', hanzi: '芦荟', traditional: '蘆薈', pinyin: 'lúhuì', tone: 'Thanh 2 + Thanh 4',
    hanViet: 'LÔ HỘI', viPhonetic: 'Lú-huây', meaning: 'cây nha đam / lô hội', hsk: 5,
    radical: '艹(Thảo dược cả hai chữ 芦 và 荟!)', measureWord: '盆 • 能清凉舒缓皮肤的绿色芦荟',
    vocabId: 'vocab-BIO-U09-W07', enWord: 'aloe vera', emoji: '🪴',
    exampleZh: '外婆阳台花盆里的肥厚绿色芦荟叶片里有透明水润的清凉凝胶！',
    examplePinyin: 'Wàipó yángtái huāpén lǐ de féihòu lǜsè lúhuì yèpiàn lǐ yǒu tòumíng shuǐrùn de qīngliáng níngjiāo!',
    exampleVi: 'Trong bẹ lá cây nha đam mập mạp trên ban công nhà bà có lớp gel mát trong veo dịu nhẹ!',
    usageNote: '💡 Phát âm tiếng Việt "LÔ HỘI" trùng khít 100% âm Hán Việt của 芦荟! Rất phổ biến trong trà nha đam (芦荟茶).'
  }),
  mkBio({
    id: 'zh-bio-28', hanzi: '捕蝇草', traditional: '捕蠅草', pinyin: 'bǔyíngcǎo', tone: 'Thanh 3 + Thanh 2 + Thanh 3',
    hanViet: 'BỘ DĂNG THẢO', viPhonetic: 'Pủ-íng-chảo', meaning: 'cây bắt ruồi ăn côn trùng (Venus flytrap)', hsk: 6,
    radical: '捕 (Bắt chộp 扌) + 蝇 (Con ruồi 虫) + 草 (Cỏ cây)', measureWord: '盆 • 会数到2才啪地合上夹子的奇妙捕蝇草！',
    vocabId: 'vocab-BIO-U09-W08', enWord: 'Venus flytrap', emoji: '🪴',
    exampleZh: '神奇的食肉植物捕蝇草感觉小虫子连续碰触两次触毛时就会“啪”地闭合！',
    examplePinyin: 'Shénqí de shíròu zhíwù bǔyíngcǎo gǎnjué xiǎochóngzi liánxù pèngchù liǎngcì chùmáo shí jiù huì “pā” de bìhé!',
    exampleVi: 'Cây bắt ruồi kỳ diệu hễ cảm nhận côn trùng chạm hai lần liên tiếp vào lông cảm biến là "tách" một cái khép kẹp ngay!',
    usageNote: '💡 Tên dịch chuẩn xác hoàn hảo: 捕 (Bắt) + 蝇 (Con ruồi) + 草 (Cỏ) = Cây bắt ruồi!'
  }),
  mkBio({
    id: 'zh-bio-29', hanzi: '猪笼草', traditional: '豬籠草', pinyin: 'zhūlóngcǎo', tone: 'Thanh 1 + Thanh 2 + Thanh 3',
    hanViet: 'TRƯ LUNG THẢO', viPhonetic: 'Chu-lúng-chảo', meaning: 'cây nắp ấm bắt côn trùng (pitcher plant)', hsk: 6,
    radical: '猪 (Con lợn) + ⺮(Cái lồng đan 笼) + 草', measureWord: '株 • 挂着天然蜜罐陷阱的猪笼草',
    vocabId: 'vocab-BIO-U09-W09', enWord: 'pitcher plant', emoji: '🪴',
    exampleZh: '热带森林里的猪笼草长着像滑溜水壶一样带盖子的奇妙捕虫笼！',
    examplePinyin: 'Rèdài sēnlín lǐ de zhūlóngcǎo zhǎng zhe xiàng huáliū shuǐhú yíyàng dài gàizi de qímiào bǔchónglóng!',
    exampleVi: 'Cây nắp ấm rừng nhiệt đới mọc chiếc bình hình ống tre trơn trượt có nắp đậy cực kỳ lạ mắt!',
    usageNote: '💡 Trong tiếng Trung gọi nó là 猪笼草 ("Cỏ giỏ nhốt heo") vì dáng cái ấm tròn dài của nó y hệt chiếc rọ tre đan ngày xưa!'
  }),
  mkBio({
    id: 'zh-bio-30', hanzi: '地衣', traditional: '地衣', pinyin: 'dìyī', tone: 'Thanh 4 + Thanh 1',
    hanViet: 'ĐỊA Y', viPhonetic: 'Ti-i', meaning: 'địa y cộng sinh (trên đá vỏ cây)', hsk: 6,
    radical: '地 (Mặt đất đá) + 衣 (Tấm áo phủ lên bề mặt!)', measureWord: '片 • 真菌和藻类友好合作的“地衣”伙伴',
    vocabId: 'vocab-BIO-U09-W10', enWord: 'lichen', emoji: '🪨',
    exampleZh: '石头表面斑驳的“地衣”其实是真菌和微小绿藻互相照顾的天然共生体！',
    examplePinyin: 'Shítou biǎomiàn bānbó de “dìyī” qíshí shì zhēnjūn hé wēixiǎo lǜzǎo hùxiāng zhàogù de tiānrán gòngshēngtǐ!',
    exampleVi: 'Lớp "địa y" loang màu trên mặt đá thực ra là đôi bạn nấm và tảo xanh cộng sinh chăm sóc lẫn nhau!',
    usageNote: '💡 Tên đầy chất thơ: "Chiếc áo của mặt đất" (地衣 = Địa y)!'
  }),
  mkBio({
    id: 'zh-bio-31', hanzi: '海藻草甸 / 海草床', traditional: '海草床', pinyin: 'hǎicǎochuáng', tone: 'Thanh 3 + Thanh 3 + Thanh 2',
    hanViet: 'HẢI THẢO SÀNG', viPhonetic: 'Hải-chảo-choáng', meaning: 'thảm đồng cỏ biển ngầm (sea grass)', hsk: 6,
    radical: '海 (Biển) + 草 (Cỏ biển thật có hoa!) + 床 (Thảm đáy)', measureWord: '片 • 海龟和儒艮“美人鱼”赖以生存的海草草甸',
    vocabId: 'vocab-BIO-U09-W12', enWord: 'sea grass', emoji: '🌊',
    exampleZh: '浅海摇曳的绿色海藻草甸不仅为绿海龟提供大餐，还能牢牢锁住蓝碳保护地球！',
    examplePinyin: 'Qiǎnhǎi yáoyè de lǜsè hǎizǎo cǎodiàn bùjǐn wèi lǜhǎiguī tígōng dàcān, hái néng láoláo suǒzhù lántàn bǎohù Dìqiú!',
    exampleVi: 'Những đồng cỏ biển xanh rì đong đưa dưới biển nông vừa nuôi sống rùa biển xanh vừa giữ chặt cacbon bảo vệ Trái Đất!',
    usageNote: '💡 Khác rong tảo (海藻), 海草 thực sự là thực vật có hoa dưới nước giống cỏ đồng trên cạn!'
  }),
  mkBio({
    id: 'zh-bio-32', hanzi: '花粉', traditional: '花粉', pinyin: 'huāfěn', tone: 'Thanh 1 + Thanh 3',
    hanViet: 'HOA PHẤN', viPhonetic: 'Hoa-phẩn', meaning: 'hạt phấn hoa vàng', hsk: 5,
    radical: '花 (Hoa) + 粉 (Bụi bột mịn)', measureWord: '粒 • 帮花儿传播黄金花粉的蜜蜂和蝴蝶',
    vocabId: 'vocab-BIO-U10-W10', enWord: 'pollen', emoji: '🌼',
    exampleZh: '蜜蜂毛茸茸的小腿上粘满了金灿灿的花粉，飞到另一朵花上帮助它们结出果实！',
    examplePinyin: 'Mìfēng máoróngróng de xiǎotuǐ shàng zhānmǎn le jīncàncàn de huāfěn, fēidào lìng yì duǒ huā shàng bāngzhù tāmen jiēchū guǒshí!',
    exampleVi: 'Đôi chân nhỏ đầy lông tơ của chú ong dính đầy phấn hoa vàng óng, bay sang bông khác thụ phấn kết trái!',
    usageNote: '💡 Nhìn hai chữ lộn lại: 花粉 = phấn hoa; 粉红 = màu hồng phấn!'
  }),
  mkBio({
    id: 'zh-bio-33', hanzi: '伪装', traditional: '偽裝', pinyin: 'wěizhuāng', tone: 'Thanh 3 + Thanh 1',
    hanViet: 'NGỤY TRANG', viPhonetic: 'Uẩy-choang', meaning: 'sự ngụy trang tự nhiên (camouflage)', hsk: 6,
    radical: '亻+ 为 (Giả dạng) + 装 (Trang phục hóa trang)', measureWord: '种 • 变色龙和枯叶蝶的神奇自然伪装本领',
    vocabId: 'vocab-BIO-U10-W12', enWord: 'camouflage', emoji: '🦎',
    exampleZh: '变色龙能够根据树枝颜色几秒钟改变皮肤色调，展现大自然最高明的伪装术！',
    examplePinyin: 'Biànsèlóng nénggòu gēnjù shùzhī yánsè jǐ miǎozhōng gǎibiàn pífū sèdiào, zhǎnxiàn dàzìrán zuì gāomíng de wěizhuāngshù!',
    exampleVi: 'Tắc kè hoa có thể đổi màu da theo cành cây chỉ trong vài giây, phô diễn nghệ thuật ngụy trang bậc thầy của thiên nhiên!',
    usageNote: '💡 Âm Hán Việt "NGỤY TRANG" giống hệt nghĩa tiếng Việt!'
  })
];

export const ZH_PART3_NUMBERS_BIO = [
  ...CARDINAL_ENTRIES,
  ...ORDINAL_ENTRIES,
  ...MATH_EXT_ENTRIES,
  ...BIO_ENTRIES
];
