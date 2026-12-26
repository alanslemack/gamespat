import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';

export type HalalVariant = 'imam' | 'istri' | 'nikah';

export const HALAL_VARIANT_TEXTS: Record<
  HalalVariant,
  { comicSub: string; neonText: string; grungeBanner: string }
> = {
  imam: {
    comicSub: 'SIAP JADI IMAM-MU!',
    neonText: 'SIAP JADI IMAM-MU!',
    grungeBanner: 'SIAP JADI IMAM-MU',
  },
  istri: {
    comicSub: 'SIAP JADI ISTRI SHOLEHAH!',
    neonText: 'SIAP JADI ISTRI SHOLEHAH!',
    grungeBanner: 'SIAP JADI ISTRI SHOLEHAH',
  },
  nikah: {
    comicSub: '2027 SIAP NIKAH!',
    neonText: '2027 SIAP NIKAH!',
    grungeBanner: "READY TO HALAL '27",
  },
};

function drawHalftoneGrid(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  dotColor: string
) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  ctx.fillStyle = dotColor;
  for (let py = y + 10; py < y + h; py += 22) {
    for (let px = x + 10; px < x + w; px += 22) {
      ctx.beginPath();
      ctx.arc(px + ((py / 22) % 2) * 8, py, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawComicBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  spikes: number,
  fill: string,
  stroke = '#0B0D17'
) {
  ctx.save();
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (Math.PI / spikes) * i;
    const rad = i % 2 === 0 ? r : r * 0.62;
    const x = cx + Math.cos(angle) * rad;
    const y = cy + Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();
}

export async function renderDesign09ComicHalal(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  halalVariant: HalalVariant = 'nikah',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const texts = HALAL_VARIANT_TEXTS[halalVariant];

  // ================= TOP PANELS =================
  // Top Left: Blue Halftone
  ctx.fillStyle = '#1D74D8';
  ctx.fillRect(0, 0, 588, 344);
  drawHalftoneGrid(ctx, 0, 0, 588, 344, 'rgba(11, 13, 23, 0.16)');

  // Top Right: Yellow Sunburst
  ctx.save();
  ctx.beginPath();
  ctx.rect(588, 0, BASE_W - 588, 344);
  ctx.clip();
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(588, 0, BASE_W - 588, 344);
  ctx.translate(834, 172);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    if (i % 2 === 0) {
      ctx.fillStyle = '#FDE047';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-65, -420);
      ctx.lineTo(65, -420);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();

  // ================= MIDDLE PANELS =================
  // Middle Left: Red Halftone
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 344, 540, 1216);
  drawHalftoneGrid(ctx, 0, 344, 540, 1216, 'rgba(11, 13, 23, 0.18)');

  // Middle Right: Green Halftone
  ctx.fillStyle = '#15803D';
  ctx.fillRect(540, 344, 540, 1216);
  drawHalftoneGrid(ctx, 540, 344, 540, 1216, 'rgba(11, 13, 23, 0.18)');

  // Garis pemisah panel komik hitam tebal
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(588, 0);
  ctx.lineTo(588, 344);
  ctx.moveTo(0, 344);
  ctx.lineTo(BASE_W, 344);
  ctx.moveTo(540, 344);
  ctx.lineTo(540, 1560);
  ctx.stroke();

  // Dekorasi Panel Kiri: Awan komik putih + kotak miring warna
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(46, 740, 56, 0, Math.PI * 2);
  ctx.arc(82, 706, 44, 0, Math.PI * 2);
  ctx.arc(84, 774, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (const [bx, by, rot, col] of [
    [22, 868, -0.18, '#FACC15'],
    [26, 948, -0.22, '#2563EB'],
    [32, 1028, -0.16, '#FFFFFF'],
  ] as const) {
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(rot);
    ctx.fillStyle = col;
    ctx.fillRect(0, 0, 72, 52);
    ctx.strokeRect(0, 0, 72, 52);
    ctx.restore();
  }
  ctx.restore();

  // Teks Vertikal HALAL!! di Panel Hijau Kanan
  ctx.save();
  ctx.translate(972, 920);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 112, 400);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 14;
  ctx.strokeText('HALAL!!', 0, 0);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 6;
  ctx.strokeText('HALAL!!', 0, 0);
  ctx.fillStyle = '#DC2626';
  ctx.fillText('HALAL!!', 0, 0);
  ctx.restore();

  // ================= TOP LEFT TITLE: MISSION 2027 + BANNER DINAMIS =================
  ctx.save();
  ctx.translate(292, 138);
  ctx.rotate(-0.07);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 108, 400);
  ctx.fillStyle = '#0B0D17';
  ctx.fillText('MISSION', 7, -14);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 12;
  ctx.strokeText('MISSION', 0, -20);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('MISSION', 0, -20);

  ctx.fillStyle = '#0B0D17';
  ctx.fillText('2027', 7, 82);
  ctx.strokeText('2027', 0, 76);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('2027', 0, 76);

  // Pita Merah Dinamis
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(-220, 102, 444, 56);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-226, 96, 444, 56);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.strokeRect(-226, 96, 444, 56);
  ctx.fillStyle = '#FACC15';
  ctx.font = resolveFont('bangers', 32, 400);
  ctx.fillText(texts.comicSub, -4, 135);
  ctx.restore();

  // ================= TOP RIGHT SPEECH BUBBLE =================
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 646, 76, 376, 162, 34);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.stroke();
  // Ekor balon
  ctx.beginPath();
  ctx.moveTo(748, 238);
  ctx.lineTo(724, 274);
  ctx.lineTo(778, 238);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('comicNeue', 32, 700);
  ctx.fillText('BISMILLAH HALAL', 834, 146);
  ctx.fillText('2027!', 834, 192);
  ctx.restore();

  // ================= 1 POSE HERO BESAR =================
  const hero = { x: 112, y: 368, w: 856, h: 1084 };
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(hero.x + 14, hero.y + 14, hero.w, hero.h);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(hero.x - 12, hero.y - 12, hero.w + 24, hero.h + 24);
  if (images[0]) {
    drawCoverImage(
      ctx,
      images[0],
      hero.x,
      hero.y,
      hero.w,
      hero.h,
      2,
      slotTransforms?.[0]
    );
  }
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 8;
  ctx.strokeRect(hero.x - 12, hero.y - 12, hero.w + 24, hero.h + 24);

  // ================= KOTAK NARASI KUNING DI BAWAH FOTO =================
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(62, 1492, BASE_W - 116, 62);
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(54, 1484, BASE_W - 108, 62);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.strokeRect(54, 1484, BASE_W - 108, 62);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('comicNeue', 24, 'italic 700');
  ctx.fillText('SEMENTARA ITU, DI MALAM TAHUN BARU 2027....', BASE_W / 2, 1524);

  // ================= SILUET KOTA MALAM & LEDAKAN SAH / HALAL =================
  ctx.fillStyle = '#0B2240';
  ctx.fillRect(0, 1560, BASE_W, 360);
  const buildings = [
    { x: 0, w: 120, h: 190 },
    { x: 118, w: 110, h: 260 },
    { x: 226, w: 130, h: 170 },
    { x: 354, w: 120, h: 230 },
    { x: 472, w: 140, h: 180 },
    { x: 610, w: 130, h: 255 },
    { x: 738, w: 115, h: 190 },
    { x: 850, w: 120, h: 240 },
    { x: 968, w: 112, h: 200 },
  ];
  buildings.forEach((b, idx) => {
    const by = 1860 - b.h;
    ctx.fillStyle = '#07172E';
    ctx.fillRect(b.x, by, b.w, b.h + 60);
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 4;
    ctx.strokeRect(b.x, by, b.w, b.h + 60);

    // Jendela kuning menyala
    ctx.fillStyle = '#FACC15';
    if (idx % 2 === 1) {
      ctx.fillRect(b.x + 24, by + 28, 18, 22);
      ctx.fillRect(b.x + 54, by + 28, 18, 22);
      ctx.fillRect(b.x + 24, by + 64, 18, 22);
      ctx.fillRect(b.x + 54, by + 64, 18, 22);
    } else {
      ctx.fillRect(b.x + 32, by + 34, 16, 18);
      ctx.fillRect(b.x + 62, by + 34, 16, 18);
    }
  });

  // Ledakan SAH! kiri & HALAL! kanan
  drawComicBurst(ctx, 136, 1742, 114, 12, '#FACC15');
  drawComicBurst(ctx, 136, 1742, 92, 12, '#16A34A');
  ctx.save();
  ctx.translate(136, 1760);
  ctx.rotate(-0.14);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 58, 400);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 9;
  ctx.strokeText('SAH!', 0, 0);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('SAH!', 0, 0);
  ctx.restore();

  drawComicBurst(ctx, 944, 1742, 114, 12, '#FACC15');
  drawComicBurst(ctx, 944, 1742, 92, 12, '#DC2626');
  ctx.save();
  ctx.translate(944, 1760);
  ctx.rotate(0.1);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 54, 400);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 9;
  ctx.strokeText('HALAL!', 0, 0);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('HALAL!', 0, 0);
  ctx.restore();

  // Pill Indikator Varian di Tengah Bawah (IMAM | ISTRI | NIKAH)
  ctx.fillStyle = '#0B0D17';
  roundRectPath(ctx, 368, 1778, 344, 58, 29);
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  ctx.stroke();

  const pills: Array<{ key: HalalVariant; label: string; px: number }> = [
    { key: 'imam', label: 'IMAM', px: 432 },
    { key: 'istri', label: 'ISTRI', px: 540 },
    { key: 'nikah', label: 'NIKAH', px: 648 },
  ];
  for (const pill of pills) {
    const active = halalVariant === pill.key;
    if (active) {
      ctx.fillStyle = '#FACC15';
      roundRectPath(ctx, pill.px - 48, 1786, 96, 42, 21);
      ctx.fill();
    }
    ctx.textAlign = 'center';
    ctx.fillStyle = active ? '#0B0D17' : '#FFFFFF';
    ctx.font = resolveFont('spaceGrotesk', 18, 700);
    ctx.fillText(pill.label, pill.px, 1813);
  }

  // Footer Baris Tunggal Resmi
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(0, 1858, BASE_W, 62);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#E2E8F0';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(
    `GENERUSTASIK • GENERUS LDII • PROFESIONAL RELIGIUS • AMALSHOLIH RIANG GEMBIRA • GENMATEKID • ${OFFICIAL_CREDIT}`,
    BASE_W / 2,
    1894
  );
}
