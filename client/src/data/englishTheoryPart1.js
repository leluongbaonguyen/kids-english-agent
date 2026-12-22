/**
 * englishTheoryPart1.js — Bách Khoa Lý Thuyết Tiếng Anh Siêu Chi Tiết (Phần 1: Chuyên đề 1 → 5)
 * Bao phủ từ A0 Starter → A2 Cơ Bản → B1–B2 Trung Cấp → C1–C2 Siêu Nâng Cao (IELTS 9.0 / TOEIC 990 / CPE).
 * Song ngữ EN ↔ VI, kèm Bảng so sánh, Từ dấu hiệu, Mẹo ghi nhớ, Bẫy thi & Tự kiểm tra nhanh.
 */

export const ENGLISH_THEORY_PART_1 = [
  {
    id: 'phonetics_rules',
    order: 1,
    icon: '🗣️',
    levelRange: 'A0 → C2',
    tier: 'basic',
    title: 'Ngữ Âm, Trọng Âm, Đuôi -s/-ed, Nối Âm & Ngữ Điệu Bản Xứ',
    subtitle: 'Phonetics, Word Stress, Suffix Rules, Connected Speech & Intonation',
    color: 'from-cyan-500 to-blue-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Làm chủ trọn bộ quy tắc phát âm đuôi -s/-es và -ed (kèm ngoại lệ tính từ /ɪd/), 8 quy tắc đánh trọng âm từ đa âm tiết, âm câm, nối âm/đồng hóa/nuốt âm và hệ thống ngữ điệu (Intonation) + trọng âm câu như người bản xứ.',
    topics: [
      {
        id: 'suffix_s_es',
        title: '1.1 Quy tắc phát âm đuôi -s / -es (Số nhiều, Sở hữu cách & Chia ngôi)',
        level: 'A1 → B2',
        bilingualSummary:
          'EN: Suffix -s/-es pronunciation depends on the final SOUND (IPA), not the final spelling letter. | VI: Phát âm đuôi -s/-es phụ thuộc vào ÂM CUỐI theo IPA, tuyệt đối không nhìn chữ cái cuối.',
        signalWords: ['-s', '-es', '-ce', '-ge', '-se', '-ze', '-sh', '-ch', '-x', 'houses /ˈhaʊzɪz/'],
        formulas: [
          '/s/ : Sau âm VÔ THANH (/p/, /t/, /k/, /f/, /θ/) — mẹo: "Thời Phong Kiến Phương Tây" (stops, cats, books, laughs, months)',
          '/ɪz/ : Sau âm XÌ / SIBILANT (/s/, /z/, /ʃ/, /ʒ/, /tʃ/, /dʒ/) — mẹo: "Sóng Gió Chẳng Sợ Zì" (buses, watches, washes, judges, roses)',
          '/z/ : Sau NGUYÊN ÂM & các âm HỮU THANH còn lại (/b, d, g, v, ð, m, n, ŋ, l, r/) — (plays, bags, calls, dreams, goes)'
        ],
        details: [
          'Nguyên tắc tối thượng: Luôn chuyển từ gốc về phiên âm IPA trước khi thêm -s/-es. Ví dụ: "laughs" kết thúc bằng chữ "gh" nhưng âm cuối là /f/ (vô thanh) → đọc /s/ (/lɑːfs/); "stomachs" chữ "ch" đọc /k/ → đọc /s/ (/ˈstʌməks/).',
          'Các chữ viết kết thúc bằng -ce, -ge, -se, -ze (câm "e") thường có âm cuối là /s/, /dʒ/, /z/ nên khi thêm -s tạo thêm 1 âm tiết /ɪz/: places /ˈpleɪsɪz/, changes /ˈtʃeɪndʒɪz/, freezes /ˈfriːzɪz/.',
          'Áp dụng GIỐNG HỆT cho sở hữu cách (\'s) và dạng viết tắt "is/has": Pat\'s /pæts/ (/s/), Bob\'s /bɒbz/ (/z/), George\'s /ˈdʒɔːdʒɪz/ (/ɪz/).',
          'Nhóm -th: Khi danh từ số ít tận cùng /θ/ (bath, path, mouth, youth, truth) sang số nhiều nhiều từ đổi thành /ðz/ (baths /bɑːðz/, mouths /maʊðz/) hoặc giữ /θs/ (months /mʌnθs/, myths /mɪθs/).',
          'Ngoại lệ kinh điển: "house" số ít là /haʊs/ (/s/) nhưng số nhiều "houses" biến phụ âm giữa thành /z/ → /ˈhaʊzɪz/ (KHÔNG phải /ˈhaʊsɪz/!).'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu 3 nhóm phát âm đuôi -s/-es',
          headers: ['Âm đuôi', 'Điều kiện âm cuối (IPA)', 'Mẹo nhớ', 'Ví dụ chuẩn IPA'],
          rows: [
            ['/s/', '/p, t, k, f, θ/ (vô thanh)', 'Thời Phong Kiến Phương Tây', 'cats /kæts/, laughs /lɑːfs/, cuffs /kʌfs/'],
            ['/ɪz/', '/s, z, ʃ, ʒ, tʃ, dʒ/ (âm xì)', 'Sóng Gió Chẳng Sợ Zì', 'boxes /ˈbɒksɪz/, dishes /ˈdɪʃɪz/, houses /ˈhaʊzɪz/'],
            ['/z/', 'Nguyên âm + /b, d, g, v, ð, m, n, ŋ, l, r/', 'Đặt tay lên cổ thấy rung', 'dogs /dɒɡz/, loves /lʌvz/, ploughs /plaʊz/']
          ]
        },
        examples: [
          { en: 'stops, cats, books, laughs, stomachs, months', vi: 'Đuôi /s/ — toàn bộ kết thúc bằng âm vô thanh /p, t, k, f, θ/' },
          { en: 'buses, watches, washes, oranges, boxes, bridges', vi: 'Đuôi /ɪz/ — tăng thêm 1 âm tiết sau âm xuýt /s, tʃ, ʃ, dʒ, ks/' },
          { en: 'plays, bags, calls, dreams, goes, houses, clothes', vi: 'Đuôi /z/ (chú ý ngoại lệ houses /ˈhaʊzɪz/)' },
          { en: "George's books are lying on Pat's desk beside Mike's bags.", vi: "Ứng dụng sở hữu cách: George's /ɪz/, Pat's /s/, Mike's /s/, bags /z/" }
        ],
        memoryTip: '💡 Đặt 2 ngón tay nhẹ lên thanh quản khi đọc âm cuối từ gốc: KHÔNG rung → /s/; Rung → /z/; Xì/chát (cần tách âm cho dễ đọc) → /ɪz/!',
        trap: '⚠️ Bẫy kinh điển: "coughs" (/kɒfs/ → /s/) vs "ploughs" (/plaʊz/ → /z/); "stomachs" (/ˈstʌməks/ → ch đọc /k/ nên đuôi là /s/, KHÔNG phải /ɪz/!); "houses" (/ˈhaʊzɪz/).',
        quickCheck: {
          q: 'Từ nào có đuôi -s/-es khác nhóm: A. laughs  B. stomachs  C. washes  D. myths?',
          a: 'C. washes (/ˈwɒʃɪz/ → /ɪz/)',
          explain: 'laughs (/f/), stomachs (/k/), myths (/θ/) đều là âm vô thanh → /s/. Riêng washes kết thúc /ʃ/ → /ɪz/.'
        }
      },
      {
        id: 'suffix_ed',
        title: '1.2 Quy tắc phát âm đuôi -ed & 12 Tính từ bất quy tắc đuôi /ɪd/',
        level: 'A1 → C1',
        bilingualSummary:
          'EN: Regular past/participle -ed takes /ɪd/, /t/, or /d/; specific -ed adjectives always stay /ɪd/. | VI: Đuôi -ed có 3 cách đọc theo âm cuối IPA, riêng nhóm 12 tính từ đặc biệt luôn đọc /ɪd/.',
        signalWords: ['-ed', 'naked', 'wicked', 'beloved', 'sacred', 'aged', 'learned', 'blessed', 'crooked'],
        formulas: [
          '/ɪd/ : Tận cùng bằng âm /t/ hoặc /d/ — mẹo: "Tiền Đô / Tình Đầu" (wanted, needed, decided, ended)',
          '/t/ : Tận cùng bằng âm VÔ THANH (/p/, /k/, /f/, /s/, /ʃ/, /tʃ/, /θ/) — mẹo: "Khi Sang Sông Chở Phà Phú Thứ"',
          '/d/ : Tận cùng bằng NGUYÊN ÂM & âm HỮU THANH còn lại (/b, g, v, z, ʒ, dʒ, ð, m, n, ŋ, l, r/) — (played, lived, raised, cleaned)'
        ],
        details: [
          'Quy tắc chính tả khi thêm -ed: (1) Tận cùng -e thêm -d (loved); (2) Phụ âm + y → ied (studied); (3) 1 nguyên âm + 1 phụ âm nhấn trọng âm → gấp đôi phụ âm (stopped, admitted, preferred; KHÔNG gấp đôi w/x/y: played, fixed); (4) Anh-Anh gấp đôi chữ "l" (travelled), Anh-Mỹ giữ 1 "l" (traveled).',
          'NHÓM 12 TÍNH TỪ ĐẶC BIỆT luôn đọc /ɪd/ bất chấp âm trước: naked /ˈneɪkɪd/ (trần trụi), wicked /ˈwɪkɪd/ (độc ác), beloved /bɪˈlʌvɪd/ (yêu dấu), sacred /ˈseɪkrɪd/ (thiêng liêng), aged /ˈeɪdʒɪd/ (già nua), learned /ˈlɜːnɪd/ (uyên bác), blessed /ˈblesɪd/ (được ban phước), crooked /ˈkrʊkɪd/ (cong queo), wretched /ˈretʃɪd/ (khốn khổ), dogged /ˈdɒɡɪd/ (ngoan cường), ragged /ˈræɡɪd/ (rách rưới), rugged /ˈrʌɡɪd/ (gồ ghề).',
          'Phân biệt chức năng từ loại: Khi làm ĐỘNG TỪ (V2/V3) vẫn đọc thường (/t/ hoặc /d/): "He learned /lɜːnd/ French" vs "a learned /ˈlɜːnɪd/ scholar"; "The wine has aged /eɪdʒd/" vs "an aged /ˈeɪdʒɪd/ man".',
          'Khi làm phó từ thêm -ly (allegedly, supposedly, reportedly, markedly), đuôi -ed trước -ly thường đọc rõ /ɪd/: markedly /ˈmɑːkɪdli/, supposedly /səˈpəʊzɪdli/.'
        ],
        comparisonTable: {
          title: 'So sánh động từ -ed vs tính từ đặc biệt -ɪd',
          headers: ['Từ', 'Khi là Động từ (V2/V3)', 'Khi là Tính từ đặc biệt', 'Nghĩa tính từ'],
          rows: [
            ['learned', '/lɜːnd/ (đã học)', '/ˈlɜːnɪd/', 'uyên bác, học thức cao'],
            ['aged', '/eɪdʒd/ (lão hóa / ở tuổi)', '/ˈeɪdʒɪd/', 'cao tuổi, già nua'],
            ['blessed', '/blest/ (ban phước)', '/ˈblesɪd/', 'thần thánh, may mắn'],
            ['dogged', '/dɒɡd/ (bám theo)', '/ˈdɒɡɪd/', 'kiên trì, ngoan cường']
          ]
        },
        examples: [
          { en: 'wanted, decided, invited, added, waited, painted', vi: 'Nhóm /ɪd/ — thêm 1 âm tiết vì gốc kết thúc bằng /t/ hoặc /d/' },
          { en: 'watched, washed, laughed, fixed, stopped, kissed, coughed', vi: 'Nhóm /t/ — sau âm vô thanh (fixed /fɪkst/, laughed /lɑːft/)' },
          { en: 'She is a learned professor who learned five languages.', vi: 'Tính từ learned /ˈlɜːnɪd/ vs Động từ learned /lɜːnd/' },
          { en: 'He is a boy aged ten helping an aged neighbor.', vi: 'aged ten /eɪdʒd/ vs an aged neighbor /ˈeɪdʒɪd/' }
        ],
        memoryTip: '💡 Nhớ câu thần chú tính từ /ɪd/: "Chú bé (aged) trần (naked) ác (wicked) rách (ragged) gù (crooked) nhưng được yêu (beloved), học giỏi (learned) và kiên cường (dogged) nơi đất thánh (sacred/blessed)!"',
        trap: '⚠️ Bẫy âm cuối chữ "x" và "se": "fixed" (âm cuối /s/ → /t/), "raised" (âm cuối /z/ → /d/), "used" (/juːzd/ động từ "dùng" vs /juːst/ trong "used to"!).',
        quickCheck: {
          q: 'Trong câu "His clothes were ragged and he walked on a crooked path", hai đuôi -ed đọc là gì?',
          a: 'Cả hai đều đọc /ɪd/: ragged /ˈræɡɪd/ và crooked /ˈkrʊkɪd/.',
          explain: 'Cả hai đều thuộc nhóm 12 tính từ bất quy tắc luôn phát âm đuôi -ed thành /ɪd/.'
        }
      },
      {
        id: 'word_stress',
        title: '1.3 8 Quy tắc vàng đánh trọng âm từ (Word Stress Rules)',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Word stress shifts meaning and rhythm across nouns, verbs, affixes, and compound words. | VI: Trọng âm quyết định nghĩa từ (REcord vs reCORD), nhịp điệu câu và ăn điểm trực tiếp trong mọi kỳ thi.',
        signalWords: ['-ee', '-eer', '-ese', '-tion', '-ic', '-ity', '-ate', '-ize', '-graphy', '-logy', 'Heteronyms'],
        formulas: [
          '1. Từ 2 âm tiết: Danh/Tính từ → Âm 1 (TAble, HAppy, DOCtor) | Động/Giới từ → Âm 2 (beGIN, reLAX, aBOVE)',
          '2. Hậu tố TỰ NHẬN trọng âm: -ee, -eer, -ese, -oo, -oon, -aire, -ique, -esque, -ette (employEE, enginEER, VietnamESE, techNIQUE)',
          '3. Hậu tố đẩy trọng âm ngay TRƯỚC nó (âm -1): -tion, -sion, -ic, -ical, -ity, -ia, -ious, -eous, -graphy, -logy (in-for-MA-tion, e-co-NO-mic, pho-TO-gra-phy)',
          '4. Hậu tố đẩy trọng âm CÁCH 1 âm về trước (âm -2): -ate, -ize/-ise, -ify, -cy, -ty, -phy, -gy, -al (CE-le-brate, OR-ga-nize, GE-o-gra-phy)',
          '5. Phụ tố trung tính (KHÔNG đổi trọng âm gốc): un-, im-, dis-, re-, -able, -ful, -less, -ment, -ness, -ly, -er, -or, -ing, -ed',
          '6. Danh từ ghép (N+N): Thường rơi ÂM 1 (BLACKboard, AIRport, GREENhouse) | Tính/Động từ ghép: Thường rơi ÂM 2 (well-KNOWN, overCOME, underSTAND)',
          '7. Từ có âm yếu /ə/, /ɪ/ (như a-, be-, o- đầu từ hoặc -ow/-er/-en cuối từ): Trọng âm KHÔNG rơi vào âm /ə/ (aGREE, beLOW, DOCtor, WINdow)',
          '8. Heteronyms (Cùng chữ, khác loại từ): Danh/Tính từ → Âm 1 | Động từ → Âm 2 (REcord/reCORD, PREsent/preSENT, PROtest/proTEST, OBject/obJECT)'
        ],
        details: [
          'Trọng âm phụ (Secondary Stress /ˌ/): Từ dài 4–5 âm tiết luôn có 1 trọng âm chính (ˈ) và 1 trọng âm phụ (ˌ) cách nhau tối thiểu 1 âm để giữ nhịp xen kẽ: /ˌɪn.fəˈmeɪ.ʃən/, /ˌɒp.əˈtjuː.nə.ti/.',
          'Bộ 3 biến đổi trọng âm nổi tiếng: PHO-to-graph (âm 1) → pho-TO-gra-phy (âm 2) → pho-to-GRA-phic (âm 3); E-co-no-my (âm 2) → e-co-NO-mic (âm 3).',
          'Mẹo phân biệt "greenhouse" (nhà kính trồng cây — âm 1) vs "green house" (ngôi nhà màu xanh — nhấn cả 2, mạnh ở house); "BLACKbird" (chim sáo đen) vs "black BIRD" (con chim màu đen).'
        ],
        comparisonTable: {
          title: 'Cặp Heteronyms kinh điển (Danh/Tính từ âm 1 ↔ Động từ âm 2)',
          headers: ['Từ', 'Danh từ / Tính từ (Âm 1)', 'Động từ (Âm 2)', 'Nghĩa tương ứng'],
          rows: [
            ['record', 'REcord /ˈrek.ɔːd/', 'reCORD /rɪˈkɔːd/', 'đĩa ghi âm / thu âm'],
            ['present', 'PREsent /ˈprez.ənt/', 'preSENT /prɪˈzent/', 'món quà, hiện tại / trình bày'],
            ['produce', 'PROduce /ˈprɒd.juːs/', 'proDUCE /prəˈdjuːs/', 'nông sản / sản xuất'],
            ['desert', 'DEsert /ˈdez.ət/', 'deSERT /dɪˈzɜːt/', 'sa mạc / bỏ rơi (≠ dessert /dɪˈzɜːt/ món tráng miệng)'],
            ['permit', 'PERmit /ˈpɜː.mɪt/', 'perMIT /pəˈmɪt/', 'giấy phép / cho phép']
          ]
        },
        examples: [
          { en: 'I bought a record and decided to record a song yesterday.', vi: 'Danh từ REcord /ˈrekɔːd/ vs Động từ reCORD /rɪˈkɔːd/' },
          { en: 'economic, Japanese, referee, photography, certificate, opportunity', vi: 'e-co-NO-mic, Ja-pa-NESE, re-fe-REE, pho-TO-gra-phy, cer-TI-fi-cate, op-por-TU-ni-ty' },
          { en: 'The photographer took a photographic portrait of the volcano.', vi: 'Chuyển dịch trọng âm theo hậu tố: PHOtograph → phoTOgrapher → photoGRAphic' }
        ],
        memoryTip: '💡 Nhìn từ cuối lên đầu: gặp -tion/-ic/-ity lùi 1 âm; gặp -ee/-eer/-ese/-ique chốt luôn tại nó; còn -ate/-ize/-cy lùi 2 âm!',
        trap: '⚠️ Ngoại lệ đuôi -ic rơi âm 1: POlitics, ARabic, CAtholic, LUnatic, HEretic, RHEToric. Ngoại lệ 2 âm tiết N rơi âm 2: maCHINE, poLICE, hoTEL, aDVICE, caNAL. Ngoại lệ -y: comMITtee (âm 2), cemeTEry/CEmetery.',
        quickCheck: {
          q: 'Đánh trọng âm chính của: A. photography  B. photographic  C. photograph?',
          a: 'A. phoTOgraphy (âm 2) • B. photoGRAphic (âm 3) • C. PHOtograph (âm 1).',
          explain: '-graphy và -ic kéo trọng âm vào ngay âm tiết đứng liền trước nó.'
        }
      },
      {
        id: 'silent_connected',
        title: '1.4 Âm câm (Silent Letters), Nối âm, Đồng hóa & Nuốt âm (Connected Speech)',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Fluent native speech links, reduces, assimilates, and drops sounds smoothly across word boundaries. | VI: Người bản xứ nói trôi chảy nhờ nối âm, biến âm thành Schwa /ə/, đồng hóa âm và nuốt âm.',
        signalWords: ['kn-', 'wr-', '-mb', '-bt', 'C+V linking', 'Flap T', 'Glottal Stop', 'Schwa /ə/'],
        formulas: [
          'Âm câm kinh điển: k (know, knee, knife) | w (write, wrong, sword, answer) | b (climb, thumb, bomb, debt, doubt, subtle, plumber) | l (half, calm, walk, talk, salmon, could) | h (hour, honest, heir, ghost, vehicle) | t (castle, listen, often, whistle, ballet) | g/p (sign, foreign, psychology, receipt)',
          'C + V Linking (Phụ âm nối Nguyên âm): "turn off" → /tɜːr nɒf/ | "check it out" → /tʃe kɪ taʊt/ | "an apple" → /ə næp.əl/',
          'V + V Intrusive /j/ & /w/: /iː, eɪ, aɪ, ɔɪ/ + V → chèn /j/ ("I am" → /aɪ jæm/); /uː, əʊ, aʊ/ + V → chèn /w/ ("go out" → /ɡəʊ waʊt/)',
          'Assimilation (Đồng hóa): /t/ + /j/ → /tʃ/ ("want you", "meet you") | /d/ + /j/ → /dʒ/ ("did you", "could you") | /s/ + /j/ → /ʃ/ ("miss you") | /z/ + /j/ → /ʒ/ ("as yet")',
          'Elision (Nuốt âm): /t, d/ kẹp giữa 2 phụ âm biến mất ("next please" → /neks pliːz/, "old man" → /əʊl mæn/, "handbag" → /ˈhænbæɡ/)'
        ],
        details: [
          'Âm Schwa /ə/ chiếm ~30% toàn bộ nguyên âm tiếng Anh nói! Các từ chức năng (function words) hầu hết đọc ở Weak Form: a /ə/, an /ən/, the /ðə/, for /fə/, to /tə/, of /əv/, can /kən/, at /ət/, from /frəm/, and /ən/.',
          'Strong Form chỉ xuất hiện khi (1) Nhấn mạnh đối lập ("I said TO him, not AT him"), (2) Đứng cuối câu ("Where are you FROM? /frɒm/"), hoặc (3) Đọc tách riêng lẻ.',
          'Flap T (Giọng Anh-Mỹ): Chữ t/tt/d giữa 2 nguyên âm (âm sau không nhấn) lướt nhẹ thành âm /ɾ/ giống chữ "đ/r" nhanh: water, better, city, put it on (/pʊdɪdɒn/).',
          'Glottal Stop /ʔ/: Trước âm /n/ không nhấn (mountain, button, kitten, important), luồng hơi bị chặn ở thanh quản thay vì bật mạnh /t/.'
        ],
        comparisonTable: {
          title: 'Strong Form vs Weak Form của các từ chức năng hay nghe nhầm',
          headers: ['Từ', 'Strong Form (Nhấn / Cuối câu)', 'Weak Form (Nói tự nhiên)', 'Ví dụ nối âm'],
          rows: [
            ['of', '/ɒv/', '/əv/ hoặc /ə/', 'a cup of tea → /ə kʌp ə tiː/'],
            ['can', '/kæn/', '/kən/', 'I can swim → /aɪ kən swɪm/ (khác can\'t /kɑːnt/)'],
            ['to', '/tuː/', '/tə/ (trước C), /tu/ (trước V)', 'go to work → /ɡəʊ tə wɜːk/'],
            ['have', '/hæv/', '/əv/', 'should have → /ʃʊdəv/']
          ]
        },
        examples: [
          { en: 'Did you get an honest answer on time?', vi: 'Đồng hóa + nối âm + h câm: Did you /ˈdɪdʒuː/, get an /ɡetən/, honest /ˈɒnɪst/' },
          { en: 'I want to go out and check it out with you.', vi: 'Chèn /w/ (go out), nối C+V (check it out), đồng hóa (with you)' },
          { en: 'The plumber climbed up the castle stairs in silence.', vi: 'plumber & climbed (b câm), castle (t câm)' }
        ],
        memoryTip: '💡 Luyện nghe "Shadowing": Đừng tách rời từng chữ như robot — hãy đọc cả cụm như 1 từ dài duy nhất nối liền hơi giữa các từ nội dung (Content Words)!',
        trap: '⚠️ Đừng bao giờ đọc chữ "b" trong subtle/doubt/plumber, chữ "p" trong receipt (/rɪˈsiːt/), chữ "t" trong ballet (/ˈbæleɪ/)/debris (/ˈdebriː/), hay chữ "l" trong salmon (/ˈsæmən/)!',
        quickCheck: {
          q: 'Trong cụm "Could you pass me a cup of tea?", những hiện tượng nối/biến âm nào xuất hiện?',
          a: 'Could you → /ˈkʊdʒuː/ (đồng hóa /d/+/j/) và cup of → /ˈkʌpəv/ (nối C+V + weak form /əv/).',
          explain: 'Khi /d/ gặp /j/ đồng hóa thành /dʒ/, còn giới từ "of" ở vị trí không nhấn giảm về Schwa /əv/.'
        }
      },
      {
        id: 'intonation_sentence_stress',
        title: '1.5 Trọng Âm Câu (Sentence Stress) & 5 Quy Tắc Ngữ Điệu (Intonation)',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: English is stress-timed: content words carry rhythm while pitch contours signal attitude and grammar. | VI: Tiếng Anh là ngôn ngữ nhịp trọng âm: từ nội dung nhấn mạnh, đường lên/xuống giọng quyết định ý định giao tiếp.',
        signalWords: ['Falling ↘', 'Rising ↗', 'Fall-Rise ↘↗', 'Content vs Function Words', 'Tag Question Pitch'],
        formulas: [
          'Content Words (NHẤN MẠNH): Danh từ, Động từ chính, Tính từ, Trạng từ, Từ để hỏi (Wh-), Từ phủ định (not/never/can\'t)',
          'Function Words (ĐỌC LƯỚT): Mạo từ (a/an/the), Giới từ (in/on/at/of), Đại từ, Trợ động từ khẳng định (is/was/have/can), Liên từ (and/but/or)',
          'Ngữ điệu Xuống (↘): Câu trần thuật, Câu mệnh lệnh, Câu cảm thán, Câu hỏi Wh- (What time is it? ↘)',
          'Ngữ điệu Lên (↗): Câu hỏi Yes/No (Are you ready? ↗), Hỏi lại chưa nghe rõ, Thể hiện ngạc nhiên',
          'Ngữ điệu Xuống–Lên (↘↗): Lịch sự ngập ngừng, Phản bác nhẹ ("Well, I guess so... ↘↗"), Liệt kê chưa hết (apples ↗, bananas ↗, and oranges ↘)'
        ],
        details: [
          'Câu hỏi Đuôi (Tag Question) đổi NGHĨA theo ngữ điệu: Lên giọng cuối câu (↗) = Thật sự không chắc, muốn hỏi thông tin; Xuống giọng cuối câu (↘) = Chắc chắn rồi, chỉ muốn người nghe đồng tình ("Nice weather, isn\'t it? ↘").',
          'Contrastive Stress (Trọng âm đối lập): Đổi từ được nhấn trong cùng 1 câu sẽ đổi hoàn toàn ý nghĩa! VD: "I didn\'t say HE stole the money" (tôi nói người khác) vs "I didn\'t say he stole the MONEY" (tôi nói anh ấy trộm thứ khác).',
          'Nhấn điệu trong câu hỏi lựa chọn (Alternative Question): Lên giọng ở lựa chọn đầu, XUỐNG giọng ở lựa chọn cuối ("Would you like TEA ↗ or COFfee? ↘"). Nếu lên giọng ở cuối nghĩa là hỏi Yes/No ("Bạn có muốn uống trà hay cà phê gì không?").'
        ],
        comparisonTable: {
          title: 'Ma trận Ngữ điệu chuẩn bản xứ (Pitch Contours)',
          headers: ['Loại câu', 'Hướng giọng', 'Ví dụ', 'Sắc thái'],
          rows: [
            ['Trần thuật / Mệnh lệnh', '↘ Xuống', 'Open the window. ↘', 'Hoàn tất, dứt khoát'],
            ['Câu hỏi Wh-', '↘ Xuống', 'Where do you live? ↘', 'Hỏi thông tin trực tiếp'],
            ['Câu hỏi Yes/No', '↗ Lên', 'Do you like sushi? ↗', 'Chờ trả lời Có/Không'],
            ['Tag (chắc chắn)', '↘ Xuống', "You're coming, aren't you? ↘", 'Rủ xác nhận đồng tình'],
            ['Tag (thật sự hỏi)', '↗ Lên', "You're coming, aren't you? ↗", 'Đang băn khoăn chưa rõ']
          ]
        },
        examples: [
          { en: 'What are you doing this weekend?', vi: 'Câu hỏi Wh- chuẩn: XUỐNG giọng ở "weekend" ↘; lướt nhẹ "are you"' },
          { en: 'Would you like tea or coffee?', vi: 'Lựa chọn: lên giọng ở "tea" ↗, xuống giọng dứt khoát ở "coffee" ↘' },
          { en: "It's a lovely day, isn't it?", vi: 'Hỏi đồng tình: xuống giọng ở "isn\'t it?" ↘' }
        ],
        memoryTip: '💡 Lên giọng = "Chưa xong / Còn mở / Cần xác nhận"; Xuống giọng = "Đã xong / Đủ ý / Dứt khoát"!',
        trap: '⚠️ Người Việt hay lên giọng ở cuối câu hỏi Wh- ("Where are you going? ↗" nghe như tra khảo hoặc hỏi lại!). Mặc định Wh- question LUÔN xuống giọng ↘.',
        quickCheck: {
          q: 'Trong câu liệt kê "I bought apples, milk, eggs, and bread", ngữ điệu của 4 danh từ là gì?',
          a: 'apples ↗, milk ↗, eggs ↗, and bread ↘.',
          explain: 'Mọi mục chưa kết thúc đều lên nhẹ (↗) để báo hiệu "còn nữa", mục cuối cùng hạ giọng (↘) báo kết thúc câu.'
        }
      }
    ]
  },
  {
    id: 'parts_of_speech',
    order: 2,
    icon: '🧩',
    levelRange: 'A1 → C2',
    tier: 'basic',
    title: '9 Từ Loại Toàn Tập, Mạo Từ, Đại Từ, Lượng Từ, OSASCOMP & Cấu Tạo Từ',
    subtitle: 'Parts of Speech, Articles, Pronouns, Quantifiers, OSASCOMP & Word Formation',
    color: 'from-emerald-500 to-teal-600',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    summary:
      'Bao phủ trọn vẹn 9 từ loại: Danh từ đặc biệt & Mạo từ a/an/the/Ø, Tính từ OSASCOMP & cặp trạng từ dễ nhầm, Giới từ & Word Formation, Hệ thống Đại từ (Other/Another/Reflexive) và Lượng từ chuẩn A1→C2.',
    topics: [
      {
        id: 'nouns_articles',
        title: '2.1 Danh từ đặc biệt, Số nhiều bất quy tắc & Hệ thống Mạo từ a / an / the / Ø',
        level: 'A1 → C2',
        bilingualSummary:
          'EN: Mastering countable/uncountable nouns, Latin/Greek plurals, and a/an/the/zero article eliminates 30% of IELTS writing errors. | VI: Nắm chắc danh từ đếm được/không đếm được, số nhiều học thuật và mạo từ xóa bỏ tới 30% lỗi viết IELTS.',
        signalWords: ['advice', 'information', 'news', 'luggage', 'criteria', 'phenomena', 'a university', 'an hour', 'Zero Article'],
        formulas: [
          'Danh từ KHÔNG đếm được (luôn V số ít, KHÔNG a/an, KHÔNG -s): advice, information, news, luggage, baggage, furniture, equipment, knowledge, traffic, homework, research, progress, weather, evidence, behavior',
          'Số nhiều học thuật Latin/Hy Lạp: phenomenon→phenomena | criterion→criteria | datum→data | medium→media | bacterium→bacteria | thesis→theses | crisis→crises | analysis→analyses | index→indices | syllabus→syllabi',
          'a + ÂM phụ âm (a university /juː/, a European, a one-way street /w/) | an + ÂM nguyên âm (an hour /aʊ/, an honest boy /ɒ/, an MP3 /em/, an X-ray /eks/)',
          'THE + vật duy nhất (the sun), đã nhắc trước đó, so sánh nhất, số thứ tự, nhạc cụ (play the piano), sông/biển/đại dương/dãy núi/quần đảo/tên nước có Republic/Kingdom/States (the USA, the Alps, the Mekong River)',
          'Ø (Zero Article) + danh từ chung nói khái quát, bữa ăn (have breakfast), thể thao (play football), ngôn ngữ (English), môn học, tên núi/hồ đơn (Mount Everest, Lake Baikal), by + phương tiện (by bus / on foot)'
        ],
        details: [
          'Nhóm danh từ LUÔN Ở SỐ NHIỀU (V số nhiều): glasses, scissors, trousers, jeans, pants, shorts, binoculars, belongings, savings, surroundings, congratulations, thanks, goods, police, cattle, people (chú ý "a pair of scissors IS...").',
          'Địa điểm công cộng dùng THE vs KHÔNG THE: go to school / hospital / prison / church / bed / university (đúng công năng chính: đi học, nằm viện, thụ án, ngủ → KHÔNG the) vs go to the school / the hospital (đến thăm, sửa chữa, làm việc → CÓ the).',
          'Sở hữu cách (\'s / \'): Số ít + \'s (the child\'s toy); số nhiều tận cùng -s + \' (the students\' books); số nhiều không -s + \'s (children\'s books); sở hữu chung → \'s ở người cuối (Tom and Jerry\'s room); sở hữu riêng → \'s ở cả hai (Tom\'s and Jerry\'s cars).',
          'Danh từ có 2 dạng nghĩa khác nhau khi đếm được vs không đếm được: paper (giấy vs "a paper" = tờ báo/bài luận), glass (thủy tinh vs "a glass" = cái ly), hair (mái tóc vs "a hair" = 1 sợi tóc), experience (kinh nghiệm vs "an experience" = 1 trải nghiệm), work (công việc vs "a work of art" = tác phẩm).'
        ],
        comparisonTable: {
          title: 'Danh từ bẫy số ít / số nhiều / không đếm được',
          headers: ['Nhóm', 'Ví dụ tiêu biểu', 'Động từ chia', 'Đơn vị đếm thay thế'],
          rows: [
            ['Không đếm được', 'advice, news, luggage, furniture', 'Số ít (is/has)', 'a piece of advice / an item of luggage'],
            ['Đuôi -s nhưng số ít', 'news, physics, economics, measles, billiards', 'Số ít (is/has)', 'không đếm trực tiếp'],
            ['Luôn số nhiều', 'scissors, trousers, police, cattle, goods', 'Số nhiều (are/have)', 'a pair of scissors (+ V ít)'],
            ['Tập hợp (Collective)', 'team, family, committee, government', 'Ít (nguyên khối) / Nhiều (từng cá nhân)', 'the team IS winning / ARE arguing']
          ]
        },
        examples: [
          { en: 'She gave me a useful piece of advice about applying to an honest university.', vi: 'a useful (/j/), piece of advice (không nói an advice), an honest (/ɒ/)' },
          { en: 'He went to hospital as a patient, while I went to the hospital to visit him.', vi: 'Khác biệt nghĩa sâu sắc của "the" trước nơi công cộng' },
          { en: 'Those phenomena are measured against strict scientific criteria.', vi: 'phenomena (số nhiều của phenomenon) & criteria (số nhiều của criterion)' }
        ],
        memoryTip: '💡 Chọn "a" hay "an" → ĐỌC THÀNH TIẾNG chữ cái đầu, đừng nhìn mặt chữ! /j, w/ → "a"; /a, e, i, o, u, ɒ/ → "an".',
        trap: '⚠️ "news", "mathematics", "economics", "diabetes", "the United States" đều có đuôi -s nhưng là SỐ ÍT! Ngược lại "data / media / criteria / phenomena" là số nhiều gốc Latin (dù văn nói Mỹ hiện đại đôi khi dùng "data is").',
        quickCheck: {
          q: 'Sửa 2 lỗi trong câu: "The professor gave us many useful informations and a good criteria."',
          a: '"much useful information" (hoặc "many pieces of useful information") và "good criteria" (hoặc "a good criterion").',
          explain: 'information là danh từ không đếm được; criteria là số nhiều của criterion.'
        }
      },
      {
        id: 'adj_adv_osascomp',
        title: '2.2 Tính từ (-ing vs -ed), Trật tự OSASCOMP & Cặp Trạng từ dễ nhầm',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Adjective order follows OSASCOMP; -ing describes the cause while -ed describes the feeling. | VI: Thứ tự nhiều tính từ tuân theo OSASCOMP; đuôi -ing nói bản chất gây ra, -ed nói cảm xúc người chịu tác động.',
        signalWords: ['OSASCOMP', '-ing vs -ed', 'Linking Verbs', 'hard vs hardly', 'late vs lately', 'near vs nearly', 'high vs highly'],
        formulas: [
          'OSASCOMP: Opinion (Ý kiến) → Size (Cỡ) → Age (Tuổi) → Shape (Hình) → Color (Màu) → Origin (Xuất xứ) → Material (Chất liệu) → Purpose (Mục đích) + NOUN',
          'Đuôi -ING (tác nhân gây ra): interesting, boring, tiring, exhausting, fascinating | Đuôi -ED (cảm xúc nhận vào): interested, bored, tired, exhausted, fascinated',
          'Linking Verbs + ADJ (KHÔNG + ADV): be, become, get, seem, appear, look, sound, smell, taste, feel, remain, stay, grow, prove',
          'Cặp trạng từ 2 nghĩa: hard (chăm chỉ) ≠ hardly (hầu như không) | late (muộn) ≠ lately (gần đây) | near (gần) ≠ nearly (suýt/gần như) | high (cao) ≠ highly (rất/đánh giá cao) | wide (rộng) ≠ widely (rộng rãi) | free (miễn phí) ≠ freely (tự do)'
        ],
        details: [
          'Tính từ tận cùng "-ly" (KHÔNG phải trạng từ!): friendly, lovely, lonely, lively, silly, ugly, cowardly, elderly, costly, likely, daily/weekly/monthly → muốn làm trạng từ dùng "in a friendly way/manner".',
          'Thang độ trạng từ mức độ: barely/hardly (hầu như không) < fairly (khá — tích cực nhẹ) < quite (khá/hoàn toàn) < rather (khá — thường mang ý chê hoặc bất ngờ) < very/extremely/utterly (vô cùng).',
          'Tính từ phân cực (Gradable vs Non-gradable/Extreme Adj): "very/extremely" chỉ đi với tính từ thường (very cold, very big); KHÔNG đi với tính từ cực đại — phải dùng "absolutely/completely/totally" (absolutely freezing, completely exhausted, utterly exhausted).',
          'Vị trí trạng từ tần suất (always, usually, often, sometimes, rarely, seldom, never): TRƯỚC động từ thường, SAU "to be" và SAU trợ động từ đầu tiên (He has never been late).',
          'Tính từ chỉ đứng SAU linking verb (Predicative-only): afraid, alike, alive, alone, asleep, awake, aware (KHÔNG nói "an asleep baby" → nói "a sleeping baby"!).'
        ],
        comparisonTable: {
          title: 'OSASCOMP — Bảng giải mã 8 tầng thứ tự tính từ',
          headers: ['Chữ cái', 'Nhóm nghĩa', 'Ví dụ', 'Thứ tự'],
          rows: [
            ['O', 'Opinion (Quan điểm)', 'beautiful, ugly, smart, lovely', '1 (gần mạo từ nhất)'],
            ['S', 'Size (Kích thước)', 'big, tiny, huge, small', '2'],
            ['A', 'Age (Độ tuổi)', 'new, old, ancient, young', '3'],
            ['S', 'Shape (Hình dáng)', 'round, square, flat, oval', '4'],
            ['C', 'Color (Màu sắc)', 'red, pink, turquoise, dark blue', '5'],
            ['O', 'Origin (Nguồn gốc)', 'Vietnamese, Japanese, Italian', '6'],
            ['M', 'Material (Chất liệu)', 'silk, wooden, cotton, golden', '7'],
            ['P', 'Purpose (Mục đích)', 'sleeping (bag), running (shoes), dining (table)', '8 (sát danh từ nhất)']
          ]
        },
        examples: [
          { en: 'She bought a beautiful small new round pink Japanese silk sleeping bag.', vi: 'Chuẩn 8 tầng OSASCOMP: Opinion→Size→Age→Shape→Color→Origin→Material→Purpose' },
          { en: 'The documentary was fascinating, so the audience felt deeply inspired.', vi: 'fascinating (bản chất bộ phim) vs inspired (cảm xúc khán giả) + trạng từ chỉ cách thức' },
          { en: 'We were absolutely exhausted after working hard, and we could hardly stand.', vi: 'absolutely + extreme adj (exhausted); working hard (chăm) vs hardly (hầu như không)' }
        ],
        memoryTip: '💡 Nhớ OSASCOMP bằng câu Việt: "Ông Sáu Ăn Súp Cua Ở Miền Phú Quốc" (Opinion-Size-Age-Shape-Color-Origin-Material-Purpose)!',
        trap: '⚠️ "hardly, scarcely, barely, seldom, rarely, little, few" mang nghĩa PHỦ ĐỊNH → KHÔNG thêm "not" trong cùng mệnh đề và câu hỏi đuôi phải KHẲNG ĐỊNH ("She hardly ever smiles, does she?"). Cấm viết "very freezing" hoặc "an afraid boy"!',
        quickCheck: {
          q: 'Sửa lỗi: "She smiled friendly and felt very freezing after the bored movie."',
          a: '"She smiled in a friendly way and felt absolutely freezing after the boring movie."',
          explain: 'friendly là tính từ; freezing là tính từ cực đại (dùng absolutely); movie là tác nhân gây chán (boring).'
        }
      },
      {
        id: 'prepositions_wordform',
        title: '2.3 Giới từ Chuẩn (Time/Place/Collocation) & Cấu Tạo Từ (Word Formation)',
        level: 'A2 → C2',
        bilingualSummary:
          'EN: Prepositions anchor exact space/time; suffix patterns predict noun, verb, adjective, and adverb slots in exams. | VI: Giới từ định vị thời gian–không gian chính xác; nhận diện vị trí + hậu tố giúp ăn trọn điểm bài Word Formation.',
        signalWords: ['AT/ON/IN', 'in time vs on time', 'by vs until', 'for vs during', 'between vs among', '-tion', '-able', '-ize'],
        formulas: [
          'THỜI GIAN: AT (giờ, mốc ngắn: at 7am, at noon, at night, at Christmas, at the moment) | ON (ngày, thứ, buổi có ngày: on Monday, on May 5th, on a sunny morning) | IN (tháng, mùa, năm, thế kỷ, buổi chung: in July, in 2026, in the morning)',
          'NƠI CHỐN: AT (điểm cụ thể: at the bus stop, at 12 Lê Lợi St.) | ON (bề mặt, đường phố, phương tiện lớn đi lại được: on the wall, on Tran Phu St., on a bus/train/plane) | IN (không gian khép kín, thành phố, nước, xe con: in the box, in Hanoi, in a car/taxi)',
          'NOUN slots (sau a/an/the, Adj, sở hữu cách, lượng từ, giới từ): -tion, -sion, -ment, -ness, -ity, -ance/-ence, -ship, -hood, -ism, -ist, -er/-or, -al (arrival)',
          'ADJ slots (trước N, sau Linking Verb, sau make/find/keep + O): -ful, -less, -ous, -ive, -able/-ible, -al, -ic, -ical, -ent/-ant, -ary, -ish',
          'VERB slots (sau S, modal, to, let/make O): -ize/-ise, -ate, -ify, -en, tiền tố en-/be- (enrich, widen, simplify, modernize, activate)',
          'ADV slots (bổ nghĩa V, Adj, Adv, hoặc đầu câu): Adj + -ly (chú ý ngoại lệ: good→well, fast→fast, hard→hard, late→late, early→early)'
        ],
        details: [
          'Phân biệt cặp giới từ siêu hay thi: In time (kịp giờ để không lỡ việc) vs On time (đúng boong giờ hẹn); At the end of (vị trí/thời điểm cuối của 1 vật/sự kiện) vs In the end (cuối cùng thì = finally); In front of (phía trước ở ngoài) vs In the front of (ở hàng đầu bên trong); Between (2 đối tượng hoặc từng cặp rõ rệt) vs Among (3+ hòa lẫn).',
          'By + mốc thời gian (muộn nhất trước mốc: finish by Friday) vs Until/Till + mốc (liên tục kéo dài đến mốc: wait until Friday); For + khoảng thời lượng (for 2 weeks) vs During + danh từ sự kiện/giai đoạn (during the holiday — KHÔNG dùng during + số đếm!).',
          'Across (băng qua bề mặt 2D: swim across the river) vs Through (đi xuyên qua không gian 3D: walk through the tunnel/forest) vs Over (vượt phía trên).',
          'Direct Transitive Verbs (Động từ KHÔNG nhận giới từ đi sau!): discuss (+ O, KHÔNG about), marry (+ sb, KHÔNG with), enter (+ a room, KHÔNG into khi đi vào), approach, emphasize, mention, attend, reach, resemble, comprise, lack (v).'
        ],
        comparisonTable: {
          title: 'Ma trận cặp giới từ dễ nhầm nhất',
          headers: ['Cặp', 'Giới từ A', 'Giới từ B', 'Ví dụ phân biệt'],
          rows: [
            ['in time / on time', 'in time = kịp lúc', 'on time = đúng giờ chính xác', 'arrived in time for the flight / train left on time'],
            ['by / until', 'by = hạn chót trước mốc', 'until = duy trì tới mốc', 'Submit by 5 PM / Stay here until 5 PM'],
            ['for / during', 'for + khoảng thời gian', 'during + danh từ sự kiện', 'for three days / during the summer vacation'],
            ['made of / from', 'of = còn thấy chất liệu gốc', 'from = biến đổi hóa học', 'table made of wood / paper made from wood']
          ]
        },
        examples: [
          { en: 'We arrived at the airport just in time on a cold Monday morning in December.', vi: 'Chuỗi giới từ: at (điểm), in time (kịp lúc), on (ngày+buổi), in (tháng)' },
          { en: 'Technological innovations have dramatically enriched modern education.', vi: 'Word Formation: Adj (Technological) + N (innovations) + Adv (dramatically) + V (enriched)' },
          { en: 'We discussed the proposal thoroughly before entering the conference hall.', vi: 'discuss & enter là ngoại động từ trực tiếp — KHÔNG chèn "about" hay "into"' }
        ],
        memoryTip: '💡 Tháp AT–ON–IN: Mũi nhọn siêu cụ thể = AT; Bề mặt / 1 ngày = ON; Khoảng rộng bao trùm = IN!',
        trap: '⚠️ Cấm viết "enter into the room", "discuss about", "marry with", "emphasize on", "lack of" (khi lack là động từ: "We lack funding" — chỉ có "lack of" khi lack là DANH TỪ: "a lack of funding"!).',
        quickCheck: {
          q: 'Chọn giới từ đúng: "Please return this book ___ Friday; I will be in the library ___ the break."',
          a: 'by Friday • during the break.',
          explain: 'by chỉ hạn chót trước mốc thời gian; during đi trước danh từ chỉ sự kiện/giai đoạn.'
        }
      },
      {
        id: 'pronouns_complete',
        title: '2.4 Hệ Thống Đại Từ Toàn Tập & Phân Biệt Other / Another / The Other / Ones',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: Pronouns eliminate repetition; distinguishing another/other/the other/others prevents classic exam errors. | VI: Đại từ giúp câu mạch lạc; phân biệt chính xác another/other/the other/others & đại từ phản thân trị dứt điểm bẫy ngữ pháp.',
        signalWords: ['another', 'other', 'the other', 'others', 'the others', 'myself', 'each other', 'one another'],
        formulas: [
          'Another + N đếm được số ít (hoặc + số + N nhiều: another two days) = thêm MỘT cái nữa không xác định',
          'Other + N số nhiều / N không đếm được = những cái khác nói chung (other students, other information)',
          'The other + N ít (cái còn lại trong 2) | The other + N nhiều (những cái còn lại trong tập xác định)',
          'Others (= other + N nhiều, đứng 1 mình không kèm N) | The others (= the other + N nhiều, TẤT CẢ những cái còn lại xác định)',
          'Đại từ phản thân (myself, yourself, himself, herself, itself, ourselves, yourselves, themselves): (1) Chủ ngữ = Tân ngữ (He hurt himself); (2) Nhấn mạnh (I did it myself); (3) BY + phản thân = một mình (= alone / on one\'s own)'
        ],
        details: [
          'Phân biệt Đại từ sở hữu (mine, yours, his, hers, ours, theirs — đứng MỘT MÌNH, thay thế cho cả tính từ sở hữu + danh từ: "Your bag is heavier than mine") ≠ Tính từ sở hữu (my, your, his, her, its, our, their — PHẢI đứng trước danh từ).',
          'Đừng nhầm "its" (của nó — sở hữu) với "it\'s" (= it is / it has)! Và "whose" (của ai) với "who\'s" (= who is / who has)!',
          'Each other (tương tác giữa 2 bên) vs One another (giữa 3+ bên — văn hiện đại đôi khi dùng hoán đổi).',
          'Đại từ bất định (everyone, somebody, anyone, nothing, everything...): Luôn chia ĐỘNG TỪ SỐ ÍT, nhưng tính từ đứng SAU chúng (something interesting, nowhere special).',
          'Đại từ "one / ones" thay thế danh từ đếm được đã nhắc (I like the red one), còn "that / those" dùng thay thế trong cấu trúc so sánh học thuật ("The climate of Hanoi is warmer than that of Beijing" — KHÔNG dùng "one" cho danh từ không đếm được!).'
        ],
        comparisonTable: {
          title: 'Ma trận 5 dạng Other dễ nhầm nhất',
          headers: ['Từ', 'Theo sau có Danh từ?', 'Xác định?', 'Ví dụ chuẩn'],
          rows: [
            ['another', '+ N số ít (hoặc đứng 1 mình)', 'Không (1 cái bất kỳ)', 'May I have another cup of tea?'],
            ['other', '+ N số nhiều / không đếm được', 'Không', 'Do you have other ideas?'],
            ['others', 'KHÔNG (+ đứng 1 mình)', 'Không', 'Some like coffee; others prefer tea.'],
            ['the other', '+ N ít / N nhiều', 'CÓ (phần còn lại)', 'One eye is open; the other (eye) is shut.'],
            ['the others', 'KHÔNG (+ đứng 1 mình)', 'CÓ (tất cả còn lại)', 'Two left early; the others stayed.']
          ]
        },
        examples: [
          { en: 'Some students prefer studying alone, while others enjoy group discussions.', vi: 'others = other students (nói chung, chưa hết toàn bộ lớp)' },
          { en: 'I have three brothers: one lives in Hue, and the others live in Da Nang.', vi: 'Tập xác định 3 người → phần còn lại là "the others"' },
          { en: 'The population of Tokyo is much larger than that of Hanoi.', vi: 'So sánh học thuật C1: dùng "that of" thay "the population of" (số nhiều dùng "those of")' }
        ],
        memoryTip: '💡 Có "the" = còn lại trong nhóm ĐÃ BIẾT số lượng. Có "-s" (others/the others) = ĐỨNG MỘT MÌNH, tuyệt đối KHÔNG nhét danh từ ngay sau!',
        trap: '⚠️ Cấm viết "others people", "anothers", hoặc "between you and I" (sau giới từ phải là đại từ tân ngữ: "between you and ME"!).',
        quickCheck: {
          q: 'Chọn đúng: "I lost one earring, so I cannot wear ___ one." (the other / another / others)',
          a: 'the other.',
          explain: 'Khuyên tai có đúng 1 đôi (2 chiếc xác định), mất 1 thì chiếc còn lại là "the other".'
        }
      },
      {
        id: 'quantifiers_master',
        title: '2.5 Lượng Từ Toàn Diện (Quantifiers: Few/Little, Some/Any, Each/Every, All/Whole)',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: Quantifiers signal both countability and positive/negative attitude (a few vs few; a little vs little). | VI: Lượng từ vừa quy định danh từ đếm được/không đếm được, vừa mang sắc thái tích cực hay gần như bằng 0.',
        signalWords: ['some/any', 'much/many', 'a few/few', 'a little/little', 'each/every', 'all/whole', 'both/either/neither'],
        formulas: [
          'Đếm được số nhiều: many, several, (a) few, a number of, a great many | Không đếm được: much, (a) little, a great deal of, a large amount of',
          'Dùng được CẢ HAI loại: some, any, a lot of / lots of, plenty of, most, all, none, enough',
          'Tích cực (một ít, đủ dùng): a few (+ N nhiều), a little (+ N không đếm được) ≠ Tiêu cực (hầu như KHÔNG có): few (+ N nhiều), little (+ N không đếm được)',
          'Both (2 — V nhiều) | Either (1 trong 2 — V ít) | Neither (không cái nào trong 2 — V ít) | All / None (3+)',
          'ALL + the/my + N nhiều (All the students) ≠ THE/MY + WHOLE + N ít (The whole day / My whole life)'
        ],
        details: [
          'SOME vs ANY: "some" dùng trong câu khẳng định, lời MỜI hoặc ĐỀ NGHỊ mong người nghe trả lời "Yes" ("Would you like some tea?"); "any" dùng trong phủ định/nghi vấn, HOẶC trong câu khẳng định mang nghĩa "bất kỳ cái nào cũng được" ("Call me at any time").',
          'EACH vs EVERY: "each" nhấn mạnh TỪNG cá thể riêng lẻ (dùng được cho 2 đối tượng, có thể nói "each of the..."); "every" nhìn cả nhóm chung (chỉ dùng cho 3+ đối tượng, KHÔNG nói "every of..." — phải nói "every one of...").',
          'Most + N (nói chung: Most people love music) ≠ Most OF + the/my/these + N (tập xác định: Most of the students in my class passed).',
          'Chỉ dùng "much / many" trong khẳng định trang trọng, hoặc khi có "so / too / as / very"; trong giao tiếp khẳng định hàng ngày người bản xứ ưu tiên "a lot of / lots of".'
        ],
        comparisonTable: {
          title: 'Bảng vàng phân biệt sắc thái Few / Little & Both / Either / Neither',
          headers: ['Lượng từ', 'Loại Danh từ', 'Sắc thái / Số lượng', 'Ví dụ'],
          rows: [
            ['a few / few', 'Đếm được số nhiều', 'có vài (tích cực) / hầu như không (tiêu cực)', 'a few friends / few mistakes (ít lỗi — tốt)'],
            ['a little / little', 'Không đếm được', 'có chút (tích cực) / hầu như không (tiêu cực)', 'a little hope / little patience'],
            ['both / neither', '2 đối tượng', 'cả hai (V nhiều) / không ai (V ít)', 'Both are good / Neither is good'],
            ['all / whole', 'all + N nhiều / KĐĐ | whole + N ít', 'tất cả / trọn vẹn một thể', 'all day = the whole day; all the cakes']
          ]
        },
        examples: [
          { en: 'We still have a little time left, so we can make a few quick checks.', vi: 'Cả hai mang sắc thái tích cực: còn đủ chút thời gian (a little) & kiểm tra vài mục (a few)' },
          { en: 'Few people truly understand the whole theory in one reading.', vi: 'Few = hầu như không ai (tiêu cực); the whole + N ít (trọn bộ)' },
          { en: 'Most students enjoy music, and most of the students here play an instrument.', vi: 'most + N chung vs most of the + N xác định' }
        ],
        memoryTip: '💡 Có chữ "a" (a few / a little) là CÓ THÊM hy vọng; Mất "a" (few / little) là GẦN NHƯ BẰNG 0!',
        trap: '⚠️ Cấm viết "most of people" (thiếu "the/these"), "every of my friends" (phải là "every one of / each of"), "whole my life" (phải là "my whole life" / "all my life")!',
        quickCheck: {
          q: 'Chọn đúng: "Hurry up! We have ___ time before the train departs." (a little / little / a few)',
          a: 'little.',
          explain: '"Hurry up!" báo hiệu thời gian còn hầu như không đủ (nghĩa tiêu cực), và time không đếm được.'
        }
      }
    ]
  },
  {
    id: 'twelve_tenses',
    order: 3,
    icon: '⏱️',
    levelRange: 'A1 → C2',
    tier: 'core',
    title: 'Toàn Bộ 12 Thì Tiếng Anh, Stative Verbs, Used To & Phối Hợp Thì',
    subtitle: 'Complete 12 Tenses Matrix, Signal Words, Active/Passive, Stative Verbs & Time Clauses',
    color: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    summary:
      'Hệ thống hoàn chỉnh 12 thì tiếng Anh (khẳng định, phủ định, nghi vấn, dấu hiệu nhận biết, công thức bị động), bảng Động từ Trạng thái đổi nghĩa, phân biệt used to / be used to / would và quy tắc phối hợp thì.',
    topics: [
      {
        id: 'present_tenses',
        title: '3.1 Bộ 4 Thì Hiện Tại & Stative Verbs (Động Từ Trạng Thái)',
        level: 'A1 → C1',
        bilingualSummary:
          'EN: Present tenses contrast permanent facts, live actions, life results, and ongoing duration. | VI: Bốn thì hiện tại phân tầng rõ rệt giữa thói quen cố định, hành động tức thời, kết quả còn đến nay và độ liên tục.',
        signalWords: ['always/usually', 'right now/at the moment', 'for/since/ever/yet/so far', 'all day/recently'],
        formulas: [
          '1. Present Simple: (+) S + V(s/es) | (-) S + do/does not + V0 | (?) Do/Does + S + V0? — Sự thật, thói quen, lịch trình công cộng (tàu/máy bay), kể chuyện/bình luận thể thao.',
          '2. Present Continuous: (+) S + am/is/are + V-ing | (-) S + am/is/are not + V-ing — Ngay lúc nói, tạm thời quanh HT, kế hoạch ĐÃ ĐẶT CHỖ, phàn nàn với "always/constantly".',
          '3. Present Perfect: (+) S + have/has + V3/ed — Bắt đầu QK còn kéo dài đến HT (for/since), kết quả ở HT, trải nghiệm (ever/never), số lượng/số lần (twice, 3 emails).',
          '4. Present Perfect Continuous: (+) S + have/has + been + V-ing — Nhấn mạnh QUÁ TRÌNH LIÊN TỤC từ QK đến HT hoặc vừa dứt còn dấu vết rõ rệt (tired, wet, out of breath).'
        ],
        details: [
          'Stative Verbs KHÔNG chia V-ing: Nhận thức (know, believe, understand, remember, realize, suppose, recognize, doubt); Sở hữu (have, own, belong, possess, contain, consist); Cảm xúc (love, hate, like, prefer, want, need, wish); Tri giác/đo lường (seem, appear, look, sound, smell, taste, weigh, measure, fit).',
          'Cặp Stative Verbs ĐỔI NGHĨA khi sang hành động (ĐƯỢC chia V-ing): think (cho rằng vs đang cân nhắc "thinking about"); have (sở hữu vs ăn/tắm/tổ chức tiệc "having lunch"); look (trông có vẻ vs đang nhìn "looking at"); see (nhìn thấy/hiểu vs hẹn hò/gặp bác sĩ "seeing a doctor"); taste/smell (có vị/mùi vs đang nếm/ngửi).',
          'Phân biệt "gone to" vs "been to": "He has gone to Paris" (đã đi và ĐANG Ở Paris, chưa về) ≠ "He has been to Paris" (đã từng tới Paris và nay ĐÃ quay về).',
          'Công thức vàng hay thi: "This/It is the first/second/best time + S + have/has + V3/ed" | "S + have/has + V3/ed + since + S + V2/ed".'
        ],
        comparisonTable: {
          title: 'Present Perfect vs Present Perfect Continuous',
          headers: ['Tiêu chí', 'Present Perfect (have/has V3)', 'Present Perfect Continuous (have/has been V-ing)'],
          rows: [
            ['Trọng tâm', 'KẾT QUẢ / hoàn thành / số lượng', 'QUÁ TRÌNH / tính liên tục / độ dài'],
            ['Ví dụ số lượng', 'I have read 3 books this week. ✅', 'I have been reading 3 books. ❌'],
            ['Dấu hiệu', 'just, already, yet, ever, never, twice, so far', 'all morning, for hours, lately, recently'],
            ['Stative Verbs', 'I have known him for 5 years. ✅', 'I have been knowing him. ❌']
          ]
        },
        examples: [
          { en: 'The train leaves at 8:00 AM tomorrow, and we are meeting Sarah at the station.', vi: 'Present Simple cho lịch trình cố định vs Present Continuous cho lịch hẹn đã chốt' },
          { en: 'She has been studying English for six years and has won three medals so far.', vi: 'Quá trình liên tục (has been studying) vs thành tích số lượng (has won 3 medals)' },
          { en: 'The chef is tasting the soup because he wants to check if it tastes salty.', vi: 'is tasting (hành động nếm) vs tastes (trạng thái có vị)' }
        ],
        memoryTip: '💡 Hỏi "Bao nhiêu cái / Bao nhiêu lần?" (How many?) → Present Perfect; Hỏi "Bao lâu rồi / Đang làm gì mệt thế?" (How long?) → Present Perfect Continuous!',
        trap: '⚠️ Cấm dùng "since + khoảng thời gian" (SAI: since 3 years → ĐÚNG: for 3 years; since 2023). Và cấm dùng Present Perfect với mốc quá khứ đã đóng (yesterday, ago, in 2020, last week)!',
        quickCheck: {
          q: 'Chọn đúng: "I ___ (write) emails all morning, and I ___ (send) eight of them."',
          a: 'have been writing • have sent.',
          explain: 'all morning nhấn quá trình liên tục; eight of them là số lượng hoàn tất.'
        }
      },
      {
        id: 'past_tenses',
        title: '3.2 Bộ 4 Thì Quá Khứ & Phân biệt Used To / Be Used To / Would',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: Past tenses sequence finished events, interrupted actions, and "the past before the past." | VI: Bốn thì quá khứ sắp xếp chính xác trục thời gian trước–sau trong quá khứ và kể chuyện mạch lạc.',
        signalWords: ['yesterday/ago/in 2020', 'while/at 9pm last night', 'before/after/by the time', 'used to/would'],
        formulas: [
          '1. Past Simple: S + V2/ed | (-) didn\'t + V0 | (?) Did + S + V0? — Đã kết thúc hoàn toàn tại mốc QK xác định; chuỗi sự kiện liên tiếp kể chuyện.',
          '2. Past Continuous: S + was/were + V-ing — Đang diễn ra tại giờ cụ thể trong QK; 2 việc song song (while); việc dài (was/were V-ing) bị việc ngắn xen vào (V2/ed).',
          '3. Past Perfect: S + had + V3/ed — Xảy ra TRƯỚC một hành động/mốc QK khác ("quá khứ của quá khứ").',
          '4. Past Perfect Continuous: S + had + been + V-ing — Diễn ra liên tục cho đến sát 1 mốc trong quá khứ (His eyes were red because he had been crying).',
          'Thói quen QK: used to + V0 (đã từng, nay không) ≠ be/get used to + V-ing/N (quen với) ≠ would + V0 (chỉ thói quen hành động, KHÔNG dùng cho trạng thái!)'
        ],
        details: [
          'So sánh WHEN và WHILE: Sau "while" thường là thì Tiếp diễn (While I was cooking...); sau "when" linh hoạt QKĐ hoặc QKTD. Nhưng nếu 2 việc ngắn xảy ra nối tiếp ngay lập tức → cả 2 chia QKĐ (When he opened the door, the cat ran out).',
          'Used to vs Would: "I used to live in Hue / used to love cartoons" (ĐÚNG — cả trạng thái lẫn hành động). "I would live in Hue" (SAI — would KHÔNG dùng với live, have, like, know, be!). "Every summer we would visit grandma" (ĐÚNG — hành động lặp lại).',
          'Trình tự với Before / After / By the time: "After + QKHT, QKĐ" | "Before / By the time + QKĐ, QKHT" (nhiều trường hợp có after/before rõ nghĩa thì dùng cả hai QKĐ vẫn chấp nhận được trong văn hiện đại).'
        ],
        comparisonTable: {
          title: 'Phân biệt bộ 3 Used to / Be used to / Get used to / Would',
          headers: ['Cấu trúc', 'Nghĩa', 'Theo sau', 'Trạng thái được không?'],
          rows: [
            ['used to', 'đã từng (nay không nữa)', 'V0 (nguyên mẫu)', 'CÓ (used to be/live)'],
            ['be used to', 'đã quen với', 'V-ing / Danh từ', 'Nói về sự quen thuộc'],
            ['get used to', 'dần làm quen với', 'V-ing / Danh từ', 'Quá trình thích nghi'],
            ['would', 'hồi đó cứ hay (lặp lại)', 'V0 (nguyên mẫu)', 'KHÔNG (chỉ hành động)']
          ]
        },
        examples: [
          { en: 'By the time we arrived at the cinema, the movie had already started.', vi: 'Phim bắt đầu TRƯỚC (had started) khi chúng tôi tới (arrived)' },
          { en: 'I used to stay up late, and now I am used to waking up early.', vi: 'used to + V0 vs be used to + V-ing' },
          { en: 'The ground was flooded because it had been raining for twelve hours.', vi: 'Past Perfect Continuous giải thích dấu vết ở quá khứ' }
        ],
        memoryTip: '💡 Chú ý phủ định/nghi vấn của "used to": ĐÃ có "did/didn\'t" thì PHẢI bỏ "d" → "Did you use to...?" / "I didn\'t use to..."!',
        trap: '⚠️ Đừng nhầm "I am used to drive" (SAI!) — chữ "to" trong be/get used to là GIỚI TỪ, phải là "I am used to DRIVING".',
        quickCheck: {
          q: 'Câu nào sai: A. I used to own a bike.  B. I would own a bike.  C. I would ride my bike every day.',
          a: 'B sai.',
          explain: '"own" là động từ trạng thái/sở hữu — KHÔNG dùng "would" cho trạng thái quá khứ, phải dùng "used to".'
        }
      },
      {
        id: 'future_sequence',
        title: '3.3 Bộ 4 Thì Tương Lai & Quy Tắc Vàng Phối Hợp Mệnh Đề Thời Gian',
        level: 'A2 → C1',
        bilingualSummary:
          'EN: English distinguishes spontaneous decisions (will), prior plans (going to), arrangements, and future time clauses without "will". | VI: Tiếng Anh tách bạch quyết định tức thì, dự định sẵn, lịch hẹn chắc chắn và tuyệt đối cấm "will" sau liên từ thời gian.',
        signalWords: ['tomorrow', 'by 2030', 'at this time tomorrow', 'as soon as', 'by the time', 'until', 'be about to'],
        formulas: [
          '1. Future Simple (will + V0): Quyết định NGAY lúc nói, lời hứa, đề nghị giúp, dự đoán không có bằng chứng (I think/hope/believe/probably).',
          '2. Be going to + V0: Kế hoạch/dự định CÓ SẴN trước lúc nói HOẶC dự đoán có BẰNG CHỨNG RÕ trước mắt (Dark clouds → It is going to rain).',
          '3. Future Continuous (will + be + V-ing): Đang diễn ra tại 1 thời điểm cụ thể trong tương lai (At 9 AM tomorrow, I will be taking the exam) hoặc hỏi kế hoạch một cách lịch sự.',
          '4. Future Perfect (will + have + V3/ed): Hoàn tất TRƯỚC 1 mốc tương lai (By next Friday / By 2030).',
          '5. Future Perfect Continuous (will + have + been + V-ing): Tính thời lượng liên tục tới 1 mốc tương lai (By June, I will have been living here for 5 years).'
        ],
        details: [
          'QUY TẮC SỐNG CÒN MỆNH ĐỀ THỜI GIAN (When, While, Before, After, As soon as, Until/Till, By the time, Once): KHÔNG BAO GIỜ dùng WILL/WOULD ngay sau liên từ thời gian! Dùng HTĐ (hoặc HTHT để nhấn xong trước) để thay thế tương lai.',
          'Cấu trúc diễn đạt "Sắp sửa ngay lập tức": be about to + V0 | be on the verge/point of + V-ing | be due to + V0 (theo lịch trình chính thức) | be to + V0 (thông báo trang trọng).',
          'So sánh 3 cách nói kế hoạch tương lai: will (bột phát 0%) < be going to (ý định cá nhân ~70%) < Present Continuous (đã book vé/hẹn người ~95%) < Present Simple (lịch tàu xe cố định 100%).'
        ],
        comparisonTable: {
          title: '5 cách diễn đạt Tương lai phân biệt theo độ chắc chắn & bối cảnh',
          headers: ['Cấu trúc', 'Bối cảnh', 'Ví dụ chuẩn'],
          rows: [
            ['will + V0', 'Quyết định tại chỗ / hứa / dự đoán chủ quan', "The phone's ringing — I'll get it!"],
            ['be going to + V0', 'Dự định sẵn / dự đoán có dấu hiệu', 'Look at the glass! It is going to fall.'],
            ['am/is/are + V-ing', 'Lịch hẹn đã sắp xếp cụ thể', "We're flying to Seoul next Tuesday."],
            ['Present Simple', 'Thời khóa biểu, lịch tàu/máy bay', 'Flight VN210 departs at 6:45 AM.'],
            ['will have + V3', 'Xong trước 1 mốc tương lai (by...)', 'By 2030, AI will have transformed education.']
          ]
        },
        examples: [
          { en: 'I will call you as soon as I arrive at the hotel.', vi: 'Sau "as soon as" dùng HTĐ (arrive), TUYỆT ĐỐI không dùng "will arrive"' },
          { en: 'By the time he graduates next year, she will have worked here for five years.', vi: 'By the time + HTĐ → Mệnh đề chính dùng TLHT' },
          { en: "Don't call me at 8 PM — I will be watching the live final.", vi: 'Hành động đang xảy ra tại mốc tương lai cụ thể → Future Continuous' }
        ],
        memoryTip: '💡 Thấy chữ "BY" + mốc tương lai (by 2030, by tomorrow, by the time...) → bật ngay radar Tương Lai Hoàn Thành (will have V3)!',
        trap: '⚠️ "When" trong câu hỏi gián tiếp (Mệnh đề danh từ!) VẪN dùng "will" bình thường: "I don\'t know when he will arrive" ✅ (khác với "I will leave when he arrives" — Mệnh đề thời gian ❌ will!).',
        quickCheck: {
          q: 'Sửa lỗi: "Once she will finish the report, we will send it before noon."',
          a: '"Once she finishes (hoặc has finished) the report, we will send it before noon."',
          explain: '"Once" mở mệnh đề trạng ngữ chỉ thời gian → cấm dùng "will".'
        }
      },
      {
        id: 'tenses_full_matrix',
        title: '3.4 Siêu Ma Trận Đầy Đủ 12 Thì (Chủ Động ↔ Bị Động ↔ Dấu Hiệu)',
        level: 'A1 → C2',
        bilingualSummary:
          'EN: One consolidated reference matrix aligning all 12 tenses across active form, passive form, and key signals. | VI: Một bảng tra cứu tổng hợp toàn bộ 12 thì tiếng Anh: Chủ động, Bị động và Từ khóa dấu hiệu trong 1 góc nhìn.',
        signalWords: ['Simple', 'Continuous', 'Perfect', 'Perfect Continuous', 'Passive Voice'],
        formulas: [
          'Nhóm Simple: HTĐ V(s/es) | QKĐ V2/ed | TLĐ will + V0',
          'Nhóm Continuous (+ be + V-ing): HTTD am/is/are V-ing | QKTD was/were V-ing | TLTD will be V-ing',
          'Nhóm Perfect (+ have + V3): HTHT have/has V3 | QKHT had V3 | TLHT will have V3',
          'Nhóm Perfect Continuous (+ have been + V-ing): HTHTTD have/has been V-ing | QKHTTD had been V-ing | TLHTTD will have been V-ing'
        ],
        details: [
          'Quy luật biến đổi sang BỊ ĐỘNG cực gọn: Chỉ cần thay động từ chính thành "BE (chia đúng thì cũ) + V3/ed"!',
          'Lưu ý 4 thì ít/không dùng dạng bị động trong tiếng Anh tự nhiên vì lặp "be being/been being": TLTD (will be being V3) và cả 3 thì Perfect Continuous (have/had/will have been being V3).',
          'Khi làm bài phối hợp thì trong câu tường thuật/văn viết: Giữ tính nhất quán trục thời gian (Hiện tại đi với HT/TL; Quá khứ đi với QK/QKHT).'
        ],
        comparisonTable: {
          title: 'Bảng Vàng 12 Thì: Chủ Động • Bị Động • Dấu Hiệu',
          headers: ['Thì', 'Chủ động (Active)', 'Bị động (Passive)', 'Dấu hiệu nhận biết'],
          rows: [
            ['1. HTĐ', 'S + V(s/es)', 'S + am/is/are + V3', 'always, usually, often, every day'],
            ['2. HTTD', 'S + am/is/are + V-ing', 'S + am/is/are + being + V3', 'now, at the moment, Look!, Listen!'],
            ['3. HTHT', 'S + have/has + V3', 'S + have/has + been + V3', 'for, since, already, yet, ever, so far'],
            ['4. HTHTTD', 'S + have/has + been + V-ing', '(hiếm dùng)', 'for/since (nhấn liên tục), all day'],
            ['5. QKĐ', 'S + V2/ed', 'S + was/were + V3', 'yesterday, ago, last..., in 1999'],
            ['6. QKTD', 'S + was/were + V-ing', 'S + was/were + being + V3', 'at 8pm yesterday, while, when'],
            ['7. QKHT', 'S + had + V3', 'S + had + been + V3', 'before, after, by the time (QK)'],
            ['8. QKHTTD', 'S + had + been + V-ing', '(hiếm dùng)', 'for... before (QK), until then'],
            ['9. TLĐ', 'S + will + V0', 'S + will + be + V3', 'tomorrow, next..., soon, I think'],
            ['10. TLTD', 'S + will + be + V-ing', '(hiếm dùng)', 'at this time tomorrow, at 9am next...'],
            ['11. TLHT', 'S + will + have + V3', 'S + will + have + been + V3', 'by 2030, by the end of, by the time (HT)'],
            ['12. TLHTTD', 'S + will + have + been + V-ing', '(hiếm dùng)', 'by + mốc TL + for + thời lượng']
          ]
        },
        examples: [
          { en: 'The report is written every Monday and is being edited right now.', vi: 'Chuyển nhanh giữa bị động HTĐ (is written) và bị động HTTD (is being edited)' },
          { en: 'By 2030, three new bridges will have been built across this river.', vi: 'Bị động Tương lai hoàn thành: will have been + V3' }
        ],
        memoryTip: '💡 Mọi công thức Bị Động bắt buộc chứa "BE + V3/ed" — có "being" là tiếp diễn, có "been" là hoàn thành!',
        trap: '⚠️ Nhiều thí sinh viết thiếu "been" trong bị động HTHT/QKHT/TLHT (SAI: has built → ĐÚNG: has been built) hoặc dùng bị động cho nội động từ (happen, occur, arrive, exist, remain).',
        quickCheck: {
          q: 'Đổi sang bị động: "Scientists will have discovered a cure by 2035."',
          a: '"A cure will have been discovered by scientists by 2035."',
          explain: 'TLHT bị động = will have + been + V3/ed.'
        }
      }
    ]
  },
  {
    id: 'subject_verb_agreement',
    order: 4,
    icon: '⚖️',
    levelRange: 'B1 → C2',
    tier: 'core',
    title: '18 Quy Tắc Hòa Hợp Chủ Ngữ – Động Từ (Subject–Verb Agreement)',
    subtitle: 'Complete S–V Agreement Rules, Correlatives, Fractions & Academic Exceptions',
    color: 'from-violet-500 to-purple-600',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
    summary:
      'Bao quát toàn bộ 18 quy tắc chia động từ số ít hay số nhiều với cặp liên từ (Neither/Nor, Either/Or), cụm giới từ xen giữa, A number of vs The number of, phân số/phần trăm, đại từ bất định, danh từ tập hợp và The + Adj.',
    topics: [
      {
        id: 'sva_correlative',
        title: '4.1 Quy tắc 1–9: Chủ Ngữ Gần Nhất vs Thứ Nhất, "And", Cụm Phụ & Đảo Ngữ',
        level: 'B1 → C1',
        bilingualSummary:
          'EN: Identify the true head noun — ignore prepositional distractors like "along with" or "of". | VI: Tìm đúng danh từ hạt nhân làm chủ ngữ, đừng bị đánh lừa bởi cụm danh từ phụ ngay sát động từ.',
        signalWords: ['either...or', 'neither...nor', 'not only...but also', 'as well as', 'along with', 'There/Here'],
        formulas: [
          '1–3. CHIA THEO S2 (GẦN ĐỘNG TỪ NHẤT): Either S1 or S2 | Neither S1 nor S2 | Not only S1 but also S2 | S1 or S2 + V(S2)',
          '4. CHIA THEO S1 (CHỦ NGỮ ĐẦU TIÊN): S1 + as well as / along with / together with / accompanied by / besides / in addition to / except / no less than + S2 + V(S1)',
          '5. "There / Here + V + N": Chia theo danh từ ĐẦU TIÊN sau động từ (There IS a book and two pens | There ARE two pens and a book)',
          '6. "S1 and S2": Bình thường → SỐ NHIỀU; NHƯNG chỉ 1 người/món/khái niệm (chỉ 1 mạo từ "the") → SỐ ÍT (The singer and songwriter HAS arrived; Fish and chips IS popular)',
          '7. "Every/Each + N1 and (every/each) + N2" → LUÔN V SỐ ÍT (Every boy and girl IS ready)',
          '8–9. Chủ ngữ là V-ing / To-V / Mệnh đề danh từ (What/That/Whether...) → V SỐ ÍT (What he said WAS true; Learning languages TAKES patience)'
        ],
        details: [
          'Phân biệt cặp "The poet and the novelist ARE..." (2 người khác nhau vì lặp "the") vs "The poet and novelist IS..." (cùng 1 người kiêm 2 vai trò vì chỉ có 1 "the").',
          'Mệnh đề quan hệ đứng sau "one of the + N nhiều": "She is one of the students who WORK hard" (who thay cho "students" → V số nhiều!). NHƯNG có "the ONLY one of": "She is the ONLY one of the students who WORKS hard" (V số ít!).',
          'Cụm giới từ xen giữa gây nhiễu: "The quality of these apples IS excellent" (chủ ngữ thật là "quality", KHÔNG phải "apples"!).'
        ],
        comparisonTable: {
          title: 'So sánh nhóm chia theo S1 vs nhóm chia theo S2',
          headers: ['Cấu trúc nối', 'Chia theo', 'Ví dụ đúng'],
          rows: [
            ['Neither S1 nor S2', 'S2 (gần V)', 'Neither the coach nor the players WERE ready.'],
            ['Either S1 or S2', 'S2 (gần V)', 'Either the players or the coach IS wrong.'],
            ['S1 along with S2', 'S1 (đầu câu)', 'The coach, along with the players, IS ready.'],
            ['S1 as well as S2', 'S1 (đầu câu)', 'My brothers as well as my sister LOVE jazz.']
          ]
        },
        examples: [
          { en: 'Neither the teacher nor the students were informed about the change.', vi: 'S2 = "the students" (nhiều) → chia "were"' },
          { en: 'The manager, along with his assistants, is attending the conference.', vi: 'Cụm "along with..." là phụ → chia theo S1 "The manager" (is)' },
          { en: 'She is the only one of the candidates who speaks three languages.', vi: '"the only one of..." → động từ sau "who" chia số ít (speaks)' }
        ],
        memoryTip: '💡 Gạch bỏ tạm cụm trong dấu phẩy (, along with..., / of + N...) để lộ ra CHỦ NGỮ GỐC ngay cạnh động từ!',
        trap: '⚠️ Nhiều người thấy "...assistants" sát động từ nên chọn "are" → SAI! Và đừng quên bẫy "one of the N who + V nhiều" vs "the only one of the N who + V ít".',
        quickCheck: {
          q: 'Chọn đúng: "The impact of rising energy prices ___ (is/are) felt worldwide."',
          a: 'is.',
          explain: 'Chủ ngữ hạt nhân là "The impact" (số ít), còn "of rising energy prices" chỉ là cụm giới từ bổ nghĩa.'
        }
      },
      {
        id: 'sva_quantifiers',
        title: '4.2 Quy tắc 10–18: A/The Number of, Phân Số, Đo Lường, Tập Hợp & The + Adj',
        level: 'B1 → C2',
        bilingualSummary:
          'EN: Agreement with quantifiers, fractions, measurements, collective nouns, and nominal adjectives follows strict logic. | VI: Lượng từ, phân số, đơn vị đo lường, danh từ tập hợp và The + Adj đều tuân theo quy luật số ít/số nhiều rõ ràng.',
        signalWords: ['a number of', 'the number of', 'many a', 'more than one', 'the + adj', 'percent of', 'none of'],
        formulas: [
          '10. A number of + N nhiều + V NHIỀU (= nhiều) ≠ The number of + N nhiều + V ÍT (= con số lượng)',
          '11. All / Most / Some / Half / None / Part / % / Phân số + OF + NOUN → Chia V THEO NOUN sau OF (50% of the water IS | 50% of the students ARE)',
          '12. Each / Every / Either / Neither (+ of + the + N nhiều) + V SỐ ÍT (Neither of the answers IS correct)',
          '13. Many a + N ít + V SỐ ÍT (Many a student fails) | More than one + N ít + V SỐ ÍT (More than one house was damaged)',
          '14. The + Adj (chỉ tầng lớp người: the rich, the poor, the elderly, the injured, the blind, the unemployed) + V SỐ NHIỀU',
          '15–16. Khoảng cách / Tiền bạc / Thời gian / Trọng lượng xét như 1 đơn vị tổng → V SỐ ÍT (Ten miles IS far; Fifty dollars IS enough) | Tên sách/phim/báo/nước đuôi -s (The Times, "Friends", The USA) → V SỐ ÍT',
          '17–18. No + N ít/KĐĐ → V ít; No + N nhiều → V nhiều | "None of + N nhiều": văn trang trọng ưu tiên V ít, văn hiện đại chấp nhận cả ít & nhiều'
        ],
        details: [
          'Phân biệt cặp "A variety of / A wide range of + N nhiều + V nhiều" ≠ "The variety of + N + V ít".',
          'Danh từ tập hợp (family, team, jury, audience, committee, staff, government): Chia SỐ ÍT khi hành động như một đơn vị thống nhất ("The jury HAS reached its verdict"); chia SỐ NHIỀU khi nhấn từng thành viên rời rạc ("The jury ARE arguing among themselves").',
          'Phân biệt "The + Adj" (người: luôn số nhiều → the young need support) với "The + Adj" trừu tượng triết học (the unknown IS frightening; the good, the bad — ít gặp, chỉ khái niệm trừu tượng → số ít).',
          'Quy tắc dấu trừ/cộng/nhân trong toán học: "Two and two IS/ARE four" (cả 2 đều chấp nhận; văn trang trọng hay dùng "is/equals").'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu cặp hay thi số 1 (Ít vs Nhiều)',
          headers: ['Cụm chủ ngữ', 'Động từ', 'Ví dụ'],
          rows: [
            ['A number of + N nhiều', 'SỐ NHIỀU', 'A number of bugs WERE fixed.'],
            ['The number of + N nhiều', 'SỐ ÍT', 'The number of bugs HAS dropped.'],
            ['A great deal / amount of + N KĐĐ', 'SỐ ÍT', 'A great amount of data WAS lost.'],
            ['More than one + N ít', 'SỐ ÍT', 'More than one flight WAS delayed.'],
            ['The + Adj (nhóm người)', 'SỐ NHIỀU', 'The homeless NEED safe shelter.']
          ]
        },
        examples: [
          { en: 'The number of applicants has doubled, while a number of them are from abroad.', vi: 'The number of → has (ít) vs a number of → are (nhiều)' },
          { en: 'Three-quarters of the earth is covered by water, and two-thirds of the delegates agree.', vi: 'Phân số chia theo danh từ đứng sau OF (earth = ít; delegates = nhiều)' },
          { en: 'Ten years is a long time, and fifty thousand dollars is a fair budget.', vi: 'Khoảng thời gian & số tiền xét như 1 khối → chia số ít' }
        ],
        memoryTip: '💡 "A" (một bầy) → NHIỀU; "THE" (con số thống kê) → ÍT. Còn với % và phân số → Xuyên qua chữ "of" xem danh từ thật là gì!',
        trap: '⚠️ "More than one student IS..." (theo chữ "student" số ít!), dù nghĩa logic là >= 2 học sinh! Và cấm viết "The number of students are..."!',
        quickCheck: {
          q: 'Chọn đúng: "A variety of tools ___ available, but the variety of options ___ limited."',
          a: 'are • is.',
          explain: '"a variety of + N nhiều" = nhiều → are; "the variety of" = sự đa dạng (chỉ tiêu) → is.'
        }
      }
    ]
  },
  {
    id: 'modals_c1',
    order: 5,
    icon: '🔮',
    levelRange: 'A2 → C2',
    tier: 'core',
    title: 'Động Từ Khuyết Thiếu (Modals, Suy Luận Quá Khứ & Bán Khuyết Thiếu)',
    subtitle: 'Modal Verbs, Perfect Modals, Certainty Scale & Semi-Modal Equivalents',
    color: 'from-pink-500 to-rose-600',
    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    summary:
      'Làm chủ toàn diện nghĩa vụ/cấm đoán (must vs have to, mustn\'t vs don\'t have to), bộ suy luận quá khứ C1–C2 (modal + have + V3/ed), thang độ chắc chắn 0%→100% và các cấu trúc bán khuyết thiếu (be supposed to, be bound to, be likely to).',
    topics: [
      {
        id: 'modals_obligation',
        title: '5.1 Nghĩa vụ, Cấm đoán, Khả năng (Could vs Was able to) & Need / Dare',
        level: 'A2 → B2',
        bilingualSummary:
          'EN: Modals express internal duty (must) vs external rule (have to), prohibition (mustn\'t) vs lack of need (don\'t have to). | VI: Động từ khuyết thiếu tách bạch rõ ràng giữa cấm tuyệt đối và không cần thiết, cũng như khả năng chung vs thành công cụ thể.',
        signalWords: ['must', 'have to', 'mustn\'t', 'don\'t have to', 'needn\'t', 'had better', 'was able to', 'managed to'],
        formulas: [
          'must + V0 (bắt buộc chủ quan từ người nói) ≠ have to + V0 (bắt buộc khách quan từ luật lệ / hoàn cảnh)',
          'mustn\'t + V0 (CẤM ĐOÁN tuyệt đối) ≠ don\'t have to / needn\'t + V0 (KHÔNG CẦN làm, làm hay không tùy)',
          'should / ought to + V0 (lời khuyên nhẹ) < had better + V0 (cảnh báo nên làm kẻo gặp hậu quả; phủ định: had better NOT + V0)',
          'Can / Could / May / Might I...? (Xin phép lịch sự tăng dần; khi TRẢ LỜI luôn dùng can/may, KHÔNG dùng could/might!)',
          'Quá khứ của khả năng: could (khả năng chung) ≠ was/were able to / managed to (xoay xở thành công trong 1 dịp cụ thể!)'
        ],
        details: [
          'Đặc tính vàng của Modal Verbs thuần túy (can, could, may, might, must, shall, should, will, would): (1) Theo sau luôn là V0 (không "to", không chia -s); (2) Không dùng 2 modal liền nhau (SAI: will can → ĐÚNG: will be able to); (3) Không tự có quá khứ/tương lai cho "must" (dùng had to / will have to).',
          'Need & Dare vừa là khuyết thiếu vừa là động từ thường: Modal chỉ dùng trong câu phủ định/nghi vấn ("You needn\'t wait", "Need I go?", "He dare not speak"); Động từ thường dùng được mọi thì ("You don\'t need to wait", "Did he dare to ask?").',
          'Ngoại lệ "could" cho dịp cụ thể: Ở thể PHỦ ĐỊNH và với động từ tri giác (see, hear, smell, understand, remember), vẫn dùng "couldn\'t / could" tự nhiên ("I couldn\'t escape" ✅, "I could hear music" ✅).'
        ],
        comparisonTable: {
          title: 'Phân biệt nhanh Must vs Have to vs Had better',
          headers: ['Cấu trúc', 'Khẳng định', 'Phủ định (ĐỔI NGHĨA!)', 'Quá khứ'],
          rows: [
            ['must', 'tự thấy phải làm', 'mustn\'t = CẤM ĐOÁN', 'had to'],
            ['have to', 'bắt buộc theo luật', "don't have to = không cần", 'had to / didn\'t have to'],
            ['needn\'t / need', 'cần (need to V)', 'needn\'t V0 = không cần', 'didn\'t need to / needn\'t have V3'],
            ['had better', 'nên làm (kẻo rắc rối)', 'had better NOT V0', 'should have V3 (tiếc nuối)']
          ]
        },
        examples: [
          { en: "You mustn't smoke in the lab, though you don't have to wear a tie.", vi: "mustn't (cấm) vs don't have to (không bắt buộc)" },
          { en: 'Although the waves were huge, the swimmer managed to reach the shore.', vi: 'Thành công trong 1 lần cụ thể → dùng managed to / was able to, tránh could' },
          { en: "You'd better not forget your passport at the check-in counter.", vi: "Phủ định của had better là 'had better not + V0' (KHÔNG viết didn't have better)" }
        ],
        memoryTip: '💡 "Mustn\'t" có hình ảnh biển báo ĐỎ cấm! "Don\'t have to" là nút TÙY CHỌN màu xám (làm cũng được, không làm cũng chẳng sao).',
        trap: '⚠️ Cấm viết "I musted go", "You will can pass", hoặc "He had better doesn\'t go". Khi xin phép "Could I open the window?", trả lời đúng là "Yes, you can / Yes, of course" (KHÔNG nói "Yes, you could"!).',
        quickCheck: {
          q: 'Chọn đúng: "Entrance is free, so you ___ pay anything." (mustn\'t / don\'t have to)',
          a: "don't have to.",
          explain: 'Miễn phí nghĩa là không cần phải trả, không phải bị cấm trả!'
        }
      },
      {
        id: 'modals_perfect',
        title: '5.2 Suy Luận Hiện Tại & Quá Khứ C1–C2 (Modal + have + V3/ed)',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Perfect modals evaluate past certainty (must have), impossibility (can\'t have), regret (should have), and wasted effort (needn\'t have). | VI: Bộ Modal + have + V3 diễn đạt chính xác mức độ suy luận, hối tiếc và việc đã làm thừa trong quá khứ.',
        signalWords: ['must have V3', 'can\'t have V3', 'might have V3', 'should have V3', 'needn\'t have V3', 'didn\'t need to V'],
        formulas: [
          'must have + V3/ed (~95% chắc ĐÃ xảy ra) | can\'t / couldn\'t have + V3/ed (~95% chắc KHÔNG THỂ đã xảy ra — cấm dùng mustn\'t have!)',
          'may / might / could have + V3/ed (~50% có lẽ đã xảy ra; "could have V3" còn chỉ điều đáng lẽ đã xảy ra nhưng may mắn không xảy ra)',
          'should / ought to have + V3/ed : Lẽ ra NÊN làm (thực tế đã KHÔNG làm → tiếc/trách) | shouldn\'t have + V3 : Lẽ ra KHÔNG nên làm (nhưng ĐÃ làm)',
          'needn\'t have + V3/ed : Lẽ ra KHÔNG CẦN làm (nhưng ĐÃ tốn công làm rồi) ≠ didn\'t need to V0 : Không cần làm (nên thường đã không làm)',
          'would have + V3/ed : Đã sẽ làm nếu có điều kiện (thường trong câu điều kiện loại 3 / giả định)',
          'Suy luận đang diễn ra NGAY BÂY GIỜ: must / can\'t / might + be + V-ing (Look at her raincoat — it must be pouring outside!)'
        ],
        details: [
          'Dạng bị động của Modal Perfect: modal + have + BEEN + V3/ed ("The email must have been sent to the wrong folder").',
          'So sánh kinh điển "needn\'t have V3" vs "didn\'t need to V0": Sáng nay thấy trời quang mây tạnh bạn để ô ở nhà → "You didn\'t need to bring an umbrella". Bạn vác ô tới nơi rồi mới biết trời nắng ráo → "You needn\'t have brought an umbrella".',
          'Suy luận có dấu hiệu ở hiện tại/tương lai: must be (~95%), should/ought to be (~80% kỳ vọng hợp lý), may/might/could be (~50%), can\'t be (~95% phủ định).',
          'Chú ý phát âm nối âm trong nói nhanh: "should have" /ˈʃʊdəv/, "must have" /ˈmʌstəv/, "could have" /ˈkʊdəv/ — tuyệt đối không viết thành "should of"!'
        ],
        comparisonTable: {
          title: 'Thang độ chắc chắn & hàm ý của Modal Perfect',
          headers: ['Cấu trúc', 'Độ chắc / Nghĩa', 'Chuyện đã xảy ra thực tế?'],
          rows: [
            ['must have + V3', '~95% khẳng định logic', 'Gần như chắc chắn CÓ'],
            ["can't / couldn't have + V3", '~95% phủ định logic', 'Chắc chắn KHÔNG'],
            ['may / might / could have + V3', '~30–50% phỏng đoán', 'Chưa rõ (hoặc suýt xảy ra)'],
            ['should / ought to have + V3', 'Trách móc / hối tiếc', 'Thực tế ĐÃ KHÔNG làm'],
            ["needn't have + V3", 'Làm thừa công sức', 'Thực tế ĐÃ LÀM rồi']
          ]
        },
        examples: [
          { en: 'The streets are soaking wet. It must have rained heavily overnight.', vi: 'Suy luận có bằng chứng rõ ở quá khứ: must have + V3' },
          { en: "You couldn't have seen Nam in Hanoi yesterday — he was with me in Hue!", vi: "Phủ định của must have V3 luôn là can't / couldn't have V3" },
          { en: "You shouldn't have shared that password, and you needn't have printed 50 copies.", vi: 'Trách điều lỡ làm & nhắc điều làm thừa' }
        ],
        memoryTip: '💡 Phủ định của "must have V3" TUYỆT ĐỐI KHÔNG PHẢI "mustn\'t have V3" — luôn xoay về "can\'t / couldn\'t have V3"!',
        trap: '⚠️ Lỗi chính tả phổ biến của cả người bản xứ: viết "would of / should of / must of" ❌ (vì nghe giống âm /əv/ của "have") → LUÔN viết "would have / should have / must have" ✅!',
        quickCheck: {
          q: 'Chọn đúng: "You ___ bought all that food; the guests already ate before arriving."',
          a: "needn't have.",
          explain: 'Hành động mua đồ ăn ĐÃ diễn ra rồi mới phát hiện là không cần thiết.'
        }
      },
      {
        id: 'semi_modals_expressions',
        title: '5.3 Bán Khuyết Thiếu & Diễn Đạt Mức Độ Chắc Chắn C1–C2',
        level: 'B2 → C2',
        bilingualSummary:
          'EN: Semi-modals like "be supposed to", "be bound to", and "be likely to" enrich IELTS Speaking & Writing precision. | VI: Cấu trúc bán khuyết thiếu giúp diễn đạt nghĩa vụ, kỳ vọng và xác suất tự nhiên như người bản xứ ở trình độ C1–C2.',
        signalWords: ['be supposed to', 'be bound to', 'be likely to', 'be meant to', 'be due to', 'be obliged to'],
        formulas: [
          'be supposed to + V0 : Được kỳ vọng/quy định phải làm (thường ngụ ý thực tế không làm đúng thế: "You were supposed to arrive at 8!")',
          'be bound to + V0 : Chắc chắn sẽ xảy ra (xác suất ~95–99% dựa vào quy luật: "Practice daily and you are bound to improve.")',
          'be (un)likely to + V0 : Có (ít) khả năng xảy ra (= It is likely that + S + V)',
          'be due to + V0 : Theo lịch trình chính thức sẽ diễn ra ("The summit is due to open on Monday.")',
          'be obliged / compelled / required to + V0 : Bị bắt buộc (văn phong pháp lý/học thuật C1–C2)',
          'cannot help + V-ing / cannot help but + V0 : Không thể kìm được việc gì'
        ],
        details: [
          'Phân biệt "be bound to V" (chắc chắn dựa vào quy luật) vs "be about to V" (sắp sửa ngay tích tắc) vs "be supposed to V" (theo quy định/lời đồn).',
          'Khi nói "likely" ở thể phủ định có 2 cách: "It is unlikely to rain" HOẶC "It isn\'t likely to rain" (CẢ HAI chuẩn C1).',
          'Thay vì lặp "maybe/probably" trong IELTS Writing Task 2, hãy nâng cấp lên: "is poised to" (sẵn sàng bứt phá), "is apt to" (có xu hướng hay), "is prone to" (dễ mắc/gặp điều xấu: prone to errors).'
        ],
        comparisonTable: {
          title: 'Từ điển nâng cấp Modals lên văn phong C1–C2',
          headers: ['Cơ bản (B1)', 'Nâng cấp Học thuật (C1–C2)', 'Ví dụ'],
          rows: [
            ['will definitely happen', 'is bound to / is certain to', 'Overheating is bound to damage the battery.'],
            ['should by rule', 'is supposed to / is obliged to', 'Applicants are obliged to submit ID proof.'],
            ['probably will', 'is likely to / stands to', 'Users stand to benefit from this update.'],
            ['easily gets (bad)', 'is prone to + N/V-ing', 'Old devices are prone to sudden crashes.']
          ]
        },
        examples: [
          { en: "You're supposed to back up the files before restarting the server.", vi: 'be supposed to: theo quy định/kỳ vọng phải làm' },
          { en: 'With consistent effort, you are bound to achieve fluency.', vi: 'be bound to: gần như chắc chắn 100% sẽ xảy ra' }
        ],
        memoryTip: '💡 "bound to" = tất yếu xảy ra; "prone to" = dễ bị (điều xấu); "due to + V0" = theo lịch hẹn (≠ "due to + N" = bởi vì!).',
        trap: '⚠️ Cẩn thận phân biệt 2 nghĩa của "due to": "due to + V0" (lịch trình sắp diễn ra) vs "due to + N" (do, bởi vì: due to heavy rain)!',
        quickCheck: {
          q: 'Trong câu "She is prone ___ making rushed mistakes under pressure", điền giới từ nào?',
          a: 'to (be prone to + V-ing/N).',
          explain: '"to" trong "be prone to" là giới từ nên đi với danh từ hoặc V-ing.'
        }
      }
    ]
  }
];

export const ENGLISH_IRREGULAR_VERBS = [
  // Nhóm A-A-A (V1 = V2 = V3)
  { v1: 'bet', v2: 'bet', v3: 'bet', vi: 'cá cược', group: 'A-A-A' },
  { v1: 'bid', v2: 'bid', v3: 'bid', vi: 'đấu giá, trả giá', group: 'A-A-A' },
  { v1: 'broadcast', v2: 'broadcast', v3: 'broadcast', vi: 'phát sóng', group: 'A-A-A' },
  { v1: 'burst', v2: 'burst', v3: 'burst', vi: 'nổ tung, òa khóc', group: 'A-A-A' },
  { v1: 'cast', v2: 'cast', v3: 'cast', vi: 'ném, phân vai, đúc', group: 'A-A-A' },
  { v1: 'cost', v2: 'cost', v3: 'cost', vi: 'trị giá', group: 'A-A-A' },
  { v1: 'cut', v2: 'cut', v3: 'cut', vi: 'cắt', group: 'A-A-A' },
  { v1: 'forecast', v2: 'forecast', v3: 'forecast', vi: 'dự báo', group: 'A-A-A' },
  { v1: 'hit', v2: 'hit', v3: 'hit', vi: 'đánh, va chạm', group: 'A-A-A' },
  { v1: 'hurt', v2: 'hurt', v3: 'hurt', vi: 'làm đau', group: 'A-A-A' },
  { v1: 'knit', v2: 'knit / knitted', v3: 'knit / knitted', vi: 'đan len', group: 'A-A-A' },
  { v1: 'let', v2: 'let', v3: 'let', vi: 'cho phép, để', group: 'A-A-A' },
  { v1: 'put', v2: 'put', v3: 'put', vi: 'đặt, để', group: 'A-A-A' },
  { v1: 'quit', v2: 'quit', v3: 'quit', vi: 'từ bỏ, nghỉ việc', group: 'A-A-A' },
  { v1: 'read', v2: 'read (/red/)', v3: 'read (/red/)', vi: 'đọc', group: 'A-A-A' },
  { v1: 'rid', v2: 'rid', v3: 'rid', vi: 'giải thoát, loại bỏ', group: 'A-A-A' },
  { v1: 'set', v2: 'set', v3: 'set', vi: 'đặt, thiết lập', group: 'A-A-A' },
  { v1: 'shed', v2: 'shed', v3: 'shed', vi: 'rơi, rụng, trút bỏ', group: 'A-A-A' },
  { v1: 'shut', v2: 'shut', v3: 'shut', vi: 'đóng lại', group: 'A-A-A' },
  { v1: 'slit', v2: 'slit', v3: 'slit', vi: 'rạch, xẻ nhỏ', group: 'A-A-A' },
  { v1: 'split', v2: 'split', v3: 'split', vi: 'chia tách', group: 'A-A-A' },
  { v1: 'spread', v2: 'spread', v3: 'spread', vi: 'lan truyền, phết', group: 'A-A-A' },
  { v1: 'thrust', v2: 'thrust', v3: 'thrust', vi: 'đẩy mạnh, đâm tới', group: 'A-A-A' },
  { v1: 'upset', v2: 'upset', v3: 'upset', vi: 'làm buồn, đảo lộn', group: 'A-A-A' },

  // Nhóm A-B-A (V1 = V3)
  { v1: 'become', v2: 'became', v3: 'become', vi: 'trở thành', group: 'A-B-A' },
  { v1: 'come', v2: 'came', v3: 'come', vi: 'đến', group: 'A-B-A' },
  { v1: 'overcome', v2: 'overcame', v3: 'overcome', vi: 'vượt qua', group: 'A-B-A' },
  { v1: 'run', v2: 'ran', v3: 'run', vi: 'chạy, vận hành', group: 'A-B-A' },

  // Nhóm A-B-B (V2 = V3)
  { v1: 'bend', v2: 'bent', v3: 'bent', vi: 'uốn cong, cúi xuống', group: 'A-B-B' },
  { v1: 'bind', v2: 'bound', v3: 'bound', vi: 'buộc, ràng buộc', group: 'A-B-B' },
  { v1: 'bleed', v2: 'bled', v3: 'bled', vi: 'chảy máu', group: 'A-B-B' },
  { v1: 'breed', v2: 'bred', v3: 'bred', vi: 'gây giống, nuôi dưỡng', group: 'A-B-B' },
  { v1: 'bring', v2: 'brought', v3: 'brought', vi: 'mang đến', group: 'A-B-B' },
  { v1: 'build', v2: 'built', v3: 'built', vi: 'xây dựng', group: 'A-B-B' },
  { v1: 'burn', v2: 'burnt / burned', v3: 'burnt / burned', vi: 'đốt cháy', group: 'A-B-B' },
  { v1: 'buy', v2: 'bought', v3: 'bought', vi: 'mua', group: 'A-B-B' },
  { v1: 'catch', v2: 'caught', v3: 'caught', vi: 'bắt lấy', group: 'A-B-B' },
  { v1: 'cling', v2: 'clung', v3: 'clung', vi: 'bám chặt', group: 'A-B-B' },
  { v1: 'creep', v2: 'crept', v3: 'crept', vi: 'bò, trườn, rón rén', group: 'A-B-B' },
  { v1: 'deal', v2: 'dealt', v3: 'dealt', vi: 'xử lý, giao dịch', group: 'A-B-B' },
  { v1: 'dig', v2: 'dug', v3: 'dug', vi: 'đào bới', group: 'A-B-B' },
  { v1: 'dream', v2: 'dreamt / dreamed', v3: 'dreamt / dreamed', vi: 'mơ ước', group: 'A-B-B' },
  { v1: 'dwell', v2: 'dwelt / dwelled', v3: 'dwelt / dwelled', vi: 'cư trú, nghiền ngẫm', group: 'A-B-B' },
  { v1: 'feed', v2: 'fed', v3: 'fed', vi: 'cho ăn, cung cấp', group: 'A-B-B' },
  { v1: 'feel', v2: 'felt', v3: 'felt', vi: 'cảm thấy', group: 'A-B-B' },
  { v1: 'fight', v2: 'fought', v3: 'fought', vi: 'chiến đấu', group: 'A-B-B' },
  { v1: 'find', v2: 'found', v3: 'found', vi: 'tìm thấy', group: 'A-B-B' },
  { v1: 'flee', v2: 'fled', v3: 'fled', vi: 'chạy trốn', group: 'A-B-B' },
  { v1: 'get', v2: 'got', v3: 'got / gotten', vi: 'nhận được, trở nên', group: 'A-B-B' },
  { v1: 'grind', v2: 'ground', v3: 'ground', vi: 'nghiền, xay', group: 'A-B-B' },
  { v1: 'hang', v2: 'hung (treo) / hanged (treo cổ)', v3: 'hung / hanged', vi: 'treo', group: 'A-B-B' },
  { v1: 'have', v2: 'had', v3: 'had', vi: 'có', group: 'A-B-B' },
  { v1: 'hear', v2: 'heard (/hɜːd/)', v3: 'heard (/hɜːd/)', vi: 'nghe', group: 'A-B-B' },
  { v1: 'hold', v2: 'held', v3: 'held', vi: 'giữ, tổ chức', group: 'A-B-B' },
  { v1: 'keep', v2: 'kept', v3: 'kept', vi: 'giữ gìn', group: 'A-B-B' },
  { v1: 'kneel', v2: 'knelt / kneeled', v3: 'knelt / kneeled', vi: 'quỳ gối', group: 'A-B-B' },
  { v1: 'lay', v2: 'laid', v3: 'laid', vi: 'đặt, để, đẻ (trứng)', group: 'A-B-B' },
  { v1: 'lead', v2: 'led', v3: 'led', vi: 'dẫn dắt', group: 'A-B-B' },
  { v1: 'lean', v2: 'leant / leaned', v3: 'leant / leaned', vi: 'dựa, nghiêng người', group: 'A-B-B' },
  { v1: 'leap', v2: 'leapt / leaped', v3: 'leapt / leaped', vi: 'nhảy vọt', group: 'A-B-B' },
  { v1: 'learn', v2: 'learnt / learned', v3: 'learnt / learned', vi: 'học tập', group: 'A-B-B' },
  { v1: 'leave', v2: 'left', v3: 'left', vi: 'rời đi, để lại', group: 'A-B-B' },
  { v1: 'lend', v2: 'lent', v3: 'lent', vi: 'cho mượn', group: 'A-B-B' },
  { v1: 'light', v2: 'lit / lighted', v3: 'lit / lighted', vi: 'thắp sáng', group: 'A-B-B' },
  { v1: 'lose', v2: 'lost', v3: 'lost', vi: 'đánh mất, thua', group: 'A-B-B' },
  { v1: 'make', v2: 'made', v3: 'made', vi: 'làm, chế tạo', group: 'A-B-B' },
  { v1: 'mean', v2: 'meant (/ment/)', v3: 'meant (/ment/)', vi: 'có nghĩa là', group: 'A-B-B' },
  { v1: 'meet', v2: 'met', v3: 'met', vi: 'gặp gỡ', group: 'A-B-B' },
  { v1: 'mislead', v2: 'misled', v3: 'misled', vi: 'gây hiểu lầm', group: 'A-B-B' },
  { v1: 'misunderstand', v2: 'misunderstood', v3: 'misunderstood', vi: 'hiểu nhầm', group: 'A-B-B' },
  { v1: 'pay', v2: 'paid', v3: 'paid', vi: 'trả tiền', group: 'A-B-B' },
  { v1: 'say', v2: 'said (/sed/)', v3: 'said (/sed/)', vi: 'nói', group: 'A-B-B' },
  { v1: 'seek', v2: 'sought', v3: 'sought', vi: 'tìm kiếm', group: 'A-B-B' },
  { v1: 'sell', v2: 'sold', v3: 'sold', vi: 'bán', group: 'A-B-B' },
  { v1: 'send', v2: 'sent', v3: 'sent', vi: 'gửi đi', group: 'A-B-B' },
  { v1: 'shine', v2: 'shone', v3: 'shone', vi: 'chiếu sáng', group: 'A-B-B' },
  { v1: 'shoot', v2: 'shot', v3: 'shot', vi: 'bắn, quay phim', group: 'A-B-B' },
  { v1: 'sit', v2: 'sat', v3: 'sat', vi: 'ngồi', group: 'A-B-B' },
  { v1: 'sleep', v2: 'slept', v3: 'slept', vi: 'ngủ', group: 'A-B-B' },
  { v1: 'slide', v2: 'slid', v3: 'slid', vi: 'trượt', group: 'A-B-B' },
  { v1: 'smell', v2: 'smelt / smelled', v3: 'smelt / smelled', vi: 'ngửi, có mùi', group: 'A-B-B' },
  { v1: 'spell', v2: 'spelt / spelled', v3: 'spelt / spelled', vi: 'đánh vần', group: 'A-B-B' },
  { v1: 'spend', v2: 'spent', v3: 'spent', vi: 'dành, tiêu xài', group: 'A-B-B' },
  { v1: 'spill', v2: 'spilt / spilled', v3: 'spilt / spilled', vi: 'làm đổ, tràn', group: 'A-B-B' },
  { v1: 'spin', v2: 'spun', v3: 'spun', vi: 'quay tròn, kéo sợi', group: 'A-B-B' },
  { v1: 'spit', v2: 'spat', v3: 'spat', vi: 'khạc, nhổ', group: 'A-B-B' },
  { v1: 'spoil', v2: 'spoilt / spoiled', v3: 'spoilt / spoiled', vi: 'làm hỏng, chiều hư', group: 'A-B-B' },
  { v1: 'stand', v2: 'stood', v3: 'stood', vi: 'đứng', group: 'A-B-B' },
  { v1: 'stick', v2: 'stuck', v3: 'stuck', vi: 'dán, mắc kẹt', group: 'A-B-B' },
  { v1: 'sting', v2: 'stung', v3: 'stung', vi: 'đốt, chích (ong)', group: 'A-B-B' },
  { v1: 'strike', v2: 'struck', v3: 'struck / stricken', vi: 'đánh, đình công', group: 'A-B-B' },
  { v1: 'string', v2: 'strung', v3: 'strung', vi: 'xâu chuỗi, căng dây', group: 'A-B-B' },
  { v1: 'sweep', v2: 'swept', v3: 'swept', vi: 'quét dọn', group: 'A-B-B' },
  { v1: 'swing', v2: 'swung', v3: 'swung', vi: 'đung đưa, vung', group: 'A-B-B' },
  { v1: 'teach', v2: 'taught', v3: 'taught', vi: 'dạy học', group: 'A-B-B' },
  { v1: 'tell', v2: 'told', v3: 'told', vi: 'kể, bảo', group: 'A-B-B' },
  { v1: 'think', v2: 'thought', v3: 'thought', vi: 'suy nghĩ', group: 'A-B-B' },
  { v1: 'understand', v2: 'understood', v3: 'understood', vi: 'hiểu', group: 'A-B-B' },
  { v1: 'uphold', v2: 'upheld', v3: 'upheld', vi: 'duy trì, bảo vệ (luật)', group: 'A-B-B' },
  { v1: 'weep', v2: 'wept', v3: 'wept', vi: 'khóc thương', group: 'A-B-B' },
  { v1: 'win', v2: 'won', v3: 'won', vi: 'chiến thắng', group: 'A-B-B' },
  { v1: 'wind', v2: 'wound (/waʊnd/)', v3: 'wound (/waʊnd/)', vi: 'quấn, lên dây cót', group: 'A-B-B' },
  { v1: 'withstand', v2: 'withstood', v3: 'withstood', vi: 'chống chọi, chịu đựng', group: 'A-B-B' },
  { v1: 'wring', v2: 'wrung', v3: 'wrung', vi: 'vắt, xoắn', group: 'A-B-B' },

  // Nhóm A-B-C (V1 ≠ V2 ≠ V3)
  { v1: 'arise', v2: 'arose', v3: 'arisen', vi: 'nảy sinh, phát sinh', group: 'A-B-C' },
  { v1: 'awake', v2: 'awoke', v3: 'awoken', vi: 'thức giấc', group: 'A-B-C' },
  { v1: 'be', v2: 'was / were', v3: 'been', vi: 'thì, là, ở', group: 'A-B-C' },
  { v1: 'bear', v2: 'bore', v3: 'borne / born', vi: 'chịu đựng, sinh nở', group: 'A-B-C' },
  { v1: 'beat', v2: 'beat', v3: 'beaten', vi: 'đánh bại, đập nhịp', group: 'A-B-C' },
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
  { v1: 'foresee', v2: 'foresaw', v3: 'foreseen', vi: 'tiên liệu, thấy trước', group: 'A-B-C' },
  { v1: 'forget', v2: 'forgot', v3: 'forgotten', vi: 'quên', group: 'A-B-C' },
  { v1: 'forgive', v2: 'forgave', v3: 'forgiven', vi: 'tha thứ', group: 'A-B-C' },
  { v1: 'freeze', v2: 'froze', v3: 'frozen', vi: 'đóng băng', group: 'A-B-C' },
  { v1: 'give', v2: 'gave', v3: 'given', vi: 'tặng, đưa', group: 'A-B-C' },
  { v1: 'go', v2: 'went', v3: 'gone', vi: 'đi', group: 'A-B-C' },
  { v1: 'grow', v2: 'grew', v3: 'grown', vi: 'mọc, lớn lên', group: 'A-B-C' },
  { v1: 'hide', v2: 'hid', v3: 'hidden', vi: 'trốn, giấu', group: 'A-B-C' },
  { v1: 'know', v2: 'knew', v3: 'known', vi: 'biết', group: 'A-B-C' },
  { v1: 'lie (nằm)', v2: 'lay', v3: 'lain', vi: 'nằm xuống (lie nói dối → lied)', group: 'A-B-C' },
  { v1: 'mistake', v2: 'mistook', v3: 'mistaken', vi: 'nhầm lẫn', group: 'A-B-C' },
  { v1: 'prove', v2: 'proved', v3: 'proven / proved', vi: 'chứng minh', group: 'A-B-C' },
  { v1: 'ride', v2: 'rode', v3: 'ridden', vi: 'cưỡi, đạp xe', group: 'A-B-C' },
  { v1: 'ring', v2: 'rang', v3: 'rung', vi: 'rung chuông', group: 'A-B-C' },
  { v1: 'rise', v2: 'rose', v3: 'risen', vi: 'mọc lên, tăng lên', group: 'A-B-C' },
  { v1: 'see', v2: 'saw', v3: 'seen', vi: 'nhìn thấy', group: 'A-B-C' },
  { v1: 'sew', v2: 'sewed', v3: 'sewn / sewed', vi: 'may vá', group: 'A-B-C' },
  { v1: 'shake', v2: 'shook', v3: 'shaken', vi: 'lắc, rung', group: 'A-B-C' },
  { v1: 'show', v2: 'showed', v3: 'shown', vi: 'cho xem', group: 'A-B-C' },
  { v1: 'shrink', v2: 'shrank', v3: 'shrunk', vi: 'co lại, thu nhỏ', group: 'A-B-C' },
  { v1: 'sing', v2: 'sang', v3: 'sung', vi: 'hát', group: 'A-B-C' },
  { v1: 'sink', v2: 'sank', v3: 'sunk', vi: 'chìm', group: 'A-B-C' },
  { v1: 'sow', v2: 'sowed', v3: 'sown / sowed', vi: 'gieo hạt', group: 'A-B-C' },
  { v1: 'speak', v2: 'spoke', v3: 'spoken', vi: 'nói chuyện', group: 'A-B-C' },
  { v1: 'spring', v2: 'sprang', v3: 'sprung', vi: 'bật nhảy, nảy lên', group: 'A-B-C' },
  { v1: 'steal', v2: 'stole', v3: 'stolen', vi: 'ăn trộm', group: 'A-B-C' },
  { v1: 'stink', v2: 'stank', v3: 'stunk', vi: 'bốc mùi hôi', group: 'A-B-C' },
  { v1: 'stride', v2: 'strode', v3: 'stridden', vi: 'sải bước dài', group: 'A-B-C' },
  { v1: 'strive', v2: 'strove', v3: 'striven', vi: 'phấn đấu, nỗ lực', group: 'A-B-C' },
  { v1: 'swear', v2: 'swore', v3: 'sworn', vi: 'thề, chửi thề', group: 'A-B-C' },
  { v1: 'swell', v2: 'swelled', v3: 'swollen', vi: 'sưng lên, phồng lên', group: 'A-B-C' },
  { v1: 'swim', v2: 'swam', v3: 'swum', vi: 'bơi lội', group: 'A-B-C' },
  { v1: 'take', v2: 'took', v3: 'taken', vi: 'lấy, đưa đi', group: 'A-B-C' },
  { v1: 'tear', v2: 'tore', v3: 'torn', vi: 'xé rách', group: 'A-B-C' },
  { v1: 'throw', v2: 'threw', v3: 'thrown', vi: 'ném', group: 'A-B-C' },
  { v1: 'tread', v2: 'trod', v3: 'trodden', vi: 'giẫm, bước lên', group: 'A-B-C' },
  { v1: 'undergo', v2: 'underwent', v3: 'undergone', vi: 'trải qua (phẫu thuật/kiểm tra)', group: 'A-B-C' },
  { v1: 'undertake', v2: 'undertook', v3: 'undertaken', vi: 'đảm nhận, thực hiện', group: 'A-B-C' },
  { v1: 'undo', v2: 'undid', v3: 'undone', vi: 'hoàn tác, tháo gỡ', group: 'A-B-C' },
  { v1: 'wake', v2: 'woke', v3: 'woken', vi: 'thức dậy', group: 'A-B-C' },
  { v1: 'wear', v2: 'wore', v3: 'worn', vi: 'mặc, đeo', group: 'A-B-C' },
  { v1: 'weave', v2: 'wove', v3: 'woven', vi: 'dệt vải, đan xen', group: 'A-B-C' },
  { v1: 'withdraw', v2: 'withdrew', v3: 'withdrawn', vi: 'rút lui, rút tiền', group: 'A-B-C' },
  { v1: 'write', v2: 'wrote', v3: 'written', vi: 'viết', group: 'A-B-C' }
];
