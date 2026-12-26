import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { getExtraArtworkImages } from '@/lib/photobooth/renderers/extraArtwork';

function drawStripedPhotoFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  transform?: SlotPhotoTransform
) {
  const pad = 20;
  const fx = x - pad;
  const fy = y - pad;
  const fw = w + pad * 2;
  const fh = h + pad * 2;

  ctx.save();
  // Drop shadow komik
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(fx + 8, fy + 8, fw, fh);

  // Clip bingkai luar untuk motif garis diagonal biru-putih
  ctx.beginPath();
  ctx.rect(fx, fy, fw, fh);
  ctx.clip();

  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(fx, fy, fw, fh);

  ctx.strokeStyle = '#1D5BB8';
  ctx.lineWidth = 14;
  for (let d = -fh; d < fw + fh; d += 32) {
    ctx.beginPath();
    ctx.moveTo(fx + d, fy);
    ctx.lineTo(fx + d - fh, fy + fh);
    ctx.stroke();
  }
  ctx.restore();

  // Outline luar hitam
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.strokeRect(fx, fy, fw, fh);

  // Area foto dalam
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, w, h);
  if (img) {
    drawCoverImage(ctx, img, x, y, w, h, 0, transform);
  }
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.strokeRect(x, y, w, h);
}

function drawComicStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string,
  rotation = 0
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

export async function renderDesign06HalftonePop(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getExtraArtworkImages();

  // Latar Kuning Sunburst #FBE04D
  ctx.fillStyle = '#FBE04D';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Sunburst radial rays
  ctx.save();
  ctx.translate(BASE_W * 0.52, BASE_H * 0.44);
  for (let i = 0; i < 24; i++) {
    ctx.rotate(Math.PI / 12);
    if (i % 2 === 0) {
      ctx.fillStyle = 'rgba(255, 248, 175, 0.55)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-140, -1400);
      ctx.lineTo(140, -1400);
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

  // Header Script Atas: ✦ Amalsholih Riang Gembira ✦
  ctx.textAlign = 'center';
  ctx.font = resolveFont('pacifico', 46, 400);
  ctx.fillStyle = '#0B0D17';
  ctx.fillText('Amalsholih Riang Gembira', 470, 96);
  drawComicStar(ctx, 118, 82, 16, 7, '#FACC15');
  drawComicStar(ctx, 738, 78, 16, 7, '#FACC15');

  // Pita Vertikal Kiri: Kaligrafi Arab جِيْنِيْرُوْس ٢٧ + Pill Hitam GENERUS LDII 27
  ctx.save();
  ctx.translate(82, 540);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('rakkas', 112, 400);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 18;
  ctx.lineJoin = 'round';
  ctx.strokeText('جِيْنِيْرُوْس ٢٧', 0, 0);
  ctx.fillStyle = '#E54D2E';
  ctx.fillText('جِيْنِيْرُوْس ٢٧', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.translate(148, 540);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#0B0D17';
  roundRectPath(ctx, -185, -20, 370, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 20, 800);
  ctx.fillText('GENERUS LDII 27', 0, 7);
  ctx.restore();

  // ================= 3 POSE ASIMETRIS =================
  // Pose 1: Hero Lebar Atas
  drawStripedPhotoFrame(ctx, images[0], 196, 164, 796, 672, slotTransforms?.[0]);

  // Pose 2 & 3: 2 Slot Vertikal Bawah
  drawStripedPhotoFrame(
    ctx,
    images[1 % images.length],
    196,
    976,
    384,
    680,
    slotTransforms?.[1]
  );
  drawStripedPhotoFrame(
    ctx,
    images[2 % images.length],
    608,
    976,
    384,
    680,
    slotTransforms?.[2]
  );

  // Pita Pemisah Putih: GENERUSTASIK • PROFESIONAL RELIGIUS
  ctx.save();
  ctx.fillStyle = '#0B0D17';
  roundRectPath(ctx, 184, 864, 836, 56, 28);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 180, 860, 836, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = resolveFont('montserrat', 23, 800);
  ctx.fillStyle = '#E54D2E';
  ctx.fillText('GENERUSTASIK', 208, 896);
  ctx.fillStyle = '#2667B8';
  ctx.fillText('• PROFESIONAL RELIGIUS', 426, 896);
  ctx.restore();

  // Pill Emerald PUTUNE MBAH MAN
  ctx.fillStyle = '#15803D';
  roundRectPath(ctx, 212, 916, 286, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('PUTUNE MBAH MAN', 355, 942);

  // ================= STIKER & 3 CHIBI REMAJA ISLAMI =================
  ctx.drawImage(art.chibiBoyPeci, 680, 26, 360, 372);
  drawComicStar(ctx, 922, 540, 56, 26, '#FACC15', 0.2);
  drawComicStar(ctx, 128, 875, 58, 28, '#FACC15', -0.15);
  ctx.drawImage(art.lanternSticker, 488, 888, 92, 114);
  ctx.drawImage(art.chibiGirlHijabStar, 822, 1110, 224, 234);
  ctx.drawImage(art.chibiStarRider, 30, 1515, 272, 296);

  // Magic wand + crescent star bottom-right
  drawComicStar(ctx, 962, 1656, 34, 15, '#FACC15', 0.15);
  ctx.save();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(940, 1678);
  ctx.lineTo(886, 1732);
  ctx.stroke();
  ctx.restore();

  // Footer Kapsul GENMATEKID + Kredit Resmi
  ctx.fillStyle = '#0B0D17';
  roundRectPath(ctx, 372, 1762, 336, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#2667B8';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 24, 800);
  ctx.fillText('GENMATEKID', BASE_W / 2, 1798);

  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W / 2, 1864);
}
