import { loadImageFromUrl } from '@/lib/photobooth/renderers/canvasHelpers';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// 1. Remaja Laki-laki Berpeci Oranye & Berkacamata Tebal (Close-up Pojok Kanan Bawah Strip Kiri)
const BOY_PECI_ZINE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 360" width="320" height="360">
  <!-- Peci Oranye tinggi dengan lipatan & tekstur rajut komik -->
  <path d="M56 128 C58 46 276 42 290 124 L286 164 L54 162 Z" fill="#FF781F" stroke="#0C0C0E" stroke-width="7" stroke-linejoin="round"/>
  <path d="M74 96 Q170 74 268 96" stroke="#0C0C0E" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M88 118 Q170 104 256 118" stroke="#0C0C0E" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M120 66 L116 92 M168 58 L168 86 M216 64 L220 92" stroke="#0C0C0E" stroke-width="4" stroke-linecap="round"/>
  <!-- Telinga kiri -->
  <path d="M54 196 C24 196 22 254 56 258" fill="#FFE0B5" stroke="#0C0C0E" stroke-width="7" stroke-linejoin="round"/>
  <path d="M40 218 Q48 228 42 238" stroke="#0C0C0E" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- Wajah close-up komik indie -->
  <path d="M54 154 L286 154 L296 278 C296 322 214 342 152 338 C90 334 56 296 54 246 Z" fill="#FFE0B5" stroke="#0C0C0E" stroke-width="7" stroke-linejoin="round"/>
  <!-- Alis tebal ekspresif -->
  <path d="M78 178 Q112 160 144 176" stroke="#0C0C0E" stroke-width="7" fill="none" stroke-linecap="round"/>
  <path d="M188 176 Q224 158 258 176" stroke="#0C0C0E" stroke-width="7" fill="none" stroke-linecap="round"/>
  <!-- Kacamata bingkai hitam tebal melengkung -->
  <path d="M68 190 Q112 182 152 192 L148 242 Q110 252 68 240 Z" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="8" stroke-linejoin="round"/>
  <path d="M184 192 Q226 182 268 190 L264 240 Q224 252 188 242 Z" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="8" stroke-linejoin="round"/>
  <path d="M150 206 Q168 198 186 206" stroke="#0C0C0E" stroke-width="7" fill="none"/>
  <line x1="54" y1="202" x2="68" y2="204" stroke="#0C0C0E" stroke-width="7"/>
  <line x1="268" y1="202" x2="290" y2="200" stroke="#0C0C0E" stroke-width="7"/>
  <!-- Mata berbinar -->
  <circle cx="114" cy="216" r="12" fill="#0C0C0E"/>
  <circle cx="222" cy="216" r="12" fill="#0C0C0E"/>
  <circle cx="119" cy="211" r="4" fill="#FFFFFF"/>
  <circle cx="227" cy="211" r="4" fill="#FFFFFF"/>
  <!-- Hidung & senyum tipis percaya diri -->
  <path d="M168 220 L162 254 L178 258" stroke="#0C0C0E" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
  <path d="M126 286 Q168 308 214 282" stroke="#0C0C0E" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M154 304 Q168 310 182 304" stroke="#0C0C0E" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- Kerah baju koko biru terpotong habis di tepi bawah & kanan -->
  <path d="M36 360 L66 306 L160 342 L252 302 L320 318 L320 360 Z" fill="#2442E6" stroke="#0C0C0E" stroke-width="7" stroke-linejoin="round"/>
  <path d="M148 340 L158 360 M186 334 L196 360" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round"/>
</svg>`;

// 2. Sketsa Tinta Putih Remaja Perempuan Berhijab + Megafon (Pojok Kiri Bawah Strip Kanan)
const GIRL_HIJAB_MEGAFONE_ZINE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 340 420" width="340" height="420">
  <!-- Kilatan petir putih ekspresif -->
  <path d="M256 36 L224 94 L256 94 L228 152 L288 78 L256 78 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <!-- Hijab santun dinamis tiga-perempat menoleh kanan-atas -->
  <path d="M32 152 C32 62 178 48 198 134 C206 170 212 228 218 286 L28 294 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="7" stroke-linejoin="round"/>
  <!-- Lipatan kain hijab -->
  <path d="M56 120 Q114 82 174 108" stroke="#F8F8F5" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M46 196 Q74 236 62 282" stroke="#F8F8F5" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- Wajah 3/4 -->
  <path d="M90 124 C104 94 176 96 184 136 L180 206 C176 232 118 238 96 210 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <!-- Alis, mata bersemangat & senyum -->
  <path d="M122 142 Q136 132 150 140" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M162 140 Q172 132 180 140" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <circle cx="138" cy="158" r="5" fill="#F8F8F5"/>
  <circle cx="170" cy="156" r="5" fill="#F8F8F5"/>
  <path d="M162 164 L168 178 L156 180" stroke="#F8F8F5" stroke-width="4" fill="none" stroke-linecap="round"/>
  <path d="M138 194 Q154 208 170 194" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <!-- Jilbab menutup dada & bahu -->
  <path d="M0 420 L24 276 L216 266 L252 420 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="7" stroke-linejoin="round"/>
  <path d="M64 252 Q132 326 202 256" stroke="#F8F8F5" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M84 316 Q134 344 186 312" stroke="#F8F8F5" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- Megafon komik besar diarahkan ke kanan-atas -->
  <g transform="translate(178, 198) rotate(-18)">
    <path d="M0 -14 L108 -52 L118 46 L0 16 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="7" stroke-linejoin="round"/>
    <ellipse cx="113" cy="-3" rx="14" ry="49" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6"/>
    <path d="M24 18 L28 62 L48 62 L44 20" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
    <!-- Garis arsiran komik di corong -->
    <line x1="66" y1="-26" x2="94" y2="-36" stroke="#F8F8F5" stroke-width="4" stroke-linecap="round"/>
    <line x1="72" y1="16" x2="98" y2="24" stroke="#F8F8F5" stroke-width="4" stroke-linecap="round"/>
  </g>
  <!-- Gelombang suara ke kanan-atas -->
  <path d="M302 124 L328 108 M310 156 L336 152 M306 188 L330 200" stroke="#F8F8F5" stroke-width="6" stroke-linecap="round"/>
</svg>`;

// 3. Kompas Dinamis + Lencana Bintang & Garis Gerak (Tepi Atas Kanan Foto 1 Strip Kiri)
const TOP_RIGHT_COMIC_DOODLE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 200" width="280" height="200">
  <!-- Garis gerak miring -->
  <line x1="16" y1="42" x2="88" y2="24" stroke="#0C0C0E" stroke-width="6" stroke-linecap="round"/>
  <line x1="28" y1="68" x2="78" y2="56" stroke="#2442E6" stroke-width="6" stroke-linecap="round"/>
  <!-- Lencana bintang oranye -->
  <polygon points="88,128 102,102 130,104 114,126 128,150 100,144 82,164 84,136 58,126" fill="#FF781F" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
  <!-- Kompas dinamis biru-putih -->
  <circle cx="192" cy="96" r="66" fill="#2442E6" stroke="#0C0C0E" stroke-width="7"/>
  <circle cx="192" cy="96" r="46" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="5"/>
  <polygon points="192,56 208,96 192,136 176,96" fill="#FF781F" stroke="#0C0C0E" stroke-width="5" stroke-linejoin="round"/>
  <polygon points="192,56 208,96 176,96" fill="#2442E6" stroke="#0C0C0E" stroke-width="4" stroke-linejoin="round"/>
  <circle cx="192" cy="96" r="8" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="4"/>
</svg>`;

// 4. Tangan Komik Sweeping dari Tepi Kiri ke Kanan-Atas (Celah Kiri Foto 1-2 Strip Kiri)
const COMIC_HAND_SWEEPING_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 140" width="260" height="140">
  <g transform="rotate(-14 40 90)">
    <!-- Lengan biru -->
    <rect x="-12" y="64" width="96" height="46" rx="8" fill="#2442E6" stroke="#0C0C0E" stroke-width="6"/>
    <!-- Manset putih -->
    <rect x="72" y="60" width="22" height="54" rx="4" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="6"/>
    <!-- Telapak & jari peace/tunjuk ceria -->
    <path d="M94 64 L156 54 L224 40 C236 38 242 54 228 60 L174 74 L232 76 C244 78 244 94 230 96 L168 96 C164 114 136 122 94 112 Z" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
    <path d="M138 78 Q154 84 166 78" stroke="#0C0C0E" stroke-width="4" fill="none" stroke-linecap="round"/>
  </g>
</svg>`;

// 5. Stiker Komik Oranye Bulan Sabit + Ledakan Bintang (Celah Kanan Foto 2-3 Strip Kiri)
const ORANGE_CRESCENT_BURST_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 180" width="200" height="180">
  <!-- Burst komik -->
  <polygon points="104,10 124,44 164,26 154,66 192,86 154,106 168,144 126,132 106,170 84,132 42,146 58,106 18,88 56,64 42,26 84,44" fill="#FF781F" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
  <!-- Bulan Sabit putih tebal di tengah -->
  <path d="M118 48 C82 52 68 94 90 120 C110 142 142 134 152 114 C128 122 108 106 106 84 C104 66 110 56 118 48 Z" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
  <!-- Bintang kecil -->
  <polygon points="146,56 152,70 166,72 154,82 158,96 146,88 134,96 138,82 126,72 140,70" fill="#2442E6" stroke="#0C0C0E" stroke-width="4"/>
</svg>`;

// 6. Roket Masa Depan + Kompas + Comic Burst (Isian #0B0B0D + Outline Putih Tebal 6px — Celah Foto 1-2 Strip Kanan)
const DARK_ROCKET_COMPASS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 380 210" width="380" height="210">
  <!-- Comic burst siluet hitam pekat + kontur putih tebal -->
  <path d="M18 138 L62 110 L42 66 L96 74 L126 24 L164 62 L218 22 L238 66 L316 28 L296 86 L362 96 L306 134 L336 178 L266 164 L230 198 L184 166 L124 196 L108 156 L36 174 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <!-- Kompas kiri -->
  <circle cx="96" cy="118" r="46" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6"/>
  <circle cx="96" cy="118" r="34" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="3" stroke-dasharray="6 5"/>
  <polygon points="96,82 108,118 96,154 84,118" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="96" cy="118" r="6" fill="#F8F8F5"/>
  <!-- Roket melesat diagonal kanan-atas -->
  <g transform="translate(248, 92) rotate(42)">
    <path d="M0 -62 L26 -20 L26 42 L-26 42 L-26 -20 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
    <path d="M-26 16 L-48 48 L-26 42 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
    <path d="M26 16 L48 48 L26 42 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="0" cy="-2" r="12" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="5"/>
    <line x1="-14" y1="26" x2="14" y2="26" stroke="#F8F8F5" stroke-width="4"/>
    <path d="M-16 48 L0 76 L16 48" fill="none" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  </g>
</svg>`;

// 7. Bulan Sabit, Lentera & Sparkles dalam Siluet Bulat Besar (Celah Kanan Foto 2-3 Strip Kanan)
const DARK_MOON_LANTERN_BADGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 220" width="220" height="220">
  <!-- Siluet bulat besar hitam pekat + kontur putih 6px -->
  <circle cx="110" cy="110" r="98" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="7"/>
  <circle cx="110" cy="110" r="84" fill="none" stroke="#F8F8F5" stroke-width="3" stroke-dasharray="8 6"/>
  <!-- Bulan Sabit -->
  <path d="M98 46 C60 54 46 98 70 132 C92 162 134 156 150 132 C120 140 94 120 90 90 C86 68 92 54 98 46 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <!-- Lentera Bercahaya -->
  <line x1="152" y1="36" x2="152" y2="60" stroke="#F8F8F5" stroke-width="5"/>
  <path d="M132 60 H172 L182 82 L172 136 H132 L122 82 Z" fill="#0B0B0D" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <path d="M142 136 L152 158 L162 136" fill="none" stroke="#F8F8F5" stroke-width="5"/>
  <circle cx="152" cy="100" r="9" fill="#F8F8F5"/>
  <!-- Sparkles -->
  <path d="M114 48 L119 64 L135 69 L119 74 L114 90 L109 74 L93 69 L109 64 Z" fill="#F8F8F5"/>
  <path d="M78 158 L81 168 L91 171 L81 174 L78 184 L75 174 L65 171 L75 168 Z" fill="#F8F8F5"/>
</svg>`;

let cachedZineImages: {
  boyPeci: HTMLImageElement;
  girlMegaphone: HTMLImageElement;
  topRightDoodle: HTMLImageElement;
  comicHand: HTMLImageElement;
  orangeCrescent: HTMLImageElement;
  darkRocketCompass: HTMLImageElement;
  darkMoonLantern: HTMLImageElement;
} | null = null;

export async function getZineArtworkImages() {
  if (cachedZineImages) return cachedZineImages;

  const [
    boyPeci,
    girlMegaphone,
    topRightDoodle,
    comicHand,
    orangeCrescent,
    darkRocketCompass,
    darkMoonLantern,
  ] = await Promise.all([
    loadImageFromUrl(svgToDataUrl(BOY_PECI_ZINE_SVG)),
    loadImageFromUrl(svgToDataUrl(GIRL_HIJAB_MEGAFONE_ZINE_SVG)),
    loadImageFromUrl(svgToDataUrl(TOP_RIGHT_COMIC_DOODLE_SVG)),
    loadImageFromUrl(svgToDataUrl(COMIC_HAND_SWEEPING_SVG)),
    loadImageFromUrl(svgToDataUrl(ORANGE_CRESCENT_BURST_SVG)),
    loadImageFromUrl(svgToDataUrl(DARK_ROCKET_COMPASS_SVG)),
    loadImageFromUrl(svgToDataUrl(DARK_MOON_LANTERN_BADGE_SVG)),
  ]);

  cachedZineImages = {
    boyPeci,
    girlMegaphone,
    topRightDoodle,
    comicHand,
    orangeCrescent,
    darkRocketCompass,
    darkMoonLantern,
  };
  return cachedZineImages;
}
