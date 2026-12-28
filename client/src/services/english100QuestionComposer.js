/**
 * english100QuestionComposer.js — High-Detail 100-Unique-Question Generator Bank
 * for ALL 1,500 International English Exams (500 IELTS + 500 TOEIC/Topic + 500 VSTEP).
 *
 * Guarantees EVERY single English exam contains EXACT 100 UNIQUE, NON-DUPLICATE QUESTIONS
 * structured by official section proportions with real photography, charts, printed documents,
 * multi-accent UK/US/AU/IE audio scripts, detailed Vietnamese explanations & IPA vocabulary!
 */

import { VOCABULARY_DATABASE } from '../constants/kidsVocabularyDatabase.js';
import { UNIVERSAL_EN_ACADEMIC_PACKS } from '../constants/universal2000EnAcademic.js';
import { UNIVERSAL_EN_DAILY_PACKS } from '../constants/universal2000EnDaily.js';
import {
  OFFICIAL_TOEIC_PART2_ITEMS,
  OFFICIAL_IELTS_LISTENING_ITEMS,
  OFFICIAL_TOEIC_PART7_ITEMS,
  OFFICIAL_VSTEP_READING_ITEMS,
  OFFICIAL_ETS_PART5_EXTRA
} from './officialExamAuthenticBank.js';
import { buildOfficialEnglishSectionTimers } from '../constants/englishExamsBlueprint.js';
import { assignUniqueVisualsToExam } from './examUniqueVisualEngine.js';
import { auditAndDeduplicateExam } from './examUniquenessGuard.js';

export const ENGLISH_TARGET_QUESTIONS = 100;

const VI_DIACRITIC_RE = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const cleanEnLoans = (s) => String(s || '').replace(/(cafés?|résumés?|naïve|fiancés?|entrée|façade)/gi, '');
const hasVietnamese = (s) => VI_DIACRITIC_RE.test(cleanEnLoans(s));

let UNIVERSAL_EN_FLAT_CACHE = null;
function getUniversalEnFlatPool() {
  if (UNIVERSAL_EN_FLAT_CACHE) return UNIVERSAL_EN_FLAT_CACHE;
  const academic = [];
  const daily = [];
  const flattenPacks = (packs, register, out) => {
    for (const pack of packs) {
      const items = Array.isArray(pack?.items) ? pack.items : [];
      for (let i = 0; i < items.length; i += 1) {
        const it = items[i];
        const [chunked, target, dists, viTranslation, targetMeaning, ipa, _writeWord, microNote] = it || [];
        if (!chunked || !target || !Array.isArray(dists) || dists.length !== 3) continue;
        const fullSentence = String(chunked).replace(/\|/g, ' ').replace(/\s{2,}/g, ' ').trim();
        if (!fullSentence.includes(target)) continue;
        const allOpts = [target, ...dists];
        if (allOpts.some((o) => !o || hasVietnamese(o))) continue;
        out.push({
          key: `${pack.patternId}-${i}`,
          register,
          patternName: pack.name || 'Academic Grammar & Lexis',
          formula: pack.formula || '',
          cefr: pack.cefr || 'B2–C1',
          topic: pack.topic || '',
          fullSentence,
          target,
          dists,
          viTranslation: viTranslation || '',
          targetMeaning: targetMeaning || '',
          ipa: ipa || '',
          microNote: microNote || ''
        });
      }
    }
  };
  flattenPacks(UNIVERSAL_EN_ACADEMIC_PACKS, 'academic', academic);
  flattenPacks(UNIVERSAL_EN_DAILY_PACKS, 'daily', daily);
  UNIVERSAL_EN_FLAT_CACHE = { academic, daily, all: [...academic, ...daily] };
  return UNIVERSAL_EN_FLAT_CACHE;
}

function rotatedSlice(arr, offset, count) {
  const n = arr.length;
  if (n === 0 || count <= 0) return [];
  const start = ((offset % n) + n) % n;
  const out = [];
  const take = Math.min(count, n);
  for (let i = 0; i < take; i += 1) {
    out.push(arr[(start + i) % n]);
  }
  return out;
}

function pickManyUnique(rng, arr, count) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out.slice(0, Math.min(count, out.length));
}

function shuffleArrayRng(rng, arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function shuffleWithCorrect(rng, options, correctIdx) {
  const tagged = options.map((opt, idx) => ({ opt, isCorrect: idx === correctIdx }));
  for (let i = tagged.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [tagged[i], tagged[j]] = [tagged[j], tagged[i]];
  }
  return {
    options: tagged.map((t, i) => ({ ...t.opt, id: String.fromCharCode(65 + i) })),
    correctIndex: tagged.findIndex((t) => t.isCorrect)
  };
}

// =========================================================================
// CURATED AUTHENTIC INTERNATIONAL EXAM BANKS (Listening, Grammar, Academic Collocations, Speaking)
// =========================================================================

export const EXTRA_ENGLISH_LISTENING_ITEMS = [
  {
    accent: 'UK',
    sceneKey: 'cafe',
    audioTurns: [
      { speaker: 'Customer', gender: 'female', accent: 'UK', text: 'Excuse me, do you still serve the oat-milk flat white after four o’clock?' },
      { speaker: 'Barista', gender: 'male', accent: 'UK', text: 'Yes, we serve espresso drinks until closing at six, though the kitchen stops baking hot pastries at three thirty.' }
    ],
    promptEn: 'Until what time can customers order espresso beverages at the café?',
    options: [{ text: '6:00 p.m.' }, { text: '3:30 p.m.' }, { text: '4:00 p.m.' }, { text: '5:15 p.m.' }],
    correctIndex: 0,
    explanation: 'Nhân viên pha chế nói rõ đồ uống espresso phục vụ đến lúc đóng cửa 6 giờ tối ("until closing at six"), còn 3:30 là giờ ngừng nướng bánh nóng.'
  },
  {
    accent: 'US',
    sceneKey: 'hospital',
    audioTurns: [
      { speaker: 'Receptionist', gender: 'female', accent: 'US', text: 'Westbrook Dental Clinic. Just a reminder that Dr. Patel has moved your check-up from 10:15 to 11:00 a.m. tomorrow.' },
      { speaker: 'Patient', gender: 'male', accent: 'US', text: 'Thanks for calling. That actually works better because my morning staff meeting runs until ten thirty.' }
    ],
    promptEn: 'What time is the patient’s rescheduled dental appointment?',
    options: [{ text: '11:00 a.m.' }, { text: '10:15 a.m.' }, { text: '10:30 a.m.' }, { text: '2:00 p.m.' }],
    correctIndex: 0,
    explanation: 'Lễ tân thông báo dời lịch từ 10:15 sang 11:00 sáng mai ("moved your check-up from 10:15 to 11:00 a.m.").'
  },
  {
    accent: 'AU',
    sceneKey: 'train',
    audioTurns: [
      { speaker: 'Announcer', gender: 'female', accent: 'AU', text: 'Passengers travelling on the 14:20 express to Melbourne: please note this service will depart from Platform 7 instead of Platform 4 due to routine track inspection.' }
    ],
    promptEn: 'Where should passengers board the 14:20 express service to Melbourne?',
    options: [{ text: 'Platform 7' }, { text: 'Platform 4' }, { text: 'Platform 2' }, { text: 'Platform 14' }],
    correctIndex: 0,
    explanation: 'Thông báo đổi từ sân ga số 4 sang sân ga số 7 ("depart from Platform 7 instead of Platform 4").'
  },
  {
    accent: 'UK',
    sceneKey: 'library',
    audioTurns: [
      { speaker: 'Student', gender: 'male', accent: 'UK', text: 'Hi, I returned two history books via the night drop-box on Sunday, yet my account still shows an overdue fine.' },
      { speaker: 'Librarian', gender: 'female', accent: 'UK', text: 'Don’t worry—items placed in the weekend drop-box aren’t scanned until Monday afternoon. Let me clear that charge right away.' }
    ],
    promptEn: 'Why did the student’s account still show an overdue fine?',
    options: [
      { text: 'Weekend drop-box returns are only scanned on Monday afternoon' },
      { text: 'The student returned the wrong history textbook' },
      { text: 'The library closed the night drop-box permanently' },
      { text: 'The fine was charged for damaged cover pages' }
    ],
    correctIndex: 0,
    explanation: 'Thủ thư giải thích sách trả vào hộp cuối tuần đến chiều Thứ Hai mới được quét mã ("aren\'t scanned until Monday afternoon").'
  },
  {
    accent: 'US',
    sceneKey: 'warehouse',
    audioTurns: [
      { speaker: 'Supervisor', gender: 'male', accent: 'US', text: 'Before loading pallets onto Truck 19, double-check that every cold-chain crate has an active temperature sensor.' },
      { speaker: 'Technician', gender: 'female', accent: 'US', text: 'Two sensors showed low battery, so I swapped them out ten minutes ago—we’re cleared to load.' }
    ],
    promptEn: 'What problem did the technician already resolve?',
    options: [
      { text: 'Replacing two temperature sensors that had low batteries' },
      { text: 'Repairing a flat tire on Truck 19' },
      { text: 'Reprinting missing customs forms' },
      { text: 'Relocating pallets to another warehouse' }
    ],
    correctIndex: 0,
    explanation: 'Kỹ thuật viên đã thay 2 cảm biến nhiệt độ sắp hết pin cách đây 10 phút ("Two sensors showed low battery, so I swapped them out").'
  },
  {
    accent: 'UK',
    sceneKey: 'market',
    audioTurns: [
      { speaker: 'Shopper', gender: 'female', accent: 'UK', text: 'Are these organic Fuji apples locally grown or imported?' },
      { speaker: 'Vendor', gender: 'male', accent: 'UK', text: 'The red baskets on the left come from Kent orchards, while the boxed pears on the right are flown in from Spain.' }
    ],
    promptEn: 'Where do the organic apples in the red baskets come from?',
    options: [{ text: 'Orchards in Kent' }, { text: 'Farms in Spain' }, { text: 'Greenhouses in Scotland' }, { text: 'An overseas wholesale port' }],
    correctIndex: 0,
    explanation: 'Người bán nói rõ giỏ táo đỏ bên trái lấy từ vườn cây ăn quả ở Kent ("come from Kent orchards"), còn lê đóng hộp mới nhập từ Tây Ban Nha.'
  },
  {
    accent: 'US',
    sceneKey: 'office',
    audioTurns: [
      { speaker: 'Manager', gender: 'female', accent: 'US', text: 'Our cybersecurity briefing starts in ten minutes. Did IT confirm the remote link works for our Tokyo colleagues?' },
      { speaker: 'Analyst', gender: 'male', accent: 'US', text: 'Yes, we ran a live audio test at nine, and they’re already waiting in the virtual lobby.' }
    ],
    promptEn: 'How did the analyst verify readiness for the Tokyo team?',
    options: [
      { text: 'By conducting a live audio test at nine o’clock' },
      { text: 'By emailing a recorded video after the session' },
      { text: 'By flying an IT specialist to Tokyo overnight' },
      { text: 'By cancelling the virtual lobby link' }
    ],
    correctIndex: 0,
    explanation: 'Chuyên viên đã kiểm tra âm thanh trực tiếp lúc 9 giờ ("ran a live audio test at nine") và nhóm Tokyo đã có mặt ở phòng chờ trực tuyến.'
  },
  {
    accent: 'AU',
    sceneKey: 'mountain',
    audioTurns: [
      { speaker: 'Ranger', gender: 'male', accent: 'AU', text: 'Welcome to Blue Ridge National Park. The Summit Loop trail is open today, though hikers should carry at least two litres of water because the refill station at Mile Three is undergoing maintenance.' }
    ],
    promptEn: 'Why are hikers advised to bring extra drinking water?',
    options: [
      { text: 'The water refill station at Mile Three is under maintenance' },
      { text: 'The Summit Loop trail is closed until next week' },
      { text: 'Park shops no longer sell reusable bottles' },
      { text: 'Temperatures are expected to drop below freezing' }
    ],
    correctIndex: 0,
    explanation: 'Kiểm lâm cảnh báo trạm tiếp nước ở cột mốc dặm số 3 đang bảo trì ("undergoing maintenance").'
  },
  {
    accent: 'UK',
    sceneKey: 'shop',
    audioTurns: [
      { speaker: 'Clerk', gender: 'female', accent: 'UK', text: 'Good afternoon! If you’re exchanging that wool coat for a smaller size, we can process it immediately without a receipt as long as the price tag is still attached.' },
      { speaker: 'Shopper', gender: 'male', accent: 'UK', text: 'Brilliant—the tag is intact, and I’d love to try the medium in navy blue.' }
    ],
    promptEn: 'What requirement must be met to exchange the coat without a receipt?',
    options: [
      { text: 'The original price tag must still be attached' },
      { text: 'The customer must pay a 15% restocking fee' },
      { text: 'The exchange must happen on the exact day of purchase' },
      { text: 'The shopper must apply for a store credit card' }
    ],
    correctIndex: 0,
    explanation: 'Nhân viên nêu điều kiện: "as long as the price tag is still attached" (miễn là tem giá vẫn còn nguyên).'
  },
  {
    accent: 'US',
    sceneKey: 'kitchen',
    audioTurns: [
      { speaker: 'Chef', gender: 'male', accent: 'US', text: 'For tonight’s tasting menu, remember that Table 8 has a severe peanut allergy—prepare their vegetable broth in a separate sanitized pan.' },
      { speaker: 'Sous-chef', gender: 'female', accent: 'US', text: 'Understood, I’ve already marked their ticket in red and set aside clean utensils.' }
    ],
    promptEn: 'Why must the kitchen use a separate sanitized pan for Table 8?',
    options: [
      { text: 'A guest at that table has a severe peanut allergy' },
      { text: 'They requested an extra-spicy seafood soup' },
      { text: 'The main stove ran out of gas' },
      { text: 'The tasting menu was cancelled for the evening' }
    ],
    correctIndex: 0,
    explanation: 'Bếp trưởng nhắc bàn số 8 bị dị ứng đậu phộng nghiêm trọng ("severe peanut allergy") nên phải nấu riêng dụng cụ sạch.'
  }
];

export const ADVANCED_GRAMMAR_AND_LEXIS_BANK = [
  { p: 'Not only _______ the research grant ahead of schedule, but the laboratory also published two open-source datasets.', opts: ['did the team secure', 'the team secured', 'secured the team', 'was the team secure'], c: 0, exp: 'Đảo ngữ với "Not only" đứng đầu câu: Not only + trợ động từ (did) + S + V nguyên mẫu.' },
  { p: 'The committee insisted that every applicant _______ an original portfolio prior to the final interview.', opts: ['submit', 'submits', 'submitted', 'submitting'], c: 0, exp: 'Thức giả định (Subjunctive Mood) sau "insist that": S + V nguyên mẫu không chia (submit).' },
  { p: '_______ by rising urban temperatures, city planners are expanding shaded pedestrian corridors.', opts: ['Prompted', 'Prompting', 'To prompting', 'Having prompt'], c: 0, exp: 'Rút gọn mệnh đề phân từ mang nghĩa bị động ("Because they were prompted by...") → V3/ed (Prompted).' },
  { p: 'Scarcely had the keynote speaker finished her remarks _______ the audience erupted into sustained applause.', opts: ['when', 'than', 'then', 'while'], c: 0, exp: 'Cấu trúc đảo ngữ cố định: Scarcely / Hardly + had + S + V3 + WHEN + S + V2 (No sooner đi với THAN).' },
  { p: 'The number of postgraduate scholars enrolling in renewable engineering _______ risen sharply since 2021.', opts: ['has', 'have', 'were', 'are'], c: 0, exp: '"The number of + N số nhiều" luôn đi với động từ SỐ ÍT ("has"); còn "A number of + N số nhiều" mới dùng số nhiều.' },
  { p: 'Consumers are increasingly reluctant to buy electronics _______ repair costs exceed half the retail price.', opts: ['whose', 'which', 'whom', 'that'], c: 0, exp: 'Đại từ quan hệ chỉ sự sở hữu đứng trước danh từ "repair costs" → "whose" (chi phí sửa chữa của chúng).' },
  { p: 'Were the municipality _______ congestion pricing downtown, peak-hour bus speeds would improve substantially.', opts: ['to introduce', 'introducing', 'introduced', 'introduce'], c: 0, exp: 'Đảo ngữ câu điều kiện loại 2 chuẩn C1: Were + S + to V, S + would + V.' },
  { p: 'She looks forward to _______ with international researchers at next month’s Geneva symposium.', opts: ['collaborating', 'collaborate', 'collaborated', 'collaboration'], c: 0, exp: '"look forward to" có "to" là giới từ → theo sau bắt buộc là V-ing ("collaborating").' },
  { p: 'The quarterly report offers a thorough, _______ concise, assessment of regional freight bottlenecks.', opts: ['albeit', 'despite', 'because', 'unless'], c: 0, exp: 'Liên từ học thuật "albeit" (= although it is) đứng trực tiếp trước tính từ ("albeit concise" = tuy súc tích).' },
  { p: 'By the time the ferry reaches the outer island, the coastal fog _______ completely.', opts: ['will have lifted', 'lifts', 'is lifting', 'has lifted'], c: 0, exp: '"By the time + Hiện tại đơn" diễn tả hành động hoàn tất trước một mốc tương lai → Tương lai hoàn thành ("will have lifted").' },
  { p: 'It is imperative that public hospitals _______ sufficient backup generators before the storm season.', opts: ['maintain', 'maintains', 'maintained', 'maintaining'], c: 0, exp: 'Cấu trúc giả định "It is imperative that + S + V nguyên mẫu" → "maintain".' },
  { p: 'The archival manuscript is believed _______ during the late fourteenth century by Venetian scribes.', opts: ['to have been composed', 'to compose', 'composing', 'having composed'], c: 0, exp: 'Bị động tường thuật chỉ sự việc xảy ra TRƯỚC hiện tại: be believed + to have been + V3/ed.' },
  { p: 'Select the best academic synonym for "mitigate" in: "Coastal wetlands help mitigate storm surges."', opts: ['alleviate and reduce', 'intensify dramatically', 'postpone indefinitely', 'document formally'], c: 0, exp: '"mitigate" (giảm nhẹ tác động tiêu cực) đồng nghĩa chuẩn học thuật với "alleviate / reduce".' },
  { p: 'Which word correctly completes the business collocation: "to _______ strict compliance with safety protocols"?', opts: ['ensure', 'make', 'do', 'say'], c: 0, exp: 'Collocation chuẩn TOEIC/IELTS: "ensure compliance with" (đảm bảo tuân thủ nghiêm ngặt).' },
  { p: 'Choose the exact confusable word: "The airline offered _______ lounge access to passengers delayed over three hours."', opts: ['complimentary', 'complementary', 'complimented', 'complement'], c: 0, exp: '"complimentary" = miễn phí (ưu đãi); "complementary" = bổ sung hoàn thiện cho nhau.' },
  { p: 'Choose the exact confusable word: "Hybrid vehicles are far more _______ on urban commutes than heavy SUVs."', opts: ['economical', 'economic', 'economy', 'economics'], c: 0, exp: '"economical" = tiết kiệm (nhiên liệu/chi phí); "economic" = thuộc về nền kinh tế.' },
  { p: '_______ the substantial upfront outlay, solar microgrids pay for themselves within six years.', opts: ['Notwithstanding', 'Although', 'Whereas', 'Even if'], c: 0, exp: '"Notwithstanding" (= Despite) là giới từ trang trọng đứng trước cụm danh từ ("the substantial upfront outlay").' },
  { p: 'Rarely _______ such unanimous agreement among delegates from competing industrial sectors.', opts: ['have observers witnessed', 'observers have witnessed', 'witnessed observers', 'did observers witnessed'], c: 0, exp: 'Đảo ngữ với trạng từ phủ định "Rarely" đầu câu: Rarely + have + S + V3.' },
  { p: 'The exhibition was praised for its _______ curation, blending rare artefacts with interactive audio guides.', opts: ['meticulous', 'meticulously', 'meticulousness', 'meticle'], c: 0, exp: 'Trước danh từ "curation" cần tính từ "meticulous" (tỉ mỉ, chu đáo).' },
  { p: 'If the software patch had been tested more rigorously, the billing outage _______ prevented.', opts: ['could have been', 'could prevent', 'would be', 'had been'], c: 0, exp: 'Câu điều kiện loại 3 thể bị động: If + S + had been V3, S + could/would have been + V3.' },
  { p: 'The charity aims to _______ disparities in rural broadband access over the next five years.', opts: ['bridge', 'build', 'climb', 'draw'], c: 0, exp: 'Collocation Band 8.0: "bridge disparities / bridge the gap" (thu hẹp khoảng cách chênh lệch).' },
  { p: 'Employees must refrain _______ disclosing confidential client metrics on public social networks.', opts: ['from', 'of', 'to', 'against'], c: 0, exp: 'Cụm động từ cố định: "refrain from + V-ing" (kiềm chế, tránh làm điều gì).' },
  { p: 'No sooner had the press release gone live _______ inquiries poured in from international investors.', opts: ['than', 'when', 'that', 'as'], c: 0, exp: 'Cấu trúc đảo ngữ cố định: "No sooner + had + S + V3 + THAN + S + V2".' },
  { p: 'The newly appointed chief architect is renowned _______ her minimalist timber bridges.', opts: ['for', 'with', 'at', 'by'], c: 0, exp: 'Tính từ đi với giới từ cố định: "be renowned for" (nổi tiếng nhờ vào).' },
  { p: 'Little _______ that the small pilot survey would reshape national transport legislation.', opts: ['did the researchers realise', 'the researchers realised', 'realised the researchers', 'were the researchers realise'], c: 0, exp: 'Đảo ngữ với "Little" mang nghĩa phủ định ở đầu câu: Little + did + S + V nguyên mẫu.' },
  { p: 'In academic writing, which connector introduces a concession followed by a contrasting main clause?', opts: ['While', 'Therefore', 'Consequently', 'Moreover'], c: 0, exp: '"While" đứng đầu câu học thuật giới thiệu mệnh đề nhượng bộ ("Mặc dù... nhưng...").' },
  { p: 'The pharmaceutical firm withdrew the batch voluntarily _______ traces of contamination were detected.', opts: ['once', 'despite', 'during', 'unless'], c: 0, exp: '"once" (= as soon as) nối mệnh đề thời gian: ngay khi phát hiện dấu vết nhiễm tạp.' },
  { p: 'Only after reviewing all three independent audits _______ to authorise the merger.', opts: ['did the board agree', 'the board agreed', 'agreed the board', 'was the board agree'], c: 0, exp: '"Only after + cụm/mệnh đề" ở đầu câu kích hoạt đảo ngữ ở mệnh đề chính ("did the board agree").' },
  { p: 'The museum director emphasized that preserving oral histories is _______ vital as restoring monuments.', opts: ['just as', 'more than', 'so much', 'equally than'], c: 0, exp: 'So sánh ngang bằng nhấn mạnh: "just as + adj + as".' },
  { p: 'Which phrase best paraphrases "a sharp upward trajectory" in IELTS Writing Task 1?', opts: ['a steep rise', 'a gradual decline', 'a flat plateau', 'minor fluctuations'], c: 0, exp: '"a sharp upward trajectory" = quỹ đạo tăng mạnh = "a steep rise".' }
];

const EXTRA_SPEAKING_QUESTIONS = [
  {
    part: 'SPEAKING PART 1 · Everyday Routine & Study',
    promptEn: 'Do you prefer studying or working in a quiet library or in a lively café? Why?',
    sampleAnswer: 'I strongly prefer a quiet university library when I need deep concentration, because seeing others focused keeps me disciplined. However, for creative brainstorming or casual reading, the gentle background hum of a neighbourhood café feels refreshing.',
    explanation: 'Câu trả lời linh hoạt theo ngữ cảnh (deep concentration vs creative brainstorming) là chiến thuật ghi điểm Band 8.0 / C1.'
  },
  {
    part: 'SPEAKING PART 1 · Technology & Communication',
    promptEn: 'How has mobile technology changed the way you keep in touch with family members?',
    sampleAnswer: 'Video calls have completely bridged the distance between my relatives living in different cities. Rather than waiting for holidays to catch up, we share brief daily updates and photos, which keeps everyone feeling closely connected.',
    explanation: 'Dùng cụm tự nhiên "bridged the distance", "catch up" kết hợp thì hiện tại hoàn thành.'
  },
  {
    part: 'SPEAKING PART 3 · Analytical Discussion',
    promptEn: 'Should governments subsidise public transport heavily even if it requires raising parking fees for private cars?',
    sampleAnswer: 'In dense urban centres, I believe that trade-off is well justified. Subsidising clean, punctual buses and metro lines directly benefits lower-income commuters and cuts air pollution, while higher downtown parking fees nudge drivers toward greener alternatives.',
    explanation: 'Speaking Part 3 yêu cầu tư duy chính sách vĩ mô: nêu quan điểm rõ, phân tích lợi ích xã hội và cơ chế điều tiết hành vi ("nudge drivers toward...").'
  },
  {
    part: 'SPEAKING PART 3 · Future of Work & Education',
    promptEn: 'Which human skills do you think will remain irreplaceable as artificial intelligence evolves?',
    sampleAnswer: 'While AI excels at rapid pattern recognition, ethical judgement, genuine empathy, and cross-cultural leadership remain deeply human strengths. Professionals who combine technical literacy with critical questioning will thrive alongside intelligent tools.',
    explanation: 'Cấu trúc đối chiếu nhượng bộ "While AI excels at..., ... remain deeply human strengths" cực ghi điểm Coherence & Lexical Resource.'
  }
];

function buildVocabAcademicQuestion(v, pool, rng, idPrefix, track, skill, seqNum = 1) {
  const cleanWord = String(v.word || '').trim();
  const cleanVi = String(v.meaning || '').trim();
  if (!cleanWord || !cleanVi) return null;
  const distractors = pickManyUnique(
    rng,
    pool.filter((x) => x.word !== cleanWord && x.meaning && x.meaning !== cleanVi),
    3
  );
  if (distractors.length < 3) return null;

  const exEn = String(v.example || v.funnyExample || '').trim();
  const wordRegex = new RegExp(`\\b${cleanWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  const canCloze = exEn.length >= 22 && wordRegex.test(exEn);

  if (skill === 'listening') {
    const shuf = shuffleWithCorrect(
      rng,
      [v, ...distractors].map((o) => ({ text: String(o.word || '').trim() })),
      0
    );
    const chosenAccent = pickManyUnique(rng, ['UK', 'US', 'AU'], 1)[0];
    const script = canCloze
      ? exEn
      : `In our briefing today, the speaker specifically mentioned the term ${cleanWord}.`;
    const maskedSentence = canCloze
      ? exEn.replace(wordRegex, '___________')
      : 'In our briefing today, the speaker specifically mentioned the term ___________.';
    return {
      id: `${idPrefix}-vl-${cleanWord.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      skill: 'listening',
      section: track === 'toeic'
        ? 'PART 2–4 · LISTENING COMPREHENSION & KEYWORD CHOICE'
        : track === 'vstep'
        ? 'LISTENING · CONTEXTUAL COMPLETION'
        : 'LISTENING · LEXICAL & CONTEXT COMPLETION',
      type: 'mcq',
      accent: chosenAccent,
      audioText: script,
      transcript: script,
      promptEn: `Audio Item #${seqNum} (${chosenAccent}) — Listen carefully and select the exact English word spoken in the blank:\n\n"${maskedSentence}"`,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: `Đáp án chuẩn là "${cleanWord}" ${v.ipa || ''} (${cleanVi}).${exEn ? ` Câu đầy đủ: "${exEn}"${v.exampleVi ? ` — ${v.exampleVi}` : ''}` : ''}`,
      examTipVi: 'Lắng nghe trọng âm và ngữ điệu nhấn mạnh từ khóa trong câu — đúng chuẩn đề thi Nghe quốc tế (100% phương án tiếng Anh).',
      vocabHighlights: [{ term: cleanWord, ipa: v.ipa || '', vi: cleanVi }]
    };
  }

  if (canCloze) {
    const blanked = exEn.replace(wordRegex, '___________');
    const shuf = shuffleWithCorrect(
      rng,
      [v, ...distractors].map((o) => ({ text: o.word })),
      0
    );
    return {
      id: `${idPrefix}-cl-${cleanWord.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      skill: 'reading',
      section: track === 'toeic'
        ? 'PART 5 · INCOMPLETE SENTENCES — Contextual Vocabulary'
        : track === 'vstep'
        ? 'READING · VOCABULARY & CONTEXTUAL CLOZE'
        : 'READING & USE OF ENGLISH · Contextual Cloze',
      type: 'mcq',
      promptEn: `Choose the most accurate word to complete the sentence:\n\n"${blanked}"`,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: `Đáp án chuẩn là "${cleanWord}" ${v.ipa || ''} (${cleanVi}). Câu hoàn chỉnh: "${exEn}"${v.exampleVi ? ` — ${v.exampleVi}` : ''}.`,
      examTipVi: 'Đọc các từ khóa ngữ nghĩa quanh chỗ trống để chọn từ khớp collocation tự nhiên nhất.',
      vocabHighlights: [{ term: cleanWord, ipa: v.ipa || '', vi: cleanVi }]
    };
  }

  const posLabel = String(v.category || v.pos || 'academic').replace(/_/g, ' ');
  const shuf = shuffleWithCorrect(
    rng,
    [v, ...distractors].map((o) => ({ text: String(o.word || '').trim() })),
    0
  );
  return {
    id: `${idPrefix}-vm-${cleanWord.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    skill: 'reading',
    section: 'READING · ACADEMIC VOCABULARY PRECISION',
    type: 'mcq',
    promptEn: `Choose the English word that best fits the "${posLabel}" context (${v.ipa || 'target term'}):`,
    options: shuf.options,
    correctIndex: shuf.correctIndex,
    explanation: `Đáp án chuẩn: "${cleanWord}" ${v.ipa || ''} = ${cleanVi}.${exEn ? ` Ví dụ: ${exEn}` : ''}`,
    vocabHighlights: [{ term: cleanWord, ipa: v.ipa || '', vi: cleanVi }]
  };
}

function buildVocabWritingPrompt(v, idPrefix, seqNum) {
  const cleanWord = String(v.word || '').trim();
  const cleanVi = String(v.meaning || '').trim();
  const exEn = String(v.example || v.funnyExample || '').trim();
  if (!cleanWord || !cleanVi) return null;
  return {
    id: `${idPrefix}-wr-${cleanWord.toLowerCase().replace(/[^a-z0-9]/g, '')}-${seqNum}`,
    skill: 'writing',
    section: 'WRITING · ACADEMIC SENTENCE & LEXICAL PRECISION',
    type: 'writing',
    minWords: 18,
    targetVocabulary: [cleanWord],
    promptEn: `Writing Precision #${seqNum} — Write a clear, formal academic sentence (minimum 18 words) using the keyword "${cleanWord}" ${v.ipa || ''} (${cleanVi}) accurately in context:`,
    sampleAnswer: exEn || `In contemporary international discourse, understanding the strategic role of "${cleanWord}" helps institutions make transparent, well-informed decisions.`,
    explanation: `Từ mục tiêu: "${cleanWord}" ${v.ipa || ''} = ${cleanVi}.${exEn ? ` Câu mẫu chuẩn ngữ cảnh: "${exEn}"` : ''}`,
    examTipVi: 'Kết hợp từ mục tiêu với liên từ học thuật (furthermore, whereas, consequently) để tăng điểm Coherence & Lexical Resource.'
  };
}

function buildVocabSpeakingPrompt(v, idPrefix, seqNum, accent = 'UK') {
  const cleanWord = String(v.word || '').trim();
  const cleanVi = String(v.meaning || '').trim();
  const exEn = String(v.example || v.funnyExample || '').trim();
  if (!cleanWord || !cleanVi) return null;
  return {
    id: `${idPrefix}-sp-${cleanWord.toLowerCase().replace(/[^a-z0-9]/g, '')}-${seqNum}`,
    skill: 'speaking',
    section: 'SPEAKING · FLUENCY & TOPIC RESPONSE (AI Whisper 5-Axis)',
    type: 'speaking',
    prepSec: 15,
    speakSec: 45,
    accent,
    audioText: `Examiner: Speaking prompt number ${seqNum}. Could you share a real-life example or opinion using the expression ${cleanWord}?`,
    promptEn: `Examiner Prompt #${seqNum} — Respond naturally for 30–45 seconds incorporating "${cleanWord}" ${v.ipa || ''} (${cleanVi}) with one concrete personal example:`,
    sampleAnswer: exEn ? `${exEn} In my own daily experience, this idea has shaped how I plan my studies and communicate effectively.` : `From my perspective, "${cleanWord}" plays a meaningful role in everyday life, especially when balancing study goals and teamwork.`,
    explanation: `Từ trọng tâm: "${cleanWord}" ${v.ipa || ''} = ${cleanVi}. Bấm ghi âm để AI Whisper chấm 5 trục phát âm chuẩn ${accent}.`,
    examTipVi: 'Mở đầu trực tiếp bằng quan điểm rõ ràng rồi nối ngay ví dụ thực tế (For instance, ...).'
  };
}

function buildUniversalEnQuestion(item, rng, idPrefix, track, skill, seqNum = 1) {
  if (!item || !item.fullSentence || !item.target || !Array.isArray(item.dists) || item.dists.length !== 3) return null;
  const escaped = item.target.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const masked = item.fullSentence.replace(new RegExp(escaped), '___________');
  if (masked === item.fullSentence) return null;
  const shuf = shuffleWithCorrect(
    rng,
    [item.target, ...item.dists].map((t) => ({ text: String(t).trim() })),
    0
  );
  const expText = `Đáp án chuẩn là "${item.target}" ${item.ipa || ''}${item.targetMeaning ? ` (${item.targetMeaning})` : ''}.${item.microNote ? ` ${item.microNote}` : ''}${item.viTranslation ? ` Dịch: "${item.viTranslation}"` : ''}`;

  if (skill === 'listening') {
    const accents = ['UK', 'US', 'AU'];
    const chosenAccent = accents[(seqNum + Math.floor(rng() * 3)) % accents.length];
    return {
      id: `${idPrefix}-ul-${item.key}`,
      skill: 'listening',
      section: track === 'toeic'
        ? 'PART 3–4 · LISTENING COMPREHENSION & PHRASE COMPLETION'
        : track === 'vstep'
        ? 'LISTENING · CONTEXTUAL PHRASE COMPLETION'
        : 'LISTENING · ACADEMIC & EVERYDAY COMPLETION',
      type: 'mcq',
      accent: chosenAccent,
      audioText: item.fullSentence,
      transcript: item.fullSentence,
      promptEn: `Audio Item #${seqNum} (${chosenAccent}) — Listen carefully and select the phrase spoken in the blank:\n\n"${masked}"`,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: expText,
      examTipVi: item.formula ? `Gợi ý cấu trúc: ${item.formula}` : 'Chú ý cụm từ nối và dạng động từ người nói phát âm rõ trong câu.',
      vocabHighlights: [{ term: item.target, ipa: item.ipa || '', vi: item.targetMeaning || item.patternName }]
    };
  }

  return {
    id: `${idPrefix}-ug-${item.key}`,
    skill: 'reading',
    section: track === 'toeic'
      ? `PART 5 · INCOMPLETE SENTENCES — ${item.patternName}`
      : track === 'vstep'
      ? `READING & USE OF ENGLISH · ${item.cefr} (${item.patternName})`
      : `READING & ACADEMIC USE OF ENGLISH · ${item.cefr} (${item.patternName})`,
    type: 'mcq',
    grammarPoint: item.patternName,
    promptEn: `Choose the best option to complete the sentence:\n\n"${masked}"`,
    options: shuf.options,
    correctIndex: shuf.correctIndex,
    explanation: expText,
    examTipVi: item.formula ? `Cấu trúc: ${item.formula}` : 'Đọc kỹ ngữ cảnh và cấu trúc ngữ pháp trước/sau chỗ trống.',
    vocabHighlights: [{ term: item.target, ipa: item.ipa || '', vi: item.targetMeaning || item.patternName }]
  };
}

/**
 * Expand ANY IELTS / TOEIC / VSTEP exam (Full 1,500 Catalog OR 1,000 Section Super Exams)
 * seamlessly to EXACT 100 UNIQUE, ZERO-DUPLICATE QUESTIONS with LOW cross-exam overlap!
 */
export function expandEnglishExamTo100(baseExam, rng) {
  if (!baseExam || !Array.isArray(baseExam.questions)) return baseExam;
  const track = baseExam.track || 'ielts';
  const focusSkill = baseExam.focusSkill || null;
  const examNum = Math.max(1, Number(baseExam.examNumber) || 1);
  const idPrefix = String(baseExam.id || track).replace(/[^a-zA-Z0-9_-]/g, '');
  const trackSalt = track === 'ielts' ? 1 : track === 'toeic' ? 3 : 7;

  const chosen = [];
  const seenPrompts = new Set();
  const basePromptSeq = new Map();

  // For Section Super Exams, retain ONLY flagship questions matching focusSkill!
  const seedQuestions = focusSkill
    ? baseExam.questions.filter((q) => (q.skill || 'reading') === focusSkill)
    : baseExam.questions;

  for (const rawQ of seedQuestions) {
    const q = { ...rawQ };
    const origKey = String(q.promptEn || '').trim();
    if (seenPrompts.has(origKey)) {
      const nextNum = (basePromptSeq.get(origKey) || 1) + 1;
      basePromptSeq.set(origKey, nextNum);
      const tag = q.visual?.caption || `Item #${nextNum}`;
      q.promptEn = `[${tag}] ${origKey}`;
    } else {
      basePromptSeq.set(origKey, 1);
    }
    seenPrompts.add(String(q.promptEn || '').trim());
    chosen.push(q);
  }

  const tryPush = (q) => {
    if (!q || chosen.length >= ENGLISH_TARGET_QUESTIONS) return false;
    const key = String(q.promptEn || '').trim();
    if (!key || seenPrompts.has(key)) return false;
    seenPrompts.add(key);
    chosen.push(q);
    return true;
  };

  const countSkill = (sk) => chosen.filter((q) => (q.skill || 'reading') === sk).length;

  const targetListen = focusSkill ? (focusSkill === 'listening' ? 100 : 0) : (track === 'toeic' ? 45 : track === 'vstep' ? 35 : 30);

  // Partitioned vocabulary & universal-2000 slices so consecutive exams draw DISJOINT windows!
  const allVocab = VOCABULARY_DATABASE || [];
  const clozeReadyVocab = allVocab.filter((v) => {
    const w = String(v.word || '').trim();
    const ex = String(v.example || v.funnyExample || '').trim();
    return w.length >= 2 && ex.length >= 22 && new RegExp(`\\b${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(ex);
  });
  const vocabStride = focusSkill ? 127 : 97;
  const vocabWindow = focusSkill ? 125 : 130;
  const vocabStart = ((examNum - 1) * vocabStride + trackSalt * 137) % Math.max(1, clozeReadyVocab.length);
  const vocabPool = shuffleArrayRng(rng, rotatedSlice(clozeReadyVocab, vocabStart, Math.min(vocabWindow, clozeReadyVocab.length)));
  const fallbackVocab = shuffleArrayRng(rng, allVocab);
  let vCursor = 0;

  const univ = getUniversalEnFlatPool();
  const univOrdered = track === 'toeic'
    ? [...univ.daily, ...univ.academic]
    : [...univ.academic, ...univ.daily];
  const univStride = focusSkill ? 113 : 89;
  const univWindow = focusSkill ? 130 : 120;
  const univStart = ((examNum - 1) * univStride + trackSalt * 89) % Math.max(1, univOrdered.length);
  const univPool = shuffleArrayRng(rng, rotatedSlice(univOrdered, univStart, Math.min(univWindow, univOrdered.length)));
  const univListenPool = shuffleArrayRng(rng, rotatedSlice(univ.daily, ((examNum - 1) * 73 + trackSalt * 41) % Math.max(1, univ.daily.length), Math.min(110, univ.daily.length)));
  let uCursor = 0;
  let ulCursor = 0;
  let audioSeq = 1;

  // 1. Track-authentic Listening items (small ROTATED quotas — never dump all!)
  if (!focusSkill || focusSkill === 'listening') {
    // 1a. IELTS & VSTEP official-sample-modeled dialogues & lectures (1–2 rotated per exam)
    if (track !== 'toeic') {
      const ilQuota = focusSkill === 'listening' ? 3 : 1;
      const ilSlice = rotatedSlice(OFFICIAL_IELTS_LISTENING_ITEMS, examNum - 1 + trackSalt, ilQuota);
      for (const il of ilSlice) {
        if (countSkill('listening') >= targetListen) break;
        const shuf = shuffleWithCorrect(rng, il.opts.map((text) => ({ text })), il.c);
        tryPush({
          id: `${idPrefix}-il-${chosen.length + 1}`,
          skill: 'listening',
          section: il.part,
          type: 'mcq',
          accent: il.accent,
          visual: il.sceneKey ? { type: 'scene', sceneKey: il.sceneKey, badge: `${track.toUpperCase()} LISTENING`, caption: il.q.slice(0, 48) } : undefined,
          audioTurns: il.turns,
          transcript: il.turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
          promptEn: il.q,
          options: shuf.options,
          correctIndex: shuf.correctIndex,
          explanation: il.exp,
          examTipVi: 'Tập trung bắt paraphrase ở lượt đáp của nhân vật có thẩm quyền (nhân viên, hướng dẫn viên, giảng viên).'
        });
      }
    }

    // 1b. TOEIC Part 2 authentic 3-option Question–Response items (fix dedupe bug + rotate 3 per exam!)
    if (track === 'toeic') {
      const p2Quota = focusSkill === 'listening' ? 6 : 3;
      const p2Start = ((examNum - 1) * p2Quota) % OFFICIAL_TOEIC_PART2_ITEMS.length;
      const p2Slice = rotatedSlice(OFFICIAL_TOEIC_PART2_ITEMS, p2Start, p2Quota);
      p2Slice.forEach((p2, idx) => {
        if (countSkill('listening') >= targetListen) return;
        const globalNo = ((p2Start + idx) % OFFICIAL_TOEIC_PART2_ITEMS.length) + 1;
        const shuf = shuffleWithCorrect(rng, p2.opts.map((text) => ({ text })), p2.c);
        const audioTurns = [
          { speaker: 'Question', gender: 'male', accent: 'US', text: p2.q },
          ...shuf.options.map((o) => ({ speaker: `Option ${o.id}`, gender: 'female', accent: 'UK', text: o.text }))
        ];
        tryPush({
          id: `${idPrefix}-p2-${chosen.length + 1}`,
          skill: 'listening',
          section: 'PART 2 · QUESTION–RESPONSE — Mark the best response (A), (B), or (C)',
          type: 'mcq',
          accent: 'US',
          audioTurns,
          audioText: `${p2.q} ${shuf.options.map((o) => `${o.id}. ${o.text}`).join(' ')}`,
          transcript: `Q: ${p2.q}\n${shuf.options.map((o) => `${o.id}: ${o.text}`).join('\n')}`,
          promptEn: `Part 2 · Question ${globalNo} — Listen to the spoken question and choose the most natural response (A, B, or C).`,
          options: shuf.options,
          correctIndex: shuf.correctIndex,
          explanation: p2.exp,
          examTipVi: 'Loại ngay đáp án Yes/No với câu hỏi Wh- và cảnh giác bẫy lặp từ đồng âm.'
        });
      });
    }

    // 1c. Extra listening scenarios (1–2 rotated per exam)
    const eligibleExtra = track === 'toeic'
      ? EXTRA_ENGLISH_LISTENING_ITEMS.filter((it) => !['mountain', 'market'].includes(it.sceneKey))
      : EXTRA_ENGLISH_LISTENING_ITEMS;
    const xlQuota = focusSkill === 'listening' ? 3 : 1;
    const xlSlice = rotatedSlice(eligibleExtra, (examNum - 1) * xlQuota + trackSalt, xlQuota);
    for (const item of xlSlice) {
      if (countSkill('listening') >= targetListen) break;
      const shuf = shuffleWithCorrect(rng, item.options, item.correctIndex);
      tryPush({
        id: `${idPrefix}-xl-${chosen.length + 1}`,
        skill: 'listening',
        section: track === 'toeic'
          ? 'PART 3–4 · WORKPLACE CONVERSATIONS & ANNOUNCEMENTS'
          : track === 'vstep'
          ? 'LISTENING · PART 1–2 — Announcements & Dialogues'
          : 'LISTENING · PART 1–2 — Everyday Contexts',
        type: 'mcq',
        accent: item.accent,
        visual: item.sceneKey ? { type: 'scene', sceneKey: item.sceneKey, badge: `${track.toUpperCase()} LISTENING`, caption: item.promptEn.slice(0, 48) } : undefined,
        audioTurns: item.audioTurns,
        transcript: item.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
        promptEn: item.promptEn,
        options: shuf.options,
        correctIndex: shuf.correctIndex,
        explanation: item.explanation,
        examTipVi: 'Nghe trọn câu sau các từ nối chuyển hướng ("though / instead of / actually") để tránh bẫy gây nhiễu.'
      });
    }

    // 1d. Alternate rich universal-2000 listening sentences & partitioned vocab listening items
    const listenTargetUniv = Math.floor((targetListen - countSkill('listening')) * 0.45);
    let ulAdded = 0;
    while (countSkill('listening') < targetListen && (uCursor < univListenPool.length || vCursor < vocabPool.length)) {
      let cand = null;
      if (ulAdded < listenTargetUniv && ulCursor < univListenPool.length && (audioSeq % 2 === 0 || vCursor >= vocabPool.length)) {
        cand = buildUniversalEnQuestion(univListenPool[ulCursor++], rng, `${idPrefix}-l`, track, 'listening', audioSeq);
        if (cand && tryPush(cand)) {
          audioSeq += 1;
          ulAdded += 1;
        }
        continue;
      }
      if (vCursor < vocabPool.length) {
        const v = vocabPool[vCursor++];
        cand = buildVocabAcademicQuestion(v, fallbackVocab, rng, `${idPrefix}-l`, track, 'listening', audioSeq);
        if (cand && cand.promptEn.includes('___________') && tryPush(cand)) {
          audioSeq += 1;
        }
      } else if (ulCursor < univListenPool.length) {
        cand = buildUniversalEnQuestion(univListenPool[ulCursor++], rng, `${idPrefix}-l`, track, 'listening', audioSeq);
        if (cand && tryPush(cand)) {
          audioSeq += 1;
          ulAdded += 1;
        }
      } else {
        break;
      }
    }
  }

  // 2. Reading & Academic Lexis / Grammar (100% PURE ENGLISH — partitioned & rotated!)
  if (!focusSkill || focusSkill === 'reading') {
    const readCap = focusSkill === 'reading' ? ENGLISH_TARGET_QUESTIONS : (track === 'toeic' ? ENGLISH_TARGET_QUESTIONS : ENGLISH_TARGET_QUESTIONS - 4);

    // 2a. Authentic TOEIC Part 7 single documents (1–2 rotated per exam)
    if (track === 'toeic') {
      const p7Quota = focusSkill === 'reading' ? 2 : 1;
      for (const doc of rotatedSlice(OFFICIAL_TOEIC_PART7_ITEMS, examNum - 1, p7Quota)) {
        if (chosen.length >= readCap) break;
        const shuf = shuffleWithCorrect(rng, doc.opts.map((text) => ({ text })), doc.c);
        tryPush({
          id: `${idPrefix}-p7-${chosen.length + 1}`,
          skill: 'reading',
          section: 'PART 7 · READING COMPREHENSION — Single Passage',
          passageTitle: doc.title,
          passageEn: doc.passage,
          type: 'mcq',
          promptEn: doc.q,
          options: shuf.options,
          correctIndex: shuf.correctIndex,
          explanation: doc.exp,
          examTipVi: 'Quét ngày tháng, số lượng và điều kiện ngoại lệ (prior to / unless / remaining) trong văn bản.'
        });
      }
    }

    // 2b. Authentic VSTEP / IELTS Reading Comprehension passages (1–2 rotated per exam)
    if (track !== 'toeic') {
      const vrQuota = focusSkill === 'reading' ? 2 : 1;
      for (const rd of rotatedSlice(OFFICIAL_VSTEP_READING_ITEMS, examNum - 1 + trackSalt, vrQuota)) {
        if (chosen.length >= readCap) break;
        const shuf = shuffleWithCorrect(rng, rd.opts.map((text) => ({ text })), rd.c);
        tryPush({
          id: `${idPrefix}-vr-${chosen.length + 1}`,
          skill: 'reading',
          section: track === 'vstep' ? 'READING · B1–C1 PASSAGE COMPREHENSION' : 'READING · ACADEMIC COMPREHENSION & INFERENCE',
          passageTitle: rd.title,
          passageEn: rd.passage,
          type: 'mcq',
          promptEn: rd.q,
          options: shuf.options,
          correctIndex: shuf.correctIndex,
          explanation: rd.exp,
          examTipVi: 'Đối chiếu câu chứa từ khóa rồi nhận diện ý tương đương (paraphrase), tránh bẫy chép nguyên chữ.'
        });
      }
    }

    // 2c. Pure-English ETS Part 5 + C1 Grammar (ONLY 4–6 rotated items per exam, NOT all 42!)
    const pureGrammarBank = [...ADVANCED_GRAMMAR_AND_LEXIS_BANK, ...OFFICIAL_ETS_PART5_EXTRA];
    const agQuota = focusSkill === 'reading' ? 6 : 4;
    const agStart = ((examNum - 1) * agQuota + trackSalt * 5) % pureGrammarBank.length;
    for (const g of rotatedSlice(pureGrammarBank, agStart, agQuota)) {
      if (chosen.length >= readCap) break;
      const shuf = shuffleWithCorrect(rng, g.opts.map((text) => ({ text })), g.c);
      tryPush({
        id: `${idPrefix}-ag-${chosen.length + 1}`,
        skill: 'reading',
        section: track === 'toeic'
          ? 'PART 5 · INCOMPLETE SENTENCES — Grammar & Business Collocations'
          : track === 'vstep'
          ? 'READING & USE OF ENGLISH · B2–C1 Structure & Lexis'
          : 'READING & ACADEMIC LEXIS · Band 7.5–9.0 Precision',
        type: 'mcq',
        promptEn: g.p,
        options: shuf.options,
        correctIndex: shuf.correctIndex,
        explanation: g.exp,
        examTipVi: 'Phân tích cấu trúc mệnh đề, đảo ngữ, thức giả định và collocation học thuật trước khi chọn đáp án.'
      });
    }

    // 2d. Fill Reading from partitioned Universal-2000 English Academic/Daily + Cloze Vocab!
    let altTick = 0;
    while (chosen.length < readCap && (uCursor < univPool.length || vCursor < vocabPool.length)) {
      let added = false;
      if (altTick % 2 === 0 && uCursor < univPool.length) {
        const cand = buildUniversalEnQuestion(univPool[uCursor++], rng, `${idPrefix}-r`, track, 'reading', chosen.length + 1);
        added = tryPush(cand);
      } else if (vCursor < vocabPool.length) {
        const cand = buildVocabAcademicQuestion(vocabPool[vCursor++], fallbackVocab, rng, `${idPrefix}-r`, track, 'reading', chosen.length + 1);
        added = tryPush(cand);
      } else if (uCursor < univPool.length) {
        const cand = buildUniversalEnQuestion(univPool[uCursor++], rng, `${idPrefix}-r`, track, 'reading', chosen.length + 1);
        added = tryPush(cand);
      }
      altTick += 1;
      if (!added && altTick > 600) break;
    }
  }

  // 3. Dedicated Writing Section Super Exam top-up (100 unique writing prompts!)
  if (focusSkill === 'writing') {
    let wSeq = 1;
    while (chosen.length < ENGLISH_TARGET_QUESTIONS && vCursor < vocabPool.length) {
      const v = vocabPool[vCursor++];
      if (tryPush(buildVocabWritingPrompt(v, idPrefix, wSeq))) wSeq += 1;
    }
  }

  // 4. Speaking prompts (ONLY 1 rotated flagship speaking Q per full exam, NOT all 4!)
  if ((!focusSkill && track !== 'toeic') || focusSkill === 'speaking') {
    const spQuota = focusSkill === 'speaking' ? 2 : 1;
    for (const sp of rotatedSlice(EXTRA_SPEAKING_QUESTIONS, examNum - 1, spQuota)) {
      if (chosen.length >= ENGLISH_TARGET_QUESTIONS) break;
      tryPush({
        id: `${idPrefix}-xsp-${chosen.length + 1}`,
        skill: 'speaking',
        section: sp.part,
        type: 'speaking',
        prepSec: 20,
        speakSec: 60,
        accent: baseExam.accent || 'UK',
        audioText: `Examiner: ${sp.promptEn}`,
        promptEn: `Examiner Question: ${sp.promptEn}`,
        sampleAnswer: sp.sampleAnswer,
        explanation: sp.explanation,
        examTipVi: 'Trả lời trực diện, mở rộng lý do kèm ví dụ thực tế và ghi âm để AI Whisper chấm 5 trục.'
      });
    }
    if (focusSkill === 'speaking') {
      let spSeq = 1;
      while (chosen.length < ENGLISH_TARGET_QUESTIONS && vCursor < vocabPool.length) {
        const v = vocabPool[vCursor++];
        if (tryPush(buildVocabSpeakingPrompt(v, idPrefix, spSeq, baseExam.accent || 'UK'))) spSeq += 1;
      }
    }
  }

  // 5. Safety top-up using full fallback vocabulary if needed to hit EXACT 100 unique questions
  let fbCursor = ((examNum - 1) * 73) % Math.max(1, fallbackVocab.length);
  let safetySteps = 0;
  while (chosen.length < ENGLISH_TARGET_QUESTIONS && safetySteps < fallbackVocab.length) {
    const v = fallbackVocab[fbCursor % fallbackVocab.length];
    fbCursor += 1;
    safetySteps += 1;
    const targetSkill = focusSkill === 'listening' ? 'listening' : focusSkill === 'writing' ? 'writing' : focusSkill === 'speaking' ? 'speaking' : 'reading';
    if (targetSkill === 'writing') tryPush(buildVocabWritingPrompt(v, `${idPrefix}-fb`, chosen.length + 1));
    else if (targetSkill === 'speaking') tryPush(buildVocabSpeakingPrompt(v, `${idPrefix}-fb`, chosen.length + 1, baseExam.accent || 'UK'));
    else tryPush(buildVocabAcademicQuestion(v, fallbackVocab, rng, `${idPrefix}-fb`, track, targetSkill, audioSeq++));
  }

  // Keep seed flagship items grouped gently, shuffle filler items naturally so exams never start identically
  const order = { listening: 1, reading: 2, writing: 3, speaking: 4 };
  const grouped = { listening: [], reading: [], writing: [], speaking: [] };
  for (const q of chosen.slice(0, ENGLISH_TARGET_QUESTIONS)) {
    const sk = order[q.skill] ? q.skill : 'reading';
    grouped[sk].push(q);
  }
  const finalQuestions = [
    ...shuffleArrayRng(rng, grouped.listening),
    ...shuffleArrayRng(rng, grouped.reading),
    ...grouped.writing,
    ...grouped.speaking
  ].slice(0, ENGLISH_TARGET_QUESTIONS);
  const sectionTimers = buildOfficialEnglishSectionTimers(track, finalQuestions);

  return auditAndDeduplicateExam(assignUniqueVisualsToExam({
    ...baseExam,
    durationMinutes: Math.round(sectionTimers.totalSec / 60),
    sectionTimers,
    totalQuestions: finalQuestions.length,
    is100Questions: true,
    questions: finalQuestions
  }, 'en'), 'en');
}
