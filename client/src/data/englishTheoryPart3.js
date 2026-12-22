/**
 * englishTheoryPart3.js — Bách Khoa Lý Thuyết Tiếng Anh Siêu Chi Tiết (Phần 3: Chuyên đề 11 → 14)
 * & Ngân hàng 36 câu trắc nghiệm lý thuyết phân tầng A1 → C2 bao phủ trọn vẹn 14 chuyên đề.
 */

export const ENGLISH_THEORY_PART_3 = [
  {
    id: 'academic_ielts_writing',
    order: 11,
    icon: '🎓',
    levelRange: 'B2 → C2',
    tier: 'advanced',
    title: 'Học Thuật IELTS 7.5–9.0: Nominalization, Hedging, Paraphrase & 36 Gốc Từ',
    subtitle: 'Academic Register, Hedging, 5-Layer Paraphrasing & Latin–Greek Morphology',
    color: 'from-amber-500 to-rose-600',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    summary:
      'Nâng cấp câu văn từ khẩu ngữ B1 lên học thuật C1–C2 với 4 trụ cột: Danh từ hóa (Nominalization), Hedging khách quan, Paraphrasing 5 tầng giữ chuẩn collocation và 36 gốc từ Latin–Hy Lạp mở khóa hàng nghìn thuật ngữ IELTS/TOEFL/SAT.',
    topics: [
      {
        id: 'acad_nominalization',
        title: '11.1 Danh Từ Hóa (Nominalization) & Hedging Chuẩn Band 8.0–9.0',
        level: 'C1 → C2',
        bilingualSummary:
          'EN: Nominalization packs actions into dense noun phrases, while hedging prevents overgeneralization. | VI: Danh từ hóa làm câu học thuật cô đọng, khách quan; Hedging giảm mức độ khẳng định tuyệt đối theo chuẩn nghiên cứu.',
        signalWords: ['expansion', 'decline', 'consolidation', 'appears to', 'tends to', 'to a certain extent'],
        formulas: [
          'Động từ → Danh từ: fail → failure | investigate → investigation | expand rapidly → rapid expansion | decline sharply → sharp decline | adopt → adoption',
          'Tính từ → Danh từ: reliable → reliability | transparent → transparency | complex → complexity | aware → awareness | scarce → scarcity',
          'Hedging (Thận trọng khoa học): It appears/seems that... | ...tends to suggest... | ...is widely regarded as... | To a certain extent,... | A notable proportion of...',
          'Bị động khách quan: It is commonly acknowledged that... | Empirical evidence indicates that...'
        ],
        details: [
          'Văn nói dùng đại từ ngôi thứ nhất + động từ ("I think people should recycle more because..."). Văn viết IELTS Band 8.0+ ưu tiên cụm danh từ hóa ("Greater emphasis on recycling is vital for...").',
          'Tránh khẳng định tuyệt đối ("All children hate exams", "Technology always helps"). Dùng Hedging đúng chỗ thể hiện tư duy phản biện học thuật (Critical Thinking).',
          'Nguyên tắc cân bằng: Tối đa 1–2 cụm danh từ hóa mỗi câu. Quá dày ("the implementation of the optimization of the utilization...") sẽ biến câu thành "bureaucratic clutter" khó đọc!'
        ],
        comparisonTable: {
          title: 'Biến đổi Khẩu ngữ B1 → Học thuật C1–C2',
          headers: ['Khẩu ngữ (B1)', 'Học thuật (C1–C2)', 'Kỹ thuật áp dụng'],
          rows: [
            ['People use cars too much', 'Excessive reliance on private vehicles', 'Nominalization (rely → reliance)'],
            ['All students fail without sleep', 'Sleep-deprived students tend to underperform', 'Hedging (tend to)'],
            ['Because pollution grew fast', 'Owing to the rapid escalation of pollution', 'Noun phrase + Owing to'],
            ['We proved it works', 'The findings appear to substantiate the claim', 'Objective subject + appear to']
          ]
        },
        examples: [
          { en: 'The rapid expansion of renewable energy has led to a measurable decline in carbon emissions.', vi: 'expand rapidly → rapid expansion; decline measurably → measurable decline' },
          { en: 'These findings appear to substantiate the hypothesis regarding sleep and memory consolidation.', vi: 'Hedging (appear to) + động từ C2 (substantiate) + danh từ hóa (consolidation)' }
        ],
        memoryTip: '💡 Công thức biến nhanh: **V + Adv → Adj + N** ("grow rapidly" → "rapid growth"; "improve steadily" → "steady improvement")!',
        trap: '⚠️ Đừng lạm dụng Hedging kép làm câu yếu ớt ("It seems likely that perhaps it might possibly suggest...") — chỉ chọn 1 lớp hedging chuẩn mỗi mệnh đề!',
        quickCheck: {
          q: 'Danh từ hóa câu: "Cities are expanding rapidly, so green spaces disappear."',
          a: '"The rapid expansion of cities leads to the disappearance of green spaces."',
          explain: 'expanding rapidly → rapid expansion; disappear → disappearance.'
        }
      },
      {
        id: 'acad_paraphrasing_cohesion',
        title: '11.2 Paraphrasing 5 Tầng & Cơ Chế Mạch Lạc (Cohesion & Reference)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Great paraphrasing combines structural transformation, word-class shifts, and precise collocations — not blind thesaurus swaps. | VI: Paraphrase đỉnh cao phối hợp 5 kỹ thuật ngữ pháp & đồng tham chiếu, tuyệt đối không tra đồng nghĩa bừa bãi.',
        signalWords: ['synonym nuance', 'voice shift', 'word class', 'the former / the latter', 'such a phenomenon', 'albeit'],
        formulas: [
          '5 Kỹ thuật Paraphrase: (1) Đồng nghĩa ĐÚNG sắc thái/collocation | (2) Đổi từ loại (V↔N↔Adj) | (3) Chủ động ↔ Bị động | (4) Đổi cấu trúc liên kết (because → due to / stem from) | (5) Đảo góc nhìn nguyên nhân–hệ quả',
          'Liên kết C1: Furthermore / Moreover (bổ sung) | Conversely / Nevertheless (đối lập) | Consequently / Hence / Thereby (hệ quả) | Albeit (+ Adj/N ngắn, KHÔNG + S+V!)',
          'Đồng tham chiếu (Reference): this phenomenon, such an approach, the aforementioned issue, the former (cái nêu trước) / the latter (cái nêu sau)'
        ],
        details: [
          'Tuyệt đối tránh "Thesaurus Abuse": "big city" → "major metropolis" ✅, nhưng cấm "big brother" → "colossal brother" ❌; "heavy rain" → "torrential rain" ✅, cấm "weighty rain" ❌!',
          'Dùng "the former / the latter" chỉ khi ngay trước đó liệt kê ĐÚNG 2 đối tượng (nếu 3+ đối tượng thì dễ mơ hồ!).',
          'Theme–Rheme Progression: Đặt thông tin CŨ (đã nhắc ở câu trước) ở đầu câu sau và thông tin MỚI ở cuối câu sau để đoạn văn trôi chảy mượt mà tự nhiên.'
        ],
        comparisonTable: {
          title: '5 tầng biến đổi cùng một câu IELTS Task 2',
          headers: ['Tầng', 'Biến thể câu'],
          rows: [
            ['Câu gốc', 'Governments should invest more in public transport to reduce traffic congestion.'],
            ['1. Collocation', 'Authorities ought to allocate greater funding to mass transit to ease gridlock.'],
            ['2. Bị động', 'Greater funding should be allocated to public transit by governments.'],
            ['3. Danh từ hóa', 'Increased investment in mass transit is vital for the alleviation of traffic congestion.'],
            ['4. Đảo góc nhìn', 'Mitigating urban gridlock requires substantial state expenditure on public transport.']
          ]
        },
        examples: [
          { en: 'Albeit challenging at first, mastering Latin roots accelerates reading comprehension dramatically.', vi: '"Albeit" đi với tính từ/cụm danh từ, KHÔNG đi trực tiếp với S+V' },
          { en: 'Electric buses and cycling lanes both help; the former cuts fumes, while the latter promotes fitness.', vi: 'the former (xe buýt điện) vs the latter (làn xe đạp)' }
        ],
        memoryTip: '💡 Paraphrase 1 câu = đổi **tối thiểu 2 yếu tố** (từ vựng + cấu trúc ngữ pháp) để khác rõ ràng mà vẫn giữ nguyên 100% nghĩa gốc!',
        trap: '⚠️ "Albeit it was difficult" ❌ (sai ngữ pháp vì albeit không mở mệnh đề S+V!) → "Albeit difficult" hoặc "Although it was difficult" ✅.',
        quickCheck: {
          q: 'Trong câu "Reading and listening boost fluency; the latter sharpens ear training", "the latter" chỉ gì?',
          a: 'listening (cái được nêu sau trong cặp 2 đối tượng).',
          explain: '"the former" = cái đầu tiên (reading); "the latter" = cái thứ hai (listening).'
        }
      },
      {
        id: 'acad_roots_latin_greek',
        title: '11.3 36 Gốc Từ & Phụ Tố Latin–Hy Lạp Mở Khóa 3,000+ Từ Học Thuật',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Decoding Greek/Latin prefixes, roots, and suffixes unlocks unfamiliar SAT/IELTS/TOEFL vocabulary instantly. | VI: Bóc tách Tiền tố + Gốc từ + Hậu tố Latin/Hy Lạp giúp suy luận nhanh nghĩa của hơn 3.000 từ học thuật mới.',
        signalWords: ['chrono-', 'bio-', 'spect', 'struct', 'port', 'dict', 'scrib/script', 'phon', 'therm', 'hydro'],
        formulas: [
          'Nhóm Khoa học – Tự nhiên (Hy Lạp): bio (sự sống) | geo (Trái Đất) | astro (sao) | photo (ánh sáng) | hydro (nước) | thermo (nhiệt) | chrono (thời gian) | morph (hình dạng) | psych (tâm lý) | path (cảm giác/bệnh) | micro (nhỏ) | macro (lớn)',
          'Nhóm Hành động – Tư duy (Latin): spect (nhìn) | struct (xây) | port (mang) | dict (nói) | scrib/script (viết) | duc/duct (dẫn) | tract (kéo) | rupt (phá vỡ) | vid/vis (thấy) | aud (nghe) | voc (gọi/giọng) | cred (tin tưởng)',
          'Nhóm Tiền tố vị trí / số lượng: mono/uni (1) | bi/di (2) | tri (3) | multi/poly (nhiều) | sub/hypo (dưới) | super/hyper (trên/vượt) | inter (giữa) | intra (bên trong) | trans (xuyên qua) | pre/ante (trước) | post (sau) | circum (quanh)',
          'Quy tắc đồng hóa phụ âm tiền tố phủ định: in- + p/b/m → im- (impossible); in- + l → il- (illegal); in- + r → ir- (irregular); con- + p/b/m → com- (combine)'
        ],
        details: [
          'Nhìn 1 gốc suy ra cả "họ từ": Gốc **spect** (nhìn) → inspect (nhìn vào = thanh tra), respect (nhìn lại = tôn trọng), perspective (nhìn xuyên = góc nhìn), spectator (khán giả), retrospect (nhìn về quá khứ), spectacle (cảnh tượng).',
          'Gốc **port** (mang) → transport (mang xuyên qua), export (mang ra), import (mang vào), portable (mang được = xách tay), support (nâng đỡ từ dưới), portfolio (hồ sơ mang theo).',
          'Gốc **chrono** (thời gian) → chronological (theo thứ tự thời gian), synchronize (đồng bộ cùng lúc), chronic (mãn tính lâu năm), chronicle (biên niên sử).',
          'Gốc **duc / duct** (dẫn dắt) → educate (dẫn ra tri thức), conduct (dẫn dắt/tiến hành), produce (dẫn ra trước), reduce (kéo lùi), deduce (suy diễn).'
        ],
        comparisonTable: {
          title: 'Bảng bóc tách hình thái học (Morphology Decoder)',
          headers: ['Từ học thuật', 'Phân tích tiền tố + gốc + hậu tố', 'Nghĩa tổng hợp'],
          rows: [
            ['contradict', 'contra- (ngược) + dict (nói)', 'nói ngược lại, mâu thuẫn'],
            ['infrastructure', 'infra- (bên dưới) + struct (xây) + -ure', 'cơ sở hạ tầng'],
            ['synchronize', 'syn- (cùng) + chron (thời gian) + -ize', 'đồng bộ hóa thời gian'],
            ['beneficial', 'bene- (tốt) + fic (làm) + -ial', 'có lợi, mang lại điều tốt'],
            ['manuscript', 'manu (bàn tay) + script (viết)', 'bản thảo viết tay']
          ]
        },
        examples: [
          { en: 'Inter + nation + al = international; Trans + port + ation = transportation.', vi: 'Bóc tách gốc giúp nhớ nghĩa và viết đúng chính tả dài' },
          { en: 'Her chronological timeline synchronized both empirical and historical records.', vi: 'chrono- (thời gian) + syn- (cùng nhau)' }
        ],
        memoryTip: '💡 Gặp từ dài >10 chữ cái trong bài đọc IELTS: **che tiền tố & hậu tố** → chỉ cần nhận ra gốc ở giữa là đoán trúng tới 80% nghĩa!',
        trap: '⚠️ "in-" nghĩa phủ định (inactive) nhưng ở **một số động từ** lại nghĩa "vào bên trong": "inflammable" = RẤT DỄ CHÁY (đồng nghĩa flammable, KHÔNG phải không cháy — không cháy là "non-flammable"!)!',
        quickCheck: {
          q: 'Đoán nghĩa từ "circumspect" dựa vào circum- (xung quanh) + spect (nhìn):',
          a: 'Thận trọng, dè dặt (nhìn kỹ xung quanh trước khi hành động).',
          explain: 'Ghép nghĩa gốc Latin: nhìn bao quát mọi phía → cẩn trọng.'
        }
      }
    ]
  },
  {
    id: 'academic_punctuation_traps',
    order: 12,
    icon: '🧭',
    levelRange: 'A2 → C2',
    tier: 'advanced',
    title: 'Dấu Câu Học Thuật Toàn Tập & Vá Dứt Điểm 12 Lỗi Người Việt (L1 Traps)',
    subtitle: 'Semicolons, Colons, Em-Dashes, Apostrophes, Comma Splices & L1 Fixes',
    color: 'from-fuchsia-500 to-cyan-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-200 border-fuchsia-400/45',
    summary:
      'Làm chủ toàn bộ dấu câu chuẩn quốc tế (chấm phẩy, hai chấm, gạch ngang dài em-dash, gạch nối hyphen, Oxford comma, nháy đơn sở hữu) và triệt tiêu trọn vẹn 12 lỗi dịch ngược kinh điển từ tiếng Việt sang tiếng Anh.',
    topics: [
      {
        id: 'acad_punctuation',
        title: '12.1 Dấu Câu Học Thuật: ;  :  —  -  \'  Oxford Comma & Lỗi Comma Splice',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Punctuation governs syntax boundaries — preventing comma splices and sharpening Band 8.5+ readability. | VI: Dấu câu quyết định độ chính xác ngữ pháp, giúp tránh lỗi Comma Splice/Run-on và nâng tầm bài viết IELTS/TOEFL.',
        signalWords: ['; (semicolon)', ': (colon)', '— (em-dash)', '- (hyphen)', 'Oxford comma', 'comma splice'],
        formulas: [
          'Chấm phẩy (;): Nối 2 mệnh đề độc lập liên quan chặt chẽ HOẶC đứng trước trạng từ liên kết (; however, | ; therefore, | ; consequently,)',
          'Hai chấm (:): Đặt SAU mệnh đề hoàn chỉnh để mở danh sách, định nghĩa, giải thích hoặc kết luận đắt giá',
          'Em-dash (—): Chêm giải thích nhấn mạnh hơn dấu phẩy/ngoặc đơn ("One habit changed everything — daily reading.")',
          'Hyphen (-): Ghép tính từ kép đứng TRƯỚC danh từ (a five-year-old boy, well-documented research); BỎ gạch nối khi đứng SAU động từ ("The research is well documented.")',
          'Comma Splice SAI: "It rained, we stayed home." → 4 cách SỬA: (1) dấu chấm (.); (2) chấm phẩy (;); (3) phẩy + FANBOYS (", so"); (4) liên từ phụ thuộc ("Since it rained, we stayed home.")'
        ],
        details: [
          'Oxford Comma (dấu phẩy trước "and" cuối danh sách 3+ mục): "apples, bananas, and cherries" — giúp xóa hoàn toàn hiểu nhầm trong văn bản học thuật và báo chí.',
          'Quy tắc Dấu nháy đơn (\'): "it\'s" (= it is/has) ≠ "its" (của nó); "who\'s" (= who is) ≠ "whose" (của ai); "you\'re" ≠ "your"; "they\'re" ≠ "their". Không dùng dấu nháy đơn cho năm số nhiều ("the 1990s" ✅, "the 1990\'s" ❌)!',
          'Chú ý dấu hai chấm (:): Không đặt dấu hai chấm ngay sau động từ/giới từ ("The winners are: Ann, Bob" ❌ → "The winners are Ann and Bob" hoặc "There are two winners: Ann and Bob" ✅).'
        ],
        comparisonTable: {
          title: 'Bảng phân biệt 4 dấu câu học thuật hay dùng nhất',
          headers: ['Dấu', 'Chức năng chuẩn', 'Ví dụ đúng'],
          rows: [
            ['; (Semicolon)', 'Nối 2 S+V độc lập / trước however', 'The test was hard; however, everyone passed.'],
            [': (Colon)', 'Mở danh sách/giải thích sau câu đủ', 'We need three skills: focus, patience, and logic.'],
            ['— (Em-dash)', 'Chêm thông tin nhấn mạnh đột phá', 'Only one factor mattered — consistency.'],
            ['- (Hyphen)', 'Tính từ ghép TRƯỚC danh từ', 'a state-of-the-art learning platform']
          ]
        },
        examples: [
          { en: 'The data was conclusive; consequently, the policy was revised immediately.', vi: 'Chấm phẩy + trạng từ liên kết + dấu phẩy — chuẩn Band 8.5' },
          { en: 'In the 1990s, a five-year-old student’s project won top honors.', vi: '1990s (không nháy đơn), five-year-old (có gạch nối trước N), student’s (sở hữu)' }
        ],
        memoryTip: '💡 Mẹo test Semicolon (;): Nếu thay (;) bằng dấu CHẤM (.) mà cả 2 bên vẫn là câu hoàn chỉnh → bạn đang dùng ĐÚNG!',
        trap: '⚠️ "However" KHÔNG phải liên từ FANBOYS — câu "...simple, however, the result..." là lỗi Comma Splice mất điểm thẳng tay!',
        quickCheck: {
          q: 'Sửa 2 lỗi dấu câu: "She loves coding, however, her well-known blog started in the 2020\'s."',
          a: '"She loves coding; however, her well-known blog started in the 2020s."',
          explain: 'Trước "however" cần dấu chấm phẩy (;) hoặc dấu chấm (.); thập niên số nhiều viết "2020s" không nháy đơn.'
        }
      },
      {
        id: 'acad_vi_l1_traps',
        title: '12.2 Vá Trọn Bộ 12 Lỗi Kinh Điển Do Dịch Ngược Tiếng Việt (L1 Interference)',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Vietnamese learners share 12 predictable L1-transfer errors — fixing them instantly elevates accuracy across speaking and writing. | VI: Mười hai lỗi dưới đây chiếm hơn 70% lỗi sai ngữ pháp của người Việt khi nói và viết tiếng Anh.',
        signalWords: ['although...but', 'because...so', 'I am agree', 'open the light', 'suggest sb to V', 'discuss about'],
        formulas: [
          '1. "Although... but..." → BỎ "but"!  |  2. "Because... so..." → BỎ "so"!',
          '3. "Very like..." → SAI! Viết "really like / like ... very much"  |  4. "I am agree" → SAI! "I agree" (agree là động từ thường!)',
          '5. "Open/Close the light" → "Turn on / Turn off the light"  |  6. "Informations / furnitures / advices" → KHÔNG thêm -s (uncountable!)',
          '7. "Discuss about / marry with / emphasize on / mention about" → BỎ giới từ thừa: discuss / marry / emphasize / mention + O',
          '8. "Have a book on the desk" (tồn tại) → "There is a book on the desk" (chỉ dùng "have" cho sở hữu!)',
          '9. "Suggest someone to do" → "Suggest doing" HOẶC "Suggest (that) someone (should) do"',
          '10. "Go to home / Go to abroad / Come to here" → BỎ "to"! ("go home / go abroad / come here" — vì là trạng từ chỉ hướng)',
          '11. Bỏ quên "to be" trước tính từ ("I very tired" ❌ → "I am very tired" ✅) & quên chia số ít với everyone/everybody/each',
          '12. Quên phát âm phụ âm cuối (-s/-ed/-t/-k/-p/-f) và đánh dấu sai "more better / the most cheapest" (so sánh kép thừa!)'
        ],
        details: [
          'Tại sao người Việt hay mắc #1 & #2? Vì tiếng Việt luôn dùng theo cặp "Tuy... nhưng...", "Vì... nên...". Tiếng Anh CHỈ giữ 1 trong 2 liên từ trong cùng 1 câu!',
          'Tại sao hay mắc #4 & #11? Vì tiếng Việt nói "tôi đồng ý", "tôi rất mệt" không có hệ động từ "to be" — nên khi dịch ngược học sinh dễ gắn thừa "am" trước động từ ("I am agree") hoặc thiếu "am" trước tính từ ("I happy").',
          'Cặp từ dễ nhầm theo nghĩa Việt: "borrow" (mượn từ ai: borrow a book FROM him) vs "lend" (cho mượn: lend a book TO him); "listen" (+ to, chủ ý) vs "hear" (nghe thấy tự nhiên); "say" vs "tell"; "make" (tạo ra) vs "do" (làm việc/hoạt động).',
          'Chú ý cấu trúc "too... to..." không lặp tân ngữ thừa: "This box is too heavy to lift it" ❌ → "too heavy to lift" ✅!'
        ],
        comparisonTable: {
          title: 'Bảng sửa nhanh 12 lỗi L1 Tiếng Việt → Tiếng Anh chuẩn',
          headers: ['Lỗi kiểu Việt ❌', 'Chuẩn bản xứ ✅', 'Nguyên nhân'],
          rows: [
            ['Although it rained, but we went.', 'Although it rained, we went.', 'Dư liên từ "but"'],
            ['I am very agree with you.', 'I strongly agree with you.', 'agree là động từ thường'],
            ['Everyone are ready.', 'Everyone is ready.', 'Đại từ bất định → số ít'],
            ['Please open the air conditioner.', 'Please turn on the air conditioner.', 'Collocation thiết bị điện'],
            ['She suggested me to rest.', 'She suggested (that) I rest.', 'Cấm suggest + O + to V'],
            ['He went to home early.', 'He went home early.', 'home là trạng từ hướng']
          ]
        },
        examples: [
          { en: 'Although it was demanding, I strongly agreed with the team and went home smiling.', vi: 'Sửa cùng lúc 3 bẫy: bỏ "but", bỏ "am" trước agree, bỏ "to" trước home' },
          { en: 'There is useful information on the desk, so please turn on the lamp.', vi: 'There is + uncountable (information) + turn on the lamp' }
        ],
        memoryTip: '💡 Check-list 10 giây sau khi viết xong: Quét **"although/but", "because/so", "am + V", "discuss about", "informations", "suggest to"**!',
        trap: '⚠️ "More easy / more better / most biggest" là lỗi lặp bậc so sánh. Và tuyệt đối KHÔNG dịch "đi đâu" có "home/here/there/abroad/upstairs/downstairs" kèm giới từ "to"!',
        quickCheck: {
          q: 'Tìm và sửa TẤT CẢ lỗi: "Because I was busy, so I forgot to discuss about the advices and went to home."',
          a: '"Because I was busy, I forgot to discuss the advice and went home."',
          explain: '4 lỗi: dư "so", dư "about", "advice" không đếm được (không -s), dư "to" trước "home".'
        }
      }
    ]
  },
  {
    id: 'sentence_types_syntax',
    order: 13,
    icon: '🏗️',
    levelRange: 'A1 → C2',
    tier: 'basic',
    title: 'Kiến Trúc Câu: 5 Mẫu Câu Cốt Lõi, 4 Loại Câu & Hệ Thống Câu Hỏi',
    subtitle: '5 Basic Sentence Patterns, 4 Sentence Structures, All Questions & Emphasis',
    color: 'from-blue-500 to-cyan-500',
    badgeClass: 'bg-blue-500/20 text-blue-200 border-blue-400/40',
    summary:
      'Xây nền tư duy cú pháp vững chắc từ gốc: 5 mẫu câu nền tảng (S-V đến S-V-O-OC), phân loại 4 cấu trúc câu (Simple / Compound / Complex / Compound-Complex), toàn bộ 6 dạng câu hỏi & câu nhấn mạnh/cảm thán (do/does/did, What/How).',
    topics: [
      {
        id: 'five_sentence_patterns',
        title: '13.1 5 Mẫu Câu Cốt Lõi (S-V, S-V-O, S-V-C, S-V-IO-DO, S-V-O-OC) & 4 Loại Câu',
        level: 'A1 → B2',
        bilingualSummary:
          'EN: Every English sentence expands from 5 core clause patterns and 4 structural combinations. | VI: Mọi câu tiếng Anh dù dài tới 40 từ đều được ghép từ đúng 5 mẫu câu cốt lõi và 4 kiểu kết hợp cấu trúc.',
        signalWords: ['S-V', 'S-V-O', 'S-V-C', 'S-V-IO-DO', 'S-V-O-OC', 'Simple/Compound/Complex'],
        formulas: [
          'Mẫu 1 — S + V (Nội động từ): "Birds fly." / "The baby slept peacefully."',
          'Mẫu 2 — S + V + O (Ngoại động từ): "She reads novels."',
          'Mẫu 3 — S + Linking V + C (Bổ ngữ chủ ngữ — Adj/N): "He became a doctor." / "The soup tastes spicy."',
          'Mẫu 4 — S + V + IO (người) + DO (vật) = S + V + DO + to/for + IO: "She gave me a book." = "She gave a book to me."',
          'Mẫu 5 — S + V + O + OC (Bổ ngữ tân ngữ — Adj/N/V0/to V): "They kept the room tidy." / "We elected her president."',
          '4 Loại câu: Simple (1 mệnh đề độc lập) | Compound (2+ độc lập nối bằng FANBOYS/;) | Complex (1 độc lập + 1+ phụ thuộc) | Compound-Complex (2+ độc lập + 1+ phụ thuộc)'
        ],
        details: [
          'Muốn đạt Band 7.0+ IELTS Writing (tiêu chí Grammar Range), PHẢI phối hợp đa dạng cả 4 loại câu: câu Simple ngắn để chốt ý mạnh, Compound để cân đối, Complex/Compound-Complex để phân tích nguyên nhân–hệ quả!',
          'Lỗi Fragment (Câu cụt): Thiếu chủ ngữ hoặc động từ chia thì ("Because I love English." đứng 1 mình là MĐ phụ cụt → ❌; phải gắn MĐ chính!).',
          'Lỗi Run-on (Câu dính liền không dấu): "I love books I read daily." ❌ → sửa bằng dấu chấm, chấm phẩy, hoặc ", and".'
        ],
        comparisonTable: {
          title: 'Phân loại 4 cấu trúc câu chuẩn học thuật',
          headers: ['Loại câu', 'Thành phần', 'Ví dụ'],
          rows: [
            ['Simple', '1 IC', 'Consistent practice builds lasting confidence.'],
            ['Compound', 'IC + , FANBOYS + IC', 'The test was hard, yet she stayed calm.'],
            ['Complex', 'IC + DC (hoặc DC, IC)', 'Although it was late, he finished the chapter.'],
            ['Compound-Complex', '2+ IC + 1+ DC', 'When the bell rang, students cheered, and teachers smiled.']
          ]
        },
        examples: [
          { en: 'They painted the classroom bright blue, and the students loved it.', vi: 'Mẫu 5 (S-V-O-OC) + Mẫu 2 (S-V-O) ghép thành câu Compound' },
          { en: 'Because she reviewed daily, she understood the rules, so she scored top marks.', vi: 'Câu Compound-Complex mạch lạc (1 DC + 2 IC)' }
        ],
        memoryTip: '💡 Mọi động từ chia thì trong câu phải có ít nhất 1 **S + V hoàn chỉnh độc lập** — không bao giờ để "Because/Although..." đứng cô đơn thành 1 câu!',
        trap: '⚠️ Phân biệt Mẫu 3 ("She looked happy" → Linking V + Adj) vs Mẫu 2 ("She looked quickly at the clock" → Action V + Adv)!',
        quickCheck: {
          q: 'Câu "The committee named Maya captain." thuộc mẫu câu nào?',
          a: 'Mẫu 5: S + V + O (Maya) + OC (captain — bổ ngữ tân ngữ).',
          explain: '"captain" định danh lại cho tân ngữ "Maya", không phải vật thứ hai độc lập như IO-DO.'
        }
      },
      {
        id: 'questions_emphasis_exclamations',
        title: '13.2 6 Dạng Câu Hỏi, Câu Cảm Thán (What/How) & Nhấn Mạnh (Do/Does/Did)',
        level: 'A1 → C1',
        bilingualSummary:
          'EN: Subject questions omit "do/did", negative questions express surprise, and What/How exclamations follow strict noun/adj rules. | VI: Câu hỏi chủ ngữ không mượn trợ động từ; câu hỏi phủ định thể hiện ngạc nhiên; cảm thán What/How và nhấn mạnh do/does/did cực kỳ hay gặp.',
        signalWords: ['Subject Question', 'Negative Question', 'Rhetorical', 'What a...!', 'How + adj!', 'do/does/did + V0'],
        formulas: [
          '1. Yes/No Question: Aux + S + V? | 2. Wh- Object Question: Wh- + Aux + S + V? ("Who DID you call?")',
          '3. Wh- SUBJECT Question (KHÔNG mượn do/does/did!): Who/What/Which + V (chia số ít!) + O? ("Who called you?" ≠ "Who did call you?")',
          '4. Alternative Question: A or B? (lên ở A, xuống ở B) | 5. Negative Question: Didn\'t you see...? (thể hiện ngạc nhiên / mong đồng ý)',
          '6. Rhetorical Question (Câu hỏi tu từ không cần đáp): "Who doesn\'t want happiness?" (= Everyone wants it!)',
          'Cảm thán: WHAT + (a/an) + adj + N (+ S + V)!  |  HOW + adj/adv + S + V! ("What a lovely day!" = "How lovely the day is!")',
          'Nhấn mạnh khẳng định: S + DO / DOES / DID + V0 ("I DO appreciate your help!" / "She DID finish it!")'
        ],
        details: [
          'Trả lời câu hỏi PHỦ ĐỊNH tiếng Anh (cực hay nhầm với tiếng Việt!): "Don\'t you like coffee?" — Nếu bạn CÓ thích → "YES, I do." (KHÔNG trả lời "No, I like it" như kiểu Việt "Không, tôi thích"!). Nếu KHÔNG thích → "NO, I don\'t."',
          'Câu cảm thán với danh từ không đếm được hoặc số nhiều: KHÔNG thêm a/an! ("What fine weather!", "What clever ideas!").',
          'Nhấn mạnh với câu mệnh lệnh lịch sự: "Do come in!" (Mời vào đi mà!), "Do sit down!"'
        ],
        comparisonTable: {
          title: 'Phân biệt Câu hỏi Chủ ngữ vs Tân ngữ',
          headers: ['Câu gốc', 'Hỏi CHỦ NGỮ (bỏ Aux)', 'Hỏi TÂN NGỮ (cần Aux)'],
          rows: [
            ['Tom met Lisa.', 'Who met Lisa? ✅', 'Who(m) did Tom meet? ✅'],
            ['Something caused the bug.', 'What caused the bug? ✅', 'What did something cause?']
          ]
        },
        examples: [
          { en: 'Who wrote this article, and how long did it take?', vi: 'Câu hỏi chủ ngữ (bỏ did) + câu hỏi tân ngữ/thời lượng (có did)' },
          { en: 'What an extraordinary discovery! How brilliantly they solved it!', vi: 'What + a/an + adj + N ít vs How + adj/adv + S + V' },
          { en: 'She does practice every morning — that is why her accent sounds so crisp.', vi: 'Nhấn mạnh bằng trợ động từ "does + V0"' }
        ],
        memoryTip: '💡 Trả lời Yes/No ở tiếng Anh luôn đi theo **ĐỘNG TỪ TRẢ LỜI**: Có thích = **YES** (+ thích), Không thích = **NO** (+ không thích)!',
        trap: '⚠️ Cấm viết "What a fine weather!" (weather không đếm được!) và cấm viết "Who did break the vase?" (câu hỏi chủ ngữ bỏ "did"!).',
        quickCheck: {
          q: 'Bạn CÓ thích chocolate. Trả lời đúng cho "Don\'t you like chocolate?":',
          a: '"Yes, I do!"',
          explain: 'Tiếng Anh luôn xét sự thật ở câu trả lời (thích → Yes, I do), ngược thói quen "Không, có thích" của tiếng Việt.'
        }
      }
    ]
  },
  {
    id: 'collocations_idioms_speaking',
    order: 14,
    icon: '💬',
    levelRange: 'B1 → C2',
    tier: 'master',
    title: 'Collocations Vàng, Giới Từ Phụ Thuộc, Thành Ngữ & Discourse Markers',
    subtitle: 'Make/Do/Take/Have/Get, Dependent Prepositions, Idioms & Band 8.0+ Speaking',
    color: 'from-emerald-400 via-cyan-500 to-indigo-600',
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45',
    summary:
      'Chìa khóa đạt tự nhiên bản xứ (Naturalness & Lexical Resource Band 8.0+): Cụm từ cố định Make vs Do vs Take vs Have, Bảng vàng Giới từ đi kèm (Adj/V/N + Prep), Thành ngữ theo chủ đề và từ nối văn nói thông minh.',
    topics: [
      {
        id: 'collocations_make_do_take',
        title: '14.1 Cụm Từ Cố Định Vàng: Make vs Do vs Take vs Have vs Keep',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: Collocations make English sound natural — native speakers say "make a mistake" and "do research", never swapped. | VI: Kết hợp từ tự nhiên (Collocation) phân tách rõ người học giỏi B2 và người nói/viết tự nhiên chuẩn C1–C2.',
        signalWords: ['make a mistake', 'do research', 'take a risk', 'have an impact', 'keep in mind', 'pay attention'],
        formulas: [
          'MAKE (tạo ra, quyết định, kết quả mới): make a mistake / a decision / progress / an effort / a difference / a promise / a reservation / friends / noise / a complaint / sense / up one\'s mind',
          'DO (công việc, nhiệm vụ, nghiên cứu, việc lặp lại): do homework / housework / business / research / a favor / one\'s best / damage / harm / good / the laundry / an experiment / justice',
          'TAKE (hành động, cơ hội, thời gian, trách nhiệm): take a break / a photo / notes / responsibility / action / advantage of / part in / place / care of / time / a risk / effect',
          'HAVE (trải nghiệm, ảnh hưởng, vấn đề, cuộc họp): have an impact on / a look / a chat / trouble (+ V-ing) / an argument / a blast / access to / a tendency to',
          'KEEP / PAY / REACH: keep a promise / in touch / in mind / pace with | pay attention to / a compliment / the price | reach a consensus / a conclusion / a milestone'
        ],
        details: [
          'Trong IELTS Writing Task 2, thay "make bad effects" bằng "exert an adverse impact on"; thay "do a plan" bằng "formulate/devise a strategy"; thay "solve a problem" bằng "address/tackle/mitigate an issue".',
          'Lưu ý "make a difference" (tạo khác biệt tích cực) ≠ "do harm/damage" (gây hại).',
          'Collocation mạnh về mức độ: strongly recommend / deeply appreciate / bitterly disappointed / heavily rely / wildly inaccurate / fiercely competitive.'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu Make vs Do hay nhầm nhất',
          headers: ['MAKE (tạo ra / quyết định)', 'DO (thực hiện nhiệm vụ / nghiên cứu)'],
          rows: [
            ['make a mistake / an excuse', 'do homework / coursework'],
            ['make progress / a breakthrough', 'do research / an experiment'],
            ['make a decision / a choice', 'do your best / your duty'],
            ['make money / a fortune', 'do business / a favor'],
            ['make a difference / sense', 'do damage / harm / good']
          ]
        },
        examples: [
          { en: 'We did extensive research before making a final decision to take action.', vi: 'Chuỗi 3 collocation chuẩn: do research + make a decision + take action' },
          { en: 'Keep in mind that consistent effort always makes a meaningful difference.', vi: 'keep in mind + make a difference' }
        ],
        memoryTip: '💡 Mẹo 3 giây: Tạo ra thứ **mới tinh** / quyết định → **MAKE**; thực hiện **việc/nhiệm vụ/nghiên cứu** → **DO**!',
        trap: '⚠️ Cấm nói "do a mistake", "make homework", "make research", hay "have a photo"! ("take a photo", "make a mistake", "do research"!)',
        quickCheck: {
          q: 'Điền make / do / take: "Could you ___ me a favor and ___ notes while I ___ a decision?"',
          a: 'do (me a favor) • take (notes) • make (a decision).',
          explain: 'Cả 3 là collocation cố định tần suất cực cao trong giao tiếp và đề thi.'
        }
      },
      {
        id: 'dependent_prepositions',
        title: '14.2 Bảng Vàng Giới Từ Phụ Thuộc (Adj / V / N + Preposition)',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Certain adjectives, verbs, and nouns lock onto fixed prepositions that change meaning if swapped. | VI: Nhớ đúng giới từ cố định sau Tính từ, Động từ và Danh từ giúp tránh hàng loạt lỗi nhỏ làm rớt band điểm.',
        signalWords: ['capable of', 'responsible for', 'rely on', 'comply with', 'immune to', 'impact on'],
        formulas: [
          'ADJ + OF: afraid of, aware of, capable of, fond of, proud of, jealous of, tired of, worthy of, guilty of, independent of',
          'ADJ + FOR / TO / WITH / IN / ON / AT: responsible for, famous for, eligible for | addicted to, dedicated to, resistant to, similar to, vulnerable to, immune to | familiar with, obsessed with, satisfied with | interested in, rich in, proficient in | keen on, reliant on, dependent on | brilliant at, hopeless at',
          'VERB + PREP: accuse sb of | apologize (to sb) for | rely/depend/concentrate on | comply/cope/deal with | benefit/suffer/prevent sb from | participate/succeed/result in | refer/contribute/object/adhere to',
          'NOUN + PREP: impact/effect/influence ON | solution/key/access/attitude TO | reason/demand/need/passion FOR | increase/decrease/decline/interest IN | lack/awareness/shortage OF'
        ],
        details: [
          'Phân biệt cặp đổi nghĩa theo giới từ: "good AT" (giỏi kỹ năng) vs "good FOR" (có lợi cho sức khỏe) vs "good TO" (tốt bụng với ai); "result IN" (dẫn tới kết quả) vs "result FROM" (bắt nguồn từ nguyên nhân).',
          '"Compare WITH" (so sánh giống/khác kỹ lưỡng) vs "compare TO" (ví von ẩn dụ); "differ FROM" (khác biệt về tính chất) vs "differ IN" (khác ở khía cạnh cụ thể).'
        ],
        comparisonTable: {
          title: 'Cặp động/tính từ đổi nghĩa hoàn toàn khi đổi giới từ',
          headers: ['Cụm A', 'Nghĩa A', 'Cụm B', 'Nghĩa B'],
          rows: [
            ['result IN', 'gây ra kết quả', 'result FROM', 'bắt nguồn từ nguyên nhân'],
            ['made OF', 'còn giữ nguyên chất liệu', 'made FROM', 'đã biến đổi chất liệu'],
            ['agree WITH', 'đồng ý với người/ý kiến', 'agree TO / ON', 'chấp nhận đề nghị / thống nhất'],
            ['hear OF', 'biết đến tên/sự tồn tại', 'hear FROM', 'nhận được tin/thư từ ai']
          ]
        },
        examples: [
          { en: 'The policy resulted in a steep decline in emissions and contributed to cleaner air.', vi: 'result in + decline in + contribute to' },
          { en: 'She is proficient in Mandarin and fully capable of coping with tight deadlines.', vi: 'proficient in + capable of + cope with' }
        ],
        memoryTip: '💡 Nhớ cặp trái nghĩa song hành: **result IN** (đưa VÀO kết quả) ↔ **result FROM** (sinh RA TỪ nguyên nhân)!',
        trap: '⚠️ Cấm viết "increase of 10%" khi có động từ/trạng thái biến động cụ thể: "an increase OF 10% IN sales" (OF + số chênh lệch, IN + lĩnh vực)!',
        quickCheck: {
          q: 'Chọn giới từ: "Stress often results ___ poor sleep, which can result ___ lower focus."',
          a: 'from • in.',
          explain: 'result from = bắt nguồn từ (nguyên nhân); result in = dẫn tới (kết quả).'
        }
      },
      {
        id: 'idioms_discourse_markers',
        title: '14.3 Thành Ngữ Vàng & Từ Nối Văn Nói (IELTS Speaking Band 8.0+)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Natural idioms and spoken discourse markers signal fluency — use them sparingly and accurately in context. | VI: Thành ngữ và từ nối giao tiếp giúp bài nói trôi chảy, giàu cá tính nhưng phải dùng đúng ngữ cảnh và vừa phải.',
        signalWords: ['piece of cake', 'break the ice', 'having said that', 'to be fair', 'silver lining', 'hit the nail on the head'],
        formulas: [
          'Thành ngữ Học tập & Công việc: burn the midnight oil (thức khuya học/làm) | hit the books (cày bài) | go the extra mile (nỗ lực vượt kỳ vọng) | call it a day (nghỉ tay hôm nay) | on the same page (đồng quan điểm)',
          'Thành ngữ Đời sống & Tư duy: a piece of cake (dễ ợt) | once in a blue moon (hiếm khi) | break the ice (phá vỡ ngại ngùng) | hit the nail on the head (nói trúng phóc) | blessing in disguise (trong cái rủi có cái may) | every cloud has a silver lining (trong gian khó luôn có tia sáng)',
          'Spoken Discourse Markers (Speaking Band 8+): To be completely honest, | Having said that, | As a matter of fact, | Come to think of it, | Incidentally, | By and large, | Off the top of my head,'
        ],
        details: [
          'Nguyên tắc vàng của giám khảo IELTS Speaking: Tối đa **1–2 thành ngữ tự nhiên** trong cả bài! Nhồi nhét ("It\'s raining cats and dogs, it\'s a piece of cake, once in a blue moon...") nghe giả tạo và bị trừ điểm Lexical Accuracy.',
          'KHÔNG dùng thành ngữ thân mật ("piece of cake", "couch potato") trong **IELTS Writing Task 2** học thuật — hãy để dành cho Speaking!',
          'Dùng "Having said that," (nói vậy thôi chứ...) và "Come to think of it," (nghĩ lại thì...) để tạo nhịp ngập ngừng tự nhiên như người bản xứ khi cần 1 giây suy nghĩ ý tiếp theo.'
        ],
        comparisonTable: {
          title: 'Thành ngữ Speaking vs Cách viết học thuật Writing',
          headers: ['Speaking (Idiomatic)', 'Writing Task 2 (Academic)', 'Nghĩa'],
          rows: [
            ['a piece of cake', 'remarkably straightforward', 'rất dễ dàng'],
            ['once in a blue moon', 'on rare occasions', 'hiếm khi xảy ra'],
            ['go the extra mile', 'exert exceptional effort', 'nỗ lực vượt chuẩn'],
            ['cost an arm and a leg', 'be prohibitively expensive', 'đắt cắt cổ']
          ]
        },
        examples: [
          { en: 'Off the top of my head, I’d say consistency matters most; having said that, rest is equally vital.', vi: 'Cặp Discourse Marker cực tự nhiên cho IELTS Speaking Part 3' },
          { en: 'Missing that train turned out to be a blessing in disguise — I met my mentor on the next one.', vi: 'blessing in disguise: trong cái rủi có cái may' }
        ],
        memoryTip: '💡 Speaking thì **mềm & sống động** (discourse markers + 1 idiom chuẩn); Writing thì **gọn & khách quan** (nominalization + collocation học thuật)!',
        trap: '⚠️ Sai đúng 1 từ là hỏng cả thành ngữ! ("piece of cake" KHÔNG phải "a slice of cake"; "every cloud has a silver lining" KHÔNG phải "golden lining"!)',
        quickCheck: {
          q: 'Cụm nào phù hợp trong IELTS Writing Task 2: "cost an arm and a leg" hay "be prohibitively expensive"?',
          a: '"be prohibitively expensive."',
          explain: 'Thành ngữ "cost an arm and a leg" quá thân mật cho văn viết học thuật — chỉ dùng trong Speaking!'
        }
      }
    ]
  }
];

export const ENGLISH_THEORY_QUIZ_BANK = [
  { id: 'q1', level: 'B1', domainId: 'phonetics_rules', question: 'Từ nào sau đây có phần đuôi "-ed" phát âm là /ɪd/?', options: ['watched', 'played', 'learned (adj: uyên bác)', 'fixed'], answer: 'learned (adj: uyên bác)', explain: 'Tính từ "learned" (uyên bác) thuộc nhóm 12 tính từ bất quy tắc đọc đuôi -ed là /ɪd/ (/ˈlɜːnɪd/), cùng nhóm với naked, wicked, aged, sacred.' },
  { id: 'q2', level: 'B1', domainId: 'phonetics_rules', question: 'Từ nào sau đây có đuôi "-s/-es" phát âm là /ɪz/?', options: ['stomachs', 'laughs', 'houses', 'months'], answer: 'houses', explain: 'houses phát âm là /ˈhaʊzɪz/ (biến âm /s/→/z/ + /ɪz/). Các từ còn lại tận cùng âm vô thanh /k, f, θ/ nên đọc /s/.' },
  { id: 'q3', level: 'B2', domainId: 'phonetics_rules', question: 'Từ nào có trọng âm chính rơi vào âm tiết thứ 3?', options: ['photography', 'photographic', 'photographer', 'photograph'], answer: 'photographic', explain: 'Hậu tố "-ic" kéo trọng âm vào ngay âm tiết trước nó: pho-to-GRA-phic (âm 3).' },
  { id: 'q4', level: 'B1', domainId: 'parts_of_speech', question: 'Chọn trật tự tính từ ĐÚNG theo quy tắc OSASCOMP:', options: ['a Japanese small new red car', 'a small new red Japanese car', 'a red small Japanese new car', 'a new red small Japanese car'], answer: 'a small new red Japanese car', explain: 'Theo OSASCOMP: Size (small) → Age (new) → Color (red) → Origin (Japanese) + Noun (car).' },
  { id: 'q5', level: 'B2', domainId: 'parts_of_speech', question: 'Chọn từ đúng: "I have two notebooks; one is blue and ___ is black."', options: ['another', 'others', 'the other', 'other'], answer: 'the other', explain: 'Tập xác định gồm đúng 2 quyển — quyển còn lại duy nhất là "the other".' },
  { id: 'q6', level: 'B2', domainId: 'parts_of_speech', question: 'Chọn từ đúng: "Hurry up! We have ___ patience left for excuses."', options: ['a few', 'few', 'a little', 'little'], answer: 'little', explain: '"patience" là danh từ không đếm được; ngữ cảnh gấp gáp/tiêu cực (hầu như không còn) → "little".' },
  { id: 'q7', level: 'B2', domainId: 'twelve_tenses', question: 'By the time we _____ at the theater, the concert _____ for 20 minutes.', options: ['arrived / had started', 'arrived / had been playing', 'will arrive / starts', 'have arrived / started'], answer: 'arrived / had been playing', explain: 'By the time + QKĐ (arrived), vế kia dùng QKHT tiếp diễn vì có "for 20 minutes" nhấn mạnh quá trình liên tục.' },
  { id: 'q8', level: 'B1', domainId: 'twelve_tenses', question: 'Chọn câu ĐÚNG với cấu trúc thói quen quá khứ:', options: ['I would live in Da Nang as a child.', 'I used to living in Da Nang.', 'I am used to waking up early now.', 'Did you used to play chess?'], answer: 'I am used to waking up early now.', explain: '"be used to + V-ing" = đã quen với. "would" cấm dùng cho trạng thái (live); câu hỏi phải là "Did you use to".' },
  { id: 'q9', level: 'B2', domainId: 'twelve_tenses', question: 'Chọn đáp án đúng cho mệnh đề thời gian tương lai:', options: ['I will email you once I will finish.', 'I email you once I will finish.', 'I will email you once I finish.', 'I emailed you once I finish.'], answer: 'I will email you once I finish.', explain: 'Sau liên từ thời gian (once, when, as soon as, until...) cấm dùng "will" — phải dùng HTĐ hoặc HTHT.' },
  { id: 'q10', level: 'B2', domainId: 'subject_verb_agreement', question: 'Neither the teacher nor the students _____ happy with the sudden schedule change.', options: ['was', 'is', 'were', 'has been'], answer: 'were', explain: 'Với cặp "Neither S1 nor S2", động từ chia theo S2 gần nhất: "the students" (số nhiều) → "were".' },
  { id: 'q11', level: 'C1', domainId: 'subject_verb_agreement', question: 'The number of applicants _____ steadily, while a number of them _____ from abroad.', options: ['have risen / is', 'has risen / are', 'have risen / are', 'has risen / is'], answer: 'has risen / are', explain: '"The number of + N nhiều" chia số ít (has risen); "a number of + N nhiều" chia số nhiều (are).' },
  { id: 'q12', level: 'C1', domainId: 'subject_verb_agreement', question: 'She is the only one of the finalists who _____ all four languages.', options: ['speak', 'speaks', 'speaking', 'have spoken'], answer: 'speaks', explain: 'Có "the ONLY one of..." nên đại từ quan hệ "who" thay thế cho "the only one" (số ít) → "speaks".' },
  { id: 'q13', level: 'C1', domainId: 'modals_c1', question: 'It did not rain all morning! You _____ an umbrella with you.', options: ["mustn't have brought", "didn't need to bring", "needn't have brought", "couldn't have brought"], answer: "needn't have brought", explain: '"needn\'t have + V3" diễn tả việc lẽ ra không cần làm nhưng thực tế đã lỡ làm rồi.' },
  { id: 'q14', level: 'B2', domainId: 'modals_c1', question: "The lights are dark and his car is gone; he _____ left already.", options: ["mustn't have", "must have", "shouldn't have", "would have"], answer: 'must have', explain: 'Suy luận logic chắc chắn (~95%) dựa vào dấu hiệu rõ rệt ở quá khứ → "must have + V3".' },
  { id: 'q15', level: 'C1', domainId: 'modals_c1', question: 'Old systems are particularly prone _____ sudden slowdowns during peak hours.', options: ['with', 'for', 'to', 'at'], answer: 'to', explain: 'Cụm bán học thuật cố định: "be prone to + N/V-ing" (dễ bị gặp phải điều xấu).' },
  { id: 'q16', level: 'C1', domainId: 'passive_voice', question: 'He is widely believed _____ the company back in 2015.', options: ['to found', 'to have founded', 'founding', 'having founded'], answer: 'to have founded', explain: 'Bị động tường thuật kép lệch thì: tin ở HT ("is believed") về việc QK ("in 2015") → "to have + V3".' },
  { id: 'q17', level: 'B2', domainId: 'passive_voice', question: 'Chọn câu bị động ĐÚNG của "They made us wait for two hours":', options: ['We were made wait for two hours.', 'We were made to wait for two hours.', 'We were let to wait for two hours.', 'We made to wait for two hours.'], answer: 'We were made to wait for two hours.', explain: 'Chủ động "make sb V0" chuyển sang bị động bắt buộc thêm "to": "be made to V0".' },
  { id: 'q18', level: 'C1', domainId: 'conditionals_wish', question: '_____ for your timely advice last month, I wouldn’t be enjoying this success now.', options: ["If it wasn't", 'Had it not been', 'Were it not', 'Should it not be'], answer: 'Had it not been', explain: 'Điều kiện hỗn hợp (3+2) đảo ngữ loại 3 phủ định: "Had it not been for...".' },
  { id: 'q19', level: 'B2', domainId: 'conditionals_wish', question: 'Take a spare battery _____ the power goes out during the hike.', options: ['unless', 'in case', 'even though', 'but for'], answer: 'in case', explain: '"in case + HTĐ" = phòng khi (làm hành động dự phòng trước khi sự cố xảy ra).' },
  { id: 'q20', level: 'C1', domainId: 'conditionals_wish', question: "I would rather you _____ anyone about the surprise party tonight.", options: ["don't tell", "didn't tell", "won't tell", "haven't told"], answer: "didn't tell", explain: 'Cấu trúc "S1 + would rather + S2 + V2/ed" dùng diễn tả mong muốn khác thực tế ở hiện tại/tương lai.' },
  { id: 'q21', level: 'B2', domainId: 'relative_reported', question: 'She suggested two hotels, neither of _____ was within walking distance of the beach.', options: ['them', 'that', 'which', 'whom'], answer: 'which', explain: 'Sau dấu phẩy để nối 2 mệnh đề với "neither of", phải dùng đại từ quan hệ "which" (vật).' },
  { id: 'q22', level: 'C1', domainId: 'relative_reported', question: 'Whether the launch succeeds depends entirely on _____ we resolve the latency issue.', options: ['if', 'whether', 'that', 'what if'], answer: 'whether', explain: 'Ngay sau giới từ ("on") chỉ được dùng "whether", tuyệt đối cấm dùng "if".' },
  { id: 'q23', level: 'B2', domainId: 'relative_reported', question: 'Đổi sang gián tiếp: "Where did you buy that coat?" Anna asked me.', options: ['Anna asked me where did I buy that coat.', 'Anna asked me where I had bought that coat.', 'Anna asked me where had I bought that coat.', 'Anna told me where I bought that coat.'], answer: 'Anna asked me where I had bought that coat.', explain: 'Câu hỏi gián tiếp: giữ trật tự khẳng định (không đảo trợ động từ) + lùi QKĐ → QKHT.' },
  { id: 'q24', level: 'B2', domainId: 'comparisons_verbforms_linking', question: 'I clearly remember _____ the front door before we left for the airport.', options: ['to lock', 'locking', 'lock', 'locked'], answer: 'locking', explain: 'remember + V-ing = nhớ lại việc ĐÃ làm trong quá khứ; remember + to V = nhớ phải làm nhiệm vụ.' },
  { id: 'q25', level: 'C1', domainId: 'comparisons_verbforms_linking', question: 'This upgraded tablet is three times _____ my old one.', options: ['faster than', 'as fast as', 'more fast than', 'fast as'], answer: 'as fast as', explain: 'So sánh gấp bội ("twice / three times...") bắt buộc dùng "as + adj/adv + as".' },
  { id: 'q26', level: 'C1', domainId: 'comparisons_verbforms_linking', question: 'We look forward to _____ from your research department soon.', options: ['hear', 'hearing', 'heard', 'have heard'], answer: 'hearing', explain: '"to" trong "look forward to" là giới từ → theo sau bắt buộc là V-ing.' },
  { id: 'q27', level: 'C2', domainId: 'c1_c2_mastery', question: 'Not until the final results were announced _____ how close the competition had been.', options: ['did everyone realize', 'everyone realized', 'everyone did realize', 'had realized everyone'], answer: 'did everyone realize', explain: 'Với "Not until + [Mệnh đề]", đảo ngữ xảy ra ở MỆNH ĐỀ CHÍNH phía sau: "did + S + V0".' },
  { id: 'q28', level: 'C2', domainId: 'c1_c2_mastery', question: 'The committee insisted that the candidate _____ a comprehensive portfolio before the interview.', options: ['submits', 'submitted', 'submit', 'would submit'], answer: 'submit', explain: 'Thức Giả Định (Subjunctive): Sau "insist/recommend/demand + that + S", động từ giữ nguyên mẫu không chia.' },
  { id: 'q29', level: 'B2', domainId: 'c1_c2_mastery', question: "Let's review all these grammar rules together, _____?", options: ['will we', 'shall we', "aren't we", "don't we"], answer: 'shall we', explain: 'Mọi câu rủ rê bắt đầu bằng "Let\'s ..." luôn có câu hỏi đuôi là "shall we?".' },
  { id: 'q30', level: 'C2', domainId: 'c1_c2_mastery', question: 'The average rainfall in Hue is significantly higher than _____ Hanoi.', options: ['in', 'those of', 'that of', 'ones of'], answer: 'that of', explain: 'Thay thế danh từ không đếm được ("rainfall") trong so sánh học thuật → dùng "that of" tránh so sánh khập khiễng.' },
  { id: 'q31', level: 'C1', domainId: 'academic_ielts_writing', question: 'Choose the best nominalized academic rewrite for: "People are using renewable energy much faster now."', options: ['People use renewable energy very fastly.', 'The rapid adoption of renewable energy is accelerating.', 'Renewable energy using is fast by people.', 'Although renewable energy is fast, but people use it.'], answer: 'The rapid adoption of renewable energy is accelerating.', explain: 'Nominalization chuyển "use ... faster" thành cụm danh từ học thuật "the rapid adoption of...".' },
  { id: 'q32', level: 'C2', domainId: 'academic_ielts_writing', question: 'The Greek root "chrono-" in "chronological" and "synchronize" means _____.', options: ['sound', 'time', 'earth', 'light'], answer: 'time', explain: 'Gốc Hy Lạp "chrono-" (χρόνος) nghĩa là thời gian; "photo-" là ánh sáng, "geo-" là Trái Đất, "phon-" là âm thanh.' },
  { id: 'q33', level: 'C1', domainId: 'academic_punctuation_traps', question: 'Which sentence punctuates "however" accurately without a comma splice?', options: ['The theory seemed simple, however, the experiment proved otherwise.', 'The theory seemed simple; however, the experiment proved otherwise.', 'The theory seemed simple however, the experiment proved otherwise.', 'The theory seemed simple, however; the experiment proved otherwise.'], answer: 'The theory seemed simple; however, the experiment proved otherwise.', explain: '"However" là trạng từ liên kết — cần dấu chấm phẩy (;) hoặc chấm (.) trước và phẩy (,) sau.' },
  { id: 'q34', level: 'B2', domainId: 'academic_punctuation_traps', question: 'Select the grammatically correct sentence without Vietnamese L1 transfer error.', options: ['She suggested me to review the vocabulary list.', 'We discussed about the new environmental policy.', 'Although the exam was demanding, she remained composed.', 'He is strongly agree with the committee.'], answer: 'Although the exam was demanding, she remained composed.', explain: 'Bỏ "but" sau "although"; "suggest + V-ing / that S V0"; "discuss + O"; "agree" là động từ thường.' },
  { id: 'q35', level: 'B1', domainId: 'sentence_types_syntax', question: 'Câu trả lời ĐÚNG khi bạn CÓ thích trà cho câu hỏi "Don\'t you like tea?":', options: ['No, I like it.', 'Yes, I do.', 'No, I do.', "Yes, I don't."], answer: 'Yes, I do.', explain: 'Tiếng Anh luôn trả lời theo sự thật của người nói: có thích → "Yes, I do!".' },
  { id: 'q36', level: 'C1', domainId: 'collocations_idioms_speaking', question: 'Chọn cặp từ chuẩn collocation: "Our team ___ extensive research before ___ a final decision."', options: ['made / doing', 'did / making', 'took / doing', 'had / doing'], answer: 'did / making', explain: 'Collocation chuẩn: "do research" (làm nghiên cứu) và "make a decision" (đưa ra quyết định).' }
];
