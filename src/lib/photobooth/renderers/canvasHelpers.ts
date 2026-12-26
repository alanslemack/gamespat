import QRCode from 'qrcode';
import { applyPureFisheyeToImage } from '@/lib/photobooth/filters';

export const BASE_W = 1080;
export const BASE_H = 1920;

export const OFFICIAL_IG_QR_URL =
  'https://www.instagram.com/generustasik?hvrq=MWsyaDdpa2E5dHk5Nw==';
export const OFFICIAL_CREDIT = 'BY GENMATEK STUDIO X ALAMSLEBEWW';

export type PhotoboothFontKey =
  | 'montserrat'
  | 'spaceGrotesk'
  | 'jetbrains'
  | 'jakarta'
  | 'marker'
  | 'caveat'
  | 'playfair'
  | 'outfit'
  | 'bebas';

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
 * Menggambar gambar secara center-crop proporsional (anti-gepeng) dengan sudut membulat.
 */
export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | HTMLCanvasElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 0
): void {
  const srcW =
    img instanceof HTMLImageElement ? img.naturalWidth || img.width : img.width;
  const srcH =
    img instanceof HTMLImageElement
      ? img.naturalHeight || img.height
      : img.height;

  if (!srcW || !srcH) return;

  const targetRatio = w / h;
  const srcRatio = srcW / srcH;

  let sx = 0;
  let sy = 0;
  let sw = srcW;
  let sh = srcH;

  if (srcRatio > targetRatio) {
    sw = srcH * targetRatio;
    sx = (srcW - sw) / 2;
  } else {
    sh = srcW / targetRatio;
    sy = (srcH - sh) / 2;
  }

  ctx.save();
  if (radius > 0) {
    roundRectPath(ctx, x, y, w, h, radius);
    ctx.clip();
  }
  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  ctx.restore();
}

const qrCache = new Map<string, HTMLCanvasElement>();

/**
 * Merender QR Code tajam berbingkai putih (quiet zone minimal 10px).
 */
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

  // Bungkus dengan bingkai putih quiet zone >= 10px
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

/**
 * Generator barcode deterministik tajam untuk Boarding Pass.
 */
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

/**
 * Tekstur analog print grain halus yang di-cache di offscreen canvas.
 */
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

/**
 * Khusus Desain 5: terapkan Fisheye 0.5x hanya jika enableFisheye === true
 * DAN foto belum menggunakan fisheye saat dijepret (!alreadyFisheye).
 */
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
