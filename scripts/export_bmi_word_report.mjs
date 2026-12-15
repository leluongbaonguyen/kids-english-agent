#!/usr/bin/env node
/**
 * export_bmi_word_report.mjs
 * Generates a comprehensive, professionally styled Microsoft Word (.docx) BMI, Calorie,
 * 6-Zone Body Fat & Weight-Loss Master Reference & Tracking Workbook.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  HeadingLevel,
  BorderStyle,
  ShadingType,
  VerticalAlign,
  PageBreak,
  ImageRun
} from 'docx';

const OUTPUT_PATH = path.resolve('Bao_Cao_BMI_Calo_Giam_Can_Sieu_Chi_Tiet.docx');
const BODY_DIR = path.resolve('client/public/body3d');

function imgRun(filename, width, height) {
  const full = path.join(BODY_DIR, filename);
  return new ImageRun({
    data: fs.readFileSync(full),
    type: 'jpg',
    transformation: { width, height }
  });
}

function makeImgParagraph(filename, width, height, caption = '') {
  const out = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 100, after: caption ? 40 : 120 },
      children: [imgRun(filename, width, height)]
    })
  ];
  if (caption) {
    out.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 140 },
        children: [new TextRun({ text: caption, italics: true, size: 17, color: '475569', font: 'Segoe UI' })]
      })
    );
  }
  return out;
}

function buildBmiMatrixTable() {
  const heights = [];
  for (let h = 145; h <= 185; h += 5) heights.push(h);
  const weights = [];
  for (let w = 40; w <= 96; w += 4) weights.push(w);

  const headerRow = new TableRow({
    tableHeader: true,
    children: [
      makeCell('Cao \\ Nặng', { bold: true, color: COLORS.white, fill: COLORS.slateDark, align: AlignmentType.CENTER, size: 15 }),
      ...weights.map((w) => makeCell(`${w}kg`, { bold: true, color: COLORS.white, fill: COLORS.slateDark, align: AlignmentType.CENTER, size: 15 }))
    ]
  });

  const rows = heights.map((h) => {
    const hm = h / 100;
    return new TableRow({
      children: [
        makeCell(`${h} cm`, { bold: true, color: COLORS.white, fill: COLORS.primaryDark, align: AlignmentType.CENTER, size: 15 }),
        ...weights.map((w) => {
          const bmi = Number((w / (hm * hm)).toFixed(1));
          let fill = 'E0F2FE';
          let color = '0369A1';
          if (bmi >= 30) { fill = 'FFE4E6'; color = 'BE123C'; }
          else if (bmi >= 25) { fill = 'FFEDD5'; color = 'C2410C'; }
          else if (bmi >= 23) { fill = 'FEF3C7'; color = 'B45309'; }
          else if (bmi >= 18.5) { fill = 'D1FAE5'; color = '047857'; }
          return makeCell(bmi.toFixed(1), { bold: bmi >= 18.5 && bmi < 23, color, fill, align: AlignmentType.CENTER, size: 14 });
        })
      ]
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...rows]
  });
}

const COLORS = {
  primary: 'DB2777',     // Pink 600
  primaryDark: '831843', // Pink 900
  primaryBg: 'FDF2F8',   // Pink 50
  cyan: '0284C7',        // Sky 600
  cyanBg: 'F0F9FF',      // Sky 50
  emerald: '059669',     // Emerald 600
  emeraldBg: 'ECFDF5',   // Emerald 50
  amberBg: 'FFFBEB',     // Amber 50
  roseBg: 'FFF1F2',      // Rose 50
  slateDark: '0F172A',
  slateMuted: '475569',
  border: 'CBD5E1',
  zebra: 'F8FAFC',
  white: 'FFFFFF'
};

const thinBorder = { style: BorderStyle.SINGLE, size: 4, color: COLORS.border };
const cellBorders = { top: thinBorder, bottom: thinBorder, left: thinBorder, right: thinBorder };

function pTitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { before: 400, after: 160 },
    children: [
      new TextRun({ text, bold: true, size: 44, color: COLORS.primaryDark, font: 'Segoe UI' })
    ]
  });
}

function pSubtitle(text) {
  return new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 120 },
    children: [
      new TextRun({ text, size: 22, color: COLORS.slateMuted, italics: true, font: 'Segoe UI' })
    ]
  });
}

function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 320, after: 140 },
    border: { bottom: { style: BorderStyle.SINGLE, size: 12, color: COLORS.primary } },
    children: [
      new TextRun({ text, bold: true, size: 28, color: COLORS.primary, font: 'Segoe UI' })
    ]
  });
}

function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 220, after: 90 },
    children: [
      new TextRun({ text, bold: true, size: 23, color: COLORS.cyan, font: 'Segoe UI' })
    ]
  });
}

function bodyP(text, opts = {}) {
  return new Paragraph({
    spacing: { after: 100, line: 276 },
    alignment: opts.align || AlignmentType.LEFT,
    children: [
      new TextRun({
        text,
        size: opts.size || 20,
        bold: Boolean(opts.bold),
        italics: Boolean(opts.italics),
        color: opts.color || COLORS.slateDark,
        font: 'Segoe UI'
      })
    ]
  });
}

function makeCell(text, {
  bold = false,
  color = COLORS.slateDark,
  fill = COLORS.white,
  align = AlignmentType.LEFT,
  size = 18,
  widthPct
} = {}) {
  return new TableCell({
    borders: cellBorders,
    verticalAlign: VerticalAlign.CENTER,
    shading: { type: ShadingType.CLEAR, fill },
    width: widthPct ? { size: widthPct, type: WidthType.PERCENTAGE } : undefined,
    margins: { top: 80, bottom: 80, left: 100, right: 100 },
    children: [
      new Paragraph({
        alignment: align,
        spacing: { before: 0, after: 0 },
        children: [new TextRun({ text: String(text), bold, color, size, font: 'Segoe UI' })]
      })
    ]
  });
}

function makeStyledTable(headers, rows, headerFill = COLORS.primary, colWidths = []) {
  const headerRow = new TableRow({
    tableHeader: true,
    children: headers.map((h, i) =>
      makeCell(h, {
        bold: true,
        color: COLORS.white,
        fill: headerFill,
        align: AlignmentType.CENTER,
        size: 18,
        widthPct: colWidths[i]
      })
    )
  });

  const dataRows = rows.map((row, rIdx) => {
    const bg = rIdx % 2 === 1 ? COLORS.zebra : COLORS.white;
    return new TableRow({
      children: row.map((cell, cIdx) => {
        if (cell && typeof cell === 'object' && 'text' in cell) {
          return makeCell(cell.text, {
            fill: cell.fill || bg,
            bold: cell.bold,
            color: cell.color,
            align: cell.align || AlignmentType.LEFT,
            size: cell.size || 18,
            widthPct: colWidths[cIdx]
          });
        }
        return makeCell(cell, { fill: bg, size: 18, widthPct: colWidths[cIdx] });
      })
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [headerRow, ...dataRows]
  });
}

function buildIdealWeightRows() {
  const rows = [];
  for (let h = 140; h <= 190; h += 2) {
    const hm = h / 100;
    const h2 = hm * hm;
    const minNorm = (18.5 * h2).toFixed(1);
    const ideal = (21.0 * h2).toFixed(1);
    const maxNorm = (22.9 * h2).toFixed(1);
    const overMax = (24.9 * h2).toFixed(1);
    const ob1Max = (29.9 * h2).toFixed(1);
    const waistMax = Math.round(h * 0.5);
    rows.push([
      { text: `${h} cm`, bold: true, align: AlignmentType.CENTER },
      { text: `< ${minNorm} kg`, align: AlignmentType.CENTER, color: '0369A1' },
      { text: `${minNorm} – ${maxNorm} kg`, bold: true, align: AlignmentType.CENTER, fill: COLORS.emeraldBg, color: COLORS.emerald },
      { text: `${ideal} kg`, bold: true, align: AlignmentType.CENTER },
      { text: `${(23.0 * h2).toFixed(1)} – ${overMax} kg`, align: AlignmentType.CENTER, color: 'B45309' },
      { text: `${(25.0 * h2).toFixed(1)} – ${ob1Max} kg`, align: AlignmentType.CENTER, color: 'C2410C' },
      { text: `≥ ${(30.0 * h2).toFixed(1)} kg`, align: AlignmentType.CENTER, color: 'BE123C' },
      { text: `< ${waistMax} cm`, align: AlignmentType.CENTER }
    ]);
  }
  return rows;
}

const nowStr = new Intl.DateTimeFormat('vi-VN', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit'
}).format(new Date());

const doc = new Document({
  creator: 'Kids Academy Pro — BMI & Health Planner',
  title: 'Bảng Tra Cứu & Báo Cáo BMI, Calo, Giảm Cân Siêu Chi Tiết',
  description: 'Cẩm nang chuẩn WHO Châu Á, công thức BMR/TDEE/US Navy, phân bố mỡ 6 vùng và sổ theo dõi sức khỏe.',
  sections: [
    {
      properties: {
        page: {
          margin: { top: 720, right: 720, bottom: 720, left: 720 }
        }
      },
      children: [
        // COVER SECTION
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 200, after: 120 },
          children: [new TextRun({ text: 'KIDS ACADEMY PRO • HỆ THỐNG SỨC KHỎE & KẾ HOẠCH NGÀY', bold: true, size: 20, color: COLORS.cyan, font: 'Segoe UI' })]
        }),
        pTitle('BẢNG TRA CỨU & KẾ HOẠCH BMI'),
        pTitle('CALO • GIẢM CÂN SIÊU CHI TIẾT'),
        pSubtitle('Chuẩn WHO Châu Á (IDI & WPRO) • Công thức Mifflin-St Jeor • US Navy Body Fat • Phân bố mỡ 6 vùng'),
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 280 },
          children: [new TextRun({ text: `Ngày xuất bản: ${nowStr} (Giờ Việt Nam)`, size: 19, color: COLORS.slateMuted, font: 'Segoe UI' })]
        }),

        // Personal info quick fill box
        makeStyledTable(
          ['Thông Tin Hồ Sơ Cá Nhân', 'Giá Trị Của Bạn', 'Chỉ Số Mục Tiêu', 'Giá Trị Mục Tiêu'],
          [
            ['Họ và tên:', '..........................................', 'Cân nặng mục tiêu (kg):', '.................... kg'],
            ['Giới tính / Tuổi:', 'Nam / Nữ  •  ...... tuổi', 'BMI mục tiêu:', '....................'],
            ['Chiều cao (cm):', '.................... cm', 'Calo mục tiêu / ngày:', '.................... kcal'],
            ['Cân nặng hiện tại (kg):', '.................... kg', 'Tốc độ thay đổi / tuần:', '-0.5 kg / tuần'],
            ['Vòng eo / Cổ / Hông (cm):', '...... / ...... / ...... cm', 'Ngày dự kiến đạt mục tiêu:', '..... / ..... / 202...']
          ],
          COLORS.cyan,
          [24, 26, 24, 26]
        ),

        // SECTION 1: WHO ASIA CLASSIFICATION + 3D 5-STAGE BODY FIGURES
        h1('1. BẢNG PHÂN LOẠI BMI & HÌNH NGƯỜI 3D 5 MỨC THỂ TRẠNG'),
        bodyP('Công thức tính: BMI = Cân nặng (kg) ÷ [Chiều cao (m) × Chiều cao (m)]. Dưới đây là hình minh họa 3D trực quan 5 mức thể trạng chuẩn WHO Châu Á (IDI & WPRO) cho cả Nữ và Nam:'),

        ...makeImgParagraph('bmi_scale_female.jpg', 640, 360, 'Hình 1A: 5 mức thể trạng BMI 3D chuẩn WHO Châu Á — Dáng Nữ (từ trái sang phải)'),
        makeStyledTable(
          ['Thiếu cân\n< 18.5', 'Chuẩn đẹp\n18.5 – 22.9', 'Thừa cân\n23.0 – 24.9', 'Béo phì độ I\n25.0 – 29.9', 'Béo phì độ II\n≥ 30.0'],
          [[
            { text: 'Xanh dương • Dáng mảnh, cần tăng cơ', align: AlignmentType.CENTER, fill: 'E0F2FE', color: '0369A1', size: 16 },
            { text: 'Xanh ngọc • Cân đối, khỏe mạnh nhất', align: AlignmentType.CENTER, fill: 'D1FAE5', color: '047857', bold: true, size: 16 },
            { text: 'Vàng • Bắt đầu tích mỡ nhẹ', align: AlignmentType.CENTER, fill: 'FEF3C7', color: 'B45309', size: 16 },
            { text: 'Cam • Tích mỡ rõ, nên giảm 0.5kg/tuần', align: AlignmentType.CENTER, fill: 'FFEDD5', color: 'C2410C', size: 16 },
            { text: 'Hồng đỏ • Nguy cơ cao, cần lộ trình', align: AlignmentType.CENTER, fill: 'FFE4E6', color: 'BE123C', size: 16 }
          ]],
          COLORS.primary,
          [20, 20, 20, 20, 20]
        ),

        ...makeImgParagraph('bmi_scale_male.jpg', 640, 360, 'Hình 1B: 5 mức thể trạng BMI 3D chuẩn WHO Châu Á — Dáng Nam (từ trái sang phải)'),

        h2('1.0. Hình Mẫu Body 6 Múi Mục Tiêu Chuẩn Fitness (BMI 21.5–22.8 • Mỡ 10–13%)'),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('male_6pack_front.jpg', 260, 346)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mẫu 6 Múi — Mặt Trước (Vai/Ngực/Bụng)', color: '7DD3FC', bold: true, size: 17, font: 'Segoe UI' })] })
                  ]
                }),
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('male_6pack_back.jpg', 260, 346)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Mẫu 6 Múi — Mặt Sau (Lưng Chữ V V-Taper)', color: 'FCD34D', bold: true, size: 17, font: 'Segoe UI' })] })
                  ]
                })
              ]
            })
          ]
        }),

        h2('1.1. Bảng đối chiếu WHO Châu Á vs WHO Quốc Tế & Khuyến nghị'),
        makeStyledTable(
          ['Phân Loại', 'BMI Châu Á', 'BMI Quốc Tế', 'Nguy Cơ Chuyển Hóa', 'Khuyến Nghị Hành Động Chi Tiết'],
          [
            [{ text: 'Thiếu cân (Gầy)', bold: true, color: '0369A1', fill: COLORS.cyanBg }, { text: '< 18.5', align: AlignmentType.CENTER, bold: true }, { text: '< 18.5', align: AlignmentType.CENTER }, 'Thấp (nhưng dễ thiếu chất)', 'Tăng thặng dư +300 đến +500 kcal/ngày, ưu tiên đạm nạc, tinh bột tốt và tập kháng lực tăng cơ.'],
            [{ text: 'Cân đối chuẩn', bold: true, color: COLORS.emerald, fill: COLORS.emeraldBg }, { text: '18.5 – 22.9', align: AlignmentType.CENTER, bold: true }, { text: '18.5 – 24.9', align: AlignmentType.CENTER }, 'Trung bình / An toàn nhất', 'Duy trì mức calo bằng TDEE, ăn cân bằng 30/40/30, vận động 150 phút/tuần và ngủ đủ 7–8 tiếng.'],
            [{ text: 'Thừa cân (Tiền béo phì)', bold: true, color: 'B45309', fill: COLORS.amberBg }, { text: '23.0 – 24.9', align: AlignmentType.CENTER, bold: true }, { text: '25.0 – 29.9', align: AlignmentType.CENTER }, 'Bắt đầu tăng nhẹ', 'Thâm hụt nhẹ 275–500 kcal/ngày, cắt giảm đồ uống ngọt/trà sữa, đi bộ nhanh 30 phút/ngày.'],
            [{ text: 'Béo phì độ I', bold: true, color: 'C2410C', fill: COLORS.amberBg }, { text: '25.0 – 29.9', align: AlignmentType.CENTER, bold: true }, { text: '30.0 – 34.9', align: AlignmentType.CENTER }, 'Trung bình – Cao', 'Lộ trình giảm 0.5 kg/tuần (-550 kcal/ngày), tăng đạm & rau xanh, kết hợp Cardio + tập tạ nhẹ.'],
            [{ text: 'Béo phì độ II', bold: true, color: 'BE123C', fill: COLORS.roseBg }, { text: '≥ 30.0', align: AlignmentType.CENTER, bold: true }, { text: '≥ 35.0', align: AlignmentType.CENTER }, 'Cao – Cần theo dõi', 'Giảm 0.5–0.75 kg/tuần an toàn, ưu tiên bài tập ít áp lực khớp (bơi, đạp xe, đi bộ), kiểm tra sức khỏe định kỳ.']
          ],
          COLORS.primary,
          [18, 12, 12, 18, 40]
        ),

        // SECTION 2: COLOR-CODED BMI MATRIX + IDEAL WEIGHT LOOKUP TABLE
        new Paragraph({ children: [new PageBreak()] }),
        h1('2. MA TRẬN TRA CỨU BMI TÔ MÀU & CÂN NẶNG LÝ TƯỞNG'),
        h2('2.1. Ma trận BMI (Chiều cao 145 – 185 cm × Cân nặng 40 – 96 kg)'),
        bodyP('Gióng hàng ngang (Chiều cao) và cột dọc (Cân nặng) để xem ngay chỉ số BMI: Xanh dương = Thiếu cân (<18.5) • Xanh ngọc = Chuẩn đẹp (18.5–22.9) • Vàng = Thừa cân (23–24.9) • Cam = Béo phì I (25–29.9) • Hồng đỏ = Béo phì II (≥30).', { size: 18 }),
        buildBmiMatrixTable(),

        h2('2.2. Bảng tra cứu Cân nặng lý tưởng chi tiết (140 – 190 cm, cách 2 cm)'),
        bodyP('Tra nhanh cân nặng chuẩn theo chiều cao của bạn dựa trên tiêu chuẩn WHO Châu Á (BMI 18.5 – 22.9). Cột cuối cùng là ngưỡng vòng eo an toàn (WHtR < 0.50, tức Vòng eo < 1/2 Chiều cao):'),
        makeStyledTable(
          ['Chiều Cao', 'Thiếu Cân\n(<18.5)', 'Chuẩn Đẹp\n(18.5–22.9)', 'Lý Tưởng\n(BMI 21)', 'Thừa Cân\n(23–24.9)', 'Béo Phì I\n(25–29.9)', 'Béo Phì II\n(≥30)', 'Eo Chuẩn\n(<0.5×H)'],
          buildIdealWeightRows(),
          COLORS.primaryDark,
          [10, 11, 16, 10, 14, 15, 12, 12]
        ),

        // SECTION 3: BMR / TDEE / CALORIE GOALS
        new Paragraph({ children: [new PageBreak()] }),
        h1('3. CÔNG THỨC TÍNH BMR, TDEE & LỘ TRÌNH CALO CHUẨN'),
        h2('3.1. Công thức BMR (Mifflin-St Jeor — Chính xác nhất hiện nay)'),
        bodyP('• Nam:  BMR = (10 × Cân nặng kg) + (6.25 × Chiều cao cm) − (5 × Tuổi) + 5'),
        bodyP('• Nữ:   BMR = (10 × Cân nặng kg) + (6.25 × Chiều cao cm) − (5 × Tuổi) − 161'),
        bodyP('• TDEE (Tổng năng lượng tiêu hao/ngày) = BMR × Hệ số vận động (bảng dưới):'),

        makeStyledTable(
          ['Mức Độ Vận Động', 'Hệ Số', 'Mô Tả Thói Quen Hằng Ngày'],
          [
            ['Ít vận động', { text: '× 1.20', align: AlignmentType.CENTER, bold: true }, 'Ngồi học/làm việc văn phòng, rất ít hoặc không tập thể dục.'],
            ['Vận động nhẹ', { text: '× 1.375', align: AlignmentType.CENTER, bold: true }, 'Đi bộ hoặc tập thể dục nhẹ nhàng 1 – 3 buổi/tuần.'],
            ['Vận động trung bình', { text: '× 1.55', align: AlignmentType.CENTER, bold: true }, 'Tập luyện cường độ vừa phải 3 – 5 buổi/tuần.'],
            ['Năng động', { text: '× 1.725', align: AlignmentType.CENTER, bold: true }, 'Tập cường độ cao 6 – 7 buổi/tuần (gym, chạy bộ, bơi, HIIT).'],
            ['Rất năng động', { text: '× 1.90', align: AlignmentType.CENTER, bold: true }, 'Tập nặng 2 buổi/ngày hoặc lao động thể chất cường độ cao.']
          ],
          COLORS.cyan,
          [24, 14, 62]
        ),

        h2('3.2. Chọn tốc độ giảm / tăng cân (1 kg mỡ ≈ 7.700 kcal)'),
        makeStyledTable(
          ['Chế Độ Mục Tiêu', 'Thay Đổi / Tuần', 'Điều Chỉnh Calo / Ngày', 'Lưu Ý An Toàn'],
          [
            ['Giảm nhanh an toàn', { text: '-0.75 kg', align: AlignmentType.CENTER, bold: true, color: 'BE123C' }, { text: '-825 kcal', align: AlignmentType.CENTER }, 'Chỉ áp dụng khi TDEE cao; không giảm dưới ngưỡng tối thiểu.'],
            [{ text: 'Giảm cân chuẩn (Khuyên dùng)', bold: true, fill: COLORS.emeraldBg }, { text: '-0.50 kg', align: AlignmentType.CENTER, bold: true, color: COLORS.emerald, fill: COLORS.emeraldBg }, { text: '-550 kcal', align: AlignmentType.CENTER, bold: true, fill: COLORS.emeraldBg }, { text: 'Cân bằng tốt nhất giữa tốc độ giảm mỡ, giữ cơ và không bị mệt.', fill: COLORS.emeraldBg }],
            ['Giảm nhẹ bền vững', { text: '-0.25 kg', align: AlignmentType.CENTER, bold: true }, { text: '-275 kcal', align: AlignmentType.CENTER }, 'Rất dễ duy trì lâu dài, phù hợp người gần đạt cân nặng chuẩn.'],
            ['Giữ cân & Săn chắc', { text: '0.00 kg', align: AlignmentType.CENTER, bold: true }, { text: '0 kcal (Bằng TDEE)', align: AlignmentType.CENTER }, 'Giữ nguyên cân nặng, tập trung tăng cơ và giảm % mỡ cơ thể.'],
            ['Tăng cơ nhẹ', { text: '+0.25 kg', align: AlignmentType.CENTER, bold: true }, { text: '+275 kcal', align: AlignmentType.CENTER }, 'Kết hợp tập kháng lực/gym và ăn đủ 1.6–2.0g đạm/kg cân nặng.'],
            ['Tăng cân chuẩn', { text: '+0.50 kg', align: AlignmentType.CENTER, bold: true }, { text: '+550 kcal', align: AlignmentType.CENTER }, 'Phù hợp người thiếu cân (BMI < 18.5), chia làm 5–6 bữa/ngày.']
          ],
          COLORS.primary,
          [28, 16, 20, 36]
        ),
        bodyP('⚠️ NGƯỠNG AN TOÀN TỐI THIỂU: Nữ không nên ăn dưới 1.200 kcal/ngày và Nam không nên ăn dưới 1.500 kcal/ngày nếu không có giám sát của bác sĩ dinh dưỡng.', { bold: true, color: 'BE123C' }),

        // SECTION 4: MACROS & MEAL PLANS
        h1('4. BẢNG PHÂN BỔ MACRO & CHIA CALO 4 BỮA / NGÀY'),
        makeStyledTable(
          ['Mức Calo/Ngày', 'Bữa Sáng (25%)', 'Bữa Trưa (35%)', 'Bữa Tối (25%)', 'Bữa Phụ (15%)', 'Macro Chuẩn (30P / 40C / 30F)'],
          [
            [{ text: '1.200 kcal', bold: true, align: AlignmentType.CENTER }, '300 kcal', '420 kcal', '300 kcal', '180 kcal', 'Đạm 90g • Carb 120g • Béo 40g'],
            [{ text: '1.500 kcal', bold: true, align: AlignmentType.CENTER }, '375 kcal', '525 kcal', '375 kcal', '225 kcal', 'Đạm 113g • Carb 150g • Béo 50g'],
            [{ text: '1.800 kcal', bold: true, align: AlignmentType.CENTER }, '450 kcal', '630 kcal', '450 kcal', '270 kcal', 'Đạm 135g • Carb 180g • Béo 60g'],
            [{ text: '2.000 kcal', bold: true, align: AlignmentType.CENTER }, '500 kcal', '700 kcal', '500 kcal', '300 kcal', 'Đạm 150g • Carb 200g • Béo 67g'],
            [{ text: '2.200 kcal', bold: true, align: AlignmentType.CENTER }, '550 kcal', '770 kcal', '550 kcal', '330 kcal', 'Đạm 165g • Carb 220g • Béo 73g']
          ],
          COLORS.emerald,
          [15, 14, 14, 14, 13, 30]
        ),

        // SECTION 5: 6-ZONE BODY FAT & TARGETED EXERCISES + 4 ANATOMY 3D RENDERS
        new Paragraph({ children: [new PageBreak()] }),
        h1('5. BẢN ĐỒ HÌNH NGƯỜI 3D & PHÂN TÍCH MỠ 6 VÙNG CƠ THỂ'),
        bodyP('Công thức US Navy ước tính % mỡ toàn thân chuẩn xác (khi có số đo Cổ, Eo, Hông): Nam dùng log10(Eo − Cổ); Nữ dùng log10(Eo + Hông − Cổ). Không thể đốt mỡ cục bộ tại 1 điểm duy nhất mà cần thâm hụt calo toàn thân kết hợp tập săn chắc từng vùng:'),
        new Table({
          width: { size: 100, type: WidthType.PERCENTAGE },
          rows: [
            new TableRow({
              children: [
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('female_front.jpg', 150, 200)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Nữ — Mặt Trước', color: 'F9A8D4', bold: true, size: 16, font: 'Segoe UI' })] })
                  ]
                }),
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('female_back.jpg', 150, 200)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Nữ — Mặt Sau', color: 'F9A8D4', bold: true, size: 16, font: 'Segoe UI' })] })
                  ]
                }),
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('male_front.jpg', 150, 200)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Nam — Mặt Trước', color: '7DD3FC', bold: true, size: 16, font: 'Segoe UI' })] })
                  ]
                }),
                new TableCell({
                  borders: cellBorders,
                  shading: { type: ShadingType.CLEAR, fill: '070B1A' },
                  children: [
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [imgRun('male_back.jpg', 150, 200)] }),
                    new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ text: 'Nam — Mặt Sau', color: '7DD3FC', bold: true, size: 16, font: 'Segoe UI' })] })
                  ]
                })
              ]
            })
          ]
        }),
        makeStyledTable(
          ['Vùng Cơ Thể', 'Tỷ Trọng Mỡ\n(Nam / Nữ)', 'Bài Tập Trọng Tâm (3 Hiệp)', 'Mẹo Dinh Dưỡng & Sinh Hoạt'],
          [
            [{ text: 'Mặt & Cổ', bold: true }, '6% / 5%', 'Chin Lifts 15 lần, xoay cổ thư giãn, Cardio nhẹ giảm giữ nước.', 'Giảm muối buổi tối, uống đủ nước, ngủ đủ 7–8 tiếng.'],
            [{ text: 'Vai, Ngực & Lưng trên', bold: true }, '16% / 14%', 'Push-up 10–15 lần, Superman 30s, kéo dây kháng lực mở ngực.', 'Giữ thẳng lưng khi ngồi, ăn đủ đạm để vai ngực săn chắc.'],
            [{ text: 'Bụng, Eo & Nội tạng', bold: true, fill: COLORS.roseBg }, { text: '34% / 24%', bold: true, fill: COLORS.roseBg }, 'Plank 45–60s, Dead Bug / đạp xe 20 lần, HIIT hoặc đi bộ nhanh 30p.', 'Cắt đường tinh luyện, trà sữa, nước ngọt; giảm stress & ngủ sớm.'],
            [{ text: 'Bắp tay & Cánh tay', bold: true }, '11% / 11%', 'Tricep Dips 12 lần, Arm Circles 60s, nâng tạ nhẹ/chai nước 15 lần.', 'Tập đều cơ tay sau (triceps) giúp bắp tay thon gọn, không chảy xệ.'],
            [{ text: 'Hông & Mông', bold: true }, '14% / 22%', 'Glute Bridge 15 lần, Squat 15 lần, Donkey Kicks 15 lần/chân.', 'Đứng dậy đi lại 3–5 phút mỗi 1 giờ ngồi làm việc/học tập.'],
            [{ text: 'Đùi & Bắp chân', bold: true }, '19% / 24%', 'Lunges 12 lần/bên, Sumo Squat 15 lần, giãn cơ chân cuối buổi.', 'Đạp xe/đi bộ đều đặn và giãn cơ 5 phút mỗi tối trước khi ngủ.']
          ],
          COLORS.primaryDark,
          [20, 14, 34, 32]
        ),

        // SECTION 6: FOOD & EXERCISE TABLES
        new Paragraph({ children: [new PageBreak()] }),
        h1('6. BẢNG TRA CỨU MÓN ĂN VIỆT NAM & BÀI TẬP ĐỐT CALO'),
        h2('6.1. 18 Món ăn Việt Nam & Eat Clean phổ biến'),
        makeStyledTable(
          ['Tên Món Ăn (Khẩu Phần)', 'Kcal', 'Đạm (g)', 'Carb (g)', 'Béo (g)'],
          [
            ['Cơm trắng (1 chén vừa)', '200', '4.0', '44.0', '0.4'],
            ['Cơm gạo lứt (1 chén vừa)', '170', '4.0', '36.0', '1.5'],
            ['Ức gà luộc/áp chảo (150g)', '245', '46.0', '0.0', '5.5'],
            ['Trứng gà luộc (1 quả)', '75', '6.3', '0.6', '5.2'],
            ['Khoai lang luộc (1 củ 150g)', '130', '2.5', '30.0', '0.2'],
            ['Yến mạch nấu chín (1 tô)', '165', '6.0', '28.0', '3.5'],
            ['Phở bò tái (1 tô vừa)', '420', '26.0', '52.0', '11.0'],
            ['Bánh mì ốp la 2 trứng', '390', '18.0', '42.0', '16.0'],
            ['Cá hồi áp chảo (150g)', '310', '30.0', '0.0', '20.0'],
            ['Tôm hấp/luộc (150g)', '150', '32.0', '1.0', '1.5'],
            ['Đậu hũ non/trắng (150g)', '115', '12.0', '3.0', '6.5'],
            ['Thịt bò nạc xào (120g)', '240', '31.0', '2.0', '11.0'],
            ['Rau củ luộc hỗn hợp (200g)', '70', '4.0', '13.0', '0.5'],
            ['Salad trộn dầu giấm (1 đĩa)', '120', '4.0', '12.0', '6.5'],
            ['Bún chả / Bún thịt nướng (1 phần)', '510', '28.0', '58.0', '17.0'],
            ['Cơm tấm sườn bì (1 đĩa)', '620', '32.0', '70.0', '22.0'],
            ['Sữa chua không đường (1 hộp)', '65', '4.5', '6.0', '2.5'],
            ['Trà sữa ít đường (1 ly size M)', '290', '3.0', '48.0', '9.0']
          ],
          COLORS.cyan,
          [48, 13, 13, 13, 13]
        ),

        h2('6.2. 10 Bài tập đốt calo phổ biến (tính theo 30 phút tập)'),
        makeStyledTable(
          ['Bài Tập', 'Hệ Số MET', 'Người 50 kg', 'Người 60 kg', 'Người 70 kg'],
          [
            ['Đi bộ nhanh', '4.3', '108 kcal', '129 kcal', '151 kcal'],
            ['Chạy bộ nhẹ', '7.5', '188 kcal', '225 kcal', '263 kcal'],
            ['Chạy bộ nhanh', '9.8', '245 kcal', '294 kcal', '343 kcal'],
            ['Nhảy dây', '11.0', '275 kcal', '330 kcal', '385 kcal'],
            ['Đạp xe vừa phải', '6.8', '170 kcal', '204 kcal', '238 kcal'],
            ['Bơi lội', '8.0', '200 kcal', '240 kcal', '280 kcal'],
            ['Cardio / HIIT đốt mỡ', '9.2', '230 kcal', '276 kcal', '322 kcal'],
            ['Tập Gym / Tạ', '5.5', '138 kcal', '165 kcal', '193 kcal'],
            ['Yoga / Pilates', '3.2', '80 kcal', '96 kcal', '112 kcal'],
            ['Cầu lông', '5.8', '145 kcal', '174 kcal', '203 kcal']
          ],
          COLORS.emerald,
          [34, 15, 17, 17, 17]
        ),

        // SECTION 7: PRINTABLE TRACKING SHEET
        h1('7. BẢNG THEO DÕI CÂN NẶNG, BMI & SỐ ĐO 12 TUẦN'),
        bodyP('Ghi lại vào mỗi sáng Chủ Nhật (sau khi đi vệ sinh, trước khi ăn sáng) để so sánh chính xác nhất:'),
        makeStyledTable(
          ['Tuần', 'Ngày', 'Cân Nặng (kg)', 'BMI', 'Eo (cm)', 'Hông (cm)', 'Đùi (cm)', 'Thay Đổi (Δ kg)', 'Ghi Chú'],
          Array.from({ length: 12 }, (_, i) => [
            { text: `Tuần ${i + 1}`, bold: true, align: AlignmentType.CENTER },
            '.../...',
            '',
            '',
            '',
            '',
            '',
            '',
            ''
          ]),
          COLORS.primary,
          [10, 10, 13, 8, 9, 10, 9, 13, 18]
        )
      ]
    }
  ]
});

const buffer = await Packer.toBuffer(doc);
fs.writeFileSync(OUTPUT_PATH, buffer);
console.log(`✅ Đã xuất file Word thành công: ${OUTPUT_PATH} (${(buffer.length / 1024).toFixed(1)} KB)`);
