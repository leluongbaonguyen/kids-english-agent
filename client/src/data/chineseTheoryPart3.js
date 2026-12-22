/**
 * chineseTheoryPart3.js — Bách Khoa Lý Thuyết Tiếng Trung Siêu Chi Tiết (Phần 3: Chuyên đề 11 → 14)
 * Bao gồm: 50 Bộ thủ lõi tần suất cao, 60 Thành ngữ tứ tự (成语) & Ngân hàng 34 câu Quiz HSK 1 → 7–9.
 */

export const CHINESE_THEORY_PART_3 = [
  {
    id: 'zh_academic_discourse',
    order: 11,
    icon: '🎓',
    levelRange: 'HSK 5 → HSK 9',
    tier: 'advanced',
    title: 'Cú Pháp Học Thuật HSK 3.0 (7–9): 口语 ↔ 书面语, Khung 4 Chữ & Luận Văn',
    subtitle: 'Academic Register Shift, 4-Step Essay Skeleton, 四字格 & Email/Scholarship Prose',
    color: 'from-amber-500 to-purple-600',
    badgeClass: 'bg-amber-500/20 text-amber-200 border-amber-400/45',
    summary:
      'Làm chủ ma trận chuyển đổi hơn 30 cặp 口语 ↔ 书面语, mạch lập luận 4 tầng HSK 7–9, nghệ thuật khung 4 chữ cân đối (四字格) và mẫu viết email / thư động lực xin học bổng Trung Quốc chuyên nghiệp.',
    topics: [
      {
        id: 'zh_register_matrix',
        title: '11.1 Ma Trận 30 Cặp Chuyển Đổi Khẩu Ngữ (口语) → Văn Viết (书面语)',
        level: 'HSK 5 → HSK 9',
        bilingualSummary:
          'ZH: 口语转书面语矩阵：全面提升HSK 6–9写作与翻译的专业度。 | VI: Nâng tầm văn phong từ giao tiếp bình thường lên báo chí, luận văn và hợp đồng chuyên nghiệp.',
        signalWords: ['然而/却', '因而/从而', '由于/鉴于', '予以/加以', '日益/尤为', '亟需'],
        formulas: [
          'Liên kết: 但是 → 然而 / 却 | 所以 → 因此 / 因而 / 从而 | 因为 → 由于 / 鉴于 | 如果 → 若 / 倘若 | 和 → 与 / 及 / 暨',
          'Động từ: 觉得 → 认为 / 深感 | 变好 → 得以改善 / 日臻完善 | 帮 → 协助 / 予以支持 | 用 → 运用 / 采纳 | 说 → 表示 / 指出 | 给 → 给予 / 赋予 | 买 → 购买 / 选购',
          'Phó từ / Mức độ: 非常 → 极其 / 尤为 / 颇为 | 马上 → 即刻 / 迅速 | 一直 → 始终 / 一贯 | 越来越 → 日益 / 愈发 | 差不多 → 大致 / 约莫',
          'Cụm hành động HSK 6–9: 予以重视 (coi trọng) | 加以改进 (cải tiến) | 作出贡献 (đóng góp) | 采取措施 (áp dụng biện pháp)'
        ],
        details: [
          'Nguyên tắc vàng của 书面语: Thay cụm dài dòng 3–4 chữ khẩu ngữ bằng từ 2 âm tiết trang trọng hoặc khung 4 chữ cân đối (循序渐进, 统筹兼顾, 行之有效, 有待完善).',
          'Tránh pha tạp khẩu ngữ ("挺好的", "搞定", "蛮不错的", "差不多") vào giữa bài nghị luận HSK 6–9!'
        ],
        comparisonTable: {
          title: 'So sánh trực diện câu Khẩu ngữ vs Văn viết HSK 7–9',
          headers: ['Khẩu ngữ (口语)', 'Văn viết Học thuật (书面语)'],
          rows: [
            ['我觉得这个办法挺好的', '我认为该方案行之有效'],
            ['越来越多人用手机学中文', '日益增多的学习者借助移动设备研习汉语'],
            ['马上要解决这个大问题', '亟需采取有效措施妥善解决该重大问题'],
            ['谢谢大家一直帮我', '衷心感谢各位始终如一的支持与协助']
          ]
        },
        examples: [
          { zh: '由于气候变化日益严峻，各国亟需采取更为有效的减排措施。', pinyin: 'Yóuyú qìhòu biànhuà rìyì yánjùn, gèguó jíxū cǎiqǔ gèng wéi yǒuxiào de jiǎnpái cuòshī.', vi: 'Chuẩn báo chí HSK 6–9: 由于 / 日益 / 亟需 / 更为' },
          { zh: '针对上述问题，相关部门已予以高度重视并加以改进。', pinyin: 'Zhēnduì shàngshù wèntí, xiāngguān bùmén yǐ yǔyǐ gāodù zhòngshì bìng jiāyǐ gǎijìn.', vi: '予以 + Danh từ hóa / 加以 + Động từ (đỉnh cao 书面语!)' }
        ],
        memoryTip: '💡 Công thức "nâng sang" cực nhanh: **很 → 颇为/尤为**, **一直 → 始终**, **越来越 → 日益**, **马上 → 即刻**!',
        trap: '⚠️ "予以 / 加以" chỉ đi sau là động từ 2 âm tiết trừu tượng (予以支持, 加以解决), KHÔNG đi kèm từ 1 âm tiết ("予以帮" ❌)!',
        quickCheck: {
          q: 'Nâng cấp câu khẩu ngữ sang 书面语: "如果时间不够，我们就马上改计划。"',
          a: '"若时间不足，我们即刻调整方案。"',
          explain: '如果→若, 不够→不足, 马上→即刻, 改计划→调整方案.'
        }
      },
      {
        id: 'zh_discourse_flow',
        title: '11.2 Mạch Lập Luận 4 Tầng, Khung 4 Chữ (四字格) & Viết Email Học Thuật',
        level: 'HSK 5 → HSK 9',
        bilingualSummary:
          'ZH: 四段论议论文框架、四字格修辞与正式学术邮件模板。 | VI: Bố cục 4 bước ăn điểm tối đa phần Viết HSK 5–9 và cấu trúc thư xin học bổng / liên hệ giáo sư.',
        signalWords: ['随着…发展', '不可否认', '归根结底', '综上所述', '唯有…方能', '此致敬礼'],
        formulas: [
          '1. Mở bài (引论): 随着……的不断发展，……日益受到广泛关注 / 成为社会热议的话题。',
          '2. Nhượng bộ phản biện: 固然……，然而从长远来看…… | 不可否认……，但我们同样不能忽视……',
          '3. Đào sâu nguyên nhân–hệ quả: 归根结底，…… | 这不仅……，进而……，从而……',
          '4. Kết luận (结论): 综上所述，唯有……，方能…… (Chỉ có... mới có thể...)',
          'Khung Email trang trọng: 尊敬的X教授：您好！→ 冒昧致信，旨在…… → 随信附上个人简历 → 期待您的回复 → 此致 敬礼！'
        ],
        details: [
          'Nghệ thuật **四字格 (Khung 4 chữ)**: Tiếng Trung cực thích nhịp chẵn 2+2 cân xứng để tạo nhạc tính & sức nặng lập luận: 有利有弊 (có lợi có hại), 与时俱进 (tiến cùng thời đại), 持之以恒 (kiên trì bền bỉ), 卓有成效 (hiệu quả nổi bật), 相辅相成 (bổ trợ lẫn nhau).',
          'Chú ý chữ "此致 / 敬礼" trong thư tiếng Trung: "此致" nằm cuối đoạn (thụt đầu 2 ô hoặc sát lề), còn "敬礼！" xuống dòng mới sát đầu dòng — KHÔNG thêm dấu câu sau 此致!'
        ],
        comparisonTable: {
          title: '5 khung mở/chuyển/kết đoạn HSK 6–9',
          headers: ['Vai trò', 'Khung câu vàng', 'Nghĩa'],
          rows: [
            ['Mở bài', '纵观当今社会，……', 'Nhìn khắp xã hội hiện nay,...'],
            ['Nêu 2 mặt', '任何事物都有其两面性', 'Mọi sự vật đều có 2 mặt'],
            ['Phản biện', '殊不知…… / 然而……', 'Đâu có biết rằng... / Tuy nhiên...'],
            ['Chốt gốc rễ', '归根结底，……在于……', 'Quy về tận gốc nằm ở...'],
            ['Kết bài', '唯有……，方能……', 'Chỉ có... mới có thể...']
          ]
        },
        examples: [
          { zh: '综上所述，唯有坚持长期主义，方能取得可持续的成就。', pinyin: 'Zōngshàng suǒshù, wéiyǒu jiānchí chángqī zhǔyì, fāng néng qǔdé kě chíxù de chéngjiù.', vi: 'Khung 唯有……方能…… chuẩn nghị luận HSK 7–9' },
          { zh: '科技发展与人文关怀相辅相成，二者缺一不可。', pinyin: 'Kējì fāzhǎn yǔ rénwén guānhuái xiāngfǔ xiāngchéng, èrzhě quē yī bù kě.', vi: '四字格 cân đối: 相辅相成 + 缺一不可' }
        ],
        memoryTip: '💡 Nhét đúng 2 thành ngữ / khung 4 chữ đắt giá + 1 câu "唯有……方能……" ở kết bài là điểm Viết HSK 6–9 vọt lên tầng khác!',
        trap: '⚠️ Đừng lạm dụng 敬礼/尊敬的 khi nhắn tin WeChat cho bạn cùng lớp — chỉ dùng cho giáo sư, ban tuyển sinh, sếp hoặc đối tác chính thức!',
        quickCheck: {
          q: 'Trong câu "此致 敬礼！", từ nào biểu thị "Gửi tới đây (lời kính chào)"?',
          a: '此致 (cǐzhì) = đến đây xin gửi; 敬礼 (jìnglǐ) = lời chào trân trọng.',
          explain: 'Cặp mở/kết chuẩn văn thư Trung Quốc (xuống dòng sau 此致, chấm than sau 敬礼!).'
        }
      }
    ]
  },
  {
    id: 'zh_vi_traps_false_friends',
    order: 12,
    icon: '⚠️',
    levelRange: 'HSK 1 → HSK 7',
    tier: 'advanced',
    title: '24 Cặp Hán–Việt Giả Bạn (假朋友) & 15 Lỗi Kinh Điển Người Việt',
    subtitle: 'Complete False Friends Matrix & Vietnamese L1 Error Diagnostics',
    color: 'from-rose-500 to-orange-600',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/45',
    summary:
      'Âm Hán–Việt giúp nhớ nhanh gấp 3 lần nhưng cũng có hơn 24 cặp "giả bạn" lệch nghĩa 180 độ! Kết hợp sửa tận gốc 15 lỗi ngữ pháp/phát âm do thói quen tiếng Việt.',
    topics: [
      {
        id: 'zh_false_friends',
        title: '12.1 24 Cặp Từ Hán–Việt Giả Bạn (假朋友) Dễ Gây Hiểu Lầm Nhất',
        level: 'HSK 2 → HSK 7',
        bilingualSummary:
          'ZH: 中越汉越词“假朋友”警示表（同源不同义）。 | VI: Đừng dịch thẳng âm Hán–Việt sang nghĩa tiếng Trung hiện đại — kiểm tra ngay 24 cặp lệch nghĩa cực dễ gây cười!',
        signalWords: ['假朋友', '博士≠bác sĩ', '地道≠địa đạo', '小心≠tiểu tâm', '吃醋', '爱人'],
        formulas: [
          '博士 (bóshì) = Tiến sĩ (≠ bác sĩ = 医生) | 爱人 (àiren) = vợ/chồng (≠ người yêu = 男/女朋友!)',
          '地道 (dìdao) = chuẩn bản xứ, đúng chất (≠ địa đạo) | 方便 (fāngbiàn) = tiện lợi (去方便 = đi WC!)',
          '小心 (xiǎoxīn) = cẩn thận (≠ nhỏ nhen = 小气!) | 马上 (mǎshàng) = ngay lập tức (≠ trên ngựa!)',
          '随便 (suíbiàn) = tùy ý/sao cũng được (≠ tùy tiện cẩu thả trong mọi câu) | 行李 (xíngli) = hành lý | 经济 (jīngjì) = kinh tế',
          '吃醋 (chī cù) = ghen tuông | 拍马屁 (pāi mǎpì) = nịnh bợ | 走后门 (zǒu hòumén) = đi cửa sau/chạy chọt | 炒鱿鱼 (chǎo yóuyú) = sa thải!'
        ],
        details: [
          'Cặp tinh vi HSK 4–5: **交通** (giao thông; giao lưu là **交流**) | **厉害** (xuất sắc/cừ khôi HOẶC nghiêm trọng) | **东西** (dōngxi = đồ vật!) | **大方** (hào phóng, tự nhiên ≠ đại phương) | **交代** (dặn dò, giải trình) | **麻烦** (phiền phức, lời nhờ "麻烦您").',
          'Cặp tinh vi HSK 5–6: **意思** (ý nghĩa, thú vị "有意思") | **体会** (cảm nhận sâu sắc) | **紧张** (hồi hộp, căng thẳng) | **欣赏** (thưởng thức, ngưỡng mộ) | **表扬** (khen ngợi) | **认真** (nghiêm túc, chăm chỉ).'
        ],
        comparisonTable: {
          title: 'Top 10 "Giả Bạn" Hán–Việt gây sốc nhất',
          headers: ['Chữ Hán', 'Âm Hán–Việt', 'Nghĩa Trung HIỆN ĐẠI ✅', 'Từ đúng cho nghĩa Việt'],
          rows: [
            ['博士', 'Bác sĩ', 'Học vị Tiến sĩ', '医生 (bác sĩ)'],
            ['爱人', 'Ái nhân', 'Vợ / Chồng đã cưới', '恋人 / 男(女)朋友'],
            ['小心', 'Tiểu tâm', 'Cẩn thận!', '小气 (ích kỷ, nhỏ nhen)'],
            ['地道', 'Địa đạo', 'Chuẩn bản xứ, chính hiệu', '隧道 (đường hầm)'],
            ['大方', 'Đại phương', 'Hào phóng, phóng khoáng', '方面 / 方向 (phương hướng)'],
            ['认真', 'Nhận chân', 'Chăm chỉ, nghiêm túc', '—'],
            ['方便', 'Phương tiện', 'Tiện lợi (去方便 = đi WC)', '交通工具 (phương tiện đi lại)'],
            ['东西', 'Đông Tây', 'Đồ vật (dōngxi)', '东边 / 西边 (hướng)'],
            ['厉害', 'Lợi hại', 'Xuất sắc, giỏi quá / nghiêm trọng', '—'],
            ['炒鱿鱼', 'Sao du ngư', 'Đuổi việc / sa thải', '—']
          ]
        },
        examples: [
          { zh: '这位博士正在研究人工智能，汉语说得非常地道。', pinyin: 'Zhè wèi bóshì zhèngzài yánjiū réngōng zhìnéng, Hànyǔ shuō de fēicháng dìdao.', vi: '博士 = tiến sĩ; 地道 = chuẩn bản xứ' },
          { zh: '你别小气，他对朋友特别大方，也很小心做事。', pinyin: 'Nǐ bié xiǎoqì, tā duì péngyou tèbié dàfang, yě hěn xiǎoxīn zuòshì.', vi: '小气 (keo kiệt), 大方 (hào phóng), 小心 (cẩn thận)' }
        ],
        memoryTip: '💡 **Hán–Việt = cầu nối nhớ mặt chữ, KHÔNG phải máy dịch nghĩa!** Luôn kiểm tra ngữ cảnh câu để bắt bẫy 假朋友!',
        trap: '⚠️ Gặp một vị tiến sĩ Trung Quốc mà gọi nhầm "王医生" (bác sĩ Vương) hay giới thiệu bạn trai mới quen là "我的爱人" (vợ/chồng tôi!) sẽ gây hiểu lầm cực lớn!',
        quickCheck: {
          q: 'Người Trung khen "你真厉害！" và dặn "路上小心！", ý nghĩa chính xác là gì?',
          a: '"Bạn giỏi/đỉnh thật đấy!" và "Đi đường cẩn thận nhé!"',
          explain: '厉害 trong khẩu ngữ thường khen giỏi/cừ; 小心 = cẩn thận.'
        }
      },
      {
        id: 'zh_vi_grammar_errors',
        title: '12.2 Sửa Dứt Điểm 15 Lỗi Ngữ Pháp & Phát Âm Do Tư Duy Tiếng Việt',
        level: 'HSK 1 → HSK 6',
        bilingualSummary:
          'ZH: 彻底根除越南学习者最常犯的15个母语负迁移错误。 | VI: Rà soát 15 lỗi phổ biến nhất khi bê nguyên cấu trúc tiếng Việt sang tiếng Trung.',
        signalWords: ['在+Nơi+V', 'Thời gian trước V', '没+V (bỏ 了)', '很 đệm Adj', 'Cấm 很 sau 比'],
        formulas: [
          '1. Địa điểm: 我在饭馆吃饭 (cấm 我吃饭在饭馆!) | 2. Thời gian: 我明天去北京 (cấm 我去北京明天!)',
          '3. Động từ ly hợp: 我跟他见面 (cấm 见面他!) | 4. Phủ định quá khứ: 昨天我没去 (cấm 没去了!)',
          '5. Cấm 很 sau 比 (比我高得多, cấm 比我很高) & trước AABB (干干净净, cấm 很干干净净)',
          '6. Câu khẳng định tính từ trơn PHẢI đệm 很 trung tính (她很漂亮 — nếu bỏ 很 thành câu so sánh ngầm "cô ấy xinh còn cô kia không"!) ',
          '7. 还是 (hỏi) vs 或者 (khẳng định) | 8. 二 vs 两 trước lượng từ (两个人, cấm 二个人!)',
          '9. Định ngữ ngược chiều: 我买的书 (cấm 书我买!) | 10. Câu hỏi KHÔNG thêm 吗 khi đã có 什么/哪儿/是不是'
        ],
        details: [
          'Lỗi #11–#13: (11) Lạm dụng **个** thay mọi lượng từ (1 con chó → 一只狗, 1 chiếc xe → 一辆车); (12) Lạm dụng **被** cho mọi câu bị động (cơm chín rồi → 饭做好了!); (13) Nhầm **一点儿** đặt sau Adj với **有点儿** đặt trước Adj.',
          'Lỗi #14–#15: (14) Quên chèn tân ngữ địa điểm giữa bổ ngữ xu hướng kép (走进教室来, cấm 走进来教室!); (15) Quên **biến điệu** khi nói (bú shì, yí gè, ní hǎo) và không bật hơi rõ p/t/k/q/c/ch!'
        ],
        comparisonTable: {
          title: 'Checklist 6 lỗi dịch ngược Việt → Trung hay mắc nhất',
          headers: ['Lỗi kiểu Việt ❌', 'Chuẩn Trung ✅', 'Quy tắc sửa'],
          rows: [
            ['我吃饭在家。', '我在家吃饭。', '在 + nơi đứng TRƯỚC V'],
            ['我去学校明天。', '我明天去学校。', 'Thời gian đứng TRƯỚC V'],
            ['昨天我没去了。', '昨天我没去。', '没 + V (bỏ 了!)'],
            ['我见面他了。', '我跟他见面了。', 'Ly hợp cấm + O trực tiếp'],
            ['二个朋友', '两个朋友', 'Trước LT dùng 两'],
            ['书我昨天买', '我昨天买的书', 'Định ngữ + 的 + N']
          ]
        },
        examples: [
          { zh: '昨天我没去图书馆，今天上午我在教室里复习了两个小时。', pinyin: 'Zuótiān wǒ méi qù túshūguǎn, jīntiān shàngwǔ wǒ zài jiàoshì lǐ fùxí le liǎng gè xiǎoshí.', vi: 'Hội tụ đủ 4 chuẩn vàng: 没去, thời gian trước 在, 在+nơi trước V, thời lượng sau V' },
          { zh: '我明天跟两个朋友去书店买汉语词典。', pinyin: 'Wǒ míngtiān gēn liǎng gè péngyou qù shūdiàn mǎi Hànyǔ cídiǎn.', vi: 'Chuẩn 两 trước lượng từ 个 + 跟...去 + địa điểm + mục đích' }
        ],
        memoryTip: '💡 Đọc lại câu tiếng Trung bạn vừa viết bằng "kính lọc 3 bước": **(1) Thời gian & Ở đâu đã nằm TRƯỚC động từ chưa? (2) Đã bỏ 了 sau 没 chưa? (3) Có động từ ly hợp bị cắm O sau lưng không?**',
        trap: '⚠️ "她漂亮" đứng một mình mang nghĩa ĐỐI LẬP ("Cô ấy xinh [còn người khác thì chưa hẳn]") — câu mô tả trung tính BẮT BUỘC đệm **很** ("她很漂亮")!',
        quickCheck: {
          q: 'Sửa TẤT CẢ lỗi: "昨天我没去了超市，我和二个朋友见面他们。"',
          a: '"昨天我没去超市，我跟两个朋友见面了。"',
          explain: '4 lỗi: bỏ 了 sau 没, 两 trước 个, dùng 跟...见面 và bỏ đại từ thừa 他们 sau động từ ly hợp.'
        }
      }
    ]
  },
  {
    id: 'zh_daily_pragmatics_hsk',
    order: 13,
    icon: '🏮',
    levelRange: 'HSK 1 → HSK 6',
    tier: 'basic',
    title: 'Giao Tiếp Thực Chiến, Kính Ngữ (敬语) & Khung Câu Du Học Trung Quốc',
    subtitle: 'Honorifics, Politeness, Survival Dialogues & Study-in-China Interview Phrases',
    color: 'from-amber-400 to-rose-500',
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-400/40',
    summary:
      'Ứng dụng thực tế ngay lập tức khi sang Trung Quốc học tập/du lịch/phỏng vấn: Kính ngữ lịch sự (您, 贵姓, 劳驾, 请教, 久仰), 5 bối cảnh sinh tồn (sân bay, mua sắm/mặc cả, nhà hàng, bệnh viện, ngân hàng) và câu trả lời phỏng vấn CSC/HSK.',
    topics: [
      {
        id: 'zh_honorifics_politeness',
        title: '13.1 Kính Ngữ (敬语) & Lời Nói Lịch Sự Nâng Tầm Văn Hóa Trung Hoa',
        level: 'HSK 1 → HSK 5',
        bilingualSummary:
          'ZH: 得体使用敬语与谦辞，展现良好的汉语文化素养。 | VI: Phân biệt xưng hô 您/您们, 贵姓, 劳驾, 请教, 失陪 và cách khiêm tốn lịch sự "哪里哪里" đúng chất Á Đông.',
        signalWords: ['您', '请问/劳驾/麻烦', '贵姓', '请教', '久仰', '哪里哪里'],
        formulas: [
          'Hỏi tên lịch sự: 请问您贵姓？ → Đáp: 免贵姓阮。(KHÔNG dùng 贵 cho chính mình!)',
          'Nhờ vả / Hỏi đường: 请问 (xin hỏi) | 劳驾 (phiền bác/bạn nhường đường/làm giúp) | 麻烦您 (làm phiền ngài giúp...)',
          'Học hỏi / Lần đầu gặp: 请教 (xin chỉ giáo) | 久仰大名 (đã nghe danh từ lâu) | 幸会 (hân hạnh gặp mặt)',
          'Xin lỗi / Rời đi trước: 不好意思 (ngại quá — dùng nhẹ hàng ngày) | 抱歉 (lấy làm tiếc — trang trọng) | 失陪了 (xin phép thất lễ đi trước)'
        ],
        details: [
          'Khi được khen ("你的汉语真棒!"): Phản hồi tự nhiên hiện đại gồm "谢谢，我还差得远呢" (Cảm ơn, tôi còn kém xa) hoặc "哪里哪里，过奖了" (Đâu có, quá khen rồi).',
          'Không nói "谢谢" quá khách sáo với bạn thân/bố mẹ — người Trung dùng cảm ơn đúng lúc, với người lạ/thầy cô mới hay dùng 您 + 麻烦您了!'
        ],
        comparisonTable: {
          title: 'Chuyển đổi Giao tiếp Thường → Lịch sự / Kính ngữ',
          headers: ['Bình thường', 'Lịch sự / Kính ngữ', 'Ngữ cảnh'],
          rows: [
            ['你叫什么名字？', '请问您贵姓？', 'Gặp sếp / giáo sư / khách lớn tuổi'],
            ['让一下！', '劳驾，借过一下！', 'Đi trên tàu điện ngầm / hành lang đông'],
            ['我要问你一个问题', '想向您请教一个问题', 'Hỏi thầy cô / tiền bối'],
            ['我先走了', '不好意思，我先失陪了', 'Rời bàn tiệc / cuộc họp sớm']
          ]
        },
        examples: [
          { zh: '劳驾，请问去北京大学西门怎么走？', pinyin: 'Láojià, qǐngwèn qù Běijīng Dàxué xīmén zěnme zǒu?', vi: '劳驾 + 请问 cực kỳ lịch thiệp khi hỏi đường ở Bắc Kinh' },
          { zh: '久仰大名，今天终于有机会向您请教了。', pinyin: 'Jiǔyǎng dàmíng, jīntiān zhōngyú yǒu jīhuì xiàng nín qǐngjiào le.', vi: 'Câu chào gặp chuyên gia / giáo sư cực ghi điểm' }
        ],
        memoryTip: '💡 Hỏi họ người khác thêm **贵** ("您贵姓？"); nói họ mình thêm **免贵** hoặc nói thẳng ("我姓阮") — tuyệt đối không tự xưng "我贵姓"!',
        trap: '⚠️ Cấm nói "你贵姓" (lẫn 你 và 贵 — tự nhiên phải là "您贵姓") và cấm nói "不好意思" cho lỗi nặng (phải dùng "非常抱歉 / 真对不起")!',
        quickCheck: {
          q: 'Khi cần đi qua lối hẹp đông người trên tàu điện Bắc Kinh, bạn nói câu nào lịch sự nhất?',
          a: '劳驾，借过一下！ (láojià, jièguò yíxià!)',
          explain: 'Cụm cửa miệng chuẩn bản xứ cực lịch sự và ngắn gọn.'
        }
      },
      {
        id: 'zh_survival_study_abroad',
        title: '13.2 Sinh Tồn 5 Bối Cảnh Trung Quốc & Phỏng Vấn Học Bổng CSC / Du Học',
        level: 'HSK 2 → HSK 6',
        bilingualSummary:
          'ZH: 机场、餐饮、就医、校园与留学面试高频实用表达。 | VI: Trọn bộ mẫu câu sống còn khi đặt đồ ăn, đi khám bệnh, mua sắm và trả lời phỏng vấn học bổng Trung Quốc.',
        signalWords: ['扫码支付', '微信/支付宝', '不放辣', '挂号', '奖学金面试'],
        formulas: [
          'Nhà hàng / Quán ăn: 服务员，买单！(tính tiền) | 少放辣 / 不要香菜 (ít cay / không rau mùi) | 我可以扫码点餐吗？ (gọi món qua QR)',
          'Mua sắm / Mặc cả: 能便宜一点儿吗？ | 支持微信/支付宝吗？ (hỗ trợ WeChat/Alipay không?) | 打几折？ (giảm bao nhiêu %?)',
          'Bệnh viện: 挂号 (đăng ký khám) | 我发烧/肚子疼 (tôi sốt / đau bụng) | 这个药一天吃几次？',
          'Phỏng vấn học bổng (CSC / CIS): 我对中国文化与科技发展充满热情 | 贵校学术氛围浓厚，非常适合我的专业方向 | 毕业后我希望成为中越交流的桥梁。'
        ],
        details: [
          'Lưu ý văn hóa số Trung Quốc: Hầu hết cửa hàng dùng quét mã QR (**扫码支付**: WeChat Pay / Alipay) — thẻ quốc tế hoặc tiền mặt lẻ nên hỏi trước "可以付现金吗？".',
          'Câu chốt phỏng vấn du học ghi điểm tối đa: luôn gắn **专业目标 (mục tiêu ngành)** + **为什么选这所大学 (tại sao chọn trường này)** + **回国/未来规划 (đóng góp cầu nối Việt–Trung)**.'
        ],
        comparisonTable: {
          title: '5 câu sinh tồn đắt giá nhất khi sang Trung Quốc',
          headers: ['Tình huống', 'Câu tiếng Trung', 'Pinyin'],
          rows: [
            ['Sân bay/Ga tàu', '请问几号登机口 / 检票口？', 'Qǐngwèn jǐ hào dēngjīkǒu / jiǎnpiàokǒu?'],
            ['Nhà hàng', '请不要放辣，少放油。', 'Qǐng bú yào fàng là, shǎo fàng yóu.'],
            ['Giao hàng', '麻烦放门口/快递柜就行。', 'Máfan fàng ménkǒu / kuàidìguì jiù xíng.'],
            ['Bệnh viện', '医生，我嗓子疼，有点发烧。', 'Yīshēng, wǒ sǎngzi téng, yǒudiǎn fāshāo.'],
            ['Ngân hàng', '我想办一张借记卡。', 'Wǒ xiǎng bàn yì zhāng jièjìkǎ.']
          ]
        },
        examples: [
          { zh: '贵校在人工智能领域科研实力雄厚，因此我非常希望能在这里深造。', pinyin: 'Guìxiào zài réngōng zhìnéng lǐngyù kēyán shílì xiónghòu, yīncǐ wǒ fēicháng xīwàng néng zài zhèlǐ shēnzào.', vi: 'Mẫu câu phỏng vấn thạc sĩ / học bổng CSC cực kỳ chuyên nghiệp' },
          { zh: '服务员，麻烦买单，请问支持支付宝扫码吗？', pinyin: 'Fúwùyuán, máfan mǎidān, qǐngwèn zhīchí Zhīfùbǎo sǎomǎ ma?', vi: 'Mẫu câu thanh toán quét mã thực tế tại nhà hàng Trung Quốc' }
        ],
        memoryTip: '💡 Gọi tên trường mình nộp hồ sơ luôn dùng kính từ **贵校** (quý trường); gọi công ty đối tác dùng **贵公司**!',
        trap: '⚠️ Đừng nói "我可以买单吗" (nghe như xin phép trả tiền) — gọi tính tiền tự nhiên chỉ cần "服务员，买单！" hoặc "结账！".',
        quickCheck: {
          q: 'Bạn muốn gọi món không bỏ rau mùi và ít cay, nói sao tự nhiên nhất?',
          a: '不要香菜，微辣 / 少放辣。',
          explain: '微辣 (wēilà) = cay nhẹ vừa miệng, rất phổ biến ở Trung Quốc.'
        }
      }
    ]
  },
  {
    id: 'zh_writing_reading_strategy',
    order: 14,
    icon: '🏆',
    levelRange: 'HSK 3 → HSK 3.0 (7–9)',
    tier: 'master',
    title: 'Chiến Lược Đọc Hiểu, Viết Tóm Tắt (缩写) & Thi HSK 3.0 Đạt Điểm Cao',
    subtitle: 'HSK 3.0 CBT Exam Mastery: Reading, Summary Writing & HSKK Speaking Strategy',
    color: 'from-cyan-500 via-indigo-500 to-purple-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/45',
    summary:
      'Bí quyết chinh phục kỳ thi chuẩn HSK 2.0 & HSK 3.0 (CBT máy tính): kỹ thuật suy luận từ ghép Hán tự chưa từng học, phương pháp viết tóm tắt HSK 6 (1000 → 400 chữ) và chiến thuật phản xạ nói HSKK Cao cấp.',
    topics: [
      {
        id: 'zh_hsk_reading_writing_tips',
        title: '14.1 Kỹ Thuật Đọc Lướt Đoán Nghĩa & Viết Tóm Tắt HSK 6 (1000 → 400 chữ)',
        level: 'HSK 4 → HSK 3.0 (7–9)',
        bilingualSummary:
          'ZH: 汉语构词猜词法与HSK 6缩写（1000→400字）及HSK 3.0机考策略。 | VI: Đọc hiểu nhanh bằng tách ghép hình–nghĩa, tóm tắt HSK 6 giữ đúng trục nhân vật–sự kiện và quản lý thời gian thi CBT.',
        signalWords: ['构词猜词', 'HSK 6 缩写', '6 yếu tố (5W1H)', 'HSK 3.0 机考', 'HSKK'],
        formulas: [
          'Kỹ thuật đoán từ mới (构词法): Tách 2–4 chữ → nhận diện bộ thủ + nghĩa từng chữ Hán–Việt (ví dụ: 环保 = 环境 + 保护; 脱贫 = thoát nghèo; 减排 = giảm thải)',
          'HSK 6 Viết tóm tắt (10 phút đọc ghi nhớ + 35 phút viết ~400 chữ): BẮT BUỘC giữ đủ 6 yếu tố: Thời gian, Địa điểm, Nhân vật, Nguyên nhân, Diễn biến, Kết quả — viết **ngôi thứ 3**, **KHÔNG nêu ý kiến cá nhân**!',
          'Thứ tự làm bài Đọc HSK 5–6: Đọc câu hỏi + từ khóa TRƯỚC → Quét mắt đoạn văn khớp 唯一事实 (sự thật duy nhất) → Loại trừ đáp án tuyệt đối hóa (完全/绝对/都/一定)'
        ],
        details: [
          'Trong bài thi **HSK 6 缩写**: Tuyệt đối không chép nguyên văn câu dài lan man, hãy đặt tiêu đề ngắn gọn đúng nội dung gốc (gợi ý chiếm ~15% ấn tượng giám khảo!) và chuyển mọi lời thoại trực tiếp sang tường thuật gián tiếp!',
          'Với **HSK 3.0 CBT (Thi trên máy tính)**: Rèn gõ Pinyin tốc độ cao (nhận đúng chữ đồng âm: 在/再, 的/地/得, 做/作!) và luyện nhìn đoạn chữ Hán dài không Pinyin.',
          'Với **HSKK Trung/Cao cấp**: Khung trả lời 3 bước "Quan điểm → 2 lý do (首先/其次) → Ví dụ thực tế → Chốt ý (总之)" giúp không bao giờ bị bí câu giữa chừng.'
        ],
        comparisonTable: {
          title: 'Phân bổ mục tiêu HSK 3.0 (Bậc 1–9) & Thời lượng luyện',
          headers: ['Bậc HSK 3.0', 'Tương đương CEFR', 'Trọng tâm ôn luyện'],
          rows: [
            ['Bậc 1–3 (Sơ cấp)', 'A1 – B1', 'Pinyin biến điệu, 214 bộ thủ, trật tự câu, 的地得, 了着过'],
            ['Bậc 4–6 (Trung cấp)', 'B1 – C1', '7 bổ ngữ, 把/被, ly hợp, câu phức, 2000+ chữ viết'],
            ['Bậc 7–9 (Cao cấp)', 'C1 – C2', '书面语, hư từ cổ văn, 病句, thành ngữ, dịch & nghị luận']
          ]
        },
        examples: [
          { zh: '首先，每天坚持精听十五分钟；其次，结合例句记忆搭配；最后，用录音复述巩固。', pinyin: 'Shǒuxiān, měitiān jiānchí jīngtīng shíwǔ fēnzhōng; qícì, jiéhé lìjù jìyì dāpèi; zuìhòu, yòng lùyīn fùshù gǒnggù.', vi: 'Khung trả lời HSKK 3 bước mạch lạc rõ ràng' },
          { zh: '经过仔细核对原文，我抓住了人物与事件的核心脉络。', pinyin: 'Jīngguò zǐxì héduì yuánwén, wǒ zhuāzhùle rénwù yǔ shìjiàn de héxīn màiluò.', vi: 'Mấu chốt bài đọc hiểu & viết tóm tắt HSK 6: bám sát nhân vật và mạch sự kiện' }
        ],
        memoryTip: '💡 Đọc hiểu HSK thấy đáp án nào dùng **“唯一 / 绝对 / 根本没有 / 所有人都”** mà bài gốc không khẳng định tuyệt đối → **loại trước 90%**!',
        trap: '⚠️ Trong bài 缩写 HSK 6, cấm thêm đoạn bình luận "我从这个故事中学到了……" (viết ý kiến riêng bị trừ điểm thẳng tay vì sai thể loại tóm tắt!).',
        quickCheck: {
          q: 'Trong bài thi Viết tóm tắt HSK 6, quy tắc ngôi kể và bình luận cá nhân là gì?',
          a: 'Dùng ngôi thứ 3 khách quan, tuyệt đối KHÔNG thêm ý kiến hay bài học cá nhân.',
          explain: '缩写 yêu cầu cô đọng trung thực nội dung bài gốc từ ~1000 chữ xuống ~400 chữ.'
        }
      }
    ]
  }
];

export const CHINESE_CORE_RADICALS = [
  { rad: '亻', pinyin: 'rén', name: 'Nhân đứng', meaning: 'Con người, hành động người', chars: '你, 他, 们, 做, 休' },
  { rad: '女', pinyin: 'nǚ', name: 'Bộ Nữ', meaning: 'Phụ nữ, gia đình, nét đẹp', chars: '妈, 姐, 妹, 好, 姓' },
  { rad: '子', pinyin: 'zǐ', name: 'Bộ Tử', meaning: 'Trẻ em, con cái, học hỏi', chars: '学, 字, 孩, 孙, 季' },
  { rad: '口', pinyin: 'kǒu', name: 'Bộ Khẩu', meaning: 'Miệng, ăn uống, lời nói, tiếng động', chars: '吃, 喝, 叫, 听, 唱' },
  { rad: '讠', pinyin: 'yán', name: 'Ngôn (giản)', meaning: 'Lời nói, ngôn ngữ, thảo luận', chars: '说, 话, 语, 读, 请' },
  { rad: '氵', pinyin: 'shuǐ', name: 'Ba chấm thủy', meaning: 'Nước, chất lỏng, sông biển', chars: '河, 海, 洗, 游, 泪' },
  { rad: '冫', pinyin: 'bīng', name: 'Hai chấm băng', meaning: 'Băng tuyết, lạnh lẽo', chars: '冷, 冰, 凉, 冻, 准' },
  { rad: '火 / 灬', pinyin: 'huǒ', name: 'Bộ Hỏa', meaning: 'Lửa, nhiệt độ, nấu nướng', chars: '烧, 烤, 热, 照, 点' },
  { rad: '木', pinyin: 'mù', name: 'Bộ Mộc', meaning: 'Cây cối, gỗ, đồ gỗ', chars: '树, 林, 桌, 椅, 校' },
  { rad: '艹', pinyin: 'cǎo', name: 'Thảo đầu', meaning: 'Cỏ cây, hoa lá, rau quả', chars: '花, 草, 茶, 药, 菜' },
  { rad: '禾', pinyin: 'hé', name: 'Bộ Hòa', meaning: 'Lúa má, mùa màng, nông nghiệp', chars: '秋, 种, 税, 程, 科' },
  { rad: '土', pinyin: 'tǔ', name: 'Bộ Thổ', meaning: 'Đất đai, địa điểm, xây dựng', chars: '地, 城, 场, 坐, 坏' },
  { rad: '石', pinyin: 'shí', name: 'Bộ Thạch', meaning: 'Đá, khoáng chất, cứng rắn', chars: '码, 破, 碎, 硬, 研' },
  { rad: '山', pinyin: 'shān', name: 'Bộ Sơn', meaning: 'Núi non, đồi dốc', chars: '岛, 岸, 岁, 峰, 岩' },
  { rad: '扌', pinyin: 'shǒu', name: 'Tài gẩy (Tay)', meaning: 'Động tác bằng bàn tay', chars: '打, 拿, 推, 拉, 找' },
  { rad: '足 / ⻊', pinyin: 'zú', name: 'Bộ Túc', meaning: 'Bàn chân, chạy nhảy, đá', chars: '跑, 跳, 踢, 路, 跟' },
  { rad: '辶', pinyin: 'chuò', name: 'Quay bước (Xước)', meaning: 'Đi lại, đường xa, phương hướng', chars: '这, 远, 近, 送, 道' },
  { rad: '彳', pinyin: 'chì', name: 'Nhân kép (Xích)', meaning: 'Bước đi, đường phố, hành vi', chars: '行, 很, 得, 往, 律' },
  { rad: '心 / 忄', pinyin: 'xīn', name: 'Tâm đứng/nằm', meaning: 'Tâm trạng, tình cảm, suy nghĩ', chars: '想, 思, 忙, 快, 怕' },
  { rad: '日', pinyin: 'rì', name: 'Bộ Nhật', meaning: 'Mặt trời, ngày, thời gian, ánh sáng', chars: '明, 早, 晴, 晚, 时' },
  { rad: '月', pinyin: 'yuè', name: 'Bộ Nguyệt / Nhục', meaning: 'Trăng, tháng; hoặc thịt/cơ thể', chars: '期, 胖, 腿, 脸, 脑' },
  { rad: '钅', pinyin: 'jīn', name: 'Kim (giản)', meaning: 'Kim loại, tiền bạc, công cụ', chars: '钱, 铁, 银, 钟, 错' },
  { rad: '贝', pinyin: 'bèi', name: 'Bộ Bối', meaning: 'Vỏ sò, tiền tài, giá trị', chars: '贵, 买, 卖, 费, 财' },
  { rad: '饣', pinyin: 'shí', name: 'Thực (giản)', meaning: 'Thức ăn, ăn uống, đói no', chars: '饭, 饿, 饱, 饮, 饺' },
  { rad: '宀', pinyin: 'mián', name: 'Miên (Mái nhà)', meaning: 'Nhà cửa, che chở, an toàn', chars: '家, 安, 室, 客, 完' },
  { rad: '广', pinyin: 'guǎng', name: 'Bộ Nghiễm', meaning: 'Mái che rộng, cửa hàng, kho bãi', chars: '店, 床, 应, 庭, 府' },
  { rad: '门', pinyin: 'mén', name: 'Bộ Môn', meaning: 'Cửa, không gian đóng mở', chars: '问, 间, 开, 关, 闻' },
  { rad: '囗', pinyin: 'wéi', name: 'Bộ Vi (bao quanh)', meaning: 'Vây kín, quốc gia, khu vườn', chars: '国, 园, 回, 图, 团' },
  { rad: '目', pinyin: 'mù', name: 'Bộ Mục', meaning: 'Đôi mắt, nhìn ngắm', chars: '看, 眼, 睡, 眉, 睛' },
  { rad: '耳', pinyin: 'ěr', name: 'Bộ Nhĩ', meaning: 'Cái tai, nghe ngóng', chars: '听, 闻, 职, 聊, 聪' },
  { rad: '页', pinyin: 'yè', name: 'Bộ Hiệt (đầu/trang)', meaning: 'Cái đầu, khuôn mặt, trang giấy', chars: '头, 题, 领, 顺, 颜' },
  { rad: '疒', pinyin: 'nè', name: 'Nạch (Bệnh)', meaning: 'Bệnh tật, đau ốm', chars: '病, 疼, 痛, 瘦, 症' },
  { rad: '雨', pinyin: 'yǔ', name: 'Bộ Vũ', meaning: 'Mưa, hiện tượng thời tiết', chars: '雪, 雷, 云, 雾, 零' },
  { rad: '风', pinyin: 'fēng', name: 'Bộ Phong', meaning: 'Gió, khí hậu, phong thái', chars: '刮, 飘, 飒, 飓' },
  { rad: '犭', pinyin: 'quǎn', name: 'Khuyển (Thú)', meaning: 'Loài thú 4 chân', chars: '狗, 猫, 猪, 猴, 狮' },
  { rad: '虫', pinyin: 'chóng', name: 'Bộ Trùng', meaning: 'Côn trùng, sâu bọ, bò sát', chars: '蚂蚁, 蝴蝶, 蜜蜂, 蛇' },
  { rad: '鸟', pinyin: 'niǎo', name: 'Bộ Điểu', meaning: 'Loài chim, gia cầm có cánh', chars: '鸡, 鸭, 鹅, 鹰, 鸽' },
  { rad: '鱼', pinyin: 'yú', name: 'Bộ Ngư', meaning: 'Loài cá, thủy sinh', chars: '鲜, 鲤, 鲸, 鲨' },
  { rad: '马', pinyin: 'mǎ', name: 'Bộ Mã', meaning: 'Ngựa, cưỡi, tốc độ', chars: '骑, 验, 驾, 驶, 骗' },
  { rad: '车', pinyin: 'chē', name: 'Bộ Xa', meaning: 'Xe cộ, phương tiện lăn bánh', chars: '轮, 轻, 较, 输, 转' },
  { rad: '舟', pinyin: 'zhōu', name: 'Bộ Chu', meaning: 'Thuyền, hàng hải, vận chuyển', chars: '船, 航, 舰, 般' },
  { rad: '纟', pinyin: 'sī', name: 'Mịch (Tơ sợi)', meaning: 'Sợi tơ, vải vóc, kết nối, màu sắc', chars: '红, 绿, 纸, 练, 结' },
  { rad: '衤', pinyin: 'yī', name: 'Bộ Y (áo)', meaning: 'Quần áo, may mặc', chars: '衬衫, 裙, 裤, 袜, 被' },
  { rad: '巾', pinyin: 'jīn', name: 'Bộ Cân (khăn)', meaning: 'Khăn, vải, cờ, mũ', chars: '市, 布, 师, 帮, 帽' },
  { rad: '竹 / ⺮', pinyin: 'zhú', name: 'Trúc đầu', meaning: 'Tre nứa, bút giấy, dụng cụ', chars: '笔, 笑, 筷, 答, 简' },
  { rad: '力', pinyin: 'lì', name: 'Bộ Lực', meaning: 'Sức lực, nỗ lực, công việc', chars: '动, 助, 加, 办, 努' },
  { rad: '刂', pinyin: 'dāo', name: 'Đao đứng (dao)', meaning: 'Dao kéo, cắt gọt, phân chia', chars: '别, 到, 利, 划, 剧' },
  { rad: '阝', pinyin: 'fù / yì', name: 'Ấp / Phụ', meaning: 'Trái: gò đồi (院, 队); Phải: vùng đất/thành phố (都, 邮, 邻)', chars: '院, 队, 阳, 都, 邻' },
  { rad: '攵', pinyin: 'pū', name: 'Phộc (gõ nhẹ)', meaning: 'Hành động tay, giáo dục, biến đổi', chars: '教, 改, 放, 政, 敏' },
  { rad: '王', pinyin: 'yù / wáng', name: 'Ngọc / Vương', meaning: 'Đá quý, châu báu, hiện đại/tròn', chars: '玩, 球, 现, 班, 环' }
];

export const CHINESE_CHENGYU_LIST = [
  // Học tập & Nghị lực
  { id: 'cy1', zh: '一举两得', pinyin: 'yì jǔ liǎng dé', hv: 'Nhất cử lưỡng đắc', level: 'HSK 4', polarity: 'positive', meaning: 'Một công đôi việc, làm 1 được 2', exampleZh: '边跑步边听播客，真是一举两得。', exampleVi: 'Vừa chạy bộ vừa nghe podcast, đúng là một công đôi việc.' },
  { id: 'cy2', zh: '半途而废', pinyin: 'bàn tú ér fèi', hv: 'Bán đồ nhi phế', level: 'HSK 4', polarity: 'cautionary', meaning: 'Bỏ dở giữa chừng', exampleZh: '学语言最怕半途而废。', exampleVi: 'Học ngoại ngữ sợ nhất bỏ dở giữa chừng.' },
  { id: 'cy3', zh: '坚持不懈', pinyin: 'jiān chí bú xiè', hv: 'Kiên trì bất giải', level: 'HSK 5', polarity: 'positive', meaning: 'Kiên trì bền bỉ không ngừng nghỉ', exampleZh: '她坚持不懈地练习了三年。', exampleVi: 'Cô ấy kiên trì luyện tập suốt 3 năm.' },
  { id: 'cy4', zh: '循序渐进', pinyin: 'xún xù jiàn jìn', hv: 'Tuần tự tiệm tiến', level: 'HSK 5', polarity: 'positive', meaning: 'Làm theo trình tự từ dễ đến khó', exampleZh: '掌握语法要循序渐进，切忌急躁。', exampleVi: 'Nắm vững ngữ pháp phải tuần tự từ dễ đến khó.' },
  { id: 'cy5', zh: '举一反三', pinyin: 'jǔ yī fǎn sān', hv: 'Cử nhất phản tam', level: 'HSK 5', polarity: 'positive', meaning: 'Học một biết mười, suy rộng từ 1 ví dụ', exampleZh: '掌握了词根就能举一反三。', exampleVi: 'Nắm được gốc từ là có thể học 1 biết 10.' },
  { id: 'cy6', zh: '温故知新', pinyin: 'wēn gù zhī xīn', hv: 'Ôn cố tri tân', level: 'HSK 5', polarity: 'positive', meaning: 'Ôn lại cái cũ để hiểu sâu cái mới', exampleZh: '孔子教导我们要温故知新。', exampleVi: 'Khổng Tử dạy ta phải ôn cũ biết mới.' },
  { id: 'cy7', zh: '学以致用', pinyin: 'xué yǐ zhì yòng', hv: 'Học dĩ trí dụng', level: 'HSK 5', polarity: 'positive', meaning: 'Học đi đôi với hành, ứng dụng thực tế', exampleZh: '只有学以致用，知识才有生命力。', exampleVi: 'Chỉ có áp dụng thực tế, tri thức mới có sức sống.' },
  { id: 'cy8', zh: '持之以恒', pinyin: 'chí zhī yǐ héng', hv: 'Trì chi dĩ hằng', level: 'HSK 5', polarity: 'positive', meaning: 'Bền bỉ theo đuổi lâu dài', exampleZh: '背单词贵在持之以恒。', exampleVi: 'Học từ vựng quý ở sự bền bỉ hằng ngày.' },
  { id: 'cy9', zh: '滴水穿石', pinyin: 'dī shuǐ chuān shí', hv: 'Tích thủy xuyên thạch', level: 'HSK 5', polarity: 'positive', meaning: 'Nước chảy đá mòn', exampleZh: '每天进步一点点，终能滴水穿石。', exampleVi: 'Mỗi ngày tiến 1 chút rồi sẽ nước chảy đá mòn.' },
  { id: 'cy10', zh: '铁杵成针', pinyin: 'tiě chǔ chéng zhēn', hv: 'Thiết chử thành châm', level: 'HSK 6', polarity: 'positive', meaning: 'Có công mài sắt có ngày nên kim', exampleZh: '只要有铁杵成针的毅力，定能成功。', exampleVi: 'Chỉ cần có nghị lực mài sắt nên kim thì nhất định thành công.' },
  { id: 'cy11', zh: '事半功倍', pinyin: 'shì bàn gōng bèi', hv: 'Sự bán công bội', level: 'HSK 5', polarity: 'positive', meaning: 'Làm ít công mà hiệu quả gấp đôi', exampleZh: '用科学方法复习能事半功倍。', exampleVi: 'Ôn tập đúng phương pháp sẽ tốn nửa công được gấp đôi.' },
  { id: 'cy12', zh: '事倍功半', pinyin: 'shì bèi gōng bàn', hv: 'Sự bội công bán', level: 'HSK 6', polarity: 'cautionary', meaning: 'Tốn gấp đôi công mà hiệu quả chỉ một nửa', exampleZh: '死记硬背往往事倍功半。', exampleVi: 'Học vẹt thường tốn công mà kết quả kém.' },

  // Bài học cuộc sống (Ngụ ngôn)
  { id: 'cy13', zh: '画蛇添足', pinyin: 'huà shé tiān zú', hv: 'Họa xà thiêm túc', level: 'HSK 5', polarity: 'cautionary', meaning: 'Vẽ rắn thêm chân (làm thừa hóa hỏng)', exampleZh: '文章已经很完整，别再画蛇添足了。', exampleVi: 'Bài viết đã trọn vẹn, đừng vẽ rắn thêm chân.' },
  { id: 'cy14', zh: '守株待兔', pinyin: 'shǒu zhū dài tù', hv: 'Thủ chu đãi thố', level: 'HSK 5', polarity: 'cautionary', meaning: 'Ôm cây đợi thỏ (thụ động chờ may)', exampleZh: '机会需要争取，不能守株待兔。', exampleVi: 'Cơ hội phải tự giành lấy, đừng ôm cây đợi thỏ.' },
  { id: 'cy15', zh: '亡羊补牢', pinyin: 'wáng yáng bǔ láo', hv: 'Vong dương bổ lao', level: 'HSK 5', polarity: 'positive', meaning: 'Mất bò mới lo làm chuồng (sửa sai kịp lúc)', exampleZh: '现在发现问题，亡羊补牢还不晚。', exampleVi: 'Phát hiện lỗi lúc này, sửa sai vẫn chưa muộn.' },
  { id: 'cy16', zh: '井底之蛙', pinyin: 'jǐng dǐ zhī wā', hv: 'Tỉnh để chi oa', level: 'HSK 5', polarity: 'cautionary', meaning: 'Ếch ngồi đáy giếng (tầm nhìn hạn hẹp)', exampleZh: '多读书能避免成为井底之蛙。', exampleVi: 'Đọc nhiều sách giúp tránh thành ếch ngồi đáy giếng.' },
  { id: 'cy17', zh: '拔苗助长', pinyin: 'bá miáo zhù zhǎng', hv: 'Bạt miêu trợ trưởng', level: 'HSK 6', polarity: 'cautionary', meaning: 'Nhổ mạ cho nhanh lớn (nóng vội phản tác dụng)', exampleZh: '给孩子太多压力无异于拔苗助长。', exampleVi: 'Gây áp lực quá mức cho trẻ chẳng khác nào nhổ mạ.' },
  { id: 'cy18', zh: '刻舟求剑', pinyin: 'kè zhōu qiú jiàn', hv: 'Khắc chu cầu kiếm', level: 'HSK 6', polarity: 'cautionary', meaning: 'Khắc thuyền tìm kiếm (máy móc không linh hoạt)', exampleZh: '时代变了，切不可刻舟求剑。', exampleVi: 'Thời đại đã đổi, tuyệt đối không máy móc bảo thủ.' },
  { id: 'cy19', zh: '塞翁失马', pinyin: 'sài wēng shī mǎ', hv: 'Tái ông thất mã', level: 'HSK 6', polarity: 'positive', meaning: 'Trong cái rủi có cái may', exampleZh: '塞翁失马，焉知非福？', exampleVi: 'Mất ngựa biết đâu lại là phúc?' },
  { id: 'cy20', zh: '掩耳盗铃', pinyin: 'yǎn ěr dào líng', hv: 'Yểm nhĩ đạo linh', level: 'HSK 6', polarity: 'cautionary', meaning: 'Bịt tai trộm chuông (tự lừa dối mình)', exampleZh: '忽视错误只是掩耳盗铃罢了。', exampleVi: 'Phớt lờ lỗi sai chỉ là tự bịt tai trộm chuông.' },
  { id: 'cy21', zh: '对牛弹琴', pinyin: 'duì niú tán qín', hv: 'Đối ngưu đàn cầm', level: 'HSK 5', polarity: 'cautionary', meaning: 'Đàn gảy tai trâu (nói với người không hiểu)', exampleZh: '跟不懂行的人讲细节，就像对牛弹琴。', exampleVi: 'Nói chi tiết chuyên sâu với người ngoài ngành như đàn gảy tai trâu.' },
  { id: 'cy22', zh: '纸上谈兵', pinyin: 'zhǐ shàng tán bīng', hv: 'Chỉ thượng đàm binh', level: 'HSK 6', polarity: 'cautionary', meaning: 'Bàn việc binh trên giấy (lý thuyết suông)', exampleZh: '没有实践，一切计划都只是纸上谈兵。', exampleVi: 'Không thực hành thì mọi kế hoạch chỉ là lý thuyết suông.' },
  { id: 'cy23', zh: '画龙点睛', pinyin: 'huà lóng diǎn jīng', hv: 'Họa long điểm tinh', level: 'HSK 6', polarity: 'positive', meaning: 'Vẽ rồng điểm mắt (thêm nét đắt giá)', exampleZh: '最后这句话真是画龙点睛之笔！', exampleVi: 'Câu chốt cuối cùng đúng là nét điểm mắt rồng!' },
  { id: 'cy24', zh: '自相矛盾', pinyin: 'zì xiāng máo dùn', hv: 'Tự tương mâu thuẫn', level: 'HSK 5', polarity: 'cautionary', meaning: 'Tự mâu thuẫn với chính mình', exampleZh: '他前后的说法自相矛盾。', exampleVi: 'Lời nói trước sau của anh ấy tự mâu thuẫn.' },

  // Thành công, phẩm chất & nghị luận HSK 6–9
  { id: 'cy25', zh: '水落石出', pinyin: 'shuǐ luò shí chū', hv: 'Thủy lạc thạch xuất', level: 'HSK 6', polarity: 'neutral', meaning: 'Nước rút đá lộ (chân tướng sáng tỏ)', exampleZh: '经过调查，真相终于水落石出。', exampleVi: 'Sau điều tra, chân tướng cuối cùng sáng tỏ.' },
  { id: 'cy26', zh: '雪中送炭', pinyin: 'xuě zhōng sòng tàn', hv: 'Tuyết trung tống thán', level: 'HSK 5', polarity: 'positive', meaning: 'Giúp đỡ đúng lúc khốn khó nhất', exampleZh: '你这次帮忙真是雪中送炭！', exampleVi: 'Sự giúp đỡ của bạn đúng là tiếp than trong tuyết!' },
  { id: 'cy27', zh: '锦上添花', pinyin: 'jǐn shàng tiān huā', hv: 'Cẩm thượng thiêm hoa', level: 'HSK 6', polarity: 'positive', meaning: 'Đã tốt lại càng đẹp rực rỡ hơn', exampleZh: '流畅的语音为你的演讲锦上添花。', exampleVi: 'Giọng đọc mượt mà giúp bài diễn thuyết càng thêm rực rỡ.' },
  { id: 'cy28', zh: '实事求是', pinyin: 'shí shì qiú shì', hv: 'Thực sự cầu thị', level: 'HSK 5', polarity: 'positive', meaning: 'Tôn trọng sự thật khách quan', exampleZh: '做科研必须实事求是。', exampleVi: 'Làm nghiên cứu khoa học phải thực sự cầu thị.' },
  { id: 'cy29', zh: '脱颖而出', pinyin: 'tuō yǐng ér chū', hv: 'Thoát dĩnh nhi xuất', level: 'HSK 6', polarity: 'positive', meaning: 'Tài năng nổi bật vượt trội hẳn lên', exampleZh: '她在百名选手中脱颖而出。', exampleVi: 'Cô ấy nổi bật vượt trội giữa hàng trăm thí sinh.' },
  { id: 'cy30', zh: '潜移默化', pinyin: 'qián yí mò huà', hv: 'Tiềm di mặc hóa', level: 'HSK 6', polarity: 'positive', meaning: 'Ảnh hưởng âm thầm nhưng sâu sắc', exampleZh: '良好环境对孩子有潜移默化的作用。', exampleVi: 'Môi trường tốt tác động âm thầm nhưng sâu sắc tới trẻ.' },
  { id: 'cy31', zh: '不可思议', pinyin: 'bù kě sī yì', hv: 'Bất khả tư nghị', level: 'HSK 5', polarity: 'neutral', meaning: 'Không thể tưởng tượng nổi, kỳ diệu', exampleZh: '人工智能的进步简直不可思议。', exampleVi: 'Bước tiến của AI thật không thể tin nổi.' },
  { id: 'cy32', zh: '名列前茅', pinyin: 'míng liè qián máo', hv: 'Danh liệt tiền mao', level: 'HSK 5', polarity: 'positive', meaning: 'Xếp hạng trong top đầu xuất sắc', exampleZh: '他的成绩一直在全年级名列前茅。', exampleVi: 'Điểm số cậu ấy luôn thuộc top đầu khối.' },
  { id: 'cy33', zh: '全力以赴', pinyin: 'quán lì yǐ fù', hv: 'Toàn lực dĩ phó', level: 'HSK 5', polarity: 'positive', meaning: 'Dốc hết toàn bộ sức lực để làm', exampleZh: '既然选择了，就要全力以赴。', exampleVi: 'Đã lựa chọn rồi thì phải dốc hết toàn lực.' },
  { id: 'cy34', zh: '异口同声', pinyin: 'yì kǒu tóng shēng', hv: 'Dị khẩu đồng thanh', level: 'HSK 5', polarity: 'neutral', meaning: 'Mọi người đồng thanh nói cùng 1 ý', exampleZh: '大家异口同声地称赞这个设计。', exampleVi: 'Mọi người đồng thanh khen ngợi thiết kế này.' },
  { id: 'cy35', zh: '一目了然', pinyin: 'yí mù liǎo rán', hv: 'Nhất mục liễu nhiên', level: 'HSK 5', polarity: 'positive', meaning: 'Liếc mắt một cái hiểu ngay rõ ràng', exampleZh: '这张对比表让人一目了然。', exampleVi: 'Bảng đối chiếu này nhìn qua hiểu ngay rõ ràng.' },
  { id: 'cy36', zh: '得天独厚', pinyin: 'dé tiān dú hòu', hv: 'Đắc thiên độc hậu', level: 'HSK 6', polarity: 'positive', meaning: 'Được thiên nhiên / hoàn cảnh ưu ái đặc biệt', exampleZh: '这里拥有得天独厚的旅游资源。', exampleVi: 'Nơi đây sở hữu tài nguyên du lịch trời ban ưu ái.' },
  { id: 'cy37', zh: '精益求精', pinyin: 'jīng yì qiú jīng', hv: 'Tinh ích cầu tinh', level: 'HSK 6', polarity: 'positive', meaning: 'Đã giỏi còn muốn hoàn mỹ hơn nữa', exampleZh: '工匠精神的核心就是精益求精。', exampleVi: 'Cốt lõi của tinh thần nghệ nhân là không ngừng hoàn thiện.' },
  { id: 'cy38', zh: '百闻不如一见', pinyin: 'bǎi wén bù rú yí jiàn', hv: 'Bách văn bất như nhất kiến', level: 'HSK 4', polarity: 'positive', meaning: 'Trăm nghe không bằng một thấy', exampleZh: '长城真是百闻不如一见！', exampleVi: 'Vạn Lý Trường Thành đúng là trăm nghe không bằng một thấy!' },
  { id: 'cy39', zh: '饮水思源', pinyin: 'yǐn shuǐ sī yuán', hv: 'Ẩm thủy tư nguyên', level: 'HSK 6', polarity: 'positive', meaning: 'Uống nước nhớ nguồn', exampleZh: '无论走多远，都要饮水思源。', exampleVi: 'Dù đi xa đến đâu cũng phải uống nước nhớ nguồn.' },
  { id: 'cy40', zh: '马到成功', pinyin: 'mǎ dào chéng gōng', hv: 'Mã đáo thành công', level: 'HSK 4', polarity: 'positive', meaning: 'Vừa ra quân đã thắng lợi ngay', exampleZh: '祝你面试顺利，马到成功！', exampleVi: 'Chúc bạn phỏng vấn suôn sẻ, mã đáo thành công!' },
  { id: 'cy41', zh: '胸有成竹', pinyin: 'xiōng yǒu chéng zhú', hv: 'Hung hữu thành trúc', level: 'HSK 6', polarity: 'positive', meaning: 'Đã tính sẵn kế hoạch nắm chắc phần thắng', exampleZh: '他上台前早已胸有成竹。', exampleVi: 'Trước khi lên sân khấu anh ấy đã vô cùng tự tin.' },
  { id: 'cy42', zh: '相辅相成', pinyin: 'xiāng fǔ xiāng chéng', hv: 'Tương phụ tương thành', level: 'HSK 6', polarity: 'positive', meaning: 'Bổ trợ và thúc đẩy lẫn nhau', exampleZh: '输入和输出在语言学习中相辅相成。', exampleVi: 'Nạp vào và nói ra bổ trợ lẫn nhau trong học ngoại ngữ.' },
  { id: 'cy43', zh: '与时俱进', pinyin: 'yǔ shí jù jìn', hv: 'Dữ thời câu tiến', level: 'HSK 6', polarity: 'positive', meaning: 'Tiến bộ đổi mới cùng thời đại', exampleZh: '教育理念应当与时俱进。', exampleVi: 'Quan điểm giáo dục cần đổi mới theo thời đại.' },
  { id: 'cy44', zh: '众所周知', pinyin: 'zhòng suǒ zhōu zhī', hv: 'Chúng sở chu tri', level: 'HSK 5', polarity: 'neutral', meaning: 'Ai nấy đều biết rõ', exampleZh: '众所周知，睡眠对记忆至关重要。', exampleVi: 'Ai cũng biết giấc ngủ cực kỳ quan trọng với trí nhớ.' },
  { id: 'cy45', zh: '不言而喻', pinyin: 'bù yán ér yù', hv: 'Bất ngôn nhi dụ', level: 'HSK 6', polarity: 'neutral', meaning: 'Không cần nói cũng tự hiểu rõ', exampleZh: '基础语法的重要性不言而喻。', exampleVi: 'Tầm quan trọng của ngữ pháp gốc khỏi cần nói cũng rõ.' },
  { id: 'cy46', zh: '归根结底', pinyin: 'guī gēn jié dǐ', hv: 'Quy căn kết để', level: 'HSK 6', polarity: 'neutral', meaning: 'Quy về tận gốc rễ / nói cho cùng', exampleZh: '归根结底，习惯决定效率。', exampleVi: 'Nói cho cùng, thói quen quyết định hiệu suất.' },
  { id: 'cy47', zh: '急功近利', pinyin: 'jí gōng jìn lì', hv: 'Cấp công cận lợi', level: 'HSK 6', polarity: 'cautionary', meaning: 'Ham kết quả nhanh, lợi nhỏ trước mắt', exampleZh: '学语言最忌讳急功近利。', exampleVi: 'Học ngoại ngữ kỵ nhất nóng vội muốn giỏi ngay.' },
  { id: 'cy48', zh: '得不偿失', pinyin: 'dé bù cháng shī', hv: 'Đắc bất thường thất', level: 'HSK 6', polarity: 'cautionary', meaning: 'Được không bù nổi mất', exampleZh: '为了熬夜玩游戏牺牲健康，实在得不偿失。', exampleVi: 'Thức khuya chơi game đánh đổi sức khỏe thật không đáng.' },
  { id: 'cy49', zh: '专心致志', pinyin: 'zhuān xīn zhì zhì', hv: 'Chuyên tâm trí chí', level: 'HSK 4', polarity: 'positive', meaning: 'Toàn tâm toàn ý tập trung cao độ', exampleZh: '他专心致志地练习毛笔字。', exampleVi: 'Cậu ấy chăm chú tập viết thư pháp.' },
  { id: 'cy50', zh: '一丝不苟', pinyin: 'yì sī bù gǒu', hv: 'Nhất ti bất cẩu', level: 'HSK 6', polarity: 'positive', meaning: 'Tỉ mỉ kỹ lưỡng từng chi tiết nhỏ', exampleZh: '她校对教材时一丝不苟。', exampleVi: 'Cô ấy soát lại giáo trình tỉ mỉ đến từng chi tiết.' },
  { id: 'cy51', zh: '鹤立鸡群', pinyin: 'hè lì jī qún', hv: 'Hạc lập kê quần', level: 'HSK 6', polarity: 'positive', meaning: 'Hạc đứng giữa bầy gà (nổi trội khác biệt)', exampleZh: '他在辩论赛上表现得鹤立鸡群。', exampleVi: 'Anh ấy nổi bật vượt trội trong cuộc thi tranh biện.' },
  { id: 'cy52', zh: '全神贯注', pinyin: 'quán shén guàn zhù', hv: 'Toàn thần quán chú', level: 'HSK 5', polarity: 'positive', meaning: 'Tập trung hoàn toàn tinh thần', exampleZh: '考场里同学们都在全神贯注地答题。', exampleVi: 'Cả phòng thi đều tập trung cao độ làm bài.' },
  { id: 'cy53', zh: '显而易见', pinyin: 'xiǎn ér yì jiàn', hv: 'Hiển nhi dịch kiến', level: 'HSK 5', polarity: 'neutral', meaning: 'Rõ ràng rành mạch như ban ngày', exampleZh: '坚持跟读的效果显而易见。', exampleVi: 'Hiệu quả của việc luyện nhại theo thấy rõ rành rành.' },
  { id: 'cy54', zh: '无微不至', pinyin: 'wú wēi bù zhì', hv: 'Vô vi bất chí', level: 'HSK 6', polarity: 'positive', meaning: 'Chăm sóc chu đáo tới từng điều nhỏ nhất', exampleZh: '父母的关怀无微不至。', exampleVi: 'Sự chăm lo của cha mẹ chu đáo từng li từng tí.' },
  { id: 'cy55', zh: '名副其实', pinyin: 'míng fù qí shí', hv: 'Danh phó kỳ thực', level: 'HSK 6', polarity: 'positive', meaning: 'Danh xứng với thực, đúng như tiếng đồn', exampleZh: '这座图书馆真是一座名副其实的知识宝库。', exampleVi: 'Thư viện này đúng là kho tàng tri thức danh xứng với thực.' },
  { id: 'cy56', zh: '一帆风顺', pinyin: 'yì fān fēng shùn', hv: 'Nhất phàm phong thuận', level: 'HSK 4', polarity: 'positive', meaning: 'Thuận buồm xuôi gió', exampleZh: '祝你留学生活一帆风顺！', exampleVi: 'Chúc cuộc sống du học của bạn thuận buồm xuôi gió!' },
  { id: 'cy57', zh: '举足轻重', pinyin: 'jǔ zú qīng zhòng', hv: 'Cử túc khinh trọng', level: 'HSK 6', polarity: 'neutral', meaning: 'Có vị thế then chốt, ảnh hưởng rất lớn', exampleZh: '词汇量在阅读中起着举足轻重的作用。', exampleVi: 'Vốn từ vựng đóng vai trò then chốt trong đọc hiểu.' },
  { id: 'cy58', zh: '行之有效', pinyin: 'xíng zhī yǒu xiào', hv: 'Hành chi hữu hiệu', level: 'HSK 6', polarity: 'positive', meaning: 'Thực thi có hiệu quả rõ rệt', exampleZh: '间隔重复是行之有效的记忆法。', exampleVi: 'Lặp lại ngắt quãng là phương pháp ghi nhớ cực hiệu quả.' },
  { id: 'cy59', zh: '统筹兼顾', pinyin: 'tǒng chóu jiān gù', hv: 'Thống trù kiêm cố', level: 'HSK 7–9', polarity: 'positive', meaning: 'Sắp xếp tổng thể, cân đối chu toàn mọi mặt', exampleZh: '学习与休息需要统筹兼顾。', exampleVi: 'Học tập và nghỉ ngơi cần được cân đối chu toàn.' },
  { id: 'cy60', zh: '锲而不舍', pinyin: 'qiè ér bù shě', hv: 'Khiết nhi bất xá', level: 'HSK 7–9', polarity: 'positive', meaning: 'Chạm khắc bền bỉ không bỏ cuộc', exampleZh: '唯有锲而不舍，方能登顶高峰。', exampleVi: 'Chỉ có bền bỉ không ngừng mới chạm tới đỉnh cao.' }
];

export const CHINESE_THEORY_QUIZ_BANK = [
  { id: 'zq1', level: 'HSK 1', domainId: 'zh_pinyin_tones', question: 'Cách đọc biến điệu đúng của cụm "我不去买水果" là gì?', options: ['Wǒ bù qù mǎi shuǐguǒ', 'Wǒ bú qù mái shuíguǒ', 'Wó bú qù mǎi shuǐguǒ', 'Wǒ bú qù mǎi shuíguǒ'], answer: 'Wǒ bú qù mái shuíguǒ', explain: '不 đứng trước Thanh 4 (qù) đổi thành bú (T2); 3 thanh 3 liền nhau (mǎi shuǐ guǒ) biến thành mái shuí guǒ (2+2+3).' },
  { id: 'zq2', level: 'HSK 1', domainId: 'zh_pinyin_tones', question: 'Từ nào sau đây giữ NGUYÊN dấu hai chấm "ü" khi viết Pinyin?', options: ['qù (去)', 'xué (学)', 'lǜ (绿)', 'yuè (月)'], answer: 'lǜ (绿)', explain: 'Sau j, q, x, y luôn bỏ hai chấm ü (nhưng vẫn đọc /ü/); riêng sau n và l bắt buộc giữ hai chấm (nü, lü).' },
  { id: 'zq3', level: 'HSK 2', domainId: 'zh_pinyin_tones', question: 'Biến điệu đúng của "一定要去" và "一直坚持" là:', options: ['yīdìng / yīzhí', 'yídìng / yìzhí', 'yìdìng / yízhí', 'yídìng / yízhí'], answer: 'yídìng / yìzhí', explain: 'dìng là T4 → yí (T2); zhí là T2 → yì (T4).' },
  { id: 'zq4', level: 'HSK 2', domainId: 'zh_characters_radicals', question: 'Chữ nào sau đây tuân thủ quy tắc "viết phần trong TRƯỚC, bộ ngoài sau cùng"?', options: ['国 (guó)', '这 (zhè)', '你 (nǐ)', '明 (míng)'], answer: '这 (zhè)', explain: 'Bộ quay bước 辶 (这, 送, 远, 道) luôn viết SAU CÙNG sau khi hoàn tất phần bên trong.' },
  { id: 'zq5', level: 'HSK 3', domainId: 'zh_characters_radicals', question: 'Đọc đúng âm đa âm của "出差 (đi công tác)" và "便宜 (giá rẻ)":', options: ['chūchà / biànyí', 'chūchāi / piányi', 'chūchā / biànyi', 'chūchāi / biànyí'], answer: 'chūchāi / piányi', explain: '出差 = chūchāi (sai phái đi công tác); 便宜 = piányi (rẻ).' },
  { id: 'zq6', level: 'HSK 2', domainId: 'zh_sentence_order', question: 'Chọn câu có trật tự từ TIẾNG TRUNG CHUẨN NHẤT cho nghĩa "Hôm nay tôi ăn cơm ở trường":', options: ['我吃午饭在学校今天。', '今天我在学校吃午饭。', '我在学校吃午饭今天。', '今天我吃午饭在学校。'], answer: '今天我在学校吃午饭。', explain: '[Thời gian 今天] + S (我) + [Địa điểm 在学校] + V+O (吃午饭).' },
  { id: 'zq7', level: 'HSK 3', domainId: 'zh_sentence_order', question: 'Từ "打八折 (dǎ bā zhé)" trong cửa hàng Trung Quốc có nghĩa là gì?', options: ['Giảm giá 80%', 'Giảm giá 20% (trả 80% giá gốc)', 'Tăng giá 8%', 'Mua 8 tặng 1'], answer: 'Giảm giá 20% (trả 80% giá gốc)', explain: '打八折 = tính 8/10 giá gốc (tức giảm 20%).' },
  { id: 'zq8', level: 'HSK 2', domainId: 'zh_sentence_order', question: 'Điền đúng: "明天晚上你想吃中餐___吃西餐？"', options: ['或者', '还是', '可是', '然后'], answer: '还是', explain: 'Câu hỏi lựa chọn bắt buộc dùng 还是 (或者 chỉ dùng trong câu khẳng định).' },
  { id: 'zq9', level: 'HSK 3', domainId: 'zh_particles_de_aspect', question: 'Điền đúng 3 chữ "de": "她高兴___唱着一首好听___歌，唱___真棒！"', options: ['的 · 地 · 得', '地 · 的 · 得', '得 · 的 · 地', '地 · 得 · 的'], answer: '地 · 的 · 得', explain: '高兴地唱 (trạng+V); 好听的歌 (định+N); 唱得真棒 (V+得+bổ ngữ).' },
  { id: 'zq10', level: 'HSK 3', domainId: 'zh_particles_de_aspect', question: 'Chọn câu phủ định quá khứ ĐÚNG:', options: ['昨天我没去了图书馆。', '昨天我没去图书馆。', '昨天我不去图书馆了。', '昨天我没去过图书馆了。'], answer: '昨天我没去图书馆。', explain: 'Đã dùng 没 thì phải BỎ 了! (Không nói 没去了).' },
  { id: 'zq11', level: 'HSK 4', domainId: 'zh_particles_de_aspect', question: 'Phân biệt nghĩa: "他在上海住了两年了" có hàm ý gì?', options: ['Đã rời khỏi Thượng Hải', 'Hiện vẫn đang sống ở Thượng Hải', 'Chưa từng tới Thượng Hải', 'Dự định sang Thượng Hải'], answer: 'Hiện vẫn đang sống ở Thượng Hải', explain: 'Cấu trúc kép 了...了 diễn tả hành động kéo dài từ quá khứ tới hiện tại và còn tiếp diễn.' },
  { id: 'zq12', level: 'HSK 4', domainId: 'zh_complements_7', question: 'Chọn câu ĐÚNG vị trí tân ngữ địa điểm trong Bổ ngữ Xu hướng kép:', options: ['他跑出来教室了。', '他跑出教室来了。', '他跑来出教室了。', '教室他跑出来了。'], answer: '他跑出教室来了。', explain: 'Tân ngữ ĐỊA ĐIỂM (教室) bắt buộc kẹp giữa 出 và 来/去.' },
  { id: 'zq13', level: 'HSK 4', domainId: 'zh_complements_7', question: 'Bạn không biết tiếng Pháp nên không thể nào hiểu nổi câu nói. Chọn cụm đúng:', options: ['没听懂', '听不懂', '不听懂', '听没懂'], answer: '听不懂', explain: 'Bổ ngữ khả năng phủ định (听不懂) diễn tả năng lực không thể hiểu nổi.' },
  { id: 'zq14', level: 'HSK 4', domainId: 'zh_complements_7', question: 'Điền đúng bổ ngữ động lượng: "这篇课文请从头到尾读三___。"', options: ['次', '遍', '趟', '顿'], answer: '遍', explain: '遍 nhấn mạnh thực hiện trọn vẹn từ đầu tới cuối toàn bộ bài đọc.' },
  { id: 'zq15', level: 'HSK 4', domainId: 'zh_ba_bei_special', question: 'Câu nào sau đây DÙNG ĐÚNG cấu trúc câu chữ 把 (Bǎ)?', options: ['我把房间没打扫干净。', '我没把房间打扫。', '我没把房间打扫干净。', '我把一只猫喜欢了。'], answer: '我没把房间打扫干净。', explain: '没 đứng trước 把; sau V có bổ ngữ 干净; không dùng 把 với động từ tâm lý 喜欢.' },
  { id: 'zq16', level: 'HSK 4', domainId: 'zh_ba_bei_special', question: 'Chọn câu Tồn Hiện (存现句) chuẩn ngữ pháp:', options: ['在门口站着两个保安。', '门口站着两个保安。', '门口站着我的哥哥。', '门口两个保安站着。'], answer: '门口站着两个保安。', explain: 'Câu tồn hiện: KHÔNG có 在 trước địa điểm, và danh từ cuối câu phải KHÔNG xác định (两个保安).' },
  { id: 'zq17', level: 'HSK 5', domainId: 'zh_ba_bei_special', question: 'Trong 4 câu bị động sau, câu nào KHÔNG ĐƯỢC lược bỏ tác nhân gây ra?', options: ['手机被摔坏了。', '苹果叫弟弟吃了。', '蛋糕叫吃了。', '杯子被打破了。'], answer: '蛋糕叫吃了。', explain: 'Với bị động dùng 叫 hoặc 让, BẮT BUỘC phải có tân ngữ tác nhân đứng ngay sau 叫/让 (chỉ 被 mới được lược bỏ!).' },
  { id: 'zq18', level: 'HSK 5', domainId: 'zh_comparison_time_adverbs', question: 'Điền cặp phó từ chuẩn: "明天考试了，你怎么现在___开始复习？他早___复习完了！"', options: ['就 · 才', '才 · 就', '再 · 又', '又 · 再'], answer: '才 · 就', explain: '才 = muộn/chậm hơn kỳ vọng; 就 = sớm/nhanh.' },
  { id: 'zq19', level: 'HSK 5', domainId: 'zh_comparison_time_adverbs', question: 'Câu nào sau đây DÙNG ĐÚNG câu so sánh chữ 比 (Bǐ)?', options: ['北京比河内很冷。', '北京比河内非常冷。', '北京比河内冷得多。', '北京没有河内冷得多。'], answer: '北京比河内冷得多。', explain: 'Cấm dùng 很/非常 trước Adj trong câu chữ 比; nhấn mạnh dùng "...得多" sau Adj.' },
  { id: 'zq20', level: 'HSK 4', domainId: 'zh_comparison_time_adverbs', question: 'Chọn câu ĐÚNG với 合适 và 适合:', options: ['这件衣服很适合。', '这件衣服很合适我。', '这件衣服很适合我。', '这件衣服合适你穿。'], answer: '这件衣服很适合我。', explain: '适合 là động từ (mang tân ngữ 我); 合适 là tính từ (không mang tân ngữ phía sau).' },
  { id: 'zq21', level: 'HSK 4', domainId: 'zh_pronouns_special_usage', question: 'Chọn cách nói ĐÚNG của Động từ Ly Hợp "见面" & "睡觉":', options: ['昨天我见面他，晚上我睡觉八个小时。', '昨天我跟他见了面，晚上我睡了八个小时觉。', '昨天我见他面了，晚上我睡八个小时了觉。', '昨天我跟他见面了八个小时。'], answer: '昨天我跟他见了面，晚上我睡了八个小时觉。', explain: '见面 dùng 跟...见面; thời lượng chèn giữa 睡 và 觉.' },
  { id: 'zq22', level: 'HSK 4', domainId: 'zh_pronouns_special_usage', question: 'Điền đúng giới từ: "我家___学校只有一公里，___明天开始我们一起骑车去吧！"', options: ['从 · 离', '离 · 从', '向 · 往', '对 · 给'], answer: '离 · 从', explain: '离 biểu thị khoảng cách tĩnh; 从 biểu thị mốc xuất phát.' },
  { id: 'zq23', level: 'HSK 5', domainId: 'zh_complex_clauses', question: 'Chọn cặp liên từ đúng nghĩa: "Thay vì ngồi than vãn, thà bắt tay vào làm ngay còn hơn!"', options: ['宁可……也不……', '与其……不如……', '不仅……而且……', '既然……就……'], answer: '与其……不如……', explain: '"与其 A，不如 B" = chê A, khuyên chọn làm B.' },
  { id: 'zq24', level: 'HSK 5', domainId: 'zh_complex_clauses', question: 'Chọn câu dùng ĐÚNG vị trí chủ ngữ với 不但……而且…… khi khác chủ ngữ:', options: ['他不但知道，而且弟弟也知道。', '不但他知道，而且弟弟也知道。', '他知道不但，而且弟弟知道。', '不但他而且弟弟知道。'], answer: '不但他知道，而且弟弟也知道。', explain: 'Khi 2 vế khác chủ ngữ, đặt 不但 ở ĐẦU câu trước chủ ngữ thứ nhất!' },
  { id: 'zq25', level: 'HSK 6 / 3.0', domainId: 'zh_hsk6_79_mastery', question: 'Chọn hư từ HSK 6 phù hợp cho hậu quả TIÊU CỰC: "他连续熬夜加班，___身体出现了严重问题。"', options: ['从而', '进而', '以致', '固然'], answer: '以致', explain: '以致 nối kết quả XẤU ngoài ý muốn; 从而/进而 dùng cho tiến trình tích cực/tự nhiên.' },
  { id: 'zq26', level: 'HSK 6 / 3.0', domainId: 'zh_hsk6_79_mastery', question: 'Xác định lỗi sai trong câu bệnh (病句): "经过老师的帮助，使我提高了汉语水平。"', options: ['Thừa chữ 了', 'Thiếu chủ ngữ do cặp 经过……使……', 'Sai vị trí 汉语', 'Sai từ 提高'], answer: 'Thiếu chủ ngữ do cặp 经过……使……', explain: 'Bỏ 经过 hoặc bỏ 使 để khôi phục chủ ngữ rõ ràng cho câu.' },
  { id: 'zq27', level: 'HSK 6 / 3.0', domainId: 'zh_hsk6_79_mastery', question: 'Sửa câu đúng cho "之所以……是因为……":', options: ['之所以他努力，是因为他成功了。', '他之所以成功，是因为他坚持不懈。', '因为他之所以成功，所以他努力。', '他之所以是因为坚持，就成功。'], answer: '他之所以成功，是因为他坚持不懈。', explain: 'Sau 之所以 là KẾT QUẢ (成功); sau 是因为 là NGUYÊN NHÂN (坚持不懈).' },
  { id: 'zq28', level: 'HSK 6 / 3.0', domainId: 'zh_academic_discourse', question: 'Từ khẩu ngữ "觉得 (cảm thấy)" khi nâng cấp lên văn viết báo chí 书面语 thường đổi thành:', options: ['搞定', '挺好', '认为', '差不多'], answer: '认为', explain: '认为 / 深感 mang sắc thái học thuật trang trọng chuẩn 书面语 HSK 6–9.' },
  { id: 'zq29', level: 'HSK 7–9', domainId: 'zh_academic_discourse', question: 'Hoàn thành khung lập luận đỉnh cao: "综上所述，___坚持不懈，___取得长足进步。"', options: ['因为……所以……', '唯有……方能……', '虽然……但是……', '哪怕……也……'], answer: '唯有……方能……', explain: '"唯有 A，方能 B" = chỉ có A mới có thể B — chuẩn văn viết nghị luận HSK 7–9.' },
  { id: 'zq30', level: 'HSK 5', domainId: 'zh_vi_traps_false_friends', question: 'Từ Hán–Việt "假朋友" nào mang nghĩa "TIẾN SĨ" (không phải bác sĩ)?', options: ['医生', '博士', '护士', '药师'], answer: '博士', explain: '博士 (bóshì) = Tiến sĩ; bác sĩ là 医生 (yīshēng).' },
  { id: 'zq31', level: 'HSK 4', domainId: 'zh_vi_traps_false_friends', question: 'Trong tiếng Trung hiện đại, từ "地道 (dìdao)" mang nghĩa nào sau đây?', options: ['Đường hầm dưới đất', 'Chuẩn bản xứ, đúng chất', 'Địa điểm du lịch', 'Bản đồ địa lý'], answer: 'Chuẩn bản xứ, đúng chất', explain: '地道 là cặp giả bạn Hán–Việt kinh điển: nói tiếng Trung rất chuẩn bản xứ = 汉语说得非常地道!' },
  { id: 'zq32', level: 'HSK 4', domainId: 'zh_vi_traps_false_friends', question: 'Câu nào sau đây đúng trật tự thời gian, địa điểm và phủ định quá khứ?', options: ['我吃饭在家里昨天。', '昨天我没吃了晚饭。', '昨天我在家里没吃晚饭。', '我昨天没吃饭在家里。'], answer: '昨天我在家里没吃晚饭。', explain: '[Thời gian] + S + [在 + Nơi] + 没 + V (bỏ 了 khi có 没).' },
  { id: 'zq33', level: 'HSK 3', domainId: 'zh_daily_pragmatics_hsk', question: 'Khi cần nhờ người lạ trên tàu điện nhường lối đi một cách lịch sự nhất, nên nói:', options: ['你走开！', '劳驾，借过一下！', '我贵姓。', '你叫什么名字？'], answer: '劳驾，借过一下！', explain: '劳驾 (láojià) là kính ngữ cực lịch sự khi nhờ vả hoặc xin nhường đường.' },
  { id: 'zq34', level: 'HSK 6 / 3.0', domainId: 'zh_writing_reading_strategy', question: 'Trong phần thi Viết tóm tắt (缩写) HSK 6 (1000 → 400 chữ), điều nào sau đây BẮT BUỘC?', options: ['Dùng ngôi thứ nhất để bình luận cảm nghĩ', 'Viết ngôi thứ 3 khách quan, không thêm ý kiến riêng', 'Chép nguyên văn toàn bộ lời thoại', 'Đổi hẳn nội dung sang câu chuyện khác'], answer: 'Viết ngôi thứ 3 khách quan, không thêm ý kiến riêng', explain: '缩写 yêu cầu tóm tắt trung thực 6 yếu tố bài gốc bằng ngôi thứ 3 và tuyệt đối không bình luận cá nhân.' }
];
