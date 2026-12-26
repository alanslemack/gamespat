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

  // Bingkai bergelombang tebal (scalloped frame)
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

  // Latar Garis Vertikal Pastel #FFFAD4 & #FFEAF2
  const stripeW = 36;
  for (let x = 0; x < BASE_W; x += stripeW) {
    ctx.fillStyle = Math.floor(x / stripeW) % 2 === 0 ? '#FFFAD4' : '#FFEAF2';
    ctx.fillRect(x, 0, stripeW, BASE_H);
  }

  // Garis potong putus-putus di tengah x = 540
  ctx.save();
  ctx.setLineDash([12, 10]);
  ctx.strokeStyle = '#C95B8E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(BASE_W / 2, 14);
  ctx.lineTo(BASE_W / 2, BASE_H - 14);
  ctx.stroke();
  ctx.restore();

  const stripCenters = [270, 810];
  const photoW = 404;
  const photoH = 380;
  const photoGap = 44;
  const startY = 148;

  for (const cx of stripCenters) {
    const px = cx - photoW / 2;

    // Header Puncak: Mini Ikon + GENMATEKID
    ctx.fillStyle = '#E45D9D';
    ctx.fillRect(cx - 124, 68, 12, 12);
    ctx.strokeStyle = '#E45D9D';
    ctx.lineWidth = 2;
    ctx.strokeRect(cx - 108, 68, 12, 12);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#D95695';
    ctx.font = resolveFont('outfit', 24, 800);
    ctx.fillText('G E N M A T E K I D', cx + 16, 84);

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
        '#D95695',
        slotTransforms?.[i]
      );
    }

    // Stiker Coquette menumpuk tepi bingkai Foto 1, 2, 3
    ctx.drawImage(art.coquetteBowCherry, px + photoW - 92, startY - 36, 118, 94);
    ctx.drawImage(
      art.coquetteCoffeeCup,
      px - 32,
      startY + photoH + photoGap + photoH - 68,
      100,
      100
    );
    ctx.drawImage(
      art.coquetteCrescent,
      px + photoW - 86,
      startY + 2 * (photoH + photoGap) + photoH - 72,
      104,
      104
    );

    // Headline Kaligrafi Serif Besar 2 Baris: HELLO / ✦ 2 0 2 7 ✦
    const footY = startY + 3 * (photoH + photoGap) + 84;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#D95695';
    ctx.font = resolveFont('greatVibes', 86, 400);
    ctx.fillText('H', cx - 108, footY + 8);
    ctx.font = resolveFont('cormorant', 58, 700);
    ctx.fillText('E L L O', cx + 24, footY);

    ctx.fillStyle = '#C95B8E';
    ctx.font = resolveFont('cormorant', 44, 600);
    ctx.fillText('✦  2 0 2 7  ✦', cx, footY + 70);

    // Pill Rounded: AMALSHOLIH RIANG GEMBIRA • PROFESIONAL RELIGIUS
    const pillY = footY + 96;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    roundRectPath(ctx, cx - 220, pillY, 440, 34, 17);
    ctx.fill();
    ctx.strokeStyle = '#D9689E';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#9D174D';
    ctx.font = resolveFont('jakarta', 11.5, 700);
    ctx.fillText('AMALSHOLIH RIANG GEMBIRA • PROFESIONAL RELIGIUS', cx, pillY + 21);

    // Footer Generustasik & Kredit
    ctx.fillStyle = '#B84B7F';
    ctx.font = resolveFont('jakarta', 12, 700);
    ctx.fillText('GENERUSTASIK • PUTUNE MBAH MAN', cx, pillY + 58);

    ctx.fillStyle = '#9D174D';
    ctx.font = resolveFont('jetbrains', 10.5, 700);
    ctx.fillText(OFFICIAL_CREDIT, cx, BASE_H - 36);
  }
}
