/**
 * fix-legacy-hsk-exams-to-chinese.mjs
 * Converts ALL 1,200 Vietnamese option strings across the 100 legacy HSK 2–3 exams
 * (`client/src/constants/hskExamsDatabase.js`) into 100% authentic Simplified Chinese (`汉字`),
 * keeping the Vietnamese meaning strictly inside `opt.vi` (revealed ONLY after answering/submitting).
 */
import fs from 'node:fs';
import path from 'node:path';

const LEGACY_ZH_MAP = {
  'Đánh răng buổi sáng': '早上刷牙',
  'Đi ngủ buổi tối': '晚上睡觉',
  'Đá bóng trên sân': '在操场踢足球',
  'Đi siêu thị mua rau': '去超市买菜',
  'Trời nắng chói chang': '晴天太阳很大',
  'Trời đang đổ mưa': '正在下雨',
  'Tuyết rơi mùa đông': '冬天下雪',
  'Gió thổi mạnh': '刮大风',
  '✔ Đúng (对 - Duì)': '对',
  '✘ Sai (错 - Cuò)': '错',
  'Mua sách ở thư viện': '在图书馆借书',
  'Khám bệnh ở viện': '在医院看病',
  'Mua táo ở siêu thị': '在超市买苹果',
  'Xem phim ở rạp': '在电影院看电影',
  'Bơi lội ở hồ bơi': '在游泳池游泳',
  'Chạy bộ buổi sáng': '早上跑步',
  'Đạp xe công viên': '在公园骑车',
  'Chơi bóng rổ cùng bạn': '和朋友打篮球',
  'Uống trà đọc báo': '喝茶看报',
  'Nấu cơm trong bếp': '在厨房做饭',
  'Nghe nhạc cổ điển': '听古典音乐',
  'Lái xe taxi': '开出租车',
  'Đội mũ len ấm áp': '戴暖和的毛线帽',
  'Mặc váy hồng xinh xắn': '穿粉色连衣裙',
  'Đi đôi giày thể thao': '穿运动鞋',
  'Đeo găng tay mùa đông': '戴冬天的手套',
  'Đi máy bay du lịch': '坐飞机旅游',
  'Đi tàu hỏa về quê': '坐火车回老家',
  'Xem gấu trúc ở sở thú': '在动物园看熊猫',
  'Đi học bằng xe buýt': '坐公交车上学',
  'Tiệc Giáng Sinh': '圣诞节聚会',
  'Tết Nguyên Đán': '春节',
  'Ngày khai giảng': '开学日',
  'Sinh nhật với bánh kem': '过生日吃蛋糕',
  'Xếp bút chì vào cặp sách': '把铅笔放进书包',
  'Đặt hoa lên bàn ăn': '把花放在餐桌上',
  'Mở máy tính làm việc': '打开电脑工作',
  'Gửi thư ở bưu điện': '在邮局寄信',
  'Hoa sen nở rộ mùa hạ': '夏天荷花盛开',
  'Lá phong đỏ rơi mùa thu': '秋天红枫叶飘落',
  'Cây thông phủ đầy tuyết': '松树上盖满白雪',
  'Cây dừa trên bãi biển': '海边椰子树',
  'Tàu ngầm lặn biển sâu': '潜艇在深海航行',
  'Xe cứu hỏa làm nhiệm vụ': '消防车执行任务',
  'Phi hành gia bay vào vũ trụ': '宇航员飞向太空',
  'Tàu cao tốc xuyên núi': '高铁穿过山洞',
  'Bắt cá ngoài đại dương': '在海上捕鱼',
  'Trồng hoa ngoài ban công': '在阳台种花',
  'Nấu ăn trong nhà hàng': '在餐厅做菜',
  'Phân loại rác tái chế': '垃圾分类回收',
  'Tham quan bảo tàng cổ vật': '参观文物博物馆',
  'Leo núi cắm trại đêm': '爬山露营',
  'Chơi đàn piano ở nhà': '在家弹钢琴',
  'Đi siêu thị mua bánh': '去超市买面包',
  'Chim cánh cụt Nam Cực': '南极企鹅',
  'Cá heo thông minh nhảy lên': '海豚跃出水面',
  'Sư tử trên thảo nguyên': '草原上的狮子',
  'Bướm chúa bay tìm mật': '蝴蝶飞去采蜜'
};

const filePath = path.resolve('client/src/constants/hskExamsDatabase.js');
let src = fs.readFileSync(filePath, 'utf8');
let replacements = 0;

for (const [viText, zhText] of Object.entries(LEGACY_ZH_MAP)) {
  const escaped = JSON.stringify(viText);
  const target = `"text": ${escaped}`;
  const replacement = `"text": ${JSON.stringify(zhText)}`;
  if (src.includes(target)) {
    const parts = src.split(target);
    replacements += parts.length - 1;
    src = parts.join(replacement);
  }
}

fs.writeFileSync(filePath, src, 'utf8');
console.log({ replacements });
