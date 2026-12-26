import {
  BASE_H,
  BASE_W,
  drawBarcode,
  drawCoverImage,
  generateQrCanvas,
  OFFICIAL_CREDIT,
  OFFICIAL_IG_QR_URL,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';

export type BoardingPassVariant = 'grid-2x2' | 'twin-strip';

export async function renderDesign02BoardingPass(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  variant: BoardingPassVariant = 'grid-2x2',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  // Latar kanvas Deep Pine Emerald
  ctx.fillStyle = '#093429';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const qrCanvas = await generateQrCanvas(OFFICIAL_IG_QR_URL, 130);

  if (variant === 'twin-strip') {
    const stripW = 490;
    const stripH = BASE_H - 64;
    const positions = [36, 554];

    for (const sx of positions) {
      const sy = 32;
      ctx.fillStyle = '#FAF7F2';
      roundRectPath(ctx, sx, sy, stripW, stripH, 22);
      ctx.fill();

      // Header Emerald
      ctx.fillStyle = '#0E4738';
      roundRectPath(ctx, sx, sy, stripW, 96, 22);
      ctx.fill();
      ctx.fillRect(sx, sy + 64, stripW, 32);

      ctx.fillStyle = '#FAF7F2';
      ctx.textAlign = 'left';
      ctx.font = resolveFont('montserrat', 22, 800);
      ctx.fillText('GENERUSTASIK AIR ✈', sx + 24, sy + 52);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#C78A28';
      ctx.font = resolveFont('jetbrains', 14, 700);
      ctx.fillText('KL-29 • 5BAB', sx + stripW - 24, sy + 52);

      // Rute 2026 -> 2027
      ctx.textAlign = 'center';
      ctx.fillStyle = '#18201D';
      ctx.font = resolveFont('bebas', 52, 400);
      ctx.fillText('2026  ✈  2027', sx + stripW / 2, sy + 158);

      // Label Vertikal Kiri
      ctx.save();
      ctx.fillStyle = '#C78A28';
      ctx.font = resolveFont('jetbrains', 12, 700);
      ctx.translate(sx + 24, sy + 720);
      ctx.rotate(-Math.PI / 2);
      ctx.fillText('AMALSHOLIH RIANG GEMBIRA —', 0, 0);
      ctx.restore();

      // 4 Foto Vertikal
      const px = sx + 44;
      const pw = stripW - 72;
      const ph = 248;
      const gap = 16;
      const startY = sy + 178;
      for (let i = 0; i < 4; i++) {
        const py = startY + i * (ph + gap);
        const img = images[i % images.length];
        if (img) drawCoverImage(ctx, img, px, py, pw, ph, 10, slotTransforms?.[i]);
      }

      // Garis sobekan
      const tearY = startY + 4 * (ph + gap) + 12;
      ctx.save();
      ctx.setLineDash([10, 8]);
      ctx.strokeStyle = '#C78A28';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(sx + 20, tearY);
      ctx.lineTo(sx + stripW - 20, tearY);
      ctx.stroke();
      ctx.restore();

      // Metadata ringkas
      ctx.textAlign = 'left';
      ctx.fillStyle = '#0E4738';
      ctx.font = resolveFont('jetbrains', 12, 700);
      ctx.fillText('PASSENGER: GENERUS LDII', sx + 26, tearY + 34);
      ctx.fillText('CLASS: PROFESIONAL RELIGIUS', sx + 26, tearY + 56);
      ctx.fillText('REMARKS: PUTUNE MBAH MAN', sx + 26, tearY + 78);
      ctx.fillText('AGENCY: GENMATEKID', sx + 26, tearY + 100);

      // QR kecil + Barcode
      ctx.drawImage(qrCanvas, sx + stripW - 134, tearY + 20, 108, 108);
      drawBarcode(ctx, sx + 26, tearY + 116, stripW - 176, 44, false, '#18201D');

      // Footer Emerald
      ctx.fillStyle = '#0E4738';
      roundRectPath(ctx, sx, sy + stripH - 96, stripW, 96, 22);
      ctx.fill();
      ctx.fillRect(sx, sy + stripH - 96, stripW, 30);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#FAF7F2';
      ctx.font = resolveFont('montserrat', 15, 800);
      ctx.fillText('DESTINATION: SUKSES DUNIA-AKHIRAT', sx + stripW / 2, sy + stripH - 52);

      ctx.fillStyle = '#C78A28';
      ctx.font = resolveFont('jetbrains', 11, 700);
      ctx.fillText(OFFICIAL_CREDIT, sx + stripW / 2, sy + stripH - 22);
    }
    return;
  }

  // ================= VARIAN 2A: SINGLE PASS GRID 2x2 =================
  const cardX = 48;
  const cardY = 48;
  const cardW = BASE_W - 96;
  const cardH = BASE_H - 96;

  ctx.fillStyle = '#FAF7F2';
  roundRectPath(ctx, cardX, cardY, cardW, cardH, 32);
  ctx.fill();

  // Header Maskapai Emerald
  ctx.fillStyle = '#0E4738';
  roundRectPath(ctx, cardX, cardY, cardW, 136, 32);
  ctx.fill();
  ctx.fillRect(cardX, cardY + 90, cardW, 46);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FAF7F2';
  ctx.font = resolveFont('montserrat', 34, 800);
  ctx.fillText('GENERUSTASIK AIR ✈', cardX + 42, cardY + 76);

  ctx.textAlign = 'right';
  ctx.fillStyle = '#C78A28';
  ctx.font = resolveFont('jetbrains', 22, 700);
  ctx.fillText('BOARDING PASS', cardX + cardW - 42, cardY + 74);

  // Rute Raksasa 2026 -> 2027
  ctx.textAlign = 'center';
  ctx.fillStyle = '#18201D';
  ctx.font = resolveFont('bebas', 102, 400);
  ctx.fillText('2026   ✈   2027', cardX + cardW / 2, cardY + 250);

  ctx.strokeStyle = '#C78A28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cardX + 70, cardY + 276);
  ctx.lineTo(cardX + cardW - 70, cardY + 276);
  ctx.stroke();

  // Label Vertikal Kiri
  ctx.save();
  ctx.fillStyle = '#C78A28';
  ctx.font = resolveFont('jetbrains', 18, 700);
  ctx.translate(cardX + 38, cardY + 1040);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA —', 0, 0);
  ctx.restore();

  // Grid Foto 2x2
  const gridX = cardX + 76;
  const gridY = cardY + 310;
  const cellW = 414;
  const cellH = 440;
  const gap = 22;

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const fx = gridX + col * (cellW + gap);
    const fy = gridY + row * (cellH + gap);
    const img = images[i % images.length];

    ctx.strokeStyle = '#0E4738';
    ctx.lineWidth = 4;
    roundRectPath(ctx, fx - 2, fy - 2, cellW + 4, cellH + 4, 16);
    ctx.stroke();

    if (img) {
      drawCoverImage(ctx, img, fx, fy, cellW, cellH, 14, slotTransforms?.[i]);
    }
  }

  // Garis sobekan + coakan setengah lingkaran
  const tearY = gridY + 2 * cellH + gap + 36;
  ctx.fillStyle = '#093429';
  ctx.beginPath();
  ctx.arc(cardX, tearY, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cardX + cardW, tearY, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.setLineDash([14, 10]);
  ctx.strokeStyle = '#C78A28';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(cardX + 32, tearY);
  ctx.lineTo(cardX + cardW - 32, tearY);
  ctx.stroke();
  ctx.restore();

  // Blok Metadata Tiket
  const metaY = tearY + 52;
  const drawField = (label: string, value: string, x: number, y: number) => {
    ctx.textAlign = 'left';
    ctx.fillStyle = '#C78A28';
    ctx.font = resolveFont('jetbrains', 14, 700);
    ctx.fillText(label, x, y);
    ctx.fillStyle = '#18201D';
    ctx.font = resolveFont('spaceGrotesk', 22, 700);
    ctx.fillText(value, x, y + 28);
  };

  drawField('PASSENGER', 'GENERUS LDII', cardX + 56, metaY);
  drawField('FLIGHT', 'KL-29', cardX + 430, metaY);
  drawField('GATE', '5BAB', cardX + 640, metaY);

  drawField('CLASS', 'PROFESIONAL RELIGIUS', cardX + 56, metaY + 84);
  drawField('REMARKS', 'PUTUNE MBAH MAN', cardX + 430, metaY + 84);
  drawField('AGENCY', 'GENMATEKID', cardX + 56, metaY + 168);

  // Barcode horizontal & vertikal + QR Code
  drawBarcode(ctx, cardX + 56, metaY + 220, 480, 74, false, '#18201D');
  drawBarcode(ctx, cardX + cardW - 92, metaY - 12, 42, 260, true, '#0E4738');
  ctx.drawImage(qrCanvas, cardX + 575, metaY + 146);

  // Footer Emerald
  const footY = cardY + cardH - 126;
  ctx.fillStyle = '#0E4738';
  roundRectPath(ctx, cardX, footY, cardW, 126, 32);
  ctx.fill();
  ctx.fillRect(cardX, footY, cardW, 36);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF7F2';
  ctx.font = resolveFont('montserrat', 26, 800);
  ctx.fillText('DESTINATION: SUKSES DUNIA-AKHIRAT', cardX + cardW / 2, footY + 58);

  ctx.fillStyle = '#C78A28';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(OFFICIAL_CREDIT, cardX + cardW / 2, footY + 96);
}
