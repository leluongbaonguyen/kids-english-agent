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
import { getLocalPlanItems, getTodayDateStr, getTodayWaterMl } from './dailyPlannerService.js';
import { isCurrentUserMinhAnhPlanner } from './accountSessionEngine.js';
import {
  EN_VOCAB_TOTAL,
  ZH_DICT_TOTAL,
  VIDEO_TOTAL,
  collectSystemAnalyticsSnapshot,
  evaluateSmartReminders,
  getAiCoachPrefs,
  getAiLiveContext,
  formatAnalyticsGroundingBlock,
  buildLiveExerciseHint,
  buildGameStrategyGuide,
  inferGameIdFromText
} from './aiCoachHub.js';
import {
  runClientRootDiagnostic,
  formatRootDiagnosticForAi
} from './rootSystemGovernance.js';

export const GEMINI_KEY_STORAGE = 'kids_gemini_api_key_v1';

// Exact 6 symmetric modes -> balanced 3×2 on mobile & desktop (zero orphan row)
export const AI_MODES = [
  { id: 'tutor', label: '🧠 Gia Sư', desc: 'Giải thích mọi câu hỏi Anh – Trung – Lý thuyết' },
  { id: 'exercise_coach', label: '🎯 Giải Bài & Ải', desc: 'Gợi ý từng bước bài tập, vượt 300 ải & mẹo 8 siêu game' },
  { id: 'grammar_fix', label: '✍️ Sửa Câu', desc: 'Sửa lỗi ngữ pháp, gợi ý viết IELTS 8.0 / HSK 6' },
  { id: 'hanzi_decompose', label: '🀄 Chiết Tự', desc: 'Tách bộ thủ 214, âm Hán-Việt, bút thuận & mẹo nhớ' },
  { id: 'study_plan', label: '📊 Phân Tích', desc: 'Phân tích dữ liệu thật toàn web, nhắc nhở & lập lịch' },
  { id: 'admin_ops', label: '⚡ Quản Trị', desc: 'Vận hành, chẩn đoán, cấu hình & thực thi tác vụ (Admin)' }
];

/**
 * Extracts a safe English or Chinese snippet for TTS (never feeds Vietnamese prose into EN TTS).
 */
export function extractSpeakableSnippet(rawContent = '') {
  const cleaned = String(rawContent || '')
    .replace(/:::system_action[\s\S]*?:::/gi, ' ')
    .replace(/[*`#_>]/g, ' ')
    .trim();
  if (!cleaned) return null;

  const zhMatches = cleaned.match(/[\u4e00-\u9fff，。！？、]+/g);
  if (zhMatches && zhMatches.join('').replace(/[，。！？、]/g, '').length >= 1) {
    return { lang: 'zh', text: zhMatches.join(' ').slice(0, 220) };
  }

  // Extract pure ASCII English runs bounded away from Vietnamese diacritic letters
  const viDiacritic = /[àáảãạăắằẳẵặâấầẩẫậđèéẻẽẹêếềểễệìíỉĩịòóỏõọôốồổỗộơớờởỡợùúủũụưứừửữựỳýỷỹỵ]/i;
  const words = cleaned.split(/\s+/);
  const runs = [];
  let cur = [];
  for (const rawWord of words) {
    const token = rawWord.replace(/^[^A-Za-zÀ-ỹ]+|[^A-Za-zÀ-ỹ0-9'-]+$/g, '');
    if (token && /^[A-Za-z][A-Za-z0-9'-]*$/.test(token) && !viDiacritic.test(rawWord)) {
      cur.push(token);
    } else {
      if (cur.length >= 2) runs.push(cur.join(' '));
      cur = [];
    }
  }
  if (cur.length >= 2) runs.push(cur.join(' '));

  const viStopNoise = new Set(['ban', 'cua', 'cho', 'voi', 'trong', 'nhung', 'khong', 'hay', 'de', 'va', 'la', 'co', 'mot', 'cac', 'nay', 'khi', 'sau', 'ngay', 'theo', 'ai', 'v21', 'v20']);
  const filtered = runs.filter((r) => {
    const parts = r.toLowerCase().split(' ');
    return parts.some((p) => p.length >= 3 && !viStopNoise.has(p));
  });
  if (filtered.length === 0) return null;
  return { lang: 'en', text: filtered.slice(0, 4).join('. ').slice(0, 220) };
}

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

export function getContextPresetPrompts(activeTab, mode = 'tutor', liveCtx = null, snapshot = null) {
  if (mode === 'exercise_coach') {
    if (liveCtx?.kind === 'exercise') {
      return [
        'Gợi ý từng bước cho câu bài tập đang mở (chưa lộ đáp án)',
        'Phân tích từ khóa & cấu trúc ngữ pháp của câu hiện tại',
        'Giải thích đầy đủ đáp án & bẫy hay sai của câu này',
        'Cho mình 2 câu ví dụ tương tự để nhớ chắc mẫu này'
      ];
    }
    const ns = snapshot?.arena?.nextStage || { tier: 1, stage: 1 };
    return [
      `Hướng dẫn vượt ải kế tiếp Cấp ${ns.tier} – Ải ${ns.stage} đạt 3 sao`,
      'Chiến thuật thắng Cờ Tỉ Phú Vũ Trụ 3D (gom quận & vượt chướng ngại)',
      'Mẹo leo Tháp 10 Tầng, Mê Cung BFS & Săn Kho Báu 6×5',
      'Phân tích Top lỗi sai trong Sổ Lỗi Sai & cách khắc phục'
    ];
  }
  const allowPlanner = isCurrentUserMinhAnhPlanner();
  if (mode === 'admin_ops' || activeTab === 'admin' || activeTab === '__admin_crud__') {
    const prompts = [
      '⚡ Quét lỗi, tối ưu hóa & chữa lành toàn hệ thống (Omni Auto-Fix)',
      '🔓 Mở khóa toàn bộ 300 ải Arena & 8 Siêu Game (Global)',
      '🔍 Chẩn đoán sức khỏe Cloudflare SQLite, module & lỗi mở',
      '📦 Xuất bản sao lưu dự phòng toàn hệ sinh thái JSON'
    ];
    if (allowPlanner) {
      prompts.splice(3, 0, '📅 Thiết kế trọn bộ Kế Hoạch Hằng Ngày & nạp 1 chạm');
    }
    return prompts;
  }
  if (mode === 'study_plan' || (allowPlanner && activeTab === 'daily_planner')) {
    const prompts = [
      '📊 Phân tích siêu chi tiết tiến độ toàn hệ thống & điểm yếu hôm nay',
      '🔔 Hôm nay mình còn nhiệm vụ, nhắc nhở & hoạt động nào cần làm?'
    ];
    if (allowPlanner) {
      prompts.push(
        '📅 Thiết kế Kế Hoạch Hằng Ngày (Việc làm + Học + 3 bữa) & nạp 1 chạm',
        '🍱 Gợi ý thực đơn Eat Clean sáng–trưa–tối đủ dinh dưỡng'
      );
    } else {
      prompts.push(
        '🎯 Lập lộ trình 20 phút luyện Anh 3D & HSK 3.0 hôm nay',
        '🏆 Chiến thuật leo 300 ải Siêu Trí Tuệ & tăng hạng nhanh'
      );
    }
    return prompts;
  }
  if (activeTab === 'super_arena') {
    return [
      'Chiến thuật thắng Cờ Tỉ Phú Vũ Trụ 3D & gom 3 Kỳ Quan Lv3',
      'Hướng dẫn vượt ải kế tiếp trong 300 Ải Siêu Trí Tuệ',
      'Phân tích Sổ Lỗi Sai & dạng bài mình yếu nhất',
      'Mẹo bật Ngôi Sao Hy Vọng ×2 trong Gameshow 5 vòng'
    ];
  }
  if (activeTab === 'chinese_writing' || activeTab === 'chinese_theory' || activeTab === 'chinese_dict') {
    return [
      'Chiết tự chữ "好" và "爱" theo 214 bộ thủ & mẹo nhớ nhanh',
      'Phân biệt câu chữ 把 (bǎ) và câu chữ 被 (bèi) kèm ví dụ HSK',
      'Lập kế hoạch ôn từ HSK 3.0 đến hạn & thi mô phỏng CBT',
      'Biến điệu thanh 3 và 7 quy tắc bút thuận chuẩn là gì?'
    ];
  }
  if (activeTab === 'english_theory' || activeTab === 'flashcards') {
    return [
      'Phân biệt Present Perfect vs Past Simple kèm 3 bẫy hay sai nhất',
      'Cách dùng Đảo ngữ (Inversion) & Câu điều kiện hỗn hợp IELTS 8.0+',
      'So sánh make / do / take với collocation hay gặp nhất',
      'Sửa giúp mình câu: "Despite he studied hard, he didn\'t passed."'
    ];
  }
  if (activeTab === 'video_academy' || activeTab === 'video_composer') {
    return [
      'Gợi ý cách học 1 video 10 phút theo phương pháp Shadowing hiệu quả',
      'Tóm tắt lộ trình kết hợp Video HD + Ôn SRS SM-2 để không quên từ',
      'Cách biến transcript video thành bài tập điền khuyết Cloze'
    ];
  }
  return [
    'Phân tích toàn bộ tiến độ hiện tại & nhắc việc cần làm hôm nay',
    'Chiến thuật chơi Cờ Tỉ Phú 3D & vượt ải Siêu Trí Tuệ',
    'Chiết tự chữ Hán "学习" và dạy cách phát âm chuẩn',
    'Giải thích 12 thì Tiếng Anh bằng công thức ngắn gọn dễ nhớ'
  ];
}

function extractHanziChars(text) {
  return Array.from(String(text || '')).filter((ch) => /[\u4e00-\u9fff\u2f00-\u2fdf]/.test(ch));
}

export async function retrieveAppKnowledgeGrounding(query, mode = 'tutor', options = {}) {
  const snapshot = options?.snapshot || collectSystemAnalyticsSnapshot();
  const liveCtx = options?.liveCtx !== undefined ? options.liveCtx : getAiLiveContext();
  const reminders = evaluateSmartReminders(snapshot, getAiCoachPrefs());

  const cleanQ = String(query || '').trim();
  const ctxSearchSeed = mode === 'exercise_coach' && liveCtx?.kind === 'exercise' && liveCtx.feedback
    ? ` ${liveCtx.term || ''} ${liveCtx.prompt || ''}`
    : (mode === 'exercise_coach' && liveCtx?.kind === 'exercise' ? ` ${liveCtx.prompt || ''}` : '');
  const searchSource = `${cleanQ}${ctxSearchSeed}`.trim();
  const qLower = cleanQ.toLowerCase();
  const tokens = searchSource.toLowerCase().split(/[\s,.;:!?'"“”()\[\]{}]+/).filter((t) => t.length >= 2);
  const hanziChars = extractHanziChars(searchSource);

  const isPureOpsOrPlan =
    (mode === 'admin_ops' || mode === 'study_plan') &&
    hanziChars.length === 0 &&
    !/ngữ pháp|grammar|thì |tense|phân biệt|sửa câu|chiết tự|bộ thủ|hán tự|ipa|pinyin|collocation/i.test(cleanQ);
  const hasAsciiWords = !isPureOpsOrPlan && /[a-z]{2,}/i.test(searchSource);
  const mods = isPureOpsOrPlan
    ? {}
    : await loadRagKnowledgeModules({
      en: hasAsciiWords,
      zh: hanziChars.length > 0 || /hsk|pinyin|bộ|trung|lượng từ|thành ngữ|hán/i.test(searchSource),
      radicals: hanziChars.length > 0 || /bộ thủ|chiết tự|khang hy|radical/i.test(searchSource),
      theory: mode === 'tutor' || mode === 'grammar_fix' || mode === 'exercise_coach' || /ngữ pháp|thì |công thức|câu điều kiện|đảo ngữ|phân biệt|把|被|了/i.test(searchSource)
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
      const hay = `${domain.title} ${topic.title} ${topic.bilingualSummary || ''} ${(topic.signalWords || []).join(' ')} ${topic.formulas.join(' ')} ${topic.memoryTip || ''} ${topic.trap || ''}`.toLowerCase();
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
      const hay = `${domain.title} ${topic.title} ${topic.bilingualSummary || ''} ${(topic.signalWords || []).join(' ')} ${topic.formulas.join(' ')} ${topic.memoryTip || ''} ${topic.trap || ''}`.toLowerCase();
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
        .map((t) => `- [${t.domainLevel}] ${t.topic.title}: ${t.topic.bilingualSummary ? `${t.topic.bilingualSummary} | ` : ''}Công thức: ${t.topic.formulas.join(' | ')}.${t.topic.memoryTip ? ` Mẹo: ${t.topic.memoryTip}` : ''} Bẫy thi: ${t.topic.trap || 'N/A'}`)
        .join('\n')
    );
  }
  if (matchedZhTopics.length > 0) {
    lines.push(
      'LÝ THUYẾT TIẾNG TRUNG TRONG KHO HSK 1–9:\n' +
      matchedZhTopics
        .map((t) => `- [${t.domainLevel}] ${t.topic.title}: ${t.topic.bilingualSummary ? `${t.topic.bilingualSummary} | ` : ''}Công thức: ${t.topic.formulas.join(' | ')}.${t.topic.memoryTip ? ` Mẹo: ${t.topic.memoryTip}` : ''} Bẫy thi: ${t.topic.trap || 'N/A'}`)
        .join('\n')
    );
  }
  if (matchedChengyu.length > 0) {
    lines.push(
      'THÀNH NGỮ (CHENGYU):\n' +
      matchedChengyu.map((c) => `- ${c.zh} [${c.pinyin}] (${c.hv}): ${c.meaning}${c.exampleZh ? ` | VD: ${c.exampleZh} (${c.exampleVi || ''})` : ''}`).join('\n')
    );
  }
  if (matchedMw.length > 0) {
    lines.push(
      'LƯỢNG TỪ TIẾNG TRUNG:\n' +
      matchedMw.map((m) => `- ${m.mw}${m.pinyin ? ` [${m.pinyin}]` : ''}: ${m.usage} (VD: ${m.ex})`).join('\n')
    );
  }

  // Live Edge & SQLite Admin Telemetry Grounding for System Autopilot
  let adminLiveStats = null;
  if (
    mode === 'admin_ops' ||
    /chẩn đoán|bảo trì|hệ thống|database|sqlite|lỗi|backup|sao lưu|module|config|cấu hình|theme|flag|người dùng|bài học/i.test(cleanQ)
  ) {
    try {
      const token = safeLocalGet('v5_auth_token', '');
      const userInfo = safeLocalGet('v5_user_info', null);
      const isRealAdminToken = Boolean(token) && !String(token).startsWith('token_v6_') && userInfo?.role === 'admin';
      const headers = isRealAdminToken ? { Authorization: `Bearer ${token}` } : {};
      const endpoint = isRealAdminToken ? '/api/v1/admin/sync/full' : '/api/v1/public/bootstrap';
      const ctrl = new AbortController();
      const t = setTimeout(() => ctrl.abort(), 5000);
      try {
        const snapRes = await fetch(endpoint, { headers, cache: 'no-store', signal: ctrl.signal });
        if (snapRes.ok) {
          adminLiveStats = await snapRes.json();
        }
      } finally {
        clearTimeout(t);
      }
    } catch { }
  }

  if (adminLiveStats) {
    const snap = adminLiveStats.data && typeof adminLiveStats.data === 'object' && !Array.isArray(adminLiveStats.data)
      ? adminLiveStats.data
      : adminLiveStats;
    const cfg = snap.systemConfig || snap.config || {};
    const rawMods = snap.modules || snap.moduleControls || [];
    const mods = Array.isArray(rawMods) ? rawMods : [];
    const enabledCnt = mods.filter((m) => m.enabled).length;
    const rawErrors = snap.errors || snap.errorLogs || [];
    const errors = Array.isArray(rawErrors) ? rawErrors : [];
    const unresolvedErrCnt = errors.filter((e) => e.status !== 'resolved').length;
    const users = Array.isArray(snap.users) ? snap.users : [];
    const lessons = Array.isArray(snap.lessons) ? snap.lessons : [];
    const trash = Array.isArray(snap.trash) ? snap.trash : [];
    const revNum = snap.revision || snap.telemetry?.revision || 1;

    lines.unshift(
      'THÔNG TIN HỆ THỐNG THỜI GIAN THỰC (CLOUDFLARE SQLITE & EDGE TELEMETRY):\n' +
      `- Ứng dụng: ${cfg.appName || 'KIDS ACADEMY PRO'} (Revision: #${revNum})\n` +
      `- Chế độ bảo trì: ${cfg.maintenanceMode ? 'BẬT' : 'Tắt'} | Hiệu ứng tương tác: ${cfg.motion3dMode || 'ultra'}\n` +
      `- Modules: ${enabledCnt}/${mods.length} modules đang bật\n` +
      `- Tài khoản người dùng: ${users.length} | Tổng bài học Units: ${lessons.length}\n` +
      `- Lỗi chưa xử lý: ${unresolvedErrCnt} lỗi | Mục trong Thùng Rác: ${trash.length}\n` +
      `- Cơ sở dữ liệu: Cloudflare Durable Object SQLite (Live Edge Synchronization)\n` +
      'GHI CHÚ QUẢN TRỊ: Khi đề xuất hoặc thực thi sửa đổi, hãy xuất kèm khối hành động chuẩn :::system_action { "type": "...", "label": "...", "summary": "...", "payload": { ... } }:::'
    );
  }

  if (
    mode === 'admin_ops' ||
    mode === 'study_plan' ||
    /gốc rễ|chẩn đoán|tối ưu|hệ thống|lag|ram|cache|vault|lộ trình|audit/i.test(cleanQ)
  ) {
    const rootDiagBlock = formatRootDiagnosticForAi();
    if (rootDiagBlock) lines.unshift(rootDiagBlock);
  }

  // Ground AI with today's Daily Planner snapshot ONLY for Nguyễn Ngọc Minh Anh account
  const allowPlanner = Boolean(snapshot?.planner?.enabled ?? isCurrentUserMinhAnhPlanner());
  if (allowPlanner) {
    const planItems = getLocalPlanItems();
    const todayStr = getTodayDateStr();
    const doneCnt = planItems.filter((p) => Array.isArray(p.completedDates) && p.completedDates.includes(todayStr)).length;
    const waterMl = getTodayWaterMl();
    if (mode === 'admin_ops' || /kế hoạch|ke hoach|lịch|lich|ăn uống|an uong|thực đơn|thuc don|chuông|chuong|iphone|việc làm|viec lam/i.test(cleanQ)) {
      const scheduleSummary = planItems
        .slice(0, 12)
        .map((p) => `${p.startTime} [${p.category}] ${p.title}${p.calories ? ` (${p.calories} kcal)` : ''}`)
        .join('\n  - ');
      lines.unshift(
        `KẾ HOẠCH HẰNG NGÀY HIỆN TẠI (${doneCnt}/${planItems.length} đã xong • Nước uống: ${waterMl}ml):\n  - ${scheduleSummary}`
      );
    }
  }

  const analyticsBlock = formatAnalyticsGroundingBlock(snapshot, liveCtx, reminders);
  if (analyticsBlock) {
    lines.unshift(analyticsBlock);
  }

  const groundingText = lines.join('\n\n');
  return {
    hanziChars,
    groundingText,
    contextBlock: groundingText,
    snapshot,
    liveCtx,
    reminders,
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
  const qLower = (query || '').toLowerCase();

  const snapshot = rag?.snapshot || collectSystemAnalyticsSnapshot();
  const liveCtx = rag?.liveCtx !== undefined ? rag.liveCtx : getAiLiveContext();
  const reminders = rag?.reminders || evaluateSmartReminders(snapshot, getAiCoachPrefs());

  const allowPlanner = Boolean(snapshot?.planner?.enabled ?? isCurrentUserMinhAnhPlanner());

  if (
    mode === 'admin_ops' ||
    /gốc rễ|chẩn đoán hệ thống|root audit|tối ưu hệ thống|dọn rác|chữa lành hệ thống|self.?heal/i.test(qLower)
  ) {
    const diag = runClientRootDiagnostic();
    sections.push(`🩺 **Báo Cáo Chẩn Đoán Gốc Rễ 10 Tầng Hệ Thống (Điểm sức khỏe: ${diag.healthScore}/100):**`);
    sections.push(
      diag.subsystems
        .map((s) => `• ${s.status === 'ok' ? '🟢' : s.status === 'warn' ? '🟡' : '🔴'} **${s.icon} ${s.name}:** ${s.metric} — *${s.detail}*`)
        .join('\n')
    );
    if (mode === 'admin_ops') {
      sections.push(
        `:::system_action\n${JSON.stringify({
          type: 'SYSTEM_ROOT_AUDIT',
          label: '🔍 Kiểm Toán Gốc Rễ (Client 10 Tầng + Cloudflare SQLite)',
          summary: 'Chạy đối soát logic & toàn vẹn toàn bộ bảng SQLite + 10 tầng runtime',
          payload: {}
        }, null, 2)}\n:::`
      );
      sections.push(
        `:::system_action\n${JSON.stringify({
          type: 'SYSTEM_OPTIMIZE',
          label: '⚡ Tối Ưu Toàn Hệ Thống & Xả RAM Tức Thì',
          summary: 'Dọn phiên hết hạn, nén log, bật tối ưu siêu mượt & giải phóng RAM trang ẩn',
          payload: { mode: 'ultra_smooth', pruneSessions: true, pruneLogs: true, pruneChat: false }
        }, null, 2)}\n:::`
      );
    } else {
      sections.push(
        `:::system_action\n${JSON.stringify({
          type: 'CLIENT_SELF_HEAL',
          label: '🧹 Tự Chữa Lành & Xả RAM Trên Thiết Bị Này',
          summary: 'Sửa khóa JSON lỗi (bảo toàn 100% điểm & tài khoản) và giải phóng bộ nhớ đệm trang ẩn',
          payload: {}
        }, null, 2)}\n:::`
      );
    }
    return sections.join('\n\n');
  }

  if (/google\s*dịch|mở\s*dịch|dịch\s*(?:tiếng\s*)?armenia|armenia.*việt|hy\s*[-–→↔]\s*vi/i.test(qLower)) {
    sections.push(`🌐 **Trình Dịch Đa Ngôn Ngữ & Google Dịch (Armenia hy ↔ Việt vi):**`);
    sections.push(
      `Đã tích hợp sẵn **15 ngôn ngữ** (ưu tiên **🇦🇲 Tiếng Armenia \`hy\` ↔ 🇻🇳 Tiếng Việt \`vi\`**), 16 cụm từ Armenia–Việt dùng offline và nút mở thẳng Google Dịch giữ nguyên văn bản.`
    );
    sections.push(
      `:::system_action\n${JSON.stringify({
        type: 'DICT_LOOKUP',
        label: '🌐 Mở Dịch Đa Ngôn Ngữ (Armenia hy ↔ Việt vi)',
        summary: 'Mở tab Dịch Đa Ngôn Ngữ kèm 16 cụm từ Armenia–Việt & link Google Dịch trực tiếp',
        payload: { tab: 'translate', sl: 'hy', tl: 'vi', term: '' }
      }, null, 2)}\n:::`
    );
    return sections.join('\n\n');
  }

  if (/^(?:tra từ điển|mở từ điển|tra từ|từ điển)\s+/i.test(qLower)) {
    const targetWord = String(query || '')
      .replace(/^(?:tra từ điển|mở từ điển|tra từ|từ điển)\s+/i, '')
      .trim()
      .slice(0, 48);
    if (targetWord) {
      sections.push(`📖 **Mở Từ Điển Song Ngữ Anh – Trung – Việt cho "${targetWord}":**`);
      sections.push(
        `:::system_action\n${JSON.stringify({
          type: 'DICT_LOOKUP',
          label: `📖 Tra Sâu "${targetWord}" Trong Từ Điển`,
          summary: `Mở giao diện Từ Điển Song Ngữ kèm đối chiếu EN↔ZH, IPA/Pinyin, API & AI Phân Tích`,
          payload: { term: targetWord }
        }, null, 2)}\n:::`
      );
      return sections.join('\n\n');
    }
  }

  if (qLower.includes('kiểm duyệt từ điển') || qLower.includes('chất lượng từ điển') || qLower.includes('quét từ điển') || qLower.includes('audit từ điển')) {
    const enCnt = (ragCache?.vocabDb || []).length || EN_VOCAB_TOTAL;
    const zhCnt = (ragCache?.zhDb || []).length || ZH_DICT_TOTAL;
    sections.push(`🛡️ **Trung Tâm AI Quản Lý & Kiểm Duyệt Từ Điển Song Ngữ:**`);
    sections.push(
      `• Quy mô hiện tại: **${enCnt.toLocaleString()} từ Anh 3D** + **${zhCnt.toLocaleString()} từ Trung HSK 3.0** + SQLite Live Overrides.\n` +
      `• Bấm nút bên dưới để chạy kiểm duyệt thời gian thực (phát hiện từ thiếu IPA, Pinyin, ví dụ, trùng lặp) và chỉnh sửa/xuất bản live ngay.`
    );
    sections.push(
      `:::system_action\n{\n  "type": "DICT_AUDIT",\n  "label": "🛡️ Chạy AI Kiểm Duyệt Toàn Bộ Từ Điển",\n  "summary": "Quét chất lượng toàn bộ từ vựng Anh–Trung & đồng bộ live overrides",\n  "payload": {}\n}\n:::`
    );
    return sections.join('\n\n');
  }

  if (
    mode === 'admin_ops' ||
    (allowPlanner && /kế hoạch|lập lịch|thực đơn|ăn uống|chuông/i.test(qLower)) ||
    /chẩn đoán|sức khỏe hệ thống|quản trị|autofix|tối ưu|chữa lành|mở khóa tất cả|mở full/i.test(qLower)
  ) {
    if (qLower.includes('mở khóa tất cả') || qLower.includes('mở full')) {
      sections.push(`👑 **Mở Khóa Toàn Bộ 300 Ải Arena, 10 Cấp Lật Thẻ & 8 Siêu Game (Global):**`);
      sections.push(`Chỉ tài khoản **Quản trị viên (Admin)** mới thực thi được lệnh này vào Cloudflare SQLite.`);
      sections.push(
        `:::system_action\n{\n  "type": "ARENA_UNLOCK_ALL",\n  "label": "🔓 Mở Full 300 Ải & 8 Siêu Game",\n  "summary": "Mở khóa toàn bộ L1–L6, 300/300 ải Siêu Trí Tuệ (10 Đại Cõi), 10 cấp Lật Thẻ 3D & 8 Siêu Game",\n  "payload": { "targetId": "global", "unlock": true, "includeLevelsL1L6": true, "includeArena300": true, "includeArena40": true, "includeMemory10": true }\n}\n:::`
      );
      return sections.join('\n\n');
    }
    if (allowPlanner && (qLower.includes('chuông') || qLower.includes('bell') || qLower.includes('iphone'))) {
      sections.push(`🔔 **Kiểm Tra Chuông Báo Siêu Cute & Thông Báo iPhone:**`);
      sections.push(
        `Hệ thống đã tích hợp **6 giai điệu Chuông Siêu Cute (WebAudio)** cùng **3 lớp thông báo iPhone không bị chặn** (PWA Standalone + Apple Calendar .ics lặp hằng ngày + Web Push nền).`
      );
      sections.push(
        `:::system_action\n{\n  "type": "TEST_CUTE_BELL",\n  "label": "🔔 Reng Thử Chuông Siêu Cute Ngay",\n  "summary": "Kích hoạt chuông Mèo Con Leng Keng & hiển thị hộp thoại báo thức 3D",\n  "payload": { "toneId": "kitty_bell" }\n}\n:::`
      );
      return sections.join('\n\n');
    }

    if (allowPlanner && (qLower.includes('thực đơn') || qLower.includes('ăn uống') || qLower.includes('eat clean'))) {
      sections.push(`🍱 **Thực Đơn Eat Clean 3 Bữa + Nước Uống Siêu Chi Tiết (Chuẩn Khoa Học):**`);
      sections.push(
        `• **06:45 Bữa Sáng (450 kcal):** 2 trứng ốp la + 1 lát bánh mì nguyên cám + 1 ly sữa hạt không đường.\n` +
        `• **12:00 Bữa Trưa (600 kcal):** 150g ức gà / cá hồi áp chảo + 1 chén cơm gạo lứt + canh rau củ.\n` +
        `• **18:30 Bữa Tối (480 kcal):** Tôm hấp / đậu hũ sốt cà + salad rau xanh, hạn chế tinh bột sau 19h30.`
      );
      sections.push(
        `:::system_action\n{\n  "type": "PLANNER_BATCH_GENERATE",\n  "label": "🍱 Nạp Thực Đơn 3 Bữa Vào Kế Hoạch Ngày",\n  "summary": "Thêm 3 mốc bữa ăn Eat Clean kèm calo, nước uống & chuông báo siêu cute vào Cloudflare SQLite",\n  "payload": {\n    "mode": "merge",\n    "items": [\n      { "startTime": "06:45", "endTime": "07:15", "category": "meal", "title": "Bữa Sáng Eat Clean Năng Lượng", "detail": "2 trứng ốp la + bánh mì nguyên cám + sữa hạt không đường + 1 quả chuối.", "priority": "high", "bellTone": "morning_bird", "remindBefore": 5, "calories": 450, "waterMl": 250 },\n      { "startTime": "12:00", "endTime": "12:45", "category": "meal", "title": "Bữa Trưa Giàu Đạm & Rau Xanh", "detail": "150g cá hồi / ức gà áp chảo + cơm gạo lứt + canh rau củ tươi.", "priority": "high", "bellTone": "kitty_bell", "remindBefore": 5, "calories": 600, "waterMl": 250 },\n      { "startTime": "18:30", "endTime": "19:15", "category": "meal", "title": "Bữa Tối Nhẹ Nhàng Dễ Tiêu", "detail": "Tôm hấp / đậu hũ sốt cà + salad rau xanh, uống 200ml nước ấm.", "priority": "high", "bellTone": "music_box", "remindBefore": 10, "calories": 480, "waterMl": 200 }\n    ]\n  }\n}\n:::`
      );
      return sections.join('\n\n');
    }

    if (allowPlanner && (qLower.includes('lập lịch') || qLower.includes('kế hoạch') || qLower.includes('thiết kế trọn bộ'))) {
      sections.push(`📅 **Siêu AI Omni Đã Thiết Kế Lịch Trình Hằng Ngày Toàn Diện (Việc làm • Học tập • Ăn uống • Sức khỏe):**`);
      sections.push(`Bấm nút bên dưới để nạp trực tiếp vào trang **Kế Hoạch Hằng Ngày** & kích hoạt chuông cute tự động!`);
      sections.push(
        `:::system_action\n{\n  "type": "PLANNER_BATCH_GENERATE",\n  "label": "📅 Nạp Trọn Bộ Lịch Trình Thông Minh Vào Kế Hoạch",\n  "summary": "Tạo 6 mốc vàng cân bằng: Sáng dinh dưỡng → Deep Work → Học Anh 3D → Trưa Eat Clean → Vận động → Tối HSK & SRS",\n  "payload": {\n    "mode": "merge",\n    "items": [\n      { "startTime": "06:30", "endTime": "07:10", "category": "meal", "title": "Uống 300ml nước ấm & Bữa Sáng Đủ Chất", "detail": "Nước ấm chanh mật ong + Phở gà / Trứng ốp la + sữa hạt.", "priority": "high", "bellTone": "morning_bird", "remindBefore": 5, "calories": 460, "waterMl": 300 },\n      { "startTime": "08:00", "endTime": "10:30", "category": "work", "title": "Deep Work Sáng: Hoàn thành 2 việc quan trọng nhất", "detail": "Tập trung sâu 100%, không mạng xã hội, xử lý mục tiêu chính.", "priority": "high", "bellTone": "anime_chime", "remindBefore": 5, "calories": 0, "waterMl": 250 },\n      { "startTime": "12:00", "endTime": "12:45", "category": "meal", "title": "Bữa Trưa Cân Bằng & Nghỉ Trưa 30 Phút", "detail": "Cơm gạo lứt + cá hồi/ức gà + canh rau + Power Nap 25p.", "priority": "high", "bellTone": "kitty_bell", "remindBefore": 5, "calories": 600, "waterMl": 250 },\n      { "startTime": "13:30", "endTime": "16:30", "category": "work", "title": "Công Việc Chiều: Tổng kết dự án & Báo cáo", "detail": "Hoàn tất tác vụ trong ngày, chuẩn bị checklist cho ngày mai.", "priority": "high", "bellTone": "anime_chime", "remindBefore": 5, "calories": 0, "waterMl": 300 },\n      { "startTime": "17:00", "endTime": "17:45", "category": "health", "title": "Thể Dục / Đi Bộ Nhanh & Nạp Nước", "detail": "Cardio 35 phút giúp giải tỏa căng thẳng & ngủ ngon hơn.", "priority": "medium", "bellTone": "candy_bubble", "remindBefore": 10, "calories": 0, "waterMl": 300 },\n      { "startTime": "19:45", "endTime": "20:30", "category": "study", "title": "Giờ Vàng Học Song Ngữ: Anh 3D + HSK + SRS", "detail": "Ôn 15 từ vựng Anh 3D, tập viết 5 chữ Hán & chơi Lật Thẻ 3D.", "priority": "high", "bellTone": "fairy_sparkle", "remindBefore": 5, "calories": 0, "waterMl": 0 }\n    ]\n  }\n}\n:::`
      );
      return sections.join('\n\n');
    }

    if (qLower.includes('autofix') || qLower.includes('tối ưu') || qLower.includes('chữa lành')) {
      sections.push(`⚡ **KÍCH HOẠT OMNI-GOVERNOR AUTO-FIX (TỰ ĐỘNG CHỮA LÀNH & TỐI ƯU TOÀN HỆ THỐNG):**`);
      sections.push(
        `Siêu AI sẽ quét đồng bộ Cloudflare Durable Object SQLite, dọn sạch toàn bộ log lỗi đã xử lý, kiểm tra trạng thái 16 phân hệ và đẩy Revision mới nhất.`
      );
      sections.push(
        `:::system_action\n{\n  "type": "ADMIN_HEALTH_AUTOFIX",\n  "label": "⚡ Chạy Omni Auto-Fix Toàn Hệ Thống",\n  "summary": "Quét dọn lỗi resolved, xác thực 16 modules, kiểm tra Push iPhone & đồng bộ SQLite Revision",\n  "payload": {}\n}\n:::`
      );
      return sections.join('\n\n');
    }

    sections.push(`⚡ **BÁO CÁO CHẨN ĐOÁN HỆ THỐNG TOÀN DIỆN (OMNI-GOVERNOR AI V21.0):**`);
    sections.push(
      [
        `• **Trạng thái Edge Backend**: Cloudflare Workers + Durable Object SQLite (Ready 🟢)`,
        allowPlanner
          ? `• **Kế Hoạch Hằng Ngày & Chuông iPhone**: Đang theo dõi **${getLocalPlanItems().length} mốc** (Đã uống **${getTodayWaterMl()}ml** nước hôm nay).`
          : null,
        `• **Động cơ Đồ Họa 3D & Tối Ưu RAM**: On-Demand Zero Boot Footprint — Đã dọn sạch 100% rác & import thừa.`
      ].filter(Boolean).join('\n')
    );

    if (qLower.includes('bảo trì')) {
      const turnOn = !qLower.includes('tắt');
      sections.push(
        `🛠️ **Đề Xuất Hành Động: ${turnOn ? 'Bật' : 'Tắt'} Chế Độ Bảo Trì Hệ Thống**\n` +
        `Bấm nút thực thi bên dưới để ghi nhận thay đổi trực tiếp vào Cloudflare SQLite:`
      );
      sections.push(
        `:::system_action\n{\n  "type": "UPDATE_CONFIG",\n  "label": "${turnOn ? 'Bật Chế Độ Bảo Trì' : 'Tắt Chế Độ Bảo Trì'}",\n  "summary": "${turnOn ? 'Chuyển maintenanceMode sang true và hiển thị thông báo bảo trì cho học viên' : 'Chuyển maintenanceMode sang false và mở lại hệ thống'}",\n  "payload": { "maintenanceMode": ${turnOn} }\n}\n:::`
      );
    } else if (qLower.includes('giao diện') || qLower.includes('chuyển động')) {
      sections.push(
        `✨ **Đề Xuất Hành Động: Tối Ưu Chế Độ Hiệu Ứng Tương Tác Thẻ (Nền Tĩnh Siêu Mượt)**\n` +
        `Hệ thống đã gỡ bỏ hoàn toàn nền động để tối ưu tốc độ. Bạn có thể chọn mức hiệu ứng tương tác thẻ bên dưới:`
      );
      sections.push(
        `:::system_action\n{\n  "type": "UPDATE_CONFIG",\n  "label": "Bật Chế Độ Hiệu Ứng Tương Tác Nhẹ Nhàng",\n  "summary": "Đổi motion3dMode = balanced trên toàn hệ thống (nền tĩnh mượt mà)",\n  "payload": { "motion3dMode": "balanced" }\n}\n:::`
      );
    } else if (qLower.includes('lỗi') || qLower.includes('dọn') || qLower.includes('rác')) {
      sections.push(
        `🧹 **Đề Xuất Hành Động: Dọn Sạch Log Lỗi Đã Giải Quyết & Thùng Rác**\n` +
        `Bấm nút thực thi bên dưới để dọn dẹp các mục không còn sử dụng:`
      );
      sections.push(
        `:::system_action\n{\n  "type": "CLEAR_ERRORS",\n  "label": "Dọn Sạch Lỗi Đã Xử Lý",\n  "summary": "Xóa toàn bộ các bản ghi lỗi có trạng thái resolved khỏi SQLite",\n  "payload": {}\n}\n:::`
      );
    } else if (qLower.includes('sao lưu') || qLower.includes('backup')) {
      sections.push(
        `📦 **Đề Xuất Hành Động: Xuất Bản Sao Lưu Toàn Diện Hệ Thống**\n` +
        `Bấm nút thực thi bên dưới để tải về bản snapshot đầy đủ của toàn bộ cơ sở dữ liệu:`
      );
      sections.push(
        `:::system_action\n{\n  "type": "BACKUP_SYSTEM",\n  "label": "Tạo Bản Sao Lưu Dự Phòng",\n  "summary": "Xuất toàn bộ cấu hình, từ vựng, bài học & tài khoản thành JSON backup",\n  "payload": {}\n}\n:::`
      );
    } else {
      sections.push(
        `:::system_action\n{\n  "type": "ADMIN_HEALTH_AUTOFIX",\n  "label": "⚡ Chạy Omni Auto-Fix & Tối Ưu Toàn Hệ Thống",\n  "summary": "Tự động kiểm tra sức khỏe toàn bộ 16 phân hệ, dọn lỗi resolved & đồng bộ Revision Cloudflare SQLite",\n  "payload": {}\n}\n:::`
      );
    }

    return sections.join('\n\n');
  }

  if (
    mode === 'exercise_coach' ||
    /gợi ý|giải bài|vượt ải|chiến thuật|cờ tỉ phú|tỉ phú|mê cung|kho báu|tháp|thú cưng|khu vườn|gameshow|sổ lỗi sai|lỗi sai/i.test(qLower)
  ) {
    if (liveCtx?.kind === 'exercise') {
      const wantReveal = Boolean(liveCtx.feedback) || /đáp án|giải thích đầy đủ|lộ đáp án|cho biết đáp án/i.test(qLower);
      const hint = buildLiveExerciseHint(liveCtx, wantReveal ? 3 : 2, { reveal: wantReveal });
      sections.push(`🎯 **Hướng Dẫn Từng Bước Bài Tập Đang Mở:**\n*Đề:* "${liveCtx.prompt || 'Câu hiện tại'}"`);
      if (hint) {
        hint.steps.forEach((st) => {
          if (st.level <= 2 || wantReveal) {
            sections.push(`• **${st.title}:** ${st.text}`);
          }
        });
        if (!wantReveal) {
          sections.push(`💡 *Đáp án đang ẩn để bạn tự rèn trí nhớ. Gõ **"giải thích đầy đủ đáp án"** hoặc mở tab **🎯 Giải Bài & Ải** để xem Bước 3.*`);
        }
      }
      return sections.join('\n\n');
    }

    if (/sổ lỗi sai|lỗi sai/.test(qLower)) {
      const top = snapshot.arena.wrongBookTop || [];
      sections.push(`📓 **Phân Tích Sổ Lỗi Sai (${snapshot.arena.wrongBookCount} Arena + ${snapshot.hskWrongCount} HSK):**`);
      if (top.length > 0) {
        sections.push(top.map((w) => `• **${w.term}** ${w.phonetic ? `\`${w.phonetic}\`` : ''} — ${w.meaning} *(sai ${w.count} lần • ${w.mode})*`).join('\n'));
      } else {
        sections.push('🎉 Sổ lỗi sai đang trống — bạn đang làm chủ rất tốt!');
      }
      sections.push(
        `:::system_action\n{\n  "type": "ARENA_OPEN",\n  "label": "📓 Mở Sổ Lỗi Sai Ôn Ngay",\n  "summary": "Mở danh sách câu sai và luyện ngay để tự động gạch khỏi sổ",\n  "payload": { "openWrongBook": true }\n}\n:::`
      );
      return sections.join('\n\n');
    }

    const detectedGame = inferGameIdFromText(qLower) || (liveCtx?.kind === 'game' ? liveCtx.gameId : '');
    if (detectedGame) {
      const guide = buildGameStrategyGuide(detectedGame, snapshot);
      sections.push(`${guide.title}\n*Thành tích của bạn:* ${guide.statLine}`);
      sections.push(guide.tips.map((t, i) => `${i + 1}. ${t}`).join('\n'));
      sections.push(
        `:::system_action\n${JSON.stringify({
          type: guide.action.type,
          label: guide.action.label,
          summary: `Mở ngay ${guide.title}`,
          payload: guide.action.payload
        }, null, 2)}\n:::`
      );
      return sections.join('\n\n');
    }

    const ns = snapshot.arena.nextStage;
    sections.push(`⚔️ **Lộ Trình Vượt Ải & Dạng Bài Cần Củng Cố:**`);
    sections.push(
      `• Tiến độ: **${snapshot.arena.stagesCleared}/300 ải** (Cấp **${snapshot.arena.highestTier}/10**) • Độ chính xác: **${snapshot.arena.accuracyPct}%**\n` +
      `• Mục tiêu kế tiếp: **Cấp ${ns.tier} – Ải ${ns.stage}${ns.isBoss ? ' (BOSS ĐẠI CÕI ≥ 80%, 3 tim)' : ' (≥ 75%)'}**\n` +
      `• Dạng bài nên luyện thêm: **${snapshot.arena.weakestMode?.label}** (mới đúng ${snapshot.arena.weakestMode?.solved || 0} câu)`
    );
    sections.push(
      `:::system_action\n{\n  "type": "ARENA_OPEN",\n  "label": "⚔️ Vào Ải C${ns.tier} – Ải ${ns.stage}",\n  "summary": "Chuyển thẳng vào Siêu Trí Tuệ và khởi động ải kế tiếp",\n  "payload": { "subTab": "campaign", "launchNextStage": true }\n}\n:::`
    );
    return sections.join('\n\n');
  }

  if (mode === 'study_plan' || /lộ trình|tiến độ|phân tích|thống kê|nhắc nhở|hoạt động|hôm nay làm gì/.test(qLower)) {
    const { arena, planner } = snapshot;
    sections.push(`📊 **Báo Cáo Phân Tích Toàn Hệ Thống (Điểm sẵn sàng: ${snapshot.readinessScore}/100):**`);
    sections.push(
      `• Hạng: **${snapshot.rankInfo.icon} ${snapshot.rankInfo.title}** • **${prog.stars} ⭐** • Chuỗi: **${prog.streakDays} ngày**\n` +
      `• 5 Trục năng lực: ${snapshot.radarAxes.map((a) => `**${a.label}** ${a.value}%`).join(' • ')}\n` +
      `• Từ vựng: Anh 3D **${snapshot.enMastered}/${EN_VOCAB_TOTAL.toLocaleString()}** • Trung dict **${snapshot.zhMastered}/${ZH_DICT_TOTAL.toLocaleString()}** • HSK 3.0 **${snapshot.hsk30MasteredTotal.toLocaleString()}/11,000** (${snapshot.hsk30DueCount} ôn SRS)\n` +
      `• Siêu Trí Tuệ: **${arena.stagesCleared}/300 ải** (${arena.accuracyPct}% đúng) • Sổ sai: **${arena.wrongBookCount}** • Cờ Tỉ Phú 3D: **${arena.games.monopolyWins} thắng** (${arena.games.monopolySeen}/3,000 bài)\n` +
      `• Viết & Video: **${writingCount} chữ Hán** • **${snapshot.watchedVideosCount}/${VIDEO_TOTAL} video HD**` +
      (planner?.enabled
        ? `\n• Kế hoạch hôm nay: **${planner.doneToday}/${planner.totalToday}** (${planner.planPct}%) • Nước: **${planner.waterMl}/${planner.waterGoalMl}ml**${planner.bmi ? ` • BMI: **${planner.bmi.bmi}**` : ''}`
        : '')
    );
    const topRem = (reminders.items || []).slice(0, 3);
    if (topRem.length > 0) {
      sections.push(
        `🔔 **Top ${topRem.length} Việc Ưu Tiên Ngay Lúc Này:**\n` +
        topRem.map((r, i) => `${i + 1}. ${r.icon} **${r.title}** — ${r.detail}`).join('\n')
      );
      topRem.slice(0, 2).forEach((r) => {
        if (r.action) {
          sections.push(
            `:::system_action\n${JSON.stringify({
              type: r.action.type,
              label: `${r.icon} ${r.cta}`,
              summary: r.title,
              payload: r.action.payload || {}
            }, null, 2)}\n:::`
          );
        }
      });
    }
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
  } catch { }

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
  userProfile = null,
  liveContext = undefined,
  snapshot = null,
  agentId = ''
}) {
  const rag = await retrieveAppKnowledgeGrounding(query, mode, { snapshot, liveCtx: liveContext });
  const progress = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;
  const modeMeta = AI_MODES.find((m) => m.id === mode) || AI_MODES[0];

  const allowPlannerPrompt = Boolean(snapshot?.planner?.enabled ?? isCurrentUserMinhAnhPlanner());
  let promptIntro = [
    'Bạn là Siêu Gia Sư & Cố Vấn Toàn Hệ Thống AI (Anh – Trung – Việt) của KIDS ACADEMY PRO.',
    allowPlannerPrompt
      ? 'Hệ thống gồm: Anh 3D (1,500 từ), Trung dict (2,330 từ) + HSK 3.0 (11,000 từ & 14 đề CBT), 214 bộ thủ, Lý thuyết A0–C2 & HSK 1–9, 100 Video HD + Soạn thảo Video, Kế Hoạch Ngày + BMI + Chuông 6 giai điệu, Siêu Trí Tuệ (300 ải khóa gồm 10 đại cõi × 30 ải, 6 bài tập × 3,000 câu, 8 siêu game gồm Cờ Tỉ Phú 3D 3,000 bài, Khủng Long 3D, Tháp, Mê Cung, Kho Báu, Thú Cưng, Khu Vườn, Gameshow 5 vòng), Lật Thẻ 3D và Học 2 Máy P2P.'
      : 'Hệ thống gồm: Anh 3D (1,500 từ), Trung dict (2,330 từ) + HSK 3.0 (11,000 từ & 14 đề CBT), 214 bộ thủ, Lý thuyết A0–C2 & HSK 1–9, 100 Video HD + Soạn thảo Video, Siêu Trí Tuệ (300 ải khóa gồm 10 đại cõi × 30 ải, 6 bài tập × 3,000 câu, 8 siêu game gồm Cờ Tỉ Phú 3D 3,000 bài, Khủng Long 3D, Tháp, Mê Cung, Kho Báu, Thú Cưng, Khu Vườn, Gameshow 5 vòng), Lật Thẻ 3D và Học 2 Máy P2P.',
    allowPlannerPrompt
      ? 'Khi gợi ý hành động cụ thể cho người học (nhảy thẳng vào bài lộ trình, cập nhật mục tiêu lộ trình, mở phòng chữa lỗi, tự làm sạch RAM, mở ải, mở game, tra từ điển song ngữ, mở đồng hồ học tập 3D & hẹn giờ Pomodoro, nhận thưởng, thu hoạch vườn, uống nước, thêm lịch, tập viết), hãy xuất kèm khối :::system_action JSON chuẩn với type thuộc: NAVIGATE_TO_TAB, ROADMAP_JUMP, ROADMAP_UPDATE_GOALS, OPEN_MISTAKE_CLINIC, CLIENT_SELF_HEAL, DICT_LOOKUP, OPEN_STUDY_CLOCK, ARENA_OPEN, ARENA_CLAIM_ALL_MISSIONS, ARENA_CLAIM_CHEST, ARENA_HARVEST_ALL, ARENA_PLANT_ALL, ARENA_PET_INTERACT, HUB_CLAIM_ALL_QUESTS, PLANNER_ADD_WATER, PLANNER_TOGGLE_DONE, PLANNER_UPSERT_ITEM, PLANNER_BATCH_GENERATE, OPEN_HANZI_STUDIO, TEST_CUTE_BELL.'
      : 'Khi gợi ý hành động cụ thể cho người học (nhảy thẳng vào bài lộ trình, cập nhật mục tiêu lộ trình, mở phòng chữa lỗi, tự làm sạch RAM, mở ải, mở game, tra từ điển song ngữ, mở đồng hồ học tập 3D & hẹn giờ Pomodoro, nhận thưởng, thu hoạch vườn, tập viết), hãy xuất kèm khối :::system_action JSON chuẩn với type thuộc: NAVIGATE_TO_TAB, ROADMAP_JUMP, ROADMAP_UPDATE_GOALS, OPEN_MISTAKE_CLINIC, CLIENT_SELF_HEAL, DICT_LOOKUP, OPEN_STUDY_CLOCK, ARENA_OPEN, ARENA_CLAIM_ALL_MISSIONS, ARENA_CLAIM_CHEST, ARENA_HARVEST_ALL, ARENA_PLANT_ALL, ARENA_PET_INTERACT, HUB_CLAIM_ALL_QUESTS, OPEN_HANZI_STUDIO.'
  ].join('\n');
  if (mode === 'admin_ops') {
    promptIntro = [
      'BẠN LÀ SIÊU TRÍ TUỆ OMNI-GOVERNOR AI (QUẢN TRỊ TẬN GỐC RỄ TOÀN BỘ HỆ THỐNG, LỘ TRÌNH HỌC & TỪ ĐIỂN SONG NGỮ).',
      'Khi trả lời yêu cầu quản trị, hãy phân tích tiếng Việt siêu chi tiết VÀ XUẤT KÈM KHỐI HÀNH ĐỘNG chuẩn:',
      ':::system_action',
      '{',
      allowPlannerPrompt
        ? '  "type": "SYSTEM_ROOT_AUDIT" | "SYSTEM_OPTIMIZE" | "ADMIN_HEALTH_AUTOFIX" | "UPDATE_CONFIG" | "TOGGLE_MODULE" | "SET_FEATURE_FLAG" | "LEARNER_SET_LEVELS" | "USER_UNLOCK_ACCOUNT" | "USER_REVOKE_SESSIONS" | "BROADCAST_ANNOUNCEMENT" | "CHAT_MUTE_USER" | "RELEASE_ROLLBACK" | "ADD_VOCAB" | "ADD_CHINESE" | "DICT_LOOKUP" | "DICT_AUDIT" | "ADD_VIDEO" | "ADD_LESSON" | "ADD_HOMEWORK" | "CLEAR_ERRORS" | "PURGE_TRASH" | "BACKUP_SYSTEM" | "SAVE_RELEASE" | "ARENA_UNLOCK_ALL" | "ROADMAP_JUMP" | "ROADMAP_UPDATE_GOALS" | "OPEN_MISTAKE_CLINIC" | "CLIENT_SELF_HEAL" | "PLANNER_UPSERT_ITEM" | "PLANNER_BATCH_GENERATE" | "PLANNER_TOGGLE_DONE" | "PLANNER_DELETE_ITEM" | "PLANNER_ADD_WATER" | "TEST_CUTE_BELL" | "NAVIGATE_TO_TAB" | "ARENA_OPEN",'
        : '  "type": "SYSTEM_ROOT_AUDIT" | "SYSTEM_OPTIMIZE" | "ADMIN_HEALTH_AUTOFIX" | "UPDATE_CONFIG" | "TOGGLE_MODULE" | "SET_FEATURE_FLAG" | "LEARNER_SET_LEVELS" | "USER_UNLOCK_ACCOUNT" | "USER_REVOKE_SESSIONS" | "BROADCAST_ANNOUNCEMENT" | "CHAT_MUTE_USER" | "RELEASE_ROLLBACK" | "ADD_VOCAB" | "ADD_CHINESE" | "DICT_LOOKUP" | "DICT_AUDIT" | "ADD_VIDEO" | "ADD_LESSON" | "ADD_HOMEWORK" | "CLEAR_ERRORS" | "PURGE_TRASH" | "BACKUP_SYSTEM" | "SAVE_RELEASE" | "ARENA_UNLOCK_ALL" | "ROADMAP_JUMP" | "ROADMAP_UPDATE_GOALS" | "OPEN_MISTAKE_CLINIC" | "CLIENT_SELF_HEAL" | "NAVIGATE_TO_TAB" | "ARENA_OPEN",',
      '  "label": "Tiêu đề hành động",',
      '  "summary": "Tóm tắt tác vụ ghi vào hệ thống thật",',
      '  "payload": { ... }',
      '}',
      ':::'
    ].join('\n');
  }

  const systemPrompt = [
    promptIntro,
    `Chế độ hiện tại: ${modeMeta.label} (${modeMeta.desc}). Trang đang mở: ${activeTab}.`,
    `Hồ sơ: ${userProfile?.name || 'Học viên / Quản trị viên'}, Sao: ${progress.stars} ⭐, Chuỗi: ${progress.streakDays} ngày, Chữ Hán đã tập viết: ${writingCount}.`,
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
        .map((m) => `${m.role === 'user' ? 'Người dùng' : 'Gia sư AI'}: ${m.content}`)
        .join('\n');
      const fullPrompt = `${systemPrompt}\n\n${convoText ? `Lịch sử:\n${convoText}\n\n` : ''}Câu hỏi: ${query}`;
      const result = await model.generateContent(fullPrompt);
      const reply = result?.response?.text?.();
      if (reply && reply.trim().length > 10) {
        return {
          reply: reply.trim(),
          provider: 'gemini-2.0-flash',
          providerLabel: '✨ Google Gemini 2.0 Flash (Autopilot)',
          rag
        };
      }
    } catch { }
  }

  // Tier 1: Cloudflare Workers AI Edge with Admin Token
  try {
    const authToken = safeLocalGet('v5_auth_token', '');
    const headers = { 'Content-Type': 'application/json' };
    if (authToken) headers.Authorization = `Bearer ${authToken}`;

    const controller = new AbortController();
    const tid = setTimeout(() => controller.abort(), 18000);
    const res = await fetch('/api/ai/chat', {
      method: 'POST',
      headers,
      signal: controller.signal,
      body: JSON.stringify({
        mode: mode || 'tutor',
        ...(agentId ? { agentId: String(agentId).trim().slice(0, 64) } : {}),
        groundingContext: String(rag?.groundingText || '').slice(0, 4800),
        messages: [
          ...trimmedHistory,
          { role: 'user', content: query }
        ],
        maxTokens: ['admin_ops', 'study_plan', 'exercise_coach'].includes(mode) ? 1500 : 1050,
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
  } catch { }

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
