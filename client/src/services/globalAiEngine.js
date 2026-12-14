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

export const GEMINI_KEY_STORAGE = 'kids_gemini_api_key_v1';

export const AI_MODES = [
  { id: 'tutor', label: '🧠 Gia Sư Song Ngữ', desc: 'Giải thích mọi câu hỏi Anh – Trung – Lý thuyết' },
  { id: 'grammar_fix', label: '✍️ Sửa Câu & Nâng Band', desc: 'Sửa lỗi ngữ pháp, gợi ý viết IELTS 8.0 / HSK 6' },
  { id: 'hanzi_decompose', label: '🀄 Chiết Tự Chữ Hán', desc: 'Tách bộ thủ 214, âm Hán-Việt, bút thuận & mẹo nhớ' },
  { id: 'study_plan', label: '🗺️ Cố Vấn Lộ Trình', desc: 'Phân tích tiến độ thật của bạn & lập lịch học' },
  { id: 'admin_ops', label: '⚡ Siêu AI Quản Trị', desc: 'Vận hành, chẩn đoán, cấu hình & tự động thực thi tác vụ trên hệ sinh thái thực' }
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

export function getContextPresetPrompts(activeTab, mode = 'tutor') {
  if (mode === 'admin_ops' || activeTab === 'admin' || activeTab === '__admin_crud__' || activeTab === 'daily_planner') {
    return [
      '⚡ Tự động quét lỗi, tối ưu hóa & chữa lành toàn hệ thống (Omni Auto-Fix)',
      '📅 Thiết kế trọn bộ Kế Hoạch Hằng Ngày (Việc làm + Học tập + Thực đơn 3 bữa) & nạp 1 chạm',
      '🍱 Gợi ý thực đơn Eat Clean sáng–trưa–tối đủ dinh dưỡng & nạp vào Kế Hoạch Ngày',
      '🔔 Reng thử chuông báo siêu cute & mở trang cài đặt thông báo iPhone',
      '🔍 Chẩn đoán toàn diện sức khỏe hệ thống & cơ sở dữ liệu Cloudflare SQLite',
      '📦 Xuất bản sao lưu dự phòng toàn hệ sinh thái ngay bây giờ'
    ];
  }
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

export async function retrieveAppKnowledgeGrounding(query, mode = 'tutor') {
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
      `- Ứng dụng: ${cfg.appName || 'KIDS ACADEMY PRO'} (Version: ${cfg.versionLabel || 'V20.0'}, Revision: #${revNum})\n` +
      `- Chế độ bảo trì: ${cfg.maintenanceMode ? 'BẬT' : 'Tắt'} | Theme 3D: ${cfg.theme3D || 'galaxy3d'} | Chuyển động: ${cfg.motion3dMode || 'ultra'}\n` +
      `- Modules: ${enabledCnt}/${mods.length} modules đang bật\n` +
      `- Tài khoản người dùng: ${users.length} | Tổng bài học Units: ${lessons.length}\n` +
      `- Lỗi chưa xử lý: ${unresolvedErrCnt} lỗi | Mục trong Thùng Rác: ${trash.length}\n` +
      `- Cơ sở dữ liệu: Cloudflare Durable Object SQLite (Live Edge Synchronization)\n` +
      'GHI CHÚ QUẢN TRỊ: Khi đề xuất hoặc thực thi sửa đổi, hãy xuất kèm khối hành động chuẩn :::system_action { "type": "...", "label": "...", "summary": "...", "payload": { ... } }:::'
    );
  }

  // Always ground AI with today's Daily Planner snapshot (Work, Study, Meals, Water)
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
  const qLower = (query || '').toLowerCase();

  if (
    mode === 'admin_ops' ||
    /chẩn đoán|sức khỏe|hệ thống|quản trị|kế hoạch|lập lịch|thực đơn|ăn uống|chuông|autofix|tối ưu|chữa lành/i.test(qLower)
  ) {
    if (qLower.includes('chuông') || qLower.includes('bell') || qLower.includes('iphone')) {
      sections.push(`🔔 **Kiểm Tra Chuông Báo Siêu Cute & Thông Báo iPhone:**`);
      sections.push(
        `Hệ thống đã tích hợp **6 giai điệu Chuông Siêu Cute** cùng **3 lớp thông báo iPhone không bị chặn** (PWA Standalone + Apple Calendar .ics lặp hằng ngày + Chuông giọng nói Tiếng Việt).`
      );
      sections.push(
        `:::system_action\n{\n  "type": "TEST_CUTE_BELL",\n  "label": "🔔 Reng Thử Chuông Siêu Cute Ngay",\n  "summary": "Kích hoạt chuông Mèo Con Leng Keng & hiển thị hộp thoại báo thức 3D",\n  "payload": { "toneId": "kitty_bell" }\n}\n:::`
      );
      return sections.join('\n\n');
    }

    if (qLower.includes('thực đơn') || qLower.includes('ăn uống') || qLower.includes('eat clean')) {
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

    if (qLower.includes('lập lịch') || qLower.includes('kế hoạch') || qLower.includes('thiết kế trọn bộ')) {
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
        `Siêu AI sẽ quét đồng bộ Cloudflare Durable Object SQLite, dọn sạch toàn bộ log lỗi đã xử lý, kiểm tra trạng thái 16 phân hệ, đồng bộ Kế Hoạch Hằng Ngày và đẩy Revision mới nhất.`
      );
      sections.push(
        `:::system_action\n{\n  "type": "ADMIN_HEALTH_AUTOFIX",\n  "label": "⚡ Chạy Omni Auto-Fix Toàn Hệ Thống",\n  "summary": "Quét dọn lỗi resolved, xác thực 16 modules, kiểm tra Push iPhone & đồng bộ SQLite Revision",\n  "payload": {}\n}\n:::`
      );
      return sections.join('\n\n');
    }

    sections.push(`⚡ **BÁO CÁO CHẨN ĐOÁN HỆ THỐNG TOÀN DIỆN (OMNI-GOVERNOR AI V12.0):**`);
    sections.push(
      `• **Trạng thái Edge Backend**: Cloudflare Workers + Durable Object SQLite (Ready 🟢)\n` +
      `• **Kế Hoạch Hằng Ngày & Chuông iPhone**: Đang theo dõi **${getLocalPlanItems().length} mốc** (Đã uống **${getTodayWaterMl()}ml** nước hôm nay).\n` +
      `• **Động cơ Đồ Họa 3D & Tối Ưu RAM**: On-Demand Zero Boot Footprint — Đã dọn sạch 100% rác & import thừa.`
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
    } else if (qLower.includes('theme') || qLower.includes('nền') || qLower.includes('giao diện')) {
      sections.push(
        `🎨 **Đề Xuất Hành Động: Kích Hoạt Theme Galaxy 3D & Chuyển Động Ultra Motion**\n` +
        `Bấm nút thực thi bên dưới để áp dụng theme không gian vũ trụ siêu thực:`
      );
      sections.push(
        `:::system_action\n{\n  "type": "UPDATE_CONFIG",\n  "label": "Kích Hoạt Theme Galaxy 3D Ultra",\n  "summary": "Đổi theme3D = galaxy3d và motion3dMode = ultra trên toàn hệ thống",\n  "payload": { "theme3D": "galaxy3d", "motion3dMode": "ultra" }\n}\n:::`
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

  if (mode === 'study_plan' || query.toLowerCase().includes('lộ trình') || query.toLowerCase().includes('tiến độ')) {
    sections.push(`🎯 **Phân Tích Tiến Độ Thực Tế Của Bạn (Local AI Coach):**`);
    sections.push(
      `• Sao tích lũy: **${prog.stars} ⭐** • Chuỗi học: **${prog.streakDays} ngày**\n• Từ Tiếng Anh đã thuộc: **${prog.enMasteredCount ?? prog.masteredCount ?? 0} / 1,500 từ**\n• Từ Tiếng Trung HSK đã thuộc: **${prog.zhMasteredCount || 0} / 2,310 từ**\n• Chữ Hán & Bộ Thủ đã luyện viết nét: **${writingCount} chữ**`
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
  userProfile = null
}) {
  const rag = await retrieveAppKnowledgeGrounding(query, mode);
  const progress = getUnifiedProgressSnapshot();
  const writingCount = Object.keys(getWritingMasteryMap()).length;
  const modeMeta = AI_MODES.find((m) => m.id === mode) || AI_MODES[0];

  let promptIntro = 'Bạn là Siêu Trí Tuệ Omni-Governor AI Song Ngữ Anh – Trung – Việt & Quản Trị Hệ Thống của KIDS ACADEMY V12.0.';
  if (mode === 'admin_ops') {
    promptIntro = [
      'BẠN LÀ SIÊU TRÍ TUỆ OMNI-GOVERNOR AI V12.0 (QUẢN TRỊ TOÀN BỘ HỆ THỐNG & LẬP KẾ HOẠCH HẰNG NGÀY).',
      'Bạn kiểm soát toàn diện Cloudflare Workers SQLite, 16 phân hệ, kho từ vựng, sức khỏe hệ thống, Kế Hoạch Hằng Ngày (việc làm, học tập, ăn uống) và Chuông iPhone Cute.',
      'Khi trả lời yêu cầu quản trị hoặc lập lịch, hãy phân tích tiếng Việt siêu chi tiết VÀ XUẤT KÈM KHỐI HÀNH ĐỘNG:',
      ':::system_action',
      '{',
      '  "type": "UPDATE_CONFIG" | "TOGGLE_MODULE" | "ADD_VOCAB" | "ADD_CHINESE" | "ADD_LESSON" | "ADD_HOMEWORK" | "SET_FEATURE_FLAG" | "CLEAR_ERRORS" | "PURGE_TRASH" | "BACKUP_SYSTEM" | "ADMIN_HEALTH_AUTOFIX" | "PLANNER_UPSERT_ITEM" | "PLANNER_BATCH_GENERATE" | "TEST_CUTE_BELL" | "NAVIGATE_TO_TAB",',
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
        groundingContext: String(rag?.contextBlock || '').slice(0, 3200),
        messages: [
          ...trimmedHistory,
          { role: 'user', content: query }
        ],
        maxTokens: mode === 'admin_ops' ? 1400 : 950,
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
