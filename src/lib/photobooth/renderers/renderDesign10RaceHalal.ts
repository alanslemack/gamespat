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

  ctx.textAlign = 'center';
  ctx.fillStyle = '#FACC15';
  ctx.font = resolveFont('pacifico', 36, 400);
  ctx.fillText('✦ Generustasik ✦', halfW / 2, 84);

  // 3 Foto Strip Kiri (oval besar + kotak bulat + oval miring)
  // Foto 1: Oval besar
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(246, 330, 196, 186, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#DC2626';
  ctx.stroke();
  ctx.clip();
  if (images[0]) {
    drawCoverImage(ctx, images[0], 50, 144, 392, 372, 0, slotTransforms?.[0]);
  }
  ctx.restore();

  // Foto 2: Kotak bulat
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 44, 566, 386, 354, 28);
  ctx.fill();
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = 7;
  ctx.stroke();
  if (images[1 % images.length]) {
    drawCoverImage(
      ctx,
      images[1 % images.length],
      52,
      574,
      370,
      338,
      22,
      slotTransforms?.[1]
    );
  }

  // Badge close-up mikir di tengah kanan
  ctx.drawImage(art.girlHijabThinkingBadge, 394, 520, 134, 134);

  // Papan Lampu Neon Merah-Putih Teks Dinamis
  ctx.fillStyle = '#DC2626';
  roundRectPath(ctx, 36, 956, 468, 72, 16);
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bangers', 36, 400);
  ctx.fillText(texts.neonText, halfW / 2, 1005);

  // Foto 3: Oval miring
  ctx.save();
  ctx.translate(226, 1265);
  ctx.rotate(-0.06);
  ctx.beginPath();
  ctx.ellipse(0, 0, 184, 174, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#38BDF8';
  ctx.stroke();
  ctx.clip();
  if (images[2 % images.length]) {
    drawCoverImage(
      ctx,
      images[2 % images.length],
      -184,
      -174,
      368,
      348,
      0,
      slotTransforms?.[2]
    );
  }
  ctx.restore();

  // Lencana PROFESIONAL RELIGIUS
  ctx.fillStyle = '#FACC15';
  roundRectPath(ctx, 34, 1495, 290, 48, 12);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('PROFESIONAL RELIGIUS', 179, 1525);

  // Karakter Perempuan Berhijab Mikir Besar di Pojok Kanan Bawah Strip Kiri
  ctx.drawImage(art.girlHijabThinking, 296, 1565, 240, 280);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#CBD5E1';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText('PUTUNE MBAH MAN • GENMATEKID', 34, 1810);
  ctx.fillText(OFFICIAL_CREDIT, 34, 1878);

  // ================= STRIP KANAN: TRACK SILVER #F0F2F5 =================
  const ox = halfW;
  ctx.fillStyle = '#F0F2F5';
  ctx.fillRect(ox, 0, halfW, BASE_H);

  // Checkered Flag strip atas
  const sq = 22;
  for (let r = 0; r < 2; r++) {
    for (let c = 0; c < Math.ceil(halfW / sq); c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? '#0B0D17' : '#FFFFFF';
      ctx.fillRect(ox + c * sq, r * sq, sq, sq);
    }
  }

  // Pita AMALSHOLIH RIANG GEMBIRA: + Judul Balap RACE TO HALAL '27
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(ox + 28, 66, halfW - 56, 36);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA:', ox + halfW / 2, 90);

  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('bangers', 58, 400);
  ctx.fillText("RACE TO HALAL '27", ox + halfW / 2, 162);

  // 3 Foto Rapi Strip Kanan
  const rPhotoYs = [196, 650, 1104];
  const rPhotoW = 416;
  const rPhotoH = 386;

  for (let i = 0; i < 3; i++) {
    const px = ox + 46;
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
  ctx.drawImage(art.boyMotorLamaran, ox + 245, 390, 280, 240);

  // Tag Vertikal GENERUSTASIK
  ctx.save();
  ctx.fillStyle = '#DC2626';
  ctx.font = resolveFont('montserrat', 20, 800);
  ctx.translate(BASE_W - 22, 1180);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('GENERUSTASIK', 0, 0);
  ctx.restore();

  // Tanggal Miring 3112 / 2026 + Generus LDII + Kredit Resmi
  ctx.save();
  ctx.translate(ox + 150, 1620);
  ctx.rotate(-0.08);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('bangers', 64, 400);
  ctx.fillText('3112 / 2026', 0, 0);
  ctx.restore();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#1E254D';
  ctx.font = resolveFont('montserrat', 24, 800);
  ctx.fillText('Generus LDII', BASE_W - 36, 1630);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#475569';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(OFFICIAL_CREDIT, ox + halfW / 2, 1878);
}
