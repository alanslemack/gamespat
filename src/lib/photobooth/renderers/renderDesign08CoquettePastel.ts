import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { loadStitchSet } from '@/lib/photobooth/renderers/stitchAssets';

export async function renderDesign08CoquettePastel(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const svgs = await loadStitchSet('design-08', {
    scallopFrame: 'svg-01.svg',
    bowTop: 'svg-02.svg',
    heartsMid: 'svg-04.svg',
    bowBottom: 'svg-06.svg',
    sparkle: 'svg-07.svg',
  });

  // Latar Garis Vertikal Pastel #FFFAD4 & #FFEAF2
  const stripeW = 36;
  for (let x = 0; x < BASE_W; x += stripeW) {
    ctx.fillStyle = Math.floor(x / stripeW) % 2 === 0 ? '#FFFAD4' : '#FFEAF2';
    ctx.fillRect(x, 0, stripeW, BASE_H);
  }

  // Garis potong putus-putus di tengah x = 540
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#C95B8E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(BASE_W / 2, 14);
  ctx.lineTo(BASE_W / 2, BASE_H - 14);
  ctx.stroke();
  ctx.restore();

  const stripCenters = [270, 810];
  const frameW = 432;
  const frameH = 360;
  const photoPadX = 24;
  const photoPadY = 22;
  const photoGap = 54;
  const startY = 148;

  for (const cx of stripCenters) {
    const fx = cx - frameW / 2;

    // Header Puncak: Mini Ikon + GENMATEKID
    ctx.fillStyle = '#E45D9D';
    ctx.fillRect(cx - 124, 68, 12, 12);
    ctx.strokeStyle = '#E45D9D';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 108, 68, 12, 12);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D95695';
    ctx.font = resolveFont('outfit', 24, 800);
    ctx.fillText('G E N M A T E K I D', cx + 16, 84);

    // 3 Foto Bingkai Scalloped SVG Asli Stitch
    for (let i = 0; i < 3; i++) {
      const fy = startY + i * (frameH + photoGap);
      ctx.drawImage(svgs.scallopFrame, fx, fy, frameW, frameH);
      const img = images[i % images.length];
      if (img) {
        drawCoverImage(
          ctx,
          img,
          fx + photoPadX,
          fy + photoPadY,
          frameW - photoPadX * 2,
          frameH - photoPadY * 2,
          14,
          slotTransforms?.[i]
        );
      }
    }

    // 3 Stiker Coquette SVG Asli Stitch
    ctx.drawImage(svgs.bowTop, fx + frameW - 90, startY - 26, 100, 80);
    ctx.drawImage(
      svgs.heartsMid,
      fx - 20,
      startY + frameH + photoGap + frameH - 48,
      80,
      70
    );
    ctx.drawImage(
      svgs.bowBottom,
      fx + frameW - 82,
      startY + 2 * (frameH + photoGap) + frameH - 54,
      90,
      72
    );

    // Headline Kaligrafi Serif Besar 2 Baris: HELLO / ✦ 2 0 2 7 ✦
    const footY = startY + 3 * (frameH + photoGap) + 92;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D95695';
    ctx.font = resolveFont('greatVibes', 86, 400);
    ctx.fillText('H', cx - 108, footY + 8);
    ctx.font = resolveFont('cormorant', 58, 700);
    ctx.fillText('E L L O', cx + 24, footY);

    ctx.drawImage(svgs.sparkle, cx - 122, footY + 38, 24, 24);
    ctx.fillStyle = '#C95B8E';
    ctx.font = resolveFont('cormorant', 44, 600);
    ctx.fillText('2 0 2 7', cx, footY + 66);
    ctx.drawImage(svgs.sparkle, cx + 98, footY + 38, 24, 24);

    // Pill Rounded
    const pillY = footY + 94;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    roundRectPath(ctx, cx - 220, pillY, 440, 34, 17);
    ctx.fill();
    ctx.strokeStyle = '#D9689E';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#9D174D';
    ctx.font = resolveFont('jakarta', 11.5, 700);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA • PROFESIONAL RELIGIUS', cx, pillY + 21);

    // Footer Generustasik & Kredit
    ctx.fillStyle = '#B84B7F';
    ctx.font = resolveFont('jakarta', 12, 700);
    ctx.fillText('GENERUSTASIK • PUTUNE MBAH MAN', cx, pillY + 58);

    ctx.fillStyle = '#9D174D';
    ctx.font = resolveFont('jetbrains', 10.5, 700);
    ctx.fillText(OFFICIAL_CREDIT, cx, BASE_H - 36);
  }
}
