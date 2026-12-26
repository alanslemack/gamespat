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

export async function renderDesign09ComicHalal(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  halalVariant: HalalVariant = 'nikah',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const svgs = await loadStitchSet('design-09', {
    missionTitle: 'svg-01.svg',
    leftComicFx: 'svg-02.svg',
    rightHalal: 'svg-03.svg',
    skyline: 'svg-04.svg',
    burstLeft: 'svg-05.svg',
    burstRight: 'svg-06.svg',
  });

  const texts = HALAL_VARIANT_TEXTS[halalVariant];

  // ================= TOP PANELS =================
  ctx.fillStyle = '#1D74D8';
  ctx.fillRect(0, 0, 588, 344);
  drawHalftoneGrid(ctx, 0, 0, 588, 344, 'rgba(11, 13, 23, 0.16)');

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
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(0, 344, 540, 1216);
  drawHalftoneGrid(ctx, 0, 344, 540, 1216, 'rgba(11, 13, 23, 0.18)');

  ctx.fillStyle = '#15803D';
  ctx.fillRect(540, 344, 540, 1216);
  drawHalftoneGrid(ctx, 540, 344, 540, 1216, 'rgba(11, 13, 23, 0.18)');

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

  // Aset SVG Kiri (awan & kotak) + Kanan (HALAL!! vertikal) asli Stitch
  ctx.drawImage(svgs.leftComicFx, 0, 520, 175, 760);
  ctx.drawImage(svgs.rightHalal, 946, 540, 130, 820);

  // ================= TOP LEFT: MISSION 2027 SVG + BANNER DINAMIS =================
  ctx.drawImage(svgs.missionTitle, 14, 18, 560, 225);

  ctx.save();
  ctx.translate(292, 266);
  ctx.rotate(-0.05);
  ctx.fillStyle = '#0B0D17';
  ctx.fillRect(-220, -24, 444, 56);
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-226, -30, 444, 56);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.strokeRect(-226, -30, 444, 56);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FACC15';
  ctx.font = resolveFont('bangers', 32, 400);
  ctx.fillText(texts.comicSub, -4, 9);
  ctx.restore();

  // ================= TOP RIGHT SPEECH BUBBLE =================
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 646, 76, 376, 162, 34);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.stroke();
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

  // ================= SILUET KOTA & LEDAKAN SVG ASLI STITCH =================
  ctx.fillStyle = '#0B2240';
  ctx.fillRect(0, 1560, BASE_W, 360);
  ctx.drawImage(svgs.skyline, 0, 1560, 1080, 330);
  ctx.drawImage(svgs.burstLeft, 12, 1624, 270, 215);
  ctx.drawImage(svgs.burstRight, 774, 1620, 300, 225);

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
