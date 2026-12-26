import {
  FilesetResolver,
  FaceDetector,
  type Detection,
} from '@mediapipe/tasks-vision';
import type { Point2D, TrackedFace } from '@/lib/photobooth/types';

const LOCAL_WASM_DIR = '/mediapipe/wasm';
const LOCAL_MODEL_PATH = '/mediapipe/blaze_face_short_range.tflite';

let detectorInstance: FaceDetector | null = null;
let initPromise: Promise<FaceDetector> | null = null;

/**
 * Singleton loader untuk MediaPipe FaceDetector lokal (/mediapipe/wasm + blaze_face_short_range.tflite).
 * Hanya ~220 KB sehingga termuat instan (< 1 detik) tanpa bergantung CDN luar.
 */
export async function initFaceTracker(): Promise<FaceDetector> {
  if (detectorInstance) return detectorInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(LOCAL_WASM_DIR);

    try {
      detectorInstance = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: LOCAL_MODEL_PATH,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.5,
      });
    } catch {
      // Fallback otomatis ke CPU jika GPU delegate gagal
      detectorInstance = await FaceDetector.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: LOCAL_MODEL_PATH,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        minDetectionConfidence: 0.5,
      });
    }

    return detectorInstance;
  })().catch((err) => {
    initPromise = null;
    throw err;
  });

  return initPromise;
}

function lerpPoint(prev: Point2D, next: Point2D, alpha: number): Point2D {
  return {
    x: prev.x + (next.x - prev.x) * alpha,
    y: prev.y + (next.y - prev.y) * alpha,
  };
}

function lerpAngle(prev: number, next: number, alpha: number): number {
  let diff = next - prev;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return prev + diff * alpha;
}

/**
 * Mengekstrak jangkar anatomi dari 6 keypoint baku BlazeFace:
 * kp[0] = mata kanan, kp[1] = mata kiri, kp[2] = hidung, kp[3] = mulut
 * dengan EMA smoothing (alpha = 0.6).
 */
export function extractFaceAnchors(
  detection: Detection,
  prevFace?: TrackedFace
): TrackedFace | null {
  const kps = detection.keypoints;
  if (!kps || kps.length < 4) return null;

  const rightEye = kps[0];
  const leftEye = kps[1];
  const nose = kps[2];
  const mouth = kps[3];

  const eyesCenter: Point2D = {
    x: (rightEye.x + leftEye.x) / 2,
    y: (rightEye.y + leftEye.y) / 2,
  };

  const dx = leftEye.x - rightEye.x;
  const dy = leftEye.y - rightEye.y;
  const rawEyeDist = Math.hypot(dx, dy);
  if (rawEyeDist <= 0.001) return null;

  // Skala jarak pusat-mata ke lebar outer-eye agar proporsional dengan arStickers.ts
  const eyeDistance = rawEyeDist * 1.42;
  const rollAngle = Math.atan2(dy, dx);

  // Kumis: interpolasi 55% dari ujung hidung (kp[2]) ke tengah mulut (kp[3])
  const mustacheCenter: Point2D = {
    x: nose.x + (mouth.x - nose.x) * 0.55,
    y: nose.y + (mouth.y - nose.y) * 0.55,
  };

  // Dahi: geser ke atas tegak lurus rollAngle sejauh ~1.15 * rawEyeDist dari eyesCenter
  const upVecX = Math.sin(rollAngle);
  const upVecY = -Math.cos(rollAngle);
  const foreheadTop: Point2D = {
    x: eyesCenter.x + upVecX * rawEyeDist * 1.15,
    y: eyesCenter.y + upVecY * rawEyeDist * 1.15,
  };

  // Pipi kiri & kanan: di bawah masing-masing mata sejauh ~0.55 * rawEyeDist
  const downVecX = -upVecX;
  const downVecY = -upVecY;
  const rightCheek: Point2D = {
    x: rightEye.x + downVecX * rawEyeDist * 0.55 + (nose.x - rightEye.x) * 0.18,
    y: rightEye.y + downVecY * rawEyeDist * 0.55 + (nose.y - rightEye.y) * 0.18,
  };
  const leftCheek: Point2D = {
    x: leftEye.x + downVecX * rawEyeDist * 0.55 + (nose.x - leftEye.x) * 0.18,
    y: leftEye.y + downVecY * rawEyeDist * 0.55 + (nose.y - leftEye.y) * 0.18,
  };

  if (!prevFace) {
    return {
      eyesCenter,
      eyeDistance,
      rollAngle,
      mustacheCenter,
      foreheadTop,
      leftCheek,
      rightCheek,
    };
  }

  const alpha = 0.6;
  return {
    eyesCenter: lerpPoint(prevFace.eyesCenter, eyesCenter, alpha),
    eyeDistance:
      prevFace.eyeDistance + (eyeDistance - prevFace.eyeDistance) * alpha,
    rollAngle: lerpAngle(prevFace.rollAngle, rollAngle, alpha),
    mustacheCenter: lerpPoint(prevFace.mustacheCenter, mustacheCenter, alpha),
    foreheadTop: lerpPoint(prevFace.foreheadTop, foreheadTop, alpha),
    leftCheek: lerpPoint(prevFace.leftCheek, leftCheek, alpha),
    rightCheek: lerpPoint(prevFace.rightCheek, rightCheek, alpha),
  };
}

/**
 * Mendeteksi semua wajah pada elemen <video> secara real-time.
 */
export function detectFacesInVideo(
  video: HTMLVideoElement,
  timestampMs: number,
  prevFaces: TrackedFace[]
): TrackedFace[] {
  if (!detectorInstance || video.readyState < 2) return prevFaces;

  const result = detectorInstance.detectForVideo(video, timestampMs);
  if (!result.detections || result.detections.length === 0) {
    return [];
  }

  const faces: TrackedFace[] = [];
  result.detections.forEach((det, idx) => {
    const face = extractFaceAnchors(det, prevFaces[idx]);
    if (face) faces.push(face);
  });

  return faces;
}
