import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import {
  HALAL_VARIANT_TEXTS,
  type HalalVariant,
} from '@/lib/photobooth/renderers/renderDesign09ComicHalal';
import { loadStitchSet } from '@/lib/photobooth/renderers/stitchAssets';

export async function renderDesign10RaceHalal(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  halalVariant: HalalVariant = 'nikah',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const svgs = await loadStitchSet('design-10', {
    bolt2027: 'svg-01.svg',
    chibiBadgeRound: 'svg-02.svg',
    boltRight: 'svg-03.svg',
    miniFlag: 'svg-04.svg',
    thinkingGirl: 'svg-05.svg',
    navySplashBg: 'svg-06.svg',
    checkeredTopArc: 'svg-07.svg',
    racingTitle: 'svg-08.svg',
    motorbike: 'svg-09.svg',
    sketchStar: 'svg-10.svg',
    helmetStar: 'svg-11.svg',
  });

  const texts = HALAL_VARIANT_TEXTS[halalVariant];
  const halfW = BASE_W / 2;

  // ================= STRIP KIRI: DEEP NAVY + SPLASH SVG =================
  ctx.fillStyle = '#1E254D';
  ctx.fillRect(0, 0, halfW, BASE_H);
  ctx.drawImage(svgs.navySplashBg, 0, 0, halfW, BASE_H);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('pacifico', 34, 400);
  ctx.fillText('✦ Generustasik ✦', halfW / 2, 76);

  // Foto 1 Kiri: Oval besar
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(254, 326, 198, 192, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.clip();
  if (images[0]) {
    drawCoverImage(ctx, images[0], 56, 134, 396, 384, 0, slotTransforms?.[0]);
  }
  ctx.restore();

  // Stiker SVG Asli Stitch: Petir 2027! + Badge Chibi Bulat
  ctx.drawImage(svgs.bolt2027, 26, 126, 124, 146);
  ctx.drawImage(svgs.chibiBadgeRound, 344, 424, 165, 165);

  // Foto 2 Kiri: Kotak bulat sedikit miring
  ctx.save();
  ctx.translate(248, 756);
  ctx.rotate(-0.025);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, -198, -178, 396, 356, 26);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 8;
  ctx.stroke();
  if (images[1 % images.length]) {
    drawCoverImage(
      ctx,
      images[1 % images.length],
      -190,
      -170,
      380,
      340,
      20,
      slotTransforms?.[1]
    );
  }
  ctx.restore();

  // Stiker PROFESIONAL RELIGIUS • 29 KARAKTER + Petir kanan
  ctx.save();
  ctx.translate(108, 932);
  ctx.rotate(-0.1);
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, -96, -34, 192, 68, 10);
  ctx.fill();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#DC2626';
  ctx.font = resolveFont('outfit', 15, 800);
  ctx.fillText('PROFESIONAL', 0, -8);
  ctx.fillText('RELIGIUS', 0, 10);
  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText('• 29 KARAKTER •', 0, 26);
  ctx.restore();

  ctx.drawImage(svgs.boltRight, 434, 910, 82, 110);

  // Bendera Finish Mini SVG + Foto 3 Oval
  ctx.drawImage(svgs.miniFlag, 215, 1018, 110, 62);

  ctx.save();
  ctx.beginPath();
  ctx.ellipse(248, 1255, 194, 168, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 9;
  ctx.strokeStyle = '#FFFFFF';
  ctx.stroke();
  ctx.clip();
  if (images[2 % images.length]) {
    drawCoverImage(
      ctx,
      images[2 % images.length],
      54,
      1087,
      388,
      336,
      0,
      slotTransforms?.[2]
    );
  }
  ctx.restore();

  // Balon kata 2027?
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 338, 1280, 124, 50, 25);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#DC2626';
  ctx.font = resolveFont('outfit', 22, 900);
  ctx.fillText('💍 2027?', 400, 1313);

  // Papan Lampu Neon Merah-Putih Teks Dinamis
  ctx.save();
  ctx.translate(182, 1648);
  ctx.rotate(-0.08);
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, -162, -48, 324, 96, 16);
  ctx.fill();
  ctx.setLineDash([8, 6]);
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 4;
  roundRectPath(ctx, -152, -38, 304, 76, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bangers', 34, 400);
  ctx.fillText(texts.neonText, 0, 12);
  ctx.restore();

  // Karakter Perempuan Berhijab Mikir SVG Asli Stitch
  ctx.drawImage(svgs.thinkingGirl, 310, 1350, 220, 550);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(`GENERUS LDII • GENMATEKID • ${OFFICIAL_CREDIT}`, 24, 1882);

  // ================= STRIP KANAN: TRACK SILVER #F0F2F5 =================
  const ox = halfW;
  ctx.fillStyle = '#F0F2F5';
  ctx.fillRect(ox, 0, halfW, BASE_H);

  // Checkered Arc SVG Asli Stitch di atas + checkered strip bawah
  ctx.drawImage(svgs.checkeredTopArc, ox, 0, halfW, 120);
  const sq = 22;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < Math.ceil(halfW / sq); c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#0B0D17' : '#FFFFFF';
      ctx.fillRect(ox + c * sq, BASE_H - 44 + r * sq, sq, sq);
    }
  }

  // Pita Miring AMALSHOLIH RIANG GEMBIRA: + Judul Racing SVG Asli Stitch
  ctx.save();
  ctx.translate(ox + halfW / 2, 118);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#1E254D';
  ctx.fillRect(-190, -18, 380, 36);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA:', 0, 6);
  ctx.restore();

  ctx.drawImage(svgs.racingTitle, ox + 28, 128, 484, 210);

  // 3 Foto Rapi Strip Kanan
  const rPhotoYs = [332, 742, 1152];
  const rPhotoW = 414;
  const rPhotoH = 368;

  for (let i = 0; i < 3; i++) {
    const px = ox + 48;
    const py = rPhotoYs[i];
    const img = images[i % images.length];

    ctx.fillStyle = '#1E254D';
    roundRectPath(ctx, px - 6, py - 6, rPhotoW + 12, rPhotoH + 12, 20);
    ctx.fill();
    if (img) {
      drawCoverImage(ctx, img, px, py, rPhotoW, rPhotoH, 14, slotTransforms?.[i]);
    }
  }

  // Karakter Motorbike + SURAT LAMARAN SVG Asli Stitch
  ctx.drawImage(svgs.motorbike, ox + 308, 384, 222, 395);

  // Tag Vertikal GENERUSTASIK
  ctx.save();
  ctx.translate(ox + 42, 926);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, -110, -18, 220, 36, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 18, 800);
  ctx.fillText('GENERUSTASIK', 0, 6);
  ctx.restore();

  // Bintang Sketsa & Helm Star SVG Asli Stitch
  ctx.drawImage(svgs.sketchStar, ox + 452, 1054, 68, 68);
  ctx.drawImage(svgs.helmetStar, ox + 20, 1468, 72, 72);

  // Tanggal Miring 3112 / 2026
  ctx.save();
  ctx.translate(BASE_W - 76, 1166);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, -56, -26, 112, 52, 10);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 18, 700);
  ctx.fillText('3112', 0, -2);
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('2026', 0, 17);
  ctx.restore();

  // Bottom Right: ✦ Generus LDII ✦ + Pill Varian + Kredit
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('pacifico', 30, 400);
  ctx.fillText('✦ Generus LDII ✦', ox + halfW / 2, 1598);

  ctx.fillStyle = '#1E254D';
  roundRectPath(ctx, ox + 98, 1630, 344, 54, 27);
  ctx.fill();
  const pills: Array<{ key: HalalVariant; label: string; px: number }> = [
    { key: 'imam', label: 'IMAM', px: ox + 162 },
    { key: 'istri', label: 'ISTRI', px: ox + 270 },
    { key: 'nikah', label: 'NIKAH', px: ox + 378 },
  ];
  for (const pill of pills) {
    const active = halalVariant === pill.key;
    if (active) {
      ctx.fillStyle = '#FACC15';
      roundRectPath(ctx, pill.px - 46, 1637, 92, 40, 20);
      ctx.fill();
    }
    ctx.fillStyle = active ? '#1E254D' : '#FFFFFF';
    ctx.font = resolveFont('outfit', 17, 800);
    ctx.fillText(pill.label, pill.px, 1663);
  }

  ctx.fillStyle = '#475569';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(`GENMATEKID • ${OFFICIAL_CREDIT}`, ox + halfW / 2, 1732);
}
