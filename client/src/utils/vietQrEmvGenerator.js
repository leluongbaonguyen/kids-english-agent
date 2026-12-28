/**
 * vietQrEmvGenerator.js — 100% Authentic EMVCo / NAPAS 247 VietQR Payload & CRC-16 Generator
 *
 * Strictly follows NAPAS IBFT 247 (QRIBFTTA) EMVCo Merchant-Presented QR Specification:
 *  - Tag 00: Payload Format Indicator ("01")
 *  - Tag 01: Point of Initiation Method ("12" dynamic w/ amount, "11" static)
 *  - Tag 38: Consumer Account Info (GUID "A000000727" + Bank BIN 6 digits + Account No + "QRIBFTTA")
 *  - Tag 53: Transaction Currency ("704" = VND)
 *  - Tag 54: Transaction Amount (integer VND when > 0)
 *  - Tag 58: Country Code ("VN")
 *  - Tag 62: Additional Data (Tag 08 = Purpose / Transfer Content, ASCII-safe)
 *  - Tag 63: CRC-16/CCITT-FALSE (Poly 0x1021, Init 0xFFFF)
 *
 * Scannable natively by ALL Vietnamese banking & e-wallet apps:
 * Techcombank, MB Bank, Vietcombank, BIDV, VietinBank, ACB, VPBank, TPBank, MoMo, ZaloPay...
 */

export const VIETNAM_BANKS_CATALOG = Object.freeze([
  { code: 'TCB', bin: '970407', shortName: 'Techcombank', fullName: 'Techcombank (Ngân Hàng TMCP Kỹ Thương VN)', color: '#dc2626' },
  { code: 'MB', bin: '970422', shortName: 'MB Bank', fullName: 'MB Bank (Ngân Hàng TMCP Quân Đội)', color: '#1d4ed8' },
  { code: 'VCB', bin: '970436', shortName: 'Vietcombank', fullName: 'Vietcombank (Ngân Hàng TMCP Ngoại Thương VN)', color: '#15803d' },
  { code: 'BIDV', bin: '970418', shortName: 'BIDV', fullName: 'BIDV (Ngân Hàng TMCP Đầu Tư & Phát Triển VN)', color: '#0369a1' },
  { code: 'ICB', bin: '970415', shortName: 'VietinBank', fullName: 'VietinBank (Ngân Hàng TMCP Công Thương VN)', color: '#0284c7' },
  { code: 'ACB', bin: '970416', shortName: 'ACB', fullName: 'ACB (Ngân Hàng TMCP Á Châu)', color: '#2563eb' },
  { code: 'VPB', bin: '970432', shortName: 'VPBank', fullName: 'VPBank (Ngân Hàng TMCP Việt Nam Thịnh Vượng)', color: '#16a34a' },
  { code: 'TPB', bin: '970423', shortName: 'TPBank', fullName: 'TPBank (Ngân Hàng TMCP Tiên Phong)', color: '#7e22ce' },
  { code: 'STB', bin: '970403', shortName: 'Sacombank', fullName: 'Sacombank (Ngân Hàng TMCP Sài Gòn Thương Tín)', color: '#1e40af' },
  { code: 'VBA', bin: '970405', shortName: 'Agribank', fullName: 'Agribank (Ngân Hàng NN&PTNT Việt Nam)', color: '#991b1b' },
  { code: 'VIB', bin: '970441', shortName: 'VIB', fullName: 'VIB (Ngân Hàng TMCP Quốc Tế Việt Nam)', color: '#1d4ed8' },
  { code: 'HDB', bin: '970437', shortName: 'HDBank', fullName: 'HDBank (Ngân Hàng TMCP Phát Triển TP.HCM)', color: '#be123c' },
  { code: 'MSB', bin: '970426', shortName: 'MSB', fullName: 'MSB (Ngân Hàng TMCP Hàng Hải Việt Nam)', color: '#ea580c' },
  { code: 'OCB', bin: '970448', shortName: 'OCB', fullName: 'OCB (Ngân Hàng TMCP Phương Đông)', color: '#15803d' },
  { code: 'EIB', bin: '970431', shortName: 'Eximbank', fullName: 'Eximbank (Ngân Hàng TMCP Xuất Nhập Khẩu VN)', color: '#0284c7' },
  { code: 'SHB', bin: '970443', shortName: 'SHB', fullName: 'SHB (Ngân Hàng TMCP Sài Gòn - Hà Nội)', color: '#c2410c' },
  { code: 'SEAB', bin: '970440', shortName: 'SeABank', fullName: 'SeABank (Ngân Hàng TMCP Đông Nam Á)', color: '#b91c1c' },
  { code: 'LPB', bin: '970449', shortName: 'LPBank', fullName: 'LPBank (Ngân Hàng TMCP Lộc Phát VN)', color: '#ca8a04' },
  { code: 'NAB', bin: '970428', shortName: 'Nam A Bank', fullName: 'Nam A Bank (Ngân Hàng TMCP Nam Á)', color: '#b45309' },
  { code: 'SHBVN', bin: '970424', shortName: 'Shinhan Bank', fullName: 'Shinhan Bank Việt Nam', color: '#1e3a8a' },
  { code: 'VCCB', bin: '970454', shortName: 'BVBank', fullName: 'BVBank (Ngân Hàng TMCP Bản Việt)', color: '#0f766e' },
  { code: 'SCB', bin: '970429', shortName: 'SCB', fullName: 'SCB (Ngân Hàng TMCP Sài Gòn)', color: '#1d4ed8' },
  { code: 'CAKE', bin: '546034', shortName: 'CAKE by VPBank', fullName: 'Ngân Hàng Số CAKE by VPBank', color: '#db2777' },
  { code: 'TIMO', bin: '963388', shortName: 'Timo by BVBank', fullName: 'Ngân Hàng Số Timo by BVBank', color: '#7c3aed' },
  { code: 'VNPT', bin: '971011', shortName: 'VNPT Money', fullName: 'VNPT Money / Napas', color: '#0369a1' }
]);

export const DEFAULT_ADMIN_BANK = Object.freeze({
  bankName: 'Techcombank (Ngân Hàng TMCP Kỹ Thương VN)',
  bankCode: 'TCB',
  bankBin: '970407',
  bankAccountNumber: '1904200446',
  bankAccountName: 'LE LUONG BAO NGUYEN'
});

export function resolveVietnamBank({ bankBin = '', bankCode = '', bankName = '' } = {}) {
  const cleanBin = String(bankBin || '').replace(/\D/g, '');
  if (cleanBin) {
    const byBin = VIETNAM_BANKS_CATALOG.find((b) => b.bin === cleanBin);
    if (byBin) return byBin;
  }
  const cleanCode = String(bankCode || '').trim().toUpperCase();
  if (cleanCode) {
    const byCode = VIETNAM_BANKS_CATALOG.find(
      (b) => b.code === cleanCode || b.shortName.toUpperCase() === cleanCode
    );
    if (byCode) return byCode;
  }
  const cleanName = String(bankName || '').trim().toLowerCase();
  if (cleanName) {
    const byName = VIETNAM_BANKS_CATALOG.find(
      (b) => cleanName.includes(b.shortName.toLowerCase()) || cleanName.includes(b.code.toLowerCase())
    );
    if (byName) return byName;
  }
  return VIETNAM_BANKS_CATALOG[0]; // Techcombank 970407
}

export function sanitizeVietQrAccountNumber(accountNumber = '') {
  return String(accountNumber || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
}

export function formatAccountNumberDisplay(accountNumber = '') {
  const clean = sanitizeVietQrAccountNumber(accountNumber);
  if (clean.length === 10) return `${clean.slice(0, 4)} ${clean.slice(4, 8)} ${clean.slice(8)}`;
  return clean.replace(/(.{4})(?=.)/g, '$1 ');
}

export function sanitizeVietQrAddInfo(text = '', maxLen = 50) {
  return String(text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, (m) => (m === 'đ' ? 'd' : 'D'))
    .replace(/[^A-Za-z0-9 _.-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function tlv(tag, value) {
  const val = String(value ?? '');
  const len = String(val.length).padStart(2, '0');
  return `${tag}${len}${val}`;
}

/**
 * Exact EMVCo CRC-16/CCITT-FALSE (poly 0x1021, initial value 0xFFFF, no reflection, final XOR 0x0000).
 */
export function crc16CcittFalse(input = '') {
  let crc = 0xffff;
  const str = String(input || '');
  for (let i = 0; i < str.length; i += 1) {
    crc ^= (str.charCodeAt(i) & 0xff) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if (crc & 0x8000) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/**
 * Builds a 100% genuine EMVCo / NAPAS 247 VietQR string scannable by all Vietnam banking apps.
 */
export function buildVietQrEmvPayload({
  bankBin = DEFAULT_ADMIN_BANK.bankBin,
  bankCode = DEFAULT_ADMIN_BANK.bankCode,
  bankName = DEFAULT_ADMIN_BANK.bankName,
  accountNumber = DEFAULT_ADMIN_BANK.bankAccountNumber,
  amount = 0,
  addInfo = ''
} = {}) {
  const bank = resolveVietnamBank({ bankBin, bankCode, bankName });
  const bin = String(bankBin || '').replace(/\D/g, '').length === 6
    ? String(bankBin).replace(/\D/g, '')
    : bank.bin;
  const acct = sanitizeVietQrAccountNumber(accountNumber || DEFAULT_ADMIN_BANK.bankAccountNumber);
  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  const safeInfo = sanitizeVietQrAddInfo(addInfo, 50);

  // Tag 38: NAPAS VietQR Consumer Account Information
  const beneficiaryInfo = tlv('00', bin) + tlv('01', acct);
  const tag38Content =
    tlv('00', 'A000000727') +
    tlv('01', beneficiaryInfo) +
    tlv('02', 'QRIBFTTA');

  let payload = '';
  payload += tlv('00', '01'); // Payload Format Indicator
  payload += tlv('01', safeAmount > 0 ? '12' : '11'); // 12 = Dynamic QR, 11 = Static QR
  payload += tlv('38', tag38Content);
  payload += tlv('53', '704'); // VND (ISO 4217)
  if (safeAmount > 0) {
    payload += tlv('54', String(safeAmount));
  }
  payload += tlv('58', 'VN'); // Country Code
  if (safeInfo) {
    payload += tlv('62', tlv('08', safeInfo));
  }
  payload += '6304'; // CRC tag + length 04
  const crc = crc16CcittFalse(payload);
  return `${payload}${crc}`;
}

/**
 * Verifies any EMVCo VietQR payload's structure & CRC-16 checksum.
 */
export function verifyVietQrEmvPayload(payload = '') {
  const str = String(payload || '');
  if (str.length < 40 || !str.startsWith('000201')) {
    return { valid: false, reason: 'missing_header' };
  }
  const crcTagIdx = str.lastIndexOf('6304');
  if (crcTagIdx < 0 || crcTagIdx + 8 !== str.length) {
    return { valid: false, reason: 'missing_crc' };
  }
  const bodyWithTag = str.slice(0, crcTagIdx + 4);
  const embeddedCrc = str.slice(crcTagIdx + 4).toUpperCase();
  const computedCrc = crc16CcittFalse(bodyWithTag);
  const hasNapas = str.includes('A000000727') && str.includes('QRIBFTTA') && str.includes('5303704');
  return {
    valid: embeddedCrc === computedCrc && hasNapas,
    crc: embeddedCrc,
    expectedCrc: computedCrc,
    hasNapas
  };
}

/**
 * Optional official VietQR.io image URL (for printing/sharing when online).
 */
export function buildVietQrOfficialImageUrl({
  bankBin = DEFAULT_ADMIN_BANK.bankBin,
  bankCode = DEFAULT_ADMIN_BANK.bankCode,
  accountNumber = DEFAULT_ADMIN_BANK.bankAccountNumber,
  accountName = DEFAULT_ADMIN_BANK.bankAccountName,
  amount = 0,
  addInfo = '',
  template = 'compact2'
} = {}) {
  const bank = resolveVietnamBank({ bankBin, bankCode });
  const acct = sanitizeVietQrAccountNumber(accountNumber || DEFAULT_ADMIN_BANK.bankAccountNumber);
  const params = new URLSearchParams();
  const safeAmount = Math.max(0, Math.round(Number(amount) || 0));
  if (safeAmount > 0) params.set('amount', String(safeAmount));
  const cleanInfo = sanitizeVietQrAddInfo(addInfo, 50);
  if (cleanInfo) params.set('addInfo', cleanInfo);
  if (accountName) params.set('accountName', sanitizeVietQrAddInfo(accountName, 60));
  return `https://img.vietqr.io/image/${bank.bin}-${acct}-${template}.png?${params.toString()}`;
}
