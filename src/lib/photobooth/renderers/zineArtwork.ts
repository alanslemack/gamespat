import { loadImageFromUrl } from '@/lib/photobooth/renderers/canvasHelpers';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// 1. Remaja Laki-laki Berpeci Oranye & Berkacamata Tebal (mengintip dari tepi bawah)
const BOY_PECI_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 290" width="240" height="290">
  <!-- Peci Oranye ber-outline tinta hitam 6px -->
  <path d="M44 102 C44 46 196 46 196 102 L192 128 L48 128 Z" fill="#FF781F" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
  <path d="M68 78 Q120 66 172 78" stroke="#0C0C0E" stroke-width="4" fill="none" stroke-linecap="round"/>
  <!-- Wajah komik street-zine -->
  <path d="M48 126 L192 126 L186 242 C182 272 58 272 54 242 Z" fill="#FFE0B5" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
  <!-- Telinga -->
  <path d="M48 164 C26 164 26 206 48 206" fill="#FFE0B5" stroke="#0C0C0E" stroke-width="6"/>
  <path d="M192 164 C214 164 214 206 192 206" fill="#FFE0B5" stroke="#0C0C0E" stroke-width="6"/>
  <!-- Kacamata bingkai hitam tebal -->
  <rect x="60" y="150" width="52" height="40" rx="8" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="6"/>
  <rect x="128" y="150" width="52" height="40" rx="8" fill="#FFFFFF" stroke="#0C0C0E" stroke-width="6"/>
  <line x1="112" y1="168" x2="128" y2="168" stroke="#0C0C0E" stroke-width="6"/>
  <circle cx="88" cy="170" r="9" fill="#0C0C0E"/>
  <circle cx="152" cy="170" r="9" fill="#0C0C0E"/>
  <circle cx="91" cy="166" r="3" fill="#FFFFFF"/>
  <circle cx="155" cy="166" r="3" fill="#FFFFFF"/>
  <!-- Alis & senyum ceria berani -->
  <path d="M66 138 Q86 130 106 138" stroke="#0C0C0E" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M134 138 Q154 130 174 138" stroke="#0C0C0E" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M90 218 Q120 242 152 214" stroke="#0C0C0E" stroke-width="6" fill="none" stroke-linecap="round"/>
  <!-- Kerah jaket di paling bawah -->
  <path d="M22 290 L52 254 L120 274 L188 254 L218 290 Z" fill="#2442E6" stroke="#0C0C0E" stroke-width="6" stroke-linejoin="round"/>
</svg>`;

// 2. Sketsa Tinta Putih Remaja Perempuan Berhijab Santun Memegang Megafon + Kilatan Petir
const GIRL_MEGAPHONE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 340" width="280" height="340">
  <!-- Kilatan petir tinta putih -->
  <path d="M214 34 L190 78 L216 78 L194 122 L242 66 L216 66 Z" fill="none" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  <!-- Hijab santun kontur putih -->
  <path d="M52 132 C52 54 172 54 172 132 L182 262 L42 262 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <!-- Wajah -->
  <path d="M72 128 C72 96 152 96 152 128 L148 196 C144 218 80 218 76 196 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5"/>
  <!-- Mata & ekspresi semangat -->
  <path d="M90 148 Q100 138 110 148" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M124 148 Q134 138 144 148" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M104 176 Q118 190 134 176" stroke="#F8F8F5" stroke-width="5" fill="none" stroke-linecap="round"/>
  <!-- Tunik & jilbab menutup dada -->
  <path d="M26 340 L46 248 L178 248 L198 340 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <path d="M62 232 Q112 276 162 232" stroke="#F8F8F5" stroke-width="5" fill="none"/>
  <!-- Megafon tangan kanan -->
  <path d="M154 188 L244 148 L254 224 L156 206 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="6" stroke-linejoin="round"/>
  <ellipse cx="249" cy="186" rx="10" ry="38" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5"/>
  <path d="M178 208 L182 246 L198 246 L194 210" fill="none" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  <!-- Gelombang suara -->
  <path d="M264 162 L276 154 M266 186 L278 186 M264 210 L276 218" stroke="#F8F8F5" stroke-width="5" stroke-linecap="round"/>
</svg>`;

// 3. Doodle Roket Masa Depan + Kompas
const ROCKET_COMPASS_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 150" width="220" height="150">
  <!-- Kompas kiri -->
  <circle cx="52" cy="96" r="34" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5"/>
  <polygon points="52,68 60,96 52,124 44,96" fill="none" stroke="#F8F8F5" stroke-width="4"/>
  <circle cx="52" cy="96" r="5" fill="#F8F8F5"/>
  <!-- Roket melesat diagonal kanan atas -->
  <g transform="translate(148,58) rotate(35)">
    <path d="M0 -42 L18 -14 L18 28 L-18 28 L-18 -14 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
    <path d="M-18 14 L-32 34 L-18 28 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="4"/>
    <path d="M18 14 L32 34 L18 28 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="4"/>
    <circle cx="0" cy="0" r="8" fill="none" stroke="#F8F8F5" stroke-width="4"/>
    <path d="M-10 32 L0 52 L10 32" fill="none" stroke="#F8F8F5" stroke-width="4"/>
  </g>
</svg>`;

// 4. Doodle Bulan Sabit, Lentera & Sparkles
const CRESCENT_LANTERN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130" width="220" height="130">
  <!-- Bulan Sabit -->
  <path d="M68 22 C40 28 30 62 48 86 C64 106 94 104 108 86 C86 92 66 78 62 56 C58 38 64 28 68 22 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  <!-- Lentera Islami -->
  <line x1="156" y1="6" x2="156" y2="26" stroke="#F8F8F5" stroke-width="4"/>
  <path d="M140 26 H172 L180 44 L172 90 H140 L132 44 Z" fill="#0C0C0E" stroke="#F8F8F5" stroke-width="5" stroke-linejoin="round"/>
  <path d="M148 90 L156 108 L164 90" fill="none" stroke="#F8F8F5" stroke-width="4"/>
  <circle cx="156" cy="58" r="7" fill="#F8F8F5"/>
  <!-- Sparkles -->
  <path d="M112 24 L116 36 L128 40 L116 44 L112 56 L108 44 L96 40 L108 36 Z" fill="#F8F8F5"/>
</svg>`;

let cachedZineImages: {
  boyPeci: HTMLImageElement;
  girlMegaphone: HTMLImageElement;
  rocketCompass: HTMLImageElement;
  crescentLantern: HTMLImageElement;
} | null = null;

export async function getZineArtworkImages() {
  if (cachedZineImages) return cachedZineImages;

  const [boyPeci, girlMegaphone, rocketCompass, crescentLantern] =
    await Promise.all([
      loadImageFromUrl(svgToDataUrl(BOY_PECI_SVG)),
      loadImageFromUrl(svgToDataUrl(GIRL_MEGAPHONE_SVG)),
      loadImageFromUrl(svgToDataUrl(ROCKET_COMPASS_SVG)),
      loadImageFromUrl(svgToDataUrl(CRESCENT_LANTERN_SVG)),
    ]);

  cachedZineImages = { boyPeci, girlMegaphone, rocketCompass, crescentLantern };
  return cachedZineImages;
}
