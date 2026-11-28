/**
 * globalAiEngine.js — Unified Bilingual Neuro-Symbolic + Edge LLM Tutor Engine
 * Combines:
 *  Tier 1: Cloudflare Workers AI Edge (/api/ai/chat -> Qwen 2.5 7B / Llama 3.1 8B)
 *  Tier 2: Optional Google Gemini Flash (@google/generative-ai) via user key
 *  Tier 3: Instant Offline Bilingual Knowledge Synthesizer grounded over:
 *          1,500+ EN Words, 2,310+ ZH HSK Words, 214 Kangxi Radicals,
 *          EN Theory A0–C2, ZH Theory HSK 1–9, 44 IPA & Pinyin Phonetics.
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { VOCABULARY_DATABASE } from '../constants/kidsVocabularyDatabase.js';
import { CHINESE_DICTIONARY_DATABASE, searchChineseEntries } from '../constants/chineseDictionaryDatabase.js';
import { ALL_214_KANGXI_RADICALS } from '../data/kangxi214Radicals.js';
import {
  ENGLISH_THEORY_DOMAINS,
  ENGLISH_IRREGULAR_VERBS,
  ENGLISH_PHRASAL_VERBS
} from '../data/englishTheoryEncyclopedia.js';
import {
  CHINESE_THEORY_DOMAINS,
  CHINESE_MEASURE_WORDS,
  CHINESE_CHENGYU_LIST
} from '../data/chineseTheoryEncyclopedia.js';
import { safeLocalGet, safeLocalSet, getWritingMasteryMap } from './userStateVault.js';
import { getUnifiedProgressSnapshot } from './learningProgressHub.js';

export const GEMINI_KEY_STORAGE = 'kids_gemini_api_key_v1';

export const AI_MODES = [
  { id: 'tutor', label: '🧠 Gia Sư Song Ngữ', desc: 'Giải thích mọi câu hỏi Anh – Trung – Lý thuyết' },
  { id: 'grammar_fix', label: '✍️ Sửa Câu & Nâng Band', desc: 'Sửa lỗi ngữ pháp, gợi ý viết IELTS 8.0 / HSK 6' },
  { id: 'hanzi_decompose', label: '🀄 Chiết Tự Chữ Hán', desc: 'Tách bộ thủ 214, âm Hán-Việt, bút thuận & mẹo nhớ' },
  { id: 'study_plan', label: '🗺️ Cố Vấn Lộ Trình', desc: 'Phân tích tiến độ thật của bạn & lập lịch học' }
];

export function getContextPresetPrompts(activeTab) {
  if (activeTab === 'chinese_writing' || activeTab === 'chinese_theory' || activeTab === 'chinese_dict') {
    return [
      'Chiết tự chữ "好" và "爱" theo 214 bộ thủ & mẹo nhớ nhanh',
      'Phân biệt câu chữ 把 (bǎ) và câu chữ 被 (bèi) kèm ví dụ HSK',
      'Khi nào dùng 了 (le), 过 (guo), 着 (zhe) trong tiếng Trung?',
      'Biến điệu thanh 3 và quy tắc viết 7 nét bút thuận chuẩn là gì?'
    ];
  }
  if (activeTab === 'english_theory' || activeTab === 'flashcards') {
    return [
      'Phân biệt Present Perfect vs Past Simple kèm 3 bẫy hay sai nhất',
      'Cách dùng Đảo ngữ (Inversion) & Câu điều kiện hỗn hợp đạt IELTS 8.0+',
      'So sánh make / do / take với collocation hay gặp nhất',
      'Sửa giúp mình câu: "Despite he studied hard, he didn\'t passed."'
    ];
  }
  return [
    'Phân tích tiến độ học hiện tại của mình và gợi ý bài cần học hôm nay',
    'Chiết tự chữ Hán "学习" và dạy mình cách phát âm chuẩn',
    'Giải thích 12 thì Tiếng Anh bằng công thức ngắn gọn dễ nhớ nhất',
    'Cách nhớ nhanh 214 bộ thủ Tiếng Trung thông dụng nhất'
  ];
}

function extractHanziChars(text) {
  return Array.from(String(text || '')).filter((ch) => /[\u4e00-\u9fff\u2f00-\u2fdf]/.test(ch));
}

export function retrieveAppKnowledgeGrounding(query) {
  const cleanQ = String(query || '').trim();
  const qLower = cleanQ.toLowerCase();
  const tokens = qLower.split(/[\s,.;:!?'"“”()\[\]{}]+/).filter((t) => t.length >= 2);
  const hanziChars = extractHanziChars(cleanQ);

  // 1. Match 214 Kangxi Radicals
  const matchedRadicals = [];
  for (const r of ALL_214_KANGXI_RADICALS) {
    if (
      hanziChars.includes(r.rad) ||
      (r.variants && hanziChars.some((c) => r.variants.includes(c))) ||
      (r.ex && hanziChars.some((c) => r.ex.includes(c))) ||
      (qLower.length >= 2 && (qLower.includes(r.hv.toLowerCase()) || r.meaning.toLowerCase().includes(qLower)))
    ) {
      matchedRadicals.push(r);
      if (matchedRadicals.length >= 6) break;
    }
  }

  // 2. Match Chinese Dictionary (2,310+ entries)
  let matchedZh = [];
  if (hanziChars.length > 0) {
    for (const h of hanziChars.slice(0, 4)) {
      const hits = searchChineseEntries(CHINESE_DICTIONARY_DATABASE, h, 'hanzi_radical').slice(0, 2);
      matchedZh.push(...hits.map((x) => x.entry));
    }
  }
  if (matchedZh.length === 0 && cleanQ.length >= 2) {
    const queryPiece = hanziChars.join('') || tokens.find((t) => t.length >= 2) || cleanQ;
    matchedZh = searchChineseEntries(CHINESE_DICTIONARY_DATABASE, queryPiece, 'all')
      .slice(0, 3)
      .map((x) => x.entry);
  }
  matchedZh = Array.from(new Map(matchedZh.map((item) => [item.id, item])).values()).slice(0, 4);

  // 3. Match English Vocabulary (1,500+ words)
  const matchedEn = [];
  if (tokens.length > 0) {
    for (const v of VOCABULARY_DATABASE) {
      const wLower = (v.word || '').toLowerCase();
      if (tokens.includes(wLower) || (qLower.length >= 3 && (wLower === qLower || (v.meaning || '').toLowerCase().includes(qLower)))) {
        matchedEn.push(v);
        if (matchedEn.length >= 4) break;
      }
    }
  }

  // 4. Match English Theory A0–C2 Topics
  const matchedEnTopics = [];
  for (const domain of ENGLISH_THEORY_DOMAINS) {
    for (const topic of domain.topics) {
      const hay = `${domain.title} ${topic.title} ${topic.formulas.join(' ')} ${topic.trap || ''}`.toLowerCase();
      if (
        (qLower.length >= 3 && hay.includes(qLower)) ||
        tokens.some((tok) => tok.length >= 3 && hay.includes(tok))
      ) {
        matchedEnTopics.push({ domainTitle: domain.title, domainLevel: domain.levelRange, topic });
        if (matchedEnTopics.length >= 3) break;
      }
    }
    if (matchedEnTopics.length >= 3) break;
  }

  // 5. Match Chinese Theory HSK 1–9 Topics + Chengyu + Measure Words
  const matchedZhTopics = [];
  for (const domain of CHINESE_THEORY_DOMAINS) {
    for (const topic of domain.topics) {
      const hay = `${domain.title} ${topic.title} ${topic.formulas.join(' ')} ${topic.trap || ''}`.toLowerCase();
      if (
        (qLower.length >= 2 && hay.includes(qLower)) ||
        hanziChars.some((ch) => hay.includes(ch)) ||
        tokens.some((tok) => tok.length >= 3 && hay.includes(tok))
      ) {
        matchedZhTopics.push({ domainTitle: domain.title, domainLevel: domain.levelRange, topic });
        if (matchedZhTopics.length >= 3) break;
      }
    }
    if (matchedZhTopics.length >= 3) break;
  }

  const matchedChengyu = CHINESE_CHENGYU_LIST.filter(
    (c) => hanziChars.some((ch) => c.zh.includes(ch)) || (qLower.length >= 3 && c.meaning.toLowerCase().includes(qLower))
  ).slice(0, 2);

  const matchedMw = CHINESE_MEASURE_WORDS.filter(
    (m) => hanziChars.some((ch) => m.mw.includes(ch) || m.ex.includes(ch)) || (qLower.length >= 3 && m.usage.toLowerCase().includes(qLower))
  ).slice(0, 3);

  const lines = [];
  if (matchedRadicals.length > 0) {
    lines.push(
      'BỘ THỦ KHANG HY LIÊN QUAN:\n' +
        matchedRadicals
          .map((r) => `- Bộ #${r.id} ${r.rad}${r.variants ? ` (${r.variants})` : ''}: Hán-Việt "${r.hv}", Pinyin [${r.pinyin}], ${r.strokes} nét, nghĩa: ${r.meaning}. VD: ${r.ex}`)
          .join('\n')
    );
  }
  if (matchedZh.length > 0) {
    lines.push(
      'TỪ ĐIỂN TIẾNG TRUNG (HSK):\n' +
        matchedZh
          .map((z) => `- ${z.hanzi} [${z.pinyin}] (Hán-Việt: ${z.hanViet || '-'}, HSK ${z.hsk}): ${z.meaning}. Bộ: ${z.radical || '-'} (${z.strokes} nét). VD: ${z.exampleZh || ''} -> ${z.exampleVi || ''}`)
          .join('\n')
    );
  }
  if (matchedEn.length > 0) {
    lines.push(
      'TỪ ĐIỂN TIẾNG ANH 3D:\n' +
        matchedEn
          .map((e) => `- ${e.word} ${e.ipa || ''} (${e.type || ''}, ${e.level}): ${e.meaning}. VD: ${e.example || ''} -> ${e.exampleVi || ''}`)
          .join('\n')
    );
  }
  if (matchedEnTopics.length > 0) {
    lines.push(
      'LÝ THUYẾT TIẾNG ANH TRONG KHO A0–C2:\n' +
        matchedEnTopics
          .map((t) => `- [${t.domainLevel}] ${t.topic.title}: Công thức: ${t.topic.formulas.join(' | ')}. Bẫy thi: ${t.topic.trap || 'N/A'}`)
          .join('\n')
    );
  }
  if (matchedZhTopics.length > 0) {
    lines.push(
      'LÝ THUYẾT TIẾNG TRUNG TRONG KHO HSK 1–9:\n' +
        matchedZhTopics
          .map((t) => `- [${t.domainLevel}] ${t.topic.title}: Công thức: ${t.topic.formulas.join(' | ')}. Bẫy thi: ${t.topic.trap || 'N/A'}`)
          .join('\n')
    );
  }
  if (matchedChengyu.length > 0) {
    lines.push(
      'THÀNH NGỮ (CHENGYU):\n' +
        matchedChengyu.map((c) => `- ${c.zh} [${c.pinyin}] (${c.hv}): ${c.meaning}`).join('\n')
    );
  }
  if (matchedMw.length > 0) {
    lines.push(
      'LƯỢNG TỪ TIẾNG TRUNG:\n' +
        matchedMw.map((m) => `- ${m.mw} [${m.pinyin}]: ${m.usage} (VD: ${m.ex})`).join('\n')
    );
  }

  return {
    hanziChars,
    groundingText: lines.join('\n\n'),
    matches: {
      radicals: matchedRadicals,
      zhWords: matchedZh,
      enWords: matchedEn,
      enTopics: matchedEnTopics,
      zhTopics: matchedZhTopics
    }
  };
}

function buildLocalFallbackAnswer({ query, mode, rag, activeTab }) {
  const sections = [];
  const prog = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;

  if (mode === 'study_plan' || query.toLowerCase().includes('lộ trình') || query.toLowerCase().includes('tiến độ')) {
    sections.push(`🎯 **Phân Tích Tiến Độ Thực Tế Của Bạn (Local AI Coach):**`);
    sections.push(
      `• Sao tích lũy: **${prog.stars} ⭐** • Chuỗi học: **${prog.streakDays} ngày**\n• Từ Tiếng Anh đã thuộc: **${prog.masteredCount || 0} / 1,500 từ**\n• Từ Tiếng Trung HSK đã thuộc: **${prog.zhMasteredCount || 0} / 2,310 từ**\n• Chữ Hán & Bộ Thủ đã luyện viết nét: **${writingCount} chữ**`
    );
    sections.push(
      `📌 **Kế Hoạch Vàng 20 Phút Hôm Nay:**\n1. **5 phút Khởi động**: Vào *Ôn Tập SRS SM-2* trả thẻ đến hạn để khóa trí nhớ dài hạn.\n2. **8 phút Lý thuyết Lật Sách**: Đọc 2 trang tiếp theo trong *Lý Thuyết Anh A0–C2* hoặc *Lý Thuyết Trung HSK 1–9* (vị trí trang của bạn đã được Vault lưu tự động!).\n3. **7 phút Thực hành Viết & Phản xạ**: Chọn 3 bộ thủ mới ở *Studio Luyện Viết Chữ Hán*, tô đúng thứ tự nét để nhận thêm ⭐.`
    );
    return sections.join('\n\n');
  }

  if (rag.matches.radicals.length > 0) {
    sections.push(`🀄 **Chiết Tự & Phân Tích Bộ Thủ Khang Hy (214 Bộ Chuẩn):**`);
    rag.matches.radicals.forEach((r) => {
      sections.push(
        `• **Bộ #${r.id} ${r.rad}**${r.variants ? ` (Biến thể: ${r.variants})` : ''} — Hán-Việt: **${r.hv}** | Pinyin: \`${r.pinyin}\` | **${r.strokes} nét**\n  ↳ Ý nghĩa tượng hình: ${r.meaning}\n  ↳ Chữ mẫu chứa bộ này: **${r.ex}**`
      );
    });
  }

  if (rag.matches.zhWords.length > 0) {
    sections.push(`🇨🇳 **Dữ Liệu Từ Điển HSK Trong Hệ Thống:**`);
    rag.matches.zhWords.forEach((z) => {
      sections.push(
        `• **${z.hanzi}** (${z.traditional && z.traditional !== z.hanzi ? `Phồn thể: ${z.traditional} • ` : ''}Pinyin: \`${z.pinyin}\` • Hán-Việt: **${z.hanViet || '—'}** • HSK ${z.hsk})\n  ↳ Nghĩa: **${z.meaning}** | Bộ thủ: ${z.radical || '—'} (${z.strokes} nét)\n  ↳ Ví dụ: *${z.exampleZh || ''}* (${z.examplePinyin || ''}) → ${z.exampleVi || ''}`
      );
    });
  }

  if (rag.matches.enWords.length > 0) {
    sections.push(`🇬🇧 **Từ Điển Tiếng Anh 3D Longman Trong Hệ Thống:**`);
    rag.matches.enWords.forEach((e) => {
      sections.push(
        `• **${e.word}** \`${e.ipa || ''}\` (${e.type || 'vocab'}, ${e.level})\n  ↳ Nghĩa: **${e.meaning}**\n  ↳ Ví dụ: *"${e.example || ''}"* → ${e.exampleVi || ''}`
      );
    });
  }

  if (rag.matches.enTopics.length > 0) {
    sections.push(`📘 **Kiến Thức Từ Sách Lý Thuyết Tiếng Anh A0 → C2:**`);
    rag.matches.enTopics.forEach((t) => {
      sections.push(
        `• **[${t.domainLevel}] ${t.topic.title}** (${t.domainTitle})\n  ↳ Công thức vàng: \`${t.topic.formulas.join('  •  ')}\`\n  ↳ Chi tiết: ${t.topic.details[0] || ''}\n  ↳ ⚠️ Bẫy hay sai: ${t.topic.trap || 'Không có'}`
      );
    });
  }

  if (rag.matches.zhTopics.length > 0) {
    sections.push(`🏮 **Kiến Thức Từ Sách Lý Thuyết Tiếng Trung HSK 1 → 9:**`);
    rag.matches.zhTopics.forEach((t) => {
      sections.push(
        `• **[${t.domainLevel}] ${t.topic.title}** (${t.domainTitle})\n  ↳ Công thức: \`${t.topic.formulas.join('  •  ')}\`\n  ↳ Chi tiết: ${t.topic.details[0] || ''}\n  ↳ ⚠️ Bẫy HSK hay nhầm: ${t.topic.trap || 'Không có'}`
      );
    });
  }

  if (mode === 'grammar_fix') {
    sections.push(
      `✍️ **Mẹo Sửa Câu & Nâng Cấp Diễn Đạt:**\n1. Kiểm tra hòa hợp Chủ ngữ – Động từ (S-V Agreement) và Thì của động từ theo trạng từ thời gian.\n2. Với câu nối nhượng bộ: dùng \`Although + S + V\` hoặc \`Despite + Noun/V-ing\` (tuyệt đối không gộp chung).\n3. Với tiếng Trung: giữ đúng trật tự Vàng **Chủ ngữ + Thời gian + Địa điểm + Cách thức + Động từ + Tân ngữ**.\n\n💡 *Kết nối Internet qua Cloudflare Workers AI Edge hoặc nhập Gemini Key trong ⚙️ Cài Đặt AI để chấm chữa từng từ cho đoạn văn dài!*`
    );
  }

  if (sections.length === 0) {
    const irregularSample = ENGLISH_IRREGULAR_VERBS[0];
    const pvSample = ENGLISH_PHRASAL_VERBS[0];
    sections.push(
      `🧠 **Trợ Lý Song Ngữ (Local Knowledge Brain — Đang hoạt động trực tiếp trên trình duyệt):**\nMình vừa tra toàn bộ **214 Bộ Thủ Khang Hy**, **1,500+ Từ Anh**, **2,310+ Từ Trung HSK**, **Bách Khoa A0–C2** và **HSK 1–9** cho câu hỏi: *"${query}"*.`
    );
    sections.push(
      `💡 Để nhận kết quả chi tiết nhất ngay lập tức, bạn có thể:\n• Gõ trực tiếp **từ Tiếng Anh**, **chữ Hán** (VD: \`爱\`, \`好\`, \`学\`), **tên Bộ thủ** (VD: \`bộ thủy\`, \`bộ nhân\`) hoặc **tên chủ điểm ngữ pháp** (VD: \`hiện tại hoàn thành\`, \`câu chữ ba\`, \`đảo ngữ\`, \`lượng từ\`).\n• Bấm vào nút **✍️ Viết Từng Nét** hoặc **📖 Mở Sách Lý Thuyết** ở bên dưới để thực hành trực tiếp!\n\n📌 *Gợi ý mẫu ngẫu nhiên hôm nay:* Động từ BQT \`${irregularSample?.v1 || 'go'} - ${irregularSample?.v2 || 'went'} - ${irregularSample?.v3 || 'gone'}\` | Phrasal Verb \`${pvSample?.pv || 'look up'}\` (${pvSample?.meaning || 'tra cứu'}).`
    );
  }

  return sections.join('\n\n');
}

export async function probeAiEngineStatus() {
  const hasGeminiKey = Boolean(safeLocalGet(GEMINI_KEY_STORAGE, ''));
  let workersAiReady = false;
  let primaryModel = '@cf/qwen/qwen2.5-7b-instruct-awq';

  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 2500);
    const res = await fetch('/api/ai/health', { signal: controller.signal });
    clearTimeout(tid);
    if (res.ok) {
      const data = await res.json();
      workersAiReady = Boolean(data?.ok && data?.workersAiConfigured);
      if (data?.primaryModel) primaryModel = data.primaryModel;
    }
  } catch {}

  return {
    workersAiReady,
    hasGeminiKey,
    primaryModel,
    activeLabel: hasGeminiKey
      ? '✨ Gemini Flash + RAG Song Ngữ'
      : workersAiReady
      ? '⚡ Cloudflare Workers AI Edge'
      : '🧠 Local Knowledge Brain'
  };
}

export async function askGlobalAiTutor({
  query,
  mode = 'tutor',
  history = [],
  activeTab = 'home',
  userProfile = null
}) {
  const rag = retrieveAppKnowledgeGrounding(query);
  const progress = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;
  const modeMeta = AI_MODES.find((m) => m.id === mode) || AI_MODES[0];

  const systemPrompt = [
    'Bạn là Siêu Gia Sư AI Song Ngữ Anh – Trung – Việt của Học Viện KIDS ACADEMY V8.0.',
    `Chế độ hiện tại: ${modeMeta.label} (${modeMeta.desc}). Trang học viên đang mở: ${activeTab}.`,
    `Hồ sơ học viên: ${userProfile?.name || 'Học viên'}, Sao: ${progress.stars} ⭐, Chuỗi: ${progress.streakDays} ngày, Đã tập viết ${writingCount} chữ Hán.`,
    'Quy tắc trả lời BẮT BUỘC:',
    '1. Trả lời bằng tiếng Việt cực kỳ rõ ràng, khoa học, có cấu trúc bullet đẹp, dễ hiểu cho mọi lứa tuổi.',
    '2. Với Tiếng Anh: luôn kèm phiên âm IPA, loại từ, công thức, ví dụ dịch Việt và cảnh báo lỗi hay sai.',
    '3. Với Tiếng Trung: luôn kèm Chữ Giản thể + Pinyin có dấu + Âm Hán-Việt + Chiết tự Bộ thủ + Ví dụ thực tế.',
    '4. Nếu chế độ là "grammar_fix", chấm điểm band ước lượng (IELTS/HSK), chỉ ra lỗi sai chi tiết và viết lại 2 phiên bản: Tự nhiên & Học thuật cao cấp.',
    '5. Không bao giờ bịa kiến thức; ưu tiên sử dụng Dữ Liệu Tham Chiếu Xác Thực bên dưới nếu có.',
    rag.groundingText ? `\n=== DỮ LIỆU THAM CHIẾU XÁC THỰC TRONG HỆ THỐNG ===\n${rag.groundingText}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const trimmedHistory = (Array.isArray(history) ? history : [])
    .slice(-6)
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role, content: String(m.content || '').slice(0, 1400) }));

  // Tier 2 Priority if User specifically supplied a personal Gemini API key
  const geminiKey = safeLocalGet(GEMINI_KEY_STORAGE, '');
  if (geminiKey && typeof geminiKey === 'string' && geminiKey.trim().length > 12) {
    try {
      const genAI = new GoogleGenerativeAI(geminiKey.trim());
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const convoText = trimmedHistory
        .map((m) => `${m.role === 'user' ? 'Học viên' : 'Gia sư AI'}: ${m.content}`)
        .join('\n');
      const fullPrompt = `${systemPrompt}\n\n${convoText ? `Lịch sử gần đây:\n${convoText}\n\n` : ''}Câu hỏi mới của học viên: ${query}`;
      const result = await model.generateContent(fullPrompt);
      const reply = result?.response?.text?.();
      if (reply && reply.trim().length > 10) {
        return {
          reply: reply.trim(),
          provider: 'gemini-2.0-flash',
          providerLabel: '✨ Google Gemini 2.0 Flash',
          rag
        };
      }
    } catch (err) {
      console.warn('[GlobalAiEngine] Gemini key fallback to Workers AI:', err?.message);
    }
  }

  // Tier 1: Cloudflare Workers AI Edge (/api/ai/chat) — Zero API Key needed!
  try {
    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 18000);
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: systemPrompt },
          ...trimmedHistory,
          { role: 'user', content: query }
        ],
        maxTokens: 950,
        temperature: 0.4
      })
    });
    clearTimeout(tid);
    if (res.ok) {
      const data = await res.json();
      if (data?.ok && data?.reply && data.reply.trim().length > 8) {
        return {
          reply: data.reply.trim(),
          provider: data.model || 'cloudflare-workers-ai',
          providerLabel: '⚡ Cloudflare Workers AI Edge',
          rag
        };
      }
    }
  } catch (err) {
    console.warn('[GlobalAiEngine] Edge AI fallback to Local Synthesizer:', err?.message);
  }

  // Tier 3: Instant Offline Local Neuro-Symbolic Synthesizer (Always succeeds!)
  return {
    reply: buildLocalFallbackAnswer({ query, mode, rag, activeTab }),
    provider: 'local-neuro-symbolic',
    providerLabel: '🧠 Local Knowledge Brain (Offline-Ready)',
    rag
  };
}

export function saveUserGeminiKey(key) {
  return safeLocalSet(GEMINI_KEY_STORAGE, String(key || '').trim());
}
