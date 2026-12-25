import { memo, useState, useEffect, useId } from 'react';
import {
  DEFAULT_LAYOUT_MOTIF_ID,
  LAYOUT_MOTIF_IDS,
  resolveLayoutMotif
} from '../constants/layoutMotifsCatalog.js';
import {
  getLiveSystemSnapshot,
  subscribeLiveSystemConfig
} from '../services/liveSystemConfig.js';
import { BORDER_ANIM_PREVIEW_EVENT } from '../services/themeBorderEngine.js';

export const MASCOT_ART_URLS = Object.freeze(
  Object.fromEntries(LAYOUT_MOTIF_IDS.map((id) => [id, `/mascots/${id}.webp`]))
);

export function getMascotArtUrl(motifId = '') {
  const motif = resolveLayoutMotif(motifId);
  return MASCOT_ART_URLS[motif.id] || `/mascots/${DEFAULT_LAYOUT_MOTIF_ID}.webp`;
}

/**
 * useActiveLayoutMotif — Subscribes any component cleanly to the live Admin-controlled
 * 20-theme Layout Motif & Matching Kawaii Mascot (with optional preview override).
 */
export function useActiveLayoutMotif(overrideMotifId = '') {
  const [liveMotifId, setLiveMotifId] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID
  );

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => {
      const nextId = snap?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID;
      setLiveMotifId(nextId);
    });
    const onPreview = (ev) => {
      const pId = ev?.detail?.motifId;
      if (typeof pId === 'string') {
        setLiveMotifId(pId || getLiveSystemSnapshot()?.systemConfig?.layoutMotifId || DEFAULT_LAYOUT_MOTIF_ID);
      }
    };
    window.addEventListener('kids-layout-motif-preview', onPreview);
    return () => {
      unsub();
      window.removeEventListener('kids-layout-motif-preview', onPreview);
    };
  }, []);

  return resolveLayoutMotif(overrideMotifId || liveMotifId);
}

const INK = '#2b163c';

function KawaiiFace({ cy = 34, eyeSpan = 10, cheekSpan = 15, mouthY = 39, noseCol = '', smileW = 4.2, eyeR = 3.1 }) {
  return (
    <g>
      {/* Rosy blush cheeks */}
      <ellipse cx={32 - cheekSpan} cy={cy + 4.5} rx="4.2" ry="2.4" fill="#fb7185" opacity="0.6" />
      <ellipse cx={32 + cheekSpan} cy={cy + 4.5} rx="4.2" ry="2.4" fill="#fb7185" opacity="0.6" />
      {/* Big glossy kawaii eyes */}
      <circle cx={32 - eyeSpan} cy={cy} r={eyeR} fill={INK} />
      <circle cx={32 + eyeSpan} cy={cy} r={eyeR} fill={INK} />
      <circle cx={32 - eyeSpan - 1} cy={cy - 1.1} r={eyeR * 0.4} fill="#ffffff" />
      <circle cx={32 + eyeSpan - 1} cy={cy - 1.1} r={eyeR * 0.4} fill="#ffffff" />
      <circle cx={32 - eyeSpan + 1.1} cy={cy + 1.1} r={eyeR * 0.2} fill="#ffffff" opacity="0.85" />
      <circle cx={32 + eyeSpan + 1.1} cy={cy + 1.1} r={eyeR * 0.2} fill="#ffffff" opacity="0.85" />
      {noseCol && <ellipse cx="32" cy={cy + 3.2} rx="2.6" ry="1.9" fill={noseCol} />}
      {/* Happy curved kawaii smile */}
      <path
        d={`M ${32 - smileW} ${mouthY} Q 32 ${mouthY + 3.8} ${32 + smileW} ${mouthY}`}
        fill="none"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </g>
  );
}

function SparkleStars({ c1 = '#fde047', c2 = '#f9a8d4' }) {
  return (
    <g>
      <path d="M9 12 L10.3 15 L13.2 16.2 L10.3 17.4 L9 20.4 L7.7 17.4 L4.8 16.2 L7.7 15 Z" fill={c1} />
      <path d="M55 11 L56 13.4 L58.4 14.4 L56 15.4 L55 17.8 L54 15.4 L51.6 14.4 L54 13.4 Z" fill={c2} />
    </g>
  );
}

function renderMascotBody(id, uid) {
  switch (id) {
    /* 1. Rồng Thời Lý Thăng Long — Bé Rồng Lý Vàng chầu ngọc */
    case 'ly_dynasty_dragon':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#fb7185" />
          {/* Sinuous Lý Dragon golden cloud-tail + coral dorsal fins */}
          <path d="M12 48 C6 40, 12 28, 20 34 C14 42, 20 52, 32 54 C46 56, 56 48, 52 38" fill="none" stroke={`url(#${uid}_gA)`} strokeWidth="7.5" strokeLinecap="round" />
          <path d="M12 48 C6 40, 12 28, 20 34 C14 42, 20 52, 32 54 C46 56, 56 48, 52 38" fill="none" stroke={INK} strokeWidth="1.5" strokeLinecap="round" opacity="0.55" />
          {/* Imperial Lý curved crest mane & horns */}
          <path d="M22 18 Q16 6 24 8 Q26 14 28 17" fill="#fb7185" stroke={INK} strokeWidth="1.6" />
          <path d="M42 18 Q48 6 40 8 Q38 14 36 17" fill="#fb7185" stroke={INK} strokeWidth="1.6" />
          <path d="M32 6 L36 15 L28 15 Z" fill="#fef08a" stroke={INK} strokeWidth="1.5" />
          {/* Chubby golden dragon head */}
          <ellipse cx="32" cy="33" rx="19" ry="16.5" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="39" rx="13" ry="8" fill="#fef9c3" opacity="0.72" />
          {/* Flowing golden whiskers */}
          <path d="M14 35 Q6 33 7 40 M50 35 Q58 33 57 40" fill="none" stroke="#fde047" strokeWidth="2.2" strokeLinecap="round" />
          {/* Glossy highlight */}
          <ellipse cx="25" cy="23" rx="6" ry="3" transform="rotate(-22 25 23)" fill="#ffffff" opacity="0.48" />
          <KawaiiFace cy={31} eyeSpan={8.5} cheekSpan={13} mouthY={37} />
          {/* Sacred ruby Minh Châu pearl */}
          <circle cx="51" cy="48" r="6" fill="#fb7185" stroke="#fef08a" strokeWidth="1.6" />
          <circle cx="49" cy="46" r="2" fill="#ffffff" opacity="0.85" />
        </g>
      );

    /* 2. Trống Đồng Đông Sơn — Chim Lạc Vàng */
    case 'dong_son_bronze':
      return (
        <g>
          <SparkleStars c1="#fbbf24" c2="#38bdf8" />
          {/* Radiant Đông Sơn Sun Halo behind head */}
          <circle cx="32" cy="32" r="24" fill="none" stroke="#fbbf24" strokeWidth="1.4" strokeDasharray="3 3" opacity="0.75" />
          {/* Outstretched ceremonial golden wings */}
          <path d="M14 38 C4 30, 5 18, 17 24 L20 40 Z" fill="#f59e0b" stroke={INK} strokeWidth="1.8" />
          <path d="M50 38 C60 30, 59 18, 47 24 L44 40 Z" fill="#f59e0b" stroke={INK} strokeWidth="1.8" />
          {/* Royal Lạc crest plume */}
          <path d="M32 6 Q24 10 28 18 Q32 14 36 18 Q40 10 32 6 Z" fill="#fef08a" stroke={INK} strokeWidth="1.6" />
          {/* Plump golden bird body */}
          <ellipse cx="32" cy="36" rx="17" ry="18" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="43" rx="10" ry="8" fill="#fef3c7" />
          {/* Cute beak */}
          <polygon points="32,33 28.5,38 35.5,38" fill="#ea580c" stroke={INK} strokeWidth="1.4" />
          <KawaiiFace cy={30} eyeSpan={8} cheekSpan={12.5} mouthY={40.5} smileW={3} />
          <circle cx="32" cy="46" r="3.4" fill="#38bdf8" stroke="#fef08a" strokeWidth="1.3" />
        </g>
      );

    /* 3. Hoa Đào Nhật Tân — Mèo Đào Xuân */
    case 'nhat_tan_peach':
      return (
        <g>
          <SparkleStars c1="#f9a8d4" c2="#fde047" />
          {/* Cat ears */}
          <polygon points="15,24 18,9 29,18" fill="#fff5f8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="49,24 46,9 35,18" fill="#fff5f8" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
          <polygon points="18,22 20,13 26,18" fill="#f9a8d4" />
          <polygon points="46,22 44,13 38,18" fill="#f9a8d4" />
          {/* Chubby kitty head & silk collar */}
          <ellipse cx="32" cy="35" rx="19" ry="16.5" fill="#fff7fb" stroke={INK} strokeWidth="2" />
          <path d="M18 48 Q32 54 46 48 L44 55 Q32 60 20 55 Z" fill="#e11d48" stroke={INK} strokeWidth="1.6" />
          <circle cx="32" cy="54" r="4.2" fill="#fde047" stroke={INK} strokeWidth="1.4" />
          {/* Whiskers */}
          <path d="M11 35 L18 36 M11 39 L18 39 M53 35 L46 36 M53 39 L46 39" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.7" />
          <KawaiiFace cy={33} eyeSpan={8.5} cheekSpan={13} noseCol="#fb7185" mouthY={39} smileW={3.8} />
          {/* 5-petal Nhật Tân Peach Blossom on right ear */}
          <g transform="translate(46, 17)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle key={deg} cx={Math.cos((deg * Math.PI) / 180) * 5.2} cy={Math.sin((deg * Math.PI) / 180) * 5.2} r="3.6" fill="#f472b6" stroke="#fff5f8" strokeWidth="0.9" />
            ))}
            <circle cx="0" cy="0" r="2.6" fill="#fde047" />
          </g>
        </g>
      );

    /* 4. Khuê Văn Các — Cú Trạng Nguyên */
    case 'khue_van_cac':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#f87171" />
          {/* Royal Trạng Nguyên Winged Hat (Mũ Cánh Chuồn) */}
          <path d="M6 21 Q14 15 22 20 L22 24 Q14 25 6 21 Z" fill="#dc2626" stroke={INK} strokeWidth="1.5" />
          <path d="M58 21 Q50 15 42 20 L42 24 Q50 25 58 21 Z" fill="#dc2626" stroke={INK} strokeWidth="1.5" />
          <rect x="21" y="10" width="22" height="13" rx="5" fill="#b91c1c" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="16.5" r="3.2" fill="#fde047" />
          {/* Plump scholarly owl body */}
          <ellipse cx="32" cy="39" rx="18" ry="17" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="45" rx="11" ry="9" fill="#fef3c7" />
          {/* Round scholar glasses */}
          <circle cx="23.5" cy="34" r="6.5" fill="#fffbeb" stroke={INK} strokeWidth="1.8" />
          <circle cx="40.5" cy="34" r="6.5" fill="#fffbeb" stroke={INK} strokeWidth="1.8" />
          <line x1="30" y1="34" x2="34" y2="34" stroke={INK} strokeWidth="1.8" />
          <polygon points="32,35.5 29.5,40.5 34.5,40.5" fill="#f59e0b" stroke={INK} strokeWidth="1.3" />
          <KawaiiFace cy={34} eyeSpan={8.5} cheekSpan={13.5} mouthY={43} smileW={3} eyeR={2.7} />
        </g>
      );

    /* 5. Vịnh Hạ Long — Rồng Ngọc Hạ Long */
    case 'ha_long_jade_dragon':
      return (
        <g>
          <SparkleStars c1="#34d399" c2="#fde047" />
          {/* Emerald dragon horns & sea-fin ears */}
          <path d="M13 30 Q5 24 11 19 Q17 21 19 27" fill="#38bdf8" stroke={INK} strokeWidth="1.6" />
          <path d="M51 30 Q59 24 53 19 Q47 21 45 27" fill="#38bdf8" stroke={INK} strokeWidth="1.6" />
          <path d="M23 18 L19 8 L28 14 Z M41 18 L45 8 L36 14 Z" fill="#fde047" stroke={INK} strokeWidth="1.5" />
          {/* Jade chibi dragon head */}
          <ellipse cx="32" cy="34" rx="18.5" ry="16.5" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="12" ry="7" fill="#d1fae5" />
          {/* Wave collar */}
          <path d="M16 49 Q24 44 32 49 Q40 44 48 49 L46 56 Q32 60 18 56 Z" fill="#0ea5e9" stroke={INK} strokeWidth="1.6" />
          <circle cx="32" cy="52" r="3.5" fill="#fef08a" stroke={INK} strokeWidth="1.2" />
          <KawaiiFace cy={32} eyeSpan={8.5} cheekSpan={13} mouthY={38} />
        </g>
      );

    /* 6. Siêu Giáng Sinh Ông Già Noel — Tuần Lộc Mũi Đỏ */
    case 'christmas_santa_velvet':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#34d399" />
          {/* Cute reindeer antlers */}
          <path d="M19 20 L12 8 M15 13 L9 12 M16 15 L18 9" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M45 20 L52 8 M49 13 L55 12 M48 15 L46 9" stroke="#92400e" strokeWidth="3.2" strokeLinecap="round" />
          {/* Plush Santa Hat tilted cute */}
          <path d="M18 22 C22 6, 42 5, 48 18 L44 23 Z" fill="#e11d48" stroke={INK} strokeWidth="1.8" />
          <rect x="16" y="19" width="32" height="6.5" rx="3.2" fill="#ffffff" stroke={INK} strokeWidth="1.5" />
          <circle cx="49" cy="17" r="4.5" fill="#ffffff" stroke={INK} strokeWidth="1.4" />
          {/* Warm caramel reindeer head */}
          <ellipse cx="32" cy="36" rx="18.5" ry="15.5" fill="#d97706" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="41" rx="12" ry="8" fill="#fef3c7" />
          {/* Green holly festive collar + golden jingle bell */}
          <path d="M17 49 Q32 55 47 49 L45 56 Q32 60 19 56 Z" fill="#16a34a" stroke={INK} strokeWidth="1.6" />
          <circle cx="32" cy="54" r="4.2" fill="#fde047" stroke={INK} strokeWidth="1.4" />
          <KawaiiFace cy={33.5} eyeSpan={8.5} cheekSpan={13.5} mouthY={42.5} smileW={3.8} />
          {/* Glowing shiny red Rudolph nose! */}
          <circle cx="32" cy="37.5" r="4.5" fill="#f43f5e" stroke={INK} strokeWidth="1.5" />
          <circle cx="30.6" cy="36.1" r="1.5" fill="#ffffff" opacity="0.9" />
        </g>
      );

    /* 7. Pha Lê Tuyết Đêm Thánh — Người Tuyết Pha Lê */
    case 'christmas_snow_crystal':
      return (
        <g>
          <SparkleStars c1="#e0f2fe" c2="#fde047" />
          {/* Crystal blue top hat */}
          <rect x="20" y="7" width="24" height="14" rx="4" fill="#0284c7" stroke={INK} strokeWidth="1.8" />
          <rect x="14" y="18" width="36" height="5" rx="2.5" fill="#38bdf8" stroke={INK} strokeWidth="1.6" />
          <rect x="20" y="14" width="24" height="3.5" fill="#fde047" />
          {/* Snowy plush head & body */}
          <circle cx="32" cy="36" r="17.5" fill="#f8fafc" stroke={INK} strokeWidth="2" />
          <ellipse cx="26" cy="27" rx="5.5" ry="2.8" transform="rotate(-20 26 27)" fill="#bae6fd" opacity="0.6" />
          {/* Cozy striped scarf */}
          <path d="M16 48 Q32 54 48 48 L46 56 Q32 61 18 56 Z" fill="#f43f5e" stroke={INK} strokeWidth="1.6" />
          <rect x="38" y="50" width="6.5" height="10" rx="2.5" fill="#fb7185" stroke={INK} strokeWidth="1.4" />
          <KawaiiFace cy={33} eyeSpan={8.5} cheekSpan={13} mouthY={41} smileW={4} />
          {/* Cute orange carrot nose */}
          <polygon points="32,34.5 41,37 32,39.5" fill="#fb923c" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        </g>
      );

    /* 8. Nhà Bánh Gừng Kẹo Gậy — Bé Bánh Gừng */
    case 'christmas_gingerbread':
      return (
        <g>
          <SparkleStars c1="#fdba74" c2="#f472b6" />
          {/* Cute cookie ears/arms + round gingerbread head */}
          <circle cx="14" cy="45" r="7" fill="#c26a32" stroke={INK} strokeWidth="1.8" />
          <circle cx="50" cy="45" r="7" fill="#c26a32" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="32" cy="47" rx="14" ry="11" fill="#c26a32" stroke={INK} strokeWidth="1.8" />
          <circle cx="32" cy="29" r="17" fill="#d97736" stroke={INK} strokeWidth="2" />
          {/* Vanilla wavy icing crown */}
          <path d="M17 22 Q22 16 27 22 Q32 15 37 22 Q42 16 47 22" fill="none" stroke="#ffffff" strokeWidth="3.2" strokeLinecap="round" />
          {/* Peppermint red-green bow tie & buttons */}
          <polygon points="32,45 24,41 24,49" fill="#f43f5e" stroke={INK} strokeWidth="1.4" />
          <polygon points="32,45 40,41 40,49" fill="#f43f5e" stroke={INK} strokeWidth="1.4" />
          <circle cx="32" cy="45" r="3" fill="#4ade80" stroke={INK} strokeWidth="1.3" />
          <circle cx="32" cy="53" r="2.6" fill="#f472b6" stroke="#ffffff" strokeWidth="1.1" />
          <KawaiiFace cy={29} eyeSpan={7.5} cheekSpan={12} mouthY={35} smileW={4.2} />
        </g>
      );

    /* 9. Cực Quang Tuần Lộc Bay — Tuần Lộc Sao Băng */
    case 'christmas_aurora_reindeer':
      return (
        <g>
          <SparkleStars c1="#34d399" c2="#c084fc" />
          {/* Glowing aurora antlers */}
          <path d="M20 20 L12 8 M15 13 L8 13 M44 20 L52 8 M49 13 L56 13" stroke="#6ee7b7" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="12" cy="8" r="2.8" fill="#fef08a" />
          <circle cx="52" cy="8" r="2.8" fill="#fef08a" />
          {/* Pastel lavender starry reindeer */}
          <ellipse cx="32" cy="36" rx="18.5" ry="16" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="11.5" ry="7.5" fill="#f5d0fe" />
          {/* Starry cape collar */}
          <path d="M16 49 Q32 55 48 49 L45 57 Q32 61 19 57 Z" fill="#10b981" stroke={INK} strokeWidth="1.5" />
          <path d="M32 50 L33.5 53.5 L37 54.5 L33.5 55.8 L32 59 L30.5 55.8 L27 54.5 L30.5 53.5 Z" fill="#fde047" />
          <KawaiiFace cy={33} eyeSpan={8.5} cheekSpan={13} noseCol="#f472b6" mouthY={40.5} smileW={3.8} />
        </g>
      );

    /* 10. Rừng Thông Đèn Lồng Noel — Gấu Bông Noel */
    case 'christmas_pine_lantern':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#4ade80" />
          {/* Fluffy bear ears */}
          <circle cx="16" cy="19" r="7.5" fill="#b45309" stroke={INK} strokeWidth="1.8" />
          <circle cx="48" cy="19" r="7.5" fill="#b45309" stroke={INK} strokeWidth="1.8" />
          <circle cx="16" cy="19" r="4" fill="#fde68a" />
          <circle cx="48" cy="19" r="4" fill="#fde68a" />
          {/* Cute Christmas tree mini crown */}
          <polygon points="32,7 24,19 40,19" fill="#22c55e" stroke={INK} strokeWidth="1.5" />
          <circle cx="32" cy="7" r="2.6" fill="#fde047" />
          {/* Honey bear head */}
          <ellipse cx="32" cy="36" rx="19" ry="16.5" fill="#d97706" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="40" rx="9" ry="6.8" fill="#fef3c7" />
          {/* Festive scarf */}
          <path d="M16 49 Q32 55 48 49 L46 56 Q32 60 18 56 Z" fill="#e11d48" stroke={INK} strokeWidth="1.6" />
          <KawaiiFace cy={33.5} eyeSpan={8.5} cheekSpan={13.5} noseCol="#451a03" mouthY={41} smileW={3.6} />
        </g>
      );

    /* 11. Phượng Hoàng Cố Đô Huế — Bé Phượng Tím Huế */
    case 'hue_imperial_phoenix':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#d8b4fe" />
          {/* Regal triple phoenix plumes */}
          <path d="M32 16 Q24 5 18 10 Q25 13 28 19" fill="#f472b6" stroke={INK} strokeWidth="1.5" />
          <path d="M32 15 Q32 3 32 5 Q37 9 35 18" fill="#fde047" stroke={INK} strokeWidth="1.5" />
          <path d="M32 16 Q40 5 46 10 Q39 13 36 19" fill="#c084fc" stroke={INK} strokeWidth="1.5" />
          {/* Wings */}
          <ellipse cx="13" cy="39" rx="7" ry="11" transform="rotate(-18 13 39)" fill="#a855f7" stroke={INK} strokeWidth="1.7" />
          <ellipse cx="51" cy="39" rx="7" ry="11" transform="rotate(18 51 39)" fill="#a855f7" stroke={INK} strokeWidth="1.7" />
          {/* Royal violet phoenix body */}
          <ellipse cx="32" cy="37" rx="17.5" ry="17" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="44" rx="10" ry="8" fill="#fae8ff" />
          <polygon points="32,34.5 29,39 35,39" fill="#fde047" stroke={INK} strokeWidth="1.3" />
          <KawaiiFace cy={32} eyeSpan={8} cheekSpan={12.5} mouthY={42} smileW={3} />
        </g>
      );

    /* 12. Phố Cổ Đèn Lồng Hội An — Thỏ Đèn Lồng */
    case 'hoi_an_lantern_night':
      return (
        <g>
          <SparkleStars c1="#fbbf24" c2="#fb7185" />
          {/* Cute long bunny ears */}
          <ellipse cx="22" cy="14" rx="5.5" ry="12" transform="rotate(-10 22 14)" fill="#fffbeb" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="42" cy="14" rx="5.5" ry="12" transform="rotate(10 42 14)" fill="#fffbeb" stroke={INK} strokeWidth="1.9" />
          <ellipse cx="22" cy="14" rx="2.6" ry="7.5" transform="rotate(-10 22 14)" fill="#fda4af" />
          <ellipse cx="42" cy="14" rx="2.6" ry="7.5" transform="rotate(10 42 14)" fill="#fda4af" />
          {/* Fluffy bunny face */}
          <ellipse cx="32" cy="37" rx="18.5" ry="16" fill="#fffbeb" stroke={INK} strokeWidth="2" />
          <KawaiiFace cy={35} eyeSpan={8.5} cheekSpan={13} noseCol="#fb7185" mouthY={41} smileW={3.8} />
          {/* Miniature glowing Hội An Silk Lantern held on right */}
          <g transform="translate(50, 46)">
            <ellipse cx="0" cy="0" rx="7.5" ry="8.5" fill="#fb7185" stroke="#fde047" strokeWidth="1.5" />
            <ellipse cx="0" cy="0" rx="3.4" ry="8.5" fill="none" stroke="#fef08a" strokeWidth="1" />
            <line x1="0" y1="8.5" x2="0" y2="13.5" stroke="#fde047" strokeWidth="2" />
          </g>
        </g>
      );

    /* 13. Cầu Rồng Đà Nẵng — Bé Rồng Lửa Mini */
    case 'danang_dragon_bridge':
      return (
        <g>
          <SparkleStars c1="#fb923c" c2="#38bdf8" />
          {/* Fiery golden crest & horns */}
          <path d="M22 19 L17 8 L27 14 Z M42 19 L47 8 L37 14 Z" fill="#fef08a" stroke={INK} strokeWidth="1.6" />
          <path d="M27 15 Q32 4 37 15 Z" fill="#f97316" stroke={INK} strokeWidth="1.5" />
          <ellipse cx="32" cy="35" rx="19" ry="16.5" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="12" ry="7.5" fill="#fef08a" />
          {/* Ocean cyan Đà Nẵng scarf */}
          <path d="M16 49 Q32 55 48 49 L45 57 Q32 61 19 57 Z" fill="#0ea5e9" stroke={INK} strokeWidth="1.6" />
          <KawaiiFace cy={33} eyeSpan={8.5} cheekSpan={13} mouthY={39} />
        </g>
      );

    /* 14. Hoa Mai Vàng Phương Nam — Kỳ Lân Mai Vàng */
    case 'saigon_apricot_gold':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#fb923c" />
          {/* Golden unicorn horn */}
          <polygon points="32,5 26,20 38,20" fill="#fde047" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="19" cy="21" rx="5.5" ry="9" transform="rotate(-24 19 21)" fill="#fffbeb" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="45" cy="21" rx="5.5" ry="9" transform="rotate(24 45 21)" fill="#fffbeb" stroke={INK} strokeWidth="1.8" />
          {/* Sunny pastel unicorn head */}
          <ellipse cx="32" cy="37" rx="18.5" ry="16" fill="#fffdf5" stroke={INK} strokeWidth="2" />
          {/* Golden Mai Vàng 5-petal crown */}
          <g transform="translate(20, 22)">
            {[0, 72, 144, 216, 288].map((deg) => (
              <circle key={deg} cx={Math.cos((deg * Math.PI) / 180) * 4.5} cy={Math.sin((deg * Math.PI) / 180) * 4.5} r="3.2" fill="#facc15" stroke="#ea580c" strokeWidth="0.8" />
            ))}
            <circle cx="0" cy="0" r="2.2" fill="#ea580c" />
          </g>
          <KawaiiFace cy={36} eyeSpan={8.5} cheekSpan={13} mouthY={42} />
        </g>
      );

    /* 15. Sen Hồng Đồng Tháp Mười — Bé Ếch Lá Sen */
    case 'dong_thap_lotus_jade':
      return (
        <g>
          <SparkleStars c1="#f472b6" c2="#fde047" />
          {/* Cute protruding frog eye-domes */}
          <circle cx="21" cy="24" r="8" fill="#4ade80" stroke={INK} strokeWidth="1.9" />
          <circle cx="43" cy="24" r="8" fill="#4ade80" stroke={INK} strokeWidth="1.9" />
          {/* Plump emerald frog body */}
          <ellipse cx="32" cy="39" rx="20" ry="15.5" fill="#4ade80" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="45" rx="13" ry="7.5" fill="#dcfce7" />
          {/* Blooming Pink Lotus Flower Hat! */}
          <g transform="translate(32, 16)">
            <ellipse cx="-7" cy="2" rx="5.5" ry="3.5" transform="rotate(-24 -7 2)" fill="#f472b6" stroke={INK} strokeWidth="1.2" />
            <ellipse cx="7" cy="2" rx="5.5" ry="3.5" transform="rotate(24 7 2)" fill="#f472b6" stroke={INK} strokeWidth="1.2" />
            <ellipse cx="0" cy="-2" rx="4.5" ry="6.5" fill="#f9a8d4" stroke={INK} strokeWidth="1.2" />
            <circle cx="0" cy="2" r="2.6" fill="#fde047" />
          </g>
          <KawaiiFace cy={26} eyeSpan={11} cheekSpan={14.5} mouthY={38} smileW={5.2} eyeR={3.2} />
        </g>
      );

    /* 16. Tre Xanh Thánh Gióng — Ngựa Sắt Chibi */
    case 'lac_hong_bamboo':
      return (
        <g>
          <SparkleStars c1="#4ade80" c2="#fde047" />
          {/* Bamboo leaf plume + heroic ears */}
          <path d="M32 6 Q24 14 29 20 Q34 14 38 7 Z" fill="#4ade80" stroke={INK} strokeWidth="1.5" />
          <polygon points="18,22 20,10 28,18" fill="#cbd5e1" stroke={INK} strokeWidth="1.8" />
          <polygon points="46,22 44,10 36,18" fill="#cbd5e1" stroke={INK} strokeWidth="1.8" />
          {/* Cute silver-jade pony */}
          <ellipse cx="32" cy="36" rx="18.5" ry="16" fill="#e2e8f0" stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="42" rx="12" ry="7.5" fill="#ffffff" />
          {/* Red-gold Vietnamese Star Hero Shield */}
          <path d="M18 49 Q32 55 46 49 L43 58 Q32 61 21 58 Z" fill="#dc2626" stroke={INK} strokeWidth="1.6" />
          <polygon points="32,50 33.4,53.6 37,53.8 34.1,56 35.1,59.5 32,57.4 28.9,59.5 29.9,56 27,53.8 30.6,53.6" fill="#fde047" />
          <KawaiiFace cy={33.5} eyeSpan={8.5} cheekSpan={13} mouthY={41} />
        </g>
      );

    /* 17. Gốm Lam Bát Tràng — Cá Chép Men Lam */
    case 'bat_trang_celadon':
      return (
        <g>
          <SparkleStars c1="#93c5fd" c2="#ffffff" />
          {/* Flowing silk koi tail & fins */}
          <path d="M12 36 Q4 26 8 18 Q18 24 20 34 Z" fill="#3b82f6" stroke={INK} strokeWidth="1.6" />
          <path d="M52 36 Q60 26 56 18 Q46 24 44 34 Z" fill="#3b82f6" stroke={INK} strokeWidth="1.6" />
          <path d="M26 17 Q32 7 38 17 Z" fill="#60a5fa" stroke={INK} strokeWidth="1.6" />
          {/* Porcelain white-cobalt chibi koi */}
          <ellipse cx="32" cy="37" rx="18.5" ry="16" fill="#f8fafc" stroke="#1d4ed8" strokeWidth="2.2" />
          {/* Cobalt porcelain forehead blossom */}
          <circle cx="32" cy="24.5" r="4.5" fill="#2563eb" opacity="0.88" />
          <circle cx="32" cy="24.5" r="1.8" fill="#ffffff" />
          <KawaiiFace cy={36} eyeSpan={8.5} cheekSpan={13} mouthY={42} />
        </g>
      );

    /* 18. Cá Chép Vượt Vũ Môn — Cá Chép Vàng */
    case 'mid_autumn_carp':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#fb923c" />
          <path d="M12 36 Q4 25 9 18 Q18 24 20 34 Z" fill="#f97316" stroke={INK} strokeWidth="1.6" />
          <path d="M52 36 Q60 25 55 18 Q46 24 44 34 Z" fill="#f97316" stroke={INK} strokeWidth="1.6" />
          <path d="M25 18 Q32 6 39 18 Z" fill="#fde047" stroke={INK} strokeWidth="1.6" />
          <ellipse cx="32" cy="37" rx="18.5" ry="16" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="43" rx="11.5" ry="7.5" fill="#fef9c3" />
          <circle cx="32" cy="24.5" r="3.8" fill="#fef08a" stroke="#ea580c" strokeWidth="1.2" />
          <KawaiiFace cy={35.5} eyeSpan={8.5} cheekSpan={13} mouthY={42} />
        </g>
      );

    /* 19. Trạng Nguyên Cú Sao — Cú Sao Học Bá */
    case 'starlight_owl_scholar':
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#38bdf8" />
          {/* Graduation cap + golden star tassel */}
          <polygon points="32,6 10,16 32,24 54,16" fill="#312e81" stroke="#fde047" strokeWidth="1.6" strokeLinejoin="round" />
          <line x1="50" y1="17" x2="52" y2="28" stroke="#fde047" strokeWidth="2" />
          <circle cx="52" cy="29" r="2.6" fill="#fde047" />
          {/* Starry violet owl */}
          <ellipse cx="32" cy="39" rx="18" ry="17" fill={`url(#${uid}_gA)`} stroke={INK} strokeWidth="2" />
          <ellipse cx="32" cy="45" rx="11" ry="9" fill="#e0e7ff" />
          <polygon points="32,36 29.5,40.5 34.5,40.5" fill="#fbbf24" stroke={INK} strokeWidth="1.3" />
          <KawaiiFace cy={34} eyeSpan={8.5} cheekSpan={13} mouthY={43.5} smileW={3} />
        </g>
      );

    /* 20. Kỳ Lân Áo Dài Sao Vàng — Kỳ Lân Áo Dài */
    case 'kawaii_viet_unicorn':
    default:
      return (
        <g>
          <SparkleStars c1="#fde047" c2="#fb7185" />
          {/* Golden unicorn horn + ears */}
          <polygon points="32,5 26,19 38,19" fill="#fde047" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <ellipse cx="19" cy="20" rx="5.5" ry="9" transform="rotate(-24 19 20)" fill="#fff5f8" stroke={INK} strokeWidth="1.8" />
          <ellipse cx="45" cy="20" rx="5.5" ry="9" transform="rotate(24 45 20)" fill="#fff5f8" stroke={INK} strokeWidth="1.8" />
          {/* Snowy unicorn head */}
          <ellipse cx="32" cy="35" rx="18.5" ry="15.5" fill="#fff9fc" stroke={INK} strokeWidth="2" />
          {/* Crimson Áo Dài collar with bright 5-point Vietnamese Gold Star! */}
          <path d="M16 47 Q32 53 48 47 L46 58 Q32 62 18 58 Z" fill="#dc2626" stroke={INK} strokeWidth="1.6" />
          <polygon points="32,49.5 33.6,53.4 37.8,53.6 34.4,56 35.6,59.8 32,57.5 28.4,59.8 29.6,56 26.2,53.6 30.4,53.4" fill="#fde047" />
          <KawaiiFace cy={33.5} eyeSpan={8.5} cheekSpan={13} mouthY={40} />
        </g>
      );
  }
}

export const ThemeMascotArt = memo(function ThemeMascotArt({
  motifId = '',
  size = 44,
  className = '',
  showGlow = true,
  roundedFull = false,
  forceVector = false
}) {
  const uid = useId().replace(/:/g, '');
  const motif = resolveLayoutMotif(motifId);
  const [imgFailed, setImgFailed] = useState(false);
  const [mascotStyle, setMascotStyle] = useState(
    () => getLiveSystemSnapshot()?.systemConfig?.borderAnimConfig?.mascotStyle || 'realistic_3d'
  );

  useEffect(() => {
    setImgFailed(false);
  }, [motif.id]);

  useEffect(() => {
    const unsub = subscribeLiveSystemConfig((snap) => {
      const nextStyle = snap?.systemConfig?.borderAnimConfig?.mascotStyle || 'realistic_3d';
      setMascotStyle(nextStyle);
    });
    const onPreview = (ev) => {
      const nextStyle = ev?.detail?.config?.mascotStyle;
      if (nextStyle) setMascotStyle(nextStyle);
    };
    window.addEventListener(BORDER_ANIM_PREVIEW_EVENT, onPreview);
    return () => {
      unsub();
      window.removeEventListener(BORDER_ANIM_PREVIEW_EVENT, onPreview);
    };
  }, []);

  const useRealistic3D = !forceVector && !imgFailed && mascotStyle !== 'vector_kawaii';

  if (useRealistic3D) {
    const showLiveRing = Boolean(showGlow && Number(size) >= 34);
    return (
      <span
        className={`theme-mascot-3d-medallion shrink-0 select-none ${roundedFull ? 'is-rounded-full' : ''} ${showLiveRing ? 'has-live-ring' : ''} ${className}`}
        style={{ width: size, height: size }}
        role="img"
        aria-label={`${motif.mascotName} — ${motif.name}`}
        data-theme-mascot={motif.id}
        data-mascot-render="realistic_3d"
      >
        <img
          src={getMascotArtUrl(motif.id)}
          alt={`${motif.mascotName} — ${motif.name}`}
          width={size}
          height={size}
          loading="eager"
          decoding="async"
          draggable={false}
          onError={() => setImgFailed(true)}
          className="theme-mascot-3d-img"
        />
      </span>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      role="img"
      aria-label={`${motif.mascotName} — ${motif.name}`}
      data-theme-mascot={motif.id}
      data-mascot-render="vector_kawaii"
    >
      <defs>
        <radialGradient id={`${uid}_aura`} cx="50%" cy="46%" r="50%">
          <stop offset="0%" stopColor={motif.accentA} stopOpacity="0.34" />
          <stop offset="65%" stopColor={motif.accentB} stopOpacity="0.14" />
          <stop offset="100%" stopColor={motif.accentB} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}_gA`} x1="15%" y1="10%" x2="85%" y2="95%">
          <stop offset="0%" stopColor={motif.accentC} />
          <stop offset="52%" stopColor={motif.accentA} />
          <stop offset="100%" stopColor={motif.accentB} />
        </linearGradient>
      </defs>
      {showGlow && <circle cx="32" cy="34" r="30" fill={`url(#${uid}_aura)`} />}
      {renderMascotBody(motif.id, uid)}
    </svg>
  );
});

export default ThemeMascotArt;
