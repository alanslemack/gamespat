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
  const r = 24;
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
  for (let py = y + 48; py < y + h - 40; py += 36) {
    ctx.beginPath();
    ctx.arc(x, py, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + w, py, 9, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tepi lekukan scalloped perforation atas & bawah
  for (let px = x + 46; px < x + w - 40; px += 34) {
    ctx.beginPath();
    ctx.arc(px, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(px, y + h, 8, 0, Math.PI * 2);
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
    drawScallopedTicket(ctx, sx, sy, stripW, stripH, '#FAF6EE', maroonBg);

    const cx = sx + stripW / 2;

    // 3 Bintang Marun
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('montserrat', 18, 800);
    ctx.fillText('★   ★   ★', cx, sy + 64);

    // Judul Serif Miring 2 Baris: Pengajian Akhir / Tahun 2026
    ctx.fillStyle = '#4A080B';
    ctx.font = resolveFont('playfair', 42, 'italic 700');
    ctx.fillText('Pengajian Akhir', cx, sy + 114);
    ctx.fillText('Tahun 2026', cx, sy + 158);

    // Tabel 3 Kolom (Row / 29 | Show / '27 | Thu, 31 Dec 2026 / 20.00)
    const tblY = sy + 180;
    const tblX = sx + 38;
    const tblW = stripW - 76;
    ctx.strokeStyle = '#6A0E12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tblX, tblY);
    ctx.lineTo(tblX + tblW, tblY);
    ctx.moveTo(tblX, tblY + 68);
    ctx.lineTo(tblX + tblW, tblY + 68);
    ctx.moveTo(tblX + 112, tblY);
    ctx.lineTo(tblX + 112, tblY + 68);
    ctx.moveTo(tblX + 228, tblY);
    ctx.lineTo(tblX + 228, tblY + 68);
    ctx.stroke();

    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('cormorant', 16, 600);
    ctx.fillText('Row', tblX + 56, tblY + 24);
    ctx.fillText('Show', tblX + 170, tblY + 24);
    ctx.fillText('Thu, 31 Dec 2026', tblX + 319, tblY + 24);

    ctx.fillStyle = '#2B090A';
    ctx.font = resolveFont('playfair', 28, 700);
    ctx.fillText('29', tblX + 56, tblY + 56);
    ctx.fillText("'27", tblX + 170, tblY + 56);
    ctx.fillText('20.00', tblX + 319, tblY + 56);

    // 4 Slot Foto Landscape Rapat
    const px = sx + 38;
    const pw = stripW - 76;
    const ph = 292;
    const gap = 14;
    const startY = tblY + 86;

    for (let i = 0; i < 4; i++) {
      const py = startY + i * (ph + gap);
      const img = images[i % images.length];
      if (img) {
        drawCoverImage(ctx, img, px, py, pw, ph, 2, slotTransforms?.[i]);
      }
      ctx.strokeStyle = '#6A0E12';
      ctx.lineWidth = 2;
      ctx.strokeRect(px, py, pw, ph);
    }

    // Garis + Teks Bawah: AMALSHOLIH RIANG GEMBIRA ★ PROFESIONAL RELIGIUS
    const ribbonY = startY + 4 * (ph + gap) + 12;
    ctx.strokeStyle = '#6A0E12';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, ribbonY);
    ctx.lineTo(px + pw, ribbonY);
    ctx.moveTo(px, ribbonY + 38);
    ctx.lineTo(px + pw, ribbonY + 38);
    ctx.stroke();

    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('oswald', 15, 600);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA  ★  PROFESIONAL RELIGIUS', cx, ribbonY + 25);

    // Wordmark Besar Bawah: generustasik. (2 warna: generus maroon gelap + tasik. merah crimson)
    ctx.font = resolveFont('playfair', 58, 'italic 700');
    const w1 = ctx.measureText('generus').width;
    const w2 = ctx.measureText('tasik.').width;
    const startTextX = cx - (w1 + w2) / 2;
    ctx.textAlign = 'left';
    ctx.fillStyle = '#2B090A';
    ctx.fillText('generus', startTextX, ribbonY + 114);
    ctx.fillStyle = '#B91C1C';
    ctx.fillText('tasik.', startTextX + w1, ribbonY + 114);

    // Baris Mikro Bawah
    ctx.textAlign = 'center';
    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('jetbrains', 10, 700);
    ctx.fillText(`GENERUS LDII • GENMATEKID • ${OFFICIAL_CREDIT}`, cx, sy + stripH - 48);
  }
}
