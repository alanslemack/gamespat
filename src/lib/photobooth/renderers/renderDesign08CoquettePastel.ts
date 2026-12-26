import {
  BASE_H,
  BASE_W,
  drawCoverImage,
  OFFICIAL_CREDIT,
  resolveFont,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import { getExtraArtworkImages } from '@/lib/photobooth/renderers/extraArtwork';

function drawScallopedPhotoFrame(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | undefined,
  x: number,
  y: number,
  w: number,
  h: number,
  frameColor: string,
  transform?: SlotPhotoTransform
) {
  ctx.save();
  ctx.fillStyle = frameColor;

  // Gambar bingkai bergelombang tebal (scalloped frame)
  const bumpR = 18;
  ctx.beginPath();
  ctx.rect(x - 10, y - 10, w + 20, h + 20);
  for (let bx = x + 10; bx <= x + w - 10; bx += 28) {
    ctx.moveTo(bx + bumpR, y - 10);
    ctx.arc(bx, y - 10, bumpR, 0, Math.PI * 2);
    ctx.moveTo(bx + bumpR, y + h + 10);
    ctx.arc(bx, y + h + 10, bumpR, 0, Math.PI * 2);
  }
  for (let by = y + 10; by <= y + h - 10; by += 28) {
    ctx.moveTo(x - 10 + bumpR, by);
    ctx.arc(x - 10, by, bumpR, 0, Math.PI * 2);
    ctx.moveTo(x + w + 10 + bumpR, by);
    ctx.arc(x + w + 10, by, bumpR, 0, Math.PI * 2);
  }
  ctx.fill();

  if (img) {
    drawCoverImage(ctx, img, x, y, w, h, 16, transform);
  }
  ctx.restore();
}

export async function renderDesign08CoquettePastel(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getExtraArtworkImages();

  // Latar Garis Vertikal Pastel #FFF8D8 & #FFEAF2
  const stripeW = 36;
  for (let x = 0; x < BASE_W; x += stripeW) {
    ctx.fillStyle = Math.floor(x / stripeW) % 2 === 0 ? '#FFF8D8' : '#FFEAF2';
    ctx.fillRect(x, 0, stripeW, BASE_H);
  }

  // Garis potong putus-putus di tengah x = 540
  ctx.save();
  ctx.setLineDash([14, 12]);
  ctx.strokeStyle = '#D9689E';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(BASE_W / 2, 16);
  ctx.lineTo(BASE_W / 2, BASE_H - 16);
  ctx.stroke();
  ctx.restore();

  const stripCenters = [270, 810];
  const photoW = 404;
  const photoH = 380;
  const photoGap = 44;
  const startY = 178;

  for (const cx of stripCenters) {
    const px = cx - photoW / 2;

    // Header Puncak: GENMATEKID + AMALSHOLIH RIANG GEMBIRA
    ctx.textAlign = 'center';
    ctx.fillStyle = '#C95B8E';
    ctx.font = resolveFont('montserrat', 24, 800);
    ctx.fillText('GENMATEKID', cx, 84);
    ctx.fillStyle = '#D9689E';
    ctx.font = resolveFont('jetbrains', 14, 700);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA', cx, 114);

    // 3 Foto Bingkai Scalloped + 3 Stiker Coquette
    for (let i = 0; i < 3; i++) {
      const py = startY + i * (photoH + photoGap);
      drawScallopedPhotoFrame(
        ctx,
        images[i % images.length],
        px,
        py,
        photoW,
        photoH,
        '#D9689E',
        slotTransforms?.[i]
      );
    }

    // Stiker Coquette menumpuk tepi bingkai Foto 1, 2, 3
    ctx.drawImage(art.coquetteBowCherry, px + photoW - 96, startY - 38, 120, 96);
    ctx.drawImage(
      art.coquetteCoffeeCup,
      px - 34,
      startY + photoH + photoGap - 24,
      104,
      104
    );
    ctx.drawImage(
      art.coquetteCrescent,
      px + photoW - 84,
      startY + 2 * (photoH + photoGap) + photoH - 74,
      104,
      104
    );

    // Headline Kaligrafi Serif Besar 2 Baris: HELLO / 2027
    const footY = startY + 3 * (photoH + photoGap) + 64;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#C95B8E';
    ctx.font = resolveFont('pinyon', 72, 400);
    ctx.fillText('H', cx - 102, footY + 6);
    ctx.font = resolveFont('cormorant', 56, 700);
    ctx.fillText('ELLO', cx + 18, footY);

    ctx.font = resolveFont('cormorant', 78, 700);
    ctx.fillText('2027', cx, footY + 78);

    // Tag & Sosial
    ctx.font = resolveFont('jetbrains', 15, 700);
    ctx.fillStyle = '#D9689E';
    ctx.fillText('#ProfesionalReligius', cx, footY + 122);

    ctx.fillStyle = '#831843';
    ctx.font = resolveFont('jakarta', 14, 700);
    ctx.fillText('@generustasik • Generus LDII', cx, footY + 154);

    ctx.fillStyle = '#9D174D';
    ctx.font = resolveFont('jetbrains', 10, 700);
    ctx.fillText(OFFICIAL_CREDIT, cx, BASE_H - 32);
  }
}
