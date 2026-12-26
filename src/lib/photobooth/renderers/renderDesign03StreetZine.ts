import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  drawFilmGrain,
  OFFICIAL_CREDIT,
  resolveFont,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { getZineArtworkImages } from '@/lib/photobooth/renderers/zineArtwork';

export async function renderDesign03StreetZine(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getZineArtworkImages();
  const halfW = BASE_W / 2; // 540

  // ================= STRIP KIRI: DAYLIGHT COMIC GRID (x: 0..540) =================
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, halfW, BASE_H);

  // 1. Petak grid penuh (setiap 42px) + pewarnaan petak individual selang-seling
  const cell = 42;
  const coloredCells: Array<{ c: number; r: number; color: string }> = [
    // Zona atas
    { c: 4, r: 0, color: '#2442E6' },
    { c: 5, r: 0, color: '#FF781F' },
    { c: 7, r: 0, color: '#2442E6' },
    { c: 4, r: 1, color: '#FF781F' },
    { c: 6, r: 1, color: '#2442E6' },
    { c: 11, r: 0, color: '#FF781F' },
    { c: 12, r: 1, color: '#2442E6' },
    // Pinggir luar kiri
    { c: 0, r: 5, color: '#2442E6' },
    { c: 0, r: 6, color: '#FF781F' },
    { c: 0, r: 12, color: '#FF781F' },
    { c: 0, r: 19, color: '#2442E6' },
    { c: 0, r: 28, color: '#FF781F' },
    { c: 0, r: 32, color: '#2442E6' },
    // Pinggir luar kanan
    { c: 12, r: 6, color: '#2442E6' },
    { c: 12, r: 8, color: '#FF781F' },
    { c: 12, r: 17, color: '#2442E6' },
    { c: 12, r: 26, color: '#FF781F' },
    { c: 12, r: 30, color: '#2442E6' },
  ];

  for (const item of coloredCells) {
    ctx.fillStyle = item.color;
    ctx.fillRect(item.c * cell, item.r * cell, cell, cell);
  }

  // Garis grid hitam tegas 2.5px
  ctx.strokeStyle = '#0E0E10';
  ctx.lineWidth = 2.5;
  for (let x = 0; x <= halfW; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, BASE_H);
    ctx.stroke();
  }
  for (let y = 0; y <= BASE_H; y += cell) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(halfW, y);
    ctx.stroke();
  }

  // 2. Pojok Kiri Atas: Stiker Awan/Lencana Organik Putih GENERUS / TASIK
  ctx.save();
  ctx.translate(84, 62);
  ctx.rotate(-0.09);
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-78, -28);
  ctx.quadraticCurveTo(-30, -48, 22, -32);
  ctx.quadraticCurveTo(78, -40, 82, -4);
  ctx.quadraticCurveTo(86, 36, 26, 40);
  ctx.quadraticCurveTo(-34, 48, -76, 28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('montserrat', 24, 800);
  ctx.fillText('GENERUS', 2, -4);
  ctx.font = resolveFont('montserrat', 22, 800);
  ctx.fillStyle = '#2442E6';
  ctx.fillText('TASIK', 2, 24);
  ctx.restore();

  // 3. 3 Slot Foto Vertikal (x: 42, w: 456, h: 382 pada y: 148, 605, 1062)
  const photoYs = [148, 605, 1062];
  const photoX = 42;
  const photoW = 456;
  const photoH = 382;

  for (let i = 0; i < 3; i++) {
    const py = photoYs[i];
    const img = images[i % images.length];

    // Bingkai dobel tipis bergaya gambar tangan
    ctx.strokeStyle = '#0E0E10';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(photoX - 6, py - 6, photoW + 12, photoH + 12);

    if (img) {
      drawCoverImage(ctx, img, photoX, py, photoW, photoH, 2, slotTransforms?.[i]);
    }

    ctx.strokeStyle = '#0E0E10';
    ctx.lineWidth = 7;
    ctx.strokeRect(photoX, py, photoW, photoH);
  }

  // Pojok Kanan Atas: topRightComicDoodleSvg menumpuk tepi atas Foto 1
  ctx.drawImage(art.topRightDoodle, 250, 4, 280, 194);

  // 4. Elemen Tumpuk Celah Foto 1 & 2 (y: 490..640)
  ctx.drawImage(art.comicHand, 0, 492, 250, 135);

  // Dua kotak label putih bertumpuk miring
  const drawTiltLabel = (
    text: string,
    cx: number,
    cy: number,
    w: number,
    h: number,
    angleRad: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angleRad);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#0C0C0E';
    ctx.lineWidth = 4.5;
    ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#0C0C0E';
    ctx.font = resolveFont('jetbrains', 15, 700);
    ctx.fillText(text, 0, 6);
    ctx.restore();
  };

  drawTiltLabel('PROFESIONAL RELIGIUS', 385, 560, 266, 36, -0.02);
  drawTiltLabel('AMALSHOLIH RIANG GEMBIRA', 376, 604, 286, 36, 0.026);

  // 5. Elemen Tumpuk Celah Foto 2 & 3 (y: 945..1125)
  // Stempel hitam solid diagonal 31.12.26
  ctx.save();
  ctx.translate(100, 1016);
  ctx.rotate(-0.31); // -18deg
  ctx.fillStyle = '#0C0C0E';
  ctx.fillRect(-112, -46, 224, 92);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 3;
  ctx.strokeRect(-105, -39, 210, 78);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('bebas', 62, 400);
  ctx.fillText('31.12.26', 0, 22);
  ctx.restore();

  // Stiker bulan sabit oranye + burst menumpuk kanan Foto 2 & 3
  ctx.drawImage(art.orangeCrescent, 345, 940, 195, 175);

  // 6. Zona Hero Bawah Strip Kiri (y: 1455..1920)
  // Awan komik bergelombang putih besar menumpuk bawah Foto 3
  ctx.save();
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-10, 1510);
  ctx.quadraticCurveTo(60, 1456, 130, 1492);
  ctx.quadraticCurveTo(210, 1450, 275, 1498);
  ctx.quadraticCurveTo(355, 1485, 355, 1560);
  ctx.lineTo(355, 1924);
  ctx.lineTo(-10, 1924);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tipografi Headline Raksasa (biru #2442E6, outline hitam 5px + hard shadow 4px, rotasi -4deg)
  ctx.save();
  ctx.translate(42, 1568);
  ctx.rotate(-0.07);
  ctx.textAlign = 'left';

  const drawComicWord = (txt: string, x: number, y: number, size: number) => {
    ctx.font = resolveFont('marker', size, 400);
    ctx.fillStyle = '#0C0C0E';
    ctx.fillText(txt, x + 4, y + 4);
    ctx.strokeStyle = '#0C0C0E';
    ctx.lineWidth = 5;
    ctx.lineJoin = 'round';
    ctx.strokeText(txt, x, y);
    ctx.fillStyle = '#2442E6';
    ctx.fillText(txt, x, y);
  };

  drawComicWord("IT'S TIME TO", 0, 0, 34);
  drawComicWord('WAKE UP', 0, 68, 66);
  drawComicWord('AGAIN!', 0, 132, 62);
  ctx.restore();

  // Lencana bulat oranye senyum komik di pojok kiri bawah
  ctx.save();
  ctx.translate(60, 1778);
  ctx.fillStyle = '#FF781F';
  ctx.beginPath();
  ctx.arc(0, 0, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#0C0C0E';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = '#0C0C0E';
  ctx.beginPath();
  ctx.arc(-13, -8, 5, 0, Math.PI * 2);
  ctx.arc(13, -8, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 4, 18, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  ctx.restore();

  // Pojok Kanan Bawah: Remaja Laki-laki Berpeci Oranye (272x345 menempel tepi kanan-bawah)
  ctx.drawImage(art.boyPeci, 268, 1575, 272, 345);

  // Baris kredit mikro rapi di tepi paling bawah kiri
  ctx.textAlign = 'left';
  ctx.fillStyle = '#0C0C0E';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText(
    `PUTUNE MBAH MAN • GENMATEKID • ${OFFICIAL_CREDIT}`,
    16,
    1898
  );

  // ================= STRIP KANAN: DARK CHALK/INK ZINE (offsetX = 540) =================
  const ox = halfW;
  ctx.fillStyle = '#0B0B0D';
  ctx.fillRect(ox, 0, halfW, BASE_H);
  drawFilmGrain(ctx, halfW, BASE_H, 0.1);

  // Garis pemisah tengah
  ctx.fillStyle = '#0B0B0D';
  ctx.fillRect(ox - 4, 0, 8, BASE_H);

  // 1. Zona Atas (Kiri: Teks kuas miring TANPA kotak; Kanan: Stiker organik GENERUS TASIK)
  ctx.save();
  ctx.translate(ox + 28, 50);
  ctx.rotate(-0.14); // -8deg
  ctx.textAlign = 'left';
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('marker', 25, 400);
  ctx.fillText('PUTUNE MBAH MAN,', 0, 0);
  ctx.font = resolveFont('montserrat', 32, 800);
  ctx.fillText('31 DEC 2026', 0, 38);
  // Coretan kuas putih miring di bawah
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, 52);
  ctx.lineTo(278, 52);
  ctx.stroke();
  ctx.restore();

  // Pojok Kanan Atas: Stiker organik putih GENERUS TASIK / GENMATEKID
  ctx.save();
  ctx.translate(ox + 462, 56);
  ctx.rotate(0.08);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.ellipse(0, 0, 74, 54, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0B0D';
  ctx.font = resolveFont('montserrat', 19, 800);
  ctx.fillText('GENERUS', 0, -10);
  ctx.fillText('TASIK', 0, 12);
  ctx.fillStyle = '#2442E6';
  ctx.font = resolveFont('jetbrains', 11, 700);
  ctx.fillText('GENMATEKID', 0, 30);
  ctx.restore();

  // 2. Teks Vertikal Margin Foto 1
  ctx.save();
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.translate(ox + 22, 465);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('PROFESIONAL RELIGIUS', 0, 0);
  ctx.restore();

  ctx.save();
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.translate(ox + 518, 210);
  ctx.rotate(Math.PI / 2);
  ctx.fillText('AMALSHOLIH RIANG GEMBIRA', 0, 0);
  ctx.restore();

  // 3. 3 Slot Foto Vertikal sejajar strip kiri
  for (let i = 0; i < 3; i++) {
    const px = ox + photoX;
    const py = photoYs[i];
    const img = images[i % images.length];

    if (img) {
      drawCoverImage(ctx, img, px, py, photoW, photoH, 2, slotTransforms?.[i]);
    }

    ctx.strokeStyle = 'rgba(248, 248, 245, 0.25)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, photoW, photoH);
  }

  // 4. Elemen Tumpuk Raksasa Celah Foto 1 & 2: darkRocketCompassSvg
  ctx.drawImage(art.darkRocketCompass, ox + 45, 468, 370, 205);

  // 5. Elemen Tumpuk Raksasa Celah Foto 2 & 3: Varsity 2027 (138px) + darkMoonLanternBadgeSvg
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = resolveFont('bebas', 138, 400);
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 10;
  ctx.lineJoin = 'round';
  ctx.strokeText('2027', ox + 22, 1086);
  ctx.fillStyle = '#0B0B0D';
  ctx.fillText('2027', ox + 22, 1086);
  ctx.strokeStyle = '#F8F8F5';
  ctx.lineWidth = 2.5;
  ctx.strokeText('2027', ox + 22, 1086);
  ctx.restore();

  ctx.drawImage(art.darkMoonLantern, ox + 328, 925, 205, 205);

  // 6. Zona Hero Bawah Strip Kanan
  // Garis ledakan zigzag/petir komik putih dinamis di kanan bawah
  ctx.save();
  ctx.strokeStyle = 'rgba(248, 248, 245, 0.55)';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(ox + 235, 1525);
  ctx.lineTo(ox + 280, 1505);
  ctx.lineTo(ox + 518, 1535);
  ctx.lineTo(ox + 500, 1575);
  ctx.lineTo(ox + 530, 1615);
  ctx.moveTo(ox + 250, 1850);
  ctx.lineTo(ox + 518, 1835);
  ctx.stroke();
  ctx.restore();

  // Sketsa Remaja Perempuan Berhijab + Megafon (300x420 menempel tepi kiri-bawah)
  ctx.drawImage(art.girlMegaphone, ox - 6, 1500, 300, 420);

  // Tipografi Kuas Putih Murni (rotasi -8deg)
  ctx.save();
  ctx.translate(ox + 522, 1610);
  ctx.rotate(-0.14);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8F8F5';
  ctx.font = resolveFont('marker', 32, 400);
  ctx.fillText("IT'S TIME TO", 0, 0);
  ctx.font = resolveFont('marker', 64, 400);
  ctx.fillText('WAKE UP', 0, 68);
  ctx.font = resolveFont('marker', 60, 400);
  ctx.fillText('AGAIN!!', 0, 134);
  ctx.restore();

  // Garis kredit paling bawah kanan
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(248, 248, 245, 0.75)';
  ctx.font = resolveFont('jetbrains', 12, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W - 15, 1900);
}
