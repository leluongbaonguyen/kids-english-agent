/**
 * chineseTheoryPart4.js — Bách Khoa Lý Thuyết Tiếng Trung CTI HSK 3.0 (2025–2026) — Chuyên đề 15 → 16
 * Cập nhật chuyên sâu hệ thống 7 Bổ ngữ, Cấu trúc 把/被/使, Khẩu ngữ số 2026 & Cặp từ dễ nhầm HSK 1–9.
 */

export const CHINESE_THEORY_PART_4 = [
  {
    id: 'zh_7_complements_ba_bei_2026',
    order: 15,
    icon: '👑',
    levelRange: 'HSK 3 → HSK 9',
    tier: 'master',
    title: 'Hệ Thống 7 Loại Bổ Ngữ & Siêu Công Thức 把 · 被 · 使 (Chuẩn CTI 3.0 2026)',
    subtitle: 'Complete 7 Complements Matrix & Causative / Disposal Grammar Mastery',
    color: 'from-rose-500 to-fuchsia-600',
    badgeClass: 'bg-rose-500/20 text-rose-200 border-rose-400/50',
    summary:
      'Làm chủ phần khó nhất nhưng ăn điểm cao nhất trong HSK 3–9: trọn bộ 7 loại bổ ngữ tiếng Trung (Kết quả · Xu hướng · Khả năng · Trạng thái · Mức độ · Số lượng · Thời lượng) và quy tắc kết hợp câu chữ 把 / 被 không bao giờ sai trật tự.',
    topics: [
      {
        id: 'zh26_seven_complements',
        title: '15.1 Bản Đồ 7 Loại Bổ Ngữ Tiếng Trung (补语) — Nhìn Là Phân Biệt Ngay',
        level: 'HSK 3 → HSK 7',
        bilingualSummary:
          'ZH: 七大补语全景图：结果、趋向、可能、情态、程度、数量与时量补语一键贯通。 | VI: Tiếng Trung đặt kết quả/trạng thái/khả năng NGAY SAU động từ (ngược hoàn toàn với tiếng Việt ở nhiều chỗ) — nắm trọn 7 loại bổ ngữ là mở khóa 80% đề HSK 3–7.',
        signalWords: ['V + 完/懂/错/见', 'V + 来/去/起来/下去', 'V + 得/不 + C', 'V + 得 + Adj', 'V + 一次 / 两个小时'],
        formulas: [
          '1. Bổ ngữ Kết quả (结果补语): V + 完 / 懂 / 见 / 到 / 错 / 好 / 干净 (Phủ định dùng 没: 没听懂, KHÔNG dùng 不!)',
          '2. Bổ ngữ Khả năng (可能补语): V + 得 + Kết quả/Xu hướng (có thể) ↔ V + 不 + Kết quả/Xu hướng (không thể: 听得懂 / 听不懂, 看得见 / 看不见)',
          '3. Bổ ngữ Trạng thái (情态补语): S + (V + O) + V + 得 + [Rất + Adj] (她说汉语说得很流利)',
          '4. Bổ ngữ Xu hướng kép (复合趋向补语): V + 上/下/进/出/回/过/起 + 来/去 (Chú ý nghĩa bóng: 想起来 = nhớ ra, 坚持下去 = kiên trì tiếp tục!)',
          '5. Bổ ngữ Thời lượng / Động lượng: V + 了 + [Thời lượng] + (的) + O (学了三年汉语 / 看了两遍电影)'
        ],
        details: [
          'Phân biệt cực dễ **Bổ ngữ Trạng thái** vs **Bổ ngữ Khả năng** dù cả hai đều có chữ 得 (de): Khả năng chỉ hỏi "làm nổi hay không" (dạng phủ định thay 得 bằng 不: 吃得完 ↔ 吃不完); Trạng thái đánh giá mức độ/cách thức thực hiện (phủ định đặt 不 trước tính từ: 跑得快 ↔ 跑得不快!).',
          'Với bổ ngữ xu hướng có tân ngữ ĐỊA ĐIỂM (như 教室, 家里): địa điểm BẮT BUỘC chen vào GIỮA động từ xu hướng và 来/去! VD: 走进教室来 ✅ (Cấm: 走进来教室 ❌).'
        ],
        comparisonTable: {
          title: 'Bảng đối chiếu 6 Bổ ngữ hay bị trộn nhất trong đề thi HSK',
          headers: ['Loại Bổ ngữ', 'Khẳng định ✅', 'Phủ định ✅', 'Ý nghĩa'],
          rows: [
            ['Kết quả', '写完了 (viết xong rồi)', '没写完 (chưa viết xong)', 'Kết quả thực tế đã/chưa xảy ra'],
            ['Khả năng', '写得完 (viết kịp/xong nổi)', '写不完 (viết không xuể)', 'Đánh giá năng lực/điều kiện'],
            ['Trạng thái', '写得很工整 (viết rất ngay ngắn)', '写得不工整 (viết chưa đẹp)', 'Miêu tả chất lượng động tác'],
            ['Xu hướng bóng', '坚持下去 (kiên trì tiếp tục)', '坚持不下去 (không trụ nổi)', 'Nghĩa mở rộng HSK 4–6'],
            ['Thời lượng', '学了两年中文', '没学两年', 'Khoảng thời gian duy trì'],
            ['Mức độ', '高兴极了 / 忙死了', '(ít dùng phủ định)', 'Cảm thán mức độ cực đại']
          ]
        },
        examples: [
          { zh: '这道题太难了，我看了三遍还是看不懂。', pinyin: 'Zhè dào tí tài nán le, wǒ kàn le sān biàn háishi kàn bù dǒng.', vi: 'Kết hợp Động lượng (三遍) + Bổ ngữ Khả năng phủ định (看不懂)' },
          { zh: '只要你坚持学习下去，汉语水平一定会很快提高起来。', pinyin: 'Zhǐyào nǐ jiānchí xuéxí xiàqù, Hànyǔ shuǐpíng yídìng huì hěn kuài tígāo qǐlái.', vi: 'Nghĩa bóng của 下去 (tiếp diễn) và 起来 (bắt đầu tăng lên)' }
        ],
        memoryTip: '💡 Mẹo 3 giây phân biệt 得: **V得不Adj** = Trạng thái (đánh giá hay/dở); **V不C** = Khả năng (làm nổi hay không)!',
        trap: '⚠️ Tuyệt đối KHÔNG bỏ chữ "了" khi dùng bổ ngữ kết quả đã xong, và KHÔNG đặt phó từ 很 vào trước bổ ngữ khả năng ("很看得懂" ❌)!',
        quickCheck: {
          q: 'Chuyển câu "Tôi nghe không hiểu lời thầy nói" sang đúng bổ ngữ khả năng:',
          a: '我听不懂老师说的话。(Wǒ tīng bù dǒng lǎoshī shuō de huà.)',
          explain: '听不懂 = bổ ngữ khả năng phủ định (không có khả năng nghe hiểu).'
        }
      },
      {
        id: 'zh26_ba_bei_golden_rules',
        title: '15.2 Quy Tắc Thép Câu Chữ 把 · 被 & Các Bẫy Lỗi Câu Bệnh Lý (语病)',
        level: 'HSK 4 → HSK 9',
        bilingualSummary:
          'ZH: “把”字句与“被”字句黄金法则，一举攻克HSK 5–9语病辨析题。 | VI: Nắm 4 điều kiện bắt buộc của câu chữ 把/被 để làm đúng 100% dạng câu xếp từ và tìm câu bệnh lý HSK 5–9.',
        signalWords: ['把 + O + V + C', '被 / 让 / 叫 + Agent + V + C', '没把 / 别把', '不能用把的动词'],
        formulas: [
          'Câu chữ 把 (Xử lý làm đổi trạng thái): S + [Trợ ĐT / Phủ định] + 把 + O (xác định!) + V + [Thành phần khác: 了 / Bổ ngữ / Trùng điệp / 着]',
          'Câu chữ 被 (Bị động): S (chịu tác động) + [Trợ ĐT / Phủ định] + 被 + (Người gây ra) + V + [Thành phần khác]',
          'Vị trí Phủ định & Động từ năng nguyện: PHẢI ĐỨNG TRƯỚC 把/被! (我没把作业忘在家里 ✅ | Cấm: 我把作业没忘 ❌)'
        ],
        details: [
          'Động từ sau 把 KHÔNG BAO GIỜ được đứng trơ trụi một mình ("我把书看" ❌) — bắt buộc phải có đuôi (看完, 看了, 放在桌子上, 整理好)!',
          'Nhóm động từ CẤM dùng câu chữ 把: động từ tồn tại/quan hệ (是, 有, 在, 像), động từ tâm lý thuần túy (喜欢, 知道, 觉得, 希望), động từ di chuyển không tác động vật (去, 来, 到, 进).'
        ],
        comparisonTable: {
          title: 'Sửa 4 lỗi bệnh lý (语病) kinh điển về 把 / 被 trong đề HSK 5–7',
          headers: ['Câu bệnh lý ❌', 'Câu đúng chuẩn CTI ✅', 'Quy tắc vi phạm'],
          rows: [
            ['我把那本书没看完。', '我没把那本书看完。', 'Phủ định 没/不/别 phải đứng TRƯỚC 把'],
            ['请你把房间打扫。', '请你把房间打扫干净。', 'Động từ sau 把 không được đứng trơ trụi'],
            ['他把中文很喜欢。', '他很喜欢中文。', 'Động từ tâm lý 喜欢 không dùng 把'],
            ['杯子被弟弟打。', '杯子被弟弟打破了。', 'Câu chữ 被 cần kết quả rõ (打破了)']
          ]
        },
        examples: [
          { zh: '请大家务必在周五前把报名材料整理好并提交上去。', pinyin: 'Qǐng dàjiā wùbì zài Zhōuwǔ qián bǎ bàomíng cáiliào zhěnglǐ hǎo bìng tíjiāo shàngqù.', vi: 'Chuẩn HSK 5–6: Trạng ngữ thời gian + 把 + O xác định + V + Bổ ngữ' },
          { zh: '那份重要的合同差点儿被风吹到马路上了。', pinyin: 'Nà fèn zhòngyào de hétong chàdiǎnr bèi fēng chuī dào mǎlù shàng le.', vi: 'Phó từ 差点儿 đứng trước 被, động từ có bổ ngữ 到马路上 + 了' }
        ],
        memoryTip: '💡 3 Không của câu chữ 把: **Không** đứng trước 没/不/想 · **Không** dùng với 是/有/喜欢/知道 · **Không** để động từ trơ trụi không đuôi!',
        trap: '⚠️ Trong câu chữ 让/叫 (bị động khẩu ngữ), BẮT BUỘC phải nêu tên tác nhân gây ra (被 có thể lược tác nhân: 书被借走了 ✅, nhưng KHÔNG nói 书让借走了 ❌)!',
        quickCheck: {
          q: 'Sửa câu sai: "他想把这个问题解决。" (đang thiếu yếu tố nào?)',
          a: '"他想把这个问题解决掉 / 解决好 / 解决了。"',
          explain: 'Động từ 解决 sau 把 cần thêm bổ ngữ kết quả hoặc trợ từ 了 (động từ 2 âm tiết có trợ từ/bổ ngữ luôn an toàn tuyệt đối trong đề HSK!).'
        }
      }
    ]
  },
  {
    id: 'zh_modern_2026_synonyms_digital',
    order: 16,
    icon: '🚀',
    levelRange: 'HSK 4 → HSK 9',
    tier: 'master',
    title: 'Tiếng Trung Hiện Đại 2026: Cặp Từ Dễ Nhầm HSK 4–9 & Giao Tiếp Thời Đại Số',
    subtitle: 'High-Frequency Confusable Synonyms & 2026 Modern Digital / Business Chinese',
    color: 'from-cyan-500 to-emerald-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50',
    summary:
      'Chuyên đề ăn điểm tuyệt đối phần Đọc hiểu & Đục lỗ HSK 4–9: phân biệt sắc thái các cặp từ đồng nghĩa bẫy nhất (刚才 vs 刚刚 · 终于 vs 到底 · 必须 vs 必需 · 适合 vs 合适) và vốn từ giao tiếp thực tế Trung Quốc hiện đại 2026.',
    topics: [
      {
        id: 'zh26_confusable_synonyms',
        title: '16.1 Giải Mã 10 Cặp Từ Đồng Nghĩa Bẫy Nhất Đề Thi HSK 4–9',
        level: 'HSK 4 → HSK 8',
        bilingualSummary:
          'ZH: HSK高频近义词精准辨析：词性、搭配与语境秒选正确答案。 | VI: Chỉ cần khác từ loại (danh/phó/tính từ) hoặc sắc thái ngữ dụng là loại ngay 3 đáp án nhiễu trong 3 giây!',
        signalWords: ['刚才 vs 刚刚', '适合 vs 合适', '必须 vs 必需', '终于 vs 到底', '以至 vs 以致', '关于 vs 对于'],
        formulas: [
          '刚才 (Danh từ chỉ thời gian — đứng trước/sau S, làm định ngữ: 刚才那个人) ↔ 刚刚 (Phó từ — CHỈ đứng trước V/Adj: 我刚刚吃完)',
          '适合 (Động từ — mang tân ngữ: 这件衣服很适合你) ↔ 合适 (Tính từ — KHÔNG mang tân ngữ: 这件衣服很合适)',
          '必须 (Phó từ + V: 必须完成 = bắt buộc phải làm) ↔ 必需 (Động/Tính từ + N: 生活必需品 = nhu yếu phẩm)',
          '以至 (dẫn kết quả trung tính/tốt đẹp) ↔ 以致 (CHỈ dẫn kết quả XẤU, tiêu cực!)'
        ],
        details: [
          'Phân biệt **关于 (về phạm vi/chủ đề)** vs **对于 (đối với đối tượng)**: Về vị trí, 关于 đứng đầu câu làm chủ đề rộng ("关于这个问题，我谈三点") và làm định ngữ được ("关于AI的报告" ✅); 对于 có thể đứng trước hoặc sau chủ ngữ nhưng KHÔNG làm định ngữ trước 的 ("对于AI的报告" ❌)!',
          'Phân biệt **终于 (cuối cùng cũng đạt được điều mong đợi)** vs **到底 (rốt cuộc thì — dùng trong câu hỏi bức xúc: 你到底去不去？)**.'
        ],
        comparisonTable: {
          title: 'Ma trận chọn nhanh 6 cặp từ kinh điển HSK 4–9',
          headers: ['Cặp từ', 'Từ A (Cách dùng cốt lõi)', 'Từ B (Cách dùng cốt lõi)'],
          rows: [
            ['刚才 / 刚刚', '刚才 = Danh từ ("刚才的电话", đứng trước S)', '刚刚 = Phó từ (chỉ đứng trước V: "刚刚到")'],
            ['适合 / 合适', '适合 + Tân ngữ ("适合孩子学")', '合适 = Tính từ, không + O ("时间很合适")'],
            ['必须 / 必需', '必须 + Động từ ("必须遵守")', '必需 + Danh từ ("必需品 / 必需条件")'],
            ['以至 / 以致', '以至 = đến nỗi (trung tính/tích cực)', '以致 = dẫn đến hậu quả XẤU'],
            ['关于 / 对于', '关于 = phạm vi, làm định ngữ (关于...的)', '对于 = thái độ đối với đối tượng (không + 的)'],
            ['稍微 / 略微', '稍微 = khẩu ngữ (稍微等一下)', '略微 = văn viết trang trọng (略微上升)']
          ]
        },
        examples: [
          { zh: '这款双语课程非常适合小学生，而且每天二十分钟的时间安排也很合适。', pinyin: 'Zhè kuǎn shuāngyǔ kèchéng fēicháng shìhé xiǎoxuéshēng, érqiě měitiān èrshí fēnzhōng de shíjiān ānpái yě hěn héshì.', vi: 'Một câu dùng chuẩn cả 适合 (+ O) lẫn 合适 (tính từ đứng cuối)' },
          { zh: '由于准备不够充分，以致项目延期了两周。', pinyin: 'Yóuyú zhǔnbèi bú gòu chōngfèn, yǐzhì xiàngmù yánqī le liǎng zhōu.', vi: 'Hậu quả tiêu cực (延期 = trễ hạn) → chọn 以致 chuẩn 100%!' }
        ],
        memoryTip: '💡 Mẹo nhớ bất tử: **适合 có "合" đi sau → hốt tân ngữ**; **必需 có bộ Thảo 艹 → đồ ăn/đồ dùng (Danh từ)**; **以致 có 致 (gây họa) → hậu quả XẤU**!',
        trap: '⚠️ Cấm dùng "我很合适这份工作" ❌ — phải nói "我很适合这份工作" hoặc "这份工作对我很合适" ✅!',
        quickCheck: {
          q: 'Chọn 刚才 hay 刚刚: "_____ 的那位老师讲得真清楚！"',
          a: '刚才 (vì đứng trước 的 làm định ngữ — chỉ danh từ thời gian mới làm định ngữ được!).',
          explain: '刚刚 là phó từ nên không bao giờ đi với 的 tạo cụm danh từ.'
        }
      },
      {
        id: 'zh26_modern_digital_china',
        title: '16.2 Tiếng Trung Thời Đại Số, Công Nghệ AI & Giao Tiếp Thực Chiến 2026',
        level: 'HSK 4 → HSK 9',
        bilingualSummary:
          'ZH: 2026当代中国数字生活、人工智能与职场高频地道表达。 | VI: Cập nhật từ vựng & cách diễn đạt hiện đại người Trung Quốc dùng hằng ngày năm 2026: thanh toán QR, AI, livestream, thương mại điện tử và văn hóa công sở.',
        signalWords: ['扫码支付', '人工智能 / 大模型', '性价比', '效率拉满', '双向奔赴', '长期主义'],
        formulas: [
          'Công nghệ & AI 2026: 人工智能 (AI) | 大语言模型 (LLM) | 智能体 (AI Agent) | 云计算 (Cloud) | 数字化转型 (Chuyển đổi số)',
          'Đời sống số Trung Quốc: 扫码支付 (quét QR thanh toán) | 网购 / 下单 (đặt hàng online) | 客服 (CSKH) | 优惠券 (Voucher giảm giá) | 性价比 (tỷ lệ giá/chất lượng)',
          'Văn hóa công sở & học tập hiện đại: 高效复盘 (tổng kết rút kinh nghiệm sâu) | 落地执行 (triển khai thực tế) | 长期主义 (tư duy dài hạn) | 痛点 (điểm đau/vấn đề cốt lõi)'
        ],
        details: [
          'Đề thi HSK 3.0 mới (2025–2026) tăng mạnh tỷ trọng chủ đề thực tế: thanh toán không tiền mặt (无现金支付), năng lượng xanh (新能源 / 碳中和), giáo dục trực tuyến (在线教育) và trí tuệ nhân tạo (人工智能).',
          'Khi trao đổi thương mại với đối tác Trung Quốc/Đài Loan, dùng đúng từ **优惠券 (yōuhuìquàn — voucher)**, **落地 (luòdì — triển khai thực tế)**, **对接 (duìjiē — kết nối đầu mối)** giúp bạn chuyên nghiệp như người bản xứ!'
        ],
        comparisonTable: {
          title: '8 Cụm Từ Thực Chiến 2026 Đắt Giá Trong Đề Thi & Công Việc',
          headers: ['Chữ Hán', 'Pinyin', 'Nghĩa & Ngữ cảnh thực tế'],
          rows: [
            ['扫码支付', 'sǎomǎ zhīfù', 'Quét mã QR thanh toán (siêu phổ biến khắp TQ/VN)'],
            ['性价比', 'xìngjiàbǐ', 'Tỷ lệ chất lượng/giá thành ("性价比极高")'],
            ['人工智能', 'réngōng zhìnéng', 'Trí tuệ nhân tạo (AI — chủ đề nóng HSK 5–9)'],
            ['新能源', 'xīn néngyuán', 'Năng lượng mới / xe điện (chủ đề môi trường CTI)'],
            ['高效复盘', 'gāoxiào fùpán', 'Tổng kết & sửa lỗi sâu sau bài thi/dự án'],
            ['优惠券', 'yōuhuìquàn', 'Phiếu giảm giá / Voucher khuyến mãi 20–40%'],
            ['在线课程', 'zàixiàn kèchéng', 'Khóa học trực tuyến tương tác'],
            ['双语人才', 'shuāngyǔ réncái', 'Nhân tài song ngữ (Anh–Trung chuẩn quốc tế)']
          ]
        },
        examples: [
          { zh: '现在只需手机扫码支付，输入节日优惠券就能享受六折到八折的专属折扣。', pinyin: 'Xiànzài zhǐ xū shǒujī sǎomǎ zhīfù, shūrù jiérì yōuhuìquàn jiù néng xiǎngshòu liù zhé dào bā zhé de zhuānshǔ zhékòu.', vi: 'Lưu ý cực hay của tiếng Trung: 六折 = giảm 40% (còn 60%), 八折 = giảm 20% (còn 80%)!' },
          { zh: '借助人工智能语音测评与高效复盘，学习者能显著缩短备考周期。', pinyin: 'Jièzhù réngōng zhìnéng yǔyīn cèpíng yǔ gāoxiào fùpán, xuéxízhě néng xiǎnzhù suōduǎn bèikǎo zhōuqī.', vi: 'Chuẩn nghị luận HSK 6–9 năm 2026 về AI giáo dục!' }
        ],
        memoryTip: '💡 MẸO TÍNH GIẢM GIÁ TIẾNG TRUNG (rất hay ra đề Nghe HSK 3–5!): **打八折 = trả 80% (giảm 20%)**, **打七折 = trả 70% (giảm 30%)**, **打六折 = trả 60% (giảm 40%)** — NGƯỢC với cách nói "giảm %" của tiếng Việt!',
        trap: '⚠️ Rất nhiều bạn nghe "打七折" tưởng giảm 70% ❌ → Sai hoàn toàn! "打七折" là **trả 7 phần = giảm 30%** ✅!',
        quickCheck: {
          q: 'Một khóa học giá 500 tệ, thông báo "春节期间打六折" — khách phải trả bao nhiêu tệ?',
          a: '300 tệ (打六折 = trả 60% = giảm 40%, 500 × 0.6 = 300).',
          explain: 'Quy tắc tính 折 (zhé) là bẫy số 1 trong phần Nghe tính tiền của HSK 3–5!'
        }
      }
    ]
  }
];
