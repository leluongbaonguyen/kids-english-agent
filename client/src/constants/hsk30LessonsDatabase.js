// HSK 3.0 NEW CURRICULUM 100 SUPER-DETAILED LESSONS & 500 INTERACTIVE EXERCISES
// Structure: Bands 1-3 (Lessons 01-40) | Bands 4-6 (Lessons 41-75) | Bands 7-9 (Lessons 76-100)
import { convertPinyinSentenceToVi } from '../utils/pinyinToVi.js';

export const HSK30_STAGES = [
  {
    id: 'S1',
    label: 'Sơ Cấp (Bậc 1–3)',
    bands: [1, 2, 3],
    count: 40,
    desc: 'Bài 01–40: Tứ thanh biến điệu, bộ thủ chiết tự, lượng từ, bổ ngữ kết quả/xu hướng & giao tiếp nền tảng.',
    badgeClass: 'bg-cyan-500/20 text-cyan-300 border-cyan-400/40'
  },
  {
    id: 'S2',
    label: 'Trung Cấp (Bậc 4–6)',
    bands: [4, 5, 6],
    count: 35,
    desc: 'Bài 41–75: Câu chữ 把/被, bổ ngữ khả năng, liên từ học thuật, phân biệt cặp từ & đời sống số 3.0.',
    badgeClass: 'bg-amber-500/20 text-amber-300 border-amber-400/40'
  },
  {
    id: 'S3',
    label: 'Cao Cấp (Bậc 7–9)',
    bands: [7, 8, 9],
    count: 25,
    desc: 'Bài 76–100: Thành ngữ tứ tự, hư từ nghị luận báo chí, AI – kinh tế xanh & kỹ năng dịch thuật 3.0.',
    badgeClass: 'bg-rose-500/20 text-rose-300 border-rose-400/40'
  }
];

const RAW_HSK30_LESSONS = [
  {
    "id": "hsk30-lesson-001",
    "lessonNumber": 1,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 01: Tứ Thanh Chuẩn (阴平 / 阳平 / 上声 / 去声)",
    "subtitle": "Làm chủ 4 thanh điệu cốt lõi giúp đổi thanh chuẩn không bị nhầm nghĩa",
    "grammarFormula": "Thanh 1 (mā 55 ngang cao) • Thanh 2 (má 35 đi lên) • Thanh 3 (mǎ 214 xuống-lên) • Thanh 4 (mà 51 dứt khoát)",
    "keyTakeaway": "Thanh 3 trong giao tiếp thực tế thường chỉ đọc nửa âm trầm thấp (21) chứ ít khi lên cao hết cỡ trừ khi đứng cuối câu.",
    "focusWords": [
      {
        "zh": "妈",
        "pinyin": "mā",
        "hanViet": "MA",
        "meaning": "mẹ (Thanh 1)"
      },
      {
        "zh": "麻",
        "pinyin": "má",
        "hanViet": "MA",
        "meaning": "cây gai / tê (Thanh 2)"
      },
      {
        "zh": "马",
        "pinyin": "mǎ",
        "hanViet": "MÃ",
        "meaning": "con ngựa (Thanh 3)"
      },
      {
        "zh": "骂",
        "pinyin": "mà",
        "hanViet": "MẠ",
        "meaning": "mắng (Thanh 4)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "妈妈骑马去买麻花。",
        "pinyin": "Māma qí mǎ qù mǎi máhuā.",
        "vi": "Mẹ cưỡi ngựa đi mua bánh quẩy thừng."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "大马跑得真快啊！",
        "pinyin": "Dà mǎ pǎo de zhēn kuài a!",
        "vi": "Con ngựa lớn chạy nhanh thật đấy!"
      }
    ],
    "exercises": [
      {
        "id": "l001-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe âm thanh điệu và chọn chữ mang Thanh 3 (giọng trầm uốn nhẹ):",
        "promptZh": "🔊 Bấm loa nghe âm mẫu",
        "promptPinyin": "Nghe kỹ cao độ giọng trầm uốn nhẹ (Thanh 3)",
        "audioText": "马",
        "options": [
          {
            "id": "A",
            "text": "妈",
            "pinyin": "mā",
            "note": "Thanh 1 - Mẹ"
          },
          {
            "id": "B",
            "text": "麻",
            "pinyin": "má",
            "note": "Thanh 2 - Tê/Gai"
          },
          {
            "id": "C",
            "text": "马",
            "pinyin": "mǎ",
            "note": "Thanh 3 - Con ngựa"
          },
          {
            "id": "D",
            "text": "骂",
            "pinyin": "mà",
            "note": "Thanh 4 - Mắng"
          }
        ],
        "correctIndex": 2,
        "explanation": "马 (mǎ) mang Thanh 3 có đường nét đi xuống trầm (21) rồi hơi nhích lên, khác hẳn 妈 (ngang cao)."
      },
      {
        "id": "l001-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ mang Thanh 1 điền vào câu xưng hô gia đình:",
        "promptZh": "这是我的好___。",
        "promptPinyin": "Zhè shì wǒ de hǎo ___.",
        "audioText": "妈妈",
        "options": [
          {
            "id": "A",
            "text": "妈妈",
            "pinyin": "māma",
            "note": "mẹ (Thanh 1 + nhẹ)"
          },
          {
            "id": "B",
            "text": "马路",
            "pinyin": "mǎlù",
            "note": "đường cái (Thanh 3 + 4)"
          },
          {
            "id": "C",
            "text": "蚂蚁",
            "pinyin": "mǎyǐ",
            "note": "con kiến"
          },
          {
            "id": "D",
            "text": "麻醉",
            "pinyin": "mázuì",
            "note": "gây mê"
          }
        ],
        "correctIndex": 0,
        "explanation": "妈妈 gồm âm đầu thanh 1 ngang cao 55 và âm sau thanh nhẹ không dấu."
      },
      {
        "id": "l001-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Cặp chữ nào dưới đây có thanh mẫu-vận mẫu giống nhau nhưng KHÁC THANH ĐIỆU khiến nghĩa hoàn toàn khác?",
        "promptZh": "Phân biệt thanh điệu chuẩn HSK 3.0",
        "promptPinyin": "shēngdiào qūbié",
        "audioText": "买 (mǎi - mua) vs 卖 (mài - bán)",
        "options": [
          {
            "id": "A",
            "text": "买 (mǎi - mua) vs 卖 (mài - bán)",
            "pinyin": "mǎi / mài",
            "note": "Thanh 3 vs Thanh 4"
          },
          {
            "id": "B",
            "text": "爸爸 vs 父亲",
            "pinyin": "bàba / fùqīn",
            "note": "Khác từ vựng"
          },
          {
            "id": "C",
            "text": "朋友 vs 同学",
            "pinyin": "péngyou / tóngxué",
            "note": "Khác toàn bộ"
          },
          {
            "id": "D",
            "text": "今天 vs 明天",
            "pinyin": "jīntiān / míngtiān",
            "note": "Khác chữ đầu"
          }
        ],
        "correctIndex": 0,
        "explanation": "买 (mǎi, thanh 3) nghĩa là MUA; chỉ cần đổi sang thanh 4 卖 (mài) lập tức thành BÁN!"
      },
      {
        "id": "l001-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép thành câu chuẩn tập đọc 4 thanh điệu:",
        "promptVi": "Mẹ của tôi rất thích cưỡi ngựa trắng.",
        "promptZh": "我妈妈很喜欢骑白马。",
        "promptPinyin": "Wǒ māma hěn xǐhuan qí báimǎ.",
        "audioText": "我妈妈很喜欢骑白马。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我妈妈",
            "pinyin": "Wǒ māma"
          },
          {
            "id": "c1",
            "zh": "很喜欢",
            "pinyin": "hěn xǐhuan"
          },
          {
            "id": "c2",
            "zh": "骑",
            "pinyin": "qí"
          },
          {
            "id": "c3",
            "zh": "白马。",
            "pinyin": "báimǎ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "白马。",
            "pinyin": "báimǎ."
          },
          {
            "id": "c0",
            "zh": "我妈妈",
            "pinyin": "Wǒ māma"
          },
          {
            "id": "c1",
            "zh": "很喜欢",
            "pinyin": "hěn xǐhuan"
          },
          {
            "id": "c2",
            "zh": "骑",
            "pinyin": "qí"
          }
        ],
        "explanation": "Trật tự chuẩn tiếng Trung: Chủ ngữ (我妈妈) + Phó từ mức độ + Động từ tâm lý (很喜欢) + Cụm động-tân (骑白马)."
      },
      {
        "id": "l001-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi người Trung Quốc phát âm Thanh 4 (去声 ví dụ: 是 shì, 看 kàn), âm điệu giống gì trong tiếng Việt?",
        "promptZh": "Đặc trưng Thanh 4",
        "promptPinyin": "Qùshēng (51)",
        "audioText": "Rơi mạnh dứt khoát từ cao xuống thấp",
        "options": [
          {
            "id": "A",
            "text": "Rơi mạnh dứt khoát từ cao xuống thấp",
            "pinyin": "51 cao xuống thấp",
            "note": "Chuẩn xác nhất"
          },
          {
            "id": "B",
            "text": "Đi ngang đều đều trên cao",
            "pinyin": "55 ngang",
            "note": "Là Thanh 1"
          },
          {
            "id": "C",
            "text": "Hơi giống dấu hỏi ngân dài",
            "pinyin": "214",
            "note": "Là Thanh 3"
          },
          {
            "id": "D",
            "text": "Đọc lướt thật nhẹ",
            "pinyin": "thanh nhẹ",
            "note": "Là Khinh thanh"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thanh 4 bắt đầu ở nốt cao nhất (5) rồi rơi thẳng xuống thấp nhất (1) rất dứt khoát, không kéo dài lê thê."
      }
    ]
  },
  {
    "id": "hsk30-lesson-002",
    "lessonNumber": 2,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 02: Quy Tắc Biến Điệu Hai Thanh 3 (3 + 3 → 2 + 3)",
    "subtitle": "Vì sao viết 'nǐ hǎo' nhưng đọc nghe thành 'ní hǎo'?",
    "grammarFormula": "Thanh 3 + Thanh 3 → âm trước biến thành Thanh 2 (35), âm sau giữ nguyên Thanh 3",
    "keyTakeaway": "Pinyin trên sách vở VẪN viết dấu gốc (nǐ hǎo, hěn hǎo), chỉ khi phát âm mới đọc thành ní hǎo, hén hǎo!",
    "focusWords": [
      {
        "zh": "你好",
        "pinyin": "nǐ hǎo (→ ní hǎo)",
        "hanViet": "NHĨ HẢO",
        "meaning": "xin chào"
      },
      {
        "zh": "很好",
        "pinyin": "hěn hǎo (→ hén hǎo)",
        "hanViet": "HẬN HẢO",
        "meaning": "rất tốt"
      },
      {
        "zh": "可以",
        "pinyin": "kěyǐ (→ kéyǐ)",
        "hanViet": "KHẢ DĨ",
        "meaning": "có thể / được"
      },
      {
        "zh": "水果",
        "pinyin": "shuǐguǒ (→ shuíguǒ)",
        "hanViet": "THỦY QUẢ",
        "meaning": "trái cây"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你好！今天的水果很好吃！",
        "pinyin": "Nǐ hǎo! Jīntiān de shuǐguǒ hěn hǎochī!",
        "vi": "Chào bạn! Trái cây hôm nay rất ngon!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我也想买五公斤水果。",
        "pinyin": "Wǒ yě xiǎng mǎi wǔ gōngjīn shuǐguǒ.",
        "vi": "Tôi cũng muốn mua năm cân trái cây."
      }
    ],
    "exercises": [
      {
        "id": "l002-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe từ ghép hai thanh 3 và nhận diện cách đọc biến điệu thực tế:",
        "promptZh": "可以",
        "promptPinyin": "kěyǐ",
        "audioText": "可以",
        "options": [
          {
            "id": "A",
            "text": "Đọc thành ké-yǐ (Thanh 2 + Thanh 3)",
            "pinyin": "kéyǐ",
            "note": "Đúng quy tắc biến điệu"
          },
          {
            "id": "B",
            "text": "Đọc giữ nguyên hai dấu hỏi nặng",
            "pinyin": "kě-yǐ",
            "note": "Gây ngượng khẩu hình"
          },
          {
            "id": "C",
            "text": "Đọc thành kê-yì",
            "pinyin": "kēyì",
            "note": "Sai thanh điệu"
          },
          {
            "id": "D",
            "text": "Đọc thành kè-yǐ",
            "pinyin": "kèyǐ",
            "note": "Sai biến điệu"
          }
        ],
        "correctIndex": 0,
        "explanation": "Hai âm Thanh 3 đi liền nhau bắt buộc nâng âm đầu thành Thanh 2 (kěyǐ → kéyǐ)."
      },
      {
        "id": "l002-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Cụm từ nào dưới đây CÓ XẢY RA biến điệu Thanh 3 + Thanh 3?",
        "promptZh": "Tìm cặp biến điệu 3+3",
        "promptPinyin": "biàndiào cí",
        "audioText": "很冷 (hěn lěng)",
        "options": [
          {
            "id": "A",
            "text": "很冷 (hěn lěng)",
            "pinyin": "hén lěng",
            "note": "Cả hai chữ gốc Thanh 3"
          },
          {
            "id": "B",
            "text": "很高 (hěn gāo)",
            "pinyin": "hěn gāo",
            "note": "Thanh 3 + Thanh 1"
          },
          {
            "id": "C",
            "text": "很忙 (hěn máng)",
            "pinyin": "hěn máng",
            "note": "Thanh 3 + Thanh 2"
          },
          {
            "id": "D",
            "text": "很累 (hěn lèi)",
            "pinyin": "hěn lèi",
            "note": "Thanh 3 + Thanh 4"
          }
        ],
        "correctIndex": 0,
        "explanation": "冷 (lěng) mang Thanh 3 giống 很 (hěn) nên đọc thành hén lěng; trước Thanh 1/2/4 chỉ đọc nửa Thanh 3 trầm."
      },
      {
        "id": "l002-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Với cụm 3 âm Thanh 3 đi liền như 我很好 (wǒ hěn hǎo), người bản xứ ngắt nhịp biến điệu thế nào?",
        "promptZh": "Biến điệu chuỗi 3 âm Thanh 3",
        "promptPinyin": "wǒ hěn hǎo",
        "audioText": "wǒ [nhẹ] + hén + hǎo (nhóm 1+2)",
        "options": [
          {
            "id": "A",
            "text": "wǒ [nhẹ] + hén + hǎo (nhóm 1+2)",
            "pinyin": "wó hén hǎo / wǒ hén hǎo",
            "note": "Tự nhiên nhất"
          },
          {
            "id": "B",
            "text": "Đọc cả 3 thành thanh 1 ngang",
            "pinyin": "wō hēn hāo",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "Đọc cả 3 thành thanh 4",
            "pinyin": "wò hèn hào",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "D",
            "text": "Tách từng chữ đứng yên",
            "pinyin": "wǒ / hěn / hǎo",
            "note": "Không tự nhiên"
          }
        ],
        "correctIndex": 0,
        "explanation": "Với 我很好 (cấu trúc Chủ ngữ + [Phó từ + Tính từ]), hai chữ sau gắn kết nên 很 biến rõ thành hén: wó/wǒ hén hǎo."
      },
      {
        "id": "l002-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Sắp xếp thành câu chào hỏi ứng dụng biến điệu:",
        "promptVi": "Xin chào! Tôi cũng có thể uống nước.",
        "promptZh": "你好！我也可以喝水。",
        "promptPinyin": "Nǐ hǎo! Wǒ yě kěyǐ hē shuǐ.",
        "audioText": "你好！我也可以喝水。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "你好！",
            "pinyin": "Nǐ hǎo!"
          },
          {
            "id": "c1",
            "zh": "我也",
            "pinyin": "Wǒ yě"
          },
          {
            "id": "c2",
            "zh": "可以",
            "pinyin": "kěyǐ"
          },
          {
            "id": "c3",
            "zh": "喝水。",
            "pinyin": "hē shuǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "我也",
            "pinyin": "Wǒ yě"
          },
          {
            "id": "c0",
            "zh": "你好！",
            "pinyin": "Nǐ hǎo!"
          },
          {
            "id": "c2",
            "zh": "可以",
            "pinyin": "kěyǐ"
          },
          {
            "id": "c3",
            "zh": "喝水。",
            "pinyin": "hē shuǐ."
          }
        ],
        "explanation": "Câu chuẩn ghép đúng thành phần là: 你好！我也 + 可以 + 喝水。(Chú ý chuỗi 我 cũng 可以 đều chứa Thanh 3!)."
      },
      {
        "id": "l002-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Trong viết Pinyin tiêu chuẩn HSK 3.0, khi viết phiên âm của '你好', ta viết thế nào?",
        "promptZh": "Chuẩn chính tả Pinyin 3.0",
        "promptPinyin": "nǐ hǎo vs ní hǎo",
        "audioText": "Vẫn viết thanh gốc là 'nǐ hǎo'",
        "options": [
          {
            "id": "A",
            "text": "Vẫn viết thanh gốc là 'nǐ hǎo'",
            "pinyin": "nǐ hǎo",
            "note": "Chuẩn mực HSK"
          },
          {
            "id": "B",
            "text": "Phải sửa chính tả thành 'ní hǎo'",
            "pinyin": "ní hǎo",
            "note": "Sai quy ước từ điển"
          },
          {
            "id": "C",
            "text": "Bỏ hết dấu đi cho gọn",
            "pinyin": "ni hao",
            "note": "Không chuẩn HSK"
          },
          {
            "id": "D",
            "text": "Đổi thành nī hào",
            "pinyin": "nī hào",
            "note": "Sai thanh"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ điển và đề thi HSK luôn ghi THANH GỐC (nǐ hǎo, mǎyǐ, shuǐguǒ), người đọc tự áp dụng biến điệu khi phát âm."
      }
    ]
  },
  {
    "id": "hsk30-lesson-003",
    "lessonNumber": 3,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 03: Quy Tắc Biến Điệu Của 不 (bù → bú) & 一 (yī → yí / yì)",
    "subtitle": "Hai 'tắc kè hoa' âm thanh quan trọng nhất HSK Sơ cấp",
    "grammarFormula": "不 đứng trước Thanh 4 → đọc bú (bú shì, bú qù) • 一: đếm = yī | trước T4 = yí | trước T1/2/3 = yì",
    "keyTakeaway": "Nhớ mẹo vàng 3 giây: hễ gặp chữ đằng sau là Thanh 4 (dấu huyền nặng đi xuống) thì cả 不 và 一 đều bật lên dấu sắc (bú / yí)!",
    "focusWords": [
      {
        "zh": "不是",
        "pinyin": "bú shì",
        "hanViet": "BẤT THỊ",
        "meaning": "không phải"
      },
      {
        "zh": "不去",
        "pinyin": "bú qù",
        "hanViet": "BẤT KHỨ",
        "meaning": "không đi"
      },
      {
        "zh": "一个",
        "pinyin": "yí gè",
        "hanViet": "NHẤT CÁ",
        "meaning": "một cái"
      },
      {
        "zh": "一起",
        "pinyin": "yìqǐ",
        "hanViet": "NHẤT KHỞI",
        "meaning": "cùng nhau"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这不是我的茶，我不想喝。",
        "pinyin": "Zhè bú shì wǒ de chá, wǒ bù xiǎng hē.",
        "vi": "Đây không phải trà của tôi, tôi không muốn uống."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "没关系，我们一起去买一杯水吧。",
        "pinyin": "Méi guānxi, wǒmen yìqǐ qù mǎi yì bēi shuǐ ba.",
        "vi": "Không sao đâu, chúng ta cùng nhau đi mua một cốc nước nhé."
      }
    ],
    "exercises": [
      {
        "id": "l003-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định cách đọc đúng của từ '不去' (không đi):",
        "promptZh": "不去",
        "promptPinyin": "bú qù",
        "audioText": "不去",
        "options": [
          {
            "id": "A",
            "text": "bú qù (biến thành Thanh 2)",
            "pinyin": "bú qù",
            "note": "Vì qù là Thanh 4"
          },
          {
            "id": "B",
            "text": "bù qù (giữ Thanh 4)",
            "pinyin": "bù qù",
            "note": "Sai biến điệu"
          },
          {
            "id": "C",
            "text": "bū qù (biến Thanh 1)",
            "pinyin": "bū qù",
            "note": "Sai quy tắc"
          },
          {
            "id": "D",
            "text": "bǔ qù (biến Thanh 3)",
            "pinyin": "bǔ qù",
            "note": "Sai quy tắc"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 去 (qù) mang Thanh 4 nên chữ 不 đứng trước biến điệu thành bú qù!"
      },
      {
        "id": "l003-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Cách đọc Pinyin nào sau đây là CHÍNH XÁC cho '一' trong cụm từ?",
        "promptZh": "Kiểm tra biến điệu 一",
        "promptPinyin": "yī biàndiào",
        "audioText": "一样 đọc yíyàng; 一天 đọc yìtiān; 第一 đọc dì-yī",
        "options": [
          {
            "id": "A",
            "text": "一样 đọc yíyàng; 一天 đọc yìtiān; 第一 đọc dì-yī",
            "pinyin": "yíyàng / yìtiān / dì-yī",
            "note": "Chính xác cả 3!"
          },
          {
            "id": "B",
            "text": "一样 đọc yīyàng; 第一 đọc dì-yì",
            "pinyin": "yīyàng / dì-yì",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "一天 đọc yí tiān; 一起 đọc yī qǐ",
            "pinyin": "yí tiān / yī qǐ",
            "note": "Sai trước T1 & T3"
          },
          {
            "id": "D",
            "text": "Không bao giờ đọc đổi dấu",
            "pinyin": "luôn là yī",
            "note": "Sai chuẩn Bắc Kinh"
          }
        ],
        "correctIndex": 0,
        "explanation": "样 (yàng - T4) → yíyàng; 天 (tiān - T1) → yìtiān; số thứ tự 第一 đọc thanh gốc dì-yī!"
      },
      {
        "id": "l003-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu hỏi chính phản '是不是 (shì bu shì)', chữ 不 được đọc thế nào?",
        "promptZh": "Biến điệu khi nằm giữa A不A",
        "promptPinyin": "V 不 V",
        "audioText": "Đọc thanh nhẹ 'bu' (shì bu shì)",
        "options": [
          {
            "id": "A",
            "text": "Đọc thanh nhẹ 'bu' (shì bu shì)",
            "pinyin": "thanh nhẹ",
            "note": "Chuẩn ngữ âm HSK 3.0"
          },
          {
            "id": "B",
            "text": "Đọc thành bú rất to",
            "pinyin": "shì bú shì",
            "note": "Quá nặng nề"
          },
          {
            "id": "C",
            "text": "Đọc thành bù",
            "pinyin": "shì bù shì",
            "note": "Ít dùng trong khẩu ngữ"
          },
          {
            "id": "D",
            "text": "Lược bỏ luôn chữ 不",
            "pinyin": "shì shì",
            "note": "Sai cấu trúc"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi kẹp giữa hai động từ lặp lại (去不去 qù bu qù, 买不买 mǎi bu mǎi), 不 đọc lướt thanh nhẹ!"
      },
      {
        "id": "l003-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép các mảnh từ sử dụng đúng biến điệu 不 và 一:",
        "promptVi": "Anh ấy không đi xem phim cùng chúng tôi.",
        "promptZh": "他不去和我们一起看电影。",
        "promptPinyin": "Tā bú qù hé wǒmen yìqǐ kàn diànyǐng.",
        "audioText": "他不去和我们一起看电影。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "他",
            "pinyin": "Tā"
          },
          {
            "id": "c1",
            "zh": "不去",
            "pinyin": "bú qù"
          },
          {
            "id": "c2",
            "zh": "和我们一起",
            "pinyin": "hé wǒmen yìqǐ"
          },
          {
            "id": "c3",
            "zh": "看电影。",
            "pinyin": "kàn diànyǐng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "不去",
            "pinyin": "bú qù"
          },
          {
            "id": "c3",
            "zh": "看电影。",
            "pinyin": "kàn diànyǐng."
          },
          {
            "id": "c2",
            "zh": "和我们一起",
            "pinyin": "hé wǒmen yìqǐ"
          },
          {
            "id": "c0",
            "zh": "他",
            "pinyin": "Tā"
          }
        ],
        "explanation": "不去 đọc bú qù (trước T4), 一起 đọc yìqǐ (trước T3)."
      },
      {
        "id": "l003-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn cặp đọc ĐÚNG cả hai từ trong thực tế giao tiếp:",
        "promptZh": "Ứng dụng cặp 不 & 一",
        "promptPinyin": "zhèngquè dúyīn",
        "audioText": "不对 (bú duì) & 一定 (yídìng)",
        "options": [
          {
            "id": "A",
            "text": "不对 (bú duì) & 一定 (yídìng)",
            "pinyin": "bú duì / yídìng",
            "note": "Cả 对 và 定 đều là Thanh 4"
          },
          {
            "id": "B",
            "text": "不对 (bù duì) & 一定 (yìdìng)",
            "pinyin": "bù duì / yìdìng",
            "note": "Thiếu biến điệu"
          },
          {
            "id": "C",
            "text": "不知道 (bú zhīdào) & 一直 (yīzhí)",
            "pinyin": "bú zhīdào / yīzhí",
            "note": "知 là T1 nên 不 giữ bù, 直 là T2 nên 一 đọc yì"
          },
          {
            "id": "D",
            "text": "好看 (háo kàn) & 一年 (yí nián)",
            "pinyin": "háo kàn / yí nián",
            "note": "Sai quy tắc"
          }
        ],
        "correctIndex": 0,
        "explanation": "对 (duì) và 定 (dìng) đều mang Thanh 4 nên kéo cả 不 và 一 biến lên Thanh 2 (bú duì, yídìng)."
      }
    ]
  },
  {
    "id": "hsk30-lesson-004",
    "lessonNumber": 4,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 04: Phân Biệt Âm Bật Hơi (b/p, d/t, g/k, z/c, zh/ch, j/q)",
    "subtitle": "Luyện luồng hơi mạnh giúp phát âm chuẩn như phát thanh viên",
    "grammarFormula": "Không bật hơi: b, d, g, z, zh, j  |  Bật luồng hơi mạnh từ miệng: p, t, k, c, ch, q",
    "keyTakeaway": "Đặt tờ giấy mỏng trước miệng: đọc b/d/g tờ giấy đứng yên; đọc p/t/k tờ giấy phải bay phấp phới!",
    "focusWords": [
      {
        "zh": "爸爸 / 怕",
        "pinyin": "bàba / pà",
        "hanViet": "BA / PHẠ",
        "meaning": "bố vs sợ"
      },
      {
        "zh": "大 / 他",
        "pinyin": "dà / tā",
        "hanViet": "ĐẠI / THA",
        "meaning": "to lớn vs anh ấy"
      },
      {
        "zh": "哥哥 / 可乐",
        "pinyin": "gēge / kělè",
        "hanViet": "CA / KHẢ LẠC",
        "meaning": "anh trai vs coca"
      },
      {
        "zh": "请 / 进",
        "pinyin": "qǐng / jìn",
        "hanViet": "THỈNH / TIẾN",
        "meaning": "xin mời vs đi vào"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请问，他哥哥去北京了吗？",
        "pinyin": "Qǐngwèn, tā gēge qù Běijīng le ma?",
        "vi": "Xin hỏi, anh trai của cậu ấy đi Bắc Kinh rồi chưa?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "去了，爸爸陪他一起去的。",
        "pinyin": "Qù le, bàba péi tā yìqǐ qù de.",
        "vi": "Đi rồi, bố đi cùng cậu ấy đấy."
      }
    ],
    "exercises": [
      {
        "id": "l004-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe âm bật hơi mạnh từ vòm miệng và chọn chữ đúng với 'mời / xin':",
        "promptZh": "请",
        "promptPinyin": "qǐng",
        "audioText": "请",
        "options": [
          {
            "id": "A",
            "text": "请 (qǐng - bật hơi: mời)",
            "pinyin": "qǐng",
            "note": "Âm q bật hơi mạnh"
          },
          {
            "id": "B",
            "text": "进 (jìn - không bật hơi: vào)",
            "pinyin": "jìn",
            "note": "Âm j không bật hơi"
          },
          {
            "id": "C",
            "text": "听 (tīng - nghe)",
            "pinyin": "tīng",
            "note": "Âm t khác vần"
          },
          {
            "id": "D",
            "text": "看 (kàn - nhìn)",
            "pinyin": "kàn",
            "note": "Khác từ"
          }
        ],
        "correctIndex": 0,
        "explanation": "Hãy để ý độ đẩy hơi: 請 (qǐng - bật luồng gió) tạo nên sự khác biệt rõ rệt với 进 (jìn)."
      },
      {
        "id": "l004-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Cặp chữ nào ĐỀU bắt đầu bằng phụ âm BẬT HƠI (khí thoát ra mạnh)?",
        "promptZh": "Nhận diện phụ âm bật hơi",
        "promptPinyin": "sòngqìyīn",
        "audioText": "茶 (chá) • 咖啡 (kāfēi) • 苹果 (píngguǒ)",
        "options": [
          {
            "id": "A",
            "text": "茶 (chá) • 咖啡 (kāfēi) • 苹果 (píngguǒ)",
            "pinyin": "ch / k / p",
            "note": "Cả 3 đều bật hơi!"
          },
          {
            "id": "B",
            "text": "菜 (cài) • 哥哥 (gēge) • 椅子 (yǐzi)",
            "pinyin": "c / g / y",
            "note": "g không bật hơi"
          },
          {
            "id": "C",
            "text": "水 (shuǐ) • 书 (shū) • 米饭 (mǐfàn)",
            "pinyin": "sh / sh / m",
            "note": "Không thuộc nhóm tắc bật hơi"
          },
          {
            "id": "D",
            "text": "大 (dà) • 八 (bā) • 家 (jiā)",
            "pinyin": "d / b / j",
            "note": "Nhóm không bật hơi"
          }
        ],
        "correctIndex": 0,
        "explanation": "ch (chá), k (kāfēi), p (píngguǒ) đều nằm trong bộ 6 âm bật hơi chuẩn p/t/k/q/ch/c."
      },
      {
        "id": "l004-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu đọc '他' (tā - anh ấy) mà quên bật hơi nhẹ, người nghe dễ nhầm sang chữ gì?",
        "promptZh": "Nhầm lẫn mất bật hơi",
        "promptPinyin": "t vs d",
        "audioText": "Nhầm sang dā (搭 - đáp/dựng)",
        "options": [
          {
            "id": "A",
            "text": "Nhầm sang dā (搭 - đáp/dựng)",
            "pinyin": "dā",
            "note": "t mất bật hơi giống d tiếng Trung"
          },
          {
            "id": "B",
            "text": "Nhầm sang gā",
            "pinyin": "gā",
            "note": "Khác vị trí lưỡi"
          },
          {
            "id": "C",
            "text": "Nhầm sang shā",
            "pinyin": "shā",
            "note": "Khác hoàn toàn"
          },
          {
            "id": "D",
            "text": "Không bao giờ nhầm",
            "pinyin": "giống hệt nhau",
            "note": "Sai lầm nghiêm trọng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Âm 'd' tiếng Trung thực chất đọc giống chữ 't' không bật hơi tiếng Việt; còn 't' tiếng Trung phải bật 'th+hơi mạnh'!"
      },
      {
        "id": "l004-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu giao tiếp chứa đầy đủ cặp bật hơi/không bật hơi:",
        "promptVi": "Mời vào, bạn muốn uống trà hay uống cà phê?",
        "promptZh": "请进，你想喝茶还是喝咖啡？",
        "promptPinyin": "Qǐng jìn, nǐ xiǎng hē chá háishi hē kāfēi?",
        "audioText": "请进，你想喝茶还是喝咖啡？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请进，",
            "pinyin": "Qǐng jìn,"
          },
          {
            "id": "c1",
            "zh": "你想",
            "pinyin": "nǐ xiǎng"
          },
          {
            "id": "c2",
            "zh": "喝茶",
            "pinyin": "hē chá"
          },
          {
            "id": "c3",
            "zh": "还是喝咖啡？",
            "pinyin": "háishi hē kāfēi?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "请进，",
            "pinyin": "Qǐng jìn,"
          },
          {
            "id": "c3",
            "zh": "还是喝咖啡？",
            "pinyin": "háishi hē kāfēi?"
          },
          {
            "id": "c2",
            "zh": "喝茶",
            "pinyin": "hē chá"
          },
          {
            "id": "c1",
            "zh": "你想",
            "pinyin": "nǐ xiǎng"
          }
        ],
        "explanation": "Luyện mượt: 请 (bật hơi q) + 进 (không bật j) + 茶 (bật ch) + 咖啡 (bật k)."
      },
      {
        "id": "l004-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chữ 'b' trong '爸爸 (bàba)' người Việt cần phát âm thế nào mới CHUẨN Bắc Kinh?",
        "promptZh": "Mẹo phát âm phụ âm 'b' trong Hán ngữ",
        "promptPinyin": "b = âm p không bật hơi",
        "audioText": "Đọc môi mím nhẹ giống chữ 'p' không bật hơi (không rung 'bờ' như tiếng Việt)",
        "options": [
          {
            "id": "A",
            "text": "Đọc môi mím nhẹ giống chữ 'p' không bật hơi (không rung 'bờ' như tiếng Việt)",
            "pinyin": "môi khép không bật hơi",
            "note": "Đúng chuẩn Phổ thông"
          },
          {
            "id": "B",
            "text": "Đọc rung mạnh giống chữ 'bò' tiếng Việt",
            "pinyin": "bò tiếng Việt",
            "note": "Dễ bị ngọng âm địa phương"
          },
          {
            "id": "C",
            "text": "Thổi luồng gió mạnh như chữ p tiếng Anh",
            "pinyin": "ph tiếng Anh",
            "note": "Bị biến thành 怕 pà!"
          },
          {
            "id": "D",
            "text": "Đọc thành âm v",
            "pinyin": "v",
            "note": "Sai hoàn toàn"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong Hán ngữ, 'b' là âm hai môi VÔ THANH không bật hơi, nhẹ hơn chữ 'b' hữu thanh của tiếng Việt rất nhiều."
      }
    ]
  },
  {
    "id": "hsk30-lesson-005",
    "lessonNumber": 5,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 05: Nhóm Âm Đầu Lưỡi (z / c / s) & Uốn Lưỡi (zh / ch / sh / r)",
    "subtitle": "Bí quyết phân biệt 四 (sì = 4) và 十 (shí = 10) chuẩn 100%",
    "grammarFormula": "z / c / s: đầu lưỡi chạm mặt sau răng trên phẳng • zh / ch / sh / r: cong đầu lưỡi lên ngạc cứng",
    "keyTakeaway": "Nhớ: 'i' sau z/c/s đọc là âm 'ư răng' (tư/xư); 'i' sau zh/ch/sh/r đọc là 'ư cuộn lưỡi' (trư/sư) — KHÔNG BAO GIỜ đọc là 'i'!",
    "focusWords": [
      {
        "zh": "四 / 十",
        "pinyin": "sì / shí",
        "hanViet": "TỨ / THẬP",
        "meaning": "số 4 vs số 10"
      },
      {
        "zh": "老师 / 早",
        "pinyin": "lǎoshī / zǎo",
        "hanViet": "LÃO SƯ / TẢO",
        "meaning": "thầy cô giáo vs sớm"
      },
      {
        "zh": "汉字 / 吃",
        "pinyin": "Hànzì / chī",
        "hanViet": "HÁN TỰ / NGẬT",
        "meaning": "chữ Hán vs ăn"
      },
      {
        "zh": "热 / 人",
        "pinyin": "rè / rén",
        "hanViet": "NHIỆT / NHÂN",
        "meaning": "nóng vs con người"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "老师早上好！现在十点四十分了。",
        "pinyin": "Lǎoshī zǎoshang hǎo! Xiànzài shí diǎn sìshí fēn le.",
        "vi": "Chào buổi sáng cô giáo! Bây giờ là 10 giờ 40 phút rồi ạ."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "谢谢，请坐！今天教室很热吗？",
        "pinyin": "Xièxie, qǐng zuò! Jīntiān jiàoshì hěn rè ma?",
        "vi": "Cảm ơn em, mời ngồi! Hôm nay phòng học nóng lắm không?"
      }
    ],
    "exercises": [
      {
        "id": "l005-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe kỹ âm đầu uốn lưỡi và chọn đúng chữ 'số 10':",
        "promptZh": "十",
        "promptPinyin": "shí",
        "audioText": "十",
        "options": [
          {
            "id": "A",
            "text": "十 (shí - cong lưỡi, thanh 2)",
            "pinyin": "shí",
            "note": "Âm sh cong lưỡi"
          },
          {
            "id": "B",
            "text": "四 (sì - thẳng lưỡi, thanh 4)",
            "pinyin": "sì",
            "note": "Âm s thẳng lưỡi"
          },
          {
            "id": "C",
            "text": "是 (shì - là)",
            "pinyin": "shì",
            "note": "Thanh 4 rơi xuống"
          },
          {
            "id": "D",
            "text": "吃 (chī - ăn)",
            "pinyin": "chī",
            "note": "Âm ch bật hơi"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp mua bán, nhầm giữa 4 (sì - thẳng lưỡi xuống) và 10 (shí - cong lưỡi đi lên) rất dễ gây hiểu lầm giá tiền!"
      },
      {
        "id": "l005-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nguyên âm 'i' trong từ 老师 (lǎoshī) và 认识 (rènshi) được đọc theo âm nào?",
        "promptZh": "Âm đỉnh đầu lưỡi đặc biệt",
        "promptPinyin": "-i đặc biệt",
        "audioText": "Đọc âm 'ư' cong lưỡi, tuyệt đối không đọc thành 'lảo si'",
        "options": [
          {
            "id": "A",
            "text": "Đọc âm 'ư' cong lưỡi, tuyệt đối không đọc thành 'lảo si'",
            "pinyin": "âm 'ư' cong lưỡi",
            "note": "Chuẩn ngữ âm Bắc Kinh"
          },
          {
            "id": "B",
            "text": "Đọc thành chữ 'i' y chang tiếng Việt (lảo si)",
            "pinyin": "âm i",
            "note": "Sai kinh điển của người Việt"
          },
          {
            "id": "C",
            "text": "Đọc thành âm 'ơ'",
            "pinyin": "âm ơ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câm không đọc",
            "pinyin": "không đọc",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "7 vận mẫu đi sau zh/ch/sh/r và z/c/s đều viết là 'i' nhưng phát âm gần như nguyên âm đóng 'ư' kéo dài từ dây thanh."
      },
      {
        "id": "l005-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Điền cặp chữ tương ứng với '14' và '40' để phân biệt nhịp uốn lưỡi:",
        "promptZh": "Bài luyện lưỡi kinh điển",
        "promptPinyin": "shísì vs sìshí",
        "audioText": "十四 (14 - shísì) & 四十 (40 - sìshí)",
        "options": [
          {
            "id": "A",
            "text": "十四 (14 - shísì) & 四十 (40 - sìshí)",
            "pinyin": "shísì / sìshí",
            "note": "Chuẩn xác 100%"
          },
          {
            "id": "B",
            "text": "四十 (14) & 十四 (40)",
            "pinyin": "ngược nhau",
            "note": "Sai số"
          },
          {
            "id": "C",
            "text": "四十 (104)",
            "pinyin": "104",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "十十四 (24)",
            "pinyin": "sai cách ghép số",
            "note": "Sai quy tắc"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thập đứng trước là 14 (10+4: shísì), Tứ đứng trước là 40 (4x10: sìshí)."
      },
      {
        "id": "l005-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu sử dụng cả âm uốn lưỡi và đầu lưỡi phẳng:",
        "promptVi": "Thầy giáo người Trung Quốc rất thích ăn sủi cảo nóng.",
        "promptZh": "中国老师很喜欢吃热饺子。",
        "promptPinyin": "Zhōngguó lǎoshī hěn xǐhuan chī rè jiǎozi.",
        "audioText": "中国老师很喜欢吃热饺子。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "中国老师",
            "pinyin": "Zhōngguó lǎoshī"
          },
          {
            "id": "c1",
            "zh": "很喜欢",
            "pinyin": "hěn xǐhuan"
          },
          {
            "id": "c2",
            "zh": "吃",
            "pinyin": "chī"
          },
          {
            "id": "c3",
            "zh": "热饺子。",
            "pinyin": "rè jiǎozi."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "很喜欢",
            "pinyin": "hěn xǐhuan"
          },
          {
            "id": "c0",
            "zh": "中国老师",
            "pinyin": "Zhōngguó lǎoshī"
          },
          {
            "id": "c3",
            "zh": "热饺子。",
            "pinyin": "rè jiǎozi."
          },
          {
            "id": "c2",
            "zh": "吃",
            "pinyin": "chī"
          }
        ],
        "explanation": "Luyện 3 âm uốn lưỡi liên tiếp: 中 (zh), 老(师 sh), 吃 (ch), 热 (r) và 字 phẳng (子 zi)."
      },
      {
        "id": "l005-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với âm 'r' trong '热 (rè)' và '日 (rì)', miệng đặt thế nào?",
        "promptZh": "Khẩu hình âm r Hán ngữ",
        "promptPinyin": "phát âm 'r'",
        "audioText": "Cong đầu lưỡi gần ngạc cứng, KHÔNG rung bần bật như chữ R tiếng Việt",
        "options": [
          {
            "id": "A",
            "text": "Cong đầu lưỡi gần ngạc cứng, KHÔNG rung bần bật như chữ R tiếng Việt",
            "pinyin": "cong lưỡi mượt không rung",
            "note": "Chuẩn Phổ thông"
          },
          {
            "id": "B",
            "text": "Rung đầu lưỡi liên hồi 'r-r-r'",
            "pinyin": "r rung",
            "note": "Nghe rất gắt, không chuẩn Bắc Kinh"
          },
          {
            "id": "C",
            "text": "Đọc thành chữ 'dờ'",
            "pinyin": "dờ",
            "note": "Là âm d/z địa phương"
          },
          {
            "id": "D",
            "text": "Đọc thành 'lờ'",
            "pinyin": "lờ",
            "note": "Ngọng r/l"
          }
        ],
        "correctIndex": 0,
        "explanation": "Âm r Bắc Kinh giống âm đầu lưỡi cong mượt ở gần vòm trên và rung dây thanh nhẹ, không rung đầu lưỡi."
      }
    ]
  },
  {
    "id": "hsk30-lesson-006",
    "lessonNumber": 6,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 06: Cặp Vần 'u' vs 'ü' & Quy Tắc Tẩy 2 Chấm Sau j/q/x/y",
    "subtitle": "Giải mã bí mật vì sao '去 (qù)' viết 'u' mà đọc tròn môi 'uy'!",
    "grammarFormula": "ü giữ 2 chấm sau n/l (nǚ, lǜ)  |  ü BỎ 2 chấm khi đi sau j / q / x / y → viết ju / qu / xu / yu NHƯNG VẪN ĐỌC 'uy'!",
    "keyTakeaway": "Gặp j, q, x, y đứng trước 'u', 100% phải chu tròn môi đọc là 'uy' (jū = chyu, qù = khuy, xǔ = xuy, yú = uy)!",
    "focusWords": [
      {
        "zh": "女",
        "pinyin": "nǚ",
        "hanViet": "NỮ",
        "meaning": "nữ giới / con gái"
      },
      {
        "zh": "绿",
        "pinyin": "lǜ",
        "hanViet": "LỤC",
        "meaning": "màu xanh lá"
      },
      {
        "zh": "去",
        "pinyin": "qù",
        "hanViet": "KHỨ",
        "meaning": "đi"
      },
      {
        "zh": "下雨",
        "pinyin": "xiàyǔ",
        "hanViet": "HẠ VŨ",
        "meaning": "trời mưa"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请问，你喜欢穿绿色的裙子吗？",
        "pinyin": "Qǐngwèn, nǐ xǐhuan chuān lǜsè de qúnzi ma?",
        "vi": "Xin hỏi, bạn thích mặc váy màu xanh lá không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "外面下雨了，我今天不去公园了。",
        "pinyin": "Wàimiàn xiàyǔ le, wǒ jīntiān bú qù gōngyuán le.",
        "vi": "Bên ngoài trời mưa rồi, hôm nay tôi không đi công viên nữa."
      }
    ],
    "exercises": [
      {
        "id": "l006-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe phát âm tròn môi 'uy' sau chữ q và chọn đúng chữ:",
        "promptZh": "去",
        "promptPinyin": "qù",
        "audioText": "去",
        "options": [
          {
            "id": "A",
            "text": "去 (qù - đọc tròn môi 'khuy')",
            "pinyin": "qù",
            "note": "Sau q bắt buộc là vần ü"
          },
          {
            "id": "B",
            "text": "住 (zhù - đọc 'chu' thường)",
            "pinyin": "zhù",
            "note": "Sau zh là u thường"
          },
          {
            "id": "C",
            "text": "书 (shū - sách)",
            "pinyin": "shū",
            "note": "Sau sh là u thường"
          },
          {
            "id": "D",
            "text": "路 (lù - đường)",
            "pinyin": "lù",
            "note": "Sau l viết u đọc u"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vì j/q/x KHÔNG BAO GIỜ kết hợp được với vần u thường, nên mọi chữ ju/qu/xu thực chất đều là j+ü, q+ü, x+ü!"
      },
      {
        "id": "l006-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Từ nào dưới đây CÓ chứa vận mẫu tròn môi 'ü' dù KHÔNG ghi 2 chấm trên đầu?",
        "promptZh": "Tìm chữ chứa ü ẩn dấu",
        "promptPinyin": "yǐncáng de ü",
        "audioText": "鱼 (yú - con cá)",
        "options": [
          {
            "id": "A",
            "text": "鱼 (yú - con cá)",
            "pinyin": "y + ü → yú",
            "note": "Sau y là ü bỏ 2 chấm!"
          },
          {
            "id": "B",
            "text": "五 (wǔ - số 5)",
            "pinyin": "w + u → wǔ",
            "note": "Sau w là u thường"
          },
          {
            "id": "C",
            "text": "书 (shū - sách)",
            "pinyin": "sh + u → shū",
            "note": "u thường"
          },
          {
            "id": "D",
            "text": "不 (bù - không)",
            "pinyin": "b + u → bù",
            "note": "u thường"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ quy tắc kim cương: j, q, x, y gặp ü sẽ lấy mất cặp kính (2 chấm), còn 鱼 (yú) vẫn phải đọc chu môi giống 月 (yuè)!"
      },
      {
        "id": "l006-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Tại sao chữ 绿 (lǜ - xanh lá) và 路 (lù - đường) bắt buộc phải giữ 2 chấm khi đánh máy?",
        "promptZh": "Khi nào giữ 2 chấm trên ü",
        "promptPinyin": "l vs n giữ 2 chấm",
        "audioText": "Vì l và n đi được với CẢ u lẫn ü nên phải viết 2 chấm để phân biệt",
        "options": [
          {
            "id": "A",
            "text": "Vì l và n đi được với CẢ u lẫn ü nên phải viết 2 chấm để phân biệt",
            "pinyin": "lù vs lǜ / nù vs nǚ",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "Vì máy tính gõ nhầm",
            "pinyin": "lỗi font",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Để cho đẹp chữ",
            "pinyin": "trang trí",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thích thì thêm vào",
            "pinyin": "tùy ý",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi gõ Pinyin trên bàn phím Việt/Trung, chữ 'ü' phải gõ bằng phím 'v' (ví dụ gõ 'nv' ra 女, 'lv' ra 绿)!"
      },
      {
        "id": "l006-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chứa nhiều vần tròn môi ü chuẩn Bắc Kinh:",
        "promptVi": "Ngày mai trời mưa, cô ấy đi du lịch Bắc Kinh.",
        "promptZh": "明天下雨，她去北京旅游。",
        "promptPinyin": "Míngtiān xiàyǔ, tā qù Běijīng lǚyóu.",
        "audioText": "明天下雨，她去北京旅游。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "明天下雨，",
            "pinyin": "Míngtiān xiàyǔ,"
          },
          {
            "id": "c1",
            "zh": "她",
            "pinyin": "tā"
          },
          {
            "id": "c2",
            "zh": "去北京",
            "pinyin": "qù Běijīng"
          },
          {
            "id": "c3",
            "zh": "旅游。",
            "pinyin": "lǚyóu."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "去北京",
            "pinyin": "qù Běijīng"
          },
          {
            "id": "c1",
            "zh": "她",
            "pinyin": "tā"
          },
          {
            "id": "c3",
            "zh": "旅游。",
            "pinyin": "lǚyóu."
          },
          {
            "id": "c0",
            "zh": "明天下雨，",
            "pinyin": "Míngtiān xiàyǔ,"
          }
        ],
        "explanation": "Luyện 3 âm tròn môi liên hoàn: 雨 (yǔ), 去 (qù), 旅 (lǚ)!"
      },
      {
        "id": "l006-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn gõ chữ 女 (nǚ - nữ) hoặc 绿 (lǜ - xanh) bằng bộ gõ Pinyin máy tính/điện thoại, ta nhấn phím nào?",
        "promptZh": "Kỹ năng gõ Pinyin 3.0 thực tế",
        "promptPinyin": "gõ chữ ü trên bàn phím",
        "audioText": "Thay chữ 'ü' bằng phím 'v' (gõ 'nv' / 'lvse')",
        "options": [
          {
            "id": "A",
            "text": "Thay chữ 'ü' bằng phím 'v' (gõ 'nv' / 'lvse')",
            "pinyin": "phím v",
            "note": "Mẹo gõ 100% bộ gõ tiếng Trung"
          },
          {
            "id": "B",
            "text": "Gõ phím u rồi viết tay",
            "pinyin": "u",
            "note": "Sẽ ra 怒/路 chứ không ra 女/绿"
          },
          {
            "id": "C",
            "text": "Gõ chữ y",
            "pinyin": "y",
            "note": "Ra âm khác"
          },
          {
            "id": "D",
            "text": "Gõ số 2",
            "pinyin": "2",
            "note": "Không đúng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tất cả bộ gõ Sogou, Microsoft Pinyin, iOS/Android đều quy ước phím 'v' đại diện cho 'ü'!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-007",
    "lessonNumber": 7,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ âm & Thanh điệu",
    "title": "Bài 07: Thanh Nhẹ (轻声) & Âm Cuốn Lưỡi Nhi Hóa (儿化 -r)",
    "subtitle": "Tạo chất giọng tự nhiên, có hồn như người bản địa Bắc Kinh",
    "grammarFormula": "Thanh nhẹ: đọc nhẹ, ngắn, không nhấn mạnh (妈妈 māma, 桌子 zhuōzi) • Nhi hóa: gắn 儿 hòa quyện âm cuối (这儿 zhèr, 一点儿 yìdiǎnr)",
    "keyTakeaway": "Thanh nhẹ giúp nhịp câu không bị 'cứng như robot'. Hậu tố 子 trong 椅子, 杯子, 房子 99% đọc thanh nhẹ 'zi'!",
    "focusWords": [
      {
        "zh": "桌子",
        "pinyin": "zhuōzi",
        "hanViet": "TRÁC TỬ",
        "meaning": "cái bàn"
      },
      {
        "zh": "朋友",
        "pinyin": "péngyou",
        "hanViet": "BẰNG HỮU",
        "meaning": "bạn bè"
      },
      {
        "zh": "一点儿",
        "pinyin": "yìdiǎnr",
        "hanViet": "NHẤT ĐIỂM NHI",
        "meaning": "một chút xíu"
      },
      {
        "zh": "哪儿",
        "pinyin": "nǎr",
        "hanViet": "NÀ NHI",
        "meaning": "ở đâu"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请问，我的杯子在哪儿？",
        "pinyin": "Qǐngwèn, wǒ de bēizi zài nǎr?",
        "vi": "Xin hỏi, chiếc cốc của tôi ở đâu vậy?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "在你的电脑旁边这儿呢！",
        "pinyin": "Zài nǐ de diànnǎo pángbiān zhèr ne!",
        "vi": "Ở ngay bên cạnh máy tính của bạn đây này!"
      }
    ],
    "exercises": [
      {
        "id": "l007-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe từ '一点儿' (yìdiǎnr) và cho biết đọc thành mấy âm tiết?",
        "promptZh": "一点儿",
        "promptPinyin": "yìdiǎnr",
        "audioText": "一点儿",
        "options": [
          {
            "id": "A",
            "text": "2 âm tiết, '儿' hòa âm 'r' vào cuối diǎn → diǎnr",
            "pinyin": "yì-diǎnr (2 âm tiết)",
            "note": "Chuẩn quy tắc Nhi hóa"
          },
          {
            "id": "B",
            "text": "3 âm tiết rõ yì - diǎn - ér",
            "pinyin": "3 âm tiết rời",
            "note": "Cách đọc thiếu tự nhiên"
          },
          {
            "id": "C",
            "text": "1 âm tiết",
            "pinyin": "1 âm",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câm cả 儿 lẫn 点",
            "pinyin": "yì",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Âm 儿 hóa (érhuà) KHÔNG đứng riêng thành 1 tiếng mà uốn ngay đầu lưỡi vào âm phía trước (như diǎn → diǎnr)!"
      },
      {
        "id": "l007-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chữ cuối cùng nào trong cặp danh từ sau ĐỌC THANH NHẸ (không đọc dấu gốc)?",
        "promptZh": "Nhận biết Thanh nhẹ HSK 1",
        "promptPinyin": "qīngshēng cí",
        "audioText": "他们 (tāmen) • 喜欢 (xǐhuan) • 休息 (xiūxi)",
        "options": [
          {
            "id": "A",
            "text": "他们 (tāmen) • 喜欢 (xǐhuan) • 休息 (xiūxi)",
            "pinyin": "men / huan / xi",
            "note": "Cả 3 đọc thanh nhẹ!"
          },
          {
            "id": "B",
            "text": "中国 (Zhōngguó) • 北京 (Běijīng)",
            "pinyin": "guó / jīng",
            "note": "Đều giữ nguyên thanh gốc"
          },
          {
            "id": "C",
            "text": "学习 (xuéxí) • 工作 (gōngzuò)",
            "pinyin": "xí / zuò",
            "note": "Giữ thanh gốc"
          },
          {
            "id": "D",
            "text": "水果 (shuǐguǒ)",
            "pinyin": "guǒ",
            "note": "Thanh 3"
          }
        ],
        "correctIndex": 0,
        "explanation": "Hậu tố chỉ số nhiều 们 (men) và các trợ từ 的, 了, 吗, 呢 đều luôn đọc thanh nhẹ!"
      },
      {
        "id": "l007-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong miền Bắc Trung Quốc nói '这儿 (zhèr)', còn miền Nam & Đài Loan thường nói thay bằng gì?",
        "promptZh": "Bắc vs Nam trong giao tiếp thực tế",
        "promptPinyin": "zhèr vs zhèlǐ",
        "audioText": "这里 (zhèlǐ) • 那里 (nàlǐ) • 哪里 (nǎlǐ)",
        "options": [
          {
            "id": "A",
            "text": "这里 (zhèlǐ) • 那里 (nàlǐ) • 哪里 (nǎlǐ)",
            "pinyin": "dùng 里 (lǐ)",
            "note": "Chuẩn Đài Loan & Hoa Nam"
          },
          {
            "id": "B",
            "text": "这儿儿",
            "pinyin": "lặp đôi 儿",
            "note": "Không tồn tại"
          },
          {
            "id": "C",
            "text": "这个了",
            "pinyin": "chữ 了",
            "note": "Sai nghĩa"
          },
          {
            "id": "D",
            "text": "这去",
            "pinyin": "chữ 去",
            "note": "Sai ngữ pháp"
          }
        ],
        "correctIndex": 0,
        "explanation": "Người học hiểu được cả hai: zhèr = zhèlǐ (ở đây), nàr = nàlǐ (ở kia), nǎr = nǎlǐ (ở đâu)."
      },
      {
        "id": "l007-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi địa điểm có dùng 儿化 chuẩn xác:",
        "promptVi": "Xin hỏi bệnh viện ở đâu, có xa đây không?",
        "promptZh": "请问，医院在哪儿，离这儿远吗？",
        "promptPinyin": "Qǐngwèn, yīyuàn zài nǎr, lí zhèr yuǎn ma?",
        "audioText": "请问，医院在哪儿，离这儿远吗？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请问，",
            "pinyin": "Qǐngwèn,"
          },
          {
            "id": "c1",
            "zh": "医院在哪儿，",
            "pinyin": "yīyuàn zài nǎr,"
          },
          {
            "id": "c2",
            "zh": "离这儿",
            "pinyin": "lí zhèr"
          },
          {
            "id": "c3",
            "zh": "远吗？",
            "pinyin": "yuǎn ma?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "远吗？",
            "pinyin": "yuǎn ma?"
          },
          {
            "id": "c2",
            "zh": "离这儿",
            "pinyin": "lí zhèr"
          },
          {
            "id": "c1",
            "zh": "医院在哪儿，",
            "pinyin": "yīyuàn zài nǎr,"
          },
          {
            "id": "c0",
            "zh": "请问，",
            "pinyin": "Qǐngwèn,"
          }
        ],
        "explanation": "Cấu trúc khoảng cách: A + 离 (lí - cách) + B + 远吗？"
      },
      {
        "id": "l007-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Tại sao từ '东西' khi nói 'tây và đông' đọc là 'dōngxī', nhưng khi nói 'đồ đạc' lại đọc 'dōngxi' (thanh nhẹ)?",
        "promptZh": "Tác dụng phân biệt nghĩa của Thanh nhẹ",
        "promptPinyin": "dōngxi vs dōngxī",
        "audioText": "Thanh nhẹ làm đổi từ loại & nghĩa: 东西 (đồ vật) đọc thanh nhẹ ở chữ sau",
        "options": [
          {
            "id": "A",
            "text": "Thanh nhẹ làm đổi từ loại & nghĩa: 东西 (đồ vật) đọc thanh nhẹ ở chữ sau",
            "pinyin": "đồ vật → dōngxi",
            "note": "Đặc trưng tinh tế của tiếng Trung"
          },
          {
            "id": "B",
            "text": "Chỉ là đọc sai cho vui",
            "pinyin": "ngẫu nhiên",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Người lớn mới đọc thanh nhẹ",
            "pinyin": "theo tuổi",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không liên quan tới nghĩa",
            "pinyin": "giống nghĩa nhau",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thanh nhẹ còn xuất hiện ở 老子/妻子/孩子, 地道 (dìdao = chính hiệu vs dìdào = địa đạo) để phân biệt nghĩa!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-008",
    "lessonNumber": 8,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Giao tiếp cốt lõi 3.0",
    "title": "Bài 08: Câu Chữ 是 (shì) & Phủ Định 不是 (bú shì)",
    "subtitle": "Cấu trúc nền tảng nhất để giới thiệu tên, quốc tịch & nghề nghiệp",
    "grammarFormula": "A + 是 + B  (A là B)  |  A + 不是 + B  (A không phải là B)  |  A + 是 + B + 吗？",
    "keyTakeaway": "CẢNH BÁO HSK 3.0: TUYỆT ĐỐI KHÔNG dùng '是' trước tính từ đơn thuần! Không nói '我是很好', phải nói '我很好'!",
    "focusWords": [
      {
        "zh": "是",
        "pinyin": "shì",
        "hanViet": "THỊ",
        "meaning": "là"
      },
      {
        "zh": "我",
        "pinyin": "wǒ",
        "hanViet": "NGÃ",
        "meaning": "tôi"
      },
      {
        "zh": "老师",
        "pinyin": "lǎoshī",
        "hanViet": "LÃO SƯ",
        "meaning": "giáo viên"
      },
      {
        "zh": "越南人",
        "pinyin": "Yuènánrén",
        "hanViet": "VIỆT NAM NHÂN",
        "meaning": "người Việt Nam"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你好！你是中国老师吗？",
        "pinyin": "Nǐ hǎo! Nǐ shì Zhōngguó lǎoshī ma?",
        "vi": "Chào bạn! Bạn là giáo viên Trung Quốc phải không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我不是老师，我是越南留学生。",
        "pinyin": "Wǒ bú shì lǎoshī, wǒ shì Yuènán liúxuéshēng.",
        "vi": "Tôi không phải giáo viên, tôi là du học sinh Việt Nam."
      }
    ],
    "exercises": [
      {
        "id": "l008-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu giới thiệu danh tính chuẩn nhất:",
        "promptZh": "我是学生",
        "promptPinyin": "Wǒ shì xuésheng.",
        "audioText": "我是学生",
        "options": [
          {
            "id": "A",
            "text": "Wǒ shì xuésheng. (Tôi là học sinh)",
            "pinyin": "Wǒ shì xuésheng",
            "note": "Chính xác"
          },
          {
            "id": "B",
            "text": "Wǒ hěn xuésheng.",
            "pinyin": "sai dùng 很 trước danh từ",
            "note": "Sai ngữ pháp"
          },
          {
            "id": "C",
            "text": "Wǒ shì hěn gāoxìng.",
            "pinyin": "sai dùng 是 trước tính từ",
            "note": "Bẫy hay sai nhất"
          },
          {
            "id": "D",
            "text": "Xuésheng wǒ shì.",
            "pinyin": "đảo trật tự sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 是 nối hai danh từ (Chủ ngữ + 是 + Danh từ); câu trần thuật tính từ dùng 很 (Wǒ hěn gāoxìng), KHÔNG dùng 是!"
      },
      {
        "id": "l008-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Câu nào sau đây MẮC LỖI NGỮ PHÁP kinh điển mà người Việt mới học rất hay gặp?",
        "promptZh": "Tránh bẫy lạm dụng chữ 是",
        "promptPinyin": "tránh bẫy 'là + tính từ'",
        "audioText": "今天的天气是很冷。",
        "options": [
          {
            "id": "A",
            "text": "今天的天气是很冷。",
            "pinyin": "Jīntiān de tiānqì shì hěn lěng.",
            "note": "SAI! Không thêm 是 trước tính từ 冷!"
          },
          {
            "id": "B",
            "text": "我是中国人。",
            "pinyin": "Wǒ shì Zhōngguórén.",
            "note": "Đúng"
          },
          {
            "id": "C",
            "text": "这不是我的书。",
            "pinyin": "Zhè bú shì wǒ de shū.",
            "note": "Đúng"
          },
          {
            "id": "D",
            "text": "她是一位医生。",
            "pinyin": "Tā shì yí wèi yīshēng.",
            "note": "Đúng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Người Việt hay dịch word-by-word 'Thời tiết hôm nay LÀ rất lạnh' → sai! Tiếng Trung chuẩn là: 今天的天气很冷."
      },
      {
        "id": "l008-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Để hỏi 'Bạn là bác sĩ phải không?' bằng kiểu chính phản HSK 3.0, nói cách nào?",
        "promptZh": "Câu hỏi chính phản 是不是",
        "promptPinyin": "nǐ shì bu shì...",
        "audioText": "你是不是医生？",
        "options": [
          {
            "id": "A",
            "text": "你是不是医生？",
            "pinyin": "Nǐ shì bu shì yīshēng?",
            "note": "Chính xác (có thể dùng cả với tính từ: 你是不是很忙？)"
          },
          {
            "id": "B",
            "text": "你是医生吗不？",
            "pinyin": "thêm cả 吗 và 不",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "你不医生吗？",
            "pinyin": "thiếu 是",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "你是医生什么？",
            "pinyin": "sai từ nghi vấn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Dùng 吗 ở cuối câu HOẶC dùng chính phản 是不是 ở giữa câu; không gộp chung 吗 với câu chính phản!"
      },
      {
        "id": "l008-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép các mảnh sau thành câu phủ định giới thiệu bản thân:",
        "promptVi": "Tôi không phải người Mỹ, tôi là người Việt Nam.",
        "promptZh": "我不是美国人，我是越南人。",
        "promptPinyin": "Wǒ bú shì Měiguórén, wǒ shì Yuènánrén.",
        "audioText": "我不是美国人，我是越南人。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我",
            "pinyin": "Wǒ"
          },
          {
            "id": "c1",
            "zh": "不是美国人，",
            "pinyin": "bú shì Měiguórén,"
          },
          {
            "id": "c2",
            "zh": "我是",
            "pinyin": "wǒ shì"
          },
          {
            "id": "c3",
            "zh": "越南人。",
            "pinyin": "Yuènánrén."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "越南人。",
            "pinyin": "Yuènánrén."
          },
          {
            "id": "c1",
            "zh": "不是美国人，",
            "pinyin": "bú shì Měiguórén,"
          },
          {
            "id": "c0",
            "zh": "我",
            "pinyin": "Wǒ"
          },
          {
            "id": "c2",
            "zh": "我是",
            "pinyin": "wǒ shì"
          }
        ],
        "explanation": "Chú ý biến điệu 不 thành bú đứng trước 是 (shì)."
      },
      {
        "id": "l008-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn câu dịch tiếng Trung ĐÚNG NHẤT cho: 'Quyển từ điển này là của chị gái tôi.'",
        "promptZh": "Sở hữu kết hợp 是...的",
        "promptPinyin": "Zhè běn zìdiǎn...",
        "audioText": "这本字典是我姐姐的。",
        "options": [
          {
            "id": "A",
            "text": "这本字典是我姐姐的。",
            "pinyin": "Zhè běn zìdiǎn shì wǒ jiějie de.",
            "note": "Chuẩn cấu trúc lược bỏ danh từ cuối sau 的"
          },
          {
            "id": "B",
            "text": "这本字典是姐姐我。",
            "pinyin": "ngược trật tự sở hữu",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "这字典是我的姐姐有。",
            "pinyin": "zhè zìdiǎn shì...",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "D",
            "text": "这是字典姐姐。",
            "pinyin": "thiếu lượng từ & 的",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Sở hữu người + 的 đặt cuối câu mang nghĩa 'của người đó' (của chị gái tôi = 我姐姐的)."
      }
    ]
  },
  {
    "id": "hsk30-lesson-009",
    "lessonNumber": 9,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 09: Trợ Từ Sở Hữu 的 (de) & Khi Nào Được Phép Lược Bỏ 的",
    "subtitle": "Phân biệt chuẩn lúc nào nói '我的妈妈' và lúc nào nói '我妈妈'",
    "grammarFormula": "Chủ sở hữu + 的 + Danh từ  (Trường hợp thân thiết ruột thịt / tập thể: 我爸爸, 我们学校 có thể bỏ 的)",
    "keyTakeaway": "Với đồ vật (我的手机, 你的衣服) BẮT BUỘC có 的; với người thân ruột thịt (我妈妈, 他弟弟) bỏ 的 nghe thân mật tự nhiên hơn!",
    "focusWords": [
      {
        "zh": "的",
        "pinyin": "de",
        "hanViet": "ĐÍCH",
        "meaning": "của (trợ từ sở hữu/định ngữ)"
      },
      {
        "zh": "我爸爸",
        "pinyin": "wǒ bàba",
        "hanViet": "NGÃ BA BA",
        "meaning": "bố của tôi"
      },
      {
        "zh": "好朋友",
        "pinyin": "hǎo péngyou",
        "hanViet": "HẢO BẰNG HỮU",
        "meaning": "bạn thân"
      },
      {
        "zh": "新衣服",
        "pinyin": "xīn yīfu",
        "hanViet": "TÂN Y PHỤC",
        "meaning": "quần áo mới"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "那是你妹妹的新书包吗？",
        "pinyin": "Nà shì nǐ mèimei de xīn shūbāo ma?",
        "vi": "Kia là cặp sách mới của em gái bạn à?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对，这是我爸爸昨天送给她的礼物。",
        "pinyin": "Duì, zhè shì wǒ bàba zuótiān sòng gěi tā de lǐwù.",
        "vi": "Đúng vậy, đây là món quà bố tôi tặng cho em ấy hôm qua."
      }
    ],
    "exercises": [
      {
        "id": "l009-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cụm danh từ và nhận biết thành phần trung tâm ngữ nằm ở đâu:",
        "promptZh": "漂亮的小猫",
        "promptPinyin": "piàoliang de xiǎomāo",
        "audioText": "漂亮的小猫",
        "options": [
          {
            "id": "A",
            "text": "小猫 (chú mèo nhỏ) đứng SAU chữ 的",
            "pinyin": "Trung tâm ngữ đứng cuối!",
            "note": "Quy tắc vàng tiếng Trung"
          },
          {
            "id": "B",
            "text": "漂亮 (xinh đẹp)",
            "pinyin": "là định ngữ bổ nghĩa",
            "note": "Đứng trước 的"
          },
          {
            "id": "C",
            "text": "的",
            "pinyin": "trợ từ nối",
            "note": "Không phải danh từ"
          },
          {
            "id": "D",
            "text": "Cả hai ngang nhau",
            "pinyin": "sai",
            "note": "Sai trật tự"
          }
        ],
        "correctIndex": 0,
        "explanation": "NGƯỢC HOÀN TOÀN VỚI TIẾNG VIỆT: Tiếng Trung đưa phần mô tả lên TRƯỚC 的, danh từ chính luôn nằm SAU 的 (đẹp + 的 + mèo = chú mèo đẹp)!"
      },
      {
        "id": "l009-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Điền vào chỗ trống đúng nguyên tắc dùng/bỏ 的:",
        "promptZh": "这是我___哥哥，他在学___新书。",
        "promptPinyin": "Zhè shì wǒ ___ gēge, tā zài kàn tā ___ xīn shū.",
        "audioText": "(có thể bỏ 的 ở vế 1) / (nên có 的 ở vế 2)",
        "options": [
          {
            "id": "A",
            "text": "(có thể bỏ 的 ở vế 1) / (nên có 的 ở vế 2)",
            "pinyin": "我哥哥 • 他的新书",
            "note": "Quan hệ ruột thịt vs đồ vật"
          },
          {
            "id": "B",
            "text": "Bắt buộc cả hai bỏ hết 的",
            "pinyin": "我哥哥 • 他新书",
            "note": "Vế 2 đồ vật nghe thiếu tự nhiên"
          },
          {
            "id": "C",
            "text": "Vế 1 cấm bỏ, vế 2 cấm dùng",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thay cả hai bằng 了",
            "pinyin": "了",
            "note": "Sai ngữ pháp"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý chuỗi sở hữu dài: 我妈妈的红裙子 (không cần chèn thêm 的 thành 我 的 妈妈 的..., chỉ giữ 的 cuối cùng trước vật sở hữu!)."
      },
      {
        "id": "l009-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Dịch cụm phức hợp sau sang trật tự chuẩn HSK 3.0: 'cốc cà phê mà bạn mua hôm nay'",
        "promptZh": "Định ngữ cụm động từ dài + 的",
        "promptPinyin": "Nǐ jīntiān mǎi de kāfēi",
        "audioText": "你今天买的咖啡",
        "options": [
          {
            "id": "A",
            "text": "你今天买的咖啡",
            "pinyin": "Nǐ jīntiān mǎi de kāfēi",
            "note": "Mệnh đề mô tả + 的 + 咖啡"
          },
          {
            "id": "B",
            "text": "咖啡你买今天",
            "pinyin": "bê nguyên trật tự Việt",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "买的今天咖啡你",
            "pinyin": "loạn trật tự",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "咖啡的你今天买",
            "pinyin": "đặt trung tâm ngữ lên đầu",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức Vạn Năng HSK 3.0: [Tất cả nội dung miêu tả: Ai làm gì lúc nào] + 的 + [Danh từ chính ở cuối]!"
      },
      {
        "id": "l009-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Sắp xếp thành câu có định ngữ chuẩn:",
        "promptVi": "Đây là món ăn Trung Quốc mà cô ấy thích ăn nhất.",
        "promptZh": "这是她最喜欢吃的中国菜。",
        "promptPinyin": "Zhè shì tā zuì xǐhuan chī de Zhōngguó cài.",
        "audioText": "这是她最喜欢吃的中国菜。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这是",
            "pinyin": "Zhè shì"
          },
          {
            "id": "c1",
            "zh": "她最喜欢吃的",
            "pinyin": "tā zuì xǐhuan chī de"
          },
          {
            "id": "c2",
            "zh": "中国菜。",
            "pinyin": "Zhōngguó cài."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "中国菜。",
            "pinyin": "Zhōngguó cài."
          },
          {
            "id": "c1",
            "zh": "她最喜欢吃的",
            "pinyin": "tā zuì xǐhuan chī de"
          },
          {
            "id": "c0",
            "zh": "这是",
            "pinyin": "Zhè shì"
          }
        ],
        "explanation": "Đặt cụm '她最喜欢吃' trước 的 làm định ngữ mô tả cho '中国菜'!"
      },
      {
        "id": "l009-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi tính từ 1 âm tiết đứng ngay trước danh từ quen thuộc như 'táo đỏ', ta nói gọn như thế nào?",
        "promptZh": "Tỉnh lược 的 với tính từ 1 chữ",
        "promptPinyin": "hóng píngguǒ",
        "audioText": "红苹果 (hóng píngguǒ) hoặc 大西瓜 — có thể bỏ 的",
        "options": [
          {
            "id": "A",
            "text": "红苹果 (hóng píngguǒ) hoặc 大西瓜 — có thể bỏ 的",
            "pinyin": "hóng píngguǒ",
            "note": "Tự nhiên & ngắn gọn"
          },
          {
            "id": "B",
            "text": "Phải là 苹果红 mới đúng",
            "pinyin": "ngược",
            "note": "Sai trật tự"
          },
          {
            "id": "C",
            "text": "Phải có chữ 很: 很红苹果",
            "pinyin": "很红苹果",
            "note": "Sai! Không dùng 很 trong cụm danh từ kiểu này mà không có 的"
          },
          {
            "id": "D",
            "text": "红的了苹果",
            "pinyin": "sai trợ từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tính từ đơn âm (大/小/新/旧/红/好) ghép thẳng với danh từ không cần 的; tính từ 2 âm tiết (漂亮/干净/可爱) nên thêm 的!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-010",
    "lessonNumber": 10,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Từ vựng & Lượng từ 3.0",
    "title": "Bài 10: Đại Từ Nhân Xưng & Hậu Tố Số Nhiều 们 (men) + 您",
    "subtitle": "Giao tiếp lễ phép đúng mực với người lớn tuổi & tập thể",
    "grammarFormula": "我/你/您/他/她/它  +  们 (chỉ người số nhiều: 我们/你们/他们)  •  咱们 (zánmen = chúng ta bao gồm người nghe)",
    "keyTakeaway": "Không dùng 们 cho đồ vật hay khi đã có con số đứng trước (CẤM nói: *三个学生们; phải nói: 三个学生)!",
    "focusWords": [
      {
        "zh": "您",
        "pinyin": "nín",
        "hanViet": "NẪM",
        "meaning": "ngài / ông / bà / cô / thầy (lịch sự)"
      },
      {
        "zh": "我们",
        "pinyin": "wǒmen",
        "hanViet": "NGÃ MÔN",
        "meaning": "chúng tôi / chúng ta"
      },
      {
        "zh": "咱们",
        "pinyin": "zánmen",
        "hanViet": "TẠN MÔN",
        "meaning": "chúng mình (gồm cả người nghe)"
      },
      {
        "zh": "他们 / 她们",
        "pinyin": "tāmen",
        "hanViet": "THA MÔN",
        "meaning": "họ (nam/chung vs nữ)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "您好！请问您找哪位老师？",
        "pinyin": "Nín hǎo! Qǐngwèn nín zhǎo nǎ wèi lǎoshī?",
        "vi": "Chào ngài ạ! Xin hỏi ngài tìm thầy/cô giáo nào ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我找王老师，咱们一起去办公室吧。",
        "pinyin": "Wǒ zhǎo Wáng lǎoshī, zánmen yìqǐ qù bàngōngshì ba.",
        "vi": "Tôi tìm thầy Vương, chúng ta cùng đến văn phòng nhé."
      }
    ],
    "exercises": [
      {
        "id": "l010-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận ra chữ '您 (nín)' khác chữ '你 (nǐ)' ở bộ thủ nào và dùng khi nào?",
        "promptZh": "您好",
        "promptPinyin": "Nín hǎo",
        "audioText": "您好",
        "options": [
          {
            "id": "A",
            "text": "Có bộ 心 (tâm) ở dưới 你 — dùng kính trọng thầy cô/người lớn",
            "pinyin": "bộ 心 dưới chữ 你",
            "note": "Vô cùng ý nghĩa!"
          },
          {
            "id": "B",
            "text": "Có bộ 口",
            "pinyin": "bộ khẩu",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Dùng để nói nhiều người",
            "pinyin": "số nhiều",
            "note": "Không phải! Số nhiều là 你们, không có 您们 trong chuẩn viết phổ thông"
          },
          {
            "id": "D",
            "text": "Dùng cho trẻ nhỏ",
            "pinyin": "trẻ em",
            "note": "Ngược nghĩa"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt chữ Tâm (心) dưới chữ Bạn (你) thành chữ Ngài (您) — biểu thị sự kính trọng từ tận đáy lòng!"
      },
      {
        "id": "l010-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Câu nào sau đây VI PHẠM quy tắc dùng trợ từ số nhiều 们?",
        "promptZh": "Bẫy ngữ pháp HSK hay gặp với 们",
        "promptPinyin": "tránh lặp số lượng + 们",
        "audioText": "教室里有五个同学们。",
        "options": [
          {
            "id": "A",
            "text": "教室里有五个同学们。",
            "pinyin": "Jiàoshì lǐ yǒu wǔ gè tóngxuémen.",
            "note": "SAI! Đã có '五个' thì tuyệt đối không thêm 们!"
          },
          {
            "id": "B",
            "text": "同学们，上课了！",
            "pinyin": "Tóngxuémen, shàngkè le!",
            "note": "Đúng"
          },
          {
            "id": "C",
            "text": "大家都在努力学习。",
            "pinyin": "Dàjiā dōu zài nǔlì xuéxí.",
            "note": "Đúng"
          },
          {
            "id": "D",
            "text": "他们在操场踢足球。",
            "pinyin": "Tāmen zài cāochǎng tī zúqiú.",
            "note": "Đúng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 们 đã mang hàm ý số nhiều chung chung nên KHÔNG ĐƯỢC đi sau số lượng cụ thể (五个, 很多, 几个)."
      },
      {
        "id": "l010-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "So sánh '我们' và '咱们' khi bạn muốn rủ một người bạn Trung Quốc đi ăn cùng mình:",
        "promptZh": "Phân biệt 我们 vs 咱们",
        "promptPinyin": "wǒmen vs zánmen",
        "audioText": "咱们 (zánmen) chắc chắn bao gồm cả BẠN và TÔI; 我们 có lúc chỉ nhóm bên tôi",
        "options": [
          {
            "id": "A",
            "text": "咱们 (zánmen) chắc chắn bao gồm cả BẠN và TÔI; 我们 có lúc chỉ nhóm bên tôi",
            "pinyin": "gần gũi gồm cả hai bên",
            "note": "Chuẩn giao tiếp Bắc Kinh"
          },
          {
            "id": "B",
            "text": "咱们 chỉ dành cho người lớn tuổi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我们 chỉ 1 người",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Hai từ cấm dùng chung câu",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi nói '我们走吧' nếu nói ở nhóm thứ 3 có thể gây hiểu nhầm; dùng '咱们走吧' tạo cảm giác thân thiết 'mình cùng đi nhé'!"
      },
      {
        "id": "l010-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu lễ phép chào thầy cô và bạn bè:",
        "promptVi": "Chào cô ạ! Chúng em đều là học sinh lớp của cô.",
        "promptZh": "您好！我们都是您班的学生。",
        "promptPinyin": "Nín hǎo! Wǒmen dōu shì nín bān de xuésheng.",
        "audioText": "您好！我们都是您班的学生。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "您好！",
            "pinyin": "Nín hǎo!"
          },
          {
            "id": "c1",
            "zh": "我们都是",
            "pinyin": "Wǒmen dōu shì"
          },
          {
            "id": "c2",
            "zh": "您班的",
            "pinyin": "nín bān de"
          },
          {
            "id": "c3",
            "zh": "学生。",
            "pinyin": "xuésheng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "我们都是",
            "pinyin": "Wǒmen dōu shì"
          },
          {
            "id": "c2",
            "zh": "您班的",
            "pinyin": "nín bān de"
          },
          {
            "id": "c3",
            "zh": "学生。",
            "pinyin": "xuésheng."
          },
          {
            "id": "c0",
            "zh": "您好！",
            "pinyin": "Nín hǎo!"
          }
        ],
        "explanation": "Phó từ 都 (dōu - đều) luôn đứng SAU chủ ngữ số nhiều (我们) và TRƯỚC động từ (是)!"
      },
      {
        "id": "l010-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Trong văn viết chuẩn Hán ngữ hiện đại, nếu muốn chào tập thể nhiều khách quý một cách kính trọng, người ta nói thế nào thay vì '*您们'?",
        "promptZh": "Cách nói số nhiều trang trọng của 您",
        "promptPinyin": "tránh *您们",
        "audioText": "Dùng 各位 (gèwèi - quý vị) hoặc 大家 (dàjiā - mọi người)",
        "options": [
          {
            "id": "A",
            "text": "Dùng 各位 (gèwèi - quý vị) hoặc 大家 (dàjiā - mọi người)",
            "pinyin": "各位 / 大家",
            "note": "Trang trọng & chuẩn xác"
          },
          {
            "id": "B",
            "text": "Luôn viết 您们",
            "pinyin": "您们",
            "note": "Không chuẩn HSK 3.0"
          },
          {
            "id": "C",
            "text": "Dùng 它 (tā)",
            "pinyin": "nó",
            "note": "Chỉ đồ vật/động vật!"
          },
          {
            "id": "D",
            "text": "Dùng 们您",
            "pinyin": "lộn ngược",
            "note": "Sai hoàn toàn"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp kính trọng với đám đông, dùng '各位老师 (gèwèi lǎoshī)' hoặc '各位同学' vừa chuẩn mực vừa lịch sự."
      }
    ]
  },
  {
    "id": "hsk30-lesson-011",
    "lessonNumber": 11,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Chiết tự & Bộ thủ 3.0",
    "title": "Bài 11: Nhóm Bộ Thủ Con Người & Giao Tiếp (亻 Nhân Đứng • 女 Nữ • 口 Khẩu • 讠 Ngôn)",
    "subtitle": "Nắm quy luật đoán nghĩa ngay khi thấy mặt chữ Hán mới",
    "grammarFormula": "亻 (người: 你/他/们/做/住) • 女 (nữ/gia đình: 妈/姐/妹/好/姓) • 口 (miệng/ăn nói: 吃/喝/叫/吗/呢) • 讠 (ngôn ngữ: 请/谢/说/话/语)",
    "keyTakeaway": "Biết 4 bộ thủ này giúp bạn giải mã tức thì ý nghĩa của hơn 250 từ vựng HSK 1–3 chỉ bằng mắt nhìn!",
    "focusWords": [
      {
        "zh": "休",
        "pinyin": "xiū",
        "hanViet": "HƯU",
        "meaning": "nghỉ ngơi (người 亻 tựa gốc cây 木)"
      },
      {
        "zh": "好",
        "pinyin": "hǎo",
        "hanViet": "HẢO",
        "meaning": "tốt đẹp (người mẹ 女 bên con 子)"
      },
      {
        "zh": "说话",
        "pinyin": "shuōhuà",
        "hanViet": "THUYẾT THOẠI",
        "meaning": "nói chuyện (2 chữ đều bộ Ngôn 讠)"
      },
      {
        "zh": "吃喝",
        "pinyin": "chīhē",
        "hanViet": "NGẬT HÁT",
        "meaning": "ăn uống (2 chữ đều bộ Khẩu 口)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "谢谢你请我们吃饭，今天大家都很开心！",
        "pinyin": "Xièxie nǐ qǐng wǒmen chīfàn, jīntiān dàjiā dōu hěn kāixīn!",
        "vi": "Cảm ơn bạn đã mời chúng tôi ăn cơm, hôm nay mọi người đều rất vui!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "别客气！累了就在这儿休息一会儿吧。",
        "pinyin": "Bié kèqi! Lèi le jiù zài zhèr xiūxi yíhuìr ba.",
        "vi": "Đừng khách sáo! Mệt rồi thì nghỉ ngơi ở đây một lát nhé."
      }
    ],
    "exercises": [
      {
        "id": "l011-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe chữ '休息' (xiūxi) và phân tích câu chuyện chiết tự của chữ 休:",
        "promptZh": "休",
        "promptPinyin": "xiū",
        "audioText": "休",
        "options": [
          {
            "id": "A",
            "text": "Bộ Nhân đứng 亻 (người) + chữ Mộc 木 (cây) → người tựa gốc cây nghỉ ngơi",
            "pinyin": "亻 + 木 = 休",
            "note": "Chiết tự hội ý kinh điển"
          },
          {
            "id": "B",
            "text": "Bộ Thủy + Bộ Hỏa",
            "pinyin": "氵+ 火",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Bộ Tâm + Bộ Khẩu",
            "pinyin": "忄+ 口",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Bộ Thảo + Bộ Điền",
            "pinyin": "艹 + 田",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Hội ý siêu thông minh của người xưa: Người (亻) đi mệt ngồi tựa lưng vào thân cây (木) chính là 休 (nghỉ ngơi — nghỉ hưu)!"
      },
      {
        "id": "l011-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chữ nào dưới đây KHÔNG thuộc nhóm bộ Ngôn (讠 - liên quan đến lời nói/ngôn ngữ)?",
        "promptZh": "Nhận diện bộ Ngôn 讠",
        "promptPinyin": "bộ thủ chữ Hán",
        "audioText": "朋友 (péngyou)",
        "options": [
          {
            "id": "A",
            "text": "朋友 (péngyou)",
            "pinyin": "bộ Nguyệt 月 & bộ Hựu 又",
            "note": "Không chứa bộ Ngôn 讠"
          },
          {
            "id": "B",
            "text": "认识 (rènshi)",
            "pinyin": "cả 2 đều có 讠",
            "note": "Nhận biết — quen biết"
          },
          {
            "id": "C",
            "text": "谢谢 (xièxie)",
            "pinyin": "đều có 讠",
            "note": "Lời cảm ơn"
          },
          {
            "id": "D",
            "text": "汉语 (Hànyǔ)",
            "pinyin": "chữ 语 có 讠",
            "note": "Ngôn ngữ Hán"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 讠 (giản thể của 言) đứng bên trái luôn gợi ý hành động nói, hỏi, bàn bạc, đọc, ngôn ngữ (请, 讲, 话, 词, 读)!"
      },
      {
        "id": "l011-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Phân biệt nhanh nhóm chữ ghép từ bộ 口 (miệng): nhóm nào chỉ dùng làm TRỢ TỪ NGỮ KHÍ cuối câu?",
        "promptZh": "Phân biệt 口 hành động vs khẩu ngữ khí",
        "promptPinyin": "chữ có bộ 口",
        "audioText": "吗 (ma), 呢 (ne), 吧 (ba), 啊 (a)",
        "options": [
          {
            "id": "A",
            "text": "吗 (ma), 呢 (ne), 吧 (ba), 啊 (a)",
            "pinyin": "trợ từ ngữ khí",
            "note": "Gắn bộ Khẩu vì bật âm thanh miệng"
          },
          {
            "id": "B",
            "text": "吃 (chī), 喝 (hē), 唱 (chàng)",
            "pinyin": "động từ thực thể",
            "note": "Là hành động nhai/uống/hát"
          },
          {
            "id": "C",
            "text": "桌子 (zhuōzi)",
            "pinyin": "bàn",
            "note": "Không có bộ Khẩu"
          },
          {
            "id": "D",
            "text": "哥哥 (gēge)",
            "pinyin": "anh trai",
            "note": "Không phải ngữ khí"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo HSK 3.0: Mọi chữ trợ từ ngữ khí đứng cuối câu biểu cảm đều được mượn bộ Khẩu 口 thêm âm đọc!"
      },
      {
        "id": "l011-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu sử dụng nhóm chữ bộ Ngôn 讠 và bộ Khẩu 口:",
        "promptVi": "Xin hỏi, thầy ấy biết nói tiếng Trung không?",
        "promptZh": "请问，他会说汉语吗？",
        "promptPinyin": "Qǐngwèn, tā huì shuō Hànyǔ ma?",
        "audioText": "请问，他会说汉语吗？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请问，",
            "pinyin": "Qǐngwèn,"
          },
          {
            "id": "c1",
            "zh": "他会",
            "pinyin": "tā huì"
          },
          {
            "id": "c2",
            "zh": "说",
            "pinyin": "shuō"
          },
          {
            "id": "c3",
            "zh": "汉语吗？",
            "pinyin": "Hànyǔ ma?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "请问，",
            "pinyin": "Qǐngwèn,"
          },
          {
            "id": "c3",
            "zh": "汉语吗？",
            "pinyin": "Hànyǔ ma?"
          },
          {
            "id": "c2",
            "zh": "说",
            "pinyin": "shuō"
          },
          {
            "id": "c1",
            "zh": "他会",
            "pinyin": "tā huì"
          }
        ],
        "explanation": "Cả 请 (thỉnh), 说 (thuyết), 语 (ngữ) đều có bộ Ngôn 讠; 问 (vấn) và 吗 (ma) đều có bộ Khẩu 口!"
      },
      {
        "id": "l011-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Theo nghĩa gốc tượng hình, tại sao chữ '好 (hǎo - tốt đẹp)' ghép từ bộ Nữ (女) và chữ Tử (子)?",
        "promptZh": "Chiết tự văn hóa chữ Hán",
        "promptPinyin": "女 + 子 = 好",
        "audioText": "Người mẹ ôm ấp đứa con bên mình là hình ảnh đẹp đẽ, hạnh phúc nhất",
        "options": [
          {
            "id": "A",
            "text": "Người mẹ ôm ấp đứa con bên mình là hình ảnh đẹp đẽ, hạnh phúc nhất",
            "pinyin": "Mẹ bên con = Tốt đẹp",
            "note": "Chiết tự chuẩn kinh điển"
          },
          {
            "id": "B",
            "text": "Là hai chữ ngẫu nhiên",
            "pinyin": "ngẫu nhiên",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Con gái thích đồ ngọt",
            "pinyin": "đồ ngọt",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Mặt trời mọc",
            "pinyin": "明",
            "note": "Đó là 日 + 月 = 明!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Những chữ ghép kiểu 'lấy 2 hình vẽ tạo nghĩa mới' như 好 (女+子), 明 (日+月 = sáng), 休 (亻+木) gọi là chữ Hội Ý!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-012",
    "lessonNumber": 12,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Chiết tự & Bộ thủ 3.0",
    "title": "Bài 12: Nhóm Bộ Thủ Hành Động & Thiên Nhiên (扌 Thủ • 辶 Quai Xước • 氵 Thủy • 火/灬 Hỏa)",
    "subtitle": "Phân loại nhóm chữ đi lại, động tác tay và nước/lửa",
    "grammarFormula": "扌 (tay: 打/找/拿/把/搬) • 辶 (bước đi: 这/那/进/远/还/送) • 氵 (nước: 汉/洗/游/汤/海) • 灬/火 (lửa/nhiệt: 热/点/照/烤)",
    "keyTakeaway": "Nhìn thấy bộ 辶 (Sước) luôn liên tưởng tới đường sá, bước đi, khoảng cách gần xa; bộ 扌 luôn là hành động dùng đôi bàn tay!",
    "focusWords": [
      {
        "zh": "打篮球",
        "pinyin": "dǎ lánqiú",
        "hanViet": "ĐẢ LAM CẦU",
        "meaning": "chơi bóng rổ (扌 dùng tay)"
      },
      {
        "zh": "跑踢",
        "pinyin": "pǎo / tī",
        "hanViet": "BÀO / THÍCH",
        "meaning": "chạy / đá (⻊ bộ Túc = chân)"
      },
      {
        "zh": "远近",
        "pinyin": "yuǎnjìn",
        "hanViet": "VIỄN CẬN",
        "meaning": "xa gần (2 chữ đều bộ 辶)"
      },
      {
        "zh": "洗澡",
        "pinyin": "xǐzǎo",
        "hanViet": "TẨY TẢO",
        "meaning": "tắm rửa (2 chữ đều bộ 氵)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "天太热了，我洗完澡就去打乒乓球。",
        "pinyin": "Tiān tài rè le, wǒ xǐwán zǎo jiù qù dǎ pīngpāngqiú.",
        "vi": "Trời nóng quá, tôi tắm xong là đi đánh bóng bàn ngay."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "体育馆离这儿不远，我们走过去吧。",
        "pinyin": "Tǐyùguǎn lí zhèr bù yuǎn, wǒmen zǒu guòqù ba.",
        "vi": "Nhà thi đấu cách đây không xa, mình đi bộ qua đó đi."
      }
    ],
    "exercises": [
      {
        "id": "l012-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe từ '打篮球' (chơi bóng rổ) và giải thích tại sao chơi bóng rổ dùng 打 (bộ 扌) còn đá bóng dùng 踢 (bộ ⻊)?",
        "promptZh": "打篮球 vs 踢足球",
        "promptPinyin": "dǎ lánqiú vs tī zúqiú",
        "audioText": "打篮球 vs 踢足球",
        "options": [
          {
            "id": "A",
            "text": "打 mang bộ 扌 (tay), 踢 mang bộ ⻊ (chân) — phản ánh bộ phận cơ thể chơi môn đó",
            "pinyin": "Tay 打 vs Chân 踢",
            "note": "Logic tuyệt đối!"
          },
          {
            "id": "B",
            "text": "Do chọn đại",
            "pinyin": "ngẫu nhiên",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Bóng rổ chơi bằng chân",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chữ 打 nghĩa là đá",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Quy luật thể thao chuẩn HSK 3.0: Môn dùng tay (điện thoại 打电话, bóng bàn 打乒乓球, gõ máy 打字) dùng 打; môn dùng chân (踢足球) dùng 踢!"
      },
      {
        "id": "l012-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chữ nào mang bộ Chấm Thủy (氵) liên quan đến nước/chất lỏng/sông biển?",
        "promptZh": "Nhận diện bộ 氵 Ba Chấm Thủy",
        "promptPinyin": "bộ Thủy 氵",
        "audioText": "游泳 (yóuyǒng - bơi lội) • 果汁 (guǒzhī - nước ép)",
        "options": [
          {
            "id": "A",
            "text": "游泳 (yóuyǒng - bơi lội) • 果汁 (guǒzhī - nước ép)",
            "pinyin": "đều có 氵",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "热 (rè - nóng) • 灯 (dēng - đèn)",
            "pinyin": "thuộc bộ Hỏa",
            "note": "Thuộc lửa"
          },
          {
            "id": "C",
            "text": "椅子 (yǐzi) • 桌子 (zhuōzi)",
            "pinyin": "bộ 木 (gỗ)",
            "note": "Đồ làm từ gỗ"
          },
          {
            "id": "D",
            "text": "面包 (miànbāo)",
            "pinyin": "không phải nước",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kể cả chữ 'Hán' trong 汉字 (Hànzì) và 汉语 (Hànyǔ) cũng có bộ 氵 lấy tên từ dòng sông Hán Thủy (汉水)!"
      },
      {
        "id": "l012-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong 4 dấu chấm (灬) ở cuối chữ 热 (rè - nóng), 黑 (hēi - đen), 熊猫 (gấu trúc), thực chất đó là biến thể của bộ gì?",
        "promptZh": "Bộ Hỏa 4 chấm (灬)",
        "promptPinyin": "biến thể bộ 火",
        "audioText": "Bộ Hỏa (火 - lửa): ngày xưa nấu đốt tạo sức nóng & khói đen",
        "options": [
          {
            "id": "A",
            "text": "Bộ Hỏa (火 - lửa): ngày xưa nấu đốt tạo sức nóng & khói đen",
            "pinyin": "biến thể của 火",
            "note": "Chuẩn chiết tự học"
          },
          {
            "id": "B",
            "text": "Bộ Chấm Thủy (nước)",
            "pinyin": "sai",
            "note": "Nước là 氵 (3 chấm dọc bên trái)"
          },
          {
            "id": "C",
            "text": "4 hạt mưa",
            "pinyin": "mưa",
            "note": "Là 4 điểm trong chữ 雨"
          },
          {
            "id": "D",
            "text": "Không mang nghĩa gì",
            "pinyin": "vô nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Dù 4 chấm trông như giọt nước nhưng 灬 ở dưới đáy chữ chính là ngọn lửa cháy rừng rực!"
      },
      {
        "id": "l012-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu dùng động từ chuyển động (bộ 辶) và hành động (bộ 扌):",
        "promptVi": "Hãy giúp tôi mang thùng nước này vào trong nhà.",
        "promptZh": "请帮我把这桶水搬进屋子里。",
        "promptPinyin": "Qǐng bāng wǒ bǎ zhè tǒng shuǐ bān jìn wūzi lǐ.",
        "audioText": "请帮我把这桶水搬进屋子里。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请帮我",
            "pinyin": "Qǐng bāng wǒ"
          },
          {
            "id": "c1",
            "zh": "把这桶水",
            "pinyin": "bǎ zhè tǒng shuǐ"
          },
          {
            "id": "c2",
            "zh": "搬进",
            "pinyin": "bān jìn"
          },
          {
            "id": "c3",
            "zh": "屋子里。",
            "pinyin": "wūzi lǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "把这桶水",
            "pinyin": "bǎ zhè tǒng shuǐ"
          },
          {
            "id": "c2",
            "zh": "搬进",
            "pinyin": "bān jìn"
          },
          {
            "id": "c0",
            "zh": "请帮我",
            "pinyin": "Qǐng bāng wǒ"
          },
          {
            "id": "c3",
            "zh": "屋子里。",
            "pinyin": "wūzi lǐ."
          }
        ],
        "explanation": "Chú ý: 搬 (khuân vác bằng tay → bộ 扌) + 进 (tiến bước vào → bộ 辶)!"
      },
      {
        "id": "l012-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi nhìn vào 2 chữ '近 (jìn)' và '进 (jìn)' đều đọc y chang 'jìn', làm sao phân biệt nghĩa nhờ phần bên trong?",
        "promptZh": "Phân biệt đồng âm chữ Hán 3.0",
        "promptPinyin": "近 vs 进",
        "audioText": "近 có 斤 (cái búa/gần sát); 进 có 井 (bước tiến thẳng vào trong)",
        "options": [
          {
            "id": "A",
            "text": "近 có 斤 (cái búa/gần sát); 进 có 井 (bước tiến thẳng vào trong)",
            "pinyin": "近 = gần, 进 = vào",
            "note": "Mẹo nhớ cực chắc"
          },
          {
            "id": "B",
            "text": "Cả hai cùng nghĩa là xa",
            "pinyin": "xa là 远",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "近 là đi vào, 进 là gần",
            "pinyin": "ngược",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không phân biệt được",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trái nghĩa của 近 (gần) là 远 (xa); trái nghĩa của 进 (đi vào) là 出 (đi ra)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-013",
    "lessonNumber": 13,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Từ vựng & Số đếm 3.0",
    "title": "Bài 13: Số Đếm 0–10,000 & Cách Đọc '两 (liǎng)' vs '二 (èr)' Chuẩn",
    "subtitle": "Khi nào phải dùng 两 thay cho 二 để không bị phát hiện là người mới học!",
    "grammarFormula": "Đếm số / Thứ tự / Ngày giờ / Số điện thoại → 二 (èr)  |  Đi trước Lượng từ (cái/người/giờ) → 两 (liǎng)",
    "keyTakeaway": "Không nói '*二个人' hay '*二点' (2 giờ)! Luôn nói: 两个人, 两本书, 两点钟, 两千/两万!",
    "focusWords": [
      {
        "zh": "两",
        "pinyin": "liǎng",
        "hanViet": "LƯỠNG",
        "meaning": "hai (dùng với lượng từ)"
      },
      {
        "zh": "零",
        "pinyin": "líng",
        "hanViet": "LINH",
        "meaning": "số 0 (chèn chỗ trống 105 = 一百零五)"
      },
      {
        "zh": "百 / 千",
        "pinyin": "bǎi / qiān",
        "hanViet": "BÁCH / THIÊN",
        "meaning": "trăm / nghìn"
      },
      {
        "zh": "万",
        "pinyin": "wàn",
        "hanViet": "VẠN",
        "meaning": "mười nghìn (10,000)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "今天上午我们有两个小时的中文课。",
        "pinyin": "Jīntiān shàngwǔ wǒmen yǒu liǎng gè xiǎoshí de Zhōngwén kè.",
        "vi": "Sáng nay chúng ta có hai tiếng đồng hồ học tiếng Trung."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "那我现在十二点零五分在二楼等你！",
        "pinyin": "Nà wǒ xiànzài shí'èr diǎn líng wǔ fēn zài èr lóu děng nǐ!",
        "vi": "Vậy bây giờ 12 giờ 05 phút tôi đợi bạn ở tầng hai nhé!"
      }
    ],
    "exercises": [
      {
        "id": "l013-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe số lượng kết hợp lượng từ chuẩn xác:",
        "promptZh": "两公斤苹果",
        "promptPinyin": "liǎng gōngjīn píngguǒ",
        "audioText": "两公斤苹果",
        "options": [
          {
            "id": "A",
            "text": "两公斤 (hai kilôgam) — dùng 两 trước lượng từ 公斤",
            "pinyin": "liǎng gōngjīn",
            "note": "Chính xác 100%"
          },
          {
            "id": "B",
            "text": "二公斤",
            "pinyin": "èr gōngjīn",
            "note": "Không tự nhiên trước lượng từ"
          },
          {
            "id": "C",
            "text": "二零公斤",
            "pinyin": "èr líng",
            "note": "Là số 20"
          },
          {
            "id": "D",
            "text": "二斤斤",
            "pinyin": "lặp sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trước các lượng từ 个, 本, 张, 公斤, 点 (giờ), năm, nghìn, vạn → dùng 两 (liǎng); riêng 'hai chục/12' vẫn là 二十 / 十二."
      },
      {
        "id": "l013-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Số '202' và '1,050' đọc chuẩn Hán ngữ 3.0 là gì?",
        "promptZh": "Quy tắc chèn số 0 (零) ở giữa",
        "promptPinyin": "đọc số nhiều chữ số",
        "audioText": "二百零二 (202) • 一千零五十 (1,050)",
        "options": [
          {
            "id": "A",
            "text": "二百零二 (202) • 一千零五十 (1,050)",
            "pinyin": "èr bǎi líng èr / yì qiān líng wǔshí",
            "note": "Chuẩn mực HSK!"
          },
          {
            "id": "B",
            "text": "两百二 (202)",
            "pinyin": "thiếu 零 → hiểu thành 220!",
            "note": "Rất hay nhầm!"
          },
          {
            "id": "C",
            "text": "一零五零",
            "pinyin": "đọc rời kiểu mã số",
            "note": "Chỉ dùng cho SĐT/phòng"
          },
          {
            "id": "D",
            "text": "两千五十",
            "pinyin": "sai chữ số",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "CẢNH BÁO TIỀN TỆ: 二百二 là nói tắt của 220 (2 trăm 2 chục), còn 202 BẮT BUỘC phải đọc rõ 零: 二百零二!"
      },
      {
        "id": "l013-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Số '10,000' (1 vạn) trong tiếng Trung đếm ngắt nhịp 4 số 0 (万) chứ không phải 3 số (nghìn) — vậy 50,000 đọc thế nào?",
        "promptZh": "Hệ đếm 4 số 0 (万/亿)",
        "promptPinyin": "cách đổi số lớn",
        "audioText": "五万 (wǔ wàn = 5 × 10,000)",
        "options": [
          {
            "id": "A",
            "text": "五万 (wǔ wàn = 5 × 10,000)",
            "pinyin": "五万",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "五十千 (wǔshí qiān)",
            "pinyin": "dịch từ 50 thousand tiếng Anh",
            "note": "Sai hoàn toàn! Người Trung KHÔNG dùng 十千"
          },
          {
            "id": "C",
            "text": "五百",
            "pinyin": "500",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "零五万",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tiếng Trung nhóm mỗi 4 chữ số: 10,000 = 1 万 (wàn), 100,000 = 10 万, 1,000,000 = 100 万, 100,000,000 = 1 亿 (yì)!"
      },
      {
        "id": "l013-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chứa chuẩn cả '二' (số thứ tự) lẫn '两' (số lượng):",
        "promptVi": "Lớp chúng tôi có hai mươi hai học sinh, tầng hai có hai phòng học.",
        "promptZh": "我们班有二十二个学生，二楼有两间教室。",
        "promptPinyin": "Wǒmen bān yǒu èrshí'èr gè xuésheng, èr lóu yǒu liǎng jiān jiàoshì.",
        "audioText": "我们班有二十二个学生，二楼有两间教室。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我们班有二十二个学生，",
            "pinyin": "Wǒmen bān yǒu èrshí'èr gè xuésheng,"
          },
          {
            "id": "c1",
            "zh": "二楼有",
            "pinyin": "èr lóu yǒu"
          },
          {
            "id": "c2",
            "zh": "两间",
            "pinyin": "liǎng jiān"
          },
          {
            "id": "c3",
            "zh": "教室。",
            "pinyin": "jiàoshì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "我们班有二十二个学生，",
            "pinyin": "Wǒmen bān yǒu èrshí'èr gè xuésheng,"
          },
          {
            "id": "c2",
            "zh": "两间",
            "pinyin": "liǎng jiān"
          },
          {
            "id": "c1",
            "zh": "二楼有",
            "pinyin": "èr lóu yǒu"
          },
          {
            "id": "c3",
            "zh": "教室。",
            "pinyin": "jiàoshì."
          }
        ],
        "explanation": "Để ý cực tinh tế: 22 dùng 二十二, tầng 2 (thứ tự) dùng 二楼, đếm số lượng 2 phòng dùng 两间!"
      },
      {
        "id": "l013-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi đọc số điện thoại / số phòng như 'phòng 201', số '1' nên đọc thế nào cho khỏi nhầm với số 7 (qī)?",
        "promptZh": "Mẹo phát âm 'yāo' thay 'yī'",
        "promptPinyin": "yāo trong SĐT",
        "audioText": "Đọc là èr líng yāo (幺 yāo thay cho yī)",
        "options": [
          {
            "id": "A",
            "text": "Đọc là èr líng yāo (幺 yāo thay cho yī)",
            "pinyin": "èr líng yāo",
            "note": "Rõ ràng tuyệt đối khi nghe điện thoại!"
          },
          {
            "id": "B",
            "text": "Đọc là èr líng yì",
            "pinyin": "yì",
            "note": "Dễ lẫn âm"
          },
          {
            "id": "C",
            "text": "Đọc là liǎng líng yī",
            "pinyin": "liǎng",
            "note": "Sai! Mã số dùng èr"
          },
          {
            "id": "D",
            "text": "Bỏ số 1 đi",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ở Trung Quốc, khi đọc số điện thoại, biển số xe, mã OTP, số 1 (yī) được đọc là 'yāo' để không bị nghe nhầm sang số 7 (qī)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-014",
    "lessonNumber": 14,
    "band": 1,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Từ vựng & Nghi vấn 3.0",
    "title": "Bài 14: Hệ Thống Từ Nghi Vấn Vạn Năng (什么 / 谁 / 哪 / 几 / 多少 / 怎么)",
    "subtitle": "Quy tắc VÀNG: Đặt từ để hỏi ĐÚNG NGAY VỊ TRÍ CÂU TRẢ LỜI!",
    "grammarFormula": "Chủ ngữ + Động từ + [Từ Nghi Vấn]?  (KHÔNG ĐẢO từ nghi vấn lên đầu câu như tiếng Anh!)",
    "keyTakeaway": "Tiếng Anh hỏi 'Who are you?' đảo Who lên đầu; tiếng Trung giữ nguyên vị trí đáp án: 你 + 是 + 谁? (Bạn là ai?)",
    "focusWords": [
      {
        "zh": "什么",
        "pinyin": "shénme",
        "hanViet": "THẬP MA",
        "meaning": "cái gì"
      },
      {
        "zh": "谁",
        "pinyin": "shéi / shuí",
        "hanViet": "THÙY",
        "meaning": "ai"
      },
      {
        "zh": "几 vs 多少",
        "pinyin": "jǐ vs duōshao",
        "hanViet": "KỶ / ĐA THIỂU",
        "meaning": "mấy (<10 + lượng từ) vs bao nhiêu"
      },
      {
        "zh": "怎么样",
        "pinyin": "zěnmeyàng",
        "hanViet": "CHẨM MA DẠNG",
        "meaning": "như thế nào (hỏi ý kiến/tình trạng)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "今天下午你想买什么水果？要买多少？",
        "pinyin": "Jīntiān xiàwǔ nǐ xiǎng mǎi shénme shuǐguǒ? Yào mǎi duōshao?",
        "vi": "Chiều nay bạn muốn mua trái cây gì? Định mua bao nhiêu?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我想买两斤苹果。那家店的苹果怎么样？",
        "pinyin": "Wǒ xiǎng mǎi liǎng jīn píngguǒ. Nà jiā diàn de píngguǒ zěnmeyàng?",
        "vi": "Tôi muốn mua hai cân táo. Táo ở cửa hàng đó thế nào?"
      }
    ],
    "exercises": [
      {
        "id": "l014-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định từ nghi vấn chuyên dùng để hỏi CÁCH LÀM ('làm thế nào'):",
        "promptZh": "怎么去",
        "promptPinyin": "zěnme qù",
        "audioText": "怎么去",
        "options": [
          {
            "id": "A",
            "text": "怎么 (zěnme) + Động từ = Làm thế nào để...",
            "pinyin": "zěnme",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "什么 (shénme)",
            "pinyin": "cái gì",
            "note": "Hỏi vật/sự việc"
          },
          {
            "id": "C",
            "text": "怎么样 (zěnmeyàng)",
            "pinyin": "ra sao/thế nào",
            "note": "Đặt cuối câu hỏi tính chất/cảm nhận"
          },
          {
            "id": "D",
            "text": "多少 (duōshao)",
            "pinyin": "bao nhiêu",
            "note": "Hỏi số lượng/giá"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt rạch ròi: 怎么 + Động từ (怎么写 = viết thế nào?) vs Chủ ngữ + 怎么样 (这本书怎么样 = sách này thế nào?)!"
      },
      {
        "id": "l014-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ hỏi đúng điền vào chỗ trống (lưu ý xem có lượng từ 个 hay không):",
        "promptZh": "你家有___口人？ / 你手机里存了___张照片？",
        "promptPinyin": "Nǐ jiā yǒu ___ kǒu rén? / ...___ zhāng zhàopiàn?",
        "audioText": "几 (ít < 10) / 多少 (nhiều, không bắt buộc lượng từ)",
        "options": [
          {
            "id": "A",
            "text": "几 (ít < 10) / 多少 (nhiều, không bắt buộc lượng từ)",
            "pinyin": "几 / 多少",
            "note": "Chuẩn phân biệt HSK 1"
          },
          {
            "id": "B",
            "text": "多少 ở trước, 几 ở sau",
            "pinyin": "ngược",
            "note": "Số người trong gia đình ít nên dùng 几口人"
          },
          {
            "id": "C",
            "text": "谁 ở cả hai",
            "pinyin": "谁",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "哪 ở cả hai",
            "pinyin": "哪",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "几 luôn hỏi con số ước lượng nhỏ (1–9) và BẮT BUỘC có lượng từ ngay sau (几岁, 几点, 几个人); 多少 dùng cho số lớn hơn 10 hoặc giá tiền!"
      },
      {
        "id": "l014-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Dịch câu: 'Bạn đi siêu thị với ai?' theo ĐÚNG trật tự câu hỏi HSK 3.0:",
        "promptZh": "Tránh đảo từ hỏi như tiếng Anh",
        "promptPinyin": "Nǐ gēn shéi qù chāoshì?",
        "audioText": "你跟谁去超市？",
        "options": [
          {
            "id": "A",
            "text": "你跟谁去超市？",
            "pinyin": "Nǐ gēn shéi qù chāoshì?",
            "note": "Đặt 谁 ngay đúng vị trí 'với [bạn tôi]'"
          },
          {
            "id": "B",
            "text": "谁你跟去超市？",
            "pinyin": "đảo 谁 lên đầu kiểu tiếng Anh",
            "note": "SAI ngữ pháp!"
          },
          {
            "id": "C",
            "text": "你去超市跟谁吗？",
            "pinyin": "thêm 吗 vào câu có từ nghi vấn",
            "note": "SAI KÉP!"
          },
          {
            "id": "D",
            "text": "你什么去超市谁？",
            "pinyin": "loạn từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "LUẬT BẤT DI BẤT DỊCH: Câu đã có 什么/谁/哪/几/怎么 thì CUỐI CÂU CẤM THÊM '吗' (nếu hỏi ý kiến chỉ dùng 呢)!"
      },
      {
        "id": "l014-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi về phương tiện di chuyển chuẩn xác:",
        "promptVi": "Bạn ngày mai đi đến sân bay bằng cách nào?",
        "promptZh": "你明天怎么去机场？",
        "promptPinyin": "Nǐ míngtiān zěnme qù jīchǎng?",
        "audioText": "你明天怎么去机场？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "你",
            "pinyin": "Nǐ"
          },
          {
            "id": "c1",
            "zh": "明天",
            "pinyin": "míngtiān"
          },
          {
            "id": "c2",
            "zh": "怎么去",
            "pinyin": "zěnme qù"
          },
          {
            "id": "c3",
            "zh": "机场？",
            "pinyin": "jīchǎng?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "你",
            "pinyin": "Nǐ"
          },
          {
            "id": "c2",
            "zh": "怎么去",
            "pinyin": "zěnme qù"
          },
          {
            "id": "c1",
            "zh": "明天",
            "pinyin": "míngtiān"
          },
          {
            "id": "c3",
            "zh": "机场？",
            "pinyin": "jīchǎng?"
          }
        ],
        "explanation": "Trạng từ thời gian (明天) có thể đặt ngay sau Chủ ngữ, trước 怎么 + Động từ (去机场)."
      },
      {
        "id": "l014-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Trong từ nghi vấn 什么, ngoài dùng hỏi vật (吃什么 = ăn gì), khi kẹp thêm danh từ 什么书 / 什么人 thì hỏi điều gì?",
        "promptZh": "什么 + Danh từ",
        "promptPinyin": "shénme + N",
        "audioText": "Hỏi loại/tên danh từ đó ('Sách gì? / Người thế nào / Ngày thứ mấy?')",
        "options": [
          {
            "id": "A",
            "text": "Hỏi loại/tên danh từ đó ('Sách gì? / Người thế nào / Ngày thứ mấy?')",
            "pinyin": "loại / tính chất gì",
            "note": "Rất thông dụng"
          },
          {
            "id": "B",
            "text": "Biến thành phủ định",
            "pinyin": "không",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Hỏi thời gian mấy giờ",
            "pinyin": "几点",
            "note": "Dùng 几点"
          },
          {
            "id": "D",
            "text": "Chỉ dùng ở quá khứ",
            "pinyin": "quá khứ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "什么 + Danh từ giống 'What + Noun' (什么颜色 = màu gì, 什么时候 = lúc nào, 什么意思 = ý nghĩa gì)."
      }
    ]
  },
  {
    "id": "hsk30-lesson-015",
    "lessonNumber": 15,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Thời gian & Phương vị",
    "title": "Bài 15: Biểu Đạt Giờ Phút Chuẩn (点 • 分 • 半 • 刻 • 差)",
    "subtitle": "Cách nói giờ kém '差五分八点' và giờ rưỡi, 15 phút chuẩn 3.0",
    "grammarFormula": "Giờ đúng: X点 • Rưỡi: X点半 • 15p/45p: X点一刻 / 三刻 • Giờ kém: 差 + Số phút + (就) + Giờ tới + 点",
    "keyTakeaway": "Tiếng Trung nói 'từ lớn đến nhỏ' (Năm → Tháng → Ngày → Buổi → Giờ → Phút)! Ví dụ: 2026年11月27日晚上8点半.",
    "focusWords": [
      {
        "zh": "点 / 分",
        "pinyin": "diǎn / fēn",
        "hanViet": "ĐIỂM / PHÂN",
        "meaning": "giờ / phút"
      },
      {
        "zh": "半 / 刻",
        "pinyin": "bàn / kè",
        "hanViet": "BÁN / KHẮC",
        "meaning": "rưỡi (30 phút) / khắc (15 phút)"
      },
      {
        "zh": "差",
        "pinyin": "chà",
        "hanViet": "SOÁI",
        "meaning": "kém / thiếu"
      },
      {
        "zh": "零五分",
        "pinyin": "líng wǔ fēn",
        "hanViet": "LINH NGŨ PHÂN",
        "meaning": "05 phút (lẻ)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "现在几点了？火车几点开？",
        "pinyin": "Xiànzài jǐ diǎn le? Huǒchē jǐ diǎn kāi?",
        "vi": "Bây giờ mấy giờ rồi? Tàu hỏa mấy giờ chạy?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "现在差一刻九点，火车九点十分开。",
        "pinyin": "Xiànzài chà yí kè jiǔ diǎn, huǒchē jiǔ diǎn shí fēn kāi.",
        "vi": "Bây giờ là 9 giờ kém 15, tàu 9 giờ 10 chạy."
      }
    ],
    "exercises": [
      {
        "id": "l015-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và đổi '差五分十点' ra giờ đồng hồ số chính xác:",
        "promptZh": "差五分十点",
        "promptPinyin": "chà wǔ fēn shí diǎn",
        "audioText": "差五分十点",
        "options": [
          {
            "id": "A",
            "text": "09:55 (Mười giờ kém 5 phút)",
            "pinyin": "09:55",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "10:05 (Mười giờ lẻ 5)",
            "pinyin": "10:05",
            "note": "Là 十点零五分"
          },
          {
            "id": "C",
            "text": "05:10 (Năm giờ 10)",
            "pinyin": "05:10",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "D",
            "text": "10:15",
            "pinyin": "10:15",
            "note": "Là 十点一刻"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức giờ kém: 差 + [Số phút còn thiếu] + [Giờ sắp tới]点. Ví dụ 9:45 có thể nói 九点四十五分, 九点三刻 hoặc 差一刻十点!"
      },
      {
        "id": "l015-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Cách nói '2 giờ 05 phút chiều' CHUẨN NHẤT là:",
        "promptZh": "Thứ tự Buổi + Giờ (dùng 两点)",
        "promptPinyin": "xiàwǔ liǎng diǎn...",
        "audioText": "下午两点零五分",
        "options": [
          {
            "id": "A",
            "text": "下午两点零五分",
            "pinyin": "Xiàwǔ liǎng diǎn líng wǔ fēn",
            "note": "Buổi trước + 两点 + 零 + phút"
          },
          {
            "id": "B",
            "text": "二点五分下午",
            "pinyin": "dùng 二点 và để buổi ở cuối",
            "note": "Sai 3 lỗi!"
          },
          {
            "id": "C",
            "text": "两点下午五分",
            "pinyin": "lộn trật tự",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "二小时零五",
            "pinyin": "小时 là khoảng thời gian",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "PHÂN BIỆT GIỜ QUAN TRỌNG: 几点 (điểm thời gian lúc 2h = 两点); 几个小时 (khoảng thời lượng 2 tiếng = 两个小时)!"
      },
      {
        "id": "l015-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Chọn câu sắp xếp Lịch Hẹn từ LỚN ĐẾN NHỎ đúng chuẩn HSK 3.0:",
        "promptZh": "Trật tự thời gian 3.0",
        "promptPinyin": "Năm-Tháng-Ngày-Buổi-Giờ",
        "audioText": "明天上午九点一刻",
        "options": [
          {
            "id": "A",
            "text": "明天上午九点一刻",
            "pinyin": "Míngtiān shàngwǔ jiǔ diǎn yí kè",
            "note": "Ngày mai → Buổi sáng → 9h → 15p"
          },
          {
            "id": "B",
            "text": "九点一刻明天上午",
            "pinyin": "ngược kiểu tiếng Việt",
            "note": "Sai hoàn toàn!"
          },
          {
            "id": "C",
            "text": "上午九点明天",
            "pinyin": "đảo buổi lên trước ngày",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一刻九点明天",
            "pinyin": "lộn hết",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ câu thần chú trật tự thời gian & địa điểm: LUÔN ĐI TỪ KHUNG BAO QUÁT LỚN NHẤT ĐẾN CHI TIẾT NHỎ NHẤT!"
      },
      {
        "id": "l015-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói thời gian biểu hàng ngày:",
        "promptVi": "Mỗi sáng bảy giờ rưỡi tôi ăn sáng, tám giờ đi làm.",
        "promptZh": "我每天早上七点半吃早饭，八点去上班。",
        "promptPinyin": "Wǒ měitiān zǎoshang qī diǎn bàn chī zǎofàn, bā diǎn qù shàngbān.",
        "audioText": "我每天早上七点半吃早饭，八点去上班。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我每天早上",
            "pinyin": "Wǒ měitiān zǎoshang"
          },
          {
            "id": "c1",
            "zh": "七点半吃早饭，",
            "pinyin": "qī diǎn bàn chī zǎofàn,"
          },
          {
            "id": "c2",
            "zh": "八点",
            "pinyin": "bā diǎn"
          },
          {
            "id": "c3",
            "zh": "去上班。",
            "pinyin": "qù shàngbān."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "七点半吃早饭，",
            "pinyin": "qī diǎn bàn chī zǎofàn,"
          },
          {
            "id": "c3",
            "zh": "去上班。",
            "pinyin": "qù shàngbān."
          },
          {
            "id": "c2",
            "zh": "八点",
            "pinyin": "bā diǎn"
          },
          {
            "id": "c0",
            "zh": "我每天早上",
            "pinyin": "Wǒ měitiān zǎoshang"
          }
        ],
        "explanation": "Thời gian luôn đứng ngay trước động từ hoặc đầu câu để làm mốc bối cảnh."
      },
      {
        "id": "l015-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn nói 'Tôi đợi bạn NỬA TIẾNG rồi!', nói câu nào chính xác giữa 半 và 个?",
        "promptZh": "Phân biệt 半 + Lượng từ",
        "promptPinyin": "bàn gè xiǎoshí",
        "audioText": "我等你半个小时了！",
        "options": [
          {
            "id": "A",
            "text": "我等你半个小时了！",
            "pinyin": "Wǒ děng nǐ bàn gè xiǎoshí le!",
            "note": "半 đứng trước lượng từ 个 + 小时"
          },
          {
            "id": "B",
            "text": "我等你半点。",
            "pinyin": "bàn diǎn",
            "note": "Sai nghĩa 'giờ rưỡi'"
          },
          {
            "id": "C",
            "text": "我等你个小时半。",
            "pinyin": "gè xiǎoshí bàn",
            "note": "Sai vị trí 半"
          },
          {
            "id": "D",
            "text": "我等半了小时。",
            "pinyin": "bàn le xiǎoshí",
            "note": "Tách cụm sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Lưu ý vị trí chữ 半 (nửa): Nếu đi với lượng từ độc lập (半个小时 = nửa tiếng, 半斤 = nửa cân), 半 đứng TRƯỚC lượng từ; nếu đi sau số nguyên (一个半小时 = 1 tiếng rưỡi), 半 đứng SAU lượng từ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-016",
    "lessonNumber": 16,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Thời gian & Phương vị",
    "title": "Bài 16: Định Vị Không Gian Với 在 (zài) • 有 (yǒu) • 方法 Phương Vị Từ",
    "subtitle": "Nói mạch lạc 'Cái gì ở đâu' vs 'Ở đâu có cái gì'",
    "grammarFormula": "X định vị ở đâu: X + 在 + Nơi chốn (+ 边/面/里)  |  Nơi nào có gì: Nơi chốn + 有 + Danh từ chưa xác định",
    "keyTakeaway": "Khác tiếng Việt: Tiếng Trung đặt ĐỐI TƯỢNG PHƯƠNG VỊ ở SAU danh từ: 桌子上面 (trên mặt bàn), 学校旁边 (bên cạnh trường)!",
    "focusWords": [
      {
        "zh": "上面 / 下面",
        "pinyin": "shàngmiàn / xiàmiàn",
        "hanViet": "THƯỢNG DIỆN / HẠ DIỆN",
        "meaning": "bên trên / bên dưới"
      },
      {
        "zh": "里面 / 外面",
        "pinyin": "lǐmiàn / wàimiàn",
        "hanViet": "LÝ DIỆN / NGOẠI DIỆN",
        "meaning": "bên trong / bên ngoài"
      },
      {
        "zh": "旁边 / 对面",
        "pinyin": "pángbiān / duìmiàn",
        "hanViet": "BÀNG BIÊN / ĐỐI DIỆN",
        "meaning": "bên cạnh / đối diện"
      },
      {
        "zh": "中间",
        "pinyin": "zhōngjiān",
        "hanViet": "TRUNG GIAN",
        "meaning": "ở giữa"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请问，地铁站在银行的哪边？",
        "pinyin": "Qǐngwèn, dìtiězhàn zài yínháng de nǎ biān?",
        "vi": "Xin hỏi, ga tàu điện ngầm nằm phía nào của ngân hàng ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "地铁站就在银行对面，旁边还有一家超市。",
        "pinyin": "Dìtiězhàn jiù zài yínháng duìmiàn, pángbiān hái yǒu yì jiā chāoshì.",
        "vi": "Ga tàu điện ở ngay đối diện ngân hàng, bên cạnh còn có một siêu thị nữa."
      }
    ],
    "exercises": [
      {
        "id": "l016-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và chọn cách diễn đạt ĐÚNG cho 'Ở trong cặp sách có ba quyển sách':",
        "promptZh": "书包里有几本书",
        "promptPinyin": "Shūbāo lǐ yǒu jǐ běn shū?",
        "audioText": "书包里有几本书",
        "options": [
          {
            "id": "A",
            "text": "书包里有两本书。",
            "pinyin": "Shūbāo lǐ yǒu liǎng běn shū.",
            "note": "Dùng [Địa điểm + 里 + 有 + Vật]"
          },
          {
            "id": "B",
            "text": "里书包有两本书。",
            "pinyin": "đưa 里 lên đầu như tiếng Việt 'trong'",
            "note": "SAI KINH ĐIỂN!"
          },
          {
            "id": "C",
            "text": "书包在两本书。",
            "pinyin": "dùng 在 ngược vai chủ-tân",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "两本书有书包里。",
            "pinyin": "sai logic tồn tại",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Không bao giờ đưa chữ 里 (lǐ - trong) lên trước danh từ như tiếng Việt 'trong cặp'! Luôn nói: [Danh từ] + 里 / 上 / 下!"
      },
      {
        "id": "l016-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu dùng ĐÚNG phân biệt giữa 在 (vị trí) và 有 (sự tồn tại):",
        "promptZh": "Tìm câu chuẩn vị trí & tồn tại",
        "promptPinyin": "zài vs yǒu",
        "audioText": "猫在椅子下面。 / 椅子下面有一只猫。",
        "options": [
          {
            "id": "A",
            "text": "猫在椅子下面。 / 椅子下面有一只猫。",
            "pinyin": "đều đúng chuẩn ngữ pháp 3.0!",
            "note": "Vật xác định dùng 在; chưa xác định dùng 有"
          },
          {
            "id": "B",
            "text": "一只猫在椅子下面有。",
            "pinyin": "trộn cả 在 và 有",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "椅子下面在猫。",
            "pinyin": "đưa nơi chốn làm chủ ngữ với 在",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "在书桌子上。",
            "pinyin": "thiếu chủ ngữ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu người nghe ĐÃ biết con mèo (con mèo nhà mình) → 猫在椅子下面; nếu giới thiệu lần đầu có con mèo xuất hiện dưới ghế → 椅子下面有一只猫!"
      },
      {
        "id": "l016-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi dùng phương vị từ với tên địa danh lớn (như 北京, 中国, 学校), quy tắc đi với 里/上 thế nào?",
        "promptZh": "Nơi chốn + phương vị",
        "promptPinyin": "Běijīng vs zhuōzi",
        "audioText": "Nơi chốn tự nó là địa điểm (我在北京, 他去学校) KHÔNG CẦN thêm 里; đồ vật bình thường (桌子上, 书包里) BẮT BUỘC thêm!",
        "options": [
          {
            "id": "A",
            "text": "Nơi chốn tự nó là địa điểm (我在北京, 他去学校) KHÔNG CẦN thêm 里; đồ vật bình thường (桌子上, 书包里) BẮT BUỘC thêm!",
            "pinyin": "Tên địa danh không cần thêm 里/上",
            "note": "Rất chuẩn HSK!"
          },
          {
            "id": "B",
            "text": "Phải nói 我在北京里",
            "pinyin": "Běijīng lǐ",
            "note": "Sai tự nhiên"
          },
          {
            "id": "C",
            "text": "Cấm nói 桌子上",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phải dùng 里面 tất cả",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Động từ 在 + [北京 / 图书馆 / 医院] là đủ vì chúng đã là danh từ địa điểm; còn 桌子, 杯子, 房间, 电脑 phải gắn 上/里 mới biến thành 'nơi chốn'!"
      },
      {
        "id": "l016-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu mô tả vị trí hành động (Địa điểm luôn đặt TRƯỚC động từ):",
        "promptVi": "Tôi cùng bạn cùng lớp đọc sách ở trong thư viện.",
        "promptZh": "我和同学在图书馆里一起看书。",
        "promptPinyin": "Wǒ hé tóngxué zài túshūguǎn lǐ kànshū.",
        "audioText": "我和同学在图书馆里一起看书。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我和同学",
            "pinyin": "Wǒ hé tóngxué"
          },
          {
            "id": "c1",
            "zh": "在图书馆里",
            "pinyin": "zài túshūguǎn lǐ"
          },
          {
            "id": "c2",
            "zh": "一起",
            "pinyin": "yìqǐ"
          },
          {
            "id": "c3",
            "zh": "看书。",
            "pinyin": "kànshū."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "一起",
            "pinyin": "yìqǐ"
          },
          {
            "id": "c0",
            "zh": "我和同学",
            "pinyin": "Wǒ hé tóngxué"
          },
          {
            "id": "c1",
            "zh": "在图书馆里",
            "pinyin": "zài túshūguǎn lǐ"
          },
          {
            "id": "c3",
            "zh": "看书。",
            "pinyin": "kànshū."
          }
        ],
        "explanation": "NGUYÊN TẮC CỐT LÕI: Tiếng Việt nói 'đọc sách ở thư viện' (địa điểm sau), Tiếng Trung nói 'ở thư viện đọc sách' (在 + Địa điểm + Động từ)!"
      },
      {
        "id": "l016-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'A nằm giữa B và C' (ví dụ: Bưu điện ở giữa bệnh viện và công viên), ta ghép thế nào?",
        "promptZh": "Cấu trúc 在 A 和 B 中间",
        "promptPinyin": "zài...zhōngjiān",
        "audioText": "邮局在医院和公园中间。",
        "options": [
          {
            "id": "A",
            "text": "邮局在医院和公园中间。",
            "pinyin": "Yóujú zài yīyuàn hé gōngyuán zhōngjiān.",
            "note": "Đưa 中间 ra cuối sau cả A 和 B!"
          },
          {
            "id": "B",
            "text": "邮局在中间医院和公园。",
            "pinyin": "đưa 中间 lên trước theo tiếng Việt",
            "note": "SAI!"
          },
          {
            "id": "C",
            "text": "医院中间邮局公园。",
            "pinyin": "loạn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "邮局和医院在公园中间。",
            "pinyin": "sai đối tượng",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức không thể quên: X + 在 + A + 和 + B + 中间!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-017",
    "lessonNumber": 17,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Từ vựng & Lượng từ 3.0",
    "title": "Bài 17: Hệ Thống Lượng Từ Thiết Yếu (个 • 本 • 张 • 只 • 条 • 件 • 辆 • 瓶)",
    "subtitle": "Bỏ thói quen dùng mỗi '个' cho mọi danh từ — dùng lượng từ chuẩn điểm cao HSK",
    "grammarFormula": "Số từ / 这 / 那 / 几  +  LƯỢNG TỪ  +  Danh từ",
    "keyTakeaway": "Mỗi lượng từ mang hình dáng: 张 (mặt phẳng: bàn/giấy/ảnh) • 条 (vật dài uốn: quần/cá/đường/chó) • 本 (gáy đóng: sách/vở) • 辆 (có bánh: xe)!",
    "focusWords": [
      {
        "zh": "张",
        "pinyin": "zhāng",
        "hanViet": "TRƯƠNG",
        "meaning": "tờ, tấm, chiếc (bàn/giấy/vé/ảnh/giường)"
      },
      {
        "zh": "件",
        "pinyin": "jiàn",
        "hanViet": "KIỆN",
        "meaning": "chiếc/bộ (áo/sự việc)"
      },
      {
        "zh": "条",
        "pinyin": "tiáo",
        "hanViet": "ĐIỀU",
        "meaning": "con/chiếc dài (cá/chó/quần/váy/con đường/tin nhắn)"
      },
      {
        "zh": "位",
        "pinyin": "wèi",
        "hanViet": "VỊ",
        "meaning": "vị (lượng từ kính trọng dành cho người)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "阿姨，我想买两件白衬衫和一条黑裤子。",
        "pinyin": "Āyí, wǒ xiǎng mǎi liǎng jiàn bái chènshān hé yì tiáo hēi kùzi.",
        "vi": "Cô ơi, cháu muốn mua hai chiếc áo sơ mi trắng và một chiếc quần đen."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好的，旁边还有几双新皮鞋，你可以试试看！",
        "pinyin": "Hǎo de, pángbiān hái yǒu jǐ shuāng xīn píxié, nǐ kěyǐ shìshi kàn!",
        "vi": "Được rồi, bên cạnh còn có mấy đôi giày da mới, cháu có thể thử xem sao!"
      }
    ],
    "exercises": [
      {
        "id": "l017-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và ghép ĐÚNG lượng từ cho bộ trang phục áo – quần – giày:",
        "promptZh": "一件衣服 • 一条裤子 • 一双鞋",
        "promptPinyin": "yí jiàn yīfu • yì tiáo kùzi • yì shuāng xié",
        "audioText": "一件衣服 • 一条裤子 • 一双鞋",
        "options": [
          {
            "id": "A",
            "text": "Áo = 件 (jiàn) | Quần/Váy = 条 (tiáo) | Giày/Đũa = 双 (shuāng)",
            "pinyin": "件 / 条 / 双",
            "note": "Chuẩn xác tuyệt đối!"
          },
          {
            "id": "B",
            "text": "Áo = 条 | Quần = 本 | Giày = 张",
            "pinyin": "sai hình dáng",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "Tất cả dùng 张",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Giày dùng 辆",
            "pinyin": "辆 dùng cho xe",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Áo che thân (件), quần/váy dài ống (条), giày/đũa/tất đi có đôi có cặp (一双)!"
      },
      {
        "id": "l017-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu dùng ĐÚNG cặp lượng từ tương ứng cho 4 danh từ (sách • mèo • xe đạp • vé máy bay):",
        "promptZh": "一本__ / 一只__ / 一辆__ / 一张__",
        "promptPinyin": "lượng từ HSK 2",
        "audioText": "一本书 • 一只猫 • 一辆自行车 • 一张机票",
        "options": [
          {
            "id": "A",
            "text": "一本书 • 一只猫 • 一辆自行车 • 一张机票",
            "pinyin": "本 / 只 / 辆 / 张",
            "note": "Đúng cả 4!"
          },
          {
            "id": "B",
            "text": "一张书 • 一辆猫 • 一只车 • 一本票",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "一件书 • 一双猫",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一条书 • 一位猫",
            "pinyin": "位 chỉ dùng cho NGƯỜI",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo ghi nhớ theo bộ thủ: 辆 có bộ Xe (车), 张 có liên quan căng mặt phẳng, Bản (本) là gốc đóng quyển!"
      },
      {
        "id": "l017-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong tình huống lịch sự gặp cô giáo, bác sĩ hay khách hàng, dùng lượng từ nào thay '个' để thể hiện đẳng cấp văn hóa?",
        "promptZh": "Lượng từ tôn trọng người",
        "promptPinyin": "gè vs wèi",
        "audioText": "位 (wèi) — ví dụ: 这位是王教授 / 三位客人",
        "options": [
          {
            "id": "A",
            "text": "位 (wèi) — ví dụ: 这位是王教授 / 三位客人",
            "pinyin": "位",
            "note": "Lịch sự chuẩn HSK 3.0"
          },
          {
            "id": "B",
            "text": "只 (zhī)",
            "pinyin": "只 dùng cho động vật nhỏ/tay chân một chiếc",
            "note": "Mất lịch sự nếu gọi người!"
          },
          {
            "id": "C",
            "text": "条 (tiáo)",
            "pinyin": "chỉ vật dài/cá/chó",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "本 (běn)",
            "pinyin": "dùng cho sách",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luôn nói '两位老师 (liǎng wèi lǎoshī)', '您找哪位?' (Ngài tìm vị nào?) khi giao tiếp chuyên nghiệp."
      },
      {
        "id": "l017-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu đặt mua đồ dùng tại nhà hàng:",
        "promptVi": "Xin cho tôi một bát mì bò và hai đôi đũa.",
        "promptZh": "请给我一碗牛肉面和两双筷子。",
        "promptPinyin": "Qǐng gěi wǒ yì wǎn niúròumiàn hé liǎng shuāng kuàizi.",
        "audioText": "请给我一碗牛肉面和两双筷子。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请给我",
            "pinyin": "Qǐng gěi wǒ"
          },
          {
            "id": "c1",
            "zh": "一碗牛肉面",
            "pinyin": "yì wǎn niúròumiàn"
          },
          {
            "id": "c2",
            "zh": "和",
            "pinyin": "hé"
          },
          {
            "id": "c3",
            "zh": "两双筷子。",
            "pinyin": "liǎng shuāng kuàizi."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "一碗牛肉面",
            "pinyin": "yì wǎn niúròumiàn"
          },
          {
            "id": "c3",
            "zh": "两双筷子。",
            "pinyin": "liǎng shuāng kuàizi."
          },
          {
            "id": "c2",
            "zh": "和",
            "pinyin": "hé"
          },
          {
            "id": "c0",
            "zh": "请给我",
            "pinyin": "Qǐng gěi wǒ"
          }
        ],
        "explanation": "Đũa gồm 2 chiếc song song nên lượng từ luôn là 双 (shuāng)!"
      },
      {
        "id": "l017-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'tin tức/thông tin' (新闻 / 消息), 'con sông' (河), 'con đường' (路) hay 'chuyến/lượt đi lại', từ nào dùng lượng từ 条?",
        "promptZh": "Phạm vi mở rộng của 条",
        "promptPinyin": "yì tiáo...",
        "audioText": "Cả 3 từ (一条路 • 一条河 • 一条消息/新闻) đều dùng 条!",
        "options": [
          {
            "id": "A",
            "text": "Cả 3 từ (一条路 • 一条河 • 一条消息/新闻) đều dùng 条!",
            "pinyin": "一条路/河/消息",
            "note": "Rất hay xuất hiện trong HSK 3"
          },
          {
            "id": "B",
            "text": "Chỉ con cá mới dùng 条",
            "pinyin": "chỉ cá",
            "note": "Thiếu rộng"
          },
          {
            "id": "C",
            "text": "Đều dùng 张",
            "pinyin": "张",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đều dùng 只",
            "pinyin": "只",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài vật dài (路/河/鱼/裤子), những thông tin trừu tượng dài nối tiếp như 一条建议 (lời khuyên), 一条消息 (tin nhắn) cũng dùng 条!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-018",
    "lessonNumber": 18,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Động từ & Năng nguyện",
    "title": "Bài 18: Tam Đại Năng Nguyện Từ: 会 (huì) • 能 (néng) • 可以 (kěyǐ)",
    "subtitle": "Phân biệt chuẩn xác giữa 'biết làm', 'có năng lực làm' và 'được phép làm'",
    "grammarFormula": "会 = kỹ năng qua học tập (会说中文) | 能 = năng lực / hoàn cảnh cho phép | 可以 = xin phép / đề xuất (我可以进来吗?)",
    "keyTakeaway": "Từ chối lịch sự xin phép KHÔNG dùng '不可以说', mà phải dùng '不行 / 不能'! Còn trả lời đồng ý dùng '可以 / 行'.",
    "focusWords": [
      {
        "zh": "会",
        "pinyin": "huì",
        "hanViet": "HỘI",
        "meaning": "biết (kỹ năng đã học) / sẽ (khả năng tương lai)"
      },
      {
        "zh": "能",
        "pinyin": "néng",
        "hanViet": "NĂNG",
        "meaning": "có thể (năng lực, điều kiện thực tế)"
      },
      {
        "zh": "可以",
        "pinyin": "kěyǐ",
        "hanViet": "KHẢ DĨ",
        "meaning": "có thể (xin phép, đề nghị, được)"
      },
      {
        "zh": "愿意",
        "pinyin": "yuànyì",
        "hanViet": "NGUYỆN Ý",
        "meaning": "bằng lòng, sẵn lòng"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你会游泳吗？今天太热了，我们去游泳好不好？",
        "pinyin": "Nǐ huì yóuyǒng ma? Jīntiān tài rè le, wǒmen qù yóuyǒng hǎo bu hǎo?",
        "vi": "Bạn biết bơi không? Hôm nay nóng quá, mình đi bơi được không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我会游泳，但是今天感冒了，不能去，明天可以吗？",
        "pinyin": "Wǒ huì yóuyǒng, dànshì jīntiān gǎnmào le, bù néng qù, míngtiān kěyǐ ma?",
        "vi": "Mình biết bơi, nhưng hôm nay bị cảm rồi nên không đi được, ngày mai có được không?"
      }
    ],
    "exercises": [
      {
        "id": "l018-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe mẫu đối thoại xin phép trong lớp và chọn câu chuẩn nhất:",
        "promptZh": "请问，我可以在这儿坐吗？",
        "promptPinyin": "Qǐngwèn, wǒ kěyǐ zài zhèr zuò ma?",
        "audioText": "请问，我可以在这儿坐吗？",
        "options": [
          {
            "id": "A",
            "text": "请问，我可以在这儿坐吗？(Tôi có thể ngồi đây không?)",
            "pinyin": "kěyǐ xin phép",
            "note": "Chuẩn giao tiếp 100%!"
          },
          {
            "id": "B",
            "text": "我会在坐这儿吗？",
            "pinyin": "dùng 会 cho xin phép",
            "note": "Sai! Ngồi không phải kỹ năng phải học"
          },
          {
            "id": "C",
            "text": "我能坐吗这里？",
            "pinyin": "sai vị trí 在这儿",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不可以坐我吗？",
            "pinyin": "lộn trật tự",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi xin phép lịch sự làm gì đó (ngồi đây, mở cửa, mượn bút), luôn ưu tiên 可以 (hoặc 能) + trong phòng; KHÔNG dùng 会!"
      },
      {
        "id": "l018-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng động từ năng nguyện: 'Cậu ấy HỌC LÁI XE 3 tháng nên ___ lái xe ô tô, nhưng hôm nay uống rượu nên tuyệt đối ___ lái xe!'",
        "promptZh": "Phân biệt 会 vs 不能",
        "promptPinyin": "kỹ năng vs điều kiện cấm",
        "audioText": "会 (biết kỹ năng) / 不能 (không thể / bị cấm)",
        "options": [
          {
            "id": "A",
            "text": "会 (biết kỹ năng) / 不能 (không thể / bị cấm)",
            "pinyin": "会 / 不能",
            "note": "Hoàn hảo!"
          },
          {
            "id": "B",
            "text": "可以 / 不会",
            "pinyin": "không hợp nghĩa uống rượu bị cấm",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不能 / 可以",
            "pinyin": "trái ngược hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "想 / 会",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Có bằng kỹ năng → 会开车; bị cấm hoặc điều kiện sức khỏe/pháp luật không cho phép → 不能开车!"
      },
      {
        "id": "l018-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Ngoài nghĩa 'biết kỹ năng' (我会弹钢琴), chữ '会' trong câu '明天会下雨吗？' mang nghĩa gì?",
        "promptZh": "Nghĩa thứ 2 cực quan trọng của 会",
        "promptPinyin": "huì = sẽ (dự đoán)",
        "audioText": "Diễn tả dự đoán sự việc CÓ KHẢ NĂNG SẼ XẢY RA ('Trời sẽ mưa không?')",
        "options": [
          {
            "id": "A",
            "text": "Diễn tả dự đoán sự việc CÓ KHẢ NĂNG SẼ XẢY RA ('Trời sẽ mưa không?')",
            "pinyin": "sẽ (dự đoán)",
            "note": "Rất hay thi HSK 2–3!"
          },
          {
            "id": "B",
            "text": "Trời biết học cách mưa",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Trời xin phép mưa",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Trời đã từng mưa",
            "pinyin": "quá khứ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi chủ ngữ là thời tiết, sự việc tương lai (明天会冷, 他一定会来), 会 đóng vai trò trợ từ tương lai 'sẽ'!"
      },
      {
        "id": "l018-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu kết hợp cả nghĩa tương lai và kỹ năng:",
        "promptVi": "Cậu ấy biết nói tiếng Trung và ngày mai nhất định sẽ giúp chúng ta.",
        "promptZh": "他会说中文，明天一定会帮助我们。",
        "promptPinyin": "Tā huì shuō Zhōngwén, míngtiān yídìng huì bāngzhù wǒmen.",
        "audioText": "他会说中文，明天一定会帮助我们。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "他会说中文，",
            "pinyin": "Tā huì shuō Zhōngwén,"
          },
          {
            "id": "c1",
            "zh": "明天",
            "pinyin": "míngtiān"
          },
          {
            "id": "c2",
            "zh": "一定会",
            "pinyin": "yídìng huì"
          },
          {
            "id": "c3",
            "zh": "帮助我们。",
            "pinyin": "bāngzhù wǒmen."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "明天",
            "pinyin": "míngtiān"
          },
          {
            "id": "c3",
            "zh": "帮助我们。",
            "pinyin": "bāngzhù wǒmen."
          },
          {
            "id": "c2",
            "zh": "一定会",
            "pinyin": "yídìng huì"
          },
          {
            "id": "c0",
            "zh": "他会说中文，",
            "pinyin": "Tā huì shuō Zhōngwén,"
          }
        ],
        "explanation": "Câu siêu mượt minh họa 2 chức năng của 会 trong cùng một câu."
      },
      {
        "id": "l018-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi người khác hỏi '请问，这里可以拍照吗？' mà nơi đó CẤM chụp ảnh, nhân viên nên lịch sự nói gì?",
        "promptZh": "Cách từ chối dùng 不 + 能 / 不行",
        "promptPinyin": "cấm làm gì",
        "audioText": "对不起，这里不能拍照。(Xin lỗi, ở đây không được chụp ảnh.)",
        "options": [
          {
            "id": "A",
            "text": "对不起，这里不能拍照。(Xin lỗi, ở đây không được chụp ảnh.)",
            "pinyin": "不能 / 不可以",
            "note": "Lịch sự và chuẩn ngữ pháp!"
          },
          {
            "id": "B",
            "text": "不会拍照。(Không biết chụp ảnh)",
            "pinyin": "bù huì pāizhào",
            "note": "Sai nghĩa hoàn toàn!"
          },
          {
            "id": "C",
            "text": "没有拍照。",
            "pinyin": "đã không chụp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不想拍照。",
            "pinyin": "không muốn chụp",
            "note": "Sai ngữ cảnh"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong biển cấm ở Trung Quốc luôn dùng '请勿...' hoặc '不能...' (tuyệt đối không dùng 不会 để cấm đoán)."
      }
    ]
  },
  {
    "id": "hsk30-lesson-019",
    "lessonNumber": 19,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 19: Trạng Thái Tiếp Diễn 正在 (zhèngzài) • 在 • 着 (zhe) • 呢",
    "subtitle": "Diễn tả hành động ĐANG XẢY RA hoặc trạng thái ĐANG DUY TRÌ",
    "grammarFormula": "Đang hành động: (正)在 + Động từ (+ 呢)  |  Trạng thái duy trì tĩnh: Động từ + 着 (+ Tân ngữ)",
    "keyTakeaway": "Phân biệt cực hay: '他正在穿大衣' (Anh ấy đang thực hiện động tác xỏ áo vào) vs '他穿着一件大衣' (Áo đang mặc sẵn trên người anh ấy)!",
    "focusWords": [
      {
        "zh": "正在",
        "pinyin": "zhèngzài",
        "hanViet": "CHÍNH TẠI",
        "meaning": "đang (nhấn mạnh ngay lúc này)"
      },
      {
        "zh": "着",
        "pinyin": "zhe",
        "hanViet": "TRƯỚC",
        "meaning": "trợ từ trạng thái đang duy trì"
      },
      {
        "zh": "穿着",
        "pinyin": "chuānzhe",
        "hanViet": "XUYÊN TRƯỚC",
        "meaning": "đang mặc trên người"
      },
      {
        "zh": "开着",
        "pinyin": "kāizhe",
        "hanViet": "KHAI TRƯỚC",
        "meaning": "đang mở sẵn (cửa/đèn)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "外边正在下雪呢，你怎么还开着窗户？",
        "pinyin": "Wàibiān zhèngzài xiàxuě ne, nǐ zěnme hái kāizhe chuānghu?",
        "vi": "Bên ngoài trời đang đổ tuyết đấy, sao bạn vẫn đang mở cửa sổ thế?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "屋子里有点儿热，我关着空调呢！",
        "pinyin": "Wūzi lǐ yǒudiǎnr rè, wǒ guānzhe kōngtiáo ne!",
        "vi": "Trong phòng hơi nóng, tôi đang tắt điều hòa mà!"
      }
    ],
    "exercises": [
      {
        "id": "l019-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu '桌子上放着一本书' (Trên bàn đang đặt một quyển sách) và phân tích chữ 着:",
        "promptZh": "桌子上放着一本书",
        "promptPinyin": "Zhuōzi shàng fàngzhe yì běn shū.",
        "audioText": "桌子上放着一本书",
        "options": [
          {
            "id": "A",
            "text": "Biểu thị TRẠNG THÁI TĨNH đang tồn tại sẵn (quyển sách nằm sẵn trên bàn)",
            "pinyin": "trạng thái tĩnh duy trì",
            "note": "Chuẩn ngữ pháp HSK 2–3"
          },
          {
            "id": "B",
            "text": "Ai đó đang cầm sách đặt xuống",
            "pinyin": "đang diễn ra",
            "note": "Nếu đang làm động tác phải dùng 正在放"
          },
          {
            "id": "C",
            "text": "Quyển sách đã mất",
            "pinyin": "đã qua",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đang hỏi đường",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức tồn tại kết hợp 着: [Nơi chốn] + [Động từ tĩnh như 放/写/画/站/坐/挂] + 着 + [Vật gì đó]."
      },
      {
        "id": "l019-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Điền vào cấu trúc 'Động từ 1 + 着 + Động từ 2' diễn tả 2 việc làm song song (Vừa cười vừa nói):",
        "promptZh": "她总是笑___跟我说话。",
        "promptPinyin": "Tā zǒngshì xiào ___ gēn wǒ shuōhuà.",
        "audioText": "着 (笑着说话 = vừa cười vừa nói)",
        "options": [
          {
            "id": "A",
            "text": "着 (笑着说话 = vừa cười vừa nói)",
            "pinyin": "着",
            "note": "Cấu trúc V1着V2 cực chuẩn!"
          },
          {
            "id": "B",
            "text": "了 (xong rồi)",
            "pinyin": "了",
            "note": "Sai ngữ cảnh song song"
          },
          {
            "id": "C",
            "text": "过 (từng)",
            "pinyin": "过",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "的",
            "pinyin": "的",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "V1 + 着 biểu thị TƯ THẾ/TRẠNG THÁI kèm theo khi làm V2: 站着看书 (đứng đọc sách), 坐着吃饭 (ngồi ăn cơm), 听着音乐学习!"
      },
      {
        "id": "l019-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Vì sao KHÔNG BAO GIỜ được ghép 正在 với '是 / 有 / 知道 / 喜欢'?",
        "promptZh": "Động từ CẤM dùng với 正在",
        "promptPinyin": "tâm lý & quan hệ không dùng 在",
        "audioText": "Vì đây là động từ trạng thái/tâm lý cố định, không phải hành động diễn tiến theo giây",
        "options": [
          {
            "id": "A",
            "text": "Vì đây là động từ trạng thái/tâm lý cố định, không phải hành động diễn tiến theo giây",
            "pinyin": "trạng thái không dùng 正在",
            "note": "Kiến thức cốt lõi HSK 3.0"
          },
          {
            "id": "B",
            "text": "Vì chúng quá dài",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Vì phải thêm 了",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thực ra vẫn nói 我正在是学生",
            "pinyin": "sai hoàn toàn",
            "note": "Không tồn tại!"
          }
        ],
        "correctIndex": 0,
        "explanation": "CẤM NÓI '*我正在喜欢她' hay '*我正在知道'; nhóm tâm lý/tồn tại là điểm nóng hay kiểm tra sửa lỗi câu HSK 3.0!"
      },
      {
        "id": "l019-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu diễn tả hoạt động đang diễn ra kèm ngữ khí 呢:",
        "promptVi": "Anh trai đang nghe tin tức bằng điện thoại đấy.",
        "promptZh": "哥哥正在用手机听新闻呢。",
        "promptPinyin": "Gēge zhèngzài yòng shǒujī tīng xīnwén ne.",
        "audioText": "哥哥正在用手机听新闻呢。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "哥哥",
            "pinyin": "Gēge"
          },
          {
            "id": "c1",
            "zh": "正在",
            "pinyin": "zhèngzài"
          },
          {
            "id": "c2",
            "zh": "用手机",
            "pinyin": "yòng shǒujī"
          },
          {
            "id": "c3",
            "zh": "听新闻呢。",
            "pinyin": "tīng xīnwén ne."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "哥哥",
            "pinyin": "Gēge"
          },
          {
            "id": "c3",
            "zh": "听新闻呢。",
            "pinyin": "tīng xīnwén ne."
          },
          {
            "id": "c2",
            "zh": "用手机",
            "pinyin": "yòng shǒujī"
          },
          {
            "id": "c1",
            "zh": "正在",
            "pinyin": "zhèngzài"
          }
        ],
        "explanation": "Trợ từ 呢 đặt ở cuối câu (dù không có dấu hỏi) giúp xác nhận 'hành động đang diễn ra ngay lúc này' tự nhiên nhất."
      },
      {
        "id": "l019-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn câu dùng ĐÚNG nét nghĩa: 'Thầy giáo đang đứng trên bục giảng bài.'",
        "promptZh": "Tư thế V1着 + V2",
        "promptPinyin": "zhànzhe jiǎngkè",
        "audioText": "老师站在黑板前边笑着讲课。",
        "options": [
          {
            "id": "A",
            "text": "老师站在黑板前边笑着讲课。",
            "pinyin": "Lǎoshī zhàn zài hēibǎn qiánbiān xiàozhe jiǎngkè.",
            "note": "Dùng đứng ở đâu + cười講 bài (V着V)"
          },
          {
            "id": "B",
            "text": "老师正在站课。",
            "pinyin": "sai cụm",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "老师站过讲课了。",
            "pinyin": "đã từng",
            "note": "Sai nghĩa đang diễn ra"
          },
          {
            "id": "D",
            "text": "老师没站课。",
            "pinyin": "phủ định",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vừa giữ một tư thế/biểu cảm (站着/笑着/拿着) vừa làm việc chính là điểm ngữ pháp sáng giá của HSK 2–3!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-020",
    "lessonNumber": 20,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 20: Quá Khứ & Hoàn Thành — Phân Biệt Rạch Ròi '了 (le)' vs '过 (guo)'",
    "subtitle": "Giải tỏa nỗi sợ lớn nhất của người học: Khi nào dùng 了, khi nào dùng 过, và phủ định là 没!",
    "grammarFormula": "了 (hoàn thành việc cụ thể / thay đổi mới) | 过 (kinh nghiệm ĐÃ TỪNG trải qua) | Phủ định cả hai ĐỀU dùng 没(有)!",
    "keyTakeaway": "CHÚ Ý CỰC MẠNH: Khi phủ định quá khứ với 没, PHẢI BỎ '了' (Không nói *没去了, phải nói 没去!), nhưng VẪN GIỮ '过' (没去过 = chưa từng đi)!",
    "focusWords": [
      {
        "zh": "去了",
        "pinyin": "qù le",
        "hanViet": "KHỨ LIỄU",
        "meaning": "đã đi rồi"
      },
      {
        "zh": "去过",
        "pinyin": "qù guo",
        "hanViet": "KHỨ QUÁ",
        "meaning": "đã từng đi"
      },
      {
        "zh": "没有去",
        "pinyin": "méiyǒu qù",
        "hanViet": "MỘT HỮU KHỨ",
        "meaning": "đã không đi (bỏ 了!)"
      },
      {
        "zh": "没吃过",
        "pinyin": "méi chī guo",
        "hanViet": "MỘT NGẬT QUÁ",
        "meaning": "chưa từng ăn (giữ 过!)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你去过长城吗？去年我跟家人去过一次。",
        "pinyin": "Nǐ qù guo Chángchéng ma? Qùnián wǒ gēn jiārén qù guo yí cì.",
        "vi": "Bạn từng đi Vạn Lý Trường Thành chưa? Năm ngoái tôi đã từng đi cùng gia đình một lần."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我还没去过呢！不过上周末我买到去北京的火车票了！",
        "pinyin": "Wǒ hái méi qù guo ne! Búguò shàng zhōumò wǒ mǎidào qù Běijīng de huǒchēpiào le!",
        "vi": "Tôi vẫn chưa từng đi đâu! Nhưng cuối tuần trước tôi mua được vé tàu đi Bắc Kinh rồi!"
      }
    ],
    "exercises": [
      {
        "id": "l020-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cặp câu: '他去了上海' vs '他去过上海' và phân tích tình huống hiện tại của anh ấy:",
        "promptZh": "他去过上海",
        "promptPinyin": "Tā qù guo Shànghǎi.",
        "audioText": "他去过上海",
        "options": [
          {
            "id": "A",
            "text": "去过 = đã từng trải nghiệm trong quá khứ và hiện giờ ĐÃ VỀ rồi; 去了 = có thể đang ở Thượng Hải!",
            "pinyin": "去过 = từng trải nghiệm (đã kết thúc)",
            "note": "Chính xác sâu sắc!"
          },
          {
            "id": "B",
            "text": "Hai câu giống nhau hoàn toàn",
            "pinyin": "sai",
            "note": "Khác hẳn trạng thái hiện tại!"
          },
          {
            "id": "C",
            "text": "去过 là chưa bao giờ đi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "去了 là tương lai",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đây là kiến thức phân biệt chuẩn HSK 3.0: Động từ + 过 nhấn mạnh sự việc từng xảy ra và CHẤM DỨT trước hiện tại."
      },
      {
        "id": "l020-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu phủ định quá khứ VIẾT ĐÚNG NGỮ PHÁP 100%:",
        "promptZh": "Phủ định của 了 và 过",
        "promptPinyin": "méi + V / méi + V + guo",
        "audioText": "我昨天没去看电影。 / 我从来没去过美国。",
        "options": [
          {
            "id": "A",
            "text": "我昨天没去看电影。 / 我从来没去过美国。",
            "pinyin": "Bỏ 了, giữ 过!",
            "note": "Chuẩn mực HSK 100%!"
          },
          {
            "id": "B",
            "text": "我昨天没去了看电影。",
            "pinyin": "giữ sai 了 sau 没",
            "note": "SAI KINH ĐIỂN!"
          },
          {
            "id": "C",
            "text": "我昨天不去电影了。",
            "pinyin": "dùng 不 cho việc hôm qua",
            "note": "Sai trợ từ phủ định quá khứ"
          },
          {
            "id": "D",
            "text": "我没去了美国。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nguyên tắc thép: 没 + V (KHÔNG CÓ 了); 没 + V + 过 (GIỮ NGUYÊN 过)!"
      },
      {
        "id": "l020-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '下雨了！(Trời mưa rồi!)' hay '他二十岁了' hay '我不去了', chữ 了 cuối câu diễn tả ý gì?",
        "promptZh": "了2 (ngữ khí cuối câu) vs 了1 (sau động từ)",
        "promptPinyin": "biến hóa mới",
        "audioText": "SỰ THAY ĐỔI TRẠNG THÁI MỚI (trước chưa mưa nay mưa, trước định đi nay đổi ý không đi)",
        "options": [
          {
            "id": "A",
            "text": "SỰ THAY ĐỔI TRẠNG THÁI MỚI (trước chưa mưa nay mưa, trước định đi nay đổi ý không đi)",
            "pinyin": "biến đổi tình huống mới",
            "note": "Cực kỳ quan trọng!"
          },
          {
            "id": "B",
            "text": "Hành động hoàn toàn ở năm ngoái",
            "pinyin": "chỉ quá khứ",
            "note": "Sai — thậm chí nói 'tương lai sắp ăn rồi: 要吃饭了' vẫn dùng được 了2!"
          },
          {
            "id": "C",
            "text": "Chỉ đếm số lượng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là tạm biệt",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đừng đánh đồng 了 = thì Quá khứ! '太贵了 (đắt quá)', '夏天到了 (hè tới rồi)', '要下雪了 (sắp có tuyết rồi)' đều dùng 了 báo hiệu trạng thái mới."
      },
      {
        "id": "l020-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi về trải nghiệm quá khứ và trả lời phủ định:",
        "promptVi": "Bạn đã từng học nấu món Trung Quốc chưa? Tôi vẫn chưa từng học.",
        "promptZh": "你学过做中国菜吗？我还没学过呢。",
        "promptPinyin": "Nǐ xué guo zuò Zhōngguó cài ma? Wǒ hái méi xué guo ne.",
        "audioText": "你学过做中国菜吗？我还没学过呢。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "你学过做中国菜吗？",
            "pinyin": "Nǐ xué guo zuò Zhōngguó cài ma?"
          },
          {
            "id": "c1",
            "zh": "我还",
            "pinyin": "Wǒ hái"
          },
          {
            "id": "c2",
            "zh": "没学过",
            "pinyin": "méi xué guo"
          },
          {
            "id": "c3",
            "zh": "呢。",
            "pinyin": "ne."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "没学过",
            "pinyin": "méi xué guo"
          },
          {
            "id": "c3",
            "zh": "呢。",
            "pinyin": "ne."
          },
          {
            "id": "c0",
            "zh": "你学过做中国菜吗？",
            "pinyin": "Nǐ xué guo zuò Zhōngguó cài ma?"
          },
          {
            "id": "c1",
            "zh": "我还",
            "pinyin": "Wǒ hái"
          }
        ],
        "explanation": "Chú ý sự kết hợp '还 + 没 + V + 过 (+ 呢)' nghĩa là 'vẫn chưa từng...' rất tự nhiên."
      },
      {
        "id": "l020-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi đã mua BA QUYỂN từ điển rồi!', chữ 了1 đặt ở đâu để tự nhiên nhất?",
        "promptZh": "Động từ + 了1 + Số lượng + Tân ngữ",
        "promptPinyin": "mǎi le sān běn",
        "audioText": "我买了三本字典。(HOẶC 我买了三本字典了。)",
        "options": [
          {
            "id": "A",
            "text": "我买了三本字典。(HOẶC 我买了三本字典了。)",
            "pinyin": "V + 了 + Số lượng + Danh từ",
            "note": "Chuẩn quy tắc 了1"
          },
          {
            "id": "B",
            "text": "我买三本字典。",
            "pinyin": "câu bị cụt lửng lơ nếu kể việc đã làm",
            "note": "Thiếu 了 khi có tân ngữ định lượng cụ thể!"
          },
          {
            "id": "C",
            "text": "我了买三本字典。",
            "pinyin": "sai vị trí 了",
            "note": "Không bao giờ đặt 了 trước động từ!"
          },
          {
            "id": "D",
            "text": "我买三本了字典。",
            "pinyin": "tách số lượng khỏi danh từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu động từ mang tân ngữ có số lượng cụ thể đã thực hiện, đặt 了 ngay sau động từ (买了三本 / 喝了两杯) là cấu trúc chuẩn nhất!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-021",
    "lessonNumber": 21,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "So sánh chuẩn 3.0",
    "title": "Bài 21: Cấu Trúc So Sánh Hơn 比 (bǐ) • 没有 (méiyǒu) • 跟...一样 (gēn...yíyàng)",
    "subtitle": "Tránh bẫy thêm '很' trong câu so sánh và biết dùng 一点儿/得多 để nêu mức chênh lệch!",
    "grammarFormula": "A + 比 + B + Tính từ (+ 一点儿 / 得多 / Cụm số lượng)  |  Phủ định: A + 没有 + B (+ 那么) + Tính từ",
    "keyTakeaway": "CẤM TUYỆT ĐỐI trong HSK: Không bao giờ đặt phó từ 很, 非常, 真 vào trước tính từ của câu 比! (SAI: *他比我很高; ĐÚNG: 他比我高得多 / 高一点儿)!",
    "focusWords": [
      {
        "zh": "比",
        "pinyin": "bǐ",
        "hanViet": "TỶ",
        "meaning": "so với (hơn)"
      },
      {
        "zh": "跟……一样",
        "pinyin": "gēn...yíyàng",
        "hanViet": "CÂN...NHẤT DẠNG",
        "meaning": "giống như / bằng với"
      },
      {
        "zh": "高一点儿",
        "pinyin": "gāo yìdiǎnr",
        "hanViet": "CAO NHẤT ĐIỂM NHI",
        "meaning": "cao hơn một chút"
      },
      {
        "zh": "热得多",
        "pinyin": "rè de duō",
        "hanViet": "NHIỆT ĐẮC ĐA",
        "meaning": "nóng hơn nhiều lắm"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "今天的天气比昨天凉快一点儿了。",
        "pinyin": "Jīntiān de tiānqì bǐ zuótiān liángkuai yìdiǎnr le.",
        "vi": "Thời tiết hôm nay mát mẻ hơn hôm qua một chút rồi."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对啊，而且这个西瓜比那个甜得多！",
        "pinyin": "Duì a, érqiě zhège xīguā bǐ nàge tián de duō!",
        "vi": "Đúng vậy, hơn nữa quả dưa hấu này ngọt hơn quả kia nhiều lắm!"
      }
    ],
    "exercises": [
      {
        "id": "l021-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu sau và tìm lỗi sai ngữ pháp kinh điển cần sửa:",
        "promptZh": "哥哥比我很高。",
        "promptPinyin": "Gēge bǐ wǒ hěn gāo.",
        "audioText": "哥哥比我很高。",
        "options": [
          {
            "id": "A",
            "text": "Thừa chữ 很! Phải sửa thành 哥哥比我高 / 哥哥比我高一点儿 / 高得多",
            "pinyin": "bỏ 很 trước tính từ",
            "note": "Lỗi phổ biến #1 ở HSK 2!"
          },
          {
            "id": "B",
            "text": "Sai chữ 我",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Phải đổi 比 thành 了",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câu này hoàn toàn đúng",
            "pinyin": "sai",
            "note": "Sai ngữ pháp HSK 3.0"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong câu 比, tính từ đã thể hiện sự chênh lệch rồi; muốn nhấn mức chênh lệch phải đặt BỔ NGỮ Ở PHÍA SAU tính từ: + 一点儿 (hơi hơn), + 得多 / 多了 (hơn nhiều), hoặc + 5岁 / 两公斤 (hơn cụ thể bao nhiêu)!"
      },
      {
        "id": "l021-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu diễn đạt đúng nghĩa 'Em gái KHÔNG CAO BẰNG anh trai':",
        "promptZh": "Phủ định của so sánh (没有)",
        "promptPinyin": "méiyǒu so sánh",
        "audioText": "妹妹没有哥哥这么/那么高。",
        "options": [
          {
            "id": "A",
            "text": "妹妹没有哥哥这么/那么高。",
            "pinyin": "Mèimei méiyǒu gēge nàme gāo.",
            "note": "Chuẩn cấu trúc A + 没有 + B + (这么/那么) + Adj!"
          },
          {
            "id": "B",
            "text": "妹妹比哥哥不高。",
            "pinyin": "đưa 不 vào sau 比",
            "note": "SAI CẤU TRÚC!"
          },
          {
            "id": "C",
            "text": "哥哥比妹妹没有高。",
            "pinyin": "trộn 比 và 没有",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "妹妹跟哥哥高。",
            "pinyin": "thiếu 一样",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phủ định của A 比 B 高 KHÔNG PHẢI là *A 比 B 不高, mà phải đổi sang: A + 没有 + B + (那么) + Adj, hoặc A 不比 B 高 (A không hẳn hơn B)!"
      },
      {
        "id": "l021-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu muốn hỏi hoặc nói về hiệu quả HÀNH ĐỘNG (ví dụ: Anh ấy chạy nhanh hơn tôi), cấu trúc nào chuẩn nhất?",
        "promptZh": "So sánh với động từ có bổ ngữ 得",
        "promptPinyin": "bǐ với 得",
        "audioText": "他跑得比我快。(HOẶC 他比我跑得快。)",
        "options": [
          {
            "id": "A",
            "text": "他跑得比我快。(HOẶC 他比我跑得快。)",
            "pinyin": "Tā pǎo de bǐ wǒ kuài.",
            "note": "Chuẩn hoàn hảo!"
          },
          {
            "id": "B",
            "text": "他跑比我快。",
            "pinyin": "thiếu 得",
            "note": "Sai thiếu trợ từ kết cấu 得"
          },
          {
            "id": "C",
            "text": "他很跑比我快。",
            "pinyin": "thêm 很",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他快比我跑。",
            "pinyin": "đảo sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi có động từ (跑, 说, 写, 做), BẮT BUỘC phải có kết cấu 'V + 得 + Adj' kết hợp với 比!"
      },
      {
        "id": "l021-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu so sánh ngang bằng có thêm tính từ:",
        "promptVi": "Áo sơ mi của tôi đắt giống y như chiếc của bạn.",
        "promptZh": "我的衬衫跟你的一样贵。",
        "promptPinyin": "Wǒ de chènshān gēn nǐ de yíyàng guì.",
        "audioText": "我的衬衫跟你的一样贵。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我的衬衫",
            "pinyin": "Wǒ de chènshān"
          },
          {
            "id": "c1",
            "zh": "跟你的",
            "pinyin": "gēn nǐ de"
          },
          {
            "id": "c2",
            "zh": "一样",
            "pinyin": "yíyàng"
          },
          {
            "id": "c3",
            "zh": "贵。",
            "pinyin": "guì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "我的衬衫",
            "pinyin": "Wǒ de chènshān"
          },
          {
            "id": "c2",
            "zh": "一样",
            "pinyin": "yíyàng"
          },
          {
            "id": "c1",
            "zh": "跟你的",
            "pinyin": "gēn nǐ de"
          },
          {
            "id": "c3",
            "zh": "贵。",
            "pinyin": "guì."
          }
        ],
        "explanation": "Công thức ngang bằng: A + 跟 + B + 一样 (+ Tính từ). Phủ định thêm 不 trước 一样: A 跟 B 不一样!"
      },
      {
        "id": "l021-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Dịch sang tiếng Trung: 'Năm nay trời lạnh hơn năm ngoái ba độ.'",
        "promptZh": "Nêu con số chênh lệch cụ thể",
        "promptPinyin": "A + 比 + B + Adj + Số lượng",
        "audioText": "今年比去年冷三度。",
        "options": [
          {
            "id": "A",
            "text": "今年比去年冷三度。",
            "pinyin": "Jīnniān bǐ qùnián lěng sān dù.",
            "note": "Đưa '三度' ngay sau tính từ 冷"
          },
          {
            "id": "B",
            "text": "今年冷三度比去年。",
            "pinyin": "trật tự tiếng Việt",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "今年三度比去年冷。",
            "pinyin": "sai vị trí 三度",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "今年比去年很冷三度。",
            "pinyin": "thêm thừa 很",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự: Tôi lớn hơn em trai hai tuổi = 我比弟弟大两岁; Táo đắt hơn chuối 5 đồng = 苹果比香蕉贵五块钱."
      }
    ]
  },
  {
    "id": "hsk30-lesson-022",
    "lessonNumber": 22,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Luyện từ loại 3.0",
    "title": "Bài 22: Phân Biệt 3 Phó Từ Tần Suất & Thời Gian '就 (jiù)' vs '才 (cái)' vs '再 (zài)'",
    "subtitle": "Sắc thái thời gian SỚM/DỄ (就) đối lập với MUỘN/KHÓ (才)",
    "grammarFormula": "就 = nhanh, sớm, thuận lợi (Tác giả thấy SỚM!)  •  才 = chậm, muộn, khó khăn mới đạt (Tác giả thấy MUỘN/ÍT!)",
    "keyTakeaway": "CẢM XÚC CHỮ 就 VÀ 才: '7 giờ anh ta ĐÃ (就) đến rồi' (rất sớm!) vs '9 giờ anh ta MỚI (才) thèm đến' (muộn quá)! Nhớ: 才 KHÔNG BAO GIỜ đứng cùng với 了 ở cuối câu!",
    "focusWords": [
      {
        "zh": "就",
        "pinyin": "jiù",
        "hanViet": "TỰU",
        "meaning": "đã... rồi (sớm, nhanh, dễ dàng, liền)"
      },
      {
        "zh": "才",
        "pinyin": "cái",
        "hanViet": "TÀI",
        "meaning": "mới... (muộn, chậm, ít, khó khăn mới xong)"
      },
      {
        "zh": "再 vs 又",
        "pinyin": "zài vs yòu",
        "hanViet": "TÁI / HỰU",
        "meaning": "lại nữa (Chưa xảy ra/Tương lai dùng 再 • Đã xảy ra dùng 又)"
      },
      {
        "zh": "刚才",
        "pinyin": "gāngcái",
        "hanViet": "CƯƠNG TÀI",
        "meaning": "vừa mới nãy"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "平时他八点才起床，今天怎么六点就起来了？",
        "pinyin": "Píngshí tā bā diǎn cái qǐchuáng, jīntiān zěnme liù diǎn jiù qǐlái le?",
        "vi": "Ngày thường cậu ấy 8 giờ mới dậy, sao hôm nay 6 giờ đã dậy rồi thế?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "因为他明天再来北京，今天要先去机场买票。",
        "pinyin": "Yīnwèi tā míngtiān zài lái Běijīng, jīntiān yào xiān qù jīchǎng mǎipiào.",
        "vi": "Vì mai anh ấy lại tới Bắc Kinh tiếp, hôm nay phải ra sân bay mua vé trước."
      }
    ],
    "exercises": [
      {
        "id": "l022-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và cảm nhận thái độ của người nói trong câu '他学了半年就学会了':",
        "promptZh": "半年就学会了",
        "promptPinyin": "bàn nián jiù xuéhuì le",
        "audioText": "半年就学会了",
        "options": [
          {
            "id": "A",
            "text": "Thấy thời gian NỬA NĂM là RẤT NHANH, rất giỏi!",
            "pinyin": "sớm / nhanh nhẹn",
            "note": "Chính xác tinh tế!"
          },
          {
            "id": "B",
            "text": "Thấy nửa năm quá chậm chạp",
            "pinyin": "chậm trễ",
            "note": "Nếu chê chậm phải dùng 才: 半年才学会"
          },
          {
            "id": "C",
            "text": "Chưa học được gì",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là nửa năm trước",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Không phụ thuộc đồng hồ thực tế mà phụ thuộc TÂM LÝ người nói: Cùng mốc 30 phút — thấy nhanh dùng 就, thấy lâu sốt ruột dùng 才!"
      },
      {
        "id": "l022-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Điền vào cặp '又' (lặp lại trong quá khứ) vs '再' (lặp lại ở tương lai):",
        "promptZh": "昨天他___迟到了，老师说如果明天___迟到就批评他。",
        "promptPinyin": "Zuótiān tā ___ chídào le, lǎoshī shuō rúguǒ míngtiān ___ chídào...",
        "audioText": "又 (đã xảy ra hôm qua) / 再 (giả định ngày mai)",
        "options": [
          {
            "id": "A",
            "text": "又 (đã xảy ra hôm qua) / 再 (giả định ngày mai)",
            "pinyin": "又 / 再",
            "note": "Chuẩn phân biệt HSK 2–3!"
          },
          {
            "id": "B",
            "text": "再 / 又",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "才 / 才",
            "pinyin": "sai nghĩa lặp lại",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "还 / 还",
            "pinyin": "chưa đúng sắc thái lặp",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ mẹo: Tạm biệt nói '再见' (hẹn gặp lại ở TƯƠNG LAI dùng 再); Phàn nàn 'Hôm nay trời LẠI mưa rồi!' nói '今天又下雨了!' (dùng 又)!"
      },
      {
        "id": "l022-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Câu nào sau đây SAI quy tắc giữa chữ 才 và trợ từ 了?",
        "promptZh": "Luật CẤM gặp mặt giữa 才 và 了",
        "promptPinyin": "cái không đi cuối 了",
        "audioText": "他十点才回家了。",
        "options": [
          {
            "id": "A",
            "text": "他十点才回家了。",
            "pinyin": "Tā shí diǎn cái huíjiā le.",
            "note": "SAI! Sau 才 CẤM đặt 了 cuối câu!"
          },
          {
            "id": "B",
            "text": "他十点才回家。",
            "pinyin": "Tā shí diǎn cái huíjiā.",
            "note": "Đúng"
          },
          {
            "id": "C",
            "text": "他六点就回家了。",
            "pinyin": "Tā liù diǎn jiù huíjiā le.",
            "note": "Đúng — 就 đi thoải mái với 了!"
          },
          {
            "id": "D",
            "text": "我只学了两个月。",
            "pinyin": "Wǒ zhǐ xué le liǎng gè yuè.",
            "note": "Đúng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Quy tắc vàng đi thi: Dùng 才 tuyệt đối KHÔNG thêm 了 ở cuối câu (*十点才来了 = SAI); dùng 就 hay thêm 了 để nhấn hoàn thành sớm!"
      },
      {
        "id": "l022-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chứa cặp 先...再... (làm việc này trước, rồi sau đó làm việc kia):",
        "promptVi": "Về nhà rửa tay trước, sau đó rồi ăn cơm.",
        "promptZh": "回家先洗手，然后再吃饭。",
        "promptPinyin": "Huíjiā xiān xǐshǒu, ránhòu zài chīfàn.",
        "audioText": "回家先洗手，然后再吃饭。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "回家",
            "pinyin": "Huíjiā"
          },
          {
            "id": "c1",
            "zh": "先洗手，",
            "pinyin": "xiān xǐshǒu,"
          },
          {
            "id": "c2",
            "zh": "然后",
            "pinyin": "ránhòu"
          },
          {
            "id": "c3",
            "zh": "再吃饭。",
            "pinyin": "zài chīfàn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "先洗手，",
            "pinyin": "xiān xǐshǒu,"
          },
          {
            "id": "c3",
            "zh": "再吃饭。",
            "pinyin": "zài chīfàn."
          },
          {
            "id": "c0",
            "zh": "回家",
            "pinyin": "Huíjiā"
          },
          {
            "id": "c2",
            "zh": "然后",
            "pinyin": "ránhòu"
          }
        ],
        "explanation": "Trật tự hành động 2 bước kinh điển: 先 + V1，然后 / 再 + V2!"
      },
      {
        "id": "l022-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn câu dùng ĐÚNG hàm ý 'phương án tối ưu dễ dãi không mất công / số lượng ít':",
        "promptZh": "Phân biệt 才 vs 就 với số lượng",
        "promptPinyin": "chỉ mới có 3 người = 才",
        "audioText": "今天才来了三个人，太少了！(Hôm nay mới có 3 người tới, ít quá!)",
        "options": [
          {
            "id": "A",
            "text": "今天才来了三个人，太少了！(Hôm nay mới có 3 người tới, ít quá!)",
            "pinyin": "才 = ít / chưa đủ kỳ vọng",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "今天才来了三百个人，太多了！",
            "pinyin": "mâu thuẫn giữa 才 và 多",
            "note": "Sai logic"
          },
          {
            "id": "C",
            "text": "我们就去一分钟才。",
            "pinyin": "để 才 cuối câu",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "才我喜欢喝水。",
            "pinyin": "đặt 才 trước chủ ngữ",
            "note": "Sai! 才 luôn đứng TRƯỚC động từ!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phó từ 就, 才, 再, 又, 都, 也 ĐỀU đứng SAU chủ ngữ và TRƯỚC động từ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-023",
    "lessonNumber": 23,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 23: Hai Trợ Từ Kết Cấu ĐỒNG ÂM '的 (de)' • '地 (de)' • '得 (de)'",
    "subtitle": "Chấm dứt vĩnh viễn lỗi viết nhầm 3 chữ 'de' trong tiếng Trung hiện đại!",
    "grammarFormula": "的 (trước Danh từ)  •  地 (trước Động từ - chỉ cách thức)  •  得 (sau Động từ - bổ ngữ mức độ/đánh giá)",
    "keyTakeaway": "Thần chú 3 giây nhớ suốt đời: Trước DANH dùng Bạch (的); Trước ĐỘNG dùng Thổ (地); Sau ĐỘNG dùng Xích (得)!",
    "focusWords": [
      {
        "zh": "的",
        "pinyin": "de",
        "hanViet": "ĐÍCH",
        "meaning": "bổ nghĩa trước Danh từ (白勺的)"
      },
      {
        "zh": "地",
        "pinyin": "de",
        "hanViet": "ĐỊA",
        "meaning": "một cách... trước Động từ (土也地)"
      },
      {
        "zh": "得",
        "pinyin": "de",
        "hanViet": "ĐẮC",
        "meaning": "đánh giá kết quả sau Động từ (双人得)"
      },
      {
        "zh": "认真地",
        "pinyin": "rènzhēn de",
        "hanViet": "NHẬN CHÂN ĐỊA",
        "meaning": "một cách chăm chỉ"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "同学们都在认真地听王老师讲课。",
        "pinyin": "Tóngxuémen dōu zài rènzhēn de tīng Wáng lǎoshī jiǎngkè.",
        "vi": "Các bạn học sinh đều đang chăm chú lắng nghe thầy Vương giảng bài."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对，而且王老师今天讲得非常清楚！",
        "pinyin": "Duì, érqiě Wáng lǎoshī jīntiān jiǎng de fēicháng qīngchu!",
        "vi": "Đúng vậy, hơn nữa hôm nay thầy Vương giảng cực kỳ dễ hiểu!"
      }
    ],
    "exercises": [
      {
        "id": "l023-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu nhận xét khả năng và xác định đúng vị trí chữ 得:",
        "promptZh": "她唱歌唱得很好听",
        "promptPinyin": "Tā chànggē chàng de hěn hǎotīng.",
        "audioText": "她唱歌唱得很好听",
        "options": [
          {
            "id": "A",
            "text": "Động từ 唱 đứng TRƯỚC 得; đánh giá 很好听 đứng SAU 得 (và phải lặp động từ 唱 nếu có tân ngữ 歌!)",
            "pinyin": "唱 + 歌 + 唱 + 得 + 很好听",
            "note": "Chuẩn mực HSK 2–3!"
          },
          {
            "id": "B",
            "text": "她唱得歌很好听",
            "pinyin": "đưa tân ngữ ra sau 得",
            "note": "SAI BẪY NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "她唱地很好听",
            "pinyin": "dùng nhầm 地",
            "note": "Sai chữ"
          },
          {
            "id": "D",
            "text": "她唱的很好听",
            "pinyin": "viết nhầm 的",
            "note": "Sai văn viết"
          }
        ],
        "correctIndex": 0,
        "explanation": "Với động từ ly hợp (唱歌, 跳舞, 说话, 跑步, 写字), bắt buộc LẶP ĐỘNG TỪ (唱 + 歌 + 唱 + 得) hoặc đưa tân ngữ lên đầu: 歌她唱得很好!"
      },
      {
        "id": "l023-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn chuỗi 3 chữ 'de' điền ĐÚNG LẦN LƯỢT vào câu: '可爱的(1)小妹妹高兴___(2)唱着歌，跳___(3)真漂亮！'",
        "promptZh": "Bài test kinh điển 的 / 地 / 得",
        "promptPinyin": "的 / 地 / 得",
        "audioText": "(1) 的 • (2) 地 • (3) 得",
        "options": [
          {
            "id": "A",
            "text": "(1) 的 • (2) 地 • (3) 得",
            "pinyin": "的 / 地 / 得",
            "note": "100/100 điểm!"
          },
          {
            "id": "B",
            "text": "(1) 地 • (2) 的 • (3) 得",
            "pinyin": "sai 1 & 2",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "(1) 的 • (2) 得 • (3) 地",
            "pinyin": "sai 2 & 3",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả ba đều dùng 的",
            "pinyin": "bất chấp từ loại",
            "note": "Sai văn viết HSK 3.0"
          }
        ],
        "correctIndex": 0,
        "explanation": "(1) bổ nghĩa cho danh từ 小妹妹 → 的; (2) đứng trước động từ 唱着 → 地; (3) đứng sau động từ 跳 → 得!"
      },
      {
        "id": "l023-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu bổ ngữ mức độ '他说汉语说得很快', phủ định 'Anh ấy nói tiếng Trung KHÔNG NHANH' phải đặt chữ 不 ở đâu?",
        "promptZh": "Vị trí phủ định trong câu chữ 得",
        "promptPinyin": "không đặt 不 trước động từ chính!",
        "audioText": "他说汉语说得不快。(Đặt 不 SAU 得, TRƯỚC tính từ!)",
        "options": [
          {
            "id": "A",
            "text": "他说汉语说得不快。(Đặt 不 SAU 得, TRƯỚC tính từ!)",
            "pinyin": "说得 + 不 + 快",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "他不说汉语说得快。",
            "pinyin": "sai vị trí 不",
            "note": "SAI!"
          },
          {
            "id": "C",
            "text": "他说汉语不快。",
            "pinyin": "lược mất động từ + 得",
            "note": "Thiếu thành phần"
          },
          {
            "id": "D",
            "text": "他说得不很快。",
            "pinyin": "thừa 很",
            "note": "Phủ định thường bỏ 很 → 不太快 / 不快"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cấu trúc nghi vấn tương tự: đặt 吗 cuối câu (他说得快吗？) hoặc chính phản (他说得快不快？) ngay ở cụm TÍNH TỪ SAU 得!"
      },
      {
        "id": "l023-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu sử dụng trọn vẹn bộ đôi 地 (cách thức) và 得 (đánh giá):",
        "promptVi": "Mọi người vui vẻ cùng nhau chạy bộ, chạy rất nhanh.",
        "promptZh": "大家开心地一起跑步，跑得很快。",
        "promptPinyin": "Dàjiā kāixīn de yìqǐ pǎobù, pǎo de hěn kuài.",
        "audioText": "大家开心地一起跑步，跑得很快。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "大家",
            "pinyin": "Dàjiā"
          },
          {
            "id": "c1",
            "zh": "开心地",
            "pinyin": "kāixīn de"
          },
          {
            "id": "c2",
            "zh": "一起跑步，",
            "pinyin": "yìqǐ pǎobù,"
          },
          {
            "id": "c3",
            "zh": "跑得很快。",
            "pinyin": "pǎo de hěn kuài."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "跑得很快。",
            "pinyin": "pǎo de hěn kuài."
          },
          {
            "id": "c1",
            "zh": "开心地",
            "pinyin": "kāixīn de"
          },
          {
            "id": "c2",
            "zh": "一起跑步，",
            "pinyin": "yìqǐ pǎobù,"
          },
          {
            "id": "c0",
            "zh": "大家",
            "pinyin": "Dàjiā"
          }
        ],
        "explanation": "Luyện mượt: Trạng ngữ cảm xúc + 地 + 跑步 (động từ chính), rồi 跑 + 得 + 很快!"
      },
      {
        "id": "l023-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với cụm danh từ 'một quyển sách hay' và cụm hành động 'viết chữ rất đẹp', cách viết nào chuẩn mực nhất?",
        "promptZh": "Ứng dụng phân biệt 的 vs 得",
        "promptPinyin": "yì běn hǎoshū / xiě de hǎo",
        "audioText": "一本有趣的书 • 她的汉字写得非常漂亮",
        "options": [
          {
            "id": "A",
            "text": "一本有趣的书 • 她的汉字写得非常漂亮",
            "pinyin": "bổ ngữ danh từ vs bổ ngữ động từ",
            "note": "Chính xác tuyệt đối!"
          },
          {
            "id": "B",
            "text": "一本有趣地书 • 写地漂亮",
            "pinyin": "sai cả hai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "她写漂亮得汉字",
            "pinyin": "tân ngữ sau 得",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "写的有趣书",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong văn viết HSK 3.0 bậc cao hơn, phân biệt đúng 的 / 地 / 得 chiếm điểm chấm viết câu rất lớn."
      }
    ]
  },
  {
    "id": "hsk30-lesson-024",
    "lessonNumber": 24,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Bổ ngữ nền tảng 3.0",
    "title": "Bài 24: Bổ Ngữ Kết Quả (结果补语: 完 • 好 • 懂 • 见 • 错 • 到)",
    "subtitle": "Diễn tả HÀNH ĐỘNG ĐÃ ĐẠT TỚI KẾT QUẢ HAY CHƯA (Nhìn thấy, Nghe hiểu, Làm xong...)",
    "grammarFormula": "Động từ + [完/好/懂/见/错/到/清楚] (+ 了)  |  Phủ định quá khứ: 没(有) + Động từ + Bổ ngữ kết quả",
    "keyTakeaway": "Tiếng Việt nói 'Nghe HIỂU chưa?' (听懂了吗?), 'Nhìn THẤY không?' (看见了吗?) — KHÔNG BAO GIỜ chỉ nói '听' hay '看' trơn khi muốn nhấn mạnh KẾT QUẢ!",
    "focusWords": [
      {
        "zh": "看完",
        "pinyin": "kànwán",
        "hanViet": "KHÁN HOÀN",
        "meaning": "xem xong"
      },
      {
        "zh": "听懂",
        "pinyin": "tīngdǒng",
        "hanViet": "THÍNH ĐỔNG",
        "meaning": "nghe hiểu"
      },
      {
        "zh": "看见",
        "pinyin": "kànjiàn",
        "hanViet": "KHÁN KIẾN",
        "meaning": "nhìn thấy"
      },
      {
        "zh": "找到",
        "pinyin": "zhǎodào",
        "hanViet": "TRẢO ĐÁO",
        "meaning": "tìm được / tìm thấy"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "今天的作业你做完了吗？这道题我没看懂。",
        "pinyin": "Jīntiān de zuòyè nǐ zuòwán le ma? Zhè dào tí wǒ méi kàndǒng.",
        "vi": "Bài tập hôm nay bạn làm xong chưa? Câu này tôi đọc mãi không hiểu."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我早就写好了，别着急，我讲给你听！",
        "pinyin": "Wǒ zǎo jiù xiěhǎo le, bié zháojí, wǒ jiǎng gěi nǐ tīng!",
        "vi": "Tôi viết xong từ sớm rồi, đừng lo, để tôi giảng cho bạn nghe!"
      }
    ],
    "exercises": [
      {
        "id": "l024-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cụm câu: '不好意思，我写错了' và chọn đúng vai trò của chữ 错:",
        "promptZh": "写错了",
        "promptPinyin": "xiěcuò le",
        "audioText": "写错了",
        "options": [
          {
            "id": "A",
            "text": "错 là bổ ngữ kết quả chỉ động tác VIẾT gây ra KẾT QUẢ SAI",
            "pinyin": "Động từ 写 + Kết quả 错",
            "note": "Chuẩn xác!"
          },
          {
            "id": "B",
            "text": "Là động từ chính",
            "pinyin": "sai",
            "note": "Động từ chính là 写 (viết)"
          },
          {
            "id": "C",
            "text": "Là tính từ mô tả tờ giấy",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Là số từ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự: 看错了 (nhìn nhầm), 听错了 (nghe nhầm), 买错了 (mua nhầm), 走错了 (đi nhầm đường)!"
      },
      {
        "id": "l024-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Phân biệt 听 (nghe) vs 听见 (nghe thấy âm thanh) vs 听懂 (nghe hiểu nội dung): Khi giáo viên nói nhỏ quá bạn KHÔNG NGHE THẤY gì, nói sao?",
        "promptZh": "看/听 vs 看见/听见 vs 看懂/听懂",
        "promptPinyin": "tīngjiàn vs tīngdǒng",
        "audioText": "对不起老师，您声音太小，我没听见。",
        "options": [
          {
            "id": "A",
            "text": "对不起老师，您声音太小，我没听见。",
            "pinyin": "wǒ méi tīngjiàn",
            "note": "Chuẩn hoàn toàn! (Âm thanh không tới tai)"
          },
          {
            "id": "B",
            "text": "我听完了。",
            "pinyin": "nghe xong rồi",
            "note": "Sai ngữ cảnh"
          },
          {
            "id": "C",
            "text": "我看错您了。",
            "pinyin": "nhìn nhầm",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我听不见懂。",
            "pinyin": "ghép 2 bổ ngữ sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân cấp 3 bước tai & mắt: 听 (hướng tai nghe) → 听见 (lọt vào tai) → 听懂 (bộ não hiểu rõ nghĩa)!"
      },
      {
        "id": "l024-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Sự khác biệt tinh tế giữa '做好 (zuòhǎo)' và '做完 (zuòwán)' là gì?",
        "promptZh": "Phân biệt Bổ ngữ 好 vs 完",
        "promptPinyin": "hǎo vs wán",
        "audioText": "做完 = làm HẾT khối lượng công việc; 做好 = làm XONG ĐẠT YÊU CẦU / sẵn sàng dùng được!",
        "options": [
          {
            "id": "A",
            "text": "做完 = làm HẾT khối lượng công việc; 做好 = làm XONG ĐẠT YÊU CẦU / sẵn sàng dùng được!",
            "pinyin": "完 (kết thúc lượng) vs 好 (hoàn thiện đạt chuẩn)",
            "note": "Rất chuẩn HSK 3.0!"
          },
          {
            "id": "B",
            "text": "做好 nghĩa là làm dở dang",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Hai từ cấm đổi nhau mọi lúc",
            "pinyin": "sai",
            "note": "Một số lúc thay được nhưng sắc thái 好 kỹ hơn"
          },
          {
            "id": "D",
            "text": "做好 chỉ dùng cho cơm",
            "pinyin": "sai",
            "note": "Dùng được cho mọi việc: 准备好, 写好, 穿好"
          }
        ],
        "correctIndex": 0,
        "explanation": "Món ăn nấu xong ngon lành dùng 做好了 (zuòhǎo le); đọc hết cả quyển sách dày dùng 看完了 (kànwán le)!"
      },
      {
        "id": "l024-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chứa bổ ngữ kết quả 找到 (tìm thấy) ở dạng phủ định:",
        "promptVi": "Tôi tìm cả buổi sáng rồi mà vẫn chưa tìm thấy chìa khóa.",
        "promptZh": "我找了一上午，还没找到钥匙。",
        "promptPinyin": "Wǒ zhǎo le yì shàngwǔ, hái méi zhǎodào yàoshi.",
        "audioText": "我找了一上午，还没找到钥匙。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我找了一上午，",
            "pinyin": "Wǒ zhǎo le yì shàngwǔ,"
          },
          {
            "id": "c1",
            "zh": "还没",
            "pinyin": "hái méi"
          },
          {
            "id": "c2",
            "zh": "找到",
            "pinyin": "zhǎodào"
          },
          {
            "id": "c3",
            "zh": "钥匙。",
            "pinyin": "yàoshi."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "钥匙。",
            "pinyin": "yàoshi."
          },
          {
            "id": "c1",
            "zh": "还没",
            "pinyin": "hái méi"
          },
          {
            "id": "c2",
            "zh": "找到",
            "pinyin": "zhǎodào"
          },
          {
            "id": "c0",
            "zh": "我找了一上午，",
            "pinyin": "Wǒ zhǎo le yì shàngwǔ,"
          }
        ],
        "explanation": "Chú ý: Hành động tìm đã kéo dài (找), kết quả tìm thấy hay chưa nằm ở 找到 (hoặc 没找到)!"
      },
      {
        "id": "l024-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi quên mang hộ chiếu rồi!' hoặc 'Tôi mua được vé rồi!', nên đặt bổ ngữ kết quả 到 và chữ 了 thế nào?",
        "promptZh": "Tân ngữ đi SAU Động từ + Kết quả",
        "promptPinyin": "V + Kết quả + 了 + Tân ngữ",
        "audioText": "我买到飞机票了！",
        "options": [
          {
            "id": "A",
            "text": "我买到飞机票了！",
            "pinyin": "Wǒ mǎidào fēijīpiào le!",
            "note": "Động từ + 到 đặt SÁT nhau trước tân ngữ 飞机票"
          },
          {
            "id": "B",
            "text": "我买飞机票到了。",
            "pinyin": "tách Động từ & Kết quả",
            "note": "SAI TUYỆT ĐỐI!"
          },
          {
            "id": "C",
            "text": "我到买飞机票了。",
            "pinyin": "đặt 到 lên trước 买",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我没买到了飞机票。",
            "pinyin": "thêm thừa 了 sau 没",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "LUẬT ĐÚC KẾT: Động từ và Bổ ngữ kết quả (看完, 听到, 找到, 买到, 洗干净) dính chặt như keo 502 — TUYỆT ĐỐI KHÔNG chèn tân ngữ hay 了 vào giữa hai chữ đó!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-025",
    "lessonNumber": 25,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Bổ ngữ nền tảng 3.0",
    "title": "Bài 25: Động Từ Cho / Nhận '给 (gěi)' • '送 (sòng)' • '借 (jiè)'",
    "subtitle": "Đừng dịch nhầm giữa CHO MƯỢN và ĐI MƯỢN khi dùng chữ 借!",
    "grammarFormula": "A + 给 + B + Vật (hoặc Vật + 给 + B)  |  S + 给 + Người + Làm gì (做饭/打电话)  |  借给 (cho mượn) vs 跟/向...借 (mượn của)",
    "keyTakeaway": "Từ đa nghĩa 借 (jiè): Phải nhìn hướng giới từ! '我借给你' = tôi cho bạn mượn; '我跟你借' = tôi mượn của bạn!",
    "focusWords": [
      {
        "zh": "给",
        "pinyin": "gěi",
        "hanViet": "CẤP",
        "meaning": "cho / đưa cho / làm giúp ai"
      },
      {
        "zh": "送给",
        "pinyin": "sònggěi",
        "hanViet": "TỐNG CẤP",
        "meaning": "tặng cho (quà)"
      },
      {
        "zh": "借给",
        "pinyin": "jiègěi",
        "hanViet": "TÁ CẤP",
        "meaning": "cho ai mượn"
      },
      {
        "zh": "帮 / 帮忙",
        "pinyin": "bāng / bāngmáng",
        "hanViet": "BANG MANG",
        "meaning": "giúp đỡ ai việc gì"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "我的词典忘在家里了，你能借给我用一下吗？",
        "pinyin": "Wǒ de cídiǎn wàng zài jiālǐ le, nǐ néng jiègěi wǒ yòng yíxià ma?",
        "vi": "Từ điển của tôi quên ở nhà mất rồi, bạn có thể cho tôi mượn dùng một lát không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "当然可以！用完以后明天再还给我吧。",
        "pinyin": "Dāngrán kěyǐ! Yòngwán yǐhòu míngtiān zài huán gěi wǒ ba.",
        "vi": "Đương nhiên được chứ! Dùng xong ngày mai trả lại cho tôi nhé."
      }
    ],
    "exercises": [
      {
        "id": "l025-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu hành động vì người khác: '妈妈每天给我们做早饭' và cho biết vị trí cụm '给我们':",
        "promptZh": "妈妈每天给我们做早饭",
        "promptPinyin": "Māma měitiān gěi wǒmen zuò zǎofàn.",
        "audioText": "妈妈每天给我们做早饭",
        "options": [
          {
            "id": "A",
            "text": "Cụm giới từ 给 + Người đặt TRƯỚC động từ 做早饭",
            "pinyin": "给 + ai + làm gì",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "Đặt sau chữ 早饭",
            "pinyin": "做早饭给我们",
            "note": "Nghe thiếu tự nhiên với hành động phổ thông này"
          },
          {
            "id": "C",
            "text": "Bỏ 给 thay bằng 把",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đặt trước 妈妈",
            "pinyin": "sai chủ ngữ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Với hành động 'Làm gì cho ai' (viết thư, mua quà, gọi điện, làm cơm cho ai): 给 + Người đứng TRƯỚC động từ chính (给我打电话, 给妈妈买礼物)!"
      },
      {
        "id": "l025-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu dùng ĐÚNG giới từ khi muốn diễn đạt 'Tôi VAY/MƯỢN của anh ấy một quyển sách':",
        "promptZh": "Hướng đi của chữ 借 (Mượn CỦA ai vs Cho mượn)",
        "promptPinyin": "gēn...jiè vs jiègěi",
        "audioText": "我跟他借了一本书。(HOẶC 他借给我一本书。)",
        "options": [
          {
            "id": "A",
            "text": "我跟他借了一本书。(HOẶC 他借给我一本书。)",
            "pinyin": "mượn của = 跟...借 | cho mượn = 借给",
            "note": "Rất chuẩn HSK 3.0!"
          },
          {
            "id": "B",
            "text": "我借给他一本书。(lại thành mình cho nó mượn!)",
            "pinyin": "ngược hoàn toàn chủ-khách",
            "note": "Cẩn thận bị nhầm vai!"
          },
          {
            "id": "C",
            "text": "我借他了。",
            "pinyin": "thiếu giới từ dễ mơ hồ",
            "note": "Dễ hiểu nhầm"
          },
          {
            "id": "D",
            "text": "我给借他书。",
            "pinyin": "sai trật tự",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kiểm tra hai lần chữ '给' vs '跟/向': 借给 = đưa từ mình → ra; 跟/向 A 借 = kéo từ A → vào mình!"
      },
      {
        "id": "l025-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Động từ ly hợp 帮忙 (bāngmáng - giúp đỡ) có được đặt thẳng tên người vào sau nó kiểu '*我帮忙你' không?",
        "promptZh": "Bẫy ly hợp từ HSK 2–3: 帮助 vs 帮忙",
        "promptPinyin": "bāngzhù vs bāngmáng",
        "audioText": "KHÔNG! Phải nói 帮我/帮助你; nếu dùng 帮忙 thì chỉ tách ra: 帮我一个忙!",
        "options": [
          {
            "id": "A",
            "text": "KHÔNG! Phải nói 帮我/帮助你; nếu dùng 帮忙 thì chỉ tách ra: 帮我一个忙!",
            "pinyin": "帮助 + Ai | 帮 + Ai + 忙",
            "note": "Điểm vàng ăn chắc HSK 3!"
          },
          {
            "id": "B",
            "text": "Được, nói 我帮忙你 rất hay",
            "pinyin": "sai tuyệt đối",
            "note": "Đây là bẫy 80% thí sinh dính!"
          },
          {
            "id": "C",
            "text": "帮助 cấm đi với tân ngữ",
            "pinyin": "ngược",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Hai từ đồng âm khác chữ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ cặp đôi hay gặp khác cùng quy luật ly hợp: 见面 (*见面你 = SAI → 跟他见面); 结婚 (*结婚她 = SAI → 跟她结婚)!"
      },
      {
        "id": "l025-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tặng quà sinh nhật chuẩn HSK:",
        "promptVi": "Hôm qua bạn thân đã tặng cho tôi một bó hoa tươi.",
        "promptZh": "昨天好朋友送给我一束鲜花。",
        "promptPinyin": "Zuótiān hǎo péngyou sònggěi wǒ yí shù xiānhuā.",
        "audioText": "昨天好朋友送给我一束鲜花。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "昨天",
            "pinyin": "Zuótiān"
          },
          {
            "id": "c1",
            "zh": "好朋友",
            "pinyin": "hǎo péngyou"
          },
          {
            "id": "c2",
            "zh": "送给我",
            "pinyin": "sònggěi wǒ"
          },
          {
            "id": "c3",
            "zh": "一束鲜花。",
            "pinyin": "yí shù xiānhuā."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "昨天",
            "pinyin": "Zuótiān"
          },
          {
            "id": "c3",
            "zh": "一束鲜花。",
            "pinyin": "yí shù xiānhuā."
          },
          {
            "id": "c1",
            "zh": "好朋友",
            "pinyin": "hǎo péngyou"
          },
          {
            "id": "c2",
            "zh": "送给我",
            "pinyin": "sònggěi wǒ"
          }
        ],
        "explanation": "Kết cấu hai tân ngữ: 送给 + Người nhận (我) + Món quà (一束鲜花)."
      },
      {
        "id": "l025-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi gọi điện cho bạn vào tối nay' (gọi điện = 打电话 — động từ ly hợp), đặt 'cho bạn' thế nào mới ĐÚNG?",
        "promptZh": "Đặt đúng vị trí 给 + Người với 打电话",
        "promptPinyin": "gěi nǐ dǎ diànhuà",
        "audioText": "我今天晚上给你打电话。",
        "options": [
          {
            "id": "A",
            "text": "我今天晚上给你打电话。",
            "pinyin": "Wǒ jīntiān wǎnshang gěi nǐ dǎ diànhuà.",
            "note": "Cụm 给你 đứng TRƯỚC 打电话!"
          },
          {
            "id": "B",
            "text": "我打电话给你。",
            "pinyin": "không phải cấu trúc Bắc Kinh chuẩn",
            "note": "Ít chuẩn bằng 给你打电话 (trừ kiểu Quảng Đông)"
          },
          {
            "id": "C",
            "text": "我今天晚上打你电话。",
            "pinyin": "sai nghĩa",
            "note": "Nghe như đánh điện thoại của bạn!"
          },
          {
            "id": "D",
            "text": "我晚上给打电话你。",
            "pinyin": "sai trật tự",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cũng giống vậy: 给我发微信 (gửi WeChat cho tôi), 给你发电子邮件 (gửi email cho bạn)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-026",
    "lessonNumber": 26,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Từ vựng & Thời lượng",
    "title": "Bài 26: Bổ Ngữ Thời Lượng — Học Tiếng Trung 'ĐƯỢC HAI NĂM RỒI' Nói Sao Cho Đúng?",
    "subtitle": "Ba cách đặt Thời Lượng chuẩn xác khi có Tân ngữ và chữ 了!",
    "grammarFormula": "Chủ ngữ + V + 了 + [Thời lượng] + (的) + Tân ngữ  |  HOẶC Lặp động từ: V + O + V + 了 + [Thời lượng]",
    "keyTakeaway": "Người Việt nói 'Tôi học tiếng Trung hai năm rồi' (我学中文两年了) là tạm hiểu, nhưng nói CHUẨN HSK 3.0 phải là '我学了两年中文了' hoặc '我学中文学了两年了'!",
    "focusWords": [
      {
        "zh": "小时",
        "pinyin": "xiǎoshí",
        "hanViet": "TIỂU THÌ",
        "meaning": "tiếng đồng hồ (khoảng thời gian)"
      },
      {
        "zh": "分钟",
        "pinyin": "fēnzhōng",
        "hanViet": "PHÂN CHUNG",
        "meaning": "phút đồng hồ"
      },
      {
        "zh": "……了……了",
        "pinyin": "...le...le",
        "hanViet": "SONG LIỄU",
        "meaning": "đã được ... rồi và VẪN ĐANG TIẾP TỤC"
      },
      {
        "zh": "多长时间",
        "pinyin": "duōcháng shíjiān",
        "hanViet": "ĐA TRƯỜNG THỜI GIAN",
        "meaning": "bao lâu"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你学习汉语多长时间了？发音这么标准！",
        "pinyin": "Nǐ xuéxí Hànyǔ duōcháng shíjiān le? Fāyīn zhème biāozhǔn!",
        "vi": "Bạn học tiếng Hán bao lâu rồi? Phát âm chuẩn thế!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我只学了一年多中文，每天都练习半个小时听力和口语。",
        "pinyin": "Wǒ zhǐ xué le yì nián duō Zhōngwén, měitiān dōu liànxí bàn gè xiǎoshí tīnglì hé kǒuyǔ.",
        "vi": "Tôi mới học hơn một năm tiếng Trung thôi, mỗi ngày đều luyện nửa tiếng nghe và nói."
      }
    ],
    "exercises": [
      {
        "id": "l026-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu có 2 chữ '了' (cấu trúc Song Liễu): '我学了两年中文了' và cho biết hiện tại người này còn học nữa không?",
        "promptZh": "我学了两年中文了",
        "promptPinyin": "Wǒ xué le liǎng nián Zhōngwén le.",
        "audioText": "我学了两年中文了",
        "options": [
          {
            "id": "A",
            "text": "CÒN ĐANG TIẾP TỤC HỌC! (1 chữ 了 ở cuối có thể đã dừng; 2 chữ 了 khẳng định vẫn đang duy trì!)",
            "pinyin": "vẫn đang tiếp tục học",
            "note": "Tinh túy ngữ pháp thời lượng 3.0!"
          },
          {
            "id": "B",
            "text": "Đã nghỉ học từ 2 năm trước",
            "pinyin": "đã nghỉ",
            "note": "Nếu đã nghỉ chỉ dùng 1 了: 我学了两年中文"
          },
          {
            "id": "C",
            "text": "Chưa bắt đầu học",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Sắp học vào năm sau",
            "pinyin": "tương lai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cực kỳ hữu ích: 我在北京住了三年 (từng ở 3 năm giờ đi rồi) vs 我在北京住了三年了 (ở được 3 năm và vẫn đang ở Bắc Kinh)!"
      },
      {
        "id": "l026-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu tân ngữ là ĐẠI TỪ NHÂN XƯNG (như 他, 你, 我) như trong câu 'Tôi đợi cậu nửa tiếng rồi', đặt thời lượng ở đâu?",
        "promptZh": "Vị trí đặc biệt khi Tân ngữ là Đại từ (他/你)",
        "promptPinyin": "V +了 + Đại từ + Thời lượng",
        "audioText": "我等了你半个小时了！(Đại từ ĐỨNG TRƯỚC thời lượng!)",
        "options": [
          {
            "id": "A",
            "text": "我等了你半个小时了！(Đại từ ĐỨNG TRƯỚC thời lượng!)",
            "pinyin": "我等了 + 你 + 半个小时了",
            "note": "Quy tắc đặc biệt bắt buộc!"
          },
          {
            "id": "B",
            "text": "我等了半个小时你了。",
            "pinyin": "đẩy đại từ xuống cuối",
            "note": "SAI TRẬT TỰ ĐẠI TỪ!"
          },
          {
            "id": "C",
            "text": "我半个小时等你了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我你等半个小时。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Với danh từ thường (中文, 书, 饭): Thời lượng đứng trước (学了两年中文); với đại từ (你/她/老师): Đại từ phải chen lên trước thời lượng (找了你十分钟)!"
      },
      {
        "id": "l026-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Với các động từ kết thúc chớp nhoáng không thể kéo dài như '结婚 (kết hôn), 到 (đến), 毕业 (tốt nghiệp), 离开 (rời đi)', nói 'Kết hôn 5 năm rồi' thế nào?",
        "promptZh": "Bổ ngữ thời lượng cho động từ chớp nhoáng",
        "promptPinyin": "đặt thời lượng sau 了 cho toàn trạng thái",
        "audioText": "他们结婚五年了。(Đã kết hôn được 5 năm)",
        "options": [
          {
            "id": "A",
            "text": "他们结婚五年了。(Đã kết hôn được 5 năm)",
            "pinyin": "V + Thời lượng + 了 (KHÔNG nhét 了 vào giữa 结了五年婚)",
            "note": "Rất tinh tế!"
          },
          {
            "id": "B",
            "text": "他们结了五年婚。",
            "pinyin": "nghĩa thành quá trình làm lễ cưới kéo dài suốt 5 năm không nghỉ!",
            "note": "Sai buồn cười!"
          },
          {
            "id": "C",
            "text": "他们五年了结婚。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他们正在结婚五年。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cũng như vậy: '他离开北京三天了' (Anh ấy rời Bắc Kinh được 3 ngày rồi), '她来中国两个月了' (Cô ấy sang Trung Quốc được 2 tháng rồi)!"
      },
      {
        "id": "l026-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi khoảng thời gian chuẩn mực HSK 3.0:",
        "promptVi": "Từ nhà bạn ngồi tàu điện ngầm tới công ty mất bao lâu?",
        "promptZh": "从你家坐地铁到公司要多长时间？",
        "promptPinyin": "Cóng nǐ jiā zuò dìtiě dào gōngsī yào duōcháng shíjiān?",
        "audioText": "从你家坐地铁到公司要多长时间？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "从你家",
            "pinyin": "Cóng nǐ jiā"
          },
          {
            "id": "c1",
            "zh": "坐地铁到公司",
            "pinyin": "zuò dìtiě dào gōngsī"
          },
          {
            "id": "c2",
            "zh": "要",
            "pinyin": "yào"
          },
          {
            "id": "c3",
            "zh": "多长时间？",
            "pinyin": "duōcháng shíjiān?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "多长时间？",
            "pinyin": "duōcháng shíjiān?"
          },
          {
            "id": "c2",
            "zh": "要",
            "pinyin": "yào"
          },
          {
            "id": "c0",
            "zh": "从你家",
            "pinyin": "Cóng nǐ jiā"
          },
          {
            "id": "c1",
            "zh": "坐地铁到公司",
            "pinyin": "zuò dìtiě dào gōngsī"
          }
        ],
        "explanation": "Hỏi thời lượng chuẩn: dùng 多长时间 (duōcháng shíjiān) hoặc 多久 (duōjiǔ), KHÔNG dùng *多少时间!"
      },
      {
        "id": "l026-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi mỗi ngày ngủ 8 tiếng' (睡觉 là động từ ly hợp), câu nào chuẩn chỉnh 100%?",
        "promptZh": "Thời lượng với Động từ ly hợp (睡觉/游泳/跑步)",
        "promptPinyin": "shuì + Thời lượng + 觉",
        "audioText": "我每天睡八个小时觉。(HOẶC 我每天睡觉睡八个小时。)",
        "options": [
          {
            "id": "A",
            "text": "我每天睡八个小时觉。(HOẶC 我每天睡觉睡八个小时。)",
            "pinyin": "chèn thời lượng giữa 睡 và 觉!",
            "note": "Chuẩn HSK 3.0!"
          },
          {
            "id": "B",
            "text": "我每天睡觉八个小时了。",
            "pinyin": "tùy ý bỏ lặp",
            "note": "Sách giáo khoa 3.0 chấm chuẩn là 睡八个小时觉!"
          },
          {
            "id": "C",
            "text": "我每天八个小时睡觉。",
            "pinyin": "sai vị trí",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我每天睡了了八觉。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tất cả từ ly hợp (见面/跑步/游泳/唱歌/洗澡) khi gắn số lần/thời gian đều tách ra kẹp vào giữa: 见了一次面, 游了一个小时泳!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-027",
    "lessonNumber": 27,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Giao tiếp cốt lõi 3.0",
    "title": "Bài 27: Từ Chỉ Số Lần '次 (cì)' • '遍 (biàn)' • '下 (yíxià)' & Động Lượng Từ",
    "subtitle": "Phân biệt hoàn hảo lần trải nghiệm (次) vs lần đọc trọn vẹn từ đầu tới cuối (遍)!",
    "grammarFormula": "次 (số lần nói chung)  |  遍 (làm trọn 1 lượt từ A→Z: đọc hết bài, nghe lại)  |  一下 (thử nhẹ nhàng, lịch sự: 看一下)",
    "keyTakeaway": "Thầy giáo yêu cầu 'Đọc lại 1 lượt toàn bài khóa' phải dùng 一遍 (một lượt trọn vẹn), không dùng 一次!",
    "focusWords": [
      {
        "zh": "一次",
        "pinyin": "yí cì",
        "hanViet": "NHẤT THỨ",
        "meaning": "một lần (số lần chung)"
      },
      {
        "zh": "一遍",
        "pinyin": "yí biàn",
        "hanViet": "NHẤT BIẾN",
        "meaning": "một lượt từ đầu chí cuối"
      },
      {
        "zh": "一下",
        "pinyin": "yíxià",
        "hanViet": "NHẤT HẠ",
        "meaning": "một chút / thử một cái (làm nhẹ câu)"
      },
      {
        "zh": "……试试",
        "pinyin": "...shìshi",
        "hanViet": "THÍ THÍ",
        "meaning": "thử xem (穿穿试试 / 听听试试)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "对不起，我刚才没听清楚，请您再说一遍好吗？",
        "pinyin": "Duìbuqǐ, wǒ gāngcái méi tīng qīngchu, qǐng nín zài shuō yí biàn hǎo ma?",
        "vi": "Xin lỗi, vừa nãy em nghe chưa rõ, xin thầy nói lại một lượt được không ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好的，大家一起看黑板跟我读两遍！",
        "pinyin": "Hǎo de, dàjiā yìqǐ kàn hēibǎn gēn wǒ dú liǎng biàn!",
        "vi": "Được rồi, cả lớp nhìn bảng đọc theo thầy hai lượt nhé!"
      }
    ],
    "exercises": [
      {
        "id": "l027-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định vì sao dùng 遍 thay cho 次 trong câu '请再读一遍':",
        "promptZh": "请再读一遍",
        "promptPinyin": "Qǐng zài dú yí biàn.",
        "audioText": "请再读一遍",
        "options": [
          {
            "id": "A",
            "text": "一遍 nhấn mạnh đọc TRỌN VẸN từ đầu câu/bài tới hết câu/bài!",
            "pinyin": "trọn 1 lượt A→Z",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "一遍 nghĩa là đọc ngược lại",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "一遍 nhanh hơn 10 lần",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "次 không bao giờ dùng với người",
            "pinyin": "sai",
            "note": "Người vẫn dùng 我去过三次"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bí quyết nhớ: Bộ Quai Xước (辶) trong 遍 hàm ý bước đi quét trọn cả quãng đường từ đầu bài tới cuối bài!"
      },
      {
        "id": "l027-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ làm mềm câu mệnh lệnh khiến lời nói thân thiện tự nhiên hơn (VD: Đợi tôi xíu / Để tôi xem thử):",
        "promptZh": "请等我___！ / 我进屋拿___东西。",
        "promptPinyin": "Qǐng děng wǒ ___! / ...",
        "audioText": "一下 (yíxià) — 等我一下 / 看一下",
        "options": [
          {
            "id": "A",
            "text": "一下 (yíxià) — 等我一下 / 看一下",
            "pinyin": "一下",
            "note": "Làm câu lịch sự nhẹ nhàng hẳn lên!"
          },
          {
            "id": "B",
            "text": "十次",
            "pinyin": "mười lần",
            "note": "Sai nghĩa"
          },
          {
            "id": "C",
            "text": "一直",
            "pinyin": "liên tục",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "以后",
            "pinyin": "sau này",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thêm 一下 (hoặc lặp động từ 看看/想想/问问) biến câu mệnh lệnh khô khan thành lời nhờ vả thân thiện!"
      },
      {
        "id": "l027-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu có TÂN NGỮ LÀ TÊN RIÊNG HOẶC ĐẠI TỪ ('Tôi gặp anh ấy 2 lần' / 'Tôi đã từng đi Thượng Hải 1 lần'), đặt lần lượt như thế nào?",
        "promptZh": "Vị trí 次 với Đại từ vs Địa danh",
        "promptPinyin": "tìm anh ấy 2 lần vs đi Thượng Hải 2 lần",
        "audioText": "我找过他两次 (Đại từ trước 次) • 我去过两次上海 / 去过上海两次 (Địa danh đặt sau hay trước đều OK)",
        "options": [
          {
            "id": "A",
            "text": "我找过他两次 (Đại từ trước 次) • 我去过两次上海 / 去过上海两次 (Địa danh đặt sau hay trước đều OK)",
            "pinyin": "Đại từ BẮT BUỘC đứng trước 次",
            "note": "Rất chuẩn HSK 3.0!"
          },
          {
            "id": "B",
            "text": "我找过两次他",
            "pinyin": "để đại từ 他 sau 次",
            "note": "SAI BẪY NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "我去过上海二回",
            "pinyin": "sai lượng từ & số 2",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "两次我找过他",
            "pinyin": "đưa lên đầu",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đại từ nhân xưng (我/你/他/它) luôn có quyền ưu tiên dính sát vào sau động từ: 找过他两次, 叫了他两声!"
      },
      {
        "id": "l027-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu giao tiếp dùng 一下 với động từ lặp hoặc giới thiệu:",
        "promptVi": "Để tôi tự giới thiệu bản thân một chút với mọi người nhé!",
        "promptZh": "让我给大家介绍一下我自己吧！",
        "promptPinyin": "Ràng wǒ gěi dàjiā jièshào yíxià wǒ zìjǐ ba!",
        "audioText": "让我给大家介绍一下我自己吧！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "让我",
            "pinyin": "Ràng wǒ"
          },
          {
            "id": "c1",
            "zh": "给大家",
            "pinyin": "gěi dàjiā"
          },
          {
            "id": "c2",
            "zh": "介绍一下",
            "pinyin": "jièshào yíxià"
          },
          {
            "id": "c3",
            "zh": "我自己吧！",
            "pinyin": "wǒ zìjǐ ba!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "介绍一下",
            "pinyin": "jièshào yíxià"
          },
          {
            "id": "c0",
            "zh": "让我",
            "pinyin": "Ràng wǒ"
          },
          {
            "id": "c1",
            "zh": "给大家",
            "pinyin": "gěi dàjiā"
          },
          {
            "id": "c3",
            "zh": "我自己吧！",
            "pinyin": "wǒ zìjǐ ba!"
          }
        ],
        "explanation": "Chú ý: Động từ 2 âm tiết (介绍, 复习, 准备, 休息) khi lặp lại theo dạng ABAB phải viết là 介绍介绍 (KHÔNG phải *介介绍绍)!"
      },
      {
        "id": "l027-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi đã xem bộ phim này BA LẦN rồi mà vẫn thích', chọn câu tự nhiên nhất:",
        "promptZh": "Bộ phim xem 3 lần",
        "promptPinyin": "zhè bù diànyǐng...",
        "audioText": "这部电影我看了三遍了，还是非常喜欢！",
        "options": [
          {
            "id": "A",
            "text": "这部电影我看了三遍了，还是非常喜欢！",
            "pinyin": "số lần xem trọn phim → 三遍",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "我看电影三次这部了。",
            "pinyin": "đảo sai tân ngữ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我看三部电影遍。",
            "pinyin": "nhầm lượng từ 部 và 遍",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "电影看三下了我。",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mặt hàng phim ảnh, bài văn, ca khúc có đầu có cuối dùng 遍 (看了三遍, 听了两遍) rất bản xứ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-028",
    "lessonNumber": 28,
    "band": 2,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 28: Liên Từ Câu Phức Cơ Bản (因为…所以… • 虽然…但是… • 如果…就…)",
    "subtitle": "Quy tắc NỐI VẾ KHÔNG LẶP CHỦ NGỮ SAI & không thiếu cặp hỗ ứng",
    "grammarFormula": "因为 (vì)… 所以 (nên)…  |  虽然 (tuy)… 但是 (nhưng)…  |  如果 / 要是 (nếu)… 就 (thì)…",
    "keyTakeaway": "CẢNH BÁO TIẾNG VIỆT vs TIẾNG TRUNG: Tiếng Việt nói 'Tuy trời mưa NHƯNG tôi VẪN đi', tiếng Trung KHÔNG ĐƯỢC tách rời quy luật '虽然…但是…' (đã có 虽然 không dùng chung *所以, và tránh nói 虽然…可是… rồi quên chủ ngữ vế sau)!",
    "focusWords": [
      {
        "zh": "虽然……但是",
        "pinyin": "suīrán...dànshì",
        "hanViet": "TUY NHIÊN...ĐÃN THỊ",
        "meaning": "tuy... nhưng... (tuyệt đối KHÔNG dùng 因为 và 所以 chung với 但是!)"
      },
      {
        "zh": "因为……所以",
        "pinyin": "yīnwèi...suǒyǐ",
        "hanViet": "NHÂN VỊ...SỞ DĨ",
        "meaning": "vì... cho nên..."
      },
      {
        "zh": "如果……就",
        "pinyin": "rúguǒ...jiù",
        "hanViet": "NHƯ QUẢ...TỰU",
        "meaning": "nếu... thì..."
      },
      {
        "zh": "不但……而且",
        "pinyin": "búdàn...érqiě",
        "hanViet": "BẤT ĐÃN...NHI THẢ",
        "meaning": "không những... mà còn..."
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "虽然学汉字有点儿难，但是只要每天练习就会越来越容易。",
        "pinyin": "Suīrán xué Hànzì yǒudiǎnr nán, dànshì zhǐyào měitiān liànxí jiù huì yuèláiyuè róngyì.",
        "vi": "Tuy học chữ Hán hơi khó một chút, nhưng chỉ cần luyện mỗi ngày thì sẽ càng lúc càng dễ."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是啊！如果明天有时间，我就跟你一起去书店买练习册。",
        "pinyin": "Shì a! Rúguǒ míngtiān yǒu shíjiān, wǒ jiù gēn nǐ yìqǐ qù shūdiàn mǎi liànxícè.",
        "vi": "Đúng vậy! Nếu ngày mai có thời gian, tôi sẽ cùng bạn tới nhà sách mua sách bài tập."
      }
    ],
    "exercises": [
      {
        "id": "l028-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu có cấu trúc điều kiện 如果...就... và nhận ra vị trí bắt buộc của chữ 就:",
        "promptZh": "如果明天下雨，我们就不去爬山了。",
        "promptPinyin": "Rúguǒ míngtiān xiàyǔ, wǒmen jiù bú qù páshān le.",
        "audioText": "如果明天下雨，我们就不去爬山了。",
        "options": [
          {
            "id": "A",
            "text": "就 luôn đứng SAU chủ ngữ vế 2 (我们 + 就 + 不去)",
            "pinyin": "Chủ ngữ + 就 + Vị ngữ",
            "note": "Chuẩn ngữ pháp tuyệt đối!"
          },
          {
            "id": "B",
            "text": "就 đứng trước chủ ngữ (就我们不去)",
            "pinyin": "sai vị trí 就",
            "note": "SAI BẪY NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "如果 đứng cuối câu",
            "pinyin": "sai",
            "note": "Nếu là văn nói, Nếu đặt sau động từ cũng sai"
          },
          {
            "id": "D",
            "text": "Phải dùng nên 所以 ở vế 2",
            "pinyin": "sai cặp liên từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Hầu hết phó từ liên kết (就, 也, 都, 才, 还) ĐỀU phải xếp hàng SAU chủ ngữ của vế câu đó (我们 + 就..., 他 + 也...)!"
      },
      {
        "id": "l028-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Khi 2 vế CÙNG MỘT CHỦ NGỮ trong câu 如果/因为/虽然 (ví dụ: Anh ấy vì ốm nên không đi học), chủ ngữ đặt ĐÂU?",
        "promptZh": "Vị trí Chủ ngữ khi dùng chung trong câu phức",
        "promptPinyin": "Chủ ngữ trước hoặc sau Liên từ đầu",
        "audioText": "Đặt chủ ngữ LÊN ĐẦU TRƯỚC 因为/虽然: 他虽然很忙，但是坚持运动。",
        "options": [
          {
            "id": "A",
            "text": "Đặt chủ ngữ LÊN ĐẦU TRƯỚC 因为/虽然: 他虽然很忙，但是坚持运动。",
            "pinyin": "Chủ ngữ đứng TRƯỚC liên từ 1 khi cùng 1 người!",
            "note": "Quy tắc chuẩn chấm văn viết 3.0!"
          },
          {
            "id": "B",
            "text": "Đặt chủ ngữ sau cả 2 liên từ mà không nhắc gì vế 1",
            "pinyin": "thiếu cân đối",
            "note": "Khi CÙNG chủ ngữ nên đưa lên trước liên từ đầu tiên; khi KHÁC chủ ngữ đặt ngay SAU mỗi liên từ!"
          },
          {
            "id": "C",
            "text": "Không cần chủ ngữ luôn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phải lặp lại 3 lần",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Quy tắc vàng HSK 3.0: 2 vế CÙNG 1 chủ ngữ → [Chủ ngữ + 虽然/因为..., 但是/所以...]; 2 vế KHÁC chủ ngữ → [虽然 + S1..., 但是 + S2...]!"
      },
      {
        "id": "l028-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Câu nào sau đây kết hợp SAI CẶP LIÊN TỪ (vấn đề hay gặp khi tự dịch)?",
        "promptZh": "Tránh ghép râu ông nọ cắm cằm bà kia",
        "promptPinyin": "sai cặp liên từ",
        "audioText": "因为我生病了，但是还是来上课。",
        "options": [
          {
            "id": "A",
            "text": "因为我生病了，但是还是来上课。",
            "pinyin": "yīnwèi...dànshì",
            "note": "SAI! Đã có 因为 không ghép với 但是!"
          },
          {
            "id": "B",
            "text": "因为我生病了，所以没来上课。",
            "pinyin": "yīnwèi...suǒyǐ",
            "note": "Đúng"
          },
          {
            "id": "C",
            "text": "虽然我生病了，可是还是坚持上课。",
            "pinyin": "suīrán...kěshì",
            "note": "Đúng (可是 đồng nghĩa nhẹ nhàng của 但是)"
          },
          {
            "id": "D",
            "text": "要是你不来，我就一个人去。",
            "pinyin": "yàoshi...jiù",
            "note": "Đúng (要是 = 如果 trong khẩu ngữ)"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ ghép đúng đôi đúng lứa: 因为 ↔ 所以 | 虽然 ↔ 但是/可是/不过 | 如果/要是 ↔ 就!"
      },
      {
        "id": "l028-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phức dùng Nếu... thì... kèm chủ ngữ ở vị trí chuẩn:",
        "promptVi": "Nếu món này ngon, lần sau chúng ta lại đến ăn tiếp nhé.",
        "promptZh": "如果这个菜好吃，下次我们就再来吃。",
        "promptPinyin": "Rúguǒ zhège cài hǎochī, xià cì wǒmen jiù zài lái chī.",
        "audioText": "如果这个菜好吃，下次我们就再来吃。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "如果这个菜好吃，",
            "pinyin": "Rúguǒ zhège cài hǎochī,"
          },
          {
            "id": "c1",
            "zh": "下次",
            "pinyin": "xià cì"
          },
          {
            "id": "c2",
            "zh": "我们就",
            "pinyin": "wǒmen jiù"
          },
          {
            "id": "c3",
            "zh": "再来吃。",
            "pinyin": "zài lái chī."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "下次",
            "pinyin": "xià cì"
          },
          {
            "id": "c3",
            "zh": "再来吃。",
            "pinyin": "zài lái chī."
          },
          {
            "id": "c0",
            "zh": "如果这个菜好吃，",
            "pinyin": "Rúguǒ zhège cài hǎochī,"
          },
          {
            "id": "c2",
            "zh": "我们就",
            "pinyin": "wǒmen jiù"
          }
        ],
        "explanation": "Chú ý vị trí chủ ngữ ở vế 2 (我们) đứng ngay trước 就, và chữ 再 (lặp lại trong tương lai)!"
      },
      {
        "id": "l028-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với câu tiếng Anh 'Though it's hard, I like it', người Trung Quốc nói đầy đủ 虽然...但是..., hoặc CÓ ĐƯỢC lược bớt 1 chữ không?",
        "promptZh": "Dùng linh hoạt vế đôi trong khẩu ngữ",
        "promptPinyin": "lược 1 trong 2 từ",
        "audioText": "Có thể lược 但是 giữ 虽然, hoặc giữ 但是 ở vế 2 (nhưng tuyệt đối không giữ mỗi mình 虽然 ở đầu rồi ghép với 所以!)",
        "options": [
          {
            "id": "A",
            "text": "Có thể lược 但是 giữ 虽然, hoặc giữ 但是 ở vế 2 (nhưng tuyệt đối không giữ mỗi mình 虽然 ở đầu rồi ghép với 所以!)",
            "pinyin": "虽然...，可是... / ...，但是...",
            "note": "Chuẩn xác linh hoạt"
          },
          {
            "id": "B",
            "text": "Không bao giờ được bỏ vế nào",
            "pinyin": "sai",
            "note": "Vẫn thường bỏ 虽然 khi giữ 但是/可是 ở giữa"
          },
          {
            "id": "C",
            "text": "Bỏ cả hai luôn",
            "pinyin": "mất quan hệ chuyển ý",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phải thêm 吗 ở cuối",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cách nói nhanh tự nhiên của người bản xứ: Đôi khi bỏ 因为 ở đầu câu chỉ cần nói: 天太热，所以我不想出门!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-029",
    "lessonNumber": 29,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Bổ ngữ nền tảng 3.0",
    "title": "Bài 29: Bổ Ngữ Xu Hướng Đơn Giản 'V + 来 (lái)' & 'V + 去 (qù)'",
    "subtitle": "Phân biệt hướng di chuyển Tiến Lại Gần Người Nói (来) vs Đi Ra Xa (去)!",
    "grammarFormula": "Hướng về phía người nói → Động từ + 来 (进来, 回来, 上来, 拿来)  |  Đi ra xa người nói → Động từ + 去 (进去, 回去, 出去, 寄去)",
    "keyTakeaway": "CẨM NANG ĐỨNG Ở ĐÂU: Đứng TRONG phòng gọi bạn vào → '请进来!'; Đứng NGOÀI cửa bảo bạn bước vào trong phòng → '请进去!'",
    "focusWords": [
      {
        "zh": "进来 / 进去",
        "pinyin": "jìnlái / jìnqù",
        "hanViet": "TIẾN LAI / TIẾN KHỨ",
        "meaning": "bước vào (hướng về tôi / đi xa tôi)"
      },
      {
        "zh": "回来 / 回去",
        "pinyin": "huílái / huíqù",
        "hanViet": "HỒI LAI / HỒI KHỨ",
        "meaning": "quay về (về phía tôi / về chỗ bạn/nhà)"
      },
      {
        "zh": "带……来",
        "pinyin": "dài...lái",
        "hanViet": "ĐÁI...LAI",
        "meaning": "mang cái gì tới đây"
      },
      {
        "zh": "拿去",
        "pinyin": "náqù",
        "hanViet": "NÃ KHỨ",
        "meaning": "cầm lấy mang đi kia"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "（在教室里）外边风大，快进来吧！爸爸给你买了一盒蛋糕带来啦！",
        "pinyin": "Wàibiān fēng dà, kuài jìnlái ba! Bàba gěi nǐ mǎi le yì hé dàngāo dàilái la!",
        "vi": "(Đứng trong lớp) Ngoài trời gió to lắm, mau vào đây đi! Bố mua hộp bánh kem mang tới cho con rồi đây!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "谢谢爸爸！我先把书包放上去，一会儿就下去吃饭。",
        "pinyin": "Xièxie bàba! Wǒ xiān bǎ shūbāo fàng shàngqù, yíhuìr jiù xiàqù chīfàn.",
        "vi": "Con cảm ơn bố! Con cất ba lô lên trên trước rồi lát nữa xuống ăn cơm ngay ạ."
      }
    ],
    "exercises": [
      {
        "id": "l029-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Người nói đang đứng Ở TẦNG 1, muốn gọi em ở TẦNG 2 chạy xuống gặp mình — phải nói thế nào?",
        "promptZh": "你快下来！",
        "promptPinyin": "Nǐ kuài xiàlái!",
        "audioText": "你快下来！",
        "options": [
          {
            "id": "A",
            "text": "你快下来！(Hướng xuống gần phía người nói đang ở tầng 1 → 来)",
            "pinyin": "xiàlái",
            "note": "Chuẩn logic hướng tâm 100%!"
          },
          {
            "id": "B",
            "text": "你快下去！",
            "pinyin": "xiàqù (chỉ nói khi cùng ở tầng 2 bảo nó đi xuống!)",
            "note": "Ngược vị trí người nói!"
          },
          {
            "id": "C",
            "text": "你快上来！",
            "pinyin": "lên tầng",
            "note": "Ngược chiều lên xuống"
          },
          {
            "id": "D",
            "text": "你快回进！",
            "pinyin": "sai cấu trúc",
            "note": "Không tồn tại"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luôn xác định 2 trục: Chiều lên/xuống/vào/ra (上/下/进/出/回/过/起) + Mốc hướng (tới gần tôi = 来 / ra xa tôi = 去)!"
      },
      {
        "id": "l029-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu câu 'Đem quyển sách ra ngoài' vừa có TÂN NGỮ ĐỊA ĐIỂM (教室) vừa có ĐỒ VẬT (书), đặt bổ ngữ xu hướng thế nào?",
        "promptZh": "Vị trí tân ngữ TRONG Bổ ngữ xu hướng (Địa điểm vs Vật)",
        "promptPinyin": "V + Địa điểm + 来/去 vs V + Vật + 来/去",
        "audioText": "如果是地名 phải chen giữa 来/去: 走进教室去; nếu là Vật thì đặt trước hoặc sau: 拿出一本书来 / 拿出来一本书",
        "options": [
          {
            "id": "A",
            "text": "如果是地名 phải chen giữa 来/去: 走进教室去; nếu là Vật thì đặt trước hoặc sau: 拿出一本书来 / 拿出来一本书",
            "pinyin": "Địa điểm BẮT BUỘC đứng trước 来/去!",
            "note": "Quy tắc đắt giá HSK 3!"
          },
          {
            "id": "B",
            "text": "走进去教室",
            "pinyin": "đặt địa điểm 教室 sau 去",
            "note": "SAI NGỮ PHÁP BẮT BUỘC HSK 3!"
          },
          {
            "id": "C",
            "text": "教室进去走",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "拿一书进来",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "CẤM SAI CÂU NÀY TRONG ĐỀ THI: Hễ có tân ngữ ĐỊA ĐIỂM (回家来, 进图书馆去, 上楼来), chữ 来/去 BẮT BUỘC ĐẨY RA SAU ĐỊA ĐIỂM!"
      },
      {
        "id": "l029-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Tại sao câu '回中国去' hoặc '回越南来' người Việt hay dùng nhầm?",
        "promptZh": "Góc nhìn vị trí thực tế khi nói 回...来/去",
        "promptPinyin": "về quê hay quay về",
        "audioText": "Đang ở Việt Nam hỏi người chuẩn bị về VN → 回越南来; đang ở TQ nói về VN → 回越南去!",
        "options": [
          {
            "id": "A",
            "text": "Đang ở Việt Nam hỏi người chuẩn bị về VN → 回越南来; đang ở TQ nói về VN → 回越南去!",
            "pinyin": "tùy theo chỗ người nói đang đứng!",
            "note": "Cực kỳ tinh tế"
          },
          {
            "id": "B",
            "text": "Về VN luôn phải dùng 来",
            "pinyin": "sai nếu đang đứng ở nước khác",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Không dùng với tên nước",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chỉ dùng 回来 không có tên nước",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Xác định đôi chân người nói đang đứng trên mảnh đất nào thì về mảnh đất đó là 来, rời xa mảnh đất đó là 去!"
      },
      {
        "id": "l029-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu đúng vị trí Địa điểm với bổ ngữ xu hướng:",
        "promptVi": "Thầy giáo bước vào trong phòng học rồi.",
        "promptZh": "老师走进教室来了。",
        "promptPinyin": "Lǎoshī zǒujìn jiàoshì lái le.",
        "audioText": "老师走进教室来了。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "老师",
            "pinyin": "Lǎoshī"
          },
          {
            "id": "c1",
            "zh": "走进",
            "pinyin": "zǒujìn"
          },
          {
            "id": "c2",
            "zh": "教室",
            "pinyin": "jiàoshì"
          },
          {
            "id": "c3",
            "zh": "来了。",
            "pinyin": "lái le."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "教室",
            "pinyin": "jiàoshì"
          },
          {
            "id": "c1",
            "zh": "走进",
            "pinyin": "zǒujìn"
          },
          {
            "id": "c3",
            "zh": "来了。",
            "pinyin": "lái le."
          },
          {
            "id": "c0",
            "zh": "老师",
            "pinyin": "Lǎoshī"
          }
        ],
        "explanation": "Người nói đang ngồi trong lớp nên hướng tiến vào lớp là 走进 + 教室 (địa điểm ở giữa) + 来了!"
      },
      {
        "id": "l029-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với vật dụng thông thường chưa có chữ 了, ví dụ 'Hãy mang theo chiếc ô theo nhé', dùng 带 nào?",
        "promptZh": "Mang theo / Mang đến",
        "promptPinyin": "dài + Vật + lái/qù",
        "audioText": "明天记得带一把雨伞去 / 带伞去。(Đi ra ngoài mang theo đi → 去)",
        "options": [
          {
            "id": "A",
            "text": "明天记得带一把雨伞去 / 带伞去。(Đi ra ngoài mang theo đi → 去)",
            "pinyin": "带 + 伞 + 去",
            "note": "Chuẩn xác tự nhiên!"
          },
          {
            "id": "B",
            "text": "明天带来去伞。",
            "pinyin": "ghép cả 来 và 去",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "带去了一伞把。",
            "pinyin": "sai vị trí lượng từ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "伞带了来。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tạo thói quen tự hỏi: hướng về chỗ tôi (来) hay rời khỏi chỗ tôi đi nơi khác (去) thì 100% không bao giờ chia nhầm!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-030",
    "lessonNumber": 30,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Bổ ngữ nền tảng 3.0",
    "title": "Bài 30: Bổ Ngữ Xu Hướng Mở Rộng Phổ Biến Nhất HSK 3.0 ('起来' • '下来' • '下去' • '出来')",
    "subtitle": "Nghĩa bóng cực 'đắt' khi 起来 không chỉ là 'đứng dậy' mà còn là 'BẮT ĐẦU LÀM / TRÔNG CÓ VẺ'!",
    "grammarFormula": "V + 起来 (bắt đầu hành động / trông có vẻ/nghe có vẻ)  |  V + 下去 (tiếp tục kiên trì làm tiếp)  |  看/听/想 + 出来 (nhận ra, nghĩ ra)",
    "keyTakeaway": "HSK 3.0 đánh giá cực cao 4 cấu trúc mở rộng này: '听起来不错' (nghe có vẻ ổn đấy), '笑起来' (bắt đầu bật cười), '坚持下去' (kiên trì tiếp tục)!",
    "focusWords": [
      {
        "zh": "看起来 / 听起来",
        "pinyin": "kàn qǐlái / tīng qǐlái",
        "hanViet": "KHÁN KHỞI LAI",
        "meaning": "trông có vẻ / nghe có vẻ"
      },
      {
        "zh": "笑起来 / 下起来",
        "pinyin": "xiào qǐlái / xià qǐlái",
        "hanViet": "TIẾU KHỞI LAI",
        "meaning": "bật cười lên / bắt đầu mưa/tuyết rơi"
      },
      {
        "zh": "坚持下去",
        "pinyin": "jiānchí xiàqù",
        "hanViet": "KIÊN TRÌ HẠ KHỨ",
        "meaning": "kiên trì tiếp tục mãi"
      },
      {
        "zh": "想出来",
        "pinyin": "xiǎng chūlái",
        "hanViet": "TƯỞNG XUẤT LAI",
        "meaning": "nghĩ ra được (ý tưởng/đáp án)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你的主意听起来太棒了！你是怎么想出来的？",
        "pinyin": "Nǐ de zhǔyi tīng qǐlái tài bàng le! Nǐ shì zěnme xiǎng chūlái de?",
        "vi": "Ý tưởng của bạn nghe có vẻ tuyệt quá! Sao bạn nghĩ ra được hay vậy?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "只要大家继续努力下去，这个项目一定能成功！",
        "pinyin": "Zhǐyào dàjiā jìxù nǔlì xiàqù, zhège xiàngmù yídìng néng chénggōng!",
        "vi": "Chỉ cần mọi người tiếp tục cố gắng mãi, dự án này nhất định sẽ thành công!"
      }
    ],
    "exercises": [
      {
        "id": "l030-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe mẫu câu cảm thán '这道菜看起来很好吃' và dịch đúng sắc thái của '看起来':",
        "promptZh": "这道菜看起来很好吃",
        "promptPinyin": "Zhè dào cài kàn qǐlái hěn hǎochī.",
        "audioText": "这道菜看起来很好吃",
        "options": [
          {
            "id": "A",
            "text": "TRÔNG CÓ VẺ rất ngon (đánh giá qua cái nhìn đầu tiên)",
            "pinyin": "trông có vẻ / có vẻ như",
            "note": "Chuẩn HSK 3.0!"
          },
          {
            "id": "B",
            "text": "Món ăn đứng dậy ăn",
            "pinyin": "nghĩa đen đứng lên",
            "note": "Sai nghĩa bóng!"
          },
          {
            "id": "C",
            "text": "Món ăn đã bị ăn hết",
            "pinyin": "xong rồi",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nhìn từ trên xuống",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Động từ giác quan (看, 听, 闻 ngửi, 摸 sờ, 吃 nếm) + 起来 đều mang nghĩa: 'trông/nghe/nếm có vẻ như...'!"
      },
      {
        "id": "l030-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng bổ ngữ nghĩa bóng cho hoàn cảnh: 'Bài toán khó quá, tôi nghĩ mãi cuối cùng mới NGHĨ RA ĐƯỢC cách làm!'",
        "promptZh": "想 + 出来 vs 起来 vs 下去",
        "promptPinyin": "tìm ra từ trong đầu ra ngoài",
        "audioText": "想出来 (từ vô hình trong đầu → xuất hiện ra ngoài thành đáp án)",
        "options": [
          {
            "id": "A",
            "text": "想出来 (từ vô hình trong đầu → xuất hiện ra ngoài thành đáp án)",
            "pinyin": "想出来",
            "note": "Chuẩn logic cực kỳ hay!"
          },
          {
            "id": "B",
            "text": "想下去 (nghĩ tiếp nữa)",
            "pinyin": "chỉ trạng thái đang nghĩ tiếp",
            "note": "Chưa ra đáp án"
          },
          {
            "id": "C",
            "text": "想下来",
            "pinyin": "tính lắng xuống",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "想进去",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mọi nhận thức từ mờ mịt trở nên rõ ràng/tìm thấy đáp án đều dùng V + 出来 (认出来 nhận ra mặt, 看出来 nhìn thấu ra, 拿出来 lấy ra)!"
      },
      {
        "id": "l030-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi muốn khuyên bạn 'Hãy học tiếp đi, đừng bỏ cuộc!', kết hợp với bổ ngữ xu hướng nào?",
        "promptZh": "Trạng thái hành động kéo dài từ nay về tương lai",
        "promptPinyin": "làm tiếp tục = 下去",
        "audioText": "学下去 / 坚持下去 / 说下去",
        "options": [
          {
            "id": "A",
            "text": "学下去 / 坚持下去 / 说下去",
            "pinyin": "Động từ + 下去",
            "note": "Kéo dài liên tục về sau!"
          },
          {
            "id": "B",
            "text": "学起来",
            "pinyin": "mới bắt đầu học",
            "note": "Sai bối cảnh 'học tiếp tục'"
          },
          {
            "id": "C",
            "text": "学出来",
            "pinyin": "nghĩ ra",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "学上去",
            "pinyin": "sai bổ ngữ",
            "note": "Không dùng 上去 cho nghĩa tiếp tục"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngược cặp cực hay: 下来 (tích lũy/ghi lại từ quá khứ cho tới nay: 记下来, 写下来, 停下来) vs 下去 (tiếp nối từ hiện tại đi tới tương lai: 读下去, 跑下去)!"
      },
      {
        "id": "l030-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu diễn tả hành động vừa BẮT ĐẦU xảy ra:",
        "promptVi": "Vừa ra khỏi cửa, trời bỗng nhiên bắt đầu đổ mưa to.",
        "promptZh": "刚出门，天突然下起雨来了。",
        "promptPinyin": "Gāng chū mén, tiān tūrán xià qǐ yǔ lái le.",
        "audioText": "刚出门，天突然下起雨来了。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "刚出门，",
            "pinyin": "Gāng chū mén,"
          },
          {
            "id": "c1",
            "zh": "天突然",
            "pinyin": "tiān tūrán"
          },
          {
            "id": "c2",
            "zh": "下起雨",
            "pinyin": "xià qǐ yǔ"
          },
          {
            "id": "c3",
            "zh": "来了。",
            "pinyin": "lái le."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "天突然",
            "pinyin": "tiān tūrán"
          },
          {
            "id": "c0",
            "zh": "刚出门，",
            "pinyin": "Gāng chū mén,"
          },
          {
            "id": "c3",
            "zh": "来了。",
            "pinyin": "lái le."
          },
          {
            "id": "c2",
            "zh": "下起雨",
            "pinyin": "xià qǐ yǔ"
          }
        ],
        "explanation": "Khi có danh từ (雨 / 歌 / 舞) đi với 起来 mang nghĩa bắt đầu làm gì, tân ngữ CHEN GIỮA 起 và 来: 下起雨来, 唱起歌来!"
      },
      {
        "id": "l030-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Hãy viết số điện thoại xuống giấy đi kẻo quên', dùng từ nào là CHUẨN XÁC NHẤT?",
        "promptZh": "Ghi chép cố định xuống giấy",
        "promptPinyin": "xiě xiàlái / jì xiàlái",
        "audioText": "请把电话号码写下来。",
        "options": [
          {
            "id": "A",
            "text": "请把电话号码写下来。",
            "pinyin": "Qǐng bǎ diànhuà hàomǎ xiě xiàlái.",
            "note": "Động tác lưu cố định từ cao xuống bề mặt → 下来"
          },
          {
            "id": "B",
            "text": "写上去",
            "pinyin": "sai hướng",
            "note": "Trừ khi viết lên bảng trên cao"
          },
          {
            "id": "C",
            "text": "写下去",
            "pinyin": "làm tiếp tục",
            "note": "Không nhấn mạnh việc lưu chép lại"
          },
          {
            "id": "D",
            "text": "写进来",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Các hành động giúp cố định/lưu lại thông tin hay làm chậm tốc độ đều dùng 下来 (记下来 ghi lại, 拍下来 chụp lại, 停下来 dừng lại)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-031",
    "lessonNumber": 31,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 31: Cấu Trúc Nhấn Mạnh Quá Khứ '是……的 (shì...de)'",
    "subtitle": "Hỏi và nhấn mạnh AI làm, LÀM KHI NÀO, Ở ĐÂU, BẰNG CÁCH NÀO trong quá khứ!",
    "grammarFormula": "Chủ ngữ + 是 + [Thời gian / Địa điểm / Cách thức / Người thực hiện] + Động từ (+ Tân ngữ) + 的",
    "keyTakeaway": "Đã BIẾT sự việc xảy ra rồi (ví dụ thấy bạn đang ở Bắc Kinh rồi), muốn hỏi chi tiết LÚC NÀO đến / ĐI BẰNG GÌ đến → dùng 是…的 (CHỨ KHÔNG dùng 了)!",
    "focusWords": [
      {
        "zh": "什么时候……的",
        "pinyin": "shénme shíhou...de",
        "hanViet": "THẬP MA THỜI HẬU",
        "meaning": "vào lúc nào (nhấn mạnh thời điểm)"
      },
      {
        "zh": "坐飞机……的",
        "pinyin": "zuò fēijī...de",
        "hanViet": "TỌA PHI CƠ",
        "meaning": "đi bằng máy bay (nhấn mạnh phương tiện)"
      },
      {
        "zh": "跟谁一起……的",
        "pinyin": "gēn shéi yìqǐ...de",
        "hanViet": "CÂN THÙY NHẤT KHỞI",
        "meaning": "đi cùng với ai"
      },
      {
        "zh": "不是……的",
        "pinyin": "bú shì...de",
        "hanViet": "BẤT THỊ...ĐÍCH",
        "meaning": "phủ định CẤM bỏ chữ 是!"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你的中文说得真好！你是什么时候开始学中文的？",
        "pinyin": "Nǐ de Zhōngwén shuō de zhēn hǎo! Nǐ shì shénme shíhou kāishǐ xué Zhōngwén de?",
        "vi": "Tiếng Trung của bạn nói hay thật! Bạn bắt đầu học tiếng Trung từ bao giờ thế?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我是两年前在大学跟中国老师学的。",
        "pinyin": "Wǒ shì liǎng nián qián zài dàxué gēn Zhōngguó lǎoshī xué de.",
        "vi": "Tôi học cùng giáo viên Trung Quốc ở đại học từ hai năm trước đấy."
      }
    ],
    "exercises": [
      {
        "id": "l031-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cặp câu '你买了这个手机吗？' vs '你是在哪儿买这个手机的？' và phân tích ngữ cảnh dùng 是...的:",
        "promptZh": "在哪儿买的",
        "promptPinyin": "zài nǎr mǎi de",
        "audioText": "在哪儿买的",
        "options": [
          {
            "id": "A",
            "text": "Biết CHẮC anh ấy ĐÃ CÓ điện thoại đó rồi, chỉ muốn hỏi chi tiết MUA Ở ĐÂU!",
            "pinyin": "đã biết kết quả, hỏi chi tiết",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Hỏi xem anh ấy có định mua hay không",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Hỏi giá tiền",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câu này bị sai thì",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kinh nghiệm thi HSK 3: Khi thấy 什么时候 (lúc nào), 在哪儿 (ở đâu), 怎么 (bằng cách nào) cho việc ĐÃ XẢY RA → nhớ ngay khung 是...的!"
      },
      {
        "id": "l031-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Ở câu khẳng định, chữ '是' trong 是...的 có thể lược bỏ; nhưng ở CÂU PHỦ ĐỊNH thì sao?",
        "promptZh": "Quy tắc lược bỏ 是",
        "promptPinyin": "khẳng định lược được, phủ định BẮT BUỘC giữ",
        "audioText": "Phủ định BẮT BUỘC GIỮ NGUYÊN 不是: 这本书不是我买的，是妹妹送的！",
        "options": [
          {
            "id": "A",
            "text": "Phủ định BẮT BUỘC GIỮ NGUYÊN 不是: 这本书不是我买的，是妹妹送的！",
            "pinyin": "không được bỏ 是 khi phủ định",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "Phủ định bỏ luôn 是 thành 不我买的",
            "pinyin": "不我买的",
            "note": "SAI NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "Phủ định đổi thành 没",
            "pinyin": "没",
            "note": "Khi phủ định đối tượng/cách thức trong 是...的 vẫn phải dùng 不是 (không phải tôi mua, mà là em mua)!"
          },
          {
            "id": "D",
            "text": "Bỏ cả 是 lẫn 的",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nói 'Không phải đi máy bay tới, mà là đi tàu cao tốc' = 我不是坐飞机来的，是坐高铁来的!"
      },
      {
        "id": "l031-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu câu 是...的 CÓ TÂN NGỮ LÀ ĐỒ VẬT (như 买车, 学中文), chữ '的' đặt ở đâu để tự nhiên chuẩn Bắc Kinh nhất?",
        "promptZh": "Vị trí 的 khi có tân ngữ Danh từ vs Địa danh",
        "promptPinyin": "的 ở cuối câu vs trước tân ngữ",
        "audioText": "Có thể đặt cuối câu (买车 + 的) HOẶC ngay sau động từ (买的 + 车); nhưng nếu tân ngữ là NGƯỜI/ĐỊA DANH (来的北京) chỉ đặt 的 CUỐI CÂU!",
        "options": [
          {
            "id": "A",
            "text": "Có thể đặt cuối câu (买车 + 的) HOẶC ngay sau động từ (买的 + 车); nhưng nếu tân ngữ là NGƯỜI/ĐỊA DANH (来的北京) chỉ đặt 的 CUỐI CÂU!",
            "pinyin": "你是怎么来北京的？(cấm *来得北京)",
            "note": "Mẹo đẳng cấp Bậc 3–4!"
          },
          {
            "id": "B",
            "text": "Luôn đặt trước mọi danh từ kể cả tên người",
            "pinyin": "lái de Běijīng",
            "note": "SAI! Không nói *来的北京"
          },
          {
            "id": "C",
            "text": "Đặt đầu câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Lặp 2 lần 的",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tân ngữ danh từ thường → 在图书馆借的书 (nhấn mạnh 'cuốn sách') hoặc 在图书馆借书的 (nhấn sự việc); nhưng tên nước/thành phố phải nói: 是去年去北京的!"
      },
      {
        "id": "l031-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi nhấn mạnh người thực hiện hành động trong quá khứ:",
        "promptVi": "Bữa cơm ngon như vậy là ai nấu thế?",
        "promptZh": "这么好吃的饭是谁做的？",
        "promptPinyin": "Zhème hǎochī de fàn shì shéi zuò de?",
        "audioText": "这么好吃的饭是谁做的？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这么好吃的饭",
            "pinyin": "Zhème hǎochī de fàn"
          },
          {
            "id": "c1",
            "zh": "是",
            "pinyin": "shì"
          },
          {
            "id": "c2",
            "zh": "谁",
            "pinyin": "shéi"
          },
          {
            "id": "c3",
            "zh": "做的？",
            "pinyin": "zuò de?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这么好吃的饭",
            "pinyin": "Zhème hǎochī de fàn"
          },
          {
            "id": "c2",
            "zh": "谁",
            "pinyin": "shéi"
          },
          {
            "id": "c3",
            "zh": "做的？",
            "pinyin": "zuò de?"
          },
          {
            "id": "c1",
            "zh": "是",
            "pinyin": "shì"
          }
        ],
        "explanation": "Chú ý đặt trọng tâm cần nhấn mạnh (谁 / 爸爸 / 昨天) kẹp giữa cặp 是 và Động từ + 的!"
      },
      {
        "id": "l031-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn câu dịch tiếng Trung ĐÚNG NHẤT cho: 'Họ quen biết nhau ở trên mạng năm ngoái.'",
        "promptZh": "Nhấn mạnh địa điểm + thời gian đã qua",
        "promptPinyin": "Tāmen shì qùnián zài wǎngshàng...",
        "audioText": "他们是去年在网上认识的。",
        "options": [
          {
            "id": "A",
            "text": "他们是去年在网上认识的。",
            "pinyin": "Tāmen shì qùnián zài wǎngshàng rènshi de.",
            "note": "Chuẩn hoàn hảo!"
          },
          {
            "id": "B",
            "text": "他们昨天上网认识了了。",
            "pinyin": "sai bổ ngữ & 了",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "网上是去年他们认识。",
            "pinyin": "lộn trật tự",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他们不认识在网上是。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thời gian (去年) + Địa điểm (在网上) đều đặt trước động từ 认识 và nằm trọn trong cặp khung 是...的!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-032",
    "lessonNumber": 32,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Luyện từ loại 3.0",
    "title": "Bài 32: Phân Biệt Cặp Phó Từ Quan Trọng '还 (hái)' • '也 (yě)' • '都 (dōu)' • '再 (zài)'",
    "subtitle": "Kết hợp trơn tru nhiều phó từ trong cùng một câu chuẩn người bản xứ",
    "grammarFormula": "Cả hai cùng: 都 (dōu)  |  Cũng vậy: 也 (yě)  |  Vẫn còn / Ngoài ra còn: 还 (hái)  |  Thứ tự chuẩn: 也 → 都 → 还 (Tất cả cũng đều vẫn...)",
    "keyTakeaway": "Trong Tiếng Trung khi đi chung trong 1 câu, phó từ xếp theo thứ tự tự nhiên: 他 + 也 + 都 + 还没写完!",
    "focusWords": [
      {
        "zh": "都",
        "pinyin": "dōu",
        "hanViet": "ĐÔ",
        "meaning": "đều (bao quát số nhiều, hoặc nhấn mạnh 1 thứ thậm chí/hầu hết)"
      },
      {
        "zh": "还",
        "pinyin": "hái",
        "hanViet": "HOÀN",
        "meaning": "vẫn còn / hơn nữa còn (bổ sung thêm)"
      },
      {
        "zh": "一直",
        "pinyin": "yìzhí",
        "hanViet": "NHẤT TRỰC",
        "meaning": "liên tục suốt / đi thẳng"
      },
      {
        "zh": "已经",
        "pinyin": "yǐjīng",
        "hanViet": "DĨ KINH",
        "meaning": "đã... rồi (khẳng định mốc đạt tới)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "同学们都买到字典了吗？你除了字典以外还买了什么？",
        "pinyin": "Tóngxuémen dōu mǎidào zìdiǎn le ma? Nǐ chúle zìdiǎn yǐwài hái mǎi le shénme?",
        "vi": "Các bạn đều mua được từ điển hết chưa? Ngoài từ điển ra bạn còn mua gì nữa?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "大家都买到了，我还买了一支铅笔和两本练习本，也打算再买个书包！",
        "pinyin": "Dàjiā dōu mǎidào le, wǒ hái mǎi le yì zhī qiānbǐ hé liǎng běn liànxíběn, yě dǎsuàn zài mǎi gè shūbāo!",
        "vi": "Mọi người đều mua được hết rồi, tôi còn mua thêm một cây bút chì với hai quyển vở, cũng định mua thêm cái cặp nữa!"
      }
    ],
    "exercises": [
      {
        "id": "l032-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu có cấu trúc '除了...以外，都/还...' và xác định nghĩa của câu sau: '除了小李以外，大家都去了'",
        "promptZh": "除了小李以外，大家都去了",
        "promptPinyin": "Chúle Xiǎo Lǐ yǐwài, dàjiā dōu qù le.",
        "audioText": "除了小李以外，大家都去了",
        "options": [
          {
            "id": "A",
            "text": "Trừ Tiểu Lý RA (không đi), tất cả mọi người ĐỀU đi!",
            "pinyin": "trừ X ra (loại trừ)",
            "note": "Dùng 除了...都... = TRỪ RA"
          },
          {
            "id": "B",
            "text": "Cả Tiểu Lý và mọi người đều đi",
            "pinyin": "bao gồm",
            "note": "Nếu bao gồm phải dùng 还/也 (Ngoài Tiểu Lý ra, mọi người CŨNG đi)"
          },
          {
            "id": "C",
            "text": "Chỉ mỗi Tiểu Lý đi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không ai đi cả",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bí kíp cực đỉnh HSK 3.0: 除了…以外，…都… (LOẠI TRỪ, trừ A ra thì tất cả đều...) vs 除了…以外，…还/也… (BỔ SUNG, ngoài A ra còn có...)!"
      },
      {
        "id": "l032-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn trật tự đúng cho câu mang nhiều phó từ kết hợp ('Cả hai người chúng tôi cũng đều vẫn chưa ăn sáng'):",
        "promptZh": "Trật tự chuẩn chuỗi Phó từ",
        "promptPinyin": "也 + 都 + 还没",
        "audioText": "我们俩也都还没吃早饭呢。",
        "options": [
          {
            "id": "A",
            "text": "我们俩也都还没吃早饭呢。",
            "pinyin": "Wǒmen liǎ yě dōu hái méi chī zǎofàn ne.",
            "note": "Thứ tự chuẩn: Chủ ngữ + 也 + 都 + 还 + 没 + Động từ!"
          },
          {
            "id": "B",
            "text": "我都也还没吃。",
            "pinyin": "đặt 都 trước 也",
            "note": "Ngược thứ tự mượt"
          },
          {
            "id": "C",
            "text": "也我们都还没吃。",
            "pinyin": "đặt 也 trước chủ ngữ",
            "note": "SAI! Phó từ phải đứng SAU chủ ngữ!"
          },
          {
            "id": "D",
            "text": "我们没还吃都。",
            "pinyin": "loạn hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ chuỗi vàng bất biến: CẤM đặt 也, 都, 还 đứng đầu câu trước chủ ngữ (SAI: *也我喜欢 / *都他们去了)!"
      },
      {
        "id": "l032-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Ngoài nghĩa 'tất cả đều...', trong câu '都九点了，怎么还不起床？', chữ 都 mang sắc thái gì?",
        "promptZh": "Cấu trúc 都……了 nhấn mạnh 'Đã... rồi đấy!'",
        "promptPinyin": "dōu...le",
        "audioText": "Nhấn mạnh thời gian/mức độ ĐÃ ĐẾN MỨC QUÁ ĐÁNG/MUỘN RỒI ('Đã 9 giờ rồi mà sao vẫn chưa dậy!')",
        "options": [
          {
            "id": "A",
            "text": "Nhấn mạnh thời gian/mức độ ĐÃ ĐẾN MỨC QUÁ ĐÁNG/MUỘN RỒI ('Đã 9 giờ rồi mà sao vẫn chưa dậy!')",
            "pinyin": "đã... rồi (ngữ khí nhắc nhở)",
            "note": "Dùng cực nhiều trong HSK 3!"
          },
          {
            "id": "B",
            "text": "Tất cả mọi thứ đều 9 giờ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Bắt buộc dịch là thủ đô",
            "pinyin": "sai",
            "note": "Thủ đô đọc là dū trong 首都"
          },
          {
            "id": "D",
            "text": "Chưa tới 9 giờ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹ hay nói: '都十二点了，快睡觉吧!' (Đã 12 giờ rồi đấy, mau đi ngủ đi!) — chữ 都 đứng trước giờ/tuổi/giá tạo nhịp nhắc nhở rất sống động!"
      },
      {
        "id": "l032-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu sử dụng 除了...还... (nghĩa BỔ SUNG thêm):",
        "promptVi": "Ngoài việc biết nói tiếng Anh, cô ấy còn có thể đọc báo tiếng Trung nữa.",
        "promptZh": "除了会说英语以外，她还能读中文报纸。",
        "promptPinyin": "Chúle huì shuō Yīngyǔ yǐwài, tā hái néng dú Zhōngwén bàozhǐ.",
        "audioText": "除了会说英语以外，她还能读中文报纸。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "除了会说英语以外，",
            "pinyin": "Chúle huì shuō Yīngyǔ yǐwài,"
          },
          {
            "id": "c1",
            "zh": "她还能",
            "pinyin": "tā hái néng"
          },
          {
            "id": "c2",
            "zh": "读",
            "pinyin": "dú"
          },
          {
            "id": "c3",
            "zh": "中文报纸。",
            "pinyin": "Zhōngwén bàozhǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "她还能",
            "pinyin": "tā hái néng"
          },
          {
            "id": "c0",
            "zh": "除了会说英语以外，",
            "pinyin": "Chúle huì shuō Yīngyǔ yǐwài,"
          },
          {
            "id": "c2",
            "zh": "读",
            "pinyin": "dú"
          },
          {
            "id": "c3",
            "zh": "中文报纸。",
            "pinyin": "Zhōngwén bàozhǐ."
          }
        ],
        "explanation": "Chú ý chữ 还 giúp vế 2 cộng dồn thêm tài năng nữa ngoài tiếng Anh!"
      },
      {
        "id": "l032-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi vẫn chưa quyết định đi Thượng Hải hay Quảng Châu', chọn từ phù hợp nhất cho chỗ trống: '我___没决定去上海还是广州呢。'",
        "promptZh": "还 (hái) mang nghĩa 'vẫn còn/vẫn chưa'",
        "promptPinyin": "hái méi juédìng",
        "audioText": "还 (hái — 还没 = vẫn chưa)",
        "options": [
          {
            "id": "A",
            "text": "还 (hái — 还没 = vẫn chưa)",
            "pinyin": "还",
            "note": "Chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "再 (zài — không bao giờ nói *再没 như vậy cho 'vẫn chưa')",
            "pinyin": "再",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "都 (dōu — chỉ có 1 người nên sai)",
            "pinyin": "都",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "很 (hěn — không đứng trước 没)",
            "pinyin": "很",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cặp cố định ăn liền: 还没...呢 (vẫn chưa...), 还在...呢 (vẫn đang còn...)."
      }
    ]
  },
  {
    "id": "hsk30-lesson-033",
    "lessonNumber": 33,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 33: Phân Biệt Câu Hỏi Lựa Chọn '还是 (háishi)' vs Liên Từ Khẳng Định '或者 (huòzhě)'",
    "subtitle": "Quy tắc 10 giây phân biệt hai chữ 'HAY / HOẶC' khiến 50% học viên nhầm lẫn!",
    "grammarFormula": "还是 = câu HỎI lựa chọn (hoặc câu gián tiếp chưa biết: 不知道是A还是B)  |  或者 = câu TRẦN THUẬT lựa chọn (tùy chọn A hoặc B)",
    "keyTakeaway": "Mẹo nhanh: Cuối câu có dấu HỎI (?) dùng 还是; cuối câu là dấu CHẤM (.) dùng 或者 — TRỪ khi trước đó có 'Tôi không biết / Bạn chọn đi...' (dùng 还是)!",
    "focusWords": [
      {
        "zh": "还是",
        "pinyin": "háishi",
        "hanViet": "HOÀN THỊ",
        "meaning": "hay là (trong câu hỏi / mệnh đề nghi ngờ) / vẫn cứ"
      },
      {
        "zh": "或者",
        "pinyin": "huòzhě",
        "hanViet": "HOẶC GIẢ",
        "meaning": "hoặc là (trong câu kể khẳng định)"
      },
      {
        "zh": "选",
        "pinyin": "xuǎn",
        "hanViet": "TUYỂN",
        "meaning": "chọn lựa"
      },
      {
        "zh": "都可以",
        "pinyin": "dōu kěyǐ",
        "hanViet": "ĐÔ KHẢ DĨ",
        "meaning": "cái nào cũng được"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "我们坐地铁去博物馆，还是骑共享单车去？",
        "pinyin": "Wǒmen zuò dìtiě qù bówùguǎn, háishi qí gòngxiǎng dānchē qù?",
        "vi": "Chúng ta đi tàu điện ngầm đến bảo tàng, hay là đạp xe công cộng tới đó?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "今天坐地铁或者打车都可以，我不知道哪个更快，听你的吧！",
        "pinyin": "Jīntiān zuò dìtiě huòzhě dǎchē dōu kěyǐ, wǒ bù zhīdào nǎge gèng kuài, tīng nǐ de ba!",
        "vi": "Hôm nay đi tàu điện hoặc gọi taxi đều được, mình không biết cái nào nhanh hơn, nghe theo bạn đấy!"
      }
    ],
    "exercises": [
      {
        "id": "l033-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu nào dùng ĐÚNG từ lựa chọn ở thể HỎI và thể KỂ:",
        "promptZh": "你喝茶还是喝咖啡？",
        "promptPinyin": "Nǐ hē chá háishi hē kāfēi?",
        "audioText": "你喝茶还是喝咖啡？",
        "options": [
          {
            "id": "A",
            "text": "Hỏi dùng 还是 (你喝茶还是喝咖啡？); Kể dùng 或者 (我明天喝茶或者喝果汁。)",
            "pinyin": "Hỏi 还是 | Kể 或者",
            "note": "Chuẩn mực HSK 2–3!"
          },
          {
            "id": "B",
            "text": "Hỏi dùng 或者, kể dùng 还是",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai nghiêm trọng!"
          },
          {
            "id": "C",
            "text": "Dùng thay thế tự do cho nhau ở mọi câu",
            "pinyin": "tùy tiện",
            "note": "Sai! 90% bị trừ điểm ngữ pháp!"
          },
          {
            "id": "D",
            "text": "Phải thêm 吗 ở cuối 还是",
            "pinyin": "吗 cuối 还是",
            "note": "SAI! 还是 đã là câu hỏi, CẤM thêm 吗!"
          }
        ],
        "correctIndex": 0,
        "explanation": "LƯU Ý ĐẶC BIỆT: Đã dùng '...A 还是 B?' ở cuối CẤM thêm chữ 吗! (Không nói *你去还是不去吗?)"
      },
      {
        "id": "l033-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ ĐÚNG cho câu kể có động từ ngờ vực 'Tôi cũng không rõ anh ấy là người Bắc Kinh ___ người Thượng Hải nữa!':",
        "promptZh": "我也不清楚他是北京人___上海人。",
        "promptPinyin": "Wǒ yě bù qīngchu tā shì Běijīng rén ___ Shànghǎi rén.",
        "audioText": "还是 (vì chứa câu hỏi gián tiếp ẩn sau 'bù qīngchu')",
        "options": [
          {
            "id": "A",
            "text": "还是 (vì chứa câu hỏi gián tiếp ẩn sau 'bù qīngchu')",
            "pinyin": "还是",
            "note": "Bẫy đỉnh cao của HSK 3!"
          },
          {
            "id": "B",
            "text": "或者 (câu trần thuật chắc chắn)",
            "pinyin": "或者",
            "note": "Bị dính bẫy! Ở đây không phải 'hoặc', mà là 'không biết LÀ A HAY B'"
          },
          {
            "id": "C",
            "text": "但是",
            "pinyin": "但是",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "所以",
            "pinyin": "所以",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi đi sau các động từ chưa biết/hỏi: 不知道, 不清楚, 问, 没决定, 看一看 → dù cuối câu là dấu chấm vẫn BẮT BUỘC dùng 还是!"
      },
      {
        "id": "l033-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Ngoài nghĩa 'hay là', chữ '还是' đứng một mình trước động từ trong câu '外边太冷，我们还是在家看电影吧' nghĩa là gì?",
        "promptZh": "Nghĩa thứ 2 của 还是: NÊN / VẪN CỨ",
        "promptPinyin": "háishi khuyên bảo tốt nhất",
        "audioText": "'Tốt hơn hết / vẫn cứ nên...' (lựa chọn tối ưu sau khi cân nhắc!)",
        "options": [
          {
            "id": "A",
            "text": "'Tốt hơn hết / vẫn cứ nên...' (lựa chọn tối ưu sau khi cân nhắc!)",
            "pinyin": "tốt hơn hết vẫn nên...",
            "note": "Siêu tự nhiên trong giao tiếp!"
          },
          {
            "id": "B",
            "text": "Hoặc là hai nhà",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Đã từng ở nhà",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không muốn về nhà",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi bạn phân vân giữa đi chơi và ở nhà, chốt lại nói: '我看咱们还是明天去吧' (Mình thấy tốt nhất cứ để mai đi vậy) rất chuẩn bản xứ!"
      },
      {
        "id": "l033-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nêu gợi ý lựa chọn dùng 或者:",
        "promptVi": "Cuối tuần hoặc là mình đi leo núi, hoặc là đi chơi bóng bàn với đồng nghiệp.",
        "promptZh": "周末或者我去爬山，或者跟同事去打乒乓球。",
        "promptPinyin": "Zhōumò huòzhě wǒ qù páshān, huòzhě gēn tóngshì qù dǎ pīngpāngqiú.",
        "audioText": "周末或者我去爬山，或者跟同事去打乒乓球。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "周末或者我去爬山，",
            "pinyin": "Zhōumò huòzhě wǒ qù páshān,"
          },
          {
            "id": "c1",
            "zh": "或者",
            "pinyin": "huòzhě"
          },
          {
            "id": "c2",
            "zh": "跟同事去",
            "pinyin": "gēn tóngshì qù"
          },
          {
            "id": "c3",
            "zh": "打乒乓球。",
            "pinyin": "dǎ pīngpāngqiú."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "或者",
            "pinyin": "huòzhě"
          },
          {
            "id": "c0",
            "zh": "周末或者我去爬山，",
            "pinyin": "Zhōumò huòzhě wǒ qù páshān,"
          },
          {
            "id": "c3",
            "zh": "打乒乓球。",
            "pinyin": "dǎ pīngpāngqiú."
          },
          {
            "id": "c2",
            "zh": "跟同事去",
            "pinyin": "gēn tóngshì qù"
          }
        ],
        "explanation": "Có thể ghép cặp '或者 A，或者 B' giống 'Either A or B' trong tiếng Anh rất hay!"
      },
      {
        "id": "l033-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Chọn câu hỏi đáp ứng đúng nguyên tắc 'Không dùng 吗 trong câu 还是':",
        "promptZh": "Dịch 'Bạn thích mùa xuân hay mùa thu?'",
        "promptPinyin": "Nǐ xǐhuan chūntiān háishi qiūtiān?",
        "audioText": "你喜欢春天还是秋天？",
        "options": [
          {
            "id": "A",
            "text": "你喜欢春天还是秋天？",
            "pinyin": "Nǐ xǐhuan chūntiān háishi qiūtiān?",
            "note": "Chuẩn gọn 100%!"
          },
          {
            "id": "B",
            "text": "你喜欢春天或者秋天吗？",
            "pinyin": "nghe thành 'Bạn có thích (Xuân hoặc Thu) không? Có/Không'",
            "note": "Sai ý chọn 1 trong 2!"
          },
          {
            "id": "C",
            "text": "你喜欢春天还是秋天吗？",
            "pinyin": "sai thừa 吗",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "你秋天或者喜欢春天？",
            "pinyin": "loạn trật tự",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Lưu ý rất thú vị: Nếu ai đó hỏi '你喝茶或者咖啡吗？' là hỏi Có/Không về đồ uống chung (trả lời Có/Không), còn '喝茶还是咖啡？' mới bắt buộc chọn 1 món!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-034",
    "lessonNumber": 34,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 34: Nhóm Phó Từ Tức Thời '刚才 (gāngcái)' vs '刚 (gāng)' • '马上 (mǎshàng)' • '快要 (kuàiyào)'",
    "subtitle": "Nắm chắc từ loại để không đặt nhầm vị trí trước '以前' hoặc trước Chủ ngữ!",
    "grammarFormula": "刚才 (Danh từ thời gian: vừa nãy → đứng trước/sau S, gắn được 不/是/这)  |  刚 (Phó từ: vừa mới → CHỈ đứng trước Động từ!)",
    "keyTakeaway": "Mẹo 1 giây HSK 3.0: Thử đặt trước CHỦ NGỮ hoặc kẹp chữ 不 ngay sau nó: '刚才他来了 / 他刚才没来' (ĐÚNG) | '*刚他来了 / *他刚没来' (SAI CẢ HAI)!",
    "focusWords": [
      {
        "zh": "刚才",
        "pinyin": "gāngcái",
        "hanViet": "CƯƠNG TÀI",
        "meaning": "lúc vừa nãy (danh từ chỉ thời điểm rất gần)"
      },
      {
        "zh": "刚",
        "pinyin": "gāng",
        "hanViet": "CƯƠNG",
        "meaning": "vừa mới (phó từ nhấn thời gian cực ngắn vừa xong)"
      },
      {
        "zh": "马上 / 立刻",
        "pinyin": "mǎshàng / lìkè",
        "hanViet": "MÃ THƯỢNG / LẬP KHẮC",
        "meaning": "ngay lập tức (trong tương lai rất gần)"
      },
      {
        "zh": "快要……了",
        "pinyin": "kuàiyào...le",
        "hanViet": "KHOÁI YẾU...LIỄU",
        "meaning": "sắp sửa... rồi"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "刚才谁给你打电话了？我看你接完就高兴地笑起来了。",
        "pinyin": "Gāngcái shéi gěi nǐ dǎ diànhuà le? Wǒ kàn nǐ jiēwán jiù gāoxìng de xiào qǐlái le.",
        "vi": "Vừa nãy ai gọi điện cho bạn thế? Mình thấy bạn nghe xong là cười vui lên ngay."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是我姐姐！她刚下飞机，马上就要到我们学校门口了！",
        "pinyin": "Shì wǒ jiějie! Tā gāng xià fēijī, mǎshàng jiù yào dào wǒmen xuéxiào ménkǒu le!",
        "vi": "Là chị gái mình đấy! Chị ấy vừa xuống máy bay, sắp sửa tới cổng trường mình ngay rồi!"
      }
    ],
    "exercises": [
      {
        "id": "l034-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và phát hiện câu NÀO VIẾT ĐÚNG NGỮ PHÁP với cặp từ 刚 và 刚才:",
        "promptZh": "他刚来北京三天",
        "promptPinyin": "Tā gāng lái Běijīng sān tiān.",
        "audioText": "他刚来北京三天",
        "options": [
          {
            "id": "A",
            "text": "他刚来北京三天。(Dùng 刚 khi nêu khoảng thời gian 3 ngày phía sau — KHÔNG dùng 刚才 được!)",
            "pinyin": "刚 đi với số lượng thời gian ngắn như 3 ngày",
            "note": "Cực chuẩn HSK 3!"
          },
          {
            "id": "B",
            "text": "刚才他来北京三天了。",
            "pinyin": "刚才 chỉ cách vài phút chứ không chỉ 'mấy ngày trước'",
            "note": "Sai ngữ nghĩa!"
          },
          {
            "id": "C",
            "text": "刚我回家。",
            "pinyin": "đặt 刚 trước chủ ngữ 我",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "D",
            "text": "他刚才没来到，今天也不刚来。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Sự thật hay gặp ở HSK 3.0: 刚才 chỉ nghĩa 'vài phút trước đây'; còn 刚 có thể chỉ 'vài tháng/vài ngày mới trôi qua' (tùy cảm nhận mới mẻ của người nói: 我刚来中国一年)!"
      },
      {
        "id": "l034-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu dùng ĐÚNG cấu trúc báo hiệu sự việc SẮP SỬA XẢY RA '快要……了 / 要……了 / 就要……了':",
        "promptZh": "Đừng thêm thời gian cụ thể trước 快要!",
        "promptPinyin": "tương lai cận",
        "audioText": "下个月我姐姐就要毕业了！(Có mốc cụ thể 下个月 phải dùng 就要...了, bỏ chữ 快!)",
        "options": [
          {
            "id": "A",
            "text": "下个月我姐姐就要毕业了！(Có mốc cụ thể 下个月 phải dùng 就要...了, bỏ chữ 快!)",
            "pinyin": "Có thời gian cụ thể → 就要...了",
            "note": "Đỉnh cao ngữ pháp HSK 3!"
          },
          {
            "id": "B",
            "text": "下个月我姐姐快要毕业了。",
            "pinyin": "có 下个月 mà ghép với 快要",
            "note": "Bẫy hay sai nhất của 快要!"
          },
          {
            "id": "C",
            "text": "明天快要下雨。",
            "pinyin": "thiếu 了 cuối câu",
            "note": "Thiếu 了"
          },
          {
            "id": "D",
            "text": "刚才快要下雨了。",
            "pinyin": "mâu thuẫn quá khứ vs tương lai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "NHỚ KỸ BẪY NÀY: Đã có thời gian cụ thể (下周, 明天, 三点) thì dùng 就要...了, CẤM dùng 快要...了! Chỉ khi nói chung chung 'Sắp mưa rồi!' mới dùng 快要下雨了!"
      },
      {
        "id": "l034-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu muốn phủ định việc xảy ra lúc vừa nãy ('Vừa nãy tôi không nhìn thấy anh ta'), phải chọn từ nào?",
        "promptZh": "Phủ định + 刚 vs 刚才",
        "promptPinyin": "gāngcái méiyǒu",
        "audioText": "刚才我没看见他。(HOẶC 我刚才没看见他。)",
        "options": [
          {
            "id": "A",
            "text": "刚才我没看见他。(HOẶC 我刚才没看见他。)",
            "pinyin": "chỉ 刚才 đứng trước 没 được!",
            "note": "Chính xác 100%"
          },
          {
            "id": "B",
            "text": "我刚没看见他。",
            "pinyin": "cố đặt 刚 trước 没",
            "note": "SAI! Phải dùng 刚才 trước 没/不!"
          },
          {
            "id": "C",
            "text": "他没刚来。",
            "pinyin": "đặt sau 没",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "马上没来。",
            "pinyin": "nhầm 马上",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ câu kiểm tra nhanh 2 chữ này: Sau 刚才 có thể nói 刚才的事 (việc vừa nãy), 刚才没去 (vừa nãy không đi); chữ 刚 không bao giờ làm được vậy!"
      },
      {
        "id": "l034-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói hành động sắp diễn ra ngay bây giờ:",
        "promptVi": "Tàu sắp sửa khởi hành rồi, mọi người mau lên tàu đi!",
        "promptZh": "火车快要开了，大家快上车吧！",
        "promptPinyin": "Huǒchē kuàiyào kāi le, dàjiā kuài shàngchē ba!",
        "audioText": "火车快要开了，大家快上车吧！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "火车",
            "pinyin": "Huǒchē"
          },
          {
            "id": "c1",
            "zh": "快要开了，",
            "pinyin": "kuàiyào kāi le,"
          },
          {
            "id": "c2",
            "zh": "大家",
            "pinyin": "dàjiā"
          },
          {
            "id": "c3",
            "zh": "快上车吧！",
            "pinyin": "kuài shàngchē ba!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "大家",
            "pinyin": "dàjiā"
          },
          {
            "id": "c0",
            "zh": "火车",
            "pinyin": "Huǒchē"
          },
          {
            "id": "c1",
            "zh": "快要开了，",
            "pinyin": "kuàiyào kāi le,"
          },
          {
            "id": "c3",
            "zh": "快上车吧！",
            "pinyin": "kuài shàngchē ba!"
          }
        ],
        "explanation": "Cấu trúc nhấn gấp rút: [快要 / 马上就要] + Động từ + 了!"
      },
      {
        "id": "l034-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi đồng nghiệp hỏi 'Báo cáo xong chưa?' và bạn trả lời 'Tôi vừa mới làm xong ngay đây!', nói câu nào?",
        "promptZh": "Vừa hoàn tất tức thì",
        "promptPinyin": "gāng zuòwán",
        "audioText": "我刚做完！",
        "options": [
          {
            "id": "A",
            "text": "我刚做完！",
            "pinyin": "Wǒ gāng zuòwán!",
            "note": "Nhấn mạnh vừa xong cách đây tích tắc → 刚"
          },
          {
            "id": "B",
            "text": "我刚才做完了。",
            "pinyin": "quá khứ rời rạc hơn",
            "note": "Dùng 刚 làm lời đáp cực gọn và nhấn tính mới tức thì"
          },
          {
            "id": "C",
            "text": "我马上做完了。",
            "pinyin": "thành 'lát nữa mới xong'",
            "note": "Ngược thì!"
          },
          {
            "id": "D",
            "text": "我快要做完了。",
            "pinyin": "chưa xong hẳn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong câu trả lời gọn nhẹ nhấn việc mới xảy ra ngay: 我刚吃过 (Tôi vừa mới ăn rồi), 他刚走 (Anh ấy vừa mới đi khỏi)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-035",
    "lessonNumber": 35,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 35: Cấu Trúc Diễn Biến Tiệm Tiến '越来越 (yuèláiyuè)' & '越 A 越 B'",
    "subtitle": "Nói cực tự nhiên về sự thay đổi theo thời gian ('Càng ngày càng...', 'Càng ... lại càng ...')",
    "grammarFormula": "Chủ ngữ + 越来越 + Tính từ / Động từ tâm lý (喜欢/想)  |  Chủ ngữ + 越 + V1/Adj1 + 越 + V2/Adj2",
    "keyTakeaway": "QUAN TRỌNG: Sau 越来越 CẤM thêm 很/太/非常 (SAI: *越来越很好), và cuối câu thường đi kèm trợ từ 了 báo hiệu trạng thái thay đổi!",
    "focusWords": [
      {
        "zh": "越来越",
        "pinyin": "yuèláiyuè",
        "hanViet": "VIỆT LAI VIỆT",
        "meaning": "càng ngày càng (chỉ có 1 yếu tố tăng tiến theo thời gian)"
      },
      {
        "zh": "越……越……",
        "pinyin": "yuè...yuè...",
        "hanViet": "VIỆT...VIỆT...",
        "meaning": "càng... càng... (hai yếu tố kéo nhau tăng tiến)"
      },
      {
        "zh": "方便",
        "pinyin": "fāngbiàn",
        "hanViet": "PHƯƠNG TIỆN",
        "meaning": "tiện lợi"
      },
      {
        "zh": "流利",
        "pinyin": "liúlì",
        "hanViet": "LƯU LỢI",
        "meaning": "trôi chảy, lưu loát"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "现在在中国买东西越来越方便了，手机扫一下就能付款。",
        "pinyin": "Xiànzài zài Zhōngguó mǎi dōngxi yuèláiyuè fāngbiàn le, shǒujī sǎo yíxià jiù néng fùkuǎn.",
        "vi": "Hiện nay mua đồ ở Trung Quốc càng ngày càng tiện lợi rồi, điện thoại quét một cái là trả tiền được ngay."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对呀，而且你中文说得越多，发音就会越流利！",
        "pinyin": "Duì ya, érqiě nǐ Zhōngwén shuō de yuè duō, fāyīn jiù huì yuè liúlì!",
        "vi": "Đúng đấy, hơn nữa bạn nói tiếng Trung càng nhiều thì phát âm sẽ càng lưu loát!"
      }
    ],
    "exercises": [
      {
        "id": "l035-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và phát hiện lỗi sai kinh điển trong câu: '这里的空气越来越很新鲜了。'",
        "promptZh": "越来越 + Tính từ",
        "promptPinyin": "cấm thêm phó từ mức độ",
        "audioText": "越来越 + Tính từ",
        "options": [
          {
            "id": "A",
            "text": "Thừa chữ '很'! 越来越 bản thân đã mang nghĩa mức độ cao tăng dần nên cấm ghép với 很/非常/真!",
            "pinyin": "Bỏ chữ 很 đi → 越来越新鲜了",
            "note": "Chuẩn mực HSK 3.0!"
          },
          {
            "id": "B",
            "text": "Thiếu chữ 比",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Sai trật tự 空气",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chữ 了 bị thừa",
            "pinyin": "sai",
            "note": "Có 了 giúp câu hoàn chỉnh hơn"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đừng bao giờ ghép bất kỳ 'rất/quá' (很, 非常, 太, 比较) sau 越来越 hoặc trong 越...越... nhé!"
      },
      {
        "id": "l035-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu dùng ĐÚNG cấu trúc tương quan 2 vế '越 A 越 B' (Càng A thì lại càng B):",
        "promptZh": "S1 + 越 + Adj/V1，(S2) + 越 + Adj/V2",
        "promptPinyin": "yuè...yuè...",
        "audioText": "雨越下越大。(Trời càng mưa lại càng to)",
        "options": [
          {
            "id": "A",
            "text": "雨越下越大。(Trời càng mưa lại càng to)",
            "pinyin": "S + 越 + V + 越 + Adj",
            "note": "Mẫu câu ngắn kinh điển HSK 3!"
          },
          {
            "id": "B",
            "text": "越来越雨大了。",
            "pinyin": "lẫn 越来越 và danh từ",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "越雨越下大。",
            "pinyin": "đặt danh từ ngay sau 越",
            "note": "CẤM đặt danh từ trực tiếp sau 越!"
          },
          {
            "id": "D",
            "text": "越下越大很。",
            "pinyin": "thêm 很 ở cuối",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 越 đứng TRƯỚC ĐỘNG TỪ HOẶC TÍNH TỪ (越走越快, 越看越喜欢, 越学越有兴趣), KHÔNG đứng trực tiếp trước danh từ như *越钱越多!"
      },
      {
        "id": "l035-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu có 2 chủ ngữ khác nhau (ví dụ: Cô ấy càng nói, tôi càng không hiểu), hai chữ 越 đặt ở đâu?",
        "promptZh": "2 chủ ngữ trong 越...越...",
        "promptPinyin": "S1 越 V1, S2 越...",
        "audioText": "她越说，我越听不懂。(Đặt SAU từng chủ ngữ tương ứng!)",
        "options": [
          {
            "id": "A",
            "text": "她越说，我越听不懂。(Đặt SAU từng chủ ngữ tương ứng!)",
            "pinyin": "S1 + 越 + V1，S2 + 越 + V2",
            "note": "Cực chuẩn ngữ pháp!"
          },
          {
            "id": "B",
            "text": "越她说，越我听不懂。",
            "pinyin": "đưa 越 ra trước chủ ngữ",
            "note": "SAI TRẬT TỰ!"
          },
          {
            "id": "C",
            "text": "她越越说我听不懂。",
            "pinyin": "gộp chung",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "越来越她说了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chính xác tuyệt đối: Giống như mọi phó từ khác, 越 luôn đứng SAU chủ ngữ và NGAY TRƯỚC vị ngữ của từng vế!"
      },
      {
        "id": "l035-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chứa 越来越 với động từ tâm lý (thích, nhớ, hứng thú):",
        "promptVi": "Cậu ấy càng ngày càng thích văn hóa và ẩm thực Trung Quốc rồi.",
        "promptZh": "他越来越喜欢中国文化和美食了。",
        "promptPinyin": "Tā yuèláiyuè xǐhuan Zhōngguó wénhuà hé měishí le.",
        "audioText": "他越来越喜欢中国文化和美食了。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "他",
            "pinyin": "Tā"
          },
          {
            "id": "c1",
            "zh": "越来越",
            "pinyin": "yuèláiyuè"
          },
          {
            "id": "c2",
            "zh": "喜欢",
            "pinyin": "xǐhuan"
          },
          {
            "id": "c3",
            "zh": "中国文化和美食了。",
            "pinyin": "Zhōngguó wénhuà hé měishí le."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "喜欢",
            "pinyin": "xǐhuan"
          },
          {
            "id": "c1",
            "zh": "越来越",
            "pinyin": "yuèláiyuè"
          },
          {
            "id": "c0",
            "zh": "他",
            "pinyin": "Tā"
          },
          {
            "id": "c3",
            "zh": "中国文化和美食了。",
            "pinyin": "Zhōngguó wénhuà hé měishí le."
          }
        ],
        "explanation": "Ngoài tính từ (冷, 好, 快), 越来越 đi được với nhóm động từ tâm lý: 喜欢, 关心, 相信, 了解, 担心!"
      },
      {
        "id": "l035-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Mùa đông tới rồi, thời tiết càng ngày càng lạnh', chọn câu chuẩn 100%:",
        "promptZh": "Diễn tả biến đổi tự nhiên",
        "promptPinyin": "tiānqì yuèláiyuè lěng le",
        "audioText": "冬天到了，天气越来越冷了。",
        "options": [
          {
            "id": "A",
            "text": "冬天到了，天气越来越冷了。",
            "pinyin": "Dōngtiān dào le, tiānqì yuèláiyuè lěng le.",
            "note": "Đúng chuẩn không tì vết!"
          },
          {
            "id": "B",
            "text": "天气越冷越好了。",
            "pinyin": "sai nghĩa 'càng lạnh càng tốt'",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "越来越天气很冷。",
            "pinyin": "sai vị trí chủ ngữ + 很",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "天气越来越最冷。",
            "pinyin": "dùng 最 sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt 越来越 sau 天气 và thêm 了 báo hiệu trạng thái thay đổi rõ nét theo mùa."
      }
    ]
  },
  {
    "id": "hsk30-lesson-036",
    "lessonNumber": 36,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 36: Ngữ Khí Thúc Giục & Phỏng Đoán '吧 (ba)' • '呢 (ne)' • '了 (la)' • '啊 (a)'",
    "subtitle": "Nói tiếng Trung mượt như phim hiện đại nhờ 4 tiểu từ cuối câu",
    "grammarFormula": "吧 = rủ rê / gợi ý / đoán nhẹ (~nhỉ, ~nhé, ~đi)  |  呢 = hỏi ngược / nhấn mạnh đang diễn ra / đâu rồi?  |  啊 = cảm thán / nhắc nhẹ",
    "keyTakeaway": "Phân biệt 2 câu đều kết thúc bằng 吧: '我们走吧！' (Mình đi THÔI! - rủ rê) vs '你是留学生吧？' (Bạn CHẮC LÀ du học sinh NHỈ? - phỏng đoán khoảng 70%)!",
    "focusWords": [
      {
        "zh": "……吧",
        "pinyin": "...ba",
        "hanViet": "BA",
        "meaning": "nhé / đi / chắc là... nhỉ"
      },
      {
        "zh": "……呢",
        "pinyin": "...ne",
        "hanViet": "NI",
        "meaning": "đâu nhỉ (Hỏi vị trí: 我的手机呢?) / đang đấy / còn... thì sao"
      },
      {
        "zh": "干嘛 / 为什么",
        "pinyin": "gànmá / wèishénme",
        "hanViet": "CAN MA / VỊ THẬP MA",
        "meaning": "làm gì thế / tại sao"
      },
      {
        "zh": "差不多",
        "pinyin": "chàbuduō",
        "hanViet": "SOÁI BẤT ĐA",
        "meaning": "xấp xỉ, gần như nhau, tạm ổn"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "明天是周末，咱们去动物园看大熊猫吧！",
        "pinyin": "Míngtiān shì zhōumò, zánmen qù dòngwùyuán kàn dà xióngmāo ba!",
        "vi": "Mai là cuối tuần, chúng mình đi sở thú xem gấu trúc đi!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好啊！不过小王呢？他昨天说也想一起去吧？",
        "pinyin": "Hǎo a! Búguò Xiǎo Wáng ne? Tā zuótiān shuō yě xiǎng yìqǐ qù ba?",
        "vi": "Hay quá! Nhưng Tiểu Vương đâu rồi nhỉ? Hôm qua cậu ấy bảo cũng muốn đi cùng mà phải không?"
      }
    ],
    "exercises": [
      {
        "id": "l036-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu ngắn gọn không cần động từ '我的护照呢？' và đoán chính xác ý người hỏi:",
        "promptZh": "我的护照呢？",
        "promptPinyin": "Wǒ de hùzhào ne?",
        "audioText": "我的护照呢？",
        "options": [
          {
            "id": "A",
            "text": "Hỏi dồn tìm vị trí: 'Hộ chiếu của tôi ĐÂU RỒI NHỈ?' (bằng với 我的护照在哪儿?)",
            "pinyin": "hỏi vị trí ở đâu rồi?",
            "note": "Rất hay dùng thực tế!"
          },
          {
            "id": "B",
            "text": "Đây là hộ chiếu của tôi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Của tôi giống hệt của bạn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không liên quan hộ chiếu",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức hỏi tìm đồ/tìm người nhanh nhất khẩu ngữ 3.0: [Danh từ / Tên người] + 呢？ (妈妈呢？ = Mẹ đâu rồi? 钥匙呢？ = Chìa khóa đâu rồi?)!"
      },
      {
        "id": "l036-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn trợ từ ngữ khí phù hợp vào câu đoán: 'Ngoài trời không thấy mặt trời nữa, bạn mặc thêm áo đi, chắc là ___ sắp mưa rồi!'",
        "promptZh": "Phỏng đoán + khuyên bảo dùng 吧",
        "promptPinyin": "xiàyǔ ba / shì...ba",
        "audioText": "吧 (你快穿好大衣，恐怕要下雨了吧？)",
        "options": [
          {
            "id": "A",
            "text": "吧 (你快穿好大衣，恐怕要下雨了吧？)",
            "pinyin": "吧",
            "note": "Vừa khuyên nhẹ vừa phỏng đoán rất tự nhiên!"
          },
          {
            "id": "B",
            "text": "吗 (câu hỏi hoàn toàn chưa biết 50/50)",
            "pinyin": "吗",
            "note": "Ở đây có dấu hiệu phỏng đoán nên dùng 吧 tự nhiên hơn"
          },
          {
            "id": "C",
            "text": "着",
            "pinyin": "着",
            "note": "Sai trợ từ động thái"
          },
          {
            "id": "D",
            "text": "的",
            "pinyin": "的",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp, nếu bạn ĐÃ có 70–80% cơ sở suy đoán rồi chỉ muốn xác nhận lại cho chắc (VD: 'Bạn là người VN nhỉ?'), dùng 吧 hay và lịch sự hơn 吗!"
      },
      {
        "id": "l036-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi người A hỏi '你好吗？我很好，___?' (Hỏi ngược lại 'Còn bạn thì sao?'), cấu trúc hỏi tắt là gì?",
        "promptZh": "Hỏi hồi đáp bằng 呢",
        "promptPinyin": "Nǐ ne?",
        "audioText": "你呢？(Còn bạn thì sao?)",
        "options": [
          {
            "id": "A",
            "text": "你呢？(Còn bạn thì sao?)",
            "pinyin": "Nǐ ne?",
            "note": "Đỉnh cao tự nhiên chỉ 2 chữ!"
          },
          {
            "id": "B",
            "text": "你的吗？",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "你呢吗？",
            "pinyin": "thừa 吗",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "你吧？",
            "pinyin": "thành 'Chắc là bạn nhỉ'",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự: 我喜欢喝茶，你呢？ / 北京冬天很冷，河内呢？ (Hà Nội thì sao?)!"
      },
      {
        "id": "l036-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu rủ rê đồng ý nhiệt tình:",
        "promptVi": "Tôi cũng thấy hay đấy, chúng ta ngồi tàu điện ngầm đi nhé!",
        "promptZh": "我也觉得不错，我们坐地铁去吧！",
        "promptPinyin": "Wǒ yě juéde búcuò, wǒmen zuò dìtiě qù ba!",
        "audioText": "我也觉得不错，我们坐地铁去吧！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "我也觉得不错，",
            "pinyin": "Wǒ yě juéde búcuò,"
          },
          {
            "id": "c1",
            "zh": "我们",
            "pinyin": "wǒmen"
          },
          {
            "id": "c2",
            "zh": "坐地铁",
            "pinyin": "zuò dìtiě"
          },
          {
            "id": "c3",
            "zh": "去吧！",
            "pinyin": "qù ba!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "我们",
            "pinyin": "wǒmen"
          },
          {
            "id": "c3",
            "zh": "去吧！",
            "pinyin": "qù ba!"
          },
          {
            "id": "c0",
            "zh": "我也觉得不错，",
            "pinyin": "Wǒ yě juéde búcuò,"
          },
          {
            "id": "c2",
            "zh": "坐地铁",
            "pinyin": "zuò dìtiě"
          }
        ],
        "explanation": "Cụm 不错 (búcuò = không tồi / rất hay) + 吧 tạo giọng điệu tán thành nhiệt tình."
      },
      {
        "id": "l036-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Trong từ khẩu ngữ hay gặp '差不多 (chàbuduō)', sắc thái nào sau đây là CHUẨN XÁC NHẤT?",
        "promptZh": "Nghĩa đa dạng của 差不多",
        "promptPinyin": "xấp xỉ / gần giống / tạm ổn",
        "audioText": "Khoảng chừng/gần bằng (như 我来中国差不多两年了 = khoảng gần 2 năm)",
        "options": [
          {
            "id": "A",
            "text": "Khoảng chừng/gần bằng (như 我来中国差不多两年了 = khoảng gần 2 năm)",
            "pinyin": "xấp xỉ / gần như",
            "note": "Rất quan trọng HSK 3!"
          },
          {
            "id": "B",
            "text": "Sai khác nhau hoàn toàn",
            "pinyin": "sai",
            "note": "Chữ 差 bù 多 = khác biệt KHÔNG nhiều → gần như giống nhau!"
          },
          {
            "id": "C",
            "text": "Rất kém cỏi",
            "pinyin": "sai",
            "note": "Là 很差"
          },
          {
            "id": "D",
            "text": "Không thể nào",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "差 (khác/thiếu) + 不多 (không nhiều) = chênh nhau chẳng đáng kể → 'gần như nhau, khoảng chừng, tạm ổn'!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-037",
    "lessonNumber": 37,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 37: Đi Mua Sắm & Mặc Cả (这件怎么样 • 便宜一点儿 • 试一试)",
    "subtitle": "Giao tiếp trôi chảy tại cửa hàng quần áo, chợ và trung tâm thương mại Trung Quốc",
    "grammarFormula": "可以试试吗？ (Thử được không?)  |  有点儿大 (Hơi to mất rồi)  |  太贵了，便宜一点儿吧！(Đắt quá, bớt chút đi!)",
    "keyTakeaway": "CHÚ Ý CẶP ĐỐI LẬP HSK 3.0: 有点儿 + Tính từ (chế/phàn nàn: 有点儿贵 = hơi đắt!) vs Tính từ + 一点儿 (yêu cầu/nhờ vả: 便宜一点儿 = rẻ hơn chút đi)!",
    "focusWords": [
      {
        "zh": "试试",
        "pinyin": "shìshi",
        "hanViet": "THÍ THÍ",
        "meaning": "mặc thử / thử xem (试一下)"
      },
      {
        "zh": "有点儿",
        "pinyin": "yǒudiǎnr",
        "hanViet": "HỮU ĐIỂM NHI",
        "meaning": "hơi... (phàn nàn nhẹ đặt TRƯỚC tính từ)"
      },
      {
        "zh": "合适",
        "pinyin": "héshì",
        "hanViet": "HỢP THÍCH",
        "meaning": "vừa vặn, phù hợp"
      },
      {
        "zh": "一共",
        "pinyin": "yígòng",
        "hanViet": "NHẤT CỘNG",
        "meaning": "tổng cộng"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你好！请问这件蓝色的羽绒服我可以试一试吗？",
        "pinyin": "Nǐ hǎo! Qǐngwèn zhè jiàn lánsè de yǔróngfú wǒ kěyǐ shì yi shì ma?",
        "vi": "Chào chị! Cho em hỏi chiếc áo phao xanh dương này em mặc thử một lát được không ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "当然可以！如果不合适或者有点儿大，我给你拿小一号的。",
        "pinyin": "Dāngrán kěyǐ! Rúguǒ bù héshì huòzhě yǒudiǎnr dà, wǒ gěi nǐ ná xiǎo yí hào de.",
        "vi": "Đương nhiên được chứ! Nếu không vừa hoặc hơi rộng, anh lấy cho em size nhỏ hơn một cỡ nhé."
      }
    ],
    "exercises": [
      {
        "id": "l037-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe hai câu: '有点儿贵' và '便宜一点儿' — đâu là cấu trúc DÙNG ĐỂ CHÊ vs YÊU CẦU?",
        "promptZh": "有点儿 + Adj vs Adj + 一点儿",
        "promptPinyin": "phân biệt HSK 3 kinh điển",
        "audioText": "有点儿 + Adj vs Adj + 一点儿",
        "options": [
          {
            "id": "A",
            "text": "有点儿 đứng TRƯỚC tính từ để chê không hài lòng; 一点儿 đứng SAU tính từ để đề nghị/so sánh!",
            "pinyin": "有点儿 + Adj (chê) vs Adj + 一点儿 (đề nghị)",
            "note": "Ăn chắc điểm HSK 3!"
          },
          {
            "id": "B",
            "text": "Hai cụm đặt chỗ nào cũng được",
            "pinyin": "sai",
            "note": "CẤM nói *贵一点儿 với nghĩa 'hơi đắt', hoặc *有点儿便宜 bảo người bán giảm giá!"
          },
          {
            "id": "C",
            "text": "Cả hai đều là danh từ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Dùng để đếm tiền",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt sai vị trí khiến người bán hiểu nhầm hoàn toàn! Hãy tập: '这双鞋有点儿小，能换大一点儿的吗？' (Đôi giày này hơi chật, đổi đôi rộng hơn chút được không?)."
      },
      {
        "id": "l037-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ hợp lý điền vào: '一件衬衫两百块，一条裤子三百块，___五百块钱。'",
        "promptZh": "Tổng cộng số tiền",
        "promptPinyin": "yígòng vs yìqǐ",
        "audioText": "一共 (yígòng - tổng cộng cộng lại số lượng/tiền bạc)",
        "options": [
          {
            "id": "A",
            "text": "一共 (yígòng - tổng cộng cộng lại số lượng/tiền bạc)",
            "pinyin": "一共",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "一起 (yìqǐ - cùng nhau làm gì)",
            "pinyin": "一起",
            "note": "Bẫy hay nhầm giữa 一共 và 一起!"
          },
          {
            "id": "C",
            "text": "一样 (yíyàng - giống nhau)",
            "pinyin": "一样",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一般 (yìbān - bình thường)",
            "pinyin": "一般",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cộng hóa đơn tiền/số lượng dùng 一共 (tổng cộng); rủ người cùng hành động dùng 一起 (cùng nhau)!"
      },
      {
        "id": "l037-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '试一试 (shì yi shì)', người bán hàng đôi khi nói nhanh thành '试一试' hay '试试' — tác dụng của chèn '一' giữa 2 động từ lặp là gì?",
        "promptZh": "Lặp động từ: AA / A一A / A了A",
        "promptPinyin": "shì yi shì",
        "audioText": "Cùng nghĩa với 试试 (làm thử chút cho nhẹ nhàng, thời gian ngắn), mang thanh nhẹ chữ '一'!",
        "options": [
          {
            "id": "A",
            "text": "Cùng nghĩa với 试试 (làm thử chút cho nhẹ nhàng, thời gian ngắn), mang thanh nhẹ chữ '一'!",
            "pinyin": "A一A = AA (nhẹ nhàng, thử xem)",
            "note": "Rất tự nhiên"
          },
          {
            "id": "B",
            "text": "Bắt buộc chỉ được thử duy nhất 1 cái áo",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Thành quá khứ",
            "pinyin": "sai",
            "note": "Quá khứ là 试了一试 / 试了试"
          },
          {
            "id": "D",
            "text": "Phủ định không cho thử",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Động từ lặp thanh nhẹ làm câu nhờ vả nghe rất thân thiện: 看看 / 看一看, 听听 / 听一听, 想想 / 想一想!"
      },
      {
        "id": "l037-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu yêu cầu tại quầy thu ngân bằng cấu trúc chuẩn:",
        "promptVi": "Xin hỏi tổng cộng bao nhiêu tiền, tôi có thể dùng Alipay thanh toán không?",
        "promptZh": "请问一共多少钱，我可以用支付宝付款吗？",
        "promptPinyin": "Qǐngwèn yígòng duōshao qián, wǒ kěyǐ yòng Zhīfùbǎo fùkuǎn ma?",
        "audioText": "请问一共多少钱，我可以用支付宝付款吗？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请问一共多少钱，",
            "pinyin": "Qǐngwèn yígòng duōshao qián,"
          },
          {
            "id": "c1",
            "zh": "我可以",
            "pinyin": "wǒ kěyǐ"
          },
          {
            "id": "c2",
            "zh": "用支付宝",
            "pinyin": "yòng Zhīfùbǎo"
          },
          {
            "id": "c3",
            "zh": "付款吗？",
            "pinyin": "fùkuǎn ma?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "付款吗？",
            "pinyin": "fùkuǎn ma?"
          },
          {
            "id": "c0",
            "zh": "请问一共多少钱，",
            "pinyin": "Qǐngwèn yígòng duōshao qián,"
          },
          {
            "id": "c2",
            "zh": "用支付宝",
            "pinyin": "yòng Zhīfùbǎo"
          },
          {
            "id": "c1",
            "zh": "我可以",
            "pinyin": "wǒ kěyǐ"
          }
        ],
        "explanation": "Cập nhật đời sống 3.0 thực tế: 用微信 (dùng WeChat) / 用支付宝 (dùng Alipay) / 扫码 (quét mã QR)!"
      },
      {
        "id": "l037-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn mặc cả 'Rẻ hơn một chút đi, tôi mua liền hai chiếc!', nói câu nào vừa lịch sự vừa đúng chất bản xứ?",
        "promptZh": "Mặc cả khéo léo 3.0",
        "promptPinyin": "piányi yìdiǎnr ba",
        "audioText": "老板，能便宜一点儿吗？我一起买两件！",
        "options": [
          {
            "id": "A",
            "text": "老板，能便宜一点儿吗？我一起买两件！",
            "pinyin": "Lǎobǎn, néng piányi yìdiǎnr ma? Wǒ yìqǐ mǎi liǎng jiàn!",
            "note": "Chuẩn vừa dễ thương vừa có trọng lượng!"
          },
          {
            "id": "B",
            "text": "老板，有点儿便宜！",
            "pinyin": "sai ngữ pháp",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "老板，不贵了买！",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "老板，太多钱！",
            "pinyin": "nghe thô & sai cách nói đắt",
            "note": "Dùng 太贵了"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cách gọi thân mật chủ quán/tiểu thương ở Trung Quốc là 老板 (lǎobǎn - ông/bà chủ) hoặc 服务员 (phục vụ) trong nhà hàng!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-038",
    "lessonNumber": 38,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 38: Hỏi Đường & Phương Tiện Giao Thông Công Cộng (往…拐 • 坐几路车)",
    "subtitle": "Thành thạo chỉ đường 4 hướng Đông Tây Nam Bắc & bắt tàu điện/xe buýt chuẩn 3.0",
    "grammarFormula": "一直往前走 (Đi thẳng về phía trước)  |  到十字路口往左/右拐 (Tới ngã tư rẽ trái/phải)  |  坐地铁几号线 / 坐几路车",
    "keyTakeaway": "Từ giới thiệu hướng di chuyển CHUẨN NHẤT trong HSK 3.0 là chữ '往 (wǎng - hướng về)' đi kèm 拐 (rẽ) hoặc 走 (đi): 往东走, 往左拐!",
    "focusWords": [
      {
        "zh": "往……拐",
        "pinyin": "wǎng...guǎi",
        "hanViet": "VÃNG...QUẢI",
        "meaning": "rẽ về phía... (左拐 rẽ trái / 右拐 rẽ phải)"
      },
      {
        "zh": "一直走",
        "pinyin": "yìzhí zǒu",
        "hanViet": "NHẤT TRỰC TẨU",
        "meaning": "cứ đi thẳng"
      },
      {
        "zh": "过马路",
        "pinyin": "guò mǎlù",
        "hanViet": "QUÁ MÃ LỘ",
        "meaning": "băng qua đường"
      },
      {
        "zh": "换乘",
        "pinyin": "huànchéng",
        "hanViet": "HOÁN THỪA",
        "meaning": "chuyển tuyến (tàu điện/xe buýt)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请问，去天安门广场坐地铁几号线？需要换乘吗？",
        "pinyin": "Qǐngwèn, qù Tiān'ānmén Guǎngchǎng zuò dìtiě jǐ hào xiàn? Xūyào huànchéng ma?",
        "vi": "Xin hỏi, đi Quảng trường Thiên An Môn đi tàu điện tuyến số mấy ạ? Có cần chuyển tuyến không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "你先坐二号线，到建国门站再换乘一号线就到了，下车往南走五分钟！",
        "pinyin": "Nǐ xiān zuò èr hào xiàn, dào Jiànguómén zhàn zài huànchéng yī hào xiàn jiù dào le, xiàchē wǎng nán zǒu wǔ fēnzhōng!",
        "vi": "Bạn đi tuyến số 2 trước, tới ga Kiến Quốc Môn rồi chuyển sang tuyến số 1 là đến, xuống tàu đi bộ về hướng nam năm phút!"
      }
    ],
    "exercises": [
      {
        "id": "l038-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe chỉ đường và xác định hành động ở ngã tư: '看到红绿灯以后往右拐'",
        "promptZh": "往右拐",
        "promptPinyin": "wǎng yòu guǎi",
        "audioText": "往右拐",
        "options": [
          {
            "id": "A",
            "text": "Nhìn thấy đèn xanh đèn đỏ rồi RẼ PHẢI",
            "pinyin": "rẽ phải ở đèn giao thông",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "Rẽ trái",
            "pinyin": "往左拐",
            "note": "Sai bên"
          },
          {
            "id": "C",
            "text": "Quay đầu đi ngược lại",
            "pinyin": "往回走",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đi thẳng băng qua",
            "pinyin": "一直走",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo ghi nhớ 4 từ biển báo giao thông: 红绿灯 (đèn giao thông), 十字路口 (ngã tư), 斑马线 (vạch kẻ sang đường), 入口/出口 (lối vào/lối ra)!"
      },
      {
        "id": "l038-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng giới từ chỉ hướng trước động từ đi lại: 'Từ cổng trường ___ trước đi 200 mét, rồi ___ trái rẽ là thấy ngân hàng.'",
        "promptZh": "往 + Phương hướng + V",
        "promptPinyin": "wǎng",
        "audioText": "往 / 往 (往前走 • 往左拐)",
        "options": [
          {
            "id": "A",
            "text": "往 / 往 (往前走 • 往左拐)",
            "pinyin": "往 / 往",
            "note": "Chuẩn mực giao thông 100%!"
          },
          {
            "id": "B",
            "text": "在 / 把",
            "pinyin": "sai chức năng",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "了 / 过",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "跟 / 比",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp thực tế cũng có thể gặp chữ 向 (xiàng) dùng thay 往 khi hướng mặt/tiến về phía ai hoặc phương hướng (向前走)!"
      },
      {
        "id": "l038-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '坐 10 路公共汽车' và '坐地铁 1 号线', tại sao xe buýt dùng 路 (lù) còn tàu điện ngầm dùng 号线 (hào xiàn)?",
        "promptZh": "Phân biệt gọi số tuyến xe buýt vs metro",
        "promptPinyin": "几路车 vs 几号线",
        "audioText": "Xe buýt đánh số Tuyến đường mặt đất (10路车); Tàu điện ngầm đánh số Đường ray/Line (1号线)",
        "options": [
          {
            "id": "A",
            "text": "Xe buýt đánh số Tuyến đường mặt đất (10路车); Tàu điện ngầm đánh số Đường ray/Line (1号线)",
            "pinyin": "Xe buýt = 路 | Tàu điện = 号线",
            "note": "Kiến thức du lịch TQ cực thiết thực!"
          },
          {
            "id": "B",
            "text": "Hai cái đổi cho nhau hết được",
            "pinyin": "sai",
            "note": "Ở TQ không ai nói 1号车 cho metro"
          },
          {
            "id": "C",
            "text": "Đều dùng 个",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Tàu điện gọi là 艘",
            "pinyin": "đó là tàu thủy",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài ra nhớ: 下车 (xuống xe), 上车 (lên xe), 堵车 (tắc đường), 迷路 (lạc đường) đều là từ vàng HSK 2–3!"
      },
      {
        "id": "l038-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi khoảng cách và cách rẽ khi đi bộ:",
        "promptVi": "Đi bộ qua đường cái rồi đi thẳng về phía trước ba trăm mét.",
        "promptZh": "过了马路以后，一直往前走三百米。",
        "promptPinyin": "Guò le mǎlù yǐhòu, yìzhí wǎng qián zǒu sānbǎi mǐ.",
        "audioText": "过了马路以后，一直往前走三百米。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "过了马路以后，",
            "pinyin": "Guò le mǎlù yǐhòu,"
          },
          {
            "id": "c1",
            "zh": "一直",
            "pinyin": "yìzhí"
          },
          {
            "id": "c2",
            "zh": "往前走",
            "pinyin": "wǎng qián zǒu"
          },
          {
            "id": "c3",
            "zh": "三百米。",
            "pinyin": "sānbǎi mǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "往前走",
            "pinyin": "wǎng qián zǒu"
          },
          {
            "id": "c3",
            "zh": "三百米。",
            "pinyin": "sānbǎi mǐ."
          },
          {
            "id": "c1",
            "zh": "一直",
            "pinyin": "yìzhí"
          },
          {
            "id": "c0",
            "zh": "过了马路以后，",
            "pinyin": "Guò le mǎlù yǐhòu,"
          }
        ],
        "explanation": "Dùng 过了...以后 nhấn 'sau khi băng qua đường rồi' rất rành mạch cho người đang dò bản đồ."
      },
      {
        "id": "l038-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi đi du lịch Bắc Kinh hay Thượng Hải mà bạn bị LẠC ĐƯỜNG (迷路) hoặc ngồi NHẦM TRẠM (坐错站), câu cầu cứu nào tự nhiên nhất?",
        "promptZh": "Xử lý sự cố giao thông HSK 3.0",
        "promptPinyin": "mílù / zuòguò zhàn",
        "audioText": "你好，我好像坐过站了，去博物馆应该怎么坐回来？",
        "options": [
          {
            "id": "A",
            "text": "你好，我好像坐过站了，去博物馆应该怎么坐回来？",
            "pinyin": "Nǐ hǎo, wǒ hǎoxiàng zuòguò zhàn le...",
            "note": "Tự nhiên & chính xác từng chữ!"
          },
          {
            "id": "B",
            "text": "你好，我是路错了站。",
            "pinyin": "sai ngữ pháp hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我的车跑错了我。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我不要路。",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "坐过站了 (ngồi lố mất trạm rồi!), 坐反方向了 (đi ngược hướng mất rồi!) là hai câu cứu cánh siêu hay khi đi metro!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-039",
    "lessonNumber": 39,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 39: Gọi Món Ẩm Thực & Dị Ứng Đồ Ăn (点菜 • 菜单 • 别放香菜 • 买单)",
    "subtitle": "Tự tin bước vào quán ăn Trung Hoa: gọi món đặc sản, dặn ít cay & thanh toán",
    "grammarFormula": "服务员，点菜 / 看一下菜单  |  不要放…… / 少放点儿辣 (Đừng cho... / Cho ít cay thôi)  |  买单 / 结账 (Thanh toán!)",
    "keyTakeaway": "Ở Trung Quốc không nói '*给我钱账' khi tính tiền, câu thần chú chuẩn nhất là '服务员，买单！(mǎidān)' hoặc '扫码点餐' (quét mã trên bàn gọi món)!",
    "focusWords": [
      {
        "zh": "菜单",
        "pinyin": "càidān",
        "hanViet": "THÁI ĐƠN",
        "meaning": "thực đơn"
      },
      {
        "zh": "辣 / 甜 / 咸",
        "pinyin": "là / tián / xián",
        "hanViet": "LẠT / ĐIỀM / HÀM",
        "meaning": "cay / ngọt / mặn"
      },
      {
        "zh": "打包",
        "pinyin": "dǎbāo",
        "hanViet": "ĐẢ BAO",
        "meaning": "gói mang về"
      },
      {
        "zh": "买单 / 结账",
        "pinyin": "mǎidān / jiézhàng",
        "hanViet": "MÃI ĐƠN / KẾT TRƯỚNG",
        "meaning": "thanh toán tính tiền"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "服务员，请帮我们点菜！我们要一份宫保鸡丁和一碗番茄鸡蛋汤。",
        "pinyin": "Fúwùyuán, qǐng bāng wǒmen diǎncài! Wǒmen yào yí fèn Gōngbǎo Jīdīng hé yì wǎn Fānqié Jīdàn Tāng.",
        "vi": "Phục vụ ơi, giúp chúng tôi gọi món với! Chúng tôi lấy một phần Gà Kung Pao và một bát canh cà chua trứng."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好的，请问要微辣还是不放辣？菜马上就上！",
        "pinyin": "Hǎo de, qǐngwèn yào wēilà háishi bú fàng là? Cài mǎshàng jiù shàng!",
        "vi": "Vâng ạ, xin hỏi anh chị dùng cay nhẹ hay không bỏ ớt ạ? Món ăn lên ngay đây ạ!"
      }
    ],
    "exercises": [
      {
        "id": "l039-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe yêu cầu dặn bếp: '这碗面条别放辣，也别放香菜' và cho biết khách KIÊNG gì?",
        "promptZh": "别放辣，也别放香菜",
        "promptPinyin": "bié fàng là, yě bié fàng xiāngcài",
        "audioText": "别放辣，也别放香菜",
        "options": [
          {
            "id": "A",
            "text": "Không bỏ ớt CAY và cũng không bỏ RAU MÙI/NGÒ RÍ (香菜)",
            "pinyin": "không cay + không rau mùi",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Cho thêm thật nhiều ớt và tiêu",
            "pinyin": "sai",
            "note": "Ngược hoàn toàn"
          },
          {
            "id": "C",
            "text": "Không bỏ mì sợi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Gói mang về",
            "pinyin": "打包",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ vựng dặn khẩu vị cực thực chiến: 微辣 (cay vừa/ít cay), 特辣 (siêu cay), 少油少盐 (ít dầu ít muối), 别放味精 (không mì chính)!"
      },
      {
        "id": "l039-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng cặp lượng từ khi gọi món trên bàn ăn: '一___米饭 • 一___饺子 • 两___筷子 • 一___红茶'",
        "promptZh": "Lượng từ nhà hàng",
        "promptPinyin": "wǎn / pán / shuāng / hú",
        "audioText": "一碗米饭 • 一盘饺子 • 两双筷子 • 一壶红茶 (1 bát, 1 đĩa, 2 đôi, 1 ấm)",
        "options": [
          {
            "id": "A",
            "text": "一碗米饭 • 一盘饺子 • 两双筷子 • 一壶红茶 (1 bát, 1 đĩa, 2 đôi, 1 ấm)",
            "pinyin": "碗 / 盘 / 双 / 壶",
            "note": "Chuẩn nhà hàng TQ 100%!"
          },
          {
            "id": "B",
            "text": "一张米饭 • 一只饺子 • 一辆筷子",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "一本米饭",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一只红茶",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu muốn gọi nước uống đóng chai hoặc 1 cốc riêng: 一瓶矿泉水 (chai nước lọc), 一杯冰红茶 (cốc hồng trà đá)!"
      },
      {
        "id": "l039-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu ăn không hết thức ăn và muốn mang phần thừa về nhà, nói từ nào với nhân viên?",
        "promptZh": "Từ vựng cực văn minh chống lãng phí",
        "promptPinyin": "dǎbāo",
        "audioText": "麻烦帮我打包吧！(Làm phiền gói mang về giúp tôi nhé!)",
        "options": [
          {
            "id": "A",
            "text": "麻烦帮我打包吧！(Làm phiền gói mang về giúp tôi nhé!)",
            "pinyin": "打包 (dǎbāo)",
            "note": "Lịch sự và chuẩn mực!"
          },
          {
            "id": "B",
            "text": "帮我包起来买。",
            "pinyin": "nghe ngượng",
            "note": "Dùng 打包 là từ khóa chuyên dụng!"
          },
          {
            "id": "C",
            "text": "帮我丢掉吧。",
            "pinyin": "vứt đi mất!",
            "note": "Sai ý"
          },
          {
            "id": "D",
            "text": "我要点菜。",
            "pinyin": "gọi thêm món mới",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 打 (đóng/gói) + 包 (bọc/túi) = 打包 (take away / gói đồ thừa về)!"
      },
      {
        "id": "l039-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phản hồi nhận xét đồ ăn theo cấu trúc bổ ngữ trạng thái:",
        "promptVi": "Món cá này làm cực kỳ ngon, chẳng mặn chút nào cả.",
        "promptZh": "这道鱼做得真好吃，一点儿也不咸。",
        "promptPinyin": "Zhè dào yú zuò de zhēn hǎochī, yìdiǎnr yě bù xián.",
        "audioText": "这道鱼做得真好吃，一点儿也不咸。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这道鱼",
            "pinyin": "Zhè dào yú"
          },
          {
            "id": "c1",
            "zh": "做得真好吃，",
            "pinyin": "zuò de zhēn hǎochī,"
          },
          {
            "id": "c2",
            "zh": "一点儿也",
            "pinyin": "yìdiǎnr yě"
          },
          {
            "id": "c3",
            "zh": "不咸。",
            "pinyin": "bù xián."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这道鱼",
            "pinyin": "Zhè dào yú"
          },
          {
            "id": "c3",
            "zh": "不咸。",
            "pinyin": "bù xián."
          },
          {
            "id": "c1",
            "zh": "做得真好吃，",
            "pinyin": "zuò de zhēn hǎochī,"
          },
          {
            "id": "c2",
            "zh": "一点儿也",
            "pinyin": "yìdiǎnr yě"
          }
        ],
        "explanation": "Nhấn phủ định tuyệt đối: 一点儿 + 也/都 + 不 + 咸 ('Chút xíu cũng chẳng mặn' = hoàn toàn vừa miệng)!"
      },
      {
        "id": "l039-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi dị ứng (过敏) với hải sản, xin đừng bỏ tôm', câu nào diễn đạt chuẩn HSK 3.0?",
        "promptZh": "An toàn thực phẩm 3.0",
        "promptPinyin": "duì...guòmǐn",
        "audioText": "我对海鲜过敏，请不要放虾。",
        "options": [
          {
            "id": "A",
            "text": "我对海鲜过敏，请不要放虾。",
            "pinyin": "Wǒ duì hǎixiān guòmǐn, qǐng bú yào fàng xiā.",
            "note": "Cấu trúc chuẩn: 对 + Thứ dị ứng + 过敏!"
          },
          {
            "id": "B",
            "text": "我海鲜病了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我不喜欢吃喜欢海鲜。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我给虾过敏。",
            "pinyin": "dùng nhầm giới từ 给",
            "note": "Dị ứng luôn đi với 对 (đối với)!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Câu siêu hữu dụng cho du lịch an toàn: 我对花生/海鲜过敏 (Tôi bị dị ứng đậu phộng/hải sản)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-040",
    "lessonNumber": 40,
    "band": 3,
    "stage": "Sơ Cấp (Bậc 1–3)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 40: Tổng Ôn Sơ Cấp HSK 3.0 (Bậc 1–3) — Chốt Hạ 6 Cặp Lỗi Hay Mắc Nhất!",
    "subtitle": "Bài tổng kiểm tra chuyển giao lên Trung Cấp HSK 3.0 (Bậc 4–6)",
    "grammarFormula": "① 很+Adj (cấm *是+Adj)  |  ② 不 đi hiện tại vs 没 đi quá khứ  |  ③ 才 cấm đi cùng 了 cuối  |  ④ 比 cấm thêm 很  |  ⑤ Địa điểm ở TRƯỚC V  |  ⑥ 还是 hỏi vs 或者 kể",
    "keyTakeaway": "Chinh phục xong 6 quy tắc thép này, bạn đã bỏ túi trọn vẹn 90% bộ khung ngữ pháp Sơ cấp Bậc 1–3 chuẩn giáo trình HSK 3.0 mới!",
    "focusWords": [
      {
        "zh": "有点儿 vs 一点儿",
        "pinyin": "yǒudiǎnr / yìdiǎnr",
        "hanViet": "HỮU ĐIỂM / NHẤT ĐIỂM",
        "meaning": "trước Adj (chê) vs sau Adj (so sánh/yêu cầu)"
      },
      {
        "zh": "自己",
        "pinyin": "zìjǐ",
        "hanViet": "TỰ KỶ",
        "meaning": "tự bản thân mình"
      },
      {
        "zh": "决定",
        "pinyin": "juédìng",
        "hanViet": "QUYẾT ĐỊNH",
        "meaning": "quyết định"
      },
      {
        "zh": "打算",
        "pinyin": "dǎsuàn",
        "hanViet": "ĐẢ TOÁN",
        "meaning": "dự định"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "恭喜你学完了HSK 3.0初级全部四十课！接下来打算怎么复习？",
        "pinyin": "Gōngxǐ nǐ xuéwán le HSK 3.0 chūjí quánbù sìshí kè! Jiēxiàlái dǎsuàn zěnme fùxí?",
        "vi": "Chúc mừng bạn đã học xong toàn bộ 40 bài Sơ cấp HSK 3.0! Tiếp theo dự định ôn tập thế nào?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我每天都会用拼音和汉字练习说话，让自己越学越有信心！",
        "pinyin": "Wǒ měitiān dōu huì yòng pīnyīn hé Hànzì liànxí shuōhuà, ràng zìjǐ yuè xué yuè yǒu xìnxīn!",
        "vi": "Mình mỗi ngày đều dùng Pinyin và chữ Hán luyện nói, giúp bản thân càng học càng có tự tin!"
      }
    ],
    "exercises": [
      {
        "id": "l040-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và tìm DUY NHẤT 1 câu ĐÚNG NGỮ PHÁP trong 4 câu bẫy tổng hợp Bậc 1–3 sau:",
        "promptZh": "选择唯一正确的句子",
        "promptPinyin": "xuǎnzé zhèngquè jùzi",
        "audioText": "选择唯一正确的句子",
        "options": [
          {
            "id": "A",
            "text": "这双皮鞋比那双贵一点儿，我们还是买那双吧！",
            "pinyin": "đúng cả 比+一点儿 lẫn 还是!",
            "note": "Chuẩn mực 100/100!"
          },
          {
            "id": "B",
            "text": "昨天我没买了新的词典。",
            "pinyin": "thừa 了 sau 没",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "她今天身体是很舒服。",
            "pinyin": "thừa 是 trước tính từ",
            "note": "Sai!"
          },
          {
            "id": "D",
            "text": "我看书在图书馆每周末。",
            "pinyin": "để nơi chốn và thời gian ở cuối",
            "note": "Sai!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phát hiện ngay được 3 bẫy sai kinh điển chứng tỏ bạn đã nắm vững hoàn toàn tư duy tiếng Trung!"
      },
      {
        "id": "l040-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ thích hợp điền vào hai câu sử dụng '打算' (dự định) và '决定' (đã chốt quyết tâm):",
        "promptZh": "我___明年去留学，昨天已经___买北京大学的教材了！",
        "promptPinyin": "Wǒ ___ míngnián qù liúxué...",
        "audioText": "打算 (dự định suy nghĩ) / 决定 (đã chốt quyết định rồi)",
        "options": [
          {
            "id": "A",
            "text": "打算 (dự định suy nghĩ) / 决定 (đã chốt quyết định rồi)",
            "pinyin": "打算 / 决定",
            "note": "Hoàn hảo theo diễn biến tâm lý!"
          },
          {
            "id": "B",
            "text": "决定 / 打算",
            "pinyin": "ngược mức độ chắc chắn",
            "note": "Kém logic hơn"
          },
          {
            "id": "C",
            "text": "刚才 / 马上",
            "pinyin": "sai từ loại",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "虽然 / 但是",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt thêm: 打算 vừa là Động từ vừa có thể nói '我的打算' (dự định của tôi); 决定 mạnh mẽ hơn nghĩa là ĐÃ CHỐT!"
      },
      {
        "id": "l040-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu nói việc ai đó tự làm: 'Việc này để TÔI TỰ LÀM lấy', thứ tự đại từ nhấn mạnh 我 và 自己 đặt thế nào?",
        "promptZh": "Cách ghép Đại từ + 自己",
        "promptPinyin": "wǒ zìjǐ",
        "audioText": "这件事让我自己做吧！(我 đứng TRƯỚC 自己!)",
        "options": [
          {
            "id": "A",
            "text": "这件事让我自己做吧！(我 đứng TRƯỚC 自己!)",
            "pinyin": "我 + 自己",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "自己我做吧。",
            "pinyin": "đảo 自己 lên trước 我",
            "note": "SAI! Chỉ nói 你自己, 他自己, 我们自己!"
          },
          {
            "id": "C",
            "text": "让我我的自己。",
            "pinyin": "chèn 的 vào giữa",
            "note": "Sai! Cấm thêm 的 giữa 我 và 自己"
          },
          {
            "id": "D",
            "text": "我自己一个人自己。",
            "pinyin": "lặp thừa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Người Việt hay nhầm thêm 的 thành '*我的自己', tuyệt đối nhớ: 我自己 (tôi tự mình), 你自己 (bạn tự mình), 他自己 (anh ấy tự)!"
      },
      {
        "id": "l040-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng ôn vận dụng Trạng ngữ Thời gian + Địa điểm + Bổ ngữ kết quả + Ngữ khí:",
        "promptVi": "Tối qua tôi ở trong ký túc xá đã xem xong bộ phim tiếng Trung đó rồi.",
        "promptZh": "昨天晚上我在宿舍里看完那部中文电影了。",
        "promptPinyin": "Zuótiān wǎnshang wǒ zài sùshè lǐ kànwán nà bù Zhōngwén diànyǐng le.",
        "audioText": "昨天晚上我在宿舍里看完那部中文电影了。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "昨天晚上",
            "pinyin": "Zuótiān wǎnshang"
          },
          {
            "id": "c1",
            "zh": "我在宿舍里",
            "pinyin": "wǒ zài sùshè lǐ"
          },
          {
            "id": "c2",
            "zh": "看完",
            "pinyin": "kànwán"
          },
          {
            "id": "c3",
            "zh": "那部中文电影了。",
            "pinyin": "nà bù Zhōngwén diànyǐng le."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "昨天晚上",
            "pinyin": "Zuótiān wǎnshang"
          },
          {
            "id": "c3",
            "zh": "那部中文电影了。",
            "pinyin": "nà bù Zhōngwén diànyǐng le."
          },
          {
            "id": "c2",
            "zh": "看完",
            "pinyin": "kànwán"
          },
          {
            "id": "c1",
            "zh": "我在宿舍里",
            "pinyin": "wǒ zài sùshè lǐ"
          }
        ],
        "explanation": "Khung trật tự Vạn Năng HSK 3.0: Thời gian + Chủ ngữ + 在 Địa điểm + Động từ + Kết quả + Tân ngữ + 了!"
      },
      {
        "id": "l040-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Bài tập của giáo trình mới 3.0 trông có vẻ khó nhưng thực ra rất thú vị', câu nào đạt chuẩn?",
        "promptZh": "Tổng ôn Bậc 3 chuyển tiếp Bậc 4",
        "promptPinyin": "Xīn 3.0 jiàocái...",
        "audioText": "新3.0教材的练习看起来有点儿难，其实很有意思！",
        "options": [
          {
            "id": "A",
            "text": "新3.0教材的练习看起来有点儿难，其实很有意思！",
            "pinyin": "Xīn 3.0 jiàocái de liànxí kàn qǐlái yǒudiǎnr nán, qíshí hěn yǒuyìsi!",
            "note": "Kết hợp tài tình 的 + 看起来 + 有点儿 + 其实!"
          },
          {
            "id": "B",
            "text": "练习的3.0很看难其实意思。",
            "pinyin": "loạn hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "看起来很有点儿难。",
            "pinyin": "thừa 很 trước 有点儿",
            "note": "Sai! CẤM ghép 很 với 有点儿!"
          },
          {
            "id": "D",
            "text": "其实难一点儿看起来。",
            "pinyin": "đảo sai bổ ngữ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Xuất sắc! Chúc mừng bạn đã hoàn thành trọn vẹn Giai đoạn Sơ Cấp (40 Bài — Bậc 1–3)! Ready chinh phục Giai đoạn Trung Cấp Bậc 4–6 từ Bài 41!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-041",
    "lessonNumber": 41,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 41: Câu Chữ 把 (bǎ) Cơ Bản — Xử Lý & Dịch Chuyển Đối Tượng",
    "subtitle": "Cấu trúc 'đỉnh' nhất giúp tiếng Trung của bạn thoát khỏi lối dịch word-by-word!",
    "grammarFormula": "Chủ ngữ + 把 + Tân ngữ xác định + Động từ + Thành phần khác (了 / 在 / 到 / 给 / 完 / 好)",
    "keyTakeaway": "CẤM 3 ĐIỀU KHI DÙNG 把: ① Tân ngữ phải xác định (这本, 那个, 我的); ② Động từ phải mang lại sự THAY ĐỔI/KẾT QUẢ (cấm nói *把水喝 rồi đứng im, phải là 把水喝完!); ③ Phó từ phủ định 不/没 và động từ năng nguyện (想/要/应该) đặt TRƯỚC chữ 把!",
    "focusWords": [
      {
        "zh": "把",
        "pinyin": "bǎ",
        "hanViet": "BẢ",
        "meaning": "đem / lấy (đối tượng xác định ra xử lý)"
      },
      {
        "zh": "整理",
        "pinyin": "zhěnglǐ",
        "hanViet": "CHỈNH LÝ",
        "meaning": "sắp xếp gọn gàng"
      },
      {
        "zh": "关上",
        "pinyin": "guānshàng",
        "hanViet": "QUAN THƯỢNG",
        "meaning": "đóng sập/đóng kín lại"
      },
      {
        "zh": "打扫干净",
        "pinyin": "dǎsǎo gānjìng",
        "hanViet": "ĐẢ TẢO CAN TỊNH",
        "meaning": "quét dọn sạch sẽ"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "屋子里太乱了，请你先把桌子整理一下，再把窗户关上。",
        "pinyin": "Wūzi lǐ tài luàn le, qǐng nǐ xiān bǎ zhuōzi zhěnglǐ yíxià, zài bǎ chuānghu guānshàng.",
        "vi": "Trong phòng bừa bộn quá, bạn hãy dọn gọn bàn lại trước, rồi đóng cửa sổ vào nhé."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "没问题，我刚才已经把地打扫干净了！",
        "pinyin": "Méi wèntí, wǒ gāngcái yǐjīng bǎ dì dǎsǎo gānjìng le!",
        "vi": "Không thành vấn đề, vừa nãy mình đã quét dọn sàn nhà sạch sẽ rồi!"
      }
    ],
    "exercises": [
      {
        "id": "l041-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và phát hiện câu NÀO VIẾT SAI cấu trúc câu chữ 把 (chỉ ra lỗi chết người):",
        "promptZh": "把作业做完",
        "promptPinyin": "bǎ zuòyè zuòwán",
        "audioText": "把作业做完",
        "options": [
          {
            "id": "A",
            "text": "请把这本书看。(Thiếu thành phần kết quả/trợ từ phía sau động từ 看!)",
            "pinyin": "bǎ...V đứng trơ trọi",
            "note": "SAI QUY TẮC 把!"
          },
          {
            "id": "B",
            "text": "请把空调打开吧。",
            "pinyin": "bǎ...dǎkāi",
            "note": "Đúng (có bổ ngữ 开)"
          },
          {
            "id": "C",
            "text": "我把护照放在包里了。",
            "pinyin": "bǎ...fàng zài",
            "note": "Đúng"
          },
          {
            "id": "D",
            "text": "别把茶喝光了。",
            "pinyin": "bié bǎ...hēguāng le",
            "note": "Đúng (cấm/khuyên đặt trước 把)"
          }
        ],
        "correctIndex": 0,
        "explanation": "Động từ đơn âm tiết (看, 吃, 喝, 放, 写) trong câu chữ 把 KHÔNG BAO GIỜ đứng một mình trần trụi cuối câu — ít nhất phải có 了, 一下, hoặc bổ ngữ đi kèm!"
      },
      {
        "id": "l041-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu muốn phủ định hoặc thêm động từ năng nguyện (想, 必须, 别, 没) vào câu chữ 把, đặt nó Ở ĐÂU?",
        "promptZh": "Vị trí của 不 / 没 / 想 / 应该",
        "promptPinyin": "TRƯỚC 把 chứ không đặt trước động từ!",
        "audioText": "Đặt TRƯỚC 把: 他没有把信寄出去。 / 你应该把房间打扫干净。",
        "options": [
          {
            "id": "A",
            "text": "Đặt TRƯỚC 把: 他没有把信寄出去。 / 你应该把房间打扫干净。",
            "pinyin": "Phủ định / Năng nguyện + 把...",
            "note": "Chuẩn tuyệt đối HSK 3.0!"
          },
          {
            "id": "B",
            "text": "Đặt giữa 把 và động từ: 他把信没有寄出去。",
            "pinyin": "sai vị trí 没",
            "note": "SAI BẪY NGỮ PHÁP SỐ 1 CỦA CHỮ 把!"
          },
          {
            "id": "C",
            "text": "Đặt cuối câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thay 把 bằng 比",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Gặp 把 có phủ định (没/不) hoặc khuyết thiếu (想/能/要/必须/先/已经), đẩy HẾT chúng lên TRƯỚC chữ 把: 我不想把这件事告诉他!"
      },
      {
        "id": "l041-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nhóm động từ nào sau đây TUYỆT ĐỐI KHÔNG BAO GIỜ DÙNG ĐƯỢC trong câu chữ 把?",
        "promptZh": "Động từ cấm kỵ dùng 把",
        "promptPinyin": "động từ cảm xúc/quan hệ",
        "audioText": "是, 有, 在, 知道, 喜欢, 觉得 (động từ tâm lý/tồn tại không làm thay đổi vật)",
        "options": [
          {
            "id": "A",
            "text": "是, 有, 在, 知道, 喜欢, 觉得 (động từ tâm lý/tồn tại không làm thay đổi vật)",
            "pinyin": "không tác động vật lý/vị trí",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "洗, 擦, 拿, 放, 吃, 写",
            "pinyin": "tác động mạnh",
            "note": "Dùng nhiều với 把"
          },
          {
            "id": "C",
            "text": "打扫, 整理, 准备",
            "pinyin": "tác động làm mới",
            "note": "Dùng nhiều với 把"
          },
          {
            "id": "D",
            "text": "关, 开, 搬, 寄",
            "pinyin": "di chuyển/đóng mở",
            "note": "Dùng nhiều với 把"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vì các từ 喜欢, 认识, 知道, 有, 是 không tác động làm vật dịch chuyển hoặc thay đổi hình dạng/kết quả nên CẤM nói *把中文喜欢!"
      },
      {
        "id": "l041-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chữ 把 có gắn kết quả sạch sẽ:",
        "promptVi": "Làm ơn hãy giúp tôi rửa sạch mấy quả táo này nhé.",
        "promptZh": "麻烦你帮我把这几个苹果洗干净。",
        "promptPinyin": "Máfan nǐ bāng wǒ bǎ zhè jǐ gè píngguǒ xǐ gānjìng.",
        "audioText": "麻烦你帮我把这几个苹果洗干净。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "麻烦你",
            "pinyin": "Máfan nǐ"
          },
          {
            "id": "c1",
            "zh": "帮我把",
            "pinyin": "bāng wǒ bǎ"
          },
          {
            "id": "c2",
            "zh": "这几个苹果",
            "pinyin": "zhè jǐ gè píngguǒ"
          },
          {
            "id": "c3",
            "zh": "洗干净。",
            "pinyin": "xǐ gānjìng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "洗干净。",
            "pinyin": "xǐ gānjìng."
          },
          {
            "id": "c0",
            "zh": "麻烦你",
            "pinyin": "Máfan nǐ"
          },
          {
            "id": "c2",
            "zh": "这几个苹果",
            "pinyin": "zhè jǐ gè píngguǒ"
          },
          {
            "id": "c1",
            "zh": "帮我把",
            "pinyin": "bāng wǒ bǎ"
          }
        ],
        "explanation": "Khung siêu mượt: Máfan nǐ bāng wǒ + 把 + Tân ngữ + Động từ + Kết quả (洗干净)!"
      },
      {
        "id": "l041-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Đừng làm vỡ (摔坏) chiếc cốc của mẹ nhé!', dịch thế nào chuẩn nhất?",
        "promptZh": "Câu khuyên răn phủ định với 别把",
        "promptPinyin": "Bié bǎ...",
        "audioText": "别把妈妈的杯子摔坏了！",
        "options": [
          {
            "id": "A",
            "text": "别把妈妈的杯子摔坏了！",
            "pinyin": "Bié bǎ māma de bēizi shuāihuài le!",
            "note": "Đặt 别 TRƯỚC 把 + kết quả 坏了!"
          },
          {
            "id": "B",
            "text": "把妈妈的杯子别摔坏！",
            "pinyin": "đặt 别 sai chỗ",
            "note": "SAI!"
          },
          {
            "id": "C",
            "text": "妈妈的杯子别把摔了。",
            "pinyin": "ngược chủ thể",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不用把杯子坏。",
            "pinyin": "sai từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cấu trúc '别把……了' chuyên dùng nhắc nhở đừng lỡ tay gây ra hậu quả xấu (别把手机弄丢了, 别把牛奶洒了)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-042",
    "lessonNumber": 42,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 42: Câu Chữ 把 (bǎ) Mở Rộng — Chuyển Vị Trí (到/在) & Biến Đổi Thành (成/给)",
    "subtitle": "Thành thạo 4 khuôn mẫu câu chữ 把 bắt buộc trong kỳ thi HSK 4–6",
    "grammarFormula": "把 O + V + 在 [nơi chốn]  |  把 O + V + 到 [đích mới]  |  把 O + V + 给 [người nhận]  |  把 O + V + 成 [dạng mới]",
    "keyTakeaway": "Hễ thấy động từ là 放 (đặt), 写 (viết), 挂 (treo), 停 (đỗ), 搬 (dời), 送 (gửi), 翻译 (dịch) + đích đến → ưu tiên dùng 把 để câu mượt 100%!",
    "focusWords": [
      {
        "zh": "翻译成",
        "pinyin": "fānyì chéng",
        "hanViet": "PHIÊN DỊCH THÀNH",
        "meaning": "dịch sang (ngôn ngữ khác)"
      },
      {
        "zh": "寄给",
        "pinyin": "jì gěi",
        "hanViet": "KÝ CẤP",
        "meaning": "gửi (bưu kiện/thư) cho ai"
      },
      {
        "zh": "停在",
        "pinyin": "tíng zài",
        "hanViet": "ĐÌNH TẠI",
        "meaning": "đỗ (xe) tại nơi nào"
      },
      {
        "zh": "搬到",
        "pinyin": "bān dào",
        "hanViet": "BAN ĐÁO",
        "meaning": "chuyển tới địa điểm mới"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "请把你的车停在楼下停车场，别停在路边。",
        "pinyin": "Qǐng bǎ nǐ de chē tíng zài lóuxià tíngchēchǎng, bié tíng zài lùbiān.",
        "vi": "Xin vui lòng đỗ xe của bạn ở bãi đỗ xe dưới tòa nhà, đừng đỗ bên lề đường."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好的！顺便问一下，这份合同要翻译成中文发给经理吗？",
        "pinyin": "Hǎo de! Shùnbiàn wèn yíxià, zhè fèn hétong yào fānyì chéng Zhōngwén fā gěi jīnglǐ ma?",
        "vi": "Vâng! Tiện thể cho hỏi, bản hợp đồng này có cần dịch sang tiếng Trung gửi cho giám đốc không?"
      }
    ],
    "exercises": [
      {
        "id": "l042-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu hành động dịch thuật và nhận biết ý nghĩa của bổ ngữ '成':",
        "promptZh": "请把这句话翻译成越南语",
        "promptPinyin": "Qǐng bǎ zhè jù huà fānyì chéng Yuènányǔ.",
        "audioText": "请把这句话翻译成越南语",
        "options": [
          {
            "id": "A",
            "text": "Biến đổi từ trạng thái/ngôn ngữ này THÀNH trạng thái khác ('Dịch câu này sang tiếng Việt')",
            "pinyin": "V + 成 = trở thành dạng mới",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Đưa câu này cho người Việt",
            "pinyin": "dùng 给",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Đặt câu này lên bàn",
            "pinyin": "dùng 在",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cắt nhỏ câu này",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự: 把人民币换成越南盾 (đổi NDT thành tiền VNĐ), 把教室当成自己的家 (coi lớp học như nhà mình)!"
      },
      {
        "id": "l042-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn giới từ ghép sau động từ cho đúng bối cảnh: 'Cậu hãy chuyển cái bàn từ tầng một ___ tầng ba đi!'",
        "promptZh": "把 + Vật + 搬 + 到 / 在?",
        "promptPinyin": "dịch chuyển từ A đến B",
        "audioText": "到 (把桌子从一楼搬到三楼去 — có hướng di chuyển tới đích mới!)",
        "options": [
          {
            "id": "A",
            "text": "到 (把桌子从一楼搬到三楼去 — có hướng di chuyển tới đích mới!)",
            "pinyin": "到",
            "note": "Quá trình di chuyển dùng 到!"
          },
          {
            "id": "B",
            "text": "给 (chỉ dùng cho người nhận)",
            "pinyin": "给",
            "note": "Tầng 3 không phải người nhận"
          },
          {
            "id": "C",
            "text": "成 (biến hình thành thứ khác)",
            "pinyin": "成",
            "note": "Cái bàn không biến thành tầng 3"
          },
          {
            "id": "D",
            "text": "在 (không nhấn chuyển dịch từ 1 lên 3)",
            "pinyin": "在",
            "note": "Đã có 从一楼 nên đích phải là 到三楼!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ [nơi bắt đầu] → 搬/拿/带 + 到 + [đích]; cố định yên tại 1 vị trí → 放/贴/写/画 + 在 + [bề mặt]!"
      },
      {
        "id": "l042-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu câu diễn đạt 'Cô ấy ĐÃ TRẢ LẠI quyển từ điển cho thư viện rồi', đâu là vị trí đúng nhất của 给?",
        "promptZh": "Động từ + 给 + Người/Đơn vị",
        "promptPinyin": "huán gěi",
        "audioText": "她已经把词典还给图书馆了。",
        "options": [
          {
            "id": "A",
            "text": "她已经把词典还给图书馆了。",
            "pinyin": "Tā yǐjīng bǎ cídiǎn huán gěi túshūguǎn le.",
            "note": "把 + Vật + Động từ + 给 + Nơi nhận + 了!"
          },
          {
            "id": "B",
            "text": "她已经给把词典还图书馆了。",
            "pinyin": "tách 给 sai",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "C",
            "text": "她把词典图书馆还给了。",
            "pinyin": "sai trật tự",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "她把给了词典还。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cặp quen thuộc: 借给 (cho ai mượn), 买给 (mua cho), 寄给 (gửi cho), 交给 (nộp cho: 把作业交给老师)!"
      },
      {
        "id": "l042-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nhờ giúp đỡ dùng 把 + 给:",
        "promptVi": "Hãy giúp tôi gửi email báo cáo công việc cho sếp nhé.",
        "promptZh": "请帮我把工作报告发给老板。",
        "promptPinyin": "Qǐng bāng wǒ bǎ gōngzuò bàogào fā gěi lǎobǎn.",
        "audioText": "请帮我把工作报告发给老板。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请帮我",
            "pinyin": "Qǐng bāng wǒ"
          },
          {
            "id": "c1",
            "zh": "把工作报告",
            "pinyin": "bǎ gōngzuò bàogào"
          },
          {
            "id": "c2",
            "zh": "发给",
            "pinyin": "fā gěi"
          },
          {
            "id": "c3",
            "zh": "老板。",
            "pinyin": "lǎobǎn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "请帮我",
            "pinyin": "Qǐng bāng wǒ"
          },
          {
            "id": "c2",
            "zh": "发给",
            "pinyin": "fā gěi"
          },
          {
            "id": "c3",
            "zh": "老板。",
            "pinyin": "lǎobǎn."
          },
          {
            "id": "c1",
            "zh": "把工作报告",
            "pinyin": "bǎ gōngzuò bàogào"
          }
        ],
        "explanation": "Câu văn phòng cực chuẩn: 把 [văn kiện] + 发给 / 交给 [lãnh đạo]!"
      },
      {
        "id": "l042-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi lỡ tay làm rơi vỡ màn hình điện thoại thành hai mảnh rồi', chọn động từ kết quả đúng:",
        "promptZh": "Biến đổi vỡ vụn",
        "promptPinyin": "shuāi chéng...",
        "audioText": "我不小心把手机摔成两半了！",
        "options": [
          {
            "id": "A",
            "text": "我不小心把手机摔成两半了！",
            "pinyin": "Wǒ bù xiǎoxīn bǎ shǒujī shuāi chéng liǎng bàn le!",
            "note": "Kết hợp 不小心 + 把 + 摔成 + trạng thái mới!"
          },
          {
            "id": "B",
            "text": "我不小心把手机摔了在两半。",
            "pinyin": "sai giới từ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我不小心手机把摔。",
            "pinyin": "sai vị trí 把",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我把手机成摔了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 成 đặt ngay sau động từ tạo kết quả biến đổi hình dạng/ngôn ngữ/đơn vị siêu sắc bén!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-043",
    "lessonNumber": 43,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 43: Câu Bị Động '被 (bèi)' • '叫 (jiào)' • '让 (ràng)' & Phân Biệt Với Câu Bị Động Ngầm",
    "subtitle": "Hiểu đúng sắc thái câu bị động trong HSK 3.0: Không phải lúc nào cũng thêm 被!",
    "grammarFormula": "Chủ ngữ (bị tác động) + 被/叫/让 + [Tác nhân gây ra (nếu có)] + Động từ + Thành phần khác (+ 了)",
    "keyTakeaway": "CHÚ Ý SỰ KHÁC BIỆT: Chữ 被 có thể BỎ luôn tác nhân (我的手机被偷了 = Bị trộm rồi), NHƯNG với 叫 và 让 thì BẮT BUỘC phải nêu tên tác nhân đứng ngay sau (不能 nói *手机让偷了)! Đồng thời việc TỐT/KHÁCH QUAN ít dùng 被 hơn việc bất ngờ/xấu!",
    "focusWords": [
      {
        "zh": "被",
        "pinyin": "bèi",
        "hanViet": "BỊ",
        "meaning": "bị / được (văn viết & khẩu ngữ, có thể ẩn người làm)"
      },
      {
        "zh": "让 / 叫",
        "pinyin": "ràng / jiào",
        "hanViet": "NHƯỢNG / KHIẾU",
        "meaning": "bị / được (khẩu ngữ, BẮT BUỘC ghi rõ tác nhân ngay sau)"
      },
      {
        "zh": "淋湿",
        "pinyin": "línshī",
        "hanViet": "LÂM THẤP",
        "meaning": "bị dầm ướt sũng"
      },
      {
        "zh": "弄脏",
        "pinyin": "nòngzāng",
        "hanViet": "LỘNG TẠNG",
        "meaning": "làm bẩn mất"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "真倒霉！我的伞刚才被风吹坏了，衣服也被雨淋湿了。",
        "pinyin": "Zhēn dǎoméi! Wǒ de sǎn gāngcái bèi fēng chuīhuài le, yīfu yě bèi yǔ línshī le.",
        "vi": "Xui thật đấy! Chiếc ô của mình vừa nãy bị gió thổi hỏng rồi, quần áo cũng bị mưa làm ướt hết."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "桌上的那杯牛奶呢？是不是叫小猫喝光了？",
        "pinyin": "Zhuō shàng de nà bēi niúnǎi ne? Shì bu shì jiào xiǎomāo hēguāng le?",
        "vi": "Còn cốc sữa trên bàn đâu rồi? Có phải bị chú mèo con uống sạch rồi không?"
      }
    ],
    "exercises": [
      {
        "id": "l043-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu bị động NÀO VIẾT SAI do bỏ trống tác nhân phía sau 让/叫:",
        "promptZh": "手机被偷了 vs *让偷了",
        "promptPinyin": "bèi có thể ẩn tác nhân",
        "audioText": "手机被偷了 vs *让偷了",
        "options": [
          {
            "id": "A",
            "text": "我的蛋糕让吃掉了。(SAI! Dùng 让/叫 bắt buộc phải nói '让弟弟/让猫吃掉了', không được lược bỏ người làm!)",
            "pinyin": "让/叫 + BẮT BUỘC có tác nhân",
            "note": "Bẫy hay ra trong HSK 4!"
          },
          {
            "id": "B",
            "text": "我的蛋糕被吃掉了。",
            "pinyin": "被 cho phép lược tác nhân",
            "note": "Đúng hoàn toàn!"
          },
          {
            "id": "C",
            "text": "杯子被弟弟打碎了。",
            "pinyin": "bèi + tác nhân + V",
            "note": "Đúng"
          },
          {
            "id": "D",
            "text": "作业叫风吹走了。",
            "pinyin": "jiào + tác nhân + V",
            "note": "Đúng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Quy tắc dễ nhớ: chỉ mình anh cả 被 (bèi) đủ mạnh để đứng một mình mà không cần tác nhân; hai người em 叫 và 让 luôn cần dắt theo tác nhân ngay sau!"
      },
      {
        "id": "l043-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu muốn phủ định hoặc đặt trạng từ thời gian (昨天, 没, 差点儿) trong câu 被, đặt ở ĐÂU?",
        "promptZh": "Vị trí Phó từ / Phủ định / Thời gian",
        "promptPinyin": "TRƯỚC chữ 被",
        "audioText": "Đặt TRƯỚC 被: 幸亏带了伞，要不然差点儿被雨淋湿！ / 他没被批评。",
        "options": [
          {
            "id": "A",
            "text": "Đặt TRƯỚC 被: 幸亏带了伞，要不然差点儿被雨淋湿！ / 他没被批评。",
            "pinyin": "Phó từ / Phủ định + 被...",
            "note": "Chuẩn tuyệt đối 100%!"
          },
          {
            "id": "B",
            "text": "Đặt sau 被 trước tác nhân",
            "pinyin": "sai vị trí",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "Đặt cuối câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chèn chữ 把 chung với 被",
            "pinyin": "không gộp chung",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Giống hệt chữ 把: Tất cả phó từ phủ định (没, 不), năng nguyện (可能会, 差点儿), thời gian ĐỀU đứng TRƯỚC 被!"
      },
      {
        "id": "l043-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi nói việc tự nhiên mang tính khách quan không cần nhấn 'bị ai ép', ví dụ 'Bài tập xong hết rồi / Bức thư đã được gửi rồi', nên viết thế nào cho chuẩn văn phong Trung Quốc?",
        "promptZh": "Câu bị động ý nghĩa ngầm (Bỏ 被!)",
        "promptPinyin": "作业写完了",
        "audioText": "作业早就做完了。 / 信已经寄出去了。(Bỏ hẳn 被 — tự nhiên hơn rất nhiều!)",
        "options": [
          {
            "id": "A",
            "text": "作业早就做完了。 / 信已经寄出去了。(Bỏ hẳn 被 — tự nhiên hơn rất nhiều!)",
            "pinyin": "Chủ ngữ là Vật + V + Kết quả (không dùng 被)",
            "note": "Đỉnh cao tự nhiên của Hán ngữ 3.0!"
          },
          {
            "id": "B",
            "text": "作业被做完了。",
            "pinyin": "dùng 被 lạm dụng kiểu dịch tiếng Anh 'was done'",
            "note": "Rất gượng gạo trong tiếng Trung!"
          },
          {
            "id": "C",
            "text": "把作业被做完了。",
            "pinyin": "trộn 把 + 被",
            "note": "Sai nặng"
          },
          {
            "id": "D",
            "text": "作业被已经做。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Người bản ngữ KHÔNG BAO GIỜ dịch máy móc kiểu 'Món cơm bị nấu xong / Thư bị gửi xong' bằng 被! Chủ ngữ là Vật + Động từ có kết quả tự nó mang nghĩa bị động rồi!"
      },
      {
        "id": "l043-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu kể tình huống bất ngờ bằng cấu trúc 被:",
        "promptVi": "Chiếc ví của cô ấy suýt nữa thì bị kẻ xấu trộm mất trên xe buýt.",
        "promptZh": "她的钱包差点儿被坏人在公交车上偷走。",
        "promptPinyin": "Tā de qiánbāo chàdiǎnr bèi huàirén zài gōngjiāochē shàng tōuzǒu.",
        "audioText": "她的钱包差点儿被坏人在公交车上偷走。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "她的钱包",
            "pinyin": "Tā de qiánbāo"
          },
          {
            "id": "c1",
            "zh": "差点儿",
            "pinyin": "chàdiǎnr"
          },
          {
            "id": "c2",
            "zh": "被坏人在公交车上",
            "pinyin": "bèi huàirén zài gōngjiāochē shàng"
          },
          {
            "id": "c3",
            "zh": "偷走。",
            "pinyin": "tōuzǒu."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "被坏人在公交车上",
            "pinyin": "bèi huàirén zài gōngjiāochē shàng"
          },
          {
            "id": "c3",
            "zh": "偷走。",
            "pinyin": "tōuzǒu."
          },
          {
            "id": "c1",
            "zh": "差点儿",
            "pinyin": "chàdiǎnr"
          },
          {
            "id": "c0",
            "zh": "她的钱包",
            "pinyin": "Tā de qiánbāo"
          }
        ],
        "explanation": "Chú ý: Cụm địa điểm (在公交车上) nằm gọn SAU tác nhân (坏人) và TRƯỚC động từ (偷走)!"
      },
      {
        "id": "l043-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn chuyển câu '我吃完了那个苹果' (Tôi đã ăn hết quả táo kia) sang câu bị động chữ 被:",
        "promptZh": "Chuyển đổi linh hoạt 主↔把↔被",
        "promptPinyin": "Nàge píngguǒ bèi wǒ chīwán le.",
        "audioText": "那个苹果被我吃完了。",
        "options": [
          {
            "id": "A",
            "text": "那个苹果被我吃完了。",
            "pinyin": "Nàge píngguǒ bèi wǒ chīwán le.",
            "note": "Chuẩn đảo vai Chủ–Tân 100%!"
          },
          {
            "id": "B",
            "text": "我被那个苹果吃完了。",
            "pinyin": "tôi bị quả táo ăn mất?!",
            "note": "Cẩn thận bị nhầm chiều!"
          },
          {
            "id": "C",
            "text": "被我那个苹果吃完了。",
            "pinyin": "sai thiếu chủ ngữ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "那个苹果让我吃完。",
            "pinyin": "thiếu 了 hoàn thành",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thấy cấu trúc 3 dạng tương đương: ① Chủ động: 我吃完了那个苹果 = ② 把: 我把那个苹果吃完了 = ③ 被: 那个苹果被我吃完了!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-044",
    "lessonNumber": 44,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Bổ ngữ khả năng 3.0",
    "title": "Bài 44: Bổ Ngữ Khả Năng 'V + 得 / 不 + Kết Quả / Xu Hướng' (听得懂 • 买不起 • 来得及)",
    "subtitle": "Cách diễn đạt 'Làm nổi hay không nổi', 'Đủ tiền mua không', 'Có chen vừa không' cực bản xứ!",
    "grammarFormula": "Khẳng định: Động từ + 得 + Bổ ngữ (V得起/V得了)  |  Phủ định: Động từ + 不 + Bổ ngữ (V不起/V不了/V不懂)",
    "keyTakeaway": "CẢNH BÁO PHÁT ÂM & CẤU TRÚC: Trong Bổ ngữ khả năng 'V + 不了', chữ 了 KHÔNG đọc là 'le' mà phải đọc là 'liǎo' (làm nổi/chịu nổi: 受不了 shòubuliǎo = không chịu nổi đâu)!",
    "focusWords": [
      {
        "zh": "买得起 / 买不起",
        "pinyin": "mǎideqǐ / mǎibuqǐ",
        "hanViet": "MÃI ĐẮC KHỞI / MÃI BẤT KHỞI",
        "meaning": "mua nổi / không đủ tiền mua nổi"
      },
      {
        "zh": "吃得了 / 吃不了",
        "pinyin": "chīdeliǎo / chību liǎo",
        "hanViet": "NGẬT ĐẮC LIỄU",
        "meaning": "ăn hết nổi / ăn không hết nổi"
      },
      {
        "zh": "看得清",
        "pinyin": "kàndeqīng",
        "hanViet": "KHÁN ĐẮC THANH",
        "meaning": "nhìn rõ được"
      },
      {
        "zh": "受不了",
        "pinyin": "shòubuliǎo",
        "hanViet": "THỤ BẤT LIỄU",
        "meaning": "không thể chịu nổi nữa"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "菜点得太多了，咱们俩肯定吃不了吧？",
        "pinyin": "Cài diǎn de tài duō le, zánmen liǎ kěndìng chībuliǎo ba?",
        "vi": "Gọi nhiều món quá rồi, hai đứa mình chắc chắn ăn không hết nổi đâu nhỉ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "没关系，吃不完可以打包带走！你看，黑板上的小字你看得清楚吗？",
        "pinyin": "Méi guānxi, chībuwán kěyǐ dǎbāo dàizǒu! Nǐ kàn, hēibǎn shàng de xiǎozì nǐ kàndeqīngchu ma?",
        "vi": "Không sao, ăn không hết có thể gói mang về! Bạn xem, chữ nhỏ trên bảng bạn nhìn có rõ không?"
      }
    ],
    "exercises": [
      {
        "id": "l044-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cặp câu '买不起' và '买不到' và phân biệt hai lý do khiến người nói KHÔNG MUA ĐƯỢC:",
        "promptZh": "买不起 vs 买不到",
        "promptPinyin": "hết tiền vs hết hàng",
        "audioText": "买不起 vs 买不到",
        "options": [
          {
            "id": "A",
            "text": "买不起 = Giá đắt quá KHÔNG ĐỦ TIỀN mua; 买不到 = Có tiền nhưng CỬA HÀNG HẾT HÀNG/KHÔNG TÌM THẤY!",
            "pinyin": "不起 (không đủ tài chính/tôn trọng) vs 不到 (không tìm mua được)",
            "note": "Tinh tế tuyệt đối HSK 3.0!"
          },
          {
            "id": "B",
            "text": "Hai từ nghĩa y chang nhau",
            "pinyin": "sai",
            "note": "Sai! 买不起 là vì ví tiền mỏng!"
          },
          {
            "id": "C",
            "text": "买不到 là quá đắt",
            "pinyin": "ngược",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "买不起 là bị từ chối bán",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bộ ba bổ ngữ tiền bạc & không gian hay thi HSK 4: 买不起 (không đủ tiền), 吃得完 (ăn hết nổi), 坐得下 (chỗ ngồi có đủ chứa nổi không: 这间房坐得下二十个人吗?)!"
      },
      {
        "id": "l044-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Từ '不了' trong '今天太忙，我可能去___了' mang cách đọc Pinyin nào và nghĩa gì?",
        "promptZh": "Cách đọc chữ 了 trong Bổ ngữ khả năng (liǎo vs le)",
        "promptPinyin": "chùbùliǎo vs qùbuliǎo",
        "audioText": "去不了 (qùbuliǎo — chữ 了 đọc liǎo nghĩa là 'không đi được mất rồi!')",
        "options": [
          {
            "id": "A",
            "text": "去不了 (qùbuliǎo — chữ 了 đọc liǎo nghĩa là 'không đi được mất rồi!')",
            "pinyin": "qùbuliǎo",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "去不乐 (qù bù lè)",
            "pinyin": "sai chữ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "去不了 đọc là 'qù bù le'",
            "pinyin": "sai thanh & âm đọc",
            "note": "Trong 来得及/来不及 hay 得了/不了 đều đọc là liǎo!"
          },
          {
            "id": "D",
            "text": "不去了 le",
            "pinyin": "khác cấu trúc",
            "note": "Không phải bổ ngữ khả năng"
          }
        ],
        "correctIndex": 0,
        "explanation": "Các cụm 100% dùng 了(liǎo): 受不了 (không chịu nổi), 忘不了 (không quên nổi), 做得了 (làm nổi), 少不了 (không thể thiếu được)!"
      },
      {
        "id": "l044-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi muốn nhấn mạnh lời CẢNH BÁO hoặc CẤM ĐOÁN, có thể đặt cặp 把 cùng Bổ ngữ khả năng kiểu '*把作业做得了' không?",
        "promptZh": "CẤM kết hợp 把 và Bổ ngữ khả năng!",
        "promptPinyin": "把 không đi với V得懂/V不了",
        "audioText": "KHÔNG! Câu chữ 把 là việc ĐÃ/SẼ TÁC ĐỘNG ĐẠT KẾT QUẢ, còn Bổ ngữ khả năng chỉ nêu PHÁN ĐOÁN điều kiện nên CẤM dùng chung với 把!",
        "options": [
          {
            "id": "A",
            "text": "KHÔNG! Câu chữ 把 là việc ĐÃ/SẼ TÁC ĐỘNG ĐẠT KẾT QUẢ, còn Bổ ngữ khả năng chỉ nêu PHÁN ĐOÁN điều kiện nên CẤM dùng chung với 把!",
            "pinyin": "把 ❌ Bổ ngữ khả năng",
            "note": "Kiến thức ngữ pháp đỉnh cao HSK 4!"
          },
          {
            "id": "B",
            "text": "Có, nói 把这件事办得了 rất tự nhiên",
            "pinyin": "sai",
            "note": "Phải dùng 能把这件事办好 / 办得了这件事!"
          },
          {
            "id": "C",
            "text": "Được miễn là có 了",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chỉ dùng được với phụ định",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Muốn nói có tân ngữ với bổ ngữ khả năng, dùng '能 + 把...' hoặc đưa tân ngữ lên đầu/cuối bình thường: '这本书我看得懂', '我听得懂老师的话'!"
      },
      {
        "id": "l044-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phủ định khả năng thực tế khi làm bài tập:",
        "promptVi": "Tiếng ồn bên ngoài to quá, tôi không thể nào tập trung ngủ ngon được.",
        "promptZh": "外边声音太大，这么吵我根本睡不着觉。",
        "promptPinyin": "Wàibiān shēngyīn tài dà, wǒ shuìbuzháo.",
        "audioText": "外边声音太大，这么吵我根本睡不着觉。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "外边声音太大，",
            "pinyin": "Wàibiān shēngyīn tài dà,"
          },
          {
            "id": "c1",
            "zh": "这么吵",
            "pinyin": "zhème chǎo"
          },
          {
            "id": "c2",
            "zh": "我根本",
            "pinyin": "wǒ gēnběn"
          },
          {
            "id": "c3",
            "zh": "睡不着觉。",
            "pinyin": "shuìbuzháo jiào."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "外边声音太大，",
            "pinyin": "Wàibiān shēngyīn tài dà,"
          },
          {
            "id": "c3",
            "zh": "睡不着觉。",
            "pinyin": "shuìbuzháo jiào."
          },
          {
            "id": "c1",
            "zh": "这么吵",
            "pinyin": "zhème chǎo"
          },
          {
            "id": "c2",
            "zh": "我根本",
            "pinyin": "wǒ gēnběn"
          }
        ],
        "explanation": "Tìm ngay cặp kết quả giấc ngủ: 睡着 (ngủ thiếp đi được) → 睡得着 (ngủ được) / 睡不着 (mất ngủ/không chợp mắt nổi)! Chú ý 着 đọc zháo!"
      },
      {
        "id": "l044-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với phòng nhỏ chỉ có 2 ghế nhưng lại có 5 vị khách, nói 'Không ngồi xuể / không chứa nổi đâu!' bằng câu nào?",
        "promptZh": "Sức chứa không gian (V得下 / V不下)",
        "promptPinyin": "zuòbuxià / fàngbuxià",
        "audioText": "屋子太小，五个人根本坐不下！",
        "options": [
          {
            "id": "A",
            "text": "屋子太小，五个人根本坐不下！",
            "pinyin": "Wūzi tài xiǎo, wǔ gè rén gēnběn zuòbuxià!",
            "note": "Cấu trúc sức chứa không gian chuẩn: V + 得/不 + 下!"
          },
          {
            "id": "B",
            "text": "五个人不能去下。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "屋子坐不到五个人。",
            "pinyin": "sai bổ ngữ",
            "note": "Dùng 下 chỉ dung tích/không gian chứa!"
          },
          {
            "id": "D",
            "text": "坐不起五个人。",
            "pinyin": "tài chính?",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mọi sức chứa (túi to đựng vừa máy tính không = 装得下吗?; xe 7 chỗ chở nổi 10 người không = 坐不下!) đều dùng ĐÚNG 1 chữ 下!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-045",
    "lessonNumber": 45,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 45: Phân Biệt Đỉnh Cao: Bổ Ngữ Trạng Thái (说得很流利) vs Bổ Ngữ Khả Năng (听得懂)",
    "subtitle": "Tránh nhầm lẫn hai mẫu câu đều mang chữ '得 (de)' ở ngay sau động từ!",
    "grammarFormula": "Trạng thái (Đánh giá chất lượng/mức độ): V + 得 + Adj (có phó từ 很/真/太)  |  Khả năng (Có thể làm được): V + 得 + Kết quả/Xu hướng (KHÔNG có 很!)",
    "keyTakeaway": "KIỂM TRA ĐỔI SANG PHỦ ĐỊNH ĐỂ PHÂN BIỆT NGAY: Phủ định của Trạng thái thêm 不 TRƯỚC TÍNH TỪ (说得不好); Phủ định của Khả năng THAY 得 BẰNG 不 (看不懂 / 听不见)!",
    "focusWords": [
      {
        "zh": "看得清楚 vs 写得很快",
        "pinyin": "kàndeqīngchu / xiě de hěn kuài",
        "hanViet": "KHẢ NĂNG vs TRẠNG THÁI",
        "meaning": "nhìn rõ được vs viết rất nhanh"
      },
      {
        "zh": "来得及 / 来不及",
        "pinyin": "láidejí / láibují",
        "hanViet": "LAI ĐẮC CẬP",
        "meaning": "còn kịp / không kịp nữa"
      },
      {
        "zh": "记得住 / 记不住",
        "pinyin": "jìdezhù / jìbuzhù",
        "hanViet": "KÝ ĐẮC TRỤ",
        "meaning": "nhớ nổi / không nhớ nổi"
      },
      {
        "zh": "拿得动",
        "pinyin": "nádedòng",
        "hanViet": "NÃ ĐẮC ĐỘNG",
        "meaning": "nhấc nổi lên (vật nặng)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你的汉字不仅写得非常漂亮，而且还写得那么快！",
        "pinyin": "Nǐ de Hànzì bùjǐn xiě de fēicháng piàoliang, érqiě hái xiě de nàme kuài!",
        "vi": "Chữ Hán của bạn không những viết cực kỳ đẹp, mà còn viết nhanh đến thế nữa!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "哪里哪里！不过黑板上的生词，你看得清楚、记得住吗？",
        "pinyin": "Nǎlǐ nǎlǐ! Búguò hēibǎn shàng de shēngcí, nǐ kàndeqīngchu, jìdezhù ma?",
        "vi": "Đâu có đâu có! Nhưng từ mới trên bảng bạn nhìn có rõ và nhớ nổi không?"
      }
    ],
    "exercises": [
      {
        "id": "l045-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu nào sau đây là BỔ NGỮ KHẢ NĂNG, câu nào là ĐÁNH GIÁ TRẠNG THÁI?",
        "promptZh": "他跑得很快 vs 他跑得过我",
        "promptPinyin": "trạng thái vs khả năng",
        "audioText": "他跑得很快 vs 他跑得过我",
        "options": [
          {
            "id": "A",
            "text": "他跑得很快 (Trạng thái — đánh giá) • 他跑得过我 (Khả năng — có chạy kịp/thắng nổi tôi không)",
            "pinyin": "có 很 là trạng thái, V得+KQ là khả năng",
            "note": "Phân biệt xuất sắc!"
          },
          {
            "id": "B",
            "text": "Cả hai đều là khả năng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai đều chỉ quá khứ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không câu nào đúng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bổ ngữ khả năng KHÔNG CHẤP NHẬN phó từ 很/非常 đứng giữa 得 và bổ ngữ (*听得很懂 = SAI! Phải nói 很听得懂 hoặc đổi sang 听得很清楚 nếu là trạng thái)!"
      },
      {
        "id": "l045-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chuyển câu khẳng định '这件行李太重了，我拿得动' (Hành lý nặng, tôi nhấc nổi) sang thể PHỦ ĐỊNH ('tôi nhấc không nổi'):",
        "promptZh": "Phủ định hóa Bổ ngữ khả năng vs Trạng thái",
        "promptPinyin": "thay 得 thành 不",
        "audioText": "我拿不动。(Thay trực tiếp chữ 得 bằng chữ 不!)",
        "options": [
          {
            "id": "A",
            "text": "我拿不动。(Thay trực tiếp chữ 得 bằng chữ 不!)",
            "pinyin": "我拿 + 不 + 动",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "我拿得不动。",
            "pinyin": "giữ nguyên 得 rồi nhét 不 sau",
            "note": "SAI! Nói thế thành đánh giá 'nhấc một cách bất động' — sai!"
          },
          {
            "id": "C",
            "text": "我不拿得动。",
            "pinyin": "đưa 不 lên trước động từ",
            "note": "Sai! (Trừ trường hợp câu giả định hoặc hỏi)"
          },
          {
            "id": "D",
            "text": "我没拿得动。",
            "pinyin": "đổi sang 没",
            "note": "Sai cách lập dạng phủ định chuẩn"
          }
        ],
        "correctIndex": 0,
        "explanation": "Dạng hỏi chính phản cũng chỉ lặp phần khẳng-phủ: 你拿得动拿不动？ / 你听得懂听不懂？"
      },
      {
        "id": "l045-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '他打篮球打得很好', phủ định 'Anh ấy chơi bóng rổ KHÔNG HAY' nói thế nào cho chuẩn?",
        "promptZh": "Phủ định Bổ ngữ trạng thái đánh giá",
        "promptPinyin": "dǎ de bù hǎo",
        "audioText": "他打篮球打得不好 / 不怎么样。(Giữ nguyên 得, đặt 不 TRƯỚC tính từ đánh giá!)",
        "options": [
          {
            "id": "A",
            "text": "他打篮球打得不好 / 不怎么样。(Giữ nguyên 得, đặt 不 TRƯỚC tính từ đánh giá!)",
            "pinyin": "打得 + 不 + 好",
            "note": "Chuẩn tuyệt đối!"
          },
          {
            "id": "B",
            "text": "他打篮球打不好。",
            "pinyin": "thay 得 bằng 不 thành 'không chơi tốt nổi' do chấn thương!",
            "note": "Thay đổi hoàn toàn nghĩa câu!"
          },
          {
            "id": "C",
            "text": "他不打篮球打得好。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他打不好了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cực kỳ thú vị: 他看得清楚 (nó nhìn có thể rõ — khả năng) vs 他写得很清楚 (nó viết ra rất rõ ràng — đánh giá chất lượng chữ viết)!"
      },
      {
        "id": "l045-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi khả năng bằng dạng chính phản A不A:",
        "promptVi": "Câu tiếng Trung dài như vậy bạn có thể đọc thông hiểu nổi không?",
        "promptZh": "这么长的中文句子你看得懂看不懂？",
        "promptPinyin": "Zhème cháng de Zhōngwén jùzi nǐ kàndedǒng kànbudǒng?",
        "audioText": "这么长的中文句子你看得懂看不懂？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这么长的中文句子",
            "pinyin": "Zhème cháng de Zhōngwén jùzi"
          },
          {
            "id": "c1",
            "zh": "你",
            "pinyin": "nǐ"
          },
          {
            "id": "c2",
            "zh": "看得懂",
            "pinyin": "kàndedǒng"
          },
          {
            "id": "c3",
            "zh": "看不懂？",
            "pinyin": "kànbudǒng?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这么长的中文句子",
            "pinyin": "Zhème cháng de Zhōngwén jùzi"
          },
          {
            "id": "c2",
            "zh": "看得懂",
            "pinyin": "kàndedǒng"
          },
          {
            "id": "c3",
            "zh": "看不懂？",
            "pinyin": "kànbudǒng?"
          },
          {
            "id": "c1",
            "zh": "你",
            "pinyin": "nǐ"
          }
        ],
        "explanation": "Cấu trúc 'V得R V不R?' (hoặc 'V得R吗?') rất được người Bắc Kinh ưa dùng khi hỏi kiểm tra trực tiếp!"
      },
      {
        "id": "l045-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi đồng nghiệp nói nhanh quá làm bạn không ghi chép theo kịp, cách nói Bổ ngữ khả năng nào ĐÚNG NHẤT?",
        "promptZh": "Không theo kịp / Ghi không nổi",
        "promptPinyin": "jìbuxiàlái / tīngbuliǎo",
        "audioText": "您说得太快了，我记不下来！",
        "options": [
          {
            "id": "A",
            "text": "您说得太快了，我记不下来！",
            "pinyin": "Nín shuō de tài kuài le, wǒ jìbuxiàlái!",
            "note": "Cả hai vế: 说得太快 (trạng thái) + 记不下来 (khả năng)!"
          },
          {
            "id": "B",
            "text": "您说不下来了。",
            "pinyin": "ngược vai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我没记得下来。",
            "pinyin": "sai thì/cấu trúc",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我不记下来得。",
            "pinyin": "loạn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kết hợp linh hoạt Bổ ngữ trạng thái làm nguyên nhân ('Nói quá nhanh') và Bổ ngữ khả năng làm hệ quả ('Ghi không kịp') rất tự nhiên!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-046",
    "lessonNumber": 46,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 46: Câu Kiêm Ngữ & Sai Khiến '让 (ràng)' • '叫 (jiào)' • '请 (qǐng)' • '使 (shǐ)'",
    "subtitle": "Tân ngữ vừa là đích nhận của động từ 1 vừa là chủ thể làm hành động 2!",
    "grammarFormula": "Chủ ngữ + [请/让/叫/派/帮/使] + [Người/Vật (Kiêm ngữ)] + [Hành động/Cảm xúc]",
    "keyTakeaway": "Phân biệt 4 mức độ sắc thái: 请 (mời lịch sự) > 让 (cho phép / bảo nhẹ nhàng / làm cho) > 叫 (sai bảo thẳng thắn) > 使 (văn viết: khiến cho — thường chủ ngữ là sự việc vô tri như 'Việc này khiến tôi rất cảm động: 这件事使我很感动')!",
    "focusWords": [
      {
        "zh": "使 / 让",
        "pinyin": "shǐ / ràng",
        "hanViet": "SỬ / NHƯỢNG",
        "meaning": "khiến cho, làm cho (使 trang trọng văn viết)"
      },
      {
        "zh": "邀请",
        "pinyin": "yāoqǐng",
        "hanViet": "YÊU THỈNH",
        "meaning": "mời trân trọng (dự tiệc/hội nghị)"
      },
      {
        "zh": "鼓励",
        "pinyin": "gǔlì",
        "hanViet": "CỔ LỆ",
        "meaning": "khích lệ, động viên"
      },
      {
        "zh": "感动",
        "pinyin": "gǎndòng",
        "hanViet": "CẢM ĐỘNG",
        "meaning": "cảm động, xúc động"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "谢谢老师一直鼓励我，这让我对学习中文越来越有信心！",
        "pinyin": "Xièxie lǎoshī yìzhí gǔlì wǒ, zhè ràng wǒ duì xuéxí Zhōngwén yuèláiyuè yǒu xìnxīn!",
        "vi": "Em cảm ơn cô luôn khích lệ em, điều này khiến em ngày càng có niềm tin vào việc học tiếng Trung!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "经理让我通知大家，下午三点半请各位到会议室开会。",
        "pinyin": "Jīnglǐ ràng wǒ tōngzhī dàjiā, xiàwǔ sān diǎn bàn qǐng gèwèi dào huìyìshì kāihuì.",
        "vi": "Giám đốc bảo tôi thông báo mọi người, 3 rưỡi chiều mời các anh chị tới phòng họp họp ạ."
      }
    ],
    "exercises": [
      {
        "id": "l046-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận biết tại sao câu '这件事让我很激动' nên dùng 让/使 chứ không dùng 请:",
        "promptZh": "这件事让我很激动",
        "promptPinyin": "Zhè jiàn shì ràng wǒ hěn jīdòng.",
        "audioText": "这件事让我很激动",
        "options": [
          {
            "id": "A",
            "text": "Khi nguyên nhân là SỰ VIỆC gây ra CẢM XÚC ('khiến cho tôi thấy...'), chỉ dùng 让 hoặc 使 (văn viết)!",
            "pinyin": "Sự việc + 让/使 + Người + Cảm xúc",
            "note": "Chuẩn mực HSK 3.0!"
          },
          {
            "id": "B",
            "text": "Dùng 请 mới đúng",
            "pinyin": "请 là mời/nhờ người chủ động",
            "note": "Sự vật không mời người ta cảm động được!"
          },
          {
            "id": "C",
            "text": "Dùng 把",
            "pinyin": "把",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cảm xúc phải đứng trước 让",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẫu câu 'điểm 10' khi viết đoạn văn HSK 4–5: '这件事情让我/使我明白了……' (Chuyện này khiến tôi hiểu ra rằng...)!"
      },
      {
        "id": "l046-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ sai khiến lịch sự nhất khi muốn nhờ sếp/thầy cô kiểm tra giúp bản báo cáo:",
        "promptZh": "___老师帮我看一下这篇作文。",
        "promptPinyin": "___ lǎoshī bāng wǒ kàn yíxià zhè piān zuòwén.",
        "audioText": "请 (qǐng - kính nhờ / xin mời)",
        "options": [
          {
            "id": "A",
            "text": "请 (qǐng - kính nhờ / xin mời)",
            "pinyin": "请",
            "note": "Lịch sự và đúng vai vế 100%!"
          },
          {
            "id": "B",
            "text": "叫 (jiào - sai bảo kẻ dưới/bạn cực thân)",
            "pinyin": "叫",
            "note": "Nói 叫老师 với giọng sai khiến nghe rất hỗn!"
          },
          {
            "id": "C",
            "text": "使 (không dùng cho nhờ người trực tiếp)",
            "pinyin": "使",
            "note": "Sai ngữ dụng"
          },
          {
            "id": "D",
            "text": "被 (bị động)",
            "pinyin": "被",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thang lịch sự từ trên xuống dưới: 邀请 (trang trọng mời) → 请 (lịch sự nhờ/mời) → 让 (bảo/cho phép) → 叫 (kêu/sai)!"
      },
      {
        "id": "l046-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "So sánh động từ 帮忙 vs 帮助 trong câu kiêm ngữ: Điền đúng vào '他___我解决了这个大难题。'",
        "promptZh": "Giúp ai làm xong việc gì",
        "promptPinyin": "bāng / bāngzhù",
        "audioText": "帮 hoặc 帮助 (tuyệt đối CẤM dùng 帮忙 trước 我!)",
        "options": [
          {
            "id": "A",
            "text": "帮 hoặc 帮助 (tuyệt đối CẤM dùng 帮忙 trước 我!)",
            "pinyin": "帮我 / 帮助我 + Động từ 2",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "帮忙我",
            "pinyin": "ly hợp từ không nhận tân ngữ trực tiếp!",
            "note": "Sai kinh điển"
          },
          {
            "id": "C",
            "text": "使我帮忙",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "请帮忙我",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự động từ kiêm ngữ: 帮助 + Ai + Làm gì; 鼓励 + Ai + Làm gì; 安排 (sắp xếp) + Ai + Làm gì!"
      },
      {
        "id": "l046-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu kiêm ngữ văn viết kết hợp cảm xúc:",
        "promptVi": "Cảnh đẹp và món ngon ở đây khiến mọi du khách đều vô cùng ấn tượng.",
        "promptZh": "这里的美景和美食使每位游客都印象深刻。",
        "promptPinyin": "Zhèlǐ de měijǐng hé měishí shǐ měi wèi yóukè dōu yìnxiàng shēnkè.",
        "audioText": "这里的美景和美食使每位游客都印象深刻。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这里的美景和美食",
            "pinyin": "Zhèlǐ de měijǐng hé měishí"
          },
          {
            "id": "c1",
            "zh": "使每位游客",
            "pinyin": "shǐ měi wèi yóukè"
          },
          {
            "id": "c2",
            "zh": "都",
            "pinyin": "dōu"
          },
          {
            "id": "c3",
            "zh": "印象深刻。",
            "pinyin": "yìnxiàng shēnkè."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "使每位游客",
            "pinyin": "shǐ měi wèi yóukè"
          },
          {
            "id": "c0",
            "zh": "这里的美景和美食",
            "pinyin": "Zhèlǐ de měijǐng hé měishí"
          },
          {
            "id": "c3",
            "zh": "印象深刻。",
            "pinyin": "yìnxiàng shēnkè."
          },
          {
            "id": "c2",
            "zh": "都",
            "pinyin": "dōu"
          }
        ],
        "explanation": "Chữ 使 (shǐ) cực kỳ hợp trong bài viết quảng bá du lịch, nghị luận hoặc thư trang trọng HSK 4–6!"
      },
      {
        "id": "l046-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Nếu muốn phủ định ý 'Đừng cho phép em ấy uống nhiều nước lạnh quá!', đặt chữ 别/不要 ở đâu?",
        "promptZh": "Phủ định câu kiêm ngữ 别让...",
        "promptPinyin": "Bié ràng tā...",
        "audioText": "别让他喝太多凉水！(Phủ định đặt TRƯỚC 让, hoặc vào động từ sau tùy nghĩa: 别让 vs 让他别...)",
        "options": [
          {
            "id": "A",
            "text": "别让他喝太多凉水！(Phủ định đặt TRƯỚC 让, hoặc vào động từ sau tùy nghĩa: 别让 vs 让他别...)",
            "pinyin": "Bié ràng tā hē tài duō liángshuǐ!",
            "note": "Khác nhau tinh tế!"
          },
          {
            "id": "B",
            "text": "让他没喝。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "让别他喝。",
            "pinyin": "sai vị trí 别",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他被别喝。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt cực hay: '别让他去' (Đừng để nó đi — cấm bạn cho phép nó đi) vs '让他别去' (Bảo nó là đừng có đi — truyền lời cho nó tự dừng)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-047",
    "lessonNumber": 47,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 47: Cấu Trúc Nhấn Mạnh Cực Hạn '连……也/都……' & '一 + Lượng Từ + 也/都不……'",
    "subtitle": "Nhấn mạnh mức độ cực đoan: 'Ngay cả cái đơn giản nhất cũng không...'",
    "grammarFormula": "Chủ ngữ + 连 + [Thành phần nhấn mạnh] + 也 / 都 + Động từ / Tính từ  |  连 + 一点儿 / 一个 / 一遍 + 也/都 + 不/没 + V",
    "keyTakeaway": "Tư duy cực ấn tượng ở HSK 4: Nếu chủ ngữ tự thực hiện điều ngạc nhiên thì đặt 连 NGAY ĐẦU: '连三岁的小孩都会说谢谢！' (Ngay cả đứa trẻ 3 tuổi còn biết nói cảm ơn!).",
    "focusWords": [
      {
        "zh": "连……都……",
        "pinyin": "lián...dōu...",
        "hanViet": "LIÊN...ĐÔ...",
        "meaning": "ngay cả... cũng... (nhấn cực hạn)"
      },
      {
        "zh": "一点儿也不",
        "pinyin": "yìdiǎnr yě bù",
        "hanViet": "NHẤT ĐIỂM NHI DÃ BẤT",
        "meaning": "một chút cũng không / chẳng hề"
      },
      {
        "zh": "甚至",
        "pinyin": "shènzhì",
        "hanViet": "THẬM CHÍ",
        "meaning": "thậm chí đến mức"
      },
      {
        "zh": "从来不 / 从来没",
        "pinyin": "cónglái bù / méi",
        "hanViet": "TÙNG LAI BẤT",
        "meaning": "từ trước tới nay chưa bao giờ"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "他最近太忙了，昨天连晚饭都没吃就去加班了！",
        "pinyin": "Tā zuìjìn tài máng le, zuótiān lián wǎnfàn dōu méi chī jiù qù jiābān le!",
        "vi": "Dạo này anh ấy bận quá, hôm qua ngay cả bữa tối cũng chưa ăn đã đi tăng ca rồi!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "天哪！这个汉字那么简单，我怎么连怎么写都忘了呢？",
        "pinyin": "Tiān na! Zhège Hànzì nàme jiǎndān, wǒ zěnme lián zěnme xiě dōu wàng le ne?",
        "vi": "Trời ơi! Chữ Hán này đơn giản thế mà sao mình lại quên luôn cả cách viết thế nhỉ?"
      }
    ],
    "exercises": [
      {
        "id": "l047-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và cảm nhận chức năng nhấn mạnh cực đoan trong '他一分钱都没有':",
        "promptZh": "他一分钱都没有",
        "promptPinyin": "Tā yì fēn qián dōu méiyǒu.",
        "audioText": "他一分钱都没有",
        "options": [
          {
            "id": "A",
            "text": "Nhấn không còn lấy một xu dính túi ('Chẳng có nổi lấy một đồng nào')",
            "pinyin": "Nhấn mạnh phủ định 100%",
            "note": "Chuẩn xác tuyệt đối!"
          },
          {
            "id": "B",
            "text": "Chỉ có một đồng tiền xu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Có rất nhiều tiền lẻ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Mới tiêu hết một xu",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khung '一 + Lượng từ + Danh từ + 也/都 + 不/没 + Động từ' tạo sức nặng tuyệt đối: 一句话也不想说, 一口水也没喝, 一次也没迟到!"
      },
      {
        "id": "l047-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu hoàn chỉnh đúng quy tắc ghép cặp của chữ 连 (cảnh giác thiếu 都/也 ở vế sau!):",
        "promptZh": "Khung cặp đôi bất biến 连……都/也……",
        "promptPinyin": "bắt buộc có 都 hoặc 也",
        "audioText": "今天的天气真奇怪，连我爷爷都觉得太热了。",
        "options": [
          {
            "id": "A",
            "text": "今天的天气真奇怪，连我爷爷都觉得太热了。",
            "pinyin": "lián...dōu...",
            "note": "Có đủ bộ đôi 连 + Chủ thể + 都!"
          },
          {
            "id": "B",
            "text": "连我爷爷觉得太热了。",
            "pinyin": "thiếu mất 都 hoặc 也!",
            "note": "LỖI BỎ SÓT CẶP HÔ ỨNG!"
          },
          {
            "id": "C",
            "text": "我连太热了都觉得。",
            "pinyin": "nhấn sai thành phần",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "都连我爷爷热了。",
            "pinyin": "ngược vị trí 连 và 都",
            "note": "Sai!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đừng bao giờ tách rời đôi bạn thân '连……都/也……': sau 连 là đối tượng nhấn mạnh, ngay sau đó PHẢI đón bằng 都 hoặc 也!"
      },
      {
        "id": "l047-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi muốn nhấn mạnh bản thân HÀNH ĐỘNG ĐÓ thậm chí cũng không làm ('Anh ta đến nhìn cũng chẳng thèm nhìn lấy 1 cái'), dùng mẫu nào?",
        "promptZh": "连看都不看 / 看也不看",
        "promptPinyin": "V + 都/也 + 不 + V",
        "audioText": "他连看都不看一眼！(HOẶC 他看也不看)",
        "options": [
          {
            "id": "A",
            "text": "他连看都不看一眼！(HOẶC 他看也不看)",
            "pinyin": "连 + V + 都/也 + 不 + V",
            "note": "Siêu tự nhiên và đắt giá!"
          },
          {
            "id": "B",
            "text": "他连不看都不。",
            "pinyin": "loạn từ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "他都不连看。",
            "pinyin": "đảo sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "连他没看。",
            "pinyin": "nghĩa thành 'ngay cả anh ta' chứ không nhấn hành động 'nhìn'",
            "note": "Khác trọng tâm!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Di chuyển chữ 连 lên ngay trước thành phần bạn muốn làm nổi bật: 连我都不知道 (Ngay cả TÔI còn không biết) vs 我连他的名字都不知道 (Tôi ngay cả TÊN NÓ còn không biết)!"
      },
      {
        "id": "l047-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phủ định tuyệt đối với 一点儿 cũng không:",
        "promptVi": "Chủ đề bài tập mới này khó chút nào không? Chút xíu cũng không khó!",
        "promptZh": "这道3.0新题其实一点儿也不难！",
        "promptPinyin": "Yìdiǎnr yě bù nán!",
        "audioText": "这道3.0新题其实一点儿也不难！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这道3.0新题",
            "pinyin": "Zhè dào 3.0 xīntí"
          },
          {
            "id": "c1",
            "zh": "其实",
            "pinyin": "qíshí"
          },
          {
            "id": "c2",
            "zh": "一点儿",
            "pinyin": "yìdiǎnr"
          },
          {
            "id": "c3",
            "zh": "也不难！",
            "pinyin": "yě bù nán!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "其实",
            "pinyin": "qíshí"
          },
          {
            "id": "c3",
            "zh": "也不难！",
            "pinyin": "yě bù nán!"
          },
          {
            "id": "c0",
            "zh": "这道3.0新题",
            "pinyin": "Zhè dào 3.0 xīntí"
          },
          {
            "id": "c2",
            "zh": "一点儿",
            "pinyin": "yìdiǎnr"
          }
        ],
        "explanation": "Cấu trúc '一点儿 + 也/都 + 不 + Adj' rất dễ dùng để trấn an hoặc khẳng định cực chắc."
      },
      {
        "id": "l047-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Chú ấy từ trước đến giờ chưa từng uống một giọt rượu nào cả', câu nào đầy đủ sắc thái nhấn nhất?",
        "promptZh": "Kết hợp 从来没 + 一口 cũng không",
        "promptPinyin": "cónglái méi...",
        "audioText": "他从来没喝过一口酒，连啤酒也不喝。",
        "options": [
          {
            "id": "A",
            "text": "他从来没喝过一口酒，连啤酒也不喝。",
            "pinyin": "cónglái méi...lián...yě bù hē",
            "note": "Đỉnh cao văn phong bản xứ!"
          },
          {
            "id": "B",
            "text": "他从来不一口喝。",
            "pinyin": "thiếu tân ngữ & vị trí 一口 sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "连酒他不喝从来。",
            "pinyin": "loạn trật tự",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他喝不一口酒从来。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý nhỏ HSK 4: 从来不 + V (thói quen nguyên tắc: không bao giờ uống rượu) vs 从来没 + V + 过 (trải nghiệm: chưa từng uống bao giờ)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-048",
    "lessonNumber": 48,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Giới từ học thuật 3.0",
    "title": "Bài 48: Bộ Giới Từ Góc Nhìn & Quan Hệ '对……来说' • '对……感兴趣' • '对于 / 关于'",
    "subtitle": "Phân biệt rõ 'Về chủ đề...' (关于) vs 'Đối với...' (对于 / 对) để viết luận cực chuẩn",
    "grammarFormula": "对 + [Ai/Nhóm] + 来说 (Đối với ai mà nói)  |  对 + [Gì] + 感兴趣 (Hứng thú với...)  |  关于 = Về (tên sách/chủ đề) vs 对于 = Đối với (thái độ)",
    "keyTakeaway": "CẢM BẪY HSK 4–5 HAY THI NHẤT: CẤM NÓI '*我对足球很兴趣' (sai từ loại vì 兴趣 là Danh từ!) — phải nói: 我对足球【很感兴趣】hoặc 我对足球【很有兴趣】!",
    "focusWords": [
      {
        "zh": "对……来说",
        "pinyin": "duì...láishuō",
        "hanViet": "ĐỐI...LAI THUYẾT",
        "meaning": "đối với (ai) mà nói"
      },
      {
        "zh": "对……感兴趣",
        "pinyin": "duì...gǎn xìngqù",
        "hanViet": "ĐỐI...CẢM HỨNG THÚ",
        "meaning": "có hứng thú đối với"
      },
      {
        "zh": "关于 vs 对于",
        "pinyin": "guānyú vs duìyú",
        "hanViet": "QUAN Ư / ĐỐI Ư",
        "meaning": "về vấn đề (tiêu đề/phạm vi) vs đối với (thái độ/cách xử lý)"
      },
      {
        "zh": "有帮助",
        "pinyin": "yǒu bāngzhù",
        "hanViet": "HỮU BANG TRỢ",
        "meaning": "có ích / giúp ích cho"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "对我来说，关于中国历史和茶文化的书特别吸引人。",
        "pinyin": "Duì wǒ láishuō, guānyú Zhōngguó lìshǐ hé chá wénhuà de shū tèbié xīyǐnrén.",
        "vi": "Đối với tôi mà nói, những cuốn sách về lịch sử và văn hóa trà Trung Hoa đặc biệt thu hút."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！多阅读对提高汉语水平非常有帮助，我现在越来越感兴趣了！",
        "pinyin": "Duì! Duō yuèdú duì tígāo Hànyǔ shuǐpíng fēicháng yǒu bāngzhù, wǒ xiànzài yuèláiyuè gǎn xìngqù le!",
        "vi": "Đúng vậy! Đọc nhiều sách rất có ích đối với việc nâng cao trình độ Hán ngữ, giờ mình càng lúc càng thấy hứng thú rồi!"
      }
    ],
    "exercises": [
      {
        "id": "l048-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu nhận xét khả năng và kiểm tra lỗi dùng từ 兴趣 dưới đây:",
        "promptZh": "我对音乐很感兴趣",
        "promptPinyin": "Wǒ duì yīnyuè hěn gǎn xìngqù.",
        "audioText": "我对音乐很感兴趣",
        "options": [
          {
            "id": "A",
            "text": "Phải là '很感兴趣' hoặc '很有兴趣'; tuyệt đối không ghép trực tiếp '很 + 兴趣' vì 兴趣 là Danh từ!",
            "pinyin": "很 + 感兴趣 / 有兴趣",
            "note": "Bẫy hay rớt điểm #1 của 兴趣!"
          },
          {
            "id": "B",
            "text": "Phải là 对音乐很兴趣",
            "pinyin": "sai",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "Phải đổi 对 thành 给",
            "pinyin": "sai",
            "note": "Sai giới từ"
          },
          {
            "id": "D",
            "text": "兴趣 là tính từ",
            "pinyin": "sai",
            "note": "Không phải tính từ"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu muốn thêm chữ 'nhất / đặc biệt / rất' cho danh từ 兴趣, dùng 有 cực mượt: '最有兴趣' / '非常有兴趣' hoặc dùng cụm động từ '最感兴趣'!"
      },
      {
        "id": "l048-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng giới từ đặt làm TÊN ĐỀ TÀI/TIÊU ĐỀ BÀI BÁO hoặc 'một cuốn sách viết VỀ sức khỏe':",
        "promptZh": "这是一本___儿童健康的书。",
        "promptPinyin": "Zhè shì yì běn ___ értóng jiànkāng de shū.",
        "audioText": "关于 (bổ nghĩa chủ đề cuốn sách/bài viết với chữ 的)",
        "options": [
          {
            "id": "A",
            "text": "关于 (bổ nghĩa chủ đề cuốn sách/bài viết với chữ 的)",
            "pinyin": "关于...的书",
            "note": "Chỉ có 关于 dùng làm tên sách/tiêu đề được!"
          },
          {
            "id": "B",
            "text": "对于 (chỉ nêu thái độ đối với đối tượng)",
            "pinyin": "对于",
            "note": "Không dùng *对于...的书 trong định ngữ đề tài!"
          },
          {
            "id": "C",
            "text": "对来说",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "按照",
            "pinyin": "theo",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo vàng giữa 关于 và 对于: ① Làm tiêu đề bài báo/cuốn sách (关于环境保护的文章) → CHỈ DÙNG 关于; ② Đưa ra thái độ/chủ thể (对于这件事, 我有不同看法) → dùng 对于 (hoặc 对)!"
      },
      {
        "id": "l048-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Đối với học sinh tiểu học mà nói, bảo vệ mắt là quan trọng nhất', chọn cấu trúc khung đúng:",
        "promptZh": "Cấu trúc đưa góc nhìn cá nhân",
        "promptPinyin": "duì...láishuō",
        "audioText": "对小学生来说，保护眼睛最重要。",
        "options": [
          {
            "id": "A",
            "text": "对小学生来说，保护眼睛最重要。",
            "pinyin": "Duì xiǎoxuéshēng láishuō, bǎohù yǎnjing zuì zhòngyào.",
            "note": "Đúng chuẩn 对 + Chủ thể + 来说!"
          },
          {
            "id": "B",
            "text": "关于小学生来说，...",
            "pinyin": "sai chữ 关于",
            "note": "KHÔNG bao giờ ghép *关于...来说!"
          },
          {
            "id": "C",
            "text": "比小学生来说",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "在小学生来看",
            "pinyin": "sai",
            "note": "Trong tiếng Trung chỉ có 对...来说 hoặc 在...看来 (theo góc nhìn của...)!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cặp đồng nghĩa siêu hay khi viết văn nghị luận HSK 5–6: 对……来说 (đối với... mà nói) & 在……看来 (theo quan điểm của...)!"
      },
      {
        "id": "l048-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nêu tác động tích cực bằng giới từ 对:",
        "promptVi": "Kiên trì tập thể dục mỗi ngày rất tốt cho sức khỏe cơ thể.",
        "promptZh": "每天坚持锻炼对身体健康很有好处。",
        "promptPinyin": "Měitiān jiānchí duànliàn duì shēntǐ jiànkāng hěn yǒu hǎochu.",
        "audioText": "每天坚持锻炼对身体健康很有好处。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "每天坚持锻炼",
            "pinyin": "Měitiān jiānchí duànliàn"
          },
          {
            "id": "c1",
            "zh": "对身体健康",
            "pinyin": "duì shēntǐ jiànkāng"
          },
          {
            "id": "c2",
            "zh": "很有",
            "pinyin": "hěn yǒu"
          },
          {
            "id": "c3",
            "zh": "好处。",
            "pinyin": "hǎochu."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "对身体健康",
            "pinyin": "duì shēntǐ jiànkāng"
          },
          {
            "id": "c0",
            "zh": "每天坚持锻炼",
            "pinyin": "Měitiān jiānchí duànliàn"
          },
          {
            "id": "c2",
            "zh": "很有",
            "pinyin": "hěn yǒu"
          },
          {
            "id": "c3",
            "zh": "好处。",
            "pinyin": "hǎochu."
          }
        ],
        "explanation": "Kết cấu chuẩn: [Hành động tốt] + 对 + [Đối tượng] + 很有帮助 / 很有好处 / 有影响!"
      },
      {
        "id": "l048-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Mẹ đối xử với tôi rất tốt / Bố rất quan tâm tới việc học của con', giới từ 对 ở đây đứng đâu?",
        "promptZh": "Đối xử với ai như thế nào",
        "promptPinyin": "duì + Ai + hěn hǎo / gùān xīn",
        "audioText": "妈妈对我非常好，也很关心我的学习。",
        "options": [
          {
            "id": "A",
            "text": "妈妈对我非常好，也很关心我的学习。",
            "pinyin": "đối xử / hướng về ai: 对 + Người + 很好",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "妈妈好对我的。",
            "pinyin": "sai vị trí",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "妈妈把我很好。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "妈妈给我好。",
            "pinyin": "nghĩa bị méo",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luôn ghi nhớ: Hễ có hướng tác động tâm lý/thái độ (tốt với ai 对他好, nghiêm khắc với ai 对他严格, lịch sự với khách 对客人热情) → ĐẶT 对 + ĐỐI TƯỢNG lên TRƯỚC tính từ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-049",
    "lessonNumber": 49,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Liên từ học thuật 3.0",
    "title": "Bài 49: Điều Kiện ĐỦ '只要……就……' vs Điều Kiện CẦN DUY NHẤT '只有……才……'",
    "subtitle": "Cặp câu điều kiện 'ăn điểm' cao nhất trong đề thi HSK 4 & 5",
    "grammarFormula": "只要 A，就 B (CHỈ CẦN A, thì B — điều kiện dễ thỏa mãn, kết quả tất nhiên)  |  只有 A，才 B (CHỈ CÓ A, mới B — điều kiện DUY NHẤT không thể thay bằng cái khác!)",
    "keyTakeaway": "CẤM GỘP LỆCH CẶP: 只要 PHẢI đi với 就; 只有 PHẢI đi với 才! (SAI: *只要努力就能? Đúng! | *只要努力才? SAI! | *只有努力就? SAI!)",
    "focusWords": [
      {
        "zh": "只要……就……",
        "pinyin": "zhǐyào...jiù...",
        "hanViet": "CHỈ YẾU...TỰU",
        "meaning": "chỉ cần..., thì..."
      },
      {
        "zh": "只有……才……",
        "pinyin": "zhǐyǒu...cái...",
        "hanViet": "CHỈ HỮU...TÀI",
        "meaning": "chỉ có..., mới..."
      },
      {
        "zh": "努力",
        "pinyin": "nǔlì",
        "hanViet": "NỖ LỰC",
        "meaning": "nỗ lực, cố gắng"
      },
      {
        "zh": "取得好成绩",
        "pinyin": "qǔdé hǎo chéngjì",
        "hanViet": "THỦ ĐẮC HẢO THÀNH TÍCH",
        "meaning": "đạt được thành tích tốt"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "想学好一门外语，只要每天多听多说，水平就会提高得很快！",
        "pinyin": "Xiǎng xuéhǎo yì mén wàiyǔ, zhǐyào měitiān duō tīng duō shuō, shuǐpíng jiù huì tígāo de hěn kuài!",
        "vi": "Muốn học tốt một ngoại ngữ, chỉ cần mỗi ngày nghe nhiều nói nhiều thì trình độ sẽ tiến bộ rất nhanh!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "没错！而且只有不怕说错、勇敢开口的人，才能真正说得像母语者一样流利。",
        "pinyin": "Méicuò! Érqiě zhǐyǒu bú pà shuōcuò, yǒnggǎn kāikǒu de rén, cái néng zhēnzhèng shuō de xiàng mǔyǔzhě yíyàng liúlì.",
        "vi": "Chuẩn luôn! Hơn nữa chỉ có người không sợ nói sai, dám mở miệng mới thực sự nói lưu loát như người bản ngữ được."
      }
    ],
    "exercises": [
      {
        "id": "l049-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận biết sự khác biệt logic giữa '只要有钱就能买到' và '只有在这里才能买到':",
        "promptZh": "只有在这家店才能买到",
        "promptPinyin": "Zhǐyǒu zài zhè jiā diàn cái néng mǎidào.",
        "audioText": "只有在这家店才能买到",
        "options": [
          {
            "id": "A",
            "text": "只有…才… nhấn mạnh TÍNH ĐỘC QUYỀN DUY NHẤT ('Chỉ riêng ở tiệm này MỚI mua được, chỗ khác không có!')",
            "pinyin": "Điều kiện duy nhất = 只有…才…",
            "note": "Phân tích cực chuẩn!"
          },
          {
            "id": "B",
            "text": "Tiệm nào cũng mua được miễn có tiền",
            "pinyin": "là ý 只要",
            "note": "Ngược lại"
          },
          {
            "id": "C",
            "text": "Không liên quan điều kiện",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phải bỏ 才 mới đúng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi muốn nhấn yếu tố ĐỘC TÔN/KHẮT KHE (phải trên 18 tuổi mới được thi bằng lái, chỉ có bác sĩ chuyên khoa mới chữa được) → BẮT BUỘC 只有…才…!"
      },
      {
        "id": "l049-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cặp liên từ ghép chuẩn 100% không bị lệch đôi:",
        "promptZh": "___按时吃完药好好休息，病___很快就会好起来。",
        "promptPinyin": "___ ànshí chīwán yào hǎohao xiūxi, bìng ___ hěn kuài jiù huì hǎo qǐlái.",
        "audioText": "只要……就……",
        "options": [
          {
            "id": "A",
            "text": "只要……就……",
            "pinyin": "zhǐyào...jiù...",
            "note": "Điều kiện đủ dễ thực hiện + vế sau đã có '就' đón sẵn!"
          },
          {
            "id": "B",
            "text": "只有……就……",
            "pinyin": "lệch cặp",
            "note": "SAI CẶP ĐÔI!"
          },
          {
            "id": "C",
            "text": "只要……才……",
            "pinyin": "lệch cặp",
            "note": "SAI CẶP ĐÔI!"
          },
          {
            "id": "D",
            "text": "虽然……就……",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong đề thi đục lỗ HSK 4–5, chỉ cần nhìn thấy chữ 才 ở vế 2 là khoanh ngay 只有 (hoặc 除非 nếu là trừ phi); thấy 就 thường chọn 只要 / 如果!"
      },
      {
        "id": "l049-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu câu nói dùng 只有…才… với HAI CHỦ NGỮ KHÁC NHAU (VD: Chỉ khi cô giáo đồng ý, chúng ta mới được vào), chữ 才 đặt ở đâu?",
        "promptZh": "Vị trí của 才 và 就 khi khác chủ ngữ",
        "promptPinyin": "chủ ngữ 2 trước 才",
        "audioText": "只有老师同意，我们才能进去。(Chủ ngữ 2 đứng TRƯỚC 才!)",
        "options": [
          {
            "id": "A",
            "text": "只有老师同意，我们才能进去。(Chủ ngữ 2 đứng TRƯỚC 才!)",
            "pinyin": "只有 + S1 + V1，S2 + 才 + V2",
            "note": "Chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "只有老师同意，才我们能进去。",
            "pinyin": "đặt 才 trước Chủ ngữ 2",
            "note": "SAI NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "老师只有同意我们才能。",
            "pinyin": "loạn vị trí",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "只有老师同意我们才了。",
            "pinyin": "dùng thừa 了",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhưng nếu hai vế CÙNG CHỦ NGỮ hoặc chủ ngữ đứng ở đầu: 只有她才明白 (Chỉ có CÔ ẤY mới hiểu) — chữ 才 vẫn ngay sau chủ thể!"
      },
      {
        "id": "l049-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu điều kiện cần duy nhất HSK 3.0:",
        "promptVi": "Chỉ có kiên trì luyện tập hàng ngày mới có thể nhớ chắc 2,200 chữ Hán.",
        "promptZh": "只有坚持每天练习，才能记住两千多个汉字。",
        "promptPinyin": "Zhǐyǒu jiānchí měitiān liànxí, cái néng jìzhù liǎngqiān èrbǎi gè cíyǔ.",
        "audioText": "只有坚持每天练习，才能记住两千多个汉字。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只有坚持每天练习，",
            "pinyin": "Zhǐyǒu jiānchí měitiān liànxí,"
          },
          {
            "id": "c1",
            "zh": "才能",
            "pinyin": "cái néng"
          },
          {
            "id": "c2",
            "zh": "记住",
            "pinyin": "jìzhù"
          },
          {
            "id": "c3",
            "zh": "两千多个汉字。",
            "pinyin": "liǎngqiān duō gè Hànzì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "记住",
            "pinyin": "jìzhù"
          },
          {
            "id": "c1",
            "zh": "才能",
            "pinyin": "cái néng"
          },
          {
            "id": "c0",
            "zh": "只有坚持每天练习，",
            "pinyin": "Zhǐyǒu jiānchí měitiān liànxí,"
          },
          {
            "id": "c3",
            "zh": "两千多个汉字。",
            "pinyin": "liǎngqiān duō gè Hànzì."
          }
        ],
        "explanation": "Luyện cụm '只有…，才能…' là mẫu câu vàng nâng tầm bài nói và bài viết lên Bậc 5–6!"
      },
      {
        "id": "l049-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với câu 'Chỉ cần bạn thích, quyển sách này tôi tặng cho bạn luôn!', diễn đạt thế nào?",
        "promptZh": "Điều kiện dễ thoải mái",
        "promptPinyin": "zhǐyào nǐ xǐhuan...",
        "audioText": "只要你喜欢，这本书我就送给你！",
        "options": [
          {
            "id": "A",
            "text": "只要你喜欢，这本书我就送给你！",
            "pinyin": "Zhǐyào nǐ xǐhuan, zhè běn shū wǒ jiù sòng gěi nǐ!",
            "note": "Chân thành, tự nhiên và chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "只有你喜欢我才送给你。",
            "pinyin": "nghe cực kỳ nặng nề ép buộc",
            "note": "Sai sắc thái!"
          },
          {
            "id": "C",
            "text": "不管你喜欢，我送你。",
            "pinyin": "ngược nghĩa 'bất kể bạn có thích hay không'",
            "note": "Sai ý!"
          },
          {
            "id": "D",
            "text": "既然你喜欢所以送你。",
            "pinyin": "sai cặp",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Sắc thái nhẹ nhàng hào phóng ('chỉ cần bạn thích là được ngay') luôn thuộc về 只要…就…!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-050",
    "lessonNumber": 50,
    "band": 4,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Liên từ học thuật 3.0",
    "title": "Bài 50: Cấu Trúc Nhượng Bộ & Vô Điều Kiện '无论 / 不管……都……' & '即使……也……'",
    "subtitle": "Diễn đạt sự quyết tâm tuyệt đối: 'Bất kể thế nào / Cho dù ra sao cũng vẫn làm!'",
    "grammarFormula": "无论 / 不管 + [A hay B / từ nghi vấn 怎么/什么/多么/哪儿]，S + 都 / 也 + V  |  即使 + [Giả định khắc nghiệt]，S + 也 + V",
    "keyTakeaway": "MẸO VÀNG VẾ 1 CỦA 无论/不管: Phía sau 不管/无论 BẮT BUỘC PHẢI CÓ 'sự lựa chọn/nghi vấn' (比如: 不管好坏, 不管是不是, 不管怎么难, 无论刮风还是下雨) — KHÔNG ĐƯỢC nói câu khẳng định đơn thuần kiểu '*不管明天很冷'!",
    "focusWords": [
      {
        "zh": "无论 / 不管",
        "pinyin": "wúlùn / bùguǎn",
        "hanViet": "VÔ LUẬN / BẤT QUẢN",
        "meaning": "bất luận / bất kể thế nào (无论 văn viết, 不管 khẩu ngữ)"
      },
      {
        "zh": "即使……也……",
        "pinyin": "jíshǐ...yě...",
        "hanViet": "TỨC SỬ...DÃ...",
        "meaning": "cho dù... cũng vẫn... (tình huống giả sử chưa có thật)"
      },
      {
        "zh": "尽管……还是……",
        "pinyin": "jǐnguǎn...háishi...",
        "hanViet": "TẬN QUẢN...HOÀN THỊ",
        "meaning": "mặc dù sự thật là... vẫn..."
      },
      {
        "zh": "多么",
        "pinyin": "duōme",
        "hanViet": "ĐA MA",
        "meaning": "biết bao nhiêu (bất kể khó ĐẾN ĐÂU = 无论多么难)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "不管工作有多忙，每天晚上我都会陪孩子看半个小时书。",
        "pinyin": "Bùguǎn gōngzuò yǒu duō máng, měitiān wǎnshang wǒ dōu huì péi háizi kàn bàn gè xiǎoshí shū.",
        "vi": "Bất kể công việc có bận rộn tới đâu, mỗi tối tôi đều dành nửa tiếng đọc sách cùng con."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "哪怕遇到再大的困难，只要大家团结一致，即使环境再苦也能克服！",
        "pinyin": "Nǎpà yùdào zài dà de kùnnan, zhǐyào dàjiā tuánjié yízhì, jíshǐ huánjìng zài kǔ yě néng kèfú!",
        "vi": "Dẫu có gặp khó khăn lớn đến mấy, chỉ cần mọi người đoàn kết một lòng, cho dù hoàn cảnh khắc nghiệt nữa cũng vượt qua được!"
      }
    ],
    "exercises": [
      {
        "id": "l050-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu sau và nhận ra lỗi NGHIÊM TRỌNG nhất khi dùng 不管:",
        "promptZh": "*不管天气很冷，我都要去跑步。",
        "promptPinyin": "bùguǎn cần nghi vấn/lựa chọn",
        "audioText": "*不管天气很冷，我都要去跑步。",
        "options": [
          {
            "id": "A",
            "text": "Sai vế đầu! Sau 不管 phải có 2 khả năng hoặc từ nghi vấn (như 不管天气有多冷 / 不管冷不冷), không đặt '很冷' cố định!",
            "pinyin": "Sau 不管 cần '多/还是/A不A/什么/怎么'",
            "note": "Đỉnh cao phân biệt HSK 4–5!"
          },
          {
            "id": "B",
            "text": "Sai chữ 都",
            "pinyin": "sai",
            "note": "Vế sau có 都 là đúng"
          },
          {
            "id": "C",
            "text": "Không dùng với thời tiết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câu trên hoàn toàn đúng",
            "pinyin": "sai",
            "note": "CẤM nói *不管很冷!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu điều kiện đó là SỰ THẬT ĐÃ XẢY RA CỐ ĐỊNH ('Mặc dù trời rất lạnh'), phải dùng 虽然 hoặc 尽管, TUYỆT ĐỐI KHÔNG dùng 不管/无论!"
      },
      {
        "id": "l050-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng cặp để phân biệt giữa SỰ THẬT THỰC TẾ ('Mặc dù hôm qua đã mưa to...') vs GIẢ ĐỊNH TƯƠNG LAI ('Cho dù ngày mai có bão...'):",
        "promptZh": "Phân biệt 尽管 vs 即使",
        "promptPinyin": "thực tế vs giả định",
        "audioText": "Thực tế dùng 尽管……但是/还是…… | Giả định chưa chắc xảy ra dùng 即使……也……",
        "options": [
          {
            "id": "A",
            "text": "Thực tế dùng 尽管……但是/还是…… | Giả định chưa chắc xảy ra dùng 即使……也……",
            "pinyin": "尽管 (thật) vs 即使 (giả định)",
            "note": "Chuẩn học thuật 100%!"
          },
          {
            "id": "B",
            "text": "Hai từ dùng chung hệt nhau",
            "pinyin": "sai",
            "note": "Vế giả định dùng 即使, vế thực dùng 尽管/虽然!"
          },
          {
            "id": "C",
            "text": "尽管 đi với 就",
            "pinyin": "sai cặp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "即使 đi với 所以",
            "pinyin": "sai cặp",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kiểm tra nhanh trên câu: '即使明天地球停止转动, 我也爱你' (giả định tưởng tượng → 即使...也...); '尽管身体不太舒服, 他还是来上课了' (thực tế sáng nay → 尽管...还是...)!"
      },
      {
        "id": "l050-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '无论刮风___下雨，我们都要按时出发', chữ còn thiếu ở giữa 2 lựa chọn là gì?",
        "promptZh": "Cấu trúc ghép đôi trong 无论/不管",
        "promptPinyin": "háishi chứ không dùng 或者!",
        "audioText": "还是 (dù ở câu kể có dấu chấm vẫn PHẢI dùng 还是 sau 无论/不管!)",
        "options": [
          {
            "id": "A",
            "text": "还是 (dù ở câu kể có dấu chấm vẫn PHẢI dùng 还是 sau 无论/不管!)",
            "pinyin": "无论 A 还是 B，都...",
            "note": "Bẫy HSK 5 cực hay!"
          },
          {
            "id": "B",
            "text": "或者 (cấm dùng sau 无论/不管)",
            "pinyin": "或者",
            "note": "Bị sập bẫy ngay! Dù là câu trần thuật, sau 不管 luôn mang yếu tố bất định nên phải là 还是!"
          },
          {
            "id": "C",
            "text": "而且",
            "pinyin": "而且",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "所以",
            "pinyin": "所以",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ luôn bộ kết hợp vàng: 不管 + A 还是 B + 都... | 不管 + A 不 A + 都... | 无论 + 多(么) Adj + 都...!"
      },
      {
        "id": "l050-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu khẳng định ý chí mạnh mẽ với 无论...都...:",
        "promptVi": "Bất luận bạn đưa ra quyết định gì đi chăng nữa, chúng tôi đều ủng hộ bạn.",
        "promptZh": "无论你做出什么决定，我们都支持你。",
        "promptPinyin": "Wúlùn nǐ zuòchū shénme juédìng, wǒmen dōu zhīchí nǐ.",
        "audioText": "无论你做出什么决定，我们都支持你。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "无论你做出",
            "pinyin": "Wúlùn nǐ zuòchū"
          },
          {
            "id": "c1",
            "zh": "什么决定，",
            "pinyin": "shénme juédìng,"
          },
          {
            "id": "c2",
            "zh": "我们都",
            "pinyin": "wǒmen dōu"
          },
          {
            "id": "c3",
            "zh": "支持你。",
            "pinyin": "zhīchí nǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "我们都",
            "pinyin": "wǒmen dōu"
          },
          {
            "id": "c3",
            "zh": "支持你。",
            "pinyin": "zhīchí nǐ."
          },
          {
            "id": "c0",
            "zh": "无论你做出",
            "pinyin": "Wúlùn nǐ zuòchū"
          },
          {
            "id": "c1",
            "zh": "什么决定，",
            "pinyin": "shénme juédìng,"
          }
        ],
        "explanation": "Chữ 什么 nằm ngay trong cụm đối tượng của động từ (做出什么决定), rất gọn và giàu sức thuyết phục!"
      },
      {
        "id": "l050-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Cho dù tôi có nói hết sự thật, cậu ấy cũng chưa chắc đã tin đâu', câu nào chuẩn nhất?",
        "promptZh": "Giả định nhượng bộ với 即使...也...",
        "promptPinyin": "jíshǐ...yě bù yídìng",
        "audioText": "即使我把真相说出来，他也不一定会相信。",
        "options": [
          {
            "id": "A",
            "text": "即使我把真相说出来，他也不一定会相信。",
            "pinyin": "Jíshǐ wǒ bǎ zhēnxiàng shuō chūlái, tā yě bù yídìng huì xiāngxìn.",
            "note": "Cực kỳ xuất sắc (即使 + 把 + 出来 + 也 + 不一定)!"
          },
          {
            "id": "B",
            "text": "虽然我把真相说，他都信。",
            "pinyin": "sai logic & cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "尽管我就说真相他也不信。",
            "pinyin": "sai cặp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "无论我说真相，所以他信。",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cụm 不一定 (chưa chắc) đứng ngay sau 也 tạo giọng văn uyển chuyển tuyệt vời trong Bậc 5–6!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-051",
    "lessonNumber": 51,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Liên từ học thuật 3.0",
    "title": "Bài 51: Nhân Quả Suy Luận '既然……就……' & '由于……因此……'",
    "subtitle": "Khác biệt giữa giải thích nguyên nhân thuần túy (因为) và lập luận 'Một khi đã thế rồi thì...' (既然)",
    "grammarFormula": "既然 [Sự thật đã rõ], (那么) Chủ ngữ + 就 [Suy ra hành động hợp lý]  |  由于 [Nguyên nhân khách quan văn viết]，因此 / 因而 [Hệ quả]",
    "keyTakeaway": "CẢM NHẬN SỰ KHÁC BIỆT: 因为 chỉ giải thích lý do; còn 既然 dùng SỰ VIỆC ĐÃ XẢY RA trước mắt làm cái cớ để KHUYÊN NHỦ / QUYẾT ĐỊNH việc nên làm ở vế sau (thường đi với nên/hãy/吧)!",
    "focusWords": [
      {
        "zh": "既然……就……",
        "pinyin": "jìrán...jiù...",
        "hanViet": "KÝ NHIÊN...TỰU",
        "meaning": "một khi đã..., vậy thì..."
      },
      {
        "zh": "由于……因此……",
        "pinyin": "yóuyú...yīncǐ...",
        "hanViet": "DO Ư...NHÂN THỬ",
        "meaning": "do bởi..., cho nên / vì thế... (văn viết/tin tức)"
      },
      {
        "zh": "可见",
        "pinyin": "kějiàn",
        "hanViet": "KHẢ KIẾN",
        "meaning": "có thể thấy rằng (chốt luận điểm)"
      },
      {
        "zh": "于是",
        "pinyin": "yúshì",
        "hanViet": "Ư THỊ",
        "meaning": "thế là, bèn (tiếp nối tình huống)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "既然大家对这个方案都没有意见，那我们就按计划执行吧！",
        "pinyin": "Jìrán dàjiā duì zhège fāng'àn dōu méiyǒu yìjiàn, nà wǒmen jiù àn jìhuà zhíxíng ba!",
        "vi": "Một khi mọi người đều không có ý kiến phản đối phương án này rồi, vậy thì chúng ta cứ theo kế hoạch thực hiện nhé!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "由于今天高速公路上起了大雾，因此航班和高铁都受到了一定影响。",
        "pinyin": "Yóuyú jīntiān gāosù gōnglù shàng qǐ le dàwù, yīncǐ hángbān hé gāotiě dōu shòudào le yídìng yǐngxiǎng.",
        "vi": "Do hôm nay trên đường cao tốc nổi sương mù dày đặc, vì thế các chuyến bay và tàu cao tốc đều chịu ảnh hưởng nhất định."
      }
    ],
    "exercises": [
      {
        "id": "l051-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định tình huống nào BẮT BUỘC dùng 既然……就…… hay hơn 因为……所以……:",
        "promptZh": "既然来了就多玩两天",
        "promptPinyin": "Jìrán lái le, jiù duō wán liǎng tiān ba!",
        "audioText": "既然来了就多玩两天",
        "options": [
          {
            "id": "A",
            "text": "'Đằng nào cũng đã cất công tới đây rồi, thì ở chơi thêm hai hôm đi!' (Dựa vào sự thật để gợi ý!)",
            "pinyin": "Suy luận gợi ý từ thực tế trước mắt",
            "note": "Chính xác tuyệt đối!"
          },
          {
            "id": "B",
            "text": "Vì trời mưa nên đường trơn",
            "pinyin": "nguyên nhân vật lý",
            "note": "Dùng 因为/由于 hay hơn"
          },
          {
            "id": "C",
            "text": "Tôi mua táo rồi vì tôi đói",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả hai không khác gì nhau",
            "pinyin": "sai",
            "note": "因为 hỏi với 为什么 được; 既然 không dùng trả lời câu hỏi 为什么!"
          }
        ],
        "correctIndex": 0,
        "explanation": "ĐẶC ĐIỂM NHẬN DẠNG ĐỀ THI: Đáp lại câu hỏi '为什么……？' CHỈ DÙNG 因为/由于, KHÔNG BAO GIỜ trả lời bằng *既然...; ngược lại chốt lời khuyên dùng 既然…就… cực hay!"
      },
      {
        "id": "l051-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ trang trọng phù hợp nhất điền vào thông báo báo chí: '___技术不断更新，___现在人们的生活越来越智能化。'",
        "promptZh": "Văn viết trang trọng: 由于 / 因此",
        "promptPinyin": "yóuyú...yīncǐ...",
        "audioText": "由于 / 因此 (cặp nhân quả văn viết rất hay dùng song song hoặc đi với 所以)",
        "options": [
          {
            "id": "A",
            "text": "由于 / 因此 (cặp nhân quả văn viết rất hay dùng song song hoặc đi với 所以)",
            "pinyin": "由于 / 因此",
            "note": "Chuẩn văn phong HSK 5!"
          },
          {
            "id": "B",
            "text": "既然 / 可是",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "只要 / 于是",
            "pinyin": "sai logic",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "因为 / 但是",
            "pinyin": "sai cặp",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý khác biệt nhỏ của 由于 và 因为: 因为 có thể đứng ở VẾ SAU giải thích ngược ('他没来，是因为生病了'), còn 由于 thường CHỈ đứng ở VẾ ĐẦU!"
      },
      {
        "id": "l051-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu kể nối chuỗi sự kiện tự nhiên ('Trời đột nhiên đổ mưa, thế là chúng tôi chạy vào quán cà phê ngồi trú'), từ nối nào chuẩn nhất?",
        "promptZh": "Hành động tiếp nối tức thời: 于是 (thế là / bèn)",
        "promptPinyin": "yúshì",
        "audioText": "天突然下起雨来，于是我们跑进一家咖啡店坐了下来。",
        "options": [
          {
            "id": "A",
            "text": "天突然下起雨来，于是我们跑进一家咖啡店坐了下来。",
            "pinyin": "於是 (yúshì - thế là/bèn)",
            "note": "Mạch kể chuyện mượt mà nhất!"
          },
          {
            "id": "B",
            "text": "天突然下起雨来，因此所以...",
            "pinyin": "dùng kép thừa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "因为我们跑进咖啡店，天于是下雨",
            "pinyin": "ngược nhân quả",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "既然下雨我们就跑步",
            "pinyin": "không hợp ngữ cảnh kể chuyện quá khứ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ: 于是 (thế là, bèn — dẫn ra hành động tiếp theo trong mạch truyện); 因此 (vì thế, do đó — nêu hệ quả suy luận logic)!"
      },
      {
        "id": "l051-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu suy luận khuyên nhủ với cặp 既然...就...:",
        "promptVi": "Một khi đã quyết định học ngành y, vậy bạn nhất định phải kiên trì tới cùng.",
        "promptZh": "既然决定学医学了，那你就一定要坚持到底。",
        "promptPinyin": "Jìrán juédìng xué yīxué le, nǐ jiù yídìng yào jiānchí dàodǐ.",
        "audioText": "既然决定学医学了，那你就一定要坚持到底。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "既然决定学医学了，",
            "pinyin": "Jìrán juédìng xué yīxué le,"
          },
          {
            "id": "c1",
            "zh": "那你",
            "pinyin": "nà nǐ"
          },
          {
            "id": "c2",
            "zh": "就一定要",
            "pinyin": "jiù yídìng yào"
          },
          {
            "id": "c3",
            "zh": "坚持到底。",
            "pinyin": "jiānchí dàodǐ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "坚持到底。",
            "pinyin": "jiānchí dàodǐ."
          },
          {
            "id": "c2",
            "zh": "就一定要",
            "pinyin": "jiù yídìng yào"
          },
          {
            "id": "c0",
            "zh": "既然决定学医学了，",
            "pinyin": "Jìrán juédìng xué yīxué le,"
          },
          {
            "id": "c1",
            "zh": "那你",
            "pinyin": "nà nǐ"
          }
        ],
        "explanation": "Chữ 那 / 那么 đứng đầu vế 2 càng làm nhịp chuyển ý của 既然...就... giống hệt người bản xứ!"
      },
      {
        "id": "l051-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi từ chối không đi — Vốn dĩ là vì hôm nay còn phải chăm mẹ ốm' (đảo vế nguyên nhân xuống sau), dùng từ nào?",
        "promptZh": "Vì đứng ở VẾ SAU (原因后置)",
        "promptPinyin": "shì yīnwèi",
        "audioText": "我没去参加聚会，是因为家里突然有急事。",
        "options": [
          {
            "id": "A",
            "text": "我没去参加聚会，是因为家里突然有急事。",
            "pinyin": "是因为 (shì yīnwèi...)",
            "note": "Đảo nguyên nhân xuống sau chỉ dùng 因为 (hoặc 是因为)!"
          },
          {
            "id": "B",
            "text": "我没去，是由于...",
            "pinyin": "hạn chế hơn rất nhiều",
            "note": "Ít tự nhiên hơn 因为"
          },
          {
            "id": "C",
            "text": "我没去，因此有事。",
            "pinyin": "ngược nhân quả",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我没去，既然...",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhấn mạnh nguyên nhân đảo ở vế sau bằng '……，是因为……' là câu nói giải thích lý do rất lịch sự!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-052",
    "lessonNumber": 52,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Liên từ học thuật 3.0",
    "title": "Bài 52: Tăng Tiến '不仅 / 不但……而且……' & Chuyển Ý Tinh Tế '然而 (rán'ér)' • '却 (què)'",
    "subtitle": "Cách nối hai phẩm chất tăng cấp và đặt chữ '却' đúng vị trí sau chủ ngữ!",
    "grammarFormula": "不仅 / 不但……，而且 / 还 / 并且……  |  虽然……，然而 (rán'ér - đầu vế 2) / Chủ ngữ + 却 (lại - SAU chủ ngữ!)",
    "keyTakeaway": "LỖI HAY GẶP NHẤT VỚI CHỮ '却 (lại / thế nhưng)': '然而' và '但是' đặt TRƯỚC chủ ngữ được (但是他不去), còn '却' là PHÓ TỪ nên BẮT BUỘC đặt SAU chủ ngữ (他却不去, CẤM nói *却他不去)!",
    "focusWords": [
      {
        "zh": "不仅……而且……",
        "pinyin": "bùjǐn...érqiě...",
        "hanViet": "BẤT CẬN...NHI THẢ",
        "meaning": "không những... mà còn..."
      },
      {
        "zh": "却",
        "pinyin": "què",
        "hanViet": "KHƯỚC",
        "meaning": "nhưng lại, thế mà lại (đứng SAU chủ ngữ!)"
      },
      {
        "zh": "然而",
        "pinyin": "rán'ér",
        "hanViet": "NHIÊN NHI",
        "meaning": "tuy nhiên (văn viết, đầu vế)"
      },
      {
        "zh": "并且",
        "pinyin": "bìngqiě",
        "hanViet": "TỊNH THẢ",
        "meaning": "đồng thời, hơn nữa (nối 2 động từ cùng chủ ngữ)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这位新同事不仅工作能力很强，而且对人特别热情。",
        "pinyin": "Zhè wèi xīn tóngshì bùjǐn gōngzuò nénglì hěn qiáng, érqiě duì rén tèbié rèqíng.",
        "vi": "Đồng nghiệp mới này không những năng lực làm việc rất giỏi, mà còn đặc biệt nhiệt tình với mọi người."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！虽然他每天要处理那么多任务，却从来不抱怨一句话！",
        "pinyin": "Duì! Suīrán tā měitiān yào chǔlǐ nàme duō rènwu, què cónglái bú bàoyuàn yí jù huà!",
        "vi": "Đúng vậy! Tuy anh ấy mỗi ngày phải xử lý biết bao nhiêu nhiệm vụ, thế nhưng lại chưa từng than vãn một câu nào!"
      }
    ],
    "exercises": [
      {
        "id": "l052-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu có phó từ chuyển ý 却 và kiểm tra vị trí của chữ 却 khi có hai chủ ngữ khác nhau:",
        "promptZh": "我喜欢夏天，弟弟却喜欢冬天。",
        "promptPinyin": "Wǒ xǐhuan xiàtiān, dìdi què xǐhuan dōngtiān.",
        "audioText": "我喜欢夏天，弟弟却喜欢冬天。",
        "options": [
          {
            "id": "A",
            "text": "却 là Phó từ nên đứng SAU chủ ngữ vế 2 ('弟弟 + 却 + 喜欢')!",
            "pinyin": "Chủ ngữ 2 + 却 + Vị ngữ 2",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "却弟弟喜欢冬天",
            "pinyin": "đặt trước chủ ngữ 2",
            "note": "SAI NGỮ PHÁP BẮT BUỘC!"
          },
          {
            "id": "C",
            "text": "却 đứng cuối câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không dùng 却 chung với 虽然 được",
            "pinyin": "sai",
            "note": "Ngược lại: 虽然……，……却…… phối hợp siêu hay!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhiều người dịch nhầm '却' = 'nhưng' rồi đặt đầu câu (*却他没来 = SAI)! Nhớ: 但是 đứng trước S, còn 却 đứng SAU S (他却没来; và có thể gộp 但是他却没来)!"
      },
      {
        "id": "l052-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Khi 2 vế của '不仅 / 不但……，而且……' có HAI CHỦ NGỮ KHÁC NHAU (VD: Không những tôi thích ăn, mà em tôi cũng rất thích), chữ 不仅 đặt ở đâu?",
        "promptZh": "Vị trí 不仅 khi CÙNG vs KHÁC chủ ngữ",
        "promptPinyin": "S1 + 不仅... vs 不仅 + S1...",
        "audioText": "Đặt 不仅 TRƯỚC Chủ ngữ 1: 不但/不仅我喜欢中国茶，而且连我爷爷也非常喜欢！",
        "options": [
          {
            "id": "A",
            "text": "Đặt 不仅 TRƯỚC Chủ ngữ 1: 不但/不仅我喜欢中国茶，而且连我爷爷也非常喜欢！",
            "pinyin": "Khác chủ ngữ → Liên từ ĐỨNG ĐẦU TRƯỚC S1!",
            "note": "Quy tắc vàng phân biệt S chung vs S riêng!"
          },
          {
            "id": "B",
            "text": "Đặt sau 主语 1: 我不仅喜欢..., 而且我爷爷也喜欢",
            "pinyin": "lệch trục đối xứng trong văn viết chuẩn HSK 5",
            "note": "Khi có 2 chủ ngữ khác nhau phải đưa 不仅 lên ĐẦU TRƯỚC S1!"
          },
          {
            "id": "C",
            "text": "Đặt cuối câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Bỏ luôn chủ ngữ 2",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luật đối xứng cực đẹp của Tiếng Trung (áp dụng cho cả 虽然/因为/不但/不仅): 1 Chủ ngữ → S + 不仅...; 2 Chủ ngữ → 不仅 + S1...，而且 + S2...!"
      },
      {
        "id": "l052-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Chọn từ nối tăng tiến ĐÚNG khi nối thẳng hai cụm động từ/tính từ KHÔNG CHIA TÁCH vế ('Phòng này vừa sáng sủa sạch sẽ, HƠN NỮA giá thuê lại phải chăng'):",
        "promptZh": "Nối đồng đẳng bằng 并且 vs 然而",
        "promptPinyin": "bìngqiě",
        "audioText": "这个房间又亮又干净，并且房租也不贵。",
        "options": [
          {
            "id": "A",
            "text": "这个房间又亮又干净，并且房租也不贵。",
            "pinyin": "并且 (nối 2 vế đồng thuận tăng thêm)",
            "note": "Chuẩn văn viết 3.0!"
          },
          {
            "id": "B",
            "text": "然而 (mang nghĩa ngược nhau như 'nhưng')",
            "pinyin": "然而",
            "note": "Sai hướng logic"
          },
          {
            "id": "C",
            "text": "否则 (nếu không thì)",
            "pinyin": "否则",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "却 (ngược lại)",
            "pinyin": "却",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu vế sau là kết quả đối lập bất ngờ với vế trước (VD: Rất thông minh NHƯNG lại làm biếng), dùng 然而 hoặc 却; nếu đồng chiều cộng thêm thông tin dùng 并且 / 而且!"
      },
      {
        "id": "l052-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chuyển ý văn viết với cặp 虽然...但是...却:",
        "promptVi": "Mặc dù đã bước sang tháng tư, thế nhưng thời tiết ở đây vẫn còn lạnh.",
        "promptZh": "虽然已经到四月了，这里的天气却还是这么冷。",
        "promptPinyin": "Suīrán yǐjīng dào sìyuè le, rán'ér zhèlǐ de tiānqì què háishì hěn lěng.",
        "audioText": "虽然已经到四月了，这里的天气却还是这么冷。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "虽然已经到四月了，",
            "pinyin": "Suīrán yǐjīng dào sìyuè le,"
          },
          {
            "id": "c1",
            "zh": "这里的天气",
            "pinyin": "zhèlǐ de tiānqì"
          },
          {
            "id": "c2",
            "zh": "却",
            "pinyin": "què"
          },
          {
            "id": "c3",
            "zh": "还是这么冷。",
            "pinyin": "háishì zhème lěng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "却",
            "pinyin": "què"
          },
          {
            "id": "c1",
            "zh": "这里的天气",
            "pinyin": "zhèlǐ de tiānqì"
          },
          {
            "id": "c3",
            "zh": "还是这么冷。",
            "pinyin": "háishì zhème lěng."
          },
          {
            "id": "c0",
            "zh": "虽然已经到四月了，",
            "pinyin": "Suīrán yǐjīng dào sìyuè le,"
          }
        ],
        "explanation": "Phối hợp 虽然……，Chủ ngữ + 却…… vừa tránh lặp 但是 nhàm chán vừa tăng chiều sâu văn phong!"
      },
      {
        "id": "l052-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Công việc này không chỉ giúp bạn kiếm tiền, mà quan trọng hơn là tích lũy được kinh nghiệm quý giá', câu nào đạt điểm tối đa?",
        "promptZh": "Nâng cấp viết luận với 不但...更重要的是...",
        "promptPinyin": "gèng zhòngyào de shì",
        "audioText": "这份工作不仅能帮你赚钱，更重要的是能积累宝贵的经验。",
        "options": [
          {
            "id": "A",
            "text": "这份工作不仅能帮你赚钱，更重要的是能积累宝贵的经验。",
            "pinyin": "bùjǐn...gèng zhòngyào de shì...",
            "note": "Siêu chuẩn văn viết Band 5–6!"
          },
          {
            "id": "B",
            "text": "这个工作不钱赚，也是经验好。",
            "pinyin": "sai toàn bộ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不仅工作赚，但是经验。",
            "pinyin": "sai cặp liên từ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "工作这个不但好，因此经验。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cụm chuyển cấp '更重要的是 (quan trọng hơn nữa là...)' thay thế cực kỳ sang chảnh cho 而且 đơn điệu trong bài thi viết!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-053",
    "lessonNumber": 53,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 53: Câu Hỏi Tu Từ Phản Vấn '难道……吗？' & '不是……吗？' & '何必呢'",
    "subtitle": "Nhấn mạnh ý khẳng định/phản bác đầy cảm xúc mà không cần nói thẳng",
    "grammarFormula": "难道 + [Mệnh đề ngược điều mình tin] + (还...不成) / 吗？  |  不是……吗？ (Chẳng phải là... rồi sao?)",
    "keyTakeaway": "MẸO DỊCH NGHĨA CHÍNH XÁC: Câu phản vấn mang PHỦ ĐỊNH bên trong thực chất khẳng định 100% điều ngược lại! '难道你不知道吗?' = Chẳng lẽ bạn không biết sao? (Nghĩa ngầm: Bạn PHẢI BIẾT RÕ RỒI CHỨ!)",
    "focusWords": [
      {
        "zh": "难道……吗？",
        "pinyin": "nándào...ma?",
        "hanViet": "NAN ĐẠO...MA",
        "meaning": "lẽ nào... sao? (chất vấn/ngạc nhiên)"
      },
      {
        "zh": "不是……吗？",
        "pinyin": "bú shì...ma?",
        "hanViet": "BẤT THỊ...MA",
        "meaning": "chẳng phải là... rồi sao? (nhắc lại điều đã biết)"
      },
      {
        "zh": "怎么可能",
        "pinyin": "zěnme kěnéng",
        "hanViet": "CHẨM MA KHẢ NĂNG",
        "meaning": "sao có thể... được cơ chứ!"
      },
      {
        "zh": "何必",
        "pinyin": "hébì",
        "hanViet": "HÀ TẤT",
        "meaning": "tội gì phải / cần gì phải..."
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "都九点半了，你不是说八点就出发吗？怎么还没收拾完行李？",
        "pinyin": "Dōu jiǔ diǎn bàn le, nǐ bú shì shuō bā diǎn jiù chūfā ma? Zěnme hái méi shōushí wán xíngli?",
        "vi": "9 rưỡi rồi đấy, chẳng phải anh bảo 8 giờ là xuất phát rồi sao? Sao vẫn chưa thu dọn xong hành lý thế?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "哎呀别着急嘛，难道你忘了高铁是十一点才发车吗？时间完全来得及！",
        "pinyin": "Āiya bié zháojí ma, nándào nǐ wàng le gāotiě shì shíyī diǎn cái fāchē ma? Shíjiān wánquán láidejí!",
        "vi": "Ui chà đừng vội mà, lẽ nào em quên tàu cao tốc 11 giờ mới chạy à? Thời gian dư sức kịp luôn!"
      }
    ],
    "exercises": [
      {
        "id": "l053-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu '这么简单的道理，难道小孩子都不懂吗？' — ý người nói thực chất khẳng định điều gì?",
        "promptZh": "难道小孩子都不懂吗？",
        "promptPinyin": "Nándào xiǎoháizi dōu bù dǒng ma?",
        "audioText": "难道小孩子都不懂吗？",
        "options": [
          {
            "id": "A",
            "text": "Đứa trẻ con CŨNG ĐỀU HIỂU ĐƯỢC! (Dùng phản vấn phủ định để nhấn khẳng định rất mạnh!)",
            "pinyin": "Chắc chắn trẻ con cũng hiểu!",
            "note": "Đúng logic phản vấn 100%!"
          },
          {
            "id": "B",
            "text": "Trẻ con chắc chắn không hiểu nổi",
            "pinyin": "sai",
            "note": "Sai! 难道 + 不 + V + 吗 = Chắc chắn CÓ V!"
          },
          {
            "id": "C",
            "text": "Không biết trẻ con hiểu hay không",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cấm trẻ con hiểu",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức đảo dấu toán học trong Hán ngữ: ① 难道 + Khẳng định + 吗? → Nghĩa = KHÔNG ĐỜI NÀO! ② 难道 + Phủ định + 吗? → Nghĩa = CHẮC CHẮN CÓ!"
      },
      {
        "id": "l053-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn mẫu phản vấn ĐÚNG khi muốn trách nhẹ nhưng thân tình ('Chẳng phải hôm qua cậu đồng ý đi xem triển lãm rồi sao?'):",
        "promptZh": "Nhắc điều người kia tự nhận trước đó",
        "promptPinyin": "bú shì...ma?",
        "audioText": "你昨天不是答应我今天一起去参观展览吗？",
        "options": [
          {
            "id": "A",
            "text": "你昨天不是答应我今天一起去参观展览吗？",
            "pinyin": "S + 不是 + ... + 吗？",
            "note": "Nhấn lời đã hứa hôm qua chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "你昨天难道说吗？",
            "pinyin": "sai ngữ cảnh",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "难道你昨天不是吧？",
            "pinyin": "dùng nhầm 吧 cuối 难道",
            "note": "难道 đi cùng 吗 chứ không kết thúc bằng 吧!"
          },
          {
            "id": "D",
            "text": "你昨天是不是答应了我了了？",
            "pinyin": "sai từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Gặp tình huống hai người đã chốt chuyện gì trước đó mà đối phương đột nhiên đổi ý/quên: '你不是……吗？' là đòn tâm lý nhẹ nhàng và hiệu quả nhất!"
      },
      {
        "id": "l053-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong phản ứng bất ngờ '怎么会这样呢？' hay '我哪里知道啊？', chữ 哪里 trong câu thứ hai có hỏi ĐỊA ĐIỂM ở đâu không?",
        "promptZh": "Phản vấn dùng 哪儿/哪里 = Đâu có!",
        "promptPinyin": "nǎlǐ = zěnme",
        "audioText": "KHÔNG! '我哪儿/哪里知道啊!' nghĩa là 'TÔI ĐÂU CÓ BIẾT ĐƯỢC ĐÂU!' (phủ định mạnh mẽ)",
        "options": [
          {
            "id": "A",
            "text": "KHÔNG! '我哪儿/哪里知道啊!' nghĩa là 'TÔI ĐÂU CÓ BIẾT ĐƯỢC ĐÂU!' (phủ định mạnh mẽ)",
            "pinyin": "đâu có / làm sao mà...",
            "note": "Cực hay xuất hiện trong khẩu ngữ!"
          },
          {
            "id": "B",
            "text": "Hỏi đường tới chỗ biết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Chỗ kia có biết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Vừa hỏi đường vừa hỏi giờ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phản vấn dùng từ nghi vấn không cần hỏi: 谁知道他会来! (Ai mà biết nó tới đâu!), 我哪儿有时间玩手机啊! (Mình làm gì có thời gian lướt điện thoại cơ chứ!)"
      },
      {
        "id": "l053-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phản vấn ngạc nhiên có dùng 难道:",
        "promptVi": "Chuyện lớn nhường này, lẽ nào bạn chưa từng nghe nói qua sao?",
        "promptZh": "这么大的事，难道你一点儿都没听说过吗？",
        "promptPinyin": "Zhème dà de shì, nándào nǐ yìdiǎnr dōu méi tīngshuō guo ma?",
        "audioText": "这么大的事，难道你一点儿都没听说过吗？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这么大的事，",
            "pinyin": "Zhème dà de shì,"
          },
          {
            "id": "c1",
            "zh": "难道你",
            "pinyin": "nándào nǐ"
          },
          {
            "id": "c2",
            "zh": "一点儿都没",
            "pinyin": "yìdiǎnr dōu méi"
          },
          {
            "id": "c3",
            "zh": "听说过吗？",
            "pinyin": "tīngshuō guo ma?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "一点儿都没",
            "pinyin": "yìdiǎnr dōu méi"
          },
          {
            "id": "c3",
            "zh": "听说过吗？",
            "pinyin": "tīngshuō guo ma?"
          },
          {
            "id": "c1",
            "zh": "难道你",
            "pinyin": "nándào nǐ"
          },
          {
            "id": "c0",
            "zh": "这么大的事，",
            "pinyin": "Zhème dà de shì,"
          }
        ],
        "explanation": "Gộp cả 难道 lẫn 一点儿都没...过 tạo sức nặng ngạc nhiên cực lớn!"
      },
      {
        "id": "l053-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi bạn thấy bạn mình vất vả cãi nhau vô ích vì chuyện nhỏ và muốn khuyên 'Việc nhỏ xíu thế, tội gì phải giận chứ?', nói sao?",
        "promptZh": "Thành phần phản vấn 何必",
        "promptPinyin": "hébì",
        "audioText": "一点儿小事，何必这么生气呢！",
        "options": [
          {
            "id": "A",
            "text": "一点儿小事，何必这么生气呢！",
            "pinyin": "Yìdiǎnr xiǎoshì, hébì zhème shēngqì ne!",
            "note": "Khẩu ngữ sâu sắc chuẩn Band 5–6!"
          },
          {
            "id": "B",
            "text": "为什么何必生气？",
            "pinyin": "lặp 为什么 + 何必",
            "note": "Sai! 何必 tự nó đã chứa nghĩa 'tại sao lại phải'!"
          },
          {
            "id": "C",
            "text": "何必一点儿吗？",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "难道高兴生气？",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 何必 (tội gì phải), còn có 何况 (huống hồ là) cực kỳ hữu ích khi làm bài đọc hiểu Band 5–6!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-054",
    "lessonNumber": 54,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 54: Phân Biệt Bộ Ba Hay Nhầm Nhất: '原来 (yuánlái)' vs '本来 (běnlái)' vs '其实 (qíshí)'",
    "subtitle": "Chốt hạ 3 phó từ nói về sự thật, nguồn gốc ban đầu & phát hiện bất ngờ!",
    "grammarFormula": "原来 = (1) Hóa ra là... [mới chợt phát hiện] (2) Trước kia vốn... [nay đã đổi khác]  |  本来 = Vốn dĩ từ đầu / Đáng lẽ ra [thường mang tiếc nuối hoặc giữ nguyên]  |  其实 = Thực ra thì [đính chính nhận xét]",
    "keyTakeaway": "MẸO KHÔNG BAO GIỜ NHẦM: Thấy 'Ối giời ơi, HÓA RA anh là anh trai của bạn thân tôi à?!' → CHỈ CÓ '原来' dùng được khi mới phát hiện ra sự thật bất ngờ!",
    "focusWords": [
      {
        "zh": "原来",
        "pinyin": "yuánlái",
        "hanViet": "NGUYÊN LAI",
        "meaning": "hóa ra là (mới biết) / ban đầu vốn trước đây (nay khác)"
      },
      {
        "zh": "本来",
        "pinyin": "běnlái",
        "hanViet": "BẢN LAI",
        "meaning": "vốn dĩ, ban đầu lẽ ra (từ đầu vốn vậy)"
      },
      {
        "zh": "其实",
        "pinyin": "qíshí",
        "hanViet": "KỲ THỰC",
        "meaning": "thực ra (nêu sự thật bên trong khác vẻ ngoài)"
      },
      {
        "zh": "怪不得",
        "pinyin": "guàibude",
        "hanViet": "QUÁI BẤT ĐẮC",
        "meaning": "thảo nào, hèn gì (rất hay đi cùng 原来)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "怪不得今天图书馆这么安静，原来是周末放假了！",
        "pinyin": "Guàibude jīntiān túshūguǎn zhème ānjìng, yuánlái shì zhōumò fàngjià le!",
        "vi": "Thảo nào hôm nay thư viện yên tĩnh thế, hóa ra là cuối tuần nghỉ lễ rồi!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我本来也想约你去爬山，其实我刚才查了天气预报，下午要刮大风呢！",
        "pinyin": "Wǒ běnlái yě xiǎng yuē nǐ qù páshān, qíshí wǒ gāngcái chá le tiānqì yùbào, xiàwǔ yào guā dàfēng ne!",
        "vi": "Vốn dĩ mình cũng định hẹn bạn đi leo núi, thực ra vừa nãy xem dự báo thời tiết thấy chiều nay sắp gió to đấy!"
      }
    ],
    "exercises": [
      {
        "id": "l054-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định từ DUY NHẤT phù hợp khi nói: 'Ôi! Thảo nào nói sành điệu thế, HÓA RA anh ta sống ở Thượng Hải 10 năm rồi!'",
        "promptZh": "怪不得……，___他在上海住过十年！",
        "promptPinyin": "chợt ngộ ra bí mật",
        "audioText": "怪不得……，___他在上海住过十年！",
        "options": [
          {
            "id": "A",
            "text": "原来 (mới nhận ra sự thật lý giải câu trước!)",
            "pinyin": "原来",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "本来",
            "pinyin": "本来 không mang sắc thái 'chợt phát hiện ngạc nhiên'",
            "note": "Sai tình huống!"
          },
          {
            "id": "C",
            "text": "其实",
            "pinyin": "其实 dùng sửa lại định kiến sai chứ không ghép sau 怪不得 để ngạc nhiên",
            "note": "Kém chuẩn bằng 原来"
          },
          {
            "id": "D",
            "text": "虽然",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đôi bạn thân thi HSK 4–5 luôn dính nhau như hình với bóng: '怪不得……，原来……' (Hèn gì..., hóa ra là...)!"
      },
      {
        "id": "l054-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ phù hợp khi diễn tả nghĩa 'ĐÁNG LẼ RA / VỐN DĨ TỪ ĐẦU' (với hàm ý kế hoạch đổi mất hoặc tính chất vốn có từ lâu):",
        "promptZh": "这件事___应该由小李负责，但是他突然出差了。",
        "promptPinyin": "lẽ ra ban đầu thuộc trách nhiệm Tiểu Lý",
        "audioText": "本来 (và trong ngữ cảnh này có thể nói 原来 cũng đúng ở nghĩa 'ban đầu', nhưng 本来 nhấn chuẩn nhất 'đáng lẽ ra')",
        "options": [
          {
            "id": "A",
            "text": "本来 (và trong ngữ cảnh này có thể nói 原来 cũng đúng ở nghĩa 'ban đầu', nhưng 本来 nhấn chuẩn nhất 'đáng lẽ ra')",
            "pinyin": "本来",
            "note": "Rất chuẩn HSK 5!"
          },
          {
            "id": "B",
            "text": "其实",
            "pinyin": "làm mất ý 'vốn dĩ trước lúc có thay đổi'",
            "note": "Sai sắc thái"
          },
          {
            "id": "C",
            "text": "偶然",
            "pinyin": "ngẫu nhiên",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "果然",
            "pinyin": "quả nhiên",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ghi nhớ: Chỉ có 本来 đứng sau câu với hàm ý 'Vốn dĩ chuyện này lẽ ra phải vậy (本身本来就该这样)'!"
      },
      {
        "id": "l054-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Một trong ba từ này có thể làm TÍNH TỪ bổ nghĩa trực tiếp cho danh từ ở dạng '...的 + Danh từ' ('Con đường CŨ ban đầu / Kế hoạch BAN ĐẦU'). Đó là từ nào?",
        "promptZh": "Từ có thể kết hợp với 的 + Danh từ",
        "promptPinyin": "原来的计划",
        "audioText": "原来 (原来的计划 / 原来的学校 — còn *其实的 và ít dùng *本来的 kiểu địa điểm cũ)",
        "options": [
          {
            "id": "A",
            "text": "原来 (原来的计划 / 原来的学校 — còn *其实的 và ít dùng *本来的 kiểu địa điểm cũ)",
            "pinyin": "原来的...",
            "note": "Đặc điểm đắt giá của 原来!"
          },
          {
            "id": "B",
            "text": "其实 (其实的问题)",
            "pinyin": "其实 KHÔNG ghép với 的",
            "note": "SAI NGỮ PHÁP!"
          },
          {
            "id": "C",
            "text": "本来 (bổ ngữ chỉ định ngữ rất ít dùng so với 原来)",
            "pinyin": "sai bằng",
            "note": "原来的 mới chuẩn phổ biến"
          },
          {
            "id": "D",
            "text": "怪不得",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi muốn nói 'công việc cũ trước đây của tôi', 'giá gốc ban đầu' → '原来的工作', '原来的价格'!"
      },
      {
        "id": "l054-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu giải thích sự thật ẩn giấu bên ngoài bằng 其实:",
        "promptVi": "Vẻ ngoài cậu ấy trông rất nghiêm túc, thực ra nói chuyện cực kỳ hài hước.",
        "promptZh": "表面上他看起来很严肃，其实说话特别幽默。",
        "promptPinyin": "Biǎomiàn shàng tā kàn qǐlái hěn yánsù, qíshí shuōhuà tèbié yōumò.",
        "audioText": "表面上他看起来很严肃，其实说话特别幽默。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "表面上",
            "pinyin": "Biǎomiàn shàng"
          },
          {
            "id": "c1",
            "zh": "他看起来很严肃，",
            "pinyin": "tā kàn qǐlái hěn yánsù,"
          },
          {
            "id": "c2",
            "zh": "其实",
            "pinyin": "qíshí"
          },
          {
            "id": "c3",
            "zh": "说话特别幽默。",
            "pinyin": "shuōhuà tèbié yōumò."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "其实",
            "pinyin": "qíshí"
          },
          {
            "id": "c3",
            "zh": "说话特别幽默。",
            "pinyin": "shuōhuà tèbié yōumò."
          },
          {
            "id": "c0",
            "zh": "表面上",
            "pinyin": "Biǎomiàn shàng"
          },
          {
            "id": "c1",
            "zh": "他看起来很严肃，",
            "pinyin": "tā kàn qǐlái hěn yánsù,"
          }
        ],
        "explanation": "Nhận diện khung chuẩn của 其实: thường đứng ngay sau vế mô tả vẻ bề ngoài hoặc hiểu lầm để 'bật mí' sự thật bên trong!"
      },
      {
        "id": "l054-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Nếu muốn nói 'Thực ra thì học ngữ pháp không khó như bạn nghĩ đâu', chọn câu tự nhiên chuẩn nhất:",
        "promptZh": "Trấn an giải thích sự thật bằng 其实",
        "promptPinyin": "qíshí bìng méi...",
        "audioText": "其实语法并没有你想的那么难。",
        "options": [
          {
            "id": "A",
            "text": "其实语法并没有你想的那么难。",
            "pinyin": "Qíshí yǔfǎ bìng méiyǒu nǐ xiǎng de nàme nán.",
            "note": "Vừa có 其实 vừa có 并没有 (kỳ thực chẳng... đến thế)!"
          },
          {
            "id": "B",
            "text": "原来语法想的那么不难。",
            "pinyin": "sai nghĩa & cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "本来没有你想的语法难。",
            "pinyin": "sai ý",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "怪不得语法这么简单。",
            "pinyin": "lệch nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phó từ 并 trước phủ định (并不 / 并没有) đi chung với 其实 tạo giọng phản biện cực kỳ thuyết phục: 其实这件事并没那么复杂!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-055",
    "lessonNumber": 55,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 55: Phân Biệt Nhóm Tần Suất '一直 (yìzhí)' vs '总是 (zǒngshì)' vs '往往 (wǎngwǎng)' vs '经常 (jīngcháng)'",
    "subtitle": "Tại sao không thể dùng '往往' để kể chuyện TƯƠNG LAI hoặc chuyện ĐỘT XUẤT?",
    "grammarFormula": "一直 = liên tục KHÔNG NGỪNG QUÃNG thời gian/đường thẳng | 总是 = LÚC NÀO CŨNG vậy (lặp đi lặp lại) | 往往 = ĐÚC KẾT QUY LUẬT QUÁ KHỨ (~thường hay xảy ra theo quy luật) | 经常 = thường xuyên",
    "keyTakeaway": "QUY TẮC THẦN TỐC HSK 4–5: 往往 KHÔNG BAO GIỜ dùng cho TƯƠNG LAI hay câu CẦU KHIẾN (*明天往往下雨 / *你要往往练习 đều SAI — phải dùng 经常)!",
    "focusWords": [
      {
        "zh": "一直",
        "pinyin": "yìzhí",
        "hanViet": "NHẤT TRỰC",
        "meaning": "luôn luôn liên tục không gián đoạn (từ quá khứ suốt tới nay) / đi thẳng"
      },
      {
        "zh": "总是",
        "pinyin": "zǒngshì",
        "hanViet": "TỔNG THỊ",
        "meaning": "lúc nào cũng / cứ mãi thế (dùng tốt cả khen lẫn chê)"
      },
      {
        "zh": "往往",
        "pinyin": "wǎngwǎng",
        "hanViet": "VÃNG VÃNG",
        "meaning": "thường thường (đúc kết quy luật tự nhiên từ kinh nghiệm quá khứ)"
      },
      {
        "zh": "偶尔",
        "pinyin": "ǒu'ěr",
        "hanViet": "NGẪU NHĨ",
        "meaning": "thỉnh thoảng, đôi khi (tần suất thấp)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "下班高峰期这条路往往容易堵车，我一直都建议大家坐地铁。",
        "pinyin": "Xiàbān gāofēngqī zhè tiáo lù wǎngwǎng róngyì dǔchē, wǒ yìzhí dōu jiànyì dàjiā zuò dìtiě.",
        "vi": "Giờ cao điểm tan làm con đường này thường hay tắc xe, mình từ trước tới nay luôn khuyên mọi người đi tàu điện ngầm."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对，而且小张总是忘记带雨伞，经常被淋湿，今天偶尔还带了呢！",
        "pinyin": "Duì, érqiě Xiǎo Zhāng zǒngshì wàngjì dài yǔsǎn, jīngcháng bèi línshī, jīntiān ǒu'ěr hái dài le ne!",
        "vi": "Đúng vậy, hơn nữa Tiểu Trương lúc nào cũng quên mang ô nên thường xuyên bị ướt, hôm nay hiếm hoi lại nhớ mang đấy!"
      }
    ],
    "exercises": [
      {
        "id": "l055-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu sau và nhận ra chỗ dùng SAI TỪ LOẠI TẦN SUẤT kinh điển:",
        "promptZh": "*以后我有空的时候，往往去看爷爷奶奶。",
        "promptPinyin": "往往 cấm dùng cho kế hoạch tương lai!",
        "audioText": "*以后我有空的时候，往往去看爷爷奶奶。",
        "options": [
          {
            "id": "A",
            "text": "SAI chữ 往往! Chữ 往往 chỉ tổng kết quy luật đã lặp ở quá khứ, chuyện DỰ ĐỊNH TƯƠNG LAI ('以后') phải đổi sang 经常 / 常!",
            "pinyin": "以后 → dùng 经常 (cấm 往往)",
            "note": "Bẫy HSK 5 cực nổi tiếng!"
          },
          {
            "id": "B",
            "text": "Sai chữ 以后",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Sai từ 爷爷奶奶",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câu này đúng 100%",
            "pinyin": "sai",
            "note": "Sai nặng về thì tương lai!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đúc kết bảng nhanh: ① Khuyên bảo tương lai ('Sau này nhớ thường xuyên liên lạc nhé!'): CHỈ DÙNG 经常 / 常; ② Nhận xét quy luật ('Mỗi dịp lễ vé tàu thường hay tăng giá'): dùng 往往 hoặc 经常 đều được!"
      },
      {
        "id": "l055-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ thích hợp cho nghĩa 'LIÊN TỤC SUỐT từ sáng đến tối không dứt (hoặc từ xưa tới nay luôn duy trì)':",
        "promptZh": "外面从早上八点开始___下雨，到晚上七点还没停。",
        "promptPinyin": "không ngừng nghỉ từ sáng tới tối",
        "audioText": "一直 (nhấn tính LIÊN TỤC xuyên suốt khoảng thời gian!)",
        "options": [
          {
            "id": "A",
            "text": "一直 (nhấn tính LIÊN TỤC xuyên suốt khoảng thời gian!)",
            "pinyin": "一直",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "往往 (không chỉ một trận mưa đơn lẻ liên tục 1 ngày!)",
            "pinyin": "往往",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "偶尔 (thỉnh thoảng)",
            "pinyin": "偶尔",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "刚才 (vừa nãy)",
            "pinyin": "刚才",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt cực sắc: 他一直住在上海 (anh ấy sống liên tục ở Thượng Hải suốt nhiều năm chưa chuyển đi) vs 他经常去上海 (anh ấy bay đi bay về Thượng Hải nhiều lần)!"
      },
      {
        "id": "l055-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu muốn phàn nàn hoặc nhận xét một người 'lúc nào cũng chậm trễ / không bao giờ ngoại lệ' ('Sao lần nào bạn cũng tới muộn thế?!'), chọn từ nào đúng giọng?",
        "promptZh": "Tâm lý phàn nàn / không đổi",
        "promptPinyin": "zǒngshì",
        "audioText": "你怎么总是迟到呢？",
        "options": [
          {
            "id": "A",
            "text": "你怎么总是迟到呢？",
            "pinyin": "总是 (zǒngshì = lần nào cũng vậy!)",
            "note": "Giàu cảm xúc nhất!"
          },
          {
            "id": "B",
            "text": "你怎么往往迟到呢？",
            "pinyin": "rất gượng và sai trong câu hỏi trực tiếp một sự việc!",
            "note": "往往 không dùng hỏi vặn trực tiếp cá nhân như thế"
          },
          {
            "id": "C",
            "text": "你怎么偶尔迟到呢？",
            "pinyin": "lệch nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "你怎么已经迟到呢？",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ: 总是 (lúc nào cũng, luôn luôn) có thể đi cùng phủ định '不总是' (không phải lúc nào cũng thế), còn 往往 KHÔNG bao giờ đặt trực tiếp vào thể phủ định (*不往往 = SAI)!"
      },
      {
        "id": "l055-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng kết quy luật giao thông chuẩn xác bằng 往往:",
        "promptVi": "Những người thường hay thức khuya làm việc ban ngày thường hay cảm thấy mệt mỏi.",
        "promptZh": "经常熬夜的人，白天往往会觉得非常疲劳。",
        "promptPinyin": "Jīngcháng áoyè de rén, báitiān wǎngwǎng huì juéde hěn lèi.",
        "audioText": "经常熬夜的人，白天往往会觉得非常疲劳。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "经常熬夜的人，",
            "pinyin": "Jīngcháng áoyè de rén,"
          },
          {
            "id": "c1",
            "zh": "白天",
            "pinyin": "báitiān"
          },
          {
            "id": "c2",
            "zh": "往往会觉得",
            "pinyin": "wǎngwǎng huì juéde"
          },
          {
            "id": "c3",
            "zh": "非常疲劳。",
            "pinyin": "fēicháng píláo."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "往往会觉得",
            "pinyin": "wǎngwǎng huì juéde"
          },
          {
            "id": "c0",
            "zh": "经常熬夜的人，",
            "pinyin": "Jīngcháng áoyè de rén,"
          },
          {
            "id": "c3",
            "zh": "非常疲劳。",
            "pinyin": "fēicháng píláo."
          },
          {
            "id": "c1",
            "zh": "白天",
            "pinyin": "báitiān"
          }
        ],
        "explanation": "Dùng 经常 nêu thói quen lặp lại, dùng 往往 chốt hệ quả quy luật hay kéo theo phía sau — đẳng cấp HSK 5!"
      },
      {
        "id": "l055-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Cặp trái nghĩa trực tiếp nhất của 经常 (thường xuyên) trong tiếng Trung HSK 3.0 là từ nào?",
        "promptZh": "Phản nghĩa tần suất",
        "promptPinyin": "jīngcháng ↔ ǒu'ěr / hěnshǎo",
        "audioText": "偶尔 (ǒu'ěr - thỉnh thoảng, đôi khi) hoặc 很少 (hiếm khi)",
        "options": [
          {
            "id": "A",
            "text": "偶尔 (ǒu'ěr - thỉnh thoảng, đôi khi) hoặc 很少 (hiếm khi)",
            "pinyin": "偶尔 / 很少",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "一直",
            "pinyin": "liên tục suốt",
            "note": "Còn nhiều hơn 经常"
          },
          {
            "id": "C",
            "text": "总是",
            "pinyin": "lúc nào cũng",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "马上",
            "pinyin": "ngay lập tức",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bậc thang tần suất HSK 3.0: 一直 (100% liên tục) > 总是 (95% luôn luôn) > 往往/经常 (75% thường) > 有时候 (45% đôi khi) > 偶尔 (15% thỉnh thoảng) > 从不 (0%)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-056",
    "lessonNumber": 56,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 56: Ngạc Nhiên & Truy Hỏi: '竟然 (jìngrán)' vs '居然 (jūrán)' vs '到底 (dàodǐ)' vs '究竟 (jiūjìng)'",
    "subtitle": "Diễn tả sự bất ngờ đến khó tin & truy vấn ngọn ngành sự việc",
    "grammarFormula": "竟然 / 居然 = Thế mà lại, không ngờ lại (Bất ngờ vượt dự kiến)  |  到底 / 究竟 = Rốt cuộc thì... (Truy tìm sự thật trong câu hỏi)",
    "keyTakeaway": "CẢM BẪY VỀ CÂU HỎI: 到底 có thể đứng đầu câu HOẶC sau chủ ngữ trong CÂU HỎI (你到底去不去?), NHƯNG 到底 đặt ở CÂU KỂ CHẮC CHẮN lại mang nghĩa 'CUỐI CÙNG THÌ CŨNG ĐẠT ĐƯỢC' (经过努力, 他到底成功了)!",
    "focusWords": [
      {
        "zh": "竟然 / 居然",
        "pinyin": "jìngrán / jūrán",
        "hanViet": "CÁNH NHIÊN / CƯ NHIÊN",
        "meaning": "vậy mà lại, không ngờ lại (居然 khẩu ngữ & bất ngờ mạnh hơn tí)"
      },
      {
        "zh": "到底",
        "pinyin": "dàodǐ",
        "hanViet": "ĐÁO ĐỂ",
        "meaning": "rốt cuộc (hỏi) / cuối cùng cũng vẫn (kể)"
      },
      {
        "zh": "究竟",
        "pinyin": "jiūjìng",
        "hanViet": "CỨU CÁNH",
        "meaning": "rốt cuộc thực hư (chỉ dùng trong câu hỏi/nghi ngờ hoặc làm Danh từ)"
      },
      {
        "zh": "难怪 / 怪不得",
        "pinyin": "nánguài / guàibude",
        "hanViet": "NAN QUÁI",
        "meaning": "thảo nào, chẳng trách gì"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这个小女孩才五岁，居然已经认识两千多个汉字了，真让人佩服！",
        "pinyin": "Zhège xiǎo nǚhái cái wǔ suì, jūrán yǐjīng rènshi liǎngqiān duō gè Hànzì le, zhēn ràng rén pèifú!",
        "vi": "Cô bé này mới có 5 tuổi mà thế lại thuộc hơn 2,000 chữ Hán rồi, thật đáng ngưỡng mộ!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "你到底想去哪所大学留学啊？给我一个准确的答案吧！",
        "pinyin": "Nǐ dàodǐ xiǎng qù nǎ suǒ dàxué liúxué a? Gěi wǒ yí gè zhǔnquè de dá'àn ba!",
        "vi": "Rốt cuộc bạn muốn đi du học trường đại học nào vậy hả? Cho mình một câu trả lời chính xác đi!"
      }
    ],
    "exercises": [
      {
        "id": "l056-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận biết điểm KHÁC BIỆT của 究竟 so với 到底 khi làm DANH TỪ:",
        "promptZh": "我要查明事情的究竟",
        "promptPinyin": "Wǒ yào chámíng shìqing de jiūjìng.",
        "audioText": "我要查明事情的究竟",
        "options": [
          {
            "id": "A",
            "text": "究竟 có thể làm DANH TỪ ('thực hư, đầu đuôi ngọn ngành' — 事情的究竟), còn 到底 KHÔNG làm danh từ như vậy!",
            "pinyin": "究竟 làm được Danh từ 'sự thực'",
            "note": "Kiến thức Band 6 cực sâu!"
          },
          {
            "id": "B",
            "text": "到底 mới làm danh từ",
            "pinyin": "ngược",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Hai từ hoàn toàn giống nhau 100%",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "居然 dùng để hỏi",
            "pinyin": "sai",
            "note": "居然 dùng cảm thán bất ngờ, KHÔNG phải từ hỏi"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong câu hỏi bình thường (你到底/究竟喜欢谁? = Rốt cuộc bạn thích ai?), cả hai thay thế cho nhau rất mượt; 到底 có sắc thái giục giã hơn!"
      },
      {
        "id": "l056-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ phù hợp điền vào câu ngạc nhiên ngoài sức tưởng tượng: 'Tôi dặn nó 3 lần rồi mà hôm nay nó ___ lại quên mang hộ chiếu tới sân bay!'",
        "promptZh": "Thế mà lại không ngờ...",
        "promptPinyin": "jìngrán / jūrán",
        "audioText": "竟然 / 居然 (Không ngờ lại quên được sự việc quan trọng nhường đó!)",
        "options": [
          {
            "id": "A",
            "text": "竟然 / 居然 (Không ngờ lại quên được sự việc quan trọng nhường đó!)",
            "pinyin": "竟然 / 居然",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "到底",
            "pinyin": "không dùng câu cảm thán bất ngờ kiểu này",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "究竟",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "虽然",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo tinh tế giữa 竟然 và 居然: 居然 thường biểu lộ bất ngờ với việc VÔ LÝ/KHÓ TIN/TRÉO NGOE mạnh hơn một bậc, và 居然 đứng đầu trước chủ ngữ thoải mái (居然连他也不知道!), còn 竟然 hay đứng sau chủ ngữ hơn!"
      },
      {
        "id": "l056-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '你到底喜不喜欢这双鞋？' vs '今天我到底买了那双鞋', hai chữ 到底 có ĐỒNG NGHĨA không?",
        "promptZh": "Hai nghĩa hoàn toàn khác của 到底",
        "promptPinyin": "rốt cuộc vs rốt cuộc cũng",
        "audioText": "KHÁC! Câu 1 (câu hỏi) = 'RỐT CUỘC bạn có thích không?' | Câu 2 (câu kể) = 'Sau bao đắn đo CUỐI CÙNG tôi cũng mua!'",
        "options": [
          {
            "id": "A",
            "text": "KHÁC! Câu 1 (câu hỏi) = 'RỐT CUỘC bạn có thích không?' | Câu 2 (câu kể) = 'Sau bao đắn đo CUỐI CÙNG tôi cũng mua!'",
            "pinyin": "Hỏi (truy tìm) vs Kể (chốt kết quả)",
            "note": "Phân biệt cực hay của HSK 5!"
          },
          {
            "id": "B",
            "text": "Giống hệt nhau",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Câu 2 sai ngữ pháp",
            "pinyin": "sai",
            "note": "Câu kể dùng 到底...了 hoàn toàn hợp chuẩn!"
          },
          {
            "id": "D",
            "text": "Câu 1 phải bỏ 吗",
            "pinyin": "đã là 正反问 (không có 吗)",
            "note": "Đúng mà không sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi làm vế kể 'Cuối cùng cũng vẫn...', chữ 到底 tương đồng gần với 终于 hoặc 还是!"
      },
      {
        "id": "l056-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu truy hỏi thẳng thắn bằng 到底 + chính phản:",
        "promptVi": "Rốt cuộc bộ phim tối nay có hay hay không, nói nhanh lên cho tôi biết với!",
        "promptZh": "今晚的电影到底好看不好看？",
        "promptPinyin": "Jīnwǎn de diànyǐng dàodǐ hǎokàn bù hǎokàn, kuài gàosu wǒ!",
        "audioText": "今晚的电影到底好看不好看？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "今晚的电影",
            "pinyin": "Jīnwǎn de diànyǐng"
          },
          {
            "id": "c1",
            "zh": "到底",
            "pinyin": "dàodǐ"
          },
          {
            "id": "c2",
            "zh": "好看",
            "pinyin": "hǎokàn"
          },
          {
            "id": "c3",
            "zh": "不好看？",
            "pinyin": "bù hǎokàn?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "到底",
            "pinyin": "dàodǐ"
          },
          {
            "id": "c3",
            "zh": "不好看？",
            "pinyin": "bù hǎokàn?"
          },
          {
            "id": "c2",
            "zh": "好看",
            "pinyin": "hǎokàn"
          },
          {
            "id": "c0",
            "zh": "今晚的电影",
            "pinyin": "Jīnwǎn de diànyǐng"
          }
        ],
        "explanation": "Cấu trúc '到底 + [A 不 A / 什么 / 哪儿 / 为什么]?' mang giọng thúc giục kết quả cực kỳ sống động!"
      },
      {
        "id": "l056-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Không ngờ anh ấy chăm chỉ như vậy mà kỳ thi lần này lại trượt mất', câu nào diễn đạt chuẩn HSK 5?",
        "promptZh": "Bất ngờ trái khoáy giữa nỗ lực và kết quả",
        "promptPinyin": "jìngrán méiyǒu...",
        "audioText": "这么用功的他，这次考试竟然没有通过，太让人吃惊了！",
        "options": [
          {
            "id": "A",
            "text": "这么用功的他，这次考试竟然没有通过，太让人吃惊了！",
            "pinyin": "jìngrán méiyǒu tōngguò",
            "note": "Chuẩn sắc thái ngạc nhiên tột độ!"
          },
          {
            "id": "B",
            "text": "究竟他没有通过考试。",
            "pinyin": "dùng nhầm 究竟 vào câu kể",
            "note": "SAI!"
          },
          {
            "id": "C",
            "text": "到底他考试吃惊了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他本来没过竟然。",
            "pinyin": "loạn từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Để ý chữ 吃惊 (chījīng - giật mình) hay 意外 (bất ngờ) rất hay xuất hiện trong phần đọc hiểu làm dấu hiệu nhận biết 竟然 / 居然!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-057",
    "lessonNumber": 57,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 57: Bộ Tứ 'Khác Biệt & Ngoài Ra': '另外 (lìngwài)' vs '其他 (qítā)' vs '别的 (biéde)' vs '否则 (fǒuzé)'",
    "subtitle": "Không bao giờ nhầm 'người khác' (别人/别的), 'những thứ còn lại' (其他) và 'ngoài ra' (另外)!",
    "grammarFormula": "另外 = (1) cái khác thêm nữa (+ Số lượng + Lượng từ + N) (2) Ngoài ra (đứng đầu câu)  |  其他 = những thứ/người còn lại  |  别的 = cái khác (khẩu ngữ, KHÔNG đi trước con số!)",
    "keyTakeaway": "QUY TẮC VÀNG ĐI THI HSK 4–5: Nhìn thấy CON SỐ đứng ngay sau chữ 'khác' (VD: 2 người khác, 3 ngày nữa) → CHỈ CÓ '另外 + Số + Lượng + N' ĐƯỢC DÙNG! (CẤM nói *别的两个人 hay *其他两个人 trong nghĩa '2 cái nữa thêm' — 别的 KHÔNG đi với số!)",
    "focusWords": [
      {
        "zh": "另外",
        "pinyin": "lìngwài",
        "hanViet": "LỆNH NGOẠI",
        "meaning": "ngoài ra / cái khác nữa (đi được với số từ)"
      },
      {
        "zh": "其他",
        "pinyin": "qítā",
        "hanViet": "KỲ THA",
        "meaning": "cái khác, những người/thứ còn lại (trừ đối tượng đã nêu)"
      },
      {
        "zh": "别的",
        "pinyin": "biéde",
        "hanViet": "BIỆT ĐÍCH",
        "meaning": "cái khác (khẩu ngữ, CẤM đứng sau/trước số từ)"
      },
      {
        "zh": "否则",
        "pinyin": "fǒuzé",
        "hanViet": "PHỦ TẮC",
        "meaning": "nếu không thì (nối 2 mệnh đề cảnh báo)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "关于这个项目，我们还要再请另外两位专家来提意见，其他细节明天再谈。",
        "pinyin": "Guānyú zhège xiàngmù, wǒmen hái yào zài qǐng lìngwài liǎng wèi zhuānjiā lái tí yìjiàn, qítā xìjié míngtiān zài tán.",
        "vi": "Về dự án này, chúng ta còn cần mời thêm hai chuyên gia khác tới góp ý, những chi tiết còn lại ngày mai bàn tiếp."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "你还有别的要求吗？要是没有，我们抓紧时间签名，否则赶不上快递了！",
        "pinyin": "Nǐ hái yǒu biéde yāoqiú ma? Yàoshi méiyǒu, wǒmen zhuājǐn shíjiān qiānmíng, fǒuzé gǎnbushàng kuàidì le!",
        "vi": "Bạn còn yêu cầu khác nữa không? Nếu không có thì tranh thủ ký tên nhanh lên, nếu không thì không kịp chuyển phát nhanh đâu!"
      }
    ],
    "exercises": [
      {
        "id": "l057-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu NÀO VIẾT ĐÚNG với cụm 'Ba quyển sách khác':",
        "promptZh": "另外三本书",
        "promptPinyin": "lìngwài sān běn shū",
        "audioText": "另外三本书",
        "options": [
          {
            "id": "A",
            "text": "另外三本书 (Только 另外 mới đứng trước trực tiếp 'số từ + lượng từ' được!)",
            "pinyin": "另外 + Số + Lượng + Danh",
            "note": "Chuẩn mực tuyệt đối HSK 4!"
          },
          {
            "id": "B",
            "text": "别的三本书",
            "pinyin": "CẤM dùng 别的 trước số từ!",
            "note": "Lỗi cực hay ra đề!"
          },
          {
            "id": "C",
            "text": "其他三的书",
            "pinyin": "sai kết cấu",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "别的书三本",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ vĩnh viễn: ① Không có con số (Có việc gì khác không?) → 还有【别的】事吗? ② Có con số (Xem thêm hai cái khác) → 再看【另外】两个!"
      },
      {
        "id": "l057-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ phù hợp nhất với nghĩa 'NHỮNG CÁI CÒN LẠI TRONG MỘT TẬP HỢP' (VD: 5 môn thi thì Toán rất dễ, những môn còn lại đều khó):",
        "promptZh": "这次考试一共五门课，数学挺简单的，___几门都不容易。",
        "promptPinyin": "tất cả phần còn lại trong 5 môn",
        "audioText": "其他 (hoặc 另外 đều có thể, nhưng 其他 nhấn tập thể còn sót lại hay hơn cả; CẤM dùng 别的 với 几门!)",
        "options": [
          {
            "id": "A",
            "text": "其他 (hoặc 另外 đều có thể, nhưng 其他 nhấn tập thể còn sót lại hay hơn cả; CẤM dùng 别的 với 几门!)",
            "pinyin": "其他",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "别的 (cấm đứng trước số/几 + lượng từ)",
            "pinyin": "别的",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "别人 (chỉ người, không chỉ môn học)",
            "pinyin": "别人",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "否则",
            "pinyin": "nếu không thì",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý: 'Người khác' luôn là 别人 (hoặc 其他人 / 别的人); 'Cái gì khác' không có danh từ sau dùng 别的 (khẩu ngữ: 你还想喝点儿别的吗? = Uống thêm gì khác không?)!"
      },
      {
        "id": "l057-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi đứng một mình đầu câu với dấu phẩy (e.g. 'Ngoài ra, tôi còn muốn bổ sung một điểm'), từ nào chuẩn nhất?",
        "promptZh": "Trạng ngữ nối đoạn văn 'Ngoài ra,...'",
        "promptPinyin": "Lìngwài, ...",
        "audioText": "另外，我还想补充一点意见……",
        "options": [
          {
            "id": "A",
            "text": "另外，我还想补充一点意见……",
            "pinyin": "另外，...",
            "note": "Dùng cực nhiều trong thuyết trình & viết luận!"
          },
          {
            "id": "B",
            "text": "别的，我还想……",
            "pinyin": "cấm đứng một mình đầu câu làm liên từ",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "其他，我还想……",
            "pinyin": "không dùng đơn độc vậy",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "此外 không có dấu phẩy được",
            "pinyin": "sai",
            "note": "此外 (cǐwài) dùng y chang 另外 ở đầu câu rất trang trọng!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Học thêm cặp văn viết cực sang của Band 5–6: 另外，…… và 此外，…… (Ngoài ra, bên cạnh đó...)!"
      },
      {
        "id": "l057-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu cảnh báo hậu quả với liên từ 否则 (nếu không thì):",
        "promptVi": "Phải tuân thủ quy định giao thông, nếu không thì rất dễ xảy ra nguy hiểm.",
        "promptZh": "要遵守交通规则，否则很容易发生危险。",
        "promptPinyin": "Yào zūnshǒu jiāotōng guīzé, fǒuzé hěn róngyì fāshēng wēixiǎn.",
        "audioText": "要遵守交通规则，否则很容易发生危险。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "要遵守交通规则，",
            "pinyin": "Yào zūnshǒu jiāotōng guīzé,"
          },
          {
            "id": "c1",
            "zh": "否则",
            "pinyin": "fǒuzé"
          },
          {
            "id": "c2",
            "zh": "很容易",
            "pinyin": "hěn róngyì"
          },
          {
            "id": "c3",
            "zh": "发生危险。",
            "pinyin": "fāshēng wēixiǎn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "否则",
            "pinyin": "fǒuzé"
          },
          {
            "id": "c0",
            "zh": "要遵守交通规则，",
            "pinyin": "Yào zūnshǒu jiāotōng guīzé,"
          },
          {
            "id": "c2",
            "zh": "很容易",
            "pinyin": "hěn róngyì"
          },
          {
            "id": "c3",
            "zh": "发生危险。",
            "pinyin": "fāshēng wēixiǎn."
          }
        ],
        "explanation": "否则 là phiên bản văn viết sắc nét của 不然 / 要不然 (trong khẩu ngữ hàng ngày hay nói 不然的话...)!"
      },
      {
        "id": "l057-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Nếu muốn nói 'Xin lỗi, cái bàn này có người đặt rồi, mời anh chị qua bàn khác ngồi nhé!', dùng từ nào gọn nhất?",
        "promptZh": "Khẩu ngữ chỉ chiếc bàn khác không nêu số",
        "promptPinyin": "biéde / lìng yì zhāng",
        "audioText": "不好意思，这张桌子有人了，请坐别的桌子吧 / 请坐另外一张吧！",
        "options": [
          {
            "id": "A",
            "text": "不好意思，这张桌子有人了，请坐别的桌子吧 / 请坐另外一张吧！",
            "pinyin": "đúng cả 2 phương án hợp quy tắc!",
            "note": "Cực tự nhiên!"
          },
          {
            "id": "B",
            "text": "请坐别的另一张桌。",
            "pinyin": "lặp đôi sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "请坐别人桌子。",
            "pinyin": "thành ngồi lên bàn của người ta mất!",
            "note": "Sai nghĩa"
          },
          {
            "id": "D",
            "text": "请坐否则桌子。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Không nói *别的另一张! Cứ: 别的 + Danh từ KHÔNG SỐ; hoặc 另外 + Số + Lượng + Danh từ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-058",
    "lessonNumber": 58,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 58: Phân Biệt Từ Loại: '合适 (héshì)' vs '适合 (shìhé)' & '关心 (guānxīn)' vs '关注 (guānzhù)'",
    "subtitle": "Đừng đặt tân ngữ sau Tính từ 合适 — lỗi ngữ pháp phổ biến nhất Band 4!",
    "grammarFormula": "合适 = Tính từ (vừa vặn, hợp lý → KHÔNG MANG TÂN NGỮ: 这双鞋很合适!)  |  适合 = Động từ (phù hợp với ai/cái gì → PHẢI CÓ TÂN NGỮ: 适合我 / 适合孩子)",
    "keyTakeaway": "CÔNG THỨC MẸO 1 GIÂY: Chữ HỢP đứng SAU (合适) = Tính từ đứng ở cuối câu/làm định ngữ! Chữ THÍCH đứng TRƯỚC (适合) = Động từ kẹp theo đối tượng phía sau (适合 + Ai)!",
    "focusWords": [
      {
        "zh": "合适",
        "pinyin": "héshì",
        "hanViet": "HỢP THÍCH",
        "meaning": "phù hợp, vừa vặn (TÍNH TỪ — đi với 很/非常, không gắn tân ngữ trực tiếp sau)"
      },
      {
        "zh": "适合",
        "pinyin": "shìhé",
        "hanViet": "THÍCH HỢP",
        "meaning": "thích hợp với... (ĐỘNG TỪ — 适合年轻人/适合学中文)"
      },
      {
        "zh": "关心",
        "pinyin": "guānxīn",
        "hanViet": "QUAN TÂM",
        "meaning": "quan tâm chăm sóc (tình cảm gần gũi gia đình/bạn bè)"
      },
      {
        "zh": "关注",
        "pinyin": "guānzhù",
        "hanViet": "QUAN CHÚ",
        "meaning": "theo dõi/chú ý sát sao (tin tức, mạng xã hội, vấn đề lớn)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这件衣服的颜色很适合你，而且价钱也挺合适的！",
        "pinyin": "Zhè jiàn yīfu de yánsè hěn shìhé nǐ, érqiě jiàqián yě tǐng héshì de!",
        "vi": "Màu sắc chiếc áo này rất hợp với bạn, hơn nữa giá cả cũng khá hợp lý đấy!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "谢谢！我爸爸妈妈平时特别关心我的身体，也很关注中国的新闻。",
        "pinyin": "Xièxie! Wǒ bàba māma píngshí tèbié guānxīn wǒ de shēntǐ, yě hěn guānzhù Zhōngguó de xīnwén.",
        "vi": "Cảm ơn! Bố mẹ mình ngày thường đặc biệt quan tâm tới sức khỏe của mình, và cũng rất theo dõi tin tức Trung Quốc."
      }
    ],
    "exercises": [
      {
        "id": "l058-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu NÀO VIẾT SAI NGỮ PHÁP giữa 适合 và 合适:",
        "promptZh": "*这双鞋子很合适我",
        "promptPinyin": "合适 KHÔNG mang tân ngữ!",
        "audioText": "*这双鞋子很合适我",
        "options": [
          {
            "id": "A",
            "text": "这双鞋子很合适我。(SAI! 合适 là tính từ không kéo theo chữ '我'; phải đổi thành 很适合我 hoặc 很合适!)",
            "pinyin": "合适 ❌ + Tân ngữ",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "这双鞋子很适合我。",
            "pinyin": "适合 + 我",
            "note": "Đúng hoàn toàn!"
          },
          {
            "id": "C",
            "text": "找一个合适的时间再讨论。",
            "pinyin": "合适的 + Thời gian",
            "note": "Đúng! 合适 làm định ngữ cực hay"
          },
          {
            "id": "D",
            "text": "这双鞋不太合适，有点儿挤。",
            "pinyin": "không có tân ngữ sau 合适",
            "note": "Đúng!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đề thi HSK 4–5 năm nào cũng ra ít nhất 1 câu test cặp từ loại đảo chữ này: 合适 (Adj) vs 适合 (Verb); 丰富 (Adj/V) vs 丰富多彩; 热闹 vs 热情!"
      },
      {
        "id": "l058-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng từ khi nói 'Tài khoản này rất có ích, mọi người hãy BẤM THEO DÕI / THEO DÕI SÁT SAO tin mới nhé!':",
        "promptZh": "请大家___我们的公众号，第一时间了解最新信息。",
        "promptPinyin": "theo dõi kênh truyền thông / tin tức",
        "audioText": "关注 (theo dõi tin tức/kênh MXH/sự kiện xã hội)",
        "options": [
          {
            "id": "A",
            "text": "关注 (theo dõi tin tức/kênh MXH/sự kiện xã hội)",
            "pinyin": "关注",
            "note": "Chuẩn từ vựng mạng & báo chí HSK 3.0!"
          },
          {
            "id": "B",
            "text": "关心 (chỉ chăm sóc ân cần tình cảm với người/sức khỏe)",
            "pinyin": "关心",
            "note": "Không ai nói 'bấm quan tâm' cho tài khoản công nghệ/báo chí!"
          },
          {
            "id": "C",
            "text": "适合",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "合适",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong WeChat / Douyin / Bilibili, nút 'Follow / Theo dõi' 100% tiếng Trung viết là 【关注】! Còn mẹ hỏi han con ăn ngủ thế nào gọi là 【关心】!"
      },
      {
        "id": "l058-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong 2 cụm: '找不到___的工作' (không tìm được công việc phù hợp) vs '这份工作很___他' (công việc này rất hợp với anh ta), điền đúng thế nào?",
        "promptZh": "Phân biệt vị trí Định ngữ vs Động từ vị ngữ",
        "promptPinyin": "合适的 vs 适合",
        "audioText": "合适的 (bổ nghĩa đứng trước danh từ 工作) / 适合 (đứng trước tân ngữ 他)",
        "options": [
          {
            "id": "A",
            "text": "合适的 (bổ nghĩa đứng trước danh từ 工作) / 适合 (đứng trước tân ngữ 他)",
            "pinyin": "合适的 / 适合",
            "note": "Đỉnh cao!"
          },
          {
            "id": "B",
            "text": "适合的 / 合适",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai đều là 合适",
            "pinyin": "câu 2 bị sai vì dính tân ngữ 他",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả hai đều là 适合",
            "pinyin": "định ngữ phổ thông vẫn ưu tiên 合适 hơn: 合适的时间, 合适的人选!",
            "note": "Chuẩn HSK 4"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 合适 ↔ 适合, hãy để ý cấu trúc từ 2 âm tiết đảo ngược cực kỳ thú vị khác: 牛奶 (sữa bò) vs 奶牛 (bò sữa), 蜜蜂 (con ong) vs 蜂蜜 (mật ong)!"
      },
      {
        "id": "l058-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nhận xét lịch hẹn phù hợp đôi bên:",
        "promptVi": "Thời gian gặp mặt lần này đối với cả hai chúng ta đều khá thích hợp.",
        "promptZh": "这次见面的时间对我们俩都挺合适的。",
        "promptPinyin": "Zhè cì jiànmiàn de shíjiān duì wǒmen liǎ dōu tǐng héshì de.",
        "audioText": "这次见面的时间对我们俩都挺合适的。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这次见面的时间",
            "pinyin": "Zhè cì jiànmiàn de shíjiān"
          },
          {
            "id": "c1",
            "zh": "对我们俩",
            "pinyin": "duì wǒmen liǎ"
          },
          {
            "id": "c2",
            "zh": "都",
            "pinyin": "dōu"
          },
          {
            "id": "c3",
            "zh": "挺合适的。",
            "pinyin": "tǐng héshì de."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这次见面的时间",
            "pinyin": "Zhè cì jiànmiàn de shíjiān"
          },
          {
            "id": "c1",
            "zh": "对我们俩",
            "pinyin": "duì wǒmen liǎ"
          },
          {
            "id": "c3",
            "zh": "挺合适的。",
            "pinyin": "tǐng héshì de."
          },
          {
            "id": "c2",
            "zh": "都",
            "pinyin": "dōu"
          }
        ],
        "explanation": "Nhìn cực kỹ: Dù có 对我们俩 ở trước thì ở CUỐI CÂU vẫn không có tân ngữ theo sau từ cuối nên phải dùng 合适!"
      },
      {
        "id": "l058-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Giáo trình mới 3.0 rất phù hợp cho người mới bắt đầu tự học tại nhà', câu nào chuẩn nhất?",
        "promptZh": "Động từ 适合 + Đối tượng",
        "promptPinyin": "Xīn 3.0 jiàocái fēicháng shìhé...",
        "audioText": "新3.0教材非常适合初学者在家里自学。",
        "options": [
          {
            "id": "A",
            "text": "新3.0教材非常适合初学者在家里自学。",
            "pinyin": "Xīn 3.0 jiàocái fēicháng shìhé chūxuézhě zài jiālǐ zìxué.",
            "note": "Động từ 适合 + Chūxuézhě (người mới bắt đầu) chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "新3.0教材非常合适初学者。",
            "pinyin": "sai ngữ pháp dính tân ngữ sau 合适",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "初学者非常合适3.0的书。",
            "pinyin": "ngược nghĩa & sai loại từ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "适合的教材很初学者。",
            "pinyin": "loạn hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi đi sau 很 / 非常 vẫn cho phép ghép với 适合 (VD: 非常/很适合年轻人 = rất hợp với giới trẻ) vì 适合 cũng mang tính chất đánh giá được!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-059",
    "lessonNumber": 59,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 59: Phương Thức & Trải Qua: '通过 (tōngguò)' vs '经过 (jīngguò)' & '按照 (ànzhào)' vs '根据 (gēnjù)'",
    "subtitle": "Bí quyết phân biệt cặp từ đồng nghĩa 'kinh điển nhất' ở HSK 4–5!",
    "grammarFormula": "通过 = thông qua (cách thức/bài thi/nghị quyết/cánh cửa)  |  经过 = đi ngang qua (nơi chốn) / trải qua (quá trình/biến cố)  |  按照 (theo đúng quy tắc/kế hoạch) vs 根据 (dựa vào căn cứ/tình hình)",
    "keyTakeaway": "KIỂM TRA NHANH 2 GIÂY: Nói 'Tôi ĐÃ ĐỖ KỲ THI HSK' → CHỈ DÙNG '通过了考试' (CẤM dùng 经过了考试)! Ngược lại, 'Trên đường về nhà tôi đi ngang qua siêu thị' → CHỈ DÙNG '经过了超市'!",
    "focusWords": [
      {
        "zh": "通过",
        "pinyin": "tōngguò",
        "hanViet": "THÔNG QUÁ",
        "meaning": "thông qua (cách thức/phương tiện), thi đỗ/duyệt thông qua"
      },
      {
        "zh": "经过",
        "pinyin": "jīngguò",
        "hanViet": "KINH QUÁ",
        "meaning": "đi ngang qua địa điểm / trải qua quá trình / diễn biến (Danh từ)"
      },
      {
        "zh": "按照",
        "pinyin": "ànzhào",
        "hanViet": "ÁN CHIẾU",
        "meaning": "chiếu theo đúng (quy định, yêu cầu, bước làm)"
      },
      {
        "zh": "根据",
        "pinyin": "gēnjù",
        "hanViet": "CĂN CỨ",
        "meaning": "dựa theo, căn cứ vào (số liệu, tình hình thực tế)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "昨天我上班经过那家花店的时候，通过手机扫码买了一束玫瑰花。",
        "pinyin": "Zuótiān wǒ shàngbān jīngguò nà jiā huādiàn de shíhou, tōngguò shǒujī sǎomǎ mǎi le yí shù méiguīhuā.",
        "vi": "Hôm qua lúc đi làm ngang qua tiệm hoa đó, mình đã mua một bó hoa hồng thông qua quét mã điện thoại."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "你太厉害了！听说你按照新大纲练习了三个月，就顺利通过了HSK 5级考试！",
        "pinyin": "Nǐ tài lìhai le! Tīngshuō nǐ ànzhào xīn dàgāng liànxí le sān gè yuè, jiù shùnlì tōngguò le HSK wǔ jí kǎoshì!",
        "vi": "Bạn giỏi thật đấy! Nghe nói bạn ôn theo đề cương mới có ba tháng đã thuận lợi thi đỗ HSK cấp 5 rồi!"
      }
    ],
    "exercises": [
      {
        "id": "l059-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu nào sau đây dùng SAI GIỮA 经过 và 通过:",
        "promptZh": "*经过三个月的努力，我终于经过了面试！",
        "promptPinyin": "thi đỗ = 通过!",
        "audioText": "*经过三个月的努力，我终于经过了面试！",
        "options": [
          {
            "id": "A",
            "text": "Chữ thứ 2 sai! 'ĐỖ PHỎNG VẤN' bắt buộc dùng 通过了面试 (chỉ chữ đầu nêu trải qua thời gian 经过三个月 là đúng!)",
            "pinyin": "Phỏng vấn/Kỳ thi → dùng 通过",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Cả hai phải dùng 经过",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai phải bỏ hết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chữ đầu sai hoàn toàn",
            "pinyin": "không sai: 经过...的努力 dùng nhiều với quá trình!",
            "note": "Cả 通过 nỗ lực lẫn 经过 quá trình đều đúng cho vế 1, chỉ vế 'đỗ phỏng vấn' bắt buộc 通过!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân định rõ: ① Địa danh vật lý đi ngang (经过银行/经过长城) & Thời gian trải qua (经过半年) & Danh từ 'diễn biến sự việc' (事情的经过) → 经过; ② Thi đỗ (通过考试), duyệt dự án (通过方案), qua phương tiện/cầu nối (通过朋友介绍) → 通过!"
      },
      {
        "id": "l059-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ phù hợp nhất giữa 按照 (theo quy chuẩn có sẵn) và 根据 (dựa theo tình hình/chứng cứ) cho câu: 'Chúng ta cần ___ dự báo thời tiết để chuẩn bị quần áo phù hợp!'",
        "promptZh": "Cơ sở căn cứ thực tế",
        "promptPinyin": "gēnjù",
        "audioText": "根据 (căn cứ theo tình hình thay đổi thực tế như thời tiết, độ tuổi, số liệu!)",
        "options": [
          {
            "id": "A",
            "text": "根据 (căn cứ theo tình hình thay đổi thực tế như thời tiết, độ tuổi, số liệu!)",
            "pinyin": "根据",
            "note": "Chuẩn sắc thái 100%!"
          },
          {
            "id": "B",
            "text": "按照 (thường dùng với quy định/kế hoạch/thứ tự cứng: 按照规则, 按照要求)",
            "pinyin": "按照",
            "note": "Thời tiết không phải quy định bắt buộc!"
          },
          {
            "id": "C",
            "text": "经过",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "而且",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài ra, 根据 còn làm ĐỘNG TỪ và DANH TỪ được ('你这样说有什么根据?' = Nói vậy có căn cứ gì không?); 按照 chỉ là giới từ!"
      },
      {
        "id": "l059-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi muốn nói 'Quá trình diễn biến chi tiết của câu chuyện này rất ly kỳ', từ nào đóng vai DANH TỪ đặt sau '这件事的...' được?",
        "promptZh": "Khả năng làm Danh từ của 经过",
        "promptPinyin": "shìqing de jīngguò",
        "audioText": "这件事的经过非常感人。(经过 = diễn biến, đầu đuôi câu chuyện)",
        "options": [
          {
            "id": "A",
            "text": "这件事的经过非常感人。(经过 = diễn biến, đầu đuôi câu chuyện)",
            "pinyin": "经过 làm Danh từ!",
            "note": "Chuẩn HSK 5!"
          },
          {
            "id": "B",
            "text": "这件事的通过很感人。",
            "pinyin": "通过 không làm danh từ nghĩa 'diễn biến'",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "这件事的按照。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "这件事的或者。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tạo câu rất hay: 请你把事情的经过告诉我吧 (Xin hãy kể lại đầu đuôi sự việc cho tôi nghe với)!"
      },
      {
        "id": "l059-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu sử dụng phương thức cầu nối 通过:",
        "promptVi": "Thông qua sự giới thiệu nhiệt tình của bạn bè, anh ấy đã tìm được công việc rất tốt.",
        "promptZh": "通过朋友的热情介绍，他找到了一份好工作。",
        "promptPinyin": "Tōngguò péngyou de rèqíng jièshào, tā zhǎodào le yí fèn hěn hǎo de gōngzuò.",
        "audioText": "通过朋友的热情介绍，他找到了一份好工作。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "通过朋友的",
            "pinyin": "Tōngguò péngyou de"
          },
          {
            "id": "c1",
            "zh": "热情介绍，",
            "pinyin": "rèqíng jièshào,"
          },
          {
            "id": "c2",
            "zh": "他找到了",
            "pinyin": "tā zhǎodào le"
          },
          {
            "id": "c3",
            "zh": "一份好工作。",
            "pinyin": "yí fèn hǎo gōngzuò."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "通过朋友的",
            "pinyin": "Tōngguò péngyou de"
          },
          {
            "id": "c3",
            "zh": "一份好工作。",
            "pinyin": "yí fèn hǎo gōngzuò."
          },
          {
            "id": "c1",
            "zh": "热情介绍，",
            "pinyin": "rèqíng jièshào,"
          },
          {
            "id": "c2",
            "zh": "他找到了",
            "pinyin": "tā zhǎodào le"
          }
        ],
        "explanation": "Lượng từ cho công việc (工作) dùng 一份 (yí fèn) cực kỳ chuyên nghiệp chuẩn HSK 4–6!"
      },
      {
        "id": "l059-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Làm việc nhất định phải làm theo ĐÚNG trình tự quy định của công ty', chọn câu chuẩn nhất:",
        "promptZh": "Tuân thủ quy trình khuôn mẫu có sẵn",
        "promptPinyin": "ànzhào...guīdìng",
        "audioText": "做事一定要按照公司的规定来办。",
        "options": [
          {
            "id": "A",
            "text": "做事一定要按照公司的规定来办。",
            "pinyin": "Zuòshì yídìng yào ànzhào gōngsī de guīdìng lái bàn.",
            "note": "Cụm cố định 按照 + 规定/要求/计划 = chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "做事一定要经过公司。",
            "pinyin": "sai nghĩa hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "做事关于公司办。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "做事对公司来看。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bí quyết nhanh: theo lịch trình/hợp đồng/quy định → 按照; dựa vào sở thích/tình hình/bằng chứng → 根据!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-060",
    "lessonNumber": 60,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 60: Cặp Động Từ – Danh Từ Song Hành: '改变 (gǎibiàn)' vs '变化 (biànhuà)' & '坚持 (jiānchí)' vs '保持 (bǎochí)'",
    "subtitle": "Sạch bóng lỗi dùng sai Động từ có tân ngữ vs Động từ tự biến đổi!",
    "grammarFormula": "改变 (V/N: CHỦ ĐỘNG làm thay đổi cái gì → 改变计划/改变自己) vs 变化 (N/V nội động: SỰ THAY ĐỔI tự thân → 发生很大变化, CẤM nói *变化计划!)  |  坚持 (kiên trì làm/giữ quan điểm) vs 保持 (duy trì trạng thái: 保持安静/联系)",
    "keyTakeaway": "LỖI PHỔ BIẾN #1: Không bao giờ đặt tân ngữ đằng sau 变化 (*他变化了生活 = SAI! Phải nói: 他的生活发生了变化 hoặc 他改变了生活)!",
    "focusWords": [
      {
        "zh": "改变",
        "pinyin": "gǎibiàn",
        "hanViet": "CẢI BIẾN",
        "meaning": "thay đổi chủ động (có thể gắn tân ngữ: 改变主意/改变世界)"
      },
      {
        "zh": "变化",
        "pinyin": "biànhuà",
        "hanViet": "BIẾN HÓA",
        "meaning": "biến đổi / sự thay đổi (chủ yếu làm Danh từ hoặc tự biến đổi, KHÔNG kéo theo tân ngữ)"
      },
      {
        "zh": "坚持",
        "pinyin": "jiānchí",
        "hanViet": "KIÊN TRÌ",
        "meaning": "kiên trì (làm một hành động khó khăn liên tục: 坚持锻炼/坚持下去)"
      },
      {
        "zh": "保持",
        "pinyin": "bǎochí",
        "hanViet": "BẢO TRÌ",
        "meaning": "giữ gìn duy trì trạng thái (保持安静/保持联系/保持健康)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这几年我的家乡发生了很大的变化，人们的生活方式也改变了许多。",
        "pinyin": "Zhè jǐ nián wǒ de jiāxiāng fāshēng le hěn dà de biànhuà, rénmen de shēnghuó fāngshì yě gǎibiàn le xǔduō.",
        "vi": "Mấy năm nay quê hương tôi đã xảy ra sự thay đổi rất lớn, lối sống của mọi người cũng thay đổi rất nhiều."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "只要你平时坚持早睡早起，就能保持健康的身体和好心情！",
        "pinyin": "Zhǐyào nǐ píngshí jiānchí zǎoshuì zǎoqǐ, jiù néng bǎochí jiànkāng de shēntǐ hé hǎo xīnqíng!",
        "vi": "Chỉ cần ngày thường bạn kiên trì ngủ sớm dậy sớm, là có thể duy trì cơ thể khỏe mạnh và tâm trạng tốt!"
      }
    ],
    "exercises": [
      {
        "id": "l060-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu sau và tìm cặp ĐÚNG giữa 发生变化 và 改变:",
        "promptZh": "家乡发生了很大变化",
        "promptPinyin": "Jiāxiāng fāshēng le hěn dà biànhuà.",
        "audioText": "家乡发生了很大变化",
        "options": [
          {
            "id": "A",
            "text": "'Quê hương đổi khác nhiều': 家乡发生了很大变化 (Danh từ) HOẶC 家乡改变了很多 (Động từ)! Cấm nói *家乡变化了生活!",
            "pinyin": "发生 + 变化 / 改变 + Tân ngữ",
            "note": "Chuẩn mực HSK 4–5!"
          },
          {
            "id": "B",
            "text": "我要变化我的计划。",
            "pinyin": "dùng nhầm 变化 làm ngoại động từ",
            "note": "SAI NẶNG!"
          },
          {
            "id": "C",
            "text": "我改变发生了。",
            "pinyin": "lộn từ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "变化 là tính từ chỉ màu sắc",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẫu câu vàng trong thi viết HSK 4–5: '……发生了巨大的变化' (...đã có sự biến chuyển to lớn) hoặc '……产生了很大的影响' (...tạo ảnh hưởng lớn)!"
      },
      {
        "id": "l060-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng giữa 坚持 và 保持 điền vào hai ngữ cảnh thực tế: 'Trong thư viện mọi người hãy ___ im lặng!' & 'Tuy mệt nhưng anh ấy vẫn ___ chạy hết chặng đường!'",
        "promptZh": "Giữ trạng thái yên tĩnh vs Kiên trì hành động",
        "promptPinyin": "bǎochí vs jiānchí",
        "audioText": "保持 (保持安静 = giữ trạng thái yên tĩnh) / 坚持 (坚持跑完 = kiên trì hành động)",
        "options": [
          {
            "id": "A",
            "text": "保持 (保持安静 = giữ trạng thái yên tĩnh) / 坚持 (坚持跑完 = kiên trì hành động)",
            "pinyin": "保持 / 坚持",
            "note": "Phân biệt chuẩn chỉnh 100%!"
          },
          {
            "id": "B",
            "text": "坚持安静 / 保持跑完",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai sắc thái!"
          },
          {
            "id": "C",
            "text": "改变 / 变化",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "继续 / 打算",
            "pinyin": "yếu hơn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Danh sách đi với 保持: 保持安静 (giữ trật tự), 保持联系 (giữ liên lạc), 保持卫生 (giữ vệ sinh), 保持微笑 (giữ nụ cười), 保持冷静 (giữ bình tĩnh)!"
      },
      {
        "id": "l060-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '虽然大家都反对，但他还是坚持自己的意见' (Mặc dù ai cũng phản đối nhưng anh ấy vẫn bảo lưu/kiên định ý kiến của mình), 坚持 có mang được tân ngữ là danh từ 意见 không?",
        "promptZh": "Cách dùng mở rộng của 坚持",
        "promptPinyin": "jiānchí zìjǐ de yìjiàn",
        "audioText": "CÓ! 坚持 giữ vững quan điểm/nguyên tắc (坚持意见 / 坚持原则) hoàn toàn đúng chuẩn!",
        "options": [
          {
            "id": "A",
            "text": "CÓ! 坚持 giữ vững quan điểm/nguyên tắc (坚持意见 / 坚持原则) hoàn toàn đúng chuẩn!",
            "pinyin": "坚持 + Quan điểm/Hành động",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "Không, chỉ đi với động từ",
            "pinyin": "sai",
            "note": "Đi được cả với danh từ nguyên tắc và động từ!"
          },
          {
            "id": "C",
            "text": "Phải đổi thành 保持意见",
            "pinyin": "không chuẩn bằng 坚持意见",
            "note": "Sai sắc thái kiên định"
          },
          {
            "id": "D",
            "text": "Không cần tân ngữ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Để ý động từ đi với 保持 là DANH TỪ TRẠNG THÁI (安静/联系/距离), còn 坚持 gắn với ĐỘNG TỪ HÀNH ĐỘNG (坚持学习) hoặc LẬP TRƯỜNG (坚持观点)!"
      },
      {
        "id": "l060-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chúc bạn bè trước khi chia tay cực ý nghĩa bằng 保持:",
        "promptVi": "Sau khi tốt nghiệp về nước, chúng ta nhất định phải luôn giữ liên lạc nhé!",
        "promptZh": "毕业回国以后，我们一定要一直保持联系啊！",
        "promptPinyin": "Bìyè huíguó yǐhòu, wǒmen yídìng yào yìzhí bǎochí liánxì a!",
        "audioText": "毕业回国以后，我们一定要一直保持联系啊！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "毕业回国以后，",
            "pinyin": "Bìyè huíguó yǐhòu,"
          },
          {
            "id": "c1",
            "zh": "我们一定要",
            "pinyin": "wǒmen yídìng yào"
          },
          {
            "id": "c2",
            "zh": "一直",
            "pinyin": "yìzhí"
          },
          {
            "id": "c3",
            "zh": "保持联系啊！",
            "pinyin": "bǎochí liánxì a!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "保持联系啊！",
            "pinyin": "bǎochí liánxì a!"
          },
          {
            "id": "c2",
            "zh": "一直",
            "pinyin": "yìzhí"
          },
          {
            "id": "c0",
            "zh": "毕业回国以后，",
            "pinyin": "Bìyè huíguó yǐhòu,"
          },
          {
            "id": "c1",
            "zh": "我们一定要",
            "pinyin": "wǒmen yídìng yào"
          }
        ],
        "explanation": "Cụm 保持联系 (giữ liên lạc) là câu cửa miệng cực kỳ tình cảm khi chia tay bạn bè, đối tác Trung Quốc!"
      },
      {
        "id": "l060-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Công nghệ AI đang làm thay đổi cách chúng ta làm việc và học tập', viết chuẩn HSK 3.0 là gì?",
        "promptZh": "Tác động làm thay đổi chủ động",
        "promptPinyin": "gǎibiànzhe...",
        "audioText": "人工智能技术正在改变我们的工作和学习方式。",
        "options": [
          {
            "id": "A",
            "text": "人工智能技术正在改变我们的工作和学习方式。",
            "pinyin": "Róngōng zhìnéng jìshù zhèngzài gǎibiàn wǒmen de gōngzuò hé xuéxí fāngshì.",
            "note": "Dùng ngoại động từ 改变 tác động trực tiếp vào tân ngữ 方式!"
          },
          {
            "id": "B",
            "text": "人工智能正在变化我们的方式。",
            "pinyin": "sai dùng 变化 kéo theo tân ngữ",
            "note": "SAI BẪY CHẾT NGƯỜI!"
          },
          {
            "id": "C",
            "text": "我们变化了人工智能。",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "坚持改变了科技。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tổng hợp từ vựng công nghệ 3.0 mới: 人工智能 (AI - trí tuệ nhân tạo), 方式 (phương thức), 发生巨大变化 (xảy ra biến đổi lớn)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-061",
    "lessonNumber": 61,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 61: Chất Lượng & Tiến Độ: '按时 (ànshí)' vs '及时 (jíshí)' & '顺利 (shùnlì)' vs '流利 (liúlì)'",
    "subtitle": "Cặp từ phát âm na ná nhưng ngữ cảnh khác nhau một trời một vực!",
    "grammarFormula": "按时 = ĐÚNG GIỜ hẹn định sẵn (按时上班, 按时交作业) vs 及时 = KỊP THỜI ứng phó (及时发现问题, 及时送医院)  |  顺利 = trôi chảy THUẬN LỢI (công việc/hành trình) vs 流利 = LƯU LOÁT (nói ngoại ngữ)",
    "keyTakeaway": "TRÁNH LỖI NGƯỢC CỰC KỲ HAY GẶP: CẤM nói '*他汉语说得很顺利!' (phải là 流利 — lưu loát miệng lưỡi!); và CẤM nói '*祝你一路流利!' (phải là 顺利 — thuận buồm xuôi gió)!",
    "focusWords": [
      {
        "zh": "按时",
        "pinyin": "ànshí",
        "hanViet": "ÁN THÌ",
        "meaning": "đúng giờ, đúng hạn (có lịch sẵn)"
      },
      {
        "zh": "及时",
        "pinyin": "jíshí",
        "hanViet": "CẬP THÌ",
        "meaning": "kịp thời (nhanh chóng xử lý trước khi muộn/xấu)"
      },
      {
        "zh": "顺利",
        "pinyin": "shùnlì",
        "hanViet": "THUẬN LỢI",
        "meaning": "thuận lợi, suôn sẻ (công việc, dự án, chuyến đi)"
      },
      {
        "zh": "流利",
        "pinyin": "liúlì",
        "hanViet": "LƯU LỢI",
        "meaning": "lưu loát, trôi chảy (nói ngôn ngữ)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "幸亏消防员及时赶到，这场大火才没有造成更大的损失！",
        "pinyin": "Xìngkuī xiāofángyuán jíshí gǎndào, zhè chǎng dàhuǒ cái méiyǒu zàochéng gèng dà de sǔnshī!",
        "vi": "May mà lính cứu hỏa kịp thời tới nơi, đám cháy này mới không gây ra thiệt hại lớn hơn!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "这次去北京出差特别顺利，谈判也按时结束了！",
        "pinyin": "Zhè cì qù Běijīng chūchāi tèbié shùnlì, tánpàn yě ànshí jiéshù le!",
        "vi": "Chuyến công tác Bắc Kinh lần này đặc biệt thuận lợi, đàm phán cũng kết thúc đúng giờ định sẵn luôn!"
      }
    ],
    "exercises": [
      {
        "id": "l061-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định câu chúc hay dùng khi bạn chuẩn bị lên đường đi du lịch/thi cử:",
        "promptZh": "祝你一切顺利！",
        "promptPinyin": "Zhù nǐ yíqiè shùnlì!",
        "audioText": "祝你一切顺利！",
        "options": [
          {
            "id": "A",
            "text": "祝你一切顺利！(Chúc bạn mọi việc đều thuận lợi suôn sẻ!)",
            "pinyin": "顺利 = công việc/cuộc sống suôn sẻ",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "祝你一切流利！",
            "pinyin": "流利 chỉ dành cho nói ngôn ngữ!",
            "note": "Rất kỳ cục nếu chúc mọi việc 'lưu loát'!"
          },
          {
            "id": "C",
            "text": "祝你及时！",
            "pinyin": "chúc bạn kịp lúc?",
            "note": "Không dùng chúc như vậy"
          },
          {
            "id": "D",
            "text": "祝你按时！",
            "pinyin": "chúc đúng giờ?",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý khẩu vị dùng từ: 一帆风顺 / 一切顺利 (mọi sự thuận lợi); 口语流利 (khẩu ngữ lưu loát)!"
      },
      {
        "id": "l061-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng giữa 按时 và 及时: 'Nếu phát hiện máy bị lỗi, hãy ___ thông báo ngay cho bộ phận kỹ thuật!' & 'Mỗi ngày uống thuốc ___ mới nhanh khỏi!'",
        "promptZh": "Kịp thời ứng cứu vs Đúng giờ theo lịch",
        "promptPinyin": "jíshí vs ànshí",
        "audioText": "及时 (xử lý khẩn cấp kịp lúc) / 按时 (tuân thủ giờ giấc định kỳ)",
        "options": [
          {
            "id": "A",
            "text": "及时 (xử lý khẩn cấp kịp lúc) / 按时 (tuân thủ giờ giấc định kỳ)",
            "pinyin": "及时 / 按时",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "按时 / 及时",
            "pinyin": "đúng giờ máy mới hỏng báo thì vô nghĩa!",
            "note": "Ngược ngữ cảnh!"
          },
          {
            "id": "C",
            "text": "顺利 / 流利",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "居然 / 竟然",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt câu thử: Không có lịch hẹn sẵn mà sự cố bất ngờ ập tới → cần 【及时】; có lịch 8h làm việc, hạn thứ 6 nộp bài → cần 【按时】!"
      },
      {
        "id": "l061-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong 2 từ 及时 và 按时, từ nào là TÍNH TỪ (có thể gắn 很/非常 ở trước và 的 ở sau để khen người/việc: 'Trận mưa này đến thật kịp lúc!')?",
        "promptZh": "Từ loại đặc biệt của 及时",
        "promptPinyin": "zhè chǎng yǔ xià de zhēn jíshí",
        "audioText": "及时 (vừa làm phó từ trước V, vừa làm Tính từ: 很及时, 一场及时的雨!)",
        "options": [
          {
            "id": "A",
            "text": "及时 (vừa làm phó từ trước V, vừa làm Tính từ: 很及时, 一场及时的雨!)",
            "pinyin": "及时 làm được cả Tính từ!",
            "note": "Kiến thức Band 5–6!"
          },
          {
            "id": "B",
            "text": "按时 làm tính từ kiểu *很按时的雨",
            "pinyin": "按时 chỉ là Phó từ — không nói *很按时!",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "Cả hai không đi được với 不",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả hai đều là danh từ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Câu ngạn ngữ hay khen giải pháp cứu nguy: '这场雨下得太及时了!' (Cơn mưa này rơi thật kịp thời quá đi mất!)."
      },
      {
        "id": "l061-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nhận xét tiến độ thuận lợi và kết thúc đúng hạn:",
        "promptVi": "Nhờ sự phối hợp của mọi người, hội nghị hôm nay diễn ra vô cùng thuận lợi.",
        "promptZh": "由于大家的配合，今天的会议进行得非常顺利。",
        "promptPinyin": "Yóuyú dàjiā de pèihé, jīntiān de huìyì jìnxíng de fēicháng shùnlì.",
        "audioText": "由于大家的配合，今天的会议进行得非常顺利。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "由于大家的配合，",
            "pinyin": "Yóuyú dàjiā de pèihé,"
          },
          {
            "id": "c1",
            "zh": "今天的会议",
            "pinyin": "jīntiān de huìyì"
          },
          {
            "id": "c2",
            "zh": "进行得",
            "pinyin": "jìnxíng de"
          },
          {
            "id": "c3",
            "zh": "非常顺利。",
            "pinyin": "fēicháng shùnlì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "今天的会议",
            "pinyin": "jīntiān de huìyì"
          },
          {
            "id": "c0",
            "zh": "由于大家的配合，",
            "pinyin": "Yóuyú dàjiā de pèihé,"
          },
          {
            "id": "c3",
            "zh": "非常顺利。",
            "pinyin": "fēicháng shùnlì."
          },
          {
            "id": "c2",
            "zh": "进行得",
            "pinyin": "jìnxíng de"
          }
        ],
        "explanation": "Động từ 进行 (tiến hành diễn ra) kết hợp rất mượt với bổ ngữ trạng thái 进行得非常顺利!"
      },
      {
        "id": "l061-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn khen người bạn nước ngoài 'Tiếng Trung của anh ấy nói cực kỳ lưu loát và chuẩn nữa!', chọn câu đúng:",
        "promptZh": "Khen kỹ năng ngôn ngữ bằng 流利",
        "promptPinyin": "liúlì",
        "audioText": "他的中文说得不仅流利，而且发音也很标准！",
        "options": [
          {
            "id": "A",
            "text": "他的中文说得不仅流利，而且发音也很标准！",
            "pinyin": "不仅流利，而且标准",
            "note": "Khen cực chuẩn xác!"
          },
          {
            "id": "B",
            "text": "他的中文说得很顺利。",
            "pinyin": "sai dùng 顺利 thay 流利",
            "note": "Lỗi nhầm Hán Việt phổ biến!"
          },
          {
            "id": "C",
            "text": "他中文及时说出来。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "他说话很按时。",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tại sao tiếng Việt hay bị lộn? Vì 'thuận' và 'lưu' đều dịch na ná nhau ở âm Hán Việt, hãy nhớ chữ 流 (chảy dạt dào như dòng nước) = 流利 (nói tuôn chảy lưu loát)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-062",
    "lessonNumber": 62,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 62: Phỏng Đoán & Ước Lượng: '大约 (dàyuē)' vs '大概 (dàgài)' vs '左右 (zuǒyòu)' vs '恐怕 (kǒngpà)'",
    "subtitle": "Nói phỏng đoán tinh tế như người bản xứ: Đừng đặt nhầm chỗ 字左右 hay 恐怕!",
    "grammarFormula": "大约 = khoảng chừng (CHỈ đi với SỐ LƯỢNG)  |  大概 = đại khái / có lẽ (đi với CẢ số lượng & phỏng đoán sự việc)  |  左右 = khoảng (đặt SAU con số!)  |  恐怕 = e rằng (đoán điều hơi bất lợi / từ chối khéo)",
    "keyTakeaway": "CẢM BẪY VỊ TRÍ VÀ SỐ LƯỢNG: ① '大约' đứng TRƯỚC số (大约十个人), '左右' đứng SAU cụm số+lượng từ (十个人左右) và CẤM dùng chung *大约十个人左右!; ② 恐怕 mang sắc thái lo lắng điều bất lợi hoặc từ chối khéo!",
    "focusWords": [
      {
        "zh": "大约",
        "pinyin": "dàyuē",
        "hanViet": "ĐẠI ƯỚC",
        "meaning": "khoảng chừng (chỉ đứng trước con số / thời gian ước lượng)"
      },
      {
        "zh": "大概",
        "pinyin": "dàgài",
        "hanViet": "ĐẠI KHÁI",
        "meaning": "có lẽ, đại khái (đoán sự việc & số lượng)"
      },
      {
        "zh": "……左右",
        "pinyin": "...zuǒyòu",
        "hanViet": "TẢ HỮU",
        "meaning": "khoảng chừng (đứng NGAY SAU con số + lượng từ)"
      },
      {
        "zh": "恐怕",
        "pinyin": "kǒngpà",
        "hanViet": "KHỦNG PHẠ",
        "meaning": "e rằng, sợ là (đoán điều xấu hoặc từ chối khéo)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "从北京坐高铁到上海，大约需要五个小时左右……不对，应该说五个小时左右就行了！",
        "pinyin": "Cóng Běijīng zuò gāotiě dào Shànghǎi, wǔ gè xiǎoshí zuǒyòu jiù xíng le!",
        "vi": "Từ Bắc Kinh đi tàu cao tốc tới Thượng Hải mất khoảng chừng 5 tiếng đồng hồ là tới rồi!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "看外边乌云密布的，今天下午恐怕会下大雨，你大概几点回来？",
        "pinyin": "Kàn wàibiān wūyún mìbù de, jīntiān xiàwǔ kǒngpà huì xià dàyǔ, nǐ dàgài jǐ diǎn huílái?",
        "vi": "Nhìn bên ngoài mây đen kịt kìa, chiều nay e rằng sẽ mưa to đấy, bạn khoảng mấy giờ về?"
      }
    ],
    "exercises": [
      {
        "id": "l062-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và phát hiện câu NÀO VIẾT ĐÚNG quy tắc ước lượng con số HSK 3.0:",
        "promptZh": "二十岁左右 / 大约二十岁",
        "promptPinyin": "không gộp cả hai!",
        "audioText": "二十岁左右 / 大约二十岁",
        "options": [
          {
            "id": "A",
            "text": "这双鞋大约三百块钱。(HOẶC 三百块钱左右 — chỉ chọn 1 trong 2, CẤM gộp chung!)",
            "pinyin": "大约 trước SỐ | 左右 sau LƯỢNG TỪ",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "这双鞋大约三百块钱左右。",
            "pinyin": "dùng thừa kép 大约 + 左右",
            "note": "SAI BẪY HSK hay trừ điểm!"
          },
          {
            "id": "C",
            "text": "大约他明天不来了。",
            "pinyin": "大约 chỉ ước lượng SỐ, đoán sự việc phải dùng 大概 / 恐怕!",
            "note": "Sai loại từ!"
          },
          {
            "id": "D",
            "text": "三十左右岁。",
            "pinyin": "左右 phải đặt SAU lượng từ 岁 → 三十岁左右!",
            "note": "Sai vị trí!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ 2 chữ cực chắc: ① Chữ 'khoảng' trước số = 大约 (hoặc 差不多); ② Chữ 'khoảng' sau cụm số+lượng từ = 左右 (三天左右, 五点左右, 50公斤左右)!"
      },
      {
        "id": "l062-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ phù hợp nhất cho lời từ chối khéo / dự đoán việc không may: 'Bây giờ kẹt xe lắm, tôi ___ không kịp đến sân bay đúng giờ rồi!'",
        "promptZh": "e rằng / sợ rằng việc xấu",
        "promptPinyin": "kǒngpà",
        "audioText": "恐怕 (mang nét lo ngại 'e rằng...')",
        "options": [
          {
            "id": "A",
            "text": "恐怕 (mang nét lo ngại 'e rằng...')",
            "pinyin": "恐怕",
            "note": "Lịch sự và đúng sắc thái nhất!"
          },
          {
            "id": "B",
            "text": "大约 (chỉ gắn số lượng)",
            "pinyin": "大约",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "大概 (hơi thờ ơ thiếu sắc thái lo âu bằng 恐怕)",
            "pinyin": "大概",
            "note": "Ở câu có 赶不上 (không kịp) thì 恐怕 sát 100% hơn!"
          },
          {
            "id": "D",
            "text": "左右",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ chối lời mời lịch sự kiểu Á Đông: '真不好意思，这个周末我恐怕有点儿事，去不了了!' (Ngại quá, cuối tuần này e rằng mình có chút việc nên không đi được rồi!)"
      },
      {
        "id": "l062-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Vì sao câu '今天他为什么没来？——我也不清楚，___生病了吧。' dùng 大概 mà KHÔNG dùng được 大约?",
        "promptZh": "大概 đoán lý do vs 大约 ước lượng số",
        "promptPinyin": "dàgài đoán lý do",
        "audioText": "Vì đây là PHỎNG ĐOÁN SỰ VIỆC không chứa con số; chỉ có 大概 (có lẽ) mới dùng cho mệnh đề suy đoán!",
        "options": [
          {
            "id": "A",
            "text": "Vì đây là PHỎNG ĐOÁN SỰ VIỆC không chứa con số; chỉ có 大概 (có lẽ) mới dùng cho mệnh đề suy đoán!",
            "pinyin": "大概 = có lẽ (mệnh đề + số); 大约 = ước lượng số",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Vì 大约 dùng ở quá khứ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Vì 大概 đứng ở cuối câu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Do thiếu 左右",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài ra, 大概 còn làm tính từ/danh từ: '告诉我一个大概的意思' (Kể cho tôi biết ý đại khái thôi) — 大约 không dùng được như vậy!"
      },
      {
        "id": "l062-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu ước lượng thời gian chuẩn mực không mắc lỗi lặp:",
        "promptVi": "Quyển từ điển dày như vậy đọc hết chắc mất chừng khoảng hai tháng.",
        "promptZh": "这么厚的字典读完大约需要两个月。",
        "promptPinyin": "Zhème hòu de zìdiǎn dúwán dàyuē xūyào liǎng gè yuè.",
        "audioText": "这么厚的字典读完大约需要两个月。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这么厚的字典",
            "pinyin": "Zhème hòu de zìdiǎn"
          },
          {
            "id": "c1",
            "zh": "读完",
            "pinyin": "dúwán"
          },
          {
            "id": "c2",
            "zh": "大约需要",
            "pinyin": "dàyuē xūyào"
          },
          {
            "id": "c3",
            "zh": "两个月。",
            "pinyin": "liǎng gè yuè."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这么厚的字典",
            "pinyin": "Zhème hòu de zìdiǎn"
          },
          {
            "id": "c3",
            "zh": "两个月。",
            "pinyin": "liǎng gè yuè."
          },
          {
            "id": "c2",
            "zh": "大约需要",
            "pinyin": "dàyuē xūyào"
          },
          {
            "id": "c1",
            "zh": "读完",
            "pinyin": "dúwán"
          }
        ],
        "explanation": "Nếu muốn đổi sang 左右, nói gọn là: 读完需要两个月左右!"
      },
      {
        "id": "l062-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi đại khái nắm được nội dung bài giảng mới 3.0 hôm nay rồi', chọn câu dùng ĐÚNG từ loại:",
        "promptZh": "Đại khái hiểu nội dung",
        "promptPinyin": "dàgài liǎojiě le",
        "audioText": "我大概了解了今天3.0新课的内容。",
        "options": [
          {
            "id": "A",
            "text": "我大概了解了今天3.0新课的内容。",
            "pinyin": "Wǒ dàgài liǎojiě le jīntiān 3.0 xīnkè de nèiróng.",
            "note": "Phó từ 大概 đặt trước động từ 了解 rất mượt!"
          },
          {
            "id": "B",
            "text": "我大约了解了内容。",
            "pinyin": "sai dùng 大约 không có con số",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "我了解内容左右了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我恐怕了解了。",
            "pinyin": "nghe thành sợ hiểu lầm?",
            "note": "Sai sắc thái"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cứ có chữ 'đại khái / chắc là / có lẽ' gắn với động từ hoặc tình huống → chọn ngay 大概!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-063",
    "lessonNumber": 63,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Phân biệt từ 3.0",
    "title": "Bài 63: Bí Ẩn Ngược Nghĩa Cực Thú Vị Của '差点儿 (chàdiǎnr)' & '几乎 (jīhū)'",
    "subtitle": "Vì sao nói 'Tôi suýt nữa KHÔNG đỗ' vs 'Tôi suýt nữa BỊ NGÃ' đều dùng 差点儿 mà chữ 没 lại gây lú?!",
    "grammarFormula": "Việc XẤU suýt xảy ra (ngã, trễ, mất): 差点儿 + V = 差点儿 + 没 + V (Cả hai ĐỀU mang nghĩa CHƯA XẢY RA!)  |  Việc TỐT suýt đạt (nhưng trật): 差点儿没 + V = suýt nữa KHÔNG làm được (thực tế: VẪN LÀM ĐƯỢC ở phút chót!) vs 差点儿 + V (thực tế: THẤT BẠI!)",
    "keyTakeaway": "CÂU KINH ĐIỂN LỊCH SỬ BÓNG ĐÁ: '差点儿输了' = suýt thua (tức THẮNG!); '差点儿赢了' = suýt thắng (tức THUA!). Nhờ quy tắc: Với việc XẤU (ngã, mất, trễ), người nói mừng húm nên thêm 没 hay bỏ 没 ĐỀU NGHĨA LÀ MAY MẮN CHƯA BỊ!",
    "focusWords": [
      {
        "zh": "差点儿",
        "pinyin": "chàdiǎnr",
        "hanViet": "SOÁI ĐIỂM NHI",
        "meaning": "suýt nữa thì (việc bất ngờ sượt qua)"
      },
      {
        "zh": "几乎",
        "pinyin": "jīhū",
        "hanViet": "CƠ HỒ",
        "meaning": "hầu như, gần như toàn bộ (mức độ sát ~99%, dùng cả trạng thái tĩnh)"
      },
      {
        "zh": "差点儿没赶上",
        "pinyin": "chàdiǎnr méi gǎnshàng",
        "hanViet": "SUÝT KHÔNG KỊP",
        "meaning": "suýt nữa thì trễ tàu (nhưng VẪN KỊP lên tàu!)"
      },
      {
        "zh": "幸好 / 幸亏",
        "pinyin": "xìnghǎo / xìngkuī",
        "hanViet": "HẠNH HẢO",
        "meaning": "may mà (hú vía thoát nạn)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "早高峰路上太堵了，我差点儿没赶上九点的飞机！幸亏提前出门了！",
        "pinyin": "Zǎo gāofēng lùshang tài dǔ le, wǒ chàdiǎnr méi gǎnshàng jiǔ diǎn de fēijī! Xìngkuī tíqián chūmén le!",
        "vi": "Giờ cao điểm sáng tắc đường quá trời, mình suýt chút nữa thì không kịp chuyến bay 9 giờ! May mà ra khỏi nhà từ sớm!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "哎呀，外边地滑，刚才我差点儿摔倒（也说：差点儿没摔倒），全班几乎每个人都带防滑鞋了。",
        "pinyin": "Āiya, wàibiān dì huá, gāngcái wǒ chàdiǎnr shuāidǎo, quánbān jīhū měi gè rén dōu dài fánghuá xié le.",
        "vi": "Ui chà, ngoài sân đường trơn lắm, vừa nãy mình suýt chút nữa ngã nhào, cả lớp hầu như ai cũng mang giày chống trượt hết rồi."
      }
    ],
    "exercises": [
      {
        "id": "l063-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu: '他今天差点儿迟到了' và '他今天差点儿没迟到' — cả hai câu này cho biết rốt cuộc hôm nay anh ta có BỊ MUỘN GIỜ không?",
        "promptZh": "差点儿迟到 vs 差点儿没迟到",
        "promptPinyin": "chuyện xấu (muộn/ngã)",
        "audioText": "差点儿迟到 vs 差点儿没迟到",
        "options": [
          {
            "id": "A",
            "text": "Cả hai ĐỀU CÓ NGHĨA LÀ MAY MẮN KHÔNG BỊ MUỘN! (Với việc xấu, thêm hay bớt 没 nghĩa vẫn là chưa bị!)",
            "pinyin": "Đều chưa bị muộn!",
            "note": "Bí mật thú vị nhất Hán ngữ 3.0!"
          },
          {
            "id": "B",
            "text": "Câu 1 bị muộn, câu 2 không",
            "pinyin": "sai",
            "note": "Sai! 差点儿 không mang nghĩa 'đã xảy ra'"
          },
          {
            "id": "C",
            "text": "Cả hai đều bị muộn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Câu 2 nghĩa là cố tình đi muộn",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vì với điều KHÔNG MONG MUỐN (迟到 muộn, 摔倒 ngã, 丢 tiền), trong tâm người nói vừa nghĩ 'suýt ngã' vừa mừng 'suýt nữa không thoát nổi' nên cả hai câu cùng trỏ về kết quả AN TOÀN!"
      },
      {
        "id": "l063-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Ngược lại, với VIỆC TỐT MONG MUỐN (VD: KỊP tàu, ĐỖ đại học, BẮT được bóng): Nếu nói '我差点儿就考上了清华大学！', kết quả cuối cùng là ĐẬU hay RỚT?",
        "promptZh": "Chú ý bẫy việc TỐT với 差点儿",
        "promptPinyin": "suýt đậu = RỚT!",
        "audioText": "RỚT (chỉ thiếu 1 điểm xíu nữa là đậu — đáng tiếc chưa đạt được!)",
        "options": [
          {
            "id": "A",
            "text": "RỚT (chỉ thiếu 1 điểm xíu nữa là đậu — đáng tiếc chưa đạt được!)",
            "pinyin": "thiếu 1 chút nữa → chưa đạt!",
            "note": "Hiểu đúng 100% HSK 5!"
          },
          {
            "id": "B",
            "text": "ĐẬU thủ khoa",
            "pinyin": "sai!",
            "note": "Muốn nói 'suýt rớt nhưng vẫn đậu vào phút chót' phải nói: 我差点儿没考上!"
          },
          {
            "id": "C",
            "text": "Không đi thi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Còn chưa biết điểm",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo kiểm tra với việc TỐT (考上 đậu, 买到 mua được, 赶上 kịp): Hễ thấy CHỮ 没 (差点儿没考上 = suýt không đậu → TỨC LÀ ĐẬU!); Không có 没 (差点儿考上 = suýt đậu → RỚT mất tiêu rồi)!"
      },
      {
        "id": "l063-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Phòng họp rộng này HẦU NHƯ đã chật kín người rồi / Hầu như ngày nào tôi cũng uống trà', từ nào ĐÚNG hơn 差点儿?",
        "promptZh": "Trạng thái gần toàn bộ (~99%): 几乎",
        "promptPinyin": "jīhū",
        "audioText": "几乎 (几乎坐满了 / 几乎每天 — diễn tả tỷ lệ gần 100% chứ không phải 'suýt nữa lỡ')",
        "options": [
          {
            "id": "A",
            "text": "几乎 (几乎坐满了 / 几乎每天 — diễn tả tỷ lệ gần 100% chứ không phải 'suýt nữa lỡ')",
            "pinyin": "几乎 + 都/没/全...",
            "note": "Chuẩn tuyệt đối!"
          },
          {
            "id": "B",
            "text": "差点儿每天喝茶",
            "pinyin": "sai nghĩa thói quen lặp lại!",
            "note": "差点儿 chỉ khoảnh khắc sượt qua chứ không nói 'suýt nữa ngày nào cũng vậy'!"
          },
          {
            "id": "C",
            "text": "一直没",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "居然",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặc sản của 几乎: rất hay đi kèm với lượng tổng hợp như 几乎所有的人 (hầu như tất cả mọi người), 几乎每天 (hầu như mỗi ngày), 几乎一模一样 (gần như giống hệt nhau)!"
      },
      {
        "id": "l063-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu diễn tả tỉ lệ rộng lớn bằng 几乎:",
        "promptVi": "Cuốn từ điển này hầu như bao gồm hết toàn bộ từ vựng HSK thông dụng rồi.",
        "promptZh": "这本词典几乎包括了所有常用词汇。",
        "promptPinyin": "Zhè běn cídiǎn jīhū bāokuò le suǒyǒu chángyòng de HSK cíhuì.",
        "audioText": "这本词典几乎包括了所有常用词汇。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这本词典",
            "pinyin": "Zhè běn cídiǎn"
          },
          {
            "id": "c1",
            "zh": "几乎",
            "pinyin": "jīhū"
          },
          {
            "id": "c2",
            "zh": "包括了",
            "pinyin": "bāokuò le"
          },
          {
            "id": "c3",
            "zh": "所有常用词汇。",
            "pinyin": "suǒyǒu chángyòng cíhuì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "所有常用词汇。",
            "pinyin": "suǒyǒu chángyòng cíhuì."
          },
          {
            "id": "c0",
            "zh": "这本词典",
            "pinyin": "Zhè běn cídiǎn"
          },
          {
            "id": "c1",
            "zh": "几乎",
            "pinyin": "jīhū"
          },
          {
            "id": "c2",
            "zh": "包括了",
            "pinyin": "bāokuò le"
          }
        ],
        "explanation": "Dùng 几乎 đặt gọn ngay trước động từ 包括了 cực kỳ tự nhiên!"
      },
      {
        "id": "l063-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Trời tối om rồi, tôi HÚ VÍA SUÝT NỮA ĐI NHẦM VÀO PHÒNG KHÁC!', câu nào chuẩn khẩu ngữ nhất?",
        "promptZh": "Cảm thán thoát nạn phút chót",
        "promptPinyin": "chàdiǎnr zǒucuò...",
        "audioText": "太黑了，我差点儿走错房间了！",
        "options": [
          {
            "id": "A",
            "text": "太黑了，我差点儿走错房间了！",
            "pinyin": "Tài hēi le, wǒ chàdiǎnr zǒucuò fángjiān le!",
            "note": "Bổ ngữ kết quả 错 + 差点儿 = chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "我几乎走错房没。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "差点儿几乎我错了。",
            "pinyin": "lặp đôi sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "幸亏我走错了房间。",
            "pinyin": "thành 'may mà đi nhầm?!'",
            "note": "Sai logic hoàn toàn!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý đừng nhầm 差点儿 với 几乎 khi kể chuyện đã thoát nạn: việc đột ngột 1 lần 'suýt ngã/suýt nhầm' dùng 差点儿 nghe sống động hơn nhiều!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-064",
    "lessonNumber": 64,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 64: Đại Từ Nghi Vấn Phiếm Chỉ ('谁都 / 什么都 / 哪儿都 / 怎么也…不')",
    "subtitle": "Mở rộng công năng: Không hỏi ai cả, mà dùng từ nghi vấn để nói 'BẤT CỨ AI / BẤT CỨ ĐÂU CŨNG ĐỀU'!",
    "grammarFormula": "谁 / 什么 / 哪儿 / 什么时候 / 怎么  +  都 / 也  +  V / Adj  (Không có ý hỏi nữa mà mang nghĩa TỔNG QUÁT 100% hoặc PHỦ ĐỊNH TUYỆT ĐỐI)",
    "keyTakeaway": "CẤM GỘP DẤU HỎI (?): '谁都知道' (Ai cũng biết — ĐÚNG chấm hết câu.); dùng với phủ định '我怎么也想不起来' (Tôi nghĩ cách nào cũng chẳng nhớ nổi ra!)!",
    "focusWords": [
      {
        "zh": "谁都",
        "pinyin": "shéi dōu",
        "hanViet": "THÙY ĐÔ",
        "meaning": "ai cũng (đều...)"
      },
      {
        "zh": "什么都",
        "pinyin": "shénme dōu",
        "hanViet": "THẬP MA ĐÔ",
        "meaning": "cái gì cũng... / cái gì cũng không..."
      },
      {
        "zh": "哪儿也不去",
        "pinyin": "nǎr yě bú qù",
        "hanViet": "NẢ NHI DÃ BẤT KHỨ",
        "meaning": "chẳng đi đâu hết"
      },
      {
        "zh": "怎么也……不",
        "pinyin": "zěnme yě...bù",
        "hanViet": "CHẨM MA DÃ BẤT",
        "meaning": "làm cách nào cũng không nổi"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这家川菜馆口碑太好了，每天什么时候来都坐满了客人！",
        "pinyin": "Zhè jiā Chuāncàiguǎn kǒubēi tài hǎo le, měitiān shénme shíhou lái dōu zuòmǎn le kèrén!",
        "vi": "Quán Tứ Xuyên này tiếng tăm tốt quá, mỗi ngày lúc nào tới cũng ngồi chật kín khách!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是啊，我怎么也忘不了他们家的麻婆豆腐，不管什么菜都特别地道！",
        "pinyin": "Shì a, wǒ zěnme yě wàngbuliǎo tāmen jiā de Mápó Dòufu, bùguǎn shénme cài dōu tèbié dìdao!",
        "vi": "Đúng vậy, mình làm thế nào cũng không quên nổi món Đậu phụ Ma Bà nhà họ, bất kể món nào cũng chuẩn vị chính gốc!"
      }
    ],
    "exercises": [
      {
        "id": "l064-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu '他什么也不吃，就想喝杯温水' và giải mã ý nghĩa chính xác:",
        "promptZh": "他什么也不吃",
        "promptPinyin": "Tā shénme yě bù chī.",
        "audioText": "他什么也不吃",
        "options": [
          {
            "id": "A",
            "text": "Anh ấy CHẲNG MUỐN ĂN GÌ CẢ (Phủ định hoàn toàn mọi đồ ăn!)",
            "pinyin": "Không ăn thứ gì hết",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Anh ấy ăn mọi thứ trên đời",
            "pinyin": "nếu bỏ 不 thành 什么都吃 mới là ăn tất!",
            "note": "Ngược nghĩa hoàn toàn!"
          },
          {
            "id": "C",
            "text": "Anh ấy đang hỏi ăn gì",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cấm thêm 不 vào sau 也",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân định cặp đôi hay nhất của cấu trúc này: ① Khẳng định dùng 都 nhiều hơn (我什么都吃 = Gì tôi cũng ăn); ② Phủ định dùng 也/都 + 不/没 (我什么都没买 = Chẳng mua gì cả)!"
      },
      {
        "id": "l064-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu muốn nhấn 'Hôm nay tôi mệt quá, chẳng muốn đi ĐÂU CẢ', điền cụm đúng vị trí:",
        "promptZh": "今天太累了，我___。",
        "promptPinyin": "không đi đâu cả",
        "audioText": "哪儿也不想去 / 哪儿都不想去",
        "options": [
          {
            "id": "A",
            "text": "哪儿也不想去 / 哪儿都不想去",
            "pinyin": "Nǎr yě bù xiǎng qù",
            "note": "Đưa từ hỏi 哪儿 lên TRƯỚC 也/都 + phủ định!"
          },
          {
            "id": "B",
            "text": "不想去哪儿也。",
            "pinyin": "để 哪儿 ở cuối",
            "note": "SAI NGỮ PHÁP! Tân ngữ nghi vấn phải ĐẨY LÊN TRƯỚC 都/也!"
          },
          {
            "id": "C",
            "text": "我去哪儿都不。",
            "pinyin": "loạn vị trí",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "什么去不哪儿。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "NGUYÊN TẮC DI CHUYỂN TÂN NGỮ: Khi dùng làm tân ngữ của động từ (吃什么, 去哪儿, 找谁), khi chuyển sang mẫu phiếm chỉ BẮT BUỘC ĐƯA NÓ LÊN TRƯỚC 都/也 + Động từ (Đặt: 谁也不认识, 哪儿也不去)!"
      },
      {
        "id": "l064-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '这个问题实在太难了，大家想了半天，怎么也想不出答案来', cụm '怎么也 + V不...' diễn đạt điều gì?",
        "promptZh": "Nhấn sự bất lực khi đã thử mọi cách",
        "promptPinyin": "zěnme yě...bù...",
        "audioText": "'Dù thử đủ mọi cách rồi CŨNG VẪN KHÔNG THỂ làm nổi!' (nhấn bế tắc tột cùng)",
        "options": [
          {
            "id": "A",
            "text": "'Dù thử đủ mọi cách rồi CŨNG VẪN KHÔNG THỂ làm nổi!' (nhấn bế tắc tột cùng)",
            "pinyin": "làm thế nào cũng không nổi",
            "note": "Cực kỳ giàu sức biểu cảm!"
          },
          {
            "id": "B",
            "text": "Hỏi xem nên làm cách nào",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cách này dễ quá",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Có đáp án ngay lập tức",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thử đặt vào đời sống cực hữu dụng: 钥匙怎么也找不到 (Chìa khóa tìm kiểu gì cũng không thấy!), 这扇门怎么也推不开 (Cánh cửa này đẩy cách mấy cũng không mở)!"
      },
      {
        "id": "l064-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu khẳng định toàn diện thời gian & địa điểm:",
        "promptVi": "Bạn gọi điện lúc nào cũng được, ở đâu cũng có sóng tốt cả.",
        "promptZh": "你什么时候打电话都行，哪儿都有信号。",
        "promptPinyin": "Nǐ shénme shíhou dǎ diànhuà dōu xíng, nǎr dōu yǒu xìnhào.",
        "audioText": "你什么时候打电话都行，哪儿都有信号。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "你",
            "pinyin": "Nǐ"
          },
          {
            "id": "c1",
            "zh": "什么时候",
            "pinyin": "shénme shíhou"
          },
          {
            "id": "c2",
            "zh": "打电话都行，",
            "pinyin": "dǎ diànhuà dōu xíng,"
          },
          {
            "id": "c3",
            "zh": "哪儿都有信号。",
            "pinyin": "nǎr dōu yǒu xìnhào."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "你",
            "pinyin": "Nǐ"
          },
          {
            "id": "c3",
            "zh": "哪儿都有信号。",
            "pinyin": "nǎr dōu yǒu xìnhào."
          },
          {
            "id": "c1",
            "zh": "什么时候",
            "pinyin": "shénme shíhou"
          },
          {
            "id": "c2",
            "zh": "打电话都行，",
            "pinyin": "dǎ diànhuà dōu xíng,"
          }
        ],
        "explanation": "Không cần phải rào trước 无论 dài dòng — đôi khi đặt thẳng 什么时候...都... gọn nhẹ và tự nhiên hơn rất nhiều!"
      },
      {
        "id": "l064-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Bây giờ ai cũng có một chiếc điện thoại thông minh rồi', nói thế nào cho chuẩn tự nhiên?",
        "promptZh": "Khẳng định toàn thể dùng 谁都...",
        "promptPinyin": "shéi dōu yǒu",
        "audioText": "现在几乎谁都有智能手机了！",
        "options": [
          {
            "id": "A",
            "text": "现在几乎谁都有智能手机了！",
            "pinyin": "Xiànzài jīhū shéi dōu yǒu zhìnéng shǒujī le!",
            "note": "Thêm 几乎 ở trước 谁都 chuẩn như người bản xứ!"
          },
          {
            "id": "B",
            "text": "现在都有谁智能手机？",
            "pinyin": "sai trật tự",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "谁都有手机吗？",
            "pinyin": "biến thành câu hỏi",
            "note": "Sai ý trần thuật"
          },
          {
            "id": "D",
            "text": "每个谁都有。",
            "pinyin": "lặp 每个 và 谁",
            "note": "SAI! Không nói *每个谁!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 谁都 còn hay dùng 人人都 (ai ai cũng) hoặc 每个人都, nhưng 谁都 mang âm điệu khẩu ngữ cực kỳ thân thiện!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-065",
    "lessonNumber": 65,
    "band": 5,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Ngữ pháp cốt lõi 3.0",
    "title": "Bài 65: Cấu Trúc Đối Ứng Từ Nghi Vấn Đồng Nhất ('谁…谁就…' • '哪儿…哪儿…' • '多少…多少…')",
    "subtitle": "Mẫu câu ghép đôi thông minh nhất trong giao tiếp HSK 5–6!",
    "grammarFormula": "Từ nghi vấn X (vế 1) …… Từ nghi vấn X giống hệt (vế 2)  — Hai bên cùng chỉ MỘT ĐỐI TƯỢNG TƯƠNG ỨNG! (Ai giỏi ai đó làm; Ngon đâu ăn đó; Cần bao nhiêu lấy bấy nhiêu)",
    "keyTakeaway": "Không dùng đại từ thay thế như tiếng Việt ('Ai đến trước thì NGƯỜI ĐÓ được' → Tiếng Trung lặp lại chính chữ 谁 ở vế 2: 谁先来，谁就先得!)!",
    "focusWords": [
      {
        "zh": "谁……谁就……",
        "pinyin": "shéi...shéi jiù...",
        "hanViet": "THÙY...THÙY TỰU",
        "meaning": "ai... thì người đó..."
      },
      {
        "zh": "想……就……",
        "pinyin": "xiǎng + gì + jiù + gì",
        "hanViet": "TƯỞNG...TỰU",
        "meaning": "muốn gì làm nấy / thích đi đâu thì đi đó"
      },
      {
        "zh": "多少……多少……",
        "pinyin": "duōshao...duōshao",
        "hanViet": "ĐA THIỂU",
        "meaning": "bao nhiêu... bấy nhiêu"
      },
      {
        "zh": "早点儿",
        "pinyin": "zǎodiǎnr",
        "hanViet": "TẢO ĐIỂM NHI",
        "meaning": "sớm hơn chút"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "咱们今天别客气，你想吃什么就点什么，想喝多少就倒多少！",
        "pinyin": "Zánmen jīntiān bié kèqi, nǐ xiǎng chī shénme jiù diǎn shénme, xiǎng hē duōshao jiù dào duōshao!",
        "vi": "Hôm nay chúng mình đừng khách sáo, bạn thích ăn gì thì cứ gọi món đó, muốn uống bao nhiêu cứ rót bấy nhiêu!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "比赛规则很公平，谁得分最高谁就拿金牌！",
        "pinyin": "Bǐsài guīzé hěn gōngpíng, shéi défēn zuìgāo shéi jiù ná jīnpái!",
        "vi": "Luật thi đấu rất công bằng, ai ghi điểm cao nhất thì người đó giật huy chương vàng!"
      }
    ],
    "exercises": [
      {
        "id": "l065-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe mẫu câu đối ứng '哪儿凉快去哪儿待着' và giải thích cơ chế ghép đôi:",
        "promptZh": "哪儿凉快去哪儿",
        "promptPinyin": "nǎr liángkuai qù nǎr",
        "audioText": "哪儿凉快去哪儿",
        "options": [
          {
            "id": "A",
            "text": "Lặp đúng từ nghi vấn 哪儿 ở hai vế để trỏ cùng một địa điểm ('Chỗ nào mát mẻ thì ra chỗ ấy ngồi!')",
            "pinyin": "lặp cùng 1 từ nghi vấn trỏ đồng nhất",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Hỏi đường tới chỗ mát",
            "pinyin": "sai",
            "note": "Không phải câu hỏi"
          },
          {
            "id": "C",
            "text": "Chỗ kia không mát",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cấm lặp từ nghi vấn",
            "pinyin": "sai",
            "note": "Trong mẫu đối ứng BẮT BUỘC phải lặp đúng chính từ nghi vấn ấy!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Không phải lỗi lặp từ đâu! Lặp cặp nghi vấn là nét nghệ thuật cực độc đáo của tiếng Trung: 什么时候有空就什么时候来 (Lúc nào rảnh thì lúc ấy tới)!"
      },
      {
        "id": "l065-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Điền vào câu quy định nhóm làm việc chuẩn mực: '___ có thời gian rảnh nhiều nhất, ___ phụ trách sắp xếp tài liệu nhé!'",
        "promptZh": "Ai rảnh thì người ấy làm (谁…谁…)",
        "promptPinyin": "shéi...shéi...",
        "audioText": "谁 / 谁就 (谁时间最多，谁就负责整理资料)",
        "options": [
          {
            "id": "A",
            "text": "谁 / 谁就 (谁时间最多，谁就负责整理资料)",
            "pinyin": "谁 / 谁就",
            "note": "Chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "谁 / 他就",
            "pinyin": "thay 谁 bằng 他 làm mất cấu trúc đối ứng phiếm chỉ!",
            "note": "Người Việt rất hay dịch thành 他/那个人 → nghe kém tự nhiên hẳn!"
          },
          {
            "id": "C",
            "text": "什么 / 什么",
            "pinyin": "chỉ người dùng 谁",
            "note": "Sai đối tượng"
          },
          {
            "id": "D",
            "text": "哪个 / 他",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ghi nhớ sâu: Trong tiếng Việt nói 'Ai... thì NGƯỜI ẤY...', tiếng Trung KHÔNG đổi sang 那个人 hay 他 mà giữ nguyên chữ 谁 ở cả hai vế!"
      },
      {
        "id": "l065-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong ngữ cảnh hào phóng chủ nhà mời khách ('Thích cầm cái nào thì lấy cái đó đi!'), nói câu nào chuẩn nhất?",
        "promptZh": "Cấu trúc 你喜欢哪个就拿哪个",
        "promptPinyin": "nǎge...nǎge",
        "audioText": "你喜欢哪个就拿哪个，不用跟我客气！",
        "options": [
          {
            "id": "A",
            "text": "你喜欢哪个就拿哪个，不用跟我客气！",
            "pinyin": "Nǐ xǐhuan nǎge jiù ná nǎge...",
            "note": "Hoàn hảo từ ngữ pháp tới tình cảm!"
          },
          {
            "id": "B",
            "text": "你喜欢哪个就拿那个吧。",
            "pinyin": "dùng 哪个 ở vế 2 mới chuẩn mẫu đối ứng (那个 chỉ vật cụ thể đang chỉ tay)",
            "note": "Dùng cặp 哪个…哪个… chuẩn ngữ pháp phiếm chỉ hơn!"
          },
          {
            "id": "C",
            "text": "哪个你喜欢拿这。",
            "pinyin": "loạn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "谁喜欢拿哪个。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu có 2 người khác chủ ngữ (VD: 你想买多少，我就给你带多少 = Bạn muốn mua bao nhiêu, tôi mang giúp bạn bấy nhiêu), mẫu vẫn chạy mượt!"
      },
      {
        "id": "l065-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu đối ứng với cặp 怎么...怎么...:",
        "promptVi": "Cách nào thuận tiện nhất để tới công ty thì bạn cứ đi theo cách đó.",
        "promptZh": "怎么去公司最方便，你就怎么去就行了。",
        "promptPinyin": "Zěnme fāngbiàn nǐ jiù zěnme qù gōngsī.",
        "audioText": "怎么去公司最方便，你就怎么去就行了。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "怎么去公司最方便，",
            "pinyin": "Zěnme qù gōngsī zuì fāngbiàn,"
          },
          {
            "id": "c1",
            "zh": "你就",
            "pinyin": "nǐ jiù"
          },
          {
            "id": "c2",
            "zh": "怎么去",
            "pinyin": "zěnme qù"
          },
          {
            "id": "c3",
            "zh": "就行了。",
            "pinyin": "jiù xíng le."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "就行了。",
            "pinyin": "jiù xíng le."
          },
          {
            "id": "c2",
            "zh": "怎么去",
            "pinyin": "zěnme qù"
          },
          {
            "id": "c1",
            "zh": "你就",
            "pinyin": "nǐ jiù"
          },
          {
            "id": "c0",
            "zh": "怎么去公司最方便，",
            "pinyin": "Zěnme qù gōngsī zuì fāngbiàn,"
          }
        ],
        "explanation": "Đơn giản mà giàu sức thuyết phục: 怎么舒服怎么坐 (Ngồi thế nào thấy thoải mái thì cứ ngồi thế đó)!"
      },
      {
        "id": "l065-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn nói 'Tôi ăn không nhiều lắm, có thể lấy bao nhiêu ăn vừa bụng thì lấy bấy nhiêu để tránh lãng phí', chọn câu nào?",
        "promptZh": "Ứng dụng chống lãng phí đồ ăn 3.0",
        "promptPinyin": "duōshao...duōshao...",
        "audioText": "我们点菜的时候能吃多少就点多少，千万别浪费！",
        "options": [
          {
            "id": "A",
            "text": "我们点菜的时候能吃多少就点多少，千万别浪费！",
            "pinyin": "Wǒmen diǎncài de shíhou néng chī duōshao jiù diǎn duōshao...",
            "note": "Chuẩn chiến dịch 'Quang Bàn - Ăn sạch đĩa' ở Trung Quốc!"
          },
          {
            "id": "B",
            "text": "我们点多少不能吃太多。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "吃什么浪费多少。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "为什么吃就点多。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cụm 光盘行动 (Chiến dịch ăn sạch đĩa) kết hợp hoàn hảo với '能吃多少就点多少'!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-066",
    "lessonNumber": 66,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 66: Công Sở & Phỏng Vấn Xin Việc (简历 • 面试 • 经验 • 竞争)",
    "subtitle": "Từ vựng và mẫu câu trả lời nhà tuyển dụng cực 'chất' theo giáo trình HSK 3.0",
    "grammarFormula": "对……有经验 (có kinh nghiệm về...)  |  发挥自己的优势 (phát huy thế mạnh bản thân)  |  适应新环境 (thích nghi môi trường mới)",
    "keyTakeaway": "Cặp động từ công sở vàng HSK 5–6: 招聘 (zhāopìn - tuyển dụng) vs 应聘 (yìngpìn - ứng tuyển); 负责 (phụ trách) vs 担任 (đảm nhiệm chức vụ)!",
    "focusWords": [
      {
        "zh": "简历 / 面试",
        "pinyin": "jiǎnlì / miànshì",
        "hanViet": "GIẢN LỊCH / DIỆN THÍ",
        "meaning": "CV hồ sơ xin việc / buổi phỏng vấn"
      },
      {
        "zh": "工作经验",
        "pinyin": "gōngzuò jīngyàn",
        "hanViet": "CÔNG TÁC KINH NGHIỆM",
        "meaning": "kinh nghiệm làm việc"
      },
      {
        "zh": "能力 / 效率",
        "pinyin": "nénglì / xiàolǜ",
        "hanViet": "NĂNG LỰC / HIỆU SUẤT",
        "meaning": "năng lực / hiệu suất"
      },
      {
        "zh": "符合条件",
        "pinyin": "fúhé tiáojiàn",
        "hanViet": "PHÙ HỢP ĐIỀU KIỆN",
        "meaning": "đáp ứng đủ tiêu chuẩn"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "欢迎您来参加这次面试！我看过您的简历，请问您为什么想应聘我们公司的岗位？",
        "pinyin": "Huānyíng nín lái cānjiā zhè cì miànshì! Wǒ kànguo nín de jiǎnlì, qǐngwèn nín wèishénme xiǎng yìngpìn wǒmen gōngsī de gǎngwèi?",
        "vi": "Chào mừng anh tới tham dự buổi phỏng vấn! Tôi đã xem CV của anh, xin hỏi tại sao anh muốn ứng tuyển vị trí này của công ty chúng tôi?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "贵公司在行业内非常有影响力，我觉得我的专业知识和工作经验完全符合招聘要求。",
        "pinyin": "Guì gōngsī zài hángyè nèi fēicháng yǒu yǐngxiǎnglì, wǒ juéde wǒ de zhuānyè zhīshi hé gōngzuò jīngyàn wánquán fúhé zhāopìn yāoqiú.",
        "vi": "Quý công ty có tầm ảnh hưởng rất lớn trong ngành, tôi thấy kiến thức chuyên môn và kinh nghiệm của mình hoàn toàn phù hợp yêu cầu tuyển dụng."
      }
    ],
    "exercises": [
      {
        "id": "l066-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu giới thiệu ở công sở và chọn đúng cặp đối ứng: 'Nhà tuyển dụng đăng tin ___' vs 'Ứng viên nộp hồ sơ ___':",
        "promptZh": "招聘 vs 应聘",
        "promptPinyin": "zhāopìn vs yìngpìn",
        "audioText": "招聘 vs 应聘",
        "options": [
          {
            "id": "A",
            "text": "Công ty 招聘 (tuyển người) ↔ Cá nhân 应聘 (ứng tuyển xin việc)",
            "pinyin": "Công ty 招聘 | Ứng viên 应聘",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Công ty đi 应聘",
            "pinyin": "ngược vai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai nghĩa đều là nghỉ việc",
            "pinyin": "công việc nghỉ = 辞职 (từ chức)",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chữ 招聘 là đi mua hàng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài ra nhớ: 简历 (CV — lượng từ 一份简历), 薪水 / 工资 (lương), 加班 (tăng ca), 出差 (đi công tác — chú ý phát âm chūchāi chứ không đọc là *chà)!"
      },
      {
        "id": "l066-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ trang trọng lịch sự dùng để gọi công ty đối phương khi đi phỏng vấn hoặc giao dịch thương mại:",
        "promptZh": "Tôi rất vinh hạnh được trở thành một thành viên của ___.",
        "promptPinyin": "gọi trân trọng công ty bạn",
        "audioText": "贵公司 (guì gōngsī — Quý công ty)",
        "options": [
          {
            "id": "A",
            "text": "贵公司 (guì gōngsī — Quý công ty)",
            "pinyin": "贵公司",
            "note": "Cực kỳ chuyên nghiệp chuẩn văn hóa thương mại Hoa ngữ!"
          },
          {
            "id": "B",
            "text": "你公司 (nghe thô cứng)",
            "pinyin": "không trang trọng",
            "note": "Kém điểm chuyên nghiệp"
          },
          {
            "id": "C",
            "text": "大公司",
            "pinyin": "chỉ nói chung to lớn",
            "note": "Không dùng xưng hô 'Quý công ty'"
          },
          {
            "id": "D",
            "text": "便宜公司",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bộ từ kính ngữ thương mại 3.0 hay dùng: 贵公司 (Quý công ty), 贵校 (Quý trường), 贵姓 (Quý danh họ ngài), 荣幸 (vinh hạnh)!"
      },
      {
        "id": "l066-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Tôi có 3 năm kinh nghiệm quản lý dự án', ghép ĐÚNG từ nào cho 'kinh nghiệm' vs 'trải qua'?",
        "promptZh": "Phân biệt 经验 vs 经历",
        "promptPinyin": "jīngyàn vs jīnglì",
        "audioText": "我有三年项目管理的经验。(经验 = kỹ năng rút ra từ thực hành công việc; còn 经历 là sự kiện từng trải trong đời!)",
        "options": [
          {
            "id": "A",
            "text": "我有三年项目管理的经验。(经验 = kỹ năng rút ra từ thực hành công việc; còn 经历 là sự kiện từng trải trong đời!)",
            "pinyin": "工作经验 vs 人生经历",
            "note": "Phân biệt cực đắt giá Band 5–6!"
          },
          {
            "id": "B",
            "text": "我有三年经历工作的。",
            "pinyin": "sai trật tự và sắc thái",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai dùng 经历",
            "pinyin": "ít chuẩn bằng 工作经验",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Dùng 经过",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đi phỏng vấn luôn nói 工作经验 (kinh nghiệm công việc) và 积累经验 (tích lũy kinh nghiệm); kể tiểu sử cuộc đời dùng 经历过很多困难!"
      },
      {
        "id": "l066-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu cam kết cống hiến khi trả lời câu hỏi phỏng vấn:",
        "promptVi": "Nếu có cơ hội gia nhập quý công ty, tôi nhất định sẽ dốc hết sức hoàn thành tốt công việc.",
        "promptZh": "如果有机会加入贵公司，我一定会尽力做好工作。",
        "promptPinyin": "Rúguǒ yǒu jīhuì jiārù guì gōngsī, wǒ yídìng huì jìnlì zuòhǎo běnzhí gōngzuò.",
        "audioText": "如果有机会加入贵公司，我一定会尽力做好工作。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "如果有机会",
            "pinyin": "Rúguǒ yǒu jīhuì"
          },
          {
            "id": "c1",
            "zh": "加入贵公司，",
            "pinyin": "jiārù guì gōngsī,"
          },
          {
            "id": "c2",
            "zh": "我一定会",
            "pinyin": "wǒ yídìng huì"
          },
          {
            "id": "c3",
            "zh": "尽力做好工作。",
            "pinyin": "jìnlì zuòhǎo gōngzuò."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "加入贵公司，",
            "pinyin": "jiārù guì gōngsī,"
          },
          {
            "id": "c0",
            "zh": "如果有机会",
            "pinyin": "Rúguǒ yǒu jīhuì"
          },
          {
            "id": "c3",
            "zh": "尽力做好工作。",
            "pinyin": "jìnlì zuòhǎo gōngzuò."
          },
          {
            "id": "c2",
            "zh": "我一定会",
            "pinyin": "wǒ yídìng huì"
          }
        ],
        "explanation": "Luyện câu trả lời trôi chảy sẽ ghi điểm cực lớn trong phần thi Nói HSKK và phỏng vấn doanh nghiệp Trung Quốc!"
      },
      {
        "id": "l066-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Áp lực công việc dù lớn nhưng lại giúp nâng cao hiệu suất làm việc của đội ngũ', chọn câu diễn đạt chuẩn nhất:",
        "promptZh": "Hiệu suất & áp lực công việc",
        "promptPinyin": "yālì / xiàolǜ",
        "audioText": "虽然工作压力比较大，但是这能提高整个团队的工作效率。",
        "options": [
          {
            "id": "A",
            "text": "虽然工作压力比较大，但是这能提高整个团队的工作效率。",
            "pinyin": "Suīrán gōngzuò yālì bǐjiào dà, dànshì zhè néng tígāo zhěnggè tuánduì de gōngzuò xiàolǜ.",
            "note": "Chuẩn từng thuật ngữ: 压力 (áp lực), 团队 (team), 效率 (hiệu suất)!"
          },
          {
            "id": "B",
            "text": "压力很流利团队。",
            "pinyin": "sai dùng 流利",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "效率工作把压力大。",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "团队没有效果效率。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ cặp từ dễ nhầm Band 5: 效率 (hiệu suất — nhanh/tiết kiệm thời gian) vs 效果 (hiệu quả — kết quả mang lại tốt hay xấu)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-067",
    "lessonNumber": 67,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 67: Họp Nhóm & Thảo Luận Ý Kiến Chuyên Nghiệp (讨论 • 意见 • 达成一致 • 提出建议)",
    "subtitle": "Bày tỏ đồng tình hay phản bác khéo léo trong cuộc họp tiếng Trung",
    "grammarFormula": "我觉得…… / 依我看…… (Theo tôi thấy...)  |  提出建议 (đưa ra kiến nghị)  |  达成一致 (đạt được nhất trí)  |  有道理 (có lý!)",
    "keyTakeaway": "Thay vì nói thẳng '你错了!' (Anh sai rồi!) rất mất lòng, người Trung Quốc chuyên nghiệp nói: '你说的很有道理，不过我补充一点……' (Điều bạn nói rất có lý, nhưng mình xin bổ sung thêm chút...)!",
    "focusWords": [
      {
        "zh": "提出建议",
        "pinyin": "tíchū jiànyì",
        "hanViet": "ĐỀ XUẤT KIẾN NGHỊ",
        "meaning": "đưa ra đề xuất, góp ý"
      },
      {
        "zh": "有道理",
        "pinyin": "yǒu dàolǐ",
        "hanViet": "HỮU ĐẠO LÝ",
        "meaning": "có lý, hợp lý hợp tình"
      },
      {
        "zh": "反对 / 赞成",
        "pinyin": "fǎnduì / zànchéng",
        "hanViet": "PHẢN ĐỐI / TÁN THÀNH",
        "meaning": "phản đối vs tán thành"
      },
      {
        "zh": "推迟 / 提前",
        "pinyin": "tuīchí / tíqián",
        "hanViet": "THÔI TRÌ / ĐỀ TIỀN",
        "meaning": "hoãn lại / đẩy lên sớm hơn"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "各位同事，关于下周的产品发布会，大家有什么新的建议吗？",
        "pinyin": "Gèwèi tóngshì, guānyú xià zhōu de chǎnpǐn fābùhuì, dàjiā yǒu shénme xīn de jiànyì ma?",
        "vi": "Thưa các đồng nghiệp, về buổi ra mắt sản phẩm tuần tới, mọi người có đề xuất mới nào không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "小陈刚才的方案听起来很有道理，不过由于场地还在装修，我建议把活动推迟三天。",
        "pinyin": "Xiǎo Chén gāngcái de fāng'àn tīng qǐlái hěn yǒu dàolǐ, búguò yóuyú chǎngdì hái zài zhuāngxiū, wǒ jiànyì bǎ huódòng tuīchí sān tiān.",
        "vi": "Phương án vừa nãy của Tiểu Trần nghe rất có lý, nhưng vì địa điểm vẫn đang thi công trang trí, tôi kiến nghị dời sự kiện lại ba ngày."
      }
    ],
    "exercises": [
      {
        "id": "l067-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu họp bàn thay đổi lịch trình: '会议推迟到星期五' và phân biệt với 提前:",
        "promptZh": "推迟到星期五",
        "promptPinyin": "tuīchí dào Xīngqīwǔ",
        "audioText": "推迟到星期五",
        "options": [
          {
            "id": "A",
            "text": "推迟 = DỜI LÙI LẠI sau (VD từ Thứ 3 lùi sang Thứ 5) ↔ 提前 = ĐẨY SỚM LÊN trước!",
            "pinyin": "推迟 (lùi muộn) ↔ 提前 (đẩy sớm)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Cả hai cùng nghĩa hủy bỏ luôn",
            "pinyin": "hủy bỏ là 取消 (qǔxiāo)",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "Nghĩa là giữ nguyên giờ cũ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không dùng với ngày tháng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bộ ba điều chỉnh lịch chuyên nghiệp: 提前 (đẩy lên sớm — 提前完成 = hoàn thành trước hạn), 按时 (đúng lịch), 推迟 (lùi chậm lại), 取消 (hủy bỏ)!"
      },
      {
        "id": "l067-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cụm diễn đạt ĐÚNG để mở lời lịch sự khi phản biện trong cuộc họp:",
        "promptZh": "你说得很___，___我觉得我们还可以把成本降低一些。",
        "promptPinyin": "đồng ý một phần rồi phản biện khéo",
        "audioText": "有道理 / 不过 (hoặc 然而)",
        "options": [
          {
            "id": "A",
            "text": "有道理 / 不过 (hoặc 然而)",
            "pinyin": "有道理 / 不过",
            "note": "Khéo léo chuẩn văn hóa giao tiếp!"
          },
          {
            "id": "B",
            "text": "不对 / 所以",
            "pinyin": "quá gay gắt & sai cặp",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "合适 / 于是",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "流利 / 因为",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Học cách khen khéo trước khi đưa ý trái chiều bằng 不过 / 但是 / 另外 là kỹ năng giao tiếp cốt lõi trong kinh doanh Trung Hoa!"
      },
      {
        "id": "l067-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Mọi người bàn bạc nửa tiếng đồng hồ', nên nói '*大家讨论了意见' hay dùng từ nào?",
        "promptZh": "Kết hợp động từ – tân ngữ với 讨论",
        "promptPinyin": "tǎolùn wèntí / yìjiàn",
        "audioText": "大家认真地讨论了这个问题。(Thảo luận VẤN ĐỀ/PHƯƠNG ÁN; còn 意见 thì dùng 提出意见 hoặc 交换意见!)",
        "options": [
          {
            "id": "A",
            "text": "大家认真地讨论了这个问题。(Thảo luận VẤN ĐỀ/PHƯƠNG ÁN; còn 意见 thì dùng 提出意见 hoặc 交换意见!)",
            "pinyin": "讨论问题 / 提出建议 / 交换意见",
            "note": "Chuẩn collocation HSK 5–6!"
          },
          {
            "id": "B",
            "text": "讨论了意见",
            "pinyin": "cụm này kém tự nhiên bằng 交换意见 (trao đổi ý kiến)",
            "note": "Không chuẩn bằng"
          },
          {
            "id": "C",
            "text": "做意见",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "看建议",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ghi nhớ 3 cặp kết hợp chuẩn chỉnh (Động – Tân): 讨论 + 问题/方案; 提出 + 建议/意见/要求; 解决 + 困难/问题!"
      },
      {
        "id": "l067-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng kết cuộc họp thành công:",
        "promptVi": "Sau khi bàn bạc kỹ lưỡng, mọi người cuối cùng đã đạt được sự nhất trí.",
        "promptZh": "经过仔细讨论，大家终于达成了一致意见。",
        "promptPinyin": "Jīngguò zǐxì tǎolùn, dàjiā zhōngyú dáchéng le yízhì yìjiàn.",
        "audioText": "经过仔细讨论，大家终于达成了一致意见。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "经过仔细讨论，",
            "pinyin": "Jīngguò zǐxì tǎolùn,"
          },
          {
            "id": "c1",
            "zh": "大家终于",
            "pinyin": "dàjiā zhōngyú"
          },
          {
            "id": "c2",
            "zh": "达成了",
            "pinyin": "dáchéng le"
          },
          {
            "id": "c3",
            "zh": "一致意见。",
            "pinyin": "yízhì yìjiàn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "大家终于",
            "pinyin": "dàjiā zhōngyú"
          },
          {
            "id": "c0",
            "zh": "经过仔细讨论，",
            "pinyin": "Jīngguò zǐxì tǎolùn,"
          },
          {
            "id": "c2",
            "zh": "达成了",
            "pinyin": "dáchéng le"
          },
          {
            "id": "c3",
            "zh": "一致意见。",
            "pinyin": "yízhì yìjiàn."
          }
        ],
        "explanation": "Cụm 达成一致 (dáchéng yízhì) = đạt được đồng thuận / nhất trí chung — cực kỳ đắt giá!"
      },
      {
        "id": "l067-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn xin phát biểu 'Xin lỗi ngắt lời một chút, tôi muốn nói suy nghĩ của mình về kế hoạch này', chọn câu chuẩn nhất:",
        "promptZh": "Lịch sự xin phát biểu trong họp",
        "promptPinyin": "bù hǎo yìsi dǎduàn yíxià",
        "audioText": "不好意思打断一下，关于这个计划我谈谈我的看法。",
        "options": [
          {
            "id": "A",
            "text": "不好意思打断一下，关于这个计划我谈谈我的看法。",
            "pinyin": "Bù hǎo yìsi dǎduàn yíxià, guānyú zhège jìhuà wǒ tántan wǒ de kànfǎ.",
            "note": "Chuyên nghiệp từ câu mở đầu 打断一下!"
          },
          {
            "id": "B",
            "text": "不要说话了，听我说计划。",
            "pinyin": "mất lịch sự nặng nề",
            "note": "Sai ngữ dụng!"
          },
          {
            "id": "C",
            "text": "我来说这个计划对于一下。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "打扰计划意见请。",
            "pinyin": "loạn từ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cách nói chuẩn văn phòng: 对不起，打扰一下 / 不好意思，打断一下 (Ngại quá, xin phép ngắt lời/làm phiền một lát)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-068",
    "lessonNumber": 68,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Đời sống số 3.0",
    "title": "Bài 68: Đời Sống Số Trung Quốc 3.0 — Mua Sắm Online (网购) • Giao Hàng (快递) • Thanh Toán QR",
    "subtitle": "Cập nhật trọn bộ từ vựng hiện đại đặc trưng trong Giáo trình HSK 3.0 mới nhất!",
    "grammarFormula": "网购 (mua sắm trực tuyến)  •  下单 (đặt đơn)  •  快递 (giao hàng nhanh)  •  扫码付款 (quét mã QR trả tiền)  •  评价 (đánh giá)",
    "keyTakeaway": "Giáo trình HSK 3.0 đưa thẳng đời sống công nghệ Trung Quốc vào bài học: 扫码 (sǎomǎ), 二维码 (mã QR), 外卖 (đồ ăn giao tận nơi wàimài), 退款 (hoàn tiền)!",
    "focusWords": [
      {
        "zh": "网购 / 下单",
        "pinyin": "wǎnggòu / xiàdān",
        "hanViet": "VÕNG CẤU / HẠ ĐƠN",
        "meaning": "mua hàng online / chốt đặt đơn hàng"
      },
      {
        "zh": "快递 / 外卖",
        "pinyin": "kuàidī / wàimài",
        "hanViet": "KHOÁI ĐỆ / NGOẠI MẠI",
        "meaning": "chuyển phát nhanh / đặt đồ ăn ship tận nhà"
      },
      {
        "zh": "扫码支付",
        "pinyin": "sǎomǎ zhīfù",
        "hanViet": "TẢO MÃ CHI PHÓ",
        "meaning": "quét mã QR thanh toán"
      },
      {
        "zh": "退货 / 退款",
        "pinyin": "tuìhuò / tuìkuǎn",
        "hanViet": "THOÁI HÓA / THOÁI KHOẢN",
        "meaning": "trả lại hàng / hoàn tiền"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "你在网上买的那双运动鞋寄到了吗？今天上午外卖和快递怎么这么多？",
        "pinyin": "Nǐ zài wǎngshàng mǎi de nà shuāng yùndòngxié jìdào le ma? Jīntiān shàngwǔ wàimài hé kuàidì zěnme zhème duō?",
        "vi": "Đôi giày thể thao bạn mua trên mạng giao tới chưa? Sao sáng nay lắm đồ ship và chuyển phát nhanh thế?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "刚收到快递！不过尺码有点儿小，我正在联系客服申请免费换货呢！",
        "pinyin": "Gāng shōudào kuàidì! Búguò chǐmǎ yǒudiǎnr xiǎo, wǒ zhèngzài liánxì kèfú shēnqǐng miǎnfèi huànhuò ne!",
        "vi": "Vừa mới nhận được hàng chuyển phát nhanh đây! Nhưng kích cỡ hơi chật, mình đang liên hệ CSKH yêu cầu đổi hàng miễn phí đây!"
      }
    ],
    "exercises": [
      {
        "id": "l068-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe thuật ngữ đời sống số Trung Quốc: '我们点个外卖，扫码付款吧' và dịch đúng nhất:",
        "promptZh": "点外卖，扫码付款",
        "promptPinyin": "diǎn wàimài, sǎomǎ fùkuǎn",
        "audioText": "点外卖，扫码付款",
        "options": [
          {
            "id": "A",
            "text": "Đặt đồ ăn ship tận nơi và quét mã QR thanh toán đi!",
            "pinyin": "đặt ship đồ ăn + quét QR trả tiền",
            "note": "Chuẩn đời sống hiện đại TQ 100%!"
          },
          {
            "id": "B",
            "text": "Đi ra chợ trả tiền mặt",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Gọi điện thoại hủy đơn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Mua quần áo ở tiệm",
            "pinyin": "sai",
            "note": "外卖 chỉ riêng đồ ăn/uống gọi ship tận nơi, bưu kiện khác gọi là 快递!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt cực hay tại TQ: đồ ăn nóng hổi shipper giao trong 30 phút = 外卖 (wàimài); bưu kiện quần áo sách vở ship 1–3 ngày = 快递 (kuàidì)!"
      },
      {
        "id": "l068-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu mua hàng online về mà không ưng ý muốn trả lại hàng để lấy lại tiền, từ vựng chuẩn là gì?",
        "promptZh": "Đổi trả & Hoàn tiền TMĐT",
        "promptPinyin": "tuìhuò tuìkuǎn",
        "audioText": "七天无理由退货、退款。(Trả hàng & hoàn tiền trong 7 ngày không cần lý do)",
        "options": [
          {
            "id": "A",
            "text": "七天无理由退货、退款。(Trả hàng & hoàn tiền trong 7 ngày không cần lý do)",
            "pinyin": "退货 / 退款",
            "note": "Chuẩn TMĐT Taobao/JD!"
          },
          {
            "id": "B",
            "text": "再买一遍",
            "pinyin": "mua lại lần nữa?",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "卖给快递员",
            "pinyin": "bán lại cho shipper?",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "把货扔掉",
            "pinyin": "vứt đi",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 客服 (kèfú) nghĩa là Nhân viên Chăm sóc Khách hàng (CSKH), 打好评 (cho đánh giá 5 sao tích cực), 差评 (đánh giá kém)!"
      },
      {
        "id": "l068-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi trả tiền tại quầy thu ngân bằng WeChat/Alipay, bạn giơ màn hình có QR code lên nói sao để thu ngân quét?",
        "promptZh": "Quét mã (你扫我 vs 我扫你)",
        "promptPinyin": "wǒ sǎo nǐ háishi nǐ sǎo wǒ?",
        "audioText": "我扫您，还是您扫我？(Tôi quét mã của cửa hàng, hay anh quét mã thanh toán trên máy tôi?)",
        "options": [
          {
            "id": "A",
            "text": "我扫您，还是您扫我？(Tôi quét mã của cửa hàng, hay anh quét mã thanh toán trên máy tôi?)",
            "pinyin": "我扫您 vs 您扫我",
            "note": "Câu cửa miệng 100% ở mọi cửa hàng Trung Quốc!"
          },
          {
            "id": "B",
            "text": "我看您的二维码。",
            "pinyin": "chỉ nhìn chứ không quét",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我给钱微信你。",
            "pinyin": "sai ngữ pháp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "手机借给你拿去。",
            "pinyin": "rất nguy hiểm!",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 二维码 (èrwéimǎ) là mã QR; nếu hết pin không thanh toán online được có thể hỏi 你们这儿收现金吗? (Ở đây có nhận tiền mặt không?)!"
      },
      {
        "id": "l068-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu đặt hàng online trên sàn thương mại điện tử:",
        "promptVi": "Sản phẩm này đánh giá rất tốt, mình vừa đặt một đơn hàng xong sẽ giao ngay mai.",
        "promptZh": "这个产品评价很好，我刚下了一单，明天就能送到。",
        "promptPinyin": "Zhège chǎnpǐn píngjià hěn hǎo, wǒ gāng xià le yì dān.",
        "audioText": "这个产品评价很好，我刚下了一单，明天就能送到。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这个产品评价很好，",
            "pinyin": "Zhège chǎnpǐn píngjià hěn hǎo,"
          },
          {
            "id": "c1",
            "zh": "我刚下了一单，",
            "pinyin": "wǒ gāng xià le yì dān,"
          },
          {
            "id": "c2",
            "zh": "明天",
            "pinyin": "míngtiān"
          },
          {
            "id": "c3",
            "zh": "就能送到。",
            "pinyin": "jiù néng sòngdào."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "这个产品评价很好，",
            "pinyin": "Zhège chǎnpǐn píngjià hěn hǎo,"
          },
          {
            "id": "c1",
            "zh": "我刚下了一单，",
            "pinyin": "wǒ gāng xià le yì dān,"
          },
          {
            "id": "c3",
            "zh": "就能送到。",
            "pinyin": "jiù néng sòngdào."
          },
          {
            "id": "c2",
            "zh": "明天",
            "pinyin": "míngtiān"
          }
        ],
        "explanation": "Động từ chuyên ngành TMĐT: 下单 (xiàdān - chốt đặt đơn) và 收货 (nhận hàng)!"
      },
      {
        "id": "l068-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Bây giờ ra ngoài hầu như không cần mang tiền mặt nữa, một chiếc điện thoại giải quyết hết!', chọn câu chuẩn 3.0:",
        "promptZh": "Xã hội không tiền mặt 3.0",
        "promptPinyin": "bú yòng dài xiànjīn",
        "audioText": "现在出门几乎不用带现金了，一部手机就能搞定！",
        "options": [
          {
            "id": "A",
            "text": "现在出门几乎不用带现金了，一部手机就能搞定！",
            "pinyin": "Xiànzài chūmén jīhū bú yòng dài xiànjīn le, yí bù shǒujī jiù néng gǎodìng!",
            "note": "Cực tự nhiên với 现金 (tiền mặt) & 搞定 (xử lý gọn)!"
          },
          {
            "id": "B",
            "text": "钱没有现在带外。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "手机买了现金。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不要钱了出门。",
            "pinyin": "sai nghĩa thành đi xin miễn phí!",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Lượng từ chuyên dùng cho điện thoại/phim ảnh: 一部手机 (yí bù shǒujī)! Từ 搞定 (gǎodìng - làm gọn / giải quyết xong) siêu phổ biến trong khẩu ngữ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-069",
    "lessonNumber": 69,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Đời sống số 3.0",
    "title": "Bài 69: Tàu Cao Tốc (高铁), Du Lịch & Đặt Phòng Khách Sạn (预订 • 身份证 • 护照)",
    "subtitle": "Tự tin đi xuyên Trung Quốc bằng mạng lưới tàu cao tốc & app đặt phòng!",
    "grammarFormula": "在网上预订车票 / 房间 (đặt trước vé/phòng trên mạng)  |  出示护照/身份证 (xuất trình hộ chiếu/CCCD)  |  办理入住 (làm thủ tục check-in)",
    "keyTakeaway": "Từ khóa du lịch TQ không thể quên: 高铁 (tàu cao tốc 350km/h), 检票口 (cổng soát vé lên tàu), 晚点 (trễ chuyến), 退房 (check-out trả phòng)!",
    "focusWords": [
      {
        "zh": "高铁",
        "pinyin": "gāotiě",
        "hanViet": "CAO THIẾT",
        "meaning": "tàu cao tốc"
      },
      {
        "zh": "预订 / 取消",
        "pinyin": "yùdìng / qǔxiāo",
        "hanViet": "DỰ ĐỊNH / THỦ TIÊU",
        "meaning": "đặt trước / hủy bỏ (vé, phòng)"
      },
      {
        "zh": "办理入住",
        "pinyin": "bànlǐ rùzhù",
        "hanViet": "BIỆN LÝ NHẬP TRÚ",
        "meaning": "làm thủ tục nhận phòng khách sạn"
      },
      {
        "zh": "护照 / 身份证",
        "pinyin": "hùzhào / shēnfènzhèng",
        "hanViet": "HỘ CHIẾU / THÂN PHẬN CHỨNG",
        "meaning": "hộ chiếu / căn cước công dân"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "您好，我在网上预订了一间标准间，这是我的护照，请问现在能办理入住吗？",
        "pinyin": "Nín hǎo, wǒ zài wǎngshàng yùdìng le yì jiān biāozhǔnjiān, zhè shì wǒ de hùzhào, qǐngwèn xiànzài néng bànlǐ rùzhù ma?",
        "vi": "Xin chào, tôi đã đặt trước một phòng tiêu chuẩn trên mạng, đây là hộ chiếu của tôi, hỏi giờ nhận phòng được chưa ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "欢迎入住！另外提醒您，明天的高铁站人很多，建议提前四十分钟去检票口候车。",
        "pinyin": "Huānyíng rùzhù! Lìngwài tíxǐng nín, míngtiān de gāotiězhàn rén hěn duō, jiànyì tíqián sìshí fēnzhōng qù jiǎnpiàokǒu hòuchē.",
        "vi": "Chào mừng quý khách nhận phòng! Ngoài ra xin lưu ý ngày mai ga cao tốc rất đông, khuyên anh nên ra cổng soát vé đợi tàu sớm 40 phút."
      }
    ],
    "exercises": [
      {
        "id": "l069-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe thông báo ở ga tàu hoặc sân bay: '这趟列车因为天气原因晚点了半小时' và giải thích 晚点:",
        "promptZh": "列车晚点了",
        "promptPinyin": "lièchē wǎndiǎn le",
        "audioText": "列车晚点了",
        "options": [
          {
            "id": "A",
            "text": "Chuyến tàu bị TRỄ GIỜ (delay) nửa tiếng!",
            "pinyin": "晚点 = trễ chuyến (tàu / máy bay)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Tàu chạy sớm hơn dự kiến",
            "pinyin": "trước giờ là 提前",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Tàu chạy ban đêm",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Mất vé tàu",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự ở sân bay: 航班延误了 (chuyến bay bị delay), 登机口 (cổng lên máy bay), 托运行李 (ký gửi hành lý)!"
      },
      {
        "id": "l069-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Ở khách sạn, từ đối nghĩa của '办理入住 (nhận phòng check-in)' khi bạn rời đi trả chìa khóa là gì?",
        "promptZh": "Nhận phòng vs Trả phòng",
        "promptPinyin": "tuìfáng",
        "audioText": "退房 (tuìfáng — check-out trả phòng)",
        "options": [
          {
            "id": "A",
            "text": "退房 (tuìfáng — check-out trả phòng)",
            "pinyin": "退房",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "退货 (trả hàng hóa)",
            "pinyin": "退货",
            "note": "Sai đối tượng"
          },
          {
            "id": "C",
            "text": "买房 (mua bất động sản)",
            "pinyin": "买房",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "看房 (đi xem nhà thuê/mua)",
            "pinyin": "看房",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Một cụm hay hỏi lễ tân: 请问几点前必须退房？ (Xin hỏi trước mấy giờ phải trả phòng?), 可以寄存行李吗？ (Có thể gửi nhờ hành lý không?)!"
      },
      {
        "id": "l069-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '我在网站上___了一张从上海到杭州的二等座高铁票', từ đặt vé đúng nhất là:",
        "promptZh": "Phân biệt 预订 vs 决定",
        "promptPinyin": "yùdìng",
        "audioText": "预订 (đặt chỗ trước — vé tàu, vé máy bay, bàn ăn, phòng khách sạn)",
        "options": [
          {
            "id": "A",
            "text": "预订 (đặt chỗ trước — vé tàu, vé máy bay, bàn ăn, phòng khách sạn)",
            "pinyin": "预订",
            "note": "Chuẩn thuật ngữ du lịch!"
          },
          {
            "id": "B",
            "text": "决定 (chốt ý chí quyết định)",
            "pinyin": "决定",
            "note": "Không dùng làm hành động book vé!"
          },
          {
            "id": "C",
            "text": "答应 (hứa/đồng ý)",
            "pinyin": "答应",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "邀请 (mời)",
            "pinyin": "邀请",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Lưu ý cặp chữ gần âm: 预订 (book phòng/vé trước) vs 预定 (kế hoạch dự định ban đầu của tổ chức)!"
      },
      {
        "id": "l069-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi tại quầy lễ tân khi du lịch Trung Quốc:",
        "promptVi": "Xin hỏi mật khẩu WiFi trong phòng khách sạn là gì và bữa sáng ăn ở tầng mấy?",
        "promptZh": "请问房间的WiFi密码是多少，早餐在几楼吃？",
        "promptPinyin": "Qǐngwèn fángjiān de WiFi mìmǎ shì duōshao, zǎocān zài jǐ lóu chī?",
        "audioText": "请问房间的WiFi密码是多少，早餐在几楼吃？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "请问房间的",
            "pinyin": "Qǐngwèn fángjiān de"
          },
          {
            "id": "c1",
            "zh": "WiFi密码是多少，",
            "pinyin": "WiFi mìmǎ shì duōshao,"
          },
          {
            "id": "c2",
            "zh": "早餐",
            "pinyin": "zǎocān"
          },
          {
            "id": "c3",
            "zh": "在几楼吃？",
            "pinyin": "zài jǐ lóu chī?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "请问房间的",
            "pinyin": "Qǐngwèn fángjiān de"
          },
          {
            "id": "c3",
            "zh": "在几楼吃？",
            "pinyin": "zài jǐ lóu chī?"
          },
          {
            "id": "c2",
            "zh": "早餐",
            "pinyin": "zǎocān"
          },
          {
            "id": "c1",
            "zh": "WiFi密码是多少，",
            "pinyin": "WiFi mìmǎ shì duōshao,"
          }
        ],
        "explanation": "Hỏi mật khẩu (密码 mìmǎ) bằng tiếng Trung luôn dùng từ nghi vấn 多少 (vì gồm chuỗi nhiều ký tự số) hoặc 什么!"
      },
      {
        "id": "l069-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi cần đổi sang chuyến tàu muộn hơn trên hệ thống, nói 'Tôi muốn làm thủ tục ĐỔI VÉ (改签) hoặc TRẢ VÉ (退票)':",
        "promptZh": "Thuật ngữ vé tàu máy bay 3.0",
        "promptPinyin": "gǎiqiān / tuìpiào",
        "audioText": "请问这儿可以办理高铁改签或退票手续吗？",
        "options": [
          {
            "id": "A",
            "text": "请问这儿可以办理高铁改签或退票手续吗？",
            "pinyin": "gǎiqiān / tuìpiào",
            "note": "Chính xác từng thuật ngữ ga tàu TQ!"
          },
          {
            "id": "B",
            "text": "我可以换买车？",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "我要退房火车。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "把火车票改写一下。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bỏ túi cặp 4 từ ga tàu Trung Quốc: 买票 (mua vé) • 取票 (lấy vé) • 改签 (đổi giờ/chuyến vé) • 退票 (trả/hủy vé)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-070",
    "lessonNumber": 70,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Hội thoại thực tế 3.0",
    "title": "Bài 70: Sức Khỏe, Phòng Khám & Mô Tả Triệu Chứng (发烧 • 过敏 • 挂号 • 注意休息)",
    "subtitle": "Giao tiếp khẩn cấp rõ ràng khi bị ốm hoặc mua thuốc tại hiệu thuốc Trung Quốc",
    "grammarFormula": "哪里不舒服？(Khó chịu/đau ở đâu?)  |  发烧 / 咳嗽 / 头疼 / 拉肚子  |  一天吃三次，一次两片 (Ngày uống 3 lần, mỗi lần 2 viên)",
    "keyTakeaway": "Nhớ từ đi khám bệnh đặc thù TQ: 挂号 (guàhào - lấy số đăng ký khám bệnh ở bệnh viện), 药店 (hiệu thuốc), 忌口 (kiêng ăn gì)!",
    "focusWords": [
      {
        "zh": "挂号",
        "pinyin": "guàhào",
        "hanViet": "QUẢI HIỆU",
        "meaning": "đăng ký lấy số khám bệnh"
      },
      {
        "zh": "发烧 / 咳嗽",
        "pinyin": "fāshāo / késou",
        "hanViet": "PHÁT THIÊU / KHÁI THẤU",
        "meaning": "bị sốt / ho"
      },
      {
        "zh": "头疼 / 肚子疼",
        "pinyin": "tóuténg / dùzi téng",
        "hanViet": "ĐẦU ĐÔNG / ĐỖ TỬ ĐÔNG",
        "meaning": "đau đầu / đau bụng"
      },
      {
        "zh": "按时吃药",
        "pinyin": "ànshí chīyào",
        "hanViet": "ÁN THÌ NGẬT DƯỢC",
        "meaning": "uống thuốc đúng giờ"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "大夫，我从昨晚开始发烧、头疼，还有点儿咳嗽，是不是重感冒了？",
        "pinyin": "Dàifu, wǒ cóng zuówǎn kāishǐ fāshāo, tóuténg, hái yǒudiǎnr késou, shì bu shì zhòng gǎnmào le?",
        "vi": "Bác sĩ ơi, từ tối qua cháu bắt đầu bị sốt, đau đầu và hơi ho nữa, có phải bị cảm nặng rồi không ạ?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "先量一下体温，我给你开点儿退烧药。回去以后记得多喝温水，按时吃药，这几天别吃辣的东西。",
        "pinyin": "Xiān liáng yíxià tǐwēn, wǒ gěi nǐ kāi diǎnr tuìshāoyào. Huíqù yǐhòu jìde duō hē wēnshuǐ, ànshí chīyào, zhè jǐ tiān bié chī là de dōngxi.",
        "vi": "Đo nhiệt độ trước một chút nhé, bác sĩ kê cho cháu ít thuốc hạ sốt. Về nhà nhớ uống nhiều nước ấm, uống thuốc đúng giờ, mấy hôm nay đừng ăn đồ cay nhé."
      }
    ],
    "exercises": [
      {
        "id": "l070-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe hướng dẫn đơn thuốc của bác sĩ: '这种药饭后吃，一天三次，每次两粒' và hiểu đúng liều dùng:",
        "promptZh": "饭后吃，一天三次，每次两粒",
        "promptPinyin": "fànhòu chī, yì tiān sān cì, měi cì liǎng lì",
        "audioText": "饭后吃，一天三次，每次两粒",
        "options": [
          {
            "id": "A",
            "text": "Uống SAU KHI ĂN cơm, mỗi ngày uống 3 lần, mỗi lần uống 2 viên!",
            "pinyin": "sau ăn + 3 lần/ngày + 2 viên/lần",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "Uống trước khi ăn bụng đói 3 viên",
            "pinyin": "饭前 là trước ăn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Ngày uống 2 lần, lần 3 viên",
            "pinyin": "ngược số liệu",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Uống một tuần một lần",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đọc hiểu hộp thuốc tiếng Trung cực quan trọng: 饭前 (trước ăn) ↔ 饭后 (sau ăn); 每日三次 (3 lần/ngày); 温开水送服 (uống cùng nước đun sôi để ấm)!"
      },
      {
        "id": "l070-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Khi vào bệnh viện ở Trung Quốc, bước ĐẦU TIÊN trước khi vào phòng gặp bác sĩ khám là phải đi làm gì?",
        "promptZh": "Quy trình khám bệnh 3.0",
        "promptPinyin": "guàhào",
        "audioText": "先在窗口或手机上挂号。(Lấy số / đăng ký chuyên khoa khám — 挂号)",
        "options": [
          {
            "id": "A",
            "text": "先在窗口或手机上挂号。(Lấy số / đăng ký chuyên khoa khám — 挂号)",
            "pinyin": "挂号 (guàhào)",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "直接买单出院",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "先开飞机票",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "去健身房锻炼",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài từ 医生 (yīshēng), khi nói chuyện trực tiếp với bác sĩ ở miền Bắc rất hay gọi kính trọng là 大夫 (dàifu)!"
      },
      {
        "id": "l070-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Bác sĩ viết đơn thuốc cho tôi', tiếng Trung nói '开药 (kāiyào - kê thuốc)' hay '写药'?",
        "promptZh": "Kết hợp động từ riêng ngành y: 开",
        "promptPinyin": "kāiyào / kāi chǔfāng",
        "audioText": "给我开药 / 开处方 (Dùng động từ 开 chứ không dùng 写 hay 买 cho bác sĩ!)",
        "options": [
          {
            "id": "A",
            "text": "给我开药 / 开处方 (Dùng động từ 开 chứ không dùng 写 hay 买 cho bác sĩ!)",
            "pinyin": "医生开药 ↔ 病人买药/吃药",
            "note": "Chuẩn xác từng chữ!"
          },
          {
            "id": "B",
            "text": "医生写药",
            "pinyin": "sai kết hợp",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "医生吃药给病人",
            "pinyin": "bác sĩ uống thuốc?!",
            "note": "Sai hoàn toàn"
          },
          {
            "id": "D",
            "text": "医生拿药穿",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cũng nhớ phân biệt ăn/uống thuốc: Tiếng Trung KHÔNG nói *喝药 nước hay *吸药 mà đại đa số nói 【吃药】(chīyào)!"
      },
      {
        "id": "l070-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép lời hỏi thăm và dặn dò người bị ốm cực ấm áp:",
        "promptVi": "Nghe nói bạn bị cảm rồi, nhớ mặc nhiều áo ấm và nghỉ ngơi cho tốt nhé!",
        "promptZh": "听说你感冒了，记得多穿衣服，多喝热水，好好休息！",
        "promptPinyin": "Tīngshuō nǐ gǎnmào le, jìde duō chuān yīfu hǎohao xiūxi!",
        "audioText": "听说你感冒了，记得多穿衣服，多喝热水，好好休息！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "听说你感冒了，",
            "pinyin": "Tīngshuō nǐ gǎnmào le,"
          },
          {
            "id": "c1",
            "zh": "记得多穿衣服，",
            "pinyin": "jìde duō chuān yīfu,"
          },
          {
            "id": "c2",
            "zh": "多喝热水，",
            "pinyin": "duō hē rèshuǐ,"
          },
          {
            "id": "c3",
            "zh": "好好休息！",
            "pinyin": "hǎohao xiūxi!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "好好休息！",
            "pinyin": "hǎohao xiūxi!"
          },
          {
            "id": "c2",
            "zh": "多喝热水，",
            "pinyin": "duō hē rèshuǐ,"
          },
          {
            "id": "c1",
            "zh": "记得多穿衣服，",
            "pinyin": "jìde duō chuān yīfu,"
          },
          {
            "id": "c0",
            "zh": "听说你感冒了，",
            "pinyin": "Tīngshuō nǐ gǎnmào le,"
          }
        ],
        "explanation": "Câu '多喝热水' (uống nhiều nước nóng/ấm) chính là câu thăm hỏi quốc dân nổi tiếng nhất ở Trung Quốc!"
      },
      {
        "id": "l070-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi từ hôm qua tới giờ bị đau răng dữ dội, đến cơm cũng nhai không nổi', chọn câu chuẩn:",
        "promptZh": "Mô tả đau nhức & khả năng",
        "promptPinyin": "yáténg / yǎobudòng",
        "audioText": "我从昨天开始牙疼得厉害，连饭都咬不动了！",
        "options": [
          {
            "id": "A",
            "text": "我从昨天开始牙疼得厉害，连饭都咬不动了！",
            "pinyin": "Wǒ cóng zuótiān kāishǐ yáténg de lìhai, lián fàn dōu yǎobudòng le!",
            "note": "Kết hợp cực chuẩn 得厉害 (rất dữ dội) + 连…都… + Bổ ngữ khả năng!"
          },
          {
            "id": "B",
            "text": "牙痛很我吃不了的。",
            "pinyin": "loạn từ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "牙疼一点儿我把饭。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我昨天不疼好牙。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Các tính từ ghép chỉ mức độ đau/cảm giác: 疼得厉害 (đau dữ dội), 难受死了 (khó chịu muốn chết), 好多了 (đỡ hơn nhiều rồi)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-071",
    "lessonNumber": 71,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Đời sống thực tế 3.0",
    "title": "Bài 71: Thuê Nhà, Hợp Đồng & Môi Trường Sống (租房 • 房租 • 押金 • 邻居 • 小区)",
    "subtitle": "Từ vựng thiết thực khi đi du học hoặc công tác thuê căn hộ tại đô thị",
    "grammarFormula": "交房租 (đóng tiền thuê nhà)  |  押金 (tiền đặt cọc)  |  交通方便 (giao thông thuận tiện)  |  水电费 (tiền điện nước)",
    "keyTakeaway": "Cấu trúc mô tả căn hộ đẹp hay ra HSK 4–5: '小区环境很安静，附近有地铁站和超市，生活特别便利 / 方便！' (Khu dân cư yên tĩnh, gần ga tàu điện và siêu thị!)",
    "focusWords": [
      {
        "zh": "租房 / 房租",
        "pinyin": "zūfáng / fángzū",
        "hanViet": "TÔ PHÒNG / PHÒNG TÔ",
        "meaning": "thuê nhà / tiền thuê nhà"
      },
      {
        "zh": "押金 / 合同",
        "pinyin": "yājīn / hétong",
        "hanViet": "ÁP KIM / HỢP ĐỒNG",
        "meaning": "tiền cọc / bản hợp đồng"
      },
      {
        "zh": "家具齐全",
        "pinyin": "jiājù qíquán",
        "hanViet": "GIA CỤ TỀ TOÀN",
        "meaning": "nội thất đầy đủ (giường/tủ lạnh/máy giặt/điều hòa)"
      },
      {
        "zh": "水电费 / 物业费",
        "pinyin": "shuǐdiànfèi / wùyèfèi",
        "hanViet": "THỦY ĐIỆN PHÍ",
        "meaning": "tiền điện nước / phí quản lý chung cư"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "中介您好！我想在学校附近租一套一室一厅的房子，要求家具齐全、交通方便。",
        "pinyin": "Zhōngjiè nínhǎo! Wǒ xiǎng zài xuéxiào fùjìn zū yí tào yí shì yì tīng de fángzi, yāoqiú jiājù qíquán, jiāotōng fāngbiàn.",
        "vi": "Chào bạn môi giới! Mình muốn thuê một căn hộ 1 ngủ 1 khách gần trường, yêu cầu đầy đủ nội thất và đi lại tiện lợi."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "好的！我们小区刚空出一套朝南的房子，房租每个月三千五，包物业费，随时可以来看房！",
        "pinyin": "Hǎo de! Wǒmen xiǎoqu gāng kōngchū yí tào cháonán de fángzi, fángzū měi gè yuè sānqiān wǔ, bāo wùyèfèi, suíshí kěyǐ lái kànfáng!",
        "vi": "Vâng ạ! Khu dân cư tụi mình vừa trống một căn hướng Nam, tiền thuê mỗi tháng 3,500 tệ đã bao phí dịch vụ, lúc nào bạn qua xem nhà cũng được!"
      }
    ],
    "exercises": [
      {
        "id": "l071-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe yêu cầu tìm phòng ở TQ: '我想要一套一室一厅、采光好的房子' — nghĩa là căn hộ mấy phòng?",
        "promptZh": "一室一厅",
        "promptPinyin": "yí shì yì tīng",
        "audioText": "一室一厅",
        "options": [
          {
            "id": "A",
            "text": "1 Phòng ngủ + 1 Phòng khách (1 bedroom, 1 living room) tràn ngập ánh sáng tự nhiên!",
            "pinyin": "1 phòng ngủ + 1 phòng khách",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "1 phòng tắm + 1 bếp",
            "pinyin": "sai",
            "note": "Bếp và vệ sinh là 厨卫 (chúwèi)"
          },
          {
            "id": "C",
            "text": "2 tầng gác xép",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phòng trọ chung không vách ngăn",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ khóa xem nhà cực hay ở TQ: 一室一厅 (1N1K), 两室一厅 (2N1K), 朝南 (hướng Nam — ở TQ chuộng nhà hướng Nam vì mùa đông đón nắng ấm!), 合租 (thuê chung chia phòng)!"
      },
      {
        "id": "l071-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Hoàn thiện câu phân biệt lượng từ chuẩn của CĂN NHÀ (hộ gia đình chung cư/nhà riêng) vs CĂN PHÒNG đơn lẻ:",
        "promptZh": "这___房子有两___卧室，每___屋子都有大窗户。",
        "promptPinyin": "lượng từ bất động sản",
        "audioText": "套 / 间 / 间 (Một căn hộ = 一套房子; một căn phòng = 一间卧室/屋子!)",
        "options": [
          {
            "id": "A",
            "text": "套 / 间 / 间 (Một căn hộ = 一套房子; một căn phòng = 一间卧室/屋子!)",
            "pinyin": "套 / 间 / 间",
            "note": "Chuẩn mực HSK 4–5!"
          },
          {
            "id": "B",
            "text": "张 / 个 / 位",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "本 / 双 / 只",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "辆 / 条 / 部",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu nói về TÒA NHÀ cao tầng nguyên khối (20 tầng), lượng từ lại là 【栋】(yí dòng lóu) hoặc 【座】(yí zuò dàlóu)!"
      },
      {
        "id": "l071-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Thấy từ '房东 (fángdōng)' và '房客 (fángkè)' — ai là CHỦ NHÀ cho thuê, ai là KHÁCH đi thuê?",
        "promptZh": "Phân biệt 房东 vs 房客",
        "promptPinyin": "chủ nhà vs người thuê",
        "audioText": "房东 = Chủ nhà cho thuê ↔ 房客 / 租客 = Khách thuê nhà",
        "options": [
          {
            "id": "A",
            "text": "房东 = Chủ nhà cho thuê ↔ 房客 / 租客 = Khách thuê nhà",
            "pinyin": "东 (Chủ) vs 客 (Khách)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Ngược lại hoàn toàn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai đều là nhân viên môi giới",
            "pinyin": "môi giới là 中介 (zhōngjiè)",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Tên gọi bảo vệ chung cư",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 房东 (chủ nhà), còn có cụm 签合同 (ký hợp đồng), 押一付三 (cọc 1 tháng trả tiền nhà 3 tháng/lần — quy ước phổ biến tại các thành phố lớn Trung Quốc)!"
      },
      {
        "id": "l071-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hỏi điều kiện dịch vụ nhà thuê:",
        "promptVi": "Tiền thuê mỗi tháng đã bao gồm tiền mạng internet và tiền nước điện chưa?",
        "promptZh": "每月的房租里包括网费和水电费了吗？",
        "promptPinyin": "Měi yuè de fángzū lǐ bāokuò wǎngfèi hé shuǐdiànfèi le ma?",
        "audioText": "每月的房租里包括网费和水电费了吗？",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "每月的房租里",
            "pinyin": "Měi yuè de fángzū lǐ"
          },
          {
            "id": "c1",
            "zh": "包括",
            "pinyin": "bāokuò"
          },
          {
            "id": "c2",
            "zh": "网费和",
            "pinyin": "wǎngfèi hé"
          },
          {
            "id": "c3",
            "zh": "水电费了吗？",
            "pinyin": "shuǐdiànfèi le ma?"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "水电费了吗？",
            "pinyin": "shuǐdiànfèi le ma?"
          },
          {
            "id": "c0",
            "zh": "每月的房租里",
            "pinyin": "Měi yuè de fángzū lǐ"
          },
          {
            "id": "c2",
            "zh": "网费和",
            "pinyin": "wǎngfèi hé"
          },
          {
            "id": "c1",
            "zh": "包括",
            "pinyin": "bāokuò"
          }
        ],
        "explanation": "Cấu trúc 'A里包括B吗?' (Trong A có bao gồm B không?) dùng được ở cả đặt tour, mua vé lẫn thuê nhà!"
      },
      {
        "id": "l071-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Hàng xóm xung quanh đều rất thân thiện và yên tĩnh, ở đây sống cực kỳ thoải mái', chọn câu chuẩn:",
        "promptZh": "Môi trường sống & hàng xóm",
        "promptPinyin": "línjū / shūfu",
        "audioText": "周围的邻居都很友好，环境也很安静，住在这里特别舒服！",
        "options": [
          {
            "id": "A",
            "text": "周围的邻居都很友好，环境也很安静，住在这里特别舒服！",
            "pinyin": "Zhōuwéi de línjū dōu hěn yǒuhǎo, huánjìng yě hěn ānjìng, zhù zài zhèlǐ tèbié shūfu!",
            "note": "Từ vựng 周围 (xung quanh), 邻居 (hàng xóm), 友好 (thân thiện) chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "邻居们都安静舒服不住。",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "房子安静很邻居好。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "周围把邻居住舒服。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 舒服 (thoải mái, dễ chịu — cơ thể/không gian) dùng cực nhiều khi đánh giá trải nghiệm chỗ ở và dịch vụ!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-072",
    "lessonNumber": 72,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Xã hội & Sống xanh 3.0",
    "title": "Bài 72: Lối Sống Lành Mạnh, Bảo Vệ Môi Trường & Sống Xanh (环保 • 垃圾分类 • 节约 • 养成习惯)",
    "subtitle": "Chủ đề trọng tâm mới của Giáo trình HSK 3.0: Phát triển bền vững & Sống khỏe!",
    "grammarFormula": "养成……的好习惯 (hình thành thói quen tốt)  |  保护环境，人人有责 (bảo vệ môi trường là trách nhiệm của mỗi người)  |  节约能源 / 水电",
    "keyTakeaway": "Bộ từ vựng Sống Xanh 3.0 mới tinh rất hay xuất hiện trong đề đọc hiểu HSK 4–6: 低碳出行 (di chuyển ít carbon), 垃圾分类 (phân loại rác), 减少一次性塑料 (giảm nhựa dùng một lần)!",
    "focusWords": [
      {
        "zh": "保护环境",
        "pinyin": "bǎohù huánjìng",
        "hanViet": "BẢO HỘ HOÀN CẢNH",
        "meaning": "bảo vệ môi trường"
      },
      {
        "zh": "垃圾分类",
        "pinyin": "lājī fēnlèi",
        "hanViet": "LẠP TẬP PHÂN LOẠI",
        "meaning": "phân loại rác thải"
      },
      {
        "zh": "节约资源",
        "pinyin": "jiéyuē zīyuán",
        "hanViet": "TIẾT ƯỚC TƯ NGUYÊN",
        "meaning": "tiết kiệm tài nguyên (nước/điện/giấy)"
      },
      {
        "zh": "养成……习惯",
        "pinyin": "yǎngchéng...xíguàn",
        "hanViet": "DƯỠNG THÀNH TẬP QUÁN",
        "meaning": "nuôi dưỡng/rèn thành thói quen"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "最近为了保护环境，我买东西的时候都会自己带环保袋，几乎不用塑料袋了。",
        "pinyin": "Zuìjìn wèile bǎohù huánjìng, wǒ mǎi dōngxi de shíhou dōu huì zìjǐ dài huánbǎodài, jīhū bú yòng sùliàodài le.",
        "vi": "Dạo này để bảo vệ môi trường, khi mua đồ mình đều tự mang túi vải bảo vệ môi trường, hầu như chẳng dùng túi ni-lông nữa."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "真值得表扬！大家平时都要节约水电、做好垃圾分类，养成低碳生活的好习惯！",
        "pinyin": "Zhēn zhídé biǎoyáng! Dàjiā píngshí dōu yào jiéyuē shuǐdiàn, zuòhǎo lājī fēnlèi, yǎngchéng dītàn shēnghuó de hǎo xíguàn!",
        "vi": "Thật đáng khen ngợi! Ngày thường mọi người đều cần tiết kiệm điện nước, làm tốt phân loại rác, rèn thói quen sống ít phát thải carbon!"
      }
    ],
    "exercises": [
      {
        "id": "l072-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cụm '养成每天锻炼半小时的好习惯' và chọn động từ chuẩn nhất ghép với 习惯 (thói quen):",
        "promptZh": "养成……好习惯",
        "promptPinyin": "yǎngchéng",
        "audioText": "养成……好习惯",
        "options": [
          {
            "id": "A",
            "text": "养成 (yǎngchéng — rèn luyện/nuôi dưỡng thành thói quen)",
            "pinyin": "养成 + 习惯",
            "note": "Cụm cố định Band 4–6!"
          },
          {
            "id": "B",
            "text": "学习习惯 (chỉ nghĩa là thói quen học tập — danh từ)",
            "pinyin": "thiếu động từ chính!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "做习惯",
            "pinyin": "cụm sai",
            "note": "Không nói *做习惯"
          },
          {
            "id": "D",
            "text": "改变 luôn là bỏ",
            "pinyin": "mâu thuẫn nghĩa rèn thói quen tốt mới",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bộ đôi động từ với 习惯: 养成好习惯 (rèn thói quen tốt) ↔ 改掉坏习惯 (sửa bỏ thói quen xấu)!"
      },
      {
        "id": "l072-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Để diễn đạt mục đích 'VÌ ĐỂ (bảo vệ môi trường / giúp đỡ người khác), tôi đã làm X', liên từ MỤC ĐÍCH đặt ở đầu câu là gì?",
        "promptZh": "为了 (Mục đích) vs 因为 (Nguyên nhân quá khứ)",
        "promptPinyin": "wèile",
        "audioText": "为了 (为了保护自然环境，每个人都应该从身边的小事做起！)",
        "options": [
          {
            "id": "A",
            "text": "为了 (为了保护自然环境，每个人都应该从身边的小事做起！)",
            "pinyin": "为了 + Mục đích hướng tới tương lai",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "因为 (dùng khi nêu nguyên nhân đã có ở quá khứ)",
            "pinyin": "因为",
            "note": "Khác mục đích tương lai!"
          },
          {
            "id": "C",
            "text": "关于",
            "pinyin": "về vấn đề",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "通过",
            "pinyin": "thông qua",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân định rõ: 为了 + [Mục tiêu muốn đạt] (VD: 为了身体健康 = Để có sức khỏe tốt); 因为 + [Nguyên nhân xảy ra] (VD: 因为天气太热)!"
      },
      {
        "id": "l072-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Phải TIẾT KIỆM nguồn nước sạch', nên chọn từ nào giữa 节约 (jiéyuē) và 节省 (jiéshěng)?",
        "promptZh": "Phân biệt 节约 vs 节省",
        "promptPinyin": "jiéyuē vs jiéshěng",
        "audioText": "Cả hai gần nghĩa, nhưng 节约 chuyên dùng với tài nguyên/năng lượng (节约用水/用电/粮食), còn 节省 hay đi với thời gian/chi phí (节省时间/成本)!",
        "options": [
          {
            "id": "A",
            "text": "Cả hai gần nghĩa, nhưng 节约 chuyên dùng với tài nguyên/năng lượng (节约用水/用电/粮食), còn 节省 hay đi với thời gian/chi phí (节省时间/成本)!",
            "pinyin": "节约 tài nguyên/tiền bạc ↔ 节省 thời gian/sức lực",
            "note": "Tinh tế đạt chuẩn Band 6!"
          },
          {
            "id": "B",
            "text": "Chỉ dùng 节省 cho nước",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "节约 nghĩa là phung phí",
            "pinyin": "ngược hoàn toàn (phung phí là 浪费)",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không dùng từ nào được",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bảng vàng tiết kiệm trong HSK 3.0: 节约用水 (tiết kiệm nước), 节约粮食 (tiết kiệm lương thực), 节省时间 (tiết kiệm thời gian)!"
      },
      {
        "id": "l072-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tuyên truyền ý thức cộng đồng thật ấn tượng:",
        "promptVi": "Chỉ cần mỗi người giảm sử dụng một chiếc túi ni-lông, môi trường sẽ ngày càng tốt đẹp hơn.",
        "promptZh": "只要每个人少用一个塑料袋，我们的环境就会越来越美好。",
        "promptPinyin": "Zhǐyào měi gè rén shǎo yòng yí gè sùliàodài, huánjìng jiù huì yuèláiyuè měihǎo.",
        "audioText": "只要每个人少用一个塑料袋，我们的环境就会越来越美好。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只要每个人少用一个塑料袋，",
            "pinyin": "Zhǐyào měi gè rén shǎo yòng yí gè sùliàodài,"
          },
          {
            "id": "c1",
            "zh": "我们的环境",
            "pinyin": "wǒmen de huánjìng"
          },
          {
            "id": "c2",
            "zh": "就会",
            "pinyin": "jiù huì"
          },
          {
            "id": "c3",
            "zh": "越来越美好。",
            "pinyin": "yuèláiyuè měihǎo."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "就会",
            "pinyin": "jiù huì"
          },
          {
            "id": "c0",
            "zh": "只要每个人少用一个塑料袋，",
            "pinyin": "Zhǐyào měi gè rén shǎo yòng yí gè sùliàodài,"
          },
          {
            "id": "c3",
            "zh": "越来越美好。",
            "pinyin": "yuèláiyuè měihǎo."
          },
          {
            "id": "c1",
            "zh": "我们的环境",
            "pinyin": "wǒmen de huánjìng"
          }
        ],
        "explanation": "Chú ý mẹo kết hợp phó từ '少 + Động từ' (少用 = dùng ít đi / hạn chế dùng) & '多 + Động từ' (多喝水, 多吃蔬菜)!"
      },
      {
        "id": "l072-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Việc phân loại rác tuy lúc đầu hơi phiền phức chút, nhưng về lâu dài mang lại lợi ích cực lớn cho xã hội', câu nào đúng?",
        "promptZh": "Đánh giá đa chiều trong bài đọc hiểu 3.0",
        "promptPinyin": "suīrán...dànshì duì...yǒu hǎochu",
        "audioText": "垃圾分类虽然刚开始有点儿麻烦，但长远来看对社会非常有好处。",
        "options": [
          {
            "id": "A",
            "text": "垃圾分类虽然刚开始有点儿麻烦，但长远来看对社会非常有好处。",
            "pinyin": "lājī fēnlèi...chángyuǎn láikàn...",
            "note": "Siêu chuẩn văn phong nghị luận xã hội Band 5–6!"
          },
          {
            "id": "B",
            "text": "麻烦垃圾分类但是没有好处。",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "因为分类垃圾，所以太麻烦了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "社会把麻烦的分类看。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ vựng ăn điểm cực cao trong luận xã hội: 从长远来看 (xét về lâu dài), 利大于弊 (lợi nhiều hơn hại)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-073",
    "lessonNumber": 73,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Giáo dục & Tự học 3.0",
    "title": "Bài 73: Phương Pháp Tự Học, Vượt Qua Khó Khăn & Phát Triển Bản Thân (复习 • 积累 • 克服困难 • 收获)",
    "subtitle": "Cách diễn đạt tư duy tăng trưởng (Growth Mindset) trong Giáo trình HSK 3.0",
    "grammarFormula": "预习 (soạn trước bài) • 复习 (ôn lại bài cũ) • 克服困难 (vượt qua khó khăn) • 积累知识 (tích lũy kiến thức) • 收获很大 (thu hoạch được rất nhiều)",
    "keyTakeaway": "Từ kết hợp cực đẹp cho chủ đề học tập: '温故而知新' (Ôn cũ biết mới), '笨鸟先飞' (Chim chậm cất cánh bay trước), '只要功夫深，铁杵磨成针' (Có công mài sắt có ngày nên kim)!",
    "focusWords": [
      {
        "zh": "预习 / 复习",
        "pinyin": "yùxí / fùxí",
        "hanViet": "DỰ TẬP / PHỤC TẬP",
        "meaning": "chuẩn bị trước bài mới / ôn tập lại bài cũ"
      },
      {
        "zh": "克服困难",
        "pinyin": "kèfú kùnnan",
        "hanViet": "KHẮC PHỤC KHỐN NAN",
        "meaning": "khắc phục, vượt qua khó khăn"
      },
      {
        "zh": "积累 / 总结",
        "pinyin": "jīlěi / zǒngjié",
        "hanViet": "TÍCH LŨY / TỔNG KẾT",
        "meaning": "tích lũy dần dần / tổng kết kinh nghiệm"
      },
      {
        "zh": "收获",
        "pinyin": "shōuhuò",
        "hanViet": "THU HOẠCH",
        "meaning": "kết quả gặt hái được / thu hoạch"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这次中文演讲比赛让我收获特别大，不仅提高了表达能力，还克服了上台紧张的缺点！",
        "pinyin": "Zhè cì Zhōngwén yǎnjiǎng bǐsài ràng wǒ shōuhuò tèbié dà, bùjǐn tígāo le biǎodá nénglì, hái kèfú le shàngtái jǐnzhāng de quēdiǎn!",
        "vi": "Cuộc thi hùng biện tiếng Trung lần này giúp mình gặt hái cực nhiều, không chỉ nâng cao khả năng diễn đạt mà còn vượt qua được nhược điểm run khi lên sân khấu!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "太棒了！上课前先预习生词，下课后及时复习并总结错题，成绩一定会越来越棒的！",
        "pinyin": "Tài bàng le! Shàngkè qián xiān yùxí shēngcí, xiàkè hòu jíshí fùxí bìng zǒngjié cuòtí, chéngjì yídìng huì yuèláiyuè bàng de!",
        "vi": "Tuyệt vời quá! Trước giờ học xem trước từ mới, tan học kịp thời ôn lại và tổng kết các câu sai thì thành tích chắc chắn càng ngày càng đỉnh!"
      }
    ],
    "exercises": [
      {
        "id": "l073-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định chuỗi 3 bước học hiệu quả nhất được nhắc tới: '课前预习、课堂专心、课后复习':",
        "promptZh": "预习……复习……总结",
        "promptPinyin": "yùxí / fùxí / zǒngjié",
        "audioText": "预习……复习……总结",
        "options": [
          {
            "id": "A",
            "text": "Trước giờ học xem trước bài (预习) • Trong lớp tập trung (专心) • Sau giờ học ôn tập lại (复习)",
            "pinyin": "预习 → 专心 → 复习",
            "note": "Chuẩn 100% phương pháp Hán ngữ!"
          },
          {
            "id": "B",
            "text": "Học xong mới 预习",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "复习 nghĩa là bỏ qua hết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả ba đều là tên môn thi",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cặp chữ cực logic: 预 (dự đoán, trước — như 天气预报 dự báo thời tiết, 预订 đặt trước) vs 复 (lặp lại, ôn lại — như 复习, 重复)!"
      },
      {
        "id": "l073-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn ĐÚNG động từ kết hợp với hai danh từ sau: '___ khó khăn (困难)' & '___ kiến thức/từ vựng (词汇)':",
        "promptZh": "Động–Tân chuẩn giáo dục HSK 3.0",
        "promptPinyin": "kèfú vs jīlěi",
        "audioText": "克服困难 / 积累词汇",
        "options": [
          {
            "id": "A",
            "text": "克服困难 / 积累词汇",
            "pinyin": "克服 + 困难 | 积累 + 词汇/经验",
            "note": "Chuẩn 100% HSK 5!"
          },
          {
            "id": "B",
            "text": "积累困难 / 克服词汇",
            "pinyin": "tích lũy khó khăn và vượt qua từ vựng?!",
            "note": "Ngược hoàn toàn!"
          },
          {
            "id": "C",
            "text": "保持困难 / 节约词汇",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "发生困难 / 改变词汇",
            "pinyin": "sai tự nhiên",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý chữ 克服 thường đi với điều tiêu cực/trở ngại (克服困难, 克服缺点, 克服障碍); 积累 luôn đi với điều tích cực cần gom góp dần theo thời gian (积累知识, 积累经验, 积累财富)!"
      },
      {
        "id": "l073-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi nói 'Khuyết điểm' (nhược điểm cần sửa) đối nghĩa với 'Ưu điểm', bộ đôi chữ đó là gì?",
        "promptZh": "Cặp từ trái nghĩa cơ bản",
        "promptPinyin": "yōudiǎn ↔ quēdiǎn",
        "audioText": "优点 (ưu điểm) ↔ 缺点 (khuyết điểm)",
        "options": [
          {
            "id": "A",
            "text": "优点 (ưu điểm) ↔ 缺点 (khuyết điểm)",
            "pinyin": "优点 / 缺点",
            "note": "Chính xác!"
          },
          {
            "id": "B",
            "text": "进步 ↔ 后退",
            "pinyin": "tiến bộ vs thụt lùi",
            "note": "Đúng cặp khác nhưng không phải ưu/nhược điểm"
          },
          {
            "id": "C",
            "text": "容易 ↔ 简单",
            "pinyin": "cả hai đều nghĩa dễ",
            "note": "Không trái nghĩa"
          },
          {
            "id": "D",
            "text": "收获 ↔ 成绩",
            "pinyin": "cùng tích cực",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thường dùng cấu trúc cân đối khi nhận xét: 每个人都有自己的优点和缺点 (Ai cũng có ưu và khuyết điểm của riêng mình)!"
      },
      {
        "id": "l073-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu chia sẻ thành quả học tập sau khóa học:",
        "promptVi": "Trải qua một năm kiên trì ôn luyện, khả năng nghe nói tiếng Trung của tôi đã tiến bộ rất nhiều.",
        "promptZh": "经过一年的坚持复习，我的汉语听说能力进步了很多。",
        "promptPinyin": "Jīngguò yì nián de jiānchí fùxí, wǒ de Hànyǔ tīngshuō nénglì jìnbù le hěn duō.",
        "audioText": "经过一年的坚持复习，我的汉语听说能力进步了很多。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "经过一年的",
            "pinyin": "Jīngguò yì nián de"
          },
          {
            "id": "c1",
            "zh": "坚持复习，",
            "pinyin": "jiānchí fùxí,"
          },
          {
            "id": "c2",
            "zh": "我的汉语听说能力",
            "pinyin": "wǒ de Hànyǔ tīngshuō nénglì"
          },
          {
            "id": "c3",
            "zh": "进步了很多。",
            "pinyin": "jìnbù le hěn duō."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "坚持复习，",
            "pinyin": "jiānchí fùxí,"
          },
          {
            "id": "c0",
            "zh": "经过一年的",
            "pinyin": "Jīngguò yì nián de"
          },
          {
            "id": "c3",
            "zh": "进步了很多。",
            "pinyin": "jìnbù le hěn duō."
          },
          {
            "id": "c2",
            "zh": "我的汉语听说能力",
            "pinyin": "wǒ de Hànyǔ tīngshuō nénglì"
          }
        ],
        "explanation": "Chữ 进步 (tiến bộ) tự thân là động từ/danh từ: có thể nói 进步很大 hoặc 进步了很多!"
      },
      {
        "id": "l073-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Đừng nản lòng vì một hai lần sai sót, thất bại chính là mẹ của thành công!', câu nào chuẩn văn hóa Hoa ngữ nhất?",
        "promptZh": "Động viên tinh thần vượt khó",
        "promptPinyin": "shībài shì chénggōng zhī mǔ",
        "audioText": "别因为一两次做错就灰心，俗话说“失败是成功之母”嘛！",
        "options": [
          {
            "id": "A",
            "text": "别因为一两次做错就灰心，俗话说“失败是成功之母”嘛！",
            "pinyin": "失败是成功之母",
            "note": "Thành ngữ cực chuẩn Band 5–6!"
          },
          {
            "id": "B",
            "text": "失败不会成功母亲。",
            "pinyin": "dịch word-by-word sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "做错了你以后别考试。",
            "pinyin": "khuyên tiêu cực",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "因为成功所以灰心。",
            "pinyin": "ngược logic",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tặng bạn thêm 1 câu cổ vũ siêu hay: 加油! 坚持就是胜利! (Cố lên! Kiên trì chính là chiến thắng!)"
      }
    ]
  },
  {
    "id": "hsk30-lesson-074",
    "lessonNumber": 74,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Văn hóa & Cảm xúc 3.0",
    "title": "Bài 74: Kết Hợp Cảm Xúc Tinh Tế & Đọc Hiểu Văn Hóa (激动 • 感动 • 自豪 • 佩服 • 尊重)",
    "subtitle": "Phân biệt 5 sắc thái cảm xúc sâu sắc dễ nhầm lẫn trong đề đọc hiểu HSK 5–6!",
    "grammarFormula": "激动 (hồi hộp, kích động vui sướng cực độ) vs 感动 (rưng rưng cảm động trước tấm lòng)  |  骄傲 (tự hào/kiêu ngạo) vs 自豪 (tự hào TÍCH CỰC)  |  佩服 (nể phục) vs 尊重 (tôn trọng)",
    "keyTakeaway": "CẢM BẪY TÍNH TỪ CẢM XÚC: '骄傲' vừa là TỰ HÀO ('我为你感到骄傲!') vừa có nghĩa XẤU là KIÊU NGẠO ('他成绩一好就容易骄傲!'); còn '自豪' thì 100% chỉ mang nghĩa TÍCH CỰC TỰ HÀO!",
    "focusWords": [
      {
        "zh": "激动 vs 感动",
        "pinyin": "jīdòng vs gǎndòng",
        "hanViet": "KÍCH ĐỘNG / CẢM ĐỘNG",
        "meaning": "phấn khích tột độ vs xúc động cảm kích"
      },
      {
        "zh": "自豪",
        "pinyin": "zìháo",
        "hanViet": "TỰ HÀO",
        "meaning": "tự hào (luôn mang nghĩa tích cực)"
      },
      {
        "zh": "佩服 / 羡慕",
        "pinyin": "pèifú / xiànmù",
        "hanViet": "BỘI PHỤC / TIỆN MỘ",
        "meaning": "khâm phục / ngưỡng mộ ghen tỵ dễ thương"
      },
      {
        "zh": "尊重文化",
        "pinyin": "zūnzhòng wénhuà",
        "hanViet": "TÔN TRỌNG VĂN HÓA",
        "meaning": "tôn trọng nền văn hóa, phong tục"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "听到自己获得汉语桥比赛第一名的消息时，他激动得差点儿跳了起来！",
        "pinyin": "Tīngdào zìjǐ huòdé Hànyǔ Qiáo bǐsài dì yī míng de xiāoxi shí, tā jīdòng de chàdiǎnr tiào le qǐlái!",
        "vi": "Khi nghe tin mình giành giải Nhất cuộc thi Nhịp cầu Hán ngữ, cậu ấy phấn khích đến suýt nữa nhảy cẫng lên!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "看到爸爸妈妈悄悄从越南飞来为他加油，全场的观众都被感动得流下了眼泪！",
        "pinyin": "Kàndào bàba māma qiāoqiāo cóng Yuènán fēilái wèi tā jiāyóu, quánchǎng de guānzhòng dōu bèi gǎndòng de liúxià le yǎnlèi!",
        "vi": "Nhìn thấy bố mẹ bí mật bay từ Việt Nam sang cổ vũ cho cậu ấy, khán giả cả hội trường đều cảm động đến mức rơi nước mắt!"
      }
    ],
    "exercises": [
      {
        "id": "l074-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu '他那种坚持不懈的精神真令人佩服' và phân tích cảm giác của người nói:",
        "promptZh": "令人佩服",
        "promptPinyin": "lìng rén pèifú",
        "audioText": "令人佩服",
        "options": [
          {
            "id": "A",
            "text": "Thán phục, kính nể trước tinh thần kiên trì không bỏ cuộc của anh ấy!",
            "pinyin": "nể phục / khâm phục (佩服)",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "Ghen ghét tức giận anh ấy",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cảm thấy anh ấy thật hài hước",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Lo lắng sợ hãi",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 令人 (khiến người ta...): 令人佩服 (đáng khâm phục), 令人感动 (đáng cảm động), 令人难忘 (khó quên)!"
      },
      {
        "id": "l074-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ ĐÚNG NHẤT điền vào câu khen khéo một bạn học giỏi mà KHÔNG sợ gây hiểu lầm là 'kiêu căng':",
        "promptZh": "拿到这么优秀的留学奖学金，她父母真为她感到___！",
        "promptPinyin": "tự hào chính đáng",
        "audioText": "自豪 (hoặc 骄傲 trong khung 为……感到骄傲! Để an toàn tránh hàm ý kiêu ngạo, 自豪 luôn mang 100% sắc thái vinh dự!)",
        "options": [
          {
            "id": "A",
            "text": "自豪 (hoặc 骄傲 trong khung 为……感到骄傲! Để an toàn tránh hàm ý kiêu ngạo, 自豪 luôn mang 100% sắc thái vinh dự!)",
            "pinyin": "自豪",
            "note": "Chuẩn mực HSK 5–6!"
          },
          {
            "id": "B",
            "text": "害羞",
            "pinyin": "xấu hổ ngại ngùng",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "难过",
            "pinyin": "buồn bã",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "遗憾",
            "pinyin": "đáng tiếc",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luôn để ý ngữ cảnh của 骄傲: 虚心使人进步，骄傲使人落后 (Khiêm tốn giúp tiến bộ, kiêu ngạo khiến tụt hậu) — ở đây 骄傲 nghĩa là kiêu ngạo!"
      },
      {
        "id": "l074-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Vì sao câu 'Bạn biết không, bộ phim hôm qua khiến tôi RẤT CẢM ĐỘNG' không nên nói '*我非常感到感动'?",
        "promptZh": "Vị trí của 感到 vs Động từ cảm xúc",
        "promptPinyin": "tính từ/động từ tâm lý trực tiếp",
        "audioText": "Chữ '感动' TỰ NÓ đã mang sẵn chữ 感 (cảm) rồi! Nói '我很感动' hoặc '这让我很感动', không lặp thêm *感到感动!",
        "options": [
          {
            "id": "A",
            "text": "Chữ '感动' TỰ NÓ đã mang sẵn chữ 感 (cảm) rồi! Nói '我很感动' hoặc '这让我很感动', không lặp thêm *感到感动!",
            "pinyin": "很感动 (cấm *感到感动)",
            "note": "Lỗi siêu tinh tế HSK 5!"
          },
          {
            "id": "B",
            "text": "Vì không ai dùng 感动 cho phim",
            "pinyin": "rất hay dùng",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Phải đổi thành 很激动 mới đúng mọi lúc",
            "pinyin": "sai sắc thái cảm động",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không ghép 很 với cảm xúc",
            "pinyin": "sai",
            "note": "Động từ tâm lý 很感动, 很满意, 很开心 ghép 很 thoải mái!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự: KHÔNG nói *感到害怕 với ý kép lạ lẫm khi chỉ cần 我很害怕, hoặc nếu dùng 感到 thì đi với danh từ như 感到骄傲, 感到压力, 感到幸福!"
      },
      {
        "id": "l074-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói về ứng xử văn hóa quốc tế:",
        "promptVi": "Khi đi du lịch nước ngoài, chúng ta nên tìm hiểu và tôn trọng phong tục văn hóa địa phương.",
        "promptZh": "出国旅游的时候，我们应该了解并尊重当地的文化习俗。",
        "promptPinyin": "Chūguó lǚyóu de shíhou, wǒmen yīnggāi liǎojiě bìng zūnzhòng dāngdì de wénhuà xísú.",
        "audioText": "出国旅游的时候，我们应该了解并尊重当地的文化习俗。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "出国旅游的时候，",
            "pinyin": "Chūguó lǚyóu de shíhou,"
          },
          {
            "id": "c1",
            "zh": "我们应该了解",
            "pinyin": "wǒmen yīnggāi liǎojiě"
          },
          {
            "id": "c2",
            "zh": "并尊重",
            "pinyin": "bìng zūnzhòng"
          },
          {
            "id": "c3",
            "zh": "当地的文化习俗。",
            "pinyin": "dāngdì de wénhuà xísú."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "我们应该了解",
            "pinyin": "wǒmen yīnggāi liǎojiě"
          },
          {
            "id": "c2",
            "zh": "并尊重",
            "pinyin": "bìng zūnzhòng"
          },
          {
            "id": "c3",
            "zh": "当地的文化习俗。",
            "pinyin": "dāngdì de wénhuà xísú."
          },
          {
            "id": "c0",
            "zh": "出国旅游的时候，",
            "pinyin": "Chūguó lǚyóu de shíhou,"
          }
        ],
        "explanation": "Chữ 并 (bìng - và/đồng thời) nối cực gọn hai động từ đẳng lập trang trọng 了解并尊重!"
      },
      {
        "id": "l074-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn phân biệt một người bạn có được món đồ mơ ước khiến mình thích mê: 'Tớ GATO/NGƯỠNG MỘ (theo nghĩa dễ thương) cậu quá đi!'",
        "promptZh": "羡慕 vs 嫉妒 (ghen tỵ xấu)",
        "promptPinyin": "xiànmù",
        "audioText": "我真羡慕你啊！竟然能亲眼看到野生大熊猫！",
        "options": [
          {
            "id": "A",
            "text": "我真羡慕你啊！竟然能亲眼看到野生大熊猫！",
            "pinyin": "羡慕 (xiànmù — ngưỡng mộ ao ước tích cực)",
            "note": "Cực kỳ dễ thương chuẩn HSK 4–5!"
          },
          {
            "id": "B",
            "text": "我真嫉妒恨你！",
            "pinyin": "嫉妒 mang nghĩa ghen ghét tiêu cực hẹp hòi!",
            "note": "Đừng bao giờ nói thế với bạn bè!"
          },
          {
            "id": "C",
            "text": "我真佩服你的熊猫。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我真同情你。",
            "pinyin": "tội nghiệp?!",
            "note": "Ngược hoàn toàn!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ bộ 3 thái độ nhìn người khác: 佩服 (nể tài năng/ý chí) • 羡慕 (ao ước sự may mắn của bạn) • 同情 (thương cảm lúc bạn gặp nạn)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-075",
    "lessonNumber": 75,
    "band": 6,
    "stage": "Trung Cấp (Bậc 4–6)",
    "category": "Tổng ôn Trung Cấp 3.0",
    "title": "Bài 75: Tổng Ôn Trung Cấp HSK 3.0 (Bậc 4–6) — Làm Chủ Đọc Hiểu & Sắp Xếp Câu Phức Hợp",
    "subtitle": "Kiểm tra tổng lực 把 / 被 / Bổ ngữ khả năng / Cặp liên từ học thuật trước khi bước vào Bậc 7–9 Cao Cấp!",
    "grammarFormula": "① 把/被 (Phó từ & Năng nguyện đặt TRƯỚC 把/被)  |  ② 只要…就 vs 只有…才  |  ③ 不管 + Nghi vấn/Lựa chọn + 都  |  ④ 适合 vs 合适 • 原来 vs 本来 • 按时 vs 及时",
    "keyTakeaway": "Hoàn thành xuất sắc Bài 75 là bạn đã có trình độ tương đương HSK 5–6 cũ và sẵn sàng bứt phá sang **HSK 3.0 CAO CẤP (BẬC 7–9)** — điểm sáng mới nhất của giáo trình 3.0!",
    "focusWords": [
      {
        "zh": "总算",
        "pinyin": "zǒngsuàn",
        "hanViet": "TỔNG TOÁN",
        "meaning": "rốt cuộc cũng, cuối cùng cũng (mừng nhẹ nhõm)"
      },
      {
        "zh": "毕竟",
        "pinyin": "bìjìng",
        "hanViet": "TẤT CÁNH",
        "meaning": "xét cho cùng, dù sao đi nữa cũng..."
      },
      {
        "zh": "打交道",
        "pinyin": "dǎ jiāodao",
        "hanViet": "ĐẢ GIAO ĐẠO",
        "meaning": "tiếp xúc, giao thiệp (với người/đối tác)"
      },
      {
        "zh": "无论如何",
        "pinyin": "wúlùn rúhé",
        "hanViet": "VÔ LUẬN NHƯ HÀ",
        "meaning": "bất kể thế nào đi nữa"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "终于把中级阶段的三十五课都坚持学完了，你现在的汉语水平比半年前提高了太多！",
        "pinyin": "Zhōngyú bǎ zhōngjí jiēduàn de sānshíwǔ kè dōu jiānchí xuéwán le, nǐ xiànzài de Hànyǔ shuǐpíng bǐ bàn nián qián tígāo le tài duō!",
        "vi": "Cuối cùng cũng đã kiên trì học xong cả 35 bài giai đoạn Trung cấp rồi, trình độ Hán ngữ hiện tại của bạn tiến bộ hơn nửa năm trước nhiều quá trời!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "谢谢！不过语言学习没有终点，接下来我们要一起挑战全新的HSK 3.0高级七至九级啦！",
        "pinyin": "Xièxie! Búguò yǔyán xuéxí méiyǒu zhōngdiǎn, jiēxiàlái wǒmen yào yìqǐ tiǎozhàn quánxīn de HSK 3.0 gāojí qī zhì jiǔ jí la!",
        "vi": "Cảm ơn! Nhưng học ngoại ngữ không có điểm dừng đâu, tiếp theo chúng ta sẽ cùng nhau chinh phục Bậc 7–9 Cao cấp hoàn toàn mới của HSK 3.0 đấy!"
      }
    ],
    "exercises": [
      {
        "id": "l075-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và tìm DUY NHẤT câu VIẾT CHUẨN 100% NGỮ PHÁP TRUNG CẤP Bậc 4–6 trong 4 câu sau:",
        "promptZh": "选出唯一语法完全正确的句子",
        "promptPinyin": "lọc bẫy tổng hợp Bậc 4–6",
        "audioText": "选出唯一语法完全正确的句子",
        "options": [
          {
            "id": "A",
            "text": "这件礼物既实用又好看，非常适合送给喜欢安静的朋友。",
            "pinyin": "đúng cả 既…又…, 适合 + 送给 và 定语 的!",
            "note": "Chuẩn mực 100/100!"
          },
          {
            "id": "B",
            "text": "我已经把那本书看懂不了。",
            "pinyin": "lỗi trộn 把 + bổ ngữ khả năng!",
            "note": "Sai bẫy Bài 44!"
          },
          {
            "id": "C",
            "text": "不管天气很冷，他才坚持每天锻炼。",
            "pinyin": "lỗi 不管+很 và lệch cặp 才!",
            "note": "Sai kép!"
          },
          {
            "id": "D",
            "text": "我家附近最近变化了一个大公园。",
            "pinyin": "lỗi dùng 变化 làm ngoại động từ!",
            "note": "Sai bẫy Bài 60!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vượt qua được bài test lọc lỗi cả 4 câu này đồng nghĩa tư duy ngữ pháp Bậc 4–6 của bạn đã cực kỳ chắc chắn!"
      },
      {
        "id": "l075-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ liên kết lập luận 'XÉT CHO CÙNG / DÙ SAO THÌ...' cực phổ biến trong văn nói – viết Bậc 6:",
        "promptZh": "别对他要求太严格了，他___才刚来中国一个月，很多习惯还不适应。",
        "promptPinyin": "xét cho cùng vẫn là...",
        "audioText": "毕竟 (bìjìng — dù sao đi nữa / xét cho cùng, dùng nêu lý do thông cảm thuyết phục)",
        "options": [
          {
            "id": "A",
            "text": "毕竟 (bìjìng — dù sao đi nữa / xét cho cùng, dùng nêu lý do thông cảm thuyết phục)",
            "pinyin": "毕竟",
            "note": "Cực chuẩn Band 6!"
          },
          {
            "id": "B",
            "text": "大约",
            "pinyin": "ước lượng số",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "否则",
            "pinyin": "nếu không thì",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "流利",
            "pinyin": "lưu loát",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt câu thử với 毕竟: '他毕竟还是个孩子，不要太责怪他了' (Dù sao thằng bé vẫn chỉ là đứa trẻ, đừng trách mắng nó nặng lời quá)!"
      },
      {
        "id": "l075-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '只要方法对，即使基础有点儿弱，___一定能克服困难！', chữ nối chính xác ở vế cuối là gì?",
        "promptZh": "Lồng ghép nhiều câu phức",
        "promptPinyin": "yě (cần đón theo 即使)",
        "audioText": "也 (với 即使 gần kề nhất phải đón bằng 也 ở vế kết quả chính!)",
        "options": [
          {
            "id": "A",
            "text": "也 (với 即使 gần kề nhất phải đón bằng 也 ở vế kết quả chính!)",
            "pinyin": "也",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "所以",
            "pinyin": "cặp của 因为",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "但是",
            "pinyin": "cặp của 虽然",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "或者",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi một câu dài chứa nhiều liên từ lồng nhau (只要…, 即使…, 也…), luôn nhìn vào liên từ sát mệnh đề chính nhất để chọn phó từ nối tương ứng!"
      },
      {
        "id": "l075-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng ôn vận dụng 把 + 只要 + Bổ ngữ kết quả + 否则:",
        "promptVi": "Bất kể ra sao cũng phải bảo vệ tốt thông tin cá nhân, nếu không dễ gặp phiền phức.",
        "promptZh": "无论如何都要把个人信息保护好，否则容易遇到麻烦。",
        "promptPinyin": "Wúlùn rúhé dōu yào bǎ gèrén xìnxī bǎohù hǎo, fǒuzé róngyì yùdào máfan.",
        "audioText": "无论如何都要把个人信息保护好，否则容易遇到麻烦。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "无论如何",
            "pinyin": "Wúlùn rúhé"
          },
          {
            "id": "c1",
            "zh": "都要把个人信息保护好，",
            "pinyin": "dōu yào bǎ gèrén xìnxī bǎohù hǎo,"
          },
          {
            "id": "c2",
            "zh": "否则",
            "pinyin": "fǒuzé"
          },
          {
            "id": "c3",
            "zh": "容易遇到麻烦。",
            "pinyin": "róngyì yùdào máfan."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "容易遇到麻烦。",
            "pinyin": "róngyì yùdào máfan."
          },
          {
            "id": "c1",
            "zh": "都要把个人信息保护好，",
            "pinyin": "dōu yào bǎ gèrén xìnxī bǎohù hǎo,"
          },
          {
            "id": "c2",
            "zh": "否则",
            "pinyin": "fǒuzé"
          },
          {
            "id": "c0",
            "zh": "无论如何",
            "pinyin": "Wúlùn rúhé"
          }
        ],
        "explanation": "Câu cực thực tế thời đại 3.0 kết hợp bảo mật thông tin mạng (个人信息) + 把 + 否则!"
      },
      {
        "id": "l075-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi vất vả tìm suốt mấy ngày mới rốt cuộc tìm thấy cuốn sách cổ quý giá này', chọn câu mang sắc thái 'rốt cuộc nhẹ nhõm':",
        "promptZh": "Sử dụng 总算 / 终于",
        "promptPinyin": "zǒngsuàn zhǎodào le",
        "audioText": "我辛苦找了好几天，总算把这本珍贵的旧书找到了！",
        "options": [
          {
            "id": "A",
            "text": "我辛苦找了好几天，总算把这本珍贵的旧书找到了！",
            "pinyin": "zǒngsuàn bǎ...zhǎodào le",
            "note": "Tuyệt vời (总算 + 把 + 找到了)!"
          },
          {
            "id": "B",
            "text": "我大约找了书旧的。",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "差点儿书找到我了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "原来我不要找了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Xuất sắc! 75 bài đã hoàn tất — chào mừng bước vào **25 BÀI ĐỈNH CAO HSK 3.0 (BẬC 7–9)** với Thành ngữ, Tu từ, Công nghệ AI & Dịch thuật Báo chí!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-076",
    "lessonNumber": 76,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thành ngữ & Tu từ học",
    "title": "Bài 76: Thành Ngữ Kiên Trì & Tinh Thần Cải Tiến (半途而废 • 坚持不懈 • 水滴石穿 • 精益求精)",
    "subtitle": "Tinh hoa thành ngữ 4 chữ Bậc 7 biểu đạt ý chí vươn tới đỉnh cao",
    "grammarFormula": "半途而废 (bỏ dở nửa chừng) ↔ 坚持不懈 (kiên trì không mệt mỏi)  •  水滴石穿 (nước chảy đá mòn)  •  精益求精 (tốt rồi còn muốn tốt hơn nữa)",
    "keyTakeaway": "LƯU Ý VỊ TRÍ ĐẶT THÀNH NGỮ TRONG CÂU: Hầu hết thành ngữ 4 chữ có thể làm vị ngữ trực tiếp ('我们不能半途而废') hoặc gắn 地 trước động từ ('精益求精地打磨产品')!",
    "focusWords": [
      {
        "zh": "半途而废",
        "pinyin": "bàntú'érfèi",
        "hanViet": "BÁN ĐỒ NHI PHẾ",
        "meaning": "bỏ cuộc nửa chừng"
      },
      {
        "zh": "坚持不懈",
        "pinyin": "jiānchí búxiè",
        "hanViet": "KIÊN TRÌ BẤT GIẢI",
        "meaning": "kiên trì bền bỉ không ngơi nghỉ"
      },
      {
        "zh": "水滴石穿",
        "pinyin": "shuǐdī shíchuān",
        "hanViet": "THỦY ĐÍCH THẠCH XUYÊN",
        "meaning": "nước chảy đá mòn (kiên trì lâu ngày tất thành công)"
      },
      {
        "zh": "精益求精",
        "pinyin": "jīng yì qiú jīng",
        "hanViet": "TINH ÍCH CẦU TINH",
        "meaning": "tốt rồi lại càng cầu toàn xuất sắc hơn nữa"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "做学问讲究水滴石穿、坚持不懈，千万不能因为一时的困难就半途而废！",
        "pinyin": "Zuò xuéwèn jiǎngjiu shuǐdī shíchuān, jiānchí búxiè, qiānwàn bù néng yīnwèi yìshí de kùnnan jiù bàntú'érfèi!",
        "vi": "Làm nghiên cứu học thuật coi trọng tinh thần nước chảy đá mòn và bền bỉ không ngừng, tuyệt đối không được vì khó khăn nhất thời mà bỏ dở nửa chừng!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是的！这家老字号茶馆正是靠着对品质精益求精的态度，才赢得了百年口碑。",
        "pinyin": "Shì de! Zhè jiā lǎozìhào cháguǎn zhèng shì kàozhe duì pǐnzhì jīng yì qiú jīng de tàidù, cái yíngdé le bǎinián kǒubēi.",
        "vi": "Đúng vậy! Quán trà lâu đời này chính là nhờ thái độ luôn cầu tiến trau chuốt chất lượng mà giành được danh tiếng trăm năm."
      }
    ],
    "exercises": [
      {
        "id": "l076-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định nghĩa chuẩn nhất của thành ngữ '精益求精':",
        "promptZh": "对作品精益求精",
        "promptPinyin": "duì zuòpǐn jīng yì qiú jīng",
        "audioText": "对作品精益求精",
        "options": [
          {
            "id": "A",
            "text": "Đã làm tinh xảo/tốt đẹp rồi vẫn không ngừng trau chuốt cho HOÀN HẢO HƠN NỮA!",
            "pinyin": "tốt rồi càng cầu toàn tinh tế hơn",
            "note": "Chuẩn Band 7!"
          },
          {
            "id": "B",
            "text": "Lười biếng làm cho xong chuyện",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Bỏ cuộc nửa đường",
            "pinyin": "半途而废",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Mua bán có lãi nhiều",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong thành ngữ này chữ 益 (yì) là âm cổ mang nghĩa 'càng thêm': Tinh xảo (精) + Càng thêm (益) + Theo đuổi (求) + Tinh xảo (精)!"
      },
      {
        "id": "l076-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ phù hợp nhất vào câu khuyên nhủ: '学外语每天背十个生词看似很少，但___，一年下来也能掌握三千多个词！'",
        "promptZh": "Tích tiểu thành đại, bền bỉ lâu dài",
        "promptPinyin": "shuǐdī shíchuān",
        "audioText": "水滴石穿 (hoặc 坚持不懈 — nhấn sự tích lũy nhỏ mỗi ngày tạo kỳ tích!)",
        "options": [
          {
            "id": "A",
            "text": "水滴石穿 (hoặc 坚持不懈 — nhấn sự tích lũy nhỏ mỗi ngày tạo kỳ tích!)",
            "pinyin": "水滴石穿",
            "note": "Hoàn hảo về ngữ nghĩa lẫn nhịp văn!"
          },
          {
            "id": "B",
            "text": "半途而废",
            "pinyin": "ngược hoàn toàn",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "画蛇添足",
            "pinyin": "vẽ rắn thêm chân",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不可思议",
            "pinyin": "khó tin",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 看似 (thoạt nhìn có vẻ) + 但 (nhưng) là cấu trúc lập luận Bậc 7 rất đẹp dẫn ra 水滴石穿!"
      },
      {
        "id": "l076-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu muốn phủ định khuyên đừng từ bỏ giữa đường, dùng phó từ phủ định nào TRƯỚC 半途而废 chuẩn nhất?",
        "promptZh": "Phủ định khuyên can trong văn viết",
        "promptPinyin": "qiānwàn bié / bù néng bàntú'érfèi",
        "audioText": "千万不能半途而废 / 切勿半途而废",
        "options": [
          {
            "id": "A",
            "text": "千万不能半途而废 / 切勿半途而废",
            "pinyin": "千万不能 / 切勿 / 不要",
            "note": "Chuẩn văn phong Bậc 7!"
          },
          {
            "id": "B",
            "text": "没有半途而废过",
            "pinyin": "chưa từng bỏ dở — dùng kể quá khứ chứ không phải lời khuyên",
            "note": "Khác ngữ dụng"
          },
          {
            "id": "C",
            "text": "不很半途而废",
            "pinyin": "cấm thêm 很 trước thành ngữ 4 chữ hành động!",
            "note": "Sai ngữ pháp!"
          },
          {
            "id": "D",
            "text": "很半途而废了",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "MẸO CHỌN TỪ HSK 7–9: Thành ngữ diễn tả hành động có chủ ý (半途而废, 画蛇添足, 坚持不懈) KHÔNG ghép trực tiếp với phó từ mức độ *很/太/非常!"
      },
      {
        "id": "l076-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nghị luận Band 7 sử dụng 坚持不懈 và 取得成功:",
        "promptVi": "Chỉ có kiên trì bền bỉ không ngừng nghỉ mới có thể thực sự gặt hái thành công.",
        "promptZh": "只有坚持不懈地努力，才能最终取得成功。",
        "promptPinyin": "Zhǐyǒu jiānchí búxiè de nǔlì, cái néng zuìzhōng qǔdé chénggōng.",
        "audioText": "只有坚持不懈地努力，才能最终取得成功。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只有",
            "pinyin": "Zhǐyǒu"
          },
          {
            "id": "c1",
            "zh": "坚持不懈地努力，",
            "pinyin": "jiānchí búxiè de nǔlì,"
          },
          {
            "id": "c2",
            "zh": "才能最终",
            "pinyin": "cái néng zuìzhōng"
          },
          {
            "id": "c3",
            "zh": "取得成功。",
            "pinyin": "qǔdé chénggōng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "只有",
            "pinyin": "Zhǐyǒu"
          },
          {
            "id": "c2",
            "zh": "才能最终",
            "pinyin": "cái néng zuìzhōng"
          },
          {
            "id": "c3",
            "zh": "取得成功。",
            "pinyin": "qǔdé chénggōng."
          },
          {
            "id": "c1",
            "zh": "坚持不懈地努力，",
            "pinyin": "jiānchí búxiè de nǔlì,"
          }
        ],
        "explanation": "Chữ 地 đặt sau thành ngữ 坚持不懈 biến cả cụm thành trạng ngữ bổ nghĩa mạnh cho động từ 努力!"
      },
      {
        "id": "l076-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Bỏ dở giữa chừng thật đáng tiếc biết bao, cố thêm chút nữa thôi là thành công rồi!', chọn câu chuẩn nhất:",
        "promptZh": "Khuyên cố gắng phút cuối",
        "promptPinyin": "bàntú'érfèi tài kěxī le",
        "audioText": "眼看就要成功了，现在半途而废实在太可惜了！",
        "options": [
          {
            "id": "A",
            "text": "眼看就要成功了，现在半途而废实在太可惜了！",
            "pinyin": "眼看就要...，现在半途而废太可惜了！",
            "note": "Cụm '眼看就要...' (nhìn thấy ngay trước mắt sắp...) kết hợp 半途而废 chuẩn như người bản địa!"
          },
          {
            "id": "B",
            "text": "眼睛看成功废了半。",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "因为半途而废所以精益求精。",
            "pinyin": "sai logic",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "很水滴石穿半途。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đưa cụm '眼看就要……了' vào giao tiếp Bậc 7–9 khiến câu văn sinh động hơn hẳn!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-077",
    "lessonNumber": 77,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thành ngữ & Tu từ học",
    "title": "Bài 77: Thành Ngữ Tư Duy & Chuẩn Mực (实事求是 • 一丝不苟 • 画蛇添足 • 自相矛盾)",
    "subtitle": "Tranh luận sắc bén bằng những điển tích kinh điển trong văn hóa Trung Hoa",
    "grammarFormula": "实事求是 (thực tế cầu thị) • 一丝不苟 (tỉ mỉ không chút cẩu thả) • 画蛇添足 (vẽ rắn thêm chân - làm thừa hỏng việc) • 自相矛盾 (tiền hậu bất nhất - tự mâu thuẫn)",
    "keyTakeaway": "Cả 画蛇添足 và 自相矛盾 đều bắt nguồn từ ngụ ngôn Chiến Quốc / Hàn Phi Tử — hiểu tích truyện giúp dùng cực chính xác!",
    "focusWords": [
      {
        "zh": "画蛇添足",
        "pinyin": "huàshé tiānzú",
        "hanViet": "HỌA XÀ THIÊM TÚC",
        "meaning": "vẽ rắn thêm chân (làm việc thừa thãi phản tác dụng)"
      },
      {
        "zh": "自相矛盾",
        "pinyin": "zìxiāng máodùn",
        "hanViet": "TỰ TƯƠNG MÂU THUẪN",
        "meaning": "tự nói trước đá sau, mâu thuẫn chính mình"
      },
      {
        "zh": "一丝不苟",
        "pinyin": "yìsī bùgǒu",
        "hanViet": "NHẤT TY BẤT CẨU",
        "meaning": "tỉ mỉ đến từng sợi tơ không chút qua loa"
      },
      {
        "zh": "实事求是",
        "pinyin": "shíshì qiúshì",
        "hanViet": "THỰC SỰ CẦU THỊ",
        "meaning": "tôn trọng sự thật khách quan, làm việc thực chất"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这篇文章的结尾已经很自然了，再加一大段解释反而显得画蛇添足！",
        "pinyin": "Zhè piān wénzhāng de jiéwěi yǐjīng hěn zìrán le, zài jiā yí dà duàn jiěshì fǎn'ér xiǎnde huàshé tiānzú!",
        "vi": "Phần kết của bài viết này đã rất tự nhiên rồi, thêm một đoạn giải thích dài nữa ngược lại thành ra vẽ rắn thêm chân mất!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "做科研必须实事求是、一丝不苟，数据报告绝对不能前后自相矛盾！",
        "pinyin": "Zuò kēyán bìxū shíshì qiúshì, yìsī bùgǒu, shùjù bàogào juéduì bù néng qiánhòu zìxiāng máodùn!",
        "vi": "Làm nghiên cứu khoa học bắt buộc phải thực tế và tỉ mỉ đến từng chi tiết, báo cáo số liệu tuyệt đối không được trước sau tự mâu thuẫn!"
      }
    ],
    "exercises": [
      {
        "id": "l077-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận biết nguồn gốc chữ '矛盾 (mâu thuẫn)' trong thành ngữ 自相矛盾:",
        "promptZh": "自相矛盾",
        "promptPinyin": "zìxiāng máodùn",
        "audioText": "自相矛盾",
        "options": [
          {
            "id": "A",
            "text": "Mâu (cái giáo đâm thủng mọi thứ) và Thuẫn (cái khiên đỡ được mọi thứ) của cùng một người bán khoe khoang!",
            "pinyin": "Giáo đâm vs Khiên đỡ",
            "note": "Điển tích Hàn Phi Tử cực hay!"
          },
          {
            "id": "B",
            "text": "Mèo và chuột",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Rắn và chân",
            "pinyin": "画蛇添足",
            "note": "Đó là bài tích Vẽ Rắn"
          },
          {
            "id": "D",
            "text": "Nước và lửa",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ tiếng Việt 'mâu thuẫn' bắt nguồn trực tiếp từ chữ 矛盾 (Cây giáo và Cái khiên) trong tích truyện kinh điển này đấy!"
      },
      {
        "id": "l077-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ chính xác phê bình kiểu thiết kế rườm rà thừa chi tiết làm hỏng vẻ tinh gọn:",
        "promptZh": "这套界面本来非常清爽，再放满闪烁图标就是___了。",
        "promptPinyin": "thêm thứ thừa làm xấu đi",
        "audioText": "画蛇添足 (vẽ rắn thêm chân)",
        "options": [
          {
            "id": "A",
            "text": "画蛇添足 (vẽ rắn thêm chân)",
            "pinyin": "画蛇添足",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "精益求精 (mang nghĩa tốt: trau chuốt tuyệt mỹ hơn)",
            "pinyin": "sai nghĩa tích cực",
            "note": "Đừng nhầm làm thừa gây xấu với trau chuốt hay hơn!"
          },
          {
            "id": "C",
            "text": "一丝不苟",
            "pinyin": "cẩn thận tỉ mỉ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "实事求是",
            "pinyin": "chân thực",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong UI/UX hay văn chương: Cái gì thêm vào làm ĐẸP HƠN là 锦上添花 (dệt hoa trên gấm); cái gì thêm vào làm RỐI/HỎNG là 画蛇添足!"
      },
      {
        "id": "l077-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Để khen một kỹ sư phần mềm / bác sĩ phẫu thuật 'làm việc vô cùng cẩn trọng từng milimet không hề qua loa', thành ngữ nào ĐẮT NHẤT?",
        "promptZh": "Tỉ mỉ tuyệt đối",
        "promptPinyin": "yìsī bùgǒu",
        "audioText": "一丝不苟 (đến một sợi tơ cũng không cẩu thả)",
        "options": [
          {
            "id": "A",
            "text": "一丝不苟 (đến một sợi tơ cũng không cẩu thả)",
            "pinyin": "一丝不苟",
            "note": "Chuẩn mực Band 7–8!"
          },
          {
            "id": "B",
            "text": "半途而废",
            "pinyin": "bỏ dở",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "自相矛盾",
            "pinyin": "mâu thuẫn",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "粗心大意",
            "pinyin": "bất cẩn qua loa — trái nghĩa!",
            "note": "Trái nghĩa"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ trái nghĩa trực tiếp với 一丝不苟 là 粗心大意 (cẩu thả bất cẩn) hoặc 马马虎虎 (tàm tạm qua loa)!"
      },
      {
        "id": "l077-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu bình luận chỉ ra lỗ hổng logic:",
        "promptVi": "Lời nói trước và sau của anh ta rõ ràng tự mâu thuẫn với nhau, khiến người ta khó tin.",
        "promptZh": "他前后的话明显自相矛盾，令人难以相信。",
        "promptPinyin": "Tā qiánhòu de huà míngxiǎn zìxiāng máodùn, lìng rén nányǐ xiāngxìn.",
        "audioText": "他前后的话明显自相矛盾，令人难以相信。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "他前后的话",
            "pinyin": "Tā qiánhòu de huà"
          },
          {
            "id": "c1",
            "zh": "明显自相矛盾，",
            "pinyin": "míngxiǎn zìxiāng máodùn,"
          },
          {
            "id": "c2",
            "zh": "令人",
            "pinyin": "lìng rén"
          },
          {
            "id": "c3",
            "zh": "难以相信。",
            "pinyin": "nányǐ xiāngxìn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c3",
            "zh": "难以相信。",
            "pinyin": "nányǐ xiāngxìn."
          },
          {
            "id": "c0",
            "zh": "他前后的话",
            "pinyin": "Tā qiánhòu de huà"
          },
          {
            "id": "c1",
            "zh": "明显自相矛盾，",
            "pinyin": "míngxiǎn zìxiāng máodùn,"
          },
          {
            "id": "c2",
            "zh": "令人",
            "pinyin": "lìng rén"
          }
        ],
        "explanation": "Cấu trúc '令人 + 难以 + Động từ' (khiến người ta khó lòng mà...) giúp nâng tầm câu văn rõ rệt!"
      },
      {
        "id": "l077-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Báo cáo đánh giá cần dựa trên tinh thần thực tế cầu thị, không được thổi phồng thành tích', chọn câu chuẩn nhất:",
        "promptZh": "Phẩm chất trung thực khoa học",
        "promptPinyin": "shíshì qiúshì",
        "audioText": "评估报告要秉持实事求是的原则，绝不能夸大成绩。",
        "options": [
          {
            "id": "A",
            "text": "评估报告要秉持实事求是的原则，绝不能夸大成绩。",
            "pinyin": "实事求是 + 绝不能夸大",
            "note": "Chính xác chuyên nghiệp 100%!"
          },
          {
            "id": "B",
            "text": "评估画蛇添足很好。",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "一丝不苟地自相矛盾。",
            "pinyin": "sai logic",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "我们不要实事求是的。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Động từ trang trọng Bậc 8 đi cùng nguyên tắc: 秉持……原则 (giữ vững nguyên tắc...), 夸大 (thổi phồng/phóng đại)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-078",
    "lessonNumber": 78,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thành ngữ & Tu từ học",
    "title": "Bài 78: Thành Ngữ Thiên Nhiên & Cảm Hứng (山清水秀 • 心旷神怡 • 迫不及待 • 兴高采烈)",
    "subtitle": "Miêu tả cảnh sắc non nước hữu tình & tâm trạng háo hức cực kỳ sinh động",
    "grammarFormula": "山清水秀 (non xanh nước biếc) • 心旷神怡 (tâm hồn thư thái sảng khoái) • 迫不及待 (háo hức nóng lòng không chờ nổi) • 兴高采烈 (phấn khởi tưng bừng)",
    "keyTakeaway": "CẤU TRÚC VỚI 迫不及待: Luôn đi kèm chữ 地 trước động từ hành động! Ví dụ: 孩子们迫不及待地打开了新年礼物! (CẤM dùng 迫不及待 làm tính từ kiểu *他很迫不及待 ở cuối câu!)",
    "focusWords": [
      {
        "zh": "山清水秀",
        "pinyin": "shānqīng shuǐxiù",
        "hanViet": "SƠN THANH THỦY TÚ",
        "meaning": "núi biếc sông xanh, phong cảnh hữu tình"
      },
      {
        "zh": "心旷神怡",
        "pinyin": "xīnkuàng shényí",
        "hanViet": "TÂM KHOÁNG THẦN DI",
        "meaning": "lòng rộng thênh thang, tinh thần thư thái dễ chịu"
      },
      {
        "zh": "迫不及待",
        "pinyin": "pò bù jí dài",
        "hanViet": "BÁCH BẤT CẬP ĐÃI",
        "meaning": "nóng lòng nôn nóng không thể chờ thêm"
      },
      {
        "zh": "兴高采烈",
        "pinyin": "xīnggāo cǎiliè",
        "hanViet": "HƯNG CAO THÁI LIỆT",
        "meaning": "vui mừng hớn hở, tưng bừng hào hứng"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "这里的乡村山清水秀、空气清新，站在山顶令人感到心旷神怡！",
        "pinyin": "Zhèlǐ de xiāngcūn shānqīng shuǐxiù, kōngqì qīngxīn, zhàn zài shāndǐng lìng rén gǎndào xīnkuàng shényí!",
        "vi": "Vùng quê ở đây non xanh nước biếc, không khí trong lành, đứng trên đỉnh núi khiến lòng người thư thái sảng khoái biết bao!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "放假一到，孩子们就兴高采烈、迫不及待地收拾书包准备回老家看爷爷奶奶啦！",
        "pinyin": "Fàngjià yí dào, háizimen jiù xīnggāo cǎiliè, pòbùjídài de shōushí shūbāo zhǔnbèi huí lǎojiā kàn yéye nǎinai la!",
        "vi": "Kỳ nghỉ vừa tới là bọn trẻ hớn hở phấn khởi, nóng lòng chẳng đợi nổi nữa vội xếp cặp chuẩn bị về quê thăm ông bà ngay!"
      }
    ],
    "exercises": [
      {
        "id": "l078-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe âm đọc thành ngữ '兴高采烈' — chú ý thanh điệu của chữ '兴' ở đây đọc Thanh 1 hay Thanh 4?",
        "promptZh": "兴高采烈",
        "promptPinyin": "xìnggāo cǎiliè",
        "audioText": "兴高采烈",
        "options": [
          {
            "id": "A",
            "text": "Đọc THANH 4: xìnggāo cǎiliè (nghĩa là 'hứng thú lên cao', giống 高兴 gāoxìng!)",
            "pinyin": "xìng (Thanh 4)",
            "note": "Cẩn thận đọc nhầm sang xīng (hưng thịnh)!"
          },
          {
            "id": "B",
            "text": "Đọc Thanh 1 xīng",
            "pinyin": "là nghĩa 'hưng khởi/phát triển'",
            "note": "Sai thanh trong từ này!"
          },
          {
            "id": "C",
            "text": "Đọc Thanh 3 xǐng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đọc thanh nhẹ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ đa âm 兴: '兴奋 (xīngfèn - hưng phấn)', '新兴' đọc THANH 1 (xīng); nhưng '高兴 (gāoxìng)', '兴趣 (xìngqù)', '兴高采烈 (xìnggāo cǎiliè)' phải đọc THANH 4 (xìng)!"
      },
      {
        "id": "l078-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn vị trí dùng ĐÚNG của thành ngữ '迫不及待' (nóng lòng không đợi nổi):",
        "promptZh": "一收到心仪大学的录取通知书，他___打电话向爸妈报喜！",
        "promptPinyin": "nóng lòng làm gì ngay",
        "audioText": "迫不及待地 (làm trạng ngữ kẹp chữ 地 trước động từ 打电话!)",
        "options": [
          {
            "id": "A",
            "text": "迫不及待地 (làm trạng ngữ kẹp chữ 地 trước động từ 打电话!)",
            "pinyin": "迫不及待地 + V",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "很迫不及待的",
            "pinyin": "dùng sai với 很 và đặt sau danh từ",
            "note": "SAI!"
          },
          {
            "id": "C",
            "text": "迫不及待了。",
            "pinyin": "để lửng cuối câu không có hành động theo sau",
            "note": "Kém tự nhiên! Phải nêu hành động nóng lòng làm gì"
          },
          {
            "id": "D",
            "text": "把迫不及待打",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Tương tự, 兴高采烈地 + Động từ (兴高采烈地跳了起来 = vui sướng nhảy cẫng lên) dùng cực kỳ tự nhiên!"
      },
      {
        "id": "l078-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu mô tả phong cảnh thiên nhiên đẹp như tranh vẽ ('núi xanh nước biếc'), chọn cặp từ hợp nhất:",
        "promptZh": "Non xanh nước biếc",
        "promptPinyin": "shānqīng shuǐxiù",
        "audioText": "山清水秀 (hoặc 风景如画)",
        "options": [
          {
            "id": "A",
            "text": "山清水秀 (hoặc 风景如画)",
            "pinyin": "山清水秀",
            "note": "Chuẩn xác tuyệt đối!"
          },
          {
            "id": "B",
            "text": "画蛇添足",
            "pinyin": "làm thừa hỏng",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "心旷神怡",
            "pinyin": "chỉ TÂM TRẠNG người ngắm cảnh thấy khoan khoái, KHÔNG phải tên phong cảnh!",
            "note": "Khác chủ thể: Cảnh 秀 → Người 怡!"
          },
          {
            "id": "D",
            "text": "人山人海",
            "pinyin": "đông nghịt người chen chúc",
            "note": "Sai ý thiên nhiên đẹp"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt 2 thành ngữ đi hay cặp với nhau: Cảnh đẹp dùng 山清水秀, lòng người thưởng ngoạn dùng 心旷神怡!"
      },
      {
        "id": "l078-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu diễn tả cảnh thiên nhiên gắn với tâm trạng:",
        "promptVi": "Dạo bước trong công viên non xanh nước biếc khiến mọi người cảm thấy tinh thần thư thái.",
        "promptZh": "在山清水秀的公园里散步，令人感到心旷神怡。",
        "promptPinyin": "Zài shānqīng shuǐxiù de gōngyuán lǐ sànbù, lìng rén xīnkuàng shényí.",
        "audioText": "在山清水秀的公园里散步，令人感到心旷神怡。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "在山清水秀的公园里",
            "pinyin": "Zài shānqīng shuǐxiù de gōngyuán lǐ"
          },
          {
            "id": "c1",
            "zh": "散步，",
            "pinyin": "sànbù,"
          },
          {
            "id": "c2",
            "zh": "令人感到",
            "pinyin": "lìng rén gǎndào"
          },
          {
            "id": "c3",
            "zh": "心旷神怡。",
            "pinyin": "xīnkuàng shényí."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "令人感到",
            "pinyin": "lìng rén gǎndào"
          },
          {
            "id": "c0",
            "zh": "在山清水秀的公园里",
            "pinyin": "Zài shānqīng shuǐxiù de gōngyuán lǐ"
          },
          {
            "id": "c3",
            "zh": "心旷神怡。",
            "pinyin": "xīnkuàng shényí."
          },
          {
            "id": "c1",
            "zh": "散步，",
            "pinyin": "sànbù,"
          }
        ],
        "explanation": "Tạo định ngữ bằng 山清水秀的 + Danh từ cảnh vật là mẹo viết tả cảnh ghi điểm 10!"
      },
      {
        "id": "l078-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Món quà vừa giao tới cổng là chú cún con phấn khởi vẫy đuôi ngay', thành ngữ nào mô tả trạng thái phấn chấn chuẩn nhất?",
        "promptZh": "Trạng thái hào hứng",
        "promptPinyin": "xìnggāo cǎiliè / pòbùjídài",
        "audioText": "快递一到门口，弟弟就兴高采烈、迫不及待地拆开了包裹！",
        "options": [
          {
            "id": "A",
            "text": "快递一到门口，弟弟就兴高采烈、迫不及待地拆开了包裹！",
            "pinyin": "兴高采烈 + 迫不及待地 + V",
            "note": "Sống động từng chữ!"
          },
          {
            "id": "B",
            "text": "弟弟半途而废地拆包。",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "包裹心旷神怡打开了。",
            "pinyin": "ngược chủ thể người/vật",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "弟弟一丝不苟地高兴。",
            "pinyin": "gượng ép sai ngữ cảnh",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ đừng viết thừa 迫不及待 với động từ tâm lý — nó luôn đòi động tác thực hiện ngay lập tức phía sau!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-079",
    "lessonNumber": 79,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thành ngữ & Tu từ học",
    "title": "Bài 79: Thành Ngữ Đạo Lý & Ứng Xử (雪中送炭 • 锦上添花 • 礼尚往来 • 见义勇为)",
    "subtitle": "Văn hóa đối nhân xử thế Á Đông chuẩn HSK 3.0 Cao cấp",
    "grammarFormula": "雪中送炭 (giúp đúng lúc nguy khốn — giữa trời tuyết đem than tới) ↔ 锦上添花 (đẹp càng thêm đẹp — dệt hoa trên gấm)  •  礼尚往来 (có đi có lại mới toại lòng nhau)",
    "keyTakeaway": "Từ viết luận giá trị nhân văn cực cao: 雪中送炭贵过锦上添花 (Sự giúp đỡ lúc hoạn nạn quý giá hơn gấp bội lời chúc tụng lúc huy hoàng)!",
    "focusWords": [
      {
        "zh": "雪中送炭",
        "pinyin": "xuězhōng sòngtàn",
        "hanViet": "TUYẾT TRUNG TỐNG THÁN",
        "meaning": "đem than sưởi ấm giữa tuyết rơi (giúp đúng lúc ngặt nghèo)"
      },
      {
        "zh": "锦上添花",
        "pinyin": "jǐnshàng tiānhuā",
        "hanViet": "CẨM THƯỢNG THIÊM HOA",
        "meaning": "dệt hoa trên nền gấm (tốt càng thêm tốt)"
      },
      {
        "zh": "礼尚往来",
        "pinyin": "lǐshàng wǎnglái",
        "hanViet": "LỄ THƯỢNG VÃNG LAI",
        "meaning": "có đi có lại (tôn trọng lễ nghĩa hai chiều)"
      },
      {
        "zh": "见义勇为",
        "pinyin": "jiànyì yǒngwéi",
        "hanViet": "KIẾN NGHĨA DŨNG VI",
        "meaning": "thấy việc nghĩa dũng cảm ra tay cứu giúp"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "在我最缺资金差点撑不下去的时候，老同学借钱给我，真是雪中送炭啊！",
        "pinyin": "Zài wǒ zuì quē zījīn chàdiǎn chēng bú xiàqù de shíhou, lǎo tóngxué jièqián gěi wǒ, zhēn shì xuězhōng sòngtàn a!",
        "vi": "Lúc tôi thiếu vốn nhất suýt không trụ nổi, bạn học cũ đã cho tôi vay tiền, đúng thật là giúp lúc ngặt nghèo quý như vàng!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "朋友之间讲究礼尚往来，今天你帮了我，下次有需要我也一定会全力支持！",
        "pinyin": "Péngyou zhījiān jiǎngjiu lǐshàng wǎnglái, jīntiān nǐ bāng le wǒ, xià cì yǒu xūyào wǒ yě yídìng huì quánlì zhīchí!",
        "vi": "Giữa bạn bè coi trọng tình nghĩa có đi có lại, hôm nay bạn giúp mình, lần sau có việc cần mình nhất định cũng hỗ trợ hết mình!"
      }
    ],
    "exercises": [
      {
        "id": "l079-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định nghĩa đối lập giữa 雪中送炭 và 锦上添花:",
        "promptZh": "雪中送炭 vs 锦上添花",
        "promptPinyin": "hoạn nạn vs huy hoàng",
        "audioText": "雪中送炭 vs 锦上添花",
        "options": [
          {
            "id": "A",
            "text": "雪中送炭 = Cứu giúp lúc gian nan khốn khó; 锦上添花 = Tô điểm làm tốt đẹp thêm khi vốn đã sẵn tốt!",
            "pinyin": "giúp lúc khó vs tôn thêm lúc đẹp",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "Hai thành ngữ chê trách người khác",
            "pinyin": "sai",
            "note": "Cả hai đều là nghĩa tốt! Chỉ mức độ trân quý khác nhau"
          },
          {
            "id": "C",
            "text": "Chỉ nói về mùa đông và hoa",
            "pinyin": "sai nghĩa bóng",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là vẽ rắn thêm chân",
            "pinyin": "là 画蛇添足 (xấu)",
            "note": "CẨN THẬN NHẦM 锦上添花 (TỐT) với 画蛇添足 (XẤU)!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt 2 thành ngữ dễ nhầm: 锦上添花 là việc TỐT (thêm vào cho càng rực rỡ); còn 画蛇添足 là việc XẤU (thêm thừa làm hỏng)!"
      },
      {
        "id": "l079-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ chính xác khen ngợi một người qua đường lao ra cứu em bé bị rơi xuống hồ nước:",
        "promptZh": "Sự dũng cảm quên mình vì việc nghĩa",
        "promptPinyin": "jiànyì yǒngwéi",
        "audioText": "见义勇为 (thấy chuyện nghĩa hiệp dũng cảm ra tay cứu giúp)",
        "options": [
          {
            "id": "A",
            "text": "见义勇为 (thấy chuyện nghĩa hiệp dũng cảm ra tay cứu giúp)",
            "pinyin": "见义勇为",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "礼尚往来",
            "pinyin": "trao đổi quà qua lại",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "半途而废",
            "pinyin": "bỏ dở",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "画蛇添足",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chính phủ/báo chí Trung Quốc luôn dùng '见义勇为的好市民' để tuyên dương người tốt việc tốt cứu người!"
      },
      {
        "id": "l079-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Bạn mời tôi ăn cơm rồi, hôm nay để tôi mời lại cà phê — người Trung Quốc thường cười nói câu 4 chữ nào để đáp lại lịch sự?",
        "promptZh": "Đáp lễ thân tình lịch sự",
        "promptPinyin": "lǐshàng wǎnglái",
        "audioText": "礼尚往来嘛，今天这顿一定我来请！(Có đi có lại mới toại lòng nhau chứ!)",
        "options": [
          {
            "id": "A",
            "text": "礼尚往来嘛，今天这顿一定我来请！(Có đi có lại mới toại lòng nhau chứ!)",
            "pinyin": "礼尚往来",
            "note": "Rất khéo và tinh tế văn hóa!"
          },
          {
            "id": "B",
            "text": "自相矛盾",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "雪中送炭",
            "pinyin": "không hợp tình huống mời cà phê nhẹ nhàng",
            "note": "Hơi nặng"
          },
          {
            "id": "D",
            "text": "精益求精",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thay vì cãi nhau tranh trả tiền ngượng ngùng, mỉm cười nói '礼尚往来嘛' giúp hai bên đều vui vẻ giữ thể diện!"
      },
      {
        "id": "l079-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu châm ngôn sâu sắc về tình bạn thật sự:",
        "promptVi": "Giúp đỡ lúc hoạn nạn quý giá hơn gấp nhiều lần so với tô hồng lúc vinh hoa.",
        "promptZh": "朋友之间的雪中送炭比锦上添花更加珍贵。",
        "promptPinyin": "Xuězhōng sòngtàn bǐ jǐnshàng tiānhuā gèng zhēnguì.",
        "audioText": "朋友之间的雪中送炭比锦上添花更加珍贵。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "朋友之间的",
            "pinyin": "Péngyou zhījiān de"
          },
          {
            "id": "c1",
            "zh": "雪中送炭",
            "pinyin": "xuězhōng sòngtàn"
          },
          {
            "id": "c2",
            "zh": "比锦上添花",
            "pinyin": "bǐ jǐnshàng tiānhuā"
          },
          {
            "id": "c3",
            "zh": "更加珍贵。",
            "pinyin": "gèngjiā zhēnguì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "雪中送炭",
            "pinyin": "xuězhōng sòngtàn"
          },
          {
            "id": "c2",
            "zh": "比锦上添花",
            "pinyin": "bǐ jǐnshàng tiānhuā"
          },
          {
            "id": "c3",
            "zh": "更加珍贵。",
            "pinyin": "gèngjiā zhēnguì."
          },
          {
            "id": "c0",
            "zh": "朋友之间的",
            "pinyin": "Péngyou zhījiān de"
          }
        ],
        "explanation": "Dùng thành ngữ làm Chủ ngữ và Tân ngữ trong câu so sánh 比 — tuyệt kỹ Band 7–8!"
      },
      {
        "id": "l079-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Công ty đã thưởng lớn cuối năm, lại còn tài trợ thêm chuyến du lịch gia đình nữa — đúng là vui nhân đôi tốt càng thêm tốt!', chọn câu chuẩn:",
        "promptZh": "Dùng đúng 锦上添花",
        "promptPinyin": "jǐnshàng tiānhuā",
        "audioText": "年底公司不仅发了大红包，还请大家免费旅游，真是锦上添花啊！",
        "options": [
          {
            "id": "A",
            "text": "年底公司不仅发了大红包，还请大家免费旅游，真是锦上添花啊！",
            "pinyin": "bùjǐn...hái...zhēn shì jǐnshàng tiānhuā a!",
            "note": "Quá mượt và đúng sắc thái vui càng thêm vui!"
          },
          {
            "id": "B",
            "text": "真是画蛇添足啊！",
            "pinyin": "biến thành chê đồ thừa thãi?!",
            "note": "Rất dễ gây mất lòng nếu dùng nhầm!"
          },
          {
            "id": "C",
            "text": "真是半途而废！",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "真是自相矛盾！",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ gắn cảm thán '真是……啊!' vào cuối thành ngữ để tạo chất giọng khẩu ngữ tự nhiên cực hay!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-080",
    "lessonNumber": 80,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thành ngữ & Tu từ học",
    "title": "Bài 80: Thành Ngữ Trạng Thái & Đánh Giá (不可思议 • 刮目相看 • 名副其实 • 津津有味)",
    "subtitle": "Nâng cấp cách nhận xét, khen ngợi & miêu tả thú vị ở trình độ Bậc 7–8",
    "grammarFormula": "不可思议 (không thể tưởng tượng nổi) • 刮目相看 (nhìn bằng con mắt khác hẳn — nể phục tiến bộ) • 名副其实 (danh xứng với thực) • 津津有味 (say sưa thích thú)",
    "keyTakeaway": "MẸO DÙNG 津津有味: Chuyên làm trạng ngữ với 地 trước động từ 听 (nghe say mê), 看 (đọc/xem say sưa), 吃 (ăn ngon lành tấm tắc)! (听得津津有味 / 津津有味地吃着)",
    "focusWords": [
      {
        "zh": "不可思议",
        "pinyin": "bùkě sīyì",
        "hanViet": "BẤT KHẢ TƯ NGHỊ",
        "meaning": "kỳ lạ khó tin đến không thể tưởng tượng nổi"
      },
      {
        "zh": "刮目相看",
        "pinyin": "guāmù xiāngkàn",
        "hanViet": "QUÁT MỤC TƯƠNG KHÁN",
        "meaning": "dụi mắt nhìn lại (ngạc nhiên thán phục sự tiến bộ vượt bậc)"
      },
      {
        "zh": "名副其实",
        "pinyin": "míng fù qí shí",
        "hanViet": "DANH PHÓ KỲ THỰC",
        "meaning": "danh xứng với thực (đúng như tiếng đồn)"
      },
      {
        "zh": "津津有味",
        "pinyin": "jīnjīn yǒuwèi",
        "hanViet": "TÂN TÂN HỮU VỊ",
        "meaning": "ngon lành / say sưa thú vị (ăn, đọc, nghe)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "才半年没见，你的汉语口语竟然进步到这个地步，真是让人刮目相看！",
        "pinyin": "Cái bàn nián méi jiàn, nǐ de Hànyǔ kǒuyǔ jìngrán jìnbù dào zhège dìbù, zhēn shì ràng rén guāmù xiāngkàn!",
        "vi": "Mới nửa năm không gặp mà khẩu ngữ tiếng Trung của bạn tiến bộ đến mức này, đúng là khiến người ta phải nhìn bằng con mắt khác hẳn!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "这里的北京烤鸭果然名副其实！你看小敏吃得津津有味，连夸太神奇、简直不可思议！",
        "pinyin": "Zhèlǐ de Běijīng Kǎoyā guǒrán míngfùqíshí! Nǐ kàn Xiǎo Mǐn chī de jīnjīn yǒuwèi, lián kuā tài shénqí, jiǎnzhí bùkě sīyì!",
        "vi": "Vịt quay Bắc Kinh ở đây quả nhiên danh xứng với thực! Nhìn Tiểu Mẫn ăn ngon lành say sưa kìa, khen lấy khen để thật kỳ diệu không thể tin nổi!"
      }
    ],
    "exercises": [
      {
        "id": "l080-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu nhận xét: '这家餐厅真是名副其实' — người ăn đánh giá nhà hàng này thế nào?",
        "promptZh": "名副其实",
        "promptPinyin": "míng fù qí shí",
        "audioText": "名副其实",
        "options": [
          {
            "id": "A",
            "text": "Tiếng tăm lừng lẫy thế nào thì chất lượng thực tế XỨNG ĐÁNG y hệt như vậy (rất ngon/tốt)!",
            "pinyin": "danh tiếng đúng bằng chất lượng thật",
            "note": "Chuẩn Band 7–8!"
          },
          {
            "id": "B",
            "text": "Chỉ được cái tên kêu chứ đồ ăn dở tệ",
            "pinyin": "là 名不副实 (chèn thêm 不)!",
            "note": "Ngược nghĩa hoàn toàn!"
          },
          {
            "id": "C",
            "text": "Quán rất rẻ tiền",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Quán mới mở chưa ai biết",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thấy chữ 副 (fù - phù hợp/tương xứng) chứ không phải 负! Thêm 不 thành 名不副实 = hữu danh vô thực!"
      },
      {
        "id": "l080-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ khớp nhất cho bức tranh 'Bọn trẻ ngồi quanh ông nội nghe kể chuyện cổ tích rất CHĂM CHÚ SAY MÊ':",
        "promptZh": "孩子们围在爷爷身边，听故事___。",
        "promptPinyin": "nghe say sưa thích thú",
        "audioText": "听得津津有味 (hoặc 津津有味地听着故事)",
        "options": [
          {
            "id": "A",
            "text": "听得津津有味 (hoặc 津津有味地听着故事)",
            "pinyin": "听得津津有味",
            "note": "Cụm kết hợp chuẩn kinh điển 100%!"
          },
          {
            "id": "B",
            "text": "听得刮目相看",
            "pinyin": "sai ngữ cảnh",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "听得名副其实",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "听得自相矛盾",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 津津有味 ngoài miêu tả ăn ngon (吃得津津有味) còn miêu tả đọc sách say mê (看得津津有味) và nghe giảng thích thú (听得津津有味)!"
      },
      {
        "id": "l080-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi người bạn cũ từng học kém bỗng nhiên thi đỗ hạng nhất khiến cả lớp trố mắt thán phục, dùng thành ngữ nào?",
        "promptZh": "Thán phục tiến bộ vượt bậc",
        "promptPinyin": "guāmù xiāngkàn",
        "audioText": "让大家刮目相看！(Phải dụi mắt nhìn lại bằng sự nể phục mới!)",
        "options": [
          {
            "id": "A",
            "text": "让大家刮目相看！(Phải dụi mắt nhìn lại bằng sự nể phục mới!)",
            "pinyin": "让人刮目相看",
            "note": "Đúng tinh thần điển tích Lã Mông thời Tam Quốc!"
          },
          {
            "id": "B",
            "text": "让大家不可思议地批评",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "让大家画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "让大家半途而废",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cấu trúc chuẩn hay đi kèm: 令人/让人刮目相看 (khiến mọi người phải nể phục nhìn lại), 对他刮目相看 (nhìn anh ấy bằng con mắt khác hẳn)!"
      },
      {
        "id": "l080-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu bình luận công nghệ tương lai đầy kinh ngạc:",
        "promptVi": "Tốc độ phát triển của trí tuệ nhân tạo vài năm gần đây thật sự khiến người ta không thể tin nổi.",
        "promptZh": "近几年人工智能的发展速度简直令人不可思议。",
        "promptPinyin": "Jìn jǐ nián réngōng zhìnéng de fāzhǎn sùdù jiǎnzhí lìng rén bùkě sīyì.",
        "audioText": "近几年人工智能的发展速度简直令人不可思议。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "近几年",
            "pinyin": "Jìn jǐ nián"
          },
          {
            "id": "c1",
            "zh": "人工智能的发展速度",
            "pinyin": "réngōng zhìnéng de fāzhǎn sùdù"
          },
          {
            "id": "c2",
            "zh": "简直令人",
            "pinyin": "jiǎnzhí lìng rén"
          },
          {
            "id": "c3",
            "zh": "不可思议。",
            "pinyin": "bùkě sīyì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "近几年",
            "pinyin": "Jìn jǐ nián"
          },
          {
            "id": "c3",
            "zh": "不可思议。",
            "pinyin": "bùkě sīyì."
          },
          {
            "id": "c1",
            "zh": "人工智能的发展速度",
            "pinyin": "réngōng zhìnéng de fāzhǎn sùdù"
          },
          {
            "id": "c2",
            "zh": "简直令人",
            "pinyin": "jiǎnzhí lìng rén"
          }
        ],
        "explanation": "Phó từ cường điệu 简直 đứng trước 令人不可思议 tạo điểm nhấn mạnh mẽ trong bài thuyết trình công nghệ!"
      },
      {
        "id": "l080-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Quả nhiên danh bất hư truyền, trà Long Tỉnh Tây Hồ thơm dịu tới giọt cuối cùng', chọn câu dịch mang phong thái HSK 7–8:",
        "promptZh": "Dịch sang văn phong thành ngữ",
        "promptPinyin": "guǒrán míngfùqíshí",
        "audioText": "西湖龙井茶果然名副其实，清香甘甜，令人回味无穷！",
        "options": [
          {
            "id": "A",
            "text": "西湖龙井茶果然名副其实，清香甘甜，令人回味无穷！",
            "pinyin": "果然名副其实 + 回味无穷",
            "note": "Chuẩn văn chương mỹ lệ Bậc 8!"
          },
          {
            "id": "B",
            "text": "西湖茶非常不可思议。",
            "pinyin": "lệch sắc thái khen trà truyền thống",
            "note": "Chưa tinh tế"
          },
          {
            "id": "C",
            "text": "茶真津津有味啊。",
            "pinyin": "sai — 津津有味 dùng cho NGƯỜI ăn/nghe/xem chứ KHÔNG mô tả bản thân món ăn!",
            "note": "Bẫy ngữ pháp cực hay!"
          },
          {
            "id": "D",
            "text": "西湖刮目相看茶。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "CHÚ Ý QUAN TRỌNG: Chủ ngữ của 津津有味 phải là NGƯỜI đang ăn/xem (他吃得津津有味), CẤM nói món ăn đó là *很津津有味的菜!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-081",
    "lessonNumber": 81,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Ngữ pháp cao cấp 3.0",
    "title": "Bài 81: Cấu Trúc Văn Viết Giải Thích Sâu '之所以……，是因为……' & '并非……，而是……'",
    "subtitle": "Công thức viết luận chứng minh nguyên nhân – bản chất đạt điểm cao tuyệt đối HSK 7–9",
    "grammarFormula": "Chủ ngữ + 之所以 + [Kết quả đã thấy rõ]，是因为 / 是由于 + [Nguyên nhân sâu xa phía sau]  |  并非 A，而是 B (Không hẳn là A, mà thực chất là B)",
    "keyTakeaway": "ĐẢO NGƯỢC TRẬT TỰ THÔNG THƯỜNG ĐỂ TẠO ĐIỂM NHẤN HỌC THUẬT: Thay vì nói 'Vì A nên B', đặt KẾT QUẢ B trước với 之所以 để độc giả tò mò hỏi 'Tại sao vậy?' rồi mới tung nguyên nhân A sau chữ 是因为!",
    "focusWords": [
      {
        "zh": "之所以……是因为……",
        "pinyin": "zhīsuǒyǐ...shì yīnwèi...",
        "hanViet": "CHI SỞ DĨ...THỊ NHÂN VỊ",
        "meaning": "sở dĩ... là bởi vì... (đưa Kết quả lên trước Nguyên nhân)"
      },
      {
        "zh": "并非……而是……",
        "pinyin": "bìngfēi...érshì...",
        "hanViet": "TỊNH PHI...NHI THỊ",
        "meaning": "không phải là..., mà chính là..."
      },
      {
        "zh": "在于",
        "pinyin": "zàiyú",
        "hanViet": "TẠI Ư",
        "meaning": "nằm ở chỗ (nêu bản chất nguyên nhân: 关键在于...)"
      },
      {
        "zh": "恰恰相反",
        "pinyin": "qiàqià xiāngfǎn",
        "hanViet": "KHÁP KHÁP TƯƠNG PHẢN",
        "meaning": "ngược lại hoàn toàn (rất hay nối bài phản biện)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "很多同学之所以觉得听力难，并不是因为词汇量不够，而是因为不习惯连读和语速。",
        "pinyin": "Hěn duō tóngxué zhīsuǒyǐ juéde tīnglì nán, bìng bú shì yīnwèi cíhuìliàng búgòu, érshì yīnwèi bù xíguàn liándú hé yǔsù.",
        "vi": "Nhiều bạn học sinh sở dĩ thấy phần nghe khó, thực chất không phải do vốn từ không đủ, mà là do chưa quen nối âm và tốc độ nói."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "说得太对了！提高语言能力的关键并非死记硬背，而在于每天高效率地沉浸式练习。",
        "pinyin": "Shuō de tài duì le! Tígāo yǔyán nénglì de guānjiàn bìngfēi sǐjìyìngbèi, ér zàiyú měitiān gāo xiàolǜ de chénjìnshì liànxí.",
        "vi": "Nói quá chuẩn luôn! Chìa khóa nâng cao năng lực ngôn ngữ không phải là học vẹt nhồi nhét, mà nằm ở chỗ luyện tập đắm chìm hiệu quả cao mỗi ngày."
      }
    ],
    "exercises": [
      {
        "id": "l081-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định ĐÂU LÀ VẾ NGUYÊN NHÂN trong câu: '他之所以能脱颖而出，是因为平时的积累非常扎实':",
        "promptZh": "之所以……是因为……",
        "promptPinyin": "Kết quả trước, Nguyên nhân sau",
        "audioText": "之所以……是因为……",
        "options": [
          {
            "id": "A",
            "text": "Vế SAU chữ '是因为' (平时的积累非常扎实 = tích lũy ngày thường vững chắc) chính là NGUYÊN NHÂN!",
            "pinyin": "是因为 + Nguyên nhân nằm vế sau",
            "note": "Nắm chuẩn cấu trúc đảo ngược!"
          },
          {
            "id": "B",
            "text": "Vế sau 之所以 là nguyên nhân",
            "pinyin": "sai — đó là Kết quả!",
            "note": "Ngược hoàn toàn"
          },
          {
            "id": "C",
            "text": "Không có nguyên nhân nào",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Hai vế đổi vị trí thoải mái mà không đổi từ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Lưu ý vị trí Chủ ngữ: Khi chỉ có 1 chủ ngữ chung, đặt 之所以 NGAY SAU Chủ ngữ (他 + 之所以...); nếu hai vế khác chủ ngữ đặt trước/sau tùy trọng tâm!"
      },
      {
        "id": "l081-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cặp chuẩn văn viết trang trọng nhất dùng phủ định nhận định sai lầm rồi sửa lại bản chất đúng:",
        "promptZh": "成功的秘诀___靠运气，___靠永不放弃的坚持。",
        "promptPinyin": "không phải do A mà là do B",
        "audioText": "并非……而是…… (tương đương cao cấp của 并不是……而是……)",
        "options": [
          {
            "id": "A",
            "text": "并非……而是…… (tương đương cao cấp của 并不是……而是……)",
            "pinyin": "并非……而是……",
            "note": "Rất chuẩn mực Band 7–8!"
          },
          {
            "id": "B",
            "text": "之所以……然而……",
            "pinyin": "sai cặp",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "尽管……而且……",
            "pinyin": "sai cặp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "由于……还是……",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Có thể ghép luôn 之所以 + 并非 + 而是: '他之所以失败，并非缺乏资金，而是忽略了市场需求!' — viết báo cáo dự án cực kỳ thuyết phục!"
      },
      {
        "id": "l081-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Vấn đề nằm ở chỗ phương pháp chưa phù hợp (关键___方法不合适)', động từ văn viết mang nghĩa 'nằm ở chỗ' là chữ nào?",
        "promptZh": "Động từ giới thiệu bản chất vấn đề",
        "promptPinyin": "zàiyú (在于)",
        "audioText": "在于 (关键在于 / 原因在于 / 区别在于)",
        "options": [
          {
            "id": "A",
            "text": "在于 (关键在于 / 原因在于 / 区别在于)",
            "pinyin": "在于",
            "note": "Từ khóa Band 7–9 cực kỳ đắt giá!"
          },
          {
            "id": "B",
            "text": "正在",
            "pinyin": "đang",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "因为",
            "pinyin": "không đứng trơn kiểu *关键因为",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "关于",
            "pinyin": "về",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bí quyết viết câu định nghĩa/phân biệt sắc sảo: 'A和B的根本区别在于……' (Điểm khác biệt căn bản giữa A và B nằm ở chỗ...)!"
      },
      {
        "id": "l081-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu giải thích bản chất sâu sắc với cặp 之所以...是因为...:",
        "promptVi": "Sở dĩ bức tranh này trông sinh động như vậy, là bởi vì họa sĩ đã quan sát tự nhiên rất tỉ mỉ.",
        "promptZh": "这幅画之所以这么生动，是因为画家观察得很仔细。",
        "promptPinyin": "Zhè fú huà zhīsuǒyǐ nàme shēngdòng, shì yīnwèi huàjiā guānchá de hěn zǐxì.",
        "audioText": "这幅画之所以这么生动，是因为画家观察得很仔细。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "这幅画",
            "pinyin": "Zhè fú huà"
          },
          {
            "id": "c1",
            "zh": "之所以这么生动，",
            "pinyin": "zhīsuǒyǐ zhème shēngdòng,"
          },
          {
            "id": "c2",
            "zh": "是因为画家",
            "pinyin": "shì yīnwèi huàjiā"
          },
          {
            "id": "c3",
            "zh": "观察得很仔细。",
            "pinyin": "guānchá de hěn zǐxì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "是因为画家",
            "pinyin": "shì yīnwèi huàjiā"
          },
          {
            "id": "c3",
            "zh": "观察得很仔细。",
            "pinyin": "guānchá de hěn zǐxì."
          },
          {
            "id": "c0",
            "zh": "这幅画",
            "pinyin": "Zhè fú huà"
          },
          {
            "id": "c1",
            "zh": "之所以这么生动，",
            "pinyin": "zhīsuǒyǐ zhème shēngdòng,"
          }
        ],
        "explanation": "Lượng từ cho tranh (画) chuẩn mực là 一幅画 (yì fú huà)!"
      },
      {
        "id": "l081-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi muốn phản bác nhận xét 'Nghe bảo đọc văn ngôn chẳng có ích gì? — Ngược lại hoàn toàn!', dùng cụm nào?",
        "promptZh": "Phản bác tinh tế Band 8",
        "promptPinyin": "qiàqià xiāngfǎn",
        "audioText": "恰恰相反，多读经典古文能大大加深我们对现代汉语词汇的理解。",
        "options": [
          {
            "id": "A",
            "text": "恰恰相反，多读经典古文能大大加深我们对现代汉语词汇的理解。",
            "pinyin": "恰恰相反 (Trái lại hoàn toàn,...)",
            "note": "Sắc bén mà vẫn giữ phong thái học giả!"
          },
          {
            "id": "B",
            "text": "全不对你说。",
            "pinyin": "thô & sai ngữ pháp",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不是的难道。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "是因为正好反。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 恰恰相反 (hoàn toàn ngược lại), có thể dùng 事实恰恰相反 (sự thật thì hoàn toàn ngược lại) để mở đoạn phản biện rất ấn tượng!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-082",
    "lessonNumber": 82,
    "band": 7,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Ngữ pháp cao cấp 3.0",
    "title": "Bài 82: Cấu Trúc Lựa Chọn Giá Trị Cao Cấp '与其……，不如……' & '宁可……，也不……'",
    "subtitle": "Thể hiện thái độ dứt khoát & lựa chọn khôn ngoan giữa hai phương án!",
    "grammarFormula": "与其 A (thà/thay vì chọn A kém hơn)，不如 B (chi bằng chọn B tốt hơn)  |  宁可 A (thà chịu A thiệt thòi/khổ cực)，也不 B (chứ quyết không làm B sai trái/hối hận!)",
    "keyTakeaway": "CẢM BẪY HSK 7–8 HAY NHẦM: '与其 A，不如 B' → BỎ A CHỌN B (B tốt hơn A)! Còn '宁可 A，也不 B' → CHỌN CHỊU A (dù A hơi khổ) ĐỂ TRÁNH B (B tồi tệ hơn nhiều)!",
    "focusWords": [
      {
        "zh": "与其……不如……",
        "pinyin": "yǔqí...bùrú...",
        "hanViet": "DỮ KỲ...BẤT NHƯ",
        "meaning": "thay vì A, chi bằng B (khuyên chọn B)"
      },
      {
        "zh": "宁可……也不……",
        "pinyin": "nìngkě...yě bù...",
        "hanViet": "NINH KHẢ...DÃ BẤT",
        "meaning": "thà chịu A chứ quyết không làm B (ý chí chọn A)"
      },
      {
        "zh": "权衡利弊",
        "pinyin": "quánhéng lìbì",
        "hanViet": "QUYỀN HÀNH LỢI TỆ",
        "meaning": "cân nhắc thiệt hơn"
      },
      {
        "zh": "得不偿失",
        "pinyin": "dé bù cháng shī",
        "hanViet": "ĐẮC BẤT THƯỜNG THẤT",
        "meaning": "được chẳng bõ mất (lợi ít hại nhiều)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "与其在这里被动地焦虑等待结果，不如立刻行动起来准备下一步方案！",
        "pinyin": "Yǔqí zài zhèlǐ bèidòng de jiāolǜ děngdài jiéguǒ, bùrú lìkè xíngdòng qǐlái zhǔnbèi xià yí bù fāng'àn!",
        "vi": "Thay vì ngồi đây lo lắng chờ kết quả một cách thụ động, chi bằng lập tức bắt tay hành động chuẩn bị phương án bước tiếp theo!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "我宁可自己多加班两个小时把数据核对清楚，也不愿意交出一份有错误隐患的报告。",
        "pinyin": "Wǒ nìngkě zìjǐ duō jiābān liǎng gè xiǎoshí bǎ shùjù héduì qīngchu, yě bú yuànyì jiāochū yí fèn yǒu cuòwù yǐnhuàn de bàogào.",
        "vi": "Tôi thà tự mình tăng ca thêm hai tiếng đối chiếu rõ số liệu, chứ nhất quyết không chịu nộp ra một bản báo cáo tiềm ẩn sai sót."
      }
    ],
    "exercises": [
      {
        "id": "l082-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu: '与其买五件穿两次就坏的便宜衣服，不如买一件质量好耐穿的' — người nói KHUYÊN mua loại nào?",
        "promptZh": "与其……不如……",
        "promptPinyin": "chọn vế sau 不如!",
        "audioText": "与其……不如……",
        "options": [
          {
            "id": "A",
            "text": "Khuyên mua 1 chiếc ÁO XỊN CHẤT LƯỢNG TỐT (vế sau 不如 luôn là phương án khuyên chọn!)",
            "pinyin": "Chọn vế B (sau 不如)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Khuyên mua 5 cái áo rẻ",
            "pinyin": "sai — vế 与其 là thứ bị loại bỏ!",
            "note": "Ngược hoàn toàn!"
          },
          {
            "id": "C",
            "text": "Không mua cái nào hết",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cả hai đều không tốt",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý mẹo nhớ cực nhanh: 与其 A，不如 B → Xóa bỏ A, chốt chọn B! (Như: Thay vì than thở A, chi bằng làm ngay B!)."
      },
      {
        "id": "l082-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn đúng cặp thể hiện PHẨM CHẤT KIÊN ĐỊNH ('Thà chịu đói bụng một bữa chứ nhất quyết không ăn đồ ăn bẩn kém chất lượng'):",
        "promptZh": "我___饿一顿肚子，___吃不卫生的路边摊。",
        "promptPinyin": "thà chịu A quyết không B",
        "audioText": "宁可……也不…… (hoặc 宁愿……也不……)",
        "options": [
          {
            "id": "A",
            "text": "宁可……也不…… (hoặc 宁愿……也不……)",
            "pinyin": "宁可……也不……",
            "note": "Chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "与其……不如……",
            "pinyin": "thành 'thay vì chịu đói, chi bằng ăn đồ bẩn'?!",
            "note": "Ngược đạo lý hoàn toàn!"
          },
          {
            "id": "C",
            "text": "不但……而且……",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "哪怕……所以……",
            "pinyin": "sai cặp",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ chữ 宁 đọc thanh 4 (nìngkě / nìngyuàn) — tránh đọc thanh 2 níng (níngjìng yên tĩnh / 安宁)!"
      },
      {
        "id": "l082-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nếu câu '与其坐大巴晃五个小时，不如多花点钱坐两个小时的高铁' chuyển thành dạng nhấn ý từ bỏ hoàn toàn hành động thừa '得不偿失', ý của 得不偿失 là gì?",
        "promptZh": "Thành ngữ cân nhắc lợi hại",
        "promptPinyin": "dé bù cháng shī",
        "audioText": "Cái giá/công sức bỏ ra LỚN HƠN NHIỀU so với chút lợi ích thu về ('Lợi bất cập hại / Được không bõ mất!')",
        "options": [
          {
            "id": "A",
            "text": "Cái giá/công sức bỏ ra LỚN HƠN NHIỀU so với chút lợi ích thu về ('Lợi bất cập hại / Được không bõ mất!')",
            "pinyin": "lợi không đủ bù thiệt hại",
            "note": "Rất hay xuất hiện trong HSK 7–8!"
          },
          {
            "id": "B",
            "text": "Làm ăn phát đạt không lỗ",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Mất sạch không còn gì",
            "pinyin": "là 一无所有",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Vô tình gặp may",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ví dụ: Để tiết kiệm 10 tệ mà đi đường vòng tắc xe mất 2 tiếng thật sự là 太不划算、得不偿失了 (quá lỗ, được chẳng bõ mất)!"
      },
      {
        "id": "l082-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu khuyên giải pháp thông minh dùng 与其...不如...:",
        "promptVi": "Thay vì suốt ngày chỉ học thuộc lòng từ đơn lẻ, chi bằng đặt từ mới vào ngay câu hoàn chỉnh để nhớ.",
        "promptZh": "与其每天死背单个汉字，不如把生词放进句子里去记。",
        "promptPinyin": "Yǔqí měitiān sǐbèi dāncí, bùrú bǎ shēngcí fàng jìn jùzi lǐ jì.",
        "audioText": "与其每天死背单个汉字，不如把生词放进句子里去记。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "与其每天死背单个汉字，",
            "pinyin": "Yǔqí měitiān sǐbèi dāngè Hànzì,"
          },
          {
            "id": "c1",
            "zh": "不如把生词",
            "pinyin": "bùrú bǎ shēngcí"
          },
          {
            "id": "c2",
            "zh": "放进句子里",
            "pinyin": "fàng jìn jùzi lǐ"
          },
          {
            "id": "c3",
            "zh": "去记。",
            "pinyin": "qù jì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "放进句子里",
            "pinyin": "fàng jìn jùzi lǐ"
          },
          {
            "id": "c0",
            "zh": "与其每天死背单个汉字，",
            "pinyin": "Yǔqí měitiān sǐbèi dāngè Hànzì,"
          },
          {
            "id": "c1",
            "zh": "不如把生词",
            "pinyin": "bùrú bǎ shēngcí"
          },
          {
            "id": "c3",
            "zh": "去记。",
            "pinyin": "qù jì."
          }
        ],
        "explanation": "Lời khuyên sư phạm cực đúng đắn lại kết hợp nhuần nhuyễn 与其…不如… và câu chữ 把!"
      },
      {
        "id": "l082-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Khi đứng trước lựa chọn nghề nghiệp, phải biết cân nhắc thiệt hơn chứ đừng quyết định bốc đồng', câu nào đạt chuẩn Band 7–8?",
        "promptZh": "Tư duy quyết định chín chắn",
        "promptPinyin": "quánhéng lìbì",
        "audioText": "面临职业选择时，一定要学会权衡利弊，千万不要一时冲动就做决定。",
        "options": [
          {
            "id": "A",
            "text": "面临职业选择时，一定要学会权衡利弊，千万不要一时冲动就做决定。",
            "pinyin": "面临选择 + 权衡利弊 + 切勿一时冲动",
            "note": "Từ vựng cực sắc nét Bậc 7–8!"
          },
          {
            "id": "B",
            "text": "决定职业宁可不想。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "与其冲动所以权衡。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "职业的不如更好了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bỏ túi cặp từ tâm lý cao cấp: 冷静分析 (bình tĩnh phân tích) ↔ 一时冲动 (nhất thời bốc đồng)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-083",
    "lessonNumber": 83,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Ngữ pháp cao cấp 3.0",
    "title": "Bài 83: Hư Từ Chốt Luận Văn Viết '归根结底 • 总而言之 • 换句话说 • 显而易见'",
    "subtitle": "4 từ nối mở đầu đoạn kết và diễn giải luận điểm giúp bài viết HSKK/HSK 8 đạt điểm tuyệt đối",
    "grammarFormula": "显而易见 (rõ ràng hiển nhiên)  •  换句话说 (nói cách khác là...)  •  总而言之 (tổng hợp lại mà nói)  •  归根结底 (xét đến tận gốc rễ vấn đề thì...)",
    "keyTakeaway": "Từ nối Bậc 8 thường đứng đầu câu kèm dấu phẩy và KHÔNG đi cùng liên từ thừa (Ví dụ: '归根结底，语言的核心还是沟通', đừng viết thừa *归根结底所以...!).",
    "focusWords": [
      {
        "zh": "归根结底",
        "pinyin": "guīgēn jiédǐ",
        "hanViet": "QUY CĂN KẾT ĐỂ",
        "meaning": "suy cho cùng, xét đến tận gốc rễ vấn đề thì..."
      },
      {
        "zh": "总而言之",
        "pinyin": "zǒng'éryánzhī",
        "hanViet": "TỔNG NHI NGÔN CHI",
        "meaning": "tổng kết lại mà nói, tóm lại là"
      },
      {
        "zh": "换句话说",
        "pinyin": "huàn jù huà shuō",
        "hanViet": "HOÁN CÚ THOẠI THUYẾT",
        "meaning": "nói một cách khác là... (giải thích lại cho dễ hiểu)"
      },
      {
        "zh": "显而易见",
        "pinyin": "xiǎn'éryìjiàn",
        "hanViet": "HIỂN NHI DỊ KIẾN",
        "meaning": "rõ ràng hiển nhiên ai cũng thấy"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "产品销量下降的原因很多，但归根结底，还是核心技术没有跟上用户需求。",
        "pinyin": "Chǎnpǐn xiāoliàng xiàjiàng de yuányīn hěn duō, dàn guīgēn jiédǐ, háishi héxīn jìshù méiyǒu gēnshàng yònghù xūqiú.",
        "vi": "Nguyên nhân doanh số sản phẩm sụt giảm có rất nhiều, nhưng suy cho cùng vẫn là công nghệ cốt lõi chưa theo kịp nhu cầu người dùng."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！换句话说，只有持续创新才能留住市场。总而言之，技术升级刻不容缓！",
        "pinyin": "Duì! Huàn jù huà shuō, zhǐyǒu chíxù chuàngxīn cái néng liúzhù shìchǎng. Zǒng'éryánzhī, jìshù shēngjí kèbùrónghuǎn!",
        "vi": "Đúng vậy! Nói cách khác, chỉ có đổi mới liên tục mới giữ chân được thị trường. Tóm lại, nâng cấp công nghệ cấp bách không thể chậm trễ!"
      }
    ],
    "exercises": [
      {
        "id": "l083-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định từ nối nào chuyên dùng để DIỄN ĐẠT LẠI một ý phức tạp cho dễ hiểu hơn:",
        "promptZh": "换句话说",
        "promptPinyin": "huàn jù huà shuō",
        "audioText": "换句话说",
        "options": [
          {
            "id": "A",
            "text": "换句话说 (Nói theo cách khác / Tức là...)",
            "pinyin": "换句话说 = tức là giải thích lại",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "归根结底",
            "pinyin": "chỉ đào sâu xuống nguyên nhân cốt lõi cuối cùng",
            "note": "Khác sắc thái"
          },
          {
            "id": "C",
            "text": "总而言之",
            "pinyin": "chỉ tóm tắt khép lại cả bài",
            "note": "Khác vị trí"
          },
          {
            "id": "D",
            "text": "显而易见",
            "pinyin": "nhấn điều quá hiển nhiên",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ đồng nghĩa hay dùng kèm ở văn bản học thuật: 也就是说 (có nghĩa là) và 换言之 (hoán ngôn chi — văn phong cực trang trọng)!"
      },
      {
        "id": "l083-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Ở ĐOẠN CUỐI CÙNG của bài viết luận hoặc bài thuyết trình, cụm nào đứng đầu làm câu kết luận chuẩn nhất?",
        "promptZh": "Mở đầu đoạn Tổng Kết bài văn",
        "promptPinyin": "zǒng'éryánzhī / zōngshàng suǒshù",
        "audioText": "总而言之，…… (Tóm lại mà nói,...) — hoặc 综上所述 (Tổng hợp những điều trình bày ở trên)",
        "options": [
          {
            "id": "A",
            "text": "总而言之，…… (Tóm lại mà nói,...) — hoặc 综上所述 (Tổng hợp những điều trình bày ở trên)",
            "pinyin": "总而言之 / 综上所述",
            "note": "Chuẩn 100% khung nghị luận HSK 8!"
          },
          {
            "id": "B",
            "text": "显而易见地",
            "pinyin": "không chuyên kết bài như 总而言之",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "换句话说",
            "pinyin": "diễn giải câu ngay trước",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "首先",
            "pinyin": "đầu tiên là",
            "note": "Dùng mở thân bài chứ không phải kết bài!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Công thức khung 3 đoạn văn mẫu HSK 8: Mở đầu: 如今 / 随着…… | Thân bài: 首先…其次…此外…不仅如此… | Kết luận: 总而言之 / 归根结底…!"
      },
      {
        "id": "l083-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Lợi ích của việc đọc sách đối với trẻ em là điều AI CŨNG DỄ DÀNG NHÌN THẤY', chọn từ chính xác nhất:",
        "promptZh": "Điều hiển nhiên dễ thấy",
        "promptPinyin": "xiǎn'éryìjiàn",
        "audioText": "阅读对孩子的好处是显而易见的。(Làm vị ngữ + 的, hoặc đứng đầu: 显而易见，……)",
        "options": [
          {
            "id": "A",
            "text": "阅读对孩子的好处是显而易见的。(Làm vị ngữ + 的, hoặc đứng đầu: 显而易见，……)",
            "pinyin": "显而易见",
            "note": "Chuẩn văn viết Bậc 8!"
          },
          {
            "id": "B",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不知不觉",
            "pinyin": "vô thức bất giác",
            "note": "Sai nghĩa"
          },
          {
            "id": "D",
            "text": "迫不及待",
            "pinyin": "nôn nóng",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 显 (hiển lộ) + 而 (mà) + 易 (dễ dàng) + 见 (nhìn thấy) = rõ rành rành trước mắt!"
      },
      {
        "id": "l083-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu phân tích nguyên nhân gốc rễ dùng 归根结底:",
        "promptVi": "Suy cho cùng, nguyên nhân khiến chúng ta thành công chính là sự đoàn kết.",
        "promptZh": "归根结底，我们之所以能够成功，核心原因就在于团结一致。",
        "promptPinyin": "Guīgēn jiédǐ, wǒmen chénggōng de yuányīn jiù zàiyú tuánjié yízhì.",
        "audioText": "归根结底，我们之所以能够成功，核心原因就在于团结一致。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "归根结底，",
            "pinyin": "Guīgēn jiédǐ,"
          },
          {
            "id": "c1",
            "zh": "我们之所以能够成功，",
            "pinyin": "wǒmen zhīsuǒyǐ nénggòu chénggōng,"
          },
          {
            "id": "c2",
            "zh": "核心原因",
            "pinyin": "héxīn yuányīn"
          },
          {
            "id": "c3",
            "zh": "就在于团结一致。",
            "pinyin": "jiù zàiyú tuánjié yízhì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "归根结底，",
            "pinyin": "Guīgēn jiédǐ,"
          },
          {
            "id": "c2",
            "zh": "核心原因",
            "pinyin": "héxīn yuányīn"
          },
          {
            "id": "c3",
            "zh": "就在于团结一致。",
            "pinyin": "jiù zàiyú tuánjié yízhì."
          },
          {
            "id": "c1",
            "zh": "我们之所以能够成功，",
            "pinyin": "wǒmen zhīsuǒyǐ nénggòu chénggōng,"
          }
        ],
        "explanation": "Phối hợp 归根结底 + 之所以 + 就在于 tạo nên câu luận chứng chặt chẽ không kẽ hở!"
      },
      {
        "id": "l083-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Nói cách khác, nếu không cải cách thì năng lực cạnh tranh sẽ sụt giảm nhanh chóng', chọn câu chuẩn nhất:",
        "promptZh": "Giải thích hệ quả với 换句话说",
        "promptPinyin": "huàn jù huà shuō",
        "audioText": "换句话说，如果不及时改革，竞争力就会迅速下降。",
        "options": [
          {
            "id": "A",
            "text": "换句话说，如果不及时改革，竞争力就会迅速下降。",
            "pinyin": "huàn jù huà shuō, rúguǒ...jiù...",
            "note": "Cực mượt và đúng thuật ngữ 竞争力 (sức cạnh tranh)!"
          },
          {
            "id": "B",
            "text": "说换的句子没有改革所以快掉。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "总而言之这个说如果改革。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "显而易见换个说法不。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt 竞争力 (jìngzhēnglì) cạnh động từ 提升 (nâng cao) hoặc 下降 (sụt giảm) — cực kỳ chuẩn tiếng Trung thương mại!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-084",
    "lessonNumber": 84,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Ngữ pháp cao cấp 3.0",
    "title": "Bài 84: Chuyển Tiếp Phản Biện & Phản Đề '不仅如此 • 殊不知 • 与此同时 • 反之'",
    "subtitle": "Làm chủ mạch văn phản biện báo chí: 'Ai dè đâu không ngờ rằng...' (殊不知)!",
    "grammarFormula": "不仅如此 (không chỉ dừng lại ở đó mà còn...)  •  殊不知 (người ta tưởng A, nào ngờ sự thật lại là B!)  •  与此同时 (đồng thời lúc đó)  •  反之 (ngược lại thì...)",
    "keyTakeaway": "CHỮ ĐẮT GIÁ NHẤT BAND 8 LÀ '殊不知 (shūbùzhī)': Mở ra sự thật trái ngược hoàn toàn với suy nghĩ ngây thơ của số đông! (VD: Nhiều người tưởng uống nước ép rất gầy, 殊不知 đường trong đó cao ngất ngưởng!)",
    "focusWords": [
      {
        "zh": "不仅如此",
        "pinyin": "bùjǐn rúcǐ",
        "hanViet": "BẤT CẬN NHƯ THỬ",
        "meaning": "không chỉ như thế (nối tiếp câu trước mở rộng sang câu mới)"
      },
      {
        "zh": "殊不知",
        "pinyin": "shūbùzhī",
        "hanViet": "THÙ BẤT TRI",
        "meaning": "nào ngờ đâu, nào có biết đâu rằng... (lật ngược tình thế)"
      },
      {
        "zh": "与此同时",
        "pinyin": "yǔ cǐ tóngshí",
        "hanViet": "DỮ THỬ ĐỒNG THỜI",
        "meaning": "đồng thời cùng lúc đó (song song hai mặt tốt/xấu)"
      },
      {
        "zh": "反之",
        "pinyin": "fǎnzhī",
        "hanViet": "PHẢN CHI",
        "meaning": "ngược lại (nêu trường hợp đối nghịch)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "很多人以为晚上不吃晚饭就能快速减肥，殊不知这样反而容易伤害肠胃！",
        "pinyin": "Hěn duō rén yǐwéi wǎnshang bù chī wǎnfàn jiù néng kuàisù jiǎnféi, shūbùzhī zhèyàng fǎn'ér róngyì shānghài chángwèi!",
        "vi": "Rất nhiều người tưởng rằng tối nhịn ăn là giảm cân nhanh được, nào có biết đâu làm vậy trái lại rất dễ hại dạ dày!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "没错，科学运动不仅有助于保持身材，不仅如此，它还能改善睡眠质量。与此同时，饮食均衡也同样重要！",
        "pinyin": "Méicuò, kēxué yùndòng bùjǐn yǒuzhùyú bǎochí shēncái, bùjǐn rúcǐ, tā hái néng gǎishàn shuìmián zhìliàng. Yǔ cǐ tóngshí, yǐnshí jūnhéng yě tóngyàng zhòngyào!",
        "vi": "Đúng vậy, vận động khoa học không chỉ giúp giữ dáng; không chỉ thế, nó còn cải thiện chất lượng giấc ngủ. Đồng thời, cân bằng dinh dưỡng cũng quan trọng không kém!"
      }
    ],
    "exercises": [
      {
        "id": "l084-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và giải mã công năng của từ '殊不知' trong đoạn trích báo chí: '许多人贪图便宜买假货，殊不知售后服务毫无保障':",
        "promptZh": "殊不知",
        "promptPinyin": "shūbùzhī",
        "audioText": "殊不知",
        "options": [
          {
            "id": "A",
            "text": "'Nào ngờ đâu / Nào có biết rằng' — vạch trần hậu quả hoặc sự thật mà số đông bỏ sót!",
            "pinyin": "vạch trần sự thật ngược lại kỳ vọng",
            "note": "Chuẩn 100% HSK Band 8!"
          },
          {
            "id": "B",
            "text": "Ai ai cũng biết rõ cả rồi",
            "pinyin": "ngược hoàn toàn! 殊不知 nhấn việc 'ít ai ngờ tới'!",
            "note": "Sai!"
          },
          {
            "id": "C",
            "text": "Biết từ rất lâu rồi",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đồng tình khen ngợi việc mua hàng giả",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 殊不知 kết hợp cực ăn ý với cấu trúc mở màn '很多人以为 / 不少人都觉得……，殊不知……'!"
      },
      {
        "id": "l084-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn từ chuyển câu diễn tả hai tác động song song cùng xảy ra một lúc (VD: Công nghệ phát triển mạnh; ___ vấn đề bảo mật cũng đáng lo):",
        "promptZh": "song song cùng lúc hai mặt",
        "promptPinyin": "yǔ cǐ tóngshí",
        "audioText": "与此同时 (đồng thời cùng lúc đó — ghép sang cả mặt tốt thứ 2 hoặc mặt trái đối trọng!)",
        "options": [
          {
            "id": "A",
            "text": "与此同时 (đồng thời cùng lúc đó — ghép sang cả mặt tốt thứ 2 hoặc mặt trái đối trọng!)",
            "pinyin": "与此同时",
            "note": "Rất chuẩn văn viết Bậc 8!"
          },
          {
            "id": "B",
            "text": "归根结底",
            "pinyin": "chốt gốc rễ",
            "note": "Sai sắc thái"
          },
          {
            "id": "C",
            "text": "总而言之",
            "pinyin": "kết bài",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nếu muốn nêu mặt đối lập song song (Cân bằng 2 chiều), hãy thử cặp '一方面……，另一方面……' (Một mặt là..., mặt khác là...) kết hợp 与此同时!"
      },
      {
        "id": "l084-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Thấy câu 'Nhiệt độ hợp lý giúp cây lớn nhanh; ___, nếu quá nóng cây sẽ khô héo!', dùng từ đối lập nào CHÍNH XÁC nhất?",
        "promptZh": "Nếu điều ngược lại xảy ra: 反之",
        "promptPinyin": "fǎnzhī",
        "audioText": "反之 (hoặc 反之亦然 — ngược lại thì...)",
        "options": [
          {
            "id": "A",
            "text": "反之 (hoặc 反之亦然 — ngược lại thì...)",
            "pinyin": "反之",
            "note": "Gọn súc tích cực chuẩn Band 8–9!"
          },
          {
            "id": "B",
            "text": "不仅如此",
            "pinyin": "cộng thêm cùng chiều, không dùng cho ngược kết quả!",
            "note": "Sai hướng"
          },
          {
            "id": "C",
            "text": "换句话说",
            "pinyin": "giải thích đồng nghĩa chứ không đối lập",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "总而言之",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 之 (chi) là đại từ cổ thay thế điều vừa nêu: 反之 = ngược lại với điều đó; 换言之 = nói theo cách khác; 除此之外 = ngoại trừ điều đó!"
      },
      {
        "id": "l084-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu mở rộng lập luận tích cực bằng 不仅如此:",
        "promptVi": "Việc đọc báo song ngữ mỗi ngày giúp mở rộng từ vựng; không chỉ thế, nó còn rèn luyện tư duy phản biện.",
        "promptZh": "每天读双语文章能扩大词汇量；不仅如此，它还能锻炼逻辑思维能力。",
        "promptPinyin": "Měitiān dú shuāngyǔ bàozhǐ néng kuòdà cíhuìliàng; bùjǐn rúcǐ, tā hái néng duànliàn sīwéi.",
        "audioText": "每天读双语文章能扩大词汇量；不仅如此，它还能锻炼逻辑思维能力。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "每天读双语文章能扩大词汇量；",
            "pinyin": "Měitiān dú shuāngyǔ wénzhāng néng kuòdà cíhuìliàng;"
          },
          {
            "id": "c1",
            "zh": "不仅如此，",
            "pinyin": "bùjǐn rúcǐ,"
          },
          {
            "id": "c2",
            "zh": "它还能锻炼",
            "pinyin": "tā hái néng duànliàn"
          },
          {
            "id": "c3",
            "zh": "逻辑思维能力。",
            "pinyin": "luójí sīwéi nénglì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "每天读双语文章能扩大词汇量；",
            "pinyin": "Měitiān dú shuāngyǔ wénzhāng néng kuòdà cíhuìliàng;"
          },
          {
            "id": "c3",
            "zh": "逻辑思维能力。",
            "pinyin": "luójí sīwéi nénglì."
          },
          {
            "id": "c1",
            "zh": "不仅如此，",
            "pinyin": "bùjǐn rúcǐ,"
          },
          {
            "id": "c2",
            "zh": "它还能锻炼",
            "pinyin": "tā hái néng duànliàn"
          }
        ],
        "explanation": "Chấm phẩy (;) hoặc chấm câu + 不仅如此 mở đầu câu sau là cách nối đoạn vô cùng chuyên nghiệp."
      },
      {
        "id": "l084-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Nhiều bạn trẻ thức khuya làm việc, nào ngờ lâu dài gây suy giảm trí nhớ nghiêm trọng', chọn câu đúng:",
        "promptZh": "Kết hợp 以为 + 殊不知 + 反而",
        "promptPinyin": "shūbùzhī...",
        "audioText": "很多年轻人以为熬夜能多做些工作，殊不知长期下来反而会严重损害记忆力。",
        "options": [
          {
            "id": "A",
            "text": "很多年轻人以为熬夜能多做些工作，殊不知长期下来反而会严重损害记忆力。",
            "pinyin": "以为...殊不知...反而会损害...",
            "note": "Mạch văn chuẩn 100% HSK Band 8–9!"
          },
          {
            "id": "B",
            "text": "很多人熬夜不知损害反而。",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不仅如此熬夜记性好。",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "殊不知因为熬夜好。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thấy cặp từ: 以为 (tưởng lầm là) ↔ 殊不知 (nào ngờ đâu) ↔ 反而 (ngược lại còn)! Hãy thử dùng cặp 3 chữ này vào bài viết của bạn nhé!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-085",
    "lessonNumber": 85,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Công nghệ & Tương lai 3.0",
    "title": "Bài 85: Trí Tuệ Nhân Tạo (AI), Dữ Liệu Lớn & An Ninh Mạng (人工智能 • 大数据 • 算法 • 隐私安全)",
    "subtitle": "Chủ đề cốt lõi mới ra mắt trong Giáo trình HSK 3.0 kỷ nguyên số!",
    "grammarFormula": "人工智能 (AI)  •  大数据 (Big Data)  •  算法推荐 (đề xuất thuật toán)  •  保护个人隐私 (bảo vệ quyền riêng tư cá nhân)",
    "keyTakeaway": "HSK 3.0 đặc biệt chú trọng kỹ năng đọc hiểu tin công nghệ & bàn về 'Lợi ích vs Rủi ro của AI': 提高效率 (nâng hiệu suất) vs 取代部分岗位 (thay thế một số vị trí) vs 信息安全 (an toàn thông tin)!",
    "focusWords": [
      {
        "zh": "人工智能",
        "pinyin": "réngōng zhìnéng",
        "hanViet": "NHÂN CÔNG TRÍ NĂNG",
        "meaning": "trí tuệ nhân tạo (AI)"
      },
      {
        "zh": "大数据 / 算法",
        "pinyin": "dàshùjù / suànfǎ",
        "hanViet": "ĐẠI SỐ CỨ / TOÁN PHÁP",
        "meaning": "dữ liệu lớn / thuật toán"
      },
      {
        "zh": "隐私保护",
        "pinyin": "yǐnsī bǎohù",
        "hanViet": "ẨN TƯ BẢO HỘ",
        "meaning": "bảo vệ thông tin riêng tư"
      },
      {
        "zh": "替代 / 取代",
        "pinyin": "tìdài / qǔdài",
        "hanViet": "THẾ ĐẠI / THỦ ĐẠI",
        "meaning": "thay thế vị trí/công việc"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "现在AI语音助手和智能翻译软件越来越准确，给我们的工作带来了极大便利！",
        "pinyin": "Xiànzài AI yǔyīn zhùshǒu hé zhìnéng fānyì ruǎnjiàn yuèláiyuè zhǔnquè, gěi wǒmen de gōngzuò dàilái le jí dà biànlì!",
        "vi": "Hiện nay trợ lý giọng nói AI và phần mềm dịch thông minh càng ngày càng chính xác, mang lại tiện lợi cực lớn cho công việc của chúng ta!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "确实如此，但大数据和算法推荐在方便生活的同时，我们也必须高度重视个人隐私安全，防止信息泄露！",
        "pinyin": "Quèshí rúcǐ, dàn dàshùjù hé suànfǎ tuījiàn zài fāngbiàn shēnghuó de tóngshí, wǒmen yě bìxū gāodù zhòngshì gèrén yǐnsī ānquán, fángzhǐ xìnxī xièlòu!",
        "vi": "Quả thực là như vậy, nhưng song song với sự tiện lợi của dữ liệu lớn và thuật toán đề xuất, chúng ta cũng phải đề cao cảnh giác bảo mật quyền riêng tư cá nhân, phòng tránh rò rỉ thông tin!"
      }
    ],
    "exercises": [
      {
        "id": "l085-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe thuật ngữ an ninh mạng: '防止个人隐私数据泄露' và hiểu nghĩa động từ 泄露 (xièlòu):",
        "promptZh": "隐私泄露",
        "promptPinyin": "yǐnsī xièlòu",
        "audioText": "隐私泄露",
        "options": [
          {
            "id": "A",
            "text": "Rò rỉ / để lộ bí mật riêng tư dữ liệu ra ngoài!",
            "pinyin": "lộ, rò rỉ (dữ liệu, bí mật)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Tự động lưu trữ đám mây an toàn",
            "pinyin": "lưu trữ là 储存 / 云存储",
            "note": "Ngược hoàn toàn"
          },
          {
            "id": "C",
            "text": "Xóa sạch dữ liệu",
            "pinyin": "là 删除 (shānchú)",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Cập nhật phần mềm",
            "pinyin": "là 更新 (gēngxīn)",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Các cặp động-tân an ninh mạng hay ra HSK 3.0: 防止泄露 (ngăn rò rỉ), 保护隐私 (bảo vệ riêng tư), 设置密码 (đặt mật khẩu), 识别诈骗 (nhận diện lừa đảo)!"
      },
      {
        "id": "l085-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Hoàn thiện cấu trúc câu nêu HAI MẶT SONG SONG cực đẹp '在……的同时，也……': '___ mang lại hiệu suất cao ___, chúng ta cũng cần trau dồi khả năng sáng tạo.'",
        "promptZh": "Cấu trúc song hành học thuật",
        "promptPinyin": "zài...de tóngshí...",
        "audioText": "在提高工作效率的同时，我们也……",
        "options": [
          {
            "id": "A",
            "text": "在提高工作效率的同时，我们也……",
            "pinyin": "在 + Cụm V + 的同时，S + 也……",
            "note": "Cấu trúc vàng Band 8!"
          },
          {
            "id": "B",
            "text": "通过效率同时候",
            "pinyin": "sai kết cấu",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "不但效率，反而同时",
            "pinyin": "sai cặp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "对于同时我们",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đưa cụm '在享受科技便利的同时 (Trong khi tận hưởng tiện ích công nghệ)' vào đoạn đầu là bài viết lập tức toát lên chất học thuật chuẩn xác!"
      },
      {
        "id": "l085-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Nói về việc AI 'CHỈ LÀ CÔNG CỤ hỗ trợ con người chứ KHÔNG THỂ THAY THẾ HOÀN TOÀN sự sáng tạo và cảm xúc', chọn động từ thay thế chuẩn:",
        "promptZh": "Phân biệt 取代 vs 代替",
        "promptPinyin": "qǔdài / wánquán tìdài",
        "audioText": "AI永远无法完全取代人类的情感与创造力。",
        "options": [
          {
            "id": "A",
            "text": "AI永远无法完全取代人类的情感与创造力。",
            "pinyin": "取代 (qǔdài — thay thế hoàn toàn vị trí/vai trò) hoặc 代替 (thay thế tạm/làm giùm)",
            "note": "Chính xác tinh tế!"
          },
          {
            "id": "B",
            "text": "AI无法把人类换货。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "AI无法改变人类。",
            "pinyin": "lệch trọng tâm 'thay thế'",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "AI无法发生人类。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Sự khác biệt nhẹ giữa 代替 và 取代: Tôi ốm bạn làm giùm 1 ngày → 代替 (làm thay); Máy móc hiện đại xóa sổ nghề cũ luôn → 取代 (thay thế hoàn toàn)!"
      },
      {
        "id": "l085-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu bình luận về tương lai nghề nghiệp kỷ nguyên AI:",
        "promptVi": "Chỉ có liên tục học hỏi và phát huy trí tưởng tượng mới không bị thời đại bỏ lại phía sau.",
        "promptZh": "只有不断学习并发挥创造力，人类才不会被人工智能时代所淘汰。",
        "promptPinyin": "Zhǐyǒu búduàn xuéxí bìng fāhuī xiǎngxiànglì, cái bú huì bèi shídài táo dài.",
        "audioText": "只有不断学习并发挥创造力，人类才不会被人工智能时代所淘汰。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只有不断学习并发挥创造力，",
            "pinyin": "Zhǐyǒu búduàn xuéxí bìng fāhuī chuàngzàolì,"
          },
          {
            "id": "c1",
            "zh": "人类才不会",
            "pinyin": "rénlèi cái bú huì"
          },
          {
            "id": "c2",
            "zh": "被人工智能时代",
            "pinyin": "bèi réngōng zhìnéng shídài"
          },
          {
            "id": "c3",
            "zh": "所淘汰。",
            "pinyin": "suǒ táotài."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "被人工智能时代",
            "pinyin": "bèi réngōng zhìnéng shídài"
          },
          {
            "id": "c3",
            "zh": "所淘汰。",
            "pinyin": "suǒ táotài."
          },
          {
            "id": "c1",
            "zh": "人类才不会",
            "pinyin": "rénlèi cái bú huì"
          },
          {
            "id": "c0",
            "zh": "只有不断学习并发挥创造力，",
            "pinyin": "Zhǐyǒu búduàn xuéxí bìng fāhuī chuàngzàolì,"
          }
        ],
        "explanation": "Chú ý khung văn viết Bị động trang trọng Bậc 8–9: '被 + [Đối tượng] + 所 + Động từ' (bèi...suǒ táotài = bị đào thải bởi...)!"
      },
      {
        "id": "l085-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Thuật toán tuy hiểu sở thích của chúng ta, nhưng đừng để bản thân bị mắc kẹt trong cái kén thông tin', thuật ngữ 'cái kén thông tin' (filter bubble) là:",
        "promptZh": "Thuật ngữ truyền thông HSK 3.0",
        "promptPinyin": "xìnxī jiǎnfáng",
        "audioText": "算法虽懂喜好，但切勿被困在“信息茧房”之中。",
        "options": [
          {
            "id": "A",
            "text": "算法虽懂喜好，但切勿被困在“信息茧房”之中。",
            "pinyin": "信息茧房 (xìnxī jiǎnfáng - kén thông tin / buồng vang thuật toán)",
            "note": "Cực kỳ cập nhật với báo chí Trung Quốc!"
          },
          {
            "id": "B",
            "text": "信息口袋里面",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "算法朋友屋",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "新闻房子",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "信息茧房 (xìnxī jiǎnfáng) là thuật ngữ xã hội học cực hot xuất hiện dày đặc trong đề thi đọc hiểu HSK cao cấp hiện đại!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-086",
    "lessonNumber": 86,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Kinh tế & Sinh thái 3.0",
    "title": "Bài 86: Kinh Tế Xanh, Năng Lượng Tái Tạo & Phát Triển Bền Vững (可持续发展 • 新能源 • 碳中和)",
    "subtitle": "Chủ đề trọng tâm kinh tế – môi trường trong chuẩn HSK 3.0 mới",
    "grammarFormula": "可持续发展 (phát triển bền vững)  •  新能源 (năng lượng mới: 太阳能 mặt trời / 风能 gió)  •  平衡发展与环保 (cân bằng tăng trưởng và bảo vệ sinh thái)",
    "keyTakeaway": "Ghi nhớ bộ từ kinh tế – môi trường chuyên sâu: 生态平衡 (cân bằng sinh thái), 气候变化 (biến đổi khí hậu), 减少污染 (giảm ô nhiễm), 绿色出行 (di chuyển xanh — xe điện EV)!",
    "focusWords": [
      {
        "zh": "可持续发展",
        "pinyin": "kě chíxù fāzhǎn",
        "hanViet": "KHẢ TRÌ TỤC PHÁT TRIỂN",
        "meaning": "phát triển bền vững"
      },
      {
        "zh": "新能源",
        "pinyin": "xīn néngyuán",
        "hanViet": "TÂN NĂNG NGUYÊN",
        "meaning": "năng lượng mới / năng lượng sạch (xe điện, điện gió)"
      },
      {
        "zh": "生态平衡",
        "pinyin": "shēngtài pínghéng",
        "hanViet": "SINH THÁI BÌNH HÀNH",
        "meaning": "cân bằng hệ sinh thái"
      },
      {
        "zh": "排放 / 污染",
        "pinyin": "páifàng / wūrǎn",
        "hanViet": "BÀI PHÓNG / Ô NHIỄM",
        "meaning": "phát thải / ô nhiễm"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "如今街上的新能源汽车越来越多，这不仅减少了尾气排放，还大大降低了城市噪音污染。",
        "pinyin": "Rújīn jiēshang de xīn néngyuán qìchē yuèláiyuè duō, zhè bùjǐn jiǎnshǎo le wěiqì páifàng, hái dàdà jiàngdī le chéngshì zàoyīn wūrǎn.",
        "vi": "Ngày nay xe ô tô năng lượng mới trên phố càng ngày càng nhiều, điều này không chỉ giảm lượng khí thải ống xả mà còn giảm đáng kể ô nhiễm tiếng ồn đô thị."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "确实！发展经济绝不能以牺牲环境为代价，实现人与自然和谐共生才是可持续发展之道。",
        "pinyin": "Quèshí! Fāzhǎn jīngjì jué bù néng yǐ xīshēng huánjìng wéi dàijià, shíxiàn rén yǔ zìrán héxié gòngshēng cái shì kě chíxù fāzhǎn zhī dào.",
        "vi": "Quả thực vậy! Phát triển kinh tế tuyệt đối không thể đánh đổi bằng việc hy sinh môi trường, thực hiện con người và thiên nhiên chung sống hài hòa mới là con đường phát triển bền vững."
      }
    ],
    "exercises": [
      {
        "id": "l086-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe mẫu câu kinh điển về tăng trưởng xanh: '绝不能以牺牲环境为代价' — chữ 代价 (dàijià) mang nghĩa gì?",
        "promptZh": "以……为代价",
        "promptPinyin": "yǐ...wéi dàijià",
        "audioText": "以……为代价",
        "options": [
          {
            "id": "A",
            "text": "Đánh đổi cái giá phải trả ('Không thể lấy môi trường ra làm cái giá hy sinh đánh đổi!')",
            "pinyin": "cái giá phải trả / sự hy sinh",
            "note": "Chuẩn văn phong Band 8–9!"
          },
          {
            "id": "B",
            "text": "Giá bán giảm 50%",
            "pinyin": "giảm giá là 打折",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Thay thế chi phí sản xuất",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Phần thưởng vinh dự",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cấu trúc '以 A 为 B' trong văn viết: 以……为代价 (trả giá bằng...), 以……为基础 (lấy... làm nền tảng), 以……为荣 (lấy... làm vinh dự)!"
      },
      {
        "id": "l086-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Hoàn thiện câu phân tích quan hệ hài hòa giữa hai đối tượng: 'Con người cần tìm cách chung sống ___ cùng giới tự nhiên, không nên phá hoại sinh thái.'",
        "promptZh": "Hài hòa cộng sinh",
        "promptPinyin": "héxié gòngshēng",
        "audioText": "和谐相处 / 和谐共生 (chung sống hài hòa êm ấm)",
        "options": [
          {
            "id": "A",
            "text": "和谐相处 / 和谐共生 (chung sống hài hòa êm ấm)",
            "pinyin": "和谐 (héxié - hài hòa)",
            "note": "Chuẩn thuật ngữ môi trường HSK 3.0!"
          },
          {
            "id": "B",
            "text": "自相矛盾",
            "pinyin": "mâu thuẫn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "迫不及待",
            "pinyin": "nôn nóng",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "半途而废",
            "pinyin": "bỏ dở",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kết hợp danh từ với động từ tăng giảm cực hay: 减少排放 (giảm phát thải), 降低污染 (hạ mức ô nhiễm), 保护生态 (bảo vệ sinh thái), 开发新能源 (khai thác năng lượng sạch)!"
      },
      {
        "id": "l086-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Từ ghép mới '新能源汽车 (xe năng lượng mới — xe điện/hybrid)' dùng động từ nào để chỉ việc NẠP ĐIỆN cho xe tại trạm?",
        "promptZh": "Sạc điện (xe & điện thoại)",
        "promptPinyin": "chōngdiàn",
        "audioText": "充电 (chōngdiàn — 充电桩 = trụ sạc điện!)",
        "options": [
          {
            "id": "A",
            "text": "充电 (chōngdiàn — 充电桩 = trụ sạc điện!)",
            "pinyin": "充电",
            "note": "Cập nhật từ vựng giao thông xanh 3.0!"
          },
          {
            "id": "B",
            "text": "加油",
            "pinyin": "đổ xăng (cho xe xăng truyền thống)",
            "note": "Sai loại xe!"
          },
          {
            "id": "C",
            "text": "加电",
            "pinyin": "không nói *加电 cho xe điện",
            "note": "Sai collocation!"
          },
          {
            "id": "D",
            "text": "插水",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý: 充电 ngoài nghĩa sạc pin điện thoại/xe điện còn mang nghĩa bóng siêu hay là 'nạp thêm kiến thức' (给自己充充电)!"
      },
      {
        "id": "l086-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nghị luận về tầm quan trọng của năng lượng mặt trời và gió:",
        "promptVi": "Tận dụng đầy đủ năng lượng mặt trời và gió giúp thúc đẩy phát triển bền vững lâu dài.",
        "promptZh": "充分利用太阳能和风能，不仅能缓解能源危机，也有助于推动可持续发展。",
        "promptPinyin": "Chōngfèn lìyòng tàiyángnéng hé fēngnéng, yǒuzhùyú tuīdòng kě chíxù fāzhǎn.",
        "audioText": "充分利用太阳能和风能，不仅能缓解能源危机，也有助于推动可持续发展。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "充分利用太阳能和风能，",
            "pinyin": "Chōngfèn lìyòng tàiyángnéng hé fēngnéng,"
          },
          {
            "id": "c1",
            "zh": "不仅能缓解能源危机，",
            "pinyin": "bùjǐn néng huǎnjiě néngyuán wēijī,"
          },
          {
            "id": "c2",
            "zh": "也有助于推动",
            "pinyin": "yě yǒuzhùyú tuīdòng"
          },
          {
            "id": "c3",
            "zh": "可持续发展。",
            "pinyin": "kě chíxù fāzhǎn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "也有助于推动",
            "pinyin": "yě yǒuzhùyú tuīdòng"
          },
          {
            "id": "c1",
            "zh": "不仅能缓解能源危机，",
            "pinyin": "bùjǐn néng huǎnjiě néngyuán wēijī,"
          },
          {
            "id": "c3",
            "zh": "可持续发展。",
            "pinyin": "kě chíxù fāzhǎn."
          },
          {
            "id": "c0",
            "zh": "充分利用太阳能和风能，",
            "pinyin": "Chōngfèn lìyòng tàiyángnéng hé fēngnéng,"
          }
        ],
        "explanation": "Động từ 有助于 (yǒuzhùyú - góp phần có ích cho việc...) đứng gọn nhẹ hơn rất nhiều so với 对……有帮助 ở văn viết cao cấp!"
      },
      {
        "id": "l086-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Việc chuyển đổi sang lối sống ít carbon đòi hỏi sự chung tay nỗ lực từ cả chính phủ, doanh nghiệp lẫn từng cá nhân', chọn câu chuẩn:",
        "promptZh": "Liệt kê tam giác đồng thuận văn viết",
        "promptPinyin": "xūyào...gòngtóng nǔlì",
        "audioText": "向低碳生活方式转型，需要政府、企业与每位公民的共同努力。",
        "options": [
          {
            "id": "A",
            "text": "向低碳生活方式转型，需要政府、企业与每位公民的共同努力。",
            "pinyin": "向...转型 + 需要...与...共同努力",
            "note": "Chuẩn văn phong báo chí chính thống 100%!"
          },
          {
            "id": "B",
            "text": "转型生活低碳只要每个人就行。",
            "pinyin": "lạc nghĩa tam giác chủ thể",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "政府把低碳生活公民了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "公司不要碳了环保。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 转型 (zhuǎnxíng - chuyển đổi mô hình/chuyển mình) là từ cực hot trong các bài đọc kinh tế – xã hội HSK 3.0!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-087",
    "lessonNumber": 87,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Thương mại & Toàn cầu 3.0",
    "title": "Bài 87: Giao Thương Quốc Tế, Chuỗi Cung Ứng & Hợp Tác Đôi Bên Cùng Có Lợi (进出口 • 供应链 • 合作共赢)",
    "subtitle": "Ngôn ngữ thương mại đối ngoại Việt – Trung trong hợp tác kinh doanh 3.0",
    "grammarFormula": "达成合作协议 (ký kết thỏa thuận hợp tác)  •  合作共赢 (hợp tác cùng thắng)  •  进出口贸易 (xuất nhập khẩu)  •  拓展海外市场 (mở rộng thị trường nước ngoài)",
    "keyTakeaway": "Từ khóa xuất nhập khẩu rất cần cho người đi làm tiếng Trung: 进口 (nhập khẩu), 出口 (xuất khẩu), 海关 (hải quan), 签订合同 (ký kết hợp đồng), 供应链 (chuỗi cung ứng)!",
    "focusWords": [
      {
        "zh": "合作共赢",
        "pinyin": "hézuò gòngyíng",
        "hanViet": "HỢP TÁC CỘNG DOANH",
        "meaning": "hợp tác hai bên cùng thắng/cùng có lợi"
      },
      {
        "zh": "签订合同",
        "pinyin": "qiāndìng hétong",
        "hanViet": "THIÊM ĐÍNH HỢP ĐỒNG",
        "meaning": "ký kết hợp đồng chính thức"
      },
      {
        "zh": "供应链",
        "pinyin": "gōngyìngliàn",
        "hanViet": "CUNG ỨNG LIÊN",
        "meaning": "chuỗi cung ứng hàng hóa"
      },
      {
        "zh": "进出口",
        "pinyin": "jìnchūkǒu",
        "hanViet": "TIẾN XUẤT KHẨU",
        "meaning": "xuất nhập khẩu (进口 nhập ↔ 出口 xuất)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "近年来，越中两国在农产品进出口和电子制造业供应链方面的合作非常紧密！",
        "pinyin": "Jìnniánlái, Yuè-Zhōng liǎng guó zài nóngchǎnpǐn jìnchūkǒu hé diànzǐ zhìzàoyè gōngyìngliàn fāngmiàn de hézuò fēicháng jǐnmì!",
        "vi": "Những năm gần đây, hợp tác giữa hai nước Việt–Trung trong mảng xuất nhập khẩu nông sản và chuỗi cung ứng sản xuất điện tử rất khăng khít!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是的，双方秉持互利共赢的原则，昨天终于顺利签订了新一轮战略合作协议。",
        "pinyin": "Shì de, shuāngfāng bǐngchí hùlì gòngyíng de yuánzé, zuótiān zhōngyú shùnlì qiāndìng le xīn yì lún zhànlüè hézuò xiéyì.",
        "vi": "Đúng vậy, hai bên giữ vững nguyên tắc đôi bên cùng có lợi, hôm qua cuối cùng đã thuận lợi ký kết thỏa thuận hợp tác chiến lược vòng mới."
      }
    ],
    "exercises": [
      {
        "id": "l087-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định ĐÂU LÀ ĐẶC ĐIỂM CỦA '互利共赢 (hùlì gòngyíng)':",
        "promptZh": "合作共赢",
        "promptPinyin": "hézuò gòngyíng",
        "audioText": "合作共赢",
        "options": [
          {
            "id": "A",
            "text": "Hai bên hợp tác ĐỀU CÙNG CÓ LỢI (win–win) và phát triển lâu dài!",
            "pinyin": "Win–Win cùng thắng",
            "note": "Chuẩn 100% thuật ngữ kinh tế!"
          },
          {
            "id": "B",
            "text": "Chỉ một bên thắng bên kia lỗ",
            "pinyin": "là 零和博弈 (trò chơi tổng bằng 0)",
            "note": "Ngược hoàn toàn!"
          },
          {
            "id": "C",
            "text": "Không cho phép nhập khẩu",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Hủy bỏ thỏa thuận",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 赢 (yíng - chiến thắng) rất hay đi với 双赢 (hai bên thắng), 共赢 (tất cả cùng thắng)!"
      },
      {
        "id": "l087-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Phân biệt chuẩn từ chuyên ngành: 'Việt Nam ___ thanh long và sầu riêng sang thị trường Trung Quốc' dùng chữ nào?",
        "promptZh": "Xuất khẩu vs Nhập khẩu",
        "promptPinyin": "chūkǒu vs jìnkǒu",
        "audioText": "出口 (xuất hàng từ nước mình bán ra ngoài!) ↔ 进口 (nhập từ nước ngoài vào nước mình)",
        "options": [
          {
            "id": "A",
            "text": "出口 (xuất hàng từ nước mình bán ra ngoài!) ↔ 进口 (nhập từ nước ngoài vào nước mình)",
            "pinyin": "出口",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "进口 (nhập về VN)",
            "pinyin": "ngược chiều hàng hóa!",
            "note": "Sai chiều xuất-nhập"
          },
          {
            "id": "C",
            "text": "出国",
            "pinyin": "con người đi du lịch/học nước ngoài",
            "note": "Không dùng cho trái cây!"
          },
          {
            "id": "D",
            "text": "外贸",
            "pinyin": "chỉ danh từ ngoại thương chung",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ mẹo: Đứng ở đâu nhìn hàng hóa — Chạy RA khỏi cửa khẩu (出 + 口) = Xuất khẩu; Chạy VÀO cửa khẩu (进 + 口) = Nhập khẩu!"
      },
      {
        "id": "l087-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Trước khi ___ bản hợp đồng này, hai bên cần kiểm tra kỹ từng điều khoản một!', chọn động từ trang trọng nhất ghép với 合同:",
        "promptZh": "Ký kết hợp đồng chính thức",
        "promptPinyin": "qiāndìng / qiānshǔ",
        "audioText": "签订合同 / 签署协议 (trang trọng văn bản thương mại)",
        "options": [
          {
            "id": "A",
            "text": "签订合同 / 签署协议 (trang trọng văn bản thương mại)",
            "pinyin": "签订 / 签署",
            "note": "Chuẩn Bậc 8!"
          },
          {
            "id": "B",
            "text": "写合同",
            "pinyin": "chỉ hành động gõ/viết nháp chứ chưa mang tính ký kết pháp lý",
            "note": "Thiếu chính xác"
          },
          {
            "id": "C",
            "text": "看合同",
            "pinyin": "mới chỉ đọc xem",
            "note": "Chưa phải hành động ký"
          },
          {
            "id": "D",
            "text": "关合同",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong khẩu ngữ ngắn gọn nói 签合同 (ký hợp đồng); trong văn bản ký kết chính thức dùng 签订 hoặc 签署 (thỏa thuận, hiệp định)!"
      },
      {
        "id": "l087-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói về mở rộng thị trường quốc tế:",
        "promptVi": "Sản phẩm chất lượng cao của công ty đang từng bước mở rộng ra thị trường Đông Nam Á.",
        "promptZh": "公司的优质产品正在逐步拓展东南亚与国际市场。",
        "promptPinyin": "Gōngsī de yōuzhì chǎnpǐn zhèngzài zhúbù tuòzhǎn Dōngnányà shìchǎng.",
        "audioText": "公司的优质产品正在逐步拓展东南亚与国际市场。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "公司的优质产品",
            "pinyin": "Gōngsī de yōuzhì chǎnpǐn"
          },
          {
            "id": "c1",
            "zh": "正在逐步拓展",
            "pinyin": "zhèngzài zhúbù tuòzhǎn"
          },
          {
            "id": "c2",
            "zh": "东南亚与",
            "pinyin": "Dōngnányà yǔ"
          },
          {
            "id": "c3",
            "zh": "国际市场。",
            "pinyin": "guójì shìchǎng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "正在逐步拓展",
            "pinyin": "zhèngzài zhúbù tuòzhǎn"
          },
          {
            "id": "c0",
            "zh": "公司的优质产品",
            "pinyin": "Gōngsī de yōuzhì chǎnpǐn"
          },
          {
            "id": "c3",
            "zh": "国际市场。",
            "pinyin": "guójì shìchǎng."
          },
          {
            "id": "c2",
            "zh": "东南亚与",
            "pinyin": "Dōngnányà yǔ"
          }
        ],
        "explanation": "Chú ý cụm từ 优质产品 (sản phẩm chất lượng cao) và 逐步拓展 (từng bước mở rộng khai phá thị trường)!"
      },
      {
        "id": "l087-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Chuỗi cung ứng ổn định là nền tảng quan trọng giúp doanh nghiệp nâng cao sức cạnh tranh toàn cầu', chọn câu chuẩn nhất:",
        "promptZh": "Nền tảng chuỗi cung ứng",
        "promptPinyin": "wěndìng de gōngyìngliàn...",
        "audioText": "稳定的供应链是企业提升全球竞争力的重要基础。",
        "options": [
          {
            "id": "A",
            "text": "稳定的供应链是企业提升全球竞争力的重要基础。",
            "pinyin": "wěndìng de gōngyìngliàn...zhòngyào jīchǔ",
            "note": "Chuẩn mực văn phong kinh tế 3.0!"
          },
          {
            "id": "B",
            "text": "稳定供应很基础多竞争。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "公司竞争在供应链。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "如果供应链就竞争。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cụm cấu trúc danh từ hóa '……是……的重要基础 / 核心保障' giúp câu định nghĩa thương mại trở nên cực kỳ đanh thép!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-088",
    "lessonNumber": 88,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Khoa học & Vũ trụ 3.0",
    "title": "Bài 88: Vũ Trụ, Hàng Không & Không Gian • Phát Minh Đột Phá (航天员 • 空间站 • 探索未知 • 突破)",
    "subtitle": "Khám phá từ vựng khoa học vũ trụ chuẩn HSK 3.0",
    "grammarFormula": "探索宇宙奥秘 (khám phá bí ẩn vũ trụ)  •  发射卫星/火箭 (phóng vệ tinh/tên lửa)  •  技术突破 (đột phá kỹ thuật)  •  遥不可及 → 触手可及",
    "keyTakeaway": "Cặp hình tượng cực hay trong văn viết khoa học: 遥不可及 (xa vời vợi không với tới nổi) vs 触手可及 (đưa tay chạm tới ngay nhờ khoa học hiện đại)!",
    "focusWords": [
      {
        "zh": "航天员",
        "pinyin": "hángtiānyuán",
        "hanViet": "HÀNG THIÊN VIÊN",
        "meaning": "phi hành gia (du hành vũ trụ)"
      },
      {
        "zh": "空间站",
        "pinyin": "kōngjiānzhàn",
        "hanViet": "KHÔNG GIAN TRẠM",
        "meaning": "trạm vũ trụ không gian"
      },
      {
        "zh": "探索未知",
        "pinyin": "tànsuǒ wèizhī",
        "hanViet": "THÁM SÁCH VỊ TRI",
        "meaning": "khám phá những điều chưa biết"
      },
      {
        "zh": "突破瓶颈",
        "pinyin": "tūpò píngjǐng",
        "hanViet": "ĐỘT PHÁ BÌNH CẢNH",
        "meaning": "đột phá điểm nghẽn kỹ thuật"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "以前人们总觉得登上月球、在空间站生活是遥不可及的梦想，如今人类却实现了许多重大突破！",
        "pinyin": "Yǐqián rénmen zǒng juéde dēngshàng yuèqiú, zài kōngjiānzhàn shēnghuó shì yáobùkějí de mèngxiǎng, rújīn rénlèi què shíxiàn le xǔduō zhòngdà tūpò!",
        "vi": "Trước kia con người luôn nghĩ lên mặt trăng, sống trên trạm vũ trụ là giấc mơ xa vời vợi không thể với tới, nay nhân loại lại thực hiện được biết bao đột phá vĩ đại!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！每一次火箭顺利发射的背后，都凝聚着无数科学家和航天员日以继夜的心血！",
        "pinyin": "Duì! Měi yí cì huǒjiàn shùnlì fāshè de bèihòu, dōu níngjùzhe wúshù kēxuéjiā hé hángtiānyuán rìyǐjìyè de xīnxuè!",
        "vi": "Đúng vậy! Phía sau mỗi lần tên lửa phóng lên thành công đều kết tinh biết bao tâm huyết ngày đêm của vô số nhà khoa học và phi hành gia!"
      }
    ],
    "exercises": [
      {
        "id": "l088-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và giải thích sự khác biệt giữa '航空 (hángkōng)' và '航天 (hángtiān)':",
        "promptZh": "航空 vs 航天",
        "promptPinyin": "hàngkōng vs hángtiān",
        "audioText": "航空 vs 航天",
        "options": [
          {
            "id": "A",
            "text": "航空 = Hàng không dân dụng trong khí quyển (máy bay chở khách); 航天 = Hàng không VŨ TRỤ ngoài không gian (tên lửa/trạm không gian)!",
            "pinyin": "Khí quyển (空) vs Ngoài Vũ trụ (天)",
            "note": "Phân biệt cực chuẩn xác Band 8!"
          },
          {
            "id": "B",
            "text": "航空 bay lên sao Hỏa",
            "pinyin": "sai — sao Hỏa thuộc 航天!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai cùng nghĩa tàu ngầm",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "航天 là đi tàu hỏa",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Vì thế phi công lái máy bay chở khách gọi là 飞行员 (phi hành viên); còn phi hành gia bay ra ngoài vũ trụ tiếng Trung gọi là 航天员 (hoặc 宇航员)!"
      },
      {
        "id": "l088-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ cặp đối diễn tả 'trước đây tưởng xa tận chân trời không chạm tới nổi, nay đã ở ngay trước mắt':",
        "promptZh": "过去看似___的太空旅行，随着技术进步已不再只是幻想。",
        "promptPinyin": "xa vời không với tới được",
        "audioText": "遥不可及 (yáobùkějí — xa xăm không thể chạm tới)",
        "options": [
          {
            "id": "A",
            "text": "遥不可及 (yáobùkějí — xa xăm không thể chạm tới)",
            "pinyin": "遥不可及",
            "note": "Chuẩn 100%!"
          },
          {
            "id": "B",
            "text": "津津有味",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "雪中送炭",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "礼尚往来",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ đồng bộ đối nghĩa cực đẹp khi viết bài tiến bộ khoa học: 从遥不可及变成现实 (Từ chỗ xa vời vợi biến thành hiện thực)!"
      },
      {
        "id": "l088-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Sau lưng thành công đó KẾT TINH mồ hôi nước mắt của cả đội ngũ', động từ 'kết tinh / dồn tụ vào' chuẩn HSK 8 là:",
        "promptZh": "Động từ giàu hình ảnh văn học",
        "promptPinyin": "níngjùzhe (凝聚着)",
        "audioText": "凝聚着无数科研人员的心血。(Kết tinh / hội tụ tâm huyết)",
        "options": [
          {
            "id": "A",
            "text": "凝聚着无数科研人员的心血。(Kết tinh / hội tụ tâm huyết)",
            "pinyin": "凝聚着……心血",
            "note": "Văn phong cực kỳ giàu sức nặng!"
          },
          {
            "id": "B",
            "text": "打扫着心血",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "发烧着心血",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "画蛇添足着",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 心血 (tâm huyết) rất hay đi kèm hai động từ: 倾注了心血 (dồn hết tâm huyết vào) hoặc 凝聚着心血 (kết tinh tâm huyết)!"
      },
      {
        "id": "l088-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói về tinh thần khám phá vũ trụ của nhân loại:",
        "promptVi": "Nhân loại từ xưa tới nay chưa từng ngừng bước khám phá những bí ẩn chưa biết của vũ trụ.",
        "promptZh": "人类自古以来从未停止过对宇宙奥秘的深入探索。",
        "promptPinyin": "Rénlèi cónggǔ yǐlái cóngwèi tíngzhǐ guo duì yǔzhòu àomì de tànsuǒ.",
        "audioText": "人类自古以来从未停止过对宇宙奥秘的深入探索。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "人类自古以来",
            "pinyin": "Rénlèi zìgǔ yǐlái"
          },
          {
            "id": "c1",
            "zh": "从未停止过",
            "pinyin": "cóngwèi tíngzhǐ guo"
          },
          {
            "id": "c2",
            "zh": "对宇宙奥秘的",
            "pinyin": "duì yǔzhòu àomì de"
          },
          {
            "id": "c3",
            "zh": "深入探索。",
            "pinyin": "shēnrù tànsuǒ."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "人类自古以来",
            "pinyin": "Rénlèi zìgǔ yǐlái"
          },
          {
            "id": "c3",
            "zh": "深入探索。",
            "pinyin": "shēnrù tànsuǒ."
          },
          {
            "id": "c2",
            "zh": "对宇宙奥秘的",
            "pinyin": "duì yǔzhòu àomì de"
          },
          {
            "id": "c1",
            "zh": "从未停止过",
            "pinyin": "cóngwèi tíngzhǐ guo"
          }
        ],
        "explanation": "Phó từ trang trọng '从未 (chưa từng bao giờ)' thay cho 从来没有 giúp câu văn Bậc 8 cô đọng gấp đôi!"
      },
      {
        "id": "l088-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Sau hàng trăm lần thử nghiệm thất bại, nhóm nghiên cứu cuối cùng đã ĐỘT PHÁ ĐƯỢC điểm nghẽn kỹ thuật!', chọn câu chuẩn:",
        "promptZh": "Chinh phục đột phá kỹ thuật",
        "promptPinyin": "tūpò le jìshù píngjǐng",
        "audioText": "经过上百次实验失败后，研发团队终于突破了技术瓶颈！",
        "options": [
          {
            "id": "A",
            "text": "经过上百次实验失败后，研发团队终于突破了技术瓶颈！",
            "pinyin": "经过上百次...终于突破了技术瓶颈",
            "note": "Chuẩn từng thuật ngữ R&D 研发团队 / 瓶颈!"
          },
          {
            "id": "B",
            "text": "研发把技术撞坏了。",
            "pinyin": "sai nghĩa 'làm hỏng mất'!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "实验瓶颈半途而废。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "火箭没有因为突破。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 瓶颈 (nghĩa đen: cái cổ chai thắt lại; nghĩa bóng: nút thắt cổ chai/điểm nghẽn kìm hãm) dùng cực kỳ phổ biến trong khoa học & quản trị!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-089",
    "lessonNumber": 89,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Văn hóa & Truyền thống 3.0",
    "title": "Bài 89: Di Sản Văn Hóa, Trà Đạo, Thư Pháp & Tứ Đại Phát Minh (传统文化 • 传承 • 弘扬 • 博大精深)",
    "subtitle": "Diễn đạt sâu sắc bề dày văn hóa Trung Hoa & giá trị gìn giữ di sản truyền thống",
    "grammarFormula": "博大精深 (rộng lớn uyên thâm)  •  源远流长 (bắt nguồn từ lâu đời chảy dài tới nay)  •  代代相传 / 传承与创新 (kế thừa và đổi mới)",
    "keyTakeaway": "Từ kết hợp chuẩn nhất khi viết luận văn hóa HSK 7–9: 传承传统文化 (kế thừa văn hóa truyền thống) + 注入新活力 (thổi luồng sinh khí mới cho di sản)!",
    "focusWords": [
      {
        "zh": "博大精深",
        "pinyin": "bódà jīngshēn",
        "hanViet": "BÁC ĐẠI TINH THÂM",
        "meaning": "rộng lớn bao la và sâu sắc uyên thâm"
      },
      {
        "zh": "源远流长",
        "pinyin": "yuányuǎn liúcháng",
        "hanViet": "NGUYÊN VIỄN LƯU TRƯỜNG",
        "meaning": "lịch sử lâu đời truyền dài qua nhiều thế hệ"
      },
      {
        "zh": "传承与创新",
        "pinyin": "chuánchéng yǔ chuàngxīn",
        "hanViet": "TRUYỀN THỪA DỮ SÁNG TÂN",
        "meaning": "kế thừa truyền thống kết hợp sáng tạo mới"
      },
      {
        "zh": "四大发明",
        "pinyin": "sì dà fāmíng",
        "hanViet": "TỨ ĐẠI PHÁT MINH",
        "meaning": "Tứ đại phát minh (Giấy, In ấn, La bàn, Thuốc súng)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "中华传统文化源远流长、博大精深，无论是书法、茶道还是古代四大发明，都对世界产生了深远影响。",
        "pinyin": "Zhōnghuá chuántǒng wénhuà yuányuǎn liúcháng, bódà jīngshēn, wúlùn shì shūfǎ, chádào háishi gǔdài sì dà fāmíng, dōu duì shìjiè chǎnshēng le shēnyuǎn yǐngxiǎng.",
        "vi": "Văn hóa truyền thống Trung Hoa lâu đời sâu rộng uyên thâm, bất luận là thư pháp, trà đạo hay tứ đại phát minh cổ đại đều tạo ra ảnh hưởng sâu rộng cho thế giới."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！要让古老的文化被年轻人喜爱，关键在于如何将传统传承与现代生活巧妙地融合起来。",
        "pinyin": "Duì! Yào ràng gǔlǎo de wénhuà bèi niánqīngrén xǐhuan, guānjiàn zàiyú rúhé jiāng chuántǒng chuánchéng yǔ xiàndài shēnghuó qiǎomiào de rónghé qǐlái.",
        "vi": "Đúng vậy! Muốn văn hóa cổ xưa được giới trẻ yêu thích, mấu chốt nằm ở chỗ làm sao kết hợp khéo léo giữa kế thừa truyền thống và đời sống hiện đại."
      }
    ],
    "exercises": [
      {
        "id": "l089-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu giới thiệu văn hóa: '如何让传统非遗文化焕发出新的生机？' và hiểu chữ 将 (jiāng) ở đây tương đương từ nào?",
        "promptZh": "将传统与现代融合",
        "promptPinyin": "jiāng...rónghé",
        "audioText": "将传统与现代融合",
        "options": [
          {
            "id": "A",
            "text": "Chữ 将 (jiāng) trong văn viết Bậc 7–9 chính là phiên bản TRANG TRỌNG của chữ 把 (bǎ)!",
            "pinyin": "将 = 把 trong văn viết trang trọng",
            "note": "Mẹo vàng Bậc 8!"
          },
          {
            "id": "B",
            "text": "将 là món canh nóng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "将 chỉ luôn là tương lai 'sẽ'",
            "pinyin": "khi đi thẳng với danh từ 将A与B融合 là chữ 把 trang trọng!",
            "note": "Hai vai trò của 将!"
          },
          {
            "id": "D",
            "text": "将 là tên người",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Khi chuyển bài nói thành văn viết học thuật HSK 8, chỉ cần thay '把' thành '将' (将传统文化传承下去) là đẳng cấp câu văn tăng lên tức thì!"
      },
      {
        "id": "l089-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cặp thành ngữ ghép đôi KINH ĐIỂN NHẤT mô tả lịch sử lâu đời và nội hàm sâu sắc của một nền văn minh:",
        "promptZh": "中国茶文化___、___，既有技艺讲究，也蕴含处世哲学。",
        "promptPinyin": "lịch sử lâu đời & nội hàm uyên thâm",
        "audioText": "源远流长、博大精深",
        "options": [
          {
            "id": "A",
            "text": "源远流长、博大精深",
            "pinyin": "源远流长 / 博大精深",
            "note": "Cặp đôi vàng chuẩn HSK 8!"
          },
          {
            "id": "B",
            "text": "半途而废、画蛇添足",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "迫不及待、津津有味",
            "pinyin": "không dùng cho chiều sâu lịch sử nền văn hóa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "自相矛盾",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài trà đạo (茶道) và thư pháp (书法), còn có 陶瓷 (gốm sứ), 丝绸之路 (Con đường Tơ Lụa), 非物质文化遗产 (Di sản văn hóa phi vật thể)!"
      },
      {
        "id": "l089-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Chú trọng BẢO TỒN di sản cổ và KẾ THỪA tinh hoa cho thế hệ sau', cặp động từ tương ứng là gì?",
        "promptZh": "Phân biệt 保护/保存 vs 传承",
        "promptPinyin": "bǎohù / bǎocún vs chuánchéng",
        "audioText": "保护/保存文物 (bảo vệ giữ gìn vật thể) ↔ 传承文化精神 (kế thừa truyền lại tinh thần từ đời này sang đời khác)",
        "options": [
          {
            "id": "A",
            "text": "保护/保存文物 (bảo vệ giữ gìn vật thể) ↔ 传承文化精神 (kế thừa truyền lại tinh thần từ đời này sang đời khác)",
            "pinyin": "Bảo tồn vật thể vs Kế thừa tinh hoa",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "保护 nghĩa là làm hỏng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "传承 chỉ dùng cho đồ ăn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không phân biệt được",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 传 (truyền xuống cho hậu thế) + 承 (tiếp nối gánh vác từ tiền nhân) = 传承 (trao truyền & tiếp nối)!"
      },
      {
        "id": "l089-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nói về sự giao thoa văn hóa truyền thống và sáng tạo mới:",
        "promptVi": "Chỉ khi kết hợp khéo léo giữa kế thừa và sáng tạo thì văn hóa truyền thống mới có sức sống mới.",
        "promptZh": "只有将传承与创新巧妙结合起来，传统文化才会有新的生命力。",
        "promptPinyin": "Zhǐyǒu bǎ chuánchéng hé chuàngxīn jiéhé qǐlái, chuántǒng wénhuà cái yǒu xīn de shēngmìnglì.",
        "audioText": "只有将传承与创新巧妙结合起来，传统文化才会有新的生命力。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只有将传承与创新",
            "pinyin": "Zhǐyǒu jiāng chuánchéng yǔ chuàngxīn"
          },
          {
            "id": "c1",
            "zh": "巧妙结合起来，",
            "pinyin": "qiǎomiào jiéhé qǐlái,"
          },
          {
            "id": "c2",
            "zh": "传统文化才会有",
            "pinyin": "chuántǒng wénhuà cái huì yǒu"
          },
          {
            "id": "c3",
            "zh": "新的生命力。",
            "pinyin": "xīn de shēngmìnglì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "传统文化才会有",
            "pinyin": "chuántǒng wénhuà cái huì yǒu"
          },
          {
            "id": "c0",
            "zh": "只有将传承与创新",
            "pinyin": "Zhǐyǒu jiāng chuánchéng yǔ chuàngxīn"
          },
          {
            "id": "c3",
            "zh": "新的生命力。",
            "pinyin": "xīn de shēngmìnglì."
          },
          {
            "id": "c1",
            "zh": "巧妙结合起来，",
            "pinyin": "qiǎomiào jiéhé qǐlái,"
          }
        ],
        "explanation": "Dùng 与 (và trang trọng) + 将 (tương đương 把 trang trọng) + 巧妙结合 (kết hợp khéo léo) — câu điểm tối đa phần viết!"
      },
      {
        "id": "l089-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Quốc túy Kinh kịch và chữ Hán không chỉ là báu vật của người Hoa, mà còn góp phần làm phong phú kho tàng văn hóa nhân loại', chọn câu chuẩn:",
        "promptZh": "Giá trị di sản toàn cầu",
        "promptPinyin": "fēngfù le rénlèi wénhuà...",
        "audioText": "汉字不仅是中华文明的瑰宝，也极大丰富了人类文化宝库，影响十分深远。",
        "options": [
          {
            "id": "A",
            "text": "汉字不仅是中华文明的瑰宝，也极大丰富了人类文化宝库，影响十分深远。",
            "pinyin": "不仅...也极大丰富了...影响深远",
            "note": "Trang trọng, uyển chuyển chuẩn Band 8–9!"
          },
          {
            "id": "B",
            "text": "汉字只是中国的东西没关系世界。",
            "pinyin": "sai nghĩa & thô",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "京剧和汉字非常迫不及待。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "丰富很汉字对文化。",
            "pinyin": "sai vị trí loại từ 丰富",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chú ý chữ 丰富 khi đứng trước tân ngữ đóng vai ĐỘNG TỪ gây khiến ('làm phong phú thêm cho...': 丰富了我们的业余生活)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-090",
    "lessonNumber": 90,
    "band": 8,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Sức khỏe & Tâm lý 3.0",
    "title": "Bài 90: Y Học Cổ Truyền, Dưỡng Sinh & Cân Bằng Sức Khỏe Tinh Thần (养生 • 调理 • 减压 • 心态)",
    "subtitle": "Chủ đề sức khỏe toàn diện Thân – Tâm trong Giáo trình HSK 3.0 hiện đại",
    "grammarFormula": "劳逸结合 (làm việc và nghỉ ngơi kết hợp hài hòa)  •  缓解压力 (xả giải tỏa áp lực)  •  保持积极乐观的心态 (giữ tâm thế tích cực lạc quan)",
    "keyTakeaway": "Từ khóa tâm lý học hiện đại rất hay thi Band 8–9: 情绪稳定 (cảm xúc ổn định), 焦虑 (lo âu), 失眠 (mất ngủ), 自我调节 (tự điều chỉnh bản thân)!",
    "focusWords": [
      {
        "zh": "劳逸结合",
        "pinyin": "láoyì jiéhé",
        "hanViet": "LAO DẬT KẾT HỢP",
        "meaning": "cân bằng hài hòa giữa làm việc và nghỉ ngơi"
      },
      {
        "zh": "缓解压力",
        "pinyin": "huǎnjiě yālì",
        "hanViet": "HOÃN GIẢI ÁP LỰC",
        "meaning": "giảm bớt, giải tỏa áp lực căng thẳng"
      },
      {
        "zh": "心态",
        "pinyin": "xīntài",
        "hanViet": "TÂM THÁI",
        "meaning": "tâm thế, thái độ tinh thần nhìn nhận cuộc sống"
      },
      {
        "zh": "调理",
        "pinyin": "tiáolǐ",
        "hanViet": "ĐIỀU LÝ",
        "meaning": "điều dưỡng chăm sóc hồi phục sức khỏe từ từ"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "最近加班太多我老是失眠，医生说光吃安眠药不行，还得靠慢慢调理和规律作息！",
        "pinyin": "Zuìjìn jiābān tài duō wǒ lǎoshi shīmián, yīshēng shuō guāng chī ānmiányào bù xíng, hái děi kào mànmàn tiáolǐ hé guīlǜ zuòxī!",
        "vi": "Dạo này tăng ca nhiều quá mình cứ bị mất ngủ hoài, bác sĩ bảo chỉ uống thuốc ngủ thôi không ổn đâu, còn phải dựa vào điều dưỡng từ từ và sinh hoạt điều độ nữa!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "是啊！工作再忙也要懂得劳逸结合，偶尔听音乐、喝杯热茶缓解压力，保持乐观的心态最重要！",
        "pinyin": "Shì a! Gōngzuò zài máng yě yào dǒngde láoyì jiéhé, ǒu'ěr tīng yīnyuè, hē bēi rè chá huǎnjiě yālì, bǎochí lèguān de xīntài zuì zhòngyào!",
        "vi": "Đúng đấy! Công việc bận mấy cũng phải biết kết hợp làm và nghỉ hài hòa, thỉnh thoảng nghe nhạc, uống tách trà nóng xả stress, giữ tâm thế lạc quan là quan trọng nhất!"
      }
    ],
    "exercises": [
      {
        "id": "l090-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe lời khuyên giữ sức khỏe: '做事要讲究劳逸结合，不能一味熬夜' — nghĩa của '劳' và '逸' trong thành ngữ là gì?",
        "promptZh": "劳逸结合",
        "promptPinyin": "láoyì jiéhé",
        "audioText": "劳逸结合",
        "options": [
          {
            "id": "A",
            "text": "劳 = Lao động làm việc | 逸 = Nghỉ ngơi thư giãn an nhàn → Kết hợp hài hòa làm và nghỉ!",
            "pinyin": "Làm việc (劳) + Nghỉ ngơi (逸)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Hai chữ đều nghĩa làm việc quần quật",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Nghĩa là ăn chay",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là tập tạ nặng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Từ 劳逸结合 dùng cực kỳ đắt giá khi khuyên sếp/đồng nghiệp/bạn học đang ôn thi quá sức!"
      },
      {
        "id": "l090-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn ĐÚNG động từ kết hợp với danh từ '压力 (áp lực)' khi nói muốn làm cho căng thẳng nhẹ bớt đi:",
        "promptZh": "周末去森林公园散步，非常有助于___工作带来的精神压力。",
        "promptPinyin": "làm dịu/giảm bớt áp lực",
        "audioText": "缓解 (hoặc 减轻 — làm dịu nhẹ, giải tỏa bớt căng thẳng áp lực!)",
        "options": [
          {
            "id": "A",
            "text": "缓解 (hoặc 减轻 — làm dịu nhẹ, giải tỏa bớt căng thẳng áp lực!)",
            "pinyin": "缓解 / 减轻",
            "note": "Chuẩn collocation HSK 8!"
          },
          {
            "id": "B",
            "text": "解决 (chỉ giải quyết vấn đề bài toán — ít dùng ghép *解决压力 bằng 缓解/释放压力)",
            "pinyin": "kém chuẩn collocation bằng 缓解!",
            "note": "Dùng 缓解 / 减轻 / 释放 (giải phóng) mới chuẩn!"
          },
          {
            "id": "C",
            "text": "发生",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "养成",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ luôn bộ kết hợp vàng với 压力: 承受压力 (chịu áp lực), 缓解/释放压力 (xả stress), 面临巨大压力 (đối mặt áp lực lớn)!"
      },
      {
        "id": "l090-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Ánh mắt của y học cổ truyền (中医) không chỉ trị triệu chứng bên ngoài mà còn chú trọng điều dưỡng gốc rễ bên trong (治本)' — '规律作息 (guīlǜ zuòxī)' nghĩa là gì?",
        "promptZh": "Thuật ngữ lối sống lành mạnh",
        "promptPinyin": "guīlǜ zuòxī",
        "audioText": "Giờ giấc làm việc – ngủ nghỉ (作息) đều đặn có quy luật khoa học!",
        "options": [
          {
            "id": "A",
            "text": "Giờ giấc làm việc – ngủ nghỉ (作息) đều đặn có quy luật khoa học!",
            "pinyin": "sinh hoạt làm–nghỉ điều độ có giờ giấc",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Tập làm toán logic",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Chỉ uống thuốc bắc",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Ngủ ngày cày đêm",
            "pinyin": "đó là 熬夜 (thức đêm) — trái nghĩa!",
            "note": "Ngược lại"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 作 (làm việc thức dậy ban ngày) + 息 (nghỉ ngơi đi ngủ) = 作息 (nhịp sinh hoạt hàng ngày)!"
      },
      {
        "id": "l090-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu triết lý sống lạc quan chuẩn Band 8:",
        "promptVi": "Điều thực sự quyết định cảm giác hạnh phúc của một người thường nằm ở tâm thế của chính họ.",
        "promptZh": "真正决定一个人幸福感的，往往是他自己的心态。",
        "promptPinyin": "Zhēnzhèng juédìng yí gè rén xìngfú gǎn de, wǎngwǎng shì tā zìjǐ de xīntài.",
        "audioText": "真正决定一个人幸福感的，往往是他自己的心态。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "真正决定",
            "pinyin": "Zhēnzhèng juédìng"
          },
          {
            "id": "c1",
            "zh": "一个人幸福感的，",
            "pinyin": "yí gè rén xìngfúgǎn de,"
          },
          {
            "id": "c2",
            "zh": "往往是",
            "pinyin": "wǎngwǎng shì"
          },
          {
            "id": "c3",
            "zh": "他自己的心态。",
            "pinyin": "tā zìjǐ de xīntài."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "真正决定",
            "pinyin": "Zhēnzhèng juédìng"
          },
          {
            "id": "c2",
            "zh": "往往是",
            "pinyin": "wǎngwǎng shì"
          },
          {
            "id": "c3",
            "zh": "他自己的心态。",
            "pinyin": "tā zìjǐ de xīntài."
          },
          {
            "id": "c1",
            "zh": "一个人幸福感的，",
            "pinyin": "yí gè rén xìngfúgǎn de,"
          }
        ],
        "explanation": "Cụm danh từ chủ ngữ kiểu '……的，是……' rất mạnh để nhấn mạnh triết lý sống sâu sắc!"
      },
      {
        "id": "l090-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Chỉ dựa vào (光靠) thuốc men mà không thay đổi thói quen sinh hoạt xấu thì rất khó trị dứt điểm căn bệnh', chọn câu chuẩn nhất:",
        "promptZh": "Lập luận sắc bén bằng 光靠",
        "promptPinyin": "guāng kào...bù xíng",
        "audioText": "只/光靠药物而不改变不良作息习惯，很难彻底治好。",
        "options": [
          {
            "id": "A",
            "text": "只/光靠药物而不改变不良作息习惯，很难彻底治好。",
            "pinyin": "光靠...而不改变...很难...",
            "note": "Cấu trúc '光靠 A 而不 B' siêu gọn sắc nét Band 8!"
          },
          {
            "id": "B",
            "text": "光照太阳吃药很好。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "因为没有作息药物不治。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "彻底吃药休息不了。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 光 ở đây là PHÓ TỪ khẩu ngữ-văn viết nghĩa là 'chỉ dựa vào mỗi...' (tương đương 单靠 / 只靠): 光说不做是不行的 (Chỉ nói suông mà không làm thì không được đâu)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-091",
    "lessonNumber": 91,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Dịch thuật Trung–Việt 3.0",
    "title": "Bài 91: Kỹ Thuật Dịch Thuật #1 — Thoát Bẫy 'Dịch Hán–Việt Máy Móc' (进行 / 积极 / 开展 / 培养)",
    "subtitle": "Dịch chuẩn người Việt nói thay vì bê nguyên âm Hán–Việt thô cứng trong văn bản hành chính & tin tức",
    "grammarFormula": "进行 + Động từ (đừng dịch cứng 'tiến hành...')  |  培养 (đừng dịch cứng 'bồi dưỡng' khi nói trồng cây/rèn kỹ năng!)  |  积极 (tùy văn cảnh dịch: hăng hái / tích cực / chủ động / lạc quan)",
    "keyTakeaway": "QUY TẮC DỊCH BẬC 9 HSK 3.0: Gặp những 'động từ rỗng' tiếng Trung như 进行讨论, 给予支持, 作出贡献 — tiếng Việt dịch mượt thành động từ trực tiếp: 'thảo luận / bàn bạc', 'hỗ trợ', 'đóng góp' cho đỡ nặng nề!",
    "focusWords": [
      {
        "zh": "进行 + V",
        "pinyin": "jìnxíng + V",
        "hanViet": "TIẾN HÀNH",
        "meaning": "thực hiện việc gì (dịch thoáng: trực tiếp hóa thành động từ Việt!)"
      },
      {
        "zh": "发挥作用",
        "pinyin": "fāhuī zuòyòng",
        "hanViet": "PHÁT HUY TÁC DỤNG",
        "meaning": "phát huy hiệu quả / đóng vai trò quan trọng"
      },
      {
        "zh": "培养兴趣",
        "pinyin": "péiyǎng xìngqù",
        "hanViet": "BỒI DƯỠNG HỨNG THÚ",
        "meaning": "nuôi dưỡng niềm yêu thích / rèn luyện kỹ năng"
      },
      {
        "zh": "深入交流",
        "pinyin": "shēnrù jiāoliú",
        "hanViet": "THÂM NHẬP GIAO LƯU",
        "meaning": "trao đổi sâu rộng"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "两国代表昨天就文化教育合作项目进行了深入友好的交流。",
        "pinyin": "Liǎng guó dàibiǎo zuótiān jiù wénhuà jiàoyù hézuò xiàngmù jìnxíng le shēnrù yǒuhǎo de jiāoliú.",
        "vi": "Đại diện hai nước hôm qua đã trao đổi sâu rộng, hữu nghị về dự án hợp tác văn hóa giáo dục. (KHÔNG dịch cứng là 'đã tiến hành giao lưu'!)"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "新教材非常注重培养学生在实际生活中灵活运用汉语的能力。",
        "pinyin": "Xīn jiàocái fēicháng zhùzhòng péiyǎng xuésheng zài shíjì shēnghuó zhōng línghuó yùnyòng Hànyǔ de nénglì.",
        "vi": "Giáo trình mới rất chú trọng rèn luyện cho học viên khả năng vận dụng linh hoạt tiếng Hán trong đời sống thực tế."
      }
    ],
    "exercises": [
      {
        "id": "l091-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu hành chính: '我们将对方案进行全面优化' — cách dịch sang tiếng Việt ĐẠT ĐIỂM TỐI ĐA (chuẩn Bậc 9) là gì?",
        "promptZh": "进行全面优化",
        "promptPinyin": "jìnxíng quánmiàn yōuhuà",
        "audioText": "进行全面优化",
        "options": [
          {
            "id": "A",
            "text": "'Chúng tôi sẽ tối ưu hóa toàn diện phương án.' (Thoát khỏi chữ 'tiến hành' nặng nề!)",
            "pinyin": "dịch mượt: tối ưu hóa toàn diện",
            "note": "Chuẩn dịch thuật Bậc 9!"
          },
          {
            "id": "B",
            "text": "Chúng tôi tương lai đối với phương án tiến hành hoàn toàn ưu hóa.",
            "pinyin": "dịch word-by-word cực kỳ tối nghĩa!",
            "note": "Lỗi dịch máy kinh điển!"
          },
          {
            "id": "C",
            "text": "Chúng tôi hủy bỏ phương án ngay.",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Chúng tôi viết lại từ đầu.",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong tiếng Trung, động từ hình thức 进行/加以/予以 làm tăng nhịp cân xứng câu khi đi với danh-động từ dài; dịch sang tiếng Việt bỏ 'tiến hành' đi câu nghe tự nhiên gấp 10 lần!"
      },
      {
        "id": "l091-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chữ '积极 (jījí)' trong từng ngữ cảnh khác nhau cần thoát nghĩa Hán–Việt sao cho chuẩn xác nhất? Chọn cặp dịch CHÍNH XÁC nhất:",
        "promptZh": "他积极参与活动 / 保持积极心态 / 起到积极作用",
        "promptPinyin": "đa nghĩa từ 积极",
        "audioText": "Hăng hái tham gia / Giữ tinh thần lạc quan / Mang lại tác động tích cực!",
        "options": [
          {
            "id": "A",
            "text": "Hăng hái tham gia / Giữ tinh thần lạc quan / Mang lại tác động tích cực!",
            "pinyin": "hăng hái • lạc quan • tích cực",
            "note": "Dịch giả chuyên nghiệp Band 9!"
          },
          {
            "id": "B",
            "text": "Mọi câu đều chép nguyên 1 chữ 'tích cực'",
            "pinyin": "nghe cứng nhắc với 'tích cực tham gia hoạt động' còn tạm, sang 'tâm thế tích cực' vẫn dùng được nhưng 'tiết trời/bệnh tích cực' thì sai",
            "note": "Cần biến hóa linh hoạt!"
          },
          {
            "id": "C",
            "text": "Nghĩa là bị động tiêu cực",
            "pinyin": "trái nghĩa!",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là tức giận",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cũng cần cảnh giác các từ 'giả bạn thân' Hán–Việt: 表面 (bề ngoài chứ không phải bề mặt toán học mọi lúc), 勉强 (miễn cưỡng / tạm bợ), 高大上 (sang chảnh xịn sò)!"
      },
      {
        "id": "l091-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Dịch sang tiếng Việt tự nhiên cụm: '家长应该从小【培养】孩子的独立意识' — từ 培养 nên dịch là gì?",
        "promptZh": "Dịch chuẩn chữ 培养",
        "promptPinyin": "péiyǎng = rèn luyện / nuôi dưỡng",
        "audioText": "'Cha mẹ nên RÈN LUYỆN / NUÔI DƯỠNG tính tự lập cho con từ nhỏ.' (Không dùng 'bồi dưỡng kiến thức' khi nói về tính cách/thói quen!)",
        "options": [
          {
            "id": "A",
            "text": "'Cha mẹ nên RÈN LUYỆN / NUÔI DƯỠNG tính tự lập cho con từ nhỏ.' (Không dùng 'bồi dưỡng kiến thức' khi nói về tính cách/thói quen!)",
            "pinyin": "nuôi dưỡng / rèn luyện thói quen",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Bồi dưỡng ý thức độc lập",
            "pinyin": "nghe giống bồi dưỡng học sinh giỏi!",
            "note": "Kém tự nhiên tiếng Việt"
          },
          {
            "id": "C",
            "text": "Trồng trọt ý thức",
            "pinyin": "nghĩa đen",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thu hoạch ý thức",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Người Việt dùng từ 'bồi dưỡng' cho học sinh giỏi hoặc ăn uống bồi bổ; còn 培养 trong tiếng Trung nghĩa rộng là nuôi nấng cây trồng (培养细菌), rèn luyện thói quen/năng lực (培养习惯/能力)!"
      },
      {
        "id": "l091-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu cấu trúc trang trọng sử dụng 进行 và 深入:",
        "promptVi": "Các chuyên gia đã tiến hành đánh giá khoa học và toàn diện đối với dữ liệu thí nghiệm mới nhất.",
        "promptZh": "专家们对最新实验数据进行了科学而全面的专业评估。",
        "promptPinyin": "Zhuānjiāmen duì zuìxīn shíyàn shùjù jìnxíng le kēxué quánmiàn de pínggū.",
        "audioText": "专家们对最新实验数据进行了科学而全面的专业评估。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "专家们对最新实验数据",
            "pinyin": "Zhuānjiāmen duì zuìxīn shíyàn shùjù"
          },
          {
            "id": "c1",
            "zh": "进行了",
            "pinyin": "jìnxíng le"
          },
          {
            "id": "c2",
            "zh": "科学而全面的",
            "pinyin": "kēxué ér quánmiàn de"
          },
          {
            "id": "c3",
            "zh": "专业评估。",
            "pinyin": "zhuānyè pínggū."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "进行了",
            "pinyin": "jìnxíng le"
          },
          {
            "id": "c3",
            "zh": "专业评估。",
            "pinyin": "zhuānyè pínggū."
          },
          {
            "id": "c0",
            "zh": "专家们对最新实验数据",
            "pinyin": "Zhuānjiāmen duì zuìxīn shíyàn shùjù"
          },
          {
            "id": "c2",
            "zh": "科学而全面的",
            "pinyin": "kēxué ér quánmiàn de"
          }
        ],
        "explanation": "Khi dịch ngược từ Việt → Trung chuẩn Bậc 9, đưa tính từ mô tả hành động lên làm định ngữ trước danh từ sau 进行 (进行了深入的讨论)!"
      },
      {
        "id": "l091-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi sẽ nỗ lực HẾT SỨC để góp phần tạo nên thành công chung của dự án', câu tiếng Trung chuẩn ngoại giao là:",
        "promptZh": "Cấu trúc đóng góp trang trọng",
        "promptPinyin": "wèi...zuòchū gòngxiàn",
        "audioText": "我会竭尽全力，为项目的整体成功贡献自己的一份力量！",
        "options": [
          {
            "id": "A",
            "text": "我会竭尽全力，为项目的整体成功贡献自己的一份力量！",
            "pinyin": "竭尽全力 + 为...贡献力量",
            "note": "Chuẩn mực phát ngôn Bậc 9!"
          },
          {
            "id": "B",
            "text": "我会做功成功在项目。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "进行项目我的力量全。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "项目成功谢谢我。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cụm 贡献一份力量 (đóng góp một phần sức lực) và 作出贡献 (có những đóng góp) luôn làm người nghe Trung Quốc cảm thấy cực kỳ lịch thiệp!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-092",
    "lessonNumber": 92,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Dịch thuật Trung–Việt 3.0",
    "title": "Bài 92: Kỹ Thuật Dịch Thuật #2 — Giải Mã Định Ngữ Dài Khủng Có Nhiều Chữ '的' (长定语拆译法)",
    "subtitle": "Cách đọc hiểu và dịch trôi chảy những câu dài 40 chữ của báo chí & hợp đồng HSK 3.0!",
    "grammarFormula": "[Định ngữ dài 20–30 chữ mô tả] + 的 + [DANH TỪ TRUNG TÂM]  →  Khi dịch sang tiếng Việt: ĐỌC TÌM DANH TỪ SAU CHỮ 的 CUỐI CÙNG TRƯỚC, rồi nối chữ 'mà / được / có...' ngược lại!",
    "keyTakeaway": "BÍ QUYẾT ĐỌC NHANH ĐỀ BẬC 8–9: Gặp câu dài dằng dặc, gạch chân ngay chữ '的' cuối cùng trước cụm động từ chính — toàn bộ khúc phía trước chỉ dùng để trang điểm cho 1 danh từ đứng ngay sau nó thôi!",
    "focusWords": [
      {
        "zh": "……的现象",
        "pinyin": "...de xiànxiàng",
        "hanViet": "HIỆN TƯỢNG",
        "meaning": "hiện tượng mà... (trung tâm ngữ cuối cùng)"
      },
      {
        "zh": "……的措施",
        "pinyin": "...de cuòshī",
        "hanViet": "THỐ THỈ",
        "meaning": "những biện pháp (nhằm giải quyết...)"
      },
      {
        "zh": "所 + V + 的",
        "pinyin": "suǒ...de",
        "hanViet": "SỞ...ĐÍCH",
        "meaning": "những gì mà ai đó đã làm/nêu (ví dụ: 所带来的影响)"
      },
      {
        "zh": "日益增长的",
        "pinyin": "rìyì zēngzhǎng de",
        "hanViet": "NHẬT ÍCH TĂNG TRƯỞNG",
        "meaning": "ngày một gia tăng (rất hay gặp trong định ngữ dài)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "为了解决城市早高峰期间日益严重的交通拥堵问题，市政府出台了一系列新措施。",
        "pinyin": "Wèile jiějué chéngshì zǎo gāofēng qījiān rìyì yánzhòng de jiāotōng yōngdǔ wèntí, shìzhèngfǔ chūtái le yí xìliè xīn cuòshī.",
        "vi": "Để giải quyết vấn nạn ùn tắc giao thông ngày càng nghiêm trọng vào giờ cao điểm sáng ở đô thị, chính quyền thành phố đã ban hành hàng loạt biện pháp mới."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "老师刚才在课堂上所讲到的那些学习技巧，对我应对接下来的九级考试特别管用！",
        "pinyin": "Lǎoshī gāngcái zài kètáng shàng suǒ jiǎngdào de nàxiē xuéxí jìqiǎo, duì wǒ yìngduì jiēxiàlái de jiǔ jí kǎoshì tèbié guǎnyòng!",
        "vi": "Những bí kíp học tập mà cô giáo vừa nhắc tới trên lớp lúc nãy đặc biệt hữu dụng đối với tôi khi đối mặt kỳ thi Cấp 9 sắp tới!"
      }
    ],
    "exercises": [
      {
        "id": "l092-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe cụm định ngữ 22 chữ sau và tìm RA ĐÂU LÀ DANH TỪ CHÍNH CỐT LÕI: '最近几年在年轻人当中非常流行的一种新型生活方式'",
        "promptZh": "一种新型生活方式",
        "promptPinyin": "tìm trung tâm ngữ sau chữ 的 cuối",
        "audioText": "一种新型生活方式",
        "options": [
          {
            "id": "A",
            "text": "Cách sống kiểu mới (新型生活方式) — đứng sau chữ 的 cuối cùng!",
            "pinyin": "生活方式 (lối sống)",
            "note": "Giải mã câu dài trong 1 giây!"
          },
          {
            "id": "B",
            "text": "最近几年 (mấy năm gần đây)",
            "pinyin": "chỉ thời gian trong định ngữ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "年轻人 (giới trẻ)",
            "pinyin": "chỉ đối tượng trong định ngữ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "非常流行 (rất thịnh hành)",
            "pinyin": "tính chất trong định ngữ",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ quy luật ngược: Tiếng Trung đi từ TẢ sang HỮU (Mọi chi tiết → 的 → Lõi); Dịch Việt đi ngược từ LÕI → sang MÀ/ĐANG/TỪNG (Một lối sống mới + đang cực kỳ thịnh hành + trong giới trẻ + những năm gần đây)!"
      },
      {
        "id": "l092-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Hoàn thiện khung định ngữ học thuật hay dùng trong bài đọc Bậc 8–9: 'Tất cả những ảnh hưởng mà biến đổi khí hậu GÂY RA':",
        "promptZh": "气候变化___带来的深远影响",
        "promptPinyin": "trợ từ cổ 所 kết hợp 的",
        "audioText": "所 (气候变化所带来的影响 — nhấn danh từ 'những gì mà... mang lại')",
        "options": [
          {
            "id": "A",
            "text": "所 (气候变化所带来的影响 — nhấn danh từ 'những gì mà... mang lại')",
            "pinyin": "所 + Động từ + 的 + N",
            "note": "Chuẩn mực 100% HSK 8–9!"
          },
          {
            "id": "B",
            "text": "把",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "比",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "连",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Gặp '所' kẹp trước động từ rồi kết thúc bằng '的 + N' (比如: 他所做的一切 = Tất cả những gì anh ấy đã làm; 大家所关心的问题 = Vấn đề mà mọi người quan tâm) là dấu hiệu của câu chuẩn Bậc 7–9!"
      },
      {
        "id": "l092-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong 4 cách ngắt cụm của: '他在中国留学期间认识的好朋友的爸爸', người này thực chất là AI?",
        "promptZh": "Chuỗi sở hữu lồng nhiều tầng",
        "promptPinyin": "Bạn thân -> Bố của bạn thân",
        "audioText": "LÀ BỐ của người bạn thân (người mà anh ấy quen hồi du học ở Trung Quốc)!",
        "options": [
          {
            "id": "A",
            "text": "LÀ BỐ của người bạn thân (người mà anh ấy quen hồi du học ở Trung Quốc)!",
            "pinyin": "Cấp cuối cùng ở sau 的 cuối = Bố!",
            "note": "Chuẩn tuyệt đối!"
          },
          {
            "id": "B",
            "text": "Chính là bản thân anh ấy",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Là thầy giáo du học",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Là người bạn thân",
            "pinyin": "sai — còn thêm chữ '的爸爸' ở tận cùng!",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Gặp bài đọc hiểu thích gài bẫy hỏi '这个人是谁?', chỉ cần khoanh đúng chữ ở TẬN CÙNG SAU ĐÍT CHỮ 的 CUỐI là ăn chắc đáp án đúng!"
      },
      {
        "id": "l092-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép định ngữ dài hoàn chỉnh mô tả một giải pháp thực tiễn:",
        "promptVi": "Biện pháp hiệu quả mà chính phủ vừa ban hành gần đây đã cải thiện rõ rệt chất lượng không khí.",
        "promptZh": "政府最近颁布的这项有效措施明显改善了空气质量。",
        "promptPinyin": "Zhèngfǔ zuìjìn bānbù de yǒuxiào cuòshī míngxiǎn gǎishàn le kōngqì zhìliàng.",
        "audioText": "政府最近颁布的这项有效措施明显改善了空气质量。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "政府最近颁布的",
            "pinyin": "Zhèngfǔ zuìjìn bānbù de"
          },
          {
            "id": "c1",
            "zh": "这项有效措施",
            "pinyin": "zhè xiàng yǒuxiào cuòshī"
          },
          {
            "id": "c2",
            "zh": "明显改善了",
            "pinyin": "míngxiǎn gǎishàn le"
          },
          {
            "id": "c3",
            "zh": "空气质量。",
            "pinyin": "kōngqì zhìliàng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "明显改善了",
            "pinyin": "míngxiǎn gǎishàn le"
          },
          {
            "id": "c3",
            "zh": "空气质量。",
            "pinyin": "kōngqì zhìliàng."
          },
          {
            "id": "c1",
            "zh": "这项有效措施",
            "pinyin": "zhè xiàng yǒuxiào cuòshī"
          },
          {
            "id": "c0",
            "zh": "政府最近颁布的",
            "pinyin": "Zhèngfǔ zuìjìn bānbù de"
          }
        ],
        "explanation": "Chữ 这项 (khoản/biện pháp này — lượng từ 项 cho điều khoản/chính sách) đặt ngay sau chữ 的 nối vào 措施 cực kỳ chuẩn văn bản pháp quy!"
      },
      {
        "id": "l092-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Đây là công trình nghiên cứu khoa học mà hàng trăm chuyên gia đã mất năm năm mới hoàn thành được', dịch ngược chuẩn định ngữ Tiếng Trung:",
        "promptZh": "Đặt vế 'mất 5 năm hoàn thành' lên TRƯỚC 的",
        "promptPinyin": "shàngbǎi wèi zhuānjiā huā le...",
        "audioText": "这是上百位专家花了五年时间才完成的科研成果。",
        "options": [
          {
            "id": "A",
            "text": "这是上百位专家花了五年时间才完成的科研成果。",
            "pinyin": "上百位专家花了五年时间才完成的 + 科研成果",
            "note": "Chuẩn mực dịch thuật 100/100 điểm!"
          },
          {
            "id": "B",
            "text": "这是科研成果上百位专家五年完成了。",
            "pinyin": "trật tự tiếng Việt đặt trung tâm ngữ lên đầu",
            "note": "Sai hoàn toàn!"
          },
          {
            "id": "C",
            "text": "五年完成了这是专家成果的。",
            "pinyin": "loạn từ",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "科研完成把专家五年。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Luyện kỹ năng 'nhét toàn bộ mệnh đề dài ra trước 的 + danh từ cuối' giúp bạn viết tiếng Trung tự nhiên như người bản địa!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-093",
    "lessonNumber": 93,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Dịch thuật Trung–Việt 3.0",
    "title": "Bài 93: Ngữ Pháp Tin Tức & Câu Mở Đầu Không Chủ Ngữ ('据悉 • 据报道 • 值得注意的是 • 由此可见')",
    "subtitle": "Đọc vanh vách bản tin thời sự, thông cáo báo chí & đề đọc hiểu Band 8–9!",
    "grammarFormula": "据悉 (jùxī - Được biết rằng)  •  据报道 / 据统计 (Theo đưa tin / Theo thống kê)  •  值得注意的是 (Điều đáng chú ý là)  •  由此可见 (Từ đó có thể thấy rằng)",
    "keyTakeaway": "CẤM GỘP CHỦ NGỮ CÁ NHÂN PHÍA TRƯỚC CỤM NÀY: Tin tức luôn mở thẳng bằng '据报道，……' hoặc '值得注意的是，……' — không nói '*我据报道'!",
    "focusWords": [
      {
        "zh": "据悉 / 据报道",
        "pinyin": "jùxī / jù bàodào",
        "hanViet": "CỨ TẤT / CỨ BÁO ĐẠO",
        "meaning": "theo như được biết / theo nguồn tin đưa tin"
      },
      {
        "zh": "据统计",
        "pinyin": "jù tǒngjì",
        "hanViet": "CỨ THỐNG KÊ",
        "meaning": "theo số liệu thống kê (chính thức)"
      },
      {
        "zh": "值得注意的是",
        "pinyin": "zhídé zhùyì de shì",
        "hanViet": "TRỊ ĐẮC CHÚ Ý ĐÍCH THỊ",
        "meaning": "điều đáng chú ý là... (nhấn điểm mấu chốt)"
      },
      {
        "zh": "由此可见",
        "pinyin": "yóucǐ kějiàn",
        "hanViet": "DO THỬ KHẢ KIẾN",
        "meaning": "từ điều này có thể suy ra/thấy rõ là..."
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "据最新官方统计，今年上半年新能源汽车出口量增长了百分之三十五！",
        "pinyin": "Jù zuìxīn guānfāng tǒngjì, jīnnián shàngbànnián xīn néngyuán qìchē chūkǒuliàng zēngzhǎng le bǎifēnzhī sānshíwǔ!",
        "vi": "Theo thống kê chính thức mới nhất, nửa đầu năm nay sản lượng xuất khẩu xe năng lượng mới đã tăng 35%!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "值得注意的是，随着市场竞争加剧，技术创新能力越发关键。由此可见，研发投入绝对不可忽视！",
        "pinyin": "Zhídé zhùyì de shì, suízhe shìchǎng jìngzhēng jiājù, jìshù chuàngxīn nénglì yuèfā guānjiàn. Yóucǐ kějiàn, yánfā tóurù juéduì bù kě hūshì!",
        "vi": "Điều đáng chú ý là, cùng với sự cạnh tranh thị trường ngày càng gay gắt, năng lực đổi mới công nghệ càng lúc càng then chốt. Từ đó có thể thấy, đầu tư R&D tuyệt đối không thể xem nhẹ!"
      }
    ],
    "exercises": [
      {
        "id": "l093-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định phần trăm chính xác được nêu trong bản tin: '增长了百分之二十八点五':",
        "promptZh": "百分之二十八点五",
        "promptPinyin": "bǎifēnzhī èrshíbā diǎn wǔ",
        "audioText": "百分之二十八点五",
        "options": [
          {
            "id": "A",
            "text": "Tăng thêm 28.5% (Đọc từ mẫu số trước: 百分之 + Số phần trăm!)",
            "pinyin": "28.5%",
            "note": "Chuẩn cách đọc phần trăm 100%!"
          },
          {
            "id": "B",
            "text": "Tăng 285%",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Giảm 82.5%",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Còn lại 28.5",
            "pinyin": "là 下降/剩下",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "NHỚ CÁCH ĐỌC PHÂN SỐ & PHẦN TRĂM ĐẢO NGƯỢC TRONG TIẾNG TRUNG: 3/4 đọc là 四分之三 (Tứ phần chi tam — Mẫu số TRƯỚC, tử số SAU!); 50% đọc là 百分之五十!"
      },
      {
        "id": "l093-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cụm mở câu chuyên dùng để nhấn mạnh MỘT KHÍA CẠNH QUAN TRỌNG CẦN LƯU TÂM ngay giữa bài phân tích:",
        "promptZh": "___，尽管销量上升，但售后投诉率也有所提高。",
        "promptPinyin": "Điều đáng lưu tâm là...",
        "audioText": "值得注意的是 (Điều đáng chú ý là — chỉ ra lỗ hổng hay điểm đặc biệt!)",
        "options": [
          {
            "id": "A",
            "text": "值得注意的是 (Điều đáng chú ý là — chỉ ra lỗ hổng hay điểm đặc biệt!)",
            "pinyin": "值得注意的是",
            "note": "Đỉnh cao chuyển ý báo chí Band 9!"
          },
          {
            "id": "B",
            "text": "请问您贵姓",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "半途而废的是",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "好不容易的是",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Ngoài 值得注意的是, báo chí HSK 9 còn hay dùng: 不可否认的是 (Điều không thể phủ nhận là...), 令人担忧的是 (Điều đáng lo ngại là...)!"
      },
      {
        "id": "l093-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Giữa '据报道' (Theo báo đài đưa tin) và '由此可见' (Từ những dữ liệu trên suy ra là...), cụm nào ĐỨNG Ở CÂU CHỐT CUỐI ĐOẠN VĂN?",
        "promptZh": "Vị trí mở đầu vs Chốt suy luận",
        "promptPinyin": "yóucǐ kějiàn",
        "audioText": "由此可见 (dùng sau khi đã đưa dẫn chứng/số liệu ở phía trước để RÚT RA KẾT LUẬN!)",
        "options": [
          {
            "id": "A",
            "text": "由此可见 (dùng sau khi đã đưa dẫn chứng/số liệu ở phía trước để RÚT RA KẾT LUẬN!)",
            "pinyin": "由此可见 đặt ở kết luận!",
            "note": "Chuẩn mạch logic 100%!"
          },
          {
            "id": "B",
            "text": "据报道 luôn đặt cuối cùng khi hết đoạn tự suy",
            "pinyin": "ngược vị trí nguồn tin!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Hai từ nghĩa y hệt nhau",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không dùng trong bài nghị luận",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Để ý chữ 此 (cǐ - điều này): 由此可见 (từ điều này thấy rõ), 由此看来 (nhìn từ điều này), 因此 (vì điều này)!"
      },
      {
        "id": "l093-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu mở đầu bản tin chuẩn văn phong HSK Band 9:",
        "promptVi": "Theo nguồn tin được biết, cuộc triển lãm công nghệ quốc tế lần này sẽ thu hút hơn hai trăm doanh nghiệp tham dự.",
        "promptZh": "据悉，本届国际科技展览会将吸引两百多家企业参展。",
        "promptPinyin": "Jùxī, běn jiè guójì kējì zhǎnlǎnhuì jiāng xīyǐn liǎngbǎi duō jiā qǐyè cānzhǎn.",
        "audioText": "据悉，本届国际科技展览会将吸引两百多家企业参展。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "据悉，",
            "pinyin": "Jùxī,"
          },
          {
            "id": "c1",
            "zh": "本届国际科技展览会",
            "pinyin": "běn jiè guójì kējì zhǎnlǎnhuì"
          },
          {
            "id": "c2",
            "zh": "将吸引",
            "pinyin": "jiāng xīyǐn"
          },
          {
            "id": "c3",
            "zh": "两百多家企业参展。",
            "pinyin": "liǎngbǎi duō jiā qǐyè cānzhǎn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "将吸引",
            "pinyin": "jiāng xīyǐn"
          },
          {
            "id": "c1",
            "zh": "本届国际科技展览会",
            "pinyin": "běn jiè guójì kējì zhǎnlǎnhuì"
          },
          {
            "id": "c3",
            "zh": "两百多家企业参展。",
            "pinyin": "liǎngbǎi duō jiā qǐyè cānzhǎn."
          },
          {
            "id": "c0",
            "zh": "据悉，",
            "pinyin": "Jùxī,"
          }
        ],
        "explanation": "Lượng từ cho doanh nghiệp/công ty (企业/公司) chuẩn là 家 (jiā); chữ 将 ở đây là phó từ tương lai trang trọng 'sẽ'!"
      },
      {
        "id": "l093-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Số liệu khảo sát cho thấy tỷ lệ người đọc sách điện tử tăng từ 30% lên 65%', cách diễn đạt chuẩn nhất là:",
        "promptZh": "Diễn tả mức tăng Từ A lên B",
        "promptPinyin": "cóng...zēngzhǎng dào...",
        "audioText": "调查数据显示，电子书阅读率已从百分之三十上升到了百分之六十五。",
        "options": [
          {
            "id": "A",
            "text": "调查数据显示，电子书阅读率已从百分之三十上升到了百分之六十五。",
            "pinyin": "调查数据显示 + 从...上升到...",
            "note": "Chuẩn xác từng con số và thuật ngữ!"
          },
          {
            "id": "B",
            "text": "读书率上升到三十了六十五。",
            "pinyin": "sai cấu trúc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "数据显示阅读百分之少到多。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "由于阅读率所以三十到六十。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt 2 giới từ báo cáo số liệu: 增加了 (TĂNG THÊM ĐƯỢC bao nhiêu phần chênh) vs 增加到了 (TĂNG LÊN TỚI MỐC cuối là bao nhiêu)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-094",
    "lessonNumber": 94,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Hùng biện & Phản biện 3.0",
    "title": "Bài 94: Kỹ Năng Tranh Biện Đa Chiều (不可否认 • 从另一个角度来看 • 利弊共存 • 辩证看待)",
    "subtitle": "Lập luận khách quan hai mặt: Thừa nhận mặt mạnh đối phương trước khi đưa góc nhìn phản biện sắc bén!",
    "grammarFormula": "不可否认，…… (Không thể phủ nhận rằng...)  •  然而从另一个角度来看，…… (Tuy nhiên nhìn từ góc độ khác...)  •  任何事物都有两面性 / 利弊共存 (Vật gì cũng có 2 mặt lợi-hại)",
    "keyTakeaway": "Tuyệt chiêu ghi điểm 10 bài thi Nói HSKK Cao cấp & Viết luận Bậc 9: KHÔNG BAO GIỜ chê một chiều — hãy mở bằng 不可否认 (thừa nhận điểm hợp lý), sau đó mới chuyển góc bằng 然而/但从长远来看!",
    "focusWords": [
      {
        "zh": "不可否认",
        "pinyin": "bùkě fǒurèn",
        "hanViet": "BẤT KHẢ PHỦ NHẬN",
        "meaning": "không thể phủ nhận được là"
      },
      {
        "zh": "从……角度来看",
        "pinyin": "cóng...jiǎodù láikàn",
        "hanViet": "TÙNG...GIÁC ĐỘ LAI KHÁN",
        "meaning": "nhìn nhận từ góc độ..."
      },
      {
        "zh": "利弊共存",
        "pinyin": "lìbì gòngcún",
        "hanViet": "LỢI TỆ CỘNG TỒN",
        "meaning": "lợi và hại cùng tồn tại song song"
      },
      {
        "zh": "因地制宜",
        "pinyin": "yīn dì zhì yí",
        "hanViet": "NHÂN ĐỊA CHẾ NGHI",
        "meaning": "tùy đặc thù địa phương/hoàn cảnh mà áp dụng linh hoạt"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "不可否认，线上办公大大节省了通勤时间；但从心理健康的角度来看，长期居家也容易让人感到孤独。",
        "pinyin": "Bùkě fǒurèn, xiànshàng bàngōng dàdà jiéshěng le tōngqín shíjiān; dàn cóng xīnlǐ jiànkāng de jiǎodù láikàn, chángqī jūjiā yě róngyì ràng rén gǎndào gūdú.",
        "vi": "Không thể phủ nhận làm việc từ xa giúp tiết kiệm đáng kể thời gian đi lại; nhưng nhìn từ góc độ sức khỏe tinh thần, ở nhà dài ngày cũng dễ khiến con người thấy cô đơn."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "确实如此，任何新模式都是利弊共存的。我们要用辩证的眼光看待它，扬长避短，才能发挥最大优势！",
        "pinyin": "Quèshí rúcǐ, rènhé xīn móshì dōu shì lìbì gòngcún de. Wǒmen yào yòng biànzhèng de yǎnguāng kàndài tā, yángcháng bìduǎn, cái néng fāhuī zuìdà yōushì!",
        "vi": "Quả thực vậy, mọi mô hình mới đều tồn tại song song cả mặt lợi lẫn mặt hại. Chúng ta cần nhìn nhận một cách biện chứng, phát huy ưu điểm khắc phục nhược điểm mới tận dụng được lợi thế tối đa!"
      }
    ],
    "exercises": [
      {
        "id": "l094-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe thành ngữ cân bằng trong tranh biện '扬长避短 (yángcháng bìduǎn)' — chữ 长 và 短 ở đây chỉ gì?",
        "promptZh": "扬长避短",
        "promptPinyin": "yángcháng bìduǎn",
        "audioText": "扬长避短",
        "options": [
          {
            "id": "A",
            "text": "长 = Sở trường/điểm mạnh | 短 = Sở đoản/điểm yếu → Phát huy điểm mạnh và né/hạn chế điểm yếu!",
            "pinyin": "Phát huy ưu điểm, tránh nhược điểm",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Quần áo dài và quần ngắn",
            "pinyin": "sai nghĩa bóng",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Thời gian dài và ngắn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Người cao và người thấp",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp chiến lược rất hay đi cùng với 互补优势 (bổ trợ thế mạnh cho nhau)!"
      },
      {
        "id": "l094-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn cụm diễn đạt ĐÚNG để chuyển sang một khía cạnh đánh giá mới sau khi đã nói xong mặt thứ nhất:",
        "promptZh": "___来看，这笔投资前期虽然成本较高，但十年内的长期回报极其可观。",
        "promptPinyin": "nhìn từ một góc độ khác",
        "audioText": "从另一个角度来看 / 换个角度来看",
        "options": [
          {
            "id": "A",
            "text": "从另一个角度来看 / 换个角度来看",
            "pinyin": "cóng lìng yí gè jiǎodù láikàn",
            "note": "Cực chuẩn khung phản biện Bậc 9!"
          },
          {
            "id": "B",
            "text": "不可否认",
            "pinyin": "dùng khi đồng ý điều đối phương nói ở đầu",
            "note": "Sai vị trí"
          },
          {
            "id": "C",
            "text": "半途而废",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Các góc nhìn cụ thể rất đắt giá: 从经济效益来看 (nhìn từ hiệu quả kinh tế), 从长远发展来看 (nhìn từ phát triển dài hạn), 从个人体验来看 (nhìn từ trải nghiệm cá nhân)!"
      },
      {
        "id": "l094-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Để diễn tả 'Nên áp dụng giải pháp LINH HOẠT TÙY ĐIỀU KIỆN ĐẶC THÙ CỦA TỪNG NƠI chứ không rập khuôn máy móc', chọn thành ngữ Bậc 9 chuẩn:",
        "promptZh": "Áp dụng tùy hoàn cảnh địa phương",
        "promptPinyin": "yīn dì zhì yí",
        "audioText": "因地制宜 (tùy đất tùy tình hình mà đặt ra cách làm phù hợp nhất — tránh 'rập khuôn một kiểu 一刀切'!)",
        "options": [
          {
            "id": "A",
            "text": "因地制宜 (tùy đất tùy tình hình mà đặt ra cách làm phù hợp nhất — tránh 'rập khuôn một kiểu 一刀切'!)",
            "pinyin": "因地制宜",
            "note": "Từ khóa vàng bài thi HSK 9!"
          },
          {
            "id": "B",
            "text": "雪中送炭",
            "pinyin": "giúp lúc khổ",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "自相矛盾",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "名副其实",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Biết thêm từ đồng đội trái chiều siêu thời sự với 因地制宜 là 一刀切 (yìdāoqiē - áp dụng cứng nhắc đồng loạt y chang nhau bất chấp thực tế)!"
      },
      {
        "id": "l094-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu nhận định cân bằng đa chiều chuẩn HSK 3.0 Cao cấp:",
        "promptVi": "Không thể phủ nhận mạng xã hội giúp rút ngắn khoảng cách, nhưng mặt trái của nó cũng không thể xem nhẹ.",
        "promptZh": "不可否认社交媒体缩短了人际距离，然而其负面影响同样不容忽视。",
        "promptPinyin": "Bùkě fǒurèn shèjiāo méitǐ suōduǎn le jùlí, rán'ér qí fùmiàn yǐngxiǎng yě bùróng hūshì.",
        "audioText": "不可否认社交媒体缩短了人际距离，然而其负面影响同样不容忽视。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "不可否认社交媒体缩短了人际距离，",
            "pinyin": "Bùkě fǒurèn shèjiāo méitǐ suōduǎn le rénjì jùlí,"
          },
          {
            "id": "c1",
            "zh": "然而其负面影响",
            "pinyin": "rán'ér qí fùmiàn yǐngxiǎng"
          },
          {
            "id": "c2",
            "zh": "同样",
            "pinyin": "tóngyàng"
          },
          {
            "id": "c3",
            "zh": "不容忽视。",
            "pinyin": "bùróng hūshì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "同样",
            "pinyin": "tóngyàng"
          },
          {
            "id": "c0",
            "zh": "不可否认社交媒体缩短了人际距离，",
            "pinyin": "Bùkě fǒurèn shèjiāo méitǐ suōduǎn le rénjì jùlí,"
          },
          {
            "id": "c1",
            "zh": "然而其负面影响",
            "pinyin": "rán'ér qí fùmiàn yǐngxiǎng"
          },
          {
            "id": "c3",
            "zh": "不容忽视。",
            "pinyin": "bùróng hūshì."
          }
        ],
        "explanation": "Chữ 其 (qí - của nó) và 不容忽视 (không thể xem nhẹ) giúp câu văn cô đọng, chuyên nghiệp chuẩn báo chí Bắc Kinh!"
      },
      {
        "id": "l094-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Mọi sự đổi mới đều đòi hỏi sự đánh giá khách quan toàn diện, không nên vì một chút sai sót nhỏ mà phủ định toàn bộ giá trị', chọn câu chuẩn:",
        "promptZh": "Phê bình công tâm không cực đoan",
        "promptPinyin": "kèguān quánmiàn...",
        "audioText": "我们应该客观全面地评价新事物，切忌因为一点小问题而全盘否定其价值。",
        "options": [
          {
            "id": "A",
            "text": "我们应该客观全面地评价新事物，切忌因为一点小问题而全盘否定其价值。",
            "pinyin": "客观全面评价 + 切忌全盘否定",
            "note": "Cực kỳ uyên bác chuẩn Bậc 9!"
          },
          {
            "id": "B",
            "text": "有一点问题就绝对不要新东西了。",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "新事物没有一点缺点肯定。",
            "pinyin": "sai ngữ pháp",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "否定全盘不可否认地。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thành ngữ 全盘否定 (phủ định sạch trơn toàn bộ) và 切忌 (tuyệt đối tránh/kiêng kỵ) là vũ khí tối thượng trong phần viết luận HSK 9!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-095",
    "lessonNumber": 95,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Giao tiếp ngoại giao 3.0",
    "title": "Bài 95: Nghi Lễ Ngoại Giao & Đón Tiếp Đối Tác Cấp Cao (久仰大名 • 荣幸之至 • 诚挚邀请 • 圆满成功)",
    "subtitle": "Kính ngữ giao tiếp lịch thiệp đẳng cấp hội nghị quốc tế & đón tiếp khách quý",
    "grammarFormula": "久仰大名 (Nghe danh đã lâu — gặp lần đầu!)  •  幸会 / 荣幸之至 (Hân hạnh vô cùng)  •  诚挚邀请 (Trân trọng kính mời)  •  预祝……圆满成功 (Chúc... thành công rực rỡ viên mãn!)",
    "keyTakeaway": "CẨM NANG KÍNH NGỮ VÀNG KHI GẶP LẦN ĐẦU: Gặp người nổi tiếng/lãnh đạo nói '久仰大名！(Nghe tiếng ngài đã lâu!)'; Đối phương khiêm tốn đáp '哪里哪里，彼此彼此 / 请多指教! (Đâu có, xin ngài chỉ giáo thêm!)'",
    "focusWords": [
      {
        "zh": "久仰大名",
        "pinyin": "jiǔyǎng dàmíng",
        "hanViet": "CỬU NGƯỠNG ĐẠI DANH",
        "meaning": "ngưỡng mộ nghe danh từ lâu (gặp mặt lần đầu)"
      },
      {
        "zh": "荣幸之至",
        "pinyin": "róngxìng zhī zhì",
        "hanViet": "VINH HẠNH CHI CHÍ",
        "meaning": "vinh hạnh tột bậc / lấy làm vinh dự lớn"
      },
      {
        "zh": "诚挚邀请",
        "pinyin": "chéngzhì yāoqǐng",
        "hanViet": "THÀNH CHÍ YÊU THỈNH",
        "meaning": "trân trọng thân mời"
      },
      {
        "zh": "圆满成功",
        "pinyin": "yuánmǎn chénggōng",
        "hanViet": "VIÊN MÃN THÀNH CÔNG",
        "meaning": "thành công tốt đẹp viên mãn (sự kiện, hội nghị)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "陈教授您好！久仰大名，今天能邀请到您莅临我校交流，我们深感荣幸之至！",
        "pinyin": "Chén jiàoshòu nínhǎo! Jiǔyǎng dàmíng, jīntiān néng yāoqǐng dào nín lìlín wǒxiào jiāoliú, wǒmen shēngǎn róngxìng zhī zhì!",
        "vi": "Kính chào Giáo sư Trần! Nghe danh thầy đã lâu, hôm nay mời được thầy quang lâm tới trường chúng em giao lưu, chúng em thực sự lấy làm vinh hạnh vô cùng!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "哪里哪里，过奖了！非常感谢贵校的盛情款待与诚挚邀请，预祝本次学术论坛取得圆满成功！",
        "pinyin": "Nǎlǐ nǎlǐ, guòjiǎng le! Fēicháng gǎnxiè guìxiào de shèngqíng kuǎndài yǔ chéngzhì yāoqǐng, yùzhù běn cì xuéshù lùntán qǔdé yuánmǎn chénggōng!",
        "vi": "Đâu có đâu có, quá lời rồi ạ! Vô cùng cảm ơn sự tiếp đón nồng hậu và lời mời chân thành của quý trường, xin chúc diễn đàn học thuật lần này thành công viên mãn!"
      }
    ],
    "exercises": [
      {
        "id": "l095-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và nhận biết cách ĐÁP LẠI KHIÊM TỐN khi được đối tác khen ngợi hết lời bằng ngoại giao Trung Hoa:",
        "promptZh": "哪里，过奖了！",
        "promptPinyin": "Nǎlǐ, guòjiǎng le!",
        "audioText": "哪里，过奖了！",
        "options": [
          {
            "id": "A",
            "text": "'Đâu có đâu, ngài quá khen rồi!' (Hoặc '不敢当 bùgǎndāng — không dám nhận lời khen lớn vậy')",
            "pinyin": "Khiêm tốn đáp lễ: 过奖了 / 不敢当",
            "note": "Chuẩn lễ nghi Trung Hoa 100%!"
          },
          {
            "id": "B",
            "text": "是的，我也觉得我特别厉害！",
            "pinyin": "quá tự kiêu trong bối cảnh ngoại giao Á Đông",
            "note": "Kém tinh tế!"
          },
          {
            "id": "C",
            "text": "谢谢，请明天别来。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "这是应该的没关系。",
            "pinyin": "sai ngữ cảnh",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Kính ngữ phản xạ đẹp: Được khen → '过奖了 / 谬赞了'; Gặp lại sau thời gian xa cách → '好久不见 / 别来无恙'; Nhờ giúp đỡ → '有劳您费心了'!"
      },
      {
        "id": "l095-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu chúc CHUẨN ĐẸP NHẤT để phát biểu bế mạc hoặc khai mạc một hội thảo/dự án quốc tế:",
        "promptZh": "最后，我谨代表主办方___本次国际会议取得___！",
        "promptPinyin": "xin chúc trước... thành công viên mãn",
        "audioText": "预祝……圆满成功 (Chúc trước sự kiện thành công viên mãn!)",
        "options": [
          {
            "id": "A",
            "text": "预祝……圆满成功 (Chúc trước sự kiện thành công viên mãn!)",
            "pinyin": "预祝……圆满成功",
            "note": "Câu chốt kinh điển của MC & diễn giả!"
          },
          {
            "id": "B",
            "text": "提前开心完成了",
            "pinyin": "sai văn phong",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "久仰大名成功",
            "pinyin": "sai đối tượng",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "恭喜半途而废",
            "pinyin": "sai hoàn toàn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Phân biệt 预祝 (chúc TRƯỚC khi sự kiện bắt đầu/đang diễn ra) vs 祝贺 (chúc mừng SAU khi sự kiện đã thành công vang dội)!"
      },
      {
        "id": "l095-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong thư mời trân trọng gửi đối tác cấp cao, cụm thay cho chữ 'tới thăm' mang sắc thái cực kỳ trang trọng kính ngưỡng là từ nào?",
        "promptZh": "Kính ngữ mời tới dự: 莅临 (lìlín) / 光临 (guānglín)",
        "promptPinyin": "lìlín / guānglín",
        "audioText": "敬请光临 / 诚邀莅临指导 (Quang lâm tới dự / Tới tham dự chỉ đạo)",
        "options": [
          {
            "id": "A",
            "text": "敬请光临 / 诚邀莅临指导 (Quang lâm tới dự / Tới tham dự chỉ đạo)",
            "pinyin": "光临 / 莅临",
            "note": "Chuẩn văn phong thiệp mời cao cấp!"
          },
          {
            "id": "B",
            "text": "快点儿过来一下",
            "pinyin": "quá suồng sã",
            "note": "Sai vai vế!"
          },
          {
            "id": "C",
            "text": "赶紧跑来",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "请回家去",
            "pinyin": "sai nghĩa",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đi siêu thị/nhà hàng sẽ thấy '欢迎光临!' (Hoan nghênh quý khách!); còn thiệp mời đại hội trang trọng dùng '诚邀莅临指导'!"
      },
      {
        "id": "l095-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu cảm ơn đối tác đã tiếp đón chu đáo trước khi ra về:",
        "promptVi": "Cảm ơn quý công ty đã tiếp đón vô cùng nồng hậu trong mấy ngày qua, mong sớm gặp lại!",
        "promptZh": "感谢贵公司这几天的盛情款待，期待今后进一步深化合作！",
        "promptPinyin": "Gǎnxiè guì gōngsī zhè jǐ tiān de rèqíng kuǎndài, qīdài zǎorì zài jiàn!",
        "audioText": "感谢贵公司这几天的盛情款待，期待今后进一步深化合作！",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "感谢贵公司这几天的",
            "pinyin": "Gǎnxiè guì gōngsī zhè jǐ tiān de"
          },
          {
            "id": "c1",
            "zh": "盛情款待，",
            "pinyin": "shèngqíng kuǎndài,"
          },
          {
            "id": "c2",
            "zh": "期待今后",
            "pinyin": "qīdài jīnhòu"
          },
          {
            "id": "c3",
            "zh": "进一步深化合作！",
            "pinyin": "jìnyíbù shēnhuà hézuò!"
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "感谢贵公司这几天的",
            "pinyin": "Gǎnxiè guì gōngsī zhè jǐ tiān de"
          },
          {
            "id": "c3",
            "zh": "进一步深化合作！",
            "pinyin": "jìnyíbù shēnhuà hézuò!"
          },
          {
            "id": "c2",
            "zh": "期待今后",
            "pinyin": "qīdài jīnhòu"
          },
          {
            "id": "c1",
            "zh": "盛情款待，",
            "pinyin": "shèngqíng kuǎndài,"
          }
        ],
        "explanation": "Cụm 盛情款待 (tiếp đón thịnh tình chu đáo) & 深化合作 (làm sâu sắc thêm hợp tác) là từ đắt giá bậc nhất trong ngoại giao thương mại!"
      },
      {
        "id": "l095-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Tôi xin thay mặt ban tổ chức gửi lời cảm ơn chân thành nhất tới toàn thể quý vị đại biểu đã tới tham dự', chọn câu chuẩn nhất:",
        "promptZh": "Phát biểu khai/bế mạc chuẩn hội nghị",
        "promptPinyin": "wǒ jǐn dàibiǎo...",
        "audioText": "我谨代表主办方，向出席本次活动的所有嘉宾致以最诚挚的谢意！",
        "options": [
          {
            "id": "A",
            "text": "我谨代表主办方，向出席本次活动的所有嘉宾致以最诚挚的谢意！",
            "pinyin": "谨代表 + 向...致以诚挚谢意",
            "note": "Đẳng cấp diễn văn quốc tế 100/100!"
          },
          {
            "id": "B",
            "text": "我只代表我自己非常谢大家来玩。",
            "pinyin": "suồng sã thiếu chuẩn",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "谢谢代表把嘉宾请来成功。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "各位代表请不要客气谢。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 谨 (jǐn - kính cẩn xin được...) trong '我谨代表……' là một trong những điểm sáng tinh tế nhất của Band 9!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-096",
    "lessonNumber": 96,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Văn học & Tục ngữ 3.0",
    "title": "Bài 96: Ca Dao, Tục Ngữ & Triết Lý Đời Sống (冰冻三尺非一日之寒 • 读万卷书行万里路 • 活到老学到老)",
    "subtitle": "Vận dụng danh ngôn & tục ngữ Trung Hoa vào bài nói và viết lập luận đầy thuyết phục",
    "grammarFormula": "冰冻三尺，非一日之寒 (Băng đóng ba thước không phải cái lạnh một ngày — hậu quả tích tụ từ lâu)  •  读万卷书，行万里路 (Đọc vạn cuốn sách, đi vạn dặm đường)  •  活到老，学到老 (Sống đến già, học đến già)",
    "keyTakeaway": "Cấu trúc văn ngôn nhẹ hay xuất hiện trong tục ngữ: 非……之…… ('Không phải là... của...'), ví dụ '冰冻三尺，非一日之寒' → khuyên phải tìm nguyên nhân sâu xa chứ đừng chỉ nhìn hiện tượng hôm nay!",
    "focusWords": [
      {
        "zh": "冰冻三尺，非一日之寒",
        "pinyin": "bīngdòng sānchǐ, fēi yírì zhī hán",
        "hanViet": "BĂNG ĐỐNG TAM XÍCH",
        "meaning": "hậu quả hay mâu thuẫn lớn đều tích tụ từ lâu chứ không bỗng dưng xảy ra"
      },
      {
        "zh": "读万卷书，行万里路",
        "pinyin": "dú wànjuànshū, xíng wànlǐlù",
        "hanViet": "ĐỘC VẠN QUYỂN THƯ",
        "meaning": "vừa trau dồi kiến thức sách vở vừa trải nghiệm thực tế cuộc sống"
      },
      {
        "zh": "活到老，学到老",
        "pinyin": "huó dào lǎo, xué dào lǎo",
        "hanViet": "HOẠT ĐÁO LÃO HỌC ĐÁO LÃO",
        "meaning": "học tập suốt đời không ngừng nghỉ"
      },
      {
        "zh": "千里之行，始于足下",
        "pinyin": "qiānlǐ zhī xíng, shǐ yú zúxià",
        "hanViet": "THIÊN LÝ CHI HÀNH",
        "meaning": "hành trình vạn dặm bắt đầu từ bước chân đầu tiên"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "常言道“读万卷书，行万里路”，学习不仅要钻研教材知识，还要多去看看外面的世界！",
        "pinyin": "Chángyán dào 'dú wànjuànshū, xíng wànlǐlù', xuéxí bùjǐn yào zuānyán jiàocái zhīshi, hái yào duō qù kànkan wàimiàn de shìjiè!",
        "vi": "Tục ngữ có câu 'Đọc vạn cuốn sách, đi vạn dặm đường', học tập không chỉ cần đào sâu kiến thức sách giáo khoa mà còn phải ra ngoài ngắm nhìn thế giới rộng lớn!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "太有道理了！我奶奶七十岁还天天用平板学普通话，真是“活到老，学到老”的榜样！",
        "pinyin": "Tài yǒu dàolǐ le! Wǒ nǎinai qīshí suì hái tiāntiān yòng píngbǎn xué Pǔtōnghuà, zhēn shì 'huó dào lǎo, xué dào lǎo' de bǎngyàng!",
        "vi": "Quá có lý luôn! Bà nội mình 70 tuổi mà ngày nào cũng dùng máy tính bảng học tiếng Phổ thông, đúng là tấm gương 'Sống đến già, học đến già'!"
      }
    ],
    "exercises": [
      {
        "id": "l096-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và chọn giải thích CHÍNH XÁC ý nghĩa triết lý của câu '冰冻三尺，非一日之寒':",
        "promptZh": "冰冻三尺，非一日之寒",
        "promptPinyin": "bīngdòng sānchǐ, fēi yírì zhī hán",
        "audioText": "冰冻三尺，非一日之寒",
        "options": [
          {
            "id": "A",
            "text": "Mọi sự cố lớn (hay thành tựu lớn) ĐỀU LÀ KẾT QUẢ TÍCH TỤ DÀI LÂU chứ không phải chỉ do chuyện một ngày!",
            "pinyin": "tích tụ dài lâu (nguyên nhân sâu xa)",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Mùa đông ngày mai lạnh hơn hôm nay",
            "pinyin": "chỉ hiểu theo nghĩa đen băng tuyết",
            "note": "Sai ý tục ngữ!"
          },
          {
            "id": "C",
            "text": "Một ngày đủ làm đóng băng sông lớn",
            "pinyin": "ngược hoàn toàn!",
            "note": "Sai!"
          },
          {
            "id": "D",
            "text": "Không cần giữ ấm mùa đông",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Dùng khi phân tích mâu thuẫn vợ chồng/công ty phá sản/bệnh mãn tính hoặc nền tảng văn hóa: mọi thứ đều có quá trình tích tụ lâu dài!"
      },
      {
        "id": "l096-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Hoàn thiện vế sau của câu danh ngôn Lão Tử cực hay dùng để động viên người mới bắt đầu: '千里之行，___'",
        "promptZh": "Vạn dặm bắt đầu từ bước chân đầu",
        "promptPinyin": "shǐ yú zúxià",
        "audioText": "始于足下 (shǐ yú zúxià — bắt đầu từ ngay dưới bước chân mình!)",
        "options": [
          {
            "id": "A",
            "text": "始于足下 (shǐ yú zúxià — bắt đầu từ ngay dưới bước chân mình!)",
            "pinyin": "始于足下",
            "note": "Chuẩn mực 100%!"
          },
          {
            "id": "B",
            "text": "半途而废",
            "pinyin": "ngược triết lý!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不寒而栗",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 始于 (bắt đầu từ) là kết cấu văn viết cổ rất ngắn gọn: 一切的改变始于行动 (Mọi thay đổi bắt đầu từ hành động)!"
      },
      {
        "id": "l096-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Khi muốn trích dẫn tục ngữ mở đầu luận điểm một cách tự nhiên như người Trung Quốc hay viết, cụm nào ĐÚNG chuẩn?",
        "promptZh": "Cụm dẫn trích tục ngữ: 俗话说 / 常言道",
        "promptPinyin": "súhuà shuō / chángyán dào",
        "audioText": "俗话说：“……” / 正如古人所言：“……” (Tục ngữ có câu... / Đúng như người xưa đã nói...)",
        "options": [
          {
            "id": "A",
            "text": "俗话说：“……” / 正如古人所言：“……” (Tục ngữ có câu... / Đúng như người xưa đã nói...)",
            "pinyin": "俗话说 / 常言道 / 正如……所言",
            "note": "Đẳng cấp trích dẫn Band 9!"
          },
          {
            "id": "B",
            "text": "大家都一直这么叫：",
            "pinyin": "thiếu trang trọng",
            "note": "Kém hay"
          },
          {
            "id": "C",
            "text": "听说一个秘密说：",
            "pinyin": "sai ngữ dụng",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "大概老话：",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đặt 俗话说…… hoặc 常言道…… ở đầu mở đoạn thân bài giúp nâng ngay điểm 'phong phú ngôn ngữ văn hóa' trong chấm thi HSK 7–9!"
      },
      {
        "id": "l096-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu khuyên cân bằng giữa lý thuyết và thực tiễn:",
        "promptVi": "Đúng như câu nói 'Đọc vạn cuốn sách, đi vạn dặm đường', kết hợp lý thuyết và thực hành mới tiến xa được.",
        "promptZh": "正所谓“读万卷书，行万里路”，把理论与实际紧密结合起来，才能走得更远。",
        "promptPinyin": "Zhèngrú suǒyán dú wànjuànshū xíng wànlǐlù, lǐlùn liánxì shíjì cái néng zǒu de gèng yuǎn.",
        "audioText": "正所谓“读万卷书，行万里路”，把理论与实际紧密结合起来，才能走得更远。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "正所谓“读万卷书，行万里路”，",
            "pinyin": "Zhèng suǒwèi 'dú wànjuànshū, xíng wànlǐlù',"
          },
          {
            "id": "c1",
            "zh": "把理论与实际",
            "pinyin": "bǎ lǐlùn yǔ shíjì"
          },
          {
            "id": "c2",
            "zh": "紧密结合起来，",
            "pinyin": "jǐnmì jiéhé qǐlái,"
          },
          {
            "id": "c3",
            "zh": "才能走得更远。",
            "pinyin": "cái néng zǒu de gèng yuǎn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "把理论与实际",
            "pinyin": "bǎ lǐlùn yǔ shíjì"
          },
          {
            "id": "c2",
            "zh": "紧密结合起来，",
            "pinyin": "jǐnmì jiéhé qǐlái,"
          },
          {
            "id": "c3",
            "zh": "才能走得更远。",
            "pinyin": "cái néng zǒu de gèng yuǎn."
          },
          {
            "id": "c0",
            "zh": "正所谓“读万卷书，行万里路”，",
            "pinyin": "Zhèng suǒwèi 'dú wànjuànshū, xíng wànlǐlù',"
          }
        ],
        "explanation": "Cụm 正所谓 (đúng như người ta thường gọi là) + 理论结合实际 (lý luận gắn liền thực tiễn) — chuẩn phong thái học giả!"
      },
      {
        "id": "l096-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Trong thời đại tri thức thay đổi từng ngày, học tập suốt đời (终身学习) không còn là lựa chọn mà là yêu cầu tất yếu!', chọn câu chuẩn:",
        "promptZh": "Triết lý học tập suốt đời 3.0",
        "promptPinyin": "zhōngshēn xuéxí...",
        "audioText": "在知识日新月异的时代，树立“活到老、学到老”的终身学习理念势在必行！",
        "options": [
          {
            "id": "A",
            "text": "在知识日新月异的时代，树立“活到老、学到老”的终身学习理念势在必行！",
            "pinyin": "日新月异 + 终身学习 + 势在必行",
            "note": "Tuyệt tác ngôn từ Band 9!"
          },
          {
            "id": "B",
            "text": "知识每天很新必须一直学习。",
            "pinyin": "đơn giản kiểu sơ cấp",
            "note": "Chưa đạt chất lượng Band 9"
          },
          {
            "id": "C",
            "text": "老了才能学习知识。",
            "pinyin": "ngược nghĩa",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "虽然学到老但是半途而废。",
            "pinyin": "mâu thuẫn",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Học thêm hai thành ngữ vàng: 日新月异 (thay đổi từng ngày từng giờ trong công nghệ) và 势在必行 (xu thế tất yếu phải làm)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-097",
    "lessonNumber": 97,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Ngữ âm & Chữ đa âm 3.0",
    "title": "Bài 97: Bẫy Chữ Đa Âm Đa Nghĩa Cao Cấp (多音字: 长 • 行 • 重 • 觉 • 调 • 处)",
    "subtitle": "Loại bỏ hoàn toàn lỗi đọc sai Pinyin trên những chữ quen mặt mà Bậc 7–9 cực hay kiểm tra!",
    "grammarFormula": "行: xíng (đi/được) vs háng (ngành nghề 行业 / ngân hàng 银行)  |  重: zhòng (nặng/quan trọng) vs chóng (lặp lại 重新 làm lại / 重复)  |  处: chǔ (xử lý 相处 hòa thuận) vs chù (nơi chốn 好处 ích lợi)",
    "keyTakeaway": "Cảnh báo đọc nhầm kinh điển: '重新 (làm lại từ đầu)' PHẢI đọc CHÓNGxīn (KHÔNG phải zhòngxīn - trọng tâm)! '调整 (điều chỉnh)' PHẢI đọc TIÁOzhěng (KHÔNG phải diàozhěng)!",
    "focusWords": [
      {
        "zh": "重新 vs 重要",
        "pinyin": "chóngxīn vs zhòngyào",
        "hanViet": "TRÙNG TÂN / TRỌNG YẾU",
        "meaning": "làm lại từ đầu (chóng) vs quan trọng (zhòng)"
      },
      {
        "zh": "行业 vs 银行",
        "pinyin": "hángyè / yínháng",
        "hanViet": "HÀNH NGHIỆP / NGÂN HÀNH",
        "meaning": "ngành nghề (háng) vs ngân hàng (háng)"
      },
      {
        "zh": "调整 vs 调动",
        "pinyin": "tiáozhěng / diàodòng",
        "hanViet": "ĐIỀU CHỈNH / ĐIỀU ĐỘNG",
        "meaning": "điều chỉnh cân đối (tiáo) vs điều động nhân sự/âm điệu (diào)"
      },
      {
        "zh": "相处 vs 好处",
        "pinyin": "xiāngchǔ / hǎochu",
        "hanViet": "TƯƠNG XỬ / HẢO XỨ",
        "meaning": "cư xử hòa thuận (chǔ) vs lợi ích tốt (chu)"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "因为刚才文件没保存，我不得不重新调整一下数据格式，还好他跟我相处得不错，马上帮我处理好了！",
        "pinyin": "Yīnwèi gāngcái wénjiàn méi bǎocún, wǒ bùdébù chóngxīn tiáozhěng yíxià shùjù géshì, háihǎo tā gēn wǒ xiāngchǔ de búcuò, mǎshàng bāng wǒ chǔlǐ hǎo le!",
        "vi": "Vì vừa nãy file chưa lưu nên mình đành phải điều chỉnh lại định dạng dữ liệu từ đầu, may mà anh ấy hòa thuận với mình lắm nên giúp xử lý xong ngay!"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "听说你打算换行业去银行工作？先别急，把各个岗位的优缺点了解清楚再做决定也不迟！",
        "pinyin": "Tīngshuō nǐ dǎsuàn huàn hángyè qù yínháng gōngzuò? Xiān bié jí, bǎ gè gè gǎngwèi de yōuquēdiǎn liǎojiě qīngchu zài zuò juédìng yě bù chí!",
        "vi": "Nghe nói bạn định chuyển ngành sang ngân hàng làm việc à? Khoan vội, tìm hiểu rõ ưu nhược điểm từng vị trí rồi hãy quyết định cũng chưa muộn!"
      }
    ],
    "exercises": [
      {
        "id": "l097-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe câu sau và chọn CÁCH ĐỌC ĐÚNG CỦA HAI CHỮ '重' trong '这个问题非常重要，我们要重新研究':",
        "promptZh": "重要 vs 重新",
        "promptPinyin": "zhòngyào vs chóngxīn",
        "audioText": "重要 vs 重新",
        "options": [
          {
            "id": "A",
            "text": "重要 đọc zhòngyào (trọng lượng/quan trọng); 重新 đọc chóngxīn (trùng lặp làm lại từ đầu)!",
            "pinyin": "zhòngyào / chóngxīn",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "Cả hai đều đọc là zhòng",
            "pinyin": "sai mất chữ 重新!",
            "note": "Lỗi 90% thí sinh hay mắc!"
          },
          {
            "id": "C",
            "text": "Cả hai đều đọc là chóng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "重要 đọc chóng",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo phân biệt âm chữ 重: Hễ mang nghĩa NẶNG / TRỌNG TÂM → zhòng (重点, 重要, 尊重 tôn trọng); hễ mang nghĩa LẶP LẠI lần nữa → chóng (重复, 重新, 重逢 trùng phùng)!"
      },
      {
        "id": "l097-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Trong câu '大家应该学会彼此包容，才能愉快地相___，这对团队很有好___。', chọn cặp Pinyin đúng cho hai chữ 处:",
        "promptZh": "Phân biệt chǔ (Động từ) vs chù/chu (Danh từ)",
        "promptPinyin": "xiāngchǔ / hǎochu",
        "audioText": "相处 đọc xiāngchǔ (Thanh 3 - động từ cư xử); 好处 đọc hǎochu (Thanh nhẹ / gốc Thanh 4 = nơi/điểm lợi ích)!",
        "options": [
          {
            "id": "A",
            "text": "相处 đọc xiāngchǔ (Thanh 3 - động từ cư xử); 好处 đọc hǎochu (Thanh nhẹ / gốc Thanh 4 = nơi/điểm lợi ích)!",
            "pinyin": "chǔ (động) / chu (danh)",
            "note": "Chính xác 100%!"
          },
          {
            "id": "B",
            "text": "Cả hai đều là chù",
            "pinyin": "sai động từ 处理/相处 (chǔ)!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả hai đều là chǔ",
            "pinyin": "sai danh từ 到处/好处 (chù)!",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đọc là shǔ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Quy luật chữ 处 trong 95% từ: ① Làm ĐỘNG TỪ (处理 xử lý, 相处 chung sống, 处于 ở vào thế...) → đọc CHǓ (T3); ② Làm DANH TỪ chỉ nơi chốn/điểm lợi (到处 khắp nơi, 住处 chỗ ở, 益处 lợi ích) → đọc CHÙ (T4) hoặc thanh nhẹ!"
      },
      {
        "id": "l097-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Thấy chữ '调' trong 4 từ: 空调 (điều hòa), 调整 (điều chỉnh), 调动 (điều động nhân sự), 声调 (thanh điệu) — cặp nào ĐỌC LÀ TIÁO và cặp nào ĐỌC LÀ DIÀO?",
        "promptZh": "Phân biệt tiáo vs diào",
        "promptPinyin": "tiáo (hòa hợp) vs diào (di chuyển/âm)",
        "audioText": "空调/调整 đọc TIÁO (cân chỉnh hài hòa); 调动/声调 đọc DIÀO (di chuyển / tông giọng)!",
        "options": [
          {
            "id": "A",
            "text": "空调/调整 đọc TIÁO (cân chỉnh hài hòa); 调动/声调 đọc DIÀO (di chuyển / tông giọng)!",
            "pinyin": "tiáo (hòa) / diào (chuyển, giọng)",
            "note": "Đỉnh cao ngữ âm Band 8–9!"
          },
          {
            "id": "B",
            "text": "Cả 4 đều đọc diào",
            "pinyin": "sai 空调 (kōngtiáo)!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Cả 4 đều đọc tiáo",
            "pinyin": "sai 声调 (shēngdiào - thanh điệu)!",
            "note": "Sai! Thanh điệu trong Hán ngữ luôn đọc shēngdiào!"
          },
          {
            "id": "D",
            "text": "Đọc là dào",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ ngay bằng từ quá quen: Thanh điệu = shēngdiào (diào); Nấu ăn điều chỉnh gia vị / điều hòa nhiệt độ / điều tra? Khoan! Điều tra = diàochá (điều động người đi tra xét → DIÀO)!"
      },
      {
        "id": "l097-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng hợp chữ đa âm giúp luyện miệng mượt mà:",
        "promptVi": "Chỉ cần điều chỉnh lại suy nghĩ từ đầu, mọi khó khăn ở ngành mới đều có thể xử lý ổn thỏa.",
        "promptZh": "只要重新调整思路，新行业的各种困难都能处理妥当。",
        "promptPinyin": "Zhǐyào chóngxīn tiáozhěng sīlù, xīn hángyè de kùnnan dōu néng chǔlǐ tuǒdàng.",
        "audioText": "只要重新调整思路，新行业的各种困难都能处理妥当。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只要重新调整思路，",
            "pinyin": "Zhǐyào chóngxīn tiáozhěng sīlù,"
          },
          {
            "id": "c1",
            "zh": "新行业的",
            "pinyin": "xīn hángyè de"
          },
          {
            "id": "c2",
            "zh": "各种困难",
            "pinyin": "gè zhǒng kùnnan"
          },
          {
            "id": "c3",
            "zh": "都能处理妥当。",
            "pinyin": "dōu néng chǔlǐ tuǒdàng."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c2",
            "zh": "各种困难",
            "pinyin": "gè zhǒng kùnnan"
          },
          {
            "id": "c3",
            "zh": "都能处理妥当。",
            "pinyin": "dōu néng chǔlǐ tuǒdàng."
          },
          {
            "id": "c1",
            "zh": "新行业的",
            "pinyin": "xīn hángyè de"
          },
          {
            "id": "c0",
            "zh": "只要重新调整思路，",
            "pinyin": "Zhǐyào chóngxīn tiáozhěng sīlù,"
          }
        ],
        "explanation": "Đọc lớn thành tiếng cả câu này để luyện 4 chữ đa âm trong 1 hơi: chóngxīn → tiáozhěng → hángyè → chǔlǐ!"
      },
      {
        "id": "l097-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Chữ 觉 trong 觉得 (cảm thấy) và 睡觉 (đi ngủ) đọc khác nhau hoàn toàn', chọn cặp âm Pinyin CHUẨN NHẤT:",
        "promptZh": "Cặp đa âm cơ bản nhưng hay lộn khi đọc nhanh",
        "promptPinyin": "juéde vs shuìjiào",
        "audioText": "觉得 đọc juéde (cảm nhận) • 睡觉 đọc shuìjiào (giấc ngủ)! (Cũng nhớ 觉察 juéchá = phát giác)",
        "options": [
          {
            "id": "A",
            "text": "觉得 đọc juéde (cảm nhận) • 睡觉 đọc shuìjiào (giấc ngủ)! (Cũng nhớ 觉察 juéchá = phát giác)",
            "pinyin": "jué vs jiào",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "睡觉 đọc shuìjué",
            "pinyin": "sai!",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "觉得 đọc jiàode",
            "pinyin": "sai!",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đọc là jiáo hết",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Mẹo không bao giờ nhầm: Tỉnh táo nhận thức → jué (感觉, 觉得, 自觉); Đi ngủ say giấc → jiào (睡觉, 午觉 ngủ trưa)!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-098",
    "lessonNumber": 98,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Phát âm & Luyện nói 3.0",
    "title": "Bài 98: Luyện Đọc Diễn Cảm 4 Thanh & Nhịp Văn Chuẩn Bắc Kinh (朗读技巧 • 重音 • 停连)",
    "subtitle": "Chạm đỉnh nghệ thuật lồng tiếng & hùng biện: Đặt trọng âm câu, ngắt nghỉ hợp lý, uốn âm chuẩn xác!",
    "grammarFormula": "Ngắt nhịp (停连) theo cụm ý nghĩa — KHÔNG cắt đôi cụm sở hữu 的  |  Nhấn trọng âm logic (逻辑重音) vào từ mang thông tin mới/đối lập!",
    "keyTakeaway": "Cùng MỘT câu '我明天坐飞机去北京' — chỉ cần dời trọng âm hơi nhấn vào chữ nào sẽ đổi thông điệp ngay (VD: nhấn 我 = TÔI đi chứ không phải nó; nhấn 明天 = NGÀY MAI đi; nhấn 飞机 = đi MÁY BAY chứ không đi tàu)!",
    "focusWords": [
      {
        "zh": "抑扬顿挫",
        "pinyin": "yìyáng dùncuò",
        "hanViet": "ỨC DƯƠNG ĐỐN TỎA",
        "meaning": "giọng đọc trầm bổng có nhịp ngắt truyền cảm"
      },
      {
        "zh": "重音 / 停连",
        "pinyin": "zhòngyīn / tínglián",
        "hanViet": "TRỌNG ÂM / ĐÌNH LIÊN",
        "meaning": "trọng âm câu / ngắt hơi và nối hơi khi đọc"
      },
      {
        "zh": "字正腔圆",
        "pinyin": "zìzhèng qiāngyuán",
        "hanViet": "TỰ CHÍNH KHANG VIÊN",
        "meaning": "nhả chữ tròn vành rõ chữ chuẩn phát thanh viên"
      },
      {
        "zh": "情感充沛",
        "pinyin": "qínggǎn chōngpèi",
        "hanViet": "TÌNH CẢM SUNG BÁI",
        "meaning": "cảm xúc dạt dào truyền tải chân thật"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "朗读中文文章时，除了做到字正腔圆，还要注意在长定语后稍微停顿，切忌把词组拆散。",
        "pinyin": "Lǎngdú Zhōngwén wénzhāng shí, chúle zuòdào zìzhèng qiāngyuán, hái yào zhùyì zài cháng dìngyǔ hòu shāowēi tíngdùn, qièjì bǎ cízǔ chāisǎn.",
        "vi": "Khi đọc diễn cảm bài văn tiếng Trung, ngoài việc tròn vành rõ chữ, còn phải chú ý ngắt nhẹ sau định ngữ dài, tuyệt đối tránh ngắt vụn xé lẻ cụm từ."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！恰当运用重音和抑扬顿挫的语调，能让听众更深刻地体会文字背后的情感。",
        "pinyin": "Duì! Qiàdàng yùnyòng zhòngyīn hé yìyáng dùncuò de yǔdiào, néng ràng tīngzhòng gèng shēnkè de tǐhuì wénzì bèihòu de qínggǎn.",
        "vi": "Đúng vậy! Vận dụng khéo léo trọng âm và ngữ điệu trầm bổng sẽ giúp người nghe cảm nhận sâu sắc hơn tình cảm ẩn sau con chữ."
      }
    ],
    "exercises": [
      {
        "id": "l098-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định thành ngữ khen giọng MC / phát thanh viên đọc 'tròn vành rõ chữ, chuẩn âm điệu':",
        "promptZh": "字正腔圆",
        "promptPinyin": "zìzhèng qiāngyuán",
        "audioText": "字正腔圆",
        "options": [
          {
            "id": "A",
            "text": "字正腔圆 (Nhả từng chữ chính xác, âm vang tròn trịa rõ ràng!)",
            "pinyin": "字正腔圆",
            "note": "Chuẩn mực khen phát âm Bậc 9!"
          },
          {
            "id": "B",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "半途而废",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "不知所措",
            "pinyin": "lúng túng không biết làm sao",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Bí quyết đạt 字正腔圆 trên Studio Giọng Đọc của app mình: Mở chế độ 'Chậm 0.65x' + 'Từng chữ' ở Voice Studio để nhả từng âm đầu môi và vòm họng cho thật tròn rồi tăng lên 1.0x!"
      },
      {
        "id": "l098-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Nếu đọc câu dài '妈妈昨天给我买的新羽绒服非常暖和', chỗ NGẮT HƠI TỰ NHIÊN NHẤT (/) là ở đâu?",
        "promptZh": "Quy tắc Ngắt hơi (停连) câu dài",
        "promptPinyin": "ngắt giữa Chủ ngữ dài và Vị ngữ!",
        "audioText": "妈妈昨天给我买的新羽绒服 / 非常暖和。(Ngắt nhẹ sau chữ 服 — kết thúc toàn bộ Chủ ngữ!)",
        "options": [
          {
            "id": "A",
            "text": "妈妈昨天给我买的新羽绒服 / 非常暖和。(Ngắt nhẹ sau chữ 服 — kết thúc toàn bộ Chủ ngữ!)",
            "pinyin": "Sau danh từ trung tâm 羽绒服",
            "note": "Chuẩn phát thanh viên 100%!"
          },
          {
            "id": "B",
            "text": "妈妈昨天 / 给我买的 / 新羽绒 / 服非常暖和。",
            "pinyin": "xé nát từ 羽绒服 và 的!",
            "note": "Sai nghiêm trọng! Không bao giờ ngắt giữa 新 và 羽绒服!"
          },
          {
            "id": "C",
            "text": "妈妈昨天给我买 / 的新羽绒服非常暖和。",
            "pinyin": "ngắt trước 的 làm đứt đoạn định ngữ",
            "note": "Kém tự nhiên"
          },
          {
            "id": "D",
            "text": "Đọc liền một mạch hết hơi không nghỉ chỗ nào",
            "pinyin": "thiếu nhạc tính",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nguyên tắc vàng khi ngắt câu: Giữ nguyên vẹn cụm từ 2 chữ và định ngữ gần nhất; chỉ nghỉ hơi nhẹ giữa Chủ ngữ và Động từ, hoặc sau trạng ngữ dài!"
      },
      {
        "id": "l098-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu '我只喜欢喝中国绿茶' (Tôi chỉ thích uống trà xanh TQ), nếu người nói NHẤN MẠNH RÕ VÀO CHỮ '绿' (lǜ) thì hàm ý phân biệt điều gì?",
        "promptZh": "Tác dụng của Trọng âm logic (逻辑重音)",
        "promptPinyin": "nhấn từ khóa tạo đối lập",
        "audioText": "Nhấn mạnh thích TRÀ XANH chứ không phải hồng trà hay trà đen!",
        "options": [
          {
            "id": "A",
            "text": "Nhấn mạnh thích TRÀ XANH chứ không phải hồng trà hay trà đen!",
            "pinyin": "đối lập loại trà",
            "note": "Tuyệt vời!"
          },
          {
            "id": "B",
            "text": "Tôi thích chứ không phải bạn tôi",
            "pinyin": "phải nhấn vào 我 mới ra ý này",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Không thích nước lọc",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Thích tất cả các loại trà",
            "pinyin": "ngược với trọng âm 绿",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Trong giao tiếp hàng ngày, kỹ thuật nhấn nhẹ vào TỪ MỚI / TỪ CHỈ SỐ LƯỢNG / TỪ PHỦ ĐỊNH giúp người bản xứ hiểu ngay trọng tâm bạn muốn nói!"
      },
      {
        "id": "l098-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu hướng dẫn kỹ thuật phát thanh truyền cảm:",
        "promptVi": "Vận dụng ngữ điệu trầm bổng khiến bài diễn thuyết càng trở nên có sức lôi cuốn.",
        "promptZh": "恰当运用抑扬顿挫的语调，能让演讲更具感染力。",
        "promptPinyin": "Yùnyòng yìyáng dùncuò de yǔdiào, lìng yǎnjiǎng gèngjù gǎnrǎnlì.",
        "audioText": "恰当运用抑扬顿挫的语调，能让演讲更具感染力。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "恰当运用",
            "pinyin": "Qiàdàng yùnyòng"
          },
          {
            "id": "c1",
            "zh": "抑扬顿挫的语调，",
            "pinyin": "yìyáng dùncuò de yǔdiào,"
          },
          {
            "id": "c2",
            "zh": "能让演讲",
            "pinyin": "néng ràng yǎnjiǎng"
          },
          {
            "id": "c3",
            "zh": "更具感染力。",
            "pinyin": "gèngjù gǎnrǎnlì."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "抑扬顿挫的语调，",
            "pinyin": "yìyáng dùncuò de yǔdiào,"
          },
          {
            "id": "c2",
            "zh": "能让演讲",
            "pinyin": "néng ràng yǎnjiǎng"
          },
          {
            "id": "c0",
            "zh": "恰当运用",
            "pinyin": "Qiàdàng yùnyòng"
          },
          {
            "id": "c3",
            "zh": "更具感染力。",
            "pinyin": "gèngjù gǎnrǎnlì."
          }
        ],
        "explanation": "Chú ý cụm 更具感染力 (gèngjù gǎnrǎnlì — giàu sức truyền cảm, chạm tới trái tim người nghe)!"
      },
      {
        "id": "l098-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Khi nhận xét bài đọc bài thơ Đường vừa cất lên 'Giọng đọc trầm bổng giàu cảm xúc, từng chữ vang tròn rõ ràng', chọn câu khen chuẩn:",
        "promptZh": "Khen ngợi kỹ năng đọc diễn cảm",
        "promptPinyin": "zìzhèng qiāngyuán / yìyáng dùncuò",
        "audioText": "他的朗诵字正腔圆、抑扬顿挫，听得大家仿佛身临其境！",
        "options": [
          {
            "id": "A",
            "text": "他的朗诵字正腔圆、抑扬顿挫，听得大家仿佛身临其境！",
            "pinyin": "字正腔圆 + 抑扬顿挫 + 身临其境",
            "note": "Chuẩn 100% đẳng cấp văn chương Band 9!"
          },
          {
            "id": "B",
            "text": "他读书声音好流利在墙。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "朗诵得半途而废很有味。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "字不圆但是很合适。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Thành ngữ 身临其境 (shēnlín qíjìng — như thể bản thân đang đặt chân ngay trong khung cảnh đó) cực hay để khen phim ảnh, âm nhạc & sách hay!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-099",
    "lessonNumber": 99,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Đọc hiểu tổng hợp 3.0",
    "title": "Bài 99: Đọc Hiểu Chuyên Sâu HSK 3.0 — Giáo Dục Tương Lai & Tư Duy Sáng Tạo (创新意识 • 独立思考)",
    "subtitle": "Bài đọc phân tích tổng hợp trình độ Band 9 kết hợp từ vựng, thành ngữ & logic đa tầng",
    "grammarFormula": "独立思考 (tư duy độc lập)  •  创新意识 (ý thức sáng tạo)  •  死记硬背 (học vẹt nhồi nhét)  •  有的放矢 (nhắm đúng mục tiêu mà làm — hữu đích phóng thỉ)",
    "keyTakeaway": "Phương pháp làm bài Đọc hiểu dài Band 8–9 trong 60 giây: Đọc CÂU HỎI trước → Quét ĐẠI Ý câu đầu & câu kết đoạn (tìm 总之 / 然而 / 事实上) → Đối chiếu loại trừ đáp án cực đoan (绝对 / 全部 / 从不)!",
    "focusWords": [
      {
        "zh": "独立思考",
        "pinyin": "dúlì sīkǎo",
        "hanViet": "ĐỘC LẬP TƯ KHẢO",
        "meaning": "tư duy độc lập, tự mình suy xét"
      },
      {
        "zh": "死记硬背",
        "pinyin": "sǐjì yìngbèi",
        "hanViet": "TỬ KÝ NGẠNH BỐI",
        "meaning": "học vẹt máy móc thuộc lòng không hiểu bản chất"
      },
      {
        "zh": "有的放矢",
        "pinyin": "yǒu dì fàng shǐ",
        "hanViet": "HỮU ĐÍCH PHÓNG THỈ",
        "meaning": "làm việc có mục tiêu trọng tâm rõ ràng"
      },
      {
        "zh": "潜移默化",
        "pinyin": "qiányí mòhuà",
        "hanViet": "TIỀM DI MẶC HÓA",
        "meaning": "thấm nhuần ảnh hưởng âm thầm từ từ qua thời gian"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "面向未来的教育，不能只要求学生死记硬背标准答案，而更应培养他们独立思考和勇于质疑的精神。",
        "pinyin": "Miànxiàng wèilái de jiàoyù, bù néng zhǐ yāoqiú xuésheng sǐjìyìngbèi biāozhǔn dá'àn, ér gèng yīng péiyǎng tāmen dúlì sīkǎo hé yǒngyú zhìyí de jīngshén.",
        "vi": "Nền giáo dục hướng tới tương lai không thể chỉ đòi hỏi học sinh học vẹt đáp án mẫu, mà càng phải rèn luyện cho các em tinh thần tư duy độc lập và dám đặt câu hỏi phản biện."
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "对！良好的家庭阅读氛围会潜移默化地塑造孩子的视野，帮他们有的放矢地发掘自身潜能！",
        "pinyin": "Duì! Liánghǎo de jiātíng yuèdú fēnwéi huì qiányí mòhuà de sùzào háizi de shìyě, bāng tāmen yǒudìfàngshǐ de fājué zìshēn qiánnéng!",
        "vi": "Đúng vậy! Bầu không khí đọc sách tốt đẹp trong gia đình sẽ âm thầm bồi đắp tầm nhìn cho trẻ, giúp các em khai phá đúng hướng tiềm năng của chính mình!"
      }
    ],
    "exercises": [
      {
        "id": "l099-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định cách đọc ĐÚNG của chữ '的' trong thành ngữ '有的放矢 (yǒu dì fàng shǐ)':",
        "promptZh": "有的放矢",
        "promptPinyin": "yǒu dì fàng shǐ",
        "audioText": "有的放矢",
        "options": [
          {
            "id": "A",
            "text": "Đọc là yǒu DÌ fàng shǐ (chữ 的 đọc dì = hồng tâm bia bắn tên — Có mục tiêu mới bắn mũi tên đi!)",
            "pinyin": "dì (cái bia mục tiêu!)",
            "note": "Bẫy đọc đa âm chữ 的 cực kỳ nổi tiếng ở HSK 9!"
          },
          {
            "id": "B",
            "text": "Đọc thanh nhẹ yǒu de fàng shǐ",
            "pinyin": "sai hoàn toàn! Trong 的确 díquè đọc dí; trong 目的 mùdì và 有的放矢 đọc dì!",
            "note": "Sai âm đọc!"
          },
          {
            "id": "C",
            "text": "Đọc là dé",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Đọc là yǒu zhī",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 的 có 3 âm đọc: ① trợ từ thanh nhẹ 'de'; ② 的确 (đích xác) đọc 'dí'; ③ 目的 / 有的放矢 đọc 'dì' (mục tiêu / cái đích)!"
      },
      {
        "id": "l099-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn thành ngữ chính xác diễn đạt 'Sự giáo dục từ tấm gương của cha mẹ tác động ÂM THẦM MÀ SÂU SẮC tới tính cách trẻ qua năm tháng':",
        "promptZh": "父母的言行举止对孩子习惯的养成有着___的影响。",
        "promptPinyin": "thấm dần âm thầm theo thời gian",
        "audioText": "潜移默化 (tác động âm thầm không ồn ào nhưng bền bỉ thay đổi sâu sắc)",
        "options": [
          {
            "id": "A",
            "text": "潜移默化 (tác động âm thầm không ồn ào nhưng bền bỉ thay đổi sâu sắc)",
            "pinyin": "潜移默化",
            "note": "Chuẩn 100% Bậc 9!"
          },
          {
            "id": "B",
            "text": "立竿见影",
            "pinyin": "nghĩa là cắm sào thấy bóng ngay = hiệu quả TỨC THÌ ngay lập tức",
            "note": "Ngược hoàn toàn với tác động âm thầm lâu dài!"
          },
          {
            "id": "C",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "半途而废",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Cặp tương phản tuyệt đẹp: 潜移默化 (thấm từ từ bền vững qua năm tháng) ↔ 立竿见影 (cắm sào thấy bóng — thấy ngay kết quả tức thì)!"
      },
      {
        "id": "l099-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong câu 'Bài luận phản đối phương pháp học NHỒI NHÉT VẸT không suy nghĩ', cụm 4 chữ chuẩn nhất là:",
        "promptZh": "Phê phán lối học vẹt",
        "promptPinyin": "sǐjì yìngbèi",
        "audioText": "死记硬背 (học vẹt cứng nhắc, học chết)",
        "options": [
          {
            "id": "A",
            "text": "死记硬背 (học vẹt cứng nhắc, học chết)",
            "pinyin": "死记硬背",
            "note": "Chuẩn xác 100%!"
          },
          {
            "id": "B",
            "text": "融会贯通 (lĩnh hội thông suốt kết nối sâu sắc — trái nghĩa!)",
            "pinyin": "trái nghĩa tích cực!",
            "note": "Không phải học vẹt"
          },
          {
            "id": "C",
            "text": "精益求精",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "实事求是",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Đổi sang tích cực dùng ngay cặp: 理解记忆 (nhớ qua hiểu bản chất) và 融会贯通 (hiểu sâu thông suốt kiến thức)!"
      },
      {
        "id": "l099-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu đúc kết giáo dục sáng tạo chuẩn Band 9:",
        "promptVi": "Thay vì bắt con trẻ học vẹt máy móc, chi bằng hướng dẫn chúng tự mình tìm tòi khám phá đáp án.",
        "promptZh": "与其让孩子死记硬背，不如引导他们独立思考并探索答案。",
        "promptPinyin": "Yǔqí ràng háizi sǐjìyìngbèi, bùrú yǐndǎo tāmen dúlì sīkǎo bìng tànsuǒ dá'àn.",
        "audioText": "与其让孩子死记硬背，不如引导他们独立思考并探索答案。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "与其让孩子死记硬背，",
            "pinyin": "Yǔqí ràng háizi sǐjìyìngbèi,"
          },
          {
            "id": "c1",
            "zh": "不如引导他们",
            "pinyin": "bùrú yǐndǎo tāmen"
          },
          {
            "id": "c2",
            "zh": "独立思考并",
            "pinyin": "dúlì sīkǎo bìng"
          },
          {
            "id": "c3",
            "zh": "探索答案。",
            "pinyin": "tànsuǒ dá'àn."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c1",
            "zh": "不如引导他们",
            "pinyin": "bùrú yǐndǎo tāmen"
          },
          {
            "id": "c2",
            "zh": "独立思考并",
            "pinyin": "dúlì sīkǎo bìng"
          },
          {
            "id": "c0",
            "zh": "与其让孩子死记硬背，",
            "pinyin": "Yǔqí ràng háizi sǐjìyìngbèi,"
          },
          {
            "id": "c3",
            "zh": "探索答案。",
            "pinyin": "tànsuǒ dá'àn."
          }
        ],
        "explanation": "Tích hợp cùng lúc 与其…不如…, 死记硬背, 引导 và 独立思考 trong 1 câu ngắn cực kỳ thuyết phục!"
      },
      {
        "id": "l099-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Với 'Trong đề thi đọc hiểu HSK 9, đáp án chứa từ CỰC ĐOAN (như 绝对/完全/所有) thường sai vì sao?', mẹo làm bài chuẩn xác là:",
        "promptZh": "Mẹo chọn đáp án trắc nghiệm Band 9",
        "promptPinyin": "nhận diện bẫy tuyệt đối hóa",
        "audioText": "Vì văn nghị luận học thuật luôn khách quan đa chiều ('phần lớn / thường / có thể') chứ hiếm khi khẳng định cực đoan 100%!",
        "options": [
          {
            "id": "A",
            "text": "Vì văn nghị luận học thuật luôn khách quan đa chiều ('phần lớn / thường / có thể') chứ hiếm khi khẳng định cực đoan 100%!",
            "pinyin": "Cẩn trọng các chữ 全部/绝对/唯一 nếu bài gốc không khẳng định!",
            "note": "Bí kíp ăn điểm trắc nghiệm!"
          },
          {
            "id": "B",
            "text": "Vì từ cực đoan quá ngắn",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "Vì câu có chữ 的 luôn đúng",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Không bao giờ có từ cực đoan trong đề",
            "pinyin": "sai",
            "note": "Đáp án đúng đôi khi vẫn có nếu bài viết dùng nhưng đa phần là câu nhiễu!"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chiến thuật loại trừ đáp án nhiễu khi làm bài Band 7–9 là so khớp cực kỳ cẩn thận giữa từ chỉ mức độ trong câu hỏi (有点/主要) vs đáp án!"
      }
    ]
  },
  {
    "id": "hsk30-lesson-100",
    "lessonNumber": 100,
    "band": 9,
    "stage": "Cao Cấp (Bậc 7–9)",
    "category": "Tổng kết Cao cấp 3.0",
    "title": "Bài 100: ĐẠI TỔNG KẾT GIÁO TRÌNH HSK 3.0 (Bậc 1 → Bậc 9) — Chinh Phục Đỉnh Cao Song Ngữ!",
    "subtitle": "Chúc mừng bạn cán mốc 100 bài học & 500 bài tập thực hành Giáo Trình Mới 3.0 toàn diện!",
    "grammarFormula": "温故而知新 (Ôn cũ biết mới)  •  学以致用 (Học đi đôi với hành)  •  更上一层楼 (Lên thêm một tầm cao mới!)  •  坚持到底，终成大器",
    "keyTakeaway": "Học xong 100 bài Giáo Trình 3.0 mới + thuộc dần 2,236 từ vựng + luyện 100 đề thi HSK trên app là bạn đã sở hữu lộ trình tự học tiếng Trung hiện đại bài bản bậc nhất rồi!",
    "focusWords": [
      {
        "zh": "温故而知新",
        "pinyin": "wēn gù ér zhī xīn",
        "hanViet": "ÔN CỐ NHI TRI TÂN",
        "meaning": "ôn lại cái cũ để thấu hiểu sâu thêm cái mới"
      },
      {
        "zh": "学以致用",
        "pinyin": "xué yǐ zhì yòng",
        "hanViet": "HỌC DĨ TRÍ DỤNG",
        "meaning": "học để ứng dụng ngay vào đời sống thực tế"
      },
      {
        "zh": "更上一层楼",
        "pinyin": "gèng shàng yì céng lóu",
        "hanViet": "CÁNH THƯỢNG NHẤT TẦNG LÂU",
        "meaning": "vươn lên thêm một tầm cao mới rực rỡ hơn"
      },
      {
        "zh": "融会贯通",
        "pinyin": "rónghuì guàntōng",
        "hanViet": "DUNG HỘI QUÁN THÔNG",
        "meaning": "hợp nhất và thông suốt toàn bộ kiến thức"
      }
    ],
    "dialogue": [
      {
        "speaker": "A",
        "gender": "female",
        "zh": "太令人敬佩了！你竟然一路坚持完成了新HSK 3.0教育大纲的全部一百课！有什么成功经验分享给大家吗？",
        "pinyin": "Tài lìng rén jìngpèi le! Nǐ jìngrán yílù jiānchí wánchéng le xīn HSK 3.0 jiàoyù dàgāng de quánbù yìbǎi kè! Yǒu shénme chénggōng jīngyàn fēnxiǎng gěi dàjiā ma?",
        "vi": "Thật đáng khâm phục quá đi! Bạn thế mà đã kiên trì hoàn thành trọn vẹn toàn bộ 100 bài của đề cương giáo trình mới HSK 3.0 rồi! Có kinh nghiệm thành công nào chia sẻ cho mọi người không?"
      },
      {
        "speaker": "B",
        "gender": "male",
        "zh": "其实秘诀就在八个字：温故而知新、学以致用！让我们一起把中文字正腔圆地说出来，在学习道路上更上一层楼！",
        "pinyin": "Qíshí mìjué jiù zài bā gè zì: wēn gù ér zhī xīn, xué yǐ zhì yòng! Ràng wǒmen yìqǐ bǎ Zhōngwén zìzhèng qiāngyuán de shuō chūlái, zài xuéxí dàolù shàng gèng shàng yì céng lóu!",
        "vi": "Thực ra bí quyết gói gọn trong tám chữ thôi: Ôn cũ biết mới, học đi đôi với hành! Hãy cùng nhau nói tiếng Trung thật tròn vành rõ chữ, và vươn lên một tầm cao mới trên hành trình học tập nhé!"
      }
    ],
    "exercises": [
      {
        "id": "l100-q1",
        "type": "audio_listen",
        "typeLabel": "🎧 Nghe & Nhận Diện",
        "instruction": "Nghe và xác định ý nghĩa cao quý nhất của thành ngữ '学以致用 (xué yǐ zhì yòng)':",
        "promptZh": "学以致用",
        "promptPinyin": "xué yǐ zhì yòng",
        "audioText": "学以致用",
        "options": [
          {
            "id": "A",
            "text": "Học kiến thức cốt để VẬN DỤNG THỰC HÀNH VÀO ĐỜI SỐNG CÔNG VIỆC thực tế!",
            "pinyin": "Học để ứng dụng thực tế",
            "note": "Kim chỉ nam giáo dục 3.0!"
          },
          {
            "id": "B",
            "text": "Học xong cất tủ không bao giờ dùng",
            "pinyin": "là 纸上谈兵 (nói lý thuyết suông trên giấy)",
            "note": "Ngược hoàn toàn!"
          },
          {
            "id": "C",
            "text": "Chỉ dùng tiền để mua sách",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "Nghĩa là vừa học vừa ngủ",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Chữ 以 (dùng để) + 致 (đưa tới đạt được) + 用 (công dụng thực tế) → 学以致用 chính là tinh thần cốt lõi của kỳ thi HSK 3.0!"
      },
      {
        "id": "l100-q2",
        "type": "grammar_fill",
        "typeLabel": "✍️ Ngữ Pháp HSK 3.0",
        "instruction": "Chọn câu chúc ĐÚNG NHẤT khi tiễn bạn tiến lên nấc thang sự nghiệp / học vấn cao hơn nữa ('Chúc bạn vươn lên tầm cao mới!'):",
        "promptZh": "祝你在新的一年里事业和汉语水平都___！",
        "promptPinyin": "lên một tầng cao mới",
        "audioText": "更上一层楼 (Chúc vươn lên thêm một tầng lầu mới — trích thơ Vương Chi Hoán!)",
        "options": [
          {
            "id": "A",
            "text": "更上一层楼 (Chúc vươn lên thêm một tầng lầu mới — trích thơ Vương Chi Hoán!)",
            "pinyin": "更上一层楼",
            "note": "Trang trọng, thi vị và giàu ý nghĩa 100%!"
          },
          {
            "id": "B",
            "text": "半途而废",
            "pinyin": "ngược",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "画蛇添足",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "得不偿失",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "Câu thơ nổi tiếng bài Đăng Quán Tước Lâu: '欲穷千里目，更上一层楼' (Muốn thu hết ngàn dặm vào tầm mắt, hãy bước thêm lên một tầng lầu nữa)!"
      },
      {
        "id": "l100-q3",
        "type": "word_contrast",
        "typeLabel": "⚖️ Phân Biệt Sắc Thái",
        "instruction": "Trong 4 cấp bậc tổng kết toàn bộ kiến thức đã học từ Bài 01 tới Bài 100, thành ngữ nào miêu tả trình độ 'thấu hiểu xâu chuỗi hòa quyện tất cả ngữ pháp từ vựng thành một khối'?",
        "promptZh": "Lĩnh hội thông suốt toàn bộ",
        "promptPinyin": "rónghuì guàntōng",
        "audioText": "融会贯通 (hòa hợp thông suốt từ Sơ cấp → Trung cấp → Cao cấp!)",
        "options": [
          {
            "id": "A",
            "text": "融会贯通 (hòa hợp thông suốt từ Sơ cấp → Trung cấp → Cao cấp!)",
            "pinyin": "融会贯通",
            "note": "Đỉnh cao của làm chủ tri thức Band 9!"
          },
          {
            "id": "B",
            "text": "死记硬背",
            "pinyin": "học vẹt rời rạc",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "自相矛盾",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一知半解",
            "pinyin": "hiểu nửa vời lõm bõm — trái nghĩa!",
            "note": "Trái nghĩa"
          }
        ],
        "correctIndex": 0,
        "explanation": "Nhớ luôn cặp trái nghĩa tuyệt đối: 一知半解 (biết một hiểu nửa vời) ↔ 融会贯通 (hiểu thấu suốt tận gốc)!"
      },
      {
        "id": "l100-q4",
        "type": "sentence_order",
        "typeLabel": "🧩 Sắp Xếp Câu 3.0",
        "instruction": "Ghép câu tổng kết 100 bài bằng sự kết hợp tuyệt mỹ của giáo trình 3.0:",
        "promptVi": "Chỉ cần kết hợp ôn cũ biết mới và học đi đôi với hành, trình độ của bạn chắc chắn sẽ vươn lên tầm cao mới.",
        "promptZh": "只要将温故知新与学以致用结合起来，你的水平一定能更上一层楼。",
        "promptPinyin": "Zhǐyào bǎ wēngù zhīxīn hé xué yǐ zhìyòng jiéhé qǐlái, shuǐpíng yídìng néng gèng shàng yì céng lóu.",
        "audioText": "只要将温故知新与学以致用结合起来，你的水平一定能更上一层楼。",
        "orderedChunks": [
          {
            "id": "c0",
            "zh": "只要将温故知新",
            "pinyin": "Zhǐyào jiāng wēngù zhīxīn"
          },
          {
            "id": "c1",
            "zh": "与学以致用结合起来，",
            "pinyin": "yǔ xué yǐ zhìyòng jiéhé qǐlái,"
          },
          {
            "id": "c2",
            "zh": "你的水平一定能",
            "pinyin": "nǐ de shuǐpíng yídìng néng"
          },
          {
            "id": "c3",
            "zh": "更上一层楼。",
            "pinyin": "gèng shàng yì céng lóu."
          }
        ],
        "shuffledChunks": [
          {
            "id": "c0",
            "zh": "只要将温故知新",
            "pinyin": "Zhǐyào jiāng wēngù zhīxīn"
          },
          {
            "id": "c3",
            "zh": "更上一层楼。",
            "pinyin": "gèng shàng yì céng lóu."
          },
          {
            "id": "c2",
            "zh": "你的水平一定能",
            "pinyin": "nǐ de shuǐpíng yídìng néng"
          },
          {
            "id": "c1",
            "zh": "与学以致用结合起来，",
            "pinyin": "yǔ xué yǐ zhìyòng jiéhé qǐlái,"
          }
        ],
        "explanation": "Một câu khép lại đẹp hoàn mỹ kết hợp 只要…一定能, 将…与…结合起来, 温故知新, 学以致用 và 更上一层楼!"
      },
      {
        "id": "l100-q5",
        "type": "translate_apply",
        "typeLabel": "🌏 Dịch & Ứng Dụng 3.0",
        "instruction": "Câu chúc 'Chúc mừng bạn đã hoàn thành trọn vẹn 100 bài Giáo trình HSK 3.0 Mới! Chúc bạn gặt hái thành công rực rỡ!' viết chuẩn tiếng Trung là:",
        "promptZh": "Lời chúc tốt nghiệp 100 Bài Giáo Trình 3.0",
        "promptPinyin": "yuánmǎn wánchéng 100 kè!",
        "audioText": "热烈祝贺你圆满完成新HSK 3.0全部一百课！预祝你未来前程似锦、取得更加辉煌的成就！",
        "options": [
          {
            "id": "A",
            "text": "热烈祝贺你圆满完成新HSK 3.0全部一百课！预祝你未来前程似锦、取得更加辉煌的成就！",
            "pinyin": "祝贺 + 圆满完成 + 前程似锦 + 辉煌成就",
            "note": "Tuyệt phẩm khép lại 100 bài học HSK 3.0!"
          },
          {
            "id": "B",
            "text": "明天再做一百个问题别休息了。",
            "pinyin": "sai",
            "note": "Sai"
          },
          {
            "id": "C",
            "text": "终于结束了再也不用看汉字。",
            "pinyin": "tiêu cực",
            "note": "Sai"
          },
          {
            "id": "D",
            "text": "一百课画蛇添足地完。",
            "pinyin": "sai",
            "note": "Sai"
          }
        ],
        "correctIndex": 0,
        "explanation": "前程似锦 (tiền đồ rực rỡ như gấm vóc) + 圆满完成 (hoàn thành viên mãn)! Chúc mừng bạn đã hoàn thành Bài 100/100!"
      }
    ]
  }
];

function enrichReading(py) {
  if (!py || typeof py !== 'string') return '';
  return convertPinyinSentenceToVi(py);
}

export const HSK30_LESSONS_DATABASE = RAW_HSK30_LESSONS.map((lesson) => ({
  ...lesson,
  focusWords: (lesson.focusWords || []).map((fw) => ({
    ...fw,
    viReading: enrichReading(fw.pinyin)
  })),
  dialogue: (lesson.dialogue || []).map((dl) => ({
    ...dl,
    viReading: enrichReading(dl.pinyin)
  })),
  exercises: (lesson.exercises || []).map((ex) => ({
    ...ex,
    promptViReading: enrichReading(ex.promptPinyin)
  }))
}));

export const HSK30_STATS = {
  totalLessons: HSK30_LESSONS_DATABASE.length,
  totalExercises: HSK30_LESSONS_DATABASE.reduce((acc, l) => acc + (l.exercises?.length || 0), 0),
  byStage: {
    S1: HSK30_LESSONS_DATABASE.filter((l) => l.band <= 3).length,
    S2: HSK30_LESSONS_DATABASE.filter((l) => l.band >= 4 && l.band <= 6).length,
    S3: HSK30_LESSONS_DATABASE.filter((l) => l.band >= 7).length,
  }
};
