/**
 * englishTheoryPart2.js — Bách Khoa Lý Thuyết Tiếng Anh (Phần 2: Chuyên đề 6 → 10)
 * Bao phủ Ngữ pháp B2 Trung Cao Cấp → C1–C2 Siêu Nâng Cao (IELTS 8.0+ / TOEIC 990 / CPE).
 */

export const ENGLISH_THEORY_PART_2 = [
  {
    id: 'passive_voice',
    order: 6,
    icon: '🔄',
    levelRange: 'A2 → C1',
    tier: 'core',
    title: 'Thể Bị Động Toàn Diện (Từ Cơ Bản Đến 7 Dạng Bị Động Đặc Biệt)',
    subtitle: 'Passive Voice across 12 Tenses, Causatives & Impersonal Reporting',
    color: 'from-sky-500 to-indigo-600',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    summary:
      'Làm chủ công thức bị động chuẩn S + be + V3/ed across 12 thì cùng 7 cấu trúc bị động đặc biệt hay gặp nhất trong kỳ thi chuyên Anh, IELTS & TOEIC: Nhờ vả, Tường thuật kép, Tri giác, Make/Let, Need.',
    topics: [
      {
        id: 'passive_core',
        title: '6.1 Nguyên tắc Bị động & Thứ tự BY / Vị trí Trạng từ',
        level: 'A2 → B2',
        formulas: [
          'Công thức chung: S(O cũ) + [be chia theo thì] + V3/ed + (trạng từ cách thức) + (by + O) + (nơi chốn trước thời gian)',
          'Vị trí trạng từ chuẩn: [Nơi chốn] → [by + Agent] → [Thời gian] (The painting was stolen from the museum by a thief last night)',
          'Lược bỏ BY khi chủ thể không xác định: by people, by someone, by them, by everyone',
          'Dùng WITH thay BY cho công cụ / chất liệu / nguyên nhân (The door was opened with a key; The mountain is covered with snow)'
        ],
        details: [
          'Động từ có 2 tân ngữ (give, send, show, buy, offer): Có 2 cách viết bị động. Nếu đảo vật lên trước, phải thêm giới từ "to" (give/send/lend/show) hoặc "for" (buy/make/cook) trước người (A gift was bought FOR me).',
          'Nội động từ (happen, occur, arrive, sleep, die, rise, exist) KHÔNG BAO GIỜ có dạng bị động!'
        ],
        examples: [
          { en: 'The room is being cleaned carefully at the moment.', vi: 'Bị động Hiện tại tiếp diễn: is/are + being + V3/ed' },
          { en: 'The letter must have been sent by mistake.', vi: 'Bị động Modal Perfect: modal + have been + V3/ed' }
        ],
        trap: '⚠️ Lỗi kinh điển: "An accident was happened" -> SAI! "happen / occur / take place" là nội động từ -> phải viết "An accident happened."'
      },
      {
        id: 'passive_special',
        title: '6.2 7 Dạng Bị Động Đặc Biệt Siêu Quan Trọng (B2 → C2)',
        level: 'B2 → C2',
        formulas: [
          '1. Nhờ vả (Causative): Chủ động [have + sb + V0 | get + sb + to V0] → Bị động [have / get + sth + V3/ed]',
          '2. Tường thuật (Reporting Verbs: say, think, believe, report, rumor): It is said that + S2 + V2  HOẶC  S2 + is/are said + to V0 (cùng thì) / to have V3 (lệch thì quá khứ)',
          '3. Tri giác (see, hear, watch, notice): Active: S + see + O + V0/V-ing → Passive: O + be seen + TO V0 / V-ing',
          '4. Sai khiến Make/Let: make sb V0 -> be made TO V0 | let sb V0 -> be allowed TO V0',
          '5. Cần thiết Need: S(vật) + need + V-ing  =  S(vật) + need + to be V3/ed',
          '6. Mệnh lệnh: Turn off the light! -> Let the light be turned off!',
          '7. Khuyên/Đề xuất: S + suggest/recommend + V-ing -> S + suggest + (that) + O + (should) + be V3/ed'
        ],
        details: [
          'Cực kỳ chú ý "make" & "see" trong bị động: Ở thể chủ động KHÔNG có "to" (He made me cry), nhưng chuyển sang bị động BẮT BUỘC thêm "to" (I was made to cry).',
          'Với tường thuật kép: Nếu V2 xảy ra TRƯỚC V1 (ví dụ: People say he robbed a bank 2 years ago), chuyển thành: He is said TO HAVE ROBBED a bank 2 years ago.'
        ],
        examples: [
          { en: 'I am going to have my hair cut tomorrow.', vi: 'Nhờ cắt tóc (không tự cắt): have + sth + V3/ed (cut)' },
          { en: 'He is rumored to have escaped from prison last year.', vi: 'Bị động tường thuật lệch thì (hành động trốn xảy ra trước tin đồn hiện tại): to have V3' }
        ],
        trap: '⚠️ "She had her bag stolen" có nghĩa "Cô ấy bị giật túi" (tai nạn không mong muốn), không phải nhờ người ta trộm! Cùng công thức have + sth + V3.'
      }
    ]
  },
  {
    id: 'conditionals_wish',
    order: 7,
    icon: '🌦️',
    levelRange: 'A2 → C2',
    tier: 'advanced',
    title: 'Câu Điều Kiện (0–3, Hỗn Hợp, Đảo Ngữ) & Câu Ước / Giả Định',
    subtitle: 'All Conditionals, Mixed Types, Condition Inversion, Wish & Would Rather',
    color: 'from-teal-500 to-emerald-600',
    badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
    summary:
      'Trọn bộ Câu Điều Kiện loại 0, 1, 2, 3, Điều kiện Hỗn Hợp 3+2 & 2+3, 3 công thức Đảo Ngữ Điều Kiện, nhóm từ thay thế If (Provided, Unless, But for) và Câu Ước Wish / If only / Would rather / It\'s high time.',
    topics: [
      {
        id: 'conditionals_all',
        title: '7.1 Câu Điều Kiện 0, 1, 2, 3, Hỗn Hợp & Từ Thay Thế If',
        level: 'A2 → C1',
        formulas: [
          'Loại 0 (Chân lý luôn đúng): If + S + V(s/es), S + V(s/es)',
          'Loại 1 (Có thể xảy ra ở HT/TL): If + S + V(s/es), S + will/can/may + V0',
          'Loại 2 (Không thật ở HIỆN TẠI): If + S + V2/ed (to be -> were cho mọi ngôi), S + would/could/might + V0',
          'Loại 3 (Không thật ở QUÁ KHỨ): If + S + had + V3/ed, S + would/could + have + V3/ed',
          'Mixed Type (3+2: Giả thiết QK → Kết quả HIỆN TẠI): If + S + had + V3/ed, S + would + V0 + (now/today)',
          'Mixed Type (2+3: Bản chất luôn đúng → Kết quả QK): If + S + V2/ed, S + would have + V3/ed + (yesterday)'
        ],
        details: [
          'Unless = If ... not (Trừ phi / Nếu không): Sau Unless mệnh đề ở dạng khẳng định (Unless you study hard = If you do not study hard).',
          'Provided (that) / Providing (that) / As long as / So long as / On condition that: Miễn là (= If).',
          'In case + S + V: Phòng khi (làm việc A trước để dự phòng việc B có thể xảy ra — KHÔNG bằng If!).',
          'But for + Noun / Without + Noun (= Nếu không có...): Dùng thay mệnh đề If cho loại 2 và loại 3 (But for your help, I wouldn\'t have succeeded).'
        ],
        examples: [
          { en: 'If I had taken your advice yesterday, I wouldn\'t be in trouble now.', vi: 'Điều kiện hỗn hợp (3+2): Quá khứ không nghe khuyên (had taken) -> Hiện tại gặp rắc rối (wouldn\'t be)' },
          { en: 'But for his timely warning, we would have lost everything.', vi: 'But for + Noun thay cho If it hadn\'t been for...' }
        ],
        trap: '⚠️ "Suppose / Supposing (that)" dùng đặt giả thiết; "Otherwise / Or else" (nếu không thì) đứng trước MỆNH ĐỀ KẾT QUẢ chính (Study hard; otherwise you will fail).'
      },
      {
        id: 'cond_inversion_wish',
        title: '7.2 Đảo Ngữ Câu Điều Kiện, Wish / If Only, Would Rather & It\'s Time',
        level: 'B2 → C2',
        formulas: [
          'Đảo ngữ Loại 1: Should + S + (not) + V0, S + will + V0  (Should it rain tomorrow, we will stay inside)',
          'Đảo ngữ Loại 2: Were + S + (not) + to V0 / Noun / Adj, S + would + V0  (Were I you / Were she to accept...)',
          'Đảo ngữ Loại 3: Had + S + (not) + V3/ed, S + would have + V3/ed  (Had I known earlier...)',
          'Wish / If only: Tương lai -> would/could + V0 | Hiện tại -> V2/ed (were) | Quá khứ -> had + V3/ed',
          'Would rather (2 chủ ngữ): S1 + would rather (that) + S2 + V2/ed (mong ở HT/TL) | had + V3/ed (mong ở QK)',
          'It is (high / about) time + S + V2/ed  (HOẶC: for sb + to V0) — Đã đến lúc ai đó phải làm gì'
        ],
        details: [
          'Chú ý Đảo ngữ Loại 2 với ĐỘNG TỪ THƯỜNG: Không được đảo thẳng động từ thường ra đầu câu, mà phải dùng "Were + S + to + V0"! Ví dụ: If I won the lottery -> Were I to win the lottery.',
          'Trong tất cả các dạng Đảo ngữ điều kiện (Should/Were/Had), phủ định dùng "not" đứng SAU chủ ngữ, KHÔNG dùng dạng viết tắt "Hadn\'t I" (phải viết: "Had I not known...").'
        ],
        examples: [
          { en: 'Had it not been for the rain, the picnic would have been perfect.', vi: 'Đảo ngữ loại 3 phủ định ("not" đặt sau "it", tuyệt đối không viết Hadn\'t it!)' },
          { en: 'I would rather you didn\'t tell anyone, and it\'s high time we went home.', vi: 'would rather + S2 + V2/ed & It\'s high time + S + V2/ed' }
        ],
        trap: '⚠️ Sau "If I were...", "I wish..." KHÔNG dùng "I wish I would..." khi chủ ngữ giống nhau (SAI: I wish I would be rich -> ĐÚNG: I wish I were rich / I wish I could fly).'
      }
    ]
  },
  {
    id: 'relative_reported',
    order: 8,
    icon: '🔗',
    levelRange: 'B1 → C2',
    tier: 'advanced',
    title: 'Mệnh Đề Quan Hệ, Rút Gọn 4 Dạng & Câu Gián Tiếp Chuẩn',
    subtitle: 'Relative Clauses, Reduction Rules & Reported Speech Transformations',
    color: 'from-fuchsia-500 to-pink-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    summary:
      'Nắm vững Who/Whom/Which/That/Whose/Where/When/Why, giới từ trước đại từ quan hệ, 4 cách rút gọn mệnh đề quan hệ nâng cao và quy tắc chuyển câu trực tiếp → gián tiếp kèm động từ tường thuật đặc biệt.',
    topics: [
      {
        id: 'relative_clauses',
        title: '8.1 Đại Từ Quan Hệ, Mệnh Đề Không Xác Định & Rút Gọn 4 Dạng',
        level: 'B1 → C2',
        formulas: [
          'Không dùng THAT: Sau dấu phẩy (mệnh đề không xác định) và Ngay sau giới từ (SAI: the house in that I live -> ĐÚNG: the house in WHICH I live)',
          'BẮT BUỘC dùng THAT: Tiền tố hỗn hợp (người + vật), sau đại từ bất định (all, anything, nothing, little, much), sau so sánh nhất & the only/first/last',
          'Rút gọn Chủ động → V-ing (The girl talking to Tom) | Rút gọn Bị động → V3/ed (The bridge built in 1990)',
          'Rút gọn với số thứ tự / so sánh nhất / the only → to V0 (chủ động) / to be V3 (bị động): the first person to land on the moon',
          'Which đứng sau dấu phẩy thay cho CẢ MỆNH ĐỀ phía trước: He passed the exam, which surprised everyone.'
        ],
        details: [
          'Phân biệt Where / When vs Which: "The city WHERE I was born" (= in which) — phía sau là S+V đầy đủ. Nếu phía sau thiếu Chủ ngữ hoặc Tân ngữ -> dùng WHICH/THAT (The city WHICH I visited).',
          'Lượng từ + of + whom/which: "I have two brothers, both of whom are doctors" (CHÚ Ý: có dấu phẩy dùng whom/which, KHÔNG dùng "both of them" nếu nối trong cùng 1 câu không có liên từ!).'
        ],
        examples: [
          { en: 'The hotel in which we stayed has twenty rooms, half of which overlook the sea.', vi: 'Giới từ + which & Lượng từ + of + which chuẩn C1' },
          { en: 'Neil Armstrong was the first human to walk on the moon.', vi: 'Rút gọn sau "the first" bằng "to V0"' }
        ],
        trap: '⚠️ "What" = "the thing(s) that", bên trong nó ĐÃ chứa danh từ nên KHÔNG đứng sau một danh từ khác (SAI: The book what I read -> ĐÚNG: The book that/which I read | What I read was interesting).'
      },
      {
        id: 'reported_speech',
        title: '8.2 Câu Gián Tiếp (Reported Speech) & Động Từ Tường Thuật Đặc Biệt',
        level: 'B1 → C1',
        formulas: [
          'Lùi thì 1 bậc khi động từ tường thuật ở QK (said/told): HTĐ→QKĐ | HTTD→QKTD | HTHT/QKĐ→QKHT | will→would | can→could | must→had to',
          'KHÔNG lùi thì khi: Động từ giới thiệu ở Hiện tại/TL (He says...), Sự thật hiển nhiên/Chân lý, Câu điều kiện loại 2 & 3, Would rather / Had better',
          'Câu hỏi gián tiếp: S + asked (+ O) + Wh-word / if / whether + S + V (TRẬT TỰ KHẲNG ĐỊNH, KHÔNG đảo trợ động từ!)',
          'Động từ tường thuật + to V: advise / ask / tell / warn / remind / invite / persuade / order + O + (not) + to V0; promise / offer / agree / refuse + to V0',
          'Động từ tường thuật + V-ing: suggest / admit / deny / regret + V-ing | apologize (to sb) for + V-ing | accuse sb of + V-ing | insist on + V-ing | congratulate sb on + V-ing'
        ],
        details: [
          'Đổi trạng từ bắt buộc: now -> then, today -> that day, tomorrow -> the next/following day, yesterday -> the day before/the previous day, ago -> before, here -> there, this -> that.',
          'Đề nghị: "Why don\'t we... / Let\'s... / How about..." -> S + suggested + V-ing / suggested (that) S + (should) + V0.'
        ],
        examples: [
          { en: 'She asked me where I had bought that jacket the day before.', vi: 'Câu hỏi gián tiếp không đảo "had I" -> dùng "I had bought" + đổi ago/yesterday' },
          { en: 'Tom denied having stolen the money and apologized for causing trouble.', vi: 'deny + (having) V3/V-ing & apologize for + V-ing' }
        ],
        trap: '⚠️ Phân biệt "say" và "tell": say + (to sb) + that... (KHÔNG nói "say me") ≠ tell + O + (that)... (BẮT BUỘC có tân ngữ người sau tell, ngoại trừ tell a story/truth/lie).'
      }
    ]
  },
  {
    id: 'comparisons_verbforms_linking',
    order: 9,
    icon: '📊',
    levelRange: 'A2 → C2',
    tier: 'core',
    title: 'So Sánh Toàn Tập, Bảng Vàng to V / V-ing & Liên Từ Mạch Lạc',
    subtitle: 'Double & Multiple Comparisons, Gerund vs Infinitive Meanings & Cohesion',
    color: 'from-orange-500 to-red-600',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    summary:
      'Toàn bộ So sánh bằng/hơn/nhất, So sánh kép (The more... the more), So sánh gấp bội, Bảng phân biệt nghĩa to V vs V-ing (remember, stop, try, mean, regret...) và Liên từ học thuật.',
    topics: [
      {
        id: 'comparisons_master',
        title: '9.1 So Sánh Kép, Gấp Bội & Nhấn Mạnh So Sánh Hơn',
        level: 'A2 → C2',
        formulas: [
          'So sánh bằng: as + adj/adv + as (phủ định: not so/as ... as) | Bằng danh từ: the same + N + as',
          'So sánh tăng tiến (Càng ngày càng): adj-er and adj-er (tính từ ngắn) | more and more + adj/adv (tính từ dài)',
          'So sánh đồng biến (Càng... càng...): The + [so sánh hơn] + S1 + V1, the + [so sánh hơn] + S2 + V2',
          'So sánh gấp bội: half / twice / three times + as + adj/adv + as  (Hoặc: twice the length/size of...)',
          'Nhấn mạnh So sánh hơn: much / far / a lot / a bit / slightly / even + [adj-er / more adj]',
          'Nhấn mạnh So sánh nhất: by far / easily + the + [adj-est / most adj]'
        ],
        details: [
          'So sánh 2 đối tượng (KHÔNG dùng nhất!): "Of the two sisters, Anna is THE TALLER" (có "the" trước so sánh hơn!).',
          'Tính từ 2 âm tiết kết thúc bằng -y, -le, -ow, -er, -et (happy, simple, narrow, clever, quiet) chia như tính từ ngắn (happier/the happiest).',
          'Bất quy tắc: good/well -> better/best; bad/badly -> worse/worst; far -> farther/further (further còn nghĩa "thêm nữa"); little -> less/least.'
        ],
        examples: [
          { en: 'The harder you practice, the more fluently you will speak English.', vi: 'So sánh kép: The + adj-er/adv-er ..., the + more adj/adv ...' },
          { en: 'This apartment is twice as spacious as our old one, and far more convenient.', vi: 'Gấp bội (twice as...as) + Nhấn mạnh (far more)' }
        ],
        trap: '⚠️ Sau "twice / three times" BẮT BUỘC dùng "as ... as" (SAI: twice bigger than -> ĐÚNG: twice as big as).'
      },
      {
        id: 'verb_patterns',
        title: '9.2 Bảng Vàng: to V vs V-ing vs V0 & Nhóm Đổi Nghĩa Hoàn Toàn',
        level: 'B1 → C2',
        formulas: [
          'Luôn + V-ing: avoid, admit, deny, enjoy, finish, mind, keep, practice, suggest, postpone/delay, risk, imagine, miss, fancy, can\'t stand, can\'t help, be worth, look forward to, be used to',
          'Luôn + to V0: afford, agree, decide, expect, fail, hope, intend, learn, manage, offer, plan, pretend, promise, refuse, seem, threaten, want, would like',
          'Cặp 2 nghĩa — REMEMBER / FORGET / REGRET: + to V0 (nhớ/quên/tiếc SẮP phải làm) ≠ + V-ing (nhớ/quên/tiếc ĐÃ làm rồi)',
          'STOP: + to V0 (dừng lại ĐỂ làm việc khác) ≠ + V-ing (bỏ hẳn, ngừng làm việc đó)',
          'TRY: + to V0 (cố gắng nỗ lực) ≠ + V-ing (thử nghiệm một cách mới)',
          'MEAN: + to V0 (có ý định, cố ý) ≠ + V-ing (đồng nghĩa với, kéo theo kết quả)'
        ],
        details: [
          'Nhóm "TO" là GIỚI TỪ nên theo sau PHẢI LÀ V-ing / Noun (bẫy kinh điển trong mọi kỳ thi!): look forward to V-ing, be/get used to V-ing, be accustomed to V-ing, object to V-ing, be opposed to V-ing, confess to V-ing, be committed/dedicated/devoted to V-ing, lead to V-ing, with a view to V-ing.',
          'Phân biệt spend/waste + time/money + V-ing vs It takes/took + sb + time + to V0.'
        ],
        examples: [
          { en: 'I remember locking the door before leaving, though I forgot to bring the key.', vi: 'remember + V-ing (nhớ chuyện đã khóa) vs forget + to V (quên nhiệm vụ phải mang)' },
          { en: 'We are looking forward to hearing from you soon.', vi: 'Giới từ "to" trong "look forward to" phải đi với V-ing (hearing)' }
        ],
        trap: '⚠️ Cẩn thận với "used to V0" (đã từng) vs "be/get used to V-ing" (quen với) và "stop smoking" (cai thuốc) vs "stop to smoke" (dừng chân để hút điếu thuốc).'
      },
      {
        id: 'linking_cohesion',
        title: '9.3 Liên Từ & Trạng Từ Liên Kết Học Thuật (Clause vs Phrase)',
        level: 'B1 → C2',
        formulas: [
          'Nhượng bộ (+ Mệnh đề S+V): Although / Though / Even though + S + V  |  (+ Cụm N/V-ing): Despite / In spite of + N / V-ing',
          'Cấu trúc đảo Adj/Adv lên trước: Adj/Adv + AS / THOUGH + S + V, Main Clause (Tired though he was, he kept working)',
          'Nguyên nhân (+ Mệnh đề): Because / Since / As / Seeing that + S + V  |  (+ Cụm N): Because of / Due to / Owing to / On account of + N/V-ing',
          'Kết quả: S + V + SO + adj/adv + THAT + S + V  |  S + V + SUCH + (a/an) + adj + N + THAT + S + V',
          'Mục đích: to / in order to / so as to + V0  |  so that / in order that + S + can/could/will/would + V0'
        ],
        details: [
          'Nếu câu có "the fact that", dùng Despite / Because of + THE FACT THAT + S + V (Despite the fact that it rained...).',
          'Phân biệt Although (liên từ nối 2 mệnh đề trong 1 câu — KHÔNG được dùng thêm "but" ở giữa!) vs However / Nevertheless / Nonetheless (trạng từ nối 2 câu độc lập, ngăn bằng dấu chấm/chấm phẩy và có dấu phẩy theo sau).'
        ],
        examples: [
          { en: 'Despite the heavy rain, they enjoyed the match. = Heavy as the rain was, they enjoyed it.', vi: 'Chuyển đổi tương đương Despite + Noun = Adj + as + S + V' },
          { en: 'It was such an inspiring speech that everyone stood up and applauded.', vi: 'such + a/an + adj + N đếm được số ít + that' }
        ],
        trap: '⚠️ Tuyệt đối KHÔNG viết "Although it rained, BUT we went out" (thừa "but"!) hoặc "Despite of" (chỉ có "Despite", KHÔNG có "of"!).'
      }
    ]
  },
  {
    id: 'c1_c2_mastery',
    order: 10,
    icon: '👑',
    levelRange: 'B2 → C2',
    tier: 'master',
    title: 'Siêu Nâng Cao C1–C2: Đảo Ngữ, Giả Định, Câu Chẻ, Tag & IELTS 8.0+',
    subtitle: '14 Inversions, Subjunctive Mood, Cleft Sentences, Participles, Tags & Phrasal Verbs',
    color: 'from-amber-400 via-yellow-500 to-orange-600',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
    summary:
      'Kho vũ khí ngữ pháp cấp cao nhất (C1–C2 / IELTS Band 8.0+ / CPE / Thi Chuyên): Toàn bộ 14 công thức Đảo Ngữ, Thức Giả Định Subjunctive, Câu Chẻ nhấn mạnh, Mệnh đề Phân từ độc lập, Câu hỏi đuôi ngoại lệ và Cụm động từ học thuật.',
    topics: [
      {
        id: 'inversion_14',
        title: '10.1 Toàn Bộ 14 Công Thức Đảo Ngữ Chuẩn C1–C2 (Inversion)',
        level: 'B2 → C2',
        formulas: [
          'Cấu trúc lõi: [Cụm Phủ Định / Only / So / Such] + Trợ động từ (do/does/did/have/had/be/modal) + S + V',
          '1. Phủ định đầu câu: Never / Seldom / Rarely / Little / Hardly ever / Nowhere + Aux + S + V',
          '2. Vừa mới... thì đã: Hardly / Scarcely + had + S + V3 WHEN S + V2  =  No sooner + had + S + V3 THAN S + V2',
          '3. Không những... mà còn: Not only + Aux + S + V + but S also + V',
          '4. Nhóm ONLY (Đảo ở MỆNH ĐỀ CHÍNH phía sau!): Only after / Only when / Only by / Only if / Not until + [Clause/Phrase] + Aux + S + V',
          '5. Không cách nào: In no way / Under no circumstances / On no account / At no time + Aux + S + V',
          '6. So / Such: So + Adj + be + S + that ...  |  Such + be + N + that ...',
          '7. Nơi chốn / Chuyển động (Đảo CẢ ĐỘNG TỪ lên trước Danh từ — KHÔNG mượn do/does/did): On the hill stood an old castle; Here comes the train!'
        ],
        details: [
          'BẪY SỐ 1 KHI LÀM BÀI ĐẢO NGỮ: Với Not until / Only after / Only when + [Mệnh đề 1], KHÔNG đảo ở Mệnh đề 1 mà PHẢI ĐẢO ở Mệnh đề 2 (chính)! Ví dụ: "Only after she left DID I realize the truth."',
          'Với "Little": "Little did I know that..." = Tôi hầu như không hề biết rằng...',
          'Đảo ngữ đồng tình: So + Aux + S (Tôi cũng vậy — khẳng định) | Neither / Nor + Aux + S (Tôi cũng không — phủ định).'
        ],
        examples: [
          { en: 'No sooner had he arrived home than the phone rang.', vi: 'No sooner ... had S V3 ... than S V2 (Chú ý: dùng THAN, không dùng when!)' },
          { en: 'Under no circumstances should you share your password with strangers.', vi: 'Under no circumstances + should + S + V0' }
        ],
        trap: '⚠️ Đảo ngữ cụm Nơi chốn (Under the tree sat a cat): Chỉ đảo động từ khi chủ ngữ là DANH TỪ; nếu chủ ngữ là ĐẠI TỪ (it, he, she) thì KHÔNG đảo ("Here it comes!", không nói "Here comes it!").'
      },
      {
        id: 'subjunctive_cleft_participle',
        title: '10.2 Thức Giả Định (Subjunctive), Câu Chẻ (Cleft) & Phân Từ Độc Lập',
        level: 'C1 → C2',
        formulas: [
          'Giả định (Subjunctive): suggest / recommend / insist / demand / propose / request / require + THAT + S + (should) + V0 (KHÔNG chia -s, bị động là "be + V3", phủ định là "not + V0")',
          'Tính từ giả định: It is essential / vital / imperative / crucial / urgent / mandatory + THAT + S + (should) + V0',
          'Câu chẻ (It-Cleft): It is/was + [Thành phần nhấn mạnh] + that/who + [Phần còn lại]',
          'Câu chẻ bị động: It is/was + [N] + that/who + be + V3/ed  |  What-Cleft: What + S + V + is/was + ...',
          'Mệnh đề Phân từ Hoàn thành (Nhấn 1 việc XONG RỒI mới tới việc 2): Having + V3/ed, S + V  (Bị động: Having been + V3/ed, S + V)',
          'Cấu trúc Tuyệt đối (2 chủ ngữ khác nhau): Weather permitting, ... / Everything having been prepared, ...'
        ],
        details: [
          'Subjunctive cực kỳ quan trọng ở trình độ C1–C2: Dù chủ ngữ sau "that" là "he", động từ VẪN nguyên mẫu KHÔNG chia (The doctor insisted that he STOP smoking immediately / that the report BE submitted on time / that she NOT be late).',
          'Lỗi Dangling Participle (Phân từ treo): Hai vế của Mệnh đề phân từ BẮT BUỘC chung một chủ ngữ logic! SAI: "Walking down the street, the building looked huge" (Tòa nhà không thể đi bộ!) -> ĐÚNG: "Walking down the street, I saw a huge building."'
        ],
        examples: [
          { en: 'It is imperative that every student arrive on time and not leave early.', vi: 'Giả định C1: "arrive" và "not leave" nguyên mẫu không chia ngôi thứ 3' },
          { en: 'Having completed the research, the team published their groundbreaking findings.', vi: 'Having + V3/ed diễn tả hành động hoàn tất trước vế chính (cùng chủ ngữ "the team")' }
        ],
        trap: '⚠️ "insist" nghĩa khăng khăng đòi làm gì thì dùng Giả định (V0), nhưng khi nghĩa là khẳng định 1 sự thật đã xảy ra thì chia thì bình thường (He insisted that he WAS innocent).'
      },
      {
        id: 'tag_questions_academic',
        title: '10.3 Câu Hỏi Đuôi Ngoại Lệ & Văn Phong Học Thuật C1–C2 (IELTS Writing)',
        level: 'B2 → C2',
        formulas: [
          'I am ... → aren\'t I?  (Nhưng: I am not ... → am I?)',
          'Let\'s ... → shall we?  (Nhưng: Let us/me [xin phép] → will you?)',
          'Mệnh lệnh khẳng định/phủ định → will you? / won\'t you? (Open the door, will you? | Don\'t be late, will you?)',
          'Đại từ chỉ người (everyone, everybody, someone, nobody, no one) → ... they?  (Nobody called, DID THEY?)',
          'Đại từ chỉ vật (everything, something, nothing) → ... it?  |  There is/are → ... isn\'t/aren\'t THERE?',
          'Câu chứa từ bán phủ định (seldom, rarely, hardly, scarcely, barely, never, little, few) → Đuôi KHẲNG ĐỊNH!',
          'I think / believe / suppose + that + S2 + V2 → Chia đuôi theo S2 + V2 (I don\'t think he will come, WILL HE?)'
        ],
        details: [
          'Phân biệt câu có "I think": Nếu chủ ngữ là I + think/believe/suppose/expect + Mệnh đề 2, ta lấy "not" (nếu có ở vế đầu) và chia câu hỏi đuôi theo MỆNH ĐỀ 2. Nhưng nếu chủ ngữ là ngôi khác (She thinks he is right, DOESN\'T SHE?) thì chia theo vế đầu!',
          'Nâng cấp câu Band 5.0 → Band 8.0+ IELTS: Tránh lặp "very good/bad/important" -> dùng "pivotal, paramount, detrimental, indispensable"; thay "Nowadays people think" bằng "In contemporary society, it is widely contended that..."; thay "In conclusion" bằng "To recapitulate / In light of the aforementioned arguments".'
        ],
        examples: [
          { en: 'Everyone had a wonderful time at the party, didn\'t they?', vi: 'Everyone dùng đại từ đuôi là "they", động từ quá khứ "had" -> didn\'t they?' },
          { en: 'Nothing can stop us now, can it?', vi: '"Nothing" mang nghĩa phủ định & chỉ vật -> đuôi khẳng định "can it?"' }
        ],
        trap: '⚠️ Phân biệt "little/few" (hầu như không -> nghĩa PHỦ ĐỊNH -> đuôi khẳng định) với "a little/a few" (một ít -> nghĩa KHẲNG ĐỊNH -> đuôi phủ định)!'
      }
    ]
  },
  {
    id: 'academic_ielts_writing',
    order: 11,
    icon: '🎓',
    levelRange: 'B2 → C2',
    tier: 'advanced',
    title: 'Học Thuật IELTS 7.5–9.0: Nominalization, Paraphrasing & Gốc Từ Latin–Hy Lạp',
    subtitle: 'Academic Register, Lexical Cohesion, Nominalization & Morphology Mastery',
    color: 'from-amber-500 to-rose-600',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    summary:
      'Nâng cấp câu văn từ khẩu ngữ B1 lên văn viết học thuật C1–C2 bằng 3 vũ khí cốt lõi: Danh từ hóa (Nominalization), Paraphrasing 5 tầng và 20 gốc từ Latin–Hy Lạp mở khóa hàng nghìn từ học thuật.',
    topics: [
      {
        id: 'acad_nominalization',
        title: '11.1 Danh Từ Hóa (Nominalization) & Hedging Chuẩn Band 8.0+',
        level: 'C1 → C2',
        formulas: [
          'Động từ / Tính từ → Danh từ trừu tượng: fail → failure | investigate → investigation | reliable → reliability | grow rapidly → rapid growth',
          'Hedging (giảm tuyệt đối hóa học thuật): It appears/seems that... | This tends to suggest... | ...is widely regarded as... | To a certain extent...',
          'Cấu trúc bị động khách quan: It is commonly acknowledged that... | Considerable evidence indicates that...'
        ],
        details: [
          'Văn viết học thuật ưu tiên gọn, khách quan và đặt trọng tâm vào khái niệm thay vì "I/you/people think".',
          'Tránh viết tuyệt đối ("All students always fail") — thay bằng Hedging ("A significant proportion of students tend to struggle").'
        ],
        examples: [
          { en: 'The rapid expansion of renewable energy has led to a measurable decline in carbon emissions.', vi: 'Danh từ hóa: expand rapidly → rapid expansion; decline measurably → measurable decline.' },
          { en: 'These findings appear to substantiate the hypothesis regarding sleep and memory consolidation.', vi: 'Hedging (appear to) + động từ học thuật (substantiate) + danh từ hóa (consolidation).' }
        ],
        trap: '⚠️ Đừng lạm dụng danh từ hóa quá mức gây câu nặng nề ("the implementation of the utilization of...") — chỉ chọn 1–2 cụm đắt giá mỗi câu.'
      },
      {
        id: 'acad_paraphrasing_cohesion',
        title: '11.2 Paraphrasing 5 Kỹ Thuật & Mạch Lạc Văn Bản (Cohesion)',
        level: 'B2 → C2',
        formulas: [
          '5 Kỹ thuật Paraphrase: (1) Đồng nghĩa chính xác sắc thái | (2) Đổi từ loại | (3) Chủ động ↔ Bị động | (4) Đổi cấu trúc liên kết (Because → Due to / Owing to) | (5) Đảo góc nhìn nguyên nhân–hệ quả',
          'Liên từ học thuật C1: Furthermore / Moreover (bổ sung) | Conversely / Nevertheless (đối lập) | Consequently / Hence (kết quả) | Albeit (mặc dù + cụm ngắn)'
        ],
        details: [
          'Từ thay thế đồng tham chiếu (Reference): this phenomenon, such an approach, the former / the latter giúp xóa lặp từ giữa hai câu liên tiếp.'
        ],
        examples: [
          { en: 'Albeit challenging at first, mastering Greek and Latin roots accelerates reading comprehension dramatically.', vi: '"Albeit" đi với cụm tính từ/danh từ, KHÔNG đi trực tiếp với mệnh đề S+V.' }
        ],
        trap: '⚠️ Không thay từ đồng nghĩa bừa bãi theo từ điển ("big" ≠ "vast" trong "vast man"; phải kiểm tra collocation!).'
      },
      {
        id: 'acad_roots_latin_greek',
        title: '11.3 18 Gốc Từ & Phụ Tố Latin–Hy Lạp Mở Khóa 2,000+ Từ Học Thuật',
        level: 'B1 → C2',
        formulas: [
          'bio (sự sống: biology, biodiversity) | geo (Trái Đất: geography, geology) | astro (sao: astronomy, asteroid) | photo (ánh sáng: photosynthesis)',
          'tele (xa: telescope, telecom) | micro (nhỏ: microscope) | hydro (nước: hydroelectricity) | thermo (nhiệt: thermometer)',
          'spect (nhìn: inspect, perspective) | struct (xây: construct, infrastructure) | port (mang: export, transport) | dict (nói: predict, contradict)',
          'sub- (dưới) | inter- (giữa) | trans- (xuyên qua) | mono-/uni- (một) | multi-/poly- (nhiều) | pre-/post- (trước/sau)'
        ],
        details: [
          'Ghép tiền tố + gốc + hậu tố để đoán ngay nghĩa từ mới trong bài đọc IELTS/TOEFL/SAT mà không cần tra từ điển.'
        ],
        examples: [
          { en: 'Inter + nation + al = international (giữa các quốc gia); Trans + port + ation = transportation (sự vận chuyển xuyên qua).', vi: 'Phân tách cấu trúc giúp nhớ nhanh và viết đúng chính tả.' }
        ],
        trap: '⚠️ Một số cặp tiền tố phủ định đổi âm theo chữ cái đầu: in- + possible → impossible; in- + legal → illegal; in- + regular → irregular.'
      }
    ]
  },
  {
    id: 'academic_punctuation_traps',
    order: 12,
    icon: '🧭',
    levelRange: 'A2 → C2',
    tier: 'advanced',
    title: 'Dấu Câu Học Thuật & Sửa 12 Lỗi Kinh Điển Của Người Việt',
    subtitle: 'Semicolons, Colons, Em-Dashes, Comma Splices & L1 Interference Fixes',
    color: 'from-fuchsia-500 to-cyan-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    summary:
      'Làm chủ dấu câu chuẩn học thuật (chấm phẩy, hai chấm, gạch ngang dài, tránh lỗi nối phẩy Comma Splice) và vá dứt điểm 12 lỗi chuyển dịch trực tiếp từ tiếng Việt sang tiếng Anh.',
    topics: [
      {
        id: 'acad_punctuation',
        title: '12.1 Dấu Câu Học Thuật & Lỗi Comma Splice / Run-on Sentence',
        level: 'B2 → C2',
        formulas: [
          'Chấm phẩy (;): nối 2 mệnh đề độc lập liên quan chặt chẽ HOẶC đứng trước trạng từ liên kết (; however, | ; therefore,)',
          'Hai chấm (:): mở ra danh sách, định nghĩa hoặc kết luận nhấn mạnh (chỉ đặt sau mệnh đề hoàn chỉnh!)',
          'Comma Splice SAI: "It rained heavily, we stayed inside." → SỬA: "It rained heavily; we stayed inside." HOẶC "..., so we stayed inside."'
        ],
        details: [
          'Dấu gạch nối ngắn (-) ghép tính từ kép trước danh từ (a five-year-old boy, well-documented research); bỏ gạch nối khi đứng sau động từ.'
        ],
        examples: [
          { en: 'The data was conclusive; consequently, the policy was revised immediately.', vi: 'Chấm phẩy + trạng từ liên kết "consequently" + dấu phẩy — chuẩn Band 8.5.' }
        ],
        trap: '⚠️ "However" KHÔNG phải liên từ FANBOYS — không bao giờ nối 2 câu độc lập chỉ bằng dấu phẩy và "however"!'
      },
      {
        id: 'acad_vi_l1_traps',
        title: '12.2 12 Lỗi Kinh Điển Do Dịch Ngược Từ Tiếng Việt (L1 Traps)',
        level: 'A2 → C1',
        formulas: [
          '1. "Although... but..." → BỎ "but"!  |  2. "Because... so..." → BỎ "so"!',
          '3. "Very like..." → SAI! Viết "really like / like ... very much"  |  4. "I am agree" → SAI! "I agree" (động từ thường!)',
          '5. "Open the light" → "Turn on the light"  |  6. "Informations / furnitures / advices" → KHÔNG thêm -s (uncountable!)',
          '7. "Discuss about / marry with / emphasize on" → BỎ giới từ thừa: "discuss / marry / emphasize + O"'
        ],
        details: [
          '8. "Have" cho tồn tại ("There is a book on the desk", KHÔNG viết "Have a book on the desk").',
          '9. Nhớ bật phụ âm cuối (-s/-ed/-t/-k/-p) và chia động từ số ít với everyone/everybody/each/neither.'
        ],
        examples: [
          { en: 'Although it was challenging, we finished the project ahead of schedule.', vi: 'Không dùng "but" sau "although/even though".' }
        ],
        trap: '⚠️ "Suggest someone to do" là SAI — phải viết "suggest doing" HOẶC "suggest (that) someone (should) do".'
      }
    ]
  }
];

export const ENGLISH_PHRASAL_VERBS = [
  { pv: 'account for', level: 'B2', meaning: 'giải thích cho; chiếm (tỉ lệ %)', ex: 'Students account for 60% of the users.' },
  { pv: 'back up', level: 'B1', meaning: 'sao lưu dữ liệu; ủng hộ ai đó', ex: 'Always back up your files before updating.' },
  { pv: 'break down', level: 'B1', meaning: 'hỏng hóc (xe/máy); suy sụp; phân tích nhỏ', ex: 'Our car broke down on the highway.' },
  { pv: 'break out', level: 'B2', meaning: 'bùng phát (dịch bệnh, chiến tranh, hỏa hoạn)', ex: 'A fire broke out in the warehouse.' },
  { pv: 'bring about', level: 'C1', meaning: 'gây ra, mang lại (sự thay đổi)', ex: 'Technology has brought about huge changes.' },
  { pv: 'bring up', level: 'B1', meaning: 'nuôi dưỡng (trẻ); đề cập đến (vấn đề)', ex: 'She was brought up by her grandparents.' },
  { pv: 'call off', level: 'B2', meaning: 'hủy bỏ (= cancel)', ex: 'They called off the match due to the storm.' },
  { pv: 'carry out', level: 'B1', meaning: 'tiến hành, thực hiện (nghiên cứu, kế hoạch)', ex: 'Scientists carried out a new experiment.' },
  { pv: 'catch up with', level: 'B1', meaning: 'theo kịp, bắt kịp ai/xu hướng', ex: 'Study hard to catch up with your classmates.' },
  { pv: 'come across', level: 'B2', meaning: 'tình cờ gặp / thấy (= run into)', ex: 'I came across an old photo in the attic.' },
  { pv: 'come up with', level: 'B2', meaning: 'nghĩ ra, nảy ra (ý tưởng, giải pháp)', ex: 'She came up with a brilliant solution.' },
  { pv: 'cut down on', level: 'B1', meaning: 'cắt giảm (tiêu thụ, chi tiêu)', ex: 'Doctors advise cutting down on sugar.' },
  { pv: 'do away with', level: 'C1', meaning: 'loại bỏ, bãi bỏ (= abolish)', ex: 'Many schools did away with paper forms.' },
  { pv: 'figure out', level: 'B1', meaning: 'tìm ra lời giải, hiểu ra', ex: 'Can you figure out this puzzle?' },
  { pv: 'get over', level: 'B2', meaning: 'vượt qua (bệnh tật, cú sốc)', ex: 'It took him weeks to get over the flu.' },
  { pv: 'give in', level: 'B2', meaning: 'nhượng bộ, đầu hàng', ex: 'Never give in when things get tough.' },
  { pv: 'give up', level: 'A2', meaning: 'từ bỏ (thói quen, nỗ lực)', ex: 'Don\'t give up on your dreams!' },
  { pv: 'go over', level: 'B1', meaning: 'ôn lại, kiểm tra kỹ lưỡng', ex: 'Let\'s go over the grammar rules again.' },
  { pv: 'hold on', level: 'A2', meaning: 'chờ một chút; bám chặt', ex: 'Hold on, I will check the schedule.' },
  { pv: 'keep up with', level: 'B2', meaning: 'theo kịp nhịp độ / cập nhật', ex: 'It is vital to keep up with AI trends.' },
  { pv: 'look after', level: 'A2', meaning: 'chăm sóc (= take care of)', ex: 'Who will look after the puppy?' },
  { pv: 'look down on', level: 'B2', meaning: 'coi thường ≠ look up to (kính trọng)', ex: 'We should never look down on anyone.' },
  { pv: 'look forward to', level: 'B1', meaning: 'mong đợi (+ V-ing)', ex: 'I look forward to seeing you next week.' },
  { pv: 'look into', level: 'B2', meaning: 'điều tra, xem xét kỹ (= investigate)', ex: 'The team is looking into the bug.' },
  { pv: 'make up for', level: 'C1', meaning: 'bù đắp cho (thiếu sót, thời gian)', ex: 'Hard work can make up for lack of experience.' },
  { pv: 'pass away', level: 'B2', meaning: 'qua đời (cách nói trang trọng/nhẹ nhàng)', ex: 'The famous author passed away peacefully.' },
  { pv: 'put off', level: 'B1', meaning: 'trì hoãn (= postpone)', ex: 'Never put off till tomorrow what you can do today.' },
  { pv: 'put up with', level: 'B2', meaning: 'chịu đựng (= tolerate)', ex: 'I cannot put up with this loud noise.' },
  { pv: 'run out of', level: 'B1', meaning: 'cạn kiệt, hết sạch', ex: 'We have run out of milk.' },
  { pv: 'set up', level: 'B1', meaning: 'thành lập, thiết lập (công ty, hệ thống)', ex: 'They set up an online learning hub.' },
  { pv: 'take after', level: 'B2', meaning: 'giống ai đó (ngoại hình/tính cách người thân)', ex: 'She really takes after her mother.' },
  { pv: 'take off', level: 'A2', meaning: 'cất cánh (máy bay); cởi ra (áo/giày)', ex: 'The plane took off smoothly at 9 AM.' },
  { pv: 'take over', level: 'B2', meaning: 'tiếp quản, kiểm soát', ex: 'A new director took over the company.' },
  { pv: 'turn down', level: 'B1', meaning: 'từ chối (lời mời/đề nghị); vặn nhỏ âm lượng', ex: 'He turned down the job offer.' },
  { pv: 'turn out', level: 'B2', meaning: 'hóa ra là', ex: 'It turned out to be much easier than expected.' },
  { pv: 'work out', level: 'B1', meaning: 'tập thể dục; tính toán / tìm ra kết quả', ex: 'Everything worked out well in the end.' }
];

export const ENGLISH_THEORY_QUIZ_BANK = [
  {
    id: 'q1',
    level: 'B1',
    domainId: 'phonetics_rules',
    question: 'Từ nào sau đây có phần gạch chân "-ed" phát âm là /ɪd/?',
    options: ['watched', 'played', 'learned (adj: uyên bác)', 'fixed'],
    answer: 'learned (adj: uyên bác)',
    explain: 'Tính từ "learned" (uyên bác) thuộc nhóm tính từ bất quy tắc đọc đuôi -ed là /ɪd/ (/ˈlɜːnɪd/), cùng nhóm với naked, wicked, aged, sacred.'
  },
  {
    id: 'q2',
    level: 'B1',
    domainId: 'parts_of_speech',
    question: 'Chọn trật tự tính từ ĐÚNG theo quy tắc OSASCOMP:',
    options: [
      'a Japanese small new red car',
      'a small new red Japanese car',
      'a red small Japanese new car',
      'a new red small Japanese car'
    ],
    answer: 'a small new red Japanese car',
    explain: 'Theo OSASCOMP: Size (small) → Age (new) → Color (red) → Origin (Japanese) + Noun (car).'
  },
  {
    id: 'q3',
    level: 'B2',
    domainId: 'twelve_tenses',
    question: 'By the time we _____ at the theater, the concert _____ for 20 minutes.',
    options: [
      'arrived / had started',
      'arrived / had been playing',
      'will arrive / starts',
      'have arrived / started'
    ],
    answer: 'arrived / had been playing',
    explain: 'By the time + Quá khứ đơn (arrived), vế kia dùng Quá khứ hoàn thành (hoặc QKHT tiếp diễn vì có "for 20 minutes" nhấn mạnh quá trình liên tục).'
  },
  {
    id: 'q4',
    level: 'B2',
    domainId: 'subject_verb_agreement',
    question: 'Neither the teacher nor the students _____ happy with the sudden schedule change.',
    options: ['was', 'is', 'were', 'has been'],
    answer: 'were',
    explain: 'Với cặp "Neither S1 nor S2", động từ chia theo S2 gần nhất: "the students" (số nhiều) → dùng "were".'
  },
  {
    id: 'q5',
    level: 'C1',
    domainId: 'modals_c1',
    question: 'It rained nothing all morning! You _____ an umbrella with you — now you have to carry it around.',
    options: [
      'mustn\'t have brought',
      'didn\'t need to bring',
      'needn\'t have brought',
      'couldn\'t have brought'
    ],
    answer: 'needn\'t have brought',
    explain: '"needn\'t have + V3" diễn tả một việc lẽ ra không cần làm nhưng thực tế đã lỡ làm rồi (mang ô đi rồi mới thấy trời không mưa).'
  },
  {
    id: 'q6',
    level: 'C1',
    domainId: 'passive_voice',
    question: 'He is widely believed _____ the company back in 2015.',
    options: ['to found', 'to have founded', 'founding', 'having founded'],
    answer: 'to have founded',
    explain: 'Bị động tường thuật kép lệch thì: tin đồn ở hiện tại ("is believed") về việc đã xảy ra ở quá khứ ("in 2015") → dùng "to have + V3/ed".'
  },
  {
    id: 'q7',
    level: 'C1',
    domainId: 'conditionals_wish',
    question: '_____ for your timely advice last month, I wouldn\'t be enjoying this success now.',
    options: ['If it wasn\'t', 'Had it not been', 'Were it not', 'Should it not be'],
    answer: 'Had it not been',
    explain: 'Điều kiện hỗn hợp (3+2): Giả thiết không thật trong quá khứ ("last month") dẫn tới kết quả hiện tại ("now"), ở dạng đảo ngữ loại 3: "Had it not been for...".'
  },
  {
    id: 'q8',
    level: 'B2',
    domainId: 'relative_reported',
    question: 'She suggested two hotels, neither of _____ was within walking distance of the beach.',
    options: ['them', 'that', 'which', 'whom'],
    answer: 'which',
    explain: 'Sau dấu phẩy để nối 2 mệnh đề với lượng từ "neither of", phải dùng đại từ quan hệ "which" (vật), KHÔNG dùng "them" và KHÔNG dùng "that".'
  },
  {
    id: 'q9',
    level: 'B2',
    domainId: 'comparisons_verbforms_linking',
    question: 'I clearly remember _____ the front door before we left for the airport.',
    options: ['to lock', 'locking', 'lock', 'locked'],
    answer: 'locking',
    explain: 'remember + V-ing = nhớ lại việc ĐÃ làm trong quá khứ; remember + to V = nhớ phải làm một nhiệm vụ.'
  },
  {
    id: 'q10',
    level: 'C2',
    domainId: 'c1_c2_mastery',
    question: 'Not until the final results were announced _____ how close the competition had been.',
    options: [
      'did everyone realize',
      'everyone realized',
      'everyone did realize',
      'had realized everyone'
    ],
    answer: 'did everyone realize',
    explain: 'Với "Not until + [Mệnh đề thời gian]", đảo ngữ xảy ra ở MỆNH ĐỀ CHÍNH phía sau: "did + S + V0".'
  },
  {
    id: 'q11',
    level: 'C2',
    domainId: 'c1_c2_mastery',
    question: 'The committee insisted that the candidate _____ a comprehensive portfolio before the interview.',
    options: ['submits', 'submitted', 'submit', 'would submit'],
    answer: 'submit',
    explain: 'Thức Giả Định (Subjunctive Mood C1–C2): Sau "insist/recommend/demand/essential + that + S", động từ giữ nguyên mẫu không chia ngôi ("submit").'
  },
  {
    id: 'q12',
    level: 'B2',
    domainId: 'c1_c2_mastery',
    question: 'Let\'s review all these grammar rules together, _____?',
    options: ['will we', 'shall we', 'aren\'t we', 'don\'t we'],
    answer: 'shall we',
    explain: 'Quy tắc ngoại lệ Câu hỏi đuôi: Mọi câu rủ rê bắt đầu bằng "Let\'s ..." luôn có phần đuôi là "shall we?".'
  },
  {
    id: 'q13',
    level: 'C1',
    domainId: 'academic_ielts_writing',
    question: 'Choose the best nominalized academic rewrite for: "People are using renewable energy much faster now."',
    options: [
      'People use renewable energy very fastly.',
      'The rapid adoption of renewable energy is accelerating.',
      'Renewable energy using is fast by people.',
      'Although renewable energy is fast, but people use it.'
    ],
    answer: 'The rapid adoption of renewable energy is accelerating.',
    explain: 'Nominalization chuyển động từ "use ... faster" thành cụm danh từ học thuật "the rapid adoption of...".'
  },
  {
    id: 'q14',
    level: 'C1',
    domainId: 'academic_punctuation_traps',
    question: 'Which sentence punctuates "however" accurately without a comma splice?',
    options: [
      'The theory seemed simple, however, the experiment proved otherwise.',
      'The theory seemed simple; however, the experiment proved otherwise.',
      'The theory seemed simple however, the experiment proved otherwise.',
      'The theory seemed simple, however; the experiment proved otherwise.'
    ],
    answer: 'The theory seemed simple; however, the experiment proved otherwise.',
    explain: '"However" là trạng từ liên kết — cần dấu chấm phẩy (;) hoặc dấu chấm (.) đứng trước và dấu phẩy (,) đứng sau.'
  },
  {
    id: 'q15',
    level: 'B2',
    domainId: 'academic_punctuation_traps',
    question: 'Select the grammatically correct sentence without Vietnamese L1 transfer error.',
    options: [
      'She suggested me to review the vocabulary list.',
      'We discussed about the new environmental policy.',
      'Although the exam was demanding, she remained composed.',
      'He is strongly agree with the committee.'
    ],
    answer: 'Although the exam was demanding, she remained composed.',
    explain: 'Bỏ "but" sau "although"; "suggest + V-ing / that S V0"; "discuss + O" (không "about"); "agree" là động từ thường (không "is agree").'
  },
  {
    id: 'q16',
    level: 'C2',
    domainId: 'academic_ielts_writing',
    question: 'The Greek root "chrono-" in "chronological" and "synchronize" means _____.',
    options: ['sound', 'time', 'earth', 'light'],
    answer: 'time',
    explain: 'Gốc Hy Lạp "chrono-" (χρόνος) nghĩa là thời gian; "photo-" là ánh sáng, "geo-" là Trái Đất, "phon-" là âm thanh.'
  }
];
