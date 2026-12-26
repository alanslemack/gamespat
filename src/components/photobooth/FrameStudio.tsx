'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Download,
  Loader2,
  Repeat,
  Sparkles,
} from 'lucide-react';
import {
  PHOTOBOOTH_TEMPLATES,
  renderTemplateToCanvas,
  type TemplateId,
} from '@/lib/photobooth/renderers';
import type { BoardingPassVariant } from '@/lib/photobooth/renderers/renderDesign02BoardingPass';
import type { RetroWarpColor } from '@/lib/photobooth/renderers/renderDesign05RetroWarp';
import type { CapturedPhoto } from '@/lib/photobooth/types';

interface FrameStudioProps {
  photos: CapturedPhoto[];
  onBackToCamera: () => void;
}

export function FrameStudio({ photos, onBackToCamera }: FrameStudioProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedTemplateId, setSelectedTemplateId] =
    useState<TemplateId>('design-01');
  const [boardingVariant, setBoardingVariant] =
    useState<BoardingPassVariant>('grid-2x2');
  const [retroColor, setRetroColor] = useState<RetroWarpColor>('maroon');
  const [retroFisheye, setRetroFisheye] = useState<boolean>(true);
  const hasAutoEnabledRetroFisheyeRef = useRef(false);

  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [allowRepeatFill, setAllowRepeatFill] = useState(false);
  const [isRenderingPreview, setIsRenderingPreview] = useState(false);

  // State Hasil HD (2160x3840)
  const [isExportingHd, setIsExportingHd] = useState(false);
  const [hdResult, setHdResult] = useState<{
    url: string;
    sizeBytes: number;
    templateName: string;
  } | null>(null);

  const activeTemplate = useMemo(
    () =>
      PHOTOBOOTH_TEMPLATES.find((t) => t.id === selectedTemplateId) ??
      PHOTOBOOTH_TEMPLATES[0],
    [selectedTemplateId]
  );

  // Otomatis aktifkan Fisheye 0.5x saat pertama kali menggeser ke Desain 5
  useEffect(() => {
    if (
      selectedTemplateId === 'design-05' &&
      !hasAutoEnabledRetroFisheyeRef.current
    ) {
      hasAutoEnabledRetroFisheyeRef.current = true;
      setRetroFisheye(true);
    }
  }, [selectedTemplateId]);

  // Auto-pilih N foto pertama setiap kali template berubah atau jumlah foto bertambah
  useEffect(() => {
    const needed = activeTemplate.poseCount;
    setAllowRepeatFill(false);
    setSelectedPhotoIds((prev) => {
      const validPrev = prev.filter((id) => photos.some((p) => p.id === id));
      if (validPrev.length === needed) return validPrev;
      const picked = photos.slice(0, needed).map((p) => p.id);
      return picked;
    });
  }, [activeTemplate.poseCount, photos]);

  // Cleanup HD result ObjectURL saat unmount / reset
  useEffect(() => {
    return () => {
      if (hdResult?.url) URL.revokeObjectURL(hdResult.url);
    };
  }, [hdResult]);

  const resolvedPosePhotos = useMemo(() => {
    const map = new Map(photos.map((p) => [p.id, p]));
    const picked = selectedPhotoIds
      .map((id) => map.get(id))
      .filter((p): p is CapturedPhoto => Boolean(p));

    if (picked.length === 0) return [];
    if (picked.length < activeTemplate.poseCount && allowRepeatFill) {
      const filled: CapturedPhoto[] = [];
      for (let i = 0; i < activeTemplate.poseCount; i++) {
        filled.push(picked[i % picked.length]);
      }
      return filled;
    }
    return picked;
  }, [
    photos,
    selectedPhotoIds,
    activeTemplate.poseCount,
    allowRepeatFill,
  ]);

  const isPoseCountSatisfied =
    resolvedPosePhotos.length >= activeTemplate.poseCount;

  // Render Live Preview (scale = 0.5 -> 540x960)
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas || resolvedPosePhotos.length === 0 || hdResult) return;

    let cancelled = false;
    setIsRenderingPreview(true);

    void renderTemplateToCanvas(canvas, {
      templateId: selectedTemplateId,
      photos: resolvedPosePhotos,
      scale: 0.5,
      boardingVariant,
      retroColor,
      retroFisheye,
    })
      .catch(() => {
        // Ignore transient render errors
      })
      .finally(() => {
        if (!cancelled) setIsRenderingPreview(false);
      });

    return () => {
      cancelled = true;
    };
  }, [
    selectedTemplateId,
    resolvedPosePhotos,
    boardingVariant,
    retroColor,
    retroFisheye,
    hdResult,
  ]);

  const handleTogglePose = (photoId: string) => {
    const needed = activeTemplate.poseCount;
    setSelectedPhotoIds((prev) => {
      if (prev.includes(photoId)) {
        return prev.filter((id) => id !== photoId);
      }
      if (prev.length >= needed) {
        return [...prev.slice(1), photoId];
      }
      return [...prev, photoId];
    });
  };

  const handleExportHd = async () => {
    if (!isPoseCountSatisfied || isExportingHd) return;
    setIsExportingHd(true);

    try {
      const offscreen = document.createElement('canvas');
      await renderTemplateToCanvas(offscreen, {
        templateId: selectedTemplateId,
        photos: resolvedPosePhotos,
        scale: 2, // 2160 x 3840 px HD 2x Retina
        boardingVariant,
        retroColor,
        retroFisheye,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        offscreen.toBlob(
          (b) => {
            if (b) resolve(b);
            else reject(new Error('Gagal merender hasil HD.'));
          },
          'image/jpeg',
          0.9
        );
      });

      const url = URL.createObjectURL(blob);
      setHdResult({
        url,
        sizeBytes: blob.size,
        templateName: activeTemplate.name,
      });
    } finally {
      setIsExportingHd(false);
    }
  };

  const handleDownloadHd = () => {
    if (!hdResult) return;
    const a = document.createElement('a');
    a.href = hdResult.url;
    a.download = `generustasik-${selectedTemplateId}-${Date.now()}.jpg`;
    a.click();
  };

  // --- Layar Hasil HD (Tahap 2 Verifikasi) ---
  if (hdResult) {
    const sizeKb = Math.round(hdResult.sizeBytes / 1024);
    return (
      <main
        className="min-h-[100dvh] w-full bg-[#13152A] text-white font-host p-4 flex flex-col items-center justify-between gap-4"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      >
        <div className="w-full max-w-md flex items-center justify-between">
          <span className="font-arcade text-[10px] text-[#FACC15]">
            HASIL HD SIAP • 2160×3840 PX
          </span>
          <span className="px-2.5 py-1 bg-[#0B0D17] border border-white/20 rounded text-xs font-bold text-[#34D399]">
            {sizeKb} KB (JPEG)
          </span>
        </div>

        <div className="flex-1 flex items-center justify-center min-h-0 w-full max-w-md">
          <img
            src={hdResult.url}
            alt={hdResult.templateName}
            className="max-h-[68dvh] w-auto aspect-[9/16] object-contain arcade-border-4 arcade-shadow-lg rounded-xl bg-black"
          />
        </div>

        <div className="w-full max-w-md grid grid-cols-2 gap-3 pb-2">
          <button
            type="button"
            onClick={() => {
              URL.revokeObjectURL(hdResult.url);
              setHdResult(null);
            }}
            className="min-h-[52px] px-4 bg-white text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
            Coba Frame Lain
          </button>
          <button
            type="button"
            onClick={handleDownloadHd}
            className="min-h-[52px] px-4 bg-[#34D399] text-[#0B0D17] arcade-border arcade-shadow rounded-xl font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Download className="w-4 h-4" strokeWidth={2.5} />
            Unduh Tes HD
          </button>
        </div>
      </main>
    );
  }

  const missingCount = Math.max(
    0,
    activeTemplate.poseCount - photos.length
  );

  return (
    <main
      className="relative h-[100dvh] w-full overflow-hidden bg-[#13152A] text-white font-host flex flex-col justify-between select-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Header Ringkas */}
      <header className="relative z-20 w-full max-w-lg mx-auto px-3 pt-2.5 pb-1 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBackToCamera}
          className="min-h-[40px] px-3 bg-slate-800 text-white arcade-border rounded-lg font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
          Tambah Foto
        </button>

        <div className="text-right">
          <div className="font-arcade text-[10px] text-[#FACC15]">
            {activeTemplate.name.toUpperCase()}
          </div>
          <div className="text-[11px] font-bold text-slate-300">
            {resolvedPosePhotos.length}/{activeTemplate.poseCount} POSE
          </div>
        </div>
      </header>

      {/* Area Live Preview (Dominan ~55-60% tinggi layar) */}
      <section className="relative z-10 flex-1 w-full max-w-lg mx-auto px-3 py-1 flex flex-col items-center justify-center min-h-0 gap-2">
        <div className="relative h-full max-h-[54dvh] aspect-[9/16] bg-[#0B0C10] arcade-border-4 arcade-shadow-lg rounded-xl overflow-hidden flex items-center justify-center">
          <canvas
            ref={previewCanvasRef}
            className="w-full h-full object-contain"
          />

          {isRenderingPreview && (
            <div className="absolute inset-0 bg-black/35 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-[#FACC15] animate-spin" />
            </div>
          )}
        </div>

        {/* Sub-Opsi Varian Desain 2 & Desain 5 */}
        {selectedTemplateId === 'design-02' && (
          <div className="flex items-center gap-1.5 bg-[#0B0D17] p-1 arcade-border rounded-lg">
            <button
              type="button"
              onClick={() => setBoardingVariant('grid-2x2')}
              className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer ${
                boardingVariant === 'grid-2x2'
                  ? 'bg-[#34D399] text-[#0B0D17]'
                  : 'text-slate-300'
              }`}
            >
              Grid 2×2
            </button>
            <button
              type="button"
              onClick={() => setBoardingVariant('twin-strip')}
              className={`px-3 py-1 rounded text-xs font-extrabold cursor-pointer ${
                boardingVariant === 'twin-strip'
                  ? 'bg-[#34D399] text-[#0B0D17]'
                  : 'text-slate-300'
              }`}
            >
              Twin Strip
            </button>
          </div>
        )}

        {selectedTemplateId === 'design-05' && (
          <div className="flex flex-wrap items-center justify-center gap-2">
            <div className="flex items-center gap-1.5 bg-[#0B0D17] p-1 arcade-border rounded-lg">
              <button
                type="button"
                onClick={() => setRetroColor('maroon')}
                className={`px-2.5 py-1 rounded text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                  retroColor === 'maroon'
                    ? 'bg-[#9B2C2C] text-white'
                    : 'text-slate-300'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-[#9B2C2C] border border-white" />
                Marun
              </button>
              <button
                type="button"
                onClick={() => setRetroColor('emerald')}
                className={`px-2.5 py-1 rounded text-xs font-extrabold flex items-center gap-1.5 cursor-pointer ${
                  retroColor === 'emerald'
                    ? 'bg-[#0F523E] text-white'
                    : 'text-slate-300'
                }`}
              >
                <span className="w-3 h-3 rounded-full bg-[#0F523E] border border-white" />
                Emerald
              </button>
            </div>

            <button
              type="button"
              onClick={() => setRetroFisheye((v) => !v)}
              className={`px-3 py-1.5 arcade-border rounded-lg text-xs font-extrabold flex items-center gap-1 cursor-pointer ${
                retroFisheye
                  ? 'bg-[#FF4D6D] text-white'
                  : 'bg-slate-800 text-slate-300'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              Fisheye 0.5x: {retroFisheye ? 'ON' : 'OFF'}
            </button>
          </div>
        )}
      </section>

      {/* Zona Kontrol Bawah: Carousel + Pose Picker + CTA */}
      <footer className="relative z-20 w-full max-w-lg mx-auto px-3 pb-3 pt-1 space-y-2">
        {/* Carousel Horizontal 5 Desain */}
        <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory pb-1">
          {PHOTOBOOTH_TEMPLATES.map((tpl) => {
            const isActive = tpl.id === selectedTemplateId;
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setSelectedTemplateId(tpl.id)}
                style={
                  isActive
                    ? { borderColor: tpl.accentColor }
                    : undefined
                }
                className={`snap-start shrink-0 px-3 py-2 rounded-xl border-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#0B0D17] shadow-[3px_3px_0px_#0B0D17]'
                    : 'bg-slate-900/90 text-slate-200 border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-arcade text-[10px]">{tpl.name}</span>
                  <span
                    style={{ backgroundColor: tpl.accentColor }}
                    className="px-1.5 py-0.5 rounded text-[10px] font-extrabold text-[#0B0D17]"
                  >
                    {tpl.poseCount} Pose
                  </span>
                </div>
                <div className="text-[10px] font-semibold opacity-75 mt-0.5 truncate max-w-[135px]">
                  {tpl.subtitle}
                </div>
              </button>
            );
          })}
        </div>

        {/* Notice Ramah jika jumlah foto kurang dari kebutuhan slot (misal Desain 4 butuh 6 pose) */}
        {missingCount > 0 && !allowRepeatFill ? (
          <div className="p-2.5 bg-amber-100 text-[#0B0D17] arcade-border rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold">
              Desain ini butuh {activeTemplate.poseCount} pose (kamu punya{' '}
              {photos.length}).
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={onBackToCamera}
                className="px-2.5 py-1 bg-[#FF4D6D] text-white border border-[#0B0D17] rounded font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3 h-3" /> + Ambil {missingCount} Lagi
              </button>
              <button
                type="button"
                onClick={() => setAllowRepeatFill(true)}
                className="px-2.5 py-1 bg-white text-[#0B0D17] border border-[#0B0D17] rounded font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Repeat className="w-3 h-3" /> Ulangi Pose
              </button>
            </div>
          </div>
        ) : (
          /* Pose Picker Strip */
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {photos.map((photo) => {
              const orderIdx = selectedPhotoIds.indexOf(photo.id);
              const isPicked = orderIdx >= 0;

              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => handleTogglePose(photo.id)}
                  className={`relative shrink-0 w-11 h-14 rounded-lg border-2 overflow-hidden cursor-pointer ${
                    isPicked
                      ? 'border-[#34D399] ring-2 ring-[#34D399]'
                      : 'border-slate-600 opacity-60'
                  }`}
                >
                  <img
                    src={photo.blobUrl}
                    alt="Pose"
                    className="w-full h-full object-cover"
                  />
                  {isPicked && (
                    <span className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#34D399] text-[#0B0D17] font-extrabold text-[10px] flex items-center justify-center">
                      {orderIdx + 1}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* Tombol Aksi Bawah: BUAT HASIL HD */}
        <button
          type="button"
          onClick={handleExportHd}
          disabled={!isPoseCountSatisfied || isExportingHd}
          className="w-full min-h-[52px] px-5 py-3 bg-[#FACC15] text-[#0B0D17] arcade-border-4 arcade-shadow rounded-xl font-arcade text-xs flex items-center justify-center gap-2 disabled:opacity-40 active:translate-y-0.5 cursor-pointer"
        >
          {isExportingHd ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              MERENDER HD 2160×3840...
            </>
          ) : (
            <>
              <Check className="w-4 h-4" strokeWidth={3} />
              <span>BUAT HASIL HD (2160×3840)</span>
              <ArrowRight className="w-4 h-4" strokeWidth={3} />
            </>
          )}
        </button>
      </footer>
    </main>
  );
}
