/**
 * englishExamContentBank.js — Authentic Multi-Passage Exam Composer for
 * 500 IELTS (Cambridge Academic & GT) + 500 TOEIC (ETS 7-Part, 25 Topics) + 500 VSTEP (MOET B1–C1).
 *
 * Pure authentic English exam wording inside passages, prompts & audio scripts;
 * crisp publication-grade visual artworks/charts/business documents/mind-maps;
 * rich Vietnamese exam-hall explanations & academic vocabulary notes.
 */

import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';
import { expandEnglishExamTo100 } from './english100QuestionComposer.js';

const GENERATED_EXAM_LRU = new Map();
const MAX_CACHE_EXAMS = 24;

registerSubsystem({
  id: 'english_pro_1500_exam_engine',
  name: 'Kho 1,500 Đề Thi IELTS · TOEIC · VSTEP CBT',
  category: 'data',
  estMemoryMB: 1.8,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    GENERATED_EXAM_LRU.clear();
  }
});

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
// 1. AUTHENTIC CAMBRIDGE-STYLE IELTS READING PASSAGE BANK (8 REAL PASSAGES — UPDATED 2026)
// =========================================================================
const IELTS_READING_PASSAGES = [
  {
    title: 'Adaptive AI Tutors and Metacognitive Independence in Modern Classrooms',
    passage: [
      'A. Over the past three academic cycles, adaptive artificial intelligence tutors have moved from experimental research labs into mainstream bilingual schools. Rather than delivering identical worksheets to thirty learners simultaneously, modern diagnostic engines track response latency, phonetic precision, and error recurrence to calibrate each prompt in real time.',
      'B. Longitudinal classroom trials in Helsinki and Singapore reveal an instructive contrast. Students who used AI assistants strictly as Socratic hints—requiring them to explain their reasoning before revealing corrections—outperformed control peers by 22 percent on delayed retention assessments. Conversely, cohorts permitted to request instant complete answers exhibited rapid short-term completion rates but markedly weaker autonomous problem solving three weeks later.',
      'C. Educational psychologists therefore contend that the decisive factor is not algorithmic sophistication alone, but pedagogical friction. Designing deliberate pauses, self-explanation prompts, and peer review checkpoints preserves learner agency while capturing the personalisation benefits of digital tutoring.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Students who received immediate full answers from AI tutors achieved stronger long-term independent problem-solving results.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn B khẳng định nhóm nhận đáp án trọn gói ngay lập tức có năng lực tự giải quyết vấn đề sau 3 tuần yếu hơn rõ rệt ("markedly weaker autonomous problem solving") → FALSE.',
        examTipVi: 'Chú ý từ tương phản "Conversely" báo hiệu kết quả đảo ngược giữa hai nhóm thực nghiệm.'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE · Main Idea (Band 8.0+)',
        promptEn: 'What do educational psychologists identify as the key element for effective AI tutoring in Paragraph C?',
        options: [
          { id: 'A', text: 'Purposeful pedagogical friction that encourages active learner reflection' },
          { id: 'B', text: 'Eliminating human teachers from bilingual classroom settings' },
          { id: 'C', text: 'Maximising the speed at which students complete digital worksheets' },
          { id: 'D', text: 'Restricting adaptive software solely to university laboratories' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn C nhấn mạnh "pedagogical friction" (độ ma sát sư phạm có chủ đích qua câu hỏi tự giải thích & điểm dừng) giữ vững tính chủ động của người học.',
        examTipVi: 'Tìm cấu trúc nhấn mạnh "not X alone, but Y" — đáp án đúng nằm ngay sau "but".'
      }
    ]
  },
  {
    title: 'Vertical Hydroponic Farms and Resilient Metropolitan Food Chains',
    passage: [
      'A. Conventional leafy greens frequently travel more than two thousand kilometres in refrigerated freight before reaching urban supermarkets, losing up to thirty percent of their vitamin C content and generating substantial cold-chain emissions. Vertical hydroponic farms repurpose idle city warehouses into stacked growing towers nourished by recirculated mineral water.',
      'B. Because closed-loop misting recaptures transpired moisture, vertical facilities use roughly ninety-two percent less freshwater than open-field agriculture and operate without chemical herbicides. Nevertheless, high-intensity LED arrays remain electricity-hungry, meaning environmental gains depend heavily on coupling farms with off-peak solar or wind power.',
      'C. Agronomists increasingly view vertical farming not as a replacement for staple grain fields—wheat, rice, and maize still require sunlight across vast acreage—but as a high-reliability urban buffer supplying fresh herbs and greens year-round during extreme weather disruptions.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Agronomists expect indoor vertical farms to replace outdoor fields for growing staple crops such as rice and wheat.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn C nêu rõ các nhà nông học xem nông trại thẳng đứng KHÔNG thay thế cánh đồng ngũ cốc chủ lực ("not as a replacement for staple grain fields") → FALSE.',
        examTipVi: 'Các từ tuyệt đối như "replace" thường là tín hiệu kiểm tra mệnh đề phủ định trong bài.'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE · Cause & Constraint',
        promptEn: 'According to Paragraph B, what determines whether vertical farms deliver genuine climate benefits?',
        options: [
          { id: 'A', text: 'Whether their LED lighting systems are powered by renewable electricity' },
          { id: 'B', text: 'Whether they apply synthetic herbicides during winter months' },
          { id: 'C', text: 'Whether produce is shipped over two thousand kilometres by rail' },
          { id: 'D', text: 'Whether open-field farmers stop cultivating leafy herbs' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn B chỉ rõ hệ thống đèn LED tiêu thụ nhiều điện nên lợi ích khí hậu phụ thuộc vào việc kết nối với điện mặt trời hoặc điện gió ngoài giờ cao điểm.',
        examTipVi: 'Cụm "meaning ... depend heavily on" trực tiếp chỉ ra điều kiện quyết định.'
      }
    ]
  },
  {
    title: 'Urban Microclimates and the Rise of Vegetated Rooftops',
    passage: [
      'A. Across densely built metropolitan areas, asphalt roads and dark bitumen roofs absorb solar radiation throughout the afternoon and release it slowly after sunset. This phenomenon, known as the urban heat island effect, regularly leaves city centers between three and five degrees Celsius warmer at night than surrounding rural landscapes. As summer heatwaves intensify, municipal engineers have turned to vegetated rooftops—often termed green roofs—as a passive thermal barrier.',
      'B. Extensive green roofs employ shallow substrate layers of six to fifteen centimetres planted with drought-tolerant sedums that require minimal irrigation. By contrast, intensive roofs resemble elevated parks capable of supporting shrubs and small trees, though they demand reinforced structural slabs and scheduled maintenance. Field measurements in Zurich and Singapore indicate that even lightweight extensive installations can reduce rooftop surface temperatures by up to 30 degrees Celsius during peak solar hours while retaining nearly half of seasonal rainfall.',
      'C. Critics nonetheless caution that green roofs cannot single-handedly neutralize regional warming. Upfront retrofitting costs on older commercial buildings remain substantial, and poorly drained membranes risk water seepage if waterproofing layers are hastily installed. Urban climatologists therefore advocate integrating rooftop vegetation with street-level tree canopies, reflective pavements, and permeable plazas so cooling gains compound across entire districts.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · Questions 1–4 (TRUE / FALSE / NOT GIVEN)',
        promptEn: 'Do the following statements agree with the information given in the Reading Passage?\n\nStatement: Intensive green roofs generally require less structural reinforcement than extensive green roofs.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn B nêu rõ: mái xanh chuyên sâu (intensive roofs) đòi hỏi sàn kết cấu gia cường ("demand reinforced structural slabs") và bảo trì định kỳ, trái ngược với loại nhẹ extensive → FALSE.',
        examTipVi: 'Cẩn thận bẫy đảo ngược hai đối tượng so sánh (intensive vs extensive) trong IELTS Reading.',
        vocabHighlights: [
          { term: 'urban heat island', ipa: '/ˈɜːbən hiːt ˈaɪlənd/', vi: 'hiệu ứng đảo nhiệt đô thị' },
          { term: 'drought-tolerant', ipa: '/draʊt ˈtɒlərənt/', vi: 'chịu hạn tốt' },
          { term: 'structural reinforcement', ipa: '/ˌriːɪnˈfɔːsmənt/', vi: 'gia cường kết cấu' }
        ]
      },
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Homeowners in Zurich receive a direct government tax rebate for installing sedum rooftops.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 2,
        explanation: 'Bài đọc chỉ nhắc đến kết quả đo thực địa tại Zurich và Singapore, hoàn toàn KHÔNG đề cập đến chính sách hoàn thuế (tax rebate) cho chủ nhà → NOT GIVEN.',
        examTipVi: 'Khi địa danh (Zurich) xuất hiện trong bài nhưng chi tiết thuế/chính sách không được nhắc tới, chọn NOT GIVEN.'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE 1 · Matching Headings',
        promptEn: 'Choose the most suitable heading for Paragraph C:',
        options: [
          { id: 'A', text: 'Limitations of green roofs and the case for a combined urban strategy' },
          { id: 'B', text: 'Why waterproofing membranes have eliminated retrofitting expenses' },
          { id: 'C', text: 'A historical comparison of Swiss and Singaporean building codes' },
          { id: 'D', text: 'How asphalt roads cool metropolitan centers overnight' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn C phân tích hạn chế (chi phí cải tạo, nguy cơ thấm nếu chống thấm kém) rồi đề xuất kết hợp nhiều giải pháp làm mát đô thị ("integrating rooftop vegetation with street-level tree canopies...").',
        examTipVi: 'Đọc câu mở đoạn ("Critics nonetheless caution...") + câu chốt ("therefore advocate...") để bắt đúng ý chính toàn đoạn.'
      },
      {
        type: 'gap_fill',
        section: 'READING PASSAGE 1 · Summary Completion',
        promptEn: 'Complete the summary below. Choose ONE WORD ONLY from Paragraph B for the answer.\n\nLightweight extensive roofs can lower rooftop surface heat substantially while capturing almost 50% of seasonal ____________.',
        correctAnswer: 'rainfall',
        acceptedAnswers: ['rainfall'],
        hintVi: 'Tìm danh từ đi ngay sau "nearly half of seasonal" ở cuối đoạn B.',
        explanation: 'Đoạn B: "retaining nearly half of seasonal rainfall" ("capturing almost 50%" = paraphrase của "retaining nearly half"). Đáp án: rainfall.',
        examTipVi: 'Lưu ý giới hạn ONE WORD ONLY — chép chính xác đúng dạng từ trong bài đọc.'
      }
    ]
  },
  {
    title: 'Sleep Architecture and Long-Term Memory Consolidation',
    passage: [
      'A. For much of the twentieth century, sleep was dismissed as an idle biological intermission during which the brain simply powered down. Advances in electroencephalography (EEG) overturned that view, demonstrating that the sleeping brain cycles methodically through distinct electrical stages every ninety minutes—alternating between non-rapid eye movement (NREM) slow-wave sleep and rapid eye movement (REM) dreaming.',
      'B. Neuroscientists now regard deep slow-wave sleep as the primary window for transferring newly acquired facts from temporary storage in the hippocampus to permanent networks across the neocortex. During these slow electrical oscillations, brief bursts of neural activity called sleep spindles synchronize memory replay. Experimental studies show that students who sleep eight hours after learning complex vocabulary retain roughly 40 percent more material forty-eight hours later than peers deprived of slow-wave cycles.',
      'C. REM sleep, which dominates the final two hours of a full night, plays a complementary yet distinct role: rather than merely stabilizing isolated facts, it weaves distant concepts together, fostering creative problem-solving and emotional regulation. Consequently, cutting sleep short by waking two hours early disproportionately sacrifices REM activity, explaining why chronically sleep-deprived adults struggle with nuanced decision-making even when they feel alert after coffee.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Modern EEG research confirmed the twentieth-century assumption that the brain becomes largely inactive during sleep.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn A nói rõ EEG đã lật ngược ("overturned") quan niệm cũ rằng não chỉ tắt nghỉ → mâu thuẫn trực tiếp → FALSE.',
        examTipVi: 'Chú ý các động từ phủ định quan niệm cũ như "overturned", "refuted", "challenged".',
        vocabHighlights: [
          { term: 'overturn a view', ipa: '/ˌəʊvəˈtɜːn/', vi: 'lật ngược quan điểm' },
          { term: 'memory consolidation', ipa: '/kənˌsɒlɪˈdeɪʃn/', vi: 'sự củng cố trí nhớ' },
          { term: 'disproportionately', ipa: '/ˌdɪsprəˈpɔːʃənətli/', vi: 'một cách mất cân đối' }
        ]
      },
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Caffeine consumption directly increases the duration of sleep spindles during NREM stages.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 2,
        explanation: 'Đoạn C chỉ nhắc cà phê tạo cảm giác tỉnh táo tạm thời dù vẫn khó ra quyết định tinh tế, KHÔNG nói cà phê làm tăng hay giảm thời lượng sleep spindles → NOT GIVEN.',
        examTipVi: 'Không tự suy luận kiến thức y học ngoài văn bản trong IELTS Reading.'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE 1 · Multiple Choice',
        promptEn: 'According to Paragraph C, why does waking up two hours earlier than usual noticeably impair creative judgment?',
        options: [
          { id: 'A', text: 'Because REM sleep—which integrates distant ideas—is concentrated in the final two hours' },
          { id: 'B', text: 'Because the hippocampus ceases functioning completely before dawn' },
          { id: 'C', text: 'Because NREM cycles only begin after eight continuous hours of rest' },
          { id: 'D', text: 'Because coffee blocks all electrical oscillations in the neocortex' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn C nêu rõ giấc ngủ REM chiếm ưu thế trong 2 giờ cuối đêm và giúp kết nối ý tưởng sáng tạo; dậy sớm 2 giờ làm mất phần lớn giai đoạn REM này.',
        examTipVi: 'Tìm cụm nhân quả "Consequently, ..." để định vị trực tiếp đáp án câu hỏi Why.'
      },
      {
        type: 'gap_fill',
        section: 'READING PASSAGE 1 · Summary Completion',
        promptEn: 'Complete the note using ONE WORD ONLY from Paragraph B.\n\nDeep slow-wave sleep moves newly learned information from the hippocampus into lasting neural networks throughout the ____________.',
        correctAnswer: 'neocortex',
        acceptedAnswers: ['neocortex'],
        hintVi: 'Tìm tên vùng não lưu trữ dài hạn đi sau "permanent networks across the" ở đoạn B.',
        explanation: 'Đoạn B: "from temporary storage in the hippocampus to permanent networks across the neocortex." Đáp án: neocortex.',
        examTipVi: 'Kiểm tra chính tả chuẩn xác từng ký tự khi chép thuật ngữ khoa học từ bài đọc.'
      }
    ]
  },
  {
    title: 'John Harrison and the Quest for Maritime Longitude',
    passage: [
      'A. Throughout the seventeenth and early eighteenth centuries, oceanic navigators could determine their north–south latitude with reasonable accuracy by measuring the angle of the sun or the North Star above the horizon. Determining east–west longitude at sea, however, remained a lethal puzzle. Without knowing exact longitude, merchant vessels and naval fleets routinely miscalculated distances by hundreds of kilometres, resulting in catastrophic shipwrecks along rocky coastlines.',
      'B. In 1714, the British Parliament passed the Longitude Act, offering a £20,000 prize to anyone who could devise a practical method accurate within half a degree after a transatlantic voyage. Leading astronomers insisted the solution lay in complex lunar-distance tables requiring painstaking celestial observations. Yet a self-taught Yorkshire carpenter named John Harrison pursued an unconventional mechanical route: building a marine chronometer capable of keeping London time faithfully despite violent pitching, salt humidity, and tropical temperature swings.',
      'C. After three decades of heavy experimental sea clocks, Harrison unveiled his fourth design, H4, in 1759—a remarkably compact silver watch just thirteen centimetres wide. On its 1761 Atlantic trial to Jamaica, H4 lost only five seconds over eighty-one days, corresponding to an error of barely one nautical mile. Although conservative members of the Board of Longitude initially resisted awarding a craftsman over established astronomers, H4 laid the engineering foundation for modern precision navigation.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Early eighteenth-century sailors found measuring latitude far harder than calculating longitude.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn A khẳng định ngược lại: thủy thủ đo vĩ độ (latitude) khá chính xác, còn kinh độ (longitude) mới là bài toán nan giải → FALSE.',
        examTipVi: 'Kiểm tra kỹ chiều so sánh "harder than / easier than" giữa hai khái niệm.'
      },
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: John Harrison received formal university training in horology before moving to London.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 1,
        explanation: 'Đoạn B mô tả ông là thợ mộc tự học ("a self-taught Yorkshire carpenter"), trái ngược với "formal university training" → FALSE.',
        examTipVi: 'Cụm "self-taught" (tự học) là tín hiệu mâu thuẫn trực tiếp với "formal training".'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE 1 · Multiple Choice',
        promptEn: 'What distinguished Harrison’s H4 timepiece from his earlier prototypes?',
        options: [
          { id: 'A', text: 'It was far smaller and achieved extraordinary accuracy across an Atlantic crossing' },
          { id: 'B', text: 'It relied on lunar-distance tables printed by the Board of Longitude' },
          { id: 'C', text: 'It could only operate in cold northern climates without humidity' },
          { id: 'D', text: 'It was immediately celebrated without debate by every astronomer on the Board' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn C: sau 3 thập kỷ làm đồng hồ biển nặng nề, H4 chỉ rộng 13 cm ("remarkably compact") và chỉ sai 5 giây sau 81 ngày vượt Đại Tây Dương.',
        examTipVi: 'Đối chiếu các từ tuyệt đối như "only / without debate" để loại nhanh đáp án nhiễu.'
      },
      {
        type: 'gap_fill',
        section: 'READING PASSAGE 1 · Summary Completion',
        promptEn: 'Complete the sentence using ONE WORD ONLY from Paragraph B.\n\nHarrison aimed to construct a sea timepiece that kept accurate home time despite rolling waves, salt humidity, and shifting ____________.',
        correctAnswer: 'temperature',
        acceptedAnswers: ['temperature', 'temperatures'],
        hintVi: 'Tìm danh từ đứng trước "swings" ở cuối đoạn B.',
        explanation: 'Đoạn B: "despite violent pitching, salt humidity, and tropical temperature swings." Đáp án: temperature.',
        examTipVi: 'Cụm đồng nghĩa: "rolling waves" = "violent pitching"; "shifting" = "swings".'
      }
    ]
  },
  {
    title: 'Biophilic Design in Contemporary Clinical Environments',
    passage: [
      'A. For decades, hospital architecture prioritized sterile efficiency above sensory comfort: windowless corridors, fluorescent glare, and harsh acoustic tiles dominated clinical wards. Yet a landmark 1984 study by environmental psychologist Roger Ulrich challenged this orthodoxy after discovering that surgical patients assigned rooms overlooking leafy trees required fewer strong analgesics and recovered nearly a full day faster than comparable patients facing a blank brick wall.',
      'B. Contemporary biophilic hospital design extends far beyond potted plants in lobbies. Architects now orient patient wings to maximize circadian daylight, incorporate natural timber textures treated with antimicrobial sealants, and integrate sheltered courtyard gardens accessible to wheelchairs. Acoustic engineers simultaneously lower alarm reverberation by pairing curved ceiling baffles with sound-absorbing mineral panels, reducing cortisol spikes among both patients and night-shift nurses.',
      'C. Hospital administrators initially questioned whether biophilic construction inflated capital budgets unjustifiably. Post-occupancy audits across Scandinavia and Canada, however, revealed that modest construction premiums of two to four percent were typically recouped within three years through shorter average lengths of stay, lower staff burnout turnover, and decreased daytime lighting energy consumption.'
    ].join('\n\n'),
    questions: [
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: In Ulrich’s 1984 study, patients with views of trees needed less powerful pain medication than those facing a brick wall.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn A: "required fewer strong analgesics" — "analgesics" đồng nghĩa chính xác với "pain medication" → TRUE.',
        examTipVi: 'Học thuật ngữ Paraphrase IELTS Y tế: analgesics = painkillers / pain medication.'
      },
      {
        type: 'tfng',
        section: 'READING PASSAGE 1 · TRUE / FALSE / NOT GIVEN',
        promptEn: 'Statement: Every Scandinavian hospital built since 2020 is legally required to include an indoor waterfall.',
        options: [
          { id: 'A', text: 'TRUE — if the statement agrees with the information' },
          { id: 'B', text: 'FALSE — if the statement contradicts the information' },
          { id: 'C', text: 'NOT GIVEN — if there is no information on this' }
        ],
        correctIndex: 2,
        explanation: 'Đoạn C chỉ nói về kiểm toán hậu sử dụng tại Scandinavia và Canada, không hề nhắc quy định pháp lý hay thác nước trong nhà → NOT GIVEN.',
        examTipVi: 'Từ tuyệt đối "Every ... legally required" mà không thấy xuất hiện trong bài thường là NOT GIVEN.'
      },
      {
        type: 'mcq',
        section: 'READING PASSAGE 1 · Matching Headings',
        promptEn: 'Which heading best describes Paragraph C?',
        options: [
          { id: 'A', text: 'How initial building premiums are offset by long-term operational savings' },
          { id: 'B', text: 'Why acoustic baffles failed to reduce nurse fatigue' },
          { id: 'C', text: 'Early architectural regulations in nineteenth-century Europe' },
          { id: 'D', text: 'Eliminating natural timber from clinical interiors' }
        ],
        correctIndex: 0,
        explanation: 'Đoạn C giải thích chi phí đầu tư tăng nhẹ 2–4% thường thu hồi vốn trong 3 năm nhờ giảm thời gian nằm viện, giảm nghỉ việc của điều dưỡng và tiết kiệm điện chiếu sáng.',
        examTipVi: 'Động từ "recouped" (thu hồi vốn) được paraphrase thành "offset by operational savings".'
      },
      {
        type: 'gap_fill',
        section: 'READING PASSAGE 1 · Summary Completion',
        promptEn: 'Complete the note using ONE WORD ONLY from Paragraph B.\n\nReducing echo from medical alarms helps prevent stress hormone spikes among patients and night-shift ____________.',
        correctAnswer: 'nurses',
        acceptedAnswers: ['nurses'],
        hintVi: 'Tìm danh từ chỉ nhân viên y tế ca đêm ở câu cuối đoạn B.',
        explanation: 'Đoạn B: "reducing cortisol spikes among both patients and night-shift nurses." ("stress hormone" = cortisol). Đáp án: nurses.',
        examTipVi: 'Luôn kiểm tra số ít/số nhiều theo cấu trúc song song ("patients and ... nurses").'
      }
    ]
  }
];

// =========================================================================
// 2. AUTHENTIC IELTS LISTENING DIALOGUES & LECTURES
// =========================================================================
const IELTS_LISTENING_SETS = [
  {
    sceneKey: 'school',
    part1Intro: 'Part 1. You will hear a student calling a university archive desk to register for a research pass.',
    buildPart1: (rng) => {
      const fee = pick(rng, [18, 24, 32]);
      const day = pick(rng, ['Tuesday', 'Wednesday', 'Thursday']);
      const room = pick(rng, ['Room 204', 'Room 312', 'East Wing 108']);
      const code = pick(rng, ['LIB-482', 'RES-719', 'CAM-614']);
      const audioTurns = [
        { speaker: 'Librarian', gender: 'female', accent: 'UK', text: 'Good morning, University Archive Services, Claire speaking. How can I help you?' },
        { speaker: 'Student', gender: 'male', accent: 'AU', text: 'Hello, I’m preparing my dissertation and would like to apply for a weekend archive pass.' },
        { speaker: 'Librarian', gender: 'female', accent: 'UK', text: `Certainly. General membership is free, while the archive pass is ${fee} pounds per term—not fifty pounds as printed on last year’s brochure.` },
        { speaker: 'Student', gender: 'male', accent: 'AU', text: 'That’s fine. When is the mandatory induction session?' },
        { speaker: 'Librarian', gender: 'female', accent: 'UK', text: `Normally it’s on Mondays, but this week it has been moved to ${day} at 2:30 p.m. in ${room}. Please bring reference code ${code}.` }
      ];
      return {
        audioTurns,
        transcriptVi: `Phí thẻ kho lưu trữ là £${fee}/kỳ (không phải £50 trên tờ rơi cũ). Buổi hướng dẫn tuần này dời từ Thứ Hai sang ${day} lúc 14:30 tại ${room}, mã ${code}.`,
        q1: {
          section: 'PART 1 · Questions 1–2 (Choose the correct letter, A, B, C or D)',
          promptEn: 'How much is the weekend archive pass per term?',
          options: [
            { id: 'A', text: `£${fee}` },
            { id: 'B', text: '£50' },
            { id: 'C', text: `£${fee + 10}` },
            { id: 'D', text: 'Free for all postgraduates' }
          ],
          correctIndex: 0,
          explanation: `Nhân viên nói rõ phí mới là £${fee} và phủ định con số £50 trên tờ rơi cũ ("not fifty pounds as printed on last year's brochure").`,
          examTipVi: 'Bẫy tự sửa số tiền kinh điển trong IELTS Listening Part 1.'
        },
        q2: {
          type: 'gap_fill',
          section: 'PART 1 · Form Completion (WRITE ONE WORD ONLY)',
          promptEn: `Complete the registration note below.\n\n• Induction day this week: _____________\n• Venue: ${room}\n• Reference Code: ${code}`,
          correctAnswer: day,
          acceptedAnswers: [day, day.toLowerCase()],
          hintVi: 'Nghe kỹ ngày mới sau cụm "has been moved to".',
          explanation: `Thứ Hai là lịch thường lệ nhưng tuần này đã chuyển sang ${day}.`,
          examTipVi: 'Kiểm tra chính tả tên các ngày trong tuần (Tuesday / Wednesday / Thursday).'
        }
      };
    }
  },
  {
    sceneKey: 'airport',
    part1Intro: 'Part 1. You will hear a conference delegate phoning an airport shuttle coordinator.',
    buildPart1: (rng) => {
      const fee = pick(rng, [14, 19, 22]);
      const mins = pick(rng, [20, 25, 35]);
      const gate = pick(rng, ['Exit B', 'Gate 4', 'Bay 6']);
      const audioTurns = [
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: 'Hello, International Symposium Transport Desk. How may I assist you?' },
        { speaker: 'Delegate', gender: 'male', accent: 'US', text: 'Hi, my flight lands at midday and I’d like to check the complimentary shuttle service to the conference hotel.' },
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: `Actually, the shuttle is only complimentary for keynote speakers. Regular delegates pay a flat fare of ${fee} dollars, and coaches leave every ${mins} minutes from ${gate}.` },
        { speaker: 'Delegate', gender: 'male', accent: 'US', text: 'Should I reserve a seat on the website before I board?' },
        { speaker: 'Coordinator', gender: 'female', accent: 'UK', text: 'Online bookings closed yesterday evening, so simply tap a contactless bank card as you board the coach.' }
      ];
      return {
        audioTurns,
        transcriptVi: `Xe đưa đón chỉ miễn phí cho diễn giả chính; đại biểu thường trả $${fee} bằng thẻ không chạm khi lên xe (đặt online đã đóng hôm qua). Xe khởi hành mỗi ${mins} phút tại ${gate}.`,
        q1: {
          section: 'PART 1 · Questions 1–2 (Multiple Choice)',
          promptEn: 'How should regular delegates pay for the airport shuttle?',
          options: [
            { id: 'A', text: `By tapping a contactless card when boarding ($${fee})` },
            { id: 'B', text: 'No payment is required for any conference attendee' },
            { id: 'C', text: 'By reserving through the symposium website' },
            { id: 'D', text: 'By paying cash at the hotel front desk' }
          ],
          correctIndex: 0,
          explanation: `Điều phối viên nói rõ đặt online đã đóng và đại biểu trả $${fee} bằng thẻ không chạm ngay khi lên xe.`,
          examTipVi: 'Phân biệt đối tượng áp dụng ("keynote speakers" vs "regular delegates").'
        },
        q2: {
          type: 'gap_fill',
          section: 'PART 1 · Note Completion (WRITE A NUMBER ONLY)',
          promptEn: `Complete the travel details below.\n\n• Coach departure frequency: every _______ minutes\n• Boarding point: ${gate}`,
          correctAnswer: String(mins),
          acceptedAnswers: [String(mins), `${mins} minutes`],
          hintVi: 'Điền con số phút giữa hai chuyến xe buýt.',
          explanation: `Audio: "coaches leave every ${mins} minutes from ${gate}".`,
          examTipVi: 'Khi sau ô trống đã có sẵn chữ "minutes", chỉ cần nhập con số.'
        }
      };
    }
  }
];

const IELTS_PART4_LECTURES = [
  {
    intro: 'Part 4. You will hear part of a marine biology lecture on coral reef acoustics.',
    audioTurns: [
      { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: 'When people picture a healthy coral reef, they usually focus on colour and movement. Yet acoustically, thriving reefs are among the loudest habitats in the ocean, filled with snapping shrimp and fish vocalisations.' },
      { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: 'Juvenile fish drifting in the open sea actually use this biological chorus as a navigational beacon to locate suitable shelter. When a reef bleaches and degrades, it falls eerily silent—preventing young fish from settling and slowing natural recovery.' },
      { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: 'In a recent Great Barrier Reef trial, researchers placed underwater loudspeakers on dead coral patches to broadcast recordings of healthy reefs. Within six weeks, fish settlement doubled compared with silent control patches, though scientists emphasize acoustic enrichment works only alongside pollution control and cooler ocean temperatures.' }
    ],
    transcriptVi: 'Rạn san hô khỏe mạnh phát ra âm thanh sống động giúp cá con ngoài khơi định hướng về trú ẩn. Thử nghiệm phát loa dưới nước tiếng rạn khỏe mạnh giúp lượng cá con quay lại gấp đôi sau 6 tuần, nhưng các nhà khoa học nhấn mạnh chỉ hiệu quả khi kết hợp kiểm soát ô nhiễm và nhiệt độ biển.',
    q1: {
      section: 'PART 4 · Academic Lecture (Choose the correct letter, A, B, C or D)',
      promptEn: 'Why does the silence of a degraded coral reef hinder its natural recovery?',
      options: [
        { id: 'A', text: 'Juvenile fish lose the acoustic cues needed to locate and settle on the reef' },
        { id: 'B', text: 'Snapping shrimp migrate exclusively to cold polar waters' },
        { id: 'C', text: 'Underwater loudspeakers frighten away adult predators' },
        { id: 'D', text: 'Coral polyps require silence in order to absorb sunlight' }
      ],
      correctIndex: 0,
      explanation: 'Cá con dùng âm thanh sinh học của rạn san hô như hải đăng định vị ("navigational beacon"); khi rạn suy thoái và im lặng, cá con không tìm về định cư.',
      examTipVi: 'IELTS Part 4 luôn kiểm tra mối quan hệ nhân-quả trong bài giảng học thuật.'
    },
    q2: {
      section: 'PART 4 · Academic Lecture (Speaker’s Caveat)',
      promptEn: 'What limitation do scientists highlight regarding underwater acoustic playback?',
      options: [
        { id: 'A', text: 'It must be paired with water-quality protection and climate mitigation' },
        { id: 'B', text: 'It failed to increase fish settlement during the six-week trial' },
        { id: 'C', text: 'It permanently replaces the need for live coral conservation' },
        { id: 'D', text: 'It is prohibited across all areas of the Great Barrier Reef' }
      ],
      correctIndex: 0,
      explanation: 'Câu cuối: "scientists emphasize acoustic enrichment works only alongside pollution control and cooler ocean temperatures."',
      examTipVi: 'Chú ý cụm hạn chế sau "though scientists emphasize..." ở cuối bài giảng.'
    }
  },
  {
    intro: 'Part 3. You will hear two postgraduate students reviewing their urban transport survey with a tutor.',
    audioTurns: [
      { speaker: 'Tutor', gender: 'female', accent: 'AU', text: 'So Liam and Hannah, how is your field survey on commuter cycling lanes coming along?' },
      { speaker: 'Liam', gender: 'male', accent: 'UK', text: 'We collected over three hundred responses, though I suspect our questionnaire asked too many open-ended questions to code consistently.' },
      { speaker: 'Hannah', gender: 'female', accent: 'US', text: 'Honestly, I defended the open questions at first—until I tested the form with twelve office workers and half of them skipped page three completely.' },
      { speaker: 'Tutor', gender: 'female', accent: 'AU', text: 'That pilot saved you weeks of messy data. Convert section three into a five-point rating scale and run one quick verification check before Friday.' }
    ],
    transcriptVi: 'Hai học viên trao đổi với giảng viên về khảo sát làn xe đạp đi làm. Ban đầu Hannah bảo vệ các câu hỏi mở cho đến khi thử nghiệm với 12 nhân viên văn phòng thì một nửa bỏ trống trang 3. Giảng viên khuyên chuyển sang thang điểm 5 bậc và kiểm thử lại trước thứ Sáu.',
    q1: {
      section: 'PART 3 · Academic Discussion (Attitude Change)',
      promptEn: 'What convinced Hannah to revise the survey questionnaire?',
      options: [
        { id: 'A', text: 'Half of the pilot respondents left the third page unanswered' },
        { id: 'B', text: 'Liam refused to code any of the three hundred responses' },
        { id: 'C', text: 'The tutor cancelled the commuter cycling project' },
        { id: 'D', text: 'Office workers complained the rating scale was too short' }
      ],
      correctIndex: 0,
      explanation: 'Hannah nói: "I defended the open questions at first—until I tested the form with twelve office workers and half of them skipped page three completely."',
      examTipVi: 'Bắt tín hiệu đổi ý "at first — until..." trong IELTS Listening Part 3.'
    },
    q2: {
      section: 'PART 3 · Academic Discussion (Next Action)',
      promptEn: 'What does the tutor instruct the students to do before Friday?',
      options: [
        { id: 'A', text: 'Replace section three with a five-point scale and verify it briefly' },
        { id: 'B', text: 'Discard all three hundred responses and change research topics' },
        { id: 'C', text: 'Add twelve more open-ended questions to page three' },
        { id: 'D', text: 'Submit the uncoded raw forms without further testing' }
      ],
      correctIndex: 0,
      explanation: 'Giảng viên chốt: "Convert section three into a five-point rating scale and run one quick verification check before Friday."',
      examTipVi: 'Hành động tiếp theo thường nằm ở lượt chốt của người hướng dẫn (Tutor).'
    }
  }
];

function buildIeltsWritingTasks(rng, meta) {
  const isGeneral = meta.subFormat === 'General Training';
  const v1 = 28 + Math.floor(rng() * 14);
  const v2 = 44 + Math.floor(rng() * 16);
  const v3 = 62 + Math.floor(rng() * 18);
  const b1 = 72 - Math.floor(rng() * 12);
  const b2 = 54 - Math.floor(rng() * 12);
  const b3 = 36 - Math.floor(rng() * 10);

  const chartVisual = isGeneral
    ? {
        type: 'business_doc',
        docKind: 'IELTS GENERAL TRAINING · WRITING TASK 1',
        refCode: meta.id.toUpperCase(),
        metaRows: [
          { k: 'Task Type', v: 'Formal / Semi-formal Letter' },
          { k: 'Topic Area', v: meta.topicName },
          { k: 'Minimum Length', v: '150 words (Recommended: 20 mins)' },
          { k: 'Weighting', v: '1/3 of Writing Band Score' }
        ],
        body: `You recently attended a municipal public forum on ${meta.topicName.toLowerCase()}. Although the speakers were knowledgeable, two organisational issues reduced the usefulness of the event.\n\nWrite a letter to the forum coordinator. In your letter:\n• describe what you found valuable about the forum\n• explain the two organisational problems you noticed\n• suggest practical improvements for the next session.`
      }
    : rng() > 0.45
    ? {
        type: 'line_chart',
        headerLabel: `Figure 1 — IELTS Academic Writing Task 1 (${meta.topicName})`,
        title: `Figure 1: Sector Adoption Trends in ${meta.topicName} (2020–2026)`,
        unit: '% of Surveyed Institutions',
        labels: ['2020', '2023', '2026'],
        series: [
          { name: 'Modern / Digital Practice', values: [v1, v2, v3] },
          { name: 'Conventional Model', values: [b1, b2, b3] }
        ]
      }
    : {
        type: 'bar_chart',
        headerLabel: `Figure 1 — IELTS Academic Writing Task 1 (${meta.topicName})`,
        title: `Figure 1: Participation in ${meta.topicName} by Age Cohort`,
        unit: '% of Respondents',
        series1Label: '2021 Survey (%)',
        series2Label: '2026 Survey (%)',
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
    section: isGeneral ? 'WRITING TASK 1 · Letter (Minimum 150 words · 20 mins)' : 'WRITING TASK 1 · Academic Data Report (Minimum 150 words · 20 mins)',
    type: 'writing',
    minWords: 150,
    visual: chartVisual,
    promptEn: isGeneral
      ? `You should spend about 20 minutes on this task.\nWrite a letter of at least 150 words to the forum coordinator addressing all three bullet points clearly.`
      : `You should spend about 20 minutes on this task.\nThe chart illustrates shifts in ${meta.topicName.toLowerCase()} across the surveyed period. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.\nWrite at least 150 words.`,
    targetVocabulary: isGeneral ? ['appreciate', 'however', 'recommend', 'faithfully'] : ['overall', 'steadily', 'whereas', 'surpassed'],
    sampleAnswer: isGeneral
      ? `Dear Coordinator,\n\nI am writing to provide feedback following last Saturday’s public forum on ${meta.topicName.toLowerCase()}. Overall, I greatly appreciated the clarity of the keynote presentations and the opportunity to hear directly from field practitioners.\n\nHowever, two practical issues limited the session’s impact. First, check-in took nearly forty minutes because only a single registration desk was operating. Second, the printed handout lacked legible charts for attendees seated toward the rear of the hall.\n\nFor future forums, I would recommend introducing QR-code check-in lanes and emailing high-resolution slide summaries twenty-four hours in advance. These modest adjustments would make the programme considerably more accessible.\n\nYours faithfully,\nMinh Nguyen`
      : `The chart compares changes in ${meta.topicName.toLowerCase()} over the surveyed timeframe. Overall, modern adoption rose steadily throughout the period, whereas reliance on conventional approaches contracted markedly.\n\nAt the beginning of the survey, conventional models clearly led at ${b1}%, substantially above modern practices at ${v1}%. By the midpoint, however, the gap narrowed sharply as modern adoption advanced to ${v2}% while traditional reliance fell to ${b2}%.\n\nBy the final year, the ranking had reversed completely: modern engagement reached a peak of ${v3}%, having surpassed the traditional share of ${b3}% by a decisive margin. Taken together, the figures confirm a structural transition across the sector.`,
    explanation: 'Band 8.0+ Task 1 cần đủ 4 phần rõ ràng: (1) Paraphrase đề bài, (2) Đoạn Overview bắt đầu bằng "Overall, ..." tóm xu hướng lớn không chèn số vụn, (3) Body 1 mô tả giai đoạn đầu & điểm giao cắt, (4) Body 2 chốt giai đoạn cuối kèm ngôn ngữ so sánh học thuật.',
    examTipVi: 'Tuyệt đối không bỏ đoạn Overview — thiếu Overview sẽ bị trần điểm Task Achievement ở Band 5.0–6.0!'
  };

  const task2 = {
    id: `${meta.id}-w-2`,
    skill: 'writing',
    weight: 2,
    section: 'WRITING TASK 2 · Discursive Essay (Minimum 250 words · 40 mins)',
    type: 'writing',
    minWords: 250,
    promptEn: `You should spend about 40 minutes on this task.\n\nIn the field of ${meta.topicName}, some argue that rapid automation and digital tools create more long-term risks than benefits, whereas others contend they are essential for sustainable progress.\n\nDiscuss both these views and give your own opinion.\nGive reasons for your answer and include any relevant examples from your own knowledge or experience. Write at least 250 words.`,
    targetVocabulary: ['furthermore', 'nevertheless', 'sustainable', 'consequently', 'perspective'],
    sampleAnswer: `Rapid technological change in ${meta.topicName.toLowerCase()} has prompted vigorous public debate. While critics warn that unchecked automation can widen inequality and weaken human oversight, I believe that responsibly governed innovation remains indispensable for sustainable progress.\n\nOn the one hand, caution regarding accelerated digital adoption is well founded. When organisations deploy automated platforms faster than staff can retrain, routine roles face abrupt displacement and data privacy vulnerabilities multiply. Furthermore, excessive dependence on opaque algorithms can diminish critical human judgement during atypical emergencies.\n\nNevertheless, rejecting technological progress altogether would impose even steeper long-term costs. Contemporary demands in ${meta.topicName.toLowerCase()}—from resource efficiency to equitable public access—exceed the capacity of legacy workflows alone. Evidence from leading research centres consistently indicates that when transparent accountability standards accompany innovation, productivity improves while environmental waste declines.\n\nIn conclusion, from my perspective, the decisive question is not whether modern tools should be used, but how thoughtfully institutions regulate them. Consequently, pairing robust ethical safeguards with continuous workforce education allows societies to capture durable gains while containing unintended harm.`,
    explanation: 'Bài mẫu Band 8.5 đáp ứng đủ 4 tiêu chí Cambridge: trả lời trọn vẹn cả 2 luồng quan điểm + quan điểm cá nhân rõ ngay từ mở bài, phân đoạn mạch lạc, từ vựng C1 chính xác theo collocation ("well founded", "abrupt displacement", "opaque algorithms").',
    examTipVi: 'Task 2 chiếm 2/3 tổng điểm Writing — hãy viết tối thiểu 265–300 từ và kiểm tra lại thì & sự hòa hợp chủ-vị.'
  };

  return [task1, task2];
}

function buildIeltsSpeakingTasks(meta) {
  return [
    {
      id: `${meta.id}-sp-1`,
      skill: 'speaking',
      section: 'SPEAKING PART 1 · Introduction & Interview (4–5 mins)',
      type: 'speaking',
      prepSec: 15,
      speakSec: 45,
      accent: meta.accent,
      audioText: `Examiner: Now let's talk about ${meta.topicName}. How does this subject touch your daily life or studies, and has your view of it changed over the past few years?`,
      promptEn: `Examiner Question: How does ${meta.topicName.toLowerCase()} connect to your everyday routine or study goals? Has your perspective shifted recently?`,
      sampleAnswer: `In fact, ${meta.topicName.toLowerCase()} influences my weekly routine far more than I used to realise. Over the past two years, I have started following evidence-based podcasts and applying small practical habits at home, which has made my approach much more deliberate.`,
      explanation: 'Speaking Part 1 nên trả lời trực diện 2–4 câu, tránh học thuộc lòng máy móc, dùng thì hiện tại hoàn thành ("have started") để mở rộng Grammatical Range.',
      examTipVi: 'Bấm ghi âm để hệ thống AI Whisper chấm 5 trục phát âm chuẩn Anh-Anh / Anh-Mỹ ngay lập tức.'
    },
    {
      id: `${meta.id}-sp-2`,
      skill: 'speaking',
      section: 'SPEAKING PART 2 · Individual Long Turn (1 min prep + 2 mins talk)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 120,
      accent: meta.accent,
      visual: {
        type: 'business_doc',
        docKind: 'IELTS SPEAKING · PART 2 CANDIDATE TASK CARD',
        refCode: `${meta.id.toUpperCase()}-P2`,
        metaRows: [
          { k: 'Preparation', v: '1 minute (notes allowed)' },
          { k: 'Speaking Time', v: '1 to 2 minutes uninterrupted' }
        ],
        body: `Describe a memorable project, book, or real-life experience connected to ${meta.topicName} that changed the way you think.\n\nYou should say:\n• when and where you encountered it\n• what made it stand out from similar examples\n• how other people around you responded to it\nand explain why it left such a lasting impression on you.`
      },
      audioText: `Examiner: Here is your topic card. You have one minute to prepare your notes, and then I would like you to speak for one to two minutes.`,
      promptEn: `Speak for 1–2 minutes covering all four prompts on the Candidate Task Card.`,
      sampleAnswer: `I would like to describe a community workshop on ${meta.topicName.toLowerCase()} that I attended last autumn at our city innovation centre. What truly set it apart was its hands-on structure: instead of sitting through passive lectures, small groups analysed real local case studies and pitched practical solutions. My teammates were genuinely energised by how concrete the feedback was, and two of them later launched a campus club around the same theme. It left a lasting impression on me because it showed that daunting global problems become manageable when broken down collaboratively.`,
      explanation: 'Bài mẫu Band 8.0 Part 2 đi đủ 4 ý trên Cue Card, chuyển mạch mượt ("What truly set it apart...", "It left a lasting impression on me because...") và có từ vựng tự nhiên ("hands-on", "daunting", "collaboratively").',
      examTipVi: 'Dùng đồng hồ chuẩn bị 60 giây ghi 4 từ khóa chính rồi nói liền mạch ít nhất 90 giây.'
    }
  ];
}

// =========================================================================
// 3. AUTHENTIC ETS TOEIC 7-PART CURATED POOLS
// =========================================================================
const TOEIC_PART1_PHOTOS = [
  {
    sceneKey: 'office',
    caption: 'Conference Room Data Briefing',
    audioTurns: [
      { speaker: 'Narrator', gender: 'male', accent: 'US', text: 'Number 1. Look at the picture marked Number 1 in your test book. (A) The colleagues are packing up their briefcases. (B) Several people are seated around a conference table reviewing charts. (C) A technician is replacing a light fixture. (D) The meeting room is completely vacant.' }
    ],
    options: [
      { text: '(A) Colleagues are packing up their briefcases.' },
      { text: '(B) Several people are seated around a conference table reviewing charts.' },
      { text: '(C) A technician is replacing a light fixture.' },
      { text: '(D) The meeting room is completely vacant.' }
    ],
    correctIndex: 1,
    explanation: 'Đáp án (B) mô tả chính xác trạng thái và hành động trong ảnh: nhiều đồng nghiệp đang ngồi quanh bàn họp xem biểu đồ.'
  },
  {
    sceneKey: 'warehouse',
    caption: 'Warehouse Inventory Inspection',
    audioTurns: [
      { speaker: 'Narrator', gender: 'female', accent: 'UK', text: 'Number 2. Look at the picture marked Number 2. (A) A supervisor is inspecting stacked cartons with a clipboard. (B) Boxes are being loaded onto a passenger train. (C) Customers are dining at an outdoor terrace. (D) All shelving units have been cleared out.' }
    ],
    options: [
      { text: '(A) A supervisor is inspecting stacked cartons with a clipboard.' },
      { text: '(B) Boxes are being loaded onto a passenger train.' },
      { text: '(C) Customers are dining at an outdoor terrace.' },
      { text: '(D) All shelving units have been cleared out.' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Giám sát kho mặc áo bảo hộ đang cầm bảng kẹp tài liệu kiểm kê các thùng hàng xếp trên kệ.'
  },
  {
    sceneKey: 'airport',
    caption: 'Airport Terminal Departures Board',
    audioTurns: [
      { speaker: 'Narrator', gender: 'male', accent: 'AU', text: 'Number 3. Look at the picture marked Number 3. (A) A ferry is docking along a wooden pier. (B) Flight information is displayed on an electronic terminal board. (C) Mechanics are repainting an aircraft wing. (D) Suitcases are stacked beside a kitchen counter.' }
    ],
    options: [
      { text: '(A) A ferry is docking along a wooden pier.' },
      { text: '(B) Flight information is displayed on an electronic terminal board.' },
      { text: '(C) Mechanics are repainting an aircraft wing.' },
      { text: '(D) Suitcases are stacked beside a kitchen counter.' }
    ],
    correctIndex: 1,
    explanation: 'Đáp án (B): Bảng điện tử nhà ga hiển thị lịch bay ("electronic terminal board") cạnh cửa kính nhìn ra máy bay.'
  },
  {
    sceneKey: 'cafe',
    caption: 'Espresso Counter & Steaming Cup',
    audioTurns: [
      { speaker: 'Narrator', gender: 'female', accent: 'US', text: 'Number 4. Look at the picture marked Number 4. (A) A hot beverage and pastry have been placed on a wooden counter. (B) Workers are paving a pedestrian bridge. (C) Library books are being returned to a cart. (D) Chairs have been stacked upside down on the floor.' }
    ],
    options: [
      { text: '(A) A hot beverage and pastry have been placed on a wooden counter.' },
      { text: '(B) Workers are paving a pedestrian bridge.' },
      { text: '(C) Library books are being returned to a cart.' },
      { text: '(D) Chairs have been stacked upside down on the floor.' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Đồ uống nóng đang bốc khói và bánh đặt trên quầy gỗ cạnh máy pha cà phê.'
  },
  {
    sceneKey: 'train',
    caption: 'High-Speed Rail Station Platform',
    audioTurns: [
      { speaker: 'Narrator', gender: 'male', accent: 'UK', text: 'Number 5. Look at the picture marked Number 5. (A) A high-speed train is positioned along a covered station platform. (B) Bicycles are parked inside a hospital corridor. (C) Cargo containers are floating across a river. (D) The railway tracks are blocked by fallen trees.' }
    ],
    options: [
      { text: '(A) A high-speed train is positioned along a covered station platform.' },
      { text: '(B) Bicycles are parked inside a hospital corridor.' },
      { text: '(C) Cargo containers are floating across a river.' },
      { text: '(D) The railway tracks are blocked by fallen trees.' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Đoàn tàu cao tốc đang đỗ dọc sân ga có mái che ("along a covered station platform").'
  },
  {
    sceneKey: 'hospital',
    caption: 'Medical Clinic & Physician with Chart',
    audioTurns: [
      { speaker: 'Narrator', gender: 'female', accent: 'US', text: 'Number 6. Look at the picture marked Number 6. (A) A physician wearing a stethoscope is holding a patient file near a clinic. (B) Chefs are chopping vegetables inside a restaurant. (C) Construction workers are demolishing a glass tower. (D) Shoppers are examining fruit beneath a striped awning.' }
    ],
    options: [
      { text: '(A) A physician wearing a stethoscope is holding a patient file near a clinic.' },
      { text: '(B) Chefs are chopping vegetables inside a restaurant.' },
      { text: '(C) Construction workers are demolishing a glass tower.' },
      { text: '(D) Shoppers are examining fruit beneath a striped awning.' }
    ],
    correctIndex: 0,
    explanation: 'Đáp án (A): Bác sĩ đeo ống nghe cầm hồ sơ bệnh án trước tòa nhà bệnh viện có biểu tượng chữ thập đỏ.'
  }
];

const TOEIC_PART2_QR = [
  { script: 'Woman: When will the revised quarterly budget be approved?\nMan: (A) By Thursday afternoon at the latest.\n(B) In the accounting office on floor four.\n(C) Yes, the revised figures look affordable.', correctIndex: 0, explanation: 'Câu hỏi "When" hỏi mốc thời gian → (A) "By Thursday afternoon at the latest".' },
  { script: 'Man: Could you look over the vendor agreement before I send it to Legal?\nWoman: (A) The legal office relocated last spring.\n(B) Sure, forward me the latest version right now.\n(C) No, I have never met that vendor.', correctIndex: 1, explanation: 'Câu nhờ vả lịch sự "Could you...?" → (B) nhận lời thực tế ("forward me the latest version").' },
  { script: 'Woman: Who is facilitating the onboarding workshop for new analysts?\nMan: (A) It begins promptly at nine thirty.\n(B) Actually, Marcus from Training offered to lead it.\n(C) Nearly twenty new hires registered.', correctIndex: 1, explanation: 'Câu hỏi "Who" → (B) nêu rõ người phụ trách ("Marcus from Training").' },
  { script: 'Man: Why was the safety audit postponed until next Tuesday?\nWoman: (A) Because the external inspector’s flight was cancelled.\n(B) Right beside the loading dock.\n(C) I audited the schedule yesterday.', correctIndex: 0, explanation: 'Câu hỏi "Why" → (A) nêu nguyên nhân trực tiếp ("Because the external inspector\'s flight was cancelled").' },
  { script: 'Woman: Haven’t we already ordered replacement cartridges for the third-floor printer?\nMan: (A) Let me double-check the procurement spreadsheet.\n(B) The third floor gets plenty of sunlight.\n(C) Print thirty copies in colour, please.', correctIndex: 0, explanation: 'Câu trả lời gián tiếp chuẩn ETS Part 2: "Let me double-check..." (Để tôi kiểm tra lại bảng mua sắm).' },
  { script: 'Man: Should we rent the downtown auditorium or stream the seminar online?\nWoman: (A) A hybrid format would reach far more regional clients.\n(B) Yes, I enjoyed the downtown symphony.\n(C) The auditorium holds five hundred seats.', correctIndex: 0, explanation: 'Câu hỏi lựa chọn "A or B?" → phương án kết hợp thứ ba (A) "A hybrid format..." là đáp án chuẩn công sở.' },
  { script: 'Woman: How did the product demonstration go with the Singapore buyers?\nMan: (A) By express courier tomorrow morning.\n(B) Even better than expected—they requested a formal quote.\n(C) Yes, they are based in Singapore.', correctIndex: 1, explanation: '"How did X go?" hỏi kết quả diễn ra thế nào → (B) "Tốt hơn mong đợi — họ đã yêu cầu báo giá chính thức".' },
  { script: 'Man: Where should I store these extra promotional brochures?\nWoman: (A) Leave them in the supply cabinet behind reception.\n(B) We printed five hundred copies.\n(C) The promotion ends on Friday.', correctIndex: 0, explanation: 'Câu hỏi "Where" → (A) chỉ đúng vị trí tủ vật tư sau quầy lễ tân.' }
];

const TOEIC_PART5_GRAMMAR = [
  { prompt: 'All travel expense reports must be submitted to Accounting _______ five business days of returning from a trip.', options: [{ text: 'within' }, { text: 'between' }, { text: 'among' }, { text: 'during' }], correctIndex: 0, explanation: 'Cụm giới từ thời hạn chuẩn ETS: "within + khoảng thời gian" (trong vòng 5 ngày làm việc).' },
  { prompt: 'Ms. Rivera earned a promotion to Regional Director because she _______ surpassed quarterly revenue goals for three consecutive years.', options: [{ text: 'consistent' }, { text: 'consistently' }, { text: 'consistency' }, { text: 'consist' }], correctIndex: 1, explanation: 'Bổ nghĩa cho động từ thường "surpassed" cần Trạng từ → "consistently".' },
  { prompt: '_______ severe port congestion last month, our freight partners delivered every priority shipment ahead of schedule.', options: [{ text: 'Despite' }, { text: 'Although' }, { text: 'Whereas' }, { text: 'Unless' }], correctIndex: 0, explanation: 'Sau chỗ trống là Cụm danh từ ("severe port congestion") không có V chia thì → dùng "Despite".' },
  { prompt: 'The security patch will restart workstations automatically at midnight; _______, staff should save all open files before departing.', options: [{ text: 'therefore' }, { text: 'however' }, { text: 'instead' }, { text: 'otherwise' }], correctIndex: 0, explanation: 'Quan hệ nguyên nhân – hệ quả sau dấu chấm phẩy → "therefore" (do đó).' },
  { prompt: 'Had the procurement committee _______ the revised quotation earlier, the plant could have avoided a costly production halt.', options: [{ text: 'approved' }, { text: 'approve' }, { text: 'approving' }, { text: 'approval' }], correctIndex: 0, explanation: 'Đảo ngữ câu điều kiện loại 3 chuẩn TOEIC 800+: "Had + S + V3/ed, S + could have + V3/ed" → "approved".' },
  { prompt: 'Attendees who register prior to October 15 will receive a _______ digital copy of the keynote proceedings.', options: [{ text: 'complimentary' }, { text: 'compliment' }, { text: 'complementing' }, { text: 'complimented' }], correctIndex: 0, explanation: 'Tính từ mang nghĩa "miễn phí" trước cụm danh từ "digital copy" → "complimentary".' },
  { prompt: 'Neither the regional supervisors nor the operations director _______ informed about the temporary parking gate closure.', options: [{ text: 'was' }, { text: 'were' }, { text: 'have' }, { text: 'are' }], correctIndex: 0, explanation: '"Neither A nor B" chia động từ theo chủ ngữ gần nhất B ("the operations director" — số ít) → "was".' },
  { prompt: 'The new analytics suite enables branch managers _______ live inventory levels across fourteen distribution hubs.', options: [{ text: 'to monitor' }, { text: 'monitoring' }, { text: 'monitored' }, { text: 'monitor' }], correctIndex: 0, explanation: 'Cấu trúc cố định: "enable + somebody + to V" → "to monitor".' },
  { prompt: 'Please inspect the delivery manifest carefully before signing to verify that the quantities match the _______ purchase order.', options: [{ text: 'original' }, { text: 'originally' }, { text: 'originate' }, { text: 'origin' }], correctIndex: 0, explanation: 'Trước danh từ ghép "purchase order" cần Tính từ → "original" (đơn đặt hàng gốc).' },
  { prompt: 'The architectural firm relocated its headquarters to a larger waterfront building _______ accommodate its growing engineering division.', options: [{ text: 'in order to' }, { text: 'so that' }, { text: 'because of' }, { text: 'even though' }], correctIndex: 0, explanation: 'Phía sau là động từ nguyên mẫu "accommodate" → dùng cụm chỉ mục đích "in order to + V".' }
];

function rotateTake(arr, offset, count) {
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

function buildToeicExamQuestions(rng, meta, fullLength = false) {
  const examNum = Math.max(1, Number(meta.examNumber) || 1);
  const qs = [];
  const p1Count = fullLength ? 3 : 2;
  const photos = rotateTake(TOEIC_PART1_PHOTOS, (examNum - 1) * p1Count, p1Count);
  photos.forEach((ph, i) => {
    const shuf = shuffleWithCorrect(rng, ph.options, ph.correctIndex);
    qs.push({
      id: `${meta.id}-p1-${i + 1}`,
      skill: 'listening',
      section: `PART 1 · PHOTOGRAPHS — Directions: Select the statement that best describes the picture`,
      type: 'mcq',
      visual: {
        type: 'scene',
        sceneKey: ph.sceneKey,
        badge: `PART 1 · PHOTOGRAPH ${i + 1}`,
        caption: ph.caption
      },
      audioTurns: ph.audioTurns,
      transcript: ph.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: `Listen to the four statements (A)–(D) and mark the ONE statement that best describes what you see in Photograph ${i + 1}.`,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: ph.explanation,
      examTipVi: 'TOEIC Part 1: Nghe thật kỹ động từ chính (is holding / are seated / is displayed) và loại ngay phương án chứa đồ vật không xuất hiện trong ảnh.'
    });
  });

  const p2Count = fullLength ? 4 : 2;
  const p2Items = rotateTake(TOEIC_PART2_QR, (examNum - 1) * p2Count, p2Count);
  p2Items.forEach((item, i) => {
    qs.push({
      id: `${meta.id}-p2-${i + 1}`,
      skill: 'listening',
      section: 'PART 2 · QUESTION–RESPONSE — Mark the best response (A), (B), or (C)',
      type: 'mcq',
      audioText: item.script,
      transcript: item.script,
      promptEn: `Part 2 · Dialog #${((examNum - 1) * p2Count + i) % TOEIC_PART2_QR.length + 1}: Hear the question and three responses, then select the best response.`,
      options: [
        { id: 'A', text: 'Mark your answer (A)' },
        { id: 'B', text: 'Mark your answer (B)' },
        { id: 'C', text: 'Mark your answer (C)' }
      ],
      correctIndex: item.correctIndex,
      explanation: item.explanation,
      examTipVi: 'Bắt 2 từ đầu câu hỏi (When / Who / Why / How / Could you) và cảnh giác với đáp án lặp lại từ phát âm giống hệt câu hỏi.'
    });
  });

  // Part 3: Workplace Conversation
  const discount = pick(rng, [15, 20, 25]);
  const day = pick(rng, ['Wednesday', 'Thursday', 'Friday']);
  const p3Turns = [
    { speaker: 'Woman', gender: 'female', accent: 'US', text: `Hi Daniel, did you review the client inquiry regarding our ${meta.topicName.toLowerCase()} enterprise plan?` },
    { speaker: 'Man', gender: 'male', accent: 'UK', text: `Yes, I went through it this morning. They’re ready to sign an annual contract provided we grant a ${discount} percent volume discount and finish setup by ${day}.` },
    { speaker: 'Woman', gender: 'female', accent: 'US', text: `Finance already pre-approved the ${discount} percent bracket for annual subscriptions. I’ll email the countersigned agreement right after lunch so Engineering can begin tomorrow.` }
  ];
  qs.push(
    {
      id: `${meta.id}-p3-1`,
      skill: 'listening',
      section: 'PART 3 · SHORT CONVERSATIONS — Workplace Dialogue',
      type: 'mcq',
      audioTurns: p3Turns,
      transcript: p3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      transcriptVi: `Khách hàng đồng ý ký hợp đồng năm với điều kiện giảm ${discount}% theo khối lượng và hoàn tất cài đặt trước thứ ${day}. Phòng Tài chính đã duyệt mức giảm, người nữ sẽ gửi hợp đồng ký sẵn ngay sau bữa trưa.`,
      promptEn: 'What condition does the client require before signing the annual contract?',
      options: [
        { id: 'A', text: `A ${discount}% volume discount and setup completed by ${day}` },
        { id: 'B', text: 'A complimentary six-month pilot with no contract' },
        { id: 'C', text: 'Replacing the engineering lead prior to launch' },
        { id: 'D', text: 'Relocating the briefing to the London branch' }
      ],
      correctIndex: 0,
      explanation: `Người nam nêu rõ điều kiện sau "provided": mức chiết khấu ${discount}% và hoàn tất cài đặt trước ${day}.`,
      examTipVi: 'Trong TOEIC Part 3, liên từ "provided (that)" có nghĩa là "miễn là / với điều kiện là".'
    },
    {
      id: `${meta.id}-p3-2`,
      skill: 'listening',
      section: 'PART 3 · SHORT CONVERSATIONS — Next Step',
      type: 'mcq',
      audioTurns: p3Turns,
      transcript: p3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'What will the woman most likely do immediately after lunch?',
      options: [
        { id: 'A', text: 'Email the countersigned agreement to the client' },
        { id: 'B', text: 'Ask Finance to withdraw the corporate discount' },
        { id: 'C', text: 'Postpone engineering onboarding until next quarter' },
        { id: 'D', text: 'Schedule interviews for additional sales staff' }
      ],
      correctIndex: 0,
      explanation: 'Lượt nói cuối: "I’ll email the countersigned agreement right after lunch..."',
      examTipVi: 'Câu hỏi "What will the woman/man do next?" thường nằm trong câu cuối của đoạn hội thoại.'
    }
  );

  // Part 4: Talk + Graphic Schedule
  const newRoom = pick(rng, ['Grand Hall B', 'Conference Suite 305', 'Innovation Lab 2A']);
  const p4Turns = [
    { speaker: 'Announcer', gender: 'female', accent: 'AU', text: `Attention all delegates attending today’s ${meta.topicName} Summit. Because of an urgent audio-visual upgrade in Main Auditorium A, the 2:30 p.m. keynote address has been relocated to ${newRoom}.` },
    { speaker: 'Announcer', gender: 'female', accent: 'AU', text: 'Afternoon refreshments will still be served at 2:00 p.m. in the Atrium Lounge, and presentation slides are already posted on the internal portal. Please wear your staff badge for express entry.' }
  ];
  qs.push({
    id: `${meta.id}-p4-1`,
    skill: 'listening',
    section: 'PART 4 · SHORT TALKS — Graphic Information Tie-In',
    type: 'mcq',
    visual: {
      type: 'table_matrix',
      title: `Summit Afternoon Schedule — ${meta.topicName}`,
      unit: 'Notice Posted 13:00',
      headers: ['Time', 'Session', 'Scheduled Venue', 'Remarks'],
      rows: [
        ['14:00', 'Networking & Refreshments', 'Atrium Lounge', 'On Schedule'],
        ['14:30', `${meta.topicName} Keynote`, 'Main Auditorium A', 'See Announcement'],
        ['16:00', 'Panel Q&A', 'Boardroom C', 'Confirmed']
      ]
    },
    audioTurns: p4Turns,
    transcript: p4Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
    promptEn: 'Look at the graphic. Where will the 14:30 keynote session now be held?',
    options: [
      { id: 'A', text: newRoom },
      { id: 'B', text: 'Main Auditorium A' },
      { id: 'C', text: 'Atrium Lounge' },
      { id: 'D', text: 'Boardroom C' }
    ],
    correctIndex: 0,
    explanation: `Thông báo dời phiên Keynote 14:30 từ Main Auditorium A sang ${newRoom} do nâng cấp hệ thống nghe nhìn.`,
    examTipVi: 'Đối chiếu dòng bị thay đổi trên bảng (14:30 Keynote) với thông tin mới nhất trong băng ghi âm.'
  });

  // Part 5: Incomplete Sentences (rotated disjoint slice per exam!)
  const p5Count = fullLength ? 5 : 3;
  const p5List = rotateTake(TOEIC_PART5_GRAMMAR, (examNum - 1) * p5Count, p5Count);
  p5List.forEach((g, i) => {
    const shuf = shuffleWithCorrect(rng, g.options, g.correctIndex);
    qs.push({
      id: `${meta.id}-p5-${i + 1}`,
      skill: 'reading',
      section: 'PART 5 · INCOMPLETE SENTENCES — Grammar & Business Vocabulary',
      type: 'mcq',
      promptEn: g.prompt,
      options: shuf.options,
      correctIndex: shuf.correctIndex,
      explanation: g.explanation,
      examTipVi: 'Xác định chức năng từ loại trước (Danh/Động/Tính/Trạng/Giới từ) để chọn đáp án chính xác trong dưới 15 giây.'
    });
  });

  // Part 6 & Part 7: Printed White-Paper Official Corporate Memo
  const month = pick(rng, ['March', 'May', 'September', 'October']);
  const budget = pick(rng, ['$1,450', '$1,890', '$2,400', '$3,200']);
  const docEmail = {
    type: 'business_doc',
    docKind: 'INTERNAL MEMORANDUM — OPERATIONS DIVISION',
    refCode: `MEMO-${String(meta.examNumber).padStart(3, '0')}`,
    metaRows: [
      { k: 'To', v: `All ${meta.topicName} Department Leads` },
      { k: 'From', v: 'Claire Bennett, Director of Operations' },
      { k: 'Date', v: `${month} 12` },
      { k: 'Subject', v: `Q3 Workflow Upgrade & Allocation (${budget})` }
    ],
    body: `Dear Colleagues,\n\nFollowing last week’s operational review in ${meta.topicName.toLowerCase()}, executive leadership has approved an additional ${budget} per unit to modernize field equipment beginning ${month} 25.\n\n[Blank 1] Every department lead must upload an itemized request via the Procurement Portal no later than ${month} 18 so orders can be consolidated for bulk pricing.\n\nPlease be aware that requests received after the deadline will be deferred to Q4. If your branch requires tailored staff workshops prior to rollout, please contact Marcus Reid in Learning & Development to reserve a session.\n\nRegards,\nClaire Bennett`
  };

  qs.push(
    {
      id: `${meta.id}-p6-1`,
      skill: 'reading',
      section: 'PART 6 · TEXT COMPLETION — Sentence Insertion',
      type: 'mcq',
      visual: docEmail,
      promptEn: 'Which sentence best fits in [Blank 1] of the memorandum?',
      options: [
        { id: 'A', text: 'To prevent supply bottlenecks, we are streamlining equipment approvals this quarter.' },
        { id: 'B', text: 'The ground-floor cafeteria will introduce seasonal soups next Tuesday.' },
        { id: 'C', text: 'Last December’s charity dinner raised record donations from guests.' },
        { id: 'D', text: 'All commuter rail lines have been suspended until further notice.' }
      ],
      correctIndex: 0,
      explanation: 'Câu điền vào [Blank 1] kết nối mạch logic giữa việc phê duyệt ngân sách mua thiết bị và quy trình nộp đề xuất gộp đơn mua sắm.',
      examTipVi: 'Câu chèn Part 6 luôn liên kết trực tiếp về chủ đề với câu ngay trước và câu ngay sau.'
    },
    {
      id: `${meta.id}-p7-1`,
      skill: 'reading',
      section: 'PART 7 · READING COMPREHENSION — Single Document',
      type: 'mcq',
      visual: docEmail,
      promptEn: `What will happen if a department submits its itemized request on ${month} 20?`,
      options: [
        { id: 'A', text: 'The request will be postponed until the fourth quarter.' },
        { id: 'B', text: 'The unit will receive double the approved allocation.' },
        { id: 'C', text: 'Procurement will ship the equipment overnight.' },
        { id: 'D', text: 'Marcus Reid will cancel the department’s Q3 review.' }
      ],
      correctIndex: 0,
      explanation: `Hạn chót là ${month} 18; văn bản ghi rõ: "requests received after the deadline will be deferred to Q4" ("deferred" = "postponed").`,
      examTipVi: 'Cặp từ đồng nghĩa tủ TOEIC Part 7: defer = postpone; prior to = before; tailored = customized.'
    },
    {
      id: `${meta.id}-p7-2`,
      skill: 'reading',
      section: 'PART 7 · READING COMPREHENSION — Detail Lookup',
      type: 'mcq',
      visual: docEmail,
      promptEn: 'Why are branch leads advised to contact Marcus Reid?',
      options: [
        { id: 'A', text: 'To arrange customized staff training before the rollout' },
        { id: 'B', text: 'To dispute the operational review results' },
        { id: 'C', text: 'To request personal travel reimbursements' },
        { id: 'D', text: 'To audit the bulk pricing contract' }
      ],
      correctIndex: 0,
      explanation: 'Đoạn cuối: "If your branch requires tailored staff workshops prior to rollout, please contact Marcus Reid..."',
      examTipVi: 'Quét nhanh tên riêng (Marcus Reid) trong văn bản để chốt đáp án trong 5 giây.'
    }
  );

  return qs;
}

// =========================================================================
// 4. AUTHENTIC VIETNAM MOET VSTEP.3-5 (B1 / B2 / C1) COMPOSER
// =========================================================================
function buildVstepExamQuestions(rng, meta) {
  const city = pick(rng, ['Hanoi', 'Ho Chi Minh City', 'Da Nang', 'Hue', 'Can Tho']);
  const uni = pick(rng, ['Vietnam National University', 'University of Foreign Languages', 'Ho Chi Minh City University of Education', 'National Economics University']);
  const pct = pick(rng, [42, 48, 56, 64]);

  const l1Turns = [
    { speaker: 'Announcer', gender: 'female', accent: 'UK', text: `Good afternoon, students of ${uni}. Please note that the public seminar on ${meta.topicName}, originally scheduled for Friday morning in Hall A, has been moved to Saturday at 8:30 a.m. in Lecture Room B2. Admission remains free, and digital certificates will be emailed to all attendees who sign the attendance register.` }
  ];
  const l2Turns = [
    { speaker: 'Student A', gender: 'male', accent: 'US', text: `Hi Lan, are you joining the youth initiative on ${meta.topicName.toLowerCase()} in ${city} this weekend?` },
    { speaker: 'Student B', gender: 'female', accent: 'UK', text: 'I really wanted to because it links directly to my graduation thesis. Unfortunately, I have to help my cousin move apartments on Saturday morning, so I signed up for the Sunday afternoon shift instead.' },
    { speaker: 'Student A', gender: 'male', accent: 'US', text: 'That works out nicely—I’m on the Sunday afternoon team too, distributing bilingual handbooks.' }
  ];
  const l3Turns = [
    { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: `In today’s lecture on ${meta.topicName}, let us examine why awareness campaigns frequently fail to alter daily habits. A 2025 regional study across Southeast Asian campuses found that ${pct}% of students understood the issue well, yet fewer than a quarter adjusted their weekly routines.` },
    { speaker: 'Lecturer', gender: 'male', accent: 'UK', text: 'Behavioural scientists call this discrepancy the value–action gap. Closing it depends on making constructive choices convenient, socially visible, and financially practical rather than relying exclusively on alarming warnings.' }
  ];

  const readingPassage = [
    `Across rapidly expanding Vietnamese cities such as ${city}, conversations about ${meta.topicName} have shifted from academic conferences into everyday civic life. Over the past five years, municipal planners and local universities have piloted community programmes designed to translate broad policy goals into achievable daily practices.`,
    `One notable finding from these joint pilots is that peer influence consistently outperforms top-down posters in motivating young adults. When university students witness classmates adopting constructive habits—sharing verified resources, conserving utilities, or mentoring freshmen—participation expands naturally across dormitories and clubs.`,
    `Nevertheless, policy researchers warn against treating volunteer enthusiasm as a substitute for sustained public investment. Without dependable infrastructure, transparent benchmarks, and long-term funding, even the most energetic campus initiatives tend to lose momentum after their first twelve months. Durable transformation therefore depends on uniting grassroots commitment with reliable institutional backing.`
  ].join('\n\n');

  return [
    {
      id: `${meta.id}-vl-1`,
      skill: 'listening',
      section: 'LISTENING · PART 1 — Short Announcement (Listen ONCE)',
      type: 'mcq',
      audioTurns: l1Turns,
      transcript: l1Turns[0].text,
      promptEn: `When and where will the ${meta.topicName} seminar take place?`,
      options: [
        { id: 'A', text: 'Saturday at 8:30 a.m. in Lecture Room B2' },
        { id: 'B', text: 'Friday morning in Hall A' },
        { id: 'C', text: 'Saturday afternoon online only' },
        { id: 'D', text: 'Friday at 8:30 a.m. in Lecture Room B2' }
      ],
      correctIndex: 0,
      explanation: 'Thông báo đổi từ sáng thứ Sáu ở Hall A sang sáng thứ Bảy 8:30 tại Lecture Room B2 ("moved to Saturday at 8:30 a.m. in Lecture Room B2").',
      examTipVi: 'VSTEP Listening chỉ phát đúng 1 lần — chú ý ngay các động từ dời lịch (moved to / rescheduled).'
    },
    {
      id: `${meta.id}-vl-2`,
      skill: 'listening',
      section: 'LISTENING · PART 2 — Campus Conversation',
      type: 'mcq',
      audioTurns: l2Turns,
      transcript: l2Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'Why did Lan register for the Sunday afternoon shift?',
      options: [
        { id: 'A', text: 'She has to help her cousin move apartments on Saturday morning' },
        { id: 'B', text: 'The topic is unrelated to her graduation thesis' },
        { id: 'C', text: 'The Saturday morning shift had no remaining spots' },
        { id: 'D', text: 'She needs to submit her bilingual handbook on Saturday' }
      ],
      correctIndex: 0,
      explanation: 'Lan giải thích: "Unfortunately, I have to help my cousin move apartments on Saturday morning, so I signed up for the Sunday afternoon shift instead."',
      examTipVi: 'Lý do thay đổi kế hoạch luôn xuất hiện ngay sau "Unfortunately / Because".'
    },
    {
      id: `${meta.id}-vl-3`,
      skill: 'listening',
      section: 'LISTENING · PART 3 — Academic Mini-Lecture (B2–C1)',
      type: 'mcq',
      audioTurns: l3Turns,
      transcript: l3Turns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
      promptEn: 'What does the lecturer mean by the "value–action gap"?',
      options: [
        { id: 'A', text: 'People understand an issue well yet still rarely change their weekly habits' },
        { id: 'B', text: 'Universities disagree with students over financial incentives' },
        { id: 'C', text: 'Alarming warnings are the fastest way to change public behaviour' },
        { id: 'D', text: 'Fewer than a quarter of students have heard of the topic' }
      ],
      correctIndex: 0,
      explanation: `Bài giảng chỉ rõ ${pct}% sinh viên hiểu rõ vấn đề nhưng chưa tới 1/4 điều chỉnh thói quen hằng tuần — đó là khoảng cách giữa nhận thức và hành động.`,
      examTipVi: 'VSTEP Part 3 phân loại B2→C1 bằng các câu định nghĩa thuật ngữ học thuật.'
    },
    {
      id: `${meta.id}-vr-1`,
      skill: 'reading',
      section: 'READING · PASSAGE 1 — Main Idea',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'Which statement best expresses the main idea of the passage?',
      options: [
        { id: 'A', text: `Lasting progress in ${meta.topicName.toLowerCase()} requires uniting community engagement with institutional investment` },
        { id: 'B', text: 'Top-down posters remain more persuasive to students than peer networks' },
        { id: 'C', text: 'Volunteer clubs can fully replace municipal infrastructure budgets' },
        { id: 'D', text: `Universities in ${city} have discontinued all local pilot programmes` }
      ],
      correctIndex: 0,
      explanation: 'Đoạn 2 nêu vai trò cộng đồng/bạn bè, đoạn 3 nêu vai trò hạ tầng & ngân sách thể chế, câu cuối tổng hợp sự kết hợp của cả hai.',
      examTipVi: 'Đáp án Main Idea chuẩn VSTEP phải bao trùm đủ luận điểm của toàn bài.'
    },
    {
      id: `${meta.id}-vr-2`,
      skill: 'reading',
      section: 'READING · PASSAGE 1 — Vocabulary in Context',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'The phrase "lose momentum" in Paragraph 3 is closest in meaning to:',
      options: [
        { id: 'A', text: 'gradually weaken and slow down' },
        { id: 'B', text: 'expand rapidly across provinces' },
        { id: 'C', text: 'secure permanent government funding' },
        { id: 'D', text: 'become legally compulsory' }
      ],
      correctIndex: 0,
      explanation: 'Trong ngữ cảnh thiếu hạ tầng hỗ trợ, nỗ lực tình nguyện dù nhiệt huyết cũng mất đà và yếu dần ("gradually weaken and slow down").',
      examTipVi: 'Thay lần lượt 4 phương án vào câu gốc để kiểm tra tính logic với từ nối "even the most energetic...".'
    },
    {
      id: `${meta.id}-vr-3`,
      skill: 'reading',
      section: 'READING · PASSAGE 1 — Inference (B2–C1)',
      type: 'mcq',
      passageEn: readingPassage,
      promptEn: 'What can be inferred about top-down promotional posters from Paragraph 2?',
      options: [
        { id: 'A', text: 'They are less effective at motivating young citizens than peer influence' },
        { id: 'B', text: 'They have been banned inside university dormitories' },
        { id: 'C', text: 'They cost more to print than building municipal infrastructure' },
        { id: 'D', text: 'They guarantee full student participation within one month' }
      ],
      correctIndex: 0,
      explanation: 'Đoạn 2: "peer influence consistently outperforms top-down posters" → suy ra áp phích áp đặt kém hiệu quả hơn ảnh hưởng đồng trang lứa.',
      examTipVi: 'Cụm "A outperforms B" luôn suy ra B kém hiệu quả hơn A.'
    },
    {
      id: `${meta.id}-vw-1`,
      skill: 'writing',
      weight: 1,
      section: 'WRITING · TASK 1 — Interactive Email (Minimum 120 words · 1/3 Weight)',
      type: 'writing',
      minWords: 120,
      visual: {
        type: 'business_doc',
        docKind: 'VSTEP.3-5 WRITING TASK 1 · INCOMING EMAIL',
        refCode: `${meta.id.toUpperCase()}-T1`,
        metaRows: [
          { k: 'From', v: 'Alex <alex.student@campus.edu>' },
          { k: 'Subject', v: `Quick questions about ${meta.topicName} in Vietnam` },
          { k: 'Requirement', v: 'Write at least 120 words (20 minutes)' }
        ],
        body: `Hi there,\n\nI’m preparing a short talk for my college society about ${meta.topicName.toLowerCase()} in Vietnam. Could you help me with three quick questions?\n1. How much attention do young people in your city pay to this topic?\n2. What is one practical habit or project you have personally tried?\n3. What advice would you give to exchange students visiting Vietnam?\n\nThanks so much—looking forward to your reply!\nBest, Alex`
      },
      promptEn: 'Read the email from your friend Alex and write a reply of at least 120 words answering ALL three questions.',
      targetVocabulary: ['delighted', 'personally', 'initiative', 'recommend'],
      sampleAnswer: `Dear Alex,\n\nI was delighted to hear from you and glad to help with your upcoming society talk! Here in ${city}, ${meta.topicName.toLowerCase()} has attracted growing attention among university students through campus forums and youth clubs.\n\nPersonally, I joined a weekend campus initiative last semester where we shared concise practical guides with local families. Not only did it sharpen my teamwork skills, but it also showed me how small everyday actions build real momentum.\n\nFor exchange students visiting Vietnam, I would strongly recommend joining a university cultural club early on—it is the easiest way to see how communities combine modern ideas with warm hospitality. Let me know if you need any extra notes for your slides!\n\nWarm regards,\nMinh`,
      explanation: 'VSTEP Writing Task 1 (trọng số 1/3): Trả lời đủ 3 câu hỏi, văn phong thân thiện tự nhiên với bạn bè, kết hợp cấu trúc đảo ngữ ("Not only did it...") để kéo điểm lên B2–C1.',
      examTipVi: 'Kiểm tra đủ 3 ý hỏi trước khi chuyển sang Task 2.'
    },
    {
      id: `${meta.id}-vw-2`,
      skill: 'writing',
      weight: 2,
      section: 'WRITING · TASK 2 — Academic Essay (Minimum 250 words · 2/3 Weight)',
      type: 'writing',
      minWords: 250,
      promptEn: `Rapid changes in ${meta.topicName.toLowerCase()} bring both valuable opportunities and significant challenges for young people today.\n\nWrite an essay of at least 250 words discussing the main benefits and drawbacks of this trend, and suggesting practical measures for individuals and schools.`,
      targetVocabulary: ['moreover', 'drawback', 'consequently', 'practical', 'sustainable'],
      sampleAnswer: `In recent years, developments in ${meta.topicName.toLowerCase()} have reshaped how young people study, collaborate, and plan their careers. While this shift brings undeniable opportunities, it also introduces practical challenges that call for thoughtful action from both schools and individuals.\n\nOn the positive side, modern advances widen access to reliable knowledge and equip learners to tackle real-world issues efficiently. Students can now exchange ideas with international peers, verify research data rapidly, and join collaborative projects across borders. Moreover, early exposure to contemporary methods cultivates critical thinking and adaptability—qualities highly valued in modern workplaces.\n\nHowever, several drawbacks deserve careful attention. Rapid transformation can heighten pressure and widen gaps between well-funded urban institutions and under-resourced schools. Without clear mentorship, learners may feel overwhelmed by conflicting advice or favour speed over genuine depth.\n\nTo capture the advantages while reducing these risks, coordinated effort is essential. Universities should integrate hands-on community projects into core courses, while students ought to develop disciplined habits of source verification and self-reflection. Consequently, pairing institutional guidance with personal responsibility will foster sustainable progress for the next generation.`,
      explanation: 'VSTEP Writing Task 2 (trọng số 2/3): Đủ 4 đoạn cân đối (Mở bài · Lợi ích · Hạn chế · Giải pháp + Kết luận), đạt chuẩn từ vựng & mạch lạc B2–C1.',
      examTipVi: 'Viết ít nhất 260 từ (dưới 250 từ bị trừ nặng điểm độ dài theo quy chế MOET).'
    },
    {
      id: `${meta.id}-vsp-2`,
      skill: 'speaking',
      section: 'SPEAKING · PART 2 — Solution Discussion (1 min prep + 2 mins talk)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 120,
      accent: 'UK',
      visual: {
        type: 'process_flow',
        headerLabel: 'VSTEP SPEAKING PART 2 · SOLUTION DISCUSSION OPTIONS',
        title: `Situation: Raising Student Engagement in ${meta.topicName}`,
        steps: [
          { title: 'Option A: Workshop', detail: 'Hands-on campus lab' },
          { title: 'Option B: Online Hub', detail: 'Short video campaign' },
          { title: 'Option C: Field Trip', detail: 'Site visit & expert Q&A' },
          { title: 'Final Verdict', detail: 'Choose 1 & justify' }
        ]
      },
      audioText: `Examiner: Situation. Your university club wants to organise an activity on ${meta.topicName}. Three options are proposed: hosting an interactive campus workshop, running an online campaign, or arranging a field trip. Which option do you think is the best choice?`,
      promptEn: 'Choose the BEST option among (A) Interactive Workshop, (B) Online Campaign, and (C) Field Trip. Explain your choice and why the other two options are less suitable.',
      sampleAnswer: `If I were responsible for organising this club activity on ${meta.topicName.toLowerCase()}, I would definitely choose an interactive campus workshop. Firstly, a hands-on workshop is affordable and gives participants direct feedback while they practise real skills. Although an online campaign reaches more screens, viewers often scroll past posts without lasting engagement. Likewise, a field trip sounds memorable, yet transport expenses and busy exam schedules would prevent many students from attending. Therefore, an interactive workshop offers the strongest balance of depth, budget, and accessibility.`,
      explanation: 'Mấu chốt đạt B2–C1 VSTEP Speaking Part 2: chọn rõ 1 phương án + nêu 2 lý do ủng hộ + phân tích lý do KHÔNG chọn 2 phương án còn lại.',
      examTipVi: 'Nhất định phải đề cập cả 2 phương án bị loại (dùng "Although..." / "Likewise...") để trọn điểm Task Fulfillment.'
    },
    {
      id: `${meta.id}-vsp-3`,
      skill: 'speaking',
      section: 'SPEAKING · PART 3 — Topic Development + Mind-Map (1 min prep + 3 mins talk)',
      type: 'speaking',
      prepSec: 60,
      speakSec: 180,
      accent: 'UK',
      visual: {
        type: 'mind_map',
        headerLabel: `VSTEP SPEAKING PART 3 · OFFICIAL MIND-MAP (${meta.topicName})`,
        centerTopic: meta.topicName,
        branches: [
          'Practical Skill Growth',
          'Community & Global Impact',
          'Long-Term Efficiency',
          '[Your own idea]'
        ]
      },
      audioText: `Examiner: In Part Three, please develop the topic: Why ${meta.topicName} matters for modern society. You may use the ideas in the diagram and add your own idea. Follow-up question: What role should universities play?`,
      promptEn: `Develop the topic using the Mind-Map ("${meta.topicName}") plus your own idea, then answer the follow-up question: "How should universities support students in this area?"`,
      sampleAnswer: `There is little doubt that ${meta.topicName.toLowerCase()} plays a vital role in contemporary society. To begin with, engaging with it fosters practical skill growth, equipping students with analytical habits transferable to any career. Secondly, it generates measurable community and global impact by linking local action to international standards. A third benefit is long-term efficiency, since proactive planning consistently reduces waste down the line. Beyond these three points, I would add personal fulfilment—contributing to constructive change builds confidence and purpose. Regarding universities, they should weave applied community projects into credit courses so learners experience real impact alongside theory.`,
      explanation: 'VSTEP Speaking Part 3 (phân loại C1): Bám mượt 3 nhánh Mind-Map + 1 ý riêng bằng từ nối rõ ràng (To begin with / Secondly / A third benefit / Beyond these three points) rồi trả lời câu hỏi mở rộng.',
      examTipVi: 'Nhìn trực tiếp Sơ đồ Mind-Map bên trái để giữ mạch nói tự nhiên suốt 2–3 phút.'
    }
  ];
}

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
  const examNum = Math.max(1, Number(examMeta.examNumber) || 1);
  let questions = [];

  if (examMeta.track === 'ielts') {
    const lSet = IELTS_LISTENING_SETS[(examNum - 1) % IELTS_LISTENING_SETS.length];
    const p1 = lSet.buildPart1(rng);
    // Keep index 1 (Hannah) for exam #1, alternate cleanly across #1, #2, #3...
    const p4 = IELTS_PART4_LECTURES[examNum % IELTS_PART4_LECTURES.length];
    const rPassages = rotateTake(IELTS_READING_PASSAGES, examNum - 1, fullLength ? 2 : 1);
    const writingQs = buildIeltsWritingTasks(rng, examMeta);
    const speakingQs = buildIeltsSpeakingTasks(examMeta);

    const listeningQs = [
      {
        id: `${examMeta.id}-l-1`,
        skill: 'listening',
        type: 'mcq',
        visual: {
          type: 'scene',
          sceneKey: lSet.sceneKey,
          badge: `IELTS LISTENING · PART 1`,
          caption: `${examMeta.subFormat} — Everyday Context`
        },
        audioIntroEn: lSet.part1Intro,
        audioTurns: p1.audioTurns,
        transcript: p1.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
        transcriptVi: p1.transcriptVi,
        ...p1.q1
      },
      {
        id: `${examMeta.id}-l-2`,
        skill: 'listening',
        audioTurns: p1.audioTurns,
        transcript: p1.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
        transcriptVi: p1.transcriptVi,
        ...p1.q2
      },
      {
        id: `${examMeta.id}-l-3`,
        skill: 'listening',
        type: 'mcq',
        audioIntroEn: p4.intro,
        audioTurns: p4.audioTurns,
        transcript: p4.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
        transcriptVi: p4.transcriptVi,
        ...p4.q1
      },
      {
        id: `${examMeta.id}-l-4`,
        skill: 'listening',
        type: 'mcq',
        audioTurns: p4.audioTurns,
        transcript: p4.audioTurns.map((t) => `${t.speaker}: ${t.text}`).join('\n'),
        transcriptVi: p4.transcriptVi,
        ...p4.q2
      }
    ];

    const readingQs = rPassages.flatMap((rp, pIdx) =>
      rp.questions.map((rq, qIdx) => ({
        ...rq,
        id: `${examMeta.id}-r-${pIdx + 1}-${qIdx + 1}`,
        skill: 'reading',
        passageTitle: rp.title,
        passageEn: rp.passage
      }))
    );

    questions = [...listeningQs, ...readingQs, ...writingQs, ...speakingQs];
  } else if (examMeta.track === 'toeic') {
    questions = buildToeicExamQuestions(rng, examMeta, fullLength);
  } else {
    questions = buildVstepExamQuestions(rng, examMeta);
    if (fullLength) {
      const extraPassage = pick(rng, IELTS_READING_PASSAGES);
      const extraQs = extraPassage.questions
        .filter((q) => q.type === 'mcq' || q.type === 'tfng')
        .map((q, idx) => ({
          ...q,
          id: `${examMeta.id}-vr-ext-${idx + 1}`,
          skill: 'reading',
          section: 'READING · PASSAGE 2 — Academic Comprehension',
          passageTitle: extraPassage.title,
          passageEn: extraPassage.passage
        }));
      questions = [...questions.slice(0, 6), ...extraQs, ...questions.slice(6)];
    }
  }

  const baseBuilt = {
    ...examMeta,
    durationMinutes: fullLength ? Math.min(150, Math.max(90, examMeta.durationMinutes * 2)) : Math.max(90, examMeta.durationMinutes),
    totalQuestions: questions.length,
    questions
  };

  const built = expandEnglishExamTo100(baseBuilt, rng);

  if (GENERATED_EXAM_LRU.size >= MAX_CACHE_EXAMS) {
    const oldestKey = GENERATED_EXAM_LRU.keys().next().value;
    if (oldestKey) GENERATED_EXAM_LRU.delete(oldestKey);
  }
  GENERATED_EXAM_LRU.set(cacheKey, built);
  return built;
}
