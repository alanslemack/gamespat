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

  // Latar biru halftone komik superhero
  ctx.fillStyle = '#1D4ED8';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Sunburst kuning di area atas
  ctx.save();
  ctx.translate(BASE_W / 2, 340);
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.fillStyle = i % 2 === 0 ? '#FACC15' : '#2563EB';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-90, -700);
    ctx.lineTo(90, -700);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Panel Merah Halftone Kiri
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(28, 360, 260, 1180);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 8;
  ctx.strokeRect(28, 360, 260, 1180);

  // Panel Hijau/Navy Kanan dengan teks vertikal HALAL!!
  ctx.fillStyle = '#065F46';
  ctx.fillRect(792, 360, 260, 1180);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 8;
  ctx.strokeRect(792, 360, 260, 1180);

  ctx.save();
  ctx.translate(970, 960);
  ctx.rotate(Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 110, 400);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 10;
  ctx.strokeText('HALAL!!', 0, 0);
  ctx.fillStyle = '#FACC15';
  ctx.fillText('HALAL!!', 0, 0);
  ctx.restore();

  // Siluet Kota Malam di Bawah
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 1520, BASE_W, 400);
  const bHeights = [140, 210, 160, 250, 180, 230, 150, 200, 170];
  bHeights.forEach((bh, idx) => {
    const bx = idx * 124;
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(bx, 1560 - bh, 118, bh + 120);
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 5;
    ctx.strokeRect(bx, 1560 - bh, 118, bh + 120);
  });

  // Kotak Narasi Kuning Atas
  ctx.fillStyle = '#FACC15';
  ctx.fillRect(48, 36, BASE_W - 96, 66);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.strokeRect(48, 36, BASE_W - 96, 66);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('comicNeue', 24, 700);
  ctx.fillText(
    'SEMENTARA ITU, DI MALAM TAHUN BARU 2027....',
    BASE_W / 2,
    78
  );

  // Judul Raksasa MISSION 2027 + Subjudul Dinamis
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 124, 400);
  ctx.fillStyle = '#0B0D17';
  ctx.fillText('MISSION 2027', BASE_W / 2 + 8, 232);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 12;
  ctx.strokeText('MISSION 2027', BASE_W / 2, 224);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText('MISSION 2027', BASE_W / 2, 224);
  ctx.restore();

  // Pita Subjudul Dinamis
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, 140, 254, BASE_W - 280, 68, 14);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FACC15';
  ctx.font = resolveFont('bangers', 42, 400);
  ctx.fillText(texts.comicSub, BASE_W / 2, 303);

  // ================= 1 POSE HERO BESAR =================
  const hero = { x: 118, y: 374, w: 844, h: 1090 };
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(hero.x + 14, hero.y + 14, hero.w, hero.h);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(hero.x - 10, hero.y - 10, hero.w + 20, hero.h + 20);
  if (images[0]) {
    drawCoverImage(
      ctx,
      images[0],
      hero.x,
      hero.y,
      hero.w,
      hero.h,
      4,
      slotTransforms?.[0]
    );
  }
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 10;
  ctx.strokeRect(hero.x, hero.y, hero.w, hero.h);

  // Ledakan Komik SAH! & HALAL!
  drawComicBurst(ctx, 152, 420, 108, 12, '#FACC15');
  ctx.save();
  ctx.translate(152, 434);
  ctx.rotate(-0.18);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 54, 400);
  ctx.fillStyle = '#DC2626';
  ctx.fillText('SAH!', 0, 0);
  ctx.restore();

  drawComicBurst(ctx, 924, 1410, 114, 12, '#34D399');
  ctx.save();
  ctx.translate(924, 1424);
  ctx.rotate(0.14);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('bangers', 48, 400);
  ctx.fillStyle = '#0B0D17';
  ctx.fillText('HALAL!', 0, 0);
  ctx.restore();

  // Balon Ucapan BISMILLAH HALAL 2027!
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 170, 1500, 740, 110, 55);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('bangers', 52, 400);
  ctx.fillText('BISMILLAH HALAL 2027!', BASE_W / 2, 1574);

  // Kata kunci wajib & kredit resmi di tepi bawah
  ctx.fillStyle = '#FACC15';
  ctx.font = resolveFont('jetbrains', 18, 700);
  ctx.fillText(
    'GENERUSTASIK • GENMATEKID • PROFESIONAL RELIGIUS',
    BASE_W / 2,
    1736
  );
  ctx.fillStyle = '#FFFFFF';
  ctx.fillText(
    'PUTUNE MBAH MAN • AMALSHOLIH RIANG GEMBIRA',
    BASE_W / 2,
    1772
  );
  ctx.fillStyle = '#94A3B8';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W / 2, 1858);
}
