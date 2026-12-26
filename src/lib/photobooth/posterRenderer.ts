import {
  BASE_H,
  BASE_W,
  generateQrCanvas,
  OFFICIAL_CREDIT,
  resolveFont,
  roundRectPath,
} from '@/lib/photobooth/renderers/canvasHelpers';
import {
  renderTemplateToCanvas,
  type TemplateId,
} from '@/lib/photobooth/renderers';
import type { HalalVariant } from '@/lib/photobooth/renderers/renderDesign09ComicHalal';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export type PosterRatio = '1:1' | '9:16';

export interface PosterRenderOptions {
  ratio: PosterRatio;
  scale: number; // 0.5 for fast preview, 2 for HD export (2160x2160 or 2160x3840)
  frameIds: [TemplateId, TemplateId, TemplateId];
  halalVariant: HalalVariant;
  fillMode: 'clean' | 'custom';
  customPhotos: CapturedPhoto[];
  eventTime: string;
  eventLocation: string;
  eventNotes: string;
  showQr: boolean;
  qrUrl: string;
}

let cachedCleanMockups: CapturedPhoto[] | null = null;

function getCleanMockupPhotos(): CapturedPhoto[] {
  if (cachedCleanMockups) return cachedCleanMockups;

  const palettes: Array<[string, string, string]> = [
    ['#FDE8F0', '#E9D8FD', '#9D4EDD'],
    ['#FFF3C4', '#FFD6BA', '#E07A5F'],
    ['#E0F2FE', '#DBEAFE', '#2563EB'],
    ['#DCFCE7', '#D1FAE5', '#059669'],
    ['#FCE7F3', '#FBCFE8', '#DB2777'],
    ['#EDE9FE', '#DDD6FE', '#7C3AED'],
  ];

  cachedCleanMockups = palettes.map(([c1, c2, accent], idx) => {
    const c = document.createElement('canvas');
    c.width = 720;
    c.height = 720;
    const ctx = c.getContext('2d');
    if (ctx) {
      const grad = ctx.createLinearGradient(0, 0, 720, 720);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 720, 720);

      // Subtle dot grid
      ctx.fillStyle = 'rgba(255,255,255,0.45)';
      for (let y = 30; y < 720; y += 44) {
        for (let x = 30; x < 720; x += 44) {
          ctx.beginPath();
          ctx.arc(x, y, 4, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Minimalist camera icon
      ctx.save();
      ctx.translate(360, 324);
      ctx.strokeStyle = accent;
      ctx.lineWidth = 10;
      ctx.fillStyle = 'rgba(255,255,255,0.68)';
      roundRectPath(ctx, -64, -44, 128, 92, 18);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-28, -44);
      ctx.lineTo(-16, -64);
      ctx.lineTo(16, -64);
      ctx.lineTo(28, -44);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 4, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      ctx.textAlign = 'center';
      ctx.fillStyle = accent;
      ctx.font = '700 28px monospace';
      ctx.fillText(`POSE 0${idx + 1}`, 360, 444);
    }

    return {
      id: `mockup-${idx + 1}`,
      blobUrl: c.toDataURL('image/png'),
      blob: new Blob(),
      width: 720,
      height: 720,
      filter: 'clean-glow',
      fisheyeApplied: false,
      timestamp: 0,
    };
  });

  return cachedCleanMockups;
}

function resolveSlotPhotos(
  fillMode: 'clean' | 'custom',
  customPhotos: CapturedPhoto[]
): CapturedPhoto[] {
  if (fillMode === 'custom' && customPhotos.length > 0) {
    const filled: CapturedPhoto[] = [];
    for (let i = 0; i < 6; i++) {
      filled.push(customPhotos[i % customPhotos.length]);
    }
    return filled;
  }
  return getCleanMockupPhotos();
}

function drawPixelCameraSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot = 0
) {
  const u = size / 12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#2B1B3D';
  ctx.fillRect(-6 * u, -4 * u, 12 * u, 9 * u);
  ctx.fillRect(-3 * u, -6 * u, 6 * u, 2 * u);
  ctx.fillStyle = '#F9A8D4';
  ctx.fillRect(-5 * u, -3 * u, 10 * u, 7 * u);
  ctx.fillStyle = '#FFF4B8';
  ctx.fillRect(-2 * u, -5 * u, 4 * u, 1.5 * u);
  ctx.fillStyle = '#2B1B3D';
  ctx.fillRect(-2.5 * u, -1.5 * u, 5 * u, 5 * u);
  ctx.fillStyle = '#BAE6FD';
  ctx.fillRect(-1.5 * u, -0.5 * u, 3 * u, 3 * u);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(-1 * u, 0, u, u);
  ctx.restore();
}

function drawPixelFilmRollSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot = 0
) {
  const u = size / 12;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#2B1B3D';
  ctx.fillRect(-5 * u, -5 * u, 7 * u, 10 * u);
  ctx.fillRect(2 * u, -3 * u, 4 * u, 6 * u);
  ctx.fillStyle = '#A78BFA';
  ctx.fillRect(-4 * u, -4 * u, 5 * u, 8 * u);
  ctx.fillStyle = '#FFF4B8';
  ctx.fillRect(2 * u, -2 * u, 3 * u, 4 * u);
  ctx.fillStyle = '#2B1B3D';
  ctx.fillRect(-3 * u, -6 * u, 3 * u, u);
  ctx.restore();
}

function drawPixelStarSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  fill = '#FDE047'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (Math.PI / 5) * i - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.45;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

function drawPixelMoonSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  rot = -0.3
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = '#FDE047';
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0.35 * Math.PI, 1.65 * Math.PI);
  ctx.arc(r * 0.42, 0, r * 0.78, 1.5 * Math.PI, 0.5 * Math.PI, true);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function drawPixelHeartSticker(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  const u = size / 7;
  const rows = [
    '0110110',
    '1111111',
    '1111111',
    '0111110',
    '0011100',
    '0001000',
  ];
  ctx.save();
  ctx.translate(x - (7 * u) / 2, y - (6 * u) / 2);
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < row.length; rx++) {
      if (row[rx] === '1') {
        ctx.fillStyle = '#FB7185';
        ctx.fillRect(rx * u, ry * u, u + 0.5, u + 0.5);
      }
    }
  });
  ctx.restore();
}

function drawSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(0, 0, r, 0);
  ctx.quadraticCurveTo(0, 0, 0, r);
  ctx.quadraticCurveTo(0, 0, -r, 0);
  ctx.quadraticCurveTo(0, 0, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number
): number {
  const words = text.split(/\s+/).filter(Boolean);
  let line = '';
  let currY = y;

  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, currY);
      line = word;
      currY += lineHeight;
    } else {
      line = test;
    }
  }
  if (line) {
    ctx.fillText(line, x, currY);
    currY += lineHeight;
  }
  return currY;
}

function drawInfoPillRow(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  label: string,
  value: string
) {
  // Lavender label pill
  ctx.fillStyle = '#C4B5FD';
  roundRectPath(ctx, x, y, 168, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = '#2B1B3D';
  ctx.font = resolveFont('montserrat', 13, 800);
  ctx.fillText(label, x + 84, y + 25);

  // White value pill
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, x, y + 48, w, 52, 26);
  ctx.fill();
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#2B1B3D';
  ctx.font = resolveFont('jakarta', 20, 700);
  ctx.fillText(value, x + 22, y + 81, w - 44);
}

export async function renderPosterToCanvas(
  canvas: HTMLCanvasElement,
  options: PosterRenderOptions
): Promise<void> {
  if (typeof document !== 'undefined' && document.fonts?.ready) {
    await document.fonts.ready;
  }

  const baseW = 1080;
  const baseH = options.ratio === '1:1' ? 1080 : 1920;
  const targetW = Math.round(baseW * options.scale);
  const targetH = Math.round(baseH * options.scale);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Render 3 frame sungguhan dari sistem ke offscreen canvas
  const slotPhotos = resolveSlotPhotos(options.fillMode, options.customPhotos);
  const frameScale = options.scale >= 1.5 ? 0.75 : 0.42;
  const frameCanvases = await Promise.all(
    options.frameIds.map(async (templateId) => {
      const fc = document.createElement('canvas');
      fc.width = Math.round(BASE_W * frameScale);
      fc.height = Math.round(BASE_H * frameScale);
      await renderTemplateToCanvas(fc, {
        templateId,
        photos: slotPhotos,
        scale: frameScale,
        halalVariant: options.halalVariant,
      });
      return fc;
    })
  );

  const qrCanvas = options.showQr
    ? await generateQrCanvas(options.qrUrl || 'https://generustasik.id/photobooth', 148)
    : null;

  ctx.save();
  ctx.setTransform(options.scale, 0, 0, options.scale, 0, 0);

  // ================= 1. BACKGROUND & PIXEL GRID =================
  const bgGrad = ctx.createLinearGradient(0, 0, 0, baseH);
  bgGrad.addColorStop(0, '#FFF4B8');
  bgGrad.addColorStop(0.32, '#FFD9B8');
  bgGrad.addColorStop(0.68, '#E8B7D4');
  bgGrad.addColorStop(1, '#9B7EBD');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, baseW, baseH);

  // Subtle 32px pixel grid
  ctx.strokeStyle = 'rgba(43, 27, 61, 0.055)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= baseW; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, baseH);
    ctx.stroke();
  }
  for (let y = 0; y <= baseH; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(baseW, y);
    ctx.stroke();
  }

  // Dekorasi piksel & stiker fotografi di pinggir kanvas
  drawPixelCameraSticker(ctx, 84, 96, 64, -0.18);
  drawPixelStarSticker(ctx, 984, 102, 28);
  drawPixelMoonSticker(ctx, 96, baseH - 180, 26);
  drawPixelFilmRollSticker(ctx, 996, baseH - 186, 56, 0.14);
  drawPixelHeartSticker(ctx, 186, 174, 34);
  drawPixelHeartSticker(ctx, 906, 172, 30);
  drawSparkle(ctx, 148, 86, 16);
  drawSparkle(ctx, 922, 232, 18);
  drawSparkle(ctx, 64, baseH * 0.56, 14);
  drawSparkle(ctx, 1020, baseH * 0.5, 16);

  // ================= 2. HEADER ATAS =================
  ctx.textAlign = 'center';

  // Baris 1: Pengajian Akhir Tahun 2026
  ctx.font = resolveFont('montserrat', 22, 800);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 9;
  ctx.lineJoin = 'round';
  ctx.strokeText('Pengajian Akhir Tahun 2026', baseW / 2, 68);
  ctx.fillStyle = '#6D28D9';
  ctx.fillText('Pengajian Akhir Tahun 2026', baseW / 2, 68);

  // Baris 2: PHOTOBOOTH '27 (Pixel chunky)
  ctx.font = resolveFont('pixel', 50, 400);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 14;
  ctx.strokeText("PHOTOBOOTH '27", baseW / 2, 140);
  ctx.fillStyle = '#2B1B3D';
  ctx.fillText("PHOTOBOOTH '27", baseW / 2, 140);

  // Baris 3: Script Generustasik menumpuk tipis bagian bawah baris 2
  ctx.font = resolveFont('greatVibes', 64, 400);
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 10;
  ctx.strokeText('Generustasik', baseW / 2, 188);
  ctx.fillStyle = '#7E22CE';
  ctx.fillText('Generustasik', baseW / 2, 188);

  // Pill Banner Putih
  ctx.fillStyle = '#FFFFFF';
  roundRectPath(ctx, 150, 206, 780, 40, 20);
  ctx.fill();
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#2B1B3D';
  ctx.font = resolveFont('jetbrains', 15, 700);
  ctx.fillText(
    'SPECIAL PHOTOBOOTH EVENT • GENERUS LDII • GENMATEKID',
    baseW / 2,
    231
  );

  // ================= 3. SHOWCASE 3 FRAME + INFO ACARA =================
  const drawTiltedFrame = (
    fc: HTMLCanvasElement,
    cx: number,
    cy: number,
    w: number,
    h: number,
    angleDeg: number
  ) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.shadowColor = 'rgba(43, 27, 61, 0.34)';
    ctx.shadowBlur = 22;
    ctx.shadowOffsetX = 8;
    ctx.shadowOffsetY = 12;

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.shadowColor = 'transparent';
    ctx.drawImage(fc, -w / 2, -h / 2, w, h);
    ctx.strokeStyle = '#2B1B3D';
    ctx.lineWidth = 3;
    ctx.strokeRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8);
    ctx.restore();
  };

  if (options.ratio === '1:1') {
    // 3 frame di sisi kiri (~52% lebar)
    drawTiltedFrame(frameCanvases[0], 170, 560, 224, 398, -4);
    drawTiltedFrame(frameCanvases[2], 438, 566, 224, 398, 5);
    drawTiltedFrame(frameCanvases[1], 304, 544, 240, 426, 1.5);

    // Label di bawah 3 frame
    ctx.textAlign = 'center';
    ctx.font = resolveFont('montserrat', 24, 800);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.strokeText('TERSEDIA 11+ PILIHAN FRAME!', 304, 830);
    ctx.fillStyle = '#2B1B3D';
    ctx.fillText('TERSEDIA 11+ PILIHAN FRAME!', 304, 830);

    ctx.fillStyle = '#2B1B3D';
    roundRectPath(ctx, 134, 848, 340, 32, 16);
    ctx.fill();
    ctx.fillStyle = '#FFF4B8';
    ctx.font = resolveFont('jetbrains', 13, 700);
    ctx.fillText('Umum 2027 & Edisi Siap Halal', 304, 869);

    // Sisi Kanan: Info Acara
    const infoX = 598;
    const infoW = 432;

    // Panah lengkung + Special Frame 2027!
    ctx.strokeStyle = '#2B1B3D';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(548, 328);
    ctx.quadraticCurveTo(574, 286, 616, 298);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(604, 286);
    ctx.lineTo(620, 299);
    ctx.lineTo(602, 310);
    ctx.stroke();

    ctx.textAlign = 'left';
    ctx.font = resolveFont('outfit', 36, 900);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8;
    ctx.strokeText('Special Frame 2027!', infoX + 24, 314);
    ctx.fillStyle = '#6D28D9';
    ctx.fillText('Special Frame 2027!', infoX + 24, 314);

    drawInfoPillRow(ctx, infoX, 344, infoW, 'WAKTU ACARA', options.eventTime);
    drawInfoPillRow(ctx, infoX, 464, infoW, 'LOKASI', options.eventLocation);

    // Blok NOTES!
    const notesH = qrCanvas ? 154 : 254;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    roundRectPath(ctx, infoX, 588, infoW, notesH, 22);
    ctx.fill();
    ctx.strokeStyle = '#2B1B3D';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    roundRectPath(ctx, infoX + 16, 572, 112, 32, 16);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('montserrat', 14, 800);
    ctx.fillText('NOTES!', infoX + 72, 593);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('jakarta', 17, 700);
    drawWrappedText(ctx, options.eventNotes, infoX + 22, 632, infoW - 44, 24);

    if (qrCanvas) {
      const qrY = 758;
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, infoX, qrY, infoW, 134, 20);
      ctx.fill();
      ctx.strokeStyle = '#2B1B3D';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.drawImage(qrCanvas, infoX + 16, qrY + 12, 110, 110);

      ctx.textAlign = 'left';
      ctx.fillStyle = '#6D28D9';
      ctx.font = resolveFont('montserrat', 18, 800);
      ctx.fillText('SCAN UNTUK FOTO', infoX + 142, qrY + 54);
      ctx.fillStyle = '#2B1B3D';
      ctx.font = resolveFont('jetbrains', 13, 700);
      ctx.fillText('Langsung jepret dari HP-mu!', infoX + 142, qrY + 82);
      ctx.fillStyle = '#64748B';
      ctx.font = resolveFont('jetbrains', 11, 700);
      ctx.fillText('Tanpa install aplikasi', infoX + 142, qrY + 104);
    }

    // Kredit Resmi
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('jetbrains', 13, 700);
    ctx.fillText(OFFICIAL_CREDIT, infoX + infoW / 2, 922);
  } else {
    // ================= LAYOUT 9:16 (1080 x 1920) =================
    // Showcase 3 Frame Besar di Tengah Atas
    drawTiltedFrame(frameCanvases[0], 254, 670, 320, 568, -4);
    drawTiltedFrame(frameCanvases[2], 826, 680, 320, 568, 5);
    drawTiltedFrame(frameCanvases[1], 540, 650, 344, 610, 1.5);

    ctx.textAlign = 'center';
    ctx.font = resolveFont('montserrat', 32, 800);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.strokeText('TERSEDIA 11+ PILIHAN FRAME!', baseW / 2, 1054);
    ctx.fillStyle = '#2B1B3D';
    ctx.fillText('TERSEDIA 11+ PILIHAN FRAME!', baseW / 2, 1054);

    ctx.fillStyle = '#2B1B3D';
    roundRectPath(ctx, 320, 1078, 440, 40, 20);
    ctx.fill();
    ctx.fillStyle = '#FFF4B8';
    ctx.font = resolveFont('jetbrains', 16, 700);
    ctx.fillText('Umum 2027 & Edisi Siap Halal', baseW / 2, 1104);

    // Area Info Acara di Bawah (y: 1170..1760)
    const infoX = 76;
    const infoW = qrCanvas ? 660 : 928;

    ctx.textAlign = 'left';
    ctx.font = resolveFont('outfit', 44, 900);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 10;
    ctx.strokeText('Special Frame 2027!', infoX, 1196);
    ctx.fillStyle = '#6D28D9';
    ctx.fillText('Special Frame 2027!', infoX, 1196);

    drawInfoPillRow(ctx, infoX, 1228, infoW, 'WAKTU ACARA', options.eventTime);
    drawInfoPillRow(ctx, infoX, 1348, infoW, 'LOKASI', options.eventLocation);

    // Notes
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    roundRectPath(ctx, infoX, 1482, infoW, 178, 24);
    ctx.fill();
    ctx.strokeStyle = '#2B1B3D';
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.fillStyle = '#FDE047';
    roundRectPath(ctx, infoX + 20, 1464, 120, 34, 17);
    ctx.fill();
    ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('montserrat', 15, 800);
    ctx.fillText('NOTES!', infoX + 80, 1487);

    ctx.textAlign = 'left';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('jakarta', 21, 700);
    drawWrappedText(ctx, options.eventNotes, infoX + 24, 1532, infoW - 48, 30);

    if (qrCanvas) {
      const qrBoxX = 768;
      const qrBoxY = 1228;
      ctx.fillStyle = '#FFFFFF';
      roundRectPath(ctx, qrBoxX, qrBoxY, 236, 330, 24);
      ctx.fill();
      ctx.strokeStyle = '#2B1B3D';
      ctx.lineWidth = 4;
      ctx.stroke();

      ctx.drawImage(qrCanvas, qrBoxX + 24, qrBoxY + 24, 188, 188);
      ctx.textAlign = 'center';
      ctx.fillStyle = '#6D28D9';
      ctx.font = resolveFont('montserrat', 18, 800);
      ctx.fillText('SCAN UNTUK', qrBoxX + 118, qrBoxY + 252);
      ctx.fillText('FOTO!', qrBoxX + 118, qrBoxY + 276);
      ctx.fillStyle = '#475569';
      ctx.font = resolveFont('jetbrains', 12, 700);
      ctx.fillText('Langsung dari HP', qrBoxX + 118, qrBoxY + 306);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2B1B3D';
    ctx.font = resolveFont('jetbrains', 15, 700);
    ctx.fillText(OFFICIAL_CREDIT, baseW / 2, 1712);
  }

  // ================= 4. FOOTER BAR BAWAH =================
  const footY = baseH - 118;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
  roundRectPath(ctx, 64, footY, baseW - 128, 76, 38);
  ctx.fill();
  ctx.strokeStyle = '#2B1B3D';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Pill Presented By
  ctx.fillStyle = '#C4B5FD';
  roundRectPath(ctx, 84, footY + 16, 176, 44, 22);
  ctx.fill();
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#2B1B3D';
  ctx.font = resolveFont('montserrat', 15, 800);
  ctx.fillText('Presented By', 172, footY + 44);

  // 4 Ikon Bulat Pastel (kamera, bintang, filmstrip, bulan sabit)
  const iconColors = ['#FBCFE8', '#FEF08A', '#DDD6FE', '#BAE6FD'];
  iconColors.forEach((col, i) => {
    const icx = 306 + i * 62;
    const icy = footY + 38;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(icx, icy, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2B1B3D';
    ctx.lineWidth = 3;
    ctx.stroke();

    if (i === 0) drawPixelCameraSticker(ctx, icx, icy, 22, 0);
    if (i === 1) drawPixelStarSticker(ctx, icx, icy, 10);
    if (i === 2) drawPixelFilmRollSticker(ctx, icx, icy, 20, 0);
    if (i === 3) drawPixelMoonSticker(ctx, icx, icy, 10, -0.2);
  });

  // Teks @generustasik • @genmatekid
  ctx.textAlign = 'right';
  ctx.fillStyle = '#2B1B3D';
  ctx.font = resolveFont('montserrat', 22, 800);
  ctx.fillText('@generustasik • @genmatekid', baseW - 96, footY + 46);

  ctx.restore();
}
