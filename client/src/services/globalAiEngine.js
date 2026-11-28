/**
 * globalAiEngine.js — Unified On-Demand Bilingual Neuro-Symbolic + Edge LLM Tutor Engine
 *
 * ZERO BOOT FOOTPRINT: Heavy dictionaries (EN 1,500+, ZH 2,310+, 214 Radicals, A0–C2 & HSK 1–9
 * encyclopedias, @google/generative-ai) are NEVER parsed at startup. They are loaded dynamically
 * ONLY when a user invokes AI and released cleanly on idle/sleep via resourceLifecycleManager.
 */

import { safeLocalGet, safeLocalSet, getWritingMasteryMap } from './userStateVault.js';
import { getUnifiedProgressSnapshot } from './learningProgressHub.js';
import { registerSubsystem, markSubsystemActive } from './resourceLifecycleManager.js';

export const GEMINI_KEY_STORAGE = 'kids_gemini_api_key_v1';

export const AI_MODES = [
  { id: 'tutor', label: '🧠 Gia Sư Song Ngữ', desc: 'Giải thích mọi câu hỏi Anh – Trung – Lý thuyết' },
  { id: 'grammar_fix', label: '✍️ Sửa Câu & Nâng Band', desc: 'Sửa lỗi ngữ pháp, gợi ý viết IELTS 8.0 / HSK 6' },
  { id: 'hanzi_decompose', label: '🀄 Chiết Tự Chữ Hán', desc: 'Tách bộ thủ 214, âm Hán-Việt, bút thuận & mẹo nhớ' },
  { id: 'study_plan', label: '🗺️ Cố Vấn Lộ Trình', desc: 'Phân tích tiến độ thật của bạn & lập lịch học' }
];

// Ephemeral on-demand cache — automatically cleared on Idle / Sleep / Eco Mode
let ragCache = null;

export function releaseAiKnowledgeCache() {
  const hadData = Boolean(ragCache);
  ragCache = null;
  return hadData;
}

registerSubsystem({
  id: 'ai_knowledge_rag',
  name: 'Bộ Não Tri Thức AI Song Ngữ (3,800+ Từ & Lý Thuyết)',
  category: 'ai',
  estMemoryMB: 6.4,
  canHibernate: true,
  initialState: 'sleeping',
  onSleep: () => {
    releaseAiKnowledgeCache();
  }
});

async function loadRagKnowledgeModules(needs = { en: true, zh: true, radicals: true, theory: true }) {
  if (!ragCache) ragCache = {};
  const tasks = [];

  if (needs.en && !ragCache.vocabDb) {
    tasks.push(
      import('../constants/kidsVocabularyDatabase.js').then((m) => {
        if (ragCache) ragCache.vocabDb = m.VOCABULARY_DATABASE || [];
      })
    );
  }
  if (needs.zh && !ragCache.zhDb) {
    tasks.push(
      import('../constants/chineseDictionaryDatabase.js').then((m) => {
        if (ragCache) {
          ragCache.zhDb = m.CHINESE_DICTIONARY_DATABASE || [];
          ragCache.searchChineseEntries = m.searchChineseEntries;
        }
      })
    );
  }
  if (needs.radicals && !ragCache.radicals) {
    tasks.push(
      import('../data/kangxi214Radicals.js').then((m) => {
        if (ragCache) ragCache.radicals = m.ALL_214_KANGXI_RADICALS || [];
      })
    );
  }
  if (needs.theory && !ragCache.enTheory) {
    tasks.push(
      import('../data/englishTheoryEncyclopedia.js').then((m) => {
        if (ragCache) {
          ragCache.enTheory = m.ENGLISH_THEORY_DOMAINS || [];
          ragCache.enIrreg = m.ENGLISH_IRREGULAR_VERBS || [];
          ragCache.enPhrasal = m.ENGLISH_PHRASAL_VERBS || [];
        }
      })
    );
  }
  if (needs.theory && !ragCache.zhTheory) {
    tasks.push(
      import('../data/chineseTheoryEncyclopedia.js').then((m) => {
        if (ragCache) {
          ragCache.zhTheory = m.CHINESE_THEORY_DOMAINS || [];
          ragCache.zhMw = m.CHINESE_MEASURE_WORDS || [];
          ragCache.zhChengyu = m.CHINESE_CHENGYU_LIST || [];
        }
      })
    );
  }

  if (tasks.length > 0) {
    await Promise.all(tasks);
  }
  markSubsystemActive('ai_knowledge_rag', 6.4);
  return ragCache || {};
}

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

export async function retrieveAppKnowledgeGrounding(query) {
  const cleanQ = String(query || '').trim();
  const qLower = cleanQ.toLowerCase();
  const tokens = qLower.split(/[\s,.;:!?'"“”()\[\]{}]+/).filter((t) => t.length >= 2);
  const hanziChars = extractHanziChars(cleanQ);

  const hasAsciiWords = /[a-z]{2,}/i.test(cleanQ);
  const mods = await loadRagKnowledgeModules({
    en: hasAsciiWords,
    zh: hanziChars.length > 0 || /hsk|pinyin|bộ|trung|lượng từ|thành ngữ|hán/i.test(cleanQ),
    radicals: hanziChars.length > 0 || /bộ thủ|chiết tự|khang hy|radical/i.test(cleanQ),
    theory: true
  });

  const radicals = mods.radicals || [];
  const zhDb = mods.zhDb || [];
  const vocabDb = mods.vocabDb || [];
  const enTheory = mods.enTheory || [];
  const zhTheory = mods.zhTheory || [];
  const zhChengyu = mods.zhChengyu || [];
  const zhMw = mods.zhMw || [];

  const matchedRadicals = [];
  for (const r of radicals) {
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

  let matchedZh = [];
  if (zhDb.length > 0 && typeof mods.searchChineseEntries === 'function') {
    if (hanziChars.length > 0) {
      for (const h of hanziChars.slice(0, 4)) {
        const hits = mods.searchChineseEntries(zhDb, h, 'hanzi_radical').slice(0, 2);
        matchedZh.push(...hits.map((x) => x.entry));
      }
    }
    if (matchedZh.length === 0 && cleanQ.length >= 2) {
      const queryPiece = hanziChars.join('') || tokens.find((t) => t.length >= 2) || cleanQ;
      matchedZh = mods.searchChineseEntries(zhDb, queryPiece, 'all').slice(0, 3).map((x) => x.entry);
    }
    matchedZh = Array.from(new Map(matchedZh.map((item) => [item.id, item])).values()).slice(0, 4);
  }

  const matchedEn = [];
  if (vocabDb.length > 0 && tokens.length > 0) {
    for (const v of vocabDb) {
      const wLower = (v.word || '').toLowerCase();
      if (tokens.includes(wLower) || (qLower.length >= 3 && (wLower === qLower || (v.meaning || '').toLowerCase().includes(qLower)))) {
        matchedEn.push(v);
        if (matchedEn.length >= 4) break;
      }
    }
  }

  const matchedEnTopics = [];
  for (const domain of enTheory) {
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

  const matchedZhTopics = [];
  for (const domain of zhTheory) {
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

  const matchedChengyu = zhChengyu
    .filter((c) => hanziChars.some((ch) => c.zh.includes(ch)) || (qLower.length >= 3 && c.meaning.toLowerCase().includes(qLower)))
    .slice(0, 2);

  const matchedMw = zhMw
    .filter((m) => hanziChars.some((ch) => m.mw.includes(ch) || m.ex.includes(ch)) || (qLower.length >= 3 && m.usage.toLowerCase().includes(qLower)))
    .slice(0, 3);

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

function buildLocalFallbackAnswer({ query, mode, rag }) {
  const sections = [];
  const prog = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;

  if (mode === 'study_plan' || query.toLowerCase().includes('lộ trình') || query.toLowerCase().includes('tiến độ')) {
    sections.push(`🎯 **Phân Tích Tiến Độ Thực Tế Của Bạn (Local AI Coach):**`);
    sections.push(
      `• Sao tích lũy: **${prog.stars} ⭐** • Chuỗi học: **${prog.streakDays} ngày**\n• Từ Tiếng Anh đã thuộc: **${prog.masteredCount || 0} / 1,500 từ**\n• Từ Tiếng Trung HSK đã thuộc: **${prog.zhMasteredCount || 0} / 2,310 từ**\n• Chữ Hán & Bộ Thủ đã luyện viết nét: **${writingCount} chữ**`
    );
    sections.push(
      `📌 **Kế Hoạch Vàng 20 Phút Hôm Nay:**\n1. **5 phút Khởi động**: Vào *Ôn Tập SRS SM-2* trả thẻ đến hạn để khóa trí nhớ dài hạn.\n2. **8 phút Lý thuyết Lật Sách**: Đọc 2 trang tiếp theo trong *Lý Thuyết Anh A0–C2* hoặc *Lý Thuyết Trung HSK 1–9*.\n3. **7 phút Thực hành Viết & Phản xạ**: Chọn 3 bộ thủ mới ở *Studio Luyện Viết Chữ Hán*, tô đúng thứ tự nét để nhận thêm ⭐.`
    );
    return sections.join('\n\n');
  }

  if (rag.matches.radicals.length > 0) {
    sections.push(`🀄 **Chiết Tự & Phân Tích Bộ Thủ Khang Hy (214 Bộ Chuẩn):**`);
    rag.matches.radicals.forEach((r) => {
      sections.push(
        `• **Bộ #${r.id} ${r.rad}**${r.variants ? ` (Biến thể: ${r.variants})` : ''} — Hán-Việt: **${r.hv}** | Pinyin: \`${r.pinyin}\` | **${r.strokes} nét**\n  ↳ Ý nghĩa: ${r.meaning}\n  ↳ Chữ mẫu: **${r.ex}**`
      );
    });
  }

  if (rag.matches.zhWords.length > 0) {
    sections.push(`🇨🇳 **Dữ Liệu Từ Điển HSK Trong Hệ Thống:**`);
    rag.matches.zhWords.forEach((z) => {
      sections.push(
        `• **${z.hanzi}** (Pinyin: \`${z.pinyin}\` • Hán-Việt: **${z.hanViet || '—'}** • HSK ${z.hsk})\n  ↳ Nghĩa: **${z.meaning}** | Bộ thủ: ${z.radical || '—'} (${z.strokes} nét)\n  ↳ Ví dụ: *${z.exampleZh || ''}* → ${z.exampleVi || ''}`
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
        `• **[${t.domainLevel}] ${t.topic.title}** (${t.domainTitle})\n  ↳ Công thức: \`${t.topic.formulas.join(' • ')}\`\n  ↳ ⚠️ Bẫy thi: ${t.topic.trap || 'Không có'}`
      );
    });
  }

  if (rag.matches.zhTopics.length > 0) {
    sections.push(`🏮 **Kiến Thức Từ Sách Lý Thuyết Tiếng Trung HSK 1 → 9:**`);
    rag.matches.zhTopics.forEach((t) => {
      sections.push(
        `• **[${t.domainLevel}] ${t.topic.title}** (${t.domainTitle})\n  ↳ Công thức: \`${t.topic.formulas.join(' • ')}\`\n  ↳ ⚠️ Bẫy HSK: ${t.topic.trap || 'Không có'}`
      );
    });
  }

  if (sections.length === 0) {
    const irregularSample = ragCache?.enIrreg?.[0];
    const pvSample = ragCache?.enPhrasal?.[0];
    sections.push(
      `🧠 **Trợ Lý Song Ngữ (Local Knowledge Brain — On-Demand):**\nMình vừa tra cứu tri thức hệ thống cho: *"${query}"*. Hãy nhập trực tiếp **chữ Hán**, **từ Tiếng Anh**, **tên bộ thủ** hoặc **chủ điểm ngữ pháp** để nhận công thức chi tiết tức thì!` +
        (irregularSample
          ? `\n\n📌 *Mẫu gợi ý:* Động từ BQT \`${irregularSample.v1} - ${irregularSample.v2} - ${irregularSample.v3}\` | Phrasal \`${pvSample?.pv || 'look up'}\`.`
          : '')
    );
  }

  return sections.join('\n\n');
}

export async function probeAiEngineStatus() {
  const hasGeminiKey = Boolean(safeLocalGet(GEMINI_KEY_STORAGE, ''));
  let workersAiReady = false;
  let primaryModel = '@cf/meta/llama-3.3-70b-instruct-fp8-fast';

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
  const rag = await retrieveAppKnowledgeGrounding(query);
  const progress = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;
  const modeMeta = AI_MODES.find((m) => m.id === mode) || AI_MODES[0];

  const systemPrompt = [
    'Bạn là Siêu Gia Sư AI Song Ngữ Anh – Trung – Việt của Học Viện KIDS ACADEMY V8.0.',
    `Chế độ hiện tại: ${modeMeta.label} (${modeMeta.desc}). Trang đang mở: ${activeTab}.`,
    `Hồ sơ: ${userProfile?.name || 'Học viên'}, Sao: ${progress.stars} ⭐, Chuỗi: ${progress.streakDays} ngày, Chữ Hán đã tập viết: ${writingCount}.`,
    'Quy tắc: Trả lời tiếng Việt súc tích, có IPA/Pinyin, Hán-Việt, bộ thủ, công thức và ví dụ rõ ràng. Ưu tiên Dữ Liệu Tham Chiếu bên dưới.',
    rag.groundingText ? `\n=== DỮ LIỆU THAM CHIẾU XÁC THỰC ===\n${rag.groundingText}` : ''
  ]
    .filter(Boolean)
    .join('\n');

  const trimmedHistory = (Array.isArray(history) ? history : [])
    .slice(-6)
    .filter((m) => m.role === 'user' || m.role === 'assistant')
    .map((m) => ({ role: m.role, content: String(m.content || '').slice(0, 1400) }));

  // Tier 2 Priority when User supplied personal Gemini Key (imported on-demand!)
  const geminiKey = safeLocalGet(GEMINI_KEY_STORAGE, '');
  if (geminiKey && typeof geminiKey === 'string' && geminiKey.trim().length > 12) {
    try {
      const { GoogleGenerativeAI } = await import('@google/generative-ai');
      const genAI = new GoogleGenerativeAI(geminiKey.trim());
      const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
      const convoText = trimmedHistory
        .map((m) => `${m.role === 'user' ? 'Học viên' : 'Gia sư AI'}: ${m.content}`)
        .join('\n');
      const fullPrompt = `${systemPrompt}\n\n${convoText ? `Lịch sử:\n${convoText}\n\n` : ''}Câu hỏi: ${query}`;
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
    } catch {}
  }

  // Tier 1: Cloudflare Workers AI Edge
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
  } catch {}

  // Tier 3: Instant Offline Local Synthesizer
  return {
    reply: buildLocalFallbackAnswer({ query, mode, rag }),
    provider: 'local-neuro-symbolic',
    providerLabel: '🧠 Local Knowledge Brain (Offline-Ready)',
    rag
  };
}

export function saveUserGeminiKey(key) {
  return safeLocalSet(GEMINI_KEY_STORAGE, String(key || '').trim());
}
