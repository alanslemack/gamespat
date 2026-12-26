import {
  FilesetResolver,
  FaceLandmarker,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import type { Point2D, TrackedFace } from '@/lib/photobooth/types';

const WASM_CDN =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0/wasm';
const MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task';

let landmarkerInstance: FaceLandmarker | null = null;
let initPromise: Promise<FaceLandmarker> | null = null;

/**
 * Singleton lazy-loader untuk MediaPipe FaceLandmarker (maks. 4 wajah).
 * Hanya dipanggil saat pengguna pertama kali mengaktifkan stiker AR.
 */
export async function initFaceTracker(): Promise<FaceLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(WASM_CDN);

    try {
      landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numFaces: 4,
        minFaceDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    } catch {
      // Fallback otomatis ke CPU jika GPU delegate gagal
      landmarkerInstance = await FaceLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: MODEL_URL,
          delegate: 'CPU',
        },
        runningMode: 'VIDEO',
        numFaces: 4,
        minFaceDetectionConfidence: 0.5,
        minTrackingConfidence: 0.5,
      });
    }

    return landmarkerInstance;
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
 * Mengekstrak jangkar anatomi stabil dari 478 landmark wajah MediaPipe
 * dengan EMA smoothing (alpha = 0.65) untuk mengurangi jitter.
 */
export function extractFaceAnchors(
  landmarks: NormalizedLandmark[],
  prevFace?: TrackedFace
): TrackedFace {
  const leftEyeOuter = landmarks[33] ?? landmarks[0];
  const rightEyeOuter = landmarks[263] ?? landmarks[0];
  const noseTip = landmarks[2] ?? landmarks[1];
  const upperLip = landmarks[0] ?? landmarks[13];
  const foreheadLandmark = landmarks[10] ?? landmarks[151];
  const leftCheekLm = landmarks[50] ?? landmarks[234];
  const rightCheekLm = landmarks[280] ?? landmarks[454];

  const eyesCenter: Point2D = {
    x: (leftEyeOuter.x + rightEyeOuter.x) / 2,
    y: (leftEyeOuter.y + rightEyeOuter.y) / 2,
  };

  const dx = rightEyeOuter.x - leftEyeOuter.x;
  const dy = rightEyeOuter.y - leftEyeOuter.y;
  const eyeDistance = Math.hypot(dx, dy);
  const rollAngle = Math.atan2(dy, dx);

  const mustacheCenter: Point2D = {
    x: (noseTip.x + upperLip.x) / 2,
    y: (noseTip.y + upperLip.y) / 2,
  };

  // Vektor ke atas tegak lurus rollAngle dari puncak dahi (landmark 10)
  const upX = Math.sin(rollAngle) * eyeDistance * 0.24;
  const upY = -Math.cos(rollAngle) * eyeDistance * 0.24;
  const foreheadTop: Point2D = {
    x: foreheadLandmark.x + upX,
    y: foreheadLandmark.y + upY,
  };

  const leftCheek: Point2D = { x: leftCheekLm.x, y: leftCheekLm.y };
  const rightCheek: Point2D = { x: rightCheekLm.x, y: rightCheekLm.y };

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

  const alpha = 0.65;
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
 * Mendeteksi hingga 4 wajah pada elemen <video> dan mengembalikan array TrackedFace.
 */
export function detectFacesInVideo(
  video: HTMLVideoElement,
  timestampMs: number,
  prevFaces: TrackedFace[]
): TrackedFace[] {
  if (!landmarkerInstance || video.readyState < 2) return prevFaces;

  const result = landmarkerInstance.detectForVideo(video, timestampMs);
  if (!result.faceLandmarks || result.faceLandmarks.length === 0) {
    return [];
  }

  return result.faceLandmarks.map((lm, idx) =>
    extractFaceAnchors(lm, prevFaces[idx])
  );
}
