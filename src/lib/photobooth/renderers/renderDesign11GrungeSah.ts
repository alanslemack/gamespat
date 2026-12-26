import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  drawFilmGrain,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { getExtraArtworkImages } from '@/lib/photobooth/renderers/extraArtwork';
import {
  HALAL_VARIANT_TEXTS,
  type HalalVariant,
} from '@/lib/photobooth/renderers/renderDesign09ComicHalal';

export async function renderDesign11GrungeSah(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  halalVariant: HalalVariant = 'nikah',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getExtraArtworkImages();
  const texts = HALAL_VARIANT_TEXTS[halalVariant];
  const halfW = BASE_W / 2;

  // ================= STRIP KIRI: CRIMSON GRUNGE #C81E24 =================
  ctx.fillStyle = '#C81E24';
  ctx.fillRect(0, 0, halfW, BASE_H);

  // ================= STRIP KANAN: MATTE BLACK #0E0E10 =================
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(halfW, 0, halfW, BASE_H);

  drawFilmGrain(ctx, BASE_W, BASE_H, 0.16);

  // --- STRIP KIRI ---
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA', halfW / 2, 62);

  // Foto 1 Kiri: Polaroid Miring + Teks Dinamis
  ctx.save();
  ctx.translate(270, 340);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-205, -210, 410, 455);
  if (images[0]) {
    drawCoverImage(ctx, images[0], -185, -190, 370, 360, 0, slotTransforms?.[0]);
  }
  ctx.fillStyle = '#0E0E10';
  ctx.font = resolveFont('marker', 24, 400);
  ctx.fillText(texts.grungeBanner, 0, 218);
  ctx.restore();

  // Foto 2 Kiri: Oval + Petir & Cincin
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(270, 860, 198, 178, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#0E0E10';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.clip();
  if (images[1 % images.length]) {
    drawCoverImage(
      ctx,
      images[1 % images.length],
      72,
      682,
      396,
      356,
      0,
      slotTransforms?.[1]
    );
  }
  ctx.restore();

  // Foto 3 Kiri: Tepi Sobek
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(54, 1110, 432, 390);
  if (images[2 % images.length]) {
    drawCoverImage(
      ctx,
      images[2 % images.length],
      64,
      1120,
      412,
      370,
      0,
      slotTransforms?.[2]
    );
  }

  // Stiker Grunge Kiri (bebas alat musik)
  ctx.drawImage(art.grungeRingLightning, 24, 520, 148, 130);
  ctx.drawImage(art.grungeCoffeeCup, 395, 980, 116, 135);
  ctx.drawImage(art.grungeCalendar, 24, 1410, 110, 110);

  // Kotak 2027 ADVISORY
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(36, 1545, 468, 70);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 1545, 468, 70);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 13, 700);
  ctx.fillText('2027 ADVISORY • SIAP NIKAH • PROFESIONAL RELIGIUS', halfW / 2, 1586);

  // Footer Hero Strip Kiri: FROM SINGLE TO SAH!
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bangers', 62, 400);
  ctx.fillText('FROM SINGLE TO SAH!', halfW / 2, 1712);

  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('GENERUSTASIK • GENERUS LDII • PUTUNE MBAH MAN', halfW / 2, 1765);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(OFFICIAL_CREDIT, halfW / 2, 1878);

  // --- STRIP KANAN ---
  const ox = halfW;
  // Pita Merah Dinamis Atas
  ctx.fillStyle = '#C81E24';
  roundRectPath(ctx, ox + 36, 40, halfW - 72, 54, 8);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bangers', 30, 400);
  ctx.fillText(texts.grungeBanner, ox + halfW / 2, 77);

  // 3 Foto Strip Kanan
  const rYs = [132, 620, 1108];
  for (let i = 0; i < 3; i++) {
    const px = ox + 58;
    const py = rYs[i];
    const img = images[i % images.length];

    ctx.fillStyle = '#C81E24';
    ctx.fillRect(px - 8, py - 8, 424, 386);
    if (img) {
      drawCoverImage(ctx, img, px, py, 408, 370, 0, slotTransforms?.[i]);
    }
  }

  // Stiker Grunge Kanan (100% bebas alat musik)
  ctx.drawImage(art.grungeKeyHeart, ox + 390, 460, 130, 148);
  ctx.drawImage(art.grungeRetroCam, ox + 16, 515, 134, 106);
  ctx.drawImage(art.grungeLetter, ox + 382, 975, 134, 96);
  ctx.drawImage(art.grungeCompassStamp, ox + 18, 1410, 130, 130);

  // Footer Hero Strip Kanan: FROM SINGLE TO SAH!
  ctx.textAlign = 'center';
  ctx.fillStyle = '#C81E24';
  ctx.font = resolveFont('bangers', 62, 400);
  ctx.fillText('FROM SINGLE TO SAH!', ox + halfW / 2, 1690);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('GENMATEKID • AMALSHOLIH RIANG GEMBIRA', ox + halfW / 2, 1752);
  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(OFFICIAL_CREDIT, ox + halfW / 2, 1878);
}
