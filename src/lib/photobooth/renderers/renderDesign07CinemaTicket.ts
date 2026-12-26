import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';

function drawScallopedTicket(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  bgColor: string,
  outerColor: string
) {
  ctx.save();
  ctx.fillStyle = bgColor;
  ctx.fillRect(x, y, w, h);

  // 4 sudut sobekan melengkung (concave notches)
  ctx.fillStyle = outerColor;
  const r = 26;
  for (const [cx, cy] of [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tepi lekukan scalloped perforation kiri & kanan
  for (let py = y + 48; py < y + h - 48; py += 36) {
    ctx.beginPath();
    ctx.arc(x, py, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Garis bingkai dalam #6A0E12
  ctx.strokeStyle = '#6A0E12';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 22, y + 22, w - 44, h - 44);
  ctx.restore();
}

export async function renderDesign07CinemaTicket(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const maroonBg = '#5E0B0E';
  ctx.fillStyle = maroonBg;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const stripW = 486;
  const stripH = BASE_H - 72;
  const positions = [38, 556];

  for (const sx of positions) {
    const sy = 36;
    drawScallopedTicket(ctx, sx, sy, stripW, stripH, '#FDFBF7', maroonBg);

    const cx = sx + stripW / 2;

    // 3 Bintang Marun
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('montserrat', 20, 800);
    ctx.fillText('★   ★   ★', cx, sy + 64);

    // Judul Serif Miring 2 Baris: Pengajian Akhir / Tahun 2026
    ctx.fillStyle = '#5E0B0E';
    ctx.font = resolveFont('cormorant', 44, 'italic 700');
    ctx.fillText('Pengajian Akhir', cx, sy + 116);
    ctx.fillText('Tahun 2026', cx, sy + 160);

    // Tabel 3 Kolom
    const tblY = sy + 184;
    const tblX = sx + 38;
    const tblW = stripW - 76;
    ctx.strokeStyle = '#6A0E12';
    ctx.lineWidth = 2;
    ctx.strokeRect(tblX, tblY, tblW, 66);
    ctx.beginPath();
    ctx.moveTo(tblX + 118, tblY);
    ctx.lineTo(tblX + 118, tblY + 66);
    ctx.moveTo(tblX + 240, tblY);
    ctx.lineTo(tblX + 240, tblY + 66);
    ctx.stroke();

    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('jetbrains', 13, 700);
    ctx.fillText('Row: 29', tblX + 59, tblY + 40);
    ctx.fillText("Show: '27", tblX + 179, tblY + 40);
    ctx.font = resolveFont('jetbrains', 11, 700);
    ctx.fillText('Thu, 31 Dec 2026', tblX + 324, tblY + 29);
    ctx.fillText('20.00 WIB', tblX + 324, tblY + 49);

    // 4 Slot Foto Landscape Rapat
    const px = sx + 38;
    const pw = stripW - 76;
    const ph = 296;
    const gap = 14;
    const startY = tblY + 86;

    for (let i = 0; i < 4; i++) {
      const py = startY + i * (ph + gap);
      const img = images[i % images.length];
      if (img) {
        drawCoverImage(ctx, img, px, py, pw, ph, 4, slotTransforms?.[i]);
      }
      ctx.strokeStyle = '#6A0E12';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(px, py, pw, ph);
    }

    // Pita Bawah: AMALSHOLIH RIANG GEMBIRA ★ PROFESIONAL RELIGIUS
    const ribbonY = startY + 4 * (ph + gap) + 8;
    ctx.fillStyle = '#6A0E12';
    ctx.fillRect(px, ribbonY, pw, 34);
    ctx.fillStyle = '#FDFBF7';
    ctx.font = resolveFont('jetbrains', 11, 700);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA ★ PROFESIONAL RELIGIUS', cx, ribbonY + 22);

    // Wordmark Besar Bawah: generustasik.
    ctx.fillStyle = '#5E0B0E';
    ctx.textAlign = 'center';
    ctx.font = resolveFont('cormorant', 56, 'italic 700');
    ctx.fillText('generustasik.', cx, ribbonY + 102);

    // Baris Mikro Bawah (tanpa putune Mbah man sesuai spec)
    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('jetbrains', 10, 700);
    ctx.fillText(`GENERUS LDII • GENMATEKID • ${OFFICIAL_CREDIT}`, cx, sy + stripH - 36);
  }
}
