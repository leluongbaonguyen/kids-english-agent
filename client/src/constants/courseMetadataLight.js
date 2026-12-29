/**
 * courseMetadataLight.js — Ultra-Lightweight (~3 KB) Course Level & HSK Metadata Shell (v131)
 *
 * Allows boot-path components (MobileNativeHomeApp, AdminEntityModals, CMSContentAuthoringModal,
 * Header, HomeHubPage) to render course levels without importing the 1.19 MB `kidsVocabularyDatabase.js`
 * or 1.28 MB `chineseDictionaryDatabase.js` chunks!
 * Dynamic overrides from MySQLite (`sqlite_kv_blobs` key `course_levels`) supersede these defaults at runtime.
 */

export const COURSE_LEVELS_LIGHT = Object.freeze([
  {
    id: 'L1',
    name: 'Cấp độ L1: Khởi Động (4–5 tuổi)',
    badge: 'Khởi Động • 143 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-amber-500 to-orange-500 border-amber-400 text-amber-300',
    bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    description: 'Từ đơn, nhận biết hình ảnh, phản xạ nghe–chọn: màu sắc, số đếm, gia đình, động vật, đồ ăn, cảm xúc.',
    icon: '🐣',
    targetWords: 143
  },
  {
    id: 'L2',
    name: 'Cấp độ L2: Cơ Bản (5–7 tuổi)',
    badge: 'Cơ Bản • 142 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-blue-500 to-cyan-500 border-blue-400 text-blue-300',
    bgBadge: 'bg-blue-500/20 text-blue-300 border-blue-500/40',
    description: 'Câu ngắn, sinh hoạt, trường học, ngôi nhà, quần áo, thời tiết, giao thông, sinh vật biển.',
    icon: '🦁',
    targetWords: 142
  },
  {
    id: 'L3',
    name: 'Cấp độ L3: Mở Rộng (7–9 tuổi)',
    badge: 'Mở Rộng • 137 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-emerald-500 to-teal-500 border-emerald-400 text-emerald-300',
    bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    description: 'Giao tiếp thực tế, xã hội, công nghệ, thiên nhiên, sức khỏe, mua sắm, du lịch, nhà hàng.',
    icon: '🚀',
    targetWords: 137
  },
  {
    id: 'L4',
    name: 'Cấp độ L4: Nâng Cao Cho Bé (8–10 tuổi)',
    badge: 'Nâng Cao • 147 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-purple-500 to-pink-500 border-purple-400 text-purple-300',
    bgBadge: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    description: 'Từ học thuật cơ bản, khoa học, vũ trụ, thể thao Olympic, âm nhạc, nghệ thuật, kiến trúc.',
    icon: '👑',
    targetWords: 147
  },
  {
    id: 'L5',
    name: 'Cấp độ L5: Tiên Phong (10–12 tuổi)',
    badge: 'Tiên Phong • 131 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-rose-500 to-orange-500 border-rose-400 text-rose-300',
    bgBadge: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
    description: 'Ngôn ngữ học thuật đọc hiểu, lịch sử thế giới, sinh học, hóa học, vật lý, lập trình máy tính.',
    icon: '🌟',
    targetWords: 131
  },
  {
    id: 'L6',
    name: 'Cấp độ L6: Hội Nhập Quốc Tế (12+ tuổi)',
    badge: 'Quốc Tế • 125 Từ Độc Bản (15 Chủ Đề)',
    color: 'from-teal-500 to-cyan-500 border-teal-400 text-teal-300',
    bgBadge: 'bg-teal-500/20 text-teal-300 border-teal-500/40',
    description: 'Ngôn ngữ học thuật quốc tế, IELTS/TOEFL, thành ngữ nâng cao, giao tiếp toàn cầu.',
    icon: '🌎',
    targetWords: 125
  },
  {
    id: 'BIO',
    name: 'Chuyên Đề: Bách Khoa Động Thực Vật Toàn Cầu (Flora & Fauna)',
    badge: 'Bách Khoa Sinh Học • 114 Từ Độc Bản (10 Chủ Đề)',
    color: 'from-emerald-500 to-teal-500 border-emerald-400 text-emerald-300',
    bgBadge: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40',
    description: 'Động thực vật toàn cầu: thú thảo nguyên, chim muông, đại dương, bò sát, côn trùng, hoa và cổ thụ.',
    icon: '🌿',
    targetWords: 114
  },
  {
    id: 'COLOR',
    name: 'Chuyên Đề: Bách Khoa Sắc Màu Toàn Cầu (Colors of the World)',
    badge: 'Bách Khoa Sắc Màu • 115 Từ Độc Bản (10 Chủ Đề)',
    color: 'from-fuchsia-500 via-rose-500 to-amber-400 border-fuchsia-400 text-fuchsia-300',
    bgBadge: 'bg-fuchsia-500/20 text-fuchsia-300 border-fuchsia-500/40',
    description: 'Thế giới sắc màu từ cơ bản đến hội họa & quang học ngũ sắc.',
    icon: '🎨',
    targetWords: 115
  },
  {
    id: 'NUM',
    name: 'Chuyên Đề: Bách Khoa Số Đếm & Số Thứ Tự Toàn Cầu',
    badge: 'Bách Khoa Số Học • 118 Khái Niệm Độc Bản (10 Chủ Đề)',
    color: 'from-amber-500 via-emerald-500 to-cyan-500',
    bgBadge: 'bg-amber-500/20 text-amber-300 border-amber-500/40',
    description: 'Số đếm, số thứ tự, phân số, bội số, đơn vị đếm và ký số La Mã chuẩn quốc tế.',
    icon: '🔢',
    targetWords: 118
  },
  {
    id: 'WORLD',
    name: 'Chuyên Đề: Bách Khoa Thế Giới Toàn Tập',
    badge: 'Bách Khoa Thế Giới • 328 Khái Niệm Độc Bản',
    color: 'from-indigo-500 via-violet-500 to-sky-400',
    bgBadge: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/40',
    description: 'Khám phá kỳ quan, địa lý, vũ trụ, phát minh và di sản nhân loại.',
    icon: '🌍',
    targetWords: 328
  }
]);

export const HSK_LEVELS_LIGHT = Object.freeze([
  { level: 1, badge: 'HSK 1 • Khởi Đầu', title: 'HSK 1: Cơ Bản Nhập Môn', icon: '🌱' },
  { level: 2, badge: 'HSK 2 • Sơ Cấp', title: 'HSK 2: Đời Sống Quen Thuộc', icon: '🐣' },
  { level: 3, badge: 'HSK 3 • Tiền Trung Cấp', title: 'HSK 3: Mở Rộng Sinh Hoạt', icon: '🚀' },
  { level: 4, badge: 'HSK 4 • Trung Cấp', title: 'HSK 4: Khoa Học & Du Lịch', icon: '🔭' },
  { level: 5, badge: 'HSK 5 • Trung Cao Cấp', title: 'HSK 5: Bách Khoa Chuyên Sâu', icon: '🦖' },
  { level: 6, badge: 'HSK 6 • Tinh Hoa & 成语', title: 'HSK 6: Học Thuật, AI & Thành Ngữ', icon: '👑' }
]);
