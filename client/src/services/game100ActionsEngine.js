/**
 * game100ActionsEngine.js — Unified 100-Action Mastery Deck & Mandatory Quiz-to-Continue /
 * Level-Up Gate Engine for ALL 10 Games (10 games × 100 unique actions = 1,000 actions!).
 *
 * Design grounded in Duolingo / Prodigy / PvZ / Cozy-Garden feedback loops:
 * - Every single action requires solving real bilingual/HSK/IELTS/TOEIC/VSTEP exercises
 * - Hard Level-Up Mastery Gate locks advancing to the next stage until solved >= required
 * - Per-account persisted progress, combo multipliers, real XP/Coin/Star rewards
 * - Zero Vietnamese TTS, zero external dependencies, pure deterministic catalog generation
 */

import { getGameLevelEngine, GAME_LEVEL_ENGINES } from './gameLevelSystem.js';
import { awardLearningStars } from './learningProgressHub.js';
import { recordArenaSessionResult } from './superArenaStorage.js';

export const GAME_100_ACTIONS_UPDATED_EVENT = 'kids-game-100-actions-updated';
const STORAGE_PREFIX = 'kids_game_100_actions_v1_';

function getActiveAccountScope() {
  if (typeof window === 'undefined') return 'guest';
  try {
    return String(
      window.localStorage.getItem('kids_active_account_id') ||
      window.localStorage.getItem('kids_current_user_id') ||
      'default'
    ).trim() || 'default';
  } catch {
    return 'default';
  }
}

function getStorageKey(gameId) {
  return `${STORAGE_PREFIX}${getActiveAccountScope()}_${gameId}`;
}

/**
 * 10 Games × 10 Categories × 10 Unique Genre-Specific Actions = EXACT 1,000 Actions!
 * Each tuple: [categoryId, emoji, categoryName, verbs[10], targets[10], effects[10]]
 * Combining distinct verbs + domain mechanics guarantees 100 semantically rich, unique actions per game.
 */
const GAME_BLUEPRINTS = {
  dino_runner: {
    name: 'Khủng Long Vô Cực',
    emoji: '🦖',
    accent: '#22d3ee',
    categories: [
      ['jump', '🦘', 'Nhảy & Không Trung', ['Bật Nhảy', 'Song Nhảy', 'Tam Nhảy', 'Lộn Vòng', 'Lướt Gió', 'Đạp Mây', 'Nhảy Vọt', 'Búng Chân', 'Phóng Cao', 'Đáp Nhẹ'], ['Qua Xương Rồng', 'Qua Hố Sâu', 'Đỉnh Cầu Vồng', 'Nóc Lâu Đài', 'Trụ Đá Đỏ', 'Rặng San Hô', 'Cổng Trăng', 'Bậc Mây Bạc', 'Đồi Hoàng Hôn', 'Bờ Vực Sét'], ['+15% Độ cao', '+10% Điểm nhảy', 'Kháng gió', '+20 Xu', 'Đáp êm 0s', 'Combo +1', 'Tránh va chạm', '+1 Khiên mini', '+30 XP', 'Mở ải mây']],
      ['dodge', '🌀', 'Cúi & Lướt Né', ['Cúi Thấp', 'Trượt Băng', 'Lăn Nhanh', 'Lách Trái', 'Lách Phải', 'Phanh Gấp', 'Lướt Ngang', 'Né Sát', 'Hụp Đầu', 'Nghiêng Thân'], ['Chim Sét', 'Dơi Đêm', 'Bão Cát', 'Tên Lửa', 'Sóng Âm', 'Đạn Băng', 'Mưa Thiên Thạch', 'Dây Leo Gai', 'Tia Laser', 'Rồng Bóng Tối'], ['Né hoàn hảo', '+25 Điểm', 'Giảm 20% trễ', 'Combo +1', 'Tích Fever +8%', 'Bất tử 0.6s', '+15 Xu', 'Hồi stamina', '+25 XP', 'Giữ chuỗi']],
      ['shield', '🛡️', 'Khiên & Hồi Sinh', ['Dựng Khiên', 'Nạp Giáp', 'Bọc Aura', 'Kích Hộ Thể', 'Chữa Lành', 'Hồi Sinh', 'Tái Tạo', 'Khóa Sát Thương', 'Đỡ Đòn', 'Phản Sóng'], ['Khiên Pha Lê', 'Giáp Ánh Trăng', 'Bong Bóng Mây', 'Vòng Cổ Việt', 'Cánh Thiên Thần', 'Tim Phượng Hoàng', 'Bùa Ngũ Sắc', 'Khối Băng Cứng', 'Lá Chắn Rừng', 'Trụ Năng Lượng'], ['Chặn 1 va chạm', '+1 Hồi sinh', 'Bất tử 2.5s', 'Phản đòn boss', '+35% Bền', 'Khôi phục HP', '+40 XP', 'Cứu chuỗi', 'Chống choáng', 'Bảo vệ Xu']],
      ['fever', '🌈', 'Tốc Độ & Fever', ['Bứt Tốc', 'Phóng Tia', 'Bật Fever', 'Quá Tải', 'Tăng Nhịp', 'Cắt Gió', 'Phi Nước Đại', 'Xuyên Mây', 'Cháy Đuôi', 'Bùng Cháy'], ['Cầu Vồng ×2', 'Đường Sao Băng', 'Dòng Sấm Xanh', 'Sóng Siêu Thanh', 'Đường Hầm Neon', 'Cơn Lốc Vàng', 'Bình Minh Đỏ', 'Mạch Quang Học', 'Thiên Hà Xoáy', 'Cổng Vũ Trụ'], ['Tốc độ +12%', 'Fever +20%', 'Điểm ×2', 'Hút Xu xa', '+35 Xu', 'Phá vật cản', 'Combo +2', '+50 XP', 'Ánh sáng rực', 'Vượt mốc nhanh']],
      ['boss', '🐉', 'Đấu Boss Thiên Hà', ['Tấn Công', 'Phản Đòn', 'Gây Choáng', 'Chặt Đuôi', 'Phá Giáp', 'Khóa Chiêu', 'Bắn Sóng', 'Đánh Xuyên', 'Trấn Áp', 'Kết Liễu'], ['Khủng Long Băng', 'Rồng Lửa Đêm', 'Phượng Hoàng Sét', 'Cua Khổng Lồ', 'Chim Ác Quỷ', 'Tê Giác Thép', 'Bạch Tuộc Mực', 'Sói Huyết Nguyệt', 'Golem Pha Lê', 'Vua Ngân Hà'], ['-15% HP Boss', 'Choáng 2s', 'Rơi 60 Xu', '+80 XP', 'Phá khiên Boss', 'Chậm đạn 25%', 'Combo +2', 'Rơi Ngôi Sao', 'Tăng sát thương', 'Mở ải mới']],
      ['morph', '🦊', 'Biến Hình Mascot', ['Hóa Thân', 'Triệu Hồi', 'Đồng Bộ', 'Thức Tỉnh', 'Nâng Bậc', 'Tiến Hóa', 'Tỏa Hào Quang', 'Gắn Cánh', 'Đổi Trang Phục', 'Kết Hợp'], ['T-Rex Vàng', 'Cáo Mặt Trăng', 'Thỏ Mây Trắng', 'Gấu Trúc Ngọc', 'Kỳ Lân Sao', 'Rồng Mây Xanh', 'Mèo Sấm Sét', 'Chim Lạc Việt', 'Sư Tử Ánh Dương', 'Thần Thú Đêm'], ['+10% Điểm', '+10% Xu', '+5% Nhảy', 'Mở FX lấp lánh', 'Hào quang tím', '+40 XP', 'Giảm lag FX', 'Kháng gió nhẹ', '+1 Tim phụ', 'Danh hiệu đẹp']],
      ['loot', '💎', 'Nhặt Vật Phẩm', ['Hút', 'Thu Gom', 'Săn Lùng', 'Mở Rương', 'Tích Trữ', 'Nhân Đôi', 'Sàng Lọc', 'Đánh Dấu', 'Bảo Quản', 'Đổi Quà'], ['Đồng Xu Cổ', 'Ngôi Sao Sáng', 'Ngọc Bích', 'Bình Năng Lượng', 'Chìa Khóa Vàng', 'Lá Cỏ May Mắn', 'Mảnh Bản Đồ', 'Bụi Thiên Hà', 'Hộp Quà Bí Ẩn', 'Huy Hiệu Đấu Trường'], ['+25 Xu', '+1 Sao nhỏ', '+15% Hút xa', '+30 XP', 'Mở vật phẩm', '×2 Giá trị', 'Fever +10%', 'Hồi sinh mini', 'Combo +1', 'Tích bộ sưu tập']],
      ['gate', '⛩️', 'Cổng Tri Thức', ['Mở Khóa', 'Giải Mã', 'Vượt Qua', 'Đọc To', 'Nghe Chuẩn', 'Phản Xạ', 'Chinh Phục', 'Kích Hoạt', 'Ghi Điểm', 'Chứng Nhận'], ['Cổng 300m', 'Cổng 500m', 'Cổng 1000m', 'Cổng Anh Ngữ', 'Cổng HSK 1–3', 'Cổng HSK 4–6', 'Cổng IELTS', 'Cổng TOEIC', 'Cổng VSTEP', 'Cổng Thiên Hà'], ['Bất tử 4.8s', '+60 Xu', '+80 XP', 'Tiến độ Ải +1', 'Combo +2', 'Xóa 1 lỗi sai', 'Mở kho báu', '×1.5 Điểm', 'Phát âm chuẩn', 'Vượt vòng']],
      ['combo', '🔥', 'Combo & Vòng Vô Cực', ['Nối Chuỗi', 'Khóa Nhịp', 'Nhân Hệ Số', 'Bùng Combo', 'Duy Trì', 'Đẩy Đỉnh', 'Khuếch Đại', 'Xuyên Vòng', 'Khởi Động', 'Tích Lũy'], ['Chuỗi ×3', 'Chuỗi ×5', 'Chuỗi ×10', 'Chuỗi ×20', 'Vòng ∞1', 'Vòng ∞2', 'Vòng ∞5', 'Nhịp Siêu Tốc', 'Chế Độ Hoàn Hảo', 'Kỷ Lục Ngày'], ['Hệ số +0.2×', '+45 Xu', 'Giữ chuỗi 1 lỗi', '+60 XP', 'Mở cổng nhanh', 'Fever đầy 30%', 'Điểm thưởng +20%', '+1 Huy hiệu', 'Hồi 1 khiên', 'Ghi bảng vàng']],
      ['legend', '👑', 'Huyền Thoại & Kỷ Lục', ['Chinh Phục', 'Khắc Tên', 'Phá Vỡ', 'Thống Trị', 'Đăng Quang', 'Nhận Cúp', 'Mở Danh Hiệu', 'Lưu Sử Sách', 'Tôn Vinh', 'Thăng Hạng'], ['Mốc 1.000m', 'Mốc 2.500m', 'Mốc 5.000m', 'Mốc Địa Ngục', 'Mốc Huyết Nguyệt', 'Mốc Tận Thế', 'Vua Tốc Độ', 'Thần Né Đòn', 'Bậc Thầy Song Ngữ', 'Chúa Tể Khủng Long'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu VIP', 'Mở nền cảnh', 'Tăng hạng', 'Lưu kỷ lục', '×2 Quà ngày', 'Hào quang vàng', 'Thăng cấp']]
    ]
  },
  pvz_defense: {
    name: 'Plant vs Zombie 12×5',
    emoji: '🌻',
    accent: '#4ade80',
    categories: [
      ['plant', '🌱', 'Trồng & Bố Trí', ['Gieo Hạt', 'Đặt Nhanh', 'Xếp Hàng', 'Lấp Ô Trống', 'Dịch Chuyển', 'Gộp Cây', 'Thay Giống', 'Mở Làn', 'Cố Định', 'Phối Trận'], ['Đậu Xanh', 'Đậu Đôi', 'Đậu Ba Làn', 'Bắp Cải Phóng', 'Bông Bắp Bơ', 'Dưa Hấu Băng', 'Xương Rồng', 'Hoa Ăn Thịt', 'Tỏi Đuổi Ma', 'Cây Thế Giới'], ['Giảm -25☀️', '+35% HP', 'Đặt tức thì', 'Combo +1', 'Bắn +10%', '+25 XP', 'Phủ làn tốt', 'Giữ nhịp trận', '+15 Xu', 'Tăng thủ']],
      ['fire', '🔫', 'Hỏa Lực & Xạ Thủ', ['Khai Hỏa', 'Bắn Liên Thanh', 'Nhắm Chuẩn', 'Xuyên Giáp', 'Phóng Cầu', 'Đốt Làn', 'Khóa Mục Tiêu', 'Xả Đạn', 'Tăng Tốc Bắn', 'Đạn Siêu Cấp'], ['Hàng 1', 'Hàng 2', 'Hàng 3', 'Hàng 4', 'Hàng 5', 'Zombie Cờ', 'Zombie Xô Sắt', 'Zombie Bóng Bầu Dục', 'Zombie Gầm Rú', 'Boss Trùm'], ['+22% Sát thương', 'Bắn nhanh +15%', 'Xuyên 2 mục tiêu', '+30 XP', 'Rơi 20☀️', 'Đẩy lùi nhẹ', 'Hiệu ứng nổ', 'Combo +1', '+20 Xu', 'Dọn làn']],
      ['sun', '☀️', 'Năng Lượng Mặt Trời', ['Thu Hoạch', 'Hút Nhanh', 'Nhân Đôi', 'Kích Quang', 'Tích Trữ', 'Chuyển Hóa', 'Tạo Chuỗi', 'Tưới Nắng', 'Thúc Hoa', 'Siêu Quang'], ['Hướng Dương', 'Song Hướng Dương', 'Nấm Ánh Dương', 'Sen Năng Lượng', 'Bầu Trời Đêm', 'Bình Minh Vàng', 'Cánh Đồng Sáng', 'Mặt Trời Lớn', 'Quả Cầu Nắng', 'Cổng Quang Học'], ['+50☀️ ngay', '+25% Sinh nắng', 'Tự nhặt 10s', '+20 Xu', '+25 XP', 'Giảm giá hạt', 'Mở combo nắng', 'Bơm Siêu Nộ', '+1 Nụ cười', 'Trữ năng lượng']],
      ['ice', '❄️', 'Băng & Khống Chế', ['Đóng Băng', 'Làm Chậm', 'Phun Sương', 'Trói Chân', 'Đẩy Lùi', 'Phủ Tuyết', 'Khóa Đợt', 'Định Thân', 'Tạo Bão Băng', 'Ngưng Thời Gian'], ['Đậu Băng', 'Nấm Băng Giá', 'Lau Sậy Hàn', 'Bạc Hà Pha Lê', 'Dưa Hấu Băng', 'Làn Trên', 'Làn Giữa', 'Làn Dưới', 'Cả 5 Làn', 'Cơn Lốc Zombie'], ['Chậm 45%', 'Đóng băng 3s', 'Dừng đợt 2s', '+35 XP', 'Tăng sát thương băng', 'Bảo vệ cây trước', '+20 Xu', 'Combo +1', 'Cắt nhịp địch', 'Hồi chiêu nhanh']],
      ['armor', '🧱', 'Phòng Thủ & Giáp', ['Dựng Tường', 'Gia Cố', 'Sửa Chữa', 'Bọc Thép', 'Hồi Máu', 'Đỡ Đòn', 'Phản Gai', 'Chặn Hầm', 'Tăng Bền', 'Bất Khuất'], ['Óc Chó Hộ Vệ', 'Óc Chó Khổng Lồ', 'Bí Đỏ Giáp Thép', 'Cầu Gai Chông', 'Rễ Cây Cổ', 'Hàng Rào Sắt', 'Máy Cắt Cỏ', 'Trụ Bảo Vệ', 'Thành Lũy Xanh', 'Lá Chắn Rừng'], ['+45% HP', 'Phản gai +12', 'Hồi 100% giáp', '+30 XP', 'Chặn nhảy cao', 'Giảm cắn 30%', '+20 Xu', 'Giữ máy cắt cỏ', 'Bền vững', 'An toàn làn']],
      ['blast', '💥', 'Nổ Tức Thì & Dọn Làn', ['Kích Nổ', 'Đặt Mìn', 'Ném Bom', 'Châm Lửa', 'Sóng Chấn Động', 'Phá Vây', 'Đốt Sạch', 'Thổi Bay', 'Oanh Tạc', 'Siêu Vụ Nổ'], ['Mìn Khoai Tây', 'Bom Anh Đào', 'Ớt Hỏa Nam', 'Nấm Hạt Nhân', 'Bụi Lửa', 'Góc Phải', 'Giữa Sân', 'Trước Cổng', 'Vòng 3×3', 'Toàn Sân 12×5'], ['Dọn 3×3 ô', 'Thiêu cả làn', 'Hạ Zombie nặng', '+50 XP', 'Rơi 35 Xu', 'Sóng rung nhẹ', 'Hồi 25☀️', 'Combo +2', 'Cứu nguy tức thì', 'Hạ gục']],
      ['upgrade', '🛠️', 'Thu Thập & Nâng Cấp', ['Đào Hoàn Xu', 'Nâng Cấp Lá', 'Cường Hóa', 'Mở Khe Hạt', 'Rút Ngắn Hồi', 'Tăng Tầm Bắn', 'Đổi Đội Hình', 'Lưu Bố Cục', 'Phối Hệ', 'Tinh Luyện'], ['Xẻng Vàng', 'Ô Hạt 1–6', 'Ô Hạt 7–12', 'Hàng Thủ Trước', 'Hàng Xạ Thủ', 'Hàng Mặt Trời', 'Bậc Bạc', 'Bậc Vàng', 'Bậc Kim Cương', 'Bậc Huyền Thoại'], ['Hoàn +50%☀️', 'Hồi chiêu -15%', '+15% Sát thương', '+30 XP', '+20 Xu', 'Tối ưu ô', 'Combo +1', 'Tiết kiệm nắng', 'Cân bằng 5 làn', 'Tăng lực chiến']],
      ['wave', '🚩', 'Chiến Thuật Đợt Sóng', ['Quan Sát', 'Phản Công', 'Chặn Đợt Cờ', 'Đánh Sườn', 'Phá Khí Cầu', 'Bẫy Đợt Nhanh', 'Cầm Chân', 'Chia Hỏa Lực', 'Chốt Cổng', 'Quét Sóng'], ['Đợt 1', 'Đợt 2', 'Đợt 3', 'Đợt Giữa', 'Đợt Cuối', 'Đợt Địa Ngục', 'Đợt Huyết Nguyệt', 'Đợt Đêm Sâu', 'Đợt Mưa Bão', 'Đợt Tận Thế'], ['Sẵn sàng 100%', '+40 Xu', '+45 XP', 'Giảm tốc địch 12%', 'Mở cảnh báo sớm', 'Combo +2', 'Giữ 5 máy cắt cỏ', 'Tăng thưởng đợt', 'Phá đội hình', 'Chiến thắng']],
      ['ult', '⚡', 'Combo & Siêu Nộ Plant Food', ['Nạp Nộ', 'Kích Siêu Nộ', 'Bão Đậu', 'Mưa Băng', 'Vụ Nổ Xanh', 'Sáng Cả Sân', 'Liên Hoàn Chiêu', 'Đồng Thanh', 'Bứt Phá', 'Thức Tỉnh'], ['Đậu Siêu Cấp', 'Phượng Hoàng Lửa', 'Hoa Bão Sét', 'Đậu Bóng Đêm', 'Dưa Hấu Vương', 'Cây Thế Giới', 'Nấm Thôi Miên', 'Nấm Khói Độc', 'Cỏ Nam Châm', 'Đội Hình Toàn Sao'], ['Bắn 40 viên', '+100☀️', 'Đóng băng 5s', '+70 XP', 'Quét toàn hàng', '+45 Xu', 'Combo +3', 'Hồi máu toàn sân', 'Ánh sáng rực', 'Vượt cấp nhanh']],
      ['trophy', '🏆', 'Danh Hiệu & Kỷ Lục PvZ', ['Hoàn Thành', 'Bảo Toàn', 'Ghi Danh', 'Thống Lĩnh', 'Đoạt Cúp', 'Mở Khóa', 'Lưu Chiến Tích', 'Tỏa Sáng', 'Khẳng Định', 'Vô Địch'], ['5 Máy Cắt Cỏ', 'Không Mất Cây', '12×5 Hoàn Hảo', '100 Zombie Hạ', 'Bậc Địa Ngục', 'Bậc Tận Thế', 'Vua Ánh Dương', 'Sát Thủ Đậu Xanh', 'Chiến Thần Vườn Đêm', 'Huyền Thoại PvZ'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu PvZ', 'Tăng hệ số thưởng', 'Vinh danh bảng', 'Mở thử thách mới', 'Quà VIP ngày', 'Hào quang vàng', 'Thăng cấp']]
    ]
  },
  garden: {
    name: 'Vườn Thực Vật 3D 600 Loài',
    emoji: '🌳',
    accent: '#34d399',
    categories: [
      ['seed', '🌰', 'Gieo Hạt & Khai Hoang', ['Chọn Giống', 'Xới Đất', 'Đào Hố', 'Gieo Hạt', 'Lấp Mùn', 'Cắm Bảng Tên', 'Định Vị', 'Ươm Mầm', 'Gieo Đôi', 'Khởi Tạo'], ['Hồng Cổ', 'Hướng Dương', 'Sen Ngọc', 'Lan Hồ Điệp', 'Tulip Pastel', 'Oải Hương', 'Cẩm Tú Cầu', 'Đào Xuân', 'Mai Vàng', 'Cây Sao Ngân Hà'], ['Mở ô đất đẹp', 'Tỉ lệ nảy mầm +15%', '+20 XP', '+12 Xu', 'Hạt khỏe', 'Combo +1', 'Ghi tên bách khoa', 'Giữ ẩm lâu', '+1 Mầm hiếm', 'Bắt đầu mùa vụ']],
      ['water', '💧', 'Tưới Nước & Ẩm Độ', ['Múc Nước', 'Phun Sương', 'Tưới Gốc', 'Tưới Đều', 'Đổ Đầy Bình', 'Hứng Mưa', 'Cân Bằng Ẩm', 'Tưới Nhỏ Giọt', 'Tưới Cả Vườn', 'Tưới Tri Thức'], ['Luống A', 'Luống B', 'Luống C', 'Luống D', 'Mầm Non', 'Cây Đang Lớn', 'Nụ Hoa', 'Bông Chín', 'Cây Khát Nước', 'Vườn Kính'], ['Ẩm độ 100%', '+25% Tăng trưởng', 'Cứu cây héo', '+25 XP', '+15 Xu', 'Hết cảnh báo ngày', 'Combo +1', 'Lá bóng xanh', 'Tươi mát cả ngày', 'Giữ chuỗi chăm']],
      ['fert', '🧪', 'Bón Phân & Thụ Phấn', ['Ủ Phân', 'Rắc Mùn', 'Bón Đạm', 'Bón Hữu Cơ', 'Phun Dinh Dưỡng', 'Mời Bướm', 'Thả Ong Mật', 'Thụ Phấn Chéo', 'Bơm Khoáng', 'Bón Phân ×2'], ['Đất Thịt', 'Đất Cát', 'Rễ Tơ', 'Thân Non', 'Nhụy Hoa', 'Cánh Hoa', 'Quả Non', 'Hạt Mới', 'Cây Hiếm', 'Cây Huyền Thoại'], ['Tốc độ ×2', 'Màu hoa rực', '+35 XP', '+20 Xu', 'Tăng độ hiếm', 'Combo +2', 'Nở sớm 1 bậc', 'Tạo hạt giống phụ', 'Đa dạng +1', 'Bội thu']],
      ['weed', '🌿', 'Nhổ Cỏ & Chống Sâu', ['Cắt Cỏ', 'Nhổ Gốc', 'Quét Lá Khô', 'Bắt Sâu', 'Đuổi Ốc Sên', 'Rào Chắn', 'Lau Sương Độc', 'Tỉa Cành', 'Thông Thoáng', 'Vệ Sinh Hết'], ['Bờ Hàng Rào', 'Góc Vườn', 'Viền Gỗ', 'Luống Hoa', 'Tán Lá', 'Gốc Cây', 'Lối Đi Đá', 'Chân Đèn', 'Máng Nước', 'Toàn Khu Vườn'], ['+15 Xu/bụi', 'Giảm bệnh 100%', '+25 XP', 'Tăng mỹ quan', 'Cây lớn nhanh', 'Combo +1', 'Không bị kìm', 'Hương thơm sạch', 'Mở khóa thưởng', 'Vườn tinh tươm']],
      ['weather', '🌦️', 'Thời Tiết & Ánh Sáng', ['Đón Nắng', 'Mở Mái Kính', 'Bật Đèn Ấm', 'Che Mưa Đá', 'Tạo Cầu Vồng', 'Điều Gió Nhẹ', 'Hạ Nhiệt', 'Tăng Quang Hợp', 'Đón Sương Mai', 'Cầu Nắng Đẹp'], ['Nắng Ấm', 'Mưa Phùn', 'Sương Sớm', 'Gió Xuân', 'Hoàng Hôn', 'Đêm Trăng', 'Cầu Vồng Đôi', 'Ánh Sao', 'Bão Tuyết', 'Cực Quang'], ['Hệ số ×1.25', 'Quang hợp +20%', '+30 XP', '+18 Xu', 'Mở hiệu ứng sáng', 'Bảo vệ khỏi bão', 'Hoa tỏa sáng', 'Combo +1', 'Đẹp toàn cảnh', 'Tăng lợi tức']],
      ['hybrid', '🧬', 'Ghép Lai & Đột Biến', ['Ghép Cành', 'Chiết Mầm', 'Chọn Phấn', 'Lai Màu', 'Đột Biến Sao', 'Nhân Giống', 'Chăm Phòng Kính', 'Phân Loại', 'Ghi Chú Gene', 'Tạo Loài Mới'], ['Màu Pastel', 'Cánh Kép', 'Lá Bạc', 'Nhụy Vàng', 'Vân Mây', 'Ánh Ngọc', 'Thân Pha Lê', 'Hương Bạc Hà', 'Bông Khổng Lồ', 'Loài Cực Hiếm'], ['Mở loài mới', '+45 XP', '+30 Xu', 'Độ hiếm +1', 'Tăng giá trị bán', 'Combo +2', 'Tăng % bộ sưu tập', '+1 Hộp quà', 'Hiệu ứng lấp lánh', 'Mở kỷ lục']],
      ['harvest', '🧺', 'Thu Hoạch & Quà Thưởng', ['Hái Bông', 'Gói Bó Hoa', 'Thu Quả', 'Cân Trọng Lượng', 'Đóng Hộp Quà', 'Nhận Kho Báu', 'Tích Chuỗi', 'Ghi Sổ Vụ', 'Đổi Vàng', 'Đại Thu Hoạch'], ['Bó Hồng', 'Lọ Sen', 'Giỏ Dâu', 'Chậu Lan', 'Cây Bonsai', 'Quả Táo Vàng', 'Mật Hoa Đêm', 'Hạt Pha Lê', 'Rương Hoa', 'Vương Miện Vườn'], ['+80 XP', '+45 Xu', '+1 Sao thưởng', 'Nhân chuỗi ×1.5', 'Rơi quà Bonus', 'Cập nhật sổ 600', 'Mở cấp tiếp', 'Combo +2', 'Giữ giống gốc', 'Niềm vui lớn']],
      ['expand', '🏡', 'Mở Rộng & Quy Hoạch', ['Mở Luống', 'Nâng Cấp Đất', 'Kéo Lối Đi', 'Lắp Ống Tưới', 'Thêm Đèn Đá', 'Xây Nhà Kính', 'Mở Hồ Sen', 'Trồng Rừng Thông', 'Mở Bầu Trời', 'Mở Rừng Sao'], ['Luống 13–16', 'Luống 17–20', 'Luống 21–24', 'Khu 1–4', 'Khu 5–8', 'Khu 9–10', 'Khu 11 Địa Đàng', 'Khu 12 Ngân Hà', 'Cầu Đá', 'Đài Phun Nước'], ['+1 Ô trồng', '+10% Sản lượng', '+40 XP', '+25 Xu', 'Tăng chỗ đa dạng', 'Đẹp toàn vườn', 'Combo +1', 'Mở loài cao cấp', 'Nâng cấp cấp độ', 'Tiến độ 600']],
      ['decor', '🎀', 'Trang Trí & Hàng Rào', ['Sơn Hàng Rào', 'Gắn Đèn Lồng', 'Rải Sỏi Trắng', 'Đặt Ghế Gỗ', 'Cắm Chóng Chóng', 'Treo Chuông Gió', 'Đặt Tượng Cáo', 'Cắt Bụi Tròn', 'Dựng Cổng Vòm', 'Thắp Ánh Sao'], ['Cổng Chính', 'Góc Trái', 'Góc Phải', 'Lối Giữa', 'Viền Sau', 'Hàng Rào Trước', 'Trụ Đèn 1–4', 'Hồ Cá Koi', 'Bàn Trà', 'Khu Nghỉ Mát'], ['Mỹ quan +10', '+20 XP', '+15 Xu', 'Cộng hưởng +5%', 'Không khí chill', 'Combo +1', 'Mở ảnh chụp', 'Nhân XP nhẹ', 'Ấm áp sang trọng', 'Sáng đều 4 phía']],
      ['codex', '📖', 'Bách Khoa 600 Loài', ['Tra Cứu', 'Đọc Tên Anh', 'Đọc Tiếng Trung', 'Học Pinyin', 'Ghi Chép', 'So Sánh', 'Sưu Tập', 'Xếp Hạng', 'Triển Lãm', 'Chứng Nhận'], ['50 Loài', '100 Loài', '150 Loài', '250 Loài', '350 Loài', '450 Loài', '500 Loài', '550 Loài', '580 Loài', '600 Loài Đủ Bộ'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Bách Khoa', 'Ghi nhớ song ngữ', 'Mở khung vàng', 'Thưởng chuỗi ×2', 'Lưu cloud', 'Danh hiệu Nhà Thực Vật', 'Thăng cấp']]
    ]
  },
  tower: {
    name: 'Xây Tháp Tri Thức',
    emoji: '🏰',
    accent: '#818cf8',
    categories: [
      ['base', '🧱', 'Đặt Móng & Cột', ['Đặt Đá', 'Đúc Móng', 'Kẻ Đường', 'Cân Bằng', 'Bắt Vít', 'Ghép Mộng', 'Nén Nền', 'Đổ Bê Tông', 'Đóng Cọc', 'Khóa Móng'], ['Tầng Trệt', 'Cột Đông', 'Cột Tây', 'Cột Nam', 'Cột Bắc', 'Móng Đá Xanh', 'Sàn Cẩm Thạch', 'Trụ Pha Lê', 'Khung Thép', 'Nền Thiên Hà'], ['+25 Độ bền', 'Chống rung +15%', '+25 XP', '+15 Xu', 'Tháp thẳng tắp', 'Combo +1', 'Chịu lực tốt', 'Giảm lắc gió', 'Tăng điểm tầng', 'Sẵn sàng cao']],
      ['stack', '🏗️', 'Xếp Tầng & Cân Bằng', ['Thả Khối', 'Căn Giữa', 'Khóa Trục', 'Đo Góc', 'Đẩy Nhẹ', 'Hạ Êm', 'Xếp Đôi', 'Bắc Cầu', 'Lên Tầng', 'Nối Đỉnh'], ['Tầng 5', 'Tầng 10', 'Tầng 20', 'Tầng 35', 'Tầng 50', 'Tầng 65', 'Tầng 80', 'Tầng 90', 'Tầng 99', 'Đỉnh Tháp 100'], ['Chuẩn tâm 100%', '+30 XP', '+20 Xu', 'Mở tầng cao', 'Combo +1', '+10% Chiều cao', 'Khóa nghiêng', 'Điểm chuẩn +25', 'Thẩm mỹ đẹp', 'Vượt kỷ lục']],
      ['material', '💎', 'Vật Liệu Quý', ['Khai Thác', 'Tinh Chế', 'Đánh Bóng', 'Rèn Cứng', 'Pha Màu', 'Lắp Kính', 'Mạ Vàng', 'Khắc Chữ', 'Ghép Ngọc', 'Chế Tạo'], ['Gỗ Sồi', 'Đá Hoa Cương', 'Đồng Cổ', 'Bạc Sáng', 'Vàng Ròng', 'Lam Ngọc', 'Hồng Ngọc', 'Thạch Anh', 'Kim Cương', 'Thiên Thạch'], ['Bền +20%', '+25 XP', '+18 Xu', 'Ánh sáng đẹp', 'Combo +1', 'Trọng lượng nhẹ', 'Điểm tầng +15', 'Chống bão tốt', 'Đẳng cấp cao', 'Hiệu ứng lấp']],
      ['guard', '🛡️', 'Chống Gió & Động Đất', ['Bật Neo', 'Kẹp Chặt', 'Giằng Chéo', 'Dựng Vách', 'Giảm Chấn', 'Lắp Lò Xo', 'Chắn Bão', 'Cân Trọng', 'Gia Cố', 'Khóa Tĩnh'], ['Gió Cấp 4', 'Gió Cấp 7', 'Bão Tố', 'Rung Nhẹ', 'Động Đất Mạnh', 'Mưa Đá', 'Sóng Thần', 'Lốc Xoáy', 'Sét Đánh', 'Áp Suất Vũ Trụ'], ['Giảm lắc 35%', 'Không rơi khối', '+35 XP', '+20 Xu', 'An toàn 100%', 'Combo +1', 'Hồi 1 mạng tầng', 'Tăng điểm bền', 'Vượt thiên tai', 'Ổn định']],
      ['speed', '⚡', 'Tốc Độ & Phản Xạ', ['Thả Chuẩn', 'Bắt Nhịp', 'Bấm Nhanh', 'Khóa Thời Điểm', 'Đồng Bộ', 'Giữ Tập Trung', 'Xếp Liên Hoàn', 'Cắt Giây', 'Nạp Năng Lượng', 'Siêu Tốc'], ['Nhịp Chậm', 'Nhịp Đều', 'Nhịp Nhanh', 'Nhịp Gấp', 'Nhịp Chớp', 'Thử Thách 30s', 'Thử Thách 15s', 'Thử Thách 10s', 'Phút Vàng', 'Vô Cực'], ['+30 Điểm tốc', '+25 XP', '+15 Xu', 'Tăng combo nhanh', 'Bonus thời gian', 'Hồi 2s đồng hồ', 'Không lệch góc', 'Phản xạ sắc', '+1 Mạng nhỏ', 'Thắng nhanh']],
      ['decor', '🏮', 'Kiến Trúc & Trang Trí', ['Treo Đèn', 'Gắn Cờ', 'Trồng Hoa Ban Công', 'Mở Cửa Sổ', 'Xây Mái Vòm', 'Dựng Chuông', 'Khắc Cổ Việt', 'Thắp Neon Pastel', 'Dát Lá Vàng', 'Mở Đài Quan Sát'], ['Tầng Thư Viện', 'Ban Công Mây', 'Mái Ngói Cổ', 'Cổng Trời', 'Phòng Trăng', 'Đỉnh Pha Lê', 'Hành Lang Sao', 'Cột Rồng', 'Mái Vòm Ngọc', 'Ngọn Hải Đăng'], ['+15 Điểm đẹp', '+25 XP', '+15 Xu', 'Ánh đèn rực', 'Đẳng cấp kiến trúc', 'Combo +1', 'Lưu ảnh tháp', 'Hài hòa sáng tối', '+1 Huy hiệu', 'Mãn nhãn']],
      ['science', '📐', 'Vật Lý & Song Ngữ', ['Tính Góc', 'Đo Cao', 'Cân Lực', 'Đọc Từ', 'Dịch Câu', 'Ghép Nghĩa', 'Phát Âm', 'Giải Đố', 'Kiểm Tra', 'Chứng Minh'], ['Độ Cao', 'Trọng Tâm', 'Vật Liệu', 'Cân Bằng', 'Kiến Trúc', 'HSK 1–3', 'HSK 4–6', 'IELTS', 'TOEIC', 'VSTEP'], ['Chính xác +100%', '+40 XP', '+22 Xu', 'Nhân thưởng ×1.3', 'Xây 2 tầng liền', 'Combo +2', 'Xóa lỗi trước', 'Học từ mới', 'Tăng trí tuệ', 'Tiến độ Ải +1']],
      ['rescue', '🪄', 'Cứu Nguy & Sửa Sai', ['Kéo Lại', 'Hàn Nứt', 'Nâng Đỡ', 'Phục Hồi', 'Đặt Lại', 'Làm Phẳng', 'Dịch Tâm', 'Đỡ Bão', 'Thay Khối', 'Tái Dựng'], ['Khối Nghiêng', 'Góc Lệch', 'Vết Nứt', 'Tầng Hư', 'Cột Yếu', 'Đỉnh Lỏng', 'Khối Băng', 'Khối Nặng', 'Tầng Trống', 'Lỗi Bấm'], ['Khôi phục 100%', '+25 XP', 'Cứu cả tháp', 'Combo giữ nguyên', '+15 Xu', 'Đổi khối chuẩn', 'Hạ độ khó 10%', 'An toàn', 'Không thua oan', 'Tiếp tục']],
      ['combo', '🔥', 'Chuỗi Chuẩn Tâm', ['Đặt Chính Giữa', 'Liên Hoàn ×3', 'Liên Hoàn ×5', 'Liên Hoàn ×8', 'Liên Hoàn ×12', 'Mở Hào Quang', 'Nhân Điểm', 'Phát Sóng Vàng', 'Bứt Tốc', 'Thăng Hoa'], ['Chuỗi Nhỏ', 'Chuỗi Vừa', 'Chuỗi Cao', 'Chuỗi Vàng', 'Chuỗi Ngọc', 'Chuỗi Tím', 'Chuỗi Bạch Kim', 'Chuỗi Thiên Hà', 'Chuỗi Hoàn Hảo', 'Kỷ Lục Tháp'], ['Hệ số ×1.5', '+45 XP', '+30 Xu', 'Tự mở rộng khối', 'Sóng ánh sáng', 'Combo +2', 'Thưởng lớn', 'Vượt nhanh', 'Mốc thưởng mới', 'Ghi tên']],
      ['crown', '👑', 'Đỉnh Cao Kiến Trúc', ['Hoàn Thành', 'Vươn Tới Mây', 'Chạm Mặt Trăng', 'Vượt Tầng 50', 'Vượt Tầng 100', 'Nhận Cúp Vàng', 'Ghi Sổ Kỷ Lục', 'Mở Danh Hiệu', 'Lưu Tháp', 'Thăng Hạng'], ['Tháp Tre', 'Tháp Ngọc', 'Tháp Cổ Việt', 'Tháp Pha Lê', 'Tháp Đêm Sao', 'Tháp Cực Quang', 'Tháp Địa Ngục', 'Tháp Vũ Trụ', 'Kỳ Quan Thế Giới', 'Huyền Thoại Tháp'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Kiến Trúc', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở skin tháp', 'Quà VIP ngày', 'Đỉnh cao', 'Thăng cấp']]
    ]
  },
  maze: {
    name: 'Mê Cung Từ Vựng',
    emoji: '🧭',
    accent: '#a78bfa',
    categories: [
      ['move', '👣', 'Di Chuyển & Khám Phá', ['Bước Tiến', 'Rẽ Trái', 'Rẽ Phải', 'Lùi Lại', 'Lướt Nhanh', 'Bò Thấp', 'Vượt Bậc', 'Chạy Nối', 'Đổi Lối', 'Khám Phá'], ['Ngã Ba', 'Ngã Tư', 'Hành Lang Đá', 'Cửa Đỏ', 'Cửa Xanh', 'Đường Hầm', 'Cầu Tre', 'Lối Bí Mật', 'Sân Tròn', 'Khu Trung Tâm'], ['Mở 1 ô sáng', '+15 XP', '+10 Xu', 'Giảm sương mù', 'Đi nhanh hơn', 'Combo +1', 'Tránh ngõ cụt', 'Lưu dấu chân', 'Thêm hướng đi', 'Tìm đích nhanh']],
      ['vision', '🔦', 'Đèn Soi & Bản Đồ', ['Bật Đèn', 'Soi Xa', 'Đánh Dấu', 'Vẽ Bản Đồ', 'Ghim Vị Trí', 'Mở La Bàn', 'Phát Pháo Sáng', 'Quét Radar', 'Nhìn Xuyên', 'Xóa Sương'], ['Bán Kính 2 Ô', 'Bán Kính 4 Ô', 'Góc Tối', 'Tầng Hầm', 'Rừng Đêm', 'Bẫy Ẩn', 'Cửa Khóa', 'Rương Phụ', 'Đường Tắt', 'Toàn Mê Cung'], ['Thấy trước 3 ô', '+25 XP', '+15 Xu', 'Tránh bẫy 100%', 'Hiện đường đúng', 'Combo +1', 'Tiết kiệm bước', 'Tự động ghi nhớ', 'Ánh sáng ấm', 'Mở tầm nhìn']],
      ['key', '🔑', 'Chìa Khóa & Cánh Cửa', ['Tìm Chìa', 'Ghép Mảnh', 'Mở Khóa', 'Giải Mật Mã', 'Xoay Bánh Răng', 'Kéo Cần Gạt', 'Kích Công Tắc', 'Phá Niêm Phong', 'Hạ Cầu', 'Mở Cổng Đích'], ['Chìa Đồng', 'Chìa Bạc', 'Chìa Vàng', 'Cửa Pha Lê', 'Cửa Đá', 'Cửa Chữ Hán', 'Cửa Anh Ngữ', 'Cửa HSK', 'Cửa Thời Gian', 'Cổng Thoát Hiểm'], ['Mở lối mới', '+35 XP', '+20 Xu', 'Mở kho báu', 'Combo +2', 'Xóa tường chặn', 'Bỏ qua ngõ cụt', 'Tiến độ Ải +1', 'Tiến gần đích', 'Chìa vạn năng']],
      ['trap', '⚠️', 'Phá Bẫy & Phòng Ngừa', ['Gỡ Bẫy', 'Nhảy Qua', 'Chặn Tia', 'Dùng Khiên', 'Đóng Cửa Độc', 'Dọn Đá Lăn', 'Đóng Băng Lửa', 'Phá Mạng Nhện', 'Lách Gai', 'Thoát Hiểm'], ['Bẫy Gai', 'Hố Sập', 'Tường Sập', 'Khí Ngủ', 'Tia Điện', 'Đá Lăn', 'Cổng Ảo', 'Đường Xoay', 'Bẫy Lửa', 'Quái Tuần Tra'], ['Không mất tim', '+30 XP', '+18 Xu', 'Phá bẫy +10', 'Giữ chuỗi', 'Combo +1', 'Hồi 1 thể lực', 'Mở lối tắt', 'An toàn 100%', 'Tỉnh táo']],
      ['clue', '📜', 'Manh Mối & Từ Vựng', ['Đọc Biển', 'Dịch Gợi Ý', 'Nghe Âm Thanh', 'Ghép Chữ', 'Hỏi Hướng', 'Giải Câu Đố', 'Ghi Nhớ Từ', 'Phân Loại', 'Phát Âm', 'Suy Luận'], ['Biển Bắc', 'Biển Nam', 'Biển Đông', 'Biển Tây', 'Mật Thư Cổ', 'Từ Vựng L1–L6', 'Chữ Hán', 'IELTS', 'TOEIC', 'VSTEP'], ['Chỉ đường đúng', '+35 XP', '+20 Xu', 'Mở chìa bí mật', 'Combo +2', 'Nhớ từ lâu', 'Tránh đi nhầm', 'Nhận ngôi sao', 'Sáng suốt', 'Mở manh mối']],
      ['warp', '🌀', 'Cổng Dịch Chuyển', ['Kích Hoạt', 'Liên Kết', 'Nhảy Xuyên', 'Đổi Tầng', 'Quay Về', 'Ghim Điểm', 'Mở Khe', 'Lướt Không Gian', 'Nối Trục', 'Đáp Chuẩn'], ['Cổng A→B', 'Cổng Xanh', 'Cổng Tím', 'Cổng Gương', 'Cổng Bóng', 'Cổng Sao', 'Cổng Bạch Kim', 'Cổng Thời Gian', 'Cổng Trở Về', 'Cổng Đích'], ['Rút ngắn 50%', '+30 XP', '+18 Xu', 'Né quái nhanh', 'Bỏ qua tường dài', 'Combo +1', 'Tiết kiệm giờ', 'Hiệu ứng đẹp', 'An toàn', 'Tới nhanh']],
      ['speed', '⏱️', 'Đua Thời Gian', ['Tăng Tốc', 'Chạy Nối', 'Đóng Băng Giờ', 'Cắt Góc', 'Không Ngập Ngừng', 'Bắt Nhịp', 'Cộng Giây', 'Vượt Mốc', 'Về Đích Sớm', 'Kỷ Lục Giờ'], ['Còn 60s', 'Còn 30s', 'Còn 15s', 'Mê Cung Nhỏ', 'Mê Cung Vừa', 'Mê Cung Lớn', 'Đường Xoắn', 'Tầng Tối', 'Đường Chéo', 'Đua Siêu Tốc'], ['+8s Thời gian', '+25 XP', '+18 Xu', 'Thưởng về sớm', 'Combo +1', 'Điểm tốc +30', 'Giảm áp lực', 'Giữ chuỗi', 'Mở rương nhanh', 'Vượt chuẩn']],
      ['collect', '💰', 'Kho Báu Phụ Trong Mê Cung', ['Mở Rương', 'Nhặt Xu', 'Thu Sao', 'Đọc Sách Cổ', 'Lấy Bình Máu', 'Nhặt Đá Quý', 'Săn Gợi Ý', 'Thu Bùa', 'Đổi Quà', 'Tích Đủ'], ['Rương Gỗ', 'Rương Sắt', 'Rương Vàng', 'Sách Song Ngữ', 'Bình Hồng', 'Ngọc Lục', 'Sao Nhỏ', 'Bùa May', 'La Bàn Vàng', 'Huy Hiệu Đêm'], ['+30 Xu', '+35 XP', '+1 Gợi ý miễn phí', 'Hồi 1 tim', 'Combo +1', 'Điểm +40', 'Mở vật phẩm', 'Tích bộ sưu tập', 'Nhân thưởng', 'Giàu có']],
      ['stealth', '🥷', 'Né Quái & Giải Đố', ['Ẩn Nấp', 'Đi Rón Rén', 'Đánh Lạc Hướng', 'Thả Đèn Giả', 'Khóa Cửa Sau', 'Chạy Khỏi Vùng', 'Gây Choáng', 'Vô Hình 3s', 'Dịch Chuyển', 'Qua Mặt'], ['Bóng Ma Mực', 'Người Đá', 'Nhện Đêm', 'Dơi Gác Cổng', 'Vệ Binh Cổ', 'Sói Bóng Tối', 'Linh Hồn Mây', 'Rồng Ngủ', 'Búp Bê Máy', 'Trùm Mê Cung'], ['Thoát truy đuổi', '+40 XP', '+24 Xu', 'Không mất máu', 'Combo +2', 'Gây choáng 3s', 'Mở đường an toàn', 'Điểm thưởng cao', 'Thông minh', 'Thắng đẹp']],
      ['exit', '🏁', 'Thoát Hiểm & Huyền Thoại', ['Vượt Mê Cung', 'Không Lạc Đường', 'Phá Kỷ Lục', 'Gom Đủ Sao', 'Chinh Phục Tầng', 'Mở Cánh Đồng', 'Đoạt Vương Miện', 'Lưu Bản Đồ', 'Khắc Tên', 'Thăng Hạng'], ['Ải 1–20', 'Ải 21–40', 'Ải 41–60', 'Ải 61–80', 'Ải 81–99', 'Ải 100 Địa Ngục', 'Sương Mù Đen', 'Thế Giới Gương', 'Vua Lạc Lối', 'Bậc Thầy La Bàn'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu La Bàn', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở mê cung mới', 'Quà VIP ngày', 'Đỉnh cao', 'Thăng cấp']]
    ]
  },
  treasure: {
    name: 'Truy Tìm Kho Báu',
    emoji: '🏴‍☠️',
    accent: '#fbbf24',
    categories: [
      ['map', '🗺️', 'Giải Mã Bản Đồ Cổ', ['Soi Bản Đồ', 'Ghép Mảnh', 'Đo Tỉ Lệ', 'Đọc Ký Hiệu', 'Tìm Tọa Độ', 'Đánh Dấu X', 'Xoay La Bàn', 'Phóng To', 'Đối Chiếu', 'Giải Mã'], ['Đảo Ngọc', 'Vịnh Hoàng Hôn', 'Hang Pha Lê', 'Rừng Dừa', 'Tàu Đắm', 'Bãi Cát Trắng', 'Đỉnh Núi Lửa', 'Hồ Sương Mù', 'Lâu Đài Biển', 'Kho Báu Vua'], ['Hiện 1 vị trí X', '+25 XP', '+18 Xu', 'Đỡ đào sai', 'Combo +1', 'Tăng may mắn', 'Rút ngắn tìm kiếm', 'Mở đảo mới', 'Rõ từng ô', 'Chính xác']],
      ['dig', '⛏️', 'Đào Bới & Khai Quật', ['Cắm Xẻng', 'Đào Cát', 'Phá Đá', 'Gạt Sỏi', 'Đào Sâu', 'Đào Vòng', 'Quét Bụi', 'Mở Hầm', 'Nhấc Nắp', 'Đào Chuẩn'], ['Ô Cát Mềm', 'Ô Đá Cứng', 'Gốc Dừa', 'Chân Đá', 'Bờ Sóng', 'Miệng Hang', 'Gò Đất', 'Hố Sâu', 'Vách Núi', 'Điểm Vàng'], ['Tỉ lệ rương +20%', '+25 XP', '+20 Xu', 'Đào nhanh hơn', 'Combo +1', 'Giữ độ bền xẻng', 'Rơi đồng xu phụ', 'Tìm manh mối', 'Không tốn lượt', 'Trúng lớn']],
      ['scan', '🧲', 'Máy Dò & Quét Từ Trường', ['Quét Gần', 'Quét Xa', 'Bắt Tín Hiệu', 'Lọc Nhiễu', 'Đo Độ Sâu', 'Khoanh Vùng', 'Ghim Điểm Nóng', 'Kiểm Tra Kim Loại', 'Quét Xoáy', 'Dò Chuẩn'], ['Kim Loại Cổ', 'Vàng Ròng', 'Bạc Cũ', 'Ngọc Quý', 'Hộp Chìa', 'Rương Đôi', 'Đồng Xu Lẻ', 'Lọ Bí Mật', 'Cổ Vật', 'Kho Báu Sâu'], ['Báo nóng/lạnh chuẩn', '+30 XP', '+18 Xu', 'Mở 3 ô gần', 'Tránh đào hụt', 'Combo +1', 'Tiết kiệm lượt', 'Phát hiện bẫy', 'Định vị nhanh', 'Hiệu quả']],
      ['chest', '🎁', 'Mở Rương & Khóa Số', ['Cậy Nắp', 'Vặn Ổ Khóa', 'Tra Chìa', 'Giải Mật Số', 'Xếp Ký Tự', 'Cắt Dây', 'Chùi Bụi', 'Bật Chốt', 'Đếm Vàng', 'Mở Trọn'], ['Rương Gỗ', 'Rương Đồng', 'Rương Bạc', 'Rương Vàng', 'Rương Kim Cương', 'Rương Cổ Việt', 'Rương Pha Lê', 'Rương Huyền Bí', 'Rương Đêm Sao', 'Rương Vua Biển'], ['×2 Quà trong rương', '+45 XP', '+35 Xu', '+1 Ngôi sao', 'Rơi cổ vật hiếm', 'Combo +2', 'Bỏ qua khóa phụ', 'Hào quang vàng', 'Tràn ngập xu', 'Thắng lớn']],
      ['trap', '💣', 'Hóa Giải Bẫy Kho Báu', ['Gỡ Dây', 'Chặn Tên', 'Lách Hố', 'Đóng Nắp Độc', 'Tắt Lửa', 'Cắt Dây Bom', 'Nâng Cửa Sập', 'Khóa Đá', 'Che Mưa Axit', 'Giải Nguy'], ['Bẫy Mũi Tên', 'Cua Gác Rương', 'Bẫy Cát Lún', 'Nước Dâng', 'Bẫy Sấm', 'Chìa Giả', 'Rương Bẫy', 'Lốc Biển', 'Khí Tối', 'Lời Nguyền Cổ'], ['Bảo toàn 100% xu', '+30 XP', '+20 Xu', 'Không mất lượt', 'Combo giữ nguyên', 'Phá bẫy +15', 'Hồi 1 tim', 'An toàn', 'Tự tin đào', 'Thắng trí tuệ']],
      ['sail', '⛵', 'Vượt Sóng & Hải Trình', ['Căng Buồm', 'Lái Tàu', 'Chỉnh La Bàn', 'Tránh Đá Ngầm', 'Qua Sóng Lớn', 'Đuổi Theo Gió', 'Cập Bến', 'Thả Neo', 'Bắn Pháo Hiệu', 'Chuyển Đảo'], ['Biển Lặng', 'Eo Biển', 'Quần Đảo', 'Vùng Bão', 'Rạn San Hô', 'Hang Biển', 'Đảo Ma', 'Đảo Băng', 'Đảo Cầu Vồng', 'Đảo Thiên Hà'], ['Tiến tới đảo mới', '+30 XP', '+20 Xu', 'Tốc độ buồm +15%', 'Combo +1', 'Tránh hư tàu', 'Tiết kiệm năng lượng', 'Mở bản đồ xa', 'Tới bến sớm', 'Phiêu lưu']],
      ['relic', '🏺', 'Sưu Tập Cổ Vật Song Ngữ', ['Giám Định', 'Lau Bóng', 'Đặt Tủ Kính', 'Đọc Tên Anh', 'Đọc Chữ Hán', 'Ghi Chép Lịch Sử', 'Xếp Niên Đại', 'Định Giá', 'Trưng Bày', 'Lưu Bảo Tàng'], ['Vương Miện', 'Chuông Đồng', 'Trống Đồng', 'La Bàn Ngọc', 'Lư Hương', 'Ấn Rồng', 'Bát Cổ', 'Đồng Tiền Sao', 'Gương Thần', 'Đá Mặt Trăng'], ['+50 XP', '+30 Xu', '+1 Mục bảo tàng', 'Hệ số giá trị +10%', 'Combo +2', 'Học từ mới', 'Mở thuyết minh', 'Đẳng cấp quý hiếm', 'Đẹp toàn diện', 'Tự hào']],
      ['tool', '🧰', 'Nâng Cấp Đồ Nghề', ['Mài Xẻng', 'Tăng Pin Dò', 'Thêm Mồi', 'Khâu Túi Xu', 'Đúc Chìa', 'Sửa La Bàn', 'Thay Buồm', 'Nạp Đèn', 'Trang Bị Giáp', 'Nâng Toàn Bộ'], ['Xẻng Sắt', 'Xẻng Bạc', 'Xẻng Vàng', 'Máy Dò Pro', 'Túi Vô Cực', 'Đèn Pin Pha', 'Áo Choàng Biển', 'La Bàn Thần', 'Ống Nhòm Xa', 'Tàu Chiến Vàng'], ['+2 Lượt đào/ải', 'Tầm quét +1 ô', '+30 XP', '+20 Xu', 'Đào bền hơn', 'Combo +1', 'Tìm nhanh hơn', 'An toàn hơn', 'Tiết kiệm giờ', 'Sức mạnh mới']],
      ['combo', '🔥', 'Chuỗi Trúng Liên Tiếp', ['Đào Trúng ×2', 'Đào Trúng ×3', 'Đào Trúng ×5', 'Giải Nhanh', 'Không Trượt', 'Quét Sạch Đảo', 'Tích Hệ Số', 'Bùng Kho Báu', 'Săn Rương Đỏ', 'Mưa Vàng'], ['Đảo Nhỏ', 'Đảo Vừa', 'Đảo Lớn', 'Đảo Đêm', 'Đảo Vàng', 'Đảo Cổ', 'Đảo Tuyết', 'Đảo Dung Nham', 'Đảo Thiên Thần', 'Đảo Vô Cực'], ['Hệ số ×1.5', '+45 XP', '+40 Xu', 'Nhân đôi rương cuối', 'Combo +2', 'Sáng rực đảo', 'Thưởng lớn', 'Lên hạng nhanh', 'Phấn khích', 'Rực rỡ']],
      ['king', '👑', 'Huyền Thoại Kho Báu', ['Săn Đủ Rương', 'Phá Lời Nguyền', 'Đoạt Vương Miện', 'Lưu Hải Trình', 'Mở Kho Hoàng Gia', 'Lập Kỷ Lục', 'Nhận Cúp Biển', 'Đăng Quang', 'Chia Sẻ', 'Thăng Hạng'], ['100% Bản Đồ', '50 Rương Vàng', '100 Cổ Vật', 'Đảo Địa Ngục', 'Đảo Huyết Nguyệt', 'Đảo Tận Thế', 'Vua Hải Tặc', 'Thần Khai Quật', 'Bậc Thầy Giải Mã', 'Huyền Thoại Biển'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Thuyền Trưởng', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở đảo bí ẩn', 'Quà VIP ngày', 'Đỉnh cao', 'Thăng cấp']]
    ]
  },
  pet: {
    name: 'Nuôi Thú Cưng Thần Thoại',
    emoji: '🐾',
    accent: '#f472b6',
    categories: [
      ['feed', '🍓', 'Cho Ăn & Dinh Dưỡng', ['Chuẩn Bị', 'Đút Ăn', 'Pha Sữa', 'Cắt Trái', 'Nướng Bánh', 'Đổi Thực Đơn', 'Bồi Bổ', 'Đút Đúng Giờ', 'Chăm Đều', 'Tiệc Lớn'], ['Dâu Ngọt', 'Bánh Mochi', 'Cá Hồi', 'Táo Đỏ', 'Sữa Ấm', 'Bánh Quy Sao', 'Súp Thảo Dược', 'Mật Ong Rừng', 'Trái Cầu Vồng', 'Bánh Thần Tiên'], ['No +35%', 'Vui +15%', '+20 XP', '+12 Xu', 'Lông mượt', 'Combo +1', 'Tăng sức khỏe', 'Thú nhảy múa', 'Máu đầy', 'Lớn nhanh']],
      ['play', '🎾', 'Chơi Đùa & Vận Động', ['Ném Bóng', 'Rượt Bắt', 'Nhảy Dây', 'Chơi Đu Quay', 'Trốn Tìm', 'Lăn Lộn', 'Đuổi Bướm', 'Tập Bay', 'Chạy Công Viên', 'Lễ Hội'], ['Bóng Len', 'Diều Pastel', 'Gậy Lông', 'Vòng Tròn', 'Chuông Nhỏ', 'Cầu Trượt', 'Đệm Mây', 'Khu Rừng Xanh', 'Bãi Cỏ Mềm', 'Sân Sao Băng'], ['Vui +40%', 'Thân thiết +10', '+25 XP', '+15 Xu', 'Cười rạng rỡ', 'Combo +1', 'Tiêu năng lượng tốt', 'Động tác cute', 'Ngủ ngon hơn', 'Gắn kết']],
      ['bath', '🫧', 'Tắm Rửa & Làm Đẹp', ['Xả Nước', 'Đánh Bọt', 'Gội Đầu', 'Chải Lông', 'Sấy Ấm', 'Cắt Móng', 'Xịt Thơm', 'Đeo Nơ', 'Gắn Vòng', 'Trang Điểm'], ['Bồn Sữa', 'Bọt Cầu Vồng', 'Khăn Mềm', 'Lược Vàng', 'Máy Sấy Êm', 'Tinh Dầu Hoa', 'Nơ Hồng', 'Khăn Quàng', 'Vòng Cổ Sao', 'Vương Miện Bé'], ['Sạch 100%', 'Rạng rỡ +25%', '+25 XP', '+15 Xu', 'Hương thơm dịu', 'Combo +1', 'Thư giãn sâu', 'Ảnh chụp xinh', 'Tăng điểm đẹp', 'Chăm chút']],
      ['sleep', '🌙', 'Ngủ Nghỉ & Chữa Lành', ['Trải Đệm', 'Đắp Chăn', 'Hát Ru', 'Bật Đèn Ngủ', 'Kể Chuyện', 'Đặt Gối', 'Đo Nhiệt Độ', 'Đưa Thuốc', 'Vỗ Về', 'Chúc Ngủ Ngon'], ['Nệm Mây', 'Chăn Bông', 'Gối Thỏ', 'Đèn Trăng', 'Nhạc Hộp', 'Trà Thảo Mộc', 'Bình Nước Ấm', 'Phòng Ấm', 'Góc Yên Tĩnh', 'Giấc Mơ Sao'], ['Năng lượng 100%', 'Khỏe mạnh +30%', '+22 XP', '+12 Xu', 'Hết mệt mỏi', 'Combo +1', 'Giấc ngủ sâu', 'Tăng hồi phục', 'Dễ thương lắm', 'Bình yên']],
      ['train', '🎯', 'Huấn Luyện & Kỹ Năng', ['Dạy Ngồi', 'Dạy Bắt Tay', 'Dạy Xoay', 'Dạy Nhảy', 'Dạy Nghe Từ', 'Dạy Phát Âm', 'Dạy Đọc Chữ', 'Dạy Tới Gọi', 'Tập Trung', 'Biểu Diễn'], ['Từ Màu Sắc', 'Từ Con Vật', 'Từ Thức Ăn', 'HSK 1–2', 'HSK 3–4', 'Phản Xạ Anh', 'Chữ Hán', 'Kỹ Năng Múa', 'Kỹ Năng Bay', 'Kỹ Năng Phép'], ['Thông minh +18%', '+35 XP', '+22 Xu', 'Mở chiêu mới', 'Combo +2', 'Tăng thưởng trận', 'Hiểu lệnh ngay', 'Điểm kỹ năng +1', 'Khôn ngoan', 'Xuất sắc']],
      ['evolve', '✨', 'Tiến Hóa & Biến Hình', ['Tích Năng Lượng', 'Đánh Thức', 'Mở Ấn', 'Nở Trứng', 'Tăng Bậc', 'Tiến Hóa Nhỏ', 'Tiến Hóa Lớn', 'Thức Tỉnh Sao', 'Siêu Tiến Hóa', 'Hóa Thần Thú'], ['Cấp Ấp', 'Cấp Bé', 'Cấp Thiếu Niên', 'Cấp Trưởng Thành', 'Cấp Bạc', 'Cấp Vàng', 'Cấp Pha Lê', 'Cấp Ngân Hà', 'Cấp Phượng Hoàng', 'Cấp Huyền Thoại'], ['+1 Hình dáng mới', '+60 XP', '+40 Xu', 'Hào quang rực', 'Tăng chỉ số +30%', 'Combo +2', 'Mở cánh phép', 'Ghi sổ thú', 'Mạnh mẽ hơn', 'Lộng lẫy']],
      ['outfit', '👗', 'Tủ Đồ & Phụ Kiện', ['Mặc Áo', 'Đội Mũ', 'Đeo Kính', 'Gắn Cánh', 'Đeo Túi', 'Mang Giày', 'Thay Màu Lông', 'Đổi Khung', 'Phối Bộ', 'Trình Diễn'], ['Áo Cổ Việt', 'Mũ Phù Thủy', 'Kính Tròn', 'Cánh Thiên Thần', 'Cánh Bướm', 'Túi Ngôi Sao', 'Giày Mây', 'Khăn Len', 'Áo Choàng Đêm', 'Bộ Hoàng Gia'], ['Phong cách +20', '+25 XP', '+15 Xu', 'Tỏa sáng', 'Đổi mới mỗi ngày', 'Combo +1', 'Tăng lượt thích', 'Tạo dáng cute', 'Lưu bộ đồ', 'Độc đáo']],
      ['home', '🏠', 'Xây Nhà & Góc Cưng', ['Dọn Phòng', 'Đặt Giường', 'Bày Đồ Chơi', 'Đặt Chậu Cây', 'Treo Ảnh', 'Đổi Giấy Dán', 'Trải Thảm', 'Bày Kệ Sách', 'Mở Sân Vườn', 'Nâng Cấp Biệt Thự'], ['Phòng Pastel', 'Góc Nắng', 'Ban Công Sao', 'Khu Ăn Uống', 'Góc Tắm', 'Bếp Nhỏ', 'Nhà Cây', 'Đệm Ngủ', 'Kệ Cúp', 'Lâu Đài Thú'], ['Tiện nghi +15', '+30 XP', '+20 Xu', 'Tăng vui tự nhiên', 'Đẹp mắt', 'Combo +1', 'Hồi sức nhanh', 'Không gian ấm', 'Mở vật phẩm', 'Xịn mịn']],
      ['bond', '💖', 'Tình Cảm & Kỷ Niệm', ['Vuốt Ve', 'Ôm Nhẹ', 'Nói Yêu', 'Chụp Ảnh', 'Viết Nhật Ký', 'Tặng Hoa', 'Mở Hộp Quà', 'Kỷ Niệm Ngày', 'Hòa Nhịp', 'Tri Kỷ'], ['Tim +1', 'Tim +3', 'Tim +5', 'Ngày 1', 'Ngày 7', 'Ngày 30', 'Album Cute', 'Thiệp Chúc', 'Huy Hiệu Bạn', 'Khắc Ghi'], ['Thân thiết +20%', '+35 XP', '+22 Xu', 'Thưởng mỗi ngày', 'Combo +2', 'Bí mật mở khóa', 'Hiệu ứng tim bay', 'Lưu kỷ niệm', 'Tăng hệ số XP', 'Gắn bó']],
      ['champ', '👑', 'Hội Thi & Huyền Thoại', ['Đăng Ký Thi', 'Tỏa Sáng', 'Đạt Điểm Tuyệt Đối', 'Đoạt Giải Nhất', 'Nhận Cúp Bạc', 'Nhận Cúp Vàng', 'Lưu Sổ Vàng', 'Đăng Quang', 'Sưu Tập Đủ Thú', 'Thăng Hạng'], ['Mèo Sao', 'Cáo Trăng', 'Thỏ Mây', 'Gấu Ngọc', 'Rồng Bé', 'Kỳ Lân', 'Cún Bông', 'Chim Lạc', 'Cá Heo', 'Đại Thần Thú'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Chăm Thú', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở thú mới', 'Quà VIP ngày', 'Hoàn mỹ', 'Thăng cấp']]
    ]
  },
  brain_sprint: {
    name: 'Đấu Trường Siêu Trí Tuệ',
    emoji: '🧠',
    accent: '#fb7185',
    categories: [
      ['speed', '⚡', 'Phản Xạ Tia Chớp', ['Chốt Nhanh', 'Bấm Trước', 'Đọc Lướt', 'Nhận Diện', 'Bắt Ý', 'Khóa Đáp Án', 'Cắt Giây', 'Không Chần Chừ', 'Đáp Liên Hoàn', 'Tia Chớp'], ['Dưới 2s', 'Dưới 3s', 'Dưới 5s', 'Từ Vựng', 'Ngữ Pháp', 'Phát Âm', 'Chữ Hán', 'Pinyin', 'Dịch Nghĩa', 'Phản Hồi'], ['+40 Điểm tốc', '+25 XP', '+18 Xu', 'Combo +1', 'Tăng nhịp show', 'Bonus giây thừa', 'Ánh đèn rực', 'Đúng tức thì', 'Hưng phấn', 'Dẫn đầu']],
      ['life', '🆘', 'Quyền Trợ Giúp Trường Quay', ['50/50', 'Hỏi Khán Giả', 'Gọi Chuyên Gia', 'Đổi Câu', 'Dừng Đồng Hồ', 'Gợi Ý 1', 'Gợi Ý 2', 'Xem Ví Dụ', 'Nghe Chậm 0.75×', 'Cứu Chuỗi'], ['Câu Dễ', 'Câu Vừa', 'Câu Khó', 'Câu Bẫy', 'Câu Mốc 5', 'Câu Mốc 10', 'Câu Mốc 15', 'Câu Địa Ngục', 'Câu Cuối', 'Chung Kết'], ['Loại 2 đáp án sai', '+5s Nghĩ', '+25 XP', 'Giữ an toàn', 'Tăng xác suất đúng', 'Combo giữ nguyên', 'Gợi mở rõ ràng', 'Giảm căng thẳng', 'Học hiểu sâu', 'Tiếp tục']],
      ['listen', '🎧', 'Nghe Chuẩn Quốc Tế', ['Tập Trung Nghe', 'Nghe Lại', 'Nghe Chậm', 'Bắt Từ Khóa', 'Phân Thanh Điệu', 'Nghe Nối Âm', 'Nghe Trọng Âm', 'Bắt Ý Chính', 'So Sánh Giọng', 'Chốt Nghe'], ['Anh–Anh', 'Anh–Mỹ', 'Trung Chuẩn', 'Đối Thoại Ngắn', 'Đối Thoại Dài', 'HSK 1–3', 'HSK 4–6', 'IELTS Listening', 'TOEIC Part 1–4', 'VSTEP'], ['Chính xác +100%', '+35 XP', '+20 Xu', 'Luyện tai sắc', 'Combo +1', 'Không sập bẫy', 'Nghe mượt', 'Hiểu ngay', 'Tự tin nói', 'Điểm cao']],
      ['vocab', '📚', 'Kho Từ Siêu Tốc', ['Gọi Từ', 'Chọn Đồng Nghĩa', 'Chọn Trái Nghĩa', 'Điền Chỗ Trống', 'Ghép Cặp', 'Đoán Hình', 'Đoán Pinyin', 'Chọn Hán Tự', 'Phân Loại', 'Phản Xạ'], ['Cơ Bản', 'Thông Dụng', 'Học Thuật', 'Giao Tiếp', 'Công Sở', 'Du Lịch', 'Khoa Học', 'HSK 3.0', 'IELTS Band 8', 'Từ Khó'], ['+35 XP', '+20 Xu', 'Tăng vốn từ', 'Combo +1', 'Chống nhầm lẫn', 'Nhớ sâu', 'Điểm +30', 'Mở thẻ từ', 'Đa ngôn ngữ', 'Thông thái']],
      ['logic', '🧩', 'Suy Luận & Chống Bẫy', ['Phát Hiện Bẫy', 'Loại Trừ', 'Đối Chiếu', 'Kiểm Tra Thì', 'So Ngữ Cảnh', 'Tách Câu', 'Tìm Gốc Từ', 'Đọc Kỹ Đề', 'Bác Bỏ', 'Chốt Logic'], ['Bẫy Chính Tả', 'Bẫy Phát Âm', 'Bẫy Đồng Âm', 'Bẫy Phủ Định', 'Bẫy Thời Gian', 'Bẫy So Sánh', 'Bẫy Bị Động', 'Bẫy Giới Từ', 'Bẫy Thanh Điệu', 'Bẫy Ý Ẩn'], ['Tránh sai oan', '+40 XP', '+22 Xu', 'Combo +2', 'Tư duy phản biện', 'Tăng độ chính xác', 'Giảm lỗi lặp', 'Sáng tỏ', 'Phân tích hay', 'Cao thủ']],
      ['stage', '🎬', 'Chặng Trường Quay', ['Mở Màn', 'Vòng Khởi Động', 'Vượt Chướng Ngại', 'Tăng Tốc', 'Về Đích', 'Vòng Phụ', 'Vòng Đấu Đôi', 'Vòng Boss', 'Câu Quyết Định', 'Chung Kết'], ['Ghế Nóng', 'Ánh Đèn Sân Khấu', 'Khán Đài', 'Bảng Điểm', 'Đồng Hồ Đếm', 'Còi Vang', 'Màn LED', 'Cúp Trường Quay', 'Mic Vàng', 'Vòng Nguyệt Quế'], ['+45 XP', '+28 Xu', 'Vượt chặng', 'Combo +2', 'Thưởng mốc lớn', 'Không khí sống động', 'Mở mốc tiếp', 'Tự tin tỏa sáng', 'Ghi dấu ấn', 'Chiến thắng']],
      ['combo', '🔥', 'Chuỗi Điểm Đỉnh Cao', ['Đúng ×2', 'Đúng ×3', 'Đúng ×5', 'Đúng ×8', 'Đúng ×12', 'Không Sai', 'Siêu Nhân Điểm', 'Cháy Sân Khấu', 'Cắt Băng Đỏ', 'Kỷ Lục'], ['Mốc 1.000đ', 'Mốc 2.500đ', 'Mốc 5.000đ', 'Mốc 10.000đ', 'Mốc Bạc', 'Mốc Vàng', 'Mốc Kim Cương', 'Mốc Vũ Trụ', 'Mốc Huyền Thoại', 'Top 1'], ['Hệ số ×1.5', '+50 XP', '+35 Xu', 'Tăng tiền thưởng', 'Combo +2', 'Pháo giấy rực', 'Đẩy bảng vàng', 'Mở danh hiệu', 'Hưng phấn', 'Đỉnh cao']],
      ['review', '🔍', 'Phân Tích & Sửa Lỗi', ['Xem Giải Thích', 'Đọc Lại Đáp Án', 'Ghi Sổ Lỗi', 'Ôn Lại Câu Sai', 'So Sánh', 'Gạch Từ Mới', 'Luyện Nói Lại', 'Hiểu Bản Chất', 'Tự Chấm', 'Hoàn Thiện'], ['Lỗi Nghe', 'Lỗi Đọc', 'Lỗi Từ Vựng', 'Lỗi Ngữ Pháp', 'Lỗi Pinyin', 'Lỗi Hán Tự', 'Lỗi Tốc Độ', 'Lỗi Bẫy', 'Câu Khó', 'Câu Dài'], ['Học sâu gấp 2', '+30 XP', '+18 Xu', 'Xóa 1 lỗi yếu', 'Combo giữ vững', 'Hiểu chắc bài', 'Không lặp lại', 'Lên band nhanh', 'Vững vàng', 'Tiến bộ']],
      ['duel', '⚔️', 'Đối Kháng & Hào Quang', ['Thách Đấu', 'Dẫn Điểm', 'Gỡ Hòa', 'Vượt Mặt', 'Giữ Ngôi Đầu', 'Chốt Hạ', 'Lội Ngược Dòng', 'Khóa Chiến Thắng', 'Tôn Trọng Đối Thủ', 'Vinh Danh'], ['Bot Tập Sự', 'Bot Khá', 'Bot Giỏi', 'Bot Chuyên Gia', 'Bot Siêu Sao', 'Bot Thiên Tài', 'Bạn Cùng Phòng', 'Đội Bạn', 'Trùm Đấu Trường', 'Nhà Vô Địch'], ['+50 XP', '+30 Xu', 'Tăng hạng Elo', 'Combo +2', 'Tinh thần cao', 'Chiến thắng đẹp', 'Rinh huy hiệu', 'Lưu thành tích', 'Chơi lại ngay', 'Khẳng định']],
      ['crown', '🏆', 'Quán Quân Siêu Trí Tuệ', ['Đăng Quang', 'Nhận Cúp', 'Đội Vòng', 'Khắc Tên', 'Phá Kỷ Lục', 'Thống Trị Mùa', 'Hoàn Hảo 100%', 'Lưu Vinh Quang', 'Mở Danh Hiệu', 'Thăng Cấp'], ['Hạng Đồng', 'Hạng Bạc', 'Hạng Vàng', 'Hạng Bạch Kim', 'Hạng Kim Cương', 'Hạng Cao Thủ', 'Hạng Đại Sư', 'Hạng Thách Đấu', 'Hạng Vũ Trụ', 'Hạng Huyền Thoại'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Quán Quân', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở sân khấu mới', 'Quà VIP ngày', 'Đỉnh cao', 'Thăng cấp']]
    ]
  },
  monopoly: {
    name: 'Cờ Tỉ Phú Vũ Trụ',
    emoji: '🎲',
    accent: '#f59e0b',
    categories: [
      ['dice', '🎲', 'Xúc Xắc & Di Chuyển', ['Lắc Xúc Xắc', 'Đổ Đôi', 'Tung Mạnh', 'Bước Chuẩn', 'Bỏ Qua Thuế', 'Dịch Chuyển', 'Đi Thêm Lượt', 'Xoay Vòng', 'Vượt Trạm', 'Đáp Chuẩn'], ['1–6 Bước', '7–12 Bước', 'Ô Góc', 'Ô Cơ Hội', 'Ô Khí Vận', 'Ô Xuất Phát', 'Trạm Tàu', 'Sân Bay', 'Quảng Trường', 'Thiên Hà'], ['+1 Bước bonus', '+25 XP', '+20 Xu', 'Né ô phạt', 'Combo +1', 'Đi qua Phát nhận lương', 'Cơ hội vàng', 'Nhanh vòng', 'An toàn', 'May mắn']],
      ['buy', '🏘️', 'Mua Đất & Đầu Tư', ['Định Giá', 'Mua Độc Quyền', 'Chốt Giao Dịch', 'Ký Văn Tự', 'Gom Cặp Màu', 'Mua Trạm', 'Đấu Giá', 'Góp Vốn', 'Chiếm Ưu Thế', 'Sở Hữu'], ['Hà Nội', 'TP.HCM', 'Tokyo', 'Seoul', 'Paris', 'London', 'New York', 'Bắc Kinh', 'Singapore', 'Thành Phố Sao'], ['Tài sản +150', '+35 XP', '+25 Xu', 'Tăng tiền thuê', 'Combo +1', 'Hoàn thành bộ màu', 'Kiểm soát bản đồ', 'Lợi tức bền', 'Chốt lời', 'Giàu lên']],
      ['build', '🏙️', 'Xây Nhà & Nâng Khách Sạn', ['Xây Nhà 1', 'Xây Nhà 2', 'Xây Nhà 3', 'Xây Nhà 4', 'Lên Khách Sạn', 'Nâng Resort', 'Mở Công Viên', 'Gắn Biểu Tượng', 'Nâng Cấp Đôi', 'Kỳ Quan'], ['Đất Nâu', 'Đất Xanh Nhạt', 'Đất Hồng', 'Đất Cam', 'Đất Đỏ', 'Đất Vàng', 'Đất Lục', 'Đất Dương', 'Khu Trung Tâm', 'Đảo Vàng'], ['Tiền thuê +40%', '+45 XP', '+30 Xu', 'Thu hút khách', 'Combo +2', 'Tạo địa danh', 'Uy tín tăng', 'Áp đảo đối thủ', 'Đẹp bản đồ', 'Đế chế']],
      ['trade', '💼', 'Thu Thuế & Kinh Doanh', ['Thu Tiền Thuê', 'Phát Lương', 'Mở Cổ Phần', 'Bán Lời', 'Thế Chấp', 'Chuộc Đất', 'Trao Đổi', 'Đàm Phán', 'Tiết Kiệm', 'Cân Đối Quỹ'], ['Tiền Mặt', 'Ngân Hàng', 'Cổ Phiếu', 'Nhà Đất', 'Phí Đường', 'Thuế Đô Thị', 'Tiền Thưởng', 'Lãi Suất', 'Quỹ Dự Phòng', 'Tổng Tài Sản'], ['+60 Xu', '+30 XP', 'Không phá sản', 'Dòng tiền dương', 'Combo +1', 'Tối ưu vốn', 'Giảm phí 25%', 'Lời nhanh', 'An toàn tài chính', 'Thông thái']],
      ['card', '🃏', 'Thẻ Cơ Hội & Khí Vận', ['Rút Thẻ', 'Kích Hoạt', 'Đảo Chiều', 'Chuyển Tiền', 'Nhận Thưởng', 'Né Phạt', 'Tới Xuất Phát', 'Đi Nhà Ga', 'Đổi Vị Trí', 'Mở Thẻ Vàng'], ['Thẻ May Mắn', 'Thẻ Tăng Lương', 'Thẻ Bảo Vệ', 'Thẻ Đúp Tiền', 'Thẻ Đi Nhanh', 'Thẻ Ra Tù', 'Thẻ Xây Rẻ', 'Thẻ Thuế Nhẹ', 'Thẻ Cứu Trợ', 'Thẻ Thiên Hà'], ['+50 Xu', '+35 XP', 'Lật thế cờ', 'Combo +1', 'Bất ngờ vui', 'Giảm rủi ro', 'Nhận bonus', 'Thoát nguy', 'Thêm lượt', 'Đột phá']],
      ['quiz', '🎓', 'Giải Đề Giữ Đất', ['Trả Lời Giữ Tiền', 'Đấu Giá Bằng Từ', 'Miễn Thuế Nhờ Đúng', 'Đúp Lương', 'Phá Bẫy', 'Mở Khóa Đất', 'Xây Rẻ -25%', 'Cứu Phá Sản', 'Đấu Trí Rival', 'Chốt Đáp Án'], ['Tiếng Anh', 'Chữ Hán', 'HSK 1–3', 'HSK 4–6', 'IELTS', 'TOEIC', 'VSTEP', 'Địa Danh', 'Giao Tiếp', 'Học Thuật'], ['Giảm 25% giá mua', '+40 XP', '+28 Xu', 'Combo +2', 'Miễn 1 lần thuê', 'Học từ qua chơi', 'Giữ chuỗi thắng', 'Lật ngược', 'Vững kiến thức', 'Thông minh']],
      ['shield', '🛡️', 'Bảo Vệ & Chống Phạt', ['Mua Bảo Hiểm', 'Khóa Thẻ', 'Dựng Khiên', 'Giảm Thuế', 'Cứu Nợ', 'Chống Chiếm Đất', 'Khóa Khách Sạn', 'Hoãn Trả', 'Tái Cơ Cấu', 'Bảo Toàn'], ['Ô Phạt', 'Ô Tù', 'Ô Thuế Cao', 'Cạnh Tranh', 'Khách Sạn Lớn', 'Thẻ Bất Lợi', 'Mất Lượt', 'Bão Giá', 'Khủng Hoảng', 'Địa Ngục'], ['Giảm 50% phạt', '+30 XP', '+20 Xu', 'An toàn 1 vòng', 'Combo giữ vững', 'Không bị cướp', 'Bảo vệ bộ màu', 'Bình tĩnh xử lý', 'Ổn định', 'Vững vàng']],
      ['atlas', '🌍', 'Bản Đồ Thế Giới & Địa Danh', ['Thăm Quan', 'Check-in', 'Đọc Tên Quốc Gia', 'Tìm Cờ Nước', 'Khám Phá Văn Hóa', 'Lưu Hộ Chiếu', 'Sưu Tập Ảnh', 'Chinh Phục Châu Lục', 'Mở Tuyến Bay', 'Chủ Atlas'], ['Châu Á', 'Châu Âu', 'Châu Mỹ', 'Châu Úc', 'Châu Phi', 'Việt Nam', 'Trung Quốc', 'Anh Quốc', 'Nhật Bản', 'Pháp'], ['+35 XP', '+22 Xu', 'Đóng dấu hộ chiếu', 'Combo +1', 'Hiểu biết rộng', 'Tăng hệ số du lịch', 'Mở quốc gia mới', 'Sắc nét', 'Tự hào', 'Toàn cầu']],
      ['combo', '🔥', 'Chuỗi Độc Quyền', ['Sở Hữu 2 Bộ', 'Sở Hữu 3 Bộ', 'Sở Hữu 5 Bộ', 'Thu Thuê ×2', 'Thu Thuê ×3', 'Lượt Kép', 'Chế Ngự Bản Đồ', 'Bứt Phá Tài Sản', 'Bùng Tiền', 'Mốc Triệu Phú'], ['Vòng 1', 'Vòng 2', 'Vòng 3', 'Vòng 5', 'Vòng 10', 'Top Tài Sản', 'Tỷ Phú Mini', 'Tỷ Phú Vàng', 'Tỷ Phú Vũ Trụ', 'Đỉnh Cao'], ['Hệ số ×1.5', '+55 XP', '+45 Xu', 'Tăng thu nhập', 'Combo +2', 'Pháo giấy rực', 'Đẩy bảng giàu', 'Lên cấp nhanh', 'Áp đảo', 'Xuất sắc']],
      ['tycoon', '👑', 'Vua Tỉ Phú Vũ Trụ', ['Đăng Quang', 'Nhận Cúp Vàng', 'Mua Hết Kỳ Quan', 'Thống Trị Bản Đồ', 'Khắc Tên', 'Phá Kỷ Lục', 'Lưu Đế Chế', 'Mở Danh Hiệu', 'Vinh Danh', 'Thăng Cấp'], ['Độc Quyền Hoàn Hảo', 'Bản Đồ 4×30', 'Thử Thách Địa Ngục', 'Bậc Huyết Nguyệt', 'Bậc Tận Thế', 'Vua Đầu Tư', 'Bậc Thầy Đàm Phán', 'Nhà Du Hành', 'Tỷ Phú Học Giả', 'Huyền Thoại Cờ'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Tỉ Phú', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở bàn cờ mới', 'Quà VIP ngày', 'Đỉnh cao', 'Thăng cấp']]
    ]
  },
  memory_match: {
    name: 'Lật Thẻ Trí Nhớ 3D',
    emoji: '🃏',
    accent: '#c084fc',
    categories: [
      ['flip', '🎴', 'Lật Thẻ & Quét Nhớ', ['Lật Thẻ 1', 'Lật Thẻ 2', 'Nhớ Vị Trí', 'Ghép Đôi', 'So Hình', 'So Chữ', 'So Âm', 'Đóng Êm', 'Phản Xạ', 'Chốt Cặp'], ['Hàng 1', 'Hàng 2', 'Hàng 3', 'Góc Trái', 'Góc Phải', 'Giữa Bàn', 'Cặp Anh–Việt', 'Cặp Hán–Pinyin', 'Cặp Hình–Chữ', 'Cặp Đặc Biệt'], ['+20 XP', '+12 Xu', 'Ghi nhớ nhanh', 'Combo +1', 'Lật mượt 3D', 'Giảm nhầm cặp', 'Tích chuỗi', 'Thẻ sáng xanh', 'Sắc nét', 'Chuẩn xác']],
      ['sight', '👁️', 'Soi Bài & Gợi Ý', ['Soi 2s', 'Nhá Cặp', 'Đóng Băng Thẻ', 'Ghim Góc', 'Đánh Dấu Nghi', 'Mở Hàng Đầu', 'Mở Cột Giữa', 'Quét Màu', 'Nhớ Nhanh', 'Xác Nhận'], ['1 Cặp', '2 Cặp', 'Hàng Ngang', 'Hàng Dọc', 'Đường Chéo', 'Ô Trung Tâm', 'Thẻ Khó', 'Thẻ Mới', 'Thẻ Đảo', 'Toàn Bàn'], ['Thấy rõ vị trí', '+25 XP', '+15 Xu', 'Không bấm hụt', 'Combo giữ vững', 'Tăng tập trung', 'Tiết kiệm lượt', 'Tránh sai', 'Mở đường thắng', 'Thông minh']],
      ['audio', '🔊', 'Nghe & Ghép Phát Âm', ['Nghe Khi Lật', 'Nghe Lại', 'Nghe Chậm', 'Phân Thanh', 'Bắt Vần', 'Đọc To Theo', 'Nhớ Nhịp', 'So Trọng Âm', 'Khớp Âm', 'Hoàn Tất'], ['Từ L1–L2', 'Từ L3–L4', 'Từ L5–L6', 'Màu Sắc', 'Số Đếm', 'Sinh Học', 'HSK 1–3', 'HSK 4–6', 'IELTS', 'TOEIC'], ['Nhớ đa giác quan', '+35 XP', '+20 Xu', 'Combo +1', 'Nghe chuẩn', 'Phát âm đúng', 'Lưu lâu dài', 'Tự tin', 'Nhớ gấp đôi', 'Tuyệt vời']],
      ['speed', '⏱️', 'Đua Tốc Độ Trí Nhớ', ['Ghép Dưới 2s', 'Ghép Dưới 4s', 'Không Dừng', 'Hoàn Thành Sớm', 'Cộng Giây', 'Đóng Băng Giờ', 'Tăng Nhịp', 'Chốt Cuối', 'Vượt Mốc', 'Kỷ Lục Giây'], ['3 Cặp', '4 Cặp', '6 Cặp', '8 Cặp', '10 Cặp', 'Dưới 20s', 'Dưới 35s', 'Dưới 50s', 'Chế Độ Nhanh', 'Chế Độ Địa Ngục'], ['+5s Thời gian', '+30 XP', '+20 Xu', 'Combo +2', 'Điểm tốc +35', 'Bonus hoàn thành', 'Áp lực vui', 'Lên cấp nhanh', 'Xuất sắc', 'Siêu nhanh']],
      ['streak', '🔥', 'Chuỗi Ghép Liên Hoàn', ['Đúng ×2', 'Đúng ×3', 'Đúng ×4', 'Đúng ×6', 'Đúng ×8', 'Không Sai 1 Lần', 'Siêu Trí Nhớ', 'Ánh Sáng Đôi', 'Bùng Combo', 'Hoàn Hảo'], ['Bàn Dễ', 'Bàn Vừa', 'Bàn Khó', 'Bàn Bậc Thầy', 'Bàn HSK', 'Bàn Anh', 'Bàn Song Ngữ', 'Bàn PvP', 'Bàn Bot AI', 'Bàn Thiên Hà'], ['Hệ số ×1.5', '+45 XP', '+30 Xu', 'Thưởng lớn', 'Combo +2', 'Hiệu ứng sao', 'Giữ chuỗi', 'Chấm 3 sao', 'Rực rỡ', 'Đỉnh cao']],
      ['pvp', '⚔️', 'Đấu Online & Bot AI', ['Mở Phòng', 'Gửi Emoji', 'Cướp Điểm', 'Gỡ Hòa', 'Vượt Mặt', 'Giữ Ngôi Đầu', 'Chơi Cùng Bạn', 'Đấu Pass-Play', 'Thắng Bot', 'Bục Vinh Quang'], ['Hạng 1', 'Hạng 2', 'Hạng 3', 'Vòng Nhanh', 'Vòng Dài', 'Đấu 1v1', 'Đấu 4 Người', 'Phòng Kín', 'Bot Dễ', 'Bot Thiên Tài'], ['+50 XP', '+32 Xu', 'Tăng uy tín', 'Combo +2', 'Vui cùng bạn', 'Huy hiệu PvP', 'Rinh cúp', 'Kết nối', 'Phấn khích', 'Vô địch']],
      ['mind', '🧠', 'Rèn Luyện Não Bộ', ['Nhớ Ngắn Hạn', 'Nhớ Không Gian', 'Nhớ Hình Ảnh', 'Nhớ Ngữ Nghĩa', 'Tập Trung Sâu', 'Liên Kết', 'Phân Nhóm', 'Tự Kiểm Tra', 'Ghi Chép', 'Nâng Trí Nhớ'], ['Bộ Não Trái', 'Bộ Não Phải', 'Cặp Tương Phản', 'Cặp Đồng Nghĩa', 'Bộ Từ Chủ Đề', 'Bản Đồ Ký Ức', 'Cung Điện Nhớ', 'Nhịp Thở Đều', 'Mắt Quan Sát', 'Tinh Anh'], ['+35 XP', '+20 Xu', 'Tư duy sắc', 'Combo +1', 'Học nhẹ nhàng', 'Lưu trí nhớ dài', 'Giảm quên', 'Vững kiến thức', 'Tỉnh táo', 'Tiến bộ']],
      ['theme', '🎨', 'Bộ Thẻ & Hiệu Ứng 3D', ['Chọn Chủ Đề', 'Đổi Mặt Sau', 'Bật Lấp Lánh', 'Chọn Âm Chạm', 'Đổi Khung', 'Phóng To Chữ', 'Chỉnh Độ Chói', 'Sắp Xếp Gọn', 'Lưu Cài Đặt', 'Chiêm Ngưỡng'], ['Hoa Anh Đào', 'Vũ Trụ Tối', 'Đại Dương', 'Rừng Mơ', 'Cổ Việt', 'Lễ Hội', 'Động Vật', 'Ẩm Thực', 'Du Lịch', 'Học Thuật'], ['Mắt dịu êm', '+20 XP', '+12 Xu', 'Trải nghiệm mượt', 'Đẹp từng thẻ', 'Combo +1', 'Không mỏi mắt', 'Sắc nét 4K', 'Hài hòa', 'Sang trọng']],
      ['quest', '📋', 'Nhiệm Vụ Thẻ Ngày', ['Hoàn Thành 1 Bàn', 'Hoàn Thành 3 Bàn', 'Ghép 20 Cặp', 'Ghép 50 Cặp', 'Đọc 15 Từ', 'Học 10 Hán Tự', 'Thắng Không Sai', 'Phá Kỷ Lục', 'Nhận Rương', 'Chốt Ngày'], ['Ngày 1', 'Ngày 3', 'Ngày 7', 'Tuần 1', 'Tuần 2', 'Tháng 1', 'Mốc 100 Cặp', 'Mốc 500 Cặp', 'Mốc 1000 Cặp', 'Huy Hiệu Đều'], ['+40 XP', '+25 Xu', 'Tích chuỗi ngày', 'Combo +2', 'Quà đều đặn', 'Động lực học', 'Lưu tiến độ', 'Mở nhiệm vụ mới', 'Phát triển', 'Chăm chỉ']],
      ['master', '👑', 'Siêu Trí Nhớ Huyền Thoại', ['Qua 20 Ải', 'Qua 40 Ải', 'Qua 60 Ải', 'Qua 80 Ải', 'Qua 100 Ải', 'Đạt 300 Sao', 'Vượt Địa Ngục', 'Ghi Bảng Vàng', 'Đăng Quang', 'Thăng Cấp'], ['Tân Thủ', 'Học Viên', 'Linh Hoạt', 'Tinh Anh', 'Cao Thủ', 'Bậc Thầy', 'Đại Sư', 'Siêu Trí Tuệ', 'Thần Nhớ', 'Huyền Thoại 3D'], ['+120 XP', '+80 Xu', '+2 Sao lớn', 'Huy hiệu Siêu Nhớ', 'Tăng hệ số thưởng', 'Vinh danh', 'Mở mặt thẻ VIP', 'Quà VIP ngày', 'Hoàn mỹ', 'Thăng cấp']]
    ]
  }
};

export const ALL_GAME_100_IDS = Object.freeze(Object.keys(GAME_BLUEPRINTS));

const RARITY_BY_IDX = ['Thường', 'Thường', 'Thường', 'Thường', 'Hiếm', 'Hiếm', 'Hiếm', 'Sử Thi', 'Sử Thi', 'Huyền Thoại'];

const BUILT_CATALOG_CACHE = new Map();

/**
 * Generates EXACTLY 100 unique, richly detailed, genre-authentic actions for any of the 10 games.
 */
export function getGame100Actions(gameId) {
  const safeId = GAME_BLUEPRINTS[gameId] ? gameId : 'dino_runner';
  if (BUILT_CATALOG_CACHE.has(safeId)) {
    return BUILT_CATALOG_CACHE.get(safeId);
  }
  const bp = GAME_BLUEPRINTS[safeId];
  const actions = [];
  let seq = 1;
  bp.categories.forEach(([catId, emoji, catName, verbs, targets, effects], catIdx) => {
    for (let i = 0; i < 10; i += 1) {
      const rarity = RARITY_BY_IDX[i];
      const quizCount = rarity === 'Huyền Thoại' ? 3 : rarity === 'Sử Thi' ? 2 : 1;
      const tierReq = Math.min(100, catIdx * 8 + i * 2 + 1);
      const xpReward = 15 + catIdx * 4 + i * 8 + (rarity === 'Huyền Thoại' ? 60 : rarity === 'Sử Thi' ? 25 : 0);
      const coinReward = 8 + catIdx * 2 + i * 4 + (rarity === 'Huyền Thoại' ? 35 : rarity === 'Sử Thi' ? 14 : 0);
      actions.push({
        id: `${safeId}_a${String(seq).padStart(3, '0')}`,
        seq,
        code: `#${String(seq).padStart(3, '0')}`,
        gameId: safeId,
        categoryId: catId,
        categoryName: catName,
        emoji,
        name: `${verbs[i]} ${targets[i]}`,
        effect: effects[i],
        description: `Giải đúng ${quizCount} câu bài tập để kích hoạt "${verbs[i]} ${targets[i]}" (${effects[i]}) và cộng tiến độ qua màn.`,
        rarity,
        tierReq,
        quizCount,
        requiresQuiz: true,
        xpReward,
        coinReward,
        comboBoost: rarity === 'Huyền Thoại' ? 3 : rarity === 'Sử Thi' ? 2 : 1
      });
      seq += 1;
    }
  });
  BUILT_CATALOG_CACHE.set(safeId, actions);
  return actions;
}

export function getGame100Meta(gameId) {
  const safeId = GAME_BLUEPRINTS[gameId] ? gameId : 'dino_runner';
  const bp = GAME_BLUEPRINTS[safeId];
  return {
    gameId: safeId,
    name: bp.name,
    emoji: bp.emoji,
    accent: bp.accent,
    categories: bp.categories.map(([id, emoji, name]) => ({ id, emoji, name })),
    totalActions: 100
  };
}

export function getRequiredGateQuestions(level = 1) {
  const lv = Math.max(1, Math.min(100, Math.round(Number(level) || 1)));
  if (lv <= 10) return 3;
  if (lv <= 40) return 4;
  if (lv <= 75) return 5;
  return 6;
}

function defaultState(gameId) {
  let startLv = 1;
  if (GAME_LEVEL_ENGINES[gameId]) {
    try { startLv = getGameLevelEngine(gameId).getProgress().currentLevel || 1; } catch {}
  }
  const req = getRequiredGateQuestions(startLv);
  return {
    gameId,
    currentLevel: startLv,
    executedIds: [],
    levelGateSolved: 0,
    levelGateRequired: req,
    combo: 0,
    bestCombo: 0,
    totalActionXp: 0,
    totalActionCoins: 0,
    wrongAttempts: 0,
    levelUps: 0,
    lastExecutedId: '',
    updatedAt: Date.now()
  };
}

export function getGameActionProgress(gameId) {
  const safeId = GAME_BLUEPRINTS[gameId] ? gameId : 'dino_runner';
  const fallback = defaultState(safeId);
  if (typeof window === 'undefined') return { ...fallback, levelUpReady: false };
  try {
    const raw = window.localStorage.getItem(getStorageKey(safeId));
    if (!raw) return { ...fallback, levelUpReady: false };
    const parsed = JSON.parse(raw);
    const currentLevel = Math.max(1, Math.min(100, Number(parsed?.currentLevel) || fallback.currentLevel));
    const required = getRequiredGateQuestions(currentLevel);
    const solved = Math.max(0, Number(parsed?.levelGateSolved) || 0);
    return {
      ...fallback,
      ...parsed,
      gameId: safeId,
      currentLevel,
      executedIds: Array.isArray(parsed?.executedIds) ? parsed.executedIds : [],
      levelGateSolved: solved,
      levelGateRequired: required,
      levelUpReady: solved >= required
    };
  } catch {
    return { ...fallback, levelUpReady: false };
  }
}

function saveGameActionProgress(gameId, state) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getStorageKey(gameId), JSON.stringify({ ...state, updatedAt: Date.now() }));
    window.dispatchEvent(new CustomEvent(GAME_100_ACTIONS_UPDATED_EVENT, { detail: { gameId, state } }));
  } catch {}
}

/**
 * Mandatory quiz gate execution:
 * - Wrong answer: politely rejects, resets combo softly, NEVER unlocks action or advances gate!
 * - Correct answer: executes action, grants XP/coins/stars, increments gate progress toward next level!
 */
export function verifyAndExecuteAction(gameId, actionId, isCorrect, { awardExternal = true } = {}) {
  const safeId = GAME_BLUEPRINTS[gameId] ? gameId : 'dino_runner';
  const actions = getGame100Actions(safeId);
  const action = actions.find((a) => a.id === actionId) || actions[0];
  const prev = getGameActionProgress(safeId);

  if (!isCorrect) {
    const failed = {
      ...prev,
      combo: 0,
      wrongAttempts: (Number(prev.wrongAttempts) || 0) + 1
    };
    saveGameActionProgress(safeId, failed);
    return { ok: false, blocked: true, action, progress: { ...failed, levelUpReady: failed.levelGateSolved >= failed.levelGateRequired } };
  }

  const nextCombo = (Number(prev.combo) || 0) + (action.comboBoost || 1);
  const comboMult = 1 + Math.min(0.6, nextCombo * 0.04);
  const xpEarned = Math.round(action.xpReward * comboMult);
  const coinsEarned = Math.round(action.coinReward * comboMult);
  const alreadyDone = prev.executedIds.includes(action.id);
  const executedIds = alreadyDone ? prev.executedIds : [...prev.executedIds, action.id];
  const levelGateSolved = Math.min(prev.levelGateRequired + 2, (Number(prev.levelGateSolved) || 0) + 1);
  const levelUpReady = levelGateSolved >= prev.levelGateRequired;

  const next = {
    ...prev,
    executedIds,
    levelGateSolved,
    combo: nextCombo,
    bestCombo: Math.max(Number(prev.bestCombo) || 0, nextCombo),
    totalActionXp: (Number(prev.totalActionXp) || 0) + xpEarned,
    totalActionCoins: (Number(prev.totalActionCoins) || 0) + coinsEarned,
    lastExecutedId: action.id
  };
  saveGameActionProgress(safeId, next);

  if (awardExternal && typeof window !== 'undefined') {
    try {
      awardLearningStars?.(action.rarity === 'Huyền Thoại' ? 3 : 1, `game_action:${safeId}:${action.code}`);
      recordArenaSessionResult?.({
        gameId: safeId,
        mode: 'action_gate',
        correct: 1,
        total: 1,
        scoreDelta: xpEarned,
        coinsDelta: coinsEarned
      });
    } catch {}
  }

  return {
    ok: true,
    blocked: false,
    action,
    xpEarned,
    coinsEarned,
    isFirstTime: !alreadyDone,
    levelUpReady,
    progress: { ...next, levelUpReady }
  };
}

/**
 * HARD Mastery Gate: cannot advance stage until levelGateSolved >= levelGateRequired!
 */
export function promoteGameLevel(gameId) {
  const safeId = GAME_BLUEPRINTS[gameId] ? gameId : 'dino_runner';
  const prev = getGameActionProgress(safeId);
  if (prev.levelGateSolved < prev.levelGateRequired) {
    return {
      ok: false,
      reason: 'gate_locked',
      missing: prev.levelGateRequired - prev.levelGateSolved,
      progress: prev
    };
  }
  const nextLevel = Math.min(100, prev.currentLevel + 1);
  const nextRequired = getRequiredGateQuestions(nextLevel);
  const bonusXp = 60 + nextLevel * 4;
  const bonusCoins = 30 + nextLevel * 2;
  const next = {
    ...prev,
    currentLevel: nextLevel,
    levelGateSolved: 0,
    levelGateRequired: nextRequired,
    levelUps: (Number(prev.levelUps) || 0) + 1,
    totalActionXp: (Number(prev.totalActionXp) || 0) + bonusXp,
    totalActionCoins: (Number(prev.totalActionCoins) || 0) + bonusCoins
  };
  saveGameActionProgress(safeId, next);

  if (GAME_LEVEL_ENGINES[safeId]) {
    try { getGameLevelEngine(safeId).setCurrentLevel(nextLevel); } catch {}
  }
  if (typeof window !== 'undefined') {
    try { awardLearningStars?.(2, `game_levelup:${safeId}:${nextLevel}`); } catch {}
  }

  return {
    ok: true,
    prevLevel: prev.currentLevel,
    newLevel: nextLevel,
    bonusXp,
    bonusCoins,
    progress: { ...next, levelUpReady: false }
  };
}

export function subscribeGame100Actions(callback) {
  if (typeof window === 'undefined' || typeof callback !== 'function') return () => {};
  const handler = () => callback();
  window.addEventListener(GAME_100_ACTIONS_UPDATED_EVENT, handler);
  window.addEventListener('kids-account-switched', handler);
  return () => {
    window.removeEventListener(GAME_100_ACTIONS_UPDATED_EVENT, handler);
    window.removeEventListener('kids-account-switched', handler);
  };
}
