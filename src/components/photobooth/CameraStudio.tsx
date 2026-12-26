'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  RefreshCw,
  Timer,
  Zap,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Trash2,
  ArrowRight,
  AlertCircle,
  Smile,
  X,
} from 'lucide-react';
import {
  AR_STICKER_LIST,
  drawArStickers,
} from '@/lib/photobooth/arStickers';
import {
  detectFacesInVideo,
  initFaceTracker,
} from '@/lib/photobooth/faceTracker';
import {
  captureFullResFrame,
  detectInAppBrowser,
  playCountdownBeep,
  playShutterSound,
  startCameraStream,
} from '@/lib/photobooth/camera';
import {
  createWebGLPipeline,
  FILTER_PRESETS,
  type WebGLPipeline,
} from '@/lib/photobooth/filters';
import type {
  ArStickerId,
  CapturedPhoto,
  FilterId,
  TimerOption,
  TrackedFace,
} from '@/lib/photobooth/types';

const MAX_SHOTS = 7;
const MIN_SHOTS_TO_CONTINUE = 3;

interface CameraStudioProps {
  photos: Array<CapturedPhoto | null>;
  setPhotos: React.Dispatch<React.SetStateAction<Array<CapturedPhoto | null>>>;
  onContinueToFrame: () => void;
}

export function CameraStudio({
  photos,
  setPhotos,
  onContinueToFrame,
}: CameraStudioProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const arOverlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const pipelineRef = useRef<WebGLPipeline | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const latestFacesRef = useRef<TrackedFace[]>([]);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [timerSec, setTimerSec] = useState<TimerOption>(3);
  const [screenFlash, setScreenFlash] = useState(true);
  const [fisheye, setFisheye] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterId>('clean-glow');

  const [showStickerBar, setShowStickerBar] = useState(false);
  const [activeStickers, setActiveStickers] = useState<ArStickerId[]>([]);
  const [trackerStatus, setTrackerStatus] = useState<
    'idle' | 'loading' | 'ready' | 'error'
  >('idle');
  const [arToast, setArToast] = useState<string | null>(null);

  const [retakeTargetIdx, setRetakeTargetIdx] = useState<number | null>(null);
  const [selectedSlotIdx, setSelectedSlotIdx] = useState<number | null>(null);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState(false);
  const [isCapturing, setIsCapturing] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isWebGLReady, setIsWebGLReady] = useState(true);

  const [isInApp, setIsInApp] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const filterRef = useRef(activeFilter);
  const fisheyeRef = useRef(fisheye);
  const facingRef = useRef(facingMode);
  const activeStickersRef = useRef(activeStickers);
  useEffect(() => {
    filterRef.current = activeFilter;
  }, [activeFilter]);
  useEffect(() => {
    fisheyeRef.current = fisheye;
  }, [fisheye]);
  useEffect(() => {
    facingRef.current = facingMode;
  }, [facingMode]);
  useEffect(() => {
    activeStickersRef.current = activeStickers;
  }, [activeStickers]);

  // Helper loader FaceDetector dengan batas timeout 8 detik agar tidak macet selamanya
  const loadFaceTrackerSafe = useCallback(
    (silent: boolean) => {
      if (trackerStatus === 'ready') return;
      if (!silent) setTrackerStatus('loading');

      const timeoutPromise = new Promise<never>((_, reject) => {
        window.setTimeout(
          () => reject(new Error('Timeout memuat pelacak wajah.')),
          8000
        );
      });

      void Promise.race([initFaceTracker(), timeoutPromise])
        .then(() => {
          setTrackerStatus('ready');
        })
        .catch(() => {
          if (silent) return;
          setTrackerStatus('error');
          setActiveStickers([]);
          setShowStickerBar(false);
          setArToast('Stiker AR belum didukung browser ini, kamera tetap normal');
          window.setTimeout(() => setArToast(null), 4000);
        });
    },
    [trackerStatus]
  );

  // Lazy-load saat stiker pertama kali diaktifkan (jika silent preload belum selesai)
  useEffect(() => {
    if (activeStickers.length === 0 || trackerStatus !== 'idle') return;
    loadFaceTrackerSafe(false);
  }, [activeStickers.length, trackerStatus, loadFaceTrackerSafe]);

  // Loop deteksi wajah & gambar overlay AR (hanya aktif jika ada stiker aktif)
  useEffect(() => {
    const overlayCanvas = arOverlayCanvasRef.current;
    if (trackerStatus !== 'ready' || activeStickers.length === 0) {
      latestFacesRef.current = [];
      if (overlayCanvas) {
        const octx = overlayCanvas.getContext('2d');
        octx?.clearRect(0, 0, overlayCanvas.width, overlayCanvas.height);
      }
      return;
    }

    let rafId = 0;
    const trackLoop = () => {
      const video = videoRef.current;
      const canvas = arOverlayCanvasRef.current;
      if (
        video &&
        canvas &&
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        if (
          canvas.width !== video.videoWidth ||
          canvas.height !== video.videoHeight
        ) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }
        const faces = detectFacesInVideo(
          video,
          performance.now(),
          latestFacesRef.current
        );
        latestFacesRef.current = faces;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, canvas.width, canvas.height);
          drawArStickers(
            ctx,
            faces,
            activeStickersRef.current,
            canvas.width,
            canvas.height,
            facingRef.current === 'user'
          );
        }
      }
      rafId = window.requestAnimationFrame(trackLoop);
    };

    rafId = window.requestAnimationFrame(trackLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [trackerStatus, activeStickers.length]);

  useEffect(() => {
    setIsInApp(detectInAppBrowser());
  }, []);

  // Inisialisasi stream kamera
  const initCamera = useCallback(async (mode: 'user' | 'environment') => {
    setCameraError(null);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    try {
      const stream = await startCameraStream(mode);
      streamRef.current = stream;
      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play();
        // Silent background preload 1500ms setelah kamera menyala
        window.setTimeout(() => {
          loadFaceTrackerSafe(true);
        }, 1500);
      }
    } catch (err) {
      setCameraError(
        err instanceof Error
          ? err.message
          : 'Izin kamera ditolak atau kamera tidak ditemukan.'
      );
    }
  }, [loadFaceTrackerSafe]);

  useEffect(() => {
    void initCamera(facingMode);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
        streamRef.current = null;
      }
    };
  }, [facingMode, initCamera]);

  // Loop WebGL preview 60fps
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    const video = videoRef.current;
    if (!canvas || !video) return;

    const pipeline = createWebGLPipeline(canvas);
    pipelineRef.current = pipeline;
    if (!pipeline) {
      setIsWebGLReady(false);
      return;
    }
    setIsWebGLReady(true);

    let rafId = 0;
    const drawLoop = () => {
      if (
        video.readyState >= 2 &&
        video.videoWidth > 0 &&
        video.videoHeight > 0
      ) {
        // Preview ringan (maks 960px lebar) agar 60fps halus di HP
        const scale = Math.min(1, 960 / video.videoWidth);
        const w = Math.max(2, Math.round(video.videoWidth * scale));
        const h = Math.max(2, Math.round(video.videoHeight * scale));
        pipeline.render(video, w, h, {
          filter: filterRef.current,
          fisheye: fisheyeRef.current,
          mirror: facingRef.current === 'user',
          flipY: false,
        });
      }
      rafId = window.requestAnimationFrame(drawLoop);
    };

    rafId = window.requestAnimationFrame(drawLoop);

    return () => {
      window.cancelAnimationFrame(rafId);
      pipeline.destroy();
      pipelineRef.current = null;
    };
  }, []);

  const filledCount = photos.filter(Boolean).length;

  const cycleTimer = () => {
    setTimerSec((prev) => (prev === 3 ? 5 : prev === 5 ? 10 : 3));
  };

  const handleCopyUrl = async () => {
    if (typeof window === 'undefined') return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  const executeShot = useCallback(async () => {
    const video = videoRef.current;
    if (!video || video.readyState < 2) return;

    if (screenFlash) {
      setIsFlashing(true);
      await new Promise((r) => setTimeout(r, 350));
    }

    playShutterSound();

    try {
      const captured = await captureFullResFrame(video, {
        filter: filterRef.current,
        fisheye: fisheyeRef.current,
        mirror: facingRef.current === 'user',
        arOverlay:
          activeStickersRef.current.length > 0
            ? {
                faces: latestFacesRef.current,
                stickers: activeStickersRef.current,
              }
            : undefined,
      });

      setPhotos((prev) => {
        const next = [...prev];
        const targetIdx =
          retakeTargetIdx !== null
            ? retakeTargetIdx
            : next.findIndex((item) => item === null);

        if (targetIdx >= 0 && targetIdx < MAX_SHOTS) {
          const old = next[targetIdx];
          if (old?.blobUrl) URL.revokeObjectURL(old.blobUrl);
          next[targetIdx] = captured;
        } else {
          URL.revokeObjectURL(captured.blobUrl);
        }
        return next;
      });

      setRetakeTargetIdx(null);
      setSelectedSlotIdx(null);
    } finally {
      setIsFlashing(false);
      setIsCapturing(false);
    }
  }, [screenFlash, retakeTargetIdx]);

  const handleShutterPress = () => {
    if (isCapturing || countdown !== null) return;
    if (retakeTargetIdx === null && filledCount >= MAX_SHOTS) return;

    setIsCapturing(true);
    let remaining = timerSec;
    setCountdown(remaining);
    playCountdownBeep(false);

    const interval = window.setInterval(() => {
      remaining -= 1;
      if (remaining > 0) {
        setCountdown(remaining);
        playCountdownBeep(remaining === 1);
      } else {
        window.clearInterval(interval);
        setCountdown(null);
        void executeShot();
      }
    }, 1000);
  };

  const handleDeleteSlot = (idx: number) => {
    setPhotos((prev) => {
      const next = [...prev];
      const old = next[idx];
      if (old?.blobUrl) URL.revokeObjectURL(old.blobUrl);
      next[idx] = null;
      return next;
    });
    if (retakeTargetIdx === idx) setRetakeTargetIdx(null);
    setSelectedSlotIdx(null);
  };

  const handleStartRetake = (idx: number) => {
    setRetakeTargetIdx(idx);
    setSelectedSlotIdx(null);
  };

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden bg-[#13152A] text-white font-host flex flex-col justify-between select-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Overlay Flash Layar Putih Terang Hangat (350ms) */}
      {isFlashing && (
        <div className="fixed inset-0 z-50 bg-[#FFFDF5] pointer-events-none" />
      )}

      {/* Banner In-App Browser */}
      {isInApp && (
        <div className="relative z-30 bg-[#FFD166] text-[#0B0D17] border-b-2 border-[#0B0D17] px-3 py-1.5 flex items-center justify-between gap-2 text-[11px] font-extrabold">
          <span className="truncate">
            Buka di Chrome / Safari agar kamera &amp; simpan foto lancar
          </span>
          <button
            type="button"
            onClick={handleCopyUrl}
            className="px-2 py-1 bg-white border-2 border-[#0B0D17] rounded flex items-center gap-1 shrink-0 cursor-pointer"
          >
            {copiedLink ? (
              <>
                <Check className="w-3 h-3" /> Disalin
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" /> Salin Link
              </>
            )}
          </button>
        </div>
      )}

      {/* ZONA ATAS RINGKAS */}
      <header className="relative z-20 w-full max-w-lg mx-auto px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 px-2.5 py-1.5 bg-[#0B0D17] arcade-border rounded-lg">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
          <span className="font-arcade text-[10px] text-white">REC</span>
          <span className="font-arcade text-[10px] text-[#FACC15]">
            SHOT {filledCount}/{MAX_SHOTS}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={cycleTimer}
            className="min-h-[38px] px-2.5 bg-slate-800 text-white arcade-border rounded-lg flex items-center gap-1 text-xs font-extrabold cursor-pointer"
            title="Ubah Timer"
          >
            <Timer className="w-3.5 h-3.5 text-[#38BDF8]" strokeWidth={2.5} />
            <span>{timerSec}s</span>
          </button>

          <button
            type="button"
            onClick={() => setScreenFlash((v) => !v)}
            className={`min-h-[38px] px-2.5 arcade-border rounded-lg flex items-center gap-1 text-xs font-extrabold cursor-pointer ${
              screenFlash
                ? 'bg-[#FACC15] text-[#0B0D17]'
                : 'bg-slate-800 text-slate-300'
            }`}
            title="Flash Layar Malam"
          >
            <Zap className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>Flash</span>
          </button>

          <button
            type="button"
            onClick={() =>
              setFacingMode((m) => (m === 'user' ? 'environment' : 'user'))
            }
            className="min-h-[38px] px-2.5 bg-slate-800 text-white arcade-border rounded-lg flex items-center gap-1 text-xs font-extrabold cursor-pointer"
            title="Ganti Kamera"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#34D399]" strokeWidth={2.5} />
          </button>
        </div>
      </header>

      {/* VIEWFINDER TENGAH */}
      <div className="relative z-10 flex-1 w-full max-w-lg mx-auto px-3 py-1 flex items-center justify-center min-h-0">
        <div className="relative w-full h-full max-h-[58dvh] bg-black arcade-border-4 arcade-shadow-lg rounded-2xl overflow-hidden flex items-center justify-center">
          {/* Hidden video source (atau fallback jika WebGL nonaktif) */}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={
              isWebGLReady
                ? 'absolute opacity-0 pointer-events-none w-1 h-1'
                : `w-full h-full object-cover ${
                    facingMode === 'user' ? '-scale-x-100' : ''
                  }`
            }
          />

          {isWebGLReady && (
            <canvas
              ref={previewCanvasRef}
              className="w-full h-full object-cover"
            />
          )}

          {/* Overlay Transparan Stiker AR Multi-Face */}
          <canvas
            ref={arOverlayCanvasRef}
            className="pointer-events-none absolute inset-0 w-full h-full object-cover"
          />

          {/* Status Mikro Memuat Pelacak Wajah */}
          {trackerStatus === 'loading' && (
            <div className="absolute top-3 right-3 px-3 py-1 bg-[#0B0D17]/85 text-[#FACC15] border border-white/30 rounded-full text-[11px] font-extrabold">
              Memuat pelacak wajah...
            </div>
          )}

          {arToast && (
            <div className="absolute bottom-3 left-3 right-3 px-3 py-2 bg-[#FEF08A] text-[#0B0D17] arcade-border rounded-lg text-[11px] font-extrabold text-center">
              {arToast}
            </div>
          )}

          {cameraError && (
            <div className="absolute inset-0 bg-[#0B0D17]/90 flex flex-col items-center justify-center p-6 text-center gap-3">
              <AlertCircle className="w-10 h-10 text-red-400" />
              <p className="text-sm font-bold text-red-200">{cameraError}</p>
              <button
                type="button"
                onClick={() => void initCamera(facingMode)}
                className="px-4 py-2 bg-[#38BDF8] text-[#0B0D17] font-extrabold text-xs arcade-border rounded cursor-pointer"
              >
                Coba Aktifkan Kamera Lagi
              </button>
            </div>
          )}

          {/* Badge Retake */}
          {retakeTargetIdx !== null && (
            <div className="absolute top-3 left-3 px-3 py-1 bg-[#FF4D6D] text-white arcade-border rounded font-arcade text-[10px]">
              ULANGI POSE #{retakeTargetIdx + 1}
            </div>
          )}

          {/* Countdown Raksasa Piksel */}
          {countdown !== null && (
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
              <span className="font-arcade text-7xl sm:text-8xl text-[#FACC15] arcade-text-shadow animate-bounce">
                {countdown}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ZONA BAWAH RAMAH SATU JEMPOL (THUMB-ZONE) */}
      <footer className="relative z-20 w-full max-w-lg mx-auto px-3 pb-3 pt-1.5 space-y-2">
        {/* Baris 1: Toggle Fisheye 0.5x + Stiker AR + Carousel 5 Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          <button
            type="button"
            onClick={() => setFisheye((f) => !f)}
            className={`shrink-0 min-h-[36px] px-3 rounded-full border-2 border-[#0B0D17] font-extrabold text-xs flex items-center gap-1 cursor-pointer ${
              fisheye
                ? 'bg-[#FF4D6D] text-white'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>0.5x Fisheye</span>
          </button>

          <button
            type="button"
            onClick={() => setShowStickerBar((v) => !v)}
            className={`shrink-0 min-h-[36px] px-3 rounded-full border-2 border-[#0B0D17] font-extrabold text-xs flex items-center gap-1 cursor-pointer ${
              activeStickers.length > 0 || showStickerBar
                ? 'bg-[#FACC15] text-[#0B0D17]'
                : 'bg-slate-800 text-slate-200'
            }`}
          >
            <Smile className="w-3.5 h-3.5" />
            <span>
              Stiker{activeStickers.length > 0 ? ` (${activeStickers.length})` : ''}
            </span>
          </button>

          {FILTER_PRESETS.map((preset) => {
            const isActive = preset.id === activeFilter;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => setActiveFilter(preset.id)}
                style={
                  isActive
                    ? { backgroundColor: preset.badgeColor, color: '#0B0D17' }
                    : undefined
                }
                className={`shrink-0 min-h-[36px] px-3 rounded-full border-2 border-[#0B0D17] font-extrabold text-xs cursor-pointer ${
                  isActive ? '' : 'bg-slate-800 text-slate-200'
                }`}
              >
                {preset.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Baris Stiker AR (Expandable) */}
        {showStickerBar && (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            {activeStickers.length > 0 && (
              <button
                type="button"
                onClick={() => setActiveStickers([])}
                className="shrink-0 min-h-[34px] px-2.5 bg-red-600 text-white border-2 border-[#0B0D17] rounded-full text-[11px] font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <X className="w-3 h-3" /> Bersihkan
              </button>
            )}
            {AR_STICKER_LIST.map((st) => {
              const isSelected = activeStickers.includes(st.id);
              return (
                <button
                  key={st.id}
                  type="button"
                  onClick={() =>
                    setActiveStickers((prev) =>
                      prev.includes(st.id)
                        ? prev.filter((id) => id !== st.id)
                        : [...prev, st.id]
                    )
                  }
                  className={`shrink-0 min-h-[34px] px-2.5 rounded-full border-2 border-[#0B0D17] text-[11px] font-extrabold flex items-center gap-1 cursor-pointer ${
                    isSelected
                      ? 'bg-[#34D399] text-[#0B0D17]'
                      : 'bg-slate-900 text-slate-200'
                  }`}
                >
                  <span>{st.emoji}</span>
                  <span>{st.label}</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Baris 2: Strip Film Mini 7 Slot */}
        <div className="relative grid grid-cols-7 gap-1.5">
          {photos.map((photo, idx) => {
            const isRetake = retakeTargetIdx === idx;
            const isSelected = selectedSlotIdx === idx;

            return (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  if (photo) {
                    setSelectedSlotIdx(isSelected ? null : idx);
                  }
                }}
                className={`relative aspect-[3/4] rounded-md border-2 overflow-hidden flex items-center justify-center ${
                  isRetake
                    ? 'border-[#FF4D6D] ring-2 ring-[#FF4D6D]'
                    : isSelected
                    ? 'border-[#FACC15] ring-2 ring-[#FACC15]'
                    : photo
                    ? 'border-white/80 bg-slate-900 cursor-pointer'
                    : 'border-slate-600 bg-slate-900/60'
                }`}
              >
                {photo ? (
                  <img
                    src={photo.blobUrl}
                    alt={`Shot ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="font-arcade text-[9px] text-slate-500">
                    {idx + 1}
                  </span>
                )}
              </button>
            );
          })}

          {/* Popover Aksi Cepat Retake / Hapus */}
          {selectedSlotIdx !== null && photos[selectedSlotIdx] && (
            <div className="absolute -top-12 left-1/2 -translate-x-1/2 z-30 bg-white text-[#0B0D17] arcade-border arcade-shadow rounded-lg px-2 py-1 flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleStartRetake(selectedSlotIdx)}
                className="px-2.5 py-1 bg-[#FFD166] border border-[#0B0D17] rounded text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" /> Ulangi Pose #{selectedSlotIdx + 1}
              </button>
              <button
                type="button"
                onClick={() => handleDeleteSlot(selectedSlotIdx)}
                className="px-2 py-1 bg-red-500 text-white border border-[#0B0D17] rounded text-xs font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>

        {/* Baris 3: Tombol Shutter Arcade + Tombol Pilih Frame */}
        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="w-24 text-[11px] font-bold text-slate-300 leading-tight">
            {filledCount < MIN_SHOTS_TO_CONTINUE
              ? `Min. ${MIN_SHOTS_TO_CONTINUE} foto`
              : 'Siap pilih frame!'}
          </div>

          <button
            type="button"
            onClick={handleShutterPress}
            disabled={
              isCapturing ||
              countdown !== null ||
              (retakeTargetIdx === null && filledCount >= MAX_SHOTS) ||
              Boolean(cameraError)
            }
            aria-label="Jepret Foto"
            className="w-16 h-16 rounded-full bg-[#FF4D6D] border-4 border-[#0B0D17] ring-4 ring-white shadow-[0_4px_0_#0B0D17] flex items-center justify-center active:translate-y-1 disabled:opacity-40 cursor-pointer shrink-0"
          >
            <Camera className="w-7 h-7 text-white" strokeWidth={2.5} />
          </button>

          <div className="w-32 flex justify-end">
            {filledCount >= MIN_SHOTS_TO_CONTINUE && (
              <button
                type="button"
                onClick={onContinueToFrame}
                className="min-h-[48px] px-3 py-2 bg-[#34D399] text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-arcade text-[9px] leading-snug flex items-center gap-1 active:translate-y-0.5 cursor-pointer"
              >
                <span>PILIH FRAME ({filledCount}/{MAX_SHOTS})</span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" strokeWidth={3} />
              </button>
            )}
          </div>
        </div>
      </footer>
    </main>
  );
}
