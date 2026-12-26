/**
 * connectedSpeechDatabase.js — Bách Khoa Toàn Thư Nối Từ, Nuốt Âm, Đồng Hóa & Bỏ Từ Trong Giao Tiếp (v104)
 * Song ngữ Anh (Mỹ/Anh bản xứ) ↔ Trung (Khẩu ngữ Bắc Kinh / Phổ thông tự nhiên)
 *
 * Bao gồm:
 * - 8 Chuyên mục Tiếng Anh Giao Tiếp (60 mẫu phân tích chi tiết 4 tầng: Viết đầy đủ → Nói bản xứ → IPA & Đọc bồi Việt → Khẩu hình & Bẫy dùng)
 * - 5 Chuyên mục Tiếng Trung Giao Tiếp (37 mẫu: Nối âm 啊, Biến điệu liên hoàn, Hợp âm & Thanh nhẹ, Nhi hóa, Bỏ từ khẩu ngữ)
 * - 12 Hội thoại thực chiến (6 Anh + 6 Trung) đối chiếu Câu Sách Giáo Khoa ↔ Câu Bản Xứ Nối/Bỏ Từ
 * - 20 Câu Quiz luyện tai nghe & giải mã Nối từ / Bỏ từ thưởng sao
 */

export const ENGLISH_CONNECTED_SPEECH_CATEGORIES = [
  {
    id: 'en_cv_linking',
    lang: 'en',
    kind: 'linking',
    icon: '🔗',
    badge: 'Quy tắc #1 • C + V',
    title: 'Nối Phụ Âm + Nguyên Âm (C + V Linking)',
    subtitle: 'Đẩy phụ âm cuối từ trước sang làm phụ âm đầu cho từ sau — bí quyết nghe hiểu phim Mỹ!',
    color: 'from-cyan-500 to-blue-600',
    accentBorder: 'border-cyan-400/45',
    mechanism:
      'Khi Từ 1 kết thúc bằng PHỤ ÂM (tính theo âm đọc, KHÔNG tính chữ -e câm) và Từ 2 bắt đầu bằng NGUYÊN ÂM (a, e, i, o, u), người bản xứ kéo phụ âm cuối nhảy sang dính liền vào đầu từ sau. Nhờ đó cả cụm 3–4 từ trôi thành 1 từ duy nhất không bị khựng hơi.',
    goldenRule: 'Phụ âm cuối + Nguyên âm đầu → Cắt phụ âm dính sang từ sau (VD: pick it up → pi-ki-tup).',
    registerNote: '✅ Dùng trong MỌI ngữ cảnh: giao tiếp đời sống, phỏng vấn, IELTS Speaking 8.0+ và thuyết trình trang trọng!',
    items: [
      {
        id: 'en_cv_1',
        written: 'Turn it off',
        spoken: 'Tur‿ni‿toff',
        markedParts: [
          { text: 'Tur', role: 'keep' },
          { text: 'n‿i', role: 'link' },
          { text: 't‿off', role: 'link' }
        ],
        ipa: '/tɜːr.nɪ.tɔːf/ (US: /tɜːr.nɪ.dɑːf/)',
        viRead: 'tơ-nị-tóf (Mỹ: tơ-nị-đáf)',
        meaning: 'Tắt nó đi',
        audioText: 'Turn it off.',
        explain: 'Âm /n/ của "turn" nhảy sang "it" thành "nit"; âm /t/ của "it" nhảy sang "off" thành "toff" (giọng Mỹ vỗ nhẹ thành "đáf").',
        trap: 'Người Việt hay đọc rời 3 tiếng "Tơn - ít - óp" bị ngắt hơi, nên khi nghe người Mỹ nói "tơ-nị-đáf" sẽ không nhận ra.'
      },
      {
        id: 'en_cv_2',
        written: 'Pick it up',
        spoken: 'Pi‿ki‿tup',
        markedParts: [
          { text: 'Pi', role: 'keep' },
          { text: 'ck‿i', role: 'link' },
          { text: 't‿up', role: 'link' }
        ],
        ipa: '/pɪ.kɪ.tʌp/ (US: /pɪ.kɪ.dʌp/)',
        viRead: 'pí-kị-tắp (Mỹ: pí-kị-đắp)',
        meaning: 'Nhặt nó lên / Đón ai đó',
        audioText: 'Pick it up!',
        explain: 'Âm /k/ dính vào "it" → "kit", âm /t/ dính vào "up" → "tup/dup". Toàn bộ cụm trôi trong 1 hơi liền mạch.',
        trap: 'Không bật mạnh /k/ rồi dừng lại trước "it" — thả lưỡi từ /k/ trượt thẳng sang /ɪ/.'
      },
      {
        id: 'en_cv_3',
        written: 'Check it out',
        spoken: 'Che‿ki‿tout',
        markedParts: [
          { text: 'Che', role: 'keep' },
          { text: 'ck‿i', role: 'link' },
          { text: 't‿out', role: 'link' }
        ],
        ipa: '/tʃe.kɪ.taʊt/ (US: /tʃe.kɪ.daʊt/)',
        viRead: 'ché-kị-đao',
        meaning: 'Xem thử cái này đi! / Trả phòng',
        audioText: 'Check it out!',
        explain: 'Cụm cực hay dùng trong đời sống: /k/ nối sang "it", /t/ vỗ nhẹ sang "out".',
        trap: 'Nhấn mạnh vào "Check" và "out", lướt thật nhẹ âm "it" ở giữa.'
      },
      {
        id: 'en_cv_4',
        written: 'Take it easy',
        spoken: 'Ta‿ki‿tea-zy',
        markedParts: [
          { text: 'Ta', role: 'keep' },
          { text: 'ke‿i', role: 'link' },
          { text: 't‿easy', role: 'link' }
        ],
        ipa: '/teɪ.kɪ.diː.zi/',
        viRead: 'tây-kị-đi-zi',
        meaning: 'Cứ bình tĩnh, thư giãn nhé / Tạm biệt nhẹ nhàng',
        audioText: 'Take it easy!',
        explain: 'Chữ "e" cuối "take" là ÂM CÂM nên âm cuối thật sự là /k/ → nối thẳng sang "it" thành "kit"!',
        trap: 'Rất nhiều bạn nhầm "take" kết thúc bằng nguyên âm "e" — luôn xét ÂM ĐỌC (/k/), không xét chữ viết!'
      },
      {
        id: 'en_cv_5',
        written: 'Hold on a second',
        spoken: 'Hol‿do‿na second',
        markedParts: [
          { text: 'Hol', role: 'keep' },
          { text: 'd‿o', role: 'link' },
          { text: 'n‿a', role: 'link' },
          { text: ' second', role: 'keep' }
        ],
        ipa: '/hoʊl.dɑː.nə ˈse.kənd/',
        viRead: 'hâu-đo-nờ sé-kần',
        meaning: 'Chờ mình một giây nhé',
        audioText: 'Hold on a second.',
        explain: '/d/ của "hold" nối sang "on" → "don"; /n/ của "on" nối sang "a" → "na".',
        trap: 'Âm /d/ cuối "second" thường thả nhẹ hoặc nuốt khi nói nhanh: "sé-kần".'
      },
      {
        id: 'en_cv_6',
        written: 'Come on in',
        spoken: 'Cu‿mo‿nin',
        markedParts: [
          { text: 'Co', role: 'keep' },
          { text: 'me‿o', role: 'link' },
          { text: 'n‿in', role: 'link' }
        ],
        ipa: '/kʌ.mɑː.nɪn/',
        viRead: 'căm-mo-nin',
        meaning: 'Mời vào đi!',
        audioText: 'Come on in!',
        explain: 'Chữ "e" trong "come" câm → âm cuối /m/ nối vào "on" (/mɑːn/), rồi /n/ nối vào "in" (/nɪn/).',
        trap: 'Đừng ngắt từng chữ "Căm - on - in", hãy nối thành nhịp mềm 3 âm "căm-mo-nin".'
      },
      {
        id: 'en_cv_7',
        written: 'What is it?',
        spoken: 'Wha‿ti‿zit?',
        markedParts: [
          { text: 'Wha', role: 'keep' },
          { text: 't‿i', role: 'link' },
          { text: 's‿it?', role: 'link' }
        ],
        ipa: '/wʌ.dɪ.zɪt/',
        viRead: 'wá-đị-zịt',
        meaning: 'Cái gì thế?',
        audioText: 'What is it?',
        explain: 'Chữ "s" trong "is" phát âm là /z/ → nối sang "it" thành "zit"; /t/ của "what" vỗ thành /d/ nối sang "is".',
        trap: 'Không đọc "is" là /s/ ("sịt") — phải rung nhẹ cổ họng /z/ ("zịt").'
      },
      {
        id: 'en_cv_8',
        written: 'An apple a day',
        spoken: 'A‿napple‿a day',
        markedParts: [
          { text: 'A', role: 'keep' },
          { text: 'n‿apple', role: 'link' },
          { text: '‿a day', role: 'keep' }
        ],
        ipa: '/ə.ˈnæ.pə.lə deɪ/',
        viRead: 'ơ-náp-pồ-lờ đây',
        meaning: 'Mỗi ngày một quả táo',
        audioText: 'An apple a day keeps the doctor away.',
        explain: '/n/ nối sang "apple" → "napple", âm /l/ cuối "apple" nối tiếp sang "a" → "lờ".',
        trap: 'Mạo từ "an" luôn đọc yếu /ən/, không nhấn mạnh thành "an" nặng.'
      }
    ]
  },
  {
    id: 'en_vv_linking',
    lang: 'en',
    kind: 'linking',
    icon: '🌊',
    badge: 'Quy tắc #2 • V + V',
    title: 'Nối Nguyên Âm + Nguyên Âm (Chèn /w/, /j/ & Linking /r/)',
    subtitle: 'Cách nối 2 nguyên âm kề nhau êm ru không khựng cổ họng',
    color: 'from-sky-500 to-indigo-600',
    accentBorder: 'border-sky-400/45',
    mechanism:
      'Khi 2 nguyên âm đứng sát nhau giữa 2 từ, miệng không thể dừng lại đóng thanh hầu mà tự nhiên lướt qua 1 bán âm cầu nối siêu nhẹ: môi tròn (/uː, oʊ, aʊ/) sinh ra cầu /w/; môi dẹt (/iː, eɪ, aɪ, ɔɪ/) sinh ra cầu /j/ (y); đuôi -r/-re sinh ra cầu /r/.',
    goldenRule: 'Môi tròn + V → thêm nhẹ /w/ | Môi dẹt + V → thêm nhẹ /y/ | Đuôi -r + V → nối /r/.',
    registerNote: '✅ Tự nhiên 100% ở mọi cấp độ giao tiếp, tin tức BBC/CNN và IELTS Speaking.',
    items: [
      {
        id: 'en_vv_1',
        written: 'Go on',
        spoken: 'Go‿(w)on',
        markedParts: [
          { text: 'Go', role: 'keep' },
          { text: '‿(w)‿', role: 'insert' },
          { text: 'on', role: 'keep' }
        ],
        ipa: '/ɡoʊ.wɑːn/',
        viRead: 'gâu-won',
        meaning: 'Tiếp tục đi!',
        audioText: 'Go on, I am listening.',
        explain: '"Go" kết thúc bằng âm môi tròn /oʊ/ → khi mở miệng sang "on", môi tự sinh ra âm /w/ siêu mượt.',
        trap: 'Chỉ lướt /w/ thật nhẹ làm cầu nối, KHÔNG đọc nặng kiểu "Gâu - Quon"!'
      },
      {
        id: 'en_vv_2',
        written: 'Do it now',
        spoken: 'Do‿(w)it now',
        markedParts: [
          { text: 'Do', role: 'keep' },
          { text: '‿(w)‿', role: 'insert' },
          { text: 'it now', role: 'keep' }
        ],
        ipa: '/duː.wɪt naʊ/',
        viRead: 'đu-wịt nao',
        meaning: 'Làm ngay bây giờ đi',
        audioText: 'Do it now!',
        explain: 'Âm /uː/ tròn môi trượt sang /ɪ/ tự nhiên tạo cầu nối /w/: "du-wit".',
        trap: 'Nếu ngắt giữa "do" và "it", câu sẽ bị giật cục mất nhịp nói tự nhiên.'
      },
      {
        id: 'en_vv_3',
        written: 'How about you?',
        spoken: 'How‿(w)about you?',
        markedParts: [
          { text: 'How', role: 'keep' },
          { text: '‿(w)‿', role: 'insert' },
          { text: 'abou', role: 'keep' },
          { text: 't‿you?', role: 'link' }
        ],
        ipa: '/haʊ.wə.ˈbaʊ.tʃuː/',
        viRead: 'hao-wờ-bao-chu',
        meaning: 'Còn bạn thì sao?',
        audioText: 'How about you?',
        explain: 'Kết hợp 2 quy tắc: "how + about" chèn /w/ → "how-wabout", rồi "about + you" đồng hóa /t+j/ → "chu"!',
        trap: 'Nghe rất giống "hao-wờ-bao-chu" ở tốc độ bản xứ — nắm 2 quy tắc là nghe ra ngay!'
      },
      {
        id: 'en_vv_4',
        written: 'I agree with you',
        spoken: 'I‿(y)agree with you',
        markedParts: [
          { text: 'I', role: 'keep' },
          { text: '‿(y)‿', role: 'insert' },
          { text: 'agree with you', role: 'keep' }
        ],
        ipa: '/aɪ.jə.ˈɡriː wɪð juː/',
        viRead: 'ai-yờ-gri with du',
        meaning: 'Mình đồng ý với bạn',
        audioText: 'I agree with you.',
        explain: '"I" (/aɪ/) kéo khóe miệng dẹt về phía /i/ → tự động lướt cầu /j/ (y) sang "agree".',
        trap: 'Không dừng cổ họng "Ai... ờ-gri", hãy lướt êm thành "ai-yờ-gri".'
      },
      {
        id: 'en_vv_5',
        written: 'The end',
        spoken: 'Thee‿(y)end',
        markedParts: [
          { text: 'The', role: 'keep' },
          { text: '‿(y)‿', role: 'insert' },
          { text: 'end', role: 'keep' }
        ],
        ipa: '/ðiː.jend/',
        viRead: 'đi-yen',
        meaning: 'Phần kết / Kết thúc',
        audioText: 'That is the end of the story.',
        explain: 'Trước nguyên âm, "the" đổi từ /ðə/ thành /ðiː/ (môi dẹt) và nối mượt bằng cầu /j/ → "đi-yen".',
        trap: 'Nhiều bạn đọc "đơ en" sai cả 2 điểm: phải là "đi" + nối nhẹ "y" → "đi-yen".'
      },
      {
        id: 'en_vv_6',
        written: 'See it clearly',
        spoken: 'See‿(y)it clearly',
        markedParts: [
          { text: 'See', role: 'keep' },
          { text: '‿(y)‿', role: 'insert' },
          { text: 'it clearly', role: 'keep' }
        ],
        ipa: '/siː.jɪt ˈklɪr.li/',
        viRead: 'xi-yịt clia-li',
        meaning: 'Nhìn thấy rõ ràng',
        audioText: 'Can you see it clearly?',
        explain: 'Nguyên âm căng /iː/ trượt thẳng sang /ɪ/ tạo bán âm /j/ nhẹ.',
        trap: 'Tránh nén cổ họng gây tiếng nấc giữa "see" và "it".'
      },
      {
        id: 'en_vv_7',
        written: 'For a while',
        spoken: 'Fo‿ra while',
        markedParts: [
          { text: 'Fo', role: 'keep' },
          { text: 'r‿a', role: 'link' },
          { text: ' while', role: 'keep' }
        ],
        ipa: '/fɔː.rə waɪl/ (yếu: /fə.rə waɪl/)',
        viRead: 'phơ-rờ quai-ồ',
        meaning: 'Trong một khoảng thời gian',
        audioText: 'Let us wait for a while.',
        explain: 'Linking /r/: kể cả giọng Anh–Anh vốn không đọc /r/ cuối "for", khi gặp nguyên âm "a" vẫn bật nối /r/ → "phơ-rờ"!',
        trap: '"For" trong giao tiếp đọc rất nhẹ thành /fər/, nối ngay sang "a" thành "phơ-rờ".'
      }
    ]
  },
  {
    id: 'en_cc_gemination',
    lang: 'en',
    kind: 'linking',
    icon: '⚡',
    badge: 'Quy tắc #3 • C + C',
    title: 'Nối & Giữ Phụ Âm Kép / Đồng Vị (C + C Gemination)',
    subtitle: 'Giữ hơi 1 nhịp dài hơn rồi bật 1 lần duy nhất — không lặp 2 tiếng phụ âm!',
    color: 'from-violet-500 to-purple-600',
    accentBorder: 'border-violet-400/45',
    mechanism:
      'Khi phụ âm cuối Từ 1 GIỐNG HỆT hoặc CÙNG VỊ TRÍ ĐẶT LƯỠI/MÔI với phụ âm đầu Từ 2 (/p-b/, /t-d/, /k-g/, /f-v/, /s-z/), tuyệt đối không bật hơi 2 lần. Chỉ đặt lưỡi/môi giữ hơi 1 nhịp ngắn rồi thả ra cho Từ 2.',
    goldenRule: 'Cùng phụ âm / cùng cặp vô thanh–hữu thanh → Giữ hơi ở Từ 1, chỉ bật ở Từ 2 (black coffee → bla(k)-coffee).',
    registerNote: '✅ Chuẩn giọng bản xứ 100%, giúp giọng nói mượt và đỡ tốn sức gấp đôi.',
    items: [
      {
        id: 'en_cc_1',
        written: 'Black coffee',
        spoken: 'Bla(k)‿coffee',
        markedParts: [
          { text: 'Bla', role: 'keep' },
          { text: 'ck', role: 'drop' },
          { text: '‿coffee', role: 'link' }
        ],
        ipa: '/blækːˈkɔː.fi/',
        viRead: 'blác-có-phi (chỉ bật 1 âm /k/)',
        meaning: 'Cà phê đen',
        audioText: 'I would like a black coffee, please.',
        explain: 'Đưa gốc lưỡi chặn luồng hơi /k/ cuối "black", giữ 0.1 giây rồi bật thẳng ra "coffee".',
        trap: 'Đừng bật "blắc-khờ có-phi" (thêm âm "ờ" thừa ở giữa) — rất nặng giọng học sách!'
      },
      {
        id: 'en_cc_2',
        written: 'Sit down',
        spoken: 'Si(t)‿down',
        markedParts: [
          { text: 'Si', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: '‿down', role: 'link' }
        ],
        ipa: '/sɪt̚.daʊn/',
        viRead: 'xịt-đao (chặn /t/, bật thẳng /d/)',
        meaning: 'Ngồi xuống đi',
        audioText: 'Please sit down.',
        explain: '/t/ và /d/ cùng đặt đầu lưỡi ở chân răng trên: đặt lưỡi chặn hơi "sit" rồi rung cổ họng bật luôn "down".',
        trap: 'Nếu cố bật /t/ rõ ("xít-tờ đao") sẽ cực kỳ gượng và chậm.'
      },
      {
        id: 'en_cc_3',
        written: 'Hot tea',
        spoken: 'Ho(t)‿tea',
        markedParts: [
          { text: 'Ho', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: '‿tea', role: 'link' }
        ],
        ipa: '/hɑːtːiː/',
        viRead: 'hót-ti (giữ 1 nhịp /t/)',
        meaning: 'Trà nóng',
        audioText: 'Would you like some hot tea?',
        explain: '2 âm /t/ nối thành 1 âm /t/ giữ lâu hơn chút xíu rồi bật mạnh sang "tea".',
        trap: 'Giữ khoảng ngắt nhẹ để không biến thành "hotty" (người nóng bỏng).'
      },
      {
        id: 'en_cc_4',
        written: 'Good day',
        spoken: 'Goo(d)‿day',
        markedParts: [
          { text: 'Goo', role: 'keep' },
          { text: 'd', role: 'drop' },
          { text: '‿day', role: 'link' }
        ],
        ipa: '/ɡʊdːeɪ/',
        viRead: 'gút-đây (1 âm /d/ dài)',
        meaning: 'Chúc một ngày tốt lành',
        audioText: 'Have a good day!',
        explain: 'Chặn đầu lưỡi vị trí /d/ ở "good", giữ hơi rồi thả vào "day".',
        trap: 'Tuyệt đối không thêm nguyên âm thừa "gút-đờ đây".'
      },
      {
        id: 'en_cc_5',
        written: 'Stop by',
        spoken: 'Sto(p)‿by',
        markedParts: [
          { text: 'Sto', role: 'keep' },
          { text: 'p', role: 'drop' },
          { text: '‿by', role: 'link' }
        ],
        ipa: '/stɑːp̚.baɪ/',
        viRead: 'xtóp-bai (mím môi giữ /p/, bật /b/)',
        meaning: 'Ghé qua chơi một lát',
        audioText: 'Feel free to stop by anytime.',
        explain: '/p/ và /b/ cùng mím 2 môi: mím môi kết "stop" rồi rung dây thanh mở môi nói "by".',
        trap: 'Không phì hơi "xtóp-pờ bai" — mím môi 1 lần là đủ!'
      },
      {
        id: 'en_cc_6',
        written: 'Bus stop',
        spoken: 'Bu‿stop',
        markedParts: [
          { text: 'Bu', role: 'keep' },
          { text: 's', role: 'drop' },
          { text: '‿stop', role: 'link' }
        ],
        ipa: '/bʌsːtɑːp/',
        viRead: 'bắt-xtóp (kéo nhẹ 1 âm /s/)',
        meaning: 'Trạm xe buýt',
        audioText: 'Meet me at the bus stop.',
        explain: 'Hai âm xát /s/ gộp thành 1 luồng xì /s/ liền mạch kéo dài nhẹ.',
        trap: 'Không ngắt hơi thành 2 tiếng xì rời rạc.'
      },
      {
        id: 'en_cc_7',
        written: 'Keep going',
        spoken: 'Kee(p)‿going',
        markedParts: [
          { text: 'Kee', role: 'keep' },
          { text: 'p', role: 'drop' },
          { text: '‿going', role: 'link' }
        ],
        ipa: '/kiːp̚.ˈɡoʊ.ɪŋ/',
        viRead: 'kíp-gâu-inh (chặn /p/ không bật)',
        meaning: 'Cứ tiếp tục đi nhé!',
        audioText: 'Keep going, you are doing great!',
        explain: 'Stop Holding: phụ âm tắc /p, t, k, b, d, g/ trước một phụ âm khác luôn giữ lại không bật hơi ra ngoài (unreleased stop).',
        trap: 'Bật hơi /p/ ở cuối "keep" trước "going" nghe sẽ rất rời rạc.'
      }
    ]
  },
  {
    id: 'en_elision',
    lang: 'en',
    kind: 'dropping',
    icon: '👻',
    badge: 'Quy tắc #4 • Nuốt Âm',
    title: 'Nuốt Âm & Bỏ Phụ Âm (Elision: /t/, /d/, /h/, /v/, /g/)',
    subtitle: 'Bí ẩn vì sao nghe phim Mỹ cảm giác người ta "bỏ mất" chữ t, d, h, v!',
    color: 'from-rose-500 to-pink-600',
    accentBorder: 'border-rose-400/45',
    mechanism:
      'Để miệng không bị vấp khi nói tốc độ thật, người bản xứ thường bỏ hoàn toàn các phụ âm nằm kẹt giữa cụm phụ âm (/t/, /d/), bỏ /h/ ở đại từ không nhấn (him/her/his/have), bỏ /v/ trong "of" trước phụ âm, và bỏ /t/ sau /n/ (giọng Mỹ).',
    goldenRule: 'C + t/d + C → Nuốt t/d | Động từ + him/her → Nuốt h | of + C → Nuốt v ("a cuppa tea").',
    registerNote: '✅ Cực phổ biến trong mọi hội thoại tự nhiên; giúp tăng tốc độ nghe hiểu lên gấp đôi!',
    items: [
      {
        id: 'en_el_1',
        written: 'Next week',
        spoken: 'Nex(t) week',
        markedParts: [
          { text: 'Nex', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: ' week', role: 'keep' }
        ],
        ipa: '/neks wiːk/',
        viRead: 'néc-xờ uýc (nuốt chữ t)',
        meaning: 'Tuần sau',
        audioText: 'See you next week!',
        explain: 'Âm /t/ kẹp giữa /s/ (trong x=/ks/) và /w/ → quá khó bật nhanh nên người bản xứ nuốt sạch /t/!',
        trap: 'Tương tự với: "next month", "next time", "last night", "first place".'
      },
      {
        id: 'en_el_2',
        written: 'Best friend',
        spoken: 'Bes(t) friend',
        markedParts: [
          { text: 'Bes', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: ' friend', role: 'keep' }
        ],
        ipa: '/bes frend/',
        viRead: 'bét-sờ phren (nuốt t)',
        meaning: 'Bạn thân nhất',
        audioText: 'She is my best friend.',
        explain: '/t/ kẹp giữa /s/ và /f/ → nuốt /t/ giúp cụm nói cực nhẹ và trôi chảy.',
        trap: 'Đừng quên giữ âm /s/ của "best" — chỉ bỏ /t/, không biến thành "be friend"!'
      },
      {
        id: 'en_el_3',
        written: 'Old man',
        spoken: 'Ol(d) man',
        markedParts: [
          { text: 'Ol', role: 'keep' },
          { text: 'd', role: 'drop' },
          { text: ' man', role: 'keep' }
        ],
        ipa: '/oʊl mæn/',
        viRead: 'âu-lờ men (nuốt d)',
        meaning: 'Ông lão / Người đàn ông lớn tuổi',
        audioText: 'The old man smiled warmly.',
        explain: '/d/ kẹp giữa /l/ và /m/ → nuốt /d/. Tương tự: "cold weather", "hand me", "stand by", "friend zone".',
        trap: 'Chỉ nuốt /d/ khi từ sau bắt đầu bằng PHỤ ÂM; nếu từ sau là nguyên âm ("old age") thì PHẢI nối /d/ ("ôl-đâyj")!'
      },
      {
        id: 'en_el_4',
        written: 'Tell him',
        spoken: "Tell‿(h)im → Te-lim",
        markedParts: [
          { text: 'Te', role: 'keep' },
          { text: 'll‿', role: 'link' },
          { text: 'h', role: 'drop' },
          { text: 'im', role: 'keep' }
        ],
        ipa: '/ˈte.lɪm/',
        viRead: 'teo-lim',
        meaning: 'Nói với anh ấy đi',
        audioText: 'Please tell him I called.',
        explain: 'H-Dropping: Đại từ "him, her, his, them" không mang trọng âm nên nuốt /h/, rồi nối thẳng /l/ sang /ɪm/ → "te-lim"!',
        trap: 'Chỉ bỏ /h/ khi KHÔNG nhấn mạnh vào đối tượng. Nếu nhấn ("Tell HIM, not her!") thì giữ nguyên /h/.'
      },
      {
        id: 'en_el_5',
        written: 'Give her a call',
        spoken: 'Gi‿v(h)er‿a call',
        markedParts: [
          { text: 'Gi', role: 'keep' },
          { text: 've‿', role: 'link' },
          { text: 'h', role: 'drop' },
          { text: 'er‿a', role: 'link' },
          { text: ' call', role: 'keep' }
        ],
        ipa: '/ˈɡɪ.və.rə kɔːl/',
        viRead: 'gi-vơ-rờ col',
        meaning: 'Gọi điện cho cô ấy đi',
        audioText: 'Give her a call tonight.',
        explain: 'Bỏ /h/ trong "her" → nối /v/ sang "er" ("gi-vơ") → nối /r/ sang "a" ("rờ")!',
        trap: 'Nghe chuỗi "gi-vơ-rờ" rất nhanh — nhận diện được H-dropping là giải mã được ngay!'
      },
      {
        id: 'en_el_6',
        written: 'A cup of tea',
        spoken: 'A cup‿o(f) tea',
        markedParts: [
          { text: 'A cu', role: 'keep' },
          { text: 'p‿o', role: 'link' },
          { text: 'f', role: 'drop' },
          { text: ' tea', role: 'keep' }
        ],
        ipa: '/ə ˈkʌ.pə tiː/',
        viRead: 'ơ cắp-pờ ti',
        meaning: 'Một tách trà',
        audioText: 'Would you like a cup of tea?',
        explain: 'Trước phụ âm, từ "of" nuốt âm /v/ chỉ còn âm yếu /ə/, rồi nối với /p/ tạo thành "cup-pa"!',
        trap: 'Tương tự: "a lot of money" → "a lotta money", "out of time" → "outta time", "kind of cute" → "kinda cute".'
      },
      {
        id: 'en_el_7',
        written: 'Internet / Twenty',
        spoken: 'In-ner-net / Twen-ny',
        markedParts: [
          { text: 'In', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: 'ernet / Twen', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: 'y', role: 'keep' }
        ],
        ipa: '/ˈɪ.nɚ.net/ • /ˈtwe.ni/',
        viRead: 'in-nơ-nét • tuen-ni',
        meaning: 'Mạng Internet / Số hai mươi',
        audioText: 'The internet costs twenty dollars.',
        explain: 'Quy tắc giọng Mỹ: âm /t/ đứng ngay sau /n/ trong âm tiết không nhấn thường bị nuốt (interview → innerview, center → cenner, advantage → advannage).',
        trap: 'Giọng Anh–Anh vẫn giữ /t/ rõ hơn, còn giọng Mỹ nuốt /t/ gần như 90% trong giao tiếp!'
      },
      {
        id: 'en_el_8',
        written: 'Must be / Most people',
        spoken: 'Mus(t) be / Mos(t) people',
        markedParts: [
          { text: 'Mus', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: ' be / Mos', role: 'keep' },
          { text: 't', role: 'drop' },
          { text: ' people', role: 'keep' }
        ],
        ipa: '/mʌs biː/ • /moʊs ˈpiː.pəl/',
        viRead: 'mớt-xờ bi • mâu-xờ pí-pồ',
        meaning: 'Chắc hẳn là / Hầu hết mọi người',
        audioText: 'You must be tired after work.',
        explain: 'Cụm -st đứng trước phụ âm /b, p, m, k, l/ gần như luôn nuốt /t/.',
        trap: 'Vẫn giữ rõ âm /s/ cuối để không nhầm từ.'
      }
    ]
  },
  {
    id: 'en_assimilation',
    lang: 'en',
    kind: 'assimilation',
    icon: '🔥',
    badge: 'Quy tắc #5 • Đồng Hóa',
    title: 'Đồng Hóa Âm Biến Hình (Assimilation / Palatalization)',
    subtitle: 'Khi /t, d, s, z/ đụng "you/your" → biến ngay thành /ch, j, sh, zh/!',
    color: 'from-amber-500 to-orange-600',
    accentBorder: 'border-amber-400/45',
    mechanism:
      'Âm cuối của từ trước bị "nhiễm" vị trí đặt lưỡi/môi của âm đầu từ sau để tiết kiệm cử động lưỡi. Đặc biệt kinh điển nhất là 4 công thức gặp "you / your" (/j/) và đồng hóa môi /n/ → /m/.',
    goldenRule: 't+y → ch (don\'t you = don-chu) | d+y → j (did you = di-ju) | s+y → sh (miss you = mi-shu) | n+p/b/m → m.',
    registerNote: '✅ Xuất hiện liên tục trong 99% hội thoại, bài nghe TOEIC/IELTS và phim ảnh!',
    items: [
      {
        id: 'en_as_1',
        written: "Don't you know?",
        spoken: "Don‿chu know?",
        markedParts: [
          { text: 'Don', role: 'keep' },
          { text: "'t‿you", role: 'blend' },
          { text: ' know?', role: 'keep' }
        ],
        ipa: '/ˈdoʊn.tʃə noʊ/',
        viRead: 'đôn-chơ nâu?',
        meaning: 'Bạn không biết sao?',
        audioText: "Don't you know?",
        explain: '/t/ + /j/ hòa quyện thành âm /tʃ/ (ch): "don-chu / don-chơ". Tương tự: "can\'t you" → "can-chu", "won\'t you" → "won-chu".',
        trap: 'Nếu chờ nghe rõ "đôn-tờ diu" bạn sẽ bị bỏ lỡ câu hỏi ngay lập tức!'
      },
      {
        id: 'en_as_2',
        written: 'Did you eat?',
        spoken: 'Di‿ju eat? (nhanh: Jeet?)',
        markedParts: [
          { text: 'Di', role: 'keep' },
          { text: 'd‿you', role: 'blend' },
          { text: ' eat?', role: 'keep' }
        ],
        ipa: '/ˈdɪ.dʒə iːt/',
        viRead: 'đí-dơ ít? (nhanh: đít-ju ít?)',
        meaning: 'Bạn ăn cơm chưa?',
        audioText: 'Did you eat lunch yet?',
        explain: '/d/ + /j/ hòa thành /dʒ/ (giống chữ "j" trong "jam"): "di-ju / di-jơ".',
        trap: 'Nhanh cực độ ở Mỹ còn gộp thành "Jeet yet?" — nhận ra gốc "Did you eat" là hiểu ngay!'
      },
      {
        id: 'en_as_3',
        written: 'Would you like...?',
        spoken: 'Wou‿ju like...?',
        markedParts: [
          { text: 'Woul', role: 'keep' },
          { text: 'd‿you', role: 'blend' },
          { text: ' like...?', role: 'keep' }
        ],
        ipa: '/ˈwʊ.dʒə laɪk/',
        viRead: 'u-dơ lai...?',
        meaning: 'Bạn có muốn... không? (rất lịch sự)',
        audioText: 'Would you like some water?',
        explain: 'Âm /d/ gặp /j/ thành /dʒ/: "would you → wou-ju", "could you → cou-ju", "told you → tol-ju".',
        trap: 'Dù nói nối "wou-ju" vẫn hoàn toàn LỊCH SỰ trong nhà hàng, khách sạn và công sở!'
      },
      {
        id: 'en_as_4',
        written: 'Nice to meet you',
        spoken: 'Nice to mee‿chu',
        markedParts: [
          { text: 'Nice to mee', role: 'keep' },
          { text: 't‿you', role: 'blend' }
        ],
        ipa: '/naɪs tə ˈmiː.tʃuː/',
        viRead: 'nai-xờ tơ mí-chu',
        meaning: 'Rất vui được gặp bạn',
        audioText: 'Nice to meet you!',
        explain: 'Câu chào quốc dân: /t/ + /j/ → /tʃ/ ("mí-chu"), còn "to" đọc yếu thành /tə/ ("tơ").',
        trap: 'Tránh đọc cứng "Nai tu mít diu" — nối "mí-chu" phát là chuẩn giọng bản xứ ngay!'
      },
      {
        id: 'en_as_5',
        written: 'I miss you / Bless you',
        spoken: 'I mi‿shu / Ble‿shu',
        markedParts: [
          { text: 'I mi', role: 'keep' },
          { text: 'ss‿you', role: 'blend' },
          { text: ' / Ble', role: 'keep' },
          { text: 'ss‿you', role: 'blend' }
        ],
        ipa: '/aɪ ˈmɪ.ʃuː/ • /ˈble.ʃuː/',
        viRead: 'ai mí-su • blé-su (uốn lưỡi sh)',
        meaning: 'Mình nhớ bạn / Chúc sức khỏe (khi ai hắt xì)',
        audioText: 'I miss you so much. Bless you!',
        explain: '/s/ + /j/ đồng hóa thành âm xát tròn môi /ʃ/ ("sh"): "mí-shu", "blé-shu".',
        trap: 'Cặp hữu thanh /z/ + /j/ → /ʒ/: "as you wish" → "a-zhu wish".'
      },
      {
        id: 'en_as_6',
        written: 'Got you! / Bet you',
        spoken: 'Got-cha! / Be-cha',
        markedParts: [
          { text: 'Go', role: 'keep' },
          { text: 't‿you!', role: 'blend' }
        ],
        ipa: '/ˈɡɑː.tʃə/ • /ˈbe.tʃə/',
        viRead: 'gó-chờ! (Hiểu rồi! / Tóm được rồi!)',
        meaning: 'Hiểu rồi nha! / Cá với bạn luôn',
        audioText: 'Gotcha! I understand now.',
        explain: 'Đã thông dụng tới mức có cách viết khẩu ngữ riêng "Gotcha!" (= I got you / I understand).',
        trap: 'Dùng thoải mái khi nói với bạn bè/đồng nghiệp thân, không viết "gotcha" trong báo cáo trang trọng.'
      },
      {
        id: 'en_as_7',
        written: 'Ten bucks / In Paris',
        spoken: 'Tem bucks / Im Paris',
        markedParts: [
          { text: 'Te', role: 'keep' },
          { text: 'n→m', role: 'blend' },
          { text: ' bucks / I', role: 'keep' },
          { text: 'n→m', role: 'blend' },
          { text: ' Paris', role: 'keep' }
        ],
        ipa: '/tem bʌks/ • /ɪm ˈpæ.rɪs/',
        viRead: 'tem bắc-xờ • im Pa-rit',
        meaning: 'Mười đô la / Ở Paris',
        audioText: 'It costs ten bucks in Paris.',
        explain: 'Đồng hóa môi: trước âm hai môi /p, b, m/, âm mũi đầu lưỡi /n/ tự biến thành âm mũi hai môi /m/ để khỏi di chuyển lưỡi thừa!',
        trap: 'Tương tự: "green park" → "greem park", "one more" → "wam more".'
      }
    ]
  },
  {
    id: 'en_flap_glottal',
    lang: 'en',
    kind: 'linking',
    icon: '🥁',
    badge: 'Quy tắc #6 • Giọng Mỹ',
    title: 'Âm Vỗ Lưỡi Flap T (/ɾ/) & Chặn Thanh Hầu Glottal (/ʔ/)',
    subtitle: '2 kỹ thuật đặc trưng nhất biến giọng học sách thành giọng Mỹ mượt tự nhiên',
    color: 'from-emerald-500 to-teal-600',
    accentBorder: 'border-emerald-400/45',
    mechanism:
      'Trong tiếng Anh–Mỹ: (1) Chữ T/TT/D nằm giữa 2 nguyên âm (âm sau không nhấn) sẽ vỗ lưỡi cực nhanh vào nướu như chữ "đ/r" nhẹ (Flap T); (2) Chữ T đứng trước âm tiết không nhấn "-en/-on/-ain" bị chặn gọn ở thanh hầu (Glottal Stop /ʔ/).',
    goldenRule: 'V + t + V (không nhấn) → vỗ nhẹ /đ/ ("water → wa-der") | t + n (cuối) → ngắt họng /ʔn/ ("mountain → moun-ʔn").',
    registerNote: '✅ Đặc trưng vàng của tiếng Anh–Mỹ hiện đại (General American).',
    items: [
      {
        id: 'en_fg_1',
        written: 'Water / Better',
        spoken: 'Wa-der / Be-der',
        markedParts: [
          { text: 'Wa', role: 'keep' },
          { text: 't→ɾ', role: 'blend' },
          { text: 'er / Be', role: 'keep' },
          { text: 'tt→ɾ', role: 'blend' },
          { text: 'er', role: 'keep' }
        ],
        ipa: '/ˈwɑː.ɾɚ/ • /ˈbe.ɾɚ/',
        viRead: 'woa-đờ • bé-đờ (vỗ lưỡi cực nhẹ)',
        meaning: 'Nước / Tốt hơn',
        audioText: 'Cold water feels much better.',
        explain: 'Đầu lưỡi chỉ quẹt nhẹ 1 tích tắc lên gờ lợi trên (giữa âm /d/ và /r/), không đóng cứng.',
        trap: 'Đừng đọc thành chữ "Đ" nặng của tiếng Việt — chỉ chạm lướt siêu nhẹ!'
      },
      {
        id: 'en_fg_2',
        written: 'Put it on',
        spoken: 'Pu‿di‿don',
        markedParts: [
          { text: 'Pu', role: 'keep' },
          { text: 't‿i', role: 'blend' },
          { text: 't‿on', role: 'blend' }
        ],
        ipa: '/pʊ.ɾɪ.ɾɑːn/',
        viRead: 'pu-đị-đon',
        meaning: 'Mặc vào / Đeo vào / Bật lên',
        audioText: 'Put it on right now.',
        explain: 'Flap T xuyên ranh giới từ! Cả 2 chữ "t" đều kẹp giữa nguyên âm nên hóa thành chuỗi vỗ siêu êm "pu-di-don".',
        trap: 'Tương tự: "get it out" → "ge-di-dout", "cut it out" → "cu-di-dout".'
      },
      {
        id: 'en_fg_3',
        written: 'Not at all',
        spoken: 'No‿da‿dall',
        markedParts: [
          { text: 'No', role: 'keep' },
          { text: 't‿a', role: 'blend' },
          { text: 't‿all', role: 'blend' }
        ],
        ipa: '/nɑː.ɾə.ɾɔːl/',
        viRead: 'no-đờ-đol',
        meaning: 'Không có gì đâu / Chẳng hề chút nào',
        audioText: 'Thank you! — Not at all!',
        explain: 'Cả 2 âm /t/ kẹp giữa nguyên âm đều vỗ nhẹ thành /ɾ/, tạo nhịp cực êm.',
        trap: 'Câu đáp lời cảm ơn siêu hay — nối chuẩn sẽ nghe rất tự nhiên!'
      },
      {
        id: 'en_fg_4',
        written: 'A lot of people',
        spoken: 'A lo‿da people',
        markedParts: [
          { text: 'A lo', role: 'keep' },
          { text: 't‿o', role: 'blend' },
          { text: 'f', role: 'drop' },
          { text: ' people', role: 'keep' }
        ],
        ipa: '/ə ˈlɑː.ɾə ˈpiː.pəl/',
        viRead: 'ơ la-đờ pí-pồ',
        meaning: 'Rất nhiều người',
        audioText: 'A lot of people love music.',
        explain: 'Kết hợp Nuốt /v/ trong "of" + Flap T ở "lot" → "a lotta" (/ə lɑːɾə/).',
        trap: 'Không đọc "ờ lót óp pí-pồ" — quá nặng và chậm.'
      },
      {
        id: 'en_fg_5',
        written: 'What a great idea!',
        spoken: 'Wha‿da great‿idea!',
        markedParts: [
          { text: 'Wha', role: 'keep' },
          { text: 't‿a', role: 'blend' },
          { text: ' grea', role: 'keep' },
          { text: 't‿idea!', role: 'blend' }
        ],
        ipa: '/ˈwʌ.ɾə ɡreɪ.ɾaɪ.ˈdiː.ə/',
        viRead: 'woa-đờ grây-đai-đia!',
        meaning: 'Ý tưởng tuyệt vời quá!',
        audioText: 'What a great idea!',
        explain: '"What a" → "wha-da"; "great idea" → "grei-didea".',
        trap: 'Cả 2 vị trí /t/ đều đứng giữa nguyên âm nên đều vỗ nhẹ!'
      },
      {
        id: 'en_fg_6',
        written: 'Mountain / Button',
        spoken: 'Moun-ʔn / Bu-ʔn',
        markedParts: [
          { text: 'Moun', role: 'keep' },
          { text: 't→ʔ', role: 'drop' },
          { text: 'ain / Bu', role: 'keep' },
          { text: 'tt→ʔ', role: 'drop' },
          { text: 'on', role: 'keep' }
        ],
        ipa: '/ˈmaʊn.ʔn̩/ • /ˈbʌ.ʔn̩/',
        viRead: 'mao-ừng • bấ-ừng (ngắt hơi cổ họng)',
        meaning: 'Ngọn núi / Cái cúc áo, nút bấm',
        audioText: 'Press the button near the mountain.',
        explain: 'Glottal Stop: đóng nhanh thanh hầu (như lúc nói "uh-oh!") thay cho /t/, rồi thả hơi thẳng qua mũi cho âm /n/.',
        trap: 'Tương tự: "curtain", "certain", "kitten", "Latin", "Manhattan".'
      },
      {
        id: 'en_fg_7',
        written: 'Important / Written',
        spoken: 'Impor-ʔnt / Wri-ʔn',
        markedParts: [
          { text: 'Impor', role: 'keep' },
          { text: 't→ʔ', role: 'drop' },
          { text: 'ant / Wri', role: 'keep' },
          { text: 'tt→ʔ', role: 'drop' },
          { text: 'en', role: 'keep' }
        ],
        ipa: '/ɪm.ˈpɔːr.ʔn̩t/ • /ˈrɪ.ʔn̩/',
        viRead: 'im-po-ừngt • ri-ừng',
        meaning: 'Quan trọng / Được viết ra',
        audioText: 'This is very important.',
        explain: 'Ngắt nhẹ ở cổ họng trước /n/ giúp nói "important" nhẹ bẫng mà chuẩn Mỹ 100%.',
        trap: 'Không bật "im-po-tần-tờ" quá nặng.'
      }
    ]
  },
  {
    id: 'en_weak_reductions',
    lang: 'en',
    kind: 'reduction',
    icon: '💨',
    badge: 'Quy tắc #7 • Rút Gọn',
    title: 'Rút Gọn Từ Chức Năng & Khẩu Ngữ Bản Xứ (Reductions & Weak Forms)',
    subtitle: 'Giải mã gonna, wanna, gotta, gimme, lemme, dunno, shoulda & âm yếu Schwa /ə/',
    color: 'from-fuchsia-500 to-purple-600',
    accentBorder: 'border-fuchsia-400/45',
    mechanism:
      'Tiếng Anh là ngôn ngữ theo nhịp trọng âm (Stress-Timed): Từ mang nội dung (Danh, Động, Tính, Trạng) đọc RÕ và DÀI; còn Từ chức năng (to, for, of, and, have, you, can) bị nén thành âm yếu /ə/ hoặc hợp nhất vào động từ đứng trước.',
    goldenRule: 'Nói nhanh gọn từ chức năng bằng âm /ə/ → câu nói tự có giai điệu lên xuống cực tây!',
    registerNote: '⚠️ QUAN TRỌNG: Nói thoải mái trong giao tiếp hằng ngày, phim ảnh & IELTS Speaking tự nhiên — NHƯNG TUYỆT ĐỐI KHÔNG VIẾT "gonna/wanna/gimme" trong IELTS Writing hay email công việc!',
    items: [
      {
        id: 'en_wr_1',
        written: 'Going to → Gonna',
        spoken: "I'm gonna try",
        markedParts: [
          { text: "I'm ", role: 'keep' },
          { text: 'going to → gonna', role: 'blend' },
          { text: ' try', role: 'keep' }
        ],
        ipa: '/aɪm ˈɡʌ.nə traɪ/',
        viRead: 'aim go-nờ trai',
        meaning: 'Mình sắp / sẽ thử',
        audioText: "I'm going to try my best.",
        explain: 'CHỈ rút gọn thành "gonna" khi sau "going to" là ĐỘNG TỪ ("going to go/eat/try").',
        trap: 'CẤM nói "I\'m gonna school" ❌ khi sau "to" là ĐỊA ĐIỂM! Phải giữ "going to school" ✅.'
      },
      {
        id: 'en_wr_2',
        written: 'Want to → Wanna',
        spoken: 'Do you wanna come?',
        markedParts: [
          { text: 'D\'ya ', role: 'blend' },
          { text: 'want to → wanna', role: 'blend' },
          { text: ' come?', role: 'keep' }
        ],
        ipa: '/djə ˈwɑː.nə kʌm/',
        viRead: 'đơ-yờ woa-nờ căm?',
        meaning: 'Bạn có muốn đi cùng không?',
        audioText: 'Do you want to come with us?',
        explain: 'Nuốt /t/ sau /n/ + nén "to" → "wanna". Chỉ dùng cho I/you/we/they (KHÔNG dùng cho ngôi 3 số ít "he wants to" → KHÔNG nói "he wanna" ❌!).',
        trap: 'Sai kinh điển: "She wanna go" ❌ → Đúng: "She wants to go" (nói nhanh: "She wansta go") ✅.'
      },
      {
        id: 'en_wr_3',
        written: 'Have got to → Gotta',
        spoken: 'I gotta go now',
        markedParts: [
          { text: '(I\'ve) ', role: 'drop' },
          { text: 'got to → gotta', role: 'blend' },
          { text: ' go now', role: 'keep' }
        ],
        ipa: '/aɪ ˈɡɑː.ɾə ɡoʊ naʊ/',
        viRead: 'ai ga-đờ gâu nao',
        meaning: 'Mình phải đi ngay bây giờ rồi',
        audioText: 'Sorry, I have got to go now.',
        explain: 'Vừa bỏ "have", vừa vỗ /t/ + nén "to" → "gotta" (/ɡɑːɾə/). Ngắn gọn chỉ còn 1 nửa độ dài!',
        trap: 'Không dùng "gotta" trong văn viết học thuật — thay bằng "have to" hoặc "must".'
      },
      {
        id: 'en_wr_4',
        written: 'Give me / Let me → Gimme / Lemme',
        spoken: 'Gimme a sec / Lemme see',
        markedParts: [
          { text: 'Give me → Gimme', role: 'blend' },
          { text: ' a sec / ', role: 'keep' },
          { text: 'Let me → Lemme', role: 'blend' },
          { text: ' see', role: 'keep' }
        ],
        ipa: '/ˈɡɪ.mi ə sek/ • /ˈle.mi siː/',
        viRead: 'gim-mi ơ xéc • lem-mi xi',
        meaning: 'Chờ mình 1 giây / Để mình xem nào',
        audioText: 'Give me a second, let me check.',
        explain: 'Âm /v/ và /t/ bị đồng hóa hoàn toàn vào âm mũi /m/ của "me" → "gimme / lemme".',
        trap: 'Cực thân mật — nói với bạn bè/gia đình thì siêu tự nhiên, với sếp nên nói đầy đủ "Let me check".'
      },
      {
        id: 'en_wr_5',
        written: "I don't know → I dunno",
        spoken: 'I dunno',
        markedParts: [
          { text: 'I ', role: 'keep' },
          { text: "don't know → dunno", role: 'blend' }
        ],
        ipa: '/aɪ də.ˈnoʊ/',
        viRead: 'ai đờ-nâu',
        meaning: 'Mình cũng không rõ nữa',
        audioText: "Honestly, I don't know.",
        explain: 'Nén nhanh "don\'t" thành /də/ (nuốt cả /n/ và /t/) rồi nối thẳng vào "know".',
        trap: 'Khi cần khẳng định chắc chắn/lịch sự hãy đọc rõ "I don\'t know".'
      },
      {
        id: 'en_wr_6',
        written: 'Should have / Would have / Could have',
        spoken: 'Shoulda / Woulda / Coulda',
        markedParts: [
          { text: 'Should have → Shoulda', role: 'blend' },
          { text: ' told me', role: 'keep' }
        ],
        ipa: '/ˈʃʊ.ɾə/ • /ˈwʊ.ɾə/ • /ˈkʊ.ɾə/',
        viRead: 'su-đờ • u-đờ • cu-đờ',
        meaning: 'Lẽ ra nên / Đã định / Đáng lẽ có thể',
        audioText: 'You should have told me earlier!',
        explain: 'Nuốt /h/ và /v/ trong "have" chỉ còn /ə/, nối với /d/ → "shoulda / woulda / coulda".',
        trap: 'Bẫy chính tả kinh điển của cả người Mỹ: nghe là "shoulda" nhưng KHI VIẾT phải là "should have" (CẤM viết "should of" ❌!).'
      },
      {
        id: 'en_wr_7',
        written: 'What are you doing?',
        spoken: "Whatcha doin'?",
        markedParts: [
          { text: 'What are you → Whatcha', role: 'blend' },
          { text: " doin'", role: 'drop' },
          { text: '?', role: 'keep' }
        ],
        ipa: '/ˈwʌ.tʃə ˈduː.ɪn/',
        viRead: 'woa-chờ đu-in?',
        meaning: 'Bạn đang làm gì thế?',
        audioText: 'Hey, what are you doing?',
        explain: 'Gộp cả 3 từ "what + are + you" thành "whatcha" + nuốt /g/ cuối "doing" → "doin\'".',
        trap: 'Câu mở đầu thân mật số 1 khi gặp bạn bè!'
      },
      {
        id: 'en_wr_8',
        written: 'Bread and butter / For you',
        spoken: "Bread 'n butter / Fər ya",
        markedParts: [
          { text: 'Bread ', role: 'keep' },
          { text: "and → 'n", role: 'blend' },
          { text: ' butter / ', role: 'keep' },
          { text: 'For you → Fər ya', role: 'blend' }
        ],
        ipa: '/bred ən ˈbʌ.ɾɚ/ • /fɚ jə/',
        viRead: 'brét-n bơ-đờ • phơ yờ',
        meaning: 'Bánh mì và bơ / Dành cho bạn',
        audioText: 'I bought bread and butter for you.',
        explain: 'Weak Forms chuẩn mực: "and" → /ən/, "for" → /fɚ/, "you" → /jə/. Giữ nhịp nhanh gọn cho toàn câu.',
        trap: 'Đừng bao giờ đọc to rõ "EN", "FO", "IU" ngang bằng với danh từ chính!'
      }
    ]
  },
  {
    id: 'en_ellipsis_dropping',
    lang: 'en',
    kind: 'ellipsis',
    icon: '✂️',
    badge: 'Quy tắc #8 • Bỏ Từ',
    title: 'Bỏ Từ Tự Nhiên Trong Câu Giao Tiếp (Conversational Ellipsis)',
    subtitle: 'Người bản xứ cắt bỏ Chủ ngữ, Trợ động từ, "that" & vế lặp như thế nào cho tự nhiên?',
    color: 'from-amber-400 to-rose-500',
    accentBorder: 'border-amber-300/50',
    mechanism:
      'Trong đối thoại trực tiếp, cả 2 người đều biết rõ ai đang nói chuyện với ai và bối cảnh hiện tại. Vì vậy tiếng Anh cho phép lược bỏ (Ellipsis) những từ dễ đoán ở đầu câu (Are you / Do you / Have you / It is / I am), bỏ "that", và bỏ động từ lặp ở vế sau.',
    goldenRule: 'Chỉ bỏ từ KHI BỐI CẢNH ĐÃ RÕ 100% — giữ lại từ khóa mang nghĩa chính & ngữ điệu hỏi/khẳng định!',
    registerNote: '✅ Cực tự nhiên trong giao tiếp đời sống, hội thoại nhanh, tin nhắn và IELTS Speaking Part 1. Không dùng kiểu bỏ chủ ngữ trong bài luận IELTS Writing!',
    items: [
      {
        id: 'en_ep_1',
        written: 'Are you ready to go?',
        spoken: '(Are you) Ready to go?',
        markedParts: [
          { text: 'Are you', role: 'drop' },
          { text: ' Ready to go?', role: 'keep' }
        ],
        ipa: '/ˈre.ɾi tə ɡoʊ↗/',
        viRead: 'ré-đi tơ gâu? (lên giọng cuối câu)',
        meaning: 'Sẵn sàng đi chưa?',
        audioText: 'Ready to go?',
        explain: 'Bỏ hẳn "Are you" ở đầu câu hỏi Yes/No khi đang nhìn thẳng vào người nghe — chỉ cần lên giọng cuối câu là đủ ý hỏi!',
        trap: 'Quên lên giọng cuối câu sẽ nghe giống câu khẳng định "Sẵn sàng rồi".'
      },
      {
        id: 'en_ep_2',
        written: 'Do you want some coffee?',
        spoken: '(Do you) Want some coffee?',
        markedParts: [
          { text: 'Do you', role: 'drop' },
          { text: ' Want some coffee?', role: 'keep' }
        ],
        ipa: '/wɑːnt səm ˈkɔː.fi↗/',
        viRead: 'woan xầm có-phi?',
        meaning: 'Uống chút cà phê không?',
        audioText: 'Want some coffee?',
        explain: 'Bỏ "Do you" trong lời mời thân mật: "Want a hand?" (Cần giúp một tay không?), "Need anything?" (Cần gì không?).',
        trap: 'Với khách hàng/đối tác lạ nên giữ đầy đủ "Would you like some coffee?" để giữ phép lịch sự.'
      },
      {
        id: 'en_ep_3',
        written: 'Have you got a minute?',
        spoken: '(Have you) Got a minute?',
        markedParts: [
          { text: 'Have you', role: 'drop' },
          { text: ' Go', role: 'keep' },
          { text: 't‿a', role: 'blend' },
          { text: ' minute?', role: 'keep' }
        ],
        ipa: '/ˈɡɑː.ɾə ˈmɪ.nɪt↗/',
        viRead: 'ga-đờ mí-nịt?',
        meaning: 'Bạn có rảnh 1 phút không?',
        audioText: 'Got a minute?',
        explain: 'Bỏ "Have you" + nối Flap T "got a" → "gotta minute?". Tương tự: "(Have you) Been here long?" (Bạn tới lâu chưa?).',
        trap: 'Cực kỳ thông dụng nơi công sở với đồng nghiệp thân thiết.'
      },
      {
        id: 'en_ep_4',
        written: 'Did you hear that? / Did you see it?',
        spoken: '(Did you) Hear that? / See that?',
        markedParts: [
          { text: 'Did you', role: 'drop' },
          { text: ' Hear that?', role: 'keep' }
        ],
        ipa: '/hɪr ðæt↗/',
        viRead: 'hia đát?',
        meaning: 'Nghe thấy tiếng đó không?',
        audioText: 'Hear that?',
        explain: 'Động từ vẫn giữ nguyên mẫu (Hear/See) dù đã lược bỏ "Did you" phía trước!',
        trap: 'Cấm chia quá khứ thành "Heard that?" nếu ý là câu hỏi "Did you hear..." — dù khẩu ngữ đôi khi vẫn nói "Heard the news?" (= Have you heard the news?).'
      },
      {
        id: 'en_ep_5',
        written: 'It sounds good to me!',
        spoken: '(It) Sounds good to me!',
        markedParts: [
          { text: 'It', role: 'drop' },
          { text: ' Sounds good to me!', role: 'keep' }
        ],
        ipa: '/saʊndz ɡʊd tə miː/',
        viRead: 'xaoz gút tơ mi!',
        meaning: 'Nghe ổn áp đấy!',
        audioText: 'Sounds good to me!',
        explain: 'Bỏ chủ ngữ giả "It" nhưng ĐỘNG TỪ VẪN GIỮ -S ("Sounds", "Looks great!", "Makes sense!", "Seems fair!").',
        trap: 'Lỗi cực hay mắc: bỏ "It" xong quên luôn "-s" thành "Sound good" ❌ — BẮT BUỘC giữ "Sounds good!" ✅!'
      },
      {
        id: 'en_ep_6',
        written: "I'm coming! / I don't think so.",
        spoken: "(I'm) Coming! / (I) Don't think so.",
        markedParts: [
          { text: "I'm", role: 'drop' },
          { text: ' Coming! / ', role: 'keep' },
          { text: 'I', role: 'drop' },
          { text: " Don't think so.", role: 'keep' }
        ],
        ipa: '/ˈkʌ.mɪŋ/ • /doʊnt θɪŋk soʊ/',
        viRead: 'căm-minh! • đôn thinh sâu',
        meaning: 'Ra ngay đây! / Chắc không phải vậy đâu.',
        audioText: "Coming! Wait a second.",
        explain: 'Bỏ "I / I\'m" ở các phản xạ tức thì: "(I\'m) Sorry!", "(I\'ll) Be right back!", "(I) Hope so!", "(I) Doubt it!".',
        trap: 'Chỉ bỏ chủ ngữ "I" ở ĐẦU câu ngắn; KHÔNG được bỏ chủ ngữ ở giữa mệnh đề phụ.'
      },
      {
        id: 'en_ep_7',
        written: 'The movie that I watched yesterday',
        spoken: 'The movie (that) I watched yesterday',
        markedParts: [
          { text: 'The movie ', role: 'keep' },
          { text: 'that', role: 'drop' },
          { text: ' I watched yesterday', role: 'keep' }
        ],
        ipa: '/ðə ˈmuː.vi aɪ wɑːtʃt ˈjes.tɚ.deɪ/',
        viRead: 'đơ mú-vi ai woácht yét-xtơ-đây',
        meaning: 'Bộ phim mà hôm qua mình xem',
        audioText: 'The movie I watched yesterday was amazing.',
        explain: 'Bỏ "that/which/who" khi nó đóng vai TÂN NGỮ (ngay sau nó có chủ ngữ "I/you/she"). Cũng bỏ "that" sau động từ nghĩ/nói: "I think (that) you\'re right".',
        trap: 'CẤM bỏ "who/that" khi nó là CHỦ NGỮ ("The man who called me" — KHÔNG nói "The man called me" thành mệnh đề quan hệ được!).'
      },
      {
        id: 'en_ep_8',
        written: "Are you coming? — I'd love to come!",
        spoken: "I'd love to (come)! / I can (swim) too.",
        markedParts: [
          { text: "I'd love to ", role: 'keep' },
          { text: 'come', role: 'drop' },
          { text: '!', role: 'keep' }
        ],
        ipa: '/aɪd lʌv tuː/',
        viRead: 'ai-đờ lắp tu!',
        meaning: 'Mình rất muốn đi chứ!',
        audioText: "Are you coming? I'd love to!",
        explain: 'VP Ellipsis (Lược động từ lặp): giữ lại "to" hoặc trợ động từ (can/will/did/have) và cắt bỏ động từ đã xuất hiện ở câu hỏi. Lưu ý: "to" ở cuối câu đọc ĐẦY ĐỦ /tuː/, không đọc yếu /tə/!',
        trap: 'Tuyệt đối giữ lại chữ "to" ("I\'d love to!" ✅, KHÔNG nói "I\'d love!" ❌).'
      }
    ]
  }
];

export const CHINESE_CONNECTED_SPEECH_CATEGORIES = [
  {
    id: 'zh_a_linking',
    lang: 'zh',
    kind: 'linking',
    icon: '🔗',
    badge: 'Tiếng Trung #1 • Nối Âm 啊',
    title: 'Nối Âm Trợ Từ Ngữ Khí 啊 (a → ya / wa / na / nga)',
    subtitle: 'Bí quyết khiến câu cảm thán & chào hỏi tiếng Trung nghe mềm mại như người bản xứ!',
    color: 'from-rose-500 to-amber-500',
    accentBorder: 'border-rose-400/45',
    mechanism:
      'Trong tiếng Trung giao tiếp, trợ từ cảm thán 啊 (a) đứng cuối câu KHÔNG đọc rời là "a" mà tự động nối với âm cuối của chữ đứng ngay trước nó, biến âm thành ya (呀), wa (哇), na (哪) hoặc nga.',
    goldenRule: 'Sau a,o,e,i,ü → ya (呀) | Sau u,ao,ou → wa (哇) | Sau -n → na (哪) | Sau -ng → nga.',
    registerNote: '✅ Quy chuẩn phát âm Phổ thông (普通话) giúp ngữ điệu truyền cảm, tự nhiên 100%.',
    items: [
      {
        id: 'zh_a_1',
        written: '好美啊！',
        spoken: 'Hǎo měi‿ya! (好美呀)',
        markedParts: [
          { text: '好美', role: 'keep' },
          { text: '啊 → ya', role: 'link' }
        ],
        ipa: 'hǎo měi ya',
        viRead: 'hảo mẩy da!',
        meaning: 'Đẹp quá đi mất!',
        audioText: '好美啊！',
        explain: '美 (měi) kết thúc bằng nguyên âm -i → nối sang 啊 tự nhiên sinh âm "ya" (thường viết luôn thành 呀).',
        trap: 'Nếu ngắt rời "hảo mẩy — a!" nghe sẽ rất cứng và mất cảm xúc.'
      },
      {
        id: 'zh_a_2',
        written: '真多啊！/ 是啊！',
        spoken: 'Zhēn duō‿ya! / Shì‿ya!',
        markedParts: [
          { text: '真多', role: 'keep' },
          { text: '啊 → ya', role: 'link' }
        ],
        ipa: 'zhēn duō ya • shì ya',
        viRead: 'trân tua da! • sư da!',
        meaning: 'Nhiều thật đấy! / Đúng thế đấy!',
        audioText: '真多啊！是啊！',
        explain: 'Chữ kết thúc bằng a, o, e, ê, i, ü khi đi với 啊 đều nối nhẹ thành "ya".',
        trap: 'Đọc "ya" thật nhẹ như thanh nhẹ (轻声), không nhấn mạnh.'
      },
      {
        id: 'zh_a_3',
        written: '真好啊！',
        spoken: 'Zhēn hǎo‿wa! (真好哇)',
        markedParts: [
          { text: '真好', role: 'keep' },
          { text: '啊 → wa', role: 'link' }
        ],
        ipa: 'zhēn hǎo wa',
        viRead: 'trân hảo woa!',
        meaning: 'Tốt quá đi!',
        audioText: '真好啊！',
        explain: '好 (hǎo) kết thúc bằng âm tròn môi -o/-u → trượt sang 啊 sinh âm "wa" (哇).',
        trap: 'Tương tự với: 辛苦啊 (xīnkǔ wa), 好久啊 (hǎojiǔ wa).'
      },
      {
        id: 'zh_a_4',
        written: '快走啊！',
        spoken: 'Kuài zǒu‿wa!',
        markedParts: [
          { text: '快走', role: 'keep' },
          { text: '啊 → wa', role: 'link' }
        ],
        ipa: 'kuài zǒu wa',
        viRead: 'khoại trẩu woa!',
        meaning: 'Đi mau lên nào!',
        audioText: '快走啊！',
        explain: '走 (zǒu) có đuôi -u tròn môi → nối sang 啊 thành "wa".',
        trap: 'Giữ tốc độ nhanh dứt khoát và thả nhẹ chữ "wa" cuối câu.'
      },
      {
        id: 'zh_a_5',
        written: '天啊！/ 真慢啊！',
        spoken: 'Tiān‿na! / Zhēn màn‿na!',
        markedParts: [
          { text: '天', role: 'keep' },
          { text: '啊 → na', role: 'link' }
        ],
        ipa: 'tiān na • zhēn màn na',
        viRead: 'thiên na! • trân man na!',
        meaning: 'Trời ơi! / Chậm quá đi!',
        audioText: '天啊！真慢啊！',
        explain: 'Âm mũi trước -n (tiān, màn, hěn, rén) nối liền với 啊 thành "na" (thường viết 哪).',
        trap: 'Rất giống quy tắc nối C+V trong tiếng Anh ("an apple")!'
      },
      {
        id: 'zh_a_6',
        written: '行啊！/ 好香啊！',
        spoken: 'Xíng‿nga! / Hǎo xiāng‿nga!',
        markedParts: [
          { text: '行', role: 'keep' },
          { text: '啊 → nga', role: 'link' }
        ],
        ipa: 'xíng nga • hǎo xiāng nga',
        viRead: 'xíng nga! • hảo xiang nga!',
        meaning: 'Được thôi! / Thơm quá đi!',
        audioText: '行啊！好香啊！',
        explain: 'Âm mũi sau -ng (xíng, xiāng, bàng, máng) kéo vòm mũi nối sang 啊 tạo âm "nga" siêu êm.',
        trap: 'Không đọc rời "xíng — a", cứ giữ âm "ng" nối thẳng sang "a" là thành "nga".'
      },
      {
        id: 'zh_a_7',
        written: '加油啊！/ 谢谢啊！',
        spoken: 'Jiāyóu‿wa! / Xièxie‿ya!',
        markedParts: [
          { text: '加油', role: 'keep' },
          { text: '啊 → wa', role: 'link' }
        ],
        ipa: 'jiāyóu wa • xièxie ya',
        viRead: 'cha-dấu woa! • xiệ-xiê da!',
        meaning: 'Cố lên nhé! / Cảm ơn nha!',
        audioText: '加油啊！谢谢啊！',
        explain: 'Phân biệt ngay 2 kiểu nối: 油 (-u) → wa; 谢 (-e) → ya.',
        trap: 'Luyện đều cặp ya / wa / na / nga giúp giọng nói tiếng Trung mềm mại hơn hẳn!'
      }
    ]
  },
  {
    id: 'zh_tone_sandhi_flow',
    lang: 'zh',
    kind: 'assimilation',
    icon: '🎵',
    badge: 'Tiếng Trung #2 • Biến Điệu',
    title: 'Biến Điệu Liên Hoàn & Nửa Thanh 3 Khi Nói Nhanh (连续变调)',
    subtitle: 'Cách người Trung nối chuỗi thanh 3, 一 (yī) và 不 (bù) không bị khựng thanh',
    color: 'from-amber-500 to-orange-600',
    accentBorder: 'border-amber-400/45',
    mechanism:
      'Khi nói ở tốc độ giao tiếp thật, người Trung KHÔNG đọc đầy đủ vòng móc xuống–lên của Thanh 3 (214). Trước T1/T2/T4 chỉ đọc "Nửa thanh 3" (hạ trầm 21 rồi đi thẳng), còn chuỗi nhiều Thanh 3 thì chia theo cụm nghĩa để đổi thành Thanh 2!',
    goldenRule: '3+3 → 2+3 | 3 + (1/2/4) → Nửa T3 (hạ thấp) | 一/不 trước T4 → đọc T2 (yí / bú).',
    registerNote: '✅ Quy tắc bắt buộc trong HSKK và giao tiếp thực tế — đọc sai biến điệu nghe như robot!',
    items: [
      {
        id: 'zh_ts_1',
        written: '你好 / 可以 / 很好',
        spoken: 'Ní hǎo / Kéyǐ / Hén hǎo',
        markedParts: [
          { text: '你(3→2)', role: 'blend' },
          { text: '好(3)', role: 'keep' }
        ],
        ipa: 'ní hǎo • kéyǐ • hén hǎo',
        viRead: 'ní hảo • khớ ỷ • hấn hảo',
        meaning: 'Xin chào / Có thể / Rất tốt',
        audioText: '你好，可以，很好。',
        explain: '2 Thanh 3 đứng liền nhau → chữ đầu biến thành Thanh 2 (dấu sắc) đọc mượt liền 1 hơi.',
        trap: 'Pinyin sách giáo khoa vẫn viết "nǐ hǎo" nhưng KHI ĐỌC bắt buộc đổi thành "ní hǎo"!'
      },
      {
        id: 'zh_ts_2',
        written: '我也很想买水果',
        spoken: 'Wó yě / hén xiǎng / mái shuíguǒ',
        markedParts: [
          { text: '我也(2+3)', role: 'blend' },
          { text: ' 很想(2+3)', role: 'blend' },
          { text: ' 买水果(2+2+3)', role: 'blend' }
        ],
        ipa: 'wó yě hén xiǎng mái shuíguǒ',
        viRead: 'uố dể / hấn xẻng / mái suấy cuổ',
        meaning: 'Mình cũng rất muốn mua trái cây',
        audioText: '我也很想买水果。',
        explain: 'Chuỗi 7 thanh 3 liên tiếp! Chia theo cụm nghĩa (我也 | 很想 | 买水果) rồi áp dụng biến điệu từng cụm.',
        trap: 'Đừng biến tất cả 6 chữ đầu thành thanh 2 cùng 1 mạch — phải ngắt theo nhịp cụm nghĩa!'
      },
      {
        id: 'zh_ts_3',
        written: '老师好 / 很贵 / 手机',
        spoken: 'Lǎo(nửa T3) shī hǎo',
        markedParts: [
          { text: '老(nửa T3 trầm)', role: 'blend' },
          { text: '师好', role: 'keep' }
        ],
        ipa: 'lǎo(21) shī hǎo',
        viRead: 'lạo(trầm) sư hảo',
        meaning: 'Chào thầy/cô / Rất đắt / Điện thoại',
        audioText: '老师好！这个手机很贵。',
        explain: 'Nửa thanh 3 (半三声): khi T3 đứng trước T1, T2, T4, chỉ hạ giọng xuống thấp rồi bật ngay sang âm sau — KHÔNG móc đuôi lên!',
        trap: 'Lỗi số 1 của người mới học: cố kéo chữ "lǎo" xuống rồi móc lên rất chậm khiến câu bị rời rạc.'
      },
      {
        id: 'zh_ts_4',
        written: '不去 / 不对 / 不要',
        spoken: 'Bú qù / Bú duì / Bú yào',
        markedParts: [
          { text: '不(4→2)', role: 'blend' },
          { text: '去(4)', role: 'keep' }
        ],
        ipa: 'bú qù • bú duì • bú yào',
        viRead: 'pú chuy • pú tuây • pú dao',
        meaning: 'Không đi / Không đúng / Đừng',
        audioText: '我不去，这样不对。',
        explain: '不 vốn là T4 (bù), nhưng đứng ngay trước chữ T4 thì đổi sang T2 (bú) để khỏi 2 dấu nặng đập vào nhau.',
        trap: 'Trước T1/T2/T3 vẫn giữ nguyên T4: 不吃 (bù chī), 不行 (bù xíng), 不好 (bù hǎo).'
      },
      {
        id: 'zh_ts_5',
        written: '一定要 / 一直 / 一天',
        spoken: 'Yí dìng / Yì zhí / Yì tiān',
        markedParts: [
          { text: '一(1→2)', role: 'blend' },
          { text: '定 / ', role: 'keep' },
          { text: '一(1→4)', role: 'blend' },
          { text: '直', role: 'keep' }
        ],
        ipa: 'yí dìng • yì zhí • yì tiān',
        viRead: 'í tinh • ị trứ • ị thiên',
        meaning: 'Nhất định / Luôn luôn / Một ngày',
        audioText: '你一定要一直坚持下去。',
        explain: '一 (yī) đổi sang T2 (yí) trước T4, và đổi sang T4 (yì) trước T1, T2, T3! Chỉ giữ T1 khi đếm số "一二三" hoặc thứ tự "第一".',
        trap: 'Nắm thuộc quy tắc 一 là sửa ngay được hơn 50% lỗi ngữ điệu HSK 1–4!'
      },
      {
        id: 'zh_ts_6',
        written: '看不懂 / 听不见 / 对不起',
        spoken: 'Kàn bu dǒng / Duì bu qǐ',
        markedParts: [
          { text: '看', role: 'keep' },
          { text: '不(nhẹ)', role: 'drop' },
          { text: '懂 / 对', role: 'keep' },
          { text: '不(nhẹ)', role: 'drop' },
          { text: '起', role: 'keep' }
        ],
        ipa: 'kàn bu dǒng • duì bu qǐ',
        viRead: 'khan pơ tủng • tuây pơ chỉ',
        meaning: 'Đọc không hiểu / Xin lỗi',
        audioText: '对不起，我听不懂。',
        explain: 'Khi 不 (hoặc 一 trong 看一看) kẹp giữa động từ & bổ ngữ, nó mất thanh điệu thành THANH NHẸ (bu / yi) đọc lướt cực nhanh!',
        trap: 'Tương tự: 来不及 (lái bu jí), 吃不完 (chī bu wán), 买不起 (mǎi bu qǐ).'
      },
      {
        id: 'zh_ts_7',
        written: '等一下 / 看一看',
        spoken: 'Děng yíxià / Kàn yi kàn',
        markedParts: [
          { text: '等', role: 'keep' },
          { text: '一(yí)', role: 'blend' },
          { text: '下 / 看', role: 'keep' },
          { text: '一(nhẹ)', role: 'drop' },
          { text: '看', role: 'keep' }
        ],
        ipa: 'děng yíxià • kàn yi kàn',
        viRead: 'tẩng í xia • khan i khan',
        meaning: 'Chờ một chút / Xem thử một chút',
        audioText: '请等一下，我看一看。',
        explain: 'Động từ lặp V+一+V thì 一 luôn nuốt thành thanh nhẹ (kàn yi kàn, xiǎng yi xiǎng); thậm chí khẩu ngữ bỏ luôn 一 thành 看看!',
        trap: 'Đọc thật nhẹ chữ 一 giữa hai động từ lặp.'
      }
    ]
  },
  {
    id: 'zh_contraction_neutral',
    lang: 'zh',
    kind: 'reduction',
    icon: '🪶',
    badge: 'Tiếng Trung #3 • Nuốt & Hợp Âm',
    title: 'Nuốt Âm, Thanh Nhẹ (轻声) & Hợp Âm Tắt Khẩu Ngữ (合音词)',
    subtitle: 'Vì sao người Trung nói "甭" thay cho "不用", "啥" thay cho "什么" và nuốt thanh nhẹ?',
    color: 'from-fuchsia-500 to-purple-600',
    accentBorder: 'border-fuchsia-400/45',
    mechanism:
      'Trong giao tiếp đời sống, người Trung nén 2 âm tiết quen thuộc thành 1 âm tiết duy nhất (Hợp âm từ — 合音词, tương đương gonna/wanna của tiếng Anh!) và nuốt hẳn thanh điệu ở âm tiết thứ 2 (Thanh nhẹ 轻声).',
    goldenRule: '不用→甭 (béng) | 不要→别 (bié) | 什么→啥 (shá) | 怎么→咋 (zǎ) | Âm thứ 2 nhẹ ngắn không kéo dài.',
    registerNote: '⚠️ Dùng cực tự nhiên khi trò chuyện, xem phim, du lịch; không dùng 啥/咋/酱紫 trong bài thi viết HSK 5–6!',
    items: [
      {
        id: 'zh_cn_1',
        written: '不用客气 → 甭客气',
        spoken: 'Búyòng → Béng kèqi',
        markedParts: [
          { text: '不用 → 甭(béng)', role: 'blend' },
          { text: '客气', role: 'keep' }
        ],
        ipa: 'béng kèqi',
        viRead: 'pẩng khơ-chi',
        meaning: 'Đừng khách sáo! (Không cần đâu)',
        audioText: '甭客气，都是朋友！',
        explain: 'Hợp âm kinh điển nhất: chữ 甭 ghép từ 不 (trên) + 用 (dưới), âm đọc gộp "bú + yòng" → "béng"!',
        trap: 'Rất phổ biến ở Bắc Kinh & miền Bắc Trung Quốc — nghe phim gặp suốt!'
      },
      {
        id: 'zh_cn_2',
        written: '不要急 → 别急',
        spoken: 'Búyào → Bié jí',
        markedParts: [
          { text: '不要 → 别(bié)', role: 'blend' },
          { text: '急', role: 'keep' }
        ],
        ipa: 'bié jí',
        viRead: 'piế chí',
        meaning: 'Đừng vội!',
        audioText: '别急，慢慢来。',
        explain: '别 (bié) chính là dạng hợp âm nói nhanh của 不要 (búyào) — ngắn gọn, dứt khoát hơn nhiều trong giao tiếp.',
        trap: 'Cả 别 và 不要 đều chuẩn, nhưng khẩu ngữ dùng 别 (别客气, 别担心, 别忘了) tới 85%!'
      },
      {
        id: 'zh_cn_3',
        written: '干什么呢？→ 干啥呢？',
        spoken: 'Shénme → Shá ne?',
        markedParts: [
          { text: '干', role: 'keep' },
          { text: '什么 → 啥(shá)', role: 'blend' },
          { text: '呢？', role: 'keep' }
        ],
        ipa: 'gàn shá ne?',
        viRead: 'can sá nơ?',
        meaning: 'Đang làm cái gì thế?',
        audioText: '你在干啥呢？',
        explain: 'Nói nhanh "shén + me" nuốt âm mũi -n và gộp thành 1 tiếng "shá" (啥)!',
        trap: 'Cực thân mật với bạn bè — không viết 啥 trong văn bản hành chính hay bài thi HSK.'
      },
      {
        id: 'zh_cn_4',
        written: '怎么了？→ 咋了？',
        spoken: 'Zěnme le → Zǎ le?',
        markedParts: [
          { text: '怎么 → 咋(zǎ)', role: 'blend' },
          { text: '了？', role: 'keep' }
        ],
        ipa: 'zǎ le?',
        viRead: 'chả lơ?',
        meaning: 'Sao thế? Có chuyện gì vậy?',
        audioText: '你怎么了？咋了？',
        explain: 'Gộp 2 tiếng "zěn + me" thành 1 tiếng gọn lỏn "zǎ" (咋): 咋办？(= 怎么办？Làm sao bây giờ?).',
        trap: 'Rất hay xuất hiện trong phim ngôn tình, Douyin và đời sống hằng ngày.'
      },
      {
        id: 'zh_cn_5',
        written: '这样子 → 酱紫',
        spoken: 'Zhèyàngzi → Jiàngzi',
        markedParts: [
          { text: '这样 → 酱(jiàng)', role: 'blend' },
          { text: '子', role: 'keep' }
        ],
        ipa: 'zhèyàngzi → jiàngzi',
        viRead: 'chang-chư (như vậy đó)',
        meaning: 'Là như thế này đó (khẩu ngữ trẻ)',
        audioText: '原来是这样子啊！',
        explain: 'Người trẻ Đài Loan & Trung Quốc nói nhanh "zhèyàng" thành 1 âm tiết "jiàng", viết vui trên mạng là 酱紫.',
        trap: 'Biết để nghe hiểu giới trẻ & xem vlog, giữ 这样 trong môi trường nghiêm túc.'
      },
      {
        id: 'zh_cn_6',
        written: '不知道',
        spoken: 'Bù zhīdào → Bùr dào (nói nhanh)',
        markedParts: [
          { text: '不', role: 'keep' },
          { text: '知(nuốt lướt)', role: 'drop' },
          { text: '道', role: 'keep' }
        ],
        ipa: 'bù zhīdào → bùr dào',
        viRead: 'pu-rờ tao (nuốt lướt chữ zhī)',
        meaning: 'Không biết nữa',
        audioText: '我也不知道。',
        explain: 'Cũng giống "I dunno" trong tiếng Anh, khi nói nhanh chữ 知 (zhī) bị nuốt gần hết chỉ còn tiếng cuộn lưỡi lướt sang 道!',
        trap: 'Khi nghe người Trung nói nhanh "wǒ bùr dào" đừng hoảng — đó chính là "我不知道"!'
      },
      {
        id: 'zh_cn_7',
        written: '谢谢 / 知道 / 明白 / 意思',
        spoken: 'Xièxie / Zhīdao / Míngbai / Yìsi',
        markedParts: [
          { text: '谢', role: 'keep' },
          { text: '谢(nhẹ)', role: 'drop' },
          { text: ' / 明', role: 'keep' },
          { text: '白(nhẹ)', role: 'drop' }
        ],
        ipa: 'xièxie • zhīdao • míngbai • yìsi',
        viRead: 'xiệ-xiê • trư-tao • mính-pai • i-xư',
        meaning: 'Cảm ơn / Biết rồi / Hiểu rồi / Ý nghĩa',
        audioText: '谢谢，我明白了，知道你的意思。',
        explain: 'Thanh nhẹ (轻声) cắt ngắn 50% độ dài âm tiết thứ 2 và bỏ thanh điệu — đây là nhịp nhạc đặc trưng của tiếng Trung!',
        trap: 'Nếu đọc rõ đủ thanh "xiè xiè" (hai dấu nặng) sẽ nghe nặng nề thiếu tự nhiên.'
      },
      {
        id: 'zh_cn_8',
        written: '东西 (dōngxi vs dōngxī)',
        spoken: 'Dōngxi (đồ vật) ≠ Dōngxī (Đông–Tây)',
        markedParts: [
          { text: '东', role: 'keep' },
          { text: '西(nhẹ = đồ vật)', role: 'drop' }
        ],
        ipa: 'dōngxi ≠ dōngxī',
        viRead: 'tung-xi (đồ đạc) ≠ tung-xí (hướng Đông Tây)',
        meaning: 'Nuốt thanh nhẹ làm ĐỔI NGHĨA từ!',
        audioText: '我去买点儿东西。',
        explain: 'Các cặp đổi nghĩa nhờ nuốt thanh nhẹ: 东西 (dōngxi = đồ đạc ≠ dōngxī = hướng Đông Tây), 精神 (jīngshen = năng lượng ≠ jīngshén = tinh thần), 大意 (dàyi = sơ suất ≠ dàyì = đại ý).',
        trap: 'Thanh nhẹ không chỉ cho hay mà còn phân biệt trực tiếp nghĩa từ!'
      }
    ]
  },
  {
    id: 'zh_erhua_elision',
    lang: 'zh',
    kind: 'dropping',
    icon: '🌀',
    badge: 'Tiếng Trung #4 • Nhi Hóa',
    title: 'Nhi Hóa (儿化音) Nuốt Đuôi -n / -ng / -i Cuốn Lưỡi',
    subtitle: 'Cách nhập 2 chữ thành 1 âm tiết cuốn lưỡi mượt mà chuẩn Bắc Kinh',
    color: 'from-cyan-500 to-teal-600',
    accentBorder: 'border-cyan-400/45',
    mechanism:
      'Chữ 儿 (ér) trong Nhi hóa KHÔNG đọc thành âm tiết riêng ("ơ") mà cuốn đầu lưỡi ngay vào cuối âm tiết đứng trước — đồng thời NUỐT bỏ âm cuối -i hoặc -n (và mũi hóa -ng) để tạo thành 1 âm tiết duy nhất!',
    goldenRule: 'Chữ + 儿 = 1 âm tiết duy nhất (nuốt đuôi -i, -n, cuốn lưỡi r ngay lập tức).',
    registerNote: '✅ Gặp cực nhiều trong phần Nghe HSK 1–6 và giao tiếp miền Bắc Trung Quốc.',
    items: [
      {
        id: 'zh_er_1',
        written: '一点儿',
        spoken: 'Yìdiǎnr (nuốt -n → diǎr)',
        markedParts: [
          { text: '一点', role: 'keep' },
          { text: '(-n)儿→r', role: 'blend' }
        ],
        ipa: 'yìdiǎnr [i˥˩ tiɑɻ˨˩˦]',
        viRead: 'ị tiẻ-r (1 tiếng cuốn lưỡi, nuốt -n)',
        meaning: 'Một chút xíu',
        audioText: '我会说一点儿中文。',
        explain: 'Nuốt -n ở "diǎn", cuốn lưỡi thẳng vào "diǎr" trong đúng 1 nhịp.',
        trap: 'KHÔNG đọc tách 3 tiếng "ị - tiẻn - ớ"! Phải gộp "点儿" thành 1 tiếng duy nhất.'
      },
      {
        id: 'zh_er_2',
        written: '哪儿 / 这儿 / 那儿',
        spoken: 'Nǎr / Zhèr / Nàr',
        markedParts: [
          { text: '哪 / 这 / 那', role: 'keep' },
          { text: '儿→r', role: 'blend' }
        ],
        ipa: 'nǎr • zhèr • nàr',
        viRead: 'nảr • trơr • nar',
        meaning: 'Ở đâu / Ở đây / Ở kia',
        audioText: '你去哪儿？我在这儿。',
        explain: 'Gộp gọn thay cho 哪里 / 这里 / 那里 (2 âm tiết rút còn 1 âm tiết!).',
        trap: 'Miền Nam/Đài Loan thường dùng 哪里/这里, miền Bắc & đề thi HSK dùng cả hai.'
      },
      {
        id: 'zh_er_3',
        written: '好玩儿',
        spoken: 'Hǎowánr (nuốt -n → wár)',
        markedParts: [
          { text: '好玩', role: 'keep' },
          { text: '(-n)儿→r', role: 'blend' }
        ],
        ipa: 'hǎowánr',
        viRead: 'hảo oá-r (cuốn lưỡi)',
        meaning: 'Vui, thú vị',
        audioText: '这个游戏真好玩儿！',
        explain: 'Nuốt đuôi -n của 玩 (wán) → cuốn lưỡi thành "wár".',
        trap: 'Nếu đọc "hảo oán ơ" là sai hoàn toàn bản chất Nhi hóa.'
      },
      {
        id: 'zh_er_4',
        written: '聊天儿',
        spoken: 'Liáotiānr (nuốt -n → tiār)',
        markedParts: [
          { text: '聊天', role: 'keep' },
          { text: '(-n)儿→r', role: 'blend' }
        ],
        ipa: 'liáotiānr',
        viRead: 'liéo thia-r',
        meaning: 'Trò chuyện, tán gẫu',
        audioText: '我们一起喝茶聊天儿吧。',
        explain: 'Nuốt -n của 天 (tiān) và cuốn lưỡi "tiār" tạo sắc thái thoải mái, thân mật.',
        trap: 'Nhi hóa thường tạo cảm giác gần gũi, dễ thương hoặc đồ vật nhỏ xinh.'
      },
      {
        id: 'zh_er_5',
        written: '一会儿',
        spoken: 'Yíhuìr (nuốt -i → huèr)',
        markedParts: [
          { text: '一会', role: 'keep' },
          { text: '(-i)儿→r', role: 'blend' }
        ],
        ipa: 'yíhuìr',
        viRead: 'í khuơ-r',
        meaning: 'Một lát, chốc lát',
        audioText: '等一会儿见！',
        explain: 'Nuốt nguyên âm -i của 会 (huì) rồi cuốn lưỡi ngay: "yíhuèr".',
        trap: 'Kết hợp luôn biến điệu 一 (yí) + nuốt -i thành 1 cụm siêu ngắn.'
      },
      {
        id: 'zh_er_6',
        written: '没事儿',
        spoken: 'Méishìr (nuốt đuôi → shèr)',
        markedParts: [
          { text: '没事', role: 'keep' },
          { text: '儿→r', role: 'blend' }
        ],
        ipa: 'méishìr',
        viRead: 'mấy sơ-r',
        meaning: 'Không sao đâu / Không có việc gì đâu',
        audioText: '没事儿，别客气！',
        explain: 'Câu đáp lời xin lỗi phổ biến nhất đời sống Trung Quốc — thêm 儿 nghe nhẹ nhàng thân thiện gấp bội!',
        trap: 'Nói 没事儿 nghe ấm áp hơn hẳn 没事 khô khan.'
      },
      {
        id: 'zh_er_7',
        written: '慢慢儿 / 好好儿',
        spoken: 'Mànmānr / Hǎohāor',
        markedParts: [
          { text: '慢慢', role: 'keep' },
          { text: '儿(đổi T1)', role: 'blend' }
        ],
        ipa: 'mànmānr • hǎohāor',
        viRead: 'man-ma-r • hảo-hao-r',
        meaning: 'Từ từ thôi / Thật tốt, thật tử tế nhé',
        audioText: '路上慢慢儿走，好好儿休息。',
        explain: 'Khi tính từ láy AA + 儿, âm thứ 2 thường chuyển lên Thanh 1 cao vui tai (mànmānr, hǎohāor)!',
        trap: 'Nghe rất thân thương khi dặn dò bạn bè/gia đình.'
      }
    ]
  },
  {
    id: 'zh_conversational_ellipsis',
    lang: 'zh',
    kind: 'ellipsis',
    icon: '✂️',
    badge: 'Tiếng Trung #5 • Bỏ Từ',
    title: 'Bỏ Từ Thông Minh Trong Tiếng Trung Giao Tiếp (汉语口语省略)',
    subtitle: 'Bỏ Chủ ngữ, Tân ngữ, chữ 的 (de), số 一 (yī) và động từ 是 (shì) như người Trung thật!',
    color: 'from-emerald-500 to-cyan-600',
    accentBorder: 'border-emerald-400/45',
    mechanism:
      'Tiếng Trung là ngôn ngữ "trọng ngữ cảnh" (High-Context / Pro-Drop Language): bất cứ thành phần nào người nghe đã hiểu (Chủ ngữ 我/你/他, Tân ngữ đã nhắc, chữ 的 trong quan hệ ruột thịt, số 一 trước lượng từ, chữ 是 trước tuổi/ngày) đều được LƯỢC BỎ để câu cực gọn và tự nhiên!',
    goldenRule: 'Ngữ cảnh đã rõ → Bỏ 我/你 | Thân thiết → Bỏ 的 | Động từ + 1 lượng từ → Bỏ 一 | Tuổi/Thứ/Giá → Bỏ 是.',
    registerNote: '✅ Nói đủ từ quá mức ("我的妈妈的名字是...") nghe sẽ rất giống dịch máy — lược đúng chỗ là đạt trình độ bản xứ!',
    items: [
      {
        id: 'zh_ep_1',
        written: '你吃晚饭了吗？',
        spoken: '(你) 吃(晚饭)了吗？',
        markedParts: [
          { text: '你', role: 'drop' },
          { text: '吃', role: 'keep' },
          { text: '晚饭', role: 'drop' },
          { text: '了吗？', role: 'keep' }
        ],
        ipa: 'Chī le ma?',
        viRead: 'Trư lơ ma?',
        meaning: 'Ăn cơm chưa? (Câu chào quốc dân của người Trung!)',
        audioText: '吃了吗？',
        explain: 'Bỏ cả chủ ngữ 你 lẫn tân ngữ 饭 — chỉ còn 3 chữ "吃了吗？" mà mang trọn tình cảm chào hỏi.',
        trap: 'Đáp lại cũng bỏ chủ ngữ luôn: "吃了！(Ăn rồi!)" hoặc "还没呢！(Vẫn chưa nè!)".'
      },
      {
        id: 'zh_ep_2',
        written: '我知道了 / 我马上就来',
        spoken: '(我) 知道了 / 马上(就)来！',
        markedParts: [
          { text: '我', role: 'drop' },
          { text: '知道了 / 马上', role: 'keep' },
          { text: '就', role: 'drop' },
          { text: '来！', role: 'keep' }
        ],
        ipa: 'Zhīdao le • Mǎshàng lái!',
        viRead: 'Trư-tao lơ • Mả-sang lái!',
        meaning: 'Biết rồi! / Tới liền đây!',
        audioText: '知道了，马上来！',
        explain: 'Người nói tự nhắc mình nên bỏ hẳn 我 (tôi) giúp phản xạ nhanh gọn.',
        trap: 'Người Việt học tiếng Trung hay lặp "我..." ở đầu mọi câu khiến đoạn hội thoại bị rườm rà.'
      },
      {
        id: 'zh_ep_3',
        written: '我的妈妈 / 我们的学校',
        spoken: '我(的)妈 / 我们(的)学校',
        markedParts: [
          { text: '我', role: 'keep' },
          { text: '的', role: 'drop' },
          { text: '妈 / 我们', role: 'keep' },
          { text: '的', role: 'drop' },
          { text: '学校', role: 'keep' }
        ],
        ipa: 'wǒ mā • wǒmen xuéxiào',
        viRead: 'uổ ma • uổ-mân xuế-xeo',
        meaning: 'Mẹ tôi / Trường của chúng tôi',
        audioText: '我妈说我们学校很漂亮。',
        explain: 'Bỏ 的 (de) giữa đại từ và người thân (我爸, 我妈, 我朋友, 我男朋友) hoặc tập thể gắn bó (我家, 我们老师, 我们公司)!',
        trap: 'Nếu nói "我的妈妈" nghe xa cách hơn — người Trung bản xứ hầu như luôn nói "我妈" hoặc "我妈妈"!'
      },
      {
        id: 'zh_ep_4',
        written: '喝一杯咖啡 / 买一本书',
        spoken: '喝(一)杯咖啡 / 买(一)本书',
        markedParts: [
          { text: '喝', role: 'keep' },
          { text: '一', role: 'drop' },
          { text: '杯咖啡 / 买', role: 'keep' },
          { text: '一', role: 'drop' },
          { text: '本书', role: 'keep' }
        ],
        ipa: 'hē bēi kāfēi • mǎi běn shū',
        viRead: 'khơ pây kha-phây • mải pẩn su',
        meaning: 'Uống ly cà phê / Mua cuốn sách',
        audioText: '我想喝杯咖啡，顺便买本书。',
        explain: 'Khi số lượng là "1" (一) đứng SAU động từ (làm tân ngữ), người Trung thường BỎ 一, giữ trực tiếp Lượng từ + Danh từ!',
        trap: 'LƯU Ý: Chỉ bỏ 一 ở vị trí TÂN NGỮ sau động từ — CẤM bỏ 一 khi đứng đầu làm CHỦ NGỮ ("一个人来了" ✅, không nói "个人来了" ❌)!'
      },
      {
        id: 'zh_ep_5',
        written: '等一会儿 / 看一下',
        spoken: '等(一)会儿 / 看(一)下',
        markedParts: [
          { text: '等', role: 'keep' },
          { text: '一', role: 'drop' },
          { text: '会儿 / 看', role: 'keep' },
          { text: '一', role: 'drop' },
          { text: '下', role: 'keep' }
        ],
        ipa: 'děng huìr • kàn xià',
        viRead: 'tẩng khuơ-r • khan xia',
        meaning: 'Chờ xíu / Xem thử xíu',
        audioText: '等会儿，我看下手机。',
        explain: 'Nói nhanh cực tự nhiên: 等会儿 (chờ lát), 聊会儿 (tám xíu), 歇会儿 (nghỉ xíu), 帮下忙 (giúp xíu).',
        trap: 'Cực kỳ phổ biến khi nhắn tin WeChat và nói chuyện đời thường.'
      },
      {
        id: 'zh_ep_6',
        written: '今天是星期天 / 他今年是二十岁',
        spoken: '今天(是)星期天 / 他今年(是)二十岁',
        markedParts: [
          { text: '今天', role: 'keep' },
          { text: '是', role: 'drop' },
          { text: '星期天 / 他今年', role: 'keep' },
          { text: '是', role: 'drop' },
          { text: '二十岁', role: 'keep' }
        ],
        ipa: 'Jīntiān xīngqītiān • Tā jīnnián èrshí suì',
        viRead: 'Chin-thiên xing-chi-thiên • Tha chin-nién ơ-sứ xuậy',
        meaning: 'Hôm nay Chủ Nhật / Năm nay anh ấy 20 tuổi',
        audioText: '今天星期天，他今年二十岁。',
        explain: 'Câu vị ngữ danh từ (ngày tháng, thứ, tuổi tác, giá tiền, quê quán): tiếng Trung BỎ hẳn động từ 是!',
        trap: 'LƯU Ý: Khi PHỦ ĐỊNH thì BẮT BUỘC gọi lại 是: "今天不是星期天" (không bỏ 是 trong câu phủ định!).'
      },
      {
        id: 'zh_ep_7',
        written: '这本书你看了吗？— 我看了这本书！',
        spoken: '这本书看了吗？— (我)看了(这本书)！',
        markedParts: [
          { text: '这本书', role: 'keep' },
          { text: '你', role: 'drop' },
          { text: '看了吗？— ', role: 'keep' },
          { text: '我', role: 'drop' },
          { text: '看了', role: 'keep' },
          { text: '这本书', role: 'drop' }
        ],
        ipa: 'Zhè běn shū kàn le ma? — Kàn le!',
        viRead: 'Trơ pẩn su khan lơ ma? — Khan lơ!',
        meaning: 'Cuốn sách này xem chưa? — Xem rồi!',
        audioText: '这本书看了吗？看了！',
        explain: 'Trả lời câu hỏi tiếng Trung chỉ cần giữ đúng ĐỘNG TỪ CHÍNH + 了/过/了没, cắt sạch chủ ngữ & tân ngữ lặp lại!',
        trap: 'Đừng dịch từng chữ từ tiếng Anh "Yes, I read it" thành "是的，我看了它" — nghe rất Tây hóa!'
      },
      {
        id: 'zh_ep_8',
        written: '如果有事的话，请给我打电话',
        spoken: '(如果)有事(的话)，给我打电话',
        markedParts: [
          { text: '如果', role: 'drop' },
          { text: '有事', role: 'keep' },
          { text: '的话', role: 'drop' },
          { text: '，给我打电话', role: 'keep' }
        ],
        ipa: 'Yǒu shì gěi wǒ dǎ diànhuà',
        viRead: 'Dẩu sư cẩy uổ tả tiên-khoa',
        meaning: '(Nếu) có việc gì thì gọi điện cho mình nhé',
        audioText: '有事给我打电话。',
        explain: 'Lược bỏ liên từ điều kiện 如果/要是 ở câu ngắn vì vế trước tự mang hàm ý điều kiện "Có việc gì → gọi mình".',
        trap: 'Tương tự: "(如果)没事(的话)我先走了" → "没事我先走了" (Không có việc gì thì mình về trước nhé).'
      }
    ]
  }
];

export const CONNECTED_SPEECH_DIALOGUES = [
  {
    id: 'dlg_en_cafe',
    lang: 'en',
    icon: '☕',
    title: 'Gọi Cà Phê Kiểu Mỹ (Cafe Order)',
    level: 'A2 → B2',
    tags: ['Nối C+V', 'Nuốt /v/', 'Bỏ từ Ellipsis', 'Flap T'],
    turns: [
      {
        speaker: 'Nhân viên',
        written: 'Are you ready to order? What can I get for you?',
        spoken: '(Are you) Ready tə order? Wha‿can‿I ge‿for ya?',
        phonetic: '/ˈre.ɾi tə ˈɔːr.ɾɚ? wʌ.kə.naɪ ɡet fɚ jə?/',
        viRead: 'Ré-đi tơ ó-đờ? Woa-cơ-nai ghét phơ yờ?',
        viMeaning: 'Bạn sẵn sàng gọi món chưa? Mình lấy gì cho bạn nhỉ?',
        audioText: 'Ready to order? What can I get for you?',
        techniques: ['Bỏ "Are you"', 'Flap T (ready/order)', 'Weak form (to/for/you)']
      },
      {
        speaker: 'Khách',
        written: 'Can I have a cup of hot tea and a black coffee, please?',
        spoken: "C'n‿I ha‿və cup‿pa ho(t)‿tea 'n‿a bla(k)‿coffee, please?",
        phonetic: '/kə.naɪ hæ.və ˈkʌ.pə hɑːtːiː ə.nə blækːˈkɔː.fi pliːz/',
        viRead: 'Cơ-nai ha-vơ cắp-pờ hót-ti ơ-nờ blác-có-phi, pli-z?',
        viMeaning: 'Cho mình 1 tách trà nóng và 1 cà phê đen nhé?',
        audioText: 'Can I have a cup of hot tea and a black coffee, please?',
        techniques: ['Nuốt /v/ (cuppa)', 'Giữ C+C (hot tea / black coffee)', 'Weak form (and → \'n)']
      },
      {
        speaker: 'Nhân viên',
        written: 'It sounds good! Would you like it to stay or to go?',
        spoken: '(It) Sounds good! Wou‿ju li‿ki‿tə stay or tə go?',
        phonetic: '/saʊndz ɡʊd! ˈwʊ.dʒə ˈlaɪ.kɪ.tə steɪ ɔːr tə ɡoʊ?/',
        viRead: 'Xaoz gút! U-dơ lai-kị-tơ xtây o tơ gâu?',
        viMeaning: 'Nghe chuẩn rồi! Bạn dùng tại quán hay mang đi?',
        audioText: 'Sounds good! Would you like it to stay or to go?',
        techniques: ['Bỏ "It"', 'Đồng hóa d+y → j (wou-ju)', 'Nối C+V (like it)']
      }
    ]
  },
  {
    id: 'dlg_en_friends',
    lang: 'en',
    icon: '🎬',
    title: 'Rủ Bạn Đi Chơi Cuối Tuần (Friends Hangout)',
    level: 'B1 → C1',
    tags: ['Whatcha', 'Wanna', 'Gotta', 'H-Dropping'],
    turns: [
      {
        speaker: 'Alex',
        written: 'Hey! What are you doing tonight? Do you want to grab dinner?',
        spoken: "Hey! Whatcha doin' tonight? (Do you) Wanna grab dinner?",
        phonetic: '/heɪ! ˈwʌ.tʃə ˈduː.ɪn tə.ˈnaɪt? ˈwɑː.nə ɡræb ˈdɪ.nɚ?/',
        viRead: 'Hây! Woa-chờ đu-in tơ-nai? Woa-nờ gráp đí-nờ?',
        viMeaning: 'Ê! Tối nay làm gì thế? Muốn đi ăn tối không?',
        audioText: 'Hey! What are you doing tonight? Want to grab dinner?',
        techniques: ['Whatcha', 'Nuốt /g/ (doin\')', 'Bỏ "Do you"', 'Wanna']
      },
      {
        speaker: 'Mia',
        written: "I would love to! Give me a second, let me tell him I am leaving.",
        spoken: "I'd love to! Gimme‿a sec, lemme te‿l(h)im I'm leavin'.",
        phonetic: '/aɪd lʌv tuː! ˈɡɪ.mi.jə sek, ˈle.mi ˈte.lɪm aɪm ˈliː.vɪn/',
        viRead: 'Ai-đờ lắp tu! Gim-mi-yờ xéc, lem-mi teo-lim aim lí-vin.',
        viMeaning: 'Mình thích quá đi! Chờ mình 1 giây, để mình báo anh ấy rồi đi.',
        audioText: "I'd love to! Give me a second, let me tell him I'm leaving.",
        techniques: ['VP Ellipsis (love to)', 'Gimme / Lemme', 'Nuốt /h/ (tell him)']
      },
      {
        speaker: 'Alex',
        written: 'Take it easy! I will pick you up in twenty minutes.',
        spoken: "Ta‿ki‿tea-zy! I'll pi‿kyou‿up in twen(t)y minutes.",
        phonetic: '/teɪ.kɪ.ˈɾiː.zi! aɪl pɪ.kju.wʌp ɪn ˈtwe.ni ˈmɪ.nɪts/',
        viRead: 'Tây-kị-đi-zi! Ail pí-kiu-wắp in tuen-ni mí-nịt-x.',
        viMeaning: 'Cứ thong thả đi! 20 phút nữa mình qua đón bạn.',
        audioText: "Take it easy! I'll pick you up in twenty minutes.",
        techniques: ['Nối C+V + Flap T', 'Chèn /w/ (you up)', 'Nuốt /t/ sau /n/ (twenny)']
      }
    ]
  },
  {
    id: 'dlg_en_office',
    lang: 'en',
    icon: '💼',
    title: 'Trao Đổi Nhanh Ở Văn Phòng (Quick Office Chat)',
    level: 'B1 → C1',
    tags: ['Got a minute', 'Check it out', 'Shoulda', 'Next week'],
    turns: [
      {
        speaker: 'Sam',
        written: 'Have you got a minute? Did you check out the file that I sent?',
        spoken: '(Have you) Go‿da minute? Di‿ju che‿kout the file (that) I sent?',
        phonetic: '/ˈɡɑː.ɾə ˈmɪ.nɪt? ˈdɪ.dʒə tʃe.kaʊt ðə faɪl aɪ sent?/',
        viRead: 'Ga-đờ mí-nịt? Đí-dơ ché-cao đơ phai-ồ ai xen?',
        viMeaning: 'Bạn rảnh 1 phút không? Bạn xem file mình gửi chưa?',
        audioText: 'Got a minute? Did you check out the file I sent?',
        techniques: ['Bỏ "Have you"', 'Đồng hóa (did you → di-ju)', 'Bỏ "that"']
      },
      {
        speaker: 'Linh',
        written: "Not yet, sorry! I should have opened it earlier. Let us review it next week.",
        spoken: "Not yet, sorry! I shoulda‿opened‿it earlier. Let's review‿(w)it nex(t) week.",
        phonetic: '/nɑːt jet ˈsɑː.ri! aɪ ˈʃʊ.ɾə ˈoʊ.pən.dɪt ˈɝː.li.ɚ. lets rɪ.ˈvjuː.wɪt neks wiːk/',
        viRead: 'Nót yét, xo-ri! Ai su-đờ âu-pần-địt ơ-li-ờ. Lét-x rì-viu-wịt néc-x uýc.',
        viMeaning: 'Mình chưa xem, xin lỗi nha! Lẽ ra mình nên mở sớm hơn. Tuần sau mình xem cùng nhé.',
        audioText: "Not yet, sorry! I should have opened it earlier. Let's review it next week.",
        techniques: ['Shoulda', 'Chèn /w/ (review it)', 'Nuốt /t/ (next week)']
      }
    ]
  },
  {
    id: 'dlg_en_travel',
    lang: 'en',
    icon: '✈️',
    title: 'Hỏi Đường & Mua Vé Ở Sân Bay (Airport & Street)',
    level: 'A2 → B2',
    tags: ['For a while', 'Hold on', 'At all', 'Get out of'],
    turns: [
      {
        speaker: 'Du khách',
        written: 'Excuse me, how do I get out of Terminal 2? I have been looking for a while.',
        spoken: "Excuse me, how do‿(w)I ge‿dou‿da Terminal 2? I've been lookin' fo‿ra while.",
        phonetic: '/ɪk.ˈskjuːz mi haʊ du.waɪ ɡe.ɾaʊ.ɾə ˈtɝː.mɪ.nəl tuː? aɪv bɪn ˈlʊ.kɪn fə.rə waɪl/',
        viRead: 'Ích-xkiu-z mi, hao đu-wai ghé-đao-đờ tơ-mi-nồ tu? Aiv bin lú-kin phơ-rờ quai-ồ.',
        viMeaning: 'Xin lỗi, làm sao ra khỏi Nhà ga 2 vậy ạ? Tôi tìm một lúc rồi.',
        audioText: "Excuse me, how do I get out of Terminal 2? I've been looking for a while.",
        techniques: ['Chèn /w/', 'Get out of → ge-dou-da', 'Linking /r/ (for a)']
      },
      {
        speaker: 'Nhân viên',
        written: 'Hold on a second! Go straight ahead and turn left. It is not far at all.',
        spoken: "Hol‿do‿na sec! Go straigh‿tahead 'n turn left. It's not fa‿ra‿dall.",
        phonetic: '/hoʊl.dɑː.nə sek! ɡoʊ streɪ.ɾə.ˈhed ən tɝːn left. ɪts nɑːt fɑː.rə.ɾɔːl/',
        viRead: 'Hâu-đo-nờ xéc! Gâu xtrây-đơ-hét ần tơn lép. Ít-x nót pha-rờ-đol.',
        viMeaning: 'Chờ mình 1 giây! Bạn đi thẳng phía trước rồi rẽ trái. Không xa chút nào đâu.',
        audioText: "Hold on a second! Go straight ahead and turn left. It's not far at all.",
        techniques: ['Hold on a', 'Flap T (straight ahead / at all)', 'Linking /r/ (far at)']
      }
    ]
  },
  {
    id: 'dlg_zh_neighbor',
    lang: 'zh',
    icon: '🏮',
    title: 'Chào Hỏi Thân Mật Kiểu Trung Quốc (Daily Greeting)',
    level: 'HSK 1 → HSK 3',
    tags: ['Bỏ chủ ngữ', 'Nối âm 啊→wa', 'Nhi hóa 儿', 'Bỏ 的'],
    turns: [
      {
        speaker: 'Hàng xóm',
        written: '你吃晚饭了吗？你今天去哪里啊？',
        spoken: '(你)吃了吗？今天去哪儿‿(啊→wa)?',
        phonetic: 'Chī le ma? Jīntiān qù nǎr wa?',
        viRead: 'Trư lơ ma? Chin-thiên chuy nảr woa?',
        viMeaning: 'Ăn cơm chưa? Hôm nay đi đâu đấy?',
        audioText: '吃了吗？今天去哪儿啊？',
        techniques: ['Bỏ 你 & 晚饭', 'Nhi hóa 哪儿 (nǎr)', 'Nối âm 啊']
      },
      {
        speaker: 'Bạn',
        written: '我吃了！我去我的妈妈家买一点儿东西。',
        spoken: '(我)吃了！去我(的)妈家买(一)点儿东西(dōngxi)。',
        phonetic: 'Chī le! Qù wǒ mā jiā mǎi diǎnr dōngxi.',
        viRead: 'Trư lơ! Chuy uổ ma cha mải tiẻ-r tung-xi.',
        viMeaning: 'Ăn rồi ạ! Mình sang nhà mẹ mua chút đồ.',
        audioText: '吃了！去我妈家买点儿东西。',
        techniques: ['Bỏ 我', 'Bỏ 的 (我妈)', 'Bỏ 一 + Nhi hóa 点儿', 'Thanh nhẹ 东西']
      }
    ]
  },
  {
    id: 'dlg_zh_restaurant',
    lang: 'zh',
    icon: '🍜',
    title: 'Gọi Món Quán Ăn Bản Xứ (Ordering Food)',
    level: 'HSK 2 → HSK 4',
    tags: ['Bỏ 一', 'Nối âm 啊→nga/ya', 'Biến điệu', 'Hợp âm 别'],
    turns: [
      {
        speaker: 'Khách',
        written: '你好，我要喝一杯冰茶，再点一碗牛肉面！',
        spoken: 'Ní hǎo, 喝(一)杯冰茶，再点(一)碗牛肉面！',
        phonetic: 'Ní hǎo, hē bēi bīngchá, zài diǎn wǎn niúròumiàn!',
        viRead: 'Ní hảo, khơ pây ping-trá, trai tiẻn oản niếu-râu-miên!',
        viMeaning: 'Chào bạn, cho ly trà đá với thêm tô mì bò nhé!',
        audioText: '你好，喝杯冰茶，再点碗牛肉面！',
        techniques: ['Biến điệu 你好 (2+3)', 'Bỏ 一 (喝杯 / 点碗)']
      },
      {
        speaker: 'Chủ quán',
        written: '行啊！您等一会儿，马上就好，不要急！',
        spoken: '行‿nga！等(一)会儿，马上就好，别急！',
        phonetic: 'Xíng nga! Děng huìr, mǎshàng jiù hǎo, bié jí!',
        viRead: 'Xíng nga! Tẩng khuơ-r, mả-sang chiêu hảo, piế chí!',
        viMeaning: 'Được luôn! Chờ xíu có liền, đừng vội nha!',
        audioText: '行啊！等会儿，马上就好，别急！',
        techniques: ['Nối 啊→nga', 'Bỏ 一 + Nhi hóa 会儿', 'Hợp âm 不要→别']
      }
    ]
  },
  {
    id: 'dlg_zh_friends',
    lang: 'zh',
    icon: '🧋',
    title: 'Trò Chuyện Với Bạn Thân (Best Friends Chat)',
    level: 'HSK 2 → HSK 5',
    tags: ['Hợp âm 啥/甭', 'Bỏ 是', 'Thanh nhẹ', 'Nhi hóa'],
    turns: [
      {
        speaker: 'Tiểu Minh',
        written: '今天是星期天，你在干什么呢？我们一起去喝茶聊天儿吧！',
        spoken: '今天(是)星期天，干啥呢？(咱们)喝茶聊天儿吧！',
        phonetic: 'Jīntiān xīngqītiān, gàn shá ne? Hēchá liáotiānr ba!',
        viRead: 'Chin-thiên xing-chi-thiên, can sá nơ? Khơ-trá liéo-thia-r pa!',
        viMeaning: 'Nay Chủ Nhật đang làm gì thế? Đi uống trà tán gẫu đi!',
        audioText: '今天星期天，干啥呢？喝茶聊天儿吧！',
        techniques: ['Bỏ 是', 'Hợp âm 什么→啥', 'Nhi hóa 聊天儿']
      },
      {
        speaker: 'Tiểu Hoa',
        written: '好啊！不过我不知道路怎么走，你发一下定位吧。',
        spoken: '好‿wa！(我)不(知)道路咋走，发(一)下定位吧。',
        phonetic: 'Hǎo wa! Bù(r) dào lù zǎ zǒu, fā xià dìngwèi ba.',
        viRead: 'Hảo woa! Pu-rờ tao lu chả trẩu, pha xia tinh-uây pa.',
        viMeaning: 'Ok luôn! Mà mình không biết đường đi sao, gửi xíu định vị nhé.',
        audioText: '好啊！我不知道路咋走，发下定位吧。',
        techniques: ['Nối 啊→wa', 'Nuốt nhanh 不知道', 'Hợp âm 怎么→咋', 'Bỏ 一 (发下)']
      },
      {
        speaker: 'Tiểu Minh',
        written: '没事儿，不用客气！我马上发给你。',
        spoken: '没事儿，甭客气！马上发给你。',
        phonetic: 'Méishìr, béng kèqi! Mǎshàng fā gěi nǐ.',
        viRead: 'Mấy sơ-r, pẩng khơ-chi! Mả-sang pha cẩy nỉ.',
        viMeaning: 'Không sao đâu, đừng khách sáo! Gửi liền đây.',
        audioText: '没事儿，甭客气！马上发给你。',
        techniques: ['Nhi hóa 没事儿', 'Hợp âm 不用→甭', 'Bỏ 我']
      }
    ]
  },
  {
    id: 'dlg_zh_shopping',
    lang: 'zh',
    icon: '🛍️',
    title: 'Mua Sắm & Hỏi Giá Nhanh (Shopping & Bargaining)',
    level: 'HSK 2 → HSK 4',
    tags: ['Bỏ 是', 'Bỏ tân ngữ', 'Biến điệu 一/不', 'Bỏ 如果'],
    turns: [
      {
        speaker: 'Khách',
        written: '请问这件衣服是多少钱？我可以试一下吗？',
        spoken: '这件(衣服)多少钱？(我)可以试(一)下吗？',
        phonetic: 'Zhè jiàn duōshao qián? Kéyǐ shì xià ma?',
        viRead: 'Trơ chiên tua-sảo chiến? Khớ-ỷ sư xia ma?',
        viMeaning: 'Cái này bao nhiêu tiền? Mình thử xíu được không?',
        audioText: '这件多少钱？可以试下吗？',
        techniques: ['Bỏ 是 & danh từ rõ bối cảnh', 'Biến điệu 可以 (2+3)', 'Bỏ 一 (试下)']
      },
      {
        speaker: 'Người bán',
        written: '这件衣服是两百块。如果您喜欢的话，我给您便宜一点儿！',
        spoken: '(这件)两百块。(如果)喜欢(的话)，给您便宜(一)点儿！',
        phonetic: 'Liǎng bǎi kuài. Xǐhuan, gěi nín piányi diǎnr!',
        viRead: 'Lẻng pải khoại. Xỉ-hoan, cẩy nín pién-i tiẻ-r!',
        viMeaning: 'Hai trăm tệ ạ. Thích thì bớt cho bạn chút xíu!',
        audioText: '两百块。喜欢的话，给您便宜点儿！',
        techniques: ['Bỏ chủ ngữ & 是', 'Bỏ 如果', 'Thanh nhẹ 便宜 (piányi)', 'Bỏ 一 + Nhi hóa 点儿']
      }
    ]
  }
];

export const CONNECTED_SPEECH_QUIZ_BANK = [
  {
    id: 'csq_en_1',
    lang: 'en',
    level: 'A2–B1',
    type: 'Nối C+V',
    audioText: 'Turn it off right now.',
    prompt: 'Khi người bản xứ đọc nối mượt cụm "Turn it off", âm thanh thực tế nghe gần giống cách tách nào nhất?',
    options: ['Tur-ni-toff / Tur-ni-doff', 'Turn - it - off (ngắt 3 hơi)', 'Tur-nit - off', 'Tur-i-off'],
    answer: 'Tur-ni-toff / Tur-ni-doff',
    explain: 'Quy tắc C+V Linking: /n/ nối sang "it" thành "nit", /t/ nối sang "off" thành "toff" (giọng Mỹ vỗ Flap T thành "doff").'
  },
  {
    id: 'csq_en_2',
    lang: 'en',
    level: 'A2–B1',
    type: 'Nối V+V',
    audioText: 'Go on, tell me more.',
    prompt: 'Khi nối 2 nguyên âm trong cụm "Go on" (/ɡoʊ/ + /ɑːn/), bán âm cầu nối nào tự xuất hiện ở giữa?',
    options: ['Âm /w/ nhẹ (go-won)', 'Âm /j/ nhẹ (go-yon)', 'Âm /r/ (go-ron)', 'Không nối, dừng cổ họng'],
    answer: 'Âm /w/ nhẹ (go-won)',
    explain: '"Go" kết thúc bằng âm tròn môi /oʊ/ → trượt sang nguyên âm sau tự sinh cầu nối /w/ ("go-won").'
  },
  {
    id: 'csq_en_3',
    lang: 'en',
    level: 'A2–B1',
    type: 'Nối V+V',
    audioText: 'I agree with you completely.',
    prompt: 'Cụm "I agree" (/aɪ/ + /əˈɡriː/) sử dụng cầu nối nào để không bị khựng hơi?',
    options: ['Âm /j/ (y) nhẹ: I-(y)agree', 'Âm /w/ nhẹ: I-(w)agree', 'Âm /t/: I-tagree', 'Nuốt chữ I'],
    answer: 'Âm /j/ (y) nhẹ: I-(y)agree',
    explain: '"I" (/aɪ/) kết thúc ở vị trí môi dẹt /ɪ/ → tự động lướt cầu /j/ (y) sang nguyên âm kế tiếp.'
  },
  {
    id: 'csq_en_4',
    lang: 'en',
    level: 'B1',
    type: 'Giữ C+C',
    audioText: 'I would like a black coffee.',
    prompt: 'Cách đọc chuẩn bản xứ của cụm "black coffee" là gì?',
    options: [
      'Đặt lưỡi giữ hơi /k/ 1 nhịp rồi bật 1 lần cho "coffee"',
      'Bật mạnh 2 lần "blắc-khờ có-phi"',
      'Bỏ cả 2 âm /k/ thành "blá o-phi"',
      'Đổi /k/ thành /g/'
    ],
    answer: 'Đặt lưỡi giữ hơi /k/ 1 nhịp rồi bật 1 lần cho "coffee"',
    explain: 'Gemination (C+C): 2 phụ âm giống nhau chạm nhau chỉ giữ hơi 1 nhịp dài hơn rồi thả 1 lần duy nhất.'
  },
  {
    id: 'csq_en_5',
    lang: 'en',
    level: 'B1',
    type: 'Nuốt Âm',
    audioText: 'See you next week!',
    prompt: 'Trong giao tiếp tự nhiên, phụ âm nào thường bị NUỐT trong các cụm "next week", "best friend", "last night"?',
    options: ['Âm /t/ kẹp giữa 2 phụ âm', 'Âm /s/', 'Âm /n/ đầu từ', 'Âm /k/ cuối từ'],
    answer: 'Âm /t/ kẹp giữa 2 phụ âm',
    explain: 'Cluster Elision: /t/ và /d/ kẹp giữa 2 phụ âm thường bị nuốt để miệng trôi nhanh không vấp ("nex week", "bes friend").'
  },
  {
    id: 'csq_en_6',
    lang: 'en',
    level: 'B1–B2',
    type: 'H-Dropping',
    audioText: 'Please tell him I called.',
    prompt: 'Người bản xứ nói câu "Tell him" ở tốc độ thường nghe giống âm nào?',
    options: ['Te-lim (nuốt /h/, nối /l/)', 'Tel-hìm (nhấn mạnh him)', 'Te-him (bỏ /l/)', 'Ti-lim'],
    answer: 'Te-lim (nuốt /h/, nối /l/)',
    explain: 'H-Dropping: đại từ không mang trọng âm (him/her/his) bỏ /h/ rồi nối ngay phụ âm trước đó sang: "tell him → te-lim".'
  },
  {
    id: 'csq_en_7',
    lang: 'en',
    level: 'B1–B2',
    type: 'Đồng Hóa',
    audioText: 'Would you like some water?',
    prompt: 'Cặp âm /d/ + /j/ trong "Would you" và "Did you" đồng hóa thành âm nào?',
    options: ['/dʒ/ (wou-ju / di-ju)', '/tʃ/ (wou-chu / di-chu)', '/ʃ/ (wou-shu)', '/z/ (wou-zu)'],
    answer: '/dʒ/ (wou-ju / di-ju)',
    explain: 'Hữu thanh /d/ + /j/ → /dʒ/ (wou-ju, di-ju, cou-ju); còn vô thanh /t/ + /j/ → /tʃ/ (don-chu, mee-chu).'
  },
  {
    id: 'csq_en_8',
    lang: 'en',
    level: 'B1–B2',
    type: 'Đồng Hóa',
    audioText: 'Nice to meet you!',
    prompt: 'Âm nào được tạo ra khi nối "meet you" (/t/ + /j/) và "miss you" (/s/ + /j/)?',
    options: ['mee-chu (/tʃ/) và mi-shu (/ʃ/)', 'mee-ju (/dʒ/) và mi-zhu (/ʒ/)', 'mee-tu và mi-su', 'mi-chu và mi-chu'],
    answer: 'mee-chu (/tʃ/) và mi-shu (/ʃ/)',
    explain: 'Vô thanh /t/+/j/ → /tʃ/ (ch); vô thanh /s/+/j/ → /ʃ/ (sh) — cả 2 đều vô thanh!'
  },
  {
    id: 'csq_en_9',
    lang: 'en',
    level: 'B1',
    type: 'Rút Gọn',
    audioText: 'I am going to try my best.',
    prompt: 'Câu nào sau đây DÙNG SAI quy tắc rút gọn "gonna"?',
    options: [
      "I'm gonna school right now.",
      "I'm gonna buy a new book.",
      "It's gonna rain soon.",
      "We're gonna win!"
    ],
    answer: "I'm gonna school right now.",
    explain: 'CẤM dùng "gonna" trước danh từ chỉ địa điểm ("going to school") — chỉ dùng "gonna" khi theo sau là ĐỘNG TỪ!'
  },
  {
    id: 'csq_en_10',
    lang: 'en',
    level: 'B2',
    type: 'Bẫy Chính Tả',
    audioText: 'You should have told me earlier.',
    prompt: 'Khi nghe người Mỹ nói "You shoulda told me", dạng VIẾT ĐÚNG NGỮ PHÁP của "shoulda" là gì?',
    options: ['should have', 'should of', 'should to', 'should has'],
    answer: 'should have',
    explain: '"shoulda" là cách đọc rút gọn (nuốt /h/ và /v/) của "should have" — tuyệt đối không viết sai thành "should of"!'
  },
  {
    id: 'csq_en_11',
    lang: 'en',
    level: 'B1–B2',
    type: 'Bỏ Từ Ellipsis',
    audioText: 'Sounds good to me!',
    prompt: 'Khi bỏ chủ ngữ giả "It" trong câu giao tiếp "It sounds good!", dạng ĐÚNG phải là:',
    options: ['Sounds good!', 'Sound good!', 'Sounding good!', 'Is sounds good!'],
    answer: 'Sounds good!',
    explain: 'Khi lược bỏ chủ ngữ giả "It" ở đầu câu, động từ vẫn giữ nguyên chia ngôi thứ 3 số ít ("Sounds good!", "Looks great!", "Makes sense!").'
  },
  {
    id: 'csq_en_12',
    lang: 'en',
    level: 'B1–B2',
    type: 'Bỏ Từ Ellipsis',
    audioText: "Are you coming? I'd love to!",
    prompt: 'Trả lời rút gọn tự nhiên cho câu "Are you coming to the party?" bằng cách bỏ động từ lặp:',
    options: ["I'd love to!", "I'd love!", "I'd love coming to!", "I'm love to!"],
    answer: "I'd love to!",
    explain: 'VP Ellipsis giữ lại chữ "to" (đọc đủ /tuː/) và bỏ động từ lặp "come" phía sau.'
  },
  {
    id: 'csq_zh_1',
    lang: 'zh',
    level: 'HSK 1–3',
    type: 'Nối Âm 啊',
    audioText: '真好啊！',
    prompt: 'Khi nói nối tự nhiên cụm "真好啊！(Zhēn hǎo a!)", trợ từ 啊 biến âm thành gì?',
    options: ['wa (真好哇 — zhēn hǎo wa)', 'ya (真好呀)', 'na (真好哪)', 'nga (真好nga)'],
    answer: 'wa (真好哇 — zhēn hǎo wa)',
    explain: '好 (hǎo) kết thúc bằng âm môi tròn -o/-u → nối sang 啊 tự nhiên thành "wa" (哇).'
  },
  {
    id: 'csq_zh_2',
    lang: 'zh',
    level: 'HSK 1–3',
    type: 'Nối Âm 啊',
    audioText: '天啊！行啊！',
    prompt: 'Trợ từ 啊 sau "天 (tiān)" và "行 (xíng)" lần lượt đọc nối thành:',
    options: ['na (tiān na) và nga (xíng nga)', 'ya và wa', 'wa và na', 'nga và ya'],
    answer: 'na (tiān na) và nga (xíng nga)',
    explain: 'Đuôi -n nối 啊 → "na"; đuôi -ng nối 啊 → "nga".'
  },
  {
    id: 'csq_zh_3',
    lang: 'zh',
    level: 'HSK 2–4',
    type: 'Hợp Âm Khẩu Ngữ',
    audioText: '甭客气，别担心！',
    prompt: 'Hai hợp âm khẩu ngữ kinh điển "甭 (béng)" và "别 (bié)" lần lượt rút gọn từ cặp từ nào?',
    options: ['不用 và 不要', '不能 và 不行', '不是 và 不对', '不知 và 不懂'],
    answer: '不用 và 不要',
    explain: '甭 = 不 + 用 (béng); 别 = 不 + 要 (bié) — hai từ hợp âm siêu thông dụng trong khẩu ngữ Trung Quốc!'
  },
  {
    id: 'csq_zh_4',
    lang: 'zh',
    level: 'HSK 2–4',
    type: 'Nhi Hóa 儿',
    audioText: '我会说一点儿中文。',
    prompt: 'Cách phát âm chuẩn của "一点儿" (yìdiǎnr) là gì?',
    options: [
      'Gộp "点儿" thành 1 âm tiết cuốn lưỡi, nuốt âm -n (yì-diǎr)',
      'Đọc tách rõ 3 tiếng "yì - diǎn - ér"',
      'Giữ nguyên âm -n rồi thêm "ơ"',
      'Bỏ hẳn chữ 点 chỉ đọc yì ér'
    ],
    answer: 'Gộp "点儿" thành 1 âm tiết cuốn lưỡi, nuốt âm -n (yì-diǎr)',
    explain: 'Nhi hóa (儿化) luôn gộp thành 1 âm tiết duy nhất và nuốt đuôi -n / -i của chữ đứng trước.'
  },
  {
    id: 'csq_zh_5',
    lang: 'zh',
    level: 'HSK 1–3',
    type: 'Bỏ Từ Tiếng Trung',
    audioText: '我妈说我们学校很漂亮。',
    prompt: 'Khi nói về người thân hoặc trường/công ty mình, người Trung tự nhiên lược bỏ chữ nào?',
    options: ['Bỏ 的: 我妈 / 我们学校', 'Bỏ 我: 的妈 / 们的学校', 'Bỏ động từ chính', 'Bỏ danh từ cuối'],
    answer: 'Bỏ 的: 我妈 / 我们学校',
    explain: 'Trong quan hệ ruột thịt/tập thể gắn bó, lược bỏ 的 giúp câu gọn và thân mật chuẩn bản xứ.'
  },
  {
    id: 'csq_zh_6',
    lang: 'zh',
    level: 'HSK 2–4',
    type: 'Bỏ Từ Tiếng Trung',
    audioText: '我想喝杯咖啡，等会儿见。',
    prompt: 'Trong 2 câu sau, vị trí nào ĐƯỢC PHÉP bỏ số "一 (yī)" trước lượng từ?',
    options: [
      'Sau động từ làm tân ngữ: 喝(一)杯咖啡 / 等(一)会儿',
      'Đứng đầu câu làm chủ ngữ: (一)个人来了',
      'Khi đếm số điện thoại',
      'Cả 2 vị trí đều bỏ được'
    ],
    answer: 'Sau động từ làm tân ngữ: 喝(一)杯咖啡 / 等(一)会儿',
    explain: 'Chỉ bỏ 一 khi cụm [一 + Lượng từ + N] đứng SAU động từ (tân ngữ); đứng đầu làm chủ ngữ bắt buộc giữ 一 ("一个人来了").'
  },
  {
    id: 'csq_zh_7',
    lang: 'zh',
    level: 'HSK 2–4',
    type: 'Bỏ Từ 是',
    audioText: '今天星期天，他今年二十岁。',
    prompt: 'Khi nói "Hôm nay không phải Chủ Nhật", ta có được bỏ chữ 是 như câu khẳng định "今天星期天" không?',
    options: [
      'KHÔNG — câu phủ định bắt buộc giữ 是: 今天不是星期天',
      'Có — nói 今天不星期天',
      'Có — nói 今天没星期天',
      'Bỏ luôn chữ 不'
    ],
    answer: 'KHÔNG — câu phủ định bắt buộc giữ 是: 今天不是星期天',
    explain: 'Câu vị ngữ danh từ (thứ, ngày, tuổi, giá tiền) bỏ 是 ở câu khẳng định, nhưng câu phủ định BẮT BUỘC giữ 不是!'
  },
  {
    id: 'csq_zh_8',
    lang: 'zh',
    level: 'HSK 2–5',
    type: 'Thanh Nhẹ Đổi Nghĩa',
    audioText: '我去买点儿东西。',
    prompt: 'Khi đọc "东西" với âm thứ 2 là thanh nhẹ (dōngxi), nghĩa của từ là gì?',
    options: ['Đồ vật, đồ đạc (≠ dōngxī là hướng Đông–Tây)', 'Hướng Đông và Tây', 'Mùa đông lạnh giá', 'Con đường phía Đông'],
    answer: 'Đồ vật, đồ đạc (≠ dōngxī là hướng Đông–Tây)',
    explain: 'Nuốt thanh ở âm tiết 2 (thanh nhẹ 轻声) trực tiếp đổi nghĩa từ: dōngxi = đồ đạc, còn dōngxī (T1+T1) = phương Đông–Tây.'
  }
];

export const CONNECTED_SPEECH_STATS = {
  enCategories: ENGLISH_CONNECTED_SPEECH_CATEGORIES.length,
  enItems: ENGLISH_CONNECTED_SPEECH_CATEGORIES.reduce((s, c) => s + c.items.length, 0),
  zhCategories: CHINESE_CONNECTED_SPEECH_CATEGORIES.length,
  zhItems: CHINESE_CONNECTED_SPEECH_CATEGORIES.reduce((s, c) => s + c.items.length, 0),
  totalDialogues: CONNECTED_SPEECH_DIALOGUES.length,
  totalQuizzes: CONNECTED_SPEECH_QUIZ_BANK.length
};
