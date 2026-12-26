import type { ArStickerId, Point2D, TrackedFace } from '@/lib/photobooth/types';

export interface ArStickerMeta {
  id: ArStickerId;
  label: string;
  emoji: string;
}

export const AR_STICKER_LIST: ArStickerMeta[] = [
  { id: 'kacamata-pixel', label: 'Kacamata Pixel', emoji: '🕶️' },
  { id: 'kacamata-retro', label: 'Kacamata Retro', emoji: '😎' },
  { id: 'kumis-klasik', label: 'Kumis Klasik', emoji: '🥸' },
  { id: 'peci-keren', label: 'Peci Keren', emoji: '🧢' },
  { id: 'pita-coquette', label: 'Pita Coquette', emoji: '🎀' },
  { id: 'mahkota-2027', label: 'Mahkota 2027', emoji: '👑' },
  { id: 'pipi-merona', label: 'Pipi Merona', emoji: '✨' },
];

function toCanvasPoint(
  pt: Point2D,
  canvasW: number,
  canvasH: number,
  mirror: boolean
): Point2D {
  return {
    x: (mirror ? 1 - pt.x : pt.x) * canvasW,
    y: pt.y * canvasH,
  };
}

function drawKacamataPixel(ctx: CanvasRenderingContext2D, width: number) {
  const w = width;
  const h = width * 0.34;
  const lensW = w * 0.42;
  const gap = w * 0.16;

  ctx.fillStyle = '#0B0D17';
  // Bridge
  ctx.fillRect(-gap / 2, -h * 0.28, gap, h * 0.22);
  // Left & Right frames
  ctx.fillRect(-gap / 2 - lensW, -h * 0.45, lensW, h * 0.9);
  ctx.fillRect(gap / 2, -h * 0.45, lensW, h * 0.9);

  // Pixel white shine
  ctx.fillStyle = '#FFFFFF';
  const px = w * 0.045;
  ctx.fillRect(-gap / 2 - lensW + px * 1.4, -h * 0.28, px * 2.2, px);
  ctx.fillRect(-gap / 2 - lensW + px * 1.4, -h * 0.28 + px, px, px);
  ctx.fillRect(gap / 2 + px * 1.4, -h * 0.28, px * 2.2, px);
  ctx.fillRect(gap / 2 + px * 1.4, -h * 0.28 + px, px, px);
}

function drawKacamataRetro(ctx: CanvasRenderingContext2D, width: number) {
  const w = width;
  const h = width * 0.36;
  const lensW = w * 0.41;
  const gap = w * 0.14;

  // Frame tebal melengkung
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = Math.max(3, w * 0.045);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';

  // Lensa kiri
  ctx.beginPath();
  ctx.roundRect(-gap / 2 - lensW, -h * 0.45, lensW, h * 0.88, w * 0.08);
  ctx.fill();
  ctx.stroke();

  // Lensa kanan
  ctx.beginPath();
  ctx.roundRect(gap / 2, -h * 0.45, lensW, h * 0.88, w * 0.08);
  ctx.fill();
  ctx.stroke();

  // Bridge
  ctx.beginPath();
  ctx.moveTo(-gap / 2, -h * 0.12);
  ctx.quadraticCurveTo(0, -h * 0.26, gap / 2, -h * 0.12);
  ctx.stroke();

  // Kilau lensa diagonal
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.lineWidth = Math.max(2, w * 0.025);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-gap / 2 - lensW * 0.72, -h * 0.2);
  ctx.lineTo(-gap / 2 - lensW * 0.42, h * 0.18);
  ctx.moveTo(gap / 2 + lensW * 0.28, -h * 0.2);
  ctx.lineTo(gap / 2 + lensW * 0.58, h * 0.18);
  ctx.stroke();
}

function drawKumisKlasik(ctx: CanvasRenderingContext2D, width: number) {
  const halfW = width * 0.5;
  const h = width * 0.28;

  ctx.fillStyle = '#1E1B18';
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = Math.max(2, width * 0.03);

  ctx.beginPath();
  ctx.moveTo(0, -h * 0.25);
  ctx.bezierCurveTo(
    -halfW * 0.35,
    -h * 0.75,
    -halfW * 0.85,
    -h * 0.15,
    -halfW,
    h * 0.35
  );
  ctx.bezierCurveTo(
    -halfW * 0.7,
    h * 0.55,
    -halfW * 0.25,
    h * 0.15,
    0,
    h * 0.18
  );
  ctx.bezierCurveTo(
    halfW * 0.25,
    h * 0.15,
    halfW * 0.7,
    h * 0.55,
    halfW,
    h * 0.35
  );
  ctx.bezierCurveTo(
    halfW * 0.85,
    -h * 0.15,
    halfW * 0.35,
    -h * 0.75,
    0,
    -h * 0.25
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
}

function drawPeciKeren(ctx: CanvasRenderingContext2D, width: number) {
  const halfW = width * 0.5;
  const h = width * 0.44;

  ctx.fillStyle = '#0F172A';
  ctx.strokeStyle = '#0B0D17';
  ctx.lineWidth = Math.max(3, width * 0.032);

  ctx.beginPath();
  ctx.moveTo(-halfW, 0);
  ctx.lineTo(-halfW * 0.86, -h);
  ctx.quadraticCurveTo(0, -h * 1.15, halfW * 0.86, -h);
  ctx.lineTo(halfW, 0);
  ctx.quadraticCurveTo(0, h * 0.12, -halfW, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Aksen garis emas
  ctx.strokeStyle = '#FACC15';
  ctx.lineWidth = Math.max(2, width * 0.028);
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.9, -h * 0.18);
  ctx.quadraticCurveTo(0, -h * 0.06, halfW * 0.9, -h * 0.18);
  ctx.stroke();
}

function drawPitaCoquette(ctx: CanvasRenderingContext2D, width: number) {
  const halfW = width * 0.5;
  const h = width * 0.48;

  ctx.fillStyle = '#F472B6';
  ctx.strokeStyle = '#831843';
  ctx.lineWidth = Math.max(2.5, width * 0.032);
  ctx.lineJoin = 'round';

  // Sayap kiri & kanan
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.25);
  ctx.bezierCurveTo(
    -halfW * 0.55,
    -h * 0.95,
    -halfW,
    -h * 0.6,
    -halfW * 0.92,
    -h * 0.1
  );
  ctx.bezierCurveTo(
    -halfW * 0.82,
    h * 0.25,
    -halfW * 0.3,
    h * 0.1,
    0,
    -h * 0.15
  );
  ctx.bezierCurveTo(
    halfW * 0.3,
    h * 0.1,
    halfW * 0.82,
    h * 0.25,
    halfW * 0.92,
    -h * 0.1
  );
  ctx.bezierCurveTo(
    halfW,
    -h * 0.6,
    halfW * 0.55,
    -h * 0.95,
    0,
    -h * 0.25
  );
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tali bawah
  ctx.beginPath();
  ctx.moveTo(-halfW * 0.12, -h * 0.12);
  ctx.lineTo(-halfW * 0.34, h * 0.35);
  ctx.moveTo(halfW * 0.12, -h * 0.12);
  ctx.lineTo(halfW * 0.34, h * 0.35);
  ctx.stroke();

  // Simpul tengah
  ctx.fillStyle = '#EC4899';
  ctx.beginPath();
  ctx.arc(0, -h * 0.22, width * 0.09, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

function drawMahkota2027(ctx: CanvasRenderingContext2D, width: number) {
  const halfW = width * 0.5;
  const h = width * 0.52;

  ctx.fillStyle = '#FACC15';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = Math.max(2.5, width * 0.03);
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(-halfW * 0.88, 0);
  ctx.lineTo(-halfW, -h * 0.85);
  ctx.lineTo(-halfW * 0.42, -h * 0.36);
  ctx.lineTo(0, -h);
  ctx.lineTo(halfW * 0.42, -h * 0.36);
  ctx.lineTo(halfW, -h * 0.85);
  ctx.lineTo(halfW * 0.88, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Permata merah & biru
  ctx.fillStyle = '#EF4444';
  ctx.beginPath();
  ctx.arc(0, -h * 0.32, width * 0.065, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#38BDF8';
  ctx.beginPath();
  ctx.arc(-halfW * 0.48, -h * 0.24, width * 0.045, 0, Math.PI * 2);
  ctx.arc(halfW * 0.48, -h * 0.24, width * 0.045, 0, Math.PI * 2);
  ctx.fill();
}

function drawPipiMerona(ctx: CanvasRenderingContext2D, radius: number) {
  const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radius);
  grad.addColorStop(0, 'rgba(251, 113, 133, 0.65)');
  grad.addColorStop(1, 'rgba(251, 113, 133, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();

  // Bintang mungil putih/emas
  ctx.fillStyle = '#FEF08A';
  const s = radius * 0.28;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  ctx.lineTo(s * 0.28, -s * 0.28);
  ctx.lineTo(s, 0);
  ctx.lineTo(s * 0.28, s * 0.28);
  ctx.lineTo(0, s);
  ctx.lineTo(-s * 0.28, s * 0.28);
  ctx.lineTo(-s, 0);
  ctx.lineTo(-s * 0.28, -s * 0.28);
  ctx.closePath();
  ctx.fill();
}

/**
 * Menggambar seluruh stiker AR aktif secara vektor tajam di atas kanvas
 * (mendukung hingga 4 wajah sekaligus & auto-mirror untuk kamera depan).
 */
export function drawArStickers(
  ctx: CanvasRenderingContext2D,
  faces: TrackedFace[],
  activeStickers: ArStickerId[],
  canvasW: number,
  canvasH: number,
  mirror: boolean
): void {
  if (faces.length === 0 || activeStickers.length === 0) return;

  for (const face of faces) {
    const eyeDistPx = face.eyeDistance * canvasW;
    if (eyeDistPx < 12) continue;

    const angle = mirror ? -face.rollAngle : face.rollAngle;

    for (const stickerId of activeStickers) {
      if (stickerId === 'kacamata-pixel' || stickerId === 'kacamata-retro') {
        const pt = toCanvasPoint(face.eyesCenter, canvasW, canvasH, mirror);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);
        if (stickerId === 'kacamata-pixel') {
          drawKacamataPixel(ctx, eyeDistPx * 1.75);
        } else {
          drawKacamataRetro(ctx, eyeDistPx * 1.8);
        }
        ctx.restore();
      } else if (stickerId === 'kumis-klasik') {
        const pt = toCanvasPoint(face.mustacheCenter, canvasW, canvasH, mirror);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);
        drawKumisKlasik(ctx, eyeDistPx * 0.92);
        ctx.restore();
      } else if (
        stickerId === 'peci-keren' ||
        stickerId === 'pita-coquette' ||
        stickerId === 'mahkota-2027'
      ) {
        const pt = toCanvasPoint(face.foreheadTop, canvasW, canvasH, mirror);
        ctx.save();
        ctx.translate(pt.x, pt.y);
        ctx.rotate(angle);
        if (stickerId === 'peci-keren') {
          drawPeciKeren(ctx, eyeDistPx * 1.85);
        } else if (stickerId === 'pita-coquette') {
          drawPitaCoquette(ctx, eyeDistPx * 1.55);
        } else {
          drawMahkota2027(ctx, eyeDistPx * 1.65);
        }
        ctx.restore();
      } else if (stickerId === 'pipi-merona') {
        const leftPt = toCanvasPoint(face.leftCheek, canvasW, canvasH, mirror);
        const rightPt = toCanvasPoint(face.rightCheek, canvasW, canvasH, mirror);
        const rad = eyeDistPx * 0.34;
        for (const pt of [leftPt, rightPt]) {
          ctx.save();
          ctx.translate(pt.x, pt.y);
          ctx.rotate(angle);
          drawPipiMerona(ctx, rad);
          ctx.restore();
        }
      }
    }
  }
}
