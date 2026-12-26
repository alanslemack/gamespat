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

function drawTornFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  borderColor: string,
  transform?: SlotPhotoTransform
) {
  ctx.save();
  ctx.fillStyle = borderColor;
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  const stepsX = 12;
  for (let i = 1; i <= stepsX; i++) {
    ctx.lineTo(
      x - 10 + ((w + 20) * i) / stepsX,
      y - 10 + (i % 2 === 0 ? -5 : 5)
    );
  }
  const stepsY = 10;
  for (let i = 1; i <= stepsY; i++) {
    ctx.lineTo(
      x + w + 10 + (i % 2 === 0 ? 5 : -5),
      y - 10 + ((h + 20) * i) / stepsY
    );
  }
  for (let i = stepsX - 1; i >= 0; i--) {
    ctx.lineTo(
      x - 10 + ((w + 20) * i) / stepsX,
      y + h + 10 + (i % 2 === 0 ? 5 : -5)
    );
  }
  for (let i = stepsY - 1; i >= 0; i--) {
    ctx.lineTo(
      x - 10 + (i % 2 === 0 ? -5 : 5),
      y - 10 + ((h + 20) * i) / stepsY
    );
  }
  ctx.closePath();
  ctx.fill();

  if (img) {
    drawCoverImage(ctx, img, x, y, w, h, 0, transform);
  }
  ctx.restore();
}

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

  // Pola Halftone Grunge di kedua sisi
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  for (let y = 12; y < BASE_H; y += 22) {
    for (let x = 12; x < BASE_W; x += 22) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawFilmGrain(ctx, BASE_W, BASE_H, 0.14);

  // --- STRIP KIRI ---
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bebas', 34, 400);
  ctx.fillText('GENERUSTASIK', halfW / 2, 62);

  // Tag Putih Miring AMALSHOLIH
  ctx.save();
  ctx.translate(halfW / 2, 92);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-108, -16, 216, 32);
  ctx.fillStyle = '#0E0E10';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('AMALSHOLIH', 0, 6);
  ctx.restore();

  // Foto 1 Kiri: Polaroid Miring + Cap HALAL ERA
  ctx.save();
  ctx.translate(270, 344);
  ctx.rotate(-0.03);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-204, -206, 408, 434);
  if (images[0]) {
    drawCoverImage(ctx, images[0], -184, -186, 368, 370, 0, slotTransforms?.[0]);
  }
  ctx.fillStyle = '#C81E24';
  ctx.font = resolveFont('marker', 22, 400);
  ctx.fillText('HALAL ERA', 105, -164);
  ctx.restore();

  // Foto 2 Kiri: Lingkaran Putih
  ctx.save();
  ctx.beginPath();
  ctx.arc(270, 845, 198, 0, Math.PI * 2);
  ctx.fillStyle = '#0E0E10';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.clip();
  if (images[1 % images.length]) {
    drawCoverImage(
      ctx,
      images[1 % images.length],
      72,
      647,
      396,
      396,
      0,
      slotTransforms?.[1]
    );
  }
  ctx.restore();

  // Foto 3 Kiri: Tepi Sobek Hitam
  drawTornFrame(
    ctx,
    images[2 % images.length],
    66,
    1144,
    408,
    376,
    '#FFFFFF',
    slotTransforms?.[2]
  );

  // Tag Hitam GENERUS LDII di kanan atas Foto 3
  ctx.save();
  ctx.translate(394, 1126);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(-86, -18, 172, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('GENERUS LDII', 0, 5);
  ctx.restore();

  // Stiker Grunge Kiri
  ctx.drawImage(art.grungeCompassStamp, 22, 22, 92, 92);
  ctx.drawImage(art.grungeRetroCam, 402, 30, 108, 86);
  ctx.drawImage(art.grungeCalendar, 398, 594, 106, 106);
  ctx.drawImage(art.grungeCoffeeCup, 20, 1260, 104, 124);
  ctx.drawImage(art.grungeRingLightning, 24, 1612, 136, 120);

  // Kotak 2027 ADVISORY di kanan bawah Foto 3
  ctx.fillStyle = '#0E0E10';
  ctx.fillRect(298, 1424, 198, 116);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.strokeRect(298, 1424, 198, 116);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('2027 ADVISORY', 397, 1456);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(310, 1472, 174, 54);
  ctx.fillStyle = '#0E0E10';
  ctx.font = resolveFont('jetbrains', 13, 700);
  ctx.fillText('SIAP NIKAH', 397, 1495);
  ctx.font = resolveFont('jetbrains', 10.5, 700);
  ctx.fillText('PROFESIONAL RELIGIUS', 397, 1515);

  // Footer Hero Strip Kiri: FROM SINGLE TO SAH!
  ctx.save();
  ctx.translate(330, 1700);
  ctx.rotate(-0.08);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('marker', 48, 400);
  ctx.fillText('FROM', 0, -48);
  ctx.fillText('SINGLE', 0, 2);
  ctx.fillText('TO SAH!', 0, 52);
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(255,255,255,0.88)';
  ctx.font = resolveFont('jetbrains', 11.5, 700);
  ctx.fillText(`GENMATEKID • ${OFFICIAL_CREDIT}`, halfW / 2, 1878);

  // --- STRIP KANAN ---
  const ox = halfW;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bebas', 34, 400);
  ctx.fillText('GENERUSTASIK', ox + 132, 62);

  ctx.save();
  ctx.translate(ox + 138, 92);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#C81E24';
  ctx.fillRect(-102, -16, 204, 32);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('RIANG GEMBIRA', 0, 5);
  ctx.restore();

  ctx.drawImage(art.grungeLetter, ox + 382, 26, 122, 86);

  // Foto 1 Kanan: Lingkaran Putih
  ctx.save();
  ctx.beginPath();
  ctx.arc(ox + 260, 324, 186, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.clip();
  if (images[0]) {
    drawCoverImage(ctx, images[0], ox + 74, 138, 372, 372, 0, slotTransforms?.[0]);
  }
  ctx.restore();
  ctx.drawImage(art.grungeKeyHeart, ox + 394, 240, 124, 142);

  // Foto 2 Kanan: Tepi Sobek Merah + HALAL ERA '27 + Kopi 2027
  drawTornFrame(
    ctx,
    images[1 % images.length],
    ox + 68,
    622,
    404,
    364,
    '#C81E24',
    slotTransforms?.[1]
  );

  ctx.save();
  ctx.translate(ox + 412, 608);
  ctx.rotate(0.06);
  ctx.fillStyle = '#C81E24';
  ctx.fillRect(-94, -18, 188, 36);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText("HALAL ERA '27", 0, 5);
  ctx.restore();
  ctx.drawImage(art.grungeCoffeeCup, ox + 20, 740, 102, 122);

  // Foto 3 Kanan: Polaroid Miring + Pita Putih Teks Dinamis
  ctx.save();
  ctx.translate(ox + 270, 1280);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-206, -196, 412, 410);
  if (images[2 % images.length]) {
    drawCoverImage(
      ctx,
      images[2 % images.length],
      -186,
      -176,
      372,
      370,
      0,
      slotTransforms?.[2]
    );
  }
  ctx.restore();

  ctx.drawImage(art.grungeRetroCam, ox + 36, 1468, 118, 92);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(ox + 150, 1484, 344, 58);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0E0E10';
  ctx.font = resolveFont('spaceGrotesk', 23, 700);
  ctx.fillText(texts.grungeBanner, ox + 322, 1521);

  // Footer Hero Strip Kanan: FROM SINGLE TO SAH!
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bebas', 96, 400);
  ctx.fillStyle = '#C81E24';
  ctx.fillText('FROM SINGLE', ox + halfW / 2 + 5, 1680);
  ctx.fillText('TO SAH!', ox + halfW / 2 + 5, 1762);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('FROM SINGLE', ox + halfW / 2, 1675);
  ctx.fillText('TO SAH!', ox + halfW / 2, 1757);

  // Pill Varian (IMAM | ISTRI | NIKAH)
  ctx.strokeStyle = '#C81E24';
  ctx.lineWidth = 3;
  roundRectPath(ctx, ox + 98, 1784, 344, 48, 24);
  ctx.stroke();
  const pills: Array<{ key: HalalVariant; label: string; px: number }> = [
    { key: 'imam', label: 'IMAM', px: ox + 162 },
    { key: 'istri', label: 'ISTRI', px: ox + 270 },
    { key: 'nikah', label: 'NIKAH', px: ox + 378 },
  ];
  for (const pill of pills) {
    const active = halalVariant === pill.key;
    if (active) {
      ctx.fillStyle = '#C81E24';
      roundRectPath(ctx, pill.px - 44, 1790, 88, 36, 18);
      ctx.fill();
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.font = resolveFont('jetbrains', 15, 700);
    ctx.fillText(pill.label, pill.px, 1813);
  }

  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 10.5, 700);
  ctx.fillText(
    `GENERUS LDII • PROFESIONAL RELIGIUS • ${OFFICIAL_CREDIT}`,
    ox + halfW / 2,
    1878
  );
}
