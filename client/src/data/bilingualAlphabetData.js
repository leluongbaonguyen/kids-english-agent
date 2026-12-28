/**
 * bilingualAlphabetData.js — Super-Detailed English & Chinese Alphabet Master Database (v118)
 *
 * 1. English Alphabet: ALL 26 letters (A–Z) with uppercase/lowercase, IPA letter name,
 *    Vietnamese pronunciation guide, phonics sounds, mouth/tongue guide, handwriting stroke tip,
 *    common Vietnamese learner traps, and 3 authentic example words each + 12 key digraphs.
 * 2. Chinese Alphabet & Phonetic Writing Foundation:
 *    - 23 Pinyin Initials (声母)
 *    - 24 Pinyin Finals (韵母)
 *    - 16 Whole-Syllable Recognition (整体认读音节)
 *    - 5 Mandarin Tones (声调 + neutral tone contour)
 *    - 37 Zhuyin / Bopomofo symbols (注音符号 — Taiwan standard)
 *    - 8 Fundamental Calligraphy Strokes (永字八法)
 */

export const ENGLISH_ALPHABET_26 = Object.freeze([
  { order: 1, upper: 'A', lower: 'a', type: 'vowel', nameIpa: '/eɪ/', nameVi: 'ây', phonics: [{ ipa: '/æ/', vi: 'a-e bẹt', word: 'apple' }, { ipa: '/eɪ/', vi: 'ây', word: 'cake' }, { ipa: '/ɑː/', vi: 'a dài', word: 'car' }], mouth: 'Há miệng rộng khi đọc /æ/; mở vừa rồi khép nhẹ lên /ɪ/ khi đọc tên chữ "ây".', stroke: 'Viết 2 nét chéo tụ đỉnh như mái nhà, nối 1 gạch ngang giữa.', trap: 'Đừng đọc "apple" là "áp-pồ" — mở rộng hàm hạ cằm để ra đúng /æ/.', examples: [{ word: 'Apple', ipa: '/ˈæp.əl/', vi: 'quả táo' }, { word: 'Ant', ipa: '/ænt/', vi: 'con kiến' }, { word: 'Airplane', ipa: '/ˈer.pleɪn/', vi: 'máy bay' }] },
  { order: 2, upper: 'B', lower: 'b', type: 'consonant', nameIpa: '/biː/', nameVi: 'bi', phonics: [{ ipa: '/b/', vi: 'bờ rung dây thanh', word: 'ball' }], mouth: 'Mím chặt 2 môi, giữ nhẹ hơi trong khoang miệng rồi bật mở có rung cổ họng.', stroke: 'Kéo 1 nét thẳng dọc từ trên xuống, thêm 2 vòng bụng tròn bên phải (chữ B hoa).', trap: 'Cẩn thận đừng nhầm chữ thường b (bụng phải) và d (bụng trái).', examples: [{ word: 'Ball', ipa: '/bɔːl/', vi: 'quả bóng' }, { word: 'Bear', ipa: '/ber/', vi: 'con gấu' }, { word: 'Book', ipa: '/bʊk/', vi: 'quyển sách' }] },
  { order: 3, upper: 'C', lower: 'c', type: 'consonant', nameIpa: '/siː/', nameVi: 'xi', phonics: [{ ipa: '/k/', vi: 'cờ cứng (a/o/u)', word: 'cat' }, { ipa: '/s/', vi: 'xờ mềm (e/i/y)', word: 'city' }], mouth: 'Âm /k/: nâng cuống lưỡi chạm ngạc mềm bật hơi; âm /s/: xì hơi mảnh qua khe răng.', stroke: '1 nét cong hở sang phải như vầng trăng khuyết.', trap: 'Chữ C đứng trước e, i, y thường đọc /s/ (city, ice), không đọc /k/.', examples: [{ word: 'Cat', ipa: '/kæt/', vi: 'con mèo' }, { word: 'Cake', ipa: '/keɪk/', vi: 'bánh kem' }, { word: 'City', ipa: '/ˈsɪt.i/', vi: 'thành phố' }] },
  { order: 4, upper: 'D', lower: 'd', type: 'consonant', nameIpa: '/diː/', nameVi: 'đi', phonics: [{ ipa: '/d/', vi: 'đờ chạm lợi', word: 'dog' }], mouth: 'Đầu lưỡi đặt nhẹ sau chân răng trên (nướu), bật xuống có rung dây thanh.', stroke: 'Chữ D: 1 nét dọc + 1 cung bụng lớn bên phải. Chữ d: vòng tròn trái trước rồi kéo dọc phải.', trap: 'Âm /d/ tiếng Anh ở cuối từ (red, good) vẫn phải bật nhẹ, không được nuốt mất.', examples: [{ word: 'Dog', ipa: '/dɒɡ/', vi: 'con chó' }, { word: 'Duck', ipa: '/dʌk/', vi: 'con vịt' }, { word: 'Door', ipa: '/dɔːr/', vi: 'cánh cửa' }] },
  { order: 5, upper: 'E', lower: 'e', type: 'vowel', nameIpa: '/iː/', nameVi: 'i (dài)', phonics: [{ ipa: '/e/', vi: 'e gọn', word: 'egg' }, { ipa: '/iː/', vi: 'i dài', word: 'me' }, { ipa: '/ə/', vi: 'ơ nhẹ', word: 'open' }], mouth: 'Đọc tên chữ /iː/: khóe miệng cười ngang căng; đọc /e/: mở miệng vừa gọn.', stroke: 'Chữ E: 1 nét dọc và 3 gạch ngang đều nhau (trên, giữa ngắn hơn, dưới).', trap: 'Chữ E đứng cuối từ (cake, love, make) thường là âm câm nhưng giúp nguyên âm trước đọc dài.', examples: [{ word: 'Egg', ipa: '/eɡ/', vi: 'quả trứng' }, { word: 'Elephant', ipa: '/ˈel.ɪ.fənt/', vi: 'con voi' }, { word: 'Ear', ipa: '/ɪr/', vi: 'cái tai' }] },
  { order: 6, upper: 'F', lower: 'f', type: 'consonant', nameIpa: '/ef/', nameVi: 'ép-phờ', phonics: [{ ipa: '/f/', vi: 'phờ răng-môi vô thanh', word: 'fish' }], mouth: 'Răng trên chạm nhẹ môi dưới rồi thổi hơi đều (không rung cổ họng).', stroke: 'Chữ F: 1 nét dọc và 2 gạch ngang (trên và giữa).', trap: 'Không đọc /f/ như "ph" Việt khép môi; phải chạm răng trên vào môi dưới.', examples: [{ word: 'Fish', ipa: '/fɪʃ/', vi: 'con cá' }, { word: 'Flower', ipa: '/ˈflaʊ.ər/', vi: 'bông hoa' }, { word: 'Frog', ipa: '/frɒɡ/', vi: 'con ếch' }] },
  { order: 7, upper: 'G', lower: 'g', type: 'consonant', nameIpa: '/dʒiː/', nameVi: 'gi (dài)', phonics: [{ ipa: '/ɡ/', vi: 'gờ cứng', word: 'go' }, { ipa: '/dʒ/', vi: 'gi chờ (e/i/y)', word: 'giant' }], mouth: 'Âm /ɡ/: nâng cuống lưỡi sau bật hơi có rung; âm /dʒ/: chu môi bật mạnh như "gi-chờ".', stroke: 'Chữ G: vẽ cung C lớn rồi kéo móc ngang vào giữa.', trap: 'Chữ G trước e/i/y hay đọc /dʒ/ (giraffe, orange), trừ ngoại lệ get/give/girl.', examples: [{ word: 'Goat', ipa: '/ɡoʊt/', vi: 'con dê' }, { word: 'Green', ipa: '/ɡriːn/', vi: 'màu xanh lá' }, { word: 'Giraffe', ipa: '/dʒəˈræf/', vi: 'hươu cao cổ' }] },
  { order: 8, upper: 'H', lower: 'h', type: 'consonant', nameIpa: '/eɪtʃ/', nameVi: 'ây-chờ', phonics: [{ ipa: '/h/', vi: 'hờ thổi hơi nhẹ', word: 'hat' }], mouth: 'Mở nhẹ miệng thả hơi ấm từ sâu cổ họng như hà hơi vào kính.', stroke: 'Chữ H: 2 nét thẳng song song nối bằng 1 gạch ngang giữa.', trap: 'Chú ý tên chữ là "ây-chờ" /eɪtʃ/, không đọc là "hắt". Có chữ H câm (hour, honest).', examples: [{ word: 'Hat', ipa: '/hæt/', vi: 'cái mũ' }, { word: 'House', ipa: '/haʊs/', vi: 'ngôi nhà' }, { word: 'Horse', ipa: '/hɔːrs/', vi: 'con ngựa' }] },
  { order: 9, upper: 'I', lower: 'i', type: 'vowel', nameIpa: '/aɪ/', nameVi: 'ai', phonics: [{ ipa: '/ɪ/', vi: 'i ngắn', word: 'in' }, { ipa: '/aɪ/', vi: 'ai', word: 'ice' }], mouth: 'Đọc tên chữ /aɪ/: mở miệng âm /a/ rồi trượt nhanh lên /ɪ/.', stroke: 'Chữ I: 1 nét dọc thẳng đứng (có thể gạch chân & đầu). Chữ i có chấm tròn nhỏ.', trap: 'Phân biệt kỹ /ɪ/ ngắn gọn (sit) với /iː/ kéo dài (seat).', examples: [{ word: 'Ice', ipa: '/aɪs/', vi: 'đá lạnh' }, { word: 'Island', ipa: '/ˈaɪ.lənd/', vi: 'hòn đảo' }, { word: 'Igloo', ipa: '/ˈɪɡ.luː/', vi: 'nhà tuyết' }] },
  { order: 10, upper: 'J', lower: 'j', type: 'consonant', nameIpa: '/dʒeɪ/', nameVi: 'giây', phonics: [{ ipa: '/dʒ/', vi: 'dờ-gi rung bật', word: 'jump' }], mouth: 'Hơi chu môi, mặt lưỡi ép sát ngạc trên rồi bật rung thanh quản.', stroke: '1 nét dọc uốn cong móc sang trái ở chân (chữ j có dấu chấm).', trap: 'Âm /dʒ/ khác hoàn toàn "d/gi" Việt Nam — phải có lực chặn + bật mạnh.', examples: [{ word: 'Juice', ipa: '/dʒuːs/', vi: 'nước ép' }, { word: 'Jump', ipa: '/dʒʌmp/', vi: 'nhảy' }, { word: 'Jellyfish', ipa: '/ˈdʒel.i.fɪʃ/', vi: 'con sứa' }] },
  { order: 11, upper: 'K', lower: 'k', type: 'consonant', nameIpa: '/keɪ/', nameVi: 'cây', phonics: [{ ipa: '/k/', vi: 'khờ bật hơi', word: 'kite' }], mouth: 'Cuống lưỡi chạm ngạc mềm rồi bật mạnh luồng hơi ra (không rung dây thanh).', stroke: '1 nét dọc trái + 2 nét chéo tụ về giữa thân.', trap: 'Đứng trước chữ N ở đầu từ (know, knife, knee), chữ K luôn CÂM!', examples: [{ word: 'Kite', ipa: '/kaɪt/', vi: 'con diều' }, { word: 'Key', ipa: '/kiː/', vi: 'chìa khóa' }, { word: 'Koala', ipa: '/koʊˈɑː.lə/', vi: 'gấu túi' }] },
  { order: 12, upper: 'L', lower: 'l', type: 'consonant', nameIpa: '/el/', nameVi: 'eo-lờ', phonics: [{ ipa: '/l/', vi: 'lờ sáng (đầu)', word: 'lion' }, { ipa: '/ɫ/', vi: 'lờ tối (cuối)', word: 'ball' }], mouth: 'Đầu lưỡi uốn chạm nướu trên; ở cuối từ giữ lưỡi chạm nướu nhẹ để ra âm "ồ" trầm.', stroke: '1 nét dọc xuống + 1 gạch ngang sang phải ở chân.', trap: 'Đừng đọc "ball" thành "bon" hay "school" thành "xcun" — nhớ nâng đầu lưỡi lên nướu!', examples: [{ word: 'Lion', ipa: '/ˈlaɪ.ən/', vi: 'sư tử' }, { word: 'Lemon', ipa: '/ˈlem.ən/', vi: 'quả chanh' }, { word: 'Lamp', ipa: '/læmp/', vi: 'cái đèn' }] },
  { order: 13, upper: 'M', lower: 'm', type: 'consonant', nameIpa: '/em/', nameVi: 'em-mờ', phonics: [{ ipa: '/m/', vi: 'mờ mũi', word: 'moon' }], mouth: 'Khép chặt 2 môi, để hơi ngân êm qua khoang mũi.', stroke: '2 nét dọc ngoài và 2 nét chéo chữ V chạm ở giữa.', trap: 'Khi âm /m/ ở cuối từ (time, name), nhớ KHÉP MÔI lại thay vì bỏ ngỏ.', examples: [{ word: 'Moon', ipa: '/muːn/', vi: 'mặt trăng' }, { word: 'Milk', ipa: '/mɪlk/', vi: 'sữa' }, { word: 'Monkey', ipa: '/ˈmʌŋ.ki/', vi: 'con khỉ' }] },
  { order: 14, upper: 'N', lower: 'n', type: 'consonant', nameIpa: '/en/', nameVi: 'en-nờ', phonics: [{ ipa: '/n/', vi: 'nờ mũi', word: 'nose' }], mouth: 'Đầu lưỡi chạm nướu trên, môi hé nhẹ, hơi ngân qua mũi.', stroke: '2 nét dọc nối nhau bằng 1 đường chéo xuống từ trái sang phải.', trap: 'Phân biệt rõ /n/ ở cuối (sun, ten) với /m/ (sum) và /ŋ/ (sung).', examples: [{ word: 'Nose', ipa: '/noʊz/', vi: 'cái mũi' }, { word: 'Nest', ipa: '/nest/', vi: 'tổ chim' }, { word: 'Night', ipa: '/naɪt/', vi: 'ban đêm' }] },
  { order: 15, upper: 'O', lower: 'o', type: 'vowel', nameIpa: '/oʊ/', nameVi: 'âu', phonics: [{ ipa: '/ɒ/', vi: 'o ngắn', word: 'octopus' }, { ipa: '/oʊ/', vi: 'âu trượt', word: 'go' }, { ipa: '/ʌ/', vi: 'ă/â', word: 'love' }], mouth: 'Đọc tên chữ /oʊ/: bắt đầu tròn miệng vừa rồi thu nhỏ môi chu dần về trước.', stroke: '1 nét cong kín tròn đều ngược chiều kim đồng hồ.', trap: 'Âm /oʊ/ trong go/no/home là nguyên âm đôi — phải khép tròn môi ở cuối.', examples: [{ word: 'Orange', ipa: '/ˈɔːr.ɪndʒ/', vi: 'quả cam' }, { word: 'Owl', ipa: '/aʊl/', vi: 'chim cú' }, { word: 'Ocean', ipa: '/ˈoʊ.ʃən/', vi: 'đại dương' }] },
  { order: 16, upper: 'P', lower: 'p', type: 'consonant', nameIpa: '/piː/', nameVi: 'pi (bật hơi)', phonics: [{ ipa: '/p/', vi: 'pờ bật hơi mạnh', word: 'pen' }], mouth: 'Mím chặt 2 môi, nén hơi rồi bật thật mạnh sao cho tờ giấy trước miệng rung lên.', stroke: '1 nét dọc + 1 vòng cung nửa trên bên phải.', trap: 'Âm /p/ Việt không bật hơi; trong tiếng Anh "pen" phải có luồng hơi nổ nhẹ.', examples: [{ word: 'Pen', ipa: '/pen/', vi: 'bút mực' }, { word: 'Panda', ipa: '/ˈpæn.də/', vi: 'gấu trúc' }, { word: 'Pizza', ipa: '/ˈpiːt.sə/', vi: 'bánh pizza' }] },
  { order: 17, upper: 'Q', lower: 'q', type: 'consonant', nameIpa: '/kjuː/', nameVi: 'kiu', phonics: [{ ipa: '/kw/', vi: 'quờ bật', word: 'queen' }], mouth: 'Bật hơi âm /k/ rồi nhanh chóng chu môi phát âm lướt /w/.', stroke: 'Vẽ vòng O tròn rồi gạch 1 nét chéo ngắn dưới góc phải.', trap: 'Trong tiếng Anh chữ Q hầu như luôn đi kèm với chữ U (qu -> queen, quick).', examples: [{ word: 'Queen', ipa: '/kwiːn/', vi: 'nữ hoàng' }, { word: 'Question', ipa: '/ˈkwes.tʃən/', vi: 'câu hỏi' }, { word: 'Quiet', ipa: '/ˈkwaɪ.ət/', vi: 'yên lặng' }] },
  { order: 18, upper: 'R', lower: 'r', type: 'consonant', nameIpa: '/ɑːr/', nameVi: 'a-rờ (cuộn lưỡi)', phonics: [{ ipa: '/r/', vi: 'rờ cuộn lưỡi', word: 'rain' }], mouth: 'Hơi chu môi tròn, đầu lưỡi cong lùi về sau (KHÔNG chạm vòm họng, không rung lưỡi).', stroke: '1 nét dọc, 1 vòng bụng trên rồi đá 1 chân chéo xuống phải.', trap: 'Đừng đọc /r/ như "r" Việt có rung lưỡi hay biến thành "d/g"!', examples: [{ word: 'Rain', ipa: '/reɪn/', vi: 'cơn mưa' }, { word: 'Rabbit', ipa: '/ˈræb.ɪt/', vi: 'con thỏ' }, { word: 'Robot', ipa: '/ˈroʊ.bɒt/', vi: 'người máy' }] },
  { order: 19, upper: 'S', lower: 's', type: 'consonant', nameIpa: '/es/', nameVi: 'ét-xì', phonics: [{ ipa: '/s/', vi: 'xì vô thanh', word: 'sun' }, { ipa: '/z/', vi: 'dờ rung', word: 'dogs' }], mouth: 'Hai hàm răng gần khép, đầu lưỡi sau răng dưới, xì luồng hơi mảnh qua khe răng.', stroke: '1 đường uốn lượn mềm mại hình rắn từ phải qua trái xuống phải.', trap: 'Cực kỳ dễ quên âm /s/ ở cuối danh từ số nhiều và động từ ngôi thứ 3 (cats, runs).', examples: [{ word: 'Sun', ipa: '/sʌn/', vi: 'mặt trời' }, { word: 'Star', ipa: '/stɑːr/', vi: 'ngôi sao' }, { word: 'Smile', ipa: '/smaɪl/', vi: 'mỉm cười' }] },
  { order: 20, upper: 'T', lower: 't', type: 'consonant', nameIpa: '/tiː/', nameVi: 'ti (bật hơi)', phonics: [{ ipa: '/t/', vi: 'thờ/tờ bật hơi', word: 'tiger' }], mouth: 'Đầu lưỡi chặn chắc nướu trên rồi bật hơi dứt khoát (không rung dây thanh).', stroke: '1 gạch ngang đỉnh và 1 nét dọc thẳng chính giữa.', trap: 'Trong tiếng Anh Mỹ, chữ T giữa 2 nguyên âm (water, butter) đọc nhẹ thành Flap T gần âm "đ".', examples: [{ word: 'Tiger', ipa: '/ˈtaɪ.ɡər/', vi: 'con hổ' }, { word: 'Tree', ipa: '/triː/', vi: 'cái cây' }, { word: 'Train', ipa: '/treɪn/', vi: 'tàu hỏa' }] },
  { order: 21, upper: 'U', lower: 'u', type: 'vowel', nameIpa: '/juː/', nameVi: 'diu', phonics: [{ ipa: '/ʌ/', vi: 'ă gọn', word: 'umbrella' }, { ipa: '/juː/', vi: 'diu', word: 'unicorn' }, { ipa: '/uː/', vi: 'u dài', word: 'blue' }], mouth: 'Tên chữ /juː/ trượt từ bán nguyên âm /j/ sang chu môi /uː/.', stroke: '1 nét liền xuống cong đáy rồi vòng thẳng lên.', trap: 'Hay nhầm tên chữ U đọc thành "u" thay vì /juː/ ("diu").', examples: [{ word: 'Umbrella', ipa: '/ʌmˈbrel.ə/', vi: 'cái ô' }, { word: 'Unicorn', ipa: '/ˈjuː.nɪ.kɔːrn/', vi: 'kỳ lân' }, { word: 'Up', ipa: '/ʌp/', vi: 'lên trên' }] },
  { order: 22, upper: 'V', lower: 'v', type: 'consonant', nameIpa: '/viː/', nameVi: 'vi (răng-môi)', phonics: [{ ipa: '/v/', vi: 'vờ rung răng-môi', word: 'van' }], mouth: 'Răng trên chạm nhẹ môi dưới giống /f/, nhưng bật RUNG rõ dây thanh quản.', stroke: '2 nét chéo tụ nhọn xuống đáy.', trap: 'Không đọc /v/ kiểu Bắc là "z" — phải chạm răng trên vào môi dưới mới chuẩn.', examples: [{ word: 'Van', ipa: '/væn/', vi: 'xe tải nhỏ' }, { word: 'Violin', ipa: '/ˌvaɪ.əˈlɪn/', vi: 'đàn vĩ cầm' }, { word: 'Voice', ipa: '/vɔɪs/', vi: 'giọng nói' }] },
  { order: 23, upper: 'W', lower: 'w', type: 'semi-vowel', nameIpa: '/ˈdʌb.əl.juː/', nameVi: 'đắp-bồ-diu', phonics: [{ ipa: '/w/', vi: 'quờ/u-a môi tròn', word: 'water' }], mouth: 'Chu tròn môi thật chặt như huýt sáo rồi mở nhanh ra nguyên âm sau.', stroke: '4 nét chéo nối tiếp thành 2 chữ V liền nhau.', trap: 'Không đọc "water" thành "quót-tơ" cứng — hãy bắt đầu từ môi chu tròn /uː/!', examples: [{ word: 'Water', ipa: '/ˈwɔː.tər/', vi: 'nước' }, { word: 'Whale', ipa: '/weɪl/', vi: 'cá voi' }, { word: 'Window', ipa: '/ˈwɪn.doʊ/', vi: 'cửa sổ' }] },
  { order: 24, upper: 'X', lower: 'x', type: 'consonant', nameIpa: '/eks/', nameVi: 'éc-xì', phonics: [{ ipa: '/ks/', vi: 'cờ-xì', word: 'box' }, { ipa: '/z/', vi: 'dờ rung (đầu từ)', word: 'xylophone' }], mouth: 'Phát liền mạch /k/ rồi xì ngay ra /s/ ở giữa/cuối từ.', stroke: '2 nét chéo bắt chéo chính giữa.', trap: 'Khi X ở cuối từ (six, box), phải có đủ cả /k/ lẫn /s/ xì nhẹ.', examples: [{ word: 'Box', ipa: '/bɒks/', vi: 'cái hộp' }, { word: 'Fox', ipa: '/fɒks/', vi: 'con cáo' }, { word: 'Xylophone', ipa: '/ˈzaɪ.lə.foʊn/', vi: 'đàn mộc cầm' }] },
  { order: 25, upper: 'Y', lower: 'y', type: 'semi-vowel', nameIpa: '/waɪ/', nameVi: 'quai', phonics: [{ ipa: '/j/', vi: 'yờ lướt (đầu từ)', word: 'yellow' }, { ipa: '/aɪ/', vi: 'ai (cuối)', word: 'sky' }, { ipa: '/i/', vi: 'i nhẹ', word: 'happy' }], mouth: 'Âm /j/: nâng mặt giữa lưỡi gần ngạc cứng rồi trượt nhanh sang nguyên âm kế.', stroke: '2 nét chéo trên gặp nhau ở giữa rồi kéo dọc xuống.', trap: 'Y vừa là phụ âm (yes) vừa đóng vai trò nguyên âm (happy, sky).', examples: [{ word: 'Yellow', ipa: '/ˈjel.oʊ/', vi: 'màu vàng' }, { word: 'Yogurt', ipa: '/ˈjoʊ.ɡərt/', vi: 'sữa chua' }, { word: 'Yacht', ipa: '/jɒt/', vi: 'du thuyền' }] },
  { order: 26, upper: 'Z', lower: 'z', type: 'consonant', nameIpa: '/ziː/ · /zed/', nameVi: 'di (Mỹ) / dét (Anh)', phonics: [{ ipa: '/z/', vi: 'zờ rung như ong', word: 'zebra' }], mouth: 'Khẩu hình giống /s/ nhưng giữ thanh quản RUNG mạnh tạo tiếng vo ve như ong.', stroke: 'Gạch ngang trên, kéo chéo trái rồi gạch ngang đáy.', trap: 'Đừng đọc zebra giống /s/ vô thanh — đặt tay lên cổ họng phải thấy rung!', examples: [{ word: 'Zebra', ipa: '/ˈziː.brə/', vi: 'ngựa vằn' }, { word: 'Zoo', ipa: '/zuː/', vi: 'sở thú' }, { word: 'Zero', ipa: '/ˈzɪr.oʊ/', vi: 'số không' }] }
]);

export const ENGLISH_VOWEL_DIGRAPHS = Object.freeze([
  { pair: 'ch', ipa: '/tʃ/', vi: 'chờ bật mạnh', example: 'cheese', meaning: 'phô mai' },
  { pair: 'sh', ipa: '/ʃ/', vi: 'sờ chu môi dài', example: 'sheep', meaning: 'con cừu' },
  { pair: 'th (vô)', ipa: '/θ/', vi: 'lưỡi giữa răng thổi hơi', example: 'think', meaning: 'suy nghĩ' },
  { pair: 'th (hữu)', ipa: '/ð/', vi: 'lưỡi giữa răng có rung', example: 'this', meaning: 'cái này' },
  { pair: 'ph', ipa: '/f/', vi: 'phờ răng-môi', example: 'phone', meaning: 'điện thoại' },
  { pair: 'wh', ipa: '/w/', vi: 'u-a tròn môi', example: 'whale', meaning: 'cá voi' },
  { pair: 'ng', ipa: '/ŋ/', vi: 'ngờ mũi cuối', example: 'sing', meaning: 'hát' },
  { pair: 'ck', ipa: '/k/', vi: 'cờ dứt khoát', example: 'duck', meaning: 'con vịt' },
  { pair: 'ee', ipa: '/iː/', vi: 'i dài căng môi', example: 'tree', meaning: 'cái cây' },
  { pair: 'ea', ipa: '/iː/', vi: 'i dài', example: 'beach', meaning: 'bãi biển' },
  { pair: 'oo', ipa: '/uː/ · /ʊ/', vi: 'u dài / u gọn', example: 'moon', meaning: 'mặt trăng' },
  { pair: 'ai', ipa: '/eɪ/', vi: 'ây', example: 'rain', meaning: 'cơn mưa' }
]);

export const CHINESE_PINYIN_INITIALS_23 = Object.freeze([
  { sym: 'b', group: 'Âm môi', ipa: '/p/', vi: 'p/b không bật hơi', aspirated: false, mouth: 'Mím 2 môi bật nhẹ, không đẩy hơi mạnh.', hanzi: '爸', pinyin: 'bà', meaning: 'bố' },
  { sym: 'p', group: 'Âm môi', ipa: '/pʰ/', vi: 'pờ bật hơi mạnh', aspirated: true, mouth: 'Mím chặt 2 môi rồi bật mạnh luồng hơi.', hanzi: '跑', pinyin: 'pǎo', meaning: 'chạy' },
  { sym: 'm', group: 'Âm môi', ipa: '/m/', vi: 'mờ mũi', aspirated: false, mouth: 'Mím 2 môi, ngân hơi êm qua mũi.', hanzi: '妈', pinyin: 'mā', meaning: 'mẹ' },
  { sym: 'f', group: 'Âm môi', ipa: '/f/', vi: 'phờ răng-môi', aspirated: false, mouth: 'Răng trên chạm nhẹ môi dưới thổi hơi.', hanzi: '飞', pinyin: 'fēi', meaning: 'bay' },
  { sym: 'd', group: 'Đầu lưỡi giữa', ipa: '/t/', vi: 'tờ không bật hơi', aspirated: false, mouth: 'Đầu lưỡi chạm nướu trên bật nhẹ.', hanzi: '大', pinyin: 'dà', meaning: 'lớn' },
  { sym: 't', group: 'Đầu lưỡi giữa', ipa: '/tʰ/', vi: 'thờ bật hơi mạnh', aspirated: true, mouth: 'Đầu lưỡi chạm nướu trên rồi bật hơi mạnh.', hanzi: '天', pinyin: 'tiān', meaning: 'bầu trời' },
  { sym: 'n', group: 'Đầu lưỡi giữa', ipa: '/n/', vi: 'nờ mũi', aspirated: false, mouth: 'Đầu lưỡi áp nướu trên, hơi qua mũi.', hanzi: '你', pinyin: 'nǐ', meaning: 'bạn' },
  { sym: 'l', group: 'Đầu lưỡi giữa', ipa: '/l/', vi: 'lờ', aspirated: false, mouth: 'Đầu lưỡi chạm nhẹ nướu trên, hơi ra 2 bên.', hanzi: '来', pinyin: 'lái', meaning: 'đến' },
  { sym: 'g', group: 'Cuống lưỡi', ipa: '/k/', vi: 'cờ không bật hơi', aspirated: false, mouth: 'Cuống lưỡi nâng sát ngạc mềm, bật nhẹ.', hanzi: '高', pinyin: 'gāo', meaning: 'cao' },
  { sym: 'k', group: 'Cuống lưỡi', ipa: '/kʰ/', vi: 'khờ bật hơi mạnh', aspirated: true, mouth: 'Cuống lưỡi bật mạnh luồng hơi ra ngoài.', hanzi: '看', pinyin: 'kàn', meaning: 'nhìn' },
  { sym: 'h', group: 'Cuống lưỡi', ipa: '/x/', vi: 'h/kh nhẹ cổ họng', aspirated: false, mouth: 'Khép nhẹ cuống lưỡi, xát hơi ấm.', hanzi: '好', pinyin: 'hǎo', meaning: 'tốt' },
  { sym: 'j', group: 'Mặt lưỡi', ipa: '/tɕ/', vi: 'chi (môi dẹt)', aspirated: false, mouth: 'Mặt lưỡi trước áp ngạc cứng, kéo khóe môi.', hanzi: '家', pinyin: 'jiā', meaning: 'nhà' },
  { sym: 'q', group: 'Mặt lưỡi', ipa: '/tɕʰ/', vi: 'chi bật hơi mạnh', aspirated: true, mouth: 'Giống j nhưng bật mạnh luồng hơi qua khe.', hanzi: '七', pinyin: 'qī', meaning: 'số 7' },
  { sym: 'x', group: 'Mặt lưỡi', ipa: '/ɕ/', vi: 'xi (môi cười)', aspirated: false, mouth: 'Mặt lưỡi nâng gần ngạc cứng, xì hơi êm.', hanzi: '小', pinyin: 'xiǎo', meaning: 'nhỏ' },
  { sym: 'zh', group: 'Cuốn lưỡi', ipa: '/ʈʂ/', vi: 'trờ cuốn lưỡi', aspirated: false, mouth: 'Uốn cong đầu lưỡi về sau chạm ngạc cứng.', hanzi: '中', pinyin: 'zhōng', meaning: 'ở giữa' },
  { sym: 'ch', group: 'Cuốn lưỡi', ipa: '/ʈʂʰ/', vi: 'trờ bật hơi mạnh', aspirated: true, mouth: 'Uốn lưỡi như zh nhưng bật hơi thật mạnh.', hanzi: '吃', pinyin: 'chī', meaning: 'ăn' },
  { sym: 'sh', group: 'Cuốn lưỡi', ipa: '/ʂ/', vi: 'sờ cuốn lưỡi', aspirated: false, mouth: 'Cuốn lưỡi lên trên xì hơi đều.', hanzi: '书', pinyin: 'shū', meaning: 'sách' },
  { sym: 'r', group: 'Cuốn lưỡi', ipa: '/ʐ/', vi: 'rờ cuốn lưỡi rung', aspirated: false, mouth: 'Cuốn lưỡi giống sh nhưng có rung dây thanh.', hanzi: '人', pinyin: 'rén', meaning: 'người' },
  { sym: 'z', group: 'Đầu lưỡi trước', ipa: '/ts/', vi: 'chư/tx không bật hơi', aspirated: false, mouth: 'Đầu lưỡi ép sát mặt sau răng trên bật nhẹ.', hanzi: '早', pinyin: 'zǎo', meaning: 'buổi sáng' },
  { sym: 'c', group: 'Đầu lưỡi trước', ipa: '/tsʰ/', vi: 'xư bật hơi mạnh', aspirated: true, mouth: 'Giống z nhưng đẩy mạnh hơi qua kẽ răng.', hanzi: '菜', pinyin: 'cài', meaning: 'món ăn' },
  { sym: 's', group: 'Đầu lưỡi trước', ipa: '/s/', vi: 'xờ thẳng lưỡi', aspirated: false, mouth: 'Đầu lưỡi thẳng sau răng, xì hơi mảnh.', hanzi: '三', pinyin: 'sān', meaning: 'số 3' },
  { sym: 'y', group: 'Bán nguyên âm', ipa: '/j/', vi: 'y (đầu âm tiết)', aspirated: false, mouth: 'Dùng thay cho i khi đứng đầu âm tiết.', hanzi: '鱼', pinyin: 'yú', meaning: 'con cá' },
  { sym: 'w', group: 'Bán nguyên âm', ipa: '/w/', vi: 'u/w (đầu âm tiết)', aspirated: false, mouth: 'Dùng thay cho u khi đứng đầu âm tiết.', hanzi: '我', pinyin: 'wǒ', meaning: 'tôi' }
]);

export const CHINESE_PINYIN_FINALS_24 = Object.freeze([
  { sym: 'a', group: 'Vận mẫu đơn (6)', ipa: '/a/', vi: 'a mở rộng', mouth: 'Mở rộng miệng tự nhiên.', hanzi: '啊', pinyin: 'ā', meaning: 'à, ồ' },
  { sym: 'o', group: 'Vận mẫu đơn (6)', ipa: '/o/', vi: 'ô/ua tròn môi', mouth: 'Môi tròn vừa, lưỡi hơi lùi.', hanzi: '哦', pinyin: 'ó', meaning: 'ồ thế à' },
  { sym: 'e', group: 'Vận mẫu đơn (6)', ipa: '/ɤ/', vi: 'ơ/ưa hơi sâu', mouth: 'Mở dẹt môi, lưỡi lùi ra sau.', hanzi: '鹅', pinyin: 'é', meaning: 'con ngỗng' },
  { sym: 'i', group: 'Vận mẫu đơn (6)', ipa: '/i/', vi: 'i (kéo khóe môi)', mouth: 'Khóe môi cười ngang.', hanzi: '一', pinyin: 'yī', meaning: 'số 1' },
  { sym: 'u', group: 'Vận mẫu đơn (6)', ipa: '/u/', vi: 'u chu tròn môi', mouth: 'Chu môi tròn nhỏ đẩy về trước.', hanzi: '五', pinyin: 'wǔ', meaning: 'số 5' },
  { sym: 'ü', group: 'Vận mẫu đơn (6)', ipa: '/y/', vi: 'uy/i tròn môi', mouth: 'Đọc "i" nhưng giữ môi chu tròn như "u"!', hanzi: '雨', pinyin: 'yǔ', meaning: 'mưa' },
  { sym: 'ai', group: 'Vận mẫu kép (9)', ipa: '/aɪ/', vi: 'ai', mouth: 'Trượt từ a sang i.', hanzi: '爱', pinyin: 'ài', meaning: 'yêu' },
  { sym: 'ei', group: 'Vận mẫu kép (9)', ipa: '/eɪ/', vi: 'ây', mouth: 'Trượt nhẹ từ ê sang i.', hanzi: '杯', pinyin: 'bēi', meaning: 'cái cốc' },
  { sym: 'ui', group: 'Vận mẫu kép (9)', ipa: '/ueɪ/', vi: 'uây', mouth: 'Viết tắt của uei, đọc tròn môi.', hanzi: '水', pinyin: 'shuǐ', meaning: 'nước' },
  { sym: 'ao', group: 'Vận mẫu kép (9)', ipa: '/aʊ/', vi: 'ao', mouth: 'Mở a rồi khép tròn dần về o/u.', hanzi: '包', pinyin: 'bāo', meaning: 'bánh bao' },
  { sym: 'ou', group: 'Vận mẫu kép (9)', ipa: '/oʊ/', vi: 'âu', mouth: 'Bắt đầu ơ/ô rồi khép tròn u.', hanzi: '口', pinyin: 'kǒu', meaning: 'miệng' },
  { sym: 'iu', group: 'Vận mẫu kép (9)', ipa: '/ioʊ/', vi: 'iêu/iâu', mouth: 'Viết tắt của iou.', hanzi: '六', pinyin: 'liù', meaning: 'số 6' },
  { sym: 'ie', group: 'Vận mẫu kép (9)', ipa: '/iɛ/', vi: 'i-e', mouth: 'Trượt nhanh từ i sang e.', hanzi: '写', pinyin: 'xiě', meaning: 'viết' },
  { sym: 'üe', group: 'Vận mẫu kép (9)', ipa: '/yɛ/', vi: 'uy-e', mouth: 'Môi tròn ü rồi mở nhanh sang e.', hanzi: '月', pinyin: 'yuè', meaning: 'mặt trăng' },
  { sym: 'er', group: 'Vận mẫu kép (9)', ipa: '/aɚ/', vi: 'ơ cuộn lưỡi', mouth: 'Đọc ơ đồng thời uốn cong đầu lưỡi lên.', hanzi: '二', pinyin: 'èr', meaning: 'số 2' },
  { sym: 'an', group: 'Âm mũi trước -n (5)', ipa: '/an/', vi: 'an', mouth: 'Kết thúc đầu lưỡi chạm nướu trên.', hanzi: '山', pinyin: 'shān', meaning: 'núi' },
  { sym: 'en', group: 'Âm mũi trước -n (5)', ipa: '/ən/', vi: 'ân', mouth: 'Âm ơ ngắn + mũi trước.', hanzi: '门', pinyin: 'mén', meaning: 'cửa' },
  { sym: 'in', group: 'Âm mũi trước -n (5)', ipa: '/in/', vi: 'in', mouth: 'Kết thúc bằng âm n mũi.', hanzi: '心', pinyin: 'xīn', meaning: 'trái tim' },
  { sym: 'un', group: 'Âm mũi trước -n (5)', ipa: '/uən/', vi: 'uân', mouth: 'Viết tắt của uen.', hanzi: '春', pinyin: 'chūn', meaning: 'mùa xuân' },
  { sym: 'ün', group: 'Âm mũi trước -n (5)', ipa: '/yn/', vi: 'uyn', mouth: 'Giữ môi tròn ü rồi vào n.', hanzi: '云', pinyin: 'yún', meaning: 'mây' },
  { sym: 'ang', group: 'Âm mũi sau -ng (4)', ipa: '/ɑŋ/', vi: 'ang ngân', mouth: 'Hạ cuống lưỡi, ngân dài qua mũi.', hanzi: '方', pinyin: 'fāng', meaning: 'phương hướng' },
  { sym: 'eng', group: 'Âm mũi sau -ng (4)', ipa: '/ɤŋ/', vi: 'âng ngân', mouth: 'Hơi sâu cổ họng + ng.', hanzi: '风', pinyin: 'fēng', meaning: 'gió' },
  { sym: 'ing', group: 'Âm mũi sau -ng (4)', ipa: '/iŋ/', vi: 'inh/iêng', mouth: 'Từ i ngân sâu sang ng.', hanzi: '星', pinyin: 'xīng', meaning: 'ngôi sao' },
  { sym: 'ong', group: 'Âm mũi sau -ng (4)', ipa: '/ʊŋ/', vi: 'ung/ông', mouth: 'Tròn môi sâu + ng.', hanzi: '红', pinyin: 'hóng', meaning: 'màu đỏ' }
]);

export const CHINESE_WHOLE_SYLLABLES_16 = Object.freeze([
  { syl: 'zhi', vi: 'trư (cuốn lưỡi)', hanzi: '知', meaning: 'biết' },
  { syl: 'chi', vi: 'trư bật hơi', hanzi: '吃', meaning: 'ăn' },
  { syl: 'shi', vi: 'sư cuốn lưỡi', hanzi: '师', meaning: 'thầy cô' },
  { syl: 'ri', vi: 'rư cuốn lưỡi', hanzi: '日', meaning: 'mặt trời/ngày' },
  { syl: 'zi', vi: 'txư thẳng lưỡi', hanzi: '字', meaning: 'chữ viết' },
  { syl: 'ci', vi: 'xư bật hơi', hanzi: '词', meaning: 'từ vựng' },
  { syl: 'si', vi: 'xư thẳng lưỡi', hanzi: '四', meaning: 'số 4' },
  { syl: 'yi', vi: 'i (yī)', hanzi: '一', meaning: 'số 1' },
  { syl: 'wu', vi: 'u (wǔ)', hanzi: '五', meaning: 'số 5' },
  { syl: 'yu', vi: 'uy tròn môi', hanzi: '鱼', meaning: 'con cá' },
  { syl: 'ye', vi: 'y-e', hanzi: '叶', meaning: 'chiếc lá' },
  { syl: 'yue', vi: 'uy-e', hanzi: '月', meaning: 'mặt trăng' },
  { syl: 'yuan', vi: 'uy-en', hanzi: '圆', meaning: 'hình tròn' },
  { syl: 'yin', vi: 'in', hanzi: '音', meaning: 'âm thanh' },
  { syl: 'yun', vi: 'uyn', hanzi: '云', meaning: 'đám mây' },
  { syl: 'ying', vi: 'inh/iêng', hanzi: '英', meaning: 'anh/xuất sắc' }
]);

export const CHINESE_TONES_5 = Object.freeze([
  { tone: 1, name: 'Thanh 1 (Âm bình)', mark: 'ā', pitch: '55', vi: 'Đọc cao & phẳng đều', sample: 'mā', hanzi: '妈', meaning: 'mẹ', path: 'M8 14 L72 14' },
  { tone: 2, name: 'Thanh 2 (Dương bình)', mark: 'á', pitch: '35', vi: 'Giống dấu sắc kéo cao', sample: 'má', hanzi: '麻', meaning: 'cây gai', path: 'M8 38 L72 14' },
  { tone: 3, name: 'Thanh 3 (Thượng thanh)', mark: 'ǎ', pitch: '214', vi: 'Trầm xuống rồi ngân lên (giống hỏi)', sample: 'mǎ', hanzi: '马', meaning: 'con ngựa', path: 'M8 34 L34 52 L72 22' },
  { tone: 4, name: 'Thanh 4 (Khứ thanh)', mark: 'à', pitch: '51', vi: 'Rơi mạnh dứt khoát từ cao xuống thấp', sample: 'mà', hanzi: '骂', meaning: 'mắng', path: 'M8 14 L72 52' },
  { tone: 0, name: 'Thanh nhẹ (Khinh thanh)', mark: 'a', pitch: 'nhẹ', vi: 'Đọc ngắn, nhẹ & không nhấn', sample: 'ma', hanzi: '吗', meaning: 'không? (hỏi)', path: 'M24 34 L56 34' }
]);

export const CHINESE_ZHUYIN_BOPOMOFO_37 = Object.freeze([
  { z: 'ㄅ', py: 'b', group: 'Thanh mẫu', vi: 'p/b nhẹ', hanzi: '爸' },
  { z: 'ㄆ', py: 'p', group: 'Thanh mẫu', vi: 'p bật hơi', hanzi: '跑' },
  { z: 'ㄇ', py: 'm', group: 'Thanh mẫu', vi: 'm', hanzi: '妈' },
  { z: 'ㄈ', py: 'f', group: 'Thanh mẫu', vi: 'ph', hanzi: '飞' },
  { z: 'ㄉ', py: 'd', group: 'Thanh mẫu', vi: 't nhẹ', hanzi: '大' },
  { z: 'ㄊ', py: 't', group: 'Thanh mẫu', vi: 'th bật hơi', hanzi: '天' },
  { z: 'ㄋ', py: 'n', group: 'Thanh mẫu', vi: 'n', hanzi: '你' },
  { z: 'ㄌ', py: 'l', group: 'Thanh mẫu', vi: 'l', hanzi: '来' },
  { z: 'ㄍ', py: 'g', group: 'Thanh mẫu', vi: 'c nhẹ', hanzi: '高' },
  { z: 'ㄎ', py: 'k', group: 'Thanh mẫu', vi: 'kh bật hơi', hanzi: '看' },
  { z: 'ㄏ', py: 'h', group: 'Thanh mẫu', vi: 'h/kh', hanzi: '好' },
  { z: 'ㄐ', py: 'j', group: 'Thanh mẫu', vi: 'chi', hanzi: '家' },
  { z: 'ㄑ', py: 'q', group: 'Thanh mẫu', vi: 'chi bật', hanzi: '七' },
  { z: 'ㄒ', py: 'x', group: 'Thanh mẫu', vi: 'xi', hanzi: '小' },
  { z: 'ㄓ', py: 'zh', group: 'Thanh mẫu', vi: 'tr cuốn', hanzi: '中' },
  { z: 'ㄔ', py: 'ch', group: 'Thanh mẫu', vi: 'tr bật', hanzi: '吃' },
  { z: 'ㄕ', py: 'sh', group: 'Thanh mẫu', vi: 's cuốn', hanzi: '书' },
  { z: 'ㄖ', py: 'r', group: 'Thanh mẫu', vi: 'r cuốn', hanzi: '人' },
  { z: 'ㄗ', py: 'z', group: 'Thanh mẫu', vi: 'tx', hanzi: '早' },
  { z: 'ㄘ', py: 'c', group: 'Thanh mẫu', vi: 'x bật', hanzi: '菜' },
  { z: 'ㄙ', py: 's', group: 'Thanh mẫu', vi: 'x', hanzi: '三' },
  { z: 'ㄧ', py: 'i/y', group: 'Giới âm', vi: 'i', hanzi: '一' },
  { z: 'ㄨ', py: 'u/w', group: 'Giới âm', vi: 'u', hanzi: '五' },
  { z: 'ㄩ', py: 'ü/yu', group: 'Giới âm', vi: 'uy tròn', hanzi: '鱼' },
  { z: 'ㄚ', py: 'a', group: 'Vận mẫu', vi: 'a', hanzi: '啊' },
  { z: 'ㄛ', py: 'o', group: 'Vận mẫu', vi: 'ô/ua', hanzi: '哦' },
  { z: 'ㄜ', py: 'e', group: 'Vận mẫu', vi: 'ơ/ưa', hanzi: '鹅' },
  { z: 'ㄝ', py: 'ê', group: 'Vận mẫu', vi: 'e', hanzi: '写' },
  { z: 'ㄞ', py: 'ai', group: 'Vận mẫu', vi: 'ai', hanzi: '爱' },
  { z: 'ㄟ', py: 'ei', group: 'Vận mẫu', vi: 'ây', hanzi: '杯' },
  { z: 'ㄠ', py: 'ao', group: 'Vận mẫu', vi: 'ao', hanzi: '包' },
  { z: 'ㄡ', py: 'ou', group: 'Vận mẫu', vi: 'âu', hanzi: '口' },
  { z: 'ㄢ', py: 'an', group: 'Vận mẫu', vi: 'an', hanzi: '山' },
  { z: 'ㄣ', py: 'en', group: 'Vận mẫu', vi: 'ân', hanzi: '门' },
  { z: 'ㄤ', py: 'ang', group: 'Vận mẫu', vi: 'ang', hanzi: '方' },
  { z: 'ㄥ', py: 'eng', group: 'Vận mẫu', vi: 'âng', hanzi: '风' },
  { z: 'ㄦ', py: 'er', group: 'Vận mẫu', vi: 'ơ cuốn', hanzi: '二' }
]);

export const CHINESE_BASIC_STROKES_8 = Object.freeze([
  { id: 'heng', sym: '一', name: 'Hành / Hoành (横)', pinyin: 'héng', dir: 'Viết ngang từ TRÁI → PHẢI', sample: '三', meaning: 'số 3', path: 'M12 36 L68 34' },
  { id: 'shu', sym: '丨', name: 'Sổ / Thụ (竖)', pinyin: 'shù', dir: 'Kéo thẳng từ TRÊN → DƯỚI', sample: '中', meaning: 'ở giữa', path: 'M40 10 L40 62' },
  { id: 'pie', sym: '丿', name: 'Phẩy / Phiệt (撇)', pinyin: 'piě', dir: 'Vuốt cong chéo XUỐNG TRÁI', sample: '人', meaning: 'người', path: 'M52 12 Q44 38 18 60' },
  { id: 'na', sym: '㇏', name: 'Mác / Nại (捺)', pinyin: 'nà', dir: 'Kéo nhấn dày XUỐNG PHẢI', sample: '大', meaning: 'lớn', path: 'M24 14 Q42 42 66 58' },
  { id: 'dian', sym: '丶', name: 'Chấm / Điểm (点)', pinyin: 'diǎn', dir: 'Chấm giọt nước NGHIÊNG PHẢI', sample: '永', meaning: 'mãi mãi', path: 'M32 22 Q40 34 48 48' },
  { id: 'ti', sym: '㇀', name: 'Hất / Đề (提)', pinyin: 'tí', dir: 'Hất gọn chéo LÊN PHẢI', sample: '我', meaning: 'tôi', path: 'M16 52 L60 24' },
  { id: 'zhe', sym: '𠃍', name: 'Gập / Chiết (折)', pinyin: 'zhé', dir: 'Ngang phải rồi gập thẳng XUỐNG', sample: '口', meaning: 'miệng', path: 'M18 18 L58 18 L58 58' },
  { id: 'gou', sym: '亅', name: 'Móc / Câu (钩)', pinyin: 'gōu', dir: 'Kéo dọc rồi móc nhọn LÊN TRÁI', sample: '小', meaning: 'nhỏ', path: 'M44 10 L44 56 L26 44' }
]);

// =========================================================================
// 3. VIETNAMESE ALPHABET: ALL 29 LETTERS + 11 COMPOUND CONSONANTS + 6 TONES
// =========================================================================
export const VIETNAMESE_ALPHABET_29 = Object.freeze([
  { order: 1, upper: 'A', lower: 'a', type: 'vowel', nameVi: 'a', ipa: '/aː/', mouth: 'Há miệng rộng tự nhiên, lưỡi thả lỏng nằm thấp, kéo hơi rõ ràng.', stroke: 'Nét cong kín tròn đều kết hợp nét móc ngược bên phải (chữ a).', trap: 'Phân biệt rõ chữ a (không mũ) với ă (trăng khuyết) và â (mũ chóp).', examples: [{ word: 'Quả na', emoji: '🍈', note: 'nguyên âm a' }, { word: 'Con cá', emoji: '🐟', note: 'vần a + sắc' }, { word: 'Bông hoa', emoji: '🌸', note: 'vần oa' }] },
  { order: 2, upper: 'Ă', lower: 'ă', type: 'vowel', nameVi: 'á', ipa: '/a/', mouth: 'Há miệng vừa phải như a nhưng đọc NGẮN GỌN, luôn có âm cuối đi kèm.', stroke: 'Viết chữ a trước rồi thêm nét cong ngửa giống vầng trăng khuyết trên đầu.', trap: 'Chữ ă không đứng một mình tạo tiếng hoàn chỉnh — luôn ghép vần (ăn, ắt, ăng, ăm).', examples: [{ word: 'Mặt trăng', emoji: '🌙', note: 'vần ăng' }, { word: 'Con rắn', emoji: '🐍', note: 'vần ăn' }, { word: 'Đôi mắt', emoji: '👀', note: 'vần ắt' }] },
  { order: 3, upper: 'Â', lower: 'â', type: 'vowel', nameVi: 'ớ', ipa: '/ə/', mouth: 'Miệng mở nhỏ hơn a, phát âm ngắn ở giữa khoang miệng như ơ ngắn.', stroke: 'Viết chữ a rồi đội chiếc mũ nhọn hai nét chéo cân đối phía trên.', trap: 'Đừng nhầm dấu mũ ^ của chữ â với dấu trăng khuyết ˘ của chữ ă.', examples: [{ word: 'Con gấu', emoji: '🐻', note: 'vần âu' }, { word: 'Đám mây', emoji: '☁️', note: 'vần ây' }, { word: 'Cái cân', emoji: '⚖️', note: 'vần ân' }] },
  { order: 4, upper: 'B', lower: 'b', type: 'consonant', nameVi: 'bờ', ipa: '/ɓ/', mouth: 'Mím hai môi nhẹ rồi bật mở trong khoang miệng (âm môi hữu thanh ngọt).', stroke: 'Kéo nét khuyết trên cao xuống rồi vòng móc thắt nhỏ bên phải.', trap: 'Cẩn thận đừng viết ngược chữ b (bụng phải) thành chữ d (bụng trái).', examples: [{ word: 'Em bé', emoji: '👶', note: 'b + e + sắc' }, { word: 'Con bò', emoji: '🐮', note: 'b + o + huyền' }, { word: 'Quả bóng', emoji: '⚽', note: 'b + ong + sắc' }] },
  { order: 5, upper: 'C', lower: 'c', type: 'consonant', nameVi: 'cờ', ipa: '/k/', mouth: 'Nâng cuống lưỡi chạm vòm mềm rồi bật nhẹ không rung cổ họng.', stroke: 'Một nét cong trái hở sang phải đều tròn.', trap: 'Quy tắc vàng: C chỉ đứng trước a, ă, â, o, ô, ơ, u, ư (trước i, e, ê phải viết K!).', examples: [{ word: 'Con cá', emoji: '🐟', note: 'c trước a' }, { word: 'Con cua', emoji: '🦀', note: 'c trước u' }, { word: 'Cái cốc', emoji: '🥛', note: 'c trước ô' }] },
  { order: 6, upper: 'D', lower: 'd', type: 'consonant', nameVi: 'dờ', ipa: '/z ~ j/', mouth: 'Miền Bắc đọc /z/ (xì rung nhẹ), miền Nam đọc /j/ (lướt mềm).', stroke: 'Nét cong kín bên trái kết hợp nét thẳng dọc bên phải.', trap: 'Phân biệt chính tả D (dưa hấu, da) với GI (gió, gia đình) và R (rùa, rổ).', examples: [{ word: 'Quả dâu', emoji: '🍓', note: 'd + âu' }, { word: 'Con dê', emoji: '🐐', note: 'd + ê' }, { word: 'Quả dừa', emoji: '🥥', note: 'd + ưa + huyền' }] },
  { order: 7, upper: 'Đ', lower: 'đ', type: 'consonant', nameVi: 'đờ', ipa: '/ɗ/', mouth: 'Đầu lưỡi đặt sát chân răng trên rồi bật gọn chắc xuống dưới.', stroke: 'Viết chữ d hoàn chỉnh rồi gạch một nét ngang ngắn cắt thân trên.', trap: 'Đừng quên nét gạch ngang nhỏ trên thân — quên gạch sẽ biến thành chữ d!', examples: [{ word: 'Cái đèn', emoji: '💡', note: 'đ + en + huyền' }, { word: 'Quả đào', emoji: '🍑', note: 'đ + ao + huyền' }, { word: 'Đám mây', emoji: '☁️', note: 'đ + am + sắc' }] },
  { order: 8, upper: 'E', lower: 'e', type: 'vowel', nameVi: 'e', ipa: '/ɛ/', mouth: 'Mở miệng vừa, hai khóe môi kéo nhẹ sang ngang tự nhiên.', stroke: 'Nét cong phải nối cong trái hở sang bên phải.', trap: 'Nhớ ghép K, GH, NGH trước chữ E (kẹo, ghế, nghe) — không viết C, G, NG.', examples: [{ word: 'Em bé', emoji: '👶', note: 'nguyên âm e' }, { word: 'Con mèo', emoji: '🐱', note: 'vần eo' }, { word: 'Cây kem', emoji: '🍦', note: 'k + em' }] },
  { order: 9, upper: 'Ê', lower: 'ê', type: 'vowel', nameVi: 'ê', ipa: '/e/', mouth: 'Miệng khép hẹp hơn chữ e, khóe môi hơi căng ngang.', stroke: 'Viết chữ e rồi đội thêm mũ chóp nhọn cân đối trên đầu.', trap: 'Phân biệt e (không mũ) và ê (có mũ) để không sai nghĩa (bẹ vs bệ, me vs mê).', examples: [{ word: 'Con ếch', emoji: '🐸', note: 'vần êch' }, { word: 'Búp bê', emoji: '🪆', note: 'b + ê' }, { word: 'Quả lê', emoji: '🍐', note: 'l + ê' }] },
  { order: 10, upper: 'G', lower: 'g', type: 'consonant', nameVi: 'gờ', ipa: '/ɣ/', mouth: 'Mặt sau lưỡi nâng gần ngạc mềm, phát hơi êm có rung dây thanh.', stroke: 'Nét cong kín nối nét khuyết dưới vươn xuống dưới dòng kẻ.', trap: 'Quy tắc vàng: G đứng trước a, o, ô, ơ, u, ư; trước i, e, ê phải dùng GH (ghế, ghi)!', examples: [{ word: 'Con gà', emoji: '🐔', note: 'g trước a' }, { word: 'Con gấu', emoji: '🐻', note: 'g trước â' }, { word: 'Quả gấc', emoji: '🟠', note: 'g trước â' }] },
  { order: 11, upper: 'H', lower: 'h', type: 'consonant', nameVi: 'hờ', ipa: '/h/', mouth: 'Mở nhẹ miệng thổi luồng hơi ấm từ cổ họng ra tự nhiên.', stroke: 'Nét khuyết trên cao kết hợp nét móc hai đầu mềm mại.', trap: 'Viết đẹp nét móc hai đầu có độ rộng đều, chân móc chạm dòng kẻ ngang.', examples: [{ word: 'Bông hoa', emoji: '🌺', note: 'h + oa' }, { word: 'Con hổ', emoji: '🐯', note: 'h + ô + hỏi' }, { word: 'Quả hồng', emoji: '🍅', note: 'h + ông + huyền' }] },
  { order: 12, upper: 'I', lower: 'i', type: 'vowel', nameVi: 'i (ngắn)', ipa: '/i/', mouth: 'Khóe môi cười kéo ngang, đầu lưỡi nâng sát vòm trên.', stroke: 'Nét hất ngắn nối nét móc ngược, thêm dấu chấm tròn nhỏ trên đầu.', trap: 'Phân biệt chính tả i ngắn (kì, mì, bi) và y dài (y tá, ý kiến, quý).', examples: [{ word: 'Con khỉ', emoji: '🐒', note: 'kh + i + hỏi' }, { word: 'Quả bí', emoji: '🎃', note: 'b + i + sắc' }, { word: 'Viên bi', emoji: '🔮', note: 'b + i' }] },
  { order: 13, upper: 'K', lower: 'k', type: 'consonant', nameVi: 'ca', ipa: '/k/', mouth: 'Đọc giống hệt âm C (/k/), nâng cuống lưỡi bật nhẹ.', stroke: 'Nét khuyết trên cao kết hợp nét thắt nhỏ giữa thân rồi móc phải.', trap: 'Quy tắc bắt buộc: K CHỈ đứng trước i, e, ê (kiến, kẹo, kệ)!', examples: [{ word: 'Con kiến', emoji: '🐜', note: 'k trước i' }, { word: 'Cái kẹo', emoji: '🍬', note: 'k trước e' }, { word: 'Cây kéo', emoji: '✂️', note: 'k trước e' }] },
  { order: 14, upper: 'L', lower: 'l', type: 'consonant', nameVi: 'lờ', ipa: '/l/', mouth: 'Đầu lưỡi chạm nhẹ lợi trên, thả hơi thoát êm hai bên mép lưỡi.', stroke: 'Một nét khuyết trên vươn cao rồi móc hất nhẹ lên ở chân.', trap: 'Tránh nói ngọng L và N (quả lê ≠ quả nê, cái lá ≠ cái ná)!', examples: [{ word: 'Quả lê', emoji: '🍐', note: 'l + ê' }, { word: 'Chiếc lá', emoji: '🍃', note: 'l + a + sắc' }, { word: 'Con lợn', emoji: '🐷', note: 'l + ơn + nặng' }] },
  { order: 15, upper: 'M', lower: 'm', type: 'consonant', nameVi: 'mờ', ipa: '/m/', mouth: 'Khép nhẹ hai môi, ngân êm hơi qua mũi rồi mở miệng sang vần.', stroke: 'Hai nét móc xuôi nối tiếp nhau rồi kết bằng một nét móc hai đầu.', trap: 'Ba chân chữ m phải thẳng đều khoảng cách và chạm đúng đường kẻ.', examples: [{ word: 'Con mèo', emoji: '🐱', note: 'm + eo + huyền' }, { word: 'Quả mít', emoji: '🍈', note: 'm + it + sắc' }, { word: 'Mặt trời', emoji: '☀️', note: 'm + ăt + nặng' }] },
  { order: 16, upper: 'N', lower: 'n', type: 'consonant', nameVi: 'nờ', ipa: '/n/', mouth: 'Đầu lưỡi áp sát chân răng trên, hơi đi ra qua khoang mũi.', stroke: 'Một nét móc xuôi nối một nét móc hai đầu gọn gàng.', trap: 'Phân biệt thật kỹ N (nón, nắng, nai) với L (lúa, lá, lợn).', examples: [{ word: 'Con nai', emoji: '🦌', note: 'n + ai' }, { word: 'Cái nón', emoji: '👒', note: 'n + on + sắc' }, { word: 'Ông nắng', emoji: '☀️', note: 'n + ăng + sắc' }] },
  { order: 17, upper: 'O', lower: 'o', type: 'vowel', nameVi: 'o', ipa: '/ɔ/', mouth: 'Mở môi tròn đều như quả trứng gà (O tròn như quả trứng gà!).', stroke: 'Một nét cong kín tròn đều theo chiều ngược kim đồng hồ.', trap: 'Phân biệt 3 anh em O (tròn không mũ), Ô (đội nón), Ơ (có râu móc).', examples: [{ word: 'Con ong', emoji: '🐝', note: 'vần ong' }, { word: 'Con bò', emoji: '🐮', note: 'b + o + huyền' }, { word: 'Chùm nho', emoji: '🍇', note: 'nh + o' }] },
  { order: 18, upper: 'Ô', lower: 'ô', type: 'vowel', nameVi: 'ô', ipa: '/o/', mouth: 'Tròn môi gọn nhỏ hơn o, môi hơi chu nhẹ về phía trước.', stroke: 'Viết chữ o tròn đều rồi đội chiếc mũ nhọn cân đối trên đầu.', trap: '“Ô thì đội nón” — đặt mũ ngay chính giữa đỉnh chữ o.', examples: [{ word: 'Cái ô', emoji: '☂️', note: 'nguyên âm ô' }, { word: 'Xe ô tô', emoji: '🚗', note: 'ô + tô' }, { word: 'Con hổ', emoji: '🐯', note: 'h + ô + hỏi' }] },
  { order: 19, upper: 'Ơ', lower: 'ơ', type: 'vowel', nameVi: 'ơ', ipa: '/ɤ/', mouth: 'Mở môi tự nhiên không chu tròn, lưỡi đặt giữa khoang miệng.', stroke: 'Viết chữ o tròn đều rồi thêm dấu móc râu nhỏ ở góc trên phải.', trap: '“Ơ thì thêm râu” — móc râu nhỏ gọn bên phải, không viết quá to.', examples: [{ word: 'Quả bơ', emoji: '🥑', note: 'b + ơ' }, { word: 'Cái nơ', emoji: '🎀', note: 'n + ơ' }, { word: 'Lá cờ', emoji: '🇻🇳', note: 'c + ơ + huyền' }] },
  { order: 20, upper: 'P', lower: 'p', type: 'consonant', nameVi: 'pờ', ipa: '/p/', mouth: 'Mím chặt hai môi rồi bật gọn (thường xuất hiện trong PH hoặc cuối vần ap/op/ip).', stroke: 'Nét xiên ngắn, nét sổ thẳng kéo xuống dưới và nét móc hai đầu.', trap: 'Ở đầu từ thuần Việt, P hay đi cùng H tạo PH (phở, phố), hoặc từ mượn (pin, piano).', examples: [{ word: 'Đàn piano', emoji: '🎹', note: 'p đầu từ' }, { word: 'Cục pin', emoji: '🔋', note: 'p + in' }, { word: 'Đèn pin', emoji: '🔦', note: 'p + in' }] },
  { order: 21, upper: 'Q', lower: 'q', type: 'consonant', nameVi: 'cu / quờ', ipa: '/kw/', mouth: 'Bật nhẹ cuống lưỡi rồi tròn môi lướt âm u (luôn đi cùng chữ U -> QU).', stroke: 'Nét cong kín như chữ o kết hợp nét thẳng kéo sâu xuống dưới.', trap: 'Trong tiếng Việt Q LUÔN đi liền với U tạo tổ hợp QU (quả, quyển, quạt)!', examples: [{ word: 'Quả quýt', emoji: '🍊', note: 'qu + yt + sắc' }, { word: 'Cái quạt', emoji: '🪭', note: 'qu + at + nặng' }, { word: 'Con quạ', emoji: '🐦‍⬛', note: 'qu + a + nặng' }] },
  { order: 22, upper: 'R', lower: 'r', type: 'consonant', nameVi: 'rờ', ipa: '/ʐ ~ r/', mouth: 'Đầu lưỡi hơi uốn cong lên vòm trên, tạo độ rung/xát nhẹ đặc trưng.', stroke: 'Nét sổ xiên lên có vòng thắt nhỏ trên đỉnh rồi móc sang phải.', trap: 'Phân biệt rõ R (rùa, rổ, rau) với D (dưa) và GI (gió).', examples: [{ word: 'Con rùa', emoji: '🐢', note: 'r + ua + huyền' }, { word: 'Củ cà rốt', emoji: '🥕', note: 'r + ôt + sắc' }, { word: 'Bó rau', emoji: '🥬', note: 'r + au' }] },
  { order: 23, upper: 'S', lower: 's', type: 'consonant', nameVi: 'sờ (nặng)', ipa: '/ʂ/', mouth: 'Cong nhẹ đầu lưỡi hướng lên vòm trên rồi đẩy hơi xì dày.', stroke: 'Nét cong xiên lên có nút thắt nhỏ trên đỉnh nối nét cong phải.', trap: 'Phân biệt S (sao, sư tử, sách — uốn lưỡi) với X (xe đạp, xanh — xì nhẹ).', examples: [{ word: 'Ngôi sao', emoji: '⭐', note: 's + ao' }, { word: 'Con sóc', emoji: '🐿️', note: 's + oc + sắc' }, { word: 'Con sư tử', emoji: '🦁', note: 's + ư' }] },
  { order: 24, upper: 'T', lower: 't', type: 'consonant', nameVi: 'tờ', ipa: '/t/', mouth: 'Đầu lưỡi chạm nhẹ mặt sau răng trên rồi bật ra gọn không bật hơi mạnh.', stroke: 'Nét hất ngắn, nét móc ngược cao hơn thân chữ thường rồi gạch ngang nhỏ.', trap: 'Phân biệt T (không bật hơi: táo, tôm) với TH (bật hơi nhẹ: thỏ, thuyền).', examples: [{ word: 'Quả táo', emoji: '🍎', note: 't + ao + sắc' }, { word: 'Con tôm', emoji: '🦐', note: 't + ôm' }, { word: 'Đám mây trắng', emoji: '☁️', note: 't trong tr' }] },
  { order: 25, upper: 'U', lower: 'u', type: 'vowel', nameVi: 'u', ipa: '/u/', mouth: 'Chu tròn hai môi gọn nhỏ hướng ra phía trước, kéo âm êm.', stroke: 'Nét hất ngắn nối hai nét móc ngược đều nhau.', trap: 'Phân biệt chữ U (không râu) với Ư (có móc râu trên đầu bên phải).', examples: [{ word: 'Quả đu đủ', emoji: '🥭', note: 'đ + u' }, { word: 'Con cú', emoji: '🦉', note: 'c + u + sắc' }, { word: 'Mũ len', emoji: '🧢', note: 'm + u + ngã' }] },
  { order: 26, upper: 'Ư', lower: 'ư', type: 'vowel', nameVi: 'ư', ipa: '/ɯ/', mouth: 'Miệng mở ngang không chu môi (như cười nhẹ), đẩy mặt sau lưỡi cao.', stroke: 'Viết chữ u trước rồi thêm móc râu nhỏ ở nét phải phía trên.', trap: 'Âm /ɯ/ đặc trưng tuyệt đẹp của Tiếng Việt — KHÔNG chu môi khi đọc ư!', examples: [{ word: 'Con sư tử', emoji: '🦁', note: 's + ư' }, { word: 'Hộp sữa', emoji: '🥛', note: 's + ưa + ngã' }, { word: 'Quả dứa', emoji: '🍍', note: 'd + ưa + sắc' }] },
  { order: 27, upper: 'V', lower: 'v', type: 'consonant', nameVi: 'vờ', ipa: '/v/', mouth: 'Răng cửa trên chạm nhẹ môi dưới rồi phát âm rung dây thanh.', stroke: 'Nét móc hai đầu uốn tròn nối nét móc nhỏ thắt vòng ở đỉnh phải.', trap: 'Chú ý đừng đọc V thành D/J (con voi, con vịt — răng trên chạm môi dưới!).', examples: [{ word: 'Con voi', emoji: '🐘', note: 'v + oi' }, { word: 'Con vịt', emoji: '🦆', note: 'v + it + nặng' }, { word: 'Chiếc váy', emoji: '👗', note: 'v + ay + sắc' }] },
  { order: 28, upper: 'X', lower: 'x', type: 'consonant', nameVi: 'xờ (nhẹ)', ipa: '/s/', mouth: 'Hai hàm răng gần khép, đầu lưỡi thẳng không uốn, xì hơi nhẹ nhàng.', stroke: 'Hai nét cong phải và cong trái dựa lưng chạm nhau gọn gàng ở giữa.', trap: 'Phân biệt X (xe đạp, xanh, xoài) với S (sao, sông, sách).', examples: [{ word: 'Xe đạp', emoji: '🚲', note: 'x + e' }, { word: 'Quả xoài', emoji: '🥭', note: 'x + oai + huyền' }, { word: 'Màu xanh', emoji: '💚', note: 'x + anh' }] },
  { order: 29, upper: 'Y', lower: 'y', type: 'vowel', nameVi: 'i dài', ipa: '/i/', mouth: 'Đọc giống hệt chữ I ngắn — khóe miệng kéo ngang thanh thoát.', stroke: 'Nét hất ngắn, nét móc ngược nối nét khuyết dưới vươn mềm xuống.', trap: 'Y thường đứng sau nguyên âm (mây, cây, tay), đứng sau U (quý, thủy) hoặc đầu từ (y tá, yêu).', examples: [{ word: 'Cô y tá', emoji: '👩‍⚕️', note: 'y đứng đầu' }, { word: 'Chim yến', emoji: '🐦', note: 'yên + sắc' }, { word: 'Yêu thương', emoji: '💖', note: 'yêu' }] }
]);

export const VIETNAMESE_COMPOUND_CONSONANTS_11 = Object.freeze([
  { pair: 'ch', name: 'chờ nhẹ', rule: 'Đi với mọi nguyên âm', example: 'Con chó', emoji: '🐶' },
  { pair: 'gh', name: 'gờ ghép', rule: 'CHỈ đi trước i, e, ê', example: 'Cái ghế', emoji: '🪑' },
  { pair: 'gi', name: 'giờ', rule: 'Đọc nhẹ (gió, gia đình)', example: 'Cơn gió', emoji: '🌬️' },
  { pair: 'kh', name: 'khờ', rule: 'Xát cuống lưỡi êm', example: 'Con khỉ', emoji: '🐒' },
  { pair: 'ng', name: 'ngờ đơn', rule: 'Đi trước a, o, ô, ơ, u, ư', example: 'Con ngựa', emoji: '🐴' },
  { pair: 'ngh', name: 'ngờ ghép', rule: 'CHỈ đi trước i, e, ê', example: 'Củ nghệ', emoji: '🌿' },
  { pair: 'nh', name: 'nhờ', rule: 'Âm mũi vòm mềm', example: 'Ngôi nhà', emoji: '🏠' },
  { pair: 'ph', name: 'phờ', rule: 'Răng trên chạm môi dưới', example: 'Bát phở', emoji: '🍜' },
  { pair: 'qu', name: 'quờ', rule: 'Q luôn đi cùng U', example: 'Quả quýt', emoji: '🍊' },
  { pair: 'th', name: 'thờ', rule: 'Bật hơi nhẹ ở đầu lưỡi', example: 'Con thỏ', emoji: '🐰' },
  { pair: 'tr', name: 'trờ nặng', rule: 'Uốn nhẹ đầu lưỡi', example: 'Mặt trăng', emoji: '🌙' }
]);

export const VIETNAMESE_TONES_6 = Object.freeze([
  { tone: 1, name: 'Thanh Ngang', mark: '(không dấu)', sample: 'ba', meaning: 'số 3 / bố', desc: 'Đọc ngang đều, cao nhẹ tự nhiên', path: 'M8 26 L72 26' },
  { tone: 2, name: 'Thanh Huyền', mark: '̀', sample: 'bà', meaning: 'bà nội/ngoại', desc: 'Hạ giọng trầm xuống êm dịu', path: 'M8 30 L72 46' },
  { tone: 3, name: 'Thanh Sắc', mark: '́', sample: 'bá', meaning: 'bác / ôm', desc: 'Đẩy giọng vút cao nhanh rõ', path: 'M8 34 L72 10' },
  { tone: 4, name: 'Thanh Hỏi', mark: '̉', sample: 'bả', meaning: 'bả vai', desc: 'Hạ thấp rồi vòng uốn lên nhẹ', path: 'M8 28 Q34 54 72 30' },
  { tone: 5, name: 'Thanh Ngã', mark: '̃', sample: 'bã', meaning: 'bã mía', desc: 'Ngắt nhẹ cổ họng rồi bật vút cao', path: 'M8 30 Q30 42 42 26 T72 10' },
  { tone: 6, name: 'Thanh Nặng', mark: '̣', sample: 'bạ', meaning: 'danh bạ', desc: 'Rơi nhanh, ngắn và dứt khoát xuống thấp', path: 'M8 36 L58 56' }
]);
