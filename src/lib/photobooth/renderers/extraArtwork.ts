import { loadImageFromUrl } from '@/lib/photobooth/renderers/canvasHelpers';

function svgToDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

// ==================== DESAIN 06: 3 CHIBI REMAJA ISLAMI + LENTERA ====================
const CHIBI_BOY_PECI_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 380" width="360" height="380">
  <!-- Peci Emerald -->
  <path d="M96 98 C96 40 264 40 264 98 L260 128 L100 128 Z" fill="#0F766E" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
  <path d="M118 82 Q180 68 242 82" stroke="#F6D24A" stroke-width="5" fill="none" stroke-linecap="round"/>
  <!-- Kepala Chibi -->
  <rect x="86" y="114" width="188" height="142" rx="68" fill="#FFE0B5" stroke="#0B0D17" stroke-width="7"/>
  <!-- Pipi merona & mata berbinar -->
  <ellipse cx="116" cy="204" rx="14" ry="8" fill="#FDA4AF"/>
  <ellipse cx="244" cy="204" rx="14" ry="8" fill="#FDA4AF"/>
  <circle cx="136" cy="182" r="14" fill="#0B0D17"/>
  <circle cx="224" cy="182" r="14" fill="#0B0D17"/>
  <circle cx="141" cy="176" r="5" fill="#FFFFFF"/>
  <circle cx="229" cy="176" r="5" fill="#FFFFFF"/>
  <path d="M156 218 Q180 242 204 218" stroke="#0B0D17" stroke-width="6" fill="none" stroke-linecap="round"/>
  <!-- Tangan melambai ceria -->
  <path d="M44 198 C24 174 52 152 74 176 L96 246 L68 266 Z" fill="#FEF3C7" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
  <circle cx="52" cy="172" r="22" fill="#FFE0B5" stroke="#0B0D17" stroke-width="6"/>
  <!-- Baju Koko Krem-Biru -->
  <path d="M78 250 L282 250 L300 364 L60 364 Z" fill="#FEF3C7" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
  <path d="M148 250 L180 318 L212 250 Z" fill="#2667B8" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="180" cy="336" r="6" fill="#0B0D17"/>
</svg>`;

const CHIBI_GIRL_HIJAB_STAR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 270" width="260" height="270">
  <!-- Bintang kuning menyala yang diangkat -->
  <polygon points="204,16 218,48 252,52 226,74 234,108 204,90 174,108 182,74 156,52 190,48" fill="#FACC15" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <!-- Hijab Krem-Teal -->
  <path d="M42 108 C42 36 184 36 184 108 L194 218 L32 218 Z" fill="#0D9488" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
  <rect x="62" y="96" width="102" height="92" rx="44" fill="#FFE0B5" stroke="#0B0D17" stroke-width="6"/>
  <circle cx="94" cy="138" r="9" fill="#0B0D17"/>
  <circle cx="132" cy="138" r="9" fill="#0B0D17"/>
  <circle cx="97" cy="134" r="3" fill="#FFFFFF"/>
  <circle cx="135" cy="134" r="3" fill="#FFFFFF"/>
  <path d="M100 162 Q113 176 126 162" stroke="#0B0D17" stroke-width="5" fill="none" stroke-linecap="round"/>
  <!-- Tunik & jilbab menutup dada -->
  <path d="M42 198 L184 198 L198 264 L28 264 Z" fill="#FEF3C7" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
  <path d="M60 184 Q113 228 166 184" fill="#0D9488" stroke="#0B0D17" stroke-width="6"/>
  <!-- Tangan mengangkat bintang -->
  <path d="M174 166 L204 114" stroke="#0B0D17" stroke-width="14" stroke-linecap="round"/>
  <path d="M174 166 L204 114" stroke="#FFE0B5" stroke-width="6" stroke-linecap="round"/>
</svg>`;

const CHIBI_STAR_RIDER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 320" width="300" height="320">
  <!-- Bintang kuning raksasa -->
  <polygon points="150,98 184,168 262,178 204,232 220,308 150,270 80,308 96,232 38,178 116,168" fill="#FACC15" stroke="#0B0D17" stroke-width="8" stroke-linejoin="round"/>
  <!-- Chibi ceria duduk di atas bintang -->
  <path d="M96 66 C96 28 204 28 204 66 L202 86 L98 86 Z" fill="#0B0D17" stroke="#0B0D17" stroke-width="6"/>
  <rect x="96" y="74" width="108" height="86" rx="42" fill="#FFE0B5" stroke="#0B0D17" stroke-width="7"/>
  <circle cx="126" cy="114" r="9" fill="#0B0D17"/>
  <circle cx="174" cy="114" r="9" fill="#0B0D17"/>
  <circle cx="129" cy="110" r="3" fill="#FFFFFF"/>
  <circle cx="177" cy="110" r="3" fill="#FFFFFF"/>
  <path d="M136 136 Q150 150 164 136" stroke="#0B0D17" stroke-width="5" fill="none" stroke-linecap="round"/>
  <path d="M104 156 L196 156 L210 212 L90 212 Z" fill="#2667B8" stroke="#0B0D17" stroke-width="7" stroke-linejoin="round"/>
</svg>`;

const LANTERN_STICKER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 140" width="110" height="140">
  <line x1="55" y1="6" x2="55" y2="26" stroke="#0B0D17" stroke-width="6"/>
  <path d="M30 26 H80 L92 50 L80 110 H30 L18 50 Z" fill="#FACC15" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <path d="M40 110 L55 132 L70 110" fill="#E54D2E" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <circle cx="55" cy="68" r="14" fill="#FFFFFF" stroke="#0B0D17" stroke-width="5"/>
</svg>`;

// ==================== DESAIN 08: STIKER LINE-ART COQUETTE ====================
const COQUETTE_BOW_CHERRY_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 120" width="150" height="120">
  <!-- Backing putih krim -->
  <path d="M22 44 C12 22 48 14 75 44 C102 14 138 22 128 44 C118 66 90 64 75 54 C60 64 32 66 22 44 Z" fill="#FFF7EE" stroke="#FFF7EE" stroke-width="14" stroke-linejoin="round"/>
  <!-- Pita kupu-kupu #C95B8E -->
  <path d="M24 44 C14 22 48 16 75 44 C102 16 136 22 126 44 C116 64 90 62 75 52 C60 62 34 64 24 44 Z" fill="#FFF7EE" stroke="#C95B8E" stroke-width="5" stroke-linejoin="round"/>
  <circle cx="75" cy="48" r="10" fill="#C95B8E"/>
  <!-- Ceri / mutiara manis -->
  <path d="M72 56 Q56 84 48 92 M78 56 Q94 84 102 92" stroke="#C95B8E" stroke-width="4" fill="none"/>
  <circle cx="46" cy="96" r="14" fill="#FFF7EE" stroke="#C95B8E" stroke-width="5"/>
  <circle cx="104" cy="96" r="14" fill="#FFF7EE" stroke="#C95B8E" stroke-width="5"/>
</svg>`;

const COQUETTE_COFFEE_CUP_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="130" height="130">
  <rect x="26" y="42" width="66" height="58" rx="14" fill="#FFF7EE" stroke="#C95B8E" stroke-width="5"/>
  <path d="M92 54 C110 54 110 84 92 84" fill="none" stroke="#C95B8E" stroke-width="5"/>
  <ellipse cx="59" cy="106" rx="44" ry="8" fill="#FFF7EE" stroke="#C95B8E" stroke-width="4"/>
  <!-- Pita mini di cangkir -->
  <path d="M46 68 L72 78 L72 58 Z M72 68 L46 78 L46 58 Z" fill="#C95B8E"/>
  <!-- Hati uap -->
  <path d="M52 24 C52 16 60 16 60 24 C60 16 68 16 68 24 C68 32 60 36 60 36 C60 36 52 32 52 24 Z" fill="#C95B8E"/>
</svg>`;

const COQUETTE_CRESCENT_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 130 130" width="130" height="130">
  <path d="M78 20 C40 24 24 68 48 98 C70 124 108 112 114 88 C86 98 62 82 60 56 C58 38 68 26 78 20 Z" fill="#FFF7EE" stroke="#C95B8E" stroke-width="5" stroke-linejoin="round"/>
  <path d="M96 32 L100 44 L112 48 L100 52 L96 64 L92 52 L80 48 L92 44 Z" fill="#C95B8E"/>
</svg>`;

// ==================== DESAIN 10: KARAKTER RACING HALAL ====================
const BOY_MOTOR_LAMARAN_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 280 240" width="280" height="240">
  <!-- Roda motor -->
  <circle cx="68" cy="192" r="34" fill="#1E254D" stroke="#0B0D17" stroke-width="6"/>
  <circle cx="68" cy="192" r="14" fill="#F0F2F5" stroke="#0B0D17" stroke-width="4"/>
  <circle cx="212" cy="192" r="34" fill="#1E254D" stroke="#0B0D17" stroke-width="6"/>
  <circle cx="212" cy="192" r="14" fill="#F0F2F5" stroke="#0B0D17" stroke-width="4"/>
  <!-- Bodi motor sport merah -->
  <path d="M54 176 L112 132 L198 128 L234 166 L190 186 L86 186 Z" fill="#DC2626" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <!-- Remaja laki-laki berjaket balap merah-navy & peci/helm terbuka -->
  <path d="M110 74 C110 42 162 42 162 74 L160 88 L112 88 Z" fill="#1E254D" stroke="#0B0D17" stroke-width="5"/>
  <rect x="114" y="84" width="44" height="36" rx="10" fill="#FFE0B5" stroke="#0B0D17" stroke-width="5"/>
  <circle cx="130" cy="100" r="4" fill="#0B0D17"/>
  <circle cx="148" cy="100" r="4" fill="#0B0D17"/>
  <path d="M132 110 Q140 116 148 110" stroke="#0B0D17" stroke-width="3.5" fill="none"/>
  <path d="M104 120 L166 120 L176 168 L94 168 Z" fill="#1E254D" stroke="#0B0D17" stroke-width="5" stroke-linejoin="round"/>
  <rect x="122" y="120" width="24" height="48" fill="#DC2626"/>
  <!-- Tangan mengacungkan amplop bertuliskan SURAT LAMARAN -->
  <line x1="158" y1="126" x2="188" y2="74" stroke="#0B0D17" stroke-width="12" stroke-linecap="round"/>
  <line x1="158" y1="126" x2="188" y2="74" stroke="#FFE0B5" stroke-width="6" stroke-linecap="round"/>
  <g transform="translate(208, 50) rotate(-10)">
    <rect x="-64" y="-26" width="128" height="52" rx="6" fill="#FFFFFF" stroke="#0B0D17" stroke-width="5"/>
    <path d="M-64 -26 L0 4 L64 -26" fill="none" stroke="#DC2626" stroke-width="4"/>
    <text x="0" y="16" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="900" fill="#0B0D17">SURAT LAMARAN</text>
  </g>
</svg>`;

const GIRL_HIJAB_THINKING_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 280" width="240" height="280">
  <!-- Gelembung pikiran mini -->
  <circle cx="176" cy="48" r="28" fill="#FFFFFF" stroke="#0B0D17" stroke-width="5"/>
  <text x="176" y="56" text-anchor="middle" font-family="sans-serif" font-size="22" font-weight="900" fill="#DC2626">2027?</text>
  <circle cx="152" cy="86" r="8" fill="#FFFFFF" stroke="#0B0D17" stroke-width="4"/>
  <!-- Hijab santun sporty -->
  <path d="M44 126 C44 58 164 58 164 126 L172 224 L36 224 Z" fill="#F8FAFC" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <rect x="64" y="114" width="80" height="74" rx="28" fill="#FFE0B5" stroke="#0B0D17" stroke-width="5"/>
  <!-- Mata melirik ke atas -->
  <circle cx="92" cy="142" r="5" fill="#0B0D17"/>
  <circle cx="120" cy="142" r="5" fill="#0B0D17"/>
  <path d="M98 164 Q108 168 116 164" stroke="#0B0D17" stroke-width="4" fill="none"/>
  <!-- Jaket & tangan menopang dagu -->
  <path d="M32 280 L48 214 L160 214 L176 280 Z" fill="#DC2626" stroke="#0B0D17" stroke-width="6" stroke-linejoin="round"/>
  <path d="M126 224 L112 184" stroke="#0B0D17" stroke-width="14" stroke-linecap="round"/>
  <path d="M126 224 L112 184" stroke="#FFE0B5" stroke-width="7" stroke-linecap="round"/>
</svg>`;

const GIRL_HIJAB_THINKING_BADGE_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
  <circle cx="70" cy="70" r="62" fill="#FACC15" stroke="#0B0D17" stroke-width="6"/>
  <path d="M34 72 C34 34 106 34 106 72 L110 118 L30 118 Z" fill="#FFFFFF" stroke="#0B0D17" stroke-width="5"/>
  <rect x="46" y="54" width="48" height="44" rx="16" fill="#FFE0B5" stroke="#0B0D17" stroke-width="4"/>
  <circle cx="62" cy="70" r="4" fill="#0B0D17"/>
  <circle cx="80" cy="70" r="4" fill="#0B0D17"/>
  <circle cx="114" cy="30" r="16" fill="#FFFFFF" stroke="#0B0D17" stroke-width="4"/>
  <text x="114" y="36" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="900" fill="#DC2626">?</text>
</svg>`;

// ==================== DESAIN 11: STIKER GRUNGE BEBAS ALAT MUSIK ====================
const GRUNGE_RING_LIGHTNING_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 140" width="160" height="140">
  <!-- Kilatan petir putih besar -->
  <polygon points="94,8 64,66 94,66 72,132 134,54 100,54" fill="#FFFFFF" stroke="#0E0E10" stroke-width="6" stroke-linejoin="round"/>
  <!-- Cincin kembar -->
  <circle cx="48" cy="84" r="24" fill="none" stroke="#FACC15" stroke-width="7"/>
  <circle cx="48" cy="84" r="24" fill="none" stroke="#0E0E10" stroke-width="2"/>
  <circle cx="72" cy="96" r="24" fill="none" stroke="#FACC15" stroke-width="7"/>
  <polygon points="48,50 58,60 48,68 38,60" fill="#38BDF8" stroke="#0E0E10" stroke-width="3"/>
</svg>`;

const GRUNGE_KEY_HEART_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 160" width="140" height="160">
  <g transform="rotate(-18 70 80)">
    <path d="M70 46 C70 28 46 28 46 46 C46 62 70 76 70 76 C70 76 94 62 94 46 C94 28 70 28 70 46 Z" fill="#FFFFFF" stroke="#C81E24" stroke-width="6"/>
    <rect x="64" y="74" width="12" height="68" fill="#FFFFFF" stroke="#0E0E10" stroke-width="5"/>
    <rect x="76" y="114" width="22" height="10" fill="#FFFFFF" stroke="#0E0E10" stroke-width="4"/>
    <rect x="76" y="130" width="16" height="10" fill="#FFFFFF" stroke="#0E0E10" stroke-width="4"/>
  </g>
</svg>`;

const GRUNGE_COFFEE_CUP_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" width="120" height="140">
  <polygon points="24,42 96,42 86,126 34,126" fill="#FFFFFF" stroke="#0E0E10" stroke-width="6" stroke-linejoin="round"/>
  <rect x="18" y="28" width="84" height="16" rx="4" fill="#C81E24" stroke="#0E0E10" stroke-width="5"/>
  <rect x="28" y="66" width="64" height="32" fill="#0E0E10"/>
  <text x="60" y="88" text-anchor="middle" font-family="monospace" font-size="18" font-weight="900" fill="#FFFFFF">2027</text>
</svg>`;

const GRUNGE_RETRO_CAM_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 110" width="140" height="110">
  <rect x="14" y="26" width="112" height="72" rx="10" fill="#FFFFFF" stroke="#0E0E10" stroke-width="6"/>
  <rect x="44" y="14" width="40" height="14" fill="#C81E24" stroke="#0E0E10" stroke-width="4"/>
  <circle cx="70" cy="62" r="22" fill="#0E0E10" stroke="#C81E24" stroke-width="5"/>
  <circle cx="70" cy="62" r="9" fill="#FFFFFF"/>
</svg>`;

const GRUNGE_LETTER_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 100" width="140" height="100">
  <g transform="rotate(-8 70 50)">
    <rect x="14" y="16" width="112" height="68" rx="6" fill="#FFFFFF" stroke="#0E0E10" stroke-width="6"/>
    <path d="M14 16 L70 56 L126 16" fill="none" stroke="#C81E24" stroke-width="6"/>
  </g>
</svg>`;

const GRUNGE_CALENDAR_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect x="14" y="18" width="92" height="88" rx="8" fill="#FFFFFF" stroke="#0E0E10" stroke-width="6"/>
  <rect x="14" y="18" width="92" height="26" fill="#C81E24" stroke="#0E0E10" stroke-width="5"/>
  <text x="60" y="36" text-anchor="middle" font-family="monospace" font-size="14" font-weight="900" fill="#FFFFFF">DEC</text>
  <text x="60" y="88" text-anchor="middle" font-family="sans-serif" font-size="42" font-weight="900" fill="#0E0E10">31</text>
</svg>`;

const GRUNGE_COMPASS_STAMP_SVG = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" width="140" height="140">
  <circle cx="70" cy="70" r="58" fill="#0E0E10" stroke="#C81E24" stroke-width="6"/>
  <circle cx="70" cy="70" r="46" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="6 4"/>
  <text x="70" y="64" text-anchor="middle" font-family="monospace" font-size="18" font-weight="900" fill="#FFFFFF">2027</text>
  <text x="70" y="88" text-anchor="middle" font-family="monospace" font-size="18" font-weight="900" fill="#C81E24">HALAL</text>
</svg>`;

let cachedExtraArt: Record<string, HTMLImageElement> | null = null;

export async function getExtraArtworkImages() {
  if (cachedExtraArt) return cachedExtraArt;

  const entries: Array<[string, string]> = [
    ['chibiBoyPeci', CHIBI_BOY_PECI_SVG],
    ['chibiGirlHijabStar', CHIBI_GIRL_HIJAB_STAR_SVG],
    ['chibiStarRider', CHIBI_STAR_RIDER_SVG],
    ['lanternSticker', LANTERN_STICKER_SVG],
    ['coquetteBowCherry', COQUETTE_BOW_CHERRY_SVG],
    ['coquetteCoffeeCup', COQUETTE_COFFEE_CUP_SVG],
    ['coquetteCrescent', COQUETTE_CRESCENT_SVG],
    ['boyMotorLamaran', BOY_MOTOR_LAMARAN_SVG],
    ['girlHijabThinking', GIRL_HIJAB_THINKING_SVG],
    ['girlHijabThinkingBadge', GIRL_HIJAB_THINKING_BADGE_SVG],
    ['grungeRingLightning', GRUNGE_RING_LIGHTNING_SVG],
    ['grungeKeyHeart', GRUNGE_KEY_HEART_SVG],
    ['grungeCoffeeCup', GRUNGE_COFFEE_CUP_SVG],
    ['grungeRetroCam', GRUNGE_RETRO_CAM_SVG],
    ['grungeLetter', GRUNGE_LETTER_SVG],
    ['grungeCalendar', GRUNGE_CALENDAR_SVG],
    ['grungeCompassStamp', GRUNGE_COMPASS_STAMP_SVG],
  ];

  const loaded = await Promise.all(
    entries.map(async ([key, svg]) => [
      key,
      await loadImageFromUrl(svgToDataUrl(svg)),
    ])
  );

  cachedExtraArt = Object.fromEntries(loaded) as Record<string, HTMLImageElement>;
  return cachedExtraArt;
}
