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
import {
  HALAL_VARIANT_TEXTS,
  type HalalVariant,
} from '@/lib/photobooth/renderers/renderDesign09ComicHalal';

export async function renderDesign10RaceHalal(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  halalVariant: HalalVariant = 'nikah',
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getExtraArtworkImages();
  const texts = HALAL_VARIANT_TEXTS[halalVariant];
  const halfW = BASE_W / 2;

  // ================= STRIP KIRI: DEEP NAVY #1E254D =================
  ctx.fillStyle = '#1E254D';
  ctx.fillRect(0, 0, halfW, BASE_H);

  // Garis balap diagonal halus
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, 0, halfW, BASE_H);
  ctx.clip();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
  ctx.lineWidth = 28;
  for (let y = -200; y < BASE_H + 400; y += 110) {
    ctx.beginPath();
    ctx.moveTo(-40, y);
    ctx.lineTo(halfW + 40, y - 220);
    ctx.stroke();
  }
  ctx.restore();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('pacifico', 34, 400);
  ctx.fillText('✦ Generustasik ✦', halfW / 2, 76);

  // Foto 1 Kiri: Oval besar + badge 2027! + badge mikir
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

  // Badge merah 2027! miring di kiri atas Foto 1
  ctx.save();
  ctx.translate(88, 184);
  ctx.rotate(-0.24);
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, -48, -22, 96, 44, 10);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bangers', 28, 400);
  ctx.fillText('2027!', 0, 10);
  ctx.restore();

  // Badge close-up mikir di kanan bawah Foto 1
  ctx.drawImage(art.girlHijabThinkingBadge, 356, 434, 136, 136);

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

  // Stiker PROFESIONAL RELIGIUS • 29 KARAKTER di kiri bawah Foto 2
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

  // Foto 3 Kiri: Oval + bendera checkered kecil di atas + balon 2027?
  const sqMini = 14;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < 4; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#0B0D17' : '#FFFFFF';
      ctx.fillRect(242 + c * sqMini, 1030 + r * sqMini, sqMini, sqMini);
    }
  }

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

  // Balon kata 2027? di kanan Foto 3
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

  // Papan Lampu Neon Merah-Putih Teks Dinamis (kiri bawah)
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

  // Karakter Perempuan Berhijab Mikir Besar di Pojok Kanan Bawah Strip Kiri
  ctx.drawImage(art.girlHijabThinking, 294, 1525, 240, 310);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(`GENERUS LDII • GENMATEKID • ${OFFICIAL_CREDIT}`, 24, 1882);

  // ================= STRIP KANAN: TRACK SILVER #F0F2F5 =================
  const ox = halfW;
  ctx.fillStyle = '#F0F2F5';
  ctx.fillRect(ox, 0, halfW, BASE_H);

  // Checkered Flag strip atas & bawah
  const sq = 22;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < Math.ceil(halfW / sq); c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#0B0D17' : '#FFFFFF';
      ctx.fillRect(ox + c * sq, r * sq, sq, sq);
      ctx.fillRect(ox + c * sq, BASE_H - 44 + r * sq, sq, sq);
    }
  }

  // Pita Miring AMALSHOLIH RIANG GEMBIRA:
  ctx.save();
  ctx.translate(ox + halfW / 2, 92);
  ctx.rotate(-0.02);
  ctx.fillStyle = '#1E254D';
  ctx.fillRect(-190, -18, 380, 36);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA:', 0, 6);
  ctx.restore();

  // Judul Balap: RACE TO (merah) / HALAL '27 (navy)
  ctx.textAlign = 'center';
  ctx.fillStyle = '#DC2626';
  ctx.font = resolveFont('outfit', 54, 900);
  ctx.fillText('RACE TO', ox + halfW / 2, 166);
  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('outfit', 62, 900);
  ctx.fillText("HALAL '27", ox + halfW / 2, 224);

  // 3 Foto Rapi Strip Kanan
  const rPhotoYs = [258, 690, 1122];
  const rPhotoW = 414;
  const rPhotoH = 382;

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

  // Karakter Laki-laki Naik Motor Pegang SURAT LAMARAN menumpuk sisi kanan Foto 1
  ctx.drawImage(art.boyMotorLamaran, ox + 245, 446, 282, 242);

  // Tag Vertikal GENERUSTASIK di kiri Foto 2
  ctx.save();
  ctx.translate(ox + 42, 882);
  ctx.rotate(-Math.PI / 2);
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, -110, -18, 220, 36, 10);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 18, 800);
  ctx.fillText('GENERUSTASIK', 0, 6);
  ctx.restore();

  // Tanggal Miring 3112 / 2026 di pojok kanan atas Foto 3
  ctx.save();
  ctx.translate(BASE_W - 76, 1126);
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
  ctx.fillText('✦ Generus LDII ✦', ox + halfW / 2, 1586);

  // Pill Selector Varian (IMAM | ISTRI | NIKAH)
  ctx.fillStyle = '#1E254D';
  roundRectPath(ctx, ox + 98, 1618, 344, 54, 27);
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
      roundRectPath(ctx, pill.px - 46, 1625, 92, 40, 20);
      ctx.fill();
    }
    ctx.fillStyle = active ? '#1E254D' : '#FFFFFF';
    ctx.font = resolveFont('outfit', 17, 800);
    ctx.fillText(pill.label, pill.px, 1651);
  }

  ctx.fillStyle = '#475569';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(`GENMATEKID • ${OFFICIAL_CREDIT}`, ox + halfW / 2, 1720);
}
