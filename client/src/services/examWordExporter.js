/**
 * examWordExporter.js — Zero-Dependency Genuine OpenXML Microsoft Word (.docx) Generator
 *
 * Produces 100% authentic OOXML `.docx` ZIP packages directly in the browser (no external libs,
 * ~8 KB gzipped, lazy-loaded ONLY when user clicks Export Word) — opens cleanly in:
 * Microsoft Word, Google Docs, LibreOffice Writer & Apple Pages with ZERO format warnings!
 *
 * Supports 3 Publication-Grade Export Modes:
 *  1. 'report'     — Báo Cáo Kết Quả Cá Nhân Siêu Chi Tiết (KPIs, Skill Chart, Pacing, Error Analysis, Action Plan, Full Q&A Review)
 *  2. 'exam_paper' — Đề Thi Sạch Chuẩn In Ấn (Header, Candidate Info Box, Time Table, Numbered Questions, Options, Blank Answer Sheet)
 *  3. 'answer_key' — Đáp Án, Audio Tape Script & Lời Giải Chi Tiết (1–100 Key Matrix + Transcripts + Explanations + Vocab)
 */

// ---------------------------------------------------------------------------
// 1. PURE JS CRC-32 & STORE ZIP BUILDER (Genuine .docx Container)
// ---------------------------------------------------------------------------
const CRC_TABLE = (() => {
  const tbl = new Uint32Array(256);
  for (let i = 0; i < 256; i += 1) {
    let c = i;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    tbl[i] = c >>> 0;
  }
  return tbl;
})();

function crc32(bytes) {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) {
    c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function encodeUtf8(str) {
  return new TextEncoder().encode(String(str ?? ''));
}

function concatUint8(arrays) {
  let total = 0;
  for (const a of arrays) total += a.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const a of arrays) {
    out.set(a, pos);
    pos += a.length;
  }
  return out;
}

function writeU16(view, off, val) {
  view.setUint16(off, val & 0xffff, true);
}

function writeU32(view, off, val) {
  view.setUint32(off, val >>> 0, true);
}

export function buildZipArchiveBytes(entries = []) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBytes = encodeUtf8(entry.name);
    const dataBytes = entry.data instanceof Uint8Array ? entry.data : encodeUtf8(entry.data);
    const checksum = crc32(dataBytes);
    const size = dataBytes.length;

    // Local File Header (30 + nameBytes.length)
    const lfh = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(lfh.buffer);
    writeU32(lv, 0, 0x04034b50); // signature
    writeU16(lv, 4, 20); // version needed
    writeU16(lv, 6, 0x0800); // UTF-8 filename flag
    writeU16(lv, 8, 0); // method: STORE (0)
    writeU16(lv, 10, 0); // mod time
    writeU16(lv, 12, 0x5421); // mod date
    writeU32(lv, 14, checksum);
    writeU32(lv, 18, size);
    writeU32(lv, 22, size);
    writeU16(lv, 26, nameBytes.length);
    writeU16(lv, 28, 0); // extra length
    lfh.set(nameBytes, 30);

    localParts.push(lfh, dataBytes);

    // Central Directory Header (46 + nameBytes.length)
    const cdh = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(cdh.buffer);
    writeU32(cv, 0, 0x02014b50);
    writeU16(cv, 4, 20);
    writeU16(cv, 6, 20);
    writeU16(cv, 8, 0x0800);
    writeU16(cv, 10, 0);
    writeU16(cv, 12, 0);
    writeU16(cv, 14, 0x5421);
    writeU32(cv, 16, checksum);
    writeU32(cv, 20, size);
    writeU32(cv, 24, size);
    writeU16(cv, 28, nameBytes.length);
    writeU16(cv, 30, 0);
    writeU16(cv, 32, 0);
    writeU16(cv, 34, 0);
    writeU16(cv, 36, 0);
    writeU32(cv, 38, 0);
    writeU32(cv, 42, offset);
    cdh.set(nameBytes, 46);
    centralParts.push(cdh);

    offset += lfh.length + size;
  }

  const centralBytes = concatUint8(centralParts);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  writeU32(ev, 0, 0x06054b50);
  writeU16(ev, 4, 0);
  writeU16(ev, 6, 0);
  writeU16(ev, 8, entries.length);
  writeU16(ev, 10, entries.length);
  writeU32(ev, 12, centralBytes.length);
  writeU32(ev, 16, offset);
  writeU16(ev, 20, 0);

  return concatUint8([...localParts, centralBytes, eocd]);
}

// ---------------------------------------------------------------------------
// 2. OPENXML WORD HELPERS (Cổ Việt Heritage Palette & Bilingual Fonts)
// ---------------------------------------------------------------------------
const COLORS = {
  vermilion: '8B1E24',
  vermilionDark: '5D1015',
  gold: 'C99B3B',
  goldSoft: 'FAF3E3',
  goldTint: 'F6ECDA',
  borderGold: 'D4BC8B',
  ink: '1A120B',
  muted: '5C4936',
  green: '166534',
  greenBg: 'ECFDF5',
  red: '991B1B',
  redBg: 'FEF2F2',
  blue: '1E3A5F',
  blueBg: 'EFF6FF',
  amberBg: 'FFFBEB',
  amberText: '92400E',
  slate: '475569',
  slateBg: 'F8FAFC',
  white: 'FFFFFF'
};

function xmlEsc(str) {
  return String(str ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function wRun(text, opts = {}) {
  const {
    bold = false,
    italic = false,
    color = COLORS.ink,
    size = 20, // half-points (20 = 10pt)
    font = 'Segoe UI',
    eastAsia = 'Microsoft YaHei',
    highlight = ''
  } = opts;
  const rPr = [
    `<w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}" w:eastAsia="${eastAsia}"/>`,
    bold ? '<w:b/><w:bCs/>' : '',
    italic ? '<w:i/><w:iCs/>' : '',
    color ? `<w:color w:val="${color}"/>` : '',
    `<w:sz w:val="${size}"/><w:szCs w:val="${size}"/>`,
    highlight ? `<w:highlight w:val="${highlight}"/>` : ''
  ].join('');

  const lines = String(text ?? '').split(/\r?\n/);
  return lines
    .map((line, i) => `${i > 0 ? '<w:br/>' : ''}<w:r><w:rPr>${rPr}</w:rPr><w:t xml:space="preserve">${xmlEsc(line)}</w:t></w:r>`)
    .join('');
}

function wPara(runsOrText, opts = {}) {
  const {
    align = 'left',
    before = 0,
    after = 80,
    line = 260,
    shading = '',
    borderLeft = null,
    borderBottom = null,
    borderTop = null,
    indentLeft = 0,
    keepNext = false,
    pageBreakBefore = false,
    runOpts = {}
  } = opts;

  const borders = [
    borderTop ? `<w:top w:val="single" w:sz="${borderTop.sz || 8}" w:space="4" w:color="${borderTop.color || COLORS.borderGold}"/>` : '',
    borderBottom ? `<w:bottom w:val="single" w:sz="${borderBottom.sz || 8}" w:space="4" w:color="${borderBottom.color || COLORS.borderGold}"/>` : '',
    borderLeft ? `<w:left w:val="single" w:sz="${borderLeft.sz || 18}" w:space="8" w:color="${borderLeft.color || COLORS.vermilion}"/>` : ''
  ].filter(Boolean).join('');

  const pPr = [
    `<w:jc w:val="${align}"/>`,
    `<w:spacing w:before="${before}" w:after="${after}" w:line="${line}" w:lineRule="auto"/>`,
    indentLeft ? `<w:ind w:left="${indentLeft}"/>` : '',
    shading ? `<w:shd w:val="clear" w:color="auto" w:fill="${shading}"/>` : '',
    borders ? `<w:pBdr>${borders}</w:pBdr>` : '',
    keepNext ? '<w:keepNext/>' : '',
    pageBreakBefore ? '<w:pageBreakBefore/>' : ''
  ].join('');

  const inner = Array.isArray(runsOrText) ? runsOrText.join('') : wRun(runsOrText, runOpts);
  return `<w:p><w:pPr>${pPr}</w:pPr>${inner}</w:p>`;
}

function wPageBreak() {
  return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
}

function wCell(contentXml, opts = {}) {
  const {
    width = 2400, // dxa (total A4 printable width ~ 9900 dxa with 0.6in margins)
    fill = '',
    borderColor = COLORS.borderGold,
    borderSz = 6,
    padV = 90,
    padH = 120,
    valign = 'center',
    gridSpan = 1
  } = opts;
  const tcPr = [
    `<w:tcW w:w="${width}" w:type="dxa"/>`,
    gridSpan > 1 ? `<w:gridSpan w:val="${gridSpan}"/>` : '',
    fill ? `<w:shd w:val="clear" w:color="auto" w:fill="${fill}"/>` : '',
    `<w:tcBorders>`,
    `<w:top w:val="single" w:sz="${borderSz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:left w:val="single" w:sz="${borderSz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:bottom w:val="single" w:sz="${borderSz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:right w:val="single" w:sz="${borderSz}" w:space="0" w:color="${borderColor}"/>`,
    `</w:tcBorders>`,
    `<w:tcMar>`,
    `<w:top w:w="${padV}" w:type="dxa"/><w:bottom w:w="${padV}" w:type="dxa"/>`,
    `<w:left w:w="${padH}" w:type="dxa"/><w:right w:w="${padH}" w:type="dxa"/>`,
    `</w:tcMar>`,
    `<w:vAlign w:val="${valign}"/>`
  ].join('');
  return `<w:tc><w:tcPr>${tcPr}</w:tcPr>${contentXml || wPara('')}</w:tc>`;
}

function wTable(rowsXml, colWidths = [], opts = {}) {
  const totalW = colWidths.reduce((s, w) => s + w, 0) || 9900;
  const grid = colWidths.map((w) => `<w:gridCol w:w="${w}"/>`).join('');
  const borderColor = opts.borderColor || COLORS.borderGold;
  const sz = opts.borderSz ?? 6;
  const tblPr = [
    `<w:tblW w:w="${totalW}" w:type="dxa"/>`,
    `<w:tblLayout w:type="fixed"/>`,
    `<w:tblBorders>`,
    `<w:top w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:left w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:bottom w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:right w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:insideH w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `<w:insideV w:val="single" w:sz="${sz}" w:space="0" w:color="${borderColor}"/>`,
    `</w:tblBorders>`
  ].join('');
  return `<w:tbl><w:tblPr>${tblPr}</w:tblPr><w:tblGrid>${grid}</w:tblGrid>${rowsXml.join('')}</w:tbl>`;
}

function wRow(cellsXml, isHeader = false, cantSplit = true) {
  const trPr = [
    isHeader ? '<w:tblHeader/>' : '',
    cantSplit ? '<w:cantSplit/>' : ''
  ].filter(Boolean).join('');
  return `<w:tr>${trPr ? `<w:trPr>${trPr}</w:trPr>` : ''}${cellsXml.join('')}</w:tr>`;
}

function unicodeBar(pct = 0, width = 10) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const filled = Math.round((clamped / 100) * width);
  return '█'.repeat(filled) + '░'.repeat(Math.max(0, width - filled));
}

function fmtClock(sec = 0) {
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
  return `${String(m).padStart(2, '0')}:${String(rem).padStart(2, '0')}`;
}

function fmtDateVi(ts = Date.now()) {
  try {
    return new Date(ts).toLocaleString('vi-VN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return new Date(ts).toISOString().slice(0, 16).replace('T', ' ');
  }
}

function sectionBanner(title, sub = '') {
  return wPara(
    [
      wRun(title.toUpperCase(), { bold: true, color: COLORS.white, size: 22 }),
      sub ? wRun(`   ·   ${sub}`, { color: 'F5D38A', size: 17, bold: true }) : ''
    ],
    { shading: COLORS.vermilion, before: 180, after: 100, keepNext: true, line: 300, indentLeft: 60 }
  );
}

function getQuestionTextBlock(q, isChinese = false) {
  return isChinese ? (q?.promptZh || q?.prompt || '') : (q?.promptEn || q?.prompt || '');
}

function getPassageTextBlock(q, isChinese = false) {
  return isChinese ? (q?.passageZh || '') : (q?.passageEn || '');
}

function getTranscriptTextBlock(q, isChinese = false) {
  if (isChinese) {
    if (Array.isArray(q?.dialogueTurns) && q.dialogueTurns.length > 0) {
      return q.dialogueTurns.map((t) => `${t.speaker || ''}${t.roleVi ? ` (${t.roleVi})` : ''}: ${t.zh || ''}${t.py ? `\n   ${t.py}` : ''}${t.vi ? ` — ${t.vi}` : ''}`).join('\n');
    }
    return q?.transcriptZh || q?.audioText || '';
  }
  if (Array.isArray(q?.audioTurns) && q.audioTurns.length > 0) {
    return q.audioTurns.map((t) => `${t.speaker || 'Speaker'}${t.accent ? ` (${t.accent})` : ''}: ${t.text || ''}`).join('\n');
  }
  return q?.transcript || q?.audioText || '';
}

function getOptionLabel(opt, idx) {
  if (typeof opt === 'string') {
    const letter = String.fromCharCode(65 + idx);
    return `${letter}. ${opt}`;
  }
  const letter = opt?.id || String.fromCharCode(65 + idx);
  return `${letter}. ${opt?.text || opt?.label || String(opt || '')}`;
}

function safeFileSlug(title = 'exam') {
  return String(title || 'exam')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 56) || 'KidsAcademy_Exam';
}

// ---------------------------------------------------------------------------
// 3. CONTENT BUILDERS FOR ALL 3 WORD EXPORT MODES
// ---------------------------------------------------------------------------
function buildCoverHeader({ exam, mode, lang, studentName, className, summary, diagnostics }) {
  const modeMeta = {
    report: {
      kicker: 'BẢNG VÀNG & BÁO CÁO KẾT QUẢ KHẢO THÍ SIÊU CHI TIẾT',
      stamp: summary?.passed ? 'ĐẠT CHUẨN · 合格' : 'CẦN RÈN LUYỆN'
    },
    exam_paper: {
      kicker: lang === 'zh' ? 'ĐỀ THI CHUẨN CTI HSK 3.0 · BẢN IN CHÍNH THỨC' : 'OFFICIAL EXAMINATION PAPER · PRINT EDITION',
      stamp: `${(exam?.questions || []).length} CÂU HỎI`
    },
    answer_key: {
      kicker: 'BỘ ĐÁP ÁN, AUDIO TAPE SCRIPT & LỜI GIẢI CHI TIẾT',
      stamp: 'TEACHER & KEY EDITION'
    }
  }[mode] || { kicker: 'TÀI LIỆU KHẢO THÍ KIDS ACADEMY PRO', stamp: 'OFFICIAL' };

  const difficultyLabel = exam?.difficultyMeta?.nameVi || 'Tiêu Chuẩn';
  const coverRow = wRow([
    wCell(
      wPara([
        wRun('KIDS ACADEMY PRO · HỆ THỐNG KHẢO THÍ CỔ VIỆT & QUỐC TẾ', { bold: true, color: 'F5D38A', size: 17 }),
      ], { after: 40, line: 240 }) +
      wPara([
        wRun(modeMeta.kicker, { bold: true, color: 'FFFFFF', size: 22 }),
      ], { after: 60, line: 280 }) +
      wPara([
        wRun(exam?.title || 'Đề Thi Song Ngữ', { bold: true, color: 'FFF8E7', size: 28 }),
      ], { after: 40, line: 340 }) +
      wPara([
        wRun(exam?.subtitle || `Độ khó: ${difficultyLabel} · ${(exam?.questions || []).length} câu`, { color: 'F5EBD6', size: 18 }),
      ], { after: 0, line: 240 }),
      { width: 7200, fill: COLORS.vermilionDark, borderColor: COLORS.gold, borderSz: 12, padV: 180, padH: 180 }
    ),
    wCell(
      wPara(modeMeta.stamp, { align: 'center', after: 40, runOpts: { bold: true, color: COLORS.vermilionDark, size: 19 } }) +
      wPara(
        mode === 'report' && summary
          ? (summary.headlineScore || `${summary.totalScore}/${summary.maxScore}`)
          : `${exam?.durationMinutes || 60} phút`,
        { align: 'center', after: 20, runOpts: { bold: true, color: COLORS.vermilion, size: 28 } }
      ) +
      wPara(
        mode === 'report' && diagnostics
          ? `Xếp hạng ${diagnostics.rank.grade} · ${diagnostics.normalized100}%`
          : `Độ khó: ${difficultyLabel}`,
        { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.muted, size: 16 } }
      ),
      { width: 2700, fill: COLORS.goldSoft, borderColor: COLORS.gold, borderSz: 12, padV: 160, padH: 120 }
    )
  ], false, true);

  const metaRows = [
    wRow([
      wCell(wPara([wRun('Họ và tên thí sinh: ', { bold: true, color: COLORS.muted, size: 18 }), wRun(studentName || '........................................', { bold: true, size: 19 })], { after: 0 }), { width: 5100, fill: COLORS.white, padV: 75, padH: 120 }),
      wCell(wPara([wRun('Lớp / Khóa: ', { bold: true, color: COLORS.muted, size: 18 }), wRun(className || '...................', { bold: true, size: 19 })], { after: 0 }), { width: 2400, fill: COLORS.white, padV: 75, padH: 120 }),
      wCell(wPara([wRun('Ngày xuất: ', { bold: true, color: COLORS.muted, size: 18 }), wRun(fmtDateVi(), { size: 17 })], { after: 0 }), { width: 2400, fill: COLORS.white, padV: 75, padH: 120 })
    ])
  ];

  return [
    wTable([coverRow], [7200, 2700], { borderColor: COLORS.gold, borderSz: 12 }),
    wPara('', { after: 40, line: 80 }),
    wTable(metaRows, [5100, 2400, 2400], { borderColor: COLORS.borderGold, borderSz: 6 })
  ];
}

function buildReportSummarySection({ exam, summary, diagnostics, sectionBudgetSec = {}, sectionElapsedSec = {} }) {
  const parts = [];
  const kpiCells = [
    { label: 'ĐIỂM QUY ĐỔI', value: summary?.headlineScore || `${summary?.totalScore ?? 0}/${summary?.maxScore ?? 100}`, sub: summary?.cefr || (summary?.bandInfo?.label) || (summary?.passed ? 'ĐẠT CHUẨN' : 'CHƯA ĐẠT'), fill: COLORS.goldSoft, color: COLORS.vermilion },
    { label: 'ĐỘ CHÍNH XÁC', value: `${diagnostics.correctCount}/${diagnostics.totalQuestions} (${diagnostics.normalized100}%)`, sub: `Trên câu đã làm: ${diagnostics.accuracyOnAttempted}%`, fill: COLORS.greenBg, color: COLORS.green },
    { label: 'HOÀN THÀNH', value: `${diagnostics.attemptedCount}/${diagnostics.totalQuestions} (${diagnostics.completionPct}%)`, sub: `Sai: ${diagnostics.wrongCount} · Bỏ trống: ${diagnostics.unansweredCount}`, fill: COLORS.blueBg, color: COLORS.blue },
    { label: 'NHỊP ĐỘ THỰC TẾ', value: fmtClock(diagnostics.totalElapsedSec), sub: `TB ${diagnostics.avgSecPerQuestion}s/câu (Chuẩn ${diagnostics.targetSecPerQuestion}s)`, fill: COLORS.amberBg, color: COLORS.amberText }
  ];

  parts.push(sectionBanner('I. TỔNG QUAN KẾT QUẢ & CHỈ SỐ KHẢO THÍ'));
  parts.push(wTable([
    wRow(kpiCells.map((k) => wCell(
      wPara(k.label, { align: 'center', after: 30, runOpts: { bold: true, color: COLORS.muted, size: 15 } }) +
      wPara(k.value, { align: 'center', after: 20, runOpts: { bold: true, color: k.color, size: 22 } }) +
      wPara(k.sub, { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.ink, size: 15 } }),
      { width: 2475, fill: k.fill, borderColor: COLORS.borderGold, padV: 110, padH: 80 }
    )))
  ], [2475, 2475, 2475, 2475]));

  // Skill Breakdown Table
  parts.push(sectionBanner('II. PHÂN TÍCH CHI TIẾT TỪNG KỸ NĂNG & BIỂU ĐỒ NĂNG LỰC'));
  const skillRows = [
    wRow([
      wCell(wPara('Kỹ Năng', { after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 2500, fill: COLORS.vermilionDark }),
      wCell(wPara('Đúng / Tổng', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 1400, fill: COLORS.vermilionDark }),
      wCell(wPara('Điểm Quy Đổi', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 1500, fill: COLORS.vermilionDark }),
      wCell(wPara('Biểu Đồ Mức Đạt', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 2400, fill: COLORS.vermilionDark }),
      wCell(wPara('Thời Gian / Định Mức', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 2100, fill: COLORS.vermilionDark })
    ], true)
  ];

  diagnostics.skillStats.forEach((s, i) => {
    const bg = i % 2 === 0 ? COLORS.white : COLORS.goldSoft;
    const budget = sectionBudgetSec[s.skill] || s.budgetSec || 0;
    const used = sectionElapsedSec[s.skill] || s.elapsedSec || s.timeSec || 0;
    skillRows.push(wRow([
      wCell(wPara(`${s.label}`, { after: 0, runOpts: { bold: true, size: 18 } }), { width: 2500, fill: bg }),
      wCell(wPara(`${s.correct}/${s.total}`, { align: 'center', after: 0, runOpts: { bold: true, size: 18 } }), { width: 1400, fill: bg }),
      wCell(wPara(`${s.scoreDisplay} (${s.pct}%)`, { align: 'center', after: 0, runOpts: { bold: true, color: s.pct >= 70 ? COLORS.green : COLORS.red, size: 18 } }), { width: 1500, fill: bg }),
      wCell(wPara(`${unicodeBar(s.pct, 10)} ${s.pct}%`, { align: 'center', after: 0, runOpts: { font: 'Consolas', color: s.pct >= 75 ? COLORS.green : s.pct >= 55 ? COLORS.amberText : COLORS.red, size: 17 } }), { width: 2400, fill: bg }),
      wCell(wPara(`${fmtClock(used)} / ${budget > 0 ? `${Math.round(budget / 60)}p` : 'Tự do'}`, { align: 'center', after: 0, runOpts: { size: 17, color: COLORS.muted } }), { width: 2100, fill: bg })
    ]));
  });
  parts.push(wTable(skillRows, [2500, 1400, 1500, 2400, 2100]));

  // Error Root-Cause Analysis
  if (diagnostics.errorBreakdown.length > 0) {
    parts.push(sectionBanner('III. PHÂN TÍCH NGUYÊN NHÂN LỖI SAI & KẾ HOẠCH CẢI THIỆN'));
    const errRows = [
      wRow([
        wCell(wPara('Nhóm Lỗi Sai', { after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 2900, fill: COLORS.blue }),
        wCell(wPara('Số Câu', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 1200, fill: COLORS.blue }),
        wCell(wPara('Tỷ Trọng', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 1400, fill: COLORS.blue }),
        wCell(wPara('Hướng Khắc Phục Đề Xuất', { after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 4400, fill: COLORS.blue })
      ], true)
    ];
    diagnostics.errorBreakdown.forEach((er, i) => {
      const bg = i % 2 === 0 ? COLORS.white : COLORS.slateBg;
      errRows.push(wRow([
        wCell(wPara(er.label, { after: 0, runOpts: { bold: true, color: COLORS.red, size: 18 } }), { width: 2900, fill: bg }),
        wCell(wPara(`${er.count}`, { align: 'center', after: 0, runOpts: { bold: true, size: 18 } }), { width: 1200, fill: bg }),
        wCell(wPara(`${er.pctOfErrors}%`, { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.amberText, size: 18 } }), { width: 1400, fill: bg }),
        wCell(wPara(er.tipVi, { after: 0, runOpts: { size: 17, color: COLORS.ink } }), { width: 4400, fill: bg })
      ]));
    });
    parts.push(wTable(errRows, [2900, 1200, 1400, 4400]));
  }

  // Action Plan Box
  parts.push(wPara([
    wRun('LỘ TRÌNH ÔN LUYỆN ƯU TIÊN DÀNH CHO BẠN:', { bold: true, color: COLORS.vermilion, size: 19 })
  ], { before: 140, after: 40, keepNext: true }));
  diagnostics.recommendations.forEach((rec) => {
    parts.push(wPara([
      wRun(`[${rec.priority}] ${rec.title}: `, { bold: true, color: COLORS.ink, size: 18 }),
      wRun(rec.detail, { color: COLORS.muted, size: 18 })
    ], { shading: COLORS.goldSoft, borderLeft: { color: COLORS.gold, sz: 16 }, before: 30, after: 50, indentLeft: 60 }));
  });

  // Compact Master Answer Matrix before Detailed Review
  parts.push(wPageBreak());
  parts.push(sectionBanner('IV. MA TRẬN ĐÁP ÁN TỔNG HỢP', `${diagnostics.totalQuestions} CÂU`));
  parts.push(buildMasterAnswerGrid(diagnostics.items, true));

  return parts;
}

function buildMasterAnswerGrid(items = [], includeStatus = false) {
  const PER_ROW = 5;
  const colW = 1980;
  const rows = [];
  for (let i = 0; i < items.length; i += PER_ROW) {
    const slice = items.slice(i, i + PER_ROW);
    const cells = slice.map((it) => {
      const q = it.question || {};
      const keyShort = Array.isArray(q.options) && q.correctIndex !== undefined
        ? (q.options[Number(q.correctIndex)]?.id || String.fromCharCode(65 + Number(q.correctIndex)))
        : (String(q.correctAnswer || q.correctOrder || 'Tự luận').slice(0, 12));
      const mark = includeStatus ? (it.isCorrect ? ' ✓' : it.isEmpty ? ' ○' : ' ✗') : '';
      const fill = includeStatus
        ? (it.isCorrect ? COLORS.greenBg : it.isEmpty ? COLORS.slateBg : COLORS.redBg)
        : (Math.floor(i / PER_ROW) % 2 === 0 ? COLORS.white : COLORS.goldSoft);
      const color = includeStatus
        ? (it.isCorrect ? COLORS.green : it.isEmpty ? COLORS.slate : COLORS.red)
        : COLORS.vermilion;
      return wCell(
        wPara([
          wRun(`${it.number}. `, { bold: true, color: COLORS.ink, size: 17 }),
          wRun(`${keyShort}${mark}`, { bold: true, color, size: 17 })
        ], { align: 'center', after: 0, line: 220 }),
        { width: colW, fill, padV: 60, padH: 60 }
      );
    });
    while (cells.length < PER_ROW) {
      cells.push(wCell(wPara(''), { width: colW, fill: COLORS.white, padV: 60, padH: 60 }));
    }
    rows.push(wRow(cells));
  }
  return wTable(rows, [colW, colW, colW, colW, colW]);
}

function buildBlankAnswerSheet(totalQuestions = 100) {
  const PER_ROW = 4;
  const colW = 2475;
  const rows = [];
  for (let i = 0; i < totalQuestions; i += PER_ROW) {
    const cells = [];
    for (let j = 0; j < PER_ROW; j += 1) {
      const n = i + j + 1;
      if (n <= totalQuestions) {
        cells.push(wCell(
          wPara([
            wRun(`${String(n).padStart(2, '0')}.  `, { bold: true, size: 17, color: COLORS.ink }),
            wRun('○A  ○B  ○C  ○D', { size: 16, color: COLORS.muted })
          ], { align: 'center', after: 0, line: 230 }),
          { width: colW, fill: Math.floor(i / PER_ROW) % 2 === 0 ? COLORS.white : COLORS.goldSoft, padV: 70, padH: 60 }
        ));
      } else {
        cells.push(wCell(wPara(''), { width: colW, fill: COLORS.white, padV: 70, padH: 60 }));
      }
    }
    rows.push(wRow(cells));
  }
  return wTable(rows, [colW, colW, colW, colW]);
}

function buildQuestionCards({ items, mode, lang, skillMetaMap = {} }) {
  const isChinese = lang === 'zh';
  const showAnswers = mode === 'report' || mode === 'answer_key';
  const showUser = mode === 'report';
  const parts = [];

  let currentSkill = null;
  let sectionIdx = 0;

  items.forEach((it) => {
    const q = it.question || {};
    const sk = q.skill || 'reading';
    if (sk !== currentSkill) {
      currentSkill = sk;
      sectionIdx += 1;
      const smLabel = skillMetaMap[sk]?.label || sk;
      parts.push(sectionBanner(
        mode === 'exam_paper' ? `PHẦN ${sectionIdx}: ${smLabel}` : `CHI TIẾT PHẦN ${sectionIdx}: ${smLabel}`,
        mode === 'report' ? 'SO SÁNH BÀI LÀM & LỜI GIẢI' : mode === 'answer_key' ? 'ĐÁP ÁN, SCRIPT & GIẢI THÍCH' : 'CHÚ Ý ĐỌC KỸ YÊU CẦU'
      ));
    }

    const headerBg = showUser
      ? (it.isCorrect ? COLORS.greenBg : it.isEmpty ? COLORS.slateBg : COLORS.redBg)
      : COLORS.goldTint;
    const headerColor = showUser
      ? (it.isCorrect ? COLORS.green : it.isEmpty ? COLORS.slate : COLORS.red)
      : COLORS.vermilionDark;
    const statusText = showUser
      ? (it.isCorrect ? '✓ ĐÚNG' : it.isEmpty ? '○ BỎ TRỐNG' : `✗ SAI (${it.errorCategoryMeta?.shortLabel || 'Cần xem lại'})`)
      : (q.section || '');

    const cardRows = [];
    // Question Header Bar
    cardRows.push(wRow([
      wCell(
        wPara([
          wRun(`CÂU ${it.number}`, { bold: true, color: headerColor, size: 19 }),
          wRun(`  ·  ${q.section || it.skillLabel}`, { bold: true, color: COLORS.muted, size: 16 }),
          showUser && it.timeSec > 0 ? wRun(`  ·  ${it.timeSec}s${it.isOverTime ? ' (Quá giờ)' : ''}`, { color: it.isOverTime ? COLORS.red : COLORS.slate, size: 15 }) : '',
          showUser && it.isFlagged ? wRun('  ·  [ĐÃ GẮN CỜ]', { bold: true, color: COLORS.amberText, size: 15 }) : ''
        ], { after: 0 }),
        { width: 7300, fill: headerBg, borderColor: COLORS.borderGold, padV: 75, padH: 110 }
      ),
      wCell(
        wPara(statusText, { align: 'right', after: 0, runOpts: { bold: true, color: headerColor, size: 17 } }),
        { width: 2600, fill: headerBg, borderColor: COLORS.borderGold, padV: 75, padH: 100 }
      )
    ]));

    // Question Body Cell
    let bodyXml = '';
    const passage = getPassageTextBlock(q, isChinese);
    if (passage) {
      bodyXml += wPara([
        wRun(isChinese ? '阅读材料 · Văn bản: ' : 'Reading Text: ', { bold: true, color: COLORS.blue, size: 17 }),
        wRun(passage, { size: 18, color: COLORS.ink })
      ], { shading: COLORS.slateBg, borderLeft: { color: COLORS.blue, sz: 14 }, after: 70, indentLeft: 60 });
    }

    // Transcript / Dialogue
    const transcript = getTranscriptTextBlock(q, isChinese);
    if (transcript && (showAnswers || sk !== 'listening')) {
      bodyXml += wPara([
        wRun(sk === 'listening' ? '🎧 Audio Tape Script: ' : '💬 Hội thoại: ', { bold: true, color: COLORS.vermilion, size: 16 }),
        wRun(transcript, { size: 17, color: COLORS.muted })
      ], { shading: COLORS.goldSoft, borderLeft: { color: COLORS.gold, sz: 14 }, after: 70, indentLeft: 60 });
    }

    // Prompt Stem
    bodyXml += wPara(getQuestionTextBlock(q, isChinese), {
      after: 60,
      line: 270,
      runOpts: { bold: true, size: isChinese ? 22 : 19, color: COLORS.ink }
    });
    if (isChinese && q.promptPinyin) {
      bodyXml += wPara(q.promptPinyin, { after: 60, runOpts: { italic: true, size: 16, color: COLORS.vermilion } });
    }

    // Options or Writing lines
    if (Array.isArray(q.options) && q.options.length > 0) {
      q.options.forEach((opt, oi) => {
        const isKey = showAnswers && Number(q.correctIndex) === oi;
        const optTxt = getOptionLabel(opt, oi);
        const pyTxt = isChinese && opt.pinyin ? `  (${opt.pinyin}${opt.vi ? ` · ${opt.vi}` : ''})` : '';
        const prefix = isKey ? '✓ ' : (showUser && it.userAnswerDisplay.startsWith(`${opt.id || String.fromCharCode(65 + oi)}.`) && !it.isCorrect ? '✗ ' : '○ ');
        const color = isKey ? COLORS.green : (showUser && prefix === '✗ ' ? COLORS.red : COLORS.ink);
        const shade = isKey ? COLORS.greenBg : (showUser && prefix === '✗ ' ? COLORS.redBg : '');
        bodyXml += wPara([
          wRun(`${prefix}${optTxt}`, { bold: isKey || prefix === '✗ ', color, size: 18 }),
          showAnswers && pyTxt ? wRun(pyTxt, { italic: true, color: COLORS.muted, size: 15 }) : ''
        ], { after: 35, indentLeft: 180, shading: shade });
      });
    } else if (mode === 'exam_paper') {
      const lineCount = q.type === 'writing' || q.type === 'summary' ? 6 : 2;
      for (let l = 0; l < lineCount; l += 1) {
        bodyXml += wPara('________________________________________________________________________________', {
          after: 40,
          runOpts: { color: 'CBD5E1', size: 16 }
        });
      }
    }

    // Comparison & Official Explanation
    if (showAnswers) {
      if (showUser) {
        bodyXml += wPara([
          wRun('Bài làm của bạn: ', { bold: true, color: COLORS.muted, size: 17 }),
          wRun(it.userAnswerDisplay, { bold: true, color: it.isCorrect ? COLORS.green : COLORS.red, size: 17 }),
          wRun('   |   Đáp án chuẩn: ', { bold: true, color: COLORS.muted, size: 17 }),
          wRun(it.correctAnswerDisplay || 'Xem mẫu bên dưới', { bold: true, color: COLORS.green, size: 17 })
        ], { before: 50, after: 45, shading: COLORS.slateBg, indentLeft: 60 });
      } else if (it.correctAnswerDisplay) {
        bodyXml += wPara([
          wRun('Đáp án chuẩn / Mẫu: ', { bold: true, color: COLORS.green, size: 17 }),
          wRun(it.correctAnswerDisplay, { bold: true, color: COLORS.green, size: 17 })
        ], { before: 50, after: 45, shading: COLORS.greenBg, indentLeft: 60 });
      }

      if (q.explanation) {
        bodyXml += wPara([
          wRun('💡 Giải thích chi tiết: ', { bold: true, color: COLORS.amberText, size: 17 }),
          wRun(q.explanation, { size: 17, color: COLORS.ink })
        ], { after: 35, shading: COLORS.amberBg, borderLeft: { color: COLORS.gold, sz: 12 }, indentLeft: 60 });
      }

      if (q.examTipVi) {
        bodyXml += wPara([
          wRun('🎯 Chiến thuật phòng thi: ', { bold: true, color: COLORS.blue, size: 16 }),
          wRun(q.examTipVi, { italic: true, size: 16, color: COLORS.muted })
        ], { after: 20, indentLeft: 60 });
      }
    }

    cardRows.push(wRow([
      wCell(bodyXml, { width: 9900, gridSpan: 2, fill: COLORS.white, borderColor: COLORS.borderGold, padV: 95, padH: 130 })
    ]));

    parts.push(wTable(cardRows, [7300, 2600], { borderColor: COLORS.borderGold, borderSz: 6 }));
    parts.push(wPara('', { after: 90, line: 90 }));
  });

  return parts;
}

// ---------------------------------------------------------------------------
// 4. PACKAGE GENUINE OOXML .DOCX & TRIGGER DOWNLOAD
// ---------------------------------------------------------------------------
export function buildExamDocxBytes({
  exam,
  mode = 'report', // 'report' | 'exam_paper' | 'answer_key'
  lang = 'en',
  studentName = '',
  className = '',
  summary = null,
  diagnostics = null,
  sectionBudgetSec = {},
  sectionElapsedSec = {},
  skillMetaMap = {}
} = {}) {
  const questions = Array.isArray(exam?.questions) ? exam.questions : [];
  const items = diagnostics?.items || questions.map((q, idx) => ({
    idx,
    number: idx + 1,
    skill: q.skill || 'reading',
    skillLabel: skillMetaMap[q.skill || 'reading']?.label || q.skill || 'Reading',
    isCorrect: false,
    isEmpty: true,
    isFlagged: false,
    isOverTime: false,
    timeSec: 0,
    userAnswerDisplay: '(Chưa làm)',
    correctAnswerDisplay: Array.isArray(q.options) && q.correctIndex !== undefined
      ? getOptionLabel(q.options[Number(q.correctIndex)], Number(q.correctIndex))
      : String(q.correctAnswer || q.correctOrder || q.sampleAnswer || ''),
    question: q
  }));

  const bodyBlocks = [];
  bodyBlocks.push(...buildCoverHeader({ exam, mode, lang, studentName, className, summary, diagnostics }));

  if (mode === 'report' && diagnostics && summary) {
    bodyBlocks.push(...buildReportSummarySection({ exam, summary, diagnostics, sectionBudgetSec, sectionElapsedSec }));
    bodyBlocks.push(wPageBreak());
    bodyBlocks.push(...buildQuestionCards({ items, mode: 'report', lang, skillMetaMap }));
  } else if (mode === 'answer_key') {
    bodyBlocks.push(sectionBanner('I. MA TRẬN ĐÁP ÁN TỔNG HỢP', `${items.length} CÂU`));
    bodyBlocks.push(buildMasterAnswerGrid(items, false));
    bodyBlocks.push(wPageBreak());
    bodyBlocks.push(...buildQuestionCards({ items, mode: 'answer_key', lang, skillMetaMap }));
  } else {
    // Clean Printable Exam Paper
    bodyBlocks.push(sectionBanner('THÔNG TIN & PHÂN BỔ THỜI GIAN LÀM BÀI', `${exam?.durationMinutes || 60} PHÚT`));
    const secRows = [
      wRow([
        wCell(wPara('Phần Thi', { after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 4200, fill: COLORS.blue }),
        wCell(wPara('Số Câu', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 2200, fill: COLORS.blue }),
        wCell(wPara('Thời Gian Chuẩn', { align: 'center', after: 0, runOpts: { bold: true, color: COLORS.white, size: 18 } }), { width: 3500, fill: COLORS.blue })
      ], true)
    ];
    const counts = {};
    items.forEach((it) => { counts[it.skill] = (counts[it.skill] || 0) + 1; });
    Object.keys(counts).forEach((sk, i) => {
      const bg = i % 2 === 0 ? COLORS.white : COLORS.goldSoft;
      secRows.push(wRow([
        wCell(wPara(skillMetaMap[sk]?.label || sk, { after: 0, runOpts: { bold: true, size: 18 } }), { width: 4200, fill: bg }),
        wCell(wPara(`${counts[sk]} câu`, { align: 'center', after: 0, runOpts: { bold: true, size: 18 } }), { width: 2200, fill: bg }),
        wCell(wPara(sectionBudgetSec[sk] ? `${Math.round(sectionBudgetSec[sk] / 60)} phút` : 'Theo đề', { align: 'center', after: 0, runOpts: { size: 18 } }), { width: 3500, fill: bg })
      ]));
    });
    bodyBlocks.push(wTable(secRows, [4200, 2200, 3500]));
    bodyBlocks.push(...buildQuestionCards({ items, mode: 'exam_paper', lang, skillMetaMap }));
    bodyBlocks.push(wPageBreak());
    bodyBlocks.push(sectionBanner('PHIẾU TRẢ LỜI TRẮC NGHIỆM (ANSWER SHEET)', 'TÔ KÍN ĐÁP ÁN CHỌN'));
    bodyBlocks.push(buildBlankAnswerSheet(items.length));
  }

  // A4 Portrait, clean 0.65in margins (~936 dxa), printable width ~10030 (our tables sum to 9900)
  const sectPr = [
    '<w:sectPr>',
    '<w:headerReference w:type="default" r:id="rIdHeader"/>',
    '<w:footerReference w:type="default" r:id="rIdFooter"/>',
    '<w:pgSz w:w="11906" w:h="16838"/>',
    '<w:pgMar w:top="850" w:right="950" w:bottom="850" w:left="950" w:header="420" w:footer="420" w:gutter="0"/>',
    '</w:sectPr>'
  ].join('');

  const documentXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" ' +
    'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
    `<w:body>${bodyBlocks.join('')}${sectPr}</w:body></w:document>`;

  const contentTypesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
    '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' +
    '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
    '</Types>';

  const rootRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>';

  const docRelsXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
    '<Relationship Id="rIdHeader" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>' +
    '<Relationship Id="rIdFooter" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
    '</Relationships>';

  const stylesXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    '<w:docDefaults><w:rPrDefault><w:rPr>' +
    '<w:rFonts w:ascii="Segoe UI" w:hAnsi="Segoe UI" w:cs="Segoe UI" w:eastAsia="Microsoft YaHei"/>' +
    `<w:sz w:val="20"/><w:szCs w:val="20"/><w:color w:val="${COLORS.ink}"/>` +
    '</w:rPr></w:rPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>' +
    '</w:styles>';

  const headerXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    wPara([
      wRun('KIDS ACADEMY PRO  ·  ', { bold: true, color: COLORS.vermilion, size: 15 }),
      wRun(exam?.title || 'Hệ Thống Khảo Thí Song Ngữ', { color: COLORS.muted, size: 15 })
    ], { align: 'right', after: 0, borderBottom: { color: COLORS.gold, sz: 6 } }) +
    '</w:hdr>';

  const footerXml =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
    wPara([
      wRun(`Xuất từ Kids Academy Pro (${fmtDateVi()})   ·   Trang `, { color: COLORS.muted, size: 15 }),
      '<w:fldSimple w:instr="PAGE"/>',
      wRun(' / ', { color: COLORS.muted, size: 15 }),
      '<w:fldSimple w:instr="NUMPAGES"/>'
    ], { align: 'center', after: 0, borderTop: { color: COLORS.borderGold, sz: 4 } }) +
    '</w:ftr>';

  return buildZipArchiveBytes([
    { name: '[Content_Types].xml', data: contentTypesXml },
    { name: '_rels/.rels', data: rootRelsXml },
    { name: 'word/document.xml', data: documentXml },
    { name: 'word/_rels/document.xml.rels', data: docRelsXml },
    { name: 'word/styles.xml', data: stylesXml },
    { name: 'word/header1.xml', data: headerXml },
    { name: 'word/footer1.xml', data: footerXml }
  ]);
}

export function exportExamToWordDocx(options = {}) {
  const bytes = buildExamDocxBytes(options);
  const modeSuffix = options.mode === 'exam_paper' ? 'DeThi_Sach' : options.mode === 'answer_key' ? 'DapAn_GiaiThich' : 'BaoCao_KetQua';
  const fileName = `${safeFileSlug(options.exam?.title || 'KidsAcademy_Exam')}_${modeSuffix}.docx`;

  if (typeof window !== 'undefined' && typeof Blob !== 'undefined') {
    const blob = new Blob([bytes], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      } catch {}
    }, 1200);
  }
  return { ok: true, fileName, byteLength: bytes.length };
}
