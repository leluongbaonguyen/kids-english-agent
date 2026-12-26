/**
 * englishExamContentBank.js — Deterministic High-Authenticity Exam Composer for
 * 500 IELTS + 500 TOEIC (Topic-Organized) + 500 VSTEP (MOET B1–C1) = 1,500 Unique CBT Exams.
 *
 * Every generated exam is 100% deterministic by exam ID, zero-duplicate, richly contextualized
 * to its Topic & official format, and bundled with:
 *  - Multi-speaker native English listening scripts (UK / US / AU / IE voice casting)
 *  - Crisp visual artworks, statistical SVG charts, workplace scenes, official emails/invoices & mind-maps
 *  - Authentic question types (MCQ, TFNG, YNNG, Gap-Fill, Writing Task 1/2, Speaking Part 1/2/3)
 *  - Ultra-detailed Vietnamese grammar/strategy explanations & clickable academic vocabulary!
 */

import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';

const GENERATED_EXAM_LRU = new Map();
const MAX_CACHE_EXAMS = 24;

registerSubsystem({
  id: 'english_pro_1500_exam_engine',
  name: 'Kho 1,500 Đề Thi IELTS · TOEIC · VSTEP CBT',
  category: 'data',
  estMemoryMB: 1.4,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    GENERATED_EXAM_LRU.clear();
  }
});

// Deterministic fast PRNG (Mulberry32)
function createRng(seed) {
  let a = Number(seed) >>> 0;
  return function next() {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick(rng, arr) {
  return arr[Math.floor(rng() * arr.length)];
}

function pickManyUnique(rng, arr, count) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, Math.min(count, copy.length));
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
// SHARED CURATED POOLS (Authentic Academic, Workplace & MOET Scenarios)
// =========================================================================

const CITIES = ['London', 'Melbourne', 'Toronto', 'Singapore', 'Edinburgh', 'Bristol', 'Auckland', 'Seattle', 'Dublin', 'Sydney', 'Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Cambridge', 'Manchester'];
const ORG_NAMES = ['Meridian Institute', 'Northstar Logistics', 'Pacific Health Centre', 'GreenBridge Council', 'Vanguard Analytics', 'Harbourview Hotel', 'Crestline University', 'Apex Engineering', 'Horizon Mobility', 'Solstice Energy'];
const PERSON_F = ['Claire Bennett', 'Hannah Patel', 'Sophia Reynolds', 'Rachel Brooks', 'Emily Tran', 'Olivia Grant', 'Nadia Chen', 'Chloe Walker'];
const PERSON_M = ['Daniel Foster', 'Marcus Reid', 'Liam Henderson', 'David Nguyen', 'Oliver Clarke', 'Thomas Wright', 'Ethan Cole', 'Samuel Morris'];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['March', 'April', 'May', 'June', 'September', 'October', 'November'];

const IELTS_PART1_SCENARIOS = [
  {
    sceneKey: 'library',
    title: 'University Library & Research Pass Registration',
    intro: 'Section One. You will hear a student calling a university library desk to register for an extended research pass.',
    build: (rng, meta) => {
      const fee = pick(rng, [18, 24, 32, 45]);
      const day = pick(rng, DAYS.slice(0, 5));
      const room = pick(rng, ['Room 204', 'Room 312', 'East Wing 108', 'Floor 4 Desk']);
      const code = pick(rng, ['LIB-482', 'RES-719', 'EDU-305', 'CAM-614']);
      const f = pick(rng, PERSON_F);
      const m = pick(rng, PERSON_M);
      const audioTurns = [
        { speaker: 'Receptionist', gender: 'female', accent: 'UK', text: `Good morning, ${pick(rng, ORG_NAMES)} Library Services, ${f.split(' ')[0]} speaking. How can I help you today?` },
        { speaker: 'Student', gender: 'male', accent: 'AU', text: `Hi, my name is ${m}. I'm working on my ${meta.topicName.toLowerCase()} project and I'd like to apply for an extended weekend archive pass.` },
        { speaker: 'Receptionist', gender: 'female', accent: 'UK', text: `Certainly. Standard membership is free, while the archive pass costs ${fee} pounds per semester—not fifty as listed on last year's leaflet.` },
        { speaker: 'Student', gender: 'male', accent: 'AU', text: `That's very reasonable. When is the orientation workshop for new pass holders?` },
        { speaker: 'Receptionist', gender: 'female', accent: 'UK', text: `We usually hold it on Mondays, but this week it's been moved to ${day} at 2:30 p.m. in ${room}. Please quote reference code ${code} at the entrance.` }
      ];
      const transcriptVi = `Nhân viên thư viện thông báo thẻ lưu trữ mở rộng có phí £${fee}/kỳ (không phải £50 như tờ rơi cũ). Buổi hướng dẫn tuần này chuyển sang thứ ${day} lúc 14:30 tại ${room}, mã tham chiếu ${code}.`;
      return {
        audioTurns,
        transcriptVi,
        q1: {
          promptEn: 'How much does the extended archive pass cost per semester?',
          options: [
            { text: `£${fee}` },
            { text: '£50' },
            { text: `£${fee + 12}` },
            { text: 'Free of charge' }
          ],
          correctIndex: 0,
          explanation: `Nhân viên nói rõ: "the archive pass costs ${fee} pounds per semester — not fifty as listed on last year's leaflet". Bẫy IELTS kinh điển là con số cũ (£50) bị phủ định ngay sau đó.`,
          examTipVi: 'IELTS Listening Part 1 luôn chèn thông tin cũ hoặc tự sửa lại (distractor). Hãy nghe hết câu sau từ "not / actually / moved to".',
          vocabHighlights: [
            { term: 'archive pass', ipa: '/ˈɑːkaɪv pɑːs/', vi: 'thẻ truy cập kho lưu trữ' },
            { term: 'per semester', ipa: '/pɜː sɪˈmestə/', vi: 'mỗi học kỳ' },
            { term: 'leaflet', ipa: '/ˈliːflət/', vi: 'tờ rơi thông tin' }
          ]
        },
        q2: {
          type: 'gap_fill',
          promptEn: `Complete the note below (WRITE ONE WORD AND/OR A NUMBER):\n• Orientation day this week: _____________\n• Reference code: ${code}`,
          correctAnswer: day,
          acceptedAnswers: [day, day.toLowerCase()],
          hintVi: 'Nghe kỹ ngày mới được dời lịch tuần này (không phải Monday!).',
          explanation: `Thứ Hai là lịch thường lệ, nhưng tuần này được đổi sang ${day} ("moved to ${day} at 2:30 p.m.").`,
          examTipVi: 'Với dạng Form/Note Completion của IELTS, luôn kiểm tra giới hạn từ (ONE WORD AND/OR A NUMBER) và chính tả chuẩn.',
          vocabHighlights: [
            { term: 'orientation workshop', ipa: '/ˌɔːriənˈteɪʃn/', vi: 'buổi tập huấn định hướng' },
            { term: 'quote a reference code', ipa: '/kwəʊt/', vi: 'đọc mã tham chiếu' }
          ]
        }
      };
    }
  },
  {
    sceneKey: 'airport',
    title: 'Conference Travel & Shuttle Transfer Inquiry',
    intro: 'Section One. You will hear a delegate phoning a conference coordinator regarding hotel transfer arrangements.',
    build: (rng, meta) => {
      const gate = pick(rng, ['Gate 4', 'Exit B', 'Terminal 2', 'Platform 6']);
      const price = pick(rng, [14, 19, 22, 27]);
      const mins = pick(rng, [25, 35, 40]);
      const org = pick(rng, ORG_NAMES);
      const audioTurns = [
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: `Hello, ${org} Annual Symposium on ${meta.topicName}. How may I assist you?` },
        { speaker: 'Delegate', gender: 'male', accent: 'US', text: `Hi! My flight arrives at noon, and I wanted to check where the complimentary conference shuttle picks up passengers.` },
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: `Oh, the shuttle is only free for keynote speakers. For regular delegates, there's a flat ticket fee of ${price} dollars, and buses depart every ${mins} minutes from ${gate}.` },
        { speaker: 'Delegate', gender: 'male', accent: 'US', text: `Got it—${price} dollars from ${gate}. Do I need to book online in advance?` },
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: `Online booking closed yesterday, so just tap your contactless card when you board the coach.` }
      ];
      return {
        audioTurns,
        transcriptVi: `Xe buýt hội thảo miễn phí chỉ cho diễn giả chính; đại biểu thường trả phí cố định $${price}, xe chạy mỗi ${mins} phút từ ${gate} và thanh toán thẻ không chạm khi lên xe.`,
        q1: {
          promptEn: 'How should regular delegates pay for the conference shuttle?',
          options: [
            { text: `By contactless card when boarding ($${price})` },
            { text: 'It is completely free for all delegates' },
            { text: 'Through the online portal before arrival' },
            { text: 'By cash at the hotel reception desk' }
          ],
          correctIndex: 0,
          explanation: `Điều phối viên đính chính: xe chỉ miễn phí cho keynote speakers, đại biểu trả $${price} bằng thẻ không chạm khi lên xe ("tap your contactless card when you board") vì cổng đăng ký online đã đóng hôm qua.`,
          examTipVi: 'Chú ý đối tượng áp dụng ("only free for keynote speakers" vs "regular delegates") — bẫy phân loại cực phổ biến trong IELTS.',
          vocabHighlights: [
            { term: 'complimentary', ipa: '/ˌkɒmplɪˈmentri/', vi: 'miễn phí (ưu đãi)' },
            { term: 'keynote speaker', ipa: '/ˈkiːnəʊt/', vi: 'diễn giả chính' },
            { term: 'contactless card', ipa: '/ˈkɒntæktləs/', vi: 'thẻ thanh toán không chạm' }
          ]
        },
        q2: {
          type: 'gap_fill',
          promptEn: `Complete the travel summary (NO MORE THAN TWO WORDS AND/OR A NUMBER):\n• Departure interval: every _______ minutes\n• Pick-up point: ${gate}`,
          correctAnswer: String(mins),
          acceptedAnswers: [String(mins), `${mins} minutes`],
          hintVi: 'Nghe con số khoảng cách phút giữa hai chuyến xe buýt.',
          explanation: `Audio nêu rõ: "buses depart every ${mins} minutes from ${gate}".`,
          examTipVi: 'Cẩn thận khi ô trống đã có sẵn chữ "minutes" phía sau — chỉ cần điền con số chính xác.',
          vocabHighlights: [
            { term: 'symposium', ipa: '/sɪmˈpəʊziəm/', vi: 'hội nghị chuyên đề' },
            { term: 'depart', ipa: '/dɪˈpɑːt/', vi: 'khởi hành' }
          ]
        }
      };
    }
  }
];

const IELTS_PART3_4_LECTURES = [
  {
    intro: 'Section Four. You will hear part of a university lecture analyzing long-term structural shifts and empirical evidence.',
    build: (rng, meta) => {
      const pctRise = pick(rng, [34, 42, 48, 56]);
      const sampleN = pick(rng, ['3,200', '4,800', '6,500', '8,400']);
      const city = pick(rng, CITIES);
      const prof = pick(rng, PERSON_M);
      const audioTurns = [
        { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `Today we examine recent longitudinal data in ${meta.topicName}. Between 2019 and 2025, researchers in ${city} tracked ${sampleN} participants across urban and suburban districts.` },
        { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `Contrary to popular headlines claiming that cost was the primary barrier, our regression analysis revealed that infrastructure reliability mattered far more. Adoption rose by ${pctRise} percent once transparent feedback loops were introduced.` },
        { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `However, a cautionary note is essential: short-term pilot projects often overstate gains unless local communities co-design the rollout from the very beginning.` }
      ];
      return {
        audioTurns,
        transcriptVi: `Giảng viên trình bày nghiên cứu dọc giai đoạn 2019–2025 tại ${city} với ${sampleN} người tham gia về ${meta.topicVi}. Trái với báo chí cho rằng chi phí là rào cản lớn nhất, độ tin cậy hạ tầng mới là yếu tố quyết định; tỷ lệ áp dụng tăng ${pctRise}% khi có cơ chế phản hồi minh bạch, song dự án thí điểm ngắn hạn dễ thổi phồng hiệu quả nếu thiếu cộng đồng đồng thiết kế.`,
        q1: {
          promptEn: 'According to the lecturer, what was the MOST decisive factor behind adoption?',
          options: [
            { text: 'Infrastructure reliability rather than initial cost' },
            { text: 'Aggressive media headlines and advertising' },
            { text: 'Reducing upfront prices to zero' },
            { text: 'Restricting participation to suburban districts' }
          ],
          correctIndex: 0,
          explanation: `Giảng viên dùng cụm tương phản kinh điển "Contrary to popular headlines claiming that cost was the primary barrier, our regression analysis revealed that infrastructure reliability mattered far more."`,
          examTipVi: 'IELTS Listening Part 4 hay kiểm tra quan điểm tác giả sau các tín hiệu chuyển ý: "Contrary to...", "However...", "In reality...".',
          vocabHighlights: [
            { term: 'longitudinal data', ipa: '/ˌlɒndʒɪˈtjuːdɪnl/', vi: 'dữ liệu theo dõi dài hạn' },
            { term: 'regression analysis', ipa: '/rɪˈɡreʃn/', vi: 'phân tích hồi quy' },
            { term: 'overstate gains', ipa: '/ˌəʊvəˈsteɪt/', vi: 'thổi phồng lợi ích' }
          ]
        },
        q2: {
          promptEn: 'Why does the lecturer urge caution regarding short-term pilot projects?',
          options: [
            { text: 'They may exaggerate benefits if communities are excluded from early design' },
            { text: 'They always require more than ten years to evaluate' },
            { text: 'They lack sufficient participants in major cities' },
            { text: 'They prohibit transparent feedback mechanisms' }
          ],
          correctIndex: 0,
          explanation: `Câu kết luận: "short-term pilot projects often overstate gains unless local communities co-design the rollout from the very beginning" — "overstate gains" được paraphrase thành "exaggerate benefits"!`,
          examTipVi: 'Chìa khóa Band 7.5–9.0 là nhận diện Paraphrasing: "overstate gains" = "exaggerate benefits"; "from the very beginning" = "early design".',
          vocabHighlights: [
            { term: 'cautionary note', ipa: '/ˈkɔːʃənri/', vi: 'lưu ý thận trọng' },
            { term: 'co-design the rollout', ipa: '/ˈrəʊlaʊt/', vi: 'đồng thiết kế quá trình triển khai' }
          ]
        }
      };
    }
  },
  {
    intro: 'Section Three. You will hear two postgraduate students discussing their research methodology with their academic tutor.',
    build: (rng, meta) => {
      const f = pick(rng, PERSON_F);
      const m = pick(rng, PERSON_M);
      const audioTurns = [
        { speaker: 'Tutor', gender: 'female', accent: 'AU', text: `So ${m.split(' ')[0]} and ${f.split(' ')[0]}, how is your literature review on ${meta.topicName} progressing?` },
        { speaker: 'Student A', gender: 'male', accent: 'UK', text: `We've gathered over forty peer-reviewed articles, though I'm worried our survey questionnaire is still too broad to yield actionable conclusions.` },
        { speaker: 'Student B', gender: 'female', accent: 'US', text: `I actually thought the questionnaire was fine at first, until I ran a trial with ten volunteers—half of them misinterpreted question six!` },
        { speaker: 'Tutor', gender: 'female', accent: 'AU', text: `That trial saved you weeks of wasted data. Narrow your scope to two measurable variables and pilot-test the revised wording before Friday.` }
      ];
      return {
        audioTurns,
        transcriptVi: `Hai học viên trao đổi với giảng viên hướng dẫn về bài tổng quan tài liệu chủ đề ${meta.topicVi}. Bạn nữ ban đầu nghĩ bảng khảo sát ổn cho tới khi thử nghiệm với 10 tình nguyện viên thì một nửa hiểu nhầm câu số 6. Giảng viên khuyên thu hẹp phạm vi còn 2 biến đo lường được và kiểm thử lại trước thứ Sáu.`,
        q1: {
          promptEn: 'What made Student B change her mind about the survey questionnaire?',
          options: [
            { text: 'A small trial showed half the volunteers misunderstood a question' },
            { text: 'She discovered forty new peer-reviewed articles' },
            { text: 'The tutor rejected her literature review completely' },
            { text: 'Volunteers refused to finish the questionnaire before Friday' }
          ],
          correctIndex: 0,
          explanation: `Bạn nữ nói rõ: "I actually thought the questionnaire was fine at first, until I ran a trial with ten volunteers—half of them misinterpreted question six!" ("misinterpreted" = "misunderstood").`,
          examTipVi: 'IELTS Part 3 kiểm tra sự đồng thuận và thay đổi thái độ giữa các sinh viên ("at first... until...").',
          vocabHighlights: [
            { term: 'peer-reviewed', ipa: '/pɪə rɪˈvjuːd/', vi: 'đã qua bình duyệt khoa học' },
            { term: 'actionable conclusions', ipa: '/ˈækʃənəbl/', vi: 'kết luận có tính ứng dụng cao' },
            { term: 'misinterpret', ipa: '/ˌmɪsɪnˈtɜːprɪt/', vi: 'hiểu sai ý' }
          ]
        },
        q2: {
          promptEn: 'What does the tutor recommend they do next?',
          options: [
            { text: 'Focus on two measurable variables and re-test the revised wording' },
            { text: 'Replace the survey with forty more journal summaries' },
            { text: 'Extend the research deadline by several weeks' },
            { text: 'Remove all volunteer trials from the final appendix' }
          ],
          correctIndex: 0,
          explanation: `Giảng viên kết luận: "Narrow your scope to two measurable variables and pilot-test the revised wording before Friday."`,
          examTipVi: 'Câu hỏi "What does X recommend/agree to do next?" thường xuất hiện ở lượt nói cuối của giảng viên.',
          vocabHighlights: [
            { term: 'narrow your scope', ipa: '/skəʊp/', vi: 'thu hẹp phạm vi nghiên cứu' },
            { term: 'measurable variable', ipa: '/ˈmeʒərəbl ˈveəriəbl/', vi: 'biến số có thể đo lường' }
          ]
        }
      };
    }
  }
];

function buildIeltsReadingPassage(rng, meta, idx) {
  const yearStart = pick(rng, [2016, 2017, 2018]);
  const yearEnd = yearStart + 8;
  const pct = pick(rng, [28, 35, 44, 52]);
  const city = pick(rng, CITIES);
  const inst = pick(rng, ORG_NAMES);

  const passage = [
    `[Paragraph A] Over the past decade, global investment in ${meta.topicName} has expanded dramatically, yet measurable outcomes vary sharply across regions. Between ${yearStart} and ${yearEnd}, a comparative study coordinated by ${inst} in ${city} examined why seemingly identical policies succeeded in some municipalities while stalling in others.`,
    `[Paragraph B] Conventional wisdom often attributes success solely to generous public funding. However, the researchers found that financial scale accounted for less than one-third of performance differences. Instead, institutions that paired transparent performance benchmarks with continuous practitioner training achieved ${pct}% higher long-term retention than peers relying exclusively on top-down mandates.`,
    `[Paragraph C] Critics argue that standardized metrics risk encouraging short-term compliance over genuine innovation. In response, the ${inst} team proposed a hybrid governance model: national agencies establish clear baseline safeguards, while regional teams retain autonomy to adapt workflows to local cultural and economic realities.`
  ].join('\n\n');

  const qTfng = {
    id: `${meta.id}-r-${idx}-1`,
    skill: 'reading',
    section: 'Reading Passage · True / False / Not Given',
    type: 'tfng',
    passageEn: passage,
    promptEn: `Statement: According to the ${inst} study, public funding alone explained more than half of the performance gap between regions.`,
    options: [
      { id: 'A', text: 'TRUE (Khớp thông tin bài đọc)' },
      { id: 'B', text: 'FALSE (Trái ngược trực tiếp với bài đọc)' },
      { id: 'C', text: 'NOT GIVEN (Bài đọc không đề cập)' }
    ],
    correctIndex: 1,
    explanation: `Đoạn B khẳng định: "financial scale accounted for less than one-third of performance differences" (quy mô tài chính chỉ chiếm chưa tới 1/3, tức <33%). Nhận định nói "more than half" (>50%) mâu thuẫn trực tiếp → FALSE.`,
    examTipVi: 'Phân biệt FALSE (mâu thuẫn trực tiếp dữ kiện bài đọc) và NOT GIVEN (không có cơ sở để xác nhận đúng hay sai).',
    vocabHighlights: [
      { term: 'conventional wisdom', ipa: '/kənˈvenʃənl/', vi: 'quan niệm thông thường' },
      { term: 'account for', ipa: '/əˈkaʊnt fɔː/', vi: 'chiếm tỷ trọng / lý giải cho' },
      { term: 'top-down mandate', ipa: '/ˈmændeɪt/', vi: 'mệnh lệnh áp đặt từ trên xuống' }
    ]
  };

  const qNotGiven = {
    id: `${meta.id}-r-${idx}-2`,
    skill: 'reading',
    section: 'Reading Passage · True / False / Not Given',
    type: 'tfng',
    passageEn: passage,
    promptEn: `Statement: Most regional directors in ${city} were dissatisfied with the salary structure introduced during the study.`,
    options: [
      { id: 'A', text: 'TRUE (Khớp thông tin bài đọc)' },
      { id: 'B', text: 'FALSE (Trái ngược trực tiếp với bài đọc)' },
      { id: 'C', text: 'NOT GIVEN (Bài đọc không đề cập)' }
    ],
    correctIndex: 2,
    explanation: `Bài đọc phân tích ngân sách, đào tạo và mô hình quản trị lai, hoàn toàn KHÔNG đề cập đến mức độ hài lòng về lương (salary structure) của các giám đốc khu vực → NOT GIVEN.`,
    examTipVi: 'Đừng tự suy diễn theo kiến thức ngoài bài! Nếu đối tượng so sánh (salary structure) không xuất hiện trong đoạn văn → chọn NOT GIVEN.',
    vocabHighlights: [
      { term: 'hybrid governance', ipa: '/ˈhaɪbrɪd ˈɡʌvənəns/', vi: 'mô hình quản trị kết hợp' },
      { term: 'baseline safeguard', ipa: '/ˈseɪfɡɑːd/', vi: 'tiêu chuẩn an toàn nền tảng' }
    ]
  };

  const qHeading = {
    id: `${meta.id}-r-${idx}-3`,
    skill: 'reading',
    section: 'Reading Passage · Matching Headings & Main Idea',
    type: 'mcq',
    passageEn: passage,
    promptEn: 'Which heading BEST summarizes Paragraph C?',
    options: [
      { text: 'Balancing national standards with local flexibility' },
      { text: 'Why standardized metrics must be abolished permanently' },
      { text: 'Historical timeline of municipal budgets since 1990' },
      { text: 'How private investors replaced public research agencies' }
    ],
    correctIndex: 0,
    explanation: `Đoạn C nêu lo ngại về thước đo cứng nhắc rồi đề xuất mô hình kết hợp ("national agencies establish clear baseline safeguards, while regional teams retain autonomy to adapt") → Cân bằng chuẩn quốc gia và sự linh hoạt địa phương.`,
    examTipVi: 'Với Matching Headings, luôn đọc câu mở đoạn + câu giải pháp ở cuối đoạn thay vì mắc bẫy chi tiết nhỏ ở giữa.',
    vocabHighlights: [
      { term: 'retain autonomy', ipa: '/ɔːˈtɒnəmi/', vi: 'giữ quyền tự chủ' },
      { term: 'short-term compliance', ipa: '/kəmˈplaɪəns/', vi: 'sự tuân thủ mang tính đối phó ngắn hạn' }
    ]
  };

  const qGap = {
    id: `${meta.id}-r-${idx}-4`,
    skill: 'reading',
    section: 'Reading Passage · Summary Completion',
    type: 'gap_fill',
    passageEn: passage,
    promptEn: 'Complete the summary using ONE WORD from Paragraph B:\nInstitutions combining transparent benchmarks with ongoing practitioner ____________ achieved much stronger long-term retention.',
    correctAnswer: 'training',
    acceptedAnswers: ['training'],
    hintVi: 'Tìm danh từ đi ngay sau "continuous practitioner" ở đoạn B (chỉ điền 1 từ chính xác từ bài đọc).',
    explanation: `Đoạn B: "continuous practitioner training" ("ongoing" = paraphrase của "continuous"). Đáp án chính xác: training.`,
    examTipVi: 'Summary Completion luôn dùng từ đồng nghĩa (ongoing = continuous) ngay trước chỗ trống để chỉ đường tới đúng từ trong bài.',
    vocabHighlights: [
      { term: 'practitioner', ipa: '/prækˈtɪʃənə/', vi: 'người hành nghề chuyên môn' },
      { term: 'retention', ipa: '/rɪˈtenʃn/', vi: 'mức độ duy trì bền vững' }
    ]
  };

  return [qTfng, qNotGiven, qHeading, qGap];
}

function buildIeltsWritingTasks(rng, meta) {
  const isGeneral = meta.subFormat === 'General Training';
  const v1 = 32 + Math.floor(rng() * 18);
  const v2 = 44 + Math.floor(rng() * 20);
  const v3 = 58 + Math.floor(rng() * 22);
  const b1 = 68 - Math.floor(rng() * 16);
  const b2 = 54 - Math.floor(rng() * 14);
  const b3 = 38 - Math.floor(rng() * 12);

  const chartVisual = isGeneral
    ? {
        type: 'business_doc',
        docKind: 'IELTS GENERAL TRAINING · TASK 1 SITUATION BRIEF',
        refCode: meta.id.toUpperCase(),
        metaRows: [
          { k: 'Context', v: meta.topicName },
          { k: 'Tone', v: 'Formal / Semi-formal Letter' },
          { k: 'Minimum Length', v: '150 words (20 minutes)' },
          { k: 'Weight', v: '1/3 of Writing Band Score' }
        ],
        body: `You recently participated in a community initiative related to ${meta.topicName} organized by your local council. While you appreciated the effort, you noticed two practical problems that reduced its impact.\n\nWrite a letter to the event coordinator. In your letter:\n• describe what you enjoyed about the initiative\n• explain the two problems you observed\n• suggest realistic improvements for future sessions.`
      }
    : rng() > 0.5
    ? {
        type: 'line_chart',
        headerLabel: `IELTS Academic Writing Task 1 · Trend Data (${meta.topicName})`,
        title: `Adoption Rate in ${meta.topicName} (2020–2026)`,
        unit: '% of Organizations',
        labels: ['2020', '2023', '2026'],
        series: [
          { name: 'Digital / Modern Model', values: [v1, v2, v3] },
          { name: 'Traditional Approach', values: [b1, b2, b3] }
        ]
      }
    : {
        type: 'bar_chart',
        headerLabel: `IELTS Academic Writing Task 1 · Comparative Survey (${meta.topicName})`,
        title: `Public Engagement in ${meta.topicName} by Age Group`,
        unit: '% Participation',
        series1Label: '2021 (%)',
        series2Label: '2026 (%)',
        data: [
          { label: 'Ages 18–29', value: v1, value2: v3 },
          { label: 'Ages 30–49', value: Math.round((v1 + v2) / 2), value2: v2 + 12 },
          { label: 'Ages 50+', value: b3, value2: b2 }
        ]
      };

  const task1 = {
    id: `${meta.id}-w-1`,
    skill: 'writing',
    weight: 1,
    section: isGeneral ? 'Writing Task 1 · Formal Letter (≥150 words)' : 'Writing Task 1 · Data Report (≥150 words)',
    type: 'writing',
    minWords: 150,
    visual: chartVisual,
    promptEn: isGeneral
      ? `Write a letter of at least 150 words to the coordinator regarding the recent ${meta.topicName} initiative, addressing all three bullet points clearly.`
      : `The chart illustrates key shifts in ${meta.topicName} over the surveyed period. Summarize the information by selecting and reporting the main features, and make comparisons where relevant. Write at least 150 words.`,
    targetVocabulary: isGeneral
      ? ['appreciate', 'however', 'recommend', 'sincerely']
      : ['overall', 'steadily', 'whereas', 'significantly'],
    sampleAnswer: isGeneral
      ? `Dear Coordinator,\n\nI am writing to share constructive feedback regarding last weekend's ${meta.topicName.toLowerCase()} initiative. Overall, I truly appreciated the welcoming atmosphere and the informative keynote talks, which gave residents practical ideas they could apply immediately.\n\nHowever, two logistical issues limited the session's effectiveness. First, the registration queue exceeded forty minutes because only one desk was staffed. Second, the printed materials lacked clear visual diagrams for older attendees.\n\nFor future events, I would strongly recommend introducing QR-code pre-check-in and distributing concise bilingual summaries in advance. Implementing these modest adjustments would significantly enhance participation across the whole community.\n\nYours faithfully,\nAlex Nguyen`
      : `The chart compares shifts in ${meta.topicName.toLowerCase()} across the surveyed timeframe. Overall, there was a pronounced upward trajectory in modern engagement, whereas reliance on traditional methods declined steadily.\n\nAt the outset of the period, traditional models still dominated at ${b1}%, well ahead of modern adoption at ${v1}%. However, by the midpoint of the survey, the gap narrowed significantly as digital adoption climbed to ${v2}% while conventional approaches fell to ${b2}%.\n\nBy the final year, the pattern had completely reversed: modern participation peaked at ${v3}%, surpassing the traditional figure of ${b3}% by a substantial margin. This crossover underscores a decisive structural shift toward more adaptive practices in the sector.`,
    explanation: 'Band 8.0+ Task 1 cần có: (1) Paraphrase đề mở bài, (2) Đoạn Overview nêu xu hướng tổng quát KHÔNG chèn số liệu vụn, (3) 2 đoạn Body so sánh đối chiếu số liệu nổi bật bằng ngôn ngữ miêu tả xu hướng chuẩn (pronounced upward trajectory, whereas, surpass by a substantial margin).',
    examTipVi: 'BẮT BUỘC có đoạn "Overall, ..." để đạt Task Achievement từ Band 7.0 trở lên!'
  };

  const task2 = {
    id: `${meta.id}-w-2`,
    skill: 'writing',
    weight: 2,
    section: 'Writing Task 2 · Academic Essay (≥250 words · 2/3 Weight)',
    type: 'writing',
    minWords: 250,
    promptEn: `In the field of ${meta.topicName}, some commentators argue that rapid technological innovation creates more long-term problems than it solves, while others believe it is the only viable path to sustainable progress.\n\nDiscuss both views and give your own opinion. Write at least 250 words.`,
    targetVocabulary: ['furthermore', 'nevertheless', 'sustainable', 'consequently', 'perspective'],
    sampleAnswer: `Rapid innovation in ${meta.topicName.toLowerCase()} has sparked intense debate worldwide. While critics warn that accelerated transformation can widen inequality and disrupt established standards, I firmly believe that carefully regulated innovation remains indispensable for sustainable progress.\n\nOn the one hand, skepticism toward unchecked technological change is understandable. When organizations adopt new tools prematurely without adequate governance, vulnerable workers may face sudden displacement and privacy risks can escalate. Furthermore, over-reliance on automated systems can erode foundational human judgment if training fails to keep pace with technical upgrades.\n\nNevertheless, rejecting innovation altogether would be far costlier in the long run. Modern challenges in ${meta.topicName.toLowerCase()}—ranging from resource efficiency to global accessibility—simply cannot be resolved through legacy methods alone. Empirical evidence consistently demonstrates that when transparent regulations and lifelong education accompany technological adoption, productivity rises while environmental footprints shrink.\n\nIn conclusion, from my perspective, the central issue is not whether innovation itself is beneficial, but how thoughtfully societies govern it. Consequently, combining robust ethical safeguards with inclusive public investment enables communities to capture the immense benefits of progress while minimizing unintended harm.`,
    explanation: 'Cấu trúc chuẩn Band 8.0+ Discuss Both Views + Opinion: Mở bài paraphrase + Thesis statement rõ ràng; Thân bài 1 phân tích mặt trái (On the one hand... Furthermore...); Thân bài 2 bảo vệ quan điểm cá nhân (Nevertheless... Empirical evidence...); Kết bài tổng hợp & chốt giải pháp.',
    examTipVi: 'Writing Task 2 chiếm 2/3 tổng điểm Writing — hãy dành ít nhất 40 phút, chia đúng 4 đoạn mạch lạc và tránh viết tắt informal.'
  };

  return [task1, task2];
}

function buildIeltsSpeakingTasks(rng, meta) {
  return [
    {
      id: `${meta.id}-sp-1`,
      skill: 'speaking',
      section: 'Speaking Part 1 · Examiner Interview (4–5 mins)',
      type: 'speaking',
      prepSec: 15,
      speakSec: 45,
      accent: meta.accent,
      audioText: `Examiner: Let's talk about ${meta.topicName}. How does this topic affect your daily routine or studies, and has your interest in it changed over the past few years?`,
      promptEn: `Examiner Question: How does ${meta.topicName.toLowerCase()} connect to your daily life or study plans? Has your perspective changed recently?`,
      sampleAnswer: `Actually, ${meta.topicName.toLowerCase()} plays a surprisingly central role in my weekly routine. Over the last couple of years, I have become much more conscious of how global trends shape everyday decisions, so I regularly read concise summaries and discuss practical case studies with my classmates.`,
      explanation: 'IELTS Speaking Part 1 cần trả lời trực diện 2–4 câu, mở rộng bằng ví dụ thực tế cá nhân và dùng thì hiện tại hoàn thành ("have become") để ghi điểm Grammatical Range.',
      examTipVi: 'Bấm ghi âm để AI Whisper chấm 5 trục phát âm chuẩn Anh-Anh / Anh-Mỹ ngay lập tức!'
    },
    {
      id: `${meta.id}-sp-2`,
      skill: 'speaking',
      section: 'Speaking Part 2 · Cue Card Long Turn (1m prep + 2m talk)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 120,
      accent: meta.accent,
      visual: {
        type: 'business_doc',
        docKind: 'IELTS SPEAKING PART 2 · OFFICIAL CUE CARD',
        refCode: `${meta.id.toUpperCase()}-P2`,
        metaRows: [
          { k: 'Preparation Time', v: '1 minute (make brief notes)' },
          { k: 'Speaking Time', v: '1.5 to 2 minutes uninterrupted' }
        ],
        body: `Describe an inspiring project, article, or real-life experience related to ${meta.topicName} that left a lasting impression on you.\n\nYou should say:\n• when and where you encountered it\n• what made its approach distinctive\n• how people around you reacted to it\nand explain why you still remember it vividly today.`
      },
      audioText: `Examiner: Here is your topic card. You have one minute to prepare, and then you will speak for up to two minutes about a memorable project or experience related to ${meta.topicName}.`,
      promptEn: `Speak for 1–2 minutes covering all four prompts on the Cue Card about ${meta.topicName}.`,
      sampleAnswer: `I would like to talk about an eye-opening community workshop on ${meta.topicName.toLowerCase()} that I attended last autumn at our local innovation hub. What truly set it apart was how practical and hands-on every session felt—instead of listening to dry theory, participants collaborated in small teams to solve realistic scenarios. Everyone in my group was genuinely energized, and several attendees ended up launching a follow-up club together. It left such a lasting impression on me because it proved that complex global challenges become far less intimidating when people tackle them creatively step by step.`,
      explanation: 'Mẹo đạt Band 7.5+ Part 2: Dùng cấu trúc kể chuyện có dấu mốc (Setting → What set it apart → Reactions → Lasting impact) và chèn idiom tự nhiên ("eye-opening", "set it apart", "hands-on").',
      examTipVi: 'Dùng nút "Đếm giờ chuẩn bị (60s)" rồi bấm ghi âm nói liền mạch 60–120 giây như thi thật!'
    }
  ];
}

// =========================================================================
// TOEIC ETS 7-PART CURATED CONTENT POOLS (TOPIC-ALIGNED)
// =========================================================================

const TOEIC_PART1_PHOTOS = [
  {
    sceneKey: 'office',
    caption: 'Team Reviewing Charts in Glass Conference Room',
    elements: ['💻 Laptops open on table', '📊 Chart displayed on screen', '👥 Three colleagues seated', '☕ Coffee cups nearby'],
    audioTurns: [
      { speaker: 'Announcer', gender: 'male', accent: 'US', text: 'Look at the picture marked Number One. (A) The colleagues are packing up their briefcases. (B) Several people are seated around a conference table reviewing data. (C) A technician is repairing a broken projector. (D) The meeting room is completely unoccupied.' }
    ],
    options: [
      { text: '(A) Colleagues packing briefcases' },
      { text: '(B) People seated around a conference table reviewing data' },
      { text: '(C) Technician repairing a projector' },
      { text: '(D) Meeting room completely unoccupied' }
    ],
    correctIndex: 1,
    explanation: 'Đáp án (B) mô tả đúng trạng thái đang ngồi quanh bàn họp xem dữ liệu ("seated around a conference table reviewing data"). (A), (C), (D) đều sai hành động/trạng thái.'
  },
  {
    sceneKey: 'warehouse',
    caption: 'Logistics Supervisor Inspecting Stacked Cartons',
    elements: ['📦 Boxes stacked on shelves', '📋 Supervisor holding clipboard', '🦺 High-visibility vest', '🚜 Forklift parked nearby'],
    audioTurns: [
      { speaker: 'Announcer', gender: 'female', accent: 'UK', text: 'Look at the picture marked Number Two. (A) A worker is checking inventory with a clipboard. (B) Boxes are being loaded onto a cargo ship. (C) Customers are paying at a retail counter. (D) Shelves have been completely emptied.' }
    ],
    options: [
      { text: '(A) Worker checking inventory with a clipboard' },
      { text: '(B) Boxes loaded onto a cargo ship' },
      { text: '(C) Customers paying at a counter' },
      { text: '(D) Shelves completely emptied' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Nhân viên đang kiểm kê hàng hóa bằng bảng kẹp tài liệu ("checking inventory with a clipboard").'
  },
  {
    sceneKey: 'airport',
    caption: 'Travelers Checking Departure Board at Terminal',
    elements: ['🛫 Flight schedule screen', '🧳 Rolling luggage cases', '🎫 Boarding passes in hand', '🏢 Bright modern terminal'],
    audioTurns: [
      { speaker: 'Announcer', gender: 'male', accent: 'AU', text: 'Look at the picture marked Number Three. (A) Passengers are boarding a ferry at the harbor. (B) Travelers are looking up at an electronic flight display. (C) Security guards are closing the terminal doors. (D) Luggage is scattered across an empty road.' }
    ],
    options: [
      { text: '(A) Boarding a ferry at harbor' },
      { text: '(B) Looking up at an electronic flight display' },
      { text: '(C) Guards closing terminal doors' },
      { text: '(D) Luggage scattered across a road' }
    ],
    correctIndex: 1,
    explanation: 'Đáp án (B): Hành khách đang nhìn lên bảng điện tử thông báo chuyến bay ("electronic flight display").'
  },
  {
    sceneKey: 'cafe',
    caption: 'Barista Serving Fresh Coffee at Counter',
    elements: ['☕ Espresso machine steaming', '🥐 Pastries under glass case', '👩‍🍳 Barista handing a cup', '🧾 Menu board overhead'],
    audioTurns: [
      { speaker: 'Announcer', gender: 'female', accent: 'US', text: 'Look at the picture marked Number Four. (A) A server is handing a beverage across the counter. (B) Diners are clearing dishes from outdoor benches. (C) A chef is painting the menu wall. (D) All pastries have been sold out.' }
    ],
    options: [
      { text: '(A) Server handing a beverage across the counter' },
      { text: '(B) Diners clearing outdoor benches' },
      { text: '(C) Chef painting the menu wall' },
      { text: '(D) All pastries sold out' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Nhân viên đang đưa đồ uống qua quầy ("handing a beverage across the counter").'
  }
];

const TOEIC_PART2_QR = [
  {
    script: 'Woman: When will the revised quarterly budget be finalized?\nMan: (A) By Thursday afternoon at the latest.\n(B) In the accounting department upstairs.\n(C) Yes, the budget was very affordable.',
    correctIndex: 0,
    explanation: 'Câu hỏi "When" hỏi thời điểm → Đáp án (A) "By Thursday afternoon at the latest" (Chậm nhất chiều thứ Năm). (B) trả lời nơi chốn, (C) lặp từ bẫy "budget".'
  },
  {
    script: 'Man: Could you review the vendor contract before I send it to Legal?\nWoman: (A) The legal office moved last month.\n(B) Sure, email me the latest draft right now.\n(C) No, I have never visited that vendor.',
    correctIndex: 1,
    explanation: 'Câu yêu cầu lịch sự "Could you review...?" → Đáp án (B) đồng ý thực tế ("Sure, email me the latest draft right now"). (A) và (C) là bẫy lặp từ (legal / vendor).'
  },
  {
    script: 'Woman: Who is leading the onboarding session for our new analysts?\nMan: (A) It starts promptly at nine thirty.\n(B) Actually, Marcus from Training volunteered to host it.\n(C) About fifteen new hires attended.',
    correctIndex: 1,
    explanation: 'Câu hỏi "Who" hỏi người phụ trách → Đáp án (B) nêu rõ tên và bộ phận ("Marcus from Training").'
  },
  {
    script: 'Man: Why was the warehouse inspection rescheduled?\nWoman: (A) Because the safety auditor was delayed by snow.\n(B) Next to the main loading dock.\n(C) I inspected the schedule twice.',
    correctIndex: 0,
    explanation: 'Câu hỏi "Why" hỏi nguyên nhân → Đáp án (A) đưa ra lý do trực tiếp ("Because the safety auditor was delayed by snow").'
  },
  {
    script: 'Woman: Haven’t we already ordered toner cartridges for the third-floor printer?\nMan: (A) Let me check the procurement log to be certain.\n(B) The third floor has wonderful lighting.\n(C) Print thirty copies in color, please.',
    correctIndex: 0,
    explanation: 'Bẫy TOEIC Part 2 siêu hay: câu trả lời gián tiếp "Let me check..." (Để tôi kiểm tra sổ mua sắm cho chắc) luôn là đáp án đúng tự nhiên trong môi trường công sở!'
  },
  {
    script: 'Man: Should we book the downtown auditorium or host the seminar virtually?\nWoman: (A) A hybrid format would reach far more clients.\n(B) Yes, I attended the downtown concert.\n(C) The auditorium seats five hundred.',
    correctIndex: 0,
    explanation: 'Câu hỏi lựa chọn "A or B?" không nhất thiết chọn A hoặc B — phương án thứ ba hợp lý ("A hybrid format...") là đáp án ETS chuẩn chỉnh!'
  }
];

const TOEIC_PART5_GRAMMAR = [
  {
    prompt: 'All travel reimbursement forms must be submitted to Finance _______ five business days of returning from a trip.',
    options: [{ text: 'within' }, { text: 'between' }, { text: 'among' }, { text: 'during' }],
    correctIndex: 0,
    explanation: 'Cụm giới từ thời hạn chuẩn TOEIC: "within + khoảng thời gian" (trong vòng 5 ngày làm việc). "during" đi với danh từ sự kiện (during the trip), không đi với số lượng ngày.'
  },
  {
    prompt: 'Ms. Rivera was promoted to Regional Director because she _______ exceeded every quarterly sales target for three years.',
    options: [{ text: 'consistent' }, { text: 'consistently' }, { text: 'consistency' }, { text: 'consist' }],
    correctIndex: 1,
    explanation: 'Trước động từ thường "exceeded" cần một Trạng từ (Adverb) để bổ nghĩa → "consistently" (một cách nhất quán).'
  },
  {
    prompt: '_______ the unexpected port congestion, our logistics partners delivered all priority orders ahead of schedule.',
    options: [{ text: 'Despite' }, { text: 'Although' }, { text: 'Whereas' }, { text: 'Unless' }],
    correctIndex: 0,
    explanation: 'Phía sau là Cụm danh từ ("the unexpected port congestion"), không có động từ chia thì → bắt buộc dùng giới từ nhượng bộ "Despite" (Although/Whereas/Unless cần mệnh đề S+V).'
  },
  {
    prompt: 'The software update will install automatically tonight; _______, employees should save all open documents before leaving.',
    options: [{ text: 'therefore' }, { text: 'however' }, { text: 'instead' }, { text: 'otherwise' }],
    correctIndex: 0,
    explanation: 'Quan hệ nguyên nhân – kết quả sau dấu chấm phẩy: bản cập nhật tự cài tối nay; DO ĐÓ ("therefore") nhân viên nên lưu toàn bộ tài liệu trước khi về.'
  },
  {
    prompt: 'Had the procurement team _______ the supplier’s revised quotation earlier, the factory could have avoided the two-day delay.',
    options: [{ text: 'approved' }, { text: 'approve' }, { text: 'approving' }, { text: 'approval' }],
    correctIndex: 0,
    explanation: 'Đảo ngữ câu điều kiện loại 3 chuẩn TOEIC 800+: "Had + S + V3/ed, S + could have + V3/ed" → "approved".'
  },
  {
    prompt: 'Every attendee who registers before October 15 will receive a _______ digital copy of the conference proceedings.',
    options: [{ text: 'complimentary' }, { text: 'compliment' }, { text: 'complementing' }, { text: 'complimented' }],
    correctIndex: 0,
    explanation: 'Trước cụm danh từ "digital copy" cần tính từ mang nghĩa "miễn phí" → "complimentary" (từ vựng tủ TOEIC Part 5!).'
  },
  {
    prompt: 'Neither the branch managers nor the operations director _______ notified about the temporary security badge change.',
    options: [{ text: 'was' }, { text: 'were' }, { text: 'have' }, { text: 'are' }],
    correctIndex: 0,
    explanation: 'Quy tắc hòa hợp chủ-vị với "Neither A nor B": động từ chia theo chủ ngữ gần nhất B ("the operations director" — số ít) → "was".'
  },
  {
    prompt: 'The marketing analytics dashboard allows executives _______ real-time customer feedback across twelve international markets.',
    options: [{ text: 'to monitor' }, { text: 'monitoring' }, { text: 'monitored' }, { text: 'monitor' }],
    correctIndex: 0,
    explanation: 'Cấu trúc cố định: "allow + somebody + to V" (cho phép ai đó làm gì) → "to monitor".'
  }
];

function buildToeicExamQuestions(rng, meta, fullLength = false) {
  const qs = [];
  const photos = pickManyUnique(rng, TOEIC_PART1_PHOTOS, fullLength ? 4 : 2);
  photos.forEach((ph, i) => {
    const shuf = shuffleWithCorrect(rng, ph.options, ph.correctIndex);
    qs.push({
      id: `${meta.id}-p1-${i + 1}`,
      skill: 'listening',
      section: `Part 1 · Photographs (Mô tả tranh — ${meta.topicVi})`,
      type: 'mcq',
      visual: {
        type: 'scene',
        sceneKey: ph.sceneKey,
        badge: `TOEIC PART 1 · PHOTO #${i + 1}`,
        caption: ph.caption,
        subCaption: `Topic: ${meta.topicName}`,
        elements: ph.elements
      },
      audioTurns: ph.audioTurns,
      transcript: ph.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'Listen to the four statements and select the ONE statement that best describes what you see in the photograph.',
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: ph.explanation,
      examTipVi: 'Mẹo TOEIC Part 1: Tập trung vào động từ V-ing (hành động người) và bị động being + V3 (trạng thái đồ vật).'
    });
  });

  // Part 2: Question-Response
  const p2Items = pickManyUnique(rng, TOEIC_PART2_QR, fullLength ? 5 : 3);
  p2Items.forEach((item, i) => {
    qs.push({
      id: `${meta.id}-p2-${i + 1}`,
      skill: 'listening',
      section: 'Part 2 · Question-Response (Hỏi – Đáp phản xạ ETS)',
      type: 'mcq',
      audioText: item.script,
      transcript: item.script,
      promptEn: 'Listen to the question and three spoken responses. Mark the best response (A), (B), or (C).',
      options: [
        { id: 'A', text: 'Response (A)' },
        { id: 'B', text: 'Response (B)' },
        { id: 'C', text: 'Response (C)' }
      ],
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      examTipVi: 'Mẹo TOEIC Part 2: Bắt 2 từ đầu câu hỏi (When/Who/Why/Could you) và loại ngay đáp án lặp từ đồng âm!'
    });
  });

  // Part 3: Short Workplace Conversation (Topic-contextualized!)
  const org = pick(rng, ORG_NAMES);
  const f = pick(rng, PERSON_F);
  const m = pick(rng, PERSON_M);
  const discount = pick(rng, [15, 20, 25]);
  const day = pick(rng, DAYS.slice(0, 5));
  const p3Turns = [
    { speaker: 'Woman', gender: 'female', accent: 'US', text: `Hi ${m.split(' ')[0]}, did you see the client inquiry about our upcoming ${meta.topicName.toLowerCase()} package at ${org}?` },
    { speaker: 'Man', gender: 'male', accent: 'UK', text: `Yes, I reviewed it this morning. They want to upgrade to the premium tier, provided we can offer a ${discount} percent corporate discount and complete onboarding by ${day}.` },
    { speaker: 'Woman', gender: 'female', accent: 'US', text: `Finance already approved the ${discount} percent tier for annual contracts. I'll send them the signed proposal right after lunch so our engineers can start tomorrow.` }
  ];
  qs.push(
    {
      id: `${meta.id}-p3-1`,
      skill: 'listening',
      section: `Part 3 · Workplace Conversation (${meta.topicName})`,
      type: 'mcq',
      audioTurns: p3Turns,
      transcript: p3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: `Hai đồng nghiệp tại ${org} trao đổi yêu cầu nâng cấp gói ${meta.topicVi}: khách hàng muốn giảm ${discount}% cho doanh nghiệp và hoàn tất triển khai trước thứ ${day}. Phòng Tài chính đã duyệt mức giảm cho hợp đồng năm; cô ấy sẽ gửi đề xuất ngay sau bữa trưa.`,
      promptEn: 'What condition did the client request for upgrading to the premium tier?',
      options: [
        { id: 'A', text: `A ${discount}% corporate discount and onboarding by ${day}` },
        { id: 'B', text: 'A six-month free trial with no annual contract' },
        { id: 'C', text: 'Replacing the engineering team next quarter' },
        { id: 'D', text: 'Relocating the meeting to another branch' }
      ],
      correctIndex: 0,
      explanation: `Người nam nêu rõ điều kiện: "provided we can offer a ${discount} percent corporate discount and complete onboarding by ${day}."`,
      examTipVi: 'Cụm điều kiện "provided (that)..." = "if..." — cực hay xuất hiện trong TOEIC Part 3!'
    },
    {
      id: `${meta.id}-p3-2`,
      skill: 'listening',
      section: `Part 3 · Workplace Conversation (${meta.topicName})`,
      type: 'mcq',
      audioTurns: p3Turns,
      transcript: p3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'What will the woman most likely do right after lunch?',
      options: [
        { id: 'A', text: 'Send the signed proposal to the client' },
        { id: 'B', text: 'Ask Finance to cancel the annual discount' },
        { id: 'C', text: 'Delay the engineering kickoff until next month' },
        { id: 'D', text: 'Interview a new client manager' }
      ],
      correctIndex: 0,
      explanation: `Lượt cuối của người nữ: "I'll send them the signed proposal right after lunch..."`,
      examTipVi: 'Câu hỏi "What will the man/woman do next?" luôn nằm ở 1–2 câu cuối hội thoại.'
    }
  );

  // Part 4: Short Talk / Announcement with Graphic Schedule
  const gateRoom = pick(rng, ['Grand Hall B', 'Conference Suite 305', 'Innovation Lab 2A']);
  const p4Turns = [
    { speaker: 'Announcer', gender: 'female', accent: 'AU', text: `Attention all staff attending the ${meta.topicName} Briefing at ${org}. Due to an urgent audio-visual upgrade in Main Auditorium A, this afternoon's keynote has been relocated to ${gateRoom}.` },
    { speaker: 'Announcer', gender: 'female', accent: 'AU', text: `Refreshments will still be served at 2:00 p.m., and slide decks are already available for download on the intranet portal. Please bring your employee ID badge for express check-in.` }
  ];
  qs.push({
    id: `${meta.id}-p4-1`,
    skill: 'listening',
    section: 'Part 4 · Office Announcement + Graphic Schedule',
    type: 'mcq',
    visual: {
      type: 'table_matrix',
      title: `${org} — Afternoon Briefing Schedule`,
      unit: 'Updated Today',
      headers: ['Time', 'Session', 'Original Room', 'Status'],
      rows: [
        ['14:00', 'Networking & Refreshments', 'Atrium Lounge', 'On Schedule'],
        ['14:30', `${meta.topicName} Keynote`, 'Main Auditorium A', 'Relocated (Listen)'],
        ['16:00', 'Q&A Workshop', 'Boardroom C', 'Confirmed']
      ]
    },
    audioTurns: p4Turns,
    transcript: p4Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
    promptEn: 'Look at the graphic. Where will the 14:30 keynote session now take place?',
    options: [
      { id: 'A', text: gateRoom },
      { id: 'B', text: 'Main Auditorium A' },
      { id: 'C', text: 'Atrium Lounge' },
      { id: 'D', text: 'Boardroom C' }
    ],
    correctIndex: 0,
    explanation: `Thông báo nói rõ buổi Keynote lúc 14:30 bị dời khỏi Main Auditorium A sang ${gateRoom} vì nâng cấp thiết bị nghe nhìn.`,
    examTipVi: 'Câu hỏi Graphic Part 4 luôn yêu cầu kết hợp thông tin trên bảng (14:30 Keynote) với thay đổi mới nhất trong băng ghi âm!'
  });

  // Part 5: Incomplete Sentences (4–6 Grammar & Business Vocab Questions)
  const p5List = pickManyUnique(rng, TOEIC_PART5_GRAMMAR, fullLength ? 7 : 4);
  p5List.forEach((g, i) => {
    const shuf = shuffleWithCorrect(rng, g.options, g.correctIndex);
    qs.push({
      id: `${meta.id}-p5-${i + 1}`,
      skill: 'reading',
      section: 'Part 5 · Incomplete Sentences (Ngữ pháp & Từ vựng Công sở)',
      type: 'mcq',
      promptEn: g.prompt,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: g.explanation,
      examTipVi: 'Mẹo TOEIC Part 5: Xác định từ loại cần điền (Danh/Động/Tính/Trạng) trước khi dịch nghĩa cả câu để tiết kiệm tối đa 20 giây/câu.'
    });
  });

  // Part 6 & Part 7: Authentic Business Email & Memo Reading Comprehension (Single + Double Passage!)
  const month = pick(rng, MONTHS);
  const feeAmount = pick(rng, ['$1,250', '$1,890', '$2,400', '$3,150']);
  const docEmail = {
    type: 'business_doc',
    docKind: 'TOEIC PART 6 & 7 · OFFICIAL CORPORATE MEMO & EMAIL',
    refCode: `MEMO-${meta.examNumber}`,
    metaRows: [
      { k: 'From', v: `${f} <operations@${org.toLowerCase().replace(/\s+/g, '')}.com>` },
      { k: 'To', v: `All ${meta.topicName} Team Leads` },
      { k: 'Date', v: `${month} 12` },
      { k: 'Subject', v: `Q3 Upgrade Rollout & Budget Allocation (${feeAmount})` }
    ],
    body: `Dear Colleagues,\n\nFollowing last week's performance audit in ${meta.topicName.toLowerCase()}, leadership has approved an additional ${feeAmount} per department to modernize our workflow tools starting ${month} 25.\n\n[Blank 1] Every team lead must submit an itemized equipment request through the internal portal no later than ${month} 18 so Procurement can consolidate bulk orders.\n\nPlease note that requests submitted after the deadline will be deferred to Q4. If your branch requires customized staff training before launch, contact ${m} in Learning & Development to reserve a workshop slot.\n\nBest regards,\n${f}\nDirector of Operations, ${org}`
  };

  qs.push(
    {
      id: `${meta.id}-p6-1`,
      skill: 'reading',
      section: 'Part 6 · Text Completion (Hoàn chỉnh Email Công sở)',
      type: 'mcq',
      visual: docEmail,
      promptEn: 'Choose the best sentence to insert at [Blank 1] to maintain logical coherence in the memo:',
      options: [
        { id: 'A', text: 'To ensure timely delivery, we are streamlining the approval steps this quarter.' },
        { id: 'B', text: 'The cafeteria menu will be updated with seasonal salads next Tuesday.' },
        { id: 'C', text: 'Last year’s holiday party attracted over two hundred guests.' },
        { id: 'D', text: 'All international flights have been suspended until further notice.' }
      ],
      correctIndex: 0,
      explanation: `Câu chèn [Blank 1] phải nối mạch giữa câu phê duyệt ngân sách mua công cụ và câu nộp đề xuất mua sắm tập trung ("streamlining the approval steps" → "submit an itemized request").`,
      examTipVi: 'Câu hỏi chèn câu Part 6 luôn liên kết chặt với câu NGAY TRƯỚC và NGAY SAU ô trống.'
    },
    {
      id: `${meta.id}-p7-1`,
      skill: 'reading',
      section: `Part 7 · Reading Comprehension (${meta.topicName})`,
      type: 'mcq',
      visual: docEmail,
      promptEn: `What will happen if a team lead submits an equipment request on ${month} 20?`,
      options: [
        { id: 'A', text: 'The request will be postponed until the fourth quarter' },
        { id: 'B', text: 'The department will receive double the budget allocation' },
        { id: 'C', text: 'Procurement will deliver the tools by express courier' },
        { id: 'D', text: `${m} will automatically approve the request` }
      ],
      correctIndex: 0,
      explanation: `Hạn chót là ${month} 18 ("no later than ${month} 18"), và email nêu rõ: "requests submitted after the deadline will be deferred to Q4" ("deferred" = "postponed").`,
      examTipVi: 'Từ đồng nghĩa tủ TOEIC Part 7: defer = postpone (hoãn lại); itemized = detailed (liệt kê chi tiết); consolidate = combine (gộp lại).'
    },
    {
      id: `${meta.id}-p7-2`,
      skill: 'reading',
      section: `Part 7 · Reading Comprehension (${meta.topicName})`,
      type: 'mcq',
      visual: docEmail,
      promptEn: `Why should a branch contact ${m}?`,
      options: [
        { id: 'A', text: 'To schedule tailored staff training ahead of the rollout' },
        { id: 'B', text: 'To dispute the Q3 performance audit findings' },
        { id: 'C', text: 'To request a personal reimbursement' },
        { id: 'D', text: 'To transfer funds to another branch' }
      ],
      correctIndex: 0,
      explanation: `Đoạn cuối: "If your branch requires customized staff training before launch, contact ${m} in Learning & Development to reserve a workshop slot." ("customized" = "tailored"; "before launch" = "ahead of the rollout").`,
      examTipVi: 'Quét nhanh tên riêng (${m}) trong văn bản để định vị chính xác câu chứa đáp án trong 5 giây!'
    }
  );

  return qs;
}

// =========================================================================
// VSTEP MOET (B1 / B2 / C1) 4-SKILL EXAM COMPOSER
// =========================================================================

function buildVstepExamQuestions(rng, meta) {
  const city = pick(rng, ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hue', 'Can Tho']);
  const uni = pick(rng, ['Vietnam National University', 'University of Foreign Languages', 'National Economics University', 'Ho Chi Minh City University of Education']);
  const f = pick(rng, PERSON_F);
  const m = pick(rng, PERSON_M);
  const pct = pick(rng, [38, 46, 54, 62]);

  // Listening Part 1: Short Announcement
  const l1Turns = [
    { speaker: 'Announcer', gender: 'female', accent: 'UK', text: `Good afternoon, students of ${uni}. Please be advised that the seminar on ${meta.topicName}, originally scheduled for Friday morning in Hall 1, has been moved to Saturday at 8:30 a.m. in Lecture Theatre B2. Registration remains free, and e-certificates will be emailed to all attendees who sign the attendance sheet.` }
  ];

  // Listening Part 2: Conversation
  const l2Turns = [
    { speaker: 'Student A', gender: 'male', accent: 'US', text: `Hey ${f.split(' ')[0]}, are you joining the volunteer campaign on ${meta.topicName.toLowerCase()} in ${city} this weekend?` },
    { speaker: 'Student B', gender: 'female', accent: 'UK', text: `I really wanted to, because the topic directly connects to my graduation paper. Unfortunately, I have to help my cousin move apartments on Saturday morning, so I signed up for the Sunday afternoon shift instead.` },
    { speaker: 'Student A', gender: 'male', accent: 'US', text: `Great! I'm on the Sunday afternoon team too—we're distributing bilingual guidebooks and interviewing local residents.` }
  ];

  // Listening Part 3: Academic Mini-Lecture
  const l3Turns = [
    { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `In today's lecture on ${meta.topicName}, let us consider why public awareness campaigns often fall short of behavioral change. A 2025 survey across Southeast Asian universities showed that ${pct}% of young adults understood the issue thoroughly, yet fewer than a quarter altered their weekly habits.` },
    { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `Psychologists refer to this phenomenon as the "value–action gap." Bridging it requires making sustainable choices convenient, socially visible, and financially rewarding rather than relying solely on fear-based warnings.` }
  ];

  // VSTEP Reading Passage (Academic + Vietnam/Global context)
  const readingPassage = [
    `Across rapidly developing cities such as ${city}, debates surrounding ${meta.topicName} have moved from specialist journals into everyday public conversation. Over the past five years, municipal planners and universities have jointly piloted community-centered initiatives aimed at turning policy goals into practical daily habits.`,
    `One striking finding from these collaborations is that peer networks consistently outperform top-down posters in motivating young citizens. When students observe classmates adopting constructive practices—whether sharing verified information, conserving resources, or mentoring younger learners—participation spreads organically across campuses.`,
    `Nevertheless, scholars caution against treating grassroots enthusiasm as a substitute for institutional investment. Without reliable infrastructure, clear incentives, and transparent evaluation, even the most energetic volunteer efforts tend to lose momentum after their first year. Long-term progress therefore depends on aligning community energy with sustained public support.`
  ].join('\n\n');

  const qs = [
    // Listening Part 1
    {
      id: `${meta.id}-vl-1`,
      skill: 'listening',
      section: 'VSTEP Listening Part 1 · Short Announcement (Nghe 1 lần)',
      type: 'mcq',
      audioTurns: l1Turns,
      transcript: l1Turns[0].text,
      promptEn: 'When and where will the seminar on ' + meta.topicName + ' take place?',
      options: [
        { id: 'A', text: 'Saturday at 8:30 a.m. in Lecture Theatre B2' },
        { id: 'B', text: 'Friday morning in Hall 1' },
        { id: 'C', text: 'Saturday afternoon online only' },
        { id: 'D', text: 'Friday at 8:30 a.m. in Lecture Theatre B2' }
      ],
      correctIndex: 0,
      explanation: `Thông báo dời lịch từ sáng thứ Sáu ở Hội trường 1 sang sáng thứ Bảy 8:30 tại Giảng đường B2 ("moved to Saturday at 8:30 a.m. in Lecture Theatre B2").`,
      examTipVi: 'VSTEP Listening Part 1 gồm 8 thông báo ngắn, mỗi thông báo CHỈ nghe 1 lần — chú ý ngay các từ thay đổi lịch (moved to, rescheduled, cancelled).'
    },
    // Listening Part 2
    {
      id: `${meta.id}-vl-2`,
      skill: 'listening',
      section: 'VSTEP Listening Part 2 · Conversation (Hội thoại thực tế)',
      type: 'mcq',
      audioTurns: l2Turns,
      transcript: l2Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'Why did the woman choose the Sunday afternoon shift?',
      options: [
        { id: 'A', text: 'She has to help her cousin move on Saturday morning' },
        { id: 'B', text: 'She is not interested in the campaign topic' },
        { id: 'C', text: 'The Saturday shift was already completely full' },
        { id: 'D', text: 'She needs to submit her graduation paper on Saturday' }
      ],
      correctIndex: 0,
      explanation: `Bạn nữ giải thích rõ: "Unfortunately, I have to help my cousin move apartments on Saturday morning, so I signed up for the Sunday afternoon shift instead."`,
      examTipVi: 'VSTEP Part 2 thường hỏi lý do từ chối/đổi lịch sau từ nối "Unfortunately / Actually / Because".'
    },
    // Listening Part 3
    {
      id: `${meta.id}-vl-3`,
      skill: 'listening',
      section: 'VSTEP Listening Part 3 · Academic Lecture (Bài giảng học thuật)',
      type: 'mcq',
      audioTurns: l3Turns,
      transcript: l3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'What does the lecturer mean by the "value–action gap"?',
      options: [
        { id: 'A', text: 'People understand an issue well but still rarely change their daily behavior' },
        { id: 'B', text: 'Young adults disagree with universities on financial rewards' },
        { id: 'C', text: 'Fear-based warnings are the fastest way to change public habits' },
        { id: 'D', text: 'Less than a quarter of students have heard of the topic' }
      ],
      correctIndex: 0,
      explanation: `Bài giảng định nghĩa rõ: ${pct}% người trẻ hiểu rõ vấn đề nhưng chưa tới 1/4 thay đổi thói quen hàng tuần — khoảng cách giữa nhận thức (value) và hành động (action).`,
      examTipVi: 'VSTEP Part 3 (phân loại B2→C1) chuyên hỏi định nghĩa thuật ngữ học thuật và thái độ giảng viên.'
    },

    // Reading Passage (4 authentic VSTEP question types: Main Idea, Detail, Vocabulary-in-Context, Inference!)
    {
      id: `${meta.id}-vr-1`,
      skill: 'reading',
      section: 'VSTEP Reading · Main Idea (Ý chính toàn bài)',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'What is the main idea of the passage?',
      options: [
        { id: 'A', text: `Lasting progress in ${meta.topicName.toLowerCase()} requires combining peer engagement with institutional support` },
        { id: 'B', text: 'Top-down posters are the most effective tool for changing student habits' },
        { id: 'C', text: 'Volunteer projects should replace government infrastructure completely' },
        { id: 'D', text: `Universities in ${city} have ended all community collaborations` }
      ],
      correctIndex: 0,
      explanation: `Đoạn 2 nhấn mạnh sức mạnh mạng lưới bạn bè (peer networks), đoạn 3 nhấn mạnh không thể thiếu đầu tư thể chế & hạ tầng, câu chốt tổng hợp cả hai yếu tố.`,
      examTipVi: 'Câu Main Idea trong VSTEP Reading luôn bao quát cả đoạn 2 lẫn đoạn 3 (tránh chọn đáp án quá cực đoan kiểu "completely / only").'
    },
    {
      id: `${meta.id}-vr-2`,
      skill: 'reading',
      section: 'VSTEP Reading · Vocabulary in Context (Từ vựng theo ngữ cảnh)',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'The phrase "lose momentum" in Paragraph 3 is closest in meaning to:',
      options: [
        { id: 'A', text: 'gradually weaken and slow down' },
        { id: 'B', text: 'expand rapidly into new regions' },
        { id: 'C', text: 'secure immediate public funding' },
        { id: 'D', text: 'become officially mandatory' }
      ],
      correctIndex: 0,
      explanation: `Trong câu "even the most energetic volunteer efforts tend to lose momentum after their first year" → mất đà, suy yếu dần ("gradually weaken and slow down").`,
      examTipVi: 'Dạng "closest in meaning" là mỏ điểm dễ ăn của VSTEP: thay thử 4 đáp án vào câu gốc để kiểm tra logic tương phản ("even the most energetic...").'
    },
    {
      id: `${meta.id}-vr-3`,
      skill: 'reading',
      section: 'VSTEP Reading · Inference (Suy luận B2–C1)',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'What can be inferred about top-down promotional posters from Paragraph 2?',
      options: [
        { id: 'A', text: 'They are less persuasive to young people than seeing peers act' },
        { id: 'B', text: 'They are completely illegal on university campuses' },
        { id: 'C', text: 'They cost more than municipal infrastructure projects' },
        { id: 'D', text: 'They guarantee organic participation within one week' }
      ],
      correctIndex: 0,
      explanation: `Đoạn 2: "peer networks consistently outperform top-down posters in motivating young citizens" → áp phích áp đặt kém thuyết phục hơn ảnh hưởng từ bạn bè đồng trang lứa.`,
      examTipVi: 'Từ khóa "outperform X" = hoạt động hiệu quả hơn X → suy ra X kém hiệu quả hơn.'
    },

    // Writing Task 1 (Letter / Email — 1/3 weight, >=120 words)
    {
      id: `${meta.id}-vw-1`,
      skill: 'writing',
      weight: 1,
      section: 'VSTEP Writing Task 1 · Interactive Email / Letter (≥120 từ · Trọng số 1/3)',
      type: 'writing',
      minWords: 120,
      visual: {
        type: 'business_doc',
        docKind: 'VSTEP WRITING TASK 1 · OFFICIAL PROMPT EMAIL',
        refCode: `${meta.id.toUpperCase()}-T1`,
        metaRows: [
          { k: 'From', v: `English Pen-friend (${f.split(' ')[0]})` },
          { k: 'Subject', v: `Your thoughts on ${meta.topicName} in Vietnam?` },
          { k: 'Requirement', v: 'Write at least 120 words (20 minutes)' }
        ],
        body: `Hi there,\n\nI'm preparing a short presentation for my college club about ${meta.topicName.toLowerCase()} in Vietnam. Could you tell me:\n1. How important is this issue among young people in your city?\n2. What is one practical initiative or habit you have personally tried?\n3. What advice would you give to international students visiting Vietnam?\n\nLooking forward to your reply!\nWarmly, ${f.split(' ')[0]}`
      },
      promptEn: `Read the email from ${f.split(' ')[0]} and write a natural, well-structured reply of at least 120 words answering ALL three questions.`,
      targetVocabulary: ['delighted', 'personally', 'initiative', 'recommend'],
      sampleAnswer: `Dear ${f.split(' ')[0]},\n\nI was delighted to hear from you and excited to learn about your upcoming club presentation! Here in ${city}, ${meta.topicName.toLowerCase()} has become a major talking point among university students, especially through youth clubs and campus workshops.\n\nPersonally, I recently joined a weekend community initiative focused on sharing practical, easy-to-follow tips with local families. Not only did it help me build teamwork skills, but it also showed me how small everyday actions truly add up.\n\nIf international students visit Vietnam, I would strongly recommend attending a local university exchange event and observing how communities blend modern innovation with traditional hospitality. Please let me know if you need any photos or statistics for your slides!\n\nBest wishes,\nMinh`,
      explanation: 'VSTEP Writing Task 1 (1/3 điểm): Trả lời ĐỦ 3 câu hỏi gợi ý, giữ đúng văn phong thân mật (informal/semi-formal) với bạn bè, dùng cấu trúc đảo ngữ ("Not only did it...") để kéo điểm lên B2–C1!',
      examTipVi: 'Thiếu 1 trong 3 ý hỏi của bức thư sẽ bị trừ nặng tiêu chí Task Fulfillment!'
    },

    // Writing Task 2 (Argumentative Essay — 2/3 weight, >=250 words)
    {
      id: `${meta.id}-vw-2`,
      skill: 'writing',
      weight: 2,
      section: 'VSTEP Writing Task 2 · Essay (≥250 từ · Trọng số 2/3)',
      type: 'writing',
      minWords: 250,
      promptEn: `Many experts observe that rapid changes in ${meta.topicName.toLowerCase()} bring both remarkable opportunities and serious challenges for young people today.\n\nWrite an essay of at least 250 words discussing the main benefits and drawbacks of this trend, and propose practical measures for individuals and schools.`,
      targetVocabulary: ['moreover', 'drawback', 'consequently', 'practical', 'sustainable'],
      sampleAnswer: `In recent decades, developments in ${meta.topicName.toLowerCase()} have reshaped how young people learn, collaborate, and prepare for future careers. While this transformation generates undeniable advantages, it also introduces notable challenges that require proactive responses from both individuals and educational institutions.\n\nOn the positive side, modern advances broaden access to knowledge and empower learners to solve real-world problems efficiently. Students today can connect with international mentors, analyze reliable data in seconds, and participate in global communities regardless of geographical boundaries. Moreover, early exposure to contemporary practices fosters critical thinking and adaptability—two qualities highly prized in today's dynamic workforce.\n\nHowever, several drawbacks warrant careful attention. Rapid shifts can create pressure and widen disparities between well-funded urban schools and under-resourced regions. Without structured guidance, learners may feel overwhelmed by conflicting information or prioritize speed over deep understanding.\n\nTo maximize the benefits while curbing these risks, coordinated action is essential. Schools should embed hands-on project learning and digital literacy into the core curriculum, while students ought to cultivate disciplined self-reflection and verify sources critically. Consequently, combining institutional support with personal responsibility will ensure sustainable growth for the next generation.`,
      explanation: 'VSTEP Writing Task 2 chiếm 2/3 tổng điểm Writing! Mẫu bài đạt C1 nhờ mở bài rõ ràng, 2 thân bài cân đối (Benefits + Drawbacks), 1 đoạn giải pháp cụ thể (Measures), từ nối học thuật phong phú và chính xác.',
      examTipVi: 'Hãy viết ít nhất 260–300 từ (tránh dưới 250 từ bị phạt điểm độ dài) và chừa 3 phút cuối soát lỗi thì & chủ-vị.'
    },

    // Speaking Part 2: Solution Discussion (Unique signature of Vietnam VSTEP!)
    {
      id: `${meta.id}-vsp-2`,
      skill: 'speaking',
      section: 'VSTEP Speaking Part 2 · Solution Discussion (Thảo luận giải pháp — 3 lựa chọn)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 120,
      accent: 'UK',
      visual: {
        type: 'process_flow',
        headerLabel: 'VSTEP Speaking Part 2 · Chọn 1 Giải Pháp Tối Ưu & Lý Giải',
        title: `Situation: Organizing a Youth Activity on ${meta.topicName}`,
        steps: [
          { title: 'Option A: Workshop', detail: 'Interactive hands-on lab' },
          { title: 'Option B: Online Hub', detail: 'Short video & quiz campaign' },
          { title: 'Option C: Field Trip', detail: 'Site visit & expert talk' },
          { title: 'Your Verdict', detail: 'Pick 1 + refute other 2' }
        ]
      },
      audioText: `Examiner: Situation. Your university club wants to raise awareness about ${meta.topicName}. Three options are suggested: hosting an interactive workshop, launching an online campaign, or organizing a field trip. Which option do you think is the best choice?`,
      promptEn: `Choose the BEST option among (A) Interactive Workshop, (B) Online Campaign, and (C) Field Trip. Explain why you choose it and why the other two options are less suitable.`,
      sampleAnswer: `If I were in charge of organizing this student activity on ${meta.topicName.toLowerCase()}, I would definitely opt for hosting an interactive workshop on campus. First of all, a hands-on workshop is cost-effective and allows students to ask questions directly and apply new skills immediately. Although an online campaign can reach a wider audience, people often scroll past social media posts without genuine engagement. Meanwhile, a field trip sounds exciting, yet transportation costs and tight academic schedules would exclude many students. Therefore, an interactive workshop strikes the best balance between depth, accessibility, and budget.`,
      explanation: 'Công thức ăn trọn điểm B2–C1 cho VSTEP Speaking Part 2: (1) Nêu tình huống & chọn 1 phương án ngay câu đầu; (2) Đưa 2 lý do ủng hộ có ví dụ; (3) Giải thích ngắn gọn tại sao KHÔNG chọn 2 phương án còn lại (nhượng bộ "Although...").',
      examTipVi: 'BẮT BUỘC nhận xét cả 2 phương án không chọn để đạt điểm tiêu chí Task Fulfillment bậc B2–C1!'
    },

    // Speaking Part 3: Topic Development with Official Visual Mind-Map!
    {
      id: `${meta.id}-vsp-3`,
      skill: 'speaking',
      section: 'VSTEP Speaking Part 3 · Topic Development + Mind-Map (Phát triển chủ đề)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 180,
      accent: 'UK',
      visual: {
        type: 'mind_map',
        headerLabel: `VSTEP Speaking Part 3 · Sơ Đồ Tư Duy (${meta.topicVi})`,
        centerTopic: meta.topicName,
        branches: [
          'Practical Skill Growth',
          'Community & Global Impact',
          'Long-term Cost Savings',
          'Your Own Idea (+ Follow-up)'
        ]
      },
      audioText: `Examiner: In Part Three, you will develop the topic: Why ${meta.topicName} matters for modern society. You may use the three ideas in the mind-map and add your own idea. Follow-up question: How can young people contribute effectively?`,
      promptEn: `Develop the topic using the visual Mind-Map ("${meta.topicName}") plus your own idea, then answer the follow-up question: "What role should universities play in supporting this effort?"`,
      sampleAnswer: `There is no denying that ${meta.topicName.toLowerCase()} plays an increasingly vital role in shaping modern society. To begin with, engaging with this field accelerates practical skill growth, equipping students with analytical habits they can transfer to any workplace. Secondly, it creates measurable community and global impact by connecting local actions to international standards. Another crucial benefit is long-term cost efficiency, since preventive planning consistently saves resources down the road. Beyond these three points, I would also add personal fulfillment—contributing to meaningful progress builds confidence and purpose. Regarding universities, they should integrate real-world community projects into credit courses so students learn by doing rather than memorizing theory alone.`,
      explanation: 'VSTEP Speaking Part 3 (phân loại C1): Triển khai mượt cả 3 nhánh Mind-Map + 1 ý riêng bằng từ nối rõ (To begin with / Secondly / Another crucial benefit / Beyond these three points) rồi chốt câu hỏi mở rộng (Follow-up).',
      examTipVi: 'Sử dụng sơ đồ Mind-Map trực quan ngay phía trên để giữ mạch nói tự tin suốt 2–3 phút mà không bị bí ý!'
    }
  ];

  return qs;
}

/**
 * Build a complete, deterministic, topic-aligned CBT exam from any of the 1,500 catalog entries.
 * Cached cleanly via bounded LRU + registered in resourceLifecycleManager.
 */
export function buildEnglishExamFromMeta(examMeta, { fullLength = false } = {}) {
  markSubsystemActive('english_pro_1500_exam_engine');
  if (!examMeta || !examMeta.id) return null;

  const cacheKey = `${examMeta.id}:${fullLength ? 'full' : 'std'}`;
  if (GENERATED_EXAM_LRU.has(cacheKey)) {
    const hit = GENERATED_EXAM_LRU.get(cacheKey);
    GENERATED_EXAM_LRU.delete(cacheKey);
    GENERATED_EXAM_LRU.set(cacheKey, hit);
    return hit;
  }

  const rng = createRng(examMeta.seed || 12345);
  let questions = [];

  if (examMeta.track === 'ielts') {
    const p1 = pick(rng, IELTS_PART1_SCENARIOS).build(rng, examMeta);
    const p34 = pick(rng, IELTS_PART3_4_LECTURES).build(rng, examMeta);
    const readingQs = buildIeltsReadingPassage(rng, examMeta, 1);
    const writingQs = buildIeltsWritingTasks(rng, examMeta);
    const speakingQs = buildIeltsSpeakingTasks(rng, examMeta);

    const l1 = {
      id: `${examMeta.id}-l-1`,
      skill: 'listening',
      section: 'Listening Part 1 · Everyday Dialogue (Nghe 1 lần)',
      type: 'mcq',
      visual: {
        type: 'scene',
        sceneKey: pick(rng, ['library', 'airport', 'office', 'school']),
        badge: `IELTS LISTENING PART 1 · ${examMeta.subFormat.toUpperCase()}`,
        caption: p1.q1.promptEn.slice(0, 42),
        subCaption: `Topic: ${examMeta.topicName}`,
        elements: ['🎧 Multi-Accent UK/AU/US', '🔔 1 lượt nghe chuẩn thi thật', '📝 Chú ý bẫy sửa thông tin', '✅ Kiểm tra số & ngày']
      },
      audioIntroEn: 'Section One. You will hear a conversation between two speakers.',
      audioTurns: p1.audioTurns,
      transcript: p1.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: p1.transcriptVi,
      ...p1.q1
    };
    const l2 = {
      id: `${examMeta.id}-l-2`,
      skill: 'listening',
      section: 'Listening Part 1 · Form / Note Completion',
      audioTurns: p1.audioTurns,
      transcript: p1.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: p1.transcriptVi,
      ...p1.q2
    };
    const l3 = {
      id: `${examMeta.id}-l-3`,
      skill: 'listening',
      section: 'Listening Part 3/4 · Academic Discussion & Lecture',
      type: 'mcq',
      audioIntroEn: 'Section Four. Listen carefully and answer the academic questions.',
      audioTurns: p34.audioTurns,
      transcript: p34.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: p34.transcriptVi,
      ...p34.q1
    };
    const l4 = {
      id: `${examMeta.id}-l-4`,
      skill: 'listening',
      section: 'Listening Part 3/4 · Paraphrase & Inference',
      type: 'mcq',
      audioTurns: p34.audioTurns,
      transcript: p34.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: p34.transcriptVi,
      ...p34.q2
    };

    questions = [l1, l2, l3, l4, ...readingQs, ...writingQs, ...speakingQs];
    if (fullLength) {
      const extraReading = buildIeltsReadingPassage(rng, examMeta, 2);
      questions = [l1, l2, l3, l4, ...readingQs, ...extraReading, ...writingQs, ...speakingQs];
    }
  } else if (examMeta.track === 'toeic') {
    questions = buildToeicExamQuestions(rng, examMeta, fullLength);
  } else {
    questions = buildVstepExamQuestions(rng, examMeta);
    if (fullLength) {
      const extraRead = buildIeltsReadingPassage(rng, examMeta, 2)
        .filter((q) => q.type === 'mcq')
        .map((q, idx) => ({ ...q, id: `${examMeta.id}-vr-ext-${idx + 1}`, section: 'VSTEP Reading Passage 2 · Academic Comprehension' }));
      questions = [...questions.slice(0, 6), ...extraRead, ...questions.slice(6)];
    }
  }

  const built = {
    ...examMeta,
    durationMinutes: fullLength ? Math.min(90, examMeta.durationMinutes * 2) : examMeta.durationMinutes,
    totalQuestions: questions.length,
    questions
  };

  if (GENERATED_EXAM_LRU.size >= MAX_CACHE_EXAMS) {
    const oldestKey = GENERATED_EXAM_LRU.keys().next().value;
    if (oldestKey) GENERATED_EXAM_LRU.delete(oldestKey);
  }
  GENERATED_EXAM_LRU.set(cacheKey, built);
  return built;
}
