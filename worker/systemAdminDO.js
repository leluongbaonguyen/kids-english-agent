import { DurableObject } from 'cloudflare:workers';
import { generateVapidKeys, isAllowedPushEndpoint, sendWebPushNotification } from './webPushEngine.js';
import {
  bytesToBase64Url,
  base64UrlToBytes,
  hashPasswordPBKDF2,
  verifyPasswordWithUpgrade,
  evaluateReminderWindow,
  sanitizeHttpsMediaUrl
} from './securityHelpers.js';

const DEFAULT_SYSTEM_CONFIG = {
  appName: 'KIDS ACADEMY PRO',
  heroBadge: 'Học Viện Song Ngữ V20.0 • 3D Studio',
  versionLabel: 'V20.0 FLAGSHIP',
  announcementEnabled: false,
  announcementText: '',
  announcementType: 'info', // 'info' | 'success' | 'warning' | 'promo'
  maintenanceMode: false,
  maintenanceMessage: 'Hệ thống đang bảo trì nâng cấp dữ liệu song ngữ. Vui lòng quay lại sau ít phút!',
  theme3D: 'galaxy3d',
  motion3dMode: 'ultra', // 'ultra' | 'balanced' | 'eco'
  bgOpacity: 0.88,
  musicVolume: 0.45,
  soundEffectsEnabled: true,
  autoSpeakOnCard: true,
  speechRateEn: 0.92,
  speechRateZh: 0.88,
  maxDailyWords: 15,
  srsThreshold: 0.8,
  defaultChildLockPin: '1234',
  strictFailClosedAuth: true,
  sessionLockDefault: true,
  overrideAutoProgression: false,
  aiEnabled: true,
  aiPrimaryModel: '@cf/qwen/qwen3-30b-a3b-fp8',
  aiTemperature: 0.45,
  aiMaxTokens: 950,
  aiCustomSystemPrompt: ''
};

const DEFAULT_MODULES = [
  { module_key: 'home', label: 'Trung Tâm Học Tập', group_name: 'core', enabled: 1, badge: 'V9.0', min_role: 'student', sort_order: 1 },
  { module_key: 'flashcards', label: 'Kho Từ Vựng Anh 3D', group_name: 'english', enabled: 1, badge: '1,500+ Từ', min_role: 'student', sort_order: 2 },
  { module_key: 'detailed_path', label: 'Lộ Trình 6 Cấp Độ', group_name: 'english', enabled: 1, badge: 'L1–L6', min_role: 'student', sort_order: 3 },
  { module_key: 'poster', label: 'Khóa Học & 18 Poster', group_name: 'english', enabled: 1, badge: 'SGK', min_role: 'student', sort_order: 4 },
  { module_key: 'review_cycles', label: 'Ôn Tập Chu Kỳ SRS', group_name: 'english', enabled: 1, badge: 'SM-2', min_role: 'student', sort_order: 5 },
  { module_key: 'chinese_dict', label: 'Từ Điển & HSK 3.0', group_name: 'chinese', enabled: 1, badge: '2,310+ Từ', min_role: 'student', sort_order: 6 },
  { module_key: 'zh_flip_game', label: 'Lật Thẻ Tiếng Trung', group_name: 'chinese', enabled: 1, badge: 'HSK Game', min_role: 'student', sort_order: 7 },
  { module_key: 'chinese_writing', label: 'Tập Viết Chữ Hán', group_name: 'chinese', enabled: 1, badge: '214 Bộ', min_role: 'student', sort_order: 8 },
  { module_key: 'video_academy', label: 'Học Viện Video HD', group_name: 'media', enabled: 1, badge: 'Anh–Trung', min_role: 'student', sort_order: 9 },
  { module_key: 'phonetics', label: 'Bảng 44 IPA & Pinyin', group_name: 'theory', enabled: 1, badge: 'Phát Âm', min_role: 'student', sort_order: 10 },
  { module_key: 'english_theory', label: 'Lý Thuyết Anh A0–C2', group_name: 'theory', enabled: 1, badge: 'IELTS', min_role: 'student', sort_order: 11 },
  { module_key: 'chinese_theory', label: 'Lý Thuyết Trung HSK 1–9', group_name: 'theory', enabled: 1, badge: 'Ngữ Pháp', min_role: 'student', sort_order: 12 },
  { module_key: 'memory_game', label: 'Đấu Trường Trí Nhớ 3D', group_name: 'play', enabled: 1, badge: '10 Màn', min_role: 'student', sort_order: 13 },
  { module_key: 'co_study', label: 'Học & Chơi 2 Máy P2P', group_name: 'play', enabled: 1, badge: 'Realtime', min_role: 'student', sort_order: 14 },
  { module_key: 'ai_copilot', label: 'Siêu Gia Sư AI Song Ngữ', group_name: 'ai', enabled: 1, badge: 'Omni V12', min_role: 'student', sort_order: 15 },
  { module_key: 'daily_planner', label: 'Kế Hoạch Hằng Ngày & Báo Thức', group_name: 'core', enabled: 1, badge: 'iPhone Bell', min_role: 'student', sort_order: 16 }
];

const DEFAULT_LESSONS = [
  { id: 'les_01', unit_id: 'U01', level: 'L1', title: 'Unit 1: Colors & Shapes', age_group: '3-6', word_count: 10, passing_score: 80, status: 'PUBLISHED', version: 'v1.2', description: 'Nhận diện màu sắc & hình khối cơ bản kèm phát âm bản ngữ.' },
  { id: 'les_02', unit_id: 'U02', level: 'L1', title: 'Unit 2: Animals & Pets', age_group: '3-6', word_count: 12, passing_score: 80, status: 'PUBLISHED', version: 'v1.1', description: 'Thế giới thú cưng và động vật thân thiện cho bé khởi động.' },
  { id: 'les_03', unit_id: 'U16', level: 'L2', title: 'Unit 16: Family & Friends', age_group: '5-7', word_count: 15, passing_score: 85, status: 'PUBLISHED', version: 'v1.1', description: 'Từ vựng gia đình, bạn bè và mẫu câu giới thiệu bản thân.' },
  { id: 'les_04', unit_id: 'U31', level: 'L3', title: 'Unit 31: Nature & Science', age_group: '7-10', word_count: 15, passing_score: 85, status: 'PUBLISHED', version: 'v1.0', description: 'Khám phá tự nhiên, thời tiết và khoa học sơ cấp.' },
  { id: 'les_05', unit_id: 'U46', level: 'L4', title: 'Unit 46: Space Exploration', age_group: '11-15', word_count: 20, passing_score: 90, status: 'PUBLISHED', version: 'v1.0', description: 'Hệ mặt trời, hành tinh và khoa học vũ trụ nâng cao.' },
  { id: 'les_06', unit_id: 'U76', level: 'L6', title: 'Unit 76: Global Culture & IELTS Prep', age_group: '16+', word_count: 25, passing_score: 90, status: 'DRAFT', version: 'v0.9', description: 'Chủ đề giao tiếp học thuật và văn hóa quốc tế.' }
];

const DEFAULT_HOMEWORK = [
  { id: 'hw_01', student_id: 'usr_01', student_name: 'Bé Nguyễn Ngọc Minh Anh', level: 'L1', assignment: 'Ghi âm 5 từ vựng màu sắc (Red, Blue, Green, Yellow, Pink)', audio_url: '', score: 96, feedback: 'Phát âm rõ âm cuối, ngữ điệu tự nhiên rất tốt! ⭐', status: 'graded' },
  { id: 'hw_02', student_id: 'usr_04', student_name: 'Bé Gia Bảo', level: 'L3', assignment: 'Đọc đoạn văn ngắn chủ đề Nature & Science', audio_url: '', score: 88, feedback: 'Đọc trôi chảy, lưu ý nhấn trọng âm từ "environment".', status: 'graded' },
  { id: 'hw_03', student_id: 'usr_01', student_name: 'Bé Nguyễn Ngọc Minh Anh', level: 'L1', assignment: 'Luyện phát âm & ghép thẻ 10 từ HSK 1 cơ bản', audio_url: '', score: 0, feedback: '', status: 'pending' }
];

const DEFAULT_SRS = [
  { id: 'srs_01', word: 'Apple', user_name: 'Bé Nguyễn Ngọc Minh Anh', stage: 'Stage 3 (7 ngày)', next_review: '2026-12-06', recall_rate: 95, interval_days: 7, ease_factor: 2.5, status: 'Active' },
  { id: 'srs_02', word: 'Cat', user_name: 'Bé Nguyễn Ngọc Minh Anh', stage: 'Stage 1 (1 ngày)', next_review: '2026-11-30', recall_rate: 82, interval_days: 1, ease_factor: 2.2, status: 'Due Today' },
  { id: 'srs_03', word: 'Elephant', user_name: 'Bé Gia Bảo', stage: 'Stage 4 (14 ngày)', next_review: '2026-12-12', recall_rate: 98, interval_days: 14, ease_factor: 2.7, status: 'Mastered' },
  { id: 'srs_04', word: '你好 (nǐ hǎo)', user_name: 'Bé Nguyễn Ngọc Minh Anh', stage: 'Stage 2 (3 ngày)', next_review: '2026-12-02', recall_rate: 91, interval_days: 3, ease_factor: 2.4, status: 'Active' }
];

const DEFAULT_AGE_GROUPS = [
  { id: 'ag_1', code: '3-6', label: 'Mầm Non (3–6 tuổi)', icon: '👶', focus: 'Hình ảnh 3D sinh động, âm thanh vui nhộn, từ đơn giản 1–2 âm tiết & phản xạ nghe nói.', word_target: 200 },
  { id: 'ag_2', code: '7-10', label: 'Tiểu Học (7–10 tuổi)', icon: '🦁', focus: 'Phiên âm IPA chuẩn, Pinyin 4 thanh điệu, câu giao tiếp ngắn & bài tập tương tác.', word_target: 450 },
  { id: 'ag_3', code: '11-15', label: 'THCS (11–15 tuổi)', icon: '🚀', focus: 'Ngữ pháp nền tảng A2–B2, HSK 2–4, đọc hiểu học thuật & nghe chép chính tả.', word_target: 600 },
  { id: 'ag_4', code: '16+', label: 'Chuyên Sâu & Du Học (16+)', icon: '🎓', focus: 'IELTS 7.0–8.5+, HSK 5–6 / HSK 3.0 Bậc 7–9 & phỏng vấn học bổng CSC.', word_target: 1000 }
];

const DEFAULT_FEATURE_FLAGS = [
  { id: 'ff_1', flag_key: 'ENABLE_LIVE_CLOUD_SYNC', name: 'Đồng Bộ Realtime Cloudflare SQLite', description: 'Đồng bộ trực tiếp cấu hình, từ vựng & tiến độ từ Edge Durable Object.', rollout: 100, enabled: 1 },
  { id: 'ff_2', flag_key: 'ENABLE_AI_COPILOT', name: 'Siêu Gia Sư AI Workers AI', description: 'Cho phép học viên trò chuyện & chiết tự cùng Gia sư AI Song Ngữ.', rollout: 100, enabled: 1 },
  { id: 'ff_3', flag_key: 'ENABLE_CO_STUDY_P2P', name: 'Phòng Học & Thi Đấu 2 Máy (WebSocket)', description: 'Kết nối 2 thiết bị thời gian thực qua Cloudflare Durable Object Relay.', rollout: 100, enabled: 1 },
  { id: 'ff_4', flag_key: 'ENABLE_CHILD_LOCK_KIOSK', name: 'Khóa Trẻ Em Kiosk Chống Thoát', description: 'Bảo vệ phiên học cho bé bằng mã PIN phụ huynh trên Web & iPhone PWA.', rollout: 100, enabled: 1 }
];

const DEFAULT_AI_AGENTS = [
  { id: 'agent_tts', name: 'Cô Giáo Mỹ Spacy (IPA Studio)', role: 'Phát Âm Chuẩn Anh-Mỹ & Luyện Khẩu Hình', gender: 'Female', speed: 0.88, pitch: 1.02, system_prompt: 'Giải thích dễ hiểu, thân thiện cho trẻ em, luôn kèm phiên âm IPA và mẹo đọc tiếng Việt.', status: 'active' },
  { id: 'agent_zh', name: 'Lão Sư Tiểu Miêu (HSK 3.0)', role: 'Chiết Tự 214 Bộ Thủ & Thanh Điệu Pinyin', gender: 'Female', speed: 0.85, pitch: 1.0, system_prompt: 'Phân tích chữ Hán theo bộ thủ Khang Hy, âm Hán-Việt, Pinyin 4 thanh và ví dụ thực tế.', status: 'active' },
  { id: 'agent_srs', name: 'Trợ Lý Trí Nhớ FSRS V9', role: 'Tối Ưu Chu Kỳ Ôn Tập Chống Quên', gender: 'Robot', speed: 1.0, pitch: 1.0, system_prompt: 'Đề xuất lịch ôn tập dựa trên điểm yếu và tiến độ học thật của học viên.', status: 'active' }
];

function randomId(prefix) {
  return `${prefix}_${crypto.randomUUID().replace(/-/g, '').slice(0, 12)}`;
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export class SystemAdminDO extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.ctx.blockConcurrencyWhile(async () => {
      this._initSchema();
      await this._seedDefaultsIfEmpty();
    });
  }

  _initSchema() {
    const sql = this.ctx.storage.sql;
    sql.exec(`
      CREATE TABLE IF NOT EXISTS system_config (
        key TEXT PRIMARY KEY,
        value_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS module_controls (
        module_key TEXT PRIMARY KEY,
        label TEXT NOT NULL,
        group_name TEXT NOT NULL,
        enabled INTEGER NOT NULL DEFAULT 1,
        badge TEXT DEFAULT '',
        min_role TEXT DEFAULT 'student',
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        display_name TEXT NOT NULL,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'student',
        age INTEGER DEFAULT 6,
        age_group TEXT DEFAULT '3-6',
        stars INTEGER DEFAULT 120,
        level TEXT DEFAULT 'L1',
        streak INTEGER DEFAULT 1,
        parent_phone TEXT DEFAULT '',
        pin_code TEXT DEFAULT '1234',
        status TEXT NOT NULL DEFAULT 'active',
        unlocked_levels_json TEXT NOT NULL,
        last_active_at TEXT,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS vocab_overrides (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL DEFAULT 'upsert',
        word TEXT NOT NULL,
        ipa TEXT DEFAULT '',
        vietnamese_phonetic TEXT DEFAULT '',
        meaning TEXT DEFAULT '',
        level TEXT DEFAULT 'L1',
        category TEXT DEFAULT 'Custom',
        age_group TEXT DEFAULT '3-6',
        image TEXT DEFAULT '🌟',
        example TEXT DEFAULT '',
        example_vi TEXT DEFAULT '',
        difficulty TEXT DEFAULT 'Medium',
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS chinese_overrides (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL DEFAULT 'upsert',
        hanzi TEXT NOT NULL,
        traditional TEXT DEFAULT '',
        pinyin TEXT DEFAULT '',
        han_viet TEXT DEFAULT '',
        meaning TEXT DEFAULT '',
        hsk INTEGER DEFAULT 1,
        category TEXT DEFAULT 'HSK Custom',
        strokes INTEGER DEFAULT 6,
        example_zh TEXT DEFAULT '',
        example_pinyin TEXT DEFAULT '',
        example_vi TEXT DEFAULT '',
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS video_overrides (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL DEFAULT 'upsert',
        title TEXT NOT NULL,
        youtube_id TEXT NOT NULL,
        lang TEXT NOT NULL DEFAULT 'en',
        category TEXT DEFAULT 'Bài Giảng Admin',
        level TEXT DEFAULT 'Cơ bản',
        duration TEXT DEFAULT '10:00',
        channel TEXT DEFAULT 'Kids Academy Official',
        summary TEXT DEFAULT '',
        key_phrases_json TEXT DEFAULT '[]',
        updated_at TEXT NOT NULL,
        updated_by TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS lessons (
        id TEXT PRIMARY KEY,
        unit_id TEXT NOT NULL,
        level TEXT NOT NULL DEFAULT 'L1',
        title TEXT NOT NULL,
        age_group TEXT DEFAULT '3-6',
        word_count INTEGER DEFAULT 10,
        passing_score INTEGER DEFAULT 80,
        status TEXT DEFAULT 'PUBLISHED',
        version TEXT DEFAULT 'v1.0',
        description TEXT DEFAULT '',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS homework (
        id TEXT PRIMARY KEY,
        student_id TEXT DEFAULT '',
        student_name TEXT NOT NULL,
        level TEXT DEFAULT 'L1',
        assignment TEXT NOT NULL,
        audio_url TEXT DEFAULT '',
        score INTEGER DEFAULT 0,
        feedback TEXT DEFAULT '',
        status TEXT DEFAULT 'pending',
        submitted_at TEXT NOT NULL,
        graded_at TEXT
      );

      CREATE TABLE IF NOT EXISTS srs_records (
        id TEXT PRIMARY KEY,
        word TEXT NOT NULL,
        user_name TEXT NOT NULL,
        stage TEXT DEFAULT 'Stage 1 (1 ngày)',
        next_review TEXT DEFAULT '',
        recall_rate INTEGER DEFAULT 90,
        interval_days INTEGER DEFAULT 1,
        ease_factor REAL DEFAULT 2.5,
        status TEXT DEFAULT 'Active',
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS age_groups (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        label TEXT NOT NULL,
        icon TEXT DEFAULT '👶',
        focus TEXT DEFAULT '',
        word_target INTEGER DEFAULT 200
      );

      CREATE TABLE IF NOT EXISTS feature_flags (
        id TEXT PRIMARY KEY,
        flag_key TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        description TEXT DEFAULT '',
        rollout INTEGER DEFAULT 100,
        enabled INTEGER DEFAULT 1,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS ai_agents (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        gender TEXT DEFAULT 'Female',
        speed REAL DEFAULT 0.9,
        pitch REAL DEFAULT 1.0,
        system_prompt TEXT DEFAULT '',
        status TEXT DEFAULT 'active'
      );

      CREATE TABLE IF NOT EXISTS releases (
        id TEXT PRIMARY KEY,
        version TEXT NOT NULL,
        change_set TEXT NOT NULL,
        approved_by TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'ACTIVE',
        config_snapshot_json TEXT DEFAULT '{}',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS trash_items (
        id TEXT PRIMARY KEY,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        display_name TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        deleted_by TEXT NOT NULL,
        deleted_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id TEXT PRIMARY KEY,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL,
        summary TEXT NOT NULL,
        actor TEXT NOT NULL,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS telemetry_errors (
        id TEXT PRIMARY KEY,
        error_code TEXT NOT NULL,
        severity TEXT NOT NULL DEFAULT 'P2_HIGH',
        message TEXT NOT NULL,
        route TEXT DEFAULT '',
        occurrence_count INTEGER NOT NULL DEFAULT 1,
        status TEXT NOT NULL DEFAULT 'open',
        proposal TEXT DEFAULT '',
        last_seen_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS daily_planner_items (
        id TEXT NOT NULL,
        owner_id TEXT NOT NULL DEFAULT 'global',
        start_time TEXT NOT NULL,
        end_time TEXT DEFAULT '',
        category TEXT NOT NULL DEFAULT 'work',
        title TEXT NOT NULL,
        detail TEXT DEFAULT '',
        priority TEXT DEFAULT 'medium',
        days_json TEXT DEFAULT '["daily"]',
        bell_tone TEXT DEFAULT 'music_box',
        remind_before INTEGER DEFAULT 5,
        calories INTEGER DEFAULT 0,
        water_ml INTEGER DEFAULT 0,
        enabled INTEGER DEFAULT 1,
        completed_dates_json TEXT DEFAULT '[]',
        updated_at TEXT NOT NULL,
        PRIMARY KEY (owner_id, id)
      );

      CREATE TABLE IF NOT EXISTS push_subscriptions (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT 'global',
        endpoint TEXT NOT NULL,
        keys_json TEXT DEFAULT '{}',
        device_label TEXT DEFAULT 'iPhone / Web PWA',
        tz_offset_min INTEGER DEFAULT -420,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS push_sent_log (
        sent_key TEXT PRIMARY KEY,
        sent_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS delayed_push_queue (
        id TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL DEFAULT 'global',
        fire_at_ms INTEGER NOT NULL,
        payload_json TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS srs_word_states (
        owner_id TEXT NOT NULL,
        vocab_id TEXT NOT NULL,
        word TEXT DEFAULT '',
        stage TEXT NOT NULL DEFAULT 'NEW',
        interval_days INTEGER NOT NULL DEFAULT 1,
        ease_factor REAL NOT NULL DEFAULT 2.5,
        repetitions INTEGER NOT NULL DEFAULT 0,
        lapses INTEGER NOT NULL DEFAULT 0,
        last_accuracy REAL NOT NULL DEFAULT 1.0,
        next_review_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY (owner_id, vocab_id)
      );

      CREATE TABLE IF NOT EXISTS sync_idempotency (
        event_key TEXT PRIMARY KEY,
        owner_id TEXT NOT NULL,
        scope TEXT DEFAULT 'sync',
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS user_vault_state (
        owner_id TEXT NOT NULL,
        vault_key TEXT NOT NULL,
        vault_value TEXT,
        deleted INTEGER NOT NULL DEFAULT 0,
        updated_at INTEGER NOT NULL,
        PRIMARY KEY (owner_id, vault_key)
      );
    `);
    try {
      this.ctx.storage.sql.exec('ALTER TABLE push_subscriptions ADD COLUMN tz_offset_min INTEGER DEFAULT -420');
    } catch {}
    try {
      this.ctx.storage.sql.exec('ALTER TABLE users ADD COLUMN token_version INTEGER NOT NULL DEFAULT 1');
    } catch {}
    try {
      this.ctx.storage.sql.exec("ALTER TABLE users ADD COLUMN progress_json TEXT DEFAULT '{}'");
    } catch {}
    // Migrate legacy single-column PK daily_planner_items(id) -> composite PRIMARY KEY (owner_id, id)
    try {
      const cols = this.ctx.storage.sql.exec('PRAGMA table_info(daily_planner_items)').toArray();
      const pkCols = cols.filter((c) => Number(c.pk) > 0);
      if (pkCols.length === 1 && pkCols[0].name === 'id') {
        this.ctx.storage.sql.exec(`
          CREATE TABLE daily_planner_items_v2 (
            id TEXT NOT NULL,
            owner_id TEXT NOT NULL DEFAULT 'global',
            start_time TEXT NOT NULL,
            end_time TEXT DEFAULT '',
            category TEXT NOT NULL DEFAULT 'work',
            title TEXT NOT NULL,
            detail TEXT DEFAULT '',
            priority TEXT DEFAULT 'medium',
            days_json TEXT DEFAULT '["daily"]',
            bell_tone TEXT DEFAULT 'music_box',
            remind_before INTEGER DEFAULT 5,
            calories INTEGER DEFAULT 0,
            water_ml INTEGER DEFAULT 0,
            enabled INTEGER DEFAULT 1,
            completed_dates_json TEXT DEFAULT '[]',
            updated_at TEXT NOT NULL,
            PRIMARY KEY (owner_id, id)
          );
          INSERT OR IGNORE INTO daily_planner_items_v2
            (id, owner_id, start_time, end_time, category, title, detail, priority, days_json, bell_tone, remind_before, calories, water_ml, enabled, completed_dates_json, updated_at)
          SELECT id, owner_id, start_time, end_time, category, title, detail, priority, days_json, bell_tone, remind_before, calories, water_ml, enabled, completed_dates_json, updated_at
          FROM daily_planner_items;
          DROP TABLE daily_planner_items;
          ALTER TABLE daily_planner_items_v2 RENAME TO daily_planner_items;
        `);
      }
    } catch {}
  }

  async _seedDefaultsIfEmpty() {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();

    // 1. Durable internal HMAC signing key
    const existingSecret = sql.exec("SELECT value_json FROM system_config WHERE key = '_internal_hmac_secret'").toArray();
    if (existingSecret.length === 0) {
      const secretBytes = new Uint8Array(32);
      crypto.getRandomValues(secretBytes);
      sql.exec(
        'INSERT INTO system_config (key, value_json, updated_at, updated_by) VALUES (?, ?, ?, ?)',
        '_internal_hmac_secret',
        JSON.stringify(bytesToBase64Url(secretBytes)),
        now,
        'system'
      );
    }

    // 2. Public live system config
    const existingCfg = sql.exec("SELECT value_json FROM system_config WHERE key = 'global_settings'").toArray();
    if (existingCfg.length === 0) {
      sql.exec(
        'INSERT INTO system_config (key, value_json, updated_at, updated_by) VALUES (?, ?, ?, ?)',
        'global_settings',
        JSON.stringify(DEFAULT_SYSTEM_CONFIG),
        now,
        'system'
      );
    }

    // 3. Revision counter
    const existingRev = sql.exec("SELECT value_json FROM system_config WHERE key = '_revision'").toArray();
    if (existingRev.length === 0) {
      sql.exec(
        'INSERT INTO system_config (key, value_json, updated_at, updated_by) VALUES (?, ?, ?, ?)',
        '_revision',
        '1',
        now,
        'system'
      );
    }

    // 4. Module controls (ensure any new default module like daily_planner is seeded cleanly)
    for (const m of DEFAULT_MODULES) {
      sql.exec(
        `INSERT OR IGNORE INTO module_controls (module_key, label, group_name, enabled, badge, min_role, sort_order, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        m.module_key, m.label, m.group_name, m.enabled, m.badge, m.min_role, m.sort_order, now
      );
    }

    // 5. Default Users
    const userCount = sql.exec('SELECT COUNT(*) AS cnt FROM users').one().cnt;
    if (userCount === 0) {
      const allOpen = JSON.stringify({ L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });
      const adminSeedPass = String(this.env?.ADMIN_BOOTSTRAP_PASSWORD || 'admin123');
      const defaultUsers = [
        { id: 'usr_01', username: 'minh_anh', display_name: 'Bé Nguyễn Ngọc Minh Anh', email: 'minhanh@kidsenglish.edu.vn', pass: 'minhanh123', role: 'student', age: 6, age_group: '3-6', stars: 150, level: 'L1', streak: 12, parent_phone: '0901234567', pin_code: '1234' },
        { id: 'usr_02', username: 'parent_user', display_name: 'Phụ Huynh Bé Minh Anh', email: 'parent@kidsenglish.edu.vn', pass: 'parent123', role: 'parent', age: 34, age_group: '16+', stars: 0, level: 'L1', streak: 0, parent_phone: '0901234567', pin_code: '8888' },
        { id: 'usr_03', username: 'bao_nguyen', display_name: 'Ba Bảo Nguyên (Super Admin)', email: 'baonguyen@kidsenglish.edu.vn', pass: adminSeedPass, role: 'admin', age: 29, age_group: '16+', stars: 9999, level: 'L6', streak: 100, parent_phone: '0988888888', pin_code: '9999' },
        { id: 'usr_04', username: 'gia_bao', display_name: 'Bé Gia Bảo', email: 'giabao@kidsenglish.edu.vn', pass: 'giabao123', role: 'student', age: 9, age_group: '7-10', stars: 320, level: 'L3', streak: 24, parent_phone: '0912345678', pin_code: '4321' },
        { id: 'usr_05', username: 'teacher_ha', display_name: 'Cô Thu Hà (Giảng Viên)', email: 'thuha@kidsenglish.edu.vn', pass: 'teacher123', role: 'teacher', age: 29, age_group: '16+', stars: 500, level: 'L6', streak: 45, parent_phone: '0933333333', pin_code: '5555' }
      ];
      for (const u of defaultUsers) {
        const hash = await hashPasswordPBKDF2(u.pass);
        sql.exec(
          `INSERT INTO users (id, username, display_name, email, password_hash, role, age, age_group, stars, level, streak, parent_phone, pin_code, status, unlocked_levels_json, last_active_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active', ?, ?, ?, ?)`,
          u.id, u.username, u.display_name, u.email, hash, u.role, u.age, u.age_group, u.stars, u.level, u.streak, u.parent_phone, u.pin_code, allOpen, now, now, now
        );
      }
    }

    // 6. Lessons, Homework, SRS, Age Groups, Feature Flags, AI Agents, Releases
    if (sql.exec('SELECT COUNT(*) AS cnt FROM lessons').one().cnt === 0) {
      for (const l of DEFAULT_LESSONS) {
        sql.exec(
          `INSERT INTO lessons (id, unit_id, level, title, age_group, word_count, passing_score, status, version, description, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          l.id, l.unit_id, l.level, l.title, l.age_group, l.word_count, l.passing_score, l.status, l.version, l.description, now
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM homework').one().cnt === 0) {
      for (const h of DEFAULT_HOMEWORK) {
        sql.exec(
          `INSERT INTO homework (id, student_id, student_name, level, assignment, audio_url, score, feedback, status, submitted_at, graded_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          h.id, h.student_id, h.student_name, h.level, h.assignment, h.audio_url, h.score, h.feedback, h.status, now, h.status === 'graded' ? now : null
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM srs_records').one().cnt === 0) {
      for (const s of DEFAULT_SRS) {
        sql.exec(
          `INSERT INTO srs_records (id, word, user_name, stage, next_review, recall_rate, interval_days, ease_factor, status, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          s.id, s.word, s.user_name, s.stage, s.next_review, s.recall_rate, s.interval_days, s.ease_factor, s.status, now
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM age_groups').one().cnt === 0) {
      for (const ag of DEFAULT_AGE_GROUPS) {
        sql.exec(
          'INSERT INTO age_groups (id, code, label, icon, focus, word_target) VALUES (?, ?, ?, ?, ?, ?)',
          ag.id, ag.code, ag.label, ag.icon, ag.focus, ag.word_target
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM feature_flags').one().cnt === 0) {
      for (const f of DEFAULT_FEATURE_FLAGS) {
        sql.exec(
          'INSERT INTO feature_flags (id, flag_key, name, description, rollout, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
          f.id, f.flag_key, f.name, f.description, f.rollout, f.enabled, now
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM ai_agents').one().cnt === 0) {
      for (const a of DEFAULT_AI_AGENTS) {
        sql.exec(
          'INSERT INTO ai_agents (id, name, role, gender, speed, pitch, system_prompt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
          a.id, a.name, a.role, a.gender, a.speed, a.pitch, a.system_prompt, a.status
        );
      }
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM releases').one().cnt === 0) {
      const snap = JSON.stringify({ config: DEFAULT_SYSTEM_CONFIG, modules: DEFAULT_MODULES });
      sql.exec(
        'INSERT INTO releases (id, version, change_set, approved_by, status, config_snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
        'rel_v9_0',
        'V9.0.0-LIVE-ADMIN',
        'Cloudflare SQLite Durable Object Admin Engine, Live Bilingual CMS, Module Switchboard & Centered UI Architecture',
        'Ba Bảo Nguyên',
        'ACTIVE',
        snap,
        now
      );
    }

    if (sql.exec('SELECT COUNT(*) AS cnt FROM audit_logs').one().cnt === 0) {
      this._recordAudit('SYSTEM.BOOT', 'SYSTEM', 'sqlite_do', 'Khởi tạo thành công hệ quản trị Cloudflare SQLite Durable Object V9.0', 'System');
    }
  }

  _bumpRevision(actor = 'admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const row = sql.exec("SELECT value_json FROM system_config WHERE key = '_revision'").toArray()[0];
    const nextRev = (Number(row?.value_json) || 1) + 1;
    sql.exec(
      "INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES ('_revision', ?, ?, ?)",
      String(nextRev),
      now,
      actor
    );
    return nextRev;
  }

  _recordAudit(action, entityType, entityId, summary, actor = 'Super Admin') {
    const sql = this.ctx.storage.sql;
    sql.exec(
      'INSERT INTO audit_logs (id, action, entity_type, entity_id, summary, actor, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      randomId('log'),
      String(action),
      String(entityType),
      String(entityId),
      String(summary).slice(0, 400),
      String(actor || 'Admin'),
      new Date().toISOString()
    );
    // Keep audit log bounded to latest 500 records
    sql.exec(`
      DELETE FROM audit_logs WHERE id NOT IN (
        SELECT id FROM audit_logs ORDER BY created_at DESC LIMIT 500
      )
    `);
  }

  _getHmacSecret() {
    const sql = this.ctx.storage.sql;
    const rows = sql.exec("SELECT value_json FROM system_config WHERE key = '_internal_hmac_secret'").toArray();
    if (rows.length > 0 && rows[0]?.value_json) {
      try {
        const parsed = JSON.parse(rows[0].value_json);
        if (typeof parsed === 'string' && parsed.length >= 16) return parsed;
      } catch {}
    }
    const fresh = bytesToBase64Url(crypto.getRandomValues(new Uint8Array(32)));
    sql.exec(
      "INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES ('_internal_hmac_secret', ?, ?, 'System')",
      JSON.stringify(fresh),
      new Date().toISOString()
    );
    return fresh;
  }

  async _signToken(payload) {
    const secret = this._getHmacSecret();
    const headerB64 = bytesToBase64Url(new TextEncoder().encode(JSON.stringify({ alg: 'HS256', typ: 'JWT' })));
    const payloadB64 = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
    const signingInput = `${headerB64}.${payloadB64}`;
    const key = await crypto.subtle.importKey(
      'raw',
      base64UrlToBytes(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(signingInput));
    return `${signingInput}.${bytesToBase64Url(new Uint8Array(sig))}`;
  }

  async verifyToken(token) {
    if (!token || typeof token !== 'string') return null;
    const parts = token.split('.');
    if (parts.length !== 3) return null;
    try {
      const header = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[0])));
      if (header?.alg !== 'HS256') return null;

      const secret = this._getHmacSecret();
      const signingInput = `${parts[0]}.${parts[1]}`;
      const key = await crypto.subtle.importKey(
        'raw',
        base64UrlToBytes(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['verify']
      );
      const sigBytes = base64UrlToBytes(parts[2]);
      const valid = await crypto.subtle.verify('HMAC', key, sigBytes, new TextEncoder().encode(signingInput));
      if (!valid) return null;

      const payload = JSON.parse(new TextDecoder().decode(base64UrlToBytes(parts[1])));
      if (typeof payload.exp !== 'number') return null;
      // Support both RFC 7519 seconds and legacy ms timestamps
      const expMs = payload.exp > 1e12 ? payload.exp : payload.exp * 1000;
      if (Date.now() > expMs) return null;

      // Ensure user still exists, is active, and token version matches (revocation guard, incl. legacy tokens without tv)
      const userRow = this.ctx.storage.sql.exec('SELECT * FROM users WHERE id = ?', payload.sub).toArray()[0];
      if (!userRow || userRow.status !== 'active') return null;
      const currentTv = Number(userRow.token_version) || 1;
      const tokenTv = typeof payload.tv === 'number' ? payload.tv : 1;
      if (tokenTv !== currentTv) return null;

      return this._formatUserPublic(userRow, false);
    } catch {
      return null;
    }
  }

  _formatUserPublic(row, includeSensitive = false) {
    const extraProgress = safeJsonParse(row.progress_json, {});
    const base = {
      id: row.id,
      username: row.username,
      displayName: row.display_name,
      name: row.display_name,
      email: row.email,
      role: row.role,
      age: Number(row.age) || 6,
      ageGroup: row.age_group || '3-6',
      stars: Number(row.stars) || 0,
      level: row.level || 'L1',
      streak: Number(row.streak) || 0,
      status: row.status || 'active',
      unlockedLevels: safeJsonParse(row.unlocked_levels_json, { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true }),
      masteredWords: Array.isArray(extraProgress.masteredWords) ? extraProgress.masteredWords : [],
      completedTopics: Array.isArray(extraProgress.completedTopics) ? extraProgress.completedTopics : [],
      lastActiveAt: row.last_active_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
    if (includeSensitive) {
      base.parentPhone = row.parent_phone || '';
      base.pinCode = row.pin_code || '1234';
    }
    return base;
  }

  getGlobalSettings() {
    const row = this.ctx.storage.sql.exec("SELECT value_json FROM system_config WHERE key = 'global_settings'").toArray()[0];
    return { ...DEFAULT_SYSTEM_CONFIG, ...safeJsonParse(row?.value_json, {}) };
  }

  // =========================================================================
  // AUTHENTICATION ENDPOINTS
  // =========================================================================
  async login({ email, username, password }) {
    const identifier = String(email || username || '').trim().toLowerCase();
    if (!identifier) return { ok: false, status: 400, error: 'Thiếu email hoặc tên đăng nhập' };

    const rows = this.ctx.storage.sql.exec(
      'SELECT * FROM users WHERE LOWER(email) = ? OR LOWER(username) = ? LIMIT 1',
      identifier,
      identifier
    ).toArray();

    if (rows.length === 0) {
      return { ok: false, status: 401, error: 'Tài khoản không tồn tại trên hệ thống' };
    }

    const userRow = rows[0];
    if (userRow.status !== 'active') {
      return { ok: false, status: 403, error: 'Tài khoản đã bị tạm khóa bởi Quản trị viên' };
    }

    const passCheck = await verifyPasswordWithUpgrade(password, userRow.password_hash);
    if (!passCheck.valid) {
      return { ok: false, status: 401, error: 'Tài khoản hoặc mật khẩu không chính xác' };
    }

    const now = new Date().toISOString();
    if (passCheck.needsRehash) {
      const upgradedHash = await hashPasswordPBKDF2(password);
      this.ctx.storage.sql.exec('UPDATE users SET password_hash = ?, last_active_at = ?, updated_at = ? WHERE id = ?', upgradedHash, now, now, userRow.id);
    } else {
      this.ctx.storage.sql.exec('UPDATE users SET last_active_at = ? WHERE id = ?', now, userRow.id);
    }
    const user = this._formatUserPublic({ ...userRow, last_active_at: now }, false);
    const nowSec = Math.floor(Date.now() / 1000);

    const token = await this._signToken({
      sub: user.id,
      username: user.username,
      role: user.role,
      tv: Number(userRow.token_version) || 1,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 14 // 14 days (RFC 7519 seconds)
    });

    this._recordAudit('AUTH.LOGIN', 'USER', user.id, `${user.displayName} (${user.role}) đăng nhập vào hệ thống thật`, user.displayName);

    return { ok: true, token, user };
  }

  async logoutUser(userId) {
    if (!userId) return { ok: false };
    this.ctx.storage.sql.exec(
      'UPDATE users SET token_version = COALESCE(token_version, 1) + 1, updated_at = ? WHERE id = ?',
      new Date().toISOString(),
      userId
    );
    return { ok: true, loggedOut: true };
  }

  async changePassword(userId, { currentPassword, newPassword } = {}) {
    if (!userId) return { ok: false, status: 401, error: 'Chưa xác thực người dùng' };
    const cleanNew = String(newPassword || '');
    if (cleanNew.length < 6) {
      return { ok: false, status: 400, error: 'Mật khẩu mới phải có ít nhất 6 ký tự' };
    }
    const userRow = this.ctx.storage.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!userRow) return { ok: false, status: 404, error: 'Không tìm thấy tài khoản' };

    const check = await verifyPasswordWithUpgrade(currentPassword, userRow.password_hash);
    if (!check.valid) {
      return { ok: false, status: 401, error: 'Mật khẩu hiện tại không chính xác' };
    }

    const nextHash = await hashPasswordPBKDF2(cleanNew);
    const nextTv = (Number(userRow.token_version) || 1) + 1;
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      'UPDATE users SET password_hash = ?, token_version = ?, updated_at = ? WHERE id = ?',
      nextHash,
      nextTv,
      now,
      userId
    );

    const user = this._formatUserPublic(userRow, false);
    const nowSec = Math.floor(Date.now() / 1000);
    const token = await this._signToken({
      sub: user.id,
      username: user.username,
      role: user.role,
      tv: nextTv,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 14
    });

    this._recordAudit('AUTH.PASSWORD_CHANGE', 'USER', userId, `${user.displayName} đổi mật khẩu thành công`, user.displayName);
    return { ok: true, token, user };
  }

  async register({ name, email, username, password, role = 'student' }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanUsername = String(username || cleanEmail.split('@')[0] || `user_${Date.now()}`)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_.-]/g, '_');

    if (!cleanEmail && !cleanUsername) {
      return { ok: false, status: 400, error: 'Vui lòng nhập email hoặc tên đăng nhập' };
    }
    if (!password || String(password).length < 6) {
      return { ok: false, status: 400, error: 'Mật khẩu tối thiểu 6 ký tự' };
    }

    // Never allow public self-registration as admin
    const safeRole = role === 'parent' ? 'parent' : 'student';

    const exists = this.ctx.storage.sql.exec(
      'SELECT id FROM users WHERE LOWER(email) = ? OR LOWER(username) = ?',
      cleanEmail || cleanUsername,
      cleanUsername
    ).toArray();
    if (exists.length > 0) {
      return { ok: false, status: 409, error: 'Email hoặc tên đăng nhập đã được sử dụng' };
    }

    const id = randomId('usr');
    const now = new Date().toISOString();
    const hash = await hashPasswordPBKDF2(password);
    const defaultLocks = JSON.stringify({ L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });

    this.ctx.storage.sql.exec(
      `INSERT INTO users (id, username, display_name, email, password_hash, role, age, age_group, stars, level, streak, parent_phone, pin_code, status, unlocked_levels_json, last_active_at, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, 7, '7-10', 120, 'L1', 1, '', '1234', 'active', ?, ?, ?, ?)`,
      id,
      cleanUsername,
      String(name || cleanUsername).trim().slice(0, 80),
      cleanEmail || `${cleanUsername}@kidsenglish.edu.vn`,
      hash,
      safeRole,
      defaultLocks,
      now,
      now,
      now
    );

    const row = this.ctx.storage.sql.exec('SELECT * FROM users WHERE id = ?', id).one();
    const user = this._formatUserPublic(row, false);
    const nowSec = Math.floor(Date.now() / 1000);
    const token = await this._signToken({
      sub: user.id,
      username: user.username,
      role: user.role,
      tv: 1,
      iat: nowSec,
      exp: nowSec + 60 * 60 * 24 * 14
    });

    this._recordAudit('USER.REGISTER', 'USER', user.id, `Đăng ký tài khoản mới: ${user.displayName} (${user.role})`, user.displayName);
    this._bumpRevision('register');

    return { ok: true, token, user };
  }

  async syncUserProgress(userId, payload = {}) {
    if (!userId) return { ok: false };
    const existing = this.ctx.storage.sql.exec('SELECT * FROM users WHERE id = ?', userId).toArray()[0];
    if (!existing) return { ok: false };

    const now = new Date().toISOString();
    const currentStars = Number(existing.stars) || 0;
    const hasStars = payload.stars !== null && payload.stars !== undefined && payload.stars !== '';
    const rawStars = hasStars ? Number(payload.stars) : NaN;
    // Prevent runaway/negative tampering while permitting legitimate multi-session offline progress
    const stars = Number.isFinite(rawStars)
      ? Math.max(0, Math.min(Math.max(currentStars + 5000, 100000), Math.round(rawStars)))
      : currentStars;
    const hasStreak = payload.streak !== null && payload.streak !== undefined && payload.streak !== '';
    const rawStreak = hasStreak ? Number(payload.streak) : NaN;
    const streak = Number.isFinite(rawStreak) ? Math.max(0, Math.min(3650, Math.round(rawStreak))) : existing.streak;
    const level = typeof payload.level === 'string' && /^(L[1-6]|BIO|COLOR|NUM)$/i.test(payload.level) ? payload.level.toUpperCase() : existing.level;

    const existingExtra = safeJsonParse(existing.progress_json, {});
    const mergedExtra = {
      ...existingExtra,
      masteredWords: Array.isArray(payload.masteredWords)
        ? Array.from(new Set(payload.masteredWords.map((w) => String(w).slice(0, 80)))).slice(0, 5000)
        : (existingExtra.masteredWords || []),
      completedTopics: Array.isArray(payload.completedTopics)
        ? Array.from(new Set(payload.completedTopics.map((t) => String(t).slice(0, 80)))).slice(0, 500)
        : (existingExtra.completedTopics || [])
    };

    this.ctx.storage.sql.exec(
      'UPDATE users SET stars = ?, streak = ?, level = ?, progress_json = ?, last_active_at = ?, updated_at = ? WHERE id = ?',
      stars, streak, level, JSON.stringify(mergedExtra), now, now, userId
    );
    return {
      ok: true,
      stars,
      streak,
      level,
      masteredWords: mergedExtra.masteredWords,
      completedTopics: mergedExtra.completedTopics,
      unlockedLevels: safeJsonParse(existing.unlocked_levels_json, { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true }),
      updatedAt: now
    };
  }

  async getUserVault(ownerId, since = 0) {
    const uid = String(ownerId || '').trim();
    if (!uid) return { entries: [], serverTime: Date.now() };
    const sinceMs = Number(since) || 0;
    const rows = sinceMs > 0
      ? this.ctx.storage.sql.exec(
          'SELECT vault_key, vault_value, deleted, updated_at FROM user_vault_state WHERE owner_id = ? AND updated_at > ? ORDER BY updated_at ASC',
          uid,
          sinceMs
        ).toArray()
      : this.ctx.storage.sql.exec(
          'SELECT vault_key, vault_value, deleted, updated_at FROM user_vault_state WHERE owner_id = ? ORDER BY updated_at ASC',
          uid
        ).toArray();

    return {
      entries: rows.map((r) => ({
        key: r.vault_key,
        value: r.deleted ? null : r.vault_value,
        deleted: Boolean(r.deleted),
        updatedAt: Number(r.updated_at) || 0
      })),
      serverTime: Date.now()
    };
  }

  async syncUserVault(ownerId, changes = [], sourceClientId = '') {
    const uid = String(ownerId || '').trim();
    if (!uid) return { applied: 0, conflicts: [], serverTime: Date.now() };
    const BLOCKED_KEYS = new Set([
      'v5_auth_token',
      'v5_user_info',
      'kids_authenticated',
      'kids_gemini_api_key_v1',
      'kids_admin_password',
      'kids_registered_users_v1',
      'kids_child_lock_pin'
    ]);
    const list = Array.isArray(changes) ? changes : [];
    const sql = this.ctx.storage.sql;
    const now = Date.now();
    let applied = 0;
    const conflicts = [];
    const appliedEntries = [];

    for (const item of list.slice(0, 500)) {
      if (!item || typeof item.key !== 'string') continue;
      const key = item.key.trim();
      if (!key || key.length > 200 || BLOCKED_KEYS.has(key)) continue;
      const clientUpdatedAt = Math.min(Number(item.updatedAt) || now, now + 60000);
      const deleted = item.deleted ? 1 : 0;
      const value = deleted ? null : (typeof item.value === 'string' ? item.value : JSON.stringify(item.value ?? null));
      if (value && value.length > 512000) continue;

      const existing = sql.exec(
        'SELECT vault_value, deleted, updated_at FROM user_vault_state WHERE owner_id = ? AND vault_key = ? LIMIT 1',
        uid,
        key
      ).toArray();

      const existingTs = existing.length > 0 ? Number(existing[0].updated_at) || 0 : 0;
      if (existing.length > 0 && existingTs > clientUpdatedAt + 3000) {
        conflicts.push({
          key,
          value: existing[0].deleted ? null : existing[0].vault_value,
          deleted: Boolean(existing[0].deleted),
          updatedAt: existingTs
        });
        continue;
      }

      // Server-authoritative monotonic commit timestamp guarantees `since` queries never miss a write
      const effectiveTs = Math.max(now, existingTs + 1);

      sql.exec(
        `INSERT INTO user_vault_state (owner_id, vault_key, vault_value, deleted, updated_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(owner_id, vault_key) DO UPDATE SET
           vault_value = excluded.vault_value,
           deleted = excluded.deleted,
           updated_at = excluded.updated_at`,
        uid,
        key,
        value,
        deleted,
        effectiveTs
      );
      applied += 1;
      appliedEntries.push({
        key,
        value,
        deleted: Boolean(deleted),
        updatedAt: effectiveTs
      });
    }

    if (appliedEntries.length > 0) {
      this._broadcastVaultDelta(uid, appliedEntries, sourceClientId);
    }

    return { applied, conflicts, serverTime: Date.now() };
  }

  // =========================================================================
  // REAL SQLITE SRS & IDEMPOTENT SYNC ENGINE (V20.0 PRODUCTION PARITY)
  // =========================================================================
  _normalizeSrsStage(stage) {
    const legacyMap = {
      S0_NEW: 'NEW',
      S1_1D: 'D1',
      S2_3D: 'D3',
      S3_7D: 'D7',
      S4_MASTERED: 'D14',
      S5_LONGTERM: 'MASTERED'
    };
    const key = String(stage || 'NEW').toUpperCase();
    return legacyMap[key] || (['NEW', 'D1', 'D3', 'D7', 'D14', 'D30', 'MASTERED'].includes(key) ? key : 'D1');
  }

  getSrsDue(ownerId, stage = null) {
    const sql = this.ctx.storage.sql;
    const nowIso = new Date().toISOString();
    const allRows = sql.exec('SELECT * FROM srs_word_states WHERE owner_id = ? ORDER BY next_review_at ASC', ownerId).toArray();
    const normalizedFilter = stage ? this._normalizeSrsStage(stage) : null;
    const counts = { NEW: 0, D1: 0, D3: 0, D7: 0, D14: 0, D30: 0, MASTERED: 0 };
    const dueItems = [];

    for (const r of allRows) {
      const stageCode = this._normalizeSrsStage(r.stage);
      counts[stageCode] = (counts[stageCode] || 0) + 1;
      const isDue = r.next_review_at <= nowIso && stageCode !== 'MASTERED';
      if (isDue && (!normalizedFilter || stageCode === normalizedFilter)) {
        dueItems.push({
          vocabId: r.vocab_id,
          word: r.word || r.vocab_id,
          stage: stageCode,
          stageCode,
          intervalDays: r.interval_days,
          easeFactor: r.ease_factor,
          repetitions: r.repetitions,
          lapses: r.lapses,
          lastAccuracy: r.last_accuracy,
          masteryScore: Math.round((Number(r.last_accuracy) || 0) * 100),
          nextReviewAt: r.next_review_at
        });
      }
    }

    const capped = dueItems.slice(0, 80);
    return {
      ok: true,
      success: true,
      quota: { target: 8, hardCap: 12 },
      counts,
      items: capped,
      dueCount: dueItems.length,
      totalDue: dueItems.length,
      serverTime: nowIso
    };
  }

  getSrsStats(ownerId) {
    const sql = this.ctx.storage.sql;
    const nowMs = Date.now();
    const nowIso = new Date(nowMs).toISOString();
    const overdueCutoffIso = new Date(nowMs - 24 * 3600 * 1000).toISOString();
    const rows = sql.exec('SELECT stage, next_review_at, last_accuracy, lapses FROM srs_word_states WHERE owner_id = ?', ownerId).toArray();
    const stageCounts = { NEW: 0, D1: 0, D3: 0, D7: 0, D14: 0, D30: 0, MASTERED: 0 };
    let dueToday = 0;
    let overdue = 0;
    let weakWords = 0;
    let accSum = 0;

    for (const r of rows) {
      const stageCode = this._normalizeSrsStage(r.stage);
      stageCounts[stageCode] = (stageCounts[stageCode] || 0) + 1;
      const acc = Number(r.last_accuracy) || 0;
      accSum += acc;
      if (stageCode !== 'MASTERED' && r.next_review_at <= nowIso) {
        dueToday += 1;
        if (r.next_review_at <= overdueCutoffIso) overdue += 1;
      }
      if (acc < 0.7 || (Number(r.lapses) || 0) >= 2) {
        weakWords += 1;
      }
    }

    const avgPct = rows.length > 0 ? Number(((accSum / rows.length) * 100).toFixed(1)) : 100;
    const mastered = (stageCounts.MASTERED || 0) + (stageCounts.D30 || 0);
    return {
      ok: true,
      success: true,
      totalTracked: rows.length,
      dueNow: dueToday,
      dueToday,
      overdue,
      weakWords,
      mastered,
      masteredCount: mastered,
      retentionRate: `${avgPct}%`,
      averageAccuracy: avgPct,
      stageCounts,
      byStage: stageCounts,
      serverTime: nowIso
    };
  }

  recordSrsEvidence(ownerId, payload = {}) {
    const sql = this.ctx.storage.sql;
    const vocabId = String(payload.vocabId || payload.wordId || payload.word || '').trim().slice(0, 120);
    if (!vocabId) return { ok: false, success: false, status: 400, error: 'Thiếu vocabId' };

    const nowIso = new Date().toISOString();
    const clientEventId = String(payload.clientEventId || '').trim().slice(0, 120);
    if (clientEventId) {
      const scopedKey = `${ownerId}:srs:${clientEventId}`;
      const dup = sql.exec('SELECT event_key FROM sync_idempotency WHERE event_key = ?', scopedKey).toArray();
      if (dup.length > 0) {
        return {
          ok: true,
          success: true,
          status: 'duplicate_ignored',
          data: { status: 'duplicate_ignored', vocabId, reward: { stars: 0, xp: 0 } }
        };
      }
      sql.exec(
        'INSERT OR IGNORE INTO sync_idempotency (event_key, owner_id, scope, created_at) VALUES (?, ?, ?, ?)',
        scopedKey,
        ownerId,
        'srs_evidence',
        nowIso
      );
    }

    const accuracy = Math.max(0, Math.min(1, Number(payload.accuracy ?? (payload.isCorrect === false ? 0.2 : 1.0))));
    const rawRating = String(payload.rating || '').toUpperCase();
    const rating = ['AGAIN', 'HARD', 'GOOD', 'EASY'].includes(rawRating)
      ? rawRating
      : (accuracy >= 0.9 ? 'EASY' : accuracy >= 0.7 ? 'GOOD' : accuracy >= 0.5 ? 'HARD' : 'AGAIN');

    const existing = sql.exec('SELECT * FROM srs_word_states WHERE owner_id = ? AND vocab_id = ?', ownerId, vocabId).toArray()[0];
    const stages = ['NEW', 'D1', 'D3', 'D7', 'D14', 'D30', 'MASTERED'];
    const intervals = [0, 1, 3, 7, 14, 30, 90];

    let reps = Number(existing?.repetitions) || 0;
    let lapses = Number(existing?.lapses) || 0;
    let ease = Number(existing?.ease_factor) || 2.5;
    const stageBefore = existing ? this._normalizeSrsStage(existing.stage) : 'NEW';
    let stageIdx = Math.max(0, stages.indexOf(stageBefore));

    if (rating === 'AGAIN') {
      lapses += 1;
      reps = 0;
      stageIdx = 1; // Drop back to D1 review cycle
      ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)));
    } else if (rating === 'HARD') {
      reps += 1;
      stageIdx = Math.max(1, stageIdx); // Hold current stage (min D1)
      ease = Math.max(1.3, Number((ease - 0.1).toFixed(2)));
    } else if (rating === 'EASY') {
      reps += 1;
      stageIdx = Math.min(stages.length - 1, stageIdx + 2);
      ease = Math.min(3.0, Number((ease + 0.15).toFixed(2)));
    } else {
      // GOOD
      reps += 1;
      stageIdx = Math.min(stages.length - 1, Math.max(1, stageIdx + 1));
      ease = Math.min(3.0, Number((ease + 0.05).toFixed(2)));
    }

    const stageAfter = stages[stageIdx];
    const intervalDays = Math.max(1, intervals[stageIdx] || 1);
    const nextReviewAt = new Date(Date.now() + intervalDays * 86400 * 1000).toISOString();
    const starsEarned = rating === 'EASY' ? 3 : rating === 'GOOD' ? 2 : 1;

    sql.exec(
      `INSERT OR REPLACE INTO srs_word_states
        (owner_id, vocab_id, word, stage, interval_days, ease_factor, repetitions, lapses, last_accuracy, next_review_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      ownerId,
      vocabId,
      String(payload.word || existing?.word || vocabId).slice(0, 120),
      stageAfter,
      intervalDays,
      ease,
      reps,
      lapses,
      accuracy,
      nextReviewAt,
      nowIso
    );

    const recordData = {
      vocabId,
      stage: stageAfter,
      stageCode: stageAfter,
      stageBefore,
      stageAfter,
      intervalDays,
      easeFactor: ease,
      repetitions: reps,
      lapses,
      nextReviewAt,
      reward: { stars: starsEarned, xp: starsEarned * 10 }
    };

    return {
      ok: true,
      success: true,
      ...recordData,
      data: recordData
    };
  }

  async processSyncBatch(ownerId, batchPayload = {}) {
    const sql = this.ctx.storage.sql;
    const items = Array.isArray(batchPayload)
      ? batchPayload
      : (Array.isArray(batchPayload?.events) ? batchPayload.events : [batchPayload]);
    const nowIso = new Date().toISOString();
    let applied = 0;
    let deduplicated = 0;

    for (const item of items.slice(0, 100)) {
      if (!item || typeof item !== 'object') continue;
      const p = item.payload && typeof item.payload === 'object' ? item.payload : item;
      const t = String(item.type || '').trim().toLowerCase();

      const rawEventKey = String(item.clientEventId || item.idempotencyKey || p.clientEventId || item.id || '').trim();
      if (rawEventKey) {
        const scopedKey = `${ownerId}:${rawEventKey}`.slice(0, 180);
        const dup = sql.exec('SELECT event_key FROM sync_idempotency WHERE event_key = ?', scopedKey).toArray();
        if (dup.length > 0) {
          deduplicated += 1;
          continue;
        }
        sql.exec(
          'INSERT OR IGNORE INTO sync_idempotency (event_key, owner_id, scope, created_at) VALUES (?, ?, ?, ?)',
          scopedKey,
          ownerId,
          (t || 'batch').slice(0, 40),
          nowIso
        );
      }

      if (t === 'srs_evidence' || t === 'srs_review' || p.vocabId || p.wordId) {
        this.recordSrsEvidence(ownerId, p);
        applied += 1;
      } else if (t === 'progress_sync' || t === 'progress_update' || p.stars !== undefined || p.masteredWords !== undefined || p.streak !== undefined) {
        await this.syncUserProgress(ownerId, p);
        applied += 1;
      }
    }

    // Prune old idempotency keys > 14 days
    const cutoff = new Date(Date.now() - 14 * 86400 * 1000).toISOString();
    sql.exec('DELETE FROM sync_idempotency WHERE created_at < ?', cutoff);

    return { ok: true, success: true, applied, deduplicated, syncedAt: nowIso };
  }

  // =========================================================================
  // PUBLIC LIVE BOOTSTRAP (CONSUMED BY ALL STUDENTS ON WEB & IPHONE)
  // =========================================================================
  getPublicBootstrap() {
    const sql = this.ctx.storage.sql;
    const config = this.getGlobalSettings();
    const revRow = sql.exec("SELECT value_json FROM system_config WHERE key = '_revision'").toArray()[0];
    const revision = Number(revRow?.value_json) || 1;

    const moduleControls = sql.exec('SELECT * FROM module_controls ORDER BY sort_order ASC').toArray().map((m) => ({
      moduleKey: m.module_key,
      label: m.label,
      group: m.group_name,
      enabled: Boolean(m.enabled),
      badge: m.badge,
      minRole: m.min_role,
      sortOrder: m.sort_order
    }));

    const featureFlags = sql.exec('SELECT * FROM feature_flags ORDER BY id ASC').toArray().map((f) => ({
      id: f.id,
      key: f.flag_key,
      name: f.name,
      description: f.description,
      rollout: Number(f.rollout) || 0,
      enabled: Boolean(f.enabled)
    }));

    const vocabOverrides = sql.exec('SELECT * FROM vocab_overrides ORDER BY updated_at DESC').toArray().map((v) => ({
      id: v.id,
      action: v.action,
      word: v.word,
      ipa: v.ipa,
      vietnamesePhonetic: v.vietnamese_phonetic,
      meaning: v.meaning,
      level: v.level,
      category: v.category,
      ageGroup: v.age_group,
      image: v.image,
      example: v.example,
      exampleVi: v.example_vi,
      difficulty: v.difficulty,
      updatedAt: v.updated_at,
      isCustom: true
    }));

    const chineseOverrides = sql.exec('SELECT * FROM chinese_overrides ORDER BY updated_at DESC').toArray().map((c) => ({
      id: c.id,
      action: c.action,
      hanzi: c.hanzi,
      traditional: c.traditional || c.hanzi,
      pinyin: c.pinyin,
      hanViet: c.han_viet,
      meaning: c.meaning,
      hsk: Number(c.hsk) || 1,
      hsk30Band: Number(c.hsk) || 1,
      category: c.category,
      strokes: Number(c.strokes) || 6,
      example: c.example_zh ? { zh: c.example_zh, pinyin: c.example_pinyin, vi: c.example_vi } : null,
      updatedAt: c.updated_at,
      isCustom: true
    }));

    const videoOverrides = sql.exec('SELECT * FROM video_overrides ORDER BY updated_at DESC').toArray().map((v) => ({
      id: v.id,
      action: v.action,
      title: v.title,
      youtubeId: v.youtube_id,
      lang: v.lang,
      category: v.category,
      level: v.level,
      duration: v.duration,
      channel: v.channel,
      summary: v.summary,
      practicePhrases: safeJsonParse(v.key_phrases_json, []),
      objectives: ['Bài giảng được biên tập trực tiếp bởi Quản trị viên Kids Academy'],
      keyPoints: [v.summary || 'Xem video kết hợp luyện phát âm bản ngữ.'],
      updatedAt: v.updated_at,
      isAdminVideo: true
    }));

    const lessons = sql.exec("SELECT * FROM lessons WHERE status = 'PUBLISHED' ORDER BY level ASC, unit_id ASC").toArray();
    const ageGroups = sql.exec('SELECT * FROM age_groups ORDER BY id ASC').toArray().map((ag) => ({
      id: ag.id,
      code: ag.code,
      label: ag.label,
      icon: ag.icon,
      focus: ag.focus,
      wordTarget: ag.word_target
    }));
    const aiAgents = sql.exec("SELECT * FROM ai_agents WHERE status = 'active'").toArray();

    // Global default level locks from primary learner / global row
    const globalLockRow = sql.exec("SELECT value_json FROM system_config WHERE key = 'global_level_locks'").toArray()[0];
    const levelOverrides = safeJsonParse(globalLockRow?.value_json, { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });

    // Strip sensitive admin-only configuration keys before public bootstrap broadcast
    const { defaultChildLockPin: _omitPin, aiCustomSystemPrompt: _omitPrompt, ...publicSystemConfig } = config;

    return {
      ok: true,
      revision,
      serverTime: new Date().toISOString(),
      systemConfig: publicSystemConfig,
      moduleControls,
      featureFlags,
      levelOverrides,
      vocabOverrides,
      chineseOverrides,
      videoOverrides,
      lessons,
      ageGroups,
      aiAgents
    };
  }

  // =========================================================================
  // TELEMETRY ERROR INGESTION (PUBLIC)
  // =========================================================================
  ingestClientError(payload = {}) {
    const sql = this.ctx.storage.sql;
    const code = String(payload.code || payload.error_code || 'CLIENT_RUNTIME_ERROR').slice(0, 64);
    const message = String(payload.message || 'Unknown error').slice(0, 400);
    const severity = String(payload.severity || 'P2_HIGH').slice(0, 24);
    const route = String(payload.file || payload.route || 'client').slice(0, 120);
    const now = new Date().toISOString();

    const existing = sql.exec(
      "SELECT * FROM telemetry_errors WHERE error_code = ? AND message = ? AND status = 'open' LIMIT 1",
      code,
      message
    ).toArray()[0];

    if (existing) {
      sql.exec(
        'UPDATE telemetry_errors SET occurrence_count = occurrence_count + 1, last_seen_at = ?, route = ? WHERE id = ?',
        now, route, existing.id
      );
      return { ok: true, id: existing.id, deduplicated: true };
    }

    const id = randomId('err');
    const proposal = /chunk|import/i.test(message)
      ? 'Kích hoạt tải lại bản build mới nhất (chunk mismatch sau deploy).'
      : /audio|speech|tts/i.test(message)
        ? 'Kiểm tra cấu hình giọng đọc trình duyệt và fallback Web Speech API.'
        : 'Kiểm tra ngăn xếp lỗi và xác nhận dữ liệu đầu vào tại phân hệ phát sinh.';

    sql.exec(
      `INSERT INTO telemetry_errors (id, error_code, severity, message, route, occurrence_count, status, proposal, last_seen_at)
       VALUES (?, ?, ?, ?, ?, 1, 'open', ?, ?)`,
      id, code, severity, message, route, proposal, now
    );
    // Keep telemetry table bounded to latest 500 entries
    sql.exec(`
      DELETE FROM telemetry_errors WHERE id NOT IN (
        SELECT id FROM telemetry_errors ORDER BY last_seen_at DESC LIMIT 500
      )
    `);
    return { ok: true, id };
  }

  // =========================================================================
  // ADMIN FULL SNAPSHOT & OPERATIONS
  // =========================================================================
  getAdminFullSnapshot() {
    const sql = this.ctx.storage.sql;
    const config = this.getGlobalSettings();
    const revRow = sql.exec("SELECT value_json FROM system_config WHERE key = '_revision'").toArray()[0];
    const globalLockRow = sql.exec("SELECT value_json FROM system_config WHERE key = 'global_level_locks'").toArray()[0];

    const users = sql.exec('SELECT * FROM users ORDER BY created_at DESC').toArray().map((u) => this._formatUserPublic(u, true));
    const modules = sql.exec('SELECT * FROM module_controls ORDER BY sort_order ASC').toArray().map((m) => ({
      moduleKey: m.module_key,
      label: m.label,
      group: m.group_name,
      enabled: Boolean(m.enabled),
      badge: m.badge,
      minRole: m.min_role,
      sortOrder: m.sort_order,
      updatedAt: m.updated_at
    }));
    const vocabOverrides = sql.exec('SELECT * FROM vocab_overrides ORDER BY updated_at DESC').toArray().map((v) => ({
      id: v.id,
      action: v.action,
      word: v.word,
      ipa: v.ipa,
      vietnamesePhonetic: v.vietnamese_phonetic,
      meaning: v.meaning,
      level: v.level,
      category: v.category,
      ageGroup: v.age_group,
      image: v.image,
      example: v.example,
      exampleVi: v.example_vi,
      difficulty: v.difficulty,
      updatedAt: v.updated_at,
      updatedBy: v.updated_by
    }));
    const chineseOverrides = sql.exec('SELECT * FROM chinese_overrides ORDER BY updated_at DESC').toArray().map((c) => ({
      id: c.id,
      action: c.action,
      hanzi: c.hanzi,
      traditional: c.traditional,
      pinyin: c.pinyin,
      hanViet: c.han_viet,
      meaning: c.meaning,
      hsk: c.hsk,
      category: c.category,
      strokes: c.strokes,
      exampleZh: c.example_zh,
      examplePinyin: c.example_pinyin,
      exampleVi: c.example_vi,
      updatedAt: c.updated_at,
      updatedBy: c.updated_by
    }));
    const videoOverrides = sql.exec('SELECT * FROM video_overrides ORDER BY updated_at DESC').toArray().map((v) => ({
      id: v.id,
      action: v.action,
      title: v.title,
      youtubeId: v.youtube_id,
      lang: v.lang,
      category: v.category,
      level: v.level,
      duration: v.duration,
      channel: v.channel,
      summary: v.summary,
      practicePhrases: safeJsonParse(v.key_phrases_json, []),
      updatedAt: v.updated_at,
      updatedBy: v.updated_by
    }));
    const lessons = sql.exec('SELECT * FROM lessons ORDER BY level ASC, unit_id ASC').toArray().map((l) => ({
      id: l.id,
      unitId: l.unit_id,
      level: l.level,
      title: l.title,
      ageGroup: l.age_group,
      wordCount: l.word_count,
      passingScore: l.passing_score,
      status: l.status,
      version: l.version,
      description: l.description,
      updatedAt: l.updated_at
    }));
    const homework = sql.exec('SELECT * FROM homework ORDER BY submitted_at DESC').toArray().map((h) => ({
      id: h.id,
      studentId: h.student_id,
      studentName: h.student_name,
      level: h.level,
      assignment: h.assignment,
      audioUrl: h.audio_url,
      score: h.score,
      feedback: h.feedback,
      status: h.status,
      submittedAt: h.submitted_at,
      gradedAt: h.graded_at
    }));
    const srs = sql.exec('SELECT * FROM srs_records ORDER BY updated_at DESC').toArray().map((s) => ({
      id: s.id,
      word: s.word,
      user: s.user_name,
      stage: s.stage,
      next_review: s.next_review,
      recall_rate: s.recall_rate,
      interval_days: s.interval_days,
      ease_factor: s.ease_factor,
      status: s.status
    }));
    const ageGroups = sql.exec('SELECT * FROM age_groups ORDER BY id ASC').toArray().map((a) => ({
      id: a.id,
      code: a.code,
      label: a.label,
      icon: a.icon,
      focus: a.focus,
      wordTarget: a.word_target
    }));
    const featureFlags = sql.exec('SELECT * FROM feature_flags ORDER BY id ASC').toArray().map((f) => ({
      id: f.id,
      key: f.flag_key,
      name: f.name,
      description: f.description,
      rollout: f.rollout,
      enabled: Boolean(f.enabled),
      updatedAt: f.updated_at
    }));
    const agents = sql.exec('SELECT * FROM ai_agents ORDER BY id ASC').toArray().map((a) => ({
      id: a.id,
      name: a.name,
      role: a.role,
      gender: a.gender,
      speed: a.speed,
      pitch: a.pitch,
      systemPrompt: a.system_prompt,
      status: a.status
    }));
    const releases = sql.exec('SELECT * FROM releases ORDER BY created_at DESC').toArray().map((r) => ({
      id: r.id,
      version: r.version,
      change_set: r.change_set,
      approved_by: r.approved_by,
      status: r.status,
      createdAt: r.created_at
    }));
    const trash = sql.exec('SELECT * FROM trash_items ORDER BY deleted_at DESC').toArray().map((t) => ({
      id: t.id,
      entityType: t.entity_type,
      entityId: t.entity_id,
      name: t.display_name,
      deletedBy: t.deleted_by,
      deletedAt: t.deleted_at
    }));
    const auditLogs = sql.exec('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 80').toArray().map((l) => ({
      id: l.id,
      action: l.action,
      entityType: l.entity_type,
      entityId: l.entity_id,
      summary: l.summary,
      actor: l.actor,
      createdAt: l.created_at
    }));
    const errors = sql.exec('SELECT * FROM telemetry_errors ORDER BY last_seen_at DESC LIMIT 60').toArray().map((e) => ({
      id: e.id,
      error_code: e.error_code,
      severity: e.severity,
      message: e.message,
      route: e.route,
      occurrence_count: e.occurrence_count,
      status: e.status,
      proposal: e.proposal,
      lastSeenAt: e.last_seen_at
    }));

    return {
      ok: true,
      revision: Number(revRow?.value_json) || 1,
      serverTime: new Date().toISOString(),
      storageEngine: 'Cloudflare Durable Object SQLite (Live Production)',
      systemConfig: config,
      globalLevelLocks: safeJsonParse(globalLockRow?.value_json, { L1: true, L2: true, L3: true, L4: true, L5: true, L6: true }),
      modules,
      users,
      vocabOverrides,
      chineseOverrides,
      videoOverrides,
      lessons,
      homework,
      srs,
      ageGroups,
      featureFlags,
      agents,
      releases,
      trash,
      auditLogs,
      errors
    };
  }

  updateGlobalConfig(updates = {}, actor = 'Admin') {
    const current = this.getGlobalSettings();
    const merged = { ...current };
    for (const k of Object.keys(DEFAULT_SYSTEM_CONFIG)) {
      if (Object.prototype.hasOwnProperty.call(updates, k)) {
        merged[k] = updates[k];
      }
    }
    const now = new Date().toISOString();
    this.ctx.storage.sql.exec(
      "INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES ('global_settings', ?, ?, ?)",
      JSON.stringify(merged),
      now,
      actor
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('CONFIG.UPDATE', 'SYSTEM_CONFIG', 'global_settings', `Cập nhật cấu hình hệ thống thật (Rev #${rev})`, actor);
    return { ok: true, revision: rev, systemConfig: merged };
  }

  updateModuleControl(moduleKey, updates = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const row = sql.exec('SELECT * FROM module_controls WHERE module_key = ?', moduleKey).toArray()[0];
    if (!row) return { ok: false, status: 404, error: 'Không tìm thấy phân hệ' };

    const enabled = updates.enabled !== undefined ? (updates.enabled ? 1 : 0) : row.enabled;
    const label = updates.label !== undefined ? String(updates.label).trim() : row.label;
    const badge = updates.badge !== undefined ? String(updates.badge).trim() : row.badge;
    const now = new Date().toISOString();

    sql.exec(
      'UPDATE module_controls SET enabled = ?, label = ?, badge = ?, updated_at = ? WHERE module_key = ?',
      enabled, label, badge, now, moduleKey
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit(
      enabled ? 'MODULE.ENABLE' : 'MODULE.DISABLE',
      'MODULE',
      moduleKey,
      `${enabled ? 'BẬT' : 'TẮT'} phân hệ "${label}" trên toàn hệ thống`,
      actor
    );
    return { ok: true, revision: rev };
  }

  // USERS CRUD
  async saveUser(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const isEdit = Boolean(payload.id && sql.exec('SELECT id FROM users WHERE id = ?', payload.id).toArray().length > 0);

    if (isEdit) {
      const existing = sql.exec('SELECT * FROM users WHERE id = ?', payload.id).one();
      const nextRole = String(payload.role || existing.role);
      const nextStatus = String(payload.status || existing.status || 'active');

      // Prevent demoting or suspending the last active Super Admin
      if (existing.role === 'admin' && existing.status === 'active' && (nextRole !== 'admin' || nextStatus !== 'active')) {
        const activeAdmins = sql.exec("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND status = 'active'").one().cnt;
        if (activeAdmins <= 1) {
          return { ok: false, status: 400, error: 'Không thể hạ quyền hoặc khóa tài khoản Super Admin cuối cùng!' };
        }
      }

      const passwordChanged = Boolean(payload.password && String(payload.password).trim().length >= 6);
      const newHash = passwordChanged
        ? await hashPasswordPBKDF2(String(payload.password).trim())
        : existing.password_hash;
      const nextTv = (passwordChanged || nextStatus !== existing.status || nextRole !== existing.role)
        ? (Number(existing.token_version) || 1) + 1
        : (Number(existing.token_version) || 1);

      const nextUsername = String(payload.username || existing.username).trim().toLowerCase();
      const nextEmail = String(payload.email || existing.email).trim().toLowerCase();
      const emailConflict = sql.exec('SELECT id FROM users WHERE LOWER(email) = ? AND id != ?', nextEmail, existing.id).toArray();
      if (emailConflict.length > 0) {
        return { ok: false, status: 409, error: 'Email đã được sử dụng bởi một tài khoản khác' };
      }

      try {
        sql.exec(
          `UPDATE users SET
             username = ?, display_name = ?, email = ?, password_hash = ?, role = ?,
             age = ?, age_group = ?, stars = ?, level = ?, streak = ?,
             parent_phone = ?, pin_code = ?, status = ?, token_version = ?, updated_at = ?
           WHERE id = ?`,
          nextUsername,
          String(payload.displayName || existing.display_name).trim(),
          nextEmail,
          newHash,
          nextRole,
          Number(payload.age ?? existing.age) || 6,
          String(payload.ageGroup || existing.age_group || '3-6'),
          Number(payload.stars ?? existing.stars) || 0,
          String(payload.level || existing.level || 'L1'),
          Number(payload.streak ?? existing.streak) || 0,
          String(payload.parentPhone ?? existing.parent_phone ?? ''),
          String(payload.pinCode || existing.pin_code || '1234'),
          nextStatus,
          nextTv,
          now,
          existing.id
        );
      } catch {
        return { ok: false, status: 409, error: 'Username đã tồn tại trên một tài khoản khác' };
      }

      this._recordAudit('USER.UPDATE', 'USER', existing.id, `Cập nhật tài khoản @${payload.username || existing.username} (${nextRole})`, actor);
      this._bumpRevision(actor);
      return { ok: true, user: this._formatUserPublic(sql.exec('SELECT * FROM users WHERE id = ?', existing.id).one(), true) };
    }

    const id = randomId('usr');
    const username = String(payload.username || `user_${Date.now()}`).trim().toLowerCase();
    const email = String(payload.email || `${username}@kidsenglish.edu.vn`).trim().toLowerCase();
    const emailConflict = sql.exec('SELECT id FROM users WHERE LOWER(email) = ?', email).toArray();
    if (emailConflict.length > 0) {
      return { ok: false, status: 409, error: 'Email đã tồn tại trong hệ thống' };
    }
    const initialPass = String(payload.password || crypto.randomUUID().slice(0, 12));
    const hash = await hashPasswordPBKDF2(initialPass);
    const defaultLocks = JSON.stringify({ L1: true, L2: true, L3: true, L4: true, L5: true, L6: true });

    try {
      sql.exec(
        `INSERT INTO users (id, username, display_name, email, password_hash, role, age, age_group, stars, level, streak, parent_phone, pin_code, status, unlocked_levels_json, last_active_at, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        id,
        username,
        String(payload.displayName || username).trim(),
        email,
        hash,
        String(payload.role || 'student'),
        Number(payload.age) || 6,
        String(payload.ageGroup || '3-6'),
        Number(payload.stars) || 120,
        String(payload.level || 'L1'),
        Number(payload.streak) || 0,
        String(payload.parentPhone || ''),
        String(payload.pinCode || '1234'),
        String(payload.status || 'active'),
        defaultLocks,
        now,
        now,
        now
      );
    } catch (err) {
      return { ok: false, status: 409, error: 'Username đã tồn tại trong hệ thống' };
    }

    this._recordAudit('USER.CREATE', 'USER', id, `Tạo mới tài khoản @${username} (${payload.role || 'student'})`, actor);
    this._bumpRevision(actor);
    return { ok: true, user: this._formatUserPublic(sql.exec('SELECT * FROM users WHERE id = ?', id).one(), true) };
  }

  updateLearnerLevels(learnerId, { unlockedLevels, overrideAutoProgression }, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const safeLocks = {
      L1: Boolean(unlockedLevels?.L1 ?? true),
      L2: Boolean(unlockedLevels?.L2 ?? false),
      L3: Boolean(unlockedLevels?.L3 ?? false),
      L4: Boolean(unlockedLevels?.L4 ?? false),
      L5: Boolean(unlockedLevels?.L5 ?? false),
      L6: Boolean(unlockedLevels?.L6 ?? false)
    };

    if (learnerId === 'global') {
      sql.exec(
        "INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES ('global_level_locks', ?, ?, ?)",
        JSON.stringify(safeLocks),
        now,
        actor
      );
      if (overrideAutoProgression !== undefined) {
        this.updateGlobalConfig({ overrideAutoProgression: Boolean(overrideAutoProgression) }, actor);
      }
      this._recordAudit('LEVELS.UPDATE_GLOBAL', 'LEVEL_LOCK', 'global', `Cập nhật khóa L1–L6 toàn hệ thống: ${JSON.stringify(safeLocks)}`, actor);
      const rev = this._bumpRevision(actor);
      return { ok: true, revision: rev, unlockedLevels: safeLocks };
    }

    const row = sql.exec('SELECT * FROM users WHERE id = ?', learnerId).toArray()[0];
    if (!row) return { ok: false, status: 404, error: 'Không tìm thấy học viên' };
    sql.exec('UPDATE users SET unlocked_levels_json = ?, updated_at = ? WHERE id = ?', JSON.stringify(safeLocks), now, learnerId);
    if (overrideAutoProgression !== undefined) {
      this.updateGlobalConfig({ overrideAutoProgression: Boolean(overrideAutoProgression) }, actor);
    }
    this._recordAudit('LEVELS.UPDATE', 'USER', learnerId, `Cập nhật khóa L1–L6 cho ${row.display_name}`, actor);
    const rev = this._bumpRevision(actor);
    return { ok: true, revision: rev, unlockedLevels: safeLocks };
  }

  // ENGLISH VOCAB LIVE OVERRIDES CRUD
  saveVocabOverride(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('vocab_live'));
    const action = payload.action === 'delete' ? 'delete' : 'upsert';
    const word = String(payload.word || '').trim();
    if (!word) return { ok: false, status: 400, error: 'Thiếu từ tiếng Anh' };

    sql.exec(
      `INSERT OR REPLACE INTO vocab_overrides
       (id, action, word, ipa, vietnamese_phonetic, meaning, level, category, age_group, image, example, example_vi, difficulty, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      action,
      word,
      String(payload.ipa || `/${word.toLowerCase()}/`),
      String(payload.vietnamesePhonetic || ''),
      String(payload.meaning || ''),
      String(payload.level || 'L1'),
      String(payload.category || 'Custom'),
      String(payload.ageGroup || '3-6'),
      String(payload.image || '🌟'),
      String(payload.example || ''),
      String(payload.exampleVi || payload.example_vi || ''),
      String(payload.difficulty || 'Medium'),
      now,
      actor
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit(action === 'delete' ? 'VOCAB.HIDE' : 'VOCAB.UPSERT', 'VOCABULARY', id, `${action === 'delete' ? 'Ẩn/Xóa' : 'Cập nhật live'} từ vựng Anh: "${word}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // CHINESE DICTIONARY LIVE OVERRIDES CRUD
  saveChineseOverride(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('zh_live'));
    const action = payload.action === 'delete' ? 'delete' : 'upsert';
    const hanzi = String(payload.hanzi || '').trim();
    if (!hanzi) return { ok: false, status: 400, error: 'Thiếu chữ Hán' };

    sql.exec(
      `INSERT OR REPLACE INTO chinese_overrides
       (id, action, hanzi, traditional, pinyin, han_viet, meaning, hsk, category, strokes, example_zh, example_pinyin, example_vi, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      action,
      hanzi,
      String(payload.traditional || hanzi),
      String(payload.pinyin || ''),
      String(payload.hanViet || ''),
      String(payload.meaning || ''),
      Math.min(6, Math.max(1, Number(payload.hsk) || 1)),
      String(payload.category || 'HSK Live'),
      Number(payload.strokes) || 6,
      String(payload.exampleZh || ''),
      String(payload.examplePinyin || ''),
      String(payload.exampleVi || ''),
      now,
      actor
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit(action === 'delete' ? 'CHINESE.HIDE' : 'CHINESE.UPSERT', 'CHINESE_DICT', id, `${action === 'delete' ? 'Ẩn/Xóa' : 'Cập nhật live'} từ Trung HSK: "${hanzi}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // VIDEO ACADEMY LIVE CMS CRUD
  saveVideoOverride(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('vid_live'));
    const action = payload.action === 'delete' ? 'delete' : 'upsert';
    const title = String(payload.title || '').trim();
    const ytId = String(payload.youtubeId || '').trim();
    if (action !== 'delete' && (!title || !ytId)) {
      return { ok: false, status: 400, error: 'Thiếu tiêu đề video hoặc YouTube ID' };
    }

    sql.exec(
      `INSERT OR REPLACE INTO video_overrides
       (id, action, title, youtube_id, lang, category, level, duration, channel, summary, key_phrases_json, updated_at, updated_by)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      action,
      title || id,
      ytId || 'none',
      payload.lang === 'zh' ? 'zh' : 'en',
      String(payload.category || 'Bài Giảng Admin'),
      String(payload.level || 'Cơ bản'),
      String(payload.duration || '10:00'),
      String(payload.channel || 'Kids Academy Official'),
      String(payload.summary || ''),
      JSON.stringify(Array.isArray(payload.practicePhrases) ? payload.practicePhrases : []),
      now,
      actor
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit(action === 'delete' ? 'VIDEO.HIDE' : 'VIDEO.UPSERT', 'VIDEO', id, `${action === 'delete' ? 'Ẩn/Xóa' : 'Xuất bản live'} video: "${title || id}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // LESSONS CRUD
  saveLesson(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('les'));
    sql.exec(
      `INSERT OR REPLACE INTO lessons (id, unit_id, level, title, age_group, word_count, passing_score, status, version, description, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      String(payload.unitId || 'U01'),
      String(payload.level || 'L1'),
      String(payload.title || 'Unit Mới'),
      String(payload.ageGroup || '3-6'),
      Number(payload.wordCount) || 10,
      Number(payload.passingScore) || 80,
      String(payload.status || 'PUBLISHED'),
      String(payload.version || 'v1.0'),
      String(payload.description || ''),
      now
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('LESSON.SAVE', 'LESSON', id, `Lưu giáo trình ${payload.unitId || ''}: "${payload.title || ''}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // HOMEWORK CRUD
  saveHomework(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('hw'));
    const status = String(payload.status || (Number(payload.score) > 0 ? 'graded' : 'pending'));
    sql.exec(
      `INSERT OR REPLACE INTO homework (id, student_id, student_name, level, assignment, audio_url, score, feedback, status, submitted_at, graded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      String(payload.studentId || ''),
      String(payload.studentName || 'Học viên'),
      String(payload.level || 'L1'),
      String(payload.assignment || ''),
      sanitizeHttpsMediaUrl(payload.audioUrl || ''),
      Number(payload.score) || 0,
      String(payload.feedback || ''),
      status,
      String(payload.submittedAt || now),
      status === 'graded' ? now : null
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('HOMEWORK.SAVE', 'HOMEWORK', id, `Lưu/Chấm bài tập cho ${payload.studentName || 'Học viên'} (${payload.score || 0}đ)`, actor);
    return { ok: true, id, revision: rev };
  }

  // SRS CRUD
  saveSrs(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('srs'));
    sql.exec(
      `INSERT OR REPLACE INTO srs_records (id, word, user_name, stage, next_review, recall_rate, interval_days, ease_factor, status, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id,
      String(payload.word || ''),
      String(payload.user || 'Học viên'),
      String(payload.stage || 'Stage 1 (1 ngày)'),
      String(payload.next_review || now.slice(0, 10)),
      Number(payload.recall_rate) || 90,
      Number(payload.interval_days) || 1,
      Number(payload.ease_factor) || 2.5,
      String(payload.status || 'Active'),
      now
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('SRS.SAVE', 'SRS', id, `Cập nhật mốc SRS từ "${payload.word || ''}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // AGE GROUPS CRUD
  saveAgeGroup(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const id = String(payload.id || randomId('ag'));
    sql.exec(
      'INSERT OR REPLACE INTO age_groups (id, code, label, icon, focus, word_target) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      String(payload.code || '6-10'),
      String(payload.label || 'Nhóm tuổi mới'),
      String(payload.icon || '🌟'),
      String(payload.focus || ''),
      Number(payload.wordTarget) || 200
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('AGE_GROUP.SAVE', 'AGE_GROUP', id, `Lưu nhóm độ tuổi ${payload.label || payload.code}`, actor);
    return { ok: true, id, revision: rev };
  }

  // FEATURE FLAGS CRUD
  saveFeatureFlag(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const candidateKey = payload.key ? String(payload.key).trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_') : null;
    const existing = payload.id
      ? sql.exec('SELECT * FROM feature_flags WHERE id = ?', String(payload.id)).toArray()[0]
      : (candidateKey ? sql.exec('SELECT * FROM feature_flags WHERE flag_key = ?', candidateKey).toArray()[0] : null);
    const id = String(existing?.id || payload.id || randomId('ff'));
    const rawKey = candidateKey || existing?.flag_key || `FLAG_${Date.now()}`;
    const flagKey = String(rawKey).trim().toUpperCase().replace(/[^A-Z0-9_]/g, '_');
    const nextEnabled = payload.enabled === undefined ? (existing ? existing.enabled : 1) : (payload.enabled === false ? 0 : 1);
    const nextRollout = Math.min(100, Math.max(0, Number(payload.rollout ?? existing?.rollout ?? 100)));
    sql.exec(
      'INSERT OR REPLACE INTO feature_flags (id, flag_key, name, description, rollout, enabled, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id,
      flagKey,
      String(payload.name ?? existing?.name ?? flagKey),
      String(payload.description ?? existing?.description ?? ''),
      nextRollout,
      nextEnabled,
      now
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('FLAG.SAVE', 'FEATURE_FLAG', flagKey, `Cập nhật Feature Flag ${flagKey} (${nextEnabled ? 'ON' : 'OFF'} • ${nextRollout}%)`, actor);
    return { ok: true, id, revision: rev };
  }

  // AI AGENTS CRUD
  saveAiAgent(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const id = String(payload.id || randomId('agent'));
    sql.exec(
      'INSERT OR REPLACE INTO ai_agents (id, name, role, gender, speed, pitch, system_prompt, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      id,
      String(payload.name || 'AI Agent'),
      String(payload.role || 'Gia sư song ngữ'),
      String(payload.gender || 'Female'),
      Number(payload.speed) || 0.9,
      Number(payload.pitch) || 1.0,
      String(payload.systemPrompt || ''),
      String(payload.status || 'active')
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('AGENT.SAVE', 'AI_AGENT', id, `Cập nhật AI Agent "${payload.name || id}"`, actor);
    return { ok: true, id, revision: rev };
  }

  // RELEASES & LIVE ROLLBACK
  saveRelease(payload = {}, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const now = new Date().toISOString();
    const id = String(payload.id || randomId('rel'));
    const config = this.getGlobalSettings();
    const modules = sql.exec('SELECT * FROM module_controls').toArray();
    const snapshot = JSON.stringify({ config, modules });

    const nextStatus = String(payload.status || 'ACTIVE');
    if (nextStatus === 'ACTIVE') {
      sql.exec("UPDATE releases SET status = 'ARCHIVED' WHERE status = 'ACTIVE'");
    }

    sql.exec(
      'INSERT OR REPLACE INTO releases (id, version, change_set, approved_by, status, config_snapshot_json, created_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      id,
      String(payload.version || `V9.${Date.now().toString().slice(-3)}`),
      String(payload.change_set || 'Snapshot cấu hình production'),
      String(payload.approved_by || actor),
      nextStatus,
      snapshot,
      now
    );
    const rev = this._bumpRevision(actor);
    this._recordAudit('RELEASE.CREATE', 'RELEASE', id, `Tạo bản phát hành & snapshot ${payload.version || id}`, actor);
    return { ok: true, id, revision: rev };
  }

  rollbackRelease(releaseId, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const row = sql.exec('SELECT * FROM releases WHERE id = ?', releaseId).toArray()[0];
    if (!row) return { ok: false, status: 404, error: 'Không tìm thấy bản release' };

    const snapshot = safeJsonParse(row.config_snapshot_json, null);
    const now = new Date().toISOString();
    if (snapshot?.config) {
      sql.exec(
        "INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES ('global_settings', ?, ?, ?)",
        JSON.stringify({ ...DEFAULT_SYSTEM_CONFIG, ...snapshot.config }),
        now,
        actor
      );
    }
    if (Array.isArray(snapshot?.modules)) {
      for (const m of snapshot.modules) {
        sql.exec(
          'UPDATE module_controls SET enabled = ?, label = ?, badge = ?, updated_at = ? WHERE module_key = ?',
          m.enabled ? 1 : 0, m.label, m.badge || '', now, m.module_key
        );
      }
    }
    sql.exec("UPDATE releases SET status = 'ARCHIVED' WHERE status = 'ACTIVE'");
    sql.exec("UPDATE releases SET status = 'ACTIVE' WHERE id = ?", releaseId);

    const rev = this._bumpRevision(actor);
    this._recordAudit('RELEASE.ROLLBACK', 'RELEASE', releaseId, `Khôi phục cấu hình production về bản ${row.version}`, actor);
    return { ok: true, version: row.version, revision: rev };
  }

  // GENERIC SOFT-DELETE TO TRASH + FULL RESTORE
  softDeleteEntity(entityType, entityId, actor = 'Admin') {
    const tableMap = {
      USER: { table: 'users', labelCol: 'display_name' },
      VOCAB: { table: 'vocab_overrides', labelCol: 'word' },
      CHINESE: { table: 'chinese_overrides', labelCol: 'hanzi' },
      VIDEO: { table: 'video_overrides', labelCol: 'title' },
      LESSON: { table: 'lessons', labelCol: 'title' },
      HOMEWORK: { table: 'homework', labelCol: 'assignment' },
      SRS: { table: 'srs_records', labelCol: 'word' },
      AGE_GROUP: { table: 'age_groups', labelCol: 'label' },
      FEATURE_FLAG: { table: 'feature_flags', labelCol: 'name' },
      AI_AGENT: { table: 'ai_agents', labelCol: 'name' },
      RELEASE: { table: 'releases', labelCol: 'version' }
    };

    const meta = tableMap[entityType];
    if (!meta) return { ok: false, status: 400, error: 'Loại dữ liệu không hợp lệ' };

    const sql = this.ctx.storage.sql;
    const row = sql.exec(`SELECT * FROM ${meta.table} WHERE id = ?`, entityId).toArray()[0];
    if (!row) return { ok: false, status: 404, error: 'Bản ghi không tồn tại' };

    // Prevent deleting the last active admin (allow deleting suspended admins)
    if (entityType === 'USER' && row.role === 'admin' && row.status === 'active') {
      const adminCnt = sql.exec("SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin' AND status = 'active'").one().cnt;
      if (adminCnt <= 1) {
        return { ok: false, status: 400, error: 'Không thể xóa tài khoản Super Admin cuối cùng!' };
      }
    }

    const trashId = randomId('trash');
    const displayName = String(row[meta.labelCol] || entityId);
    sql.exec(
      'INSERT INTO trash_items (id, entity_type, entity_id, display_name, payload_json, deleted_by, deleted_at) VALUES (?, ?, ?, ?, ?, ?, ?)',
      trashId, entityType, entityId, displayName, JSON.stringify(row), actor, new Date().toISOString()
    );
    sql.exec(`DELETE FROM ${meta.table} WHERE id = ?`, entityId);

    const rev = this._bumpRevision(actor);
    this._recordAudit(`${entityType}.DELETE`, entityType, entityId, `Chuyển "${displayName}" vào Thùng Rác`, actor);
    return { ok: true, trashId, revision: rev };
  }

  restoreTrashItem(trashId, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    const item = sql.exec('SELECT * FROM trash_items WHERE id = ?', trashId).toArray()[0];
    if (!item) return { ok: false, status: 404, error: 'Không tìm thấy mục trong thùng rác' };

    const tableByType = {
      USER: 'users',
      VOCAB: 'vocab_overrides',
      CHINESE: 'chinese_overrides',
      VIDEO: 'video_overrides',
      LESSON: 'lessons',
      HOMEWORK: 'homework',
      SRS: 'srs_records',
      AGE_GROUP: 'age_groups',
      FEATURE_FLAG: 'feature_flags',
      AI_AGENT: 'ai_agents',
      RELEASE: 'releases'
    };
    const table = tableByType[item.entity_type];
    const row = safeJsonParse(item.payload_json, null);
    if (!table || !row || typeof row !== 'object') {
      return { ok: false, status: 400, error: 'Dữ liệu khôi phục bị hỏng' };
    }

    if (item.entity_type === 'USER') {
      if (row.username) {
        const conflict = sql.exec('SELECT id FROM users WHERE LOWER(username) = LOWER(?) AND id != ?', String(row.username), String(row.id || '')).toArray();
        if (conflict.length > 0) {
          return { ok: false, status: 409, error: `Không thể khôi phục tài khoản @${row.username} vì username này đang được tài khoản khác sử dụng.` };
        }
      }
      if (row.email) {
        const emailConflict = sql.exec('SELECT id FROM users WHERE LOWER(email) = LOWER(?) AND id != ?', String(row.email), String(row.id || '')).toArray();
        if (emailConflict.length > 0) {
          return { ok: false, status: 409, error: `Không thể khôi phục tài khoản vì email ${row.email} đang được tài khoản khác sử dụng.` };
        }
      }
    }

    const cols = Object.keys(row).filter((c) => /^[a-z0-9_]+$/i.test(c));
    const placeholders = cols.map(() => '?').join(', ');
    const values = cols.map((c) => row[c]);

    sql.exec(`INSERT OR REPLACE INTO ${table} (${cols.join(', ')}) VALUES (${placeholders})`, ...values);
    sql.exec('DELETE FROM trash_items WHERE id = ?', trashId);

    const rev = this._bumpRevision(actor);
    this._recordAudit(`${item.entity_type}.RESTORE`, item.entity_type, item.entity_id, `Khôi phục "${item.display_name}" từ Thùng Rác`, actor);
    return { ok: true, revision: rev };
  }

  purgeTrashItem(trashId, actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    if (trashId === 'ALL') {
      sql.exec('DELETE FROM trash_items');
      this._recordAudit('TRASH.PURGE_ALL', 'TRASH', 'ALL', 'Dọn sạch toàn bộ Thùng Rác hệ thống', actor);
      return { ok: true };
    }
    sql.exec('DELETE FROM trash_items WHERE id = ?', trashId);
    this._recordAudit('TRASH.PURGE', 'TRASH', trashId, `Xóa vĩnh viễn mục thùng rác ${trashId}`, actor);
    return { ok: true };
  }

  updateErrorStatus(errorId, status = 'resolved', actor = 'Admin') {
    const sql = this.ctx.storage.sql;
    if (errorId === 'CLEAR_RESOLVED') {
      sql.exec("DELETE FROM telemetry_errors WHERE status = 'resolved'");
      this._recordAudit('ERROR.CLEAR', 'TELEMETRY', 'CLEAR_RESOLVED', 'Dọn sạch danh sách lỗi đã xử lý', actor);
      return { ok: true };
    }
    sql.exec('UPDATE telemetry_errors SET status = ? WHERE id = ?', String(status), errorId);
    this._recordAudit('ERROR.STATUS', 'TELEMETRY', errorId, `Chuyển trạng thái lỗi ${errorId} → ${status}`, actor);
    return { ok: true };
  }

  // FULL BACKUP & RESTORE
  exportBackup() {
    const snap = this.getAdminFullSnapshot();
    return {
      schemaVersion: 'kids-academy-v9-sqlite',
      exportedAt: new Date().toISOString(),
      data: {
        systemConfig: snap.systemConfig,
        globalLevelLocks: snap.globalLevelLocks,
        modules: snap.modules,
        vocabOverrides: snap.vocabOverrides,
        chineseOverrides: snap.chineseOverrides,
        videoOverrides: snap.videoOverrides,
        lessons: snap.lessons,
        homework: snap.homework,
        srs: snap.srs,
        ageGroups: snap.ageGroups,
        featureFlags: snap.featureFlags,
        agents: snap.agents
      }
    };
  }

  restoreBackup(backupPayload = {}, actor = 'Admin') {
    const data = backupPayload.data || backupPayload;
    if (!data || typeof data !== 'object') {
      return { ok: false, status: 400, error: 'Tệp sao lưu JSON không hợp lệ' };
    }

    if (data.systemConfig) this.updateGlobalConfig(data.systemConfig, actor);
    if (data.globalLevelLocks) this.updateLearnerLevels('global', { unlockedLevels: data.globalLevelLocks }, actor);
    if (Array.isArray(data.modules)) {
      for (const m of data.modules) {
        if (m.moduleKey) this.updateModuleControl(m.moduleKey, m, actor);
      }
    }
    if (Array.isArray(data.vocabOverrides)) {
      for (const v of data.vocabOverrides) this.saveVocabOverride(v, actor);
    }
    if (Array.isArray(data.chineseOverrides)) {
      for (const c of data.chineseOverrides) this.saveChineseOverride(c, actor);
    }
    if (Array.isArray(data.videoOverrides)) {
      for (const v of data.videoOverrides) this.saveVideoOverride(v, actor);
    }
    if (Array.isArray(data.lessons)) {
      for (const l of data.lessons) this.saveLesson(l, actor);
    }
    if (Array.isArray(data.homework)) {
      for (const h of data.homework) this.saveHomework(h, actor);
    }
    if (Array.isArray(data.srs)) {
      for (const s of data.srs) this.saveSrs(s, actor);
    }
    if (Array.isArray(data.ageGroups)) {
      for (const ag of data.ageGroups) this.saveAgeGroup(ag, actor);
    }
    if (Array.isArray(data.featureFlags)) {
      for (const ff of data.featureFlags) this.saveFeatureFlag(ff, actor);
    }
    if (Array.isArray(data.agents)) {
      for (const a of data.agents) this.saveAiAgent(a, actor);
    }

    const rev = this._bumpRevision(actor);
    this._recordAudit('SYSTEM.RESTORE', 'BACKUP', 'full_restore', `Phục hồi dữ liệu production từ bản sao lưu JSON (Rev #${rev})`, actor);
    return { ok: true, revision: rev };
  }

  // ==================== DAILY PLANNER & iPHONE PUSH ENGINE (V12.0) ====================

  _formatPlannerRow(row) {
    let days = ['daily'];
    let completedDates = [];
    try {
      days = JSON.parse(row.days_json || '["daily"]');
    } catch {}
    try {
      completedDates = JSON.parse(row.completed_dates_json || '[]');
    } catch {}
    return {
      id: row.id,
      ownerId: row.owner_id || 'global',
      startTime: row.start_time || '07:00',
      endTime: row.end_time || '',
      category: row.category || 'work',
      title: row.title || '',
      detail: row.detail || '',
      priority: row.priority || 'medium',
      days: Array.isArray(days) ? days : ['daily'],
      bellTone: row.bell_tone || 'music_box',
      remindBefore: Number(row.remind_before) || 0,
      calories: Number(row.calories) || 0,
      waterMl: Number(row.water_ml) || 0,
      enabled: Boolean(row.enabled),
      completedDates: Array.isArray(completedDates) ? completedDates : [],
      updatedAt: row.updated_at
    };
  }

  getDailyPlan(ownerId = 'global') {
    const sql = this.ctx.storage.sql;
    const key = String(ownerId || 'global');
    const rows = sql
      .exec('SELECT * FROM daily_planner_items WHERE owner_id = ? ORDER BY start_time ASC, id ASC', key)
      .toArray();
    return {
      ok: true,
      ownerId: key,
      items: rows.map((r) => this._formatPlannerRow(r))
    };
  }

  saveDailyPlanItem(ownerId = 'global', item = {}) {
    const sql = this.ctx.storage.sql;
    const key = String(ownerId || 'global');
    const now = new Date().toISOString();
    const id = String(item.id || `plan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const startTime = String(item.startTime || item.start_time || '07:00').slice(0, 5);
    const endTime = String(item.endTime || item.end_time || '').slice(0, 5);
    const category = ['work', 'study', 'meal', 'health', 'personal'].includes(item.category)
      ? item.category
      : 'work';
    const title = String(item.title || 'Mục kế hoạch mới').trim().slice(0, 160);
    const detail = String(item.detail || '').trim().slice(0, 600);
    const priority = ['high', 'medium', 'low'].includes(item.priority) ? item.priority : 'medium';
    const daysJson = JSON.stringify(Array.isArray(item.days) && item.days.length ? item.days : ['daily']);
    const bellTone = String(item.bellTone || item.bell_tone || 'music_box');
    const remindBefore = Math.max(0, Math.min(60, Number(item.remindBefore ?? item.remind_before ?? 5) || 0));
    const calories = Math.max(0, Number(item.calories) || 0);
    const waterMl = Math.max(0, Number(item.waterMl ?? item.water_ml) || 0);
    const enabled = item.enabled === false ? 0 : 1;

    // Scoped lookup per (owner_id, id) — prevents multi-user default schedule ID collisions
    const existing = sql.exec('SELECT owner_id, completed_dates_json FROM daily_planner_items WHERE id = ? AND owner_id = ?', id, key).toArray()[0];
    const completedDatesJson = Array.isArray(item.completedDates)
      ? JSON.stringify(item.completedDates.slice(-60))
      : existing?.completed_dates_json || '[]';

    sql.exec(
      `INSERT OR REPLACE INTO daily_planner_items
        (id, owner_id, start_time, end_time, category, title, detail, priority, days_json, bell_tone, remind_before, calories, water_ml, enabled, completed_dates_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      id, key, startTime, endTime, category, title, detail, priority, daysJson, bellTone, remindBefore, calories, waterMl, enabled, completedDatesJson, now
    );

    const saved = sql.exec('SELECT * FROM daily_planner_items WHERE id = ? AND owner_id = ?', id, key).one();
    return { ok: true, item: this._formatPlannerRow(saved) };
  }

  batchSaveDailyPlan(ownerId = 'global', items = [], mode = 'merge') {
    const sql = this.ctx.storage.sql;
    const key = String(ownerId || 'global');
    if (mode === 'replace') {
      sql.exec('DELETE FROM daily_planner_items WHERE owner_id = ?', key);
    }
    const savedItems = [];
    for (const raw of (Array.isArray(items) ? items : []).slice(0, 120)) {
      if (!raw || !String(raw.title || '').trim()) continue;
      const res = this.saveDailyPlanItem(key, raw);
      if (res?.item) savedItems.push(res.item);
    }
    return {
      ok: true,
      mode,
      importedCount: savedItems.length,
      ...this.getDailyPlan(key)
    };
  }

  toggleDailyPlanComplete(ownerId = 'global', itemId, dateStr) {
    const sql = this.ctx.storage.sql;
    const key = String(ownerId || 'global');
    const row = sql
      .exec('SELECT * FROM daily_planner_items WHERE id = ? AND owner_id = ?', String(itemId), key)
      .toArray()[0];
    if (!row) return { ok: false, error: 'Không tìm thấy mục kế hoạch' };

    const targetDate = String(dateStr || new Date().toISOString().slice(0, 10)).slice(0, 10);
    let dates = [];
    try {
      dates = JSON.parse(row.completed_dates_json || '[]');
    } catch {}
    const set = new Set(Array.isArray(dates) ? dates : []);
    let completed = false;
    if (set.has(targetDate)) {
      set.delete(targetDate);
      completed = false;
    } else {
      set.add(targetDate);
      completed = true;
    }
    const nextJson = JSON.stringify(Array.from(set).slice(-60));
    sql.exec(
      'UPDATE daily_planner_items SET completed_dates_json = ?, updated_at = ? WHERE id = ? AND owner_id = ?',
      nextJson,
      new Date().toISOString(),
      row.id,
      key
    );
    const updated = sql.exec('SELECT * FROM daily_planner_items WHERE id = ? AND owner_id = ?', row.id, key).one();
    return { ok: true, completed, item: this._formatPlannerRow(updated) };
  }

  deleteDailyPlanItem(ownerId = 'global', itemId) {
    const sql = this.ctx.storage.sql;
    const key = String(ownerId || 'global');
    sql.exec('DELETE FROM daily_planner_items WHERE id = ? AND owner_id = ?', String(itemId), key);
    return { ok: true, deletedId: itemId };
  }

  async getOrCreateVapidKeys() {
    const sql = this.ctx.storage.sql;
    const rows = sql.exec("SELECT value_json FROM system_config WHERE key = '_vapid_keys'").toArray();
    if (rows.length > 0) {
      try {
        const parsed = JSON.parse(rows[0].value_json);
        if (parsed?.publicKey && parsed?.privateJwk) return parsed;
      } catch {}
    }
    const keys = await generateVapidKeys();
    sql.exec(
      'INSERT OR REPLACE INTO system_config (key, value_json, updated_at, updated_by) VALUES (?, ?, ?, ?)',
      '_vapid_keys',
      JSON.stringify(keys),
      new Date().toISOString(),
      'system'
    );
    return keys;
  }

  async _ensurePushAlarmScheduled(earliestMs = null) {
    const sql = this.ctx.storage.sql;
    const realCount = this.getRealWebPushCount();
    const delayedRow = sql.exec('SELECT MIN(fire_at_ms) AS next_ms FROM delayed_push_queue').toArray()[0];
    const nextDelayed = delayedRow?.next_ms ? Number(delayedRow.next_ms) : null;

    if (realCount === 0 && !nextDelayed) return;

    const now = Date.now();
    const nextMinuteBoundary = Math.floor(now / 60000) * 60000 + 60000;
    let targetMs = realCount > 0 ? nextMinuteBoundary : nextDelayed;
    if (nextDelayed && nextDelayed < targetMs) targetMs = Math.max(now + 1000, nextDelayed);
    if (earliestMs && earliestMs < targetMs) targetMs = Math.max(now + 1000, earliestMs);

    const existingAlarm = await this.ctx.storage.getAlarm();
    if (!existingAlarm || targetMs < existingAlarm || existingAlarm < now) {
      await this.ctx.storage.setAlarm(targetMs);
    }
  }

  async savePushSubscription(ownerId = 'global', sub = {}) {
    const sql = this.ctx.storage.sql;
    const endpoint = String(sub?.endpoint || '').trim();
    if (!endpoint) return { ok: false, status: 400, error: 'Missing push endpoint' };

    const isHttps = endpoint.startsWith('https://');
    if (isHttps && !isAllowedPushEndpoint(endpoint)) {
      return { ok: false, status: 400, error: 'Push endpoint không thuộc nhà cung cấp Web Push được phép (APNs/FCM/Mozilla/WNS).' };
    }

    const hasRealKeys = Boolean(sub?.keys?.p256dh && sub?.keys?.auth);
    const id = `push_${endpoint.slice(-24).replace(/[^a-zA-Z0-9]/g, '')}_${Date.now()}`;
    const existing = sql.exec('SELECT id, owner_id FROM push_subscriptions WHERE endpoint = ?', endpoint).toArray()[0];
    const now = new Date().toISOString();
    const tzOffsetMin = Number.isFinite(Number(sub?.tzOffsetMin)) ? Math.max(-840, Math.min(840, Number(sub.tzOffsetMin))) : -420;
    sql.exec(
      `INSERT OR REPLACE INTO push_subscriptions (id, owner_id, endpoint, keys_json, device_label, tz_offset_min, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      existing?.id || id,
      String(ownerId || 'global'),
      endpoint,
      JSON.stringify(hasRealKeys ? { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) } : {}),
      String(sub?.deviceLabel || 'iPhone / Web PWA').slice(0, 80),
      tzOffsetMin,
      now
    );
    const ownerKey = String(ownerId || 'global');
    const ownerTotal = sql.exec('SELECT COUNT(*) AS cnt FROM push_subscriptions WHERE owner_id = ?', ownerKey).one().cnt;
    const ownerRealCount = this.getRealWebPushCount(ownerKey);
    if (this.getRealWebPushCount() > 0) {
      await this._ensurePushAlarmScheduled();
    }
    return {
      ok: true,
      isRealWebPush: isHttps && hasRealKeys,
      subscriptionsCount: ownerTotal,
      realWebPushCount: ownerRealCount
    };
  }

  getPushSubscriptionsCount() {
    const sql = this.ctx.storage.sql;
    return sql.exec('SELECT COUNT(*) AS cnt FROM push_subscriptions').one().cnt;
  }

  getRealWebPushCount(ownerId = null) {
    const sql = this.ctx.storage.sql;
    if (ownerId) {
      return sql.exec(
        "SELECT COUNT(*) AS cnt FROM push_subscriptions WHERE owner_id = ? AND endpoint LIKE 'https://%' AND keys_json LIKE '%\"p256dh\"%' AND keys_json LIKE '%\"auth\"%'",
        String(ownerId)
      ).one().cnt;
    }
    return sql.exec(
      "SELECT COUNT(*) AS cnt FROM push_subscriptions WHERE endpoint LIKE 'https://%' AND keys_json LIKE '%\"p256dh\"%' AND keys_json LIKE '%\"auth\"%'"
    ).one().cnt;
  }

  async _sendToOwnerRealSubscriptions(ownerId, payloadObj) {
    const sql = this.ctx.storage.sql;
    const vapidKeys = await this.getOrCreateVapidKeys();
    // Strictly isolate delivery to ownerId — NEVER broadcast to other users
    const rows = sql
      .exec(
        "SELECT * FROM push_subscriptions WHERE owner_id = ? AND endpoint LIKE 'https://%' AND keys_json LIKE '%\"p256dh\"%' AND keys_json LIKE '%\"auth\"%'",
        String(ownerId)
      )
      .toArray();
    const results = [];
    for (const row of rows) {
      let keys = {};
      try {
        keys = JSON.parse(row.keys_json || '{}');
      } catch {}
      try {
        const res = await sendWebPushNotification({ endpoint: row.endpoint, keys }, payloadObj, vapidKeys);
        if (res.expired) {
          sql.exec('DELETE FROM push_subscriptions WHERE id = ?', row.id);
        }
        results.push({ id: row.id, device: row.device_label, ...res });
      } catch (err) {
        results.push({ id: row.id, device: row.device_label, ok: false, error: err?.message || 'Push send error' });
      }
    }
    return results;
  }

  async scheduleTestBackgroundPush(ownerId, delaySec = 0) {
    const sql = this.ctx.storage.sql;
    const ownerKey = String(ownerId || '');
    if (!ownerKey) {
      return { ok: false, status: 401, error: 'Yêu cầu đăng nhập để thử gửi Push Notification' };
    }
    const realCount = this.getRealWebPushCount(ownerKey);
    if (realCount === 0) {
      return {
        ok: false,
        realWebPushCount: 0,
        error: 'Tài khoản này chưa có thiết bị iPhone/Web nào đăng ký Push thật. Hãy bấm "Bật Thông Báo Chuẩn App" trước!'
      };
    }

    const payload = {
      title: '🔔 Chuông Nhắc Chạy Ngầm iPhone Hoạt Động 100%!',
      body: 'Ngay cả khi bạn đã vuốt tắt app Kids Academy, Cloudflare Edge vẫn tự động gửi thông báo việc làm, học tập & ăn uống đúng từng phút ✨',
      url: '/#/ke-hoach-ngay',
      tag: `kids-test-push-${Date.now()}`
    };

    const sec = Math.max(0, Math.min(60, Number(delaySec) || 0));
    if (sec === 0) {
      const results = await this._sendToOwnerRealSubscriptions(ownerKey, payload);
      const sentOk = results.filter((r) => r.ok).length;
      return { ok: sentOk > 0, sentOk, totalDevices: results.length, results };
    }

    const fireAtMs = Date.now() + sec * 1000;
    sql.exec(
      'INSERT INTO delayed_push_queue (id, owner_id, fire_at_ms, payload_json) VALUES (?, ?, ?, ?)',
      `delay_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      ownerKey,
      fireAtMs,
      JSON.stringify(payload)
    );
    await this._ensurePushAlarmScheduled(fireAtMs);
    return {
      ok: true,
      scheduledInSec: sec,
      realWebPushCount: realCount
    };
  }

  /**
   * Cloudflare Durable Object 24/7 Background Alarm (V20.0 Resilient)!
   * Fault-isolated per subscription, midnight wrap-safe, and guaranteed to reschedule in finally.
   */
  async alarm() {
    const sql = this.ctx.storage.sql;
    const nowMs = Date.now();

    try {
      // 1. Fire any due delayed test pushes first
      const dueDelayed = sql.exec('SELECT * FROM delayed_push_queue WHERE fire_at_ms <= ?', nowMs + 1500).toArray();
      for (const d of dueDelayed) {
        sql.exec('DELETE FROM delayed_push_queue WHERE id = ?', d.id);
        try {
          const payload = JSON.parse(d.payload_json || '{}');
          await this._sendToOwnerRealSubscriptions(d.owner_id, payload);
        } catch {}
      }

      // 2. Check all valid HTTPS push subscriptions (with real p256dh + auth keys) against their Daily Planner schedules
      const subs = sql
        .exec("SELECT * FROM push_subscriptions WHERE endpoint LIKE 'https://%' AND keys_json LIKE '%\"p256dh\"%' AND keys_json LIKE '%\"auth\"%'")
        .toArray();

      if (subs.length > 0) {
        const vapidKeys = await this.getOrCreateVapidKeys();
        const dayCodes = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const catEmoji = { work: '💼', study: '📚', meal: '🍱', health: '💪', personal: '🌸' };

        for (const sub of subs) {
          try {
            const tzOffsetMin = Number.isFinite(Number(sub.tz_offset_min)) ? Number(sub.tz_offset_min) : -420;
            const localDate = new Date(nowMs - tzOffsetMin * 60000);
            const yyyy = localDate.getUTCFullYear();
            const mm = String(localDate.getUTCMonth() + 1).padStart(2, '0');
            const dd = String(localDate.getUTCDate()).padStart(2, '0');
            const localDateStr = `${yyyy}-${mm}-${dd}`;
            const localDayCode = dayCodes[localDate.getUTCDay()];
            const localMin = localDate.getUTCHours() * 60 + localDate.getUTCMinutes();

            const planRows = sql
              .exec('SELECT * FROM daily_planner_items WHERE owner_id = ? AND enabled = 1', sub.owner_id)
              .toArray();

            let keys = {};
            try {
              keys = JSON.parse(sub.keys_json || '{}');
            } catch {}

            for (const row of planRows) {
              const item = this._formatPlannerRow(row);
              const [sh, sm] = String(item.startTime || '').split(':').map((n) => parseInt(n, 10));
              if (Number.isNaN(sh) || Number.isNaN(sm)) continue;
              const targetMin = sh * 60 + sm;

              const matched = evaluateReminderWindow(localMin, targetMin, item.remindBefore);
              if (!matched) continue;

              const { triggerKind, advanceMin } = matched;
              // Shift effective occurrence date/day when reminder wraps across midnight
              let occurrenceDate = localDate;
              if (advanceMin > 0 && targetMin < advanceMin && localMin > targetMin) {
                occurrenceDate = new Date(localDate.getTime() + 86400000);
              } else if (advanceMin === 0 && localMin < targetMin && (targetMin - localMin) > 720) {
                occurrenceDate = new Date(localDate.getTime() - 86400000);
              }
              const occDateStr = `${occurrenceDate.getUTCFullYear()}-${String(occurrenceDate.getUTCMonth() + 1).padStart(2, '0')}-${String(occurrenceDate.getUTCDate()).padStart(2, '0')}`;
              const occDayCode = dayCodes[occurrenceDate.getUTCDay()];

              if (item.completedDates.includes(occDateStr)) continue;
              if (!item.days.includes('daily') && !item.days.includes(occDayCode)) continue;

              const sentKey = `${sub.id}:${occDateStr}:${item.id}:${triggerKind}`;
              const already = sql.exec('SELECT sent_key FROM push_sent_log WHERE sent_key = ?', sentKey).toArray();
              if (already.length > 0) continue;

              sql.exec(
                'INSERT OR IGNORE INTO push_sent_log (sent_key, sent_at) VALUES (?, ?)',
                sentKey,
                new Date(nowMs).toISOString()
              );

              const emoji = catEmoji[item.category] || '🔔';
              const title =
                advanceMin > 0
                  ? `⏰ Còn ${advanceMin}p nữa: ${emoji} ${item.title}`
                  : `🔔 ĐẾN GIỜ (${item.startTime}): ${emoji} ${item.title}`;

              const bodyParts = [];
              if (item.detail) bodyParts.push(item.detail);
              const meta = [];
              if (item.calories > 0) meta.push(`🔥 ${item.calories} kcal`);
              if (item.waterMl > 0) meta.push(`💧 ${item.waterMl}ml nước`);
              if (meta.length) bodyParts.push(meta.join(' • '));

              const res = await sendWebPushNotification(
                { endpoint: sub.endpoint, keys },
                {
                  title,
                  body: bodyParts.join('\n') || 'Mở Kids Academy để xem chi tiết & đánh dấu hoàn thành (+10 ⭐)!',
                  itemId: item.id,
                  url: '/#/ke-hoach-ngay',
                  tag: `planner-${item.id}-${triggerKind}`
                },
                vapidKeys
              );

              if (res.expired) {
                sql.exec('DELETE FROM push_subscriptions WHERE id = ?', sub.id);
                break;
              }
            }
          } catch (subErr) {
            console.warn('Isolated push subscription alarm error:', sub?.id, subErr?.message);
          }
        }
      }

      // 3. Prune old sent logs (> 48h) so SQLite stays tiny
      const cutoffIso = new Date(nowMs - 48 * 3600 * 1000).toISOString();
      sql.exec('DELETE FROM push_sent_log WHERE sent_at < ?', cutoffIso);
    } finally {
      // 4. ALWAYS reschedule next alarm tick cleanly even if an unexpected error occurs
      await this._ensurePushAlarmScheduled();
    }
  }

  runOmniHealthAutofix(actor = 'Omni-AI') {
    const sql = this.ctx.storage.sql;
    const resolvedBefore = sql.exec("SELECT COUNT(*) AS cnt FROM telemetry_errors WHERE status = 'resolved'").one().cnt;
    sql.exec("DELETE FROM telemetry_errors WHERE status = 'resolved'");
    const openErrors = sql.exec("SELECT COUNT(*) AS cnt FROM telemetry_errors WHERE status != 'resolved'").one().cnt;
    const plannerCount = sql.exec('SELECT COUNT(*) AS cnt FROM daily_planner_items').one().cnt;
    const pushCount = sql.exec('SELECT COUNT(*) AS cnt FROM push_subscriptions').one().cnt;
    const rev = this._bumpRevision(actor);
    this._recordAudit(
      'OMNI_AI.AUTOFIX',
      'SYSTEM',
      'health_autofix',
      `Omni-AI quét & tối ưu toàn hệ thống: dọn ${resolvedBefore} lỗi resolved, ${openErrors} lỗi mở, ${plannerCount} lịch trình, ${pushCount} thiết bị Push (Rev #${rev})`,
      actor
    );
    return {
      ok: true,
      clearedResolvedErrors: resolvedBefore,
      openErrors,
      plannerCount,
      pushCount,
      revision: rev
    };
  }

  _broadcastVaultDelta(ownerId, entries = [], sourceClientId = '') {
    if (!ownerId || !Array.isArray(entries) || entries.length === 0) return;
    const payload = JSON.stringify({
      type: 'vault_delta',
      entries,
      serverTime: Date.now()
    });
    const uid = String(ownerId);
    const src = String(sourceClientId || '');
    for (const ws of this.ctx.getWebSockets()) {
      try {
        const att = ws.deserializeAttachment();
        if (!att || String(att.userId) !== uid) continue;
        if (src && String(att.clientId) === src) continue;
        ws.send(payload);
      } catch {}
    }
  }

  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname !== '/ws/vault') {
      return new Response('Not Found', { status: 404 });
    }
    const upgradeHeader = request.headers.get('Upgrade');
    if (!upgradeHeader || upgradeHeader.toLowerCase() !== 'websocket') {
      return new Response('Expected WebSocket upgrade', { status: 426 });
    }
    const token = url.searchParams.get('token') || '';
    const clientId = (url.searchParams.get('clientId') || '').slice(0, 64);
    const user = await this.verifyToken(token);
    if (!user || !user.id) {
      return new Response('Unauthorized', { status: 401 });
    }
    const pair = new WebSocketPair();
    const [client, server] = Object.values(pair);
    this.ctx.acceptWebSocket(server);
    server.serializeAttachment({ userId: String(user.id), clientId });
    try {
      let activePeers = 0;
      for (const peer of this.ctx.getWebSockets()) {
        try {
          const att = peer.deserializeAttachment();
          if (att && String(att.userId) === String(user.id)) activePeers += 1;
        } catch {}
      }
      server.send(JSON.stringify({
        type: 'vault_hello',
        userId: String(user.id),
        clientId,
        activePeers,
        serverTime: Date.now()
      }));
    } catch {}
    return new Response(null, { status: 101, webSocket: client });
  }

  async webSocketMessage(ws, message) {
    try {
      const att = ws.deserializeAttachment();
      if (!att || !att.userId) return;
      const data = typeof message === 'string' ? JSON.parse(message) : null;
      if (!data || typeof data !== 'object') return;
      if (data.type === 'ping') {
        ws.send(JSON.stringify({ type: 'pong', serverTime: Date.now() }));
        return;
      }
      if (data.type === 'vault_pull') {
        const since = Number(data.since) || 0;
        const snapshot = await this.getUserVault(att.userId, since);
        ws.send(JSON.stringify({ type: 'vault_snapshot', ...snapshot }));
        return;
      }
      if (data.type === 'vault_sync' && Array.isArray(data.changes)) {
        const result = await this.syncUserVault(att.userId, data.changes, att.clientId || '');
        ws.send(JSON.stringify({ type: 'vault_ack', ...result }));
      }
    } catch {}
  }

  async webSocketClose(ws) {
    try { ws.close(1000, 'Closed'); } catch {}
  }

  async webSocketError(ws) {
    try { ws.close(1011, 'WebSocket error'); } catch {}
  }
}
