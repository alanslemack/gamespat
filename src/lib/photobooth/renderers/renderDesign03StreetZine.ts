import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { getZineArtworkImages } from '@/lib/photobooth/renderers/zineArtwork';

export async function renderDesign03StreetZine(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[]
): Promise<void> {
  const artwork = await getZineArtworkImages();

  // ================= STRIP KIRI: DAYLIGHT COMIC GRID =================
  const halfW = BASE_W / 2;
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, halfW, BASE_H);

  // Grid kertas komik tipis
  ctx.strokeStyle = 'rgba(36, 66, 230, 0.14)';
  ctx.lineWidth = 2;
  for (let x = 0; x < halfW; x += 36) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, BASE_H);
    ctx.stroke();
  }
  for (let y = 0; y < BASE_H; y += 36) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(halfW, y);
    ctx.stroke();
  }

  // Blok header Royal Electric Blue
  ctx.fillStyle = '#2442E6';
  ctx.fillRect(28, 30, halfW - 56, 128);
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 30, halfW - 56, 128);

  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 28, 800);
  ctx.fillText('GENERUSTASIK', 48, 82);
  ctx.fillStyle = '#FF781F';
  ctx.font = resolveFont('jetbrains', 18, 700);
  ctx.fillText('GENMATEKID • PROFESIONAL RELIGIUS', 48, 118);

  // Stamp miring 31.12.26
  ctx.save();
  ctx.translate(410, 178);
  ctx.rotate(-0.14);
  ctx.fillStyle = '#FF781F';
  ctx.fillRect(-68, -22, 136, 44);
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 5;
  ctx.strokeRect(-68, -22, 136, 44);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('jetbrains', 20, 700);
  ctx.fillText('31.12.26', 0, 8);
  ctx.restore();

  // 3 Foto Strip Kiri dengan outline tinta hitam 6px
  const leftPhotoX = 40;
  const leftPhotoW = halfW - 80;
  const leftPhotoH = 400;
  const leftPhotoGap = 44;
  const leftStartY = 200;

  for (let i = 0; i < 3; i++) {
    const py = leftStartY + i * (leftPhotoH + leftPhotoGap);
    const img = images[i % images.length];

    // Hard offset shadow komik
    ctx.fillStyle = i === 1 ? '#FF781F' : '#2442E6';
    ctx.fillRect(leftPhotoX + 10, py + 10, leftPhotoW, leftPhotoH);

    if (img) {
      drawCoverImage(ctx, img, leftPhotoX, py, leftPhotoW, leftPhotoH, 0);
    }

    ctx.strokeStyle = '#0C0C0E';
    ctx.lineWidth = 6;
    ctx.strokeRect(leftPhotoX, py, leftPhotoW, leftPhotoH);
  }

  // Pita label AMALSHOLIH RIANG GEMBIRA di antara foto 1 & 2
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(46, leftStartY + leftPhotoH + 6, 360, 32);
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 4;
  ctx.strokeRect(46, leftStartY + leftPhotoH + 6, 360, 32);
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('★ AMALSHOLIH RIANG GEMBIRA', 58, leftStartY + leftPhotoH + 28);

  // Balon Headline: IT'S TIME TO WAKE UP AGAIN!
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 28, 1525, 310, 146, 20);
  ctx.fill();
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 6;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('marker', 30, 400);
  ctx.fillText("IT'S TIME TO", 48, 1580);
  ctx.fillStyle = '#2442E6';
  ctx.fillText('WAKE UP AGAIN!', 48, 1624);

  // Label PUTUNE MBAH MAN + Kredit Strip Kiri
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.fillText('PUTUNE MBAH MAN', 32, 1730);
  ctx.fillStyle = '#2442E6';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(OFFICIAL_CREDIT, 32, 1882);

  // Karakter Laki-laki Berpeci Oranye (~240x290) menempel pojok kanan bawah strip kiri & overlap Foto 3
  ctx.drawImage(artwork.boyPeci, halfW - 246, BASE_H - 294, 240, 290);

  // ================= STRIP KANAN: DARK CHALK / INK =================
  ctx.fillStyle = '#0C0C0E';
  ctx.fillRect(halfW, 0, halfW, BASE_H);

  // Garis pemisah tengah
  ctx.fillStyle = '#0C0C0E';
  ctx.fillRect(halfW - 4, 0, 8, BASE_H);

  // Pita atas: PUTUNE MBAH MAN • 31 DEC 2026
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 4;
  ctx.strokeRect(halfW + 32, 34, halfW - 64, 54);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('jetbrains', 18, 700);
  ctx.fillText('PUTUNE MBAH MAN • 31 DEC 2026', halfW + halfW / 2, 68);

  // Teks vertikal samping kanan
  ctx.save();
  ctx.fillStyle = '#FF781F';
  ctx.font = resolveFont('jetbrains', 14, 700);
  ctx.translate(BASE_W - 18, 920);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('GENERUSTASIK • GENMATEKID • PROFESIONAL RELIGIUS', 0, 0);
  ctx.restore();

  // 3 Foto Strip Kanan
  const rightPhotoX = halfW + 36;
  const rightPhotoW = halfW - 86;
  const rightPhotoH = 380;
  const rightGap = 86;
  const rightStartY = 124;

  for (let i = 0; i < 3; i++) {
    const py = rightStartY + i * (rightPhotoH + rightGap);
    const img = images[i % images.length];
    if (img) {
      drawCoverImage(ctx, img, rightPhotoX, py, rightPhotoW, rightPhotoH, 0);
    }
    ctx.strokeStyle = '#F8F8F5';
    ctx.lineWidth = 5;
    ctx.strokeRect(rightPhotoX, py, rightPhotoW, rightPhotoH);
  }

  // Doodle Roket & Kompas menumpuk celah Foto 1-2 kanan
  ctx.drawImage(
    artwork.rocketCompass,
    halfW + 250,
    rightStartY + rightPhotoH - 36,
    220,
    150
  );

  // Angka Varsity Outline 2027 + Bulan Sabit & Lentera di celah Foto 2-3 kanan
  ctx.textAlign = 'left';
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 3;
  ctx.font = resolveFont('bebas', 82, 400);
  ctx.strokeText('2027', halfW + 46, rightStartY + 2 * rightPhotoH + rightGap + 68);

  ctx.drawImage(
    artwork.crescentLantern,
    halfW + 235,
    rightStartY + 2 * rightPhotoH + rightGap - 22,
    210,
    124
  );

  // Sketsa Remaja Perempuan Berhijab + Megafon (~280x340) menempel pojok kiri bawah strip kanan
  ctx.drawImage(artwork.girlMegaphone, halfW + 6, BASE_H - 344, 280, 340);

  // Headline Kapur di Kanan Bawah
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('marker', 28, 400);
  ctx.fillText("IT'S TIME TO", BASE_W - 28, 1590);
  ctx.fillStyle = '#FF781F';
  ctx.fillText('WAKE UP', BASE_W - 28, 1632);
  ctx.fillStyle = '#F8F8F5';
  ctx.fillText('AGAIN!!', BASE_W - 28, 1674);

  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA', BASE_W - 28, 1740);
  ctx.fillStyle = '#94A3B8';
  ctx.fillText(OFFICIAL_CREDIT, BASE_W - 28, 1882);
}
