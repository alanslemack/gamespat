import QRCode from 'qrcode';
import { applyPureFisheyeToImage } from '@/lib/photobooth/filters';

export const BASE_W = 1080;
export const BASE_H = 1920;

export const OFFICIAL_IG_QR_URL =
  'https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==';
export const OFFICIAL_CREDIT = 'BY GENMATEK STUDIO X ALAMSLEBEWW';

export type SlotPhotoTransform = {
  scale: number;
  offsetX: number;
  offsetY: number;
};

export const DEFAULT_SLOT_TRANSFORM: SlotPhotoTransform = {
  scale: 1,
  offsetX: 0,
  offsetY: 0,
};

export type PhotoboothFontKey =
  | 'montserrat'
  | 'spaceGrotesk'
  | 'jetbrains'
  | 'jakarta'
  | 'marker'
  | 'caveat'
  | 'playfair'
  | 'outfit'
  | 'bebas'
  | 'rakkas'
  | 'reemKufi'
  | 'pacifico'
  | 'cormorant'
  | 'pinyon'
  | 'bangers'
  | 'comicNeue'
  | 'greatVibes'
  | 'oswald'
  | 'pixel';

const FONT_VAR_MAP: Record<PhotoboothFontKey, { cssVar: string; fallback: string }> = {
  montserrat: { cssVar: '--font-pb-montserrat', fallback: 'Montserrat, sans-serif' },
  spaceGrotesk: { cssVar: '--font-pb-space-grotesk', fallback: '"Space Grotesk", sans-serif' },
  jetbrains: { cssVar: '--font-pb-jetbrains', fallback: '"JetBrains Mono", monospace' },
  jakarta: { cssVar: '--font-pb-jakarta', fallback: '"Plus Jakarta Sans", sans-serif' },
  marker: { cssVar: '--font-pb-marker', fallback: '"Permanent Marker", cursive' },
  caveat: { cssVar: '--font-pb-caveat', fallback: 'Caveat, cursive' },
  playfair: { cssVar: '--font-pb-playfair', fallback: '"Playfair Display", serif' },
  outfit: { cssVar: '--font-pb-outfit', fallback: 'Outfit, sans-serif' },
  bebas: { cssVar: '--font-pb-bebas', fallback: '"Bebas Neue", sans-serif' },
  rakkas: { cssVar: '--font-pb-rakkas', fallback: 'Rakkas, serif' },
  reemKufi: { cssVar: '--font-pb-reem-kufi', fallback: '"Reem Kufi", sans-serif' },
  pacifico: { cssVar: '--font-pb-pacifico', fallback: 'Pacifico, cursive' },
  cormorant: { cssVar: '--font-pb-cormorant', fallback: '"Cormorant Garamond", serif' },
  pinyon: { cssVar: '--font-pb-pinyon', fallback: '"Pinyon Script", cursive' },
  bangers: { cssVar: '--font-pb-bangers', fallback: 'Bangers, cursive' },
  comicNeue: { cssVar: '--font-pb-comic-neue', fallback: '"Comic Neue", cursive' },
  greatVibes: { cssVar: '--font-pb-great-vibes', fallback: '"Great Vibes", cursive' },
  oswald: { cssVar: '--font-pb-oswald', fallback: 'Oswald, sans-serif' },
  pixel: { cssVar: '--font-pb-pixel', fallback: '"Press Start 2P", monospace' },
};

export function resolveFont(
  key: PhotoboothFontKey,
  sizePx: number,
  weight: string | number = 700
): string {
  const entry = FONT_VAR_MAP[key];
  let family = entry.fallback;

  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const holder =
      document.querySelector('[class*="__variable_"]') || document.body;
    const val = getComputedStyle(holder).getPropertyValue(entry.cssVar).trim();
    if (val) {
      family = `${val}, ${entry.fallback}`;
    }
  }

  return `${weight} ${sizePx}px ${family}`;
}

export function loadImageFromUrl(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`Gagal memuat gambar: ${url}`));
    img.src = url;
  });
}

export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number
): void {
  const r = Math.min(radius, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/**
 * Menggambar gambar secara center-crop proporsional (anti-gepeng) dengan dukungan
 * Zoom In/Out (0.85x-2.5x) dan Pan (offsetX/Y ternormalisasi -1 s/d 1).
 */
export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0,
  transform?: SlotPhotoTransform
): void {
  const srcW =
    img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const srcH =
    img instanceof HTMLImageElement
      ? img.naturalHeight || img.height
      : img.height;

  if (!srcW || !srcH) return;

  const scale = Math.max(0.85, Math.min(2.5, transform?.scale ?? 1));
  const offsetX = Math.max(-1, Math.min(1, transform?.offsetX ?? 0));
  const offsetY = Math.max(-1, Math.min(1, transform?.offsetY ?? 0));

  // Ukuran dasar cover dalam koordinat slot (w x h)
  const coverRatio = Math.max(w / srcW, h / srcH);
  const baseDrawW = srcW * coverRatio;
  const baseDrawH = srcH * coverRatio;

  const drawW = baseDrawW * scale;
  const drawH = baseDrawH * scale;

  // Hitung pusat gambar dengan clamping halus agar tidak keluar bingkai
  const maxShiftX = Math.max(w * 0.35, (drawW - w) / 2);
  const maxShiftY = Math.max(h * 0.35, (drawH - h) / 2);
  const shiftX = Math.max(-maxShiftX, Math.min(maxShiftX, offsetX * w * 0.5));
  const shiftY = Math.max(-maxShiftY, Math.min(maxShiftY, offsetY * h * 0.5));

  const dx = x + (w - drawW) / 2 + shiftX;
  const dy = y + (h - drawH) / 2 + shiftY;

  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  } else {
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
  }

  // Jika zoom-out (scale < 1) atau bergeser hingga tepi terbuka, gambar latar blur/gelap estetis
  if (scale < 1 || dx > x || dy > y || dx + drawW < x + w || dy + drawH < y + h) {
    ctx.save();
    ctx.filter = 'blur(14px) brightness(0.65)';
    const bgX = x + (w - baseDrawW * 1.08) / 2;
    const bgY = y + (h - baseDrawH * 1.08) / 2;
    ctx.drawImage(img, bgX, bgY, baseDrawW * 1.08, baseDrawH * 1.08);
    ctx.restore();
  }

  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}

const qrCache = new Map<string, HTMLCanvasElement>();

export async function generateQrCanvas(
  url: string,
  size: number
): Promise<HTMLCanvasElement> {
  const cacheKey = `${url}::${size}`;
  const cached = qrCache.get(cacheKey);
  if (cached) return cached;

  const qrCanvas = document.createElement('canvas');
  await QRCode.toCanvas(qrCanvas, url, {
    width: size,
    margin: 2,
    errorCorrectionLevel: 'M',
    color: {
      dark: '#0B0C10',
      light: '#FFFFFF',
    },
  });

  const pad = 10;
  const framed = document.createElement('canvas');
  framed.width = size + pad * 2;
  framed.height = size + pad * 2;
  const fctx = framed.getContext('2d');
  if (fctx) {
    fctx.fillStyle = '#FFFFFF';
    fctx.fillRect(0, 0, framed.width, framed.height);
    fctx.drawImage(qrCanvas, pad, pad, size, size);
  }

  qrCache.set(cacheKey, framed);
  return framed;
}

export function drawBarcode(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  vertical = false,
  color = '#18201D'
): void {
  const pattern = [2, 1, 3, 1, 1, 2, 4, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2];
  ctx.save();
  ctx.fillStyle = color;

  const totalUnits = pattern.reduce((a, b) => a + b, 0) * 2;
  if (!vertical) {
    const unit = w / totalUnits;
    let cx = x;
    let idx = 0;
    while (cx < x + w - unit) {
      const barUnits = pattern[idx % pattern.length];
      const barW = barUnits * unit;
      if (idx % 2 === 0) {
        ctx.fillRect(cx, y, Math.max(1, barW), h);
      }
      cx += barW;
      idx++;
    }
  } else {
    const unit = h / totalUnits;
    let cy = y;
    let idx = 0;
    while (cy < y + h - unit) {
      const barUnits = pattern[idx % pattern.length];
      const barH = barUnits * unit;
      if (idx % 2 === 0) {
        ctx.fillRect(x, cy, w, Math.max(1, barH));
      }
      cy += barH;
      idx++;
    }
  }

  ctx.restore();
}

let cachedGrainTile: HTMLCanvasElement | null = null;

function getGrainTile(): HTMLCanvasElement {
  if (cachedGrainTile) return cachedGrainTile;
  const tile = document.createElement('canvas');
  tile.width = 180;
  tile.height = 180;
  const ctx = tile.getContext('2d');
  if (ctx) {
    const imgData = ctx.createImageData(180, 180);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
      d[i + 3] = 28;
    }
    ctx.putImageData(imgData, 0, 0);
  }
  cachedGrainTile = tile;
  return tile;
}

export function drawFilmGrain(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  opacity = 0.14
): void {
  const tile = getGrainTile();
  const pattern = ctx.createPattern(tile, 'repeat');
  if (!pattern) return;

  ctx.save();
  ctx.globalAlpha = opacity;
  ctx.fillStyle = pattern;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();
}

export function applyPostFisheyeIfNeeded(
  img: HTMLImageElement,
  alreadyFisheye: boolean,
  enableFisheye: boolean
): HTMLImageElement | HTMLCanvasElement {
  if (!enableFisheye || alreadyFisheye) {
    return img;
  }
  return applyPureFisheyeToImage(img);
}
