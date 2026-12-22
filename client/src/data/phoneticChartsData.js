/**
 * phoneticChartsData.js — Kho Dữ Liệu 2 Bảng Phiên Âm Anh (44 Âm IPA) & Trung (Pinyin 21×36 + Thanh Điệu)
 *
 * Nguồn dữ liệu chuẩn ngôn ngữ học ứng dụng cho người Việt học song ngữ:
 * - Bảng 1: 44 âm IPA Quốc tế (12 Nguyên âm đơn, 8 Nguyên âm đôi, 24 Phụ âm Vô/Hữu thanh)
 *   kèm Khẩu hình miệng, Lỗi thường gặp, Cặp tối thiểu (Minimal Pairs) & Quy tắc -s/-es, -ed.
 * - Bảng 2: 21 Thanh mẫu (+ y/w), 36 Vận mẫu, Ma trận ghép âm Pinyin 21×36 hợp lệ chuẩn Bắc Kinh,
 *   hàm đặt dấu thanh điệu chính xác & Quy tắc Biến điệu.
 */

// ═══════════════════════════════════════════════════════════════════════════════
// PHẦN 1: BẢNG PHIÊN ÂM QUỐC TẾ TIẾNG ANH — 44 ÂM IPA
// ═══════════════════════════════════════════════════════════════════════════════

export const ENGLISH_MONOPHTHONGS = [
  {
    id: 'ipa_i_long',
    symbol: '/iː/',
    category: 'monophthong',
    subType: 'Nguyên âm dài',
    viApprox: 'Âm "i" kéo dài, căng môi',
    mouthShape: 'Khóe miệng kéo ngang như mỉm cười, đầu lưỡi nâng cao gần ngạc cứng, giữ hơi dài.',
    spellings: 'ee, ea, ie, ei, e_e',
    viMistake: 'Hay đọc ngắn và cộc giống /ɪ/, làm nhầm "sheep" (cừu) thành "ship" (tàu).',
    sampleWord: { word: 'sheep', ipa: '/ʃiːp/', vi: 'sip (kéo i)', meaning: 'con cừu' },
    minimalPair: { pairA: 'sheep /ʃiːp/', pairB: 'ship /ʃɪp/', note: 'i dài vs i ngắn' },
    examples: [
      { word: 'see', ipa: '/siː/', vi: 'xi (dài)', meaning: 'nhìn thấy' },
      { word: 'eat', ipa: '/iːt/', vi: 'it (dài)', meaning: 'ăn' },
      { word: 'teacher', ipa: '/ˈtiː.tʃər/', vi: 'tích-chờ', meaning: 'giáo viên' }
    ]
  },
  {
    id: 'ipa_i_short',
    symbol: '/ɪ/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn',
    viApprox: 'Giữa "i" và "ê" nhẹ, bật gọn',
    mouthShape: 'Môi thả lỏng tự nhiên, lưỡi thấp hơn âm /iː/ một chút, phát âm thật ngắn dứt khoát.',
    spellings: 'i, y, ui, e (trong tiền tố)',
    viMistake: 'Kéo quá dài thành "i" tiếng Việt khiến mất độ tự nhiên.',
    sampleWord: { word: 'ship', ipa: '/ʃɪp/', vi: 'sịp (ngắn)', meaning: 'con tàu' },
    minimalPair: { pairA: 'sit /sɪt/', pairB: 'seat /siːt/', note: 'ngắn vs dài' },
    examples: [
      { word: 'fish', ipa: '/fɪʃ/', vi: 'phịt-sh', meaning: 'con cá' },
      { word: 'milk', ipa: '/mɪlk/', vi: 'miuk', meaning: 'sữa' },
      { word: 'happy', ipa: '/ˈhæp.i/', vi: 'háp-pi', meaning: 'vui vẻ' }
    ]
  },
  {
    id: 'ipa_u_short',
    symbol: '/ʊ/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn',
    viApprox: 'Giữa "u" và "ư" gọn nhẹ',
    mouthShape: 'Môi hơi tròn nhẹ (không chu hết cỡ), lưỡi lùi về sau, phát ra gọn trong 0.2s.',
    spellings: 'oo (trước k/d), u, ou',
    viMistake: 'Hay chu môi quá căng thành "u" dài của tiếng Việt.',
    sampleWord: { word: 'book', ipa: '/bʊk/', vi: 'búc (gọn)', meaning: 'quyển sách' },
    minimalPair: { pairA: 'pull /pʊl/', pairB: 'pool /puːl/', note: 'u ngắn vs u dài' },
    examples: [
      { word: 'good', ipa: '/ɡʊd/', vi: 'gút', meaning: 'tốt, giỏi' },
      { word: 'foot', ipa: '/fʊt/', vi: 'phút', meaning: 'bàn chân' },
      { word: 'look', ipa: '/lʊk/', vi: 'lúc', meaning: 'nhìn' }
    ]
  },
  {
    id: 'ipa_u_long',
    symbol: '/uː/',
    category: 'monophthong',
    subType: 'Nguyên âm dài',
    viApprox: 'Âm "u" tròn môi, ngân dài',
    mouthShape: 'Chu tròn môi rõ rệt về phía trước như thổi sáo, cuống lưỡi nâng cao, kéo dài hơi.',
    spellings: 'oo, u_e, ew, ue, ou',
    viMistake: 'Đọc thiếu độ tròn môi ở các từ "food", "blue", "moon".',
    sampleWord: { word: 'moon', ipa: '/muːn/', vi: 'mun (dài)', meaning: 'mặt trăng' },
    minimalPair: { pairA: 'fool /fuːl/', pairB: 'full /fʊl/', note: 'u dài vs u ngắn' },
    examples: [
      { word: 'blue', ipa: '/bluː/', vi: 'bờ-lu', meaning: 'màu xanh dương' },
      { word: 'food', ipa: '/fuːd/', vi: 'phúd', meaning: 'thức ăn' },
      { word: 'zoo', ipa: '/zuː/', vi: 'du (dài)', meaning: 'sở thú' }
    ]
  },
  {
    id: 'ipa_e_short',
    symbol: '/e/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn',
    viApprox: 'Âm "e" gọn dứt khoát',
    mouthShape: 'Mở miệng vừa phải (hẹp hơn /æ/), đầu lưỡi chạm nhẹ răng dưới, phát gọn hơi.',
    spellings: 'e, ea (head/bread), a (many)',
    viMistake: 'Dễ lẫn giữa /e/ (bed - cái giường) với /æ/ (bad - tệ).',
    sampleWord: { word: 'bed', ipa: '/bed/', vi: 'bét', meaning: 'cái giường' },
    minimalPair: { pairA: 'men /men/', pairB: 'man /mæn/', note: 'e gọn vs e-a bẹt' },
    examples: [
      { word: 'red', ipa: '/red/', vi: 'rét', meaning: 'màu đỏ' },
      { word: 'pen', ipa: '/pen/', vi: 'pen', meaning: 'bút mực' },
      { word: 'head', ipa: '/hed/', vi: 'hét', meaning: 'cái đầu' }
    ]
  },
  {
    id: 'ipa_schwa',
    symbol: '/ə/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn (Schwa)',
    viApprox: 'Âm "ơ" rất nhẹ, thả lỏng hoàn toàn',
    mouthShape: 'Âm phổ biến nhất Tiếng Anh! Môi, lưỡi, hàm thả lỏng tự nhiên rồi thở nhẹ thành tiếng "ơ".',
    spellings: 'a, e, i, o, u ở âm tiết KHÔNG nhấn trọng âm',
    viMistake: 'Đọc nặng thành âm tiết rõ ràng làm mất nhịp điệu trọng âm Tiếng Anh.',
    sampleWord: { word: 'banana', ipa: '/bəˈnɑː.nə/', vi: 'bờ-na-nờ', meaning: 'quả chuối' },
    minimalPair: { pairA: 'about /əˈbaʊt/', pairB: 'panda /ˈpæn.də/', note: 'Schwa luôn nhẹ' },
    examples: [
      { word: 'sofa', ipa: '/ˈsəʊ.fə/', vi: 'sâu-phờ', meaning: 'ghế sô-pha' },
      { word: 'apple', ipa: '/ˈæp.əl/', vi: 'áp-pồ', meaning: 'quả táo' },
      { word: 'tiger', ipa: '/ˈtaɪ.ɡər/', vi: 'thai-gờ', meaning: 'con hổ' }
    ]
  },
  {
    id: 'ipa_er_long',
    symbol: '/ɜː/',
    category: 'monophthong',
    subType: 'Nguyên âm dài',
    viApprox: 'Âm "ơ" dài (Anh-Mỹ hơi cong lưỡi /ɝː/)',
    mouthShape: 'Môi mở nhẹ, phần giữa lưỡi nâng lên, trong giọng Mỹ uốn nhẹ đầu lưỡi về sau.',
    spellings: 'ir, ur, er, ear, wor',
    viMistake: 'Đọc ngắn và hời hợt thành /ə/, hoặc bỏ quên âm r trong giọng Mỹ.',
    sampleWord: { word: 'bird', ipa: '/bɜːrd/', vi: 'bớt-đ', meaning: 'con chim' },
    minimalPair: { pairA: 'fur /fɜːr/', pairB: 'far /fɑːr/', note: 'ơ dài vs a dài' },
    examples: [
      { word: 'girl', ipa: '/ɡɜːrl/', vi: 'gơ-l', meaning: 'bé gái' },
      { word: 'turtle', ipa: '/ˈtɜːr.təl/', vi: 'thơ-tồ', meaning: 'con rùa' },
      { word: 'world', ipa: '/wɜːrld/', vi: 'uơ-lđ', meaning: 'thế giới' }
    ]
  },
  {
    id: 'ipa_o_long',
    symbol: '/ɔː/',
    category: 'monophthong',
    subType: 'Nguyên âm dài',
    viApprox: 'Giữa "o" và "ô" kéo dài sâu',
    mouthShape: 'Chu tròn môi vừa và hạ hàm nhẹ, cuống lưỡi kéo lùi sâu xuống họng, ngân dài.',
    spellings: 'or, aw, au, al, oor, ough',
    viMistake: 'Hay đọc thẳng thành "ô" hoặc bỏ dài âm.',
    sampleWord: { word: 'horse', ipa: '/hɔːrs/', vi: 'hoọc-x', meaning: 'con ngựa' },
    minimalPair: { pairA: 'port /pɔːt/', pairB: 'pot /pɒt/', note: 'o dài vs o ngắn' },
    examples: [
      { word: 'ball', ipa: '/bɔːl/', vi: 'bo-l', meaning: 'quả bóng' },
      { word: 'water', ipa: '/ˈwɔː.tər/', vi: 'uoa-tờ', meaning: 'nước' },
      { word: 'door', ipa: '/dɔːr/', vi: 'đo-r', meaning: 'cánh cửa' }
    ]
  },
  {
    id: 'ipa_ae',
    symbol: '/æ/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn (e bẹt)',
    viApprox: 'Nửa "e" nửa "a" (khẩu hình chữ a, đọc thành e)',
    mouthShape: 'Hạ hàm dưới xuống rộng như nói "a", ép lưỡi thấp và đọc nhanh âm "e".',
    spellings: 'a (trong âm tiết đóng CVC)',
    viMistake: 'Người Việt hay đọc thành "e" thường nên không phân biệt "bat" (dơi) và "bet" (cá cược).',
    sampleWord: { word: 'cat', ipa: '/kæt/', vi: 'khát-e', meaning: 'con mèo' },
    minimalPair: { pairA: 'bad /bæd/', pairB: 'bed /bed/', note: 'e bẹt vs e gọn' },
    examples: [
      { word: 'apple', ipa: '/ˈæp.əl/', vi: 'áp-pồ', meaning: 'quả táo' },
      { word: 'bag', ipa: '/bæɡ/', vi: 'béc-g', meaning: 'cặp sách' },
      { word: 'hat', ipa: '/hæt/', vi: 'hét-a', meaning: 'cái mũ' }
    ]
  },
  {
    id: 'ipa_ah_short',
    symbol: '/ʌ/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn',
    viApprox: 'Giữa "ă" và "ơ" bật dứt khoát từ họng',
    mouthShape: 'Hàm mở vừa, thả lỏng môi hoàn toàn (không tròn), bật âm "ă" ngắn từ giữa khoang miệng.',
    spellings: 'u, o (love/come), ou (young)',
    viMistake: 'Thường đọc sai "love /lʌv/" thành "lớp" hoặc "cut" thành "cát".',
    sampleWord: { word: 'sun', ipa: '/sʌn/', vi: 'săn', meaning: 'mặt trời' },
    minimalPair: { pairA: 'cut /kʌt/', pairB: 'cat /kæt/', note: 'ă ngắn vs e bẹt' },
    examples: [
      { word: 'duck', ipa: '/dʌk/', vi: 'đắc', meaning: 'con vịt' },
      { word: 'love', ipa: '/lʌv/', vi: 'lăv', meaning: 'yêu thương' },
      { word: 'bus', ipa: '/bʌs/', vi: 'bắc-x', meaning: 'xe buýt' }
    ]
  },
  {
    id: 'ipa_a_long',
    symbol: '/ɑː/',
    category: 'monophthong',
    subType: 'Nguyên âm dài',
    viApprox: 'Âm "a" mở rộng khoang họng, kéo dài',
    mouthShape: 'Mở to miệng như khi bác sĩ khám họng nói "Aa...", lưỡi hạ thấp tối đa, kéo dài hơi.',
    spellings: 'ar, a (father), al (calm)',
    viMistake: 'Khép miệng quá nhỏ khiến âm nghe nông.',
    sampleWord: { word: 'car', ipa: '/kɑːr/', vi: 'kha-r', meaning: 'xe hơi' },
    minimalPair: { pairA: 'heart /hɑːt/', pairB: 'hat /hæt/', note: 'a họng vs e bẹt' },
    examples: [
      { word: 'star', ipa: '/stɑːr/', vi: 's-ta-r', meaning: 'ngôi sao' },
      { word: 'park', ipa: '/pɑːrk/', vi: 'pha-k', meaning: 'công viên' },
      { word: 'father', ipa: '/ˈfɑː.ðər/', vi: 'pha-đờ', meaning: 'người bố' }
    ]
  },
  {
    id: 'ipa_o_short',
    symbol: '/ɒ/',
    category: 'monophthong',
    subType: 'Nguyên âm ngắn',
    viApprox: 'Âm "o" ngắn tròn, bật gọn (Anh-Mỹ là /ɑː/)',
    mouthShape: 'Môi tròn nhẹ mở rộng hàm, lưỡi đặt thấp ở phía sau, phát âm dứt khoát rất ngắn.',
    spellings: 'o (hot/dog), a (what/watch)',
    viMistake: 'Kéo quá dài hoặc đọc biến thành "ô".',
    sampleWord: { word: 'dog', ipa: '/dɒɡ/', vi: 'đóc-g', meaning: 'con chó' },
    minimalPair: { pairA: 'cot /kɒt/', pairB: 'caught /kɔːt/', note: 'o ngắn vs o dài' },
    examples: [
      { word: 'hot', ipa: '/hɒt/', vi: 'hót', meaning: 'nóng' },
      { word: 'box', ipa: '/bɒks/', vi: 'bóc-x', meaning: 'cái hộp' },
      { word: 'frog', ipa: '/frɒɡ/', vi: 'phrốc-g', meaning: 'con ếch' }
    ]
  }
];

export const ENGLISH_DIPHTHONGS = [
  {
    id: 'ipa_ia',
    symbol: '/ɪə/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /ɪ/ sang /ə/ ("ia/i-ơ")',
    mouthShape: 'Bắt đầu với âm /ɪ/ rõ rồi thả lỏng hàm trượt nhanh về âm /ə/ nhẹ.',
    spellings: 'ear, eer, ere',
    viMistake: 'Bỏ quên phần trượt âm cuối nên nghe cứng.',
    sampleWord: { word: 'ear', ipa: '/ɪər/', vi: 'i-ơ', meaning: 'cái tai' },
    minimalPair: { pairA: 'hear /hɪə/', pairB: 'hair /heə/', note: 'i-ơ vs e-ơ' },
    examples: [
      { word: 'deer', ipa: '/dɪər/', vi: 'đi-ơ', meaning: 'con hươu' },
      { word: 'here', ipa: '/hɪər/', vi: 'hi-ơ', meaning: 'ở đây' },
      { word: 'clear', ipa: '/klɪər/', vi: 'cờ-li-ơ', meaning: 'rõ ràng' }
    ]
  },
  {
    id: 'ipa_ei',
    symbol: '/eɪ/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /e/ sang /ɪ/ ("ây / êi")',
    mouthShape: 'Bắt đầu miệng mở kiểu /e/ rồi khép nhẹ nâng lưỡi lên vị trí /ɪ/.',
    spellings: 'a_e, ai, ay, ea (great), eigh',
    viMistake: 'Đọc thành âm đơn "ê" thuần Việt mà không trượt lên âm "i".',
    sampleWord: { word: 'cake', ipa: '/keɪk/', vi: 'khây-k', meaning: 'bánh kem' },
    minimalPair: { pairA: 'wait /weɪt/', pairB: 'wet /wet/', note: 'ây vs e' },
    examples: [
      { word: 'rain', ipa: '/reɪn/', vi: 'rên-i', meaning: 'cơn mưa' },
      { word: 'play', ipa: '/pleɪ/', vi: 'pờ-lây', meaning: 'chơi' },
      { word: 'train', ipa: '/treɪn/', vi: 'trây-n', meaning: 'tàu hỏa' }
    ]
  },
  {
    id: 'ipa_ua',
    symbol: '/ʊə/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /ʊ/ sang /ə/ ("u-ơ")',
    mouthShape: 'Chu nhẹ môi nói /ʊ/ rồi mở lỏng nhanh sang /ə/.',
    spellings: 'ure, oor, our',
    viMistake: 'Đọc nặng thành "ua" tiếng Việt.',
    sampleWord: { word: 'tour', ipa: '/tʊər/', vi: 'thu-ơ', meaning: 'chuyến du lịch' },
    minimalPair: { pairA: 'sure /ʃʊə/', pairB: 'shore /ʃɔː/', note: 'u-ơ vs o dài' },
    examples: [
      { word: 'pure', ipa: '/pjʊər/', vi: 'piu-ơ', meaning: 'tinh khiết' },
      { word: 'cure', ipa: '/kjʊər/', vi: 'khiu-ơ', meaning: 'chữa lành' },
      { word: 'poor', ipa: '/pʊər/', vi: 'phu-ơ', meaning: 'nghèo, tội' }
    ]
  },
  {
    id: 'ipa_oi',
    symbol: '/ɔɪ/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /ɔː/ sang /ɪ/ ("oi")',
    mouthShape: 'Môi tròn nói âm /ɔː/ rồi kéo khóe miệng về phía sau chuyển nhanh sang /ɪ/.',
    spellings: 'oi, oy',
    viMistake: 'Rất dễ đọc với người Việt — chú ý kéo liền mạch từ o tròn sang i.',
    sampleWord: { word: 'boy', ipa: '/bɔɪ/', vi: 'boi', meaning: 'bé trai' },
    minimalPair: { pairA: 'toy /tɔɪ/', pairB: 'tie /taɪ/', note: 'oi vs ai' },
    examples: [
      { word: 'toy', ipa: '/tɔɪ/', vi: 'thoi', meaning: 'đồ chơi' },
      { word: 'coin', ipa: '/kɔɪn/', vi: 'khoi-n', meaning: 'đồng xu' },
      { word: 'voice', ipa: '/vɔɪs/', vi: 'voi-x', meaning: 'giọng nói' }
    ]
  },
  {
    id: 'ipa_au_o',
    symbol: '/əʊ/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /ə/ sang /ʊ/ ("âu / ơu")',
    mouthShape: 'Bắt đầu với hàm thả lỏng /ə/ (giọng Mỹ là /oʊ/) rồi chu nhẹ môi khép sang /ʊ/.',
    spellings: 'o_e, oa, ow, o',
    viMistake: 'Hay đọc cứng thành "ô" tiếng Việt như "gô", "nô", thiếu đoạn khép môi "u".',
    sampleWord: { word: 'boat', ipa: '/bəʊt/', vi: 'bâu-t', meaning: 'con thuyền' },
    minimalPair: { pairA: 'coat /kəʊt/', pairB: 'caught /kɔːt/', note: 'âu vs o dài' },
    examples: [
      { word: 'home', ipa: '/həʊm/', vi: 'hâu-m', meaning: 'ngôi nhà' },
      { word: 'snow', ipa: '/snəʊ/', vi: 's-nâu', meaning: 'tuyết' },
      { word: 'robot', ipa: '/ˈrəʊ.bɒt/', vi: 'râu-bót', meaning: 'người máy' }
    ]
  },
  {
    id: 'ipa_ea',
    symbol: '/eə/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /e/ sang /ə/ ("e-ơ")',
    mouthShape: 'Mở miệng kiểu âm /e/ (rộng vừa), giữ ngắn rồi lướt nhẹ về âm /ə/.',
    spellings: 'air, are, ear (bear), ere (where)',
    viMistake: 'Đọc tách rời thành hai âm "e ơ" thay vì nối liền mượt.',
    sampleWord: { word: 'bear', ipa: '/beər/', vi: 'be-ơ', meaning: 'con gấu' },
    minimalPair: { pairA: 'hair /heə/', pairB: 'here /hɪə/', note: 'e-ơ vs i-ơ' },
    examples: [
      { word: 'chair', ipa: '/tʃeər/', vi: 'che-ơ', meaning: 'cái ghế' },
      { word: 'pear', ipa: '/peər/', vi: 'phe-ơ', meaning: 'quả lê' },
      { word: 'square', ipa: '/skweər/', vi: 's-que-ơ', meaning: 'hình vuông' }
    ]
  },
  {
    id: 'ipa_ai',
    symbol: '/aɪ/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /a/ sang /ɪ/ ("ai")',
    mouthShape: 'Mở to miệng nói "a", sau đó nâng nhanh hàm và lưỡi khép sang /ɪ/.',
    spellings: 'i_e, igh, y (sky), ie',
    viMistake: 'Quên khép miệng ở cuối khiến âm nghe thành "a" cụt.',
    sampleWord: { word: 'kite', ipa: '/kaɪt/', vi: 'khai-t', meaning: 'con diều' },
    minimalPair: { pairA: 'light /laɪt/', pairB: 'late /leɪt/', note: 'ai vs ây' },
    examples: [
      { word: 'tiger', ipa: '/ˈtaɪ.ɡər/', vi: 'thai-gờ', meaning: 'con hổ' },
      { word: 'sky', ipa: '/skaɪ/', vi: 's-kai', meaning: 'bầu trời' },
      { word: 'smile', ipa: '/smaɪl/', vi: 's-mai-l', meaning: 'nụ cười' }
    ]
  },
  {
    id: 'ipa_au',
    symbol: '/aʊ/',
    category: 'diphthong',
    subType: 'Nguyên âm đôi',
    viApprox: 'Trượt từ /a/ sang /ʊ/ ("ao / au")',
    mouthShape: 'Hạ hàm mở rộng như nói "a" rồi nhanh chóng chu tròn môi khép sang /ʊ/.',
    spellings: 'ou, ow (cow/brown)',
    viMistake: 'Không chu môi ở âm sau làm âm bị dẹt.',
    sampleWord: { word: 'cow', ipa: '/kaʊ/', vi: 'khao', meaning: 'con bò' },
    minimalPair: { pairA: 'house /haʊs/', pairB: 'horse /hɔːs/', note: 'ao vs o dài' },
    examples: [
      { word: 'mouse', ipa: '/maʊs/', vi: 'mao-x', meaning: 'con chuột' },
      { word: 'cloud', ipa: '/klaʊd/', vi: 'cờ-lao-đ', meaning: 'đám mây' },
      { word: 'brown', ipa: '/braʊn/', vi: 'bờ-rao-n', meaning: 'màu nâu' }
    ]
  }
];

export const ENGLISH_CONSONANTS = [
  // Row 1: Plosives (6) + Fricatives start (2)
  {
    id: 'ipa_p',
    symbol: '/p/',
    category: 'consonant',
    subType: 'Âm bật hơi (Plosive)',
    voicing: 'unvoiced',
    viApprox: 'Bật hơi mạnh từ hai môi (Vô thanh — cổ không rung)',
    mouthShape: 'Mím chặt hai môi nén hơi bên trong rồi bật mở thật mạnh (tờ giấy trước miệng bay!).',
    spellings: 'p, pp',
    viMistake: 'Đọc nhẹ như "p" tiếng Việt (không bật hơi) khiến Tây nghe nhầm thành /b/.',
    sampleWord: { word: 'panda', ipa: '/ˈpæn.də/', vi: 'phán-đờ', meaning: 'gấu trúc' },
    minimalPair: { pairA: 'pig /pɪɡ/', pairB: 'big /bɪɡ/', note: 'Vô thanh bật hơi vs Hữu thanh' },
    examples: [
      { word: 'pen', ipa: '/pen/', vi: 'phen', meaning: 'bút mực' },
      { word: 'apple', ipa: '/ˈæp.əl/', vi: 'áp-pồ', meaning: 'quả táo' },
      { word: 'cup', ipa: '/kʌp/', vi: 'cắp-p', meaning: 'cái cốc' }
    ]
  },
  {
    id: 'ipa_b',
    symbol: '/b/',
    category: 'consonant',
    subType: 'Âm bật (Plosive)',
    voicing: 'voiced',
    viApprox: 'Giống "b" nhưng môi rung nhẹ dây thanh quản',
    mouthShape: 'Mím hai môi, bật nhẹ kèm làm rung thanh quản (sờ tay lên cổ họng thấy rung rõ).',
    spellings: 'b, bb',
    viMistake: 'Quên bật nhẹ âm /b/ khi đứng cuối từ (job, web).',
    sampleWord: { word: 'bear', ipa: '/beər/', vi: 'be-ơ', meaning: 'con gấu' },
    minimalPair: { pairA: 'bat /bæt/', pairB: 'pat /pæt/', note: 'Hữu thanh vs Vô thanh' },
    examples: [
      { word: 'ball', ipa: '/bɔːl/', vi: 'bo-l', meaning: 'quả bóng' },
      { word: 'baby', ipa: '/ˈbeɪ.bi/', vi: 'bây-bi', meaning: 'em bé' },
      { word: 'crab', ipa: '/kræb/', vi: 'cờ-rép-b', meaning: 'con cua' }
    ]
  },
  {
    id: 'ipa_t',
    symbol: '/t/',
    category: 'consonant',
    subType: 'Âm bật hơi (Plosive)',
    voicing: 'unvoiced',
    viApprox: 'Đặt đầu lưỡi lên lợi trên, bật hơi (nhẹ hơn "th" nhưng sắc hơn "t" Việt)',
    mouthShape: 'Chặn hơi bằng đầu lưỡi chạm phần lợi ngay sau răng cửa trên, bật dứt khoát (không rung cổ).',
    spellings: 't, tt, ed (sau vô thanh)',
    viMistake: 'Hay bỏ mất âm /t/ ở cuối từ ("cat", "hat", "hot").',
    sampleWord: { word: 'tiger', ipa: '/ˈtaɪ.ɡər/', vi: 'thai-gờ', meaning: 'con hổ' },
    minimalPair: { pairA: 'tea /tiː/', pairB: 'D /diː/', note: 'Vô thanh vs Hữu thanh' },
    examples: [
      { word: 'train', ipa: '/treɪn/', vi: 'trây-n', meaning: 'tàu hỏa' },
      { word: 'hat', ipa: '/hæt/', vi: 'hét-t', meaning: 'cái mũ' },
      { word: 'water', ipa: '/ˈwɔː.tər/', vi: 'uoa-tờ', meaning: 'nước' }
    ]
  },
  {
    id: 'ipa_d',
    symbol: '/d/',
    category: 'consonant',
    subType: 'Âm bật (Plosive)',
    voicing: 'voiced',
    viApprox: 'Giống âm "đ" sắc nhưng lưỡi đặt vào lợi sau răng',
    mouthShape: 'Vị trí lưỡi y như /t/ nhưng dây thanh quản rung (sờ cổ thấy rung).',
    spellings: 'd, dd, ed (sau hữu thanh)',
    viMistake: 'Quên đọc /d/ cuối từ ("dog", "red", "bed").',
    sampleWord: { word: 'dog', ipa: '/dɒɡ/', vi: 'đóc-g', meaning: 'con chó' },
    minimalPair: { pairA: 'bad /bæd/', pairB: 'bat /bæt/', note: 'Hữu thanh vs Vô thanh' },
    examples: [
      { word: 'duck', ipa: '/dʌk/', vi: 'đắc', meaning: 'con vịt' },
      { word: 'door', ipa: '/dɔːr/', vi: 'đo-r', meaning: 'cánh cửa' },
      { word: 'cloud', ipa: '/klaʊd/', vi: 'cờ-lao-đ', meaning: 'đám mây' }
    ]
  },
  {
    id: 'ipa_tsh',
    symbol: '/tʃ/',
    category: 'consonant',
    subType: 'Âm tắc xát (Affricate)',
    voicing: 'unvoiced',
    viApprox: 'Bật + chu môi tròn như "chờ" mạnh có gió',
    mouthShape: 'Chu tròn hai môi, lưỡi ép sát ngạc trên rồi đẩy luồng gió xát mạnh (Vô thanh).',
    spellings: 'ch, tch, tu (picture)',
    viMistake: 'Đọc bẹt môi như "ch" Việt làm mất độ bật gió tiếng Anh.',
    sampleWord: { word: 'chair', ipa: '/tʃeər/', vi: 'che-ơ (chu môi)', meaning: 'cái ghế' },
    minimalPair: { pairA: 'cheap /tʃiːp/', pairB: 'jeep /dʒiːp/', note: 'tʃ vô thanh vs dʒ hữu thanh' },
    examples: [
      { word: 'cheese', ipa: '/tʃiːz/', vi: 'chi-d', meaning: 'phô mai' },
      { word: 'watch', ipa: '/wɒtʃ/', vi: 'uoát-ch', meaning: 'đồng hồ đeo tay' },
      { word: 'teacher', ipa: '/ˈtiː.tʃər/', vi: 'tích-chờ', meaning: 'giáo viên' }
    ]
  },
  {
    id: 'ipa_dzh',
    symbol: '/dʒ/',
    category: 'consonant',
    subType: 'Âm tắc xát (Affricate)',
    voicing: 'voiced',
    viApprox: 'Chu môi phát âm gần như "giờ" nhưng bật mạnh & rung cổ',
    mouthShape: 'Khẩu hình giống hệt /tʃ/ (chu môi, đầu lưỡi chạm vòm) nhưng rung dây thanh quản.',
    spellings: 'j, g (trước e/i/y), dge',
    viMistake: 'Thường đọc nhầm sang "dờ" hoặc "gi" bẹt thiếu độ bật.',
    sampleWord: { word: 'juice', ipa: '/dʒuːs/', vi: 'giú-x (bật)', meaning: 'nước ép' },
    minimalPair: { pairA: 'joke /dʒəʊk/', pairB: 'choke /tʃəʊk/', note: 'dʒ hữu thanh vs tʃ vô thanh' },
    examples: [
      { word: 'jump', ipa: '/dʒʌmp/', vi: 'giăm-p', meaning: 'nhảy' },
      { word: 'giraffe', ipa: '/dʒɪˈrɑːf/', vi: 'gi-ráp', meaning: 'hươu cao cổ' },
      { word: 'orange', ipa: '/ˈɒr.ɪndʒ/', vi: 'o-rìn-gi', meaning: 'quả cam' }
    ]
  },
  {
    id: 'ipa_k',
    symbol: '/k/',
    category: 'consonant',
    subType: 'Âm bật hơi (Plosive)',
    voicing: 'unvoiced',
    viApprox: 'Nén cuống lưỡi bật hơi thành âm "kh/c" rõ (Vô thanh)',
    mouthShape: 'Nâng cuống lưỡi chạm ngạc mềm để giữ hơi rồi bật dứt khoát ra ngoài.',
    spellings: 'k, c (a/o/u), ck, ch (school), qu (/kw/)',
    viMistake: 'Hay bỏ quên âm /k/ đứng cuối từ ("book", "cake", "milk").',
    sampleWord: { word: 'kite', ipa: '/kaɪt/', vi: 'khai-t', meaning: 'con diều' },
    minimalPair: { pairA: 'coat /kəʊt/', pairB: 'goat /ɡəʊt/', note: 'k vô thanh vs g hữu thanh' },
    examples: [
      { word: 'cat', ipa: '/kæt/', vi: 'khát', meaning: 'con mèo' },
      { word: 'king', ipa: '/kɪŋ/', vi: 'khing', meaning: 'vị vua' },
      { word: 'book', ipa: '/bʊk/', vi: 'búc-k', meaning: 'quyển sách' }
    ]
  },
  {
    id: 'ipa_g',
    symbol: '/ɡ/',
    category: 'consonant',
    subType: 'Âm bật (Plosive)',
    voicing: 'voiced',
    viApprox: 'Giống "g" bật từ cuống họng, rung cổ họng',
    mouthShape: 'Vị trí lưỡi giống /k/ nhưng không đẩy hơi mạnh mà rung thanh quản.',
    spellings: 'g, gg, gh (ghost), gu (guitar)',
    viMistake: 'Đọc lẫn sang /k/ khi đứng cuối từ ("bag", "frog", "dog").',
    sampleWord: { word: 'goat', ipa: '/ɡəʊt/', vi: 'gâu-t', meaning: 'con dê' },
    minimalPair: { pairA: 'bag /bæɡ/', pairB: 'back /bæk/', note: 'g cuối vs k cuối' },
    examples: [
      { word: 'green', ipa: '/ɡriːn/', vi: 'gờ-rin', meaning: 'màu xanh lá' },
      { word: 'frog', ipa: '/frɒɡ/', vi: 'phrốc-g', meaning: 'con ếch' },
      { word: 'egg', ipa: '/eɡ/', vi: 'éc-g', meaning: 'quả trứng' }
    ]
  },
  // Row 2: Fricatives (8)
  {
    id: 'ipa_f',
    symbol: '/f/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'unvoiced',
    viApprox: 'Giống "ph" nhưng dùng răng trên chạm nhẹ môi dưới thổi gió',
    mouthShape: 'Răng hàm trên chạm nhẹ vào lòng môi dưới, thổi luồng khí nhẹ ra ngoài (không rung cổ).',
    spellings: 'f, ff, ph (elephant), gh (laugh)',
    viMistake: 'Đọc bằng hai môi (bờ-môi) giống "pờ" chứ không dùng răng chạm môi.',
    sampleWord: { word: 'fish', ipa: '/fɪʃ/', vi: 'phịt-sh', meaning: 'con cá' },
    minimalPair: { pairA: 'fan /fæn/', pairB: 'van /væn/', note: 'f vô thanh vs v hữu thanh' },
    examples: [
      { word: 'frog', ipa: '/frɒɡ/', vi: 'phrốc', meaning: 'con ếch' },
      { word: 'elephant', ipa: '/ˈel.ɪ.fənt/', vi: 'e-lơ-phần', meaning: 'con voi' },
      { word: 'leaf', ipa: '/liːf/', vi: 'li-ph', meaning: 'chiếc lá' }
    ]
  },
  {
    id: 'ipa_v',
    symbol: '/v/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'voiced',
    viApprox: 'Khẩu hình giống hệt /f/ (răng trên cắn nhẹ môi dưới) nhưng RUNG CỔ thành "v"',
    mouthShape: 'Răng trên chạm môi dưới, thổi nhẹ kèm rung dây thanh quản rõ rệt.',
    spellings: 'v, f (of /ɒv/)',
    viMistake: 'Rất hay bị mất âm /v/ cuối từ ("love", "five", "wave").',
    sampleWord: { word: 'van', ipa: '/væn/', vi: 'ven', meaning: 'xe tải nhỏ' },
    minimalPair: { pairA: 'save /seɪv/', pairB: 'safe /seɪf/', note: 'v cuối vs f cuối' },
    examples: [
      { word: 'violin', ipa: '/ˌvaɪ.əˈlɪn/', vi: 'vai-ơ-lin', meaning: 'đàn vi-ô-lông' },
      { word: 'love', ipa: '/lʌv/', vi: 'lăv', meaning: 'yêu' },
      { word: 'seven', ipa: '/ˈsev.ən/', vi: 'se-vần', meaning: 'số 7' }
    ]
  },
  {
    id: 'ipa_th_unvoiced',
    symbol: '/θ/',
    category: 'consonant',
    subType: 'Âm xát răng (Fricative)',
    voicing: 'unvoiced',
    viApprox: 'Đưa nhẹ đầu lưỡi kẹp giữa 2 hàm răng rồi THỔI GIÓ (không rung!)',
    mouthShape: 'Âm đặc trưng Tiếng Anh! Thè nhẹ đầu lưỡi 2mm giữa răng trên/dưới, xì gió nhẹ (không đọc "thờ").',
    spellings: 'th (think, thank, three)',
    viMistake: 'Lỗi kinh điển nhất: đọc thành chữ "thờ" hoặc "xờ" Tiếng Việt!',
    sampleWord: { word: 'three', ipa: '/θriː/', vi: '(lưỡi giữa răng)-ri', meaning: 'số 3' },
    minimalPair: { pairA: 'think /θɪŋk/', pairB: 'sink /sɪŋk/', note: 'th kẹp lưỡi vs s răng' },
    examples: [
      { word: 'thank', ipa: '/θæŋk/', vi: 'théng-k (thổi lưỡi)', meaning: 'cảm ơn' },
      { word: 'tooth', ipa: '/tuːθ/', vi: 'thu-th (gió)', meaning: 'cái răng' },
      { word: 'earth', ipa: '/ɜːrθ/', vi: 'ơt-th (gió)', meaning: 'Trái Đất' }
    ]
  },
  {
    id: 'ipa_th_voiced',
    symbol: '/ð/',
    category: 'consonant',
    subType: 'Âm xát răng (Fricative)',
    voicing: 'voiced',
    viApprox: 'Đưa nhẹ đầu lưỡi kẹp giữa 2 hàm răng rồi RUNG thành âm gần giống "đ/d"',
    mouthShape: 'Vị trí lưỡi giữa 2 hàm răng y hệt /θ/, nhưng phát ra âm rung từ cổ họng.',
    spellings: 'th (this, that, the, mother)',
    viMistake: 'Thường bị đọc sai thành "dờ" hoặc "đờ" mà không kẹp đầu lưỡi.',
    sampleWord: { word: 'mother', ipa: '/ˈmʌð.ər/', vi: 'mă-đờ (kẹp lưỡi)', meaning: 'mẹ' },
    minimalPair: { pairA: 'bathe /beɪð/', pairB: 'bath /bɑːθ/', note: 'ð rung vs θ thổi gió' },
    examples: [
      { word: 'this', ipa: '/ðɪs/', vi: 'đít-x (lưỡi)', meaning: 'cái này' },
      { word: 'father', ipa: '/ˈfɑː.ðər/', vi: 'pha-đờ (lưỡi)', meaning: 'bố' },
      { word: 'weather', ipa: '/ˈweð.ər/', vi: 'u-e-đờ', meaning: 'thời tiết' }
    ]
  },
  {
    id: 'ipa_s',
    symbol: '/s/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'unvoiced',
    viApprox: 'Cười mỉm, khép nhẹ 2 hàm răng và xì hơi sắc (Vô thanh)',
    mouthShape: 'Khóe môi hơi kéo ngang, đầu lưỡi gần lợi trên tạo khe nhỏ, xì gió "xì" sắc.',
    spellings: 's, ss, c (city), sc (science), x (/ks/)',
    viMistake: 'Bỏ quên âm /s/ ở cuối danh từ số nhiều hoặc động từ chia ngôi thứ 3.',
    sampleWord: { word: 'sun', ipa: '/sʌn/', vi: 'săn', meaning: 'mặt trời' },
    minimalPair: { pairA: 'sea /siː/', pairB: 'she /ʃiː/', note: 's bẹt miệng vs sh chu môi' },
    examples: [
      { word: 'star', ipa: '/stɑːr/', vi: 's-ta-r', meaning: 'ngôi sao' },
      { word: 'bus', ipa: '/bʌs/', vi: 'bắc-x', meaning: 'xe buýt' },
      { word: 'ice', ipa: '/aɪs/', vi: 'ai-x', meaning: 'nước đá' }
    ]
  },
  {
    id: 'ipa_z',
    symbol: '/z/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'voiced',
    viApprox: 'Khẩu hình giống hệt /s/ nhưng RUNG thanh quản nghe như tiếng ong "z-z-z"',
    mouthShape: 'Răng gần khép như /s/, giữ rung cổ họng liên tục tạo độ rè nhẹ.',
    spellings: 'z, zz, s (rose/dogs), x (/gz/)',
    viMistake: 'Hay đọc lộn âm "s" hữu thanh trong "is /ɪz/", "zoo", "rose" thành /s/ vô thanh.',
    sampleWord: { word: 'zebra', ipa: '/ˈzeb.rə/', vi: 'zép-brờ', meaning: 'ngựa vằn' },
    minimalPair: { pairA: 'eyes /aɪz/', pairB: 'ice /aɪs/', note: 'z rung vs s gió' },
    examples: [
      { word: 'zoo', ipa: '/zuː/', vi: 'zu', meaning: 'sở thú' },
      { word: 'cheese', ipa: '/tʃiːz/', vi: 'chi-z', meaning: 'phô mai' },
      { word: 'rose', ipa: '/rəʊz/', vi: 'râu-z', meaning: 'hoa hồng' }
    ]
  },
  {
    id: 'ipa_sh',
    symbol: '/ʃ/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'unvoiced',
    viApprox: 'Chu tròn môi ra phía trước và xuỵt hơi "Shhh..." (giữ im lặng)',
    mouthShape: 'Khác hoàn toàn /s/! Chu tròn 2 môi, nâng giữa lưỡi xì hơi êm ấm kéo dài.',
    spellings: 'sh, ti (nation), ci (special), s (sugar)',
    viMistake: 'Không chu môi nên "she" nghe y hệt "see"!',
    sampleWord: { word: 'shoe', ipa: '/ʃuː/', vi: 'shu (chu môi)', meaning: 'chiếc giày' },
    minimalPair: { pairA: 'sheep /ʃiːp/', pairB: 'sleep /sliːp/', note: 'sh chu môi' },
    examples: [
      { word: 'shark', ipa: '/ʃɑːrk/', vi: 'shạc-k', meaning: 'cá mập' },
      { word: 'fish', ipa: '/fɪʃ/', vi: 'phịt-sh', meaning: 'con cá' },
      { word: 'brush', ipa: '/brʌʃ/', vi: 'bờ-rắt-sh', meaning: 'bàn chải' }
    ]
  },
  {
    id: 'ipa_zh',
    symbol: '/ʒ/',
    category: 'consonant',
    subType: 'Âm xát (Fricative)',
    voicing: 'voiced',
    viApprox: 'Chu môi giống /ʃ/ nhưng RUNG cổ (nghe như "giờ" nhẹ)',
    mouthShape: 'Âm hiếm nhất nhưng siêu sang: chu tròn môi như /ʃ/, bật thanh quản rung đều.',
    spellings: 'si (vision, television), s (treasure, usual)',
    viMistake: 'Hay đọc nhầm thành "s" hoặc "z" phẳng.',
    sampleWord: { word: 'treasure', ipa: '/ˈtreʒ.ər/', vi: 'tre-giờ', meaning: 'kho báu' },
    minimalPair: { pairA: 'measure /ˈmeʒ.ə/', pairB: 'mesh /meʃ/', note: 'ʒ rung vs ʃ vô thanh' },
    examples: [
      { word: 'television', ipa: '/ˈtel.ɪ.vɪʒ.ən/', vi: 'te-lơ-vi-giần', meaning: 'ti vi' },
      { word: 'usually', ipa: '/ˈjuː.ʒu.ə.li/', vi: 'iu-giu-ồ-li', meaning: 'thường thường' },
      { word: 'beige', ipa: '/beɪʒ/', vi: 'bây-gi', meaning: 'màu be' }
    ]
  },
  // Row 3: Nasals, h, Liquids, Glides (8)
  {
    id: 'ipa_m',
    symbol: '/m/',
    category: 'consonant',
    subType: 'Âm mũi (Nasal)',
    voicing: 'voiced',
    viApprox: 'Mím 2 môi để hơi thoát qua mũi ("m")',
    mouthShape: 'Khép nhẹ 2 môi, ngân vang lên khoang mũi ("ưm..."), nhớ khép môi ở âm cuối!',
    spellings: 'm, mm, mb (climb)',
    viMistake: 'Quên khép 2 môi khi /m/ đứng cuối từ ("time", "ice cream", "home").',
    sampleWord: { word: 'moon', ipa: '/muːn/', vi: 'mun', meaning: 'mặt trăng' },
    minimalPair: { pairA: 'came /keɪm/', pairB: 'cane /keɪn/', note: 'm khép môi vs n chạm lợi' },
    examples: [
      { word: 'monkey', ipa: '/ˈmʌŋ.ki/', vi: 'măng-ki', meaning: 'con khỉ' },
      { word: 'milk', ipa: '/mɪlk/', vi: 'miuk', meaning: 'sữa' },
      { word: 'home', ipa: '/həʊm/', vi: 'hâu-m', meaning: 'ngôi nhà' }
    ]
  },
  {
    id: 'ipa_n',
    symbol: '/n/',
    category: 'consonant',
    subType: 'Âm mũi (Nasal)',
    voicing: 'voiced',
    viApprox: 'Đặt đầu lưỡi lên lợi trên, ngân nhẹ qua mũi ("n")',
    mouthShape: 'Đầu lưỡi áp chặt gờ lợi sau răng trên, cho hơi đi qua mũi (mở miệng hơn /m/).',
    spellings: 'n, nn, kn (know)',
    viMistake: 'Bỏ quên âm /n/ cuối ("sun", "rain", "green") hoặc đọc nhầm /l/-/n/.',
    sampleWord: { word: 'nose', ipa: '/nəʊz/', vi: 'nâu-z', meaning: 'cái mũi' },
    minimalPair: { pairA: 'night /naɪt/', pairB: 'light /laɪt/', note: 'n mũi vs l bên lưỡi' },
    examples: [
      { word: 'nest', ipa: '/nest/', vi: 'nét-x-t', meaning: 'tổ chim' },
      { word: 'rain', ipa: '/reɪn/', vi: 'rên-n', meaning: 'cơn mưa' },
      { word: 'penguin', ipa: '/ˈpeŋ.ɡwɪn/', vi: 'peng-guin', meaning: 'chim cánh cụt' }
    ]
  },
  {
    id: 'ipa_ng',
    symbol: '/ŋ/',
    category: 'consonant',
    subType: 'Âm mũi cuống (Nasal)',
    voicing: 'voiced',
    viApprox: 'Giống âm "ng" cuối từ (king, song) nhưng gọn, không hở môi',
    mouthShape: 'Nâng cuống lưỡi áp vòm mềm, không tách lưỡi ra ngay thành "gờ" trừ khi từ có 2 âm tiết (finger).',
    spellings: 'ng, n (trước k/c: think /θɪŋk/)',
    viMistake: 'Không ngân nhẹ mũi ở "-ing" hoặc thêm thừa chữ "kờ" mạnh quá.',
    sampleWord: { word: 'king', ipa: '/kɪŋ/', vi: 'khing', meaning: 'nhà vua' },
    minimalPair: { pairA: 'sing /sɪŋ/', pairB: 'sin /sɪn/', note: 'ng cuống vs n đầu lưỡi' },
    examples: [
      { word: 'ring', ipa: '/rɪŋ/', vi: 'ring', meaning: 'chiếc nhẫn' },
      { word: 'wing', ipa: '/wɪŋ/', vi: 'uing', meaning: 'đôi cánh' },
      { word: 'pink', ipa: '/pɪŋk/', vi: 'phing-k', meaning: 'màu hồng' }
    ]
  },
  {
    id: 'ipa_h',
    symbol: '/h/',
    category: 'consonant',
    subType: 'Âm xát họng (Fricative)',
    voicing: 'unvoiced',
    viApprox: 'Thở hắt hơi nhẹ từ cổ họng (Vô thanh, nhẹ hơn "h" Việt nhiều)',
    mouthShape: 'Miệng mở sẵn cho nguyên âm đứng sau, chỉ đẩy một luồng khí êm từ cổ (hơi ấm hà kính).',
    spellings: 'h, wh (who /huː/) — câm ở hour/honest',
    viMistake: 'Hay gồng cổ đọc "hờ" quá nặng hoặc đọc nhầm chữ "h" câm.',
    sampleWord: { word: 'hat', ipa: '/hæt/', vi: 'hét', meaning: 'cái mũ' },
    minimalPair: { pairA: 'hat /hæt/', pairB: 'at /æt/', note: 'có hơi h vs không hơi' },
    examples: [
      { word: 'horse', ipa: '/hɔːrs/', vi: 'hoọc-x', meaning: 'con ngựa' },
      { word: 'house', ipa: '/haʊs/', vi: 'hao-x', meaning: 'ngôi nhà' },
      { word: 'happy', ipa: '/ˈhæp.i/', vi: 'háp-pi', meaning: 'vui vẻ' }
    ]
  },
  {
    id: 'ipa_l',
    symbol: '/l/',
    category: 'consonant',
    subType: 'Âm bên lưỡi (Liquid)',
    voicing: 'voiced',
    viApprox: 'Đầu lưỡi chạm lợi ("l" sáng đầu từ; "ồ" uốn lưỡi cuối từ như "ball")',
    mouthShape: 'Đầu từ (/l/ sáng): uốn đầu lưỡi chạm lợi. Cuối từ (/l/ tối trong "apple, school"): giữ lưỡi chạm lợi và ngân "ồ".',
    spellings: 'l, ll',
    viMistake: 'Thường bỏ mất âm /l/ tối ở cuối các từ "school", "ball", "smile"!',
    sampleWord: { word: 'lion', ipa: '/ˈlaɪ.ən/', vi: 'lai-ần', meaning: 'sư tử' },
    minimalPair: { pairA: 'light /laɪt/', pairB: 'right /raɪt/', note: 'l chạm lợi vs r cuộn lưỡi' },
    examples: [
      { word: 'leaf', ipa: '/liːf/', vi: 'li-ph', meaning: 'chiếc lá' },
      { word: 'ball', ipa: '/bɔːl/', vi: 'bo-ồ (lưỡi chạm lợi)', meaning: 'quả bóng' },
      { word: 'school', ipa: '/skuːl/', vi: 's-cu-ồ', meaning: 'trường học' }
    ]
  },
  {
    id: 'ipa_r',
    symbol: '/r/',
    category: 'consonant',
    subType: 'Âm lỏng cuộn lưỡi',
    voicing: 'voiced',
    viApprox: 'Hơi chu môi, cuộn đầu lưỡi vào trong NHƯNG KHÔNG chạm nóc miệng (khác hẳn "r" rung Việt!)',
    mouthShape: 'Chú ý: đầu lưỡi KHÔNG rung và KHÔNG chạm bất kỳ đâu, môi hơi chúm nhẹ rồi mở ra nguyên âm.',
    spellings: 'r, rr, wr (write)',
    viMistake: 'Đọc rung "r-r-r" bằng đầu lưỡi như tiếng Việt.',
    sampleWord: { word: 'red', ipa: '/red/', vi: 'rét (uốn lưỡi)', meaning: 'màu đỏ' },
    minimalPair: { pairA: 'read /riːd/', pairB: 'lead /liːd/', note: 'r không chạm vs l chạm lợi' },
    examples: [
      { word: 'rabbit', ipa: '/ˈræb.ɪt/', vi: 'ré-bịt', meaning: 'con thỏ' },
      { word: 'robot', ipa: '/ˈrəʊ.bɒt/', vi: 'râu-bót', meaning: 'rô-bốt' },
      { word: 'carrot', ipa: '/ˈkær.ət/', vi: 'khe-rợt', meaning: 'cà rốt' }
    ]
  },
  {
    id: 'ipa_w',
    symbol: '/w/',
    category: 'consonant',
    subType: 'Bán nguyên âm (Glide)',
    voicing: 'voiced',
    viApprox: 'Chu môi tròn như âm "u" rồi bật nhanh sang nguyên âm ("qu/u")',
    mouthShape: 'Chu thật tròn hai môi giống như sắp nói /uː/ rồi bật mở nhanh ra nguyên âm sau.',
    spellings: 'w, wh (what/whale), qu (/kw/)',
    viMistake: 'Đọc thành "guờ" hoặc bẹt môi như "vờ" ("water" không đọc "voa-tờ").',
    sampleWord: { word: 'water', ipa: '/ˈwɔː.tər/', vi: 'uoa-tờ (chu môi)', meaning: 'nước' },
    minimalPair: { pairA: 'wet /wet/', pairB: 'vet /vet/', note: 'w chu môi vs v cắn môi' },
    examples: [
      { word: 'whale', ipa: '/weɪl/', vi: 'uây-ồ', meaning: 'cá voi' },
      { word: 'window', ipa: '/ˈwɪn.dəʊ/', vi: 'uin-đâu', meaning: 'cửa sổ' },
      { word: 'queen', ipa: '/kwiːn/', vi: 'khuyn', meaning: 'nữ hoàng' }
    ]
  },
  {
    id: 'ipa_j',
    symbol: '/j/',
    category: 'consonant',
    subType: 'Bán nguyên âm (Glide)',
    voicing: 'voiced',
    viApprox: 'Đọc lướt như chữ "d/i" ("yêu" trong tiếng Việt — KHÔNG đọc "gi" hay "dờ"!)',
    mouthShape: 'Nâng giữa lưỡi lên gần vòm cứng (giống vị trí /iː/) rồi lướt nhanh sang nguyên âm sau.',
    spellings: 'y (yes/yellow), u (/juː/: music/cute)',
    viMistake: 'Thấy ký hiệu /j/ lại đọc nhầm thành chữ "J" (/dʒ/) hoặc đọc thành "giờ"!',
    sampleWord: { word: 'yellow', ipa: '/ˈjel.əʊ/', vi: 'dê-lâu / iê-lâu', meaning: 'màu vàng' },
    minimalPair: { pairA: 'yet /jet/', pairB: 'jet /dʒet/', note: 'j lướt êm vs dʒ bật' },
    examples: [
      { word: 'yes', ipa: '/jes/', vi: 'iét-x', meaning: 'vâng, có' },
      { word: 'yo-yo', ipa: '/ˈjəʊ.jəʊ/', vi: 'iâu-iâu', meaning: 'con quay yo-yo' },
      { word: 'unicorn', ipa: '/ˈjuː.nɪ.kɔːrn/', vi: 'iu-ni-kho-n', meaning: 'kỳ lân' }
    ]
  }
];

export const ALL_ENGLISH_IPA_SOUNDS = [
  ...ENGLISH_MONOPHTHONGS,
  ...ENGLISH_DIPHTHONGS,
  ...ENGLISH_CONSONANTS
];

export const ENGLISH_SUFFIX_RULES = [
  {
    id: 'es_rules',
    title: '3 Cách Đọc Đuôi Danh Từ Số Nhiều & Động Từ (-s / -es)',
    cases: [
      {
        sound: '/s/',
        badge: 'Vô thanh',
        rule: 'Khi từ tận cùng là các âm vô thanh bật/xát: /p/, /t/, /k/, /f/, /θ/',
        mnemonic: 'Thần chú dễ nhớ: "Thời Phong Kiến Phương Tây" (th, p, k, f, t)',
        examples: ['cats /kæts/', 'books /bʊks/', 'cups /kʌps/', 'laughs /lɑːfs/']
      },
      {
        sound: '/ɪz/',
        badge: 'Âm xì',
        rule: 'Khi từ tận cùng là âm gió/xì: /s/, /z/, /ʃ/, /ʒ/, /tʃ/, /dʒ/ (chữ s, ss, ch, sh, x, ge, ce)',
        mnemonic: 'Thần chú: "Sóng Gió Chẳng Sợ Xưa Giờ" — thêm 1 âm tiết "-iz"',
        examples: ['buses /ˈbʌs.ɪz/', 'boxes /ˈbɒk.sɪz/', 'watches /ˈwɒtʃ.ɪz/', 'oranges /ˈɒr.ɪn.dʒɪz/']
      },
      {
        sound: '/z/',
        badge: 'Hữu thanh',
        rule: 'Với TẤT CẢ các âm hữu thanh & nguyên âm còn lại (/b, d, g, v, m, n, l, r.../)',
        mnemonic: 'Hầu hết các từ kết thúc bằng nguyên âm hoặc phụ âm rung cổ',
        examples: ['dogs /dɒɡz/', 'bees /biːz/', 'pens /penz/', 'cars /kɑːrz/']
      }
    ]
  },
  {
    id: 'ed_rules',
    title: '3 Cách Đọc Đuôi Quá Khứ (-ed)',
    cases: [
      {
        sound: '/ɪd/',
        badge: 'Tận cùng t / d',
        rule: 'Khi động từ tận cùng bằng âm /t/ hoặc /d/ (chữ t, d, te, de)',
        mnemonic: 'Thần chú: "Tiền Đô" (t, d) → tách thành âm tiết "-id"',
        examples: ['wanted /ˈwɒn.tɪd/', 'needed /ˈniː.dɪd/', 'painted /ˈpeɪn.tɪd/']
      },
      {
        sound: '/t/',
        badge: 'Âm vô thanh',
        rule: 'Sau các phụ âm vô thanh: /p/, /k/, /f/, /s/, /ʃ/, /tʃ/, /θ/',
        mnemonic: 'Thần chú: "Khi Sang Sông Phải Chờ Thu Phí" (k, s, sh, f, ch, th, p)',
        examples: ['cooked /kʊkt/', 'washed /wɒʃt/', 'laughed /lɑːft/', 'watched /wɒtʃt/']
      },
      {
        sound: '/d/',
        badge: 'Âm hữu thanh',
        rule: 'Sau các nguyên âm và phụ âm hữu thanh còn lại',
        mnemonic: 'Rung cổ họng nối nhẹ sang "-d"',
        examples: ['played /pleɪd/', 'loved /lʌvd/', 'cleaned /kliːnd/', 'studied /ˈstʌd.id/']
      }
    ]
  },
  {
    id: 'ed_adj_exceptions',
    title: 'Nhóm Tính Từ Bất Quy Tắc -ed (/ɪd/) & Đuôi -s Biến Âm',
    cases: [
      {
        sound: '/ɪd/',
        badge: 'Ngoại lệ tính từ',
        rule: '12 tính từ luôn đọc đuôi -ed là /ɪd/ bất chấp phụ âm phía trước',
        mnemonic: 'Phân biệt: learned (động từ) /lɜːnd/ vs learned (tính từ uyên bác) /ˈlɜːnɪd/',
        examples: ['naked /ˈneɪ.kɪd/', 'wicked /ˈwɪk.ɪd/', 'beloved /bɪˈlʌv.ɪd/', 'sacred /ˈseɪ.krɪd/', 'aged /ˈeɪ.dʒɪd/', 'crooked /ˈkrʊk.ɪd/']
      },
      {
        sound: '/ˈhaʊ.zɪz/',
        badge: 'Biến âm -s',
        rule: 'Số ít "house" là /haʊs/ (/s/), nhưng số nhiều "houses" biến thành /z/ + /ɪz/',
        mnemonic: 'Luôn kiểm tra IPA sau khi biến âm chứ không chỉ nhìn chữ cái!',
        examples: ['house /haʊs/ → houses /ˈhaʊ.zɪz/', 'bath /bɑːθ/ → baths /bɑːðz/', 'stomachs /ˈstʌm.əks/ (/s/)']
      }
    ]
  }
];

export const ENGLISH_MINIMAL_PAIRS_LAB = [
  { a: { word: 'sheep', ipa: '/ʃiːp/', meaning: 'con cừu' }, b: { word: 'ship', ipa: '/ʃɪp/', meaning: 'con tàu' }, focus: 'iː (dài) vs ɪ (ngắn)' },
  { a: { word: 'bad', ipa: '/bæd/', meaning: 'xấu, tệ' }, b: { word: 'bed', ipa: '/bed/', meaning: 'cái giường' }, focus: 'æ (e bẹt) vs e (e gọn)' },
  { a: { word: 'think', ipa: '/θɪŋk/', meaning: 'suy nghĩ' }, b: { word: 'sink', ipa: '/sɪŋk/', meaning: 'bồn rửa' }, focus: 'θ (kẹp lưỡi) vs s' },
  { a: { word: 'they', ipa: '/ðeɪ/', meaning: 'họ' }, b: { word: 'day', ipa: '/deɪ/', meaning: 'ngày' }, focus: 'ð (răng-rung) vs d (lợi)' },
  { a: { word: 'she', ipa: '/ʃiː/', meaning: 'cô ấy' }, b: { word: 'sea', ipa: '/siː/', meaning: 'biển cả' }, focus: 'ʃ (chu môi) vs s (cười)' },
  { a: { word: 'pig', ipa: '/pɪɡ/', meaning: 'con lợn' }, b: { word: 'big', ipa: '/bɪɡ/', meaning: 'to lớn' }, focus: 'p (bật hơi) vs b (rung)' },
  { a: { word: 'pool', ipa: '/puːl/', meaning: 'hồ bơi' }, b: { word: 'pull', ipa: '/pʊl/', meaning: 'kéo' }, focus: 'uː (dài) vs ʊ (ngắn)' },
  { a: { word: 'light', ipa: '/laɪt/', meaning: 'ánh sáng' }, b: { word: 'right', ipa: '/raɪt/', meaning: 'bên phải / đúng' }, focus: 'l (chạm lợi) vs r (cuộn)' },
  { a: { word: 'wet', ipa: '/wet/', meaning: 'ẩm ướt' }, b: { word: 'vet', ipa: '/vet/', meaning: 'bác sĩ thú y' }, focus: 'w (chu môi) vs v (răng-môi)' },
  { a: { word: 'cheap', ipa: '/tʃiːp/', meaning: 'rẻ' }, b: { word: 'sheep', ipa: '/ʃiːp/', meaning: 'con cừu' }, focus: 'tʃ (bật tắc-xát) vs ʃ (xát)' },
  { a: { word: 'jeep', ipa: '/dʒiːp/', meaning: 'xe jeep' }, b: { word: 'cheap', ipa: '/tʃiːp/', meaning: 'rẻ' }, focus: 'dʒ (hữu thanh) vs tʃ (vô thanh)' },
  { a: { word: 'fan', ipa: '/fæn/', meaning: 'quạt / người hâm mộ' }, b: { word: 'pan', ipa: '/pæn/', meaning: 'cái chảo' }, focus: 'f (răng-môi) vs p (2 môi)' },
  { a: { word: 'zip', ipa: '/zɪp/', meaning: 'khóa kéo' }, b: { word: 'sip', ipa: '/sɪp/', meaning: 'nhấp ngụm' }, focus: 'z (rung) vs s (không rung)' },
  { a: { word: 'cup', ipa: '/kʌp/', meaning: 'cái cốc' }, b: { word: 'cap', ipa: '/kæp/', meaning: 'mũ lưỡi trai' }, focus: 'ʌ (a ngắn) vs æ (e bẹt)' },
  { a: { word: 'heart', ipa: '/hɑːt/', meaning: 'trái tim' }, b: { word: 'hut', ipa: '/hʌt/', meaning: 'túp lều' }, focus: 'ɑː (a dài mở) vs ʌ (a ngắn)' },
  { a: { word: 'work', ipa: '/wɜːk/', meaning: 'làm việc' }, b: { word: 'walk', ipa: '/wɔːk/', meaning: 'đi bộ' }, focus: 'ɜː (ơ dài) vs ɔː (o dài)' },
  { a: { word: 'win', ipa: '/wɪn/', meaning: 'chiến thắng' }, b: { word: 'wing', ipa: '/wɪŋ/', meaning: 'đôi cánh' }, focus: 'n (đầu lưỡi) vs ŋ (cuống mũi)' },
  { a: { word: 'hear', ipa: '/hɪər/', meaning: 'nghe thấy' }, b: { word: 'hair', ipa: '/heər/', meaning: 'mái tóc' }, focus: 'ɪə (i-ơ) vs eə (e-ơ)' }
];

// ═══════════════════════════════════════════════════════════════════════════════
// PHẦN 2: BẢNG PHIÊN ÂM TIẾNG TRUNG — 21 THANH MẪU × 36 VẬN MẪU + BIẾN ĐIỆU
// ═══════════════════════════════════════════════════════════════════════════════

export const PINYIN_INITIAL_GROUPS = [
  { id: 'all', label: 'Tất Cả (21+2)' },
  { id: 'labial', label: '1. Âm Môi (b p m f)' },
  { id: 'alveolar', label: '2. Đầu Lưỡi (d t n l)' },
  { id: 'velar', label: '3. Cuống Lưỡi (g k h)' },
  { id: 'palatal', label: '4. Mặt Lưỡi (j q x)' },
  { id: 'dental', label: '5. Âm Răng (z c s)' },
  { id: 'retroflex', label: '6. Cong Lưỡi (zh ch sh r)' }
];

export const PINYIN_INITIALS_LIST = [
  // 1. Labials
  { id: 'b', initial: 'b', readSample: 'bō', group: 'labial', aspirated: false, viApprox: 'Đọc như "p/b" không bật hơi', mouthShape: 'Mím 2 môi rồi mở nhẹ, KHÔNG đẩy luồng gió ra ngoài (giấy trước miệng không bay).', tip: 'Nghe giữa chữ B và P tiếng Việt, không phải B nặng.', exampleHanzi: '爸爸', examplePinyin: 'bàba', exampleVi: 'pa-pa', exampleMeaning: 'bố' },
  { id: 'p', initial: 'p', readSample: 'pō', group: 'labial', aspirated: true,  viApprox: 'Đọc như "ph" BẬT HƠI mạnh', mouthShape: 'Mím chặt 2 môi, nén hơi bên trong rồi bật luồng gió mạnh ra ngoài.', tip: 'Đặt tờ giấy trước miệng: đọc "p" tờ giấy phải bay phấp phới!', exampleHanzi: '朋友', examplePinyin: 'péngyou', exampleVi: 'phấng-yẩu', exampleMeaning: 'bạn bè' },
  { id: 'm', initial: 'm', readSample: 'mō', group: 'labial', aspirated: false, viApprox: 'Giống "m" Tiếng Việt', mouthShape: 'Khép nhẹ hai môi, đẩy âm rung qua khoang mũi.', tip: 'Rất dễ đọc cho người Việt.', exampleHanzi: '妈妈', examplePinyin: 'māma', exampleVi: 'ma-ma', exampleMeaning: 'mẹ' },
  { id: 'f', initial: 'f', readSample: 'fō', group: 'labial', aspirated: false, viApprox: 'Giống "ph" (răng trên chạm môi dưới)', mouthShape: 'Răng hàm trên cắn hờ môi dưới, thổi hơi êm ra ngoài.', tip: 'Khác âm "p": chỉ xì hơi qua khe răng-môi chứ không mím chặt 2 môi.', exampleHanzi: '飞机', examplePinyin: 'fēijī', exampleVi: 'phây-chi', exampleMeaning: 'máy bay' },
  // 2. Alveolars
  { id: 'd', initial: 'd', readSample: 'dē', group: 'alveolar', aspirated: false, viApprox: 'Đọc như "t" không bật hơi', mouthShape: 'Đầu lưỡi chạm nướu sau răng trên rồi thả nhẹ, không bật luồng khí.', tip: 'Chú ý: Pinyin viết "d" nhưng phát âm gần chữ "T" Tiếng Việt (tốt/ta), KHÔNG đọc thành Đ!', exampleHanzi: '大', examplePinyin: 'dà', exampleVi: 'tạ', exampleMeaning: 'to lớn' },
  { id: 't', initial: 't', readSample: 'tē', group: 'alveolar', aspirated: true,  viApprox: 'Đọc như "th" BẬT HƠI mạnh', mouthShape: 'Đầu lưỡi chạm lợi sau răng trên rồi bật hơi mạnh ra ngoài.', tip: 'Giống "th" Tiếng Việt (thỏ, thư) có luồng gió mạnh.', exampleHanzi: '他', examplePinyin: 'tā', exampleVi: 'tha', exampleMeaning: 'anh ấy' },
  { id: 'n', initial: 'n', readSample: 'nē', group: 'alveolar', aspirated: false, viApprox: 'Giống "n" Tiếng Việt', mouthShape: 'Đầu lưỡi áp lợi trên, đẩy hơi thoát qua khoang mũi.', tip: 'Phát âm tròn gọn như "n" Việt.', exampleHanzi: '你', examplePinyin: 'nǐ', exampleVi: 'nỉ', exampleMeaning: 'bạn' },
  { id: 'l', initial: 'l', readSample: 'lē', group: 'alveolar', aspirated: false, viApprox: 'Giống "l" Tiếng Việt', mouthShape: 'Đầu lưỡi chạm lợi trên, luồng hơi đi ra hai bên mép lưỡi.', tip: 'Phân biệt rõ n/l với người miền Bắc.', exampleHanzi: '老师', examplePinyin: 'lǎoshī', exampleVi: 'lảo-sư', exampleMeaning: 'thầy/cô giáo' },
  // 3. Velars
  { id: 'g', initial: 'g', readSample: 'gē', group: 'velar', aspirated: false, viApprox: 'Đọc như "c/k" không bật hơi', mouthShape: 'Cuống lưỡi chạm vòm họng mềm rồi thả tự nhiên, không bật gió.', tip: 'Không đọc thành G (gà) mà đọc như C/K (ca/cá)! Ví dụ 哥 gē đọc gần "cưa".', exampleHanzi: '哥哥', examplePinyin: 'gēge', exampleVi: 'cưa-cưa', exampleMeaning: 'anh trai' },
  { id: 'k', initial: 'k', readSample: 'kē', group: 'velar', aspirated: true,  viApprox: 'Đọc như "kh" BẬT HƠI từ họng', mouthShape: 'Cuống lưỡi ép vòm mềm nén hơi rồi bật mạnh thành âm khật gió.', tip: 'Giống chữ KH Tiếng Việt nhưng đẩy gió mạnh hơn.', exampleHanzi: '咖啡', examplePinyin: 'kāfēi', exampleVi: 'kha-phây', exampleMeaning: 'cà phê' },
  { id: 'h', initial: 'h', readSample: 'hē', group: 'velar', aspirated: false, viApprox: 'Giữa "h" và "kh" nhẹ từ họng', mouthShape: 'Nâng nhẹ cuống lưỡi tạo ma sát êm ở cổ họng (nặng hơn "h" Việt một chút).', tip: 'Nghe như hơi khà nhẹ từ sâu trong họng.', exampleHanzi: '好', examplePinyin: 'hǎo', exampleVi: 'hảo', exampleMeaning: 'tốt, khỏe' },
  // 4. Palatals
  { id: 'j', initial: 'j', readSample: 'jī', group: 'palatal', aspirated: false, viApprox: 'Đọc như "ch" nhẹ không bật hơi (cười mỉm)', mouthShape: 'Đầu lưỡi hạ chạm mặt trong răng dưới, mặt lưỡi ép lên vòm cứng rồi thoát nhẹ.', tip: 'KHÔNG cong lưỡi! Mặt lưỡi sát vòm miệng, khẩu hình như mỉm cười nhẹ. +ü viết mất dấu chấm.', exampleHanzi: '家', examplePinyin: 'jiā', exampleVi: 'chia', exampleMeaning: 'gia đình, nhà' },
  { id: 'q', initial: 'q', readSample: 'qī', group: 'palatal', aspirated: true,  viApprox: 'Đọc như "ch" BẬT HƠI mạnh (cười mỉm)', mouthShape: 'Giống vị trí lưỡi của "j" nhưng đẩy luồng gió xì sắc qua khe vòm miệng.', tip: 'Cặp đôi với "j": "j" không hơi, "q" thổi luồng gió sắc!', exampleHanzi: '七', examplePinyin: 'qī', exampleVi: 'chi (gió)', exampleMeaning: 'số 7' },
  { id: 'x', initial: 'x', readSample: 'xī', group: 'palatal', aspirated: false, viApprox: 'Đọc như "x" nhẹ hơi (mặt lưỡi)', mouthShape: 'Đầu lưỡi chạm răng dưới, mặt lưỡi gần vòm cứng thổi hơi êm "xì".', tip: 'Nhẹ và thanh hơn "sh" rất nhiều, miệng hơi dẹt.', exampleHanzi: '谢谢', examplePinyin: 'xièxie', exampleVi: 'xiê-xiê', exampleMeaning: 'cảm ơn' },
  // 5. Dental Sibilants
  { id: 'z', initial: 'z', readSample: 'zī', group: 'dental', aspirated: false, viApprox: 'Đọc như "ch/tr" nhẹ + "ư" (cắn răng thẳng lưỡi)', mouthShape: 'Đầu lưỡi thẳng chạm mặt sau răng cửa trên, KHÔNG uốn lưỡi, không bật hơi.', tip: 'Khi đi với "-i" (zi) đọc là "chư/trư" chứ KHÔNG phải "zi" tiếng Anh!', exampleHanzi: '早', examplePinyin: 'zǎo', exampleVi: 'chảo', exampleMeaning: 'buổi sáng sớm' },
  { id: 'c', initial: 'c', readSample: 'cī', group: 'dental', aspirated: true,  viApprox: 'Bật hơi "t-x" sắc (BẮT BUỘC BẬT GIÓ)', mouthShape: 'Đầu lưỡi chạm chân răng cửa trên rồi bật luồng gió xì mạnh qua kẽ răng.', tip: 'Tưởng tượng chữ T + X bật liền mạch (như tiếng "t-xư" khi xua đuổi)!', exampleHanzi: '菜', examplePinyin: 'cài', exampleVi: 'xại (bật t-x)', exampleMeaning: 'món ăn / rau' },
  { id: 's', initial: 's', readSample: 'sī', group: 'dental', aspirated: false, viApprox: 'Đọc như "x" sắc đầu lưỡi thẳng', mouthShape: 'Đầu lưỡi sát khe răng cửa trên, thổi luồng gió thẳng nhẹ (khép lưỡi).', tip: '"sān" đọc gần "xan", riêng "sī" / "sì" đọc gần "xư" / "xự"!', exampleHanzi: '三', examplePinyin: 'sān', exampleVi: 'xan', exampleMeaning: 'số 3' },
  // 6. Retroflexes
  { id: 'zh', initial: 'zh', readSample: 'zhī', group: 'retroflex', aspirated: false, viApprox: 'Cong đầu lưỡi đọc như "tr" không bật hơi', mouthShape: 'Uốn cong đầu lưỡi lên sát phần vòm cứng phía sau lợi trên, đẩy âm chắc gọn.', tip: 'Nhớ công thức Vàng: uốn lưỡi lên trời và phát như "TR" miền Bắc/Trung!', exampleHanzi: '中国', examplePinyin: 'Zhōngguó', exampleVi: 'Trung-cúa', exampleMeaning: 'Trung Quốc' },
  { id: 'ch', initial: 'ch', readSample: 'chī', group: 'retroflex', aspirated: true,  viApprox: 'Cong đầu lưỡi đọc như "ch/tr" BẬT HƠI MẠNH', mouthShape: 'Lưỡi cuộn lên như "zh" nhưng đẩy luồng hơi thật dày mạnh ra ngoài.', tip: 'Ăn cơm "chī fàn" phải uốn lưỡi và phì hơi mạnh!', exampleHanzi: '吃', examplePinyin: 'chī', exampleVi: 'chư (cong, gió)', exampleMeaning: 'ăn' },
  { id: 'sh', initial: 'sh', readSample: 'shī', group: 'retroflex', aspirated: false, viApprox: 'Cong đầu lưỡi đọc như "s" nặng uốn lưỡi', mouthShape: 'Cong đầu lưỡi lên vòm cứng rồi xì hơi êm ấm như "sh" Tiếng Anh.', tip: 'Phân biệt với "x": "sh" lưỡi cong ấm ("shū" sách), "x" lưỡi phẳng thanh ("xiè").', exampleHanzi: '书', examplePinyin: 'shū', exampleVi: 'su (uốn lưỡi)', exampleMeaning: 'quyển sách' },
  { id: 'r', initial: 'r', readSample: 'rī', group: 'retroflex', aspirated: false, viApprox: 'Cong đầu lưỡi đọc như "r" nhẹ không rung', mouthShape: 'Vị trí lưỡi cuộn lên giống hệt "sh" nhưng rung thanh quản nhẹ (không rung lạch cạch).', tip: 'Rì (mặt trời) đọc "rự", Rén (người) đọc "rấn".', exampleHanzi: '人', examplePinyin: 'rén', exampleVi: 'rấn', exampleMeaning: 'con người' },
  // 7. Semi-vowels (y, w)
  { id: 'y', initial: 'y', readSample: 'yī', group: 'palatal', aspirated: false, viApprox: 'Bán âm "i/y" mở đầu âm tiết (i→yi, ü→yu)', mouthShape: 'Thực chất là ký hiệu thay cho âm "i" hoặc "ü" khi đứng đầu một từ không có phụ âm.', tip: 'Với vận mẫu nhóm ü (yu, yue, yuan, yun), dấu 2 chấm được lược bỏ nhưng vẫn chu môi đọc "uy"!', exampleHanzi: '鱼', examplePinyin: 'yú', exampleVi: 'úy', exampleMeaning: 'con cá' },
  { id: 'w', initial: 'w', readSample: 'wū', group: 'labial', aspirated: false, viApprox: 'Bán âm "u/w" mở đầu âm tiết (u→wu)', mouthShape: 'Chu môi tròn như âm "u" trước khi chuyển sang nguyên âm sau (wǒ -> uổ).', tip: 'Thay thế chữ "u" đứng đầu âm tiết (ua→wa, uan→wan).', exampleHanzi: '我', examplePinyin: 'wǒ', exampleVi: 'uổ', exampleMeaning: 'tôi' }
];

export const PINYIN_FINALS_LIST = [
  // 6 Simple Finals
  { id: 'a',   final: 'a',   group: 'Đơn', standalone: 'a',   viApprox: 'a mở rộng miệng',       mouthShape: 'Mở rộng tự nhiên, lưỡi hạ thấp.', sampleHanzi: '马', samplePinyin: 'mǎ', sampleMeaning: 'con ngựa' },
  { id: 'o',   final: 'o',   group: 'Đơn', standalone: 'o',   viApprox: 'ua / ô nhẹ (sau b p m f w)', mouthShape: 'Môi chu tròn hơi khép, kết hợp glide nhẹ.', sampleHanzi: '我', samplePinyin: 'wǒ', sampleMeaning: 'tôi' },
  { id: 'e',   final: 'e',   group: 'Đơn', standalone: 'e',   viApprox: 'ơ / ưa (dùng cuống lưỡi)', mouthShape: 'Kéo nhẹ khóe môi, cuống lưỡi lùi sau đọc "ưa/ơ".', sampleHanzi: '喝', samplePinyin: 'hē', sampleMeaning: 'uống' },
  { id: 'i',   final: 'i',   group: 'Đơn', standalone: 'yi',  viApprox: '"i" (nhưng thành "ư" sau z/c/s/zh/ch/sh/r!)', mouthShape: 'Khóe miệng cười cho "i"; riêng sau 7 âm răng/cong lưỡi giữ nguyên vị trí lưỡi đọc thành "ư".', sampleHanzi: '吃', samplePinyin: 'chī', sampleMeaning: 'ăn' },
  { id: 'u',   final: 'u',   group: 'Đơn', standalone: 'wu',  viApprox: 'u tròn môi',             mouthShape: 'Chu tròn môi nhỏ ra trước, kéo dài vừa.', sampleHanzi: '书', samplePinyin: 'shū', sampleMeaning: 'sách' },
  { id: 'v',   final: 'ü',   group: 'Đơn', standalone: 'yu',  viApprox: 'uy tròn môi (giữ môi "u", lưỡi nói "i")', mouthShape: 'Quan trọng: Môi giữ tròn chữ U nhưng đầu lưỡi nâng lên nói âm I!', sampleHanzi: '女', samplePinyin: 'nǚ', sampleMeaning: 'nữ giới' },

  // 13 Compound Finals
  { id: 'ai',  final: 'ai',  group: 'Kép', standalone: 'ai',  viApprox: 'ai',     mouthShape: 'Từ "a" rộng khép dần sang "i".', sampleHanzi: '爱', samplePinyin: 'ài', sampleMeaning: 'yêu' },
  { id: 'ei',  final: 'ei',  group: 'Kép', standalone: 'ei',  viApprox: 'ây',     mouthShape: 'Từ "ê" lướt sang "i" nhanh.', sampleHanzi: '水', samplePinyin: 'shuǐ', sampleMeaning: 'nước' },
  { id: 'ao',  final: 'ao',  group: 'Kép', standalone: 'ao',  viApprox: 'ao',     mouthShape: 'Từ "a" tròn dần sang "o/u".', sampleHanzi: '猫', samplePinyin: 'māo', sampleMeaning: 'con mèo' },
  { id: 'ou',  final: 'ou',  group: 'Kép', standalone: 'ou',  viApprox: 'âu',     mouthShape: 'Từ "ơ/ô" khép sang "u".', sampleHanzi: '狗', samplePinyin: 'gǒu', sampleMeaning: 'con chó' },
  { id: 'ia',  final: 'ia',  group: 'Kép', standalone: 'ya',  viApprox: 'i-a (ia)', mouthShape: 'Lướt nhanh âm "i" sang "a".', sampleHanzi: '家', samplePinyin: 'jiā', sampleMeaning: 'nhà' },
  { id: 'ie',  final: 'ie',  group: 'Kép', standalone: 'ye',  viApprox: 'i-ê (iê)', mouthShape: 'Từ "i" lướt nhẹ sang "ê" mở.', sampleHanzi: '谢谢', samplePinyin: 'xièxie', sampleMeaning: 'cảm ơn' },
  { id: 'ua',  final: 'ua',  group: 'Kép', standalone: 'wa',  viApprox: 'oa (ua)', mouthShape: 'Chu môi từ "u" mở rộng sang "a".', sampleHanzi: '花', samplePinyin: 'huā', sampleMeaning: 'bông hoa' },
  { id: 'uo',  final: 'uo',  group: 'Kép', standalone: 'wo',  viApprox: 'ua (uô)', mouthShape: 'Từ "u" tròn mở nhẹ sang "ô".', sampleHanzi: '中国', samplePinyin: 'Zhōngguó', sampleMeaning: 'Trung Quốc' },
  { id: 've',  final: 'üe',  group: 'Kép', standalone: 'yue', viApprox: 'uê (từ ü)', mouthShape: 'Bắt đầu bằng môi tròn "ü" rồi mở sang "ê".', sampleHanzi: '学', samplePinyin: 'xué', sampleMeaning: 'học' },
  { id: 'iao', final: 'iao', group: 'Kép', standalone: 'yao', viApprox: 'i-eo (iêu)', mouthShape: 'Lướt liên hoàn i → a → o.', sampleHanzi: '小', samplePinyin: 'xiǎo', sampleMeaning: 'nhỏ bé' },
  { id: 'iu',  final: 'iu (iou)', group: 'Kép', standalone: 'you', viApprox: 'i-u (iêu)', mouthShape: 'Sau phụ âm viết tắt thành "-iu" (vd: liù, jiǔ) nhưng vẫn nghe thoảng âm "ô" ở giữa.', sampleHanzi: '九', samplePinyin: 'jiǔ', sampleMeaning: 'số 9' },
  { id: 'uai', final: 'uai', group: 'Kép', standalone: 'wai', viApprox: 'oai', mouthShape: 'Tròn môi u → a → i.', sampleHanzi: '快', samplePinyin: 'kuài', sampleMeaning: 'nhanh' },
  { id: 'ui',  final: 'ui (uei)', group: 'Kép', standalone: 'wei', viApprox: 'uây', mouthShape: 'Sau phụ âm viết tắt thành "-ui" (vd: shuǐ, duì) nhưng đọc là "u-ây"!', sampleHanzi: '对', samplePinyin: 'duì', sampleMeaning: 'đúng rồi' },

  // 16 Nasal Finals (-n & -ng)
  { id: 'an',   final: 'an',   group: 'Mũi trước (-n)', standalone: 'an',   viApprox: 'an (kết lưỡi ở nướu)', mouthShape: 'Âm "a" kết thúc bằng đầu lưỡi chạm lợi.', sampleHanzi: '看', samplePinyin: 'kàn', sampleMeaning: 'nhìn' },
  { id: 'en',   final: 'en',   group: 'Mũi trước (-n)', standalone: 'en',   viApprox: 'ân', mouthShape: 'Âm "ơ" nhẹ chuyển đầu lưỡi lên lợi thành "-n".', sampleHanzi: '门', samplePinyin: 'mén', sampleMeaning: 'cửa' },
  { id: 'in',   final: 'in',   group: 'Mũi trước (-n)', standalone: 'yin',  viApprox: 'in', mouthShape: 'Âm "i" đóng nhanh lên lợi trên.', sampleHanzi: '心', samplePinyin: 'xīn', sampleMeaning: 'trái tim' },
  { id: 'vn',   final: 'ün',   group: 'Mũi trước (-n)', standalone: 'yun',  viApprox: 'uyn', mouthShape: 'Tròn môi "ü" rồi chạm đầu lưỡi đóng "-n".', sampleHanzi: '云', samplePinyin: 'yún', sampleMeaning: 'đám mây' },
  { id: 'ian',  final: 'ian',  group: 'Mũi trước (-n)', standalone: 'yan',  viApprox: 'i-en (không đọc an!)', mouthShape: 'Chú ý: trong "-ian", chữ "a" phát âm gần như "e" ("iên", vd: tiān đọc "thiên"!).', sampleHanzi: '天', samplePinyin: 'tiān', sampleMeaning: 'bầu trời' },
  { id: 'uan',  final: 'uan',  group: 'Mũi trước (-n)', standalone: 'wan',  viApprox: 'oan', mouthShape: 'Từ "u" tròn mở rộng sang "an".', sampleHanzi: '玩', samplePinyin: 'wán', sampleMeaning: 'chơi' },
  { id: 'van',  final: 'üan',  group: 'Mũi trước (-n)', standalone: 'yuan', viApprox: 'uyên (từ ü)', mouthShape: 'Môi tròn "ü" mở sang âm gần "en/an" ("uyên").', sampleHanzi: '远', samplePinyin: 'yuǎn', sampleMeaning: 'xa xôi' },
  { id: 'un',   final: 'un (uen)', group: 'Mũi trước (-n)', standalone: 'wen', viApprox: 'uân', mouthShape: 'Sau phụ âm viết tắt "-un" (chūn, lún) đọc là "u-ân".', sampleHanzi: '春', samplePinyin: 'chūn', sampleMeaning: 'mùa xuân' },

  { id: 'ang',  final: 'ang',  group: 'Mũi sau (-ng)', standalone: 'ang',  viApprox: 'ang (mở, cuống họng)', mouthShape: 'Kéo dài âm "a" rồi nâng cuống lưỡi đóng hơi qua mũi.', sampleHanzi: '帮', samplePinyin: 'bāng', sampleMeaning: 'giúp đỡ' },
  { id: 'eng',  final: 'eng',  group: 'Mũi sau (-ng)', standalone: 'eng',  viApprox: 'âng', mouthShape: 'Âm "ơ" lùi về sau đóng cuống mũi.', sampleHanzi: '风', samplePinyin: 'fēng', sampleMeaning: 'gió' },
  { id: 'ing',  final: 'ing',  group: 'Mũi sau (-ng)', standalone: 'ying', viApprox: 'ing / iêng', mouthShape: 'Âm "i" đóng sâu cuống họng.', sampleHanzi: '星', samplePinyin: 'xīng', sampleMeaning: 'ngôi sao' },
  { id: 'ong',  final: 'ong',  group: 'Mũi sau (-ng)', standalone: 'weng', viApprox: 'ung', mouthShape: 'Chu tròn môi âm "u/ô" ngân sâu qua mũi.', sampleHanzi: '红', samplePinyin: 'hóng', sampleMeaning: 'màu đỏ' },
  { id: 'iang', final: 'iang', group: 'Mũi sau (-ng)', standalone: 'yang', viApprox: 'i-ang (iang)', mouthShape: 'Lướt nhanh "i" sang âm mở "ang".', sampleHanzi: '想', samplePinyin: 'xiǎng', sampleMeaning: 'muốn, nhớ' },
  { id: 'uang', final: 'uang', group: 'Mũi sau (-ng)', standalone: 'wang', viApprox: 'oang', mouthShape: 'Từ "u" mở rộng sang âm "ang".', sampleHanzi: '黄', samplePinyin: 'huáng', sampleMeaning: 'màu vàng' },
  { id: 'ueng', final: 'ueng', group: 'Mũi sau (-ng)', standalone: 'weng', viApprox: 'uâng', mouthShape: 'Chỉ đứng độc lập thành "weng" (ông).', sampleHanzi: '翁', samplePinyin: 'wēng', sampleMeaning: 'ông cụ' },
  { id: 'iong', final: 'iong', group: 'Mũi sau (-ng)', standalone: 'yong', viApprox: 'i-ung', mouthShape: 'Lướt "i" vào âm mũi tròn "ung".', sampleHanzi: '熊猫', samplePinyin: 'xióngmāo', sampleMeaning: 'gấu trúc' },

  // 1 Special Retroflex Final
  { id: 'er',   final: 'er',   group: 'Đặc biệt', standalone: 'er', viApprox: 'ơ + cuộn đầu lưỡi', mouthShape: 'Đứng độc lập đọc "ơr" (chỉ đi làm âm tiết riêng hoặc đuôi Nhi hóa -r).', sampleHanzi: '二', samplePinyin: 'èr', sampleMeaning: 'số 2' }
];

// Official Valid Syllable Table keyed by initial id ('_' = no initial / standalone)
// Covers all standard Hanyu Pinyin combinations across Putonghua phonology!
export const VALID_PINYIN_BY_INITIAL = {
  _:  ['a','o','e','er','ai','ei','ao','ou','an','en','ang','eng'],
  y:  ['i','ia','ie','iao','iu','ian','in','iang','ing','iong','v','ve','van','vn','a','o','e','ao','ou','an','ang','ong'],
  w:  ['u','ua','uo','uai','ui','uan','un','uang','ueng','a','o','ai','ei','an','en','ang','eng'],
  b:  ['a','o','i','u','ai','ei','ao','ie','iao','ian','in','ing','an','en','ang','eng'],
  p:  ['a','o','i','u','ai','ei','ao','ou','ie','iao','ian','in','ing','an','en','ang','eng'],
  m:  ['a','o','e','i','u','ai','ei','ao','ou','ie','iao','iu','ian','in','ing','an','en','ang','eng'],
  f:  ['a','o','u','ei','ou','an','en','ang','eng'],
  d:  ['a','e','i','u','ai','ei','ao','ou','ia','ie','iao','iu','uo','ui','ian','uan','un','ing','an','ang','eng','ong'],
  t:  ['a','e','i','u','ai','ei','ao','ou','ie','iao','uo','ui','ian','uan','un','ing','an','ang','eng','ong'],
  n:  ['a','e','i','u','v','ai','ei','ao','ou','ie','iao','iu','uo','ve','ian','in','uan','iang','ing','an','en','ang','eng','ong'],
  l:  ['a','e','i','u','v','ai','ei','ao','ou','ia','ie','iao','iu','uo','ve','ian','in','uan','un','iang','ing','an','ang','eng','ong'],
  g:  ['a','e','u','ai','ei','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng','ong'],
  k:  ['a','e','u','ai','ei','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng','ong'],
  h:  ['a','e','u','ai','ei','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng','ong'],
  j:  ['i','v','ia','ie','iao','iu','ve','ian','in','van','vn','iang','ing','iong'],
  q:  ['i','v','ia','ie','iao','iu','ve','ian','in','van','vn','iang','ing','iong'],
  x:  ['i','v','ia','ie','iao','iu','ve','ian','in','van','vn','iang','ing','iong'],
  z:  ['a','e','i','u','ai','ei','ao','ou','uo','ui','uan','un','an','en','ang','eng','ong'],
  c:  ['a','e','i','u','ai','ao','ou','uo','ui','uan','un','an','en','ang','eng','ong'],
  s:  ['a','e','i','u','ai','ao','ou','uo','ui','uan','un','an','en','ang','eng','ong'],
  zh: ['a','e','i','u','ai','ei','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng','ong'],
  ch: ['a','e','i','u','ai','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng','ong'],
  sh: ['a','e','i','u','ai','ei','ao','ou','ua','uo','uai','ui','uan','un','uang','an','en','ang','eng'],
  r:  ['e','i','u','ao','ou','ua','uo','ui','uan','un','an','en','ang','eng','ong']
};

// Map matrix column keys -> normalized spelling suffix after each initial
const TONE_MARKS_ON_VOWEL = {
  a: ['a', 'ā', 'á', 'ǎ', 'à'],
  o: ['o', 'ō', 'ó', 'ǒ', 'ò'],
  e: ['e', 'ē', 'é', 'ě', 'è'],
  i: ['i', 'ī', 'í', 'ǐ', 'ì'],
  u: ['u', 'ū', 'ú', 'ǔ', 'ù'],
  v: ['ü', 'ǖ', 'ǘ', 'ǚ', 'ǜ']
};

/**
 * Resolve exact official Pinyin spelling & placed tone mark for any valid (initialId, finalId, tone 0..4).
 */
export function buildPinyinSyllableWithTone(initialId, finalId, tone = 1) {
  const validList = VALID_PINYIN_BY_INITIAL[initialId] || [];
  if (!validList.includes(finalId)) return null;

  let base = '';
  if (initialId === '_') {
    base = finalId === 'v' ? 'v' : finalId;
  } else if (initialId === 'y') {
    // Handle standard y- orthographic combinations
    const yMap = {
      i: 'yi', ia: 'ya', ie: 'ye', iao: 'yao', iu: 'you',
      ian: 'yan', in: 'yin', iang: 'yang', ing: 'ying', iong: 'yong',
      v: 'yu', ve: 'yue', van: 'yuan', vn: 'yun',
      a: 'ya', o: 'yo', e: 'ye', ao: 'yao', ou: 'you', an: 'yan', ang: 'yang', ong: 'yong'
    };
    base = yMap[finalId] || `y${finalId}`;
  } else if (initialId === 'w') {
    const wMap = {
      u: 'wu', ua: 'wa', uo: 'wo', uai: 'wai', ui: 'wei',
      uan: 'wan', un: 'wen', uang: 'wang', ueng: 'weng',
      a: 'wa', o: 'wo', ai: 'wai', ei: 'wei', an: 'wan', en: 'wen', ang: 'wang', eng: 'weng'
    };
    base = wMap[finalId] || `w${finalId}`;
  } else if ((initialId === 'j' || initialId === 'q' || initialId === 'x') && finalId.startsWith('v')) {
    // Orthography rule: j, q, x drop umlaut on ü (v->u)
    const stripped = finalId.replace(/^v/, 'u');
    base = `${initialId}${stripped}`;
  } else {
    base = `${initialId}${finalId}`;
  }

  // Standard Pinyin Tone Placement Rule: a > o/e > (iu->u / ui->i) > i/u/v
  const toneCol = [1, 2, 3, 4].includes(Number(tone)) ? Number(tone) : 0;
  let targetIndex = -1;

  const idxA = base.indexOf('a');
  const idxO = base.indexOf('o');
  const idxE = base.indexOf('e');
  if (idxA !== -1) {
    targetIndex = idxA;
  } else if (idxO !== -1) {
    targetIndex = idxO;
  } else if (idxE !== -1) {
    targetIndex = idxE;
  } else if (base.includes('iu')) {
    targetIndex = base.indexOf('iu') + 1;
  } else if (base.includes('ui')) {
    targetIndex = base.indexOf('ui') + 1;
  } else {
    for (let idx = base.length - 1; idx >= 0; idx--) {
      if ('iuv'.includes(base[idx])) {
        targetIndex = idx;
        break;
      }
    }
  }

  let marked = '';
  for (let i = 0; i < base.length; i++) {
    const ch = base[i];
    if (i === targetIndex && TONE_MARKS_ON_VOWEL[ch]) {
      marked += TONE_MARKS_ON_VOWEL[ch][toneCol];
    } else if (ch === 'v') {
      marked += 'ü';
    } else {
      marked += ch;
    }
  }

  return {
    plain: base.replace(/v/g, 'ü'),
    marked,
    tone: toneCol
  };
}

export const PINYIN_MATRIX_ROWS = [
  { id: '_',  label: '∅ (Độc lập)' },
  ...PINYIN_INITIALS_LIST.map((item) => ({ id: item.id, label: item.initial }))
];

export const PINYIN_MATRIX_COLS = PINYIN_FINALS_LIST.map((f) => ({
  id: f.id,
  label: f.final.split(' ')[0]
}));

export const CHINESE_SANDHI_RULES = [
  {
    id: 'tone3_sandhi',
    title: '1. Biến Điệu 2 Thanh 3 Liền Nhau (3 + 3 → 2 + 3)',
    badge: 'Phổ biến nhất',
    rule: 'Khi hai âm tiết đều mang Thanh 3 đứng cạnh nhau, âm tiết ĐẦU TIÊN chuyển thành Thanh 2 (sắc nhẹ), âm tiết sau giữ nguyên.',
    examples: [
      { raw: '你好 (nǐ hǎo)', spoken: 'ní hǎo', meaning: 'Xin chào' },
      { raw: '很好 (hěn hǎo)', spoken: 'hén hǎo', meaning: 'Rất tốt' },
      { raw: '水果 (shuǐ guǒ)', spoken: 'shuí guǒ', meaning: 'Trái cây' }
    ]
  },
  {
    id: 'bu_sandhi',
    title: '2. Biến Điệu Chữ "不 (bù)" — Không',
    badge: 'Thanh 4 → Thanh 2',
    rule: '"不" vốn đọc là bù (Thanh 4). Nhưng khi đứng TRƯỚC một chữ Thanh 4 khác, nó biến thành bú (Thanh 2)!',
    examples: [
      { raw: '不是 (bù + shì)', spoken: 'bú shì', meaning: 'Không phải' },
      { raw: '不去 (bù + qù)', spoken: 'bú qù', meaning: 'Không đi' },
      { raw: '好不好 (hǎo bù hǎo)', spoken: 'hǎo bu hǎo', meaning: 'Được không? (kẹp giữa -> nhẹ)' }
    ]
  },
  {
    id: 'yi_sandhi',
    title: '3. Biến Điệu Chữ "一 (yī)" — Số 1',
    badge: 'Thanh 1 → 4 / 2',
    rule: 'Đứng một mình/số đếm/thứ tự đọc yī (Thanh 1); Trước Thanh 4 đọc yí (Thanh 2); Trước Thanh 1, 2, 3 đọc yì (Thanh 4)!',
    examples: [
      { raw: '第一 (dì yī)', spoken: 'dì yī', meaning: 'Thứ nhất (giữ Thanh 1)' },
      { raw: '一个 (yī + gè)', spoken: 'yí gè', meaning: 'Một cái (trước Thanh 4 → Thanh 2)' },
      { raw: '一天 (yī + tiān)', spoken: 'yì tiān', meaning: 'Một ngày (trước T1/2/3 → Thanh 4)' }
    ]
  },
  {
    id: 'erhua_rule',
    title: '4. Quy Tắc Nhi Hóa "儿化 (-r)" Chuẩn Bắc Kinh',
    badge: 'Âm cuộn lưỡi',
    rule: 'Chữ "儿 (ér)" ghép vào cuối danh từ khiến âm tiết trước cuộn nhẹ đầu lưỡi lên (như thêm -r ở cuối).',
    examples: [
      { raw: '一点儿 (yī diǎn ér)', spoken: 'yì diǎnr', meaning: 'Một chút xíu' },
      { raw: '好玩儿 (hǎo wán ér)', spoken: 'hǎo wánr', meaning: 'Vui lắm' },
      { raw: '哪儿 (nǎ ér)', spoken: 'nǎr', meaning: 'Ở đâu?' }
    ]
  },
  {
    id: 'half_third_tone',
    title: '5. Quy Tắc Nửa Thanh 3 (半三声: 214 → 21)',
    badge: 'Tự nhiên bản xứ',
    rule: 'Khi Thanh 3 đứng trước Thanh 1, Thanh 2, Thanh 4 hoặc Thanh nhẹ, chỉ hạ giọng xuống đáy thấp (21) chứ KHÔNG vút lên cuối.',
    examples: [
      { raw: '老师 (lǎo shī)', spoken: 'lǎo(21) shī', meaning: 'Thầy/cô giáo (trước T1)' },
      { raw: '美国 (měi guó)', spoken: 'měi(21) guó', meaning: 'Nước Mỹ (trước T2)' },
      { raw: '好看 (hǎo kàn)', spoken: 'hǎo(21) kàn', meaning: 'Đẹp / hay (trước T4)' }
    ]
  },
  {
    id: 'neutral_tone_rule',
    title: '6. Thanh Nhẹ (轻声) & Cặp Từ Đổi Nghĩa',
    badge: 'Phân biệt nghĩa',
    rule: 'Đọc ngắn và nhẹ (~40% độ dài bình thường), không dấu thanh. Nhiều cặp đổi nghĩa hoàn toàn giữa thanh gốc và thanh nhẹ.',
    examples: [
      { raw: '东西 (dōngxī vs dōngxi)', spoken: 'dōngxi', meaning: 'đồ vật (≠ hướng Đông–Tây)' },
      { raw: '买卖 (mǎimài vs mǎimai)', spoken: 'mǎimai', meaning: 'việc buôn bán (≠ mua & bán)' },
      { raw: '地道 (dìdào vs dìdao)', spoken: 'dìdao', meaning: 'chuẩn bản xứ (≠ đường hầm)' }
    ]
  },
  {
    id: 'divider_apostrophe_rule',
    title: '7. Dấu Cách Âm (隔音符号 \') & Quy Tắc ü',
    badge: 'Chính tả chuẩn',
    rule: 'Khi âm tiết thứ hai bắt đầu bằng a, o, e phải chèn dấu (\') để tránh dính âm; sau j/q/x/y bỏ hai chấm trên ü nhưng vẫn đọc tròn môi /ü/.',
    examples: [
      { raw: "西安 (Xī'ān vs xiān)", spoken: 'Xī-ān', meaning: 'Thành phố Tây An (≠ 先 xiān)' },
      { raw: "女儿 (nǚ'ér)", spoken: 'nǚ-ér', meaning: 'Con gái (n giữ 2 chấm ü)' },
      { raw: '去旅行 (qù lǚxíng)', spoken: 'qù lǚxíng', meaning: 'q bỏ chấm ü, l giữ chấm ü' }
    ]
  }
];
