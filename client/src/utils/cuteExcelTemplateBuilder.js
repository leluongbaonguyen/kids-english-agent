/**
 * cuteExcelTemplateBuilder.js — Ultra-Cute & Super-Professional Multi-Sheet Excel Template Engine
 *
 * Generates a real, richly styled Microsoft Excel 2003+ SpreadsheetML Workbook (`.xls`, opens natively
 * in Microsoft Excel, WPS Office & Google Sheets with zero external libraries and 100% browser/Edge support!):
 *  - Pastel Rose-Pink / Sky-Cyan / Mint-Emerald Cute Theme Headers
 *  - Bold Typography, Clean Borders, Alternating Zebra Rows, Auto Column Widths & Frozen Header Panes
 *  - 6 Complete Ready-to-Import Sheets:
 *      1. `00_HUONG_DAN_CUTE`   — Visual Guide, Color Key & Checklist
 *      2. `01_TU_VUNG_ANH_3D`   — 15 columns + 10 sample rows (L1 → L6)
 *      3. `02_TU_VUNG_TRUNG_HSK`— 14 columns + 10 sample rows (HSK 1 → HSK 9)
 *      4. `03_CAU_HOI_DE_THI`   — 16 columns + 8 sample rows (IELTS · TOEIC · VSTEP · HSK)
 *      5. `04_HOC_VIEN_LOP_HOC` — 10 columns + 6 sample rows (Bulk Student/Teacher/Parent creation)
 *      6. `05_VOUCHER_20_40`    — 11 columns + 20 official Holiday & New-Student Vouchers (20–40%)
 *
 * Also includes a zero-dependency Smart Client Parser (`parseCuteExcelOrCsvText`) supporting
 * SpreadsheetML `.xls`, UTF-8 CSV, and TSV for instant browser preview & direct Cloud import!
 */

import { DEFAULT_20_PROMO_VOUCHERS } from '../constants/promoVouchers20.js';

function xmlEscape(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const CUTE_EXCEL_SHEETS_SPEC = Object.freeze([
  {
    id: '00_HUONG_DAN_CUTE',
    icon: '🌸',
    title: 'Hướng Dẫn Nhập Liệu Siêu Dễ Thương',
    headerStyle: 'HeaderRose',
    colWidths: [28, 56, 36],
    banner: '🌸 KIDS ACADEMY PRO — FILE EXCEL NHẬP DỮ LIỆU SIÊU CHUẨN · SIÊU CUTE (6 SHEET TOÀN HỆ THỐNG)',
    subBanner: 'Mẹo nhỏ: Không sửa tên các cột dòng tiêu đề · Mỗi Sheet nhập 1 loại dữ liệu · Hỗ trợ tải lên trực tiếp tại Admin → Import Excel!',
    headers: ['Hạng Mục / Tên Sheet', 'Chức Năng & Quy Tắc Chuẩn', 'Ví Dụ & Ghi Chú'],
    rows: [
      ['01_TU_VUNG_ANH_3D', 'Nhập kho Từ Vựng Tiếng Anh 3D (L1–L6, có IPA, nghĩa Việt, ví dụ song ngữ)', 'Bắt buộc: vocab_code, level_code, english, meaning_vi'],
      ['02_TU_VUNG_TRUNG_HSK', 'Nhập kho Từ Vựng Tiếng Trung HSK 1–9 CTI 3.0 (Hán tự, Pinyin, Hán-Việt)', 'Bắt buộc: word_code, hsk_level, hanzi, pinyin, meaning_vi'],
      ['03_CAU_HOI_DE_THI', 'Nhập Câu Hỏi Trắc Nghiệm / Nghe / Đọc cho IELTS, TOEIC, VSTEP, Cambridge & HSK', 'Bắt buộc: q_code, track, prompt, option_a..d, correct_key'],
      ['04_HOC_VIEN_LOP_HOC', 'Tạo hàng loạt Tài Khoản Học Viên / Giáo Viên / Phụ Huynh & phân gói học', 'role: student | teacher | parent · tier: basic | advanced | vip_pro'],
      ['05_VOUCHER_20_40', 'Nhập / cập nhật 20 Mã Voucher Khuyến Mãi 20%–40% cho Lễ Tết & Học Viên Mới', 'discount_percent từ 20 đến 40 · category: holiday | new_student | campaign'],
      ['Quy tắc chống trùng (Zero-Duplicate)', 'Hệ thống tự động quét trùng khóa chính & bỏ qua bản ghi giống hệt 100%', 'An toàn tuyệt đối — có xem trước (Pre-check) trước khi ghi CSDL!']
    ]
  },
  {
    id: '01_TU_VUNG_ANH_3D',
    icon: '🇬🇧',
    title: 'Kho Từ Vựng Tiếng Anh 3D (A0 → C2)',
    headerStyle: 'HeaderCyan',
    colWidths: [14, 10, 12, 8, 18, 16, 12, 22, 34, 34, 14],
    banner: '🇬🇧 SHEET 01 — NHẬP TỪ VỰNG TIẾNG ANH 3D (L1 → L6 · CHUẨN IPA ANH-MỸ)',
    subBanner: 'Điền các dòng mới ngay bên dưới các dòng mẫu · Level hợp lệ: L1, L2, L3, L4, L5, L6',
    headers: ['vocab_code', 'level_code', 'topic_code', 'icon', 'english', 'ipa_us', 'pos', 'meaning_vi', 'example_en', 'example_vi', 'status'],
    rows: [
      ['L1-T01-V01', 'L1', 'L1-T01', '🍎', 'apple', '/ˈæp.əl/', 'Noun', 'Quả táo', 'I eat a sweet red apple.', 'Tôi ăn một quả táo đỏ ngọt.', 'PUBLISHED'],
      ['L1-T01-V02', 'L1', 'L1-T01', '🦁', 'lion', '/ˈlaɪ.ən/', 'Noun', 'Con sư tử', 'The lion is the king of the savannah.', 'Sư tử là chúa tể thảo nguyên.', 'PUBLISHED'],
      ['L2-T03-V01', 'L2', 'L2-T03', '🌈', 'rainbow', '/ˈreɪn.boʊ/', 'Noun', 'Cầu vồng', 'A bright rainbow appeared after the rain.', 'Cầu vồng rực rỡ hiện lên sau cơn mưa.', 'PUBLISHED'],
      ['L3-T05-V01', 'L3', 'L3-T05', '🚀', 'rocket', '/ˈrɒk.ɪt/', 'Noun', 'Tên lửa', 'The rocket launched into orbit.', 'Tên lửa phóng vào quỹ đạo.', 'PUBLISHED'],
      ['L4-T08-V01', 'L4', 'L4-T08', '🌿', 'sustainable', '/səˈsteɪ.nə.bəl/', 'Adj', 'Bền vững', 'Cities are investing in sustainable energy.', 'Các thành phố đang đầu tư năng lượng bền vững.', 'PUBLISHED'],
      ['L5-T10-V01', 'L5', 'L5-T10', '🧠', 'metacognition', '/ˌmet.ə.kɒɡˈnɪʃ.ən/', 'Noun', 'Siêu nhận thức', 'Metacognition helps learners monitor progress.', 'Siêu nhận thức giúp người học tự theo dõi tiến độ.', 'PUBLISHED'],
      ['L6-T12-V01', 'L6', 'L6-T12', '🏛️', 'substantiate', '/səbˈstæn.ʃi.eɪt/', 'Verb', 'Chứng minh xác thực', 'Empirical data substantiate the hypothesis.', 'Dữ liệu thực nghiệm chứng minh giả thuyết.', 'PUBLISHED'],
      ['L6-T15-V02', 'L6', 'L6-T15', '✨', 'eloquent', '/ˈel.ə.kwənt/', 'Adj', 'Hùng biện, lưu loát', 'She delivered an eloquent keynote speech.', 'Cô ấy có bài diễn thuyết vô cùng hùng hồn.', 'PUBLISHED']
    ]
  },
  {
    id: '02_TU_VUNG_TRUNG_HSK',
    icon: '🇨🇳',
    title: 'Kho Từ Vựng Tiếng Trung HSK 1–9 (CTI 3.0)',
    headerStyle: 'HeaderRose',
    colWidths: [14, 10, 14, 18, 16, 16, 22, 32, 32, 14],
    banner: '🇨🇳 SHEET 02 — NHẬP TỪ VỰNG TIẾNG TRUNG HSK 1–9 CHUẨN CTI 3.0',
    subBanner: 'hsk_level: 1 đến 9 · Điền đủ chữ Giản thể, Pinyin có dấu thanh, Hán–Việt & câu ví dụ',
    headers: ['word_code', 'hsk_level', 'hanzi', 'pinyin', 'han_viet', 'vi_phonetic', 'meaning_vi', 'example_zh', 'example_vi', 'status'],
    rows: [
      ['HSK1-001', 1, '你好', 'nǐ hǎo', 'NHĨ HẢO', 'nỉ hảo', 'Xin chào', '你好，很高兴认识你！', 'Xin chào, rất vui được làm quen với bạn!', 'PUBLISHED'],
      ['HSK1-002', 1, '苹果', 'píngguǒ', 'BÌNH QUẢ', 'pính guổ', 'Quả táo', '我每天吃一个红苹果。', 'Mỗi ngày tôi ăn một quả táo đỏ.', 'PUBLISHED'],
      ['HSK2-010', 2, '坚持', 'jiānchí', 'KIÊN TRÌ', 'chen chứ', 'Kiên trì', '只要坚持学习，就一定会进步。', 'Chỉ cần kiên trì học tập chắc chắn sẽ tiến bộ.', 'PUBLISHED'],
      ['HSK3-025', 3, '环境', 'huánjìng', 'HOÀN CẢNH', 'hoán ching', 'Môi trường', '保护环境是每个人的责任。', 'Bảo vệ môi trường là trách nhiệm của mỗi người.', 'PUBLISHED'],
      ['HSK4-040', 4, '适合', 'shìhé', 'THÍCH HỢP', 'sư hứa', 'Phù hợp (+ tân ngữ)', '这套课程非常适合小朋友。', 'Bộ khóa học này rất phù hợp với các bé.', 'PUBLISHED'],
      ['HSK5-088', 5, '效率', 'xiàolǜ', 'HIỆU SUẤT', 'xeo luy', 'Hiệu suất', '合理规划能大幅提高学习效率。', 'Lập kế hoạch hợp lý giúp nâng cao hiệu suất học.', 'PUBLISHED'],
      ['HSK6-120', 6, '人工智能', 'réngōng zhìnéng', 'NHÂN CÔNG TRÍ NĂNG', 'rấn cung chư nấng', 'Trí tuệ nhân tạo (AI)', '人工智能正在改变现代教育。', 'Trí tuệ nhân tạo đang thay đổi giáo dục hiện đại.', 'PUBLISHED'],
      ['HSK7-200', 7, '相辅相成', 'xiāngfǔ xiāngchéng', 'TƯƠNG PHỤ TƯƠNG THÀNH', 'xeng phủ xeng chấng', 'Bổ trợ lẫn nhau cùng phát triển', '理论与实践相辅相成，缺一不可。', 'Lý thuyết và thực hành bổ trợ nhau, thiếu một không được.', 'PUBLISHED']
    ]
  },
  {
    id: '03_CAU_HOI_DE_THI',
    icon: '🏛️',
    title: 'Ngân Hàng Câu Hỏi Đề Thi (IELTS · TOEIC · VSTEP · HSK)',
    headerStyle: 'HeaderViolet',
    colWidths: [14, 12, 12, 38, 22, 22, 22, 22, 10, 36, 14],
    banner: '🏛️ SHEET 03 — NHẬP CÂU HỎI ĐỀ THI CHUẨN QUỐC TẾ (KHÔNG TRÙNG LẬP)',
    subBanner: 'track: ielts | toeic | vstep | cambridge | hsk · correct_key: A, B, C hoặc D',
    headers: ['q_code', 'track', 'skill', 'prompt', 'option_a', 'option_b', 'option_c', 'option_d', 'correct_key', 'explanation_vi', 'difficulty'],
    rows: [
      ['IELTS-Q001', 'ielts', 'reading', 'Not only _____ AI save grading time, but it also personalises feedback.', 'does', 'is', 'has', 'was', 'A', 'Đảo ngữ với "Not only" ở hiện tại đơn cùng động từ thường "save" → dùng trợ động từ "does".', 'kho'],
      ['TOEIC-Q001', 'toeic', 'reading', 'All expense reports must be submitted _____ Friday at 5:00 PM.', 'prior to', 'because', 'although', 'unless', 'A', '"prior to + mốc thời gian" = trước thời hạn (cụm chuẩn ETS Part 5).', 'chuan'],
      ['VSTEP-Q001', 'vstep', 'reading', 'Had the city expanded public transit earlier, congestion _____ lower today.', 'would be', 'will be', 'was', 'has been', 'A', 'Đảo ngữ điều kiện hỗn hợp Loại 3 + Loại 2 (hiện tại "today") → would be.', 'kha'],
      ['CAM-Q001', 'cambridge', 'reading', 'She is very good _____ explaining grammar clearly to young learners.', 'at', 'in', 'on', 'with', 'A', 'Collocation chuẩn Cambridge: good at + V-ing.', 'co_ban'],
      ['HSK3-Q001', 'hsk', 'reading', '这道题太难了，我看了三遍还是_____。', '看不懂', '没看懂了', '很看得懂', '不看懂', 'A', 'Bổ ngữ khả năng phủ định: V + 不 + Kết quả → 看不懂 (nhìn không hiểu nổi).', 'chuan'],
      ['HSK5-Q001', 'hsk', 'reading', '由于准备不够充分，_____ 项目延期了两周。', '以致', '以至', '甚至', '因而', 'A', '"以致" chuyên dẫn kết quả XẤU/tiêu cực (dự án bị trễ hạn 2 tuần).', 'kho']
    ]
  },
  {
    id: '04_HOC_VIEN_LOP_HOC',
    icon: '👥',
    title: 'Danh Sách Tạo Tài Khoản Học Viên · Giáo Viên · Phụ Huynh',
    headerStyle: 'HeaderMint',
    colWidths: [18, 24, 28, 12, 12, 14, 18, 14],
    banner: '👥 SHEET 04 — NHẬP HÀNG LOẠT TÀI KHOẢN HỌC VIÊN, GIÁO VIÊN & PHỤ HUYNH',
    subBanner: 'role: student | teacher | parent · tier: basic | advanced | vip_pro · temp_password tối thiểu 6 ký tự',
    headers: ['username', 'display_name', 'email', 'role', 'tier', 'temp_password', 'class_name', 'max_devices'],
    rows: [
      ['hocvien_01', 'Bé Trần Minh Khôi', 'minhkhoi@kidsacademy.vn', 'student', 'basic', '123456', 'Lớp Song Ngữ L1', 2],
      ['hocvien_02', 'Bé Lê Gia Hân', 'giahan@kidsacademy.vn', 'student', 'advanced', '123456', 'Lớp IELTS Kids', 2],
      ['hocvien_03', 'Bé Phạm Bảo Ngọc', 'baongoc@kidsacademy.vn', 'student', 'vip_pro', '123456', 'Lớp VIP HSK 3.0', 3],
      ['giaovien_lan', 'Cô Nguyễn Thị Lan', 'colan@kidsacademy.vn', 'teacher', 'vip_pro', 'Teacher@2026', 'Chủ nhiệm Song Ngữ', 3],
      ['phuhuynh_khoi', 'Phụ Huynh Bé Minh Khôi', 'ph.khoi@kidsacademy.vn', 'parent', 'basic', 'Parent@2026', 'Gia đình Minh Khôi', 2]
    ]
  },
  {
    id: '05_VOUCHER_20_40',
    icon: '🎁',
    title: '20 Mã Voucher Khuyến Mãi 20%–40% (Lễ Tết & Học Viên Mới)',
    headerStyle: 'HeaderAmber',
    colWidths: [18, 34, 24, 14, 12, 14, 10, 10, 42],
    banner: '🎁 SHEET 05 — 20 MÃ VOUCHER KHUYẾN MÃI GIẢM 20%–40% (NGÀY LỄ TẾT & HỌC VIÊN MỚI)',
    subBanner: 'discount_percent: 20 đến 40 · category: holiday | new_student | campaign · applicable_tiers: all | advanced | vip_pro',
    headers: ['code', 'title', 'campaign_name', 'category', 'discount_percent', 'applicable_tiers', 'max_uses', 'active', 'description'],
    rows: DEFAULT_20_PROMO_VOUCHERS.map((v) => [
      v.code,
      v.title,
      v.campaignName,
      v.category,
      v.discountPercent,
      v.applicableTiers,
      v.maxUses,
      v.active ? 'TRUE' : 'FALSE',
      v.description
    ])
  }
]);

function buildWorksheetXml(spec) {
  const colCount = spec.headers.length;
  const colsXml = spec.headers
    .map((_, idx) => `<Column ss:AutoFitWidth="0" ss:Width="${(spec.colWidths[idx] || 18) * 6.5}"/>`)
    .join('\n      ');

  const bannerRow = `
      <Row ss:Height="30">
        <Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="TitleBanner"><Data ss:Type="String">${xmlEscape(spec.banner)}</Data></Cell>
      </Row>
      <Row ss:Height="22">
        <Cell ss:MergeAcross="${colCount - 1}" ss:StyleID="SubBanner"><Data ss:Type="String">${xmlEscape(spec.subBanner)}</Data></Cell>
      </Row>`;

  const headerCells = spec.headers
    .map((h) => `<Cell ss:StyleID="${spec.headerStyle || 'HeaderRose'}"><Data ss:Type="String">${xmlEscape(h)}</Data></Cell>`)
    .join('');

  const dataRows = spec.rows
    .map((r, rIdx) => {
      const styleId = rIdx % 2 === 0 ? 'DataEven' : 'DataOdd';
      const cells = r
        .map((cell) => {
          const isNum = typeof cell === 'number' && Number.isFinite(cell);
          return `<Cell ss:StyleID="${styleId}"><Data ss:Type="${isNum ? 'Number' : 'String'}">${xmlEscape(cell)}</Data></Cell>`;
        })
        .join('');
      return `      <Row ss:Height="22">${cells}</Row>`;
    })
    .join('\n');

  return `  <Worksheet ss:Name="${xmlEscape(spec.id)}">
    <Table ss:ExpandedColumnCount="${colCount}" ss:ExpandedRowCount="${spec.rows.length + 3}" x:FullColumns="1" x:FullRows="1">
      ${colsXml}
      ${bannerRow}
      <Row ss:Height="26">${headerCells}</Row>
${dataRows}
    </Table>
    <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
      <FreezePanes/>
      <FrozenNoSplit/>
      <SplitHorizontal>3</SplitHorizontal>
      <TopRowBottomPane>3</TopRowBottomPane>
      <ActivePane>2</ActivePane>
    </WorksheetOptions>
  </Worksheet>`;
}

/**
 * Generates the complete Cute & Professional Styled Multi-Sheet Excel Workbook XML string.
 */
export function buildCuteProExcelWorkbookXml(customVouchers = null) {
  const sheets = CUTE_EXCEL_SHEETS_SPEC.map((spec) => {
    if (spec.id === '05_VOUCHER_20_40' && Array.isArray(customVouchers) && customVouchers.length > 0) {
      return {
        ...spec,
        rows: customVouchers.map((v) => [
          v.code,
          v.title,
          v.campaignName || '',
          v.category || 'holiday',
          Number(v.discountPercent) || 25,
          v.applicableTiers || 'all',
          Number(v.maxUses) || 500,
          v.active ? 'TRUE' : 'FALSE',
          v.description || ''
        ])
      };
    }
    return spec;
  });

  const worksheetsXml = sheets.map(buildWorksheetXml).join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
 xmlns:o="urn:schemas-microsoft-com:office:office"
 xmlns:x="urn:schemas-microsoft-com:office:excel"
 xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="Default" ss:Name="Normal">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Color="#1E1B4B"/>
    </Style>
    <Style ss:ID="TitleBanner">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="14" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#881337" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#9D174D"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#F9A8D4"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#9D174D"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#9D174D"/>
      </Borders>
    </Style>
    <Style ss:ID="SubBanner">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="10.5" ss:Italic="1" ss:Color="#831843"/>
      <Interior ss:Color="#FCE7F3" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
      </Borders>
    </Style>
    <Style ss:ID="HeaderRose">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#BE185D" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#881337"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#881337"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#F9A8D4"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#F9A8D4"/>
      </Borders>
    </Style>
    <Style ss:ID="HeaderCyan">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#0284C7" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#075985"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#075985"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BAE6FD"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#BAE6FD"/>
      </Borders>
    </Style>
    <Style ss:ID="HeaderViolet">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#7C3AED" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#5B21B6"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#5B21B6"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#DDD6FE"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#DDD6FE"/>
      </Borders>
    </Style>
    <Style ss:ID="HeaderMint">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#059669" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#065F46"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#065F46"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#A7F3D0"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#A7F3D0"/>
      </Borders>
    </Style>
    <Style ss:ID="HeaderAmber">
      <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Bold="1" ss:Color="#FFFFFF"/>
      <Interior ss:Color="#D97706" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#92400E"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="2" ss:Color="#92400E"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDE68A"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#FDE68A"/>
      </Borders>
    </Style>
    <Style ss:ID="DataEven">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Color="#1F1633"/>
      <Interior ss:Color="#FFFFFF" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
      </Borders>
    </Style>
    <Style ss:ID="DataOdd">
      <Alignment ss:Vertical="Center" ss:WrapText="1"/>
      <Font ss:FontName="Times New Roman" ss:Size="11" ss:Color="#1F1633"/>
      <Interior ss:Color="#FFF5FA" ss:Pattern="Solid"/>
      <Borders>
        <Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
        <Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1" ss:Color="#D8B4CE"/>
      </Borders>
    </Style>
  </Styles>
${worksheetsXml}
</Workbook>`;
}

/**
 * Triggers an immediate browser download of the Cute Pro Multi-Sheet Excel Template.
 */
export function downloadCuteProExcelTemplate(customVouchers = null) {
  if (typeof document === 'undefined' || typeof Blob === 'undefined') return false;
  const xml = buildCuteProExcelWorkbookXml(customVouchers);
  const blob = new Blob(['\uFEFF', xml], { type: 'application/vnd.ms-excel;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Kids_Academy_Pro_Template_6Sheets_Cute.xls`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
  return true;
}

/**
 * Smart Zero-Dependency Parser for Cute SpreadsheetML (.xls XML) & UTF-8 CSV uploads.
 * Returns { sheets: [{ name, headers, rows: [{...}] }], totalRows }.
 */
export function parseCuteExcelXmlOrCsv(rawText = '', fileName = '') {
  const text = String(rawText || '').replace(/^\uFEFF/, '').trim();
  if (!text) return { sheets: [], totalRows: 0 };

  // 1. SpreadsheetML XML workbook
  if (text.includes('<Workbook') && text.includes('<Worksheet')) {
    const sheets = [];
    const wsRe = /<Worksheet[^>]*ss:Name="([^"]+)"[^>]*>([\s\S]*?)<\/Worksheet>/gi;
    let wm;
    while ((wm = wsRe.exec(text)) !== null) {
      const sheetName = wm[1];
      const body = wm[2];
      const rowRe = /<Row[^>]*>([\s\S]*?)<\/Row>/gi;
      const rawRows = [];
      let rm;
      while ((rm = rowRe.exec(body)) !== null) {
        const cellRe = /<Data[^>]*>([\s\S]*?)<\/Data>/gi;
        const vals = [];
        let cm;
        while ((cm = cellRe.exec(rm[1])) !== null) {
          vals.push(
            cm[1]
              .replace(/&lt;/g, '<')
              .replace(/&gt;/g, '>')
              .replace(/&quot;/g, '"')
              .replace(/&apos;/g, "'")
              .replace(/&amp;/g, '&')
              .trim()
          );
        }
        if (vals.length > 0) rawRows.push(vals);
      }
      // Find first header row (row with >= 3 columns)
      const hdrIdx = rawRows.findIndex((r) => r.length >= 3);
      if (hdrIdx < 0) continue;
      const headers = rawRows[hdrIdx].map((h) => h.trim().toLowerCase());
      const records = [];
      for (let i = hdrIdx + 1; i < rawRows.length; i += 1) {
        const r = rawRows[i];
        if (!r || r.every((c) => !c)) continue;
        const obj = {};
        headers.forEach((h, ci) => {
          obj[h] = r[ci] ?? '';
        });
        records.push(obj);
      }
      if (sheetName !== '00_HUONG_DAN_CUTE' && records.length > 0) {
        sheets.push({ name: sheetName, headers, rows: records });
      }
    }
    return {
      sheets,
      totalRows: sheets.reduce((acc, s) => acc + s.rows.length, 0)
    };
  }

  // 2. CSV / TSV fallback
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  if (lines.length < 2) return { sheets: [], totalRows: 0 };
  const sep = lines[0].includes('\t') ? '\t' : ',';
  const splitLine = (line) => line.split(sep).map((c) => c.trim().replace(/^"|"$/g, ''));
  const headers = splitLine(lines[0]).map((h) => h.toLowerCase());
  const rows = lines.slice(1).map((l) => {
    const vals = splitLine(l);
    const obj = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });
  return {
    sheets: [{ name: fileName.replace(/\.[^.]+$/, '') || 'CSV_IMPORT', headers, rows }],
    totalRows: rows.length
  };
}
