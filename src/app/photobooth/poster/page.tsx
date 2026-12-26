'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  Camera,
  Download,
  ImagePlus,
  Loader2,
  QrCode,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  renderPosterToCanvas,
  type PosterRatio,
} from '@/lib/photobooth/posterRenderer';
import {
  PHOTOBOOTH_TEMPLATES,
  type TemplateId,
} from '@/lib/photobooth/renderers';
import type { HalalVariant } from '@/lib/photobooth/renderers/renderDesign09ComicHalal';
import type { CapturedPhoto } from '@/lib/photobooth/types';

export default function PhotoboothPosterPage() {
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [ratio, setRatio] = useState<PosterRatio>('1:1');
  const [frameIds, setFrameIds] = useState<[TemplateId, TemplateId, TemplateId]>([
    'design-07',
    'design-06',
    'design-10',
  ]);
  const [halalVariant, setHalalVariant] = useState<HalalVariant>('nikah');
  const [fillMode, setFillMode] = useState<'clean' | 'custom'>('clean');
  const [customPhotos, setCustomPhotos] = useState<CapturedPhoto[]>([]);

  const [eventTime, setEventTime] = useState('31 Des 2026 • 20.00 WIB');
  const [eventLocation, setEventLocation] = useState('Pengajian Akhir Tahun');
  const [eventNotes, setEventNotes] = useState(
    'Yuk foto & tag @generustasik! #ProfesionalReligius #AmalsholihRiangGembira'
  );
  const [showQr, setShowQr] = useState(true);
  const [qrUrl, setQrUrl] = useState('https://generustasik.id/photobooth');

  const [isRendering, setIsRendering] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setQrUrl(`${window.location.origin}/photobooth`);
    }
  }, []);

  useEffect(() => {
    return () => {
      customPhotos.forEach((p) => URL.revokeObjectURL(p.blobUrl));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const hasHalalFrame = useMemo(
    () =>
      frameIds.some(
        (id) =>
          PHOTOBOOTH_TEMPLATES.find((t) => t.id === id)?.category === 'halal'
      ),
    [frameIds]
  );

  // Live Preview Render
  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    setIsRendering(true);

    const timer = window.setTimeout(() => {
      void renderPosterToCanvas(canvas, {
        ratio,
        scale: 0.5,
        frameIds,
        halalVariant,
        fillMode,
        customPhotos,
        eventTime,
        eventLocation,
        eventNotes,
        showQr,
        qrUrl,
      })
        .catch(() => {
          // Ignore transient render error
        })
        .finally(() => {
          if (!cancelled) setIsRendering(false);
        });
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [
    ratio,
    frameIds,
    halalVariant,
    fillMode,
    customPhotos,
    eventTime,
    eventLocation,
    eventNotes,
    showQr,
    qrUrl,
  ]);

  const handleUploadCustomPhotos = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []).slice(0, 4);
    if (files.length === 0) return;

    customPhotos.forEach((p) => URL.revokeObjectURL(p.blobUrl));

    const loaded = await Promise.all(
      files.map(
        (file, idx) =>
          new Promise<CapturedPhoto>((resolve) => {
            const url = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
              resolve({
                id: `custom-${Date.now()}-${idx}`,
                blobUrl: url,
                blob: file,
                width: img.naturalWidth || 720,
                height: img.naturalHeight || 720,
                filter: 'clean-glow',
                fisheyeApplied: false,
                timestamp: Date.now(),
              });
            };
            img.onerror = () => {
              resolve({
                id: `custom-${Date.now()}-${idx}`,
                blobUrl: url,
                blob: file,
                width: 720,
                height: 720,
                filter: 'clean-glow',
                fisheyeApplied: false,
                timestamp: Date.now(),
              });
            };
            img.src = url;
          })
      )
    );

    setCustomPhotos(loaded);
    setFillMode('custom');
    e.target.value = '';
  };

  const handleClearCustomPhotos = () => {
    customPhotos.forEach((p) => URL.revokeObjectURL(p.blobUrl));
    setCustomPhotos([]);
    setFillMode('clean');
  };

  const handleExportHd = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      const offscreen = document.createElement('canvas');
      await renderPosterToCanvas(offscreen, {
        ratio,
        scale: 2,
        frameIds,
        halalVariant,
        fillMode,
        customPhotos,
        eventTime,
        eventLocation,
        eventNotes,
        showQr,
        qrUrl,
      });

      const blob = await new Promise<Blob>((resolve, reject) => {
        offscreen.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Gagal membuat file HD'))),
          'image/jpeg',
          0.92
        );
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poster-photobooth-generustasik-${ratio === '1:1' ? 'feed-1x1' : 'story-9x16'}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } finally {
      setIsExporting(false);
    }
  };

  const updateFrameSlot = (idx: 0 | 1 | 2, id: TemplateId) => {
    setFrameIds((prev) => {
      const next = [...prev] as [TemplateId, TemplateId, TemplateId];
      next[idx] = id;
      return next;
    });
  };

  return (
    <main className="min-h-screen bg-[#13152A] text-white px-4 py-6 sm:px-6">
      <div className="mx-auto max-w-6xl">
        {/* Top Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] px-4 py-3 shadow-[4px_4px_0px_#0B0D17]">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#0B0D17] bg-[#FDE047] text-[#0B0D17]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-base sm:text-lg tracking-wide text-[#FFF4B8]">
                Studio Poster Promosi Photobooth
              </h1>
              <p className="text-xs text-slate-300">
                Generustasik • Generus LDII • Genmatekid
              </p>
            </div>
          </div>

          <Link
            href="/photobooth"
            className="inline-flex items-center gap-2 rounded-xl border-2 border-[#0B0D17] bg-[#A78BFA] px-3.5 py-2 text-xs font-bold text-[#0B0D17] shadow-[3px_3px_0px_#0B0D17] transition hover:brightness-105 active:translate-y-0.5"
          >
            <Camera className="h-4 w-4" />
            Buka Photobooth
          </Link>
        </header>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left: Live Preview */}
          <section className="lg:col-span-7 flex flex-col items-center">
            <div className="sticky top-6 w-full rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] p-4 shadow-[6px_6px_0px_#0B0D17]">
              <div className="mb-3 flex items-center justify-between text-xs text-slate-300">
                <span className="font-semibold text-[#FDE047]">
                  Live Preview ({ratio === '1:1' ? '2160×2160 HD' : '2160×3840 HD'})
                </span>
                {isRendering && (
                  <span className="inline-flex items-center gap-1.5 text-purple-300">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Merender...
                  </span>
                )}
              </div>

              <div className="flex justify-center rounded-xl bg-[#0F1123] p-3">
                <canvas
                  ref={previewCanvasRef}
                  className={`max-h-[72vh] w-auto rounded-lg border-2 border-[#2D325A] shadow-xl ${
                    ratio === '1:1' ? 'aspect-square' : 'aspect-[9/16]'
                  }`}
                />
              </div>
            </div>
          </section>

          {/* Right: Controls */}
          <section className="lg:col-span-5 space-y-4">
            {/* 1. Rasio */}
            <div className="rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] p-4">
              <h2 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-purple-300">
                1. Pilih Rasio Poster
              </h2>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setRatio('1:1')}
                  className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                    ratio === '1:1'
                      ? 'border-[#0B0D17] bg-[#FDE047] text-[#0B0D17] shadow-[3px_3px_0px_#0B0D17]'
                      : 'border-[#2D325A] bg-[#13152A] text-slate-300 hover:border-purple-400'
                  }`}
                >
                  1:1 (IG Feed / WA)
                </button>
                <button
                  type="button"
                  onClick={() => setRatio('9:16')}
                  className={`rounded-xl border-2 px-3 py-2.5 text-xs font-bold transition ${
                    ratio === '9:16'
                      ? 'border-[#0B0D17] bg-[#FDE047] text-[#0B0D17] shadow-[3px_3px_0px_#0B0D17]'
                      : 'border-[#2D325A] bg-[#13152A] text-slate-300 hover:border-purple-400'
                  }`}
                >
                  9:16 (IG Story / Status)
                </button>
              </div>
            </div>

            {/* 2. Pilih 3 Frame Sistem */}
            <div className="rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                2. Pilih 3 Frame Sistem Sungguhan
              </h2>

              {(['Frame Kiri', 'Frame Tengah', 'Frame Kanan'] as const).map(
                (label, idx) => {
                  const slotIdx = idx as 0 | 1 | 2;
                  return (
                    <div key={label}>
                      <label className="mb-1 block text-xs font-semibold text-slate-300">
                        {label}
                      </label>
                      <select
                        value={frameIds[slotIdx]}
                        onChange={(e) =>
                          updateFrameSlot(slotIdx, e.target.value as TemplateId)
                        }
                        className="w-full rounded-xl border-2 border-[#2D325A] bg-[#13152A] px-3 py-2 text-xs font-semibold text-white focus:border-[#FDE047] focus:outline-none"
                      >
                        {PHOTOBOOTH_TEMPLATES.map((tpl) => (
                          <option key={tpl.id} value={tpl.id}>
                            {tpl.name} — {tpl.subtitle} (
                            {tpl.category === 'halal' ? "Siap Halal '27" : 'Umum 2027'})
                          </option>
                        ))}
                      </select>
                    </div>
                  );
                }
              )}

              {hasHalalFrame && (
                <div className="pt-1">
                  <span className="mb-1.5 block text-xs font-semibold text-pink-300">
                    Varian Teks Frame Siap Halal:
                  </span>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        ['imam', 'Imam-mu'],
                        ['istri', 'Istri Sholehah'],
                        ['nikah', 'Siap Nikah'],
                      ] as const
                    ).map(([key, text]) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setHalalVariant(key)}
                        className={`rounded-lg border px-2 py-1.5 text-[11px] font-bold transition ${
                          halalVariant === key
                            ? 'border-[#0B0D17] bg-[#F472B6] text-[#0B0D17]'
                            : 'border-[#2D325A] bg-[#13152A] text-slate-300'
                        }`}
                      >
                        {text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* 3. Isi Foto di Dalam Frame */}
            <div className="rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                3. Isi Slot Foto di Dalam Frame
              </h2>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setFillMode('clean')}
                  className={`rounded-xl border-2 px-3 py-2 text-xs font-bold transition ${
                    fillMode === 'clean'
                      ? 'border-[#0B0D17] bg-[#34D399] text-[#0B0D17]'
                      : 'border-[#2D325A] bg-[#13152A] text-slate-300'
                  }`}
                >
                  Bingkai Bersih (Default)
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-bold transition ${
                    fillMode === 'custom'
                      ? 'border-[#0B0D17] bg-[#34D399] text-[#0B0D17]'
                      : 'border-[#2D325A] bg-[#13152A] text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  <ImagePlus className="h-4 w-4" />
                  Upload Foto Contoh
                </button>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleUploadCustomPhotos}
                className="hidden"
              />

              {customPhotos.length > 0 && (
                <div className="flex items-center justify-between rounded-xl border border-[#2D325A] bg-[#13152A] px-3 py-2">
                  <div className="flex items-center gap-2">
                    {customPhotos.map((p) => (
                      <img
                        key={p.id}
                        src={p.blobUrl}
                        alt="Contoh"
                        className="h-9 w-9 rounded-lg object-cover border border-white/20"
                      />
                    ))}
                    <span className="text-xs text-slate-300">
                      {customPhotos.length} foto terpasang
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleClearCustomPhotos}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-500/20 px-2.5 py-1 text-xs font-semibold text-rose-300 hover:bg-rose-500/30"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Reset
                  </button>
                </div>
              )}
            </div>

            {/* 4. Info Acara & QR */}
            <div className="rounded-2xl border-2 border-[#2D325A] bg-[#1A1D38] p-4 space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                4. Info Acara & QR Photobooth
              </h2>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Waktu Acara
                </label>
                <input
                  type="text"
                  value={eventTime}
                  onChange={(e) => setEventTime(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#2D325A] bg-[#13152A] px-3 py-2 text-xs text-white focus:border-[#FDE047] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Lokasi
                </label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#2D325A] bg-[#13152A] px-3 py-2 text-xs text-white focus:border-[#FDE047] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-300">
                  Notes
                </label>
                <textarea
                  rows={2}
                  value={eventNotes}
                  onChange={(e) => setEventNotes(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#2D325A] bg-[#13152A] px-3 py-2 text-xs text-white focus:border-[#FDE047] focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-[#2D325A] bg-[#13152A] px-3 py-2.5">
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-slate-200">
                  <QrCode className="h-4 w-4 text-[#FDE047]" />
                  Tampilkan QR Code ke /photobooth
                </span>
                <input
                  type="checkbox"
                  checked={showQr}
                  onChange={(e) => setShowQr(e.target.checked)}
                  className="h-4 w-4 accent-[#FDE047]"
                />
              </label>
            </div>

            {/* 5. Export HD */}
            <button
              type="button"
              disabled={isExporting}
              onClick={handleExportHd}
              className="flex w-full items-center justify-center gap-2 rounded-2xl border-3 border-[#0B0D17] bg-[#34D399] px-5 py-4 text-sm font-extrabold text-[#0B0D17] shadow-[5px_5px_0px_#0B0D17] transition hover:brightness-105 active:translate-y-0.5 disabled:opacity-60"
            >
              {isExporting ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  Merender Poster HD...
                </>
              ) : (
                <>
                  <Download className="h-5 w-5" />
                  ⬇️ Unduh Poster HD ({ratio === '1:1' ? '2160×2160' : '2160×3840'})
                </>
              )}
            </button>

            <p className="text-center font-mono text-[11px] text-slate-400">
              BY GENMATEK STUDIO X ALAMSLEBEWW
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
