/**
 * bilingual2000ArenaBank.js — Kho +2,000 Bài Tập Song Ngữ Anh–Trung Cao Cấp (Mẫu Giáo → Tiến Sĩ)
 *
 * Cấu trúc 8 cấp học thuật liên thông (250 bài/cấp × 8 cấp = 2,000 bài độc nhất, không trùng lặp):
 * - Cấp 1: Mẫu Giáo (Pre-A1 • Tuổi 3–6)
 * - Cấp 2: Tiểu Học (A1–A2 • HSK 1–2)
 * - Cấp 3: THCS (A2–B1 • HSK 3)
 * - Cấp 4: THPT (B1–B2 • HSK 4)
 * - Cấp 5: Đại Học (B2–C1 • HSK 5)
 * - Cấp 6: Thạc Sĩ (C1 • HSK 6)
 * - Cấp 7: Nghiên Cứu Sinh (C1+–C2 • HSK 7–8)
 * - Cấp 8: Tiến Sĩ (C2 • HSK 9)
 */

import { VOCABULARY_DATABASE } from './kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE } from './chineseDictionaryDatabase.js';
import { getVocabIconUrl } from './vocabIcons.js';
import { getFluent3DEmojiUrl } from '../data/fluent3dEmojiMap.js';
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';

export const ACADEMIC_2000_PER_TIER = 250;
export const ACADEMIC_2000_TOTAL = 2000;

export const ACADEMIC_LEVEL_LADDER = [
  {
    level: 1,
    code: 'M1',
    name: 'Mẫu Giáo',
    subtitle: 'Pre-A1 • Âm thanh, màu sắc, gia đình & thú cưng',
    badge: 'Pre-A1 • Mầm Non',
    emoji: '🧸',
    gradient: 'from-pink-400 via-rose-400 to-amber-300',
    modeFocus: 'Nhìn hình đoán nghĩa & phản xạ từ đơn'
  },
  {
    level: 2,
    code: 'T2',
    name: 'Tiểu Học',
    subtitle: 'A1–A2 • HSK 1–2 • Giao tiếp trường lớp & đời sống',
    badge: 'A1–A2 • HSK 1–2',
    emoji: '🎒',
    gradient: 'from-emerald-400 via-teal-500 to-cyan-400',
    modeFocus: 'Trắc nghiệm ngữ cảnh & ghép câu ngắn'
  },
  {
    level: 3,
    code: 'C2',
    name: 'THCS',
    subtitle: 'A2–B1 • HSK 3 • Kể chuyện, thói quen & du lịch',
    badge: 'A2–B1 • HSK 3',
    emoji: '📘',
    gradient: 'from-sky-400 via-blue-500 to-indigo-500',
    modeFocus: 'Sắp xếp cụm từ & dịch chuẩn sắc thái'
  },
  {
    level: 4,
    code: 'C3',
    name: 'THPT',
    subtitle: 'B1–B2 • HSK 4 • Nghị luận xã hội & học thuật phổ thông',
    badge: 'B1–B2 • HSK 4',
    emoji: '🎯',
    gradient: 'from-amber-400 via-orange-500 to-rose-500',
    modeFocus: 'Dịch câu phức & viết đúng chữ Hán'
  },
  {
    level: 5,
    code: 'ĐH',
    name: 'Đại Học',
    subtitle: 'B2–C1 • HSK 5 • Khoa học, kinh tế, công nghệ AI',
    badge: 'B2–C1 • HSK 5',
    emoji: '🏛️',
    gradient: 'from-cyan-400 via-indigo-500 to-purple-600',
    modeFocus: 'Thuật ngữ học thuật & dịch chuẩn chuyên ngành'
  },
  {
    level: 6,
    code: 'ThS',
    name: 'Thạc Sĩ',
    subtitle: 'C1 • HSK 6 • Tư duy phản biện, định lượng & chính sách',
    badge: 'C1 • HSK 6',
    emoji: '📊',
    gradient: 'from-fuchsia-500 via-purple-600 to-pink-500',
    modeFocus: 'Nghe Việt ghép câu & biện luận học thuật'
  },
  {
    level: 7,
    code: 'NCS',
    name: 'Nghiên Cứu Sinh',
    subtitle: 'C1+–C2 • HSK 7–8 • Phương pháp luận & phản biện tạp chí',
    badge: 'C1+ • HSK 7–8',
    emoji: '🔬',
    gradient: 'from-rose-500 via-red-500 to-orange-500',
    modeFocus: 'Tổng hợp giả thuyết & viết Hán tự học thuật'
  },
  {
    level: 8,
    code: 'TS',
    name: 'Tiến Sĩ',
    subtitle: 'C2 • HSK 9 • Triết lý tri thức, liên ngành & đột phá',
    badge: 'C2 • HSK 9',
    emoji: '🎓',
    gradient: 'from-yellow-300 via-amber-400 to-fuchsia-500',
    modeFocus: 'Toàn diện 6 kỹ năng Song Ngữ Đỉnh Cao'
  }
];

/**
 * Curated bilingual flagship anchors (EN + ZH pairs per tier) to guarantee high-grade
 * academic alignment across Mẫu Giáo -> Tiến Sĩ alongside the full verified dictionary.
 */
const CURATED_ACADEMIC_ANCHORS = [
  // Level 1: Mẫu Giáo
  { level: 1, lang: 'en', term: 'Rainbow', phonetic: '/ˈreɪnboʊ/', meaning: 'Cầu vồng bảy sắc', pos: 'noun', emoji: '🌈', sentence: 'Look at the bright rainbow after the rain.', sentenceVi: 'Hãy nhìn cầu vồng rực rỡ sau cơn mưa.' },
  { level: 1, lang: 'zh', term: '彩虹', phonetic: 'cǎihóng', meaning: 'Cầu vồng', pos: 'danh từ', hanViet: 'Thải Hồng', emoji: '🌈', sentence: '雨后天空中出现了美丽的彩虹。', sentencePhonetic: 'Yǔ hòu tiānkōng zhōng chūxiàn le měilì de cǎihóng.', sentenceVi: 'Sau cơn mưa trên bầu trời xuất hiện cầu vồng tuyệt đẹp.' },
  { level: 1, lang: 'en', term: 'Butterfly', phonetic: '/ˈbʌtərflaɪ/', meaning: 'Chú bướm nhỏ', pos: 'noun', emoji: '🦋', sentence: 'A yellow butterfly rests on the flower.', sentenceVi: 'Một chú bướm vàng đậu trên bông hoa.' },
  { level: 1, lang: 'zh', term: '蝴蝶', phonetic: 'húdié', meaning: 'Con bướm', pos: 'danh từ', hanViet: 'Hồ Điệp', emoji: '🦋', sentence: '花朵上停着一只黄色的蝴蝶。', sentencePhonetic: 'Huāduǒ shàng tíngzhe yì zhī huángsè de húdié.', sentenceVi: 'Trên bông hoa có một chú bướm vàng đang đậu.' },
  // Level 2: Tiểu Học
  { level: 2, lang: 'en', term: 'Homework', phonetic: '/ˈhoʊmwɜːrk/', meaning: 'Bài tập về nhà', pos: 'noun', emoji: '📝', sentence: 'I finish my English homework before dinner.', sentenceVi: 'Con làm xong bài tập tiếng Anh trước bữa tối.' },
  { level: 2, lang: 'zh', term: '作业', phonetic: 'zuòyè', meaning: 'Bài tập về nhà', pos: 'danh từ', hanViet: 'Tác Nghiệp', emoji: '📝', sentence: '我每天晚饭前都会认真写完作业。', sentencePhonetic: 'Wǒ měitiān wǎnfàn qián dōu huì rènzhēn xiě wán zuòyè.', sentenceVi: 'Mỗi ngày trước bữa tối tôi đều chăm chỉ làm xong bài tập.' },
  { level: 2, lang: 'en', term: 'Library', phonetic: '/ˈlaɪbrəri/', meaning: 'Thư viện trường học', pos: 'noun', emoji: '📚', sentence: 'Students read quiet stories inside the library.', sentenceVi: 'Học sinh đọc truyện yên tĩnh trong thư viện.' },
  { level: 2, lang: 'zh', term: '图书馆', phonetic: 'túshūguǎn', meaning: 'Thư viện', pos: 'danh từ', hanViet: 'Đồ Thư Quán', emoji: '📚', sentence: '周六上午我和同学去图书馆看书。', sentencePhonetic: 'Zhōuliù shàngwǔ wǒ hé tóngxué qù túshūguǎn kànshū.', sentenceVi: 'Sáng thứ Bảy tôi cùng bạn học đến thư viện đọc sách.' },
  // Level 3: THCS
  { level: 3, lang: 'en', term: 'Curiosity', phonetic: '/ˌkjʊriˈɑːsəti/', meaning: 'Sự tò mò khám phá', pos: 'noun', emoji: '🔭', sentence: 'Curiosity encourages students to ask smart questions.', sentenceVi: 'Sự tò mò khích lệ học sinh đặt những câu hỏi thông minh.' },
  { level: 3, lang: 'zh', term: '好奇心', phonetic: 'hàoqíxīn', meaning: 'Lòng hiếu kỳ, tò mò', pos: 'danh từ', hanViet: 'Hiếu Kỳ Tâm', emoji: '🔭', sentence: '强烈的好奇心让我爱上了科学实验。', sentencePhonetic: 'Qiángliè de hàoqíxīn ràng wǒ àishàng le kēxué shíyàn.', sentenceVi: 'Lòng hiếu kỳ mạnh mẽ khiến tôi yêu thích thí nghiệm khoa học.' },
  { level: 3, lang: 'en', term: 'Cooperate', phonetic: '/koʊˈɑːpəreɪt/', meaning: 'Hợp tác cùng nhau', pos: 'verb', emoji: '🤝', sentence: 'Our team must cooperate to solve the puzzle.', sentenceVi: 'Nhóm chúng tôi cần hợp tác để giải câu đố.' },
  { level: 3, lang: 'zh', term: '合作', phonetic: 'hézuò', meaning: 'Hợp tác', pos: 'động từ', hanViet: 'Hợp Tác', emoji: '🤝', sentence: '大家团结合作，很快就完成了任务。', sentencePhonetic: 'Dàjiā tuánjié hézuò, hěn kuài jiù wánchéng le rènwu.', sentenceVi: 'Mọi người đoàn kết hợp tác nên rất nhanh đã hoàn thành nhiệm vụ.' },
  // Level 4: THPT
  { level: 4, lang: 'en', term: 'Perseverance', phonetic: '/ˌpɜːrsəˈvɪrəns/', meaning: 'Sự kiên trì bền bỉ', pos: 'noun', emoji: '⛰️', sentence: 'Consistent perseverance transforms difficult goals into reality.', sentenceVi: 'Sự kiên trì bền bỉ biến những mục tiêu khó thành hiện thực.' },
  { level: 4, lang: 'zh', term: '坚持不懈', phonetic: 'jiānchí bùxiè', meaning: 'Kiên trì không ngừng nghỉ', pos: 'thành ngữ', hanViet: 'Kiên Trì Bất Giải', emoji: '⛰️', sentence: '只要坚持不懈地练习，外语水平一定会提高。', sentencePhonetic: 'Zhǐyào jiānchí bùxiè de liànxí, wàiyǔ shuǐpíng yídìng huì tígāo.', sentenceVi: 'Chỉ cần kiên trì luyện tập không ngừng, trình độ ngoại ngữ nhất định sẽ tăng.' },
  { level: 4, lang: 'en', term: 'Perspective', phonetic: '/pərˈspektɪv/', meaning: 'Góc nhìn, quan điểm', pos: 'noun', emoji: '🧭', sentence: 'Reading history offers a broader perspective on modern life.', sentenceVi: 'Đọc lịch sử mang lại góc nhìn rộng mở hơn về cuộc sống hiện đại.' },
  { level: 4, lang: 'zh', term: '视角', phonetic: 'shìjiǎo', meaning: 'Góc nhìn, thị giác', pos: 'danh từ', hanViet: 'Thị Giác', emoji: '🧭', sentence: '换一个视角思考问题，往往能找到新办法。', sentencePhonetic: 'Huàn yí gè shìjiǎo sīkǎo wèntí, wǎngwǎng néng zhǎodào xīn bànfǎ.', sentenceVi: 'Đổi một góc nhìn khác để suy nghĩ thường sẽ tìm ra cách mới.' },
  // Level 5: Đại Học
  { level: 5, lang: 'en', term: 'Algorithm', phonetic: '/ˈælɡərɪðəm/', meaning: 'Thuật toán xử lý', pos: 'noun', emoji: '💻', sentence: 'This adaptive algorithm optimizes personalized study schedules.', sentenceVi: 'Thuật toán thích ứng này tối ưu hóa lịch trình học tập cá nhân.' },
  { level: 5, lang: 'zh', term: '算法', phonetic: 'suànfǎ', meaning: 'Thuật toán', pos: 'danh từ', hanViet: 'Toán Pháp', emoji: '💻', sentence: '人工智能算法正在大幅提升医疗诊断效率。', sentencePhonetic: 'Réngōng zhìnéng suànfǎ zhèngzài dàfú tíshēng yīliáo zhěnduàn xiàolǜ.', sentenceVi: 'Thuật toán trí tuệ nhân tạo đang nâng cao mạnh mẽ hiệu suất chẩn đoán y tế.' },
  { level: 5, lang: 'en', term: 'Sustainability', phonetic: '/səˌsteɪnəˈbɪləti/', meaning: 'Tính phát triển bền vững', pos: 'noun', emoji: '🌿', sentence: 'Clean energy ensures long-term economic and environmental sustainability.', sentenceVi: 'Năng lượng sạch bảo đảm sự bền vững kinh tế và môi trường dài hạn.' },
  { level: 5, lang: 'zh', term: '可持续发展', phonetic: 'kě chíxù fāzhǎn', meaning: 'Phát triển bền vững', pos: 'thuật ngữ', hanViet: 'Khả Trì Tục Phát Triển', emoji: '🌿', sentence: '绿色科技是实现经济可持续发展的重要支撑。', sentencePhonetic: 'Lǜsè kējì shì shíxiàn jīngjì kě chíxù fāzhǎn de zhòngyào zhīchēng.', sentenceVi: 'Công nghệ xanh là điểm tựa quan trọng để hiện thực hóa phát triển kinh tế bền vững.' },
  // Level 6: Thạc Sĩ
  { level: 6, lang: 'en', term: 'Empirical', phonetic: '/ɪmˈpɪrɪkəl/', meaning: 'Mang tính thực nghiệm', pos: 'adjective', emoji: '📊', sentence: 'The thesis provides empirical evidence from longitudinal field data.', sentenceVi: 'Luận văn cung cấp bằng chứng thực nghiệm từ dữ liệu khảo sát dài hạn.' },
  { level: 6, lang: 'zh', term: '实证研究', phonetic: 'shízhèng yánjiū', meaning: 'Nghiên cứu thực chứng', pos: 'học thuật', hanViet: 'Thực Chứng Nghiên Cứu', emoji: '📊', sentence: '这篇硕士论文通过实证研究验证了核心假设。', sentencePhonetic: 'Zhè piān shuòshì lùnwén tōngguò shízhèng yánjiū yànzhèng le héxīn jiǎshè.', sentenceVi: 'Luận văn thạc sĩ này đã kiểm chứng giả thuyết cốt lõi thông qua nghiên cứu thực chứng.' },
  { level: 6, lang: 'en', term: 'Synthesis', phonetic: '/ˈsɪnθəsɪs/', meaning: 'Sự tổng hợp hệ thống', pos: 'noun', emoji: '🧬', sentence: 'Critical synthesis integrates competing theories into a coherent framework.', sentenceVi: 'Tổng hợp phản biện kết nối các lý thuyết đối lập thành khung mạch lạc.' },
  { level: 6, lang: 'zh', term: '综合分析', phonetic: 'zōnghé fēnxī', meaning: 'Phân tích tổng hợp', pos: 'động-danh từ', hanViet: 'Tổng Hợp Phân Tích', emoji: '🧬', sentence: '学者们对多源数据进行了深入的综合分析。', sentencePhonetic: 'Xuézhěmen duì duōyuán shùjù jìnxíng le shēnrù de zōnghé fēnxī.', sentenceVi: 'Các học giả đã tiến hành phân tích tổng hợp chuyên sâu đối với dữ liệu đa nguồn.' },
  // Level 7: Nghiên Cứu Sinh
  { level: 7, lang: 'en', term: 'Methodology', phonetic: '/ˌmeθəˈdɑːlədʒi/', meaning: 'Phương pháp luận nghiên cứu', pos: 'noun', emoji: '🔬', sentence: 'Rigorous methodology guarantees reproducibility across independent laboratories.', sentenceVi: 'Phương pháp luận chặt chẽ bảo đảm khả năng tái lập giữa các phòng thí nghiệm độc lập.' },
  { level: 7, lang: 'zh', term: '方法论', phonetic: 'fāngfǎlùn', meaning: 'Phương pháp luận', pos: 'danh từ', hanViet: 'Phương Pháp Luận', emoji: '🔬', sentence: '跨学科研究需要构建严谨且创新性的学术方法论。', sentencePhonetic: 'Kuà xuékē yánjiū xūyào gòujiàn yánjǐn qiě chuàngxīnxìng de xuéshù fāngfǎlùn.', sentenceVi: 'Nghiên cứu liên ngành đòi hỏi xây dựng phương pháp luận học thuật nghiêm ngặt và sáng tạo.' },
  { level: 7, lang: 'en', term: 'Peer-reviewed', phonetic: '/ˈpɪər rɪˈvjuːd/', meaning: 'Được bình duyệt khoa học', pos: 'adjective', emoji: '📑', sentence: 'The doctoral candidate published three findings in peer-reviewed journals.', sentenceVi: 'Nghiên cứu sinh tiến sĩ đã công bố ba phát hiện trên tạp chí bình duyệt.' },
  { level: 7, lang: 'zh', term: '同行评审', phonetic: 'tóngháng píngshěn', meaning: 'Bình duyệt đồng cấp', pos: 'học thuật', hanViet: 'Đồng Hành Bình Thẩm', emoji: '📑', sentence: '经过严格的同行评审后，该论文正式在国际期刊发表。', sentencePhonetic: 'Jīngguò yángé de tóngháng píngshěn hòu, gāi lùnwén zhèngshì zài guójì qīkān fābiǎo.', sentenceVi: 'Sau quá trình bình duyệt đồng cấp nghiêm ngặt, bài báo chính thức được đăng trên tạp chí quốc tế.' },
  // Level 8: Tiến Sĩ
  { level: 8, lang: 'en', term: 'Epistemology', phonetic: '/ɪˌpɪstəˈmɑːlədʒi/', meaning: 'Nhận thức luận khoa học', pos: 'noun', emoji: '🎓', sentence: 'Modern epistemology examines how foundational models justify knowledge claims.', sentenceVi: 'Nhận thức luận hiện đại khảo sát cách các mô hình nền tảng biện minh cho tri thức.' },
  { level: 8, lang: 'zh', term: '认识论', phonetic: 'rènshilùn', meaning: 'Nhận thức luận', pos: 'triết học', hanViet: 'Nhận Thức Luận', emoji: '🎓', sentence: '科学认识论探讨人类如何通过理论与实验逼近客观真理。', sentencePhonetic: 'Kēxué rènshilùn tàntǎo rénlèi rúhé tōngguò lǐlùn yǔ shíyàn bījìn kèguān zhēnlǐ.', sentenceVi: 'Nhận thức luận khoa học bàn về cách nhân loại tiệm cận chân lý khách quan qua lý thuyết và thực nghiệm.' },
  { level: 8, lang: 'en', term: 'Paradigm Shift', phonetic: '/ˈpærədaɪm ʃɪft/', meaning: 'Bước chuyển hệ hình tri thức', pos: 'noun phrase', emoji: '🌌', sentence: 'Quantum computing represents a fundamental paradigm shift in information science.', sentenceVi: 'Máy tính lượng tử đại diện cho một bước chuyển hệ hình căn bản trong khoa học thông tin.' },
  { level: 8, lang: 'zh', term: '范式转移', phonetic: 'fànshì zhuǎnyí', meaning: 'Chuyển dịch hệ hình (Paradigm Shift)', pos: 'triết lý KH', hanViet: 'Phạm Thức Chuyển Di', emoji: '🌌', sentence: '深度学习引发了自然语言处理领域的重大范式转移。', sentencePhonetic: 'Shēndù xuéxí yǐnfā le zìrán yǔyán chǔlǐ lǐngyù de zhòngdà fànshì zhuǎnyí.', sentenceVi: 'Học sâu đã khởi phát bước chuyển hệ hình trọng đại trong lĩnh vực xử lý ngôn ngữ tự nhiên.' }
];

const EXERCISE_MODES_SEQ = ['mcq', 'translate', 'scramble', 'vi_to_build', 'write_hanzi', 'image_guess'];
const EN_MODES_SEQ = ['mcq', 'translate', 'scramble', 'vi_to_build', 'image_guess'];

function hashCode(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i += 1) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

const GENERIC_FALLBACK_EMOJIS = new Set(['📘', '🏮', '✨', '📝', '🎓', '💭', '💬']);

export function hasAuthenticVisual(item) {
  if (!item) return false;
  if (item.colorHex) return true;
  if (item.icon3dUrl) return true;
  const e = String(item.emoji || '').trim();
  return Boolean(e && !GENERIC_FALLBACK_EMOJIS.has(e));
}

function normalizePosLabel(pos, lang) {
  const raw = String(pos || '').trim();
  if (!raw) return lang === 'zh' ? 'Từ vựng (词汇)' : 'Từ vựng';
  const low = raw.toLowerCase();
  const map = {
    noun: 'Danh từ',
    verb: 'Động từ',
    adjective: 'Tính từ',
    adverb: 'Trạng từ',
    'noun phrase': 'Cụm danh từ',
    word: 'Từ vựng',
    academic: 'Thuật ngữ học thuật',
    'danh từ': lang === 'zh' ? 'Danh từ (名词)' : 'Danh từ',
    'động từ': lang === 'zh' ? 'Động từ (动词)' : 'Động từ',
    'tính từ': lang === 'zh' ? 'Tính từ (形容词)' : 'Tính từ',
    'động-danh từ': 'Động – Danh từ (动/名)',
    'học thuật': 'Thuật ngữ học thuật (学术)',
    'triết học': 'Thuật ngữ triết học (哲学)',
    'triết lý kh': 'Triết lý khoa học (科学哲学)',
    'khẩu ngữ': 'Cụm khẩu ngữ (口语)'
  };
  return map[low] || raw;
}

function mapDictEnTier(w) {
  const lv = String(w.level || 'L1').toUpperCase();
  const unit = Number(w.unit) || 1;
  const len = String(w.word || '').trim().length;
  if (lv === 'L1') return 1;
  if (lv === 'COLOR') return unit <= 3 ? 1 : unit <= 6 ? 2 : 3;
  if (lv === 'NUM') return unit <= 3 ? 1 : unit <= 6 ? 3 : 4;
  if (lv === 'L2') return 2;
  if (lv === 'BIO') return unit <= 4 ? 2 : 3;
  if (lv === 'L3') return 3;
  if (lv === 'L4') return 4;
  if (lv === 'L5') return len >= 10 || String(w.type) === 'Cụm từ' ? 6 : 5;
  if (lv === 'ENC') return unit <= 5 ? 4 : unit <= 11 ? 6 : unit <= 15 ? 7 : 8;
  if (lv === 'L6') return len >= 11 || String(w.type) === 'Cụm từ' ? 8 : 7;
  return 4;
}

function mapDictZhTier(w) {
  const band = Number(w.hsk30Band) || Number(w.hsk) || Number(w.hskLevel) || 1;
  const hsk = Math.max(1, Math.min(9, band));
  if (hsk <= 1) return 1;
  if (hsk === 2) return 2;
  if (hsk === 3) return 3;
  if (hsk === 4) return 4;
  if (hsk === 5) return 5;
  if (hsk === 6) return 6;
  if (hsk <= 8) return 7;
  return 8;
}

function isWriteEligible(item) {
  if (!item?.term) return false;
  if (item.lang === 'zh') {
    const clean = String(item.term).trim();
    const chars = Array.from(clean);
    return chars.length >= 1 && chars.length <= 6 && !/[A-Za-z0-9()\s\-/]/.test(clean);
  }
  const clean = String(item.term).trim();
  return clean.length >= 2 && clean.length <= 14 && /^[A-Za-z\s-]+$/.test(clean);
}

function normalizeAnchorItem(a, idx) {
  const emoji = String(a.emoji || '🎓').trim();
  const icon3dUrl =
    a.lang === 'en'
      ? getVocabIconUrl({ word: a.term }, a.term) || getFluent3DEmojiUrl(emoji) || ''
      : getFluent3DEmojiUrl(emoji) || '';
  const viPh = a.lang === 'zh'
    ? convertPinyinSentenceToVi(a.phonetic || '', { hanziContext: a.term || '' })
    : '';
  const sentViPh = a.lang === 'zh' && a.sentencePhonetic
    ? convertPinyinSentenceToVi(a.sentencePhonetic, { hanziContext: a.sentence || '' })
    : '';
  return {
    uid: `acad_anchor:${a.lang}:${a.level}:${idx}`,
    lang: a.lang,
    tier: a.level,
    term: a.term,
    phonetic: a.phonetic || '',
    subPhonetic: viPh || a.hanViet || '',
    viPhonetic: viPh,
    meaning: a.meaning,
    pos: normalizePosLabel(a.pos, a.lang),
    topic: `Cấp ${a.level} • ${ACADEMIC_LEVEL_LADDER[a.level - 1]?.name || ''}`,
    sentence: a.sentence,
    sentencePhonetic: a.sentencePhonetic || '',
    sentenceViPhonetic: sentViPh,
    sentenceVi: a.sentenceVi,
    emoji,
    icon3dUrl,
    colorHex: String(a.colorHex || a.hex || '').trim(),
    strokes: Array.from(a.term || '').length,
    radical: '',
    hanViet: a.hanViet || '',
    wordBreakdown: null,
    raw: a
  };
}

function normalizeDictEn(w, idx) {
  const term = String(w.word || '').trim();
  const meaning = String(w.meaning || '').trim();
  if (!term || !meaning) return null;
  const tier = mapDictEnTier(w);
  const emoji = String(w.image || w.emoji || '📘').trim();
  const colorHex = String(w.hex || w.colorHex || '').trim();
  const icon3dUrl = String(
    w.icon3dUrl || getVocabIconUrl(w, term) || getFluent3DEmojiUrl(emoji) || ''
  ).trim();
  return {
    uid: String(w.id || `acad_en:${term.toLowerCase()}:${idx}`),
    lang: 'en',
    tier,
    term,
    phonetic: String(w.ipa || '').trim(),
    subPhonetic: String(w.vietnamesePhonetic || '').trim(),
    meaning,
    pos: normalizePosLabel(w.type || w.pos, 'en'),
    topic: String(w.category || w.topic || `Cấp ${w.level || tier}`).trim(),
    sentence: String(w.example || `${term} plays an important role in this lesson.`).trim(),
    sentencePhonetic: String(w.ipa || '').trim(),
    sentenceVi: String(w.exampleVi || `${term} (${meaning}) đóng vai trò quan trọng trong bài học này.`).trim(),
    emoji,
    icon3dUrl,
    colorHex,
    strokes: term.length,
    radical: '',
    hanViet: '',
    wordBreakdown: null,
    raw: w
  };
}

function normalizeDictZh(w, idx) {
  const term = String(
    w.hanziClean || String(w.hanzi || '').split('/')[0].replace(/\s*\([^)]*\)/g, '')
  ).trim();
  const meaning = String(w.meaning || '').trim();
  if (!term || !meaning) return null;
  const hsk = Math.max(1, Math.min(9, Number(w.hsk) || Number(w.hskLevel) || 1));
  const tier = mapDictZhTier(w);
  const emoji = String(w.emoji || '🏮').trim();
  const colorHex = String(w.hexColor || w.hex || '').trim();
  const icon3dUrl = String(w.icon3dUrl || getFluent3DEmojiUrl(emoji) || '').trim();
  const sentence = String(w.exampleZh || w.example || '').trim();
  if (!sentence) return null;
  const viPh = w.viPhonetic || convertPinyinSentenceToVi(w.pinyin || '', { hanziContext: term });
  const sentPy = String(w.examplePinyin || '').trim();
  const sentViPh = w.exampleViPhonetic || (sentPy ? convertPinyinSentenceToVi(sentPy, { hanziContext: sentence }) : '');
  return {
    uid: String(w.id || `acad_zh:${term}:${idx}`),
    lang: 'zh',
    tier,
    term,
    phonetic: String(w.pinyin || '').trim(),
    subPhonetic: viPh || String(w.hanViet || '').trim(),
    viPhonetic: viPh,
    meaning,
    pos: String(w.pos || 'Danh từ (名词)').trim(),
    topic: String(w.topic || `HSK ${hsk}`).trim(),
    sentence,
    sentencePhonetic: sentPy,
    sentenceViPhonetic: sentViPh,
    sentenceVi: String(w.exampleVi || `${term}: ${meaning}`).trim(),
    emoji,
    icon3dUrl,
    colorHex,
    strokes: Number(w.strokes) || Array.from(term).length,
    radical: String(w.radical || '').trim(),
    hanViet: String(w.hanViet || '').trim(),
    wordBreakdown: w.wordBreakdown || null,
    raw: w
  };
}

let cachedCatalog2000 = null;

/**
 * Builds the exact 2,000-slot Bilingual Academic Catalog (250 × 8 tiers):
 * - Guarantees 125 English + 125 Chinese curated/dictionary exercises per tier
 * - Zero duplicate exerciseId across all 2,000 slots
 */
export function buildAcademic2000Catalog() {
  if (cachedCatalog2000) return cachedCatalog2000;

  const anchorEn = [];
  const anchorZh = [];
  CURATED_ACADEMIC_ANCHORS.forEach((a, i) => {
    const norm = normalizeAnchorItem(a, i);
    if (norm.lang === 'en') anchorEn.push(norm);
    else anchorZh.push(norm);
  });

  const dictEn = [];
  const seenEnTerms = new Set(anchorEn.map((x) => x.term.toLowerCase()));
  (VOCABULARY_DATABASE || []).forEach((w, i) => {
    const n = normalizeDictEn(w, i);
    if (n && !seenEnTerms.has(n.term.toLowerCase())) {
      seenEnTerms.add(n.term.toLowerCase());
      dictEn.push(n);
    }
  });

  const dictZh = [];
  const seenZhTerms = new Set(anchorZh.map((x) => x.term));
  (CHINESE_DICTIONARY_DATABASE || []).forEach((w, i) => {
    const n = normalizeDictZh(w, i);
    if (n && !seenZhTerms.has(n.term)) {
      seenZhTerms.add(n.term);
      dictZh.push(n);
    }
  });

  // Sort deterministically by tier & length so lower academic tiers get shorter/core words
  // and higher tiers (Đại Học -> Tiến Sĩ) get richer, longer, multi-syllable/HSK6-9 words.
  dictEn.sort((a, b) => a.tier - b.tier || a.term.length - b.term.length || hashCode(a.uid) - hashCode(b.uid));
  dictZh.sort((a, b) => a.tier - b.tier || Array.from(a.term).length - Array.from(b.term).length || hashCode(a.uid) - hashCode(b.uid));

  const perLangPerTier = ACADEMIC_2000_PER_TIER / 2; // 125 EN + 125 ZH = 250 / tier
  const entries = [];
  const usedEnUids = new Set();
  const usedZhUids = new Set();

  const pickByTier = (pool, usedSet, level, need) => {
    const picked = [];
    const tiers = [0, 1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 7, -7];
    for (const delta of tiers) {
      if (picked.length >= need) break;
      const targetT = level + delta;
      if (targetT < 1 || targetT > 8) continue;
      for (const candidate of pool) {
        if (picked.length >= need) break;
        if (candidate.tier === targetT && !usedSet.has(candidate.uid)) {
          usedSet.add(candidate.uid);
          picked.push({ ...candidate, tier: level });
        }
      }
    }
    for (const candidate of pool) {
      if (picked.length >= need) break;
      if (!usedSet.has(candidate.uid)) {
        usedSet.add(candidate.uid);
        picked.push({ ...candidate, tier: level });
      }
    }
    return picked;
  };

  const resolveSafeMode = (item, seq, idxOffset) => {
    const len = seq.length;
    for (let step = 0; step < len; step += 1) {
      const m = seq[(idxOffset + step) % len];
      if (m === 'image_guess' && !hasAuthenticVisual(item)) continue;
      if (m === 'write_hanzi' && !isWriteEligible(item)) continue;
      return m;
    }
    return 'mcq';
  };

  for (let level = 1; level <= 8; level += 1) {
    const levelMeta = ACADEMIC_LEVEL_LADDER[level - 1];
    const lvlAnchorsEn = anchorEn.filter((x) => x.tier === level);
    const lvlAnchorsZh = anchorZh.filter((x) => x.tier === level);

    const tierEnItems = [
      ...lvlAnchorsEn,
      ...pickByTier(dictEn, usedEnUids, level, Math.max(0, perLangPerTier - lvlAnchorsEn.length))
    ];

    const tierZhItems = [
      ...lvlAnchorsZh,
      ...pickByTier(dictZh, usedZhUids, level, Math.max(0, perLangPerTier - lvlAnchorsZh.length))
    ];

    // Interleave EN and ZH symmetrically (250 items per tier)
    for (let i = 0; i < perLangPerTier; i += 1) {
      const enItem = tierEnItems[i];
      const enMode = resolveSafeMode(enItem, EN_MODES_SEQ, level + i);
      entries.push({
        globalIdx: entries.length,
        academicLevel: level,
        academicMeta: levelMeta,
        slotInTier: i * 2,
        lang: 'en',
        mode: enMode,
        variant: (level + i) % 3,
        exerciseId: `acad2000:L${level}:en:${i}:${enMode}`,
        item: enItem
      });

      const zhItem = tierZhItems[i];
      const zhMode = resolveSafeMode(zhItem, EXERCISE_MODES_SEQ, level + i);
      entries.push({
        globalIdx: entries.length,
        academicLevel: level,
        academicMeta: levelMeta,
        slotInTier: i * 2 + 1,
        lang: 'zh',
        mode: zhMode,
        variant: (level + i + 1) % 3,
        exerciseId: `acad2000:L${level}:zh:${i}:${zhMode}`,
        item: zhItem
      });
    }
  }

  cachedCatalog2000 = entries;
  return entries;
}

export function getAcademic2000Summary(seenIds = []) {
  const seenSet = new Set(Array.isArray(seenIds) ? seenIds : []);
  const catalog = buildAcademic2000Catalog();
  const byTier = ACADEMIC_LEVEL_LADDER.map((lvl) => {
    const items = catalog.filter((c) => c.academicLevel === lvl.level);
    const doneCount = items.filter((c) => seenSet.has(c.exerciseId)).length;
    return {
      ...lvl,
      total: items.length,
      doneCount,
      pct: items.length ? Math.round((doneCount / items.length) * 100) : 0
    };
  });
  return {
    total: catalog.length,
    doneTotal: byTier.reduce((s, t) => s + t.doneCount, 0),
    byTier
  };
}
