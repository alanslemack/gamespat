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

function drawStripedPhotoFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  transform?: SlotPhotoTransform
) {
  const pad = 22;
  const fx = x - pad;
  const fy = y - pad;
  const fw = w + pad * 2;
  const fh = h + pad * 2;

  ctx.save();
  ctx.fillStyle = '#1D1B1A';
  ctx.fillRect(fx + 8, fy + 8, fw, fh);

  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  ctx.fillStyle = '#FFF6C7';
  ctx.fillRect(fx, fy, fw, fh);

  ctx.strokeStyle = '#2667B8';
  ctx.lineWidth = 18;
  for (let d = -fh; d < fw + fh; d += 38) {
    ctx.beginPath();
    ctx.moveTo(fx + d, fy);
    ctx.lineTo(fx + d - fh, fy + fh);
    ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = '#1D1B1A';
  ctx.lineWidth = 5;
  ctx.strokeRect(fx, fy, fw, fh);

  ctx.fillStyle = '#FFF6C7';
  ctx.fillRect(x, y, w, h);
  if (img) {
    drawCoverImage(ctx, img, x, y, w, h, 0, transform);
  }
  ctx.strokeStyle = '#1D1B1A';
  ctx.lineWidth = 4;
  ctx.strokeRect(x, y, w, h);
}

export async function renderDesign06HalftonePop(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const svgs = await loadStitchSet('design-06', {
    starHeaderL: 'svg-01.svg',
    starHeaderR: 'svg-02.svg',
    verticalArab: 'svg-03.svg',
    popRibbon: 'svg-04.svg',
    starRight: 'svg-05.svg',
    starLeft: 'svg-06.svg',
    lantern: 'svg-07.svg',
    wand: 'svg-08.svg',
    chibiTopRight: 'svg-09.svg',
    chibiMidRight: 'svg-10.svg',
    chibiBottomLeft: 'svg-11.svg',
  });

  // Latar Kuning Sunburst #F6D24A
  ctx.fillStyle = '#F6D24A';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  ctx.save();
  ctx.translate(BASE_W * 0.5, BASE_H * 0.18);
  for (let i = 0; i < 20; i++) {
    ctx.rotate(Math.PI / 10);
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 246, 199, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-140, -1800);
      ctx.lineTo(140, -1800);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // Pola titik halftone
  ctx.fillStyle = 'rgba(229, 77, 46, 0.14)';
  for (let y = 14; y < BASE_H; y += 30) {
    for (let x = 14; x < BASE_W; x += 30) {
      ctx.beginPath();
      ctx.arc(x + ((y / 30) % 2) * 12, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Header Script Atas: Amalsholih Riang Gembira
  ctx.save();
  ctx.translate(452, 86);
  ctx.rotate(-0.026);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('pacifico', 46, 400);
  ctx.fillStyle = '#1D1B1A';
  ctx.fillText('Amalsholih Riang Gembira', 0, 12);
  ctx.drawImage(svgs.starHeaderL, -340, -24, 40, 40);
  ctx.drawImage(svgs.starHeaderR, 300, -24, 40, 40);
  ctx.restore();

  // ================= 3 POSE ASIMETRIS =================
  drawStripedPhotoFrame(ctx, images[0], 196, 172, 792, 712, slotTransforms?.[0]);
  drawStripedPhotoFrame(
    ctx,
    images[1 % images.length],
    196,
    1060,
    380,
    684,
    slotTransforms?.[1]
  );
  drawStripedPhotoFrame(
    ctx,
    images[2 % images.length],
    608,
    1060,
    380,
    684,
    slotTransforms?.[2]
  );

  // Kaligrafi Arab Vertikal Kiri (aset SVG asli Stitch)
  ctx.drawImage(svgs.verticalArab, 14, 95, 195, 925);

  // Middle Pop Ribbon (aset SVG asli Stitch + teks + pill emerald)
  ctx.drawImage(svgs.popRibbon, 162, 938, 870, 82);
  ctx.textAlign = 'left';
  ctx.font = resolveFont('montserrat', 24, 800);
  ctx.fillStyle = '#E54D2E';
  ctx.fillText('GENERUSTASIK', 202, 987);
  ctx.fillStyle = '#2667B8';
  ctx.fillText('• PROFESIONAL RELIGIUS', 428, 987);

  ctx.fillStyle = '#0F8B6D';
  roundRectPath(ctx, 245, 1006, 286, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#1D1B1A';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('spaceGrotesk', 17, 700);
  ctx.fillText('PUTUNE MBAH MAN', 388, 1032);

  // ================= STIKER & 3 CHIBI ASLI STITCH =================
  ctx.drawImage(svgs.chibiTopRight, 695, 18, 375, 390);
  ctx.drawImage(svgs.starRight, 914, 520, 150, 150);
  ctx.drawImage(svgs.starLeft, 56, 840, 168, 168);
  ctx.drawImage(svgs.lantern, 480, 990, 120, 140);
  ctx.drawImage(svgs.chibiMidRight, 840, 1055, 235, 245);
  ctx.drawImage(svgs.chibiBottomLeft, 12, 1565, 285, 310);
  ctx.drawImage(svgs.wand, 892, 1615, 160, 160);

  // Footer Zone
  ctx.fillStyle = '#2667B8';
  roundRectPath(ctx, 110, 1828, 230, 4, 2);
  ctx.fill();
  roundRectPath(ctx, 740, 1828, 230, 4, 2);
  ctx.fill();

  ctx.fillStyle = '#1D1B1A';
  roundRectPath(ctx, 370, 1802, 340, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#2667B8';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFF6C7';
  ctx.font = resolveFont('outfit', 24, 900);
  ctx.fillText('GENMATEKID', BASE_W / 2, 1838);

  ctx.fillStyle = '#1D1B1A';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W / 2, 1892);
}
