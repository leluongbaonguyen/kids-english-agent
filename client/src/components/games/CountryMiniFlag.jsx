import React from 'react';

/**
 * Pure-SVG miniature country flag renderer so all 120 World Monopoly countries
 * display crisp, vibrant flags across Windows, macOS, Android, and iOS.
 */
const FLAG_SPECS = {
  'Việt Nam': ['vn', '#da251d', '#ffcd00'],
  'Nhật Bản': ['jp', '#ffffff', '#bc002d'],
  'Hàn Quốc': ['kr', '#ffffff', '#cd2e3a', '#0047a0'],
  'Trung Quốc': ['cn', '#de2910', '#ffde00'],
  'Thái Lan': ['h5', '#a51931', '#f4f5f8', '#2d2a4a'],
  Singapore: ['h2_crescent', '#ef3340', '#ffffff', '#ffffff'],
  Malaysia: ['canton_crescent', '#010066', '#cc0001', '#ffffff', '#ffcc00'],
  Indonesia: ['h2', '#ff0000', '#ffffff'],
  Philippines: ['tri', '#0038a8', '#ce1126', '#ffffff', '#fcd116'],
  'Ấn Độ': ['h3_dot', '#ff9933', '#ffffff', '#138808', '#000080'],
  Nepal: ['h2_crest', '#dc143c', '#003893', '#ffffff'],
  'Lào': ['h3_dot', '#ce1126', '#002868', '#ce1126', '#ffffff'],
  Campuchia: ['h3_crest', '#032ea1', '#e00025', '#032ea1', '#ffffff'],
  Brunei: ['diag', '#f7e017', '#ffffff', '#000000', '#cf1126'],
  Myanmar: ['h3_star', '#fecb00', '#34b233', '#ea2839', '#ffffff'],
  'Đài Loan': ['canton_sun', '#fe0000', '#000095', '#ffffff'],
  'Hồng Kông': ['dot', '#de2910', '#ffffff'],
  'Mông Cổ': ['v3_crest', '#c4272f', '#015197', '#c4272f', '#f9cf02'],
  Kazakhstan: ['dot', '#00afca', '#fec50c'],
  Uzbekistan: ['h3_crescent', '#0099b5', '#ffffff', '#1eb53a', '#ce1126'],
  'Sri Lanka': ['v3', '#ffbe29', '#00534e', '#8d153a'],
  Maldives: ['frame_crescent', '#d21034', '#007e3a', '#ffffff'],
  Bhutan: ['diag2', '#ffcc33', '#ff4e12', '#ffffff'],
  UAE: ['side_h3', '#ff0000', '#00732f', '#ffffff', '#000000'],
  Qatar: ['v2', '#8a1538', '#ffffff'],
  'Ả Rập Xê Út': ['h2_crest', '#006c35', '#006c35', '#ffffff'],
  Oman: ['side_h3', '#db161b', '#ffffff', '#db161b', '#008000'],
  Jordan: ['tri', '#000000', '#007a3d', '#ce1126', '#ffffff'],
  Israel: ['h3_star', '#ffffff', '#0038b8', '#ffffff', '#0038b8'],
  'Thổ Nhĩ Kỳ': ['crescent', '#e30a17', '#ffffff'],

  'Vương Quốc Anh': ['uk', '#012169', '#ffffff', '#c8102e'],
  'Pháp': ['v3', '#0055a4', '#ffffff', '#ef4135'],
  'Đức': ['h3', '#000000', '#dd0000', '#ffce00'],
  'Ý': ['v3', '#009246', '#ffffff', '#ce2b37'],
  'Tây Ban Nha': ['h3_crest', '#aa151b', '#f1bf00', '#aa151b', '#ad1519'],
  'Bồ Đào Nha': ['v2_dot', '#006600', '#ff0000', '#ffff00'],
  'Thụy Sĩ': ['ch', '#d52b1e', '#ffffff'],
  'Hà Lan': ['h3', '#ae1c28', '#ffffff', '#21468b'],
  'Bỉ': ['v3', '#000000', '#fae042', '#ed2939'],
  'Áo': ['h3', '#ed2939', '#ffffff', '#ed2939'],
  'Thụy Điển': ['nordic', '#006aa7', '#fecc00'],
  'Na Uy': ['nordic2', '#ba0c2f', '#ffffff', '#00205b'],
  'Đan Mạch': ['nordic', '#c60c30', '#ffffff'],
  'Phần Lan': ['nordic', '#ffffff', '#003580'],
  Iceland: ['nordic2', '#02529c', '#ffffff', '#dc1e35'],
  Ireland: ['v3', '#169b62', '#ffffff', '#ff883e'],
  'Hy Lạp': ['canton_cross', '#0d5eaf', '#ffffff'],
  'Ba Lan': ['h2', '#ffffff', '#dc143c'],
  'Séc': ['tri', '#ffffff', '#d7141a', '#11457e', '#11457e'],
  Hungary: ['h3', '#cd2a3e', '#ffffff', '#436f4d'],
  Croatia: ['h3_crest', '#ff0000', '#ffffff', '#171796', '#ff0000'],
  Romania: ['v3', '#002b7f', '#fcd116', '#ce1126'],
  Bulgaria: ['h3', '#ffffff', '#00966e', '#d62612'],
  Malta: ['v2_dot', '#ffffff', '#cf142b', '#c0c0c0'],
  'Síp': ['dot', '#ffffff', '#d57800'],
  Luxembourg: ['h3', '#ea141d', '#ffffff', '#51adcf'],
  Monaco: ['h2', '#ce1126', '#ffffff'],
  Estonia: ['h3', '#0072ce', '#000000', '#ffffff'],
  Latvia: ['h3', '#9e3039', '#ffffff', '#9e3039'],
  Lithuania: ['h3', '#fdb913', '#006a44', '#c1272d'],

  'Hoa Kỳ': ['us', '#0a3161', '#b31942', '#ffffff'],
  Canada: ['v3_leaf', '#ff0000', '#ffffff', '#ff0000', '#ff0000'],
  Mexico: ['v3_dot', '#006847', '#ffffff', '#ce1126', '#8b5a2b'],
  Brazil: ['br', '#009c3b', '#ffdf00', '#002776'],
  Argentina: ['h3_sun', '#74acdf', '#ffffff', '#74acdf', '#f6b40e'],
  Chile: ['canton_star', '#d52b1e', '#ffffff', '#0039a6'],
  Peru: ['v3', '#d91023', '#ffffff', '#d91023'],
  Colombia: ['h3', '#fcd116', '#003893', '#ce1126'],
  Ecuador: ['h3_crest', '#ffdd00', '#034ea2', '#ed1c24', '#8b5a2b'],
  Uruguay: ['canton_sun', '#ffffff', '#0038a8', '#fcd116'],
  Bolivia: ['h3', '#d52b1e', '#f9e300', '#007934'],
  Paraguay: ['h3_dot', '#d52b1e', '#ffffff', '#0038a8', '#f6b40e'],
  'Costa Rica': ['h5', '#002b7f', '#ffffff', '#ce1126'],
  Panama: ['h2', '#ffffff', '#072357', '#d21034'],
  Cuba: ['tri', '#002a8f', '#ffffff', '#cf142b', '#ffffff'],
  Jamaica: ['nordic', '#009b3a', '#fed100'],
  'CH Dominica': ['cross2', '#002d62', '#ce1126', '#ffffff'],
  Bahamas: ['tri', '#00778b', '#ffc72c', '#000000', '#000000'],
  Barbados: ['v3_dot', '#00267f', '#ffc726', '#00267f', '#000000'],
  'Trinidad & Tobago': ['diag', '#ce1126', '#ffffff', '#000000', '#ce1126'],
  'Úc': ['canton_star', '#00008b', '#ffffff', '#ff0000'],
  'New Zealand': ['canton_star', '#00247d', '#cc142b', '#ffffff'],
  Fiji: ['canton_crest', '#68bfe5', '#012169', '#ffffff'],
  Samoa: ['canton_star', '#ce1126', '#002b7f', '#ffffff'],
  Vanuatu: ['tri', '#d21034', '#009543', '#000000', '#fdce12'],
  'Papua New Guinea': ['diag2', '#000000', '#ce1126', '#ffcd00'],
  Tonga: ['canton_cross', '#c10000', '#ffffff'],
  Palau: ['dot', '#0099ff', '#ffde00'],
  Guatemala: ['v3_dot', '#4997d0', '#ffffff', '#4997d0', '#8b5a2b'],
  Honduras: ['h3_star', '#00bce4', '#ffffff', '#00bce4', '#00bce4'],

  'Ai Cập': ['h3_dot', '#ce1126', '#ffffff', '#000000', '#c09300'],
  Maroc: ['star', '#c1272d', '#006233'],
  'Nam Phi': ['tri', '#007749', '#e03c31', '#001489', '#ffb81c'],
  Kenya: ['h3_crest', '#000000', '#bb0000', '#006600', '#ffffff'],
  Tanzania: ['diag', '#1eb53a', '#fcd116', '#000000', '#00a3dd'],
  Ethiopia: ['h3_star', '#078930', '#fcdd09', '#da121a', '#0f47af'],
  Nigeria: ['v3', '#008751', '#ffffff', '#008751'],
  Ghana: ['h3_star', '#ce1126', '#fcd116', '#006b3f', '#000000'],
  Tunisia: ['crescent', '#e70013', '#ffffff'],
  Algeria: ['v2_crescent', '#006233', '#ffffff', '#d21034'],
  Madagascar: ['side_h2', '#ffffff', '#fc3d32', '#007e3a'],
  Seychelles: ['diag', '#003f87', '#fcd856', '#d62828', '#007a3d'],
  Mauritius: ['h3', '#ea2839', '#1a206d', '#00a551'],
  Namibia: ['diag', '#003580', '#ffffff', '#d21034', '#009543'],
  Botswana: ['h3_band', '#6da9d2', '#000000', '#ffffff'],
  Rwanda: ['h3_sun', '#20603d', '#fad201', '#00a1de', '#e5be01'],
  Uganda: ['h3_dot', '#000000', '#fcdc04', '#d90000', '#ffffff'],
  Senegal: ['v3_star', '#00853f', '#fdef42', '#e31b23', '#00853f'],
  'Bờ Biển Ngà': ['v3', '#f77f00', '#ffffff', '#009e60'],
  Mozambique: ['tri', '#007168', '#fce100', '#d21034', '#000000'],
  Zambia: ['dot', '#198a00', '#ef7d00'],
  Zimbabwe: ['h3_tri', '#319208', '#ffd200', '#de2010'],
  'Cabo Verde': ['h3_star', '#003893', '#cf2027', '#003893', '#f7d116'],
  Eritrea: ['tri', '#4189dd', '#12ad2b', '#ea0437', '#ffc726'],
  Georgia: ['ch', '#ffffff', '#ff0000'],
  Armenia: ['h3', '#d90012', '#0033a0', '#f2a800'],
  Azerbaijan: ['h3_crescent', '#00b5e2', '#ef3340', '#509e2f', '#ffffff'],
  Lebanon: ['h3_dot', '#ed1c24', '#ffffff', '#ed1c24', '#00a651'],
  Cameroon: ['v3_star', '#007a5e', '#ce1126', '#fcd116', '#fcd116'],
  Djibouti: ['tri', '#6ab2e7', '#12ad2b', '#ffffff', '#d7141a']
};

function CountryMiniFlag({ country = '', className = 'w-5 h-3.5 rounded-[3px]' }) {
  const spec = FLAG_SPECS[country];
  if (!spec) {
    return (
      <svg viewBox="0 0 24 16" className={`${className} shrink-0 shadow-xs border border-white/25`}>
        <rect width="24" height="16" fill="#0f172a" />
        <circle cx="12" cy="8" r="4.5" fill="#38bdf8" />
      </svg>
    );
  }
  const [kind, c1 = '#1e293b', c2 = '#ffffff', c3 = '#ef4444', c4 = '#facc15'] = spec;

  return (
    <svg viewBox="0 0 24 16" className={`${className} shrink-0 shadow-xs border border-white/25`} aria-label={country}>
      {kind === 'vn' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <polygon points="12,3 13.4,6.8 17.5,6.8 14.2,9.2 15.4,13 12,10.7 8.6,13 9.8,9.2 6.5,6.8 10.6,6.8" fill={c2} />
        </>
      )}
      {(kind === 'jp' || kind === 'dot') && (
        <>
          <rect width="24" height="16" fill={c1} />
          <circle cx="12" cy="8" r="4.4" fill={c2} />
        </>
      )}
      {kind === 'kr' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <circle cx="12" cy="8" r="4.2" fill={c3} />
          <path d="M12,3.8 A4.2,4.2 0 0,1 12,12.2 A2.1,2.1 0 0,1 12,8 A2.1,2.1 0 0,0 12,3.8 Z" fill={c2} />
          <line x1="4" y1="3" x2="6.5" y2="5.5" stroke="#111" strokeWidth="1.2" />
          <line x1="17.5" y1="10.5" x2="20" y2="13" stroke="#111" strokeWidth="1.2" />
        </>
      )}
      {kind === 'cn' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <polygon points="5.5,2.5 6.3,4.8 8.7,4.8 6.8,6.2 7.5,8.5 5.5,7.1 3.5,8.5 4.2,6.2 2.3,4.8 4.7,4.8" fill={c2} />
          <circle cx="10.2" cy="3" r="0.9" fill={c2} />
          <circle cx="11.4" cy="4.8" r="0.9" fill={c2} />
          <circle cx="11.2" cy="6.9" r="0.9" fill={c2} />
        </>
      )}
      {kind === 'star' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <polygon points="12,3.5 13.3,7 17,7 14,9.2 15.1,12.8 12,10.6 8.9,12.8 10,9.2 7,7 10.7,7" fill={c2} />
        </>
      )}
      {kind === 'crescent' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <circle cx="11" cy="8" r="4.3" fill={c2} />
          <circle cx="12.4" cy="8" r="3.4" fill={c1} />
          <circle cx="15.5" cy="8" r="1.3" fill={c2} />
        </>
      )}
      {kind === 'h2' && (
        <>
          <rect width="24" height="8" fill={c1} />
          <rect y="8" width="24" height="8" fill={c2} />
        </>
      )}
      {(kind === 'h2_crescent' || kind === 'h2_crest') && (
        <>
          <rect width="24" height="8" fill={c1} />
          <rect y="8" width="24" height="8" fill={c2} />
          <circle cx="7.5" cy="4" r="2.2" fill={c3} />
        </>
      )}
      {(kind === 'h3' || kind === 'h3_dot' || kind === 'h3_star' || kind === 'h3_sun' || kind === 'h3_crescent' || kind === 'h3_crest' || kind === 'h3_tri') && (
        <>
          <rect width="24" height="5.4" fill={c1} />
          <rect y="5.3" width="24" height="5.4" fill={c2} />
          <rect y="10.6" width="24" height="5.4" fill={c3} />
          {kind !== 'h3' && <circle cx="12" cy="8" r="2.1" fill={c4} />}
        </>
      )}
      {kind === 'h3_band' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect y="5" width="24" height="6" fill={c3} />
          <rect y="6" width="24" height="4" fill={c2} />
        </>
      )}
      {kind === 'h5' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect y="2.6" width="24" height="10.8" fill={c2} />
          <rect y="5.3" width="24" height="5.4" fill={c3} />
        </>
      )}
      {(kind === 'v3' || kind === 'v3_leaf' || kind === 'v3_dot' || kind === 'v3_star' || kind === 'v3_crest') && (
        <>
          <rect width="8" height="16" fill={c1} />
          <rect x="8" width="8" height="16" fill={c2} />
          <rect x="16" width="8" height="16" fill={c3} />
          {kind !== 'v3' && <circle cx="12" cy="8" r="2.3" fill={c4} />}
        </>
      )}
      {(kind === 'v2' || kind === 'v2_dot' || kind === 'v2_crescent') && (
        <>
          <rect width="10" height="16" fill={c1} />
          <rect x="10" width="14" height="16" fill={c2} />
          {kind !== 'v2' && <circle cx="10" cy="8" r="2.5" fill={c3} />}
        </>
      )}
      {kind === 'side_h3' && (
        <>
          <rect width="6" height="16" fill={c1} />
          <rect x="6" width="18" height="5.4" fill={c2} />
          <rect x="6" y="5.3" width="18" height="5.4" fill={c3} />
          <rect x="6" y="10.6" width="18" height="5.4" fill={c4} />
        </>
      )}
      {kind === 'side_h2' && (
        <>
          <rect width="8" height="16" fill={c1} />
          <rect x="8" width="16" height="8" fill={c2} />
          <rect x="8" y="8" width="16" height="8" fill={c3} />
        </>
      )}
      {kind === 'ch' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect x="10" y="3" width="4" height="10" fill={c2} />
          <rect x="7" y="6" width="10" height="4" fill={c2} />
        </>
      )}
      {kind === 'uk' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <path d="M0,0 L24,16 M24,0 L0,16" stroke={c2} strokeWidth="2.8" />
          <path d="M0,0 L24,16 M24,0 L0,16" stroke={c3} strokeWidth="1.2" />
          <rect x="9.5" width="5" height="16" fill={c2} />
          <rect y="5.5" width="24" height="5" fill={c2} />
          <rect x="10.5" width="3" height="16" fill={c3} />
          <rect y="6.5" width="24" height="3" fill={c3} />
        </>
      )}
      {(kind === 'nordic' || kind === 'nordic2') && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect x="7" width="3.5" height="16" fill={c2} />
          <rect y="6.2" width="24" height="3.5" fill={c2} />
          {kind === 'nordic2' && (
            <>
              <rect x="7.9" width="1.7" height="16" fill={c3} />
              <rect y="7.1" width="24" height="1.7" fill={c3} />
            </>
          )}
        </>
      )}
      {kind === 'cross2' && (
        <>
          <rect width="12" height="8" fill={c1} />
          <rect x="12" width="12" height="8" fill={c2} />
          <rect y="8" width="12" height="8" fill={c2} />
          <rect x="12" y="8" width="12" height="8" fill={c1} />
          <rect x="10.5" width="3" height="16" fill={c3} />
          <rect y="6.5" width="24" height="3" fill={c3} />
        </>
      )}
      {kind === 'us' && (
        <>
          <rect width="24" height="16" fill={c3} />
          <rect y="0" width="24" height="2.4" fill={c2} />
          <rect y="4.5" width="24" height="2.4" fill={c2} />
          <rect y="9" width="24" height="2.4" fill={c2} />
          <rect y="13.6" width="24" height="2.4" fill={c2} />
          <rect width="11" height="9" fill={c1} />
          <circle cx="3.5" cy="3" r="1" fill="#fff" />
          <circle cx="7.5" cy="3" r="1" fill="#fff" />
          <circle cx="5.5" cy="6" r="1" fill="#fff" />
        </>
      )}
      {(kind === 'canton_star' || kind === 'canton_sun' || kind === 'canton_cross' || kind === 'canton_crescent' || kind === 'canton_crest') && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect y="4" width="24" height="2.5" fill={c2} opacity="0.55" />
          <rect y="10" width="24" height="2.5" fill={c2} opacity="0.55" />
          <rect width="11" height="9" fill={c3} />
          <circle cx="5.5" cy="4.5" r="2.2" fill={c4} />
        </>
      )}
      {kind === 'tri' && (
        <>
          <rect width="24" height="8" fill={c2} />
          <rect y="8" width="24" height="8" fill={c3} />
          <polygon points="0,0 11,8 0,16" fill={c1} />
          <circle cx="4.2" cy="8" r="1.6" fill={c4} />
        </>
      )}
      {(kind === 'diag' || kind === 'diag2') && (
        <>
          <rect width="24" height="16" fill={c1} />
          <polygon points="0,16 24,0 24,16" fill={c2} />
          <line x1="0" y1="16" x2="24" y2="0" stroke={c3} strokeWidth="4" />
        </>
      )}
      {kind === 'br' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <polygon points="12,2 21,8 12,14 3,8" fill={c2} />
          <circle cx="12" cy="8" r="3" fill={c3} />
        </>
      )}
      {kind === 'frame_crescent' && (
        <>
          <rect width="24" height="16" fill={c1} />
          <rect x="4" y="3" width="16" height="10" fill={c2} />
          <circle cx="12" cy="8" r="2.5" fill={c3} />
        </>
      )}
    </svg>
  );
}

export default React.memo(CountryMiniFlag);
