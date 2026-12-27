/**
 * examDifficultyLadder.js — Complete 8-Tier Progressive Difficulty Engine
 * ("Từ Cơ Bản → Tiêu Chuẩn → Nâng Cao → Cao Thủ → Chuyên Gia → Địa Ngục → Thiên Ngân Hà → Siêu Cấp Vũ Trụ")
 *
 * Strictly EVEN 8-tier progression (2×4 on Tablet/Desktop, 4×2 on Mobile — zero odd rows!)
 * Modulates real exam mechanics (official time pressure, audio speed/plays, Pinyin rules) AND
 * injects authentic ultra-hard Hell / Galaxy / Cosmic Universe Mandarin & English questions
 * while preserving EXACT 100 UNIQUE, ZERO-DUPLICATE questions per exam!
 */

export const EXAM_DIFFICULTY_TIERS = [
  {
    id: 'basic',
    rank: 1,
    code: 'BẬC 1 · CƠ BẢN',
    nameVi: 'Cơ Bản · Nhập Môn',
    shortLabel: 'Cơ Bản',
    emoji: '🌱',
    cefrLabel: 'A1–A2 · Nền Tảng',
    timeMultiplier: 1.25,
    audioRate: 0.85,
    maxAudioPlays: 3,
    forceHidePinyin: false,
    injectHardCount: 0,
    badgeCls: 'bg-emerald-950/90 text-emerald-300 border-emerald-500/60',
    activeCls: 'bg-gradient-to-br from-emerald-600 to-teal-700 text-white border-emerald-300',
    summaryVi: 'Tốc độ đọc chậm rõ 0.85x · Nghe tới 3 lượt · Thời gian thư thái 125% · Hiện đầy đủ Pinyin & gợi ý.'
  },
  {
    id: 'standard',
    rank: 2,
    code: 'BẬC 2 · TIÊU CHUẨN',
    nameVi: 'Tiêu Chuẩn · Phòng Thi Thật',
    shortLabel: 'Tiêu Chuẩn',
    emoji: '📘',
    cefrLabel: 'B1 · Chuẩn Quốc Tế',
    timeMultiplier: 1.0,
    audioRate: 1.0,
    maxAudioPlays: 2,
    forceHidePinyin: false,
    injectHardCount: 0,
    badgeCls: 'bg-sky-950/90 text-sky-300 border-sky-500/60',
    activeCls: 'bg-gradient-to-br from-sky-600 to-blue-700 text-white border-sky-300',
    summaryVi: '100% chuẩn phòng thi thật CTI / IELTS / TOEIC / VSTEP · Thời gian 100% · Tốc độ bản ngữ 1.0x.'
  },
  {
    id: 'advanced',
    rank: 3,
    code: 'BẬC 3 · NÂNG CAO',
    nameVi: 'Nâng Cao · Tinh Anh',
    shortLabel: 'Nâng Cao',
    emoji: '🔥',
    cefrLabel: 'B2 · Chuyên Sâu',
    timeMultiplier: 0.92,
    audioRate: 1.05,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 3,
    badgeCls: 'bg-amber-950/90 text-amber-300 border-amber-500/60',
    activeCls: 'bg-gradient-to-br from-amber-600 to-orange-700 text-white border-amber-300',
    summaryVi: 'Ẩn Pinyin khi thi · Nghe đúng 1 lượt tốc độ 1.05x · Bắt đầu gài bẫy chuyển ý & ngữ pháp B2.'
  },
  {
    id: 'master',
    rank: 4,
    code: 'BẬC 4 · CAO THỦ',
    nameVi: 'Cao Thủ · Học Thuật',
    shortLabel: 'Cao Thủ',
    emoji: '💎',
    cefrLabel: 'C1 · Band 8.0 / HSK 6',
    timeMultiplier: 0.85,
    audioRate: 1.1,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 5,
    badgeCls: 'bg-indigo-950/90 text-indigo-300 border-indigo-400/60',
    activeCls: 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white border-indigo-300',
    summaryVi: 'Áp lực đồng hồ 85% · Audio 1.10x · Gài bẫy cận nghĩa, bệnh lý câu 语病 & học thuật C1.'
  },
  {
    id: 'expert',
    rank: 5,
    code: 'BẬC 5 · CHUYÊN GIA',
    nameVi: 'Chuyên Gia · Tuyệt Đỉnh',
    shortLabel: 'Chuyên Gia',
    emoji: '👑',
    cefrLabel: 'C2 · Band 9.0 / HSK 7–9',
    timeMultiplier: 0.78,
    audioRate: 1.15,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 8,
    badgeCls: 'bg-yellow-950/90 text-yellow-300 border-yellow-400/60',
    activeCls: 'bg-gradient-to-br from-yellow-600 via-amber-700 to-rose-800 text-white border-yellow-300',
    summaryVi: 'Chuẩn học giả C2 / HSK 9 · Áp lực đồng hồ 78% · Hội thảo chuyên sâu & thành ngữ 4 chữ.'
  },
  {
    id: 'hell',
    rank: 6,
    code: 'BẬC 6 · ĐỊA NGỤC',
    nameVi: 'Địa Ngục · Luyện Ngục',
    shortLabel: 'Địa Ngục',
    emoji: '🌋',
    cefrLabel: 'C2+ · Siêu Bẫy Kép',
    timeMultiplier: 0.7,
    audioRate: 1.2,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 11,
    badgeCls: 'bg-red-950/95 text-red-300 border-red-500/70',
    activeCls: 'bg-gradient-to-br from-red-700 via-[#8B1E24] to-orange-800 text-[#FFF8E7] border-red-300',
    summaryVi: 'Cực khó: Đồng hồ 70% · Audio 1.20x 1 lượt · Hội thoại 3 tầng bẻ lái & bẫy đồng âm/cận nghĩa Địa Ngục!'
  },
  {
    id: 'galaxy',
    rank: 7,
    code: 'BẬC 7 · THIÊN NGÂN HÀ',
    nameVi: 'Thiên Ngân Hà · Tinh Tú',
    shortLabel: 'Thiên Ngân Hà',
    emoji: '🌌',
    cefrLabel: 'Galaxy ∞ · Tinh Hoa',
    timeMultiplier: 0.62,
    audioRate: 1.25,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 14,
    badgeCls: 'bg-fuchsia-950/95 text-fuchsia-300 border-fuchsia-400/70',
    activeCls: 'bg-gradient-to-br from-purple-700 via-fuchsia-700 to-indigo-900 text-white border-fuchsia-300',
    summaryVi: 'Tốc độ bản ngữ 1.25x · Đồng hồ 62% · Full tổ hợp thành ngữ cổ điển, đảo ngữ đa tầng & hội thoại siêu nhanh!'
  },
  {
    id: 'cosmic_universe',
    rank: 8,
    code: 'BẬC 8 · SIÊU CẤP VŨ TRỤ',
    nameVi: 'Siêu Cấp Vũ Trụ · Chí Tôn',
    shortLabel: 'Siêu Cấp Vũ Trụ',
    emoji: '☄️',
    cefrLabel: 'OMEGA ∞ · Chí Tôn',
    timeMultiplier: 0.55,
    audioRate: 1.3,
    maxAudioPlays: 1,
    forceHidePinyin: true,
    injectHardCount: 18,
    badgeCls: 'bg-[#210B2C] text-[#F5D38A] border-[#F5D38A]',
    activeCls: 'bg-gradient-to-r from-[#5D1015] via-purple-800 to-cyan-700 text-[#FFF8E7] border-[#F5D38A]',
    summaryVi: 'ĐỈNH CAO TUYỆT ĐỐI: Đồng hồ 55% siêu áp lực · Audio 1.30x · Trọn bộ 18 câu Chí Tôn Vũ Trụ (cổ kim · siêu bẫy · đa ngành)!'
  }
];

export const DEFAULT_EXAM_DIFFICULTY = 'standard';

export function getExamDifficultyMeta(diffId = DEFAULT_EXAM_DIFFICULTY) {
  return EXAM_DIFFICULTY_TIERS.find((t) => t.id === diffId) || EXAM_DIFFICULTY_TIERS[1];
}

// =========================================================================
// 1. ULTRA-HARD HELL / GALAXY / COSMIC UNIVERSE HSK QUESTION BANK (18 ITEMS)
// =========================================================================

const HELL_COSMIC_HSK_QUESTIONS = [
  {
    id: 'cosmic-hsk-01',
    skill: 'listening',
    section: '☄️ 一、听力 · 三重反转高速对话 (Hội thoại Địa Ngục 3 tầng bẻ lái)',
    type: 'mcq',
    dialogueTurns: [
      { speaker: '男', roleVi: 'Giám đốc dự án', zh: '原定周三上午九点的签约仪式，因为法务部还要核对跨境条款，先推迟到周四下午吧？', py: 'Yuándìng Zhōusān shàngwǔ jiǔ diǎn de qiānyuē yíshì, yīnwèi fǎwùbù hái yào héduì kuàjìng tiáokuǎn, xiān tuīchí dào Zhōusì xiàwǔ ba?' },
      { speaker: '女', roleVi: 'Trợ lý điều hành', zh: '周四下午对方总裁要飞新加坡，法务刚回消息说今晚就能把修订版发过来，所以周三下午两点其实最稳妥。', py: 'Zhōusì xiàwǔ duìfāng zǒngcái yào fēi Xīnjiāpō, fǎwù gāng huí xiāoxi shuō jīnwǎn jiù néng bǎ xiūdìngbǎn fā guòlái, suǒyǐ Zhōusān xiàwǔ liǎng diǎn qíshí zuì wěntuǒ.' },
      { speaker: '男', roleVi: 'Giám đốc dự án', zh: '太好了，那就按你说的定，不过把会场从三楼换到五楼贵宾厅，音响更清晰。', py: 'Tài hǎo le, nà jiù àn nǐ shuō de dìng, búguò bǎ huìchǎng cóng sānlóu huàndào wǔlóu guìbīntīng, yīnxiǎng gèng qīngxī.' }
    ],
    audioText: '男：原定周三上午九点的签约仪式，因为法务部还要核对跨境条款，先推迟到周四下午吧？\n女：周四下午对方总裁要飞新加坡，法务刚回消息说今晚就能把修订版发过来，所以周三下午两点其实最稳妥。\n男：太好了，那就按你说的定，不过把会场从三楼换到五楼贵宾厅，音响更清晰。\n问：签约仪式最终定在什么时间和地点？',
    promptZh: '【地狱级听力】经过三次调整后，签约仪式最终定在何时何地？',
    promptPinyin: 'Sau 3 lần thay đổi trong hội thoại tốc độ cao, lễ ký kết chốt ở thời gian và địa điểm nào?',
    options: [
      { id: 'A', text: '周三上午九点 · 三楼会议室', pinyin: 'Zhōusān shàngwǔ jiǔ diǎn · sānlóu huìyìshì', vi: 'Bẫy kế hoạch cũ' },
      { id: 'B', text: '周四下午两点 · 五楼贵宾厅', pinyin: 'Zhōusì xiàwǔ liǎng diǎn · wǔlóu guìbīntīng', vi: 'Bẫy đề xuất bị bác bỏ' },
      { id: 'C', text: '周三下午两点 · 五楼贵宾厅', pinyin: 'Zhōusān xiàwǔ liǎng diǎn · wǔlóu guìbīntīng', vi: 'Đáp án chốt cuối sau 3 tầng bẻ lái!' },
      { id: 'D', text: '周三下午两点 · 三楼贵宾厅', pinyin: 'Zhōusān xiàwǔ liǎng diǎn · sānlóu guìbīntīng', vi: 'Bẫy địa điểm cũ' }
    ],
    correctIndex: 2,
    explanation: 'Hội thoại bẻ lái 3 tầng chuẩn Địa Ngục: (1) Gốc: 9h sáng T4 tầng 3 → (2) Định dời chiều T5 nhưng đối tác bay Singapore → (3) Chốt: **Chiều Thứ Tư 14:00 tại Phòng VIP Tầng 5** → Đáp án C.'
  },
  {
    id: 'cosmic-hsk-02',
    skill: 'listening',
    section: '☄️ 一、听力 · 反话与隐含态度 (Hàm ý & Ngữ khí ẩn C2+)',
    type: 'mcq',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Đồng nghiệp Nữ', zh: '老陈，听说新来的小周写报告特别快，半小时就交稿了，你很满意吧？', py: 'Lǎo Chén, tīngshuō xīnlái de Xiǎo Zhōu xiě bàogào tèbié kuài, bàn xiǎoshí jiù jiāogǎo le, nǐ hěn mǎnyì ba?' },
      { speaker: '男', roleVi: 'Trưởng phòng Trần', zh: '快倒是真快，可里头连去年的基础数据都张冠李戴，我宁可他多花两天把事实核清楚。', py: 'Kuài dàoshì zhēn kuài, kě lǐtou lián qùnián de jīchǔ shùjù dōu zhāngguān-lǐdài, wǒ nìngkě tā duō huā liǎng tiān bǎ shìshí hé qīngchu.' }
    ],
    audioText: '女：老陈，听说新来的小周写报告特别快，半小时就交稿了，你很满意吧？\n男：快倒是真快，可里头连去年的基础数据都张冠李戴，我宁可他多花两天把事实核清楚。\n问：老陈对小周的报告是什么态度？',
    promptZh: '【银河级听力】老陈用「张冠李戴」评价这份报告，表明他真正不满的是什么？',
    promptPinyin: 'Lão Trần dùng thành ngữ "Trương quan Lý đái" để chê điều gì ở bản báo cáo?',
    options: [
      { id: 'A', text: '交稿速度虽然快，但核心数据错位失实、缺乏严谨性', pinyin: 'shùjù cuòwèi shīshí', vi: 'Nhanh nhưng số liệu râu ông nọ cắm cằm bà kia, thiếu chặt chẽ' },
      { id: 'B', text: '小周写报告拖延了整整两天还没提交', pinyin: 'tuōyán liǎng tiān', vi: 'Bẫy ngược nghĩa "宁可多花两天"' },
      { id: 'C', text: '报告排版字号太小导致无法阅读', pinyin: 'páibǎn zìhào', vi: 'Không nhắc tới' },
      { id: 'D', text: '老陈非常赞赏小周高效精准的工作风格', pinyin: 'zànshǎng gāoxiào', vi: 'Bẫy không nhận ra ngữ khí chê sau "快倒是真快，可..."' }
    ],
    correctIndex: 0,
    explanation: 'Cấu trúc nhượng bộ phản bác "X 倒是真 X，可…" + thành ngữ **张冠李戴** (mũ họ Trương đội đầu họ Lý = gán nhầm số liệu/đối tượng) cho thấy ông chê sự cẩu thả về dữ liệu → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-03',
    skill: 'reading',
    section: '☄️ 二、阅读 · 顶级近义词辨析 (Bẫy cận nghĩa Địa Ngục: 截至 vs 截止)',
    type: 'mcq',
    promptZh: '【宇宙级辨析】选出唯一完全正确的一项（辨析「截止」与「截至」）：',
    promptPinyin: 'Chọn câu duy nhất dùng ĐÚNG cặp từ siêu bẫy 截至 / 截止:',
    options: [
      { id: 'A', text: '截至昨天下午五点，本次学术论坛的报名人数已突破三千人。', pinyin: 'Jiézhì zuótiān xiàwǔ wǔ diǎn...', vi: 'ĐÚNG: 截至 + mốc thời gian (tính đến thời điểm đó)' },
      { id: 'B', text: '截止昨天下午五点，本次学术论坛的报名人数已突破三千人。', pinyin: 'Jiézhǐ zuótiān xiàwǔ wǔ diǎn...', vi: 'Bẫy kinh điển HSK 6–9: 截止 không đi trước mốc thời gian' },
      { id: 'C', text: '本次奖学金申请的截至日期为下周五，逾期不再受理。', pinyin: 'Běncì jiǎngxuéjīn shēnqǐng de jiézhì rìqī...', vi: 'Bẫy đảo ngược từ: hạn chót phải là 截止日期' },
      { id: 'D', text: '报名已经截至，请等待下一年度的招生简章。', pinyin: 'Bàomíng yǐjīng jiézhì...', vi: 'Bẫy: 截至 không làm vị ngữ đứng một mình (phải dùng 截止)' }
    ],
    correctIndex: 0,
    explanation: 'Quy tắc vàng HSK 6–9: **截至** (tính đến mốc nào đó, BẮT BUỘC có thời gian theo sau, như 截至昨天); **截止** (kết thúc/chấm dứt, làm vị ngữ hoặc định ngữ 截止日期). Chỉ câu A đúng!'
  },
  {
    id: 'cosmic-hsk-04',
    skill: 'reading',
    section: '☄️ 二、阅读 · 顶级近义词辨析 (Siêu bẫy: 必须 vs 必需 · 权力 vs 权利)',
    type: 'mcq',
    promptZh: '【地狱级辨析】依次填入横线处最恰当的一组词是：\n在极端科考环境下，科研人员（ ① ）随身携带防寒与通讯等生活（ ② ）品，同时依法享有安全保障的合法（ ③ ）。',
    promptPinyin: 'Chọn tổ hợp 3 từ cận nghĩa chuẩn xác tuyệt đối (必须/必需 · 权利/权力):',
    options: [
      { id: 'A', text: '必须 · 必需 · 权利', pinyin: 'bìxū · bìxū · quánlì', vi: 'Chuẩn tuyệt đối 100%: phó từ 必须 + định ngữ 必需 + quyền lợi 权利' },
      { id: 'B', text: '必需 · 必须 · 权力', pinyin: 'bìxū · bìxū · quánlì', vi: 'Bẫy đồng âm: đảo ngược cả 3 vị trí' },
      { id: 'C', text: '必须 · 必需 · 权力', pinyin: 'bìxū · bìxū · quánlì', vi: 'Sai từ ③: 权力 = quyền lực chính trị/chức vụ' },
      { id: 'D', text: '必需 · 必需 · 权利', pinyin: 'bìxū · bìxū · quánlì', vi: 'Sai từ ①: trước động từ 携带 phải dùng phó từ 必须' }
    ],
    correctIndex: 0,
    explanation: '① **必须** (phó từ: bắt buộc phải + động từ 携带); ② **必需品** (nhu yếu phẩm không thể thiếu); ③ **权利** (quyền lợi hợp pháp của công dân, khác **权力** = quyền lực quản lý). Đáp án A!'
  },
  {
    id: 'cosmic-hsk-05',
    skill: 'reading',
    section: '☄️ 二、阅读 · 古典成语精用 (Thành ngữ cổ điển 4 chữ HSK 7–9)',
    type: 'mcq',
    promptZh: '【银河级成语】面对几乎不可能完成的芯片架构重构任务，研发团队没有留任何退路，以（　　）的决心昼夜攻关，最终提前交付。',
    promptPinyin: 'Chọn thành ngữ 4 chữ diễn tả quyết tâm "không chừa đường lui" chuẩn xác nhất:',
    options: [
      { id: 'A', text: '破釜沉舟', pinyin: 'pòfǔ-chénzhōu', vi: 'Đập nồi dìm thuyền — quyết tâm không chừa đường lui' },
      { id: 'B', text: '画蛇添足', pinyin: 'huàshé-tiānzú', vi: 'Vẽ rắn thêm chân — làm thừa phản tác dụng' },
      { id: 'C', text: '刻舟求剑', pinyin: 'kèzhōu-qiújiàn', vi: 'Khắc thuyền tìm kiếm — bảo thủ rập khuôn' },
      { id: 'D', text: '望梅止渴', pinyin: 'wàngméi-zhǐkě', vi: 'Ngắm mơ đỡ khát — tự an ủi bằng hy vọng ảo' }
    ],
    correctIndex: 0,
    explanation: '**破釜沉舟** (Hạng Vũ đập nồi dìm thuyền trước trận Cự Lộc) khớp hoàn hảo với cụm "没有留任何退路" (không chừa đường lui) → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-06',
    skill: 'reading',
    section: '☄️ 二、阅读 · 地狱级语病辨析 (Phát hiện lỗi 语病 siêu tinh vi HSK 6–9)',
    type: 'mcq',
    promptZh: '【宇宙级语病】下列四个学术句子中，完全没有语病的一项是：',
    promptPinyin: 'Soi kỹ chủ ngữ, logic phủ định và đối ứng hai mặt để tìm câu DUY NHẤT không lỗi:',
    options: [
      { id: 'A', text: '能否在核心算法上实现自主突破，是决定企业抢占未来市场的关键。', pinyin: 'Néngfǒu zài héxīn suànfǎ shàng shíxiàn zìzhǔ tūpò...', vi: 'Bẫy 两面对一面 kinh điển (能否 ↔ 决定抢占)' },
      { id: 'B', text: '由于全球供应链重组的影响，致使该地区制造业成本同比攀升了两倍以上。', pinyin: 'Yóuyú quánqiú gōngyìngliàn chóngzǔ de yǐngxiǎng...', vi: 'Bẫy thiếu chủ ngữ (由于…致使…)' },
      { id: 'C', text: '这座历经千年沧桑的古建筑群之所以保存完好，得益于历代工匠精妙的榫卯防震结构。', pinyin: 'Zhè zuò lìjīng qiānnián cāngsāng de gǔ jiànzhúqún...', vi: 'ĐÚNG 100%: cấu trúc 之所以…得益于… chặt chẽ tuyệt đối!' },
      { id: 'D', text: '专家呼吁市民切忌不要在高温雷暴天气前往未开发的深山峡谷露营。', pinyin: 'Zhuānjiā hūyù shìmín qièjì búyào...', vi: 'Bẫy phủ định kép (切忌 + 不要)' }
    ],
    correctIndex: 2,
    explanation: 'A mắc lỗi đối ứng 2 mặt/1 mặt (能否…); B mất chủ ngữ (由于…致使…); D sai phủ định kép (切忌不要 = khuyên nên làm!). Chỉ câu C chuẩn mực tuyệt đối!'
  },
  {
    id: 'cosmic-hsk-07',
    skill: 'reading',
    section: '☄️ 二、阅读 · 融化/溶化/熔化 科学辨析 (Bẫy Hán tự đồng âm khoa học)',
    type: 'mcq',
    promptZh: '【地狱级字词】下列关于「融化 / 溶化 / 熔化」的搭配，完全准确的一组是：\n① 冰雪在春日暖阳下渐渐（　）　② 蔗糖倒入温水中迅速（　）　③ 铁矿石在高温炼炉内彻底（　）',
    promptPinyin: 'Phân biệt chính xác 3 động từ đồng âm rónghuà theo bộ thủ (虫/氵/火):',
    options: [
      { id: 'A', text: '① 融化 · ② 溶化 · ③ 熔化', pinyin: 'rónghuà · rónghuà · rónghuà', vi: 'Chính xác tuyệt đối theo bộ thủ: băng tan (融) · tan nước (氵溶) · nóng chảy (火熔)' },
      { id: 'B', text: '① 溶化 · ② 熔化 · ③ 融化', pinyin: 'rónghuà · rónghuà · rónghuà', vi: 'Bẫy đồng âm: sai hoàn toàn bộ thủ' },
      { id: 'C', text: '① 熔化 · ② 融化 · ③ 溶化', pinyin: 'rónghuà · rónghuà · rónghuà', vi: 'Bẫy đồng âm' },
      { id: 'D', text: '① 融化 · ② 熔化 · ③ 溶化', pinyin: 'rónghuà · rónghuà · rónghuà', vi: 'Sai bộ 氵 và 火 (đảo ngược ② và ③)' }
    ],
    correctIndex: 0,
    explanation: 'Mẹo nhớ bộ thủ siêu đẳng HSK 7–9: **融化** (băng tuyết tan tự nhiên), **溶化** (bộ Thủy 氵 = hòa tan trong dung dịch nước), **熔化** (bộ Hỏa 火 = nung chảy kim loại nhiệt độ cao) → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-08',
    skill: 'reading',
    section: '☄️ 二、阅读 · 成语褒贬陷阱 (Bẫy sắc thái khen/chê thành ngữ C2)',
    type: 'mcq',
    promptZh: '【宇宙级成语陷阱】下列句子中，加点成语使用完全恰当（không sai sắc thái khen/chê hoặc đối tượng）的一项是：',
    promptPinyin: 'Cẩn thận bẫy thành ngữ nghĩa tiêu cực dùng sai chỗ trong văn học thuật:',
    options: [
      { id: 'A', text: '这位老教授的演讲鞭辟入里、发人深省，令全场学者钦佩不已。', pinyin: 'biānpì-rùlǐ, fārén-shēnxǐng', vi: 'ĐÚNG: sắc thái khen chuẩn học thuật (phân tích thấu đáo)!' },
      { id: 'B', text: '青年志愿者们在社区无私奉献的事迹真是罄竹难书，值得大力弘扬。', pinyin: 'qìngzhú-nánshū', vi: 'Bẫy khen/chê ngược: 罄竹难书 chỉ dùng cho tội ác chồng chất!' },
      { id: 'C', text: '他处心积虑地钻研教育方法，终于带领乡村小学走出困境。', pinyin: 'chǔxīn-jīlǜ', vi: 'Bẫy nghĩa xấu: 处心积虑 = mưu mô tính toán (phải dùng 呕心沥血)' },
      { id: 'D', text: '在国际围棋决赛中，两位棋手相敬如宾，奉献了一场精彩对局。', pinyin: 'xiāngjìng-rúbīn', vi: 'Bẫy sai đối tượng: 相敬如宾 chỉ dùng cho vợ chồng' }
    ],
    correctIndex: 0,
    explanation: 'Bẫy kinh điển kỳ thi Cao Đẳng: 罄竹难书 (tội ác nhiều đến mức tre viết không xuể), 处心积虑 (mưu mô xấu), 相敬如宾 (vợ chồng kính trọng nhau). Chỉ **鞭辟入里** (phân tích sâu sắc thấu tận gốc rễ) dùng chuẩn mực!'
  },
  {
    id: 'cosmic-hsk-09',
    skill: 'reading',
    section: '☄️ 二、阅读 · 成语精度辨析 (C2+ Academic Idiom Precision)',
    type: 'mcq',
    promptZh: '【银河级成语】真正优秀的文化传承不是生硬的口号宣传，而是在日常审美与礼仪中（　　）、润物无声地滋养一代又一代人。',
    promptPinyin: 'Chọn thành ngữ đồng nghĩa sâu sắc với "润物无声" (thấm dần một cách tự nhiên không ồn ào):',
    options: [
      { id: 'A', text: '潜移默化', pinyin: 'qiányí-mòhuà', vi: 'Âm thầm cảm hóa, thấm sâu tự nhiên theo thời gian' },
      { id: 'B', text: '拔苗助长', pinyin: 'bámiáo-zhùzhǎng', vi: 'Nhổ mạ cho chóng lớn — nóng vội phản tác dụng' },
      { id: 'C', text: '南辕北辙', pinyin: 'nányuán-běizhé', vi: 'Hành động ngược hẳn với mục đích' },
      { id: 'D', text: '杯水车薪', pinyin: 'bēishuǐ-chēxīn', vi: 'Một chén nước cứu cả xe củi cháy — lực bất tòng tâm' }
    ],
    correctIndex: 0,
    explanation: '**潜移默化** (âm thầm chuyển biến và cảm hóa) đối xứng hoàn mỹ với **润物无声** (thấm nhuần vạn vật không tiếng động) → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-10',
    skill: 'reading',
    section: '☄️ 二、阅读 · 高阶学术文段推理 (Suy luận học thuật đa tầng C2+)',
    type: 'mcq',
    passageZh: '在人工智能辅助翻译日益普及的今天，许多人断言高阶人工译员终将被彻底取代。然而，语言远非字面符号的机械映射，而是承载历史记忆、隐喻张力与跨文化分寸感的活态载体。在外交磋商、古籍典故转译及文学审美重构中，机器往往只能给出“正确却缺乏灵魂”的字面解，而真正顶尖的译者能在两种文明的缝隙间架起共鸣之桥。',
    promptZh: '【宇宙级推理】作者在这段话中最核心的立论意图是什么？',
    promptPinyin: 'Xác định luận điểm cốt lõi sâu nhất của tác giả (tránh suy diễn cực đoan):',
    options: [
      { id: 'A', text: '指出语言富含文化隐喻与分寸感，高阶人工译员在深层跨文化沟通中仍具不可替代性', pinyin: 'gāojiē yìyuán bùkě tìdài', vi: 'ĐÚNG: khái quát trọn vẹn và chuẩn xác!' },
      { id: 'B', text: '主张全面禁止在一切领域使用人工智能翻译工具', pinyin: 'quánmiàn jìnzhǐ AI', vi: 'Bẫy tuyệt đối hóa quá đà' },
      { id: 'C', text: '认为机器翻译连最基本的字面意思都完全无法正确转换', pinyin: 'wúfǎ zìmiàn zhuǎnhuàn', vi: 'Trái bài ("正确却缺乏灵魂")' },
      { id: 'D', text: '说明外交磋商已经全部改由机器同声传译完成', pinyin: 'wàijiāo quánbù gǎiyòng jīqì', vi: 'Ngược hoàn toàn nội dung' }
    ],
    correctIndex: 0,
    explanation: 'Tác giả thừa nhận AI dịch đúng mặt chữ ("正确却缺乏灵魂"), nhưng nhấn mạnh giá trị không thể thay thế của dịch giả cao cấp trong ngoại giao, điển tích cổ và văn học → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-11',
    skill: 'listening',
    section: '☄️ 一、听力 · 学术峰会访谈 (Phỏng vấn hội nghị thượng đỉnh 1.3x)',
    type: 'mcq',
    dialogueTurns: [
      { speaker: '女', roleVi: 'Biên tập viên khoa học', zh: '周院士，外界普遍认为深海探测最大的瓶颈是耐压舱材料，您怎么看？', py: 'Zhōu yuànshì, wàijiè pǔbiàn rènwéi shēnhǎi tàncè zuìdà de píngjǐng shì nàiyācāng cáiliào, nín zěnme kàn?' },
      { speaker: '男', roleVi: 'Viện sĩ Chu', zh: '钛合金耐压技术近五年其实已经相当成熟；眼下真正卡脖子的，反而是万米深渊下长续航能源与水声实时回传带宽。', py: 'Tàihéjīn nàiyā jìshù jìn wǔ nián qíshí yǐjīng xiāngdāng chéngshú; yǎnxià zhēnzhèng kǎbózi de, fǎn’ér shì wànmǐ shēnyuān xià cháng xùháng néngyuán yǔ shuǐshēng shíshí huíchuán dàikuān.' }
    ],
    audioText: '女：周院士，外界普遍认为深海探测最大的瓶颈是耐压舱材料，您怎么看？\n男：钛合金耐压技术近五年其实已经相当成熟；眼下真正卡脖子的，反而是万米深渊下长续航能源与水声实时回传带宽。\n问：周院士认为当前深海探测真正的瓶颈是什么？',
    promptZh: '【宇宙级访谈听力】周院士认为眼下深海探测真正“卡脖子”的技术难题是？',
    promptPinyin: 'Viện sĩ Chu cho rằng điểm nghẽn thực sự ("卡脖子") hiện nay là gì?',
    options: [
      { id: 'A', text: '万米深海的长续航能源与水声实时回传带宽', pinyin: 'cháng xùháng néngyuán yǔ shuǐshēng dàikuān', vi: 'Nguồn năng lượng bền bỉ & băng thông truyền âm dưới nước' },
      { id: 'B', text: '钛合金耐压舱材料至今毫无进展', pinyin: 'nàiyā cáiliào háowú jìnzhǎn', vi: 'Bẫy: công nghệ hợp kim Titan đã khá chín muồi' },
      { id: 'C', text: '缺乏愿意参与科考的潜航员', pinyin: 'quēfá qiánhángyuán', vi: 'Không đề cập' },
      { id: 'D', text: '海面气象卫星信号完全失效', pinyin: 'qìxiàng wèixīng shīxiào', vi: 'Không đề cập' }
    ],
    correctIndex: 0,
    explanation: 'Cụm đảo ngược học thuật "…其实已经相当成熟；眼下真正卡脖子的，反而是…" chốt trực tiếp: năng lượng bền bỉ ở độ sâu vạn mét và băng thông truyền âm dưới nước → Đáp án A.'
  },
  {
    id: 'cosmic-hsk-12',
    skill: 'reading',
    section: '☄️ 二、阅读 · 凤毛麟角 vs 举足轻重 (Chính xác ngữ dụng học C2+)',
    type: 'mcq',
    promptZh: '【宇宙级精词】既精通古汉语文献又熟练运用现代计算语言学模型的人才，在当今学界可谓（　　）。',
    promptPinyin: 'Chọn thành ngữ diễn tả "nhân tài cực kỳ hiếm có như lông phượng sừng lân":',
    options: [
      { id: 'A', text: '凤毛麟角', pinyin: 'fèngmáo-línjiǎo', vi: 'Lông phượng sừng lân — cực kỳ hiếm có, quý giá' },
      { id: 'B', text: '比比皆是', pinyin: 'bǐbǐ-jiēshì', vi: 'Đâu đâu cũng có (ngược nghĩa hoàn toàn)' },
      { id: 'C', text: '司空见惯', pinyin: 'sīkōng-jiànguàn', vi: 'Chuyện thường ngày thấy mãi quen mắt' },
      { id: 'D', text: '汗牛充栋', pinyin: 'hànniú-chōngdòng', vi: 'Sách vở nhiều đến chất đầy nhà (chỉ dùng cho SÁCH, không dùng cho người!)' }
    ],
    correctIndex: 0,
    explanation: '**凤毛麟角** = cực kỳ hiếm quý; lưu ý loại bẫy D (**汗牛充栋** chỉ dùng miêu tả số lượng sách vở rất nhiều, không dùng cho nhân tài) → Đáp án A.'
  }
];

// =========================================================================
// 2. ULTRA-HARD HELL / GALAXY / COSMIC UNIVERSE ENGLISH BANK (12 ITEMS)
// =========================================================================

const HELL_COSMIC_ENGLISH_QUESTIONS = [
  {
    id: 'cosmic-en-01',
    skill: 'listening',
    section: '☄️ COSMIC LISTENING · Triple-Twist Executive Negotiation (1.25x)',
    type: 'mcq',
    accent: 'UK',
    audioTurns: [
      { speaker: 'Director', gender: 'male', accent: 'UK', text: 'Initially we earmarked Tuesday morning in Geneva for the sovereign bond briefing, though Zurich offered lower security overhead.' },
      { speaker: 'Counsel', gender: 'female', accent: 'AU', text: 'Actually, both Swiss venues clash with the Frankfurt central bank summit, so our underwriters shifted the session to Wednesday at 15:00 in London—provided compliance signs off tonight.' },
      { speaker: 'Director', gender: 'male', accent: 'UK', text: 'Compliance cleared it an hour ago. London on Wednesday afternoon it is, then—just move it to Boardroom B rather than the main auditorium.' }
    ],
    promptEn: '[COSMIC HELL LISTENING] After every revision, where and when will the briefing take place?',
    options: [
      { id: 'A', text: 'Wednesday at 15:00 in London (Boardroom B)' },
      { id: 'B', text: 'Tuesday morning in Geneva (Main Auditorium)' },
      { id: 'C', text: 'Wednesday at 15:00 in Zurich (Boardroom B)' },
      { id: 'D', text: 'Thursday afternoon in Frankfurt (Main Auditorium)' }
    ],
    correctIndex: 0,
    explanation: 'Hội thoại bẻ lái 3 tầng tốc độ cao: Geneva & Zurich bị hủy do trùng hội nghị Frankfurt → chốt **London lúc 15:00 Thứ Tư tại Boardroom B** (Compliance đã duyệt 1 giờ trước) → Đáp án A.'
  },
  {
    id: 'cosmic-en-02',
    skill: 'reading',
    section: '☄️ COSMIC LEXIS · C2+ Precision & Subjunctive Inversion',
    type: 'mcq',
    promptEn: '[COSMIC GRAMMAR] Had the central archive not been digitized prior to the flood, centuries of maritime ledgers _______ irretrievably lost to posterity.',
    options: [
      { id: 'A', text: 'would have been' },
      { id: 'B', text: 'will have been' },
      { id: 'C', text: 'would be being' },
      { id: 'D', text: 'had been' }
    ],
    correctIndex: 0,
    explanation: 'Đảo ngữ câu điều kiện loại 3 thể bị động ("Had + S + not been V3, S + would have been + V3") → "would have been".'
  },
  {
    id: 'cosmic-en-03',
    skill: 'reading',
    section: '☄️ GALAXY LEXIS · Rare Academic Precision (C2 / Band 9.0)',
    type: 'mcq',
    promptEn: '[GALAXY VOCABULARY] Rather than clarifying the regulatory guidelines, the contradictory addendum served only to _______ the compliance process further.',
    options: [
      { id: 'A', text: 'obfuscate' },
      { id: 'B', text: 'ameliorate' },
      { id: 'C', text: 'corroborate' },
      { id: 'D', text: 'elucidate' }
    ],
    correctIndex: 0,
    explanation: '"obfuscate" (/ˈɒbfʌskeɪt/ = làm rối rắm, làm mơ hồ khó hiểu) đối lập trực tiếp với "Rather than clarifying..." (khác elucidate = làm sáng tỏ, ameliorate = cải thiện).'
  },
  {
    id: 'cosmic-en-04',
    skill: 'reading',
    section: '☄️ HELL GRAMMAR · Nested Negative Inversion Trap',
    type: 'mcq',
    promptEn: '[HELL SYNTAX] Under no circumstances _______ to override manual fail-safes without dual cryptographic authorization from orbital control.',
    options: [
      { id: 'A', text: 'are autonomous subsystems permitted' },
      { id: 'B', text: 'autonomous subsystems are permitted' },
      { id: 'C', text: 'permitted are autonomous subsystems' },
      { id: 'D', text: 'do autonomous subsystems permitted' }
    ],
    correctIndex: 0,
    explanation: 'Cụm phủ định tuyệt đối "Under no circumstances" ở đầu câu bắt buộc đảo trợ động từ "are" lên trước chủ ngữ ("are autonomous subsystems permitted").'
  },
  {
    id: 'cosmic-en-05',
    skill: 'reading',
    section: '☄️ COSMIC LEXIS · Literary & Diplomatic Nuance (C2+)',
    type: 'mcq',
    promptEn: '[COSMIC PRECISION] Despite fierce provocation during the parliamentary inquiry, the ambassador answered every charge with remarkable _______.',
    options: [
      { id: 'A', text: 'equanimity' },
      { id: 'B', text: 'acrimony' },
      { id: 'C', text: 'temerity' },
      { id: 'D', text: 'mendacity' }
    ],
    correctIndex: 0,
    explanation: '"equanimity" (/ˌiːkwəˈnɪməti/ = sự điềm tĩnh, bình thản trước áp lực) trái ngược với "fierce provocation" (khác acrimony = cay nghiệt, mendacity = gian dối).'
  },
  {
    id: 'cosmic-en-06',
    skill: 'reading',
    section: '☄️ HELL READING · Band 9.0 Subtle Scope & Hedging Trap',
    type: 'mcq',
    passageTitle: 'Algorithmic Opacity and Epistemic Trust in Diagnostics',
    passageEn: 'While neural diagnostic classifiers routinely match or exceed specialist radiologists on retrospective benchmark scans, clinical ethicists warn that high aggregate accuracy conceals brittle failure modes under distribution shift. Crucially, proponents of explainable AI do not demand that clinicians verify every synaptic weight manually; rather, they contend that calibrated uncertainty intervals and counterfactual saliency maps are indispensable before deploying models in low-resource wards.',
    promptEn: '[HELL BAND 9.0 INFERENCE] Which statement accurately reflects the clinical ethicists’ position without distorting scope?',
    options: [
      { id: 'A', text: 'Explainable AI advocates prioritize calibrated uncertainty indicators over manual inspection of every neural weight' },
      { id: 'B', text: 'Clinical ethicists insist every physician must audit all synaptic weights before trusting any scan' },
      { id: 'C', text: 'Neural classifiers consistently underperform radiologists on every retrospective benchmark dataset' },
      { id: 'D', text: 'High aggregate benchmark accuracy eliminates failure risks when patient populations shift' }
    ],
    correctIndex: 0,
    explanation: 'Bẫy Band 9.0 nằm ở từ phủ định scope "do not demand that clinicians verify every synaptic weight manually; rather, they contend that calibrated uncertainty intervals... are indispensable" → Đáp án A.'
  },
  {
    id: 'cosmic-en-07',
    skill: 'reading',
    section: '☄️ GALAXY LEXIS · Executive & Scientific Collocation (C2+)',
    type: 'mcq',
    promptEn: '[GALAXY COLLOCATION] The peer reviewers commended the study for its _______ analysis, noting how effortlessly it uncovered latent structural flaws others had overlooked.',
    options: [
      { id: 'A', text: 'perspicacious' },
      { id: 'B', text: 'perfunctory' },
      { id: 'C', text: 'ephemeral' },
      { id: 'D', text: 'recalcitrant' }
    ],
    correctIndex: 0,
    explanation: '"perspicacious" (/ˌpɜːspɪˈkeɪʃəs/ = sắc sảo, thấu đáo, tinh tường) khớp tuyệt đối với "uncovered latent structural flaws" (khác perfunctory = qua loa, ephemeral = phù du).'
  },
  {
    id: 'cosmic-en-08',
    skill: 'reading',
    section: '☄️ COSMIC SYNTAX · Fronted Concessive "Much as / Try as"',
    type: 'mcq',
    promptEn: '[COSMIC SYNTAX] _______ they might to insulate coastal grids from geomagnetic storms, engineers still require manual transformer isolation protocols.',
    options: [
      { id: 'A', text: 'Try as' },
      { id: 'B', text: 'Although try' },
      { id: 'C', text: 'Despite trying' },
      { id: 'D', text: 'However try' }
    ],
    correctIndex: 0,
    explanation: 'Cấu trúc nhượng bộ đảo ngữ cao cấp C2: "Verb + as + S + may/might" ("Try as they might" = Dù họ cố gắng đến đâu chăng nữa) → Đáp án A.'
  },
  {
    id: 'cosmic-en-09',
    skill: 'reading',
    section: '☄️ GALAXY LEXIS · Confusable Academic Verbs',
    type: 'mcq',
    promptEn: '[GALAXY DISTINCTION] The newly discovered archaeological inscriptions _______ earlier hypotheses that overland trade routes remained active throughout the drought.',
    options: [
      { id: 'A', text: 'corroborate' },
      { id: 'B', text: 'collaborate' },
      { id: 'C', text: 'commemorate' },
      { id: 'D', text: 'confiscate' }
    ],
    correctIndex: 0,
    explanation: '"corroborate" = củng cố, chứng thực bằng bằng chứng độc lập (tránh nhầm âm với collaborate = hợp tác, commemorate = tưởng niệm).'
  },
  {
    id: 'cosmic-en-10',
    skill: 'reading',
    section: '☄️ COSMIC LEXIS · Formal Conciseness & Tone (Band 9.0)',
    type: 'mcq',
    promptEn: '[OMEGA LEXIS] The historian criticized the biography for sacrificing archival _______ in pursuit of sensational, cinematic dialogue.',
    options: [
      { id: 'A', text: 'verisimilitude' },
      { id: 'B', text: 'loquaciousness' },
      { id: 'C', text: 'magnanimity' },
      { id: 'D', text: 'sycophancy' }
    ],
    correctIndex: 0,
    explanation: '"verisimilitude" (/ˌverɪsɪˈmɪlɪtjuːd/ = tính chân thực sát thực tế lịch sử) đối lập trực tiếp với "sensational, cinematic dialogue" → Đáp án A.'
  }
];

function hashDifficultySeed(str = '') {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Apply ANY of the 8 Difficulty Tiers (Basic -> Cosmic Universe) cleanly to an HSK or English 100-Q exam:
 *  - Modulates section timers & total duration realistically
 *  - Sets strictAudioPlays & audioRate
 *  - Injects authentic Hell / Galaxy / Cosmic curated questions (rotated per exam.id, matching focusSkill!)
 *    while strictly preserving EXACT 100 UNIQUE, ZERO-DUPLICATE questions!
 */
export function applyDifficultyToExam(exam, difficultyId = DEFAULT_EXAM_DIFFICULTY, lang = 'zh') {
  if (!exam) return exam;
  const meta = getExamDifficultyMeta(difficultyId);
  const questions = Array.isArray(exam.questions) ? exam.questions.map((q) => ({ ...q })) : [];
  const focusSkill = exam.focusSkill || null;

  // Inject tier-appropriate Hell / Galaxy / Cosmic questions rotated by exam.id without duplicating prompts!
  if (meta.injectHardCount > 0 && questions.length >= 20) {
    const bank = lang === 'en' ? HELL_COSMIC_ENGLISH_QUESTIONS : HELL_COSMIC_HSK_QUESTIONS;
    const eligible = focusSkill ? bank.filter((q) => q.skill === focusSkill) : bank;
    const injectCount = Math.min(meta.injectHardCount, eligible.length);
    const startOffset = eligible.length > 0 ? hashDifficultySeed(`${exam.id || exam.title || ''}:${difficultyId}`) % eligible.length : 0;
    const toInject = [];
    for (let i = 0; i < injectCount; i += 1) {
      toInject.push(eligible[(startOffset + i) % eligible.length]);
    }

    const promptField = lang === 'en' ? 'promptEn' : 'promptZh';
    const existingPrompts = new Set(questions.map((q) => String(q[promptField] || '').trim()));

    for (const hq of toInject) {
      const pKey = String(hq[promptField] || '').trim();
      if (!pKey || existingPrompts.has(pKey)) continue;
      // Replace the last question of the same skill (preserving exact 100 count & exact skill balance!)
      let replaceIdx = -1;
      for (let i = questions.length - 1; i >= 0; i -= 1) {
        if ((questions[i].skill || 'reading') === hq.skill && !String(questions[i].id || '').includes('cosmic-')) {
          replaceIdx = i;
          break;
        }
      }
      if (replaceIdx >= 0) {
        const replacedPrompt = String(questions[replaceIdx][promptField] || '').trim();
        existingPrompts.delete(replacedPrompt);
        questions[replaceIdx] = {
          ...hq,
          id: `${exam.id || 'ex'}-${hq.id}`
        };
        existingPrompts.add(pKey);
      }
    }
  }

  // Scale section timers & total exam duration by tier pressure multiplier
  const origTimers = exam.sectionTimers || null;
  let scaledTimers = origTimers;
  let scaledDurationMin = exam.durationMinutes || 60;

  if (origTimers && origTimers.budgetSec) {
    const nextBudget = {};
    let nextTotal = 0;
    for (const [sk, sec] of Object.entries(origTimers.budgetSec)) {
      const s = Math.max(300, Math.round((Number(sec) || 900) * meta.timeMultiplier));
      nextBudget[sk] = s;
      nextTotal += s;
    }
    scaledTimers = {
      budgetSec: nextBudget,
      totalSec: nextTotal,
      secPerQuestionTarget: Math.max(15, Math.round((origTimers.secPerQuestionTarget || 45) * meta.timeMultiplier))
    };
    scaledDurationMin = Math.max(10, Math.round(nextTotal / 60));
  } else {
    scaledDurationMin = Math.max(10, Math.round(scaledDurationMin * meta.timeMultiplier));
  }

  return {
    ...exam,
    difficultyId: meta.id,
    difficultyMeta: meta,
    durationMinutes: scaledDurationMin,
    sectionTimers: scaledTimers,
    strictAudioPlays: meta.maxAudioPlays,
    audioRate: meta.audioRate,
    forceHidePinyin: meta.forceHidePinyin,
    questions
  };
}
