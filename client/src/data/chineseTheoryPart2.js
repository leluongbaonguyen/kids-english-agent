/**
 * chineseTheoryPart2.js — Bách Khoa Lý Thuyết Tiếng Trung Siêu Chi Tiết (Phần 2: Chuyên đề 6 → 10)
 * Bao phủ HSK 3–5 Trung Cao Cấp → HSK 6 & HSK 3.0 Bậc 7–9 Siêu Nâng Cao.
 */

export const CHINESE_THEORY_PART_2 = [
  {
    id: 'zh_ba_bei_special',
    order: 6,
    icon: '🔄',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'core',
    title: 'Câu 把, 被, Tồn Hiện, Liên Động, Kiêm Ngữ & Chữ 有/是',
    subtitle: 'Disposal 把, Passive 被/叫/让/为…所, Existential, Serial Verb & Pivotal Sentences',
    color: 'from-pink-500 to-rose-600',
    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    summary:
      'Làm chủ toàn bộ cấu trúc câu đặc biệt của Tiếng Trung: Câu chữ 把 (5 luật sắt + 4 khuôn HSK 4–6), Câu bị động 被/叫/让/为…所 & bị động ý niệm, Câu tồn hiện, Câu liên động (连动句) và Câu kiêm ngữ (兼语句).',
    topics: [
      {
        id: 'zh_ba_sentence',
        title: '6.1 Câu Chữ 把 (把字句): 5 Điều Kiện Bắt Buộc & 4 Khuôn Thi HSK 4–6',
        level: 'HSK 3 → HSK 6',
        bilingualSummary:
          'ZH: 把字句核心：处置确定宾语，动词后必须有其他成分，否定/能愿放“把”前。 | VI: Câu chữ 把 nhấn mạnh cách xử lý hoặc di chuyển một tân ngữ xác định kèm kết quả rõ ràng.',
        signalWords: ['把 + O确定 + V + 补语/了', '没/不/想/别 + 把', 'V+在/到/给/成', '当成/看作'],
        formulas: [
          'Khung chuẩn: S + [副词/能愿/否定] + 把 + O (XÁC ĐỊNH) + V + [了 / Bổ ngữ KQ / XH / 在·到·给·成 / Trùng điệp]',
          '4 Khuôn Vàng HSK 4–6: (1) 把 + O + V + 在/到 + Nơi chốn | (2) 把 + O1 + V + 给 + O2 | (3) 把 + A + 看作/当成/当作/翻译成 + B | (4) 把 + O + V + 得 + Adj',
          '5 Luật Sắt: (1) O xác định; (2) V KHÔNG đứng trơ trọi; (3) 没/不/别/想/要/能/已经 đặt TRƯỚC 把; (4) Cấm V trạng thái/tri giác (是, 有, 在, 像, 知道, 喜欢, 看见, 听见); (5) Cấm dùng bổ ngữ khả năng (V得/不KQ) sau 把!'
        ],
        details: [
          'Bổ ngữ Xu hướng kép trong câu chữ 把: Toàn bộ xu hướng kép đứng SAU V (把书拿出来, 把照片挂上去, 把垃圾扔出去).',
          'Phủ định câu chữ 把 trong quá khứ dùng 没(有), trong lời cấm đoán dùng 别 / 不要, trong thói quen/ý muốn chủ quan dùng 不 (你别把手机弄丢了!).',
          'Khi nói động từ mang nghĩa tiếp nhận (giữ lại, quên, sửa, dịch) với tân ngữ có "这/那/我的/刚才提到的", ưu tiên 把 giúp câu chuẩn bản xứ gấp đôi câu SVO bình thường!'
        ],
        comparisonTable: {
          title: 'Sửa 4 lỗi chí mạng trong Câu chữ 把',
          headers: ['Câu SAI ❌', 'Câu ĐÚNG ✅', 'Lý do'],
          rows: [
            ['我把书没带来。', '我没把书带来。', 'Phủ định 没 đứng TRƯỚC 把'],
            ['我把苹果吃。', '我把苹果吃了 / 吃完了。', 'V không được đứng trơ trọi'],
            ['我把一个书看。', '我把那本书看完了。', 'Tân ngữ phải xác định + có KQ'],
            ['我把他看见了。', '我看见他了。', 'Cấm dùng 把 với V tri giác 看见']
          ]
        },
        examples: [
          { zh: '你千万别把我的秘密告诉别人！', pinyin: 'Nǐ qiānwàn bié bǎ wǒ de mìmì gàosu biérén!', vi: '别 đứng TRƯỚC 把; O xác định 我的秘密; sau V có tân ngữ gián tiếp 别人' },
          { zh: '他把那篇长文章翻译成越南语了。', pinyin: 'Tā bǎ nà piān cháng wénzhāng fānyì chéng Yuènányǔ le.', vi: 'Khuôn 把 + O + V + 成 + B (dịch A thành B)' }
        ],
        memoryTip: '💡 Nhớ câu thần chú 把: **"Trước 把 đặt KHÔNG/MUỐN; Giữa 把 là CÁI RÕ; Sau động từ phải có KẾT QUẢ!"**',
        trap: '⚠️ Cấm viết "我把衣服洗得干净" mà thiếu ý đánh giá mức độ tự nhiên, và tuyệt đối cấm "我把那句话听得懂" (dùng bổ ngữ khả năng thì KHÔNG dùng 把!).',
        quickCheck: {
          q: 'Sửa 2 lỗi trong câu: "昨天我把作业没写。"',
          a: '"昨天我没把作业写完。" (hoặc 写好).',
          explain: 'Đưa 没 lên trước 把 và thêm bổ ngữ kết quả (完/好) sau động từ 写.'
        }
      },
      {
        id: 'zh_bei_passive_existential',
        title: '6.2 Câu Bị Động (被 · 叫 · 让 · 为…所) & Câu Tồn Hiện (存现句)',
        level: 'HSK 3 → HSK 6',
        bilingualSummary:
          'ZH: 掌握“被/叫/让/为…所”被动句、意念被动句与存现句。 | VI: Hiểu khi nào cần 被, khi nào dùng bị động tự nhiên không 被, và công thức tả sự xuất hiện/tồn tại (Câu tồn hiện).',
        signalWords: ['被/叫/让', '为……所……', '意念被动', 'Nơi chốn + V + 着/了 + N无定'],
        formulas: [
          'Bị động chuẩn: S (chịu tác động) + [副词/能愿/没] + 被 / 叫 / 让 + (O tác nhân) + V + [了 / 补语 / 在...]',
          '被 có thể lược O (手机被偷了); 叫 và 让 BẮT BUỘC có O gây ra (蛋糕叫弟弟吃了 — cấm 蛋糕叫吃了!)',
          'Bị động văn viết trang trọng HSK 5–6: 为 + [Tác nhân] + 所 + V  (为人们所熟知 = được mọi người biết đến rộng rãi)',
          'Bị động ý niệm (không cần 被 — cực tự nhiên!): S(vật) + V + 了/KQ (作业写完了; 饭做好了; 信寄出去了!)',
          'Câu Tồn Hiện (存现句): [Địa điểm] + V + 着/了/过 + [Người/Vật KHÔNG xác định]  (门口站着两个保安; 天上飞来一只小鸟)'
        ],
        details: [
          'Hiện nay chữ 被 đã mở rộng sang cả sắc thái trung tính/tích cực trong báo chí ("他被评为优秀学生", "他被北京大学录取了"), nhưng trong hội thoại hàng ngày vẫn chuộng cho điều bất ngờ/không mong muốn.',
          'Phó từ phủ định & năng nguyện (没, 不, 已经, 应该, 可能) giống câu 把: PHẢI đứng **TRƯỚC 被** (钱包没被偷走).',
          'Luật sắt của Câu Tồn Hiện: (1) Đầu câu là cụm ĐỊA ĐIỂM (KHÔNG kèm 在!); (2) Cuối câu là danh từ KHÔNG XÁC ĐỊNH (thường có số lượng từ: 一只/两个/不少 — cấm nói 门口站着我的朋友!).'
        ],
        comparisonTable: {
          title: 'Phân biệt 4 dạng Bị động Tiếng Trung',
          headers: ['Dạng', 'Có bắt buộc tác nhân?', 'Văn phong', 'Ví dụ'],
          rows: [
            ['被字句', 'Không bắt buộc', 'Phổ thông / báo chí', '手机被摔坏了 / 被他拿走了'],
            ['叫 / 让字句', 'BẮT BUỘC có tác nhân', 'Khẩu ngữ thân mật', '苹果叫妹妹吃了'],
            ['为……所……', 'Bắt buộc có tác nhân', '书面语 (HSK 5–6)', '这项技术为世界所关注'],
            ['意念被动', 'Không dùng từ bị động', 'Tự nhiên nhất!', '晚饭已经做好了']
          ]
        },
        examples: [
          { zh: '手机被弟弟不小心摔坏了，幸好能修好。', pinyin: 'Shǒujī bèi dìdi bù xiǎoxīn shuāihuài le, xìnghǎo néng xiūhǎo.', vi: '被 (có tác nhân) + bị động ý niệm tự nhiên (xiūhǎo)' },
          { zh: '草地上躺着一只可爱的小狗。', pinyin: 'Cǎodì shàng tǎngzhe yì zhī kě\'ài de xiǎogǒu.', vi: 'Câu tồn hiện: địa điểm + V着 + N không xác định' },
          { zh: '他被清华大学录取了。', pinyin: 'Tā bèi Qīnghuá Dàxué lùqǔ le.', vi: 'Ví dụ chữ 被 mang nghĩa tích cực (trúng tuyển Thanh Hoa)' }
        ],
        memoryTip: '💡 Bị động Tiếng Trung ≠ Tiếng Anh: Gặp vật làm chủ ngữ ("cơm nấu xong rồi", "bài làm xong rồi") → ưu tiên **KHÔNG dùng 被**!',
        trap: '⚠️ Sai kinh điển: "在门口站着一个人" ❌ (Câu tồn hiện KHÔNG có chữ 在 trước địa điểm!) → "门口站着一个人" ✅!',
        quickCheck: {
          q: 'Đâu là câu ĐÚNG: (A) 在墙上挂着一张地图。 (B) 墙上挂着我的照片。 (C) 墙上挂着一张中国地图。',
          a: 'C đúng.',
          explain: '(A) thừa 在 đầu câu; (B) tân ngữ cuối xác định (我的); (C) chuẩn 存现句 (墙上 + 挂着 + 一张中国地图).'
        }
      },
      {
        id: 'zh_serial_pivotal_shi',
        title: '6.3 Câu Liên Động (连动句), Câu Kiêm Ngữ (兼语句) & Câu Chữ 有 / 是',
        level: 'HSK 2 → HSK 5',
        bilingualSummary:
          'ZH: 连动句（按时间顺序连用动词）与兼语句（请/叫/让/使/令）结构精析。 | VI: Nắm thứ tự chuỗi động từ không cần liên từ và cấu trúc sai khiến/khiến cho chuẩn xác.',
        signalWords: ['连动句', '兼语句', '请/叫/让/派/使/令', '有 + N + V', '是……的'],
        formulas: [
          'Câu Liên Động (1 chủ ngữ làm liên tiếp 2+ V theo TRẬT TỰ THỜI GIAN/PHƯƠNG THỨC): S + V1(O1) + V2(O2)  (我坐地铁去学校; 他打开电脑查资料)',
          'Câu Kiêm Ngữ (O của V1 kiêm luôn S của V2!): S + [请 / 叫 / 让 / 派 / 劝 / 使 / 令 / 帮助] + O(S2) + V2  (老师请他回答问题)',
          'Câu chữ 有 kiêm ngữ (giới thiệu tồn tại): 我有一个朋友住在北京 (Tôi có 1 người bạn sống ở Bắc Kinh)'
        ],
        details: [
          'Trong Câu Liên Động, thứ tự V1 → V2 **phản ánh đúng thời gian & logic**: "去超市买菜" (tới siêu thị RỒI mua rau — cấm đảo thành 买菜去超市 nếu chưa mua xong!). Trạng từ phủ định & phó từ thời gian đặt TRƯỚC V1 (我没坐地铁去).',
          'Trong Câu Kiêm Ngữ, chữ 使 (shǐ) và 令 (lìng) là **cực phẩm văn viết HSK 4–6** nghĩa "làm cho/khiến cho" (这件事使他非常感动; 令人惊讶 = khiến người ta kinh ngạc!).',
          'Phủ định câu kiêm ngữ: Đặt 没/不/别 trước V1 (妈妈不让我熬夜) hoặc trước V2 tùy ý muốn (我劝他别抽烟).'
        ],
        comparisonTable: {
          title: 'Phân biệt 连动句 vs 兼语句',
          headers: ['Loại câu', 'Chủ ngữ của V2', 'Ví dụ'],
          rows: [
            ['连动句 (Liên động)', 'Vẫn là S1 ban đầu', '我去图书馆看书。(我 đi & 我 đọc)'],
            ['兼语句 (Kiêm ngữ)', 'Là O1 đứng giữa!', '我请他看电影。(我 mời & 他 xem)']
          ]
        },
        examples: [
          { zh: '他每天骑自行车去公司上班。', pinyin: 'Tā měitiān qí zìxíngchē qù gōngsī shàngbān.', vi: 'Chuỗi 3 động từ liên hoàn (骑 → 去 → 上班) cùng chủ ngữ 他' },
          { zh: '这次经历使我学会了独立思考。', pinyin: 'Zhè cì jīnglì shǐ wǒ xuéhuìle dúlì sīkǎo.', vi: 'Câu kiêm ngữ HSK 5: 使 + 我 + 学会了...' }
        ],
        memoryTip: '💡 Gặp "đi đâu làm gì" hoặc "dùng phương tiện gì đi đâu" → cứ xếp thẳng 2 động từ **theo dòng thời gian**, khỏi cần chèn chữ "để"!',
        trap: '⚠️ Phân biệt 让 (cho phép/khiến cho — khẩu ngữ) vs 使/令 (khiến cho — văn viết cảm xúc, KHÔNG dùng để xin phép "使我进来" ❌!).',
        quickCheck: {
          q: 'Dịch sang Tiếng Trung (câu kiêm ngữ): "Mẹ không cho phép tôi uống cà phê buổi tối."',
          a: '妈妈不让我晚上喝咖啡。',
          explain: 'Phủ định 不 đặt trước V1 (让), thời gian 晚上 đặt trước V2 (喝).'
        }
      }
    ]
  },
  {
    id: 'zh_comparison_time_adverbs',
    order: 7,
    icon: '⚖️',
    levelRange: 'HSK 2 → HSK 6',
    tier: 'core',
    title: 'Hệ Thống So Sánh, Phó Từ Kinh Điển, Năng Nguyện & Cặp Từ Dễ Nhầm',
    subtitle: 'Comparisons (比/不如/越), Adverb Pairs (才/就, 又/再, 刚/刚才), Modals & Synonyms',
    color: 'from-emerald-500 to-teal-600',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    summary:
      'Làm chủ 6 cấu trúc so sánh (cấm 很 sau 比!), 7 cặp phó từ kinh điển (才/就, 又/再, 刚/刚才, 本来/原来, 终于/到底, 一直/总是, 还/再), hệ thống Động từ năng nguyện và 8 cặp từ dễ nhầm nhất HSK 3–6.',
    topics: [
      {
        id: 'zh_comparisons_all',
        title: '7.1 6 Cấu Trúc So Sánh Chuẩn & Điều Cấm Kỵ Sau 比',
        level: 'HSK 2 → HSK 5',
        bilingualSummary:
          'ZH: 六大比较句型：“比”字句严禁加“很/非常/太”。 | VI: Trọn bộ 6 mẫu so sánh từ cơ bản đến tăng tiến 越来越 / 越A越B và nguyên tắc sống còn sau 比.',
        signalWords: ['比…得多/一点儿', '没有 / 不如', '跟……一样', '越来越', '越A越B'],
        formulas: [
          '1. So sánh hơn: A + 比 + B + Adj + [一点儿 / 得多 / 多了 / số liệu] — CẤM 很/非常/真/太 trước Adj!',
          '2. Phủ định của 比: A + 没有 + B + (这么/那么) + Adj  HOẶC  A + 不如 + B (+ Adj/V) (A không bằng B)',
          '3. So sánh bằng: A + 跟 / 和 + B + 一样 (+ Adj)  (Phủ định: 不一样)',
          '4. Tăng tiến 1 vế: 越来越 + Adj / Động từ tâm lý (越来越好, 越来越喜欢 — KHÔNG thêm 很!)',
          '5. Càng... càng...: 越 A 越 B (cùng chủ ngữ: 越学越有意思) | S1 + 越 + V1, S2 + 越 + V2 (雨越下越大)',
          '6. So sánh hành động (得): A + V + 得 + 比 + B + Adj  =  A + 比 + B + V + 得 + Adj (他跑得比我快)'
        ],
        details: [
          'Muốn nhấn mạnh chênh lệch TRƯỚC tính từ trong câu 比 → chỉ được dùng 更 (gèng) hoặc 还 (hái): "今天比昨天**更**冷" ✅! Muốn nhấn mạnh SAU tính từ → dùng "得多 / 多了" (nhiều) hoặc "一点儿 / 一些" (chút ít).',
          'Khi so sánh có **phó từ phủ định 不** hoặc **chỉ số lượng**: "我**不**比他高" (= tôi không cao hơn anh ấy, có thể bằng hoặc thấp hơn); "他比我高**五厘米**" (số chênh lệch đặt SAU tính từ!).',
          'Cấu trúc "有" trong câu hỏi/phỏng đoán bằng nhau: "他有你高吗？" (Anh ấy có cao bằng bạn không?).'
        ],
        comparisonTable: {
          title: 'Bảng từ bổ trợ ĐƯỢC PHÉP vs CẤM trong câu chữ 比',
          headers: ['Vị trí', 'ĐƯỢC DÙNG ✅', 'CẤM DÙNG ❌'],
          rows: [
            ['Trước Adj', '更 (hơn nữa), 还 (còn hơn)', '很, 非常, 真, 太, 挺'],
            ['Sau Adj', '得多, 多了, 一点儿, 一些, số chênh', '很, 非常'],
            ['Phủ định', '不比 / 没有 / 不如', '比……不……']
          ]
        },
        examples: [
          { zh: '坐高铁比坐普通火车快得多，而且也更舒服。', pinyin: 'Zuò gāotiě bǐ zuò pǔtōng huǒchē kuài de duō, érqiě yě gèng shūfu.', vi: '比...得多 (sau Adj) + 更 (trước Adj)' },
          { zh: '你的汉语水平越学越好，我觉得我说得不如你流利。', pinyin: 'Nǐ de Hànyǔ shuǐpíng yuè xué yuè hǎo, wǒ juéde wǒ shuō de bùrú nǐ liúlì.', vi: '越A越B + 不如' }
        ],
        memoryTip: '💡 Gặp câu có **比** → **CẮT NGAY 很/非常/太**! Muốn nói "rất nhiều" hãy đẩy xuống đuôi thành **得多 / 多了**!',
        trap: '⚠️ "他比我很聪明" ❌, "天气越来越很好" ❌, "我比他跑得更快" đúng nhưng "我比他很快" sai nặng!',
        quickCheck: {
          q: 'Sửa câu: "今天河内比胡志明市非常冷。"',
          a: '"今天河内比胡志明市冷得多。" (hoặc 更冷).',
          explain: 'Cấm dùng 非常 trong câu 比.'
        }
      },
      {
        id: 'zh_tricky_adverbs',
        title: '7.2 Phân Biệt 7 Cặp Phó Từ Kinh Điển Hay Nhầm Nhất (HSK 2–6)',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 精析才/就、又/再、刚/刚才、本来/原来、终于/到底、一直/总是。 | VI: Giải mã rạch ròi sắc thái thời gian, cảm xúc và cú pháp của 7 cặp phó từ bẫy thi HSK 2–6.',
        signalWords: ['才 vs 就', '又 vs 再', '刚 vs 刚才', '本来 vs 原来', '终于 vs 到底', '一直 vs 总是'],
        formulas: [
          '就 (sớm, nhanh, dễ, thuận lợi: 七点他就来了) ≠ 才 (muộn, chậm, khó, ít: 九点他才来 — KHÔNG dùng 了 cuối câu với 才!)',
          '又 (lặp lại ĐÃ xảy ra: 今天他又迟到了) ≠ 再 (lặp lại CHƯA/SẼ xảy ra: 请你再说一遍)',
          '刚 (Phó từ "vừa mới" → sau S, trước V, KHÔNG đứng đầu câu, không + 不: 他刚走) ≠ 刚才 (Danh từ thời gian "vừa nãy" → đứng trước/sau S, đi được với 没/不)',
          '本来 (vốn dĩ ban đầu, sau đổi khác) ≠ 原来 (hóa ra bây giờ mới biết sự thật; hoặc trước đây vốn vậy)',
          '终于 (cuối cùng mong đợi đã thành — tích cực!) ≠ 到底 / 究竟 (rốt cuộc là sao — câu hỏi/bức xúc: 你到底去不去?)'
        ],
        details: [
          'Thêm cặp **一直** (liên tục xuyên suốt không gián đoạn từ trước đến nay: 一直下雨, 一直往前走) ≠ **总是** (lặp đi lặp lại thành thói quen cố hữu, hay mang sắc thái phàn nàn: 你总是迟到!).',
          'Cặp **还 (hái)** vs **再 (zài)** khi nói "thêm": Trong CÙNG 1 lần chưa xong dùng 还 (我还要再喝一杯 — còn muốn thêm); lặp sang LẦN MỚI dùng 再 (明天再来).',
          'Phân biệt **往往** (quy luật khách quan hay xảy ra trong điều kiện nào: 周末这里往往很多人) ≠ **常常** (tần suất chủ quan thường xuyên: 我常常去公园).'
        ],
        comparisonTable: {
          title: 'Bảng so nhanh 4 cặp phó từ số 1 đề HSK',
          headers: ['Cặp', 'Từ A', 'Từ B', 'Dấu hiệu vàng'],
          rows: [
            ['就 / 才', '就 = sớm / dễ (+了)', '才 = muộn / khó (không 了!)', '八点就到了 vs 十点才到'],
            ['又 / 再', '又 = lặp ĐÃ xảy ra', '再 = lặp SẮP xảy ra', '昨天又下雨 vs 明天再见'],
            ['刚 / 刚才', '刚 = phó từ (chỉ sau S)', '刚才 = danh từ (trước/sau S)', '刚才我没看到 / 他刚来'],
            ['本来 / 原来', '本来 = vốn định thế', '原来 = hóa ra là thế!', '原来是你啊！']
          ]
        },
        examples: [
          { zh: '他刚才来过电话，说飞机五点就到了，我们九点才见面。', pinyin: 'Tā gāngcái láiguò diànhuà, shuō fēijī wǔ diǎn jiù dào le, wǒmen jiǔ diǎn cái jiànmiàn.', vi: '刚才 + 就 (sớm, có 了) vs 才 (muộn, không 了)' },
          { zh: '我本来以为是他，原来是他的双胞胎弟弟！', pinyin: 'Wǒ běnlái yǐwéi shì tā, yuánlái shì tā de shuāngbāotāi dìdi!', vi: '本来 (nghĩ ban đầu) vs 原来 (hóa ra sự thật)' }
        ],
        memoryTip: '💡 **又 = quá khứ (đã lặp)**; **再 = tương lai (hẹn gặp lại → 再见!)**; **才 = chậm trễ nên CẤM gắn 了 ở đuôi**!',
        trap: '⚠️ "你刚才刚吃过饭" đúng ✅; nhưng "刚才你..." thì đổi sang "刚你..." là SAI ❌ (vì 刚 là phó từ, cấm đứng trước chủ ngữ!).',
        quickCheck: {
          q: 'Điền 才 hoặc 就: "这本书我只看了一天___看完了，他看了一个星期___看完。"',
          a: '就 • 才.',
          explain: '1 ngày (nhanh/dễ) → 就; 1 tuần (lâu/chậm) → 才.'
        }
      },
      {
        id: 'zh_modals_synonyms',
        title: '7.3 Động Từ Năng Nguyện (会/能/可以/要/应该/得) & 8 Cặp Từ Dễ Nhầm',
        level: 'HSK 1 → HSK 6',
        bilingualSummary:
          'ZH: 能愿动词辨析与HSK高频近义词（合适/适合、经过/通过、以为/认为等）。 | VI: Phân biệt rạch ròi 会/能/可以, 要/想/应该/必须/得 và 8 cặp từ cận nghĩa siêu dễ nhầm ở HSK 3–6.',
        signalWords: ['会/能/可以', '要/想/必须/得', '合适 vs 适合', '经过 vs 通过', '一点儿 vs 有点儿'],
        formulas: [
          '会 (kỹ năng do HỌC được: 会游泳; HOẶC dự đoán sẽ: 明天会下雨) ≠ 能 (khả năng khách quan/sức khỏe/điều kiện: 能来吗？) ≠ 可以 (được phép, gợi ý: 可以拍照吗？)',
          'Phủ định: 不要 / 别 (đừng — cấm) ≠ 不用 / 不必 (không cần — miễn là) ≠ 不能 (không được phép/không thể)',
          '想 (muốn nhẹ nhàng) < 要 (muốn dứt khoát/sẽ/cần) < 应该 (nên) < 得 děi / 必须 (bắt buộc phải)',
          '一点儿 vs 有点儿: Adj + 一点儿 (hơn 1 chút: 便宜一点儿!) ≠ 有(一)点儿 + Adj (hơi... — thường mang nghĩa chê/không hài lòng: 有点儿贵!)'
        ],
        details: [
          'Cặp (1)–(4): **适合** (động từ + O: 适合我) vs **合适** (tính từ đứng cuối: 很合适, không + O!); **经过** (đi qua/trải qua quá trình) vs **通过** (thông qua phương tiện/thi đỗ/duyệt qua); **以为** (tưởng nhầm sai sự thật!) vs **认为** (cho rằng có căn cứ); **其实** (thật ra — lật ngược kỳ vọng) vs **实际上** (trên thực tế khách quan).',
          'Cặp (5)–(8): **关于** (về mặt chủ đề — đứng đầu câu + 的) vs **对于** (đối với thái độ hướng tới đối tượng); **按照** (làm theo kế hoạch/quy định) vs **根据** (căn cứ vào sự thật/bằng chứng); **体验** (trải nghiệm trực tiếp) vs **经验** (kinh nghiệm tích lũy); **结果** (kết quả cuối cùng/liên từ) vs **效果** (hiệu quả đạt được).'
        ],
        comparisonTable: {
          title: 'Bảng vàng 4 cặp từ "Sát thủ phòng thi" HSK 4–5',
          headers: ['Cặp', 'Từ A (+ Ngữ pháp)', 'Từ B (+ Ngữ pháp)'],
          rows: [
            ['合适 / 适合', '合适 (Adj — KHÔNG + O): 这件很合适。', '适合 (V — CÓ + O): 这件适合你。'],
            ['以为 / 认为', '以为 = tưởng nhầm (trái sự thật)', '认为 = nhận định (khách quan)'],
            ['一点儿 / 有点儿', 'Adj + 一点儿 (mong đổi tốt hơn)', '有点儿 + Adj (chê hơi tệ)'],
            ['不用 / 不要', '不用 = không cần làm', '不要 / 别 = đừng làm (cấm!)']
          ]
        },
        examples: [
          { zh: '这双鞋很合适，非常适合去爬山。', pinyin: 'Zhè shuāng xié hěn héshì, fēicháng shìhé qù páshān.', vi: '合适 không mang tân ngữ; 适合 mang tân ngữ/động từ sau' },
          { zh: '我以前以为汉语很难，后来才发现它很有规律。', pinyin: 'Wǒ yǐqián yǐwéi Hànyǔ hěn nán, hòulái cái fāxiàn tā hěn yǒu guīlǜ.', vi: '以为 (nghĩ nhầm trước đây) + 才 (sau mới nhận ra)' }
        ],
        memoryTip: '💡 **以为 = TƯỞNG NHẦM** (đã sai!); **认为 = NHẬN ĐỊNH** (quan điểm nghiêm túc). **适合 + O**; **合适 chấm hết!**',
        trap: '⚠️ Cấm viết "这件衣服很适合" đứng cụt không tân ngữ (dùng 合适!) hoặc "这件衣服很合适我" (dùng 适合我!) — và cấm nói "不用吸烟" khi muốn cấm (phải dùng "请不要/请勿吸烟"!)!',
        quickCheck: {
          q: 'Chọn đúng: "这件衣服价格___贵，请你便宜___吧！" (有点儿 / 一点儿)',
          a: '有点儿 • 一点儿.',
          explain: '有点儿 + Adj (phàn nàn hơi đắt); Adj + 一点儿 (đề nghị rẻ đi một chút).'
        }
      }
    ]
  },
  {
    id: 'zh_pronouns_special_usage',
    order: 8,
    icon: '🧭',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'advanced',
    title: 'Đại Từ Phiếm Chỉ, Động Từ Ly Hợp, Trùng Điệp & 16 Giới Từ Vàng',
    subtitle: 'Indefinite Interrogatives, Separable Verbs (离合词), Reduplication & Prepositions',
    color: 'from-fuchsia-500 to-purple-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    summary:
      'Giải mã đại từ nghi vấn không để hỏi (谁都, 什么也, V1就V1), kho 30 động từ ly hợp (见面, 睡觉, 结婚, 帮忙), quy tắc lặp động/tính từ (AA, AABB, ABAB) và hệ thống 16 giới từ cốt lõi của Tiếng Trung.',
    topics: [
      {
        id: 'zh_indefinite_wh',
        title: '8.1 Đại Từ Nghi Vấn Phiếm Chỉ (谁都 / 什么也 / 哪儿都 / Wh1…就…Wh1)',
        level: 'HSK 3 → HSK 6',
        bilingualSummary:
          'ZH: 疑问代词任指用法：全称概括、对应句与极小量强调。 | VI: Cách người bản xứ biến từ để hỏi (谁/什么/哪儿/怎么) thành câu bao quát toàn thể "ai cũng / gì cũng / đâu cũng".',
        signalWords: ['谁都', '什么也', '哪儿都', 'Wh…就…Wh', '一 + LT + 也/都 + 不/没'],
        formulas: [
          'Bao quát toàn bộ: [谁 / 什么 / 哪儿 / 什么时候 / 怎么] + 都 / 也 + V  (谁都知道 ai cũng biết; 哪儿也不想去 chẳng muốn đi đâu)',
          'Hô ứng 2 vế cùng từ hỏi (Hễ... nào thì... nấy): S + [Wh1] + V1, 就 + [Wh1] + V2  (你去哪儿，我就去哪儿)',
          'Cực tiểu "Một chút cũng không": 一 + [Lượng từ] + (N) + 也/都 + 不/没 + V  (一句话也不说; 一点儿也不累; 一毛钱也没花)',
          'Mơ hồ bất định: 好像有人 / 好像什么地方不对劲 / 想找点儿什么吃的'
        ],
        details: [
          'Trong cấu trúc phủ định, **都** và **也** đều dùng được ("我什么都不/没吃" = "我什么也不/没吃"); trong câu KHẲNG ĐỊNH chỉ ưu tiên **都** ("谁都喜欢" ✅).',
          'Với cụm nhấn cực tiểu "一……也/都不……": Nếu là động từ ăn/uống/biết → dùng danh từ đơn vị nhỏ nhất (一口水也没喝, 一个字也不会写, 一点儿时间都没有).'
        ],
        comparisonTable: {
          title: 'Phân biệt 3 cách dùng từ nghi vấn trong Tiếng Trung',
          headers: ['Chức năng', 'Dấu hiệu', 'Ví dụ'],
          rows: [
            ['Câu hỏi thật', 'Có dấu ?', '你想买什么？'],
            ['Phiếm chỉ bao quát', 'Đi kèm 都 / 也', '我什么都想买！'],
            ['Hô ứng song đôi', 'Wh1 ... 就 ... Wh1', '你想买什么就买什么！']
          ]
        },
        examples: [
          { zh: '无论遇到什么困难，大家都会一直帮你的。', pinyin: 'Wúlùn yùdào shénme kùnnan, dàjiā dōu huì yìzhí bāng nǐ de.', vi: 'Phiếm chỉ 什么困难 kết hợp 都' },
          { zh: '他今天忙得一口水都没喝。', pinyin: 'Tā jīntiān máng de yì kǒu shuǐ dōu méi hē.', vi: 'Nhấn mạnh cực tiểu: 一口水都没喝' }
        ],
        memoryTip: '💡 Gặp "谁 / 什么 / 哪儿" đầu mệnh đề khẳng/phủ định → kiểm tra ngay xem đã có **都** hoặc **也** đi kèm chưa!',
        trap: '⚠️ Thiếu 都/也 ("什么不吃" ❌ → "什么都不吃" ✅) hoặc dùng "一点儿" sai vị trí trong câu cực tiểu!',
        quickCheck: {
          q: 'Hoàn thành câu "Tôi chẳng biết một chữ Hán nào cả": 我一个汉字___不认识。',
          a: '也 (hoặc 都).',
          explain: 'Cấu trúc cực tiểu phủ định: 一 + LT + N + 也/都 + 不/没 + V.'
        }
      },
      {
        id: 'zh_separable_reduplication',
        title: '8.2 Top 24 Động Từ Ly Hợp (离合词) & Trùng Điệp Động / Tính Từ',
        level: 'HSK 2 → HSK 5',
        bilingualSummary:
          'ZH: 离合词不可直接带宾语；动词重叠（ABAB）与形容词重叠（AABB）严禁混淆。 | VI: 90% học viên sai câu chữ 见面/帮忙/结婚 vì quên chúng là Động từ Ly hợp; nhớ phân biệt ABAB (V) vs AABB (Adj)!',
        signalWords: ['见面/帮忙/睡觉/结婚', 'ABAB (V)', 'AABB (Adj)', '禁止带宾语'],
        formulas: [
          'Top Động từ Ly hợp: 见面 (gặp), 帮忙 (giúp), 睡觉 (ngủ), 洗澡 (tắm), 结婚 (kết hôn), 生气 (giận), 跳舞 (nhảy), 散步 (đi dạo), 请假 (xin nghỉ), 聊天 (tám chuyện), 唱歌 (hát), 游泳 (bơi), 理发 (cắt tóc), 道歉 (xin lỗi), 毕业 (tốt nghiệp), 照相 (chụp ảnh), 吃亏 (chịu thiệt), 担心 (chú ý 担心 CÓ mang O!)',
          'LUẬT THÉP: Cấm đặt tân ngữ sau cả cụm! (SAI: 见面他, 帮忙我, 结婚她, 道歉他 → ĐÚNG: 跟他见面, 帮我的忙, 跟她结婚, 向他道歉!)',
          'Chèn thành phần VÀO GIỮA: 了/过/着/Thời lượng/Động lượng/Tính từ (见了一次面, 睡了八小时觉, 游了半小时泳, 生他的气, 帮一个大忙, 毕了业)',
          'Trùng điệp Động từ (nhẹ nhàng, thử): V V / V一V / V了V (看看, 试一试); 2 âm tiết: **ABAB** (休息休息, 讨论讨论, 学习学习); ly hợp: **AAB** (散散步, 聊聊天, 洗洗澡)',
          'Trùng điệp Tính từ (miêu tả sống động — **CẤM dùng 很**!): AA的 (高高的, 慢慢地); 2 âm tiết: **AABB** (高高兴兴, 干干净净, 明明白白, 认认真真)'
        ],
        details: [
          'Một số từ ly hợp đặc biệt đã mang chữ 经/心 vẫn cần để ý: 放心 (có thể dùng 放心好了), 关心 / 担心 (đã chuyển hóa thành động từ thường mang được tân ngữ: 担心他 ✅!).',
          'Khi dùng 2 âm tiết lặp lại làm trạng ngữ cho động từ: 高高兴兴地回家, 认认真真地复习.'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu Động từ ABAB vs Tính từ AABB vs Ly hợp AAB',
          headers: ['Loại từ', 'Công thức lặp', 'Ví dụ', 'Gắn 很 được không?'],
          rows: [
            ['Động từ 2 âm tiết', 'AB → ABAB', '休息 → 休息休息 (nghỉ chút)', 'KHÔNG'],
            ['Động từ Ly hợp', 'AB → AAB', '散步 → 散散步 (dạo chút)', 'KHÔNG'],
            ['Tính từ 2 âm tiết', 'AB → AABB', '干净 → 干干净净 (rất sạch)', 'CẤM 很! (很干干净净 ❌)']
          ]
        },
        examples: [
          { zh: '昨天我跟他见了一次面，聊得高高兴兴的。', pinyin: 'Zuótiān wǒ gēn tā jiànle yí cì miàn, liáo de gāogāoxìngxìng de.', vi: '见了一次面 (chèn giữa ly hợp) + AABB 高高兴兴' },
          { zh: '别生我的气了，我们出去散散步、休息休息吧！', pinyin: 'Bié shēng wǒ de qì le, wǒmen chūqù sànsanbù, xiūxi xiūxi ba!', vi: '生我的气 + 散散步 (AAB) + 休息休息 (ABAB)' }
        ],
        memoryTip: '💡 Kiểm tra nhanh: **"V + 1 + O" có nghĩa hợp lý không?** (見 mặt, 睡 giấc, 洗 tắm, 结 hôn, 帮 sự bận) → Có → **LY HỢP**, phải tách giữa!',
        trap: '⚠️ Cấm viết "结婚他", "睡觉八小时", "高兴高兴" (nhầm sang ABAB của động từ — đúng phải là 高高兴兴 AABB!), "很漂漂亮亮"!',
        quickCheck: {
          q: 'Sửa câu: "我昨天见面他，然后我们聊聊天了三个小时。"',
          a: '"我昨天跟他见了面，然后我们聊了三个小时天。"',
          explain: '见面 dùng 跟...见面; thời lượng 三个小时 chèn giữa 聊 và 天 (không dùng lặp 聊聊天 khi có thời lượng).'
        }
      },
      {
        id: 'zh_prepositions_16',
        title: '8.3 16 Giới Từ Vàng Tiếng Trung (介词: 在·到·给·对·向·往·离·关于·对于·除了)',
        level: 'HSK 1 → HSK 6',
        bilingualSummary:
          'ZH: 汉语16个高频介词框架：位置、方向、对象、时间起点与排除范围。 | VI: Giới từ + Tân ngữ đứng TRƯỚC động từ để định vị thời gian, khoảng cách, hướng đi và đối tượng tác động.',
        signalWords: ['在/从/离', '向/往/朝', '对/对于/关于', '按照/根据', '除了……以外'],
        formulas: [
          'Khoảng cách & Thời điểm: 从 A 到 B (từ A tới B) | 离 (cách bao xa/bao lâu: 我家离学校很近; 离考试还有三天 — CẤM dùng 从 cho khoảng cách tĩnh!) | 自从 (kể từ khi — việc QK đã bắt đầu)',
          'Hướng chuyển động: 往 (hướng đi của đường/xe: 往前走, 往右拐) | 向 (hướng mặt/hành động tới ai: 向老师请教, 向他道歉) | 朝 (quay mặt về phía: 朝我笑)',
          'Đối tượng & Chủ đề: 对 (với/đối với: 对我很好; 对身体有益) | 关于 (về mặt đề tài: 关于AI的报告 — đứng ĐẦU câu được!) | 对于 (đối với lập trường/đánh giá: 对于这个问题，我认为...)',
          'Căn cứ: 按照 (tuân theo kế hoạch/yêu cầu/thứ tự) | 根据 (căn cứ vào sự thật/số liệu/báo cáo)',
          'Loại trừ vs Bao hàm: 除了 A 以外，都… (= TRỪ A ra, tất cả đều...) ≠ 除了 A 以外，还/也… (= NGOÀI A ra, còn/cũng...)'
        ],
        details: [
          'Cực hay nhầm **关于** vs **对于**: 关于 mở đầu cụm định ngữ được (关于环境的书 ✅; cấm 对于环境的书 ❌). 关于 hay đứng trước chủ ngữ; 对于 đứng trước hoặc sau chủ ngữ đều chuẩn.',
          'Phân biệt **跟/和** (và/với) trong văn viết đổi sang **与 / 同**; **给** (cho ai / làm giùm ai) và **为** (vì lợi ích/mục đích của ai: 为你骄傲 = tự hào vì bạn; 为了未来 = vì tương lai).'
        ],
        comparisonTable: {
          title: 'Phân biệt 3 cặp giới từ "hay rớt điểm" HSK 3–5',
          headers: ['Cặp', 'Giới từ A', 'Giới từ B', 'Ví dụ phân biệt'],
          rows: [
            ['离 / 从', '离 = cách (khoảng cách tĩnh)', '从 = từ (điểm bắt đầu di chuyển)', '我家离地铁站1公里 / 从我家走到地铁站'],
            ['往 / 向', '往 = hướng đi lại, rẽ', '向 = hướng tới người (hỏi/xin lỗi)', '往前直走 / 向老师道歉'],
            ['除了…都 / 还', '都 = TRỪ RA (loại trừ)', '还/也 = NGOÀI RA (cộng thêm)', '除了他都去了 / 除了中文还会英文']
          ]
        },
        examples: [
          { zh: '除了小王以外，大家都去参加了关于人工智能的讲座。', pinyin: 'Chúle Xiǎo Wáng yǐwài, dàjiā dōu qù cānjiāle guānyú réngōng zhìnéng de jiǎngzuò.', vi: '除了...都 (trừ Tiểu Vương ra) + 关于...的 (định ngữ chủ đề)' },
          { zh: '学校离我家只有两公里，一直往前走就到了。', pinyin: 'Xuéxiào lí wǒ jiā zhǐ yǒu liǎng gōnglǐ, yìzhí wǎng qián zǒu jiù dào le.', vi: '离 (khoảng cách) + 往 (hướng di chuyển)' }
        ],
        memoryTip: '💡 Gặp "cách X km / còn X ngày nữa tới Tết" → khóa **离** (我家**离**公司远; **离**过年还有五天)!',
        trap: '⚠️ Cấm viết "从我家到学校有三公里远" khi diễn tả vị trí tĩnh — tự nhiên phải là "我家离学校有三公里"! Cấm nhầm 除了...都 với 除了...还!',
        quickCheck: {
          q: 'Điền 离 hoặc 从: "___中秋节还有两周，我们打算___北京出发去杭州。"',
          a: '离 • 从.',
          explain: 'Khoảng thời gian còn lại tới mốc lễ dùng 离; điểm xuất phát chuyến đi dùng 从.'
        }
      }
    ]
  },
  {
    id: 'zh_complex_clauses',
    order: 9,
    icon: '🧩',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'advanced',
    title: 'Hệ Thống 8 Loại Câu Phức & Liên Từ Biện Chứng (复句大全)',
    subtitle: 'Conditional, Concessive, Causal, Preference, Progressive & Purpose Clauses',
    color: 'from-indigo-500 to-cyan-600',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    summary:
      'Làm chủ hoàn chỉnh cả 8 nhóm Câu Phức trọng tâm HSK 3–6: Điều kiện (只要/只有/除非), Nhượng bộ (即使/尽管/无论), Nhân quả (既然/由于), Lựa chọn (宁可/与其), Tăng tiến (不但/不仅/况且), Đồng thời (既…又/一边…一边) và Mục đích (以便/以免/为了).',
    topics: [
      {
        id: 'zh_conditional_concessive',
        title: '9.1 Điều Kiện (只要…就 / 只有…才 / 除非) & Nhượng Bộ (即使 / 尽管 / 无论)',
        level: 'HSK 3 → HSK 6',
        bilingualSummary:
          'ZH: 条件复句（充分/必要）与让步复句（假设/事实/无条件）精确区分。 | VI: Phân biệt sâu sắc điều kiện đủ (只要), điều kiện duy nhất (只有), giả thiết (即使), sự thật nhượng bộ (尽管) và bao quát (无论/不管).',
        signalWords: ['只要…就', '只有…才', '除非…否则', '即使…也', '尽管…还是', '无论/不管…都'],
        formulas: [
          '只要 A，就 B : CHỈ CẦN A thì B (điều kiện ĐỦ — dễ đạt)',
          '只有 A，才 B : CHỈ CÓ A mới B (điều kiện CẦN duy nhất — thiếu A không thể B!)',
          '除非 A，才 B / 否则… : TRỪ PHI A mới B / Nếu không thì...',
          '即使 / 哪怕 A，也 B : CHO DÙ A (giả thiết chưa chắc có thật), vẫn B',
          '尽管 / 虽然 A，但是/可是/还是 B : MẶC DÙ A (sự thật ĐÃ có rồi!), vẫn B',
          '无论 / 不管 + [A 还是 B / V不V / Wh-word]，都/也 + C : BẤT KỂ điều kiện nào, đều C!'
        ],
        details: [
          'Bẫy HSK 4–5 giữa **即使** vs **尽管** vs **无论**: (1) **尽管**: trời ĐANG mưa thật rồi ("尽管今天下雨，我们还是去了"); (2) **即使**: trời chưa mưa, chỉ giả sử ("即使明天下雨，我们也要去"); (3) **无论/不管**: bắt buộc đi với câu lựa chọn/nghi vấn bao trùm MỌI khả năng ("不管下不下雨，我们都去")!',
          'Vị trí Chủ ngữ trong câu phức: CÙNG 1 chủ ngữ → đặt S TRƯỚC liên từ 1 ("他虽然很忙，但是坚持运动"); KHÁC chủ ngữ → đặt S SAU mỗi liên từ ("虽然他很忙，但是大家都很理解他").'
        ],
        comparisonTable: {
          title: 'Ma trận 4 cặp "Dù/Mặc dù/Chỉ cần/Chỉ có" hay nhầm nhất',
          headers: ['Cặp liên từ', 'Bản chất logic', 'Liên từ sau bắt buộc'],
          rows: [
            ['只要 A, ... B', 'Điều kiện đủ (cứ có A là xong)', '就'],
            ['只有 A, ... B', 'Điều kiện duy nhất (bắt buộc A)', '才'],
            ['即使 A, ... B', '1 giả thiết cụ thể chưa xảy ra', '也'],
            ['无论 A/Wh, ... B', 'Tất cả mọi tình huống có thể', '都 / 也']
          ]
        },
        examples: [
          { zh: '无论天气多么恶劣，只要大家团结一致，就一定能克服困难。', pinyin: 'Wúlùn tiānqì duōme èliè, zhǐyào dàjiā tuánjié yízhì, jiù yídìng néng kèfú kùnnan.', vi: 'Kết hợp 无论...都 + 只要...就' },
          { zh: '只有坚持每天阅读，才能真正提高写作水平。', pinyin: 'Zhǐyǒu jiānchí měitiān yuèdú, cái néng zhēnzhèng tígāo xiězuò shuǐpíng.', vi: 'Điều kiện duy nhất: 只有...才...' }
        ],
        memoryTip: '💡 **只要配就** (dễ), **只有配才** (khó/duy nhất), **不管/无论** phải có **"hay không / thế nào"** bên trong!',
        trap: '⚠️ Cấm viết "不管下雨，我也去" ❌ (sau 不管/无论 không được chỉ để 1 trường hợp đơn!) — sửa thành "不管下不下雨，我都去" hoặc "即使下雨，我也去" ✅!',
        quickCheck: {
          q: 'Chọn đúng: "___他亲自道歉，___我不会原谅他的。" (只要…就 / 除非…否则)',
          a: '除非 • 否则.',
          explain: '"Trừ phi anh ấy đích thân xin lỗi, nếu không thì tôi sẽ không tha thứ."'
        }
      },
      {
        id: 'zh_causal_preference',
        title: '9.2 Nhân Quả (既然…就 / 由于…因此) & Lựa Chọn (宁可…也不 / 与其…不如)',
        level: 'HSK 4 → HSK 6',
        bilingualSummary:
          'ZH: 辨析客观因果（由于）、已知推论（既然）及两类取舍复句（宁可 vs 与其）。 | VI: Nắm chắc chiều chọn A hay chọn B trong 宁可……也不 và 与其……不如 — bẫy kinh điển HSK 5–6!',
        signalWords: ['既然…就', '由于…因此', '宁可…也不', '与其…不如', '虽然…但是 (ĐƯỢC ghép cặp!)'],
        formulas: [
          '因为…所以 / 由于…因此/因而 : Vì... nên (由于 thiên về văn viết trang trọng)',
          '既然 A，就 B : MỘT KHI ĐÃ A (sự thật hiển nhiên cả 2 đều biết), thì nên B (既然来了，就多坐一会儿吧)',
          '宁可 A，也不 B : **CHỌN A** (dù A chịu thiệt), **BỎ B** (宁可自己吃亏，也不欺骗朋友)',
          '与其 A，不如 B : **CHÊ A**, **CHỌN B** (tốt hơn là B: 与其抱怨，不如行动!)'
        ],
        details: [
          'So sánh **因为** vs **既然**: 因为 trả lời cho câu hỏi "Tại sao?" (nguyên nhân khách quan chưa biết); 既然 dựa vào một sự thật **đã rõ ràng trước mắt** để suy ra lời khuyên/quyết định ở vế sau (thường đi với 吧/就/应该).',
          'KHÁC 100% TIẾNG ANH: Tiếng Trung **ĐƯỢC PHÉP** dùng đủ cả cặp "虽然……但是……" và "因为……所以……" trong cùng một câu!'
        ],
        comparisonTable: {
          title: 'So sánh ngược chiều 宁可 vs 与其 (Sống còn HSK 5–6)',
          headers: ['Cấu trúc', 'Người nói CHỌN vế nào?', 'Ví dụ'],
          rows: [
            ['宁可 A，也不 B', 'CHỌN A (chấp nhận chịu thiệt A)', '宁可熬夜复习，也不考试作弊。'],
            ['与其 A，不如 B', 'CHỌN B (khuyên nên làm B hơn)', '与其等机会，不如创造机会。']
          ]
        },
        examples: [
          { zh: '与其花时间抱怨，不如静下心来想办法解决。', pinyin: 'Yǔqí huā shíjiān bàoyuàn, bùrú jìng xià xīn lái xiǎng bànfǎ jiějué.', vi: 'Chê phàn nàn (A), chọn tìm giải pháp (B)' },
          { zh: '既然你已经决定了，我就全力支持你。', pinyin: 'Jìrán nǐ yǐjīng juédìng le, wǒ jiù quánlì zhīchí nǐ.', vi: '既然...就 (rút kết luận từ sự thật đã rồi)' }
        ],
        memoryTip: '💡 **宁可** = thà chịu A (chọn A); **与其** = thay vì A, chi bằng B (chọn B)!',
        trap: '⚠️ Đừng trộn nhầm "宁可 A，不如 B" ❌ hoặc "与其 A，也不 B" ❌ — hai cặp khóa cứng nhau!',
        quickCheck: {
          q: 'Trong câu "与其坐在这里担心，不如马上开始行动", người nói khuyên làm gì?',
          a: '马上开始行动 (vế B — bắt tay hành động ngay).',
          explain: '"与其 A 不如 B" luôn chê A và khuyến nghị chọn B.'
        }
      },
      {
        id: 'zh_progressive_purpose_parallel',
        title: '9.3 Tăng Tiến, Song Song, Mục Đích & Câu Rút Gọn (不但 / 既…又 / 以便 / 一…就)',
        level: 'HSK 3 → HSK 6',
        bilingualSummary:
          'ZH: 递进（不但…而且）、并列（既…又/一边…一边）、目的（以便/以免）与紧缩句（一…就）。 | VI: Bốn nhóm liên từ nối mạch tăng tiến, song song, mục đích và phản xạ liên tiếp xuất hiện mọi bài viết HSK.',
        signalWords: ['不但…而且', '既…又', '一边…一边', '以便/以免/省得', '一…就'],
        formulas: [
          'Tăng tiến: 不但 / 不仅 A，而且 / 还 / 并且 / 甚至 B (Cùng S → S trước 不但; Khác S → 不但 đứng ĐẦU câu!)',
          'Song song: 既 A 又 B (vừa A vừa B — dùng cho tính chất/động từ tĩnh: 既便宜又好吃) ≠ 一边 A 一边 B (2 hành động V ĐỒNG THỜI: 一边听歌一边跑步)',
          'Mục đích tích cực: 为了 / 以便 (để tiện cho...) | Mục đích phòng tránh xấu: 以免 / 免得 / 省得 (kẻo mà, để tránh...)',
          'Câu rút gọn (紧缩句): 一 V1 就 V2 (hễ/vừa... là... ngay) | 不 V1 不 V2 (không V1 thì không V2: 不见不散!) | 非 V 不可 (nhất định phải...)'
        ],
        details: [
          'Phân biệt **既……又……** vs **一边……一边……**: "他**既**聪明**又**努力" ✅ (cấm 一边聪明一边努力 ❌!). "我喜欢**一边**吃饭**一边**看视频" ✅!',
          'Phân biệt **为了** (đứng đầu hoặc giữa câu nhấn mục đích tích cực) vs **以免** (chỉ đứng giữa câu dẫn tới kết quả xấu cần tránh: "请提前出发，以免迟到").'
        ],
        comparisonTable: {
          title: 'Vị trí Chủ ngữ với 不但…而且… (Bẫy HSK 4–5)',
          headers: ['Quan hệ chủ ngữ', 'Ví dụ ĐÚNG ✅', 'Lưu ý'],
          rows: [
            ['Cùng 1 chủ ngữ (他)', '他不但会说中文，而且会写汉字。', 'S đứng TRƯỚC 不但'],
            ['2 chủ ngữ khác nhau', '不但他知道，而且弟弟也知道。', '不但 đứng TRƯỚC S1!']
          ]
        },
        examples: [
          { zh: '请把重要资料备份好，以免电脑突然出故障。', pinyin: 'Qǐng bǎ zhòngyào zīliào bèifèn hǎo, yǐmiǎn diànnǎo tūrán chū gùzhàng.', vi: '以免 = kẻo mà / tránh sự cố xấu' },
          { zh: '这个学习平台既全面又好用，一打开就能复习。', pinyin: 'Zhège xuéxí píngtái jì quánmiàn yòu hǎoyòng, yì dǎkāi jiù néng fùxí.', vi: '既…又 (tính chất song song) + 一…就 (hễ... là ngay)' }
        ],
        memoryTip: '💡 **一边…一边** chỉ ghép 2 **động tác làm cùng lúc**; **既…又** ghép được cả tính từ, cụm danh từ lẫn động từ!',
        trap: '⚠️ Cấm viết "他不但知道，而且我也知道" ❌ (khác chủ ngữ phải đảo 不但 lên đầu câu: "不但他知道，而且我也知道" ✅)!',
        quickCheck: {
          q: 'Chọn đúng: "带上雨伞吧，___半路突然下雨。" (以便 / 以免)',
          a: '以免 (hoặc 免得).',
          explain: 'Đề phòng chuyện không mong muốn (mưa bất ngờ) → 以免 / 免得.'
        }
      }
    ]
  },
  {
    id: 'zh_hsk6_79_mastery',
    order: 10,
    icon: '👑',
    levelRange: 'HSK 5 → HSK 3.0 (7–9)',
    tier: 'master',
    title: 'Siêu Nâng Cao HSK 6 & Bậc 7–9: Hư Từ, Cổ Văn & 4 Dạng Câu Bệnh (病句)',
    subtitle: 'HSK 6/7–9 Connectors, Literary Structures & Error Correction (病句)',
    color: 'from-amber-400 via-yellow-500 to-orange-600',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
    summary:
      'Kho vũ khí đỉnh cao thi HSK 6 & HSK 3.0 Bậc 7–9: 14 hư từ văn viết sắc bén (从而, 进而, 以致, 固然, 何况, 鉴于, 诚然, 殊不知), cấu trúc cổ văn (之所以, 非…不可, 无…不, 以…为) và 4 dạng câu bệnh (病句) hay thi nhất!',
    topics: [
      {
        id: 'zh_hsk6_connectors',
        title: '10.1 14 Hư Từ Học Thuật Đỉnh Cao HSK 6 & Bậc 7–9',
        level: 'HSK 5 → HSK 3.0 (7–9)',
        bilingualSummary:
          'ZH: 精通HSK6/7–9核心书面虚词的感情色彩与逻辑层级。 | VI: Phân biệt chính xác chiều tích cực/tiêu cực và sắc thái logic tinh tế của 14 hư từ đỉnh cao.',
        signalWords: ['从而 vs 以致', '进而', '固然/诚然', '何况', '鉴于', '殊不知', '索性/姑且/莫非'],
        formulas: [
          '从而 (từ đó → kết quả tự nhiên / tích cực) ≠ 以致 (đến nỗi → hậu quả XẤU tiêu cực!) ≠ 进而 (tiến thêm 1 bước nâng cấp)',
          '固然 / 诚然 (cố nhiên/quả thực là — thừa nhận A rồi chuyển ý 然而/但...) | 何况 (huống hồ là — tăng tiến mạnh sau 连/既然)',
          '鉴于 (xét thấy rằng / trước thực trạng — mở đầu câu phân tích chính sách) | 反之 (ngược lại — đối lập trực diện)',
          '索性 (dứt khoát làm luôn) | 姑且 (tạm thời cứ...) | 莫非 (chẳng lẽ lại... sao?) | 殊不知 (nào ngờ rằng / đâu có biết rằng!)'
        ],
        details: [
          'Phân biệt bộ 3 **从而 / 进而 / 以致 / 以至于**: (1) 从而: nhân tốt → quả tốt; (2) 进而: đã đạt bước 1 → nâng lên bước 2 cao hơn; (3) 以致: nguyên nhân sai → hậu quả xấu (cấm dùng cho kết quả tốt!); (4) 以至于: nhấn mức độ sâu sắc (dùng được cả tích cực & tiêu cực).',
          'Chữ **殊不知** (shūbùzhī) cực đắt giá trong nghị luận Bậc 7–9: "许多人认为……，殊不知……" (Nhiều người tưởng rằng..., nào ngờ thực tế lại là...).'
        ],
        comparisonTable: {
          title: 'Bảng phân loại Hư từ HSK 6 theo sắc thái',
          headers: ['Hư từ', 'Pinyin', 'Chiều logic / Sắc thái', 'Khẩu ngữ tương đương'],
          rows: [
            ['从而', "cóng'ér", 'Kết quả tích cực / logic', '因此就'],
            ['进而', "jìn'ér", 'Tiến thêm 1 bước cao hơn', '然后更进一步'],
            ['以致', 'yǐzhì', 'Hậu quả XẤU ngoài ý muốn', '弄得 / 结果坏了'],
            ['固然', 'gùrán', 'Thừa nhận 1 phần rồi chuyển', '虽然确实'],
            ['鉴于', 'jiànyú', 'Xét thấy hoàn cảnh khách quan', '因为考虑到'],
            ['何况', 'hékuàng', 'Huống hồ (tăng tiến)', '更不用说']
          ]
        },
        examples: [
          { zh: '她每天坚持听新闻并做笔记，从而大大提高了听力水平。', pinyin: "Tā měitiān jiānchí tīng xīnwén bìng zuò bǐjì, cóng'ér dàdà tígāole tīnglì shuǐpíng.", vi: '从而 dẫn kết quả tích cực' },
          { zh: '他平时疏于练习，以致在比赛中连连失误。', pinyin: 'Tā píngshí shūyú liànxí, yǐzhì zài bǐsài zhōng liánlián shīwù.', vi: '以致 dẫn hậu quả xấu' },
          { zh: '鉴于目前数据不足，我们姑且先保留原方案。', pinyin: 'Jiànyú mùqián shùjù bùzú, wǒmen gūqiě xiān bǎoliú yuán fāng\'àn.', vi: '鉴于 (xét thấy) + 姑且 (tạm thời cứ)' }
        ],
        memoryTip: '💡 Gặp vế sau **thất bại, bệnh tật, sai sót, thiệt hại** → bấm ngay **以致 / 导致**; vế sau **thành công, tiến bộ** → **从而**!',
        trap: '⚠️ "他努力学习，以致考上了北大" ❌ (dùng sai sắc thái!) → phải dùng "从而考上了北大" ✅!',
        quickCheck: {
          q: 'Chọn đúng: "连专业选手都觉得难，___初学者呢？" (固然 / 何况 / 反之 / 姑且)',
          a: '何况.',
          explain: 'Tăng tiến theo công thức "连……都……，何况……呢？" (đến cả chuyên gia còn khó, huống chi người mới).'
        }
      },
      {
        id: 'zh_literary_structures',
        title: '10.2 Cấu Trúc Cổ Văn Trong Tiếng Trung Hiện Đại (文言残余 & 书面语)',
        level: 'HSK 5 → HSK 3.0 (7–9)',
        bilingualSummary:
          'ZH: 掌握现代汉语中的高频文言句式，读懂新闻评论与学术论文。 | VI: Giải mã các cấu trúc cổ văn hóa thân trong tiếng Trung hiện đại như 之所以…是因为, 非…不可, 无所不…, 以…为…',
        signalWords: ['之所以…是因为', '非…不可', '无…不…', '以…为…', '不言而喻', '归根结底'],
        formulas: [
          '之所以 A，是因为 / 在于 B : Sở dĩ có KẾT QUẢ A, là bởi vì NGUYÊN NHÂN B (đảo kết quả lên đầu!)',
          '非 + A + 不可 : Nhất định phải A bằng được (= 必须 A: 这本书我非买不可!)',
          '无 + N + 不 + V / 无所不… : Không gì là không... (无所不知 biết tuốt; 无微不至 chu đáo từng chi tiết)',
          '不 + A + 不 + B : Không A không B (不言而喻 khỏi nói cũng rõ; 不得不 buộc phải)',
          '以 + [Phương tiện/Tiêu chuẩn] + 为 + [Mục đích] : Lấy ... làm ... (以人为本; 以学生为中心)',
          '见 + V (cổ văn): 见仁见智 (mỗi người một góc nhìn) | 显而易见 (rõ như ban ngày) | 见效 (thấy hiệu quả)'
        ],
        details: [
          'Cặp chữ đơn cổ văn xuất hiện thường xuyên trong báo chí Trung Quốc: **之** (= 的 hoặc tân ngữ), **其** (= 他/它的), **者** (= người/cái), **于** (= 在/对于/比), **乃** (= là), **皆** (= 都), **惟/唯** (= chỉ có).',
          'Nhận diện nhanh từ 1 âm tiết báo chí: 予(cho), 均(đều), 亦(cũng), 拟(dự kiến), 须(phải), 谨(kính mong), 兹(nay).'
        ],
        comparisonTable: {
          title: 'Từ điển cổ văn rút gọn hay gặp trong báo chí & HSK 7–9',
          headers: ['Chữ cổ văn', 'Nghĩa hiện đại', 'Cụm thực chiến'],
          rows: [
            ['之', '的 (của)', '当务之急 (việc cấp bách trước mắt)'],
            ['其', '它的 / 他的', '名副其实 (danh xứng với thực)'],
            ['者', '……的人', '爱好者 (người đam mê), 学者'],
            ['于', '在 / 比 / 对', '大于 (lớn hơn), 始于 (bắt đầu từ)'],
            ['皆', '都 (đều)', '众所周知 (ai nấy đều biết)']
          ]
        },
        examples: [
          { zh: '他之所以能脱颖而出，是因为十年如一日地坚持钻研。', pinyin: "Tā zhī suǒyǐ néng tuōyǐng'érchū, shì yīnwèi shí nián rú yí rì de jiānchí zuānyán.", vi: '之所以 (kết quả) + 是因为 (nguyên nhân)' },
          { zh: '现代教育应当以培养学生的创造力为核心。', pinyin: 'Xiàndài jiàoyù yīngdāng yǐ péiyǎng xuésheng de chuàngzàolì wéi héxīn.', vi: '以...为... (lấy ... làm cốt lõi)' }
        ],
        memoryTip: '💡 Nhớ gọn: **之所以 = vì sao có chuyện đó** (mở ra KẾT QUẢ trước), còn **是因为 = nguyên nhân thật nằm ngay sau nó**!',
        trap: '⚠️ Cấm viết "之所以他努力，是因为他成功了" ❌ (đảo ngược nhân–quả!) → ĐÚNG: "他之所以成功了，是因为他努力" ✅!',
        quickCheck: {
          q: 'Viết lại bằng 之所以…是因为…: "因为他每天练听力，所以听力进步很快。"',
          a: '他的听力之所以进步很快，是因为他每天练听力。',
          explain: 'Đưa kết quả (听力进步很快) lên sau 之所以, đưa nguyên nhân (每天练听力) xuống sau 是因为.'
        }
      },
      {
        id: 'zh_hsk6_bingju',
        title: '10.3 Bốn Dạng Câu Bệnh (病句) Kinh Điển Hay Thi Nhất HSK 6',
        level: 'HSK 5 → HSK 3.0 (7–9)',
        bilingualSummary:
          'ZH: 攻克HSK6病句四大高频陷阱：缺主语、搭配不当、语序错误、重复矛盾。 | VI: Vũ khí giải mã 10 câu tìm câu sai (病句) khó nhất phần Đọc hiểu HSK 6.',
        signalWords: ['缺主语', '搭配不当', '语序不当', '成分赘余/重复', '两面不对一面'],
        formulas: [
          'Bệnh 1 — THIẾU CHỦ NGỮ (由于/通过/经过…使/让…): "通过这次活动，使我学到了很多" ❌ → Bỏ 通过 HOẶC bỏ 使!',
          'Bệnh 2 — PHỐI HỢP SAI (搭配不当): 提高 + 水平 (✅) / 扩大 + 影响 (✅) ≠ 提高 + 数量 (❌, phải dùng 增加!) | 发挥 + 作用 ≠ 发现 + 作用',
          'Bệnh 3 — MỘT MẶT vs HAI MẶT (两面对一面): "能否成功，关键在于努力" ❌ → "能否成功，关键在于**是否**努力" ✅!',
          'Bệnh 4 — LẶP NGHĨA / TRÙNG TỪ (语义重复): 大约…左右 (thừa 1 trong 2!), 忍俊不禁地笑了 (tự thân 已 chứa 笑!), 免费赠送 (chọn 1!), 防止不再发生 (phủ định kép ngược nghĩa → 防止再发生!)'
        ],
        details: [
          'Chiêu soi **病句** trong 10 giây ở phòng thi HSK 6: (1) Gặp **通过/经过/由于 + … + 使/让/令** → 90% THIẾU CHỦ NGỮ; (2) Gặp **能否 / 是否 / 好坏 / 高低** ở vế 1 → check ngay vế 2 xem có từ đối ứng 2 mặt chưa; (3) Gặp **避免/防止/切忌 + 不/不要** → 90% phủ định kép làm ngược nghĩa!',
          'Chú ý trật tự nhiều định ngữ chuẩn: [Sở hữu] + [Thời gian/Địa điểm] + [Số lượng] + [Động từ/Cụm] + [Tính từ] + [N chính].'
        ],
        comparisonTable: {
          title: 'Bảng chẩn đoán nhanh 5 lỗi 病句 HSK 6',
          headers: ['Cụm báo động', 'Lỗi thường gặp', 'Cách sửa chuẩn'],
          rows: [
            ['通过……使……', 'Thiếu chủ ngữ', 'Xóa 通过 hoặc xóa 使'],
            ['能否 / 是否', '1 mặt đối 2 mặt', 'Bổ sung 是否 ở vế sau'],
            ['避免 / 防止 + 不', 'Phủ định kép sai logic', 'Xóa chữ 不'],
            ['大约……左右', 'Lặp nghĩa ước lượng', 'Giữ 大约 HOẶC giữ 左右'],
            ['提高数量 / 培养环境', 'Collocation lệch', '增加数量 / 保护环境']
          ]
        },
        examples: [
          { zh: '错：大约有三十人左右参加了会议。→ 对：大约有三十人参加了会议。', pinyin: 'Dàyuē yǒu sānshí rén cānjiāle huìyì.', vi: 'Xóa 左右 để tránh lặp nghĩa với 大约' },
          { zh: '错：为了防止以后不再出错，他检查了两遍。→ 对：为了防止以后再出错，他检查了两遍。', pinyin: 'Wèile fángzhǐ yǐhòu zài chūcuò, tā jiǎnchále liǎng biàn.', vi: '防止 vốn đã mang nghĩa "tránh không để" → cấm thêm 不!' }
        ],
        memoryTip: '💡 Đọc HSK 6 gặp chữ **“通过……使”**, **“能否”**, **“防止不”**, **“大约……左右”** → 85% là đáp án câu bệnh cần khoanh ngay!',
        trap: '⚠️ Cẩn thận lỗi thừa từ ẩn trong Hán tự: "凯旋归来" (凯旋 đã là thắng trở về!), "亲眼目睹" (目睹 đã là tận mắt!), "心里十分感激不尽" (十分 & 不尽 lặp mức độ!).',
        quickCheck: {
          q: 'Tìm lỗi sai: "经过老师的耐心辅导，使他的成绩提高了很多。"',
          a: 'Thiếu chủ ngữ do cặp "经过……使……" kẹp mất chủ ngữ!',
          explain: 'Sửa: bỏ "经过" HOẶC bỏ "使" ("老师的耐心辅导使他…" hoặc "经过老师的耐心辅导，他的成绩…").'
        }
      }
    ]
  }
];
