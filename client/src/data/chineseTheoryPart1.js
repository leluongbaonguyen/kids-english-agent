/**
 * chineseTheoryPart1.js — Bách Khoa Lý Thuyết Tiếng Trung Toàn Tập (Phần 1: Chuyên đề 1 → 5)
 * Bao phủ từ Sơ cấp HSK 1 → Trung cấp HSK 4 → Cao cấp HSK 6 & HSK 3.0 Bậc 7–9.
 */

export const CHINESE_THEORY_PART_1 = [
  {
    id: 'zh_pinyin_tones',
    order: 1,
    icon: '🎵',
    levelRange: 'HSK 1 → HSK 4',
    tier: 'basic',
    title: 'Ngữ Âm Pinyin, 4+1 Thanh Điệu, Biến Điệu Vàng & Chính Tả',
    subtitle: '21 Thanh mẫu, 36 Vận mẫu, Quy tắc Thanh 3 / 不 / 一 & Chính tả y/w/ü',
    color: 'from-rose-500 to-amber-500',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40',
    summary:
      'Nền tảng phát âm chuẩn Bắc Kinh: phân biệt bật hơi/không bật hơi, âm đầu lưỡi/uốn lưỡi (z/c/s vs zh/ch/sh/r), toàn bộ 4 quy tắc biến điệu vàng và quy tắc viết đúng chính tả y/w/ü.',
    topics: [
      {
        id: 'zh_initials_finals_spelling',
        title: '1.1 Hệ thống Thanh mẫu (21), Vận mẫu (36) & Quy tắc Chính tả Pinyin',
        level: 'HSK 1 → HSK 2',
        formulas: [
          'Cặp BẬT HƠI (khí bật mạnh) vs KHÔNG BẬT HƠI: b / p | d / t | g / k | j / q | z / c | zh / ch',
          'Âm mặt lưỡi (j, q, x) + ü → BỎ HAI CHẤM viết thành u (ju, qu, xu, juan, quan, xuan — vẫn đọc là /ü/!)',
          'Âm n, l + ü → GIỮ NGUYÊN hai chấm (nü 女, lü 绿) để phân biệt với nu / lu!',
          'Viết tắt vận mẫu khi có thanh mẫu đứng trước: iou → iu (liù 六), uei → ui (duì 对), uen → un (lùn 论)',
          'Vị trí đặt dấu thanh điệu: Ưu tiên theo thứ tự a → o → e → i → u → ü (Riêng -iu đặt trên u: liù; -ui đặt trên i: duì!)'
        ],
        details: [
          'Nhóm đầu lưỡi trước (z, c, s) đầu lưỡi chạm mặt sau răng cửa trên, phẳng lưỡi. Nhóm uốn lưỡi (zh, ch, sh, r) cuộn đầu lưỡi lên chạm vòm cứng phía sau lợi.',
          'Vần i sau 7 thanh mẫu z, c, s, zh, ch, sh, r KHÔNG đọc là "i" mà đọc thành âm ư đặc trưng (zhi, chi, shi, ri, zi, ci, si).',
          'Vần đứng đầu âm tiết không có thanh mẫu: i→y (yi, ya, yan, ying); u→w (wu, wa, wang); ü→yu (yu, yue, yuan, yun).'
        ],
        examples: [
          { zh: '去旅行 (qù lǚxíng)', pinyin: 'qù lǚxíng', vi: 'Đi du lịch — "q" bỏ chấm ü nhưng "l" phải giữ hai chấm ǚ' },
          { zh: '六点对不对？', pinyin: 'Liù diǎn duì bu duì?', vi: 'Quy tắc dấu thanh -iu đặt trên u (liù), -ui đặt trên i (duì)' }
        ],
        trap: '⚠️ Bẫy hay sai nhất của người Việt: Đọc "j, q, x" theo thói quen tiếng Anh hoặc ghép "b/p" không bật hơi rõ; và quên phát âm tròn môi /ü/ trong "去 qù, 学 xué, 月 yuè"!'
      },
      {
        id: 'zh_tone_sandhi',
        title: '1.2 4 Thanh Điệu, Thanh Nhẹ & 4 Quy Tắc Biến Điệu Vàng (变调)',
        level: 'HSK 1 → HSK 3',
        formulas: [
          'Tứ thanh: Thanh 1 (ā: 55 cao ngang) | Thanh 2 (á: 35 đi lên) | Thanh 3 (ǎ: 214 trầm thấp) | Thanh 4 (à: 51 rơi mạnh)',
          'Biến điệu Thanh 3: 3 + 3 → 2 + 3 (你好 nǐ hǎo đọc thành ní hǎo). Ba thanh 3 liền nhau → 2+2+3 hoặc 3(nhấn)+2+3 (我很好 wó hén hǎo)',
          'Biến điệu 不 (bù): Trước Thanh 4 → đọc Thanh 2 "bú" (不要 bú yào, 不是 bú shì); Trước Thanh 1,2,3 → giữ "bù" (不吃 bù chī)',
          'Biến điệu 一 (yī): Đứng 1 mình / số thứ tự / cuối → "yī" (第一 dì yī); Trước Thanh 4 → "yí" (一个 yí gè); Trước Thanh 1,2,3 → "yì" (一天 yì tiān)'
        ],
        details: [
          'Nửa Thanh 3 (Half Third Tone): Trong thực tế nói, khi Thanh 3 đứng trước Thanh 1, 2, 4 hoặc Thanh nhẹ, chỉ đọc nửa phần đi xuống (21) chứ KHÔNG vút lên cao.',
          'Thanh nhẹ (轻声): Không có dấu, đọc ngắn và nhẹ bằng khoảng 40% độ dài bình thường (爸爸 bàba, 桌子 zhuōzi, 朋友 péngyou). Có thể phân biệt nghĩa: 东西 dōngxī (Đông-Tây) vs dōngxi (đồ vật).',
          'Cong lưỡi Nhi hóa (儿化音): Chữ 儿 kết hợp vào âm tiết trước làm âm cuối cong lưỡi, hay dùng trong giọng Bắc Kinh & tạo sắc thái thân mật/danh từ hóa: 这儿 zhèr, 一点儿 yìdiǎnr, 花儿 huār.'
        ],
        examples: [
          { zh: '我不去，我一个人去买水果。', pinyin: 'Wǒ bú qù, wǒ yí gè rén qù mái shuíguǒ.', vi: 'Tổng hợp biến điệu 不 (bú qù), 一 (yí gè) & Thanh 3 (mái shuíguǒ)' },
          { zh: '买东西要去东边还是西边？', pinyin: 'Mǎi dōngxi yào qù dōngbiān háishi xībiān?', vi: 'Phân biệt thanh nhẹ dōngxi (đồ vật) với dōngxī' }
        ],
        trap: '⚠️ Khi viết Pinyin chuẩn trong sách/từ điển, "你好" vẫn VIẾT dấu là nǐ hǎo, "不要" có sách viết bù yào — nhưng khi ĐỌC BẮT BUỘC phải biến điệu thành ní hǎo, bú yào!'
      }
    ]
  },
  {
    id: 'zh_characters_radicals',
    order: 2,
    icon: '✍️',
    levelRange: 'HSK 1 → HSK 6',
    tier: 'basic',
    title: 'Bút Thuận 7 Quy Tắc, Lục Thư Tạo Chữ & Giản Thể / Phồn Thể',
    subtitle: 'Stroke Order, 6 Hanzi Formation Methods (六书) & Simplified vs Traditional',
    color: 'from-amber-500 to-orange-600',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40',
    summary:
      'Nắm vững 8 nét cơ bản (Nét Vĩnh), 7 quy tắc viết bút thuận chuẩn, phương pháp Lục Thư (Tượng hình, Chỉ sự, Hội ý, Hình thanh — 85% chữ Hán là Hình thanh!) và quy luật chuyển đổi Giản Thể ↔ Phồn Thể.',
    topics: [
      {
        id: 'zh_stroke_order',
        title: '2.1 8 Nét Cơ Bản & 7 Quy Tắc Vàng Bút Thuận (笔顺规则)',
        level: 'HSK 1 → HSK 3',
        formulas: [
          '1. Ngang trước Sổ sau (十, 干) | 2. Phẩy trước Mác sau (人, 八, 天)',
          '3. Trên trước Dưới sau (三, 言, 早) | 4. Trái trước Phải sau (你, 好, 明)',
          '5. Ngoài trước Trong sau (月, 同, 周) | 6. Vào nhà trước Đóng cửa sau (国, 回, 园)',
          '7. Giữa trước Hai bên sau (小, 水, 山) — Nét giữa làm trụ đối xứng'
        ],
        details: [
          'Chữ 永 (vĩnh) chứa đủ 8 nét cơ bản của thư pháp chữ Hán ("Vĩnh Tự Bát Pháp"): Chấm (点), Ngang (横), Sổ (竖), Móc (钩), Hất (提), Phẩy dài (长撇), Phẩy ngắn (短撇), Mác (捺).',
          'Quy tắc đặc biệt với bộ Quay bước 辶 (xước): Luôn viết PHẦN TRONG trước, sau đó mới viết bộ 辶 bọc ở dưới cùng (这, 送, 远, 道).'
        ],
        examples: [
          { zh: '国家 · 永远 · 知道', pinyin: 'guójiā · yǒngyuǎn · zhīdào', vi: '国 (vào trong rồi đóng đáy), 永 (8 nét chuẩn), 道 (viết 首 trước 辶 sau)' }
        ],
        trap: '⚠️ Nhiều người viết bộ 辶 trước khi viết chữ bên trong như 回 -> SAI bút thuận! Bộ 辶 (zhè 这, sòng 送) LUÔN viết sau cùng!'
      },
      {
        id: 'zh_liushu_simplified',
        title: '2.2 Phương pháp Lục Thư (六书) & Quy luật Giản Thể ↔ Phồn Thể',
        level: 'HSK 2 → HSK 6',
        formulas: [
          'Tượng hình (象形): Mô phỏng hình dáng thật (日 mặt trời, 月 trăng, 山 núi, 水 nước, 火 lửa, 木 cây)',
          'Chỉ sự (指事): Ký hiệu trừu tượng trên hình (上 trên, 下 dưới, 本 gốc cây, 刃 lưỡi dao)',
          'Hội ý (会意): Ghép 2+ bộ để tạo nghĩa mới (休 = Người dựa Cây → nghỉ; 明 = Mặt trời + Trăng → sáng; 好 = Nữ + Tử → tốt)',
          'Hình thanh (形声 — chiếm >80% chữ Hán!): [Bộ thủ chỉ NGHĨA] + [Chữ chỉ ÂM ĐỌC] (妈 = 女+马, 晴 = 日+青, 河 = 氵+可)'
        ],
        details: [
          'Bí quyết nhớ 3,000+ chữ Hán siêu nhanh: Nhận diện Bộ Thủ Chỉ Nghĩa (ví dụ bộ 氵 là nước: 河, 海, 洗, 泪; bộ 心/忄 là tâm lý: 想, 思, 忙, 怕; bộ 讠 là lời nói: 话, 语, 说, 读) kết hợp Phần Thanh Biểu chỉ âm.',
          'Quy luật Giản Thể (简体) ↔ Phồn Thể (繁体) hệ thống: Bộ 讠 ↔ 言 (语/語), Bộ 钅 ↔ 金 (钱/錢), Bộ 门 ↔ 門 (开/開), Bộ 贝 ↔ 貝 (贵/貴), Bộ 车 ↔ 車 (车/車), Bộ 马 ↔ 馬 (妈/媽).'
        ],
        examples: [
          { zh: '清 (trong) · 晴 (nắng) · 情 (tình) · 请 (mời) · 精 (tinh)', pinyin: 'qīng · qíng · qíng · qǐng · jīng', vi: 'Cùng thanh biểu 青 (qīng/qíng) chỉ âm, đổi bộ thủ 氵/日/忄/讠/米 để đổi nghĩa!' },
          { zh: '简体: 学习汉语 ↔ 繁體: 學習漢語', pinyin: 'xuéxí Hànyǔ', vi: 'Đối chiếu Giản Thể (Đại lục/HSK) với Phồn Thể (Đài Loan/Hồng Kông)' }
        ],
        trap: '⚠️ Một số chữ Giản Thể gộp 2 chữ Phồn Thể khác nghĩa làm 1, ví dụ "发 fā/fà" gộp 發 (phát triển) và 髮 (tóc); "面" gộp 面 (mặt) và 麵 (mì)!'
      }
    ]
  },
  {
    id: 'zh_sentence_order',
    order: 3,
    icon: '🧱',
    levelRange: 'HSK 1 → HSK 4',
    tier: 'basic',
    title: 'Trật Tự Câu Vàng, Định Ngữ (的) & Câu Hỏi Tiếng Trung',
    subtitle: 'Chinese Word Order, Modifier-Head Principle & Question Patterns',
    color: 'from-cyan-500 to-blue-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Nguyên tắc vàng "Thành phần phụ đứng TRƯỚC, Trung tâm đứng SAU" hoàn toàn ngược tiếng Việt: Trạng ngữ thời gian/nơi chốn đứng trước Động từ, Định ngữ đứng trước Danh từ, và 5 dạng câu hỏi chuẩn.',
    topics: [
      {
        id: 'zh_word_order_core',
        title: '3.1 Công Thức Trật Tự Câu Đỉnh Cao (S + Thời gian + Địa điểm + Với ai + V + O)',
        level: 'HSK 1 → HSK 4',
        formulas: [
          'Khung câu chuẩn: [Chủ ngữ S] + [Thời gian] + [Địa điểm 在...] + [Phương thức/Cùng ai 跟...] + [Động từ V] + [Tân ngữ O]',
          'Từ chỉ thời gian (今天, 明天, 早上八点) có thể đứng SAU Chủ ngữ hoặc ĐẦU câu, KHÔNG đứng cuối câu như Tiếng Anh/Việt!',
          'Định ngữ (Cụm miêu tả) + 的 + [Danh từ trung tâm] — ngược 100% với Tiếng Việt ("người bạn tôi quen hôm qua" → "我昨天认识的朋友")',
          'Thứ tự Thời gian & Địa điểm: LUÔN đi từ LỚN ĐẾN NHỎ (Năm → Tháng → Ngày → Giờ | Nước → Thành phố → Đường → Số nhà)'
        ],
        details: [
          'NGOẠI LỆ ĐỊA ĐIỂM ĐỨNG SAU ĐỘNG TỪ (bổ ngữ chỉ nơi đến/tồn tại với 在, 到, 给): Với các động từ tĩnh tại/chuyển dời vị trí như 住 (sống ở), 坐 (ngồi), 放 (đặt để), 站 (đứng), 到 (đến), 送 (gửi tặng) → có thể dùng V + 在/到 + Địa điểm (我住在北京 / 把书放在桌子上).',
          'Khi nói hành động xảy ra Ở ĐÂU (làm việc ở công ty, ăn cơm ở nhà), BẮT BUỘC đặt 在 + Địa điểm TRƯỚC động từ (我在家吃饭, KHÔNG nói 我吃饭在家!).'
        ],
        examples: [
          { zh: '我明天上午九点在图书馆跟朋友一起学习汉语。', pinyin: 'Wǒ míngtiān shàngwǔ jiǔ diǎn zài túshūguǎn gēn péngyou yìqǐ xuéxí Hànyǔ.', vi: 'Chuẩn trật tự: S (我) + Thời gian (明天上午九点) + Nơi (在图书馆) + Cùng ai (跟朋友) + V (学习) + O (汉语)' },
          { zh: '2026年11月28日 · 中国北京市海淀区', pinyin: '2026 nián 11 yuè 28 rì · Zhōngguó Běijīng shì Hǎidiàn qū', vi: 'Thứ tự LỚN trước NHỎ hoàn toàn ngược Tiếng Việt' }
        ],
        trap: '⚠️ Lỗi sai kinh điển số 1 của người Việt: "Tôi ăn cơm ở nhà hàng" dịch theo thứ tự Việt thành "我吃饭在饭馆" -> SAI HOÀN TOÀN! Phải nói: "我在饭馆吃饭".'
      },
      {
        id: 'zh_question_types',
        title: '3.2 Toàn Bộ 5 Dạng Câu Hỏi & Câu Tồn Hiện (存现句)',
        level: 'HSK 1 → HSK 4',
        formulas: [
          '1. Câu hỏi Có/Không (吗): Trần thuật + 吗? (你是学生吗？)',
          '2. Câu hỏi Chính Phản (V 不 V / Adj 不 Adj / 有没有): 你去不去？ / 你有没有时间？ (KHÔNG dùng thêm 吗 ở cuối!)',
          '3. Câu hỏi Đại từ nghi vấn (谁, 什么, 哪儿, 几, 多少, 怎么, 为什么): Đặt NGAY TẠI VỊ TRÍ thông tin cần hỏi (KHÔNG đảo lên đầu câu như Tiếng Anh!)',
          '4. Câu hỏi Lựa chọn: A 还是 B? (dùng trong câu hỏi) ≠ 或者 (dùng trong câu khẳng định!)',
          '5. Câu hỏi Ngược nhấn mạnh (难道...吗? / 不是...吗?): Chẳng lẽ... sao?'
        ],
        details: [
          'Phân biệt 几 (jǐ) và 多少 (duōshao): 几 dùng hỏi số nhỏ (<10) và BẮT BUỘC có lượng từ đi kèm (几本书?); 多少 hỏi số lượng bất kỳ và có thể bỏ lượng từ (多少人?).',
          'Phân biệt 哪儿/哪里 (ở đâu) với 怎么 (như thế nào/sao thế) với 怎么样 (thế nào/đánh giá chất lượng).'
        ],
        examples: [
          { zh: '你想喝茶还是喝咖啡？', pinyin: 'Nǐ xiǎng hē chá háishi hē kāfēi?', vi: 'Câu hỏi lựa chọn bắt buộc dùng 还是 (không dùng 或者)' },
          { zh: '你明天去不去学校？', pinyin: 'Nǐ míngtiān qù bu qù xuéxiào?', vi: 'Câu hỏi chính phản: tuyệt đối KHÔNG thêm 吗 ở cuối!' }
        ],
        trap: '⚠️ Trong câu đã có đại từ nghi vấn (什么, 谁, 哪儿) hoặc chính phản (是不是), KHÔNG BAO GIỜ thêm "吗" ở cuối câu!'
      }
    ]
  },
  {
    id: 'zh_particles_de_aspect',
    order: 4,
    icon: '🔗',
    levelRange: 'HSK 1 → HSK 5',
    tier: 'core',
    title: '3 Trợ Từ Kết Cấu (的 · 地 · 得) & 3 Trợ Từ Động Thái (了 · 着 · 过)',
    subtitle: 'Structural Particles (de) & Aspect Particles (le, zhe, guo) Mastery',
    color: 'from-cyan-500 to-teal-600',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40',
    summary:
      'Phân biệt chính xác 3 chữ "de" (的 - định ngữ, 地 - trạng ngữ, 得 - bổ ngữ) và làm chủ trọn vẹn 3 trợ từ thời thể cực khó của Tiếng Trung: 了1 (động thái) vs 了2 (ngữ khí cuối câu), 着 (duy trì trạng thái) và 过 (từng trải).',
    topics: [
      {
        id: 'zh_three_des',
        title: '4.1 Quy Tắc Vàng Phân Biệt 3 Chữ "De": 的 · 地 · 得',
        level: 'HSK 1 → HSK 4',
        formulas: [
          '[Định ngữ / Tính từ / Đại từ] + 的 + DANH TỪ  (我的书, 漂亮的衣服, 昨天买的手机)',
          '[Tính từ / Trạng ngữ] + 地 + ĐỘNG TỪ  (高兴地笑, 认真地学习, 慢慢地走)',
          'ĐỘNG TỪ / TÍNH TỪ + 得 + [Bổ ngữ kết quả/trình độ/khả năng]  (跑得很快, 说得很流利, 高兴得跳起来)'
        ],
        details: [
          'Mẹo nhớ 3 giây: Sau 的 là DANH TỪ; Sau 地 là ĐỘNG TỪ; Sau 得 (đọc de) là MỨC ĐỘ/KẾT QUẢ của hành động đứng trước!',
          'Lưu ý cấu trúc "是 ... 的" (nhấn mạnh thời gian, địa điểm, phương thức của việc ĐÃ xảy ra): 我是昨天坐飞机来的 (Chính là tôi đã đi máy bay đến vào hôm qua).',
          'Khi động từ mang tân ngữ mà muốn đánh giá mức độ bằng 得, PHẢI LẶP ĐỘNG TỪ hoặc đảo tân ngữ lên trước: 说汉语说得很好 (KHÔNG nói 说汉语得很好!).'
        ],
        examples: [
          { zh: '她高兴地唱着自己喜欢的歌，唱得非常好听！', pinyin: 'Tā gāoxìng de chàngzhe zìjǐ xǐhuan de gē, chàng de fēicháng hǎotīng!', vi: 'Cả 3 chữ De trong 1 câu: 高兴地唱 (Trạng+V), 喜欢的歌 (Định+N), 唱得好听 (V+Bổ ngữ)' }
        ],
        trap: '⚠️ Lỗi hay gặp nhất: Viết nhầm "说的很好" -> PHẢI LÀ "说得很好"; hoặc viết "她努力的跑" -> khi bổ nghĩa động từ chạy phải dùng "努力地跑"!'
      },
      {
        id: 'zh_le_zhe_guo',
        title: '4.2 Trợ Từ Động Thái 了 (了1 vs 了2) · 着 (zhe) · 过 (guo)',
        level: 'HSK 1 → HSK 5',
        formulas: [
          '了1 (V + 了 + Số lượng + O): Chỉ hành động ĐÃ HOÀN TẤT (我买了两本书 — Tân ngữ thường có số lượng hoặc từ hạn định)',
          '了2 (Cuối câu ...了): Chỉ SỰ THAY ĐỔI TRẠNG THÁI (trước không vậy, nay vậy: 下雨了 Trời mưa rồi; 我饱了 Tôi no rồi; 快要...了 Sắp... rồi)',
          'Phủ định của 了 là 没(有) + V (BỎ 了!): 我昨天没去 (KHÔNG nói 没去了! Trừ trường hợp "không còn... nữa": 不去了)',
          'V + 着: Hành động/Trạng thái ĐANG DUY TRÌ TỒN TẠI (门开着 Cửa đang mở; 穿着红衣服 Đang mặc áo đỏ; V1着 V2 = Vừa V1 vừa V2)',
          'V + 过: ĐÃ TỪNG trải nghiệm trong quá khứ, nay đã chấm dứt (我去过北京; Phủ định: 没去过, KHÔNG bỏ 过!)'
        ],
        details: [
          'Phân biệt hành động đang diễn ra (正在/在 + V + 呢 — chú trọng quá trình động) với 着 (chú trọng trạng thái tĩnh kéo dài, vd: trên tường treo bức tranh: 墙上挂着一幅画).',
          'So sánh V + 了 + O + 了 (Kéo dài TÍNH ĐẾN NAY và VẪN TIẾP TỤC!): 我学了三年汉语了 = Tôi đã học Tiếng Trung được 3 năm rồi (và vẫn đang học tiếp) ≠ 我学了三年汉语 = Tôi từng học 3 năm (giờ có thể đã ngưng).'
        ],
        examples: [
          { zh: '他去了上海三年了，去年我还去过一次。', pinyin: 'Tā qùle Shànghǎi sān nián le, qùnián wǒ hái qùguo yí cì.', vi: '了...了 (ở đó đến nay 3 năm) vs 过 (từng đi trải nghiệm 1 lần)' },
          { zh: '桌子上放着一杯咖啡，他正在笑着看书呢。', pinyin: 'Zhuōzi shàng fàngzhe yì bēi kāfēi, tā zhèngzài xiàozhe kàn shū ne.', vi: '放着 (trạng thái đặt sẵn), 笑着看书 (vừa cười vừa đọc)' }
        ],
        trap: '⚠️ Hành động lặp đi lặp lại thành thói quen ở quá khứ ("Hồi nhỏ tôi thường đi công viên") KHÔNG dùng 了 mà dùng 常常/以前 + V trần!'
      }
    ]
  },
  {
    id: 'zh_complements_7',
    order: 5,
    icon: '🎯',
    levelRange: 'HSK 2 → HSK 6',
    tier: 'core',
    title: 'Hệ Thống 7 Loại Bổ Ngữ Tiếng Trung Siêu Chi Tiết',
    subtitle: 'Result, Directional (Simple/Compound), Potential, Degree, Duration & Quantity Complements',
    color: 'from-violet-500 to-purple-600',
    badgeClass: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
    summary:
      'Phần ngữ pháp quan trọng bậc nhất để lên HSK 4–6: Bổ ngữ Kết quả (完, 懂, 见, 到, 好), Bổ ngữ Xu hướng đơn & kép (và vị trí đặt tân ngữ), Bổ ngữ Khả năng (得/不), Thời lượng (2 loại có/không tân ngữ) và Động lượng.',
    topics: [
      {
        id: 'zh_result_potential',
        title: '5.1 Bổ ngữ Kết quả (结果补语) & Bổ ngữ Khả năng (可能补语)',
        level: 'HSK 2 → HSK 5',
        formulas: [
          'Bổ ngữ Kết quả: V + 完(xong) / 好(tốt xong) / 懂(hiểu) / 见(thấy) / 到(tới/đạt được) / 会(biết làm) / 错(sai) / 对(đúng) / 清楚(rõ)',
          'Phủ định Kết quả: 没(有) + V + Kết quả (我没听懂 Tôi nghe chưa hiểu; Làm xong rồi: 做完了)',
          'Bổ ngữ Khả năng (Có thể/Không thể đạt được kết quả đó): V + 得 + KQ/XH (Khẳng định)  |  V + 不 + KQ/XH (Phủ định)',
          'Ngoại lệ bất biến: 看得见/看不见 (nhìn thấy nổi/không), 听得懂/听不懂 (nghe hiểu nổi/không), 买得到/买不到, 来得及/来不及 (kịp/không kịp)'
        ],
        details: [
          'Phân biệt cực quan trọng: 没听懂 (Thực tế đã nghe nhưng lúc đó chưa hiểu) ≠ 听不懂 (Khả năng không thể hiểu nổi dù có cố nghe).',
          'Nhóm Bổ ngữ Khả năng hay gặp chỉ có dạng thành ngữ: 受不了 (không chịu nổi), 对不起 (xin lỗi), 来得及/来不及 (kịp/không kịp), 吃得下 (ăn nổi vào bụng).'
        ],
        examples: [
          { zh: '黑板上的字太小了，我看不清楚。', pinyin: 'Hēibǎn shàng de zì tài xiǎo le, wǒ kàn bu qīngchu.', vi: 'Bổ ngữ khả năng phủ định: kàn bu qīngchu (nhìn không rõ nổi)' },
          { zh: '作业做完了吗？—— 还没做完呢。', pinyin: 'Zuòyè zuòwán le ma? — Hái méi zuòwán ne.', vi: 'Bổ ngữ kết quả: zuòwán (làm xong), phủ định dùng 没 (không dùng 不)' }
        ],
        trap: '⚠️ "没看见" (lúc nãy không nhìn thấy) ≠ "看不见" (mắt/khoảng cách không thể nhìn thấy nổi). Đừng nhầm 没 với 不 trong Bổ ngữ Kết quả và Khả năng!'
      },
      {
        id: 'zh_directional_duration',
        title: '5.2 Bổ ngữ Xu hướng Đơn/Kép (趋向补语) & Bổ ngữ Thời lượng / Động lượng',
        level: 'HSK 2 → HSK 6',
        formulas: [
          'Xu hướng đơn: V + 来 (hướng về phía người nói) / 去 (ra xa người nói) — 进来 (vào đây), 出去 (ra kia)',
          'Xu hướng kép: V + 上/下/进/出/回/过/起 + 来/去 — 站起来 (đứng dậy), 拿出来 (lấy ra ngoài), 走过去 (đi qua đó)',
          'VỊ TRÍ TÂN NGỮ (Siêu hay thi!): Tân ngữ ĐỊA ĐIỂM bắt buộc đặt TRƯỚC 来/去 (走进教室来, 回到家去). Tân ngữ ĐỒ VẬT đặt trước hoặc sau 来/去 đều được (nhưng có 了 nên đặt sau: 拿出一本书来)',
          'Nghĩa mở rộng Bổ ngữ Xu hướng HSK 4–6: V + 起来 (bắt đầu/nhớ ra: 哭起来, 想起来, 看起来); V + 下去 (tiếp tục: 说下去, 坚持下去); V + 出来 (nhận ra/tạo ra: 看出来, 写出来)'
        ],
        details: [
          'Bổ ngữ Thời lượng (làm bao lâu): V + 了 + [Thời lượng] + (的) + O (我看了一个小时的书), HOẶC lặp động từ: 看书看了一个小时. Nếu Tân ngữ là Đại từ (我, 他, 你), thời lượng PHẢI đứng SAU đại từ (我等了你半个小时!).',
          'Bổ ngữ Động lượng (bao nhiêu lần): 次 (lần thường), 遍 (lần từ đầu đến cuối trọn vẹn: 读三遍), 趟 (chuyến đi lại), 顿 (bữa/trận), 下 (cái chạm nhẹ).'
        ],
        examples: [
          { zh: '老师走进教室来，请大家把书拿出来。', pinyin: 'Lǎoshī zǒujìn jiàoshì lái, qǐng dàjiā bǎ shū ná chūlái.', vi: 'Địa điểm 教室 kẹp giữa 进 và 来; với 把 thì xu hướng kép đứng cuối!' },
          { zh: '只要坚持下去，你一定会想起来的！', pinyin: 'Zhǐyào jiānchí xiàqù, nǐ yídìng huì xiǎng qǐlái de!', vi: 'Nghĩa trừu tượng HSK 4–5: 坚持下去 (tiếp tục kiên trì), 想起来 (nhớ ra)' }
        ],
        trap: '⚠️ SAI KINH ĐIỂN: "走进来教室" -> ĐỊA ĐIỂM TUYỆT ĐỐI KHÔNG đứng sau 来/去! Phải kẹp giữa: "走进教室来" hoặc "走回宿舍去"!'
      }
    ]
  }
];

export const CHINESE_MEASURE_WORDS = [
  { mw: '个 (gè)', level: 'HSK 1', usage: 'Lượng từ vạn năng: người, quả táo, tháng, ý tưởng', ex: '一个人, 两个苹果, 三个月' },
  { mw: '位 (wèi)', level: 'HSK 2', usage: 'Người (tôn trọng, lịch sự: thầy cô, khách quý)', ex: '一位老师, 各位朋友' },
  { mw: '口 (kǒu)', level: 'HSK 1', usage: 'Thành viên trong gia đình; giếng; ngụm nước', ex: '我家有五口人, 喝一口水' },
  { mw: '本 (běn)', level: 'HSK 1', usage: 'Sách, vở, từ điển, tạp chí (đóng thành quyển)', ex: '一本书, 两本词典' },
  { mw: '张 (zhāng)', level: 'HSK 2', usage: 'Vật phẳng mỏng: giấy, vé, ảnh, bản đồ, bàn, giường, miệng', ex: '一张纸, 一张票, 两张桌子' },
  { mw: '条 (tiáo)', level: 'HSK 2', usage: 'Vật dài mảnh uốn: đường, sông, cá, quần, tin tức', ex: '一条河, 一条鱼, 一条裤子' },
  { mw: '支 / 枝 (zhī)', level: 'HSK 2', usage: 'Vật thẳng cứng hình ống: bút, súng, đội quân, bài hát', ex: '一支笔, 一支队伍' },
  { mw: '只 (zhī)', level: 'HSK 2', usage: 'Động vật nhỏ (chó, mèo, chim) hoặc 1 chiếc trong đôi', ex: '一只小猫, 一只鞋子' },
  { mw: '头 (tóu)', level: 'HSK 3', usage: 'Gia súc cỡ lớn: bò, lợn, voi, lừa', ex: '一头牛, 两头大象' },
  { mw: '匹 (pǐ)', level: 'HSK 3', usage: 'Ngựa, la, sói, hoặc cuộn vải', ex: '一匹白马, 一匹布' },
  { mw: '件 (jiàn)', level: 'HSK 2', usage: 'Quần áo thân trên, sự việc, hành lý', ex: '一件衣服, 一件事, 两件行李' },
  { mw: '双 / 对 (shuāng / duì)', level: 'HSK 2', usage: 'Đôi/Cặp (双: giày, tất, đũa, mắt; 对: vợ chồng, bình hoa)', ex: '一双筷子, 一对夫妻' },
  { mw: '辆 (liàng)', level: 'HSK 2', usage: 'Xe có bánh trên mặt đất (ô tô, xe đạp, xe buýt)', ex: '一辆汽车, 两辆自行车' },
  { mw: '架 (jià)', level: 'HSK 3', usage: 'Máy bay, máy ảnh, đàn piano (có khung giá đỡ)', ex: '一架飞机, 一架钢琴' },
  { mw: '艘 (sōu)', level: 'HSK 5', usage: 'Tàu thủy, tàu ngầm, tàu vũ trụ', ex: '一艘轮船, 一艘宇宙飞船' },
  { mw: '座 (zuò)', level: 'HSK 3', usage: 'Công trình/núi cố định to lớn: núi, cầu, tháp, thành phố', ex: '一座山, 一座桥, 一座城市' },
  { mw: '所 / 家 (suǒ / jiā)', level: 'HSK 3', usage: 'Trường học, bệnh viện (所); cửa hàng, công ty, gia đình (家)', ex: '一所大学, 一家医院, 两家公司' },
  { mw: '门 (mén)', level: 'HSK 3', usage: 'Môn học, ngoại ngữ, kỹ năng, đại bác', ex: '一门外语, 三门课程' },
  { mw: '篇 (piān)', level: 'HSK 3', usage: 'Bài văn, bài báo, luận văn, nhật ký', ex: '一篇文章, 一篇日记' },
  { mw: '首 (shǒu)', level: 'HSK 3', usage: 'Bài hát, bài thơ', ex: '一首歌, 一首古诗' },
  { mw: '场 (chǎng)', level: 'HSK 3', usage: 'Trận đấu, bộ phim, cơn mưa/tuyết, hội nghị', ex: '一场电影, 一场大雨, 一场比赛' },
  { mw: '顿 (dùn)', level: 'HSK 3', usage: 'Bữa ăn; trận (mắng, đánh)', ex: '吃一顿饭, 批评一顿' },
  { mw: '阵 (zhèn)', level: 'HSK 4', usage: 'Cơn gió, tràng pháo tay, tiếng cười thoáng qua', ex: '一阵风, 一阵掌声' },
  { mw: '棵 / 朵 (kē / duǒ)', level: 'HSK 3', usage: 'Cây cối (棵); bông hoa, đám mây (朵)', ex: '一棵大树, 一朵鲜花, 一朵白云' },
  { mw: '颗 (kē)', level: 'HSK 4', usage: 'Hạt tròn nhỏ: ngọc trai, trái tim, ngôi sao, răng', ex: '一颗星星, 一颗心, 一颗牙齿' },
  { mw: '把 (bǎ)', level: 'HSK 2', usage: 'Vật có tay cầm (ghế, ô, dao, chìa khóa) hoặc một nắm', ex: '一把椅子, 一把雨伞, 一把钥匙' },
  { mw: '封 (fēng)', level: 'HSK 3', usage: 'Thư từ, email có niêm phong', ex: '一封信, 一封电子邮件' },
  { mw: '套 (tào)', level: 'HSK 3', usage: 'Bộ (căn hộ, đồ nội thất, sách giáo trình, vest)', ex: '一套房子, 一套教材' }
];
