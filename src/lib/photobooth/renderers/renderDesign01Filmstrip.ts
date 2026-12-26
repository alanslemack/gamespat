import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  generateQrCanvas,
  OFFICIAL_CREDIT,
  OFFICIAL_IG_QR_URL,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';

export async function renderDesign01Filmstrip(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  // Latar kanvas gelap elegan
  ctx.fillStyle = '#07080C';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // ================= STRIP KIRI: 35mm FILMSTRIP =================
  const leftX = 36;
  const stripW = 480;
  const stripY = 36;
  const stripH = BASE_H - 72;

  ctx.fillStyle = '#0B0C10';
  roundRectPath(ctx, leftX, stripY, stripW, stripH, 16);
  ctx.fill();
  ctx.strokeStyle = '#1E2230';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Perforasi lubang film putih kiri & kanan
  ctx.fillStyle = '#FFFFFF';
  for (let y = stripY + 26; y < stripY + stripH - 28; y += 44) {
    roundRectPath(ctx, leftX + 12, y, 16, 24, 4);
    ctx.fill();
    roundRectPath(ctx, leftX + stripW - 28, y, 16, 24, 4);
    ctx.fill();
  }

  // Header Strip Kiri
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5C451';
  ctx.font = resolveFont('montserrat', 46, 800);
  ctx.fillText('HELLO 2027', leftX + stripW / 2, stripY + 96);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('spaceGrotesk', 14, 700);
  ctx.fillText("WE'RE READY WITH NOBLE CHARACTER", leftX + stripW / 2, stripY + 128);

  // Micro-tag pill Coral Red
  ctx.fillStyle = '#FF3B5C';
  roundRectPath(ctx, leftX + 95, stripY + 144, 290, 32, 16);
  ctx.fill();
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 13, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA', leftX + stripW / 2, stripY + 165);

  // Kode tepi emas atas
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F5C451';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText('KL-29 • 35MM', leftX + 42, stripY + 206);

  // 4 Slot Foto Strip Kiri
  const leftPhotoX = leftX + 46;
  const leftPhotoW = stripW - 92;
  const leftPhotoH = 330;
  const leftPhotoGap = 24;
  const leftPhotoStartY = stripY + 220;

  for (let i = 0; i < 4; i++) {
    const py = leftPhotoStartY + i * (leftPhotoH + leftPhotoGap);
    const img = images[i % images.length];

    ctx.fillStyle = '#181B24';
    roundRectPath(ctx, leftPhotoX - 2, py - 2, leftPhotoW + 4, leftPhotoH + 4, 8);
    ctx.fill();

    if (img) {
      drawCoverImage(ctx, img, leftPhotoX, py, leftPhotoW, leftPhotoH, 6, slotTransforms?.[i]);
    }

    // Kode pinggir emas tiap frame
    ctx.save();
    ctx.fillStyle = '#F5C451';
    ctx.font = resolveFont('jetbrains', 12, 700);
    ctx.translate(leftX + 38, py + leftPhotoH / 2 + 18);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText(`► 0${i + 1}`, 0, 0);
    ctx.restore();
  }

  // Footer Strip Kiri
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F5C451';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('PUTUNE MBAH MAN', leftX + stripW / 2, stripY + stripH - 58);

  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(OFFICIAL_CREDIT, leftX + stripW / 2, stripY + stripH - 30);

  // ================= STRIP KANAN: SOCIAL FEED =================
  const rightX = 564;
  const rightY = 36;
  const rightH = BASE_H - 72;

  ctx.fillStyle = '#101218';
  roundRectPath(ctx, rightX, rightY, stripW, rightH, 16);
  ctx.fill();
  ctx.strokeStyle = '#262A3B';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Top Bar @generustasik
  ctx.fillStyle = '#F5C451';
  ctx.beginPath();
  ctx.arc(rightX + 42, rightY + 46, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#0B0C10';
  ctx.textAlign = 'center';
  ctx.font = resolveFont('montserrat', 15, 800);
  ctx.fillText('G', rightX + 42, rightY + 52);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jakarta', 17, 700);
  ctx.fillText('@generustasik • Malam Tahun Baru', rightX + 74, rightY + 52);

  // 4 Foto Feed
  const feedPhotoX = rightX + 26;
  const feedPhotoW = stripW - 52;
  const feedPhotoH = 290;
  const feedGap = 16;
  const feedStartY = rightY + 86;

  for (let i = 0; i < 4; i++) {
    const py = feedStartY + i * (feedPhotoH + feedGap);
    const img = images[i % images.length];
    if (img) {
      drawCoverImage(ctx, img, feedPhotoX, py, feedPhotoW, feedPhotoH, 10, slotTransforms?.[i]);
    }
  }

  // Bar Interaksi Sosial
  const socialY = feedStartY + 4 * (feedPhotoH + feedGap) + 18;
  ctx.fillStyle = '#FF3B5C';
  ctx.font = resolveFont('jakarta', 20, 700);
  ctx.fillText('♥', rightX + 28, socialY);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jakarta', 18, 700);
  ctx.fillText('2,027   •   💬 29   •   ✈ 1,448', rightX + 54, socialY);

  // Bookmark kanan
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F5C451';
  ctx.fillText('🔖', rightX + stripW - 28, socialY);

  // Blok Caption & Hashtag
  ctx.textAlign = 'left';
  const capX = rightX + 28;
  ctx.fillStyle = '#F5C451';
  ctx.font = resolveFont('montserrat', 34, 800);
  ctx.fillText('HELLO 2027', capX, socialY + 52);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jakarta', 18, 700);
  ctx.fillText("We're Ready With Noble Character", capX, socialY + 82);

  ctx.fillStyle = '#FF3B5C';
  ctx.font = resolveFont('jakarta', 16, 700);
  ctx.fillText('★ Amalsholih Riang Gembira', capX, socialY + 112);

  ctx.fillStyle = '#93C5FD';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('#Generustasik #Genmatekid', capX, socialY + 144);
  ctx.fillText('#ProfesionalReligius #PutuneMbahMan', capX, socialY + 166);

  // QR Code Instagram tajam berbingkai putih di kanan bawah
  const qrCanvas = await generateQrCanvas(OFFICIAL_IG_QR_URL, 118);
  const qrX = rightX + stripW - qrCanvas.width - 24;
  const qrY = rightY + rightH - qrCanvas.height - 54;
  ctx.drawImage(qrCanvas, qrX, qrY);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(OFFICIAL_CREDIT, rightX + stripW / 2, rightY + rightH - 24);
}
