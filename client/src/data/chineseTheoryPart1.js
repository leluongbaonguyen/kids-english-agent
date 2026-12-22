/**
 * chineseTheoryPart1.js — Bách Khoa Lý Thuyết Tiếng Trung Siêu Chi Tiết (Phần 1: Chuyên đề 1 → 5)
 * Bao phủ Sơ cấp HSK 1–2 → Trung cấp HSK 3–4 → Cao cấp HSK 5–6 & HSK 3.0 Bậc 7–9.
 * Song ngữ ZH ↔ VI kèm Bảng so sánh, Từ dấu hiệu, Mẹo ghi nhớ, Bẫy thi & Tự kiểm tra nhanh.
 */

export const CHINESE_THEORY_PART_1 = [
  {
    id: 'zh_pinyin_tones',
    order: 1,
    icon: '🎵',
    levelRange: 'HSK 1 → HSK 4',
    tier: 'basic',
    title: 'Ngữ Âm Pinyin, 4+1 Thanh Điệu, Biến Điệu Vàng & So Sánh Âm Việt',
    subtitle: '21 Initials, 36 Finals, Orthography, Tone Sandhi & Vietnamese Contrast',
    color: 'from-rose-500 to-amber-500',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    summary:
      'Nền tảng phát âm chuẩn Bắc Kinh: 21 thanh mẫu, 36 vận mẫu, chính tả y/w/ü/iu/ui/un, 4+1 thanh điệu, 5 quy tắc biến điệu (3+3, 3+3+3, 不, 一, 儿化) và đối chiếu trực diện các âm người Việt dễ sai nhất.',
    topics: [
      {
        id: 'zh_initials_finals_spelling',
        title: '1.1 Hệ thống Thanh mẫu (21), Vận mẫu (36) & 6 Quy tắc Chính tả Pinyin',
        level: 'HSK 1 → HSK 2',
        bilingualSummary:
          'ZH: 掌握21个声母、36个韵母及y/w/ü/iu/ui/un拼写规则。 | VI: Nắm vững 21 thanh mẫu, 36 vận mẫu và 6 quy tắc viết chính tả Pinyin chuẩn quốc tế.',
        signalWords: ['b/p d/t g/k j/q z/c zh/ch', 'j/q/x + ü → u', 'iu/ui/un', '隔音符号 (\')'],
        formulas: [
          '1. 6 cặp KHÔNG bật hơi vs BẬT HƠI: b/p | d/t | g/k | j/q | z/c | zh/ch',
          '2. j, q, x + ü → BỎ HAI CHẤM viết thành u (ju, qu, xu, juan, quan, xuan, jun, qun, xun — vẫn đọc /ü/!)',
          '3. n, l + ü → GIỮ NGUYÊN hai chấm (nü 女, lü 绿) để phân biệt với nu / lu!',
          '4. Viết tắt vận mẫu khi có thanh mẫu đứng trước: iou → iu (liù 六), uei → ui (duì 对), uen → un (lùn 论)',
          '5. Vị trí đặt dấu thanh: Ưu tiên a → o → e → i → u → ü (RIÊNG -iu đặt trên u: liù; -ui đặt trên i: duì!)',
          '6. Dấu cách âm (隔音符号 \'): Bắt buộc khi âm tiết thứ 2 bắt đầu bằng a, o, e để tránh đọc dính: 西安 Xī\'ān (≠ xiān 先), 女儿 nǚ\'ér, 酷爱 kù\'ài'
        ],
        details: [
          'Nhóm đầu lưỡi trước (z, c, s) thẳng lưỡi chạm sau răng trên; nhóm uốn lưỡi (zh, ch, sh, r) cuộn đầu lưỡi lên vòm cứng phía sau lợi.',
          'Chữ "i" sau 7 thanh mẫu z, c, s, zh, ch, sh, r KHÔNG đọc thành /i/ mà là nguyên âm đỉnh lưỡi gần âm "ư" (zi, ci, si, zhi, chi, shi, ri).',
          'Khi vận mẫu i, u, ü đứng độc lập không có thanh mẫu: i→y (yi, ya, yan, ying); u→w (wu, wa, wang); ü→yu (yu, yue, yuan, yun).',
          'Lưu ý "ian" đọc gần "iên" (天 tiān đọc gần "thiên", 年 nián gần "niên"), KHÔNG đọc thành "an"! Và "o" sau b/p/m/f có lướt nhẹ gần "ua/uô" (我 wǒ, 菠 bō).'
        ],
        comparisonTable: {
          title: 'Quy tắc viết tắt & đặt dấu thanh điệu Pinyin',
          headers: ['Dạng gốc', 'Sau thanh mẫu', 'Ví dụ đúng', 'Vị trí dấu thanh'],
          rows: [
            ['iou', '-iu', '六 liù, 九 jiǔ', 'Đặt trên U (liù)'],
            ['uei', '-ui', '对 duì, 水 shuǐ', 'Đặt trên I (duì)'],
            ['uen', '-un', '春 chūn, 论 lùn', 'Đặt trên U (chūn)'],
            ['j/q/x + ü', 'ju / qu / xu', '去 qù, 学 xué', 'Bỏ 2 chấm, vẫn tròn môi /ü/'],
            ['n/l + ü', 'nü / lü', '女 nǚ, 绿 lǜ', 'Giữ 2 chấm trên ü']
          ]
        },
        examples: [
          { zh: '去旅行', pinyin: 'qù lǚxíng', vi: '"q" bỏ hai chấm ü nhưng "l" bắt buộc giữ dấu ǚ' },
          { zh: '六点对不对？', pinyin: 'Liù diǎn duì bu duì?', vi: 'Dấu thanh -iu đặt trên u (liù), -ui đặt trên i (duì)' },
          { zh: '我想去西安旅游。', pinyin: "Wǒ xiǎng qù Xī'ān lǚyóu.", vi: "Dấu cách âm Xī'ān tránh đọc nhầm thành 先 xiān" }
        ],
        memoryTip: '💡 Mẹo đặt dấu: "Có a không tha; không a tìm o, e; i-u kề vai nhau → **đặt cho anh đứng sau**!" (liù → u, duì → i).',
        trap: '⚠️ Quên đọc tròn môi /ü/ sau j/q/x/y (去 qù, 学 xué, 鱼 yú) và đọc "b/d/g" thành âm Việt "b/đ/g" (đúng phải gần p/t/c không bật hơi!).',
        quickCheck: {
          q: 'Trong "去 qù", "绿 lǜ", "水 shuǐ", "牛 niú", từ nào GIỮ hai chấm ü và dấu thanh của "牛" nằm ở chữ nào?',
          a: '绿 lǜ giữ hai chấm ü; dấu thanh của 牛 nằm trên chữ "u" (niú).',
          explain: 'Sau n/l giữ nguyên ü; cặp iu đặt dấu trên nguyên âm đứng sau (u).'
        }
      },
      {
        id: 'zh_tone_sandhi',
        title: '1.2 4+1 Thanh Điệu, Nửa Thanh 3, Thanh Nhẹ & 4 Biến Điệu Vàng (变调)',
        level: 'HSK 1 → HSK 3',
        bilingualSummary:
          'ZH: 四声调值（55/35/214/51）与三声、不、一、轻声、儿化变调规则。 | VI: Làm chủ cao độ 4 thanh chính, nửa thanh 3, thanh nhẹ và toàn bộ biến điệu bắt buộc khi giao tiếp.',
        signalWords: ['3+3 → 2+3', '半三声 (21)', '不 → bú', '一 → yí / yì', '轻声', '儿化音'],
        formulas: [
          'Tứ thanh chuẩn (thang 1→5): T1 ā (55 cao ngang) | T2 á (35 đi lên) | T3 ǎ (214 trầm rồi lên) | T4 à (51 rơi mạnh dứt khoát)',
          'Biến điệu Thanh 3: 3 + 3 → 2 + 3 (你好 nǐ hǎo → đọc ní hǎo). Ba thanh 3 liền nhau tùy nhịp: [2+3]+3 → 2+2+3 (我很好 wó hén hǎo) | 3+[2+3] → 2+2+3 hoặc 3+2+3',
          'Nửa Thanh 3 (半三声 21): Thanh 3 đứng trước T1, T2, T4 hoặc Thanh nhẹ → CHỈ đọc nửa đi xuống trầm (21), KHÔNG vút lên!',
          'Biến điệu 不 (bù): Trước Thanh 4 → bú (不要 bú yào, 不是 bú shì) | Trước T1, T2, T3 → giữ bù (不吃 bù chī) | Kẹp giữa A 不 A → thanh nhẹ bu (好不好 hǎo bu hǎo)',
          'Biến điệu 一 (yī): Đứng riêng / số thứ tự / ngày tháng / cuối → yī (第一 dì yī) | Trước T4 → yí (一个 yí gè) | Trước T1, T2, T3 → yì (一天 yì tiān, 一起 yìqǐ)'
        ],
        details: [
          'Thanh nhẹ (轻声): Ngắn và nhẹ (~40% độ dài bình thường), không dấu thanh (妈妈 māma, 桌子 zhuōzi, 朋友 péngyou). Một số cặp ĐỔI NGHĨA nhờ thanh nhẹ: 东西 dōngxi (đồ vật) ≠ dōngxī (Đông-Tây); 买卖 mǎimai (buôn bán) ≠ mǎimài (mua và bán).',
          'Nhi hóa (儿化音): Chữ 儿 uốn lưỡi hòa vào vần trước, thường gặp trong khẩu ngữ Bắc Kinh: 这儿 zhèr, 哪儿 nǎr, 一点儿 yìdiǎnr, 好玩儿 hǎowánr, 花儿 huār.',
          'Chuỗi biến điệu với 啊 (a) cuối câu: Sau -n đọc "na" (真快啊 → na/ya); sau a/o/e/i/ü đọc "ya"; sau u/ao/ou đọc "wa".'
        ],
        comparisonTable: {
          title: 'Bảng tổng hợp biến điệu 不 & 一 (Siêu hay thi HSK 1–4)',
          headers: ['Chữ', 'Trước T1 / T2 / T3', 'Trước T4', 'Đứng riêng / Giữa A-A'],
          rows: [
            ['不 (gốc T4)', 'bù (不吃 / 不来 / 不买)', 'bú (不是 / 不要 / 不对)', 'A bu A (去不去 qù bu qù)'],
            ['一 (gốc T1)', 'yì (一天 / 一起 / 一直)', 'yí (一个 / 一次 / 一定)', 'yī (第一 / 星期一 / 123)']
          ]
        },
        examples: [
          { zh: '我不去，我一个人去买水果。', pinyin: 'Wǒ bú qù, wǒ yí gè rén qù mái shuíguǒ.', vi: 'Tổng hợp biến điệu: bú qù, yí gè, mái shuíguǒ' },
          { zh: '买东西要去东边还是西边？', pinyin: 'Mǎi dōngxi yào qù dōngbiān háishi xībiān?', vi: 'Phân biệt thanh nhẹ dōngxi (đồ vật) với dōngxī' },
          { zh: '今天天气真不错啊！一点儿也不冷。', pinyin: 'Jīntiān tiānqì zhēn bú cuò a! Yìdiǎnr yě bù lěng.', vi: 'bú cuò (T4→T2) + yìdiǎnr (一 trước T3→T4 + nhi hóa)' }
        ],
        memoryTip: '💡 Nhớ gọn: **Cả 一 và 不 trước THANH 4 đều leo lên THANH 2 (yí / bú)** để tránh 2 tiếng rơi nặng liên tiếp!',
        trap: '⚠️ Khi viết Pinyin chuẩn trong từ điển/đề thi, "你好" vẫn đánh dấu "nǐ hǎo" — chỉ đổi khi ĐỌC THỰC TẾ thành "ní hǎo"!',
        quickCheck: {
          q: 'Đọc đúng biến điệu của "一定 (yī dìng)" và "不对 (bù duì)" và "一直 (yī zhí)":',
          a: '一定 → yídìng • 不对 → bú duì • 一直 → yìzhí.',
          explain: 'dìng & duì là T4 → yí / bú; zhí là T2 → yì.'
        }
      },
      {
        id: 'zh_vi_phonetic_contrast',
        title: '1.3 Đối Chiếu Âm Người Việt Dễ Nhầm & Ngữ Điệu Câu Tiếng Trung',
        level: 'HSK 1 → HSK 4',
        bilingualSummary:
          'ZH: 对比越南语母语者最易混淆的声韵母与汉语语调。 | VI: Chữa dứt điểm 5 cụm âm người Việt phát âm sai nhiều nhất và nắm nhịp ngữ điệu câu tự nhiên.',
        signalWords: ['z/c/s vs zh/ch/sh vs j/q/x', 'bật hơi (giấy bay)', '-n vs -ng', 'Ngữ điệu'],
        formulas: [
          'Phân tách 3 cụm xì: z/c/s (thẳng lưỡi sau răng) | zh/ch/sh/r (cong đầu lưỡi lên vòm cứng) | j/q/x (mặt lưỡi ép ngạc, cười mỉm + đi với i/ü)',
          'Test bật hơi bằng tờ giấy mỏng: Đọc p, t, k, q, c, ch tờ giấy PHẢI bay rõ; đọc b, d, g, j, z, zh tờ giấy đứng yên!',
          'Phân biệt -n (lợi trên, ngắn gọn: án/ân/in) vs -ng (cuống họng, ngân vang: ang/âng/ing/ung): 山 shān ≠ 伤 shāng | 心 xīn ≠ 星 xīng'
        ],
        details: [
          'Tuyệt đối không đọc "j/q/x" như "ch/x" cong lưỡi tiếng Việt — hãy hạ đầu lưỡi chạm mặt sau RĂNG DƯỚI rồi nở nụ cười mỉm nhẹ!',
          'Trong câu tiếng Trung, **thanh điệu từng chữ luôn giữ nguyên đường nét**, còn ngữ điệu toàn câu (hỏi, ngạc nhiên, nhấn mạnh) thể hiện qua **tổng biên độ cao–thấp và tốc độ** của cả câu (khác tiếng Anh có thể tự do nâng giọng bất kỳ chữ nào!).',
          'Nhóm âm đặc biệt: "r" (uốn lưỡi nhẹ, không rung kiểu r-r-r Việt); "h" (xát sâu cuống họng giữa h và kh nhẹ); "e" (ưa/ơ sâu ở cổ, KHÔNG đọc thành "ê" tiếng Việt!).'
        ],
        comparisonTable: {
          title: '5 cặp âm tối thiểu người Việt hay đọc lẫn',
          headers: ['Cặp âm', 'Chữ A', 'Chữ B', 'Điểm khác cốt lõi'],
          rows: [
            ['z vs zh', '早 zǎo (sớm)', '找 zhǎo (tìm)', 'z thẳng lưỡi / zh uốn lưỡi'],
            ['c vs ch', '菜 cài (rau)', '茶 chá (trà)', 'c thẳng + gió / ch cong + gió'],
            ['s vs sh vs x', '三 sān / 四 sì', '山 shān / 是 shì', 's thẳng / sh cong / x cười mỉm'],
            ['-n vs -ng', '心 xīn (tim)', '星 xīng (sao)', '-n đóng lợi / -ng ngân cuống họng'],
            ['b vs p', '八 bā (8)', '爬 pá (leo)', 'b không gió / p bật gió mạnh']
          ]
        },
        examples: [
          { zh: '四是四，十是十，十四是十四，四十是四十。', pinyin: 'Sì shì sì, shí shì shí, shísì shì shísì, sìshí shì sìshí.', vi: 'Bài luyện xoắn lưỡi kinh điển phân biệt s (thẳng) vs sh (cong)' },
          { zh: '哥哥喝咖啡，弟弟吃饺子。', pinyin: 'Gēge hē kāfēi, dìdi chī jiǎozi.', vi: 'Gē (cưa), hē (khưa nhẹ), kā (kha gió), dì (tị), chī (chư cong)' }
        ],
        memoryTip: '💡 Mẹo 3 giây phân biệt **shi vs si vs xi**: si (nhe răng cười) • shi (chu môi uốn lưỡi) • xi (lưỡi chạm răng dưới, cười mỉm)!',
        trap: '⚠️ Đọc "是 shì" thành "sự" không cong lưỡi hoặc đọc "吃 chī" thành "chi" là lỗi số 1 khiến người Trung nghe không hiểu!',
        quickCheck: {
          q: 'Phân biệt nghĩa khi nghe: "shū" (cong lưỡi) vs "xū" (mặt lưỡi) và "bā" vs "pā":',
          a: 'shū = 书 (sách), xū = 需 (cần); bā = 八 (số 8), pā = 趴 (nằm sấp).',
          explain: 'Khác biệt vị trí lưỡi & bật hơi quyết định hoàn toàn nghĩa từ trong tiếng Trung.'
        }
      }
    ]
  },
  {
    id: 'zh_characters_radicals',
    order: 2,
    icon: '✍️',
    levelRange: 'HSK 1 → HSK 6',
    tier: 'basic',
    title: 'Bút Thuận, Lục Thư, Giản/Phồn Thể, Chữ Đa Âm & Chữ Gần Giống',
    subtitle: 'Stroke Order, Six Scripts (六书), Simplified↔Traditional, Polyphonic & Look-alikes',
    color: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    summary:
      'Làm chủ 8 nét Vĩnh Tự, 7 quy tắc bút thuận chuẩn, Lục Thư tạo chữ (>80% Hình thanh), quy luật Giản Thể ↔ Phồn Thể, 20 chữ đa âm (多音字) và 12 cặp chữ gần giống (形近字) hay thi nhất HSK.',
    topics: [
      {
        id: 'zh_stroke_order',
        title: '2.1 8 Nét Cơ Bản (永字八法) & 7 Quy Tắc Vàng Bút Thuận (笔顺规则)',
        level: 'HSK 1 → HSK 3',
        bilingualSummary:
          'ZH: 掌握“永字八法”与七大标准笔顺规则。 | VI: Nắm vững 8 nét nền tảng và 7 quy tắc viết bút thuận giúp viết đẹp, nhanh và gõ/tra chữ chuẩn.',
        signalWords: ['点 横 竖 撇 捺 提 钩 折', '先横后竖', '先里后封口', '辶 sau cùng'],
        formulas: [
          '1. Ngang trước Sổ sau: 十, 干, 王  |  2. Phẩy trước Mác sau: 人, 八, 天, 文',
          '3. Trên trước Dưới sau: 三, 言, 早, 客  |  4. Trái trước Phải sau: 你, 好, 明, 河',
          '5. Ngoài trước Trong sau: 月, 同, 周, 风  |  6. Vào nhà trước Đóng cửa sau: 国, 回, 园, 因',
          '7. Giữa trước Hai bên sau (cấu trúc đối xứng): 小, 水, 山, 办'
        ],
        details: [
          'Chữ 永 (vĩnh — mãi mãi) hội tụ đủ 8 nét cơ bản của thư pháp Hán tự: Chấm (点), Ngang (横), Sổ (竖), Móc (钩), Hất (提), Phẩy dài (长撇), Phẩy ngắn (短撇), Mác (捺).',
          'Quy tắc ĐẶC BIỆT cho bộ Quay bước 辶 (xước) & 廴 (dẫn): LUÔN viết phần BÊN TRONG trước, sau đó mới viết bộ 辶 bọc ngoài sau cùng (这, 送, 远, 道, 建)!',
          'Quy tắc dấu chấm (点): Chấm nằm trên/trái viết trước (文, 六, 主); chấm nằm góc trên phải hoặc bên trong (我, 玉, 戈, 书) thường viết SAU CÙNG!'
        ],
        comparisonTable: {
          title: '3 ngoại lệ bút thuận hay viết sai nhất',
          headers: ['Chữ / Bộ', 'Thứ tự ĐÚNG ✅', 'Lỗi hay gặp ❌'],
          rows: [
            ['辶 (这, 道, 送)', 'Viết phần trong trước → 辶 cuối cùng', 'Viết 辶 trước rồi nhét ruột'],
            ['必 (tất yếu)', 'Chấm giữa → phẩy → nằm móc → 2 chấm', 'Viết 心 trước rồi phẩy cắt qua'],
            ['方 (phương)', 'Chấm → ngang → ngang-gập-móc → phẩy', 'Viết phẩy trước móc']
          ]
        },
        examples: [
          { zh: '国家 · 永远 · 知道', pinyin: 'guójiā · yǒngyuǎn · zhīdào', vi: '国 (đóng đáy cuối), 永 (8 nét gốc), 道 (viết 首 trước 辶 sau)' },
          { zh: '小心 · 建设 · 顺利', pinyin: 'xiǎoxīn · jiànshè · shùnlì', vi: '小 (giữa trước hai bên sau), 建 (phần trong trước 廴 sau)' }
        ],
        memoryTip: '💡 Luyện viết trên ô Mễ Tự Cách (米字格): tưởng tượng chữ nằm trong **9 cung (Cửu Cung Cách)** — nét chính luôn cân đối vào tâm!',
        trap: '⚠️ Nhiều người viết chữ 口 (miệng) hoặc 国 (nước) bằng 1 nét liên hoàn kiểu chữ Latin — chuẩn phải tách rõ: Sổ trái → Ngang gập phải → Ruột trong → Đóng ngang đáy!',
        quickCheck: {
          q: 'Chữ "这 (zhè)" và "国 (guó)" nét nào được viết cuối cùng?',
          a: '这: viết bộ 辶 sau cùng (chấm → ngang-gập-gập-phẩy → mác). 国: nét ngang đóng đáy cuối cùng.',
          explain: 'Đúng quy tắc "nội trước ngoại sau" của 辶 và "vào nhà trước đóng cửa sau" của 囗.'
        }
      },
      {
        id: 'zh_liushu_simplified',
        title: '2.2 Phương Pháp Lục Thư (六书) & Quy Luật Giản Thể ↔ Phồn Thể',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 六书造字法（80%为形声字）与简繁系统对应规律。 | VI: Hiểu cấu tạo Hình Thanh (chiếm >80% chữ Hán) và quy luật Giản ↔ Phồn giúp nhớ mặt chữ nhanh gấp 5 lần.',
        signalWords: ['象形', '指事', '会意', '形声', '简体 ↔ 繁體', '义符 + 声符'],
        formulas: [
          'Tượng hình (象形): Mô phỏng vật thật (日 mặt trời, 月 trăng, 山 núi, 水 nước, 火 lửa, 木 cây, 马 ngựa)',
          'Chỉ sự (指事): Thêm ký hiệu trừu tượng (上 trên, 下 dưới, 本 gốc cây, 末 ngọn cây, 刃 lưỡi dao)',
          'Hội ý (会意): Ghép 2+ bộ sinh nghĩa mới (休 = 人+木 nghỉ ngơi; 明 = 日+月 sáng; 看 = 手+目 che mắt nhìn)',
          'Hình thanh (形声 — >80% chữ Hán!): [Bộ thủ chỉ NGHĨA 义符] + [Thành phần chỉ ÂM 声符] (妈=女+马, 晴=日+青, 河=氵+可)',
          'Quy luật Giản ↔ Phồn: 讠↔言 | 钅↔金 | 门↔門 | 贝↔貝 | 车↔車 | 马↔馬 | 饣↔食 | 纟↔糹 | 见↔見 | 鱼↔魚 | 鸟↔鳥'
        ],
        details: [
          'Chiến lược nhớ 3,000+ chữ Hán siêu tốc: Học thuộc 50 bộ thủ chỉ nghĩa + cụm thanh biểu (vd: 包 → 抱 ôm, 跑 chạy, 饱 no, 泡 ngâm, 炮 pháo, 袍 áo choàng!).',
          'Chuyển chú (转注) & Giả tá (假借): Hai phép còn lại trong Lục Thư (vd: 考↔老; mượn 我/来 làm từ trừu tượng).',
          'Chú ý hiện tượng **1 giản ↔ nhiều phồn** (合并字): 发 = 發 (phát triển) + 髮 (tóc); 面 = 面 (mặt) + 麵 (mì); 后 = 后 (hoàng hậu) + 後 (sau); 干 = 干 (khô/làm) + 乾 + 幹; 里 = 里 (dặm) + 裏 (bên trong).'
        ],
        comparisonTable: {
          title: 'Gia đình chữ Hình Thanh từ thanh biểu 青 (qīng)',
          headers: ['Chữ Hán', 'Bộ thủ nghĩa', 'Pinyin & Hán–Việt', 'Nghĩa'],
          rows: [
            ['清', '氵 (nước)', 'qīng (Thanh)', 'trong sạch, thanh khiết'],
            ['晴', '日 (mặt trời)', 'qíng (Tình)', 'trời nắng, quang đãng'],
            ['情', '忄 (tâm lý)', 'qíng (Tình)', 'tình cảm, cảm xúc'],
            ['请', '讠 (lời nói)', 'qǐng (Thỉnh)', 'mời, xin, vui lòng'],
            ['精', '米 (gạo tinh)', 'jīng (Tinh)', 'tinh hoa, tinh xảo']
          ]
        },
        examples: [
          { zh: '清水 · 晴天 · 热情 · 请坐 · 精彩', pinyin: 'qīngshuǐ · qíngtiān · rèqíng · qǐngzuò · jīngcǎi', vi: 'Đổi bộ thủ chỉ nghĩa để suy ra nghĩa cả họ từ có chung 青' },
          { zh: '简体: 学习汉语 ↔ 繁體: 學習漢語', pinyin: 'xuéxí Hànyǔ', vi: 'Đối chiếu Giản thể (Đại lục/HSK) ↔ Phồn thể (Đài Loan/Hồng Kông)' }
        ],
        memoryTip: '💡 Gặp chữ Hán lạ → **chặt đôi**: 1 nửa đoán **NGHĨA** (bộ thủ), 1 nửa đoán **ÂM** (thanh biểu) → trúng >70% khi đọc báo!',
        trap: '⚠️ Đừng máy móc đổi ngược Giản→Phồn! "头发 (tóc)" phải là 頭髮 chứ KHÔNG phải 頭發; "吃面 (ăn mì)" là 吃麵 chứ KHÔNG phải 吃面!',
        quickCheck: {
          q: 'Nhìn bộ thủ, đoán nhanh nghĩa 3 chữ ghép từ 包 (bāo): 跑, 饱, 抱.',
          a: '跑 (足 chân → chạy), 饱 (饣 ăn → no), 抱 (扌 tay → ôm).',
          explain: 'Đúng nguyên tắc Hình Thanh: bộ thủ giữ nghĩa gốc, phần 包 gợi âm gần /bao/pao/.'
        }
      },
      {
        id: 'zh_polyphonic_lookalikes',
        title: '2.3 18 Chữ Đa Âm (多音字) Hay Thi Nhất & 12 Cặp Chữ Gần Giống (形近字)',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 辨析高频多音字与形近字，避免阅读与听写失误。 | VI: Phân biệt rạch ròi chữ đa âm và các cặp chữ nhìn suýt giống nhau — bí kíp ăn trọn điểm Đọc hiểu HSK 3–6.',
        signalWords: ['多音字', '形近字', '得 dé/de/děi', '还 hái/huán', '行 xíng/háng', '长 cháng/zhǎng'],
        formulas: [
          '得: de (bổ ngữ: 跑得快) | děi (phải: 我得走了) | dé (đạt được: 得到)',
          '还: hái (vẫn/còn: 还是) | huán (trả lại: 还书)  |  行: xíng (đi/được: 不行) | háng (ngành/ngân hàng: 银行)',
          '长: cháng (dài: 长城) | zhǎng (mọc/trưởng: 长大, 校长)  |  乐: lè (vui: 快乐) | yuè (âm nhạc: 音乐)',
          '重: zhòng (nặng/quan trọng) | chóng (lặp lại: 重新)  |  数: shù (con số: 数学) | shǔ (đếm: 数星星)',
          '觉: jué (cảm thấy: 觉得) | jiào (ngủ: 睡觉)  |  差: chà (kém) | chā (chênh lệch) | chāi (sai phái: 出差)'
        ],
        details: [
          'Thêm các chữ đa âm cực hay gặp ở HSK 4–6: 地 (dì đất / de trạng từ), 着 (zhe duy trì / zháo trúng, ngủ được / zhuó), 发 (fā phát / fà tóc), 干 (gān khô / gàn làm), 假 (jiǎ giả / jià nghỉ), 教 (jiāo dạy / jiào giáo dục), 倒 (dǎo ngã / dào rót, ngược), 调 (tiáo điều chỉnh / diào giọng điệu), 转 (zhuǎn rẽ / zhuàn xoay), 中 (zhōng giữa / zhòng trúng đích), 难 (nán khó / nàn tai nạn), 便 (biàn tiện / pián rẻ).',
          '12 cặp chữ GẦN GIỐNG (形近字) phải nhìn kỹ từng nét: 未 (mạt/chưa — trên NGẮN) vs 末 (cuối — trên DÀI) | 己 (jǐ bản thân — hở) vs 已 (yǐ đã — hở nửa) vs 巳 (sì — kín!) | 买 (mua) vs 卖 (bán — thêm chữ 十 trên đầu) | 大 (to) vs 太 (quá) vs 犬 (chó) | 午 (trưa — không lòi đầu) vs 牛 (trâu — lòi nét sổ trên) | 找 (tìm) vs 我 (tôi) | 休 (nghỉ) vs 体 (thể) | 天 (trời) vs 夫 (chồng).'
        ],
        comparisonTable: {
          title: 'Bảng bẫy 6 chữ Đa Âm xuất hiện dày đặc nhất HSK 1–5',
          headers: ['Chữ', 'Âm đọc 1 + VD', 'Âm đọc 2 + VD', 'Âm đọc 3 (nếu có)'],
          rows: [
            ['得', 'de (说得好)', 'děi (我得去)', 'dé (得到机会)'],
            ['还', 'hái (还要)', 'huán (还钱)', '—'],
            ['长', 'cháng (长短)', 'zhǎng (成长 / 家长)', '—'],
            ['差', 'chà (太差)', 'chā (差别)', 'chāi (出差 công tác)'],
            ['便', 'biàn (方便)', 'pián (便宜 rẻ)', '—'],
            ['中', 'zhōng (中国)', 'zhòng (中奖 trúng giải)', '—']
          ]
        },
        examples: [
          { zh: '我得早点儿回家，不然明天得不到好成绩。', pinyin: 'Wǒ děi zǎodiǎnr huí jiā, bùrán míngtiān dé bú dào hǎo chéngjì.', vi: 'Phân biệt děi (phải) vs dé (đạt được)' },
          { zh: '她去银行取钱，觉得这个行业很不错。', pinyin: 'Tā qù yínháng qǔ qián, juéde zhège hángyè hěn bú cuò.', vi: '银行 & 行业 đọc háng (ngành/hàng), khác 不行 xíng' }
        ],
        memoryTip: '💡 Mẹo nhớ 未 vs 末: **M**ột cành trên **dài** là **M**ạt (末 cuối); trên **ngắn** chưa mọc hết là **V**ị (未 chưa)!',
        trap: '⚠️ Đọc "出差 (đi công tác)" là "chū chà" ❌ → ĐÚNG phải là "chū chāi"! Và đọc "便宜 (rẻ)" là "biàn yí" ❌ → ĐÚNG là "piányi"!',
        quickCheck: {
          q: 'Đọc đúng Pinyin 2 chữ "长" và 2 chữ "重" trong: "校长希望重新设计长远的计划。"',
          a: '校长 (xiàozhǎng), 重新 (chóngxīn), 长远 (chángyuǎn).',
          explain: '长 (trưởng/hiệu trưởng → zhǎng; dài lâu → cháng); 重 (làm lại → chóng).'
        }
      }
    ]
  },
  {
    id: 'zh_sentence_order',
    order: 3,
    icon: '🧱',
    levelRange: 'HSK 1 → HSK 4',
    tier: 'basic',
    title: 'Trật Tự Câu Vàng, 5 Câu Hỏi, Số Đếm, Ngày Giờ & Tiền Tệ',
    subtitle: 'Word Order, Modifier-Head, Questions, Numbers, Dates, Time & Currency',
    color: 'from-cyan-500 to-blue-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Nguyên tắc vàng "Thành phần phụ TRƯỚC, Trung tâm SAU" ngược tiếng Việt: khung câu chuẩn S + Thời gian + Địa điểm + Với ai + V + O, toàn bộ 5 dạng câu hỏi, và hệ thống số đếm (两 vs 二), phân số, %, tiền tệ & ước lượng.',
    topics: [
      {
        id: 'zh_word_order_core',
        title: '3.1 Công Thức Trật Tự Câu Đỉnh Cao (S + Thời gian + Địa điểm + Với ai + V + O)',
        level: 'HSK 1 → HSK 4',
        bilingualSummary:
          'ZH: 汉语核心语序：修饰语在前，中心语在后；时间地点由大到小。 | VI: Thành phần phụ đứng trước hạt nhân, thời gian–địa điểm luôn từ LỚN đến NHỎ (ngược 100% tiếng Việt).',
        signalWords: ['S + 时间 + 在地点 + 跟谁 + V + O', 'Định ngữ + 的 + N', 'Lớn → Nhỏ'],
        formulas: [
          'Khung câu chuẩn: [Chủ ngữ S] + [Thời gian] + [Địa điểm 在...] + [Phương thức/Cùng ai 跟...] + [Động từ V] + [Tân ngữ O]',
          'Từ chỉ thời gian đứng TRƯỚC động từ (sau S hoặc đầu câu) — tuyệt đối KHÔNG ném cuối câu như tiếng Anh/Việt!',
          'Định ngữ + 的 + [Danh từ trung tâm]: "người bạn tôi quen hôm qua" → "我昨天认识的朋友"',
          'Thứ tự Thời gian & Địa điểm: LUÔN từ LỚN → NHỎ (Năm → Tháng → Ngày → Giờ | Quốc gia → Tỉnh/Thành → Quận → Đường → Số nhà)'
        ],
        details: [
          'NGOẠI LỆ ĐỊA ĐIỂM SAU ĐỘNG TỪ (V + 在/到/给 + Nơi chốn): Chỉ áp dụng cho động từ tĩnh tại hoặc chuyển dời điểm đến như 住 (sống ở), 坐 (ngồi), 放 (đặt), 站 (đứng), 到 (đến), 送 (gửi): 我住在北京, 坐在椅子上, 送到公司.',
          'Với hành động sinh hoạt thường (ăn, học, làm việc, xem phim, ngủ), BẮT BUỘC đặt 在 + Nơi chốn TRƯỚC động từ (我在家吃饭, KHÔNG nói 我吃饭在家!).',
          'Vị trí trạng từ phủ định (不/没) và năng nguyện (想/要/能): Đứng TRƯỚC cụm 在/跟 (我不想在饭馆吃饭).'
        ],
        comparisonTable: {
          title: 'Đối chiếu trật tự Tiếng Việt vs Tiếng Trung',
          headers: ['Ý tiếng Việt', 'Lỗi dịch từng chữ ❌', 'Tiếng Trung chuẩn ✅'],
          rows: [
            ['Tôi ăn cơm ở nhà hôm nay', '我吃饭在家今天', '今天我在家吃饭'],
            ['Cuốn sách tôi mua hôm qua', '书我买昨天', '我昨天买的书'],
            ['Ngày 22/12/2026', '22日12月2026年', '2026年12月22日'],
            ['Gọi điện cho mẹ', '打电话给妈妈 (tự nhiên hơn)', '给妈妈打电话']
          ]
        },
        examples: [
          { zh: '我明天上午九点在图书馆跟朋友一起学习汉语。', pinyin: 'Wǒ míngtiān shàngwǔ jiǔ diǎn zài túshūguǎn gēn péngyou yìqǐ xuéxí Hànyǔ.', vi: 'Chuẩn đủ 6 vị trí: S + Thời gian + Địa điểm + Với ai + Phó từ + V + O' },
          { zh: '2026年12月22日 · 中国北京市海淀区', pinyin: '2026 nián 12 yuè 22 rì · Zhōngguó Běijīng shì Hǎidiàn qū', vi: 'Chuẩn từ LỚN → NHỎ' }
        ],
        memoryTip: '💡 Mẹo 4 chữ tiếng Việt: **"Ai — Khi nào — Ở đâu — Làm gì"** (bê nguyên thời gian & địa điểm lên trước hành động)!',
        trap: '⚠️ Lỗi số 1 của người Việt: "我吃饭在饭馆" ❌ → ĐÚNG: "我在饭馆吃饭" ✅. Nhớ ngoại lệ duy nhất sau động từ là 住/坐/站/放/到/送 + 在/到!',
        quickCheck: {
          q: 'Sắp xếp thành câu chuẩn: [看电影 / 我 / 晚上八点 / 跟妹妹 / 在电影院].',
          a: '我晚上八点在电影院跟妹妹看电影。',
          explain: 'S (我) + Thời gian (晚上八点) + Địa điểm (在电影院) + Với ai (跟妹妹) + V+O (看电影).'
        }
      },
      {
        id: 'zh_question_types',
        title: '3.2 Toàn Bộ 5 Dạng Câu Hỏi & Câu Hỏi Ngược Nhấn Mạnh',
        level: 'HSK 1 → HSK 4',
        bilingualSummary:
          'ZH: 五大疑问句型：吗、正反、特指、选择（还是）与反问句。 | VI: Nắm trọn 5 dạng câu hỏi tiếng Trung — đặc biệt KHÔNG đảo vị trí từ hỏi và KHÔNG thêm 吗 thừa!',
        signalWords: ['吗', 'V不V / 有没有', '什么/谁/哪儿', '还是 vs 或者', '难道...吗?'],
        formulas: [
          '1. Có/Không: Trần thuật + 吗? (你是学生吗？)',
          '2. Chính Phản: V 不 V / Adj 不 Adj / 有没有 / 是不是 (你去不去？ / 有没有时间？ — CẤM thêm 吗 ở cuối!)',
          '3. Đại từ nghi vấn (谁, 什么, 哪儿, 几, 多少, 怎么, 为什么): Đặt NGAY VỊ TRÍ thông tin cần hỏi (KHÔNG đảo lên đầu câu!)',
          '4. Lựa chọn: A 还是 B? (dùng trong câu hỏi) ≠ 或者 (dùng trong câu khẳng định!)',
          '5. Ngược nhấn mạnh (反问句): 难道……吗？ / 不是……吗？ (Chẳng lẽ... sao? / Chẳng phải... sao?)'
        ],
        details: [
          'Phân biệt 几 (jǐ) vs 多少 (duōshao): 几 hỏi số nhỏ (<10) và BẮT BUỘC kèm lượng từ (几本书? 几点?); 多少 hỏi mọi số lượng lớn/nhỏ và có thể bỏ lượng từ (多少人? 多少钱?).',
          'Phân biệt 怎么 (thế nào về phương thức / "sao lại" ngạc nhiên) vs 怎么样 (đánh giá chất lượng/tình trạng ra sao — thường đứng cuối câu: 这件衣服怎么样?).',
          'Phân biệt 哪里 / 哪儿 (ở đâu, nơi nào — từ Hán–Việt lịch sự 哪里 khi khen tặng = "đâu có, quá khen!").'
        ],
        comparisonTable: {
          title: 'Phân biệt nhanh 还是 vs 或者 & 怎么 vs 怎么样',
          headers: ['Cặp', 'Dùng cho câu', 'Ví dụ đúng'],
          rows: [
            ['还是', 'Câu hỏi lựa chọn (hoặc gián tiếp chưa rõ)', '你喝茶还是咖啡？ / 我不知道他去还是不去。'],
            ['或者', 'Câu trần thuật khẳng định', '今天或者明天都可以。'],
            ['怎么', 'Hỏi cách làm / nguyên nhân ngạc nhiên', '这个字怎么写？ / 你怎么没来？'],
            ['怎么样', 'Hỏi cảm nhận / chất lượng / đề nghị', '这部电影怎么样？']
          ]
        },
        examples: [
          { zh: '你想喝茶还是喝咖啡？', pinyin: 'Nǐ xiǎng hē chá háishi hē kāfēi?', vi: 'Câu hỏi lựa chọn bắt buộc dùng 还是' },
          { zh: '你明天去不去学校？', pinyin: 'Nǐ míngtiān qù bu qù xuéxiào?', vi: 'Chính phản: cấm thêm 吗 ở cuối' },
          { zh: '难道你连自己的生日都忘了吗？', pinyin: 'Nándào nǐ lián zìjǐ de shēngrì dōu wàng le ma?', vi: 'Câu hỏi ngược 难道...吗? nhấn mạnh kinh ngạc' }
        ],
        memoryTip: '💡 Nguyên tắc chống lặp "吗": Một câu hỏi **chỉ có 1 động cơ hỏi** — đã có 什么/谁/哪儿/是不是/还是 thì **TUYỆT ĐỐI bỏ 吗**!',
        trap: '⚠️ "你去不去吗？" ❌, "你想吃什么吗？" ❌, "今天你去还是他去或者我去？" ❌!',
        quickCheck: {
          q: 'Chọn đúng: "周末我打算去爬山___去看电影。" (还是 / 或者)',
          a: '或者.',
          explain: 'Đây là câu trần thuật khẳng định ("hoặc... hoặc..."), không phải câu hỏi lựa chọn.'
        }
      },
      {
        id: 'zh_numbers_time_money',
        title: '3.3 Số Đếm (两 vs 二), Vạn/Ức, Phân Số, %, Tiền Tệ & Ước Lượng',
        level: 'HSK 1 → HSK 4',
        bilingualSummary:
          'ZH: 掌握“二/两”、万/亿进制、分数、百分比、时间货币与约数表达。 | VI: Quy tắc đọc số theo hệ 4 chữ số (万/亿), phân biệt 二 và 两, cách nói giờ, tiền tệ (块/毛/分) và ước lượng chuẩn Trung Quốc.',
        signalWords: ['二 vs 两', '万 (10,000) / 亿 (100,000,000)', '三分之二', '百分之五十', '多 / 左右 / 大约'],
        formulas: [
          'Hệ 4 số: 万 (wàn = 10.000) | 十万 (100.000) | 百万 (1.000.000) | 千万 (10.000.000) | 亿 (yì = 100.000.000)',
          '二 vs 两: Đếm số/thứ tự/điện thoại/năm/thập phân → 二 (第二, 十二, 22 = 二十二) | Trước lượng từ / 百/千/万/亿 → 两 (两个人, 两本书, 两千)',
          'Phân số & Phần trăm: Mẫu số + 分之 + Tử số (2/3 = 三分之二) | % = 百分之 + Số (85% = 百分之八十五)',
          'Giờ giấc: 3:05 (三点零五分) | 3:15 (三点一刻 / 十五分) | 3:30 (三点半) | 3:45 (差一刻四点 / 三点四十五分)',
          'Tiền tệ (viết ↔ nói): 元 (圆) ↔ 块 (kuài) | 角 ↔ 毛 (máo) | 分 (fēn) — ¥12.50 = 十二块五(毛)',
          'Ước lượng: 大约 / 左右 (khoảng: 三十岁左右) | 多 (hơn: 十多个人 [số tròn + 多 + LT] vs 一块多钱 [số lẻ + LT + 多!])'
        ],
        details: [
          'Cực hay nhầm vị trí chữ 多 (hơn): Với số tận cùng 0 (10, 20, 100, 1000) → đặt 多 TRƯỚC lượng từ (二十多本书 = hơn 20 cuốn). Với số có đơn vị lẻ 1–9 → đặt 多 SAU lượng từ (三个多小时 = hơn 3 tiếng; 两年多 = hơn 2 năm)!',
          'Số 2 trong số phòng/biển số/điện thoại đọc èr (riêng số 1 trong số điện thoại/phòng thường đọc "yāo" 幺 để khỏi lẫn với 7 qī!).',
          'Từ "nửa" 半 (bàn): 一个半小时 (1 tiếng rưỡi — đặt sau LT) ≠ 半个小时 (nửa tiếng — đặt trước LT)!'
        ],
        comparisonTable: {
          title: 'Bảng vàng quy đổi số lớn Việt/Anh ↔ Trung (Hệ 4 số)',
          headers: ['Giá trị', 'Tiếng Việt', 'Tiếng Trung', 'Pinyin'],
          rows: [
            ['10.000', 'mười nghìn', '一万', 'yí wàn'],
            ['100.000', 'một trăm nghìn', '十万', 'shí wàn'],
            ['1.000.000', 'một triệu', '一百万', 'yì bǎi wàn'],
            ['100.000.000', 'một trăm triệu', '一亿', 'yí yì']
          ]
        },
        examples: [
          { zh: '这本书打八折，只要二十五块六毛。', pinyin: 'Zhè běn shū dǎ bā zhé, zhǐ yào èrshíwǔ kuài liù máo.', vi: '打八折 = GIẢM 20% (còn 80% giá gốc! — người Việt cực dễ hiểu nhầm là giảm 80%!)' },
          { zh: '我们等了两个多小时，完成了百分之七十五的任务。', pinyin: 'Wǒmen děngle liǎng gè duō xiǎoshí, wánchéngle bǎifēnzhī qīshíwǔ de rènwu.', vi: '两个多小时 (số lẻ → 多 sau LT) + 百分之75 (75%)' }
        ],
        memoryTip: '💡 Nhớ "打八折" = **Trả 8 phần / 10 phần = 80% giá gốc (giảm 20%)**! 打五折 = giảm 50%; 打九折 = giảm 10%!',
        trap: '⚠️ Cấm dịch "1 triệu" là "一百万" sai thành "一万", và cấm hiểu "打八折" là giảm 80% (chỉ giảm 20% thôi)! Phân số luôn đọc **MẪU TRƯỚC TỬ SAU**!',
        quickCheck: {
          q: 'Đọc tiếng Trung: "3/4", "hơn 30 người", "hơn 3 năm", và "giảm 30%":',
          a: '四分之三 • 三十多个人 • 三年多 • 打七折.',
          explain: 'Mẫu trước tử sau; số tròn → 多 trước LT; số lẻ → 多 sau LT (年 là danh từ kiêm LT); trả 70% = 打七折.'
        }
      }
    ]
  },
  {
    id: 'zh_particles_de_aspect',
    order: 4,
    icon: '🔗',
    levelRange: 'HSK 1 → HSK 5',
    tier: 'core',
    title: '3 Trợ Từ 的·地·得, Động Thái 了·着·过, Ngữ Khí & Cấu Trúc Nhấn Mạnh',
    subtitle: 'Structural Particles (de), Aspect (le/zhe/guo), Modal Particles & Emphasis',
    color: 'from-cyan-500 to-teal-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Phân biệt chuẩn xác 3 chữ "de", làm chủ trọn vẹn 了1/了2/着/过, nắm trọn bộ trợ từ ngữ khí cuối câu (吗, 呢, 吧, 啊, 嘛, 着呢) cùng 2 cấu trúc nhấn mạnh siêu tần suất: 是……的 và 连……都/也.',
    topics: [
      {
        id: 'zh_three_des',
        title: '4.1 Quy Tắc Vàng Phân Biệt 3 Chữ "De": 的 · 地 · 得',
        level: 'HSK 1 → HSK 4',
        bilingualSummary:
          'ZH: 白勺的（定语+名），土也地（状语+动），双人得（动/形+补语）。 | VI: Ba chữ cùng đọc "de" nhưng đóng 3 vai trò cú pháp tách biệt hoàn toàn: 的→Danh từ, 地→Động từ, 得→Bổ ngữ.',
        signalWords: ['的 + 名词', '地 + 动词', '动/形 + 得 + 补语', '重复动词'],
        formulas: [
          '[Định ngữ / Tính từ / Đại từ / Cụm V] + 的 + DANH TỪ  (我的书, 漂亮的衣服, 昨天买的手机)',
          '[Tính từ / Phó từ miêu tả] + 地 + ĐỘNG TỪ  (高兴地笑, 认真地学习, 慢慢地走)',
          'ĐỘNG TỪ / TÍNH TỪ + 得 + [Bổ ngữ trình độ / kết quả / khả năng]  (跑得很快, 说得很流利, 高兴得跳起来)',
          'Khi V có tân ngữ O mà muốn đánh giá bằng 得 → LẶP ĐỘNG TỪ (V + O + V + 得 + Adj) hoặc đảo O lên đầu (说汉语说得很好 | 汉语说得很好)'
        ],
        details: [
          'Lược bỏ 的 trong quan hệ thân thiết gắn bó tự nhiên: 我妈妈, 我家, 我朋友, 我们学校 (nhưng sách/đồ vật sở hữu nên giữ 的: 我的书).',
          'Lưu ý cấu trúc danh từ hóa bằng 的: 卖的 (cái bán), 红的 (cái màu đỏ), 昨天来的 (người đến hôm qua) — có thể đứng độc lập như danh từ.',
          'Tính từ 1 âm tiết lặp lại (AA) hay đi với 地: 慢慢地走; tính từ 2 âm tiết (AB) hay thêm 地: 仔细地检查. Trong khi sau 得 hầu hết là từ đánh giá trạng thái/mức độ: 唱得好极了!'
        ],
        comparisonTable: {
          title: 'Phân biệt 3 chữ De trong 3 giây',
          headers: ['Chữ', 'Tên mẹo', 'Đứng TRƯỚC nó', 'Đứng SAU nó', 'Ví dụ'],
          rows: [
            ['的', 'Bạch Thược 的', 'Định ngữ (ai/như nào)', 'DANH TỪ', '美丽的风景'],
            ['地', 'Thổ Dã 地', 'Trạng ngữ (ra sao)', 'ĐỘNG TỪ', '认真地听讲'],
            ['得', 'Song Nhân 得', 'ĐỘNG TỪ / TÍNH TỪ', 'Bổ ngữ mức độ', '听得很清楚']
          ]
        },
        examples: [
          { zh: '她高兴地唱着自己喜欢的歌，唱得非常好听！', pinyin: 'Tā gāoxìng de chàngzhe zìjǐ xǐhuan de gē, chàng de fēicháng hǎotīng!', vi: 'Đủ 3 chữ De trong 1 câu: 高兴地唱, 喜欢的歌, 唱得好听' },
          { zh: '他写汉字写得又快又好看。', pinyin: 'Tā xiě Hànzì xiě de yòu kuài yòu hǎokàn.', vi: 'Lặp động từ 写 khi vừa có tân ngữ 汉字 vừa có 得' }
        ],
        memoryTip: '💡 Nhìn **bên phải** trước: Danh từ → **的**; Động từ → **地**; nhìn **bên trái** thấy Động từ đang cần chấm điểm → **得**!',
        trap: '⚠️ Cấm viết "说汉语得很好" ❌ (chữ 得 không bao giờ bám sau tân ngữ danh từ!) → phải lặp động từ: "说汉语说得很好" ✅!',
        quickCheck: {
          q: 'Điền 的 / 地 / 得: "小王飞快___跑向他心爱___学校，累___直喘气。"',
          a: '地 • 的 • 得.',
          explain: '飞快地跑 (trạng+V); 心爱的学校 (định+N); 累得直喘气 (tính từ+đánh giá mức độ).'
        }
      },
      {
        id: 'zh_le_zhe_guo',
        title: '4.2 Trợ Từ Động Thái 了 (了1 vs 了2) · 着 (zhe) · 过 (guo)',
        level: 'HSK 1 → HSK 5',
        bilingualSummary:
          'ZH: 了1（完成）vs 了2（变化）、着（持续状态）、过（曾经经历）。 | VI: Phân tách chính xác thời thể hành động hoàn tất, biến đổi trạng thái, duy trì tĩnh và từng trải quá khứ.',
        signalWords: ['了1 (V+了+SL+O)', '了2 (...了 cuối câu)', '没 + V (bỏ 了)', 'V+着', 'V+过'],
        formulas: [
          '了1 (V + 了 + [Số lượng/Định ngữ] + O): Hành động ĐÃ HOÀN TẤT (我买了两本书 — không bắt buộc xảy ra ở quá khứ, vd: 明天我下了课就去!)',
          '了2 (cuối câu ...了): SỰ THAY ĐỔI TRẠNG THÁI (trước không, nay có: 下雨了 trời mưa rồi; 我饱了 tôi no rồi; 快要...了 sắp... rồi)',
          'KÉP 了1 + 了2 (V + 了 + Thời lượng + 了): Bắt đầu ở QK, KÉP ĐẾN NAY và VẪN TIẾP TỤC! (我学了三年汉语了 = học được 3 năm rồi và vẫn đang học)',
          'Phủ định của 了 là 没(有) + V (**BỎ 了**!): 昨天我没去 (cấm 没去了!). Riêng "không còn... nữa" thì dùng 不...了 (我不去了)',
          'V + 着: Trạng thái tĩnh ĐANG duy trì (门开着; 墙上挂着画) HOẶC V1着 V2 (vừa V1 vừa V2: 笑着说)',
          'V + 过: Từng trải nghiệm trong quá khứ, nay kết thúc (我去过北京; phủ định: 没去过 — **GIỮ 过**!)'
        ],
        details: [
          'Phân biệt **正在/在 + V (+ 呢)** (nhấn quá trình hành động ĐANG diễn ra: 他正在吃) vs **V + 着** (nhấn trạng thái tĩnh kéo dài: 他穿着黑外套).',
          'So sánh "我看了两个小时电视" (từng xem 2 tiếng rồi nghỉ) vs "我看了两个小时电视了" (xem 2 tiếng rồi và HIỆN VẪN ĐANG xem!).',
          'Không dùng 了 cho: (1) Thói quen lặp đi lặp lại trong quá khứ (小时候我常常去游泳); (2) Hành động nối tiếp kiểu gián tiếp/dự tính; (3) Sau động từ năng nguyện/tâm lý tĩnh (以前我喜欢他).'
        ],
        comparisonTable: {
          title: 'Ma trận 4 dấu hiệu thời thể Tiếng Trung',
          headers: ['Trợ từ', 'Chức năng cốt lõi', 'Phủ định đúng ✅', 'Ví dụ'],
          rows: [
            ['了1', 'Hoàn tất hành động', '没(有) + V (bỏ 了)', '我吃了两个苹果 → 我没吃'],
            ['了2', 'Đổi sang trạng thái mới', '不...了 (không nữa)', '我不抽烟了 (cai rồi)'],
            ['着', 'Duy trì trạng thái tĩnh', '没(有) + V着', '门没开着 (cửa không mở)'],
            ['过', 'Kinh nghiệm đã trải qua', '没(有) + V过 (giữ 过!)', '我没吃过烤鸭']
          ]
        },
        examples: [
          { zh: '他去了上海三年了，去年我还去过一次。', pinyin: 'Tā qùle Shànghǎi sān nián le, qùnián wǒ hái qùguo yí cì.', vi: '了...了 (đến nay vẫn ở đó) vs 过 (từng đi 1 lần)' },
          { zh: '桌子上放着一杯咖啡，他正在笑着看书呢。', pinyin: 'Zhuōzi shàng fàngzhe yì bēi kāfēi, tā zhèngzài xiàozhe kàn shū ne.', vi: '放着 (tĩnh) + 正在...呢 (đang diễn ra) + 笑着看书 (vừa cười vừa đọc)' }
        ],
        memoryTip: '💡 "没" và "了" là kẻ thù không đội trời chung (phủ định bỏ 了); nhưng **"没" và "过" là bạn thân** (luôn đi chung: 没去过)!',
        trap: '⚠️ Cấm dịch "hôm qua tôi đã đi" bằng "昨天我去了" đứng trơ trọi với tân ngữ trơn (tự nhiên hơn là "昨天我去了学校 / 昨天我去学校了"), và tuyệt đối cấm "没去了"!',
        quickCheck: {
          q: 'Phân biệt nghĩa: (A) 我在北京住了两年  vs  (B) 我在北京住了两年了。',
          a: '(A) Trước đây từng ở 2 năm (nay đã rời đi rồi). (B) Đã ở được 2 năm VÀ HIỆN NAY vẫn đang ở Bắc Kinh.',
          explain: 'Chữ 了2 cuối câu kéo mốc kết thúc nối liền tới hiện tại.'
        }
      },
      {
        id: 'zh_modal_particles_emphasis',
        title: '4.3 Trợ Từ Ngữ Khí (吗·呢·吧·啊·嘛·着呢) & Nhấn Mạnh (是…的 / 连…都)',
        level: 'HSK 1 → HSK 5',
        bilingualSummary:
          'ZH: 语气助词传递情感态度，“是……的”与“连……都”精准突出焦点。 | VI: Trợ từ ngữ khí tạo hồn cho câu khẩu ngữ; cấu trúc 是……的 và 连……都/也 nhấn mạnh trọng tâm chuẩn bản xứ.',
        signalWords: ['呢/吧/啊/嘛/着呢', '是……的', '连……都/也'],
        formulas: [
          '吗 (hỏi Có/Không) | 呢 (hỏi tiếp nối "còn...?", đang diễn ra, nhấn nhẹ) | 吧 (đề nghị/rủ rê, phỏng đoán, miễn cưỡng chấp nhận)',
          '啊 / 呀 / 啦 (cảm thán, nhắc nhở thân mật) | 嘛 (lẽ dĩ nhiên, thuyết phục: 你试试嘛!) | 着呢 (cực kỳ... luôn đấy: 好着呢!)',
          'Cấu trúc nhấn mạnh 是……的 (việc ĐÃ XẢY RA): S + 是 + [Thời gian / Địa điểm / Phương thức / Tác nhân] + V + 的 (phủ định: 不是……的 — KHÔNG bỏ 是!)',
          'Cấu trúc nhấn mạnh cực đoan 连……都/也 ("Đến cả... cũng..."): 连 + [Đối tượng nhấn] + 都/也 + V (phủ định: 连 + 一 + LT + N + 也/都 + 不/没 + V)'
        ],
        details: [
          'Vị trí tân ngữ trong **是……的**: Khi có tân ngữ là danh từ chung ở cuối, đặt 的 TRƯỚC hoặc SAU tân ngữ đều được (我是昨天买**的**书 = 我是昨天买书**的**), nhưng hỏi/nhấn mạnh nơi đến (来, 去, 到) hay đặt 的 cuối câu (我是坐高铁来的).',
          'So sánh **是……的** (biết chắc sự việc đã xảy ra rồi, chỉ nhấn vào KHI NÀO / Ở ĐÂU / BẰNG CÁCH NÀO) vs **了** (thông báo sự việc mới xảy ra/đã xong).',
          '连……都/也 nhấn mạnh mức cực tiểu "ngay cả 1... cũng không": 他忙得连饭都没吃 (bận đến mức cơm cũng chưa kịp ăn)!'
        ],
        comparisonTable: {
          title: '6 trợ từ ngữ khí cuối câu tạo cảm xúc chuẩn bản xứ',
          headers: ['Trợ từ', 'Sắc thái chính', 'Ví dụ tự nhiên'],
          rows: [
            ['呢', 'Đang làm / hỏi ngược lại', '我在学习呢。 / 你呢？'],
            ['吧', 'Rủ rê / đoán chừng / đồng ý nhẹ', '我们走吧！ / 他大概回家了吧。'],
            ['嘛', 'Lẽ dĩ nhiên, nài nỉ nhẹ', '学语言就是要多练嘛！'],
            ['着呢', 'Rất, cực kỳ (khẩu ngữ Bắc Kinh)', '这儿冬天冷着呢！'],
            ['啊', 'Cảm thán / thân thiện hóa câu', '太好了啊！ / 快进来啊！']
          ]
        },
        examples: [
          { zh: '我是去年九月坐飞机来北京留学的。', pinyin: 'Wǒ shì qùnián jiǔ yuè zuò fēijī lái Běijīng liúxué de.', vi: '是……的 nhấn mạnh thời gian + phương tiện của việc đã xảy ra' },
          { zh: '这道题太简单了，连小学生都会做！', pinyin: 'Zhè dào tí tài jiǎndān le, lián xiǎoxuéshēng dōu huì zuò!', vi: '连……都 = ngay cả học sinh tiểu học cũng làm được' }
        ],
        memoryTip: '💡 Phủ định của "是……的" **tuyệt đối KHÔNG bỏ 是** ("我不是昨天来的" ✅ — KHÔNG nói "我没昨天来的" ❌)!',
        trap: '⚠️ Cấm dùng "吧" cho câu hỏi thông tin Wh- (你叫什么名字吧 ❌) và không dùng "是……的" cho việc chưa xảy ra (chưa xảy ra phải dùng 会……的)!',
        quickCheck: {
          q: 'Viết câu nhấn mạnh "Tôi đến bằng tàu cao tốc (chuyện đã xảy ra)":',
          a: '我是坐高铁来的。',
          explain: 'Đặt 是 trước phương thức (坐高铁) và 的 ở cuối câu để nhấn mạnh cách thức di chuyển.'
        }
      }
    ]
  },
  {
    id: 'zh_complements_7',
    order: 5,
    icon: '🎯',
    levelRange: 'HSK 2 → HSK 6',
    tier: 'core',
    title: 'Trọn Bộ 7 Loại Bổ Ngữ Tiếng Trung Siêu Chi Tiết (补语大全)',
    subtitle: 'All 7 Complements: Result, Directional, Potential, Degree, Duration, Frequency & Quantity',
    color: 'from-violet-500 to-purple-600',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
    summary:
      'Xương sống HSK 3–6: Đầy đủ trọn bộ 7 loại bổ ngữ Tiếng Trung — Kết quả, Xu hướng đơn/kép (kèm nghĩa mở rộng), Khả năng, Trình độ/Trạng thái, Thời lượng, Động lượng và Số lượng.',
    topics: [
      {
        id: 'zh_result_potential',
        title: '5.1 Bổ ngữ Kết quả (结果补语) & Bổ ngữ Khả năng (可能补语)',
        level: 'HSK 2 → HSK 5',
        bilingualSummary:
          'ZH: 结果补语说明实际结果（没+V+KQ），可能补语表示能否实现（V得/不+KQ/XH）。 | VI: Phân tách rõ việc thực tế chưa đạt kết quả (没听懂) với khả năng không thể hiểu nổi (听不懂).',
        signalWords: ['完/好/懂/见/到/清楚', '没+V+KQ', 'V+得/不+KQ', '来得及/受不了'],
        formulas: [
          '1. Bổ ngữ Kết quả: V + 完(xong) / 好(tốt xong) / 懂(hiểu) / 见(thấy) / 到(đạt/tới) / 会(biết) / 错(sai) / 对(đúng) / 清楚(rõ) / 干净(sạch) / 住(chặt/cố định)',
          'Phủ định KQ: 没(有) + V + KQ (我没听懂) | Câu hỏi: ...了吗？ / ...没？',
          '2. Bổ ngữ Khả năng: Khẳng định V + 得 + KQ/XH  |  Phủ định V + 不 + KQ/XH  |  Hỏi: V得KQ V不KQ?',
          'Các mẫu Bổ ngữ Khả năng cố định hay thi: 来得及/来不及 (kịp/không kịp), 受得了/受不了 (chịu nổi/không), 吃得下/吃不下, 买得起/买不起 (mua nổi về giá)'
        ],
        details: [
          'Trong giao tiếp thực tế, Bổ ngữ Khả năng dạng PHỦ ĐỊNH dùng nhiều hơn khẳng định (~80%!). Dạng khẳng định thường thay bằng 能/可以 + V + KQ khi không có nghĩa tương phản.',
          'Một số kết quả chỉ có thể kết hợp cố định: 看见 (nhìn thấy), 听见 (nghe thấy), 记错 (nhớ nhầm), 学会 (học thành thạo), 找到 (tìm được), 记住 (nhớ chắc), 拿走 (lấy đi).',
          'Chú ý tân ngữ luôn đặt SAU toàn bộ cụm V + KQ hoặc V + 得/不 + KQ: 我做完作业了 / 我买不到票.'
        ],
        comparisonTable: {
          title: 'Phân biệt chí tử: 没 + V + KQ vs V + 不 + KQ',
          headers: ['Cấu trúc', 'Nghĩa', 'Ví dụ & Tình huống'],
          rows: [
            ['没听懂 (KQ phủ định)', 'Thực tế đã nghe nhưng chưa hiểu', '刚才老师说得太快，我没听懂。'],
            ['听不懂 (Khả năng phủ định)', 'Không thể nào hiểu nổi (ngôn ngữ/trình độ)', '我不懂法语，完全听不懂！'],
            ['没买到', 'Đi mua nhưng hết hàng/chưa mua được', '昨天票卖完了，我没买到。'],
            ['买不起', 'Quá đắt, khả năng tài chính không kham nổi', '这套房子太贵了，我买不起。']
          ]
        },
        examples: [
          { zh: '黑板上的字太小了，我看不清楚。', pinyin: 'Hēibǎn shàng de zì tài xiǎo le, wǒ kàn bu qīngchu.', vi: 'Bổ ngữ khả năng phủ định: kàn bu qīngchu' },
          { zh: '作业做完了吗？—— 还没做完呢。', pinyin: 'Zuòyè zuòwán le ma? — Hái méi zuòwán ne.', vi: 'Bổ ngữ kết quả: phủ định dùng 没 (cấm 不!)' },
          { zh: '快点儿！再不走就来不及了！', pinyin: 'Kuài diǎnr! Zài bù zǒu jiù lái bu jí le!', vi: 'Thành ngữ khả năng: 来不及 (không kịp nữa)' }
        ],
        memoryTip: '💡 Thấy **V + 完/懂/见** mà nói "đã không..." → khóa **没**; nói "không thể..." → nhét **不** vào giữa (**V不KQ**)!',
        trap: '⚠️ Cấm viết "我看不完得书" hoặc dùng 了 bên trong bổ ngữ khả năng ("看得懂了" ❌ khi chưa xảy ra!).',
        quickCheck: {
          q: 'Bạn không biết tiếng Nga nên không thể đọc hiểu. Chọn: 没看懂 hay 看不懂?',
          a: '看不懂.',
          explain: 'Năng lực không thể hiểu được dù có cố đọc → bổ ngữ khả năng phủ định (看不懂).'
        }
      },
      {
        id: 'zh_directional_duration',
        title: '5.2 Bổ ngữ Xu hướng Đơn / Kép (趋向补语) & Nghĩa Mở Rộng HSK 4–6',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 简单/复合趋向补语（宾语位置铁律）及引申义（起来/下去/出来）。 | VI: Nắm quy tắc đặt tân ngữ địa điểm trong bổ ngữ xu hướng kép và 6 nghĩa trừu tượng ăn điểm HSK 4–6.',
        signalWords: ['来/去', '上/下/进/出/回/过/起 + 来/去', '起来', '下去', '出来', '下来'],
        formulas: [
          '3. Xu hướng đơn: V + 来 (lại gần người nói) / 去 (ra xa người nói) — 进来, 出去, 回来, 上去',
          'Xu hướng kép: V + 上/下/进/出/回/过/起 + 来/去 — 站起来, 拿出来, 跑过去, 搬回来',
          'QUY TẮC VỊ TRÍ TÂN NGỮ (Siêu hay thi!): (a) Tân ngữ ĐỊA ĐIỂM → BẮT BUỘC KẸP GIỮA (走进教室来, 跑回家去)! (b) Tân ngữ ĐỒ VẬT → trước hoặc sau 来/去 đều được (拿出一本书来 / 拿出来一本书)',
          'Nghĩa mở rộng: 起来 (bắt đầu/nhớ ra/nhìn có vẻ: 笑起来, 想起来, 看起来) | 下去 (tiếp tục: 坚持下去) | 出来 (nhận ra/tạo ra: 看出来, 写出来) | 下来 (cố định/kéo dài: 记下来, 坚持下来) | 出来/起来 với 把 (把书拿出来)'
        ],
        details: [
          'Với **V + 起来** khi mang nghĩa "bắt đầu làm gì" mà có tân ngữ → KẸP tân ngữ giữa 起 và 来: 唱起歌来, 下起雨来 (KHÔNG nói 唱起来歌!).',
          'Cẩn thận phân biệt **起来** vs **下来** ở HSK 5: "慢慢安静**下来**" (giảm dần từ động→tĩnh), "慢慢热闹**起来**" (tăng dần từ tĩnh→động); "记**下来**" (ghi xuống giấy cố định lại).',
          'Trong câu chữ 把, bổ ngữ xu hướng kép luôn nằm ở cuối sau động từ: 把书放回去, 把垃圾拿出去.'
        ],
        comparisonTable: {
          title: '5 nghĩa mở rộng HSK 4–6 của Bổ ngữ Xu hướng kép',
          headers: ['Bổ ngữ', 'Nghĩa trừu tượng', 'Ví dụ chuẩn'],
          rows: [
            ['起来', 'bắt đầu / nhớ ra / trông có vẻ / gom lại', '想起来 (nhớ ra), 看起来很累, 哭起来'],
            ['下去', 'tiếp tục làm tiếp về sau', '说下去 (nói tiếp), 坚持下去 (kiên trì tiếp)'],
            ['出来', 'nhận ra / phân biệt / sáng tạo ra', '听出来 (nghe ra), 做出来 (chế tạo ra)'],
            ['下来', 'dừng/lắng xuống / lưu lại / truyền từ xưa', '停下来, 拍下来 (chụp lưu), 流传下来'],
            ['上去', 'đánh giá bề ngoài / hướng tăng', '看上去不错 (nhìn bề ngoài ổn)']
          ]
        },
        examples: [
          { zh: '老师走进教室来，请大家把书拿出来。', pinyin: 'Lǎoshī zǒujìn jiàoshì lái, qǐng dàjiā bǎ shū ná chūlái.', vi: 'Địa điểm 教室 kẹp giữa 进 và 来; với 把 thì xu hướng kép đặt cuối' },
          { zh: '只要坚持下去，你一定会想起来的！', pinyin: 'Zhǐyào jiānchí xiàqù, nǐ yídìng huì xiǎng qǐlái de!', vi: '坚持下去 (kiên trì tiếp) & 想起来 (nhớ ra)' },
          { zh: '外边突然下起大雨来了。', pinyin: 'Wàibian tūrán xià qǐ dàyǔ lái le.', vi: 'Tân ngữ 大雨 kẹp giữa 起 và 来' }
        ],
        memoryTip: '💡 Nhớ gọn: **Nơi chốn = KẸP GIỮA** (走进**教室**来, 回到**家**去) — cấm ném ra sau 来/去!',
        trap: '⚠️ SAI KINH ĐIỂN: "走进来教室" ❌, "跑出去学校" ❌, "想出去办法" ❌ (phải là 走进教室来, 跑出学校去, 想出办法来)!',
        quickCheck: {
          q: 'Sửa câu sai: "天黑了，快跑回来宿舍去吧！"',
          a: '"天黑了，快跑回宿舍去吧！" (hoặc nếu người nói đang trong KTX thì 跑回宿舍来).',
          explain: 'Địa điểm 宿舍 bắt buộc kẹp giữa 回 và 去/来; cấm dùng cả 来 và 去 cùng lúc.'
        }
      },
      {
        id: 'zh_degree_duration_quantity',
        title: '5.3 Bổ ngữ Trạng thái/Trình độ (得), Thời lượng, Động lượng & Số lượng',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 补全其余四大补语：状态/程度、时量、动量与数量补语。 | VI: Hoàn tất 4 bổ ngữ còn lại để làm chủ trọn bộ 7/7 bổ ngữ Tiếng Trung.',
        signalWords: ['V得+Adj', '极了/得不得了/得很', '时量 (bao lâu)', '动量 (次/遍/趟/顿)', '数量 (chênh lệch)'],
        formulas: [
          '4. Bổ ngữ Trạng thái / Trình độ: V + 得 + Adj (跑得很快) | Adj + 极了 / 得很 / 得不得了 / 得不行 / 多了 (高兴极了, 累得不行, 好多了)',
          '5. Bổ ngữ Thời lượng (bao lâu): (a) Có tân ngữ → Lặp V (看书看了两小时) HOẶC V了 + [Thời lượng] + (的) + O (看了两小时的书) | (b) Tân ngữ là ĐẠI TỪ → V了 + Đại từ + [Thời lượng] (等了他半小时!)',
          '6. Bổ ngữ Động lượng (bao nhiêu lần): 次 (lần thường) | 遍 (từ đầu đến cuối trọn vẹn: 读三遍) | 趟 (chuyến đi về) | 顿 (bữa/trận) | 下 (chạm nhẹ) | 声 (tiếng) | 眼 (cái liếc)',
          '7. Bổ ngữ Số lượng (chênh lệch so sánh): A + 比 + B + Adj + [Số lượng cụ thể] (高五厘米, 大两岁, 早十分钟)'
        ],
        details: [
          'Động từ KHÔNG kéo dài được (ly hợp/điểm: 死, 毕业, 结婚, 来, 到, 离开) khi đi với thời lượng phải hiểu là **khoảng thời gian TÍNH TỪ LÚC hoàn thành tới nay**: 他毕业三年了 (anh ấy tốt nghiệp ĐÃ 3 năm rồi — không nói 他毕业了三年了!).',
          'So sánh 次 vs 遍: "我去了两次北京" (đi 2 lần); "这篇课文我读了三遍" (đọc trọn vẹn từ đầu tới cuối 3 lượt!).',
          'Trong Bổ ngữ Trình độ, **KHÔNG thêm 了** trước 得 (SAI: 说得了很好 → ĐÚNG: 说得很好). Muốn phủ định đặt 不 SAU 得: 他跑得不快!'
        ],
        comparisonTable: {
          title: 'Bảng vàng 7 loại Bổ ngữ Tiếng Trung (Tổng kết 1 góc nhìn)',
          headers: ['#', 'Loại bổ ngữ', 'Mẫu cốt lõi', 'Ví dụ'],
          rows: [
            ['1', 'Kết quả (结果)', 'V + 完/懂/见/到', '作业做完了'],
            ['2', 'Xu hướng (趋向)', 'V + 进/出/起 + 来/去', '走进教室来'],
            ['3', 'Khả năng (可能)', 'V + 得/不 + KQ/XH', '听得懂 / 看不清'],
            ['4', 'Trạng thái/Trình độ', 'V + 得 + Adj / 极了', '跑得很快 / 热极了'],
            ['5', 'Thời lượng (时量)', 'V + 了 + thời gian (+ O)', '等了他二十分钟'],
            ['6', 'Động lượng (动量)', 'V + 次/遍/趟/下', '课文读了三遍'],
            ['7', 'Số lượng (数量)', '比 + B + Adj + số chênh', '我比他高五厘米']
          ]
        },
        examples: [
          { zh: '我等了你半个小时，这部电影我看了三遍。', pinyin: 'Wǒ děngle nǐ bàn gè xiǎoshí, zhè bù diànyǐng wǒ kànle sān biàn.', vi: 'Thời lượng sau đại từ 你; 三遍 = xem trọn từ đầu đến cuối 3 lần' },
          { zh: '今天比昨天冷多了，我冻得不行。', pinyin: 'Jīntiān bǐ zuótiān lěng duō le, wǒ dòng de bù xíng.', vi: 'Trình độ HSK 4–5: 多了 & 得不行 (cực kỳ đến mức không chịu nổi)' }
        ],
        memoryTip: '💡 Gặp **大/小/早/晚/高/低** + số đo trong câu 比 → đặt **số lượng SAU tính từ** (早来十分钟 / 大三岁)!',
        trap: '⚠️ Cấm nói "他跑不快" khi đang mô tả thực tế cách chạy (đó là khả năng "chạy không nổi"); mô tả tốc độ phải dùng 得: "他跑得不快"!',
        quickCheck: {
          q: 'Chọn 次 hay 遍: "Please read this article twice from start to finish." → 请把这篇文章读两___。',
          a: '遍 (liǎng biàn).',
          explain: '遍 nhấn mạnh hành động thực hiện trọn vẹn từ đầu tới cuối toàn bộ bài đọc.'
        }
      }
    ]
  }
];

export const CHINESE_MEASURE_WORDS = [
  // Người & Xưng hô
  { mw: '个 (gè)', pinyin: 'gè', level: 'HSK 1', category: 'Đa năng', usage: 'Lượng từ vạn năng: người, quả, tháng, ý tưởng', ex: '一个人, 两个苹果, 三个月', exVi: '1 người, 2 táo, 3 tháng' },
  { mw: '位 (wèi)', pinyin: 'wèi', level: 'HSK 2', category: 'Con người', usage: 'Người (tôn trọng, lịch sự: thầy cô, khách quý)', ex: '一位老师, 各位朋友', exVi: '1 vị thầy, các bạn' },
  { mw: '名 (míng)', pinyin: 'míng', level: 'HSK 4', category: 'Con người', usage: 'Người có danh phận/chức vụ (bác sĩ, sinh viên, vận động viên)', ex: '一名医生, 三名学生', exVi: '1 bác sĩ, 3 học sinh' },
  { mw: '口 (kǒu)', pinyin: 'kǒu', level: 'HSK 1', category: 'Con người', usage: 'Thành viên gia đình; giếng; ngụm nước/cơm', ex: '我家有五口人, 喝一口水', exVi: 'nhà 5 người, uống 1 ngụm' },
  { mw: '群 (qún)', pinyin: 'qún', level: 'HSK 4', category: 'Tập hợp', usage: 'Đám, đàn, bầy người/động vật', ex: '一群孩子, 一群小鸟', exVi: '1 đám trẻ, 1 đàn chim' },

  // Vật thể hình dáng
  { mw: '本 (běn)', pinyin: 'běn', level: 'HSK 1', category: 'Sách vở', usage: 'Sách, vở, từ điển, tạp chí, hộ chiếu (đóng quyển)', ex: '一本书, 两本词典', exVi: '1 quyển sách, 2 từ điển' },
  { mw: '册 (cè)', pinyin: 'cè', level: 'HSK 5', category: 'Sách vở', usage: 'Tập, quyển (trong bộ sách nhiều tập)', ex: '第一册, 两册画册', exVi: 'tập 1, 2 tập tranh' },
  { mw: '张 (zhāng)', pinyin: 'zhāng', level: 'HSK 2', category: 'Hình dáng', usage: 'Vật phẳng mỏng: giấy, vé, ảnh, bàn, giường, miệng', ex: '一张纸, 一张票, 两张桌子', exVi: '1 tờ giấy, 1 vé, 2 bàn' },
  { mw: '条 (tiáo)', pinyin: 'tiáo', level: 'HSK 2', category: 'Hình dáng', usage: 'Vật dài mảnh uốn: đường, sông, cá, quần, tin tức', ex: '一条河, 一条鱼, 一条裤子', exVi: '1 con sông, 1 con cá, 1 quần' },
  { mw: '根 (gēn)', pinyin: 'gēn', level: 'HSK 3', category: 'Hình dáng', usage: 'Vật thon dài dẻo/cứng: tóc, dây, chuối, gậy, nến', ex: '一根头发, 一根香蕉', exVi: '1 sợi tóc, 1 quả chuối' },
  { mw: '支 / 枝 (zhī)', pinyin: 'zhī', level: 'HSK 2', category: 'Hình dáng', usage: 'Vật thẳng cứng hình ống: bút, đội quân, bài hát (枝: cành hoa)', ex: '一支笔, 一枝玫瑰', exVi: '1 cây bút, 1 cành hồng' },
  { mw: '片 (piàn)', pinyin: 'piàn', level: 'HSK 3', category: 'Hình dáng', usage: 'Lát mỏng (bánh mì, lá); vùng rộng (rừng, mây, lòng tốt)', ex: '一片叶子, 一片面包', exVi: '1 chiếc lá, 1 lát bánh' },
  { mw: '块 (kuài)', pinyin: 'kuài', level: 'HSK 2', category: 'Hình dáng', usage: 'Miếng/khối (bánh, thịt, đá); đơn vị tiền tệ (元)', ex: '一块蛋糕, 十块钱', exVi: '1 miếng bánh, 10 tệ' },
  { mw: '颗 (kē)', pinyin: 'kē', level: 'HSK 4', category: 'Hình dáng', usage: 'Vật tròn nhỏ: sao, hạt, ngọc, tim, răng', ex: '一颗星星, 一颗心, 一颗牙齿', exVi: '1 ngôi sao, 1 trái tim, 1 răng' },
  { mw: '粒 (lì)', pinyin: 'lì', level: 'HSK 5', category: 'Hình dáng', usage: 'Hạt siêu nhỏ: gạo, cát, viên thuốc', ex: '一粒米, 两粒药', exVi: '1 hạt gạo, 2 viên thuốc' },
  { mw: '滴 (dī)', pinyin: 'dī', level: 'HSK 5', category: 'Hình dáng', usage: 'Giọt chất lỏng: nước, mưa, nước mắt', ex: '一滴水, 一滴眼泪', exVi: '1 giọt nước, 1 giọt lệ' },
  { mw: '团 / 堆 (tuán / duī)', pinyin: 'tuán', level: 'HSK 5', category: 'Hình dáng', usage: 'Cuộn/đám tròn (团); đống lớn (堆)', ex: '一团毛线, 一堆文件', exVi: '1 cuộn len, 1 đống tài liệu' },

  // Động vật
  { mw: '只 (zhī)', pinyin: 'zhī', level: 'HSK 2', category: 'Động vật', usage: 'Động vật nhỏ (chó, mèo, chim) hoặc 1 chiếc trong đôi', ex: '一只小猫, 一只鞋子', exVi: '1 con mèo, 1 chiếc giày' },
  { mw: '头 (tóu)', pinyin: 'tóu', level: 'HSK 3', category: 'Động vật', usage: 'Gia súc/thú cỡ lớn: bò, lợn, voi, lừa', ex: '一头牛, 两头大象', exVi: '1 con bò, 2 con voi' },
  { mw: '匹 (pǐ)', pinyin: 'pǐ', level: 'HSK 3', category: 'Động vật', usage: 'Ngựa, la, sói; cuộn vải', ex: '一匹白马, 一匹布', exVi: '1 con ngựa trắng, 1 tấm vải' },

  // Quần áo & Đồ dùng
  { mw: '件 (jiàn)', pinyin: 'jiàn', level: 'HSK 2', category: 'Trang phục', usage: 'Quần áo thân trên, sự việc, hành lý', ex: '一件衣服, 一件事', exVi: '1 cái áo, 1 việc' },
  { mw: '双 (shuāng)', pinyin: 'shuāng', level: 'HSK 2', category: 'Cặp/Đôi', usage: 'Đôi đi cặp: giày, tất, đũa, mắt, bàn tay', ex: '一双筷子, 一双鞋', exVi: '1 đôi đũa, 1 đôi giày' },
  { mw: '对 (duì)', pinyin: 'duì', level: 'HSK 3', category: 'Cặp/Đôi', usage: 'Cặp đối xứng/có tình cảm: vợ chồng, bình hoa, khuyên tai', ex: '一对夫妻, 一对耳环', exVi: '1 cặp vợ chồng, 1 đôi khuyên' },
  { mw: '副 (fù)', pinyin: 'fù', level: 'HSK 4', category: 'Cặp/Bộ', usage: 'Kính mắt, găng tay, bộ bài, biểu cảm mặt', ex: '一副眼镜, 一副手套', exVi: '1 cặp kính, 1 đôi găng' },
  { mw: '顶 (dǐng)', pinyin: 'dǐng', level: 'HSK 4', category: 'Trang phục', usage: 'Mũ, nón, lều (có chóp)', ex: '一顶帽子, 一顶帐篷', exVi: '1 chiếc mũ, 1 cái lều' },
  { mw: '套 (tào)', pinyin: 'tào', level: 'HSK 3', category: 'Cặp/Bộ', usage: 'Bộ: căn hộ, đồ nội thất, sách giáo trình, vest', ex: '一套房子, 一套教材', exVi: '1 căn hộ, 1 bộ giáo trình' },
  { mw: '把 (bǎ)', pinyin: 'bǎ', level: 'HSK 2', category: 'Đồ dùng', usage: 'Vật có tay cầm (ghế, ô, dao, chìa khóa) hoặc một nắm', ex: '一把椅子, 一把雨伞', exVi: '1 cái ghế, 1 cây ô' },
  { mw: '盏 (zhǎn)', pinyin: 'zhǎn', level: 'HSK 5', category: 'Đồ dùng', usage: 'Đèn chiếu sáng (văn phong giàu hình ảnh)', ex: '一盏台灯, 一盏路灯', exVi: '1 đèn bàn, 1 đèn đường' },
  { mw: '枚 (méi)', pinyin: 'méi', level: 'HSK 5', category: 'Đồ dùng', usage: 'Huy chương, tem, nhẫn, tên lửa', ex: '一枚金牌, 一枚邮票', exVi: '1 huy chương vàng, 1 tem' },

  // Phương tiện & Máy móc
  { mw: '辆 (liàng)', pinyin: 'liàng', level: 'HSK 2', category: 'Phương tiện', usage: 'Xe có bánh trên đất: ô tô, xe đạp, xe buýt', ex: '一辆汽车, 两辆自行车', exVi: '1 ô tô, 2 xe đạp' },
  { mw: '架 (jià)', pinyin: 'jià', level: 'HSK 3', category: 'Phương tiện', usage: 'Máy bay, trực thăng, đàn piano (có khung đỡ)', ex: '一架飞机, 一架钢琴', exVi: '1 máy bay, 1 đàn piano' },
  { mw: '艘 (sōu)', pinyin: 'sōu', level: 'HSK 5', category: 'Phương tiện', usage: 'Tàu thủy, tàu ngầm, tàu vũ trụ', ex: '一艘轮船, 一艘飞船', exVi: '1 tàu thủy, 1 tàu vũ trụ' },
  { mw: '列 (liè)', pinyin: 'liè', level: 'HSK 4', category: 'Phương tiện', usage: 'Đoàn tàu hỏa, tàu điện dài', ex: '一列高铁, 一列火车', exVi: '1 đoàn tàu cao tốc' },
  { mw: '台 (tái)', pinyin: 'tái', level: 'HSK 3', category: 'Máy móc', usage: 'Thiết bị điện/máy móc lớn: TV, máy tính, điều hòa, buổi diễn', ex: '一台电脑, 一台演出', exVi: '1 máy tính, 1 buổi diễn' },
  { mw: '部 (bù)', pinyin: 'bù', level: 'HSK 3', category: 'Thiết bị/Phim', usage: 'Điện thoại, phim ảnh, tác phẩm lớn, ô tô (Quảng Đông/Đài Loan)', ex: '一部电影, 一部手机', exVi: '1 bộ phim, 1 điện thoại' },

  // Kiến trúc, Địa lý & Thực vật
  { mw: '座 (zuò)', pinyin: 'zuò', level: 'HSK 3', category: 'Công trình', usage: 'Công trình/núi cố định đồ sộ: núi, cầu, thành phố, tháp', ex: '一座山, 一座桥, 一座城市', exVi: '1 ngọn núi, 1 cây cầu' },
  { mw: '栋 / 幢 (dòng)', pinyin: 'dòng', level: 'HSK 4', category: 'Công trình', usage: 'Tòa nhà cao tầng, biệt thự', ex: '一栋大楼, 两栋别墅', exVi: '1 tòa cao ốc' },
  { mw: '所 (suǒ)', pinyin: 'suǒ', level: 'HSK 3', category: 'Công trình', usage: 'Trường học, bệnh viện, cơ sở nghiên cứu', ex: '一所大学, 一所学校', exVi: '1 trường đại học' },
  { mw: '家 (jiā)', pinyin: 'jiā', level: 'HSK 2', category: 'Công trình', usage: 'Cửa hàng, công ty, ngân hàng, khách sạn, gia đình', ex: '一家医院, 两家公司', exVi: '1 bệnh viện, 2 công ty' },
  { mw: '间 (jiān)', pinyin: 'jiān', level: 'HSK 3', category: 'Công trình', usage: 'Gian phòng bên trong: phòng ngủ, lớp học, bếp', ex: '一间教室, 两间卧室', exVi: '1 phòng học, 2 phòng ngủ' },
  { mw: '层 (céng)', pinyin: 'céng', level: 'HSK 3', category: 'Công trình', usage: 'Tầng nhà; lớp bụi/sơn/sương', ex: '三层楼, 一层雪', exVi: 'tầng 3, 1 lớp tuyết' },
  { mw: '棵 (kē)', pinyin: 'kē', level: 'HSK 3', category: 'Thực vật', usage: 'Cây cối có thân: cây cổ thụ, cải thảo', ex: '一棵大树, 一棵白菜', exVi: '1 cây lớn, 1 bắp cải' },
  { mw: '朵 (duǒ)', pinyin: 'duǒ', level: 'HSK 3', category: 'Thực vật', usage: 'Bông hoa, đám mây', ex: '一朵鲜花, 一朵白云', exVi: '1 bông hoa, 1 đám mây' },
  { mw: '束 (shù)', pinyin: 'shù', level: 'HSK 4', category: 'Thực vật', usage: 'Bó hoa; chùm ánh sáng', ex: '一束鲜花, 一束光', exVi: '1 bó hoa, 1 tia sáng' },

  // Văn hóa, Học thuật & Trừu tượng
  { mw: '门 (mén)', pinyin: 'mén', level: 'HSK 3', category: 'Học thuật', usage: 'Môn học, ngoại ngữ, kỹ năng, đại bác', ex: '一门外语, 三门课程', exVi: '1 ngoại ngữ, 3 môn học' },
  { mw: '节 (jié)', pinyin: 'jié', level: 'HSK 3', category: 'Học thuật', usage: 'Tiết học; toa tàu; đốt tre; cục pin', ex: '一节课, 一节电池', exVi: '1 tiết học, 1 viên pin' },
  { mw: '篇 (piān)', pinyin: 'piān', level: 'HSK 3', category: 'Văn chương', usage: 'Bài văn, bài báo, luận văn, nhật ký', ex: '一篇文章, 一篇日记', exVi: '1 bài văn, 1 trang nhật ký' },
  { mw: '首 (shǒu)', pinyin: 'shǒu', level: 'HSK 3', category: 'Nghệ thuật', usage: 'Bài hát, bài thơ', ex: '一首歌, 一首古诗', exVi: '1 bài hát, 1 bài thơ' },
  { mw: '幅 (fú)', pinyin: 'fú', level: 'HSK 4', category: 'Nghệ thuật', usage: 'Bức tranh, bức thư pháp, cảnh tượng', ex: '一幅画, 一幅照片', exVi: '1 bức tranh' },
  { mw: '封 (fēng)', pinyin: 'fēng', level: 'HSK 3', category: 'Thư từ', usage: 'Thư từ, email, thư giới thiệu', ex: '一封信, 一封邮件', exVi: '1 lá thư, 1 email' },
  { mw: '项 (xiàng)', pinyin: 'xiàng', level: 'HSK 5', category: 'Học thuật', usage: 'Hạng mục, dự án, chính sách, nghiên cứu, kỷ lục', ex: '一项研究, 一项记录', exVi: '1 nghiên cứu, 1 kỷ lục' },
  { mw: '份 (fèn)', pinyin: 'fèn', level: 'HSK 3', category: 'Tài liệu/Suất', usage: 'Suất ăn, bản hồ sơ, hợp đồng, món quà, công việc', ex: '一份报告, 一份工作', exVi: '1 bản báo cáo, 1 công việc' },
  { mw: '句 / 段 (jù / duàn)', pinyin: 'jù', level: 'HSK 3', category: 'Ngôn ngữ', usage: 'Câu nói (句); đoạn văn/đường/thời gian (段)', ex: '一句话, 一段历史', exVi: '1 câu nói, 1 giai đoạn lịch sử' },
  { mw: '道 (dào)', pinyin: 'dào', level: 'HSK 4', category: 'Trừu tượng', usage: 'Câu hỏi/bài toán; món ăn; ánh sáng; bức tường', ex: '一道题, 三道菜', exVi: '1 bài toán, 3 món ăn' },
  { mw: '种 (zhǒng)', pinyin: 'zhǒng', level: 'HSK 2', category: 'Phân loại', usage: 'Loại, chủng loại (cụ thể hoặc trừu tượng)', ex: '一种方法, 这种感觉', exVi: '1 phương pháp, cảm giác này' },

  // Sự kiện, Ăn uống & Đồ chứa
  { mw: '场 (chǎng)', pinyin: 'chǎng', level: 'HSK 3', category: 'Sự kiện', usage: 'Trận đấu, phim, cơn mưa/tuyết, hội nghị', ex: '一场电影, 一场大雨', exVi: '1 bộ phim, 1 trận mưa lớn' },
  { mw: '顿 (dùn)', pinyin: 'dùn', level: 'HSK 3', category: 'Sự kiện', usage: 'Bữa ăn; trận (mắng, đánh)', ex: '吃一顿饭, 批评一顿', exVi: 'ăn 1 bữa, mắng 1 trận' },
  { mw: '阵 (zhèn)', pinyin: 'zhèn', level: 'HSK 4', category: 'Sự kiện', usage: 'Cơn gió, tràng pháo tay, tiếng cười thoáng qua', ex: '一阵风, 一阵掌声', exVi: '1 cơn gió, 1 tràng pháo tay' },
  { mw: '杯 / 瓶 (bēi / píng)', pinyin: 'bēi', level: 'HSK 1', category: 'Đồ chứa', usage: 'Cốc/ly (杯); chai/lọ (瓶)', ex: '一杯茶, 一瓶水', exVi: '1 tách trà, 1 chai nước' },
  { mw: '碗 / 盘 (wǎn / pán)', pinyin: 'wǎn', level: 'HSK 2', category: 'Đồ chứa', usage: 'Bát/tô (碗); đĩa (盘)', ex: '一碗面, 一盘饺子', exVi: '1 bát mì, 1 đĩa sủi cảo' },
  { mw: '盒 / 袋 (hé / dài)', pinyin: 'hé', level: 'HSK 3', category: 'Đồ chứa', usage: 'Hộp (盒); túi/bao (袋)', ex: '一盒牛奶, 一袋米', exVi: '1 hộp sữa, 1 túi gạo' },
  { mw: '串 (chuàn)', pinyin: 'chuàn', level: 'HSK 4', category: 'Đồ chứa', usage: 'Xâu, chùm, chuỗi: chìa khóa, nho, xiên nướng', ex: '一串葡萄, 一串钥匙', exVi: '1 chùm nho, 1 chùm chìa khóa' }
];
