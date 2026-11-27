// HSK 3.0 OFFICIAL SYLLABUS (2025/2026 CTI 汉考国际 - 《国际中文教育中文水平等级标准》) & STUDY IN CHINA KIT
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';

export const HSK30_OFFICIAL_BANDS = [
  {
    band: 'Bậc 1',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'A1',
    vocabTarget: '300 từ',
    charsRecognize: '246 chữ',
    charsWrite: 'Nhận mặt (chưa ép viết)',
    examStructure: 'Nghe + Đọc (200đ, đạt ≥ 120đ)',
    duration: '~40 phút',
    studyAbroadUse: 'Làm quen giao tiếp sinh hoạt tối giản trước khi sang khóa tiếng ngắn hạn.',
    colorClass: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300'
  },
  {
    band: 'Bậc 2',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'A2',
    vocabTarget: '500 từ (tích lũy)',
    charsRecognize: '371 chữ',
    charsWrite: 'Nhận mặt + làm quen nét cơ bản',
    examStructure: 'Nghe + Đọc (200đ, đạt ≥ 120đ)',
    duration: '~55 phút',
    studyAbroadUse: 'Mua sắm, hỏi đường, gọi đồ ăn, đọc biển báo ký túc xá cơ bản.',
    colorClass: 'border-teal-500/40 bg-teal-950/20 text-teal-300'
  },
  {
    band: 'Bậc 3',
    stage: 'Sơ Đẳng (初等)',
    cefr: 'B1',
    vocabTarget: '1,000 từ (tích lũy)',
    charsRecognize: '655 chữ',
    charsWrite: 'Ghép câu & gõ/viết từ cốt lõi',
    examStructure: 'Nghe + Đọc + Viết (300đ, đạt ≥ 180đ) + Gắn HSKK Sơ cấp',
    duration: '~85 phút',
    studyAbroadUse: 'Đủ nền tảng xin học Dự bị Tiếng Trung (1 năm) hoặc một số ngành dạy tiếng Anh có yêu cầu HSK 3.',
    colorClass: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300'
  },
  {
    band: 'Bậc 4',
    stage: 'Trung Đẳng (中等)',
    cefr: 'B2',
    vocabTarget: '2,000 từ (tích lũy)',
    charsRecognize: '1,096 chữ',
    charsWrite: 'Viết câu theo tranh & cấu trúc chuẩn',
    examStructure: 'Nghe + Đọc + Viết (300đ, đạt ≥ 180đ) + Gắn HSKK Trung cấp',
    duration: '~105 phút',
    studyAbroadUse: 'Ngưỡng CHUẨN vào hệ Đại học (本科) giảng dạy bằng tiếng Trung & xét Học bổng CSC/CIS cơ bản (thường cần ≥ 180–210đ).',
    colorClass: 'border-amber-500/40 bg-amber-950/20 text-amber-300'
  },
  {
    band: 'Bậc 5',
    stage: 'Trung Đẳng (中等)',
    cefr: 'C1',
    vocabTarget: '3,600 từ (tích lũy)',
    charsRecognize: '1,527 chữ',
    charsWrite: 'Bắt buộc viết chuẩn 150 chữ + viết đoạn ≥ 80 chữ',
    examStructure: 'Nghe + Đọc + Viết luận (300đ, đạt ≥ 180đ) + HSKK Trung/Cao',
    duration: '~120 phút',
    studyAbroadUse: 'Ngưỡng chuẩn xin Thạc sĩ (硕士) & Tiến sĩ (博士), trường Top C9 / 985 / 211 & viết luận văn học thuật.',
    colorClass: 'border-orange-500/40 bg-orange-950/20 text-orange-300'
  },
  {
    band: 'Bậc 6',
    stage: 'Trung Đẳng (中等)',
    cefr: 'C2',
    vocabTarget: '5,400 từ (tích lũy)',
    charsRecognize: '1,940 chữ',
    charsWrite: 'Tích lũy 300 chữ viết chuẩn + Tóm tắt văn bản (缩写 1000→400 chữ)',
    examStructure: 'Nghe + Đọc + Viết tóm tắt (300đ, đạt ≥ 180đ) + HSKK Cao cấp',
    duration: '~125 phút',
    studyAbroadUse: 'Nghe hiểu bài giảng chuyên ngành sâu, bảo vệ luận văn tiến sĩ, xin việc công ty Trung Quốc đa quốc gia.',
    colorClass: 'border-rose-500/40 bg-rose-950/20 text-rose-300'
  },
  {
    band: 'Bậc 7–9',
    stage: 'Cao Đẳng (高等合卷)',
    cefr: 'C2+',
    vocabTarget: '11,000 từ (tích lũy)',
    charsRecognize: '3,088 chữ (GF0025-2021)',
    charsWrite: '1,200 chữ viết chuẩn + Dịch thuật 汉外互译',
    examStructure: 'Thi 1 đề tổng hợp xét 7/8/9: Nghe + Đọc + Viết + Nói + Dịch Thuật',
    duration: '~210 phút',
    studyAbroadUse: 'Nghiên cứu sinh chuyên ngành Hán ngữ / Văn học / Luật / Ngoại giao & Biên phiên dịch chuyên nghiệp.',
    colorClass: 'border-purple-500/40 bg-purple-950/20 text-purple-300'
  }
];

export const HSK30_CONFUSSING_PAIRS = [
  {
    pair: '的 (de) • 地 (de) • 得 (de)',
    rule: 'Danh từ đứng sau dùng 的 (我的书) • Động từ đứng sau dùng 地 (认真地学) • Bổ ngữ kết quả/mức độ đứng sau động từ dùng 得 (跑得很快).',
    sampleZh: '他高兴地拿着我的汉语词典，说得非常流利。',
    samplePy: 'Tā gāoxìng de názhe wǒ de Hànyǔ cídiǎn, shuō de fēicháng liúlì.'
  },
  {
    pair: '在 (zài) • 再 (zài)',
    rule: '在 = đang / ở tại vị trí (我在北京留学) • 再 = lặp lại lần nữa trong tương lai hoặc "lại/hãy rồi mới" (明天再来 / 再说一遍).',
    sampleZh: '我现在在图书馆复习，明天再和你去食堂吃饭。',
    samplePy: 'Wǒ xiànzài zài túshūguǎn fùxí, míngtiān zài hé nǐ qù shítáng chīfàn.'
  },
  {
    pair: '报到 (bàodào) • 报道 (bàodào)',
    rule: '报到 (bộ Đao 刂) = sinh viên/nhân viên đến trình diện nhập học/nhận việc • 报道 (bộ Quai xước 辶) = phóng viên đưa tin trên báo đài.',
    sampleZh: '电视台报道了上千名新生今天来学校报到的消息。',
    samplePy: 'Diànshìtái bàodào le shàngqiān míng xīnshēng jīntiān lái xuéxiào bàodào de xiāoxi.'
  },
  {
    pair: '已 (yǐ) • 己 (jǐ) • 巳 (sì)',
    rule: '己 (Kỷ - bản thân, 自己) hở miệng hoàn toàn • 已 (Dĩ - đã từng, 已经) thò nửa nét sổ • 巳 (Tỵ) đóng kín hoàn toàn.',
    sampleZh: '我自己已经把所有奖学金申请材料准备好了。',
    samplePy: 'Wǒ zìjǐ yǐjīng bǎ suǒyǒu jiǎngxuéjīn shēnqǐng cáiliào zhǔnbèi hǎo le.'
  },
  {
    pair: '辩 (biàn) • 辨 (biàn) • 瓣 (bàn)',
    rule: 'Giữa 辛...辛 đặt: 讠(Ngôn) = 答辩/辩论 (tranh luận bằng lời); 刂 (Dao nhỏ) = 分辨 (tách ra để phân biệt); 瓜 (Quả dưa) = 花瓣 (cánh hoa).',
    sampleZh: '论文答辩前要仔细分辨概念，别像数花瓣那样马虎。',
    samplePy: 'Lùnwén dábiàn qián yào zǐxì fēnbiàn gàiniàn, bié xiàng shǔ huābàn nàyàng mǎhu.'
  },
  {
    pair: '以至 (yǐzhì) • 以致 (yǐzhì)',
    rule: '以至 = dẫn tới mức độ/kết quả trung tính hoặc tốt hơn (tới tận) • 以致 = dẫn tới hậu quả XẤU, không mong muốn.',
    sampleZh: '他因为没做住宿登记，以致签证延期差点被拒签。',
    samplePy: 'Tā yīnwèi méi zuò zhùsù dēngjì, yǐzhì qiānzhèng yánqī chàdiǎn bèi jùqiān.'
  }
];

const RAW_CHALLENGES = [
  // ── STAGE 1: SƠ CẤP (BẬC 1–3) ──
  {
    id: 'prep-s1-01',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Nghe',
    skill: 'listening',
    skillLabel: '🎧 Nghe HSK 3.0',
    instruction: 'Nghe đoạn thông báo sân bay / nhà ga TQ và chọn thông tin đúng:',
    audioText: '请问去北京南站的地铁四号线往哪个方向坐？你先往前走，在左边的检票口扫码进去，坐往天宫院方向的车就对了。',
    promptZh: 'Bấm 🔊 Nghe câu hỏi & hướng dẫn chỉ đường ga tàu điện ngầm:',
    promptPinyin: 'Qǐngwèn qù Běijīng Nánzhàn de dìtiě sì hàoxiàn wǎng nǎge fāngxiàng zuò?',
    options: [
      { id: 'A', text: 'Đi thẳng rồi quẹt mã ở cổng soát vé bên trái, đi hướng 天宫院.', py: 'Wǎng qián zǒu → zuǒbiān sǎomǎ → Tiāngōngyuàn' },
      { id: 'B', text: 'Rẽ phải ra ngoài bắt xe buýt số 4.', py: 'Yòubiān gōngjiāo' },
      { id: 'C', text: 'Ga Bắc Kinh Nam hôm nay đóng cửa bảo trì.', py: 'Guānbì wéixiū' },
      { id: 'D', text: 'Phải mua vé giấy mới quét mã vào được.', py: 'Mǎi zhǐzhì piào' }
    ],
    correctIndex: 0,
    explanation: 'Người chỉ đường nói rõ: "先往前走，在左边的检票口扫码进去，坐往天宫院方向的车就对了".'
  },
  {
    id: 'prep-s1-02',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Nghe',
    skill: 'listening',
    skillLabel: '🎧 Nghe HSK 3.0',
    instruction: 'Nghe cuộc hội thoại trong căng tin trường học (食堂) và trả lời: Bạn nữ quên mang gì?',
    audioText: '阿姨您好，我要一份西红柿炒鸡蛋和一碗米饭。哎呀不好意思，我今天忘带校园卡了，可以微信扫码付款吗？没问题，扫旁边那个绿色的二维码就行！',
    promptZh: 'Nghe thoại giữa sinh viên và cô bán cơm căng tin:',
    promptPinyin: 'Āyí nínhǎo, wǒ yào yí fèn xīhóngshì chǎo jīdàn hé yì wǎn mǐfàn...',
    options: [
      { id: 'A', text: 'Quên mang thẻ trường (校园卡), trả bằng cách quét mã WeChat màu xanh.', py: 'Wàng dài xiàoyuánkǎ → Wēixìn sǎomǎ' },
      { id: 'B', text: 'Quên mang tiền mặt nên không mua được cơm.', py: 'Méi qián' },
      { id: 'C', text: 'Quên điện thoại ở ký túc xá.', py: 'Wàng shǒujī' },
      { id: 'D', text: 'Cơm trứng cà chua hôm nay đã bán hết.', py: 'Màiwán le' }
    ],
    correctIndex: 0,
    explanation: 'Sinh viên nói "我今天忘带校园卡了，可以微信扫码付款吗？", cô bán cơm bảo quét mã QR màu xanh bên cạnh ("扫旁边那个绿色的二维码").'
  },
  {
    id: 'prep-s1-03',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Đọc',
    skill: 'reading',
    skillLabel: '📖 Đọc Hiểu 3.0',
    instruction: 'Đọc thông báo nhập học và chọn câu phù hợp nhất:',
    promptZh: '“各位新生请注意：明天上午八点半到十一点半，请带上护照和录取通知书，来国际教育学院一楼大厅报到并领取宿舍钥匙和校园卡。”',
    promptPinyin: 'Míngtiān shàngwǔ bā diǎn bàn dào shíyī diǎn bàn, dài hùzhào hé lùqǔ tōngzhīshū bàodào.',
    options: [
      { id: 'A', text: 'Sáng mai từ 8:30–11:30 mang hộ chiếu và giấy báo trúng tuyển đến sảnh tầng 1 để trình diện.', py: 'Chính xác giờ giấc & giấy tờ' },
      { id: 'B', text: 'Chiều mai mới bắt đầu phát thẻ trường và chìa khóa KTX.', py: 'Sai buổi' },
      { id: 'C', text: 'Không cần mang hộ chiếu khi đi làm thủ tục nhập học.', py: 'Sai' },
      { id: 'D', text: 'Làm thủ tục online ở nhà không cần tới trường.', py: 'Sai' }
    ],
    correctIndex: 0,
    explanation: 'Thông báo ghi rõ thời gian 8:30–11:30 sáng mai, mang 护照 + 录取通知书 tới sảnh tầng 1 làm thủ tục 报到.'
  },
  {
    id: 'prep-s1-04',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Đọc',
    skill: 'reading',
    skillLabel: '📖 Đọc Hiểu 3.0',
    instruction: 'Chọn cặp lượng từ chuẩn xác điền vào hai chỗ trống:',
    promptZh: '“我去火车站买了两___高铁票，还带了一___大行李箱。”',
    promptPinyin: 'Wǒ qù huǒchēzhàn mǎi le liǎng ___ gāotiěpiào, hái dài le yí ___ dà xínglixiāng.',
    options: [
      { id: 'A', text: '张 (zhāng) • 个 (gè)', py: '两张票 • 一个行李箱' },
      { id: 'B', text: '本 (běn) • 条 (tiáo)', py: 'Sai lượng từ' },
      { id: 'C', text: '件 (jiàn) • 张 (zhāng)', py: 'Sai lượng từ' },
      { id: 'D', text: '辆 (liàng) • 块 (kuài)', py: 'Sai lượng từ' }
    ],
    correctIndex: 0,
    explanation: 'Vé (票) dùng lượng từ 张 (mặt phẳng); Vali (行李箱) dùng 个 (hoặc 只). Ngoài ra 两 dùng cho số lượng 2 trước lượng từ!'
  },
  {
    id: 'prep-s1-05',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Viết & Bẫy Chữ',
    skill: 'writing',
    skillLabel: '✍️ Viết & Hán Tự 3.0',
    typeInput: 'text',
    audioText: '我现在在图书馆学习，明天再和你一起去食堂吃饭。',
    instruction: 'Gõ hoặc điền đúng chữ Hán đồng âm zài vào chỗ trống: “我现___在图书馆看书，明天___去食堂吃饭。” (Gợi ý: ở tại / lặp lại):',
    promptZh: 'Điền đúng thứ tự 2 chữ (ví dụ: 在 再): 我现[1]在北京学习，明年[2]去上海玩。',
    promptPinyin: 'Wǒ xiànzài zài Běijīng xuéxí, míngnián zài qù Shànghǎi wán.',
    expectedAnswers: ['在再', '在 再', '在,再', '我现在在北京学习明年再去上海玩', '在'],
    sampleAnswer: '在 再',
    explanation: 'Chữ [1] ở từ 现在 (xiànzài - hiện tại) dùng 在; chữ [2] "năm sau lại đi tiếp" dùng 再 (zài - lặp lại lần nữa).'
  },
  {
    id: 'prep-s1-06',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Viết & Hán Tự',
    skill: 'writing',
    skillLabel: '✍️ Viết & Hán Tự 3.0',
    instruction: 'Chọn câu KHÔNG mắc lỗi chữ viết sai (错别字) hay bẫy 的 / 地 / 得:',
    promptZh: 'Câu nào chuẩn 100% ngữ pháp & Hán tự HSK 3.0?',
    promptPinyin: 'Chọn đáp án viết đúng 汉字 và trợ từ 的/地/得',
    options: [
      { id: 'A', text: '他非常认真地准备下个月的高铁旅行计划。', py: 'Trạng ngữ 认真 + 地 + Động từ 准备!' },
      { id: 'B', text: '他非常认真的准备下个月的高铁旅行计划。', py: 'Sai 地 → 的' },
      { id: 'C', text: '他非常认真得准备下个月的高铁旅行计划。', py: 'Sai 地 → 得' },
      { id: 'D', text: '他己经买好明天的高铁票了。', py: 'Sai chữ 已 (thành 己)' }
    ],
    correctIndex: 0,
    explanation: 'Trước động từ 准备 phải dùng phó trạng trợ từ 地 (认真地准备). Đáp án D gài bẫy 己 (kỷ) thay cho 已 (dĩ trong 已经)!'
  },
  {
    id: 'prep-s1-07',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Nói HSKK',
    skill: 'speaking_hskk',
    skillLabel: '🗣️ Luyện Nói HSKK (Nhại Câu)',
    instruction: 'Mô phỏng Phần 1 HSKK Sơ cấp (听后重复): Bấm nghe câu mẫu rồi đọc/thu âm lặp lại chuẩn thanh điệu:',
    audioText: '请问从学校宿舍坐地铁到高铁站需要多长时间？',
    promptZh: '请问从学校宿舍坐地铁到高铁站需要多长时间？',
    promptPinyin: 'Qǐngwèn cóng xuéxiào sùshè zuò dìtiě dào gāotiězhàn xūyào duōcháng shíjiān?',
    expectedKeywords: ['宿舍', '地铁', '高铁', '时间', '请问', '需要'],
    sampleAnswer: '请问从学校宿舍坐地铁到高铁站需要多长时间？',
    explanation: 'Khi thi HSKK bắt buộc từ Cấp 3 mới, phần Nhại câu đòi hỏi nói trôi chảy không ngắc ngứ, rõ cụm 从…到… và biến điệu 地铁 / 时间!'
  },
  {
    id: 'prep-s1-08',
    stage: 'S1',
    bandLabel: 'Bậc 1–3 • Nói HSKK',
    skill: 'speaking_hskk',
    skillLabel: '🗣️ Luyện Nói HSKK (Phản Xạ)',
    instruction: 'Phần 3 HSKK Sơ cấp (Trả lời câu hỏi tình huống du học): Hãy tự nói hoặc bấm Micro trả lời (gợi ý ~4 câu):',
    audioText: '你为什么想去中国留学？你最想去中国的哪个城市？',
    promptZh: 'Câu hỏi giám khảo: 你为什么想去中国留学？你最想去中国的哪个城市？',
    promptPinyin: 'Nǐ wèishénme xiǎng qù Zhōngguó liúxué? Nǐ zuì xiǎng qù Zhōngguó de nǎge chéngshì?',
    expectedKeywords: ['留学', '中国', '喜欢', '城市', '大学', '汉语'],
    sampleAnswer: '因为我非常喜欢汉语和中国文化，所以我很想去中国留学。我最想去北京或上海，因为那里有很多名牌大学，交通和生活也很方便。',
    explanation: 'Công thức trả lời HSKK 3.0 ăn điểm cao: 因为…所以… (lý do) + 不仅…而且… (nêu 2 điểm cộng của thành phố: trường đại học & giao thông thuận tiện).'
  },

  // ── STAGE 2: TRUNG CẤP (BẬC 4–6) ──
  {
    id: 'prep-s2-01',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Nghe',
    skill: 'listening',
    skillLabel: '🎧 Nghe HSK 3.0',
    instruction: 'Nghe quy định đăng ký tạm trú & visa tại Trung Quốc, chọn đáp án đúng nhất:',
    audioText: '男：老师好，我拿着X1签证昨天刚到北京，打算先跟朋友在外面租房子住，有什么需要注意的吗？女：你一定要注意，搬进新住址二十四小时以内必须由房东带着去派出所做住宿登记，还要在入境三十天内把居留许可办好，否则会影响签证延期！',
    promptZh: 'Nghe hội thoại giữa du học sinh và thầy/cô văn phòng trường:',
    promptPinyin: 'X1 qiānzhèng rùjìng → zūfáng zhùsù dēngjì (24h) + jūliú xǔkě (30 ngày).',
    options: [
      { id: 'A', text: 'Ở thuê ngoài phải làm đăng ký tạm trú (住宿登记) trong 24h & đổi Giấy phép cư trú trong 30 ngày.', py: '24小时住宿登记 + 30天居留许可' },
      { id: 'B', text: 'Visa X1 có giá trị cả 4 năm nên không cần đổi giấy phép cư trú.', py: 'Sai hoàn toàn' },
      { id: 'C', text: 'Thuê nhà ngoài chỉ cần báo bạn bè, không cần ra công an.', py: 'Sai pháp luật TQ' },
      { id: 'D', text: 'Chờ 3 tháng sau rồi mới làm thủ tục nhập cảnh.', py: 'Sai' }
    ],
    correctIndex: 0,
    explanation: 'Quy định vàng của người nước ngoài tại TQ: nhập cảnh/chuyển nhà trọ mới phải làm 住宿登记 trong 24 giờ, và visa X1 phải chuyển sang 居留许可 trong 30 ngày!'
  },
  {
    id: 'prep-s2-02',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Nghe',
    skill: 'listening',
    skillLabel: '🎧 Nghe HSK 3.0',
    instruction: 'Nghe thông báo về hệ thống mua sắm & tàu cao tốc tại TQ và kết luận đúng:',
    audioText: '提醒各位同学，如果坐高铁去外地旅游，检票口会在发车前五分钟准时关闭，大家至少提前三十分钟到候车室过安检。另外在学校买书用美团或淘宝快递到菜鸟驿站时，凭取件码就可以扫码自助取件。',
    promptZh: 'Thông báo nhắc nhở sinh viên đi tàu cao tốc (高铁) và nhận hàng (快递):',
    promptPinyin: 'Fāchē qián wǔ fēnzhōng guānbì jiǎnpiàokǒu; píng qǔjiànmǎ zìzhù qǔjiàn.',
    options: [
      { id: 'A', text: 'Cửa soát vé tàu đóng trước 5 phút giờ chạy; nhận hàng ở trạm trường dùng mã 取件码.', py: 'Chính xác từng chi tiết' },
      { id: 'B', text: 'Có thể đến ga sát giờ tàu chạy 1 phút vẫn lên kịp.', py: 'Sẽ bị nhỡ tàu!' },
      { id: 'C', text: 'Nhận bưu phẩm ở 菜鸟驿站 phải trả thêm phí bằng tiền mặt.', py: 'Sai' },
      { id: 'D', text: 'Ga tàu cao tốc không có cổng soi chiếu an ninh.', py: 'Sai' }
    ],
    correctIndex: 0,
    explanation: 'Lưu ý thực tế ở TQ: Ga tàu đóng 检票口 trước giờ khởi hành 5 phút và bắt buộc qua 安检 (soi chiếu an ninh) trước 30 phút.'
  },
  {
    id: 'prep-s2-03',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Đọc',
    skill: 'reading',
    skillLabel: '📖 Đọc Hiểu 3.0 (Bậc 4–5)',
    instruction: 'Chọn cặp từ liên kết & phân biệt sắc thái chuẩn xác nhất điền vào đoạn văn học bổng CSC:',
    promptZh: '“申请中国政府奖学金___要提交毕业证公证书和成绩单，___通常还需要通过HSK四级或五级，___争取拿到导师接收函能大大提高录取率。”',
    promptPinyin: 'Shēnqǐng CSC ___ yào tíjiāo gōngzhèngshū, ___ hái xūyào HSK, ___ ná dào dǎoshī jiēshōuhán...',
    options: [
      { id: 'A', text: '不仅 … 而且 … 此外', py: 'Không những ... mà còn ... ngoài ra' },
      { id: 'B', text: '虽然 … 但是 … 所以', py: 'Nhượng bộ không hợp logic bổ sung' },
      { id: 'C', text: '宁可 … 也不 … 反而', py: 'Sai sắc thái lựa chọn' },
      { id: 'D', text: '既然 … 就 … 以致', py: 'Sai quan hệ nhân quả xấu' }
    ],
    correctIndex: 0,
    explanation: 'Ba vế liệt kê các điều kiện tăng tiến để tăng tỷ lệ đậu học bổng CSC → chuỗi liên từ chuẩn mực là 不仅…，而且…，此外…'
  },
  {
    id: 'prep-s2-04',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Đọc',
    skill: 'reading',
    skillLabel: '📖 Đọc Hiểu 3.0 (Bậc 5–6)',
    instruction: 'Chọn câu hiểu ĐÚNG bản chất "认写分流" trong Đề cương HSK 3.0 mới (CTI 2025/2026):',
    promptZh: '“新版HSK 3.0 秉持‘认写分流’理念：1至4级重在认读汉字与真实交际能力，从5级起明确提出累计手写150字至300字的定量要求，同时将HSKK口试与对应等级笔试紧密结合。”',
    promptPinyin: 'Xīnbǎn HSK 3.0 bǐngchí rènxiě fēnliú lǐniàn...',
    options: [
      { id: 'A', text: 'Giai đoạn 1–4 trọng tâm nhận đọc & giao tiếp thực, từ Cấp 5 tăng dần chuẩn viết tay 150→300 chữ và gắn kết chặt với thi nói HSKK.', py: 'Chuẩn CTI 2025/2026' },
      { id: 'B', text: 'HSK 1 bắt buộc phải viết tay thuộc lòng toàn bộ 3,000 chữ Hán.', py: 'Sai hoàn toàn' },
      { id: 'C', text: 'HSK 3.0 đã bỏ hoàn toàn kỹ năng nói HSKK.', py: 'Ngược lại hoàn toàn!' },
      { id: 'D', text: 'Cấp 6 chỉ có 300 từ vựng.', py: 'Sai (Cấp 6 tích lũy 5,400 từ)' }
    ],
    correctIndex: 0,
    explanation: 'Đoạn văn trích đúng tinh thần đổi mới 2025/2026 của CTI: tách biệt 认读 (nhận mặt) và 会写 (viết tay) để giảm gánh nặng giai đoạn đầu nhưng vẫn đảm bảo chuẩn viết từ Cấp 5–6.'
  },
  {
    id: 'prep-s2-05',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Viết & Hán Tự 3.0',
    skill: 'writing',
    skillLabel: '✍️ Viết & Phân Biệt 错别字',
    instruction: 'Từ HSK 5 trở lên yêu cầu viết chuẩn 150–300 chữ & tránh lỗi đồng âm. Chọn đáp án KHÔNG có chữ viết sai:',
    promptZh: 'Xác định câu chuẩn chính tả Hán tự 100%:',
    promptPinyin: 'Phân biệt 答辩/分辨 • 报到/报道 • 以致/以至',
    options: [
      { id: 'A', text: '他在导师指导下顺利通过毕业论文答辩，明天去教务处报到办理毕业证。', py: '答辩 (đáp biện 讠) + 报到 (trình diện 刂) chuẩn xác!' },
      { id: 'B', text: '他在导师指导下顺利通过毕业论文答辨，明天去教务处报道。', py: 'Sai 答辨 & 报道!' },
      { id: 'C', text: '因没及格挂科，以至明年不能按时毕业。', py: 'Dùng 以致 cho hậu quả xấu sẽ chuẩn hơn' },
      { id: 'D', text: '请用护照在支付宝完成十名认证。', py: 'Sai 十名 → 实名!' }
    ],
    correctIndex: 0,
    explanation: '答辩 viết chữ 辩 (có bộ Ngôn 讠 ở giữa); trình diện nhập học/làm thủ tục dùng 报到; xác thực danh tính thật là 实名认证!'
  },
  {
    id: 'prep-s2-06',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Viết Đoạn (80 Chữ)',
    skill: 'writing',
    skillLabel: '✍️ Viết Câu & Đoạn HSK 5',
    typeInput: 'text',
    audioText: '为了顺利申请中国大学奖学金，我每天不仅坚持做一套新HSK模拟题，而且认真用护照和手机练习汉语听力和口语。',
    instruction: 'Thực hành viết câu ngắn chuẩn HSK 5 (có chứa đủ 奖学金, 不仅, 而且) hoặc gõ câu chuyển nghĩa: "Để xin được học bổng, tôi không những ôn từ vựng mỗi ngày mà còn luyện nghe và nói rất chăm chỉ."',
    promptZh: 'Gợi ý khung: 为了申请___，我每天___，___。',
    promptPinyin: 'Wèile shēnqǐng jiǎngxuéjīn, wǒ měitiān bùjǐn fùxí cíhuì, érqiě rènzhēn liànxí tīnglì hé kǒuyǔ.',
    expectedKeywords: ['奖学金', '不仅', '而且'],
    sampleAnswer: '为了申请到奖学金，我每天不仅背诵词汇，而且非常认真地练习听力和口语。',
    explanation: 'Mẹo ăn điểm tối đa phần Viết HSK 5: dùng cặp liên từ cao điểm (为了…不仅…而且…) + trạng từ đúng ngữ pháp (认真地练习) + dùng từ chuẩn cảnh học tập.'
  },
  {
    id: 'prep-s2-07',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Nói HSKK Trung Cấp',
    skill: 'speaking_hskk',
    skillLabel: '🗣️ Luyện Nói HSKK (Tình Huống Du Học)',
    instruction: 'Trả lời câu hỏi tình huống HSKK Trung cấp (thời gian nói mẫu 1–2 phút): Làm sao nhanh chóng thích nghi khi mới sang Trung Quốc du học?',
    audioText: '你觉得刚到中国留学时，最重要的是做好哪几件事？',
    promptZh: 'Câu hỏi HSKK Trung cấp: 你觉得刚到中国留学时，最重要的是做好哪几件事？',
    promptPinyin: 'Nǐ juéde gāng dào Zhōngguó liúxué shí, zuì zhòngyào de shì zuòhǎo nǎ jǐ jiàn shì?',
    expectedKeywords: ['手机卡', '银行卡', '支付宝', '报到', '居留许可', '宿舍'],
    sampleAnswer: '首先，按时到学校报到并办理住宿登记与居留许可。其次，尽快办好实名认证的中国手机卡和银行卡，绑定支付宝与微信支付，这样日常扫码点餐、坐地铁高铁就都非常方便了。',
    explanation: 'Cấu trúc "首先…，其次…，最后… + 这样…就…" giúp bài nói HSKK Trung cấp cực kỳ mạch lạc, bao gồm từ vựng đắt giá: 报到, 居留许可, 实名认证, 支付宝, 高铁!'
  },
  {
    id: 'prep-s2-08',
    stage: 'S2',
    bandLabel: 'Bậc 4–6 • Dịch Hán–Việt Ứng Dụng',
    skill: 'translation',
    skillLabel: '🌏 Dịch Ứng Dụng Bậc 4–6',
    instruction: 'Chọn bản dịch tiếng Trung chuẩn nhất cho câu giao tiếp đại học: "Thưa thầy cố vấn, tuần sau em có lịch bảo vệ luận văn nên muốn hỏi thủ tục gia hạn giấy phép cư trú."',
    promptZh: 'Dịch Việt → Trung chuẩn văn phong đại học TQ:',
    promptPinyin: 'Dùng đúng từ: 辅导员 • 答辩 • 居留许可 • 延期',
    options: [
      { id: 'A', text: '辅导员您好，我下周要参加论文答辩，想咨询一下办理居留许可延期的手续。', py: 'Chuẩn lễ phép + đúng thuật ngữ hành chính!' },
      { id: 'B', text: '老师，我下星期说文章以后，想问居住证拖时间的事情。', py: 'Dịch word-by-word thiếu tự nhiên' },
      { id: 'C', text: '老板你好，我要延期护照打辩。', py: 'Sai vai vế (gọi thầy là ông chủ) & sai từ' },
      { id: 'D', text: '辅导员，我下周挂科答辩了，给我签证吧。', py: 'Sai nghĩa hoàn toàn!' }
    ],
    correctIndex: 0,
    explanation: 'Xưng hô đúng mực: "辅导员您好" + "想咨询一下…" (muốn hỏi thăm/tư vấn một chút về…) + dùng chuẩn "论文答辩" và "居留许可延期手续"!'
  },

  // ── STAGE 3: CAO CẤP (BẬC 7–9 HỢP QUYỂN) ──
  {
    id: 'prep-s3-01',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Đọc Báo Chí & Học Thuật',
    skill: 'reading',
    skillLabel: '📖 Đọc Hiểu Cao Cấp 7–9',
    instruction: 'Đọc đoạn phân tích chuẩn GF0025-2021 và chọn nhận định phản ánh chính xác nhất ý tác giả:',
    promptZh: '“高等（七至九级）测试并非单纯堆砌生僻字词，而重在考查学习者在复杂跨文化、专业学术与商务议题中精准辨析语义细微差别及进行中外互译的综合驾驭能力。”',
    promptPinyin: 'Gāoděng cèshì bìng fēi dānchún duīqì shēngpì zìcí, ér zhòngzài kuàwénhuà yǔ Zhōng-wài hùyì nénglì.',
    options: [
      { id: 'A', text: 'Bậc 7–9 không chỉ nhồi từ hiếm mà trọng tâm vào sắc thái ngữ nghĩa, đa văn hóa học thuật và năng lực dịch song ngữ.', py: '并非…而重在…' },
      { id: 'B', text: 'Thi 7–9 chỉ cần học thuộc chữ cổ hiếm gặp là đủ điểm 9.', py: 'Trái hẳn tinh thần “并非单纯堆砌生僻字词”' },
      { id: 'C', text: 'Cấp 7–9 hoàn toàn không kiểm tra khả năng dịch thuật.', py: 'Sai hoàn toàn' },
      { id: 'D', text: 'Từ vựng Bậc 7–9 tách biệt hoàn toàn với bối cảnh công việc.', py: 'Sai' }
    ],
    correctIndex: 0,
    explanation: 'Khung phản biện kinh điển 7–9: "并非…，而重在…" (Không phải là..., mà chú trọng vào...). Câu này tóm gọn bản chất kỳ thi hợp quyển 7–9!'
  },
  {
    id: 'prep-s3-02',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Dịch Trung → Việt 汉外互译',
    skill: 'translation',
    skillLabel: '🌏 Dịch Thuật 7–9 (Trung → Việt)',
    instruction: 'Chọn bản dịch tiếng Việt ĐẠT (tự nhiên, chính xác học thuật, tránh Hán–Việt máy móc) cho câu báo chí HSK 7–9:',
    promptZh: '“随着数字化支付与智慧校园建设深入推进，来华留学生在日常学习与生活中切身感受到了高效便捷。”',
    promptPinyin: 'Suízhe shùzìhuà zhīfù yǔ zhìhuì xiàoyuán jiànshè shēnrù tuījìn...',
    options: [
      { id: 'A', text: 'Cùng với việc thanh toán số và mô hình đại học thông minh được đẩy mạnh toàn diện, du học sinh tại Trung Quốc đã cảm nhận rõ rệt sự tiện lợi và hiệu quả trong học tập lẫn sinh hoạt thường nhật.', py: 'Thoát xác “深入推进 / 切身感受”, câu mượt chuẩn!' },
      { id: 'B', text: 'Theo số tự hóa chi phó và trí tuệ hiệu viên kiến thiết thâm nhập thôi tiến...', py: 'Dịch ghép Hán–Việt thô cứng!' },
      { id: 'C', text: 'Bởi vì trả tiền mặt nên sinh viên nước ngoài thấy trường học rất rắc rối.', py: 'Dịch ngược nghĩa!' },
      { id: 'D', text: 'Mọi du học sinh phải tự xây dựng mạng internet cho trường.', py: 'Dịch sai chủ thể!' }
    ],
    correctIndex: 0,
    explanation: 'Kỹ thuật dịch Bậc 7–9: cụm động–tân trừu tượng như "深入推进" (đẩy mạnh sâu rộng / triển khai toàn diện) và "切身感受" (trực tiếp cảm nhận rõ rệt) cần Việt hóa tự nhiên!'
  },
  {
    id: 'prep-s3-03',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Dịch Việt → Trung 中外互译',
    skill: 'translation',
    skillLabel: '🌏 Dịch Thuật 7–9 (Việt → Trung)',
    instruction: 'Chọn câu dịch Tiếng Trung đạt văn phong chính luận / học thuật HSK 7–9 cho ý: "Việc nắm vững quy tắc biến điệu và tách biệt chữ nhận–viết giúp rút ngắn đáng kể thời gian chinh phục HSK 3.0."',
    promptZh: 'Dịch câu chuyên đề giáo dục ngôn ngữ (Bậc 7–9):',
    promptPinyin: '掌握变调规律 • 认写分流 • 显著缩短备考周期',
    options: [
      { id: 'A', text: '准确把握变调规律并遵循“认写分流”策略，有助于显著缩短攻克新HSK 3.0的学习周期。', py: 'Chính xác chuẩn văn phong học thuật 3.0!' },
      { id: 'B', text: '知道变音然后分开看和写，可以让时间变少很多去考三点零。', py: 'Khẩu ngữ sơ cấp, thiếu chuẩn học thuật' },
      { id: 'C', text: '如果画蛇添足地读音和认写分开，一定会耽误考试。', py: 'Sai hoàn toàn ý nghĩa!' },
      { id: 'D', text: '写全部一万个字第一天就可以不用学变调。', py: 'Ngược hoàn toàn nội dung!' }
    ],
    correctIndex: 0,
    explanation: 'Dùng thuật ngữ chuẩn giáo dục 3.0: 把握规律 (nắm chắc quy luật), 遵循…策略 (tuân theo chiến lược...), 有助于显著缩短…周期 (góp phần rút ngắn đáng kể chu kỳ...).'
  },
  {
    id: 'prep-s3-04',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Nghe Nghị Luận & Phản Biện',
    skill: 'listening',
    skillLabel: '🎧 Nghe HSK 7–9 (Bản Tin Kinh Tế – Giáo Dục)',
    audioText: '近年来，中国多所双一流高校扩大了来华留学高层次人才的奖学金覆盖范围，不仅注重学术科研潜力，同时也考察申请者的跨文化沟通能力与中文书面表达水准。',
    instruction: 'Nghe đoạn trích tin tức giáo dục cao cấp và chọn nhận định ĐÚNG NHẤT:',
    promptZh: 'Nghe nhận định về xu hướng tuyển sinh học bổng các trường ĐH Double First-Class (双一流) tại TQ:',
    promptPinyin: 'Jìnniánlái, Zhōngguó duō suǒ Shuāngyīliú gāoxiào kuòdà le jiǎngxuéjīn fùgài fànwéi...',
    options: [
      { id: 'A', text: 'Các trường đại học trọng điểm TQ mở rộng học bổng nhân tài bậc cao, đồng thời coi trọng cả tiềm năng nghiên cứu lẫn năng lực giao tiếp liên văn hóa & viết tiếng Trung.', py: 'Đủ 2 vế 不仅…同时也…' },
      { id: 'B', text: 'Các trường chỉ tuyển sinh viên khối nghệ thuật, bỏ qua năng lực tiếng Trung.', py: 'Sai hoàn toàn' },
      { id: 'C', text: 'Số lượng học bổng sau đại học đang bị cắt giảm hoàn toàn.', py: 'Ngược hẳn 扩大覆盖范围' },
      { id: 'D', text: 'Người xin học bổng không cần biết viết tiếng Trung học thuật.', py: 'Sai (cần 中文书面表达水准)' }
    ],
    correctIndex: 0,
    explanation: 'Từ khóa 7–9 cần bắt gọn: 双一流高校 (ĐH song nhất lưu - nhóm tinh hoa hàng đầu TQ), 扩大…覆盖范围 (mở rộng phạm vi bao phủ), 学术科研潜力 & 书面表达水准.'
  },
  {
    id: 'prep-s3-05',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Viết & Tóm Tắt Văn Bản',
    skill: 'writing',
    skillLabel: '✍️ Viết Học Thuật & Thành Ngữ 7–9',
    instruction: 'Chọn thành ngữ 4 chữ chuẩn xác hoàn chỉnh đoạn nghị luận về phương pháp ôn thi HSK 3.0:',
    promptZh: '“语言学习绝非一蹴而就之事，唯有___、循序渐进，方能在正式考场及海外求学中___、游刃有余。”',
    promptPinyin: 'Yǔyán xuéxí jué fēi yícù-érjiù zhī shì, wéiyǒu ___, xúnxù-jiànjìn, fāng néng ___, yóurèn-yǒuyú.',
    options: [
      { id: 'A', text: '持之以恒 (kiên trì bền bỉ) • 融会贯通 (hiểu thấu & vận dụng nhuần nhuyễn)', py: 'Chính xác chuẩn mực văn viết C2+!' },
      { id: 'B', text: '半途而废 (bỏ dở nửa chừng) • 画蛇添足 (vẽ rắn thêm chân)', py: 'Mang nghĩa tiêu cực sai ngữ cảnh!' },
      { id: 'C', text: '守株待兔 (ôm cây đợi thỏ) • 掩耳盗铃 (bịt tai trộm chuông)', py: 'Sai nghĩa!' },
      { id: 'D', text: '急功近利 (nóng vội cầu lợi) • 不知所措 (lúng túng không biết làm sao)', py: 'Sai sắc thái!' }
    ],
    correctIndex: 0,
    explanation: 'Câu kinh điển: 绝非一蹴而就 (không thể làm xong trong một bước), 唯有持之以恒 (chỉ có kiên trì bền bỉ) mới 融会贯通 (dung hợp thông suốt) và 游刃有余 (thong dong làm chủ tình thế).'
  },
  {
    id: 'prep-s3-06',
    stage: 'S3',
    bandLabel: 'Bậc 7–9 • Nói Phản Biện & Phỏng Vấn CSC',
    skill: 'speaking_hskk',
    skillLabel: '🗣️ Phỏng Vấn Học Bổng CSC / Bảo Vệ',
    instruction: 'Tình huống phỏng vấn học bổng Thạc sĩ / Tiến sĩ hoặc HSK 7–9 (Phần Trình bày quan điểm): Làm thế nào cân bằng việc giữ bản sắc văn hóa dân tộc và hòa nhập môi trường học thuật tại Trung Quốc?',
    audioText: '在华留学期间，你认为应当如何平衡“融入当地学术生活”与“传播本国文化”之间的关系？',
    promptZh: 'Câu hỏi phỏng vấn cấp cao: 在华留学期间，你认为应当如何平衡“融入当地学术生活”与“传播本国文化”之间的关系？',
    promptPinyin: 'Zài Huá liúxué qījiān, yīngdāng rúhé pínghéng róngrù yǔ chuánbō běnguó wénhuà?',
    expectedKeywords: ['融入', '文化', '交流', '兼顾', '尊重', '学术', '桥梁'],
    sampleAnswer: '两者并非非此即彼，而是相辅相成。在学术上，我积极适应中国高校的研究节奏，尊重当地习俗并虚心向导师与同学请教；在文化交流中，我愿意成为越中文化沟通的桥梁，在校园活动中真诚分享越南美食、历史与青年视角。',
    explanation: 'Mở đầu bằng nhận định biện chứng cực đẹp "两者并非非此即彼，而是相辅相成" (Hai điều không loại trừ nhau mà tương hỗ nhau), sau đó phân tích 2 vế 学术上… và 文化交流中… rất được hội đồng CSC đánh giá cao!'
  }
];

export const HSK30_PRACTICE_CHALLENGES = RAW_CHALLENGES.map((item) => ({
  ...item,
  promptViReading: convertPinyinSentenceToVi(item.promptPinyin),
  audioViReading: item.audioText ? convertPinyinSentenceToVi(item.promptPinyin) : ''
}));

export const CHINA_STUDY_CHECKLIST = [
  {
    step: 1,
    phase: 'Giai đoạn 1: Đạt chuẩn Tiếng Trung HSK 3.0 & HSKK',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    items: [
      { id: 'chk-01', text: 'Thi đạt HSK 4 (≥ 180–210đ cho hệ Đại học) hoặc HSK 5 (≥ 180–210đ cho hệ Thạc sĩ/Tiến sĩ) tại chinesetest.cn.' },
      { id: 'chk-02', text: 'Thi kèm HSKK (Trung cấp hoặc Cao cấp) vì hầu hết học bổng CSC / CIS và quy định HSK 3.0 yêu cầu bắt buộc chứng chỉ Nói kèm theo.' },
      { id: 'chk-03', text: 'Xin trước Thư tiếp nhận Giáo viên hướng dẫn (导师接收函) nếu nộp hệ Sau Đại học hoặc muốn ưu tiên đậu trường Top.' }
    ]
  },
  {
    step: 2,
    phase: 'Giai đoạn 2: Hồ sơ Học bổng CSC / CIS & Visa X1/X2',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    items: [
      { id: 'chk-04', text: 'Dịch công chứng tiếng Trung/Anh (公证书): Bằng tốt nghiệp cao nhất (hoặc Giấy chứng nhận sắp tốt nghiệp) + Bảng điểm (成绩单).' },
      { id: 'chk-05', text: 'Chuẩn bị 2 Thư giới thiệu của Giáo sư / Phó Giáo sư (推荐信) + Kế hoạch học tập/nghiên cứu bằng tiếng Trung (学习计划) + Khám sức khỏe mẫu TQ (体检表).' },
      { id: 'chk-06', text: 'Nộp hồ sơ online trên campuschina.org (CSC Loại A qua Đại sứ quán hoặc Loại B trực tiếp tại trường) / cis.chinese.cn (Học bổng Khổng Tử).' },
      { id: 'chk-07', text: 'Nhận Giấy báo trúng tuyển bản gốc (录取通知书) + Mẫu JW201/JW202 để đi xin Visa X1 (>180 ngày) hoặc X2 (<=180 ngày).' }
    ]
  },
  {
    step: 3,
    phase: 'Giai đoạn 3: 72 Giờ & 30 Ngày Đầu Đặt Chân Sang Trung Quốc',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    items: [
      { id: 'chk-08', text: 'Mua SIM chính chủ bằng hộ chiếu (手机卡 — gói sinh viên 校园卡 của China Mobile/Unicom) ngay tại sân bay hoặc quầy vào trường.' },
      { id: 'chk-09', text: 'Đến trường trình diện 报到, nhận chìa khóa ký túc xá (宿舍) và làm thẻ đa năng sinh viên (校园卡 / 一卡通).' },
      { id: 'chk-10', text: 'BẮT BUỘC trong 24 giờ: Hoàn tất Đăng ký Tạm trú (住宿登记) tại KTX hoặc đồn công an khu vực nếu ở ngoài trường.' },
      { id: 'chk-11', text: 'Trong 30 ngày đầu nhập cảnh với Visa X1: Đi xác nhận sức khỏe lại & nộp xin Thẻ Cư Trú (居留许可) tại Cục Xuất Nhập Cảnh.' },
      { id: 'chk-12', text: 'Mở tài khoản ngân hàng TQ (开户 - Bank of China / ICBC) để nhận tiền sinh hoạt học bổng & liên kết thanh toán không tiền mặt.' }
    ]
  },
  {
    step: 4,
    phase: 'Giai đoạn 4: Hệ Sinh Thái Số & Giảng Đường Thông Minh',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    items: [
      { id: 'chk-13', text: 'Hoàn tất xác thực tên thật bằng hộ chiếu (实名认证) trên Alipay (支付宝) và WeChat Pay (微信支付) để quét mã 扫码 mọi nơi.' },
      { id: 'chk-14', text: 'Cài bộ 6 app thiết yếu: WeChat (微信 - liên hệ thầy cô & nhóm lớp), Alipay (支付宝), Amap/Baidu Map (高德地图), Railway 12306 (高铁), Meituan (美团), Taobao (淘宝).' },
      { id: 'chk-15', text: 'Theo dõi tài khoản WeChat chính thức của trường (公众号) để không lỡ lịch đăng ký môn học (选课), đánh giá học bổng (年度评审) và lịch thi cuối kỳ!' }
    ]
  }
];

const RAW_SURVIVAL_SCENARIOS = [
  {
    id: 'scen-01',
    icon: '🏫',
    title: '1. Trình Diện Nhập Học (报到) & Nhận Thẻ Sinh Viên',
    situation: 'Tại sảnh Học viện Giáo dục Quốc tế ngày đầu tiên tới trường',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '老师您好！我是新来的越南留学生，请问是在这里办理报到手续吗？', pinyin: 'Lǎoshī nínhǎo! Wǒ shì xīnlái de Yuènán liúxuéshēng, qǐngwèn shì zài zhèlǐ bànlǐ bàodào shǒuxù ma?', vi: 'Em chào cô ạ! Em là du học sinh Việt Nam mới sang, cho em hỏi có phải làm thủ tục nhập học ở đây không ạ?' },
      { speaker: 'B', gender: 'male', zh: '是的，欢迎你！请先把护照、录取通知书和JW201表拿出来核对一下，办完就能领宿舍钥匙和校园卡了。', pinyin: 'Shì de, huānyíng nǐ! Qǐng xiān bǎ hùzhào, lùqǔ tōngzhīshū hé JW201 biǎo ná chūlái héduì yíxià, bànwán jiù néng lǐng sùshè yàoshi hé xiàoyuánkǎ le.', vi: 'Đúng rồi, chào mừng em! Trước tiên em lấy hộ chiếu, giấy báo trúng tuyển và mẫu JW201 ra đối chiếu nhé, xong là nhận chìa khóa KTX và thẻ sinh viên luôn.' }
    ]
  },
  {
    id: 'scen-02',
    icon: '📚',
    title: '2. Hỏi Thầy Cố Vấn Về Đăng Ký Tín Chỉ (选课 / 辅导员)',
    situation: 'Tuần đầu tiên khi mở hệ thống chọn môn online',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '辅导员您好，我在选课系统里看到这门必修课人满了，还能加选吗？', pinyin: 'Fǔdǎoyuán nínhǎo, wǒ zài xuǎnkè xìtǒng lǐ kàndào zhè mén bìxiūkè rén mǎn le, hái néng jiāxuǎn ma?', vi: 'Thầy/cô cố vấn ơi, em thấy trong hệ thống đăng ký tín chỉ môn bắt buộc này đầy người rồi, có xin thêm slot được không ạ?' },
      { speaker: 'B', gender: 'male', zh: '别着急，你先填一张补退选申请表找任课教授签字，明天交给教务处就可以了。', pinyin: 'Bié zháojí, nǐ xiān tián yì zhāng bǔtuìxuǎn shēnqǐngbiǎo zhǎo rènkè jiàoshòu qiānzì, míngtiān jiāogěi jiàowùchù jiù kěyǐ le.', vi: 'Đừng lo, trước hết em điền đơn xin bổ sung/hủy môn rồi xin chữ ký giáo sư dạy môn đó, mai nộp cho Phòng Đào tạo là được.' }
    ]
  },
  {
    id: 'scen-03',
    icon: '📱',
    title: '3. Thanh Toán QR & Lấy Bưu Kiện Tại Trạm Trường (扫码 / 取件码)',
    situation: 'Mua đồ ăn căng tin và lấy hàng Taobao tại 菜鸟驿站',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '同学你好，我的淘宝快递到了菜鸟驿站，请问用取件码怎么自己拿？', pinyin: 'Tóngxué nǐhǎo, wǒ de Táobǎo kuàidì dàole Càiniǎo Yìzhàn, qǐngwèn yòng qǔjiànmǎ zěnme zìjǐ ná?', vi: 'Bạn ơi, hàng Taobao của mình tới trạm Cainiao rồi, cho hỏi dùng mã lấy hàng tự lấy như thế nào nhỉ?' },
      { speaker: 'B', gender: 'male', zh: '你看短信里的货架号，从货架上找到包裹后，拿到出口机器上用支付宝扫码出库就行了！', pinyin: 'Nǐ kàn duǎnxìn lǐ de huòjiàhào, cóng huòjià shàng zhǎodào bāoguǒ hòu, nádào chūkǒu jīqì shàng yòng Zhīfùbǎo sǎomǎ chūkù jiù xíng le!', vi: 'Bạn nhìn số kệ trong tin nhắn, tìm thấy gói hàng trên kệ rồi mang ra máy ở cửa ra quét mã Alipay xuất kho là xong!' }
    ]
  },
  {
    id: 'scen-04',
    icon: '🚄',
    title: '4. Đi Tàu Cao Tốc Gaotie & Gọi Xe DiDi (高铁 / 滴滴)',
    situation: 'Tại ga tàu cao tốc khi dùng hộ chiếu nước ngoài',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '工作人员您好，我是在12306用护照买的高铁票，请问从哪个通道检票进站？', pinyin: 'Gōngzuò rényuán nínhǎo, wǒ shì zài 12306 yòng hùzhào mǎi de gāotiěpiào, qǐngwèn cóng nǎge tōngdào jiǎnpiào jìnzhàn?', vi: 'Anh/chị nhân viên ơi, tôi mua vé tàu cao tốc trên 12306 bằng hộ chiếu, cho hỏi đi cửa nào để soát vé vào ga ạ?' },
      { speaker: 'B', gender: 'male', zh: '外宾旅客请走最右边的人工通道，或者直接把护照放在带护照图标的自动闸机上扫描就行，发车前五分钟停止检票哦！', pinyin: 'Wàibīn lǚkè qǐng zǒu zuì yòubiān de réngōng tōngdào, huòzhě zhíjiē bǎ hùzhào fàngzài zìdòng zhájī shàng sǎomiáo jiù xíng, fāchē qián wǔ fēnzhōng tíngzhǐ jiǎnpiào o!', vi: 'Hành khách nước ngoài đi làn có nhân viên bên phải cùng hoặc đặt hộ chiếu lên máy quét có biểu tượng hộ chiếu là được, cửa đóng trước giờ chạy 5 phút nhé!' }
    ]
  },
  {
    id: 'scen-05',
    icon: '🏥',
    title: '5. Khám Bệnh Tại Bệnh Viện Trường & Bảo Hiểm (校医院)',
    situation: 'Khi bị ốm cần đi khám và xin giấy xác nhận / giữ hóa đơn bảo hiểm',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '医生您好，我这两天发烧咳嗽，我有留学生综合医疗保险，请问怎么挂号？', pinyin: 'Yīshēng nínhǎo, wǒ zhè liǎng tiān fāshāo késou, wǒ yǒu liúxuéshēng zōnghé yīliáo bǎoxiǎn, qǐngwèn zěnme guàhào?', vi: 'Bác sĩ ơi, hai hôm nay em sốt ho, em có bảo hiểm y tế tổng hợp du học sinh, xin hỏi đăng ký khám thế nào ạ?' },
      { speaker: 'B', gender: 'male', zh: '先去一楼挂号处出示学生证和护照挂内科，看完病一定要把病历本和发票收好，满额就能报销医药费。', pinyin: 'Xiān qù yī lóu guàhàochù chūshì xuéshengzhèng hé hùzhào guà nèikē, kànwán bìng yídìng yào bǎ bìnglìběn hé fāpiào shōuhǎo, mǎn é jiù néng bàoxiāo yīyàofèi.', vi: 'Xuống quầy đăng ký tầng 1 trình thẻ SV và hộ chiếu lấy số khoa Nội trước, khám xong nhớ giữ kỹ sổ bệnh án và hóa đơn đỏ để thanh toán bảo hiểm!' }
    ]
  },
  {
    id: 'scen-06',
    icon: '🏠',
    title: '6. Thuê Nhà Ngoài Trường, Tiền Cọc & Đăng Ký Tạm Trú (租房 / 住宿登记)',
    situation: 'Thương lượng hợp đồng thuê nhà và làm thủ tục công an',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '房东您好，这套房子是押一付三还是押一付一？水电费是按民水民电算吗？', pinyin: 'Fángdōng nínhǎo, zhè tào fángzi shì yā yī fù sān háishi yā yī fù yī? Shuǐdiànfèi shì àn mínshuǐ míndiàn suàn ma?', vi: 'Chủ nhà ơi, căn này là cọc 1 đóng 3 hay cọc 1 đóng 1 ạ? Tiền điện nước tính theo giá dân sinh đúng không ạ?' },
      { speaker: 'B', gender: 'male', zh: '水电都是民用标准，你可以在支付宝生活缴费里直接交。签完合同明天上午我陪你带房产证和护照去派出所办理住宿登记！', pinyin: 'Shuǐdiàn dōu shì mínyòng biāozhǔn, nǐ kěyǐ zài Zhīfùbǎo lǐ zhíjiē jiāo. Qiānwán hétong míngtiān shàngwǔ wǒ péi nǐ qù pàichūsuǒ bànlǐ zhùsù dēngjì!', vi: 'Điện nước đều tính giá dân sinh, bạn tự đóng trên Alipay được. Ký hợp đồng xong sáng mai tôi đi cùng bạn mang sổ đỏ và hộ chiếu ra công an đăng ký tạm trú!' }
    ]
  },
  {
    id: 'scen-07',
    icon: '🏦',
    title: '7. Làm SIM Chính Chủ & Mở Tài Khoản Ngân Hàng TQ (手机卡 / 开户)',
    situation: 'Ngày đầu đi làm SIM điện thoại và thẻ ngân hàng nhận học bổng',
    dialogue: [
      { speaker: 'A', gender: 'female', zh: '你好，我想用护照办一张银行卡用来领奖学金和绑定微信支付，需要带哪些证明？', pinyin: 'Nǐhǎo, wǒ xiǎng yòng hùzhào bàn yì zhāng yínhángkǎ yònglái lǐng jiǎngxuéjīn hé bǎngdìng Wēixìn Zhīfù, xūyào dài nǎxiē zhèngmíng?', vi: 'Chào anh/chị, tôi muốn dùng hộ chiếu mở một thẻ ngân hàng để nhận học bổng và liên kết WeChat Pay, cần mang giấy tờ gì ạ?' },
      { speaker: 'B', gender: 'male', zh: '请带好护照原件、学校的在读证明或录取通知书，还有您本人实名认证的中国手机号码就可以开户了。', pinyin: 'Qǐng dài hǎo hùzhào yuánjiàn, xuéxiào de zàidú zhèngmíng huò lùqǔ tōngzhīshū, hái yǒu nín běnrén shímíng rènzhèng de Zhōngguó shǒujī hàomǎ jiù kěyǐ kāihù le.', vi: 'Mời mang bản gốc hộ chiếu, giấy xác nhận đang học hoặc giấy trúng tuyển của trường, cùng số điện thoại TQ chính chủ đã xác thực danh tính là mở tài khoản được ạ.' }
    ]
  },
  {
    id: 'scen-08',
    icon: '🎓',
    title: '8. Phỏng Vấn Xin Học Bổng & Bảo Vệ Luận Văn (奖学金面试 / 答辩)',
    situation: 'Trả lời hội đồng giáo sư đại học Trung Quốc bằng tiếng Hán trang trọng',
    dialogue: [
      { speaker: 'B', gender: 'male', zh: '请用两分钟简要介绍一下你选择来我校攻读研究生并申请奖学金的学术计划。', pinyin: 'Qǐng yòng liǎng fēnzhōng jiǎnyào jièshào yíxià nǐ xuǎnzé lái wǒxiào gōngdú yánjiūshēng bìng shēnqǐng jiǎngxuéjīn de xuéshù jìhuà.', vi: 'Mời bạn dùng 2 phút trình bày ngắn gọn kế hoạch học thuật khi chọn học cao học tại trường chúng tôi và xin học bổng.' },
      { speaker: 'A', gender: 'female', zh: '各位教授好！我已通过新HSK五级，本科期间曾深入研究国际经贸合作。如果能获得贵校奖学金，我计划在导师指导下完成高质量学位论文，并积极促进越中学术与文化交流！', pinyin: 'Gèwèi jiàoshòu hǎo! Wǒ yǐ tōngguò xīn HSK wǔ jí, běnkē qījiān céng shēnrù yánjiū guójì jīngmào hézuò. Wǒ jìhuà zài dǎoshī zhǐdǎo xià wánchéng gāo zhìliàng xuéwèi lùnwén!', vi: 'Kính chào quý giáo sư! Em đã đỗ HSK 5 mới, thời đại học từng nghiên cứu sâu hợp tác kinh tế quốc tế. Nếu nhận được học bổng quý trường, em dự định dưới sự hướng dẫn của thầy/cô hoàn thành luận văn chất lượng cao và thúc đẩy giao lưu học thuật – văn hóa Việt Trung!' }
    ]
  }
];

export const CHINA_SURVIVAL_SCENARIOS = RAW_SURVIVAL_SCENARIOS.map((sc) => ({
  ...sc,
  dialogue: sc.dialogue.map((dl) => ({
    ...dl,
    viReading: convertPinyinSentenceToVi(dl.pinyin)
  }))
}));
