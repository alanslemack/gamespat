'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Cloud,
  CloudOff,
  Coffee,
  Download,
  Loader2,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { TraktirCoffeeModal } from '@/components/photobooth/TraktirCoffeeModal';
import type { TemplateId } from '@/lib/photobooth/renderers';

interface ResultViewProps {
  imageUrl: string;
  imageBlob: Blob;
  templateId: TemplateId;
  templateName: string;
  onBackToFrames: () => void;
  onStartNewSession: () => void;
}

export function ResultView({
  imageUrl,
  imageBlob,
  templateId,
  templateName,
  onBackToFrames,
  onStartNewSession,
}: ResultViewProps) {
  const [uploadStatus, setUploadStatus] = useState<
    'uploading' | 'saved' | 'local'
  >('uploading');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [showCoffeeModal, setShowCoffeeModal] = useState(false);

  const uploadedUrlRef = useRef<string | null>(null);
  const hasAutoOpenedCoffeeRef = useRef(false);

  // Auto-Upload Senyap ke Arsip Privat Supabase (1x per hasil HD, non-blocking)
  useEffect(() => {
    if (uploadedUrlRef.current === imageUrl) return;
    uploadedUrlRef.current = imageUrl;

    let cancelled = false;
    setUploadStatus('uploading');

    const upload = async () => {
      try {
        const formData = new FormData();
        const file = new File(
          [imageBlob],
          `generustasik-photobooth-${templateId}-${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        );
        formData.append('file', file);
        formData.append('templateId', templateId);

        const res = await fetch('/api/photobooth/upload', {
          method: 'POST',
          body: formData,
        });

        if (!cancelled) {
          setUploadStatus(res.ok ? 'saved' : 'local');
        }
      } catch {
        if (!cancelled) setUploadStatus('local');
      }
    };

    void upload();

    return () => {
      cancelled = true;
    };
  }, [imageUrl, imageBlob, templateId]);

  const scheduleAutoCoffeeModal = () => {
    if (hasAutoOpenedCoffeeRef.current) return;
    hasAutoOpenedCoffeeRef.current = true;
    window.setTimeout(() => {
      setShowCoffeeModal(true);
    }, 1100);
  };

  const triggerDownload = () => {
    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `generustasik-photobooth-${templateId}-${Date.now()}.jpg`;
    a.click();
  };

  const handleDownloadHd = () => {
    triggerDownload();
    setToastMsg('Foto HD berhasil disimpan ke perangkat!');
    window.setTimeout(() => setToastMsg(null), 3000);
    scheduleAutoCoffeeModal();
  };

  const handleShareIgStory = async () => {
    const jpegFile = new File(
      [imageBlob],
      `generustasik-photobooth-${templateId}-${Date.now()}.jpg`,
      { type: 'image/jpeg' }
    );

    try {
      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [jpegFile] })
      ) {
        await navigator.share({
          files: [jpegFile],
          title: 'Photobooth Generustasik',
          text: '#Generustasik #ProfesionalReligius #AmalsholihRiangGembira',
        });
        scheduleAutoCoffeeModal();
        return;
      }
    } catch (err) {
      // Jika pengguna membatalkan Share Sheet, jangan paksa download
      if (err instanceof Error && err.name === 'AbortError') {
        return;
      }
    }

    // Fallback desktop / browser lama: auto download + toast ramah
    triggerDownload();
    setToastMsg(
      'Foto HD tersimpan! Buka Instagram Story lalu pilih foto terbaru dari galeri.'
    );
    window.setTimeout(() => setToastMsg(null), 4500);
    scheduleAutoCoffeeModal();
  };

  const sizeKb = Math.round(imageBlob.size / 1024);

  return (
    <main
      className="relative min-h-[100dvh] w-full bg-[#13152A] text-white font-host p-4 flex flex-col items-center justify-between gap-3 select-none"
      style={{
        backgroundImage:
          'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    >
      {/* Header Status Mikro */}
      <header className="w-full max-w-md flex items-center justify-between gap-2">
        <div className="font-arcade text-[10px] text-[#FACC15] truncate">
          {templateName.toUpperCase()} • {sizeKb} KB
        </div>

        <div
          className={`px-2.5 py-1 rounded-full border border-[#0B0D17] text-[11px] font-extrabold flex items-center gap-1 shrink-0 ${
            uploadStatus === 'saved'
              ? 'bg-emerald-400 text-[#0B0D17]'
              : uploadStatus === 'uploading'
              ? 'bg-slate-800 text-slate-200'
              : 'bg-slate-700 text-slate-300'
          }`}
        >
          {uploadStatus === 'uploading' ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : uploadStatus === 'saved' ? (
            <>
              <Cloud className="w-3 h-3" />
              <span>Tersimpan di Arsip</span>
            </>
          ) : (
            <>
              <CloudOff className="w-3 h-3" />
              <span>Simpan Lokal</span>
            </>
          )}
        </div>
      </header>

      {/* Preview Penuh 9:16 */}
      <div className="flex-1 flex items-center justify-center min-h-0 w-full max-w-md">
        <img
          src={imageUrl}
          alt={templateName}
          className="max-h-[58dvh] w-auto aspect-[9/16] object-contain arcade-border-4 arcade-shadow-lg rounded-xl bg-black"
        />
      </div>

      {/* Toast Ramah */}
      {toastMsg && (
        <div className="w-full max-w-md px-3 py-2 bg-[#FEF08A] text-[#0B0D17] arcade-border rounded-xl text-xs font-extrabold text-center">
          {toastMsg}
        </div>
      )}

      {/* Tombol Aksi Utama & Sekunder */}
      <footer className="w-full max-w-md space-y-2.5 pb-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleShareIgStory}
            className="min-h-[54px] px-4 py-3 bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white arcade-border-4 arcade-shadow rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 active:translate-y-0.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <span>📸 Bikin IG Story / Bagikan</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadHd}
            className="min-h-[54px] px-4 py-3 bg-[#34D399] text-[#0B0D17] arcade-border-4 arcade-shadow rounded-xl font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 active:translate-y-0.5 cursor-pointer"
          >
            <Download className="w-4 h-4 shrink-0" strokeWidth={2.5} />
            <span>⬇️ Unduh HD</span>
          </button>
        </div>

        {/* Baris Aksi Sekunder Kompak */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
          <button
            type="button"
            onClick={onBackToFrames}
            className="min-h-[42px] px-3 bg-white text-[#0B0D17] arcade-border rounded-lg font-extrabold text-xs flex items-center gap-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" strokeWidth={2.5} />
            Coba Frame Lain
          </button>

          <button
            type="button"
            onClick={onStartNewSession}
            className="min-h-[42px] px-3 bg-slate-800 text-white arcade-border rounded-lg font-extrabold text-xs flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={2.5} />
            Sesi Foto Baru
          </button>

          <button
            type="button"
            onClick={() => setShowCoffeeModal(true)}
            className="min-h-[42px] px-3 bg-[#FFD166] text-[#0B0D17] arcade-border rounded-full font-extrabold text-xs flex items-center gap-1 cursor-pointer"
          >
            <Coffee className="w-3.5 h-3.5" strokeWidth={2.5} />
            Traktir Coffee?
          </button>
        </div>
      </footer>

      <TraktirCoffeeModal
        isOpen={showCoffeeModal}
        onClose={() => setShowCoffeeModal(false)}
        onTryAnotherFrame={onBackToFrames}
      />
    </main>
  );
}
