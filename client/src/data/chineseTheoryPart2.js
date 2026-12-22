/**
 * chineseTheoryPart2.js — Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (Phần 2: Chuyên đề 6 → 10)
 * Bao phủ HSK 3–5 Trung Cao Cấp → HSK 6 & HSK 3.0 Bậc 7–9 Siêu Nâng Cao.
 */

export const CHINESE_THEORY_PART_2 = [
  {
    id: 'zh_ba_bei_special',
    order: 6,
    icon: '🔄',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'core',
    title: 'Câu Chữ 把 (Bǎ), Câu Bị Động 被 (Bèi) & Câu Tồn Hiện (存现句)',
    subtitle: 'Disposal 把 Construction, Passive 被/叫/让/给 & Existential Sentences',
    color: 'from-pink-500 to-rose-600',
    badgeClass: 'bg-pink-500/20 text-pink-300 border-pink-400/40',
    summary:
      'Làm chủ 2 cấu trúc xương sống của ngữ pháp Tiếng Trung trung-cao cấp: Câu chữ 把 (xử lý/dịch chuyển tân ngữ xác định) với 4 điều kiện bắt buộc và Câu bị động 被 (cả sắc thái không mong muốn & trung tính).',
    topics: [
      {
        id: 'zh_ba_sentence',
        title: '6.1 Câu Chữ 把 (把字句) & 5 Điều Kiện Bắt Buộc Tuyệt Đối',
        level: 'HSK 3 → HSK 6',
        formulas: [
          'Công thức chuẩn: S + 把 + O (tân ngữ XÁC ĐỊNH) + V + [Thành phần khác: 了 / Bổ ngữ KQ / Bổ ngữ XH / Ở-Đâu 在/到/给 / Lặp V]',
          '1. Tân ngữ sau 把 PHẢI xác định (这, 那, 我的, hoặc cả hai cùng biết là cái nào — KHÔNG dùng "一本书" mơ hồ!)',
          '2. Động từ TUYỆT ĐỐI KHÔNG ĐỨNG MỘT MÌNH trần trụi! Sau V bắt buộc có bổ ngữ/了/trùng điệp (SAI: 我把苹果吃 -> ĐÚNG: 我把苹果吃了/吃完了!)',
          '3. Phó từ phủ định (没/不) & Động từ năng nguyện (想, 要, 能, 应该) PHẢI đứng TRƯỚC 把! (Tôi chưa dọn xong phòng: 我没把房间收拾好)',
          '4. Nhóm động từ CẤM dùng 把: Động từ trạng thái/tâm lý/sở hữu (是, 有, 在, 像, 知道, 喜欢, 看见, 听见)'
        ],
        details: [
          'Bổ ngữ Xu hướng kép + Tân ngữ ở câu chữ 把: Phải đặt toàn bộ xu hướng kép ở SAU động từ (把书拿出来, 把照片挂上去).',
          'Bốn mẫu câu chữ 把 hay thi nhất ở HSK 4–6: (1) S+把+O+V+在/到+Nơi chốn (đặt/đưa đến đâu); (2) S+把+O1+V+给+O2 (đưa/dịch chuyển cho ai); (3) S+把+A+看作/当成/当作+B (coi A như B); (4) S+把+O+V+得+... (làm cho O trở nên thế nào: 把衣服洗得很干净).'
        ],
        examples: [
          { zh: '你千万别把我的秘密告诉别人！', pinyin: 'Nǐ qiānwàn bié bǎ wǒ de mìmì gàosu biérén!', vi: '别 đứng TRƯỚC 把; tân ngữ xác định "我的秘密"; "告诉别人" đủ thành phần sau V' },
          { zh: '他把那篇长文章翻译成越南语了。', pinyin: 'Tā bǎ nà piān cháng wénzhāng fānyì chéng Yuènányǔ le.', vi: 'Mẫu 把 + O + V + 成 + B (dịch A thành B)' }
        ],
        trap: '⚠️ Lỗi sai số 1 ở HSK 4–5: Đặt 没/已经/会 ở SAU 把 (我把书没带来 -> SAI! Phải là 我没把书带来) hoặc dùng động từ tri giác (把书看见了 -> SAI!)'
      },
      {
        id: 'zh_bei_passive_existential',
        title: '6.2 Câu Bị Động (被 · 叫 · 让 · 为…所) & Câu Tồn Hiện (Nơi chốn + V + 着 + N)',
        level: 'HSK 3 → HSK 6',
        formulas: [
          'Bị động chuẩn: S (chịu tác động) + 被 / 叫 / 让 + (O gây ra) + V + [Thành phần khác: 了/Bổ ngữ/在...]',
          '被 có thể KHÔNG có O theo sau (蛋糕被吃了); nhưng 叫 và 让 BẮT BUỘC phải có O phía sau (蛋糕叫弟弟吃了)!',
          'Bị động văn viết trang trọng HSK 5–6: 为 + [Tác nhân] + 所 + V  (为人们所熟知 = được mọi người biết đến rộng rãi)',
          'Bị động không cần 被 (Ý nghĩa bị động tự nhiên — 意念被动句): 当 chủ ngữ là VẬT vô tri đứng trước động từ xử lý (作业写完了 Bài tập làm xong rồi; 晚饭做好了!)',
          'Câu Tồn Hiện (Xuất hiện / Tồn tại / Biến mất tại nơi nào): [Địa điểm] + V + 着/了/过 + [Người/Vật KHÔNG xác định]'
        ],
        details: [
          'Phủ định & Động từ năng nguyện (没, 不, 应该, 可能) cũng phải đứng TRƯỚC 被 (他的钱包没被小偷偷走).',
          'Trong Câu Tồn Hiện, danh từ đứng cuối câu phải mang tính KHÔNG XÁC ĐỊNH (thường có số lượng từ: 门口站着两个保安, 天上飞来一只小鸟, 昨天村里来了一个客人 — KHÔNG nói 门口站着我的朋友!).'
        ],
        examples: [
          { zh: '手机被弟弟不小心摔坏了，幸好能修好。', pinyin: 'Shǒujī bèi dìdi bù xiǎoxīn shuāihuài le, xìnghǎo néng xiūhǎo.', vi: 'Câu chữ 被 (thêm trạng từ 不小心 + bổ ngữ kết quả 坏) & Bị động ý niệm (xiūhǎo)' },
          { zh: '草地上躺着一只可爱的小狗。', pinyin: 'Cǎodì shàng tǎngzhe yì zhī kě\'ài de xiǎogǒu.', vi: 'Câu tồn hiện: Nơi chốn (草地上) + V着 (tǎngzhe) + Danh từ không xác định (一只小狗)' }
        ],
        trap: '⚠️ Đừng lạm dụng 被 cho mọi câu bị động như Tiếng Anh! Với "Cơm nấu xong rồi / Thư gửi đi rồi", người Trung dùng Bị động Không Có 被: "饭做好了 / 信寄出去了" mới tự nhiên!'
      }
    ]
  },
  {
    id: 'zh_comparison_time_adverbs',
    order: 7,
    icon: '⚖️',
    levelRange: 'HSK 2 → HSK 6',
    tier: 'core',
    title: 'Hệ Thống So Sánh & Các Cặp Phó Từ Kinh Điển Hay Nhầm Nhất',
    subtitle: 'Comparisons (比/没有/不如/越来越) & Tricky Adverb Pairs (才/就, 又/再, 刚/刚才)',
    color: 'from-emerald-500 to-teal-600',
    badgeClass: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/40',
    summary:
      'Toàn bộ 6 mẫu câu so sánh từ cơ bản đến nâng cao (cấm dùng 很 sau 比!) và phân giải triệt để những cặp phó từ gây nhầm lẫn lớn nhất trong đề thi HSK 3–6.',
    topics: [
      {
        id: 'zh_comparisons_all',
        title: '7.1 6 Cấu Trúc So Sánh Chuẩn & Điều Cấm Kỵ Sau 比',
        level: 'HSK 2 → HSK 5',
        formulas: [
          '1. So sánh hơn: A + 比 + B + Adj + [一点儿/得多/多了/Số liệu cụ thể] — CẤM dùng 很/非常/真 trước Adj (SAI: 他比我很高!)',
          '2. Phủ định của 比: A + 没有 + B + (这么/那么) + Adj (A không bằng B)  |  Hoặc: A + 不如 + B (+ Adj/V) (A không bằng B)',
          '3. So sánh bằng: A + 跟 / 和 + B + 一样 (+ Adj)  (Phủ định: 不一样)',
          '4. So sánh tăng tiến: 越来越 + Adj / Động từ tâm lý (越来越好, 越来越喜欢 — KHÔNG thêm 很!)',
          '5. Càng... càng...: 越 A 越 B (cùng chủ ngữ: 越学越有意思) | S1 + 越 + V1, S2 + 越 + V2',
          '6. Hơn về hành động (得): A + V + 得 + 比 + B + Adj  (HOẶC: A + 比 + B + V + 得 + Adj)'
        ],
        details: [
          'Để nhấn mạnh mức độ chênh lệch sau 比: Nhấn mạnh hơn RẤT NHIỀU dùng "...得多" hoặc "...多了" đặt ở SAU tính từ (今天比昨天冷多了); Nhấn mạnh hơn CHÚT ÍT dùng "...一点儿 / 一些". Nếu muốn đặt trước Adj chỉ được dùng 更 (gèng) hoặc 还 (hái)!',
          'Nêu con số chênh lệch cụ thể đặt SAU Adj (Tôi cao hơn anh ấy 5cm: 我比他高五厘米).'
        ],
        examples: [
          { zh: '坐高铁比坐普通火车快得多，而且也更舒服。', pinyin: 'Zuò gāotiě bǐ zuò pǔtōng huǒchē kuài de duō, érqiě yě gèng shūfu.', vi: '比...得多 (sau Adj) & 更 + Adj (trước Adj), tuyệt đối không dùng 很' },
          { zh: '你的汉语水平越学越好，我觉得我说得不如你流利。', pinyin: 'Nǐ de Hànyǔ shuǐpíng yuè xué yuè hǎo, wǒ juéde wǒ shuō de bùrú nǐ liúlì.', vi: '越A越B & 不如 (không bằng)' }
        ],
        trap: '⚠️ SAI KINH ĐIỂN: "他比我很聪明" -> TUYỆT ĐỐI KHÔNG dùng 很/非常/太 trong câu chữ 比! Phải nói: "他比我聪明得多" hoặc "他比我更聪明".'
      },
      {
        id: 'zh_tricky_adverbs',
        title: '7.2 Phân Biệt 6 Cặp Phó Từ Kinh Điển (才/就 · 又/再 · 刚/刚才 · 还/也 · 本来/原来)',
        level: 'HSK 2 → HSK 6',
        formulas: [
          '就 (sớm, nhanh, dễ, thuận lợi: 七点他就来了) ≠ 才 (muộn, chậm, khó khăn, ít: 九点他才来 — không dùng 了 ở cuối câu với 才!)',
          '又 (lặp lại ĐÃ xảy ra trong quá khứ: 今天他又迟到了) ≠ 再 (lặp lại SẼ xảy ra ở tương lai/mệnh lệnh: 请你再说一遍)',
          '刚 (Phó từ "vừa mới" -> đứng trước V, KHÔNG đứng trước chủ ngữ, không thêm 不: 他刚走) ≠ 刚才 (Danh từ thời gian "lúc nãy" -> có thể đứng đầu câu/trước 没: 刚才我没看见他)',
          '本来 (vốn dĩ ban đầu dự định/tính chất, sau đó đổi khác) ≠ 原来 (hóa ra bây giờ mới phát hiện sự thật; hoặc trước đây vốn là thế)'
        ],
        details: [
          'Phân biệt 还 (hái) và 再 (zài) ở HSK 3–4: Còn muốn thêm số lượng chưa xong trong cùng 1 lần dùng 还 (我还想再喝一杯 = còn muốn uống thêm); Lần sau mới làm dùng 再 (明天再来).',
          'Phân biệt 终于 (cuối cùng sau thời gian dài chờ đợi mong mỏi đã thành — chuyện tốt/mong đợi) ≠ 到底 / 究竟 (rốt cuộc là thế nào — thường dùng trong câu hỏi bức xúc: 你到底去不去?).',
          'Phân biệt 一直 (luôn luôn xuyên suốt không đổi từ trước đến nay, đi thẳng) ≠ 总是 (luôn luôn lặp lại thành thói quen, có thể mang nghĩa phàn nàn).'
        ],
        examples: [
          { zh: '他刚才来过电话，说飞机五点就到了，我们九点才见面。', pinyin: 'Tā gāngcái láiguò diànhuà, shuō fēijī wǔ diǎn jiù dào le, wǒmen jiǔ diǎn cái jiànmiàn.', vi: '刚才 (danh từ thời gian) + 就 (sớm) vs 才 (muộn, không dùng 了)' },
          { zh: '我本来以为是他，原来是他的双胞胎弟弟！', pinyin: 'Wǒ běnlái yǐwéi shì tā, yuánlái shì tā de shuāngbāotāi dìdi!', vi: '本来 (vốn tưởng nhầm ban đầu) vs 原来 (hóa ra sự thật là)' }
        ],
        trap: '⚠️ "再见" dùng 又 là sai vì chia tay là chuyện SẮP làm; còn "Hôm nay lại mưa nữa rồi" là ĐÃ mưa lại -> "今天又下雨了" (KHÔNG dùng 再!).'
      }
    ]
  },
  {
    id: 'zh_pronouns_special_usage',
    order: 8,
    icon: '🧭',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'advanced',
    title: 'Đại Từ Phiếm Chỉ, Lặp Động/Tính Từ & Cụm Động Từ Ly Hợp',
    subtitle: 'Indefinite Interrogatives, Reduplication & Separable Verbs (离合词)',
    color: 'from-fuchsia-500 to-purple-600',
    badgeClass: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-400/40',
    summary:
      'Giải mã cấu trúc dùng từ nghi vấn không để hỏi (谁都, 什么也, 哪儿都), quy tắc lặp lại động từ (V-V, V一V) và tính từ (AA, AABB, ABAB) cùng bí mật của Động từ Ly Hợp (见面, 睡觉, 结婚, 帮忙) khiến 90% học viên đặt sai tân ngữ!',
    topics: [
      {
        id: 'zh_indefinite_wh',
        title: '8.1 Đại Từ Nghi Vấn Phiếm Chỉ (谁都 / 什么也 / 哪儿都 / V1就V1)',
        level: 'HSK 3 → HSK 6',
        formulas: [
          'Bao quát "Bất kỳ ai/gì/đâu": [谁 / 什么 / 哪儿 / 什么时候 / 怎么] + 都 / 也 + V  (谁都知道 Ai cũng biết; 我哪儿也不想去 Tôi chẳng muốn đi đâu cả)',
          'Hai vế hô ứng cùng từ nghi vấn (Hễ... nào thì... nấy): S + [Wh-1] + V1, 就 + [Wh-1] + V2 (你去哪儿，我就去哪儿 Bạn đi đâu tôi đi đó)',
          'Giả định mơ hồ (Không xác định được cái gì/ai): 好像有人 / 好像什么地方不对劲',
          'Nhấn mạnh cực tiểu "Một chút cũng không": 一 + [Lượng từ] + (Danh từ) + 也/都 + 不/没 + V  (一句话也不说, 一点儿也不累)'
        ],
        details: [
          'Trong cấu trúc phủ định "一点儿也/都不..." hoặc "谁也/都不...", 都 dùng được cho cả khẳng định và phủ định, còn 也 chủ yếu dùng cho câu PHỦ ĐỊNH để nhấn mạnh sắc thái.',
          'Mẫu câu "想怎么...就怎么..." (muốn thế nào tùy ý), "需要什么就买什么" (cần gì mua nấy) diễn đạt cực kỳ tự nhiên như người bản xứ.'
        ],
        examples: [
          { zh: '无论遇到什么困难，大家都会一直帮你的。', pinyin: 'Wúlùn yùdào shénme kùnnan, dàjiā dōu huì yìzhí bāng nǐ de.', vi: 'Phiếm chỉ 什么困难 kết hợp 都' },
          { zh: '你喜欢买什么就买什么，今天我请客！', pinyin: 'Nǐ xǐhuan mǎi shénme jiù mǎi shénme, jīntiān wǒ qǐngkè!', vi: 'Hô ứng 什么...就...什么 (thích gì mua nấy)' }
        ],
        trap: '⚠️ Sau 谁/什么... ở câu phiếm chỉ BẮT BUỘC phải có 都 hoặc 也 đi sau; nếu thiếu 都/也 câu sẽ bị cụt và sai ngữ pháp!'
      },
      {
        id: 'zh_separable_reduplication',
        title: '8.2 Động Từ Ly Hợp (离合词) & Quy Tắc Trùng Điệp Động/Tính Từ',
        level: 'HSK 2 → HSK 5',
        formulas: [
          'ĐỘNG TỪ LY HỢP (Kết cấu V+O ẩn bên trong): 见面 (gặp), 帮忙 (giúp), 睡觉 (ngủ), 洗澡 (tắm), 结婚 (kết hôn), 生气 (giận), 跳舞 (nhảy), 散步 (tản bộ), 请假 (xin nghỉ)',
          'CẤM đặt trực tiếp Tân ngữ phía sau! SAI: 见面他 / 结婚她 / 帮忙我 -> ĐÚNG: 跟他见面 / 跟她结婚 / 帮我的忙!',
          'Khi chia 了/过/着/Thời lượng/Động lượng phải CHÈN VÀO GIỮA: 见了一次面, 睡了八个小时觉, 洗完澡, 生他的气, 帮一个大忙',
          'Trùng điệp Động từ (làm thử, nhẹ nhàng thoải mái): V V / V一V / V了V (看看, 试一试, 听了一听). Lặp từ 2 âm tiết: AB → ABAB (休息休息, 讨论讨论)',
          'Trùng điệp Tính từ (miêu tả sống động tăng mức độ — KHÔNG dùng 很!): AA的 (高高的, 慢慢地) | AB → AABB (高高兴兴, 干干净净, 明明白白)'
        ],
        details: [
          'Chú ý phân biệt trùng điệp Động từ 2 âm tiết (ABAB: 学习学习, 商量商量 — học hỏi chút, bàn bạc chút) khác hẳn trùng điệp Tính từ 2 âm tiết (AABB: 漂漂亮亮, 认认真真 — rất xinh đẹp, vô cùng nghiêm túc)!',
          'Một số động từ không thể lặp lại (trừ 1 số hiếm): Động từ trạng thái/tâm lý (是, 有, 在, 知道, 爱, 怕) và động từ kết quả/xu hướng.'
        ],
        examples: [
          { zh: '昨天我跟他见了一次面，聊得高高兴兴的。', pinyin: 'Zuótiān wǒ gēn tā jiànle yí cì miàn, liáo de gāogāoxìngxìng de.', vi: '见了一次面 (chèn 了 và 次 vào giữa 离合词) & Tính từ AABB 高高兴兴' },
          { zh: '别生我的气了，我们出去散散步、休息休息吧！', pinyin: 'Bié shēng wǒ de qì le, wǒmen chūqù sànsanbù, xiūxi xiūxi ba!', vi: '生我的气 (chèn 我的 giữa 生气), 散散步 (AAB), 休息休息 (ABAB)' }
        ],
        trap: '⚠️ "我在家睡觉八个小时" -> SAI! Phải chèn thời lượng vào giữa 睡觉: "我睡了八个小时觉". Và "我见面他" -> SAI! Phải là "我跟他见面" hoặc "我见到他了"!'
      }
    ]
  },
  {
    id: 'zh_complex_clauses',
    order: 9,
    icon: '🧩',
    levelRange: 'HSK 3 → HSK 6',
    tier: 'advanced',
    title: 'Hệ Thống Câu Phức & Liên Từ Biện Chứng Tiếng Trung (复句)',
    subtitle: 'Conditional, Concessive, Causal, Progressive & Preference Complex Clauses',
    color: 'from-indigo-500 to-cyan-600',
    badgeClass: 'bg-indigo-500/20 text-indigo-300 border-indigo-400/40',
    summary:
      'Làm chủ hoàn toàn 8 loại Câu Phức xuất hiện dày đặc ở HSK 4–6: Tuy...nhưng (mặt đối chiếu 虽然...但是), Cho dù (即使 vs 不管/无论), Chỉ cần vs Chỉ khi (只要 vs 只有), Đã...thì (既然...就), Thà...chứ không (宁可...也不 vs 与其...不如).',
    topics: [
      {
        id: 'zh_conditional_concessive',
        title: '9.1 Điều Kiện (只要...就 vs 只有...才) & Nhượng Bộ (即使...也 vs 无论...都)',
        level: 'HSK 3 → HSK 6',
        formulas: [
          '只要 A, 就 B : CHỈ CẦN A, thì B (điều kiện ĐỦ — rất dễ đạt được: 只要努力，就能进步)',
          '只有 A, 才 B : CHỈ CÓ A, mới B (điều kiện CẦN duy nhất — thiếu A không thể B: 只有努力，才能成功)',
          '除非 A, 才 B / 否则... : TRỪ PHI A mới B / Nếu không thì... (除非你亲自去，否则他不会同意)',
          '即使 / 哪怕 A, 也 B : CHO DÙ A (giả thiết chưa chắc có thật), cũng B (即使下雨，我们也要出发)',
          '无论 / 不管 + [A 还是 B / Wh-word], 都/也 + C : BẤT KỂ điều kiện nào, đều C (người nói bao trùm tất cả mọi khả năng!)'
        ],
        details: [
          'Phân biệt CỰC SÂU giữa "即使...也" và "无论/不管...都": Sau 即使 là MỘT giả thiết cụ thể (即使下大雨 = dù có mưa to); còn sau 无论/不管 BẮT BUỘC phải là một câu LỰA CHỌN hoặc ĐẠI TỪ NGHI VẤN (不管下不下雨 / 不管天气怎么样 / 无论有多难)!',
          'Chú ý vị trí Chủ ngữ trong câu phức: Nếu 2 vế CÙNG 1 chủ ngữ -> Chủ ngữ đứng TRƯỚC liên từ đầu tiên (他虽然很累，但是还在坚持). Nếu 2 vế KHÁC chủ ngữ -> Chủ ngữ đứng SAU từng liên từ (虽然他很累，但是大家都不让他休息).'
        ],
        examples: [
          { zh: '无论天气多么恶劣，只要大家团结一致，就一定能克服困难。', pinyin: 'Wúlùn tiānqì duōme èliè, zhǐyào dàjiā tuánjié yízhì, jiù yídìng néng kèfú kùnnan.', vi: 'Kết hợp 无论...都 + 只要...就' },
          { zh: '只有坚持每天阅读，才能真正提高写作水平。', pinyin: 'Zhǐyǒu jiānchí měitiān yuèdú, cái néng zhēnzhèng tígāo xiězuò shuǐpíng.', vi: 'Điều kiện duy nhất: 只有...才...' }
        ],
        trap: '⚠️ Tuyệt đối không viết "不管下雨，我也要去" -> Vì 下雨 chỉ là 1 trường hợp, phải nói "不管下不下雨，我都去" hoặc "即使下雨，我也要去"!'
      },
      {
        id: 'zh_causal_preference',
        title: '9.2 Nhân Quả (既然...就 vs 由于...因此) & Lựa Chọn (宁可...也不 vs 与其...不如)',
        level: 'HSK 4 → HSK 6',
        formulas: [
          '因为...所以 / 由于...因此/因而 : Vì... nên (nguyên nhân khách quan — "由于" văn viết trang trọng, thường dùng ở đầu câu)',
          '既然 A, 就 B : ĐÃ / MỘT KHI ĐÃ A (sự thật hiển nhiên hai bên đều biết), thì B (既然来了，就多玩几天吧)',
          '不仅 / 不但 A, 而且 / 还 / 并且 B : Không những A, mà còn B (Nếu cùng chủ ngữ: Chủ ngữ đứng TRƯỚC 不但; khác chủ ngữ: Chủ ngữ đứng SAU 不但!)',
          '宁可 A, 也不 B : Thà chịu thiệt làm A, chứ KHÔNG chịu B (宁可自己吃亏，也不欺骗朋友)',
          '与其 A, 不如 B : Thay vì A (cái kém hơn), thà rằng làm B (cái tốt hơn — khuyên chọn B!)'
        ],
        details: [
          'Đọc kỹ nghĩa ngược chiều của 2 cặp hay nhầm ở HSK 5–6: Trong "宁可 A 也不 B", người nói CHỌN A, bỏ B. Ngược lại trong "与其 A 不如 B", người nói CHÊ A, CHỌN B!',
          'Dùng 虽然...但是 (Tuy...nhưng) & 因为...所以 (Vì...nên) trong Tiếng Trung: ĐƯỢC PHÉP dùng cả cặp từ trong cùng một câu (KHÁC hoàn toàn Tiếng Anh cấm although...but!).'
        ],
        examples: [
          { zh: '与其花时间抱怨，不如静下心来想办法解决。', pinyin: 'Yǔqí huā shíjiān bàoyuàn, bùrú jìng xià xīn lái xiǎng bànfǎ jiějué.', vi: '与其 A 不如 B: Thay vì phàn nàn (A), thà bình tâm tìm cách (B)' },
          { zh: '既然你已经决定了，我就全力支持你。', pinyin: 'Jìrán nǐ yǐjīng juédìng le, wǒ jiù quánlì zhīchí nǐ.', vi: '既然...就 (rút ra đề xuất/kết luận từ sự thật đã rồi)' }
        ],
        trap: '⚠️ "不但...而且..." khi 2 vế khác chủ ngữ, ví dụ: "Không những anh ấy biết, mà em trai cũng biết" -> Phải đặt 不但 ở ĐẦU câu: "不但他知道，而且弟弟也知道" (KHÔNG đặt 他 trước 不但!).'
      }
    ]
  },
  {
    id: 'zh_hsk6_79_mastery',
    order: 10,
    icon: '👑',
    levelRange: 'HSK 5 → HSK 3.0 (7–9)',
    tier: 'master',
    title: 'Siêu Nâng Cao HSK 6 & Bậc 7–9: Văn Viết 书面语, Hư Từ & Cổ Văn',
    subtitle: 'HSK 6/7–9 Academic Connectors, Formal Register (书面语) & Literary Patterns',
    color: 'from-amber-400 via-yellow-500 to-orange-600',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-300/50',
    summary:
      'Kho ngữ pháp đỉnh cao dành cho người thi HSK 6, HSK 3.0 Cao cấp 7–9, đọc báo chí & dịch thuật chuyên nghiệp: Bộ hư từ văn viết (从而, 进而, 以致, 免得, 固然, 何况), Cấu trúc Cổ Văn hiện đại hóa (之所以...是因为, 非...不可, 无可非议) và 30 Thành ngữ Tứ Tự.',
    topics: [
      {
        id: 'zh_hsk6_connectors',
        title: '10.1 Bộ Hư Từ Học Thuật Đỉnh Cao HSK 6 & Bậc 7–9',
        level: 'HSK 5 → HSK 3.0 (7–9)',
        formulas: [
          '从而 (cóng\'ér — từ đó dẫn đến kết quả tích cực/tự nhiên) ≠ 以致 (yǐzhì — đến nỗi dẫn tới hậu quả XẤU, tiêu cực!)',
          '进而 (jìn\'ér — tiến thêm một bước trên nền tảng cũ) | 免得 / 省得 (miǎnde / shěngde — kẻo mà, để tránh việc gì xấu)',
          '固然 (gùrán — cố nhiên là thế, thừa nhận điểm A đúng nhưng vế sau chuyển ý "不过/但是...")',
          '何况 (hékuàng — huống hồ là, huống chi là: dùng tăng tiến sau 连...都... hay 既然)',
          '索性 (suǒxìng — dứt khoát làm luôn một thể) | 姑且 (gūqiě — tạm thời cứ...) | 莫非 (mòfēi — chẳng lẽ lại... sao? suy đoán ngạc nhiên)',
          '反之 (fǎnzhī — ngược lại) | 鉴于 (jiànyú — xét thấy rằng/trước tình hình...) | 诚然 (chéngrán — quả thực đúng là...)'
        ],
        details: [
          'Phân biệt cặp kết quả tinh tế bậc 7–9: 从而 (có bước tiền đề tốt -> kéo theo bước tốt) ≠ 进而 (tiếp nối quy trình nâng cấp lên tầng cao hơn) ≠ 以致 (dẫn tới hậu quả không mong muốn — thường cuối câu hoặc nối nguyên nhân sai lầm) ≠ 以至于 (đạt đến mức độ sâu sắc nào đó, dùng cả tích cực lẫn tiêu cực).',
          'Cặp Nhấn mạnh Bậc 7–9: 诚然/固然..., 然而/但... (Quả thực/Đành rằng..., thế nhưng...) rất hữu ích khi viết bài nghị luận HSK 6 & Bậc 7–9!'
        ],
        examples: [
          { zh: '她每天坚持听新闻并做笔记，从而大大提高了听力水平。', pinyin: 'Tā měitiān jiānchí tīng xīnwén bìng zuò bǐjì, cóng\'ér dàdà tígāole tīnglì shuǐpíng.', vi: '从而 dẫn ra kết quả tốt từ bước tiền đề tích cực' },
          { zh: '他平时疏于练习，以致在比赛中连连失误。', pinyin: 'Tā píngshí shūyú liànxí, yǐzhì zài bǐsài zhōng liánlián shīwù.', vi: '以致 dẫn tới hậu quả xấu (liánlián shīwù)' }
        ],
        trap: '⚠️ Trong đề điền từ HSK 6, thấy hậu quả XẤU phía sau hãy nghĩ ngay đến "以致 / 导致", thấy kết quả tự nhiên TỐT hãy ưu tiên "从而"!'
      },
      {
        id: 'zh_literary_structures',
        title: '10.2 Cấu Trúc Cổ Văn Trong Tiếng Trung Hiện Đại (书面语 & 文言残余)',
        level: 'HSK 5 → HSK 3.0 (7–9)',
        formulas: [
          '之所以 A，是因为 / 在于 B : Sở dĩ có kết quả A, LÀ BỞI VÌ nguyên nhân B (đảo kết quả lên trước nguyên nhân để nhấn mạnh!)',
          '非 + A + 不可 : Nhất định phải A bằng được (= 必须 A: 这本书我非买不可!)',
          '无 + N + 不 + V / 无所不...: Không gì là không... (无所不知: biết tuốt mọi thứ; 无微不至: chu đáo đến từng chi tiết nhỏ)',
          '不 + A + 不 + B : Không A thì không B (不言而喻: không cần nói cũng tự hiểu; 不得不: buộc phải)',
          '以 + [Công cụ/Tiêu chuẩn] + 为 + [Mục đích] : Lấy cái gì làm gì (以人为本: lấy con người làm gốc; 以学生为中心)',
          '越发 / 愈发 / 尤为 (càng thêm, đặc biệt là) | 有鉴于此 (xét thấy điều này) | 归根结底 (quy về tận gốc rễ / nói cho cùng)'
        ],
        details: [
          'Chuyển đổi Văn Nói (口语) → Văn Viết Báo Chí (书面语): 和 → 与 / 及 / 暨; 但是 → 然而; 所以 → 因此 / 因而; 因为 → 由于; 非常 → 极其 / 极为 / 颇为; 如果 → 若 / 如若 / 倘若; 马上 → 即刻 / 迅速; 觉得 → 认为 / 深感.',
          'Đọc hiểu cấu trúc "见 + Động từ" mang tính bị động/cảm nhận cổ văn: 见仁见智 (mỗi người một cách nhìn), 显而易见 (rõ như ban ngày), 见效 (thấy hiệu quả).'
        ],
        examples: [
          { zh: '他之所以能脱颖而出，是因为十年如一日地坚持钻研。', pinyin: 'Tā zhī suǒyǐ néng tuōyǐng\'érchū, shì yīnwèi shí nián rú yí rì de jiānchí zuānyán.', vi: '之所以...是因为... + Thành ngữ 脱颖而出 (tỏa sáng vượt trội)' },
          { zh: '现代教育应当以培养学生的创造力为核心。', pinyin: 'Xiàndài jiàoyù yīngdāng yǐ péiyǎng xuésheng de chuàngzàolì wéi héxīn.', vi: 'Mẫu văn viết báo chí: 以...为... (Lấy ... làm cốt lõi)' }
        ],
        trap: '⚠️ Trong "之所以 A，是因为 B", tuy "之所以" có nghĩa "sở dĩ", nhưng vế B BẮT BUỘC phải là NGUYÊN NHÂN (是因为 / 是由于), không đảo ngược kết quả vào vế sau!'
      }
    ]
  },
  {
    id: 'zh_academic_discourse',
    order: 11,
    icon: '🎓',
    levelRange: 'HSK 5 → HSK 9',
    tier: 'advanced',
    title: 'Cú Pháp Học Thuật HSK 3.0 (Bậc 7–9): Liên Kết Mạch Lạc & 口语 ↔ 书面语',
    subtitle: 'Academic Discourse Connectors, Register Shift & Formal Essay Structure',
    color: 'from-amber-500 to-purple-600',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    summary:
      'Làm chủ kỹ thuật viết luận và đọc hiểu học thuật HSK 5–9: bảng chuyển đổi khẩu ngữ sang văn viết báo chí, mạch lập luận 4 bước (引论 → 论据 → 转折 → 结论) và các cụm liên kết điểm cao.',
    topics: [
      {
        id: 'zh_register_matrix',
        title: '11.1 Ma Trận Chuyển Đổi Khẩu Ngữ (口语) → Văn Viết Học Thuật (书面语)',
        level: 'HSK 5 → HSK 9',
        formulas: [
          'Liên kết: 但是 → 然而 / 却 | 所以 → 因此 / 因而 / 从而 | 因为 → 由于 / 鉴于 | 如果 → 若 / 倘若',
          'Động từ / Đánh giá: 觉得 → 认为 / 深感 | 变好 → 得以改善 / 日臻完善 | 帮 → 协助 / 予以支持 | 用 → 运用 / 采纳',
          'Phó từ mức độ: 非常 → 极其 / 尤为 / 颇为 | 马上 → 即刻 / 迅速 | 一直 → 始终 / 一贯'
        ],
        details: [
          'Nguyên tắc vàng của 书面语: ưu tiên từ 2 âm tiết trang trọng hoặc khung 4 chữ cân đối (例如: 统筹兼顾, 循序渐进, 行之有效).'
        ],
        examples: [
          { zh: '由于气候变化日益严峻，各国亟需采取更为有效的减排措施。', pinyin: 'Yóuyú qìhòu biànhuà rìyì yánjùn, gèguó jíxū cǎiqǔ gèng wéi yǒuxiào de jiǎnpái cuòshī.', vi: 'Mẫu văn viết báo chí HSK 6–9 với 由于 / 日益 / 亟需 / 更为.' }
        ],
        trap: '⚠️ Không trộn tùy tiện khẩu ngữ ("挺好的", "搞定") vào giữa bài nghị luận học thuật HSK 6–9!'
      },
      {
        id: 'zh_discourse_flow',
        title: '11.2 Mạch Lập Luận 4 Tầng & Khung Câu Đỉnh Cao Cho Bài Viết HSK 7–9',
        level: 'HSK 6 → HSK 9',
        formulas: [
          '1. Mở vấn đề: 随着……的不断发展，……日益受到广泛关注。',
          '2. Nhượng bộ phản biện: 固然……，然而从长远来看…… | 不可否认……，但……',
          '3. Đào sâu nguyên nhân–hệ quả: 归根结底，…… | 不仅……，进而……，从而……',
          '4. Kết luận đề xuất: 综上所述，唯有……，方能……'
        ],
        details: [
          'Dùng "诚然/固然" để thừa nhận một phần quan điểm đối lập trước khi bác bỏ lịch sự bằng "然而/殊不知".'
        ],
        examples: [
          { zh: '综上所述，唯有坚持长期主义，方能取得可持续的成就。', pinyin: 'Zōngshàng suǒshù, wéiyǒu jiānchí chángqī zhǔyì, fāng néng qǔdé kě chíxù de chéngjiù.', vi: 'Khung 唯有……方能…… (chỉ có... mới có thể...) cực kỳ đắt giá ở HSK 7–9.' }
        ],
        trap: '⚠️ Phân biệt 从而 (kết quả tích cực/logic tự nhiên) với 以致 (hệ quả xấu không mong muốn).'
      }
    ]
  },
  {
    id: 'zh_vi_traps_false_friends',
    order: 12,
    icon: '⚠️',
    levelRange: 'HSK 2 → HSK 7',
    tier: 'advanced',
    title: '15 Lỗi Kinh Điển Người Việt Học Tiếng Trung & Bẫy Hán–Việt Giả Bạn',
    subtitle: 'Vietnamese L1 Interference, False Friends (假朋友) & Grammar Diagnostics',
    color: 'from-rose-500 to-orange-600',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    summary:
      'Ghi nhớ những cặp từ Hán–Việt đồng âm nhưng KHÁC NGHĨA HOÀN TOÀN ("假朋友") và sửa tận gốc lỗi đặt sai trạng ngữ thời gian/địa điểm, dùng sai 在/了/把/的 của người Việt.',
    topics: [
      {
        id: 'zh_false_friends',
        title: '12.1 Bảng Bẫy Từ Hán–Việt Giả Bạn (假朋友) Hay Nhầm Nhất',
        level: 'HSK 3 → HSK 7',
        formulas: [
          '地道 (dìdao) = chuẩn bản xứ, đúng chất (KHÔNG phải "địa đạo"!) | 方便 (fāngbiàn) = tiện lợi (khi nói "去方便" mới là đi WC)',
          '博士 (bóshì) = tiến sĩ (KHÔNG phải "bác sĩ" — bác sĩ là 医生!) | 教授 (jiàoshòu) = giáo sư',
          '行李 (xíngli) = hành lý | 小心 (xiǎoxīn) = cẩn thận (KHÔNG phải "tiểu tâm/hẹp hòi"!)',
          '随便 (suíbiàn) = tùy ý/sao cũng được (đừng hiểu là "tùy tiện xấu" mọi ngữ cảnh) | 马上 (mǎshàng) = lập tức (KHÔNG phải "trên ngựa"!)'
        ],
        details: [
          'Âm Hán–Việt giúp nhớ mặt chữ nhanh gấp 3 lần, NHƯNG luôn phải kiểm chứng nghĩa hiện đại trong ngữ cảnh thực tế.'
        ],
        examples: [
          { zh: '这位博士正在研究人工智能，汉语说得非常地道。', pinyin: 'Zhè wèi bóshì zhèngzài yánjiū réngōng zhìnéng, Hànyǔ shuō de fēicháng dìdao.', vi: '博士 = tiến sĩ (không phải bác sĩ); 地道 = chuẩn bản xứ.' }
        ],
        trap: '⚠️ "吃醋 (chī cù)" = ghen tuông; "拍马屁 (pāi mǎpì)" = nịnh bợ — dịch theo nghĩa đen từng chữ sẽ sai hoàn toàn!'
      },
      {
        id: 'zh_vi_grammar_errors',
        title: '12.2 8 Lỗi Ngữ Pháp Kinh Điển Do Tư Duy Tiếng Việt',
        level: 'HSK 1 → HSK 6',
        formulas: [
          '1. Địa điểm: SAI "我吃饭在饭馆" → ĐÚNG "我在饭馆吃饭" (S + 在 + Nơi + V)',
          '2. Thời gian: SAI "我去北京明天" → ĐÚNG "我明天去北京" (Thời gian luôn đứng TRƯỚC động từ!)',
          '3. Động từ ly hợp: SAI "我见面他" → ĐÚNG "我跟他见面" (không gắn tân ngữ sau 见面/帮忙/结婚!)',
          '4. Phủ định quá khứ: SAI "昨天我没去了" → ĐÚNG "昨天我没去" (đã dùng 没 thì BỎ 了!)'
        ],
        details: [
          '5. Cấm dùng 很 trước tính từ lặp lại (很开开心心 ❌) và sau 比 (比我很高 ❌).',
          '6. "一点儿" đặt sau tính từ (贵一点儿), còn "有一点儿" đặt trước tính từ mang sắc thái hơi phàn nàn (有点儿贵).'
        ],
        examples: [
          { zh: '昨天我没去图书馆，今天上午我在教室里复习了两个小时。', pinyin: 'Zuótiān wǒ méi qù túshūguǎn, jīntiān shàngwǔ wǒ zài jiàoshì lǐ fùxí le liǎng gè xiǎoshí.', vi: 'Gom đủ 4 chuẩn: 没去 (không 了), 今天上午 trước 在教室里, 在教室里 trước 复习.' }
        ],
        trap: '⚠️ Trong tiếng Việt ta nói "đẹp rất" hay "tốt lắm", còn tiếng Trung với câu khẳng định tính từ trơn phải có 很 (她很漂亮) — lúc đó 很 chỉ đệm ngữ pháp trung tính!'
      }
    ]
  }
];

export const CHINESE_CORE_RADICALS = [
  { rad: '亻', pinyin: 'rén', name: 'Nhân đứng', meaning: 'Liên quan đến con người', chars: '你, 他, 们, 做, 休' },
  { rad: '女', pinyin: 'nǚ', name: 'Bộ Nữ', meaning: 'Phụ nữ, gia đình, nét đẹp', chars: '妈, 姐, 妹, 好, 姓' },
  { rad: '口', pinyin: 'kǒu', name: 'Bộ Khẩu', meaning: 'Miệng, ăn uống, lời nói, tiếng động', chars: '吃, 喝, 叫, 听, 唱' },
  { rad: '讠', pinyin: 'yán', name: 'Ngôn (giản)', meaning: 'Lời nói, ngôn ngữ, thảo luận', chars: '说, 话, 语, 读, 请' },
  { rad: '氵', pinyin: 'shuǐ', name: 'Ba chấm thủy', meaning: 'Nước, chất lỏng, sông biển', chars: '河, 海, 洗, 游, 泪' },
  { rad: '火 / 灬', pinyin: 'huǒ', name: 'Bộ Hỏa', meaning: 'Lửa, nhiệt độ, nấu nướng', chars: '烧, 烤, 热, 照, 点' },
  { rad: '木', pinyin: 'mù', name: 'Bộ Mộc', meaning: 'Cây cối, gỗ, đồ gỗ', chars: '树, 林, 桌, 椅, 校' },
  { rad: '艹', pinyin: 'cǎo', name: 'Thảo đầu', meaning: 'Cỏ cây, hoa lá, rau quả', chars: '花, 草, 茶, 药, 菜' },
  { rad: '扌', pinyin: 'shǒu', name: 'Tài gẩy (Tay)', meaning: 'Động tác bằng bàn tay', chars: '打, 拿, 推, 拉, 找' },
  { rad: '足 / ⻊', pinyin: 'zú', name: 'Bộ Túc', meaning: 'Bàn chân, chạy nhảy, đá', chars: '跑, 跳, 踢, 路, 跟' },
  { rad: '辶', pinyin: 'chuò', name: 'Quay bước', meaning: 'Đi lại, đường xa, phương hướng', chars: '这, 远, 近, 送, 道' },
  { rad: '心 / 忄', pinyin: 'xīn', name: 'Tâm đứng/nằm', meaning: 'Tâm trạng, tình cảm, suy nghĩ', chars: '想, 思, 忙, 快, 怕' },
  { rad: '日', pinyin: 'rì', name: 'Bộ Nhật', meaning: 'Mặt trời, ngày, thời gian, ánh sáng', chars: '明, 早, 晴, 晚, 时' },
  { rad: '月', pinyin: 'yuè', name: 'Bộ Nguyệt', meaning: 'Mặt trăng, tháng; hoặc thịt/cơ thể', chars: '期, 胖, 腿, 脸, 脑' },
  { rad: '钅', pinyin: 'jīn', name: 'Kim (giản)', meaning: 'Kim loại, tiền bạc, công cụ', chars: '钱, 铁, 银, 钟, 错' },
  { rad: '贝', pinyin: 'bèi', name: 'Bộ Bối', meaning: 'Vỏ sò, tiền tài, giá trị', chars: '贵, 买, 卖, 费, 财' },
  { rad: '饣', pinyin: 'shí', name: 'Thực (giản)', meaning: 'Thức ăn, ăn uống, đói no', chars: '饭, 饿, 饱, 饮, 饺' },
  { rad: '宀', pinyin: 'mián', name: 'Miên (Mái nhà)', meaning: 'Nhà cửa, che chở, an toàn', chars: '家, 安, 室, 客, 完' },
  { rad: '门', pinyin: 'mén', name: 'Bộ Môn', meaning: 'Cửa, không gian đóng mở', chars: '问, 间, 开, 关, 闻' },
  { rad: '目', pinyin: 'mù', name: 'Bộ Mục', meaning: 'Đôi mắt, nhìn ngắm', chars: '看, 眼, 睡, 眉, 睛' },
  { rad: '耳', pinyin: 'ěr', name: 'Bộ Nhĩ', meaning: 'Cái tai, nghe ngóng', chars: '听, 闻, 职, 聊, 聪' },
  { rad: '疒', pinyin: 'nè', name: 'Nạch (Bệnh)', meaning: 'Bệnh tật, đau ốm', chars: '病, 疼, 痛, 瘦, 症' },
  { rad: '雨', pinyin: 'yǔ', name: 'Bộ Vũ', meaning: 'Mưa, hiện tượng thời tiết', chars: '雪, 雷, 云, 雾, 零' },
  { rad: '犭', pinyin: 'quǎn', name: 'Khuyển (Thú)', meaning: 'Loài thú 4 chân', chars: '狗, 猫, 猪, 猴, 狮' },
  { rad: '虫', pinyin: 'chóng', name: 'Bộ Trùng', meaning: 'Côn trùng, sâu bọ, bò sát', chars: '蚂蚁, 蝴蝶, 蜜蜂, 蛇' },
  { rad: '鸟', pinyin: 'niǎo', name: 'Bộ Điểu', meaning: 'Loài chim, gia cầm có cánh', chars: '鸡, 鸭, 鹅, 鹰, 鸽' },
  { rad: '鱼', pinyin: 'yú', name: 'Bộ Ngư', meaning: 'Loài cá, thủy sinh', chars: '鲜, 鲤, 鲸, 鲨' },
  { rad: '车', pinyin: 'chē', name: 'Bộ Xa', meaning: 'Xe cộ, phương tiện lăn bánh', chars: '轮, 轻, 较, 输, 转' },
  { rad: '纟', pinyin: 'sī', name: 'Mịch (Tơ sợi)', meaning: 'Sợi tơ, vải vóc, kết nối, màu sắc', chars: '红, 绿, 纸, 练, 结' },
  { rad: '竹 / ⺮', pinyin: 'zhú', name: 'Trúc đầu', meaning: 'Tre nứa, bút giấy, dụng cụ', chars: '笔, 笑, 筷, 答, 简' }
];

export const CHINESE_CHENGYU_LIST = [
  { id: 'cy1', zh: '一举两得', pinyin: 'yì jǔ liǎng dé', hv: 'Nhất cử lưỡng đắc', meaning: 'Một công đôi việc, làm 1 được 2' },
  { id: 'cy2', zh: '半途而废', pinyin: 'bàn tú ér fèi', hv: 'Bán đồ nhi phế', meaning: 'Bỏ dở giữa chừng' },
  { id: 'cy3', zh: '坚持不懈', pinyin: 'jiān chí bú xiè', hv: 'Kiên trì bất giải', meaning: 'Kiên trì bền bỉ không ngừng nghỉ' },
  { id: 'cy4', zh: '循序渐进', pinyin: 'xún xù jiàn jìn', hv: 'Tuần tự tiệm tiến', meaning: 'Làm theo trình tự từ dễ đến khó' },
  { id: 'cy5', zh: '举一反三', pinyin: 'jǔ yī fǎn sān', hv: 'Cử nhất phản tam', meaning: 'Học một biết mười, suy rộng từ 1 ví dụ' },
  { id: 'cy6', zh: '画蛇添足', pinyin: 'huà shé tiān zú', hv: 'Họa xà thiêm túc', meaning: 'Vẽ rắn thêm chân (làm thừa thãi)' },
  { id: 'cy7', zh: '守株待兔', pinyin: 'shǒu zhū dài tù', hv: 'Thủ chu đãi thố', meaning: 'Ôm cây đợi thỏ (thụ động chờ may mắn)' },
  { id: 'cy8', zh: '亡羊补牢', pinyin: 'wáng yáng bǔ láo', hv: 'Vong dương bổ lao', meaning: 'Mất bò mới lo làm chuồng (sửa sai kịp lúc)' },
  { id: 'cy9', zh: '水落石出', pinyin: 'shuǐ luò shí chū', hv: 'Thủy lạc thạch xuất', meaning: 'Nước rút đá lộ (chân tướng sáng tỏ)' },
  { id: 'cy10', zh: '雪中送炭', pinyin: 'xuě zhōng sòng tàn', hv: 'Tuyết trung tống thán', meaning: 'Giúp đỡ đúng lúc khó khăn nguy cấp nhất' },
  { id: 'cy11', zh: '锦上添花', pinyin: 'jǐn shàng tiān huā', hv: 'Cẩm thượng thiêm hoa', meaning: 'Đã tốt lại càng tốt đẹp rực rỡ hơn' },
  { id: 'cy12', zh: '实事求是', pinyin: 'shí shì qiú shì', hv: 'Thực sự cầu thị', meaning: 'Tôn trọng sự thật khách quan' },
  { id: 'cy13', zh: '脱颖而出', pinyin: 'tuō yǐng ér chū', hv: 'Thoát dĩnh nhi xuất', meaning: 'Tài năng nổi bật vượt trội hẳn lên' },
  { id: 'cy14', zh: '潜移默化', pinyin: 'qián yí mò huà', hv: 'Tiềm di mặc hóa', meaning: 'Ảnh hưởng âm thầm nhưng sâu sắc theo thời gian' },
  { id: 'cy15', zh: '不可思议', pinyin: 'bù kě sī yì', hv: 'Bất khả tư nghị', meaning: 'Không thể tưởng tượng nổi, kỳ diệu khôn lường' },
  { id: 'cy16', zh: '名列前茅', pinyin: 'míng liè qián máo', hv: 'Danh liệt tiền mao', meaning: 'Xếp hạng trong top đầu xuất sắc' },
  { id: 'cy17', zh: '全力以赴', pinyin: 'quán lì yǐ fù', hv: 'Toàn lực dĩ phó', meaning: 'Dốc hết toàn bộ sức lực để làm' },
  { id: 'cy18', zh: '异口同声', pinyin: 'yì kǒu tóng shēng', hv: 'Dị khẩu đồng thanh', meaning: 'Mọi người đồng thanh nói cùng một ý' },
  { id: 'cy19', zh: '一目了然', pinyin: 'yí mù liǎo rán', hv: 'Nhất mục liễu nhiên', meaning: 'Liếc mắt một cái hiểu ngay rõ ràng' },
  { id: 'cy20', zh: '得天独厚', pinyin: 'dé tiān dú hòu', hv: 'Đắc thiên độc hậu', meaning: 'Được thiên nhiên / hoàn cảnh ưu ái đặc biệt' },
  { id: 'cy21', zh: '精益求精', pinyin: 'jīng yì qiú jīng', hv: 'Tinh ích cầu tinh', meaning: 'Đã giỏi/tốt rồi còn muốn hoàn mỹ hơn nữa' },
  { id: 'cy22', zh: '百闻不如一见', pinyin: 'bǎi wén bù rú yí jiàn', hv: 'Bách văn bất như nhất kiến', meaning: 'Trăm nghe không bằng một thấy' },
  { id: 'cy23', zh: '饮水思源', pinyin: 'yǐn shuǐ sī yuán', hv: 'Ẩm thủy tư nguyên', meaning: 'Uống nước nhớ nguồn' },
  { id: 'cy24', zh: '马到成功', pinyin: 'mǎ dào chéng gōng', hv: 'Mã đáo thành công', meaning: 'Vừa ra quân đã giành thắng lợi ngay' }
];

export const CHINESE_THEORY_QUIZ_BANK = [
  {
    id: 'zq1',
    level: 'HSK 1',
    question: 'Cách đọc biến điệu đúng của cụm "我不去买水果" là gì?',
    options: [
      'Wǒ bù qù mǎi shuǐguǒ',
      'Wǒ bú qù mái shuíguǒ',
      'Wó bú qù mǎi shuǐguǒ',
      'Wǒ bú qù mǎi shuíguǒ'
    ],
    answer: 'Wǒ bú qù mái shuíguǒ',
    explain: '不 (bù) đứng trước Thanh 4 (qù) đổi thành Thanh 2 (bú); Hai Thanh 3 liền nhau (mǎi + shuǐ) thì âm trước thành Thanh 2 (mái), giữ shuǐ? Không, ở đây shuǐ + guǒ cũng là 3+3 nên shuǐ → shuí, mǎi → mái!'
  },
  {
    id: 'zq2',
    level: 'HSK 2',
    question: 'Chọn câu có trật tự từ TIẾNG TRUNG CHUẨN NHẤT cho nghĩa "Hôm nay tôi ăn cơm ở trường":',
    options: [
      '我吃午饭在学校今天。',
      '今天我在学校吃午饭。',
      '我在学校吃午饭今天。',
      '今天我吃午饭在学校。'
    ],
    answer: '今天我在学校吃午饭。',
    explain: 'Quy tắc vàng Tiếng Trung: [Thời gian 今天] + [Chủ ngữ 我] + [Địa điểm 在学校] + [Động từ 吃午饭].'
  },
  {
    id: 'zq3',
    level: 'HSK 3',
    question: 'Điền đúng 3 chữ "de": "她高兴___唱着一首好听___歌，唱___真棒！"',
    options: ['的 · 地 · 得', '地 · 的 · 得', '得 · 的 · 地', '地 · 得 · 的'],
    answer: '地 · 的 · 得',
    explain: '高兴地唱 (Trạng ngữ + 地 + Động từ); 好听的歌 (Định ngữ + 的 + Danh từ); 唱得真棒 (Động từ + 得 + Bổ ngữ trình độ).'
  },
  {
    id: 'zq4',
    level: 'HSK 4',
    question: 'Câu nào sau đây DÙNG ĐÚNG cấu trúc câu chữ 把 (Bǎ)?',
    options: [
      '我把房间没打扫干净。',
      '我没把房间打扫。',
      '我没把房间打扫干净。',
      '我把一只猫喜欢了。'
    ],
    answer: '我没把房间打扫干净。',
    explain: 'Phủ định "没" phải đứng TRƯỚC "把"; sau động từ "打扫" phải có bổ ngữ "干净"; không dùng 把 với động từ tâm lý "喜欢".'
  },
  {
    id: 'zq5',
    level: 'HSK 4',
    question: 'Chọn câu DÙNG ĐÚNG vị trí tân ngữ địa điểm trong Bổ ngữ Xu hướng kép:',
    options: [
      '他跑出来教室了。',
      '他跑出教室来了。',
      '他跑来出教室了。',
      '教室他跑出来了。'
    ],
    answer: '他跑出教室来了。',
    explain: 'Khi tân ngữ là ĐỊA ĐIỂM (教室), BẮT BUỘC đặt kẹp giữa "出" và "来/去": 跑出教室来!'
  },
  {
    id: 'zq6',
    level: 'HSK 4',
    question: 'Chọn cách nói ĐÚNG của Động từ Ly Hợp "见面" (gặp mặt) & "睡觉" (ngủ):',
    options: [
      '昨天我见面他，晚上我睡觉八个小时。',
      '昨天我跟他见了面，晚上我睡了八个小时觉。',
      '昨天我见他面了，晚上我睡八个小时了觉。',
      '昨天我跟他见面了八个小时。'
    ],
    answer: '昨天我跟他见了面，晚上我睡了八个小时觉。',
    explain: '见面 và 睡觉 là Động từ Ly Hợp: không đặt tân ngữ người sau 见面 (dùng 跟...见面), và thời lượng chèn giữa 睡...觉!'
  },
  {
    id: 'zq7',
    level: 'HSK 5',
    question: 'Điền cặp phó từ chuẩn xác: "明天就要考试了，你怎么现在___开始复习？他早___复习完了！"',
    options: ['就 · 才', '才 · 就', '再 · 又', '又 · 再'],
    answer: '才 · 就',
    explain: '才 diễn tả sự việc xảy ra MUỘN/CHẬM hơn kỳ vọng (bây giờ mới chịu ôn); 就 diễn tả sự việc xảy ra SỚM/NHANH (đã ôn xong từ sớm rồi).'
  },
  {
    id: 'zq8',
    level: 'HSK 5',
    question: 'Câu nào sau đây DÙNG ĐÚNG câu so sánh chữ 比 (Bǐ)?',
    options: [
      '北京比河内很冷。',
      '北京比河内非常冷。',
      '北京比河内冷得多。',
      '北京没有河内冷得多。'
    ],
    answer: '北京比河内冷得多。',
    explain: 'Cấm dùng 很/非常 trước tính từ trong câu chữ 比; muốn nhấn mạnh hơn nhiều phải dùng "...得多" hoặc "...多了" ở sau tính từ.'
  },
  {
    id: 'zq9',
    level: 'HSK 5',
    question: 'Chọn cặp liên từ đúng với nghĩa: "Thay vì ngồi than vãn, thà bắt tay vào làm ngay còn hơn!"',
    options: [
      '宁可……也不……',
      '与其……不如……',
      '不仅……而且……',
      '既然……就……'
    ],
    answer: '与其……不如……',
    explain: '"与其 A，不如 B" = Thay vì A (việc không nên), thà làm B còn hơn (khuyên chọn vế B).'
  },
  {
    id: 'zq10',
    level: 'HSK 6 / 3.0',
    question: 'Chọn hư từ HSK 6 phù hợp cho hậu quả TIÊU CỰC: "他连续熬夜加班，___身体出现了严重问题。"',
    options: ['从而', '进而', '以致', '固然'],
    answer: '以致',
    explain: '"以致" dùng nối kết quả XẤU / tiêu cực không mong muốn; còn "从而" và "进而" thường dùng cho tiến trình tích cực hoặc tự nhiên.'
  },
  {
    id: 'zq11',
    level: 'HSK 5',
    question: 'Từ Hán–Việt "假朋友" nào sau đây mang nghĩa "TIẾN SĨ" (không phải bác sĩ)?',
    options: ['医生', '博士', '护士', '药师'],
    answer: '博士',
    explain: '博士 (bóshì) = học vị Tiến sĩ; bác sĩ khám bệnh là 医生 (yīshēng).'
  },
  {
    id: 'zq12',
    level: 'HSK 4',
    question: 'Câu nào sau đây đúng trật tự thời gian, địa điểm và phủ định quá khứ?',
    options: [
      '我吃饭在家里昨天。',
      '昨天我没吃了晚饭。',
      '昨天我在家里没吃晚饭。',
      '我昨天没吃饭在家里。'
    ],
    answer: '昨天我在家里没吃晚饭。',
    explain: 'Trật tự chuẩn: [Thời gian] + S + [在 + Địa điểm] + 没 + V (bỏ 了 khi đã có 没).'
  },
  {
    id: 'zq13',
    level: 'HSK 6 / 3.0',
    question: 'Từ khẩu ngữ "觉得 (cảm thấy)" khi nâng cấp lên văn viết báo chí 书面语 thường đổi thành:',
    options: ['搞定', '挺好', '认为', '差不多'],
    answer: '认为',
    explain: '认为 / 深感 mang sắc thái học thuật trang trọng chuẩn 书面语 HSK 6–9.'
  },
  {
    id: 'zq14',
    level: 'HSK 7–9',
    question: 'Hoàn thành khung lập luận đỉnh cao: "综上所述，___坚持不懈，___取得长足进步。"',
    options: ['因为……所以……', '唯有……方能……', '虽然……但是……', '哪怕……也……'],
    answer: '唯有……方能……',
    explain: '"唯有 A，方能 B" = chỉ có A mới có thể B — chuẩn văn viết nghị luận HSK 7–9.'
  }
];
