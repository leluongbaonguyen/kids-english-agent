/**
 * englishTheoryPart1.js — Bách Khoa Lý Thuyết Tiếng Anh (Phần 1: Chuyên đề 1 → 5)
 * Bao phủ từ A0 Starter → A2 Cơ Bản → B1–B2 Trung Cấp → C1–C2 Siêu Nâng Cao.
 */

export const ENGLISH_THEORY_PART_1 = [
  {
    id: 'phonetics_rules',
    order: 1,
    icon: '🗣️',
    levelRange: 'A0 → C1',
    tier: 'basic',
    title: 'Ngữ Âm, Trọng Âm, Đuôi -s/-ed & Nối Âm Nâng Cao',
    subtitle: 'Phonetics, Stress Rules, Suffix Pronunciation & Connected Speech',
    color: 'from-cyan-500 to-blue-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Làm chủ 3 quy tắc phát âm đuôi -s/-es, 3 quy tắc đuôi -ed kèm nhóm ngoại lệ hay thi, 8 quy tắc đánh trọng âm từ đa âm tiết, âm câm và kỹ thuật nối âm/giảm âm tự nhiên như người bản xứ.',
    topics: [
      {
        id: 'suffix_s_es',
        title: '1.1 Quy tắc phát âm đuôi -s / -es (Danh từ số nhiều & Động từ chia ngôi)',
        level: 'A1 → B2',
        formulas: [
          '/s/ : Khi âm cuối là âm VÔ THANH (/p/, /t/, /k/, /f/, /θ/) — mẹo: "Thời Phong Kiến Phương Tây"',
          '/ɪz/ : Khi âm cuối là âm XÌ / SIBILANT (/s/, /z/, /ʃ/, /ʒ/, /tʃ/, /dʒ/) — mẹo: "Sóng Gió Chẳng Sợ Zì"',
          '/z/ : Khi âm cuối là âm HỮU THANH còn lại & nguyên âm (b, d, g, v, ð, m, n, ŋ, l, r, nguyên âm)'
        ],
        details: [
          'Cần xét ÂM CUỐI cùng theo phiên âm IPA, KHÔNG xét chữ cái cuối cùng! Ví dụ: "laughs" có chữ cuối là gh nhưng phát âm là /f/ -> thuộc nhóm /s/ (/lɑːfs/).',
          'Từ kết thúc bằng -ce, -ge, -se, -ze thường phát âm thành /s/, /dʒ/, /z/ nên thêm -s đọc là /ɪz/: places /ˈpleɪsɪz/, changes /ˈtʃeɪndʒɪz/, roses /ˈrəʊzɪz/.',
          'Từ kết thúc bằng -th vô thanh (/θ/) như months, baths -> đọc /s/ hoặc giữ rõ; -th hữu thanh (/ð/) như clothes, breathes -> đọc /z/.',
          'Ngoại lệ hay gặp: "houses" /ˈhaʊzɪz/ (dù danh từ số ít house là /haʊs/ kết thúc /s/ nhưng dạng số nhiều biến âm giữa thành /z/ + /ɪz/).'
        ],
        examples: [
          { en: 'stops, cats, books, laughs, months', vi: 'Đuôi /s/ — sau âm vô thanh /p, t, k, f, θ/' },
          { en: 'buses, watches, washes, oranges, boxes', vi: 'Đuôi /ɪz/ — sau âm xì /s, tʃ, ʃ, dʒ, ks/' },
          { en: 'plays, bags, calls, dreams, goes, houses', vi: 'Đuôi /z/ (riêng houses là /ˈhaʊzɪz/)' }
        ],
        trap: '⚠️ Bẫy kinh điển: "coughs" (/kɒfs/ -> /s/) vs "ploughs" (/plaʊz/ -> /z/); "stomachs" (/ˈstʌməks/ -> ch đọc /k/ nên thêm -s là /s/, không phải /ɪz/!).'
      },
      {
        id: 'suffix_ed',
        title: '1.2 Quy tắc phát âm đuôi -ed & Nhóm tính từ bất quy tắc -ed (/ɪd/)',
        level: 'A1 → C1',
        formulas: [
          '/ɪd/ : Tận cùng bằng âm /t/ hoặc /d/ — mẹo: "Tình Đầu" (wanted, needed, decided)',
          '/t/ : Tận cùng bằng âm VÔ THANH (/k/, /s/, /ʃ/, /tʃ/, /p/, /f/) — mẹo: "Khi Sang Sông Chở Phà Phú"',
          '/d/ : Tận cùng bằng nguyên âm & âm HỮU THANH còn lại (played, lived, loved, cleaned)'
        ],
        details: [
          'Xét âm cuối TRƯỚC khi thêm -ed theo IPA, không xét chữ cái (ví dụ: fixed /fɪkst/ tận cùng /s/ -> đọc /t/; raised /reɪzd/ tận cùng /z/ -> đọc /d/).',
          'NHÓM TÍNH TỪ ĐẶC BIỆT luôn đọc đuôi là /ɪd/ bất chấp âm trước đó: naked /ˈneɪkɪd/, wicked /ˈwɪkɪd/, beloved /bɪˈlʌvɪd/, sacred /ˈseɪkrɪd/, aged /ˈeɪdʒɪd/ (già nua), learned /ˈlɜːnɪd/ (uyên bác), blessed /ˈblesɪd/ (thần thánh), crooked /ˈkrʊkɪd/ (cong queo), wretched /ˈretʃɪd/ (khốn khổ), dogged /ˈdɒɡɪd/ (ngoan cường), ragged /ˈræɡɪd/ (rách rưới).',
          'Chú ý phân biệt khi dùng làm ĐỘNG TỪ thì vẫn đọc theo quy tắc thường: He learned /lɜːnd/ English vs a learned /ˈlɜːnɪd/ professor.'
        ],
        examples: [
          { en: 'wanted, decided, invited, added, waited', vi: 'Nhóm /ɪd/ (sau âm /t/ và /d/)' },
          { en: 'watched, washed, laughed, fixed, stopped, kissed', vi: 'Nhóm /t/ (sau âm vô thanh)' },
          { en: 'She is a learned professor who learned five languages.', vi: 'Tính từ learned /ˈlɜːnɪd/ vs Động từ learned /lɜːnd/' }
        ],
        trap: '⚠️ "aged" khi nghĩa là "có tuổi/cao tuổi" (an aged man) đọc /ˈeɪdʒɪd/, nhưng khi chỉ độ tuổi (a boy aged ten) hoặc động từ (wine has aged) đọc /eɪdʒd/!'
      },
      {
        id: 'word_stress',
        title: '1.3 8 Quy tắc vàng đánh trọng âm từ (Word Stress Rules)',
        level: 'A2 → C1',
        formulas: [
          'Từ 2 âm tiết: Danh từ & Tính từ thường rơi âm 1 (TAble, HAppy) | Động từ & Giới từ thường rơi âm 2 (beGIN, reLAX)',
          'Hậu tố nhận trọng âm chính: -ee, -eer, -ese, -oo, -oon, -aire, -ique, -esque (employEE, enginEER, VietnamESE)',
          'Hậu tố đẩy trọng âm ngay TRƯỚC nó (âm -1): -tion, -sion, -ic, -ical, -ity, -graphy, -logy (in-for-MA-tion, eco-NO-mic)',
          'Hậu tố đẩy trọng âm CÁCH 1 âm về trước (âm -2): -ate, -ize/-ise, -y (tính từ/danh từ 3+ âm tiết: CE-le-brate, FA-mi-ly)'
        ],
        details: [
          'Tiền tố & Hậu tố KHÔNG làm đổi trọng âm gốc: un-, im-, dis-, -able, -ful, -less, -ment, -ness, -ly, -er, -ing, -ed (unHAppy, beAUtiFul, deVELopment).',
          'Danh từ ghép (Noun + Noun): Trọng âm thường rơi âm 1 (BLACKboard, GREENhouse, AIRport). Tính từ ghép / Động từ ghép thường rơi âm 2 (well-KNOWN, overCOME, underSTAND).',
          'Từ 2 âm tiết vừa là Danh/Tính từ vừa là Động từ (Heteronyms): Danh/Tính từ -> Âm 1; Động từ -> Âm 2 (REcord vs reCORD; PREsent vs preSENT; PROduce vs proDUCE; DESert vs deSSERT).'
        ],
        examples: [
          { en: 'I bought a record and decided to record a song.', vi: 'Danh từ REcord (đĩa nhạc) vs Động từ reCORD (thu âm)' },
          { en: 'economic, Japanese, referee, photography, certificate', vi: 'Mẫu chuẩn thi trọng âm: e-co-NO-mic, Ja-pa-NESE, re-fe-REE, pho-TO-gra-phy, cer-TI-fi-cate' }
        ],
        trap: '⚠️ Ngoại lệ đuôi -ic rơi âm 1: POlitics, ARabic, CAtholic, LU-na-tic, HE-re-tic; Ngoại lệ -y: comMITtee (âm 2).'
      },
      {
        id: 'silent_connected',
        title: '1.4 Âm câm (Silent Letters) & Nối âm / Biến âm Tự nhiên (Connected Speech)',
        level: 'B1 → C2',
        formulas: [
          'Âm câm: kn- (know, knee), wr- (write, wrong), -mb (climb, thumb, bomb), -bt (debt, doubt), -mn (autumn), h- (hour, honest, heir), -st- (castle, listen, whistle)',
          'C + V Linking (Phụ âm cuối nối Nguyên âm đầu): "turn off" -> /tɜːr nɒf/, "check it out" -> /tʃe kɪ taʊt/',
          'Assimilation (Đồng hóa âm): /t/ + /j/ -> /tʃ/ ("want you"); /d/ + /j/ -> /dʒ/ ("did you"); /s/ + /j/ -> /ʃ/ ("miss you")',
          'Elision (Nuốt âm): Âm /t/ và /d/ kẹp giữa 2 phụ âm thường biến mất trong nói nhanh ("next please" -> /neks pliːz/, "old man" -> /əʊl mæn/)'
        ],
        details: [
          'Âm /ə/ (Schwa) là âm phổ biến nhất Tiếng Anh, xuất hiện ở các từ chức năng không nhấn (weak forms): a, an, the, for /fə/, to /tə/, of /əv/, can /kən/, and /ən/.',
          'Flap T (Anh-Mỹ): Chữ t đứng giữa 2 nguyên âm (âm sau không nhấn) đọc nhẹ như /d/ nhanh: water, better, city, put it on (/pʊdɪdɒn/).',
          'Glottal Stop /ʔ/: Trong nói nhanh (đặc biệt Anh-Anh & Anh-Mỹ trước /n/), âm t trước -tain/-ten bị chặn hơi: mountain, button, important.'
        ],
        examples: [
          { en: 'Did you get an honest answer on time?', vi: 'Nối âm + đồng hóa: Did you /ˈdɪdʒuː/, get an /ɡetən/, honest (h câm)' },
          { en: 'I want to climb the mountain next week.', vi: 'want to -> wanna, climb (b câm), next week (nuốt /t/)' }
        ],
        trap: '⚠️ Đừng phát âm chữ "b" trong plumber, subtle, doubt hay chữ "t" trong often, listen, ballet (/ˈbæleɪ/), debris (/ˈdebriː/).'
      }
    ]
  },
  {
    id: 'parts_of_speech',
    order: 2,
    icon: '🧩',
    levelRange: 'A1 → C1',
    tier: 'basic',
    title: '9 Từ Loại Toàn Tập, Trật Tự Tính Từ OSASCOMP & Cấu Tạo Từ',
    subtitle: 'Parts of Speech, Articles, Prepositions & Word Formation',
    color: 'from-emerald-500 to-teal-600',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    summary:
      'Hệ thống toàn diện Danh từ (đếm được / không đếm được / bất quy tắc), Mạo từ a/an/the/Ø, Đại từ, Tính từ (OSASCOMP), Trạng từ, Giới từ thời gian/nơi chốn và quy tắc ghép Tiền tố – Hậu tố.',
    topics: [
      {
        id: 'nouns_articles',
        title: '2.1 Danh từ đặc biệt & Hệ thống Mạo từ a / an / the / Ø (Zero Article)',
        level: 'A1 → C1',
        formulas: [
          'Danh từ KHÔNG đếm được luôn dùng V số ít (KHÔNG thêm -s, KHÔNG dùng a/an): advice, information, news, luggage, baggage, furniture, equipment, knowledge, traffic, homework, research',
          'Danh từ số nhiều bất quy tắc học thuật: phenomenon -> phenomena | criterion -> criteria | datum -> data | medium -> media | thesis -> theses | crisis -> crises',
          'a + âm phụ âm (a university /juː/, a European) | an + âm nguyên âm (an hour /aʊ/, an MP3 /em/, an honest boy)',
          'the + duy nhất (the sun), so sánh nhất, số thứ tự, nhạc cụ (play the piano), sông/biển/dãy núi/quốc gia có Republic/Kingdom/States (the USA, the Alps, the Mekong River)',
          'Ø (Không mạo từ) + bữa ăn chung, môn thể thao (play football), ngôn ngữ, tên hồ/núi đơn (Mount Everest, Lake Baikal), by + phương tiện (by bus / on foot)'
        ],
        details: [
          'Các danh từ luôn ở hình thức số nhiều & dùng động từ số nhiều: glasses, scissors, trousers, jeans, pants, shorts, binoculars, belongings, savings, thanks, goods, police, cattle.',
          'Phân biệt dùng THE với địa điểm công cộng: go to school/hospital/prison/church (đúng mục đích chính: đi học/nằm viện/đi tù -> KHÔNG the) vs go to the school/hospital (đến thăm/làm việc -> CÓ the).',
          'Sở hữu cách: N số ít + \'s (the boy\'s book); N số nhiều có s + \' (the students\' books); Hai người chung 1 vật -> \'s ở người cuối (Tom and Jerry\'s room); Sở hữu riêng từng người -> \'s cả hai.'
        ],
        examples: [
          { en: 'She gave me a useful piece of advice about an honest university.', vi: 'a useful (/j/), piece of advice (không nói an advice), an honest (/ɒ/)' },
          { en: 'He goes to hospital as a patient, while I go to the hospital to visit him.', vi: 'Khác biệt nghĩa sâu sắc của mạo từ "the" trước nơi chốn công cộng' }
        ],
        trap: '⚠️ "news" (tin tức), "mathematics, physics, economics" (môn học), "measles, diabetes" (bệnh) có đuôi -s nhưng là DANH TỪ KHÔNG ĐẾM ĐƯỢC -> luôn chia động từ SỐ ÍT!'
      },
      {
        id: 'adj_adv_osascomp',
        title: '2.2 Tính từ (-ing vs -ed), Trật tự OSASCOMP & Cặp Trạng từ hay nhầm',
        level: 'A2 → C1',
        formulas: [
          'OSASCOMP: Opinion (Ý kiến) → Size (Kích cỡ) → Age (Tuổi) → Shape (Hình dáng) → Color (Màu sắc) → Origin (Nguồn gốc) → Material (Chất liệu) → Purpose (Mục đích) + NOUN',
          'Tính từ đuôi -ING (bản chất gây ra): interesting, boring, tiring, exciting, surprising | Đuôi -ED (cảm xúc bị tác động): interested, bored, tired, excited, surprised',
          'Linking Verbs + Adj (KHÔNG + Adv): be, become, get, seem, appear, look, sound, smell, taste, feel, remain, stay (The soup smells delicious / Look happy)',
          'Phân biệt cặp dễ sai: hard (chăm chỉ/cứng) vs hardly (hầu như không) | late (muộn) vs lately (gần đây) | near (gần) vs nearly (suýt/gần như) | high (cao) vs highly (rất/đánh giá cao)'
        ],
        details: [
          'Từ có đuôi -ly nhưng là TÍNH TỪ (không phải trạng từ): friendly, lovely, lonely, lively, silly, ugly, cowardly, elderly, costly, daily/weekly/monthly -> muốn dùng như trạng từ phải nói "in a friendly way".',
          'Quy tắc trạng từ chỉ mức độ: Fairly (khá - tích cực nhẹ) < Quite (khá/hoàn toàn) < Rather (khá - thường mang nét chê hoặc ngạc nhiên) < Very/Extremely.',
          'Vị trí trạng từ tần suất (always, usually, often, sometimes, rarely, never): Đứng TRƯỚC động từ thường, SAU "to be" và SAU trợ động từ đầu tiên (He has never been late).'
        ],
        examples: [
          { en: 'She bought a beautiful small new round pink Japanese silk sleeping bag.', vi: 'Chuẩn OSASCOMP: Opinion-Size-Age-Shape-Color-Origin-Material-Purpose' },
          { en: 'The movie was boring, so we felt bored and could hardly stay awake.', vi: 'Phân biệt boring/bored + linking verb felt + trạng từ phủ định hardly' }
        ],
        trap: '⚠️ "hardly, scarcely, barely, seldom, rarely" mang nghĩa PHỦ ĐỊNH -> câu đã có từ này KHÔNG dùng thêm "not", và câu hỏi đuôi phía sau phải ở dạng KHẲNG ĐỊNH!'
      },
      {
        id: 'prepositions_wordform',
        title: '2.3 Giới từ Chuẩn & Bộ Quy Tắc Cấu Tạo Từ (Word Formation)',
        level: 'A2 → C2',
        formulas: [
          'Thời gian: AT + giờ/dịp lễ (at 7am, at night, at noon, at Christmas) | ON + ngày/thứ/buổi có ngày (on Monday, on May 5th, on a rainy morning) | IN + tháng/mùa/năm/buổi chung (in July, in 2026, in the morning)',
          'Vị trí danh từ (Noun): Sau mạo từ (a/an/the), tính từ, sở hữu cách, lượng từ, giới từ -> Hậu tố: -tion, -sion, -ment, -ness, -ity, -ance/-ence, -er/-or, -ist, -ism',
          'Vị trí tính từ (Adj): Trước danh từ, sau Linking verbs -> Hậu tố: -ful, -less, -ous, -ive, -able/-ible, -al, -ic, -ent/-ant',
          'Vị trí động từ (Verb) -> Hậu tố/Tiền tố: -ize/-ise, -ate, -ify, -en, en- (enrich, widen, simplify, modernize)',
          'Vị trí trạng từ (Adv): Bổ nghĩa cho Động từ, Tính từ, Trạng từ khác, hoặc cả câu -> adj + -ly'
        ],
        details: [
          'Phân biệt giới từ nâng cao: In time (kịp giờ) vs On time (đúng giờ chính xác); At the end of (vào lúc cuối của sự kiện/nơi) vs In the end (cuối cùng thì = finally); In front of (phía trước bên ngoài) vs In the front of (phía đầu bên trong); Between (giữa 2/từng cặp riêng rẽ) vs Among (giữa 3+ hòa lẫn).',
          'By (trước một mốc thời gian: by Friday) vs Until/Till (kéo dài liên tục đến mốc: stay until Friday); For + khoảng thời gian vs During + danh từ chỉ sự kiện/giai đoạn (during the summer, KHÔNG dùng during + số).'
        ],
        examples: [
          { en: 'We arrived at the airport just in time on a cold Monday morning in December.', vi: 'Chuỗi giới từ: at (địa điểm cụ thể), in time (kịp lúc), on (ngày+buổi), in (tháng)' },
          { en: 'Technological innovations have dramatically enriched modern education.', vi: 'Word Formation: Adj (Technological) + N (innovations) + Adv (dramatically) + V (enriched)' }
        ],
        trap: '⚠️ Các động từ KHÔNG đi với giới từ (Direct Transitive Verbs): discuss + sth (KHÔNG discuss about), marry + sb (KHÔNG marry with), enter + a room (KHÔNG enter into a room khi nghĩa bước vào), approach, emphasize, mention, attend!'
      }
    ]
  },
  {
    id: 'twelve_tenses',
    order: 3,
    icon: '⏱️',
    levelRange: 'A1 → C1',
    tier: 'core',
    title: 'Toàn Bộ 12 Thì Tiếng Anh, Stative Verbs & Phối Hợp Thì',
    subtitle: 'Complete 12 Tenses Matrix, Signal Words, Time Clauses & Used To',
    color: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    summary:
      'Bảng công thức hoàn chỉnh cả 12 thì (chủ động & bị động), bảng Động từ Trạng thái không chia tiếp diễn, nguyên tắc phối hợp thì When/While/By the time/Since và phân biệt used to / be used to / would.',
    topics: [
      {
        id: 'present_tenses',
        title: '3.1 Bộ 4 Thì Hiện Tại (Simple, Continuous, Perfect, Perfect Continuous)',
        level: 'A1 → B2',
        formulas: [
          'Present Simple: S + V(s/es) | S + am/is/are — Sự thật hiển nhiên, thói quen, lịch trình cố định (tàu/xe/máy bay), bình luận thể thao.',
          'Present Continuous: S + am/is/are + V-ing — Đang xảy ra ngay lúc nói, tạm thời quanh hiện tại, kế hoạch ĐÃ SẮP XẾP CHẮC CHẮN, hoặc phàn nàn với "always" (He is always losing his keys!).',
          'Present Perfect: S + have/has + V3/ed — Bắt đầu ở QK kéo dài đến HT (for/since), xảy ra không rõ thời gian nhưng kết quả còn ở HT, kinh nghiệm (ever/never), just/already/yet/so far/recently.',
          'Present Perfect Continuous: S + have/has + been + V-ing — Nhấn mạnh TÍNH LIÊN TỤC không ngừng của hành động từ QK đến HT (hoặc vừa dứt để lại dấu hiệu rõ rệt: I am tired because I have been running).'
        ],
        details: [
          'Stative Verbs (Động từ trạng thái) KHÔNG chia ở thì Tiếp diễn (-ing): Nhóm cảm giác/nhận thức (know, understand, believe, remember, realize, suppose), sở hữu (have, own, belong, possess), cảm xúc (love, hate, prefer, want, need), giác quan/trạng thái (seem, look, sound, taste, weigh, consist).',
          'Ngoại lệ Stative Verbs khi đổi nghĩa sang HÀNH ĐỘNG thì vẫn chia V-ing: think (suy nghĩ về: I am thinking about you vs nghĩ rằng: I think so), have (ăn/tổ chức: having lunch/a party vs sở hữu: have a car), look (nhìn: looking at vs trông có vẻ: looks happy), taste (nếm thử vs có vị), see (gặp gỡ/hẹn hò vs nhìn thấy/hiểu).',
          'Cấu trúc chuẩn hay thi: This is the first/second/best time + S + have/has + V3/ed; S + have/has + V3/ed + since + S + V2/ed.'
        ],
        examples: [
          { en: 'The train leaves at 8:00 AM tomorrow, and we are meeting Sarah at the station.', vi: 'Present Simple cho lịch trình cố định vs Present Continuous cho lịch hẹn cá nhân' },
          { en: 'She has been studying English for six years and has won three medals so far.', vi: 'Perfect Continuous nhấn quá trình liên tục vs Present Perfect nhấn thành quả (three medals)' }
        ],
        trap: '⚠️ Khi có SỐ LƯỢNG / SỐ LẦN (three emails, twice, five times), BẮT BUỘC dùng Present Perfect (have written 3 emails), KHÔNG dùng Perfect Continuous!'
      },
      {
        id: 'past_tenses',
        title: '3.2 Bộ 4 Thì Quá Khứ & Cấu Trúc Used To / Be Used To / Would',
        level: 'A2 → C1',
        formulas: [
          'Past Simple: S + V2/ed (did + V0) — Hành động ĐÃ CHẤM DỨT hoàn toàn tại thời điểm xác định trong quá khứ (yesterday, ago, in 2020, last week).',
          'Past Continuous: S + was/were + V-ing — Đang xảy ra tại một giờ cụ thể trong QK (at 9pm last night); 2 hành động song song (while); 1 hành động đang diễn ra (was/were V-ing) thì hành động khác xen vào (V2/ed).',
          'Past Perfect: S + had + V3/ed — Hành động XẢY RA TRƯỚC một hành động/mốc thời gian khác trong quá khứ ("quá khứ của quá khứ").',
          'Past Perfect Continuous: S + had + been + V-ing — Hành động diễn ra liên tục cho đến trước một mốc/sự việc trong quá khứ.',
          'used to + V0 (đã từng, nay bỏ) ≠ be/get used to + V-ing/N (quen với việc gì)'
        ],
        details: [
          'Used to vs Would (thói quen quá khứ): "used to" dùng cho CẢ hành động lẫn trạng thái/nơi ở/sở hữu (I used to live in Hue / used to have a dog). "would" CHỈ dùng cho hành động lặp đi lặp lại trong quá khứ, KHÔNG dùng cho trạng thái (SAI: I would live in Hue).',
          'Phân biệt trình tự: After + QKHT, QKĐ | Before / By the time + QKĐ, QKHT.',
          'Đừng nhầm: It is/has been + [time] + since + S + V2/ed (Đã bao lâu kể từ khi...).'
        ],
        examples: [
          { en: 'By the time we arrived at the cinema, the movie had already started.', vi: 'Phim bắt đầu TRƯỚC (had started) khi chúng tôi tới (arrived)' },
          { en: 'I used to stay up late, and now I am used to waking up early.', vi: 'used to + V0 (thói quen cũ) vs be used to + V-ing (quen ở hiện tại)' }
        ],
        trap: '⚠️ Sau "used to" là V0, nhưng phủ định và câu hỏi phải bỏ "d": "Did you use to play?" / "I didn\'t use to like coffee."'
      },
      {
        id: 'future_sequence',
        title: '3.3 Bộ 4 Thì Tương Lai & Quy Tắc Phối Hợp Thì (Time Clauses)',
        level: 'A2 → C1',
        formulas: [
          'Future Simple: S + will + V0 — Quyết định TỨC THỜI lúc nói, lời hứa, đề nghị, dự đoán không có bằng chứng chắc chắn (I think/hope/expect).',
          'Near Future (Be going to + V0): Dự định từ trước HOẶC dự đoán có DẪN CHỨNG HIỂN NHIÊN trước mắt (Look at those dark clouds! It is going to rain).',
          'Future Continuous: S + will + be + V-ing — Đang diễn ra tại một thời điểm cụ thể ở tương lai (At this time tomorrow, I will be flying to Tokyo).',
          'Future Perfect: S + will + have + V3/ed — Sẽ HOÀN TẤT TRƯỚC một mốc thời gian ở tương lai (By 2030, By the end of this month).',
          'Future Perfect Continuous: S + will + have + been + V-ing — Nhấn mạnh thời lượng tính tới một mốc tương lai (By next June, I will have been teaching for 10 years).'
        ],
        details: [
          'QUY TẮC VÀNG MỆNH ĐỀ THỜI GIAN (When, While, Before, After, As soon as, Until, By the time): KHÔNG BAO GIỜ dùng WILL/WOULD ngay sau các liên từ này! Phải dùng Hiện tại đơn hoặc Hiện tại hoàn thành để thay thế cho tương lai.',
          'Công thức chuẩn: By the time + S + V(s/es) [HTĐ], S + will have + V3/ed [TLHT].',
          'Be about to + V0 / Be on the point of + V-ing: Sắp sửa làm gì ngay lập tức.'
        ],
        examples: [
          { en: 'I will call you as soon as I arrive at the hotel.', vi: 'Mệnh đề sau "as soon as" dùng Hiện tại đơn (arrive), KHÔNG dùng "will arrive"' },
          { en: 'By the time he graduates next year, she will have worked here for five years.', vi: 'By the time + HTĐ (graduates) -> Mệnh đề chính dùng Tương lai hoàn thành (will have worked)' }
        ],
        trap: '⚠️ "When" trong câu hỏi gián tiếp hoặc câu hỏi trực tiếp VẪN dùng "will" bình thường (I don\'t know when he will arrive — đây là Mệnh đề danh từ, không phải Mệnh đề thời gian!).'
      }
    ]
  },
  {
    id: 'subject_verb_agreement',
    order: 4,
    icon: '⚖️',
    levelRange: 'B1 → C1',
    tier: 'core',
    title: '18 Quy Tắc Hòa Hợp Chủ Ngữ – Động Từ (Subject–Verb Agreement)',
    subtitle: 'Complete Subject–Verb Agreement Rules & Academic Exceptions',
    color: 'from-violet-500 to-purple-600',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
    summary:
      'Làm chủ hoàn toàn 18 quy tắc chia động từ số ít hay số nhiều với cặp liên từ (Neither/Nor, Either/Or), cụm giới từ xen giữa, A number of vs The number of, phân số, đại từ bất định và The + Adj.',
    topics: [
      {
        id: 'sva_correlative',
        title: '4.1 Quy tắc Chủ ngữ Gần Nhất vs Chủ ngữ Thứ Nhất',
        level: 'B1 → C1',
        formulas: [
          'CHIA THEO CHỦ NGỮ GẦN ĐỘNG TỪ NHẤT (S2): Either S1 or S2 | Neither S1 nor S2 | Not only S1 but also S2 | S1 or S2 + V(S2)',
          'CHIA THEO CHỦ NGỮ THỨ NHẤT (S1): S1 + as well as / along with / together with / accompanied by / besides / in addition to / except + S2 + V(S1)',
          'Cấu trúc "There/Here + V + N": Động từ chia theo Danh từ đầu tiên đứng SAU động từ (There is a book and two pens on the table).'
        ],
        details: [
          'When S1 và S2 nối bằng "and": Thông thường chia SỐ NHIỀU (Tom and Jerry are...). NGOẠI LỆ chia SỐ ÍT khi chỉ CÙNG MỘT NGƯỜI / MÓN ĐỒ / KHÁI NIỆM (The singer and songwriter HAS arrived — chỉ có 1 mạo từ "The" nghĩa là cùng 1 người; Bread and butter IS my favorite breakfast).',
          'Mỗi / Mọi với "and": Every boy and (every) girl + V SỐ ÍT; Each student and each teacher + V SỐ ÍT.',
          'Khi chủ ngữ là Mệnh đề danh từ (That/What/Whether...) hoặc V-ing / To-V: Chia V SỐ ÍT (Learning languages requires patience; What he said was true).'
        ],
        examples: [
          { en: 'Neither the teacher nor the students were informed about the change.', vi: 'S2 = "the students" (số nhiều) -> động từ chia "were"' },
          { en: 'The manager, along with his assistants, is attending the conference.', vi: 'Nối bằng "along with" -> chia theo S1 "The manager" (số ít: is)' }
        ],
        trap: '⚠️ Nhiều người thấy "with his assistants" ngay trước động từ nên chia số nhiều "are" -> SAI! Các cụm "with / as well as / along with" chỉ là thành phần phụ.'
      },
      {
        id: 'sva_quantifiers',
        title: '4.2 Lượng từ, Phân số, A/The Number of & Nhóm Từ Bất Quy Tắc',
        level: 'B1 → C2',
        formulas: [
          'A number of + N số nhiều + V SỐ NHIỀU (= Nhiều) | The number of + N số nhiều + V SỐ ÍT (= Số lượng của...)',
          'All / Most / Some / Half / None / Part / Phần trăm / Phân số + OF + Noun -> Chia V THEO NOUN đó (50% of the water IS polluted | 50% of the students ARE here)',
          'Each / Every / Either / Neither (+ of + the + N số nhiều) + V SỐ ÍT (Neither of the answers IS correct)',
          'Many a + N đếm được số ít + V SỐ ÍT (Many a student fails this test = Many students fail)',
          'The + Tính từ (chỉ tầng lớp người: the rich, the poor, the elderly, the injured, the unemployed) + V SỐ NHIỀU'
        ],
        details: [
          'Khoảng cách, Khoảng thời gian, Số tiền, Trọng lượng khi xem là một tổng thể đơn vị -> chia V SỐ ÍT (Ten miles is too far to walk; Five years is a long time; Fifty dollars is enough).',
          'Tên tác phẩm, bộ phim, tên quốc gia tận cùng bằng -s (The United States, The Philippines, The Times, "Friends") -> chia V SỐ ÍT.',
          'No + N số ít/không đếm được + V số ít; No + N số nhiều + V số nhiều.',
          'None of + N số nhiều: Trong văn viết trang trọng ưu tiên V SỐ ÍT (None of them is...), văn nói/hiện đại chấp nhận cả số ít và số nhiều.'
        ],
        examples: [
          { en: 'The number of applicants has doubled, while a number of them are from abroad.', vi: 'The number of -> has (số ít) vs a number of -> are (số nhiều)' },
          { en: 'More than one person was injured, and the elderly need extra care.', vi: '"More than one + N ít" chia SỐ ÍT (was); "the elderly" chia SỐ NHIỀU (need)' }
        ],
        trap: '⚠️ "A great deal of / A large amount of + N không đếm được + V số ít" ≠ "A large number of / A variety of + N số nhiều + V số nhiều" ≠ "The variety of + N + V số ít"!'
      }
    ]
  },
  {
    id: 'modals_c1',
    order: 5,
    icon: '🔮',
    levelRange: 'A2 → C2',
    tier: 'core',
    title: 'Động Từ Khuyết Thiếu (Modals Cơ Bản & Suy Luận Quá Khứ C1–C2)',
    subtitle: 'Modal Verbs, Perfect Modals, Certainty Scale & Semi-Modals',
    color: 'from-pink-500 to-rose-600',
    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    summary:
      'Phân biệt sắc thái bắt buộc/khuyên bảo/cấm đoán (must vs have to, mustn\'t vs don\'t have to), cấu trúc suy đoán hiện tại và toàn bộ bộ Modal Perfect (modal + have + V3/ed) chuyên sâu trình độ C1–C2.',
    topics: [
      {
        id: 'modals_obligation',
        title: '5.1 Nghĩa vụ, Cấm đoán, Cho phép & Phân biệt Need / Dare',
        level: 'A2 → B2',
        formulas: [
          'must + V0 (bắt buộc chủ quan từ người nói) ≠ have to + V0 (bắt buộc khách quan do luật lệ/hoàn cảnh)',
          'mustn\'t + V0 (CẤM ĐOÁN tuyệt đối không được làm) ≠ don\'t have to / needn\'t + V0 (KHÔNG CẦN làm, làm hay không tùy ý)',
          'should / ought to + V0 (nên) < had better + V0 (tốt hơn hết là nên — có hàm ý cảnh báo hậu quả nếu không làm; phủ định là "had better not + V0")',
          'Can/Could/May I...? (Xin phép) — May lịch sự hơn Can; Could hỏi lịch sự (nhưng câu trả lời KHÔNG dùng could, dùng Yes, you can/may)'
        ],
        details: [
          'Need vừa là động từ thường (need to V / don\'t need to V), vừa là khuyết thiếu (chỉ dùng trong phủ định/nghi vấn: needn\'t + V0 / Need I say more?).',
          'Could (khả năng chung trong quá khứ: When I was 5, I could swim) ≠ Was/Were able to / Managed to (xoay xở làm được thành công trong 1 tình huống cụ thể: Despite the fire, everyone was able to escape — KHÔNG dùng "could" ở thể khẳng định cho sự kiện cụ thể đó, nhưng phủ định "couldn\'t escape" thì ĐƯỢC!).'
        ],
        examples: [
          { en: 'You mustn\'t smoke here, though you don\'t have to wear a uniform.', vi: 'mustn\'t (cấm) vs don\'t have to (không bắt buộc)' },
          { en: 'Although the exam was tough, she was able to pass it.', vi: 'Thành công trong 1 dịp cụ thể -> dùng was/were able to (hoặc managed to), tránh dùng could' }
        ],
        trap: '⚠️ Nhiều bạn nhầm "mustn\'t" = "không cần thiết" -> SAI NẶNG! Phủ định của "phải" (không cần) là "don\'t have to / needn\'t".'
      },
      {
        id: 'modals_perfect',
        title: '5.2 Suy Luận Quá Khứ C1–C2 (Modal + have + V3/ed)',
        level: 'B2 → C2',
        formulas: [
          'must have + V3/ed : Chắc hẳn đã xảy ra (suy luận logic ~95% có căn cứ ở quá khứ)',
          'can\'t / couldn\'t have + V3/ed : Chắc chắn KHÔNG THỂ nào đã xảy ra (suy đoán phủ định ~95%; KHÔNG dùng "mustn\'t have V3"!)',
          'may / might / could have + V3/ed : Có lẽ đã xảy ra (~50%) hoặc Đã có khả năng xảy ra nhưng thực tế không xảy ra (You could have been killed!)',
          'should / ought to have + V3/ed : Lẽ ra NÊN làm (nhưng thực tế ĐÃ KHÔNG LÀM -> trách móc/hối tiếc)',
          'shouldn\'t have + V3/ed : Lẽ ra KHÔNG NÊN làm (nhưng thực tế ĐÃ LÀM RỒI)',
          'needn\'t have + V3/ed : Lẽ ra KHÔNG CẦN làm (nhưng ĐÃ TỐN CÔNG LÀM RỒI) ≠ didn\'t need to V (không cần nên đã không làm)'
        ],
        details: [
          'Suy luận đang diễn ra ngay lúc nói (Hiện tại tiếp diễn): must/can\'t/might + be + V-ing (Look at his wet coat — it must be raining outside).',
          'Phân biệt kinh điển "needn\'t have V3" vs "didn\'t need to V": Nếu trời nắng bạn mang theo ô -> "You needn\'t have brought an umbrella". Nếu bạn biết trời nắng nên ở nhà bỏ ô lại -> "You didn\'t need to bring an umbrella".'
        ],
        examples: [
          { en: 'The streets are wet. It must have rained heavily last night.', vi: 'Suy luận chắc chắn có căn cứ ở quá khứ: must have V3' },
          { en: 'You shouldn\'t have told him the secret, and you needn\'t have worried so much.', vi: 'Trách móc điều đã làm (shouldn\'t have V3) & việc làm thừa (needn\'t have V3)' }
        ],
        trap: '⚠️ Phủ định của "must have V3" KHÔNG BAO GIỜ là "mustn\'t have V3" mà PHẢI LÀ "can\'t / couldn\'t have V3"!'
      }
    ]
  }
];

export const ENGLISH_IRREGULAR_VERBS = [
  // Nhóm A-A-A
  { v1: 'bet', v2: 'bet', v3: 'bet', vi: 'cá cược', group: 'A-A-A' },
  { v1: 'broadcast', v2: 'broadcast', v3: 'broadcast', vi: 'phát sóng', group: 'A-A-A' },
  { v1: 'burst', v2: 'burst', v3: 'burst', vi: 'nổ tung, òa khóc', group: 'A-A-A' },
  { v1: 'cost', v2: 'cost', v3: 'cost', vi: 'trị giá', group: 'A-A-A' },
  { v1: 'cut', v2: 'cut', v3: 'cut', vi: 'cắt', group: 'A-A-A' },
  { v1: 'hit', v2: 'hit', v3: 'hit', vi: 'đánh, va chạm', group: 'A-A-A' },
  { v1: 'hurt', v2: 'hurt', v3: 'hurt', vi: 'làm đau', group: 'A-A-A' },
  { v1: 'let', v2: 'let', v3: 'let', vi: 'cho phép, để', group: 'A-A-A' },
  { v1: 'put', v2: 'put', v3: 'put', vi: 'đặt, để', group: 'A-A-A' },
  { v1: 'read', v2: 'read (/red/)', v3: 'read (/red/)', vi: 'đọc', group: 'A-A-A' },
  { v1: 'set', v2: 'set', v3: 'set', vi: 'đặt, thiết lập', group: 'A-A-A' },
  { v1: 'shut', v2: 'shut', v3: 'shut', vi: 'đóng lại', group: 'A-A-A' },
  { v1: 'split', v2: 'split', v3: 'split', vi: 'chia tách', group: 'A-A-A' },
  { v1: 'spread', v2: 'spread', v3: 'spread', vi: 'lan truyền', group: 'A-A-A' },
  // Nhóm A-B-A
  { v1: 'become', v2: 'became', v3: 'become', vi: 'trở thành', group: 'A-B-A' },
  { v1: 'come', v2: 'came', v3: 'come', vi: 'đến', group: 'A-B-A' },
  { v1: 'overcome', v2: 'overcame', v3: 'overcome', vi: 'vượt qua', group: 'A-B-A' },
  { v1: 'run', v2: 'ran', v3: 'run', vi: 'chạy', group: 'A-B-A' },
  // Nhóm A-B-B
  { v1: 'bring', v2: 'brought', v3: 'brought', vi: 'mang đến', group: 'A-B-B' },
  { v1: 'build', v2: 'built', v3: 'built', vi: 'xây dựng', group: 'A-B-B' },
  { v1: 'buy', v2: 'bought', v3: 'bought', vi: 'mua', group: 'A-B-B' },
  { v1: 'catch', v2: 'caught', v3: 'caught', vi: 'bắt lấy', group: 'A-B-B' },
  { v1: 'deal', v2: 'dealt', v3: 'dealt', vi: 'xử lý, giao dịch', group: 'A-B-B' },
  { v1: 'feel', v2: 'felt', v3: 'felt', vi: 'cảm thấy', group: 'A-B-B' },
  { v1: 'fight', v2: 'fought', v3: 'fought', vi: 'chiến đấu', group: 'A-B-B' },
  { v1: 'find', v2: 'found', v3: 'found', vi: 'tìm thấy', group: 'A-B-B' },
  { v1: 'flee', v2: 'fled', v3: 'fled', vi: 'chạy trốn', group: 'A-B-B' },
  { v1: 'get', v2: 'got', v3: 'got / gotten', vi: 'nhận được, trở nên', group: 'A-B-B' },
  { v1: 'hang', v2: 'hung (treo) / hanged (treo cổ)', v3: 'hung / hanged', vi: 'treo', group: 'A-B-B' },
  { v1: 'have', v2: 'had', v3: 'had', vi: 'có', group: 'A-B-B' },
  { v1: 'hear', v2: 'heard', v3: 'heard', vi: 'nghe', group: 'A-B-B' },
  { v1: 'hold', v2: 'held', v3: 'held', vi: 'giữ, tổ chức', group: 'A-B-B' },
  { v1: 'keep', v2: 'kept', v3: 'kept', vi: 'giữ gìn', group: 'A-B-B' },
  { v1: 'lay', v2: 'laid', v3: 'laid', vi: 'đặt, để, đẻ (trứng)', group: 'A-B-B' },
  { v1: 'lead', v2: 'led', v3: 'led', vi: 'dẫn dắt', group: 'A-B-B' },
  { v1: 'leave', v2: 'left', v3: 'left', vi: 'rời đi, để lại', group: 'A-B-B' },
  { v1: 'lend', v2: 'lent', v3: 'lent', vi: 'cho mượn', group: 'A-B-B' },
  { v1: 'lose', v2: 'lost', v3: 'lost', vi: 'đánh mất, thua', group: 'A-B-B' },
  { v1: 'make', v2: 'made', v3: 'made', vi: 'làm, chế tạo', group: 'A-B-B' },
  { v1: 'mean', v2: 'meant (/ment/)', v3: 'meant (/ment/)', vi: 'có nghĩa là', group: 'A-B-B' },
  { v1: 'meet', v2: 'met', v3: 'met', vi: 'gặp gỡ', group: 'A-B-B' },
  { v1: 'pay', v2: 'paid', v3: 'paid', vi: 'trả tiền', group: 'A-B-B' },
  { v1: 'say', v2: 'said (/sed/)', v3: 'said (/sed/)', vi: 'nói', group: 'A-B-B' },
  { v1: 'seek', v2: 'sought', v3: 'sought', vi: 'tìm kiếm', group: 'A-B-B' },
  { v1: 'sell', v2: 'sold', v3: 'sold', vi: 'bán', group: 'A-B-B' },
  { v1: 'send', v2: 'sent', v3: 'sent', vi: 'gửi đi', group: 'A-B-B' },
  { v1: 'sit', v2: 'sat', v3: 'sat', vi: 'ngồi', group: 'A-B-B' },
  { v1: 'sleep', v2: 'slept', v3: 'slept', vi: 'ngủ', group: 'A-B-B' },
  { v1: 'spend', v2: 'spent', v3: 'spent', vi: 'dành, tiêu xài', group: 'A-B-B' },
  { v1: 'stand', v2: 'stood', v3: 'stood', vi: 'đứng', group: 'A-B-B' },
  { v1: 'strike', v2: 'struck', v3: 'struck / stricken', vi: 'đánh, đình công', group: 'A-B-B' },
  { v1: 'teach', v2: 'taught', v3: 'taught', vi: 'dạy học', group: 'A-B-B' },
  { v1: 'tell', v2: 'told', v3: 'told', vi: 'kể, bảo', group: 'A-B-B' },
  { v1: 'think', v2: 'thought', v3: 'thought', vi: 'suy nghĩ', group: 'A-B-B' },
  { v1: 'understand', v2: 'understood', v3: 'understood', vi: 'hiểu', group: 'A-B-B' },
  { v1: 'win', v2: 'won', v3: 'won', vi: 'chiến thắng', group: 'A-B-B' },
  // Nhóm A-B-C
  { v1: 'arise', v2: 'arose', v3: 'arisen', vi: 'nảy sinh', group: 'A-B-C' },
  { v1: 'bear', v2: 'bore', v3: 'borne / born', vi: 'chịu đựng, sinh nở', group: 'A-B-C' },
  { v1: 'begin', v2: 'began', v3: 'begun', vi: 'bắt đầu', group: 'A-B-C' },
  { v1: 'bite', v2: 'bit', v3: 'bitten', vi: 'cắn', group: 'A-B-C' },
  { v1: 'blow', v2: 'blew', v3: 'blown', vi: 'thổi', group: 'A-B-C' },
  { v1: 'break', v2: 'broke', v3: 'broken', vi: 'làm vỡ', group: 'A-B-C' },
  { v1: 'choose', v2: 'chose', v3: 'chosen', vi: 'lựa chọn', group: 'A-B-C' },
  { v1: 'do', v2: 'did', v3: 'done', vi: 'làm', group: 'A-B-C' },
  { v1: 'draw', v2: 'drew', v3: 'drawn', vi: 'vẽ, kéo', group: 'A-B-C' },
  { v1: 'drink', v2: 'drank', v3: 'drunk', vi: 'uống', group: 'A-B-C' },
  { v1: 'drive', v2: 'drove', v3: 'driven', vi: 'lái xe', group: 'A-B-C' },
  { v1: 'eat', v2: 'ate', v3: 'eaten', vi: 'ăn', group: 'A-B-C' },
  { v1: 'fall', v2: 'fell', v3: 'fallen', vi: 'ngã, rơi', group: 'A-B-C' },
  { v1: 'fly', v2: 'flew', v3: 'flown', vi: 'bay', group: 'A-B-C' },
  { v1: 'forbid', v2: 'forbade', v3: 'forbidden', vi: 'cấm đoán', group: 'A-B-C' },
  { v1: 'forgive', v2: 'forgave', v3: 'forgiven', vi: 'tha thứ', group: 'A-B-C' },
  { v1: 'freeze', v2: 'froze', v3: 'frozen', vi: 'đóng băng', group: 'A-B-C' },
  { v1: 'give', v2: 'gave', v3: 'given', vi: 'tặng, đưa', group: 'A-B-C' },
  { v1: 'go', v2: 'went', v3: 'gone', vi: 'đi', group: 'A-B-C' },
  { v1: 'grow', v2: 'grew', v3: 'grown', vi: 'mọc, lớn lên', group: 'A-B-C' },
  { v1: 'hide', v2: 'hid', v3: 'hidden', vi: 'trốn, giấu', group: 'A-B-C' },
  { v1: 'know', v2: 'knew', v3: 'known', vi: 'biết', group: 'A-B-C' },
  { v1: 'lie (nằm)', v2: 'lay', v3: 'lain', vi: 'nằm xuống (lie nói dối -> lied)', group: 'A-B-C' },
  { v1: 'ride', v2: 'rode', v3: 'ridden', vi: 'cưỡi, đạp xe', group: 'A-B-C' },
  { v1: 'ring', v2: 'rang', v3: 'rung', vi: 'rung chuông', group: 'A-B-C' },
  { v1: 'rise', v2: 'rose', v3: 'risen', vi: 'mọc lên, tăng lên', group: 'A-B-C' },
  { v1: 'see', v2: 'saw', v3: 'seen', vi: 'nhìn thấy', group: 'A-B-C' },
  { v1: 'shake', v2: 'shook', v3: 'shaken', vi: 'lắc, rung', group: 'A-B-C' },
  { v1: 'show', v2: 'showed', v3: 'shown', vi: 'cho xem', group: 'A-B-C' },
  { v1: 'sing', v2: 'sang', v3: 'sung', vi: 'hát', group: 'A-B-C' },
  { v1: 'sink', v2: 'sank', v3: 'sunk', vi: 'chìm', group: 'A-B-C' },
  { v1: 'speak', v2: 'spoke', v3: 'spoken', vi: 'nói chuyện', group: 'A-B-C' },
  { v1: 'steal', v2: 'stole', v3: 'stolen', vi: 'ăn trộm', group: 'A-B-C' },
  { v1: 'swear', v2: 'swore', v3: 'sworn', vi: 'thề', group: 'A-B-C' },
  { v1: 'swim', v2: 'swam', v3: 'swum', vi: 'bơi lội', group: 'A-B-C' },
  { v1: 'take', v2: 'took', v3: 'taken', vi: 'lấy, đưa đi', group: 'A-B-C' },
  { v1: 'tear', v2: 'tore', v3: 'torn', vi: 'xé rách', group: 'A-B-C' },
  { v1: 'throw', v2: 'threw', v3: 'thrown', vi: 'ném', group: 'A-B-C' },
  { v1: 'wake', v2: 'woke', v3: 'woken', vi: 'thức dậy', group: 'A-B-C' },
  { v1: 'wear', v2: 'wore', v3: 'worn', vi: 'mặc, đeo', group: 'A-B-C' },
  { v1: 'write', v2: 'wrote', v3: 'written', vi: 'viết', group: 'A-B-C' }
];
