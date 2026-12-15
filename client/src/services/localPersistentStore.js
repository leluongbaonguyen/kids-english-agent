// client/src/services/localPersistentStore.js
// Client-Side Persistent Storage Engine for Accounts, Custom Vocab & Course Units

const STORAGE_KEYS = {
  USERS: 'kids_registered_users_v1',
  CUSTOM_VOCAB: 'kids_custom_vocab_v1',
  CUSTOM_COURSES: 'kids_custom_courses_v1',
  LEVEL_OVERRIDES: 'kids_admin_level_overrides'
};

// -------------------------------------------------------------
// 1. REGISTERED USER ACCOUNTS (SERVER-ONLY — LEGACY CLIENT CACHE PURGED)
// -------------------------------------------------------------
if (typeof window !== 'undefined') {
  try {
    window.localStorage.removeItem(STORAGE_KEYS.USERS);
    window.localStorage.removeItem('kids_admin_password');
  } catch {}
}

export function getRegisteredUsers() {
  return [];
}

export function registerUserAccount() {
  throw new Error('Hệ thống đã tắt tự đăng ký. Chỉ Quản Trị Viên mới được tạo và cấp tài khoản học viên.');
}

export function authenticateLocalUser() {
  throw new Error('Yêu cầu xác thực trực tuyến qua máy chủ. Không hỗ trợ đăng nhập offline.');
}

// -------------------------------------------------------------
// 2. CUSTOM VOCABULARY PERSISTENCE
// -------------------------------------------------------------
export function getCustomVocab() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_VOCAB);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    console.warn('Error reading custom vocab:', e);
    return [];
  }
}

export function saveCustomVocabItem(wordObj) {
  try {
    const customList = getCustomVocab();
    const newItem = {
      id: wordObj.id || `vocab_custom_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      word: wordObj.word ? wordObj.word.trim() : 'New Word',
      ipa: wordObj.ipa || wordObj.phonetics || `/${wordObj.word?.toLowerCase()}/`,
      vietnamesePhonetic: wordObj.vietnamesePhonetic || wordObj.word || '',
      meaning: wordObj.meaning ? wordObj.meaning.trim() : '',
      type: wordObj.type || 'Danh từ',
      example: wordObj.example || `This is a ${wordObj.word}.`,
      exampleVi: wordObj.exampleVi || `Đây là ${wordObj.meaning}.`,
      image: wordObj.image || wordObj.imageEmoji || '🌟',
      level: wordObj.level || 'L1',
      category: wordObj.category || 'Custom',
      unit: wordObj.unit || 1,
      isCustom: true,
      createdAt: new Date().toISOString()
    };

    const existingIdx = customList.findIndex((w) => w.word.toLowerCase() === newItem.word.toLowerCase());
    if (existingIdx >= 0) {
      customList[existingIdx] = { ...customList[existingIdx], ...newItem };
    } else {
      customList.unshift(newItem);
    }

    localStorage.setItem(STORAGE_KEYS.CUSTOM_VOCAB, JSON.stringify(customList));
    return customList;
  } catch (e) {
    console.error('Error saving custom vocab:', e);
    return getCustomVocab();
  }
}

// -------------------------------------------------------------
// 3. CUSTOM COURSES PERSISTENCE
// -------------------------------------------------------------
export function getCustomCourses() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.CUSTOM_COURSES);
    return saved ? JSON.parse(saved) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomCourse(courseObj) {
  try {
    const courses = getCustomCourses();
    const newCourse = {
      id: courseObj.id || `course_${Date.now()}`,
      title: courseObj.title || 'Bài Học Mới',
      level: courseObj.level || 'L1',
      topicId: courseObj.topicId || 'L1-U01',
      activityType: courseObj.activityType || 'FLASHCARD',
      status: courseObj.status || 'PUBLISHED',
      createdAt: new Date().toISOString()
    };
    courses.unshift(newCourse);
    localStorage.setItem(STORAGE_KEYS.CUSTOM_COURSES, JSON.stringify(courses));
    return courses;
  } catch (e) {
    return getCustomCourses();
  }
}
