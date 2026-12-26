import { drawArStickers } from '@/lib/photobooth/arStickers';
import { renderProcessedFrameToCanvas } from '@/lib/photobooth/filters';
import type {
  ArStickerId,
  CapturedPhoto,
  FilterId,
  TrackedFace,
} from '@/lib/photobooth/types';

/**
 * Meminta stream kamera resolusi tinggi dengan graceful fallback bertahap.
 */
export async function startCameraStream(
  facingMode: 'user' | 'environment'
): Promise<MediaStream> {
  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    throw new Error('Browser tidak mendukung akses kamera.');
  }

  const attempts: MediaTrackConstraints[] = [
    {
      width: { ideal: 1920, max: 3840 },
      height: { ideal: 1080, max: 2160 },
      facingMode,
    },
    {
      width: { ideal: 1280 },
      height: { ideal: 720 },
      facingMode,
    },
    {
      facingMode,
    },
  ];

  let lastErr: unknown = null;
  for (const videoConstraints of attempts) {
    try {
      return await navigator.mediaDevices.getUserMedia({
        video: videoConstraints,
        audio: false,
      });
    } catch (err) {
      lastErr = err;
    }
  }

  throw lastErr instanceof Error
    ? lastErr
    : new Error('Gagal membuka kamera perangkat.');
}

/**
 * Menangkap frame resolusi penuh asli dari sensor kamera (video.videoWidth x video.videoHeight),
 * menerapkan mirror (jika kamera depan), filter warna, dan fisheye, lalu mengekspor JPEG Blob.
 */
export async function captureFullResFrame(
  video: HTMLVideoElement,
  opts: {
    filter: FilterId;
    fisheye: boolean;
    mirror: boolean;
    arOverlay?: {
      faces: TrackedFace[];
      stickers: ArStickerId[];
    };
  }
): Promise<CapturedPhoto> {
  const width = video.videoWidth || 1280;
  const height = video.videoHeight || 720;

  let sourceForFilter: HTMLVideoElement | HTMLCanvasElement = video;
  let shouldMirrorInFilter = opts.mirror;

  if (
    opts.arOverlay &&
    opts.arOverlay.stickers.length > 0 &&
    opts.arOverlay.faces.length > 0
  ) {
    const tempCanvas = document.createElement('canvas');
    tempCanvas.width = width;
    tempCanvas.height = height;
    const tctx = tempCanvas.getContext('2d');
    if (tctx) {
      tctx.save();
      if (opts.mirror) {
        tctx.translate(width, 0);
        tctx.scale(-1, 1);
      }
      tctx.drawImage(video, 0, 0, width, height);
      tctx.restore();

      drawArStickers(
        tctx,
        opts.arOverlay.faces,
        opts.arOverlay.stickers,
        width,
        height,
        opts.mirror
      );

      sourceForFilter = tempCanvas;
      shouldMirrorInFilter = false;
    }
  }

  const processedCanvas = renderProcessedFrameToCanvas(
    sourceForFilter,
    width,
    height,
    {
      filter: opts.filter,
      fisheye: opts.fisheye,
      mirror: shouldMirrorInFilter,
    }
  );

  const blob = await new Promise<Blob>((resolve, reject) => {
    processedCanvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error('Gagal mengekspor gambar kamera.'));
      },
      'image/jpeg',
      0.92
    );
  });

  const blobUrl = URL.createObjectURL(blob);
  const timestamp = Date.now();

  return {
    id: `shot-${timestamp}-${Math.random().toString(36).slice(2, 7)}`,
    blobUrl,
    blob,
    width,
    height,
    filter: opts.filter,
    fisheyeApplied: opts.fisheye,
    timestamp,
  };
}

/**
 * Mendeteksi apakah halaman dibuka di dalam in-app browser (WA/IG/LINE/FB/TikTok/Scanner).
 */
export function detectInAppBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /Instagram|FBAN|FBAV|Line|MicroMessenger|WhatsApp|BytedanceWebview|TikTok|wv\)/i.test(
    ua
  );
}

let sharedAudioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!sharedAudioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctx) return null;
    sharedAudioCtx = new Ctx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    void sharedAudioCtx.resume();
  }
  return sharedAudioCtx;
}

export function playCountdownBeep(isFinal = false): void {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(isFinal ? 1174 : 784, ctx.currentTime);
  gain.gain.setValueAtTime(0.18, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.15);
}

export function playShutterSound(): void {
  const ctx = getCtx();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'square';
  osc.frequency.setValueAtTime(920, ctx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(280, ctx.currentTime + 0.08);
  gain.gain.setValueAtTime(0.22, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 0.1);
}
