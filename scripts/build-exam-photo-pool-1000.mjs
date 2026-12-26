/**
 * build-exam-photo-pool-1000.mjs
 * Collects 1,400+ verified, clean, free-license Wikimedia Commons JPEG candidates
 * across all 32 exam semantic domains so Stage 2 (optimize_exam_pool_webp.py) can
 * download, verify, center-crop to 640x360 WebP, and produce EXACTLY 1,000 unique
 * local exam photos + client/src/data/examPhotoPool1000.json.
 */
import fs from 'node:fs';
import path from 'node:path';

const UA = 'KidsAcademyExamBuilder/1.0 (https://kids-english-agent.leluongbaonguyen.workers.dev; educational-app)';

export const DOMAIN_CATEGORY_MAP = {
  train_station: ['Category:Interiors of train stations', 'Category:Railway platforms', 'Category:Shinkansen trains', 'Category:Metro stations', 'Category:High-speed rail in China'],
  airport_gate: ['Category:Airport terminals', 'Category:Airport gates', 'Category:Baggage claims', 'Category:Airport check-in areas'],
  tea_house: ['Category:Green tea', 'Category:Chinese tea', 'Category:Tea houses', 'Category:Oolong tea'],
  coffee_shop: ['Category:Coffee shops', 'Category:Latte art', 'Category:Baristas', 'Category:Espresso', 'Category:Cafés'],
  restaurant: ['Category:Interiors of restaurants', 'Category:Chinese cuisine', 'Category:Dumplings', 'Category:Noodle dishes'],
  home_kitchen: ['Category:Home kitchens', 'Category:Kitchens', 'Category:Cooking'],
  hospital_clinic: ['Category:Hospital rooms', 'Category:Hospitals interiors', 'Category:Medical examinations', 'Category:Operating rooms'],
  dental_clinic: ['Category:Dental chairs', 'Category:Dental clinics', 'Category:Dental offices', 'Category:Dentists'],
  pharmacy: ['Category:Interiors of pharmacies', 'Category:Pharmacies', 'Category:Medicine bottles'],
  fruit_market: ['Category:Fruit markets', 'Category:Vegetable markets', 'Category:Farmers markets', 'Category:Apples'],
  clothing_boutique: ['Category:Interiors of clothing shops', 'Category:Clothing shops', 'Category:Shoe shops'],
  rain_street: ['Category:Umbrellas', 'Category:Rain in art and photography', 'Category:Rainy streets', 'Category:Wet streets'],
  snow_winter: ['Category:Winter landscapes', 'Category:Skiing', 'Category:Snowfall', 'Category:Snow-covered trees'],
  sunny_park: ['Category:City parks', 'Category:Botanical gardens', 'Category:Parks', 'Category:Public gardens'],
  mountain_trail: ['Category:Hiking trails', 'Category:Hiking', 'Category:Mountain paths', 'Category:Mountaineering'],
  library_desk: ['Category:Interiors of libraries', 'Category:Reading rooms', 'Category:University libraries'],
  school_classroom: ['Category:Classrooms', 'Category:Lecture halls', 'Category:University classrooms'],
  office_meeting: ['Category:Conference rooms', 'Category:Offices', 'Category:Meeting rooms', 'Category:Coworking spaces'],
  warehouse_coldchain: ['Category:Warehouses', 'Category:Shipping containers', 'Category:Forklifts', 'Category:Freight transport'],
  bank_finance: ['Category:Bank buildings', 'Category:Automated teller machines', 'Category:Stock exchanges', 'Category:Banknotes'],
  hotel_lobby: ['Category:Hotel lobbies', 'Category:Hotel rooms', 'Category:Reception desks'],
  museum_heritage: ['Category:Temple of Literature, Hanoi', 'Category:Imperial City, Hue', 'Category:Museums in Vietnam', 'Category:Interiors of museums'],
  tech_ai_lab: ['Category:Server rooms', 'Category:Data centers', 'Category:Computer laboratories', 'Category:Industrial robots'],
  green_energy: ['Category:Photovoltaic power stations', 'Category:Wind turbines', 'Category:Solar panels', 'Category:Green roofs'],
  ocean_ecology: ['Category:Coral reefs', 'Category:Tropical beaches', 'Category:Underwater photography', 'Category:Coastal landscapes'],
  sports_fitness: ['Category:Running tracks', 'Category:Athletics stadiums', 'Category:Indoor swimming pools', 'Category:Gymnasiums'],
  family_home: ['Category:Living rooms', 'Category:Dining rooms', 'Category:Bedrooms', 'Category:Modern interiors'],
  city_transit: ['Category:Electric buses', 'Category:Trams', 'Category:City buses', 'Category:Subway trains'],
  cyber_law: ['Category:Courtrooms', 'Category:Courthouses', 'Category:Gavels', 'Category:Law libraries'],
  language_study: ['Category:Dictionaries', 'Category:Notebooks', 'Category:Open books', 'Category:Bookshelves'],
  music_art: ['Category:Art galleries', 'Category:Pianos', 'Category:Symphony orchestras', 'Category:Museum exhibitions'],
  general_life: ['Category:Pedestrian streets', 'Category:Town squares', 'Category:Bicycles in cities', 'Category:Coffee cups']
};

// Target exact 1,000 photos: 8 flagship domains get 32, other 24 domains get 31 -> 8*32 + 24*31 = 1000
const FLAGSHIP_32 = new Set([
  'train_station', 'airport_gate', 'office_meeting', 'school_classroom',
  'library_desk', 'restaurant', 'coffee_shop', 'hospital_clinic'
]);

const BANNED_TITLE_RE = /\b(logo|icon|flag|map|diagram|chart|graph|svg|coat of arms|seal|emblem|stamp|poster|flyer|plaque|grave|cemetery|tomb|memorial|monument plaque|fortepan|b&w|black and white|monochrome|sketch|drawing|cartoon|comic|caricature|screenshot|scan|scanned|newspaper|book cover|magazine cover|damaged|ruins|abandoned|demolition|accident|crash|collision|wreck|fire|smoke|war|military|soldier|gun|weapon|bomb|funeral|protest|riot|police|arrest|prison|jail|blood|surgery|wound|injury|cadaver|corpse|autopsy|decay|cavity|caries|disease|rash|tumor|nude|naked|erotic|nsfw|sex|alcohol|drunk|cigarette|tobacco|drug|syringe|graveyard|obituary|death|skull|skeleton|creepy|statue of liberty stamp|signature|autograph|handwriting|document|certificate|invoice|receipt|form|letter|manuscript|passport|id card|floor plan|blueprint)\b|\b(17\d\d|18\d\d|19[0-8]\d)\b/i;

const BANNED_MEDICAL_RE = /\b(x-ray|radiograph|ct scan|mri|ultrasound|endoscop|biops|gross specimen|pathology|microscop|histolog|tooth extract|braces close|mouth open|ulcer|bleed)\b/i;

function cleanCaption(title, domain) {
  let s = String(title || '').replace(/^File:/i, '').replace(/\.[a-z0-9]{2,5}$/i, '');
  s = s.replace(/[_]+/g, ' ');
  // Remove trailing camera codes, hashes, IDs, dates
  s = s.replace(/\(\s*\d{6,}\s*\)/g, '');
  s = s.replace(/\b(IMG|DSC|DSCF|DSCN|PXL|SAM|DJI|WP|MVI|CRW|CIMG|P10\d|P11\d|P12\d)[ _-]?\d{2,}\b/gi, '');
  s = s.replace(/\b\d{4}[-_.]\d{2}[-_.]\d{2}\b/g, '');
  s = s.replace(/\b\d{6,}\b/g, '');
  s = s.replace(/\(\s*\)/g, '').replace(/\[\s*\]/g, '');
  s = s.replace(/\s{2,}/g, ' ').replace(/^[\s,.;:-]+|[\s,.;:-]+$/g, '');
  if (s.length < 4) return domain.replace(/_/g, ' ');
  return s.slice(0, 88).trim();
}

const STOPWORDS = new Set([
  'the', 'and', 'for', 'with', 'from', 'into', 'over', 'under', 'near', 'view', 'photo', 'image',
  'file', 'jpg', 'jpeg', 'png', 'interior', 'exterior', 'building', 'front', 'back', 'side',
  'left', 'right', 'at', 'in', 'on', 'of', 'to', 'by', 'de', 'la', 'le', 'der', 'die', 'das',
  'new', 'old', 'one', 'two', 'three', 'day', 'night', 'st', 'rd', 'ave', 'no', 'nr', 'img', 'dsc'
]);

function extractKeywords(caption, domain, category) {
  const raw = `${caption} ${domain.replace(/_/g, ' ')} ${String(category || '').replace(/^Category:/i, '').replace(/_/g, ' ')}`.toLowerCase();
  const tokens = raw.match(/[a-z][a-z-]{2,18}/g) || [];
  const out = [];
  for (const t of tokens) {
    if (STOPWORDS.has(t) || out.includes(t)) continue;
    out.push(t);
    if (out.length >= 10) break;
  }
  return out;
}

async function fetchCategoryFiles(catTitle, limit = 50) {
  const url = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({
    action: 'query',
    format: 'json',
    generator: 'categorymembers',
    gcmtitle: catTitle,
    gcmtype: 'file',
    gcmlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|sha1|extmetadata',
    iiurlwidth: '800'
  });
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA } });
      if (res.status === 429 || res.status >= 500) {
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return [];
      const data = await res.json();
      return Object.values(data?.query?.pages || {});
    } catch {
      await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
  return [];
}

function isGoodPhoto(page, domain) {
  const info = page?.imageinfo?.[0];
  if (!info || info.mime !== 'image/jpeg') return null;
  const w = Number(info.width) || 0;
  const h = Number(info.height) || 0;
  if (w < 960 || h < 540) return null;
  const ratio = w / h;
  // Clean landscape window so center-crop to 16:9 (1.778) keeps the full subject
  if (ratio < 1.25 || ratio > 2.2) return null;
  const lic = String(info.extmetadata?.LicenseShortName?.value || '');
  if (!/(CC0|Public domain|CC BY|CC-BY)/i.test(lic)) return null;
  const title = String(page.title || '');
  const desc = String(info.extmetadata?.ImageDescription?.value || '').replace(/<[^>]+>/g, ' ').slice(0, 140);
  if (BANNED_TITLE_RE.test(title) || BANNED_TITLE_RE.test(desc)) return null;
  if (['hospital_clinic', 'dental_clinic', 'pharmacy'].includes(domain) && BANNED_MEDICAL_RE.test(title + ' ' + desc)) return null;
  // Skip titles that are just camera numbers
  const baseName = title.replace(/^File:/i, '').replace(/\.[^.]+$/, '');
  if (/^(IMG|DSC|P\d|WP_|CIMG|\d)[\d _-]*$/i.test(baseName) && desc.trim().length < 8) return null;
  const thumb = info.thumburl || info.url;
  if (!thumb || !thumb.startsWith('https://')) return null;
  return {
    title,
    sha1: info.sha1 || title,
    w,
    h,
    ratio: Number(ratio.toFixed(2)),
    lic,
    thumb,
    desc
  };
}

async function main() {
  const outPath = process.argv[2] || path.resolve('C:/Users/ASUS/.gemini/antigravity/brain/e202f1df-69f7-461e-ae58-ea635b6d0ad2/scratch/exam-photo-manifest-1000.json');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });

  const globalSeenSha = new Set();
  const manifest = {};
  let totalCandidates = 0;

  const entries = Object.entries(DOMAIN_CATEGORY_MAP);
  for (const [domain, cats] of entries) {
    const quota = FLAGSHIP_32.has(domain) ? 32 : 31;
    // Collect ~2x quota as clean backup candidates so download failures never leave us short!
    const desiredCandidates = quota + 24;
    const picked = [];
    for (const cat of cats) {
      if (picked.length >= desiredCandidates) break;
      const pages = await fetchCategoryFiles(cat, 50);
      const valid = [];
      for (const p of pages) {
        const g = isGoodPhoto(p, domain);
        if (!g || globalSeenSha.has(g.sha1)) continue;
        // Prefer closer-to-16:9 ratios and descriptive titles
        const ratioPenalty = Math.abs(g.ratio - 1.78);
        const cap = cleanCaption(g.title, domain);
        const qualityScore = (cap.length >= 12 ? 2 : 0) - ratioPenalty * 2 + (g.w >= 1600 ? 0.5 : 0);
        valid.push({ ...g, cap, cat, score: qualityScore });
      }
      valid.sort((a, b) => b.score - a.score);
      for (const v of valid) {
        if (picked.length >= desiredCandidates) break;
        if (globalSeenSha.has(v.sha1)) continue;
        globalSeenSha.add(v.sha1);
        picked.push({
          domain,
          url: v.thumb,
          caption: v.cap,
          keywords: extractKeywords(v.cap, domain, v.cat),
          lic: v.lic,
          sha1: v.sha1,
          ratio: v.ratio
        });
      }
      await new Promise((r) => setTimeout(r, 140));
    }
    manifest[domain] = { quota, candidates: picked };
    totalCandidates += picked.length;
    console.log(`[${domain}] quota=${quota} candidates=${picked.length}`);
  }

  fs.writeFileSync(outPath, JSON.stringify({ generatedAt: new Date().toISOString(), totalCandidates, manifest }, null, 2));
  console.log(`Saved manifest: ${totalCandidates} candidates across ${entries.length} domains -> ${outPath}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
