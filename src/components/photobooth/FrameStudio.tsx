'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Check,
  Loader2,
  Minus,
  Move,
  Plus,
  Repeat,
  RotateCcw,
  Sparkles,
  ZoomIn,
} from 'lucide-react';
import { ResultView } from '@/components/photobooth/ResultView';
import {
  DEFAULT_SLOT_TRANSFORM,
  type SlotPhotoTransform,
} from '@/lib/photobooth/renderers/canvasHelpers';
import {
  PHOTOBOOTH_TEMPLATES,
  renderTemplateToCanvas,
  type TemplateCategory,
  type TemplateId,
} from '@/lib/photobooth/renderers';
import type { BoardingPassVariant } from '@/lib/photobooth/renderers/renderDesign02BoardingPass';
import type { RetroWarpColor } from '@/lib/photobooth/renderers/renderDesign05RetroWarp';
import type { HalalVariant } from '@/lib/photobooth/renderers/renderDesign09ComicHalal';
import type { CapturedPhoto } from '@/lib/photobooth/types';

interface FrameStudioProps {
  photos: CapturedPhoto[];
  onBackToCamera: () => void;
  onStartNewSession: () => void;
}

export function FrameStudio({
  photos,
  onBackToCamera,
  onStartNewSession,
}: FrameStudioProps) {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [categoryFilter, setCategoryFilter] = useState<'all' | TemplateCategory>('all');
  const [selectedTemplateId, setSelectedTemplateId] =
    useState<TemplateId>('design-01');
  const [boardingVariant, setBoardingVariant] =
    useState<BoardingPassVariant>('grid-2x2');
  const [retroColor, setRetroColor] = useState<RetroWarpColor>('maroon');
  const [retroFisheye, setRetroFisheye] = useState<boolean>(true);
  const [halalVariant, setHalalVariant] = useState<HalalVariant>('nikah');
  const hasAutoEnabledRetroFisheyeRef = useRef(false);

  const [selectedPhotoIds, setSelectedPhotoIds] = useState<string[]>([]);
  const [allowRepeatFill, setAllowRepeatFill] = useState(false);
  const [isRenderingPreview, setIsRenderingPreview] = useState(false);

  // Zoom & Pan per slot
  const [isAdjustMode, setIsAdjustMode] = useState(false);
  const [activeSlotIdx, setActiveSlotIdx] = useState(0);
  const [slotTransforms, setSlotTransforms] = useState<
    Record<number, SlotPhotoTransform>
  >({});

  // Pointer tracking untuk 1-finger drag & 2-finger pinch
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef<number>(1);
  const dragLastRef = useRef<{ x: number; y: number } | null>(null);

  // State Hasil HD (2160x3840)
  const [isExportingHd, setIsExportingHd] = useState(false);
  const [hdResult, setHdResult] = useState<{
    url: string;
    blob: Blob;
    templateId: TemplateId;
    templateName: string;
  } | null>(null);

  const filteredTemplates = useMemo(() => {
    if (categoryFilter === 'all') return PHOTOBOOTH_TEMPLATES;
    return PHOTOBOOTH_TEMPLATES.filter((t) => t.category === categoryFilter);
  }, [categoryFilter]);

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

  // Pastikan activeSlotIdx selalu valid saat berganti template
  useEffect(() => {
    if (activeSlotIdx >= activeTemplate.poseCount) {
      setActiveSlotIdx(0);
    }
  }, [activeTemplate.poseCount, activeSlotIdx]);

  // Auto-pilih N foto pertama setiap kali template berubah atau jumlah foto bertambah
  useEffect(() => {
    const needed = activeTemplate.poseCount;
    setAllowRepeatFill(false);
    setSelectedPhotoIds((prev) => {
      const validPrev = prev.filter((id) => photos.some((p) => p.id === id));
      if (validPrev.length === needed) return validPrev;
      return photos.slice(0, needed).map((p) => p.id);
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
  }, [photos, selectedPhotoIds, activeTemplate.poseCount, allowRepeatFill]);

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
      halalVariant,
      slotTransforms,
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
    halalVariant,
    slotTransforms,
    hdResult,
  ]);

  const updateSlotTransform = (
    slotIdx: number,
    updater: (prev: SlotPhotoTransform) => SlotPhotoTransform
  ) => {
    setSlotTransforms((prev) => {
      const curr = prev[slotIdx] ?? DEFAULT_SLOT_TRANSFORM;
      const next = updater(curr);
      return {
        ...prev,
        [slotIdx]: {
          scale: Math.max(0.85, Math.min(2.5, Number(next.scale.toFixed(2)))),
          offsetX: Math.max(-1, Math.min(1, Number(next.offsetX.toFixed(3)))),
          offsetY: Math.max(-1, Math.min(1, Number(next.offsetY.toFixed(3)))),
        },
      };
    });
  };

  const handleTogglePose = (photoId: string) => {
    const needed = activeTemplate.poseCount;
    setSelectedPhotoIds((prev) => {
      const existingIdx = prev.indexOf(photoId);
      if (existingIdx >= 0) {
        setSlotTransforms((tPrev) => {
          const copy = { ...tPrev };
          delete copy[existingIdx];
          return copy;
        });
        return prev.filter((id) => id !== photoId);
      }
      if (prev.length >= needed) {
        // Ganti slot terakhir -> reset transform slot terakhir
        setSlotTransforms((tPrev) => {
          const copy = { ...tPrev };
          delete copy[needed - 1];
          return copy;
        });
        return [...prev.slice(1), photoId];
      }
      return [...prev, photoId];
    });
  };

  // Pointer handlers untuk 1-jari drag & 2-jari pinch di canvas preview
  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isAdjustMode) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 1) {
      dragLastRef.current = { x: e.clientX, y: e.clientY };
      pinchStartDistRef.current = null;
    } else if (pointersRef.current.size === 2) {
      const pts = Array.from(pointersRef.current.values());
      pinchStartDistRef.current = Math.hypot(
        pts[0].x - pts[1].x,
        pts[0].y - pts[1].y
      );
      pinchStartScaleRef.current =
        (slotTransforms[activeSlotIdx] ?? DEFAULT_SLOT_TRANSFORM).scale;
      dragLastRef.current = null;
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isAdjustMode || !pointersRef.current.has(e.pointerId)) return;
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values());
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const ratio = dist / Math.max(10, pinchStartDistRef.current);
      const newScale = pinchStartScaleRef.current * ratio;
      updateSlotTransform(activeSlotIdx, (prev) => ({
        ...prev,
        scale: newScale,
      }));
    } else if (pointersRef.current.size === 1 && dragLastRef.current) {
      const dx = e.clientX - dragLastRef.current.x;
      const dy = e.clientY - dragLastRef.current.y;
      dragLastRef.current = { x: e.clientX, y: e.clientY };

      const rect = e.currentTarget.getBoundingClientRect();
      const normDx = (dx / Math.max(1, rect.width)) * 2.2;
      const normDy = (dy / Math.max(1, rect.height)) * 2.2;

      updateSlotTransform(activeSlotIdx, (prev) => ({
        ...prev,
        offsetX: prev.offsetX + normDx,
        offsetY: prev.offsetY + normDy,
      }));
    }
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 1) {
      const remaining = Array.from(pointersRef.current.values())[0];
      dragLastRef.current = remaining;
    } else if (pointersRef.current.size === 0) {
      dragLastRef.current = null;
    }
  };

  const handleExportHd = async () => {
    if (!isPoseCountSatisfied || isExportingHd) return;
    setIsExportingHd(true);

    try {
      const offscreen = document.createElement('canvas');
      await renderTemplateToCanvas(offscreen, {
        templateId: selectedTemplateId,
        photos: resolvedPosePhotos,
        scale: 2,
        boardingVariant,
        retroColor,
        retroFisheye,
        halalVariant,
        slotTransforms,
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
        blob,
        templateId: selectedTemplateId,
        templateName: activeTemplate.name,
      });
    } finally {
      setIsExportingHd(false);
    }
  };

  if (hdResult) {
    return (
      <ResultView
        imageUrl={hdResult.url}
        imageBlob={hdResult.blob}
        templateId={hdResult.templateId}
        templateName={hdResult.templateName}
        onBackToFrames={() => {
          URL.revokeObjectURL(hdResult.url);
          setHdResult(null);
        }}
        onStartNewSession={() => {
          URL.revokeObjectURL(hdResult.url);
          setHdResult(null);
          onStartNewSession();
        }}
      />
    );
  }

  const missingCount = Math.max(0, activeTemplate.poseCount - photos.length);
  const currentTransform =
    slotTransforms[activeSlotIdx] ?? DEFAULT_SLOT_TRANSFORM;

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
          className="min-h-[38px] px-3 bg-slate-800 text-white arcade-border rounded-lg font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" strokeWidth={2.5} />
          Tambah Foto
        </button>

        <button
          type="button"
          onClick={() => setIsAdjustMode((v) => !v)}
          className={`min-h-[38px] px-3 arcade-border rounded-lg font-extrabold text-xs flex items-center gap-1.5 cursor-pointer ${
            isAdjustMode
              ? 'bg-[#38BDF8] text-[#0B0D17]'
              : 'bg-slate-800 text-white'
          }`}
        >
          <ZoomIn className="w-3.5 h-3.5" strokeWidth={2.5} />
          <span>{isAdjustMode ? 'Selesai Atur' : 'Atur Posisi / Zoom'}</span>
        </button>

        <div className="text-right">
          <div className="font-arcade text-[9px] text-[#FACC15]">
            {activeTemplate.name.toUpperCase()}
          </div>
          <div className="text-[11px] font-bold text-slate-300">
            {resolvedPosePhotos.length}/{activeTemplate.poseCount} POSE
          </div>
        </div>
      </header>

      {/* Area Live Preview */}
      <section className="relative z-10 flex-1 w-full max-w-lg mx-auto px-3 py-1 flex flex-col items-center justify-center min-h-0 gap-1.5">
        <div className="relative h-full max-h-[50dvh] aspect-[9/16] bg-[#0B0C10] arcade-border-4 arcade-shadow-lg rounded-xl overflow-hidden flex items-center justify-center">
          <canvas
            ref={previewCanvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUpOrCancel}
            onPointerCancel={handlePointerUpOrCancel}
            style={{ touchAction: isAdjustMode ? 'none' : 'auto' }}
            className={`w-full h-full object-contain ${
              isAdjustMode ? 'cursor-grab active:cursor-grabbing' : ''
            }`}
          />

          {isRenderingPreview && (
            <div className="pointer-events-none absolute inset-0 bg-black/30 flex items-center justify-center">
              <Loader2 className="w-7 h-7 text-[#FACC15] animate-spin" />
            </div>
          )}
        </div>

        {/* Sub-Opsi Varian Desain 2, Desain 5, & Siap Halal '27 */}
        {!isAdjustMode && selectedTemplateId === 'design-02' && (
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

        {!isAdjustMode && selectedTemplateId === 'design-05' && (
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

        {!isAdjustMode && activeTemplate.category === 'halal' && (
          <div className="flex items-center gap-1 bg-[#0B0D17] p-1 arcade-border rounded-lg">
            {(
              [
                ['imam', 'Imam-mu'],
                ['istri', 'Istri Sholehah'],
                ['nikah', 'Siap Nikah'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setHalalVariant(key)}
                className={`px-2.5 py-1 rounded text-[11px] font-extrabold cursor-pointer ${
                  halalVariant === key
                    ? 'bg-[#FACC15] text-[#0B0D17]'
                    : 'text-slate-300'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        )}
      </section>

      {/* Zona Kontrol Bawah */}
      <footer className="relative z-20 w-full max-w-lg mx-auto px-3 pb-3 pt-1 space-y-2">
        {isAdjustMode ? (
          /* PANEL ATUR POSISI / ZOOM PER SLOT */
          <div className="p-3 bg-white text-[#0B0D17] arcade-border-4 arcade-shadow rounded-xl space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 overflow-x-auto">
                {Array.from({ length: activeTemplate.poseCount }).map(
                  (_, sIdx) => (
                    <button
                      key={sIdx}
                      type="button"
                      onClick={() => setActiveSlotIdx(sIdx)}
                      className={`px-2.5 py-1 rounded text-xs font-extrabold border-2 border-[#0B0D17] cursor-pointer shrink-0 ${
                        activeSlotIdx === sIdx
                          ? 'bg-[#38BDF8] text-[#0B0D17]'
                          : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      Slot {sIdx + 1}
                    </button>
                  )
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  updateSlotTransform(activeSlotIdx, () => DEFAULT_SLOT_TRANSFORM)
                }
                className="px-2.5 py-1 bg-slate-200 border border-[#0B0D17] rounded text-xs font-extrabold flex items-center gap-1 cursor-pointer shrink-0"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  updateSlotTransform(activeSlotIdx, (p) => ({
                    ...p,
                    scale: p.scale - 0.1,
                  }))
                }
                className="w-9 h-9 bg-slate-100 border-2 border-[#0B0D17] rounded-lg flex items-center justify-center cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>

              <input
                type="range"
                min={0.85}
                max={2.5}
                step={0.05}
                value={currentTransform.scale}
                onChange={(e) =>
                  updateSlotTransform(activeSlotIdx, (p) => ({
                    ...p,
                    scale: Number(e.target.value),
                  }))
                }
                className="flex-1 accent-[#2442E6] cursor-pointer"
              />

              <button
                type="button"
                onClick={() =>
                  updateSlotTransform(activeSlotIdx, (p) => ({
                    ...p,
                    scale: p.scale + 0.1,
                  }))
                }
                className="w-9 h-9 bg-slate-100 border-2 border-[#0B0D17] rounded-lg flex items-center justify-center cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>

              <span className="text-xs font-extrabold w-11 text-right">
                {currentTransform.scale.toFixed(2)}×
              </span>
            </div>

            <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Move className="w-3.5 h-3.5 text-[#2442E6]" />
                Geser 1 jari atau cubit 2 jari di foto
              </span>
              <button
                type="button"
                onClick={() => setIsAdjustMode(false)}
                className="px-3 py-1.5 bg-[#34D399] text-[#0B0D17] border-2 border-[#0B0D17] rounded-lg font-extrabold text-xs cursor-pointer"
              >
                Selesai
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* Tab Kategori Mungil */}
            <div className="flex items-center gap-1.5">
              {(
                [
                  ['all', `Semua (${PHOTOBOOTH_TEMPLATES.length})`],
                  ['umum', 'Umum 2027'],
                  ['halal', "Siap Halal '27"],
                ] as const
              ).map(([cat, label]) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1 rounded-full border-2 border-[#0B0D17] text-[11px] font-extrabold cursor-pointer ${
                    categoryFilter === cat
                      ? 'bg-[#FACC15] text-[#0B0D17]'
                      : 'bg-slate-800 text-slate-200'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Carousel Horizontal Template */}
            <div className="flex items-center gap-2 overflow-x-auto snap-x snap-mandatory pb-0.5">
              {filteredTemplates.map((tpl) => {
                const isActive = tpl.id === selectedTemplateId;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => setSelectedTemplateId(tpl.id)}
                    style={
                      isActive ? { borderColor: tpl.accentColor } : undefined
                    }
                    className={`snap-start shrink-0 px-3 py-1.5 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white text-[#0B0D17] shadow-[3px_3px_0px_#0B0D17]'
                        : 'bg-slate-900/90 text-slate-200 border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-arcade text-[9px]">{tpl.name}</span>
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

            {/* Pose Picker / Notice Kurang Pose */}
            {missingCount > 0 && !allowRepeatFill ? (
              <div className="p-2 bg-amber-100 text-[#0B0D17] arcade-border rounded-xl flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold">
                  Butuh {activeTemplate.poseCount} pose (kamu punya{' '}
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
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {photos.map((photo) => {
                  const orderIdx = selectedPhotoIds.indexOf(photo.id);
                  const isPicked = orderIdx >= 0;

                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => handleTogglePose(photo.id)}
                      className={`relative shrink-0 w-10 h-13 rounded-lg border-2 overflow-hidden cursor-pointer ${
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
          </>
        )}

        {/* Tombol Aksi Bawah: BUAT HASIL HD */}
        <button
          type="button"
          onClick={handleExportHd}
          disabled={!isPoseCountSatisfied || isExportingHd}
          className="w-full min-h-[50px] px-5 py-2.5 bg-[#FACC15] text-[#0B0D17] arcade-border-4 arcade-shadow rounded-xl font-arcade text-xs flex items-center justify-center gap-2 disabled:opacity-40 active:translate-y-0.5 cursor-pointer"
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
