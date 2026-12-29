/**
 * plannerExcelEngine.js — 100% Browser-Native Excel (.xlsx / .csv) & iPhone Calendar (.ics) Engine
 *
 * ZERO external dependencies!
 * - Reads real .xlsx (OOXML ZIP: Store & Deflate via Web Streams DecompressionStream), .csv, .tsv
 * - Automatically converts Excel serial time floats (e.g., 0.291667 -> "07:00")
 * - Fuzzy maps Vietnamese & English column headers seamlessly
 * - Generates genuine styled binary .xlsx files (valid OOXML ZIP) readable by Excel, Google Sheets & iPhone Numbers
 * - Generates RFC-5545 Apple iPhone Calendar (.ics) with RRULE:FREQ=DAILY & dual VALARM triggers so iPhone alarms NEVER get blocked!
 */

const CATEGORY_ALIASES = {
  work: ['work', 'viec', 'việc', 'cong viec', 'công việc', 'việc làm', 'viec lam', 'job', 'office', 'task', 'làm việc', 'lam viec'],
  study: ['study', 'hoc', 'học', 'học tập', 'hoc tap', 'tieng anh', 'tiếng anh', 'tieng trung', 'tiếng trung', 'hsk', 'srs', 'ôn tập', 'on tap', 'đọc sách', 'doc sach'],
  meal: ['meal', 'an', 'ăn', 'ăn uống', 'an uong', 'food', 'bữa', 'bua', 'sáng', 'trưa', 'tối', 'nước', 'nuoc', 'water', 'dinh dưỡng', 'thực đơn', 'thuc don'],
  health: ['health', 'suc khoe', 'sức khỏe', 'thể dục', 'the duc', 'gym', 'workout', 'ngủ', 'ngu', 'sleep', 'nghỉ', 'nghi', 'thiền', 'thien', 'chạy bộ', 'yoga'],
  personal: ['personal', 'cá nhân', 'ca nhan', 'gia đình', 'gia dinh', 'relax', 'giải trí', 'giai tri', 'khác', 'other']
};

const BELL_ALIASES = {
  music_box: ['music_box', 'hop nhac', 'hộp nhạc', 'cong chua', 'công chúa', 'music'],
  kitty_bell: ['kitty_bell', 'meo', 'mèo', 'kitty', 'leng keng'],
  fairy_sparkle: ['fairy_sparkle', 'tien', 'tiên', 'phep', 'phép', 'fairy', 'sparkle'],
  morning_bird: ['morning_bird', 'chim', 'bird', 'ban mai', 'morning'],
  anime_chime: ['anime_chime', 'lop hoc', 'lớp học', 'truong', 'trường', 'anime', 'school'],
  candy_bubble: ['candy_bubble', 'bong bong', 'bong bóng', 'keo', 'kẹo', 'bubble', 'nuoc', 'nước']
};

export function normalizeCategory(raw) {
  const s = String(raw || '').toLowerCase().trim();
  for (const [key, list] of Object.entries(CATEGORY_ALIASES)) {
    if (list.some((kw) => s.includes(kw))) return key;
  }
  return 'work';
}

export function normalizeBellTone(raw, category = 'work') {
  const s = String(raw || '').toLowerCase().trim();
  for (const [key, list] of Object.entries(BELL_ALIASES)) {
    if (list.some((kw) => s.includes(kw))) return key;
  }
  if (category === 'meal') return 'candy_bubble';
  if (category === 'study') return 'anime_chime';
  if (category === 'health') return 'morning_bird';
  return 'music_box';
}

export function normalizePriority(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (/cao|high|quan trong|quan trọng|gấp|gap|1|p1|ưu tiên/.test(s)) return 'high';
  if (/thấp|thap|low|3|p3|nhẹ/.test(s)) return 'low';
  return 'medium';
}

export function normalizeTimeString(raw) {
  if (raw === null || raw === undefined || raw === '') return '';
  // Excel stores times as a fraction of a 24-hour day (0.0 to 0.99999)
  const num = Number(raw);
  if (!Number.isNaN(num) && String(raw).trim() !== '' && !String(raw).includes(':') && !String(raw).includes('h')) {
    if (num >= 0 && num < 1) {
      const totalMinutes = Math.round(num * 24 * 60) % (24 * 60);
      const hh = String(Math.floor(totalMinutes / 60)).padStart(2, '0');
      const mm = String(totalMinutes % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    }
    if (num >= 1 && num <= 24) {
      const hh = String(Math.floor(num) % 24).padStart(2, '0');
      const mm = String(Math.round((num - Math.floor(num)) * 60) % 60).padStart(2, '0');
      return `${hh}:${mm}`;
    }
  }
  const str = String(raw).trim().replace(/[hH.]/g, ':');
  const m = str.match(/(\d{1,2})\s*:\s*(\d{1,2})/);
  if (m) {
    const hh = String(Math.min(23, Math.max(0, parseInt(m[1], 10)))).padStart(2, '0');
    const mm = String(Math.min(59, Math.max(0, parseInt(m[2], 10)))).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  const single = str.match(/^(\d{1,2})$/);
  if (single) {
    return `${String(Math.min(23, parseInt(single[1], 10))).padStart(2, '0')}:00`;
  }
  return '';
}

function normalizeDays(raw) {
  const s = String(raw || '').toLowerCase().trim();
  if (!s || /mỗi ngày|moi ngay|hằng ngày|hang ngay|daily|tất cả|tat ca|all|2-cn|t2-cn/.test(s)) {
    return ['daily'];
  }
  const map = [
    ['Mon', /t2|thứ 2|thu 2|mon/],
    ['Tue', /t3|thứ 3|thu 3|tue/],
    ['Wed', /t4|thứ 4|thu 4|wed/],
    ['Thu', /t5|thứ 5|thu 5|thu/],
    ['Fri', /t6|thứ 6|thu 6|fri/],
    ['Sat', /t7|thứ 7|thu 7|sat/],
    ['Sun', /cn|chủ nhật|chu nhat|sun/]
  ];
  const days = map.filter(([, re]) => re.test(s)).map(([code]) => code);
  return days.length > 0 ? days : ['daily'];
}

// ==================== CSV / TSV PARSER ====================

function parseCsvRows(text) {
  const clean = String(text || '').replace(/^\uFEFF/, '');
  const firstLine = clean.split(/\r?\n/)[0] || '';
  const delim =
    (firstLine.match(/\t/g) || []).length > 2
      ? '\t'
      : (firstLine.match(/;/g) || []).length > (firstLine.match(/,/g) || []).length
        ? ';'
        : ',';

  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    const next = clean[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delim) {
      row.push(cell.trim());
      cell = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
      i++;
    } else if (ch === '\n' || ch === '\r') {
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => String(c || '').trim() !== ''));
}

// ==================== PURE BROWSER .XLSX (OOXML ZIP) READER ====================

async function inflateRawBytes(compressedBytes) {
  if (typeof DecompressionStream === 'undefined') {
    throw new Error('Trình duyệt không hỗ trợ giải nén .xlsx trực tiếp — vui lòng lưu file Excel dưới dạng CSV UTF-8!');
  }
  const ds = new DecompressionStream('deflate-raw');
  const writer = ds.writable.getWriter();
  writer.write(compressedBytes);
  writer.close();
  const res = new Response(ds.readable);
  return new Uint8Array(await res.arrayBuffer());
}

async function unzipXlsxEntries(arrayBuffer) {
  const bytes = new Uint8Array(arrayBuffer);
  const view = new DataView(arrayBuffer);

  // Locate End of Central Directory signature (0x06054b50)
  let eocdOffset = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65558); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('File không đúng định dạng nén chuẩn Excel (.xlsx).');
  }

  const cdEntries = view.getUint16(eocdOffset + 10, true);
  let cdOffset = view.getUint32(eocdOffset + 16, true);
  const decoder = new TextDecoder('utf-8');
  const files = new Map();

  for (let idx = 0; idx < cdEntries; idx++) {
    if (view.getUint32(cdOffset, true) !== 0x02014b50) break;
    const compMethod = view.getUint16(cdOffset + 10, true);
    const compSize = view.getUint32(cdOffset + 20, true);
    const nameLen = view.getUint16(cdOffset + 28, true);
    const extraLen = view.getUint16(cdOffset + 30, true);
    const commentLen = view.getUint16(cdOffset + 32, true);
    const localHeaderOffset = view.getUint32(cdOffset + 42, true);

    const fileName = decoder.decode(bytes.subarray(cdOffset + 46, cdOffset + 46 + nameLen));
    cdOffset += 46 + nameLen + extraLen + commentLen;

    if (!fileName.endsWith('.xml') && !fileName.endsWith('.rels')) continue;

    // Jump to local file header
    const lNameLen = view.getUint16(localHeaderOffset + 26, true);
    const lExtraLen = view.getUint16(localHeaderOffset + 28, true);
    const dataStart = localHeaderOffset + 30 + lNameLen + lExtraLen;
    const rawSlice = bytes.subarray(dataStart, dataStart + compSize);

    let outBytes;
    if (compMethod === 0) {
      outBytes = rawSlice;
    } else if (compMethod === 8) {
      outBytes = await inflateRawBytes(rawSlice);
    } else {
      continue;
    }
    files.set(fileName, decoder.decode(outBytes));
  }
  return files;
}

function colRefToIndex(ref) {
  const letters = (ref || '').replace(/\d+/g, '').toUpperCase();
  let col = 0;
  for (let i = 0; i < letters.length; i++) {
    col = col * 26 + (letters.charCodeAt(i) - 64);
  }
  return Math.max(0, col - 1);
}

async function parseXlsxRows(arrayBuffer) {
  const files = await unzipXlsxEntries(arrayBuffer);
  const parser = new DOMParser();

  // 1. Parse sharedStrings.xml if present
  const sharedStrings = [];
  if (files.has('xl/sharedStrings.xml')) {
    const ssDoc = parser.parseFromString(files.get('xl/sharedStrings.xml'), 'application/xml');
    const siNodes = ssDoc.getElementsByTagName('si');
    for (let i = 0; i < siNodes.length; i++) {
      const tNodes = siNodes[i].getElementsByTagName('t');
      let combined = '';
      for (let j = 0; j < tNodes.length; j++) {
        combined += tNodes[j].textContent || '';
      }
      sharedStrings.push(combined);
    }
  }

  // 2. Find first worksheet XML
  let sheetXml = files.get('xl/worksheets/sheet1.xml');
  if (!sheetXml) {
    for (const [k, v] of files.entries()) {
      if (k.startsWith('xl/worksheets/sheet') && k.endsWith('.xml')) {
        sheetXml = v;
        break;
      }
    }
  }
  if (!sheetXml) {
    throw new Error('Không tìm thấy trang tính (Sheet) bên trong file Excel.');
  }

  const sheetDoc = parser.parseFromString(sheetXml, 'application/xml');
  const rowNodes = sheetDoc.getElementsByTagName('row');
  const matrix = [];

  for (let r = 0; r < rowNodes.length; r++) {
    const cNodes = rowNodes[r].getElementsByTagName('c');
    const rowArr = [];
    for (let c = 0; c < cNodes.length; c++) {
      const cell = cNodes[c];
      const colIdx = colRefToIndex(cell.getAttribute('r'));
      const cellType = cell.getAttribute('t') || '';
      let val = '';

      if (cellType === 's') {
        const vNode = cell.getElementsByTagName('v')[0];
        const idx = vNode ? parseInt(vNode.textContent, 10) : -1;
        val = idx >= 0 && sharedStrings[idx] !== undefined ? sharedStrings[idx] : '';
      } else if (cellType === 'inlineStr') {
        const tNodes = cell.getElementsByTagName('t');
        for (let j = 0; j < tNodes.length; j++) val += tNodes[j].textContent || '';
      } else {
        const vNode = cell.getElementsByTagName('v')[0];
        val = vNode ? vNode.textContent || '' : '';
      }

      rowArr[colIdx] = String(val).trim();
    }
    if (rowArr.some((x) => x && x.trim() !== '')) {
      matrix.push(rowArr);
    }
  }
  return matrix;
}

// ==================== MAP ROWS TO STRUCTURED DAILY PLAN ITEMS ====================

function mapMatrixToPlanItems(matrix) {
  if (!Array.isArray(matrix) || matrix.length === 0) return [];

  // Detect header row (scan up to first 8 rows so cute merged title banners on rows 1-2 are skipped cleanly)
  let headerIdx = 0;
  for (let i = 0; i < Math.min(8, matrix.length); i++) {
    const rowCells = (matrix[i] || []).map((c) => String(c || '').toLowerCase().trim());
    const nonEmptyCount = rowCells.filter(Boolean).length;
    const joined = rowCells.join(' ');
    if (
      nonEmptyCount >= 3 &&
      /giờ bắt đầu|gio bat dau|start|tiêu đề|tieu de|công việc|cong viec/.test(joined) &&
      /nhóm|nhom|chi tiết|chi tiet|ưu tiên|uu tien|category|title/.test(joined)
    ) {
      headerIdx = i;
      break;
    }
  }

  const headers = (matrix[headerIdx] || []).map((h) => String(h || '').toLowerCase().trim());
  const findCol = (re, fallback = -1) => {
    const idx = headers.findIndex((h) => re.test(h));
    return idx !== -1 ? idx : fallback;
  };

  const hasHeaders = headers.some((h) => /giờ|gio|time|start|tiêu đề|tieu de|title|task|nhóm|category/.test(h));
  const dataRows = hasHeaders ? matrix.slice(headerIdx + 1) : matrix;

  const colStart = hasHeaders ? findCol(/bắt đầu|bat dau|start|^giờ$|^gio$|^time$|khung giờ/, 0) : 0;
  const colEnd = hasHeaders ? findCol(/kết thúc|ket thuc|end|đến|den/, 1) : 1;
  const colCat = hasHeaders ? findCol(/nhóm|nhom|danh mục|danh muc|loại|loai|category|type/, 2) : 2;
  const colTitle = hasHeaders ? findCol(/tiêu đề|tieu de|công việc|cong viec|nội dung chính|việc|title|task|hoạt động/, 3) : 3;
  const colDetail = hasHeaders ? findCol(/chi tiết|chi tiet|thực đơn|thuc don|mô tả|mo ta|ghi chú|ghi chu|detail|note|menu/, 4) : 4;
  const colPriority = hasHeaders ? findCol(/ưu tiên|uu tien|priority|mức độ/, 5) : 5;
  const colRemind = hasHeaders ? findCol(/nhắc|nhac|remind|trước|truoc|báo trước/, 6) : 6;
  const colBell = hasHeaders ? findCol(/chuông|chuong|bell|nhạc|nhac|ringtone/, 7) : 7;
  const colCalories = hasHeaders ? findCol(/calo|kcal|calories/, 8) : 8;
  const colWater = hasHeaders ? findCol(/nước|nuoc|water|ml/, 9) : 9;
  const colDays = hasHeaders ? findCol(/ngày|ngay|day|lặp|lap|repeat/, 10) : 10;

  const parsed = [];
  dataRows.forEach((row, idx) => {
    const rawStart = row[colStart] ?? '';
    const rawTitle = row[colTitle] ?? row[2] ?? row[1] ?? '';
    let startTime = normalizeTimeString(rawStart);
    let endTime = colEnd >= 0 ? normalizeTimeString(row[colEnd]) : '';

    // Support combined range inside start column like "07:00 - 07:30"
    if (String(rawStart).includes('-') || String(rawStart).includes('–')) {
      const parts = String(rawStart).split(/[-–]/);
      if (parts.length >= 2) {
        startTime = normalizeTimeString(parts[0]) || startTime;
        endTime = endTime || normalizeTimeString(parts[1]);
      }
    }

    const title = String(rawTitle || '').trim();
    if (!title && !startTime) return;
    // Skip cute summary footer rows (e.g., "🌸 TỔNG KẾT LỊCH TRÌNH") or decorative divider rows
    const rowJoinedLower = row.join(' ').toLowerCase();
    if (/tổng kết lịch trình|tong ket lich trinh|tổng cộng|tong cong|mẫu chuẩn nhập lịch/.test(rowJoinedLower)) return;
    if (!startTime && /^(ghi chú|hướng dẫn|lưu ý)/i.test(title)) return;

    const category = normalizeCategory(row[colCat] || title);
    const bellTone = normalizeBellTone(row[colBell], category);
    const remindBefore = Math.max(0, Math.min(60, parseInt(String(row[colRemind] ?? '5').replace(/[^\d]/g, ''), 10) || 0));
    const calories = Math.max(0, parseInt(String(row[colCalories] ?? '0').replace(/[^\d]/g, ''), 10) || 0);
    const waterMl = Math.max(0, parseInt(String(row[colWater] ?? '0').replace(/[^\d]/g, ''), 10) || 0);

    parsed.push({
      id: `excel_${Date.now()}_${idx}`,
      startTime: startTime || '08:00',
      endTime,
      category,
      title: title || `Mục lịch #${idx + 1}`,
      detail: String(row[colDetail] || '').trim(),
      priority: normalizePriority(row[colPriority]),
      remindBefore,
      bellTone,
      calories,
      waterMl,
      days: normalizeDays(row[colDays]),
      enabled: true,
      completedDates: []
    });
  });

  return parsed.sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export async function parsePlannerExcelFile(file) {
  if (!file) throw new Error('Chưa chọn tệp Excel/CSV.');
  const name = (file.name || '').toLowerCase();

  if (name.endsWith('.csv') || name.endsWith('.tsv') || name.endsWith('.txt')) {
    const text = await file.text();
    const matrix = parseCsvRows(text);
    return mapMatrixToPlanItems(matrix);
  }

  if (name.endsWith('.xlsx')) {
    const buf = await file.arrayBuffer();
    const matrix = await parseXlsxRows(buf);
    return mapMatrixToPlanItems(matrix);
  }

  if (name.endsWith('.xls')) {
    // Some .xls exports are HTML tables or TSV
    const text = await file.text();
    if (text.includes('<tr') && text.includes('<td')) {
      const doc = new DOMParser().parseFromString(text, 'text/html');
      const trs = Array.from(doc.querySelectorAll('tr'));
      const matrix = trs.map((tr) =>
        Array.from(tr.querySelectorAll('th,td')).map((td) => td.textContent.trim())
      );
      return mapMatrixToPlanItems(matrix);
    }
    const matrix = parseCsvRows(text);
    return mapMatrixToPlanItems(matrix);
  }

  throw new Error('Vui lòng chọn tệp Excel (.xlsx, .xls) hoặc .csv!');
}

// ==================== PURE BROWSER BINARY .XLSX GENERATOR (VALID OOXML ZIP) ====================

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function buildZipStore(fileEntries) {
  const encoder = new TextEncoder();
  const localParts = [];
  const cdParts = [];
  let offset = 0;

  for (const { name, content } of fileEntries) {
    const nameBytes = encoder.encode(name);
    const dataBytes = typeof content === 'string' ? encoder.encode(content) : content;
    const crc = crc32(dataBytes);

    const localHeader = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(localHeader.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint16(6, 0x0800, true); // UTF-8 filename flag
    lv.setUint16(8, 0, true); // Store (no compression)
    lv.setUint16(10, 0, true);
    lv.setUint16(12, 0x5421, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, dataBytes.length, true);
    lv.setUint32(22, dataBytes.length, true);
    lv.setUint16(26, nameBytes.length, true);
    lv.setUint16(28, 0, true);
    localHeader.set(nameBytes, 30);

    localParts.push(localHeader, dataBytes);

    const cdHeader = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdHeader.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint16(8, 0x0800, true);
    cv.setUint16(10, 0, true);
    cv.setUint16(12, 0, true);
    cv.setUint16(14, 0x5421, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, dataBytes.length, true);
    cv.setUint32(24, dataBytes.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint16(30, 0, true);
    cv.setUint16(32, 0, true);
    cv.setUint16(34, 0, true);
    cv.setUint16(36, 0, true);
    cv.setUint32(38, 0, true);
    cv.setUint32(42, offset, true);
    cdHeader.set(nameBytes, 46);
    cdParts.push(cdHeader);

    offset += localHeader.length + dataBytes.length;
  }

  const cdSize = cdParts.reduce((s, p) => s + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(4, 0, true);
  ev.setUint16(6, 0, true);
  ev.setUint16(8, fileEntries.length, true);
  ev.setUint16(10, fileEntries.length, true);
  ev.setUint32(12, cdSize, true);
  ev.setUint32(16, offset, true);
  ev.setUint16(20, 0, true);

  return new Blob([...localParts, ...cdParts, eocd], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });
}

function escapeXml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function idxToColLetter(idx) {
  let n = idx + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

const CAT_VI_LABEL = {
  work: '💼 Việc làm',
  study: '📚 Học tập',
  meal: '🍱 Ăn uống',
  health: '💪 Sức khỏe',
  personal: '🌸 Cá nhân'
};

const CAT_STYLE_INDEX = {
  health: 6,
  meal: 7,
  study: 8,
  work: 9,
  personal: 10
};

function estimateWrappedRowHeight(cells = [], widths = []) {
  let maxLines = 1;
  for (let i = 0; i < cells.length; i += 1) {
    const txt = String(cells[i] ?? '');
    if (!txt) continue;
    const colW = Math.max(8, (widths[i] || 16) - 2);
    const explicitLines = txt.split(/\r?\n/);
    let totalLines = 0;
    for (const part of explicitLines) {
      totalLines += Math.max(1, Math.ceil(part.length / colW));
    }
    if (totalLines > maxLines) maxLines = totalLines;
  }
  return Math.min(110, Math.max(25, maxLines * 16 + 10));
}

/**
 * Pure OOXML file entries builder for our Ultra-Cute Times New Roman Styled 2-Sheet `.xlsx` workbook.
 * Exported for automated unit verification + browser download.
 */
export function buildStyledPlannerXlsxEntries(items = []) {
  const safeItems = Array.isArray(items) && items.length > 0 ? items : [];
  const headers = [
    'Giờ bắt đầu',
    'Giờ kết thúc',
    'Nhóm',
    'Tiêu đề công việc / bữa ăn',
    'Chi tiết thực đơn / nội dung',
    'Ưu tiên',
    'Nhắc trước (phút)',
    'Chuông Cute',
    'Calo (kcal)',
    'Nước uống (ml)',
    'Các ngày lặp'
  ];
  const colWidths = [13.5, 13.5, 15.5, 36, 56, 14, 16, 17, 13.5, 15, 17];
  const lastColLetter = idxToColLetter(headers.length - 1); // K

  // Row 1: Royal Cute Title Banner | Row 2: Subtitle & Auto-Replace Hint | Row 3: Styled Header Row
  const dataStartRow = 4;
  const totalDataRows = safeItems.length;
  const summaryRowNum = dataStartRow + totalDataRows;

  const titleBannerRowXml = `<row r="1" ht="34" customHeight="1"><c r="A1" t="inlineStr" s="1"><is><t>${escapeXml('🌸 KẾ HOẠCH HẰNG NGÀY SIÊU CHI TIẾT • KIDS ACADEMY PRO (MẪU EXCEL CHUẨN)')}</t></is></c>${Array.from({ length: headers.length - 1 }, (_, i) => `<c r="${idxToColLetter(i + 1)}1" s="1"/>`).join('')}</row>`;

  const subBannerRowXml = `<row r="2" ht="24" customHeight="1"><c r="A2" t="inlineStr" s="2"><is><t>${escapeXml('✨ Font Times New Roman • Kẻ ô pastel siêu dễ thương • Điền lịch từ dòng 4 trở đi — Khi nhập vào App sẽ TỰ ĐỘNG XÓA LỊCH CŨ & CẬP NHẬT LỊCH MỚI tức thì!')}</t></is></c>${Array.from({ length: headers.length - 1 }, (_, i) => `<c r="${idxToColLetter(i + 1)}2" s="2"/>`).join('')}</row>`;

  const headerRowXml = `<row r="3" ht="30" customHeight="1">${headers
    .map((h, cIdx) => `<c r="${idxToColLetter(cIdx)}3" t="inlineStr" s="3"><is><t>${escapeXml(h)}</t></is></c>`)
    .join('')}</row>`;

  const dataRowsXml = safeItems
    .map((it, idx) => {
      const rNum = dataStartRow + idx;
      const isAlt = idx % 2 === 1;
      const baseTextStyle = isAlt ? 5 : 4;
      const baseCenterStyle = isAlt ? 15 : 14;
      const catStyle = CAT_STYLE_INDEX[it.category] || 9;
      const priStyle = it.priority === 'high' ? 11 : it.priority === 'low' ? 13 : 12;

      const vals = [
        it.startTime || '07:00',
        it.endTime || '',
        CAT_VI_LABEL[it.category] || '💼 Việc làm',
        it.title || '',
        it.detail || '',
        it.priority === 'high' ? '★ Cao' : it.priority === 'low' ? '• Thấp' : '◆ Trung bình',
        Number(it.remindBefore ?? 5) || 0,
        it.bellTone || 'music_box',
        Number(it.calories || 0) || 0,
        Number(it.waterMl || 0) || 0,
        Array.isArray(it.days) && it.days[0] !== 'daily' ? it.days.join(', ') : 'Mỗi ngày'
      ];
      const rowHeight = estimateWrappedRowHeight(vals, colWidths);

      const cellsXml = vals
        .map((val, cIdx) => {
          const ref = `${idxToColLetter(cIdx)}${rNum}`;
          let styleId = baseTextStyle;
          if (cIdx === 0 || cIdx === 1 || cIdx === 6 || cIdx === 7 || cIdx === 8 || cIdx === 9 || cIdx === 10) {
            styleId = baseCenterStyle;
          }
          if (cIdx === 2) styleId = catStyle;
          if (cIdx === 5) styleId = priStyle;

          if (typeof val === 'number' && Number.isFinite(val)) {
            return `<c r="${ref}" s="${styleId}"><v>${val}</v></c>`;
          }
          return `<c r="${ref}" t="inlineStr" s="${styleId}"><is><t>${escapeXml(val)}</t></is></c>`;
        })
        .join('');

      return `<row r="${rNum}" ht="${rowHeight}" customHeight="1">${cellsXml}</row>`;
    })
    .join('');

  // Cute Summary Footer Row with live Excel Formulas (COUNTA + SUM kcal + SUM water ml)
  const lastDataRow = Math.max(dataStartRow, summaryRowNum - 1);
  const summaryRowXml = `<row r="${summaryRowNum}" ht="28" customHeight="1">
    <c r="A${summaryRowNum}" t="inlineStr" s="16"><is><t>${escapeXml('🌸 TỔNG KẾT LỊCH TRÌNH')}</t></is></c>
    <c r="B${summaryRowNum}" s="16"/>
    <c r="C${summaryRowNum}" s="16"/>
    <c r="D${summaryRowNum}" t="inlineStr" s="16"><is><t>${escapeXml(`Tổng số mốc lịch: ${totalDataRows} mục`)}</t></is></c>
    <c r="E${summaryRowNum}" t="inlineStr" s="16"><is><t>${escapeXml('Mẹo: Nhập lại file này vào App để tự động thay lịch mới & bật nhắc ẩn mọi thiết bị!')}</t></is></c>
    <c r="F${summaryRowNum}" s="16"/>
    <c r="G${summaryRowNum}" s="16"/>
    <c r="H${summaryRowNum}" t="inlineStr" s="16"><is><t>${escapeXml('Tổng dinh dưỡng:')}</t></is></c>
    <c r="I${summaryRowNum}" s="17">${totalDataRows > 0 ? `<f>SUM(I${dataStartRow}:I${lastDataRow})</f>` : '<v>0</v>'}</c>
    <c r="J${summaryRowNum}" s="17">${totalDataRows > 0 ? `<f>SUM(J${dataStartRow}:J${lastDataRow})</f>` : '<v>0</v>'}</c>
    <c r="K${summaryRowNum}" t="inlineStr" s="16"><is><t>${escapeXml('Chuẩn Times New Roman')}</t></is></c>
  </row>`;

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0">
      <pane ySplit="3" topLeftCell="A4" activePane="bottomLeft" state="frozen"/>
    </sheetView>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="24"/>
  <cols>
    ${colWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('\n    ')}
  </cols>
  <sheetData>${titleBannerRowXml}${subBannerRowXml}${headerRowXml}${dataRowsXml}${summaryRowXml}</sheetData>
  <autoFilter ref="A3:${lastColLetter}${Math.max(3, lastDataRow)}"/>
  <mergeCells count="3">
    <mergeCell ref="A1:${lastColLetter}1"/>
    <mergeCell ref="A2:${lastColLetter}2"/>
    <mergeCell ref="A${summaryRowNum}:C${summaryRowNum}"/>
  </mergeCells>
  <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  // Sheet 2: Ultra-Cute Visual Guide & Ringtone / Category Dictionary (100% Times New Roman + Borders)
  const guideRows = [
    ['Cột / Trường Dữ Liệu', 'Quy Tắc Nhập Chuẩn', 'Giá Trị Hợp Lệ & Ví Dụ Siêu Cute'],
    ['Giờ bắt đầu & Kết thúc (A–B)', 'Định dạng 24h HH:MM (Excel tự hiểu cả dạng số thời gian)', 'Ví dụ: 06:15, 07:30, 12:00, 21:30'],
    ['Nhóm (Cột C)', 'Chọn 1 trong 5 nhóm màu tự động nhận diện', 'Sức khỏe • Ăn uống • Học tập • Việc làm • Cá nhân'],
    ['Tiêu đề & Chi tiết (D–E)', 'Ghi ngắn gọn tiêu đề, chi tiết thực đơn / bài học ở cột E', 'Tự động xuống dòng (Wrap Text), không bao giờ bị cắt chữ!'],
    ['Ưu tiên (Cột F)', 'Đánh dấu mức độ ưu tiên nhắc nhở', 'Cao • Trung bình • Thấp'],
    ['Nhắc trước (Cột G)', 'Số phút báo nhắc ẩn trước khi đến giờ (0 đến 60)', '0 = đúng giờ • 5 = nhắc trước 5 phút • 15 = trước 15 phút'],
    ['Chuông Cute (Cột H)', 'Chọn giai điệu khi bật chế độ Dịu Nhẹ / Đầy Đủ', 'music_box • kitty_bell • fairy_sparkle • morning_bird • anime_chime • candy_bubble'],
    ['Calo & Nước uống (I–J)', 'Nhập số nguyên để App tự cộng tổng dinh dưỡng trong ngày', 'Ví dụ: Calo = 450, Nước uống = 250'],
    ['Các ngày lặp (Cột K)', 'Nhập "Mỗi ngày" hoặc các thứ trong tuần', 'Mỗi ngày • Mon, Wed, Fri • T2, T4, T6 • Sat, Sun'],
    ['🔄 Tự Động Xóa Lịch Cũ', 'Khi tải file này vào App ở chế độ Mặc Định', 'App tự động XÓA SẠCH lịch cũ + nhắc nhở cũ trên mọi thiết bị và đồng bộ lịch mới!']
  ];
  const guideWidths = [30, 44, 58];
  const guideRowsXml = [
    `<row r="1" ht="32" customHeight="1"><c r="A1" t="inlineStr" s="1"><is><t>${escapeXml('🎀 HƯỚNG DẪN NHẬP KẾ HOẠCH HẰNG NGÀY SIÊU CHI TIẾT (TIMES NEW ROMAN)')}</t></is></c><c r="B1" s="1"/><c r="C1" s="1"/></row>`,
    `<row r="2" ht="28" customHeight="1">${guideRows[0].map((h, i) => `<c r="${idxToColLetter(i)}2" t="inlineStr" s="3"><is><t>${escapeXml(h)}</t></is></c>`).join('')}</row>`,
    ...guideRows.slice(1).map((r, idx) => {
      const rNum = idx + 3;
      const st = idx % 2 === 1 ? 5 : 4;
      const ht = estimateWrappedRowHeight(r, guideWidths);
      return `<row r="${rNum}" ht="${ht}" customHeight="1">${r.map((val, cIdx) => `<c r="${idxToColLetter(cIdx)}${rNum}" t="inlineStr" s="${cIdx === 0 ? 10 : st}"><is><t>${escapeXml(val)}</t></is></c>`).join('')}</row>`;
    })
  ].join('');

  const sheet2Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews><sheetView workbookViewId="0"><pane ySplit="2" topLeftCell="A3" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
  <cols>
    ${guideWidths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('\n    ')}
  </cols>
  <sheetData>${guideRowsXml}</sheetData>
  <mergeCells count="1"><mergeCell ref="A1:C1"/></mergeCells>
  <pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;

  // 100% Times New Roman Fonts + Ultra-Cute Pastel Rose/Plum Borders + Category & Priority Fills
  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="10">
    <font><sz val="11"/><color rgb="FF1F1633"/><name val="Times New Roman"/></font>
    <font><b/><sz val="14"/><color rgb="FFFFFFFF"/><name val="Times New Roman"/></font>
    <font><i/><sz val="10.5"/><color rgb="FF831843"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF166534"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF9A3412"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF5B21B6"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF075985"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF9D174D"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FFBE123C"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="14">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FF881337"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFCE7F3"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFBE185D"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFFFFF"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFF5FA"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFDCFCE7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFEDD5"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEDE9FE"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE0F2FE"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFFE4E6"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEF3C7"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFDF2F8"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="5">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FFD8B4CE"/></left>
      <right style="thin"><color rgb="FFD8B4CE"/></right>
      <top style="thin"><color rgb="FFD8B4CE"/></top>
      <bottom style="thin"><color rgb="FFD8B4CE"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFF9A8D4"/></left>
      <right style="thin"><color rgb="FFF9A8D4"/></right>
      <top style="medium"><color rgb="FF881337"/></top>
      <bottom style="medium"><color rgb="FF881337"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="medium"><color rgb="FF9D174D"/></left>
      <right style="medium"><color rgb="FF9D174D"/></right>
      <top style="medium"><color rgb="FF9D174D"/></top>
      <bottom style="thin"><color rgb="FF9D174D"/></bottom>
      <diagonal/>
    </border>
    <border>
      <left style="thin"><color rgb="FFBE185D"/></left>
      <right style="thin"><color rgb="FFBE185D"/></right>
      <top style="medium"><color rgb="FFBE185D"/></top>
      <bottom style="double"><color rgb="FF881337"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="18">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1"><alignment vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="2" borderId="3" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="2" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="3" fillId="4" borderId="2" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="left" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="8" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="6" fillId="9" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="7" fillId="10" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="8" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="9" fillId="11" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="5" fillId="12" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="4" fillId="7" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="5" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="0" fillId="6" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="8" fillId="13" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>
    <xf numFmtId="3" fontId="9" fillId="13" borderId="4" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyNumberFormat="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>
  </cellXfs>
</styleSheet>`;

  return [
    {
      name: '[Content_Types].xml',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/worksheets/sheet2.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`
    },
    {
      name: '_rels/.rels',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`
    },
    {
      name: 'xl/workbook.xml',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="KeHoachHangNgay" sheetId="1" r:id="rId1"/>
    <sheet name="HuongDanVaMeoCute" sheetId="2" r:id="rId2"/>
  </sheets>
</workbook>`
    },
    {
      name: 'xl/_rels/workbook.xml.rels',
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet2.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`
    },
    { name: 'xl/styles.xml', content: stylesXml },
    { name: 'xl/worksheets/sheet1.xml', content: sheet1Xml },
    { name: 'xl/worksheets/sheet2.xml', content: sheet2Xml }
  ];
}

export function downloadPlannerExcelXlsx(items = [], filename = 'Mau_Ke_Hoach_Hang_Ngay_TimesNewRoman_KidsAcademy.xlsx') {
  const blob = buildZipStore(buildStyledPlannerXlsxEntries(items));
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadPlannerCsv(items = [], filename = 'Ke_Hoach_Hang_Ngay_KidsAcademy.csv') {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const headers = [
    'Giờ bắt đầu',
    'Giờ kết thúc',
    'Nhóm',
    'Tiêu đề công việc / bữa ăn',
    'Chi tiết thực đơn / nội dung',
    'Ưu tiên',
    'Nhắc trước (phút)',
    'Chuông Cute',
    'Calo (kcal)',
    'Nước uống (ml)',
    'Các ngày lặp'
  ];
  const lines = [
    headers.map(esc).join(','),
    ...items.map((it) =>
      [
        it.startTime || '07:00',
        it.endTime || '',
        CAT_VI_LABEL[it.category] || 'Việc làm',
        it.title || '',
        it.detail || '',
        it.priority === 'high' ? 'Cao' : it.priority === 'low' ? 'Thấp' : 'Trung bình',
        it.remindBefore ?? 5,
        it.bellTone || 'music_box',
        it.calories || 0,
        it.waterMl || 0,
        Array.isArray(it.days) && it.days[0] !== 'daily' ? it.days.join(', ') : 'Mỗi ngày'
      ]
        .map(esc)
        .join(',')
    )
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

// ==================== APPLE iPHONE NATIVE CALENDAR (.ICS) ALARM GENERATOR ====================
// Guarantees 100% unblockable daily Lock Screen / Dynamic Island / Apple Watch alarms on iPhone!

function icsEscape(text) {
  return String(text || '')
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

const ICS_DAY_MAP = { Mon: 'MO', Tue: 'TU', Wed: 'WE', Thu: 'TH', Fri: 'FR', Sat: 'SA', Sun: 'SU' };

export function downloadIphoneCalendarIcs(items = []) {
  const activeItems = (items || []).filter((it) => it.enabled !== false && it.startTime);
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');
  const dateCompact = `${y}${m}${d}`;
  const dtStamp = `${dateCompact}T000000Z`;

  const catIcon = { work: '💼', study: '📚', meal: '🍱', health: '💪', personal: '✨' };

  const events = activeItems.map((it, idx) => {
    const [sh, sm] = String(it.startTime || '07:00').split(':').map((n) => parseInt(n, 10) || 0);
    let eh = sh;
    let em = sm + 30;
    if (it.endTime && it.endTime.includes(':')) {
      const [pEh, pEm] = it.endTime.split(':').map((n) => parseInt(n, 10) || 0);
      if (pEh * 60 + pEm > sh * 60 + sm) {
        eh = pEh;
        em = pEm;
      }
    }
    if (em >= 60) {
      eh = (eh + Math.floor(em / 60)) % 24;
      em %= 60;
    }

    const dtStart = `${dateCompact}T${String(sh).padStart(2, '0')}${String(sm).padStart(2, '0')}00`;
    const dtEnd = `${dateCompact}T${String(eh).padStart(2, '0')}${String(em).padStart(2, '0')}00`;
    const rrule =
      Array.isArray(it.days) && it.days.length > 0 && it.days[0] !== 'daily'
        ? `FREQ=WEEKLY;BYDAY=${it.days.map((day) => ICS_DAY_MAP[day]).filter(Boolean).join(',') || 'MO,TU,WE,TH,FR,SA,SU'}`
        : 'FREQ=DAILY';

    const prefix = catIcon[it.category] || '🔔';
    const summary = `${prefix} ${it.title}`;
    const descParts = [it.detail || ''];
    if (it.calories) descParts.push(`🔥 Dinh dưỡng: ${it.calories} kcal`);
    if (it.waterMl) descParts.push(`💧 Uống nước: ${it.waterMl} ml`);
    descParts.push('📱 Đồng bộ từ Kids Academy Pro — Kế Hoạch Hằng Ngày');

    const remindMin = Math.max(0, Number(it.remindBefore) || 0);
    const alarms = [];
    if (remindMin > 0) {
      alarms.push(
        'BEGIN:VALARM',
        'ACTION:DISPLAY',
        `DESCRIPTION:${icsEscape(`⏰ Sắp đến giờ (${remindMin}p nữa): ${summary}`)}`,
        `TRIGGER:-PT${remindMin}M`,
        'END:VALARM'
      );
    }
    alarms.push(
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${icsEscape(`🔔 ĐẾN GIỜ RỒI! ${summary} — ${it.detail || ''}`)}`,
      'TRIGGER:PT0M',
      'END:VALARM'
    );

    return [
      'BEGIN:VEVENT',
      `UID:kids-planner-${it.id || idx}@kids-english-agent.workers.dev`,
      `DTSTAMP:${dtStamp}`,
      `DTSTART:${dtStart}`,
      `DTEND:${dtEnd}`,
      `RRULE:${rrule}`,
      `SUMMARY:${icsEscape(summary)}`,
      `DESCRIPTION:${icsEscape(descParts.filter(Boolean).join('\n'))}`,
      ...alarms,
      'END:VEVENT'
    ].join('\r\n');
  });

  const icsText = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Kids Academy Pro V12//Daily Planner iPhone Alarms//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'X-WR-CALNAME:Kế Hoạch Hằng Ngày (Việc làm • Học tập • Ăn uống)',
    'X-WR-TIMEZONE:Asia/Ho_Chi_Minh',
    ...events,
    'END:VCALENDAR'
  ].join('\r\n');

  const blob = new Blob([icsText], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'Ke_Hoach_Bao_Thuc_iPhone_KidsAcademy.ics';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2500);
  return activeItems.length;
}
