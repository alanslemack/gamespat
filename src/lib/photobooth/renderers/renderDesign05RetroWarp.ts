import {
  applyPostFisheyeIfNeeded,
  BASE_H,
  BASE_W,
  drawCoverImage,
  drawFilmGrain,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export type RetroWarpColor = 'maroon' | 'emerald';

const PALETTES: Record<
  RetroWarpColor,
  { primary: string; secondary: string; textOnPrimary: string }
> = {
  maroon: {
    primary: '#9B2C2C',
    secondary: '#EFE8DA',
    textOnPrimary: '#FFFFFF',
  },
  emerald: {
    primary: '#0F523E',
    secondary: '#F2EDE1',
    textOnPrimary: '#FFFFFF',
  },
};

function drawWarpedCheckerboard(
  ctx: CanvasRenderingContext2D,
  primary: string,
  secondary: string
) {
  ctx.fillStyle = secondary;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const cols = 14;
  const rows = 26;
  const cx = BASE_W / 2;
  const cy = BASE_H / 2;

  const warpPoint = (gx: number, gy: number): [number, number] => {
    const x = (gx / cols) * BASE_W;
    const y = (gy / rows) * BASE_H;
    const nx = (x - cx) / cx;
    const ny = (y - cy) / cy;
    const r2 = nx * nx + ny * ny;
    const factor = 1 + 0.16 * r2;
    return [cx + nx * factor * cx, cy + ny * factor * cy];
  };

  ctx.fillStyle = primary;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if ((r + c) % 2 !== 0) continue;
      const [x1, y1] = warpPoint(c, r);
      const [x2, y2] = warpPoint(c + 1, r);
      const [x3, y3] = warpPoint(c + 1, r + 1);
      const [x4, y4] = warpPoint(c, r + 1);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();
    }
  }
}

export async function renderDesign05RetroWarp(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  photos: CapturedPhoto[],
  colorVariant: RetroWarpColor = 'maroon',
  enableFisheye = true,
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const pal = PALETTES[colorVariant];

  // 1. Latar Warped Checkerboard + Analog Grain
  drawWarpedCheckerboard(ctx, pal.primary, pal.secondary);
  drawFilmGrain(ctx, BASE_W, BASE_H, 0.14);

  // Garis lipatan tipis di tengah x = 540
  ctx.fillStyle = 'rgba(11, 13, 23, 0.22)';
  ctx.fillRect(BASE_W / 2 - 2, 0, 4, BASE_H);

  // Siapkan 3 gambar (terapkan post-fisheye hanya jika belum fisheye)
  const processedImages = [0, 1, 2].map((i) => {
    const idx = i % images.length;
    const img = images[idx];
    const meta = photos[idx];
    return applyPostFisheyeIfNeeded(
      img,
      Boolean(meta?.fisheyeApplied),
      enableFisheye
    );
  });

  // 2. Render 2 Strip Kembar Berdampingan
  const stripCenters = [270, 810];
  const photoW = 424;
  const photoH = 388;
  const photoGap = 32;
  const photoStartY = 176;

  for (const centerX of stripCenters) {
    const px = centerX - photoW / 2;

    // Pita atas: AMALSHOLIH RIANG GEMBIRA • 2027
    ctx.fillStyle = pal.primary;
    roundRectPath(ctx, px, 70, photoW, 64, 16);
    ctx.fill();
    ctx.strokeStyle = pal.secondary;
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = pal.textOnPrimary;
    ctx.font = resolveFont('jetbrains', 17, 700);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA • 2027', centerX, 109);

    // 3 Kotak Foto Sudut Bulat (28px)
    for (let i = 0; i < 3; i++) {
      const py = photoStartY + i * (photoH + photoGap);
      const source = processedImages[i];

      // Bingkai solid warna varian
      ctx.fillStyle = pal.primary;
      roundRectPath(ctx, px - 10, py - 10, photoW + 20, photoH + 20, 32);
      ctx.fill();

      if (source) {
        drawCoverImage(ctx, source, px, py, photoW, photoH, 28, slotTransforms?.[i]);
      }

      // Stamp mikro pada Foto 3: PUTUNE MBAH MAN
      if (i === 2) {
        ctx.save();
        ctx.translate(px + photoW - 106, py + photoH - 26);
        ctx.rotate(-0.04);
        ctx.fillStyle = pal.secondary;
        roundRectPath(ctx, -96, -18, 192, 36, 8);
        ctx.fill();
        ctx.strokeStyle = pal.primary;
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.primary;
        ctx.font = resolveFont('jetbrains', 13, 700);
        ctx.fillText('PUTUNE MBAH MAN', 0, 5);
        ctx.restore();
      }
    }

    // Wordmark Besar Bawah: GENERUSTASIK + Monogram G
    const footerY = photoStartY + 3 * (photoH + photoGap) + 22;
    ctx.fillStyle = pal.primary;
    roundRectPath(ctx, px - 6, footerY, photoW + 12, 310, 26);
    ctx.fill();
    ctx.strokeStyle = pal.secondary;
    ctx.lineWidth = 5;
    ctx.stroke();

    // Monogram G
    ctx.fillStyle = pal.secondary;
    ctx.beginPath();
    ctx.arc(centerX, footerY + 66, 36, 0, Math.PI * 2);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.fillStyle = pal.primary;
    ctx.font = resolveFont('outfit', 44, 900);
    ctx.fillText('G', centerX, footerY + 82);

    // Wordmark GENERUSTASIK
    ctx.fillStyle = '#FFFFFF';
    ctx.font = resolveFont('outfit', 42, 900);
    ctx.fillText('GENERUSTASIK', centerX, footerY + 158);

    // Tag Mikro
    ctx.fillStyle = pal.secondary;
    ctx.font = resolveFont('jetbrains', 15, 700);
    ctx.fillText('#ProfesionalReligius • #Genmatekid', centerX, footerY + 206);

    // Kredit Bawah
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.font = resolveFont('jetbrains', 11, 700);
    ctx.fillText(OFFICIAL_CREDIT, centerX, footerY + 266);
  }
}
