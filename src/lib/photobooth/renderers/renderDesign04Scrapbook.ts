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

function drawFivePointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  fill: string
) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const r = i % 2 === 0 ? outerR : innerR;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export async function renderDesign04Scrapbook(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  // Latar Obsidian Matte + grain halus
  ctx.fillStyle = '#121417';
  ctx.fillRect(0, 0, BASE_W, BASE_H);
  drawFilmGrain(ctx, BASE_W, BASE_H, 0.12);

  // ================= GRID 6 POSE (2 kolom x 3 baris) =================
  const slots = [
    { x: 96, y: 290, w: 420, h: 400, rot: -0.025 },
    { x: 564, y: 268, w: 420, h: 400, rot: 0.022 },
    { x: 96, y: 748, w: 420, h: 400, rot: 0.018 },
    { x: 564, y: 726, w: 420, h: 400, rot: -0.022 },
    { x: 96, y: 1208, w: 420, h: 400, rot: -0.018 },
    { x: 564, y: 1188, w: 420, h: 400, rot: 0.025 },
  ];

  slots.forEach((slot, idx) => {
    const img = images[idx % images.length];
    ctx.save();
    ctx.translate(slot.x + slot.w / 2, slot.y + slot.h / 2);
    ctx.rotate(slot.rot);

    // Kertas Off-White Scrapbook
    ctx.fillStyle = '#FAF9F5';
    ctx.fillRect(-slot.w / 2 - 14, -slot.h / 2 - 14, slot.w + 28, slot.h + 36);

    if (img) {
      drawCoverImage(ctx, img, -slot.w / 2, -slot.h / 2, slot.w, slot.h, 4, slotTransforms?.[idx]);
    }
    ctx.restore();
  });

  // ================= ELEMEN KOLASE ATAS =================
  // Potongan kertas robek raksasa: RISE (kiri atas)
  ctx.save();
  ctx.translate(220, 142);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#FAF9F5';
  ctx.fillRect(-165, -62, 330, 124);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#121417';
  ctx.font = resolveFont('outfit', 84, 900);
  ctx.fillText('RISE', 0, 30);
  ctx.restore();

  // Selotip Emerald: AMALSHOLIH RIANG GEMBIRA
  ctx.save();
  ctx.translate(640, 110);
  ctx.rotate(0.03);
  ctx.fillStyle = '#12A87A';
  ctx.fillRect(-230, -26, 460, 52);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF9F5';
  ctx.font = resolveFont('jetbrains', 22, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA', 0, 8);
  ctx.restore();

  // Stempel Oval: PUTUNE MBAH MAN
  ctx.save();
  ctx.translate(880, 198);
  ctx.rotate(-0.08);
  ctx.strokeStyle = '#F4B936';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 126, 36, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F4B936';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('PUTUNE MBAH MAN', 0, 6);
  ctx.restore();

  // Tulisan tangan #Generustasik + bintang jatuh
  ctx.save();
  ctx.translate(540, 224);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF9F5';
  ctx.font = resolveFont('caveat', 48, 700);
  ctx.fillText('#Generustasik', 0, 0);
  ctx.restore();

  // ================= PITA CHECKERBOARD TENGAH + LENCANA 29 =================
  const midY = 696;
  const sq = 22;
  for (let x = 28; x < BASE_W - 28; x += sq) {
    ctx.fillStyle = Math.floor(x / sq) % 2 === 0 ? '#FAF9F5' : '#121417';
    ctx.fillRect(x, midY, sq, sq);
    ctx.fillStyle = Math.floor(x / sq) % 2 === 1 ? '#FAF9F5' : '#121417';
    ctx.fillRect(x, midY + sq, sq, sq);
  }

  // Lencana Emas 29
  ctx.fillStyle = '#F4B936';
  ctx.beginPath();
  ctx.arc(BASE_W / 2, midY + sq, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#121417';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#121417';
  ctx.font = resolveFont('outfit', 42, 900);
  ctx.fillText('29', BASE_W / 2, midY + sq + 15);

  // 5 Bintang Terracotta (#DF4A3A)
  drawFivePointStar(ctx, 72, 340, 28, 12, '#DF4A3A');
  drawFivePointStar(ctx, 1008, 380, 24, 10, '#DF4A3A');
  drawFivePointStar(ctx, 78, 1080, 24, 10, '#DF4A3A');
  drawFivePointStar(ctx, 1004, 1040, 28, 12, '#DF4A3A');
  drawFivePointStar(ctx, 540, 1170, 26, 11, '#F4B936');

  // Stiker Miring GENMATEKID!
  ctx.save();
  ctx.translate(188, 1168);
  ctx.rotate(-0.12);
  ctx.fillStyle = '#F4B936';
  roundRectPath(ctx, -124, -30, 248, 60, 14);
  ctx.fill();
  ctx.strokeStyle = '#121417';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#121417';
  ctx.font = resolveFont('montserrat', 28, 800);
  ctx.fillText('GENMATEKID!', 0, 10);
  ctx.restore();

  // Label Tiket Cobalt #PROFESIONALRELIGIUS
  ctx.save();
  ctx.translate(820, 1152);
  ctx.rotate(0.06);
  ctx.fillStyle = '#3664F4';
  roundRectPath(ctx, -190, -26, 380, 52, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF9F5';
  ctx.font = resolveFont('jetbrains', 20, 700);
  ctx.fillText('#PROFESIONALRELIGIUS', 0, 8);
  ctx.restore();

  // ================= ELEMEN KOLASE BAWAH =================
  // Potongan kertas robek raksasa: UP (kiri bawah)
  ctx.save();
  ctx.translate(215, 1732);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#FAF9F5';
  ctx.fillRect(-140, -64, 280, 128);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#121417';
  ctx.font = resolveFont('outfit', 92, 900);
  ctx.fillText('UP', 0, 34);
  ctx.restore();

  // Serif GENERUS + Selotip Terracotta Sukses Dunia-Akhirat (kanan bawah)
  ctx.textAlign = 'right';
  ctx.fillStyle = '#FAF9F5';
  ctx.font = resolveFont('playfair', 64, 700);
  ctx.fillText('GENERUS', BASE_W - 72, 1775);

  ctx.save();
  ctx.translate(815, 1692);
  ctx.rotate(-0.04);
  ctx.fillStyle = '#DF4A3A';
  ctx.fillRect(-185, -24, 370, 48);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FAF9F5';
  ctx.font = resolveFont('jakarta', 22, 700);
  ctx.fillText('Sukses Dunia-Akhirat', 0, 8);
  ctx.restore();

  // Kredit bawah resmi
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W / 2, BASE_H - 36);
}
