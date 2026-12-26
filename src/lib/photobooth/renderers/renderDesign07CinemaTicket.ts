import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { loadStitchSet } from '@/lib/photobooth/renderers/stitchAssets';

export async function renderDesign07CinemaTicket(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const svgs = await loadStitchSet('design-07', {
    ticketBg: 'svg-01.svg',
  });

  const maroonBg = '#5E0B0E';
  ctx.fillStyle = maroonBg;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Garis pemotong halus di tengah
  ctx.save();
  ctx.setLineDash([8, 8]);
  ctx.strokeStyle = 'rgba(253, 251, 247, 0.16)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(BASE_W / 2, 0);
  ctx.lineTo(BASE_W / 2, BASE_H);
  ctx.stroke();
  ctx.restore();

  const positions = [30, 570];

  for (const sx of positions) {
    const sy = 40;
    const stripW = 480;
    const stripH = 1840;

    // Gambar tiket SVG asli dari Stitch
    ctx.drawImage(svgs.ticketBg, sx, sy, stripW, stripH);

    // Garis bingkai dalam #6A0E12
    ctx.strokeStyle = '#6A0E12';
    ctx.lineWidth = 3;
    ctx.strokeRect(sx + 22, sy + 22, stripW - 44, stripH - 44);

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

    // Tabel 3 Kolom
    const tblY = sy + 180;
    const tblX = sx + 36;
    const tblW = stripW - 72;
    ctx.strokeStyle = '#6A0E12';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(tblX, tblY);
    ctx.lineTo(tblX + tblW, tblY);
    ctx.moveTo(tblX, tblY + 68);
    ctx.lineTo(tblX + tblW, tblY + 68);
    ctx.moveTo(tblX + 112, tblY);
    ctx.lineTo(tblX + 112, tblY + 68);
    ctx.moveTo(tblX + 226, tblY);
    ctx.lineTo(tblX + 226, tblY + 68);
    ctx.stroke();

    ctx.fillStyle = '#6A0E12';
    ctx.font = resolveFont('cormorant', 16, 600);
    ctx.fillText('Row', tblX + 56, tblY + 24);
    ctx.fillText('Show', tblX + 169, tblY + 24);
    ctx.fillText('Thu, 31 Dec 2026', tblX + 317, tblY + 24);

    ctx.fillStyle = '#2B090A';
    ctx.font = resolveFont('playfair', 28, 700);
    ctx.fillText('29', tblX + 56, tblY + 56);
    ctx.fillText("'27", tblX + 169, tblY + 56);
    ctx.fillText('20.00', tblX + 317, tblY + 56);

    // 4 Slot Foto Landscape Rapat
    const px = sx + 36;
    const pw = stripW - 72;
    const ph = 290;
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

    // Garis + Teks Bawah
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

    // Wordmark Besar Bawah: generustasik.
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
    ctx.fillText(`GENERUS LDII • GENMATEKID • ${OFFICIAL_CREDIT}`, cx, sy + stripH - 46);
  }
}
