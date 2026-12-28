/**
 * englishTheoryPart4.js — Bách Khoa Lý Thuyết Tiếng Anh 2026 Siêu Nâng Cao (Chuyên đề 15 → 16)
 * Cập nhật kiến thức học thuật chuẩn C1–C2, IELTS 8.5–9.0, Tiếng Anh Thời Đại AI & Khắc Phục Lỗi Người Việt.
 */

export const ENGLISH_THEORY_PART_4 = [
  {
    id: 'en_master_inversion_cleft_2026',
    order: 15,
    icon: '👑',
    levelRange: 'C1 → C2',
    tier: 'master',
    title: 'Đảo Ngữ Toàn Tập, Câu Chẻ & Nhấn Mạnh Cấp Độ Band 8.5–9.0 (2026)',
    subtitle: 'Negative Inversion, Cleft Sentences, Participle Clauses & Fronting Mastery',
    color: 'from-fuchsia-500 to-rose-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/50',
    summary:
      'Bộ vũ khí Grammatical Range Band 8.5–9.0 mới nhất: Đảo ngữ trạng từ phủ định (Not only / Never / Seldom / Little), Đảo ngữ điều kiện (Should / Were / Had), Câu chẻ It-Cleft & Wh-Cleft và Mệnh đề phân từ rút gọn chuẩn học thuật Cambridge.',
    topics: [
      {
        id: 'en26_negative_inversion',
        title: '15.1 Đảo Ngữ Phủ Định & Điều Kiện Không Dùng "If" (Band 8.5+)',
        level: 'C1 → C2',
        bilingualSummary:
          'EN: Fronting negative or restrictive adverbials triggers auxiliary-subject inversion for high-impact academic prose. | VI: Đưa trạng từ phủ định/giới hạn lên đầu câu bắt buộc đảo trợ động từ lên trước chủ ngữ — tạo lực nhấn mạnh sắc bén.',
        signalWords: ['Not only... but also', 'Seldom / Rarely', 'Little did', 'Under no circumstances', 'No sooner... than', 'Only after'],
        formulas: [
          'Phủ định lên đầu: [Never / Rarely / Seldom / Little / Nowhere] + Aux (do/did/have/can/should) + S + V',
          'Cặp ăn điểm: Not only + Aux + S + V, but S + also + V | No sooner + had + S + V3 + than + S + V2 | Hardly / Scarcely + had + S + V3 + when + S + V2',
          'Nhóm "Only..." (đảo ở MỆNH ĐỀ CHÍNH!): Only after + [S+V / N] + Aux + S + V | Only by + V-ing + Aux + S + V',
          'Đảo ngữ Điều kiện bỏ "If": Loại 1: Should + S + V0,... | Loại 2: Were + S + (to V0),... | Loại 3: Had + S + V3,...'
        ],
        details: [
          'Bẫy chết người của nhóm "Only after / Only when / Only if": KHÔNG đảo ở mệnh đề phụ ngay sau "Only when", mà chỉ đảo ở MỆNH ĐỀ CHÍNH phía sau!',
          'Dùng đúng 1–2 câu đảo ngữ tự nhiên trong bài IELTS Writing Task 2 đủ để nâng Grammatical Range lên Band 8.0–9.0 mà không gây cảm giác gượng ép.',
          'Đảo ngữ phủ định loại 3 ("Had governments acted earlier, the crisis would have been averted") ngắn gọn và sang trọng hơn nhiều so với "If governments had acted...".'
        ],
        comparisonTable: {
          title: 'So sánh Câu thường (B1) → Đảo ngữ Band 8.5–9.0',
          headers: ['Câu thường (B1–B2)', 'Đảo ngữ C1–C2 (Band 8.5+)', 'Công thức'],
          rows: [
            ['AI not only saves time, it also boosts accuracy.', 'Not only does AI save time, but it also boosts accuracy.', 'Not only + does + S + V0'],
            ['We realized the impact only after the trial ended.', 'Only after the trial ended did we realize the impact.', 'Only after + clause + did + S + V0'],
            ['If policymakers had invested earlier, costs would be lower.', 'Had policymakers invested earlier, costs would be lower.', 'Had + S + V3 (Loại 3 trộn)'],
            ['Students must never copy sources without citation.', 'Under no circumstances must students copy sources without citation.', 'Under no circumstances + Modal + S + V0']
          ]
        },
        examples: [
          { en: 'Not only does bilingual training sharpen memory, but it also strengthens executive control.', vi: 'Đảo ngữ chuẩn xác: Not only + does + S + V0, but + S + also + V' },
          { en: 'Had the municipality expanded rail transit a decade ago, congestion would have dropped sharply.', vi: 'Đảo ngữ điều kiện loại 3 bỏ "If": Had + S + V3' }
        ],
        memoryTip: '💡 Nhớ thần chú 3 chữ **O-N-H**: **O**nly by/after (đảo vế sau) · **N**ot only / **N**o sooner... than · **H**ad / **W**ere / **S**hould thay "If"!',
        trap: '⚠️ Sai phổ biến: "No sooner had he arrived when..." ❌ → BẮT BUỘC đi với **than** ("No sooner... than"); còn **Hardly / Scarcely** đi với **when** ✅!',
        quickCheck: {
          q: 'Viết lại bằng đảo ngữ: "We can solve urban gridlock only by upgrading public buses."',
          a: '"Only by upgrading public buses can we solve urban gridlock."',
          explain: 'Đưa "Only by + V-ing" lên đầu → đảo trợ động từ "can" lên trước chủ ngữ "we".'
        }
      },
      {
        id: 'en26_cleft_participle_flow',
        title: '15.2 Câu Chẻ (It-Cleft / Wh-Cleft) & Mệnh Đề Phân Từ Rút Gọn (Participle Clauses)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Cleft sentences spotlight exact information; participle clauses pack two ideas into one crisp, flowing sentence. | VI: Câu chẻ chiếu đèn spotlight vào đúng thành phần muốn nhấn mạnh; mệnh đề phân từ giúp câu súc tích như báo The Economist.',
        signalWords: ['It is... that', 'What matters most is', 'Having completed', 'Faced with', 'Driven by'],
        formulas: [
          'It-Cleft: It + is/was + [Thành phần cần nhấn mạnh] + that/who + [Phần còn lại]',
          'Wh-Cleft (Pseudo-cleft): What + S + V + is/was + [Nội dung nhấn mạnh / to V0 / that-clause]',
          'Phân từ Hiện tại (Chủ động): V-ing..., S + V | Hoàn thành chủ động: Having + V3..., S + V (xảy ra TRƯỚC)',
          'Phân từ Quá khứ (Bị động): V3/ed..., S + V (Faced with rising costs, firms adopted automation.)'
        ],
        details: [
          'QUY TẮC VÀNG CHỐNG "DANGLING PARTICIPLE" (Phân từ treo lơ lửng): Chủ ngữ đứng ngay sau dấu phẩy BẮT BUỘC phải là chủ thể thực hiện (hoặc chịu) hành động của cụm phân từ đứng trước!',
          'Ví dụ sai kinh điển: "Walking down the street, the trees looked tall." ❌ (Cây không biết đi bộ!) → "Walking down the street, I noticed how tall the trees were." ✅.'
        ],
        comparisonTable: {
          title: 'Ứng dụng Câu Chẻ & Phân Từ trong IELTS Speaking & Writing',
          headers: ['Kỹ thuật', 'Ví dụ chuẩn C1–C2', 'Tác dụng'],
          rows: [
            ['It-Cleft', 'It is consistent daily practice, rather than talent, that builds fluency.', 'Nhấn mạnh đối lập cực mạnh'],
            ['Wh-Cleft', 'What sets this platform apart is its real-time phonetic feedback.', 'Mở ý Speaking Part 2–3 tự nhiên'],
            ['Having + V3', 'Having analysed 2,000 samples, the researchers revised the model.', 'Thể hiện trình tự trước–sau súc tích'],
            ['V3 Bị động', 'Designed for young learners, the curriculum blends play with rigour.', 'Thay mệnh đề quan hệ bị động dài dòng']
          ]
        },
        examples: [
          { en: 'What truly accelerates language acquisition is active recall paired with immediate feedback.', vi: 'Wh-Cleft chuẩn tự nhiên cho bài thuyết trình & IELTS Speaking Band 8.5' },
          { en: 'Having mastered the 44 IPA sounds, learners decode unfamiliar words with confidence.', vi: 'Having + V3 nhấn mạnh hoàn tất trước khi hành động chính diễn ra' }
        ],
        memoryTip: '💡 Muốn câu văn "đắt" ngay lập tức trong Speaking/Writing: mở bằng **"What truly matters is..."** hoặc **"Driven by..., S + V"**!',
        trap: '⚠️ Kiểm tra ngay chủ ngữ sau dấu phẩy của mệnh đề V-ing / V3 — nếu chủ ngữ đó KHÔNG làm được hành động ấy là dính lỗi Dangling Modifier mất điểm nặng!',
        quickCheck: {
          q: 'Sửa lỗi Dangling Participle: "Exhausted after the exam, the bus ride felt endless."',
          a: '"Exhausted after the exam, I felt the bus ride was endless."',
          explain: 'Người ("I") mới là người kiệt sức ("Exhausted"), không phải "the bus ride"!'
        }
      }
    ]
  },
  {
    id: 'en_modern_2026_ai_workplace_vi_fixes',
    order: 16,
    icon: '🚀',
    levelRange: 'B1 → C2',
    tier: 'master',
    title: 'Tiếng Anh Thực Chiến 2026: Công Sở AI Toàn Cầu & Sửa Tận Gốc 12 Lỗi Người Việt',
    subtitle: '2026 Global Communication, Diplomatic Softening & Vietnamese-to-English Diagnostics',
    color: 'from-cyan-500 to-indigo-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    summary:
      'Cập nhật trọn bộ ngôn ngữ giao tiếp học thuật & công sở hiện đại 2026 (họp quốc tế, phản biện lịch sự, viết báo cáo ngắn gọn) và giải phẫu 12 lỗi dịch từng chữ (Chinglish/Vietlish) khiến người Việt hay mất điểm oan.',
    topics: [
      {
        id: 'en26_vietlish_12_fixes',
        title: '16.1 Giải Phẫu & Sửa Tận Gốc 12 Lỗi Kinh Điển Của Người Việt (Vietlish → Native)',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: Eliminating direct Vietnamese-to-English literal translations transforms broken sentences into crisp native speech. | VI: Loại bỏ thói quen dịch từng chữ tiếng Việt giúp câu tiếng Anh tự nhiên tức thì và tăng 1.5–2.0 Band điểm.',
        signalWords: ['very like ❌', 'depend on', 'make a decision', 'according to me ❌', 'although... but ❌', 'open the light ❌'],
        formulas: [
          'CẤM KÉP LIÊN TỪ: Although... but ❌ → bỏ "but"! | Because... so ❌ → bỏ "so"!',
          'Động từ + giới từ đúng chuẩn: discuss about ❌ → discuss + N | marry with ❌ → marry + sb | explain me ❌ → explain to me',
          'Tránh dịch sát: "open/close the light" ❌ → turn on / turn off the light ✅ | "according to me" ❌ → in my view / from my perspective ✅',
          'Danh từ KHÔNG đếm được hay bị thêm -s sai: advices ❌, informations ❌, knowledges ❌, equipments ❌, homeworks ❌ → dùng "a piece of..." hoặc số ít!'
        ],
        details: [
          'Người Việt hay nói "I very like English" ❌ vì "rất thích" — nhưng "very" chỉ bổ nghĩa cho Tính từ/Trạng từ, KHÔNG đứng trước Động từ! Sửa: "I really like / thoroughly enjoy English" ✅.',
          'Tránh "There have many students" ❌ (dịch từ "có nhiều") → BẮT BUỘC dùng "There are many students" ✅.',
          'Khi nói tuổi / thời tiết / tính từ: tiếng Việt không có "to be" ("Tôi 10 tuổi", "Hôm nay nóng"), nhưng tiếng Anh BẮT BUỘC phải có động từ "be" ("I am ten", "It is hot today").'
        ],
        comparisonTable: {
          title: 'Bảng sửa 8 lỗi Vietlish phổ biến nhất mọi kỳ thi',
          headers: ['Lỗi người Việt hay mắc ❌', 'Cách nói chuẩn Bản xứ ✅', 'Lý do ngữ pháp'],
          rows: [
            ['Although it rained, but we went.', 'Although it rained, we went.', 'Không dùng 2 liên từ tương phản cùng câu'],
            ['I very like learning Chinese.', 'I really enjoy learning Chinese.', '"very" không bổ nghĩa trực tiếp động từ'],
            ['Please give me some advices.', 'Please give me some advice.', '"advice" là danh từ không đếm được'],
            ['We discussed about the plan.', 'We discussed the plan.', '"discuss" là ngoại động từ, không dùng "about"'],
            ['According to me, AI is useful.', 'In my view, AI is useful.', '"According to" chỉ trích dẫn nguồn khác, không dùng "me"'],
            ['Open the fan / Close the TV.', 'Turn on the fan / Turn off the TV.', 'Thiết bị điện dùng turn on / switch off'],
            ['There have 30 students here.', 'There are 30 students here.', 'Cấu trúc tồn tại dùng There is / There are'],
            ['He is good in speaking.', 'He is good at speaking.', 'Collocation chuẩn: good at + V-ing']
          ]
        },
        examples: [
          { en: 'In my view, regular feedback is far more effective than rote memorization.', vi: 'Dùng "In my view" thay cho "According to me" ❌' },
          { en: 'We discussed the rollout schedule and reached a consensus within twenty minutes.', vi: 'Dùng "discuss + N" & collocation chuẩn "reach a consensus"' }
        ],
        memoryTip: '💡 Trước khi nộp bài viết, quét nhanh 4 "công tắc lỗi Việt": **Although/Because kép · very + V · advices/informations · There have**!',
        trap: '⚠️ "Suggest someone to do" ❌ → BẮT BUỘC là **"suggest + V-ing"** hoặc **"suggest that + S + (should) V0"** ✅!',
        quickCheck: {
          q: 'Tìm và sửa 2 lỗi trong câu: "Because she very wanted to pass, so she studied hard."',
          a: '"Because she really wanted to pass, she studied hard."',
          explain: 'Bỏ "so" (không dùng kép Because... so) và đổi "very wanted" → "really wanted".'
        }
      },
      {
        id: 'en26_diplomatic_global_comm',
        title: '16.2 Tiếng Anh Công Sở, Học Thuật & Ngoại Giao Hiện Đại (Diplomatic Softening)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Diplomatic language turns blunt disagreements into persuasive, collaborative leadership communication. | VI: Ngôn ngữ ngoại giao tinh tế biến câu phản biện gay gắt thành đề xuất thuyết phục chuẩn doanh nghiệp quốc tế 2026.',
        signalWords: ['Would you mind', 'I see your point, however', 'Might we consider', 'To clarify', 'Moving forward', 'Actionable'],
        formulas: [
          'Phản biện lịch sự: I see your point; however, have we considered...? | That’s a valid concern, though from another angle...',
          'Đề xuất mềm (Softening): Rather than..., it might be worth + V-ing | Would it be feasible to...?',
          'Chốt hành động họp & Email: Just to recap our key takeaways... | Could we align on next steps by Friday? | Please let me know if any adjustments are needed.'
        ],
        details: [
          'Trong môi trường quốc tế, nói thẳng "You are wrong" hoặc "Send me the file now" bị xem là thô lỗ. Dùng kỹ thuật **Softening** (Modal could/might + câu hỏi mở + ghi nhận trước rồi mới phản biện) tạo thiện cảm vượt trội.',
          'Kết hợp thì Tiếp diễn quá khứ lịch sự: "I was wondering if you could share the slides?" lịch sự hơn gấp đôi so với "Can you send me the slides?".'
        ],
        comparisonTable: {
          title: 'Chuyển đổi Giao tiếp Thô → Ngoại Giao Chuyên Nghiệp C1–C2',
          headers: ['Cách nói thô / trực diện', 'Cách nói Ngoại giao chuẩn Quốc tế ✅'],
          rows: [
            ['You are wrong about this.', 'I see where you’re coming from, though the data suggests a slightly different picture.'],
            ['Send me the report today.', 'Would it be possible to share the report by end of day?'],
            ['I don’t understand what you mean.', 'Could you walk me through that point in a bit more detail?'],
            ['That idea won’t work.', 'I’m slightly concerned about the timeline—might we explore a phased rollout?']
          ]
        },
        examples: [
          { en: 'I was wondering if we might pilot this curriculum with one cohort before scaling nationwide.', vi: 'Kỹ thuật softening 2 lớp (I was wondering + might) cực chuyên nghiệp' },
          { en: 'Just to recap our key takeaways, we will finalize the bilingual rubric by Thursday afternoon.', vi: 'Chốt cuộc họp súc tích, rõ trách nhiệm & mốc thời gian' }
        ],
        memoryTip: '💡 Công thức phản biện 3 bước **A-B-C**: **A**cknowledge (Ghi nhận) → **B**ridge (though / however) → **C**onstructive option (Đề xuất giải pháp)!',
        trap: '⚠️ Tránh nói "Please reply ASAP!" với đối tác/giáo sư — đổi thành "I would greatly appreciate your reply at your earliest convenience" ✅.',
        quickCheck: {
          q: 'Chuyển câu "Send me your homework now" sang cách nói lịch sự chuẩn C1:',
          a: '"Could you please submit your homework at your earliest convenience?" / "I was wondering if you could send over your homework today?"',
          explain: 'Dùng modal "Could" hoặc "I was wondering if..." để tạo sắc thái tôn trọng và hợp tác.'
        }
      }
    ]
  }
];
