/**
 * englishTheoryPart2.js — Bách Khoa Lý Thuyết Tiếng Anh Siêu Chi Tiết (Phần 2: Chuyên đề 6 → 10)
 * Bao phủ B2 Trung Cao Cấp → C1–C2 Siêu Nâng Cao (IELTS 8.0–9.0 / TOEIC 990 / CPE).
 */

export const ENGLISH_THEORY_PART_2 = [
  {
    id: 'passive_voice',
    order: 6,
    icon: '🔄',
    levelRange: 'A2 → C2',
    tier: 'core',
    title: 'Thể Bị Động Toàn Diện & 8 Dạng Bị Động Đặc Biệt',
    subtitle: 'Passive Voice, Causatives, Impersonal Reporting, Perception & Verb+Prep',
    color: 'from-sky-500 to-indigo-600',
    badgeClass: 'bg-sky-500/20 text-sky-300 border-sky-400/40',
    summary:
      'Toàn bộ công thức bị động chuẩn S + be + V3/ed, thứ tự trạng từ BY/WITH/Nơi chốn/Thời gian và 8 dạng bị động đặc biệt hay thi nhất: Nhờ vả, Tường thuật kép, Tri giác, Make/Let, Need, Mệnh lệnh, Suggest và Cụm động từ.',
    topics: [
      {
        id: 'passive_core',
        title: '6.1 Nguyên tắc Bị động, BY vs WITH & Vị trí Trạng từ Chuẩn',
        level: 'A2 → B2',
        bilingualSummary:
          'EN: Passive voice shifts focus to the receiver/action; intransitive verbs can never be passivized. | VI: Bị động nhấn mạnh đối tượng chịu tác động và kết quả; nội động từ tuyệt đối không có dạng bị động.',
        signalWords: ['be + V3/ed', 'by + agent', 'with + tool', 'Place → by → Time', '2 objects (to/for)'],
        formulas: [
          'Cấu trúc chuẩn: S(tân ngữ cũ) + [be chia theo thì cũ] + V3/ed + (cách thức) + (Nơi chốn) + (by + Agent) + (Thời gian)',
          'Lược bỏ BY khi chủ thể chung chung / không rõ: by people, by someone, by them, by everyone, by a person',
          'WITH (thay BY) cho công cụ / chất liệu / yếu tố bao phủ: cut with a knife; filled with water; covered with snow',
          'Động từ 2 tân ngữ (give, send, show, buy, make, offer): Đưa vật lên làm chủ ngữ → thêm "to" (give/send/lend/show) hoặc "for" (buy/make/cook) trước người'
        ],
        details: [
          'Bị động của nội động từ là LỖI CỰC NẶNG: arrive, happen, occur, take place, sleep, die, rise, exist, appear, seem, consist, belong KHÔNG có bị động!',
          'Thể bị động với GET (get + V3/ed): Dùng trong văn nói cho sự việc bất ngờ, tai nạn hoặc thay đổi trạng thái (get promoted, get injured, get married, get stuck, get arrested).',
          'Trạng từ chỉ cách thức (carefully, rapidly, completely) thường đặt NGAY TRƯỚC V3/ed ("The room was carefully cleaned").'
        ],
        comparisonTable: {
          title: 'Phân biệt BY vs WITH vs IN trong câu bị động',
          headers: ['Giới từ', 'Dùng cho', 'Ví dụ chuẩn'],
          rows: [
            ['by', 'Tác nhân chủ động gây ra (người/điều khiển)', 'The bridge was designed by a Vietnamese architect.'],
            ['with', 'Dụng cụ, nguyên liệu, thứ bao phủ', 'The door was forced open with a crowbar.'],
            ['in / of', 'Trạng thái bọc/làm từ (be made of, covered in)', 'The cake is covered in chocolate; made of silk.']
          ]
        },
        examples: [
          { en: 'The painting was stolen from the museum by a thief last night.', vi: 'Chuẩn trật tự: Nơi chốn (from the museum) → by Agent → Thời gian (last night)' },
          { en: 'A scholarship was awarded to her, and a laptop was bought for her.', vi: 'Đảo vật lên làm chủ ngữ: award/give → "to", buy/make → "for"' },
          { en: 'He got stuck in traffic and almost missed the flight.', vi: 'Bị động trạng thái tự nhiên với "get + V3"' }
        ],
        memoryTip: '💡 Công thức "Nơi — Ai — Khi nào" (Place → by Agent → Time): Đặt thời gian LUÔN CUỐI CÂU!',
        trap: '⚠️ "An accident was happened" ❌ → ĐÚNG: "An accident happened" ✅. Tương tự cấm "was occurred", "was appeared", "is consisted of"!',
        quickCheck: {
          q: 'Chuyển sang bị động (2 cách): "My uncle bought me a bicycle."',
          a: 'Cách 1: I was bought a bicycle by my uncle. | Cách 2: A bicycle was bought FOR me by my uncle.',
          explain: 'Động từ "buy" đi với giới từ "for" khi đưa tân ngữ vật lên làm chủ ngữ.'
        }
      },
      {
        id: 'passive_special',
        title: '6.2 8 Dạng Bị Động Đặc Biệt Siêu Quan Trọng (B2 → C2)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Causatives, impersonal reporting ("is said to have done"), perception verbs, and phrasal passives frequently appear in IELTS & C1/C2 exams. | VI: Tám dạng bị động đặc biệt này là tâm điểm của đề thi chuyên Anh, IELTS Writing và C1–C2.',
        signalWords: ['have sth done', 'is said to have V3', 'be made to V0', 'need V-ing', 'be looked after'],
        formulas: [
          '1. Nhờ vả (Causative): Chủ động [have sb V0 | get sb to V0] → Bị động [have / get + sth + V3/ed]',
          '2. Tường thuật kép (say, think, believe, report, rumor, allege): It is said that + S2 + V2  HOẶC  S2 + is/are said + to V0 (cùng thì) / to be V-ing (đang) / to have V3 (lệch thì quá khứ)',
          '3. Tri giác (see, hear, watch, notice, observe): Active S + see + O + V0/V-ing → Passive O + be seen + TO V0 / V-ing',
          '4. Sai khiến Make / Let: make sb V0 → be made TO V0 | let sb V0 → be allowed TO V0 (không nói "be let"!)',
          '5. Cần thiết Need (vật): S(vật) + need + V-ing  =  S(vật) + need + to be + V3/ed',
          '6. Mệnh lệnh: Turn off the light! → Let the light be turned off! (hoặc: The light must/should be turned off)',
          '7. Khuyên / Đề xuất: suggest/recommend + V-ing → suggest + (that) + O + (should) + be V3/ed',
          '8. Động từ + Giới từ (keep preposition attached!): look after → be looked after | turn down → be turned down | laugh at → be laughed at'
        ],
        details: [
          'So sánh thì trong Tường thuật kép: (a) "People think he IS rich" → "He is thought TO BE rich"; (b) "People think he WAS rich" → "He is thought TO HAVE BEEN rich"; (c) "People thought he HAD LEFT" → "He was thought TO HAVE LEFT".',
          'Cấu trúc "have + sth + V3" có 2 nghĩa: (1) Chủ động thuê/nhờ người làm ("I had my phone repaired"); (2) Tai nạn ngoài ý muốn ("She had her wallet stolen on the bus").',
          'Chú ý bị động danh động từ & nguyên mẫu: hate being laughed at (V-ing) | hope to be invited (to V) | having been warned (Perfect participle passive).'
        ],
        comparisonTable: {
          title: 'Bảng chuyển đổi Bị động tường thuật kép (4 trường hợp)',
          headers: ['Quan hệ thì (V1 vs V2)', 'Cấu trúc bị động chủ ngữ S2', 'Ví dụ'],
          rows: [
            ['Cùng thì (HT – HT / QK – QK)', 'S2 + be V3(V1) + to V0', 'He is believed to live in Paris.'],
            ['V2 đang tiếp diễn', 'S2 + be V3(V1) + to be V-ing', 'He is rumored to be working on a cure.'],
            ['V2 XẢY RA TRƯỚC V1', 'S2 + be V3(V1) + to have V3', 'He is alleged to have forged the signature.'],
            ['V2 trước V1 VÀ bị động', 'S2 + be V3(V1) + to have been V3', 'The file is thought to have been deleted.']
          ]
        },
        examples: [
          { en: 'I am going to have my laptop upgraded tomorrow morning.', vi: 'Nhờ/thuê nâng cấp: have + sth + V3/ed' },
          { en: 'He was made to apologize and was never allowed to enter again.', vi: 'made TO V0 & let → allowed TO V0' },
          { en: 'The priceless vase is believed to have been stolen during the storm.', vi: 'Lệch thì + Bị động kép: to have been V3' }
        ],
        memoryTip: '💡 "Make / See / Hear" chủ động KHÔNG "to", sang bị động PHẢI "thêm TO" (be made TO do, be seen TO leave)!',
        trap: '⚠️ Cấm viết "The children were let go" (phải dùng "were allowed to go") và cấm rớt giới từ cuối cụm ("The puppy must be looked" ❌ → "looked AFTER" ✅)!',
        quickCheck: {
          q: 'Đổi sang bị động bắt đầu bằng "The thief": "Police believe the thief escaped by boat."',
          a: '"The thief is believed to have escaped by boat."',
          explain: 'Tin hiện tại ("believe") nói về việc trốn quá khứ ("escaped") → lệch thì → "to have + V3".'
        }
      }
    ]
  },
  {
    id: 'conditionals_wish',
    order: 7,
    icon: '🌦️',
    levelRange: 'A2 → C2',
    tier: 'advanced',
    title: 'Câu Điều Kiện (0–3, Hỗn Hợp, Đảo Ngữ), Wish & Giả Định As If',
    subtitle: 'All Conditionals, Mixed Types, Inversion, Alternatives to If, Wish & Would Rather',
    color: 'from-teal-500 to-emerald-600',
    badgeClass: 'bg-teal-500/20 text-teal-300 border-teal-400/40',
    summary:
      'Bao phủ trọn bộ Câu Điều Kiện loại 0, 1, 2, 3, Hỗn hợp 3+2 & 2+3, 3 công thức Đảo Ngữ Điều Kiện, nhóm từ thay If (Unless, Provided, In case, But for, Even if), Câu ước Wish / If only, Would rather, It\'s high time và As if / As though.',
    topics: [
      {
        id: 'conditionals_all',
        title: '7.1 Câu Điều Kiện 0, 1, 2, 3, Hỗn Hợp (3+2 & 2+3) & Từ Thay Thế If',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Conditionals map real truths, future possibilities, counterfactual presents/pasts, and cross-time cause/effect. | VI: Điều kiện nối giả thiết và kết quả xuyên suốt từ chân lý (0), tương lai (1), giả định hiện tại (2), quá khứ (3) đến hỗn hợp.',
        signalWords: ['unless', 'provided that', 'as long as', 'in case', 'but for', 'otherwise', 'even if', 'supposing'],
        formulas: [
          'Loại 0 (Chân lý / khoa học): If + S + V(s/es), S + V(s/es)',
          'Loại 1 (Có thể thật ở HT/TL): If + S + V(s/es), S + will/can/may/should + V0 (hoặc câu mệnh lệnh)',
          'Loại 2 (Không thật ở HIỆN TẠI): If + S + V2/ed (be → WERE mọi ngôi), S + would/could/might + V0',
          'Loại 3 (Không thật ở QUÁ KHỨ): If + S + had + V3/ed, S + would/could/might + have + V3/ed',
          'Hỗn hợp 3+2 (Giả thiết QK → Kết quả HT): If + S + had + V3/ed, S + would/could + V0 + (now/today)',
          'Hỗn hợp 2+3 (Bản chất luôn đúng → Kết quả QK): If + S + V2/ed, S + would have + V3/ed + (yesterday/then)'
        ],
        details: [
          'Unless (= If ... not): Mệnh đề sau Unless ở khẳng định ("Unless you hurry, you will miss the bus"). KHÔNG dùng Unless trong câu hỏi hoặc giả thiết có kết quả hối tiếc nếu không có điều kiện rõ ràng.',
          'Provided (that) / Providing (that) / As long as / So long as / On condition that: Miễn là (= If).',
          'In case + S + V (HTĐ hoặc QKĐ) = Phòng khi (hành động dự phòng trước — "Take an umbrella in case it rains"). KHÁC với "If it rains" (mưa rồi mới hành động)!',
          'But for / Without + Danh từ = Nếu không có... (thay If it weren\'t for / If it hadn\'t been for): "But for your help, I wouldn\'t have passed."',
          'Even if (cho dù có xảy ra cũng không đổi kết quả) ≠ Only if (chỉ khi xảy ra — đảo ngữ nếu đứng đầu câu!).',
          'Otherwise / Or else (= nếu không thì): Đứng trước mệnh đề kết quả ("Check the backup; otherwise, we could lose the data").'
        ],
        comparisonTable: {
          title: 'Ma trận 6 dạng Câu Điều Kiện theo thời gian',
          headers: ['Loại', 'Mệnh đề If', 'Mệnh đề chính', 'Bản chất thời gian'],
          rows: [
            ['0', 'HTĐ', 'HTĐ', 'Luôn đúng (khoa học/quy luật)'],
            ['1', 'HTĐ', 'will/can + V0', 'Có thật ở HT/TL'],
            ['2', 'QKĐ (were)', 'would/could + V0', 'Trái thực tế HT'],
            ['3', 'QKHT (had V3)', 'would have + V3', 'Trái thực tế QK'],
            ['Mixed 3+2', 'QKHT (had V3)', 'would + V0 (now)', 'QK khác → HT khác'],
            ['Mixed 2+3', 'QKĐ (were/V2)', 'would have + V3 (past)', 'Bản chất khác → QK khác']
          ]
        },
        examples: [
          { en: 'If I had taken your advice yesterday, I wouldn’t be in trouble now.', vi: 'Hỗn hợp 3+2: had taken (QK) → wouldn’t be (HT)' },
          { en: 'If she spoke Japanese fluently, she would have landed that Tokyo job last year.', vi: 'Hỗn hợp 2+3: bản chất hiện nay vẫn không nói giỏi → QK không trúng tuyển' },
          { en: 'Bring a power bank in case the battery runs low during the trip.', vi: 'in case = phòng khi (dùng HTĐ, KHÔNG dùng "will run")' }
        ],
        memoryTip: '💡 Điều kiện không thật → LÙI 1 THÌ! Hiện tại (is/do) → lùi sang QK (were/did); Quá khứ (did) → lùi sang QKHT (had done)!',
        trap: '⚠️ Cấm dùng "will/would" trong mệnh đề If loại 1–2–3 (ngoại trừ lời đề nghị lịch sự "If you would wait a moment..." hoặc "if you will..." biểu thị sự khăng khăng!).',
        quickCheck: {
          q: 'Điền dạng đúng: "If he ___ (not be) afraid of heights, he ___ (climb) the tower yesterday."',
          a: "weren't • would have climbed.",
          explain: 'Hỗn hợp 2+3: sợ độ cao là tính cách bền vững (loại 2), còn việc leo tháp là sự kiện quá khứ (yesterday → loại 3).'
        }
      },
      {
        id: 'cond_inversion_wish',
        title: '7.2 Đảo Ngữ Điều Kiện, Wish / If Only, Would Rather, It’s Time & As If',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Formal conditional inversion drops "if"; Wish, Would Rather, It\'s Time, and As If backshift tenses for unreal meaning. | VI: Đảo ngữ bỏ "if" tạo văn phong trang trọng C1–C2; Wish, Would rather, It\'s time và As if đều lùi thì khi diễn tả điều không thật.',
        signalWords: ['Should S V0', 'Were S to V0', 'Had S V3', 'wish/if only', 'would rather', "It's high time", 'as if/as though'],
        formulas: [
          'Đảo Loại 1: Should + S + (not) + V0, S + will/can/imperative  ("Should it rain, cancel the tour.")',
          'Đảo Loại 2: Were + S + (not) + to V0 / Noun / Adj, S + would + V0  ("Were she to agree, we would start now.")',
          'Đảo Loại 3: Had + S + (not) + V3/ed, S + would have + V3/ed  ("Had I known earlier, I would have helped.")',
          'Wish / If only: Tương lai → would/could + V0 | Hiện tại → V2/ed (were) | Quá khứ → had + V3/ed',
          'Would rather: Cùng S → + V0 (QK: have V3) | 2 chủ ngữ S1 would rather (that) S2 → HT/TL: V2/ed (were); QK: had V3/ed',
          "It's (high / about) time + S + V2/ed  (= It's time for sb to V0) — Đã đến lúc phải làm ngay",
          'As if / As though (như thể là): Sự thật/giả định gần thật → HTĐ | Không thật ở HT → V2/ed (were) | Không thật ở QK → had V3/ed'
        ],
        details: [
          'Phủ định trong mọi đảo ngữ điều kiện: ĐẶT "NOT" SAU CHỦ NGỮ, TUYỆT ĐỐI không viết tắt ra đầu câu (SAI: Hadn\'t I known / Weren\'t it for → ĐÚNG: Had I not known / Were it not for!).',
          'Cấm dùng "I wish I would..." khi 2 vế CÙNG CHỦ NGỮ ("I wish I would be tall" ❌ → "I wish I were tall / could fly" ✅). Chỉ dùng "I wish + S2 + would..." khi than phiền hành vi người khác/thời tiết ("I wish it would stop raining!").',
          'Đảo loại 2 với động từ thường BẮT BUỘC chèn "to": "If he asked me" → "Were he TO ASK me" (KHÔNG viết "Asked he me"!).'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu Wish / Would Rather / As If (Lùi thì)',
          headers: ['Thời điểm mong/giả định', 'Wish / If only', 'Would rather (+ S2)', 'As if / As though'],
          rows: [
            ['Tương lai / phàn nàn', 'S2 + would/could + V0', 'S2 + V2/ed', '(hiếm)'],
            ['Hiện tại (không thật)', 'S + V2/ed (were)', 'S2 + V2/ed (were)', 'S + V2/ed (were)'],
            ['Quá khứ (tiếc nuối)', 'S + had + V3/ed', 'S2 + had + V3/ed', 'S + had + V3/ed']
          ]
        },
        examples: [
          { en: 'Had it not been for the rain, the concert would have been unforgettable.', vi: 'Đảo ngữ loại 3 phủ định ("not" đặt sau "it")' },
          { en: 'Were they to lower the price, demand would surge immediately.', vi: 'Đảo ngữ loại 2 với động từ thường: Were + S + to V0' },
          { en: "He talks as if he knew everything, though it's high time he listened.", vi: 'as if + V2/ed (không thật) & It’s high time + S + V2/ed' }
        ],
        memoryTip: '💡 Nhìn chữ "not" trong đảo ngữ điều kiện: Should/Were/Had + S + NOT + ... — tách rời như người quý tộc!',
        trap: '⚠️ Cấm viết "Hadn\'t it been for..." hoặc "I wish I would have enough money" (phải là "I wish I had enough money").',
        quickCheck: {
          q: 'Viết lại bằng đảo ngữ: "If you had not lent me that book, I would have failed."',
          a: '"Had you not lent me that book, I would have failed."',
          explain: 'Đảo "Had" lên đầu câu và đặt "not" ngay sau chủ ngữ "you".'
        }
      }
    ]
  },
  {
    id: 'relative_reported',
    order: 8,
    icon: '🔗',
    levelRange: 'B1 → C2',
    tier: 'advanced',
    title: 'Mệnh Đề Quan Hệ, Danh Từ, Trạng Ngữ & Câu Gián Tiếp Chuẩn',
    subtitle: 'Relative Clauses, Reductions, Noun & Adverbial Clauses, Reported Speech',
    color: 'from-fuchsia-500 to-pink-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    summary:
      'Làm chủ toàn diện đại từ quan hệ & 4 cách rút gọn mệnh đề, quy tắc lùi thì và động từ tường thuật đặc biệt trong Câu Gián Tiếp, cùng Mệnh Đề Danh Từ (Noun Clauses) và Mệnh Đề Trạng Ngữ (Adverbial Clauses) cấp C1–C2.',
    topics: [
      {
        id: 'relative_clauses',
        title: '8.1 Đại Từ Quan Hệ, Mệnh Đề Không Xác Định & 4 Dạng Rút Gọn',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Relative clauses add exact identification or extra context; participle and infinitive reductions tighten academic prose. | VI: Mệnh đề quan hệ định danh hoặc bổ sung thông tin; rút gọn giúp câu văn IELTS súc tích và đạt Band 8.0+.',
        signalWords: ['who/whom/which/whose', 'that rules', 'prep + which', 'V-ing / V3 / to V', 'both of whom'],
        formulas: [
          'CẤM dùng THAT: Sau dấu phẩy (không xác định) và ngay sau giới từ ("in WHICH", cấm "in that" / "with who" — phải là "with WHOM")',
          'BẮT BUỘC dùng THAT: Tiền tố hỗn hợp (người + vật), sau đại từ bất định (all, anything, nothing, little, much, none), sau so sánh nhất & the only/first/last/very',
          'Rút gọn 1 — Chủ động → V-ing ("The student sitting by the window")',
          'Rút gọn 2 — Bị động → V3/ed ("The bridge constructed in 1990")',
          'Rút gọn 3 — Số thứ tự / So sánh nhất / The only → to V0 (chủ động) / to be V3 (bị động): "the first person to land on the moon"',
          'Rút gọn 4 — Cụm danh từ đồng vị (Appositive) / Tính từ: "Hanoi, the capital of Vietnam, ..."'
        ],
        details: [
          'Phân biệt Where/When vs Which: "The city WHERE I grew up" (= in which) → phía sau đầy đủ S+V. Nếu phía sau THIẾU chủ ngữ hoặc tân ngữ → dùng WHICH/THAT ("The city WHICH I visited" / "The city WHICH lies in the north").',
          'Lượng từ + OF + WHOM / WHICH (sau dấu phẩy): "I read two novels, both of which were inspiring" — cấm dùng "both of them" nối trong cùng 1 câu không có liên từ ("and both of them" thì ĐÚNG!).',
          'Which đứng sau dấu phẩy thay thế CẢ MỆNH ĐỀ phía trước: "He solved the puzzle in seconds, which amazed the judges."',
          'Chủ ngữ "whose" dùng được cho CẢ NGƯỜI LẪN VẬT ("the house whose roof collapsed" = the roof of which).'
        ],
        comparisonTable: {
          title: 'Bảng chọn nhanh Đại Từ & Trạng Từ Quan Hệ',
          headers: ['Từ', 'Thay thế', 'Vai trò trong mệnh đề', 'Dùng sau dấu phẩy?'],
          rows: [
            ['who', 'người', 'S (hoặc O thân mật)', 'Có'],
            ['whom', 'người', 'O / sau giới từ (with whom)', 'Có'],
            ['which', 'vật / cả mệnh đề', 'S / O / sau giới từ', 'Có'],
            ['that', 'người / vật / hỗn hợp', 'S / O (xác định)', 'KHÔNG'],
            ['whose', 'sở hữu người/vật', '+ Danh từ (whose book)', 'Có'],
            ['where / when / why', 'nơi / thời gian / lý do', 'trạng ngữ (S+V đủ)', 'where/when: Có']
          ]
        },
        examples: [
          { en: 'The hotel in which we stayed has twenty rooms, half of which overlook the sea.', vi: 'Giới từ + which & lượng từ + of + which chuẩn C1' },
          { en: 'Neil Armstrong was the first human to walk on the moon.', vi: 'Rút gọn sau "the first" bằng "to V0"' },
          { en: 'Students wishing to apply must submit a portfolio written in English.', vi: 'Hai rút gọn cùng câu: chủ động (wishing) + bị động (written)' }
        ],
        memoryTip: '💡 "What" = "the thing(s) that" → đã chứa sẵn danh từ nên KHÔNG đứng sau danh từ khác ("The book what I read" ❌ → "The book that/which I read" ✅)!',
        trap: '⚠️ Lỗi mất điểm nặng: Rút gọn bị động đang diễn ra dùng "being + V3", còn hoàn tất dùng "V3". Và tuyệt đối không dùng "them" thay "which/whom" sau dấu phẩy!',
        quickCheck: {
          q: 'Sửa lỗi: "She recommended three books, all of them are essential, which I borrowed what I liked."',
          a: '"She recommended three books, all of which are essential; I borrowed the ones that I liked."',
          explain: 'Sau dấu phẩy nối 2 mệnh đề phải dùng "all of which", và "what" không được đứng sau danh từ.'
        }
      },
      {
        id: 'reported_speech',
        title: '8.2 Câu Gián Tiếp (Reported Speech) & Động Từ Tường Thuật Đặc Biệt',
        level: 'B1 → C1',
        bilingualSummary:
          'EN: Reported speech backshifts tenses after past reporting verbs and turns questions into statement word order. | VI: Câu gián tiếp lùi 1 thì khi động từ tường thuật ở quá khứ, chuyển câu hỏi về trật tự khẳng định và thay đổi trạng từ thời gian–nơi chốn.',
        signalWords: ['said/told', 'asked if/whether', 'suggested V-ing', 'denied having V3', 'accused of', 'say vs tell'],
        formulas: [
          'Lùi thì 1 bậc (khi động từ giới thiệu ở QK): HTĐ→QKĐ | HTTD→QKTD | HTHT/QKĐ→QKHT | will→would | can→could | may→might | must→had to (khi nghĩa bắt buộc)',
          'KHÔNG lùi thì khi: (1) Động từ tường thuật ở HT/TL (says, has said); (2) Sự thật hiển nhiên; (3) Điều kiện loại 2 & 3; (4) Could/would/should/might/ought to/had better/used to; (5) Wish / Would rather',
          'Câu hỏi gián tiếp: S + asked (+ O) + Wh-word / if / whether + S + V (TRẬT TỰ KHẲNG ĐỊNH, không do/does/did đảo!)',
          'Động từ + (O) + to V: advise / ask / tell / warn / remind / invite / persuade / order / urge + O + (not) to V0 | promise / offer / agree / refuse / threaten + to V0',
          'Động từ + V-ing: suggest / admit / deny / regret / recommend + (having) V-ing | apologize (to sb) for / accuse sb of / blame sb for / congratulate sb on / insist on / thank sb for + V-ing'
        ],
        details: [
          'Đổi trạng từ & đại từ chỉ định bắt buộc: now→then, today→that day, tonight→that night, tomorrow→the next/following day, yesterday→the day before/the previous day, last week→the previous week, ago→before, here→there, this→that, these→those.',
          'Lưu ý với "must": Suy luận ("It must be cold") hoặc quy tắc vĩnh viễn → giữ "must"; Nghĩa bắt buộc tại thời điểm đó → đổi "had to"; Phủ định "mustn\'t" → giữ nguyên "mustn\'t" / "warned not to".',
          'Lời đề nghị: "Let\'s go / Why don\'t we go / How about going?" → "He suggested going / suggested (that) we (should) go."',
          'Phân biệt "SAY" vs "TELL": say + (to sb) + that... (cấm "say me"!) ≠ tell + O + (that)... (bắt buộc có tân ngữ người, ngoại trừ collocation: tell a story/truth/lie/joke/time).'
        ],
        comparisonTable: {
          title: 'Bảng đổi trạng từ & thì nhanh trong Câu Gián Tiếp',
          headers: ['Trực tiếp', 'Gián tiếp', 'Trực tiếp', 'Gián tiếp'],
          rows: [
            ['now', 'then', 'tomorrow', 'the next / following day'],
            ['today / tonight', 'that day / that night', 'yesterday', 'the day before / previous day'],
            ['this / these', 'that / those', 'next month', 'the following month'],
            ['here', 'there', 'two days ago', 'two days before']
          ]
        },
        examples: [
          { en: 'She asked me where I had bought that jacket the day before.', vi: 'Không đảo "had I" → dùng trật tự khẳng định "I had bought" + đổi "yesterday"' },
          { en: 'Tom denied having taken the file and apologized for causing confusion.', vi: 'deny + having V3 (phủ nhận chuyện đã xảy ra) & apologize for + V-ing' },
          { en: 'The teacher reminded us not to forget our calculators.', vi: 'remind + O + not to V0' }
        ],
        memoryTip: '💡 Bất kỳ câu hỏi gián tiếp nào cũng kết thúc bằng dấu CHẤM (.) và giữ trật tự S + V bình thường!',
        trap: '⚠️ Cấm viết "He asked me where did I live?", "She told that...", "He suggested me to go", hay "She accused him for stealing" (đúng là accuse sb OF stealing!).',
        quickCheck: {
          q: 'Đổi sang gián tiếp: "Don\'t touch that cable!" the engineer warned us.',
          a: '"The engineer warned us not to touch that cable."',
          explain: 'Câu mệnh lệnh phủ định → warn + O + not to V0.'
        }
      },
      {
        id: 'noun_adverbial_clauses',
        title: '8.3 Mệnh Đề Danh Từ (Noun Clauses) & Mệnh Đề Trạng Ngữ (Adverbial Clauses)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Noun clauses act as subjects/objects (always singular verb); adverbial clauses link time, cause, contrast, and manner. | VI: Mệnh đề danh từ đóng vai trò như một danh từ trong câu; mệnh đề trạng ngữ mở rộng logic thời gian, lý do, nhượng bộ và cách thức.',
        signalWords: ['that', 'whether vs if', 'whoever/whatever', 'even though', 'in order that', 'as if'],
        formulas: [
          'Mệnh đề Danh từ làm Chủ ngữ (+ V SỐ ÍT): That + S + V / What + S + V / Whether + S + V (or not) + IS/WAS... ("What you did was brave.")',
          'Whether vs If: Sau giới từ, đứng đầu câu làm chủ ngữ, trước "to V0", hoặc đi sát "or not" → BẮT BUỘC dùng WHETHER ("Whether to accept or not is unclear")',
          'Mệnh đề Trạng ngữ: Thời gian (when/while/once/as soon as) | Lý do (because/since/as/now that) | Nhượng bộ (although/even though/whereas/while) | Mục đích (so that/in order that) | Kết quả (so...that/such...that) | Cách thức (as/as if/just as)'
        ],
        details: [
          'Trong câu hỏi lồng ghép (Embedded Question): "Could you tell me WHAT TIME the museum closes?" — không đảo trợ động từ "does".',
          'So sánh "while / whereas" (chỉ sự đối lập tương phản giữa 2 chủ thể: "Tom loves math, whereas Ann prefers literature") — dùng rất hiệu quả trong IELTS Writing Task 1 & 2!',
          'Mệnh đề danh từ có "Ever" (whoever, whatever, whichever, whenever, wherever): "Whoever breaks the rule will be fined" (người nào cũng vậy); KHÔNG nhầm với câu hỏi!',
          'Cấu trúc giả "It" cho mệnh đề That đứng chủ ngữ quá dài: "It is widely believed that sleep consolidates memory" tự nhiên hơn "That sleep consolidates memory is widely believed."'
        ],
        comparisonTable: {
          title: 'Phân biệt Whether vs If (Bẫy C1 cực hay ra)',
          headers: ['Vị trí', 'Dùng Whether?', 'Dùng If?'],
          rows: [
            ['Tân ngữ sau ask/wonder/know', 'Có ✅', 'Có ✅'],
            ['Làm chủ ngữ đầu câu', 'Có ✅ (Whether he comes...)', 'KHÔNG ❌'],
            ['Ngay sau giới từ (about/of/on)', 'Có ✅ (depends on whether...)', 'KHÔNG ❌'],
            ['Ngay trước "or not" / "to V0"', 'Có ✅ (whether or not / whether to go)', 'KHÔNG ❌']
          ]
        },
        examples: [
          { en: 'Whether the project succeeds depends on how consistently the team collaborates.', vi: 'Mệnh đề Whether làm chủ ngữ → V số ít (depends); sau "on" là mệnh đề danh từ' },
          { en: 'Now that the storm has passed, flights are resuming steadily.', vi: '"Now that" = vì bây giờ đã... (mở mệnh đề lý do gắn với hiện tại)' }
        ],
        memoryTip: '💡 Khi phân vân giữa "whether" và "if", chọn "whether" — vì "whether" đúng ở 100% vị trí kể trên!',
        trap: '⚠️ Đừng quên dấu hỏi ở cuối nếu vế NGOÀI là câu hỏi ("Can you tell me where she lives?"), nhưng nếu vế ngoài là câu trần thuật ("I wonder where she lives.") thì dùng dấu CHẤM!',
        quickCheck: {
          q: 'Chọn đúng: "Success depends on ___ (if/whether) you stay consistent."',
          a: 'whether.',
          explain: 'Ngay sau giới từ "on" chỉ được dùng "whether", tuyệt đối không dùng "if".'
        }
      }
    ]
  },
  {
    id: 'comparisons_verbforms_linking',
    order: 9,
    icon: '📊',
    levelRange: 'A2 → C2',
    tier: 'core',
    title: 'So Sánh Toàn Tập, Bảng Vàng to V / V-ing / V0 & Liên Từ Mạch Lạc',
    subtitle: 'Comparisons, Gerund vs Infinitive vs Bare Infinitive & Cohesive Devices',
    color: 'from-orange-500 to-red-600',
    badgeClass: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
    summary:
      'Toàn bộ So sánh bằng/hơn/nhất/kép/gấp bội/bổ ngữ nhấn mạnh C1, Bảng Vàng phân biệt to V vs V-ing vs V0 (kèm nhóm đổi nghĩa hoàn toàn và giới từ "to + V-ing"), và Ma trận Liên từ – Trạng từ liên kết học thuật.',
    topics: [
      {
        id: 'comparisons_master',
        title: '9.1 So Sánh Bằng, Hơn, Nhất, Kép, Gấp Bội & Nhấn Mạnh C1',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Comparatives include double "the more...the more", multiples ("twice as...as"), and precision modifiers. | VI: So sánh mở rộng từ bằng/hơn/nhất tới so sánh kép, gấp bội và bộ từ nhấn mạnh sắc thái Band 8.0+.',
        signalWords: ['as...as', 'the more...the more', 'twice as...as', 'by far', 'nowhere near', 'the taller of the two'],
        formulas: [
          'So sánh bằng: as + adj/adv + as (phủ định: not so/as...as) | Danh từ: the same + N + as',
          'So sánh tăng tiến (càng ngày càng): adj-er and adj-er | more and more + adj/adv | fewer/less and fewer/less + N',
          'So sánh đồng biến (càng... càng...): The + [SS hơn] + S1 + V1, the + [SS hơn] + S2 + V2 (The sooner, the better!)',
          'So sánh gấp bội: half / twice / three times / ten times + as + adj/adv + as  (HOẶC: twice the size/length/height/cost of...)',
          'Nhấn mạnh SS hơn: much / far / a lot / considerably / markedly / slightly / marginally / even + [SS hơn]',
          'Nhấn mạnh SS nhất: by far / easily + the + [SS nhất] | Thứ hai/thứ ba: the second/third + [SS nhất]',
          'Phủ định cực mạnh: nowhere near as + adj + as (= kém xa so với...)'
        ],
        details: [
          'So sánh ĐÚNG 2 đối tượng (KHÔNG dùng nhất!): "Of the two sisters, Anna is THE taller" (có "the" trước so sánh hơn!).',
          'Tính từ 2 âm tiết tận cùng -y, -le, -ow, -er, -et (happy, simple, narrow, clever, quiet) chia như ngắn (happier / the happiest).',
          'Bất quy tắc hay thi: good/well→better/best | bad/badly→worse/worst | far→farther (khoảng cách vật lý) / further (xa hơn & nghĩa trừu tượng "thêm nữa") | little→less/least | many/much→more/most | old→older / elder (chỉ người cùng gia đình trước danh từ, KHÔNG đi với than!).',
          'Cấu trúc "no more... than" & "prefer A to B" / "would rather A than B" (chú ý: prefer + V-ing + TO + V-ing; would prefer + to V0 + RATHER THAN + V0).'
        ],
        comparisonTable: {
          title: 'Phân biệt nhanh các cấu trúc So sánh Bẫy Thi',
          headers: ['Cấu trúc', 'Đúng ✅', 'Sai ❌'],
          rows: [
            ['Gấp bội', 'twice as big as / twice the size of', 'twice bigger than'],
            ['2 đối tượng', 'the taller of the two twins', 'the tallest of the two twins'],
            ['Nhấn mạnh', 'far / considerably more effective', 'very more effective'],
            ['So sánh kép', 'The harder you try, the better you get', 'Harder you try, better you get']
          ]
        },
        examples: [
          { en: 'The harder you practice, the more fluently you will speak English.', vi: 'So sánh kép: The + adj-er/adv-er..., the + more adj/adv...' },
          { en: 'This battery is twice as durable as the old one, and nowhere near as expensive.', vi: 'Gấp bội (twice as...as) + phủ định mạnh (nowhere near as...as)' },
          { en: 'It is by far the most comprehensive grammar guide available.', vi: 'by far + the most + adj (nhấn mạnh so sánh nhất)' }
        ],
        memoryTip: '💡 Gặp "twice / three times / half" → khóa cứng "AS + gốc + AS" (hoặc "the + Danh từ đo lường + of")!',
        trap: '⚠️ Cấm dùng "very" hoặc "too" trước so sánh hơn (SAI: very better) và cấm dùng "elder than" (elder KHÔNG đi kèm than; dùng "older than")!',
        quickCheck: {
          q: 'Sửa lỗi: "My new laptop is three times faster than the old one and very lighter."',
          a: '"three times as fast as the old one and much/far lighter."',
          explain: 'Gấp bội dùng "as...as"; nhấn mạnh so sánh hơn dùng much/far/considerably, không dùng "very".'
        }
      },
      {
        id: 'verb_patterns',
        title: '9.2 Bảng Vàng: V-ing vs to V0 vs V0 (Bare) & Nhóm 8 Động Từ Đổi Nghĩa',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Verb complementation (gerund, full infinitive, bare infinitive) often flips meaning completely. | VI: Nhớ đúng động từ đi với V-ing, to V, hay V0 trần — đặc biệt nhóm "TO" là giới từ và 8 động từ đổi nghĩa.',
        signalWords: ['remember/forget/regret', 'stop/try/mean', 'look forward to', 'used to', 'make/let/help', 'go on'],
        formulas: [
          'LUÔN + V-ing: avoid, admit, deny, enjoy, finish, mind, keep, practice, suggest, postpone/delay, risk, imagine, miss, fancy, consider, appreciate, involve, can\'t stand, can\'t help, be worth, feel like, there\'s no point in',
          'LUÔN + to V0: afford, agree, decide, expect, fail, hope, intend, learn, manage, offer, plan, pretend, promise, refuse, seem, appear, threaten, want, would like, hesitate, tend',
          'BARE V0 (không "to"): (1) Sau modal; (2) had better / would rather / why not; (3) make / let + O + V0 (chủ động!); (4) see/hear/watch/notice + O + V0 (trọn hành động) vs V-ing (1 phần đang diễn ra); (5) help + O + (to) V0',
          'GIỚI TỪ "TO" + V-ing / Noun: look forward to, be/get used to, be accustomed to, object to, be opposed to, confess to, admit to, be committed/dedicated/devoted to, lead to, contribute to, with a view to, prior to'
        ],
        details: [
          'NHÓM 8 ĐỘNG TỪ ĐỔI NGHĨA HOÀN TOÀN: (1) REMEMBER / FORGET / REGRET: + to V0 (hướng tương lai: nhớ/quên/tiếc SẮP làm) ≠ + V-ing (hướng quá khứ: ĐÃ làm rồi); (2) STOP: + to V0 (dừng việc A ĐỂ làm việc B) ≠ + V-ing (cai bỏ hẳn việc đó); (3) TRY: + to V0 (nỗ lực cố gắng) ≠ + V-ing (thử nghiệm xem có hiệu quả); (4) MEAN: + to V0 (cố ý, có ý định) ≠ + V-ing (đồng nghĩa với, kéo theo); (5) GO ON: + to V0 (chuyển sang làm bước mới) ≠ + V-ing (tiếp tục làm mãi việc đang làm); (6) NEED: S(người) + to V0 ≠ S(vật) + V-ing (= to be V3); (7) PROPOSE: + to V0 (có ý định) ≠ + V-ing (đề xuất cả nhóm làm).',
          'Phân biệt thời gian/chi phí: spend / waste + time/money + (in) V-ing ≠ It takes/took + sb + time + to V0.',
          'Phân biệt "advise / allow / permit / recommend / encourage": KHÔNG tân ngữ → + V-ing ("They forbid smoking"); CÓ tân ngữ → + O + to V0 ("They forbid us to smoke").'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu 6 cặp động từ đổi nghĩa cốt lõi',
          headers: ['Động từ', '+ to V0', '+ V-ing'],
          rows: [
            ['remember', 'nhớ phải làm (chưa làm)', 'nhớ chuyện đã làm rồi'],
            ['regret', 'lấy làm tiếc phải báo tin', 'hối hận vì việc đã làm'],
            ['stop', 'dừng lại ĐỂ làm việc khác', 'ngừng/bỏ hẳn thói quen đó'],
            ['try', 'cố gắng nỗ lực', 'thử nghiệm một giải pháp'],
            ['go on', 'chuyển sang phần tiếp theo', 'làm tiếp cùng 1 việc'],
            ['mean', 'có ý định, cố ý', 'đồng nghĩa với / kéo theo']
          ]
        },
        examples: [
          { en: 'I remember locking the door before leaving, though I forgot to bring the key.', vi: 'remember V-ing (việc đã làm) vs forget to V (nhiệm vụ chưa làm)' },
          { en: 'We are committed to protecting biodiversity and look forward to collaborating with you.', vi: 'Cả "committed to" và "look forward to" đều đi với V-ing!' },
          { en: 'After greeting the guests, the host went on to explain the agenda.', vi: 'go on + to V = chuyển sang hành động kế tiếp khác hẳn' }
        ],
        memoryTip: '💡 Mẹo V-ing vs to V0: V-ing hướng về **QUÁ KHỨ / TRẢI NGHIỆM / THỰC TẾ** (remember locking, admit stealing); to V0 hướng về **TƯƠNG LAI / MỤC TIÊU** (remember to lock, decide to go)!',
        trap: '⚠️ "to" KHÔNG phải lúc nào cũng đi với V0! Thấy "look forward to / object to / contribute to / lead to / be used to" → 100% kiểm tra V-ing hoặc Danh từ!',
        quickCheck: {
          q: 'Chọn đúng: "I regret ___ (tell) you that the flight is cancelled; I regret ___ (book) this airline."',
          a: 'to tell • booking.',
          explain: 'regret to tell = tiếc khi phải thông báo ngay lúc này; regret booking = hối hận vì việc đã đặt trước đó.'
        }
      },
      {
        id: 'linking_cohesion',
        title: '9.3 Liên Từ & Trạng Từ Liên Kết Học Thuật (Clause vs Phrase vs Conjunctive Adverb)',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Conjunctions join clauses, prepositions take phrases, and conjunctive adverbs bridge independent sentences. | VI: Phân biệt rạch ròi 3 tầng liên kết: Liên từ (nối mệnh đề), Giới từ (cụm danh từ) và Trạng từ liên kết (nối 2 câu độc lập).',
        signalWords: ['although/despite', 'because/due to', 'so...that/such...that', 'FANBOYS', 'however/moreover'],
        formulas: [
          'Nhượng bộ: Although / Though / Even though + S + V  ≠  Despite / In spite of + N / V-ing / the fact that S+V',
          'Đảo tính/trạng từ nhượng bộ: Adj/Adv + AS / THOUGH + S + V, Main Clause ("Exhausted though he was, he kept going.")',
          'Nguyên nhân: Because / Since / As / Seeing that / Now that + S + V  ≠  Because of / Due to / Owing to / On account of + N / V-ing',
          'Kết quả: S + V + SO + adj/adv (+ a + N ít) + THAT + S + V  ≠  S + V + SUCH + (a/an) + adj + N + THAT + S + V (so many/much/few/little + N + that!)',
          'Mục đích: to / in order to / so as to + V0  ≠  so that / in order that + S + can/could/will/would + V0 (phủ định: in order NOT to / lest S should V0)',
          'Tương phản: while / whereas + S + V  |  In contrast, / On the other hand, / Conversely,'
        ],
        details: [
          'Hệ thống FANBOYS (Liên từ đẳng lập — nối 2 mệnh đề độc lập kèm dấu phẩy trước nó): For (vì), And (và), Nor (cũng không — đảo ngữ sau Nor!), But (nhưng), Or (hoặc), Yet (thế nhưng), So (nên).',
          'Trạng từ liên kết (However, Nevertheless, Nonetheless, Therefore, Thus, Hence, Consequently, Moreover, Furthermore, Besides, Meanwhile): KHÔNG nối trực tiếp 2 câu chỉ bằng dấu phẩy! Phải dùng dấu chấm (.) hoặc chấm phẩy (;) trước nó và dấu phẩy (,) sau nó!',
          'Liên từ tương quan song song (Parallel Structure): both A and B | either A or B | neither A nor B | not only A but also B — A và B PHẢI cùng loại từ / cấu trúc ngữ pháp!'
        ],
        comparisonTable: {
          title: 'Ma trận 3 tầng Liên Kết theo cấu trúc theo sau',
          headers: ['Quan hệ', 'Liên từ (+ S + V)', 'Giới từ (+ N / V-ing)', 'Trạng từ liên kết (; ... ,)'],
          rows: [
            ['Nhượng bộ', 'although, even though, though', 'despite, in spite of', 'however, nevertheless, nonetheless'],
            ['Nguyên nhân', 'because, since, as', 'because of, due to, owing to', '(hệ quả ngược chiều)'],
            ['Hệ quả', 'so (FANBOYS), so...that', 'as a result of (+ nguyên nhân)', 'therefore, consequently, thus, hence'],
            ['Bổ sung', 'and, not only...but also', 'in addition to, besides, as well as', 'moreover, furthermore, additionally']
          ]
        },
        examples: [
          { en: 'Despite the heavy rain, they enjoyed the match. = Heavy as the rain was, they enjoyed it.', vi: 'Chuyển đổi tương đương Despite + N ↔ Adj + as + S + V' },
          { en: 'It was such an inspiring speech that everyone stood up; moreover, sales doubled.', vi: 'such + a/an + adj + N ít + that + "; moreover,"' },
          { en: 'She had so little time that she submitted the draft without editing.', vi: 'Gặp little/few/many/much → BẮT BUỘC dùng SO (không dùng such!)' }
        ],
        memoryTip: '💡 Gặp "so many / so much / so few / so little" luôn dùng **SO**, KHÔNG bao giờ dùng "such" (ngoại trừ "such a lot of")!',
        trap: '⚠️ Cấm viết "Although..., BUT...", "Because..., SO...", "Despite OF...", hay "It rained, however we went out"!',
        quickCheck: {
          q: 'Chọn đúng: "He has ___ good ideas ___ everyone listens." (so/such)',
          a: 'such good ideas that.',
          explain: '"good ideas" là cụm danh từ số nhiều (không có many/few) → dùng "such + adj + N nhiều + that".'
        }
      }
    ]
  },
  {
    id: 'c1_c2_mastery',
    order: 10,
    icon: '👑',
    levelRange: 'B2 → C2',
    tier: 'master',
    title: 'Siêu Nâng Cao C1–C2: Đủ 14 Đảo Ngữ, Giả Định, Câu Chẻ, Tỉnh Lược & Tag',
    subtitle: 'All 14 Inversions, Subjunctive Mood, Clefts, Fronting, Ellipsis, Participles & Tags',
    color: 'from-amber-400 via-yellow-500 to-orange-600',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
    summary:
      'Kho vũ khí đỉnh cao cho IELTS 8.0–9.0, CPE & Thi Chuyên Anh: Trọn bộ ĐỦ 14 công thức Đảo Ngữ, Thức Giả Định Subjunctive, Câu Chẻ It/What-Cleft, Phân Từ Độc Lập, Tỉnh Lược & Thế Từ (Ellipsis/Substitution) và toàn bộ ngoại lệ Câu Hỏi Đuôi.',
    topics: [
      {
        id: 'inversion_14',
        title: '10.1 Trọn Bộ ĐỦ 14 Công Thức Đảo Ngữ Chuẩn C1–C2 (Complete 14 Inversions)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Inversion fronts negative, restrictive, correlative, or locative expressions for dramatic emphasis and formal precision. | VI: Đảo ngữ đưa thành phần phủ định, "Only", "So/Such" hoặc cụm nơi chốn lên đầu câu tạo lực nhấn mạnh chuẩn C1–C2.',
        signalWords: ['Never/Seldom/Rarely', 'Hardly...when', 'No sooner...than', 'Not until', 'Only after', 'Under no circumstances'],
        formulas: [
          '1. Phủ định tần suất: Never / Seldom / Rarely / Hardly ever / Little + Aux + S + V',
          '2. Nowhere: Nowhere (else) + Aux + S + V ("Nowhere else will you find such peace.")',
          '3. Hardly / Scarcely / Barely + had + S + V3 WHEN S + V2  (Vừa mới... thì đã...)',
          '4. No sooner + had + S + V3 THAN S + V2  (Dùng THAN, không dùng WHEN!)',
          '5. Not only + Aux + S + V + but S also + V',
          '6. Neither / Nor + Aux + S (cũng không — đồng tình phủ định) | So + Aux + S (cũng vậy — khẳng định)',
          '7. In no way / By no means / At no time / On no account / Under no circumstances + Aux + S + V',
          '8. Not a + Noun (word/soul/drop/single...) + Aux + S + V ("Not a single word did he say.")',
          '9. Nhóm ONLY (Đảo ở MỆNH ĐỀ CHÍNH!): Only after / Only when / Only by / Only if / Only with + [Cụm/MĐ phụ] + Aux + S + V',
          '10. Not until + [Thời gian / MĐ phụ] + Aux + S + V (Đảo ở MỆNH ĐỀ CHÍNH!)',
          '11. So + Adj/Adv + be/Aux + S + that ...  ("So powerful was the storm that trees fell.")',
          '12. Such + be + Noun + that ...  ("Such was his anger that he left immediately.")',
          '13. Cụm Nơi chốn / Hướng chuyển động (Đảo CẢ V thường trước Danh từ — KHÔNG mượn do/does/did!): On the hill stood a castle; Here comes the bus!',
          '14. Đảo ngữ câu điều kiện (Should / Were / Had) & Đảo tính/trạng từ nhượng bộ (Adj/Adv + as/though + S + V)'
        ],
        details: [
          'QUY TẮC SỐ 1 KHI CHIA ĐẢO NGỮ KÉP (Công thức 9 & 10): Mệnh đề bám ngay sau "Only after / Only when / Not until" giữ NGUYÊN trật tự khẳng định; ĐẢO NGỮ CHỈ xảy ra ở MỆNH ĐỀ CHÍNH phía sau!',
          'Công thức 13 (Nơi chốn): CHỈ đảo khi chủ ngữ là DANH TỪ; nếu chủ ngữ là ĐẠI TỪ (it, he, she, they) thì KHÔNG đảo ("Here it comes!" ✅, cấm "Here comes it!" ❌).',
          'Lưu ý "Little" = "hầu như không": "Little did she suspect that the prize was hers." ("A little" KHÔNG gây đảo ngữ!).'
        ],
        comparisonTable: {
          title: 'Bẫy đảo ngữ 1 mệnh đề vs 2 mệnh đề',
          headers: ['Cấu trúc mở đầu', 'Đảo ở đâu?', 'Ví dụ đúng'],
          rows: [
            ['Never / Rarely / Under no circumstances', 'Ngay sau nó', 'Rarely HAVE I seen such dedication.'],
            ['Not until / Only after / Only when', 'Ở MỆNH ĐỀ CHÍNH sau', 'Not until she called DID I relax.'],
            ['Hardly...when / No sooner...than', 'Ngay sau Hardly/No sooner', 'No sooner HAD he left THAN it rained.'],
            ['On the desk / In the corner', 'Đảo toàn bộ V (nếu S là N)', 'On the desk LAY an ancient map.']
          ]
        },
        examples: [
          { en: 'No sooner had he arrived home than the power went out.', vi: 'No sooner + had S V3 + THAN + S V2' },
          { en: 'Only by practicing every day can you achieve native-like fluency.', vi: 'Only by + V-ing + can + S + V0' },
          { en: 'So intricate was the design that engineers studied it for months.', vi: 'So + Adj + be + S + that...' }
        ],
        memoryTip: '💡 Hầu hết đảo ngữ dùng cấu trúc **CÂU HỎI** (Aux + S + V); riêng cụm Nơi chốn (#13) đảo **CẢ ĐỘNG TỪ** ra trước danh từ!',
        trap: '⚠️ Tuyệt đối không cặp sai "No sooner... when" (phải là THAN!) và "Hardly... than" (phải là WHEN!). Không đảo ở mệnh đề phụ ngay sau "Only when / Not until"!',
        quickCheck: {
          q: 'Sửa lỗi: "Not until did the bell ring everyone left the hall."',
          a: '"Not until the bell rang did everyone leave the hall."',
          explain: 'Không đảo mệnh đề sau "Not until"; phải đảo trợ động từ "did" ở mệnh đề chính ("did everyone leave").'
        }
      },
      {
        id: 'subjunctive_cleft_participle',
        title: '10.2 Thức Giả Định (Subjunctive), Câu Chẻ (Cleft) & Phân Từ Độc Lập',
        level: 'C1 → C2',
        bilingualSummary:
          'EN: Mandative subjunctive keeps base verbs; cleft sentences spotlight focus; participle clauses prevent dangling modifiers. | VI: Thức giả định dùng nguyên mẫu không chia, câu chẻ tạo điểm nhấn thông tin, và mệnh đề phân từ bắt buộc đồng chủ ngữ.',
        signalWords: ['insist/demand/vital + that S V0', 'It was...that', 'What...is', 'Having V3', 'Dangling Participle'],
        formulas: [
          'Mandative Subjunctive (Động từ): suggest / recommend / insist / demand / propose / request / require / urge / advise + THAT + S + (should) + V0 (bị động: be V3; phủ định: not V0)',
          'Subjunctive (Tính từ / Danh từ): It is essential / vital / imperative / crucial / urgent / mandatory / advisable + THAT + S + (should) + V0',
          'Formulaic Subjunctive (Cố định): Heaven forbid! | Long live...! | Suffice it to say... | Be that as it may... | Come what may...',
          'It-Cleft (Nhấn mạnh S/O/Trạng ngữ): It is/was + [Thành phần nhấn] + that/who + [Phần còn lại]',
          'What-Cleft (Pseudo-Cleft): What + S + V + is/was + [Cụm nhấn mạnh]  ("What matters most is consistency.")',
          'Mệnh đề Phân từ Hoàn thành: Having + V3/ed, S + V (chủ động xong trước) | Having been + V3/ed, S + V (bị động xong trước)',
          'Cấu trúc Tuyệt đối (Absolute Clause — 2 chủ ngữ khác nhau): Weather permitting, ... / All things considered, ... / Everything having been prepared, ...'
        ],
        details: [
          'Subjunctive ở trình độ C1–C2 cực kỳ dễ ăn điểm: dù chủ ngữ là he/she/it hoặc câu chính ở quá khứ, động từ sau "that" VẪN nguyên mẫu KHÔNG -s, KHÔNG -ed, phủ định dùng "not + V0" (không "doesn\'t/don\'t"!).',
          'Lỗi Dangling Participle (Phân từ treo): Hai vế câu phân từ BẮT BUỘC chung một chủ ngữ logic! SAI: "Walking down the street, the skyscraper looked huge." (Tòa nhà không biết đi bộ!) → ĐÚNG: "Walking down the street, I saw a huge skyscraper."',
          'Đổi câu "All-cleft": "All I want is peace" (= The only thing I want is peace) — có thể lược "that" khi không làm chủ ngữ.'
        ],
        comparisonTable: {
          title: 'Phân biệt nhanh Mandative Subjunctive vs Chỉ định thường',
          headers: ['Động từ', 'Nghĩa đòi hỏi/yêu cầu (Subjunctive)', 'Nghĩa khẳng định sự thật (Chia thường)'],
          rows: [
            ['insist', 'He insisted that she LEAVE at once.', 'He insisted that she WAS innocent.'],
            ['suggest', 'The doctor suggested he REST more.', 'The data suggests sleep AIDS memory.']
          ]
        },
        examples: [
          { en: 'It is imperative that every candidate arrive early and not leave before the briefing.', vi: 'Giả định: arrive (không -s) và not leave (không don\'t!)' },
          { en: 'Having completed the audit, the board approved the budget.', vi: 'Having + V3 diễn tả hoàn tất trước (cùng chủ ngữ "the board")' },
          { en: 'It was her determination that carried the entire project across the finish line.', vi: 'It-Cleft nhấn mạnh chủ ngữ "her determination"' }
        ],
        memoryTip: '💡 Thấy "vital / imperative / crucial / demand / insist + that" → khóa chặt nút **V0 trần** (to be → BE; phủ định → NOT V0)!',
        trap: '⚠️ Tuyệt đối không viết "that he doesn\'t be late" → ĐÚNG: "that he not be late"! Và luôn kiểm tra chủ ngữ vế 2 trong mọi câu V-ing/V3 đầu câu!',
        quickCheck: {
          q: 'Chọn đúng: "The lawyer demanded that the document ___ (is / be / was) released immediately."',
          a: 'be.',
          explain: 'demand + that kích hoạt bị động thức giả định: "be + V3/ed".'
        }
      },
      {
        id: 'tag_questions_academic',
        title: '10.3 Câu Hỏi Đuôi Ngoại Lệ (All Tag Exceptions) & Văn Phong Band 8.0+',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Tag questions mirror auxiliary and polarity while following strict exceptions for I am, Let\'s, indefinites, and semi-negatives. | VI: Mọi quy tắc ngoại lệ câu hỏi đuôi cùng bộ nâng cấp từ vựng Band 5.0 → Band 8.5+.',
        signalWords: ["aren't I", 'shall we', 'will you', 'nobody...they', 'little/few', 'I think...'],
        formulas: [
          "1. I am ... → aren't I?  |  I am not ... → am I?",
          "2. Let's ... → shall we?  |  Let us / Let me (xin phép) → will you?",
          "3. Mệnh lệnh khẳng định/phủ định → will you? (hoặc won't you? để mời tha thiết)",
          '4. Đại từ bất định chỉ người (everyone, somebody, anyone, nobody, no one) → đại từ đuôi: THEY (Nobody called, DID THEY?)',
          '5. Đại từ bất định chỉ vật (everything, something, nothing) → IT | This/That → IT | These/Those → THEY | There is/are → ... THERE?',
          '6. Bán phủ định (seldom, rarely, hardly, scarcely, barely, never, little, few, nothing, nobody) → Đuôi KHẲNG ĐỊNH!',
          "7. I think / believe / suppose / expect + S2 + V2 → Chia đuôi theo MỆNH ĐỀ 2 (I don't think he'll come, WILL HE?); chủ ngữ khác I → chia vế 1!",
          '8. Must (phán đoán HT) → theo mệnh đề gốc (He must be tired, ISN\'T HE?) | Must (bắt buộc) → needn\'t / mustn\'t | Needn\'t → need?'
        ],
        details: [
          'Cẩn thận động từ "have": (a) Trợ động từ HTHT → "She has finished, hasn\'t she?"; (b) Động từ thường "có/ăn" → "She has lunch at 12, doesn\'t she?"; (c) "have to" → "We have to go, don\'t we?".',
          'Chú ý "used to": "He used to live here, didn\'t he?"',
          'Chuyển đổi khẩu ngữ → Band 8.0+: very important → pivotal / paramount / indispensable; very bad → detrimental / adverse; very big → substantial / considerable; nowadays → in contemporary society; good effect → positive ramifications.'
        ],
        comparisonTable: {
          title: 'Bảng bẫy số 1 Câu Hỏi Đuôi',
          headers: ['Câu gốc', 'Đuôi đúng ✅', 'Lưu ý'],
          rows: [
            ['I am your partner,', "aren't I?", 'Ngoại lệ của I am'],
            ['Nobody knows the answer,', 'do they?', 'Nobody = phủ định + đại từ they'],
            ['Little hope remains,', 'does it?', 'little = hầu như không (phủ định)'],
            ['A little hope remains,', "doesn't it?", 'a little = có một ít (khẳng định)'],
            ['She thinks he is right,', "doesn't she?", 'Chủ ngữ "She" ≠ "I" → chia vế 1!']
          ]
        },
        examples: [
          { en: "Everyone had a wonderful time at the conference, didn't they?", vi: 'Everyone → đại từ they, quá khứ had → didn\'t they?' },
          { en: "I don't think she has left yet, has she?", vi: 'Chủ ngữ I + don\'t think → lấy phủ định + chia đuôi theo vế 2 (has she?)' },
          { en: 'Stop making excuses, will you?', vi: 'Câu mệnh lệnh → will you?' }
        ],
        memoryTip: '💡 Nguyên tắc 2 bước cho đuôi: (1) Xét **ĐẠI TỪ** (người bất định → they; vật → it); (2) Xét **DẤU** (chỉ cần 1 từ bán phủ định trong câu → đuôi dương!).',
        trap: '⚠️ Cấm nhầm "few/little" (đuôi KHẲNG ĐỊNH) với "a few/a little" (đuôi PHỦ ĐỊNH), và cấm viết "am I not?" trong câu đuôi thường!',
        quickCheck: {
          q: 'Hoàn thành đuôi: "He seldom visits his hometown, ___?" và "She barely passed, ___?"',
          a: 'does he? • did she?',
          explain: 'Cả "seldom" và "barely" đều mang nghĩa bán phủ định nên đuôi ở dạng khẳng định.'
        }
      },
      {
        id: 'ellipsis_substitution_fronting',
        title: '10.4 Tỉnh Lược (Ellipsis), Thế Từ (Substitution) & Đưa Lên Đầu (Fronting)',
        level: 'C1 → C2',
        bilingualSummary:
          'EN: Native C2 prose avoids repetition through ellipsis, pro-forms (do so/one/that), and strategic fronting. | VI: Văn phong C2 tự nhiên xóa bỏ lặp từ bằng tỉnh lược, từ thay thế (do so/so/not/one/those) và đảo cấu trúc Fronting.',
        signalWords: ['do so', 'so / neither', 'one / ones', 'that of / those of', 'hope so / fear not', 'Fronting'],
        formulas: [
          'Thế mệnh đề sau động từ nhận thức: think / believe / hope / suppose / guess / expect / be afraid + SO (khẳng định) | NOT (phủ định: "I hope not!", "I think not" / "I don\'t think so")',
          'Thế cụm động từ trang trọng: DO SO / DOING SO ("They asked her to resign, and she did so reluctantly.")',
          'Thế danh từ: one/ones (đếm được, không xác định) | that of / those of (cụm có "of" trong so sánh học thuật)',
          'Tỉnh lược sau "to" (Reduced Infinitive): "Will you attend?" — "I intend to." (lược động từ lặp sau "to")',
          'Fronting (đưa bổ ngữ/tân ngữ lên đầu KHÔNG đảo nếu S là đại từ, nhấn tương phản): "Interesting though it sounds..." | "This issue we will solve tomorrow."'
        ],
        details: [
          'Cấm dùng "not" cho mọi động từ — chỉ dùng "I hope not / I\'m afraid not / I guess not"; nhưng với "think/believe/suppose", giọng Mỹ ưu tiên "I don\'t think so".',
          'Thế đồng tình: So + Aux + S (tôi cũng thế) | Neither/Nor + Aux + S (tôi cũng không). Chú ý khác thì vẫn khớp trợ động từ: "I can swim" → "So can I."',
          'Tỉnh lược trong mệnh đề trạng ngữ cùng chủ ngữ: "When (she was) asked about the budget, she smiled." | "Although (it is) small, the device is mighty."'
        ],
        comparisonTable: {
          title: 'Bảng từ thay thế chuẩn học thuật C1–C2',
          headers: ['Cần thay thế', 'Từ thay thế', 'Ví dụ'],
          rows: [
            ['Cụm động từ đã nêu', 'do so / doing so', 'She chose to wait; doing so saved money.'],
            ['Mệnh đề That khẳng định', 'so', 'Will it rain? I think so.'],
            ['Mệnh đề That phủ định', 'not / don\'t ... so', 'Will we lose? I hope not.'],
            ['Danh từ kèm "of"', 'that of / those of', 'The speed of light exceeds that of sound.']
          ]
        },
        examples: [
          { en: 'The team promised to deliver on time, and they did so without fail.', vi: 'did so thay cho "delivered on time" gọn gàng chuẩn C1' },
          { en: 'Although small in size, the chip outperforms those of older laptops.', vi: 'Tỉnh lược "Although (it is) small" + "those of" thay cho "chips of"' }
        ],
        memoryTip: '💡 "Do so" là chìa khóa vàng tăng điểm Lexical Cohesion (mạch lạc) trong IELTS Writing Task 2 — khỏi lặp cụm động từ dài!',
        trap: '⚠️ Cấm viết "I don\'t hope so" (phải viết "I hope not"!) và cấm viết "The weather of Hanoi is hotter than London" (lỗi so sánh khập khiễng — phải là "...than THAT OF London"!).',
        quickCheck: {
          q: 'Sửa lỗi so sánh khập khiễng: "The essays of senior students are sharper than freshmen."',
          a: '"...sharper than THOSE OF freshmen."',
          explain: 'Đang so sánh "bài luận" với "bài luận" (số nhiều → "those of"), không phải so sánh bài luận với sinh viên.'
        }
      }
    ]
  }
];

export const ENGLISH_PHRASAL_VERBS = [
  // A2 — Core Everyday
  { pv: 'ask for', level: 'A2', type: 'Inseparable', meaning: 'yêu cầu, xin (giúp đỡ/thông tin)', ex: 'She asked for a glass of water.', viEx: 'Cô ấy xin một cốc nước.' },
  { pv: 'call back', level: 'A2', type: 'Separable', meaning: 'gọi điện lại', ex: 'I will call you back in ten minutes.', viEx: 'Tôi sẽ gọi lại cho bạn sau 10 phút.' },
  { pv: 'check in', level: 'A2', type: 'Intransitive', meaning: 'làm thủ tục nhận phòng / sân bay', ex: 'Passengers must check in two hours early.', viEx: 'Hành khách phải làm thủ tục sớm 2 tiếng.' },
  { pv: 'clean up', level: 'A2', type: 'Separable', meaning: 'dọn dẹp sạch sẽ', ex: 'Please clean up your desk before leaving.', viEx: 'Vui lòng dọn bàn trước khi rời đi.' },
  { pv: 'fill in / out', level: 'A2', type: 'Separable', meaning: 'điền vào (biểu mẫu)', ex: 'Fill out this form in block letters.', viEx: 'Điền biểu mẫu này bằng chữ in hoa.' },
  { pv: 'find out', level: 'A2', type: 'Separable', meaning: 'khám phá ra, tìm hiểu được', ex: 'We need to find out what caused the error.', viEx: 'Chúng ta cần tìm ra nguyên nhân gây lỗi.' },
  { pv: 'get up', level: 'A2', type: 'Intransitive', meaning: 'thức dậy, rời khỏi giường', ex: 'He gets up at 6 AM every weekday.', viEx: 'Anh ấy thức dậy lúc 6 giờ sáng mỗi ngày trong tuần.' },
  { pv: 'give up', level: 'A2', type: 'Separable', meaning: 'từ bỏ (thói quen, nỗ lực)', ex: "Don't give up on your dreams!", viEx: 'Đừng bao giờ từ bỏ ước mơ của bạn!' },
  { pv: 'grow up', level: 'A2', type: 'Intransitive', meaning: 'lớn lên, trưởng thành', ex: 'I grew up in a coastal town.', viEx: 'Tôi lớn lên ở một thị trấn ven biển.' },
  { pv: 'hold on', level: 'A2', type: 'Intransitive', meaning: 'chờ một chút; bám chặt', ex: 'Hold on, I will check the schedule.', viEx: 'Chờ chút nhé, tôi sẽ kiểm tra lịch trình.' },
  { pv: 'look after', level: 'A2', type: 'Inseparable', meaning: 'chăm sóc (= take care of)', ex: 'Who will look after the puppy?', viEx: 'Ai sẽ chăm sóc chú cún con?' },
  { pv: 'look for', level: 'A2', type: 'Inseparable', meaning: 'tìm kiếm', ex: 'I am looking for my reading glasses.', viEx: 'Tôi đang tìm kính đọc sách.' },
  { pv: 'pick up', level: 'A2', type: 'Separable', meaning: 'đón ai; nhặt lên; học lỏm nhanh', ex: 'She picked up Spanish quickly while living abroad.', viEx: 'Cô ấy học tiếng Tây Ban Nha rất nhanh khi sống ở nước ngoài.' },
  { pv: 'put on', level: 'A2', type: 'Separable', meaning: 'mặc vào; tăng (cân); bật (nhạc)', ex: 'Put on your jacket — it is chilly outside.', viEx: 'Mặc áo khoác vào nhé — bên ngoài se lạnh.' },
  { pv: 'take off', level: 'A2', type: 'Separable', meaning: 'cất cánh; cởi ra; thành công vọt', ex: 'The plane took off smoothly at 9 AM.', viEx: 'Máy bay cất cánh êm ái lúc 9 giờ sáng.' },
  { pv: 'try on', level: 'A2', type: 'Separable', meaning: 'mặc thử (quần áo, giày)', ex: 'Can I try on these sneakers in size 40?', viEx: 'Tôi thử đôi giày này cỡ 40 được không?' },
  { pv: 'turn on / off', level: 'A2', type: 'Separable', meaning: 'bật / tắt (điện, thiết bị)', ex: 'Turn off the lights to save energy.', viEx: 'Tắt đèn để tiết kiệm năng lượng.' },
  { pv: 'wake up', level: 'A2', type: 'Separable', meaning: 'tỉnh giấc; đánh thức', ex: 'The gentle chime woke me up at dawn.', viEx: 'Tiếng chuông nhẹ đánh thức tôi lúc bình minh.' },

  // B1 — Essential Intermediate
  { pv: 'back up', level: 'B1', type: 'Separable', meaning: 'sao lưu dữ liệu; ủng hộ ai đó', ex: 'Always back up your files before updating.', viEx: 'Luôn sao lưu tệp tin trước khi cập nhật.' },
  { pv: 'break down', level: 'B1', type: 'Intransitive', meaning: 'hỏng hóc (máy/xe); suy sụp; phân tích nhỏ', ex: 'Our car broke down on the highway.', viEx: 'Xe của chúng tôi bị hỏng trên cao tốc.' },
  { pv: 'bring up', level: 'B1', type: 'Separable', meaning: 'nuôi dưỡng (trẻ); đề cập (vấn đề)', ex: 'She was brought up by her grandparents.', viEx: 'Cô ấy được ông bà nuôi dưỡng.' },
  { pv: 'carry on', level: 'B1', type: 'Intransitive', meaning: 'tiếp tục (= continue)', ex: 'Carry on with your presentation, please.', viEx: 'Xin cứ tiếp tục bài thuyết trình.' },
  { pv: 'carry out', level: 'B1', type: 'Separable', meaning: 'tiến hành, thực hiện (nghiên cứu, kế hoạch)', ex: 'Scientists carried out a new experiment.', viEx: 'Các nhà khoa học tiến hành một thí nghiệm mới.' },
  { pv: 'catch up with', level: 'B1', type: 'Inseparable', meaning: 'theo kịp, bắt kịp ai/xu hướng', ex: 'Study steadily to catch up with your classmates.', viEx: 'Học đều đặn để theo kịp bạn bè.' },
  { pv: 'cut down on', level: 'B1', type: 'Inseparable', meaning: 'cắt giảm (tiêu thụ, chi tiêu)', ex: 'Doctors advise cutting down on refined sugar.', viEx: 'Bác sĩ khuyên cắt giảm đường tinh luyện.' },
  { pv: 'drop by', level: 'B1', type: 'Intransitive', meaning: 'ghé thăm bất ngờ/nhanh', ex: 'Drop by my office whenever you have time.', viEx: 'Ghé văn phòng tôi bất cứ lúc nào rảnh nhé.' },
  { pv: 'figure out', level: 'B1', type: 'Separable', meaning: 'tìm ra lời giải, hiểu ra', ex: 'Can you figure out this logic puzzle?', viEx: 'Bạn giải được câu đố logic này không?' },
  { pv: 'get along with', level: 'B1', type: 'Inseparable', meaning: 'hòa thuận với ai', ex: 'She gets along well with all her teammates.', viEx: 'Cô ấy rất hòa thuận với mọi đồng đội.' },
  { pv: 'go over', level: 'B1', type: 'Inseparable', meaning: 'ôn lại, kiểm tra kỹ lưỡng', ex: "Let's go over the grammar rules again.", viEx: 'Hãy ôn lại các quy tắc ngữ pháp lần nữa.' },
  { pv: 'hand in', level: 'B1', type: 'Separable', meaning: 'nộp bài, giao tài liệu', ex: 'Please hand in your essays by Friday.', viEx: 'Vui lòng nộp bài luận trước thứ Sáu.' },
  { pv: 'hand out', level: 'B1', type: 'Separable', meaning: 'phát ra (tài liệu, tờ rơi)', ex: 'The teacher handed out the worksheets.', viEx: 'Cô giáo phát phiếu bài tập cho cả lớp.' },
  { pv: 'look forward to', level: 'B1', type: 'Inseparable', meaning: 'mong đợi (+ V-ing)', ex: 'I look forward to hearing from you soon.', viEx: 'Tôi mong sớm nhận được tin từ bạn.' },
  { pv: 'look up', level: 'B1', type: 'Separable', meaning: 'tra cứu (từ điển, dữ liệu)', ex: 'Look up unfamiliar words in context first.', viEx: 'Hãy đoán nghĩa từ mới theo ngữ cảnh trước khi tra.' },
  { pv: 'make up', level: 'B1', type: 'Separable', meaning: 'bịa chuyện; làm hòa; trang điểm; chiếm', ex: 'They argued briefly and made up right away.', viEx: 'Họ tranh luận ngắn rồi làm hòa ngay.' },
  { pv: 'put off', level: 'B1', type: 'Separable', meaning: 'trì hoãn (= postpone)', ex: 'Never put off till tomorrow what you can do today.', viEx: 'Đừng trì hoãn sang ngày mai việc làm được hôm nay.' },
  { pv: 'run out of', level: 'B1', type: 'Inseparable', meaning: 'cạn kiệt, hết sạch', ex: 'We have run out of milk and eggs.', viEx: 'Chúng tôi hết sạch sữa và trứng rồi.' },
  { pv: 'set up', level: 'B1', type: 'Separable', meaning: 'thành lập, thiết lập (công ty, hệ thống)', ex: 'They set up an online learning hub.', viEx: 'Họ thành lập một trung tâm học trực tuyến.' },
  { pv: 'show up', level: 'B1', type: 'Intransitive', meaning: 'xuất hiện, đến mặt', ex: 'Half the guests failed to show up on time.', viEx: 'Một nửa khách đã không đến đúng giờ.' },
  { pv: 'turn down', level: 'B1', type: 'Separable', meaning: 'từ chối (lời mời/đề nghị); vặn nhỏ', ex: 'He turned down the job offer politely.', viEx: 'Anh ấy lịch sự từ chối lời mời làm việc.' },
  { pv: 'turn up', level: 'B1', type: 'Separable', meaning: 'xuất hiện; vặn to âm lượng', ex: 'Please turn up the volume slightly.', viEx: 'Vui lòng tăng âm lượng lên một chút.' },
  { pv: 'work out', level: 'B1', type: 'Separable', meaning: 'tập thể dục; tính toán / ổn thỏa', ex: 'Everything worked out well in the end.', viEx: 'Mọi chuyện cuối cùng đều ổn thỏa.' },

  // B2 — Upper Intermediate & Exam Staples
  { pv: 'account for', level: 'B2', type: 'Inseparable', meaning: 'giải thích cho; chiếm (tỉ lệ %)', ex: 'Students account for 60% of the users.', viEx: 'Học sinh chiếm 60% tổng số người dùng.' },
  { pv: 'break out', level: 'B2', type: 'Intransitive', meaning: 'bùng phát (dịch bệnh, cháy, chiến tranh)', ex: 'A fire broke out in the warehouse.', viEx: 'Một đám cháy bùng phát trong nhà kho.' },
  { pv: 'bring down', level: 'B2', type: 'Separable', meaning: 'giảm xuống (giá/chi phí); đánh đổ', ex: 'New factories helped bring down the price.', viEx: 'Nhà máy mới giúp kéo giảm giá thành.' },
  { pv: 'call off', level: 'B2', type: 'Separable', meaning: 'hủy bỏ (= cancel)', ex: 'They called off the match due to the storm.', viEx: 'Họ hủy trận đấu do cơn bão.' },
  { pv: 'come across', level: 'B2', type: 'Inseparable', meaning: 'tình cờ gặp/thấy (= run into)', ex: 'I came across an old photo in the attic.', viEx: 'Tôi tình cờ thấy bức ảnh cũ trên gác mái.' },
  { pv: 'come up with', level: 'B2', type: 'Inseparable', meaning: 'nghĩ ra, nảy ra (ý tưởng, giải pháp)', ex: 'She came up with a brilliant solution.', viEx: 'Cô ấy nảy ra một giải pháp xuất sắc.' },
  { pv: 'deal with', level: 'B2', type: 'Inseparable', meaning: 'giải quyết, đối phó, bàn về', ex: 'Chapter four deals with climate economics.', viEx: 'Chương bốn bàn về kinh tế học khí hậu.' },
  { pv: 'end up', level: 'B2', type: 'Intransitive', meaning: 'rốt cuộc rơi vào trạng thái/nơi nào (+ V-ing)', ex: 'We ended up staying at a cozy homestay.', viEx: 'Rốt cuộc chúng tôi lại ở một homestay ấm cúng.' },
  { pv: 'fall through', level: 'B2', type: 'Intransitive', meaning: 'đổ bể, thất bại (kế hoạch, giao dịch)', ex: 'Our travel plan fell through at the last minute.', viEx: 'Kế hoạch du lịch đổ bể vào phút chót.' },
  { pv: 'get over', level: 'B2', type: 'Inseparable', meaning: 'vượt qua (bệnh tật, cú sốc)', ex: 'It took him weeks to get over the flu.', viEx: 'Anh ấy mất nhiều tuần mới khỏi hẳn cơn cúm.' },
  { pv: 'give in', level: 'B2', type: 'Intransitive', meaning: 'nhượng bộ, đầu hàng', ex: 'Never give in when things get tough.', viEx: 'Đừng bao giờ nhượng bộ khi gặp khó khăn.' },
  { pv: 'keep up with', level: 'B2', type: 'Inseparable', meaning: 'theo kịp nhịp độ / cập nhật', ex: 'It is vital to keep up with AI research.', viEx: 'Cập nhật nghiên cứu AI là vô cùng quan trọng.' },
  { pv: 'let down', level: 'B2', type: 'Separable', meaning: 'làm ai thất vọng', ex: 'She promised never to let her team down.', viEx: 'Cô ấy hứa không bao giờ làm cả nhóm thất vọng.' },
  { pv: 'live up to', level: 'B2', type: 'Inseparable', meaning: 'đáp ứng đúng kỳ vọng', ex: 'The sequel lived up to everyone’s expectations.', viEx: 'Phần tiếp theo đáp ứng đúng kỳ vọng mọi người.' },
  { pv: 'look down on', level: 'B2', type: 'Inseparable', meaning: 'coi thường ≠ look up to (kính trọng)', ex: 'We should never look down on anyone.', viEx: 'Chúng ta không bao giờ nên coi thường ai.' },
  { pv: 'look into', level: 'B2', type: 'Inseparable', meaning: 'điều tra, xem xét kỹ (= investigate)', ex: 'The team is looking into the bug.', viEx: 'Đội kỹ thuật đang điều tra lỗi đó.' },
  { pv: 'pass away', level: 'B2', type: 'Intransitive', meaning: 'qua đời (trang trọng, nhẹ nhàng)', ex: 'The famous author passed away peacefully.', viEx: 'Nhà văn nổi tiếng qua đời bình yên.' },
  { pv: 'point out', level: 'B2', type: 'Separable', meaning: 'chỉ ra, nêu rõ', ex: 'The reviewer pointed out two minor typos.', viEx: 'Người thẩm định chỉ ra hai lỗi chính tả nhỏ.' },
  { pv: 'put up with', level: 'B2', type: 'Inseparable', meaning: 'chịu đựng (= tolerate)', ex: 'I cannot put up with this loud noise.', viEx: 'Tôi không thể chịu nổi tiếng ồn này.' },
  { pv: 'rule out', level: 'B2', type: 'Separable', meaning: 'loại trừ (khả năng, phương án)', ex: 'Doctors ruled out any serious infection.', viEx: 'Bác sĩ loại trừ khả năng nhiễm trùng nặng.' },
  { pv: 'set off / out', level: 'B2', type: 'Intransitive', meaning: 'khởi hành chuyến đi; kích hoạt', ex: 'We set off at sunrise to beat traffic.', viEx: 'Chúng tôi khởi hành lúc bình minh để tránh kẹt xe.' },
  { pv: 'stand out', level: 'B2', type: 'Intransitive', meaning: 'nổi bật vượt trội', ex: 'Her portfolio stood out among hundreds.', viEx: 'Hồ sơ của cô ấy nổi bật giữa hàng trăm ứng viên.' },
  { pv: 'take after', level: 'B2', type: 'Inseparable', meaning: 'giống ai đó (người thân)', ex: 'She really takes after her mother.', viEx: 'Cô ấy thực sự rất giống mẹ.' },
  { pv: 'take over', level: 'B2', type: 'Separable', meaning: 'tiếp quản, kiểm soát', ex: 'A new director took over the company.', viEx: 'Một giám đốc mới tiếp quản công ty.' },
  { pv: 'turn out', level: 'B2', type: 'Intransitive', meaning: 'hóa ra là; có mặt dự sự kiện', ex: 'It turned out to be much easier than expected.', viEx: 'Hóa ra việc đó dễ hơn nhiều so với dự tính.' },
  { pv: 'wear off', level: 'B2', type: 'Intransitive', meaning: 'dần phai tác dụng (thuốc, cảm giác)', ex: 'The painkiller wore off after four hours.', viEx: 'Thuốc giảm đau hết tác dụng sau 4 giờ.' },

  // C1–C2 — Academic & High-Band IELTS/CPE
  { pv: 'bring about', level: 'C1', type: 'Separable', meaning: 'gây ra, mang lại (sự biến đổi lớn)', ex: 'Technology has brought about huge changes.', viEx: 'Công nghệ đã mang lại những thay đổi to lớn.' },
  { pv: 'brush up on', level: 'C1', type: 'Inseparable', meaning: 'ôn lại cho thành thạo kỹ năng cũ', ex: 'I need to brush up on my French before Paris.', viEx: 'Tôi cần ôn lại tiếng Pháp trước khi đi Paris.' },
  { pv: 'clamp down on', level: 'C1', type: 'Inseparable', meaning: 'siết chặt, trấn áp (vi phạm)', ex: 'Regulators clamped down on spam calls.', viEx: 'Cơ quan quản lý siết chặt xử lý cuộc gọi rác.' },
  { pv: 'come down to', level: 'C1', type: 'Inseparable', meaning: 'quy chung lại là ở điểm mấu chốt', ex: 'Success ultimately comes down to daily habits.', viEx: 'Thành công rốt cuộc quy về thói quen hằng ngày.' },
  { pv: 'do away with', level: 'C1', type: 'Inseparable', meaning: 'loại bỏ, bãi bỏ (= abolish)', ex: 'Many schools did away with paper forms.', viEx: 'Nhiều trường học đã bãi bỏ biểu mẫu giấy.' },
  { pv: 'embark on', level: 'C1', type: 'Inseparable', meaning: 'bắt tay vào (hành trình, dự án lớn)', ex: 'They embarked on a three-year research project.', viEx: 'Họ bắt đầu một dự án nghiên cứu kéo dài 3 năm.' },
  { pv: 'iron out', level: 'C1', type: 'Separable', meaning: 'giải quyết triệt để vướng mắc nhỏ', ex: 'We met to iron out the remaining bugs.', viEx: 'Chúng tôi họp để xử lý dứt điểm các lỗi còn lại.' },
  { pv: 'make up for', level: 'C1', type: 'Inseparable', meaning: 'bù đắp cho (thiếu sót, thời gian)', ex: 'Hard work can make up for lack of experience.', viEx: 'Chăm chỉ có thể bù đắp cho việc thiếu kinh nghiệm.' },
  { pv: 'narrow down', level: 'C1', type: 'Separable', meaning: 'thu hẹp phạm vi lựa chọn', ex: 'We narrowed down the list to three finalists.', viEx: 'Chúng tôi thu hẹp danh sách còn 3 thí sinh chung kết.' },
  { pv: 'phase out', level: 'C1', type: 'Separable', meaning: 'loại bỏ dần theo lộ trình', ex: 'The city plans to phase out diesel buses.', viEx: 'Thành phố có kế hoạch loại bỏ dần xe buýt diesel.' },
  { pv: 'put forward', level: 'C1', type: 'Separable', meaning: 'đề xuất, trình bày (ý kiến, học thuyết)', ex: 'She put forward a compelling counterargument.', viEx: 'Cô ấy đưa ra một phản biện rất thuyết phục.' },
  { pv: 'resort to', level: 'C1', type: 'Inseparable', meaning: 'buộc phải dùng đến (biện pháp bất đắc dĩ)', ex: 'Do not resort to memorizing essays blindly.', viEx: 'Đừng dùng tới cách học vẹt bài luận mù quáng.' },
  { pv: 'stem from', level: 'C1', type: 'Inseparable', meaning: 'bắt nguồn từ (nguyên nhân sâu xa)', ex: 'Most misunderstandings stem from poor listening.', viEx: 'Đa phần hiểu lầm bắt nguồn từ việc nghe chưa kỹ.' },
  { pv: 'touch upon', level: 'C2', type: 'Inseparable', meaning: 'đề cập sơ qua đến vấn đề', ex: 'The keynote briefly touched upon AI ethics.', viEx: 'Bài phát biểu chính đề cập ngắn gọn tới đạo đức AI.' },
  { pv: 'zero in on', level: 'C2', type: 'Inseparable', meaning: 'tập trung cao độ vào mục tiêu', ex: 'Engineers zeroed in on the root cause.', viEx: 'Các kỹ sư tập trung tìm đúng nguyên nhân gốc rễ.' }
];
