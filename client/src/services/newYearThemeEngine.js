/**
 * newYearThemeEngine.js — System-Wide New Year 2027 Royal Festive Theme Engine (v124)
 *
 * Features:
 *  - Enables `html[data-festive-theme="new_year_2027"]` system-wide by default for New Year 2027
 *    (user/Admin can toggle cleanly without reload; persisted in localStorage)
 *  - Real-time countdown to New Year 2027 (01/01/2027 00:00 +07:00), automatically shifting to
 *    Lunar New Year Đinh Mùi 2027 (06/02/2027 00:00 +07:00) once 2027 arrives
 *  - Daily Bilingual Lucky Red Envelope ("Hái Lộc Lì Xì Tri Thức 2027"): 12 curated EN + ZH + VI wishes
 */

export const NEW_YEAR_THEME_ID = 'new_year_2027';
export const NEW_YEAR_STORAGE_KEY = 'kids_festive_new_year_2027_v1';
export const NEW_YEAR_LIXI_STORAGE_KEY = 'kids_new_year_2027_lixi_claimed_v1';
export const NEW_YEAR_THEME_EVENT = 'kids-festive-newyear-changed';

export const NEW_YEAR_BILINGUAL_WISHES = Object.freeze([
  {
    id: 'ny_1',
    vi: 'Chúc mừng Năm Mới 2027 — Học giỏi song ngữ, vạn sự hanh thông!',
    en: 'Happy New Year 2027 — Shine brightly in every English & Chinese lesson!',
    zh: '2027新年快乐！学业进步，万事如意！',
    pinyin: 'Èr líng èr qī xīnnián kuàilè! Xuéyè jìnbù, wànshì rúyì!',
    stars: 88,
    xp: 2027
  },
  {
    id: 'ny_2',
    vi: 'Khai bút đầu xuân rạng rỡ — Chinh phục trọn bộ 11.000 từ HSK & IELTS!',
    en: 'May 2027 bring radiant wisdom, high scores, and joyful discovery!',
    zh: '新春大吉！金榜题名，步步高升！',
    pinyin: 'Xīnchūn dàjí! Jīnbǎng tímíng, bùbù gāoshēng!',
    stars: 88,
    xp: 2027
  },
  {
    id: 'ny_3',
    vi: 'Xuân Đinh Mùi An Khang Thịnh Vượng — Mỗi ngày thêm 15 từ vựng tinh hoa!',
    en: 'Wishing you health, joy, and unstoppable bilingual fluency in 2027!',
    zh: '吉祥如意！口语流利，梦想成真！',
    pinyin: 'Jíxiáng rúyì! Kǒuyǔ liúlì, mèngxiǎng chéngzhēn!',
    stars: 99,
    xp: 2027
  },
  {
    id: 'ny_4',
    vi: 'Lộc xuân tri thức — Phát âm chuẩn bản xứ, tự tin bước ra thế giới!',
    en: 'New Year, new milestones — Speak with confidence and curiosity!',
    zh: '前程似锦！天天向上，快乐成长！',
    pinyin: 'Qiánchéng sìjǐn! Tiāntiān xiàngshàng, kuàilè chéngzhǎng!',
    stars: 88,
    xp: 2027
  },
  {
    id: 'ny_5',
    vi: 'Phúc Lộc Thọ toàn vẹn — Gia đình bình an, học tập xuất sắc điểm 10!',
    en: 'Peace, prosperity, and straight-A brilliance all through 2027!',
    zh: '阖家幸福！智慧满满，心想事成！',
    pinyin: 'Héjiā xìngfú! Zhìhuì mǎnmǎn, xīnxiǎng shìchéng!',
    stars: 98,
    xp: 2027
  },
  {
    id: 'ny_6',
    vi: 'Đón Giao Thừa 2027 ngập tràn pháo hoa — Giữ vững chuỗi học thần tốc!',
    en: 'Sparkling fireworks & unstoppable study streaks all year long!',
    zh: '岁岁平安！聪明伶俐，才华横溢！',
    pinyin: 'Suìsuì píng’ān! Cōngmíng línglì, cáihuá héngyì!',
    stars: 88,
    xp: 2027
  }
]);

export const SCHOLARLY_TET_COUPLETS = Object.freeze([
  {
    id: 'cd_1',
    seal: '智',
    titleVi: 'Khai Bút Tân Xuân',
    leftLine: 'Khai bút tân xuân, trí tuệ tỏa sáng',
    rightLine: 'Đăng khoa song ngữ, vạn sự hanh thông',
    en: 'First spring brushstrokes awaken bright wisdom; bilingual mastery opens every golden door.',
    zh: '新春开笔启智慧，双语登科万事通',
    pinyin: 'Xīnchūn kāibǐ qǐ zhìhuì, shuāngyǔ dēngkē wànshì tōng',
    lessonTip: 'Truyền thống khai bút đầu năm cầu minh mẫn, chăm chỉ và đỗ đạt.'
  },
  {
    id: 'cd_2',
    seal: '禮',
    titleVi: 'Đạo Học Quốc Tử Giám',
    leftLine: 'Tiên học lễ, giữ gìn nếp nhà Việt',
    rightLine: 'Hậu học văn, vươn tầm trí thức năm châu',
    en: 'First cultivate character and gratitude; next master language and global scholarship.',
    zh: '先学礼仪承古道，后修文章达五洲',
    pinyin: 'Xiān xué lǐyí chéng gǔdào, hòu xiū wénzhāng dá wǔzhōu',
    lessonTip: 'Tôn sư trọng đạo là gốc rễ của mọi hành trình học thuật bền vững.'
  },
  {
    id: 'cd_3',
    seal: '學',
    titleVi: 'Xuân Mai Đào Khai Tâm',
    leftLine: 'Mai vàng phương Nam khoe sắc trí tuệ',
    rightLine: 'Đào thắm đất Bắc nở hoa công danh',
    en: 'Southern golden apricot blooms with insight; northern peach blossoms herald scholarly success.',
    zh: '南国黄梅舒智韵，北疆红桃绽文华',
    pinyin: 'Nánguó huángméi shū zhìyùn, běijiāng hóngtáo zhàn wénhuá',
    lessonTip: 'Hoa mai vàng và hoa đào thắm biểu trưng cho khí chất bền bỉ mùa xuân.'
  },
  {
    id: 'cd_4',
    seal: '文',
    titleVi: 'Học Vô Chỉ Cảnh',
    leftLine: 'Học không ngừng nghỉ, mỗi ngày tinh tấn',
    rightLine: 'Chí hướng trời xa, Anh – Hoa vẹn toàn',
    en: 'Learning knows no boundary; daily diligence builds fluency across English and Chinese.',
    zh: '学无止境日精进，志在天涯贯中西',
    pinyin: 'Xué wú zhǐjìng rì jīngjìn, zhì zài tiānyá guàn zhōngxī',
    lessonTip: 'Tích tiểu thành đại: 15 từ vựng mỗi ngày tạo nên vốn tri thức vượt trội.'
  },
  {
    id: 'cd_5',
    seal: '孝',
    titleVi: 'Tết Cổ Truyền Lạc Việt',
    leftLine: 'Bánh chưng xanh giữ trọn đạo hiếu gia phong',
    rightLine: 'Trống đồng vang khơi dậy hào khí Lạc Hồng',
    en: 'Square Chung cake honors family roots; the bronze drum echoes timeless Vietnamese heritage.',
    zh: '青粽承传家道孝，铜鼓长鸣古国风',
    pinyin: 'Qīngzòng chéngchuán jiādào xiào, tónggǔ chángmíng gǔguófēng',
    lessonTip: 'Giữ bản sắc Tết cổ truyền Việt Nam đồng hành cùng năng lực hội nhập quốc tế.'
  },
  {
    id: 'cd_6',
    seal: '才',
    titleVi: 'Bảng Vàng Tân Niên',
    leftLine: 'Một nét mực thơm, ngàn trang tri thức',
    rightLine: 'Mười hai tháng xuân, vạn dặm thành công',
    en: 'One fragrant ink stroke inspires a thousand pages of discovery all year long.',
    zh: '一墨清香千卷智，十二春光万里功',
    pinyin: 'Yī mò qīngxiāng qiānjuàn zhì, shí’èr chūnguāng wànlǐ gōng',
    lessonTip: 'Bắt đầu năm mới bằng một mục tiêu học tập rõ ràng và đều đặn mỗi ngày.'
  }
]);

export function getTodayScholarlyCouplet(offset = 0) {
  const daySeed = Math.floor(Date.now() / 86400000);
  const idx = ((daySeed + Number(offset || 0)) % SCHOLARLY_TET_COUPLETS.length + SCHOLARLY_TET_COUPLETS.length) % SCHOLARLY_TET_COUPLETS.length;
  return SCHOLARLY_TET_COUPLETS[idx];
}

export function isNewYearThemeEnabled() {
  if (typeof window === 'undefined') return true;
  try {
    const raw = window.localStorage.getItem(NEW_YEAR_STORAGE_KEY);
    if (raw === '0' || raw === 'off' || raw === 'false') return false;
  } catch {}
  return true;
}

export function applyNewYearThemeToDocument(enabled = isNewYearThemeEnabled()) {
  const active = Boolean(enabled);
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.dataset.festiveTheme = active ? NEW_YEAR_THEME_ID : 'none';
  }
  return active;
}

export function setNewYearThemeEnabled(enabled) {
  const active = Boolean(enabled);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(NEW_YEAR_STORAGE_KEY, active ? '1' : '0');
    } catch {}
  }
  applyNewYearThemeToDocument(active);
  if (typeof window !== 'undefined') {
    try {
      window.dispatchEvent(new CustomEvent(NEW_YEAR_THEME_EVENT, { detail: { enabled: active } }));
    } catch {}
  }
  return active;
}

export function subscribeNewYearTheme(listener) {
  if (typeof window === 'undefined' || typeof listener !== 'function') return () => {};
  const handler = (ev) => {
    const val = typeof ev?.detail?.enabled === 'boolean' ? ev.detail.enabled : isNewYearThemeEnabled();
    listener(val);
  };
  window.addEventListener(NEW_YEAR_THEME_EVENT, handler);
  return () => window.removeEventListener(NEW_YEAR_THEME_EVENT, handler);
}

export function getNewYearCountdownSnapshot(nowMs = Date.now()) {
  const solar2027 = Date.parse('2027-01-01T00:00:00+07:00');
  const lunar2027 = Date.parse('2027-02-06T00:00:00+07:00');

  let targetMs = solar2027;
  let milestoneLabel = 'Đếm Ngược Giao Thừa 2027';
  let milestoneShort = 'Giao Thừa 2027';
  let isCelebrating = false;

  if (nowMs >= solar2027 && nowMs < lunar2027) {
    targetMs = lunar2027;
    milestoneLabel = 'Đếm Ngược Tết Nguyên Đán Đinh Mùi 2027';
    milestoneShort = 'Tết Đinh Mùi 2027';
  } else if (nowMs >= lunar2027) {
    isCelebrating = true;
    milestoneLabel = 'Chúc Mừng Năm Mới 2027 • Vạn Sự Như Ý';
    milestoneShort = 'Xuân 2027';
  }

  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  const seconds = diffSec % 60;

  return {
    milestoneLabel,
    milestoneShort,
    isCelebrating,
    days,
    hours,
    minutes,
    seconds
  };
}

function getTodayDateKey() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function getTodayLuckyEnvelopeState() {
  const today = getTodayDateKey();
  if (typeof window === 'undefined') return { claimed: false, wish: null, today };
  try {
    const raw = JSON.parse(window.localStorage.getItem(NEW_YEAR_LIXI_STORAGE_KEY) || 'null');
    if (raw && raw.date === today && raw.wish) {
      return { claimed: true, wish: raw.wish, today };
    }
  } catch {}
  return { claimed: false, wish: null, today };
}

export function claimTodayLuckyEnvelope() {
  const existing = getTodayLuckyEnvelopeState();
  if (existing.claimed && existing.wish) {
    return { alreadyClaimed: true, wish: existing.wish };
  }
  const dayNum = new Date().getDate();
  const wish = NEW_YEAR_BILINGUAL_WISHES[(dayNum + Math.floor(Math.random() * NEW_YEAR_BILINGUAL_WISHES.length)) % NEW_YEAR_BILINGUAL_WISHES.length];
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        NEW_YEAR_LIXI_STORAGE_KEY,
        JSON.stringify({ date: existing.today, wish })
      );
    } catch {}
  }
  return { alreadyClaimed: false, wish };
}
