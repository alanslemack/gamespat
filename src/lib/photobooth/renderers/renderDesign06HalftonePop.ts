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

export async function renderDesign06HalftonePop(
  ctx: CanvasRenderingContext2D,
  images: HTMLImageElement[],
  slotTransforms?: Record<number, SlotPhotoTransform>
): Promise<void> {
  const art = await getExtraArtworkImages();

  // Latar Kuning Halftone #F6D24A + Sorot Cahaya
  ctx.fillStyle = '#F6D24A';
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  const grad = ctx.createRadialGradient(
    BASE_W / 2,
    BASE_H * 0.42,
    80,
    BASE_W / 2,
    BASE_H * 0.42,
    900
  );
  grad.addColorStop(0, 'rgba(255, 255, 255, 0.55)');
  grad.addColorStop(1, 'rgba(246, 210, 74, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, BASE_W, BASE_H);

  // Pola titik halftone
  ctx.fillStyle = 'rgba(229, 77, 46, 0.16)';
  for (let y = 16; y < BASE_H; y += 34) {
    for (let x = 16; x < BASE_W; x += 34) {
      ctx.beginPath();
      ctx.arc(x + ((y / 34) % 2) * 14, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Bingkai Setrip Cobalt Blue #2667B8
  ctx.strokeStyle = '#2667B8';
  ctx.lineWidth = 22;
  ctx.strokeRect(18, 18, BASE_W - 36, BASE_H - 36);
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 6;
  ctx.strokeRect(28, 28, BASE_W - 56, BASE_H - 56);

  // Header Script Atas: ✦ Amalsholih Riang Gembira ✦
  ctx.textAlign = 'center';
  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('pacifico', 42, 400);
  ctx.fillText('✦ Amalsholih Riang Gembira ✦', BASE_W / 2 + 3, 108);
  ctx.fillStyle = '#2667B8';
  ctx.fillText('✦ Amalsholih Riang Gembira ✦', BASE_W / 2, 105);

  // Pita Vertikal Kiri: Kaligrafi Arab Asli جِيْنِيْرُوْس ٢٧ + GENERUS LDII 27
  ctx.save();
  ctx.translate(106, 1040);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.font = resolveFont('rakkas', 124, 400);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 14;
  ctx.lineJoin = 'round';
  ctx.strokeText('جِيْنِيْرُوْس ٢٧', 0, 0);
  ctx.fillStyle = '#E54D2E';
  ctx.fillText('جِيْنِيْرُوْس ٢٧', 0, 0);

  ctx.font = resolveFont('montserrat', 24, 800);
  ctx.fillStyle = '#0B0D17';
  ctx.fillText('GENERUS LDII 27', 0, 48);
  ctx.restore();

  // ================= 3 POSE ASIMETRIS =================
  // Pose 1: Hero Lebar Atas
  const p1 = { x: 190, y: 158, w: 830, h: 660 };
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, p1.x - 10, p1.y - 10, p1.w + 20, p1.h + 20, 24);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 7;
  ctx.stroke();
  if (images[0]) {
    drawCoverImage(ctx, images[0], p1.x, p1.y, p1.w, p1.h, 16, slotTransforms?.[0]);
  }

  // Pita Pemisah Tengah: GENERUSTASIK • PROFESIONAL RELIGIUS + Pill PUTUNE MBAH MAN
  ctx.fillStyle = '#2667B8';
  roundRectPath(ctx, 185, 854, 840, 62, 16);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'left';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 22, 800);
  ctx.fillText('GENERUSTASIK • PROFESIONAL RELIGIUS', 210, 894);

  // Pill Emerald PUTUNE MBAH MAN
  ctx.fillStyle = '#10B981';
  roundRectPath(ctx, 738, 864, 272, 42, 21);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('jetbrains', 16, 700);
  ctx.fillText('PUTUNE MBAH MAN', 874, 891);

  // Pose 2 & 3: 2 Slot Vertikal Bawah
  const p2 = { x: 190, y: 952, w: 396, h: 660 };
  const p3 = { x: 624, y: 952, w: 396, h: 660 };

  for (const [idx, slot] of [
    [1, p2],
    [2, p3],
  ] as const) {
    const img = images[idx % images.length];
    ctx.fillStyle = '#FFFFFF';
    roundRectPath(ctx, slot.x - 10, slot.y - 10, slot.w + 20, slot.h + 20, 22);
    ctx.fill();
    ctx.strokeStyle = '#0B0D17';
    ctx.lineWidth = 7;
    ctx.stroke();
    if (img) {
      drawCoverImage(
        ctx,
        img,
        slot.x,
        slot.y,
        slot.w,
        slot.h,
        14,
        slotTransforms?.[idx]
      );
    }
  }

  // ================= 3 CHIBI REMAJA ISLAMI UKURAN BESAR + LENTERA =================
  ctx.drawImage(art.chibiBoyPeci, 675, 42, 375, 390);
  ctx.drawImage(art.chibiGirlHijabStar, 825, 760, 235, 245);
  ctx.drawImage(art.chibiStarRider, 34, 1495, 285, 310);
  ctx.drawImage(art.lanternSticker, 938, 1525, 100, 126);

  // Footer Kapsul GENMATEKID + Kredit Resmi
  ctx.fillStyle = '#E54D2E';
  roundRectPath(ctx, 340, 1748, 400, 56, 28);
  ctx.fill();
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#FFFFFF';
  ctx.font = resolveFont('montserrat', 26, 800);
  ctx.fillText('GENMATEKID', BASE_W / 2, 1785);

  ctx.fillStyle = '#0B0D17';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(OFFICIAL_CREDIT, BASE_W / 2, 1858);
}
